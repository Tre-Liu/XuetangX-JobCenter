import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'

const read = rel => readFile(new URL(`../${rel}`, import.meta.url), 'utf8')

const editorSrc = await read('src/results-home/editor.js')
const homeCss = await read('src/results-home/home.css')
const dataSrc = await read('src/results-home/future-center-data.js')
const spatialSrc = await read('src/results-home/future-center-spatial.js')
const spatialCss = await read('src/results-home/future-center-spatial.css')
const luminaSrc = await read('src/results-home/future-center-lumina.js')
const particleSrc = await read('src/results-home/future-center-particle.js')
const centerSrc = await read('src/results-home/future-center.js')
const decisionSrc = await read('src/results-home/future-center-decision.js')
const industryModelSrc = await read('src/results-home/industry-model.js')
const industryEditorSrc = await read('src/results-home/industry-editor.js')

function createEditorEnv(initial = '{}') {
  const store = new Map([[ 'major-results-page-settings-v2', initial ]])
  const events = []
  const ctx = vm.createContext({
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)) },
    },
    CustomEvent: class CustomEvent {
      constructor(type, init = {}) {
        this.type = type
        this.detail = init.detail
      }
    },
    dispatchEvent: ev => events.push(ev),
  })
  vm.runInContext(editorSrc, ctx)
  return { api: ctx.ResultsPageEditor, store, events, ctx }
}

test('ResultsPageEditor normalizes customTexts and removes empty or non-string entries', () => {
  const { api } = createEditorEnv('{}')
  const state = api.normalize({
    customTexts: {
      'spatial:landmark:problem:tagline': '  新问题中心标题  ',
      'subpage:problem:desc': '第一行\r\n\r\n第二行',
      empty: '   ',
      number: 123,
      nested: { a: 1 },
      '': 'invalid empty key',
      ['x'.repeat(121)]: 'too long key',
    },
  })
  assert.deepEqual(JSON.parse(JSON.stringify(state.customTexts)), {
    'spatial:landmark:problem:tagline': '新问题中心标题',
    'subpage:problem:desc': '第一行\n\n第二行',
  })
})

test('ResultsPageEditor getText, setText, resetText persist and dispatch results-text-change', () => {
  const { api, events } = createEditorEnv('{}')
  assert.equal(api.getText('subpage:problem:title', '专业问题中心'), '专业问题中心')

  assert.equal(api.setText('subpage:problem:title', '  核心问题探索中心  ', '专业问题中心'), true)
  assert.equal(api.getText('subpage:problem:title', '专业问题中心'), '核心问题探索中心')
  assert.equal(events.at(-1).type, 'results-text-change')
  assert.deepEqual(JSON.parse(JSON.stringify(events.at(-1).detail)), {
    key: 'subpage:problem:title',
    value: '核心问题探索中心',
    isCustom: true,
  })

  // Setting equal to default clears the override
  assert.equal(api.setText('subpage:problem:title', '专业问题中心', '专业问题中心'), true)
  assert.equal(api.read().customTexts['subpage:problem:title'], undefined)
  assert.equal(events.at(-1).detail.isCustom, false)

  // Save multiline text and reset
  assert.equal(api.setText('subpage:problem:desc', '段落一\n\n\n\n段落二', '默认描述', { multiline: true }), true)
  assert.equal(api.getText('subpage:problem:desc', '默认描述'), '段落一\n\n段落二')
  assert.equal(api.resetText('subpage:problem:desc', '默认描述'), true)
  assert.equal(api.getText('subpage:problem:desc', '默认描述'), '默认描述')
})

test('ResultsPageEditor editableAttrs separates view mode and edit mode cleanly', () => {
  const { api } = createEditorEnv('{}')
  const viewAttrs = api.editableAttrs('subpage:problem:title', '专业问题中心', { editing: false, label: '编辑标题' })
  assert.match(viewAttrs, /data-results-text-key="subpage:problem:title"/)
  assert.match(viewAttrs, /data-results-text-default="专业问题中心"/)
  assert.doesNotMatch(viewAttrs, /contenteditable/)
  assert.doesNotMatch(viewAttrs, /data-results-inline-editable/)

  const editAttrs = api.editableAttrs('subpage:problem:desc', '说明文案', { editing: true, multiline: true, label: '编辑说明' })
  assert.match(editAttrs, /contenteditable="true"/)
  assert.match(editAttrs, /role="textbox"/)
  assert.match(editAttrs, /aria-multiline="true"/)
  assert.match(editAttrs, /aria-label="编辑说明"/)
  assert.match(editAttrs, /data-results-text-multiline="true"/)
  assert.match(editAttrs, /data-results-inline-editable="true"/)
})

test('Spatial buildLandmarks applies saved tagline and summary overrides for all 9 landmarks', () => {
  const saved = {
    customTexts: {
      'spatial:landmark:problem:tagline': '自定义问题导语',
      'spatial:landmark:problem:summary': '自定义问题中心简介内容',
      'spatial:landmark:hub:summary': '自定义枢纽简介',
    },
  }
  const ctx = vm.createContext({
    localStorage: { getItem: () => JSON.stringify(saved), setItem() {} },
  })
  vm.runInContext(editorSrc, ctx)
  vm.runInContext(dataSrc, ctx)
  vm.runInContext(spatialSrc, ctx)

  const landmarks = ctx.FutureLearningCenterSpatial.buildLandmarks(ctx.FutureLearningCenterData)
  assert.equal(landmarks.length, 9)
  const problem = landmarks.find(lm => lm.id === 'problem')
  assert.equal(ctx.ResultsPageEditor.getText('spatial:landmark:problem:tagline', 'DEFAULT'), '自定义问题导语')
  assert.equal(problem.tagline, '自定义问题导语')
  assert.equal(problem.summary, '自定义问题中心简介内容')
  assert.match(problem.defaultTagline, /专业核心问题图谱/)

  const hub = landmarks.find(lm => lm.id === 'hub')
  assert.equal(hub.summary, '自定义枢纽简介')
  assert.match(hub.defaultSummary, /位于智慧校园几何中枢/)

  // Untouched landmark falls back to default copy
  const talent = landmarks.find(lm => lm.id === 'talent')
  assert.equal(talent.tagline, talent.defaultTagline)
  assert.equal(talent.summary, talent.defaultSummary)
})

test('Spatial portal guards contenteditable targets in keydown and drag handlers', () => {
  assert.match(spatialSrc, /if \(document\.activeElement\?\.closest\?\.\('\[contenteditable="true"\]'\)\) return/)
  assert.match(spatialSrc, /\[contenteditable="true"\], \.flc-sp-hud-top/)
  assert.match(spatialSrc, /flc-sp-inspector-tagline" \$\{inlineAttrs\(`spatial:landmark:\$\{lm\.id\}:tagline`/)
  assert.match(spatialSrc, /flc-sp-inspector-desc" \$\{inlineAttrs\(`spatial:landmark:\$\{lm\.id\}:summary`/)
  assert.match(spatialSrc, /portal:major-title/)
  assert.match(spatialSrc, /portal:major-intro/)
  assert.match(spatialSrc, /portal:college-brief/)
  assert.match(spatialSrc, /results-text-change/)
  assert.doesNotMatch(spatialCss, /\.results-portal-shell\[data-theme="dark"\]/)
  assert.match(spatialCss, /\.flc-sp-editorial\s*\{[\s\S]*?z-index:\s*4;[\s\S]*?pointer-events:\s*none;/)
})

test('All 4 future portals and every subpage wire inline text editing', () => {
  // future3 Lumina & future4 Particle
  assert.match(luminaSrc, /lumina:hero:desc/)
  assert.match(luminaSrc, /lumina:centre:\$\{c\.id\}:say/)
  assert.match(luminaSrc, /lumina:centre:\$\{c\.id\}:line/)
  assert.match(particleSrc, /particle:hero:desc/)
  assert.match(particleSrc, /particle:centre:\$\{c\.id\}:say/)
  assert.match(particleSrc, /particle:centre:\$\{c\.id\}:line/)

  // future classic & all subpages in future-center.js
  for (const key of [
    'portal:classic:hero-title',
    'portal:classic:hero-en',
    'portal:hub-tagline',
    'portal:classic:intro-heading',
    'portal:major-intro',
    'portal:college-brief',
    'subpage:hub-panorama:title',
    'subpage:hub-panorama:desc',
    'subpage:hub-teachers:title',
    'subpage:hub-teachers:desc',
    'subpage:hub-courses:title',
    'subpage:hub-courses:desc',
    'subpage:talent:title',
    'subpage:talent:desc',
    'subpage:problem:title',
    'subpage:problem:desc',
    'subpage:resource-courseware:title',
    'subpage:resource-courseware:desc',
    'subpage:resource-toolbox:title',
    'subpage:resource-toolbox:desc',
    'subpage:resource-agents:pro-title',
    'subpage:resource-agents:course-title',
    'subpage:resource-tasks:title',
    'subpage:resource-tasks:desc',
    'subpage:resource-courses:title',
    'subpage:resource-courses:desc',
    'subpage:literacy:title',
    'subpage:literacy:desc',
    'subpage:literacy:synthesis-title',
    'subpage:literacy:explorer-title',
    'subpage:sharing:title',
    'subpage:sharing:desc',
    'subpage:decision:title',
    'subpage:decision:desc',
  ]) {
    assert.ok(centerSrc.includes(`'${key}'`), `future-center.js should wire ${key}`)
  }

  // Decision Center & Industry Center
  assert.match(decisionSrc, /subpage:decision:title/)
  assert.match(decisionSrc, /subpage:\$\{this\.activeSubTab\}:desc/)
  assert.match(decisionSrc, /subpage:decision-attainment:title/)
  assert.match(decisionSrc, /subpage:decision-attainment:en/)
  assert.match(industryModelSrc, /industry:\$\{this\.selectedChain\}:title/)
  assert.match(industryModelSrc, /industry:\$\{this\.selectedChain\}:desc/)
  assert.match(industryEditorSrc, /saveOverviewField/)
})

test('Touched files comply with formal business copy rules and inline edit styles exist', () => {
  assert.match(homeCss, /\.results-editing \[data-results-inline-editable="true"\]/)
  assert.match(homeCss, /\.results-inline-edit-bar/)
  assert.doesNotMatch(editorSrc, /失焦/)
  for (const [name, src] of [
    ['editor.js', editorSrc],
    ['home.css', homeCss],
    ['future-center-spatial.js', spatialSrc],
    ['future-center-spatial.css', spatialCss],
    ['future-center-lumina.js', luminaSrc],
    ['future-center-particle.js', particleSrc],
    ['future-center.js', centerSrc],
    ['future-center-decision.js', decisionSrc],
    ['industry-model.js', industryModelSrc],
    ['industry-editor.js', industryEditorSrc],
  ]) {
    assert.doesNotMatch(src, /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/, `${name} must use formal business copy`)
  }
})
