import { projectUrl, publishableKey } from './project.mjs'
import { openAccount } from './rpc.mjs'

const storageKey = 'yaji-bgnltihr-auth-v1'
// The SDK refreshes expired sessions over the network. Offline, use only
// the cached identity to reopen an existing disk. RPCs still require Auth.
export function offlineIdentity() {
  try {
    const user = JSON.parse(localStorage.getItem(storageKey))?.user
    if (user?.id && !user.is_anonymous) return { id: user.id, email: user.email || '' }
  } catch {}
  return null
}
export function hasLogin() {
  try {
    return (
      !!localStorage.getItem(storageKey) ||
      (new URLSearchParams(location.search).has('code') &&
        !!localStorage.getItem(storageKey + '-code-verifier'))
    )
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
      detectSessionInUrl:
        new URLSearchParams(globalThis.location?.search).has('code') && hasLogin(),
    },
  })
  const read = async () => {
    const { data, error } = await auth.getSession()
    if (error) throw error
    const s = data?.session
    return s && !s.user?.is_anonymous ? s : null
  }
  const pub = (s) => (s?.user?.id ? { id: s.user.id, email: s.user.email || '' } : null)
  return {
    async identity() {
      return pub(await read())
    },
    async login(email, password) {
      const { data, error } = await auth.signInWithPassword({ email: email.trim(), password })
      if (error || !data?.session) throw Error('请检查邮箱、密码及邮箱确认状态')
      return pub(data.session)
    },
    async githubEnabled() {
      const r = await request(projectUrl + '/auth/v1/settings', {
        headers: { apikey: publishableKey },
        cache: 'no-store',
        redirect: 'error',
        credentials: 'omit',
        signal: AbortSignal.timeout(8000),
      })
      return r.ok && (await r.json()).external?.github === true
    },
    async github() {
      if (!(await this.githubEnabled())) throw Error('此项目尚未启用 GitHub 登录')
      const target = new URL('./', location.href)
      if (target.origin !== 'https://jysaofree.github.io' || target.pathname !== '/wordpilot/yaji/')
        throw Error('此预览环境未配置第三方回调')
      const { error } = await auth.signInWithOAuth({
        provider: 'github',
        options: { redirectTo: target.href },
      })
      if (error) throw error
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
