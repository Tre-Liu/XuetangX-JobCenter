// Shared relationship view for the Vue and offline professional-engine entries.
;(function register(root) {
  const labels = ['产业链', '产业环节', '岗位群与岗位', '培养目标', '毕业要求', '课程体系', '课程目标', '知识点']
  const widths = [126, 140, 152, 155, 150, 147, 133, 170]
  const parts = [
    { label: '产业图谱', layers: [0, 1, 2] },
    { label: '专业图谱', layers: [3, 4, 5] },
    { label: '课程图谱', layers: [5, 6, 7] },
  ]
  const zones = [
    { label: '产业需求', first: 0, last: 2 },
    { label: '人才培养', first: 3, last: 4 },
    { label: '教学实施', first: 5, last: 7 },
  ]
  const icons = {
    search: '<circle cx="8" cy="8" r="4.5"/><path d="m11.5 11.5 4 4"/>',
    plus: '<path d="M4 9h10M9 4v10"/>',
    minus: '<path d="M4 9h10"/>',
    fit: '<path d="M6 3H3v3m9-3h3v3m0 6v3h-3m-6 0H3v-3"/>',
    check: '<path d="m4 9 3 3 7-7"/>',
  }
  const icon = key => '<svg aria-hidden="true" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>'
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]))
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
  const zoomButton = (action, label) => '<button type="button" data-mpr="'+action+'" aria-label="'+label+'" title="'+label+'">'+icon(action)+'</button>'

  function mount(host, {nodes = [], edges = [], intro = false, industryEnabled = true, basis = '', wheelZoom = 'always'} = {}) {
    const items = new Map(nodes.filter(node => Number.isInteger(node.layer) && labels[node.layer]).map(node => [String(node.id), {...node, id:String(node.id)}]))
    const upstream = new Map([...items.keys()].map(id => [id, new Set()]))
    const downstream = new Map([...items.keys()].map(id => [id, new Set()]))
    for (const edge of edges) {
      const from = String(edge.from), to = String(edge.to)
      if (from === to || !items.has(from) || !items.has(to)) continue
      downstream.get(from).add(to)
      upstream.get(to).add(from)
    }

    const active = new Set(industryEnabled ? [0,1,2] : [1,2])
    const events = new AbortController()
    const listen = (node, type, handler, options) => node.addEventListener(type, handler, {...options, signal:events.signal})
    let selected = '', zoom = 1, fitted = 1, overview = true, first = intro, width = 0, height = 0
    let results = [], currentResult = -1, dragged = false, focusAnim = null
    let viewportWidth = 0, viewportHeight = 0, shownLayers = new Set(), nameList = []
    const reducedMotion = () => Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
    const pointers = new Map()
    const uid = 'mpr-results-' + (++mountCount)
    host.innerHTML = '<section class="mpr-graph" aria-label="专业全景关系图谱">'+
      '<header class="mpr-toolbar"><span class="mpr-count" aria-live="polite"></span>'+
      '<div class="mpr-parts" role="group" aria-label="图谱范围">'+parts.map((part, i) => active.has(i) ?
        '<button type="button" data-part="'+i+'" aria-pressed="true"><span>'+icon('check')+'</span>'+part.label+'</button>' : '').join('')+'</div>'+
      '<div class="mpr-search">'+icon('search')+'<input type="search" role="combobox" aria-label="搜索图谱节点" aria-autocomplete="list" aria-expanded="false" aria-controls="'+uid+'" placeholder="'+
      (industryEnabled?'搜索产业、岗位、课程或知识点':'搜索培养目标、课程或知识点')+'" autocomplete="off">'+
      '<ul class="mpr-suggestions" id="'+uid+'" role="listbox" hidden></ul></div>'+
      (basis?'<details class="mpr-source"><summary>编制依据</summary><p>'+escape(basis)+'</p></details>':'')+'</header>'+
      '<div class="mpr-stage"><div class="mpr-viewport" tabindex="0" aria-label="全景关系画布"><div class="mpr-paper"><div class="mpr-board"></div></div></div>'+
      '<div class="mpr-focus" hidden></div><div class="mpr-zoom" role="group" aria-label="图谱缩放">'+
      zoomButton('plus','放大图谱')+zoomButton('fit','返回全图')+zoomButton('minus','缩小图谱')+'</div></div></section>'
    const graph = host.firstElementChild
    const $ = selector => graph.querySelector(selector)
    const viewport = $('.mpr-viewport'), paper = $('.mpr-paper'), board = $('.mpr-board')
    const input = $('.mpr-search input'), suggestions = $('.mpr-suggestions'), focusInfo = $('.mpr-focus')

    function walk(id, adjacent) {
      const seen = new Set([id])
      const pending = [id]
      while (pending.length) {
        for (const node of adjacent.get(pending.pop())) {
          if (seen.has(node)) continue
          seen.add(node)
          pending.push(node)
        }
      }
      seen.delete(id)
      return seen
    }

    function linksBetween(positions, included, pointGroups) {
      const paths = []
      for (const [id, a] of positions) {
        if (a.group) continue
        const pending = [...downstream.get(id)]
        const seen = new Set([id])
        const targets = new Set()
        while (pending.length) {
          const to = pending.pop()
          if (seen.has(to) || (included && !included.has(to))) continue
          seen.add(to)
          const target = pointGroups.get(to) || to
          const b = positions.get(target)
          if (!b) {
            pending.push(...downstream.get(to))
            continue
          }
          if (targets.has(target)) continue
          targets.add(target)
          const sameLayer = a.layer === b.layer
          const start = a.x + a.w
          const end = sameLayer ? b.x + b.w : b.x
          const bend = sameLayer ? Math.max(start, end) + 9 : (start + end) / 2
          const y1 = a.y + a.h / 2, y2 = b.y + b.h / 2
          paths.push('<path class="mpr-path mpr-tone-'+a.layer+(b.layer===7 && !b.group?' mpr-point-path':'')+
            '" d="M'+start+' '+y1+'C'+bend+' '+y1+' '+bend+' '+y2+' '+end+' '+y2+'"/>')
        }
      }
      return paths.join('')
    }

    function snapshotBoard() {
      const collect = (selector, attr) => {
        const map = new Map()
        for (const el of board.querySelectorAll(selector)) {
          const rect = el.getBoundingClientRect()
          if (rect.width && rect.height) map.set(el.dataset[attr], rect)
        }
        return map
      }
      return {
        nodes: collect('[data-node]', 'node'),
        clusters: collect('[data-cluster]', 'cluster'),
        columns: collect('.mpr-column[data-layer]', 'layer'),
        zones: collect('.mpr-zone[data-zone]', 'zone'),
      }
    }

    function animateBoard(before) {
      if (!before || typeof board.animate !== 'function') return
      const boardRect = board.getBoundingClientRect()
      if (!boardRect.width || !boardRect.height || !width || !height) return
      const scaleX = boardRect.width / width
      const scaleY = boardRect.height / height
      const easing = 'cubic-bezier(.22,1,.36,1)'
      const readAll = selector => [...board.querySelectorAll(selector)].map(el => [el, el.getBoundingClientRect()])
      const zoneEntries = readAll('.mpr-zone[data-zone]')
      const columnEntries = readAll('.mpr-column[data-layer]')
      const nodeEntries = readAll('[data-node]')
      const clusterEntries = readAll('[data-cluster]')
      const linksEl = board.querySelector('.mpr-links')
      const flip = (el, fromRect, toRect, {fade = false, duration = 380, delay = 0} = {}) => {
        if (!fromRect?.width || !fromRect?.height || !toRect?.width || !toRect?.height) return false
        const dx = (fromRect.left - toRect.left) / scaleX
        const dy = (fromRect.top - toRect.top) / scaleY
        const sx = fromRect.width / toRect.width
        const sy = fromRect.height / toRect.height
        if (Math.abs(dx) < .5 && Math.abs(dy) < .5 && Math.abs(sx - 1) < .01 && Math.abs(sy - 1) < .01 && !fade) return true
        const fromFrame = {transformOrigin:'top left', transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')'}
        const toFrame = {transformOrigin:'top left', transform:'none'}
        if (fade) { fromFrame.opacity = 0; toFrame.opacity = 1 }
        el.animate([fromFrame, toFrame], {duration, delay, easing, fill:'backwards'})
        return true
      }
      for (const [el, rect] of zoneEntries) {
        if (!flip(el, before.zones.get(el.dataset.zone), rect)) {
          el.animate([{opacity:0, transform:'translateY(-6px)'}, {opacity:1, transform:'none'}], {duration:300, easing, fill:'backwards'})
        }
      }
      for (const [el, rect] of columnEntries) {
        if (!flip(el, before.columns.get(el.dataset.layer), rect)) {
          el.animate([{opacity:0, transform:'translateY(8px)'}, {opacity:1, transform:'none'}], {duration:320, easing, fill:'backwards'})
        }
      }
      for (const [el, rect] of nodeEntries) {
        const id = el.dataset.node
        if (flip(el, before.nodes.get(id), rect)) continue
        const item = items.get(id)
        const clusterKey = item?.layer === 7 ? [...upstream.get(id)].find(pid => items.get(pid)?.layer === 6) : ''
        if (clusterKey && flip(el, before.clusters.get(clusterKey), rect, {fade:true, duration:360})) continue
        el.animate([{opacity:0, transform:'scale(.92)'}, {opacity:1, transform:'none'}], {duration:300, delay:45, easing, fill:'backwards'})
      }
      for (const [el, rect] of clusterEntries) {
        if (!flip(el, before.clusters.get(el.dataset.cluster), rect)) {
          el.animate([{opacity:0, transform:'scale(.92)'}, {opacity:1, transform:'none'}], {duration:300, delay:45, easing, fill:'backwards'})
        }
      }
      if (linksEl) {
        linksEl.animate([{opacity:0}, {opacity:0, offset:.28}, {opacity:1}], {duration:420, easing:'ease-out', fill:'backwards'})
      }
    }

    function layout({animate = false, afterFit} = {}) {
      const canAnimate = animate && !reducedMotion() && typeof board.animate === 'function'
      const before = canAnimate ? snapshotBoard() : null
      shownLayers = new Set([...active].flatMap(index => parts[index].layers))
      nameList = [...items.values()].filter(node => shownLayers.has(node.layer))
      const from = selected ? walk(selected, upstream) : new Set()
      const to = selected ? walk(selected, downstream) : new Set()
      const included = selected ? new Set([selected, ...from, ...to]) : null
      const columns = [...shownLayers].sort((a,b) => a-b).map(layer => ({
        layer, nodes:nameList.filter(node => node.layer === layer && (!included || included.has(node.id))),
        w:layer === 7 && items.get(selected)?.layer === 6 ? 268 : widths[layer],
      }))
      const visible = columns.filter(column => !selected || column.nodes.length)
      let cursor = 24
      for (const column of visible) {
        column.x = cursor
        cursor += column.w + 24
      }
      width = cursor
      const backdrop = visible.map(column =>
        '<div class="mpr-column mpr-tone-'+column.layer+'" data-layer="'+column.layer+'" style="--x:'+column.x+'px;--w:'+column.w+'px;--layer:'+column.layer+'"><span>'+
        labels[column.layer]+'<small>'+column.nodes.length+'</small></span></div>').join('')
      const zoneMarkup = zones.map(zone => {
        const band = visible.filter(column => column.layer >= zone.first && column.layer <= zone.last)
        if (!band.length) return ''
        const start = band[0].x, last = band.at(-1)
        return '<div class="mpr-zone mpr-tone-'+zone.first+'" data-zone="'+zone.first+'" style="--x:'+start+'px;--w:'+(last.x + last.w - start)+'px">'+zone.label+'</div>'
      }).join('')
      const pointColumn = visible.find(column => column.layer === 7)
      const pointGroups = new Map()
      for (const column of visible) column.entries = column.nodes
      if (pointColumn?.nodes.length > 14 && (!selected || items.get(selected).layer < 6)) {
        const groups = new Map()
        for (const node of pointColumn.nodes) {
          const parent = [...upstream.get(node.id)].find(id => items.get(id).layer === 6)
          const key = parent || ''
          if (!groups.has(key)) groups.set(key,{id:Symbol(),parent,members:[]})
          const group = groups.get(key)
          group.members.push(node)
          pointGroups.set(node.id,group.id)
        }
        pointColumn.entries = [...groups.values()]
      }
      const perRow = column => column.w === 268 ? 2 : 1
      const rowCount = column => Math.ceil(column.entries.length/perRow(column))
      height = 110 + Math.max(292, ...visible.map(column => rowCount(column)*39))
      const positions = new Map()
      for (const column of visible) {
        const per = perRow(column)
        const bodyHeight = height - 110
        const y0 = 88 + (bodyHeight - rowCount(column) * 39) / 2
        const cellWidth = column.w / per
        column.entries.forEach((node, i) => {
          positions.set(node.id, {
            layer:column.layer, x:column.x + (i % per) * cellWidth + 5,
            y:y0 + Math.floor(i / per) * 39, w:cellWidth - 10, h:31,
            group:node.members ? node : undefined,
          })
        })
      }
      const links = positions.size ? linksBetween(positions, included, pointGroups) : ''
      const cards = [...positions].map(([id, box]) => {
        const style = '" style="--x:'+box.x+'px;--y:'+box.y+'px;--w:'+box.w+'px;--h:'+box.h+'px;--layer:'+box.layer+'">'
        if (box.group) {
          const {parent,members} = box.group
          const name = (parent ? items.get(parent).label+' · ' : '')+members.length+' 个知识点'
          return '<button type="button" class="mpr-node mpr-point-group mpr-tone-7" data-cluster="'+escape(parent || members[0].id)+
            '" aria-label="'+escape(name)+'" title="'+escape(name)+style+'<i aria-hidden="true"></i><small>'+members.length+' 个</small></button>'
        }
        const node = items.get(id)
        const description = escape(node.label)
        return '<button type="button" class="mpr-node mpr-tone-'+box.layer+'" data-node="'+escape(id)+'"'+
          ' aria-pressed="'+(id === selected)+'" title="'+description+style+'<span>'+description+'</span></button>'
      }).join('')
      board.toggleAttribute('data-mpr-intro', first && positions.size > 0)
      if (positions.size) first = false
      board.style.width = width+'px'
      board.style.height = height+'px'
      board.innerHTML = zoneMarkup+backdrop+'<svg class="mpr-links" viewBox="0 0 '+width+' '+height+'" aria-hidden="true">'+links+'</svg>'+cards
      if (!nameList.length) board.innerHTML += '<p class="mpr-empty">当前范围暂无图谱节点</p>'
      $('.mpr-count').textContent = nameList.length+' 个节点'
      graph.querySelectorAll('[data-part]').forEach(button => {
        const shown = active.has(Number(button.dataset.part))
        button.setAttribute('aria-pressed', String(shown))
        button.setAttribute('aria-disabled', String(shown && active.size === 1))
      })
      focusInfo.hidden = !selected
      focusAnim?.cancel()
      focusAnim = null
      if (selected) {
        const node = items.get(selected)
        const count = set => [...set].filter(id => shownLayers.has(items.get(id).layer)).length
        focusInfo.innerHTML = '<div class="mpr-focus-node"><small class="mpr-tone-'+node.layer+'">'+labels[node.layer]+'</small>'+
          '<strong title="'+escape(node.label)+'">'+escape(node.label)+'</strong></div>'+
          '<span>上游 '+count(from)+' · 下游 '+count(to)+'</span>'+
          (node.detail?'<p>'+escape(node.detail)+'</p>':'')
        if (canAnimate && typeof focusInfo.animate === 'function') {
          focusAnim = focusInfo.animate(
            [{opacity:0, transform:'translate(-50%, 10px)'}, {opacity:1, transform:'translate(-50%, 0)'}],
            {duration:260, easing:'cubic-bezier(.22,1,.36,1)'}
          )
        }
      } else focusInfo.replaceChildren()
      setFit()
      afterFit?.()
      if (before) animateBoard(before)
    }

    function applyZoom() {
      board.style.zoom = zoom
      paper.style.minWidth = Math.ceil(width * zoom + 16)+'px'
      paper.style.minHeight = Math.ceil(height * zoom + 24)+'px'
      $('[data-mpr=plus]').disabled = zoom >= 2.5
      $('[data-mpr=minus]').disabled = zoom <= .45
    }

    function setFit() {
      fitted = clamp(Math.min((viewport.clientWidth-20)/width,(viewport.clientHeight-26)/height),.68,1)
      zoom = fitted
      overview = true
      applyZoom()
      viewport.scrollTo(0,0)
    }

    function renderSelection(id, takeFocus = true) {
      if (id && id === selected) return
      const shouldAnimate = Boolean(selected || id || !overview)
      selected = id
      input.value = ''
      closeResults()
      layout({
        animate: shouldAnimate,
        afterFit() {
          if (!takeFocus) return
          const node = [...board.querySelectorAll('[data-node]')].find(button => button.dataset.node === id)
          const target = node || $('[data-mpr=fit]')
          target.focus({preventScroll:true})
          if (node) {
            const nr = node.getBoundingClientRect(), vr = viewport.getBoundingClientRect()
            const ratio = vr.width / viewport.offsetWidth
            if (ratio) {
              viewport.scrollTo(viewport.scrollLeft + ((nr.left + nr.right) / 2 - (vr.left + vr.right) / 2) / ratio,
                viewport.scrollTop + ((nr.top + nr.bottom) / 2 - (vr.top + vr.bottom) / 2) / ratio)
            }
          }
        }
      })
    }

    function changeZoom(factor, x, y, prevX = x, prevY = y) {
      const rect = board.getBoundingClientRect(), area = viewport.getBoundingClientRect()
      if (!rect.width || !area.width) return
      zoom = clamp(zoom * factor, .45, 2.5)
      overview = false
      applyZoom()
      const after = board.getBoundingClientRect()
      const ratio = area.width / viewport.offsetWidth
      viewport.scrollBy((after.left + (prevX-rect.left) * after.width / rect.width - x) / ratio,
        (after.top + (prevY-rect.top) * after.height / rect.height - y) / ratio)
    }

    function closeResults() {
      suggestions.hidden = true
      input.setAttribute('aria-expanded','false')
      input.removeAttribute('aria-activedescendant')
      currentResult = -1
    }

    function updateResults() {
      const query = input.value.trim().toLocaleLowerCase()
      if (!query) return closeResults()
      results = nameList.filter(item => String(item.label).toLocaleLowerCase().includes(query)).slice(0,14)
      suggestions.innerHTML = results.length ? results.map((node,i) =>
        '<li id="'+uid+'-'+i+'" role="option" aria-selected="false" data-result="'+i+'"><small class="mpr-tone-'+node.layer+'">'+labels[node.layer]+
        '</small><span>'+escape(node.label)+'</span></li>').join('') : '<li role="presentation">未找到匹配节点</li>'
      suggestions.hidden = false
      input.setAttribute('aria-expanded','true')
      input.removeAttribute('aria-activedescendant')
      currentResult = -1
    }

    listen(input,'input',updateResults)
    listen(input,'focus',updateResults)
    listen(input,'keydown', event => {
      if (suggestions.hidden) return
      if (event.key === 'Escape') {
        closeResults()
        event.stopPropagation()
      } else if (event.key === 'Enter' && results.length) {
        event.preventDefault()
        renderSelection(results[Math.max(0,currentResult)].id)
      } else if (['ArrowDown','ArrowUp'].includes(event.key) && results.length) {
        event.preventDefault()
        const step = event.key === 'ArrowDown' ? 1 : -1
        currentResult = currentResult < 0 && step < 0 ? results.length-1 : (currentResult + step + results.length) % results.length
        const options = [...suggestions.querySelectorAll('[role=option]')]
        options.forEach((option,i) => option.setAttribute('aria-selected',String(i === currentResult)))
        input.setAttribute('aria-activedescendant',options[currentResult].id)
        options[currentResult].scrollIntoView({block:'nearest'})
      }
    })
    listen(graph,'focusout', event => {
      if (event.target === input && !suggestions.contains(event.relatedTarget)) closeResults()
    })
    listen(suggestions,'pointerdown',event => { if (event.target.closest('[data-result]')) event.preventDefault() })

    listen(graph,'click',event => {
      const result = event.target.closest('[data-result]')
      if (result) return renderSelection(results[Number(result.dataset.result)].id)
      const hadSuggestions = !suggestions.hidden
      if (!event.target.closest('.mpr-search')) closeResults()
      const part = event.target.closest('[data-part]')
      if (part) {
        const index = Number(part.dataset.part)
        if (part.getAttribute('aria-disabled') === 'true') return
        if (active.has(index)) active.delete(index)
        else active.add(index)
        selected = ''
        return layout({animate:true})
      }
      const button = event.target.closest('[data-mpr]')
      if (button) {
        if (button.dataset.mpr === 'fit') return renderSelection('')
        const bounds = viewport.getBoundingClientRect()
        changeZoom(button.dataset.mpr === 'plus' ? 1.2 : 1 / 1.2,(bounds.left+bounds.right)/2,(bounds.top+bounds.bottom)/2)
        if (button.disabled) $('[data-mpr=fit]').focus({preventScroll:true})
        return
      }
      const node = event.target.closest('[data-node]')
      if (node && !dragged) return renderSelection(node.dataset.node)
      const cluster = event.target.closest('[data-cluster]')
      if (cluster && !dragged) return renderSelection(cluster.dataset.cluster)
      if (!dragged && !hadSuggestions && event.target.closest('.mpr-viewport') && (selected || !overview)) {
        renderSelection('', false)
      }
    })
    listen(graph,'keydown',event => {
      if (event.key === 'Escape' && (selected || !overview)) {
        event.preventDefault()
        renderSelection('')
      }
    })

    listen(viewport,'wheel',event => {
      if ((root.visualViewport?.scale || 1)>1.01) return
      if (!event.ctrlKey && !event.deltaY) return
      if (wheelZoom === 'pinch' && !event.ctrlKey) return
      event.preventDefault()
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1
      const amount = event.deltaY * unit * (event.ctrlKey ? .009 : .002)
      if (amount) changeZoom(Math.exp(-clamp(amount, -.5, .5)), event.clientX, event.clientY)
    },{passive:false})

    const point = event => ({x:event.clientX,y:event.clientY})
    const pinch = () => {
      const [a,b] = pointers.values()
      return b ? {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)} : null
    }

    listen(viewport,'pointerdown',event => {
      if (event.button !== 0 || (root.visualViewport?.scale || 1)>1.01) return
      if (!pointers.size) dragged = false
      pointers.set(event.pointerId,{...point(event),startX:event.clientX,startY:event.clientY})
    })
    listen(viewport,'pointermove',event => {
      const previous = pointers.get(event.pointerId)
      if (!previous) return
      const before = pinch()
      const current = point(event)
      pointers.set(event.pointerId,{...previous,...current})
      if (!before && !dragged && Math.hypot(current.x-previous.startX,current.y-previous.startY)<5) return
      if (!viewport.hasPointerCapture(event.pointerId)) viewport.setPointerCapture(event.pointerId)
      dragged = true
      viewport.classList.add('mpr-dragging')
      if (before?.distance) {
        const after = pinch()
        changeZoom(after.distance/before.distance,after.x,after.y,before.x,before.y)
      } else {
        const ratio = viewport.getBoundingClientRect().width / viewport.offsetWidth
        viewport.scrollBy((previous.x-current.x)/ratio,(previous.y-current.y)/ratio)
        overview = false
      }
    })
    const release = event => {
      pointers.delete(event.pointerId)
      if (!pointers.size) viewport.classList.remove('mpr-dragging')
    }
    listen(viewport,'pointerup',release)
    listen(viewport,'pointercancel',release)
    listen(viewport,'lostpointercapture',release)
    listen(viewport,'pointerleave',event => { if (!viewport.hasPointerCapture(event.pointerId)) release(event) })
    listen(viewport,'click',event => { if (dragged) { event.stopPropagation(); dragged = false } },{capture:true})

    const syncPageZoom = () => viewport.toggleAttribute('data-page-zoomed',(root.visualViewport?.scale || 1)>1.01)
    if (root.visualViewport) listen(root.visualViewport,'resize',syncPageZoom)
    syncPageZoom()
    const observer = new ResizeObserver(() => {
      if (viewport.clientWidth === viewportWidth && viewport.clientHeight === viewportHeight) return
      viewportWidth = viewport.clientWidth
      viewportHeight = viewport.clientHeight
      if (overview && viewportWidth && viewportHeight) setFit()
    })
    observer.observe(viewport)
    layout()
    return { destroy() { events.abort(); observer.disconnect(); graph.remove() } }
  }

  let mountCount = 0
  root.MajorPanoramaRelations = {mount}
})(globalThis)
