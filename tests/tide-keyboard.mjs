// Offline test of installTide's delegated keydown handler. Run with node tests/tide-keyboard.mjs.
import assert from 'node:assert/strict'
import { installTide } from '../tide.js'

const noop = () => {}
const element = () => ({
  addEventListener:noop, setAttribute:noop, removeAttribute:noop, before:noop, append:noop,
  replaceChildren:noop, cloneNode:element, dataset:{}, style:{setProperty:noop},
  classList:{toggle:noop}, querySelector:element, querySelectorAll:() => [element(),element()],
})
const routes = {home:['今日学习'],library:['我的词库'],practice:['专项练习'],stats:['学习统计']}
const calls = []
const buttons = Object.keys(routes).map(name => ({...element(),focus:() => calls.push('focus '+name)}))
let keydown
const rail = {
  ...element(), querySelectorAll:() => buttons,
  addEventListener(type, fn) { if (type === 'keydown') keydown = fn },
}
Object.assign(globalThis, {
  document:{...element(), body:element(), createElement:element, querySelector:() => rail},
  window:element(), innerWidth:980, CSS:{supports:() => true}, cancelAnimationFrame:noop,
  getComputedStyle:() => ({width:'110px',height:'56px'}),
})
const tide = installTide({
  main:element(), modal:element(), routes, reduced:{...element(),matches:true},
  go(name, options) { assert.equal(options.focusNavigation,true); calls.push('go '+name) },
})
tide.select('home')

function press(index, key, flags = {}) {
  calls.length = 0
  keydown({target:buttons[index], key, ...flags, preventDefault:() => calls.push('prevent')})
  return calls
}
for (const [index,key,destination] of [[0,'ArrowLeft','stats'],[3,'ArrowRight','home'],[2,'Home','home'],[1,'End','stats']])
  assert.deepEqual(press(index,key), ['prevent','go '+destination,'focus '+destination])
for (const flag of ['altKey','ctrlKey','metaKey','shiftKey','isComposing','defaultPrevented'])
  for (const key of ['ArrowLeft','ArrowRight','Home','End'])
    assert.deepEqual(press(1,key,{[flag]:true}), [], flag+' '+key)
for (const key of ['Tab','Enter',' ','Escape']) assert.deepEqual(press(1,key), [])
console.log('Dock keyboard navigation passed')
