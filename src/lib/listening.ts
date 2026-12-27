import type { Content, Option, Phrase, Word } from './content'
import { fold, sharesMeaning } from './content'
import { shuffle } from './session'
import type { ItemState } from './srs'
import { clean, modeFor, type Mode, type Result } from './verbs'

/**
 * Listening: a word already met in writing is heard in one of its sentences. First the meaning is chosen, then the
 * sentence is put together, then the word is written down.
 */

type Items = Readonly<Record<string, ItemState>>

export const listenKey = (w: Word) => `l:${w.el}`
export const listenKeys = (content: Content) => content.words.map(listenKey)

const wordKeyOf = (key: string) => `w:${key.slice(2)}`

/** Box from which a word is offered for listening in the daily session: remembered for a few days already. */
const READY_BOX = 2
export const isReady = (key: string, items: Items) => (items[wordKeyOf(key)]?.box ?? 0) >= READY_BOX

/** What the listening trainer asks: everything begun, then words that are known best, then those just met. */
export function listenOrder(content: Content, items: Items): string[] {
  const keys = listenKeys(content).filter((k) => items[k] || items[wordKeyOf(k)])
  const rank = (k: string) => (items[k] ? 0 : isReady(k, items) ? 1 : 2)
  return keys.sort((a, b) => rank(a) - rank(b))
}
/** With fewer words the same sentences would come round and round. */
export const MIN_LISTEN = 5

const MAX_TILES = 9

export const full = (p: Phrase) => p.el.replace('___', p.answer)
/** The words alone, as tiles. */
export const wordsOf = (sentence: string) =>
  sentence
    .replace(/[.,;!?·…:«»—–]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)

/** Spellings in use side by side that nobody can tell apart by ear (or, for χθες and φθηνός, that are the same word). */
const VARIANTS: [RegExp, string][] = [
  [/αβγ/g, 'αυγ'],
  [/καυγ/g, 'καβγ'],
  [/^αφτ(?=[ίι])/g, 'αυτ'],
  [/εταιρί/g, 'εταιρεί'],
  [/εταιρι/g, 'εταιρει'],
  [/βρώμ/g, 'βρόμ'],
  [/βρωμ/g, 'βρομ'],
  [/κτήρ/g, 'κτίρ'],
  [/κτηρ/g, 'κτιρ'],
  [/στυλ/g, 'στιλ'],
  [/μπύρ/g, 'μπίρ'],
  [/μπυρ/g, 'μπιρ'],
  [/τραίν/g, 'τρέν'],
  [/τραιν/g, 'τρεν'],
  [/συγν/g, 'συγγν'],
  [/πάρτυ/g, 'πάρτι'],
  [/μαντήλ/g, 'μαντίλ'],
  [/πηρούν/g, 'πιρούν'],
  [/φτην/g, 'φθην'],
  [/χτες/g, 'χθες'],
]

/** What can be heard: no punctuation, no hyphens, apostrophes or spaces, one spelling of every word. */
export const heard = (s: string) => VARIANTS.reduce((t, [from, to]) => t.replace(from, to), clean(wordsOf(s).join(' ')).replace(/[-' ]/g, ''))

export interface ListenQuestion {
  key: string
  mode: Mode
  gap?: 'after'
  before: string
  after: string
  answer: string
  options: Option[]
  tiles: string[]
  meet: false
  word: Word
  phrase: Phrase
  sentence: string
}

export function buildListening(content: Content, key: string, items: Items, rnd: () => number = Math.random, avoid = ''): ListenQuestion {
  const word = content.wordByKey.get(wordKeyOf(key))!
  const short = word.phrases.filter((p) => wordsOf(full(p)).length <= MAX_TILES)
  const mode = modeFor(items[key], short.length > 0)
  const usable = mode === 'tiles' ? short : word.phrases
  const other = usable.filter((p) => full(p) !== avoid)
  const pool = other.length ? other : usable
  const phrase = pool[Math.floor(rnd() * pool.length)]
  const sentence = full(phrase)
  const base = { key, mode, word, phrase, sentence, meet: false as const, options: [], tiles: [] }
  if (mode === 'type') {
    const [before, after] = phrase.el.split('___')
    return { ...base, before, after, answer: phrase.answer }
  }
  // The sentence itself is shown only after the answer.
  const hidden = { ...base, gap: 'after' as const, before: '', after: '', answer: sentence }
  if (mode === 'tiles') return { ...hidden, tiles: shuffle(wordsOf(sentence), rnd) }
  return { ...hidden, options: meanings(content, word, phrase, rnd) }
}

const roots = (ru: string) => new Set(ru.toLowerCase().replace(/ё/g, 'е').split(/[^а-я]+/).filter((w) => w.length > 2).map((w) => w.slice(0, 3)))

/** "Январь — первый месяц года" and "Первый месяц года — январь" say the same: too alike to be right and wrong. */
export function alike(a: string, b: string): boolean {
  const [x, y] = [roots(a), roots(b)]
  return [...x].filter((r) => y.has(r)).length >= 0.6 * Math.min(x.size, y.size)
}

/** Wrong meanings come from the same topic and are about as long, so that the length gives nothing away. */
function meanings(content: Content, word: Word, phrase: Phrase, rnd: () => number): Option[] {
  const near = (p: Phrase) => Math.abs(p.ru.length - phrase.ru.length)
  const wrong = content.words
    .filter((w) => w !== word && w.topic === word.topic && !sharesMeaning(w, word))
    .flatMap((w) => w.phrases)
    .filter((p) => !alike(p.ru, phrase.ru))
    .sort((a, b) => near(a) - near(b))
    .slice(0, 24)
  const texts = [...new Set(shuffle(wrong, rnd).map((p) => p.ru))].slice(0, 3)
  return shuffle([{ text: phrase.ru, correct: true }, ...texts.map((text) => ({ text, correct: false }))], rnd)
}

export function checkListening(q: Pick<ListenQuestion, 'answer'>, given: string): Result {
  const [g, a] = [heard(given), heard(q.answer)]
  return g === a ? 'right' : fold(g) === fold(a) ? 'almost' : 'wrong'
}
