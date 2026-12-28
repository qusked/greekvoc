import { useCallback, useMemo, useRef } from 'react'
import { Speak } from '../components/Sound'
import { PERSONS, type Content, type Verb } from '../lib/content'
import type { ItemState } from '../lib/srs'
import { ASPECT_RULES, buildQuestion, check, diagnose, markChange, rightWhen, sideField, split, WHENS, whensOf, type VerbQuestion } from '../lib/verbs'
import Drill, { type Outcome, type Spec } from './Drill'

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
  const forms = [verb.present[0], verb[sideField(verb, 'past')][0], `θα ${verb[sideField(verb, 'perf')][0]}`]
  return (
    <dl className="trio">
      <div>
        <dt>συνήθως</dt>
        <dd>
          <Form verb={verb} field="present" person={0} />
          <Speak text={forms[0]} small />
        </dd>
      </div>
      <div>
        <dt>χθες</dt>
        <dd>
          <Form verb={verb} field={sideField(verb, 'past')} person={0} />
          <Speak text={forms[1]} small />
        </dd>
      </div>
      <div>
        <dt>αύριο</dt>
        <dd>
          θα <Form verb={verb} field={sideField(verb, 'perf')} person={0} />
          <Speak text={forms[2]} small />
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
              <span lang="el">
                {p.el} <Speak text={p.el} small />
              </span>
              <small lang="ru">{p.ru}</small>
            </li>
          ),
      )}
    </ul>
  )
}

/** One person of the verb for every cue, so that the pairs stand side by side. */
function Whens({ q, hit }: { q: VerbQuestion; hit?: boolean }) {
  return (
    <table className="conj whens">
      <tbody>
        {whensOf(q.verb).map((w) => {
          const { cue, ru, field, particle } = WHENS[w]
          return (
            <tr key={w} className={hit && w === q.when ? 'hit' : ''}>
              <th scope="row">
                <span lang="el">{cue}</span>
                <small lang="ru">{ru}</small>
              </th>
              <td lang="el">
                {particle} <Form verb={q.verb} field={field} person={q.person} />
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function Table({ q }: { q: VerbQuestion }) {
  const particle = q.before.endsWith('θα ') ? 'θα ' : ''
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
function Meet({ q }: { q: VerbQuestion }) {
  const t = q.target
  return (
    <>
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
        {t.type === 'contrast' && (
          <>
            <div className="badges">
              <span className="badge badge-new">Μία φορά, συχνά, ακόμα</span>
            </div>
            <div>
              <p className="verb-lemma" lang="el">
                {q.verb.lemma}
              </p>
              <p className="verb-ru" lang="ru">
                {q.verb.ru}
              </p>
            </div>
            <Whens q={q} />
            <p className="rule" lang="ru">
              Один раз и готово: основа меняется. Часто или ещё в процессе: основа та же, что в настоящем времени.
            </p>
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
    </>
  )
}

function Pair({ skill }: { skill: keyof typeof ASPECT_RULES }) {
  return (
    <ul className="phrases pair">
      {ASPECT_RULES[skill].pair.map(([el, ru]) => (
        <li key={el}>
          <span lang="el">
            {el} <Speak text={el} small />
          </span>
          <small lang="ru">{ru}</small>
        </li>
      ))}
    </ul>
  )
}

function Explanation({ q, outcome }: { q: VerbQuestion; outcome: Outcome }) {
  const what = outcome.result === 'wrong' ? rightWhen(q, outcome.given) ?? diagnose(q.verb, q.field, q.person, outcome.given) : null
  const t = q.target
  return (
    <>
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
      {q.when && (
        <>
          <p className="rule" lang="ru">
            {WHENS[q.when].why}
          </p>
          <Whens q={q} hit />
        </>
      )}
      {t.type === 'stem' && (
        <>
          <Trio verb={q.verb} />
          <Phrases verb={q.verb} />
        </>
      )}
      {(t.type === 'ending' || (t.type === 'stem' && q.person !== 0)) && <Table q={q} />}
    </>
  )
}

const ASK = { type: 'Γράψε το ρήμα', tiles: 'Φτιάξε το ρήμα', glue: '' }

export function useVerbSpec(content: Content): Spec<VerbQuestion> {
  const lastLemma = useRef('')
  /** the last sentence shown per item, so a repeat uses a different one */
  const lastSentence = useRef(new Map<string, string>())
  const build = useCallback(
    (key: string, items: Readonly<Record<string, ItemState>>) => {
      const q = buildQuestion(content, key, items, Math.random, lastSentence.current.get(key) ?? lastLemma.current)
      lastLemma.current = q.verb.lemma
      if (q.sentence) lastSentence.current.set(key, q.sentence.el)
      return q
    },
    [content],
  )
  return useMemo(
    () => ({
      build,
      check: (q, given) => check(given, q.accepted),
      ask: ASK,
      intro: (q) => <Meet q={q} />,
      head: (q) => (
        <div>
          <p className="verb-lemma small" lang="el">
            {q.verb.lemma}
            {q.sentence && <span className="who"> · {PERSONS[q.person]}</span>}
          </p>
          <p className="verb-ru" lang="ru">
            {q.verb.ru}
          </p>
        </div>
      ),
      explain: (q, outcome) => <Explanation q={q} outcome={outcome} />,
    }),
    [build],
  )
}

export default function Trainer({ content, order, title, onBack }: { content: Content; order: readonly string[]; title: string; onBack: () => void }) {
  return <Drill {...useVerbSpec(content)} order={order} title={title} onBack={onBack} />
}
