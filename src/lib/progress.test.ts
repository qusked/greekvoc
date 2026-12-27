import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, emptyProgress, expiredSnapshots, merge, parse, parseText, serialize, sumDays, union, type Progress } from './progress'
import { applyAnswer, INTERVALS, type ItemState } from './srs'

const ok = (raw: unknown): Progress => {
  const p = parse(raw)
  if (p.kind !== 'ok') throw new Error(p.kind)
  return p.progress
}

const item = (box: number, at: number): ItemState => ({ box, due: box, right: 1, wrong: 0, last: at, at })
const make = (p: Partial<Progress>): Progress => {
  const full = { ...emptyProgress(), ...p }
  return { ...full, days: sumDays(full.logs) }
}

describe('parse', () => {
  it('tells nothing, junk and newer data apart', () => {
    expect(parse(undefined).kind).toBe('absent')
    expect(parse(null).kind).toBe('absent')
    expect(parse('x').kind).toBe('bad')
    expect(parse({ v: 1, items: {} }).kind).toBe('bad')
    expect(parse({ v: 2, items: {}, days: {} }).kind).toBe('bad')
    expect(parse({ v: 3 }).kind).toBe('newer')
    expect(parseText(null).kind).toBe('absent')
    expect(parseText('{"v":2,"ite').kind).toBe('bad')
    expect(parseText('null').kind).toBe('bad')
  })

  it('upgrades a version 1 record', () => {
    const p = ok({
      v: 1,
      rev: 12,
      items: { 'w:α': { box: 2, due: 5, right: 2, wrong: 1, last: 9, known: true }, bad: { box: 'x' } },
      days: { '2026-11-20': { n: 5, ok: 4 }, nope: { n: 1, ok: 1 } },
      settings: { goal: 80, tenses: ['aor', 'zzz'], reverseShare: 7 },
    })
    expect(p.items).toEqual({ 'w:α': { box: 2, due: 5, right: 2, wrong: 1, last: 9, known: true } })
    expect(p.logs).toEqual({ v1: { '2026-11-20': { n: 5, ok: 4 } } })
    expect(p.days).toEqual({ '2026-11-20': { n: 5, ok: 4 } })
    expect(p.settings).toEqual({ goal: 80, tenses: ['aor'], reverseShare: 1 })
  })

  it('clamps damaged item values so scheduling never breaks', () => {
    const p = ok({ v: 1, items: { a: { box: -2, due: 5.4 }, b: { box: 2.5, due: 9 }, c: { box: 99, due: 1, right: -3 } }, days: { '2026-01-01': { n: 2, ok: 9 }, '2026-01-02': { n: -1, ok: 0 } } })
    expect(p.items.a).toMatchObject({ box: 0, due: 5 })
    expect(p.items.b.box).toBe(3)
    expect(p.items.c).toMatchObject({ box: INTERVALS.length - 1, right: 0 })
    expect(p.days).toEqual({ '2026-01-01': { n: 2, ok: 2 } })
    expect(Number.isFinite(applyAnswer(p.items.b, true, 100).due)).toBe(true)
  })

  it('carries fields it does not know through a save', () => {
    const raw = { v: 2, epoch: 0, items: { a: { ...item(1, 5), tile: 3 } }, gone: {}, logs: {}, settings: { ...DEFAULT_SETTINGS, voice: 'el' }, settingsAt: 1, badges: ['x'] }
    const again = JSON.parse(serialize(merge(ok(raw), emptyProgress())))
    expect(again.items.a.tile).toBe(3)
    expect(again.settings.voice).toBe('el')
    expect(again.badges).toEqual(['x'])
  })

  it('survives a round trip', () => {
    const p = make({ items: { a: item(1, 5) }, gone: { b: 3 }, logs: { x: { '2026-01-01': { n: 2, ok: 1 } } }, epoch: 4, settingsAt: 2 })
    expect(ok(JSON.parse(serialize(p)))).toEqual(p)
  })
})

describe('merge', () => {
  it('never lets an empty copy win', () => {
    const p = make({ items: { a: item(3, 5) }, logs: { x: { '2026-01-01': { n: 2, ok: 1 } } }, settingsAt: 9, settings: { ...DEFAULT_SETTINGS, goal: 90 } })
    expect(merge(p, emptyProgress())).toEqual(p)
    expect(merge(emptyProgress(), p)).toEqual(p)
  })

  it('takes the later change per item and adds up devices', () => {
    const a = make({ items: { x: item(1, 10), y: item(5, 3) }, logs: { d1: { '2026-01-01': { n: 2, ok: 1 } } } })
    const b = make({ items: { x: item(4, 8), y: item(0, 7) }, logs: { d1: { '2026-01-01': { n: 1, ok: 1 } }, d2: { '2026-01-01': { n: 10, ok: 5 } } } })
    const m = merge(a, b)
    expect([m.items.x.box, m.items.y.box]).toEqual([1, 0])
    expect(m.days).toEqual({ '2026-01-01': { n: 12, ok: 6 } })
  })

  it('keeps deleted items deleted, until they are practised again', () => {
    const old = make({ items: { x: item(4, 8) } })
    const removed = make({ gone: { x: 9 } })
    expect(merge(old, removed).items).toEqual({})
    const again = merge(removed, make({ items: { x: item(1, 12) } }))
    expect(again.items.x.box).toBe(1)
    expect(again.gone).toEqual({})
  })

  it('drops what a reset discarded but keeps practice done after it', () => {
    const epoch = Date.UTC(2026, 0, 10, 12)
    const reset = make({ epoch })
    const offline = make({
      items: { before: item(4, epoch - 5), after: item(1, epoch + 5) },
      logs: { d: { '2026-01-05': { n: 9, ok: 9 }, '2026-01-12': { n: 3, ok: 2 } } },
    })
    for (const m of [merge(reset, offline), merge(offline, reset)]) {
      expect(Object.keys(m.items)).toEqual(['after'])
      expect(m.days).toEqual({ '2026-01-12': { n: 3, ok: 2 } })
    }
  })

  it('keeps answers given later on the day of a reset', () => {
    const epoch = new Date(2026, 0, 10, 9).getTime()
    const other = make({ logs: { d: { '2026-01-10': { n: 60, ok: 50, at: epoch + 5 } } } })
    expect(merge(make({ epoch }), other).days).toEqual({ '2026-01-10': { n: 60, ok: 50 } })
    const before = make({ logs: { d: { '2026-01-10': { n: 60, ok: 50, at: epoch - 5 } } } })
    expect(merge(make({ epoch }), before).days).toEqual({})
  })

  it('gives the same result in any order and when repeated', () => {
    let seed = 7
    const rnd = (n: number) => (seed = (seed * 48271) % 2147483647) % n
    const day = 86_400_000
    const base = Date.UTC(2026, 0, 1)
    const random = (): Progress => {
      const p = make({ epoch: rnd(3) === 0 ? base + 2 * day : 0, settingsAt: rnd(3), settings: { ...DEFAULT_SETTINGS, goal: 10 + rnd(3) } })
      for (const k of 'abcdef') {
        const at = base + rnd(6) * day
        if (rnd(3) === 0) p.gone[k] = at
        else if (rnd(2)) p.items[k] = item(rnd(5), at)
      }
      for (const d of ['d1', 'd2']) p.logs[d] = { [`2026-01-0${1 + rnd(6)}`]: { n: 5 + rnd(4), ok: rnd(5) } }
      p.days = sumDays(p.logs)
      return p
    }
    for (let i = 0; i < 400; i++) {
      const [a, b, c] = [random(), random(), random()]
      const ab = merge(a, b)
      expect(serialize(ab)).toBe(serialize(merge(b, a)))
      expect(serialize(merge(ab, b))).toBe(serialize(ab))
      expect(serialize(merge(ab, a))).toBe(serialize(ab))
      expect(serialize(merge(ab, c))).toBe(serialize(merge(a, merge(b, c))))
    }
  })
})

describe('snapshots', () => {
  it('keeps 7 days, 5 weekly ones and the last 5 special ones', () => {
    const daily = Array.from({ length: 60 }, (_, i) => `d:${new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)}`)
    const special = Array.from({ length: 8 }, (_, i) => `p:${1000 + i}`)
    const gone = new Set(expiredSnapshots([...daily, ...special]))
    const kept = [...daily, ...special].filter((i) => !gone.has(i))
    expect(kept.filter((i) => i.startsWith('p:'))).toEqual(special.slice(3))
    const d = kept.filter((i) => i.startsWith('d:'))
    expect(d).toHaveLength(12)
    expect(d.slice(-7)).toEqual(daily.slice(-7))
  })

  it('reaches back about a month when run every day', () => {
    let ids: string[] = []
    for (let i = 0; i < 90; i++) {
      ids.push(`d:${new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)}`)
      const gone = new Set(expiredSnapshots(ids))
      ids = ids.filter((x) => !gone.has(x))
    }
    expect(ids.length).toBe(12)
    const age = (Date.parse(ids.at(-1)!.slice(2)) - Date.parse(ids[0].slice(2))) / 86_400_000
    expect(age).toBeGreaterThanOrEqual(27)
  })
})

describe('joining separate histories', () => {
  const old: ItemState = { box: 6, due: 90, right: 9, wrong: 1, last: 100, at: 100 }
  const p = (items: Progress['items'], gone: Progress['gone'] = {}) => make({ items, gone })
  const both = (a: Progress, b: Progress) => {
    const joined = union(a, b)
    expect(serialize(union(b, a))).toBe(serialize(joined))
    return joined
  }

  it('keeps a high level when the word was only started over', () => {
    const joined = both(p({ a: item(1, 200) }), p({ a: old }))
    expect(joined.items.a).toMatchObject({ box: 6, due: 90, right: 9, wrong: 1 })
    // Neither copy brings the low level back afterwards, whichever way it arrives.
    for (const again of [p({ a: item(1, 200) }), p({ a: old })]) {
      expect(merge(joined, again).items.a).toEqual(joined.items.a)
      expect(union(joined, again).items.a).toEqual(joined.items.a)
    }
  })

  it('believes a mistake, a longer history and a reset on purpose', () => {
    const lapse: ItemState = { box: 0, due: 1, right: 0, wrong: 1, last: 200, at: 200 }
    expect(both(p({ a: lapse }), p({ a: old })).items.a).toEqual(lapse)
    const longer: ItemState = { ...old, box: 1, right: 12, at: 200 }
    expect(both(p({ a: longer }), p({ a: old })).items.a).toEqual(longer)
    expect(both(p({}, { a: 150 }), p({ a: old })).items.a).toBeUndefined()
    expect(both(p({ a: { ...item(1, 200), reset: 150 } }), p({ a: old })).items.a.box).toBe(1)
  })

  it('keeps "I know this", which has few answers', () => {
    for (const right of [0, 1]) {
      const known: ItemState = { box: 5, due: 135, right, wrong: 0, last: 100, at: 100, known: true }
      expect(both(p({ a: item(1, 200) }), p({ a: known })).items.a).toMatchObject({ box: 5, due: 135, known: true })
    }
  })
})
