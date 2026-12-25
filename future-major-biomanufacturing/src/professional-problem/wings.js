// Dual-Wing Convergence Map: spotlights Industry Productivity (left wing) and
// Social Public Value (right wing) converging into the major's core mission.
;(function (root) {
  const fish = root.ProfessionalProblemFishbone
  const esc = fish.escape
  const meta = fish.meta
  const industrySet = new Set(['产业发展','岗位动态','技术演进'])
  const wingOf = dim => industrySet.has(dim) ? 'industry' : 'society'

  const wingSpec = {
    industry: {
      key: 'industry',
      side: -1,
      title: '产业生产力翼',
      subtitle: '产业发展 · 岗位动态 · 技术演进',
      defaultDim: '产业发展',
      empty: '暂未设置产业与技术维度问题',
      icon: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 15.5h14M3.8 15.5V7.5l4 2.2V7.2l4 2.3V3.5h2.4v12"/></svg>',
    },
    society: {
      key: 'society',
      side: 1,
      title: '社会公共价值翼',
      subtitle: '社会共性 · 人才培养 · 政策标准',
      defaultDim: '社会共性',
      empty: '暂未设置社会共性与育人维度问题',
      icon: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="6.3"/><path d="M3 9h12M9 2.7c1.9 1.7 2.9 3.9 2.9 6.3S10.9 13.6 9 15.3C7.1 13.6 6.1 11.4 6.1 9S7.1 4.4 9 2.7Z"/></svg>',
    },
  }

  function unitLen(text) {
    return [...String(text || '')].reduce((n,ch)=>n+(/[^\x00-\x7f]/.test(ch)?1:.56),0)
  }

  function layout(items, edit) {
    const hubW = 236, hubH = 232
    const gapHub = 62, coreW = 258, gapBranch = 28, pointW = 212
    const grouped = {industry:[], society:[]}
    items.forEach((item,i) => grouped[wingOf(item.dimension)].push({item,i}))

    const cards = [], clusters = [], wings = []
    const canAddCore = edit && items.length < (root.ProfessionalProblemModel?.limit || 8)

    function buildWing(spec) {
      const side = spec.side
      const list = grouped[spec.key]
      const coreX = side < 0 ? -hubW/2 - gapHub - coreW : hubW/2 + gapHub
      const pointX = side < 0 ? coreX - gapBranch - pointW : coreX + coreW + gapBranch
      const rich = !edit && list.length === 1 ? 'full' : (!edit && list.length === 2 ? 'compact' : false)
      const coreH = rich === 'full' ? 184 : (rich === 'compact' ? 136 : 90)
      const pointGap = rich === 'full' ? 12 : (rich === 'compact' ? 9 : 7)
      const clusterGap = rich === 'full' ? 22 : 16

      const built = list.map(({item,i}) => {
        const pNodes = item.points.map((node,j) => ({kind:'point',node,j}))
        if (edit) pNodes.push({kind:'add-point',node:null,j:item.points.length})
        const pRows = pNodes.map(p => {
          const u = unitLen(p.node?.name || '添加二级问题')
          const h = rich === 'full' ? (u > 13 ? 56 : 48) : (rich === 'compact' ? (u > 13 ? 50 : 42) : (u > 12.5 ? 46 : 36))
          return {...p, h}
        })
        const pointsH = pRows.reduce((s,r)=>s+r.h,0) + Math.max(0,pRows.length-1)*pointGap
        const h = Math.max(coreH, pointsH)
        return {i, item, rich, coreH, pRows, pointsH, h}
      })

      const clustersH = built.reduce((s,c)=>s+c.h,0) + Math.max(0,built.length-1)*clusterGap
      const addCoreH = canAddCore ? 46 : 0
      const addGap = canAddCore && built.length ? 14 : 0
      const totalH = clustersH + addGap + addCoreH

      let cursorY = -totalH / 2
      built.forEach((c, idx) => {
        const cy = cursorY + c.h / 2
        const coreCard = {
          kind:'core', i:c.i, node:c.item, wing:spec.key, rich:c.rich,
          x:coreX, y:cy - c.coreH/2, w:coreW, h:c.coreH, cy,
        }
        cards.push(coreCard)
        let py = cy - c.pointsH / 2
        const pointCards = c.pRows.map(r => {
          const pc = {
            kind:r.kind, i:c.i, j:r.j, node:r.node, wing:spec.key, rich:c.rich,
            x:pointX, y:py, w:pointW, h:r.h, cy:py + r.h/2,
          }
          py += r.h + pointGap
          cards.push(pc)
          return pc
        })
        clusters.push({
          i:c.i, side, wing:spec.key, dimension:c.item.dimension,
          idx, count:built.length, core:coreCard, points:pointCards,
        })
        cursorY += c.h + clusterGap
      })

      if (canAddCore) {
        const y = built.length ? cursorY - clusterGap + addGap : -addCoreH / 2
        cards.push({
          kind:'add-core', i:items.length, node:null, wing:spec.key, defaultDim:spec.defaultDim,
          x:coreX, y, w:coreW, h:addCoreH, cy:y + addCoreH/2,
        })
      }

      const zoneX = side < 0 ? pointX - 18 : hubW/2 + 26
      const zoneW = (hubW/2 + gapHub + coreW + gapBranch + pointW + 18) - (hubW/2 + 26)
      return {
        ...spec,
        coreCount: list.length,
        pointCount: list.reduce((s,x)=>s+x.item.points.length,0),
        totalH,
        zoneX,
        zoneW,
      }
    }

    const leftWing = buildWing(wingSpec.industry)
    const rightWing = buildWing(wingSpec.society)
    wings.push(leftWing, rightWing)

    const bodyH = Math.max(leftWing.totalH, rightWing.totalH, hubH + 28, 280)
    const bannerH = 54
    const zoneTop = -bodyH/2 - bannerH - 18
    const zoneBottom = bodyH/2 + 20
    const zoneH = zoneBottom - zoneTop
    for (const w of wings) { w.zoneY = zoneTop; w.zoneH = zoneH; w.bannerH = bannerH }

    const hub = {x:-hubW/2, y:-hubH/2, w:hubW, h:hubH}
    const minX = Math.min(leftWing.zoneX, ...cards.map(c=>c.x))
    const maxX = Math.max(rightWing.zoneX + rightWing.zoneW, ...cards.map(c=>c.x+c.w))
    const x0 = minX - 24
    const y0 = Math.min(zoneTop, ...cards.map(c=>c.y)) - 22
    const width = maxX + 24 - x0
    const height = Math.max(zoneBottom, ...cards.map(c=>c.y+c.h)) + 22 - y0

    return {wings, clusters, cards, hub, x0, y0, width, height}
  }

  function markup(l, items, major, idPrefix, edit = false, metaInfo = {}) {
    const {wings, clusters, cards, hub, x0, y0, width, height} = l
    const totalPoints = items.reduce((n,item)=>n+item.points.length,0)
    const indCount = wings[0].coreCount, socCount = wings[1].coreCount
    const hubTitle = metaInfo?.hubTitle || (major.replace(/专业$/,'')+'专业')
    const hubSubtitle = metaInfo?.hubSubtitle ?? '要解决的关键问题'
    const hubSummary = metaInfo?.hubSummary || (items.length+' 项核心议题 · '+totalPoints+' 项拆解')

    const zonesHtml = wings.map(w => {
      const emptyHint = !w.coreCount && !cards.some(c=>c.wing===w.key)
        ? '<div class="pp-wing-empty">'+esc(w.empty)+'</div>' : ''
      return '<section class="pp-wing-zone pp-wing-'+w.key+'" aria-hidden="true" style="left:'+(w.zoneX-x0)+'px;top:'+(w.zoneY-y0)+'px;width:'+w.zoneW+'px;height:'+w.zoneH+'px">'+
        '<header class="pp-wing-banner"><span class="pp-wing-icon">'+w.icon+'</span>'+
        '<div class="pp-wing-titles"><strong>'+esc(w.title)+'</strong><small>'+esc(w.subtitle)+'</small></div>'+
        '<span class="pp-wing-stat">'+w.coreCount+' 议题 · '+w.pointCount+' 拆解</span></header>'+
        emptyHint+'</section>'
    }).join('')

    const paths = clusters.map(cl => {
      const m = meta(cl.dimension)
      const color = m.color
      const side = cl.side
      const coreEdgeHubX = side < 0 ? cl.core.x + cl.core.w : cl.core.x
      const hubEdgeX = side < 0 ? hub.x : hub.x + hub.w
      const spread = cl.count > 1 ? ((cl.idx / (cl.count - 1)) - 0.5) * 84 : 0
      const hubTargetY = spread
      const c1x = coreEdgeHubX + (hubEdgeX - coreEdgeHubX) * 0.48
      const c2x = coreEdgeHubX + (hubEdgeX - coreEdgeHubX) * 0.58
      const mainCurve = 'M'+coreEdgeHubX+' '+cl.core.cy+' C'+c1x+' '+cl.core.cy+','+c2x+' '+hubTargetY+','+hubEdgeX+' '+hubTargetY

      const coreOuterX = side < 0 ? cl.core.x : cl.core.x + cl.core.w
      const subCurves = cl.points.map(p => {
        const pInnerX = side < 0 ? p.x + p.w : p.x
        const midX = (coreOuterX + pInnerX) / 2
        const dash = p.kind === 'add-point' ? ' stroke-dasharray="3 4" stroke-opacity=".35"' : ' stroke-opacity=".34"'
        return '<path d="M'+coreOuterX+' '+cl.core.cy+' C'+midX+' '+cl.core.cy+','+midX+' '+p.cy+','+pInnerX+' '+p.cy+'" fill="none" stroke-width="1.2"'+dash+'/>'+
          '<circle cx="'+pInnerX+'" cy="'+p.cy+'" r="2" fill="'+color+'" fill-opacity=".68" stroke="none"/>'
      }).join('')

      return '<g data-branch="'+cl.i+'" data-dim="'+esc(cl.dimension)+'" stroke="'+color+'">'+
        '<path d="'+mainCurve+'" fill="none" stroke="'+color+'" stroke-opacity=".07" stroke-width="5" stroke-linecap="round"/>'+
        '<path d="'+mainCurve+'" fill="none" stroke-width="'+(m.priority?1.85:1.45)+'" stroke-opacity="'+(m.priority?'.72':'.5')+'" stroke-linecap="round"/>'+
        subCurves+
        '<circle cx="'+coreEdgeHubX+'" cy="'+cl.core.cy+'" r="3.8" fill="var(--pp-card)" stroke-width="1.75"/>'+
        '<circle cx="'+hubEdgeX+'" cy="'+hubTargetY+'" r="3.4" fill="'+color+'" stroke="var(--pp-card)" stroke-width="1.5"/></g>'
    }).join('')

    const cardHtml = cards.map(c => {
      if (c.kind === 'add-core') {
        const branchColor = c.wing === 'society' ? '#d97706' : '#2563eb'
        const labelText = c.wing === 'society' ? '＋ 添加社会/育人一级问题' : '＋ 添加产业/技术一级问题'
        return '<button type="button" data-pp="add-core" data-default-dim="'+esc(c.defaultDim)+'" class="pp-card pp-ghost pp-wing-add" '+
          'style="--branch:'+branchColor+';left:'+(c.x-x0)+'px;top:'+(c.y-y0)+'px;width:'+c.w+'px;height:'+c.h+'px">'+labelText+'</button>'
      }
      const coreItem = items[c.i]
      const m = coreItem ? meta(coreItem.dimension) : meta('其他')
      const dimAttr = coreItem ? ' data-dim="'+esc(coreItem.dimension)+'"' : ''
      const style = 'style="--branch:'+m.color+';left:'+(c.x-x0)+'px;top:'+(c.y-y0)+'px;width:'+c.w+'px;height:'+c.h+'px"'
      const attrs = 'type="button" data-pp="'+c.kind+'" data-i="'+c.i+'"'+(c.kind==='point' || c.kind==='add-point'?' data-path="'+c.j+'"':'')+dimAttr+' '+style
      if (c.kind === 'add-point') return '<button '+attrs+' class="pp-card pp-ghost">＋ 添加二级问题</button>'
      const name = esc(c.node.name)
      const aria = ' title="'+name+'" aria-label="'+(c.kind==='core'?'一级':'二级')+'问题，'+name+'"'
      if (c.kind === 'point') {
        return '<button '+attrs+aria+' class="pp-card pp-point pp-wing-point'+(c.wing==='society'?' pp-point-right':'')+'">'+
          '<b>'+(c.i+1)+'.'+(c.j+1)+'</b><span>'+name+'</span></button>'
      }
      const extra = c.rich
        ? '<span class="pp-card-desc">'+esc(c.node.description || '围绕真实场景凝练关键问题。')+'</span>'+
          (c.rich==='full' && c.node.answer ? '<span class="pp-card-reply"><em>教学回应</em><i>'+esc(c.node.answer)+'</i></span>' : '')
        : ''
      return '<button '+attrs+aria+' class="pp-card pp-core pp-dim-'+m.key+(m.priority?' pp-core-priority':'')+(c.rich?' pp-core-rich':'')+'">'+
        '<span class="pp-card-top"><strong class="pp-tag'+(m.priority?' pp-tag-priority':'')+'">'+m.icon+'<em>'+esc(c.node.dimension)+'</em></strong>'+
        '<small>'+c.node.points.length+' 项拆解</small></span>'+
        '<span class="pp-card-main"><b>Q'+(c.i+1)+'</b><span>'+name+'</span></span>'+
        extra+'</button>'
    }).join('')

    const ringR = 136
    const gradInd = idPrefix + '-ind', gradSoc = idPrefix + '-soc'
    const centerRings = '<defs>'+
      '<linearGradient id="'+gradInd+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2447b8" stop-opacity=".15"/><stop offset=".5" stop-color="#2447b8" stop-opacity=".75"/><stop offset="1" stop-color="#0f766e" stop-opacity=".15"/></linearGradient>'+
      '<linearGradient id="'+gradSoc+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b45309" stop-opacity=".15"/><stop offset=".5" stop-color="#d97706" stop-opacity=".8"/><stop offset="1" stop-color="#b45309" stop-opacity=".15"/></linearGradient>'+
      '</defs>'+
      '<circle cx="0" cy="0" r="'+(ringR+10)+'" fill="none" stroke="var(--pp-line)" stroke-width="0.9" stroke-dasharray="2 6" opacity=".85"/>'+
      '<path d="M -22 '+(-ringR)+' A '+ringR+' '+ringR+' 0 0 0 -22 '+ringR+'" fill="none" stroke="url(#'+gradInd+')" stroke-width="1.8" stroke-linecap="round"/>'+
      '<path d="M 22 '+(-ringR)+' A '+ringR+' '+ringR+' 0 0 1 22 '+ringR+'" fill="none" stroke="url(#'+gradSoc+')" stroke-width="1.8" stroke-linecap="round"/>'

    const hubAttrs = edit ? ' title="点击编辑核心节点" aria-label="编辑核心节点，'+esc(hubTitle)+'"' : ''
    const hubHtml = '<button type="button" class="pp-wing-hub'+(edit?' pp-hub-editable':'')+'" data-pp="hub"'+hubAttrs+' style="left:'+(hub.x-x0)+'px;top:'+(hub.y-y0)+'px;width:'+hub.w+'px;height:'+hub.h+'px">'+
      '<span class="pp-whub-badge">'+esc(hubTitle)+'</span>'+
      '<b>'+esc(hubSubtitle)+'</b>'+
      '<em class="pp-whub-sub">产业生产力 × 社会公共价值</em>'+
      '<span class="pp-whub-divider" aria-hidden="true"></span>'+
      '<span class="pp-whub-pillars">'+
        '<i class="pp-pillar-ind"><strong>'+indCount+'</strong><small>产业生产力</small></i>'+
        '<i class="pp-pillar-soc"><strong>'+socCount+'</strong><small>社会公共价值</small></i>'+
      '</span>'+
      '<span class="pp-whub-foot">'+esc(hubSummary)+'</span>'+
      '</button>'

    return zonesHtml +
      '<svg class="pp-lines" aria-hidden="true" width="'+width+'" height="'+height+'" viewBox="'+[x0,y0,width,height].join(' ')+'">'+
      centerRings + paths + '</svg>' +
      cardHtml + hubHtml
  }

  root.ProfessionalProblemWings = {layout, markup, wingOf}
})(globalThis)
