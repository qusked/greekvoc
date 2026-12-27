import { shuffle } from './session'

export interface Phrase {
  el: string
  answer: string
  distractors: string[]
  ru: string
}

export interface Word {
  el: string
  ru: string
  pos: string
  level: 'A1' | 'A2' | 'B1'
  topic: string
  phrases: Phrase[]
}

export interface Verb {
  lemma: string
  ru: string
  voice: 'active' | 'passive'
  present: string[]
  aorist: string[]
  imperfect: string[]
  subj: string[]
  /** short phrases with the past form and with θα */
  past?: { el: string; ru: string }
  fut?: { el: string; ru: string }
  /** other correct forms a learner may type */
  alts?: { field: 'present' | 'aorist' | 'imperfect' | 'subj'; person: number; form: string }[]
}

export type AspectSkill =
  | 'past-once'
  | 'past-habit'
  | 'past-duration'
  | 'past-progress'
  | 'past-fact'
  | 'fut-once'
  | 'fut-habit'
  | 'na-once'
  | 'na-habit'
  | 'na-phase'

/** A sentence in which only one aspect fits. */
export interface AspectItem {
  skill: AspectSkill
  el: string
  lemma: string
  person: number
  answer: string
  /** the same person in the other aspect */
  other: string
  ru: string
  why: string
}

export type PronounSkill = 'obj' | 'io' | 'verb' | 'strong' | 'which' | 'poss' | 'dikos' | 'self' | 'mai' | 'order' | 'imp' | 'two' | 'indef' | 'rel'

/** A sentence in which only one pronoun, or one word order, fits. */
export interface PronounItem {
  skill: PronounSkill
  el: string
  answer: string
  wrong: string[]
  /** other answers that are just as right */
  accept?: string[]
  ru: string
  why: string
}

export interface Content {
  words: Word[]
  verbs: Verb[]
  aspect: AspectItem[]
  pronouns: PronounItem[]
  wordByKey: Map<string, Word>
  verbByLemma: Map<string, Verb>
  /** word item keys in introduction order */
  wordOrder: string[]
}

export const wordKey = (w: Word) => `w:${w.el}`

export async function loadContent(): Promise<Content> {
  const [w, v, a, p] = await Promise.all([import('../data/words.json'), import('../data/verbs.json'), import('../data/aspect.json'), import('../data/pronouns.json')])
  const words = w.default as Word[]
  const verbs = v.default as Verb[]
  return {
    words,
    verbs,
    aspect: a.default as AspectItem[],
    pronouns: p.default as PronounItem[],
    wordByKey: new Map(words.map((x) => [wordKey(x), x])),
    verbByLemma: new Map(verbs.map((x) => [x.lemma, x])),
    wordOrder: words.map(wordKey),
  }
}

// ───────────── tenses ─────────────

export const TENSES = ['pres', 'aor', 'fut', 'impf', 'futc'] as const
export type Tense = (typeof TENSES)[number]

export const TENSE_LABEL: Record<Tense, string> = {
  pres: 'Ενεστώτας',
  aor: 'Αόριστος',
  fut: 'Απλός μέλλοντας',
  impf: 'Παρατατικός',
  futc: 'Συνεχής μέλλοντας',
}

export const PERSONS = ['εγώ', 'εσύ', 'αυτός / αυτή', 'εμείς', 'εσείς', 'αυτοί / αυτές']

/** Keys of the old verb drill. Their progress is kept and used as a starting point for the verb trainer. */
export const verbKey = (lemma: string, t: Tense) => `v:${lemma}:${t}`

// ───────────── cards ─────────────

export interface Option {
  text: string
  correct: boolean
}

export interface WordCard {
  type: 'gap' | 'reverse'
  key: string
  word: Word
  /** the phrase with the gap (gap mode) or an example shown after answering (reverse mode) */
  phrase: Phrase
  options: Option[]
}

const norm = (s: string) => s.trim().toLocaleLowerCase('el')

/** The separate meanings in a translation: "работать, трудиться (где-то)" → работать, трудиться. */
const senses = (ru: string) =>
  ru
    .replace(/\([^)]*\)/g, '')
    .split(/[,;/]/)
    .map(norm)
    .filter(Boolean)

/** True when both words can answer the same Russian prompt, so neither may be a wrong option for the other. */
export function sharesMeaning(a: Word, b: Word): boolean {
  const mine = new Set([norm(a.ru), ...senses(a.ru)])
  return [norm(b.ru), ...senses(b.ru)].some((s) => mine.has(s))
}

function uniqueOptions(answer: string, wrong: string[], rnd: () => number): Option[] {
  const seen = new Set([norm(answer)])
  const picked: Option[] = [{ text: answer, correct: true }]
  for (const w of wrong) {
    if (picked.length === 4) break
    if (!w || seen.has(norm(w))) continue
    seen.add(norm(w))
    picked.push({ text: w, correct: false })
  }
  return shuffle(picked, rnd)
}

export function buildWordCard(content: Content, key: string, reverseShare: number, rnd: () => number = Math.random): WordCard {
  const word = content.wordByKey.get(key)!
  const phrase = word.phrases[Math.floor(rnd() * word.phrases.length)]
  if (rnd() < reverseShare) {
    // Russian → Greek: distractors are other dictionary forms, same part of speech, same topic first.
    const usable = content.words.filter((w) => w !== word && !sharesMeaning(w, word))
    const others = shuffle(usable.filter((w) => w.pos === word.pos), rnd)
    const ranked = [...others.filter((w) => w.topic === word.topic), ...others.filter((w) => w.topic !== word.topic)]
    const fallback = shuffle(usable.filter((w) => w.pos !== word.pos), rnd)
    const options = uniqueOptions(word.el, [...ranked, ...fallback].slice(0, 12).map((w) => w.el), rnd)
    if (options.length === 4) return { type: 'reverse', key, word, phrase, options }
  }
  return { type: 'gap', key, word, phrase, options: uniqueOptions(phrase.answer, phrase.distractors, rnd) }
}

/** Accent- and case-insensitive form used by the search box. */
export function fold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLocaleLowerCase('el')
    .replace(/ς/g, 'σ')
}
