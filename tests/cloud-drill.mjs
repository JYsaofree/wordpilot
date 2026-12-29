// Offline two-device replay. Run with node --test tests/cloud-drill.mjs.
import assert from 'node:assert/strict'
import test from 'node:test'
import * as engine from '../engine.js'
import { createProfile } from '../cloud/profile.mjs'
import { createBridge, exchange, newReplica } from '../cloud/sync.mjs'

const start = new Date(2026, 2, 25, 12).getTime()
const hour = 3600000
function answer(s, time, grade = 2, hint = false, type = 'spell') {
  const item = { k: 'apple', type, hint }
  s.session = { mode: type === 'card' ? 'recall' : 'review', index: 0, items: [item], results: [] }
  engine.record(s, item.k, grade, time)
  s.session = null
}
function spaced(previous = false) {
  const s = engine.initial()
  answer(s, start, 2, false, 'card')
  for (let i = 0; i < (previous ? 3 : 2); i++) answer(s, s.cards.apple.due)
  return s.cards.apple
}

// Two profiles open on the same card with independently persisted outboxes.
async function devices(card) {
  const rows = [{ kind: 'card', key: 'apple', rev: 1, value: structuredClone(card) }]
  async function open() {
    const saved = {}
    const disk = {
      async load() { return structuredClone(saved) },
      async put(update) { Object.assign(saved, structuredClone(update)) },
      close() {},
    }
    const api = {
      owner: 'fixture',
      async rpc(name, args) {
        if (name === 'yaji_pull') return {
          ok: true, items: structuredClone(rows.slice(args.p_after)), next: rows.length, more: false,
        }
        assert.equal(name, 'yaji_push')
        assert.deepEqual(saved.meta.rep.pending[0], args.p_changes, 'persist before every retry')
        const batch = []
        const first = rows.length + 1
        for (const { kind, key, value, op, base } of args.p_changes) {
          const prior = rows.findLast(row => row.kind === kind && row.key === key)
          const row = { kind, key, value: structuredClone(value), rev: first + batch.length }
          if (op === 'add') {
            assert.equal(kind, 'day')
            for (const field in value) row.value[field] += prior?.value[field] ?? 0
          } else if (base !== (prior?.rev ?? 0)) {
            return { ok: false, error: 'conflict', kind, key, value: structuredClone(prior.value), rev: prior.rev }
          }
          batch.push(row)
        }
        rows.push(...batch)
        return { ok: true, seq: args.p_seq, first, last: rows.length }
      },
    }
    return createProfile({ api, disk, dict: { apple: {} }, engine })
  }
  return [await open(), await open()]
}

async function edit(profile, change) {
  const s = profile.current
  change(s)
  await profile.save(s)
}
for (const drillFirst of [true, false]) {
  for (const deferred of [true, false]) {
    const order = drillFirst ? 'practice uploads first' : 'grade uploads first'
    test(order + (deferred ? ' with deferred pull' : ' during simultaneous edits'), async () => {
      for (const [offset, grade, hint, previous] of [
        [-1, 2, false, false], [-1, 0, false, true], [-1, 2, true, true],
        [-168, 2, false, false], [1, 2, false, false],
      ]) {
        const card = spaced(previous)
        card.extension = { original: true }
        const [first, second] = await devices(card)
        const drill = s => answer(s, card.due + offset * hour, 2, false, 'card')
        const review = s => answer(s, card.due, grade, hint)
        await edit(first, drillFirst ? drill : review)
        await first.sync()
        if (deferred) assert.equal(await second.sync({ safe: () => false }), 'deferred')
        await edit(second, drillFirst ? review : drill)
        assert.notEqual(await second.sync(), 'conflict')
        assert.equal(second.pending, false)
        await first.sync()

        // The engine applied in chronological order is the reference result.
        const expected = engine.initial()
        expected.cards.apple = card
        if (offset <= 0) drill(expected)
        review(expected)
        if (offset > 0) drill(expected)
        for (const date of Object.keys(expected.days)) expected.days[date].skips = 0
        for (const profile of [first, second]) {
          assert.deepEqual(profile.current.cards, expected.cards)
          assert.deepEqual(profile.current.days, expected.days)
        }
      }
    })
    const drillOrder = drillFirst ? 'earlier timestamp first' : 'later timestamp first'
    test('two drills, ' + drillOrder + ', deferred=' + deferred, async () => {
      const card = spaced()
      const [first, second] = await devices(card)
      const earlier = card.due - 2 * hour, later = card.due - hour
      await edit(first, s => answer(s, drillFirst ? earlier : later, 2, false, 'card'))
      await first.sync()
      if (deferred) await second.sync({ safe: () => false })
      await edit(second, s => answer(s, drillFirst ? later : earlier, 2, false, 'card'))
      assert.notEqual(await second.sync(), 'conflict')
      await first.sync()
      assert.deepEqual(first.current.cards.apple, { ...card, drillAt: later })
      assert.deepEqual(first.current.cards, second.current.cards)
      assert.deepEqual(first.current.days, second.current.days)
      assert.equal(Object.values(first.current.days).reduce((n, d) => n + d.answers, 0), 2)
    })
  }
  test('a one-minute gap never silently revises the grade, practice first=' + drillFirst, async () => {
    const card = spaced(), [first, second] = await devices(card)
    const drill = s => answer(s, card.due - 60000, 2, false, 'card')
    const review = s => answer(s, card.due)
    await edit(first, drillFirst ? drill : review)
    await first.sync()
    await edit(second, drillFirst ? review : drill)
    const expected = engine.initial()
    expected.cards.apple = card
    drill(expected)
    review(expected)
    const grade = (drillFirst ? second : first).current.cards.apple
    assert.notEqual(expected.cards.apple.due, grade.due)
    assert.equal(await second.sync(), 'conflict')
    assert.deepEqual(second.conflict.mine, second.current.cards.apple)
    assert.deepEqual(second.conflict.theirs, first.current.cards.apple)
  })
}
for (const deferred of [false, true]) {
  test('keep competing grades, resets and other edits explicit, deferred=' + deferred, async () => {
    for (const kind of ['other grade', 'skip', 'other field', 'changed grade', 'deleted']) {
      const card = spaced()
      const [first, second] = await devices(card)
      await edit(first, s => {
        answer(s, card.due)
        if (kind === 'changed grade') s.cards.apple.extension = 'keep mine'
      })
      await first.sync()
      if (deferred) await second.sync({ safe: () => false })
      await edit(second, s => {
        if (kind === 'other grade') answer(s, card.due, 0)
        else if (kind === 'skip') answer(s, card.due, 'skip')
        else if (kind === 'deleted') delete s.cards.apple
        else {
          answer(s, card.due - hour, 2, false, 'card')
          if (kind === 'other field') s.cards.apple.extension = 'important'
        }
      })
      assert.equal(await second.sync(), 'conflict', kind)
      assert.deepEqual(second.conflict.mine, second.current.cards.apple ?? null)
      assert.deepEqual(second.conflict.theirs, first.current.cards.apple)
    }
  })
}

for (const mode of ['restore', 'edit']) {
  test('explicit conflict on ' + (mode === 'restore' ? 'backup restore' : 'a second race'), async () => {
    const card = spaced()
    const row = { kind: 'card', key: 'apple', value: card, rev: 1 }
    const rows = { [JSON.stringify([row.kind, row.key])]: row }
    const rep = { ...newReplica('fixture'), cursor: 1, rows, ready: true }
    const bridge = createBridge(engine, { apple: {} })
    const local = bridge.current(rep)
    answer(local, card.due - hour, 2, false, 'card')
    let attempts = 0
    const api = {
      owner: rep.owner,
      async rpc(name) {
        assert.equal(name, 'yaji_push')
        const value = { ...card, drillAt: card.due - (3 - attempts++) * hour }
        return { ok: false, error: 'conflict', ...row, value, rev: 1 + attempts }
      },
    }
    const result = await exchange(bridge.stage(rep, local, { mode }), api, async () => {})
    assert.equal(attempts, mode === 'restore' ? 1 : 2)
    assert.equal(result.conflict.kind, 'card')
    assert.deepEqual(result.conflict.mine, local.cards.apple)
  })
}

for (const deferred of [false, true]) {
  for (const drillFirst of [false, true]) {
    test('remote introduction credit, deferred=' + deferred + ', practice first=' + drillFirst, async () => {
      const card = { ...spaced(), newCounted: false }
      const [first, second] = await devices(card)
      const drill = s => answer(s, card.due - hour, 2, false, 'card')
      const review = s => answer(s, card.due)
      await edit(first, s => {
        // Simulate a third device having credited a restored skip.
        s.cards.apple.newCounted = true
        if (drillFirst) drill(s)
        else review(s)
      })
      await first.sync()
      if (deferred) await second.sync({ safe: () => false })
      await edit(second, drillFirst ? review : drill)
      assert.notEqual(await second.sync(), 'conflict')
      await first.sync()
      const expected = engine.initial()
      expected.cards.apple = { ...card, newCounted: true }
      drill(expected)
      review(expected)
      for (const client of [first, second]) {
        assert.deepEqual(client.current.cards, expected.cards)
        assert.equal(Object.values(client.current.days).reduce((n, d) => n + d.answers, 0), 2)
      }
    })
  }
}
