import { describe, expect, it } from 'vitest'
import data from '../data/pronouns.json'
import { fold, type Content, type PronounItem, type PronounSkill } from './content'
import * as P from './pronouns'
import type { ItemState } from './srs'
import { SLOTS } from './verbs'

const pronouns = data as PronounItem[]
const content: Content = { words: [], verbs: [], aspect: [], pronouns, wordByKey: new Map(), verbByLemma: new Map(), wordOrder: [] }
const at = (box: number, right = 0): ItemState => ({ box, due: 0, right, wrong: 0, last: 1 })
const skills = Object.keys(P.PRONOUN_RULES) as PronounSkill[]
const ORDER = ['order', 'imp', 'two']

describe('pronoun sentences', () => {
  it('give every slot of every skill at least three sentences', () => {
    expect(P.pronounKeys(content)).toHaveLength(skills.length * SLOTS)
    for (const k of P.pronounKeys(content)) expect(P.pronounPool(content, k).length, k).toBeGreaterThanOrEqual(3)
  })

  it('never repeat a sentence', () => {
    const all = pronouns.map((x) => x.el.replace('___', x.answer))
    expect(new Set(all).size).toBe(all.length)
  })

  it('never offer a right answer as a wrong one, not even one that differs only in the accent', () => {
    for (const x of pronouns) {
      const { accepted } = P.buildPronoun({ ...content, pronouns: [x] }, `p:${x.skill}:0`, {})
      for (const w of x.wrong) {
        expect(P.checkPronoun({ accepted }, w), `${x.el} / ${w}`).toBe('wrong')
      }
    }
  })
})

describe('order of skills', () => {
  it('contains every key once, in the mixed session and across the groups', () => {
    const mixed = P.pronounKeys(content)
    expect(new Set(mixed).size).toBe(mixed.length)
    expect(P.PRONOUN_GROUPS.flatMap((g) => P.groupKeys(content, g)).sort()).toEqual([...mixed].sort())
  })

  it('starts with one skill, then its neighbour, then mixes them', () => {
    expect(P.pronounKeys(content).slice(0, 6)).toEqual(['p:obj:0', 'p:obj:1', 'p:io:0', 'p:io:1', 'p:obj:2', 'p:io:2'])
  })
})

describe('pronoun cards', () => {
  it('step up from choosing to producing', () => {
    expect([undefined, at(0), at(1), at(2)].map((s) => P.pronounMode('obj', s))).toEqual(['choice', 'choice', 'choice', 'type'])
    expect([undefined, at(0), at(0, 3), at(1), at(5)].map((s) => P.pronounMode('two', s))).toEqual(['choice', 'choice', 'tiles', 'tiles', 'tiles'])
    expect(P.pronounMode('mai', at(5))).toBe('choice')
  })

  it('make tiles that build the answer and do not start solved', () => {
    for (const x of pronouns.filter((x) => ORDER.includes(x.skill))) {
      const q = P.buildPronoun({ ...content, pronouns: [x] }, `p:${x.skill}:0`, { [`p:${x.skill}:0`]: at(1) })
      expect(q.tiles.join(' ')).not.toBe(x.answer.toLocaleLowerCase('el'))
      expect([...q.tiles].sort()).toEqual(x.answer.toLocaleLowerCase('el').split(' ').sort())
      expect(P.checkPronoun(q, x.answer.toLocaleLowerCase('el'))).toBe('right')
      for (const w of x.wrong) expect(P.checkPronoun(q, w), w).toBe('wrong')
    }
  })

  it('explain a rule only the first time and avoid the last sentence', () => {
    const q = P.buildPronoun(content, 'p:obj:0', {})
    expect(q.meet).toBe(true)
    expect(P.buildPronoun(content, 'p:obj:1', { 'p:obj:0': at(1) }).meet).toBe(false)
    for (let i = 0; i < 30; i++) expect(P.buildPronoun(content, 'p:obj:0', {}, Math.random, q.sentence.el).sentence.el).not.toBe(q.sentence.el)
  })
})

describe('checking a typed pronoun', () => {
  it('accepts both spellings of την and forgives a wrong accent', () => {
    const only = (answer: string) => P.buildPronoun({ ...content, pronouns: [{ skill: 'obj', el: 'Α ___ β', answer, wrong: ['x'], ru: '', why: '' }] }, 'p:obj:0', {})
    expect(P.checkPronoun(only('την'), 'τη')).toBe('right')
    expect(P.checkPronoun(only('που'), 'πού')).toBe('wrong')
    expect(P.checkPronoun(only('την'), 'της')).toBe('wrong')
    expect(P.checkPronoun(only('εμένα'), ' Εμενα ')).toBe('almost')
    expect(P.checkPronoun(only("μ'"), 'μ’')).toBe('right')
    expect(P.checkPronoun(only('εγώ'), 'εγώ')).toBe('right')
    expect(fold('δική μου')).toBe(fold('δικη μου'))
  })

  it('names the role only when the roles differ', () => {
    expect(P.explainRole({ skill: 'obj', answer: 'με' }, 'μου')).toContain('кому?')
    expect(P.explainRole({ skill: 'obj', answer: 'τον' }, 'την')).toBeNull()
    expect(P.explainRole({ skill: 'dikos', answer: 'δική μου' }, 'μου')).toBeNull()
    expect(P.explainRole({ skill: 'strong', answer: 'μου' }, 'εμένα')).toBeNull()
  })
})
