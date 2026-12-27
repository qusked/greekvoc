import { useSyncExternalStore } from 'react'

/** Greek voice of the phone, if it has one. Nothing is sent anywhere: only voices installed on the device are used. */
const synth = typeof window === 'undefined' ? undefined : window.speechSynthesis

const greekVoice = () => synth?.getVoices().find((v) => /^el([-_]|$)/i.test(v.lang) && v.localService) ?? null

const subscribe = (cb: () => void) => {
  // Some browsers load the list only after the first request.
  synth?.addEventListener?.('voiceschanged', cb)
  return () => synth?.removeEventListener?.('voiceschanged', cb)
}

export const useCanSpeak = () => useSyncExternalStore(subscribe, () => greekVoice() !== null)

export function speak(text: string) {
  const voice = greekVoice()
  if (!synth || !voice) return
  const u = new SpeechSynthesisUtterance(text)
  u.voice = voice
  u.lang = voice.lang.replace('_', '-')
  u.rate = 0.85
  synth.cancel()
  synth.speak(u)
}
