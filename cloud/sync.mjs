// Public contract for the offline-first Yaji v1 engine. Use one serialized queue per account and device.
import { nextCard, record } from '../engine.js?v=37memory3'

const settings = ['book', 'goal', 'batch', 'theme', 'accent', 'voice', 'order', 'autoplay']
const maps = { custom: 'custom', card: 'cards', note: 'notes', day: 'days' }
const counters = ['new', 'review', 'correct', 'answers', 'seconds', 'skips']
const own = (o, k) => Object.hasOwn(o, k)
const copy = structuredClone
const slot = (k, id) => JSON.stringify([k, id])
const bytes = (x) => new TextEncoder().encode(JSON.stringify(x)).length
function canonical(x) {
  if (Array.isArray(x)) return x.map(canonical)
  if (x && typeof x === 'object')
    return Object.fromEntries(
      Object.keys(x)
        .sort()
        .map((k) => [k, canonical(x[k])]),
    )
  return x
}
const equal = (x, y) => JSON.stringify(canonical(x)) === JSON.stringify(canonical(y))

// A drill that changed only its timestamp can coexist with another drill or
// a provable single due answer. Replay it to check the seven-day observation.
// Daily counters are separate deltas and must never be replayed into the queue.
function mergeDrill(base, mine, theirs) {
  if (!base || base.skipped || base.interval < 7 || !mine || !theirs) return
  // A third device may have credited a restored skip without changing its
  // schedule. Keep that credit when comparing and replaying the two plans.
  if (base.newCounted === false && mine.newCounted === false && theirs.newCounted === true) {
    base = { ...base, newCounted: true }
    mine = { ...mine, newCounted: true }
  }
  const onlyDrill = (c) => Number.isSafeInteger(c.drillAt) &&
    c.drillAt > Math.max(base.gradedAt || 0, base.drillAt || 0) &&
    equal(c, { ...base, drillAt: c.drillAt })
  const localDrill = onlyDrill(mine), remoteDrill = onlyDrill(theirs)
  if (localDrill && remoteDrill) return mine.drillAt > theirs.drillAt ? mine : theirs
  if (!localDrill && !remoteDrill) return
  const [drill, graded] = localDrill ? [mine, theirs] : [theirs, mine]
  const { gradedAt, dueTest } = graded
  if (!dueTest || dueTest.date === base.dueTest?.date ||
      !Number.isSafeInteger(gradedAt) || gradedAt < base.due ||
      gradedAt >= 8640000000000000 || ![0, 1, 2].includes(graded.lastGrade)) return
  const replay = (prior) => {
    const item = { k: 'word', type: 'spell', hint: dueTest.hint }
    const session = { mode: 'review', index: 0, items: [item] }
    const state = { cards: { word: prior }, days: {}, session }
    record(state, item.k, dueTest.correct ? 2 : graded.lastGrade, gradedAt)
    return state.cards.word
  }
  if (!equal(replay(base), graded)) return
  // Earlier practice can disqualify a week check. Later practice belongs
  // to the next interval. Never silently change the grade or its schedule.
  const later = drill.drillAt > gradedAt
  const merged = later ? nextCard(graded, 2, drill.drillAt, { type: 'card' }, 'recall') : replay(drill)
  const field = later ? 'drillAt' : 'weekCheck'
  if (equal({ ...merged, [field]: graded[field] }, graded)) return merged
}

// Older cards lack introduction metadata. Keep their existing sync behavior.
const countedNew = (card) => card && (card.newCounted ?? !card.skipped)

function sameSelection({ kind, mine, theirs }) {
  // Introduction credit belongs to the combined statistics, not the study plan.
  if (kind === 'card' && mine && theirs)
    return equal({ ...mine, newCounted: theirs.newCounted }, theirs)
  return equal(mine, theirs)
}

// The v1 RPC reserves "prototype", a real CET word. Use a namespaced
// wire key. Custom book membership for this built-in word is boolean.
const prototypeKey = 'word:prototype'
const membershipKey = 'book:prototype'
function flatten(s) {
  const r = new Map()
  const put = (kind, key, value) => {
    if (key === 'prototype') {
      if (kind === 'custom') return put('star', membershipKey, true)
      key = prototypeKey
    }
    r.set(slot(kind, key), { kind, key, value: copy(value) })
  }
  for (const key of settings) put('setting', key, s[key])
  for (const [kind, field] of Object.entries(maps)) {
    for (const [key, v] of Object.entries(s[field])) put(kind, key, v)
  }
  for (const key of s.stars) put('star', key, true)
  if (s.session) put('session', 'current', s.session)
  return r
}

// No credentials, writer token or local IndexedDB revision goes into the upload.
export function createBridge({ initial, validate }, dictionary) {
  const check = (s) => validate(copy(s), dictionary)
  function restore(items) {
    const s = initial()
    for (const { kind, key: wireKey, value } of items) {
      let key = wireKey
      if (value === null) continue
      if (typeof key !== 'string' || ['constructor', 'prototype', '__proto__'].includes(key))
        throw Error('Invalid item key')
      if (kind === 'star' && key === membershipKey && value === true) {
        const { w, zh } = dictionary.prototype
        s.custom.prototype = { w, zh }
        continue
      }
      if (key === prototypeKey && ['star', 'note', 'card'].includes(kind)) key = 'prototype'
      if (kind === 'setting' && settings.includes(key)) s[key] = copy(value)
      else if (kind === 'star' && value === true) s.stars.push(key)
      else if (kind === 'session' && key === 'current') s.session = copy(value)
      else if (own(maps, kind)) s[maps[kind]][key] = copy(value)
      else throw Error('Unsupported item')
    }
    return check(s)
  }
  function current(rep) {
    return restore(Object.values(rep.rows))
  }
  function stage(rep, local, { mode = 'edit', since = null } = {}) {
    if (!rep.ready || rep.pending.length || rep.conflict)
      throw Error('Pull or flush the existing queue first')
    if (!['edit', 'import', 'restore'].includes(mode)) throw Error('Unsupported sync mode')
    if (mode === 'import' && rep.cursor !== 0) throw Error('已有云端进度，必须先预览合并')
    // Only edits made AFTER a queued upload belong to the next request. An
    // interrupted push can have committed upstream even before its HTTP reply.
    const remote = flatten(current(rep)),
      before = since ? flatten(check(since)) : remote
    const after = flatten(check(local))
    const base = (id) => {
      const rev = rep.rows[id]?.rev ?? 0
      // A remote change during the previous upload must cause a normal CAS
      // conflict rather than granting the local writer a version it never saw.
      if (since && !equal(before.get(id)?.value, remote.get(id)?.value)) return rev ? 0 : 1
      return rev
    }
    const ops = []
    // A deferred pull can already contain a card the learner just saw for
    // the first time locally. Equal cards never reach conflict handling.
    // Count both answers but only the remote introduction, even across days.
    const sharedFirsts = new Map()
    // Track local introduction deltas outside the wire payload. A conflict
    // may replace the card's first date or rebase it more than once.
    const pendingFirsts = {}
    for (const [id, { kind, key, value }] of after) {
      if (before.has(id) && equal(before.get(id).value, value)) continue
      if (mode === 'edit' && kind === 'card' && !before.has(id) && countedNew(value)) {
        const other = remote.get(id)?.value
        if (countedNew(other))
          sharedFirsts.set(value.first, (sharedFirsts.get(value.first) || 0) + 1)
        else pendingFirsts[id] = value.first
      }
      if (kind === 'day' && mode === 'edit') {
        const prior = before.get(id)?.value || {}
        const delta = Object.fromEntries(
          counters.map((f) => [f, (value[f] ?? 0) - (prior[f] ?? 0)]),
        )
        if (Object.values(delta).some((n) => n < 0) || delta.correct > delta.answers)
          throw Error('统计回退需先预览恢复')
        // flatten emits cards before daily counters.
        delta.new = Math.max(0, delta.new - (sharedFirsts.get(key) || 0))
        if (Object.values(delta).some((n) => n > 0))
          ops.push({ kind, key, op: 'add', value: delta })
      } else if (!equal(remote.get(id)?.value, value)) {
        // A deferred pull may already contain the competing edit. The view
        // captured before that pull is the common ancestor, not the new row.
        const row = rep.rows[id]
        const merged = since && mode === 'edit' && kind === 'card' && row &&
          equal(row.value, remote.get(id)?.value) && mergeDrill(before.get(id)?.value, value, row.value)
        if (!merged) ops.push({ kind, key, base: base(id), value })
        else if (!equal(merged, row.value)) ops.push({ kind, key, base: row.rev, value: merged })
      }
    }
    for (const [id, { kind, key }] of before) {
      if (!after.has(id)) {
        if (kind === 'day' && mode === 'edit') throw Error('删除历史统计需先预览恢复')
        if (remote.has(id)) ops.push({ kind, key, base: base(id), value: null })
      }
    }
    // Leave headroom for JSONB whitespace and large practice sessions.
    const groups = []
    let group = [],
      size = 0,
      wireBytes = 0
    for (const op of ops) {
      const n = bytes(op)
      if (group.length && (group.length >= 100 || size + n > 300000)) {
        groups.push(group)
        group = []
        size = 0
      }
      group.push(op)
      size += n
      wireBytes += n + 1
    }
    if (group.length) groups.push(group)
    // The server does not carry the static dictionary. Include the old or current
    // definition only for user-created words touched by this device.
    const refs = Object.create(null)
    const remember = (key) => {
      if (typeof key !== 'string' || own(dictionary, key)) return
      const word = after.get(slot('custom', key)) || before.get(slot('custom', key))
      if (word) refs[key] = word.value
    }
    for (const op of ops) {
      if (op.kind === 'custom' && op.value === null) remember(op.key)
      if (op.value !== null && ['note', 'star', 'card'].includes(op.kind)) remember(op.key)
      if (op.kind === 'session' && op.value) {
        for (const item of op.value.items) {
          remember(item.k)
          for (const k of item.choices || []) remember(k)
        }
      }
    }
    // Keep a lesson and its daily counters visible together. Only mark NEW
    // outboxes, as an old one may already have a valid per-batch receipt.
    // Bound ordinary transactions below the v2 limit (600 batches/16 MiB
    // including JSONB whitespace). Retain streaming for oversized histories.
    const atomicEdit = mode === 'edit' && groups.length > 1 &&
      groups.length <= 600 && wireBytes + 2 * groups.length + 1 <= 8 * 1024 * 1024
    const tx = groups.length && (mode === 'import' || Object.keys(refs).length || atomicEdit)
      ? { firstImport: mode === 'import', refs } : null
    return { ...rep, tx, pending: groups, pendingFirsts, ready: !groups.length }
  }
  return { stage, current, restore }
}

export function newReplica(owner, device = crypto.randomUUID()) {
  if (!owner || !device) throw Error('Missing account/device')
  return {
    protocol: 1,
    owner,
    device,
    seq: 1,
    cursor: 0,
    rows: {},
    pending: [],
    conflict: null,
    ready: false,
  }
}

// Save the staged replica in IndexedDB before calling exchange. Never pass a guest state implicitly.
// persist() must durably store the replacement metadata for this account before resolving.
export async function exchange(start, api, persist) {
  if (!start.owner || api.owner !== start.owner || start.protocol !== 1)
    throw Error('Account or protocol mismatch')
  if (typeof persist !== 'function') throw Error('Durable storage required')
  if (start.conflict) return start
  let r = copy(start)
  while (r.pending.length) {
    const groups = r.tx ? r.pending : [r.pending[0]]
    const p = groups[0]
    const a = r.tx ? await api.rpc('yaji_commit_v2', {
      p_device: r.device, p_seq: r.seq, p_batches: groups,
      p_import: r.tx.firstImport, p_refs: r.tx.refs,
    }) : await api.rpc('yaji_push', { p_device: r.device, p_seq: r.seq, p_changes: p })
    if (!a?.ok) {
      if (r.tx?.firstImport && a?.error === 'import_closed') {
        r.pending = []
        r.tx = null
        r.notice = 'occupied'
        r.ready = false
        await persist(copy(r))
        break
      }
      if (a?.error !== 'conflict') throw Error('拒绝写入 ' + (a?.error || 'unknown'))
      const batch = groups.find((g) => g.some((x) => x.kind === a.kind && x.key === a.key))
      const mine = batch?.find((x) => x.kind === a.kind && x.key === a.key)
      if (!mine) throw Error('Invalid conflict response')
      // Never infer a common base for imports, restores, unseen revisions or
      // a second race after rebasing. Persist the replacement before retry.
      const row = r.rows[slot(mine.kind, mine.key)]
      const merged = mine.kind === 'card' && row && mine.base === row.rev &&
        Number.isSafeInteger(a.rev) && a.rev > row.rev &&
        r.pending.some(g => g.some(x => x.kind === 'day' && x.op === 'add' && x.value.answers)) &&
        mergeDrill(row.value, mine.value, a.value)
      if (merged) {
        mine.value = merged
        mine.base = a.rev
        if (!equal(mine.value, a.value)) {
          await persist(copy(r))
          continue
        }
      }
      // A third device can introduce the word while a skip conflict waits.
      // Deduct the original local credit once, even if we now have a new base
      // or a matching plan. Older persisted queues lack this bookkeeping.
      if (mine.kind === 'card' && countedNew(a.value)) {
        const id = slot(mine.kind, mine.key)
        const first = r.pendingFirsts ? r.pendingFirsts[id] :
          mine.base === 0 && !row && countedNew(mine.value) && mine.value.first
        if (first) {
          const day = r.pending.flat().find(
            (x) => x.kind === 'day' && x.op === 'add' && x.key === first,
          )
          if (day?.value.new > 0) day.value.new--
          if (r.pendingFirsts) delete r.pendingFirsts[id]
        }
      }
      r.conflict = {
        kind: a.kind,
        key: a.key,
        mine: copy(mine.value),
        theirs: copy(a.value),
        rev: a.rev,
      }
      // Apply the same credit merge even when no user decision is needed.
      if (sameSelection(r.conflict)) {
        applySelection(r, 'theirs')
        await persist(copy(r))
        continue
      }
      await persist(copy(r))
      return r
    }
    const size = groups.reduce((n, g) => n + g.length, 0)
    if (a.seq !== r.seq || a.last - a.first + 1 !== size + (a.kept || 0))
      throw Error('Invalid receipt')
    if (a.kept) r.notice = 'retained'
    r.pending.splice(0, groups.length)
    r.tx = null
    r.seq++
    r.ready = false
    await persist(copy(r))
  }
  delete r.pendingFirsts
  // A push receipt is not a read cursor. Other devices may have written in between.
  for (let page = 0; page < 500; page++) {
    const a = await api.rpc('yaji_pull', { p_after: r.cursor, p_limit: 200 })
    if (
      !a?.ok ||
      !Number.isSafeInteger(a.next) ||
      a.next < r.cursor ||
      (a.more && a.next === r.cursor)
    )
      throw Error('同步游标异常，请保留本地记录')
    let last = r.cursor
    for (const item of a.items) {
      if (!Number.isSafeInteger(item.rev) || item.rev <= last) throw Error('Invalid item order')
      r.rows[slot(item.kind, item.key)] = item
      last = item.rev
    }
    if (last !== a.next) throw Error('Invalid read cursor')
    r.cursor = a.next
    r.ready = !a.more
    if (r.ready) {
      await persist(copy(r))
      return r
    }
    if (page % 25 === 24) await persist(copy(r))
  }
  throw Error('同步未完成，等待下一次重试')
}

// Require an explicit decision. Rebase only the selected record, never a whole profile.
export function resolveConflict(rep, choice) {
  if (!rep.conflict || !['mine', 'theirs'].includes(choice)) throw Error('请选择保留哪一项')
  const r = copy(rep)
  applySelection(r, choice)
  return r
}

function applySelection(r, choice) {
  const c = r.conflict
  const p = r.pending.find((g) => g.some((x) => x.kind === c.kind && x.key === c.key)),
    idx = p?.findIndex((x) => x.kind === c.kind && x.key === c.key) ?? -1
  if (idx < 0) throw Error('Missing conflicted operation')
  const selected = c[choice]
  // Conflict choices select the study plan. The statistics retain both
  // devices' answers, so a third offline device must see any prior credit.
  if (c.kind === 'card' && selected && !countedNew(selected) &&
      (countedNew(c.mine) || countedNew(c.theirs))) {
    p[idx].value = { ...selected, newCounted: true }
    p[idx].base = c.rev
  } else if (choice === 'mine') p[idx].base = c.rev
  else p.splice(idx, 1)
  if (!p.length) r.pending.splice(r.pending.indexOf(p), 1)
  if (!r.pending.length) r.tx = null
  r.conflict = null
  r.ready = false
}
