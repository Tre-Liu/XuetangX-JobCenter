// Each side maintains its own occupied horizontal extent. Long branches can
// increase their slope length without colliding with the next branch's cards.
;(function (root) {
  const dimensionMeta = {
    产业发展: {
      key: 'industry',
      color: '#2447b8',
      priority: true,
      order: 1,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 13.5h12M3.5 13.5V6.5l3.5 2V6.5l3.5 2V3.5h2v10"/></svg>',
    },
    社会共性: {
      key: 'society',
      color: '#b45309',
      priority: true,
      order: 2,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="M2.8 8h10.4M8 2.5c1.6 1.5 2.4 3.4 2.4 5.5S9.6 12 8 13.5C6.4 12 5.6 10.1 5.6 8S6.4 4 8 2.5Z"/></svg>',
    },
    岗位动态: {
      key: 'role',
      color: '#0f766e',
      priority: false,
      order: 3,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="5.5" r="2.2"/><path d="M2.2 13a3.8 3.8 0 0 1 7.6 0"/><circle cx="11.3" cy="6.2" r="1.7"/><path d="M10.8 13h3a2.6 2.6 0 0 0-2.5-2.6"/></svg>',
    },
    技术演进: {
      key: 'tech',
      color: '#5b46b8',
      priority: false,
      order: 4,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9h2.4l1.6-4.2 2.4 6.4 1.8-3.7 1.3 1.5H14"/></svg>',
    },
    人才培养: {
      key: 'talent',
      color: '#3730a3',
      priority: false,
      order: 5,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.8 6.3 8 3.2l6.2 3.1L8 9.4 1.8 6.3Z"/><path d="M4.2 7.8v3.1c0 1 1.7 1.9 3.8 1.9s3.8-.9 3.8-1.9V7.8"/></svg>',
    },
    政策标准: {
      key: 'policy',
      color: '#be185d',
      priority: false,
      order: 6,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2h5.5L12 4.5V14H4V2Z"/><path d="M9.5 2v2.5H12M6 7.5h4M6 10h4"/></svg>',
    },
    其他: {
      key: 'other',
      color: '#475569',
      priority: false,
      order: 7,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.2 9.7 6.3l4.1 1.7-4.1 1.7L8 13.8 6.3 9.7 2.2 8l4.1-1.7L8 2.2Z"/></svg>',
    },
  }
  const meta = dimension => dimensionMeta[dimension] || dimensionMeta.其他
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char])
  const levels = ['一级','二级','三级','四级','五级']
  const pathKey = (i,path) => i+'/'+path.join('.')
  // Level-2 rows sit on the bone. Expanded descendants (levels 3–5) stack below
  // their parent as an indented block sharing the parent's left edge.
  function layout(items,edit,expanded=new Set()) {
    const bones = [], cards = [], toggles = [], sideRight = {[-1]:-Infinity,[1]:-Infinity}
    const width1 = 248, height1 = 104, width2 = 216, indent = 16, charW = 13, cot = Math.tan(28*Math.PI/180)
    const hubW = 258, hubH = 140, maxDepth = root.ProfessionalProblemModel?.maxDepth || 5
    let prevRoot = -Infinity
    const branches = [...items]
    if (edit && branches.length<(root.ProfessionalProblemModel?.limit || 8)) branches.push(null)
    const row = (i,node,path,add) => {
      const depth = path.length+1, w = width2-indent*(depth-2)
      const units = [...(node?.name || '')].reduce((n,char)=>n+(/[^\x00-\x7f]/.test(char)?1:.58),0)
      const kids = node?.points?.length || 0
      const cap = Math.floor((w-64-(kids?22:0)-(depth-2)*10)/charW)
      const open = Boolean(kids && expanded.has(pathKey(i,path)))
      const h = add || units<=cap ? 40 : depth>2 && units>cap*2 ? 72 : 56
      return {kind:add?'add-point':'point',i,node,path,depth,w,h,kids,open}
    }
    const descendants = (i,node,path) => {
      if (!expanded.has(pathKey(i,path)) || path.length+1>=maxDepth) return []
      const out = []
      ;(node.points || []).forEach((child,k) => {
        const p = [...path,k]
        out.push(row(i,child,p), ...descendants(i,child,p))
      })
      if (edit) out.push(row(i,null,[...path,(node.points || []).length],true))
      return out
    }
    branches.forEach((item,index) => {
      const sign = index%2 ? 1 : -1
      // First-level problems start collapsed; edit mode always shows level 2.
      const coreOpen = Boolean(item && (edit || expanded.has(pathKey(index,[]))))
      const groups = coreOpen ? item.points.map((node,j)=>[row(index,node,[j]),...descendants(index,node,[j])]) : []
      if (item && edit) groups.push([row(index,null,[item.points.length],true)])
      // Walk outward from the spine; the visual top-to-bottom order inside a
      // group (parent first) is preserved on both sides of the spine.
      const rows = []
      let dist = 34
      groups.reverse().forEach(group => {
        const seq = sign<0 ? [...group].reverse() : group
        seq.forEach((r,n) => {
          if (n) dist -= 4
          r.distance = dist+r.h/2; r.rx = -r.distance*cot
          dist += r.h+11
        })
        const blockRight = Math.min(...group.map(r=>-(r.distance+r.h/2)*cot))-14
        for (const r of group) r.relX = blockRight-width2+indent*(r.depth-2)
        rows.push(...group)
      })
      const edge = coreOpen ? Math.max(60,dist+6) : 54, end = -edge*cot
      const left = Math.min(end-width1/2,...rows.map(r=>r.relX-12))
      const right = Math.max(10,end+width1/2)
      const pos = Math.max(prevRoot+150,sideRight[sign]+26-left)
      const x = Number.isFinite(pos) ? pos : 0
      prevRoot = x; sideRight[sign] = x+right
      const branch = {i:index,ghost:!item,dimension:item?.dimension || '',x,ex:x+end,ey:sign*edge,rows:[],links:[],open:coreOpen}
      if (item?.points.length && !edit) toggles.push({i:index,path:[],open:coreOpen,kids:item.points.length,core:true,x:x+end-11,y:sign*edge-11})
      const placed = new Map()
      for (const r of rows) {
        const bx = x+r.rx, by = sign*r.distance
        const card = {...r,x:x+r.relX,y:by-r.h/2,bx,by}
        cards.push(card); placed.set(r.path.join('.'),card)
        if (r.depth===2) branch.rows.push(card)
        if (r.kids && !r.kind.startsWith('add')) toggles.push({i:index,path:r.path,open:r.open,kids:r.kids,x:card.x-9,y:card.y+r.h/2-9})
      }
      for (const card of placed.values()) {
        if (card.depth<3) continue
        const parent = placed.get(card.path.slice(0,-1).join('.'))
        if (parent) branch.links.push({x:parent.x+9,y1:parent.y+parent.h,y2:card.y+card.h/2,x2:card.x})
      }
      cards.push({kind:item?'core':'add-core',i:index,node:item,open:coreOpen,x:x+end-width1/2,y:branch.ey-(sign<0?height1:0),w:width1,h:height1})
      bones.push(branch)
    })
    const hx = Math.max((bones.at(-1)?.x || 0)+78,...cards.filter(c=>c.y<hubH/2+10 && c.y+c.h>-hubH/2-10).map(c=>c.x+c.w+30))
    const minCardX = Math.min(0,...cards.map(c=>c.x))
    const x0 = minCardX-132, y0 = Math.min(-hubH/2,...cards.map(c=>c.y))-26
    const width = hx+hubW+28-x0, height = Math.max(hubH/2,...cards.map(c=>c.y+c.h))+26-y0
    return {bones,cards,toggles,x0,y0,hx,hubW,hubH,width,height}
  }
  function markup(l,items,major,spineId) {
    const {bones,cards,x0,y0,width,height,hx,hubH} = l
    const count = items.reduce((n,item)=>n+item.points.length,0)
    const realWorldCount = items.filter(item=>['产业发展','社会共性'].includes(item.dimension)).length
    const lines = bones.map(b=>{
      const m = b.ghost ? null : meta(b.dimension)
      const color = b.ghost ? 'var(--pp-muted)' : m.color
      const priority = m?.priority ? ' data-priority="true"' : ''
      const dimAttr = b.dimension ? ' data-dim="'+escape(b.dimension)+'"' : ''
      const strokeW = m?.priority ? 2.4 : 1.9
      const halo = m?.priority ? '<circle cx="'+b.x+'" cy="0" r="10.5" fill="'+color+'" fill-opacity=".12" stroke="none"/>' : ''
      return '<g data-branch="'+b.i+'"'+dimAttr+priority+' stroke="'+color+'" style="--o:'+b.i+'">'+
        '<path class="pp-bone" pathLength="1" d="M'+b.x+' 0 L'+b.ex+' '+b.ey+'" fill="none" stroke-width="'+strokeW+'" stroke-opacity=".75" stroke-linecap="round" '+(b.ghost?'stroke-dasharray="5 5"':'')+'/>'+
        b.rows.map(r=>'<path d="M'+r.bx+' '+r.by+' H'+(r.x+r.w)+'" stroke-width="1.2" stroke-opacity=".44"/><circle cx="'+r.bx+'" cy="'+r.by+'" r="2.3" fill="'+color+'" fill-opacity=".82" stroke="none"/>').join('')+
        b.links.map(k=>'<path d="M'+k.x+' '+k.y1+' V'+k.y2+' H'+k.x2+'" fill="none" stroke-width="1.1" stroke-opacity=".38" stroke-linejoin="round"/>').join('')+
        halo+'<circle cx="'+b.x+'" cy="0" r="6" fill="var(--pp-card)" stroke-width="2.2"/>'+
        '<circle cx="'+b.x+'" cy="0" r="2.3" fill="'+color+'" stroke="none"/></g>'
    }).join('')
    const cardHtml = cards.map(c=>{
      const coreItem = items[c.i]
      const m = coreItem ? meta(coreItem.dimension) : meta('其他')
      const dimAttr = coreItem ? ' data-dim="'+escape(coreItem.dimension)+'"' : ''
      const priorityAttr = m.priority ? ' data-priority="true"' : ''
      const style = 'style="--o:'+c.i+';--branch:'+m.color+';left:'+(c.x-x0)+'px;top:'+(c.y-y0)+'px;width:'+c.w+'px;height:'+c.h+'px"'
      const isPoint = c.kind==='point' || c.kind==='add-point'
      const attributes = ' type="button" data-pp="'+c.kind+'" data-i="'+c.i+'"'+(isPoint?' data-path="'+c.path.join('.')+'" data-depth="'+c.depth+'"':'')+dimAttr+priorityAttr+' '+style
      if (c.kind.startsWith('add')) return '<button '+attributes+' class="pp-card pp-ghost">＋ 添加'+(c.kind==='add-core'?'一级':levels[c.depth-1])+'问题</button>'
      const name = escape(c.node.name)
      const level = c.kind==='core' ? '一级' : levels[c.depth-1]
      const label = ' title="'+name+'" aria-label="'+level+'问题，'+name+(c.kids?'，含 '+c.kids+' 项下级问题，'+(c.open?'已展开':'已收起'):'')+'"'+(c.kids?' aria-expanded="'+c.open+'"':'')
      if (c.kind==='point') return '<button '+attributes+label+' class="pp-card pp-point'+(c.depth>2?' pp-point-sub':'')+'"><b>'+(c.i+1)+'.'+c.path.map(n=>n+1).join('.')+'</b><span>'+name+'</span>'+
        (c.kids?'<i class="pp-kids" aria-hidden="true">'+c.kids+'</i>':'')+'</button>'
      const coreLabel = c.node.points.length ? ' aria-expanded="'+Boolean(c.open)+'"' : ''
      return '<button '+attributes+label+coreLabel+' class="pp-card pp-core pp-dim-'+m.key+(m.priority?' pp-core-priority':'')+'">'+
        '<span class="pp-card-top"><strong class="pp-tag'+(m.priority?' pp-tag-priority':'')+'">'+m.icon+'<em>'+escape(c.node.dimension)+'</em></strong>'+
        '<small>'+c.node.points.length+' 项拆解</small></span>'+
        '<span class="pp-card-main"><b>Q'+(c.i+1)+'</b><span>'+name+'</span></span></button>'
    }).join('')+(l.toggles || []).map(t=>{
      const m = meta(items[t.i]?.dimension)
      const text = (t.open?'收起':'展开')+(t.core?'二级':'下级')+'问题'
      return '<button type="button" class="pp-toggle'+(t.core?' pp-toggle-core':'')+'" data-pp="toggle" data-i="'+t.i+'" data-path="'+t.path.join('.')+'" data-dim="'+escape(items[t.i]?.dimension || '')+'"'+
        ' aria-expanded="'+t.open+'" aria-label="'+text+'" title="'+text+'"'+
        ' style="--o:'+t.i+';--branch:'+m.color+';left:'+(t.x-x0)+'px;top:'+(t.y-y0)+'px">'+(t.open?'−':'＋')+'</button>'
    }).join('')
    const originX = x0+16, start = originX+104, end = hx+8
    const chevrons = []
    for (let cx = start+48; cx < end-32; cx += 112) {
      chevrons.push('<path d="M'+(cx-3.5)+' -2.6 L'+(cx+1.5)+' 0 L'+(cx-3.5)+' 2.6" fill="none" stroke="var(--pp-spine-chevron)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>')
    }
    const hubMeta = realWorldCount
      ? '<span>含产业与社会议题 '+realWorldCount+' 项 · '+count+' 项拆解</span>'
      : '<span>'+items.length+' 个一级问题 · '+count+' 个二级问题</span>'
    return '<svg class="pp-lines" aria-hidden="true" width="'+width+'" height="'+height+'" viewBox="'+[x0,y0,width,height].join(' ')+'"><defs>'+
      '<linearGradient id="'+spineId+'" gradientUnits="userSpaceOnUse" x1="'+start+'" x2="'+end+'" y1="0" y2="0">'+
      '<stop offset="0" stop-color="var(--pp-spine-start)"/><stop offset=".55" stop-color="var(--pp-spine)"/><stop offset="1" stop-color="var(--pp-spine-end)"/></linearGradient></defs>'+
      '<path class="pp-spine" pathLength="1" d="M'+start+' 0 H'+end+'" stroke="var(--pp-spine-glow)" stroke-width="15" stroke-linecap="round"/>'+
      '<path class="pp-spine" pathLength="1" d="M'+start+' 0 H'+end+'" stroke="url(#'+spineId+')" stroke-width="6" stroke-linecap="round"/>'+
      '<g class="pp-spine-marks">'+chevrons.join('')+'</g>'+
      lines+'</svg>'+
      '<div class="pp-origin" aria-hidden="true" style="left:'+(originX-x0)+'px;top:'+(-22-y0)+'px">'+
      '<span class="pp-origin-dot"></span><span><b>现实需求</b><small>产业 · 社会</small></span></div>'+
      cardHtml+
      '<button type="button" class="pp-hub" data-pp="hub" style="left:'+(hx-x0)+'px;top:'+(-hubH/2-y0)+'px">'+
      '<small class="pp-hub-major">'+escape(major.replace(/专业$/,'')+'专业')+'</small>'+
      '<b>要解决的关键问题</b>'+
      '<em class="pp-hub-mission">面向产业发展与社会需求</em>'+
      hubMeta+'</button>'
  }
  root.ProfessionalProblemFishbone = {layout,markup,escape,meta,levels,pathKey}
})(globalThis)
