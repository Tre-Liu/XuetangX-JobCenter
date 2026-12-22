import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const loadScript = (relPath, sandbox) => {
  const code = readFileSync(new URL(relPath, import.meta.url), 'utf8')
  vm.runInContext(code, sandbox, { filename: relPath })
}

const makeEl = (tag = 'div') => {
  const attrs = {}
  const classes = new Set()
  const el = {
    tagName: tag.toUpperCase(),
    dataset: {},
    style: { setProperty() {} },
    innerHTML: '',
    textContent: '',
    clientWidth: 1200,
    clientHeight: 720,
    offsetWidth: 1200,
    offsetHeight: 720,
    classList: {
      add(...xs) { xs.forEach(x => classes.add(x)) },
      remove(...xs) { xs.forEach(x => classes.delete(x)) },
      contains(x) { return classes.has(x) },
      toggle(x, force) {
        const next = force === undefined ? !classes.has(x) : Boolean(force)
        if (next) classes.add(x); else classes.delete(x)
        return next
      },
    },
    setAttribute(k, v) { attrs[k] = String(v) },
    getAttribute(k) { return attrs[k] ?? null },
    remove() { el.removed = true },
    insertAdjacentHTML(_pos, html) { el.insertedHtml = (el.insertedHtml || '') + html },
    querySelector() { return null },
    querySelectorAll() { return [] },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    contains() { return true },
  }
  return el
}

const makeSandbox = () => {
  const registry = new Map()
  const exportedXlsx = []
  const exportedPng = []
  let capturedTarget = null
  const mockCanvas = { width: 1200, height: 720, toBlob: cb => cb({}) }

  class MockHTMLElement {
    constructor() {
      this.dataset = {}
      this.innerHTML = ''
      this.isConnected = true
      this.clientWidth = 1200
      this.clientHeight = 720
      this.offsetWidth = 1200
      this.offsetHeight = 720
    }
    addEventListener() {}
    removeEventListener() {}
    dispatchEvent() {}
    contains() { return true }
    querySelector() { return null }
    querySelectorAll() { return [] }
  }

  const sandbox = {
    HTMLElement: MockHTMLElement,
    CustomEvent: class CustomEvent { constructor(type, init) { this.type = type; this.detail = init?.detail } },
    ResizeObserver: class ResizeObserver { observe() {} disconnect() {} },
    MutationObserver: class MutationObserver { observe() {} disconnect() {} },
    customElements: {
      define(name, ctor) { registry.set(name, ctor) },
      get(name) { return registry.get(name) },
    },
    location: { href: 'http://localhost/?major=生物制造专业' },
    URL,
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    document: {
      addEventListener() {},
      removeEventListener() {},
      createElement: tag => makeEl(tag),
      body: { append() {}, appendChild() {} },
    },
    addEventListener() {},
    removeEventListener() {},
    setTimeout,
    clearTimeout,
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    structuredClone,
    XLSX: {
      utils: {
        book_new: () => ({ SheetNames: [], Sheets: {} }),
        aoa_to_sheet: rows => ({ rows }),
        book_append_sheet(book, sheet, name) { book.SheetNames.push(name); book.Sheets[name] = sheet },
      },
      writeFile(book, filename) { exportedXlsx.push({ book, filename }) },
    },
    loadKnowledgeDomainScreenshot: async () => async (target, options) => {
      capturedTarget = { target, options }
      return mockCanvas
    },
    PortraitCompetencyMapExport: {
      async downloadCanvasPng(canvas, name) {
        exportedPng.push({ canvas, name })
        return { filename: name + '.png', width: canvas.width, height: canvas.height }
      },
    },
    KnowledgeDomainContext: {
      build: () => ({ scope: 'bio', major: '生物制造专业', school: '示例高校' }),
    },
  }
  sandbox.globalThis = sandbox
  sandbox.window = sandbox
  vm.createContext(sandbox)
  return { sandbox, registry, exportedXlsx, exportedPng, getCaptured: () => capturedTarget }
}

test('三个图谱组件源码均提供顶部导出下拉菜单（当前状态导出 + 数据模板导出）', () => {
  const specs = [
    {
      name: '能力维度图谱',
      file: '../src/ability-dimension/element.js',
      attr: 'data-ad',
    },
    {
      name: '素质目标图谱',
      file: '../src/quality-goal/element.js',
      attr: 'data-qg',
    },
    {
      name: '专业问题图谱',
      file: '../src/professional-problem/element.js',
      attr: 'data-pp',
    },
  ]
  for (const spec of specs) {
    const src = readFileSync(new URL(spec.file, import.meta.url), 'utf8')
    assert.match(src, new RegExp(`${spec.attr}="toggle-export"`), `${spec.name} should render toggle-export button`)
    assert.match(src, new RegExp(`${spec.attr}="export-screenshot"`), `${spec.name} should offer current-state PNG export`)
    assert.match(src, new RegExp(`${spec.attr}="export-template"`), `${spec.name} should offer template Excel export`)
    assert.match(src, /当前状态导出/, `${spec.name} should label screenshot export clearly`)
    assert.match(src, /数据模板导出/, `${spec.name} should label workbook export clearly`)
  }
})

test('能力维度图谱支持数据模板导出与当前状态 PNG 导出', async () => {
  const { sandbox, registry, exportedXlsx, exportedPng, getCaptured } = makeSandbox()
  loadScript('../src/ability-dimension/model.js', sandbox)
  loadScript('../src/ability-dimension/honeycomb.js', sandbox)
  loadScript('../src/ability-dimension/element.js', sandbox)

  const Ctor = registry.get('ability-dimension-graph')
  const el = new Ctor()
  el.input = { major: '生物制造专业', scope: 'bio', skills: [], courses: [] }
  el.graph = [{ name: '核心能力A', children: [{ name: '能力点1', course: '生物化学', children: [] }] }]
  el.source = '手动编制'
  el.basis = {}

  const workEl = makeEl('div')
  const statusEl = makeEl('p')
  const labelEl = makeEl('span')
  const triggerEl = makeEl('button')
  triggerEl.querySelector = s => (s === 'span' ? labelEl : null)
  el.querySelector = sel => {
    if (sel === '.ad-work') return workEl
    if (sel === '[data-ad="toggle-export"]') return triggerEl
    if (sel === '.ad-export-status') return statusEl
    return null
  }

  el.exportTemplateData()
  assert.equal(exportedXlsx.length, 1)
  assert.equal(exportedXlsx[0].filename, '生物制造专业-能力维度图谱.xlsx')

  await el.exportCurrentScreenshot()
  assert.equal(getCaptured()?.target, workEl)
  assert.equal(exportedPng.length, 1)
  assert.equal(exportedPng[0].name, '生物制造专业-能力维度图谱')
  assert.equal(triggerEl.getAttribute('aria-busy'), 'false')
  assert.equal(labelEl.textContent, '导出')
})

test('素质目标图谱支持数据模板导出与当前状态 PNG 导出', async () => {
  const { sandbox, registry, exportedXlsx, exportedPng, getCaptured } = makeSandbox()
  loadScript('../src/quality-goal/model.js', sandbox)
  loadScript('../src/quality-goal/element.js', sandbox)

  const Ctor = registry.get('quality-goal-graph')
  const el = new Ctor()
  el._context = { major: '生物制造专业', scope: 'bio' }
  el.goals = [{ name: '工程伦理', description: '遵守安全规范', points: [{ name: '生物安全意识', description: '', children: [] }] }]

  const workEl = makeEl('div')
  const statusEl = makeEl('p')
  const labelEl = makeEl('span')
  const triggerEl = makeEl('button')
  triggerEl.querySelector = s => (s === 'span' ? labelEl : null)
  el.querySelector = sel => {
    if (sel === '.qg-work') return workEl
    if (sel === '[data-qg="toggle-export"]') return triggerEl
    if (sel === '.qg-export-status') return statusEl
    return null
  }

  el.exportTemplateData()
  assert.equal(exportedXlsx.length, 1)
  assert.equal(exportedXlsx[0].filename, '生物制造专业-素质目标图谱.xlsx')
  assert.deepEqual(exportedXlsx[0].book.SheetNames, ['素质关系', '素质信息', '总目标与价值底座'])
  assert.deepEqual([...exportedXlsx[0].book.Sheets['总目标与价值底座'].rows[2]], [
    '立德树人',
    '生物制造专业 · 素质目标体系',
    '以社会主义核心价值观为引领',
  ])

  await el.exportCurrentScreenshot()
  assert.equal(getCaptured()?.target, workEl)
  assert.equal(exportedPng.length, 1)
  assert.equal(exportedPng[0].name, '生物制造专业-素质目标图谱')
  assert.equal(triggerEl.getAttribute('aria-busy'), 'false')
  assert.equal(labelEl.textContent, '导出')
})

test('专业问题图谱支持数据模板导出与当前状态 PNG 导出', async () => {
  const { sandbox, registry, exportedXlsx, exportedPng, getCaptured } = makeSandbox()
  loadScript('../src/professional-problem/model.js', sandbox)
  loadScript('../src/professional-problem/fishbone.js', sandbox)
  loadScript('../src/professional-problem/element.js', sandbox)

  const Ctor = registry.get('professional-problem-graph')
  const el = new Ctor()
  el.input = { major: '生物制造专业', scope: 'bio' }
  el.items = [{ name: '发酵过程如何控温？', dimension: '产业发展', description: '', answer: '', points: [{ name: '夹套冷却调节', description: '', answer: '', points: [] }] }]

  const stageEl = makeEl('div')
  const statusEl = makeEl('p')
  const labelEl = makeEl('span')
  const triggerEl = makeEl('button')
  triggerEl.querySelector = s => (s === 'span' ? labelEl : null)
  el.querySelector = sel => {
    if (sel === '.cx-stage') return stageEl
    if (sel === '[data-pp="toggle-export"]') return triggerEl
    if (sel === '.pp-export-status') return statusEl
    return null
  }

  el.exportTemplateData()
  assert.equal(exportedXlsx.length, 1)
  assert.equal(exportedXlsx[0].filename, '生物制造专业-专业问题图谱.xlsx')

  await el.exportCurrentScreenshot()
  assert.equal(getCaptured()?.target, stageEl)
  assert.equal(exportedPng.length, 1)
  assert.equal(exportedPng[0].name, '生物制造专业-专业问题图谱')
  assert.equal(triggerEl.getAttribute('aria-busy'), 'false')
  assert.equal(labelEl.textContent, '导出')
})
