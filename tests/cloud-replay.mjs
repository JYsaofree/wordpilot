// Independent in-memory server for the Recall-Sync replay and interruption cases.
import assert from 'node:assert/strict'
import test from 'node:test'
import * as engine from '../engine.js'
import { createProfile } from '../cloud/profile.mjs'
import { createBridge } from '../cloud/sync.mjs'

const dict = { apple: {}, pear: {} }
const start = new Date('2026-03-25T12:00').getTime()
const day = engine.day(0, start)
const copy = structuredClone

async function edit(profile, change) {
  const view = profile.current
  change(view)
  await profile.save(view)
}

function fixture(dictionary = dict) {
  const rows = [], receipts = new Map()
  function device() {
    const state = {}
    const disk = {
      async load() { return copy(state) },
      async put(update) { Object.assign(state, copy(update)) },
      close() {},
    }
    const api = {
      owner: 'fixture', requests: [],
      async rpc(name, args) {
        if (name === 'yaji_pull') {
          const next = Math.min(rows.length, args.p_after + args.p_limit)
          return { ok: true, items: copy(rows.slice(args.p_after, next)), next, more: next < rows.length }
        }
        const { p_device, p_seq } = args
        this.requests.push(name)
        const groups = name === 'yaji_commit_v2' ? args.p_batches : [args.p_changes]
        if (name === 'yaji_commit_v2') {
          assert.equal(args.p_import, false)
          assert.deepEqual(Object.keys(args.p_refs), [])
          assert.deepEqual(state.meta.rep.pending, groups)
        } else {
          assert.equal(name, 'yaji_push')
          assert.deepEqual(state.meta.rep.pending[0], args.p_changes)
        }
        assert(groups.every(g => g.length && g.length <= 100))
        const id = p_device + '/' + p_seq
        if (receipts.has(id)) {
          const old = receipts.get(id)
          assert.deepEqual([name, args], old.changes)
          return copy(old.reply)
        }
        const batch = []
        for (const { kind, key, op, base, value } of copy(groups.flat())) {
          const prior = rows.findLast(row => row.kind === kind && row.key === key)
          if (op === 'add') {
            for (const k in value) value[k] += prior?.value[k] ?? 0
          } else if (base !== (prior?.rev ?? 0)) {
            return { ok: false, error: 'conflict', kind, key, value: prior?.value ?? null, rev: prior?.rev ?? 0 }
          }
          batch.push({ kind, key, value, rev: rows.length + batch.length + 1 })
        }
        const reply = { ok: true, seq: p_seq, first: rows.length + 1, last: rows.length + batch.length }
        rows.push(...batch)
        receipts.set(id, { changes: copy([name, args]), reply: copy(reply) })
        if (this.dropReply) {
          this.dropReply = false
          throw Error('lost reply')
        }
        return reply
      },
    }
    return {
      open: () => createProfile({ api, disk, dict: dictionary, engine }), api,
      queueFromLegacyApp() {
        const rep = createBridge(engine, dictionary).stage(state.meta.rep, state.view)
        state.meta = { ...state.meta, rep: { ...rep, tx: null }, submitted: copy(state.view) }
      },
    }
  }
  return [device(), device(), device()]
}

for (const choice of ['mine', 'theirs']) {
  test(`third device sees the credit retained after choosing a skipped card: ${choice}`, async () => {
    const [a, b, c] = fixture()
    const first = await a.open()
    const second = await b.open()
    const third = await c.open()
    await edit(first, s => engine.record(s, 'apple', choice === 'mine' ? 2 : 'skip', start))
    await first.sync()
    await edit(second, s => engine.record(s, 'apple', choice === 'mine' ? 'skip' : 2, start))
    assert.equal(await second.sync(), 'conflict')
    await second.sync({ choice })
    assert.equal(second.current.cards.apple.skipped, true)
    assert.equal(second.current.days[day].new, 1)
    await edit(third, s => engine.record(s, 'apple', 2, start))
    assert.equal(await third.sync(), 'conflict')
    await third.sync({ choice: 'theirs' })
    await first.sync()
    await second.sync()
    for (const client of [first, second, third]) {
      assert.equal(client.current.cards.apple.skipped, true)
      assert.equal(client.current.days[day].new, 1)
      assert.equal(client.current.days[day].answers, 2)
      assert.equal(client.current.days[day].skips, 1)
    }
  })
}

test('identical skip from a third device needs no decision and preserves credit', async () => {
  const [a, b, c] = fixture()
  const first = await a.open()
  const second = await b.open()
  const third = await c.open()
  await edit(first, s => engine.record(s, 'apple', 2, start))
  await first.sync()
  await edit(second, s => engine.record(s, 'apple', 'skip', start))
  assert.equal(await second.sync(), 'conflict')
  await second.sync({ choice: 'mine' })
  await edit(third, s => engine.record(s, 'apple', 'skip', start))
  assert.notEqual(await third.sync(), 'conflict')
  await first.sync()
  assert.equal(first.current.cards.apple.newCounted, true)
  assert.equal(first.current.days[day].new, 1)
  assert.equal(first.current.days[day].skips, 2)
  assert.deepEqual(first.current.cards, third.current.cards)
  assert.deepEqual(first.current.days, third.current.days)
})

test('identical schedules retain local credit when the remote card was restored', async () => {
  const [a, b] = fixture()
  const phone = await a.open()
  const desk = await b.open()
  await edit(phone, s => {
    engine.record(s, 'apple', 'skip', start)
    s.cards.apple.skipped = false
    s.cards.apple.due = start
    engine.record(s, 'apple', 2, start)
  })
  await phone.sync()
  await edit(desk, s => engine.record(s, 'apple', 2, start))
  assert.notEqual(await desk.sync(), 'conflict')
  await phone.sync()
  assert.equal(phone.current.cards.apple.newCounted, true)
  assert.equal(phone.current.days[day].new, 1)
  assert.equal(phone.current.days[day].answers, 2)
  assert.deepEqual(phone.current.cards, desk.current.cards)
  assert.deepEqual(phone.current.days, desk.current.days)
})

for (const choice of ['same', 'mine', 'theirs']) {
  test('shared first encounter while the pulled lesson is deferred: ' + choice, async () => {
    const [a,b] = fixture()
    const phone = await a.open()
    const desk = await b.open()
    await edit(phone, s => engine.record(s,'apple',2,start))
    await phone.sync()
    assert.equal(await desk.sync({ safe: () => false }), 'deferred')
    await edit(desk, s => engine.record(s,'apple',choice === 'same' ? 2 : 0,start))
    desk.close()
    const resumed = await b.open()
    if (choice !== 'same') {
      assert.equal(await resumed.sync(), 'conflict')
      await resumed.sync({ choice })
    } else await resumed.sync()
    await phone.sync()
    assert.equal(phone.current.days[day].answers, 2)
    assert.equal(phone.current.days[day].new, 1)
    assert.equal(phone.current.cards.apple.misses, choice === 'mine' ? 1 : 0)
    assert.deepEqual(phone.current.days, resumed.current.days)
  })
}

for (const deferred of [false, true]) {
  for (const side of ['phone', 'desk']) {
    for (const answerAfterRestore of [false, true]) {
      test(`restored skipped card keeps unrelated new-word credit: ${deferred}, ${side}, ${answerAfterRestore}`, async () => {
        const [a, b] = fixture()
        const phone = await a.open()
        const desk = await b.open()
        const learn = (s, device) => {
          engine.record(s, 'apple', device === side ? 'skip' : 2, start)
          if (device === side) {
            s.cards.apple.skipped = false
            s.cards.apple.due = start
            if (answerAfterRestore) engine.record(s, 'apple', 2, start)
          }
          if (device === 'desk') engine.record(s, 'pear', 2, start)
        }
        await edit(phone, s => learn(s, 'phone'))
        await phone.sync()
        if (deferred) assert.equal(await desk.sync({ safe: () => false }), 'deferred')
        await edit(desk, s => learn(s, 'desk'))
        desk.close()
        const resumed = await b.open()
        if (await resumed.sync() === 'conflict') await resumed.sync({ choice: 'mine' })
        await phone.sync()
        assert.equal(phone.current.days[day].new, 2)
        assert.equal(phone.current.days[day].answers, answerAfterRestore ? 3 : 2)
        assert.deepEqual(phone.current.days, resumed.current.days)
      })
    }
  }
}

for (const deferred of [false, true]) {
  test(`skipping after a counted introduction retains deduplication: ${deferred}`, async () => {
    const [a, b] = fixture()
    const phone = await a.open()
    const desk = await b.open()
    await edit(phone, s => {
      engine.record(s, 'apple', 2, start)
      engine.record(s, 'apple', 'skip', start)
    })
    await phone.sync()
    if (deferred) await desk.sync({ safe: () => false })
    await edit(desk, s => {
      engine.record(s, 'apple', 2, start)
      engine.record(s, 'apple', 'skip', start)
      engine.record(s, 'pear', 2, start)
    })
    await desk.sync()
    await phone.sync()
    assert.equal(phone.current.days[day].new, 2)
    assert.equal(phone.current.days[day].answers, 3)
    assert.equal(phone.current.days[day].skips, 2)
  })
}

test('legacy cards without introduction metadata retain the existing sync path', async () => {
  const [a, b] = fixture()
  const phone = await a.open()
  const desk = await b.open()
  for (const device of [phone, desk]) {
    await edit(device, s => {
      engine.record(s, 'apple', 2, start)
      delete s.cards.apple.newCounted
    })
    await device.sync()
  }
  await phone.sync()
  assert.equal(phone.current.days[day].new, 1)
  assert.equal(phone.current.days[day].answers, 2)
})

for (const choice of ['mine', 'theirs']) {
  test('lost receipt, further study and a restarted note conflict: ' + choice, async () => {
    const [a, b] = fixture()
    let phone = await a.open()
    await edit(phone, s => {
      engine.record(s, 'apple', 2, start)
      s.notes.apple = 'first'
    })
    a.api.dropReply = true
    await assert.rejects(phone.sync(), /lost reply/)
    const desk = await b.open()
    await edit(desk, s => { s.notes.apple = 'desktop' })
    await desk.sync()
    await edit(phone, s => {
      engine.record(s, 'pear', 0, start + 1000)
      s.notes.apple = 'phone'
    })
    phone.close()
    phone = await a.open()
    assert.equal(await phone.sync(), 'conflict')
    assert.equal(phone.conflict.key, 'apple')
    phone.close()
    phone = await a.open()
    await phone.sync({ choice })
    await desk.sync()
    assert.equal(desk.current.notes.apple, choice === 'mine' ? 'phone' : 'desktop')
    assert.equal(desk.current.days[day].answers, 2)
    assert.equal(desk.current.days[day].new, 2)
    assert.equal(desk.current.cards.pear.misses, 1)
    for (const key of ['notes', 'days', 'cards'])
      assert.deepEqual(phone.current[key], desk.current[key])
  })
}

test('concurrent first encounters before either device pulls count once', async () => {
  const [a, b] = fixture()
  const phone = await a.open()
  const desk = await b.open()
  for (const device of [phone, desk])
    await edit(device, s => engine.record(s, 'apple', 2, start))
  await phone.sync()
  await desk.sync()
  await phone.sync()
  assert.equal(phone.current.days[day].answers, 2)
  assert.equal(phone.current.days[day].new, 1)
  assert.deepEqual(phone.current.days, desk.current.days)
})

test('a lost reply adjusts only the day of the duplicate local first encounter', async () => {
  const [a,b] = fixture()
  const phone = await a.open()
  const desk = await b.open()
  await edit(phone, s => engine.record(s,'apple',2,start))
  await phone.sync()
  await desk.sync({ safe: () => false })
  await edit(desk, s => {
    engine.record(s,'pear',2,start)
    engine.record(s,'apple',2,start+86400000)
  })
  assert.equal(await desk.sync(),'conflict')
  b.api.dropReply = true
  await assert.rejects(desk.sync({ choice:'mine' }), /lost reply/)
  desk.close()
  const resumed = await b.open()
  await resumed.sync()
  await phone.sync()
  assert.equal(phone.current.days[day].new,2)
  assert.equal(phone.current.days[engine.day(1,start)].new,0)
  assert.equal(phone.current.days[engine.day(1,start)].answers,1)
  assert.deepEqual(phone.current.days,resumed.current.days)
})

test('resume a legacy queue with the first receipt lost and a later offline edit',async () => {
  const [a,b] = fixture()
  const phone = await a.open()
  await edit(phone, s => {
    for(let i=0;i<120;i++) engine.record(s,'apple',2,start+i*86400000)
  })
  phone.close()
  a.queueFromLegacyApp()
  const old = await a.open()
  a.api.dropReply = true
  await assert.rejects(old.sync(),/lost reply/)
  old.close()
  const resumed = await a.open()
  await edit(resumed, s => engine.record(s,'pear',2,start))
  await resumed.sync()
  const desk = await b.open()
  assert.deepEqual(a.api.requests,Array(4).fill('yaji_push'))
  const days = Object.values(desk.current.days)
  assert.equal(days.reduce((n,d) => n+d.answers,0),121)
  assert.equal(days.reduce((n,d) => n+d.new,0),2)
  assert.deepEqual(desk.current.days,resumed.current.days)
})
const keys = Array.from({length:212}, (_,i) => 'word'+i)
const large = Object.fromEntries(keys.map(k => [k,{w:k}]))
for (const n of [99,100,101,212]) {
  test(n+' cards and daily totals stay together after a lost acknowledgement',async () => {
    const [a,b] = fixture(large)
    let phone = await a.open()
    await edit(phone, s => {
      for (const k of keys.slice(0,n)) engine.record(s,k,2,start)
    })
    a.api.dropReply = true
    await assert.rejects(phone.sync(), /lost reply/)
    phone.close()
    const other = await b.open()
    assert.equal(Object.keys(other.current.cards).length, n)
    assert.equal(other.current.days[day]?.answers, n)
    assert.equal(other.current.days[day]?.new, n)
    phone = await a.open()
    await phone.sync()
    assert.equal(phone.pending,false)
    await other.sync()
    assert.equal(other.current.days[day].answers, n)
    assert.deepEqual(other.current.days, phone.current.days)
    const rpc = n < 100 ? 'yaji_push' : 'yaji_commit_v2'
    assert.deepEqual(a.api.requests, [rpc,rpc])
  })
}
for (const choice of ['mine','theirs']) {
  test('conflict in a later batch reveals no incomplete edits, '+choice,async () => {
    const [a,b] = fixture(large)
    let first = await a.open()
    const other = await b.open()
    await edit(other,s => { s.notes.word211 = 'original' })
    await other.sync()
    await edit(first, s => {
      for (const k of keys.slice(0,120)) engine.record(s,k,2,start)
      for (const k of keys) s.notes[k] = 'local'
    })
    assert.equal(await first.sync(),'conflict')
    assert.equal(first.conflict.key,'word211')
    await other.sync()
    assert.equal(Object.keys(other.current.cards).length,0)
    assert.deepEqual(other.current.notes,{ word211:'original' })
    assert.deepEqual(other.current.days,{})
    first.close()
    first = await a.open()
    await first.sync({choice})
    await other.sync()
    assert.equal(other.current.notes.word211, choice === 'mine' ? 'local' : 'original')
    assert.equal(Object.keys(other.current.notes).length,212)
    assert.equal(other.current.days[day].answers,120)
    assert.deepEqual(other.current.days,first.current.days)
  })
}

// A 425-change transaction followed by three pull pages. Interrupt on either
// side of each call. A later edit must be rebased, not counted twice or lost.
for (const side of ['before', 'after']) {
  for (let point = 0; point < 4; point++) {
    test('restart ' + side + ' RPC ' + point + ' with a later edit', async () => {
      const [a, b] = fixture(large)
      let phone = await a.open()
      await edit(phone, s => {
        for (const k of keys) {
          engine.record(s, k, 2, start)
          s.notes[k] = 'initial'
        }
      })
      const rpc = a.api.rpc
      let calls = 0
      a.api.rpc = async function (name, args) {
        const index = calls++
        if (index === 0) {
          assert.equal(name, 'yaji_commit_v2')
          assert.deepEqual(args.p_batches.map(g => g.length), [100, 100, 100, 100, 25])
        } else {
          assert.equal(name, 'yaji_pull')
          assert.equal(args.p_after, 200 * (index - 1))
        }
        if (index === point && side === 'before') throw Error('simulated interruption')
        const result = await rpc.call(this, name, args)
        if (index === point && side === 'after') throw Error('simulated interruption')
        return result
      }
      await assert.rejects(phone.sync(), /simulated interruption/)
      a.api.rpc = rpc
      phone.close()
      const desktop = await b.open()
      const visible = point === 0 && side === 'before' ? 0 : keys.length
      assert.equal(Object.keys(desktop.current.cards).length, visible)
      assert.equal(Object.keys(desktop.current.notes).length, visible)
      assert.equal(desktop.current.days[day]?.answers || 0, visible)
      phone = await a.open()
      await edit(phone, s => {
        s.notes.word211 = 'later'
        engine.record(s, keys[0], 0, start + 1000)
      })
      await phone.sync()
      await desktop.sync()
      assert.equal(phone.pending, false)
      assert.equal(desktop.current.notes.word211, 'later')
      assert.equal(desktop.current.days[day].answers, 213)
      assert.equal(desktop.current.days[day].new, 212)
      assert.equal(desktop.current.cards.word0.misses, 1)
      for (const field of ['cards', 'notes', 'days'])
        assert.deepEqual(phone.current[field], desktop.current[field])
    })
  }
}

for (const deferred of [false, true]) {
  for (const choice of ['mine', 'theirs']) {
    test('third first encounter between skip conflict and retry, deferred=' + deferred + ', ' + choice, async () => {
      const [a, b, c] = fixture()
      const intro = start + 86400000
      const nextDay = engine.day(0, intro)
      const skipped = await a.open()
      let pending = await b.open()
      const third = await c.open()
      await edit(skipped, s => engine.record(s, 'apple', 'skip', start))
      await skipped.sync()
      if (deferred) assert.equal(await pending.sync({ safe: () => false }), 'deferred')
      await edit(pending, s => {
        engine.record(s, 'apple', 2, intro)
        engine.record(s, 'pear', 2, intro)
      })
      assert.equal(await pending.sync(), 'conflict')
      pending.close()
      await edit(third, s => engine.record(s, 'apple', 2, intro))
      assert.equal(await third.sync(), 'conflict')
      await third.sync({ choice })
      pending = await b.open()
      assert.notEqual(await pending.sync({ choice }), 'conflict')
      await skipped.sync()
      await third.sync()
      for (const d of [skipped, pending, third]) {
        assert.equal(d.current.cards.apple.newCounted, true)
        assert.equal(d.current.cards.apple.skipped, choice === 'theirs')
        assert.equal(d.current.days[day].new, 0)
        assert.equal(d.current.days[nextDay].new, 2)
        assert.equal(d.current.days[nextDay].answers, 3)
        assert.equal(d.current.days[day].skips, 1)
      }
    })
  }
}
