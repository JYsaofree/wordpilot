// Run from a built checkout with Node 22+. HTTP loopback only, real timers.
// Simulate a stalled body (not just stalled headers), delayed chunks and corruption.
import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { starterVocabulary, fullVocabulary } from '../dist/yaji/startup.js'
import { initial } from '../engine.js'

const original = globalThis.fetch
const starter = readFileSync('dist/yaji/data/starter.json')
const server = createServer(async (req, res) => {
  res.writeHead(200)
  res.write(starter.subarray(0, 1))
  if (req.url === '/stall') return
  if (req.url === '/corrupt') return res.end(starter.subarray(3))
  for (let i = 1; i <= 3; i++) {
    await wait(2300)
    if (res.destroyed) return
    res.write(starter.subarray(i, i + 1))
  }
  res.end(starter.subarray(4))
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const base = 'http://127.0.0.1:' + server.address().port
const run = mode => {
  globalThis.fetch = (_, opts) => original(base + '/' + mode, opts)
  return starterVocabulary(initial(), k => k)
}
const t = performance.now()
const report = label => console.log('PASS', label, Math.round(performance.now() - t), 'ms')
const watchdog = setTimeout(() => server.closeAllConnections(), 28000)
try {
  const slow = run('progress').then(v => {
    assert.equal(Object.keys(v.words).length, JSON.parse(starter).sample.length)
    report('continuous data with total transfer time over 6s')
  })
  const stale = assert.rejects(run('stall'), {name: 'AbortError'}).then(() => report('stalled starter body'))
  const corrupt = assert.rejects(run('corrupt'), /Incomplete vocabulary data/).then(() => report('integrity check'))
  globalThis.fetch = (_, opts) => original(base + '/stall', opts)
  const full = assert.rejects(fullVocabulary('high'), {name: 'AbortError'}).then(() => report('stalled full dictionary body'))
  await Promise.all([slow, stale, corrupt, full])
} finally {
  clearTimeout(watchdog)
  globalThis.fetch = original
  server.closeAllConnections()
  server.close()
}
