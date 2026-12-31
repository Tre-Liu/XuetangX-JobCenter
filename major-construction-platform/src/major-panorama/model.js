;(function (root) {
  // Curriculum alignment proposed from the named courses and the 2026 plan.
  const coursesInView = [
    ['B261306',[3,6],'建立 BIM 模型并验证共享坐标、构件属性和交付要求',['B261315','B261320']],
    ['B261307',[3,6],'采集和复核现场测量数据，评估测量误差',['B261313','B261322']],
    ['B261305',[3],'根据构件受力和构造条件识读并复核结构图',['B261310','B261320']],
    ['B261310',[3,7],'识别建筑结构构造和施工技术要点，复核关键节点',['B261311','B261312']],
    ['B261311',[2,7],'编制智能建造施工方案，校核作业组织和风险控制',['B261317','B261312']],
    ['B261313',[6,8],'配置工程监测方案，判读异常数据并提出复核措施',['B261324','B261333']],
    ['B261320',[4,7],'完成预制构件深化建模，复核碰撞、连接节点和生产图',['B261327','B261315']],
    ['B261322',[6,7],'标定现场作业设备并验证施工机器人的作业轨迹',['B261311','B261324']],
    ['B261324',[4,8],'部署智慧工地感知设备，验证网络接入与数据传输',['B261317','B261333']],
    ['B261317',[5,8],'编排施工任务并利用智慧管理平台追踪风险与交付成果',['B261312','B261333']],
    ['B261312',[1,2],'依据规范组织质量检查、安全巡检及整改闭环',['B261311','B261327']],
    ['B261315',[6,7],'开展多专业图模协同，完成模型检查和问题交付',['B261306','B261320']],
    ['B261327',[4,7],'编制装配式构件生产工序并复核进场质量',['B261320','B261312']],
    ['B261333',[4,8],'结合设备台账与运行数据分析建筑运维状态',['B261324','B261313']],
  ]
  const goalLabels = ['理想信念与家国情怀','人文科学与数字思维','职业道德与工匠精神','国际视野与终身学习',
    '掌握智能建造基础','技术研发与工艺改造','提供智能建造技术服务','解决复杂工程问题',
    '复合岗位与跨专业协作','技术创新与就业创业','面向建筑工程一线岗位']
  const goalsByRequirement = [
    [1,3],[3,8],[2,5],[5,7],[4,9],[6,8,10],[5,6,7,11],[7,8,9,11],
  ]

  function build(input) {
    const {catalogue, outlines, chains = [], segments = [], jobs = [], industryLinks = [], jobLinks = [], industryEnabled = true} = input || {}
    if (!catalogue?.existing) return {nodes:[],edges:[]}
    const {existing} = catalogue
    const nodes = new Map()
    const edges = new Map()
    const add = (id, layer, label, detail, extra) => {
      const node = Object.assign({id, layer, label, detail}, extra)
      nodes.set(id, node)
      return node
    }
    const connect = (from,to) => {
      if (nodes.has(from) && nodes.has(to)) edges.set(JSON.stringify([from,to]),{from,to})
    }
    const groupByJob = new Map()
    const jobNodeById = new Map()
    if (industryEnabled) {
      for (const {id,name} of chains) add(id,0,name,'来源：专业产业链库')
      for (const {id,name} of segments) add(id,1,name,'来源：专业产业环节库')
      for (const {chainId,industryNodeId} of industryLinks) connect(chainId,industryNodeId)
      const members = new Map()
      for (const {id,name,groupName,industryNodeId} of jobs) {
        const group = groupName?.trim() || name
        const groupId = 'group:'+group
        groupByJob.set(id,groupId)
        if (!members.has(groupId)) members.set(groupId,{group,jobs:[]})
        members.get(groupId).jobs.push({id,name,industryNodeId})
      }
      for (const [groupId,{group,jobs:groupJobs}] of members) {
        add(groupId,2,group,'专业岗位库（岗位画像）：'+groupJobs.map(j => j.name).join('、'),{isGroup:true})
        for (const job of groupJobs) {
          if (job.industryNodeId) connect(job.industryNodeId,groupId)
          const jobNodeId = 'job:'+job.id
          jobNodeById.set(job.id,jobNodeId)
          add(jobNodeId,2,job.name,'所属岗位群：'+group,{groupId})
          connect(groupId,jobNodeId)
        }
      }
      for (const {jobId,industryNodeId} of jobLinks) connect(industryNodeId,groupByJob.get(jobId))
    }

    const goalEntries = [...existing.goals.matchAll(/^目标(\d+)\s*[：:]\s*(.+)$/gm)]
    for (const [,id,description] of goalEntries) {
      add('goal:'+id,3,goalLabels[Number(id)-1] || '培养目标 '+id,description,{num:Number(id),code:'目标'+id})
    }
    const requirements = [...existing.requirements.matchAll(/^R(\d+)\s+([^\n]+)\n([\s\S]*?)(?=^R\d+\s|$\s*$)/gm)]
    const catalogueById = new Map(catalogue.courses.map(course=>[course.id,course]))
    const outlineById = new Map((outlines || []).map(outline=>[outline.id,outline]))
    for (const [,id,name,description] of requirements) {
      add('requirement:'+id,4,name.trim(),description.trim(),{num:Number(id),code:'R'+id})
      for (const goal of goalsByRequirement[Number(id)-1] || []) connect('goal:'+goal,'requirement:'+id)
    }

    const objVerbs = [
      '理解并掌握{t}的基本原理与规范要求',
      '能够运用{t}的方法开展工程分析与复核',
      '能够综合运用{t}完成工程设计与协同交付',
      '能够围绕{t}开展工艺优化与质量控制',
      '能够结合{t}进行复杂工程问题诊断与风险评估',
      '具备{t}相关的智能建造实践与综合应用能力',
    ]
    const activeCourses = []
    for (const [id,reqs,objective] of coursesInView) {
      const course = catalogueById.get(id)
      if (!course) continue
      const courseId = 'course:'+id
      add(courseId,5,course.name,[course.type,course.semester,'来源：教务课程库'].filter(Boolean).join(' · '),{
        module:course.type || '',
        semester:course.semester || '',
      })
      activeCourses.push({id,course,courseId,objective,reqs})
    }

    for (const {id,course,courseId,objective,reqs} of activeCourses) {
      for (const requirement of reqs) {
        for (const jobId of course.jobIds || []) {
          const sourceId = jobNodeById.get(jobId) || groupByJob.get(jobId)
          for (const goal of goalsByRequirement[requirement-1] || []) connect(sourceId,'goal:'+goal)
        }
      }
      const outline = outlineById.get(id)
      const topics = outline?.topics || []
      const groupCount = Math.max(6, Math.min(8, topics.length || 6))
      const objIds = []
      for (let groupIndex = 0; groupIndex < groupCount; groupIndex++) {
        const objectiveId = groupIndex === 0 ? 'course-goal:'+id : 'course-goal:'+id+':'+(groupIndex+1)
        const unit = topics[groupIndex % Math.max(1, topics.length)]
        const topicName = unit ? `「${unit.name}」` : `「${course.name}」`
        const desc = groupIndex === 0
          ? objective
          : objVerbs[groupIndex % objVerbs.length].replace('{t}', topicName)
        add(objectiveId,6,'课程目标'+(groupIndex+1),desc,{courseId,objectiveIndex:groupIndex})
        connect(courseId,objectiveId)
        objIds.push(objectiveId)
      }
      if (reqs.length && objIds.length) {
        const pairCount = Math.max(reqs.length, objIds.length)
        for (let i = 0; i < pairCount; i++) {
          connect('requirement:'+reqs[i % reqs.length], objIds[i % objIds.length])
        }
      }
      let kpSeq = 0
      topics.forEach((unit, unitIndex) => {
        const primaryObj = objIds[unitIndex % groupCount]
        for (const [sectionIndex,section] of unit.sections.entries()) {
          for (const [pointIndex,point] of section.points.entries()) {
            kpSeq += 1
            const pointId = 'point:'+id+':'+[unitIndex,sectionIndex,pointIndex].join('.')
            add(pointId,7,point,[course.name,unit.name,section.name,outline.source].filter(Boolean).join(' · '),{
              courseId,
              primaryObjectiveId:primaryObj,
              unitIndex,
              level: pointIndex === 0 ? 1 : 2,
            })
            connect(primaryObj,pointId)
            // 课程目标 <-> 知识点多对多关联
            if (kpSeq % 2 === 0) connect(objIds[(unitIndex + 1) % groupCount], pointId)
            if (kpSeq % 3 === 0) connect(objIds[groupCount - 1], pointId)
          }
        }
      })
    }
    return {nodes:[...nodes.values()],edges:[...edges.values()]}
  }

  const MAX_NODES = 5000
  const MAX_NAME = 160
  const MAX_DETAIL = 1200

  const NODE_TYPES = [
    { key: 'chain', label: '产业链', layer: 0, isGroup: false },
    { key: 'segment', label: '产业环节', layer: 1, isGroup: false },
    { key: 'job-group', label: '岗位群', layer: 2, isGroup: true },
    { key: 'job', label: '岗位', layer: 2, isGroup: false },
    { key: 'goal', label: '培养目标', layer: 3, isGroup: false },
    { key: 'requirement', label: '毕业要求', layer: 4, isGroup: false },
    { key: 'course', label: '课程', layer: 5, isGroup: false },
    { key: 'course-goal', label: '课程目标', layer: 6, isGroup: false },
    { key: 'point', label: '知识点', layer: 7, isGroup: false },
  ]
  const LAYER_NAMES = ['产业链', '产业环节', '岗位', '培养目标', '毕业要求', '课程', '课程目标', '知识点']
  const TYPE_BY_LABEL = new Map([
    ...NODE_TYPES.map(t => [t.label, t]),
    ['课程体系', NODE_TYPES[6]],
  ])
  const TYPE_OF_NODE = n => {
    if (n?.layer === 2 && n.isGroup) return NODE_TYPES[2]
    return NODE_TYPES.find(t => t.layer === n?.layer && !t.isGroup) || null
  }

  const clean = v => String(v ?? '').trim()
  const stripMark = v => clean(v).replace(/[*＊]/g, '')
  const normKey = v => clean(v).toLowerCase().replace(/[\s·、，,；;。：:（）()[\]【】《》“”"'!?！？/\\|_-]+/g, '')
  const edgeKey = (from, to) => JSON.stringify([String(from), String(to)])

  const displayWidth = text => Array.from(String(text || '')).reduce((sum, ch) => sum + (ch.charCodeAt(0) > 127 ? 2 : 1), 0)
  const estimateLines = (text, colWidth, safety = 0.9) => {
    if (!text) return 1
    const usable = Math.max(10, (colWidth - 2) * safety)
    return Math.max(1, String(text).split('\n').reduce((sum, para) => sum + (para ? Math.max(1, Math.ceil(displayWidth(para) / usable)) : 1), 0))
  }

  function matchHeader(row, expected) {
    if (!Array.isArray(row)) return false
    const trimmed = row.map(stripMark)
    while (trimmed.length && !trimmed.at(-1)) trimmed.pop()
    if (trimmed.length !== expected.length) return false
    return expected.every((opts, i) => (Array.isArray(opts) ? opts.includes(trimmed[i]) : trimmed[i] === opts))
  }

  function cloneData(data) {
    return {
      nodes: (data?.nodes || []).map(n => ({ ...n })),
      edges: (data?.edges || []).map(e => ({ from: String(e.from), to: String(e.to) })),
    }
  }

  function layerSortOrder(n) {
    return n.layer * 2 + (n.layer === 2 && !n.isGroup ? 1 : 0)
  }

  function buildParentLabelMap(nodes) {
    const byId = new Map(nodes.map(n => [String(n.id), n]))
    const parentOf = new Map()
    for (const n of nodes) {
      let pid = ''
      if (n.layer === 2 && !n.isGroup && n.groupId) pid = String(n.groupId)
      else if ((n.layer === 6 || n.layer === 7) && n.courseId) pid = String(n.courseId)
      const pNode = pid ? byId.get(pid) : null
      if (pNode) parentOf.set(String(n.id), pNode.label)
    }
    return parentOf
  }

  const SHEET_INDUSTRY = '产业图谱'
  const SHEET_MAJOR = '专业图谱'
  const SHEET_COURSE = '课程图谱'
  const SPLIT_MULTI = /[；;\n\r]+/
  const splitRefs = v => clean(v).split(SPLIT_MULTI).map(clean).filter(Boolean)
  const extractNum = text => {
    const m = clean(text).match(/(\d+)/)
    return m ? Number(m[1]) : undefined
  }
  const makeSheet = (xlsx, notice, header, rows, widths, minNoticeHpt = 110, baseRowHpt = 28) => {
    const sheet = xlsx.utils.aoa_to_sheet([[notice], header, ...rows])
    sheet['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: header.length - 1 } }]
    sheet['!cols'] = widths.map(wch => ({ wch }))
    const totalW = widths.reduce((s, w) => s + w, 0)
    sheet['!rows'] = [
      { hpt: Math.max(minNoticeHpt, Math.ceil(estimateLines(notice, totalW) * 16.5 + 24)) },
      { hpt: 26 },
      ...rows.map(r => ({ hpt: Math.max(baseRowHpt, Math.ceil(r.reduce((m, val, i) => Math.max(m, estimateLines(val, widths[i] || 28)), 1) * 18.5 + 10)) })),
    ]
    return sheet
  }

  function workbook(xlsx, data = { nodes: [], edges: [] }, options = {}) {
    const book = xlsx.utils.book_new()
    const isTemplate = Boolean(options.template)
    const nodes = [...(data?.nodes || [])].sort((a, b) => layerSortOrder(a) - layerSortOrder(b))
    const byId = new Map(nodes.map(n => [String(n.id), n]))
    const parentLabelOf = buildParentLabelMap(nodes)
    const suffix = isTemplate ? '，正式导入前请替换为实际内容。' : '。'

    // Build adjacency maps
    const incomingById = new Map()
    const outgoingById = new Map()
    for (const e of data?.edges || []) {
      const f = String(e.from)
      const t = String(e.to)
      if (!byId.has(f) || !byId.has(t) || f === t) continue
      if (!incomingById.has(t)) incomingById.set(t, [])
      incomingById.get(t).push(f)
      if (!outgoingById.has(f)) outgoingById.set(f, [])
      outgoingById.get(f).push(t)
    }
    const uniq = list => [...new Set(list)]
    const inOfLayer = (id, layer, isGroupFilter) => uniq((incomingById.get(String(id)) || []).filter(fid => {
      const fn = byId.get(fid)
      if (!fn || fn.layer !== layer) return false
      if (isGroupFilter !== undefined && Boolean(fn.isGroup) !== isGroupFilter) return false
      return true
    })).map(fid => byId.get(fid))

    // Disambiguation for job labels if duplicates exist across groups
    const jobLabelCount = new Map()
    for (const n of nodes) {
      if (n.layer === 2 && !n.isGroup) {
        jobLabelCount.set(n.label, (jobLabelCount.get(n.label) || 0) + 1)
      }
    }
    const jobRefOf = n => {
      if ((jobLabelCount.get(n.label) || 0) <= 1) return clean(n.label)
      const pLabel = parentLabelOf.get(String(n.id)) || ''
      return pLabel ? `${pLabel}::${clean(n.label)}` : clean(n.label)
    }

    // 1) 产业图谱
    const chains = nodes.filter(n => n.layer === 0)
    const segments = nodes.filter(n => n.layer === 1)
    const jobGroups = nodes.filter(n => n.layer === 2 && n.isGroup)
    const jobs = nodes.filter(n => n.layer === 2 && !n.isGroup)

    const segFirstChain = new Map()
    const grpFirstAnchor = new Map()
    const industryRows = []

    for (const ch of chains) {
      industryRows.push([clean(ch.label), '', '', '', clean(ch.detail)])
    }
    for (const seg of segments) {
      const upChains = inOfLayer(seg.id, 0)
      if (upChains.length) {
        segFirstChain.set(String(seg.id), clean(upChains[0].label))
        upChains.forEach((ch, idx) => {
          industryRows.push([clean(ch.label), clean(seg.label), '', '', idx === 0 ? clean(seg.detail) : ''])
        })
      } else {
        segFirstChain.set(String(seg.id), '')
        industryRows.push(['', clean(seg.label), '', '', clean(seg.detail)])
      }
    }
    for (const grp of jobGroups) {
      const upSegs = inOfLayer(grp.id, 1)
      if (upSegs.length) {
        const firstSeg = upSegs[0]
        grpFirstAnchor.set(String(grp.id), { chain: segFirstChain.get(String(firstSeg.id)) || '', seg: clean(firstSeg.label) })
        upSegs.forEach((seg, idx) => {
          industryRows.push([segFirstChain.get(String(seg.id)) || '', clean(seg.label), clean(grp.label), '', idx === 0 ? clean(grp.detail) : ''])
        })
      } else {
        const upChains = inOfLayer(grp.id, 0)
        if (upChains.length) {
          grpFirstAnchor.set(String(grp.id), { chain: clean(upChains[0].label), seg: '' })
          upChains.forEach((ch, idx) => {
            industryRows.push([clean(ch.label), '', clean(grp.label), '', idx === 0 ? clean(grp.detail) : ''])
          })
        } else {
          grpFirstAnchor.set(String(grp.id), { chain: '', seg: '' })
          industryRows.push(['', '', clean(grp.label), '', clean(grp.detail)])
        }
      }
    }
    for (const job of jobs) {
      const groupNode = (job.groupId && byId.get(String(job.groupId))) || inOfLayer(job.id, 2, true)[0] || null
      if (groupNode) {
        const anchor = grpFirstAnchor.get(String(groupNode.id)) || { chain: '', seg: '' }
        industryRows.push([anchor.chain, anchor.seg, clean(groupNode.label), clean(job.label), clean(job.detail)])
      } else {
        const upSegs = inOfLayer(job.id, 1)
        if (upSegs.length) {
          upSegs.forEach((seg, idx) => {
            industryRows.push([segFirstChain.get(String(seg.id)) || '', clean(seg.label), '', clean(job.label), idx === 0 ? clean(job.detail) : ''])
          })
        } else {
          const upChains = inOfLayer(job.id, 0)
          if (upChains.length) {
            upChains.forEach((ch, idx) => {
              industryRows.push([clean(ch.label), '', '', clean(job.label), idx === 0 ? clean(job.detail) : ''])
            })
          } else {
            industryRows.push(['', '', '', clean(job.label), clean(job.detail)])
          }
        }
      }
    }

    const industryHeader = ['产业链*', '产业环节', '岗位群', '岗位', '节点说明']
    const industryNotice =
      '模板使用说明：\n' +
      '* 为必填字段。本表用于维护产业图谱四级结构（产业链 → 产业环节 → 岗位群 → 岗位），逐级填写对应名称即可自动建立上下级关联。\n' +
      '1. 单独维护某一级节点说明时，保留该级及左侧路径列，右侧更低层级列留空；「节点说明」归属本行最右侧的非空节点（不超过 1200 字）。\n' +
      '2. 同一产业环节关联多条产业链，或同一岗位群关联多个产业环节时，分别另起一行填写对应路径即可，系统自动去重合并节点。\n' +
      '3. 若岗位暂未划分岗位群，可留空「岗位群」列并直接填写「产业环节」与「岗位」；若本专业暂不维护产业图谱，可整表留空。\n' +
      '4. 请不要删除第1行说明和第2行表头，从第3行开始填写' + suffix
    const industryWidths = [28, 30, 26, 30, 56]
    xlsx.utils.book_append_sheet(book, makeSheet(xlsx, industryNotice, industryHeader, industryRows, industryWidths, 118, 28), SHEET_INDUSTRY)

    // 2) 专业图谱
    const goals = nodes.filter(n => n.layer === 3)
    const reqs = nodes.filter(n => n.layer === 4)
    const majorRows = []
    for (const goal of goals) {
      const upJobs = inOfLayer(goal.id, 2, false)
      const jobRefs = uniq(upJobs.map(jobRefOf)).join('；')
      majorRows.push([clean(goal.label), '', jobRefs, clean(goal.detail)])
    }
    for (const req of reqs) {
      const upGoals = inOfLayer(req.id, 3)
      if (upGoals.length) {
        upGoals.forEach((goal, idx) => {
          majorRows.push([clean(goal.label), clean(req.label), '', idx === 0 ? clean(req.detail) : ''])
        })
      } else {
        majorRows.push(['', clean(req.label), '', clean(req.detail)])
      }
    }

    const majorHeader = ['培养目标*', '毕业要求', '关联岗位', '节点说明']
    const majorNotice =
      '模板使用说明：\n' +
      '* 为必填字段。本表用于维护专业图谱两级结构（培养目标 → 毕业要求）及产业岗位对培养目标的支撑关系。\n' +
      '1. 维护培养目标时，填写「培养目标」及可选的「关联岗位」「节点说明」，并将「毕业要求」留空；培养目标可不关联岗位，关联多个岗位时用中文分号“；”或换行分隔。\n' +
      '2. 维护毕业要求及其与培养目标的对应关系时，同时填写「培养目标」与「毕业要求」及可选的「节点说明」，并将「关联岗位」留空（毕业要求不能关联岗位）。「节点说明」归属本行最深层级节点（有毕业要求归属毕业要求，否则归属培养目标）。\n' +
      '3. 同一毕业要求对应多个培养目标时，分别另起一行填写对应培养目标与毕业要求即可，系统自动去重合并节点。\n' +
      '4. 若本专业暂不维护专业图谱，可整表留空；请不要删除第1行说明和第2行表头，从第3行开始填写' + suffix
    const majorWidths = [34, 30, 34, 56]
    xlsx.utils.book_append_sheet(book, makeSheet(xlsx, majorNotice, majorHeader, majorRows, majorWidths, 118, 28), SHEET_MAJOR)

    // 3) 课程图谱（按课程分组输出）
    const courses = nodes.filter(n => n.layer === 5)
    const courseObjsByCourse = new Map()
    const courseKpsByCourse = new Map()
    const orphanObjs = []
    const orphanKps = []
    for (const n of nodes) {
      if (n.layer === 6) {
        const cid = n.courseId && byId.has(String(n.courseId)) ? String(n.courseId) : (inOfLayer(n.id, 5)[0]?.id ? String(inOfLayer(n.id, 5)[0].id) : '')
        if (cid) {
          if (!courseObjsByCourse.has(cid)) courseObjsByCourse.set(cid, [])
          courseObjsByCourse.get(cid).push(n)
        } else {
          orphanObjs.push(n)
        }
      } else if (n.layer === 7) {
        const cid = n.courseId && byId.has(String(n.courseId)) ? String(n.courseId) : ''
        if (cid) {
          if (!courseKpsByCourse.has(cid)) courseKpsByCourse.set(cid, [])
          courseKpsByCourse.get(cid).push(n)
        } else {
          const upObj = inOfLayer(n.id, 6)[0]
          const inferredCid = upObj?.courseId && byId.has(String(upObj.courseId)) ? String(upObj.courseId) : ''
          if (inferredCid) {
            if (!courseKpsByCourse.has(inferredCid)) courseKpsByCourse.set(inferredCid, [])
            courseKpsByCourse.get(inferredCid).push(n)
          } else {
            orphanKps.push(n)
          }
        }
      }
    }

    const courseRows = []
    for (const crs of courses) {
      const cid = String(crs.id)
      courseRows.push([clean(crs.module), clean(crs.label), '', '', '', clean(crs.detail)])
      const objs = courseObjsByCourse.get(cid) || []
      for (const obj of objs) {
        const upReqs = inOfLayer(obj.id, 4)
        const reqRefs = uniq(upReqs.map(r => clean(r.label))).join('；')
        courseRows.push(['', clean(crs.label), clean(obj.label), '', reqRefs, clean(obj.detail)])
      }
      const kps = courseKpsByCourse.get(cid) || []
      for (const kp of kps) {
        const upObjs = inOfLayer(kp.id, 6)
        const primaryId = kp.primaryObjectiveId ? String(kp.primaryObjectiveId) : ''
        const orderedObjs = [...upObjs].sort((a, b) => {
          const pa = String(a.id) === primaryId ? 0 : 1
          const pb = String(b.id) === primaryId ? 0 : 1
          return pa - pb
        })
        const objLabels = uniq(orderedObjs.map(o => clean(o.label))).join('；')
        courseRows.push(['', clean(crs.label), objLabels, clean(kp.label), '', clean(kp.detail)])
      }
    }
    for (const obj of orphanObjs) {
      const upReqs = inOfLayer(obj.id, 4)
      const reqRefs = uniq(upReqs.map(r => clean(r.label))).join('；')
      courseRows.push(['', '', clean(obj.label), '', reqRefs, clean(obj.detail)])
    }
    for (const kp of orphanKps) {
      const upObjs = inOfLayer(kp.id, 6)
      const objLabels = uniq(upObjs.map(o => clean(o.label))).join('；')
      courseRows.push(['', '', objLabels, clean(kp.label), '', clean(kp.detail)])
    }

    const courseHeader = ['课程模块', '课程名称*', '课程目标', '知识点', '关联毕业要求', '节点说明']
    const courseNotice =
      '模板使用说明：\n' +
      '* 为必填字段。本表用于维护课程图谱三级结构（课程 → 课程目标 → 知识点）及毕业要求对课程目标的支撑关系。\n' +
      '1. 维护课程信息时，填写「课程名称」及可选的「课程模块」「节点说明」，「课程目标」「知识点」「关联毕业要求」留空。\n' +
      '2. 维护课程目标时，填写「课程名称」「课程目标」及可选的「关联毕业要求」「节点说明」，「知识点」留空；仅课程目标可关联毕业要求，关联多项时用中文分号“；”或换行分隔（不同课程可包含同名课程目标，系统按所属课程自动区分）。\n' +
      '3. 维护知识点时，填写「课程名称」「知识点」及可选的「课程目标」「节点说明」，「关联毕业要求」留空；同一知识点关联多个课程目标时，可在「课程目标」列用中文分号“；”分隔或分多行填写。「节点说明」归属本行最深层级节点（有知识点归属知识点，否则有课程目标归属课程目标，否则归属课程）。\n' +
      '4. 请不要删除第1行说明和第2行表头，从第3行开始填写' + suffix
    const courseWidths = [16, 26, 24, 28, 32, 52]
    xlsx.utils.book_append_sheet(book, makeSheet(xlsx, courseNotice, courseHeader, courseRows, courseWidths, 124, 28), SHEET_COURSE)
    return book
  }

  function templateWorkbook(xlsx) {
    const sample = {
      nodes: [
        { id: 'chain-1', layer: 0, label: '生物制造核心产业链', detail: '覆盖上游菌种设计、发酵中试到下游纯化制备的产业链条' },
        { id: 'seg-1', layer: 1, label: '发酵与过程工程', detail: '核心工艺放大与过程控制环节' },
        { id: 'grp-1', layer: 2, isGroup: true, label: '过程工程岗位群', detail: '面向中试放大与连续生产过程的岗位群' },
        { id: 'job-1', layer: 2, isGroup: false, groupId: 'grp-1', label: '发酵工艺工程师', detail: '负责工艺参数优化、溶氧传质核算与批次放行' },
        { id: 'job-2', layer: 2, isGroup: false, groupId: 'grp-1', label: '过程自动化工程师', detail: '负责发酵在线监测、PAT 控制系统与工艺数据采集' },
        { id: 'goal-1', layer: 3, label: '掌握生物制造工程基础', detail: '具备微生物代谢调控与发酵过程工程基础' },
        { id: 'goal-2', layer: 3, label: '具备工程伦理与绿色制造意识', detail: '恪守生物安全、质量管理规范与绿色低碳发展理念' },
        { id: 'req-1', layer: 4, label: '工程知识', detail: '能够运用数学、生物学与工程原理分析复杂生产问题' },
        { id: 'crs-1', layer: 5, module: '专业核心课', label: '发酵工程', detail: '专业核心课程 · 工艺设计与放大主干课程' },
        { id: 'obj-1', layer: 6, courseId: 'crs-1', objectiveIndex: 0, label: '课程目标1', detail: '掌握发酵动力学模型与过程参数调控方法' },
        { id: 'obj-2', layer: 6, courseId: 'crs-1', objectiveIndex: 1, label: '课程目标2', detail: '能够分析中试放大中的溶氧传质与补料控制策略' },
        { id: 'kp-1', layer: 7, courseId: 'crs-1', primaryObjectiveId: 'obj-1', label: '发酵动力学', detail: '菌体生长、底物消耗与产物合成耦合方程' },
      ],
      edges: [
        { from: 'chain-1', to: 'seg-1' },
        { from: 'seg-1', to: 'grp-1' },
        { from: 'grp-1', to: 'job-1' },
        { from: 'grp-1', to: 'job-2' },
        { from: 'job-1', to: 'goal-1' },
        { from: 'job-2', to: 'goal-1' },
        { from: 'goal-1', to: 'req-1' },
        { from: 'req-1', to: 'obj-1' },
        { from: 'req-1', to: 'obj-2' },
        { from: 'crs-1', to: 'obj-1' },
        { from: 'crs-1', to: 'obj-2' },
        { from: 'obj-1', to: 'kp-1' },
        { from: 'obj-2', to: 'kp-1' },
      ],
    }
    return workbook(xlsx, sample, { template: true })
  }

  function findHeaderRow(rows, expected) {
    if (rows.length && matchHeader(rows[0], expected)) return 0
    if (rows.length > 1 && matchHeader(rows[1], expected)) return 1
    return -1
  }

  function resolveCrossRef(nodes, parentLabelById, refText, targetLayers) {
    const ref = clean(refText)
    if (!ref) return null
    const allow = new Set(targetLayers)
    const candidates = nodes.filter(n => allow.has(n.layer) && !(n.layer === 2 && n.isGroup))
    if (ref.includes('::')) {
      const sep = ref.indexOf('::')
      const pLabel = ref.slice(0, sep).trim()
      const nLabel = ref.slice(sep + 2).trim()
      const exact = candidates.find(n => n.label === nLabel && (parentLabelById.get(String(n.id)) || '') === pLabel)
      if (exact) return exact
    }
    for (const layer of targetLayers) {
      const sameLayer = candidates.filter(n => n.layer === layer)
      const byLabel = sameLayer.find(n => n.label === ref)
      if (byLabel) return byLabel
      if (layer === 4 || layer === 3) {
        const byCode = sameLayer.find(n => clean(n.code) && clean(n.code) === ref)
        if (byCode) return byCode
        const byCodeLabel = sameLayer.find(n => clean(n.code) && `${clean(n.code)} ${clean(n.label)}` === ref)
        if (byCodeLabel) return byCodeLabel
      }
      const byId = sameLayer.find(n => String(n.id) === ref)
      if (byId) return byId
    }
    return null
  }

  function parseThreeSheetWorkbook(readSheet, book) {
    const issues = []
    const pendingLinks = []
    const nodes = []
    const nodeByKey = new Map()
    const edgeMap = new Map()
    const parentLabelById = new Map()
    const seqByLayer = new Map()

    const nextId = layer => {
      const n = (seqByLayer.get(layer) || 0) + 1
      seqByLayer.set(layer, n)
      return `imp-l${layer}-${n}`
    }
    const ensureNode = (key, layer, label, extra = {}, sheetName, line) => {
      const name = clean(label)
      if (!name) return null
      if (name.length > MAX_NAME) throw new Error(`「${sheetName}」第 ${line} 行的节点名称超过 ${MAX_NAME} 字。`)
      let node = nodeByKey.get(key)
      if (!node) {
        if (nodes.length >= MAX_NODES) throw new Error(`单张全景图谱最多支持 ${MAX_NODES} 个节点。`)
        node = { id: nextId(layer), layer, label: name, detail: '', ...extra }
        nodes.push(node)
        nodeByKey.set(key, node)
      } else {
        for (const field of ['code', 'module', 'groupId', 'courseId', 'primaryObjectiveId']) {
          if (extra[field] !== undefined && extra[field] !== '' && !node[field]) {
            node[field] = extra[field]
          }
        }
        if (extra.num !== undefined && node.num === undefined) node.num = extra.num
      }
      return node
    }
    const applyDetail = (node, detail, sheetName, line) => {
      const text = clean(detail)
      if (!node || !text) return
      if (text.length > MAX_DETAIL) throw new Error(`「${sheetName}」第 ${line} 行的节点说明超过 ${MAX_DETAIL} 字。`)
      if (!node.detail) node.detail = text
    }
    const addEdge = (from, to) => {
      if (!from || !to || from === to) return
      edgeMap.set(edgeKey(from, to), { from: String(from), to: String(to) })
    }

    const jobLinkRequests = []
    const objReqLinkRequests = []

    // 1) 产业图谱
    if (book.Sheets[SHEET_INDUSTRY]) {
      const rows = readSheet(SHEET_INDUSTRY)
      const hIdx = findHeaderRow(rows, ['产业链', '产业环节', '岗位群', '岗位', ['节点说明', '说明']])
      if (hIdx < 0) throw new Error(`「${SHEET_INDUSTRY}」表头不匹配，请使用专业全景图谱导入模板。`)
      for (const [idx, row] of rows.slice(hIdx + 1).entries()) {
        if (!Array.isArray(row) || !row.some(v => clean(v))) continue
        const line = idx + hIdx + 2
        const chainName = clean(row[0])
        const segName = clean(row[1])
        const grpName = clean(row[2])
        const jobName = clean(row[3])
        const detail = clean(row[4])

        const chainNode = chainName ? ensureNode(`0:${chainName}`, 0, chainName, {}, SHEET_INDUSTRY, line) : null
        const segNode = segName ? ensureNode(`1:${segName}`, 1, segName, {}, SHEET_INDUSTRY, line) : null
        const grpNode = grpName ? ensureNode(`2g:${grpName}`, 2, grpName, { isGroup: true }, SHEET_INDUSTRY, line) : null
        const jobKey = `2:${grpNode ? grpNode.label : ''}:${jobName}`
        const jobNode = jobName
          ? ensureNode(jobKey, 2, jobName, { isGroup: false, ...(grpNode ? { groupId: grpNode.id } : {}) }, SHEET_INDUSTRY, line)
          : null
        if (jobNode && grpNode) {
          if (!jobNode.groupId) jobNode.groupId = grpNode.id
          parentLabelById.set(String(jobNode.id), grpNode.label)
        }
        const pathNodes = [chainNode, segNode, grpNode, jobNode].filter(Boolean)
        for (let i = 0; i < pathNodes.length - 1; i++) {
          addEdge(pathNodes[i].id, pathNodes[i + 1].id)
        }
        if (pathNodes.length) applyDetail(pathNodes[pathNodes.length - 1], detail, SHEET_INDUSTRY, line)
      }
    }

    // 2) 专业图谱
    if (book.Sheets[SHEET_MAJOR]) {
      const rows = readSheet(SHEET_MAJOR)
      const hIdx = findHeaderRow(rows, ['培养目标', '毕业要求', '关联岗位', ['节点说明', '说明']])
      if (hIdx < 0) throw new Error(`「${SHEET_MAJOR}」表头不匹配，请使用专业全景图谱导入模板。`)
      for (const [idx, row] of rows.slice(hIdx + 1).entries()) {
        if (!Array.isArray(row) || !row.some(v => clean(v))) continue
        const line = idx + hIdx + 2
        const goalName = clean(row[0])
        const reqName = clean(row[1])
        const jobRefs = splitRefs(row[2])
        const detail = clean(row[3])

        if (reqName && jobRefs.length) {
          throw new Error(`「${SHEET_MAJOR}」第 ${line} 行：毕业要求不能关联岗位，请将「关联岗位」留空（仅维护培养目标行时可填写「关联岗位」）。`)
        }

        const goalNode = goalName ? ensureNode(`3:${goalName}`, 3, goalName, {}, SHEET_MAJOR, line) : null
        const reqNode = reqName ? ensureNode(`4:${reqName}`, 4, reqName, {}, SHEET_MAJOR, line) : null
        if (goalNode && reqNode) addEdge(goalNode.id, reqNode.id)
        if (goalNode && !reqName && jobRefs.length) {
          for (const ref of jobRefs) jobLinkRequests.push({ ref, goalId: goalNode.id, sheet: SHEET_MAJOR, line })
        }
        const tail = reqNode || goalNode
        if (tail) applyDetail(tail, detail, SHEET_MAJOR, line)
      }
    }

    // 3) 课程图谱
    if (book.Sheets[SHEET_COURSE]) {
      const rows = readSheet(SHEET_COURSE)
      const hIdx = findHeaderRow(rows, ['课程模块', '课程名称', '课程目标', '知识点', '关联毕业要求', ['节点说明', '说明']])
      if (hIdx < 0) throw new Error(`「${SHEET_COURSE}」表头不匹配，请使用专业全景图谱导入模板。`)
      for (const [idx, row] of rows.slice(hIdx + 1).entries()) {
        if (!Array.isArray(row) || !row.some(v => clean(v))) continue
        const line = idx + hIdx + 2
        const moduleText = clean(row[0])
        const courseName = clean(row[1])
        const objText = clean(row[2])
        const kpName = clean(row[3])
        const reqRefs = splitRefs(row[4])
        const detail = clean(row[5])

        const objNames = splitRefs(objText)
        if (((!objNames.length && !kpName) || kpName) && reqRefs.length) {
          throw new Error(`「${SHEET_COURSE}」第 ${line} 行：只有课程目标可以关联毕业要求，请将「关联毕业要求」填写在对应的课程目标行。`)
        }

        const courseNode = courseName
          ? ensureNode(`5:${courseName}`, 5, courseName, moduleText ? { module: moduleText } : {}, SHEET_COURSE, line)
          : null

        const objNodes = []
        for (const objLabel of objNames) {
          const objKey = `6:${courseNode ? courseNode.id : ''}:${objLabel}`
          const objNode = ensureNode(objKey, 6, objLabel, courseNode ? { courseId: courseNode.id } : {}, SHEET_COURSE, line)
          if (objNode && courseNode) {
            if (!objNode.courseId) objNode.courseId = courseNode.id
            parentLabelById.set(String(objNode.id), courseNode.label)
            addEdge(courseNode.id, objNode.id)
          }
          if (objNode) objNodes.push(objNode)
        }

        if (!kpName && objNodes.length && reqRefs.length) {
          for (const objNode of objNodes) {
            for (const ref of reqRefs) objReqLinkRequests.push({ ref, objId: objNode.id, sheet: SHEET_COURSE, line })
          }
        }

        let kpNode = null
        if (kpName) {
          const kpKey = `7:${courseNode ? courseNode.id : ''}:${kpName}`
          const kpExtra = {}
          if (courseNode) kpExtra.courseId = courseNode.id
          if (objNodes.length) kpExtra.primaryObjectiveId = objNodes[0].id
          kpNode = ensureNode(kpKey, 7, kpName, kpExtra, SHEET_COURSE, line)
          if (kpNode && courseNode) {
            if (!kpNode.courseId) kpNode.courseId = courseNode.id
            parentLabelById.set(String(kpNode.id), courseNode.label)
          }
          for (const objNode of objNodes) {
            addEdge(objNode.id, kpNode.id)
          }
        }

        const tail = kpNode || objNodes[objNodes.length - 1] || courseNode
        if (tail) applyDetail(tail, detail, SHEET_COURSE, line)
      }
    }

    if (!nodes.length) throw new Error('请至少填写 1 个图谱节点。')

    // Cross-sheet reference resolution
    for (const req of jobLinkRequests) {
      const target = resolveCrossRef(nodes, parentLabelById, req.ref, [2])
      if (target) {
        addEdge(target.id, req.goalId)
      } else {
        pendingLinks.push({
          fromLayers: [2],
          fromRef: req.ref,
          toId: req.goalId,
          sheet: req.sheet,
          line: req.line,
          message: `「${req.sheet}」第 ${req.line} 行未找到关联岗位「${req.ref}」。`,
        })
      }
    }
    for (const req of objReqLinkRequests) {
      const target = resolveCrossRef(nodes, parentLabelById, req.ref, [4])
      if (target) {
        addEdge(target.id, req.objId)
      } else {
        pendingLinks.push({
          fromLayers: [4],
          fromRef: req.ref,
          toId: req.objId,
          sheet: req.sheet,
          line: req.line,
          message: `「${req.sheet}」第 ${req.line} 行未找到关联毕业要求「${req.ref}」。`,
        })
      }
    }

    return { nodes, edges: [...edgeMap.values()], issues, pendingLinks }
  }

  function parseWorkbook(xlsx, book) {
    if (!book?.SheetNames?.length) throw new Error('未检测到有效的工作表，请使用专业全景图谱导入模板。')
    const readSheet = name => {
      const sheet = book.Sheets[name]
      if (!sheet?.['!ref']) return []
      const range = xlsx.utils.decode_range(sheet['!ref'])
      if (range.e.r > 10000 || range.e.c > 40) throw new Error('工作表范围过大，请仅保留图谱数据。')
      return xlsx.utils.sheet_to_json(sheet, { header: 1, range: 0, raw: false, blankrows: true })
    }

    // Prefer 3-sheet format (产业图谱 / 专业图谱 / 课程图谱)
    if (book.Sheets[SHEET_INDUSTRY] || book.Sheets[SHEET_MAJOR] || book.Sheets[SHEET_COURSE]) {
      return parseThreeSheetWorkbook(readSheet, book)
    }

    // Backward-compatible legacy 2-sheet format (图谱节点 / 层级关系)
    const nodeSheetName = book.Sheets['图谱节点'] ? '图谱节点' : book.SheetNames[0]
    const nodeRows = readSheet(nodeSheetName)
    const expectedNodeHeader = ['节点编号', '节点层级', '节点名称', '归属上级', ['课程模块/编码', '模块/编码'], ['节点说明', '说明']]
    let headerIdx = -1
    if (nodeRows.length && matchHeader(nodeRows[0], expectedNodeHeader)) headerIdx = 0
    else if (nodeRows.length > 1 && matchHeader(nodeRows[1], expectedNodeHeader)) headerIdx = 1
    if (headerIdx < 0) throw new Error('图谱节点表头不匹配，请使用专业全景图谱导入模板。')

    const issues = []
    const rawNodes = []
    const usedIds = new Set()
    let seq = 0

    for (const [idx, row] of nodeRows.slice(headerIdx + 1).entries()) {
      if (!Array.isArray(row) || !row.some(v => clean(v))) continue
      const line = idx + headerIdx + 2
      const rawId = clean(row[0])
      const typeText = clean(row[1])
      const label = clean(row[2])
      const parentText = clean(row[3])
      const metaText = clean(row[4])
      const detail = clean(row[5])

      const typeInfo = TYPE_BY_LABEL.get(typeText)
      if (!typeInfo) throw new Error(`「${nodeSheetName}」第 ${line} 行的节点层级「${typeText || '空'}」无效，请使用标准层级名称。`)
      if (!label) throw new Error(`「${nodeSheetName}」第 ${line} 行缺少节点名称。`)
      if (label.length > MAX_NAME) throw new Error(`「${nodeSheetName}」第 ${line} 行的节点名称超过 ${MAX_NAME} 字。`)
      if (detail.length > MAX_DETAIL) throw new Error(`「${nodeSheetName}」第 ${line} 行的节点说明超过 ${MAX_DETAIL} 字。`)
      if (rawNodes.length >= MAX_NODES) throw new Error(`单张全景图谱最多支持 ${MAX_NODES} 个节点。`)

      let id = rawId
      if (!id || usedIds.has(id)) {
        if (rawId && usedIds.has(rawId)) issues.push(`第 ${line} 行节点编号「${rawId}」重复，已重新分配编号。`)
        do {
          seq += 1
          id = `imp-l${typeInfo.layer}-${seq}`
        } while (usedIds.has(id))
      }
      usedIds.add(id)

      const node = { id, layer: typeInfo.layer, label, detail }
      if (typeInfo.isGroup) node.isGroup = true
      if (typeInfo.layer === 5 && metaText) node.module = metaText
      if (typeInfo.layer === 3 || typeInfo.layer === 4) {
        if (metaText) {
          node.code = metaText
          const m = metaText.match(/(\d+)/)
          if (m) node.num = Number(m[1])
        }
      }
      if (typeInfo.layer === 7 && metaText) node.unitName = metaText
      rawNodes.push({ node, parentText, line, typeInfo })
    }

    if (!rawNodes.length) throw new Error('请至少填写 1 个图谱节点。')

    const nodes = rawNodes.map(r => r.node)
    const byId = new Map(nodes.map(n => [n.id, n]))
    const groupsByLabel = new Map()
    const coursesByLabel = new Map()
    for (const n of nodes) {
      if (n.layer === 2 && n.isGroup) {
        if (!groupsByLabel.has(n.label)) groupsByLabel.set(n.label, [])
        groupsByLabel.get(n.label).push(n)
      } else if (n.layer === 5) {
        if (!coursesByLabel.has(n.label)) coursesByLabel.set(n.label, [])
        coursesByLabel.get(n.label).push(n)
      }
    }

    const edgeMap = new Map()
    const addEdge = (from, to) => {
      if (!from || !to || from === to) return
      if (!byId.has(from) || !byId.has(to)) return
      edgeMap.set(edgeKey(from, to), { from: String(from), to: String(to) })
    }

    const parentLabelById = new Map()
    for (const { node, parentText, line } of rawNodes) {
      if (!parentText) continue
      if (node.layer === 2 && !node.isGroup) {
        const g = byId.get(parentText) || (groupsByLabel.get(parentText) || [])[0]
        if (g && g.layer === 2 && g.isGroup) {
          node.groupId = g.id
          parentLabelById.set(node.id, g.label)
          addEdge(g.id, node.id)
        } else {
          issues.push(`第 ${line} 行岗位「${node.label}」未找到对应岗位群「${parentText}」。`)
        }
      } else if (node.layer === 6 || node.layer === 7) {
        const c = byId.get(parentText) || (coursesByLabel.get(parentText) || [])[0]
        if (c && c.layer === 5) {
          node.courseId = c.id
          parentLabelById.set(node.id, c.label)
          if (node.layer === 6) addEdge(c.id, node.id)
        } else {
          issues.push(`第 ${line} 行「${node.label}」未找到对应课程「${parentText}」。`)
        }
      }
    }

    // Parse optional 层级关系 sheet
    if (book.Sheets['层级关系']) {
      const edgeRows = readSheet('层级关系')
      const expectedEdgeHeader = ['上游层级', '上游节点', '下游层级', '下游节点']
      let eHeaderIdx = -1
      if (edgeRows.length && matchHeader(edgeRows[0], expectedEdgeHeader)) eHeaderIdx = 0
      else if (edgeRows.length > 1 && matchHeader(edgeRows[1], expectedEdgeHeader)) eHeaderIdx = 1
      if (eHeaderIdx < 0) throw new Error('层级关系表头不匹配，请使用专业全景图谱导入模板。')

      const byTypeAndLabel = new Map()
      const byTypeParentLabel = new Map()
      const byLabelAll = new Map()
      for (const n of nodes) {
        const t = TYPE_OF_NODE(n)
        const pLabel = parentLabelById.get(n.id) || ''
        if (t) {
          const k1 = `${t.key}::${n.label}`
          if (!byTypeAndLabel.has(k1)) byTypeAndLabel.set(k1, [])
          byTypeAndLabel.get(k1).push(n)
          if (pLabel) {
            const k2 = `${t.key}::${pLabel}::${n.label}`
            if (!byTypeParentLabel.has(k2)) byTypeParentLabel.set(k2, [])
            byTypeParentLabel.get(k2).push(n)
          }
        }
        if (!byLabelAll.has(n.label)) byLabelAll.set(n.label, [])
        byLabelAll.get(n.label).push(n)
      }

      const resolveNode = (typeText, refText) => {
        const ref = clean(refText)
        if (!ref) return null
        if (byId.has(ref)) return byId.get(ref)
        const typeInfo = TYPE_BY_LABEL.get(clean(typeText))
        if (ref.includes('::')) {
          const sep = ref.indexOf('::')
          const pLabel = ref.slice(0, sep).trim()
          const nLabel = ref.slice(sep + 2).trim()
          if (typeInfo) {
            const list = byTypeParentLabel.get(`${typeInfo.key}::${pLabel}::${nLabel}`)
            if (list?.length) return list[0]
          }
          for (const n of nodes) {
            if (n.label === nLabel && parentLabelById.get(n.id) === pLabel) return n
          }
        }
        if (typeInfo) {
          const list = byTypeAndLabel.get(`${typeInfo.key}::${ref}`)
          if (list?.length) return list[0]
        }
        const anyList = byLabelAll.get(ref)
        return anyList?.length === 1 ? anyList[0] : (anyList?.[0] || null)
      }

      for (const [idx, row] of edgeRows.slice(eHeaderIdx + 1).entries()) {
        if (!Array.isArray(row) || !row.some(v => clean(v))) continue
        const line = idx + eHeaderIdx + 2
        const fromNode = resolveNode(row[0], row[1])
        const toNode = resolveNode(row[2], row[3])
        if (!fromNode || !toNode) {
          issues.push(`「层级关系」第 ${line} 行关系无法定位端点（${clean(row[1]) || '空'} → ${clean(row[3]) || '空'}），已跳过。`)
          continue
        }
        if (fromNode.id === toNode.id) continue
        addEdge(fromNode.id, toNode.id)
        if (fromNode.layer === 6 && toNode.layer === 7 && !toNode.primaryObjectiveId) {
          toNode.primaryObjectiveId = fromNode.id
        }
      }
    }

    return { nodes, edges: [...edgeMap.values()], issues, pendingLinks: [] }
  }

  function countLayers(nodes) {
    const counts = {}
    for (let i = 0; i < 8; i++) counts[i] = 0
    for (const n of nodes || []) {
      if (Number.isInteger(n.layer) && n.layer >= 0 && n.layer < 8) counts[n.layer] += 1
    }
    return counts
  }

  function previewImport(current, incoming, mode = 'update') {
    const cur = cloneData(current)
    const inc = cloneData(incoming)
    const issues = [...(incoming?.issues || [])]
    const pendingLinks = Array.isArray(incoming?.pendingLinks) ? incoming.pendingLinks : []

    if (mode === 'replace') {
      for (const p of pendingLinks) {
        if (p?.message) issues.push(p.message)
      }
      const changed = JSON.stringify(cur) !== JSON.stringify(inc)
      return {
        nodes: inc.nodes,
        edges: inc.edges,
        stats: {
          nodeCount: inc.nodes.length,
          edgeCount: inc.edges.length,
          addedNodes: inc.nodes.length,
          updatedNodes: 0,
          addedEdges: inc.edges.length,
          layerCounts: countLayers(inc.nodes),
        },
        changed,
        issues,
      }
    }

    // update mode: match by id or (layer, isGroup, parentKey, label)
    const curParentOf = buildParentLabelMap(cur.nodes)
    const incParentOf = buildParentLabelMap(inc.nodes)
    const curById = new Map(cur.nodes.map(n => [n.id, n]))
    const curByKey = new Map()
    for (const n of cur.nodes) {
      const pLabel = curParentOf.get(n.id) || ''
      curByKey.set(`${n.layer}:${n.isGroup ? 1 : 0}:${pLabel}:${n.label}`, n)
    }

    const usedIds = new Set(cur.nodes.map(n => n.id))
    const idMap = new Map()
    let addedNodes = 0
    let updatedNodes = 0
    let seq = 0

    for (const incNode of inc.nodes) {
      const pLabel = incParentOf.get(incNode.id) || ''
      const matchKey = `${incNode.layer}:${incNode.isGroup ? 1 : 0}:${pLabel}:${incNode.label}`
      const existing = curById.get(incNode.id) || curByKey.get(matchKey)
      if (existing) {
        idMap.set(incNode.id, existing.id)
        let dirty = false
        for (const field of ['detail', 'module', 'code']) {
          if (clean(incNode[field]) && clean(incNode[field]) !== clean(existing[field])) {
            existing[field] = incNode[field]
            dirty = true
          }
        }
        if (dirty) updatedNodes += 1
      } else {
        let nextId = incNode.id
        if (!nextId || usedIds.has(nextId)) {
          do {
            seq += 1
            nextId = `imp-u-l${incNode.layer}-${seq}`
          } while (usedIds.has(nextId))
        }
        usedIds.add(nextId)
        idMap.set(incNode.id, nextId)
        const clone = { ...incNode, id: nextId }
        cur.nodes.push(clone)
        curById.set(nextId, clone)
        curByKey.set(matchKey, clone)
        addedNodes += 1
      }
    }

    // Remap structural parent refs on newly added nodes
    for (const incNode of inc.nodes) {
      const mappedId = idMap.get(incNode.id)
      const target = curById.get(mappedId)
      if (!target) continue
      if (incNode.groupId && idMap.has(incNode.groupId) && !target.groupId) target.groupId = idMap.get(incNode.groupId)
      if (incNode.courseId && idMap.has(incNode.courseId) && !target.courseId) target.courseId = idMap.get(incNode.courseId)
      if (incNode.primaryObjectiveId && idMap.has(incNode.primaryObjectiveId) && !target.primaryObjectiveId) {
        target.primaryObjectiveId = idMap.get(incNode.primaryObjectiveId)
      }
    }

    if (cur.nodes.length > MAX_NODES) throw new Error(`合并后节点总数超过上限（${MAX_NODES}）。`)

    const edgeMap = new Map(cur.edges.map(e => [edgeKey(e.from, e.to), e]))
    let addedEdges = 0
    for (const e of inc.edges) {
      const f = idMap.get(e.from)
      const t = idMap.get(e.to)
      if (!f || !t || f === t) continue
      const k = edgeKey(f, t)
      if (!edgeMap.has(k)) {
        edgeMap.set(k, { from: f, to: t })
        addedEdges += 1
      }
    }

    // Resolve any pending cross-sheet links against merged nodes
    if (pendingLinks.length) {
      const mergedParentOf = buildParentLabelMap(cur.nodes)
      for (const p of pendingLinks) {
        const toId = idMap.get(p.toId)
        const fromNode = toId ? resolveCrossRef(cur.nodes, mergedParentOf, p.fromRef, p.fromLayers) : null
        if (fromNode && toId && fromNode.id !== toId) {
          const k = edgeKey(fromNode.id, toId)
          if (!edgeMap.has(k)) {
            edgeMap.set(k, { from: fromNode.id, to: toId })
            addedEdges += 1
          }
        } else if (p?.message) {
          issues.push(p.message)
        }
      }
    }

    const nextEdges = [...edgeMap.values()]
    return {
      nodes: cur.nodes,
      edges: nextEdges,
      stats: {
        nodeCount: cur.nodes.length,
        edgeCount: nextEdges.length,
        addedNodes,
        updatedNodes,
        addedEdges,
        layerCounts: countLayers(cur.nodes),
      },
      changed: addedNodes > 0 || updatedNodes > 0 || addedEdges > 0,
      issues,
    }
  }

  /* ---------- AI 增量生成与选择性应用 ---------- */
  const incStopWords = new Set(['优化', '补充', '增加', '新增', '完善', '强化', '加强', '结合', '围绕', '针对', '依据', '根据', '参考', '调整', '合并', '体系', '图谱', '内容', '要求', '方向', '方面', '专业', '培养', '方案', '报告', '指南', '规范', '资料', '文件', '当前', '现有', '课程', '岗位', '目标', '知识点', '能力'])

  function incExtractPhrases(text, existingNames) {
    const raw = String(text || '')
      .replace(/\.(?:pdf|docx?|pptx?|xlsx?|txt|md)\b/gi, ' ')
      .replace(/[：:；;，,。！？!?（）()\[\]【】《》“”"'\n\r\t]+/g, '|')
    const out = []
    const seen = new Set()
    const existingKeys = new Set([...existingNames].map(normKey))
    for (const part of raw.split('|')) {
      const s = clean(part)
        .replace(/^(?:请|希望|重点|需要|同步|建议|可以|应当|着重)?(?:优化|补充|增加|新增|完善|强化|加强|面向|结合|依据|根据|围绕|针对)+/, '')
        .replace(/(?:等|以及|相关|内容|能力项|知识点|课程|岗位|方向)$/, '')
        .trim()
      if (s.length < 2 || s.length > 26) continue
      if (incStopWords.has(s)) continue
      const k = normKey(s)
      if (!k || seen.has(k) || existingKeys.has(k)) continue
      seen.add(k)
      out.push(s)
      if (out.length >= 12) break
    }
    return out
  }

  async function incWait(signal, onProgress, completed, total, message, delayMs) {
    if (signal?.aborted) throw new DOMException('已取消生成', 'AbortError')
    onProgress?.({ completed, total, message })
    if (delayMs > 0) {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          signal?.removeEventListener('abort', onAbort)
          resolve()
        }, delayMs)
        const onAbort = () => {
          clearTimeout(timer)
          reject(new DOMException('已取消生成', 'AbortError'))
        }
        signal?.addEventListener('abort', onAbort, { once: true })
      })
    }
    if (signal?.aborted) throw new DOMException('已取消生成', 'AbortError')
  }

  function incMergeLabel(a, b) {
    const x = clean(a)
    const y = clean(b)
    if (!x) return y
    if (!y) return x
    if (x.includes(y)) return x
    if (y.includes(x)) return y
    const merged = `${x}与${y}`
    return merged.length <= 28 ? merged : `${x}（协同）`
  }

  function incNextGoalNumber(nodes) {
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

  function incNextReqCode(nodes) {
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

  function incAdvanceReqCode(code) {
    const s = String(code || '').trim()
    const md = s.match(/^(\d+)\.(\d+)$/)
    if (md) return `${md[1]}.${Number(md[2]) + 1}`
    const mr = s.match(/^R(\d+)$/i)
    if (mr) return `R${Number(mr[1]) + 1}`
    const mn = s.match(/^(\d+)$/)
    if (mn) return String(Number(mn[1]) + 1)
    return s
  }

  function incSlotKeyOfNode(n) {
    if (!n) return ''
    if (n.layer === 0) return 'chain'
    if (n.layer === 1) return 'segment'
    if (n.layer === 2) return n.isGroup ? 'job-group' : 'job'
    if (n.layer === 3) return 'goal'
    if (n.layer === 4) return 'requirement'
    if (n.layer === 5) return 'course'
    if (n.layer === 6) return 'course-goal'
    if (n.layer === 7) return 'point'
    return ''
  }

  async function generateIncremental(current, options = {}, hooks = {}) {
    const cur = cloneData(current)
    if (!cur.nodes.length) throw new Error('当前专业全景图谱暂无节点，请先创建图谱。')
    const major = clean(options.major) || '当前专业'
    const majorShort = major.replace(/专业$/, '') || '本专业'
    const scope = options.scope === 'adjust' ? 'adjust' : 'append'
    const requirements = clean(options.requirements)
    const materials = Array.isArray(options.materials) ? options.materials.filter(m => m && clean(m.name)) : []
    const { signal, delayMs = 0, onProgress } = hooks

    const byLayer = layer => cur.nodes.filter(n => n.layer === layer)
    const chains = byLayer(0)
    const segments = byLayer(1)
    const jobGroups = cur.nodes.filter(n => n.layer === 2 && n.isGroup)
    const jobs = cur.nodes.filter(n => n.layer === 2 && !n.isGroup)
    const goals = byLayer(3)
    const reqs = byLayer(4)
    const courses = byLayer(5)
    const objs = byLayer(6)
    const kps = byLayer(7)

    const industryEnabled = options.industryEnabled !== false && (chains.length > 0 || segments.length > 0 || jobGroups.length > 0 || jobs.length > 0)
    const majorEnabled = options.majorEnabled !== false && (goals.length > 0 || reqs.length > 0)
    const courseEnabled = options.courseEnabled !== false && (courses.length > 0 || objs.length > 0 || kps.length > 0)

    await incWait(
      signal,
      onProgress,
      0,
      4,
      majorEnabled ? '正在解析当前全景图谱八层结构与参考资料…' : '正在解析当前岗课对接图谱与参考资料…',
      delayMs,
    )

    const existingNames = cur.nodes.map(n => n.label)
    const existingKeys = new Set(existingNames.map(normKey))
    const plannedKeys = new Set(existingKeys)

    await incWait(signal, onProgress, 1, 4, '正在识别全层级产业、岗位与课程体系缺口…', delayMs)

    const slotSpecs = []
    if (industryEnabled) {
      slotSpecs.push(
        { key: 'chain', layer: 0, isGroup: false, layerName: '产业链' },
        { key: 'segment', layer: 1, isGroup: false, layerName: '产业环节' },
        { key: 'job-group', layer: 2, isGroup: true, layerName: '岗位群' },
        { key: 'job', layer: 2, isGroup: false, layerName: '岗位' },
      )
    }
    if (majorEnabled) {
      slotSpecs.push(
        { key: 'goal', layer: 3, isGroup: false, layerName: '培养目标' },
        { key: 'requirement', layer: 4, isGroup: false, layerName: '毕业要求' },
      )
    }
    if (courseEnabled) {
      slotSpecs.push({ key: 'course', layer: 5, isGroup: false, layerName: '课程' })
      if (courses.length > 0) {
        slotSpecs.push(
          { key: 'course-goal', layer: 6, isGroup: false, layerName: '课程目标' },
          { key: 'point', layer: 7, isGroup: false, layerName: '知识点' },
        )
      }
    }
    if (!slotSpecs.length) {
      slotSpecs.push({ key: 'course', layer: 5, isGroup: false, layerName: '课程' })
    }
    const slotByKey = new Map(slotSpecs.map(s => [s.key, s]))

    let nextGoalNum = incNextGoalNumber(cur.nodes)
    let nextReqCodeVal = incNextReqCode(cur.nodes)
    const addItems = []
    const coveredSlots = new Set()

    const pickAnchor = (slot, idx) => {
      if (slot.key === 'chain') {
        const seg = segments.length ? segments[idx % segments.length] : null
        return {
          downstreamIds: seg ? [seg.id] : [],
          anchorLabel: seg ? seg.label : '产业链顶层',
        }
      }
      if (slot.key === 'segment') {
        const ch = chains.length ? chains[idx % chains.length] : null
        const dn = jobGroups.length ? jobGroups[idx % jobGroups.length] : (jobs.length ? jobs[idx % jobs.length] : null)
        return {
          upstreamIds: ch ? [ch.id] : [],
          downstreamIds: dn ? [dn.id] : [],
          anchorLabel: ch ? ch.label : '产业环节体系',
        }
      }
      if (slot.key === 'job-group') {
        const seg = segments.length ? segments[idx % segments.length] : null
        return {
          isGroup: true,
          upstreamIds: seg ? [seg.id] : [],
          anchorLabel: seg ? seg.label : '岗位体系',
        }
      }
      if (slot.key === 'job') {
        const g = jobGroups.length ? jobGroups[idx % jobGroups.length] : null
        const seg = segments.length ? segments[idx % segments.length] : null
        const dn = majorEnabled && goals.length
          ? goals[idx % goals.length]
          : (courseEnabled && courses.length ? courses[idx % courses.length] : null)
        return {
          groupId: g?.id || '',
          upstreamIds: g ? [g.id] : (seg ? [seg.id] : []),
          downstreamIds: dn ? [dn.id] : [],
          anchorLabel: g ? g.label : (seg?.label || '岗位体系'),
        }
      }
      if (slot.key === 'goal') {
        const num = nextGoalNum++
        const code = `目标${num}`
        const up = industryEnabled && jobs.length ? jobs[idx % jobs.length] : null
        const dn = reqs.length ? reqs[idx % reqs.length] : null
        return {
          num,
          code,
          upstreamIds: up ? [up.id] : [],
          downstreamIds: dn ? [dn.id] : [],
          anchorLabel: dn ? dn.label : '人才培养目标',
        }
      }
      if (slot.key === 'requirement') {
        const code = nextReqCodeVal
        nextReqCodeVal = incAdvanceReqCode(nextReqCodeVal)
        const up = goals.length ? goals[idx % goals.length] : null
        const dn = courseEnabled && objs.length ? objs[idx % objs.length] : null
        return {
          num: code,
          code,
          upstreamIds: up ? [up.id] : [],
          downstreamIds: dn ? [dn.id] : [],
          anchorLabel: up ? up.label : '毕业要求体系',
        }
      }
      if (slot.key === 'course') {
        const up = !majorEnabled && industryEnabled && jobs.length
          ? jobs[idx % jobs.length]
          : null
        return {
          module: '专业方向课',
          upstreamIds: up ? [up.id] : [],
          anchorLabel: up ? up.label : '课程体系',
        }
      }
      if (slot.key === 'course-goal' && courses.length) {
        const crs = courses[idx % courses.length]
        const crsObjCount = objs.filter(o => String(o.courseId || '') === String(crs.id)).length
        const crsKp = kps.find(k => String(k.courseId || '') === String(crs.id))
        const reqUp = majorEnabled && reqs.length ? reqs[idx % reqs.length] : null
        return {
          courseId: crs.id,
          objectiveIndex: crsObjCount,
          upstreamIds: [crs.id, ...(reqUp ? [reqUp.id] : [])],
          downstreamIds: crsKp ? [crsKp.id] : [],
          anchorLabel: crs.label,
        }
      }
      if (slot.key === 'point' && courses.length) {
        const crs = courses[(idx + 1) % courses.length]
        const crsObj = objs.find(o => String(o.courseId || '') === String(crs.id)) || objs[0]
        return {
          courseId: crs.id,
          primaryObjectiveId: crsObj?.id || '',
          unitIndex: Number.isInteger(crsObj?.objectiveIndex) ? crsObj.objectiveIndex : 0,
          upstreamIds: crsObj ? [crsObj.id] : [],
          anchorLabel: crsObj ? `${crs.label} · ${crsObj.label}` : crs.label,
        }
      }
      return { anchorLabel: slot.layerName || LAYER_NAMES[slot.layer] || '全景图谱' }
    }

    const tryAddNode = ({ slot, nodeName, detail, sourceLabel, fileName }) => {
      if (!slot) return false
      const rawName = clean(nodeName).slice(0, MAX_NAME)
      if (!rawName || rawName.length < 2) return false
      const rawKey = normKey(rawName)
      if (!rawKey || plannedKeys.has(rawKey)) return false
      const anchor = pickAnchor(slot, addItems.length)
      let finalName = rawName
      if (slot.key === 'goal' && anchor.code && !/^目标\d+/.test(rawName)) {
        finalName = `${anchor.code} ${rawName}`
      } else if (slot.key === 'requirement' && anchor.code && !/^(?:\d+\.\d+|R\d+)/i.test(rawName)) {
        finalName = `${anchor.code} ${rawName}`
      }
      const k = normKey(finalName)
      if (!k || plannedKeys.has(k)) return false
      plannedKeys.add(rawKey)
      plannedKeys.add(k)
      coveredSlots.add(slot.key)
      addItems.push({
        id: `add-node-${addItems.length + 1}`,
        type: 'add-node',
        slotKey: slot.key,
        layer: slot.layer,
        layerName: slot.layerName,
        nodeName: finalName,
        detail: detail || `结合${major}全景结构进行的增量补全`,
        anchorLabel: anchor.anchorLabel,
        sourceLabel: sourceLabel || 'AI 增量增补',
        ...(fileName ? { fileName } : {}),
        ...(anchor.isGroup ? { isGroup: true } : {}),
        ...(anchor.groupId ? { groupId: anchor.groupId } : {}),
        ...(anchor.num !== undefined ? { num: anchor.num } : {}),
        ...(anchor.code ? { code: anchor.code } : {}),
        ...(anchor.courseId ? { courseId: anchor.courseId } : {}),
        ...(anchor.primaryObjectiveId ? { primaryObjectiveId: anchor.primaryObjectiveId } : {}),
        ...(Number.isInteger(anchor.objectiveIndex) ? { objectiveIndex: anchor.objectiveIndex } : {}),
        ...(Number.isInteger(anchor.unitIndex) ? { unitIndex: anchor.unitIndex } : {}),
        ...(anchor.module ? { module: anchor.module } : {}),
        upstreamIds: anchor.upstreamIds || [],
        downstreamIds: anchor.downstreamIds || [],
      })
      return true
    }

    const materialOrderKeys = ['segment', 'job', 'course', 'point', 'chain', 'job-group', 'course-goal', 'goal', 'requirement']
    const materialSlots = materialOrderKeys.map(k => slotByKey.get(k)).filter(Boolean)
    const maxExtractSlots = slotSpecs.length

    // 1) Uploaded materials with per-file provenance
    if (materials.length) {
      const quota = materials.length > 1 ? Math.max(1, Math.ceil(maxExtractSlots / materials.length)) : maxExtractSlots
      for (const file of materials) {
        if (addItems.length >= maxExtractSlots) break
        const srcText = `${file.name.replace(/\.[^.]+$/, '')}，${String(file.text || '').slice(0, 800)}`
        const phrases = incExtractPhrases(srcText, existingNames)
        let addedForFile = 0
        for (const phrase of phrases) {
          if (addItems.length >= maxExtractSlots || addedForFile >= quota) break
          const slot = materialSlots.find(s => !coveredSlots.has(s.key)) || materialSlots[addItems.length % materialSlots.length]
          if (tryAddNode({
            slot,
            nodeName: phrase,
            detail: `依据上传资料《${file.name}》提炼并建议纳入${slot.layerName}`,
            sourceLabel: file.name,
            fileName: file.name,
          })) addedForFile += 1
        }
        if (addedForFile === 0 && addItems.length < maxExtractSlots) {
          const base = file.name.replace(/\.[^.]+$/, '').trim()
          const slot = materialSlots.find(s => !coveredSlots.has(s.key)) || materialSlots[addItems.length % materialSlots.length]
          tryAddNode({
            slot,
            nodeName: `${base}专题实践`.slice(0, 26),
            detail: `依据上传资料《${file.name}》提炼并建议纳入${slot.layerName}`,
            sourceLabel: file.name,
            fileName: file.name,
          })
        }
      }
    }

    // 2) Requirements extraction
    const reqPhrases = incExtractPhrases(requirements, existingNames)
    for (const phrase of reqPhrases) {
      if (addItems.length >= maxExtractSlots) break
      const slot = materialSlots.find(s => !coveredSlots.has(s.key)) || materialSlots[addItems.length % materialSlots.length]
      tryAddNode({
        slot,
        nodeName: phrase,
        detail: `响应修改要求「${requirements.slice(0, 36)}${requirements.length > 36 ? '…' : ''}」定向增补`,
        sourceLabel: '修改要求定向增补',
      })
    }

    // 3) Structured domain suggestions covering every enabled node type not yet covered
    const isBio = /生物制造|发酵|菌株|益生菌|蛋白|疫苗/.test(`${major} ${existingNames.slice(0, 12).join(' ')}`)
    const bioFallbacks = {
      chain: { name: '合成生物与未来食品制造链', detail: '衔接替代蛋白、细胞农业与合成生物新赛道，完善产业链布局' },
      segment: { name: '连续流生物催化与在线监测环节', detail: '面向连续流微反应、在线光谱检测与闭环工艺验证的新增产业环节' },
      'job-group': { name: '数智生物工厂与智能运维岗位群', detail: '聚焦智能化发酵产线、数字孪生调度与工艺数据治理的新兴岗位群' },
      job: { name: '生物制造AI工艺优化工程师', detail: '聚焦智能参数寻优与数据驱动质量诊断的新增岗位方向' },
      goal: { name: '智能生物过程建模与优化能力', detail: '强化人工智能算法与生物反应器过程建模融合的复合培养目标' },
      requirement: { name: '数智化工程优化与合规评估', detail: '能够结合在线传感数据与GMP合规要求开展工艺优化与风险评估' },
      course: { name: '生物制造智能分析与实践', detail: '强化跨学科数智工具应用与综合工程交付能力' },
      'course-goal': { name: '能够运用在线PAT数据与过程模型开展工艺参数寻优', detail: '补全课程在智能过程感知、数据建模与参数闭环优化维度的达成目标' },
      point: { name: '在线拉曼光谱监测与电子批记录追溯', detail: '补全过程感知、异常诊断与批次质量追溯核心知识单元' },
    }
    const genericFallbacks = {
      chain: { name: `${majorShort}数智融合生态产业链`, detail: '完善数字化、绿色化协同发展的产业链顶层布局' },
      segment: { name: `${majorShort}数智化工艺验证环节`, detail: '面向数字化仿真、在线检测与闭环验证的增补产业环节' },
      'job-group': { name: `${majorShort}数智工程协同岗位群`, detail: '聚焦智能建模、数据治理与协同工程交付的新兴岗位群' },
      job: { name: `${majorShort}AI工艺优化工程师`, detail: '聚焦智能参数寻优与数据驱动质量诊断的新增岗位方向' },
      goal: { name: `${majorShort}数智工程建模与优化能力`, detail: '强化智能工具应用与专业核心流程融合的复合培养目标' },
      requirement: { name: `${majorShort}智能分析与工程合规评估`, detail: '能够结合在线监测数据与行业规范要求开展分析评估' },
      course: { name: `${majorShort}智能分析与实践`, detail: '强化跨学科数智工具应用与综合工程交付能力' },
      'course-goal': { name: `能够运用智能分析工具开展${majorShort}关键参数优化`, detail: '补全课程在数据建模、智能分析与工程优化维度的达成目标' },
      point: { name: `${majorShort}在线监控与质量追溯`, detail: '补全过程感知、异常诊断与批次追溯知识单元' },
    }
    const fallbackMap = isBio ? bioFallbacks : genericFallbacks
    for (const slot of slotSpecs) {
      if (coveredSlots.has(slot.key)) continue
      const fb = fallbackMap[slot.key]
      if (!fb) continue
      tryAddNode({
        slot,
        nodeName: fb.name,
        detail: requirements ? `${fb.detail}（结合修改要求）` : fb.detail,
        sourceLabel: 'AI 增量增补',
      })
    }

    // Sort add items by eight-layer left-to-right order (job-group before job within layer 2)
    addItems.sort((a, b) => (
      (a.layer * 2 + (a.layer === 2 && !a.isGroup ? 1 : 0)) -
      (b.layer * 2 + (b.layer === 2 && !b.isGroup ? 1 : 0))
    ))
    addItems.forEach((item, idx) => { item.id = `add-node-${idx + 1}` })

    await incWait(signal, onProgress, 2, 4, '正在校验修改范围约束与跨层连线…', delayMs)

    const optItems = []
    const touched = new Set()
    const mergedSlotKeys = new Set()
    const nodeTypeLabel = n => TYPE_OF_NODE(n)?.label || LAYER_NAMES[n?.layer] || '节点'

    if (scope === 'adjust') {
      // A) Same-layer, same-parent merges across up to 4 types: segment, job, goal, point (fallback course-goal)
      const findUntouchedPair = (list, parentKeyFn) => {
        const avail = list.filter(n => !touched.has(n.id))
        if (avail.length < 2) return null
        if (parentKeyFn) {
          const groups = new Map()
          for (const n of avail) {
            const pk = parentKeyFn(n)
            if (!groups.has(pk)) groups.set(pk, [])
            groups.get(pk).push(n)
          }
          for (const members of groups.values()) {
            if (members.length >= 2) return [members[members.length - 1], members[members.length - 2]]
          }
        }
        return [avail[avail.length - 1], avail[avail.length - 2]]
      }

      const chainOfSeg = new Map()
      for (const e of cur.edges) {
        const f = String(e.from)
        const t = String(e.to)
        if (!chainOfSeg.has(t) && chains.some(c => String(c.id) === f)) chainOfSeg.set(t, f)
      }

      const pushMerge = (slotKey, pair, reason) => {
        if (!pair) return false
        const [srcNode, dstNode] = pair
        const afterName = incMergeLabel(dstNode.label, srcNode.label)
        if (plannedKeys.has(normKey(afterName))) return false
        plannedKeys.add(normKey(afterName))
        touched.add(srcNode.id)
        touched.add(dstNode.id)
        mergedSlotKeys.add(slotKey)
        optItems.push({
          id: `opt-node-${optItems.length + 1}`,
          type: 'optimize-node',
          kind: 'merge',
          slotKey,
          layer: dstNode.layer,
          layerName: nodeTypeLabel(dstNode),
          sourceId: srcNode.id,
          targetId: dstNode.id,
          beforeNames: [srcNode.label, dstNode.label],
          afterName,
          reason,
        })
        return true
      }

      if (industryEnabled) {
        const segPair = findUntouchedPair(segments, n => chainOfSeg.get(String(n.id)) || '')
        pushMerge('segment', segPair, '归并同产业链下业务交叉的产业环节，保留双方上下游岗位与流程连线')

        const jobGroupsMap = new Map()
        for (const n of jobs) {
          if (touched.has(n.id)) continue
          const pk = String(n.groupId || '')
          if (!jobGroupsMap.has(pk)) jobGroupsMap.set(pk, [])
          jobGroupsMap.get(pk).push(n)
        }
        let jobPair = null
        for (const members of jobGroupsMap.values()) {
          if (members.length >= 2) { jobPair = [members[members.length - 1], members[members.length - 2]]; break }
        }
        pushMerge('job', jobPair, '归并同一岗位群下方向相近的岗位，完整保留双方上下游关联与能力要求')
      }

      if (majorEnabled) {
        const goalPair = findUntouchedPair(goals, null)
        pushMerge('goal', goalPair, '归并表述高度相近的细分培养目标，收敛目标数量并保留毕业要求支撑关系')
      }

      if (courseEnabled) {
        let kpPair = null
        const kpByObj = new Map()
        const kpByCourse = new Map()
        for (const n of kps) {
          if (touched.has(n.id)) continue
          const ok = `${n.courseId || ''}|${n.primaryObjectiveId || ''}`
          if (!kpByObj.has(ok)) kpByObj.set(ok, [])
          kpByObj.get(ok).push(n)
          const ck = String(n.courseId || '')
          if (ck) {
            if (!kpByCourse.has(ck)) kpByCourse.set(ck, [])
            kpByCourse.get(ck).push(n)
          }
        }
        for (const members of kpByObj.values()) {
          if (members.length >= 2) { kpPair = [members[members.length - 1], members[members.length - 2]]; break }
        }
        if (!kpPair) {
          for (const members of kpByCourse.values()) {
            if (members.length >= 2) { kpPair = [members[members.length - 1], members[members.length - 2]]; break }
          }
        }
        if (kpPair) {
          pushMerge('point', kpPair, '归并同一课程目标下粒度相近的知识点，精简重复内容并迁移课程连线')
        } else {
          const objByCourse = new Map()
          for (const n of objs) {
            if (touched.has(n.id)) continue
            const ck = String(n.courseId || '')
            if (!objByCourse.has(ck)) objByCourse.set(ck, [])
            objByCourse.get(ck).push(n)
          }
          let objPair = null
          for (const members of objByCourse.values()) {
            if (members.length >= 2) { objPair = [members[members.length - 1], members[members.length - 2]]; break }
          }
          pushMerge('course-goal', objPair, '归并同一课程下指向重叠的课程目标，无损迁移关联知识点')
        }
      }

      // B) Rename/refinement optimizations for all enabled node types not already covered by merge
      const renameConfigs = [
        { key: 'chain', pool: chains, tag: '数字化协同升级', reason: '完善产业链命名口径，凸显数智化与绿色协同发展特征' },
        { key: 'segment', pool: segments, tag: '数字化与规范协同', reason: '规范产业环节表述，提升与上游产业链及下游岗位群的对应度' },
        { key: 'job-group', pool: jobGroups, tag: '智能协同方向', reason: '细化岗位群定位，反映智能制造与数字化工具融合趋势' },
        { key: 'job', pool: jobs, tag: '数智化进阶', reason: '明确岗位复合技能导向，增强岗位画像与教学产出一致性' },
        { key: 'goal', pool: goals, tag: '数智化能力拓展', reason: '优化培养目标表述，强化与前沿工程技术及产业需求的衔接' },
        { key: 'requirement', pool: reqs, tag: '标准规范与质量评价', reason: '细化毕业要求指标点评价指向，增强可衡量性与合规导向' },
        { key: 'course', pool: courses, tag: '数智赋能实践', reason: '完善课程名称表述，突出数字化工具应用与综合实践属性' },
        { key: 'course-goal', pool: objs, tag: '工程应用与评价指向', reason: '优化课程目标动词与达成指向，增强对毕业要求支撑的清晰度' },
        { key: 'point', pool: kps, tag: '标准流程与案例分析', reason: '规范知识点表述，补齐工程案例与操作标准维度的语义说明' },
      ]
      let renameUsedReq = false
      for (const cfg of renameConfigs) {
        if (!slotByKey.has(cfg.key) || mergedSlotKeys.has(cfg.key)) continue
        const target = cfg.pool.find(n => !touched.has(n.id) && n.label.length <= 28)
          || cfg.pool.find(n => !touched.has(n.id))
        if (!target) continue
        const tag = !renameUsedReq && reqPhrases[0] && reqPhrases[0].length <= 8
          ? `${reqPhrases[0]}与协同`
          : cfg.tag
        const afterName = `${target.label}（${tag}）`
        if (plannedKeys.has(normKey(afterName))) continue
        plannedKeys.add(normKey(afterName))
        touched.add(target.id)
        if (!renameUsedReq && reqPhrases[0] && reqPhrases[0].length <= 8) renameUsedReq = true
        optItems.push({
          id: `opt-node-${optItems.length + 1}`,
          type: 'optimize-node',
          kind: 'rename',
          slotKey: cfg.key,
          layer: target.layer,
          layerName: nodeTypeLabel(target),
          targetId: target.id,
          beforeName: target.label,
          afterName,
          afterDetail: target.detail ? `${target.detail}；强化${tag}导向` : `强化${tag}导向`,
          reason: requirements ? `依据修改要求，${cfg.reason}` : cfg.reason,
        })
      }

      // Sort optItems by layer order so merge & rename read cleanly across all 8 layers
      optItems.sort((a, b) => (
        (a.layer * 2 + (a.layer === 2 && a.slotKey !== 'job-group' ? 1 : 0)) -
        (b.layer * 2 + (b.layer === 2 && b.slotKey !== 'job-group' ? 1 : 0))
      ))
      optItems.forEach((item, idx) => { item.id = `opt-node-${idx + 1}` })
    }

    // Cross-layer relation additions (available in both append and adjust modes)
    const addEdges = []
    const existingEdgeKeys = new Set(cur.edges.map(e => edgeKey(e.from, e.to)))
    const mergedSourceIds = new Set(
      optItems.filter(i => i.kind === 'merge').map(i => String(i.sourceId)),
    )
    const tryAddBridgeEdge = (fromList, toList, relationLabel, reason, sameCourseOnly = false) => {
      if (!fromList.length || !toList.length) return false
      const safeFrom = fromList.filter(n => !mergedSourceIds.has(String(n.id)))
      const safeTo = toList.filter(n => !mergedSourceIds.has(String(n.id)))
      for (const f of safeFrom) {
        for (const t of safeTo) {
          if (String(f.id) === String(t.id)) continue
          if (sameCourseOnly && String(f.courseId || '') !== String(t.courseId || '')) continue
          const ek = edgeKey(f.id, t.id)
          if (existingEdgeKeys.has(ek)) continue
          existingEdgeKeys.add(ek)
          addEdges.push({
            id: `add-edge-${addEdges.length + 1}`,
            type: 'add-edge',
            fromId: f.id,
            fromLabel: f.label,
            fromLayer: f.layer,
            fromLayerName: nodeTypeLabel(f),
            toId: t.id,
            toLabel: t.label,
            toLayer: t.layer,
            toLayerName: nodeTypeLabel(t),
            relationLabel,
            reason,
          })
          return true
        }
      }
      return false
    }

    if (industryEnabled) {
      tryAddBridgeEdge(chains, segments, '产业链延伸', '补全产业链与关键产业环节之间的跨层映射关联，增强产业需求覆盖完整性')
      tryAddBridgeEdge(segments, jobGroups, '环节对应岗位群', '补全产业环节到岗位群的承接关系，打通产业需求与人才供给通道')
    }
    if (industryEnabled && majorEnabled) {
      tryAddBridgeEdge(jobs, goals, '岗位支撑培养目标', '补全岗位需求对培养目标的反向支撑连线，强化产教对接依据')
    } else if (industryEnabled && !majorEnabled && courseEnabled) {
      tryAddBridgeEdge(jobs, courses, '岗位直连课程', '补全岗位与课程体系之间的直接对接关联，完善岗课匹配闭环')
    }
    if (majorEnabled) {
      tryAddBridgeEdge(goals, reqs, '目标分解毕业要求', '补全培养目标到毕业要求指标点的分解映射，提升达成度支撑清晰度')
    }
    if (majorEnabled && courseEnabled) {
      tryAddBridgeEdge(reqs, objs, '毕业要求关联课程目标', '补全毕业要求对课程目标的支撑映射关系，消除教学实施断层')
    }
    if (courseEnabled) {
      tryAddBridgeEdge(objs, kps, '课程目标关联知识点', '补全同一课程下课程目标与知识点之间的直连关系，细化教学落地路径', true)
    }

    await incWait(signal, onProgress, 3, 4, '正在生成全类型增量变更预览方案…', delayMs)

    return {
      major,
      scope,
      requirements,
      fileNames: materials.map(m => m.name),
      items: [...addItems, ...optItems, ...addEdges],
      counts: {
        addNode: addItems.length,
        optimizeNode: optItems.length,
        addEdge: addEdges.length,
      },
    }
  }

  function applyIncrementalDiff(current, diff, selectedIds) {
    const cur = cloneData(current)
    if (!diff || !Array.isArray(diff.items)) throw new Error('增量变更方案无效，请重新生成。')
    const chosen = new Set(Array.isArray(selectedIds) ? selectedIds : diff.items.map(i => i.id))
    const picked = diff.items.filter(item => chosen.has(item.id))
    if (!picked.length) throw new Error('请至少勾选 1 项变更后再应用。')

    const allowOptimize = diff.scope === 'adjust'
    const byId = new Map(cur.nodes.map(n => [n.id, n]))
    const edgeMap = new Map(cur.edges.map(e => [edgeKey(e.from, e.to), e]))
    const addEdge = (from, to) => {
      const f = String(from || '')
      const t = String(to || '')
      if (!f || !t || f === t) return false
      if (!byId.has(f) || !byId.has(t)) return false
      const k = edgeKey(f, t)
      if (edgeMap.has(k)) return false
      edgeMap.set(k, { from: f, to: t })
      return true
    }

    let addedNodes = 0
    let addedEdges = 0
    let optimizedNodes = 0
    let mergedNodes = 0

    // 1) Rename
    if (allowOptimize) {
      for (const item of picked) {
        if (item.type !== 'optimize-node' || item.kind !== 'rename') continue
        const target = byId.get(String(item.targetId))
        if (!target) continue
        target.label = item.afterName
        if (item.afterDetail) target.detail = item.afterDetail
        optimizedNodes += 1
      }
    }

    // 2) Merge (losslessly migrate edges and child refs from sourceId to targetId)
    if (allowOptimize) {
      const removedIds = new Set()
      for (const item of picked) {
        if (item.type !== 'optimize-node' || item.kind !== 'merge') continue
        const srcId = String(item.sourceId)
        const dstId = String(item.targetId)
        const src = byId.get(srcId)
        const dst = byId.get(dstId)
        if (!src || !dst || srcId === dstId || removedIds.has(srcId) || removedIds.has(dstId)) continue
        dst.label = item.afterName
        if (src.detail && !dst.detail) dst.detail = src.detail
        else if (src.detail && dst.detail && !dst.detail.includes(src.detail)) {
          dst.detail = `${dst.detail}；${src.detail}`.slice(0, MAX_DETAIL)
        }
        for (const n of cur.nodes) {
          if (n.groupId && String(n.groupId) === srcId) n.groupId = dstId
          if (n.courseId && String(n.courseId) === srcId) n.courseId = dstId
          if (n.primaryObjectiveId && String(n.primaryObjectiveId) === srcId) n.primaryObjectiveId = dstId
        }
        const migrated = []
        for (const [k, e] of [...edgeMap.entries()]) {
          if (e.from === srcId || e.to === srcId) {
            edgeMap.delete(k)
            const nf = e.from === srcId ? dstId : e.from
            const nt = e.to === srcId ? dstId : e.to
            if (nf !== nt) migrated.push([nf, nt])
          }
        }
        for (const [nf, nt] of migrated) edgeMap.set(edgeKey(nf, nt), { from: nf, to: nt })
        removedIds.add(srcId)
        byId.delete(srcId)
        mergedNodes += 1
      }
      if (removedIds.size) {
        cur.nodes = cur.nodes.filter(n => !removedIds.has(n.id))
      }
    }

    // 3) Add nodes
    let seq = 0
    const nextId = layer => {
      const stamp = Date.now().toString(36)
      let id = ''
      do {
        seq += 1
        id = `ai-l${layer}-${stamp}-${seq}`
      } while (byId.has(id))
      return id
    }
    for (const item of picked) {
      if (item.type !== 'add-node') continue
      const id = nextId(item.layer)
      const node = {
        id,
        layer: item.layer,
        label: item.nodeName,
        detail: item.detail || '',
      }
      if (item.isGroup) node.isGroup = true
      if (item.groupId && byId.has(String(item.groupId))) node.groupId = String(item.groupId)
      if (item.num !== undefined && item.num !== '') node.num = item.num
      if (item.code) node.code = String(item.code)
      if (item.courseId && byId.has(String(item.courseId))) node.courseId = String(item.courseId)
      if (item.primaryObjectiveId && byId.has(String(item.primaryObjectiveId))) node.primaryObjectiveId = String(item.primaryObjectiveId)
      if (Number.isInteger(item.objectiveIndex)) node.objectiveIndex = item.objectiveIndex
      if (Number.isInteger(item.unitIndex)) node.unitIndex = item.unitIndex
      if (item.module) node.module = item.module
      cur.nodes.push(node)
      byId.set(id, node)
      addedNodes += 1
      if (node.groupId && addEdge(node.groupId, id)) addedEdges += 1
      if (node.layer === 6 && node.courseId && addEdge(node.courseId, id)) addedEdges += 1
      if (node.primaryObjectiveId && addEdge(node.primaryObjectiveId, id)) addedEdges += 1
      for (const up of item.upstreamIds || []) {
        if (addEdge(up, id)) addedEdges += 1
      }
      for (const dn of item.downstreamIds || []) {
        if (addEdge(id, dn)) addedEdges += 1
      }
    }

    // 4) Add cross-layer edges
    for (const item of picked) {
      if (item.type !== 'add-edge') continue
      if (addEdge(item.fromId, item.toId)) addedEdges += 1
    }

    return {
      nodes: cur.nodes,
      edges: [...edgeMap.values()],
      summary: { addedNodes, addedEdges, optimizedNodes, mergedNodes },
    }
  }

  function filterModules(data, moduleState = {}) {
    const src = cloneData(data)
    const keepIndustry = moduleState.industry !== false
    const keepMajor = moduleState.major !== false
    const keepCourse = moduleState.course !== false
    if (keepIndustry && keepMajor && keepCourse) return src

    const nodes = src.nodes.filter(n => {
      if (n.layer >= 0 && n.layer <= 2) return keepIndustry
      if (n.layer === 3 || n.layer === 4) return keepMajor
      if (n.layer >= 5 && n.layer <= 7) return keepCourse
      return false
    })
    const keptIds = new Set(nodes.map(n => String(n.id)))
    const byId = new Map(src.nodes.map(n => [String(n.id), n]))
    const courseOrder = new Map()
    let cIdx = 0
    for (const n of src.nodes) {
      if (n.layer === 5) courseOrder.set(String(n.id), cIdx++)
    }
    const edgeMap = new Map()
    const directJobs = new Set()
    const outById = new Map()
    for (const e of src.edges) {
      const f = String(e.from)
      const t = String(e.to)
      if (!outById.has(f)) outById.set(f, [])
      outById.get(f).push(t)
      if (keptIds.has(f) && keptIds.has(t)) {
        edgeMap.set(edgeKey(f, t), { from: f, to: t })
        const fn = byId.get(f)
        const tn = byId.get(t)
        if (fn?.layer === 2 && !fn.isGroup && tn?.layer === 5) directJobs.add(f)
      }
    }
    if (keepIndustry && !keepMajor && keepCourse) {
      for (const n of nodes) {
        if (n.layer !== 2 || n.isGroup) continue
        const jid = String(n.id)
        if (directJobs.has(jid)) continue
        const scores = new Map()
        for (const gid of outById.get(jid) || []) {
          if (byId.get(gid)?.layer !== 3) continue
          for (const rid of outById.get(gid) || []) {
            if (byId.get(rid)?.layer !== 4) continue
            for (const tid of outById.get(rid) || []) {
              const tn = byId.get(tid)
              if (tn?.layer === 5 && keptIds.has(tid)) {
                scores.set(tid, (scores.get(tid) || 0) + 1)
              } else if (tn?.layer === 6 && tn.courseId && keptIds.has(String(tn.courseId))) {
                const cid = String(tn.courseId)
                scores.set(cid, (scores.get(cid) || 0) + 1)
              }
            }
          }
        }
        const topCourses = [...scores.entries()]
          .sort((a, b) => b[1] - a[1] || (courseOrder.get(a[0]) ?? 0) - (courseOrder.get(b[0]) ?? 0))
          .slice(0, 4)
          .map(([cid]) => cid)
          .sort((a, b) => (courseOrder.get(a) ?? 0) - (courseOrder.get(b) ?? 0))
        for (const cid of topCourses) {
          edgeMap.set(edgeKey(jid, cid), { from: jid, to: cid })
        }
      }
    }
    return { nodes, edges: [...edgeMap.values()] }
  }

  function buildCourseJobModel(data) {
    return filterModules(data, { industry: true, major: false, course: true })
  }

  root.MajorPanoramaModel = {
    build,
    filterModules,
    buildCourseJobModel,
    NODE_TYPES,
    LAYER_NAMES,
    workbook,
    templateWorkbook,
    parseWorkbook,
    previewImport,
    generateIncremental,
    applyIncrementalDiff,
  }
})(globalThis)
