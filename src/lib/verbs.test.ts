import { describe, expect, it } from 'vitest'
import aspectData from '../data/aspect.json'
import verbData from '../data/verbs.json'
import { fold, type AspectItem, type Content, type Verb } from './content'
import { emptyProgress, merge } from './progress'
import { INTERVALS, type ItemState } from './srs'
import * as V from './verbs'

const verbs = verbData as Verb[]
const aspect = aspectData as AspectItem[]
const content: Content = { words: [], verbs, aspect, pronouns: [], wordByKey: new Map(), verbByLemma: new Map(verbs.map((v) => [v.lemma, v])), wordOrder: [] }
const verb = (l: string) => content.verbByLemma.get(l)!
const at = (box: number, right = 0): ItemState => ({ box, due: 0, right, wrong: 0, last: 1 })
const FIELDS = ['present', 'aorist', 'imperfect', 'subj'] as const

describe('families', () => {
  it('put every verb in exactly one family', () => {
    const all = V.FAMILIES.flatMap((f) => f.lemmas)
    expect(new Set(all).size).toBe(all.length)
    expect([...all].sort()).toEqual(verbs.map((v) => v.lemma).sort())
  })

  it('split progress exactly where the past does not predict the θα form', () => {
    for (const f of V.FAMILIES.filter((x) => !x.split && !x.noAspect)) {
      for (const l of f.lemmas) {
        const [past, perf] = [V.split(verb(l), 'aorist', 3)!, V.split(verb(l), 'subj', 3)!]
        expect(past.stem.normalize('NFD').replace(/\u0301/g, ''), l).toBe(perf.stem.normalize('NFD').replace(/\u0301/g, ''))
      }
    }
  })
})

describe('forms', () => {
  it('cut and join back to the same form', () => {
    let whole = 0
    for (const v of verbs) {
      for (const f of FIELDS) {
        for (let p = 0; p < 6; p++) {
          const s = V.split(v, f, p)
          if (!s) whole++
          else expect(s.augment + s.stem + s.ending).toBe(v[f][p])
          expect(V.markChange(v, f, p).join('')).toBe(v[f][p])
        }
      }
    }
    // Only contracted forms (πας, ακούς, λέμε…) and είμαι stay in one piece.
    expect(whole).toBeLessThan(75)
  })

  it('cut where a teacher would', () => {
    expect(V.split(verb('γράφω'), 'aorist', 0)).toEqual({ augment: 'έ', stem: 'γραψ', ending: 'α' })
    expect(V.split(verb('γράφω'), 'aorist', 3)).toEqual({ augment: '', stem: 'γράψ', ending: 'αμε' })
    expect(V.split(verb('κοιμάμαι'), 'aorist', 3)).toEqual({ augment: '', stem: 'κοιμηθ', ending: 'ήκαμε' })
    expect(V.split(verb('μιλάω'), 'imperfect', 1)).toEqual({ augment: '', stem: 'μιλ', ending: 'ούσες' })
    expect(V.markChange(verb('αγοράζω'), 'aorist', 0)).toEqual(['αγόρα', 'σ', 'α'])
    expect(V.markChange(verb('μιλάω'), 'subj', 0)).toEqual(['μιλ', 'ήσ', 'ω'])
  })

  it('makes tiles that build the answer and always include wrong pieces', () => {
    for (const v of verbs) {
      for (const f of FIELDS) {
        for (let p = 0; p < 6; p++) {
          const tiles = V.buildTiles(v, f, p)
          if (!tiles.length) continue
          const s = V.split(v, f, p)!
          const need = [s.augment, s.stem, s.ending].filter(Boolean)
          for (const t of need) expect(tiles).toContain(t)
          expect(tiles.length).toBeGreaterThan(need.length)
          const stems = tiles.filter((t) => fold(t) === fold(s.stem))
          expect(stems, `${v.lemma} ${f} ${p}`).toEqual([s.stem])
          expect(new Set(tiles).size, `${v.lemma} ${f} ${p}`).toBe(tiles.length)
        }
      }
    }
  })
})

describe('ending sets', () => {
  it('hold verbs that really share the endings', () => {
    for (const s of V.ENDING_SETS) {
      const members = verbs.filter(s.test)
      expect(members.length, s.id).toBeGreaterThanOrEqual(4)
      if (s.id === 'pres-short') continue
      for (let p = 0; p < 6; p++) {
        const e = new Set(members.map((v) => V.split(v, s.field, p)?.ending.normalize('NFD').replace(/\u0301/g, '')))
        expect([...e], `${s.id} ${p}: ${members.map((v) => v[s.field][p])}`).toHaveLength(1)
      }
    }
  })
})

describe('questions', () => {
  const keys = V.mixedOrder(content)

  it('cover every key once', () => {
    expect(new Set(keys).size).toBe(keys.length)
    expect([...keys].sort()).toEqual([...V.allStemKeys(content), ...V.endingKeys(), ...V.aspectKeys(content), ...V.contrastKeys(content)].sort())
    expect(V.aspectKeys(content)).toHaveLength(30)
  })

  it('always have one right option, no accepted form among the wrong ones, and accept their own answer', () => {
    for (const key of keys) {
      for (const items of [{}, { [key]: at(1) }, { [key]: at(4) }]) {
        for (let i = 0; i < 8; i++) {
          const q = V.buildQuestion(content, key, items)
          expect(q.answer, key).toBeTruthy()
          const right = q.options.filter((o) => o.correct)
          expect(right.map((o) => o.text)).toEqual([q.answer])
          expect(q.options.length, key).toBeGreaterThanOrEqual(2)
          for (const o of q.options) if (!o.correct) expect(V.check(o.text, q.accepted), `${key} ${o.text}`).toBe('wrong')
          expect(V.check(q.answer, q.accepted)).toBe('right')
          if (q.mode === 'tiles') expect(q.tiles.length).toBeGreaterThan(2)
        }
      }
    }
  })

  it('introduce a verb once and start with εγώ', () => {
    const q = V.buildQuestion(content, 's:βλέπω:past', {})
    expect(q).toMatchObject({ meet: true, person: 0, mode: 'choice', answer: 'είδα', cue: 'χθες, μία φορά' })
    expect(V.buildQuestion(content, 's:βλέπω:perf', { 's:βλέπω:past': at(1) }).meet).toBe(false)
  })

  it('never offers θέλησα, θελήσω or θα + imperfect as wrong', () => {
    for (let i = 0; i < 60; i++) {
      const q = V.buildQuestion(content, 's:θέλω', { 's:θέλω': at(1) })
      const other = q.field === 'imperfect' ? 'aorist' : 'subj'
      expect(V.check(verb('θέλω')[other][q.person], q.accepted)).toBe('right')
      const g = V.buildQuestion(content, 's:βλέπω:perf', { 's:βλέπω:perf': at(1) })
      expect(g.options.map((o) => o.text)).not.toContain(verb('βλέπω').imperfect[g.person])
    }
  })

  it('asks θέλω with the forms people use', () => {
    const seen = new Set(Array.from({ length: 40 }, () => V.buildQuestion(content, 's:θέλω', {}).answer))
    expect([...seen].sort()).toEqual(['θέλω', 'ήθελα'].sort())
  })

  it('steps up from choosing to tiles to typing', () => {
    expect(V.modeFor(undefined, true)).toBe('choice')
    expect(V.modeFor(at(0), true)).toBe('choice')
    expect(V.modeFor(at(1), true)).toBe('tiles')
    expect(V.modeFor(at(3), true)).toBe('type')
    expect(V.modeFor(at(1), false)).toBe('choice')
    expect(V.modeFor(at(2), false)).toBe('type')
    // one slip on a well-known form does not go all the way back
    expect(V.modeFor(at(0, 5), true)).toBe('tiles')
  })
})

describe('once, often or still', () => {
  const keys = V.contrastKeys(content)
  const strip = (s: string) => fold(s)

  it('takes only verbs whose pairs differ by more than the accent', () => {
    expect(keys.length).toBeGreaterThan(90)
    for (const k of keys) {
      const v = verb(k.slice(2))
      for (let p = 0; p < 6; p++) {
        expect(strip(v.aorist[p]), k).not.toBe(strip(v.imperfect[p]))
        expect(strip(v.subj[p]), k).not.toBe(strip(v.present[p]))
      }
    }
    for (const l of ['είμαι', 'έχω', 'κάνω', 'ξέρω', 'θέλω', 'περιμένω']) expect(keys).not.toContain(`c:${l}`)
  })

  it('asks for the form the cue needs and always offers its counterpart as a wrong option', () => {
    const twin = { aorist: 'imperfect', imperfect: 'aorist', subj: 'present', present: 'subj' } as const
    const seen = new Set<string>()
    for (const k of keys) {
      for (let i = 0; i < 20; i++) {
        const q = V.buildQuestion(content, k, { [k]: at(1) })
        const w = V.WHENS[q.when!]
        seen.add(q.when!)
        expect(q.cue).toBe(w.cue)
        expect(q.answer).toBe(verb(k.slice(2))[w.field][q.person])
        expect(q.before.endsWith('θα ')).toBe(q.when!.startsWith('fut'))
        const other = q.verb[twin[q.field]][q.person]
        expect(q.options.filter((o) => !o.correct).map((o) => o.text), k).toContain(other)
        expect(V.check(other, q.accepted), `${k} ${other}`).toBe('wrong')
      }
    }
    expect(seen.size).toBe(6)
  })

  it('begins with "often" or "still", and says when a wrong form would have been right', () => {
    for (let i = 0; i < 40; i++) {
      const q = V.buildQuestion(content, 'c:γράφω', {})
      expect(q).toMatchObject({ meet: true, person: 0, mode: 'choice' })
      expect(q.when).not.toMatch(/once$/)
      const [given, says] = q.when!.startsWith('fut') ? ['γράψω', '«θα γράψω» → αύριο, μία φορά'] : ['έγραψα', '«έγραψα» → χθες, μία φορά']
      expect(V.rightWhen(q, given)).toBe(says)
      expect(V.rightWhen(q, 'γράφεις')).toBeNull()
    }
  })

  it('asks "still" only about things that last', () => {
    expect(V.whensOf(verb('διαβάζω'))).toContain('past-still')
    expect(V.whensOf(verb('αρχίζω'))).not.toContain('past-still')
  })

  it('starts with the verbs already begun', () => {
    expect(V.contrastKeys(content, { 's:πέφτω': at(1), 's:έρχομαι:perf': at(1) }).slice(0, 2).sort()).toEqual(['c:έρχομαι', 'c:πέφτω'].sort())
  })
})

describe('checking', () => {
  it('forgives accents, capitals, σ/ς and a typed pronoun or θα', () => {
    expect(V.check(' Θα Γράψω ', ['γράψω'])).toBe('right')
    expect(V.check('εγώ έγραψα', ['έγραψα'])).toBe('right')
    expect(V.check('εγραψα', ['έγραψα'])).toBe('almost')
    expect(V.check('γραφεισ', ['γράφεις'])).toBe('almost')
    expect(V.check('εγω εγραψα', ['έγραψα'])).toBe('almost')
    expect(V.check('αυτοι έγραψαν', ['έγραψαν'])).toBe('right')
    expect(V.check('έγραφα', ['έγραψα'])).toBe('wrong')
    expect(V.check('', ['έγραψα'])).toBe('wrong')
  })

  it('names the form that was given instead', () => {
    expect(V.diagnose(verb('γράφω'), 'aorist', 0, 'έγραφα')).toBe('«έγραφα» → Παρατατικός, εγώ')
    expect(V.diagnose(verb('γράφω'), 'aorist', 0, 'έγραψες')).toBe('«έγραψες» → Αόριστος, εσύ')
    expect(V.diagnose(verb('γράφω'), 'aorist', 0, 'έγραξα')).toBeNull()
  })
})

describe('start from the old drill', () => {
  it('carries levels over carefully and only once', () => {
    const old = {
      'v:γράφω:aor': { ...at(5), last: 50 },
      'v:γράφω:fut': { ...at(3), last: 70 },
      'v:βλέπω:aor': at(1),
      'v:βλέπω:fut': at(0),
      'v:τρώω:pres': at(6),
    }
    const seeds = V.seedItems(content, old, {}, 100)
    expect(seeds['s:γράφω']).toMatchObject({ box: 2, due: 100, last: 70, at: 0 })
    expect(seeds['s:βλέπω:past'].box).toBe(1)
    expect(Object.keys(seeds).sort()).toEqual(['s:βλέπω:past', 's:γράφω'].sort())
    expect(V.seedItems(content, { ...old, ...seeds }, {}, 101)).toEqual({})
    expect(Object.keys(V.seedItems(content, old, { 's:γράφω': 5 }, 100))).toEqual(['s:βλέπω:past'])
  })

  it('always loses to a real answer when copies are merged', () => {
    const real = { ...at(4, 4), last: 1000, at: 1000 }
    const s = V.seedItems(content, { 'v:γράφω:aor': { ...at(5), last: 2000 }, 'v:γράφω:fut': { ...at(5), last: 2000 } }, {}, 100)
    const a = { ...emptyProgress(), items: { 's:γράφω': real } }
    const b = { ...emptyProgress(), items: s }
    expect(merge(a, b).items['s:γράφω']).toEqual(real)
    expect(merge(b, a).items['s:γράφω']).toEqual(real)
  })

  it('spreads the reviews when everything was known', () => {
    const old = Object.fromEntries(verbs.flatMap((v) => ['aor', 'fut'].map((t) => [`v:${v.lemma}:${t}`, at(INTERVALS.length - 1)])))
    const due = Object.values(V.seedItems(content, old, {}, 100)).map((s) => s.due)
    expect(due.filter((d) => d === 100)).toHaveLength(12)
    expect(Math.max(...due)).toBeGreaterThan(105)
  })
})

describe('sentences', () => {
  it('have forms that match the verb tables', () => {
    for (const s of aspect) {
      const v = verb(s.lemma)
      const field = V.aspectField(s)
      const opposite = { aorist: 'imperfect', imperfect: 'aorist', subj: 'present', present: 'subj' } as const
      expect(v[field][s.person], s.el).toBe(s.answer)
      expect(v[opposite[field]][s.person], s.el).toBe(s.other)
    }
  })

  it('give every slot enough variety', () => {
    for (const k of V.aspectKeys(content)) expect(V.aspectPool(content, k).length, k).toBeGreaterThanOrEqual(3)
  })
})
