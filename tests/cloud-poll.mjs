// Offline fixtures only. Run with node tests/cloud-poll.mjs.
import assert from 'node:assert/strict'
import * as engine from '../engine.js'
import { createProfile } from '../cloud/profile.mjs'

async function fixture(initial = []) {
  const dict = { apple: {}, pear: {} }
  const state = {}, writes = [], calls = [], rows = []
  const disk = {
    async load() { return structuredClone(state) },
    async put(update) {
      writes.push(structuredClone(update))
      Object.assign(state, structuredClone(update))
    },
    close() {},
  }
  function remote(kind, key, value) { rows.push({ kind, key, value, rev: rows.length + 1 }) }
  for (const [key, value] of initial) remote('note', key, value)
  const api = {
    owner: 'fixture',
    async rpc(name, params) {
      calls.push(name)
      if (name === 'yaji_pull') {
        const hook = this.onPull
        this.onPull = null
        if (hook) await Promise.resolve().then(hook)
        const items = rows.slice(params.p_after)
        return { ok: true, items: structuredClone(items), next: rows.length, more: false }
      }
      assert.equal(name, 'yaji_push')
      assert.deepEqual(state.meta.rep.pending[0], params.p_changes, 'Outbox saved before upload')
      assert(state.meta.submitted)
      const first = rows.length + 1
      for (const { kind, key, value } of params.p_changes) remote(kind, key, value)
      return { ok: true, seq: params.p_seq, first, last: rows.length }
    },
  }
  const reopen = () => createProfile({ api, disk, dict, engine })
  const profile = await reopen()
  writes.length = calls.length = 0
  return { api, profile, state, writes, calls, remote, reopen }
}

{
  const { profile, state, writes, calls } = await fixture([['apple', 'fruit']])
  const rev = profile.current.revision
  assert.equal(await profile.sync(), 'synced')
  assert.deepEqual(calls, ['yaji_pull'])
  assert.deepEqual(writes.map(Object.keys), [['meta']])
  assert.equal(profile.current.revision, rev)
  assert.equal(profile.at, state.meta.at)
  assert.equal(await profile.sync({ safe: () => false }), 'synced')
  assert.equal(profile.pending, false)
}
{
  const { api, profile, writes, reopen } = await fixture()
  api.onPull = () => { throw Error('connection lost') }
  await assert.rejects(profile.sync(), /connection lost/)
  assert.equal(writes.length, 0)
  assert.equal(profile.pending, false)
  assert(profile.canImport)
  profile.close()
  assert((await reopen()).canImport)
}
for (const incoming of [false, true]) {
  const { api, profile, calls, remote, state } = await fixture()
  api.onPull = async () => {
    assert(profile.emptyForCopy)
    assert(!profile.canImport)
    if (incoming) remote('note', 'pear', 'remote')
    await profile.save({ ...profile.current, notes: { apple: 'local' } })
  }
  assert.equal(await profile.sync(), incoming ? 'updated' : 'synced')
  assert.deepEqual(calls, ['yaji_pull', 'yaji_push', 'yaji_pull'])
  assert.deepEqual(profile.current.notes, incoming ? { apple: 'local', pear: 'remote' } : { apple: 'local' })
  assert.equal(state.meta.submitted, null)
  assert.equal(profile.pending, false)
}
{
  const { profile, remote, state, reopen } = await fixture()
  remote('note', 'apple', 'remote')
  assert.equal(await profile.sync({ safe: () => false }), 'deferred')
  assert.deepEqual(profile.current.notes, {})
  assert.deepEqual(state.meta.submitted.notes, {})
  assert.equal(state.meta.rep.cursor, 1)
  profile.close()
  const next = await reopen()
  assert.equal(await next.sync(), 'updated')
  assert.equal(next.current.notes.apple, 'remote')
}
console.log('PASS idle pulls, interrupted network, guest preview, edits during pulls, deferred changes across restart')
