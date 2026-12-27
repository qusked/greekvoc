import { useLayoutEffect } from 'react'
import { speak, stop, useCanSpeak } from '../lib/speech'

const Wave = ({ size }: { size: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Zm11.5-1a5 5 0 0 1 0 7m2.5-9.5a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Play button. `small` fits into a line of text. */
export function Speak({ text, small }: { text: string; small?: boolean }) {
  if (!useCanSpeak()) return null
  return (
    <button className={`speak${small ? ' small' : ''}`} type="button" lang="el" aria-label={`Άκουσε: ${text}`} onClick={() => speak(text)}>
      <Wave size={small ? 18 : 22} />
    </button>
  )
}

/** The question of a listening exercise: said once when it appears, then as often as wanted. */
export function Listen({ text, open, onQuiet }: { text: string; /** not answered yet */ open: boolean; onQuiet?: () => void }) {
  // The card appears inside the tap on "continue", so an iPhone lets it speak.
  useLayoutEffect(() => {
    speak(text)
    return stop
  }, [text])
  return (
    <div className="listen">
      <div className="listen-row">
        <button className="btn primary listen-main" type="button" onClick={() => speak(text)}>
          <Wave size={26} /> Άκουσε
        </button>
        <button className="btn ghost" type="button" onClick={() => speak(text, 'slow')}>
          Πιο αργά
        </button>
      </div>
      {open && (
        <p className="note" lang="ru">
          Не слышно? Проверь беззвучный режим.{' '}
          {onQuiet && (
            <button className="link" type="button" lang="el" onClick={onQuiet}>
              Δεν μπορώ να ακούσω τώρα
            </button>
          )}
        </p>
      )}
    </div>
  )
}
