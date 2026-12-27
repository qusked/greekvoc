import { useMemo } from 'react'
import { Speak } from '../components/Sound'
import { buildWordCard, type Content, type WordCard } from '../lib/content'
import { full } from '../lib/listening'
import { getProgress } from '../lib/store'
import type { Question, Spec } from './Drill'
import { POS_LABEL, Sentence } from './Practice'

export interface WordQuestion extends Question {
  card: WordCard
}

/** The cards of the practice tab as trainer questions, for sessions that mix them with the others. */
export function useWordSpec(content: Content): Spec<WordQuestion> {
  return useMemo(
    () => ({
      build: (key) => {
        const card = buildWordCard(content, key, getProgress().settings.reverseShare)
        const [before, after] = card.type === 'gap' ? card.phrase.el.split('___') : ['', '']
        const answer = card.options.find((o) => o.correct)!.text
        return {
          key,
          card,
          mode: 'choice',
          gap: card.type === 'gap' ? undefined : 'after',
          before,
          after,
          answer,
          options: card.options,
          tiles: [],
          meet: false,
          teach: true,
          tag: POS_LABEL[card.word.pos],
          wide: true,
          say: card.type === 'gap' ? before + answer + after : card.word.el,
        }
      },
      check: (q, given) => (given === q.answer ? 'right' : 'wrong'),
      ask: { type: '', tiles: '', glue: '' },
      intro: () => null,
      head: ({ card }) =>
        card.type === 'reverse' && (
          <div className="prompt-reverse">
            <span className="prompt-label">Πώς λέγεται στα ελληνικά;</span>
            <p className="prompt" lang="ru" tabIndex={-1}>
              {card.word.ru}
            </p>
          </div>
        ),
      explain: ({ card }) => (
        <>
          {card.type === 'reverse' && (
            <p className="panel-el" lang="el">
              <Sentence phrase={card.phrase} filled /> <Speak text={full(card.phrase)} small />
            </p>
          )}
          <p className="panel-ru" lang="ru">
            {card.phrase.ru}
          </p>
          <p className="panel-word">
            <b lang="el">{card.word.el}</b> <Speak text={card.word.el} small /> — <span lang="ru">{card.word.ru}</span>
          </p>
        </>
      ),
    }),
    [content],
  )
}
