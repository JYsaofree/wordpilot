import { createHash } from 'node:crypto'
import { setupAccess } from '../access-fixture.mjs'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { PGlite } from '@electric-sql/pglite'
import { pathToFileURL } from 'node:url'
if (!process.argv[2]) throw Error('Use the isolated browser runner')
const root = pathToFileURL(process.argv[2] + '/')
// The session preview uses an empty in-memory database and omits fixture controls.
const preview = process.env.YAJI_PREVIEW_ORIGIN
const origin = preview || 'http://127.0.0.1:8571'
const port = preview ? Number(process.env.YAJI_PREVIEW_PORT || 8174) : 8571
if (preview && !/^https:\/\/[a-z\d-]+\.preview\.devinapps\.com$/.test(preview))
  throw Error('Invalid Devin preview origin')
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
const access = await setupAccess(db, users, origin)
const sql = {
  yaji_commit_v2:
    'select public.yaji_commit_v2($1::uuid,$2::bigint,$3::jsonb,$4::boolean,$5::jsonb) as r',
  yaji_push: 'select public.yaji_push($1::uuid,$2::bigint,$3::jsonb) as r',
  yaji_pull: 'select public.yaji_pull($1::bigint,$2::integer) as r',
  yaji_checkpoint: 'select public.yaji_checkpoint() as r',
  yaji_backups: 'select public.yaji_backups() as r',
  yaji_read_backup: 'select public.yaji_read_backup($1::bigint) as r',
}
function fixtureAsset(part) {
  let buf = readFileSync(new URL(part, root))
  if (part === 'cloud/project.mjs')
    return "export const projectUrl=location.origin; export const publishableKey='mock_for_local_test'"
  if (part === 'index.html') {
    buf = buf.toString().replace(/connect-src 'self' https:[^;]+/g, "connect-src 'self'")
    if (preview) buf = buf.replace(
      '<body>',
      '<body><div class="previewNotice">隔离测试 · 请勿输入真实密码 · 服务重启后测试数据重置</div>',
    )
  }
  if (part === 'sw.js') {
    // The isolated site has two different assets. Validate those exact bytes.
    for (const file of ['index.html', 'cloud/project.mjs']) {
      const hash = value => createHash('sha256').update(value).digest('hex')
      buf = buf.toString().replaceAll(hash(readFileSync(new URL(file, root))), hash(fixtureAsset(file)))
    }
  }
  return buf
}

const server = createServer(async (req, res) => {
  if (!preview && req.headers.host !== '127.0.0.1:8571') {
    res.writeHead(403)
    res.end()
    return
  }
  const path = new URL(req.url, origin).pathname
  const send = (v, code = 200) => {
    res.writeHead(code, { 'content-type': 'application/json' })
    res.end(JSON.stringify(v))
  }
  try {
    if (path.startsWith('/wordpilot/yaji/')) {
      const part = path.slice(16) || 'index.html'
      if (!/^[a-zA-Z0-9._/-]+$/.test(part) || part.includes('..') || part.startsWith('.') || part.startsWith('/'))
        return send({}, 400)
      const buf = fixtureAsset(part)
      const ext = extname(part)
      if (preview && ext === '.bin') {
        const range = /^bytes=(\d+)-(\d+)$/.exec(req.headers.range || '')
        if (range) {
          const start = Number(range[1])
          const end = Math.min(Number(range[2]), buf.length - 1)
          if (start > end) {
            res.writeHead(416, { 'content-range': 'bytes */' + buf.length }).end()
            return
          }
          res.writeHead(206, {
            'content-type': 'application/octet-stream',
            'content-range': `bytes ${start}-${end}/${buf.length}`,
            'content-length': end - start + 1,
          })
          res.end(buf.subarray(start, end + 1))
          return
        }
      }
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
    if (preview && ['/seed-original', '/fill-local-seats', '/simulate-loss'].includes(path))
      return send({}, 404)
    let body = ''
    for await (const chunk of req) body += chunk
    const p = JSON.parse(body || '{}')
    if (path === '/rest/v1/rpc/yaji_capacity')
      return send((await access.admin.rpc('yaji_capacity')).data)
    if (path === '/functions/v1/yaji-access') {
      const r = await access.handle(
        new Request(origin + path, {
          method: 'POST',
          headers: { 'content-type': 'application/json', origin: req.headers.origin || '' },
          body,
        }),
      )
      return send(await r.json(), r.status)
    }
    if (path === '/seed-original') {
      if (!/^[a-z][a-z0-9_]{1,23}$/.test(p.handle)) return send({}, 400)
      const email = p.handle + '@example.invalid'
      if (!users.has(email)) {
        const id = crypto.randomUUID()
        await db.transaction(async (tx) => {
          await tx.query('insert into auth.users(id,email) values($1,$2)', [id, email])
          await tx.query(
            'insert into yaji_gate.recovery(owner_id,handle) values($1,$2)',
            [id, p.label || p.handle],
          )
        })
        access.secrets.set(email, p.secret)
        users.set(email, {
          id,
          email,
          role: 'authenticated',
          aud: 'authenticated',
          app_metadata: {},
          user_metadata: {},
          is_anonymous: false,
        })
      }
      return send({})
    }
    if (path === '/fill-local-seats') {
      const { remaining } = (await access.admin.rpc('yaji_capacity')).data
      await db.query(
        'insert into auth.users(id) select gen_random_uuid() from generate_series(1,$1::int)',
        [remaining],
      )
      return send({})
    }
    if (path === '/simulate-loss') {
      lost = true
      return send({})
    }
    if (path === '/auth/v1/settings') return send({ external: { email: true, github: false } })
    if (!preview && path === '/auth/v1/token') {
      if (!users.has(p.email) || access.secrets.get(p.email) !== p.password)
        return send({ message: 'invalid' }, 400)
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
    const u =
      access.tokens.get(req.headers.authorization) ||
      (!preview && [...users.values()].find((x) => 'Bearer local-' + x.id === req.headers.authorization))
    if (!u) return send({}, 401)
    if (path === '/rest/v1/rpc/yaji_my_name') {
      const name = await db.transaction(async (tx) => {
        await tx.query("select set_config('request.jwt.claims',$1,true)", [
          JSON.stringify({ sub: u.id, is_anonymous: false }),
        ])
        await tx.exec('set local role authenticated')
        return (await tx.query('select public.yaji_my_name() n')).rows[0].n
      })
      return send(name)
    }
    if (path === '/auth/v1/user') {
      if (req.method === 'PUT') {
        if (p.current_password !== access.secrets.get(u.email)) return send({}, 400)
        access.secrets.set(u.email, p.password)
      }
      return send(u)
    }
    if (path === '/auth/v1/logout') {
      access.tokens.delete(req.headers.authorization)
      return send({})
    }
    if (path.startsWith('/rest/v1/rpc/')) {
      const name = path.split('/').pop()
      if (!Object.hasOwn(sql, name)) return send({}, 403)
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
server.listen(port, preview ? '0.0.0.0' : '127.0.0.1', () => console.log('QA only ready'))
