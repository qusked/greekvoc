import { describe, expect, it } from 'vitest'
import { buildWordCard, fold, sharesMeaning, type Content, type Word } from './content'
import { newSession, pickNext, recordAnswer } from './session'
import { applyAnswer, dayKey, dayNumber, INTERVALS, markKnown, REMEMBERED_BOX, statusOf, unmarkKnown, type ItemState } from './srs'
import { emptyProgress } from './progress'
import { streak } from './store'

const T = 20_000

describe('srs', () => {
  it('walks a new item through the intervals until it is remembered', () => {
    let s = applyAnswer(undefined, true, T)
    expect(s).toMatchObject({ box: 1, due: T + 1, right: 1, wrong: 0 })
    expect(statusOf(s)).toBe('learning')
    let day = T
    for (let box = 2; box <= REMEMBERED_BOX; box++) {
      day = s.due
      s = applyAnswer(s, true, day)
      expect(s.box).toBe(box)
      expect(s.due).toBe(day + INTERVALS[box])
    }
    expect(statusOf(s)).toBe('known')
    expect(day - T).toBe(1 + 3 + 7)
  })

  it('does not advance when practised before the due day', () => {
    const s = applyAnswer(undefined, true, T)
    const again = applyAnswer(s, true, T)
    expect(again.box).toBe(1)
    expect(again.due).toBe(T + 1)
    expect(again.right).toBe(2)
  })

  it('resets on a wrong answer, even for a known item', () => {
    const known = markKnown(undefined, T)
    expect(statusOf(known)).toBe('known')
    expect(known.due).toBe(T + 35)
    const failed = applyAnswer(known, false, T + 3)
    expect(failed).toMatchObject({ box: 0, due: T + 3, wrong: 1 })
    expect(failed.known).toBeUndefined()
    expect(statusOf(failed)).toBe('learning')
    expect(applyAnswer(failed, true, T + 3).box).toBe(1)
  })

  it('markKnown never lowers a higher box; unmarkKnown returns the item to learning', () => {
    const high: ItemState = { box: 6, due: T + 50, right: 6, wrong: 0, last: 0 }
    expect(markKnown(high, T)).toMatchObject({ box: 6, due: T + 50, known: true })
    const back = unmarkKnown(markKnown(undefined, T), T)
    expect(back).toMatchObject({ box: 1, due: T })
    expect(statusOf(back)).toBe('learning')
  })

  it('caps the box at the last interval', () => {
    let s: ItemState | undefined
    let day = T
    for (let i = 0; i < 20; i++) {
      s = applyAnswer(s, true, day)
      day = s.due
    }
    expect(s!.box).toBe(INTERVALS.length - 1)
  })

  it('uses local calendar days', () => {
    const d = new Date(2026, 10, 20, 23, 30)
    expect(dayKey(dayNumber(d))).toBe('2026-11-20')
    expect(dayNumber(new Date(2026, 10, 21, 0, 10)) - dayNumber(d)).toBe(1)
  })
})

describe('session', () => {
  const order = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const seen = (due: number, last = 0): ItemState => ({ box: 1, due, right: 1, wrong: 0, last })

  it('introduces new items in order when nothing is due', () => {
    expect(pickNext(order, {}, T, newSession())).toEqual({ key: 'a', kind: 'new' })
    expect(pickNext(order, { a: seen(T + 1) }, T, newSession())).toEqual({ key: 'b', kind: 'new' })
  })

  it('prefers due reviews but mixes in a new item every fourth card', () => {
    const items = { a: seen(T), b: seen(T - 1) }
    const s = newSession()
    expect(pickNext(order, items, T, s, () => 0)).toEqual({ key: 'b', kind: 'review' })
    expect(pickNext(order, items, T, { ...s, sinceNew: 3 }, () => 0)).toEqual({ key: 'c', kind: 'new' })
  })

  it('repeats a wrong answer after three other cards, not immediately', () => {
    let s = recordAnswer(newSession(), 'a', false)
    const items = { a: { ...seen(T), box: 0 } }
    expect(pickNext(order, items, T, s)?.key).toBe('b')
    s = recordAnswer(s, 'b', true)
    s = recordAnswer(s, 'c', true)
    expect(pickNext(order, items, T, s)?.key).not.toBe('a')
    s = recordAnswer(s, 'd', true)
    expect(pickNext(order, items, T, s)).toEqual({ key: 'a', kind: 'relearn' })
    s = recordAnswer(s, 'a', true)
    expect(s.relearn).toEqual([])
  })

  it('rotates extra practice through the deck instead of repeating the same few items', () => {
    const items = Object.fromEntries(order.map((k, i) => [k, seen(T + 1 + i, k === 'b' ? 50 : 10)]))
    const pick = pickNext(order, items, T, { ...newSession(), recent: ['a'] }, () => 0)
    expect(pick).toEqual({ key: 'c', kind: 'extra' })
  })

  it('falls back to extra practice when everything is learned and not due', () => {
    const items = Object.fromEntries(order.map((k, i) => [k, seen(T + 1 + i)]))
    const pick = pickNext(order, items, T, { ...newSession(), recent: ['a'] }, () => 0)
    expect(pick).toEqual({ key: 'b', kind: 'extra' })
  })

  it('never returns the card that was just shown while others exist', () => {
    const items = { a: seen(T), b: seen(T) }
    for (let i = 0; i < 20; i++) expect(pickNext(['a', 'b'], items, T, { ...newSession(), recent: ['a'] })?.key).toBe('b')
  })

  it('still returns a card when the deck has a single item', () => {
    expect(pickNext(['a'], { a: seen(T + 5) }, T, { ...newSession(), recent: ['a'] })?.key).toBe('a')
    expect(pickNext([], {}, T, newSession())).toBeNull()
  })

  it('never asks the same item twice in a row, even in tiny decks', () => {
    for (const order of [['a', 'b'], ['a', 'b', 'c'], ['a', 'b', 'c', 'd']]) {
      const items = Object.fromEntries(order.map((k) => [k, seen(T + 5)]))
      let s = newSession()
      let last = ''
      for (let i = 0; i < 100; i++) {
        const { key } = pickNext(order, items, T, s)!
        expect(key).not.toBe(last)
        last = key
        s = recordAnswer(s, key, true)
      }
    }
  })

  it('holds new items back while many reviews wait, and brings them again after', () => {
    const order = Array.from({ length: 200 }, (_, i) => `k${i}`)
    const items = Object.fromEntries(order.slice(0, 100).map((k) => [k, seen(T)]))
    let s = newSession()
    const freshAt: number[] = []
    for (let i = 0; i < 100; i++) {
      const p = pickNext(order, items, T, s)!
      if (p.kind === 'new') freshAt.push(i)
      items[p.key] = seen(T + 1)
      s = recordAnswer(s, p.key, true, p.kind === 'new')
    }
    expect(freshAt[0]).toBeGreaterThan(60)
    expect(freshAt.length).toBeGreaterThan(5)
  })

  it('keeps bringing new items while reviews wait, even when each new item is repeated', () => {
    const order = Array.from({ length: 200 }, (_, i) => `k${i}`)
    const items = Object.fromEntries(order.slice(0, 25).map((k) => [k, seen(T)]))
    let s = newSession()
    let fresh = 0
    for (let i = 0; i < 40; i++) {
      const p = pickNext(order, items, T, s)!
      if (p.kind === 'new') fresh++
      items[p.key] = seen(T + 1)
      s = recordAnswer(s, p.key, p.kind !== 'new', p.kind === 'new')
    }
    expect(fresh).toBeGreaterThanOrEqual(8)
  })
})

describe('content', () => {
  const mk = (el: string, ru: string, pos = 'noun', topic = 't'): Word => ({
    el,
    ru,
    pos,
    level: 'A1',
    topic,
    phrases: [{ el: `Έχω ___ εδώ.`, answer: el, distractors: ['ένα', 'δύο', 'τρία'], ru: 'пример' }],
  })
  const words = [mk('το σπίτι', 'дом'), mk('το βιβλίο', 'книга'), mk('το νερό', 'вода'), mk('το παιδί', 'ребёнок'), mk('τρέχω', 'бежать', 'verb')]
  const content: Content = {
    words,
    verbs: [],
    aspect: [],
    pronouns: [],
    wordByKey: new Map(words.map((w) => [`w:${w.el}`, w])),
    verbByLemma: new Map(),
    wordOrder: words.map((w) => `w:${w.el}`),
  }

  it('makes gap and reverse word cards with one correct option', () => {
    const gap = buildWordCard(content, 'w:το σπίτι', 0)
    expect(gap.type).toBe('gap')
    expect(gap.options.filter((o) => o.correct).map((o) => o.text)).toEqual(['το σπίτι'])
    const rev = buildWordCard(content, 'w:το σπίτι', 1)
    expect(rev.type).toBe('reverse')
    expect(rev.options).toHaveLength(4)
    expect(rev.options.filter((o) => o.correct).map((o) => o.text)).toEqual(['το σπίτι'])
    // same part of speech is preferred for the wrong options
    expect(rev.options.some((o) => o.text === 'τρέχω')).toBe(false)
  })

  it('never offers a second right answer to the Russian prompt', () => {
    const near = [mk('δουλεύω', 'работать', 'verb'), mk('εργάζομαι', 'работать, трудиться', 'verb'), mk('κάνω', 'делать (что-то)', 'verb'), mk('φτιάχνω', 'делать; чинить', 'verb')]
    expect(sharesMeaning(near[0], near[1])).toBe(true)
    expect(sharesMeaning(near[2], near[3])).toBe(true)
    expect(sharesMeaning(near[0], near[2])).toBe(false)
    const all = [...words, ...near]
    const c = { ...content, words: all, wordByKey: new Map(all.map((w) => [`w:${w.el}`, w])) }
    for (let i = 0; i < 50; i++) {
      const card = buildWordCard(c, 'w:δουλεύω', 1)
      expect(card.type).toBe('reverse')
      expect(card.options.map((o) => o.text)).not.toContain('εργάζομαι')
    }
  })

  it('folds accents and final sigma for search', () => {
    expect(fold('Άνθρωπος')).toBe('ανθρωποσ')
    expect(fold('σπίτι')).toBe(fold('ΣΠΙΤΙ'))
  })
})

describe('streak', () => {
  it('counts the streak up to today or yesterday', () => {
    const p = emptyProgress()
    const d = (n: number) => dayKey(T - n)
    p.days = { [d(1)]: { n: 3, ok: 3 }, [d(2)]: { n: 1, ok: 0 }, [d(4)]: { n: 9, ok: 9 } }
    expect(streak(p, T)).toBe(2)
    p.days[d(0)] = { n: 1, ok: 1 }
    expect(streak(p, T)).toBe(3)
    expect(streak(p, T + 2)).toBe(0)
  })
})
