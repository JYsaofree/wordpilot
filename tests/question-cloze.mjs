// Offline. Run with node tests/question-cloze.mjs from a checkout.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { exampleMatch, initial } from '../engine.js'

const dict = JSON.parse(readFileSync('data/words.json'))
const headwords = Object.keys(dict)
const app = readFileSync('app.js', 'utf8')
const block = (start, end) => app.slice(app.indexOf(start), app.indexOf(end, app.indexOf(start)))
const s = initial()
s.session = { items: [], results: [], index: 0 }
const context = {
  dict, headwords, s, exampleMatch, word: k => dict[k], starter: null,
  keys: () => Object.keys(s.custom), short: k => dict[k].zh.split('\n')[0].slice(0, 48),
  needsNewChoices: () => false,
  pronunciation: () => '', btn: (name, text) => text, page: 'home', go: () => {}, persist: () => {},
}
const { front, sentence, retrieval, expectedAnswer, clozeContext, resume, spellingVariants } = runInNewContext([
  block('const esc =', 'const icon ='),
  block('function sentence(', 'function exampleText('),
  block('function clozeLeak(', 'function learningBatch('),
  block('function spellsOut(', 'function needsNewChoices('),
  block('function resume()', 'function current()'),
  block('function spellingPrompt(', 'function gradeButtons('),
  block('function expectedAnswer(', 'function feedbackText('),
  '({ front, sentence, retrieval, expectedAnswer, clozeContext, resume, spellingVariants })',
].join('\n'), context)

let forms = 0, supported = 0, translated = 0
const skipped = [], prompts = new Map()
for (const k of headwords) {
  const { ex } = dict[k]
  const { before, after, target, original } = sentence(k)
  assert.equal(before + original + after, ex[0], k)
  assert.equal(original.toLowerCase(), target, k)
  if (ex[3]) forms++
  const prompt = before + '\0' + after
  if (!prompts.has(prompt)) prompts.set(prompt, [])
  prompts.get(prompt).push(k)
  if (retrieval(k).type === 'spell') skipped.push(k)
}
for (const keys of prompts.values()) {
  for (const k of keys) {
    if (skipped.includes(k)) continue
    supported++
    if (clozeContext(k, sentence(k), keys.length > 1)) translated++
  }
}
assert.deepEqual(skipped.sort(), ['atom', 'bake', 'curl', 'fairy', 'nut'])
const item = (k) => ({ k, type: 'blank' })
const onion = item('onion')
const question = front(onion)
assert.ok(question.includes('我喜欢洋葱。'))
assert.ok(!question.includes('onion'))
assert.equal(onion.hint, undefined)
assert.equal(front(item('achieve')).includes('questionContext'), false)
assert.ok(front(item('envision')).includes('questionContext'))
assert.ok(front(item('envision')).includes('末字母 n'))
assert.equal(retrieval('feeling').type, 'blank') // 1:i is metadata, not a repeated "I".
assert.equal(retrieval('onion', 'blank').type, 'spell')
assert.equal(expectedAnswer(item('frown')), dict.frown.ex[3])
assert.notEqual(expectedAnswer(item('frown')), 'frown')
assert.equal(expectedAnswer({ k: 'frown', type: 'spell' }), 'frown')
assert.ok(front(item('frown')).includes('注意词形变化'))
context.starter = { peers: { onion: { blank: [] } } }
assert.equal(front(onion), question)
context.starter = null

// The same sentence often allows both spellings. Supply the shortest
// distinguishing cue without changing the exact form being tested.
let variants = 0, punctuation = 0
for (const k of headwords) {
  for (const type of ['spell', 'blank']) {
    const target = type === 'blank' ? dict[k].ex[3] || k : k
    const other = spellingVariants.get(target)
    if (!other && !/[-.]/.test(target)) continue
    const text = front({ k, type })
    assert.equal(expectedAnswer({ k, type }), target)
    assert.ok(text.includes(target.length + ' 个'), k)
    if (other) {
      variants++
      if (target.length === other.length)
        assert.ok([...target].some((letter, i) => letter !== other[i] &&
          text.includes((i === target.length - 1 ? '末字母' : '第 ' + (i + 1) + ' 位') + ' ' + letter)), k)
    }
    if (/[-.]/.test(target)) {
      punctuation++
      const mark = target.includes('.') ? '.' : '-'
      const count = target.split(mark).length - 1
      assert.ok(text.includes('含 ' + count + ' 个' + (mark === '.' ? '英文句点 .' : '连字符 -')), k)
    }
  }
}
assert.equal(punctuation, 32)
assert.ok(front(item('gray')).includes('第 3 位 a'))
assert.ok(front(item('grey')).includes('第 3 位 e'))
assert.ok(front(item('theatre')).includes('末字母 e'))
assert.ok(front(item('kilometre')).includes('第 8 位 r'))
assert.ok(front({ k: 'defense', type: 'spell' }).includes('第 6 位 s'))
assert.ok(front({ k: 'ice-cream', type: 'spell' }).includes('含 1 个连字符 -'))
for (const type of ['spell', 'blank']) assert.ok(!front({ k: 'a', type }).includes('首字母'))
for (const k of ['goodby', 'cigaret', 'vitamine', 'apologise', 'gramme', 'reflexion', 'attent']) {
  const other = spellingVariants.get(k)
  assert.ok(dict[k].zh.includes(other))
  for (const type of ['spell', 'back', 'choose', 'meaning']) {
    const choices = ['choose', 'meaning'].includes(type) ? [k, 'apple'] : undefined
    const question = front({ k, type, choices })
    const [prompt, options] = question.split('<div class="choices">')
    assert.ok(!(type === 'meaning' ? options : prompt).includes(other), k + ' ' + type)
  }
  assert.ok(dict[k].zh.includes(other), 'answer-side gloss retained')
}
const fullPrompt = front(item('gray'))
const peers = { blank: [], spell: [] }
context.starter = { peers: { gray: peers } }
assert.equal(front(item('gray')), fullPrompt)
assert.equal(peers.blank.length, 0)
context.starter = null
console.log('PASS', variants, 'variant spelling prompts and', punctuation, 'punctuation prompts')

// A Latin spelling embedded in Chinese must not disclose the answer.
const cn = dict.onion.ex[1]
for (const text of ['我喜欢ONION。', '我喜欢onions。']) {
  dict.onion.ex[1] = text
  assert.ok(!front(onion).includes('questionContext'))
}
dict.onion.ex[1] = cn
const session = s.session = {
  mode: 'review', items: [item('bake'), item('curl'), item('atom')], results: [2], index: 1, draft: 'curle',
}
resume()
assert.equal(session.items[0].type, 'blank')
assert.equal(expectedAnswer(session.items[1]), 'curled')
assert.equal(session.draft, 'curle')
assert.equal(session.items[2].type, 'spell')
console.log('PASS', headwords.length, 'sentences,', forms, 'inflected,', supported, 'eligible,', translated, 'with context, skipped', skipped.join(', '))

// Submit through the real form listener. A blank must accept the sentence's
// spelling, while the standalone drill still expects the dictionary form.
let submit, active, typed, score
context.document = { addEventListener(name, fn) { if (name === 'submit') submit = fn } }
context.$ = () => ({ value: typed })
context.current = () => active
context.reveal = grade => { score = grade }
context.expectedAnswer = expectedAnswer
runInNewContext(block("document.addEventListener('submit'", "document.addEventListener('keydown'"), context)
let assertions = 0
for (const k of headwords) {
  const form = dict[k].ex[3]
  if (!form) continue
  for (const type of ['spell', 'blank']) {
    for (const text of [k, form]) {
      active = { k, type }
      typed = ' ' + text.toUpperCase() + ' '
      score = null
      submit({ preventDefault() {}, target: { id: 'test' } })
      assert.equal(score, text === (type === 'spell' ? k : form) ? 2 : 0, k + ' ' + type)
      assertions++
    }
  }
}
assert.equal(assertions, forms * 4)
console.log('PASS', assertions, 'inflected spelling and cloze form submissions')
