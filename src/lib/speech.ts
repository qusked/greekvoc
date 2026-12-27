import { useSyncExternalStore } from 'react'
import { dayNumber } from './srs'

/** Greek voice of the phone, if it has one. Nothing is sent anywhere: only voices installed on the device are used. */
const synth = typeof window === 'undefined' ? undefined : window.speechSynthesis

const greekVoice = () => synth?.getVoices().find((v) => /^el([-_]|$)/i.test(v.lang) && v.localService) ?? null

const subscribe = (cb: () => void) => {
  // Some browsers load the list only after the first request, and not all of them say when it is there.
  synth?.addEventListener?.('voiceschanged', cb)
  const timers = [300, 1000, 3000].map((ms) => setTimeout(cb, ms))
  return () => {
    synth?.removeEventListener?.('voiceschanged', cb)
    timers.forEach(clearTimeout)
  }
}

export const useCanSpeak = () => useSyncExternalStore(subscribe, () => greekVoice() !== null)

/** Dictionary entries as they are said: "καλός, -ή, -ό" → "καλός, καλή, καλό". */
export function spoken(text: string): string {
  const [first, ...rest] = text.split(', ')
  if (!rest.some((r) => r.startsWith('-'))) return text.replace(/[«»]/g, '').replace(/[—–]\s*/g, '')
  const stem = first.replace(/(?:[οόηήυύαά]ς|ων|οι)$/, '')
  return [first, ...rest.map((r) => (r.startsWith('-') ? stem + r.slice(1) : r))].join(', ')
}

const RATE = { normal: 0.85, slow: 0.55 }

/** Kept until it has been said: some browsers drop an utterance nobody holds on to. */
const held = new Set<SpeechSynthesisUtterance>()

/** Has to be called while a tap is being handled, or an iPhone stays silent. */
export function speak(text: string, speed: keyof typeof RATE = 'normal') {
  const voice = greekVoice()
  if (!synth || !voice) return
  const u = new SpeechSynthesisUtterance(spoken(text))
  u.voice = voice
  u.lang = voice.lang.replace('_', '-')
  u.rate = RATE[speed]
  stop()
  // Left paused when the app went to the background in the middle of a sentence.
  if (synth.paused) synth.resume()
  held.add(u)
  u.onend = u.onerror = () => held.delete(u)
  synth.speak(u)
}

export function stop() {
  if (synth && (synth.speaking || synth.pending)) synth.cancel()
}

// ───────────── no sound today ─────────────

const LS_QUIET = 'greek-learner-v2-quiet'
let quiet = 0
try {
  quiet = Number(localStorage.getItem(LS_QUIET)) || 0
} catch {
  /* not quiet */
}

/** The day on which the learner said that listening is impossible now; it counts until midnight. */
export const quietDay = () => quiet
export function setQuietDay(day: number) {
  quiet = day
  try {
    localStorage.setItem(LS_QUIET, String(day))
  } catch {
    /* then it lasts until the app is closed */
  }
}

// ───────────── reading every answer aloud ─────────────

const LS_READ = 'greek-learner-v2-read'
const listeners = new Set<() => void>()
let reads = false
try {
  reads = localStorage.getItem(LS_READ) === '1'
} catch {
  /* off */
}

/** Belongs to the phone, not to the progress: another device may be used where sound disturbs. */
export const useReadsAloud = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => reads,
  )
export const readsAloud = () => reads && quiet !== dayNumber()
export function setReadsAloud(on: boolean) {
  reads = on
  try {
    localStorage.setItem(LS_READ, on ? '1' : '0')
  } catch {
    /* then it lasts until the app is closed */
  }
  listeners.forEach((l) => l())
}
