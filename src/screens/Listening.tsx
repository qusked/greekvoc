import { useCallback, useMemo, useRef } from 'react'
import { Listen, Speak } from '../components/Sound'
import type { Content } from '../lib/content'
import { buildListening, checkListening, type ListenQuestion } from '../lib/listening'
import type { ItemState } from '../lib/srs'
import Drill, { type Spec } from './Drill'

const ASK = { type: 'Γράψε τη λέξη που ακούς', tiles: 'Βάλε τις λέξεις στη σειρά', glue: ' ' }
const TASK = { choice: 'Τι σημαίνει;', tiles: 'Φτιάξε την πρόταση', type: 'Ποια λέξη λείπει;' }

/** `onQuiet`: offered as a way out where listening is mixed with other questions. */
export function useListeningSpec(content: Content, onQuiet?: () => void): Spec<ListenQuestion> {
  /** the last sentence said per item, so a repeat uses the other one */
  const last = useRef(new Map<string, string>())
  const build = useCallback(
    (key: string, items: Readonly<Record<string, ItemState>>) => {
      const q = buildListening(content, key, items, Math.random, last.current.get(key))
      last.current.set(key, q.sentence)
      return { ...q, wide: true, tag: 'Ακούω', optionsLang: 'ru', say: q.sentence, heard: true }
    },
    [content],
  )
  return useMemo(
    () => ({
      build,
      check: checkListening,
      ask: ASK,
      intro: () => null,
      head: (q, outcome) => (
        <>
          <Listen text={q.sentence} open={!outcome} onQuiet={onQuiet} />
          {!outcome && <span className="prompt-label">{TASK[q.mode]}</span>}
        </>
      ),
      explain: (q) => (
        <>
          <p className="panel-ru" lang="ru">
            {q.phrase.ru}
          </p>
          <p className="panel-word">
            <b lang="el">{q.word.el}</b> <Speak text={q.word.el} small /> — <span lang="ru">{q.word.ru}</span>
          </p>
        </>
      ),
    }),
    [build, onQuiet],
  )
}

export default function Listening({ content, order, title, onBack }: { content: Content; order: readonly string[]; title: string; onBack: () => void }) {
  return <Drill {...useListeningSpec(content)} order={order} title={title} onBack={onBack} />
}
