/**
 * Pronoun trainer. Each skill is one decision (кого or кому, мой or свой, where the word stands), practised in sentences
 * whose Russian meaning is always shown. What is scored is the Greek role, not the Russian case.
 * Pure functions, no I/O.
 *
 * Item keys (progress is attached to them, never rename):
 *   p:<skill>:<slot>
 */
import type { Content, Option, PronounItem, PronounSkill } from './content'
import { fold } from './content'
import { shuffle } from './session'
import type { ItemState } from './srs'
import { clean, modeFor, SLOTS, type Mode, type Result } from './verbs'

export interface PronounRule {
  title: string
  rule: string
  /** a minimal pair: the first line shows this skill, the second its closest neighbour */
  pair: [string, string][]
}

export const PRONOUN_RULES: Record<PronounSkill, PronounRule> = {
  obj: {
    title: 'με, σε, τον, την, το',
    rule: 'Кого? Что? Короткое слово прямо перед глаголом. По-русски его можно опустить («Да, знаю»), по-гречески нельзя: Ναι, τον ξέρω. Род берём у греческого слова.',
    pair: [
      ['Το βιβλίο; Το διαβάζω τώρα.', 'Книга? Я её сейчас читаю.'],
      ['Την εφημερίδα; Τη διαβάζω τώρα.', 'Газета? Я её сейчас читаю.'],
    ],
  },
  io: {
    title: 'μου, σου, του, της',
    rule: 'Кому? Те же слова, что и «мой, твой, его, её», но стоят перед глаголом.',
    pair: [
      ['Η Άννα μού δίνει το κλειδί.', 'Анна даёт мне ключ.'],
      ['Η Άννα με περιμένει.', 'Анна ждёт меня.'],
    ],
  },
  verb: {
    title: 'τον βοηθάω, του μιλάω',
    rule: 'Здесь русский падеж обманывает. Кого (τον): βοηθάω, παίρνω τηλέφωνο, ρωτάω, πιστεύω. Кому (του): μιλάω, τηλεφωνώ, λείπω. Учи глагол сразу с местоимением.',
    pair: [
      ['Τον βοηθάω κάθε μέρα.', 'Я помогаю ему каждый день.'],
      ['Του μιλάω κάθε μέρα.', 'Я говорю с ним каждый день.'],
    ],
  },
  strong: {
    title: 'εμένα, εσένα, αυτόν',
    rule: 'Длинная форма нужна после предлога (για, από, με, σε, χωρίς) и когда слово стоит одно, без глагола. Но μαζί, δίπλα, μπροστά, πίσω берут короткое μου.',
    pair: [
      ['Αυτό το δώρο είναι για εμένα.', 'Этот подарок для меня.'],
      ['Έλα μαζί μου.', 'Пойдём со мной.'],
    ],
  },
  which: {
    title: 'με, μου, εμένα ή δικό μου;',
    rule: 'Спроси себя. Кто? εγώ. Кого? με. Кому? μου. Чей, рядом с предметом? το σπίτι μου. Чей, без предмета? δικό μου. После предлога? εμένα.',
    pair: [
      ['Με βλέπεις;', 'Ты меня видишь?'],
      ['Μου γράφεις;', 'Ты мне пишешь?'],
    ],
  },
  poss: {
    title: 'το σπίτι μου',
    rule: 'Чей? Слово стоит после предмета и не зависит от его рода. Важен владелец: он = του, она = της, они = τους. Для «свой» нет отдельного слова: свою сестру = την αδερφή του. И там, где по-русски владельца не называют, он обычно нужен: мою руки = πλένω τα χέρια μου.',
    pair: [
      ['Ο Νίκος αγαπάει τη δουλειά του.', 'Никос любит свою работу.'],
      ['Η Άννα αγαπάει τη δουλειά της.', 'Анна любит свою работу.'],
    ],
  },
  dikos: {
    title: 'δικός μου, δική μου, δικό μου',
    rule: 'Мой, когда предмет не назван рядом или когда важно «именно мой, а не твой». Δικός меняется по роду предмета, μου показывает владельца.',
    pair: [
      ['Αυτή η τσάντα είναι δική μου.', 'Эта сумка моя.'],
      ['Αυτή είναι η τσάντα μου.', 'Это моя сумка.'],
    ],
  },
  self: {
    title: 'τον εαυτό μου',
    rule: 'Себя. Τον εαυτό всегда мужского рода, меняется только конец: μου, σου, του, της. Простое τον, την означает другого человека.',
    pair: [
      ['Η Μαρία μιλάει για τον εαυτό της.', 'Мария говорит о себе.'],
      ['Η Μαρία την ξέρει καλά.', 'Мария хорошо её знает.'],
    ],
  },
  mai: {
    title: 'ντύνομαι ή ντύνω;',
    rule: 'Делаю это с собой: форма на -μαι, без «себя». Делаю с кем-то или с чем-то: обычная форма. Но не каждое русское -ся даёт -μαι: возвращаюсь = γυρίζω, улыбаюсь = χαμογελάω.',
    pair: [
      ['Ντύνομαι γρήγορα.', 'Я быстро одеваюсь.'],
      ['Ντύνω το παιδί.', 'Я одеваю ребёнка.'],
    ],
  },
  order: {
    title: 'δεν το θέλω',
    rule: 'Короткое слово стоит вплотную перед глаголом, после δεν, θα, να. Между ним и глаголом ничего не бывает.',
    pair: [
      ['Δεν το θέλω.', 'Я этого не хочу.'],
      ['Θα το πάρω αύριο.', 'Я возьму это завтра.'],
    ],
  },
  imp: {
    title: 'Πάρε το! Μην το πάρεις!',
    rule: 'Приказ «сделай»: слово после глагола. Запрет «не делай»: снова перед глаголом, после μην.',
    pair: [
      ['Πάρε το!', 'Возьми это!'],
      ['Μην το πάρεις!', 'Не бери это!'],
    ],
  },
  two: {
    title: 'μου το έδωσε',
    rule: 'Два слова сразу: сначала кому, потом что, потом глагол. В приказе оба слова идут после глагола: Δώσε μου το! Можно и наоборот: Δώσ\' το μου! В запрете снова перед ним: Μην του το δώσεις!',
    pair: [
      ['Μου το έδωσε η Άννα.', 'Мне это дала Анна.'],
      ['Θα σου τα στείλω αύριο.', 'Я тебе их пришлю завтра.'],
    ],
  },
  indef: {
    title: 'κάποιος, κανένας, κάτι, τίποτα',
    rule: 'Кто-то есть: κάποιος, κάτι. Никого и ничего, вместе с δεν: κανένας, τίποτα. В вопросе без δεν κανένας и τίποτα значат «кто-нибудь, что-нибудь». Κάποιος и κανένας меняются: κάποιον, κανέναν, женский род κάποια, καμία.',
    pair: [
      ['Κάποιος χτυπάει την πόρτα.', 'Кто-то стучит в дверь.'],
      ['Δεν χτυπάει κανένας.', 'Никто не стучит.'],
    ],
  },
  rel: {
    title: 'που ή ποιος;',
    rule: 'Который = που, оно никогда не меняется. Ποιος, ποια, ποιο только спрашивают: кто? какой? Πού с ударением значит «где».',
    pair: [
      ['Η γυναίκα που μιλάει είναι γιατρός.', 'Женщина, которая говорит, врач.'],
      ['Ποια γυναίκα είναι γιατρός;', 'Какая женщина врач?'],
    ],
  },
}

export interface PronounGroup {
  id: string
  title: string
  about: string
  skills: PronounSkill[]
}

export const PRONOUN_GROUPS: PronounGroup[] = [
  { id: 'whom', title: 'Με, μου ή εμένα;', about: 'кого, кому, для меня', skills: ['obj', 'io', 'verb', 'strong', 'which'] },
  { id: 'own', title: 'Μου, δικός μου, εαυτός μου', about: 'мой, свой, себя', skills: ['poss', 'dikos', 'self', 'mai'] },
  { id: 'place', title: 'Πού μπαίνει;', about: 'место в предложении', skills: ['order', 'imp', 'two'] },
  { id: 'other', title: 'Κάποιος, κανένας, που', about: 'кто-то, никто, который', skills: ['indef', 'rel'] },
]

/** The forms side by side, one row per person: кто, кого, кому / чей, after a preposition. */
export const PRONOUN_TABLE: [string, string, string, string][] = [
  ['εγώ', 'με', 'μου', 'εμένα'],
  ['εσύ', 'σε', 'σου', 'εσένα'],
  ['αυτός', 'τον', 'του', 'αυτόν'],
  ['αυτή', 'την', 'της', 'αυτήν'],
  ['αυτό', 'το', 'του', 'αυτό'],
  ['εμείς', 'μας', 'μας', 'εμάς'],
  ['εσείς', 'σας', 'σας', 'εσάς'],
  ['αυτοί', 'τους', 'τους', 'αυτούς'],
  ['αυτές', 'τις', 'τους', 'αυτές'],
  ['αυτά', 'τα', 'τους', 'αυτά'],
]

// ───────────── keys and order ─────────────

/** Skills introduced together, because they are the ones that get mixed up or build on each other. */
const PAIRS: PronounSkill[][] = [
  ['obj', 'io'],
  ['poss', 'order'],
  ['strong', 'dikos'],
  ['which', 'verb'],
  ['self', 'mai'],
  ['imp', 'two'],
  ['indef', 'rel'],
]

const keysOf = (content: Content, skill: PronounSkill) => Array.from({ length: SLOTS }, (_, i) => `p:${skill}:${i}`).filter((k) => pronounPool(content, k).length > 0)

/** Within a pair: first one skill, then the other, then both mixed. */
function arrange(content: Content, pairs: PronounSkill[][]): string[] {
  return pairs.flatMap((pair) => {
    const keys = pair.map((s) => keysOf(content, s))
    return [...keys.flatMap((k) => k.slice(0, 2)), ...keys.flatMap((k) => k.slice(2))]
  })
}

export const pronounKeys = (content: Content) => arrange(content, PAIRS)
export const groupKeys = (content: Content, g: PronounGroup) =>
  arrange(content, g.skills.reduce<PronounSkill[][]>((out, s, i) => (i % 2 ? [...out.slice(0, -1), [...out[out.length - 1], s]] : [...out, [s]]), []))

export function pronounPool(content: Content, key: string): PronounItem[] {
  const [, skill, slot] = key.split(':')
  return content.pronouns.filter((x) => x.skill === skill).filter((_, i) => i % SLOTS === Number(slot))
}

// ───────────── cards ─────────────

/** The words are given and only their order is asked. */
const ORDER_SKILLS: ReadonlySet<PronounSkill> = new Set(['order', 'imp', 'two'])

export function pronounMode(skill: PronounSkill, s: ItemState | undefined): Mode {
  // The verb itself is part of the answer: typing it would test the verb, not the choice.
  if (skill === 'mai') return 'choice'
  if (ORDER_SKILLS.has(skill)) return !s || (s.box === 0 && s.right < 3) ? 'choice' : 'tiles'
  return modeFor(s, false)
}

export interface PronounQuestion {
  key: string
  skill: PronounSkill
  mode: Mode
  before: string
  after: string
  answer: string
  accepted: string[]
  options: Option[]
  tiles: string[]
  sentence: PronounItem
  meet: boolean
}

/** την loses its ν before many consonants, and learners see both spellings. */
const withTin = (forms: string[]) => [...new Set(forms.flatMap((f) => [f, f.replace(/(^| )την(?= |$)/g, '$1τη'), f.replace(/(^| )τη(?= |$)/g, '$1την')]))]

export function buildPronoun(content: Content, key: string, items: Readonly<Record<string, ItemState>>, rnd: () => number = Math.random, avoid = ''): PronounQuestion {
  const pool = pronounPool(content, key)
  const fresh = pool.filter((x) => x.el !== avoid)
  const from = fresh.length ? fresh : pool
  const s = from[Math.floor(rnd() * from.length)]
  const [before, after] = s.el.split('___')
  const mode = pronounMode(s.skill, items[key])
  const options = shuffle([{ text: s.answer, correct: true }, ...s.wrong.map((text) => ({ text, correct: false }))], rnd)
  return {
    key,
    skill: s.skill,
    mode,
    before,
    after,
    answer: s.answer,
    accepted: withTin([s.answer, ...(s.accept ?? [])]),
    options,
    tiles: mode === 'tiles' ? jumble(s.answer, rnd) : [],
    sentence: s,
    meet: !Object.keys(items).some((k) => k.startsWith(`p:${s.skill}:`)),
  }
}

/** The words of the answer in another order; no capital letter that would give the first one away. */
function jumble(text: string, rnd: () => number): string[] {
  const words = text.toLocaleLowerCase('el').split(' ')
  for (let i = 0; i < 10; i++) {
    const out = shuffle(words, rnd)
    if (out.join(' ') !== words.join(' ')) return out
  }
  return [...words.slice(1), words[0]]
}

// ───────────── checking ─────────────

/** Unlike the verb check, nothing is dropped from the answer: the pronoun is the answer. */
export function checkPronoun(q: Pick<PronounQuestion, 'accepted'>, given: string): Result {
  const g = clean(given)
  if (q.accepted.some((a) => clean(a) === g)) return 'right'
  // πού (where?) is another word than που (which), not a slip of the accent.
  if (g === 'πού') return 'wrong'
  return q.accepted.some((a) => fold(clean(a)) === fold(g)) ? 'almost' : 'wrong'
}

const ROLES: [string, string[]][] = [
  ['кто?', ['εγώ', 'εσύ', 'αυτός', 'αυτή', 'εμείς', 'εσείς']],
  ['кого? что?', ['με', 'σε', 'τον', 'την', 'τη', 'το', 'τις', 'τα']],
  ['кому? чей?', ['μου', 'σου', 'του', 'της']],
  ['после предлога или без глагола', ['εμένα', 'εσένα', 'μένα', 'σένα', 'αυτόν', 'αυτήν', 'εμάς', 'εσάς']],
]
const roleOf = (s: string) => ROLES.find(([, forms]) => forms.some((f) => fold(f) === fold(clean(s))))?.[0]

/** Names the role of a wrong pronoun when it answers another question than the right one. */
export function explainRole(q: Pick<PronounQuestion, 'answer' | 'skill'>, given: string): string | null {
  // After μαζί or δίπλα the form does not follow from the question (со мной = μαζί μου).
  if (q.skill === 'strong') return null
  const got = roleOf(given)
  const want = roleOf(q.answer)
  return got && want && got !== want ? `«${clean(given)}» → ${got}  «${clean(q.answer)}» → ${want}` : null
}
