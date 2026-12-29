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
      progress()
      length += value.byteLength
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
  function progress() {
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
    verifiedAsset('./data/words.json?v=34yaji1', release?.words, priority, 'json'),
    verifiedAsset('./data/uk.tsv?v=34yaji1', release?.uk, priority, 'text'),
  ])
  return {
    words,
    ipa: Object.fromEntries(ipa.trim().split('\n').map(line => line.split('\t'))),
  }
}

export async function starterVocabulary(state, canonical) {
  if (!release || !globalThis.crypto?.subtle) return null
  const batch = new AbortController()
  try {
    return await loadStarter(state, canonical, batch)
  } catch (error) {
    // Stop sibling chunks before the caller falls back to the full dictionary.
    batch.abort()
    throw error
  }
}

async function loadStarter(state, canonical, batch) {
  const { heads, clips, chunkSize, chunks, sample } =
    await verifiedAsset('./data/starter.json?v=37recall3', release.starter, 'high', 'json', batch)
  const index = Object.create(null)
  const words = Object.create(null)
  const ipa = Object.create(null)
  const peers = Object.create(null)
  for (const [i, [k, b, en, ex, w]] of heads.entries()) {
    index[k] = { w: w || k, b, en, ex, chunk: Math.floor(i / chunkSize) }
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
  for (const item of state.session?.items || []) {
    requireKey(item.k)
    for (const k of item.choices || []) requireKey(k)
  }
  for (const k of state.stars) requireKey(k)
  for (const map of [state.notes, state.cards, state.custom]) {
    for (const k of Object.keys(map || {})) requireKey(k)
  }
  if (needed.size > 10) return null
  await Promise.all(Array.from(needed, async id => {
    const path = './data/cards-' + id + '.json?v=37recall3'
    include(await verifiedAsset(path, chunks[id], 'high', 'json', batch))
  }))
  return { index, words, ipa, peers, clips }
}
