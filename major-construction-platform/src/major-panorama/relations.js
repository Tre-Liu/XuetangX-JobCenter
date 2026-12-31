// Shared Canvas 8-layer panorama view for the Vue, static, and results-portal entries.
;(function register(root) {
  'use strict'

  const LAYERS = [
    { name: '产业链', short: '产业链', unit: '条' },
    { name: '产业环节', short: '环节', unit: '个' },
    { name: '岗位', short: '岗位', unit: '个' },
    { name: '培养目标', short: '目标', unit: '个' },
    { name: '毕业要求', short: '要求', unit: '项' },
    { name: '课程体系', short: '课程', unit: '门', item: '课程' },
    { name: '课程目标', short: '课程目标', unit: '个' },
    { name: '知识点', short: '知识点', unit: '个' },
  ]

  const PARTS = [
    { key: 'industry', name: '产业图谱', short: '产业', cols: [0, 1, 2], ph: '产业、岗位' },
    { key: 'major', name: '专业图谱', short: '专业', cols: [3, 4, 5], ph: '目标、要求' },
    { key: 'course', name: '课程图谱', short: '课程', cols: [5, 6, 7], ph: '课程、知识点' },
  ]

  const ZONES = [
    { name: '产业需求', a: 0, b: 2 },
    { name: '人才培养', a: 3, b: 4 },
    { name: '教学实施', a: 5, b: 7 },
  ]

  // 青 -> 蓝 -> 紫，与平台蓝紫视觉体系衔接
  const LC = ['#0f9e96', '#1592b6', '#2183d6', '#3d6bf3', '#5163f1', '#6a5ef2', '#7c5cf3', '#8d5aef']
  const HEAD = 64
  const PADX = 14
  const PADY = 14
  const LH = 16
  const CELL = 96
  // 紧凑均衡的 8 列基础宽度与间距（总 minW ≈ 1168px，使常见桌面视口 k0 接近 1.0）
  const COLW = [104, 116, 144, 130, 130, 130, 96, 168]
  const GAPS = [26, 26, 26, 26, 32, 6, 10]
  const WGT = [1.0, 1.12, 1.5, 1.22, 1.22, 1.2, 0.88, 2.35]
  const FONT = '-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Noto Sans SC","Microsoft YaHei",sans-serif'

  const THS = {
    light: {
      dk: false,
      base: [255, 255, 255],
      ink0: [20, 28, 51],
      bg: '#f6f8fe',
      card: '#fff',
      ink: '#1d2540',
      ink1: '#141c33',
      ink2: '#2b3550',
      ink3: '#4a5573',
      mute: '#6c7794',
      lane: '#fff',
      laneSh: 'rgba(40,70,150,.07)',
      laneLine: '#e5ebf7',
      laneDash: '#e6eaf5',
      link: 'rgba(105,125,185,.17)',
      linkDim: 'rgba(120,138,190,.07)',
      kpDim: '#e1e5f0',
      kpA: '#c8bdf0',
      kpB: '#b9c8ec',
      head: '#fff',
      headLine: '#e6ecf7',
    },
    dark: {
      dk: true,
      base: [13, 23, 41],
      ink0: [236, 241, 255],
      bg: '#040a15',
      card: '#0d1729',
      ink: '#e8edf9',
      ink1: '#f4f7ff',
      ink2: '#c3cce2',
      ink3: '#98a3bf',
      mute: '#6c7895',
      lane: '#08101f',
      laneSh: 'rgba(0,0,0,0)',
      laneLine: 'rgba(130,155,230,.11)',
      laneDash: 'rgba(130,155,230,.1)',
      link: 'rgba(130,155,230,.15)',
      linkDim: 'rgba(130,155,230,.05)',
      kpDim: '#18213a',
      kpA: '#4f4799',
      kpB: '#33508f',
      head: '#070e1c',
      headLine: 'rgba(130,155,230,.12)',
      chainFill: ['#0e524a', '#093634'],
      chainFillHi: ['#126b61', '#0c4946'],
      chainFillSel: ['#158075', '#0e5a56'],
      chainStroke: 'rgba(45, 212, 191, .44)',
      chainStrokeHi: 'rgba(52, 224, 202, .78)',
      chainStrokeSel: 'rgba(52, 224, 202, .62)',
      chainText: '#d7faf4',
      chainTextHi: '#f0fffe',
      chainTextSel: '#ffffff',
    },
  }

  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const lerp = (a, b, t) => a + (b - a) * t
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
  const rgbOf = hex => {
    const n = parseInt(hex.slice(1), 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const hexA = (hex, a) => `rgba(${rgbOf(hex).join(',')},${a})`
  const blend = (hex, to, t) => 'rgb(' + rgbOf(hex).map((x, i) => Math.round(x + (to[i] - x) * t)).join(',') + ')'

  function extractCodeKey(rawId) {
    const s = String(rawId || '')
    const m = s.match(/^(?:crs-|obj-|course:|course-goal:|kp:|point:)([A-Za-z0-9]+)/)
    return m ? m[1] : ''
  }

  function inferModuleLabel(node) {
    const explicit = String(node.module || '').trim()
    if (explicit) return explicit
    const firstPart = String(node.detail || '').split('·')[0].trim()
    if (firstPart && firstPart.length <= 10 && !/来源|学分|学时|编号/.test(firstPart)) {
      return firstPart
    }
    const text = `${node.detail || ''} ${node.label || ''}`
    if (/实训|实习|毕业设计|课程设计|实践/.test(text)) return '实践教学'
    if (/通识|素养|思政|体育|外语/.test(text)) return '通识与素养课'
    if (/学科基础|专业基础|基础课/.test(text)) return '学科基础课'
    if (/方向|选修|拓展/.test(text)) return '专业方向课'
    return '专业核心课'
  }

  function shortModuleLabel(label) {
    const s = String(label || '').trim()
    if (s.length <= 4) return s
    return s.replace(/与素养课$|教学$|课程$|课$/, '').slice(0, 4)
  }

  function extractBadge(node, fallbackIndex) {
    if (node.num !== undefined && node.num !== null && node.num !== '') return String(node.num)
    const lbl = String(node.label || '')
    const m1 = lbl.match(/^(?:目标|R)(\d+)\s*/)
    if (m1) return m1[1]
    const m2 = lbl.match(/^(\d+(?:\.\d+)?)\s+/)
    if (m2) return m2[1]
    return String(fallbackIndex + 1)
  }

  function cleanDisplayName(node) {
    const lbl = String(node.label || '').trim()
    if (node.layer === 3) return lbl.replace(/^目标\d+\s+/, '') || lbl
    if (node.layer === 4) return lbl.replace(/^(?:R\d+|\d+\.\d+)\s+/, '') || lbl
    return lbl
  }

  function objDisplayName(n) {
    if (!n || n.layer !== 6) return n?.name || ''
    const nm = String(n.name || '').trim()
    if (nm && !/^课程目标\d+$/.test(nm)) return nm
    return `目标${n.idx + 1}`
  }

  function objFullName(n) {
    if (!n || n.layer !== 6) return n?.name || ''
    const nm = String(n.name || '').trim()
    const label = nm && !/^课程目标\d+$/.test(nm) ? nm : `课程目标${n.idx + 1}`
    return n.course ? `${n.course.name} · ${label}` : label
  }

  const edgeKey = (from, to) => JSON.stringify([String(from), String(to)])

  function cloneGraphData(nodes, edges) {
    return {
      nodes: (nodes || []).map(n => ({ ...n })),
      edges: (edges || []).map(e => ({ from: String(e.from), to: String(e.to) })),
    }
  }

  let customNodeSeq = 0
  function nextCustomId(existingIds, layer) {
    const stamp = Date.now().toString(36)
    let id = ''
    do {
      customNodeSeq += 1
      id = `custom-l${layer}-${stamp}-${customNodeSeq}`
    } while (existingIds.has(id))
    return id
  }

  function nextGoalNumber(nodes) {
    let maxNum = 0
    for (const n of nodes) {
      if (n.layer !== 3) continue
      const candidate = Number(n.num)
      if (Number.isFinite(candidate) && candidate > maxNum) {
        maxNum = candidate
        continue
      }
      const m = String(n.code || n.label || '').match(/(\d+)/)
      if (m && Number(m[1]) > maxNum) maxNum = Number(m[1])
    }
    return maxNum + 1
  }

  function nextReqCode(nodes) {
    const reqs = nodes.filter(n => n.layer === 4)
    let dotMajor = -1
    let dotMinor = -1
    let rMax = -1
    let plainMax = 0
    for (const n of reqs) {
      const token = String(n.code || n.num || n.label || '').trim()
      const md = token.match(/^(\d+)\.(\d+)/)
      if (md) {
        const maj = Number(md[1])
        const min = Number(md[2])
        if (maj > dotMajor || (maj === dotMajor && min > dotMinor)) {
          dotMajor = maj
          dotMinor = min
        }
        continue
      }
      const mr = token.match(/^R(\d+)/i)
      if (mr) {
        rMax = Math.max(rMax, Number(mr[1]))
        continue
      }
      const mn = token.match(/^(\d+)/)
      if (mn) plainMax = Math.max(plainMax, Number(mn[1]))
    }
    if (dotMajor >= 0) return `${dotMajor}.${dotMinor + 1}`
    if (rMax >= 0) return `R${rMax + 1}`
    return String(Math.max(plainMax, reqs.length) + 1)
  }

  function findCourseDescendantIds(nodes, edges, courseId) {
    const cid = String(courseId)
    const cCode = extractCodeKey(cid)
    const objIds = new Set()
    const kpIds = new Set()
    const directObjs = new Set()
    for (const e of edges) {
      if (String(e.from) === cid) directObjs.add(String(e.to))
    }
    for (const n of nodes) {
      if (n.layer !== 6) continue
      const nid = String(n.id)
      const explicit = n.courseId ? String(n.courseId) : ''
      if (explicit === cid || (!explicit && cCode && extractCodeKey(nid) === cCode) || (!explicit && directObjs.has(nid))) {
        objIds.add(nid)
      }
    }
    const directKps = new Set()
    for (const e of edges) {
      if (objIds.has(String(e.from))) directKps.add(String(e.to))
    }
    for (const n of nodes) {
      if (n.layer !== 7) continue
      const nid = String(n.id)
      const explicitCourse = n.courseId ? String(n.courseId) : ''
      const explicitObj = n.primaryObjectiveId ? String(n.primaryObjectiveId) : (n.objectiveId ? String(n.objectiveId) : '')
      if (
        explicitCourse === cid ||
        (explicitObj && objIds.has(explicitObj)) ||
        (!explicitCourse && !explicitObj && cCode && extractCodeKey(nid) === cCode) ||
        (!explicitCourse && !explicitObj && directKps.has(nid))
      ) {
        kpIds.add(nid)
      }
    }
    return { objIds, kpIds }
  }

  function getDeleteImpact(data, nodeId) {
    const nodes = data?.nodes || []
    const edges = data?.edges || []
    const tid = String(nodeId)
    const target = nodes.find(n => String(n.id) === tid) || null
    const cascadeIds = new Set()
    let childJobs = 0
    let childObjs = 0
    let childKps = 0
    let reassignedKpCount = 0
    if (target) {
      cascadeIds.add(tid)
      if (target.layer === 2 && target.isGroup) {
        const edgeChildren = new Set(edges.filter(e => String(e.from) === tid).map(e => String(e.to)))
        for (const n of nodes) {
          if (n.layer === 2 && !n.isGroup && (String(n.groupId || '') === tid || edgeChildren.has(String(n.id)))) {
            cascadeIds.add(String(n.id))
            childJobs += 1
          }
        }
      } else if (target.layer === 5) {
        const desc = findCourseDescendantIds(nodes, edges, tid)
        desc.objIds.forEach(id => cascadeIds.add(id))
        desc.kpIds.forEach(id => cascadeIds.add(id))
        childObjs = desc.objIds.size
        childKps = desc.kpIds.size
      } else if (target.layer === 6) {
        for (const n of nodes) {
          if (n.layer === 7 && String(n.primaryObjectiveId || n.objectiveId || '') === tid) {
            reassignedKpCount += 1
          }
        }
      }
    }
    let edgeCount = 0
    for (const e of edges) {
      if (cascadeIds.has(String(e.from)) || cascadeIds.has(String(e.to))) edgeCount += 1
    }
    let summary = ''
    if (target?.layer === 2 && target.isGroup && childJobs > 0) {
      summary = `将同时删除该岗位群下的 ${childJobs} 个岗位及 ${edgeCount} 条关联关系`
    } else if (target?.layer === 5 && (childObjs > 0 || childKps > 0)) {
      summary = `将同时删除该课程下的 ${childObjs} 项课程目标、${childKps} 个知识点及 ${edgeCount} 条关联关系`
    } else if (target?.layer === 6 && reassignedKpCount > 0) {
      summary = `删除后将移除 ${edgeCount} 条关系，并将 ${reassignedKpCount} 个知识点的主目标重新分配`
    } else {
      summary = edgeCount > 0 ? `删除后将同步移除与该节点相连的 ${edgeCount} 条关系` : '该节点当前无关联关系，删除后可随时撤销'
    }
    return {
      target,
      cascadeIds: [...cascadeIds],
      childJobs,
      childObjs,
      childKps,
      reassignedKpCount,
      edgeCount,
      summary,
    }
  }

  function addUniqueEdge(edgeMap, validIds, from, to) {
    const f = String(from ?? '')
    const t = String(to ?? '')
    if (!f || !t || f === t) return
    if (!validIds.has(f) || !validIds.has(t)) return
    edgeMap.set(edgeKey(f, t), { from: f, to: t })
  }

  function addNode(data, payload = {}) {
    const { nodes, edges } = cloneGraphData(data?.nodes, data?.edges)
    const label = String(payload.label || '').trim()
    if (!label) throw new Error('请输入节点名称')
    const layer = Number(payload.layer)
    if (!Number.isInteger(layer) || layer < 0 || layer >= LAYERS.length) {
      throw new Error('请选择有效的节点层级')
    }
    const isGroup = layer === 2 && Boolean(payload.isGroup)
    const detail = String(payload.detail || '').trim()
    const hasExplicitGroups = nodes.some(n => n.layer === 2 && n.isGroup)
    const byId = new Map(nodes.map(n => [String(n.id), n]))
    const upstreamIds = [...new Set((payload.upstreamIds || []).map(String))]
    const downstreamIds = [...new Set((payload.downstreamIds || []).map(String))]

    if (layer === 2 && !isGroup && hasExplicitGroups) {
      const gid = String(payload.groupId || '')
      const grp = byId.get(gid)
      if (!grp || grp.layer !== 2 || !grp.isGroup) throw new Error('请选择所属岗位群')
    }
    if (layer === 6 || layer === 7) {
      const cid = String(payload.courseId || '')
      const course = byId.get(cid)
      if (!course || course.layer !== 5) throw new Error('请选择所属课程')
    }

    const id = nextCustomId(new Set(byId.keys()), layer)
    const node = { id, layer, label, detail }

    if (layer === 2 && isGroup) {
      node.isGroup = true
    } else if (layer === 2 && hasExplicitGroups) {
      node.groupId = String(payload.groupId)
    } else if (layer === 3) {
      const rawNum = payload.num !== undefined && payload.num !== '' ? Number(payload.num) : nextGoalNumber(nodes)
      const num = Number.isFinite(rawNum) && rawNum > 0 ? Math.round(rawNum) : nextGoalNumber(nodes)
      node.num = num
      node.code = String(payload.code || `目标${num}`).trim()
    } else if (layer === 4) {
      const code = String(payload.code || nextReqCode(nodes)).trim()
      node.code = code
      node.num = code
    } else if (layer === 5) {
      node.module = String(payload.module || '专业核心课').trim() || '专业核心课'
      if (payload.semester) node.semester = String(payload.semester).trim()
    } else if (layer === 6) {
      const cid = String(payload.courseId)
      const desc = findCourseDescendantIds(nodes, edges, cid)
      node.courseId = cid
      node.objectiveIndex = desc.objIds.size
    } else if (layer === 7) {
      const cid = String(payload.courseId)
      const desc = findCourseDescendantIds(nodes, edges, cid)
      const courseObjs = nodes.filter(n => n.layer === 6 && desc.objIds.has(String(n.id)))
      const validObjIds = new Set(courseObjs.map(n => String(n.id)))
      let primaryObjId = String(payload.primaryObjectiveId || '')
      if (!validObjIds.has(primaryObjId)) {
        primaryObjId = upstreamIds.find(uid => validObjIds.has(uid)) || (courseObjs[0] ? String(courseObjs[0].id) : '')
      }
      node.courseId = cid
      if (primaryObjId) node.primaryObjectiveId = primaryObjId
      const pObj = primaryObjId ? byId.get(primaryObjId) : null
      node.unitIndex = Number.isInteger(payload.unitIndex)
        ? payload.unitIndex
        : (pObj && Number.isInteger(pObj.objectiveIndex) ? pObj.objectiveIndex : 0)
    }

    nodes.push(node)
    byId.set(id, node)
    const validIds = new Set(byId.keys())
    const edgeMap = new Map(edges.map(e => [edgeKey(e.from, e.to), e]))

    if (layer === 0) {
      downstreamIds.forEach(did => { if (byId.get(did)?.layer === 1) addUniqueEdge(edgeMap, validIds, id, did) })
    } else if (layer === 1) {
      upstreamIds.forEach(uid => { if (byId.get(uid)?.layer === 0) addUniqueEdge(edgeMap, validIds, uid, id) })
      downstreamIds.forEach(did => {
        const d = byId.get(did)
        if (d?.layer === 2 && (hasExplicitGroups ? Boolean(d.isGroup) : !d.isGroup)) {
          addUniqueEdge(edgeMap, validIds, id, did)
        }
      })
    } else if (layer === 2 && isGroup) {
      upstreamIds.forEach(uid => { if (byId.get(uid)?.layer === 1) addUniqueEdge(edgeMap, validIds, uid, id) })
    } else if (layer === 2) {
      if (hasExplicitGroups) {
        addUniqueEdge(edgeMap, validIds, node.groupId, id)
      } else {
        upstreamIds.forEach(uid => { if (byId.get(uid)?.layer === 1) addUniqueEdge(edgeMap, validIds, uid, id) })
      }
      downstreamIds.forEach(did => {
        const d = byId.get(did)
        if (d?.layer === 3 || d?.layer === 5) addUniqueEdge(edgeMap, validIds, id, did)
      })
    } else if (layer === 3) {
      upstreamIds.forEach(uid => {
        const u = byId.get(uid)
        if (u?.layer === 2 && !u.isGroup) addUniqueEdge(edgeMap, validIds, uid, id)
      })
      downstreamIds.forEach(did => { if (byId.get(did)?.layer === 4) addUniqueEdge(edgeMap, validIds, id, did) })
    } else if (layer === 4) {
      upstreamIds.forEach(uid => { if (byId.get(uid)?.layer === 3) addUniqueEdge(edgeMap, validIds, uid, id) })
      downstreamIds.forEach(did => {
        const d = byId.get(did)
        if (d?.layer === 6 || d?.layer === 5) addUniqueEdge(edgeMap, validIds, id, did)
      })
    } else if (layer === 5) {
      upstreamIds.forEach(uid => {
        const u = byId.get(uid)
        if (u?.layer === 4 || (u?.layer === 2 && !u.isGroup)) addUniqueEdge(edgeMap, validIds, uid, id)
      })
    } else if (layer === 6) {
      const cid = String(node.courseId)
      addUniqueEdge(edgeMap, validIds, cid, id)
      upstreamIds.forEach(uid => { if (byId.get(uid)?.layer === 4) addUniqueEdge(edgeMap, validIds, uid, id) })
      const desc = findCourseDescendantIds(nodes, edges, cid)
      downstreamIds.forEach(did => {
        if (byId.get(did)?.layer === 7 && desc.kpIds.has(did)) addUniqueEdge(edgeMap, validIds, id, did)
      })
    } else if (layer === 7) {
      const cid = String(node.courseId)
      const desc = findCourseDescendantIds(nodes, edges, cid)
      const targetObjs = new Set(upstreamIds.filter(uid => byId.get(uid)?.layer === 6 && desc.objIds.has(uid)))
      if (node.primaryObjectiveId) targetObjs.add(String(node.primaryObjectiveId))
      targetObjs.forEach(oid => addUniqueEdge(edgeMap, validIds, oid, id))
    }

    return { nodes, edges: [...edgeMap.values()], node }
  }

  function updateNode(data, nodeId, payload = {}) {
    const { nodes, edges } = cloneGraphData(data?.nodes, data?.edges)
    const tid = String(nodeId)
    const node = nodes.find(n => String(n.id) === tid)
    if (!node) throw new Error('未找到要编辑的节点')
    const label = String(payload.label ?? node.label ?? '').trim()
    if (!label) throw new Error('请输入节点名称')
    const byId = new Map(nodes.map(n => [String(n.id), n]))
    const hasExplicitGroups = nodes.some(n => n.layer === 2 && n.isGroup)
    const layer = node.layer
    const isGroup = layer === 2 && Boolean(node.isGroup)

    node.label = label
    if (payload.detail !== undefined) node.detail = String(payload.detail || '').trim()

    if (layer === 2 && !isGroup && hasExplicitGroups && payload.groupId !== undefined) {
      const gid = String(payload.groupId || '')
      const grp = byId.get(gid)
      if (!grp || grp.layer !== 2 || !grp.isGroup) throw new Error('请选择有效的所属岗位群')
    }

    if (layer === 3) {
      if (payload.code !== undefined) node.code = String(payload.code).trim()
      if (payload.num !== undefined && payload.num !== '') {
        const n = Number(payload.num)
        if (Number.isFinite(n) && n > 0) node.num = Math.round(n)
      }
    } else if (layer === 4) {
      if (payload.code !== undefined) {
        const code = String(payload.code).trim()
        node.code = code
        node.num = code
      }
    } else if (layer === 5) {
      if (payload.module !== undefined) node.module = String(payload.module).trim() || '专业核心课'
      if (payload.semester !== undefined) node.semester = String(payload.semester).trim()
    } else if (layer === 7) {
      if (payload.primaryObjectiveId !== undefined) {
        const pId = String(payload.primaryObjectiveId || '')
        if (pId) {
          node.primaryObjectiveId = pId
          const pObj = byId.get(pId)
          if (pObj && Number.isInteger(pObj.objectiveIndex)) node.unitIndex = pObj.objectiveIndex
        } else {
          delete node.primaryObjectiveId
        }
      }
    }

    const replaceUp = Array.isArray(payload.upstreamIds)
    const replaceDown = Array.isArray(payload.downstreamIds)
    const upSet = new Set(replaceUp ? payload.upstreamIds.map(String) : [])
    const downSet = new Set(replaceDown ? payload.downstreamIds.map(String) : [])
    const validIds = new Set(byId.keys())

    let courseDesc = null
    if (layer === 6 || layer === 7) {
      let ownerCourseId = node.courseId ? String(node.courseId) : ''
      if (!ownerCourseId && layer === 6) {
        const inc = edges.find(e => String(e.to) === tid && byId.get(String(e.from))?.layer === 5)
        if (inc) ownerCourseId = String(inc.from)
      }
      if (!ownerCourseId && layer === 7 && node.primaryObjectiveId) {
        const pObj = byId.get(String(node.primaryObjectiveId))
        if (pObj?.courseId) ownerCourseId = String(pObj.courseId)
      }
      if (ownerCourseId) courseDesc = findCourseDescendantIds(nodes, edges, ownerCourseId)
    }

    let nextEdges = edges.filter(e => {
      const f = String(e.from)
      const t = String(e.to)
      const fn = byId.get(f)
      const tn = byId.get(t)
      if (!fn || !tn) return false
      if (layer === 0 && replaceDown && f === tid && tn.layer === 1) return false
      if (layer === 1) {
        if (replaceUp && t === tid && fn.layer === 0) return false
        if (replaceDown && f === tid && tn.layer === 2) return false
      }
      if (layer === 2 && isGroup && replaceUp && t === tid && fn.layer === 1) return false
      if (layer === 2 && !isGroup) {
        if (hasExplicitGroups && payload.groupId !== undefined && t === tid && fn.layer === 2 && fn.isGroup) return false
        if (!hasExplicitGroups && replaceUp && t === tid && fn.layer === 1) return false
        if (replaceDown && f === tid && (tn.layer === 3 || tn.layer === 5)) return false
      }
      if (layer === 3) {
        if (replaceUp && t === tid && fn.layer === 2 && !fn.isGroup) return false
        if (replaceDown && f === tid && tn.layer === 4) return false
      }
      if (layer === 4) {
        if (replaceUp && t === tid && fn.layer === 3) return false
        if (replaceDown && f === tid && (tn.layer === 6 || tn.layer === 5)) return false
      }
      if (layer === 5 && replaceUp && t === tid && (fn.layer === 4 || (fn.layer === 2 && !fn.isGroup))) return false
      if (layer === 6) {
        if (replaceUp && t === tid && fn.layer === 4) return false
        if (replaceDown && f === tid && tn.layer === 7) return false
      }
      if (layer === 7 && replaceUp && t === tid && fn.layer === 6) return false
      return true
    })

    const edgeMap = new Map(nextEdges.map(e => [edgeKey(e.from, e.to), e]))

    if (layer === 0 && replaceDown) {
      downSet.forEach(did => { if (byId.get(did)?.layer === 1) addUniqueEdge(edgeMap, validIds, tid, did) })
    } else if (layer === 1) {
      if (replaceUp) upSet.forEach(uid => { if (byId.get(uid)?.layer === 0) addUniqueEdge(edgeMap, validIds, uid, tid) })
      if (replaceDown) downSet.forEach(did => {
        const d = byId.get(did)
        if (d?.layer === 2 && (hasExplicitGroups ? Boolean(d.isGroup) : !d.isGroup)) {
          addUniqueEdge(edgeMap, validIds, tid, did)
        }
      })
    } else if (layer === 2 && isGroup && replaceUp) {
      upSet.forEach(uid => { if (byId.get(uid)?.layer === 1) addUniqueEdge(edgeMap, validIds, uid, tid) })
    } else if (layer === 2 && !isGroup) {
      if (hasExplicitGroups && payload.groupId !== undefined) {
        node.groupId = String(payload.groupId)
        addUniqueEdge(edgeMap, validIds, node.groupId, tid)
      } else if (!hasExplicitGroups && replaceUp) {
        upSet.forEach(uid => { if (byId.get(uid)?.layer === 1) addUniqueEdge(edgeMap, validIds, uid, tid) })
      }
      if (replaceDown) downSet.forEach(did => {
        const d = byId.get(did)
        if (d?.layer === 3 || d?.layer === 5) addUniqueEdge(edgeMap, validIds, tid, did)
      })
    } else if (layer === 3) {
      if (replaceUp) upSet.forEach(uid => {
        const u = byId.get(uid)
        if (u?.layer === 2 && !u.isGroup) addUniqueEdge(edgeMap, validIds, uid, tid)
      })
      if (replaceDown) downSet.forEach(did => { if (byId.get(did)?.layer === 4) addUniqueEdge(edgeMap, validIds, tid, did) })
    } else if (layer === 4) {
      if (replaceUp) upSet.forEach(uid => { if (byId.get(uid)?.layer === 3) addUniqueEdge(edgeMap, validIds, uid, tid) })
      if (replaceDown) downSet.forEach(did => {
        const d = byId.get(did)
        if (d?.layer === 6 || d?.layer === 5) addUniqueEdge(edgeMap, validIds, tid, did)
      })
    } else if (layer === 5 && replaceUp) {
      upSet.forEach(uid => {
        const u = byId.get(uid)
        if (u?.layer === 4 || (u?.layer === 2 && !u.isGroup)) addUniqueEdge(edgeMap, validIds, uid, tid)
      })
    } else if (layer === 6) {
      if (replaceUp) upSet.forEach(uid => { if (byId.get(uid)?.layer === 4) addUniqueEdge(edgeMap, validIds, uid, tid) })
      if (replaceDown) {
        downSet.forEach(did => {
          if (byId.get(did)?.layer === 7 && (!courseDesc || courseDesc.kpIds.has(did))) {
            addUniqueEdge(edgeMap, validIds, tid, did)
          }
        })
      }
    } else if (layer === 7 && replaceUp) {
      const targetObjs = new Set()
      upSet.forEach(uid => {
        if (byId.get(uid)?.layer === 6 && (!courseDesc || courseDesc.objIds.has(uid))) targetObjs.add(uid)
      })
      if (node.primaryObjectiveId && byId.get(String(node.primaryObjectiveId))?.layer === 6 && (!courseDesc || courseDesc.objIds.has(String(node.primaryObjectiveId)))) {
        targetObjs.add(String(node.primaryObjectiveId))
      }
      targetObjs.forEach(oid => addUniqueEdge(edgeMap, validIds, oid, tid))
    }

    return { nodes, edges: [...edgeMap.values()], node }
  }

  function deleteNode(data, nodeId) {
    const { nodes, edges } = cloneGraphData(data?.nodes, data?.edges)
    const tid = String(nodeId)
    const impact = getDeleteImpact({ nodes, edges }, tid)
    if (!impact.target) return { nodes, edges, deletedIds: [] }
    const cascadeSet = new Set(impact.cascadeIds)
    const edgeMap = new Map(edges.map(e => [edgeKey(e.from, e.to), e]))

    if (impact.target.layer === 6) {
      const courseId = impact.target.courseId ? String(impact.target.courseId) : ''
      let fallbackObj = null
      if (courseId) {
        const desc = findCourseDescendantIds(nodes, edges, courseId)
        fallbackObj = nodes.find(n => n.layer === 6 && !cascadeSet.has(String(n.id)) && desc.objIds.has(String(n.id))) || null
      }
      const validIds = new Set(nodes.map(n => String(n.id)))
      for (const n of nodes) {
        if (n.layer === 7 && !cascadeSet.has(String(n.id)) && String(n.primaryObjectiveId || n.objectiveId || '') === tid) {
          if (fallbackObj) {
            n.primaryObjectiveId = String(fallbackObj.id)
            addUniqueEdge(edgeMap, validIds, fallbackObj.id, n.id)
          } else {
            delete n.primaryObjectiveId
          }
        }
      }
    }

    const nextNodes = nodes.filter(n => !cascadeSet.has(String(n.id)))
    const nextEdges = [...edgeMap.values()].filter(e => !cascadeSet.has(String(e.from)) && !cascadeSet.has(String(e.to)))
    return { nodes: nextNodes, edges: nextEdges, deletedIds: [...cascadeSet] }
  }

  function canonicalNode(node) {
    const out = {}
    Object.keys(node || {}).sort().forEach(k => {
      if (node[k] !== undefined) out[k] = node[k]
    })
    return JSON.stringify(out)
  }

  function diffGraph(base, current) {
    const baseNodes = new Map((base?.nodes || []).map(n => [String(n.id), n]))
    const curNodes = new Map((current?.nodes || []).map(n => [String(n.id), n]))
    const added = []
    const updated = []
    const deleted = []
    for (const [id, n] of curNodes) {
      const bn = baseNodes.get(id)
      if (!bn) added.push({ ...n })
      else if (canonicalNode(bn) !== canonicalNode(n)) updated.push({ ...n })
    }
    for (const id of baseNodes.keys()) {
      if (!curNodes.has(id)) deleted.push(id)
    }
    const baseEdges = new Map((base?.edges || []).map(e => [edgeKey(e.from, e.to), { from: String(e.from), to: String(e.to) }]))
    const curEdges = new Map((current?.edges || []).map(e => [edgeKey(e.from, e.to), { from: String(e.from), to: String(e.to) }]))
    const edgeAdded = []
    const edgeRemoved = []
    for (const [k, e] of curEdges) {
      if (!baseEdges.has(k)) edgeAdded.push(e)
    }
    for (const [k, e] of baseEdges) {
      if (!curEdges.has(k)) edgeRemoved.push(e)
    }
    if (!added.length && !updated.length && !deleted.length && !edgeAdded.length && !edgeRemoved.length) {
      return null
    }
    return { v: 1, added, updated, deleted, edgeAdded, edgeRemoved }
  }

  function applyPatch(base, patch) {
    const { nodes, edges } = cloneGraphData(base?.nodes, base?.edges)
    if (!patch || typeof patch !== 'object' || patch.v !== 1) return { nodes, edges }
    const deletedSet = new Set(Array.isArray(patch.deleted) ? patch.deleted.map(String) : [])
    const updatedMap = new Map(Array.isArray(patch.updated) ? patch.updated.filter(n => n && n.id !== undefined).map(n => [String(n.id), { ...n }]) : [])
    const nextNodes = []
    const seen = new Set()
    for (const n of nodes) {
      const id = String(n.id)
      if (deletedSet.has(id)) continue
      nextNodes.push(updatedMap.has(id) ? updatedMap.get(id) : n)
      seen.add(id)
    }
    if (Array.isArray(patch.added)) {
      for (const n of patch.added) {
        if (!n || n.id === undefined) continue
        const id = String(n.id)
        if (deletedSet.has(id) || seen.has(id)) continue
        nextNodes.push({ ...n })
        seen.add(id)
      }
    }
    const removedSet = new Set(Array.isArray(patch.edgeRemoved) ? patch.edgeRemoved.map(e => edgeKey(e.from, e.to)) : [])
    const edgeMap = new Map()
    for (const e of edges) {
      const k = edgeKey(e.from, e.to)
      if (removedSet.has(k) || !seen.has(e.from) || !seen.has(e.to)) continue
      edgeMap.set(k, e)
    }
    if (Array.isArray(patch.edgeAdded)) {
      for (const e of patch.edgeAdded) {
        if (!e || e.from === undefined || e.to === undefined) continue
        const f = String(e.from)
        const t = String(e.to)
        if (!seen.has(f) || !seen.has(t) || f === t) continue
        edgeMap.set(edgeKey(f, t), { from: f, to: t })
      }
    }
    return { nodes: nextNodes, edges: [...edgeMap.values()] }
  }

  function buildGraph(rawNodes, rawEdges) {
    const nodes = []
    const L = LAYERS.map(() => [])
    const G = []
    const byRawId = new Map()
    const rawItems = (rawNodes || []).filter(n => Number.isInteger(n.layer) && n.layer >= 0 && n.layer < LAYERS.length)
    const hasExplicitGroups = rawItems.some(n => n.layer === 2 && n.isGroup)

    const modNames = []
    const modIndexOf = label => {
      let idx = modNames.indexOf(label)
      if (idx < 0) {
        idx = modNames.length
        modNames.push(label)
      }
      return idx
    }

    const add = (raw, ex, list) => {
      const n = Object.assign({
        id: nodes.length,
        rawId: String(raw.id),
        codeKey: extractCodeKey(raw.id),
        layer: raw.layer,
        name: cleanDisplayName(raw),
        rawLabel: String(raw.label || ''),
        detail: String(raw.detail || ''),
        up: [],
        down: [],
        to: { x: 0, y: 0, w: 0, h: 0, a: 0 },
        cur: { x: 0, y: 0, w: 0, h: 0, a: 0 },
        from: null,
      }, ex)
      nodes.push(n)
      ;(list || L[raw.layer]).push(n)
      byRawId.set(n.rawId, n)
      return n
    }

    const link = (a, b) => {
      if (!a || !b || a === b) return
      if (!a.down.includes(b)) {
        a.down.push(b)
        b.up.push(a)
      }
    }

    for (const raw of rawItems) {
      if (raw.layer === 2 && raw.isGroup) {
        add(raw, { grp: true }, G)
      } else if (raw.layer === 3) {
        add(raw, { num: extractBadge(raw, L[3].length), code: raw.code || '' })
      } else if (raw.layer === 4) {
        add(raw, { num: extractBadge(raw, L[4].length), code: raw.code || '', reqObjs: [] })
      } else if (raw.layer === 5) {
        const modLabel = inferModuleLabel(raw)
        add(raw, {
          mod: modIndexOf(modLabel),
          modLabel,
          sem: raw.semester || '',
          kpN: 0,
          rowCobjs: [],
          rowKps: [],
        })
      } else if (raw.layer === 6) {
        add(raw, {
          explicitCourseId: raw.courseId ? String(raw.courseId) : '',
          idx: Number.isInteger(raw.objectiveIndex) ? raw.objectiveIndex : 0,
          desc: raw.detail || raw.label || '',
          objReqs: [],
          rowKps: [],
        })
      } else if (raw.layer === 7) {
        const nm = String(raw.label || '')
        add(raw, {
          explicitObjId: raw.primaryObjectiveId ? String(raw.primaryObjectiveId) : (raw.objectiveId ? String(raw.objectiveId) : ''),
          explicitCourseId: raw.courseId ? String(raw.courseId) : '',
          unitIndex: Number.isInteger(raw.unitIndex) ? raw.unitIndex : -1,
          level: raw.level || 2,
          short: nm.includes('·') ? nm.split('·').pop() : nm,
        })
      } else {
        add(raw, raw.groupId ? { groupId: String(raw.groupId) } : {})
      }
    }

    const reqObjEdges = []
    const teachEdges56 = []
    const teachEdges67 = []
    for (const edge of rawEdges || []) {
      const a = byRawId.get(String(edge.from))
      const b = byRawId.get(String(edge.to))
      if (!a || !b || a === b) continue
      if (a.layer === 4 && b.layer === 6) {
        reqObjEdges.push([a, b])
      } else if (a.layer === 5 && b.layer === 6) {
        teachEdges56.push([a, b])
      } else if (a.layer === 6 && b.layer === 7) {
        teachEdges67.push([a, b])
      } else {
        link(a, b)
      }
    }

    // 1) 每项课程目标严格归属其所在课程（避免跨课边抢占），保留完整 6+ 项课程目标
    const courseByCode = new Map()
    L[5].forEach(c => { if (c.codeKey) courseByCode.set(c.codeKey, c) })
    const firstCourseByObj = new Map()
    teachEdges56.forEach(([c, co]) => { if (!firstCourseByObj.has(co)) firstCourseByObj.set(co, c) })

    L[6].forEach(co => {
      let owner = null
      if (co.explicitCourseId) owner = byRawId.get(co.explicitCourseId) || null
      if (!owner && co.codeKey) owner = courseByCode.get(co.codeKey) || null
      if (!owner && co.detail) owner = L[5].find(c => co.detail.startsWith(c.name)) || null
      if (!owner) owner = firstCourseByObj.get(co) || null
      if (owner) {
        co.course = owner
        co.idx = owner.rowCobjs.length
        owner.rowCobjs.push(co)
        link(owner, co)
      }
    })

    // 1.5) 建立「毕业要求 <-> 课程目标」映射，并派生 L4 -> L5 课程连线用于绘图与聚合
    reqObjEdges.forEach(([req, co]) => {
      if (!req.reqObjs.includes(co)) req.reqObjs.push(co)
      if (!co.objReqs.includes(req)) co.objReqs.push(req)
      if (co.course) link(req, co.course)
    })

    // 2) 每个知识点确定唯一主归属课程与主分组目标（用于稳定占位），并保留同课程内全部「课程目标 <-> 知识点」多对多关系
    const objByCode = new Map()
    L[6].forEach(co => { if (co.codeKey && !objByCode.has(co.codeKey)) objByCode.set(co.codeKey, co) })
    const objsByKpEdge = new Map()
    teachEdges67.forEach(([co, kp]) => {
      if (!objsByKpEdge.has(kp)) objsByKpEdge.set(kp, [])
      objsByKpEdge.get(kp).push(co)
    })

    L[7].forEach(kp => {
      let primaryObj = null
      let ownerCourse = null
      if (kp.explicitObjId) primaryObj = byRawId.get(kp.explicitObjId) || null
      if (kp.explicitCourseId) ownerCourse = byRawId.get(kp.explicitCourseId) || null
      if (!ownerCourse && primaryObj) ownerCourse = primaryObj.course || null
      if (!ownerCourse && kp.codeKey) ownerCourse = courseByCode.get(kp.codeKey) || null
      if (!primaryObj && ownerCourse && ownerCourse.rowCobjs.length) {
        const edgeObjs = (objsByKpEdge.get(kp) || []).filter(o => o.course === ownerCourse)
        primaryObj = edgeObjs[0] || ownerCourse.rowCobjs[0]
      }
      if (!primaryObj && kp.codeKey) primaryObj = objByCode.get(kp.codeKey) || null
      if (!primaryObj) primaryObj = (objsByKpEdge.get(kp) || [])[0] || null
      if (!ownerCourse && primaryObj) ownerCourse = primaryObj.course || null

      kp.course = ownerCourse
      kp.cobj = primaryObj
      if (ownerCourse) ownerCourse.rowKps.push(kp)
      if (primaryObj) {
        primaryObj.rowKps.push(kp)
        link(primaryObj, kp)
      }
      // 保留同课程内的全部多对多关联边（课程目标 <-> 知识点）
      const linkedObjs = objsByKpEdge.get(kp) || []
      linkedObjs.forEach(co => {
        if (!ownerCourse || co.course === ownerCourse) {
          link(co, kp)
        }
      })
    })

    // 课程知识点计数与视觉聚类序号（按主课程目标/单元分组，排序保证同组点阵相邻）
    L[5].forEach(course => {
      course.rowKps.sort((a, b) => {
        const ua = a.unitIndex >= 0 ? a.unitIndex : (a.cobj ? a.cobj.idx : 0)
        const ub = b.unitIndex >= 0 ? b.unitIndex : (b.cobj ? b.cobj.idx : 0)
        return ua - ub || a.id - b.id
      })
      course.kpN = course.rowKps.length
      course.rowKps.forEach(kp => {
        kp.clusterIdx = kp.unitIndex >= 0 ? kp.unitIndex : (kp.cobj ? kp.cobj.idx : 0)
      })
    })

    // Wire layer 1 -> chain index
    L[1].forEach((seg, idx) => {
      const ch = seg.up.find(u => u.layer === 0)
      seg.chain = ch ? L[0].indexOf(ch) : idx
    })

    // Wire layer 2 group membership
    if (hasExplicitGroups) {
      L[2].forEach(job => {
        const g = job.up.find(u => u.grp) || (job.groupId ? byRawId.get(String(job.groupId)) : null)
        if (g && g.grp) {
          job.group = g
          link(g, job)
        }
      })
    }

    // 重心排序，减少连线交叉
    const rk = () => {
      L.forEach(arr => arr.forEach((n, i) => { n.rk = i / Math.max(1, arr.length - 1) }))
      G.forEach((g, i) => { g.rk = i / Math.max(1, G.length - 1) })
    }
    const avg = (arr, fn) => (arr.length ? arr.reduce((t, x) => t + fn(x), 0) / arr.length : 0.5)
    rk()

    for (let it = 0; it < 6; it++) {
      if (hasExplicitGroups) {
        G.forEach(g => {
          const jobs = g.down.filter(x => x.layer === 2)
          jobs.forEach(j => { j.bc = avg(j.down, x => x.rk) })
          jobs.sort((a, b) => a.bc - b.bc)
          g.down = jobs
          g.bc = avg(g.up, x => x.rk) * 0.6 + avg(jobs.flatMap(j => j.down), x => x.rk) * 0.4
        })
        G.sort((a, b) => a.bc - b.bc)
        L[2] = G.flatMap(g => g.down)
      } else {
        L[2].forEach(j => { j.bc = avg(j.up, x => x.rk) * 0.5 + avg(j.down, x => x.rk) * 0.5 })
        L[2].sort((a, b) => a.bc - b.bc)
      }
      rk()
      L[1].forEach(s => { s.bc = s.chain * 10 + avg(s.down, x => x.rk) })
      L[1].sort((a, b) => a.bc - b.bc)
      rk()
    }

    L[5].forEach((c, idx) => {
      const reqNums = c.up.filter(u => u.layer === 4).map(u => parseFloat(u.num) || 1)
      c.bc = c.mod * 100 + (reqNums.length ? avg(reqNums, x => x) : idx * 0.1)
    })
    L[5].sort((a, b) => a.bc - b.bc)
    L[6] = L[5].flatMap(c => c.rowCobjs)
    L[7] = L[5].flatMap(c => c.rowKps)
    rk()

    // 岗课对接（优先采用岗位→课程直接关联；否则沿岗位→培养目标→毕业要求→课程间接聚合）
    L[5].forEach(c => { c.bup = [] })
    L[2].forEach(j => {
      const directCourses = j.down.filter(c => c.layer === 5)
      if (directCourses.length) {
        j.bdown = directCourses.sort((a, b) => a.rk - b.rk)
      } else {
        const sc = new Map()
        j.down.forEach(o => {
          o.down.forEach(r => {
            r.down.forEach(c => {
              if (c.layer === 5) sc.set(c, (sc.get(c) || 0) + 1)
            })
          })
        })
        j.bdown = [...sc]
          .sort((a, b) => b[1] - a[1] || a[0].rk - b[0].rk)
          .slice(0, 4)
          .map(x => x[0])
          .sort((a, b) => a.rk - b.rk)
      }
      j.bdown.forEach(c => {
        if (!c.bup.includes(j)) c.bup.push(j)
      })
    })

    return { nodes, L, G, modNames, hasExplicitGroups }
  }

  function mount(host, options = {}) {
    const {
      nodes: rawNodes = [],
      edges: rawEdges = [],
      industryEnabled = true,
      majorEnabled = true,
      wheelZoom = 'always',
      title = '',
      showThemeToggle = false,
      onToggleTheme = null,
      theme: initialTheme = '',
      initialMode = 'all',
      onModeChange = null,
      editable = false,
      hasCustomEdits: initialHasCustomEdits = false,
      onGraphChange = null,
      onResetEdits = null,
      onOpenAi = null,
      onOpenImport = null,
      onExportTemplate = null,
      onExportScreenshot = null,
    } = options

    const initialData = cloneGraphData(rawNodes, rawEdges)
    let curNodes = initialData.nodes
    let curEdges = initialData.edges
    let hasCustomEdits = Boolean(initialHasCustomEdits)
    const undoStack = []
    const MAX_UNDO = 30

    const availableParts = PARTS.filter(p =>
      (p.key !== 'industry' || industryEnabled) &&
      (p.key !== 'major' || majorEnabled)
    )

    function makeMode(key) {
      if (key === 'none' || key === '') {
        return {
          key: 'none',
          parts: [],
          cols: [],
          bridge: false,
          empty: true,
          name: availableParts.length === 3 ? '三图谱关系总览' : '双图谱关系总览',
          ph: '请先开启上方图谱',
        }
      }
      const want = key === undefined || key === null || key === 'all' ? availableParts.map(p => p.key) : String(key).split(',')
      const ps = availableParts.filter(p => want.includes(p.key))
      if (!ps.length) {
        return {
          key: 'none',
          parts: [],
          cols: [],
          bridge: false,
          empty: true,
          name: availableParts.length === 3 ? '三图谱关系总览' : '双图谱关系总览',
          ph: '请先开启上方图谱',
        }
      }
      const cols = [...new Set(ps.flatMap(p => p.cols))].sort((a, b) => a - b)
      const bridge = cols.includes(2) && cols.includes(5) && !cols.includes(3)
      const name = ps.length === availableParts.length && availableParts.length === 3
        ? '全景图谱'
        : ps.length === 1
          ? ps[0].name
          : ps.map(p => p.short).join(' + ') + (bridge ? '（岗课对接）' : '')
      return {
        key: ps.map(p => p.key).join(','),
        parts: ps.map(p => p.key),
        cols,
        bridge,
        empty: false,
        name,
        ph: '搜索' + ps.map(p => p.ph).join('、'),
      }
    }

    const portalShell = host.closest?.('.results-portal-shell') || null
    const detectDark = () => {
      if (initialTheme === 'dark') return true
      if (initialTheme === 'light') return false
      if (portalShell) return portalShell.dataset?.theme !== 'light'
      return Boolean(host.closest?.('[data-theme="dark"]'))
    }

    let dark = detectDark()
    let TH = dark ? THS.dark : THS.light
    const mix = (hex, t) => blend(hex, TH.base, t)
    const tone = (hex, t) => blend(hex, TH.ink0, t)
    const lit = (hex, t = 0.3) => (TH.dk ? tone(hex, t) : hex)

    const uid = 'mpr-res-' + (++mountCount)
    const events = new AbortController()
    const listen = (el, type, fn, opts) => el.addEventListener(type, fn, { ...opts, signal: events.signal })

    const built = buildGraph(curNodes, curEdges)
    const hasIndustry = availableParts.some(p => p.key === 'industry')
    const hasMajor = availableParts.some(p => p.key === 'major')

    const guideHtml = hasIndustry && hasMajor
      ? `<div class="mpr-guide" aria-label="三个图谱的关系" aria-hidden="true">
          <canvas class="mpr-guide-cv"></canvas>
          <div class="mpr-pg-hd"><h3>从产业需求，到专业培养，再到课程教学</h3><p>点击图谱单独查看，点击连线查看两个图谱之间的关系</p></div>
          <button type="button" class="mpr-pg-n" data-m="industry"><b>产业图谱<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8 6 12.5"/></svg></b><span>产业需要什么人</span><em></em></button>
          <button type="button" class="mpr-pg-n" data-m="major"><b>专业图谱<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8 6 12.5"/></svg></b><span>专业培养什么人</span><em></em></button>
          <button type="button" class="mpr-pg-n" data-m="course"><b>课程图谱<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8 6 12.5"/></svg></b><span>课程教什么</span><em></em></button>
          <button type="button" class="mpr-pg-r" data-p="industry,major"><b><i class="i"></i>产业 + 专业<i class="m"></i></b><span>岗位 → 培养目标</span><em></em></button>
          <button type="button" class="mpr-pg-r" data-p="major,course"><b><i class="m"></i>专业 + 课程<i class="c"></i></b><span>毕业要求 → 课程</span><em></em></button>
          <button type="button" class="mpr-pg-r wide" data-p="industry,course"><b><i class="i"></i>产业 + 课程<i class="c"></i></b><span>岗课对接</span><em></em></button>
          <button type="button" class="mpr-pg-all" data-p="all">查看全景图谱<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg></button>
        </div>`
      : hasIndustry && !hasMajor
        ? `<div class="mpr-guide" aria-label="两个图谱的关系" aria-hidden="true">
            <canvas class="mpr-guide-cv"></canvas>
            <div class="mpr-pg-hd"><h3>从产业需求，到课程教学</h3><p>点击图谱单独查看，点击连线查看课岗对接关系</p></div>
            <button type="button" class="mpr-pg-n" data-m="industry"><b>产业图谱<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8 6 12.5"/></svg></b><span>产业需要什么人</span><em></em></button>
            <button type="button" class="mpr-pg-n" data-m="course"><b>课程图谱<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8 6 12.5"/></svg></b><span>课程教什么</span><em></em></button>
            <button type="button" class="mpr-pg-r" data-p="industry,course"><b><i class="i"></i>产业 + 课程<i class="c"></i></b><span>岗课对接</span><em></em></button>
            <button type="button" class="mpr-pg-all" data-p="all">查看岗课对接全景<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg></button>
          </div>`
        : `<div class="mpr-guide" aria-label="两个图谱的关系" aria-hidden="true">
            <canvas class="mpr-guide-cv"></canvas>
            <div class="mpr-pg-hd"><h3>从专业培养，到课程教学</h3><p>点击图谱单独查看，点击连线查看两个图谱之间的关系</p></div>
            <button type="button" class="mpr-pg-n" data-m="major"><b>专业图谱<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8 6 12.5"/></svg></b><span>专业培养什么人</span><em></em></button>
            <button type="button" class="mpr-pg-n" data-m="course"><b>课程图谱<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8 6 12.5"/></svg></b><span>课程教什么</span><em></em></button>
            <button type="button" class="mpr-pg-r" data-p="major,course"><b><i class="m"></i>专业 + 课程<i class="c"></i></b><span>毕业要求 → 课程</span><em></em></button>
            <button type="button" class="mpr-pg-all" data-p="all">查看全景图谱<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg></button>
          </div>`

    const m0 = makeMode(initialMode)

    const ICON_DOWNLOAD = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.5v7.5m0 0-3-3m3 3 3-3M2.5 12v1.2a.8.8 0 0 0 .8.8h9.4a.8.8 0 0 0 .8-.8V12"/></svg>'
    const ICON_CHEVRON = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>'
    const ICON_IMPORT = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 2H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V5.5L9.5 2Z"/><path d="M9.5 2v3.5H13M8 11V7m-2 2h4"/></svg>'
    const ICON_AI = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.8 9.5 6l4.2 1.5L9.5 9 8 13.2 6.5 9 2.3 7.5 6.5 6 8 1.8Z"/></svg>'
    const ICON_IMAGE = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.5" width="12" height="11" rx="1.6"/><circle cx="5.7" cy="6" r="1.2"/><path d="m14 10.5-3.2-3.2L4.2 13.5"/></svg>'

    const editToggleHtml = editable
      ? `<button type="button" class="mpr-edit-toggle" data-mpr-act="toggle-edit" aria-pressed="false" title="编辑图谱节点（增删改）"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 2.5l3 3-8 8H2.5v-3z"/></svg><span>编辑</span></button>`
      : ''
    const authorActionsHtml = editable
      ? `<span class="mpr-sep" aria-hidden="true"></span>` +
        `<div class="mpr-export-wrap"${curNodes.length ? '' : ' hidden'}>` +
          `<button type="button" class="mpr-tb" data-mpr-act="toggle-export" aria-haspopup="menu" aria-expanded="false" aria-busy="false">${ICON_DOWNLOAD}<span>导出</span>${ICON_CHEVRON}</button>` +
          `<p class="mpr-export-status" role="status"></p>` +
        `</div>` +
        `<button type="button" class="mpr-tb" data-mpr-act="import">${ICON_IMPORT}<span>模板导入</span></button>` +
        `<button type="button" class="mpr-tb pri" data-mpr-act="ai">${ICON_AI}<span>${curNodes.length ? 'AI 生成' : 'AI 创建'}</span></button>` +
        (showThemeToggle ? `<span class="mpr-sep" aria-hidden="true"></span>` : '')
      : ''
    const focusEditHtml = editable
      ? `<button type="button" class="mpr-focus-edit" data-mpr-act="edit-focused"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 2.5l3 3-8 8H2.5v-3z"/></svg>编辑节点</button>`
      : ''
    const editBarHtml = editable
      ? `<div class="mpr-editbar" aria-label="图谱编辑工具栏">
          <span class="mpr-edit-dot" aria-hidden="true"></span>
          <span class="mpr-edit-tip">编辑中：点击节点修改内容和关联，点击列标题添加</span>
          <button type="button" data-mpr-act="add-node">+ 新增节点</button>
          <button type="button" data-mpr-act="undo" disabled>撤销</button>
          ${onResetEdits ? '<button type="button" class="mpr-reset-btn" data-mpr-act="reset-edits" hidden>还原更改</button>' : ''}
          <button type="button" class="ok" data-mpr-act="done-edit">完成</button>
        </div>`
      : ''
    const popHtml = editable
      ? `<div class="mpr-pop" role="dialog" aria-label="编辑节点"></div>`
      : ''

    host.innerHTML = `<section class="mpr-graph" data-theme="${dark ? 'dark' : 'light'}" aria-label="专业全景图谱">
      <header class="mpr-bar">
        <div class="mpr-title">${title ? `<b>${esc(title)}</b>` : ''}<span class="mpr-sum" aria-live="polite"></span></div>
        <div class="mpr-parts" role="group" aria-label="选择要查看的图谱，可多选，全部取消时查看图谱关系总览">${availableParts.map(p => {
          const on = m0.parts.includes(p.key)
          return `<button type="button" data-m="${p.key}"${on ? ' class="on"' : ''} aria-pressed="${on}" title="${p.cols.map(i => LAYERS[i].name).join('、')}"><i class="mpr-ck"><svg viewBox="0 0 12 12"><path d="M2.6 6.3l2.2 2.2 4.6-4.8"/></svg></i>${p.name}</button>`
        }).join('')}</div>
        <div class="mpr-search">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5L14 14"/></svg>
          <input type="text" role="combobox" aria-label="搜索图谱节点" aria-autocomplete="list" aria-expanded="false" aria-controls="${uid}" autocomplete="off" spellcheck="false">
          <ul class="mpr-suggestions" id="${uid}" role="listbox" hidden></ul>
        </div>
        ${editToggleHtml}
        ${authorActionsHtml}
        ${showThemeToggle ? `<button type="button" class="mpr-theme" title="${dark ? '切换到浅色' : '切换到深色'}（T）" aria-label="${dark ? '切换到浅色' : '切换到深色'}">
          <svg class="moon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M16.2 12.4A6.8 6.8 0 0 1 7.6 3.8a6.8 6.8 0 1 0 8.6 8.6z"/></svg>
          <svg class="sun" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="10" cy="10" r="3.4"/><path d="M10 2.2v1.8M10 16v1.8M2.2 10h1.8M16 10h1.8M4.5 4.5l1.3 1.3M14.2 14.2l1.3 1.3M4.5 15.5l1.3-1.3M14.2 5.8l1.3-1.3"/></svg>
        </button>` : ''}
      </header>
      <div class="mpr-stage">
        <canvas></canvas>
        <div class="mpr-zone-empties" aria-live="polite" hidden></div>
        ${guideHtml}
        <div class="mpr-tip"></div>
        <div class="mpr-toast" role="status" aria-live="polite"></div>
        <div class="mpr-hint">点击任意节点，查看它的上下游关系 · 滚轮缩放 · 拖动平移</div>
        <div class="mpr-focus">
          <div class="who"><i class="mpr-ftag"></i><b class="mpr-fname"></b></div>
          <div class="flow"></div>
          ${focusEditHtml}
          <button type="button" class="mpr-back"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5L2.5 8l4 4.5M3 8h10.5"/></svg>返回全景</button>
        </div>
        ${editBarHtml}
        ${popHtml}
        <div class="mpr-zoom" role="group" aria-label="图谱缩放"${curNodes.length ? '' : ' hidden'}>
          <button type="button" data-z="in" title="放大" aria-label="放大图谱"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9"/></svg></button>
          <button type="button" data-z="fit" title="适应窗口" aria-label="适应窗口"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10"/></svg></button>
          <button type="button" data-z="out" title="缩小" aria-label="缩小图谱"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h9"/></svg></button>
        </div>
        <p class="mpr-empty"${curNodes.length ? ' hidden' : ''}>当前范围暂无图谱节点</p>
      </div>
    </section>`

    const graph = host.firstElementChild
    const $ = s => graph.querySelector(s)
    const $$ = s => [...graph.querySelectorAll(s)]
    const stage = $('.mpr-stage')
    const cv = $('.mpr-stage canvas')
    const zoneEmptiesEl = $('.mpr-zone-empties')
    const guideEl = $('.mpr-guide')
    const tip = $('.mpr-tip')
    const hint = $('.mpr-hint')
    const focusBar = $('.mpr-focus')
    const toastEl = $('.mpr-toast')
    const sumEl = $('.mpr-sum')
    const partsEl = $('.mpr-parts')
    const qInput = $('.mpr-search input')
    const resEl = $('.mpr-suggestions')
    const zoomEl = $('.mpr-zoom')
    const zoomBtns = $$('.mpr-zoom button')
    const themeBtn = $('.mpr-theme')
    const editToggleBtn = $('.mpr-edit-toggle')
    const exportWrapEl = $('.mpr-export-wrap')
    const exportBtnEl = $('[data-mpr-act="toggle-export"]')
    const exportStatusEl = $('.mpr-export-status')
    const importBtnEl = $('[data-mpr-act="import"]')
    const aiBtnEl = $('[data-mpr-act="ai"]')
    const editBarEl = $('.mpr-editbar')
    const popEl = $('.mpr-pop')
    const emptyEl = $('.mpr-empty')
    let exportMenuOpen = false

    function closeExportMenu() {
      exportMenuOpen = false
      exportWrapEl?.querySelector('.mpr-export-menu')?.remove()
      exportBtnEl?.setAttribute('aria-expanded', 'false')
    }

    function toggleExportMenu() {
      if (!exportWrapEl || !exportBtnEl) return
      if (exportBtnEl.getAttribute('aria-busy') === 'true') return
      exportMenuOpen = !exportMenuOpen
      exportWrapEl.querySelector('.mpr-export-menu')?.remove()
      exportBtnEl.setAttribute('aria-expanded', String(exportMenuOpen))
      if (exportStatusEl && exportMenuOpen) exportStatusEl.textContent = ''
      if (!exportMenuOpen) return
      exportWrapEl.insertAdjacentHTML(
        'beforeend',
        '<div class="mpr-export-menu" role="menu" aria-label="导出选项">' +
          '<button type="button" class="mpr-export-item" data-mpr-act="export-screenshot" role="menuitem"><span class="mpr-export-item-icon">' +
          ICON_IMAGE +
          '</span><span><strong>当前状态导出</strong><small>导出当前图谱视图为 PNG 图片</small></span></button>' +
          '<button type="button" class="mpr-export-item" data-mpr-act="export-template" role="menuitem"><span class="mpr-export-item-icon">' +
          ICON_IMPORT +
          '</span><span><strong>数据模板导出</strong><small>导出当前图谱数据为 Excel 工作簿</small></span></button>' +
          '</div>',
      )
    }

    function syncAuthorButtons() {
      if (!editable) return
      if (exportWrapEl) exportWrapEl.hidden = curNodes.length === 0
      const aiLabel = aiBtnEl?.querySelector('span')
      if (aiLabel) aiLabel.textContent = curNodes.length ? 'AI 生成' : 'AI 创建'
    }

    const st = {
      ctx: cv.getContext('2d'),
      nodes: built.nodes,
      L: built.L,
      G: built.G,
      modNames: built.modNames,
      hasGroups: built.hasExplicitGroups,
      mode: m0,
      cs: new Set(m0.cols),
      k: 1,
      k0: 1,
      tx: 0,
      ty: PADY,
      sw: 0,
      sh: 0,
      dpr: 1,
      W: 1000,
      H: 500,
      Hfull: 500,
      X: [],
      mods: [],
      detail: false,
      detLH: LH,
      cellW: CELL,
      focus: null,
      fset: null,
      sel: null,
      hover: null,
      hl: null,
      editing: false,
      headerAddBtns: [],
      hoverAddLayer: -1,
      resetArmed: false,
      anim: false,
      t0: 0,
      dur: 560,
      cam0: null,
      camT: null,
    }

    const isPartEmpty = key => {
      if (key === 'industry') return st.L[0].length === 0 && st.L[1].length === 0 && st.L[2].length === 0 && st.G.length === 0
      if (key === 'major') return st.L[3].length === 0 && st.L[4].length === 0
      if (key === 'course') return st.L[5].length === 0 && st.L[6].length === 0 && st.L[7].length === 0
      return false
    }
    const hasMajorData = () => !isPartEmpty('major')
    const has = c => st.cs.has(c)
    const isBridgeActive = () => st.mode.bridge || (has(2) && has(5) && !hasMajorData())
    const downOf = x => (isBridgeActive() && x.layer === 2 && !x.grp ? x.bdown : x.down)
    const upOf = x => (isBridgeActive() && x.layer === 5 ? x.bup : x.up)
    const tagName = n => (n.grp ? '岗位群' : n.layer === 2 ? '岗位' : LAYERS[n.layer].item || LAYERS[n.layer].name)
    const tagStyle = n => `background:${mix(LC[n.layer], 0.88)};color:${tone(LC[n.layer], 0.25)}`
    const teachCols = () => [5, 6, 7].filter(has)
    const em = n => (st.hl ? (st.hl.all.has(n) ? 2 : 0) : 1)
    const isSel = n => n === st.sel || n === st.focus

    // 兼容祖先节点存在 CSS zoom（如 --workspace-scale: 0.92 / 0.9）时的指针坐标换算
    function ptrPos(e) {
      const r = stage.getBoundingClientRect()
      const cw = stage.clientWidth || r.width || 1
      const ch = stage.clientHeight || r.height || 1
      const sx = r.width > 0 ? r.width / cw : 1
      const sy = r.height > 0 ? r.height / ch : 1
      return { x: (e.clientX - r.left) / sx, y: (e.clientY - r.top) / sy }
    }

    let toastTimer = 0
    function showToast(msg) {
      toastEl.textContent = msg
      toastEl.classList.add('on')
      clearTimeout(toastTimer)
      toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2200)
    }

    function lineage(n) {
      const ok = x => has(x.layer)
      const up = new Set([n])
      const dn = new Set([n])
      for (const q = [n]; q.length;) {
        const x = q.pop()
        if (x.layer === 6 && x.objReqs?.length && has(4)) {
          if (x.course && ok(x.course)) up.add(x.course)
          for (const r of x.objReqs) {
            if (ok(r) && !up.has(r)) { up.add(r); q.push(r) }
          }
          continue
        }
        for (const y of upOf(x)) {
          if (ok(y) && !up.has(y)) { up.add(y); q.push(y) }
        }
      }
      for (const q = [n]; q.length;) {
        const x = q.pop()
        if (x.layer === 4 && x.reqObjs?.length) {
          for (const co of x.reqObjs) {
            if (co.course && ok(co.course)) dn.add(co.course)
            if (ok(co) && !dn.has(co)) { dn.add(co); q.push(co) }
          }
          continue
        }
        for (const y of downOf(x)) {
          if (ok(y) && !dn.has(y)) { dn.add(y); q.push(y) }
        }
      }
      const all = new Set(up)
      dn.forEach(x => all.add(x))
      return { up, dn, all }
    }

    function geom() {
      const cw = stage.clientWidth
      const ch = stage.clientHeight
      if (cw < 50 || ch < 50) return false
      st.sw = cw
      st.sh = ch
      st.dpr = Math.min(2, root.devicePixelRatio || 1)
      cv.width = Math.round(st.sw * st.dpr)
      cv.height = Math.round(st.sh * st.dpr)
      const cols = st.mode.cols
      if (!cols.length) {
        st.X = []
        st.k0 = 1
        st.W = st.sw
        st.Hfull = Math.max(200, st.sh - HEAD - PADY * 2)
        return true
      }
      const full = cols.length === 8
      const w = {}
      const g = {}
      cols.forEach((c, i) => {
        w[c] = COLW[c]
        if (i < cols.length - 1) g[c] = GAPS[c]
      })
      if (st.mode.bridge) g[2] = 110
      const minW = PADX * 2 + cols.reduce((t, c) => t + w[c] + (g[c] || 0), 0)
      const k0 = Math.min(1, st.sw / minW)
      const W = st.sw / k0
      let spare = W - minW
      const linkG = Object.keys(g).filter(c => GAPS[c] >= 24)
      const aG = Math.min(spare * (full ? 0.26 : 0.24), linkG.length * (full ? 26 : 90))
      linkG.forEach(c => { g[c] += aG / linkG.length })
      spare -= aG
      if (full) {
        const aK = Math.min(spare * 0.48, 280)
        w[7] += aK
        spare -= aK
        const ws = [0, 1, 2, 3, 4, 5, 6].reduce((t, c) => t + WGT[c], 0)
        const aC = Math.min(spare, 260)
        for (let c = 0; c <= 6; c++) w[c] += (aC * WGT[c]) / ws
        spare -= aC
      } else {
        const ws = cols.reduce((t, c) => t + WGT[c], 0)
        let used = 0
        cols.forEach(c => {
          const a = Math.min((spare * WGT[c]) / ws, COLW[c] * (c === 7 ? 3.8 : 1.5))
          w[c] += a
          used += a
        })
        spare -= used
      }
      let x = PADX + spare / 2
      st.X = []
      cols.forEach(c => {
        st.X[c] = { x, w: w[c] }
        x += w[c] + (g[c] || 0)
      })
      st.k0 = k0
      st.W = W
      st.Hfull = Math.max(200, (st.sh - HEAD - PADY * 2) / k0)
      return true
    }

    const put = (n, x, y, w, h) => { n.to = { x, y, w, h, a: 1 } }
    const avgY = arr => arr.reduce((t, s) => t + s.to.y + s.to.h / 2, 0) / arr.length

    function layoutJobs(on, focus, wide) {
      const H = st.H
      const X = st.X[2]
      if (!st.hasGroups) {
        const list = st.L[2].filter(on)
        if (!list.length) return
        const maxSlot = focus ? 56 : wide ? 64 : 84
        const slot = Math.min(maxSlot, H / list.length)
        const y0 = (H - slot * list.length) / 2
        const ph = clamp(slot * 0.62, 18, wide ? 34 : 32)
        list.forEach((n, i) => put(n, X.x + 6, y0 + (i + 0.5) * slot - ph / 2, X.w - 12, ph))
        return
      }
      const groups = st.G.filter(on)
      const visJobsCount = groups.reduce((t, g) => t + g.down.filter(on).length, 0)
      const dense = !focus && (groups.length >= 6 || visJobsCount >= 18)
      const GH = dense ? 1.04 : 0.96
      const GAP = dense ? 0.64 : 0.46
      const per = has(3) || has(5) ? 1 : Math.max(1, Math.floor((X.w - 20) / 118))
      const cw = (X.w - 20 - (per - 1) * 6) / per
      let u = 0
      groups.forEach((g, gi) => {
        if (gi) u += GAP
        g._u = u
        u += GH
        g._jobs = g.down.filter(on)
        g._jobs.forEach((j, t) => {
          j._u = u + Math.floor(t / per)
          j._c = t % per
        })
        u += Math.ceil(g._jobs.length / per)
      })
      if (!groups.length) return
      const slot = Math.min(focus ? 46 : wide ? 48 : 1e9, H / u)
      const y0 = (H - slot * u) / 2
      const gh = Math.min(clamp(slot * (dense ? 0.88 : 0.68), dense ? 13 : 17, 24), Math.max(11.5, GH * slot - 1.5))
      const ph = Math.min(clamp(slot * (dense ? 0.84 : 0.78), dense ? 11.5 : 15, 29), Math.max(10.5, slot - 2))
      groups.forEach(g => {
        put(g, X.x + 7, y0 + g._u * slot + (GH * slot - gh) / 2, X.w - 14, gh)
        g._jobs.forEach(j => {
          put(j, X.x + 10 + j._c * (cw + 6), y0 + (j._u + 0.5) * slot - ph / 2, per > 1 ? cw : X.w - 20, ph)
        })
      })
    }

    function layoutTeach(on, focus) {
      const H = st.H
      const X = st.X
      const cs = st.L[5].filter(on)
      const h6 = has(6)
      const h7 = has(7)
      const kx = h7 ? X[7].x + 10 : 0
      const kw = h7 ? X[7].w - 14 : 0
      const mods = []
      cs.forEach(c => {
        const m = mods[mods.length - 1]
        if (!m || m.mod !== c.mod) mods.push({ mod: c.mod, label: c.modLabel, list: [c] })
        else m.list.push(c)
      })
      const mg = focus ? 14 : cs.length >= 40 ? 6 : 10

      // 聚焦少数课程（1–3 门）时，优先以紧凑多列网格展开全部课程目标与知识点名称（支持 100+ 知识点 & 多对多连线）
      let detCols = Math.max(2, Math.floor(kw / 88))
      let detLH = LH
      let cellW = detCols > 0 ? kw / detCols : CELL
      let dh = Math.max(0, mods.length - 1) * mg
      const calcDetail = (cCount, lh) => {
        let sum = Math.max(0, mods.length - 1) * mg
        cs.forEach(c => {
          const gs = h6 ? c.rowCobjs.filter(on) : []
          const ks = h7 ? c.rowKps.filter(on) : []
          const kpRows = ks.length ? Math.ceil(ks.length / cCount) : 0
          const minObjH = gs.length * 24 + 8
          const kpH = kpRows * lh + 14
          c._detH = Math.max(36, minObjH, kpH)
          sum += c._detH
        })
        return sum
      }

      if (focus && h6 && cs.length > 0 && cs.length <= 3) {
        const totalVisKps = h7 ? cs.reduce((t, c) => t + c.rowKps.filter(on).length, 0) : 0
        detCols = totalVisKps <= 1 ? 1 : totalVisKps <= 18 ? Math.min(2, Math.max(1, Math.floor(kw / 120))) : Math.max(2, Math.floor(kw / 88))
        detLH = LH
        dh = calcDetail(detCols, detLH)
        // 若单门课有 100+ 知识点，尝试更紧凑的列宽与行高，确保全部知识点名称清晰铺开不溢出
        if (dh > H && kw >= 210) {
          detCols = Math.max(3, Math.floor(kw / 72))
          detLH = 14.2
          dh = calcDetail(detCols, detLH)
        }
        cellW = kw / detCols
      } else {
        dh = H + 1
      }

      st.detail = focus && h6 && cs.length > 0 && dh <= H
      st.cellW = cellW
      st.detLH = detLH

      let rowH = 0
      let total = dh
      if (!st.detail) {
        const maxRowH = focus ? Math.min(64, Math.max(36, H * 0.16)) : h6 ? 34 : 36
        rowH = clamp((H - Math.max(0, mods.length - 1) * mg) / Math.max(1, cs.length), 3, maxRowH)
        total = rowH * cs.length + Math.max(0, mods.length - 1) * mg
      }

      const maxObjN = h6 ? Math.max(1, ...cs.map(c => c.rowCobjs.filter(on).length)) : 1
      // 总览时统一用整齐圆点阵表示；仅当单列仅 1–2 个目标且空间充足时才画胶囊
      const colChipW = h6 ? Math.min(48, (X[6].w - 12) / maxObjN - 4) : 0
      const useChips = !st.detail && h6 && maxObjN <= 2 && colChipW >= 38 && rowH >= 14

      // 高密度总览（>=30 门课）下统一知识点点阵步距，确保各课程点阵长短与知识点数量成严格视觉比例
      let denseP = 0
      if (!st.detail && !focus && h7 && cs.length >= 30) {
        let p = Math.min(3.5, Math.max(2.1, (rowH - 1.2) / 2))
        for (; p > 1.5; p -= 0.1) {
          const R = Math.max(1, Math.floor((rowH - 1.2) / p))
          let fitsAll = true
          for (const c of cs) {
            const ks = c.rowKps.filter(on)
            if (!ks.length) continue
            const byC = new Map()
            ks.forEach(kp => {
              const ck = kp.clusterIdx || 0
              byC.set(ck, (byC.get(ck) || 0) + 1)
            })
            let need = 0
            let gi = 0
            byC.forEach(cnt => {
              if (gi++) need += p * 0.65
              need += Math.ceil(cnt / R) * p
            })
            if (need > kw) { fitsAll = false; break }
          }
          if (fitsAll) break
        }
        denseP = p
      }

      let y = Math.max(0, (H - total) / 2)
      st.mods = []
      mods.forEach((m, mi) => {
        if (mi) y += mg
        const y0 = y
        m.list.forEach(c => {
          const bh = st.detail ? c._detH : rowH
          const gs = h6 ? c.rowCobjs.filter(on) : []
          const ks = h7 ? c.rowKps.filter(on) : []
          put(c, X[5].x + 24, y, X[5].w - 30, bh)
          if (st.detail) {
            // 课程目标：在课程块内纵向均匀排布为胶囊（支持 6+ 目标清晰展示、零重叠）
            const gn = gs.length
            if (gn > 0) {
              const oh = clamp((bh - 14) / gn - 6, 17, 26)
              const gap = gn > 1 ? Math.min(18, (bh - 14 - gn * oh) / (gn - 1)) : 0
              const oy0 = y + (bh - (gn * oh + Math.max(0, gn - 1) * gap)) / 2
              gs.forEach((g, j) => {
                put(g, X[6].x + 5, oy0 + j * (oh + gap), X[6].w - 10, oh)
                g.chip = true
              })
            }
            // 知识点：多列紧凑平铺，列优先/行优先整洁对齐
            if (h7 && ks.length > 0) {
              const rows = Math.ceil(ks.length / detCols)
              const ky0 = y + (bh - rows * detLH) / 2
              ks.forEach((k, t) => {
                const col = Math.floor(t / rows)
                const row = t % rows
                put(k, kx + col * cellW + 4, ky0 + row * detLH + detLH / 2, 2.3, cellW - 12)
              })
            }
          } else if (h6) {
            const n = gs.length
            if (useChips && n > 0) {
              const cw = Math.min(54, (X[6].w - 12 - Math.max(0, n - 1) * 4) / n)
              const chh = Math.min(bh - 4, 18)
              const sx = X[6].x + (X[6].w - (n * cw + (n - 1) * 4)) / 2
              gs.forEach((g, j) => {
                put(g, sx + j * (cw + 4), y + (bh - chh) / 2, cw, chh)
                g.chip = true
              })
            } else if (n > 0) {
              // 课程目标圆点：空间充裕时单排等距圆点，极窄时自动两排居中
              const availW = X[6].w - 14
              const singleSp = n > 1 ? availW / (n - 1) : 0
              if (n <= 8 && (n === 1 || singleSp >= 7.5)) {
                const sp = n > 1 ? Math.min(11.5, singleSp) : 0
                const rr = clamp(Math.min(bh * 0.22, sp ? sp * 0.32 : 3.2), 1.55, 3.2)
                gs.forEach((g, j) => put(g, X[6].x + X[6].w / 2 + (j - (n - 1) / 2) * sp, y + bh / 2, rr, 0))
              } else {
                const perRow = Math.ceil(n / 2)
                const sp = perRow > 1 ? Math.min(11, availW / (perRow - 1)) : 0
                const rowGap = Math.min(9, bh * 0.32)
                const rr = clamp(Math.min(bh * 0.14, 2.8), 1.5, 2.8)
                gs.forEach((g, j) => {
                  const rIdx = Math.floor(j / perRow)
                  const cIdx = j % perRow
                  const countInRow = rIdx === 0 ? perRow : n - perRow
                  put(g, X[6].x + X[6].w / 2 + (cIdx - (countInRow - 1) / 2) * sp, y + bh / 2 + (rIdx - 0.5) * rowGap, rr, 0)
                })
              }
            }
            if (h7 && ks.length > 0) {
              // 知识点点阵：按主课程目标/单元聚组交替着色
              const byCluster = new Map()
              ks.forEach(kp => {
                const ck = kp.clusterIdx || 0
                if (!byCluster.has(ck)) byCluster.set(ck, [])
                byCluster.get(ck).push(kp)
              })
              const groups = [...byCluster.values()]
              let p = denseP || (focus ? 6.8 : has(4) ? 5.2 : 7.0)
              const gapFactor = denseP ? 0.65 : 0.72
              const vPad = denseP ? 1.2 : 3
              let R = Math.max(1, Math.floor((bh - vPad) / p))
              if (!denseP) {
                for (; p > 1.5; p -= 0.15) {
                  R = Math.max(1, Math.floor((bh - vPad) / p))
                  const need = groups.reduce((t, a) => t + Math.ceil(a.length / R), 0) * p + Math.max(0, groups.length - 1) * p * gapFactor
                  if (need <= kw) break
                }
              }
              const top = y + (bh - R * p) / 2
              let cx = kx
              groups.forEach((a, gi) => {
                if (gi && a.length) cx += p * gapFactor
                a.forEach((k, t) => {
                  put(k, cx + Math.floor(t / R) * p + p / 2, top + (t % R) * p + p / 2, Math.max(0.85, p * 0.34), 0)
                })
                cx += Math.ceil(a.length / R) * p
              })
            }
          }
          y += bh
        })
        st.mods.push({ mod: m.mod, label: m.label, y0, y1: y })
      })
    }

    function layout() {
      const vis = st.fset
      const on = n => has(n.layer) && (!vis || vis.has(n))
      const X = st.X
      const focus = !!vis
      const wide = st.mode.cols.length < 8
      st.H = st.Hfull - (focus ? 46 / st.k0 : 0)
      const H = st.H
      st.nodes.forEach(n => { if (!on(n)) n.to = Object.assign({}, n.to, { a: 0 }) })
      st.nodes.forEach(n => { n.chip = false })

      ;[1, 3, 4].forEach(li => {
        if (!has(li)) return
        const list = st.L[li].filter(on)
        if (!list.length) return
        let u = 0
        let pg = null
        list.forEach(n => {
          if (li === 1 && pg !== null && n.chain !== pg) u += 0.35
          n._u = u
          u += 1
          pg = n.chain
        })
        const maxSlot = focus ? 74 : wide ? 88 : Math.max(66, (H * 0.84) / Math.max(1, u))
        const slot = Math.min(maxSlot, H / u)
        const y0 = (H - slot * u) / 2
        const ph = Math.min(clamp(slot * (list.length >= 16 ? 0.72 : 0.62), 14, wide ? 36 : 34), Math.max(12.5, slot - 3))
        list.forEach(n => put(n, X[li].x + 6, y0 + (n._u + 0.5) * slot - ph / 2, X[li].w - 12, ph))
      })

      if (has(2)) layoutJobs(on, focus, wide)

      if (has(0)) {
        const chains = st.L[0].filter(on)
        const ch = wide ? 56 : 52
        const n = chains.length
        if (n > 0) {
          const idealStep = Math.min(Math.max(ch + 16, (H * 0.84) / n), 148)
          const totalSpan = (n - 1) * idealStep + ch
          const startY = (H - totalSpan) / 2 + ch / 2
          chains.forEach((c, idx) => {
            const ss = c.down.filter(on)
            const segAvg = ss.length ? avgY(ss) : startY + idx * idealStep
            c._y = lerp(startY + idx * idealStep, segAvg, 0.35)
          })
          const minGap = clamp((H - n * ch) / (n + 1), 12, 86)
          for (let i = 1; i < n; i++) {
            chains[i]._y = Math.max(chains[i]._y, chains[i - 1]._y + ch + minGap)
          }
          const curMid = (chains[0]._y + chains[n - 1]._y) / 2
          let shift = H / 2 - curMid
          const minShift = ch / 2 + 8 - chains[0]._y
          const maxShift = H - ch / 2 - 8 - chains[n - 1]._y
          shift = clamp(shift, minShift, Math.max(minShift, maxShift))
          chains.forEach(c => { c._y += shift })
          chains.forEach(c => put(c, X[0].x + 6, c._y - ch / 2, X[0].w - 12, ch))
        }
      }

      if (has(5)) layoutTeach(on, focus)
    }

    /* ---------- 绘制 ---------- */
    const ellC = new Map()
    function ell(ctx, s, w) {
      const key = ctx.font + '|' + Math.round(w) + '|' + s
      let r = ellC.get(key)
      if (r !== undefined) return r
      if (w <= 4) r = ''
      else if (ctx.measureText(s).width <= w) r = s
      else {
        let lo = 0
        let hi = s.length
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1
          if (ctx.measureText(s.slice(0, mid) + '…').width <= w) lo = mid
          else hi = mid - 1
        }
        r = lo ? s.slice(0, lo) + '…' : ''
      }
      if (ellC.size > 6000) ellC.clear()
      ellC.set(key, r)
      return r
    }

    function rr(ctx, x, y, w, h, r) {
      r = Math.max(0, Math.min(r, w / 2, h / 2))
      ctx.beginPath()
      ctx.moveTo(x + r, y)
      ctx.arcTo(x + w, y, x + w, y + h, r)
      ctx.arcTo(x + w, y + h, x, y + h, r)
      ctx.arcTo(x, y + h, x, y, r)
      ctx.arcTo(x, y, x + w, y, r)
      ctx.closePath()
    }

    function wrapCanvas(ctx, s, w) {
      if (ctx.measureText(s).width <= w) return [s]
      let i = s.length
      while (i > 1 && ctx.measureText(s.slice(0, i)).width > w) i--
      const cut = ['与', '和', '及'].reduce((b, ch) => {
        const j = s.indexOf(ch)
        return j > 0 && j < i && s.length - j - 1 <= i ? j + 1 : b
      }, i)
      return [s.slice(0, cut), ell(ctx, s.slice(cut), w)]
    }

    const ZONE_EMPTY_META = {
      industry: {
        title: '暂无产业图谱数据',
        desc: '暂未配置产业链、产业环节与岗位数据',
        defaultLayer: 0,
        icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="6" height="6" rx="1.5"/><rect x="15" y="4" width="6" height="6" rx="1.5"/><rect x="9" y="14" width="6" height="6" rx="1.5"/><path d="M6 10v2.5A1.5 1.5 0 0 0 7.5 14h9a1.5 1.5 0 0 0 1.5-1.5V10M12 14v0"/></svg>',
      },
      major: {
        title: '暂无专业图谱数据',
        desc: '当前未匹配培养方案数据，暂无培养目标与毕业要求',
        defaultLayer: 3,
        icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 7.5 12 12l9-4.5L12 3Z"/><path d="M7 10.2V15c0 1.66 2.24 3 5 3s5-1.34 5-3v-4.8"/><path d="M21 7.5v6"/></svg>',
      },
      course: {
        title: '暂无课程图谱数据',
        desc: '暂未配置课程体系、课程目标与知识点数据',
        defaultLayer: 5,
        icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22.5V5.5Z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 2.5V5.5Z"/></svg>',
      },
    }

    function activeEmptyZones() {
      if (st.mode.empty) return []
      const out = []
      const X = st.X
      if (st.mode.parts.includes('industry') && isPartEmpty('industry') && X[0] && X[2]) {
        out.push({ key: 'industry', x0: X[0].x, x1: X[2].x + X[2].w })
      }
      if (st.mode.parts.includes('major') && isPartEmpty('major') && X[3] && X[4]) {
        out.push({ key: 'major', x0: X[3].x, x1: X[4].x + X[4].w })
      }
      const tc = teachCols()
      if (has(5) && isPartEmpty('course') && tc.length && X[tc[0]] && X[tc[tc.length - 1]]) {
        out.push({ key: 'course', x0: X[tc[0]].x, x1: X[tc[tc.length - 1]].x + X[tc[tc.length - 1]].w })
      }
      return out
    }

    let zoneEmptySig = ''
    function syncZoneEmpties() {
      if (!zoneEmptiesEl) return
      const zones = activeEmptyZones()
      if (!zones.length) {
        zoneEmptiesEl.hidden = true
        if (zoneEmptySig) {
          zoneEmptiesEl.innerHTML = ''
          zoneEmptySig = ''
        }
        return
      }
      const showActions = Boolean(editable && st.editing)
      const sig = zones.map(z => z.key).join(',') + '|' + Number(showActions)
      if (sig !== zoneEmptySig) {
        zoneEmptySig = sig
        zoneEmptiesEl.innerHTML = zones.map(z => {
          const meta = ZONE_EMPTY_META[z.key]
          const actions = showActions
            ? `<div class="mpr-ze-actions">` +
                `<button type="button" class="pri" data-mpr-ze="ai">${ICON_AI}<span>AI 生成</span></button>` +
                `<button type="button" data-mpr-ze="import">${ICON_IMPORT}<span>模板导入</span></button>` +
                `<button type="button" data-mpr-ze="add" data-layer="${meta.defaultLayer}">+ 手动添加</button>` +
              `</div>`
            : ''
          return (
            `<div class="mpr-zone-empty" data-zone="${z.key}" role="region" aria-label="${esc(meta.title)}">` +
              `<div class="mpr-ze-card">` +
                `<span class="mpr-ze-icon">${meta.icon}</span>` +
                `<strong>${esc(meta.title)}</strong>` +
                `<p>${esc(meta.desc)}</p>` +
                actions +
              `</div>` +
            `</div>`
          )
        }).join('')
      }
      zoneEmptiesEl.hidden = false
      const { k, tx, ty, H } = st
      const top = (-PADY * 0.65) * k + ty
      const height = Math.max(120, (H + PADY * 1.3) * k)
      zones.forEach(z => {
        const el = zoneEmptiesEl.querySelector(`.mpr-zone-empty[data-zone="${z.key}"]`)
        if (!el) return
        el.style.left = `${z.x0 * k + tx - 2}px`
        el.style.width = `${Math.max(120, (z.x1 - z.x0) * k + 4)}px`
        el.style.top = `${top}px`
        el.style.height = `${height}px`
      })
    }

    function lanes() {
      const out = []
      const X = st.X
      const indEmpty = st.mode.parts.includes('industry') && isPartEmpty('industry')
      const majEmpty = st.mode.parts.includes('major') && isPartEmpty('major')
      const crsEmpty = has(5) && isPartEmpty('course')
      ;[0, 1, 2].forEach(c => { if (has(c) && !indEmpty) out.push([X[c].x, X[c].w]) })
      ;[3, 4].forEach(c => { if (has(c) && !majEmpty) out.push([X[c].x, X[c].w]) })
      const t = teachCols()
      if (t.length && !crsEmpty) out.push([X[t[0]].x, X[t[t.length - 1]].x + X[t[t.length - 1]].w - X[t[0]].x])
      return out
    }

    function drawLanes() {
      const { ctx, X, H, k } = st
      const y0 = -PADY * 0.65
      const y1 = H + PADY * 0.65
      const ls = lanes()
      ctx.save()
      ctx.shadowColor = TH.laneSh
      ctx.shadowBlur = 14 * k
      ctx.shadowOffsetY = 3 * k
      ctx.fillStyle = TH.lane
      ls.forEach(([x, w]) => { rr(ctx, x - 2, y0, w + 4, y1 - y0, 11); ctx.fill() })
      ctx.restore()
      ctx.strokeStyle = TH.laneLine
      ctx.lineWidth = 1 / k
      ls.forEach(([x, w]) => { rr(ctx, x - 2, y0, w + 4, y1 - y0, 11); ctx.stroke() })
      if (!(has(5) && isPartEmpty('course'))) {
        ctx.setLineDash([3 / k, 4 / k])
        ctx.strokeStyle = TH.laneDash
        ;[6, 7].forEach(i => {
          if (!has(i) || !has(i - 1)) return
          const x = X[i].x - 4
          ctx.beginPath()
          ctx.moveTo(x, y0 + 8)
          ctx.lineTo(x, y1 - 8)
          ctx.stroke()
        })
        ctx.setLineDash([])
      }
    }

    function ends(a, b) {
      const A = a.cur
      const B = b.cur
      const x1 = A.x + A.w
      const y1 = A.y + A.h / 2
      if (b.layer === 5) return [x1, y1, st.X[5].x + 1, st.detail ? B.y + B.h / 2 : B.y + B.h / 2]
      return [x1, y1, B.x, B.y + B.h / 2]
    }

    function curve(path, p) {
      const dx = (p[2] - p[0]) * 0.5
      path.moveTo(p[0], p[1])
      path.bezierCurveTo(p[0] + dx, p[1], p[2] - dx, p[3], p[2], p[3])
    }

    function drawLinks() {
      const { ctx, k } = st
      const hl = st.hl
      const foc = !!st.fset
      const base = new Path2D()
      const strong = []
      for (let li = 0; li <= 4; li++) {
        if (!has(li)) continue
        for (const a of st.L[li]) {
          if (a.cur.a < 0.05) continue
          for (const b of downOf(a)) {
            if (!has(b.layer) || b.cur.a < 0.05) continue
            const on = hl ? ((hl.up.has(a) && hl.up.has(b)) || (hl.dn.has(a) && hl.dn.has(b))) : foc
            if (on) strong.push([a, b])
            else curve(base, ends(a, b))
          }
        }
      }
      ctx.globalAlpha = 1
      ctx.lineWidth = 1 / k
      ctx.strokeStyle = hl ? TH.linkDim : TH.link
      ctx.stroke(base)
      const al = (hl ? 0.78 : 0.5) * (TH.dk ? 1.15 : 1)
      ctx.lineWidth = (hl ? 1.6 : 1.25) / k
      strong.forEach(([a, b]) => {
        const p = ends(a, b)
        const g = ctx.createLinearGradient(p[0], 0, p[2], 0)
        g.addColorStop(0, hexA(LC[a.layer], al))
        g.addColorStop(1, hexA(LC[b.layer], al))
        ctx.globalAlpha = Math.min(a.cur.a, b.cur.a)
        ctx.strokeStyle = g
        const path = new Path2D()
        curve(path, p)
        ctx.stroke(path)
      })
      ctx.globalAlpha = 1
    }

    // 教学区展开态的「课程目标 <-> 知识点」多对多曲线（聚焦目标/知识点时常显，聚焦课程时悬停任一目标或知识点即时连线）
    function drawTeachManyToManyLinks() {
      if (!st.detail || !has(6) || !has(7)) return
      const { ctx, k } = st
      const f = st.focus
      const hv = st.hover
      const pairs = []
      if (hv && hv.layer === 6) {
        hv.down.forEach(kp => { if (kp.layer === 7 && kp.cur.a > 0.3) pairs.push([hv, kp]) })
      } else if (hv && hv.layer === 7) {
        hv.up.forEach(co => { if (co.layer === 6 && co.cur.a > 0.3) pairs.push([co, hv]) })
      } else if (f && f.layer === 6) {
        f.down.forEach(kp => { if (kp.layer === 7 && kp.cur.a > 0.3) pairs.push([f, kp]) })
      } else if (f && f.layer === 7) {
        f.up.forEach(co => { if (co.layer === 6 && co.cur.a > 0.3) pairs.push([co, f]) })
      }
      if (!pairs.length) return
      const alpha = pairs.length > 25 ? (TH.dk ? 0.42 : 0.32) : (TH.dk ? 0.72 : 0.62)
      ctx.save()
      ctx.lineWidth = (pairs.length > 25 ? 1.05 : 1.45) / k
      pairs.forEach(([co, kp]) => {
        const p = [co.cur.x + co.cur.w, co.cur.y + co.cur.h / 2, kp.cur.x - 4, kp.cur.y]
        const g = ctx.createLinearGradient(p[0], 0, p[2], 0)
        g.addColorStop(0, hexA(LC[6], alpha))
        g.addColorStop(1, hexA(LC[7], alpha))
        ctx.globalAlpha = Math.min(co.cur.a, kp.cur.a)
        ctx.strokeStyle = g
        const path = new Path2D()
        curve(path, p)
        ctx.stroke(path)
      })
      ctx.restore()
    }

    function drawGroups() {
      const { ctx, k } = st
      const col = LC[2]
      for (const g of st.G) {
        const c = g.cur
        if (c.a < 0.02) continue
        const e = em(g)
        const sel = isSel(g)
        const js = g.down.filter(j => j.cur.a > 0.02)
        const padT = c.h < 16 ? 2 : 3
        const padB = c.h < 16 ? 3 : 5
        const bottom = js.length ? Math.max(...js.map(j => j.cur.y + j.cur.h)) + padB : c.y + c.h + 3
        ctx.globalAlpha = c.a * (e === 0 ? 0.4 : 1)
        rr(ctx, c.x - 3, c.y - padT, c.w + 6, bottom - c.y + padT, 8)
        ctx.fillStyle = mix(col, TH.dk ? 0.92 : 0.96)
        ctx.fill()
        ctx.lineWidth = (e === 2 || sel ? 1.2 : 1) / k
        ctx.strokeStyle = e === 2 || sel ? hexA(col, TH.dk ? 0.55 : 0.42) : mix(col, 0.82)
        ctx.stroke()
        rr(ctx, c.x, c.y, c.w, c.h, 5.5)
        if (sel) {
          const gr = ctx.createLinearGradient(c.x, c.y, c.x + c.w, c.y + c.h)
          gr.addColorStop(0, mix(col, 0.08))
          gr.addColorStop(1, tone(col, 0.12))
          ctx.fillStyle = gr
        } else {
          ctx.fillStyle = e === 2 ? mix(col, 0.74) : mix(col, 0.86)
        }
        ctx.fill()
        const cy = c.y + c.h / 2
        const n = g.down.length
        const fs = c.h >= 21 ? 11.2 : c.h >= 16 ? 10.4 : c.h >= 13 ? 9.6 : 8.8
        ctx.font = `600 ${fs}px ${FONT}`
        ctx.textBaseline = 'middle'
        ctx.textAlign = 'left'
        ctx.fillStyle = sel ? '#fff' : tone(col, 0.34)
        const cw = 22
        const avail = c.w - 13 - cw
        let nm = g.name
        if (ctx.measureText(nm).width > avail) nm = nm.replace(/岗位群$/, '')
        ctx.fillText(ell(ctx, nm, avail), c.x + 7, cy + 0.5)
        ctx.font = `500 ${Math.max(8, fs - 1)}px ${FONT}`
        ctx.textAlign = 'right'
        ctx.fillStyle = sel ? 'rgba(255,255,255,.88)' : tone(col, 0.16)
        ctx.fillText(`${n}岗`, c.x + c.w - 6, cy + 0.5)
      }
      ctx.globalAlpha = 1
    }

    function drawPills() {
      const { ctx, k } = st
      const wide = st.mode.cols.length < 8
      for (let li = 0; li <= 4; li++) {
        if (!has(li)) continue
        if (li === 2 && st.hasGroups) drawGroups()
        for (const n of st.L[li]) {
          const c = n.cur
          if (c.a < 0.02) continue
          const col = LC[li]
          const e = em(n)
          const sel = isSel(n)
          const solid = li === 0 || sel
          ctx.globalAlpha = c.a * (e === 0 ? 0.32 : 1)
          rr(ctx, c.x, c.y, c.w, c.h, li === 0 ? 10 : Math.min(8, c.h / 2))
          if (solid) {
            const g = ctx.createLinearGradient(c.x, c.y, c.x + c.w, c.y + c.h)
            if (li === 0 && TH.dk) {
              const stops = sel ? TH.chainFillSel : e === 2 ? TH.chainFillHi : TH.chainFill
              g.addColorStop(0, stops[0])
              g.addColorStop(1, stops[1])
              ctx.fillStyle = g
              ctx.fill()
              ctx.lineWidth = (sel ? 2.6 : e === 2 ? 1.3 : 1) / k
              ctx.strokeStyle = sel ? TH.chainStrokeSel : e === 2 ? TH.chainStrokeHi : TH.chainStroke
              ctx.stroke()
            } else {
              g.addColorStop(0, mix(col, 0.1))
              g.addColorStop(1, tone(col, 0.12))
              ctx.fillStyle = g
              ctx.fill()
              if (sel) {
                ctx.lineWidth = 3 / k
                ctx.strokeStyle = hexA(col, 0.22)
                ctx.stroke()
              }
            }
          } else {
            ctx.fillStyle = li === 2 && st.hasGroups
              ? (e === 2 ? mix(col, 0.86) : TH.card)
              : (e === 2 ? mix(col, 0.84) : mix(col, 0.935))
            ctx.fill()
            ctx.lineWidth = (e === 2 ? 1.3 : 1) / k
            ctx.strokeStyle = e === 2 ? col : mix(col, 0.74)
            ctx.stroke()
          }
          const fs = c.h >= 28 && wide ? 12.5 : c.h >= 22 ? 12 : c.h >= 17 ? 11.2 : c.h >= 14 ? 10.2 : 9.3
          const cy = c.y + c.h / 2
          ctx.textBaseline = 'middle'
          if (li === 0) {
            ctx.font = `600 ${wide ? 12.5 : 11.5}px ${FONT}`
            ctx.fillStyle = TH.dk ? (sel ? TH.chainTextSel : e === 2 ? TH.chainTextHi : TH.chainText) : '#fff'
            ctx.textAlign = 'center'
            const lines = wrapCanvas(ctx, n.name, c.w - 14)
            lines.forEach((s, i) => ctx.fillText(s, c.x + c.w / 2, cy + (i - (lines.length - 1) / 2) * (wide ? 16 : 15)))
            continue
          }
          let tx0
          if (li >= 3) {
            const badgeStr = String(n.num || '')
            if (badgeStr.length > 2) {
              const bw = 24
              const bh = Math.min(15, c.h - 4)
              rr(ctx, c.x + 5, cy - bh / 2, bw, bh, bh / 2)
              ctx.fillStyle = sel ? '#fff' : col
              ctx.fill()
              ctx.font = `600 9px ${FONT}`
              ctx.fillStyle = sel ? col : '#fff'
              ctx.textAlign = 'center'
              ctx.fillText(badgeStr, c.x + 5 + bw / 2, cy + 0.5)
              tx0 = c.x + 33
            } else {
              const r = Math.max(4.5, Math.min(7.2, c.h / 2 - 1.6))
              const bx = c.x + r + 4.5
              ctx.beginPath()
              ctx.arc(bx, cy, r, 0, Math.PI * 2)
              ctx.fillStyle = sel ? '#fff' : col
              ctx.fill()
              const badgeFs = badgeStr.length >= 2 ? Math.min(8.5, Math.max(7.2, r * 1.18)) : (r > 6.4 ? 9.4 : 8.2)
              ctx.font = `600 ${badgeFs}px ${FONT}`
              ctx.fillStyle = sel ? col : '#fff'
              ctx.textAlign = 'center'
              ctx.fillText(badgeStr, bx, cy + 0.5)
              tx0 = bx + r + 4.5
            }
          } else {
            const dr = c.h < 15 ? 1.8 : 2.3
            const dx = c.h < 15 ? 6.5 : 8
            ctx.beginPath()
            ctx.arc(c.x + dx, cy, dr, 0, Math.PI * 2)
            ctx.fillStyle = sel ? '#fff' : col
            ctx.fill()
            tx0 = c.x + dx + dr + 4
          }
          ctx.font = `${e === 2 || sel ? 500 : 400} ${fs}px ${FONT}`
          ctx.textAlign = 'left'
          ctx.fillStyle = sel ? '#fff' : e === 2 ? TH.ink1 : TH.ink2
          ctx.fillText(ell(ctx, n.name, c.x + c.w - 5 - tx0), tx0, cy + 0.5)
        }
      }
      ctx.globalAlpha = 1
    }

    function drawTeach() {
      const { ctx, k, X } = st
      const det = st.detail
      const c5 = LC[5]
      const tc = teachCols()
      const last = tc[tc.length - 1]
      st.mods.forEach(m => {
        const h = m.y1 - m.y0
        const fullLabel = m.label || ''
        const shortLabel = shortModuleLabel(fullLabel)
        const lh = Math.min(12.5, Math.max(9.5, (h - 4) / Math.max(1, fullLabel.length)))
        const maxC = Math.floor((h - 3) / lh)
        const s = fullLabel.length <= maxC
          ? fullLabel
          : shortLabel.length <= maxC
            ? shortLabel
            : maxC >= 2
              ? shortLabel.slice(0, maxC)
              : ''
        ctx.globalAlpha = 1
        ctx.fillStyle = mix(c5, 0.55)
        rr(ctx, X[5].x + 17, m.y0 + 1, 2.5, Math.max(2, h - 2), 1.2)
        ctx.fill()
        if (s) {
          const mfs = lh < 11 ? 9.5 : 10.5
          ctx.font = `500 ${mfs}px ${FONT}`
          ctx.fillStyle = tone(c5, 0.28)
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          const y0 = m.y0 + h / 2 - ((s.length - 1) * lh) / 2
          ;[...s].forEach((ch, i) => ctx.fillText(ch, X[5].x + 8.5, y0 + i * lh))
        }
      })

      const rowW = X[last].x + X[last].w - X[5].x - 26
      for (const c of st.L[5]) {
        const p = c.cur
        if (p.a < 0.02) continue
        const e = em(c)
        const sel = isSel(c)
        ctx.globalAlpha = p.a * (e === 0 ? 0.35 : 1)
        if (e === 2 || sel) {
          ctx.fillStyle = mix(c5, sel ? 0.86 : 0.925)
          rr(ctx, X[5].x + 22, p.y + 0.5, rowW, Math.max(1, p.h - 1), Math.min(6, p.h / 2))
          ctx.fill()
        }
        const fs = det ? 12 : clamp(p.h - 1.1, 7.6, has(6) ? 11.8 : 12.2)
        const cy = p.y + p.h / 2
        if (det || p.h * k >= 7.0) {
          ctx.font = `${e === 2 || sel || det ? 500 : 400} ${fs}px ${FONT}`
          ctx.fillStyle = sel ? tone(c5, 0.3) : e === 2 ? TH.ink1 : TH.ink2
          ctx.textAlign = 'left'
          ctx.textBaseline = 'middle'
          ctx.fillText(ell(ctx, c.name, p.w - 28), p.x + 2, cy + 0.25)
          if (p.h * k >= 7.4) {
            ctx.font = `${Math.max(7, fs - 1.2)}px ${FONT}`
            ctx.fillStyle = TH.mute
            ctx.textAlign = 'right'
            ctx.fillText(has(7) || !has(4) ? String(c.kpN) : `${c.up.filter(u => u.layer === 4).length} 项要求`, p.x + p.w - 2, cy + 0.25)
          }
        } else {
          ctx.fillStyle = mix(c5, e === 2 ? 0.4 : 0.76)
          rr(ctx, p.x + 2, p.y + p.h * 0.3, Math.min(p.w - 30, 10 + c.name.length * 6.5), Math.max(1.2, p.h * 0.38), 1)
          ctx.fill()
        }
      }

      // 先画多对多连线，再绘制目标与知识点节点以保持文字清晰无遮挡
      drawTeachManyToManyLinks()

      if (has(6)) {
        for (const g of st.L[6]) {
          const p = g.cur
          if (p.a < 0.02) continue
          const e = em(g)
          const sel = isSel(g)
          const col = LC[6]
          ctx.globalAlpha = p.a * (e === 0 ? 0.32 : 1)
          if (det || g.chip) {
            rr(ctx, p.x, p.y, p.w, p.h, 5)
            ctx.fillStyle = sel ? col : e === 2 ? mix(col, 0.74) : mix(col, 0.9)
            ctx.fill()
            if (e === 2 && !sel) {
              ctx.lineWidth = 1.2 / k
              ctx.strokeStyle = col
              ctx.stroke()
            }
            const fs = p.h < 16 ? 10 : 11
            ctx.font = `500 ${fs}px ${FONT}`
            ctx.fillStyle = sel ? '#fff' : tone(col, 0.32)
            ctx.textBaseline = 'middle'
            if (det && p.w >= 72) {
              ctx.textAlign = 'left'
              ctx.fillText(ell(ctx, objDisplayName(g), p.w - 38), p.x + 7, p.y + p.h / 2 + 0.5)
              ctx.font = `500 ${fs - 1}px ${FONT}`
              ctx.fillStyle = sel ? 'rgba(255,255,255,.85)' : TH.mute
              ctx.textAlign = 'right'
              ctx.fillText(`${g.down.filter(x => x.layer === 7).length}点`, p.x + p.w - 6, p.y + p.h / 2 + 0.5)
            } else {
              ctx.textAlign = 'center'
              ctx.fillText(ell(ctx, objDisplayName(g), p.w - 8), p.x + p.w / 2, p.y + p.h / 2 + 0.5)
            }
          } else {
            ctx.beginPath()
            ctx.arc(p.x, p.y, p.w, 0, Math.PI * 2)
            ctx.fillStyle = sel || e === 2 ? col : mix(col, 0.45)
            ctx.fill()
          }
        }
      }

      if (!has(7)) {
        ctx.globalAlpha = 1
        return
      }
      const buckets = new Map()
      const col7 = LC[7]
      for (const n of st.L[7]) {
        const p = n.cur
        if (p.a < 0.02) continue
        const e = em(n)
        const cIdx = n.clusterIdx || 0
        const col = isSel(n) || e === 2 ? col7 : e === 0 ? TH.kpDim : (cIdx % 2 ? TH.kpA : TH.kpB)
        const key = col + '|' + (p.a > 0.98 ? 1 : Math.round(p.a * 20) / 20)
        let b = buckets.get(key)
        if (!b) buckets.set(key, (b = new Path2D()))
        b.moveTo(p.x + p.w, p.y)
        b.arc(p.x, p.y, p.w, 0, Math.PI * 2)
      }
      buckets.forEach((path, key) => {
        const i = key.indexOf('|')
        ctx.globalAlpha = +key.slice(i + 1)
        ctx.fillStyle = key.slice(0, i)
        ctx.fill(path)
      })
      if (det) {
        const cw = st.cellW || CELL
        const dlh = st.detLH || LH
        const kpFs = dlh < 15 ? 10.2 : 11
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        for (const n of st.L[7]) {
          const p = n.cur
          if (p.a < 0.02) continue
          const e = em(n)
          ctx.globalAlpha = p.a * (e === 0 ? 0.32 : 1)
          ctx.fillStyle = isSel(n) ? tone(col7, 0.2) : e === 2 || n.level === 1 ? TH.ink : TH.ink3
          ctx.font = (e === 2 || n.level === 1 ? '600 ' : '') + `${kpFs}px ${FONT}`
          ctx.fillText(ell(ctx, n.short, p.h), p.x + 5.5, p.y + 0.5)
        }
        const s = st.focus
        if (s && s.layer === 7 && s.cur.a > 0.5) {
          ctx.globalAlpha = 1
          ctx.strokeStyle = col7
          ctx.lineWidth = 1.4 / k
          rr(ctx, s.cur.x - 5, s.cur.y - dlh / 2 + 1, cw - 4, dlh - 2, 4)
          ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
    }

    function cntText(i) {
      const vis = st.fset
      const f = a => (vis ? a.filter(n => vis.has(n)).length : a.length)
      if (i === 2 && st.hasGroups) {
        return vis ? `${f(st.L[2])}/${st.L[2].length}` : `${st.G.length}群·${st.L[2].length}岗`
      }
      return vis ? `${f(st.L[i])}/${st.L[i].length}` : String(st.L[i].length)
    }

    function drawHeader() {
      const { ctx, dpr, k, tx, X, sw } = st
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalAlpha = 1
      ctx.fillStyle = TH.head
      ctx.fillRect(0, 0, sw, HEAD)
      ctx.fillStyle = TH.headLine
      ctx.fillRect(0, HEAD - 1, sw, 1)

      ZONES.forEach(z => {
        const cs = st.mode.cols.filter(c => c >= z.a && c <= z.b)
        if (!cs.length) return
        const a = cs[0]
        const b = cs[cs.length - 1]
        const x0 = X[a].x * k + tx
        const x1 = (X[b].x + X[b].w) * k + tx
        const col = LC[Math.round((z.a + z.b) / 2)]
        ctx.font = `600 11.5px ${FONT}`
        ctx.fillStyle = lit(col, 0.25)
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        ctx.fillText(z.name, x0 + 2, 15)
        const tw = ctx.measureText(z.name).width
        const g = ctx.createLinearGradient(x0, 0, x1, 0)
        g.addColorStop(0, hexA(LC[a], 0.45))
        g.addColorStop(1, hexA(LC[b], 0.45))
        ctx.fillStyle = g
        ctx.fillRect(x0 + tw + 10, 15, Math.max(0, x1 - x0 - tw - 12), 1.2)
      })

      if (st.mode.bridge) {
        const a = (X[2].x + X[2].w) * k + tx
        const b = X[5].x * k + tx
        const cx = (a + b) / 2
        if (b - a >= 76) {
          ctx.font = `500 10.5px ${FONT}`
          ctx.fillStyle = TH.mute
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(hasMajorData() ? '经培养目标、' : '课岗关系', cx, 34)
          ctx.fillText(hasMajorData() ? '毕业要求关联' : '直接关联', cx, 48)
        }
      }

      const vis = st.fset
      const showAdd = Boolean(editable && st.editing && !st.mode.empty)
      st.headerAddBtns = []
      st.mode.cols.forEach(i => {
        const l = LAYERS[i]
        const x = X[i].x * k + tx
        const w = X[i].w * k
        const col = LC[i]
        if (x + w < 0 || x > sw) return
        rr(ctx, x, 27, w, 27, 8)
        ctx.fillStyle = mix(col, 0.9)
        ctx.fill()
        const compact = w < 104
        const bx = compact ? 10 : 12
        const tx_ = compact ? 20 : 24
        ctx.beginPath()
        ctx.arc(x + bx, 40.5, compact ? 6.5 : 7.5, 0, Math.PI * 2)
        ctx.fillStyle = col
        ctx.fill()
        ctx.font = `600 ${compact ? 9 : 10}px ${FONT}`
        ctx.fillStyle = '#fff'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(String(i + 1), x + bx, 41)
        const addR = compact ? 7.5 : 8.5
        const addPad = showAdd ? addR * 2 + 8 : 0
        let cnt = cntText(i)
        ctx.font = `500 ${compact ? 10.5 : 11}px ${FONT}`
        if (i === 2 && st.hasGroups && !vis && ctx.measureText(cnt).width > (w - addPad) * 0.48) {
          cnt = `${st.L[2].length}岗`
        }
        const cw = ctx.measureText(cnt).width
        const showCnt = tx_ + 36 + cw + 8 + addPad <= w
        const nameMaxW = showCnt ? w - tx_ - cw - 10 - addPad : w - tx_ - 6 - addPad
        ctx.font = `600 ${compact ? 11 : 12}px ${FONT}`
        ctx.textAlign = 'left'
        ctx.fillStyle = tone(col, 0.3)
        ctx.fillText(ell(ctx, l.name, nameMaxW), x + tx_, 41)
        if (showCnt) {
          ctx.font = `500 ${compact ? 10.5 : 11}px ${FONT}`
          ctx.fillStyle = vis ? tone(col, 0.2) : TH.mute
          ctx.textAlign = 'right'
          ctx.fillText(cnt, x + w - 6 - addPad, 41)
        }
        if (showAdd) {
          const ax = x + w - addR - 5
          const ay = 40.5
          const hovered = st.hoverAddLayer === i
          st.headerAddBtns.push({ layer: i, x: ax, y: ay, r: addR, rx: x, ry: 27, rw: w, rh: 27 })
          ctx.beginPath()
          ctx.arc(ax, ay, addR, 0, Math.PI * 2)
          ctx.fillStyle = hovered ? col : TH.card
          ctx.fill()
          ctx.lineWidth = 1.2
          ctx.strokeStyle = hovered ? col : hexA(col, 0.55)
          ctx.stroke()
          ctx.strokeStyle = hovered ? '#fff' : col
          ctx.lineWidth = 1.5
          ctx.lineCap = 'round'
          const arm = addR * 0.42
          ctx.beginPath()
          ctx.moveTo(ax - arm, ay)
          ctx.lineTo(ax + arm, ay)
          ctx.moveTo(ax, ay - arm)
          ctx.lineTo(ax, ay + arm)
          ctx.stroke()
        }
      })
    }

    function draw() {
      if (!st.ctx || st.sw < 50) return
      const { ctx, dpr, sw, sh, k, tx, ty } = st
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = TH.bg
      ctx.fillRect(0, 0, sw, sh)
      if (st.mode.empty) {
        syncZoneEmpties()
        return
      }
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, HEAD, sw, sh - HEAD)
      ctx.clip()
      ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * tx, dpr * (HEAD + ty))
      drawLanes()
      drawLinks()
      drawPills()
      if (has(5)) drawTeach()
      ctx.restore()
      ctx.globalAlpha = 1
      drawHeader()
      syncZoneEmpties()
    }

    let raf = 0
    const req = () => {
      if (st.anim || raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        draw()
      })
    }

    function snap() {
      st.nodes.forEach(n => {
        n.cur = Object.assign({}, n.to)
        n.from = null
      })
    }

    const reducedMotion = () => Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)

    function animate(cam, dur = 560) {
      if (reducedMotion()) {
        snap()
        if (cam) Object.assign(st, cam)
        draw()
        return
      }
      st.nodes.forEach(n => {
        n.from = Object.assign({}, n.cur)
        if (n.from.a < 0.02 && n.to.a > 0) n.from = Object.assign({}, n.to, { a: 0 })
        else if (n.to.a === 0) n.to = Object.assign({}, n.cur, { a: 0 })
      })
      st.cam0 = { k: st.k, tx: st.tx, ty: st.ty }
      st.camT = cam || null
      st.t0 = performance.now()
      st.dur = dur
      if (!st.anim) {
        st.anim = true
        requestAnimationFrame(step)
      }
    }

    function step(now) {
      if (events.signal.aborted) return
      const t = clamp((now - st.t0) / st.dur, 0, 1)
      const e = ease(t)
      for (const n of st.nodes) {
        const f = n.from
        if (!f) continue
        const to = n.to
        const c = n.cur
        c.x = lerp(f.x, to.x, e)
        c.y = lerp(f.y, to.y, e)
        c.w = lerp(f.w, to.w, e)
        c.h = lerp(f.h, to.h, e)
        c.a = lerp(f.a, to.a, e)
      }
      if (st.camT) {
        st.k = lerp(st.cam0.k, st.camT.k, e)
        st.tx = lerp(st.cam0.tx, st.camT.tx, e)
        st.ty = lerp(st.cam0.ty, st.camT.ty, e)
      }
      draw()
      if (t < 1) requestAnimationFrame(step)
      else {
        st.anim = false
        st.nodes.forEach(n => { n.from = null })
        st.camT = null
      }
    }

    const fitCam = () => ({ k: st.k0, tx: 0, ty: PADY })

    /* ---------- 命中测试与提示 ---------- */
    function hitHeaderAdd(mx, my) {
      if (!editable || !st.editing || st.mode.empty || my > HEAD) return -1
      for (const b of st.headerAddBtns) {
        if (Math.hypot(mx - b.x, my - b.y) <= b.r + 4) return b.layer
        if (b.rw && mx >= b.rx && mx <= b.rx + b.rw && my >= b.ry && my <= b.ry + b.rh) return b.layer
      }
      return -1
    }

    function hit(mx, my) {
      if (my < HEAD || !st.nodes.length) return null
      const wx = (mx - st.tx) / st.k
      const wy = (my - HEAD - st.ty) / st.k
      const X = st.X
      const tol = 3 / st.k
      const inR = t => t.a > 0.5 && wy >= t.y - tol && wy <= t.y + t.h + tol && wx >= t.x - tol && wx <= t.x + t.w + tol
      for (let li = 0; li <= 4; li++) {
        if (!has(li)) continue
        const c = X[li]
        if (wx < c.x - tol || wx > c.x + c.w + tol) continue
        if (li === 2 && st.hasGroups) {
          const g = st.G.find(n => inR(n.cur))
          if (g) return g
        }
        return st.L[li].find(n => inR(n.cur)) || null
      }
      if (!has(5)) return null
      const last = teachCols().pop()
      if (wx < X[5].x || wx > X[last].x + X[last].w) return null
      const course = st.L[5].find(c => c.cur.a > 0.5 && wy >= c.cur.y && wy < c.cur.y + c.cur.h)
      if (!course || !has(6) || wx < X[6].x - 4) return course || null
      const near = (list, d0) => {
        let best = null
        let bd = d0
        list.forEach(n => {
          const p = n.cur
          if (p.a < 0.5) return
          const d = Math.hypot(wx - p.x, wy - p.y)
          if (d < bd) { bd = d; best = n }
        })
        return best
      }
      if (!has(7) || wx < X[7].x - 4) {
        const gs = course.rowCobjs
        if (st.detail || gs.some(g => g.chip)) {
          return gs.find(g => g.cur.a > 0.5 && wy >= g.cur.y - 2 && wy <= g.cur.y + g.cur.h + 2 && wx >= g.cur.x - 2 && wx <= g.cur.x + g.cur.w + 2) || course
        }
        return near(gs, Math.max(8 / st.k, 7)) || course
      }
      const ks = course.rowKps
      if (st.detail) {
        const dlh = st.detLH || LH
        return ks.find(n => n.cur.a > 0.5 && wx >= n.cur.x - 5 && wx <= n.cur.x + n.cur.h + 6 && Math.abs(wy - n.cur.y) <= dlh / 2) || course
      }
      return near(ks, Math.max(6 / st.k, ks[0] ? ks[0].cur.w * 2.2 : 4)) || course
    }

    function tipHtml(n) {
      const c = (a, i) => `${a.length} ${LAYERS[i].unit}${LAYERS[i].item || LAYERS[i].name}`
      const nm = n.layer === 3
        ? `${n.code ? n.code + ' ' : ''}${n.name}`
        : n.layer === 4
          ? `${n.code || n.num} ${n.name}`
          : n.layer === 6
            ? objFullName(n)
            : n.name
      let s
      if (n.grp) {
        s = `包含 ${n.down.length} 个岗位：${n.down.map(j => j.name).join('、')}${n.up.length ? ` · 来自 ${c(n.up, 1)}` : ''}`
      } else {
        switch (n.layer) {
          case 0:
            s = `包含 ${c(n.down, 1)}`
            break
          case 1:
            s = `${n.up[0] ? `属于「${n.up[0].name}」· ` : ''}对应 ${n.down.length} 个${st.hasGroups ? '岗位群' : '岗位'}`
            break
          case 2:
            s = (n.group ? `属于「${n.group.name}」` : '') +
              (has(3) && hasMajorData() ? `${n.group ? ' · ' : ''}对应 ${c(n.down.filter(x => x.layer === 3), 3)}` : isBridgeActive() ? `${n.group ? ' · ' : ''}主要由 ${n.bdown.length} 门课程支撑` : (n.detail || ''))
            break
          case 3:
            s = (has(2) ? `服务 ${n.up.filter(x => x.layer === 2).length} 个岗位 · ` : '') + `对应 ${c(n.down.filter(x => x.layer === 4), 4)}`
            break
          case 4: {
            if (n.reqObjs?.length) {
              const courseCount = new Set(n.reqObjs.map(o => o.course).filter(Boolean)).size
              s = `支撑 ${c(n.up.filter(x => x.layer === 3), 3)} · 关联 ${n.reqObjs.length} 个课程目标（${courseCount} 门课程）`
            } else {
              s = `支撑 ${c(n.up.filter(x => x.layer === 3), 3)} · 由 ${c(n.down.filter(x => x.layer === 5), 5)}支撑`
            }
            break
          }
          case 5:
            s = `${n.modLabel}${n.sem ? ` · ${n.sem}` : ''}` +
              (has(4) && hasMajorData() ? ` · 支撑 ${c(n.up.filter(x => x.layer === 4), 4)}` : isBridgeActive() ? ` · 支撑 ${n.bup.length} 个岗位` : '') +
              ` · ${n.rowCobjs.length} 项课程目标 · ${n.kpN} 个知识点`
            break
          case 6: {
            const linkedKpCount = n.down.filter(x => x.layer === 7).length
            const sharedCount = Math.max(0, linkedKpCount - n.rowKps.length)
            const reqText = n.objReqs?.length ? `关联 ${n.objReqs.length} 项毕业要求 · ` : ''
            s = `${esc(n.desc || n.rawLabel)}<br>${reqText}关联 ${linkedKpCount} 个知识点${sharedCount > 0 ? `（含 ${sharedCount} 个多目标协同知识点）` : ''}`
            break
          }
          default: {
            const objs = n.up.filter(x => x.layer === 6).sort((a, b) => a.idx - b.idx)
            const objText = objs.length ? `支撑 ${objs.length} 项课程目标（${objs.map(o => `目标${o.idx + 1}`).join('、')}）` : ''
            s = [n.course ? n.course.name : '', objText].filter(Boolean).join(' · ')
          }
        }
      }
      return `<i class="tg" style="${tagStyle(n)}">${tagName(n)}</i><b>${esc(nm)}</b><span>${n.layer === 6 ? s : esc(s)}</span>`
    }

    function setHover(n, mx, my) {
      if (n !== st.hover) {
        st.hover = n
        st.hl = n ? lineage(n) : st.sel ? lineage(st.sel) : null
        stage.classList.toggle('hot', !!n)
        if (n) tip.innerHTML = tipHtml(n)
        req()
      }
      tip.classList.toggle('on', !!n)
      if (n) {
        const tw = tip.offsetWidth
        const th = tip.offsetHeight
        let x = mx + 16
        let y = my + 16
        if (x + tw > st.sw - 8) x = mx - tw - 12
        if (y + th > st.sh - 8) y = my - th - 12
        tip.style.transform = `translate(${Math.max(8, x)}px,${Math.max(8, y)}px)`
      }
    }

    function renderFocus() {
      const n = st.focus
      focusBar.classList.toggle('on', Boolean(n) && !st.editing)
      if (n) hint.classList.add('off')
      if (!n) return
      const ftag = $('.mpr-ftag')
      const fname = $('.mpr-fname')
      const flow = $('.mpr-focus .flow')
      ftag.textContent = tagName(n)
      ftag.style.cssText = tagStyle(n)
      fname.textContent = n.layer === 6 ? objFullName(n) : n.name
      const cnt = a => a.filter(x => st.fset.has(x)).length
      const lbl = i => {
        if (i === 2 && st.hasGroups) {
          const g = cnt(st.G)
          const j = cnt(st.L[2])
          return (g ? `岗位群 <b>${g}</b>` : '') + (g && j ? ' · ' : '') + (j ? `岗位 <b>${j}</b>` : '')
        }
        const v = cnt(st.L[i])
        return v ? `${LAYERS[i].short} <b>${v}</b>` : ''
      }
      const part = (a, b) => {
        const out = []
        for (let i = a; i <= b; i++) {
          if (has(i)) {
            const s = lbl(i)
            if (s) out.push(s)
          }
        }
        return out.join(' · ')
      }
      const up = n.layer === 2 && !n.grp && st.hasGroups
        ? part(0, 1) + (cnt(st.G) ? ` · 岗位群 <b>${cnt(st.G)}</b>` : '')
        : part(0, n.layer - 1)
      const dn = n.grp
        ? (cnt(st.L[2]) ? `岗位 <b>${cnt(st.L[2])}</b>` : '') + (part(3, 7) ? ' · ' + part(3, 7) : '')
        : part(n.layer + 1, 7)
      const upS = up.replace(/^ · /, '')
      const dnS = dn.replace(/^ · /, '')
      flow.innerHTML = (upS ? `<u>上游</u><span>${upS}</span>` : '') + (upS && dnS ? '<span class="dv"></span>' : '') + (dnS ? `<u>下游</u><span>${dnS}</span>` : '') || '<u>暂无关联的上下游</u>'
    }

    function focus(n) {
      if (!n) {
        st.focus = null
        st.fset = null
      } else {
        st.focus = n
        st.fset = lineage(n).all
      }
      st.hover = null
      st.hl = null
      tip.classList.remove('on')
      layout()
      animate(fitCam())
      renderFocus()
    }

    function summary() {
      if (st.mode.empty) {
        sumEl.textContent = `${st.mode.name} · ${st.nodes.length.toLocaleString()} 个节点 · 选择图谱展开`
        return
      }
      const vis = st.nodes.filter(n => has(n.layer))
      const set = new Set(vis)
      const edges = vis.reduce((t, n) => t + downOf(n).filter(x => set.has(x)).length, 0)
      sumEl.textContent = `${st.mode.name} · ${vis.length.toLocaleString()} 个节点 · ${edges.toLocaleString()} 条关系`
    }

    function setMode(key, anim = true) {
      const m = makeMode(key)
      if (st.mode.key === m.key && anim) return
      const wasEmpty = st.mode.empty
      st.mode = m
      st.cs = new Set(m.cols)
      st.focus = null
      st.fset = null
      st.sel = null
      st.hover = null
      st.hl = null
      st.hoverAddLayer = -1
      tip.classList.remove('on')
      $$('.mpr-parts button').forEach(b => {
        const on = m.parts.includes(b.dataset.m)
        b.classList.toggle('on', on)
        b.setAttribute('aria-pressed', String(on))
      })
      graph.classList.toggle('is-macro', Boolean(m.empty))
      stage.classList.toggle('is-macro', Boolean(m.empty))
      if (m.empty && st.editing) {
        st.editing = false
        closeEditor()
        syncEditChrome()
      } else if (edState) {
        closeEditor()
      }
      qInput.disabled = Boolean(m.empty)
      zoomBtns.forEach(b => { b.disabled = Boolean(m.empty) })
      qInput.placeholder = m.ph
      qInput.value = ''
      resEl.hidden = true
      summary()
      renderFocus()
      if (anim && typeof onModeChange === 'function') onModeChange(m.key, m)
      if (m.empty) {
        st.anim = false
        st.nodes.forEach(n => { n.cur.a = n.to.a = 0; n.from = null })
        draw()
        GD.show()
        return
      }
      GD.hide()
      if (!geom()) return
      layout()
      if (anim && !wasEmpty) animate(fitCam(), 600)
      else {
        snap()
        Object.assign(st, fitCam())
        draw()
      }
    }

    function clampPan() {
      const w = st.W * st.k
      const h = (st.H + PADY * 2) * st.k
      const vw = st.sw
      const vh = st.sh - HEAD
      st.tx = clamp(st.tx, Math.min(0, vw - w) - vw * 0.4, Math.max(0, vw - w) + vw * 0.4)
      st.ty = clamp(st.ty, Math.min(PADY, vh - h) - vh * 0.4, Math.max(PADY, vh - h) + vh * 0.4)
    }

    function zoomAt(mx, my, f) {
      const k2 = clamp(st.k * f, st.k0 * 0.6, 4)
      const F = k2 / st.k
      const y = my - HEAD
      st.tx = mx - (mx - st.tx) * F
      st.ty = y - (y - st.ty) * F
      st.k = k2
      clampPan()
      followPop()
      req()
    }

    function retheme(isDark) {
      dark = Boolean(isDark)
      TH = dark ? THS.dark : THS.light
      graph.dataset.theme = dark ? 'dark' : 'light'
      if (themeBtn) {
        const label = dark ? '切换到浅色' : '切换到深色'
        themeBtn.title = `${label}（T）`
        themeBtn.setAttribute('aria-label', label)
      }
      ellC.clear()
      draw()
      GD.retheme()
      renderFocus()
      if (edState) redrawPop()
    }

    /* ---------- 事件绑定 ---------- */
    listen(partsEl, 'click', e => {
      const b = e.target.closest('button[data-m]')
      if (!b) return
      const k = b.dataset.m
      const cur = new Set(st.mode.parts)
      if (cur.has(k)) {
        cur.delete(k)
      } else {
        cur.add(k)
      }
      const next = availableParts.filter(p => cur.has(p.key)).map(p => p.key).join(',')
      setMode(next || 'none')
    })

    /* ---------- 引导：产业、专业、课程全部取消选择时展示三圆球缩略图与动态关系连线 ---------- */
    const PC = {
      industry: ['#0f9e96', '#2bbdb3'],
      major: ['#3d6bf3', '#6b8dff'],
      course: ['#8a55ee', '#a27bff'],
    }
    const pcol = k => PC[k][TH.dk ? 1 : 0]

    const GD = (() => {
      if (!guideEl) return { show() {}, hide() {}, resize() {}, retheme() {}, get on() { return false } }
      const gcv = guideEl.querySelector('.mpr-guide-cv')
      const gctx = gcv.getContext('2d')
      const KEYS = hasIndustry && hasMajor
        ? ['industry', 'major', 'course']
        : hasIndustry
          ? ['industry', 'course']
          : ['major', 'course']
      const PAIRS = hasIndustry && hasMajor
        ? [['industry', 'major'], ['major', 'course'], ['industry', 'course']]
        : hasIndustry
          ? [['industry', 'course']]
          : [['major', 'course']]
      const still = () => Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
      const TAU = Math.PI * 2
      let on = false
      let W = 0
      let H = 0
      let dpr = 1
      let R = 0
      let C = []
      let art = []
      let flow = []
      let hot = null
      let gRaf = 0
      let last = 0
      let spin = 0
      const lv = { d: KEYS.map(() => 1), p: PAIRS.map(() => 0), q: PAIRS.map(() => 1) }

      function texts() {
        const n = i => st.L[i].length
        const sum = (i, f) => st.L[i].reduce((t, x) => t + f(x), 0)
        const T = {
          industry: isPartEmpty('industry') ? '暂无产业图谱数据' : `${n(0)} 条产业链 · ${n(1)} 个环节 · ${n(2)} 个岗位`,
          major: isPartEmpty('major') ? '暂未匹配培养方案数据' : `${n(3)} 个培养目标 · ${n(4)} 项毕业要求`,
          course: isPartEmpty('course') ? '暂无课程图谱数据' : `${n(5)} 门课程 · ${n(7).toLocaleString()} 个知识点`,
        }
        KEYS.forEach(k => {
          const emEl = guideEl.querySelector(`.mpr-pg-n[data-m="${k}"] em`)
          if (emEl) emEl.textContent = T[k]
        })
        const indMajCnt = sum(2, x => x.down.filter(d => d.layer === 3).length)
        const majCrsCnt = sum(4, x => x.down.filter(d => d.layer === 5).length)
        const indCrsCnt = sum(2, x => (x.bdown || []).length)
        const P = {
          'industry,major': isPartEmpty('industry') || isPartEmpty('major') || !indMajCnt ? '暂无对应关系' : `${indMajCnt} 条对应`,
          'major,course': isPartEmpty('major') || isPartEmpty('course') || !majCrsCnt ? '暂无支撑关系' : `${majCrsCnt} 条支撑`,
          'industry,course': !hasMajorData()
            ? (isPartEmpty('industry') || isPartEmpty('course') || !indCrsCnt ? '暂无对接关系' : `${indCrsCnt} 条岗课对接`)
            : '每个岗位最相关的课程',
        }
        PAIRS.forEach(pair => {
          const key = pair.join(',')
          const emEl = guideEl.querySelector(`.mpr-pg-r[data-p="${key}"] em`)
          if (emEl) emEl.textContent = P[key]
        })
      }

      function layoutG() {
        const cw = guideEl.clientWidth
        const ch = guideEl.clientHeight
        if (cw < 50 || ch < 50) return false
        W = cw
        H = ch
        dpr = Math.min(2, root.devicePixelRatio || 1)
        gcv.width = Math.round(W * dpr)
        gcv.height = Math.round(H * dpr)
        const sm = W < 820
        guideEl.classList.toggle('sm', sm)
        const put = (e, css) => { if (e) Object.assign(e.style, css) }
        const hdEl = guideEl.querySelector('.mpr-pg-hd')
        const allEl = guideEl.querySelector('.mpr-pg-all')

        if (hasIndustry && hasMajor) {
          const D = Math.min(W * 0.338, 430)
          const gap = sm ? 108 : 150
          const NH = 76
          const HH = 56
          R = clamp(Math.min((D - gap) / 2, (H - 320) / 2), 48, 150)
          const drop = clamp(R * 0.5, 36, 70)
          const base = HH + 24 + NH + 8 + 2 * R + drop + 23 + 20 + 38
          const ex = clamp((H - base) / 7, 0, 30)
          let y = Math.max(8, (H - base - ex * 3) / 2)
          put(hdEl, { top: y + 'px' })
          y += HH + 24 + ex
          const cy = y + NH + 8 + R
          const nw = Math.max(2 * R, Math.min(D - 14, 236))
          C = [-1, 0, 1].map(i => ({ x: W / 2 + i * D, y: cy }))
          KEYS.forEach((k, i) => {
            put(guideEl.querySelector(`.mpr-pg-n[data-m="${k}"]`), {
              left: C[i].x - nw / 2 + 'px',
              top: y - 6 + 'px',
              width: nw + 'px',
              height: NH + 8 + 2 * R + 12 + 'px',
              padding: '6px 0 0',
            })
          })
          const my = cy + R + drop + ex * 0.6
          put(guideEl.querySelector('.mpr-pg-r[data-p="industry,major"]'), { left: W / 2 - D / 2 + 'px', top: cy + 'px' })
          put(guideEl.querySelector('.mpr-pg-r[data-p="major,course"]'), { left: W / 2 + D / 2 + 'px', top: cy + 'px' })
          put(guideEl.querySelector('.mpr-pg-r[data-p="industry,course"]'), { left: W / 2 + 'px', top: my + 'px' })
          const allTop = Math.min(Math.max(my + 23 + 20 + ex, my + 28), Math.max(12, H - 52))
          put(allEl, { left: W / 2 + 'px', top: allTop + 'px' })
          links(D, my)
        } else {
          const D = Math.min(W * 0.44, 460)
          const gap = sm ? 120 : 180
          const NH = 76
          const HH = 56
          R = clamp(Math.min((D - gap) / 2, (H - 250) / 2), 54, 150)
          const base = HH + 24 + NH + 8 + 2 * R + 34 + 38
          const ex = clamp((H - base) / 6, 0, 28)
          let y = Math.max(12, (H - base - ex * 2) / 2)
          put(hdEl, { top: y + 'px' })
          y += HH + 24 + ex
          const cy = y + NH + 8 + R
          const nw = Math.max(2 * R, Math.min(D - 14, 248))
          C = [{ x: W / 2 - D / 2, y: cy }, { x: W / 2 + D / 2, y: cy }]
          KEYS.forEach((k, i) => {
            put(guideEl.querySelector(`.mpr-pg-n[data-m="${k}"]`), {
              left: C[i].x - nw / 2 + 'px',
              top: y - 6 + 'px',
              width: nw + 'px',
              height: NH + 8 + 2 * R + 12 + 'px',
              padding: '6px 0 0',
            })
          })
          put(guideEl.querySelector(`.mpr-pg-r[data-p="${PAIRS[0].join(',')}"]`), { left: W / 2 + 'px', top: cy + 'px' })
          const allTop = Math.min(cy + R + 30 + ex, Math.max(12, H - 52))
          put(allEl, { left: W / 2 + 'px', top: allTop + 'px' })
          links(D, cy)
        }
        art = KEYS.map(k => disc(k))
        return true
      }

      function links(D, my) {
        const ang = (t, a) => (t - 0.5) * 2 * a
        const A = 0.72
        const pt = (c, a, s = 1) => [c.x + s * Math.cos(a) * (R + 3), c.y + Math.sin(a) * (R + 3)]
        const idx = a => new Map(a.map((n, i) => [n, a.length > 1 ? i / (a.length - 1) : 0.5]))
        const direct = (la, lb, c1, c2) => {
          const lbArr = st.L[lb]
          const laArr = st.L[la]
          if (!laArr.length || !lbArr.length) return []
          const ib = idx(lbArr)
          const out = []
          laArr.forEach((a, i) => {
            const p = pt(c1, ang(laArr.length > 1 ? i / (laArr.length - 1) : 0.5, A))
            a.down.forEach(b => {
              if (b.layer !== lb || !ib.has(b)) return
              const q = pt(c2, ang(ib.get(b), A), -1)
              const dx = (q[0] - p[0]) * 0.5
              out.push([p[0], p[1], p[0] + dx, p[1], q[0] - dx, q[1], q[0], q[1]])
            })
          })
          return out
        }
        const mk = (list, c0, c1, l0, l1, n, dash) => ({
          list,
          c0,
          c1,
          l0,
          l1,
          dash: Boolean(dash),
          dots: list.length
            ? Array.from({ length: n }, (_, i) => ({
                l: list[(i * 7 + 3) % list.length],
                t: (i * 0.618) % 1,
                v: 0.09 + (i % 5) * 0.012,
              }))
            : [],
        })
        if (hasIndustry && hasMajor) {
          const l5 = st.L[5]
          const l2 = st.L[2]
          const ic = idx(l5)
          const arc = []
          if (l2.length && l5.length) {
            l2.forEach((j, i) => {
              const bd = j.bdown || []
              if (!bd.length) return
              const c = bd[i % bd.length]
              if (!c || !ic.has(c)) return
              const u = l2.length > 1 ? i / (l2.length - 1) : 0.5
              const a1 = 1.08 + u * 0.5
              const a2 = 1.08 + (1 - ic.get(c)) * 0.5
              const p = pt(C[0], a1)
              const q = pt(C[2], a2, -1)
              const y = my + (u - 0.5) * 14
              const yc = (8 * y - p[1] - q[1]) / 6
              arc.push([p[0], p[1], p[0] + D * 0.3, yc, q[0] - D * 0.3, yc, q[0], q[1]])
            })
          }
          flow = [
            mk(direct(2, 3, C[0], C[1]), 0, 1, 2, 3, 16, false),
            mk(direct(4, 5, C[1], C[2]), 1, 2, 4, 5, 18, false),
            mk(arc, 0, 2, 0, 7, 10, true),
          ]
        } else if (hasIndustry && !hasMajor) {
          const l2 = st.L[2]
          const l5 = st.L[5]
          const ib = idx(l5)
          const bridgeList = []
          if (l2.length && l5.length) {
            l2.forEach((a, i) => {
              const p = pt(C[0], ang(l2.length > 1 ? i / (l2.length - 1) : 0.5, A))
              const targets = (a.bdown && a.bdown.length) ? a.bdown : a.down.filter(b => b.layer === 5)
              targets.forEach(b => {
                if (!ib.has(b)) return
                const q = pt(C[1], ang(ib.get(b), A), -1)
                const dx = (q[0] - p[0]) * 0.5
                bridgeList.push([p[0], p[1], p[0] + dx, p[1], q[0] - dx, q[1], q[0], q[1]])
              })
            })
          }
          flow = [mk(bridgeList, 0, 1, 2, 5, 18, false)]
        } else {
          flow = [mk(direct(4, 5, C[0], C[1]), 0, 1, 4, 5, 18, false)]
        }
      }

      function disc(key) {
        const S = Math.ceil((R + 14) * 2)
        const c = document.createElement('canvas')
        c.width = c.height = Math.ceil(S * dpr)
        const x = c.getContext('2d')
        x.scale(dpr, dpr)
        x.translate(S / 2, S / 2)
        const dk = TH.dk
        const col = l => lit(LC[l], 0.18)
        const pos = (a, r) => [Math.cos(a) * r, Math.sin(a) * r]
        const dot = (p, r, f) => { x.beginPath(); x.arc(p[0], p[1], r, 0, TAU); x.fillStyle = f; x.fill() }
        const line = (p, q, f, w) => {
          const m = [(p[0] + q[0]) * 0.42, (p[1] + q[1]) * 0.42]
          x.beginPath()
          x.moveTo(p[0], p[1])
          x.quadraticCurveTo(m[0], m[1], q[0], q[1])
          x.strokeStyle = f
          x.lineWidth = w
          x.stroke()
        }
        const ring = (list, r) => new Map(list.map((n, j) => [n, { a: (j / Math.max(1, list.length)) * TAU - Math.PI / 2, r }]))
        const P = m => pos(m.a, m.r)
        const s = R / 130
        if (isPartEmpty(key)) {
          const cHex = pcol(key)
          x.save()
          x.setLineDash([4 * s, 5 * s])
          x.strokeStyle = hexA(cHex, dk ? 0.34 : 0.28)
          x.lineWidth = 1.2 * s
          x.beginPath()
          x.arc(0, 0, R * 0.62, 0, TAU)
          x.stroke()
          x.beginPath()
          x.arc(0, 0, R * 0.34, 0, TAU)
          x.stroke()
          x.setLineDash([])
          dot([0, 0], 4 * s, hexA(cHex, dk ? 0.45 : 0.35))
          x.restore()
          return { c, S }
        }
        if (key === 'industry') {
          const jobs = ring(st.L[2], R * 0.9)
          const segs = ring(st.L[1], R * 0.6)
          const ch = new Map()
          st.L[0].forEach((n, j) => {
            const k = n.down.map(d => segs.get(d)).filter(Boolean)
            const a = k.length
              ? Math.atan2(k.reduce((t, m) => t + Math.sin(m.a), 0), k.reduce((t, m) => t + Math.cos(m.a), 0))
              : (j / Math.max(1, st.L[0].length)) * TAU - Math.PI / 2
            ch.set(n, { a, r: R * 0.27 })
          })
          st.L[1].forEach(n => {
            const sp = segs.get(n)
            if (!sp) return
            n.down.forEach(d => {
              if (d.grp) {
                d.down.forEach(j => { if (jobs.has(j)) line(P(sp), P(jobs.get(j)), hexA(LC[2], dk ? 0.26 : 0.2), 0.7) })
              } else if (jobs.has(d)) {
                line(P(sp), P(jobs.get(d)), hexA(LC[2], dk ? 0.26 : 0.2), 0.7)
              }
            })
          })
          st.L[0].forEach(n => {
            const cp = ch.get(n)
            if (!cp) return
            n.down.forEach(d => { if (segs.has(d)) line(P(cp), P(segs.get(d)), hexA(LC[0], dk ? 0.7 : 0.5), 1.1) })
          })
          jobs.forEach(m => dot(P(m), 3.4 * s, col(2)))
          segs.forEach(m => dot(P(m), 4.8 * s, col(1)))
          ch.forEach(m => dot(P(m), 8.5 * s, col(0)))
        } else if (key === 'major') {
          const o = ring(st.L[3], R * 0.36)
          const q = ring(st.L[4], R * 0.66)
          const cs = ring(st.L[5], R * 0.94)
          st.L[4].forEach(n => {
            const qp = q.get(n)
            if (!qp) return
            n.down.forEach(d => { if (cs.has(d)) line(P(qp), P(cs.get(d)), hexA(LC[5], dk ? 0.3 : 0.2), 0.7) })
          })
          st.L[3].forEach(n => {
            const op = o.get(n)
            if (!op) return
            n.down.forEach(d => { if (q.has(d)) line(P(op), P(q.get(d)), hexA(LC[3], dk ? 0.55 : 0.38), 0.9) })
          })
          cs.forEach(m => dot(P(m), 2.1 * s, hexA(LC[5], dk ? 0.85 : 0.6)))
          o.forEach(m => dot(P(m), 3.4 * s, col(3)))
          q.forEach(m => dot(P(m), 7 * s, col(4)))
        } else {
          const courses = st.L[5]
          const tot = Math.max(1, courses.reduce((t, c) => t + Math.max(0.4, c.rowKps.length), 0))
          const rows = 8
          let a0 = -Math.PI / 2
          const g = new Path2D()
          courses.forEach(n => {
            const list = n.rowKps || []
            const cobjs = n.rowCobjs || []
            const w = (Math.max(0.4, list.length) / tot) * TAU
            const mid = a0 + w / 2
            const pc = pos(mid, R * 0.34)
            const nc = Math.max(1, Math.ceil(list.length / rows))
            cobjs.forEach((z, j) => {
              const pz = pos(a0 + (w * (j + 0.5)) / Math.max(1, cobjs.length), R * 0.52)
              line(pc, pz, hexA(LC[6], dk ? 0.5 : 0.35), 0.7)
              dot(pz, 1.5 * s, col(6))
            })
            list.forEach((k, j) => {
              const p = pos(a0 + (w * (Math.floor(j / rows) + 0.5)) / nc, R * (0.62 + (j % rows) * 0.046))
              g.moveTo(p[0] + 1.25 * s, p[1])
              g.arc(p[0], p[1], 1.25 * s, 0, TAU)
            })
            dot(pc, 2.4 * s, col(5))
            a0 += w
          })
          x.globalAlpha = dk ? 0.8 : 0.55
          x.fillStyle = lit(LC[7], 0.12)
          x.fill(g)
          x.globalAlpha = 1
        }
        return { c, S }
      }

      const inv = (h, i) => !h || h.includes(KEYS[i])
      function target() {
        return {
          d: KEYS.map((k, i) => (inv(hot, i) ? 1 : 0.3)),
          p: PAIRS.map(p => (hot && hot.length > 1 && p.every(k => hot.includes(k)) && p.length === hot.length ? 1 : 0)),
          q: PAIRS.map(p => (!hot ? 1 : hot.length > 1 && p.every(k => hot.includes(k)) ? 1 : 0.28)),
        }
      }

      function paint() {
        if (!W || !H || !C.length) return
        gctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        gctx.clearRect(0, 0, W, H)
        const rm = still()
        flow.forEach((f, i) => {
          if (!f.list.length) return
          const g = gctx.createLinearGradient(C[f.c0].x + (f.dash ? 0 : R), 0, C[f.c1].x - (f.dash ? 0 : R), 0)
          const a0 = f.dash ? pcol('industry') : LC[f.l0]
          const a1 = f.dash ? pcol('course') : LC[f.l1]
          const al = ((TH.dk ? 0.34 : 0.26) + lv.p[i] * 0.34) * lv.q[i]
          g.addColorStop(0, hexA(a0, al))
          g.addColorStop(1, hexA(a1, al))
          gctx.strokeStyle = g
          gctx.lineWidth = 1 + lv.p[i] * 0.3
          gctx.setLineDash(f.dash ? [3, 5] : [])
          gctx.beginPath()
          f.list.forEach(p => {
            gctx.moveTo(p[0], p[1])
            gctx.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7])
          })
          gctx.stroke()
          gctx.setLineDash([])
          if (!rm) {
            f.dots.forEach(d => {
              const p = d.l
              const t = d.t
              const u = 1 - t
              const b0 = u * u * u
              const b1 = 3 * u * u * t
              const b2 = 3 * u * t * t
              const b3 = t * t * t
              gctx.globalAlpha = Math.min(1, Math.sin(t * Math.PI) * 1.6) * (0.55 + lv.p[i] * 0.4) * lv.q[i]
              gctx.fillStyle = lit(t < 0.5 ? a0 : a1, 0.2)
              gctx.beginPath()
              gctx.arc(
                b0 * p[0] + b1 * p[2] + b2 * p[4] + b3 * p[6],
                b0 * p[1] + b1 * p[3] + b2 * p[5] + b3 * p[7],
                1.8 + lv.p[i] * 0.6,
                0,
                TAU
              )
              gctx.fill()
            })
          }
          gctx.globalAlpha = 1
        })
        KEYS.forEach((k, i) => {
          const c = C[i]
          const a = art[i]
          if (!c || !a) return
          const col = pcol(k)
          const one = hot && hot.length === 1 && hot[0] === k
          gctx.globalAlpha = 1
          gctx.beginPath()
          gctx.arc(c.x, c.y, R + 8, 0, TAU)
          gctx.fillStyle = TH.bg
          gctx.fill()
          const g = gctx.createRadialGradient(c.x, c.y, R * 0.1, c.x, c.y, R + 8)
          g.addColorStop(0, hexA(col, TH.dk ? 0.2 : 0.13))
          g.addColorStop(1, hexA(col, TH.dk ? 0.05 : 0.04))
          gctx.globalAlpha = lv.d[i]
          gctx.fillStyle = g
          gctx.fill()
          gctx.lineWidth = one ? 1.8 : 1.1
          gctx.strokeStyle = hexA(col, one ? 0.85 : 0.4)
          gctx.stroke()
          gctx.save()
          gctx.translate(c.x, c.y)
          gctx.rotate(spin * (KEYS.length === 3 && i === 1 ? -1 : 1))
          gctx.drawImage(a.c, -a.S / 2, -a.S / 2, a.S, a.S)
          gctx.restore()
        })
        gctx.globalAlpha = 1
      }

      function tick(now) {
        gRaf = 0
        if (!on || events.signal.aborted) return
        const dt = Math.min(0.05, (now - last) / 1000 || 0)
        const T = target()
        const rm = still()
        const f = rm ? 1 : 1 - Math.exp(-dt * 9)
        last = now
        let busy = false
        ;['d', 'p', 'q'].forEach(k => {
          lv[k].forEach((v, i) => {
            const z = T[k][i]
            const next = Math.abs(z - v) < 0.004 ? z : v + (z - v) * f
            if (next !== z) busy = true
            lv[k][i] = next
          })
        })
        if (!rm) {
          spin += dt * 0.018
          flow.forEach((s, i) => {
            if (!s.list.length) return
            s.dots.forEach(d => {
              d.t += dt * d.v * (1 + lv.p[i] * 1.4)
              if (d.t > 1) {
                d.t -= 1
                d.l = s.list[Math.floor(Math.random() * s.list.length)]
              }
            })
          })
        }
        paint()
        if (!rm || busy) gRaf = requestAnimationFrame(tick)
      }

      const run = () => {
        if (on && !gRaf && !events.signal.aborted) {
          last = performance.now()
          gRaf = requestAnimationFrame(tick)
        }
      }

      function hover(key) {
        hot = key ? key.split(',') : null
        $$('.mpr-pg-n').forEach(b => b.classList.toggle('dim', Boolean(hot) && !hot.includes(b.dataset.m)))
        $$('.mpr-pg-r').forEach(b => b.classList.toggle('dim', Boolean(hot) && b.dataset.p !== key))
        $$('.mpr-parts button').forEach(b => b.classList.toggle('tip-on', Boolean(hot) && hot.includes(b.dataset.m)))
        run()
      }

      const keyOf = b => b.dataset.m || b.dataset.p
      const hk = b => {
        const k = keyOf(b)
        return k === 'all' ? null : k
      }
      listen(guideEl, 'pointerover', e => {
        const b = e.target.closest('button')
        hover(b ? hk(b) : null)
      })
      listen(guideEl, 'pointerleave', () => hover(null))
      listen(guideEl, 'focusin', e => {
        const b = e.target.closest('button')
        if (b && b.matches?.(':focus-visible')) hover(hk(b))
      })
      listen(guideEl, 'focusout', () => hover(null))
      listen(guideEl, 'click', e => {
        const b = e.target.closest('button')
        if (b) setMode(keyOf(b))
      })

      return {
        show() {
          on = true
          hot = null
          guideEl.classList.add('on')
          guideEl.setAttribute('aria-hidden', 'false')
          texts()
          if (layoutG()) paint()
          run()
        },
        hide() {
          if (!on) return
          on = false
          if (gRaf) cancelAnimationFrame(gRaf)
          gRaf = 0
          guideEl.classList.remove('on')
          guideEl.setAttribute('aria-hidden', 'true')
          $$('.mpr-parts button').forEach(b => b.classList.remove('tip-on'))
        },
        resize() {
          if (!on) return
          texts()
          if (layoutG()) paint()
          run()
        },
        retheme() {
          if (on && layoutG()) paint()
        },
        get on() { return on },
      }
    })()

    /* ---------- 节点编辑（浮动卡片，增删改、关系维护、撤销） ---------- */
    let edState = null

    function syncEditChrome() {
      if (!editable) return
      graph.classList.toggle('is-editing', st.editing)
      if (editToggleBtn) {
        editToggleBtn.classList.toggle('on', st.editing)
        editToggleBtn.setAttribute('aria-pressed', String(st.editing))
        const span = editToggleBtn.querySelector('span')
        if (span) span.textContent = st.editing ? '完成编辑' : '编辑'
      }
      if (editBarEl) {
        editBarEl.classList.toggle('on', st.editing && !st.mode.empty)
        const undoBtn = editBarEl.querySelector('[data-mpr-act="undo"]')
        if (undoBtn) undoBtn.disabled = undoStack.length === 0
        const resetBtn = editBarEl.querySelector('[data-mpr-act="reset-edits"]')
        if (resetBtn) {
          resetBtn.hidden = !hasCustomEdits
          resetBtn.textContent = st.resetArmed ? '确认还原' : '还原更改'
          resetBtn.classList.toggle('arm', st.resetArmed)
        }
      }
      if (st.editing) hint.classList.add('off')
      if (emptyEl) emptyEl.hidden = availableParts.length > 0 || curNodes.length > 0
      if (zoomEl) zoomEl.hidden = curNodes.length === 0 && availableParts.length === 0
      syncAuthorButtons()
      renderFocus()
    }

    function pushUndoSnapshot() {
      undoStack.push(cloneGraphData(curNodes, curEdges))
      if (undoStack.length > MAX_UNDO) undoStack.shift()
    }

    function rebuildGraph(nextNodes, nextEdges, opts = {}) {
      const { notify = false, focusRawId = null, toast = '', refit = false } = opts
      const prevFocusId = focusRawId !== null ? focusRawId : (st.focus ? st.focus.rawId : null)
      const prevK0 = st.k0
      const wasFitted = Math.abs(st.k - prevK0) < 0.02
      curNodes = cloneGraphData(nextNodes, nextEdges).nodes
      curEdges = cloneGraphData(nextNodes, nextEdges).edges
      const nextBuilt = buildGraph(curNodes, curEdges)
      st.nodes = nextBuilt.nodes
      st.L = nextBuilt.L
      st.G = nextBuilt.G
      st.modNames = nextBuilt.modNames
      st.hasGroups = nextBuilt.hasExplicitGroups
      ellC.clear()
      st.sel = null
      st.hover = null
      st.hl = null
      tip.classList.remove('on')

      if (prevFocusId) {
        const match = st.nodes.find(n => n.rawId === String(prevFocusId)) || null
        if (match && has(match.layer)) {
          st.focus = match
          st.fset = lineage(match).all
        } else {
          st.focus = null
          st.fset = null
        }
      } else {
        st.focus = null
        st.fset = null
      }

      if (notify) {
        hasCustomEdits = true
        st.resetArmed = false
        if (typeof onGraphChange === 'function') {
          onGraphChange(cloneGraphData(curNodes, curEdges))
        }
      }

      summary()
      if (GD.on) {
        GD.resize()
      } else if (!st.mode.empty && geom()) {
        layout()
        snap()
        if (refit || wasFitted) Object.assign(st, fitCam())
        else clampPan()
      }
      syncEditChrome()
      draw()
      if (toast) showToast(toast)
    }

    function editorTypeOptions() {
      const opts = []
      if (hasIndustry) {
        opts.push({ key: '0', layer: 0, isGroup: false, label: '产业链' })
        opts.push({ key: '1', layer: 1, isGroup: false, label: '产业环节' })
        if (st.hasGroups) opts.push({ key: '2g', layer: 2, isGroup: true, label: '岗位群' })
        opts.push({ key: '2', layer: 2, isGroup: false, label: '岗位' })
      }
      if (hasMajor) {
        opts.push({ key: '3', layer: 3, isGroup: false, label: '培养目标' })
        opts.push({ key: '4', layer: 4, isGroup: false, label: '毕业要求' })
      }
      opts.push({ key: '5', layer: 5, isGroup: false, label: '课程' })
      opts.push({ key: '6', layer: 6, isGroup: false, label: '课程目标' })
      opts.push({ key: '7', layer: 7, isGroup: false, label: '知识点' })
      return opts
    }

    function setEditorError(msg) {
      if (!popEl) return
      const w = popEl.querySelector('.warn')
      if (!w) return
      w.textContent = msg || ''
      w.hidden = !msg
    }

    function closeEditor() {
      edState = null
      st.sel = null
      if (!popEl) return
      popEl.classList.remove('on')
      graph.classList.remove('is-editor-open')
      if (st.hover) {
        st.hl = lineage(st.hover)
      } else {
        st.hl = null
      }
      req()
    }

    function courseDescendants(courseId) {
      return findCourseDescendantIds(curNodes, curEdges, courseId)
    }

    function relTargetLayer(role, layer, isGroup) {
      if (role === 'up') {
        if (layer === 1) return 0
        if (layer === 2) return 1
        if (layer === 3) return 2
        if (layer === 4) return 3
        if (layer === 5) return 2
        if (layer === 6) return 4
        if (layer === 7) return 6
      } else {
        if (layer === 0) return 1
        if (layer === 1) return 2
        if (layer === 2 && !isGroup) return hasMajorData() ? 3 : 5
        if (layer === 3) return 4
        if (layer === 4) return 6
        if (layer === 6) return 7
      }
      return layer
    }

    function renderRelSectionHtml(role, titleText, targetLayer, items, selectedSet) {
      const col = LC[targetLayer] || LC[3]
      const cur = items.filter(it => selectedSet.has(String(it.id)))
      const rest = items.filter(it => !selectedSet.has(String(it.id)))
      const optHtml = it => `<option value="${esc(it.id)}">${esc(it.label)}</option>`
      let optionsMarkup = ''
      const hasGroupsInRest = rest.some(it => it.group)
      if (hasGroupsInRest) {
        const grouped = new Map()
        rest.forEach(it => {
          const g = it.group || '其他'
          if (!grouped.has(g)) grouped.set(g, [])
          grouped.get(g).push(it)
        })
        optionsMarkup = [...grouped.entries()]
          .map(([g, list]) => `<optgroup label="${esc(g)}">${list.map(optHtml).join('')}</optgroup>`)
          .join('')
      } else {
        optionsMarkup = rest.map(optHtml).join('')
      }
      const chips = cur
        .map(it => `<span class="rc"><span title="${esc(it.label)}">${esc(it.label)}</span><button type="button" data-rm="${role}" data-k="${esc(it.id)}" aria-label="取消关联${esc(it.label)}"><svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></span>`)
        .join('')
      const selectHtml = rest.length
        ? `<select data-rel="${role}" aria-label="关联${esc(titleText)}"><option value="">+ 关联${esc(titleText)}</option>${optionsMarkup}</select>`
        : ''
      return `<div class="rel" style="--rb:${mix(col, 0.88)};--rt:${tone(col, 0.25)}"><b>关联${esc(titleText)}<em>${cur.length || ''}</em></b><div class="chs">${chips}</div>${selectHtml}</div>`
    }

    function getRelationItems(role, layer, isGroup, courseId) {
      const byId = new Map(curNodes.map(n => [String(n.id), n]))
      const sortLabel = (a, b) => a.label.localeCompare(b.label, 'zh-CN')
      const labelWithCode = n => {
        const lbl = String(n.label || '').trim()
        const code = String(n.code || '').trim()
        if (!code || lbl.startsWith(code)) return lbl
        return `${code} ${lbl}`
      }
      if (role === 'up') {
        if (layer === 1) return curNodes.filter(n => n.layer === 0).map(n => ({ id: n.id, label: n.label }))
        if (layer === 2 && isGroup) {
          return curNodes.filter(n => n.layer === 1).map(n => {
            const chain = st.L[0].find(ch => ch.down.some(seg => seg.rawId === String(n.id)))
            return { id: n.id, label: n.label, group: chain ? chain.name : '' }
          })
        }
        if (layer === 2 && !st.hasGroups) {
          return curNodes.filter(n => n.layer === 1).map(n => {
            const chain = st.L[0].find(ch => ch.down.some(seg => seg.rawId === String(n.id)))
            return { id: n.id, label: n.label, group: chain ? chain.name : '' }
          })
        }
        if (layer === 3) {
          return curNodes.filter(n => n.layer === 2 && !n.isGroup).map(n => ({
            id: n.id,
            label: n.label,
            group: n.groupId ? byId.get(String(n.groupId))?.label || '' : '',
          }))
        }
        if (layer === 4) return curNodes.filter(n => n.layer === 3).map(n => ({ id: n.id, label: labelWithCode(n) }))
        if (layer === 5) {
          if (hasMajorData()) return []
          return curNodes.filter(n => n.layer === 2 && !n.isGroup).map(n => ({
            id: n.id,
            label: n.label,
            group: n.groupId ? byId.get(String(n.groupId))?.label || '' : '',
          }))
        }
        if (layer === 6) {
          return hasMajorData()
            ? curNodes.filter(n => n.layer === 4).map(n => ({ id: n.id, label: labelWithCode(n) }))
            : []
        }
        if (layer === 7 && courseId) {
          const desc = courseDescendants(courseId)
          return curNodes
            .filter(n => n.layer === 6 && desc.objIds.has(String(n.id)))
            .map(n => ({ id: n.id, label: n.label }))
        }
        return []
      }
      if (role === 'down') {
        if (layer === 0) return curNodes.filter(n => n.layer === 1).map(n => ({ id: n.id, label: n.label }))
        if (layer === 1) {
          return st.hasGroups
            ? curNodes.filter(n => n.layer === 2 && n.isGroup).map(n => ({ id: n.id, label: n.label }))
            : curNodes.filter(n => n.layer === 2 && !n.isGroup).map(n => ({ id: n.id, label: n.label }))
        }
        if (layer === 2 && !isGroup) {
          if (hasMajorData()) return curNodes.filter(n => n.layer === 3).map(n => ({ id: n.id, label: labelWithCode(n) }))
          return curNodes.filter(n => n.layer === 5).map(n => ({ id: n.id, label: n.label, group: n.module || '' })).sort(sortLabel)
        }
        if (layer === 3) return curNodes.filter(n => n.layer === 4).map(n => ({ id: n.id, label: labelWithCode(n) }))
        if (layer === 4) {
          return curNodes.filter(n => n.layer === 6).map(n => ({
            id: n.id,
            label: n.label,
            group: n.courseId ? byId.get(String(n.courseId))?.label || '' : '',
          }))
        }
        if (layer === 6 && courseId) {
          const desc = courseDescendants(courseId)
          return curNodes
            .filter(n => n.layer === 7 && desc.kpIds.has(String(n.id)))
            .map(n => ({ id: n.id, label: n.label }))
        }
        return []
      }
      return []
    }

    function relationTitles(layer, isGroup) {
      if (layer === 0) return { up: '', down: '产业环节' }
      if (layer === 1) return { up: '产业链', down: st.hasGroups ? '岗位群' : '岗位' }
      if (layer === 2 && isGroup) return { up: '产业环节', down: '' }
      if (layer === 2) return { up: st.hasGroups ? '' : '产业环节', down: hasMajorData() ? '培养目标' : '课程' }
      if (layer === 3) return { up: '岗位', down: '毕业要求' }
      if (layer === 4) return { up: '培养目标', down: '课程目标' }
      if (layer === 5) return { up: hasMajorData() ? '' : '岗位', down: '' }
      if (layer === 6) return { up: hasMajorData() ? '毕业要求' : '', down: '知识点' }
      return { up: '课程目标', down: '' }
    }

    function placePop(node) {
      if (!popEl || !edState) return
      const topPad = HEAD + 10
      const bottomPad = st.editing && !st.mode.empty ? 72 : 12
      const maxH = Math.max(200, st.sh - topPad - bottomPad)
      popEl.style.maxHeight = maxH + 'px'
      const w = popEl.offsetWidth || 336
      const h = Math.min(popEl.offsetHeight || 280, maxH)
      const k = st.k
      let x = 12
      let y = topPad
      if (node && node.to && node.to.a > 0) {
        const c = node.to
        const dot = node.layer === 7 || !c.h
        const x0 = st.tx + (c.x - (dot ? c.w : 0)) * k
        const x1 = st.tx + (c.x + (node.layer === 7 && st.detail ? c.h : c.w)) * k
        const cy = HEAD + st.ty + (c.y + (dot ? 0 : Math.min(c.h, 30) / 2)) * k
        x = x1 + 12 + w < st.sw - 12 ? x1 + 12 : x0 - 12 - w
        if (x < 12) x = clamp((x0 + x1) / 2 - w / 2, 12, Math.max(12, st.sw - w - 12))
        y = cy - Math.min(90, h * 0.25)
      } else if (st.X && st.X[edState.layer]) {
        const colRect = st.X[edState.layer]
        const a = st.tx + colRect.x * k
        const b = st.tx + (colRect.x + colRect.w) * k
        x = b + 10 + w < st.sw - 12 ? b + 10 : a - 10 - w
        if (x < 12) x = clamp(a, 12, Math.max(12, st.sw - w - 12))
        y = topPad
      } else {
        x = Math.max(12, (st.sw - w) / 2)
        y = topPad
      }
      y = clamp(y, topPad, Math.max(topPad, st.sh - bottomPad - h))
      popEl.style.left = x + 'px'
      popEl.style.top = y + 'px'
    }

    function followPop() {
      if (!edState || !popEl?.classList.contains('on')) return
      const node = edState.mode === 'edit' ? st.nodes.find(n => n.rawId === edState.nodeId) || null : null
      placePop(node)
    }

    function renderPop(opts = {}) {
      if (!popEl || !edState) return
      const { preserveScroll = false, quiet = false } = opts
      const prevTop = preserveScroll ? popEl.scrollTop : 0
      const prevLeft = popEl.style.left
      const prevY = popEl.style.top
      const { mode, layer, isGroup, nodeId, draft, upIds, downIds, allowLayerSwitch } = edState
      const col = LC[layer] || LC[3]
      const typeName = layer === 2 && isGroup ? '岗位群' : layer === 2 ? '岗位' : (LAYERS[layer].item || LAYERS[layer].name)
      const isNew = mode === 'create'
      const node = isNew ? null : st.nodes.find(n => n.rawId === nodeId) || null

      const parts = []
      parts.push(`<div class="hd"><span class="tg" style="background:${mix(col, 0.88)};color:${tone(col, 0.2)}"><svg width="8" height="8" aria-hidden="true"><circle cx="4" cy="4" r="4" fill="${col}"/></svg>${isNew ? '添加' : '编辑'}${esc(typeName)}</span><button type="button" class="x" data-mpr-act="close-editor" aria-label="关闭"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></div>`)

      if (isNew && allowLayerSwitch) {
        const typeKey = layer === 2 && isGroup ? '2g' : String(layer)
        parts.push(`<label>节点类型</label><select name="nodeType">${
          editorTypeOptions().map(o => `<option value="${o.key}"${o.key === typeKey ? ' selected' : ''}>${esc(o.label)}</option>`).join('')
        }</select>`)
      } else if (isNew && layer === 2 && st.hasGroups) {
        parts.push(`<div class="kind"><button type="button" data-kind="2" class="${isGroup ? '' : 'on'}">岗位</button><button type="button" data-kind="2g" class="${isGroup ? 'on' : ''}">岗位群</button></div>`)
      }

      if (layer === 6 && !isNew && node?.course) {
        parts.push(`<div class="fixn">${esc(node.course.name)} · ${esc(objDisplayName(node))}</div>`)
      }

      parts.push(`<label>名称</label><input type="text" name="label" maxlength="120" value="${esc(draft.label)}" placeholder="${esc(typeName)}名称">`)

      if (layer === 2 && !isGroup && st.hasGroups) {
        const grps = curNodes.filter(n => n.layer === 2 && n.isGroup)
        parts.push(`<label>所属岗位群</label><select name="groupId"><option value="">请选择所属岗位群</option>${
          grps.map(g => `<option value="${esc(g.id)}"${String(g.id) === String(draft.groupId) ? ' selected' : ''}>${esc(g.label)}</option>`).join('')
        }</select>`)
      }

      if (layer === 6 || layer === 7) {
        const courses = curNodes.filter(n => n.layer === 5)
        parts.push(`<label>所属课程</label><select name="courseId"${mode === 'edit' ? ' disabled' : ''}><option value="">请选择所属课程</option>${
          courses.map(c => `<option value="${esc(c.id)}"${String(c.id) === String(draft.courseId) ? ' selected' : ''}>${esc(c.label)}${c.module ? `（${esc(c.module)}）` : ''}</option>`).join('')
        }</select>`)
      }

      if (layer === 5) {
        const modOpts = [...new Set(['通识', '学科基础课', '专业核心课', '专业方向课', '实践', ...st.modNames, draft.module].filter(Boolean))]
        parts.push(`<div class="row2">
          <div><label>课程模块</label><select name="module">${
            modOpts.map(m => `<option value="${esc(m)}"${m === draft.module ? ' selected' : ''}>${esc(m)}</option>`).join('')
          }</select></div>
          <div><label>开课学期</label><input type="text" name="semester" maxlength="32" value="${esc(draft.semester)}" placeholder="如 第3学期"></div>
        </div>`)
      }

      if (layer === 7) {
        const desc = draft.courseId ? courseDescendants(draft.courseId) : { objIds: new Set() }
        const courseObjs = curNodes.filter(n => n.layer === 6 && desc.objIds.has(String(n.id)))
        parts.push(`<label>主归属课程目标</label><select name="primaryObjectiveId"><option value="">${courseObjs.length ? '自动归属首个目标' : '请先选择课程'}</option>${
          courseObjs.map(o => `<option value="${esc(o.id)}"${String(o.id) === String(draft.primaryObjectiveId) ? ' selected' : ''}>${esc(o.label)}</option>`).join('')
        }</select>`)
      }

      parts.push(`<label>描述</label><textarea name="detail" maxlength="1000" placeholder="可选">${esc(draft.detail)}</textarea>`)

      const titles = relationTitles(layer, isGroup)
      if (titles.up) {
        const upItems = getRelationItems('up', layer, isGroup, draft.courseId)
        parts.push(renderRelSectionHtml('up', titles.up, relTargetLayer('up', layer, isGroup), upItems, upIds))
      }
      if (titles.down) {
        const downItems = getRelationItems('down', layer, isGroup, draft.courseId)
        parts.push(renderRelSectionHtml('down', titles.down, relTargetLayer('down', layer, isGroup), downItems, downIds))
      }

      if (!isNew && node) {
        if (layer === 0 && has(1)) {
          parts.push(`<div class="up">包含 ${node.down.length} 个产业环节 · <a data-mpr-act="quick-child" data-q-layer="1">+ 添加产业环节</a></div>`)
        } else if (layer === 2 && isGroup) {
          parts.push(`<div class="up">包含 ${node.down.length} 个岗位 · <a data-mpr-act="quick-child" data-q-layer="2" data-q-group="0">+ 添加岗位</a></div>`)
        } else if (layer === 5) {
          parts.push(`<div class="up">包含 ${node.rowCobjs.length} 个课程目标 · <a data-mpr-act="quick-child" data-q-layer="6">+ 添加课程目标</a> · <a data-mpr-act="quick-child" data-q-layer="7">+ 添加知识点</a></div>`)
        } else if (layer === 6 && has(7)) {
          const linkedKpN = node.down.filter(x => x.layer === 7).length
          parts.push(`<div class="up">关联 ${linkedKpN} 个知识点 · <a data-mpr-act="quick-child" data-q-layer="7">+ 添加知识点</a></div>`)
        }
      }

      parts.push(`<div class="warn" role="alert" hidden></div>`)
      parts.push(`<div class="ft">${isNew ? '' : '<button type="button" class="del" data-mpr-act="del">删除</button>'}<span class="sp"></span><button type="button" data-mpr-act="close-editor">取消</button><button type="button" class="ok" data-mpr-act="save-node">${isNew ? '添加' : '保存'}</button></div>`)

      popEl.innerHTML = parts.join('')
      popEl.classList.add('on')
      graph.classList.add('is-editor-open')
      if (preserveScroll && prevLeft) {
        const topPad = HEAD + 10
        const bottomPad = st.editing && !st.mode.empty ? 72 : 12
        const maxH = Math.max(200, st.sh - topPad - bottomPad)
        popEl.style.maxHeight = maxH + 'px'
        popEl.style.left = prevLeft
        const h = Math.min(popEl.offsetHeight || 280, maxH)
        popEl.style.top = clamp(parseFloat(prevY) || topPad, topPad, Math.max(topPad, st.sh - bottomPad - h)) + 'px'
        popEl.scrollTop = prevTop
      } else {
        popEl.scrollTop = 0
        placePop(node)
      }
      if (!quiet) {
        const inp = popEl.querySelector('input[name="label"]')
        if (inp) {
          setTimeout(() => {
            if (!edState || !popEl.classList.contains('on')) return
            inp.focus({ preventScroll: true })
            inp.setSelectionRange(inp.value.length, inp.value.length)
          }, 30)
        }
      }
    }

    function redrawPop() {
      renderPop({ preserveScroll: true, quiet: true })
    }

    function openCreateEditor(layer, isGroup = false, preset = {}) {
      if (!editable) return
      const validLayer = Number.isInteger(layer) ? layer : (st.mode.cols[0] ?? (hasIndustry ? 0 : hasMajor ? 3 : 5))
      const resolvedGroup = validLayer === 2 && st.hasGroups ? Boolean(isGroup) : false
      const defaultCourseId = preset.courseId || (st.focus?.layer === 5 ? st.focus.rawId : st.focus?.course?.rawId || '')
      const defaultGroupId = preset.groupId || (st.focus?.grp ? st.focus.rawId : st.focus?.group?.rawId || '')
      const defaultPrimaryObj = preset.primaryObjectiveId || (st.focus?.layer === 6 ? st.focus.rawId : '')
      const upIds = new Set((preset.upstreamIds || []).map(String))
      const downIds = new Set((preset.downstreamIds || []).map(String))
      if (validLayer === 7 && defaultPrimaryObj && !upIds.size) upIds.add(String(defaultPrimaryObj))
      st.sel = null
      st.hl = null
      edState = {
        mode: 'create',
        layer: validLayer,
        isGroup: resolvedGroup,
        allowLayerSwitch: Boolean(preset.allowLayerSwitch),
        nodeId: null,
        confirmDelete: false,
        upIds,
        downIds,
        draft: {
          label: '',
          detail: '',
          code: validLayer === 3 ? `目标${nextGoalNumber(curNodes)}` : validLayer === 4 ? nextReqCode(curNodes) : '',
          groupId: defaultGroupId,
          courseId: defaultCourseId,
          module: st.modNames[0] || '专业核心课',
          semester: '',
          primaryObjectiveId: defaultPrimaryObj,
        },
      }
      renderPop()
      req()
    }

    function openEditEditor(node) {
      if (!editable || !node) return
      const raw = curNodes.find(x => String(x.id) === String(node.rawId))
      if (!raw) return
      const layer = raw.layer
      const isGroup = layer === 2 && Boolean(raw.isGroup)
      const upIds = new Set()
      const downIds = new Set()
      const byId = new Map(curNodes.map(x => [String(x.id), x]))
      for (const e of curEdges) {
        const f = String(e.from)
        const t = String(e.to)
        const fn = byId.get(f)
        const tn = byId.get(t)
        if (!fn || !tn) continue
        if (t === String(raw.id)) {
          if (layer === 1 && fn.layer === 0) upIds.add(f)
          if (layer === 2 && isGroup && fn.layer === 1) upIds.add(f)
          if (layer === 2 && !isGroup && !st.hasGroups && fn.layer === 1) upIds.add(f)
          if (layer === 3 && fn.layer === 2 && !fn.isGroup) upIds.add(f)
          if (layer === 4 && fn.layer === 3) upIds.add(f)
          if (layer === 5 && !hasMajorData() && fn.layer === 2 && !fn.isGroup) upIds.add(f)
          if (layer === 6 && fn.layer === 4) upIds.add(f)
          if (layer === 7 && fn.layer === 6) upIds.add(f)
        }
        if (f === String(raw.id)) {
          if (layer === 0 && tn.layer === 1) downIds.add(t)
          if (layer === 1 && tn.layer === 2 && (st.hasGroups ? Boolean(tn.isGroup) : !tn.isGroup)) downIds.add(t)
          if (layer === 2 && !isGroup && (hasMajorData() ? tn.layer === 3 : tn.layer === 5)) downIds.add(t)
          if (layer === 3 && tn.layer === 4) downIds.add(t)
          if (layer === 4 && tn.layer === 6) downIds.add(t)
          if (layer === 6 && tn.layer === 7) downIds.add(t)
        }
      }
      const ownerCourseId = raw.courseId ? String(raw.courseId) : (node.course?.rawId || '')
      const primaryObjId = raw.primaryObjectiveId ? String(raw.primaryObjectiveId) : (node.cobj?.rawId || '')
      st.sel = node
      st.hl = lineage(node)
      edState = {
        mode: 'edit',
        layer,
        isGroup,
        allowLayerSwitch: false,
        nodeId: String(raw.id),
        confirmDelete: false,
        upIds,
        downIds,
        draft: {
          label: raw.label || node.name || '',
          detail: raw.detail || '',
          code: raw.code || (raw.num !== undefined ? String(raw.num) : ''),
          groupId: raw.groupId ? String(raw.groupId) : (node.group?.rawId || ''),
          courseId: ownerCourseId,
          module: raw.module || node.modLabel || '专业核心课',
          semester: raw.semester || '',
          primaryObjectiveId: primaryObjId,
        },
      }
      renderPop()
      req()
    }

    function syncDraftFromDom() {
      if (!popEl || !edState) return
      const val = name => {
        const el = popEl.querySelector(`[name="${name}"]`)
        return el ? el.value : undefined
      }
      const d = edState.draft
      const vLabel = val('label')
      if (vLabel !== undefined) d.label = vLabel
      const vDetail = val('detail')
      if (vDetail !== undefined) d.detail = vDetail
      const vCode = val('code')
      if (vCode !== undefined) d.code = vCode
      const vGroup = val('groupId')
      if (vGroup !== undefined) d.groupId = vGroup
      const vCourse = val('courseId')
      if (vCourse !== undefined) d.courseId = vCourse
      const vModule = val('module')
      if (vModule !== undefined) d.module = vModule
      const vSem = val('semester')
      if (vSem !== undefined) d.semester = vSem
      const vPrimary = val('primaryObjectiveId')
      if (vPrimary !== undefined) d.primaryObjectiveId = vPrimary
    }

    function saveEditor() {
      if (!edState) return
      syncDraftFromDom()
      const { mode, layer, isGroup, nodeId, draft, upIds, downIds } = edState
      const payload = {
        layer,
        isGroup,
        label: draft.label,
        detail: draft.detail,
        code: draft.code,
        groupId: draft.groupId,
        courseId: draft.courseId,
        module: draft.module,
        semester: draft.semester,
        primaryObjectiveId: draft.primaryObjectiveId,
      }
      const titles = relationTitles(layer, isGroup)
      if (titles.up) payload.upstreamIds = [...upIds]
      if (titles.down) payload.downstreamIds = [...downIds]
      try {
        const res = mode === 'create'
          ? addNode({ nodes: curNodes, edges: curEdges }, payload)
          : updateNode({ nodes: curNodes, edges: curEdges }, nodeId, payload)
        pushUndoSnapshot()
        const toastMsg = mode === 'create' ? `已新增「${res.node.label}」` : `已保存「${res.node.label}」`
        closeEditor()
        rebuildGraph(res.nodes, res.edges, { notify: true, toast: toastMsg })
      } catch (err) {
        setEditorError(err?.message || '保存失败，请检查填写内容')
      }
    }

    function confirmDeleteEditor() {
      if (!edState || edState.mode !== 'edit') return
      const targetId = edState.nodeId
      const targetName = edState.draft.label || '节点'
      const res = deleteNode({ nodes: curNodes, edges: curEdges }, targetId)
      if (!res.deletedIds.length) {
        closeEditor()
        return
      }
      pushUndoSnapshot()
      closeEditor()
      rebuildGraph(res.nodes, res.edges, {
        notify: true,
        focusRawId: st.focus && res.deletedIds.includes(st.focus.rawId) ? null : (st.focus?.rawId || null),
        toast: res.deletedIds.length > 1 ? `已删除「${targetName}」及相关 ${res.deletedIds.length - 1} 项` : `已删除「${targetName}」`,
      })
    }

    function undoEdit() {
      if (!editable || !undoStack.length) return
      const prev = undoStack.pop()
      closeEditor()
      rebuildGraph(prev.nodes, prev.edges, { notify: true, toast: '已撤销上一步操作' })
    }

    function resetAllEdits() {
      if (!editable || typeof onResetEdits !== 'function') return
      if (!st.resetArmed) {
        st.resetArmed = true
        syncEditChrome()
        setTimeout(() => {
          if (st.resetArmed) {
            st.resetArmed = false
            syncEditChrome()
          }
        }, 4500)
        return
      }
      st.resetArmed = false
      pushUndoSnapshot()
      const base = onResetEdits()
      hasCustomEdits = false
      closeEditor()
      if (base && Array.isArray(base.nodes) && Array.isArray(base.edges)) {
        rebuildGraph(base.nodes, base.edges, { notify: false, toast: '已还原至初始图谱', refit: true })
      } else {
        syncEditChrome()
      }
    }

    function setEditing(next) {
      if (!editable) return
      const want = Boolean(next)
      if (want && st.mode.empty) {
        setMode(availableParts.map(p => p.key).join(','), false)
      }
      st.editing = want
      st.hoverAddLayer = -1
      st.resetArmed = false
      if (!want) closeEditor()
      syncEditChrome()
      if (want && st.focus) {
        openEditEditor(st.focus)
      } else {
        draw()
      }
    }

    if (editable) {
      if (editToggleBtn) {
        listen(editToggleBtn, 'click', () => setEditing(!st.editing))
      }
      if (exportWrapEl) {
        listen(exportWrapEl, 'click', e => {
          const btn = e.target.closest('button[data-mpr-act]')
          if (!btn) return
          const act = btn.dataset.mprAct
          if (act === 'toggle-export') {
            toggleExportMenu()
          } else if (act === 'export-screenshot') {
            closeExportMenu()
            onExportScreenshot?.({ stage, canvas: cv, trigger: exportBtnEl, statusEl: exportStatusEl })
          } else if (act === 'export-template') {
            closeExportMenu()
            onExportTemplate?.({ data: cloneGraphData(curNodes, curEdges), trigger: exportBtnEl, statusEl: exportStatusEl })
          }
        })
        if (typeof document !== 'undefined') {
          listen(document, 'click', e => {
            if (exportMenuOpen && !e.target?.closest?.('.mpr-export-wrap')) closeExportMenu()
          })
        }
      }
      if (importBtnEl) {
        listen(importBtnEl, 'click', () => {
          closeExportMenu()
          if (edState) closeEditor()
          onOpenImport?.()
        })
      }
      if (aiBtnEl) {
        listen(aiBtnEl, 'click', () => {
          closeExportMenu()
          if (edState) closeEditor()
          onOpenAi?.()
        })
      }
      const focusEditBtn = $('.mpr-focus-edit')
      if (focusEditBtn) {
        listen(focusEditBtn, 'click', () => {
          if (!st.focus) return
          const target = st.focus
          st.editing = true
          syncEditChrome()
          draw()
          openEditEditor(target)
        })
      }
      if (editBarEl) {
        listen(editBarEl, 'click', e => {
          const btn = e.target.closest('button[data-mpr-act]')
          if (!btn) return
          const act = btn.dataset.mprAct
          if (act === 'add-node') {
            openCreateEditor(st.focus?.layer ?? st.mode.cols[0] ?? (hasIndustry ? 0 : hasMajor ? 3 : 5), Boolean(st.focus?.grp), { allowLayerSwitch: true })
          } else if (act === 'undo') undoEdit()
          else if (act === 'reset-edits') resetAllEdits()
          else if (act === 'done-edit') setEditing(false)
        })
      }
      if (popEl) {
        listen(popEl, 'input', () => setEditorError(''))
        listen(popEl, 'change', e => {
          if (!edState) return
          const t = e.target
          if (t.dataset.rel && t.value) {
            syncDraftFromDom()
            const set = t.dataset.rel === 'up' ? edState.upIds : edState.downIds
            set.add(String(t.value))
            redrawPop()
            return
          }
          if (t.name === 'nodeType') {
            syncDraftFromDom()
            const nextKey = t.value
            const opt = editorTypeOptions().find(o => o.key === nextKey)
            if (opt) {
              edState.layer = opt.layer
              edState.isGroup = opt.isGroup
              edState.upIds = new Set()
              edState.downIds = new Set()
              edState.draft.code = opt.layer === 3 ? `目标${nextGoalNumber(curNodes)}` : opt.layer === 4 ? nextReqCode(curNodes) : ''
              edState.draft.primaryObjectiveId = ''
              redrawPop()
            }
            return
          }
          if (t.name === 'courseId' && (edState.layer === 6 || edState.layer === 7)) {
            syncDraftFromDom()
            edState.upIds = new Set()
            edState.downIds = new Set()
            edState.draft.primaryObjectiveId = ''
            redrawPop()
          }
        })
        listen(popEl, 'click', e => {
          if (!edState) return
          const rm = e.target.closest('[data-rm]')
          if (rm) {
            syncDraftFromDom()
            const set = rm.dataset.rm === 'up' ? edState.upIds : edState.downIds
            set.delete(String(rm.dataset.k))
            redrawPop()
            return
          }
          const kd = e.target.closest('[data-kind]')
          if (kd) {
            syncDraftFromDom()
            edState.isGroup = kd.dataset.kind === '2g'
            edState.upIds = new Set()
            edState.downIds = new Set()
            redrawPop()
            return
          }
          const btn = e.target.closest('[data-mpr-act]')
          if (!btn) return
          const act = btn.dataset.mprAct
          if (act === 'close-editor') closeEditor()
          else if (act === 'save-node') saveEditor()
          else if (act === 'del') {
            if (!btn.classList.contains('arm')) {
              const impact = getDeleteImpact({ nodes: curNodes, edges: curEdges }, edState.nodeId)
              const childCount = impact.childJobs + impact.childObjs + impact.childKps
              btn.classList.add('arm')
              btn.textContent = childCount > 0 ? `确认删除（含下级 ${childCount} 项）` : '确认删除'
              setEditorError(impact.summary)
              return
            }
            confirmDeleteEditor()
          } else if (act === 'quick-child') {
            const qLayer = Number(btn.dataset.qLayer)
            const qGroup = btn.dataset.qGroup === '1'
            const preset = {}
            if (edState.layer === 0 && qLayer === 1) preset.upstreamIds = [edState.nodeId]
            if (edState.layer === 2 && edState.isGroup && qLayer === 2) preset.groupId = edState.nodeId
            if (edState.layer === 5 && (qLayer === 6 || qLayer === 7)) preset.courseId = edState.nodeId
            if (edState.layer === 6 && qLayer === 7) {
              preset.courseId = edState.draft.courseId
              preset.primaryObjectiveId = edState.nodeId
              preset.upstreamIds = [edState.nodeId]
            }
            openCreateEditor(qLayer, qGroup, preset)
          }
        })
        listen(popEl, 'keydown', e => {
          if (e.key === 'Escape') {
            e.stopPropagation()
            closeEditor()
          } else if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type === 'text' && !e.isComposing) {
            e.preventDefault()
            saveEditor()
          }
        })
      }
    }

    if (zoneEmptiesEl) {
      listen(zoneEmptiesEl, 'click', e => {
        const btn = e.target.closest('button[data-mpr-ze]')
        if (!btn) return
        e.stopPropagation()
        const act = btn.dataset.mprZe
        if (act === 'ai') onOpenAi?.()
        else if (act === 'import') onOpenImport?.()
        else if (act === 'add') {
          const layer = Number(btn.dataset.layer)
          if (!st.editing) setEditing(true)
          openCreateEditor(layer, false, { allowLayerSwitch: true })
        }
      })
    }

    let drag = null
    listen(stage, 'pointerdown', e => {
      if (st.mode.empty || e.target.closest?.('.mpr-guide, .mpr-pop, .mpr-editbar, .mpr-focus, .mpr-zoom, .mpr-ze-actions, .mpr-zone-empty button')) return
      hint.classList.add('off')
      if (e.button !== 0) return
      const p = ptrPos(e)
      drag = { x: p.x, y: p.y, tx: st.tx, ty: st.ty, moved: false }
      stage.setPointerCapture(e.pointerId)
    })

    listen(stage, 'pointermove', e => {
      if (st.mode.empty) return
      if (!drag && e.target.closest?.('.mpr-pop, .mpr-editbar, .mpr-focus, .mpr-guide, .mpr-zoom')) {
        setHover(null)
        return
      }
      const p = ptrPos(e)
      if (drag) {
        if (!drag.moved && Math.hypot(p.x - drag.x, p.y - drag.y) > 4) {
          drag.moved = true
          stage.classList.add('drag')
          setHover(null)
        }
        if (drag.moved) {
          st.tx = drag.tx + p.x - drag.x
          st.ty = drag.ty + p.y - drag.y
          clampPan()
          followPop()
          req()
        }
        return
      }
      const addLayer = hitHeaderAdd(p.x, p.y)
      if (addLayer !== st.hoverAddLayer) {
        st.hoverAddLayer = addLayer
        req()
      }
      if (addLayer >= 0) {
        setHover(null)
        stage.classList.add('hot')
        return
      }
      if (!st.anim) setHover(hit(p.x, p.y), p.x, p.y)
    })

    const endDrag = () => {
      const d = drag
      drag = null
      stage.classList.remove('drag')
      if (!d || d.moved || st.mode.empty) return
      const addLayer = hitHeaderAdd(d.x, d.y)
      if (addLayer >= 0) {
        openCreateEditor(addLayer, false)
        return
      }
      const n = hit(d.x, d.y)
      if (st.editing) {
        if (n) openEditEditor(n)
        else if (edState) closeEditor()
        return
      }
      if (n) {
        if (n !== st.focus) focus(n)
      } else if (st.focus) {
        focus(null)
      }
    }
    listen(stage, 'pointerup', endDrag)
    listen(stage, 'pointercancel', () => { drag = null; stage.classList.remove('drag') })
    listen(stage, 'pointerleave', () => {
      if (!drag) {
        setHover(null)
        if (st.hoverAddLayer >= 0) {
          st.hoverAddLayer = -1
          req()
        }
      }
    })

    listen(stage, 'wheel', e => {
      if (st.mode.empty || e.target.closest?.('.mpr-pop, .mpr-editbar, .mpr-focus, .mpr-guide, .mpr-zoom')) return
      if (wheelZoom === 'pinch' && !e.ctrlKey) return
      e.preventDefault()
      const p = ptrPos(e)
      zoomAt(p.x, p.y, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)))
    }, { passive: false })

    listen($('.mpr-zoom'), 'click', e => {
      if (st.mode.empty) return
      const b = e.target.closest('button[data-z]')
      if (!b) return
      const act = b.dataset.z
      if (act === 'in') zoomAt(st.sw / 2, HEAD + (st.sh - HEAD) / 2, 1.3)
      else if (act === 'out') zoomAt(st.sw / 2, HEAD + (st.sh - HEAD) / 2, 1 / 1.3)
      else animate(fitCam(), 420)
    })

    listen($('.mpr-back'), 'click', () => focus(null))

    if (themeBtn && onToggleTheme) {
      listen(themeBtn, 'click', () => onToggleTheme(themeBtn))
    }

    listen(root, 'keydown', e => {
      if (!graph.isConnected || graph.offsetParent === null) return
      const tag = document.activeElement?.tagName
      const inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable
      if (e.key === 'Escape' && document.activeElement !== qInput) {
        if (exportMenuOpen) closeExportMenu()
        else if (edState) closeEditor()
        else if (st.focus) focus(null)
        else if (st.editing) setEditing(false)
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !inField && editable && st.editing) {
        e.preventDefault()
        undoEdit()
      } else if ((e.key === 't' || e.key === 'T') && !inField && !e.metaKey && !e.ctrlKey && !e.altKey && themeBtn && onToggleTheme) {
        onToggleTheme(themeBtn)
      }
    })

    // 搜索联想
    let hits = []
    let cur = 0
    const closeSearch = () => {
      resEl.hidden = true
      qInput.setAttribute('aria-expanded', 'false')
    }
    const showSearch = () => {
      const s = qInput.value.trim().toLowerCase()
      if (!s) { closeSearch(); return }
      hits = st.nodes
        .filter(n => has(n.layer) && (
          n.name.toLowerCase().includes(s) ||
          n.rawLabel.toLowerCase().includes(s) ||
          (n.layer === 6 && n.desc && n.desc.toLowerCase().includes(s))
        ))
        .sort((a, b) =>
          (b.name.toLowerCase().startsWith(s) - a.name.toLowerCase().startsWith(s)) ||
          a.layer - b.layer ||
          ((b.grp ? 1 : 0) - (a.grp ? 1 : 0)) ||
          a.name.length - b.name.length
        )
        .slice(0, 40)
      cur = 0
      const mk = n => {
        const displayName = n.name
        const idx = displayName.toLowerCase().indexOf(s)
        const nm = idx >= 0
          ? esc(displayName.slice(0, idx)) + '<mark>' + esc(displayName.slice(idx, idx + s.length)) + '</mark>' + esc(displayName.slice(idx + s.length))
          : esc(displayName)
        const sub = n.layer === 7 || n.layer === 6
          ? (n.course ? n.course.name : '')
          : n.layer === 1
            ? (n.up[0] ? n.up[0].name : '')
            : n.layer === 3
              ? n.code
              : n.layer === 2 && !n.grp && n.group
                ? n.group.name
                : ''
        return `<i style="${tagStyle(n)}">${tagName(n)}</i><span>${nm}</span>${sub ? `<em>${esc(sub)}</em>` : ''}`
      }
      resEl.innerHTML = hits.length
        ? hits.map((n, i) => `<li role="option" data-i="${i}" class="${i ? '' : 'on'}">${mk(n)}</li>`).join('')
        : '<li class="mpr-none" role="presentation">当前视图里没有找到匹配的节点</li>'
      resEl.hidden = false
      qInput.setAttribute('aria-expanded', 'true')
    }
    const chooseSearch = i => {
      const n = hits[i]
      if (!n) return
      closeSearch()
      qInput.blur()
      focus(n)
    }
    listen(qInput, 'input', showSearch)
    listen(qInput, 'focus', showSearch)
    listen(qInput, 'keydown', e => {
      if (e.key === 'Escape') {
        qInput.value = ''
        closeSearch()
        qInput.blur()
        return
      }
      if (resEl.hidden || !hits.length) return
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        cur = (cur + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length
        $$('li', resEl).forEach((li, i) => li.classList.toggle('on', i === cur))
        $$('li', resEl)[cur]?.scrollIntoView({ block: 'nearest' })
      } else if (e.key === 'Enter') {
        e.preventDefault()
        chooseSearch(cur)
      }
    })
    listen(resEl, 'mousedown', e => {
      const li = e.target.closest('li[data-i]')
      if (li) {
        e.preventDefault()
        chooseSearch(+li.dataset.i)
      }
    })
    listen(qInput, 'blur', () => setTimeout(closeSearch, 120))

    function resize() {
      if (st.mode.empty) {
        GD.resize()
        return
      }
      if (!geom()) return
      layout()
      snap()
      Object.assign(st, fitCam())
      st.anim = false
      draw()
      followPop()
    }

    const observer = new ResizeObserver(() => resize())
    observer.observe(stage)

    let themeObserver = null
    if (!initialTheme && !onToggleTheme && portalShell && typeof root.MutationObserver === 'function') {
      themeObserver = new root.MutationObserver(() => {
        const nextDark = portalShell.dataset?.theme !== 'light'
        if (nextDark !== dark) retheme(nextDark)
      })
      themeObserver.observe(portalShell, { attributes: true, attributeFilter: ['data-theme'] })
    }

    const hintTimer = setTimeout(() => hint.classList.add('off'), 9000)
    setMode(m0.key, false)
    syncEditChrome()
    resize()

    return {
      retheme,
      resize,
      setMode,
      ensurePartVisible(partKey) {
        if (!availableParts.some(p => p.key === partKey)) return
        if (st.mode.parts.includes(partKey)) return
        const nextSet = new Set(st.mode.parts)
        nextSet.add(partKey)
        const nextKey = availableParts.filter(p => nextSet.has(p.key)).map(p => p.key).join(',')
        if (nextKey) setMode(nextKey, true)
      },
      setEditing,
      getData: () => cloneGraphData(curNodes, curEdges),
      setData(nextGraph, opts = {}) {
        if (!nextGraph || !Array.isArray(nextGraph.nodes) || !Array.isArray(nextGraph.edges)) return
        hasCustomEdits = Boolean(opts.hasCustomEdits)
        closeExportMenu()
        if (edState) closeEditor()
        rebuildGraph(nextGraph.nodes, nextGraph.edges, {
          notify: false,
          refit: opts.refit !== false,
          toast: opts.toast || '',
        })
        if (opts.clearUndo) undoStack.length = 0
        syncEditChrome()
      },
      getStage: () => stage,
      getCanvas: () => cv,
      showToast,
      focusName(name) {
        const n = st.nodes.find(x => (x.name === name || x.rawLabel === name) && has(x.layer))
        if (n) focus(n)
        return !!n
      },
      unfocus() { focus(null) },
      destroy() {
        GD.hide()
        clearTimeout(hintTimer)
        clearTimeout(toastTimer)
        if (raf) cancelAnimationFrame(raf)
        events.abort()
        observer.disconnect()
        themeObserver?.disconnect()
        themeObserver = null
        graph.remove()
      },
    }
  }

  let mountCount = 0
  root.MajorPanoramaRelations = {
    mount,
    buildGraph,
    cloneGraphData,
    getDeleteImpact,
    addNode,
    updateNode,
    deleteNode,
    diffGraph,
    applyPatch,
  }
})(globalThis)
