import { useCallback, useMemo, useRef } from 'react'
import { Speak } from '../components/Sound'
import type { Content, PronounSkill } from '../lib/content'
import { buildPronoun, checkPronoun, explainRole, PRONOUN_RULES, type PronounQuestion } from '../lib/pronouns'
import type { ItemState } from '../lib/srs'
import Drill, { type Spec } from './Drill'

const ASK = { type: 'Γράψε τη λέξη', tiles: 'Βάλε τις λέξεις στη σειρά', glue: ' ' }

export function PairLines({ skill }: { skill: PronounSkill }) {
  return (
    <ul className="phrases">
      {PRONOUN_RULES[skill].pair.map(([el, ru]) => (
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

export function usePronounSpec(content: Content): Spec<PronounQuestion> {
  /** the last sentence shown per item, so a repeat uses a different one */
  const last = useRef(new Map<string, string>())
  const build = useCallback(
    (key: string, items: Readonly<Record<string, ItemState>>) => {
      const q = buildPronoun(content, key, items, Math.random, last.current.get(key))
      last.current.set(key, q.sentence.el)
      return q
    },
    [content],
  )
  return useMemo(
    () => ({
      build,
      check: checkPronoun,
      ask: ASK,
      intro: (q) => (
        <>
          <div className="badges">
            <span className="badge badge-new">Νέος κανόνας</span>
          </div>
          <p className="verb-lemma" lang="el">
            {PRONOUN_RULES[q.skill].title}
          </p>
          <p className="rule" lang="ru">
            {PRONOUN_RULES[q.skill].rule}
          </p>
          <PairLines skill={q.skill} />
        </>
      ),
      head: (q) => (
        <p className="meaning" lang="ru">
          {q.sentence.ru}
        </p>
      ),
      explain: (q, outcome) => {
        const role = outcome.result === 'wrong' ? explainRole(q, outcome.given) : null
        return (
          <>
            {role && <p className="what roles">{role}</p>}
            <p className="rule" lang="ru">
              {q.sentence.why}
            </p>
            {outcome.result === 'wrong' && <PairLines skill={q.skill} />}
          </>
        )
      },
    }),
    [build],
  )
}

export default function Pronouns({ content, order, title, onBack }: { content: Content; order: readonly string[]; title: string; onBack: () => void }) {
  return <Drill {...usePronounSpec(content)} order={order} title={title} onBack={onBack} />
}
