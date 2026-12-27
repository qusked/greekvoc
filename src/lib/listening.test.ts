import { beforeAll, describe, expect, it } from 'vitest'
import { loadContent, sharesMeaning, type Content } from './content'
import { alike, buildListening, checkListening, full, heard, isReady, listenKeys, listenOrder, wordsOf } from './listening'
import { spoken } from './speech'
import type { ItemState } from './srs'

let content: Content
beforeAll(async () => {
  content = await loadContent()
})
const state = (box: number, right = box): ItemState => ({ box, due: 0, right, wrong: 0, last: 1 })

describe('listening', () => {
  it('steps up from the meaning to building the sentence to writing the word', () => {
    const key = 'l:το πρόβλημα'
    const mode = (s?: ItemState) => buildListening(content, key, s ? { [key]: s } : {}).mode
    expect([mode(), mode(state(0, 0)), mode(state(1)), mode(state(2)), mode(state(3))]).toEqual(['choice', 'choice', 'tiles', 'tiles', 'type'])
  })

  it('builds a solvable question for every word at every step', () => {
    for (const key of listenKeys(content))
      for (const box of [0, 1, 4]) {
        const q = buildListening(content, key, { [key]: state(box) })
        expect(full(q.phrase), key).toBe(q.sentence)
        if (q.mode === 'choice') {
          expect(q.options.length, key).toBe(4)
          expect(q.options.filter((o) => o.correct).map((o) => o.text)).toEqual([q.phrase.ru])
          expect(new Set(q.options.map((o) => o.text)).size, key).toBe(4)
        }
        if (q.mode === 'tiles') {
          expect(q.tiles.length).toBeLessThanOrEqual(9)
          expect(checkListening(q, wordsOf(q.sentence).join(' ')), q.sentence).toBe('right')
        }
        if (q.mode === 'type') {
          expect(q.before + q.answer + q.after).toBe(q.sentence)
          expect(checkListening(q, q.answer), q.answer).toBe('right')
          expect(/[a-z]/i.test(q.answer), q.answer).toBe(false)
        }
        // nothing of the sentence is visible before the answer
        if (q.mode !== 'type') expect([q.gap, q.before, q.after]).toEqual(['after', '', ''])
      }
  })

  it('does not offer the meaning of a synonym as a wrong answer', () => {
    for (const key of listenKeys(content).slice(0, 300)) {
      const q = buildListening(content, key, {})
      for (const o of q.options.filter((x) => !x.correct)) {
        const owners = content.words.filter((w) => w.phrases.some((p) => p.ru === o.text))
        expect(owners.some((w) => !sharesMeaning(w, q.word)), `${key}: ${o.text}`).toBe(true)
      }
    }
  })

  it('uses the other sentence next time', () => {
    const key = 'l:το πρόβλημα'
    const a = buildListening(content, key, {})
    expect(buildListening(content, key, {}, Math.random, a.sentence).sentence).not.toBe(a.sentence)
  })

  it('checks order, spelling and accents', () => {
    const q = { answer: 'Έχω ένα μεγάλο πρόβλημα, ναι;' }
    expect(checkListening(q, 'Έχω ένα μεγάλο πρόβλημα ναι')).toBe('right')
    expect(checkListening(q, 'ένα Έχω μεγάλο πρόβλημα ναι')).toBe('wrong')
    expect(checkListening({ answer: 'πρόβλημα' }, ' προβλημα ')).toBe('almost')
    expect(checkListening({ answer: 'πρόβλημα' }, 'πρόβλιμα')).toBe('wrong')
  })

  it.each([
    ['αυγό', 'αβγό'],
    ['εταιρεία', 'εταιρία'],
    ['βρόμικο', 'βρώμικο'],
    ['αυτί', 'αφτί'],
    ['κτίριο', 'κτήριο'],
    ['καβγάς', 'καυγάς'],
    ['φθηνά', 'φτηνά'],
    ["γι' αυτό", 'γι αυτό'],
    ['πορτ-μπαγκάζ', 'πορτ μπαγκάζ'],
    ['παρόλο που', "παρ' όλο που"],
  ])('takes %s and %s for the same when heard', (answer, given) => {
    expect(checkListening({ answer }, given)).toBe('right')
    expect(checkListening({ answer: given }, answer)).toBe('right')
  })

  it('accepts σουπερμάρκετ, but no other word of the list', () => {
    expect(checkListening({ answer: 'σούπερ μάρκετ' }, 'σουπερμάρκετ')).not.toBe('wrong')
    const forms = [...new Set(content.words.map((w) => w.el))]
    const byEar = new Map<string, string>()
    for (const f of forms) {
      // Two words are taken for each other exactly when they are heard alike; comparing every pair is too slow for CI.
      const same = byEar.get(heard(f))
      if (same) expect(`${same} ${f}`).toMatch(/φ[θτ]ην/)
      else byEar.set(heard(f), f)
    }
  })

  it('never offers the same statement in other words as a wrong meaning', () => {
    expect(alike('Январь — первый месяц года.', 'Первый месяц года — январь.')).toBe(true)
    expect(alike('В одном веке сто лет.', 'Сто лет — это один век.')).toBe(true)
    expect(alike('Я живу в большом доме у моря.', 'В доме шесть этажей и один лифт.')).toBe(false)
    for (const key of listenKeys(content)) {
      const q = buildListening(content, key, {})
      for (const o of q.options) if (!o.correct) expect(alike(o.text, q.phrase.ru), `${o.text} / ${q.phrase.ru}`).toBe(false)
    }
  })

  it('offers only words already met, the best known first', () => {
    const [a, b, c] = content.wordOrder
    const items = { [a]: state(1), [c]: state(3) }
    expect(listenOrder(content, items)).toEqual([c, a].map((k) => k.replace('w:', 'l:')))
    expect(isReady(b.replace('w:', 'l:'), items)).toBe(false)
    expect(isReady(a.replace('w:', 'l:'), items)).toBe(false)
    expect(isReady(c.replace('w:', 'l:'), items)).toBe(true)
  })
})

describe('what is said', () => {
  it.each([
    ['καλός, -ή, -ό', 'καλός, καλή, καλό'],
    ['μεγάλος, -η, -ο', 'μεγάλος, μεγάλη, μεγάλο'],
    ['μακρύς, -ιά, -ύ', 'μακρύς, μακριά, μακρύ'],
    ['τεμπέλης, -α, -ικο', 'τεμπέλης, τεμπέλα, τεμπέλικο'],
    ['ενδιαφέρων, -ουσα, -ον', 'ενδιαφέρων, ενδιαφέρουσα, ενδιαφέρον'],
    ['χίλιοι, -ες, -α', 'χίλιοι, χίλιες, χίλια'],
    ['δικός, -ή, -ό μου', 'δικός, δική, δικό μου'],
    ['ένας, μία, ένα', 'ένας, μία, ένα'],
    ['Έχεις παιδιά; — Ναι, «δύο».', 'Έχεις παιδιά; Ναι, δύο.'],
    ['το πορτ-μπαγκάζ', 'το πορτ-μπαγκάζ'],
  ])('%s', (text, said) => expect(spoken(text)).toBe(said))

  it('leaves no abbreviated ending in any word', () => {
    for (const w of content.words) expect(spoken(w.el), w.el).not.toMatch(/(^|\s)-/)
  })
})
