import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { PGlite } from '@electric-sql/pglite'
import { pathToFileURL } from 'node:url'
if (!process.argv[2]) throw Error('Use the isolated browser runner')
const root = pathToFileURL(process.argv[2] + '/')
const db = new PGlite()
const file = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const users = new Map()
let lost = false
await db.exec(
  [
    'create role anon nologin; create role authenticated nologin; create role service_role nologin;',
    'create schema auth; create table auth.users(id uuid primary key);',
    "create function auth.jwt() returns jsonb language sql stable as $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;",
    "create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;",
    'grant usage on schema auth to anon,authenticated;',
    file('db/schema.sql'),
    file('db/policy.sql'),
    file('db/atomic.sql'),
  ].join('\n'),
)
const sql = {
  yaji_commit_v2: 'select public.yaji_commit_v2($1::uuid,$2::bigint,$3::jsonb,$4::boolean,$5::jsonb) as r',
  yaji_push: 'select public.yaji_push($1::uuid,$2::bigint,$3::jsonb) as r',
  yaji_pull: 'select public.yaji_pull($1::bigint,$2::integer) as r',
  yaji_checkpoint: 'select public.yaji_checkpoint() as r',
  yaji_backups: 'select public.yaji_backups() as r',
  yaji_read_backup: 'select public.yaji_read_backup($1::bigint) as r',
}
const server = createServer(async (req, res) => {
  if (req.headers.host !== '127.0.0.1:8571') {
    res.writeHead(403)
    res.end()
    return
  }
  const path = new URL(req.url, 'http://127.0.0.1').pathname
  const send = (v, code = 200) => {
    res.writeHead(code, { 'content-type': 'application/json' })
    res.end(JSON.stringify(v))
  }
  try {
    if (path.startsWith('/wordpilot/yaji/')) {
      const part = path.slice(16) || 'index.html'
      if (!/^[a-zA-Z0-9._/-]+$/.test(part) || part.includes('..') || part.startsWith('.'))
        return send({}, 400)
      let buf = readFileSync(new URL(part, root))
      if (part === 'cloud/project.mjs')
        buf =
          "export const projectUrl=location.origin; export const publishableKey='mock_for_local_test'"
      const ext = extname(part)
      res.writeHead(200, {
        'content-type':
          {
            '.js': 'text/javascript',
            '.mjs': 'text/javascript',
            '.json': 'application/json',
            '.html': 'text/html; charset=utf-8',
            '.css': 'text/css',
            '.png': 'image/png',
            '.webp': 'image/webp',
            '.woff2': 'font/woff2',
            '.svg': 'image/svg+xml',
            '.webmanifest': 'application/manifest+json',
          }[ext] || 'text/plain',
        'cache-control': 'no-store',
      })
      res.end(buf)
      return
    }
    let body = ''
    for await (const chunk of req) body += chunk
    const p = JSON.parse(body || '{}')
    if (path === '/simulate-loss') {
      lost = true
      return send({})
    }
    if (path === '/auth/v1/settings') return send({ external: { email: true, github: false } })
    if (path === '/auth/v1/token') {
      if (!p.email.endsWith('@example.invalid')) return send({}, 400)
      if (!users.has(p.email)) {
        const id = crypto.randomUUID()
        await db.query('insert into auth.users values($1)', [id])
        users.set(p.email, {
          id,
          email: p.email,
          role: 'authenticated',
          aud: 'authenticated',
          is_anonymous: false,
          app_metadata: {},
          user_metadata: {},
        })
      }
      const user = users.get(p.email)
      return send({
        access_token: 'local-' + user.id,
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        refresh_token: 'synthetic',
        token_type: 'bearer',
        user,
      })
    }
    const u = [...users.values()].find((x) => 'Bearer local-' + x.id === req.headers.authorization)
    if (!u) return send({}, 401)
    if (path === '/auth/v1/user') return send(u)
    if (path === '/auth/v1/logout') return send({})
    if (path.startsWith('/rest/v1/rpc/')) {
      const name = path.split('/').pop()
      if (!Object.hasOwn(sql, name)) return send({}, 403)
      const args = {
        yaji_commit_v2: [p.p_device,p.p_seq,JSON.stringify(p.p_batches),p.p_import,JSON.stringify(p.p_refs)],
          yaji_push: [p.p_device, p.p_seq, JSON.stringify(p.p_changes)],
        yaji_pull: [p.p_after, p.p_limit],
        yaji_read_backup: [p.p_rev],
      }
      const result = await db.transaction(async (tx) => {
        await tx.query("select set_config('request.jwt.claims',$1,true)", [
          JSON.stringify({ sub: u.id, is_anonymous: false }),
        ])
        await tx.exec('set local role authenticated')
        return (await tx.query(sql[name], args[name] || [])).rows[0].r
      })
      if (lost && name === 'yaji_push') {
        lost = false
        console.log('simulated lost response')
        return send({}, 503)
      }
      return send(result)
    }
    return send({}, 404)
  } catch (e) {
    if (e.code !== 'ENOENT') console.error(String(e).slice(0, 135))
    send({}, e.code === 'ENOENT' ? 404 : 500)
  }
})
server.listen(8571, '127.0.0.1', () => console.log('QA only ready'))
