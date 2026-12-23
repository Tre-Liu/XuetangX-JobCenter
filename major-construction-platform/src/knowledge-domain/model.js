/* Shared by the classic HTML entry, the Vue host and the Worker input validator. */
;(function (root) {
  const batchSize = 6
  const maxMaterialChars = 160000
  const title = value => typeof value === 'string' ? value.trim() : ''
  const unique = values => [...new Set(values)]
  const textKey = value => value.normalize('NFKC').replace(/\s/g, '').toLowerCase()

  // These suggested subjects are only used for matching names, never as an approved curriculum.
  const referenceSubjects = [
    ['计算机技术', [
      ['计算机组成原理', [
        ['指令与处理器','指令周期','寻址方式','流水线冒险'],
        ['存储层次','缓存映射','主存编址','局部性原理'],
      ]],
      ['操作系统', [
        ['进程与线程','进程状态转换','调度算法','互斥与同步'],
        ['虚拟内存','页表映射','页面置换','缺页中断'],
      ]],
      ['计算机网络', [
        ['网络层与寻址','子网划分','路由表','分组转发'],
        ['端到端传输','TCP 连接管理','滑动窗口','拥塞控制'],
      ]],
      ['数据结构与算法', [
        ['线性结构与树','链表插入与删除','栈与队列','二叉树遍历'],
        ['算法设计与分析','递归终止条件','排序稳定性','渐近时间复杂度'],
      ]],
      ['面向对象程序设计', [
        ['对象建模','类与实例','封装','接口与实现'],
        ['程序组织','继承与组合','动态绑定','异常处理'],
      ]],
      ['数据库原理与应用', [
        ['关系建模','实体关系图','函数依赖','范式分解'],
        ['数据访问与一致性','连接查询','索引选择','事务隔离级别'],
      ]],
    ]],
    ['软件技术', [
      ['程序设计基础', [['程序控制结构','条件分支','循环边界','函数参数'], ['程序调试','断点观察','调用栈','边界输入']]],
      ['数据库应用技术', [['关系数据库设计','实体与联系','主键与外键','第三范式'], ['事务与并发','事务隔离级别','锁与死锁','事务回滚']]],
      ['软件测试技术', [['测试用例设计','等价类划分','边界值分析','状态迁移'], ['缺陷分析','缺陷复现记录','回归范围','测试覆盖率']]],
    ]],
    ['大数据技术', [
      ['数据采集与处理', [['数据采集','增量同步','采集频率','结构化字段'], ['数据清洗','缺失值处理','记录去重','类型转换']]],
      ['数据仓库技术', [['维度建模','事实表粒度','维度表','星型模型'], ['数据装载','全量与增量','分区策略','质量校验']]],
      ['数据可视化', [['图形编码','位置映射','色彩刻度','尺度选择'], ['交互分析','条件筛选','聚合与下钻','时间序列']]],
    ]],
    ['智慧健康养老服务与管理', [
      ['老年人能力评估', [['评估维度','日常生活活动','精神状态','感知觉与沟通'], ['评估记录','访谈提纲','观察记录','复核与归档']]],
      ['智慧养老服务技术', [['设备与应用','居家监测设备','告警分级','信息授权'], ['服务流程','需求登记','服务派单','异常转介']]],
      ['养老机构运营管理', [['服务组织','岗位职责','交接班记录','资源调配'], ['服务质量','满意度调查','投诉跟踪','持续改进']]],
    ]],
    ['智能建造工程', [
      ['建筑信息模型基础', [['模型定位','项目基点','标高与轴网','坐标系'], ['模型构建','参数化构件','族类型','构件属性']]],
      ['建筑施工组织', [['进度计划','工作分解','逻辑关系','关键线路'], ['资源配置','机械台班','劳动力需求','场地布置']]],
      ['建筑结构', [['结构体系','框架结构','剪力墙结构','荷载传递'], ['构件受力','轴心受压','受弯构件','内力组合']]],
    ]],
    ['生物制造', [
      ['生物化学 B', [['酶催化动力学','米氏方程','转换数kcat','别构酶调节'], ['中心代谢网络','糖酵解限速酶','三羧酸循环','磷酸戊糖途径']]],
      ['智能基因编辑与合成生物学', [['CRISPR精准编辑','Cas9靶向切割','sgRNA设计','全基因组脱靶评估'], ['细胞工厂构建','标准化生物元件','人工基因线路','底盘基因组精简']]],
      ['发酵工程', [['灭菌与种子扩培','连续灭菌动力学','无菌空气过滤','多级种子罐扩培'], ['高密度补料调控','溶氧反馈补料','呼吸商RQ诊断','零废弃发酵闭环']]],
      ['生物分离工程', [['预处理与膜分离','高压均质破壁','包涵体复性','切向流超滤浓缩'], ['层析纯化与制剂','亲和与离子交换层析','动态突破载量','真空冷冻干燥']]],
    ]],
  ]
  const curriculumSource = '专业课程知识底稿（待审核）'
  function addPointDomains(owner,index,names) {
    if (!Array.isArray(names)) return
    const domains=names.map(title).filter(Boolean)
    if (names.length && !domains.length) return
    if (!owner.pointDomains || typeof owner.pointDomains!=='object' || Array.isArray(owner.pointDomains)) owner.pointDomains={}
    const previous=owner.pointDomains[index]
    owner.pointDomains[index]=unique([...(Array.isArray(previous) ? previous : []),...domains])
  }
  function copyPointDomains(original,copy) {
    if (!original.pointDomains || typeof original.pointDomains!=='object' || Array.isArray(original.pointDomains)) return
    for (const [key,names] of Object.entries(original.pointDomains)) {
      if (/^(0|[1-9]\d*)$/.test(key) && Number(key)<copy.points.length) addPointDomains(copy,Number(key),names)
    }
  }
  function unitCopy(unit, source) {
    if (!title(unit?.name)) throw new Error('课程知识单元缺少名称。')
    const origin = title(unit.source) || source
    const field = {name:unit.name.trim(),source:origin}
    const copyPoints = points => {
      if (!Array.isArray(points) || points.some(p=>!title(p))) throw new Error('课程底稿的知识点格式有误。')
      return points.map(p=>p.trim())
    }
    if (Array.isArray(unit.sections)) {
      field.sections = unit.sections.map(section=>{
        if (!title(section?.name)) throw new Error('课程底稿的知识主题缺少名称。')
        const points=copyPoints(section.points)
        const item={name:section.name.trim(),points,source:title(section.source) || origin,
          ...(title(section.evidence) ? {evidence:section.evidence} : {})}
        copyPointDomains(section,item)
        if (Array.isArray(section.pointSources) && section.pointSources.length===points.length) {
          item.pointSources = section.pointSources.map(p=>({
            source:title(p?.source) || item.source,...(title(p?.evidence)?{evidence:p.evidence}:{}),
            ...(title(p?.fileName)?{fileName:p.fileName}:{}),
          }))
        }
        return item
      })
    } else {
      field.points = copyPoints(unit.points)
      copyPointDomains(unit,field)
    }
    return field
  }
  function validateInput(raw) {
    if (!raw || !title(raw.major) || raw.major.length > 150) throw new Error('请填写 150 字以内的专业名称。')
    const courses = raw.courses === undefined ? [] : raw.courses
    const attachments = raw.attachments === undefined ? [] : raw.attachments
    if (!Array.isArray(courses) || !Array.isArray(attachments)) throw new Error('课程和材料须采用列表格式。')
    const ids = new Set()
    const cleanCourses = courses.map(c => {
      if (!title(c?.id) || !title(c?.name) || c.id.length > 180 || c.name.length > 240) throw new Error('课程名称或课程标识缺失、过长。')
      const id = c.id.trim()
      if (ids.has(id)) throw new Error('课程标识重复，请检查课程清单。')
      ids.add(id)
      const course = { id, name: c.name.trim() }
      if (typeof c.isCore==='boolean') course.isCore=c.isCore
      if (title(c.source)) course.source=c.source.trim()
      if (Array.isArray(c.topics)) course.topics=c.topics.map(t=>unitCopy(t,course.source || curriculumSource))
      return course
    })
    const filenames = new Set()
    const cleanFiles = attachments.map(a => {
      if (!title(a?.name) || !title(a?.text) || a.name.length > 250) throw new Error('材料须包含文件名称和可读取的正文。')
      const name = a.name.trim()
      if (filenames.has(name)) throw new Error('材料名称重复，请重命名后重新添加。')
      filenames.add(name)
      return { name, text: a.text.trim() }
    })
    if (raw.requirements !== undefined && typeof raw.requirements !== 'string') throw new Error('补充要求须为文字。')
    if (title(raw.requirements).length > 16000) throw new Error('补充要求超过 1.6 万字，请精简后重试。')
    const data = { major: raw.major.trim(), courses: cleanCourses, attachments: cleanFiles, requirements: title(raw.requirements) }
    if (title(raw.curriculumRevision)) data.curriculumRevision = raw.curriculumRevision.trim()
    if (Array.isArray(raw.relationSeeds)) data.relationSeeds = raw.relationSeeds.filter(seed=>
      [seed?.from,seed?.to].every(end=>Array.isArray(end) && end.length===2 && end.every(s=>title(s))) && title(seed.label) && title(seed.reason)
    ).map(seed=>({from:[...seed.from],to:[...seed.to],label:seed.label,reason:seed.reason}))
    return data
  }
  function visitLeaves(courses,visit) {
    courses.forEach((course,ci)=>(course.topics || []).forEach((unit,ui)=>{
      if (Array.isArray(unit.sections)) {
        unit.sections.forEach((section,si)=>section.points.forEach((point,pi)=>visit(course,point,[ci,ui,si,pi],section)))
      } else {
        const points = unit.points || []
        points.forEach((point,pi)=>visit(course,point,[ci,ui,null,pi],unit))
      }
    }))
  }
  // A shared phrase is a co-occurrence, not a prerequisite. Exclude short labels,
  // placeholders, sentences and phrases composed entirely of generic teaching or management terms.
  const genericConcept = /^(?:专业|基础|基本|常用|关键|重点|相关|主要|综合|一般|通用|学科|工作|学习|课程|知识|单元|主题|内容|要点|理论|概念|概述|原理|实践|实训|练习|案例|分析|应用|操作|方法|实验|过程|流程|程序|资料|文档|文件|材料|数据|信息|技术|业务|项目|工程|现场|系统|实施|执行|设计|开发|管理|组织|团队|沟通|协作|协同|责任|质量|安全|风险|控制|规范|标准|要求|检查|监测|记录|结果|处理|评估|评价|能力|素养|职业|技能|报告|编写|编制|指导|方案|知识点|训练|服务|总结|优化|意识|协调|防护|保护|基础性|案例分析|问题|解决|计划|制订|清单|和|与|及|的|在|中)+$/u
  function distinctiveConcept(value) {
    if (value.length < 4 || value.length > 44 || !/[㐀-鿿A-Za-z]/u.test(value)) return false
    if (/[，,。；;、！？!?：:\n]/u.test(value) || /^(?:知识点|示例|举例|练习题|第[一二三四五六七八九十\d]+章)/u.test(value)) return false
    if (/^(?:introduction|overview|basic concepts?|case stud(?:y|ies)|data analysis|quality control|project management)$/iu.test(value)) return false
    return !genericConcept.test(value)
  }
  const coursePair = (left,right) => left<right ? left+'|'+right : right+'|'+left
  function curatedRelations(seeds, pointByCourse) {
    const relations = [], seen = new Set()
    for (const seed of seeds || []) {
      const from=pointByCourse.get(JSON.stringify(seed.from)), to=pointByCourse.get(JSON.stringify(seed.to))
      if (!from || !to || from[0]===to[0]) continue
      const key = JSON.stringify([from,to,seed.label])
      if (seen.has(key)) continue
      seen.add(key)
      relations.push({from,to,label:seed.label,reason:seed.reason})
    }
    return relations
  }
  function resolveRelations(courses,data) {
    const pointByCourse = new Map()
    const shared = new Map()
    visitLeaves(courses,(course,point,path)=>{
      const endpoint = JSON.stringify([course.id,point])
      pointByCourse.set(endpoint,pointByCourse.has(endpoint) ? null : path)
      const name = point.normalize('NFKC').trim()
      if (!distinctiveConcept(name)) return
      if (!shared.has(name)) shared.set(name,new Map())
      const matches = shared.get(name)
      matches.set(path[0],matches.has(path[0]) ? null : {path,endpoint})
    })
    const relations = curatedRelations(data.relationSeeds,pointByCourse)
    const occupiedPairs = new Set(relations.map(edge=>coursePair(edge.from[0],edge.to[0])))
    // Curated course sets have deliberate, authored relations. Extend these only
    // when an exact occurrence was added beyond that course's original curriculum.
    const baseline = new Set()
    if (data.curriculumRevision && data.relationSeeds?.length) {
      visitLeaves(data.courses,(course,point)=>baseline.add(JSON.stringify([course.id,point])))
    }
    const candidates = [...shared.entries()].map(([name,matches])=>({
      name,occurrences:[...matches.values()].filter(Boolean),
    })).filter(item=>item.occurrences.length>1)
    candidates.sort((a,b)=>a.occurrences.length-b.occurrences.length || b.name.length-a.name.length)
    const degree = new Map()
    let total = 0
    for (const {name,occurrences} of candidates) {
      if (total>=24) break
      if (baseline.size && occurrences.every(item=>baseline.has(item.endpoint))) continue
      // Try only a few placements per term. New occurrences take priority within curated data.
      const sample = baseline.size ? [...occurrences.filter(o=>!baseline.has(o.endpoint)),...occurrences.filter(o=>baseline.has(o.endpoint))] : occurrences
      const representative = sample.slice(0,6)
      let connected = 0
      for (let i=0; i<representative.length && connected<2 && total<24; i++) {
        const left = representative[i]
        for (const right of representative.slice(i+1)) {
          if (baseline.has(left.endpoint) && baseline.has(right.endpoint)) continue
          const a = left.path[0], b = right.path[0], pair = coursePair(a,b)
          if (occupiedPairs.has(pair) || (degree.get(a) || 0)>=3 || (degree.get(b) || 0)>=3) continue
          const [from,to] = a<b ? [left.path,right.path] : [right.path,left.path]
          relations.push({from,to,label:'共同知识点',reason:'《'+courses[from[0]].name+'》和《'+courses[to[0]].name+'》均列有末级知识点“'+name+'”。'})
          occupiedPairs.add(pair)
          degree.set(a,(degree.get(a) || 0)+1)
          degree.set(b,(degree.get(b) || 0)+1)
          connected++
          total++
          break
        }
      }
    }
    return relations
  }
  const leafCount = course => course.topics.reduce((total,u)=>total+(u.sections || []).reduce((n,s)=>n+s.points.length,0),0)
  function mergeCurriculumCourse(seed, additions) {
    const source=seed.source || curriculumSource
    const units=seed.topics.map(t=>unitCopy(t,source))
    // Record selections by course ID and exact leaf name; keep the original path
    // when a model restates a baseline leaf under a different heading.
    const locations = new Map()
    for (const unit of units) for (const section of unit.sections || []) {
      section.points.forEach((point,index)=>locations.set(point,locations.has(point) ? null : {section,index}))
    }
    function addSection(unitName,section) {
      let target
      for (const [index,point] of section.points.entries()) {
        if (locations.has(point)) {
          const existing=locations.get(point)
          if (existing) addPointDomains(existing.section,existing.index,section.pointDomains?.[index])
          continue
        }
        if (!target) {
          let unit=units.find(u=>u.name===unitName)
          if (!unit) {
            unit={name:unitName,source:section.source,sections:[]}
            units.push(unit)
          }
          target=unit.sections.find(s=>s.name===section.name)
          if (!target) {
            target={name:section.name,source:section.source,points:[],...(section.evidence ? {evidence:section.evidence} : {})}
            unit.sections.push(target)
          }
          if (!target.pointSources) target.pointSources=target.points.map(()=>({source:target.source}))
        }
        const position=target.points.length
        const origin = section.pointSources?.[index] || {source:section.source,
          ...(section.evidence?{evidence:section.evidence}:{}),...(section.fileName?{fileName:section.fileName}:{})}
        target.pointSources.push({...origin})
        addPointDomains(target,position,section.pointDomains?.[index])
        target.points.push(point)
        locations.set(point,{section:target,index:position})
      }
      if (target) target.source = unique(target.pointSources.map(origin=>origin.source)).join(' · ')
    }
    for (const addition of additions || []) {
      if (Array.isArray(addition.sections)) {
        for (const section of addition.sections) addSection(addition.name,{...section,source:section.source || addition.source || source})
      } else {
        const owner = units.find(u=>u.sections?.some(s=>s.name===addition.name))
        const unit = units.find(u=>u.name===addition.name)
        addSection(owner?.name || unit?.name || '补充教学内容',{
          ...addition,name:owner || !unit ? addition.name : '补充知识主题',
        })
      }
    }
    return {...seed,source,topics:units}
  }
  function mergeArchivedCourse(seed,additions) {
    const source=seed.source || '已有课程图谱'
    if (seed.topics.some(unit=>Array.isArray(unit.sections))) {
      const topics=seed.topics.map(unit=>Array.isArray(unit.sections) ? unit : {
        name:unit.name,source:unit.source || source,sections:[{...unit,name:'原有知识点',source:unit.source || source}],
      })
      return mergeCurriculumCourse({...seed,source,topics},additions)
    }
    const topics=seed.topics.map(unit=>unitCopy(unit,source))
    for (const addition of additions) {
      const original=topics.find(unit=>unit.name===addition.name)
      if (original && Array.isArray(original.points) && Array.isArray(addition.points)) {
        const previousLength=original.points.length
        addition.points.forEach((point,index)=>{
          const existing=original.points.indexOf(point)
          const position=existing===-1 ? original.points.push(point)-1 : existing
          addPointDomains(original,position,addition.pointDomains?.[index])
        })
        if (original.points.length>previousLength) original.source=unique([original.source,addition.source || source]).join(' · ')
      } else if (!original) {
        topics.push(unitCopy(addition,source))
      }
    }
    return {...seed,source,topics}
  }
  function curriculumGraph(data,courses) {
    return {major:data.major,curriculumRevision:data.curriculumRevision,mode:'local',modeLabel:'课程知识底稿',
      requirements:data.requirements || '',notice:'已载入专业课程知识底稿，内容待审核。',
      sources:unique(courses.map(c=>c.source || curriculumSource)).map(name=>({kind:'curriculum',name})),
      relations:resolveRelations(courses,data),courses}
  }
  const hasCurriculum = data => Boolean(data.curriculumRevision && data.courses.length &&
    data.courses.every(c=>c.topics?.length && c.topics.every(u=>Array.isArray(u.sections))))
  function fromCurriculum(context) {
    if (!context?.courses?.some(course => course.topics?.length)) return null
    const data=validateInput({...context,attachments:[]})
    const courses = data.courses.filter(course => course.topics?.length)
    return curriculumGraph(data,courses.map(c=>({...c,source:c.source || curriculumSource})))
  }
  function previousRevision(revision) {
    return revision==='construction-ten-v3' ? 'construction-ten-v2' : ''
  }
  function indexArchivedUnit(archived, ci, ui, unit, displayedNames, originals) {
    const savedUnit=archived.topics[ui]
    for (const [si,section] of unit.sections.entries()) {
      const saved=savedUnit?.sections?.[si]
      if (!saved) continue
      const sameBranch=(savedUnit.name===unit.name && saved.name===section.name) ||
        section.points.some((point,pi)=>saved.points[pi]===point)
      for (const [pi,point] of section.points.entries()) {
        if (!saved.points[pi]) continue
        const key=JSON.stringify([archived.id,point])
        const unmarkedRename=sameBranch && saved.points.length>=section.points.length && !displayedNames.has(key)
        if (saved.points[pi]===point || saved.editedPoints?.includes(pi) || unmarkedRename) {
          originals.set(key,[ci,ui,si,pi])
        }
      }
    }
  }
  function appendCurriculumUnit(archived, ci, unit, curriculumUnitIndex, endpoints) {
    // Extra units from files keep their indexes. A concept already recorded
    // by the teacher keeps its existing source and remains a link target.
    const sections=[]
    for (const original of unit.sections) {
      const points=[], origins=[]
      for (const [pi,point] of original.points.entries()) {
        const key=JSON.stringify([archived.id,point])
        if (endpoints.get(key)) continue
        endpoints.set(key,[ci,archived.topics.length,sections.length,points.length])
        points.push(point)
        if (original.pointSources) origins.push(original.pointSources[pi])
      }
      if (points.length) {
        // Curated domains follow their final leaf paths after deduplication.
        const {pointDomains,...fields}=original
        sections.push({...fields,points,...(original.pointSources?{pointSources:origins}:{})})
      }
    }
    if (sections.length) archived.topics.push({...unit,sections,curriculumUnitIndex})
  }
  function upgradeCurriculum(previous, context) {
    const older = previousRevision(context?.curriculumRevision)
    if (!older || previous?.curriculumRevision!==older || previous.major!==context.major) return null
    const data = validateInput({...context,attachments:[]})
    const indexes = new Map(previous.courses.map((course,i)=>[course.id,i]))
    if (!hasCurriculum(data) || indexes.size!==previous.courses.length || data.courses.some(c=>!indexes.has(c.id))) return null

    // The history view keeps its own copy. Edits and relations address nodes by position.
    const graph = JSON.parse(JSON.stringify(previous))
    const displayedNames = new Set()
    visitLeaves(graph.courses,(course,point)=>displayedNames.add(JSON.stringify([course.id,point])))
    const originals=new Map(), additions=[]
    // V2 retained the authored prefix in place, even when a teacher renamed its
    // leaves or appended material. Only BIM acquired new units in this revision.
    for (const course of data.courses) {
      const ci=indexes.get(course.id), archived=graph.courses[ci]
      const oldCount=course.id==='B261306' ? 4 : course.topics.length
      for (const [ui,unit] of course.topics.entries()) {
        if (ui<oldCount) indexArchivedUnit(archived,ci,ui,unit,displayedNames,originals)
        else additions.push({archived,ci,unit,ui})
      }
    }
    // Renaming an older concept to a new concept's name does not merge their identities.
    // A matching attachment can still supply the new concept at its saved position.
    const originalPaths=new Set([...originals.values()].map(path=>path.join('/')))
    const endpoints=new Map(originals)
    visitLeaves(graph.courses,(course,point,path)=>{
      const key=JSON.stringify([course.id,point])
      if (originalPaths.has(path.join('/')) || originals.has(key)) return
      endpoints.set(key,endpoints.has(key) ? null : path)
    })
    for (const {archived,ci,unit,ui} of additions) appendCurriculumUnit(archived,ci,unit,ui,endpoints)
    visitLeaves(data.courses,(course,point,path,owner)=>{
      const domains=owner.pointDomains?.[path[3]]
      if (!domains) return
      const actual=endpoints.get(JSON.stringify([course.id,point]))
      if (!actual) return
      const [ci,ui,si,pi]=actual
      const unit=graph.courses[ci].topics[ui]
      addPointDomains(si===null ? unit : unit.sections[si],pi,domains)
    })
    const relations=Array.isArray(graph.relations) ? graph.relations : []
    const key=edge=>JSON.stringify([edge?.from,edge?.to,edge?.label])
    const existing=new Set(relations.map(key))
    graph.relations=[...relations,...curatedRelations(data.relationSeeds,endpoints).filter(edge=>!existing.has(key(edge)))]
    graph.curriculumRevision=data.curriculumRevision
    return graph
  }
  const cleanHeading = line => line.replace(/^\s*(?:#{1,6}\s*|[-*•]\s+|(?:第[\d一二三四五六七八九十]+[章节单元]+|\d+(?:\.\d+)*[.、)）])\s*)/, '').replace(/\*\*/g,'').trim()
  function courseHeading(line, names) {
    const heading = cleanHeading(line)
    const explicit = heading.match(/^(?:课程名称|课程名|课程)\s*[:：]\s*(.+?)\s*$/)
    const quoted = heading.match(/^《([^》]+)》(?:\s*(?:课程标准|教学大纲|课程大纲|课程知识图谱))?$/)
    if (explicit || quoted) return (explicit?.[1] || quoted[1]).replace(/^《|》$/g,'').trim()
    return names.get(textKey(heading))
  }
  function indexFiles(attachments, courses) {
    const names = new Map(courses.map(c => [textKey(c.name), c.name]))
    return attachments.map(file => {
      const sections = new Map()
      let active = ''
      for (const line of file.text.split(/\r\n?|\n/)) {
        const value = line.trim()
        if (!value) continue
        const heading = courseHeading(value, names)
        if (heading) active = heading
        else {
          if (!sections.has(active)) sections.set(active, [])
          sections.get(active).push(value)
        }
        if (heading && !sections.has(active)) sections.set(active, [])
      }
      // Standalone course standards frequently put the subject in the filename only.
      if (![...sections.keys()].some(Boolean)) {
        const stem = file.name.replace(/\.[^.]+$/, '')
        const named = stem.match(/^(?:《([^》]+)》|(.+?))(?:课程标准|教学大纲|课程大纲|课程知识图谱)$/)
        const name = (named?.[1] || named?.[2] || '').trim()
        if (name && !name.endsWith('专业') && sections.has('')) {
          sections.set(name,sections.get(''))
          sections.delete('')
        }
      }
      return { ...file, sections }
    })
  }
  function sectionFor(file, course) {
    const key = textKey(course.name)
    const matched = [...file.sections].find(([name]) => name && textKey(name) === key)
    if (matched) return matched[1]
    if ([...file.sections.keys()].some(Boolean)) return null
    const standalone = file.sections.get('') || []
    if (textKey(file.name).includes(key)) return standalone
    const matchingLines = standalone.filter(line => textKey(line).includes(key))
    return matchingLines.length ? matchingLines : null
  }
  function coursesFromFiles(files) {
    const names = unique(files.flatMap(file => [...file.sections.keys()].filter(Boolean)))
    return names.map((name,index) => ({id:'material-'+(index+1),name}))
  }
  // The supplied registry identifies authored outlines by name and exact contents.
  // User files may contain cross-course instructions or shared context, so retain them whole.
  function builtInSections(data) {
    const registered = Array.isArray(root.KnowledgeDomainOutlines) ? root.KnowledgeDomainOutlines : []
    const selected = data.attachments.filter(file => registered.some(item => item.name === file.name && title(item.text) === file.text))
    return new Map(indexFiles(selected,data.courses).map(file => [file.name,file.sections]))
  }
  function batchMaterials(attachments,index,courses) {
    if (!index.size || !courses.length) return attachments
    const names = new Set(courses.map(course => textKey(course.name)))
    return attachments.flatMap(file => {
      const sections = index.get(file.name)
      if (!sections || ![...sections.keys()].some(Boolean)) return [file]
      const lines = []
      for (const [name,content] of sections) {
        if (name && names.has(textKey(name))) lines.push('课程：'+name,...content)
      }
      if (!lines.length) return []
      return [{name:file.name,text:[...(sections.get('') || []),...lines].join('\n')}]
    })
  }
  function extractTopics(lines, filename) {
    const topics = new Map()
    let active = ''
    function add(name, points) {
      if (!topics.has(name)) topics.set(name, { name, points:[], source: filename })
      const topic = topics.get(name)
      topic.points = unique([...topic.points, ...points])
    }
    for (const raw of lines) {
      const line = cleanHeading(raw)
      if (!line || /^[\s:|\-]+$/.test(line)) continue
      if (/^(?:总?学时|学分|开课学期|课程代码|专业代码|任课教师|适用专业|课程性质|开课院系)\s*[：:]/.test(line)) continue
      const colon = line.search(/[：:]/)
      const cells = line.replace(/^\||\|$/g,'').split(/[\t|]+/).map(s=>s.trim()).filter(Boolean)
      const isTable = cells.length > 1
      if (isTable && /^(主题|知识领域|知识单元|章节)$/.test(cells[0]) && /知识点/.test(cells[1])) continue
      if (colon < 0 && !isTable && (/^\s*#/.test(raw) || /^\s*第[\d一二三四五六七八九十]+[章节单元]/.test(raw))) {
        active = line
        add(active,[])
        continue
      }
      let name = active || '材料所列知识内容'
      let body = line
      if (isTable) {
        name = cells[0]
        body = cells.slice(1).join('、')
      } else if (colon > 0 && colon <= 80) {
        name = line.slice(0,colon).trim()
        body = line.slice(colon+1).trim()
        if (!body || /^(章节|主题|单元|知识领域)$/.test(name)) {
          active = body || name
          add(active,[])
          continue
        }
        if (active && /^(知识点|主要内容|学习内容)$/.test(name)) name = active
      }
      const points = body.split(/[、；;。\n]+/).map(s=>s.trim()).filter(Boolean)
      if (name && points.length) add(name, points)
    }
    return [...topics.values()]
  }
  function collectTopics(files,course,usage) {
    const collected = new Map()
    for (const file of files) {
      const lines = sectionFor(file,course)
      if (lines === null) continue
      if (!usage.has(file.name)) usage.set(file.name,'matched')
      const topics = extractTopics(lines,file.name)
      if (topics.length) usage.set(file.name,'used')
      for (const topic of topics) {
        const key = textKey(topic.name)
        let existing = collected.get(key)
        if (!existing) {
          existing = {name:topic.name, points:new Set(), sources:new Set()}
          collected.set(key,existing)
        }
        existing.sources.add(file.name)
        for (const point of topic.points) existing.points.add(point)
      }
    }
    return Array.from(collected.values(),entry => ({
      name:entry.name, points:[...entry.points], source:[...entry.sources].join(' · '),
    }))
  }
  function focusScore(topic, requirements) {
    if (!requirements) return 0
    const content = textKey([topic.name,...topic.points].join(' '))
    const pairs = textKey(requirements).match(/[\p{L}\p{N}]+/gu) || []
    let score = requirements.includes(topic.name) ? topic.name.length * 2 : 0
    for (const token of pairs) {
      for (let i=0; i+1<token.length; i++) if (content.includes(token.slice(i,i+2))) score++
    }
    return score
  }
  const sourcesOf = data => [
    ...(data.courses.length ? [{kind:'catalog',name:'本次课程清单'}] : []),
    ...data.attachments.map(file=>({kind:'material',name:file.name})),
    ...(data.requirements ? [{kind:'requirements',name:'补充要求'}] : []),
  ]
  function checkAbort(signal) {
    if (signal?.aborted) throw new DOMException('已取消生成。', 'AbortError')
  }
  function suggestionsFor(major) {
    return referenceSubjects.find(([name])=>name===major.replace(/专业$/,''))?.[1] || []
  }
  const unusedNotices = files => files.map(f=>'《'+f.name+'》未用于知识整理，'+f.reason+'。')
  async function localGraph(data, reason, signal, onProgress) {
    const files = indexFiles(data.attachments,data.courses)
    const structured = hasCurriculum(data)
    const references = suggestionsFor(data.major)
    const referenceSource = '专业课程建议（待审核）'
    let courseSource = '本次课程清单'
    let courses = data.courses
    if (!courses.length) {
      const fromFiles = coursesFromFiles(files)
      if (fromFiles.length) {
        courses = fromFiles
        courseSource = '课程材料'
      } else if (references.length) {
        courses = references.map(([name],i)=>({id:'suggested-'+(i+1),name}))
        courseSource = referenceSource
      } else {
        const unread = files.length ? ' 未能从'+files.map(f=>'《'+f.name+'》').join('、')+'中识别课程名称。' : ''
        throw new Error(reason+unread+' 请添加注明课程名称的课程大纲、知识图谱等材料，或连接模型服务后按专业名称生成。')
      }
    }
    const result = []
    const usage = new Map()
    for (const [i,course] of courses.entries()) {
      // Allow the browser to paint progress and dispatch dialog cancellation.
      if (i && i % batchSize === 0) await new Promise(resolve=>setTimeout(resolve,0))
      checkAbort(signal)
      const matched = collectTopics(files,course,usage)
      if (structured || course.topics?.length) {
        const ordered = matched.sort((a,b)=>focusScore(b,data.requirements)-focusScore(a,data.requirements))
        result.push(mergeArchivedCourse(course,ordered))
        onProgress?.({completed:i+1,total:courses.length,message:'正在整理课程底稿和补充材料'})
        continue
      }
      const reference = references.find(([name])=>textKey(name)===textKey(course.name))
      const topics = matched.length ? matched : (reference?.[1] || []).map(([name,...points])=>({name,points,source:referenceSource}))
      const ranked = topics.map(topic=>({topic,score:focusScore(topic,data.requirements)})).sort((a,b)=>b.score-a.score).map(x=>x.topic)
      const source = unique([courseSource,...ranked.map(topic=>topic.source)]).join(' · ')
      result.push({ ...course, source:topics.length?source:source+' · 待补充课程大纲', topics:ranked })
      onProgress?.({completed:i+1,total:courses.length,message:'正在按课程整理知识内容'})
    }
    checkAbort(signal)
    const pending = result.filter(c=>!c.topics.length).length
    const notices = [reason]
    if (data.requirements) notices.push(structured?'本地整理保留底稿顺序，补充材料按要求中的关键词排序，其他要求待复核。':'本地整理按补充要求中的关键词调整主题顺序，其他编排要求待复核。')
    if (pending) notices.push(pending+' 门课程尚待补充知识内容。')
    const sources = sourcesOf({...data,attachments:data.attachments.filter(file=>usage.get(file.name)==='used')})
    const unusedMaterials = data.attachments.filter(file=>usage.get(file.name)!=='used').map(file=>({
      name:file.name,
      reason:usage.has(file.name) ? '已匹配课程，但未提取到知识主题' : '未匹配本次课程',
    }))
    notices.push(...unusedNotices(unusedMaterials))
    if (result.some(c=>c.topics.some(t=>t.source===referenceSource))) sources.push({kind:'suggestion',name:referenceSource})
    if (structured) {
      const graph = curriculumGraph(data,result)
      return {...graph,modeLabel:'课程底稿与资料整理',notice:[graph.notice,...notices].join(' '),sources:[...graph.sources,...sources],unusedMaterials}
    }
    return {major:data.major,mode:'local',modeLabel:'本地资料整理',notice:notices.join(' '),requirements:data.requirements,sources,unusedMaterials,courses:result,relations:resolveRelations(result,data)}
  }
  function checkedBatch(graph, batch) {
    if (graph?.major !== batch.major || graph?.mode !== 'ai' || !Array.isArray(graph.courses) || !graph.courses.length) throw new Error('模型结果缺少有效的课程图谱。')
    const byId = new Map()
    for (const c of graph.courses) {
      if (!title(c?.id) || !title(c?.name) || !title(c?.source) || byId.has(c.id) || !Array.isArray(c.topics) || !c.topics.length ||
          !c.topics.every(t=>title(t?.name) && title(t?.source) && (Array.isArray(t.sections) ?
            t.sections.every(s=>title(s?.name) && Array.isArray(s.points) && s.points.every(p=>title(p))) :
            Array.isArray(t.points) && t.points.length && t.points.every(p=>title(p))))) {
        throw new Error('模型返回的课程知识结构不完整。')
      }
      byId.set(c.id,c)
    }
    if (!batch.courses.length) return graph.courses
    if (byId.size!==batch.courses.length || batch.courses.some(c=>byId.get(c.id)?.name!==c.name)) throw new Error('模型返回的课程与本次课程清单不一致。')
    return batch.courses.map(c=>byId.get(c.id))
  }
  async function generate(raw, {signal,onProgress} = {}) {
    checkAbort(signal)
    const data = validateInput(raw)
    let reason = '当前使用本地资料整理。'
    if (!/^https?:$/.test(root.location?.protocol) || typeof root.fetch !== 'function') {
      reason = '当前离线运行，已使用本地资料整理。'
    } else {
      const listed = data.courses.length ? [] : coursesFromFiles(indexFiles(data.attachments,[]))
      const catalog = data.courses.length ? data.courses : listed
      const courses = []
      const models = new Set()
      const outlineIndex = builtInSections(data)
      try {
        for (let i=0; i<Math.max(1,catalog.length); i+=batchSize) {
          checkAbort(signal)
          const batch = {...data,courses:catalog.slice(i,i+batchSize)}
          // Cross-course edges are resolved only after every course has its final index.
          delete batch.relationSeeds
          batch.attachments = batchMaterials(data.attachments,outlineIndex,batch.courses)
          if (batch.attachments.reduce((sum,file)=>sum+file.text.length,0)>maxMaterialChars) {
            throw new Error('课程材料正文超过模型单次可处理的 16 万字。')
          }
          onProgress?.({completed:i,total:catalog.length,message:catalog.length?'正在生成第 '+(i+1)+' 至 '+(i+batch.courses.length)+' 门课程':'正在按专业名称生成课程建议'})
          const response = await root.fetch('/api/knowledge-domain',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(batch),signal})
          if (!response.ok) {
            const labels = {404:'当前服务未提供知识图谱接口。',413:'材料超出模型请求容量。',503:'模型服务尚未配置或暂不可用。',504:'模型服务响应超时。'}
            throw new Error(labels[response.status] || '模型服务未能完成生成。')
          }
          if (!response.headers?.get('content-type')?.includes('application/json')) throw new Error('当前服务未提供知识图谱接口。')
          const graph = await response.json()
          const validated = checkedBatch(graph,batch)
          if (listed.length) {
            for (const course of validated) course.source = course.source.replace(/^本次课程清单/,'材料所列课程')
          }
          courses.push(...validated)
          if (title(graph.model)) models.add(graph.model)
          checkAbort(signal)
        }
        onProgress?.({completed:courses.length,total:courses.length,message:'已生成 '+courses.length+' 门课程知识图谱'})
        const sources = [...sourcesOf(data),...Array.from(models,name=>({kind:'model',name:'生成模型 · '+name}))]
        if (hasCurriculum(data)) {
          const foundation = await localGraph(data,'',signal)
          const merged = foundation.courses.map((course,i)=>mergeCurriculumCourse(course,courses[i].topics))
          const added = merged.reduce((count,course,i)=>count+leafCount(course)-leafCount(foundation.courses[i]),0)
          const notice = added ? '已保留课程知识底稿及材料内容，模型补充 '+added+' 个知识点，待审核。' :
            '模型未提供底稿和材料以外的有效知识点，已保留课程知识底稿。'
          const cited = new Set(merged.flatMap(c=>c.topics.flatMap(u=>u.sections.flatMap(s=>
            (s.pointSources || []).map(origin=>origin.fileName).filter(Boolean)))))
          const unusedMaterials = foundation.unusedMaterials.filter(file=>!cited.has(file.name))
          const newlyUsed = foundation.unusedMaterials.filter(file=>cited.has(file.name)).map(file=>({kind:'material',name:file.name}))
          return {...foundation,mode:added?'ai':'local',modeLabel:added?'课程底稿与 AI 补充':'课程底稿与资料整理',
            notice:[notice,...unusedNotices(unusedMaterials)].join(' '),sources:[...foundation.sources,...newlyUsed,...sources.filter(s=>s.kind==='model')],
            unusedMaterials,courses:merged,relations:resolveRelations(merged,data)}
        }
        return {major:data.major,mode:'ai',modeLabel:'AI 辅助生成',notice:catalog.length?'课程知识内容待审核。':'课程设置与知识内容为专业建设建议，待审核。',requirements:data.requirements,sources,courses,relations:resolveRelations(courses,data)}
      } catch (error) {
        checkAbort(signal)
        if (error?.name==='AbortError') throw error
        reason = (error instanceof TypeError ? '模型服务连接失败。' : title(error?.message) || '模型服务暂不可用。')+' 已转为本地资料整理。'
      }
    }
    checkAbort(signal)
    return localGraph(data,reason,signal,onProgress)
  }
  function pointAt(graph, path) {
    if (!Array.isArray(path) || path.length !== 4) return null
    const [ci, ui, si, pi] = path
    const course = graph?.courses?.[ci]
    const unit = course?.topics?.[ui]
    const owner = si === null ? unit : unit?.sections?.[si]
    const point = owner?.points?.[pi]
    if (!course || !unit || !owner || !title(point)) return null
    return { course, unit, section: si === null ? null : owner, owner, point }
  }
  function shiftRemovedPath(path, removed) {
    if (!Array.isArray(path) || !Array.isArray(removed)) return path
    if (path[0] !== removed[0] || path[1] !== removed[1] || path[2] !== removed[2]) return path
    if (path[3] === removed[3]) return null
    if (path[3] > removed[3]) return [path[0], path[1], path[2], path[3] - 1]
    return path
  }
  function removePointFromGraph(graph, path, redirectTo = null) {
    const found = pointAt(graph, path)
    if (!found) return false
    const index = path[3]
    const owner = found.owner
    owner.points.splice(index, 1)
    if (Array.isArray(owner.pointSources)) owner.pointSources.splice(index, 1)
    const shift = position => position > index ? position - 1 : position
    if (Array.isArray(owner.editedPoints)) {
      owner.editedPoints = owner.editedPoints.filter(position => position !== index).map(shift)
    }
    for (const field of ['pointDomains', 'manualPointDomains', 'pointNotes']) {
      if (!owner[field] || typeof owner[field] !== 'object') continue
      owner[field] = Object.fromEntries(
        Object.entries(owner[field])
          .filter(([position]) => Number(position) !== index)
          .map(([position, value]) => [shift(Number(position)), value])
      )
    }
    if (Array.isArray(graph.relations)) {
      const samePath = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === 4 && a.every((v, i) => v === b[i])
      const targetAfter = redirectTo ? shiftRemovedPath(redirectTo, path) : null
      const seen = new Set()
      graph.relations = graph.relations.flatMap(edge => {
        if (!Array.isArray(edge?.from) || !Array.isArray(edge?.to)) return []
        const from = samePath(edge.from, path) ? targetAfter : shiftRemovedPath(edge.from, path)
        const to = samePath(edge.to, path) ? targetAfter : shiftRemovedPath(edge.to, path)
        if (!from || !to || from[0] === to[0]) return []
        const key = JSON.stringify([from, to, edge.label])
        if (seen.has(key)) return []
        seen.add(key)
        return [{ ...edge, from, to }]
      })
    }
    return true
  }
  function buildCourseNameKeys(courses = []) {
    const keys = new Set()
    for (const course of courses || []) {
      const raw = title(course?.name)
      if (!raw) continue
      const noParen = raw.replace(/[（(][^）)]*[）)]/g, '').trim()
      const noLevel = noParen.replace(/(?:\s*[A-Za-zⅠⅡⅢIV0-9]+|课程)$/u, '').trim()
      for (const variant of [raw, noParen, noLevel]) {
        const key = textKey(variant)
        if (key && key.length >= 2) keys.add(key)
      }
    }
    return keys
  }
  function isCourseNameCandidate(candidate, courseKeys) {
    if (!courseKeys || !courseKeys.size) return false
    const raw = title(candidate)
    if (!raw) return false
    const stripped = raw.replace(/(?:核心课程|专业课程|课程节点|课程内容|课程|课|节点)$/u, '').trim()
    const noLevel = stripped.replace(/[（(][^）)]*[）)]/g, '').replace(/\s*[A-Za-zⅠⅡⅢIV0-9]+$/u, '').trim()
    for (const variant of [raw, stripped, noLevel]) {
      const key = textKey(variant)
      if (key && courseKeys.has(key)) return true
    }
    const candKey = textKey(stripped || raw)
    for (const courseKey of courseKeys) {
      if (courseKey.length >= 4 && candKey.includes(courseKey) && candKey.length - courseKey.length <= 2) return true
    }
    return false
  }
  function extractRequirementConcepts(requirements, courses = []) {
    const clean = title(requirements)
    if (!clean) return []
    const courseKeys = buildCourseNameKeys(courses)
    const stripped = clean
      .replace(/(?:输入具体修改需求|例如|比如|请帮我|请|结合上传的新版大纲|结合上传的|新版大纲|新课件|行业标准|教改大纲|跨课程关联|现有核心课程|核心课程|现有节点|已有节点|当前图谱|前沿知识点|知识点|教学内容|相关内容|并进行|并建立|并补充|并优化|并合并|建立与|与现有|增补|补充|新增|增加|添加|优化|合并|调整|修改|强化|完善|扩充|拓展|融入)/g, '，')
    const rawParts = stripped.split(/[，,、；;。\n！!？?:：（）()《》“”"'\s]+|(?<=[\u4e00-\u9fa5A-Za-z0-9]{4})(?:与|和|以及)(?=[\u4e00-\u9fa5A-Za-z0-9]{4})/).map(s => s.trim()).filter(Boolean)
    const concepts = []
    const seen = new Set()
    for (const part of rawParts) {
      const candidate = part.replace(/^(?:关于|针对|围绕|以及|和|与|及|对|把|将|在|中|的|等)+/, '').replace(/(?:的|等|方面|方向|部分|内容|模块|知识|概念|技术领域|课程节点|课程内容|课程|课|节点|表述|命名)+$/, '').trim()
      if (candidate.length < 3 || candidate.length > 26) continue
      if (genericConcept.test(candidate)) continue
      if (isCourseNameCandidate(candidate, courseKeys)) continue
      const key = textKey(candidate)
      if (!key || seen.has(key)) continue
      seen.add(key)
      concepts.push(candidate)
    }
    return concepts.slice(0, 6)
  }
  function stripParenNote(name) {
    const clean = title(name)
    const core = clean.replace(/[（(][^）)]*[）)]\s*$/, '').trim()
    return core.length >= 4 ? core : clean
  }
  function pickSemanticClause(name, maxLen = 14) {
    const clean = stripParenNote(name)
    if (clean.length <= maxLen) return clean
    const clauses = clean
      .split(/[、，,；;：:/—\-]+|(?<=[\u4e00-\u9fa5A-Za-z0-9]{2})(?:及其|以及|与|及|和)(?=[\u4e00-\u9fa5A-Za-z0-9]{2})/)
      .map(s => s.trim())
      .filter(Boolean)
    if (clauses.length > 1) {
      let chosen = clauses[0]
      for (let i = 1; i < clauses.length; i++) {
        const next = `${chosen}与${clauses[i]}`
        if (next.length <= maxLen) chosen = next
        else break
      }
      if (chosen.length >= 3) return chosen
    }
    return clean
  }
  function commonPrefixLength(left, right) {
    const limit = Math.min(left.length, right.length)
    let len = 0
    while (len < limit && left[len] === right[len]) len++
    return len
  }
  function buildMergedPointName(nameA, nameB) {
    const coreA = stripParenNote(nameA)
    const coreB = stripParenNote(nameB)
    const prefixLen = commonPrefixLength(coreA, coreB)
    if (prefixLen >= 4) {
      const prefix = coreA.slice(0, prefixLen)
      const tailA = coreA.slice(prefixLen).replace(/^[的与及和、\s]+/, '')
      const tailB = coreB.slice(prefixLen).replace(/^[的与及和、\s]+/, '')
      if (tailA.length >= 2 && tailB.length >= 2 && prefix.length + tailA.length + tailB.length <= 24) {
        return `${prefix}${tailA}与${tailB}综合应用`
      }
    }
    if (coreA.length + coreB.length <= 22) return `${coreA}与${coreB}综合应用`
    const segA = pickSemanticClause(coreA, 12)
    const segB = pickSemanticClause(coreB, 12)
    if (segA && segB && textKey(segA) !== textKey(segB)) {
      if (segA.length + segB.length <= 24) return `${segA}与${segB}综合应用`
      if (segA.length + segB.length <= 32) return `${segA}与${segB}`
    }
    const base = (segA.length <= segB.length ? segA : segB) || coreA
    return `${base}综合协同应用`
  }
  function pickRelevantFile(userFiles, course, domain, candidate, fallbackIndex = 0) {
    if (!userFiles.length) return null
    if (userFiles.length === 1) return userFiles[0]
    const query = [course?.name || '', domain?.name || '', candidate || ''].filter(Boolean).join(' ')
    let best = null
    let bestScore = 0
    for (const file of userFiles) {
      const score = focusScore({ name: file.name.replace(/\.[^.]+$/, ''), points: [file.text.slice(0, 1500)] }, query)
      if (score > bestScore) {
        bestScore = score
        best = file
      }
    }
    return best || userFiles[fallbackIndex % userFiles.length]
  }
  const incrementalFrontierBank = [
    [/生物|基因|发酵|代谢|分离|酶|制药|蛋白|菌株|细胞/i, ['AI辅助酶分子定向进化设计', '合成生物学高通量自动化筛选', '发酵过程软测量与数字孪生调控', '连续流层析纯化智能工艺优化', '生物制造碳足迹与绿色工艺评价', '多组学数据驱动代谢通路重构']],
    [/养老|健康|护理|康养/i, ['AI跌倒识别与无感居家监护', '多模态老年慢病风险预测评估', '医养结合跨机构协同转介机制', '适老化智能终端隐私安全规范']],
    [/BIM|建筑信息模型|深化设计|族库|模型轻量化/i, ['参数化族库智能校核', 'BIM与数字孪生协同交付', '多专业模型轻量化审查', 'IFC开放标准数据映射']],
    [/工程测量|工程监测|无人机|点云|放样|沉降/i, ['无人机倾斜摄影三维实景建模', '结构健康物联网实时预警', '三维激光点云偏差自动比对', 'GNSS高精度动态定位校准']],
    [/施工|建筑结构|装配式|建筑工程|智能建造/i, ['绿色低碳装配式施工碳核算', '危大工程AI视觉安全巡检', '预制构件全生命周期质量追溯', '智能施工进度4D动态推演']],
    [/施工机器人|智能装备|智慧工地|机械臂/i, ['建筑施工机器人多机协同调度', '工地边缘计算网关状态诊断', '5G专网低时延设备远程管控', '多源传感融合自适应控制']],
    [/工程造价|工程经济|清单计价|工程计价|项目管理/i, ['工程全过程数字造价动态预警', '基于BIM工程量自动算量复核', '智能建造项目绿色成本核算', '项目履约风险数据驱动评估']],
    [/计算|软件|网络|数据|程序|算法|人工智能/i, ['领域大模型检索增强应用', '云原生微服务可观测性治理', '工程数据血缘追踪与质量校验', '自动化测试与持续集成流水线']],
  ]
  function domainInfoForCourse(course, ci, atlas) {
    if (atlas?.domains?.length) {
      const di = atlas.courseDomain?.[ci]
      const domain = di !== undefined ? atlas.domains[di] : null
      if (domain && !domain.deleted) return { key: domain.key, name: domain.name }
      const firstActive = atlas.domains.find(d => !d.deleted && d.courses?.includes(ci))
      if (firstActive) return { key: firstActive.key, name: firstActive.name }
    }
    const fallback = title(course?.domain) || '专业核心知识领域'
    return { key: title(course?.domain) || '', name: fallback }
  }
  function domainInfoForPath(path, course, ci, atlas) {
    if (atlas?.domains?.length && Array.isArray(path)) {
      const di = atlas.paths?.get(path.join('/'))
      const domain = di !== undefined ? atlas.domains[di] : null
      if (domain && !domain.deleted) return { key: domain.key, name: domain.name }
    }
    return domainInfoForCourse(course, ci, atlas)
  }
  function courseTargetLocation(course, requirements) {
    const topics = Array.isArray(course.topics) ? course.topics : []
    if (!topics.length) {
      return { unitIndex: null, unitName: '前沿拓展与工程应用', sectionIndex: null, sectionName: '', nested: false }
    }
    let bestUnit = 0
    let bestScore = -1
    topics.forEach((unit, ui) => {
      const text = [unit.name, ...(unit.points || []), ...(unit.sections || []).flatMap(s => [s.name, ...(s.points || [])])].join(' ')
      const score = focusScore({ name: unit.name, points: [text] }, requirements)
      if (score > bestScore) { bestScore = score; bestUnit = ui }
    })
    const unit = topics[bestUnit]
    if (Array.isArray(unit.sections) && unit.sections.length) {
      let bestSection = 0
      let secScore = -1
      unit.sections.forEach((section, si) => {
        const score = focusScore({ name: section.name, points: section.points || [] }, requirements)
        if (score > secScore) { secScore = score; bestSection = si }
      })
      return {
        unitIndex: bestUnit,
        unitName: unit.name,
        sectionIndex: bestSection,
        sectionName: unit.sections[bestSection].name,
        nested: true,
      }
    }
    return { unitIndex: bestUnit, unitName: unit.name, sectionIndex: null, sectionName: '', nested: false }
  }
  async function generateIncremental(currentGraph, raw = {}, { signal, onProgress, delayMs = 0 } = {}) {
    checkAbort(signal)
    if (!currentGraph || !Array.isArray(currentGraph.courses) || !currentGraph.courses.length) {
      throw new Error('当前图谱暂无有效数据，请使用全新创建模式。')
    }
    const scope = raw.scope === 'adjust' ? 'adjust' : 'append'
    const requirements = title(raw.requirements)
    const userFiles = (Array.isArray(raw.userFiles) ? raw.userFiles : [])
      .filter(f => title(f?.name) && title(f?.text))
      .map(f => ({ name: f.name.trim(), text: f.text.trim() }))
    const atlas = raw.atlas || null
    const stepWait = async (completed, total, message) => {
      checkAbort(signal)
      onProgress?.({ completed, total, message })
      if (delayMs > 0) {
        await new Promise((resolve, reject) => {
          const timer = setTimeout(resolve, delayMs)
          signal?.addEventListener('abort', () => { clearTimeout(timer); reject(new DOMException('已取消生成。', 'AbortError')) }, { once: true })
        })
      } else {
        await new Promise(resolve => setTimeout(resolve, 0))
      }
      checkAbort(signal)
    }

    await stepWait(0, 4, '正在解析当前图谱结构与参考资料…')

    const courses = currentGraph.courses
    const existingKeysByCourse = courses.map(() => new Set())
    const allExistingPoints = []
    visitLeaves(courses, (course, point, path, owner) => {
      const ci = path[0]
      existingKeysByCourse[ci].add(textKey(point))
      const unit = course.topics[path[1]]
      const section = path[2] === null ? null : unit?.sections?.[path[2]]
      allExistingPoints.push({
        courseIndex: ci,
        courseName: course.name,
        isCore: course.isCore === true,
        unitIndex: path[1],
        unitName: unit?.name || '',
        sectionIndex: path[2],
        sectionName: section?.name || '',
        pointIndex: path[3],
        pointName: point,
        path,
        ownerCount: owner?.points?.length || 0,
        domain: domainInfoForPath(path, course, ci, atlas),
      })
    })

    // Rank courses by relevance to user requirements & uploaded files, prioritizing core courses.
    const queryBasis = [requirements, ...userFiles.map(f => f.name.replace(/\.[^.]+$/, ''))].filter(Boolean).join(' ')
    const rankedCourses = courses.map((course, ci) => {
      const domain = domainInfoForCourse(course, ci, atlas)
      const topicText = (course.topics || []).map(t => t.name).join(' ')
      const relScore = focusScore({ name: course.name, points: [domain.name, topicText] }, queryBasis)
      return { course, ci, domain, score: relScore * 3 + (course.isCore ? 2 : 0) }
    }).sort((a, b) => b.score - a.score || a.ci - b.ci)

    await stepWait(1, 4, '正在识别知识缺口与增补方向…')

    const addPoints = []
    const plannedKeysByCourse = existingKeysByCourse.map(set => new Set(set))
    const globalPlannedAddKeys = new Set()
    const tryAddPoint = ({ ci, pointName, unitIndex, unitName, sectionIndex, sectionName, description, sourceLabel, fileName }) => {
      const cleanName = title(pointName)
      if (!cleanName || cleanName.length < 2) return false
      const key = textKey(cleanName)
      if (!key || plannedKeysByCourse[ci].has(key) || globalPlannedAddKeys.has(key)) return false
      plannedKeysByCourse[ci].add(key)
      globalPlannedAddKeys.add(key)
      const course = courses[ci]
      const domain = domainInfoForCourse(course, ci, atlas)
      const loc = unitName ? { unitIndex, unitName, sectionIndex, sectionName } : courseTargetLocation(course, requirements)
      addPoints.push({
        id: 'add-point-' + (addPoints.length + 1),
        type: 'add-point',
        courseIndex: ci,
        courseName: course.name,
        domainKey: domain.key,
        domainName: domain.name,
        unitIndex: loc.unitIndex,
        unitName: loc.unitName,
        sectionIndex: loc.sectionIndex,
        sectionName: loc.sectionName,
        pointName: cleanName,
        description: description || '结合当前专业图谱结构进行前沿能力补全',
        sourceLabel: sourceLabel || 'AI 增量增补',
        ...(fileName ? { fileName } : {}),
      })
      return true
    }

    // 1) Extract directly from newly uploaded files when matched, preserving exact per-file provenance.
    if (userFiles.length) {
      const indexed = indexFiles(userFiles, courses)
      const perFileQuota = userFiles.length > 1 ? Math.max(1, Math.ceil(4 / userFiles.length)) : 4
      const countByFile = new Map()
      for (const file of indexed) {
        if (addPoints.length >= 4) break
        for (const { course, ci } of rankedCourses) {
          if (addPoints.length >= 4 || (countByFile.get(file.name) || 0) >= perFileQuota) break
          const lines = sectionFor(file, course)
          if (lines === null) continue
          const topics = extractTopics(lines, file.name)
          for (const topic of topics) {
            for (const pt of topic.points || []) {
              if (addPoints.length >= 4 || (countByFile.get(file.name) || 0) >= perFileQuota) break
              const loc = courseTargetLocation(course, topic.name)
              const added = tryAddPoint({
                ci,
                pointName: pt,
                unitIndex: loc.unitIndex,
                unitName: loc.unitName,
                sectionIndex: loc.sectionIndex,
                sectionName: loc.sectionName,
                description: `从增量参考资料《${file.name}》解析并补全至「${course.name}」`,
                sourceLabel: file.name,
                fileName: file.name,
              })
              if (added) countByFile.set(file.name, (countByFile.get(file.name) || 0) + 1)
            }
          }
        }
      }
      // Also support unlabelled uploaded files by extracting key concepts per file.
      if (addPoints.length < 4) {
        let rrIndex = 0
        for (const file of userFiles) {
          if (addPoints.length >= 4) break
          if ((countByFile.get(file.name) || 0) >= perFileQuota) continue
          const fileConcepts = extractRequirementConcepts(file.name.replace(/\.[^.]+$/, '') + '，' + file.text.slice(0, 600), courses)
          for (const concept of fileConcepts) {
            if (addPoints.length >= 4 || (countByFile.get(file.name) || 0) >= perFileQuota) break
            const target = rankedCourses.find(({ course, domain }) =>
              focusScore({ name: course.name, points: [domain.name] }, concept) > 0
            ) || rankedCourses[rrIndex++ % rankedCourses.length]
            const added = tryAddPoint({
              ci: target.ci,
              pointName: concept,
              description: `结合上传资料《${file.name}》提炼增量知识点`,
              sourceLabel: file.name,
              fileName: file.name,
            })
            if (added) countByFile.set(file.name, (countByFile.get(file.name) || 0) + 1)
          }
        }
      }
    }

    // 2) Extract concepts directly from user's modification requirements (filtering out existing course names).
    const reqConcepts = extractRequirementConcepts(requirements, courses)
    for (let i = 0; i < reqConcepts.length && addPoints.length < 4; i++) {
      const concept = reqConcepts[i]
      const matched = rankedCourses.find(({ course, domain }) =>
        focusScore({ name: course.name, points: [domain.name] }, concept) > 0
      ) || rankedCourses[i % rankedCourses.length]
      tryAddPoint({
        ci: matched.ci,
        pointName: concept,
        description: `响应修改要求「${requirements.slice(0, 36)}${requirements.length > 36 ? '…' : ''}」定向增补`,
        sourceLabel: '修改要求定向增补',
      })
    }

    // 3) Fill up to 3-4 domain-relevant frontier points across distinct courses.
    const targetAddCount = Math.min(4, Math.max(3, Math.min(courses.length, 4)))
    for (let i = 0; i < rankedCourses.length * 2 && addPoints.length < targetAddCount; i++) {
      const { course, ci, domain } = rankedCourses[i % rankedCourses.length]
      const signature = [currentGraph.major, domain.name, course.name, ...(course.topics || []).map(t => t.name)].join(' ')
      const bankMatch = incrementalFrontierBank.find(([pattern]) => pattern.test(signature))
      const candidates = bankMatch ? bankMatch[1] : [
        `${stripParenNote(course.name)}智能分析与决策`,
        `${stripParenNote(domain.name)}行业新规范实践`,
        `${stripParenNote(course.name)}数字化综合实训`,
      ]
      for (const candidate of candidates) {
        if (addPoints.length >= targetAddCount) break
        const matchedFile = pickRelevantFile(userFiles, course, domain, candidate, i)
        const added = tryAddPoint({
          ci,
          pointName: candidate,
          description: requirements
            ? `结合修改要求与「${domain.name}」知识脉络补充前沿知识点`
            : matchedFile
              ? `参考《${matchedFile.name}》与「${domain.name}」体系补充前沿知识点`
              : `基于「${domain.name}」现有课程结构补充前沿拓展知识点`,
          sourceLabel: matchedFile?.name || 'AI 增量增补',
          ...(matchedFile?.name ? { fileName: matchedFile.name } : {}),
        })
        if (added) break
      }
    }

    await stepWait(2, 4, '正在校验修改范围约束与节点映射…')

    // 4) Node optimization / merge items — STRICTLY ONLY when scope === 'adjust'!
    const optimizeNodes = []
    const mergeRemovedKeys = new Set()
    if (scope === 'adjust') {
      const usedOptCourses = new Set()
      const usedOptPaths = new Set()
      const suffixTag = reqConcepts[0] && reqConcepts[0].length <= 8 ? `${reqConcepts[0]}协同应用` : '工程规范与智能应用'

      // 4a) Propose 1-2 rename/refinement optimizations on real existing points.
      const renameCandidates = [...allExistingPoints].sort((a, b) => {
        const sa = focusScore({ name: a.pointName, points: [a.courseName, a.unitName] }, queryBasis)
        const sb = focusScore({ name: b.pointName, points: [b.courseName, b.unitName] }, queryBasis)
        return sb - sa || (a.pointName.length - b.pointName.length)
      })
      for (const item of renameCandidates) {
        if (optimizeNodes.length >= 2) break
        const pathKey = item.path.join('/')
        if (usedOptPaths.has(pathKey) || usedOptCourses.has(item.courseIndex)) continue
        if (item.pointName.length > 18 || /规范与智能应用|协同应用|综合实务/.test(item.pointName)) continue
        const afterName = `${item.pointName}（${optimizeNodes.length === 0 ? suffixTag : '标准流程与质量控制'}）`
        if (plannedKeysByCourse[item.courseIndex].has(textKey(afterName))) continue
        plannedKeysByCourse[item.courseIndex].add(textKey(afterName))
        usedOptPaths.add(pathKey)
        usedOptCourses.add(item.courseIndex)
        optimizeNodes.push({
          id: 'opt-node-' + (optimizeNodes.length + 1),
          type: 'optimize-node',
          kind: 'rename',
          courseIndex: item.courseIndex,
          courseName: item.courseName,
          domainName: item.domain.name,
          unitName: item.unitName,
          sectionName: item.sectionName,
          path: item.path,
          beforeName: item.pointName,
          afterName,
          reason: requirements
            ? `依据修改要求细化既有知识点表述，明确工程应用场景与评价指向`
            : `优化既有知识点命名规范，强化与行业标准及实践任务的对应关系`,
        })
      }

      // 4b) Propose 1 merge optimization when a section/unit has >= 3 points not touched by rename.
      for (const { course, ci } of rankedCourses) {
        if (optimizeNodes.some(o => o.kind === 'merge')) break
        for (const [ui, unit] of (course.topics || []).entries()) {
          const containers = Array.isArray(unit.sections) && unit.sections.length
            ? unit.sections.map((sec, si) => ({ owner: sec, si, sectionName: sec.name }))
            : [{ owner: unit, si: null, sectionName: '' }]
          let foundMerge = false
          for (const { owner, si, sectionName } of containers) {
            if (!Array.isArray(owner.points) || owner.points.length < 3) continue
            const piA = owner.points.length - 2
            const piB = owner.points.length - 1
            const pathA = [ci, ui, si, piA]
            const pathB = [ci, ui, si, piB]
            if (usedOptPaths.has(pathA.join('/')) || usedOptPaths.has(pathB.join('/'))) continue
            const nameA = owner.points[piA]
            const nameB = owner.points[piB]
            const mergedName = buildMergedPointName(nameA, nameB)
            if (plannedKeysByCourse[ci].has(textKey(mergedName))) continue
            plannedKeysByCourse[ci].add(textKey(mergedName))
            usedOptPaths.add(pathA.join('/'))
            usedOptPaths.add(pathB.join('/'))
            mergeRemovedKeys.add(pathB.join('/'))
            const domain = domainInfoForPath(pathA, course, ci, atlas)
            optimizeNodes.push({
              id: 'opt-node-' + (optimizeNodes.length + 1),
              type: 'optimize-node',
              kind: 'merge',
              courseIndex: ci,
              courseName: course.name,
              domainName: domain.name,
              unitName: unit.name,
              sectionName,
              targetPath: pathA,
              sourcePath: pathB,
              beforeNames: [nameA, nameB],
              afterName: mergedName,
              reason: `归并同一主题下粒度相近的 2 个知识点，精简层级并自动迁移既有跨课程关联`,
            })
            foundMerge = true
            break
          }
          if (foundMerge) break
        }
      }
    }

    await stepWait(3, 4, '正在生成跨课程关联与变更预览方案…')

    // 5) Generate cross-course relations (only when >= 2 courses exist).
    const addRelations = []
    if (courses.length >= 2) {
      const existingPairKeys = new Set()
      for (const edge of Array.isArray(currentGraph.relations) ? currentGraph.relations : []) {
        if (Array.isArray(edge?.from) && Array.isArray(edge?.to)) {
          existingPairKeys.add(JSON.stringify([edge.from, edge.to]))
          existingPairKeys.add(JSON.stringify([edge.to, edge.from]))
        }
      }
      const usedCoursePairs = new Set()

      // 5a) Connect first newly added point with an existing point in a different core course.
      if (addPoints.length) {
        const firstAdd = addPoints[0]
        const peer = allExistingPoints.find(pt =>
          pt.courseIndex !== firstAdd.courseIndex &&
          !mergeRemovedKeys.has(pt.path.join('/')) &&
          (pt.isCore || courses.length === 2)
        ) || allExistingPoints.find(pt =>
          pt.courseIndex !== firstAdd.courseIndex && !mergeRemovedKeys.has(pt.path.join('/'))
        )
        if (peer) {
          usedCoursePairs.add(coursePair(firstAdd.courseIndex, peer.courseIndex))
          addRelations.push({
            id: 'add-rel-' + (addRelations.length + 1),
            type: 'add-relation',
            fromAddId: firstAdd.id,
            fromCourseIndex: firstAdd.courseIndex,
            fromCourseName: firstAdd.courseName,
            fromPointName: firstAdd.pointName,
            toPath: peer.path,
            toCourseIndex: peer.courseIndex,
            toCourseName: peer.courseName,
            toPointName: peer.pointName,
            label: '前沿拓展关联',
            reason: `将新增知识点「${firstAdd.pointName}」与《${peer.courseName}》中的「${peer.pointName}」建立跨课程知识联动。`,
          })
        }
      }

      // 5b) Add 1-2 standalone cross-course relations between existing unlinked points.
      const eligibleByCourse = new Map()
      for (const pt of allExistingPoints) {
        if (mergeRemovedKeys.has(pt.path.join('/'))) continue
        if (!eligibleByCourse.has(pt.courseIndex)) eligibleByCourse.set(pt.courseIndex, [])
        eligibleByCourse.get(pt.courseIndex).push(pt)
      }
      const courseOrder = rankedCourses.map(r => r.ci).filter(ci => eligibleByCourse.has(ci))
      for (let i = 0; i < courseOrder.length && addRelations.length < 3; i++) {
        for (let j = i + 1; j < courseOrder.length && addRelations.length < 3; j++) {
          const ciA = courseOrder[i], ciB = courseOrder[j]
          const pair = coursePair(ciA, ciB)
          if (usedCoursePairs.has(pair)) continue
          const listA = eligibleByCourse.get(ciA)
          const listB = eligibleByCourse.get(ciB)
          let picked = null
          for (const a of listA.slice(0, 6)) {
            for (const b of listB.slice(0, 6)) {
              if (!existingPairKeys.has(JSON.stringify([a.path, b.path]))) {
                picked = [a, b]
                break
              }
            }
            if (picked) break
          }
          if (!picked) continue
          const [fromPt, toPt] = picked
          usedCoursePairs.add(pair)
          existingPairKeys.add(JSON.stringify([fromPt.path, toPt.path]))
          addRelations.push({
            id: 'add-rel-' + (addRelations.length + 1),
            type: 'add-relation',
            fromPath: fromPt.path,
            fromCourseIndex: fromPt.courseIndex,
            fromCourseName: fromPt.courseName,
            fromPointName: fromPt.pointName,
            toPath: toPt.path,
            toCourseIndex: toPt.courseIndex,
            toCourseName: toPt.courseName,
            toPointName: toPt.pointName,
            label: addRelations.length % 2 === 1 ? '跨课程知识支撑' : '工程实践衔接',
            reason: `补全《${fromPt.courseName}》「${fromPt.pointName}」与《${toPt.courseName}》「${toPt.pointName}」之间的跨课程应用衔接。`,
          })
        }
      }
    }

    const items = [...addPoints, ...optimizeNodes, ...addRelations]
    return {
      major: currentGraph.major,
      scope,
      requirements,
      fileNames: userFiles.map(f => f.name),
      items,
      counts: {
        addPoint: addPoints.length,
        optimizeNode: optimizeNodes.length,
        addRelation: addRelations.length,
      },
    }
  }
  function applyIncrementalDiff(currentGraph, diff, selectedIds) {
    if (!currentGraph || !Array.isArray(currentGraph.courses)) throw new Error('当前图谱不可用，无法应用增量修改。')
    if (!diff || !Array.isArray(diff.items)) throw new Error('增量变更方案无效，请重新生成。')
    const chosen = new Set(Array.isArray(selectedIds) ? selectedIds : diff.items.map(i => i.id))
    const selectedItems = diff.items.filter(item => chosen.has(item.id))
    if (!selectedItems.length) throw new Error('请至少勾选一项变更后再应用。')

    const graph = JSON.parse(JSON.stringify(currentGraph))
    if (!Array.isArray(graph.relations)) graph.relations = []
    const allowOptimize = diff.scope === 'adjust'

    // Phase 1: In-place renames (no index shifts).
    let optimizedNodes = 0
    if (allowOptimize) {
      for (const item of selectedItems) {
        if (item.type !== 'optimize-node' || item.kind !== 'rename') continue
        const found = pointAt(graph, item.path)
        if (!found) continue
        const pi = item.path[3]
        found.owner.points[pi] = item.afterName
        found.owner.editedPoints = unique([...(found.owner.editedPoints || []), pi])
        if (!found.owner.pointNotes || typeof found.owner.pointNotes !== 'object') found.owner.pointNotes = {}
        found.owner.pointNotes[pi] = {
          ...(found.owner.pointNotes[pi] || {}),
          description: found.owner.pointNotes[pi]?.description || item.reason,
        }
        optimizedNodes++
      }
    }

    // Phase 2: Merges (apply target updates, then remove merged source points in reverse index order).
    let mergedNodes = 0
    const removedPaths = []
    if (allowOptimize) {
      const merges = selectedItems.filter(item => item.type === 'optimize-node' && item.kind === 'merge')
      const pendingRemovals = []
      for (const item of merges) {
        const target = pointAt(graph, item.targetPath)
        const source = pointAt(graph, item.sourcePath)
        if (!target || !source) continue
        const tpi = item.targetPath[3]
        const spi = item.sourcePath[3]
        target.owner.points[tpi] = item.afterName
        target.owner.editedPoints = unique([...(target.owner.editedPoints || []), tpi])
        if (source.owner.pointDomains?.[spi]) {
          addPointDomains(target.owner, tpi, source.owner.pointDomains[spi])
        }
        if (source.owner.manualPointDomains && Object.hasOwn(source.owner.manualPointDomains, spi)) {
          const srcManual = Array.isArray(source.owner.manualPointDomains[spi])
            ? source.owner.manualPointDomains[spi].map(title).filter(Boolean)
            : []
          if (srcManual.length) {
            if (!target.owner.manualPointDomains || typeof target.owner.manualPointDomains !== 'object' || Array.isArray(target.owner.manualPointDomains)) {
              target.owner.manualPointDomains = {}
            }
            const baseDomains = Array.isArray(target.owner.manualPointDomains[tpi])
              ? target.owner.manualPointDomains[tpi].map(title).filter(Boolean)
              : (Array.isArray(target.owner.pointDomains?.[tpi]) ? target.owner.pointDomains[tpi].map(title).filter(Boolean) : [])
            target.owner.manualPointDomains[tpi] = unique([...baseDomains, ...srcManual])
          }
        }
        if (!target.owner.pointNotes || typeof target.owner.pointNotes !== 'object') target.owner.pointNotes = {}
        target.owner.pointNotes[tpi] = {
          ...(target.owner.pointNotes[tpi] || {}),
          description: item.reason,
        }
        pendingRemovals.push({ sourcePath: item.sourcePath, targetPath: item.targetPath })
        mergedNodes++
      }
      pendingRemovals.sort((a, b) =>
        b.sourcePath[0] - a.sourcePath[0] ||
        b.sourcePath[1] - a.sourcePath[1] ||
        (b.sourcePath[2] ?? -1) - (a.sourcePath[2] ?? -1) ||
        b.sourcePath[3] - a.sourcePath[3]
      )
      for (const { sourcePath, targetPath } of pendingRemovals) {
        if (removePointFromGraph(graph, sourcePath, targetPath)) removedPaths.push(sourcePath)
      }
    }

    const resolveExistingPath = originalPath => {
      if (!Array.isArray(originalPath)) return null
      let current = originalPath.slice()
      for (const removed of removedPaths) {
        current = shiftRemovedPath(current, removed)
        if (!current) return null
      }
      return pointAt(graph, current) ? current : null
    }

    // Phase 3: Append new knowledge points (appending at tail never shifts existing indices).
    const addedPathById = new Map()
    let addedPoints = 0
    for (const item of selectedItems) {
      if (item.type !== 'add-point') continue
      const course = graph.courses[item.courseIndex]
      if (!course) continue
      if (!Array.isArray(course.topics)) course.topics = []
      const hasNestedUnits = course.topics.some(u => Array.isArray(u.sections))
      let ui = Number.isInteger(item.unitIndex) && course.topics[item.unitIndex] ? item.unitIndex
        : course.topics.findIndex(u => u.name === item.unitName)
      if (ui < 0) {
        const newUnit = hasNestedUnits
          ? { name: item.unitName || '前沿拓展单元', source: item.sourceLabel || 'AI 增量增补', sections: [] }
          : { name: item.unitName || '前沿拓展单元', source: item.sourceLabel || 'AI 增量增补', points: [] }
        course.topics.push(newUnit)
        ui = course.topics.length - 1
      }
      const unit = course.topics[ui]
      if (Array.isArray(unit.sections)) {
        let si = Number.isInteger(item.sectionIndex) && unit.sections[item.sectionIndex] ? item.sectionIndex
          : unit.sections.findIndex(s => s.name === item.sectionName)
        if (si < 0) {
          unit.sections.push({
            name: item.sectionName || '增量拓展主题',
            source: item.sourceLabel || 'AI 增量增补',
            points: [],
          })
          si = unit.sections.length - 1
        }
        const section = unit.sections[si]
        const existingIdx = section.points.findIndex(p => textKey(p) === textKey(item.pointName))
        if (existingIdx >= 0) {
          addedPathById.set(item.id, [item.courseIndex, ui, si, existingIdx])
          continue
        }
        if (Array.isArray(section.pointSources)) {
          while (section.pointSources.length < section.points.length) {
            section.pointSources.push({ source: section.source || course.source || 'AI 增量增补' })
          }
          section.pointSources.push({
            source: item.sourceLabel || 'AI 增量增补',
            ...(item.fileName ? { fileName: item.fileName } : {}),
          })
        }
        const pi = section.points.push(item.pointName) - 1
        if (title(item.domainKey)) addPointDomains(section, pi, [item.domainKey])
        if (!section.pointNotes || typeof section.pointNotes !== 'object') section.pointNotes = {}
        section.pointNotes[pi] = { description: item.description || '', added: true }
        addedPathById.set(item.id, [item.courseIndex, ui, si, pi])
        addedPoints++
      } else {
        if (!Array.isArray(unit.points)) unit.points = []
        const existingIdx = unit.points.findIndex(p => textKey(p) === textKey(item.pointName))
        if (existingIdx >= 0) {
          addedPathById.set(item.id, [item.courseIndex, ui, null, existingIdx])
          continue
        }
        const pi = unit.points.push(item.pointName) - 1
        if (title(item.domainKey)) addPointDomains(unit, pi, [item.domainKey])
        if (!unit.pointNotes || typeof unit.pointNotes !== 'object') unit.pointNotes = {}
        unit.pointNotes[pi] = { description: item.description || '', added: true }
        addedPathById.set(item.id, [item.courseIndex, ui, null, pi])
        addedPoints++
      }
    }

    // Phase 4: Append cross-course relations.
    const existingRelKeys = new Set(graph.relations.map(e => JSON.stringify([e.from, e.to])))
    let addedRelations = 0
    for (const item of selectedItems) {
      if (item.type !== 'add-relation') continue
      const from = item.fromAddId ? addedPathById.get(item.fromAddId) : resolveExistingPath(item.fromPath)
      const to = item.toAddId ? addedPathById.get(item.toAddId) : resolveExistingPath(item.toPath)
      if (!from || !to || from[0] === to[0]) continue
      if (!pointAt(graph, from) || !pointAt(graph, to)) continue
      const key = JSON.stringify([from, to])
      const reverseKey = JSON.stringify([to, from])
      if (existingRelKeys.has(key) || existingRelKeys.has(reverseKey)) continue
      existingRelKeys.add(key)
      graph.relations.push({
        from,
        to,
        label: item.label || '跨课程关联',
        reason: item.reason || '基于增量优化建立跨课程知识关联。',
      })
      addedRelations++
    }

    const existingSources = Array.isArray(graph.sources) ? graph.sources : []
    const sourceNames = new Set(existingSources.map(s => s?.name).filter(Boolean))
    const extraSources = []
    const appliedFiles = unique(selectedItems.map(item => title(item.fileName)).filter(Boolean))
    const filesToRecord = appliedFiles.length ? appliedFiles : (diff.fileNames || [])
    for (const fileName of filesToRecord) {
      if (title(fileName) && !sourceNames.has(fileName)) {
        sourceNames.add(fileName)
        extraSources.push({ kind: 'material', name: fileName })
      }
    }
    if (title(diff.requirements) && !sourceNames.has('增量修改要求')) {
      extraSources.push({ kind: 'requirements', name: '增量修改要求' })
    }
    graph.sources = [...existingSources, ...extraSources]
    if (title(diff.requirements)) graph.requirements = title(diff.requirements)
    const parts = [
      addedPoints && `新增 ${addedPoints} 个知识点`,
      (optimizedNodes + mergedNodes) && `优化 ${optimizedNodes + mergedNodes} 个节点`,
      addedRelations && `补全 ${addedRelations} 条跨课程关联`,
    ].filter(Boolean)
    graph.modeLabel = 'AI 增量优化'
    graph.notice = parts.length
      ? `已基于当前图谱增量应用：${parts.join('、')}，未涉及的既有结构完整保留。`
      : graph.notice || '当前图谱未发生变更。'

    return {
      graph,
      summary: {
        addedPoints,
        optimizedNodes,
        mergedNodes,
        addedRelations,
        totalApplied: addedPoints + optimizedNodes + mergedNodes + addedRelations,
      },
    }
  }
  root.KnowledgeDomainModel = {generate,generateIncremental,applyIncrementalDiff,fromCurriculum,previousRevision,upgradeCurriculum,validateInput,indexFiles,sectionFor,hasCurriculum,mergeArchivedCourse,batchSize,maxMaterialChars}
})(globalThis)
