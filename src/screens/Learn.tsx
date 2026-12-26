import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Content } from '../lib/content'
import { dayNumber, isDue, statusOf, type ItemState } from '../lib/srs'
import { getProgress, seed, useProgress } from '../lib/store'
import { aspectKeys, endingKeys, FAMILIES, familyKeys, mixedOrder, seedItems, stemKeys, type Family } from '../lib/verbs'
import Trainer, { Phrases, Trio } from './Trainer'

type View = { at: 'home' } | { at: 'families' } | { at: 'family'; family: Family } | { at: 'train'; id: string; title: string; order: string[]; back: View }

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

function Bar({ known, total }: { known: number; total: number }) {
  return (
    <span className="mini-bar" aria-hidden>
      <i style={{ width: `${total ? (known / total) * 100 : 0}%` }} />
    </span>
  )
}

export default function Learn({ content }: { content: Content }) {
  const { items } = useProgress()
  const today = dayNumber()
  const [view, setView] = useState<View>(HOME)
  const decks = useMemo(() => ({ mixed: mixedOrder(content), aspect: aspectKeys(content), endings: endingKeys() }), [content])

  // The scrolling container stays while the pages inside it change: open each page at its top, the list where it was left.
  const home = useRef<HTMLElement>(null)
  const scroller = useRef<Element | null>(null)
  const listTop = useRef(0)
  useLayoutEffect(() => {
    scroller.current ??= home.current?.closest('.scroll') ?? null
    if (scroller.current) scroller.current.scrollTop = view.at === 'families' ? listTop.current : 0
  }, [view])

  // Levels from the old verb drill carry over, once per verb; also after a restore or when the online copy arrives.
  useEffect(() => {
    const p = getProgress()
    seed(seedItems(content, p.items, p.gone, dayNumber()))
  }, [content, items])

  if (view.at === 'train') return <Trainer key={view.id} content={content} order={view.order} title={view.title} onBack={() => setView(view.back)} />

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
        <button className="btn primary" onClick={() => setView({ at: 'train', id: f.id, title: f.title, order: familyKeys(content, f), back: view })}>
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
  const endings = counts(decks.endings, items, today)
  const train = (id: string, title: string, order: string[]) => () => setView({ at: 'train', id, title, order, back: HOME })
  return (
    <section className="page learn" ref={home}>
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
            <small lang="ru">έγραψα или έγραφα</small>
            <Bar {...aspect} />
          </button>
          <button onClick={train('endings', 'Καταλήξεις', decks.endings)}>
            <b>Καταλήξεις</b>
            <small lang="ru">окончания по лицам</small>
            <Bar {...endings} />
          </button>
        </div>
      </div>
      <div className="card soon">
        <h2>Σύντομα</h2>
        <p>
          <b>Αντωνυμίες</b> <span lang="ru">με или μου, свой, себя</span>
        </p>
        <p>
          <b>Θέματα με εικόνες</b> <span lang="ru">кухня, дом, город</span>
        </p>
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
