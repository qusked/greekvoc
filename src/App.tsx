import { useCallback, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { loadContent, type Content } from './lib/content'
import { saveFile } from './lib/backup'
import { initStore, LoadError, rawDump, useSaveFailed } from './lib/store'
import { initSync, needsAttention, remindLater, shouldRemind, useSync } from './lib/sync'
import { stop } from './lib/speech'
import Learn from './screens/Learn'
import Practice from './screens/Practice'
import Stats from './screens/Stats'
import Today from './screens/Today'
import Words from './screens/Words'

type Tab = 'today' | 'practice' | 'learn' | 'stats' | 'words'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'today', label: 'Σήμερα', icon: 'M7 3v3m10-3v3M5.500 5h13A1.500 1.500 0 0 1 20 6.500v12a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18.500v-12A1.500 1.500 0 0 1 5.500 5Zm3 8 2.500 2.500 4.500-5' },
  { id: 'practice', label: 'Εξάσκηση', icon: 'M4 6.500A2.500 2.500 0 0 1 6.500 4h11A2.500 2.500 0 0 1 20 6.500v7a2.500 2.500 0 0 1-2.500 2.500H12l-4.500 4v-4h-1A2.500 2.500 0 0 1 4 13.500v-7Z' },
  { id: 'learn', label: 'Μαθαίνω', icon: 'M12 5 2.500 9.500 12 14l9.500-4.500L12 5Zm-6 6.500V16c0 1.200 2.700 2.800 6 2.800s6-1.600 6-2.800v-4.500' },
  { id: 'stats', label: 'Στατιστικά', icon: 'M5 20v-7m7 7V4m7 16v-11' },
  { id: 'words', label: 'Λέξεις', icon: 'M5 5.500A1.500 1.500 0 0 1 6.500 4H19v13H6.500A1.500 1.500 0 0 0 5 18.500v-13Zm0 13A1.500 1.500 0 0 0 6.500 20H19' },
]

const PROBLEM: Record<'other' | LoadError['reason'], string> = {
  other: 'Κάτι πήγε στραβά. Δοκίμασε ξανά.',
  unreadable: 'Η πρόοδός σου υπάρχει, αλλά το τηλέφωνο δεν μπορεί να τη διαβάσει τώρα. Κλείσε την εφαρμογή και άνοιξέ την ξανά.',
  damaged: 'Η αποθηκευμένη πρόοδος δεν διαβάζεται σωστά. Κράτα πρώτα ένα αντίγραφο.',
  newer: 'Η πρόοδός σου είναι από πιο νέα έκδοση. Κλείσε την εφαρμογή και άνοιξέ την ξανά.',
}

/** Shown instead of an empty app when saved progress exists but cannot be opened. */
function LoadProblem({ reason, onForce }: { reason: keyof typeof PROBLEM; onForce: () => void }) {
  // Prepared in advance: a phone only opens the share sheet right after a tap, and reading faulty storage takes seconds.
  const [dump, setDump] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    if (reason !== 'other') rawDump().then(setDump)
  }, [reason])

  return (
    <div className="splash problem">
      <p>{PROBLEM[reason]}</p>
      <button className="btn primary" onClick={() => location.reload()}>
        Δοκίμασε ξανά
      </button>
      {reason !== 'other' && (
        <button className="btn ghost" disabled={dump === null} onClick={() => saveFile('ellinika-rescue.json', dump!).then((r) => setSaved(r !== 'cancelled'))}>
          {dump === null ? 'Ετοιμάζεται το αντίγραφο…' : saved ? 'Έτοιμο. Έλεγξε το αρχείο' : 'Αποθήκευση αντιγράφου'}
        </button>
      )}
      {(reason === 'unreadable' || reason === 'damaged') && (
        <button className="btn ghost" onClick={onForce}>
          Συνέχεια χωρίς την παλιά πρόοδο
        </button>
      )}
    </div>
  )
}

export default function App() {
  const [content, setContent] = useState<Content | null>(null)
  const [error, setError] = useState<'other' | LoadError['reason'] | null>(null)
  const [tab, setTab] = useState<Tab>('today')
  // The screens stay alive when another tab is opened; what they were saying does not.
  useEffect(() => stop, [tab])

  const saveFailed = useSaveFailed()
  const sync = useSync()
  const syncBroken = needsAttention(sync)
  const showBackup = () => {
    flushSync(() => setTab('stats'))
    document.getElementById('backup')?.scrollIntoView()
  }

  const start = useCallback((force = false) => {
    setError(null)
    Promise.all([loadContent(), initStore(force)])
      .then(([c]) => {
        setContent(c)
        initSync()
      })
      .catch((e) => {
        console.error(e)
        setError(e instanceof LoadError ? e.reason : 'other')
      })
  }, [])

  useEffect(() => start(), [start])

  if (error) return <LoadProblem reason={error} onForce={() => start(true)} />
  if (!content) return <div className="splash">Ελληνικά…</div>

  return (
    <div className="app">
      {saveFailed && (
        <p className="save-alert" role="alert">
          Η πρόοδος δεν αποθηκεύεται! Στατιστικά → «Εξαγωγή προόδου»
        </p>
      )}
      {syncBroken && !saveFailed && tab !== 'stats' && (
        <button className="save-alert soft" onClick={showBackup}>
          Το online αντίγραφο σταμάτησε. Δες τα Στατιστικά
        </button>
      )}
      {shouldRemind(sync) && !saveFailed && tab !== 'stats' && (
        <div className="save-alert soft remind">
          <button onClick={showBackup}>Η πρόοδος είναι μόνο σε αυτή τη συσκευή. Σύνδεσε το online αντίγραφο</button>
          <button onClick={remindLater} aria-label="Αργότερα">
            ✕
          </button>
        </div>
      )}
      <main>
        {/* Quiz screens stay mounted so a card in progress survives switching tabs. */}
        <div hidden={tab !== 'today'} className="screen scroll">
          <Today content={content} />
        </div>
        <div hidden={tab !== 'practice'} className="screen">
          <Practice content={content} />
        </div>
        <div hidden={tab !== 'learn'} className="screen scroll">
          <Learn content={content} />
        </div>
        {tab === 'stats' && (
          <div className="screen scroll">
            <Stats content={content} />
          </div>
        )}
        {tab === 'words' && (
          <div className="screen scroll">
            <Words content={content} />
          </div>
        )}
      </main>
      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
              <path d={t.icon} fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
