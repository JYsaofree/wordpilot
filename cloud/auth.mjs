import { projectUrl, publishableKey } from './project.mjs'
import { openAccount } from './rpc.mjs'

const storageKey = 'yaji-bgnltihr-auth-v1'
// The SDK refreshes expired sessions over the network. Offline, use only
// the cached identity to reopen an existing disk. RPCs still require Auth.
export function offlineIdentity() {
  try {
    const user = JSON.parse(localStorage.getItem(storageKey))?.user
    if (user?.id && !user.is_anonymous)
      return { id: user.id, handle: localStorage.getItem('yaji.name.' + user.id) || '' }
  } catch {}
  return null
}
export function hasLogin() {
  try {
    return !!localStorage.getItem(storageKey)
  } catch {
    return false
  }
}
let loading
async function loadSDK() {
  if (!loading)
    loading = new Promise((resolve, reject) => {
      const el = document.createElement('script')
      el.src = new URL('./vendor/supabase.js', import.meta.url).href
      el.onload = () => resolve(globalThis.supabase.createClient)
      el.onerror = () => {
        loading = null
        reject(Error('登录组件不可用'))
      }
      document.head.append(el)
    })
  return loading
}
export async function createYajiAuth(factory, request = globalThis.fetch) {
  const make = factory || (await loadSDK())
  const { auth } = make(projectUrl, publishableKey, {
    auth: {
      storageKey,
      flowType: 'pkce',
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  })
  const read = async () => {
    const { data, error } = await auth.getSession()
    if (error) throw error
    const s = data?.session
    return s && !s.user?.is_anonymous ? s : null
  }
  const pub = (s) => (s?.user?.id ? { id: s.user.id } : null)
  return {
    async identity({ preferCachedName = false } = {}) {
      const session = await read(),
        user = pub(session)
      // Only the display label can be reused. The session always supplies the
      // owner, and account access still goes through the normal authenticated API.
      if (user?.id && preferCachedName) {
        try {
          const handle = localStorage.getItem('yaji.name.' + user.id)
          if (handle && /^[a-z][a-z0-9_]{1,23}$/i.test(handle)) return { ...user, handle }
        } catch {}
      }
      if (user?.id) {
        try {
          const response = await request(projectUrl + '/rest/v1/rpc/yaji_my_name', {
            method: 'POST',
            headers: {
              apikey: publishableKey,
              Authorization: 'Bearer ' + session.access_token,
              'Content-Type': 'application/json',
            },
            body: '{}',
            cache: 'no-store',
            redirect: 'error',
            credentials: 'omit',
            signal: AbortSignal.timeout(5000),
          })
          const name = response.ok ? await response.json() : null
          if (typeof name === 'string' && /^[a-z][a-z0-9_]{1,23}$/i.test(name)) {
            user.handle = name
            localStorage.setItem('yaji.name.' + user.id, name)
          }
        } catch {}
      }
      return user
    },
    async login(name, password) {
      if (!/^[a-z][a-z0-9_]{1,23}$/i.test(name)) throw Error('用户名格式不正确')
      const response = await request(projectUrl + '/functions/v1/yaji-access', {
        method: 'POST',
        headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', name, password }),
        cache: 'no-store',
        redirect: 'error',
        credentials: 'omit',
        signal: AbortSignal.timeout(18000),
      })
      if (!response.ok) throw Object.assign(Error('登录失败'), { status: response.status })
      const { session } = await response.json()
      if (!session?.access_token || !session?.refresh_token) throw Error('登录失败')
      const { data, error } = await auth.setSession(session)
      if (error || !data.session) throw Error('请重新登录')
      try {
        localStorage.setItem('yaji.name.' + data.session.user.id, name)
      } catch {}
      return { ...pub(data.session), handle: name }
    },
    async change(handle, current, password) {
      const s = await read()
      if (!s?.user?.id || !s.user.email || !handle) throw Error('请重新登录')
      const email = s.user.email
      const other = make(projectUrl, publishableKey, {
        auth: {
          storageKey: 'yaji-verify-' + crypto.randomUUID(),
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      }).auth
      const { data, error } = await other.signInWithPassword({ email, password: current })
      if (error || !data.session) throw Error('密码错误')
      try {
        if (data.user.id !== s.user.id || (await read())?.user?.id !== s.user.id)
          throw Error('账号变化')
        const changed = await auth.updateUser({ password, current_password: current })
        if (changed.error || changed.data?.user?.id !== s.user.id) throw Error('修改未完成')
      } finally {
        await other.signOut({ scope: 'local' }).catch(() => {})
      }
    },
    open(owner) {
      return openAccount(
        owner,
        async () => {
          const s = await read()
          return s?.user?.id === owner ? s.access_token : null
        },
        request,
      )
    },
    watch(owner, changed) {
      const {
        data: { subscription },
      } = auth.onAuthStateChange((event, s) => {
        if (event !== 'INITIAL_SESSION' && (pub(s)?.id ?? null) !== owner) queueMicrotask(changed)
      })
      return () => subscription.unsubscribe()
    },
    async logout() {
      const owner = offlineIdentity()?.id
      if (owner) localStorage.removeItem('yaji.name.' + owner)
      if (globalThis.navigator?.onLine !== false) {
        const { error } = await auth.signOut({ scope: 'local' })
        if (error) throw error
      } else {
        await auth.stopAutoRefresh()
        localStorage.removeItem(storageKey)
        localStorage.removeItem(storageKey + '-code-verifier')
      }
    },
  }
}
