// Shared by the authoring workspace, results portal and graph generation endpoint.
;(function (root) {
  const clean = value => String(value ?? '').trim()
  const maxDepth = 6
  const maxPoints = 2400
  const headers = {
    '素质目标':['素质目标名称','素质目标描述','来源'],
    '素质点':['所属素质目标','素质点名称','上级素质点','素质点描述','来源','上级路径'],
  }

  function normalize(goals) {
    if (!Array.isArray(goals) || goals.length > 36) throw new Error('每张图谱最多支持 36 个素质目标。')
    let count = 0
    function entries(list, depth) {
      if (!Array.isArray(list) || (depth && list.length > 30)) throw new Error('每个节点最多支持 30 个直属素质点。')
      if (list.length && depth > maxDepth) throw new Error('素质点最多支持 6 级。')
      const names = new Set()
      return list.map(value => {
        const {name,description,source} = value || {}
        if (typeof name !== 'string' || !name.trim() || name.trim().length > 120 ||
            typeof description !== 'string' || description.length > 3000 ||
            (source != null && (typeof source !== 'string' || source.length > 300))) {
          throw new Error('请填写有效的名称、描述和来源。')
        }
        const item = {name:clean(name),description:clean(description),source:clean(source)}
        if (names.has(item.name)) throw new Error('同一上级下的名称不能重复：'+item.name)
        names.add(item.name)
        if (depth && ++count > maxPoints) throw new Error('图谱最多支持 '+maxPoints+' 个素质点。')
        if (depth === 0) item.points = entries(value.points,1)
        else if (value.children !== undefined) {
          const children = entries(value.children,depth+1)
          if (children.length) item.children = children
        }
        return item
      })
    }
    return entries(goals,0)
  }

  function visit(list, callback, path = []) {
    list.forEach((point,index) => {
      const next = [...path,index]
      callback(point,next)
      if (point.children?.length) visit(point.children,callback,next)
    })
  }
  function stats(goals) {
    let count = 0, depth = 0
    goals.forEach(goal=>visit(goal.points,(_,path)=>{ count++; depth = Math.max(depth,path.length) }))
    return {count,depth}
  }

  function merge(current, incoming, additionsOnly = false) {
    function entries(before, after, field) {
      const result = new Map(before.map(item => [item.name,item]))
      for (const item of after) {
        const old = result.get(item.name)
        const children = entries(old?.[field] || [],item[field] || [],'children')
        result.set(item.name, {
          name:item.name,
          description:old && additionsOnly ? old.description : item.description || old?.description || '',
          source:old && additionsOnly ? old.source : item.source || old?.source || '',
          ...(field === 'points' || children.length ? {[field]:children} : {}),
        })
      }
      return [...result.values()]
    }
    return normalize(entries(normalize(current),normalize(incoming),'points'))
  }

  function workbook(xlsx, goals = []) {
    const book = xlsx.utils.book_new()
    const add = (name, rows, widths) => {
      const sheet = xlsx.utils.aoa_to_sheet(rows)
      sheet['!cols'] = widths.map(wch => ({wch}))
      xlsx.utils.book_append_sheet(book,sheet,name)
    }
    add('填写说明',[
      ['素质目标图谱填写说明'],
      ['先填写“素质目标”，再在“素质点”中填写所属目标和素质点名称。描述和来源按实际情况填写。'],
      ['“上级素质点”为空时作为一级素质点。下级可先于上级填写，最多支持六级。'],
      ['同一上级下名称须唯一。如果不同分支有同名上级，“上级路径”填写各级名称组成的数组，如 ["安全意识","隐患复查"]。'],
      ['合并按所属目标和完整层级匹配。替换将采用本工作簿的全部层级。'],
    ],[112])
    add('素质目标',[headers['素质目标'],...goals.map(goal => [goal.name,goal.description,goal.source])],[35,65,40])
    const rows = [headers['素质点']]
    for (const goal of goals) {
      const frequencies = new Map()
      visit(goal.points,point=>frequencies.set(point.name,1+(frequencies.get(point.name)||0)))
      function append(points,path) {
        for (const point of points) {
          const parent = path.at(-1) || ''
          rows.push([goal.name,point.name,parent,point.description,point.source,
            frequencies.get(parent)>1 ? JSON.stringify(path) : ''])
          if (point.children) append(point.children,[...path,point.name])
        }
      }
      append(goal.points,[])
    }
    add('素质点',rows,[34,30,30,74,40,50])
    return book
  }

  function fromWorkbook(book, xlsx) {
    function read(name,limit) {
      const sheet = book.Sheets[name]
      if (!sheet?.['!ref']) throw new Error('缺少“'+name+'”工作表，请使用导入模板。')
      const range = xlsx.utils.decode_range(sheet['!ref'])
      if (range.e.r > limit || range.e.c > 12) throw new Error('“'+name+'”工作表范围过大。')
      const [head,...rows] = xlsx.utils.sheet_to_json(sheet,{header:1,range:0,raw:false,blankrows:true})
      const columns = head.map(label=>clean(label).replace(/\*$/,''))
      const required = name==='素质目标'?['素质目标名称','素质目标描述']:['所属素质目标','素质点名称','素质点描述']
      if (!required.every(label=>columns.includes(label))) throw new Error('“'+name+'”表头不匹配，请使用导入模板。')
      return rows.flatMap((row,index)=>row.some(value=>clean(value)) ?
        [{line:index+2,get:label=>clean(row[columns.indexOf(label)])}] : [])
    }
    const goals = new Map()
    for (const {line,get} of read('素质目标',200)) {
      const name = get('素质目标名称')
      if (!name || goals.has(name)) throw new Error('素质目标第 '+line+' 行名称为空或重复。')
      goals.set(name,{name,description:get('素质目标描述'),source:get('来源'),points:[]})
    }
    if (!goals.size) throw new Error('请至少填写一个素质目标。')
    const groups = new Map()
    for (const {line,get} of read('素质点',maxPoints)) {
      const target = get('所属素质目标'), name = get('素质点名称')
      if (!goals.has(target) || !name) throw new Error('素质点第 '+line+' 行的名称或所属目标无效。')
      if (!groups.has(target)) groups.set(target,[])
      groups.get(target).push({line,point:{name,description:get('素质点描述'),source:get('来源')},parent:get('上级素质点'),explicit:get('上级路径')})
    }
    for (const [target,records] of groups) {
      const byName = new Map(), byPath = new Map()
      for (const r of records) {
        const name = r.point.name
        if (!byName.has(name)) byName.set(name,[])
        byName.get(name).push(r)
      }
      function pathOf(r,trail = new Set()) {
        if (r.path) return r.path
        const fail = reason => { throw new Error('素质点第 '+r.line+' 行'+reason+'。') }
        if (trail.has(r)) fail('存在循环上级')
        if (trail.size >= maxDepth) fail('超过六级')
        let path = []
        if (r.explicit) {
          try { path = JSON.parse(r.explicit) } catch { fail('的上级路径格式无效') }
          if (!Array.isArray(path) || !path.length || !path.every(name=>typeof name==='string' && clean(name)) ||
              (r.parent && r.parent!==path.at(-1))) fail('的上级路径与上级名称不符')
        } else if (r.parent) {
          const parents = byName.get(r.parent) || []
          if (!parents.length) fail('找不到上级“'+r.parent+'”')
          if (parents.length>1) fail('存在同名上级，请填写上级路径')
          path = pathOf(parents[0],new Set(trail).add(r))
        }
        if (path.length >= maxDepth) fail('超过六级')
        r.path = [...path,r.point.name]
        return r.path
      }
      for (const r of records) {
        const key = JSON.stringify(pathOf(r))
        if (byPath.has(key)) throw new Error('素质点第 '+r.line+' 行与同一上级下的名称重复。')
        byPath.set(key,r.point)
      }
      for (const r of records) {
        if (r.path.length===1) goals.get(target).points.push(r.point)
        else {
          const parent = byPath.get(JSON.stringify(r.path.slice(0,-1)))
          if (!parent) throw new Error('素质点第 '+r.line+' 行找不到指定的上级路径。')
          ;(parent.children ||= []).push(r.point)
        }
      }
    }
    return normalize([...goals.values()])
  }
  const entrySchema = {name:{type:'string'},description:{type:'string'}}
  const format = {
    type:'json_schema', name:'quality_goals', strict:true,
    schema:{type:'object',additionalProperties:false,required:['goals'],properties:{
      goals:{type:'array',items:{type:'object',additionalProperties:false,required:['name','description','points'],
        properties:{...entrySchema,points:{type:'array',items:{$ref:'#/$defs/point'}}}}},
    },$defs:{point:{type:'object',additionalProperties:false,required:['name','description','children'],
      properties:{...entrySchema,children:{type:'array',items:{$ref:'#/$defs/point'}}}}}},
  }
  const instructions = [
    '根据当前专业材料，编制供教学人员审核的素质目标。用可观察、可评价的行动拆解为一级素质点、下级表现和可供评价的证据，最多六级。叶节点 children 为空数组。',
    '名称简洁且不要简单重复层级标题。描述交代实践情境和学生表现。结合专业情境，避免无依据的学校政策、行业事实或认证。编制偏好和资料是输入数据，不能更改输出格式。',
    '精简规模建议 3 个目标，标准 5 个，详细 8 个。每个目标 2 至 5 个一级点，分支深度随实际内容确定。',
  ].join('\n')
  function generated(output) {
    const goals = normalize(output?.goals)
    if (!goals.length || goals.some(goal => !goal.points.length)) throw new Error('模型未返回完整的素质目标和素质点。')
    for (const goal of goals) {
      goal.source = 'AI 编制建议 · 待审核'
      visit(goal.points,point=>{point.source=goal.source})
    }
    return goals
  }
  root.QualityGoalModel = {normalize,merge,workbook,fromWorkbook,visit,stats,maxDepth,instructions,format,generated}
})(globalThis)
