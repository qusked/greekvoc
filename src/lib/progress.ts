/**
 * The saved-progress record: validation, upgrade from v1, merging and snapshot retention.
 * Pure functions, no I/O.
 *
 * Every write goes through `merge`, so a stale, empty or interrupted copy can never erase newer answers.
 */
import type { Tense } from './content'
import { dayKey, dayNumber, MAX_BOX, type ItemState } from './srs'

export interface DayLog {
  /** answers given */
  n: number
  /** correct answers */
  ok: number
  /** ms time of the last answer that day; missing in records from version 1 */
  at?: number
}

export interface Settings {
  goal: number
  tenses: Tense[]
  /** share of word cards asked as Russian → Greek */
  reverseShare: number
}

export type DeviceLogs = Record<string, Record<string, DayLog>>

export interface Progress {
  v: 2
  /** ms time of the last deliberate reset or restore; anything older than it belongs to a discarded history */
  epoch: number
  items: Record<string, ItemState>
  /** items removed on purpose: key → ms time of removal */
  gone: Record<string, number>
  /** answers per device and day, kept apart so that merging the same copy twice never counts twice */
  logs: DeviceLogs
  /** all devices summed; derived from `logs`, not saved */
  days: Record<string, DayLog>
  settings: Settings
  settingsAt: number
}

export const DEFAULT_SETTINGS: Settings = { goal: 60, tenses: ['pres', 'aor', 'fut'], reverseShare: 0.25 }
/**
 * Log bucket for answers given before the upgrade. It is shared, so if two devices were used separately in version 1,
 * their counts for the same day are not added up (the higher one stays). Words and verbs are not affected.
 */
export const V1_DEVICE = 'v1'

export const emptyProgress = (): Progress => ({
  v: 2,
  epoch: 0,
  items: {},
  gone: {},
  logs: {},
  days: {},
  settings: { ...DEFAULT_SETTINGS },
  settingsAt: 0,
})

/** When the item last changed in any way, including "I know this" and undoing it. */
export const changedAt = (s: ItemState) => s.at ?? s.last

export function sumDays(logs: DeviceLogs): Record<string, DayLog> {
  const out: Record<string, DayLog> = {}
  for (const days of Object.values(logs)) {
    for (const [k, d] of Object.entries(days)) {
      const t = (out[k] ??= { n: 0, ok: 0 })
      t.n += d.n
      t.ok += d.ok
    }
  }
  return out
}

export const totalAnswers = (p: Progress) => Object.values(p.days).reduce((a, d) => a + d.n, 0)
export const isBlank = (p: Progress) => Object.keys(p.items).length === 0 && totalAnswers(p) === 0

// ───────────── validation ─────────────

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
const count = (x: unknown) => (isNum(x) && x > 0 ? Math.round(x) : 0)
const safeKey = (k: string) => k !== '__proto__'

function readItems(raw: Record<string, unknown>): Record<string, ItemState> {
  const out: Record<string, ItemState> = {}
  for (const [k, s] of Object.entries(raw)) {
    if (!safeKey(k) || !isObj(s) || !isNum(s.box) || !isNum(s.due)) continue
    const { known, at, ...rest } = s
    out[k] = {
      // Fields this version does not know are carried along, so older code never strips newer data.
      ...rest,
      box: Math.min(MAX_BOX, Math.max(0, Math.round(s.box))),
      due: Math.round(s.due),
      right: count(s.right),
      wrong: count(s.wrong),
      last: isNum(s.last) ? s.last : 0,
      ...(isNum(at) ? { at } : {}),
      ...(known === true ? { known: true } : {}),
    }
  }
  return out
}

function readDays(raw: unknown): Record<string, DayLog> {
  const out: Record<string, DayLog> = {}
  if (!isObj(raw)) return out
  for (const [k, d] of Object.entries(raw)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && isObj(d) && isNum(d.n) && isNum(d.ok) && d.n >= 0 && d.ok >= 0) {
      const n = Math.round(d.n)
      out[k] = { n, ok: Math.min(n, Math.round(d.ok)), ...(isNum(d.at) ? { at: d.at } : {}) }
    }
  }
  return out
}

function readSettings(raw: unknown): Settings {
  const out: Settings = { ...DEFAULT_SETTINGS }
  if (!isObj(raw)) return out
  Object.assign(out, raw, DEFAULT_SETTINGS)
  if (isNum(raw.goal) && raw.goal >= 1) out.goal = Math.round(raw.goal)
  if (Array.isArray(raw.tenses)) {
    const t = raw.tenses.filter((x): x is Tense => ['pres', 'aor', 'fut', 'impf', 'futc'].includes(x as string))
    if (t.length) out.tenses = t
  }
  if (isNum(raw.reverseShare)) out.reverseShare = Math.min(1, Math.max(0, raw.reverseShare))
  return out
}

export type Parsed =
  | { kind: 'ok'; progress: Progress }
  /** nothing was ever saved */
  | { kind: 'absent' }
  /** written by a newer version of the app: must not be touched */
  | { kind: 'newer' }
  | { kind: 'bad' }

/** Reads a stored record, a backup file or the online copy, of version 1 or 2. */
export function parse(raw: unknown): Parsed {
  if (raw === undefined || raw === null) return { kind: 'absent' }
  if (!isObj(raw)) return { kind: 'bad' }
  if (isNum(raw.v) && raw.v > 2) return { kind: 'newer' }
  if (!isObj(raw.items)) return { kind: 'bad' }

  if (raw.v === 1) {
    if (!isObj(raw.days)) return { kind: 'bad' }
    const days = readDays(raw.days)
    return {
      kind: 'ok',
      progress: { ...emptyProgress(), items: readItems(raw.items), logs: { [V1_DEVICE]: days }, days: { ...days }, settings: readSettings(raw.settings) },
    }
  }

  if (raw.v !== 2 || !isObj(raw.logs)) return { kind: 'bad' }
  const logs: DeviceLogs = {}
  for (const [dev, days] of Object.entries(raw.logs)) if (safeKey(dev)) logs[dev] = readDays(days)
  const gone: Record<string, number> = {}
  if (isObj(raw.gone)) for (const [k, t] of Object.entries(raw.gone)) if (safeKey(k) && isNum(t)) gone[k] = t
  return {
    kind: 'ok',
    progress: {
      ...raw,
      v: 2,
      epoch: isNum(raw.epoch) ? raw.epoch : 0,
      items: readItems(raw.items),
      gone,
      logs,
      days: sumDays(logs),
      settings: readSettings(raw.settings),
      settingsAt: isNum(raw.settingsAt) ? raw.settingsAt : 0,
    },
  }
}

export function parseText(text: string | null | undefined): Parsed {
  if (text === null || text === undefined) return { kind: 'absent' }
  try {
    const raw: unknown = JSON.parse(text)
    return raw === null ? { kind: 'bad' } : parse(raw)
  } catch {
    return { kind: 'bad' }
  }
}

const sortKeys = (x: unknown): unknown =>
  isObj(x)
    ? Object.fromEntries(
        Object.keys(x)
          .sort()
          .map((k) => [k, sortKeys(x[k])]),
      )
    : x

/** Reads a file chosen by the learner: a normal backup, or the rescue file made when loading failed. */
export function parseFile(text: string): Parsed {
  const direct = parseText(text)
  if (direct.kind !== 'bad') return direct
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return direct
  }
  if (!isObj(raw) || !('v1ls' in raw)) return direct
  const asText = (x: unknown) => parseText(typeof x === 'string' ? x : null)
  const good = (list: Parsed[]) => list.flatMap((p) => (p.kind === 'ok' ? [p.progress] : []))
  const current = good([parse(raw.idb), asText(raw.ls)])
  const v1 = good([parse(raw.v1idb), asText(raw.v1ls)])
  const snapshots = Array.isArray(raw.snapshots)
    ? raw.snapshots
        .map((s) => (isObj(s) && isObj(s.value) ? s.value : {}))
        .sort((a, b) => count(b.at) - count(a.at))
        .map((s) => asText(s.text))
    : []
  // Older sources only step in when the better ones are unusable, so discarded progress does not come back.
  const pick = [current, good(snapshots).slice(0, 1), v1].find((l) => l.length > 0)
  return pick ? { kind: 'ok', progress: pick.reduce(merge) } : direct
}

/** Text form with a stable key order: equal progress always gives equal text. */
export function serialize(p: Progress): string {
  const { days: _derived, ...stored } = p
  return JSON.stringify(sortKeys(stored))
}

// ───────────── merging ─────────────

const stable = (x: unknown) => JSON.stringify(sortKeys(x))

function newer(a: ItemState, b: ItemState): ItemState {
  const d = changedAt(a) - changedAt(b)
  if (d !== 0) return d > 0 ? a : b
  return stable(a) >= stable(b) ? a : b
}

const answers = (s: ItemState) => s.right + s.wrong

/**
 * An item practised separately in two histories that have never met. When the later record was started over (it has
 * fewer answers, or lost its "I know this") and holds no mistake, it says nothing against the older, higher level, which
 * then stays.
 */
function rejoin(a: ItemState, b: ItemState): ItemState {
  const late = newer(a, b)
  const old = late === a ? b : a
  const startedOver = answers(late) < answers(old) || (old.known && !late.known)
  if (late.wrong > 0 || !startedOver || late.box >= old.box) return late
  // Stamped as the latest change, so that no later merge brings the started-over record back.
  return { ...old, last: Math.max(late.last, old.last), at: changedAt(late) + 1 }
}

/** The part of a discarded history that happened after the reset, e.g. on a phone that was offline. */
function since(p: Progress, epoch: number): Progress {
  const day = dayKey(dayNumber(new Date(epoch)))
  const logs: DeviceLogs = {}
  for (const [dev, days] of Object.entries(p.logs)) {
    const kept = Object.entries(days).filter(([k, d]) => k > day || (k === day && (d.at ?? 0) > epoch))
    if (kept.length) logs[dev] = Object.fromEntries(kept)
  }
  return {
    ...p,
    epoch,
    items: Object.fromEntries(Object.entries(p.items).filter(([, s]) => changedAt(s) > epoch)),
    gone: Object.fromEntries(Object.entries(p.gone).filter(([, t]) => t > epoch)),
    logs,
  }
}

/**
 * Combines two copies. The order does not matter and repeating it changes nothing.
 * Per item the later change wins; per device and day the higher count wins.
 */
export const merge = (a: Progress, b: Progress): Progress => combine(a, b, newer)

function combine(a: Progress, b: Progress, pick: typeof newer): Progress {
  if (a.epoch < b.epoch) a = since(a, b.epoch)
  else if (b.epoch < a.epoch) b = since(b, a.epoch)

  const gone: Record<string, number> = { ...a.gone }
  for (const [k, t] of Object.entries(b.gone)) gone[k] = Math.max(gone[k] ?? 0, t)

  const items: Record<string, ItemState> = { ...a.items }
  for (const [k, s] of Object.entries(b.items)) items[k] = items[k] ? pick(items[k], s) : s
  for (const [k, t] of Object.entries(gone)) {
    if (!items[k]) continue
    if (changedAt(items[k]) > t) delete gone[k]
    else delete items[k]
  }

  const logs: DeviceLogs = { ...a.logs }
  for (const [dev, days] of Object.entries(b.logs)) {
    const mine = { ...logs[dev] }
    for (const [k, d] of Object.entries(days)) {
      const m = mine[k]
      if (!m || (d.n - m.n || d.ok - m.ok || (d.at ?? 0) - (m.at ?? 0)) > 0) mine[k] = d
    }
    logs[dev] = mine
  }

  const aFirst = a.settingsAt !== b.settingsAt ? a.settingsAt > b.settingsAt : stable(a.settings) >= stable(b.settings)
  const [main, other] = aFirst ? [a, b] : [b, a]
  return { ...other, ...main, items, gone, logs, days: sumDays(logs) }
}

/** Joins two histories that have never met, keeping everything: a reset of all progress in one says nothing about the other. */
export function union(a: Progress, b: Progress): Progress {
  const epoch = Math.max(a.epoch, b.epoch)
  // A word that was reset on purpose since then stays reset, also when it has been answered again.
  const reset = (k: string, s: ItemState) => [a, b].some((p) => (p.gone[k] ?? 0) >= changedAt(s) || (p.items[k]?.reset ?? 0) >= changedAt(s))
  const kept = (p: Progress): Progress => ({ ...p, epoch, items: Object.fromEntries(Object.entries(p.items).filter(([k, s]) => !reset(k, s))) })
  return combine(kept(a), kept(b), rejoin)
}

/** An epoch later than everything in `p`, even items stamped while the device clock was ahead. */
export const epochAfter = (p: Progress, now = Date.now()) =>
  Math.max(now, p.epoch + 1, ...Object.values(p.items).map((s) => changedAt(s) + 1), ...Object.values(p.gone).map((t) => t + 1))

// ───────────── snapshots ─────────────

export interface SnapshotInfo {
  /** `d:YYYY-MM-DD` for the daily ones, `p:<ms>` for those taken before a risky action */
  id: string
  at: number
  items: number
  answers: number
}

const KEEP_DAILY = 7
const KEEP_WEEKLY = 5
const KEEP_SPECIAL = 5

/** Ids of snapshots that are no longer needed: keeps 7 days, then one a week for 5 weeks, and the last 5 special ones. */
export function expiredSnapshots(ids: readonly string[]): string[] {
  const daily = ids.filter((i) => i.startsWith('d:')).sort().reverse()
  const special = ids.filter((i) => i.startsWith('p:')).sort((a, b) => Number(b.slice(2)) - Number(a.slice(2)))
  const keep = new Set([...daily.slice(0, KEEP_DAILY), ...special.slice(0, KEEP_SPECIAL)])
  const weeks = new Set<number>()
  for (const id of daily.slice(KEEP_DAILY)) {
    // Day 0 (1 January 1970) was a Thursday; +3 makes weeks start on Monday.
    const week = Math.floor((Date.parse(id.slice(2)) / 86_400_000 + 3) / 7)
    if (weeks.has(week) || weeks.size >= KEEP_WEEKLY) continue
    weeks.add(week)
    keep.add(id)
  }
  return ids.filter((i) => !keep.has(i))
}
