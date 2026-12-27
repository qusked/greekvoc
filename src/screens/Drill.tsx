import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Speak } from '../components/Sound'
import { CheckIcon, DayBar, Empty, KindBadge, Options, Panel } from '../components/Quiz'
import type { Option } from '../lib/content'
import { newSession, pickNext, recordAnswer, type PickKind, type Session } from '../lib/session'
import { dayNumber, type ItemState } from '../lib/srs'
import { answer, getProgress, setKnown } from '../lib/store'
import { readsAloud, speak, stop } from '../lib/speech'
import { hasLatin, type Mode, type Result } from '../lib/verbs'

/** What every trainer question has in common. */
export interface Question {
  key: string
  /** find: the answer is tapped in the `stage` */
  mode: Mode | 'find'
  /** no gap at all, or only the answer once it is given; by default a gap that gets filled */
  gap?: 'none' | 'after'
  /** when it happens, shown before the sentence */
  cue?: string
  /** text around the gap */
  before: string
  after: string
  answer: string
  options: Option[]
  tiles: string[]
  /** show the explanation first */
  meet: boolean
  /** not explained beforehand: when new, the explanation opens after the first answer */
  teach?: boolean
  /** second badge, such as the part of speech */
  tag?: string
  /** options one below the other even when they are short */
  wide?: boolean
  /** language of the options, when it is not Greek */
  optionsLang?: string
  /** what can be heard after the answer; by default the sentence, when it has a gap */
  say?: string
  /** it was heard already, so it is not read aloud again */
  heard?: boolean
}

const sayOf = (q: Question) => q.say ?? (q.gap === undefined ? q.before + q.answer + q.after : null)

export interface Outcome {
  result: Result
  given: string
  /** tapped option, in choice mode */
  picked: number | null
}

interface Card<Q> {
  q: Q
  kind: PickKind
  serial: number
}

/** Another way of choosing the next item; null ends the session. Has to stay the same function between renders. */
type Pick = (items: Readonly<Record<string, ItemState>>, session: Session) => { key: string; kind: PickKind } | null

type Build<Q> = (key: string, items: Readonly<Record<string, ItemState>>) => Q

/** Taps this soon after the screen changed belong to the previous screen (double taps). */
const TAP_GUARD_MS = 300

/** Drives a trainer session. New items come back a few cards later, one step harder. */
function useDrill<Q extends Question>(order: readonly string[], build: Build<Q>, choose?: Pick) {
  const session = useRef(newSession())
  /** items that come back although they were answered right the first time */
  const confirming = useRef(new Set<string>())
  const changed = useRef(0)
  const draw = useCallback(
    (serial: number): Card<Q> | null => {
      const { items } = getProgress()
      const pick = choose ? choose(items, session.current) : pickNext(order, items, dayNumber(), session.current)
      if (!pick) return null
      const q = build(pick.key, items)
      const kind = pick.kind === 'relearn' && confirming.current.has(pick.key) ? 'review' : pick.kind
      return { q, kind, serial }
    },
    [build, order, choose],
  )
  const [card, setCard] = useState<Card<Q> | null>(() => draw(0))
  const [met, setMet] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)

  const tooSoon = () => performance.now() - changed.current < TAP_GUARD_MS
  const touch = () => {
    changed.current = performance.now()
  }

  const advance = () => {
    touch()
    setCard((c) => draw((c?.serial ?? 0) + 1))
    setMet(false)
    setOutcome(null)
  }
  const next = () => {
    if (!tooSoon()) advance()
  }
  // A question that is no longer wanted, such as listening where sound is impossible, makes room for the next one.
  const dropped = card !== null && !order.includes(card.q.key)
  useLayoutEffect(() => {
    if (dropped) advance()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dropped])
  /** "I know this": the item must not come back in this session either. */
  const know = () => {
    if (!card || tooSoon()) return
    setKnown(card.q.key, true)
    session.current = { ...session.current, relearn: session.current.relearn.filter((r) => r.key !== card.q.key) }
    advance()
  }
  const meet = () => {
    if (tooSoon()) return
    touch()
    setMet(true)
  }

  const submit = (o: Outcome) => {
    if (!card || outcome || tooSoon()) return
    touch()
    const correct = o.result !== 'wrong'
    const isNew = card.kind === 'new'
    if (isNew && correct) confirming.current.add(card.q.key)
    else confirming.current.delete(card.q.key)
    answer(card.q.key, correct)
    // A first right answer proves little: ask again in this session, without moving the schedule.
    session.current = recordAnswer(session.current, card.q.key, correct && !isNew, isNew)
    navigator.vibrate?.(correct ? 12 : [30, 50, 30])
    setOutcome(o)
  }

  /** will be asked again in this session */
  const pending = session.current.relearn.map((r) => r.key)
  return { card, met, meet, outcome, submit, next, know, pending }
}

function TypeAnswer({ what, refuse, onSubmit }: { what: string; refuse?: (text: string) => string | null; onSubmit: (text: string) => void }) {
  const [text, setText] = useState('')
  const [hint, setHint] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) setHint(`${what}.`)
    else if (hasLatin(text)) setHint('Άλλαξε το πληκτρολόγιο σε ελληνικά.')
    else {
      const problem = refuse?.(text)
      if (problem) setHint(problem)
      else onSubmit(text)
    }
  }
  return (
    <form className="type-answer" onSubmit={submit}>
      <input
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setHint('')
        }}
        lang="el"
        placeholder={what}
        aria-label={what}
        aria-describedby="type-hint"
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="done"
      />
      <p id="type-hint" className="note" aria-live="polite">
        {hint}
      </p>
      <button className="btn primary" type="submit">
        Έλεγχος
      </button>
    </form>
  )
}

function TileAnswer({ tiles, what, glue, all, onSubmit }: { tiles: string[]; what: string; glue: string; all: boolean; onSubmit: (text: string) => void }) {
  const [used, setUsed] = useState<number[]>([])
  return (
    <div className="tile-answer">
      <div className="tile-row built" aria-label="Η απάντησή σου">
        {used.length === 0 && <span className="note">{what}</span>}
        {used.map((i) => (
          <button key={i} className="tile on" lang="el" aria-label={`Βγάλε ${tiles[i]}`} onClick={() => setUsed(used.filter((x) => x !== i))}>
            {tiles[i]}
          </button>
        ))}
      </div>
      <div className="tile-row">
        {tiles.map((t, i) => (
          <button key={i} className="tile" lang="el" disabled={used.includes(i)} onClick={() => setUsed([...used, i])}>
            {t}
          </button>
        ))}
      </div>
      <button className="btn primary" disabled={used.length < (all ? tiles.length : 2)} onClick={() => onSubmit(used.map((i) => tiles[i]).join(glue))}>
        Έλεγχος
      </button>
    </div>
  )
}

interface Ask<Q> {
  /** wording of the answer fields */
  type: string
  tiles: string
  /** what goes between tiles (whole words: every tile has to be used) */
  glue: string
  /** hint for an incomplete answer, which then does not count */
  refuse?: (text: string, q: Q) => string | null
}

/** What a trainer brings along: how its questions are made, shown, checked and explained. */
export interface Spec<Q> {
  /** has to stay the same function between renders */
  build: Build<Q>
  check: (q: Q, given: string) => Result
  ask: Ask<Q>
  /** shown once, before the first question of its kind */
  intro: (q: Q) => ReactNode
  /** between the badge and the sentence */
  head: (q: Q, outcome: Outcome | null) => ReactNode
  /** below the question; in find mode it takes the answer */
  stage?: (q: Q, outcome: Outcome | null, answer: (result: Result, given: string) => void) => ReactNode
  explain: (q: Q, outcome: Outcome) => ReactNode
}

interface Props<Q> extends Omit<Spec<Q>, 'ask'> {
  order: readonly string[]
  title: string
  onBack: () => void
  ask: Ask<Q> | ((q: Q) => Ask<Q>)
  pick?: Pick
  /** called when `pick` finds nothing more */
  onEnd?: () => void
  /** instead of the bar for the daily goal; gets the keys that will be asked again */
  bar?: (pending: readonly string[]) => ReactNode
}

export default function Drill<Q extends Question>({ order, title, onBack, build, check, ask: asks, intro, head, stage, explain, pick, onEnd, bar: drawBar }: Props<Q>) {
  const { card, met, meet, outcome, submit, next, know, pending } = useDrill(order, build, pick)
  const bar = drawBar ? drawBar(pending) : <DayBar />
  const [revealed, setRevealed] = useState(false)
  const nextButton = useRef<HTMLButtonElement>(null)
  const quiz = useRef<HTMLElement>(null)

  /** Focus has to move inside the tap itself: only then does the iPhone keyboard open for the next typed answer. */
  const go = (step: () => void) => {
    flushSync(step)
    if (quiz.current) quiz.current.scrollTop = 0
    const target = quiz.current?.querySelector<HTMLElement>('.type-answer input') ?? quiz.current?.querySelector<HTMLElement>('.listen-main') ?? quiz.current?.querySelector<HTMLElement>('.prompt')
    target?.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (!outcome) return setRevealed(false)
    nextButton.current?.focus({ preventScroll: true })
    // In a picture the right object must not hide behind the buttons that have just appeared.
    const frame = quiz.current?.querySelector('.frame.ok')
    const buttons = nextButton.current?.closest('.actions')
    if (!frame || !buttons) return
    const by = frame.getBoundingClientRect().bottom - buttons.getBoundingClientRect().top + 8
    if (by > 0) quiz.current?.scrollBy({ top: by, behavior: 'smooth' })
  }, [outcome])

  // Before the browser draws, so that it still belongs to the tap that gave the answer.
  useLayoutEffect(() => {
    const text = outcome && card && !card.q.heard && readsAloud() ? sayOf(card.q) : null
    if (text) speak(text)
    // Only once per answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outcome])
  // What is still being said belongs to the card that is left.
  const serialNow = card?.serial
  useLayoutEffect(() => stop, [serialNow])

  const ended = card === null
  useLayoutEffect(() => {
    if (ended) onEnd?.()
    // Only when the session ends, not when the parent is drawn again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ended])

  const header = (
    <header className="trainer-head">
      <button className="back" onClick={onBack} aria-label="Πίσω">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
          <path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <h1>{title}</h1>
    </header>
  )

  if (!card) {
    return (
      <section className="quiz">
        {header}
        <Empty>Δεν υπάρχουν ασκήσεις εδώ.</Empty>
      </section>
    )
  }

  const { q, kind, serial } = card
  const say = sayOf(q)
  const ask = typeof asks === 'function' ? asks(q) : asks
  if (q.meet && !met) {
    return (
      <section className="quiz" key={serial} ref={quiz}>
        {header}
        {bar}
        <div className="quiz-body">{intro(q)}</div>
        <div className="actions show">
          <button className="btn primary" onClick={() => go(meet)}>
            Πάμε!
          </button>
        </div>
      </section>
    )
  }

  const correct = outcome !== null && outcome.result !== 'wrong'
  // A picture stays in view after a tap: the verdict moves next to the buttons and the explanation opens on request.
  const find = q.mode === 'find'
  const opened = revealed !== (!!q.teach && kind === 'new')
  const shown = outcome !== null && ((!correct && !find) || opened)
  const give = (given: string) => submit({ result: check(q, given), given, picked: null })

  const verdict = outcome && (
    <div className={`verdict show ${correct ? 'ok' : 'bad'}`} role="status">
      {outcome.result === 'right' ? 'Σωστά!' : outcome.result === 'almost' ? 'Σχεδόν! Πρόσεξε τον τόνο.' : 'Λάθος'}
      {find && !correct && (
        <span className="tapped">
          Πάτησες: <b lang="el">{outcome.given}</b>
        </span>
      )}
    </div>
  )

  return (
    <section className="quiz" ref={quiz}>
      {header}
      {bar}
      <div className={`quiz-body${q.mode === 'type' && !outcome ? ' compact' : ''}`} key={serial}>
        <KindBadge kind={kind} extra={q.tag} />
        {head(q, outcome)}
        <p className="prompt" lang="el" tabIndex={-1}>
          {q.cue && <span className="cue">{q.cue[0].toLocaleUpperCase('el') + q.cue.slice(1)}:</span>}
          {q.before}
          {q.gap === 'none' ? null : outcome && q.heard && q.gap ? q.answer : outcome ? <mark className={`gap filled ${correct ? 'ok' : 'bad'}`}>{q.answer}</mark> : q.gap !== 'after' && <span className="gap" aria-label="κενό" />}
          {q.after}
          {outcome && say && !q.heard && <Speak text={say} small />}
        </p>
        {!find && verdict}
        {stage?.(q, outcome, (result, given) => submit({ result, given, picked: null }))}
        {outcome && !find && outcome.picked === null && outcome.result !== 'right' && (
          <p className="yours">
            Η απάντησή σου: <b lang="el">{outcome.given.trim()}</b>
          </p>
        )}
        {shown && <Panel>{explain(q, outcome)}</Panel>}
      </div>
      <div className="quiz-foot" key={`foot-${serial}`}>
        {q.mode === 'choice' && (
          <Options
            grid={!q.wide && q.options.every((o) => o.text.length <= 12)}
            options={q.options}
            lang={q.optionsLang}
            picked={outcome?.picked ?? null}
            onPick={(i) => submit({ result: q.options[i].correct ? 'right' : 'wrong', given: q.options[i].text, picked: i })}
          />
        )}
        {q.mode === 'tiles' && !outcome && <TileAnswer tiles={q.tiles} what={ask.tiles} glue={ask.glue} all={ask.glue !== ''} onSubmit={give} />}
        {q.mode === 'type' && !outcome && <TypeAnswer what={ask.type} refuse={(text) => ask.refuse?.(text, q) ?? null} onSubmit={give} />}
      </div>
      {!outcome && q.mode === 'choice' && <div className="actions" aria-hidden />}
      {outcome && (
        <div className="actions show">
          {find && verdict}
          {(correct || find) && (
            <div className="actions-row">
              <button className="btn ghost" aria-pressed={opened} onClick={() => setRevealed(!revealed)}>
                Εξήγηση
              </button>
              {correct && (
                <button className="btn ghost" onClick={() => go(know)}>
                  <CheckIcon /> Το ξέρω
                </button>
              )}
            </div>
          )}
          <button className="btn primary" ref={nextButton} onClick={() => go(next)}>
            Συνέχεια
          </button>
        </div>
      )}
    </section>
  )
}
