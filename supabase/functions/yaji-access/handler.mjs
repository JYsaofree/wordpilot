// This handler is not part of dist. Only the Edge runtime receives an admin client.
const username = /^[a-z][a-z0-9_]{1,23}$/i
const code = /^[a-f0-9]{32}$/
const encode = (s) => new TextEncoder().encode(s)
const sha = async (s) =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', encode(s))), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('')
// Auth normalizes email addresses. Carry the exact ASCII spelling through its lowercase internal alias.
const address = (name) =>
  Array.from(encode(name), (n) => n.toString(16).padStart(2, '0')).join('') +
  '@accounts.yaji.invalid'
const validPass = (p) =>
  typeof p === 'string' && [...p].length >= 10 && encode(p).length <= 72 && p.trim().length >= 10
export function makeHandler({ admin, origin, sourceSalt, ready, verifyPassword, issueSession }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'apikey, content-type, authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
    'X-Content-Type-Options': 'nosniff',
  }
  const result = (status = 200, message = 'ok') =>
    new Response(JSON.stringify({ result: message }), { status, headers })
  const rpc = async (name, params = {}) => {
    const { data, error } = await admin.rpc(name, params)
    if (error) throw new Error('database_unavailable')
    return data
  }
  const full = async () => (await rpc('yaji_capacity')).remaining === 0
  return async function handle(req) {
    if (req.headers.get('origin') !== origin) return result(403, 'origin')
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers })
    if (req.method !== 'POST') return result(405, 'method')
    if (req.headers.get('content-type')?.split(';')[0] !== 'application/json')
      return result(415, 'type')
    if (Number(req.headers.get('content-length')) > 2048) return result(413, 'size')
    let input
    try {
      let n = 0,
        parts = []
      if (!req.body) return result(400, 'form')
      for await (const part of req.body) {
        n += part.byteLength
        if (n > 2048) return result(413, 'size')
        parts.push(part)
      }
      input = JSON.parse(await new Blob(parts).text())
    } catch {
      return result(400, 'form')
    }
    const { action, name, key, previous, password } = input || {}
    const login = action === 'login'
    if (
      !['join', 'recover', 'rotate', 'login'].includes(action) ||
      typeof name !== 'string' ||
      !username.test(name) ||
      (!login && (typeof key !== 'string' || !code.test(key))) ||
      (action === 'rotate' || login
        ? typeof password !== 'string' || !password || password.length > 128
        : !validPass(password))
    )
      return result(400, 'form')
    if (
      action === 'recover' &&
      (typeof previous !== 'string' || !code.test(previous) || previous === key)
    )
      return result(400, 'form')
    try {
      const ip =
        req.headers.get('cf-connecting-ip') ||
        req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() ||
        'unknown'
      const bucket = await sha(sourceSalt + '|' + new Date().toISOString().slice(0, 10) + '|' + ip)
      if (!(await rpc('yaji_try_access', { p_bucket: bucket, p_join: action === 'join' })))
        return result(429, 'slow')
      const resolve = async () => {
        const id = await rpc('yaji_name_owner', { p_name: name })
        if (!id) return null
        const { data, error } = await admin.auth.admin.getUserById(id)
        if (error || data?.user?.id !== id || !data.user.email || data.user.is_anonymous)
          return null
        return data.user
      }
      if (login) {
        const target = await resolve()
        if (!target) return result(400, 'invalid')
        const pair = await issueSession(target.email, password, target.id)
        if (!pair) return result(400, 'invalid')
        return new Response(
          JSON.stringify({
            result: 'ok',
            session: { access_token: pair.access_token, refresh_token: pair.refresh_token },
          }),
          { status: 200, headers },
        )
      }
      const digest = await sha('yaji-recovery-v1:' + name + ':' + key)
      const email = action === 'join' ? address(name) : (await resolve())?.email
      if (!email) return result(400, 'invalid')
      const handle = name
      if (action === 'recover') {
        const old = await sha('yaji-recovery-v1:' + name + ':' + previous)
        const id = await rpc('yaji_take_code', { p_handle: handle, p_old: old, p_new: digest })
        if (!id) return result(400, 'invalid')
        // Never follow an email reassignment to a different identity.
        const { data, error } = await admin.auth.admin.getUserById(id)
        if (
          error ||
          data?.user?.email !== email ||
          (data.user.banned_until && Date.parse(data.user.banned_until) > Date.now())
        )
          return result(409, 'rotated')
        const changed = await admin.auth.admin.updateUserById(id, { password })
        if (changed.error || changed.data?.user?.id !== id) return result(409, 'rotated')
        return result()
      }
      let owner
      if (action === 'join') {
        if (await full()) return result(409, 'full')
        // Registration is only through this endpoint. Never register real emails on behalf of visitors.
        if (!(await ready())) return result(503, 'closed')
        if (await rpc('yaji_name_taken', { p_name: name })) return result(409, 'unavailable')
        const { data, error } = await admin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
        })
        if (error || !data?.user?.id) {
          if (await full()) return result(409, 'full')
          if (
            ['email_exists', 'user_already_exists'].includes(error?.code) ||
            (await rpc('yaji_name_taken', { p_name: name }))
          )
            return result(409, 'unavailable')
          return result(503, 'unready')
        }
        owner = data.user.id
      } else {
        owner = await verifyPassword(email, password)
        if (!owner) return result(400, 'invalid')
      }
      // No destructive compensating delete if the network drops after Auth created the user.
      try {
        const written = await rpc('yaji_save_code', {
          p_id: owner,
          p_handle: handle,
          p_digest: digest,
        })
        return written === true ? result() : result(503, 'code_incomplete')
      } catch {
        return result(503, 'code_incomplete')
      }
    } catch {
      return result(503, 'unready')
    }
  }
}
