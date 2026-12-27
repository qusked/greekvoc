// Merges the verified files in content/raw into src/data/words.json and src/data/verbs.json.
// Validates structure, drops broken or duplicate entries and reports everything it dropped.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const RAW = join(root, 'content/raw')
const OUT = join(root, 'src/data')
mkdirSync(OUT, { recursive: true })

const POS = new Set(['noun', 'verb', 'adj', 'adv', 'pron', 'prep', 'conj', 'num', 'phrase'])
const LEVELS = ['A1', 'A2', 'B1']
const GREEK = /^[Ͱ-Ͽἀ-῿\s.,;!?·«»"'()\-–—:0-9/€%+…]+$/
const CYRILLIC = /[а-яё]/i
// A token that mixes Greek and Latin letters is almost always a look-alike typo (e.g. Latin "o" inside a Greek word).
const MIXED = /(?=\S*[a-zA-Z])(?=\S*[\u0370-\u03ff])\S+/
const LATIN_LOOKALIKE = { test: (s) => MIXED.test(s) }
const norm = (s) => s.normalize('NFC').replace(/\s+/g, ' ').trim()
const lower = (s) => norm(s).toLocaleLowerCase('el')
const problems = []
const note = (where, msg) => problems.push(`${where}: ${msg}`)

const files = existsSync(RAW) ? readdirSync(RAW).filter((f) => f.endsWith('.json')).sort() : []
const read = (f) => {
  try {
    const data = JSON.parse(readFileSync(join(RAW, f), 'utf8'))
    if (!Array.isArray(data)) throw new Error('not an array')
    return data
  } catch (e) {
    note(f, `unreadable (${e.message})`)
    return []
  }
}

// ───────────── words ─────────────

function checkPhrase(p, where) {
  if (!p || typeof p.el !== 'string' || typeof p.answer !== 'string' || typeof p.ru !== 'string' || !Array.isArray(p.distractors)) return 'bad shape'
  p.el = norm(p.el.replace(/_{2,}/g, '___'))
  p.answer = norm(p.answer)
  p.ru = norm(p.ru)
  p.distractors = p.distractors.filter((d) => typeof d === 'string').map(norm)
  if (p.el.split('___').length !== 2) return 'needs exactly one gap'
  if (p.el.startsWith('___')) return 'gap at sentence start'
  if (!p.answer || !p.ru) return 'empty answer or translation'
  if (!CYRILLIC.test(p.ru)) return 'translation is not Russian'
  const greekParts = [p.el.replace('___', ''), p.answer, ...p.distractors]
  if (greekParts.some((s) => LATIN_LOOKALIKE.test(s))) return `latin letters in Greek text`
  if (!GREEK.test(p.el.replace('___', ' ') + p.answer)) note(where, `unusual characters in "${p.el}"`)
  const seen = new Set([lower(p.answer)])
  p.distractors = p.distractors.filter((d) => d && !seen.has(lower(d)) && seen.add(lower(d)))
  if (p.distractors.length < 3) return 'fewer than 3 distinct distractors'
  p.distractors = p.distractors.slice(0, 3)
  return null
}

const byTopic = new Map()
const seenWords = new Map()
let rawCount = 0

for (const f of files.filter((f) => f.startsWith('words-'))) {
  const topic = f.match(/^words-(.+?)-\d+\.json$/)?.[1] ?? 'misc'
  for (const w of read(f)) {
    rawCount++
    const where = `${f} «${w?.el}»`
    if (!w || typeof w.el !== 'string' || typeof w.ru !== 'string' || !Array.isArray(w.phrases)) {
      note(where, 'dropped: bad shape')
      continue
    }
    const el = norm(w.el)
    if (LATIN_LOOKALIKE.test(el)) {
      note(where, 'dropped: latin letters in the word')
      continue
    }
    const id = lower(el)
    if (seenWords.has(id)) {
      note(where, `dropped: duplicate of ${seenWords.get(id)}`)
      continue
    }
    const phrases = []
    for (const p of w.phrases) {
      const err = checkPhrase(p, where)
      if (err) note(where, `phrase dropped: ${err}`)
      else phrases.push({ el: p.el, answer: p.answer, distractors: p.distractors, ru: p.ru })
    }
    if (!phrases.length) {
      note(where, 'dropped: no valid phrases')
      continue
    }
    seenWords.set(id, f)
    const word = {
      el,
      ru: norm(w.ru),
      pos: POS.has(w.pos) ? w.pos : 'phrase',
      level: LEVELS.includes(w.level) ? w.level : 'A2',
      topic,
      phrases,
    }
    if (!byTopic.has(topic)) byTopic.set(topic, [])
    byTopic.get(topic).push(word)
  }
}

// Introduction order: A1 before A2 before B1; inside a level, round-robin across topics so that
// every session mixes themes while keeping each author's "most useful first" order.
const words = []
for (const level of LEVELS) {
  const queues = [...byTopic.values()].map((list) => list.filter((w) => w.level === level))
  for (let i = 0; queues.some((q) => i < q.length); i++) for (const q of queues) if (i < q.length) words.push(q[i])
}

// ───────────── verbs ─────────────

const TENSE_KEYS = ['present', 'aorist', 'imperfect', 'subj']
const verbBatches = files.filter((f) => f.startsWith('verbs-')).map((f) => {
  const out = []
  for (const v of read(f)) {
    const where = `${f} «${v?.lemma}»`
    const ok =
      v && typeof v.lemma === 'string' && typeof v.ru === 'string' &&
      TENSE_KEYS.every((k) => Array.isArray(v[k]) && v[k].length === 6 && v[k].every((x) => typeof x === 'string' && x.trim() && !LATIN_LOOKALIKE.test(x)))
    if (!ok) {
      note(where, 'dropped: bad shape')
      continue
    }
    const verb = { lemma: norm(v.lemma), ru: norm(v.ru), voice: v.lemma.trim().endsWith('μαι') ? 'passive' : 'active' }
    for (const k of TENSE_KEYS) verb[k] = v[k].map((x) => norm(x).replace(/^(θα|να)\s+/, ''))
    if (lower(verb.present[0]) !== lower(verb.lemma)) note(where, `present[0] "${verb.present[0]}" differs from lemma`)
    out.push(verb)
  }
  return out
})
// Interleave the batches (regular, irregular, -μαι) so the drill mixes verb types from the start.
const verbs = []
const seenVerbs = new Set()
for (let i = 0; verbBatches.some((b) => i < b.length); i++) {
  for (const b of verbBatches) {
    if (i >= b.length || seenVerbs.has(b[i].lemma)) continue
    seenVerbs.add(b[i].lemma)
    verbs.push(b[i])
  }
}

// ───────────── verb trainer: phrases, other accepted forms, aspect sentences ─────────────

const readObject = (f) => {
  try {
    return JSON.parse(readFileSync(join(RAW, f), 'utf8'))
  } catch (e) {
    note(f, `unreadable (${e.message})`)
    return null
  }
}
const verbByLemma = new Map(verbs.map((v) => [v.lemma, v]))
for (const x of readObject('extra-verbs.json') ?? []) {
  const verb = verbByLemma.get(x.lemma)
  if (!verb) {
    note('extra-verbs.json', `unknown verb «${x.lemma}»`)
    continue
  }
  for (const side of ['past', 'fut']) if (x[side]?.el && CYRILLIC.test(x[side].ru) && !LATIN_LOOKALIKE.test(x[side].el)) verb[side] = { el: norm(x[side].el), ru: norm(x[side].ru) }
  const alts = (x.alts ?? []).filter((a) => TENSE_KEYS.includes(a.field) && a.person >= 0 && a.person < 6 && a.form && a.form !== verb[a.field][a.person] && !LATIN_LOOKALIKE.test(a.form))
  if (alts.length) verb.alts = alts.map((a) => ({ field: a.field, person: a.person, form: norm(a.form) }))
}

const ASPECT_FIELDS = { 'past-once': ['aorist', 'imperfect'], 'past-duration': ['aorist', 'imperfect'], 'past-fact': ['aorist', 'imperfect'], 'past-habit': ['imperfect', 'aorist'], 'past-progress': ['imperfect', 'aorist'], 'fut-once': ['subj', 'present'], 'na-once': ['subj', 'present'], 'fut-habit': ['present', 'subj'], 'na-habit': ['present', 'subj'], 'na-phase': ['present', 'subj'] }
const aspect = []
for (const x of readObject('aspect.json') ?? []) {
  const verb = verbByLemma.get(x.lemma)
  const fields = ASPECT_FIELDS[x.skill]
  const err =
    !verb || !fields ? 'unknown verb or skill'
    : x.el.split('___').length !== 2 || x.el.startsWith('___') ? 'needs one gap, not at the start'
    : verb[fields[0]][x.person] !== x.answer || verb[fields[1]][x.person] !== x.other ? 'forms do not match the verb table'
    : x.answer === x.other ? 'both forms are the same'
    : LATIN_LOOKALIKE.test(x.el) ? 'latin letters in Greek text'
    : !CYRILLIC.test(x.ru) || !CYRILLIC.test(x.why) ? 'Russian text missing'
    : null
  if (err) note(`aspect.json «${x.el}»`, `dropped: ${err}`)
  else aspect.push({ skill: x.skill, el: norm(x.el), lemma: x.lemma, person: x.person, answer: x.answer, other: x.other, ru: norm(x.ru), why: norm(x.why) })
}

// ───────────── pronoun trainer ─────────────

const ORDER_SKILLS = ['order', 'imp', 'two']
const PRONOUN_SKILLS = new Set(['obj', 'io', 'verb', 'strong', 'which', 'poss', 'dikos', 'self', 'mai', 'indef', 'rel', ...ORDER_SKILLS])
// Moving the pronoun also removes the second accent (Περίμενέ με), so accents are ignored here.
const wordsOf = (s) => lower(s).normalize('NFD').replace(/\u0301/g, '').split(' ').sort().join(' ')
const pronouns = []
for (const x of readObject('pronouns.json') ?? []) {
  const texts = [x.answer, ...(x.wrong ?? []), ...(x.accept ?? [])]
  const inOrder = ORDER_SKILLS.includes(x.skill)
  const err =
    !PRONOUN_SKILLS.has(x.skill) ? 'unknown skill'
    : x.el.split('___').length !== 2 || (x.el.startsWith('___') && !inOrder) ? 'needs one gap, not at the start'
    : !(x.wrong?.length >= 1 && x.wrong.length <= 3) ? 'needs one to three wrong options'
    : texts.some((s) => typeof s !== 'string' || !s.trim()) ? 'empty option'
    : new Set(texts.map(lower)).size !== texts.length ? 'the same option twice'
    : inOrder && [...x.wrong, ...(x.accept ?? [])].some((s) => wordsOf(s) !== wordsOf(x.answer)) ? 'word order options must use the same words'
    : [x.el, ...texts].some((s) => LATIN_LOOKALIKE.test(s)) ? 'latin letters in Greek text'
    : !CYRILLIC.test(x.ru) || !CYRILLIC.test(x.why) ? 'Russian text missing'
    : null
  if (err) note(`pronouns.json «${x.el}»`, `dropped: ${err}`)
  else pronouns.push({ skill: x.skill, el: norm(x.el), answer: norm(x.answer), wrong: x.wrong.map(norm), ...(x.accept?.length ? { accept: x.accept.map(norm) } : {}), ru: norm(x.ru), why: norm(x.why) })
}

writeFileSync(join(OUT, 'pronouns.json'), JSON.stringify(pronouns))
writeFileSync(join(OUT, 'aspect.json'), JSON.stringify(aspect))
writeFileSync(join(OUT, 'words.json'), JSON.stringify(words))
writeFileSync(join(OUT, 'verbs.json'), JSON.stringify(verbs))
writeFileSync(join(root, 'content/build-report.txt'), problems.join('\n') + '\n')

const count = (arr, key) => Object.entries(arr.reduce((a, x) => ((a[x[key]] = (a[x[key]] ?? 0) + 1), a), {})).map(([k, n]) => `${k} ${n}`).join(', ')
console.log(`words: ${words.length} kept of ${rawCount} raw, ${words.reduce((a, w) => a + w.phrases.length, 0)} phrases`)
console.log(`  levels: ${count(words, 'level')}`)
console.log(`  topics: ${count(words, 'topic')}`)
console.log(`  pos:    ${count(words, 'pos')}`)
console.log(`verbs: ${verbs.length}, ${verbs.filter((v) => v.past && v.fut).length} with phrases; ${aspect.length} aspect sentences; ${pronouns.length} pronoun sentences`)
console.log(`${problems.length} notes written to content/build-report.txt`)
if (words.length < 100 || verbs.length < 10 || aspect.length < 90 || pronouns.length < 120) {
  console.error('content looks incomplete, refusing to build')
  process.exit(1)
}
