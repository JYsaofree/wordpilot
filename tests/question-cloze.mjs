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
  needsNewChoices: () => false,
  pronunciation: () => '', btn: (name, text) => text, page: 'home', go: () => {}, persist: () => {},
}
const { front, sentence, retrieval, expectedAnswer, clozeContext, resume } = runInNewContext([
  block('const esc =', 'const icon ='),
  block('function sentence(', 'function exampleText('),
  block('function clozeLeak(', 'function learningBatch('),
  block('function resume()', 'function current()'),
  block('function spellingPrompt(', 'function gradeButtons('),
  block('function expectedAnswer(', 'function feedbackText('),
  '({ front, sentence, retrieval, expectedAnswer, clozeContext, resume })',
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
