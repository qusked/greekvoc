import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { SCENES } from '../scenes'
import { loadContent, type Content } from './content'
import { newSession, recordAnswer } from './session'
import { applyAnswer, type ItemState } from './srs'
import { AREAS, areaKeys, areaOf, asOf, dueKeys, makePlan, newRoom, openKeys, pickPlanned, planned, readPlan, savePlan, silent, subjectOf, type Area, type Plan } from './today'

const T = 20_000
let content: Content
let all: Record<Area, string[]>
beforeAll(async () => {
  content = await loadContent()
  all = areaKeys(content, SCENES)
})

const state = (box: number, due: number, last = 1): ItemState => ({ box, due, right: box, wrong: 0, last })
// Listening takes other words than reading: both about the same word are never asked together.
const some = (n: number, make: (i: number) => ItemState) => Object.fromEntries(AREAS.flatMap((a) => (a === 'listening' ? all[a].slice(-n || all[a].length) : all[a].slice(0, n)).map((k, i) => [k, make(i)])))

/** Plays a plan to its end the way the trainer does; returns every key asked. */
function play(plan: Plan, items: Record<string, ItemState>, right: (key: string, n: number) => boolean) {
  let session = newSession()
  const asked: string[] = []
  for (let pick = pickPlanned(plan, items, session); pick; pick = pickPlanned(plan, items, session)) {
    if (asked.length > 2000) throw new Error('the session never ends')
    const isNew = pick.kind === 'new'
    const ok = right(pick.key, asked.length)
    items[pick.key] = applyAnswer(items[pick.key], ok, plan.day)
    session = recordAnswer(session, pick.key, ok && !isNew, isNew)
    asked.push(pick.key)
  }
  return asked
}

describe('the list for today', () => {
  it('knows the area of every key and lists each once', () => {
    for (const a of AREAS) {
      expect(all[a].length).toBeGreaterThan(0)
      expect(new Set(all[a]).size).toBe(all[a].length)
      for (const k of all[a]) expect(areaOf(k), k).toBe(a)
    }
  })

  it('starts a beginner with a few new things from every area', () => {
    const plan = makePlan(all, SCENES, {}, T, 60)
    expect(plan.keys).toHaveLength(10)
    expect([...plan.fresh].sort()).toEqual([...plan.keys].sort())
    expect(new Set(plan.keys.map(areaOf)).size).toBe(4)
    // not the same noun as a word and as a picture
    expect(new Set(plan.keys.map(subjectOf)).size).toBe(plan.keys.length)
  })

  it('is never longer than the goal, gives every area a place and leaves new things for later', () => {
    const items = some(40, () => state(2, T - 1))
    for (const k of all.words.slice(0, 500)) items[k] = state(1, T - 30)
    const plan = makePlan(all, SCENES, items, T, 40)
    expect(plan.keys).toHaveLength(40)
    expect(plan.fresh).toEqual([])
    for (const a of AREAS) expect(plan.keys.filter((k) => areaOf(k) === a).length, a).toBeGreaterThanOrEqual(5)
  })

  it('takes the reviews that suffer most from waiting', () => {
    const [a, b, c] = all.words
    const items = { [a]: state(6, T - 5), [b]: state(1, T - 3), [c]: state(4, T + 1) }
    expect(dueKeys(all, items, T).words).toEqual([b, a])
  })

  it('lets the areas take turns', () => {
    const plan = makePlan(all, SCENES, some(10, () => state(2, T)), T, 60)
    const areas = plan.keys.map(areaOf)
    for (let i = 0; i + 3 < areas.length; i++) expect(new Set(areas.slice(i, i + 4)).size).toBeGreaterThan(1)
  })

  it('asks only one question about the same thing; the other waits for the next list', () => {
    const [noun, verb] = ['το τετράδιο', 'βλέπω']
    const items = Object.fromEntries([`w:${noun}`, `o:${noun}`, `w:${verb}`, `s:${verb}:past`, `s:${verb}:perf`].map((k) => [k, state(2, T)]))
    const { keys, fresh } = makePlan(all, SCENES, items, T, 60)
    expect(keys.filter((k) => !fresh.includes(k)).map(subjectOf).sort()).toEqual([verb, noun].sort())
    expect(new Set(keys.map(subjectOf)).size).toBe(keys.length)
  })

  it('lets the more urgent of two such questions go first, whatever its area', () => {
    const items = { 'w:το σπίτι': state(1, T), 'o:το τετράδιο': state(1, T - 1), 'w:το τετράδιο': state(1, T) }
    const { keys } = makePlan(all, SCENES, items, T, 60)
    expect(keys).toContain('o:το τετράδιο')
    expect(keys).not.toContain('w:το τετράδιο')
  })

  it.each([10, 20, 30, 60])('introduces something from every area with a goal of %i', (goal) => {
    const items: Record<string, ItemState> = {}
    let n = 0
    for (let day = T; day < T + 90; day++) play(makePlan(all, SCENES, items, day, goal), items, () => n++ % 8 !== 0)
    for (const a of AREAS) expect(all[a].filter((k) => items[k]).length, a).toBeGreaterThan(2)
  })

  it('offers a word for listening only after it can be read, and never where nothing can be heard', () => {
    const items = some(0, () => state(2, T))
    for (const k of all.words.slice(0, 20)) items[k] = state(1, T + 5)
    expect(makePlan(all, SCENES, items, T, 60).keys.some((k) => areaOf(k) === 'listening')).toBe(false)
    for (const k of all.words.slice(0, 20)) items[k] = state(2, T + 5)
    const plan = makePlan(all, SCENES, items, T, 60)
    expect(plan.fresh.some((k) => areaOf(k) === 'listening')).toBe(true)
    expect(makePlan({ ...all, listening: [] }, SCENES, items, T, 60).keys.some((k) => areaOf(k) === 'listening')).toBe(false)
    const quiet = silent(plan)
    expect(quiet.keys).toEqual(plan.keys.filter((k) => areaOf(k) !== 'listening'))
    play(quiet, items, () => true)
    expect(openKeys(quiet, items)).toEqual([])
  })

  it('makes room for new things only when few reviews wait', () => {
    expect(newRoom(60, 0)).toBe(10)
    expect(newRoom(60, 51)).toBe(3)
    expect(newRoom(60, 60)).toBe(0)
    expect(newRoom(60, 500)).toBe(0)
  })
})

describe('the session', () => {
  it('ends, asks everything, and asks new things twice', () => {
    const items = some(5, () => state(2, T))
    const plan = makePlan(all, SCENES, items, T, 60)
    const asked = play(plan, items, () => true)
    expect(new Set(asked)).toEqual(new Set(plan.keys))
    for (const k of plan.keys) expect(asked.filter((x) => x === k).length, k).toBe(plan.fresh.includes(k) ? 2 : 1)
    expect(openKeys(plan, items)).toEqual([])
  })

  it('repeats mistakes until they are right, not at once while others wait', () => {
    const items = some(5, () => state(2, T))
    const plan = makePlan(all, SCENES, items, T, 60)
    const bad = plan.keys[0]
    let failed = 0
    const asked = play(plan, items, (k) => k !== bad || failed++ > 1)
    const at = asked.flatMap((k, i) => (k === bad ? [i] : []))
    expect(at).toHaveLength(3)
    expect(at[1] - at[0]).toBeGreaterThan(3)
    expect(openKeys(plan, items)).toEqual([])
  })

  it('continues after the app was closed, and counts what was practised elsewhere', () => {
    const items = some(5, () => state(2, T))
    const plan = makePlan(all, SCENES, items, T, 60)
    items[plan.keys[0]] = applyAnswer(items[plan.keys[0]], true, T)
    items[plan.keys[1]] = applyAnswer(items[plan.keys[1]], false, T)
    expect(openKeys(plan, items)).toEqual(plan.keys.slice(1))
    expect(pickPlanned(plan, items, newSession())?.key).toBe(plan.keys[1])
  })

  it('ends when the date has moved back since it was made', () => {
    const plan = makePlan(all, SCENES, {}, T + 1, 60)
    const items: Record<string, ItemState> = {}
    play(asOf(plan, T), items, () => true)
    expect(openKeys(asOf(plan, T), items)).toEqual([])
  })

  it('drops reviews whose progress was erased', () => {
    const items = some(5, () => state(2, T))
    const plan = makePlan(all, SCENES, items, T, 60)
    expect(planned(plan, {})).toEqual(plan.fresh)
    expect(openKeys(plan, {})).toEqual(plan.fresh)
  })

  it('keeps up over two months at 60 a day with some mistakes', () => {
    const items: Record<string, ItemState> = {}
    let n = 0
    for (let day = T; day < T + 60; day++) {
      const plan = makePlan(all, SCENES, items, day, 60)
      expect(plan.keys.length).toBeGreaterThan(0)
      expect(plan.keys.length).toBeLessThanOrEqual(60)
      play(plan, items, () => n++ % 6 !== 0)
    }
    const left = AREAS.reduce((s, a) => s + dueKeys(all, items, T + 60)[a].length, 0)
    console.info(`after 60 days: ${Object.keys(items).length} started, ${left} due, ${n / 60} answers a day`)
    expect(left).toBeLessThan(120)
  })
})

describe('the stored list', () => {
  beforeEach(() => {
    const data = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) })
  })

  it('is read back on the same day only, without things no longer in the content', () => {
    savePlan({ day: T, epoch: 5, keys: ['w:a', 'w:b'], fresh: ['w:b'] })
    expect(readPlan(T, new Set(['w:a']))).toEqual({ day: T, epoch: 5, keys: ['w:a'], fresh: [] })
    expect(readPlan(T + 1, new Set(['w:a']))).toBeNull()
  })

  it('survives a damaged record', () => {
    localStorage.setItem('greek-learner-v2-today', '{"day":')
    expect(readPlan(T, new Set())).toBeNull()
  })
})
