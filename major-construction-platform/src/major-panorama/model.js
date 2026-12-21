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
        connect('requirement:'+requirement,courseId)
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
              unitName:unit.name,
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

  root.MajorPanoramaModel = {build}
})(globalThis)
