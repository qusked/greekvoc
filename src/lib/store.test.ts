import { IDBFactory } from 'fake-indexeddb'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** Browser storage that survives `open()`, which stands for closing the app and opening it again. */
let ls: Map<string, string>
let lsBroken = false

beforeEach(() => {
  vi.useRealTimers()
  vi.stubGlobal('indexedDB', new IDBFactory())
  ls = new Map()
  lsBroken = false
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => ls.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (lsBroken) throw new Error('quota')
      ls.set(k, v)
    },
    removeItem: (k: string) => ls.delete(k),
  })
  vi.stubGlobal('document', { addEventListener: () => {}, visibilityState: 'visible' })
  vi.stubGlobal('window', { addEventListener: () => {} })
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

async function open(force = false) {
  vi.resetModules()
  const store = await import('./store')
  const db = await import('./db')
  await store.initStore(force)
  return { ...store, db }
}

const settle = () => new Promise((r) => setTimeout(r, 60))
// Saves still running must not land in the next test's storage.
afterEach(settle)
type App = Awaited<ReturnType<typeof open>>
const close = async (app: App) => {
  app.flush()
  await settle()
}

const v1 = (rev: number, n: number, extra: Record<string, unknown> = {}) => ({
  v: 1,
  rev,
  items: Object.fromEntries(Array.from({ length: n }, (_, i) => [`w:${i}`, { box: 4, due: 30_000, right: 4, wrong: 1, last: 1000 + i }])),
  days: { '2026-12-01': { n: 5 * n, ok: 4 * n } },
  settings: { goal: 80, tenses: ['pres'], reverseShare: 0.5 },
  ...extra,
})

function putRaw(name: string, stores: string[], key: string, value: unknown) {
  return new Promise<void>((resolve, reject) => {
    const req = indexedDB.open(name, 1)
    req.onupgradeneeded = () => stores.forEach((s) => req.result.createObjectStore(s))
    req.onerror = () => reject(req.error)
    req.onsuccess = () => {
      const tx = req.result.transaction('kv', 'readwrite')
      tx.objectStore('kv').put(value, key)
      tx.oncomplete = () => {
        req.result.close()
        resolve()
      }
    }
  })
}
const putV1 = (value: unknown) => putRaw('greek-learner', ['kv'], 'progress', value)
const putV2 = (value: unknown) => putRaw('greek-learner-v2', ['kv', 'snapshots'], 'progress', value)
const items = (app: App) => Object.keys(app.getProgress().items).length

describe('upgrade from version 1', () => {
  it('takes everything over and leaves the old records untouched', async () => {
    const old = v1(500, 300)
    await putV1(old)
    ls.set('greek-learner-progress', JSON.stringify(old))
    const app = await open()
    expect(items(app)).toBe(300)
    expect(app.getProgress().days).toEqual(old.days)
    expect(app.getProgress().settings).toEqual(old.settings)
    app.answer('w:0', false)
    await close(app)
    expect(await app.db.readV1()).toEqual(old)
    expect(ls.get('greek-learner-progress')).toBe(JSON.stringify(old))
    expect(await app.db.readKv('v1-archive')).toMatchObject({ idb: old })

    const again = await open()
    expect(items(again)).toBe(300)
    expect(again.getProgress().items['w:0'].box).toBe(0)
    expect(again.getProgress().days['2026-12-01'].n).toBe(1500)
  })

  it('prefers the newer of the two old copies', async () => {
    await putV1(v1(5, 10))
    ls.set('greek-learner-progress', JSON.stringify(v1(9, 12)))
    expect(items(await open())).toBe(12)
  })

  it('picks up answers given in the old version afterwards, without counting twice', async () => {
    await putV1(v1(5, 10))
    const app = await open()
    app.answer('w:new', true)
    await close(app)
    await putV1(v1(8, 11, { days: { '2026-12-01': { n: 53, ok: 41 } } }))
    const again = await open()
    expect(items(again)).toBe(12)
    expect(again.getProgress().days['2026-12-01'].n).toBe(53)
  })

  it('starts empty only when nothing was ever saved', async () => {
    const app = await open()
    expect(items(app)).toBe(0)
    app.answer('w:a', true)
    await close(app)
    expect(items(await open())).toBe(1)
  })
})

describe('trouble', () => {
  it('refuses to start empty when the only copy cannot be read, and a forced start erases nothing', async () => {
    await putV2(JSON.parse(JSON.stringify({ v: 2, epoch: 0, items: v1(1, 50).items, gone: {}, logs: { d: v1(1, 50).days }, settings: {}, settingsAt: 0 })))
    const real = indexedDB
    const broken = { open: () => { throw new Error('storage is busy') } }
    vi.stubGlobal('indexedDB', broken)
    await expect(open()).rejects.toMatchObject({ reason: 'unreadable' })

    const app = await open(true)
    expect(items(app)).toBe(0)
    vi.stubGlobal('indexedDB', real)
    app.answer('w:new', true)
    app.flush()
    await vi.waitFor(() => expect(items(app)).toBe(51))
    expect(items(await open())).toBe(51)
  })

  it('does not touch progress written by a newer version', async () => {
    const future = { v: 3, anything: true }
    await putV2(future)
    await expect(open()).rejects.toMatchObject({ reason: 'newer' })
    const db = await import('./db')
    expect(await db.readKv('progress')).toEqual(future)
  })

  it('sets a damaged record aside instead of overwriting it', async () => {
    ls.set('greek-learner-v2-progress', '{"v":2,"items":{"w:a"')
    await expect(open()).rejects.toMatchObject({ reason: 'damaged' })
    const app = await open(true)
    app.answer('w:new', true)
    await close(app)
    expect(ls.get('greek-learner-v2-damaged')).toBe('{"v":2,"items":{"w:a"')
    expect(items(await open())).toBe(1)
  })

  it('uses the good copy when the other one is damaged', async () => {
    const app = await open()
    app.answer('w:a', true)
    await close(app)
    ls.set('greek-learner-v2-progress', 'garbage')
    expect(items(await open())).toBe(1)
  })

  it('reports when nothing can be saved, and recovers', async () => {
    const app = await open()
    const real = indexedDB
    vi.stubGlobal('indexedDB', { open: () => { throw new Error('no') } })
    lsBroken = true
    app.answer('w:a', true)
    await close(app)
    expect(vi.mocked(console.error)).toHaveBeenCalledWith('save failed', expect.anything())
    vi.stubGlobal('indexedDB', real)
    lsBroken = false
    app.answer('w:b', true)
    await close(app)
    expect(items(await open())).toBe(2)
  })
})

describe('found in review', () => {
  const record = (n: number) => ({ v: 2, epoch: 0, items: v1(1, n).items, gone: {}, logs: { d: v1(1, n).days }, settings: {}, settingsAt: 0 })
  const noDb = { open: () => { throw new Error('storage is busy') } }

  it('a reset or restore after a forced start first snapshots what was unreadable', async () => {
    await putV2(record(22))
    const real = indexedDB
    vi.stubGlobal('indexedDB', noDb)
    const app = await open(true)
    await expect(app.resetAll()).rejects.toThrow()
    vi.stubGlobal('indexedDB', real)
    await app.resetAll()
    await close(app)
    expect((await app.listSnapshots())[0].items).toBe(22)
    expect(items(await open())).toBe(0)
  })

  it('does not show old version 1 progress when the present one is unreadable', async () => {
    ls.set('greek-learner-progress', JSON.stringify(v1(5, 10)))
    vi.stubGlobal('indexedDB', noDb)
    await expect(open()).rejects.toMatchObject({ reason: 'unreadable' })
  })

  it('takes version 1 over again when the first save failed', async () => {
    await putV1(v1(5, 10))
    const real = indexedDB
    const app = await open()
    await settle()
    // The upgrade left only its small note behind, not the progress itself.
    const metaText = ls.get('greek-learner-v2-meta')!
    ls.clear()
    ls.set('greek-learner-v2-meta', metaText)
    await new Promise((r) => (real.deleteDatabase('greek-learner-v2').onsuccess = r))
    expect(items(app)).toBe(10)
    expect(items(await open())).toBe(10)
  })

  it('keeps the snapshot it has just taken, even if the clock used to be ahead', async () => {
    const app = await open()
    app.answer('w:a', true)
    const later = Date.now() + 9e9
    for (let i = 0; i < 5; i++) await app.db.writeSnapshot(`p:${later + i}`, { at: later, text: '{}' }, [])
    await app.resetAll()
    expect((await app.listSnapshots()).some((s) => s.id.startsWith('p:') && s.items === 1)).toBe(true)
  })

  it('resets items that were stamped in the future', async () => {
    const r = record(2)
    for (const i of Object.values(r.items)) (i as { at?: number }).at = Date.now() + 1e8
    await putV2(r)
    const app = await open()
    await app.resetAll()
    await close(app)
    expect(items(await open())).toBe(0)
  })

  it('saves on leaving when an earlier save had failed', async () => {
    const app = await open()
    const real = indexedDB
    vi.stubGlobal('indexedDB', noDb)
    lsBroken = true
    app.answer('w:a', true)
    await close(app)
    vi.stubGlobal('indexedDB', real)
    lsBroken = false
    await close(app)
    expect(items(await open())).toBe(1)
  })

  it('joining an online copy keeps both sides, whichever was reset', async () => {
    const { parse } = await import('./progress')
    for (const remoteEpoch of [0, Date.now() + 1e6]) {
      vi.stubGlobal('indexedDB', new IDBFactory())
      ls.clear()
      const app = await open()
      app.answer('w:mine', true)
      if (!remoteEpoch) {
        await app.resetAll()
        app.answer('w:mine', true)
      }
      const remote = parse({ ...record(20), epoch: remoteEpoch })
      if (remote.kind !== 'ok') throw new Error()
      await app.joinRemote(remote.progress)
      await close(app)
      expect(items(await open())).toBe(21)
    }
  })

  it('imports the rescue file', async () => {
    await putV1(v1(5, 10))
    const app = await open()
    await settle()
    const { parseFile } = await import('./progress')
    const dump = JSON.parse(await app.rawDump())
    for (const d of [dump, { ...dump, idb: 'x', ls: '{' }, { ...dump, idb: null, ls: null, snapshots: { error: 'x' } }]) {
      const p = parseFile(JSON.stringify(d))
      expect(p.kind === 'ok' && Object.keys(p.progress.items).length).toBe(10)
    }
    expect(parseFile('{"a":1}').kind).toBe('bad')
  })
})

describe('two windows', () => {
  it('keeps the answers of both', async () => {
    const a = await open()
    const b = await open()
    a.answer('w:a', true)
    b.answer('w:b', true)
    await close(a)
    await close(b)
    a.answer('w:c', true)
    await close(a)
    expect(Object.keys((await open()).getProgress().items).sort()).toEqual(['w:a', 'w:b', 'w:c'])
  })
})

describe('snapshots, reset and import', () => {
  it('can undo a reset', async () => {
    await putV1(v1(5, 10))
    const app = await open()
    await settle()
    await app.resetAll()
    await close(app)
    const empty = await open()
    expect(items(empty)).toBe(0)
    expect(empty.getProgress().settings.goal).toBe(80)
    const [last] = await empty.listSnapshots()
    expect(last).toMatchObject({ items: 10, answers: 50 })
    await empty.restoreSnapshot(last.id)
    await close(empty)
    const back = await open()
    expect(items(back)).toBe(10)
    expect(back.getProgress().days['2026-12-01'].n).toBe(50)
  })

  it('imports an old backup into existing progress, even after a reset', async () => {
    const app = await open()
    app.answer('w:0', true)
    app.answer('w:mine', true)
    const { parse } = await import('./progress')
    const file = parse(v1(5, 10))
    if (file.kind !== 'ok') throw new Error()
    await app.importProgress(file.progress)
    expect(items(app)).toBe(11)
    expect(app.getProgress().items['w:0'].box).toBe(file.progress.items['w:0'].box)
    await app.resetAll()
    await app.importProgress(file.progress)
    await close(app)
    expect(items(await open())).toBe(10)
  })

  it('does not undo a reset or "not known after all" when an older backup comes back', async () => {
    const app = await open()
    for (const k of ['w:a', 'w:b']) {
      app.answer(k, true)
      app.setKnown(k, true)
    }
    const { parseText, serialize } = await import('./progress')
    const file = parseText(serialize(app.getProgress()))
    if (file.kind !== 'ok') throw new Error()
    app.resetItem('w:a')
    app.answer('w:a', true)
    app.setKnown('w:b', false)
    await app.importProgress(file.progress)
    expect(app.getProgress().items['w:a']).toMatchObject({ box: 1, right: 1 })
    expect(app.getProgress().items['w:b'].box).toBe(1)
    expect(app.getProgress().items['w:b'].known).toBeUndefined()
  })

  it('takes one snapshot a day', async () => {
    await putV1(v1(5, 10))
    await open()
    await settle()
    const app = await open()
    await settle()
    expect(await app.listSnapshots()).toHaveLength(1)
  })

  it('remembers a word sent back to new, and undoing "I know this"', async () => {
    const app = await open()
    app.answer('w:a', true)
    app.setKnown('w:b', true)
    await close(app)
    app.resetItem('w:a')
    app.setKnown('w:b', false)
    await close(app)
    const again = await open()
    expect(Object.keys(again.getProgress().items)).toEqual(['w:b'])
    expect(again.getProgress().items['w:b'].known).toBeUndefined()
  })
})
