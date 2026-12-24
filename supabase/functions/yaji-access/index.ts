import { createClient } from 'npm:@supabase/supabase-js@2.121.0'
import { makeHandler } from './handler.mjs'

const url = Deno.env.get('SUPABASE_URL')!
const priv =
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ||
  JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default
const pub =
  Deno.env.get('SUPABASE_ANON_KEY') ||
  JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') || '{}').default
if (!priv || !pub || !url) throw Error('Missing Supabase function secrets')
const options = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
}
const admin = createClient(url, priv, options)
Deno.serve(
  makeHandler({
    admin,
    origin: 'https://jysaofree.github.io',
    sourceSalt: priv,
    ready: async () => {
      const r = await fetch(url + '/auth/v1/settings', {
        headers: { apikey: pub },
        redirect: 'error',
        signal: AbortSignal.timeout(6000),
      })
      if (!r.ok) return false
      const settings = await r.json()
      return settings.disable_signup === true && settings.external?.email === true
    },
    issueSession: async (email: string, password: string, owner: string) => {
      const client = createClient(url, pub, options)
      const { data, error } = await client.auth.signInWithPassword({ email, password })
      if (error || !data.session || data.user.id !== owner) return null
      return { access_token: data.session.access_token, refresh_token: data.session.refresh_token }
    },
    verifyPassword: async (email: string, password: string) => {
      // Never let a visitor session replace the service-role authorization header.
      const client = createClient(url, pub, options)
      const { data, error } = await client.auth.signInWithPassword({ email, password })
      if (error || !data.session || data.user.email !== email) return null
      await client.auth.signOut({ scope: 'local' })
      return data.user.id
    },
  }),
)
