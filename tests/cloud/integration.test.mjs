import { createProfile } from '../../cloud/profile.mjs'
import { createYajiAuth } from '../../cloud/auth.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import * as engine from '../../engine.js'
import { createBridge, newReplica, exchange, resolveConflict } from '../../cloud/sync.mjs'
import { openAccount } from '../../cloud/rpc.mjs'

const source = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const user = crypto.randomUUID(),
  other = crypto.randomUUID()
const sql = {
  yaji_commit_v2:
    'select public.yaji_commit_v2($1::uuid,$2::bigint,$3::jsonb,$4::boolean,$5::jsonb) as r',
  yaji_push: 'select public.yaji_push($1::uuid,$2::bigint,$3::jsonb) as r',
  yaji_pull: 'select public.yaji_pull($1::bigint,$2::integer) as r',
  yaji_checkpoint: 'select public.yaji_checkpoint() as r',
  yaji_backups: 'select public.yaji_backups() as r',
  yaji_read_backup: 'select public.yaji_read_backup($1::bigint) as r',
}
const dictionary = Object.fromEntries(
  ['achieve', 'opportunity', 'learn', ...Array.from({ length: 212 }, (_, n) => 'word' + n)].map(
    (k) => [k, { w: k }],
  ),
)
const b = createBridge(engine, dictionary)
const db = new PGlite()
const noop = async () => {}
function as(owner) {
  return {
    owner,
    rpc: (name, p = {}) =>
      db.transaction(async (tx) => {
        await tx.query("select set_config('request.jwt.claims',$1,true)", [
          JSON.stringify({ sub: owner, is_anonymous: false }),
        ])
        await tx.exec('set local role authenticated')
        const args = {
          yaji_commit_v2: [
            p.p_device,
            p.p_seq,
            JSON.stringify(p.p_batches),
            p.p_import,
            JSON.stringify(p.p_refs),
          ],
          yaji_push: [p.p_device, p.p_seq, JSON.stringify(p.p_changes)],
          yaji_pull: [p.p_after, p.p_limit],
          yaji_read_backup: [p.p_rev],
        }
        return (await tx.query(sql[name], args[name] || [])).rows[0].r
      }),
  }
}
const alice = as(user),
  bob = as(other)
const get = (rep) => exchange(rep, alice, noop)
test('Yaji / Supabase-compatible offline integration', async (t) => {
  t.after(async () => db.close())
  await db.exec(
    [
      'create role anon nologin; create role authenticated nologin; create role service_role nologin;',
      'create schema auth; create table auth.users(id uuid primary key);',
      "create function auth.jwt() returns jsonb language sql stable as $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;",
      "create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;",
      'grant usage on schema auth to anon,authenticated;',
    ].join('\n'),
  )
  await db.exec(source('./db/schema.sql'))
  await db.exec(source('./db/policy.sql'))
  await db.exec(source('./db/atomic.sql'))
  await t.test('25 SQL checks with no retained fixtures', async () => {
    const r = await db.exec(source('./rollback.sql'))
    assert.deepEqual(JSON.parse(r.at(-1).rows[0].verification), {
      passed: 25,
      fixtures_removed: true,
    })
    assert.equal((await db.query('select * from auth.users')).rows.length, 0)
  })
  await db.query('insert into auth.users values($1),($2)', [user, other])
  let phone = await get(newReplica(user)),
    laptop = await get(newReplica(user))
  const state = engine.initial(),
    time = new Date(2026, 11, 24, 10, 0).getTime(),
    date = engine.day(0, new Date(time))
  await t.test(
    'A → B restores exact exam progress, SM-2 due time, draft and user state',
    async () => {
      engine.record(state, 'achieve', 0, time)
      engine.addStudyTime(state, time, time + 5000)
      state.stars = ['achieve']
      state.notes.achieve = '实现目标'
      state.custom['green tea'] = { w: 'Green Tea', zh: '绿茶' }
      state.goal = 30
      state.session = {
        book: 'cet4',
        mode: 'spell',
        items: [
          { k: 'achieve', type: 'spell' },
          { k: 'opportunity', type: 'spell' },
        ],
        index: 1,
        results: [0],
        draft: 'opp',
      }
      const staged = b.stage(
        laptop,
        { ...state, revision: 99, writer: 'localOnly' },
        { mode: 'import' },
      )
      assert(!JSON.stringify(staged.pending).includes('localOnly'))
      laptop = await get(staged)
      phone = await get(phone)
      assert.deepEqual(b.current(phone), state)
      assert.equal(b.current(phone).cards.achieve.due, time + 600000)
      assert.throws(() => b.stage(phone, state, { mode: 'import' }))
    },
  )
  await t.test(
    'offline writes from two devices preserve both entries and add daily counters exactly once',
    async () => {
      const a = b.current(laptop),
        c = b.current(phone)
      engine.record(a, 'learn', 2, time + 6000)
      engine.record(c, 'opportunity', 1, time + 7000)
      a.theme = 'dark'
      c.notes.opportunity = '时机'
      laptop = await get(b.stage(laptop, a))
      const out = b.stage(phone, c)
      // The server committed successfully, but the HTTP reply was lost.
      const lost = {
        owner: user,
        rpc: async (...args) => {
          await alice.rpc(...args)
          throw Error('offline')
        },
      }
      await assert.rejects(exchange(out, lost, noop), /offline/)
      phone = await get(out)
      laptop = await get(laptop)
      assert.deepEqual(b.current(phone), b.current(laptop))
      const after = b.current(phone)
      assert.equal(after.theme, 'dark')
      assert.equal(after.days[date].answers, 3)
      assert.equal(after.days[date].correct, 1)
      assert.equal(after.days[date].seconds, 5)
      assert.equal(after.cards.opportunity.due, time + 7000 + 1800000)
    },
  )
  await t.test(
    'two conflicting notes preserve both options until the learner chooses',
    async () => {
      const a = b.current(laptop),
        c = b.current(phone)
      a.notes.achieve = '笔记一'
      c.notes.achieve = '笔记二'
      laptop = await get(b.stage(laptop, a))
      phone = await get(b.stage(phone, c))
      assert.equal(phone.conflict.mine, '笔记二')
      assert.equal(phone.conflict.theirs, '笔记一')
      assert.equal(b.current(await get(laptop)).notes.achieve, '笔记一')
      phone = await get(resolveConflict(phone, 'mine'))
      laptop = await get(laptop)
      assert.equal(b.current(laptop).notes.achieve, '笔记二')
    },
  )
  await t.test(
    'backup preview, deletion, and stale offline edit cannot silently replace one another',
    async () => {
      const rev = await alice.rpc('yaji_checkpoint')
      const a = b.current(laptop),
        c = b.current(phone)
      delete a.notes.achieve
      a.stars = []
      a.session = null
      laptop = await get(b.stage(laptop, a))
      c.notes.achieve = 'old'
      phone = await get(b.stage(phone, c))
      assert.equal(phone.conflict.theirs, null)
      phone = await get(resolveConflict(phone, 'theirs'))
      assert.equal(b.current(phone).notes.achieve, undefined)
      assert.deepEqual(b.current(phone).stars, [])
      assert.equal(b.current(phone).session, null)
      const preview = await alice.rpc('yaji_read_backup', { p_rev: rev })
      assert.equal(b.restore(preview.items).notes.achieve, '笔记二')
      assert.equal(await bob.rpc('yaji_read_backup', { p_rev: rev }), null)
      assert.equal(b.current(phone).notes.achieve, undefined)
    },
  )
  await t.test(
    'legacy outbox: 212 records across 3 pushes and 2 pull pages survive interrupted acknowledgement',
    async () => {
      const local = b.current(laptop)
      for (let i = 0; i < 212; i++) local.notes['word' + i] = '随手记' + i
      // Simulate a queue persisted by an old client, before atomic edits.
      let saved = { ...b.stage(laptop, local), tx: null }
      assert.deepEqual(
        saved.pending.map((p) => p.length),
        [100, 100, 12],
      )
      let ticks = 0
      await assert.rejects(
        exchange(saved, alice, async (rep) => {
          if (++ticks === 2) throw Error('unexpected reload')
          saved = rep
        }),
        /unexpected reload/,
      )
      assert.equal(saved.pending.length, 2)
      laptop = await get(saved)
      phone = await get(phone)
      assert.deepEqual(b.current(phone), local)
      assert.deepEqual(b.current(laptop), local)
    },
  )
  await t.test('account change blocks replay and does not reveal state', async () => {
    await assert.rejects(exchange(phone, bob, noop), /Account/)
    const clean = await exchange(newReplica(other), bob, noop)
    assert.deepEqual(b.current(clean), engine.initial())
    assert.throws(() => b.restore([{ kind: 'note', key: '__proto__', value: 'x' }]))
  })
  await t.test('transport verifies a rotated token and aborts on logout', async () => {
    let active = 'fake-session-a',
      checked = 0
    const api = openAccount(
      user,
      async () => active,
      async (url, opts) => {
        assert.equal(opts.cache, 'no-store')
        assert.equal(opts.headers.Authorization, 'Bearer ' + active)
        if (url.endsWith('/user')) {
          checked++
          return Response.json({ id: active.endsWith('a') ? user : other })
        }
        return Response.json(await alice.rpc(url.split('/').pop(), JSON.parse(opts.body)))
      },
    )
    assert((await api.rpc('yaji_backups')).length > 0)
    active = 'fake-session-b'
    await assert.rejects(api.rpc('yaji_backups'), /Account mismatch/)
    assert.equal(checked, 2)
    api.close()
    await assert.rejects(api.rpc('yaji_backups'), /Inactive/)
  })
  function memdisk() {
    const data = {}
    return {
      load: async () => structuredClone(data),
      put: async (x) => {
        Object.assign(data, structuredClone(x))
      },
      close() {},
      journal() {},
      data,
    }
  }
  const profile = (api, disk) => createProfile({ api, disk, engine, dict: dictionary })
  await t.test(
    'a stored profile is isolated, requires consent to import, and previews a checkpoint',
    async () => {
      const disk = memdisk()
      const personal = await profile(bob, disk)
      const guest = engine.initial()
      guest.notes.learn = '复习 learn'
      guest.stars = ['learn']
      assert.equal(personal.canImport, true)
      assert.deepEqual(personal.current, engine.initial())
      await personal.sync({ importState: guest })
      assert.equal(personal.canImport, false)
      await assert.rejects(personal.sync({ importState: guest }), /空账号/)
      const rev = await personal.checkpoint()
      assert.equal((await personal.preview(rev)).notes.learn, '复习 learn')
      assert.notEqual(personal.current, guest)
      await assert.rejects(profile(alice, disk), /账户缓存/)
      assert.equal((await profile(bob, memdisk())).current.notes.learn, '复习 learn')
    },
  )
  await t.test(
    'dropped receipt + forced reload + more study while offline count only unseen answers',
    async () => {
      const disk = memdisk()
      const lost = {
        owner: other,
        async rpc(name, p) {
          const reply = await bob.rpc(name, p)
          if (name === 'yaji_push') throw Error('connection lost')
          return reply
        },
      }
      let mobile = await profile(lost, disk)
      let s = mobile.current
      engine.record(s, 'learn', 2, time)
      await mobile.save(s)
      await assert.rejects(mobile.sync(), /connection lost/)
      assert(disk.data.meta.submitted)
      mobile = await profile(bob, disk)
      s = mobile.current
      engine.record(s, 'opportunity', 0, time + 1000)
      await mobile.save(s)
      await mobile.sync()
      const remote = (await profile(bob, memdisk())).current
      assert.equal(remote.days[date].answers, 2)
      assert.equal(remote.days[date].correct, 1)
      assert.equal(remote.cards.opportunity.error, true)
      assert.equal(remote.notes.learn, '复习 learn')
    },
  )
  await t.test('a deferred pull never rewinds edits made while a card is open', async () => {
    const mobile = await profile(bob, memdisk()),
      desktop = await profile(bob, memdisk())
    const a = desktop.current
    a.notes.learn = '桌面修改'
    a.notes.opportunity = '另一条同步的笔记'
    await desktop.save(a)
    await desktop.sync()
    assert.equal(await mobile.sync({ safe: () => false }), 'deferred')
    const m = mobile.current
    assert.equal(m.notes.learn, '复习 learn')
    m.notes.learn = '手机修改'
    await mobile.save(m)
    assert.equal(await mobile.sync(), 'conflict')
    assert.equal(mobile.conflict.theirs, '桌面修改')
    assert.equal(mobile.conflict.mine, '手机修改')
    await mobile.sync({ choice: 'mine' })
    assert.equal(mobile.current.notes.opportunity, '另一条同步的笔记')
    await desktop.sync()
    assert.equal(desktop.current.notes.learn, '手机修改')
  })
  await t.test(
    'auth adapter does not request a disabled OAuth provider or retain a password',
    async () => {
      let signedOut = false,
        oauth = false
      const session = {
        access_token: 'test-fixture',
        user: { id: other, email: 'fixture@example.invalid' },
      }
      const adapter = await createYajiAuth(
        (url, key, opts) => {
          assert.equal(opts.auth.flowType, 'pkce')
          return {
            auth: {
              getSession: async () => ({ data: { session: signedOut ? null : session } }),
              setSession: async () => ({ data: { session } }),
              signInWithOAuth: async () => {
                oauth = true
              },
              signOut: async ({ scope }) => {
                assert.equal(scope, 'local')
                signedOut = true
                return {}
              },
            },
          }
        },
        async () => Response.json({ session: { access_token: 'qa', refresh_token: 'qa-only' } }),
      )
      const who = await adapter.login('reader', 'dummy-for-test')
      assert.deepEqual(who, { id: other, handle: 'reader' })
      await assert.rejects(adapter.login(session.user.email, 'dummy-for-test'), /用户名/)
      assert.equal(oauth, false)
      await adapter.logout()
      assert.equal(await adapter.identity(), null)
    },
  )
  async function separateAccount() {
    const id = crypto.randomUUID()
    await db.query('insert into auth.users values($1)', [id])
    return as(id)
  }
  await t.test('new offline edits roll back on a late conflict and survive a lost receipt', async () => {
    const account = await separateAccount()
    const pull = rep => exchange(rep, account, noop)
    const mobile = await pull(newReplica(account.owner))
    let desktop = await pull(newReplica(account.owner))
    const old = b.current(desktop)
    old.notes.word211 = 'desktop'
    desktop = await pull(b.stage(desktop, old))
    const local = b.current(mobile)
    for (let i = 0; i < 212; i++) {
      local.notes['word' + i] = 'phone'
      engine.record(local, 'word' + i, 2, time)
    }
    const queued = b.stage(mobile, local)
    assert.equal(queued.tx.firstImport, false)
    assert.equal(queued.pending.length, 5)
    const stopped = await pull(queued)
    assert.equal(stopped.conflict.key, 'word211')
    assert.deepEqual(b.current(await pull(desktop)), old)
    const retry = resolveConflict(stopped, 'theirs')
    const drop = {
      owner: account.owner,
      async rpc(name, params) {
        const reply = await account.rpc(name, params)
        assert.equal(name, 'yaji_commit_v2')
        assert.equal(reply.ok, true)
        throw Error('missing response')
      },
    }
    await assert.rejects(exchange(retry, drop, noop), /missing response/)
    const seen = b.current(await pull(desktop))
    assert.equal(Object.keys(seen.cards).length, 212)
    assert.equal(seen.days[date].answers, 212)
    assert.equal(seen.notes.word211, 'desktop')
    assert.deepEqual(b.current(await pull(retry)), seen)
    assert.deepEqual(b.current(await pull(desktop)), seen)
  })
  await t.test('guest consent rechecks the empty account after a stale preview', async () => {
    const account = await separateAccount()
    const desk = await profile(account, memdisk())
    const phone = await profile(account, memdisk())
    assert(desk.canImport)
    const changed = phone.current
    changed.goal = 42
    await phone.save(changed)
    await phone.sync()
    const guest = engine.initial()
    guest.notes.learn = 'private'
    await assert.rejects(desk.sync({ importState: guest }), /云端已有进度/)
    await desk.sync()
    assert.equal(desk.current.goal, 42)
    assert.deepEqual(desk.current.notes, {})
    assert(!desk.canImport)
    assert.equal(guest.notes.learn, 'private')
  })
  await t.test(
    'active lesson uploads after reconnect and keeps edits made during the request',
    async () => {
      const account = await separateAccount()
      let phone,
        added = false
      const slow = {
        owner: account.owner,
        async rpc(name, args) {
          if (!added && name === 'yaji_push') {
            added = true
            const update = phone.current
            engine.record(update, 'opportunity', 0, time)
            update.notes.learn = 'second edit'
            await phone.save(update)
          }
          return account.rpc(name, args)
        },
      }
      phone = await profile(slow, memdisk())
      const start = phone.current
      engine.record(start, 'learn', 2, time)
      await phone.save(start)
      assert.equal(
        await phone.sync({ safe: () => false, apply: () => assert.fail('rewound a card') }),
        'deferred',
      )
      const desk = await profile(account, memdisk())
      assert.equal(desk.current.days[date].answers, 2)
      assert.equal(desk.current.notes.learn, 'second edit')
      assert(desk.current.cards.opportunity.error)
      await phone.sync()
      assert.equal(phone.current.days[date].answers, 2)
    },
  )
  await t.test(
    'reserved dictionary word survives study, membership, removal and snapshot restore',
    async () => {
      const account = await separateAccount()
      const { w, zh } = JSON.parse(source('../../data/words.json')).prototype
      dictionary.prototype = { w, zh }
      const p = await profile(account, memdisk())
      const v = p.current
      engine.record(v, 'prototype', 0, time)
      v.notes.prototype = '原型'
      v.stars.push('prototype')
      v.custom.prototype = { w, zh }
      await p.save(v)
      await p.sync()
      const snap = await p.preview(await p.checkpoint())
      for (const k of ['cards', 'notes', 'stars', 'custom']) assert.deepEqual(snap[k], v[k])
      const other = await profile(account, memdisk())
      const edited = other.current
      delete edited.custom.prototype
      edited.stars = []
      await other.save(edited)
      await other.sync()
      await p.sync()
      assert.deepEqual(p.current.custom, {})
      assert.deepEqual(p.current.stars, [])
      assert.deepEqual(p.current.cards, v.cards)
    },
  )
  await t.test(
    'concurrent grading counts the same new word once and preserves real attempts',
    async () => {
      const account = await separateAccount()
      const desk = await profile(account, memdisk())
      const phone = await profile(account, memdisk())
      for (const client of [desk, phone]) {
        const local = client.current
        engine.record(local, 'learn', 2, time)
        local.notes.learn = 'same'
        await client.save(local)
        assert.notEqual(await client.sync(), 'conflict')
      }
      const current = (await profile(account, memdisk())).current
      assert.equal(current.days[date].new, 1)
      assert.equal(current.days[date].answers, 2)
      assert.equal(current.cards.learn.streak, 1)
    },
  )
})
