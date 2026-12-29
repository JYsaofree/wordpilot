// During the exit A → B, retarget to A then C before the return animation settles.
import assert from 'node:assert/strict'
import { installTide } from '../tide.js'

const noop = () => {}
const main = {dataset:{}, animate(frames) {
  const animation = {
    frames, playState:'running', finished:new Promise(noop),
    cancel() { this.playState = 'idle' },
  }
  main.current = animation
  return animation
}}
let pose = {opacity:'.65',transform:'matrix(1, 0, 0, 1, -7, 0)'}
Object.assign(globalThis, {
  innerWidth:920, window:new EventTarget(), CSS:{supports:() => true},
  document:Object.assign(new EventTarget(), {body:{append:noop}, createElement:() => ({setAttribute:noop})}),
  getComputedStyle:() => pose, requestAnimationFrame:noop, cancelAnimationFrame:noop,
})
const tide = installTide({
  main, routes:{home:[],library:[],stats:[]}, reduced:new EventTarget(), modal:new EventTarget(),
})
const renders = []
const go = to => tide.navigate('home', to, () => renders.push(to))
go('library')
go('home')
const returning = main.current
assert.deepEqual(renders, ['home'])
assert.deepEqual(returning.frames[0], pose)
pose = {opacity:'.82',transform:'matrix(1, 0, 0, 1, -3, 0)'}
go('stats')
assert.deepEqual(main.current.frames[0], pose)
assert.equal(returning.playState, 'idle')
document.hidden = true
document.dispatchEvent(new Event('visibilitychange'))
assert.deepEqual(renders, ['home','stats'])
assert.equal(main.inert,false)
console.log('Dock retargeting passed')
