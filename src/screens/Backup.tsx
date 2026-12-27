import { useEffect, useRef, useState } from 'react'
import { saveFile } from '../lib/backup'
import { parseFile, serialize, totalAnswers, type SnapshotInfo } from '../lib/progress'
import { dayKey, dayNumber } from '../lib/srs'
import { getProgress, importProgress, listSnapshots, resetAll, restoreSnapshot, useSaveFailed } from '../lib/store'
import { connect, disconnect, needsNewKey, SyncFailure, syncNow, useSync, type SyncError } from '../lib/sync'

const ERROR: Record<SyncError, string> = {
  format: 'Напиши в виде имя-на-GitHub/репозиторий или вставь ссылку на репозиторий.',
  token: 'Ключ не подходит или его срок истёк. Создай новый ключ и введи его здесь.',
  repo: 'Репозиторий не найден, или у ключа нет к нему доступа.',
  public: 'Этот репозиторий публичный. Сделай его приватным (Private).',
  readonly: 'Ключ не может сохранять. Нужно разрешение Contents: Read and write.',
  offline: 'Нет связи с GitHub. Копия обновится, когда появится интернет.',
  newer: 'Онлайн-копия сохранена более новой версией приложения. Закрой приложение и открой снова.',
  damaged: 'Файл progress.json в репозитории повреждён. Верни его прошлую версию из истории на GitHub.',
  server: 'GitHub не ответил как нужно. Приложение попробует ещё раз.',
}

const when = (ms: number) => new Date(ms).toLocaleString('el-GR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

function OnlineCopy() {
  const sync = useSync()
  const [open, setOpen] = useState(false)
  const [repo, setRepo] = useState('')
  const [token, setToken] = useState('')
  const [error, setError] = useState<SyncError | null>(null)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)

  // The old settings stay until the new key has worked.
  const renew = () => {
    setRepo(sync.repo ?? '')
    setToken('')
    setError(null)
    setOpen(true)
  }

  if (sync.repo && !open) {
    return (
      <>
        <p className="sync-state">
          <i className={sync.error ? 'dot bad' : 'dot ok'} />
          <span>
            {sync.lastOk ? `Τελευταίο αντίγραφο: ${when(sync.lastOk)}` : 'Δεν υπάρχει ακόμα αντίγραφο'}
            <small>{sync.repo}</small>
          </span>
        </p>
        {sync.error && (
          <p className="warn" lang="ru" role="status">
            {ERROR[sync.error]}
          </p>
        )}
        <div className="setting-buttons">
          {leaving ? (
            <div className="confirm">
              <span>Να σταματήσει το online αντίγραφο; Το κλειδί θα σβηστεί από τη συσκευή.</span>
              <button
                className="btn danger"
                onClick={() => {
                  setLeaving(false)
                  disconnect()
                }}
              >
                Ναι, αποσύνδεση
              </button>
              <button className="btn ghost" onClick={() => setLeaving(false)}>
                Άκυρο
              </button>
            </div>
          ) : (
            <>
              {needsNewKey(sync.error) && (
                <button className="btn primary" onClick={renew}>
                  Νέο κλειδί
                </button>
              )}
              <button className="btn ghost" disabled={sync.busy} onClick={() => syncNow()}>
                {sync.busy ? 'Αποθήκευση…' : 'Αποθήκευση τώρα'}
              </button>
              <button className="btn ghost" onClick={() => setLeaving(true)}>
                Αποσύνδεση
              </button>
            </>
          )}
        </div>
      </>
    )
  }

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      await connect(repo, token)
      setToken('')
      setOpen(false)
    } catch (e) {
      if (!(e instanceof SyncFailure)) console.error(e)
      setError(e instanceof SyncFailure ? e.code : 'server')
      // The field shows only dots, so a new key would be added to the rejected one unnoticed.
      if (e instanceof SyncFailure && e.code === 'token') setToken('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {!sync.repo && (
        <p className="warn" lang="ru">
          Прогресс хранится только на этом устройстве. Подключи онлайн-копию, чтобы не потерять его вместе с телефоном.
        </p>
      )}
      {!open ? (
        <div className="setting-buttons">
          <button className="btn primary" onClick={() => setOpen(true)}>
            Σύνδεση με GitHub
          </button>
        </div>
      ) : (
        <form
          className="sync-form"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <ol lang="ru">
            {(!sync.repo || sync.error === 'repo') && (
              <li>
                Создай{' '}
                <a href="https://github.com/new" target="_blank" rel="noreferrer">
                  новый репозиторий
                </a>
                : любое имя, обязательно Private.
              </li>
            )}
            <li>
              Открой{' '}
              <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">
                создание ключа
              </a>{' '}
              (Token name: любое имя) и выбери срок действия.
            </li>
            <li>Repository access: Only select repositories, только этот репозиторий.</li>
            <li>Permissions: Contents, Read and write.</li>
            <li>Нажми Generate token, скопируй ключ и вставь его сюда.</li>
          </ol>
          <label>
            <span lang="ru">Репозиторий</span>
            <input value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="name/greek-progress" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
          </label>
          <label>
            <span lang="ru">Ключ</span>
            <input type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="github_pat_…" autoComplete="off" />
          </label>
          {error && (
            <p className="warn" lang="ru" role="alert">
              {ERROR[error]}
            </p>
          )}
          <div className="setting-buttons">
            <button className="btn primary" type="submit" disabled={busy}>
              {busy ? 'Σύνδεση…' : 'Σύνδεση'}
            </button>
            <button className="btn ghost" type="button" disabled={busy} onClick={() => setOpen(false)}>
              Άκυρο
            </button>
          </div>
        </form>
      )}
    </>
  )
}

export default function Backup() {
  const saveFailed = useSaveFailed()
  const fileInput = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')
  const [snapshots, setSnapshots] = useState<SnapshotInfo[] | null>(null)
  const [confirm, setConfirm] = useState<'reset' | SnapshotInfo | null>(null)
  const messageRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (message) messageRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [message])

  const loadSnapshots = () =>
    listSnapshots()
      .then(setSnapshots)
      .catch(() => setMessage('Τα αντίγραφα δεν άνοιξαν. Δοκίμασε ξανά.'))

  const exportFile = async () => {
    setMessage('')
    const r = await saveFile(`ellinika-${dayKey(dayNumber())}.json`, serialize(getProgress()))
    if (r === 'shared') setMessage('Το αντίγραφο είναι έτοιμο.')
    if (r === 'downloaded') setMessage('Το αρχείο πήγε στις λήψεις. Έλεγξε ότι υπάρχει.')
  }

  const importFile = async (file: File | undefined) => {
    if (!file) return
    setMessage('')
    try {
      const p = parseFile(await file.text())
      if (p.kind === 'newer') setMessage('Το αρχείο είναι από πιο νέα έκδοση της εφαρμογής.')
      else if (p.kind !== 'ok') setMessage('Το αρχείο δεν είναι έγκυρο.')
      else {
        await importProgress(p.progress)
        setMessage(`Η πρόοδος φορτώθηκε: ${Object.keys(p.progress.items).length} λέξεις και τύποι, ${totalAnswers(p.progress)} απαντήσεις.`)
      }
    } catch (e) {
      console.error(e)
      setMessage('Η εισαγωγή δεν έγινε. Η πρόοδός σου δεν άλλαξε.')
    }
    if (fileInput.current) fileInput.current.value = ''
  }

  const confirmed = async () => {
    const c = confirm
    setConfirm(null)
    setMessage('')
    try {
      if (c === 'reset') {
        await resetAll()
        setMessage('Η πρόοδος σβήστηκε. Μπορείς να τη φέρεις πίσω από τα προηγούμενα αντίγραφα.')
      } else if (c) {
        await restoreSnapshot(c.id)
        setMessage(`Έτοιμο! Φορτώθηκε το αντίγραφο: ${when(c.at)}`)
      }
      if (snapshots) loadSnapshots()
    } catch (e) {
      console.error(e)
      setMessage('Δεν έγινε. Η πρόοδός σου δεν άλλαξε.')
    }
  }

  const question = confirm && (
    <div className="confirm">
      <span>{confirm === 'reset' ? 'Να σβηστεί όλη η πρόοδος;' : `Να φορτωθεί το αντίγραφο: ${when(confirm.at)};`}</span>
      <button className="btn danger" onClick={confirmed}>
        {confirm === 'reset' ? 'Ναι, σβήσε' : 'Ναι, φόρτωσε'}
      </button>
      <button className="btn ghost" onClick={() => setConfirm(null)}>
        Άκυρο
      </button>
    </div>
  )

  return (
    <div className="card" id="backup">
      <h2>Αντίγραφα ασφαλείας</h2>
      {saveFailed && (
        <p className="warn" role="alert">
          Η αποθήκευση στη συσκευή δεν λειτουργεί. Κάνε τώρα «Εξαγωγή προόδου».
        </p>
      )}
      <OnlineCopy />
      <div className="setting-buttons">
        <button className="btn ghost" onClick={exportFile}>
          Εξαγωγή προόδου
        </button>
        <button className="btn ghost" onClick={() => fileInput.current?.click()}>
          Εισαγωγή προόδου
        </button>
        <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => importFile(e.target.files?.[0])} />
        <button className="btn ghost" aria-expanded={snapshots !== null} onClick={() => (snapshots ? setSnapshots(null) : loadSnapshots())}>
          Προηγούμενα αντίγραφα
        </button>
      </div>
      {snapshots && (
        <ul className="snapshots">
          {snapshots.length === 0 && <li>Δεν υπάρχουν ακόμα.</li>}
          {snapshots.map((s) => (
            <li key={s.id}>
              {confirm !== 'reset' && confirm?.id === s.id ? (
                question
              ) : (
                <>
                  <span>
                    {when(s.at)}
                    <small>
                      {s.items} λέξεις και τύποι · {s.answers} απαντήσεις
                    </small>
                  </span>
                  <button className="btn ghost" onClick={() => setConfirm(s)}>
                    Επαναφορά
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="setting-buttons">
        {confirm === 'reset' ? (
          question
        ) : (
          <button className="btn ghost danger-text" onClick={() => setConfirm('reset')}>
            Διαγραφή προόδου
          </button>
        )}
      </div>
      {message && (
        <p className="note" role="status" ref={messageRef}>
          {message}
        </p>
      )}
    </div>
  )
}
