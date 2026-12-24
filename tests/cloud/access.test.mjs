import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PGlite } from '@electric-sql/pglite'
import { setupAccess } from './access-fixture.mjs'
import { isName, validatePassword } from '../../cloud/access.mjs'
const origin = 'https://jysaofree.github.io'
test('Only usernames and passwords are accepted', () => {
  assert.equal(isName('reader@example.invalid'), false)
  assert.equal(isName('green_25'), true)
  assert.equal(isName('qa'), true)
  assert.equal(isName('Qa'), true)
  assert.equal(isName('q'), false)
  assert.equal(isName(''), false)
  assert.ok(validatePassword('short', 'short'))
  assert.ok(validatePassword('学'.repeat(25), '学'.repeat(25)))
})
test('20-seat public access', async (t) => {
  const db = new PGlite()
  await db.exec(
    "create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.owner',true),'')::uuid$$;grant usage on schema auth to authenticated;insert into auth.users values(gen_random_uuid());",
  )
  const users = new Map()
  try {
    const fx = await setupAccess(db, users, origin)
    const password = crypto.randomUUID()
    const signup = { name: 'GreenTea', password, action: 'join', key: 'a'.repeat(32) }
    const call = async (data, from = origin, source = 'unit') => {
      const response = await fx.handle(
        new Request(origin + '/functions/v1/yaji-access', {
          method: 'POST',
          headers: { origin: from, 'content-type': 'application/json', 'cf-connecting-ip': source },
          body: JSON.stringify(data),
        }),
      )
      return (await response.json()).result
    }
    const remaining = async () => (await fx.admin.rpc('yaji_capacity')).data.remaining
    await t.test('No credential data available to browser roles', async () => {
      for (const role of ['anon', 'authenticated']) {
        await db.exec('set role ' + role)
        await assert.rejects(db.exec('select * from yaji_gate.recovery'), { code: '42501' })
        await assert.rejects(db.exec('select public.yaji_name_owner(null)'), { code: '42501' })
        await assert.rejects(db.exec('select public.yaji_name_taken(null)'), { code: '42501' })
        await assert.rejects(db.exec('select holder from yaji_gate.seats'), { code: '42501' })
        await assert.rejects(db.exec('select public.yaji_take_code(null,null,null)'), {
          code: '42501',
        })
        await assert.rejects(db.exec('select public.yaji_save_code(null,null,null)'), {
          code: '42501',
        })
        assert.equal((await db.query('select public.yaji_capacity() c')).rows[0].c.remaining, 19)
        await db.exec('reset role')
      }
    })
    await t.test(
      'Registration closes before server prerequisites; validates input, origin, and handles',
      async () => {
        fx.ready(false)
        assert.equal(await call(signup), 'closed')
        fx.ready(true)
        assert.equal(await call(signup, 'https://example.invalid'), 'origin')
        assert.equal(await call({ ...signup, name: 'not mail@example.invalid' }), 'form')
        assert.equal(await call({ ...signup, password: 'x' }), 'form')
        assert.equal(await remaining(), 19)
      },
    )
    await t.test('Register, duplicate prevention and throttling', async () => {
      assert.equal(await call(signup), 'ok')
      assert.equal(await remaining(), 18)
      assert.equal(await call(signup), 'unavailable')
      assert.equal(await call({ ...signup, name: 'abcdef' }), 'slow')
      const r = await db.query('select * from yaji_gate.recovery')
      assert.equal(r.rows.length, 1)
      assert.ok(!JSON.stringify(r.rows).includes(signup.key))
      assert.ok(!JSON.stringify(r.rows).includes(password))
    })
    await t.test(
      'Preserve case on enrollment; enforce exact spelling for all access paths',
      async () => {
        const variant = { ...signup, name: signup.name.toLowerCase() }
        const entry = (await db.query('select owner_id,handle from yaji_gate.recovery')).rows[0]
        assert.equal(entry.handle, signup.name)
        assert.equal(await call(variant, origin, 'distinct'), 'unavailable')
        assert.equal(await remaining(), 18)
        for (const action of ['login', 'recover', 'rotate']) {
          assert.equal(
            await call(
              { ...variant, action, previous: signup.key, key: '5'.repeat(32) },
              origin,
              'case',
            ),
            'invalid',
          )
        }
        assert.equal(await call({ ...signup, action: 'login' }, origin, 'case'), 'ok')
        assert.equal(
          (
            await fx.admin.rpc('yaji_save_code', {
              p_id: entry.owner_id,
              p_handle: variant.name,
              p_digest: 'a'.repeat(64),
            })
          ).data,
          false,
        )
        assert.equal((await fx.admin.rpc('yaji_name_owner', { p_name: variant.name })).data, null)
      },
    )
    const next = crypto.randomUUID()
    await t.test('Wrong code, single-use reset, password check and code replacement', async () => {
      const payload = {
        ...signup,
        action: 'recover',
        key: 'b'.repeat(32),
        previous: signup.key,
        password: next,
      }
      assert.equal(await call({ ...payload, previous: '0'.repeat(32) }), 'invalid')
      assert.equal(await call(payload), 'ok')
      assert.equal(await call(payload), 'invalid')
      assert.equal(
        fx.secrets.get(Buffer.from(signup.name).toString('hex') + '@accounts.yaji.invalid'),
        next,
      )
      const other = { ...signup, action: 'rotate', key: 'c'.repeat(32) }
      assert.equal(await call(other), 'invalid')
      assert.equal(await call({ ...other, password: next }), 'ok')
      assert.equal(
        await call({ ...payload, previous: payload.key, key: 'd'.repeat(32) }),
        'invalid',
      )
      assert.equal(await call({ ...payload, previous: other.key, key: 'e'.repeat(32) }), 'ok')
    })
    await t.test('Same existing Auth ID and password, no email input, no extra seat', async () => {
      const name = 'qa',
        email = 'legacy@example.invalid'
      const id = (await db.query('select id from auth.users where email is null limit 1')).rows[0]
        .id
      users.set(email, { id, email })
      fx.secrets.set(email, 'existing')
      await db.query('insert into yaji_gate.recovery(owner_id,handle) values ($1,$2)', [id, name])
      assert.equal(await call({ ...signup, name }, origin, 'join2'), 'unavailable')
      assert.equal(
        await call({ action: 'login', name: email, password: 'existing' }, origin, 'login'),
        'form',
      )
      assert.equal(
        await call({ action: 'login', name, password: 'existing' }, origin, 'login'),
        'ok',
      )
      assert.equal(
        await call({ action: 'login', name, password: 'wrong' }, origin, 'login'),
        'invalid',
      )
      await db.query("select set_config('test.owner',$1,false)", [id])
      await db.exec('set role authenticated')
      assert.equal((await db.query('select public.yaji_my_name() n')).rows[0].n, name)
      assert.equal((await db.query('select handle from yaji_gate.recovery')).rows.length, 1)
      await db.exec('reset role')
      const rotate = { action: 'rotate', name, password: 'existing', key: '3'.repeat(32) }
      assert.equal(await call(rotate, origin, 'rotate'), 'ok')
      const restore = {
        action: 'recover',
        previous: rotate.key,
        key: 'b'.repeat(32),
        name,
        password,
      }
      assert.equal(await call(restore, origin, 'reset'), 'ok')
      assert.equal(fx.secrets.get(email), password)
      assert.equal(users.get(email).id, id)
      assert.equal(await remaining(), 18)
    })
    await t.test('20 total, no 21st account, existing recovery remains available', async () => {
      await db.exec(
        'insert into auth.users(id) select gen_random_uuid() from generate_series(1,18)',
      )
      assert.equal(await remaining(), 0)
      assert.equal(await call({ ...signup, name: 'greensky' }, origin, 'next'), 'full')
      await assert.rejects(
        db.exec('insert into auth.users(id) values(gen_random_uuid())'),
        /yaji_capacity_reached/,
      )
      assert.equal(
        await call(
          { ...signup, action: 'recover', previous: 'e'.repeat(32), key: 'f'.repeat(32) },
          origin,
          'next',
        ),
        'ok',
      )
      assert.equal(await remaining(), 0)
    })
  } finally {
    await db.close()
  }
})
test('Empty project starts with 20 seats; first signup, exact-case access and recovery at capacity', async () => {
  const db = new PGlite()
  try {
    await db.exec(
      "create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.owner',true),'')::uuid$$;grant usage on schema auth to authenticated;",
    )
    const fx = await setupAccess(db, new Map(), origin)
    const remaining = async () => (await fx.admin.rpc('yaji_capacity')).data.remaining
    const submit = async (payload, source = 'sample') => {
      const response = await fx.handle(
        new Request(origin + '/functions/v1/yaji-access', {
          method: 'POST',
          headers: { origin, 'content-type': 'application/json', 'cf-connecting-ip': source },
          body: JSON.stringify(payload),
        }),
      )
      return (await response.json()).result
    }
    const randomCode = () => crypto.randomUUID().replaceAll('-', '')
    const account = { action: 'join', name: 'QX', password: crypto.randomUUID(), key: randomCode() }
    assert.equal(await remaining(), 20)
    assert.equal(await submit(account), 'ok')
    assert.equal(await remaining(), 19)
    assert.equal(await submit({ ...account, name: 'qx' }), 'unavailable')
    assert.equal(await submit({ ...account, name: 'Qx', action: 'login' }), 'invalid')
    assert.equal(await submit({ ...account, action: 'login' }), 'ok')
    for (let i = 1; i <= 18; i++) {
      assert.equal(
        await submit(
          { ...account, name: 'Reader_' + i, password: crypto.randomUUID(), key: randomCode() },
          'synthetic-' + i,
        ),
        'ok',
      )
      assert.equal(await remaining(), 19 - i)
    }
    const candidates = ['FinalA', 'FinalB'].map((name) => ({
      ...account, name, password: crypto.randomUUID(), key: randomCode(),
    }))
    const outcomes = await Promise.all(candidates.map((user) => submit(user, user.name)))
    assert.deepEqual([...outcomes].sort(), ['full', 'ok'])
    assert.equal(await remaining(), 0)
    const winner = candidates[outcomes.indexOf('ok')]
    assert.equal(await submit({ ...winner, action: 'login' }, winner.name), 'ok')
    assert.equal(await submit({ ...account, name: 'Latecomer' }, 'new-visitor'), 'full')
    const reset = {
      action: 'recover',
      name: account.name,
      previous: account.key,
      key: randomCode(),
      password: crypto.randomUUID(),
    }
    assert.equal(await submit({ ...reset, name: 'qX' }), 'invalid')
    assert.equal(await submit(reset), 'ok')
    assert.equal(await submit(reset), 'invalid')
    assert.equal(await submit({ ...account, action: 'login' }), 'invalid')
    assert.equal(await submit({ ...reset, action: 'login' }), 'ok')
    assert.equal(await remaining(), 0)
  } finally {
    await db.close()
  }
})
