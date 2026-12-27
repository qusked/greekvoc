import { useSyncExternalStore } from 'react'
import { KEY_META, KEY_PROGRESS, KEY_V1_ARCHIVE, readKv, readSnapshots, readV1, snapshotIds, updateKv, writeKv, writeSnapshot } from './db'
import {
  changedAt,
  emptyProgress,
  epochAfter,
  expiredSnapshots,
  isBlank,
  merge,
  parse,
  parseText,
  serialize,
  sumDays,
  totalAnswers,
  union,
  type DayLog,
  type Parsed,
  type Progress,
  type Settings,
  type SnapshotInfo,
} from './progress'
import { applyAnswer, dayKey, dayNumber, markKnown, unmarkKnown, type ItemState } from './srs'

export type { DayLog, Progress, Settings } from './progress'

/** Version 1 key: read, never written. */
const LS_V1 = 'greek-learner-progress'
const LS_KEY = 'greek-learner-v2-progress'
const LS_META = 'greek-learner-v2-meta'
const LS_DAMAGED = 'greek-learner-v2-damaged'

interface Meta {
  device: string
  /** revision of the version 1 record that has already been taken over; -1 = none */
  v1rev: number
}

/** Why saved progress could not be opened. The app must not carry on as if there were none. */
export class LoadError extends Error {
  readonly reason: 'unreadable' | 'damaged' | 'newer'
  constructor(reason: 'unreadable' | 'damaged' | 'newer', cause?: unknown) {
    super(`progress ${reason}`, { cause })
    this.reason = reason
  }
}

let state: Progress = emptyProgress()
let meta: Meta = { device: '', v1rev: -1 }
let loaded = false
/** true while the last attempt to save failed in every storage */
let saveFailed = false
const listeners = new Set<() => void>()
const changeListeners = new Set<() => void>()
let saveTimer: ReturnType<typeof setTimeout> | undefined
let saving: Promise<unknown> = Promise.resolve()
/** the localStorage text this instance last read or wrote; anything else there came from another tab or window */
let lastLs: string | null = null
let seenDay = dayNumber()

const notify = () => listeners.forEach((l) => l())

const lsGet = (key: string): string | null => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
const lsSet = (key: string, value: string): boolean => {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

// ───────────── saving ─────────────

/** Brings in changes from another copy without losing local ones. */
function absorb(other: Progress) {
  if (other === state) return
  const next = merge(state, other)
  if (serialize(next) === serialize(state)) return
  state = next
  notify()
}

/** localStorage is a synchronous safety net in case the tab is closed mid-write. */
function saveLs(): boolean {
  const current = lsGet(LS_KEY)
  if (current !== lastLs) {
    const p = parseText(current)
    if (p.kind === 'newer') return false
    if (p.kind === 'ok') absorb(p.progress)
    if (p.kind === 'bad' && current !== null) lsSet(LS_DAMAGED, current)
  }
  const text = serialize(state)
  if (!lsSet(LS_KEY, text)) return false
  lastLs = text
  return true
}

async function saveIdb(): Promise<void> {
  let merged: Progress | undefined
  await updateKv(KEY_PROGRESS, (stored) => {
    const p = parse(stored)
    if (p.kind === 'newer') throw new Error('stored progress is from a newer version')
    merged = p.kind === 'ok' ? merge(state, p.progress) : state
    const out: Record<string, unknown> = { [KEY_PROGRESS]: JSON.parse(serialize(merged)), [KEY_META]: meta }
    if (p.kind === 'bad') out[`damaged-${Date.now()}`] = stored
    return out
  })
  if (merged) absorb(merged)
}

function persist(): Promise<unknown> {
  const lsOk = saveLs()
  saving = saving.then(async () => {
    let ok = lsOk
    try {
      await saveIdb()
      ok = true
    } catch (e) {
      console.error('save failed', e)
    }
    // Only now is version 1 really taken over; claiming it earlier could hide those answers after a failed save.
    if (ok) lsSet(LS_META, JSON.stringify(meta))
    if (saveFailed === ok) {
      saveFailed = !ok
      notify()
    }
  })
  return saving
}

function commit(next: Progress) {
  state = next
  notify()
  changeListeners.forEach((l) => l())
  if (!loaded) return
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    saveTimer = undefined
    persist()
  }, 150)
}

export function flush() {
  if (!loaded || (saveTimer === undefined && !saveFailed)) return
  clearTimeout(saveTimer)
  saveTimer = undefined
  persist()
}

/** Takes over progress saved by another open tab or window. */
function adopt(raw: string | null) {
  if (!loaded || raw === null || raw === lastLs) return
  const p = parseText(raw)
  if (p.kind !== 'ok') return
  absorb(p.progress)
}

function resync() {
  adopt(lsGet(LS_KEY))
  if (saveFailed) persist()
  // After midnight the day counter, streak and due counts must refresh even without a new answer.
  const d = dayNumber()
  if (d !== seenDay) {
    seenDay = d
    dailySnapshot()
    state = { ...state }
    notify()
  }
}

// ───────────── loading ─────────────

type Read = Parsed | { kind: 'error'; error: unknown }

async function readRecord(read: () => Promise<unknown>): Promise<{ raw: unknown; parsed: Read }> {
  try {
    const raw = await read()
    return { raw, parsed: parse(raw) }
  } catch (error) {
    return { raw: undefined, parsed: { kind: 'error', error } }
  }
}

function readMeta(...sources: unknown[]): Meta {
  for (const s of sources) {
    const m = s as Partial<Meta> | null | undefined
    if (m && typeof m.device === 'string' && m.device && typeof m.v1rev === 'number') return { device: m.device, v1rev: m.v1rev }
  }
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  return { device: Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(''), v1rev: -1 }
}

const revOf = (raw: unknown): number => {
  const r = (raw as { rev?: unknown } | null | undefined)?.rev
  return typeof r === 'number' && Number.isFinite(r) && r >= 0 ? r : 0
}

const tryJson = (text: string | null): unknown => {
  try {
    return text === null ? null : JSON.parse(text)
  } catch {
    return null
  }
}

/** Reads the version 1 copies. Like version 1 did, prefers the higher revision, then the one with more answers. */
async function loadV1(): Promise<{ read: Read; rev: number; raw: { idb: unknown; ls: string | null } }> {
  const lsText = lsGet(LS_V1)
  const idb = await readRecord(readV1)
  const ls = parseText(lsText)
  const raw = { idb: idb.raw, ls: lsText }
  const lsRev = revOf(tryJson(lsText))
  const idbRev = revOf(idb.raw)
  if (idb.parsed.kind === 'ok' && ls.kind === 'ok') {
    const lsNewer = lsRev !== idbRev ? lsRev > idbRev : totalAnswers(ls.progress) > totalAnswers(idb.parsed.progress)
    return lsNewer ? { read: ls, rev: lsRev, raw } : { read: idb.parsed, rev: idbRev, raw }
  }
  if (idb.parsed.kind === 'ok') return { read: idb.parsed, rev: idbRev, raw }
  if (ls.kind === 'ok') return { read: ls, rev: lsRev, raw }
  return { read: idb.parsed.kind === 'absent' ? ls : idb.parsed, rev: -1, raw }
}

let initPromise: Promise<void> | undefined

/**
 * Loads saved progress once; safe to call repeatedly. Rejects with a LoadError when something is stored but cannot be
 * used. `force` then starts anyway: saving merges with whatever is stored and sets damaged records aside.
 */
export function initStore(force = false): Promise<void> {
  if (force) initPromise = undefined
  return (initPromise ??= load(force))
}

async function load(force: boolean): Promise<void> {
  const lsText = lsGet(LS_KEY)
  const fromLs = parseText(lsText)
  const { parsed: fromIdb } = await readRecord(() => readKv(KEY_PROGRESS))
  if (fromIdb.kind === 'newer' || fromLs.kind === 'newer') throw new LoadError('newer')

  const idbMeta = await readKv(KEY_META).catch(() => null)
  const nextMeta = readMeta(idbMeta, tryJson(lsGet(LS_META)))

  let next: Progress | null = null
  for (const r of [fromIdb, fromLs]) if (r.kind === 'ok') next = next ? merge(next, r.progress) : r.progress

  // Checked before looking at version 1: its old progress must not pass for the present one.
  if (!next && !force) {
    if (fromIdb.kind === 'error') throw new LoadError('unreadable', fromIdb.error)
    if (fromIdb.kind === 'bad' || fromLs.kind === 'bad') throw new LoadError('damaged')
  }

  // Version 1 may have been used again after the upgrade (an old window, a rollback): take over whatever is new there.
  const v1 = await loadV1()
  if (v1.read.kind === 'ok' && (!next || v1.rev > nextMeta.v1rev)) {
    next = next ? merge(next, v1.read.progress) : v1.read.progress
    nextMeta.v1rev = v1.rev
  }

  if (!next && !force) {
    if (v1.read.kind === 'error') throw new LoadError('unreadable', v1.read.error)
    if (v1.read.kind !== 'absent') throw new LoadError('damaged')
  }

  if (v1.read.kind === 'ok') {
    // A verbatim copy of what the upgrade started from. Best effort: the originals are never modified either.
    await readKv(KEY_V1_ARCHIVE)
      .then((a) => (a === undefined ? writeKv(KEY_V1_ARCHIVE, { at: Date.now(), ...v1.raw }) : undefined))
      .catch((e) => console.error('archive failed', e))
  }

  state = next ?? emptyProgress()
  meta = nextMeta
  // A damaged text must stay "unknown", so that the first save sets it aside before replacing it.
  lastLs = fromLs.kind === 'ok' ? lsText : null
  loaded = true
  notify()
  if (next) persist()
  dailySnapshot()

  navigator.storage?.persist?.().catch(() => {})
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'hidden' ? flush() : resync()))
  window.addEventListener('pagehide', flush)
  window.addEventListener('pageshow', resync)
  window.addEventListener('storage', (e) => e.key === LS_KEY && adopt(e.newValue))
  setInterval(resync, 60_000)
}

/** Everything found in storage, unprocessed, for rescue when loading fails. */
export async function rawDump(): Promise<string> {
  const safe = (p: Promise<unknown>) => p.catch((e) => ({ error: String(e) }))
  const [idb, v1idb, snapshots] = await Promise.all([safe(readKv(KEY_PROGRESS)), safe(readV1()), safe(readSnapshots())])
  return JSON.stringify({ idb, ls: lsGet(LS_KEY), v1idb, v1ls: lsGet(LS_V1), snapshots })
}

// ───────────── reading and changing ─────────────

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useProgress = () => useSyncExternalStore(subscribe, () => state)
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => saveFailed)
export const getProgress = () => state
/** Calls back after every change made by the learner on this device. */
export const onChange = (l: () => void) => {
  changeListeners.add(l)
  return () => changeListeners.delete(l)
}

/** A change time that is always later than the previous one, even if the device clock was moved back. */
const stamp = (prev = 0) => Math.max(Date.now(), prev + 1)

function withItem(p: Progress, key: string, item: ItemState): Progress {
  const at = stamp(Math.max(p.items[key] ? changedAt(p.items[key]) : 0, p.gone[key] ?? 0, p.epoch))
  const { [key]: reset, ...gone } = p.gone
  return { ...p, items: { ...p.items, [key]: { ...item, at, ...(reset === undefined ? {} : { reset }) } }, gone }
}

export function answer(key: string, correct: boolean) {
  const today = dayNumber()
  const dk = dayKey(today)
  const mine = state.logs[meta.device] ?? {}
  const day = mine[dk] ?? { n: 0, ok: 0 }
  const logs = { ...state.logs, [meta.device]: { ...mine, [dk]: { n: day.n + 1, ok: day.ok + (correct ? 1 : 0), at: Date.now() } } }
  commit({ ...withItem(state, key, applyAnswer(state.items[key], correct, today)), logs, days: sumDays(logs) })
}

/** Adds starting levels for items that have no progress yet; never changes existing ones. */
export function seed(entries: Record<string, ItemState>) {
  const fresh = Object.entries(entries).filter(([k]) => !state.items[k] && !state.gone[k])
  if (fresh.length) commit({ ...state, items: { ...state.items, ...Object.fromEntries(fresh) } })
}

export function setKnown(key: string, known: boolean) {
  const today = dayNumber()
  const prev = state.items[key]
  if (!known && !prev) return
  commit(withItem(state, key, known ? markKnown(prev, today) : { ...unmarkKnown(prev, today), reset: changedAt(prev) }))
}

export function resetItem(key: string) {
  const prev = state.items[key]
  if (!prev) return
  const items = { ...state.items }
  delete items[key]
  commit({ ...state, items, gone: { ...state.gone, [key]: stamp(changedAt(prev)) } })
}

export function updateSettings(patch: Partial<Settings>) {
  commit({ ...state, settings: { ...state.settings, ...patch }, settingsAt: stamp(state.settingsAt) })
}

/** Adds the online copy to this one. */
export async function mergeRemote(remote: Progress): Promise<void> {
  if (remote.epoch > state.epoch) await specialSnapshot()
  absorb(remote)
  await persist()
}

/** First contact with an online copy: both histories are kept, even if one of them was reset before. */
export async function joinRemote(remote: Progress): Promise<void> {
  if (remote.epoch !== state.epoch) {
    await specialSnapshot()
    await specialSnapshot(remote)
  }
  absorb(union(state, remote))
  await persist()
}

// ───────────── snapshots, import, reset ─────────────

const dailyId = () => `d:${dayKey(dayNumber())}`

async function takeSnapshot(p: Progress, name: (ids: string[]) => string | null): Promise<void> {
  if (isBlank(p)) return
  const ids = await snapshotIds()
  const id = name(ids)
  if (id === null) return
  // The new one is never dropped, whatever the device clock said when the others were taken.
  const remove = expiredSnapshots([...ids, id]).filter((i) => i !== id)
  await writeSnapshot(id, { at: Date.now(), text: serialize(p) }, remove)
}

const dailySnapshot = () => takeSnapshot(state, (ids) => (ids.includes(dailyId()) ? null : dailyId())).catch((e) => console.error('snapshot failed', e))

/** Taken before a risky action. Fails loudly, so that the action does not happen without it. */
const specialSnapshot = (p = state) =>
  takeSnapshot(p, (ids) => `p:${Math.max(Date.now(), ...ids.filter((i) => i.startsWith('p:')).map((i) => Number(i.slice(2)) + 1))}`)

/** Brings in everything that is stored, so an action that discards history first sees (and snapshots) all of it. */
async function gather(): Promise<void> {
  for (const p of [parse(await readKv(KEY_PROGRESS)), parseText(lsGet(LS_KEY))]) {
    if (p.kind === 'newer') throw new LoadError('newer')
    if (p.kind === 'ok') absorb(p.progress)
  }
}

function openSnapshot(value: unknown): { at: number; progress: Progress } | null {
  const v = value as { at?: unknown; text?: unknown } | undefined
  if (typeof v?.at !== 'number' || typeof v.text !== 'string') return null
  const p = parseText(v.text)
  return p.kind === 'ok' ? { at: v.at, progress: p.progress } : null
}

export async function listSnapshots(): Promise<SnapshotInfo[]> {
  const out: SnapshotInfo[] = []
  for (const { id, value } of await readSnapshots()) {
    const s = openSnapshot(value)
    if (s) out.push({ id, at: s.at, items: Object.keys(s.progress.items).length, answers: totalAnswers(s.progress) })
  }
  return out.sort((a, b) => b.at - a.at)
}

/** Goes back to a snapshot. The present state is kept as a snapshot too, so this can be undone. */
export async function restoreSnapshot(id: string): Promise<void> {
  const found = (await readSnapshots()).find((s) => s.id === id)
  const s = found && openSnapshot(found.value)
  if (!s) throw new Error('snapshot is unusable')
  await gather()
  await specialSnapshot()
  commit({ ...s.progress, epoch: epochAfter(state) })
  flush()
}

/** Adds a backup file to the present progress; see `union` for items that are in both. */
export async function importProgress(file: Progress): Promise<void> {
  await gather()
  await specialSnapshot()
  // The learner chose this file, so an earlier reset must not filter it out.
  commit(union(state, { ...file, epoch: state.epoch }))
  flush()
}

export async function resetAll(): Promise<void> {
  await gather()
  await specialSnapshot()
  commit({ ...emptyProgress(), settings: state.settings, settingsAt: state.settingsAt, epoch: epochAfter(state) })
  flush()
}

// ───────────── derived ─────────────

export function todayLog(p: Progress): DayLog {
  return p.days[dayKey(dayNumber())] ?? { n: 0, ok: 0 }
}

/** Consecutive practice days ending today (or yesterday, if today has not started yet). */
export function streak(p: Progress, today = dayNumber()): number {
  const has = (d: number) => (p.days[dayKey(d)]?.n ?? 0) > 0
  let d = has(today) ? today : today - 1
  let n = 0
  while (has(d)) {
    n++
    d--
  }
  return n
}
