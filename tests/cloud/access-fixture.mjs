// Local Auth double. The access handler and migrations under test are the release files.
import { SignJWT } from 'jose'
import { makeHandler } from '../../supabase/functions/yaji-access/handler.mjs'
import { readFileSync } from 'node:fs'
const migration = (name) =>
  readFileSync(new URL('../../supabase/migrations/' + name, import.meta.url), 'utf8')
export async function setupAccess(db, users, origin) {
  const secrets = new Map()
  await db.exec(
    'create role supabase_auth_admin nologin;alter role service_role bypassrls; alter table auth.users add column deleted_at timestamptz, add column email text;',
  )
  await db.exec(migration('20261224131916_yaji_twenty_seats.sql'))
  await db.exec(migration('20261224132158_yaji_account_recovery.sql'))
  let enabled = true
  const find = (id) => [...users.values()].find((u) => u.id === id)
  const admin = {
    rpc: async (name, params) => {
      const args = {
        yaji_capacity: [],
        yaji_name_owner: ['p_name'],
        yaji_name_taken: ['p_name'],
        yaji_save_code: ['p_id', 'p_handle', 'p_digest'],
        yaji_take_code: ['p_handle', 'p_old', 'p_new'],
        yaji_try_access: ['p_bucket', 'p_join'],
      }[name]
      return await db.transaction(async (tx) => {
        await tx.exec('set local role service_role')
        const sql =
          'select public.' + name + '(' + args.map((_, n) => '$' + (n + 1)).join(',') + ') d'
        const r = await tx.query(
          sql,
          args.map((k) => params[k]),
        )
        return { data: r.rows[0].d }
      })
    },
    auth: {
      admin: {
        async createUser({ email, password, email_confirm }) {
          if (users.has(email)) return { error: { code: 'email_exists' } }
          if (!email_confirm || !email.endsWith('@accounts.yaji.invalid'))
            throw Error('unexpected user')
          const u = {
            id: crypto.randomUUID(),
            email,
            aud: 'authenticated',
            role: 'authenticated',
            app_metadata: {},
            user_metadata: {},
            is_anonymous: false,
          }
          await db.query('insert into auth.users(id,email) values($1,$2)', [u.id, u.email])
          users.set(email, u)
          secrets.set(email, password)
          return { data: { user: u } }
        },
        async getUserById(id) {
          return { data: { user: find(id) } }
        },
        async updateUserById(id, { password }) {
          const u = find(id)
          if (!u) return { error: true }
          secrets.set(u.email, password)
          return { data: { user: u } }
        },
      },
    },
  }
  const signingKey = crypto.getRandomValues(new Uint8Array(32))
  const tokens = new Map()
  const handle = makeHandler({
    admin,
    origin,
    sourceSalt: 'test-only',
    ready: async () => enabled,
    async issueSession(email, password, owner) {
      if (users.get(email)?.id !== owner || secrets.get(email) !== password) return null
      const token = await new SignJWT({ role: 'authenticated' })
        .setSubject(owner)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('1h')
        .sign(signingKey)
      tokens.set('Bearer ' + token, users.get(email))
      return { access_token: token, refresh_token: 'local-only' }
    },
    verifyPassword: async (email, p) => (secrets.get(email) === p ? users.get(email)?.id : null),
  })
  return {
    handle,
    tokens,
    secrets,
    admin,
    ready: (value) => {
      enabled = value
    },
  }
}
