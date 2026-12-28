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
    return [k, entry.b, !!entry.en, !!entry.ex, entry.w === k ? null : entry.w]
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
        const [start, end] = studioClip || voice.clips[id]
        const name = studioClip ? studioClip[2] : voice.pack
        const bytes = read('data/' + name)
        entries[id] = [name, start, end, bytes.length, digest(bytes.subarray(start, end))]
      }
    }
  }
  const hashes = {
    starter: emit('data/starter.json', {
      heads, clips, chunkSize, chunks, sample: Array.from(first, detail),
    }),
    words: digest(read('data/words.json')),
    uk: digest(read('data/uk.tsv')),
  }
  function inject(path, marker, data) {
    const code = read(path).toString()
    if (!code.includes(marker)) throw Error('Missing build marker in ' + path)
    writeFileSync(site + '/' + path, code.replace(marker, JSON.stringify(data)))
  }
  inject('startup.js', '/* release hashes */ null', hashes)
  const assets = Object.fromEntries(shell.map(path => [path, digest(read(path === './' ? 'index.html' : path))]))
  inject('sw.js', '/* shell hashes */ null', assets)
}
