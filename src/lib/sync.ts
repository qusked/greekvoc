/**
 * Automatic online copy: one JSON file in a private GitHub repository that belongs to the learner.
 * The app works without it; every upload first merges what is already online, and every upload is a commit,
 * so older versions stay available in the repository history.
 */
import { useSyncExternalStore } from 'react'
import { parseText, serialize, type Progress } from './progress'
import { getProgress, joinRemote, mergeRemote, onChange } from './store'

export type SyncError = 'format' | 'token' | 'repo' | 'public' | 'readonly' | 'offline' | 'newer' | 'damaged' | 'server'

export class SyncFailure extends Error {
  readonly code: SyncError
  constructor(code: SyncError) {
    super(`sync: ${code}`)
    this.code = code
  }
}

interface Config {
  repo: string
  token: string
  /** ms time of the last successful copy */
  lastOk: number
}

export interface SyncStatus {
  repo: string | null
  lastOk: number
  busy: boolean
  error: SyncError | null
}

const LS_SYNC = 'greek-learner-v2-sync'
const FILE = 'progress.json'
const API = 'https://api.github.com'
/** Practice is uploaded at most this often; leaving the app uploads straight away. */
const UPLOAD_DELAY = 2 * 60_000

// ───────────── GitHub ─────────────

export function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
}

export function fromBase64(b64: string): string {
  return new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)))
}

/** Accepts "owner/name" or a pasted repository link. */
export function normalizeRepo(input: string): string | null {
  const m = input.trim().match(/^(?:https?:\/\/)?(?:www\.)?(?:github\.com\/)?([\w-]+)\/([\w.-]+?)(?:\.git)?\/?$/)
  return m ? `${m[1]}/${m[2]}` : null
}

async function call(cfg: Pick<Config, 'token'>, path: string, init: RequestInit = {}, accept = 'application/vnd.github+json'): Promise<Response> {
  let res: Response
  try {
    res = await fetch(`${API}/repos/${path}`, {
      ...init,
      cache: 'no-store',
      headers: { Accept: accept, Authorization: `Bearer ${cfg.token}`, 'X-GitHub-Api-Version': '2022-11-28' },
      signal: AbortSignal.timeout(20_000),
    })
  } catch {
    throw new SyncFailure('offline')
  }
  if (res.status === 401) throw new SyncFailure('token')
  return res
}

/** Checks the repository before the first copy. A public one is refused: anybody could read the progress. */
async function checkRepo(cfg: Config): Promise<void> {
  const res = await call(cfg, cfg.repo)
  if (res.status === 404 || res.status === 403) throw new SyncFailure('repo')
  if (!res.ok) throw new SyncFailure('server')
  if (((await res.json()) as { private?: boolean }).private !== true) throw new SyncFailure('public')
}

async function download(cfg: Config): Promise<{ sha: string | undefined; progress: Progress | null }> {
  const path = `${cfg.repo}/contents/${FILE}`
  const res = await call(cfg, path)
  // The repository itself was checked when it was connected, so 404 means "no copy yet"… or lost access; the upload tells.
  if (res.status === 404) return { sha: undefined, progress: null }
  if (res.status === 403) throw new SyncFailure('repo')
  if (!res.ok) throw new SyncFailure('server')
  const body = (await res.json()) as { sha: string; content?: string; encoding?: string }
  let text: string
  if (body.encoding === 'base64' && body.content) text = fromBase64(body.content)
  else {
    // Files over 1 MB come without inline content.
    const raw = await call(cfg, path, {}, 'application/vnd.github.raw+json')
    if (!raw.ok) throw new SyncFailure('server')
    text = await raw.text()
  }
  const p = parseText(text)
  if (p.kind === 'ok') return { sha: body.sha, progress: p.progress }
  throw new SyncFailure(p.kind === 'newer' ? 'newer' : 'damaged')
}

/** Returns false when somebody else saved in the meantime and the round must be repeated. */
async function upload(cfg: Config, text: string, sha: string | undefined): Promise<boolean> {
  const res = await call(cfg, `${cfg.repo}/contents/${FILE}`, {
    method: 'PUT',
    body: JSON.stringify({ message: 'Progress', content: toBase64(text), ...(sha ? { sha } : {}) }),
  })
  if (res.ok) return true
  if (res.status === 409 || res.status === 422) return false
  if (res.status === 403) throw new SyncFailure('readonly')
  if (res.status === 404) throw new SyncFailure('repo')
  throw new SyncFailure('server')
}

/** One full round: download, merge, upload if something changed. Writes nothing once `active` says no. */
export async function exchange(cfg: Config, local: () => Progress, take: (remote: Progress) => Promise<void>, active = () => true): Promise<void> {
  for (let i = 0; i < 4; i++) {
    const { sha, progress } = await download(cfg)
    if (!active()) return
    if (progress) await take(progress)
    const text = serialize(local())
    if (!active() || (progress && serialize(progress) === text)) return
    if (await upload(cfg, text, sha)) return
  }
  throw new SyncFailure('server')
}

// ───────────── state ─────────────

function readConfig(): Config | null {
  try {
    const c = JSON.parse(localStorage.getItem(LS_SYNC) ?? 'null') as Partial<Config> | null
    if (c && typeof c.repo === 'string' && typeof c.token === 'string') return { repo: c.repo, token: c.token, lastOk: Number(c.lastOk) || 0 }
  } catch {
    /* unavailable or damaged: treated as not connected */
  }
  return null
}

let config: Config | null = null
let status: SyncStatus = { repo: null, lastOk: 0, busy: false, error: null }
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setTimeout> | undefined
let running: Promise<void> | undefined
let dirty = false

function setStatus(patch: Partial<SyncStatus>) {
  status = { ...status, ...patch }
  listeners.forEach((l) => l())
}

export const useSync = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => status,
  )

function saveConfig(c: Config | null) {
  config = c
  if (c) localStorage.setItem(LS_SYNC, JSON.stringify(c))
  else localStorage.removeItem(LS_SYNC)
}

/** Another window may have disconnected or connected something else; what is stored counts. */
function followStored() {
  const stored = readConfig()
  if (stored?.repo === config?.repo && stored?.token === config?.token) return
  config = stored
  setStatus({ repo: stored?.repo ?? null, lastOk: stored?.lastOk ?? 0, error: null })
}

async function round(cfg: Config): Promise<void> {
  clearTimeout(timer)
  timer = undefined
  setStatus({ busy: true })
  dirty = false
  try {
    const active = () => {
      followStored()
      return config === cfg
    }
    await exchange(cfg, getProgress, mergeRemote, active)
    // The learner may have disconnected or changed the repository while this was running.
    if (!active()) return
    const lastOk = Date.now()
    saveConfig({ ...cfg, lastOk })
    setStatus({ lastOk, error: null })
  } catch (e) {
    dirty = true
    if (!(e instanceof SyncFailure)) console.error('sync failed', e)
    if (config === cfg) setStatus({ error: e instanceof SyncFailure ? e.code : 'server' })
  } finally {
    setStatus({ busy: false })
  }
}

/** Copies now. Calls made while a copy is running share it. */
export function syncNow(): Promise<void> {
  followStored()
  if (!config) return Promise.resolve()
  const cfg = config
  return (running ??= round(cfg).finally(() => {
    running = undefined
    // A rejected key or a missing repository needs the learner; a bad connection only needs another try.
    if (dirty && (!status.error || status.error === 'offline' || status.error === 'server')) schedule()
  }))
}

function schedule() {
  dirty = true
  if (!config || timer !== undefined) return
  timer = setTimeout(() => {
    timer = undefined
    syncNow()
  }, UPLOAD_DELAY)
}

export async function connect(repoInput: string, token: string): Promise<void> {
  const repo = normalizeRepo(repoInput)
  if (!repo) throw new SyncFailure('format')
  // Pasted text can carry invisible characters, which would make every request fail as if there were no connection.
  const clean = token.replace(/[\s\u200b-\u200d\u2060\ufeff]/g, '')
  if (!/^\w+$/.test(clean)) throw new SyncFailure('token')
  await running
  const cfg: Config = { repo, token: clean, lastOk: 0 }
  await checkRepo(cfg)
  // Only remembered once a full round has worked, so "connected" always means the copy exists.
  // The same repository with a new key is not a first contact: a reset made since then still counts.
  await exchange(cfg, getProgress, readConfig()?.repo.toLowerCase() === repo.toLowerCase() ? mergeRemote : joinRemote)
  const lastOk = Date.now()
  saveConfig({ ...cfg, lastOk })
  setStatus({ repo, lastOk, error: null })
}

export function disconnect() {
  clearTimeout(timer)
  timer = undefined
  saveConfig(null)
  setStatus({ repo: null, lastOk: 0, error: null })
}

const LS_REMIND = 'greek-learner-v2-remind'
const REMIND_AGAIN = 14 * 86_400_000

/** Without an online copy the learner is reminded now and then, until one is connected. */
export function shouldRemind(s: SyncStatus, now = Date.now()): boolean {
  if (s.repo !== null) return false
  try {
    return now - (Number(localStorage.getItem(LS_REMIND)) || 0) > REMIND_AGAIN
  } catch {
    return false
  }
}

export function remindLater() {
  try {
    localStorage.setItem(LS_REMIND, String(Date.now()))
  } catch {
    /* then it simply asks again next time */
  }
  setStatus({})
}

/** Problems that only a new key or another repository can solve. */
export const needsNewKey = (e: SyncError | null) => e === 'token' || e === 'repo' || e === 'readonly'

const STALE = 3 * 86_400_000

/** True when copies have stopped and will not resume by themselves, or have been failing for days. */
export const needsAttention = (s: SyncStatus, now = Date.now()) =>
  s.repo !== null && s.error !== null && ((s.error !== 'offline' && s.error !== 'server') || now - s.lastOk > STALE)

let started = false
export function initSync() {
  if (started) return
  started = true
  config = readConfig()
  setStatus({ repo: config?.repo ?? null, lastOk: config?.lastOk ?? 0 })
  onChange(schedule)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' || dirty) syncNow()
  })
  window.addEventListener('storage', (e) => e.key === LS_SYNC && followStored())
  window.addEventListener('online', () => syncNow())
  syncNow()
}
