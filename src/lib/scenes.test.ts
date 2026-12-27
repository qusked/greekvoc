import { beforeAll, describe, expect, it } from 'vitest'
import { SCENES } from '../scenes'
import { loadContent, type Content } from './content'
import { buildPicture, checkPicture, cropAround, explainArticle, isPlural, lacksArticle, NEW_PER_VISIT, objectKey, pictureMode, sceneKeys, startedKeys, visitOrder, type Box } from './scenes'
import type { ItemState } from './srs'

let content: Content
beforeAll(async () => {
  content = await loadContent()
})

const state = (box: number, right = box): ItemState => ({ box, due: 0, right, wrong: 0, last: 1 })
const inside = ([x, y, w, h]: Box, px: number, py: number) => px >= x && px < x + w && py >= y && py < y + h

describe.each(SCENES.map((s) => [s.id, s] as const))('scene %s', (_, scene) => {
  it('uses words from the word list, each once, and introduces all of them', () => {
    const words = scene.objects.map((o) => o.word)
    for (const w of words) expect(content.wordByKey.has(`w:${w}`), w).toBe(true)
    expect(new Set(words).size).toBe(words.length)
    expect([...scene.order].sort()).toEqual([...words].sort())
  })

  it('has a comfortable tap area for every object that later objects do not cover', () => {
    scene.objects.forEach((o, i) => {
      const above = scene.objects.slice(i + 1).flatMap((x) => x.hits)
      let free = 0
      for (const h of o.hits) {
        expect(Math.min(h[2], h[3]), o.word).toBeGreaterThanOrEqual(34)
        expect(h[0] >= 0 && h[1] >= 0 && h[0] + h[2] <= scene.width && h[1] + h[3] <= scene.height, o.word).toBe(true)
        for (let x = h[0]; x < h[0] + h[2]; x += 2) for (let y = h[1]; y < h[1] + h[3]; y += 2) if (!above.some((b) => inside(b, x, y))) free += 4
      }
      expect(free, o.word).toBeGreaterThan(1500)
    })
  })

  it('points only to sentences that exist', () => {
    for (const o of scene.objects) expect(content.wordByKey.get(`w:${o.word}`)!.phrases[o.phrase ?? 0], o.word).toBeDefined()
    for (const o of scene.objects) if (o.example) expect(o.example[0].split('*'), o.word).toHaveLength(3)
  })

  it('keeps every close-up inside the drawing with the whole object in it', () => {
    for (const { word, box } of scene.objects) {
      const [x, y, w, h] = cropAround(scene, box)
      expect(x >= 0 && y >= 0 && x + w <= scene.width + 0.01 && y + h <= scene.height + 0.01, word).toBe(true)
      expect(box[0] >= x && box[1] >= y && box[0] + box[2] <= x + w && box[1] + box[3] <= y + h, word).toBe(true)
    }
  })

  it('offers four different names, one of them right, and no second correct one', () => {
    for (const o of scene.objects) {
      for (let i = 0; i < 20; i++) {
        const q = buildPicture(content, [scene], objectKey(o.word), { [objectKey(o.word)]: state(1) })
        expect(q.mode).toBe('choice')
        expect(new Set(q.options.map((x) => x.text)).size).toBe(4)
        expect(q.options.filter((x) => x.correct).map((x) => x.text)).toEqual([o.word])
        expect(q.options.some((x) => !x.correct && q.accepted.includes(x.text))).toBe(false)
      }
    }
  })
})

describe('steps', () => {
  it('goes from finding to choosing to writing', () => {
    expect(pictureMode(undefined, false)).toBe('find')
    expect(pictureMode(state(0, 0), true)).toBe('find')
    expect(pictureMode(state(1), false)).toBe('choice')
    expect(pictureMode(state(2), false)).toBe('type')
    expect(pictureMode(state(0, 4), false)).toBe('choice')
  })

  it('starts one step later for words already known from the cards, and shows unseen words first', () => {
    const scene = SCENES[0]
    const [word] = scene.order
    expect(buildPicture(content, [scene], objectKey(word), {})).toMatchObject({ mode: 'find', meet: true })
    expect(buildPicture(content, [scene], objectKey(word), { [`w:${word}`]: state(1) })).toMatchObject({ mode: 'find', meet: false })
    expect(buildPicture(content, [scene], objectKey(word), { [`w:${word}`]: state(5) })).toMatchObject({ mode: 'choice', meet: false })
  })

  it('adds a few new things per visit to the ones already started', () => {
    const keys = sceneKeys(SCENES[0])
    expect(visitOrder(SCENES[0], {})).toEqual(keys.slice(0, NEW_PER_VISIT))
    expect(visitOrder(SCENES[0], { [keys[0]]: state(1), [keys[9]]: state(2) })).toEqual([...keys.slice(0, NEW_PER_VISIT + 1), keys[9]])
  })
})

describe('several pictures', () => {
  const shared = objectKey('το τραπέζι')
  it('review a shared thing once, in either picture', () => {
    expect(startedKeys(SCENES, { [shared]: state(1), [objectKey('η γάτα')]: state(1) }).sort()).toEqual([objectKey('η γάτα'), shared].sort())
    const seen = new Set([0, 0.99].map((x) => buildPicture(content, SCENES.slice(0, 2), shared, { [shared]: state(0, 0) }, () => x).scene.id))
    expect(seen.size).toBe(2)
  })
  it('never offer a name of something inside the frame', () => {
    const [kitchen, living] = SCENES
    const offered = (s: typeof kitchen, w: string) => new Set(Array.from({ length: 200 }, () => buildPicture(content, [s], objectKey(w), { [objectKey(w)]: state(1) }).options.map((o) => o.text)).flat())
    for (const w of ['το μαξιλάρι', 'η κιθάρα']) expect(offered(living, 'ο καναπές').has(w)).toBe(false)
    for (const w of ['το τραπέζι', 'ο σκύλος']) expect(offered(living, 'το χαλί').has(w)).toBe(false)
    expect(offered(kitchen, 'το τραπέζι').has('το πιάτο')).toBe(false)
    expect(offered(living, 'η κιθάρα').has('ο καναπές')).toBe(true)
  })
  it('stay in the picture that was opened', () => {
    for (const s of SCENES.filter((x) => sceneKeys(x).includes(shared))) expect(buildPicture(content, [s], shared, {}, () => 0.99).scene).toBe(s)
  })
})

describe('checking', () => {
  const q = { accepted: ['ο κάδος', 'ο σκουπιδοτενεκές'] }
  it('wants the article, forgives the accent and accepts other names', () => {
    expect(lacksArticle('κάδος')).toBe(true)
    expect(lacksArticle('ο')).toBe(true)
    expect(lacksArticle('ένας κάδος')).toBe(true)
    expect(lacksArticle('Ο κάδος')).toBe(false)
    expect(isPlural('Οι κάδοι')).toBe(true)
    expect(isPlural('ο κάδος')).toBe(false)
    expect(checkPicture(q, ' Ο  κάδος. ')).toBe('right')
    expect(checkPicture(q, 'ο σκουπιδοτενεκές')).toBe('right')
    expect(checkPicture(q, 'ο καδος')).toBe('almost')
    expect(checkPicture(q, 'η κάδος')).toBe('wrong')
  })
  it('explains a wrong article only when the noun is right', () => {
    expect(explainArticle(q, 'η κάδος')).toContain('мужской род: ο κάδος')
    expect(explainArticle(q, 'η καρέκλα')).toBeNull()
  })
  it('takes words that have only a plural', () => {
    const glasses = { accepted: ['τα γυαλιά'] }
    expect(lacksArticle('τα γυαλιά')).toBe(false)
    expect(checkPicture(glasses, 'τα γυαλια')).toBe('almost')
    expect(explainArticle(glasses, 'το γυαλιά')).toContain('множественное число: τα γυαλιά')
  })
})
