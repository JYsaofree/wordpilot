import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { books, exampleMatch } from '../engine.js'

const digest = bytes => createHash('sha256').update(bytes).digest('hex')

// The fast path is a projection of the verified release data, never a
// separately edited vocabulary. Only Pages builds need these extra files.
export function buildStartup(site, words, uk, shell) {
  const read = path => readFileSync(site + '/' + path)
  function emit(path, value) {
    const bytes = JSON.stringify(value)
    writeFileSync(site + '/' + path, bytes)
    return digest(bytes)
  }
  const keys = Object.keys(words)
  const first = new Set(['perfect'])
  for (const book of Object.keys(books)) {
    for (const key of keys.filter(k => words[k].b.includes(book)).slice(0, 30)) first.add(key)
  }
  const heads = keys.map(k => {
    const entry = words[k]
    return [k, entry.b, !!entry.en, !!entry.ex, entry.w === k ? null : entry.w, !!entry.pair]
  })

  // Preserve the complete prompt ambiguity check even for an unfinished
  // spelling or cloze question opened before the full dictionary arrives.
  const meanings = new Map()
  const sentences = new Map()
  const prompts = new Map()
  function add(map, prompt, key) {
    if (!map.has(prompt)) map.set(prompt, [])
    map.get(prompt).push(key)
  }
  for (const key of keys) {
    const { zh, ex } = words[key]
    add(meanings, zh, key)
    const target = ex[3] || key
    const match = exampleMatch(ex[0], target)
    const prompt = ex[0].slice(0, match.index) + '\0' + ex[0].slice(match.index + match[0].length)
    prompts.set(key, prompt)
    if (match[0].toLowerCase() === target) add(sentences, prompt, target)
  }
  function detail(k) {
    const { zh, ex } = words[k]
    const prompt = zh.replaceAll(new RegExp('\\b' + k.replaceAll('.', '\\.') + '\\b', 'gi'), '______')
    const spell = (meanings.get(prompt) || []).filter(other => other !== k)
    const blank = (sentences.get(prompts.get(k)) || []).filter(other => other !== (ex[3] || k))
    return [k, words[k], uk[k], spell, blank]
  }
  const chunks = []
  const chunkSize = 128
  for (let i = 0; i < keys.length; i += chunkSize) {
    const rows = keys.slice(i, i + chunkSize).map(detail)
    chunks.push(emit('data/cards-' + chunks.length + '.json', rows))
  }

  const clips = {}
  for (const accent of ['us', 'gb']) {
    const voice = JSON.parse(read('data/voice-' + accent + '.json'))
    const entries = clips[accent] = {}
    for (const key of first) {
      for (const id of ['w:' + key, 's:' + key]) {
        const studioClip = voice.studio.clips[id]
        if (!studioClip && !voice.clips[id]) continue
        const [start, end] = studioClip || voice.clips[id]
        const name = studioClip ? studioClip[2] : voice.pack
        const bytes = read('data/' + name)
        const clip = bytes.subarray(start, end)
        const hash = digest(clip)
        entries[id] = [name, start, end, bytes.length, hash]
        // Only large prefixes merit a second request on non-Range hosts.
        if (start >= 65536) {
          writeFileSync(site + '/data/start-' + hash + '.mp3', clip)
          entries[id].push(true)
        }
      }
    }
  }
  const hashes = {
    starter: emit('data/starter.json', {
      heads, clips, chunkSize, chunks, sample: Array.from(first, detail),
    }),
    // Optional, generated from the same keys. Do not add to the offline shell.
    glosses: emit('data/glosses.json', keys.map(k => words[k].zh)),
    words: digest(read('data/words.json')),
    wordBytes: read('data/words.json').length,
    uk: digest(read('data/uk.tsv')),
  }
  function inject(path, marker, data) {
    const code = read(path).toString()
    if (!code.includes(marker)) throw Error('Missing build marker in ' + path)
    writeFileSync(site + '/' + path, code.replace(marker, JSON.stringify(data)))
  }
  // Optional, bounded first-play lookups. The full offline index remains in the shell.
  const recordingPages = {}
  for (const accent of ['us', 'gb']) {
    const pages = Array.from({ length: 32 }, () => Object.create(null))
    const voice = JSON.parse(read('data/voice-' + accent + '.json'))
    const oldPack = read('data/' + voice.pack)
    for (const key of keys) {
      let slot = 0
      for (let i = 0; i < key.length; i++) slot = (slot * 31 + key.charCodeAt(i)) % 32
      for (const id of ['w:' + key, 's:' + key]) {
        const part = voice.studio.clips[id]
        if (!part && !voice.clips[id]) continue
        const [start, end] = part || voice.clips[id]
        const pack = part ? part[2] : voice.pack
        const size = part ? voice.studio.packs[pack] : voice.bytes
        if (!(0 <= start && start < end && end <= size)) throw Error('Invalid recording ' + id)
        const row = [pack, start, end, size]
        if (!part) row.push(digest(oldPack.subarray(start, end)), voice.clips[id][2])
        pages[slot][id] = row
      }
    }
    recordingPages[accent] = pages.map((page, i) => {
      const hash = digest(JSON.stringify(page))
      return emit('data/audio-map-' + accent + '-' + i + '-' + hash.slice(0, 16) + '.json', page)
    })
  }
  inject('sound.js', '/* recording pages */ null', recordingPages)
  // Returning readers already load the full dictionary. Keep standalone
  // sentence metadata available without pulling in the startup catalog again.
  const standaloneSentences = Object.fromEntries(Object.entries(clips).map(([accent, rows]) => [
    accent, Object.fromEntries(Object.entries(rows).filter(([key, row]) =>
      key.startsWith('s:') && row[5] && row[2] - row[1] <= 32768)),
  ]))
  inject('sound.js', '/* standalone sentences */ null', standaloneSentences)
  inject('startup.js', '/* release hashes */ null', hashes)
  const assets = Object.fromEntries(shell.map(path => [path, digest(read(path === './' ? 'index.html' : path))]))
  inject('sw.js', "/* shell revision */ ''", '-' + digest(JSON.stringify(assets)).slice(0, 16))
  inject('sw.js', '/* shell hashes */ null', assets)
}
