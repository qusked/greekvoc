import type { Content } from './content'
import { isReady, listenKeys } from './listening'
import { pronounKeys } from './pronouns'
import { sceneKeys, type Scene } from './scenes'
import { RELEARN_GAP, type PickKind, type Session } from './session'
import { INTERVALS, type ItemState } from './srs'
import { aspectKeys, endingKeys, mixedOrder } from './verbs'

/**
 * The daily session: the most urgent reviews from every area and a few new things, chosen once a day, evenly mixed and
 * never more than the daily goal. Only the list is stored; what is left of it follows from the progress itself, so
 * closing the app or practising the same things elsewhere cannot confuse it.
 */

export type Area = 'words' | 'verbs' | 'pronouns' | 'pictures' | 'listening'
export const AREAS: readonly Area[] = ['words', 'verbs', 'pronouns', 'pictures', 'listening']

type Items = Readonly<Record<string, ItemState>>

export const areaOf = (key: string): Area => (key[0] === 'w' ? 'words' : key[0] === 'p' ? 'pronouns' : key[0] === 'o' ? 'pictures' : key[0] === 'l' ? 'listening' : 'verbs')

/** What a question is about: a noun as a word, as a picture and heard, a verb as a word, in its two forms and in the contrast. */
export const subjectOf = (key: string): string => (/^[woslc]:/.test(key) ? key.slice(2).replace(/:(past|perf)$/, '') : key)

/** Everything that can be asked, by area, in the order in which it is introduced. */
export function areaKeys(content: Content, scenes: readonly Scene[]): Record<Area, string[]> {
  return {
    words: content.wordOrder,
    verbs: [...new Set([...mixedOrder(content), ...endingKeys(), ...aspectKeys(content)])],
    pronouns: pronounKeys(content),
    pictures: [...new Set(scenes.flatMap(sceneKeys))],
    listening: listenKeys(content),
  }
}

/** Things not yet seen in the pictures: first the picture that has been begun, then the others. */
export function newPictureKeys(scenes: readonly Scene[], items: Items): string[] {
  const begun = (s: Scene) => sceneKeys(s).filter((k) => items[k]).length / s.order.length
  const order = [...scenes].sort((a, b) => begun(b) - begun(a))
  return [...new Set(order.flatMap(sceneKeys))].filter((k) => !items[k])
}

export interface Plan {
  day: number
  /** the history it was made from; after a reset or restore it no longer applies */
  epoch: number
  /** in the order in which they are asked */
  keys: string[]
  /** those that were new when the plan was made */
  fresh: string[]
}

/** How new things are shared out: mostly words. */
const NEW_PATTERN: readonly Area[] = ['words', 'verbs', 'words', 'listening', 'words', 'pictures', 'words', 'pronouns', 'words', 'verbs', 'listening', 'pictures']

/** Room for new things: at most a sixth of the goal, and none when reviews fill the day. */
export const newRoom = (goal: number, due: number) => Math.max(0, Math.min(Math.round(goal / 6), Math.floor((goal - due) / 3)))

/** How late a review is, measured against its interval: three days matter more after a one-day step than after a month. */
const urgency = (s: ItemState, day: number) => (day - s.due + 1) / Math.max(1, INTERVALS[s.box] ?? 1)

export function dueKeys(all: Record<Area, readonly string[]>, items: Items, day: number): Record<Area, string[]> {
  const of = (a: Area) =>
    all[a].filter((k) => items[k] && items[k].due <= day).sort((x, y) => urgency(items[y], day) - urgency(items[x], day) || items[x].last - items[y].last)
  return { words: of('words'), verbs: of('verbs'), pronouns: of('pronouns'), pictures: of('pictures'), listening: of('listening') }
}

/** Spreads every group evenly over the whole session, so the areas take turns. */
function mix(groups: readonly (readonly string[])[]): string[] {
  return groups
    .flatMap((g, n) => g.map((key, i) => ({ key, at: (i + 0.5) / g.length, n })))
    .sort((a, b) => a.at - b.at || a.n - b.n)
    .map((x) => x.key)
}

export function makePlan(all: Record<Area, readonly string[]>, scenes: readonly Scene[], items: Items, day: number, goal: number, epoch = 0): Plan {
  const due = dueKeys(all, items, day)
  const total = AREAS.reduce((n, a) => n + due[a].length, 0)

  // One question can give away another about the same thing: only the more urgent of them is asked, the other waits.
  const subjects = new Set<string>()
  const candidates = AREAS.flatMap((a) => due[a])
    .sort((x, y) => urgency(items[y], day) - urgency(items[x], day))
    .filter((k) => !subjects.has(subjectOf(k)) && subjects.add(subjectOf(k)))
  // Every area gets a place even when one of them has hundreds waiting; the most urgent fill the rest.
  const chosen = new Set(AREAS.flatMap((a) => candidates.filter((k) => areaOf(k) === a).slice(0, Math.floor(goal / 8))))
  for (const k of candidates) {
    if (chosen.size >= goal) break
    chosen.add(k)
  }

  const unseen: Record<Area, string[]> = {
    words: all.words.filter((k) => !items[k]),
    verbs: all.verbs.filter((k) => !items[k]),
    pronouns: all.pronouns.filter((k) => !items[k]),
    pictures: newPictureKeys(scenes, items),
    // Only words that can already be read, and none at all where nothing can be heard.
    listening: all.listening.filter((k) => !items[k] && isReady(k, items)),
  }
  const fresh: string[] = []
  const room = newRoom(goal, total)
  // The pattern goes on where the last list stopped: with a small goal it would otherwise never get past its beginning.
  const begun = AREAS.reduce((n, a) => n + all[a].filter((k) => items[k]).length, 0)
  for (let i = begun; fresh.length < room && AREAS.some((a) => unseen[a].length); i++) {
    const key = unseen[NEW_PATTERN[i % NEW_PATTERN.length]].shift()
    if (!key || subjects.has(subjectOf(key))) continue
    subjects.add(subjectOf(key))
    fresh.push(key)
  }

  return { day, epoch, keys: mix([...AREAS.map((a) => due[a].filter((k) => chosen.has(k))), fresh]), fresh }
}

/** The list without listening, for a phone without a Greek voice and for places where sound is impossible. */
export const silent = (plan: Plan): Plan => ({ ...plan, keys: plan.keys.filter((k) => areaOf(k) !== 'listening'), fresh: plan.fresh.filter((k) => areaOf(k) !== 'listening') })

/** After travelling west today can be earlier than the plan: then a right answer is due again on the day of the plan. */
export const asOf = (plan: Plan, today: number): Plan => (today < plan.day ? { ...plan, day: today } : plan)

/** Still to do: not answered right since the plan was made. */
export function isOpen(plan: Plan, key: string, items: Items): boolean {
  const s = items[key]
  return s ? s.due <= plan.day : plan.fresh.includes(key)
}

/** What counts for the plan: a review whose progress has been erased since is dropped. */
export const planned = (plan: Plan, items: Items) => plan.keys.filter((k) => items[k] || plan.fresh.includes(k))
export const openKeys = (plan: Plan, items: Items) => plan.keys.filter((k) => isOpen(plan, k, items))

/** The next question of the plan, or null when it is finished. Mistakes and new things come back after a few cards. */
export function pickPlanned(plan: Plan, items: Items, session: Session): { key: string; kind: PickKind } | null {
  const mine = session.relearn.filter((r) => plan.keys.includes(r.key))
  const ready = mine.find((r) => session.count - r.at >= RELEARN_GAP)
  if (ready) return { key: ready.key, kind: 'relearn' }
  const waiting = new Set(mine.map((r) => r.key))
  const key = plan.keys.find((k) => !waiting.has(k) && isOpen(plan, k, items))
  if (key) return { key, kind: items[key] ? 'review' : 'new' }
  // Nothing else is left to put in between.
  return mine.length ? { key: mine[0].key, kind: 'relearn' } : null
}

// ───────────── the stored list ─────────────

const LS_TODAY = 'greek-learner-v2-today'

/** Losing the list is harmless: a new one is made from the progress. */
export function readPlan(day: number, known: ReadonlySet<string>): Plan | null {
  try {
    const p = JSON.parse(localStorage.getItem(LS_TODAY) ?? 'null') as Partial<Plan> | null
    if (!p || p.day !== day || !Array.isArray(p.keys) || !Array.isArray(p.fresh)) return null
    // An update may have taken something out of the content.
    return { day, epoch: p.epoch ?? 0, keys: p.keys.filter((k) => known.has(k)), fresh: p.fresh.filter((k) => known.has(k)) }
  } catch {
    return null
  }
}

export function savePlan(plan: Plan) {
  try {
    localStorage.setItem(LS_TODAY, JSON.stringify(plan))
  } catch {
    /* then it only lasts until the app is closed */
  }
}
