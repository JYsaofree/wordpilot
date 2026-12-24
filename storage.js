import { initial } from './engine.js'

let db, pending, committed
const recoveryKey = 'vocabulary-garden:pending'
const writer = Math.random().toString(36).slice(2)

// An immediate reload can cancel an IndexedDB request before it reaches put().
// Only journal outstanding writes, and only replay them against the same history.
export function flushPending() {
  if (!pending) return
  try {
    localStorage.setItem(recoveryKey, JSON.stringify({ committed, pending }))
  } catch {
    // IndexedDB is still the primary store when local storage is unavailable.
  }
}
export async function load() {
  db = await new Promise((resolve, reject) => {
    const req = indexedDB.open('vocabulary-garden', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('local')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  let recovery
  try {
    recovery = JSON.parse(localStorage.getItem(recoveryKey))
  } catch {
    recovery = null
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction('local', 'readwrite')
    const store = tx.objectStore('local')
    const req = store.get('progress')
    let state
    req.onsuccess = () => {
      state = req.result || initial()
      if (
        recovery?.pending?.revision > state.revision &&
        (recovery.committed === state.revision || recovery.pending.writer === state.writer)
      ) {
        state = recovery.pending
        store.put(state, 'progress')
      }
    }
    tx.oncomplete = () => {
      committed = state.revision
      if (recovery) {
        try {
          if (localStorage.getItem(recoveryKey) === JSON.stringify(recovery))
            localStorage.removeItem(recoveryKey)
        } catch {}
      }
      resolve(state)
    }
    tx.onabort = () => reject(tx.error)
  })
}

// Transactions serialize competing tabs. Abort stale writes rather than losing newer progress.
export function save(s, onError) {
  const tx = db.transaction('local', 'readwrite')
  const store = tx.objectStore('local')
  const request = store.get('progress')
  const previous = s.revision++
  s.writer = writer
  const snapshot = structuredClone(s)
  pending = snapshot
  let conflict = false
  request.onsuccess = () => {
    if ((request.result?.revision || 0) !== previous) {
      conflict = true
      tx.abort()
    } else store.put(snapshot, 'progress')
  }
  tx.oncomplete = () => {
    committed = snapshot.revision
    if (pending === snapshot) pending = null
  }
  tx.onabort = () => {
    pending = null
    onError(
      conflict ? '其他标签页已更新学习记录，请刷新后继续。' : '写入失败，请检查浏览器存储空间。',
    )
  }
}
