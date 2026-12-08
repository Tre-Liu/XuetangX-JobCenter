/* Shared by the local-file and Vue entries. The results portal owns its own theme. */
;(function (root) {
  const key = 'major-engine:graph-theme'
  const legacyKeys = ['ability-dimension:theme','knowledge-domain:theme','quality-goal:theme','professional-problem:theme']
  const changed = 'major-engine-graph-theme'
  const entered = new WeakMap()
  const motion = root.matchMedia?.('(prefers-reduced-motion: reduce)')
  const system = root.matchMedia?.('(prefers-color-scheme: dark)')
  const valid = value => ['dark','light','auto'].includes(value)
  let current
  let transition
  let revision = 0

  function preference() {
    if (current) return current
    try {
      for (const name of [key,...legacyKeys]) {
        const value = root.localStorage.getItem(name)
        if (valid(value)) return value
      }
    } catch {}
    return 'auto'
  }

  function listen(callback) {
    const update = () => callback(preference(), Boolean(system?.matches))
    root.addEventListener(changed,update)
    system?.addEventListener('change',update)
    update()
    return () => {
      root.removeEventListener(changed,update)
      system?.removeEventListener('change',update)
    }
  }

  function set(value, host, origin) {
    if (!valid(value) || value === preference()) return
    const request = ++revision
    const update = () => {
      if (request !== revision) return
      current = value
      try { root.localStorage.setItem(key,value) } catch {}
      root.dispatchEvent(new CustomEvent(changed))
    }
    const doc = host?.ownerDocument
    if (!origin || !doc?.startViewTransition || doc.visibilityState !== 'visible' || motion?.matches || transition) {
      transition?.skipTransition()
      update()
      return
    }
    const rect = origin.getBoundingClientRect()
    const bounds = host.getBoundingClientRect()
    const html = doc.documentElement
    html.style.setProperty('--graph-theme-x', (rect.left + rect.width/2 - bounds.left)+'px')
    html.style.setProperty('--graph-theme-y', (rect.top + rect.height/2 - bounds.top)+'px')
    html.setAttribute('data-graph-theme-transition','')
    const previousName = host.style.viewTransitionName
    host.style.viewTransitionName = 'engine-graph'
    transition = doc.startViewTransition(update)
    transition.ready.catch(() => {})
    const clean = () => {
      transition = null
      host.style.viewTransitionName = previousName
      html.removeAttribute('data-graph-theme-transition')
      html.style.removeProperty('--graph-theme-x')
      html.style.removeProperty('--graph-theme-y')
    }
    transition.finished.then(clean,clean)
  }

  function first(host, scope, view = '') {
    if (!host || typeof host !== 'object') return !motion?.matches
    const id = [host.localName,host.dataset?.presentation || 'workspace',scope,view].join('|')
    if (entered.get(host) === id) return false
    entered.set(host,id)
    return !motion?.matches
  }

  function enter(host, drawing, scope, view) {
    if (!drawing || !first(host,scope,view)) return
    drawing.removeAttribute?.('data-graph-enter')
    void drawing.offsetWidth
    drawing.setAttribute('data-graph-enter','')
  }

  root.addEventListener?.('storage', event => {
    if (event.key !== key && event.key !== null) return
    revision++
    current = undefined
    root.dispatchEvent(new CustomEvent(changed))
  })
  root.MajorGraphPresentation = {preference,listen,set,first,enter}
})(globalThis)
