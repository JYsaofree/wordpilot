import { projectUrl, publishableKey } from './project.mjs'
const allowed = new Set([
  'yaji_commit_v2',
  'yaji_push',
  'yaji_pull',
  'yaji_checkpoint',
  'yaji_backups',
  'yaji_read_backup',
])

// getToken() returns the current Supabase Auth user's access token, never a project secret.
// Verify the account on each new token. Bind EVERY request to that exact token, even across sign-outs.
export function openAccount(owner, getToken, fetcher = globalThis.fetch) {
  if (!owner || typeof getToken !== 'function') throw Error('Login required')
  let verified = null
  let closed = false
  const pending = new Set()
  async function rpc(name, params = {}) {
    if (closed || !allowed.has(name)) throw Error('Inactive account or unsupported request')
    const token = await getToken()
    if (closed || !token || typeof token !== 'string')
      throw Object.assign(Error('Login required'), { status: 401 })
    const ctrl = new AbortController()
    pending.add(ctrl)
    const timeout = setTimeout(() => ctrl.abort(), 20000)
    const headers = {
      apikey: publishableKey,
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
    }
    const req = async (path, method, body) => {
      const r = await fetcher(projectUrl + path, {
        method,
        headers,
        body,
        cache: 'no-store',
        redirect: 'error',
        credentials: 'omit',
        signal: ctrl.signal,
      })
      if (!r.ok) throw Object.assign(Error('Supabase HTTP ' + r.status), { status: r.status })
      return r.json()
    }
    try {
      if (verified !== token) {
        const user = await req('/auth/v1/user', 'GET')
        if (closed || user?.id !== owner || user?.is_anonymous) throw Error('Account mismatch')
        verified = token
      }
      const data = await req('/rest/v1/rpc/' + name, 'POST', JSON.stringify(params))
      if (closed || (await getToken()) !== token || closed)
        throw Error('Session changed, retry with original account')
      return data
    } finally {
      clearTimeout(timeout)
      pending.delete(ctrl)
    }
  }
  return Object.freeze({
    owner,
    rpc,
    close() {
      closed = true
      verified = null
      for (const ctrl of pending) ctrl.abort()
    },
  })
}
