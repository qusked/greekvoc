import { useCallback, useEffect, useRef, useState } from 'react'
import type { Option } from './content'
import { newSession, pickNext, recordAnswer, type PickKind } from './session'
import { dayNumber } from './srs'
import { answer, getProgress, setKnown, useProgress } from './store'

interface Card {
  key: string
  options: Option[]
}

export interface Deck<C extends Card> {
  card: C | null
  kind: PickKind
  /** index of the option the learner tapped, or null while the question is open */
  picked: number | null
  correct: boolean
  /** increases with every card; used as an animation key */
  serial: number
  choose: (i: number) => void
  next: () => void
  /** "I know this": the item must not come back in this session either */
  know: () => void
}

/** Drives one quiz screen: picks items by spaced repetition, records answers. */
export function useDeck<C extends Card>(order: readonly string[], build: (key: string) => C): Deck<C> {
  const session = useRef(newSession())
  /** new items that come back although they were answered right the first time */
  const confirming = useRef(new Set<string>())
  const draw = useCallback((): { card: C | null; kind: PickKind } => {
    const pick = pickNext(order, getProgress().items, dayNumber(), session.current)
    if (!pick) return { card: null, kind: 'new' }
    return { card: build(pick.key), kind: pick.kind === 'relearn' && confirming.current.has(pick.key) ? 'review' : pick.kind }
  }, [order, build])
  // The first card is picked synchronously so the screen never flashes an empty state.
  const [state, setState] = useState<{ card: C | null; kind: PickKind; picked: number | null; serial: number }>(() => ({ ...draw(), picked: null, serial: 0 }))

  const next = useCallback(() => {
    const drawn = draw()
    setState((s) => ({ ...drawn, picked: null, serial: s.serial + 1 }))
  }, [draw])

  // A fresh card whenever the current one no longer belongs to the deck (e.g. its tense was switched off).
  const currentKey = state.card?.key
  useEffect(() => {
    if (currentKey === undefined || !order.includes(currentKey)) next()
  }, [order, currentKey, next])

  // The same item may be answered in the daily session while this card waits: it would still be called new, or due.
  const { items } = useProgress()
  const last = currentKey === undefined ? undefined : items[currentKey]?.last
  const drawnWith = useRef({ serial: -1, last })
  useEffect(() => {
    if (drawnWith.current.serial !== state.serial) drawnWith.current = { serial: state.serial, last }
    else if (state.picked === null && drawnWith.current.last !== last) next()
  }, [state.serial, state.picked, last, next])

  const choose = useCallback(
    (i: number) => {
      const { card, picked } = state
      if (!card || picked !== null) return
      const correct = card.options[i].correct
      answer(card.key, correct)
      const isNew = state.kind === 'new'
      if (isNew && correct) confirming.current.add(card.key)
      else confirming.current.delete(card.key)
      // A first right answer may be a guess: ask again in this session, without moving the schedule.
      session.current = recordAnswer(session.current, card.key, correct && !isNew, isNew)
      navigator.vibrate?.(correct ? 12 : [30, 50, 30])
      setState((s) => ({ ...s, picked: i }))
    },
    [state],
  )

  const { card, kind, picked, serial } = state
  const know = () => {
    if (!card) return
    setKnown(card.key, true)
    session.current = { ...session.current, relearn: session.current.relearn.filter((r) => r.key !== card.key) }
    next()
  }
  return { card, kind, picked, serial, correct: picked !== null && !!card?.options[picked].correct, choose, next, know }
}
