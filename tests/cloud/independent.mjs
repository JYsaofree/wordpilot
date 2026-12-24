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
  yaji_commit_v2: 'select public.yaji_commit_v2($1::uuid,$2::bigint,$3::jsonb,$4::boolean,$5::jsonb) as r',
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
          yaji_commit_v2: [p.p_device,p.p_seq,JSON.stringify(p.p_batches),p.p_import,JSON.stringify(p.p_refs)],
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
  await t.test('13 SQL checks for atomic import, retries and account isolation', async()=>{
    const r=await db.exec(source('./rollback-v2.sql'))
    assert.deepEqual(JSON.parse(r.at(-1).rows[0].verification),{passed:13,fixtures_removed:true})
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
  const time=new Date(2026,11,24,10,0).getTime(),date=engine.day(0,new Date(time))
// Additional acceptance conditions for the 3570570 handoff. No live project access.
  async function account() {
    const id = crypto.randomUUID()
    await db.query('insert into auth.users values($1)', [id])
    return as(id)
  }
  const fresh=api=>profile(api,memdisk())
  const guard=x=>x.then(result=>({result})).catch(e=>({error:e.message}))
  const countNotes=v=>Object.keys(v.notes).length
  const writeLeftRight=async(api,first)=>{
    const initial=await fresh(api)
    const data=initial.current
    data.custom['blue meadow']={w:'blue meadow',zh:'蓝色草地'}
    await initial.save(data)
    await initial.sync()
    const a=await fresh(api), b=await fresh(api)
    const edit=a.current,remove=b.current
    edit.notes['blue meadow']='second device remembers'
    delete remove.custom['blue meadow']
    await a.save(edit);await b.save(remove)
    const order=first==='delete'?[b,a]:[a,b]
    const events=[]
    for(const device of order)events.push(await guard(device.sync()))
    const wire=await api.rpc('yaji_pull',{p_after:0,p_limit:200})
    const cloud=await guard(fresh(api).then(x=>Object.keys(x.current.notes).length))
    const bad=wire.items.some(x=>x.kind==='note'&&x.value!==null)&&!wire.items.some(x=>x.kind==='custom'&&x.value!==null)
    console.log('CASE',first,{events,cloud,orphan:bad})
    assert(!bad&&!cloud.error,'新设备无法从云端加载完整存档')
  }
  for(const first of ['delete','note']){
    await t.test('custom removal vs offline note, '+first+' first',async()=>writeLeftRight(await account(),first))
  }
  await t.test('two consented devices cannot mix unrelated guest histories',async()=>{
    const api=await account()
    let gate,release
    const arrived=new Promise(r=>{gate=r}), go=new Promise(r=>{release=r})
    let blocked=false
    const delayed={owner:api.owner,rpc:async(name,p)=>{
      if(!blocked&&['yaji_push','yaji_commit_v2'].includes(name)){blocked=true;gate();await go}
      return api.rpc(name,p)
    }}
    const a=await fresh(delayed),b=await fresh(api)
    const x=engine.initial(),y=engine.initial()
    x.notes.learn='guest A';y.notes.achieve='guest B'
    const pending=guard(a.sync({importState:x}))
    await Promise.race([arrived,pending.then(()=>{throw Error('missing first push')})])
    const winner=await guard(b.sync({importState:y}))
    release()
    const late=await pending
    const now=await fresh(api)
    console.log('CASE import',{winner,late,keys:Object.keys(now.current.notes)})
    assert.deepEqual(now.current.notes,y.notes)
    assert.deepEqual(x.notes,{learn:'guest A'})
    await guard(a.sync())
    assert.deepEqual((await fresh(api)).current.notes,y.notes)
  })
  await t.test('a 212-note import no longer sends separate commits',async()=>{
    const api=await account()
    let pushes=0
    const wrapped={owner:api.owner,rpc:async(name,p)=>{
      if(name==='yaji_push'&&++pushes===2)throw Error('network gap')
      return api.rpc(name,p)
    }}
    const a=await fresh(wrapped)
    const x=engine.initial()
    for(let i=0;i<212;i++)x.notes['word'+i]='word'+i
    const first=await guard(a.sync({importState:x}))
    const partial=countNotes((await fresh(api)).current)
    await a.sync()
    const end=countNotes((await fresh(api)).current)
    console.log('CASE multi-batch',{first,partial,end})
    assert.equal(end,212)
    assert([0,212].includes(partial),'断点时对其他设备公开了不完整档案')
  })
  await t.test('guest import replay after lost response does not duplicate study history',async()=>{
    const api=await account()
    let lost=false
    const wrapped={owner:api.owner,rpc:async(name,p)=>{
      const a=await api.rpc(name,p)
      if(!lost&&name!=='yaji_pull'){lost=true;throw Error('lost reply')}
      return a
    }}
    const disk=memdisk(),a=await profile(wrapped,disk)
    const x=engine.initial()
    engine.record(x,'learn',2,time)
    await assert.rejects(a.sync({importState:x}),/lost reply/)
    const resumed=await profile(api,disk)
    await resumed.sync()
    assert.equal((await fresh(api)).current.days[date].answers,1)
    assert.equal(resumed.current.days[date].answers,1)
  })
})
