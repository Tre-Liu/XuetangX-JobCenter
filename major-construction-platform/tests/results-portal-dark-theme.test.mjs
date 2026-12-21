import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import vm from 'node:vm'

const rootDir = path.resolve(import.meta.dirname, '..')
const read = rel => fs.readFileSync(path.join(rootDir, rel), 'utf8')

function createHarness(shellTheme) {
  const observers = []
  class FakeMutationObserver {
    constructor(cb) {
      this.cb = cb
      this.targets = []
      observers.push(this)
    }
    observe(target, opts) {
      this.targets.push({ target, opts })
    }
    disconnect() {
      this.disconnected = true
    }
    trigger() {
      if (!this.disconnected) this.cb([])
    }
  }

  const shell = {
    dataset: shellTheme === undefined ? {} : { theme: shellTheme },
    classList: { contains: cls => cls === 'results-portal-shell' },
    matches: sel => sel.includes('.results-portal-shell'),
    closest(sel) {
      return sel.includes('.results-portal-shell') ? shell : null
    },
  }

  const wrapper = {
    parentElement: shell,
    closest(sel) {
      if (sel.includes('.results-portal-shell')) return shell
      return null
    },
  }

  class FakeHTMLElement {
    constructor() {
      this.dataset = {}
      this.attributes = new Map()
      this.listeners = new Map()
      this.innerHTML = ''
      this.isConnected = false
      this.parentElement = wrapper
    }
    setAttribute(k, v) { this.attributes.set(k, String(v)) }
    getAttribute(k) { return this.attributes.get(k) ?? null }
    hasAttribute(k) { return this.attributes.has(k) }
    removeAttribute(k) { this.attributes.delete(k) }
    closest(sel) {
      // Simulate real DOM Element.prototype.closest() including `this`!
      if (sel.includes('[data-theme]') && Object.prototype.hasOwnProperty.call(this.dataset, 'theme')) {
        return this
      }
      if (sel.includes('.results-portal-shell')) return shell
      return null
    }
    addEventListener(type, fn) {
      const list = this.listeners.get(type) || []
      list.push(fn)
      this.listeners.set(type, list)
    }
    removeEventListener(type, fn) {
      const list = this.listeners.get(type) || []
      this.listeners.set(type, list.filter(x => x !== fn))
    }
    dispatchEvent() { return true }
    querySelector() { return null }
    querySelectorAll() { return [] }
    getBoundingClientRect() { return { width: 1200, height: 700, left: 0, top: 0 } }
  }

  const registry = new Map()
  const store = new Map()
  const ctx = {
    console,
    Math,
    Date,
    JSON,
    Map,
    Set,
    Array,
    Object,
    Number,
    String,
    Boolean,
    Promise,
    URL,
    URLSearchParams,
    RegExp,
    Error,
    HTMLElement: FakeHTMLElement,
    MutationObserver: FakeMutationObserver,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail } },
    customElements: {
      define(name, ctor) { registry.set(name, ctor) },
      get(name) { return registry.get(name) },
    },
    localStorage: {
      getItem: k => store.has(k) ? store.get(k) : null,
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
    },
    location: { href: 'file:///demo/index.html?view=results-portal&major=%E7%94%9F%E7%89%A9%E5%88%B6%E9%80%A0' },
    document: {
      addEventListener() {},
      removeEventListener() {},
      querySelector() { return null },
      querySelectorAll() { return [] },
    },
    addEventListener() {},
    removeEventListener() {},
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    setTimeout: () => 0,
    clearTimeout() {},
    matchMedia: () => ({ matches: false }),
  }
  ctx.globalThis = ctx
  ctx.window = ctx
  vm.createContext(ctx)
  return { ctx, shell, observers, registry }
}

test('ability-dimension-graph in results portal defaults to dark and syncs live dark/light toggles', () => {
  const { ctx, shell, observers, registry } = createHarness(undefined)
  vm.runInContext(read('src/knowledge-domain/curriculum.js'), ctx)
  vm.runInContext(read('src/knowledge-domain/bio-curriculum.js'), ctx)
  vm.runInContext(read('src/knowledge-domain/context.js'), ctx)
  vm.runInContext(read('src/ability-dimension/model.js'), ctx)
  vm.runInContext(read('src/ability-dimension/honeycomb.js'), ctx)
  vm.runInContext(read('src/ability-dimension/element.js'), ctx)

  const Ctor = registry.get('ability-dimension-graph')
  const el = new Ctor()
  el.dataset.presentation = 'results'
  el.context = ctx.AbilityDimensionModel.context(new URL(ctx.location.href))
  ctx.localStorage.setItem(el.storageKey, JSON.stringify({
    major: el.context.major,
    paths: [
      ['核心能力一', '能力点A', '二级能力A1'],
      ['核心能力二', '能力点B'],
    ],
  }))
  el.isConnected = true
  el.connectedCallback()

  assert.equal(el.dataset.theme, 'dark')
  assert.equal(el.isDark(), true)
  assert.match(el.innerHTML, /rgba\(130,155,230,\.06\)/, 'honeycomb should use dark background hex fill')
  assert.doesNotMatch(el.innerHTML, /rgba\(255,255,255,\.7\)/, 'honeycomb must not render light hex tiles on dark portal')
  assert.ok(observers.some(o => o.targets.some(t => t.target === shell)), 'MutationObserver must observe .results-portal-shell')

  shell.dataset.theme = 'light'
  observers.forEach(o => o.trigger())
  assert.equal(el.dataset.theme, 'light')
  assert.equal(el.isDark(), false)
  assert.match(el.innerHTML, /rgba\(255,255,255,\.7\)/, 'honeycomb should switch to light hex fill when portal toggles light')

  shell.dataset.theme = 'dark'
  observers.forEach(o => o.trigger())
  assert.equal(el.dataset.theme, 'dark')
  assert.equal(el.isDark(), true)
  assert.match(el.innerHTML, /rgba\(130,155,230,\.06\)/, 'honeycomb should switch back to dark hex fill when portal toggles dark')

  el.disconnectedCallback()
})

test('quality-goal-graph in results portal defaults to dark and syncs live dark/light toggles', () => {
  const { ctx, shell, observers, registry } = createHarness(undefined)
  vm.runInContext(read('src/knowledge-domain/context.js'), ctx)
  vm.runInContext(read('src/quality-goal/model.js'), ctx)
  vm.runInContext(read('src/quality-goal/practices.js'), ctx)
  vm.runInContext(read('src/quality-goal/element.js'), ctx)

  const Ctor = registry.get('quality-goal-graph')
  const el = new Ctor()
  el.dataset.presentation = 'results'
  el.isConnected = true
  el.connectedCallback()

  assert.equal(el.dataset.theme, 'dark')
  assert.equal(el.isDark(), true)
  assert.ok(observers.some(o => o.targets.some(t => t.target === shell)), 'MutationObserver must observe .results-portal-shell')

  shell.dataset.theme = 'light'
  observers.forEach(o => o.trigger())
  assert.equal(el.dataset.theme, 'light')
  assert.equal(el.isDark(), false)

  shell.dataset.theme = 'dark'
  observers.forEach(o => o.trigger())
  assert.equal(el.dataset.theme, 'dark')
  assert.equal(el.isDark(), true)

  el.disconnectedCallback()
})

test('professional-problem-graph in results portal defaults to dark and syncs live dark/light toggles', () => {
  const { ctx, shell, observers, registry } = createHarness(undefined)
  vm.runInContext(read('src/knowledge-domain/context.js'), ctx)
  vm.runInContext(read('src/ability-dimension/model.js'), ctx)
  vm.runInContext(read('src/professional-problem/model.js'), ctx)
  vm.runInContext(read('src/professional-problem/fishbone.js'), ctx)
  vm.runInContext(read('src/professional-problem/wings.js'), ctx)
  vm.runInContext(read('src/professional-problem/element.js'), ctx)

  const Ctor = registry.get('professional-problem-graph')
  const el = new Ctor()
  el.dataset.presentation = 'results'
  el.isConnected = true
  el.connectedCallback()

  assert.equal(el.dataset.theme, 'dark')
  assert.equal(el.isDark(), true)
  assert.ok(observers.some(o => o.targets.some(t => t.target === shell)), 'MutationObserver must observe .results-portal-shell')

  shell.dataset.theme = 'light'
  observers.forEach(o => o.trigger())
  assert.equal(el.dataset.theme, 'light')
  assert.equal(el.isDark(), false)

  shell.dataset.theme = 'dark'
  observers.forEach(o => o.trigger())
  assert.equal(el.dataset.theme, 'dark')
  assert.equal(el.isDark(), true)

  el.disconnectedCallback()
})

test('results portal dark CSS rules match default dark shell (:not([data-theme="light"]))', () => {
  for (const file of [
    'src/ability-dimension/workspace.css',
    'src/quality-goal/workspace.css',
    'src/professional-problem/workspace.css',
  ]) {
    const css = read(file)
    assert.doesNotMatch(css, /\.results-portal-shell\[data-theme="dark"\]/, `${file} should not require explicit data-theme="dark"`)
    assert.match(css, /\.results-portal-shell:not\(\[data-theme="light"\]\)/, `${file} should match default dark .results-portal-shell`)
  }
})
