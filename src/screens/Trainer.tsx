import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { DayBar, Empty, KindBadge, Options, Panel, CheckIcon } from '../components/Quiz'
import { PERSONS, type Content, type Verb } from '../lib/content'
import { newSession, pickNext, recordAnswer, type PickKind } from '../lib/session'
import { dayNumber } from '../lib/srs'
import { answer, getProgress, setKnown } from '../lib/store'
import { ASPECT_RULES, buildQuestion, check, diagnose, hasLatin, markChange, sideField, split, type Result, type VerbQuestion } from '../lib/verbs'

interface Card {
  q: VerbQuestion
  kind: PickKind
  serial: number
}

interface Outcome {
  result: Result
  given: string
  /** tapped option, in choice mode */
  picked: number | null
}

/** Taps this soon after the screen changed belong to the previous screen (double taps). */
const TAP_GUARD_MS = 300

/** Drives the verb session. New items come back a few cards later, one step harder. */
function useVerbDeck(content: Content, order: readonly string[]) {
  const session = useRef(newSession())
  const lastLemma = useRef('')
  /** the last sentence shown per item, so a repeat uses a different one */
  const lastSentence = useRef(new Map<string, string>())
  /** items that come back although they were answered right the first time */
  const confirming = useRef(new Set<string>())
  const changed = useRef(0)
  const draw = useCallback(
    (serial: number): Card | null => {
      const { items } = getProgress()
      const pick = pickNext(order, items, dayNumber(), session.current)
      if (!pick) return null
      const q = buildQuestion(content, pick.key, items, Math.random, lastSentence.current.get(pick.key) ?? lastLemma.current)
      lastLemma.current = q.verb.lemma
      if (q.sentence) lastSentence.current.set(pick.key, q.sentence.el)
      const kind = pick.kind === 'relearn' && confirming.current.has(pick.key) ? 'review' : pick.kind
      return { q, kind, serial }
    },
    [content, order],
  )
  const [card, setCard] = useState<Card | null>(() => draw(0))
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

  return { card, met, meet, outcome, submit, next, know }
}

/** A form with the part that differs from the present stem in colour. */
export function Form({ verb, field, person }: { verb: Verb; field: VerbQuestion['field']; person: number }) {
  const [a, b, c] = markChange(verb, field, person)
  return (
    <span lang="el">
      {a}
      {b && <em className="change">{b}</em>}
      {c}
    </span>
  )
}

/** The three forms a verb is learned by. */
export function Trio({ verb }: { verb: Verb }) {
  return (
    <dl className="trio">
      <div>
        <dt>συνήθως</dt>
        <dd>
          <Form verb={verb} field="present" person={0} />
        </dd>
      </div>
      <div>
        <dt>χθες</dt>
        <dd>
          <Form verb={verb} field={sideField(verb, 'past')} person={0} />
        </dd>
      </div>
      <div>
        <dt>αύριο</dt>
        <dd>
          θα <Form verb={verb} field={sideField(verb, 'perf')} person={0} />
        </dd>
      </div>
    </dl>
  )
}

export function Phrases({ verb }: { verb: Verb }) {
  return (
    <ul className="phrases">
      {[verb.past, verb.fut].map(
        (p) =>
          p && (
            <li key={p.el}>
              <span lang="el">{p.el}</span>
              <small lang="ru">{p.ru}</small>
            </li>
          ),
      )}
    </ul>
  )
}

function Table({ q }: { q: VerbQuestion }) {
  const particle = q.field === 'subj' || (q.field === 'present' && q.cue.startsWith('αύριο')) ? 'θα ' : ''
  return (
    <table className="conj" lang="el">
      <tbody>
        {q.verb[q.field].map((f, i) => {
          const s = split(q.verb, q.field, i)
          return (
            <tr key={i} className={i === q.person ? 'hit' : ''}>
              <th scope="row">{PERSONS[i]}</th>
              <td>
                {particle}
                {s ? (
                  <>
                    {s.augment}
                    {s.stem}
                    <em className="change">{s.ending}</em>
                  </>
                ) : (
                  f
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/** Shown once, before the first question about a verb, a set of endings or a rule. */
function Meet({ q, onReady }: { q: VerbQuestion; onReady: () => void }) {
  const t = q.target
  return (
    <>
      <div className="quiz-body">
        {t.type === 'stem' && (
          <>
            <div className="badges">
              <span className="badge badge-new">Νέο ρήμα</span>
              <span className="badge plain">{t.family.title}</span>
            </div>
            <div>
              <p className="verb-lemma" lang="el">
                {q.verb.lemma}
              </p>
              <p className="verb-ru" lang="ru">
                {q.verb.ru}
              </p>
            </div>
            <Trio verb={q.verb} />
            <Phrases verb={q.verb} />
            <p className="rule" lang="ru">
              {t.family.hint}
            </p>
          </>
        )}
        {t.type === 'ending' && (
          <>
            <div className="badges">
              <span className="badge badge-new">Νέες καταλήξεις</span>
              <span className="badge">{t.set.cue}</span>
            </div>
            <p className="verb-lemma" lang="el">
              {t.set.title}
            </p>
            <p className="rule" lang="ru">
              {t.set.hint}
            </p>
            <Table q={q} />
          </>
        )}
        {t.type === 'aspect' && (
          <>
            <div className="badges">
              <span className="badge badge-new">Μία φορά ή συχνά;</span>
            </div>
            <p className="verb-lemma">{ASPECT_RULES[t.skill].title}</p>
            <p className="rule" lang="ru">
              {ASPECT_RULES[t.skill].rule}
            </p>
            <Pair skill={t.skill} />
          </>
        )}
      </div>
      <div className="actions show">
        <button className="btn primary" onClick={onReady}>
          Πάμε!
        </button>
      </div>
    </>
  )
}

function Pair({ skill }: { skill: keyof typeof ASPECT_RULES }) {
  return (
    <ul className="phrases pair">
      {ASPECT_RULES[skill].pair.map(([el, ru]) => (
        <li key={el}>
          <span lang="el">{el}</span>
          <small lang="ru">{ru}</small>
        </li>
      ))}
    </ul>
  )
}

function TypeAnswer({ onSubmit }: { onSubmit: (text: string) => void }) {
  const [text, setText] = useState('')
  const [hint, setHint] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) setHint('Γράψε το ρήμα.')
    else if (hasLatin(text)) setHint('Άλλαξε το πληκτρολόγιο σε ελληνικά.')
    else onSubmit(text)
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
        placeholder="Γράψε το ρήμα"
        aria-label="Γράψε το ρήμα"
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

function TileAnswer({ tiles, onSubmit }: { tiles: string[]; onSubmit: (text: string) => void }) {
  const [used, setUsed] = useState<number[]>([])
  return (
    <div className="tile-answer">
      <div className="tile-row built" aria-label="Η απάντησή σου">
        {used.length === 0 && <span className="note">Φτιάξε το ρήμα</span>}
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
      <button className="btn primary" disabled={used.length < 2} onClick={() => onSubmit(used.map((i) => tiles[i]).join(''))}>
        Έλεγχος
      </button>
    </div>
  )
}

function Explanation({ q, outcome }: { q: VerbQuestion; outcome: Outcome }) {
  const what = outcome.result === 'wrong' ? diagnose(q.verb, q.field, q.person, outcome.given) : null
  const t = q.target
  return (
    <Panel>
      {what && <p className="what">{what}</p>}
      {t.type === 'aspect' && q.sentence && (
        <>
          <p className="panel-ru" lang="ru">
            {q.sentence.ru}
          </p>
          <p className="rule" lang="ru">
            {q.sentence.why}
          </p>
          {outcome.result === 'wrong' && <Pair skill={t.skill} />}
        </>
      )}
      {t.type === 'stem' && (
        <>
          <Trio verb={q.verb} />
          <Phrases verb={q.verb} />
        </>
      )}
      {(t.type === 'ending' || (t.type === 'stem' && q.person !== 0)) && <Table q={q} />}
    </Panel>
  )
}

export default function Trainer({ content, order, title, onBack }: { content: Content; order: readonly string[]; title: string; onBack: () => void }) {
  const { card, met, meet, outcome, submit, next, know } = useVerbDeck(content, order)
  const [revealed, setRevealed] = useState(false)
  const nextButton = useRef<HTMLButtonElement>(null)
  const quiz = useRef<HTMLElement>(null)

  /** Focus has to move inside the tap itself: only then does the iPhone keyboard open for the next typed answer. */
  const go = (step: () => void) => {
    flushSync(step)
    const target = quiz.current?.querySelector<HTMLElement>('.type-answer input') ?? quiz.current?.querySelector<HTMLElement>('.prompt')
    target?.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (outcome) nextButton.current?.focus({ preventScroll: true })
    else setRevealed(false)
  }, [outcome])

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
  if (q.meet && !met) {
    return (
      <section className="quiz" key={serial} ref={quiz}>
        {header}
        <DayBar />
        <Meet q={q} onReady={() => go(meet)} />
      </section>
    )
  }

  const correct = outcome !== null && outcome.result !== 'wrong'
  const shown = outcome !== null && (!correct || revealed)
  const give = (given: string) => submit({ result: check(given, q.accepted), given, picked: null })

  return (
    <section className="quiz" ref={quiz}>
      {header}
      <DayBar />
      <div className={`quiz-body${q.mode === 'type' && !outcome ? ' compact' : ''}`} key={serial}>
        <KindBadge kind={kind} />
        <div>
          <p className="verb-lemma small" lang="el">
            {q.verb.lemma}
            {q.sentence && <span className="who"> · {PERSONS[q.person]}</span>}
          </p>
          <p className="verb-ru" lang="ru">
            {q.verb.ru}
          </p>
        </div>
        <p className="prompt" lang="el" tabIndex={-1}>
          {q.cue && <span className="cue">{q.cue[0].toLocaleUpperCase('el') + q.cue.slice(1)}:</span>}
          {q.before}
          {outcome ? <mark className={`gap filled ${correct ? 'ok' : 'bad'}`}>{q.answer}</mark> : <span className="gap" aria-label="κενό" />}
          {q.after}
        </p>
        {outcome && (
          <div className={`verdict show ${correct ? 'ok' : 'bad'}`} role="status">
            {outcome.result === 'right' ? 'Σωστά!' : outcome.result === 'almost' ? 'Σχεδόν! Πρόσεξε τον τόνο.' : 'Λάθος'}
          </div>
        )}
        {outcome && outcome.picked === null && outcome.result !== 'right' && (
          <p className="yours">
            Η απάντησή σου: <b lang="el">{outcome.given.trim()}</b>
          </p>
        )}
        {shown && <Explanation q={q} outcome={outcome} />}
      </div>
      <div className="quiz-foot" key={`foot-${serial}`}>
        {q.mode === 'choice' && (
          <Options
            grid={q.options.every((o) => o.text.length <= 12)}
            options={q.options}
            picked={outcome?.picked ?? null}
            onPick={(i) => submit({ result: q.options[i].correct ? 'right' : 'wrong', given: q.options[i].text, picked: i })}
          />
        )}
        {q.mode === 'tiles' && !outcome && <TileAnswer tiles={q.tiles} onSubmit={give} />}
        {q.mode === 'type' && !outcome && <TypeAnswer onSubmit={give} />}
      </div>
      {!outcome && q.mode === 'choice' && <div className="actions" aria-hidden />}
      {outcome && (
        <div className="actions show">
          {correct && (
            <div className="actions-row">
              <button className="btn ghost" aria-pressed={revealed} onClick={() => setRevealed(!revealed)}>
                Εξήγηση
              </button>
              <button
                className="btn ghost"
                onClick={() => go(know)}
              >
                <CheckIcon /> Το ξέρω
              </button>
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
