import { useCallback, useMemo, useState } from 'react'
import { Alone, Name, Picture, type Mark } from '../components/Picture'
import { Speak } from '../components/Sound'
import type { Content, Word } from '../lib/content'
import { buildPicture, checkPicture, cropAround, explainArticle, isPlural, lacksArticle, russianOf, type PictureQuestion, type Scene, type SceneObject } from '../lib/scenes'
import type { ItemState } from '../lib/srs'
import Drill, { type Spec } from './Drill'

const ASK = {
  type: 'άρθρο + λέξη',
  tiles: '',
  glue: '',
  refuse: (text: string, q: PictureQuestion) =>
    // Glasses and hair have no singular here: their article is not given away, but it is not refused either.
    isPlural(text) && !isPlural(q.answer) ? 'Γράψε τη λέξη στον ενικό: ο, η ή το.' : lacksArticle(text) ? 'Γράψε και το άρθρο μαζί με τη λέξη.' : null,
}

/** The object in a sentence that fits the picture. */
function Example({ word, object }: { word: Word; object: SceneObject }) {
  const p = word.phrases[object.phrase ?? 0] ?? word.phrases[0]
  const [el, ru] = object.example ?? [p.el.replace('___', `*${p.answer}*`), p.ru]
  const [before, answer, after] = el.split('*')
  return (
    <ul className="phrases">
      <li>
        <span lang="el">
          {before}
          <b>{answer}</b>
          {after} <Speak text={before + answer + after} small />
        </span>
        <small lang="ru">{ru}</small>
      </li>
    </ul>
  )
}

/** Free look around: names on tap, Russian on request. Nothing here counts as an answer. */
export function Explore({ content, scene }: { content: Content; scene: Scene }) {
  const [object, setObject] = useState<SceneObject | null>(null)
  const [russian, setRussian] = useState(false)
  const marks: Partial<Record<string, Mark>> = object ? { [object.word]: 'on' } : {}
  return (
    <>
      <Picture
        scene={scene}
        marks={marks}
        label={(o) => o.word}
        onTap={(o) => {
          setRussian(o === object ? !russian : false)
          setObject(o)
        }}
      />
      <div className="card object-card" aria-live="polite">
        {object ? (
          <Name word={object.word}>
            <button className="btn ghost" onClick={() => setRussian(!russian)} aria-expanded={russian} lang={russian ? 'ru' : 'el'}>
              {russian ? russianOf(content, object) : 'Μετάφραση'}
            </button>
          </Name>
        ) : (
          <p className="note" lang="ru">
            Нажми на любой предмет. Здесь можно просто смотреть, это не проверка.
          </p>
        )}
      </div>
    </>
  )
}

const nameIn = (content: Content, scene: Scene, el: string) => {
  const o = scene.objects.find((x) => x.word === el)
  return o ? russianOf(content, o) : content.wordByKey.get(`w:${el}`)?.ru
}

/** `scenes`: where the questions are asked; has to stay the same array. */
export function usePictureSpec(content: Content, scenes: readonly Scene[]): Spec<PictureQuestion> {
  const build = useCallback((key: string, items: Readonly<Record<string, ItemState>>) => {
    const q = buildPicture(content, scenes, key, items)
    return { ...q, say: q.object.word }
  }, [content, scenes])
  return useMemo(
    () => ({
      build,
      check: checkPicture,
      ask: ASK,
      intro: (q) => (
        <>
          <div className="badges">
            <span className="badge badge-new">Νέα λέξη</span>
          </div>
          {q.object.needsRoom ? <Picture scene={q.scene} view={cropAround(q.scene, q.object.box)} marks={{ [q.object.word]: 'on' }} /> : <Alone object={q.object} />}
          <Name word={q.object.word} />
          <p className="meaning" lang="ru">
            {russianOf(content, q.object)}
          </p>
        </>
      ),
      head: (q) => {
        if (q.mode === 'find') return null
        if (q.mode === 'type' && !q.object.needsRoom) return <Alone object={q.object} />
        return <Picture scene={q.scene} view={cropAround(q.scene, q.object.box)} marks={{ [q.object.word]: 'on' }} />
      },
      stage: (q, outcome, answer) => {
        if (q.mode !== 'find') return null
        const marks: Partial<Record<string, Mark>> = outcome ? { [outcome.given]: 'bad', [q.object.word]: 'ok' } : {}
        return <Picture scene={q.scene} marks={marks} label={(o) => russianOf(content, o)} onTap={(o) => answer(o === q.object ? 'right' : 'wrong', o.word)} />
      },
      explain: (q, outcome) => {
        const article = q.mode === 'type' && outcome.result === 'wrong' ? explainArticle(q, outcome.given) : null
        const other = !article && outcome.result === 'wrong' ? nameIn(content, q.scene, outcome.given.trim()) : null
        return (
          <>
            {article && <p className="what">{article}</p>}
            {other && (
              <p className="note">
                <span lang="el">{outcome.given}</span>: {other}
              </p>
            )}
            <Name word={q.object.word} />
            <p lang="ru">{russianOf(content, q.object)}</p>
            <Example word={q.word} object={q.object} />
          </>
        )
      },
    }),
    [build, content],
  )
}

export default function Pictures({ content, scenes, order, title, onBack }: { content: Content; scenes: readonly Scene[]; order: readonly string[]; title: string; onBack: () => void }) {
  return <Drill {...usePictureSpec(content, scenes)} order={order} title={title} onBack={onBack} />
}
