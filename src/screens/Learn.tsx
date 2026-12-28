import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Content } from '../lib/content'
import { dayNumber, isDue, statusOf, type ItemState } from '../lib/srs'
import { getProgress, seed, useProgress } from '../lib/store'
import { aspectKeys, contrastKeys, endingKeys, FAMILIES, familyKeys, mixedOrder, seedItems, stemKeys, type Family } from '../lib/verbs'
import { groupKeys, PRONOUN_GROUPS, PRONOUN_RULES, PRONOUN_TABLE, pronounKeys } from '../lib/pronouns'
import { listenOrder, MIN_LISTEN } from '../lib/listening'
import { useCanSpeak } from '../lib/speech'
import { Picture } from '../components/Picture'
import { NEW_PER_VISIT, sceneKeys, startedKeys, visitOrder, type Scene } from '../lib/scenes'
import { SCENES } from '../scenes'
import Listening from './Listening'
import Pictures, { Explore } from './Pictures'
import Pronouns, { PairLines } from './Pronouns'
import Trainer, { Phrases, Trio } from './Trainer'

type Trained = 'verbs' | 'pronouns' | 'listening'
type View = { at: 'home' } | { at: 'families' } | { at: 'family'; family: Family } | { at: 'pronouns' } | { at: 'scene'; scene: Scene } | { at: 'practise'; scenes: readonly Scene[]; title: string; order: string[]; back: View } | { at: 'train'; of: Trained; id: string; title: string; order: string[]; back: View }

const HOME: View = { at: 'home' }

function counts(keys: readonly string[], items: Record<string, ItemState>, today: number) {
  let known = 0
  let due = 0
  for (const k of keys) {
    if (statusOf(items[k]) === 'known') known++
    if (isDue(items[k], today)) due++
  }
  return { known, due, total: keys.length }
}

/** Drawn once: the pictures are large and the page is redrawn after every answer. */
const Thumbnail = memo(Picture)

function Bar({ known, total }: { known: number; total: number }) {
  return (
    <span className="mini-bar" aria-hidden>
      <i style={{ width: `${total ? (known / total) * 100 : 0}%` }} />
    </span>
  )
}

export default function Learn({ content }: { content: Content }) {
  const { items } = useProgress()
  const canSpeak = useCanSpeak()
  const today = dayNumber()
  const [view, setView] = useState<View>(HOME)
  const decks = useMemo(() => ({ mixed: mixedOrder(content), aspect: aspectKeys(content), contrast: contrastKeys(content), endings: endingKeys(), pronouns: pronounKeys(content) }), [content])

  // The scrolling container stays while the pages inside it change: open each page at its top, the home page and the list where they were left.
  const home = useRef<HTMLElement>(null)
  const scroller = useRef<Element | null>(null)
  const listTop = useRef(0)
  const homeTop = useRef(0)
  useLayoutEffect(() => {
    scroller.current ??= home.current?.closest('.scroll') ?? null
    if (scroller.current) scroller.current.scrollTop = view.at === 'families' ? listTop.current : view.at === 'home' ? homeTop.current : 0
  }, [view])

  // Levels from the old verb drill carry over, once per verb; also after a restore or when the online copy arrives.
  useEffect(() => {
    const p = getProgress()
    seed(seedItems(content, p.items, p.gone, dayNumber()))
  }, [content, items])

  if (view.at === 'train') {
    const Screen = { verbs: Trainer, pronouns: Pronouns, listening: Listening }[view.of]
    return <Screen key={view.id} content={content} order={view.order} title={view.title} onBack={() => setView(view.back)} />
  }

  /** The five new things of a visit are chosen when it starts and stay the same until it ends. */
  const practise = (scene: Scene, back: View) => () => setView({ at: 'practise', scenes: [scene], title: scene.title, order: visitOrder(scene, getProgress().items), back })

  if (view.at === 'practise') {
    return <Pictures content={content} scenes={view.scenes} order={view.order} title={view.title} onBack={() => setView(view.back)} />
  }

  if (view.at === 'scene') {
    const { scene } = view
    const c = counts(sceneKeys(scene), items, today)
    return (
      <section className="page learn">
        <Head title={scene.title} onBack={() => setView(HOME)} />
        <Explore content={content} scene={scene} />
        <button className="btn primary" onClick={practise(scene, view)}>
          Εξάσκηση{c.due > 0 && <small className="due">{c.due} για επανάληψη</small>}
        </button>
        <p className="note" lang="ru">
          Называю по памяти: {c.known} из {c.total}
        </p>
      </section>
    )
  }

  if (view.at === 'pronouns') {
    return (
      <section className="page learn">
        <Head title="Αντωνυμίες" onBack={() => setView(HOME)} />
        <div className="card">
          <h2 lang="ru">Какое слово выбрать?</h2>
          <table className="conj pron-table">
            <thead lang="ru">
              <tr>
                <th scope="col">кто?</th>
                <th scope="col">кого?</th>
                <th scope="col">кому? чей?</th>
                <th scope="col">для кого?</th>
              </tr>
            </thead>
            <tbody lang="el">
              {PRONOUN_TABLE.map(([who, ...rest]) => (
                <tr key={who}>
                  <th scope="row">{who}</th>
                  {rest.map((f, i) => (
                    <td key={i}>{f}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {PRONOUN_GROUPS.map((g) => {
          const order = groupKeys(content, g)
          const c = counts(order, items, today)
          return (
            <div key={g.id} className="card">
              <h2 lang="el">{g.title}</h2>
              <p className="note" lang="ru">
                {g.about} · {c.known}/{c.total}
              </p>
              {g.skills.map((s) => (
                <details key={s} className="verb-row pron-rule">
                  <summary>
                    <b lang="el">{PRONOUN_RULES[s].title}</b>
                  </summary>
                  <p className="rule" lang="ru">
                    {PRONOUN_RULES[s].rule}
                  </p>
                  <PairLines skill={s} />
                </details>
              ))}
              <button className="btn primary" onClick={() => setView({ at: 'train', of: 'pronouns', id: g.id, title: g.title, order, back: view })}>
                Εξάσκηση
              </button>
            </div>
          )
        })}
      </section>
    )
  }

  if (view.at === 'families') {
    return (
      <section className="page learn">
        <Head title="Οικογένειες" onBack={() => setView(HOME)} />
        <p className="note" lang="ru">
          Глаголы, которые меняются одинаково. Выучи один, и остальные станут понятнее.
        </p>
        <ul className="family-list">
          {FAMILIES.map((f) => {
            const c = counts(familyKeys(content, f), items, today)
            return (
              <li key={f.id}>
                <button
                  onClick={() => {
                    listTop.current = scroller.current?.scrollTop ?? 0
                    setView({ at: 'family', family: f })
                  }}
                >
                  <b lang="el">{f.title}</b>
                  <span lang="el">{f.lemmas.slice(0, 3).join(', ')}</span>
                  <small>
                    {c.known}/{c.total}
                  </small>
                  <Bar {...c} />
                </button>
              </li>
            )
          })}
        </ul>
      </section>
    )
  }

  if (view.at === 'family') {
    const f = view.family
    const lemmas = f.lemmas.filter((l) => content.verbByLemma.has(l))
    return (
      <section className="page learn">
        <Head title={f.title} onBack={() => setView({ at: 'families' })} />
        <p className="rule" lang="ru">
          {f.hint}
        </p>
        <button className="btn primary" onClick={() => setView({ at: 'train', of: 'verbs', id: f.id, title: f.title, order: familyKeys(content, f), back: view })}>
          Εξάσκηση
        </button>
        {lemmas.map((l) => {
          const v = content.verbByLemma.get(l)!
          const st = stemKeys(l).map((k) => statusOf(items[k]))
          const status = st.every((s) => s === 'known') ? 'known' : st.every((s) => s === 'new') ? 'new' : 'learning'
          return (
            <details key={l} className="card verb-row">
              <summary>
                <i className={`s-${status}`} aria-hidden />
                <b lang="el">{l}</b>
                <span lang="ru">{v.ru}</span>
              </summary>
              <Trio verb={v} />
              <Phrases verb={v} />
            </details>
          )
        })}
      </section>
    )
  }

  const mixed = counts(decks.mixed, items, today)
  const aspect = counts(decks.aspect, items, today)
  const contrast = counts(decks.contrast, items, today)
  const endings = counts(decks.endings, items, today)
  const pronouns = counts(decks.pronouns, items, today)
  const heard = listenOrder(content, items)
  const listening = counts(heard, items, today)
  const pictures = startedKeys(SCENES, items)
  const picturesDue = counts(pictures, items, today).due
  const train = (id: string, title: string, order: string[], of: Trained = 'verbs') => () => setView({ at: 'train', of, id, title, order, back: HOME })
  return (
    <section className="page learn" ref={home} onClickCapture={() => (homeTop.current = scroller.current?.scrollTop ?? 0)}>
      <h1>Μαθαίνω</h1>
      <div className="card">
        <h2>Ρήματα</h2>
        <p className="note" lang="ru">
          Всё вместе: новые глаголы, повторение, окончания и «один раз или часто».
        </p>
        <button className="btn primary" onClick={train('mixed', 'Ρήματα', decks.mixed)}>
          Ξεκίνα{mixed.due > 0 && <small className="due">{mixed.due} για επανάληψη</small>}
        </button>
        <div className="modes">
          <button
            onClick={() => {
              listTop.current = 0
              setView({ at: 'families' })
            }}
          >
            <b>Οικογένειες</b>
            <small lang="ru">все глаголы по группам</small>
          </button>
          <button onClick={train('aspect', 'Μία φορά ή συχνά;', decks.aspect)}>
            <b>Μία φορά ή συχνά;</b>
            <small lang="ru">предложения: έγραψα или έγραφα</small>
            <Bar {...aspect} />
          </button>
          <button onClick={train('contrast', 'Μία φορά, συχνά, ακόμα', contrastKeys(content, items))}>
            <b>Μία φορά, συχνά, ακόμα</b>
            <small lang="ru">один раз, часто или ещё в процессе: каждый глагол во всех формах</small>
            <Bar {...contrast} />
          </button>
          <button onClick={train('endings', 'Καταλήξεις', decks.endings)}>
            <b>Καταλήξεις</b>
            <small lang="ru">окончания по лицам</small>
            <Bar {...endings} />
          </button>
        </div>
      </div>
      <div className="card">
        <h2>Αντωνυμίες</h2>
        <p className="note" lang="ru">
          Με или μου, мой и свой, себя, и куда это слово поставить.
        </p>
        <button className="btn primary" onClick={train('pronouns', 'Αντωνυμίες', decks.pronouns, 'pronouns')}>
          Ξεκίνα{pronouns.due > 0 && <small className="due">{pronouns.due} για επανάληψη</small>}
        </button>
        <div className="modes">
          <button onClick={() => setView({ at: 'pronouns' })}>
            <b>Κανόνες και ομάδες</b>
            <small lang="ru">таблица, правила, отдельные темы</small>
            <Bar {...pronouns} />
          </button>
        </div>
      </div>
      <div className="card">
        <h2>Ακούω</h2>
        <p className="note" lang="ru">
          {!canSpeak
            ? 'На этом устройстве нет греческого голоса, поэтому слушать здесь нельзя.'
            : heard.length < MIN_LISTEN
              ? 'Здесь ты услышишь слова, которые уже видел. Сначала начни несколько слов во вкладке «Εξάσκηση».'
              : 'Знакомые слова на слух: пойми фразу, собери её, потом напиши слово. Без интернета, голосом телефона.'}
        </p>
        {canSpeak && heard.length >= MIN_LISTEN && (
          <button className="btn primary" onClick={train('listening', 'Ακούω', heard, 'listening')}>
            Ξεκίνα{listening.due > 0 && <small className="due">{listening.due} για επανάληψη</small>}
          </button>
        )}
      </div>
      <div className="card">
        <h2>Θέματα με εικόνες</h2>
        <p className="note" lang="ru">
          Найди предмет, выбери название, потом напиши сам. По пять новых слов за раз.
        </p>
        {/* With only a few things started the same ones would come round and round: those are reviewed in their picture. */}
        {picturesDue > 0 && pictures.length > NEW_PER_VISIT && (
          <button className="btn primary" onClick={() => setView({ at: 'practise', scenes: SCENES, title: 'Επανάληψη', order: pictures, back: HOME })}>
            Επανάληψη<small className="due">{picturesDue}</small>
          </button>
        )}
        <ul className="gallery">
          {SCENES.map((scene) => {
            const c = counts(sceneKeys(scene), items, today)
            return (
              <li key={scene.id}>
                <button onClick={() => setView({ at: 'scene', scene })}>
                  <span aria-hidden>
                    <Thumbnail scene={scene} />
                  </span>
                  <b lang="el">{scene.title}</b>
                  <small>
                    <span lang="ru">{scene.about}</span> {c.known}/{c.total}
                  </small>
                  <Bar {...c} />
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function Head({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className="trainer-head">
      <button className="back" onClick={onBack} aria-label="Πίσω">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
          <path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <h1 lang="el">{title}</h1>
    </header>
  )
}
