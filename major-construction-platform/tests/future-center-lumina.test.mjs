import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const root = new URL('../', import.meta.url)
const read = rel => readFileSync(new URL(rel, root), 'utf8')

test('editor normalizes future3 layout independently alongside future and future2', () => {
  const ctx = { localStorage: { getItem: () => '{}', setItem() {} } }
  ctx.globalThis = ctx
  vm.runInNewContext(read('src/results-home/editor.js'), ctx)
  const { normalize } = ctx.ResultsPageEditor
  assert.equal(normalize({ layout: 'future3' }).layout, 'future3')
  assert.equal(normalize({ layout: 'future2' }).layout, 'future2')
  assert.equal(normalize({ layout: 'future' }).layout, 'future')
  assert.equal(normalize({ layout: 'unknown' }).layout, 'launch')
})

test('lumina module exposes redesigned Porcelain & Cerulean-Jade light palette', () => {
  const ctx = {}
  ctx.globalThis = ctx
  vm.runInNewContext(read('src/results-home/future-center-lumina.js'), ctx)
  assert.equal(typeof ctx.FutureLearningCenterLumina?.mount, 'function')
  const light = ctx.FutureLearningCenterLumina.PALETTES.light
  assert.equal(light.accent, '#0D7A72')
  assert.equal(light.groups.build, '#1D56B8')
  assert.equal(light.groups.learn, '#0D8A7B')
  assert.equal(light.groups.industry, '#C96A1B')
  assert.equal(light.groups.decide, '#6D46C1')
})

test('Vue entry, static index.html, and shared stylesheets wire future3 cleanly', () => {
  assert.match(read('src/App.vue'), /future-center-lumina\.js/)
  assert.match(read('index.html'), /future-center-lumina\.js/)
  assert.match(read('src/styles.css'), /future-center-lumina\.css/)
  assert.match(read('src/results-home/future-center.css'), /\[data-layout="future3"\]/)
  assert.match(read('src/results-home/future-center.js'), /get isLumina\(\)/)
  assert.match(read('src/results-home/future-center.js'), /enterLuminaTab\(/)
})

test('lumina portal enforces viewport-locked internal scrolling and clean business copy', () => {
  const css = read('src/results-home/future-center-lumina.css')
  const js = read('src/results-home/future-center-lumina.js')
  assert.match(css, /overscroll-behavior:\s*none/)
  assert.match(css, /\.flc3-scroll[\s\S]*overscroll-behavior:\s*contain/)
  assert.doesNotMatch(js, /演示|模拟数据|示例数据|示意数据|测试数据|无演示样本/)
})
