import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const root = new URL('../', import.meta.url)
const read = rel => readFileSync(new URL(rel, root), 'utf8')

test('editor normalizes future4 layout independently alongside future, future2, and future3', () => {
  const ctx = { localStorage: { getItem: () => '{}', setItem() {} } }
  ctx.globalThis = ctx
  vm.runInNewContext(read('src/results-home/editor.js'), ctx)
  const { normalize } = ctx.ResultsPageEditor
  assert.equal(normalize({ layout: 'future4' }).layout, 'future4')
  assert.equal(normalize({ layout: 'future3' }).layout, 'future3')
  assert.equal(normalize({ layout: 'future2' }).layout, 'future2')
  assert.equal(normalize({ layout: 'future' }).layout, 'future')
  assert.equal(normalize({ layout: 'unknown' }).layout, 'launch')
})

test('particle module exposes dark and light palettes for WebGL2 and UI', () => {
  const ctx = {}
  ctx.globalThis = ctx
  vm.runInNewContext(read('src/results-home/future-center-particle.js'), ctx)
  assert.equal(typeof ctx.FutureLearningCenterParticle?.mount, 'function')
  const dark = ctx.FutureLearningCenterParticle.PALETTES.dark
  const light = ctx.FutureLearningCenterParticle.PALETTES.light
  assert.equal(dark.accent, '#8E9BFF')
  assert.equal(light.accent, '#2B47C8')
  assert.equal(light.groups.build, '#2B47C8')
  assert.equal(light.groups.learn, '#0E8A86')
  assert.equal(light.groups.industry, '#C96A1B')
  assert.equal(light.groups.decide, '#6D46C1')
})

test('Vue entry, static index.html, and shared stylesheets wire future4 cleanly', () => {
  assert.match(read('src/App.vue'), /future-center-particle\.js/)
  assert.match(read('index.html'), /future-center-particle\.js/)
  assert.match(read('src/styles.css'), /future-center-particle\.css/)
  assert.match(read('src/results-home/future-center.css'), /\[data-layout="future4"\]/)
  assert.match(read('src/results-home/future-center.js'), /get isParticle\(\)/)
  assert.match(read('src/results-home/future-center.js'), /enterParticleTab\(/)
})

test('particle portal enforces viewport-locked internal scrolling, light mode shaders, and clean business copy', () => {
  const css = read('src/results-home/future-center-particle.css')
  const js = read('src/results-home/future-center-particle.js')
  assert.match(css, /overscroll-behavior:\s*none/)
  assert.match(css, /\.flc4-scroll[\s\S]*overscroll-behavior:\s*contain/)
  assert.match(css, /\.flc4-root\.is-light/)
  assert.match(js, /uniform float uDark|uDark/)
  assert.doesNotMatch(js, /演示|模拟数据|示例数据|示意数据|测试数据|无演示样本/)
})
