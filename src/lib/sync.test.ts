import { beforeEach, describe, expect, it, vi } from 'vitest'
import { emptyProgress, merge, parseText, serialize, type Progress } from './progress'
import { exchange, fromBase64, normalizeRepo, toBase64 } from './sync'

/** A stand-in for the GitHub contents API with its real conflict rules. */
let file: { sha: string; text: string } | null
let puts: number
let beforePut: (() => void) | null
let failWith: number | null

const json = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status })

beforeEach(() => {
  file = null
  puts = 0
  beforePut = null
  failWith = null
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    if (failWith) return json(failWith)
    if (init.method !== 'PUT') return file ? json(200, { sha: file.sha, encoding: 'base64', content: toBase64(file.text).replace(/(.{60})/g, '$1\n') }) : json(404)
    beforePut?.()
    beforePut = null
    const body = JSON.parse(String(init.body)) as { content: string; sha?: string }
    if (file && !body.sha) return json(422)
    if (file && body.sha !== file.sha) return json(409)
    file = { sha: `s${++puts}`, text: fromBase64(body.content) }
    return json(200)
  })
})

const cfg = { repo: 'me/p', token: 't', lastOk: 0 }
const withItem = (k: string, at: number): Progress => ({ ...emptyProgress(), items: { [k]: { box: 1, due: 1, right: 1, wrong: 0, last: at, at } } })
const device = (p: Progress) => {
  const d = { p, run: () => exchange(cfg, () => d.p, async (r) => void (d.p = merge(d.p, r))) }
  return d
}
const online = () => {
  const p = parseText(file!.text)
  return p.kind === 'ok' ? Object.keys(p.progress.items).sort() : p.kind
}

describe('online copy', () => {
  it('encodes Greek text', () => {
    const s = 'w:το ψυγείο — ' + 'ά'.repeat(50_000)
    expect(fromBase64(toBase64(s))).toBe(s)
  })

  it('understands a pasted link', () => {
    for (const s of ['me/greek-progress', ' https://github.com/me/greek-progress/ ', 'github.com/me/greek-progress.git']) expect(normalizeRepo(s)).toBe('me/greek-progress')
    expect(normalizeRepo('greek-progress')).toBeNull()
    expect(normalizeRepo('https://example.com/me/x/y')).toBeNull()
  })

  it('creates the copy, then uploads only real changes', async () => {
    const a = device(withItem('w:a', 5))
    await a.run()
    await a.run()
    expect(puts).toBe(1)
    expect(online()).toEqual(['w:a'])
  })

  it('restores a new empty phone instead of wiping the copy', async () => {
    await device(withItem('w:a', 5)).run()
    const fresh = device(emptyProgress())
    await fresh.run()
    expect(Object.keys(fresh.p.items)).toEqual(['w:a'])
    expect(online()).toEqual(['w:a'])
    expect(puts).toBe(1)
  })

  it('repeats the round when another device saved in between', async () => {
    const a = device(withItem('w:a', 5))
    await a.run()
    a.p = merge(a.p, withItem('w:b', 6))
    beforePut = () => (file = { sha: 'other', text: serialize(merge(withItem('w:a', 5), withItem('w:c', 7))) })
    await a.run()
    expect(online()).toEqual(['w:a', 'w:b', 'w:c'])
  })

  it('never overwrites a copy it cannot read', async () => {
    for (const [text, code] of [['oops', 'damaged'], ['{"v":3}', 'newer']]) {
      file = { sha: 'x', text }
      await expect(device(withItem('w:a', 5)).run()).rejects.toMatchObject({ code })
      expect(file.text).toBe(text)
    }
  })

  it('names the problem', async () => {
    for (const [status, code] of [[401, 'token'], [403, 'repo'], [500, 'server']] as const) {
      failWith = status
      await expect(device(emptyProgress()).run()).rejects.toMatchObject({ code })
    }
    vi.stubGlobal('fetch', async () => { throw new TypeError('network') })
    await expect(device(emptyProgress()).run()).rejects.toMatchObject({ code: 'offline' })
  })
})

describe('background copying', () => {
  let ls: Map<string, string>
  const KEY = 'greek-learner-v2-sync'

  /** The real module with a stand-in store, as one open window. */
  async function window_() {
    vi.resetModules()
    let change = () => {}
    const box = { p: withItem('w:a', 5) }
    const take = async (r: Progress) => void (box.p = merge(box.p, r))
    vi.doMock('./store', () => ({ getProgress: () => box.p, mergeRemote: take, joinRemote: take, onChange: (f: () => void) => (change = f) }))
    const sync = await import('./sync')
    sync.initSync()
    await sync.syncNow()
    return { sync, box, answer: (k: string, at: number) => { box.p = merge(box.p, withItem(k, at)); change() } }
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    ls = new Map([[KEY, JSON.stringify(cfg)]])
    vi.stubGlobal('localStorage', { getItem: (k: string) => ls.get(k) ?? null, setItem: (k: string, v: string) => ls.set(k, v), removeItem: (k: string) => ls.delete(k) })
    vi.stubGlobal('document', { addEventListener: () => {}, visibilityState: 'visible' })
    vi.stubGlobal('window', { addEventListener: () => {} })
    return () => {
      vi.useRealTimers()
      vi.doUnmock('./store')
    }
  })

  it('uploads practice by itself and tries again after a bad connection', async () => {
    const w = await window_()
    expect(puts).toBe(1)
    failWith = 500
    w.answer('w:b', 6)
    await vi.advanceTimersByTimeAsync(121_000)
    expect(puts).toBe(1)
    failWith = null
    await vi.advanceTimersByTimeAsync(121_000)
    expect(online()).toEqual(['w:a', 'w:b'])
  })

  it('writes nothing after disconnecting, not even from a running round', async () => {
    const w = await window_()
    w.answer('w:b', 6)
    const running = w.sync.syncNow()
    w.sync.disconnect()
    await running
    expect(puts).toBe(1)
    expect(ls.has(KEY)).toBe(false)
  })

  it('another window does not bring a removed key back', async () => {
    const a = await window_()
    const b = await window_()
    a.sync.disconnect()
    b.answer('w:b', 6)
    await b.sync.syncNow()
    expect(ls.has(KEY)).toBe(false)
    expect(puts).toBe(1)
  })

  it('asks for attention only when copies will not resume by themselves', async () => {
    const { sync } = await window_()
    const s = { repo: 'me/p', lastOk: 1000, busy: false, error: null }
    expect(sync.needsAttention(s, 9e12)).toBe(false)
    expect(sync.needsAttention({ ...s, error: 'token' }, 2000)).toBe(true)
    expect(sync.needsAttention({ ...s, error: 'offline' }, 2000)).toBe(false)
    expect(sync.needsAttention({ ...s, error: 'offline' }, 9e12)).toBe(true)
  })

  it('cleans a pasted key and explains a wrong one', async () => {
    const { sync } = await window_()
    await expect(sync.connect('greek-progress', 'x')).rejects.toMatchObject({ code: 'format' })
    await expect(sync.connect('me/p', 'ключ')).rejects.toMatchObject({ code: 'token' })
  })
})
