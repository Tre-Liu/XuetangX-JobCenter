// The star chart uses the same atlas coordinates and course paths as the unfolded map.
;(function (root) {
  'use strict'

  const turn = Math.PI * 2
  const levels = [9.8, 4.6, 3.1, 2.1]
  const arcSegments = 48
  const limit = (n, min, max) => Math.max(min, Math.min(max, n))
  const overlaps = (p, q) => p.x < q.x+q.w+3 && p.x+p.w+3 > q.x && p.y < q.y+q.h+2 && p.y+p.h+2 > q.y
  function fadeBetween(time, start, end) {
    const t = limit((time-start)/(end-start),0,1)
    return t*t*(3-2*t)
  }

  function diameter(node, selected, zoom) {
    const special = node.kind === 3 && (node.relations.length || node.domains)
    return (special ? 3.1 : levels[node.kind]) * limit(zoom, .85, 2.4) * (node === selected ? 1.45 : 1)
  }

  // Sample the minor great-circle arc and give it a low crest above the surface.
  function relationArc(from, to, radius) {
    const lengthA = Math.hypot(from.x, from.y, from.z), lengthB = Math.hypot(to.x, to.y, to.z)
    const ax = from.x/lengthA, ay = from.y/lengthA, az = from.z/lengthA
    const bx = to.x/lengthB, by = to.y/lengthB, bz = to.z/lengthB
    const dot = limit(ax*bx + ay*by + az*bz, -1, 1), angle = Math.acos(dot)
    let tx = bx-dot*ax, ty = by-dot*ay, tz = bz-dot*az
    let norm = Math.hypot(tx,ty,tz)
    if (norm < 1e-7) {
      // At opposite poles either meridian is valid. Choose a stable perpendicular.
      if (Math.abs(ay)<.9) { tx=-az; ty=0; tz=ax } else { tx=0; ty=az; tz=-ay }
      norm=Math.hypot(tx,ty,tz)
    }
    const lift = radius*Math.min(.05,.006+angle*.035)
    const points = Array.from({length:arcSegments+1}, (_, i) => {
      const t=i/arcSegments, r=lengthA+(lengthB-lengthA)*t+lift*Math.sin(Math.PI*t)
      const c=Math.cos(angle*t), s=Math.sin(angle*t)/norm
      return {x:r*(ax*c+tx*s), y:r*(ay*c+ty*s), z:r*(az*c+tz*s), r}
    })
    return {from,to,points}
  }

  function mixInk(start, end, t) {
    const channel = shift => {
      const a=(start>>shift)&255, b=(end>>shift)&255
      return Math.round(a+(b-a)*t)
    }
    return (channel(16)<<16) | (channel(8)<<8) | channel(0)
  }

  function rgba(ink, alpha=1) {
    return 'rgba('+((ink>>16)&255)+','+((ink>>8)&255)+','+(ink&255)+','+alpha+')'
  }

  function mount(canvas, stage, graph, atlas, actions) {
    const doc = stage.ownerDocument
    const ctx = canvas.getContext('2d')
    const layer = doc.createElement('div')
    layer.className = 'kdg-chart-annotations'
    stage.appendChild(layer)
    const R = graph.sphereRadius
    const backdrop = doc.createElement('canvas')
    let width, height, pixelRatio, palette, skyYaw, skyPitch, sphere, boxes = []
    canvas.setAttribute('aria-label', '知识星图。拖动旋转，滚轮缩放，点击节点查看关联，按斜杠搜索，按 F 返回全图。')

    function annotation(kind, name, index, action) {
      const button = doc.createElement('button')
      button.type = 'button'
      button.className = 'kdg-chart-caption kdg-chart-' + kind
      button.dataset[kind] = String(index)
      button.textContent = name
      button.title = name
      button.setAttribute('aria-label', (kind === 'goal' ? '查看培养目标，' : '查看知识领域，') + name)
      button.hidden = true
      // Pointer gestures are resolved by the scene, keyboard clicks arrive directly.
      button.addEventListener('click', event => { if (event.detail === 0) action() })
      layer.appendChild(button)
      return {button, action, name, index, kind}
    }
    const domains = graph.regions.map((region, i) => ({
      ...annotation('domain', region.domain.name, i, () => actions.onDomain(i)), region
    }))
    const goals = atlas.goals.map((goal, i) => ({
      ...annotation('goal', goal.title, i, () => actions.onGoal(i)), goal
    }))
    for (const {button,region} of domains) {
      const head = doc.createElement('span')
      head.className = 'kdg-chart-domain-head'
      const dot = doc.createElement('i')
      dot.className = 'kdg-chart-domain-dot'
      dot.style.background = region.domain.color
      const title = doc.createElement('strong'), count = doc.createElement('small')
      title.textContent = region.domain.name
      const pointTotal = [...region.domain.pointCounts.values()].reduce((sum, n) => sum + n, 0)
      const goalTotal = region.domain.goals.length
      count.textContent = region.domain.courses.length + ' 门课程 · ' + pointTotal + ' 知识点' + (goalTotal ? ' · ' + goalTotal + ' 目标' : '')
      head.append(dot, title)
      button.replaceChildren(head, count)
    }
    const planGoals = goals.filter(entry => !entry.goal.suggested)
    const goalsByDomain = domains.map(({region})=>region.domain.goals.map(({index})=>goals[index]))
    let previewGoal = null, markerPreview = null
    function preview(index) {
      if (previewGoal !== index) { previewGoal = index; actions.request() }
    }
    for (const entry of goals) {
      const code = doc.createElement('i')
      code.textContent = entry.goal.code || 'GO-' + String(entry.index + 1).padStart(2,'0')
      entry.code = code.textContent
      const name = doc.createElement('strong'), count = doc.createElement('small')
      name.textContent = entry.name
      count.textContent = entry.goal.suggested ? '课程建议' : entry.goal.domains.length ? entry.goal.domains.length + ' 领域' : '通识目标'
      entry.button.dataset.unlinked = String(!entry.goal.suggested && entry.goal.domains.length === 0)
      entry.button.replaceChildren(code, name, count)
      entry.button.addEventListener('pointerenter', () => preview(entry.index))
      entry.button.addEventListener('pointerleave', () => preview(null))
      entry.button.addEventListener('focus', () => preview(entry.index))
      entry.button.addEventListener('blur', () => preview(null))
    }
    const pager = doc.createElement('div')
    pager.className = 'kdg-goal-pager'
    pager.hidden = true
    pager.setAttribute('role','group')
    pager.setAttribute('aria-label','培养目标轮播')
    const dockIcon=doc.createElement('i')
    dockIcon.className='kdg-goal-orbit-icon'
    dockIcon.setAttribute('aria-hidden','true')
    const picker = doc.createElement('button'), goalList = doc.createElement('div')
    picker.type = 'button'
    picker.className = 'kdg-goal-picker'
    const pickerLabel = doc.createElement('b')
    pickerLabel.textContent = '培养目标'
    picker.append(dockIcon,pickerLabel)
    picker.setAttribute('aria-label','选择本组培养目标')
    goalList.className = 'kdg-goal-list'
    goalList.setAttribute('role','group')
    goalList.setAttribute('aria-label','本组培养目标')
    function setPicker(open) {
      if (goalList.hidden === !open) return
      goalList.hidden = !open
      picker.setAttribute('aria-expanded',String(open))
      if (!open) preview(null)
      stopPageTimer()
      actions.request()
    }
    goalList.hidden = true
    picker.setAttribute('aria-expanded','false')
    picker.onclick = () => setPicker(goalList.hidden)
    pager.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || goalList.hidden) return
      event.preventDefault()
      event.stopPropagation()
      setPicker(false)
      picker.focus({preventScroll:true})
    })
    pager.addEventListener('focusout', event => {
      if (!goalList.hidden && event.relatedTarget && !pager.contains(event.relatedTarget)) setPicker(false)
    })
    stage.addEventListener('pointerdown', event => {
      if (!goalList.hidden && !pager.contains(event.target)) setPicker(false)
    })
    const pageStatus = doc.createElement('span')
    pageStatus.className = 'kdg-goal-range'
    const dots = doc.createElement('div')
    dots.className = 'kdg-goal-dots'
    let page = 0, pageCount = 1, pageTimer = 0, previousGoal = null
    let groupSignature = '', listSignature = '', paintedPage, sweepStart = -Infinity
    function stopPageTimer() {
      clearTimeout(pageTimer); pageTimer = 0
    }
    function changePage(index) {
      page = (index + pageCount) % pageCount
      preview(null)
      stopPageTimer()
      actions.request()
    }
    function pageButton(text, label, activate) {
      const button = doc.createElement('button')
      button.type = 'button'; button.textContent = text
      button.setAttribute('aria-label',label)
      button.onclick = activate
      return button
    }
    const previous = pageButton('‹','上一组培养目标',()=>changePage(page-1))
    const next = pageButton('›','下一组培养目标',()=>changePage(page+1))
    previous.className = next.className = 'kdg-goal-step'
    for (const event of ['pointerenter','pointerleave','focusin','focusout']) pager.addEventListener(event,()=>{
      stopPageTimer()
      actions.request()
    })
    pager.append(picker,previous,pageStatus,dots,next,goalList)
    stage.append(pager)
    const mirror = doc.createElement('button'), mirrorCanvas = doc.createElement('canvas')
    mirror.type = 'button'; mirror.className = 'kdg-back-globe'
    mirror.title = '球体背面，点击定位'; mirror.setAttribute('aria-label','旋转至球体背面')
    mirrorCanvas.width = mirrorCanvas.height = 240
    mirror.append(mirrorCanvas)
    const mirrorCtx = mirrorCanvas.getContext('2d')
    let backAxes
    function backDirection(east, north) {
      const square = east*east + north*north
      if (!backAxes || square>1) return null
      const front = Math.sqrt(1-square), a=backAxes, along=front*a.cp-north*a.sp
      return {x:east*a.cx+along*a.sx, y:north*a.cp+front*a.sp, z:-east*a.sx+along*a.cx}
    }
    function drawMirror(a, dark, filter, domainsVisible, tintFor, fieldLight, nodeLight) {
      backAxes = {sx:-a.sx,cx:-a.cx,sp:-a.sp,cp:a.cp}
      if (mirror.hidden) return
      const b=backAxes, c=mirrorCtx, size=mirrorCanvas.width/2
      c.clearRect(0,0,size*2,size*2)
      function position(p) {
        const along=p.x*b.sx+p.z*b.cx
        if (along*b.cp+p.y*b.sp<0) return null
        return {x:size*(1+(p.x*b.cx-p.z*b.sx)/R*.96), y:size*(1-(p.y*b.cp-along*b.sp)/R*.96)}
      }
      if (domainsVisible && !filter) for (const {region} of domains) {
        const p = position(region.center)
        if (!p || region.domain.deleted) continue
        const hue=region.domain.color, halo=c.createRadialGradient(p.x,p.y,0,p.x,p.y,34)
        halo.addColorStop(0,hue+'48'); halo.addColorStop(1,hue+'00')
        c.globalAlpha=fieldLight
        c.fillStyle=halo; c.fillRect(p.x-34,p.y-34,68,68)
        c.strokeStyle=hue; c.lineWidth=1.8; c.beginPath(); c.arc(p.x,p.y,4.5,0,turn); c.stroke()
      }
      for (const n of graph.nodes) {
        if ((filter==='cross-course' && !n.relations.length) || (filter==='cross-domain' && !n.domains)) continue
        const p=position(n)
        if (!p) continue
        c.fillStyle=tintFor(n); c.globalAlpha=nodeLight*(n.kind===0 ? 1 : dark ? .55 : .75)
        c.beginPath(); c.arc(p.x,p.y,n.kind===0?4.5:n.kind===1?2.2:1,0,turn); c.fill()
      }
      c.globalAlpha=1
    }
    const tip = doc.createElement('div')
    tip.className = 'kdg-chart-tip'
    tip.setAttribute('role', 'tooltip')
    tip.hidden = true
    const tipContext = doc.createElement('small'), tipName = doc.createElement('strong'), tipMeta = doc.createElement('span')
    tipMeta.className = 'kdg-chart-tip-meta'
    tip.append(tipContext, tipName, tipMeta)
    stage.appendChild(tip)
    const coursePointCounts = graph.groups.map(g => g.nodes.filter(n => n.kind === 3).length)
    const courseCrossCounts = graph.groups.map(g => g.nodes.reduce((sum, n) => sum + n.relations.length, 0))
    const domainPointCounts = domains.map(({region}) => [...region.domain.pointCounts.values()].reduce((sum, n) => sum + n, 0))
    function showTip(target, pointer) {
      const entry = target?.entry
      const hoveredGoal = entry?.kind === 'goal' ? entry.index : null
      if (markerPreview !== hoveredGoal) { markerPreview = hoveredGoal; actions.request() }
      if (!entry && !target?.path) { tip.hidden = true; return }
      let meta = ''
      if (entry) {
        if (entry.kind === 'domain') {
          const d = entry.region.domain
          tipContext.textContent = d.goals.length ? '知识领域 · 支撑 ' + d.goals.length + ' 个培养目标' : '知识领域'
          meta = d.courses.length + ' 门课程 · ' + (domainPointCounts[entry.index] || 0) + ' 个知识点'
        } else {
          tipContext.textContent = [entry.code, entry.goal.suggested ? '建议培养目标' : '培养目标'].join(' · ')
          if (entry.goal.domains.length) {
            const names = entry.goal.domains.slice(0, 3).map(d => domains[d.index]?.name).filter(Boolean).join('、')
            meta = '关联 ' + entry.goal.domains.length + ' 个领域：' + names + (entry.goal.domains.length > 3 ? ' 等' : '')
          } else {
            meta = entry.goal.suggested ? '课程底稿建议目标' : '通用素质 / 通识培养目标'
          }
        }
      } else {
        const domainName = domains[target.domain]?.name
        const courseName = graph.groups[target.ci]?.nodes[0]?.name
        const levelName = ['课程','知识单元','主题','知识点'][target.kind]
        if (target.kind === 0) {
          tipContext.textContent = [domainName, '课程'].filter(Boolean).join(' · ')
          meta = (coursePointCounts[target.ci] || 0) + ' 个知识点' + (courseCrossCounts[target.ci] ? ' · ' + courseCrossCounts[target.ci] + ' 条跨课程关联' : '')
        } else {
          tipContext.textContent = [domainName, courseName].filter(Boolean).join(' › ')
          const tags = [levelName]
          if (target.relations?.length) tags.push('跨课程关联 ' + target.relations.length + ' 条')
          if (target.domains?.length > 1) tags.push('跨 ' + target.domains.length + ' 个领域')
          meta = tags.join(' · ')
        }
      }
      tipName.textContent = entry?.name || target.name
      tipMeta.textContent = meta
      tipMeta.hidden = !meta
      tip.hidden = false
      const x = limit(pointer.x+14, 4, width-tip.offsetWidth-4)
      const y = pointer.y+16+tip.offsetHeight > height ? Math.max(4,pointer.y-9-tip.offsetHeight) : pointer.y+16
      tip.style.transform = 'translate('+x+'px,'+y+'px)'
    }
    const grid = []
    function spherical(lon, lat) {
      return {x:R*Math.sin(lon)*Math.cos(lat), y:R*Math.sin(lat), z:R*Math.cos(lon)*Math.cos(lat)}
    }
    for (let i=0; i<12; i++) grid.push(Array.from({length:49}, (_, j) => spherical(turn*i/12, Math.PI*(j/48-.5))))
    for (let i=-2; i<=2; i++) grid.push(Array.from({length:97}, (_, j) => spherical(turn*j/96, Math.PI*i/6)))
    // A domain overview draws each connected course pair once. A point selection
    // and the point filters retain the individual archived endpoints.
    const domainArcs = domains.map(() => new Set()), coursePairs = new Map()
    const arcs = graph.cross.map(edge => {
      const {from,to}=edge
      const key=Math.min(from.ci,to.ci)+'/'+Math.max(from.ci,to.ci)
      if (!coursePairs.has(key)) coursePairs.set(key,relationArc(graph.groups[from.ci].nodes[0],graph.groups[to.ci].nodes[0],R))
      for (const node of [from,to]) for (const di of node.domains || [node.domain]) domainArcs[di]?.add(coursePairs.get(key))
      return {...relationArc(from,to,R), edge}
    })
    let lastFocus, lastFilter, revealedAt=0
    // A branch is identified by its child, which has exactly one parent.
    const focusedBranches = new Set()
    function resize(w, h, dpr) {
      width=w; height=h; pixelRatio=dpr
      canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr)
      ctx.setTransform(dpr,0,0,dpr,0,0)
      backdrop.width=canvas.width; backdrop.height=canvas.height
      palette=undefined
    }
    function sky(dark,view,a,focal) {
      if (palette!==dark || skyYaw!==view.yaw || skyPitch!==view.pitch) {
        const c=backdrop.getContext('2d')
        c.setTransform(pixelRatio,0,0,pixelRatio,0,0)
        const wash=c.createRadialGradient(width*.5,height*.5,0,width*.5,height*.5,Math.max(width,height)*.68)
        wash.addColorStop(0,dark?'#0b0e1b':'#f9faff'); wash.addColorStop(1,dark?'#04060c':'#ecf0fa')
        c.fillStyle=wash; c.fillRect(0,0,width,height)
        root.KnowledgeDomainAtlasPaint.drawStars(c,width,height,a,focal,dark)
        palette=dark; skyYaw=view.yaw; skyPitch=view.pitch
      }
      ctx.drawImage(backdrop,0,0,width,height)
    }

    let orbitDocked=false, previousDomain=null
    function paint({view,a,focal,overviewDist,selected,domainsVisible,activeDomain,activeGoal,darkMode:dark,pointFilter,mapBox,time,reducedMotion,intro,openingElapsed=Infinity}) {
      const cx=width/2, cy=height/2
      const fieldLight=fadeBetween(openingElapsed,200,2200)
      const nodeLight=fadeBetween(openingElapsed,400,1800)
      const orbitReveal=fadeBetween(openingElapsed,900,2600)
      const frame=stage.getBoundingClientRect(), viewport=stage.closest('.kdg-stage')
      let visibleLeft=0, visibleRight=width
      if (intro && frame.width) {
        const outer=viewport.getBoundingClientRect()
        visibleLeft=Math.max(0,(outer.left-frame.left)*width/frame.width)
        visibleRight=Math.min(width,(outer.right-frame.left)*width/frame.width)
      }
      const radius=focal*R/Math.sqrt(view.dist**2-R**2)
      sphere={x:cx,y:cy,r:radius,axes:a,dist:view.dist,focal}
      const edgeRoom=Math.max(0,Math.min(cx-visibleLeft,visibleRight-cx)-radius)
      const outerReserve=edgeRoom>210 ? Math.min(204,edgeRoom*.54) : 8
      const orbitWidth=Math.min(radius*1.42,width*.44,cx-visibleLeft-outerReserve,visibleRight-cx-outerReserve)
      const zoomRatio=overviewDist/view.dist
      const domainFocused = activeDomain!==null
      const wasDocked = orbitDocked
      const near = domainFocused ? radius>Math.min(width,height)*.40 : zoomRatio>1.08
      // Leave room for the globe and its labels. Separate thresholds avoid flicker while zooming.
      if (intro) orbitDocked=false
      else if (width<660 || height<300 || near || orbitWidth<radius*1.16) orbitDocked=true
      else if ((domainFocused || zoomRatio<1.04) && orbitWidth>radius*1.22) orbitDocked=false
      pager.toggleAttribute('data-docked',orbitDocked)
      const hoveredGoal = previewGoal ?? markerPreview
      const focusGoal = activeGoal ?? (!selected && activeDomain===null && !pointFilter && domainsVisible ? hoveredGoal : null)
      const goal=atlas.goals[focusGoal]
      const orbitGoals = domainFocused ? goalsByDomain[activeDomain] ?? [] :
        atlas.goals[activeGoal]?.suggested ? [...planGoals, goals[activeGoal]] : planGoals
      const hasGoalOrbit = orbitGoals.length>0 && domainsVisible && !pointFilter
      const domainChanged = previousDomain!==activeDomain
      if (domainChanged) {
        previousDomain = activeDomain
        page = 0
        markerPreview = null
        preview(null)
        pickerLabel.textContent = domainFocused ? '关联培养目标' : '培养目标'
        picker.setAttribute('aria-label',domainFocused ? '选择关联培养目标' : '选择本组培养目标')
        goalList.setAttribute('aria-label',domainFocused ? '本组关联培养目标' : '本组培养目标')
      }
      if (domainChanged || (domainFocused && wasDocked!==orbitDocked)) {
        setPicker(domainFocused && orbitDocked && hasGoalOrbit && !intro)
      }
      pageCount = Math.max(1, Math.ceil(orbitGoals.length / 6))
      const base = Math.floor(orbitGoals.length / pageCount), extra = orbitGoals.length % pageCount
      const groupStart = index => index * base + Math.min(index, extra)
      const groupEnd = index => groupStart(index+1)
      if (activeGoal!==null && previousGoal!==activeGoal) {
        const selectedIndex = orbitGoals.indexOf(goals[activeGoal])
        page = Array.from({length:pageCount}, (_, i)=>i).find(i=>selectedIndex<groupEnd(i)) ?? 0
        setPicker(false)
      }
      previousGoal = activeGoal
      page = limit(page,0,pageCount-1)
      const start = groupStart(page), pageGoals = orbitGoals.slice(start,groupEnd(page))
      pager.hidden = intro || !hasGoalOrbit || orbitReveal<.92
      const codeRange = (first,last) => first===last ? first : first + '–' + last
      const status = pageGoals.length ? codeRange(start+1,groupEnd(page)) + ' / ' + orbitGoals.length : ''
      if (pageStatus.textContent!==status) pageStatus.textContent=status
      previous.hidden = next.hidden = dots.hidden = pageCount===1
      const ranges = Array.from({length:pageCount}, (_, i)=>codeRange(orbitGoals[groupStart(i)]?.code,orbitGoals[groupEnd(i)-1]?.code))
      const signature = ranges.join(',')
      if (signature!==groupSignature) {
        groupSignature = signature
        dots.replaceChildren(...ranges.map((range,i)=>{
          const button = pageButton('', '第 '+(i+1)+' 组培养目标，'+range, ()=>changePage(i))
          button.className = 'kdg-goal-page-dot'
          button.title = range
          return button
        }))
      }
      for (const [i,button] of Array.from(dots.children).entries()) button.setAttribute('aria-current',String(i===page))
      const nextListSignature = pageGoals.map(entry=>entry.index).join(',')
      if (nextListSignature!==listSignature) {
        listSignature = nextListSignature
        goalList.scrollTop = 0
        goalList.replaceChildren(...pageGoals.map(entry=>{
          const button = pageButton('',entry.code+' '+entry.name,()=>{
            setPicker(false)
            actions.onGoal(entry.index)
            picker.focus({preventScroll:true})
          })
          const code = doc.createElement('small'), name = doc.createElement('strong')
          code.textContent = entry.code
          name.textContent = entry.name
          button.append(code,name)
          if (entry.goal.suggested) {
            const source = doc.createElement('small')
            source.textContent = '课程建议'
            button.append(source)
            button.setAttribute('aria-label',entry.code+' '+entry.name+'，课程建议')
          } else if (entry.goal.domains.length) {
            const tag = doc.createElement('small')
            tag.textContent = entry.goal.domains.length + ' 领域'
            button.append(tag)
          }
          button.addEventListener('pointerenter',()=>preview(entry.index))
          button.addEventListener('pointerleave',()=>preview(null))
          button.addEventListener('focus',()=>preview(entry.index))
          button.addEventListener('blur',()=>preview(null))
          return button
        }))
      }
      for (const [i,button] of Array.from(goalList.children).entries())
        button.setAttribute('aria-pressed',String(pageGoals[i].index===activeGoal))
      const cycling = !pager.hidden && orbitReveal===1 && !orbitDocked && pageCount>1 && !goal && !selected && activeDomain===null &&
        !reducedMotion && goalList.hidden && !pager.matches(':hover,:focus-within')
      if (cycling && !pageTimer) pageTimer = setTimeout(() => {
        pageTimer = 0
        if (pager.matches(':hover,:focus-within') || previewGoal!==null || markerPreview!==null) return
        changePage(page+1)
      }, 5500)
      if (!cycling && pageTimer) stopPageTimer()
      if (paintedPage!==page) {
        if (paintedPage!==undefined && !orbitDocked && !reducedMotion && !pager.hidden) sweepStart=time
        paintedPage=page
      }
      const linked=new Set(goal?.domains.map(d=>d.index))
      const selectedDomains=new Set(selected ? root.KnowledgeDomainAtlas.relatedDomains(atlas,selected.path) : [])
      const focusing=Boolean(selected || goal || activeDomain!==null)
      const focus=selected || goal || graph.regions[activeDomain]
      if (focus!==lastFocus || pointFilter!==lastFilter) {
        lastFocus=focus; lastFilter=pointFilter; revealedAt=time
        focusedBranches.clear()
        if (selected && !pointFilter) {
          for (let node=selected; node.parent; node=node.parent) focusedBranches.add(node)
          for (const child of selected.children) focusedBranches.add(child)
        }
      }
      const elapsed=(time-revealedAt)/1000
      const hairline=Math.min(.72,1/pixelRatio)
      let movingLight=false
      function relevant(n) {
        if (!focusing) return true
        if (selected) return n.accent>0 || (selected.kind===0 && n.ci===selected.ci)
        if (goal) return (n.domains || [n.domain]).some(di=>linked.has(di)) ||
          (n.kind===0 && goal.domains.some(d=>atlas.domains[d.index].courses.includes(n.ci)))
        return !n.domainMuted || (n.kind===0 && atlas.domains[activeDomain].courses.includes(n.ci))
      }
      const tintFor=n => {
        const region=domainsVisible && !graph.regions[n.domain]?.domain.deleted && graph.regions[n.domain]
        return region ? region.domain.color : (dark ? graph.groups[n.ci].darkColor : graph.groups[n.ci].color)
      }
      const goalColor=dark?'#b6c3eb':'#566eac'
      drawMirror(a,dark,pointFilter,domainsVisible,tintFor,fieldLight,nodeLight)
      function project(p) {
        const along=p.x*a.sx+p.z*a.cx, normal=along*a.cp+p.y*a.sp
        const scale=focal/Math.max(.01,view.dist-normal)
        return {x:cx+(p.x*a.cx-p.z*a.sx)*scale, y:cy-(p.y*a.cp-along*a.sp)*scale,
          front:normal*view.dist>R*R, normal}
      }
      function path(points, color, lineWidth) {
        let pen=false
        ctx.beginPath()
        for (const p of points) {
          const q=project(p)
          if (q.front) {
            if (pen) ctx.lineTo(q.x,q.y)
            else ctx.moveTo(q.x,q.y)
          }
          pen=q.front
        }
        ctx.strokeStyle=color; ctx.lineWidth=lineWidth; ctx.stroke()
      }

      function paintRelation(arc, order, animated, baseOpacity) {
        const age=elapsed-order*.015
        const extent=animated ? 1-(1-limit(age/.8,0,1))**3 : 1
        if (animated && extent<1) movingLight=true
        if (!extent) return
        const startInk=parseInt(tintFor(arc.from).slice(1),16), endInk=parseInt(tintFor(arc.to).slice(1),16)
        const paletteKey=startInk+'/'+endInk+'/'+dark
        if (arc.paletteKey!==paletteKey) {
          // The light theme needs more contrast on the pale globe.
          arc.colors=Array.from({length:arcSegments},(_,i)=>{
            const ink=mixInk(startInk,endInk,(i+.5)/arcSegments)
            return rgba(dark ? ink : mixInk(ink,0x1d3454,.32))
          })
          arc.paletteKey=paletteKey
        }
        const samples=arc.points.map(p=>{
          const q=project(p), distance=Math.sqrt(Math.max(.0001,view.dist**2+p.r**2-2*view.dist*q.normal))
          const facing=(q.normal*view.dist-p.r**2)/(p.r*distance)
          const t=limit((facing-.08)/.28,0,1)
          q.fade=t*t*(3-2*t)
          return q
        })
        const pointAt=t=>{
          const s=limit(t,0,1)*arcSegments, i=Math.min(arcSegments-1,Math.floor(s)), f=s-i
          const p=samples[i], q=samples[i+1]
          return {x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f}
        }
        function strokeRange(lo,hi,ink,opacity) {
          const end=Math.min(hi,extent)*arcSegments, start=Math.max(lo,0)*arcSegments
          for (let i=Math.floor(start); i<end; i++) {
            const p=samples[i], q=samples[i+1], fade=(p.fade+q.fade)*.5
            if (fade<.01) continue
            const t0=Math.max(start-i,0), t1=Math.min(end-i,1)
            const dx=q.x-p.x,dy=q.y-p.y
            ctx.strokeStyle=ink || arc.colors[i]; ctx.globalAlpha=opacity*fade
            ctx.beginPath(); ctx.moveTo(p.x+dx*t0,p.y+dy*t0);ctx.lineTo(p.x+dx*t1,p.y+dy*t1);ctx.stroke()
          }
        }
        ctx.lineWidth=hairline
        strokeRange(0,extent,null,baseOpacity ?? (focus ? .42 : .27))
        if (animated && samples.some(p=>p.fade>.01)) {
          movingLight=true
          // The reference pulse repeats every two seconds. The trailing eighth
          // of the arc fades into the underlying line, with a sharp leading edge.
          const phase=((elapsed*.5-order*.015)%1+1)%1
          for (let pulse=0; pulse<2; pulse++) {
            const head=(phase+pulse)/1.6, tail=head-.125
            if (tail>=extent || head<=0) continue
            const lo=Math.max(tail,0),hi=Math.min(head,extent)
            const p=pointAt(lo),q=pointAt(hi)
            if (Math.hypot(q.x-p.x,q.y-p.y)<.01) continue
            const gradient=ctx.createLinearGradient(p.x,p.y,q.x,q.y)
            const tint=mixInk(startInk,endInk,limit(head,0,1))
            for (const stop of [0,.4,.75,1]) {
              const u=limit((lo+(hi-lo)*stop-tail)/.125,0,1), power=u*u*(3-2*u)
              const color=mixInk(tint,dark ? 0xffffff : 0x23467c,.45*power)
              gradient.addColorStop(stop,rgba(color,power))
            }
            strokeRange(lo,hi,gradient,1)
          }
        }
        ctx.globalAlpha=1
      }
      function orbitPoint(t) {
        const tilt=-.18, u=Math.cos(t)*orbitWidth, v=Math.sin(t)*Math.min(radius*.39,height*.28)
        return {x:cx+u*Math.cos(tilt)-v*Math.sin(tilt), y:cy+u*Math.sin(tilt)+v*Math.cos(tilt)}
      }
      function orbitLines(front) {
        if (!hasGoalOrbit || orbitDocked) return
        const start=front ? 0 : Math.PI
        const end=Math.min(start+Math.PI, orbitReveal*turn)
        if (end<=start) return
        ctx.strokeStyle=dark ? (front?'#8190ab80':'#66738b50') : (front?'#7486acbb':'#7587a956')
        ctx.lineWidth=front?1:.8
        ctx.beginPath()
        for (let j=0;j<=96;j++) {
          const p=orbitPoint(start+(end-start)*j/96)
          if (j) ctx.lineTo(p.x,p.y); else ctx.moveTo(p.x,p.y)
        }
        ctx.globalAlpha=orbitReveal
        ctx.stroke()
        ctx.globalAlpha=1
      }
      function orbitSweep() {
        const progress=Number.isFinite(openingElapsed) ? (openingElapsed-1050)/1550 : (time-sweepStart)/1300
        if (!hasGoalOrbit || orbitDocked || reducedMotion || progress<0 || progress>=1) return
        const head=-.55+(Math.PI+1.1)*progress
        ctx.strokeStyle=dark?'#9db5ff':'#3d63b5'; ctx.lineWidth=1.3
        for (let i=0;i<18;i++) {
          const angle=head-i*.027, p=orbitPoint(angle), q=orbitPoint(angle-.027)
          if (Math.sin(angle)<0 && Math.hypot(p.x-cx,p.y-cy)<radius) continue
          ctx.globalAlpha=.52*(1-i/18)*(1-progress)
          ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke()
        }
        ctx.globalAlpha=1
        movingLight=true
      }
      ctx.globalAlpha=1
      if (intro) ctx.clearRect(0,0,width,height)
      else sky(dark,view,a,focal)
      orbitLines(false)
      const ocean=ctx.createRadialGradient(cx,cy,0,cx,cy,radius)
      ocean.addColorStop(0,dark?'#0a0d17':'#fbfcff'); ocean.addColorStop(.79,dark?'#0c101e':'#f2f4ff')
      ocean.addColorStop(.94,dark?'#111829':'#e4eafa'); ocean.addColorStop(.984,dark?'#1b2850':'#c7d5f5')
      ocean.addColorStop(1,dark?'#475eb8':'#a2b6e6')
      ctx.fillStyle=ocean; ctx.strokeStyle=dark?'#5e76cf':'#9eadd2'; ctx.lineWidth=.8
      ctx.beginPath(); ctx.arc(cx,cy,radius,0,turn); ctx.fill(); ctx.stroke()
      for (const line of grid) path(line,dark?'#91a1f610':'#6678a71a',.65)
      if (domainsVisible && fieldLight>0) {
        function surfacePoint(v) {
          const q=project(v)
          return {...q,front:q.normal*view.dist-R*R,depth:view.dist-q.normal}
        }
        ctx.save()
        ctx.globalAlpha=fieldLight
        ctx.beginPath(); ctx.arc(cx,cy,radius,0,turn); ctx.clip()
        ctx.filter=`blur(${limit(radius*.026,4,9)*pixelRatio}px)`
        for (const {region,index} of domains) {
          if (region.domain.deleted || !region.rim.length) continue
          const center=surfacePoint(region.center)
          const on=linked.has(index) || selectedDomains.has(index) || activeDomain===index
          ctx.beginPath()
          const rim=root.KnowledgeDomainAtlas.traceSurface(ctx,region,center,surfacePoint)
          if (center.front<=0 && rim.every(p=>p.front<=0)) continue
          let reach=1
          for (const p of rim) reach=Math.max(reach,Math.hypot(p.x-center.x,p.y-center.y))
          const shade=ctx.createRadialGradient(center.x,center.y,0,center.x,center.y,reach)
          const tint=region.domain.color
          // A translucent wash falls off like the reference globe's angular light field.
          const ink=Number.parseInt(tint.slice(1),16), strength=on ? .24 : focusing ? .035 : .16
          for (const t of [0,.22,.46,.70,.88,1])
            shade.addColorStop(t,rgba(ink,strength*Math.exp(-3.8*t*t)*(1-t*t)))
          ctx.fillStyle=shade
          ctx.fill()
        }
        ctx.restore()
      }
      if (activeDomain!==null && !pointFilter) {
        let order=0
        for (const arc of domainArcs[activeDomain]) paintRelation(arc,order++,!reducedMotion)
      } else if (!goal && pointFilter!=='cross-domain') {
        let order=0
        for (const arc of arcs) {
          const {edge}=arc
          const on=focusing && (selected ? (edge.accent || selected.kind===0 && (selected.ci===edge.from.ci || selected.ci===edge.to.ci)) : relevant(edge.from) || relevant(edge.to))
          if (on || pointFilter) paintRelation(arc,order++,Boolean(on) && !reducedMotion)
          else if (!focusing) paintRelation(arc,order++,false,dark ? .13 : .16)
        }
      }
      if (!pointFilter && nodeLight>0) for (const n of graph.nodes) {
        if (!n.visible || !n.parent?.visible) continue
        const on=relevant(n) && relevant(n.parent)
        const tint=tintFor(n)
        if (selected) {
          if (!on) continue
          ctx.globalAlpha=1
          ctx.strokeStyle=tint+'64'
          ctx.lineWidth=hairline
          ctx.beginPath(); ctx.moveTo(n.parent.sx,n.parent.sy); ctx.lineTo(n.sx,n.sy); ctx.stroke()
          if (focusedBranches.has(n)) {
            actions.drawBranchTrail(ctx,n.parent,n,reducedMotion ? 0 : elapsed,tint,dark)
            movingLight ||= !reducedMotion
          }
        } else {
          const baseAlpha=n.kind===1 ? (dark ? .22 : .26) : n.kind===2 ? (dark ? .13 : .16) : (dark ? .085 : .11)
          ctx.globalAlpha=nodeLight*(on ? baseAlpha : .018)
          ctx.strokeStyle=tint
          ctx.lineWidth=n.kind===1 ? hairline*.95 : hairline*.7
          ctx.beginPath(); ctx.moveTo(n.parent.sx,n.parent.sy); ctx.lineTo(n.sx,n.sy); ctx.stroke()
        }
      }
      // Paint the larger navigation targets last so they stay distinct in dense courses.
      for (const kind of [3,2,1,0]) for (const n of graph.nodes) {
        if (!n.visible || n.kind!==kind || nodeLight===0) continue
        const tint=tintFor(n), r=n.diameter*.5
        const isRel=relevant(n)
        ctx.globalAlpha=nodeLight*(isRel?(focusing || pointFilter || !kind ? 1 : kind===3 ? .64 : .86):.16)
        ctx.fillStyle=dark && n.relations.length?'#e3d4ff':tint
        ctx.strokeStyle=tint; ctx.lineWidth=1.3; ctx.beginPath()
        if (n.domains) {
          const dr=r*1.15
          ctx.moveTo(n.sx,n.sy-dr); ctx.lineTo(n.sx+dr,n.sy); ctx.lineTo(n.sx,n.sy+dr); ctx.lineTo(n.sx-dr,n.sy); ctx.closePath(); ctx.stroke()
          ctx.beginPath(); ctx.arc(n.sx,n.sy,dr*.34,0,turn); ctx.fill()
        } else if (!kind || (n.relations.length && (pointFilter || focusing))) {
          if (!kind) {
            const halo=ctx.createRadialGradient(n.sx,n.sy,0,n.sx,n.sy,r*3.8)
            halo.addColorStop(0,tint+'c4'); halo.addColorStop(1,tint+'00')
            ctx.fillStyle=halo; ctx.fillRect(n.sx-r*3.8,n.sy-r*3.8,r*7.6,r*7.6)
            // Subtle 4-point star flare to make course hubs visually anchor their point constellations.
            const flare=r*1.65
            ctx.save()
            ctx.globalAlpha *= .55
            ctx.strokeStyle=dark?'#e8f1ff':tint; ctx.lineWidth=Math.max(.8, hairline)
            ctx.beginPath()
            ctx.moveTo(n.sx-flare,n.sy); ctx.lineTo(n.sx+flare,n.sy)
            ctx.moveTo(n.sx,n.sy-flare); ctx.lineTo(n.sx,n.sy+flare)
            ctx.stroke()
            ctx.restore()
            ctx.fillStyle=dark?'#f4f8ff':tint
            ctx.beginPath()
          }
          ctx.arc(n.sx,n.sy,r,0,turn); ctx.stroke(); ctx.beginPath(); ctx.arc(n.sx,n.sy,r*.45,0,turn); ctx.fill()
        } else {
          ctx.arc(n.sx,n.sy,r,0,turn); ctx.fill()
          if (n.relations.length && isRel) {
            ctx.save()
            ctx.globalAlpha *= .42
            ctx.strokeStyle=dark ? '#d5c4ff' : tint; ctx.lineWidth=.85
            ctx.beginPath(); ctx.arc(n.sx,n.sy,r+1.5,0,turn); ctx.stroke()
            ctx.restore()
          }
        }
      }
      ctx.globalAlpha=1
      orbitLines(true)
      orbitSweep()
      boxes=mapBox ? [mapBox] : []
      for (const el of viewport.querySelectorAll('.kdg-graph-search,.kdg-detail:not([hidden]),.kdg-goal-view,.kdg-viewport-controls,.kdg-chart-spin,.kdg-goal-pager:not([hidden]),.kdg-chart-legend:not([hidden]),.kdg-initialize')) {
        const rect=el.getBoundingClientRect()
        if (rect.width && rect.height && frame.width && frame.height) boxes.push({x:(rect.x-frame.x)*width/frame.width,
          y:(rect.y-frame.y)*height/frame.height,w:rect.width*width/frame.width,h:rect.height*height/frame.height})
      }
      const captioned = new Set()
      function show(entry,p,color,isGoal,active,muted,reveal) {
        if (reveal<.04) return
        const r=isGoal?4.5:5
        ctx.globalAlpha = reveal*(muted ? .36 : 1)
        ctx.fillStyle=color; ctx.strokeStyle=color; ctx.lineWidth=1.5
        if (isGoal) {
          ctx.beginPath()
          ctx.arc(p.x,p.y,r+1,0,turn); ctx.fillStyle=dark?(entry.goal.domains.length?'#3b4b75':'#2a324a'):'#b4c1e0'; ctx.fill()
        } else {
          const halo=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,15)
          halo.addColorStop(0,color+'dd'); halo.addColorStop(1,color+'00')
          ctx.fillStyle=halo; ctx.fillRect(p.x-15,p.y-15,30,30)
        }
        ctx.fillStyle=isGoal?color:(dark?'#effaff':color)
        ctx.beginPath(); ctx.arc(p.x,p.y,isGoal?2.2:3,0,turn); ctx.fill(); ctx.globalAlpha=1
        if (p.x<0 || p.y<0 || p.x>width || p.y>height) return
        const mark={x:p.x-7,y:p.y-7,w:14,h:14,act:entry.action,entry}
        const outwardRoom=(p.x<cx ? p.x-visibleLeft : visibleRight-p.x)-16
        const goalBase=Math.min(width*.43,262,Math.max(142,entry.name.length*12+118))
        const w=isGoal ? (outwardRoom>=142 ? Math.min(goalBase,outwardRoom) : goalBase)
          : Math.min(width*.40,248,Math.max(134,entry.name.length*15+48))
        const h=isGoal ? 28 : 44
        const right=p.x+10, left=p.x-10-w
        const sides=isGoal && p.x<cx ? [left,right] : [right,left]
        const button=entry.button
        const innerX=cx+(p.x-cx)*.73-w/2, innerY=(cy-p.y)*.19
        const tryPlace=(x,y)=>{
          const box={x,y,w,h,act:entry.action,entry}
          if (box.x<visibleLeft+4 || box.x+w>visibleRight-4 || box.y<4 || box.y+h>height-4 || boxes.some(b=>overlaps(b,box))) return null
          captioned.add(entry)
          button.hidden=false; button.style.width=w+'px'; button.style.transform='translate('+Math.round(x)+'px,'+Math.round(box.y)+'px)'
          button.style.setProperty('--star-ink',color); button.style.opacity=String(reveal*(muted ? .52 : 1))
          button.setAttribute('aria-pressed',String(active))
          if (isGoal) {
            ctx.globalAlpha=reveal*(muted?.45:1)
            ctx.strokeStyle=color+'78'; ctx.lineWidth=.9; ctx.beginPath(); ctx.moveTo(p.x,p.y)
            ctx.lineTo(limit(p.x,x,x+w),limit(p.y,box.y+2,box.y+h-2)); ctx.stroke()
            ctx.globalAlpha=1
          }
          boxes.push(box,mark)
          return box
        }
        if (isGoal) {
          for (const x of sides) for (const dy of [0,-(h+4),h+4,-2*(h+4),2*(h+4)]) {
            if (tryPlace(x,p.y-h/2+dy)) return
          }
        } else {
          for (const dy of [innerY+h*.44,innerY-h*.65,0,-(h+4),h+4]) for (const x of [innerX,p.x-w/2,...sides]) {
            if (tryPlace(x,p.y-h/2+dy)) return
          }
        }
        boxes.push(mark)
      }
      const projectedDomains=domains.map(({region})=>project(region.caption))
      function dockPoint() {
        const icon=dockIcon.getBoundingClientRect()
        return {x:(icon.left+icon.width/2-frame.left)*width/frame.width,
          y:(icon.top+icon.height/2-frame.top)*height/frame.height}
      }
      function drawGoalLink(p,index,ambient=false) {
        const q=projectedDomains[index]
        if (!q?.front) return
        ctx.save(); ctx.lineWidth=ambient ? hairline*.85 : Math.max(1.05, hairline*1.4)
        ctx.strokeStyle=domains[index].region.domain.color
        ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.quadraticCurveTo((p.x+q.x)/2,Math.min(p.y,q.y)-22,q.x,q.y)
        ctx.globalAlpha=ambient ? .22*orbitReveal : .86
        if (ambient) ctx.setLineDash([1.5,4.5])
        else { ctx.setLineDash([2,7]); ctx.lineDashOffset=reducedMotion ? 0 : -(time*.022)%9; movingLight ||= !reducedMotion }
        ctx.stroke(); ctx.restore()
      }
      if (domainFocused && orbitDocked && hasGoalOrbit && !pager.hidden) drawGoalLink(dockPoint(),activeDomain)
      for (const [position,entry] of pageGoals.entries()) {
        if (!hasGoalOrbit) break
        const active=entry.index===focusGoal
        if (orbitDocked && !active) continue
        const rightCount=Math.ceil(pageGoals.length/2), left=position>=rightCount
        const count=left?pageGoals.length-rightCount:rightCount, lane=left?position-rightCount:position
        const angle=count===1?.22:-.58+lane*1.34/(count-1)
        const p=orbitDocked ? dockPoint() : orbitPoint(left?Math.PI-angle:angle)
        if (domainFocused) drawGoalLink(p,activeDomain)
        else if (active) for (const {index} of entry.goal.domains) drawGoalLink(p,index)
        else if (!focusing && !pointFilter && !orbitDocked) for (const {index} of entry.goal.domains) drawGoalLink(p,index,true)
        if (!orbitDocked) {
          const related=entry.goal.domains.some(d=>d.index===activeDomain || selectedDomains.has(d.index))
          const delay=position/Math.max(1,pageGoals.length-1)*480
          show(entry,p,goalColor,true,active,focusing && !active && !related,fadeBetween(openingElapsed,1750+delay,2120+delay))
        }
      }
      if (domainsVisible) for (const entry of domains) {
        const p=projectedDomains[entry.index]
        if (entry.region.domain.deleted || !p.front) continue
        show(entry,p,entry.region.domain.color,false,entry.index===activeDomain,
          focusing && entry.index!==activeDomain && !linked.has(entry.index) && !selectedDomains.has(entry.index),fieldLight)
      }
      for (const entry of goals) entry.button.hidden = !captioned.has(entry)
      for (const entry of domains) entry.button.hidden = !captioned.has(entry)
      if (selected?.visible) {
        const r=selected.diameter/2+6, x=selected.sx, y=selected.sy
        ctx.strokeStyle=dark?'#9be7ff':'#187798'; ctx.lineWidth=1.6; ctx.beginPath()
        for (const dx of [-1,1]) for (const dy of [-1,1]) {
          ctx.moveTo(x+dx*(r-5),y+dy*r); ctx.lineTo(x+dx*r,y+dy*r); ctx.lineTo(x+dx*r,y+dy*(r-5))
        }
        ctx.stroke()
      }
      return movingLight
    }
    function containsGlobe(x,y) {
      return sphere && Math.hypot(x-sphere.x,y-sphere.y)<=sphere.r
    }
    function regionAt(x,y) {
      if (!containsGlobe(x,y)) return -1
      // Intersect the pointer ray with the front surface, then use the same
      // membership test as the unfolded map, including shared knowledge points.
      const {dist,focal,axes:a} = sphere
      const u=(x-sphere.x)/focal, v=(sphere.y-y)/focal, length=1+u*u+v*v
      const depth=(dist-Math.sqrt(Math.max(0,dist*dist-length*(dist*dist-R*R))))/length
      const east=u*depth/R, north=v*depth/R, front=(dist-depth)/R
      const normal={x:east*a.cx + (front*a.cp-north*a.sp)*a.sx,
        y:north*a.cp+front*a.sp, z:-east*a.sx+(front*a.cp-north*a.sp)*a.cx}
      return graph.regions.findIndex(region=>!region.domain.deleted && root.KnowledgeDomainAtlas.inside(region,normal))
    }
    return {layer, mirror, backDirection, diameter, resize, paint, showTip, boxes:()=>boxes, regionAt, containsGlobe,
      destroy() { stopPageTimer() }}
  }
  root.KnowledgeStarChart={mount}
})(globalThis)
