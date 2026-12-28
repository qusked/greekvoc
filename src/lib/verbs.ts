/**
 * Verb trainer. A verb is learned as a set of three forms (γράφω, έγραψα, θα γράψω) inside a family of verbs that change
 * the same way; endings and the choice "once or often" are trained as skills of their own.
 * Pure functions, no I/O.
 *
 * Item keys (progress is attached to them, never rename):
 *   s:<lemma>          the perfective stem: both έγραψα and θα γράψω
 *   s:<lemma>:past     only the past form, where the two forms differ more (είδα / θα δω)
 *   s:<lemma>:perf     only the form after θα / να
 *   e:<set>:<person>   an ending
 *   a:<skill>:<slot>   choosing between the two aspects in a sentence
 *   c:<lemma>          the right form of one verb for "once", "often" and "still going on", past and future
 */
import { fold, PERSONS, TENSE_LABEL, verbKey, type AspectItem, type AspectSkill, type Content, type Option, type Verb } from './content'
import { shuffle } from './session'
import type { ItemState } from './srs'

type Field = 'present' | 'aorist' | 'imperfect' | 'subj'

// ───────────── families ─────────────

export interface Family {
  id: string
  /** what changes, e.g. ζ → σ */
  title: string
  /** short explanation in Russian */
  hint: string
  /** the past and the θα form have separate progress */
  split?: boolean
  /** the verb makes no difference between "once" and "often" */
  noAspect?: boolean
  lemmas: string[]
}

const list = (s: string) => s.split(/\s+/)

export const FAMILIES: Family[] = [
  { id: 'z-s', title: 'ζ → σ', hint: 'Самая большая группа: перед окончанием ζ меняется на σ.', lemmas: list('αγοράζω διαβάζω αρχίζω γυρίζω καθαρίζω ετοιμάζω ψωνίζω νομίζω κερδίζω σπουδάζω') },
  { id: 'n-s', title: 'ν → σ', hint: 'Перед окончанием ν меняется на σ. У δίνω меняется и гласная: έδωσα, θα δώσω.', lemmas: list('κλείνω τελειώνω πληρώνω φτάνω χάνω αφήνω σβήνω δίνω') },
  { id: 'o-s', title: '+ σ', hint: 'Появляется σ, согласные перед ним выпадают: ακούω → άκουσα, νιώθω → ένιωσα, πέφτω → έπεσα.', lemmas: list('ακούω νιώθω πέφτω') },
  { id: 'a-is', title: 'άω → ήσω', hint: 'Глаголы на -άω чаще всего получают -ησ-.', lemmas: list('μιλάω ρωτάω απαντάω αγαπάω βοηθάω ξυπνάω περπατάω ζητάω κρατάω πουλάω κολυμπάω') },
  { id: 'o-is', title: 'ώ → ήσω', hint: 'Глаголы на -ώ (-είς) тоже получают -ησ-.', lemmas: list('τηλεφωνώ οδηγώ αργώ ζω προσπαθώ συμφωνώ χρησιμοποιώ') },
  { id: 'a-as', title: 'άω → άσω', hint: 'Небольшая группа на -άω сохраняет α: -ασ-. В ξεχνάω и περνάω выпадает ν: ξέχασα, πέρασα.', lemmas: list('ξεχνάω πεινάω διψάω γελάω περνάω') },
  { id: 'a-es', title: '→ έσω', hint: 'Небольшая группа получает -εσ-: μπόρεσα, φόρεσα. Так же πονάω → πόνεσα.', lemmas: list('μπορώ φοράω') },
  { id: 'ev-ps', title: 'εύω → έψω', hint: 'В -εύω звук «в» превращается в ψ.', lemmas: list('δουλεύω μαγειρεύω ταξιδεύω χορεύω πιστεύω') },
  { id: 'f-ps', title: 'φ, β → ψ', hint: 'Губные φ и β вместе с σ дают ψ. Κλαίω запомни отдельно: έκλαψα, θα κλάψω.', lemmas: list('γράφω κόβω ανάβω κλαίω') },
  { id: 'x-ks', title: 'γ, χ, ζ → ξ', hint: 'Задненёбные γ, χ вместе с σ дают ξ. У παίζω и αλλάζω тоже ξ. В δείχνω и ψάχνω выпадает ν: έδειξα, έψαξα.', lemmas: list('ανοίγω παίζω αλλάζω δείχνω ψάχνω τρέχω προσέχω') },
  { id: 'stem', title: 'Αλλάζει το θέμα', hint: 'Здесь нет σ: меняется сама основа. Учи вместе с фразой.', lemmas: list('φεύγω μένω φέρνω βάζω βγάζω μαθαίνω καταλαβαίνω στέλνω πλένω') },
  { id: 'ika', title: '-ηκα', split: true, hint: 'Активные глаголы с прошедшим на -ηκα и очень короткой формой после θα.', lemmas: list('βρίσκω μπαίνω βγαίνω ανεβαίνω κατεβαίνω') },
  { id: 'irr', title: 'Τα ανώμαλα', split: true, hint: 'Самые частые глаголы. Правила нет, запоминай готовыми фразами.', lemmas: list('πηγαίνω βλέπω λέω τρώω πίνω παίρνω έρχομαι') },
  { id: 'none', title: 'Ένα παρελθόν', noAspect: true, hint: 'У этих глаголов одна обычная форма прошедшего: «один раз» и «часто» не различаются.', lemmas: list('είμαι έχω κάνω ξέρω θέλω περιμένω') },
  { id: 'thika', title: '-μαι → -θηκα', split: true, hint: 'Прошедшее на -θηκα, после θα форма на -θώ с ударением на конце.', lemmas: list('κοιμάμαι θυμάμαι φοβάμαι σηκώνομαι ντύνομαι πλένομαι λυπάμαι αισθάνομαι βρίσκομαι βαριέμαι γεννιέμαι συναντιέμαι στέκομαι ασχολούμαι') },
  { id: 'stika', title: '-ζομαι → -στηκα', split: true, hint: 'Глаголы на -ζομαι: прошедшее на -στηκα, после θα форма на -στώ.', lemmas: list('χρειάζομαι εργάζομαι ετοιμάζομαι κουράζομαι ξεκουράζομαι ξυρίζομαι χτενίζομαι') },
  { id: 'tika', title: '-μαι → -τηκα', split: true, hint: 'Перед τ слышно φ или χ: σκέφτηκα, δέχτηκα, παντρεύτηκα.', lemmas: list('σκέφτομαι επισκέπτομαι δέχομαι παντρεύομαι ονειρεύομαι') },
  { id: 'mai-irr', title: '-μαι: τα δύσκολα', split: true, hint: 'Короткое прошедшее на -ηκα или обычное на -α.', lemmas: list('γίνομαι κάθομαι χαίρομαι ντρέπομαι φαίνομαι') },
]

export const FAMILY_OF = new Map(FAMILIES.flatMap((f) => f.lemmas.map((l) => [l, f] as const)))

export type Side = 'past' | 'perf'

/** The table a side is taken from. θέλω has aorist forms, but people say ήθελα and θα θέλω. */
export function sideField(v: Verb, side: Side): Field {
  if (v.lemma === 'θέλω') return side === 'past' ? 'imperfect' : 'present'
  return side === 'past' ? 'aorist' : 'subj'
}

export const sideForms = (v: Verb, side: Side) => v[sideField(v, side)]

// ───────────── forms: stem, ending, highlighted change ─────────────

const plain = (s: string) => s.replace(/[άέήίόύώΐΰ]/g, (c) => 'αεηιουωϊϋ'['άέήίόύώΐΰ'.indexOf(c)])

const ENDINGS: Record<Field, string[][]> = {
  present: [
    ['αμαι', 'ιεμαι', 'ουμαι', 'ομαι', 'αω', 'ω'],
    ['ασαι', 'ιεσαι', 'εισαι', 'εσαι', 'εις', 'ας'],
    ['αται', 'ιεται', 'ειται', 'εται', 'αει', 'ει'],
    ['ομαστε', 'αμε', 'ουμε'],
    ['οσαστε', 'αστε', 'ιεστε', 'ειστε', 'εστε', 'ειτε', 'ατε', 'ετε'],
    ['ουνται', 'ιουνται', 'ονται', 'ανε', 'ουν'],
  ],
  subj: [['ω'], ['εις'], ['ει'], ['ουμε'], ['ειτε', 'ετε'], ['ουν']],
  aorist: [['ηκα', 'α'], ['ηκες', 'ες'], ['ηκε', 'ε'], ['ηκαμε', 'αμε'], ['ηκατε', 'ατε'], ['ηκαν', 'αν']],
  imperfect: [
    ['ουσα', 'ιομουν', 'ομουν', 'α'],
    ['ουσες', 'ιοσουν', 'οσουν', 'ες'],
    ['ουσε', 'ιοταν', 'οταν', 'ε'],
    ['ουσαμε', 'ιομασταν', 'ομασταν', 'αμε'],
    ['ουσατε', 'ιοσασταν', 'οσασταν', 'ατε'],
    ['ουσαν', 'ιονταν', 'ονταν', 'αν'],
  ],
}

export interface Parts {
  /** έ- that is only there while it carries the stress (έγραψα, but γράψαμε) */
  augment: string
  stem: string
  ending: string
}

/** Splits a form for the tiles and for highlighting; null for contracted forms such as πας. */
export function split(v: Verb, field: Field, person: number): Parts | null {
  const form = v[field][person]
  if (form.includes(' ')) return null
  const p = plain(form)
  const end = ENDINGS[field][person].find((e) => p.endsWith(e) && p.length > e.length)
  if (!end) return null
  const cut = form.length - end.length
  const stem = form.slice(0, cut)
  const past = field === 'aorist' || field === 'imperfect'
  if (past && stem.startsWith('έ') && stem.length > 1) {
    const we = v[field][3]
    if (!plain(we).startsWith('ε')) return { augment: 'έ', stem: stem.slice(1), ending: form.slice(cut) }
  }
  return { augment: '', stem, ending: form.slice(cut) }
}

/** The form cut into text before, the letters that differ from the present stem, and the rest. */
export function markChange(v: Verb, field: Field, person: number): [string, string, string] {
  const form = v[field][person]
  const parts = split(v, field, person)
  const base = split(v, 'present', 0)
  if (!parts || !base || field === 'present' || field === 'imperfect') return [form, '', '']
  const a = plain(parts.stem)
  const b = plain(base.stem)
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  const start = parts.augment.length + i
  const end = parts.augment.length + parts.stem.length
  return [form.slice(0, start), form.slice(start, end), form.slice(end)]
}

// ───────────── endings ─────────────

export interface EndingSet {
  id: string
  title: string
  hint: string
  field: Field
  cue: string
  /** goes before the gap */
  particle: string
  test: (v: Verb) => boolean
}

const mai = (v: Verb) => v.lemma.endsWith('μαι') && v.lemma !== 'είμαι'
const SHORT = list('ακούω λέω τρώω κλαίω')
const NOW = 'συνήθως'
const OFTEN = 'παλιά, κάθε μέρα'
const ONCE = 'χθες, μία φορά'
const TOMORROW = 'αύριο, μία φορά'

export const ENDING_SETS: EndingSet[] = [
  { id: 'pres-o', title: 'γράφω, γράφεις', hint: 'Обычное настоящее время.', field: 'present', cue: NOW, particle: '', test: (v) => !mai(v) && /[^άέίύόώ]ω$/.test(v.lemma) && v.lemma !== 'ζω' && !SHORT.includes(v.lemma) },
  { id: 'pres-ao', title: 'μιλάω, μιλάς', hint: 'Глаголы на -άω: везде слышно α.', field: 'present', cue: NOW, particle: '', test: (v) => v.lemma.endsWith('άω') },
  { id: 'past-a', title: 'έγραψα, γράψαμε', hint: 'Ударение на третьем слоге от конца: έγραψα, но γράψαμε, έ- исчезает. В коротких είδα, πήγα, ήπια ударение на первом слоге и начало не меняется: είδαμε, πήγαμε.', field: 'aorist', cue: ONCE, particle: '', test: (v) => !FAMILY_OF.get(v.lemma)?.noAspect && !/[ηή]κα$/.test(v.aorist[0]) },
  { id: 'pres-eis', title: 'οδηγώ, οδηγείς', hint: 'Глаголы на -ώ: ударение всегда на окончании.', field: 'present', cue: NOW, particle: '', test: (v) => v.lemma.endsWith('ώ') },
  { id: 'impf-ousa', title: 'μιλούσα, μιλούσες', hint: 'Повторялось в прошлом. Глаголы на -άω и -ώ получают -ούσ-.', field: 'imperfect', cue: OFTEN, particle: '', test: (v) => v.imperfect[0].endsWith('ούσα') },
  { id: 'pres-mai', title: 'έρχομαι, έρχεσαι', hint: 'Настоящее время на -ομαι.', field: 'present', cue: NOW, particle: '', test: (v) => v.lemma.endsWith('ομαι') },
  { id: 'pres-short', title: 'ακούω, ακούς', hint: 'Короткие формы: в εσύ, εμείς, εσείς и αυτοί гласная окончания выпадает.', field: 'present', cue: NOW, particle: '', test: (v) => SHORT.includes(v.lemma) },
  { id: 'past-ika', title: 'κοιμήθηκα, κοιμηθήκαμε', hint: 'Прошедшее глаголов на -μαι: -ηκα.', field: 'aorist', cue: ONCE, particle: '', test: (v) => mai(v) && v.aorist[0].endsWith('ηκα') },
  { id: 'perf-pass', title: 'θα κοιμηθώ, θα κοιμηθείς', hint: 'После θα у глаголов на -μαι ударение на окончании.', field: 'subj', cue: TOMORROW, particle: 'θα', test: (v) => mai(v) && v.subj[0].endsWith('ώ') },
  { id: 'pres-amai', title: 'κοιμάμαι, κοιμάσαι', hint: 'Четыре частых глагола на -άμαι.', field: 'present', cue: NOW, particle: '', test: (v) => v.lemma.endsWith('άμαι') },
  { id: 'impf-omoun', title: 'ερχόμουν, ερχόσουν', hint: 'Повторялось в прошлом, глаголы на -μαι: -όμουν.', field: 'imperfect', cue: OFTEN, particle: '', test: (v) => mai(v) && v.imperfect[0].endsWith('όμουν') && !v.imperfect[0].endsWith('ιόμουν') },
]

export const ENDING_BY_ID = new Map(ENDING_SETS.map((s) => [s.id, s]))

// ───────────── aspect: once or often ─────────────

export interface AspectRule {
  title: string
  rule: string
  /** a minimal pair: the first line shows this skill, the second the opposite */
  pair: [string, string][]
}

export const ASPECT_RULES: Record<AspectSkill, AspectRule> = {
  'past-once': {
    title: 'Έγινε μία φορά',
    rule: 'Действие случилось один раз и закончилось. Нужна основа έγραψα.',
    pair: [
      ['Χθες έγραψα ένα μήνυμα.', 'Вчера я написал сообщение.'],
      ['Πέρσι έγραφα κάθε μέρα.', 'В прошлом году я писал каждый день.'],
    ],
  },
  'past-habit': {
    title: 'Γινόταν συχνά',
    rule: 'В прошлом это повторялось или было привычкой. Нужна основа έγραφα.',
    pair: [
      ['Κάθε καλοκαίρι πηγαίναμε στη θάλασσα.', 'Каждое лето мы ездили на море.'],
      ['Το καλοκαίρι πήγαμε στη θάλασσα δύο φορές.', 'Летом мы ездили на море два раза.'],
    ],
  },
  'past-duration': {
    title: 'Πόση ώρα; Πόσες φορές;',
    rule: 'Если сказано, сколько всего это длилось или сколько раз было, действие закрыто, обычно έγραψα. По-русски здесь часто «писал», не переводи дословно.',
    pair: [
      ['Χθες δούλεψα μόνο δύο ώρες.', 'Вчера я работал только два часа.'],
      ['Πέρσι δούλευα κάθε Σάββατο.', 'В прошлом году я работал каждую субботу.'],
    ],
  },
  'past-progress': {
    title: 'Την ώρα που…',
    rule: 'Действие шло, когда случилось что-то другое. То, что шло: έγραφα. То, что случилось: έγραψα.',
    pair: [
      ['Την ώρα που έτρωγα, χτύπησε το τηλέφωνο.', 'Когда я ел, зазвонил телефон.'],
      ['Έφαγα και μετά χτύπησε το τηλέφωνο.', 'Я поел, и потом зазвонил телефон.'],
    ],
  },
  'past-fact': {
    title: 'Έγινε ή δεν έγινε;',
    rule: 'Вопрос или отрицание о том, случилось ли это. По-гречески обычно έγραψα, хотя по-русски часто «писал», «звонил».',
    pair: [
      ['Δεν τηλεφώνησα στον Νίκο χθες.', 'Я вчера не звонил Никосу.'],
      ['Παλιά δεν τηλεφωνούσα συχνά στον Νίκο.', 'Раньше я нечасто звонил Никосу.'],
    ],
  },
  'fut-once': {
    title: 'Θα γίνει μία φορά',
    rule: 'Одно действие в будущем: θα + основа γράψω.',
    pair: [
      ['Αύριο θα γράψω στη Μαρία.', 'Завтра я напишу Марии.'],
      ['Θα γράφω στη Μαρία κάθε μέρα.', 'Я буду писать Марии каждый день.'],
    ],
  },
  'fut-habit': {
    title: 'Θα γίνεται συχνά',
    rule: 'В будущем это будет повторяться: θα + форма настоящего времени.',
    pair: [
      ['Από αύριο θα τρέχω κάθε πρωί.', 'С завтрашнего дня я буду бегать каждое утро.'],
      ['Αύριο το πρωί θα τρέξω στο πάρκο.', 'Завтра утром я побегаю в парке.'],
    ],
  },
  'na-once': {
    title: 'Να… μία φορά',
    rule: 'Хочу, могу, надо сделать это один раз: να + основа γράψω.',
    pair: [
      ['Θέλω να διαβάσω αυτό το βιβλίο απόψε.', 'Я хочу прочитать эту книгу сегодня вечером.'],
      ['Θέλω να διαβάζω κάθε βράδυ.', 'Я хочу читать каждый вечер.'],
    ],
  },
  'na-habit': {
    title: 'Να… συχνά',
    rule: 'Речь о привычке или о том, что повторяется: να + форма настоящего времени.',
    pair: [
      ['Πρέπει να πίνεις νερό κάθε μέρα.', 'Тебе надо пить воду каждый день.'],
      ['Πρέπει να πιεις το νερό σου τώρα.', 'Тебе надо сейчас выпить свою воду.'],
    ],
  },
  'na-phase': {
    title: 'Αρχίζω να…',
    rule: 'После «начинаю», «продолжаю», «перестаю» всегда форма настоящего времени.',
    pair: [
      ['Άρχισα να μαθαίνω ελληνικά.', 'Я начал учить греческий.'],
      ['Θέλω να μάθω αυτή τη λέξη τώρα.', 'Я хочу сейчас выучить это слово.'],
    ],
  },
}

/** Each skill is scheduled in three slots with their own sentences, so one lucky answer never settles it. */
export const SLOTS = 3

// ───────────── contrast: one verb, once, often or still going on ─────────────

export type When = 'past-once' | 'past-often' | 'past-still' | 'fut-once' | 'fut-often' | 'fut-still'

/**
 * The cues leave only one form possible. "Two hours" or "all day" are not among them: with a closed stretch of time
 * Greek usually takes έγραψα, but έγραφα can be heard too.
 */
export const WHENS: Record<When, { cue: string; ru: string; why: string; field: Field; particle: string }> = {
  'past-once': { cue: ONCE, ru: 'вчера, один раз', why: 'Случилось один раз и закончилось.', field: 'aorist', particle: '' },
  'past-often': { cue: OFTEN, ru: 'раньше, каждый день', why: 'В прошлом это повторялось.', field: 'imperfect', particle: '' },
  'past-still': { cue: 'χθες στις οκτώ, ακόμα', ru: 'вчера в восемь, всё ещё', why: 'Действие ещё шло, конца не видно. Если назван срок («два часа», «весь день»), обычно берут форму «один раз».', field: 'imperfect', particle: '' },
  'fut-once': { cue: TOMORROW, ru: 'завтра, один раз', why: 'Одно действие в будущем.', field: 'subj', particle: 'θα' },
  'fut-often': { cue: 'από αύριο, κάθε μέρα', ru: 'с завтрашнего дня, каждый день', why: 'В будущем это будет повторяться: θα + форма настоящего времени.', field: 'present', particle: 'θα' },
  'fut-still': { cue: 'αύριο στις οκτώ, ακόμα', ru: 'завтра в восемь, всё ещё', why: 'Действие ещё будет идти: θα + форма настоящего времени.', field: 'present', particle: 'θα' },
}

/** States and once-in-a-lifetime events: "every day" says nothing sensible about them. */
const NO_CONTRAST = new Set(list('ζω σπουδάζω αγαπάω μπορώ νομίζω πιστεύω συμφωνώ γεννιέμαι παντρεύομαι γίνομαι φαίνομαι βρίσκομαι λυπάμαι νιώθω αισθάνομαι χρειάζομαι μένω καταλαβαίνω θυμάμαι'))
/** Things that go on for a while, so that "still" makes sense. */
const LASTING = new Set(list('διαβάζω καθαρίζω ετοιμάζω ψωνίζω ακούω μιλάω περπατάω κολυμπάω οδηγώ δουλεύω μαγειρεύω ταξιδεύω χορεύω γράφω κλαίω παίζω ψάχνω τρέχω πλένω τρώω πίνω πεινάω διψάω γελάω κοιμάμαι ντύνομαι πλένομαι κάθομαι εργάζομαι ετοιμάζομαι ξεκουράζομαι'))

export const whensOf = (v: Verb) => (Object.keys(WHENS) as When[]).filter((w) => !w.endsWith('still') || LASTING.has(v.lemma))

// ───────────── keys and order ─────────────

export type Target =
  | { type: 'stem'; verb: Verb; sides: Side[]; family: Family }
  | { type: 'ending'; set: EndingSet; person: number }
  | { type: 'aspect'; skill: AspectSkill; slot: number }
  | { type: 'contrast'; verb: Verb }

export const stemKeys = (lemma: string): string[] => (FAMILY_OF.get(lemma)?.split ? [`s:${lemma}:past`, `s:${lemma}:perf`] : [`s:${lemma}`])

export function parseKey(content: Content, key: string): Target {
  const [type, a, b] = key.split(':')
  if (type === 's') return { type: 'stem', verb: content.verbByLemma.get(a)!, sides: b ? [b as Side] : ['past', 'perf'], family: FAMILY_OF.get(a)! }
  if (type === 'c') return { type: 'contrast', verb: content.verbByLemma.get(a)! }
  if (type === 'e') return { type: 'ending', set: ENDING_BY_ID.get(a)!, person: Number(b) }
  return { type: 'aspect', skill: a as AspectSkill, slot: Number(b) }
}

export const familyKeys = (content: Content, f: Family) => f.lemmas.filter((l) => content.verbByLemma.has(l)).flatMap(stemKeys)
export const allStemKeys = (content: Content) => FAMILIES.flatMap((f) => familyKeys(content, f))
// The εγώ form of the present is the dictionary form on the screen, so there is nothing to ask.
export const endingKeys = () => ENDING_SETS.flatMap((s) => [0, 1, 2, 3, 4, 5].filter((p) => p > 0 || s.field !== 'present').map((p) => `e:${s.id}:${p}`))
export const aspectKeys = (content: Content) => {
  const skills = Object.keys(ASPECT_RULES) as AspectSkill[]
  return skills.flatMap((s) => Array.from({ length: SLOTS }, (_, i) => `a:${s}:${i}`)).filter((k) => aspectPool(content, k).length > 0)
}

/** Most useful verbs first, as in the mixed session; with `items`, the verbs already begun come before all others. */
export function contrastKeys(content: Content, items: Readonly<Record<string, ItemState>> = {}): string[] {
  const lemmas = [...new Set(introduction(content).flatMap((k) => (k.startsWith('s:') ? [k.split(':')[1]] : [])))].filter((l) => !FAMILY_OF.get(l)!.noAspect && !NO_CONTRAST.has(l))
  const begun = (l: string) => stemKeys(l).some((k) => items[k])
  return [...lemmas.filter(begun), ...lemmas.filter((l) => !begun(l))].map((l) => `c:${l}`)
}

/** Everything about verbs. The contrast comes last: it is begun in its own exercise, and from then on its reviews turn up here. */
export const mixedOrder = (content: Content): string[] => [...introduction(content), ...contrastKeys(content)]

/**
 * Introduction order for the mixed session: a short block of one family, then a frequent irregular verb, an ending and
 * a "once or often" sentence. Reviews are mixed across all of them by the session itself.
 */
function introduction(content: Content): string[] {
  const has = (l: string) => content.verbByLemma.has(l)
  const pick = (ids: string[]) => ids.flatMap((id) => FAMILIES.find((f) => f.id === id)!.lemmas.filter(has))
  const special = new Set(['irr', 'none', 'ika', 'thika', 'stika', 'tika', 'mai-irr'])
  const blocks: string[][] = []
  const regular = FAMILIES.filter((f) => !special.has(f.id)).map((f) => f.lemmas.filter(has))
  // First rounds take the most useful verbs of every family, later rounds the rest.
  for (let i = 0; regular.some((l) => i < l.length); i += 3) for (const l of regular) if (i < l.length) blocks.push(l.slice(i, i + 3))
  const maiVerbs = ['thika', 'stika', 'tika', 'mai-irr'].map((id) => pick([id]))
  for (let i = 0; maiVerbs.some((l) => i < l.length); i += 3) for (const l of maiVerbs) if (i < l.length) blocks.push(l.slice(i, i + 3))
  const irregular = [...pick(['none', 'irr']).sort((a, b) => FREQUENT.indexOf(a) - FREQUENT.indexOf(b)), ...pick(['ika'])]
  const endings = endingKeys()
  const aspect = interleaveSkills(aspectKeys(content))

  const out: string[] = []
  while (blocks.length || irregular.length || endings.length || aspect.length) {
    out.push(...(blocks.shift() ?? []).flatMap(stemKeys))
    out.push(...irregular.splice(0, 1).flatMap(stemKeys))
    out.push(...endings.splice(0, 2))
    out.push(...aspect.splice(0, 1))
  }
  return out
}

const FREQUENT = list('είμαι πηγαίνω έχω βλέπω κάνω λέω θέλω τρώω ξέρω έρχομαι περιμένω πίνω παίρνω')

/** Both sides of a contrast are introduced next to each other: past-once with past-habit, and so on. */
function interleaveSkills(keys: string[]): string[] {
  const slot = (k: string) => Number(k.slice(k.lastIndexOf(':') + 1))
  return [...keys].sort((a, b) => slot(a) - slot(b))
}

// ───────────── start from the old verb drill ─────────────

const SEED_BOX = 2
const SEED_PER_DAY = 12

/**
 * Starting levels taken from the old "pick one of four" drill. Choosing a form is easier than producing it, so nothing
 * starts above box 2, and the reviews are spread over the coming days. The change time is 0, so when two copies are
 * merged a real answer always wins over a starting level.
 */
export function seedItems(content: Content, items: Readonly<Record<string, ItemState>>, gone: Readonly<Record<string, number>>, today: number): Record<string, ItemState> {
  const out: Record<string, ItemState> = {}
  let n = 0
  for (const f of FAMILIES) {
    for (const lemma of f.lemmas) {
      if (!content.verbByLemma.has(lemma)) continue
      for (const key of stemKeys(lemma)) {
        if (items[key] || gone[key]) continue
        const past = items[verbKey(lemma, 'aor')]
        const perf = items[verbKey(lemma, 'fut')]
        const from = key.endsWith(':past') ? [past] : key.endsWith(':perf') ? [perf] : [past, perf]
        const known = from.filter((s): s is ItemState => !!s)
        if (!known.length) continue
        const box = Math.min(SEED_BOX, ...known.map((s) => s.box))
        if (box === 0) continue
        const last = Math.max(...known.map((s) => s.last))
        out[key] = { box, due: today + Math.floor(n++ / SEED_PER_DAY), right: 0, wrong: 0, last, at: 0 }
      }
    }
  }
  return out
}

// ───────────── cards ─────────────

/** How the answer is given. It steps up as the item is remembered longer. */
export type Mode = 'choice' | 'tiles' | 'type'

export function modeFor(s: ItemState | undefined, hasTiles: boolean): Mode {
  if (!s || s.box === 0) return s && s.right >= 3 && hasTiles ? 'tiles' : 'choice'
  if (s.box >= 3 || (!hasTiles && s.box >= 2)) return 'type'
  return hasTiles ? 'tiles' : 'choice'
}

export interface VerbQuestion {
  key: string
  target: Target
  mode: Mode
  verb: Verb
  field: Field
  person: number
  /** when it happens, instead of the name of the tense */
  cue: string
  /** text around the gap */
  before: string
  after: string
  answer: string
  /** other forms that are just as right */
  accepted: string[]
  options: Option[]
  tiles: string[]
  sentence?: AspectItem
  /** contrast: which of the cues it is */
  when?: When
  /** show the explanation first */
  meet: boolean
}

const PRONOUN = ['εγώ', 'εσύ', 'αυτή', 'εμείς', 'εσείς', 'αυτοί']

const accepted = (v: Verb, field: Field, person: number) => [v[field][person], ...(v.alts ?? []).filter((a) => a.field === field && a.person === person).map((a) => a.form)]

function options(answer: string, right: string[], wrong: string[], rnd: () => number, max = 4): Option[] {
  const seen = new Set(right.map(fold))
  const out: Option[] = [{ text: answer, correct: true }]
  for (const w of wrong) {
    if (out.length === max) break
    if (seen.has(fold(w))) continue
    seen.add(fold(w))
    out.push({ text: w, correct: false })
  }
  return shuffle(out, rnd)
}

/** Pieces to build the form from, with wrong stems and endings mixed in; empty when the form cannot be cut. */
export function buildTiles(v: Verb, field: Field, person: number, rnd: () => number = Math.random): string[] {
  const right = split(v, field, person)
  if (!right) return []
  const rightTiles = [right.augment, right.stem, right.ending].filter(Boolean)
  const wrong = new Set<string>()
  // θέλησα and θελήσω exist, so their stem is not offered as a wrong piece.
  const others: Field[] = v.lemma === 'θέλω' ? (field === 'imperfect' ? ['present'] : ['imperfect']) : field === 'aorist' ? ['imperfect', 'present'] : field === 'subj' ? ['present', 'aorist'] : field === 'imperfect' ? ['aorist'] : ['subj']
  let stems = 0
  for (const f of others) {
    const s = split(v, f, person)?.stem
    // Stems that differ only in the accent would turn the task into a guessing game.
    if (s && stems < 2 && ![right.stem, ...wrong].some((x) => fold(x) === fold(s))) {
      wrong.add(s)
      stems++
    }
  }
  const endings = shuffle([0, 1, 2, 3, 4, 5].filter((p) => p !== person), rnd).flatMap((p) => split(v, field, p)?.ending ?? [])
  if (stems === 0 && endings.every((e) => rightTiles.includes(e))) return []
  let n = 0
  for (const e of endings) {
    if (n === 2) break
    if (rightTiles.includes(e) || wrong.has(e)) continue
    wrong.add(e)
    n++
  }
  return shuffle([...rightTiles, ...[...wrong].filter((w) => !rightTiles.includes(w))], rnd)
}

export function aspectPool(content: Content, key: string): AspectItem[] {
  const [, skill, slot] = key.split(':')
  return content.aspect.filter((x) => x.skill === skill).filter((_, i) => i % SLOTS === Number(slot))
}

const one = <T,>(arr: readonly T[], rnd: () => number) => arr[Math.floor(rnd() * arr.length)]

export function buildQuestion(content: Content, key: string, items: Readonly<Record<string, ItemState>>, rnd: () => number = Math.random, avoid = ''): VerbQuestion {
  const target = parseKey(content, key)
  const state = items[key]
  const isNew = !state

  if (target.type === 'aspect') {
    const pool = aspectPool(content, key)
    const fresh = pool.filter((x) => x.el !== avoid)
    const s = one(fresh.length ? fresh : pool, rnd)
    const verb = content.verbByLemma.get(s.lemma)!
    const field = aspectField(s)
    const [before, after] = s.el.split('___')
    return {
      key,
      target,
      mode: modeFor(state, false),
      verb,
      field,
      person: s.person,
      cue: '',
      before,
      after,
      answer: s.answer,
      accepted: accepted(verb, field, s.person),
      options: options(s.answer, [s.answer], [s.other], rnd, 2),
      tiles: [],
      sentence: s,
      meet: !Object.keys(items).some((k) => k.startsWith(`a:${s.skill}:`)),
    }
  }

  let verb: Verb
  let field: Field
  let person: number
  let cue: string
  let particle: string
  let wrong: string[]
  const also: string[] = []
  /** right elsewhere, but not here */
  let except: string[] = []
  let meet: boolean
  let when: When | undefined
  if (target.type === 'contrast') {
    verb = target.verb
    const all = whensOf(verb)
    // "Once" is what the other exercises ask: here it only keeps the learner reading the cue.
    const once = !isNew && rnd() < 1 / 3
    when = one(all.filter((w) => w.endsWith('once') === once), rnd)
    ;({ field, cue, particle } = WHENS[when])
    person = isNew ? 0 : Math.floor(rnd() * 6)
    const twin = ({ aorist: 'imperfect', imperfect: 'aorist', subj: 'present', present: 'subj' } as const)[field]
    // πάω also passes for a present form, but θα πάω means once.
    if (field === 'present') except = accepted(verb, 'subj', person)
    const persons = shuffle([0, 1, 2, 3, 4, 5].filter((p) => p !== person), rnd)
    wrong = [verb[twin][person], verb[field][persons[0]], verb[twin][persons[0]], ...persons.slice(1).map((p) => verb[field][p])]
    meet = isNew
  } else if (target.type === 'stem') {
    verb = target.verb
    const side = one(target.sides, rnd)
    field = sideField(verb, side)
    // A new verb is asked in the form just shown; later any person can come up.
    person = isNew ? 0 : Math.floor(rnd() * 6)
    const once = !target.family.noAspect
    cue = side === 'past' ? (once ? ONCE : 'χθες') : once ? TOMORROW : 'αύριο'
    particle = side === 'past' ? '' : 'θα'
    // θα έγραφα ("I would write") is good Greek, so the imperfect is never a wrong answer after θα.
    const wrongFields: Field[] = side === 'past' ? ['present', 'aorist', 'imperfect', 'subj'] : ['present', 'aorist', 'subj']
    const aspects = shuffle(wrongFields.filter((f) => f !== field), rnd)
      .map((f) => verb[f][person])
      .filter((x) => side === 'past' || x !== verb.imperfect[person])
    // Rare, but correct: θέλησα, θα θελήσω.
    if (verb.lemma === 'θέλω') also.push(...accepted(verb, side === 'past' ? 'aorist' : 'subj', person))
    const persons = shuffle([0, 1, 2, 3, 4, 5].filter((p) => p !== person), rnd).map((p) => verb[field][p])
    wrong = [...aspects.slice(0, 2), persons[0], ...aspects.slice(2), ...persons.slice(1)]
    meet = isNew && !stemKeys(verb.lemma).some((k) => items[k])
  } else {
    const set = target.set
    const candidates = content.verbs.filter(set.test)
    const others = candidates.filter((v) => v.lemma !== avoid)
    verb = one(others.length ? others : candidates, rnd)
    field = set.field
    person = target.person
    cue = set.cue
    particle = set.particle
    wrong = shuffle([0, 1, 2, 3, 4, 5].filter((p) => p !== person), rnd).map((p) => verb[field][p])
    meet = !Object.keys(items).some((k) => k.startsWith(`e:${set.id}:`))
  }
  const answer = verb[field][person]
  const ok = [...accepted(verb, field, person), ...also].filter((f) => !except.includes(f))
  const tiles = buildTiles(verb, field, person, rnd)
  return {
    key,
    target,
    mode: modeFor(state, tiles.length > 0),
    verb,
    field,
    person,
    cue,
    before: `${PRONOUN[person]} ${particle}${particle ? ' ' : ''}`,
    after: '',
    answer,
    accepted: ok,
    options: options(answer, ok, wrong, rnd),
    tiles,
    when,
    meet,
  }
}

export function aspectField(s: AspectItem): Field {
  const [group, kind] = s.skill.split('-')
  if (group === 'past') return kind === 'habit' || kind === 'progress' ? 'imperfect' : 'aorist'
  return kind === 'once' ? 'subj' : 'present'
}

// ───────────── checking ─────────────

export type Result = 'right' | 'almost' | 'wrong'

export const clean = (s: string) =>
  s
    .normalize('NFC')
    .toLocaleLowerCase('el')
    .replace(/[’‘ʼ᾽΄´`]/g, "'")
    .replace(/[.,;!?·…]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** Drops a pronoun, θα or να typed along with the verb: they are already on the screen. */
const bare = (s: string) => clean(s).replace(/^(?:(?:εγ[ώω]|εσ[ύυ]|αυτ(?:[όο]ς|[ήη]|[όο]|ο[ίι]|[έε]ς|[άα])|εμε[ίι]ς|εσε[ίι]ς) )?(?:(?:θα|να) )?/, '')

/** A missing or misplaced accent is almost right and counts as correct. */
export function check(typed: string, right: readonly string[]): Result {
  const t = bare(typed)
  if (right.some((r) => clean(r) === t)) return 'right'
  if (right.some((r) => fold(clean(r)) === fold(t))) return 'almost'
  return 'wrong'
}

export const hasLatin = (s: string) => /[a-z]/i.test(s)

const FIELD_TENSE = { present: TENSE_LABEL.pres, aorist: TENSE_LABEL.aor, imperfect: TENSE_LABEL.impf, subj: 'μετά το θα / να' } as const

/** Says what a wrong answer really is, e.g. "«έγραφα» → Παρατατικός, εγώ"; null when it is no form of this verb. */
export function diagnose(v: Verb, field: Field, person: number, given: string): string | null {
  const g = fold(bare(given))
  const order: Field[] = [field, ...(['present', 'aorist', 'imperfect', 'subj'] as Field[]).filter((f) => f !== field)]
  for (const p of [person, 0, 1, 2, 3, 4, 5]) {
    for (const f of order) {
      if (p === person && f === field) continue
      const form = accepted(v, f, p).find((x) => fold(x) === g)
      if (form) return `«${form}» → ${FIELD_TENSE[f]}, ${PERSONS[p]}`
    }
  }
  return null
}

/** The contrast exercise: when the given form would have been right, e.g. "«θα γράψω» → αύριο, μία φορά". */
export function rightWhen(q: VerbQuestion, given: string): string | null {
  if (!q.when) return null
  const g = fold(bare(given))
  const { particle } = WHENS[q.when]
  for (const w of whensOf(q.verb)) {
    const x = WHENS[w]
    if (x.particle !== particle || x.field === q.field) continue
    const form = accepted(q.verb, x.field, q.person).find((f) => fold(f) === g)
    if (form) return `«${particle && `${particle} `}${form}» → ${x.cue}`
  }
  return null
}
