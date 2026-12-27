import { useCallback, useEffect, useMemo, useState } from 'react'
import { FlameIcon } from '../components/Quiz'
import type { Content } from '../lib/content'
import type { Session } from '../lib/session'
import { dayNumber, type ItemState } from '../lib/srs'
import { streak, useProgress } from '../lib/store'
import { AREAS, areaKeys, areaOf, asOf, dueKeys, isOpen, makePlan, openKeys, pickPlanned, planned, readPlan, savePlan, type Area, type Plan } from '../lib/today'
import { SCENES } from '../scenes'
import Drill, { type Question, type Spec } from './Drill'
import { usePictureSpec } from './Pictures'
import { usePronounSpec } from './Pronouns'
import { useVerbSpec } from './Trainer'
import { useWordSpec } from './words-spec'

const AREA_TITLE: Record<Area, string> = { words: 'Λέξεις', verbs: 'Ρήματα', pronouns: 'Αντωνυμίες', pictures: 'Εικόνες' }
/** A further round on the same day is short. */
const MORE = 20

/** Today, also when the app was left open overnight. */
function useDay(): number {
  const [day, setDay] = useState(dayNumber)
  useEffect(() => {
    const look = () => setDay(dayNumber())
    document.addEventListener('visibilitychange', look)
    window.addEventListener('focus', look)
    const timer = setInterval(look, 60_000)
    return () => {
      document.removeEventListener('visibilitychange', look)
      window.removeEventListener('focus', look)
      clearInterval(timer)
    }
  }, [])
  return day
}

/** How much of today's list is done, not how many answers were given. */
function PlanBar({ plan, pending = [] }: { plan: Plan; /** asked again before they count */ pending?: readonly string[] }) {
  const { items } = useProgress()
  const all = planned(plan, items)
  const total = all.length
  const done = all.filter((k) => !pending.includes(k) && !isOpen(asOf(plan, dayNumber()), k, items)).length
  return (
    <div className="daybar">
      <div className="daybar-track" role="progressbar" aria-label="Σήμερα" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
        <div className={`daybar-fill${done === total ? ' done' : ''}`} style={{ width: `${total ? (done / total) * 100 : 100}%` }} />
      </div>
      <span className="daybar-count">
        {done}
        <small> / {total}</small>
      </span>
    </div>
  )
}

function Session({ content, plan, onBack }: { content: Content; plan: Plan; onBack: () => void }) {
  const words = useWordSpec(content)
  const verbs = useVerbSpec(content)
  const pronouns = usePronounSpec(content)
  const pictures = usePictureSpec(content, SCENES)
  // Every question goes back to the trainer that made it, so the general type is safe here.
  const specs = useMemo(() => ({ words, verbs, pronouns, pictures }) as unknown as Record<Area, Spec<Question>>, [words, verbs, pronouns, pictures])
  const of = (q: Question) => specs[areaOf(q.key)]
  const build = useCallback((key: string, items: Readonly<Record<string, ItemState>>) => specs[areaOf(key)].build(key, items), [specs])
  const pick = useCallback((items: Readonly<Record<string, ItemState>>, session: Session) => pickPlanned(asOf(plan, dayNumber()), items, session), [plan])
  return (
    <Drill
      order={plan.keys}
      pick={pick}
      onEnd={onBack}
      bar={(pending) => <PlanBar plan={plan} pending={pending} />}
      title="Σήμερα"
      onBack={onBack}
      build={build}
      check={(q, given) => of(q).check(q, given)}
      ask={(q) => of(q).ask}
      intro={(q) => of(q).intro(q)}
      head={(q) => of(q).head(q)}
      stage={(q, outcome, answer) => of(q).stage?.(q, outcome, answer) ?? null}
      explain={(q, outcome) => of(q).explain(q, outcome)}
    />
  )
}

export default function Today({ content }: { content: Content }) {
  const p = useProgress()
  const { items } = p
  const day = useDay()
  const all = useMemo(() => areaKeys(content, SCENES), [content])
  const known = useMemo(() => new Set(AREAS.flatMap((a) => all[a])), [all])
  const [stored, setStored] = useState<Plan | null>(() => readPlan(day, known))
  const [running, setRunning] = useState(false)

  // Until it is started the list follows the progress, which may still arrive from the online copy.
  const current = stored?.epoch === p.epoch ? stored : null
  const started = current?.day === day ? current : null
  const plan = useMemo(() => started ?? makePlan(all, SCENES, items, day, p.settings.goal, p.epoch), [started, all, items, day, p.settings.goal, p.epoch])

  const start = (next: Plan) => {
    savePlan(next)
    setStored(next)
    setRunning(true)
  }

  // A session that runs past midnight is finished with the list it began with.
  if (running && current) return <Session key={`${current.day}:${current.keys.join()}`} content={content} plan={current} onBack={() => setRunning(false)} />

  const open = openKeys(plan, items)
  const begun = started !== null && open.length < planned(plan, items).length
  const due = dueKeys(all, items, day)
  const inPlan = new Set(open)
  const later = AREAS.reduce((n, a) => n + due[a].filter((k) => !inPlan.has(k)).length, 0)
  const isNew = (k: string) => !items[k]
  const row = (a: Area) => open.filter((k) => areaOf(k) === a && !isNew(k)).length
  const fresh = open.filter(isNew).length

  if (!open.length) {
    const more = makePlan(all, SCENES, items, day, MORE, p.epoch)
    return (
      <section className="page today">
        <h1>Σήμερα</h1>
        <div className="card today-done">
          <svg viewBox="0 0 64 64" width="72" height="72" aria-hidden>
            <circle cx="32" cy="32" r="30" fill="var(--success-soft)" />
            <path d="m19 33 9 9 18-19" fill="none" stroke="var(--success)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="big">Έτοιμο για σήμερα!</p>
          <p className="streak">
            <FlameIcon /> Σερί ημερών: {streak(p, day)}
          </p>
          <p className="note" lang="ru">
            {later > 0 ? `На завтра осталось повторить: ${later}. Можно сделать часть сейчас.` : 'Всё повторено. Завтра будет новый список.'}
          </p>
          {more.keys.length > 0 && (
            <button className="btn ghost" onClick={() => start(more)}>
              Λίγο ακόμα
            </button>
          )}
        </div>
      </section>
    )
  }

  return (
    <section className="page today">
      <h1>Σήμερα</h1>
      <div className="card">
        <p className="big">
          {open.length}
          <small> {begun ? 'ακόμα για σήμερα' : 'για σήμερα'}</small>
        </p>
        {begun && <PlanBar plan={plan} />}
        <ul className="today-list">
          {AREAS.map(
            (a) =>
              row(a) > 0 && (
                <li key={a}>
                  {AREA_TITLE[a]} <b>{row(a)}</b>
                </li>
              ),
          )}
          {fresh > 0 && (
            <li>
              Νέα <b>{fresh}</b>
            </li>
          )}
        </ul>
        <button className="btn primary" onClick={() => start(plan)}>
          {begun ? 'Συνέχεια' : 'Ξεκίνα'}
        </button>
        <p className="note" lang="ru">
          {later > 0
            ? `Сначала самое важное. На завтра останется повторить: ${later}.${plan.fresh.length ? '' : ' Новое добавится, когда повторений станет меньше.'}`
            : 'Слова, глаголы, местоимения и картинки вперемешку. Можно прерваться и продолжить позже.'}
        </p>
      </div>
      <p className="streak">
        <FlameIcon /> Σερί ημερών: {streak(p, day)}
      </p>
    </section>
  )
}
