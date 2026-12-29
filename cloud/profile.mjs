import { createBridge, exchange, newReplica, resolveConflict } from './sync.mjs?v=37recall3'
const copy = structuredClone

// Isolate cached data and pending requests by account. Never use the guest database.
export async function openDisk(id) {
  if (!/^[a-f\d-]{36}$/i.test(id)) throw Error('账号标识无效')
  if (!navigator.locks) throw Error('需要支持 Web Locks 的浏览器')
  const name = 'yaji.cloud.v1.' + id
  let release
  await new Promise((resolve, reject) => {
    navigator.locks
      .request(name, { ifAvailable: true }, (lock) => {
        if (!lock) {
          reject(Error('其他标签页正在同步'))
          return
        }
        return new Promise((done) => {
          release = done
          resolve()
        })
      })
      .catch(reject)
  })
  let db
  try {
    db = await new Promise((resolve, reject) => {
      const req = indexedDB.open(name, 1)
      req.onupgradeneeded = () => req.result.createObjectStore('profile')
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
  } catch (e) {
    release()
    throw e
  }
  const txn = (write) =>
    new Promise((resolve, reject) => {
      const tx = db.transaction('profile', write ? 'readwrite' : 'readonly')
      const store = tx.objectStore('profile')
      let view, meta
      if (write) for (const [k, v] of Object.entries(write)) store.put(v, k)
      else {
        view = store.get('view')
        meta = store.get('meta')
      }
      tx.oncomplete = () => resolve(write ? undefined : { view: view.result, meta: meta.result })
      tx.onabort = () => reject(tx.error || Error('账户缓存写入失败'))
    })
  const journal = name + '.pending'
  const disk = {
    async load(validate) {
      const state = await txn()
      let saved
      try {
        saved = JSON.parse(localStorage.getItem(journal))
      } catch {}
      const applied = saved?.applied
      const pending = applied ? saved.view : saved
      const rep = state.meta?.rep
      if (
        rep?.owner === id && rep.protocol === 1 &&
        Number.isSafeInteger(pending?.revision) && pending.revision > state.view?.revision &&
        (!applied || (applied.device === rep.device && applied.cursor === rep.cursor &&
          rep.ready && !rep.pending.length && !rep.conflict))
      ) {
        // Never replace a usable view with an unreadable journal. Keep both
        // copies if this version cannot validate the pending edit.
        const update = { view: pending }
        try {
          if (validate) update.view = validate(pending)
        } catch {
          return state
        }
        if (applied && state.meta.submitted) {
          // The view already includes this durable pull. Retrying against
          // submitted would treat the remote answers as new local answers.
          update.meta = finishPull(state.meta, applied.at)
        }
        await txn(update)
        Object.assign(state, update)
      }
      try {
        localStorage.removeItem(journal)
      } catch {}
      return state
    },
    put: txn,
    journal(view, final) {
      // A page can close after rendering a pull but before the final commit.
      // The full replica is already on disk, so journal only its identity.
      const saved = final ? {
        view, applied: { device: final.rep.device, cursor: final.rep.cursor, at: final.at },
      } : view
      try {
        localStorage.setItem(journal, JSON.stringify(saved))
      } catch {}
    },
    close() {
      db.close()
      release()
    },
  }
  return disk
}

function finishPull(meta, at = Date.now()) {
  return { ...meta, rep: { ...meta.rep, notice: null }, submitted: null, at }
}

export async function createProfile({ api, disk, engine, dict }) {
  const b = createBridge(engine, dict)
  let { view, meta } = await disk.load((s) => engine.validate(s, dict))
  if (!meta) {
    if (view) throw Error('账户缓存缺少版本记录')
    // No writable local profile until the very first pull has completed.
    const rep = await exchange(newReplica(api.owner), api, async () => {})
    meta = { rep, submitted: null, at: Date.now() }
    view = b.current(rep)
    await disk.put({ meta, view })
  }
  if (meta.rep.owner !== api.owner || meta.rep.protocol !== 1 || !view)
    throw Error('账户缓存不匹配')
  view = engine.validate(copy(view), dict)
  let clean = !meta.submitted && sameStudy(view, b.current(meta.rep))
  let inflight = null,
    broken = false,
    closed = false,
    committing = null,
    latest = null
  const assertActive = () => {
    if (broken || closed) throw Error('账户存储不可用')
  }
  async function put(x) {
    assertActive()
    try {
      await disk.put(x)
    } catch (e) {
      broken = true
      throw e
    }
  }
  async function save(s) {
    assertActive()
    s.revision = (view.revision || 0) + 1
    clean = false
    view = copy(s)
    // A save made from the newly applied view must commit its sync base
    // too, even if the preceding transaction aborts.
    const pending = (latest = committing ? { view, meta: committing } : { view })
    await put(pending)
    if (pending === latest) latest = null
  }
  async function persistRep(rep, submitted = meta.submitted) {
    const next = { ...meta, rep, submitted }
    await put({ meta: next })
    meta = next
  }
  async function sync({ safe = () => true, apply = () => {}, choice, importState } = {}) {
    assertActive()
    if (choice) {
      const next = resolveConflict(meta.rep, choice)
      await persistRep(next)
    }
    if (meta.rep.conflict) return 'conflict'
    if (importState) {
      if (
        !api ||
        meta.rep.cursor ||
        meta.submitted ||
        meta.rep.pending.length ||
        b.stage(meta.rep, view).pending.length
      )
        throw Error('只有空账号可导入游客进度')
      // Another device may have written between preview and consent. Recheck
      // before staging anything, and cancel if the user already resumed study.
      const remote = await exchange(meta.rep, api, async () => {})
      assertActive()
      if (remote.cursor !== 0) throw Error('云端已有进度，请先同步')
      if (!safe() || b.stage(meta.rep, view).pending.length) throw Error('请重新预览游客记录')
      const state = engine.validate(copy(importState), dict)
      // Import only the learning fields understood by the bridge, without local writer metadata.
      state.revision = view.revision + 1
      delete state.writer
      // Keep the guest candidate in the outbox only. The displayed profile must
      // remain independent until the server confirms exclusive first import.
      const next = { ...meta, rep: b.stage(meta.rep, state, { mode: 'import' }), submitted: copy(view) }
      await put({ meta: next })
      meta = next
    }
    for (let round = 0; round < 5; round++) {
      if (clean && !meta.submitted && meta.rep.ready && !meta.rep.pending.length && !meta.rep.notice) {
        // A read-only poll needs no outbox. Save the original view with any
        // cursor advance so edits made during the pull can still be rebased.
        const before = view, cursor = meta.rep.cursor
        await exchange(meta.rep, api, async (rep) => {
          if (rep.cursor !== cursor) await persistRep(rep, before)
        })
        assertActive()
        if (!meta.submitted) {
          if (view !== before) continue
          const next = { ...meta, at: Date.now() }
          await put({ meta: next })
          meta = next
          return 'synced'
        }
      } else {
        if (!meta.submitted) await persistRep(b.stage(meta.rep, view), copy(view))
        // Commit the queue before upload and checkpoint its receipts with the cursor.
        await exchange(meta.rep, api, persistRep)
      }
      assertActive()
      if (meta.rep.conflict) return 'conflict'
      // The learner may have kept typing after an interrupted upload. Count only the new delta.
      const follow = b.stage(meta.rep, view, { since: meta.submitted })
      if (follow.pending.length) {
        const next = { ...meta, rep: follow, submitted: copy(view) }
        await put({ meta: next })
        meta = next
        continue
      }
      // Uploading while the learner is active is safe. Applying a remote
      // queue while an answer or note is on screen would rewind that UI.
      // When settings opens during an empty pull there is no lesson to replace.
      // Finish that no-op so it cannot hide the guest preview button.
      if (!safe() && meta.rep.cursor !== 0) return 'deferred'
      const merged = b.current(meta.rep)
      merged.revision = view.revision + 1
      const changed = !sameStudy(view, merged)
      const notice = meta.rep.notice
      const final = finishPull(meta)
      committing = final
      view = merged
      clean = true
      const commit = put({ meta: final, view })
      if (changed) apply(copy(view))
      await commit
      meta = final
      committing = null
      return notice || (changed ? 'updated' : 'synced')
    }
    return 'deferred'
  }
  const methods = {
    get current() {
      return copy(view)
    },
    get conflict() {
      return copy(meta.rep.conflict)
    },
    get at() {
      return meta.at
    },
    get pending() {
      return !!meta.submitted || (!clean && !sameStudy(view, b.current(meta.rep)))
    },
    // Keep the first-write warning active even while a background pull blocks import.
    get emptyForCopy() {
      return meta.rep.cursor === 0 && !meta.rep.pending.length && sameStudy(view, b.current(meta.rep))
    },
    get canImport() {
      return (
        !inflight &&
        !meta.submitted &&
        meta.rep.cursor === 0 &&
        !meta.rep.pending.length &&
        !b.stage(meta.rep, view).pending.length
      )
    },
    get busy() {
      return !!inflight
    },
    save,
    flush() {
      if (latest) disk.journal(latest.view, latest.meta)
    },
    sync(opts = {}) {
      if (inflight) return Promise.reject(Error('同步正在进行'))
      inflight = sync(opts).finally(() => {
        inflight = null
      })
      return inflight
    },
    async checkpoint() {
      assertActive()
      return api.rpc('yaji_checkpoint')
    },
    async backups() {
      assertActive()
      return api.rpc('yaji_backups')
    },
    async preview(rev) {
      assertActive()
      const res = await api.rpc('yaji_read_backup', { p_rev: rev })
      if (!res || res.rev !== rev) throw Error('此快照已过期')
      return b.restore(res.items)
    },
    close() {
      if (closed) return
      try {
        methods.flush()
      } finally {
        closed = true
        api.close?.()
        disk.close()
      }
    },
  }
  return methods
}

function sameStudy(a, b) {
  function stable(k, v) {
    if (v && typeof v === 'object' && !Array.isArray(v))
      return Object.fromEntries(
        Object.keys(v)
          .sort()
          .map((i) => [i, v[i]]),
      )
    return v
  }
  const onlyStudy = ({ writer, revision, ...data }) => data
  return JSON.stringify(onlyStudy(a), stable) === JSON.stringify(onlyStudy(b), stable)
}
