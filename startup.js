// The unbuilt checkout and the single-file edition read the complete dictionary.
const release = /* release hashes */ null

async function verifiedAsset(path, hash, priority, format) {
  const response = await fetch(path, { priority })
  if (!response.ok) throw Error('Missing vocabulary data')
  // The active worker already verified these bytes on install. Do not
  // make another byte copy before parsing an offline response.
  if (!hash || response.headers.get('X-Yaji-Content') === hash || !globalThis.crypto?.subtle)
    return response[format]()
  const bytes = await response.arrayBuffer()
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  if (Array.from(digest, n => n.toString(16).padStart(2, '0')).join('') !== hash)
    throw Error('Incomplete vocabulary data')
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
  const { heads, clips, chunkSize, chunks, sample } =
    await verifiedAsset('./data/starter.json?v=36start1', release.starter, 'high', 'json')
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
    const path = './data/cards-' + id + '.json?v=36start1'
    include(await verifiedAsset(path, chunks[id], 'high', 'json'))
  }))
  return { index, words, ipa, peers, clips }
}
