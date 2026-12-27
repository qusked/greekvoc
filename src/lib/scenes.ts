/**
 * Picture themes: name the things in a drawing. An object is first found in the picture, then its name is chosen,
 * then written from memory with the article. Looking around in the picture is free and never counts as an answer.
 * Pure functions, no I/O.
 *
 * Item keys (progress is attached to them, never rename):
 *   o:<word with article>      the same thing in two pictures is one item
 */
import type { ReactNode } from 'react'
import type { Content, Option, Word } from './content'
import { fold } from './content'
import { shuffle } from './session'
import { statusOf, type ItemState } from './srs'
import { clean, type Mode, type Result } from './verbs'

/** x, y, width, height in the units of the drawing */
export type Box = readonly [number, number, number, number]

export interface SceneObject {
  /** exactly as in the word list, which supplies the translation and the sentences */
  word: string
  /** where it is drawn */
  box: Box
  /** where a tap counts; may be larger than the drawing. Later objects lie on top of earlier ones. */
  hits: readonly Box[]
  art: ReactNode
  /** what to frame when it is not simply the whole box */
  frames?: readonly Box[]
  /** only recognisable together with what is around it */
  needsRoom?: boolean
  /** other correct names, with article */
  accept?: readonly string[]
  /** translation of the thing as drawn, when the word list gives a wider one */
  ru?: string
  /** which sentence of the word list fits the drawing; the first one by default */
  phrase?: number
  /** a sentence of its own, with the *word* marked, and its translation, when neither of the list's fits */
  example?: readonly [el: string, ru: string]
}

export interface Scene {
  id: string
  title: string
  /** Russian name */
  about: string
  width: number
  height: number
  backdrop: ReactNode
  /** from back to front */
  objects: readonly SceneObject[]
  /** words in the order they are introduced: neighbours look, mean and sound different */
  order: readonly string[]
}

export const NEW_PER_VISIT = 5

export const objectKey = (word: string) => `o:${word}`
export const sceneKeys = (s: Scene) => s.order.map(objectKey)

/** One visit: everything already started plus a few new things, not the whole picture at once. */
export function visitOrder(s: Scene, items: Readonly<Record<string, ItemState>>): string[] {
  let fresh = 0
  return sceneKeys(s).filter((k) => items[k] || fresh++ < NEW_PER_VISIT)
}

/** Everything already started in any picture; a thing drawn in several of them comes once. */
export const startedKeys = (scenes: readonly Scene[], items: Readonly<Record<string, ItemState>>) => [...new Set(scenes.flatMap(sceneKeys))].filter((k) => items[k])

export type PictureMode = Exclude<Mode, 'tiles'> | 'find'

export function pictureMode(s: ItemState | undefined, wordKnown: boolean): PictureMode {
  if (!s) return wordKnown ? 'choice' : 'find'
  if (s.box === 0) return s.right >= 3 ? 'choice' : 'find'
  return s.box === 1 ? 'choice' : 'type'
}

export interface PictureQuestion {
  key: string
  mode: PictureMode
  gap: 'none' | 'after'
  before: string
  after: string
  answer: string
  accepted: readonly string[]
  options: Option[]
  tiles: string[]
  scene: Scene
  object: SceneObject
  word: Word
  meet: boolean
}

export const wordOf = (content: Content, o: SceneObject): Word => content.wordByKey.get(`w:${o.word}`)!

export const russianOf = (content: Content, o: SceneObject) => o.ru ?? wordOf(content, o).ru

const within = ([x, y, w, h]: Box, [fx, fy, fw, fh]: Box) => {
  const [cx, cy] = [x + w / 2, y + h / 2]
  return cx > fx && cx < fx + fw && cy > fy && cy < fy + fh && w * h < fw * fh
}

export function buildPicture(content: Content, scenes: readonly Scene[], key: string, items: Readonly<Record<string, ItemState>>, rnd: () => number = Math.random): PictureQuestion {
  // The same thing looks different in another room: any of the pictures given may ask for it.
  const having = scenes.filter((s) => s.objects.some((o) => objectKey(o.word) === key))
  const scene = having[Math.floor(rnd() * having.length)]
  const object = scene.objects.find((o) => objectKey(o.word) === key)!
  const inWords = items[`w:${object.word}`]
  const mode = pictureMode(items[key], statusOf(inWords) === 'known')
  // What lies inside the frame could fairly be the answer too: the guitar on the sofa, the table on the rug.
  const framed = object.frames ?? [object.box]
  const others = shuffle(
    scene.objects.filter((o) => o !== object && !object.accept?.includes(o.word) && !framed.some((f) => within(o.box, f))),
    rnd,
  )
  return {
    key,
    mode,
    gap: mode === 'find' ? 'none' : 'after',
    before: mode === 'find' ? `Πού είναι ${object.word};` : 'Τι είναι αυτό; ',
    after: '',
    answer: object.word,
    accepted: [object.word, ...(object.accept ?? [])],
    options: mode === 'choice' ? shuffle([{ text: object.word, correct: true }, ...others.slice(0, 3).map((o) => ({ text: o.word, correct: false }))], rnd) : [],
    tiles: [],
    scene,
    object,
    word: wordOf(content, object),
    // A word never seen in the other exercises is shown before it is asked.
    meet: !items[key] && !inWords,
  }
}

// ───────────── checking ─────────────

const split = (s: string): [string, string] => {
  const [article, ...rest] = clean(s).split(' ')
  return [fold(article), fold(rest.join(' '))]
}

/** The article is part of the word: ask for it instead of counting its absence as a mistake. */
export const lacksArticle = (given: string) => {
  const [article, noun] = split(given)
  return !['ο', 'η', 'το', 'οι', 'τα'].includes(article) || !noun
}

/** Several things of a kind may be drawn, but the word is asked in the singular. */
export const isPlural = (given: string) => ['οι', 'τα'].includes(split(given)[0])

export function checkPicture(q: Pick<PictureQuestion, 'accepted'>, given: string): Result {
  const g = clean(given)
  if (q.accepted.some((a) => clean(a) === g)) return 'right'
  return q.accepted.some((a) => fold(clean(a)) === fold(g)) ? 'almost' : 'wrong'
}

export type Gender = 'm' | 'f' | 'n'
export const genderOf = (word: string): Gender => (word.startsWith('ο ') ? 'm' : word.startsWith('η ') ? 'f' : 'n')
const GENDER_RU: Record<Gender, string> = { m: 'мужской род', f: 'женский род', n: 'средний род' }

/** The right noun with another article: says so, because only the gender has to be learned. */
export function explainArticle(q: Pick<PictureQuestion, 'accepted'>, given: string): string | null {
  const [article, noun] = split(given)
  const same = q.accepted.find((a) => split(a)[1] === noun)
  return same && split(same)[0] !== article ? `Слово верное, но это ${isPlural(same) ? 'множественное число' : GENDER_RU[genderOf(same)]}: ${same}.` : null
}

// ───────────── views of the drawing ─────────────

/** The part of the drawing around an object, wide enough to see where it is. */
export function cropAround(s: Scene, [x, y, w, h]: Box, ratio = 1.55): Box {
  const width = Math.min(s.width, Math.max(190, w * 1.5, (h + 24) * ratio))
  // Something very tall gets a taller close-up rather than a cut-off one.
  const height = Math.min(s.height, Math.max(width / ratio, h + 20))
  const at = (centre: number, size: number, max: number) => Math.min(Math.max(0, centre - size / 2), max - size)
  return [at(x + w / 2, width, s.width), at(y + h / 2, height, s.height), width, height]
}
