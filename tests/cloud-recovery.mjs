import assert from 'node:assert/strict'
import test from 'node:test'
import * as engine from '../engine.js'
import { createProfile, openDisk } from '../cloud/profile.mjs'

const copy = structuredClone
const owner = '00000000-0000-0000-0000-000000000001'
const date = '2026-03-25'
const remoteDay = { new: 0, review: 1, correct: 1, answers: 1, seconds: 8, skips: 0 }

// Queue transactions at the moment a remote pull is displayed, then choose
// exactly which writes reached disk before the page vanished. No timers or I/O.
function fixture() {
  const state = {}, journal = new Map(), writes = [], rows = [], pushed = []
  const db = {
    close() {},
    transaction() {
      const update = {}
      const store = {
        get: k => ({ result: copy(state[k]) }),
        put: (v, k) => { update[k] = copy(v) },
      }
      const tx = { objectStore: () => store }
      const complete = (abort = false) => {
        if (abort) return tx.onabort()
        Object.assign(state, update)
        tx.oncomplete()
      }
      queueMicrotask(() => {
        if (db.pause && update.view) writes.push(complete)
        else complete()
      })
      return tx
    },
  }
  globalThis.indexedDB = {
    open() {
      const req = { result: db }
      queueMicrotask(() => req.onsuccess())
      return req
    },
  }
  Object.defineProperty(navigator, 'locks', {
    configurable: true, value: { request: (_, __, fn) => fn({}) },
  })
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: k => journal.get(k) ?? null,
      setItem: (k, v) => journal.set(k, v),
      removeItem: k => journal.delete(k),
    },
  })
  const api = {
    owner,
    async rpc(name, args) {
      if (name === 'yaji_pull')
        return { ok: true, items: copy(rows.slice(args.p_after)), next: rows.length, more: false }
      assert.equal(name, 'yaji_push')
      const first = rows.length + 1
      for (const op of args.p_changes) {
        pushed.push(copy(op))
        const { kind, key, value } = copy(op)
        if (op.op === 'add') {
          const prior = rows.findLast(row => row.kind === kind && row.key === key)
          for (const k in value) value[k] += prior?.value[k] ?? 0
        }
        rows.push({ kind, key, value, rev: rows.length + 1 })
      }
      return { ok: true, seq: args.p_seq, first, last: rows.length }
    },
  }
  async function open() {
    return createProfile({ api, disk: await openDisk(owner), dict: { apple: {} }, engine })
  }
  async function editDuringPull(profile) {
    rows.push({ kind: 'day', key: date, value: copy(remoteDay), rev: 1 })
    db.pause = true
    let save
    const sync = profile.sync({ apply(view) {
      view.notes.apple = 'draft'
      view.days[date].seconds += 3
      save = profile.save(view)
    } })
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(writes.length, 2)
    db.pause = false
    return { sync, save }
  }
  return { open, editDuringPull, journal, state, pushed, writes, db }
}

for (const point of ['before commit', 'after commit', 'commit aborted, edit saved']) {
  test('edit made from a just-applied pull survives restart once, ' + point, async () => {
    const b = fixture()
    const p = await b.open()
    const { sync, save } = await b.editDuringPull(p)
    if (point === 'after commit') {
      b.writes.shift()()
      await sync
    } else if (point === 'commit aborted, edit saved') {
      b.writes.shift()(true)
      await assert.rejects(sync)
      b.writes.shift()()
      await save
    }
    p.close()
    b.writes.length = 0
    const next = await b.open()
    assert.equal(next.current.notes.apple, 'draft')
    assert.equal(b.journal.size, 0)
    await next.sync()
    const delta = b.pushed.find(x => x.kind === 'day')
    assert.equal(delta.value.answers, 0)
    assert.equal(delta.value.seconds, 3)
    assert.equal(next.pending, false)
    assert.deepEqual(next.current.days[date], { ...remoteDay, seconds: 11 })
    assert.equal(next.current.notes.apple, 'draft')
    next.close()
    const again = await b.open()
    assert.equal(await again.sync(), 'synced')
    assert.equal(b.pushed.length, 2)
  })
}

test('failure during recovery keeps the journal and the previous view for retry', async () => {
  const b = fixture()
  const p = await b.open()
  await b.editDuringPull(p)
  p.close()
  b.writes.length = 0
  b.db.pause = true
  const retry = b.open()
  await new Promise(resolve => setImmediate(resolve))
  b.writes.shift()(true)
  await assert.rejects(retry)
  assert.equal(b.journal.size, 1)
  assert.deepEqual(b.state.view.days, {})
  b.db.pause = false
  const next = await b.open()
  await next.sync()
  assert.equal(next.current.days[date].seconds, 11)
  assert.equal(b.journal.size, 0)
})

test('legacy view-only journal still restores an ordinary draft', async () => {
  const b = fixture()
  const p = await b.open()
  p.close()
  const view = p.current
  view.revision++
  view.notes.apple = 'legacy'
  b.journal.set('yaji.cloud.v1.' + owner + '.pending', JSON.stringify(view))
  const next = await b.open()
  assert.equal(next.current.notes.apple, 'legacy')
  await next.sync()
  assert.equal(next.pending, false)
  assert.equal(b.journal.size, 0)
})

test('a malformed recovery view cannot overwrite valid progress', async () => {
  const b = fixture()
  const p = await b.open()
  await p.save({ ...p.current, notes: { apple: 'saved' } })
  p.close()
  const old = copy(b.state)
  b.journal.set('yaji.cloud.v1.' + owner + '.pending', JSON.stringify({ revision: 2 }))
  const next = await b.open()
  assert.equal(next.current.notes.apple, 'saved')
  assert.deepEqual(b.state, old)
  assert.equal(b.journal.size, 1)
})
