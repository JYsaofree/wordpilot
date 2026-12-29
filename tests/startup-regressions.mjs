// From the repository root, build the Pages bundle and then run
//   node tests/startup-regressions.mjs
// Node 22+. No network, account, browser, disk writes or external packages.
// Exercise the built startup and app logic. Mock UI, storage and transport.
// This does not test browser resource scheduling or actual account sign-in.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInContext, createContext } from 'node:vm'
import { test } from 'node:test'
import { webcrypto } from 'node:crypto'

const read = path => readFileSync('dist/yaji/' + path, 'utf8')
const app = read('app.js').replace(/^import [^;]*? from ['"][^'"]+['"]\s*$/gm, '')
const startup = read('startup.js').replace(/^export /gm, '')
const auth = read('cloud/auth.mjs').match(/const storageKey = [\s\S]*?export function hasLogin\(\) \{[\s\S]*?^\}/m)?.[0]
assert.ok(auth, 'Expected cloud/auth.mjs to expose the login marker check')
const engine = await import('data:text/javascript;base64,' + Buffer.from(read('engine.js')).toString('base64'))
const starter = JSON.parse(read('data/starter.json'))
const sample = new Set(starter.sample.map(row => row[0]))
const offset = starter.heads.findIndex(([k], i) => i >= 2000 && !sample.has(k))
assert.ok(offset >= 0, 'Expected a word beyond the initial sample')
const key = starter.heads[offset][0]
const chunk = 'cards-' + Math.floor(offset / starter.chunkSize) + '.json'
const full = ['uk.tsv', 'words.json']
const filename = url => url.split('?')[0].split('/').at(-1)
const noop = () => {}

function fixture({ login = false, hold, state = engine.initial(), deferWrite = false } = {}) {
  const requested = [], aborted = [], preload = [], bootSizes = [], saves = []
  let release, finishWrite
  const gate = new Promise(resolve => { release = resolve })
  async function fetch(url, options = {}) {
    const name = filename(url)
    assert.match(name, /^(?:(?:starter|words|cards-\d+)\.json|uk\.tsv)$/)
    requested.push(name)
    if (name === hold) {
      const { signal } = options
      await new Promise((resolve, reject) => {
        gate.then(resolve)
        const abort = () => { aborted.push(name); reject(signal.reason) }
        if (signal?.aborted) abort()
        else signal?.addEventListener('abort', abort, { once: true })
      })
    }
    return new Response(readFileSync('dist/yaji/data/' + name))
  }

  // Accelerate optional-asset deadlines only, leaving the background
  // vocabulary preparation dormant while testing the initial page.
  const timer = (fn, ms, ...args) => {
    if (hold === 'words.json' || !hold) return
    if (ms <= 8000) return setTimeout(fn, 40, ...args)
  }
  class TestSignal extends AbortSignal {
    static timeout(ms) {
      const controller = new AbortController()
      timer(() => controller.abort(new DOMException('Timed out', 'TimeoutError')), ms)
      return controller.signal
    }
  }

  const dialog = Object.assign(new EventTarget(), { dataset: {}, open: false, inert: false })
  const box = { id: 'query', dataset: {}, value: '', matches: () => false, isConnected: true,
    focus() { this.focused = true } }
  const output = { innerHTML: '' }
  dialog.querySelector = () => ({ append: noop })
  const backup = { id: 'backup', isConnected: true, files: [], click: noop }
  const toast = { classList: { add: noop, remove: noop } }
  const controls = {
    dialog, '#query': box, '#results': output, '#backup': backup, '#toast': toast, '#title': { focus: noop },
    'meta[name="theme-color"]': {}, main: { querySelector: () => null }, header: {}
  }
  const listeners = {}
  const document = {
    body: { dataset: {} }, documentElement: { dataset: {} },
    querySelector: q => controls[q] ?? null,
    createElement: () => ({}),
    head: { append: node => preload.push(filename(node.href)) },
    addEventListener: (event, fn) => {
      const previous = listeners[event]
      listeners[event] = previous ? e => { previous(e); fn(e) } : fn
    },
  }
  const tide = {
    cancel: noop, enter: noop, prepareDialog: noop, dialogIn: noop,
    navigate: (from, to, render) => render(),
    openDialog() { dialog.open = true },
    closeDialog() {
      if (!dialog.open) return
      dialog.open = false
      dialog.dispatchEvent(new Event('close'))
    },
  }
  const marker = auth.match(/const storageKey = ['"]([^'"]+)['"]/)[1]
  const context = createContext({
    ...engine, engine, fetch, document, console, Event, EventTarget, performance,
    crypto: webcrypto, TextDecoder, AbortController, AbortSignal: TestSignal, DOMException,
    setTimeout: timer, clearTimeout, setInterval: noop, addEventListener: noop, scrollTo: noop,
    navigator: { onLine: true }, location: new URL('https://example.invalid/yaji/'),
    localStorage: { getItem: k => login && k === marker ? 'fixture' : null },
    matchMedia: () => ({ matches: true, addEventListener: noop }),
    YajiBuddy: { attach: noop }, installTide: () => tide, setStarterClips: noop,
    silence: noop, localVoices: () => [], guest: { load: async () => structuredClone(state) },
    createPanel: () => ({
      async boot(dict, guest) { bootSizes.push(Object.keys(dict).length); return guest },
      schedule: noop,
      save(s, onError, onSaved) {
        saves.push(structuredClone(s))
        if (deferWrite) finishWrite = ok => ok ? onSaved() : onError('写入失败')
        else onSaved?.()
      }
    })
  })
  const run = (source, filename) => runInContext(source, context, { filename })
  run('globalThis.window = globalThis', 'fixture')
  run(read('appearance.js'), 'appearance.js')
  run(auth.replace(/^export /gm, ''), 'cloud/auth.mjs')
  run(startup, 'startup.js')
  // Keep the real boot, change handler, restore, show, navigation and actions.
  // Suppress unrelated markup and capture the asynchronous restore call.
  const code = app.replace(/^boot\(\)\s*$/m, '')
  assert.notEqual(code, app, 'Cannot identify the boot entry point')
  run(code + `
    head = readyQuestion = () => {}
    home = study = () => ''
    const originalRestore = restore
    restore = (...args) => globalThis.restoring = originalRestore(...args)
    if (typeof prepareSearch === 'function') {
      const doSearch = prepareSearch
      prepareSearch = (...args) => globalThis.queryTask = doSearch(...args)
    }
    globalThis.loaded = boot()
  `, 'app.js')
  return {
    requested, aborted, preload, bootSizes, saves, release, dialog, loaded: context.loaded,
    act: context.act, page: () => run('page'), state: () => structuredClone(run('s')),
    box, output, controls, listeners, finishWrite: ok => finishWrite(ok),
    queryTask: () => context.queryTask,
    type(text) { box.value = text; listeners.input({ target: box }) },
    selectBackup() {
      context.act('settings')
      context.act('import')
      backup.files = [{ text: async () => JSON.stringify({ ...engine.initial(), goal: 41 }) }]
      listeners.change({ target: backup })
      assert.ok(context.restoring, 'Expected a restore attempt')
      return context.restoring
    },
  }
}

for (const hold of ['starter.json', chunk]) {
  test('Abort stalled ' + hold + ', fall back and resume the same draft', async () => {
    const state = engine.initial()
    state.stars.push(key)
    state.notes[key] = '保留笔记'
    state.session = { mode: 'spell', book: 'cet4', items: [{ k: key, type: 'spell' }], index: 0, results: [], draft: 'sav' }
    const f = fixture({ hold, state })
    let watchdog
    try {
      await Promise.race([f.loaded, new Promise((_, reject) => {
        watchdog = setTimeout(() => reject(Error('Boot blocked by ' + hold)), 1200)
      })])
      assert.deepEqual(f.aborted, [hold])
      assert.deepEqual(f.requested.filter(p => full.includes(p)).sort(), full)
      assert.deepEqual(f.bootSizes, [starter.heads.length])
      assert.equal(f.page(), 'home')
      f.act('daily')
      assert.equal(f.page(), 'study')
      assert.deepEqual(f.state(), state)
      assert.equal(f.saves.length, 0)
    } finally {
      clearTimeout(watchdog)
      f.release()
    }
  })
}

for (const cancel of [true, false]) {
  test(cancel ? 'Closing settings invalidates pending restore' : 'Active restore waits for confirmation', async () => {
    const f = fixture({ hold: 'words.json' })
    await f.loaded
    assert.deepEqual(f.bootSizes, [sample.size])
    const pending = f.selectBackup()
    assert.ok(f.requested.includes('words.json'))
    if (cancel) {
      f.act('close')
      f.act('daily')
      assert.equal(f.page(), 'study')
      assert.equal(f.dialog.open, false)
    }
    const before = f.state()
    f.release()
    await pending
    assert.deepEqual(f.state(), before)
    assert.equal(f.dialog.open, !cancel)
    if (cancel) {
      assert.equal(f.page(), 'study')
      assert.doesNotMatch(f.dialog.innerHTML, /确认恢复/)
    } else {
      assert.match(f.dialog.innerHTML, /确认恢复/)
      assert.equal(f.saves.length, 0)
      f.act('confirm')
      assert.equal(f.state().goal, 41)
      assert.equal(f.saves.length, 1)
    }
  })
}

for (const commit of [true, false]) {
  test('Guest replacement waits for storage, then handles ' + (commit ? 'commit' : 'abort'), async () => {
    const f = fixture({ deferWrite: true })
    await f.loaded
    const before = f.state()
    await f.selectBackup()
    f.act('confirm')
    assert.deepEqual(f.state(), before)
    assert.equal(f.dialog.open, true)
    assert.doesNotMatch(f.dialog.dataset.msg || '', /已恢复/)
    f.act('confirm')
    assert.equal(f.saves.length, 1)
    f.finishWrite(commit)
    assert.equal(f.dialog.open, false)
    if (commit) {
      assert.equal(f.state().goal, 41)
      assert.match(f.dialog.dataset.msg, /已恢复/)
    } else {
      assert.deepEqual(f.state(), before)
      assert.match(f.controls.main.innerHTML, /写入失败/)
    }
  })
}

test('A cancelled restore cannot be confirmed in a later settings dialog', async () => {
  const f = fixture()
  await f.loaded
  await f.selectBackup()
  f.act('close')
  f.act('settings')
  f.act('confirm')
  assert.equal(f.saves.length, 0)
})

for (const login of [true, false]) {
  test((login ? 'Login marker' : 'Guest') + ' without a controller preloads only the needed data', async () => {
    const f = fixture({ login })
    await f.loaded
    const expected = login ? full : ['starter.json']
    assert.deepEqual(f.preload.sort(), expected)
    assert.deepEqual(f.requested.sort(), expected)
    assert.deepEqual(f.bootSizes, [login ? starter.heads.length : sample.size])
    assert.equal(f.page(), 'home')
  })
}

for (const mode of ['query', 'close', 'compose']) {
  test('Search while full dictionary loads: ' + mode, async () => {
    const f = fixture({hold: 'words.json'})
    await f.loaded
    f.act('search')
    assert.equal(f.dialog.open, true)
    assert.equal(f.box.focused, true)
    assert.match(f.output.innerHTML, /可以先输入/)
    if (mode === 'compose') f.listeners.compositionstart({target:f.box})
    f.type('x-r')
    f.type('x-ray')
    assert.doesNotMatch(f.output.innerHTML, /没找到|data-act="detail/)
    if (mode === 'close') f.act('close')
    f.release()
    await f.queryTask()
    if (mode === 'close') {
      assert.equal(f.dialog.open, false)
      assert.doesNotMatch(f.output.innerHTML, /data-act="detail/)
      return
    }
    if (mode === 'compose') {
      assert.doesNotMatch(f.output.innerHTML, /data-act="detail/)
      f.type('达到')
      f.listeners.compositionend({target:f.box})
      assert.match(f.output.innerHTML, /data-act="detail achieve"/)
      return
    }
    assert.equal(f.box.value, 'x-ray')
    assert.match(f.output.innerHTML, /data-act="detail x-ray"/)
    assert.equal(f.requested.filter(p => p === 'words.json').length, 1)
    const events = []
    f.controls['#results .result button'] = {click:()=>events.push('open'),focus:()=>events.push('focus')}
    const press = (key,extra={}) => f.listeners.keydown({target:f.box, key, preventDefault:noop, ...extra})
    press('ArrowDown')
    press('Enter', {isComposing:true})
    press('Enter', {keyCode:229})
    press('Enter')
    assert.deepEqual(events, ['focus','open'])
    assert.equal(f.saves.length, 0)
  })
}

test('Loading more keeps the first 40 result nodes', async () => {
  const f = fixture({login:true})
  await f.loaded
  f.act('search')
  const existing = f.output.innerHTML
  assert.equal((existing.match(/class="row result"/g)||[]).length, 40)
  f.output.querySelectorAll = () => ({length:40})
  let added, removed = false
  f.act('more', {parentNode:f.output,
    insertAdjacentHTML(position, text) { assert.equal(position, 'beforebegin'); added = text },
    remove(){ removed = true }})
  assert.equal(f.output.innerHTML, existing)
  assert.equal(removed,true)
  assert.equal((added.match(/class="row result"/g)||[]).length, 40)
  const keys = text => [...text.matchAll(/data-act="detail ([^"]+)"/g)].map(m=>m[1])
  assert.deepEqual([...keys(existing),...keys(added)], starter.heads.slice(0,80).map(r=>r[0]))
})
