// The unbuilt checkout and the single-file edition read the complete dictionary.
const release = /* release hashes */ null

// Time out only a lack of data. A large file on a slow link may take
// substantially longer than this limit as long as it keeps making progress.
async function readBytes(response, progress) {
  if (!response.body?.getReader) return response.arrayBuffer()
  const reader = response.body.getReader()
  const chunks = []
  let length = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    if (value.byteLength) {
      length += value.byteLength
      progress(length)
      chunks.push(value)
    }
  }
  if (chunks.length === 1) return chunks[0]
  const bytes = new Uint8Array(length)
  let offset = 0
  for (const part of chunks) {
    bytes.set(part, offset)
    offset += part.byteLength
  }
  return bytes
}

async function verifiedAsset(path, hash, priority, format, batch) {
  const control = batch || new AbortController()
  let timer
  // Count decoded bytes against the matching build, not gzip Content-Length.
  const meter = hash && hash === release?.words && release.wordBytes && typeof document !== 'undefined'
    ? document.getElementById?.('loadBook') : null
  let nextPaint = meter ? performance.now() + 900 : 0
  function progress(length) {
    if (length && meter?.isConnected && performance.now() >= nextPaint) {
      nextPaint = performance.now() + 180
      const fraction = Math.min(1, length / release.wordBytes)
      meter.querySelector('progress').value = fraction
      meter.lastElementChild.textContent = Math.floor(fraction * 100) + '%'
      meter.hidden = false
    }
    clearTimeout(timer)
    timer = setTimeout(() => control.abort(), batch ? 6000 : 18000)
  }
  let bytes
  try {
    progress()
    const response = await fetch(path, { priority, signal: control.signal })
    if (!response.ok) throw Error('Missing vocabulary data')
    // Avoid an extra byte copy for worker-verified and standalone responses.
    if (globalThis.location?.protocol === 'file:' || (hash && response.headers.get('X-Yaji-Content') === hash))
      return await response[format]()
    progress()
    bytes = await readBytes(response, progress)
  } finally {
    clearTimeout(timer)
  }
  if (meter?.isConnected && !meter.hidden) {
    meter.hidden = true
    const status = meter.previousElementSibling
    if (status) status.textContent = '正在核对词书…'
  }
  if (hash && globalThis.crypto?.subtle) {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
    if (Array.from(digest, n => n.toString(16).padStart(2, '0')).join('') !== hash)
      throw Error('Incomplete vocabulary data')
  }
  const text = new TextDecoder().decode(bytes)
  return format === 'json' ? JSON.parse(text) : text
}

export async function fullVocabulary(priority) {
  const [words, ipa] = await Promise.all([
    verifiedAsset('./data/words.json?v=37tide24pages1', release?.words, priority, 'json'),
    verifiedAsset('./data/uk.tsv?v=34yaji1', release?.uk, priority, 'text'),
  ])
  return {
    words,
    ipa: Object.fromEntries(ipa.trim().split('\n').map(line => line.split('\t'))),
  }
}

export async function starterVocabulary(state, canonical, account = false) {
  if (!release || !globalThis.crypto?.subtle) return null
  const batch = new AbortController()
  try {
    return await loadStarter(state, canonical, batch, account)
  } catch (error) {
    // Stop sibling chunks before the caller falls back to the full dictionary.
    batch.abort()
    throw error
  }
}

async function loadStarter(state, canonical, batch, account) {
  const { heads, clips, chunkSize, chunks, sample } =
    await verifiedAsset('./data/starter.json?v=37tide24pages1', release.starter, 'high', 'json', batch)
  const index = Object.create(null)
  const words = Object.create(null)
  const ipa = Object.create(null)
  const peers = Object.create(null)
  for (const [i, [k, b, en, ex, w, pair]] of heads.entries()) {
    index[k] = { w: w || k, b, en, ex, pair, chunk: Math.floor(i / chunkSize) }
  }
  function include(rows) {
    for (const [k, entry, pronunciation, spell, blank] of rows) {
      words[k] = entry
      if (pronunciation) ipa[k] = pronunciation
      peers[k] = { spell, blank }
    }
  }
  include(sample)
  // Load real entries for every reference before the normal save validator
  // runs. A broad history is cheaper to load as one complete dictionary.
  const needed = new Set()
  function requireKey(key) {
    const k = canonical(key)
    if (index[k] && !words[k]) needed.add(index[k].chunk)
  }
  if (!account) {
    for (const item of state.session?.items || []) {
      requireKey(item.k)
      for (const k of item.choices || []) requireKey(k)
    }
    for (const k of state.stars) requireKey(k)
    for (const map of [state.notes, state.cards, state.custom]) {
      for (const k of Object.keys(map || {})) requireKey(k)
    }
  }
  if (needed.size > 10) return null
  // Reuse the verified card blocks. Search text and notes stay local.
  // An interactive miss must not abort the boot batch or poison future retries.
  const loading = new Map()
  function block(id, control) {
    if (!loading.has(id)) {
      const path = './data/cards-' + id + '.json?v=37tide24pages1'
      loading.set(id, verifiedAsset(path, chunks[id], 'high', 'json', control)
        .then(include).finally(() => loading.delete(id)))
    }
    return loading.get(id)
  }
  await Promise.all(Array.from(needed, id => block(id, batch)))
  async function loadWord(k) {
    if (!index[k]) throw Error('Unknown headword')
    if (!words[k]) await block(index[k].chunk, new AbortController())
    if (!words[k]) throw Error('Missing headword')
  }
  let glossTask
  const catalog = { index, words, ipa, peers, clips, loadWord, loadGlosses }
  function loadGlosses() {
    // Used by early Chinese search and the complete account validator.
    // It is aligned with heads by build order, never by user search text.
    if (!glossTask) {
      glossTask = verifiedAsset('./data/glosses.json?v=37tide24pages1', release.glosses,
        'high', 'json', account ? batch : new AbortController()).then(rows => {
        if (rows.length !== heads.length) throw Error('Incomplete definitions')
        catalog.glosses = rows
      }).catch(error => {
        glossTask = null
        throw error
      })
    }
    return glossTask
  }
  if (account) {
    // Recovery and future pulls can reference any word, including aliases.
    // Keep every field read by validate() and createBridge(), independently
    // of the smaller set of complete entries available for rendering.
    await loadGlosses()
    heads.forEach(([k], i) => { index[k].zh = catalog.glosses[i] })
  }
  return catalog
}
