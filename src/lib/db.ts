/** IndexedDB access. Version 2 has its own database; the version 1 database is only ever read. */

const DB = 'greek-learner-v2'
const KV = 'kv'
const SNAPSHOTS = 'snapshots'
const V1_DB = 'greek-learner'
const TIMEOUT = 4000

class TimeoutError extends Error {}

export const KEY_PROGRESS = 'progress'
export const KEY_META = 'meta'
export const KEY_V1_ARCHIVE = 'v1-archive'

function open(name: string, stores: string[]): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name, 1)
    let late = false
    // Browsers sometimes never answer an open request; without a limit the app would hang on its splash screen.
    const timer = setTimeout(() => {
      late = true
      reject(new TimeoutError(`opening ${name} timed out`))
    }, TIMEOUT)
    req.onupgradeneeded = () => stores.forEach((s) => req.result.createObjectStore(s))
    req.onsuccess = () => {
      clearTimeout(timer)
      if (late) req.result.close()
      else resolve(req.result)
    }
    req.onerror = () => {
      clearTimeout(timer)
      reject(req.error)
    }
  })
}

/** Runs one transaction. `work` queues requests and returns a getter for the result, read after the commit. */
async function run<T>(name: string, stores: string[], use: string, mode: IDBTransactionMode, work: (s: IDBObjectStore) => () => T): Promise<T> {
  const db = await open(name, stores)
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(use, mode)
      const timer = setTimeout(() => {
        reject(new TimeoutError(`${name} timed out`))
        try {
          tx.abort()
        } catch {
          /* already finished */
        }
      }, TIMEOUT)
      const fail = () => {
        clearTimeout(timer)
        reject(tx.error ?? new Error('transaction aborted'))
      }
      tx.onerror = fail
      // Quota and storage-pressure failures abort without an error event.
      tx.onabort = fail
      const result = work(tx.objectStore(use))
      tx.oncomplete = () => {
        clearTimeout(timer)
        resolve(result())
      }
    })
  } finally {
    db.close()
  }
}

const V2 = [KV, SNAPSHOTS]

async function retry<T>(f: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await f()
    } catch (e) {
      if (i === 2 || e instanceof TimeoutError) throw e
      await new Promise((r) => setTimeout(r, 150 * (i + 1)))
    }
  }
}

const get = (name: string, stores: string[], key: string) =>
  retry(() =>
    run<unknown>(name, stores, KV, 'readonly', (s) => {
      const req = s.get(key)
      return () => req.result
    }),
  )

export const readKv = (key: string) => get(DB, V2, key)
export const readV1 = () => get(V1_DB, [KV], 'progress')

export const writeKv = (key: string, value: unknown) =>
  run<void>(DB, V2, KV, 'readwrite', (s) => {
    s.put(value, key)
    return () => undefined
  })

/**
 * Replaces a value based on what is stored right now, in one transaction, so nothing can slip in between.
 * `change` returns the entries to write.
 */
export const updateKv = (key: string, change: (stored: unknown) => Record<string, unknown>) =>
  run<void>(DB, V2, KV, 'readwrite', (s) => {
    const req = s.get(key)
    req.onsuccess = () => {
      for (const [k, v] of Object.entries(change(req.result))) s.put(v, k)
    }
    return () => undefined
  })

export const readSnapshots = () =>
  run<{ id: string; value: unknown }[]>(DB, V2, SNAPSHOTS, 'readonly', (s) => {
    const keys = s.getAllKeys()
    const values = s.getAll()
    return () => keys.result.map((k, i) => ({ id: String(k), value: values.result[i] as unknown }))
  })

export const snapshotIds = () =>
  run<string[]>(DB, V2, SNAPSHOTS, 'readonly', (s) => {
    const keys = s.getAllKeys()
    return () => keys.result.map(String)
  })

export const writeSnapshot = (id: string, value: unknown, remove: readonly string[]) =>
  run<void>(DB, V2, SNAPSHOTS, 'readwrite', (s) => {
    s.put(value, id)
    remove.forEach((r) => s.delete(r))
    return () => undefined
  })
