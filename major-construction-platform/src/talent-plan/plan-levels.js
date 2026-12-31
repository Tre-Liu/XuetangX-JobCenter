/*
 * 培养方案：版本 → 培养班型 → 课程分类（两级）
 * 框架无关模块：静态 index.html（file://）与 Vue 入口共用。
 * 通过 data-tpl-region 标记的区域原地刷新，弹窗/菜单挂载在 body 下的独立浮层。
 */
(function (global) {
  'use strict'
  if (global.TalentPlanLevels) return

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
  const COLORS = [['blue', '蓝'], ['cyan', '青'], ['purple', '紫'], ['green', '绿'], ['amber', '黄'], ['orange', '橙'], ['gray', '灰']]
  const LEVEL_TYPES = ['普通班', '现代学徒制班', '订单班', '中外合作班', '卓越工程师班', '专升本班']
  const TERMS = ['第1学期', '第2学期', '第3学期', '第4学期', '第5学期', '第6学期', '第7学期', '第8学期']
  const DEFAULT_TUITION = '按学校统一收费标准'
  const UNCAT = 'uncat'
  let uid = 0
  const nextId = (prefix) => `${prefix}-${Date.now().toString(36)}-${++uid}`
  const clone = (value) => JSON.parse(JSON.stringify(value ?? null))
  const num = (value) => {
    const parsed = parseFloat(value)
    return Number.isFinite(parsed) ? parsed : 0
  }
  const fmtCredit = (value) => {
    const rounded = Math.round(value * 10) / 10
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
  }
  const makeLevel = (id, name, type, quota, extra = {}) => ({
    id, name, type, quota, tuition: DEFAULT_TUITION, partner: '', added: [], removed: [], overrides: {}, syncedContent: null, ...extra
  })
  const SYNC_STORAGE_KEY = 'major-construction.plan-levels-sync.v1'

  const state = {
    courses: [],
    coursesReady: false,
    categories: [
      { id: 'pub', name: '公共基础课程', color: 'blue', children: [
        { id: 'pub-politics', name: '思想政治理论课', color: 'purple' },
        { id: 'pub-base', name: '公共基础必修课', color: 'blue' }
      ] },
      { id: 'pro', name: '专业课程', color: 'cyan', children: [
        { id: 'pro-base', name: '专业基础课', color: 'cyan' },
        { id: 'pro-core', name: '专业核心课', color: 'blue' },
        { id: 'pro-ext', name: '专业拓展选修课', color: 'green' }
      ] },
      { id: 'prac', name: '实践教学环节', color: 'orange', children: [
        { id: 'prac-focus', name: '集中实践课', color: 'orange' },
        { id: 'prac-second', name: '第二课堂', color: 'amber' }
      ] },
      { id: UNCAT, name: '未分类', color: 'gray', children: [] }
    ],
    versions: [
      { id: 'v2026', name: '2026版本', grade: '2026级', levels: [
        makeLevel('v2026-general', '普通班', '普通班', 90),
        makeLevel('v2026-apprentice', '现代学徒制班', '现代学徒制班', 40, {
          partner: '校企合作单位',
          removed: ['B261326', 'B261335'],
          overrides: { B260032: { name: '岗位实习（企业导师带教）' } },
          added: [
            { code: 'B261391', name: '企业岗位认知与安全教育', ai: '', team: '建筑工程学院、合作企业', credit: '1', term: '第1学期', goals: '2', catId: 'prac-focus' },
            { code: 'B261392', name: '智能建造岗位轮训', ai: '', team: '建筑工程学院、合作企业', credit: '4', term: '第6学期', goals: '3', catId: 'pro-ext' }
          ]
        })
      ] },
      { id: 'v2025', name: '2025版本', grade: '2025级', levels: [makeLevel('v2025-general', '普通班', '普通班', 85)] },
      { id: 'v2024', name: '2024版本', grade: '2024级', levels: [makeLevel('v2024-general', '普通班', '普通班', 80)] }
    ],
    versionId: 'v2026',
    levelId: 'v2026-general',
    view: 'type',
    expanded: { pub: true, pro: true, prac: true, [UNCAT]: true, 'pub-politics': true },
    query: '',
    catFilter: '',
    termFilter: '',
    versionMenu: false,
    catMenu: null,
    modal: null
  }

  /* ---------------- 数据计算 ---------------- */
  const currentVersion = () => state.versions.find((v) => v.id === state.versionId) || state.versions[0]
  const currentLevel = () => {
    const version = currentVersion()
    return version.levels.find((l) => l.id === state.levelId) || version.levels[0]
  }
  const findLevel = (id) => {
    for (const version of state.versions) {
      const level = version.levels.find((l) => l.id === id)
      if (level) return { version, level }
    }
    return null
  }
  const findCat = (id) => {
    for (const cat of state.categories) {
      if (cat.id === id) return { cat, parent: null }
      const child = (cat.children || []).find((c) => c.id === id)
      if (child) return { cat: child, parent: cat }
    }
    return null
  }
  const leafCats = () => state.categories.flatMap((cat) => (cat.children && cat.children.length)
    ? cat.children.map((child) => ({ id: child.id, name: child.name, parentName: cat.name, color: child.color }))
    : [{ id: cat.id, name: cat.name, parentName: '', color: cat.color }])
  const catLabel = (id) => {
    const found = findCat(id)
    return found ? found.cat.name : '未分类'
  }
  const catIdsUnder = (id) => {
    const found = findCat(id)
    if (!found) return [id]
    return [id, ...((found.cat.children || []).map((c) => c.id))]
  }

  const termNumbers = (term) => {
    const nums = []
    String(term || '').replace(/(\d+)\s*[-–—~至]\s*(\d+)|(\d+)/g, (match, a, b, single) => {
      if (a) for (let i = Number(a); i <= Number(b); i += 1) nums.push(i)
      else nums.push(Number(single))
      return match
    })
    return [...new Set(nums)].filter((n) => n >= 1 && n <= 12)
  }

  const catForRow = (type, team) => {
    if (type === '公共必修') return /马克思主义/.test(team) ? 'pub-politics' : 'pub-base'
    return ({ 专业基础必修: 'pro-base', 专业核心必修: 'pro-core', 专业拓展选修: 'pro-ext', 集中实践必修: 'prac-focus', 第二课堂: 'prac-second' })[type] || UNCAT
  }

  const setCourses = (rows = [], options = {}) => {
    if (state.coursesReady && !options.force) return
    state.courses = (rows || []).map((row) => ({
      code: String(row[0] ?? ''), name: String(row[1] ?? ''), ai: String(row[2] ?? ''), team: String(row[3] ?? ''),
      credit: String(row[4] ?? ''), term: String(row[6] ?? ''), goals: String(row[7] ?? ''), catId: catForRow(row[5], String(row[3] ?? ''))
    }))
    state.coursesReady = true
  }

  const levelCourses = (level = currentLevel()) => {
    const removed = new Set(level.removed || [])
    const base = state.courses.filter((c) => !removed.has(c.code)).map((course) => {
      const override = (level.overrides || {})[course.code]
      return override ? { ...course, ...override, src: 'adjusted' } : { ...course, src: 'base' }
    })
    return base.concat((level.added || []).map((course) => ({ ...course, src: 'added' })))
  }

  const filterCourses = (list) => {
    const query = state.query.trim().toLowerCase()
    const catIds = state.catFilter ? new Set(catIdsUnder(state.catFilter)) : null
    const term = state.termFilter ? Number(state.termFilter) : 0
    return list.filter((course) => {
      if (query && !`${course.code} ${course.name} ${course.team} ${course.ai}`.toLowerCase().includes(query)) return false
      if (catIds && !catIds.has(course.catId)) return false
      if (term && !termNumbers(course.term).includes(term)) return false
      return true
    })
  }
  const sumCredit = (list) => list.reduce((total, course) => total + num(course.credit), 0)

  /* ---------------- 区域渲染 ---------------- */
  const sidebarHtml = () => {
    const version = currentVersion()
    const level = currentLevel()
    const versionItems = state.versions.map((v) => `<button type="button" role="menuitemradio" aria-checked="${v.id === version.id}" class="tpl-pop-item ${v.id === version.id ? 'on' : ''}" data-tpl-action="pick-version" data-id="${esc(v.id)}"><span>${esc(v.name)}</span><small>${v.levels.length}个班型</small></button>`).join('')
    const levelNodes = version.levels.map((l) => `<button type="button" class="tpl-level-node ${l.id === level.id ? 'selected' : ''}" data-tpl-action="pick-level" data-id="${esc(l.id)}" ${l.id === level.id ? 'aria-current="true"' : ''} title="${esc(`${l.name} · ${l.type} · ${l.quota}人`)}"><span class="tpl-level-name">${esc(l.name)}</span>${l.syncedContent ? '<span class="tpl-synced-dot" title="已从人培智能修制定同步"></span>' : ''}</button>`).join('')
    return `<div class="tpl-scope tpl-sidebar" data-tpl-region="sidebar">
      <div class="tpl-version">
        <button class="talent-version-select tpl-version-btn ${state.versionMenu ? 'open' : ''}" type="button" data-tpl-action="toggle-version-menu" aria-haspopup="menu" aria-expanded="${state.versionMenu}" aria-label="当前培养方案版本：${esc(version.name)}">
          <span>${esc(version.name)}</span><span class="talent-version-chevron" aria-hidden="true"></span>
        </button>
        ${state.versionMenu ? `<div class="tpl-version-pop" role="menu" aria-label="切换培养方案版本">${versionItems}<div class="tpl-pop-divider" role="separator"></div><button type="button" role="menuitem" class="tpl-pop-item tpl-pop-action" data-tpl-action="open-version-new">＋ 新建版本</button><button type="button" role="menuitem" class="tpl-pop-item tpl-pop-action" data-tpl-action="open-version-manager">版本与班型管理</button></div>` : ''}
      </div>
      <div class="tpl-level-tree" role="group" aria-label="${esc(version.name)}的培养班型">
        <div class="tpl-level-caption"><span>培养班型</span><button type="button" class="tpl-level-manage" data-tpl-action="open-version-manager" aria-label="管理版本与培养班型" title="版本与班型管理">管理</button></div>
        ${levelNodes}
        <button type="button" class="tpl-level-add" data-tpl-action="open-level-add" data-vid="${esc(version.id)}">＋ 添加班型</button>
      </div>
    </div>`
  }

  const contextHtml = () => {
    const version = currentVersion()
    const level = currentLevel()
    return `<span class="tpl-context" data-tpl-region="context" title="${esc(`${version.name}（${version.grade}）› ${level.name} · ${level.type} · ${level.quota}人`)}"><span class="tpl-context-version">${esc(version.name)}</span><span class="tpl-context-sep" aria-hidden="true">›</span><span class="tpl-context-level">${esc(level.name)}</span></span>`
  }

  const srcMark = (course) => course.src === 'adjusted'
    ? '<span class="tpl-src adjusted">本班型调整</span>'
    : course.src === 'added' ? '<span class="tpl-src added">本班型新增</span>' : ''

  const courseRow = (course, depth = 0) => `<tr class="tpl-course-row tpl-depth-${depth}">
      <td><input type="checkbox" aria-label="选择课程${esc(course.name)}"></td>
      <td class="tpl-code">${esc(course.code)}</td>
      <td class="tpl-name-cell"><button class="course-name-link" type="button" data-course-name-model>${esc(course.name)}</button>${srcMark(course)}</td>
      <td>${course.ai ? `<button class="ai-course-link" type="button" data-course-name-model><span class="ai-course">AI</span>${esc(course.ai)}</button>` : '<span class="tpl-muted">—</span>'}</td>
      <td>${esc(course.team)}</td>
      <td class="tpl-num">${esc(course.credit)}</td>
      <td>${esc(catLabel(course.catId))}</td>
      <td>${esc(course.term)}</td>
      <td class="tpl-num"><button type="button" class="tpl-goal-link" data-open-course-goals data-course-code="${esc(course.code)}" data-course-name="${esc(course.name)}" data-course-team="${esc(course.team)}" data-course-credit="${esc(course.credit)}" data-course-term="${esc(course.term)}" data-course-cat="${esc(catLabel(course.catId))}" data-course-goals="${esc(course.goals || 0)}" title="进入课程管理维护课程教学目标">${esc(course.goals || 0)}</button></td>
      <td><div class="tpl-row-ops"><button type="button" class="tpl-link" data-tpl-action="open-course-edit" data-code="${esc(course.code)}">编辑</button><button type="button" class="tpl-link danger" data-tpl-action="open-course-remove" data-code="${esc(course.code)}">移除</button></div></td>
    </tr>`

  const emptyRow = (text, catId, depth) => `<tr class="tpl-empty-row tpl-depth-${depth}"><td></td><td colspan="9"><span class="tpl-muted">${esc(text)}</span>${catId ? `<button type="button" class="tpl-link" data-tpl-action="open-course-add" data-cat="${esc(catId)}">添加课程</button>` : ''}</td></tr>`

  const groupRow = ({ id, label, color, count, credit, depth, open, extra = '', ops = '' }) => {
    return `<tr class="tpl-group-row tpl-depth-${depth}">
      <td colspan="9"><div class="tpl-group-line">
        <button type="button" class="tpl-tri ${open ? 'open' : ''}" data-tpl-action="toggle-cat" data-id="${esc(id)}" aria-expanded="${open}" aria-label="${open ? '收起' : '展开'}${esc(label)}">▸</button>
        <button type="button" class="tpl-cat-chip ${esc(color)}" data-tpl-action="toggle-cat" data-id="${esc(id)}">${esc(label)}</button>
        <span class="tpl-group-stat">${count} 门 · ${fmtCredit(credit)} 学分</span>${extra}
      </div></td>
      <td><div class="tpl-row-ops">${ops}</div></td>
    </tr>`
  }

  const catOps = (cat, isTop) => {
    const addTarget = isTop && cat.children && cat.children.length ? cat.children[0].id : cat.id
    return `<button type="button" class="tpl-icon-btn" data-tpl-action="open-course-add" data-cat="${esc(addTarget)}" aria-label="在${esc(cat.name)}下添加课程" title="添加课程">＋</button><button type="button" class="tpl-icon-btn" data-tpl-action="open-cat-menu" data-id="${esc(cat.id)}" aria-label="${esc(cat.name)}更多操作" aria-haspopup="menu" title="分类操作">⋯</button>`
  }

  const typeRows = (list) => {
    const searching = !!(state.query.trim() || state.catFilter || state.termFilter)
    let html = ''
    state.categories.forEach((cat) => {
      const kids = cat.children || []
      const ids = new Set([cat.id, ...kids.map((k) => k.id)])
      const inCat = list.filter((c) => ids.has(c.catId))
      if (searching && !inCat.length) return
      const open = searching || !!state.expanded[cat.id]
      html += groupRow({ id: cat.id, label: cat.name, color: cat.color, count: inCat.length, credit: sumCredit(inCat), depth: 1, open,
        extra: kids.length ? `<span class="tpl-group-sub">${kids.length} 个二级分类</span>` : '', ops: catOps(cat, true) })
      if (!open) return
      if (!kids.length) {
        html += inCat.length ? inCat.map((c) => courseRow(c, 2)).join('') : emptyRow('该分类下暂无课程', cat.id, 2)
        return
      }
      kids.forEach((kid) => {
        const inKid = list.filter((c) => c.catId === kid.id)
        if (searching && !inKid.length) return
        const kidOpen = searching || !!state.expanded[kid.id]
        html += groupRow({ id: kid.id, label: kid.name, color: kid.color, count: inKid.length, credit: sumCredit(inKid), depth: 2, open: kidOpen, ops: catOps(kid, false) })
        if (kidOpen) html += inKid.length ? inKid.map((c) => courseRow(c, 3)).join('') : emptyRow('该分类下暂无课程', kid.id, 3)
      })
    })
    return html || emptyRow('没有符合条件的课程', '', 1)
  }

  const termRows = (list) => {
    const searching = !!(state.query.trim() || state.catFilter || state.termFilter)
    const groups = TERMS.map((label, index) => ({ id: `term-${index + 1}`, label, items: list.filter((c) => { const t = termNumbers(c.term); return t.length === 1 && t[0] === index + 1 }) }))
    groups.push({ id: 'term-multi', label: '跨学期课程', items: list.filter((c) => termNumbers(c.term).length !== 1) })
    let html = ''
    groups.forEach((group) => {
      if (!group.items.length) return
      const open = searching || state.expanded[group.id] !== false
      html += groupRow({ id: group.id, label: group.label, color: group.id === 'term-multi' ? 'purple' : 'cyan', count: group.items.length, credit: sumCredit(group.items), depth: 1, open })
      if (open) html += group.items.map((c) => courseRow(c, 2)).join('')
    })
    return html || emptyRow('没有符合条件的课程', '', 1)
  }

  const courseHtml = () => {
    const version = currentVersion()
    const level = currentLevel()
    const all = levelCourses(level)
    const list = filterCourses(all)
    const adjusted = all.filter((c) => c.src === 'adjusted').length
    const added = all.filter((c) => c.src === 'added').length
    const removed = (level.removed || []).length
    const leafOptions = state.categories.map((cat) => {
      const kids = cat.children || []
      if (!kids.length) return `<option value="${esc(cat.id)}" ${state.catFilter === cat.id ? 'selected' : ''}>${esc(cat.name)}</option>`
      return `<optgroup label="${esc(cat.name)}"><option value="${esc(cat.id)}" ${state.catFilter === cat.id ? 'selected' : ''}>全部${esc(cat.name)}</option>${kids.map((k) => `<option value="${esc(k.id)}" ${state.catFilter === k.id ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}</optgroup>`
    }).join('')
    const view = state.view
    const rows = view === 'type' ? typeRows(list) : view === 'term' ? termRows(list) : (list.length ? list.map((c) => courseRow(c, 0)).join('') : emptyRow('没有符合条件的课程', '', 0))
    const tab = (key, label) => `<button type="button" role="tab" aria-selected="${view === key}" class="${view === key ? 'selected' : ''}" data-tpl-action="set-view" data-view="${key}">${label}</button>`
    return `<div class="talent-plan-page tpl-scope tpl-course-page" data-tpl-region="courses">
      <header class="talent-panel-head">${contextHtml()}<h2>课程管理</h2></header>
      <section class="tpl-course-body">
        ${level.syncedContent ? `<div class="talent-sync-banner" role="status"><span>✓ 已由「人培智能修制定」同步更新 · ${esc(version.name)} › ${esc(level.name)}</span><small>新增 ${added} 门 · 调整 ${adjusted} 门 · 移除 ${removed} 门</small></div>` : ''}
        <div class="tpl-course-bar">
          <div class="tpl-tabs" role="tablist" aria-label="课程视图">${tab('all', `全部教务课程(${all.length})`)}${tab('type', '按课程类型')}${tab('term', '按开课学期')}</div>
          <div class="tpl-bar-actions">
            <button type="button" class="tpl-btn">▣ 批量分配课程成员</button>
            <button type="button" class="tpl-btn">▣ 批量导入</button>
            <button type="button" class="tpl-btn" data-tpl-action="open-cat-new">▤ 新建课程分类</button>
            <button type="button" class="tpl-btn primary" data-tpl-action="open-course-add">＋ 添加课程</button>
          </div>
        </div>
        <div class="tpl-filter-bar">
          <label class="tpl-search"><span aria-hidden="true">⌕</span><input type="search" data-tpl-input="query" value="${esc(state.query)}" placeholder="搜索课程名称/代码/团队" aria-label="搜索课程"><button type="button" data-tpl-action="apply-search">搜索</button></label>
          <label class="tpl-select"><span>课程类型</span><select data-tpl-change="catFilter" aria-label="按课程类型筛选"><option value="">全部</option>${leafOptions}</select></label>
          <label class="tpl-select"><span>开课学期</span><select data-tpl-change="termFilter" aria-label="按开课学期筛选"><option value="">全部</option>${TERMS.map((t, i) => `<option value="${i + 1}" ${String(state.termFilter) === String(i + 1) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          <button type="button" class="tpl-clear" data-tpl-action="clear-filters">清空</button>
          <div class="tpl-summary">
            <span>${list.length === all.length ? `共 ${all.length} 门` : `筛选 ${list.length}/${all.length} 门`} · ${fmtCredit(sumCredit(list))} 学分</span>
            ${adjusted ? `<span class="tpl-src adjusted">调整 ${adjusted}</span>` : ''}${added ? `<span class="tpl-src added">新增 ${added}</span>` : ''}
            ${removed ? `<button type="button" class="tpl-link" data-tpl-action="open-removed">已移除 ${removed} 门</button>` : ''}
          </div>
        </div>
        <div class="tpl-table-wrap">
          <table class="tpl-table">
            <colgroup><col style="width:44px"><col style="width:136px"><col><col style="width:210px"><col style="width:150px"><col style="width:76px"><col style="width:128px"><col style="width:120px"><col style="width:76px"><col style="width:112px"></colgroup>
            <thead><tr><th><span class="tpl-sr">选择</span></th><th>课程代码</th><th>课程名称</th><th>关联的AI课</th><th>课程团队</th><th class="tpl-num">学分</th><th>课程类型</th><th>开课学期</th><th class="tpl-num">课程目标</th><th>操作</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
          ${view === 'type' ? '<button type="button" class="tpl-add-cat" data-tpl-action="open-cat-new">＋ 新建课程分类</button>' : ''}
        </div>
      </section>
    </div>`
  }

  const REGION_RENDERERS = { sidebar: sidebarHtml, context: contextHtml, courses: courseHtml }

  const refreshRegions = (names) => {
    if (typeof document === 'undefined') return
    const wanted = names ? new Set(names) : null
    document.querySelectorAll('[data-tpl-region]').forEach((element) => {
      const name = element.getAttribute('data-tpl-region')
      if (wanted && !wanted.has(name)) return
      // 课程页内嵌的上下文由课程页整体重绘
      if (name === 'context' && element.closest('[data-tpl-region="courses"]') && (!wanted || wanted.has('courses'))) return
      const render = REGION_RENDERERS[name]
      if (!render || !element.isConnected) return
      const wrap = element.querySelector('.tpl-table-wrap')
      const scrollTop = wrap ? wrap.scrollTop : 0
      const template = document.createElement('template')
      template.innerHTML = render().trim()
      const next = template.content.firstElementChild
      if (!next) return
      element.replaceWith(next)
      const nextWrap = next.querySelector('.tpl-table-wrap')
      if (nextWrap) nextWrap.scrollTop = scrollTop
    })
  }

  /* ---------------- 浮层：弹窗 / 菜单 / 提示 ---------------- */
  let overlay = null
  let toastTimer = 0
  let focusOrigin = null
  const ensureOverlay = () => {
    if (overlay && overlay.isConnected) return overlay
    overlay = document.createElement('div')
    overlay.className = 'tpl-scope tpl-overlay'
    overlay.innerHTML = '<div data-tpl-layer="modal"></div><div data-tpl-layer="menu"></div><div class="tpl-toast" role="status" aria-live="polite" data-tpl-layer="toast"></div>'
    document.body.appendChild(overlay)
    return overlay
  }
  const toast = (message) => {
    if (typeof document === 'undefined') return
    const element = ensureOverlay().querySelector('[data-tpl-layer="toast"]')
    element.textContent = message
    element.classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => element.classList.remove('show'), 2200)
  }

  const field = (label, control, hint = '') => `<div class="tpl-field"><label>${label}</label>${control}${hint ? `<div class="tpl-hint">${hint}</div>` : ''}</div>`
  const input = (name, value, attrs = '') => `<input class="tpl-input" data-tpl-field="${name}" value="${esc(value)}" ${attrs}>`
  const select = (name, options, value, attrs = '') => `<select class="tpl-input" data-tpl-field="${name}" ${attrs}>${options.map((o) => {
    const [v, l] = Array.isArray(o) ? o : [o, o]
    return `<option value="${esc(v)}" ${String(v) === String(value) ? 'selected' : ''}>${esc(l)}</option>`
  }).join('')}</select>`
  const catSelectOptions = () => leafCats().map((c) => [c.id, c.parentName ? `${c.parentName} / ${c.name}` : c.name])
  const radioCards = (name, options, value) => `<div class="tpl-radio-row">${options.map(([v, title, desc]) => `<label class="tpl-radio-card ${String(v) === String(value) ? 'on' : ''}"><input type="radio" name="tpl-${name}" data-tpl-field="${name}" data-tpl-rerender value="${esc(v)}" ${String(v) === String(value) ? 'checked' : ''}><span class="t">${title}</span><span class="d">${desc}</span></label>`).join('')}</div>`

  const modalBody = (modal) => {
    const d = modal.draft
    switch (modal.kind) {
      case 'version-manager': return versionManagerBody()
      case 'version-new': {
        const usedGrades = new Set(state.versions.map((v) => v.grade))
        const gradeOptions = [['', '请选择适用年级'], ...[2028, 2027, 2026, 2025, 2024, 2023].map((y) => [`${y}级`, `${y}级${usedGrades.has(`${y}级`) ? '（已有版本）' : ''}`])]
        const rows = d.levels.map((l, i) => `<div class="tpl-level-row">
            <span class="tpl-level-row-index">${i + 1}</span>
            ${input(`levels.${i}.name`, l.name, 'placeholder="班型名称，如：普通班" aria-label="班型名称"')}
            ${select(`levels.${i}.type`, LEVEL_TYPES, l.type, 'aria-label="班型类型"')}
            ${input(`levels.${i}.quota`, l.quota, 'type="number" min="0" placeholder="招生人数" aria-label="招生人数"')}
            <button type="button" class="tpl-link danger" data-tpl-action="vn-del-row" data-index="${i}" ${d.levels.length <= 1 ? 'disabled' : ''}>删除</button>
          </div>`).join('')
        return `${field('版本适用年级 <em>（按入学年份匹配学生）</em>', select('grade', gradeOptions, d.grade, 'data-tpl-rerender'))}
          ${field('版本名称', input('name', d.name, 'placeholder="如：2027版本"'))}
          ${field('复制已有版本的培养目标、毕业要求与课程', select('copyFrom', state.versions.map((v) => [v.id, `${v.name}（${v.levels.length}个培养班型）`]), d.copyFrom, 'data-tpl-rerender'), '选择后自动带入该版本的培养班型设置，可在下方调整。')}
          <div class="tpl-field"><label>培养班型 <em>（同一版本下并列，至少 1 个）</em></label>
            <div class="tpl-level-rows">${rows}</div>
            <button type="button" class="tpl-add-line" data-tpl-action="vn-add-row">＋ 添加培养班型</button>
          </div>`
      }
      case 'version-edit':
        return `${field('版本名称', input('name', d.name, 'data-tpl-autofocus'))}${field('适用年级', input('grade', d.grade, 'placeholder="如：2027级"'))}`
      case 'level-form': {
        const { version } = findLevel(d.levelId || '') || { version: state.versions.find((v) => v.id === d.vid) }
        const sourceOptions = [['', '继承版本基线课程'], ...version.levels.filter((l) => l.id !== d.levelId).map((l) => [l.id, `复制「${l.name}」的课程调整`])]
        return `<div class="tpl-info"><span>所属版本</span><b>${esc(version.name)}</b><span class="tpl-muted">${esc(version.grade)}</span></div>
          ${field('班型名称', input('name', d.name, 'placeholder="如：现代学徒制班" data-tpl-autofocus'))}
          <div class="tpl-grid2">
            ${field('班型类型', select('type', LEVEL_TYPES, d.type))}
            ${field('招生人数', input('quota', d.quota, 'type="number" min="0" placeholder="如：40"'))}
            ${field('收费标准', input('tuition', d.tuition, 'placeholder="如：按学校统一收费标准"'))}
            ${field('合作单位 <em>（选填）</em>', input('partner', d.partner, 'placeholder="校企合作类班型填写"'))}
          </div>
          ${d.levelId ? '' : field('课程设置来源', select('source', sourceOptions, d.source), '班型内的课程可单独调整，系统标记“本班型调整/新增”。')}`
      }
      case 'confirm':
        return `<div class="tpl-confirm">${modal.message}</div>`
      case 'course-form': {
        const level = currentLevel()
        const isAdded = d.src === 'added'
        return `${field('课程名称 <i>*</i>', input('name', d.name, 'placeholder="如：智能建造施工技术" data-tpl-autofocus'))}
          <div class="tpl-grid2">
            ${field('课程代码', input('code', d.code, `placeholder="留空自动生成" ${modal.mode === 'edit' ? 'readonly' : ''}`))}
            ${field('课程学分', input('credit', d.credit, 'type="number" step="0.5" min="0"'))}
            ${field('开课学期', select('term', [...new Set([...TERMS, d.term].filter(Boolean))], d.term))}
            ${field('课程类型', select('catId', catSelectOptions(), d.catId))}
            ${field('课程团队', input('team', d.team, 'placeholder="如：建筑工程学院"'))}
            ${field('课程目标数', input('goals', d.goals, 'type="number" min="0"'))}
          </div>
          ${field('关联的AI课 <em>（选填）</em>', input('ai', d.ai, 'placeholder="如：智能建造施工技术-智能体"'))}
          ${isAdded ? `<div class="tpl-hint">该课程为「${esc(level.name)}」新增课程，修改仅作用于本班型。</div>` : field('适用范围', radioCards('scope', [
            ['level', '仅当前班型', `只作用于「${esc(level.name)}」，标记为本班型${modal.mode === 'edit' ? '调整' : '新增'}`],
            ['version', '版本内全部班型', `写入${esc(currentVersion().name)}课程基线，各班型共享`]
          ], d.scope))}`
      }
      case 'removed-list': {
        const level = currentLevel()
        const items = (level.removed || []).map((code) => state.courses.find((c) => c.code === code)).filter(Boolean)
        return items.length
          ? `<p class="tpl-hint" style="margin:0 0 12px">以下课程已从「${esc(level.name)}」移除，其他班型不受影响。</p><ul class="tpl-removed-list">${items.map((c) => `<li><span class="tpl-code">${esc(c.code)}</span><b>${esc(c.name)}</b><span class="tpl-muted">${esc(catLabel(c.catId))} · ${esc(c.credit)}学分</span><button type="button" class="tpl-link" data-tpl-action="restore-course" data-code="${esc(c.code)}">恢复</button></li>`).join('')}</ul>`
          : '<p class="tpl-muted">当前班型没有移除的课程。</p>'
      }
      case 'cat-form': {
        const parents = state.categories.filter((c) => c.id !== UNCAT)
        return `${modal.mode === 'new' ? field('分类层级', radioCards('level', [['1', '一级分类', '与「专业课程」同级'], ['2', '二级分类', '挂在某个一级分类下']], d.level)) : ''}
          ${(modal.mode === 'new' && d.level === '2') || modal.mode === 'sub' ? field('上级分类', select('parent', parents.map((c) => [c.id, c.name]), d.parent, modal.mode === 'sub' ? 'disabled' : '')) : ''}
          ${field('分类名称', input('name', d.name, 'placeholder="如：专业拓展模块" data-tpl-autofocus'))}
          ${field('标识颜色', `<div class="tpl-color-row">${COLORS.map(([c, l]) => `<button type="button" class="tpl-cat-chip ${c} ${d.color === c ? 'on' : ''}" data-tpl-action="pick-color" data-color="${c}" aria-pressed="${d.color === c}">${l}</button>`).join('')}</div>`)}
          ${modal.mode !== 'rename' && (modal.mode === 'sub' || d.level === '2') && (() => { const p = findCat(d.parent); return p && !(p.cat.children || []).length && levelHasCourses(p.cat.id) })() ? '<div class="tpl-hint">上级分类下已有课程，将自动归入新建的二级分类。</div>' : ''}`
      }
      default: return ''
    }
  }

  const levelHasCourses = (catId) => state.courses.some((c) => c.catId === catId) || state.versions.some((v) => v.levels.some((l) => (l.added || []).some((c) => c.catId === catId)))

  const versionManagerBody = () => `<div class="tpl-vm-list">${state.versions.map((v) => `
      <section class="tpl-vm-version ${v.id === state.versionId ? 'current' : ''}">
        <header>
          <div class="tpl-vm-title"><strong>${esc(v.name)}</strong><span class="tpl-tag">${esc(v.grade)}</span><span class="tpl-muted">${v.levels.length} 个培养班型</span>${v.id === state.versionId ? '<span class="tpl-tag current">当前</span>' : ''}</div>
          <div class="tpl-row-ops"><button type="button" class="tpl-link" data-tpl-action="open-version-edit" data-id="${esc(v.id)}">编辑</button><button type="button" class="tpl-link danger" data-tpl-action="open-version-delete" data-id="${esc(v.id)}" ${state.versions.length <= 1 ? 'disabled' : ''}>删除</button></div>
        </header>
        <ul class="tpl-vm-levels">${v.levels.map((l) => `<li>
            <div class="tpl-vm-level-main"><b>${esc(l.name)}</b><span class="tpl-tag type">${esc(l.type)}</span><span class="tpl-muted">${esc(l.quota)}人 · ${esc(l.tuition)}${l.partner ? ` · ${esc(l.partner)}` : ''}</span>
              ${(l.added.length || l.removed.length || Object.keys(l.overrides).length) ? `<span class="tpl-src adjusted">课程调整 ${l.added.length + l.removed.length + Object.keys(l.overrides).length}</span>` : ''}</div>
            <div class="tpl-row-ops"><button type="button" class="tpl-link" data-tpl-action="open-level-edit" data-id="${esc(l.id)}">编辑</button><button type="button" class="tpl-link danger" data-tpl-action="open-level-delete" data-id="${esc(l.id)}" ${v.levels.length <= 1 ? 'disabled title="每个版本至少保留一个培养班型"' : ''}>删除</button></div>
          </li>`).join('')}</ul>
        <button type="button" class="tpl-add-line" data-tpl-action="open-level-add" data-vid="${esc(v.id)}">＋ 添加培养班型</button>
      </section>`).join('')}</div>`

  const modalFooter = (modal) => {
    if (modal.kind === 'version-manager') return '<button type="button" class="tpl-btn" data-tpl-action="open-version-new">＋ 新建版本</button><span class="tpl-flex"></span><button type="button" class="tpl-btn primary" data-tpl-action="modal-close">完成</button>'
    if (modal.kind === 'removed-list') return '<span class="tpl-flex"></span><button type="button" class="tpl-btn primary" data-tpl-action="modal-close">关闭</button>'
    return `<span class="tpl-flex"></span><button type="button" class="tpl-btn" data-tpl-action="modal-cancel">取消</button><button type="button" class="tpl-btn primary ${modal.danger ? 'danger' : ''}" data-tpl-action="modal-submit">${esc(modal.submitLabel || '确定')}</button>`
  }

  const renderModal = (focus = false) => {
    if (typeof document === 'undefined') return
    const layer = ensureOverlay().querySelector('[data-tpl-layer="modal"]')
    const modal = state.modal
    if (!modal) { layer.innerHTML = ''; return }
    const scrollEl = layer.querySelector('.tpl-modal-body')
    const scrollTop = scrollEl ? scrollEl.scrollTop : 0
    layer.innerHTML = `<div class="tpl-mask" data-tpl-mask>
      <section class="tpl-modal ${modal.size || ''}" role="dialog" aria-modal="true" aria-labelledby="tpl-modal-title" tabindex="-1">
        <header class="tpl-modal-head"><h3 id="tpl-modal-title">${esc(modal.title)}</h3><button type="button" class="tpl-modal-x" data-tpl-action="modal-close" aria-label="关闭">×</button></header>
        <div class="tpl-modal-body">${modal.error ? `<div class="tpl-error" role="alert">${esc(modal.error)}</div>` : ''}${modalBody(modal)}</div>
        <footer class="tpl-modal-foot">${modalFooter(modal)}</footer>
      </section>
    </div>`
    const body = layer.querySelector('.tpl-modal-body')
    if (body && !focus) body.scrollTop = scrollTop
    if (focus) {
      const target = layer.querySelector('[data-tpl-autofocus]') || layer.querySelector('.tpl-modal input:not([readonly]), .tpl-modal select') || layer.querySelector('.tpl-modal')
      if (target) requestAnimationFrame(() => target.focus())
    }
  }

  const openModal = (modal, keepOrigin = false) => {
    if (!keepOrigin && !state.modal) focusOrigin = document.activeElement
    state.catMenu = null
    renderMenu()
    state.modal = { draft: {}, ...modal }
    renderModal(true)
  }
  const closeModal = () => {
    state.modal = null
    renderModal()
    if (focusOrigin && focusOrigin.isConnected) focusOrigin.focus()
    focusOrigin = null
  }
  const backOrClose = () => {
    const back = state.modal && state.modal.returnTo
    if (back) openModal(back(), true)
    else closeModal()
  }

  const syncDraft = () => {
    const modal = state.modal
    if (!modal || !overlay) return
    overlay.querySelectorAll('[data-tpl-layer="modal"] [data-tpl-field]').forEach((element) => {
      if (element.type === 'radio' && !element.checked) return
      if (element.disabled) return
      const path = element.getAttribute('data-tpl-field').split('.')
      let target = modal.draft
      for (let i = 0; i < path.length - 1; i += 1) target = target[path[i]]
      if (target) target[path[path.length - 1]] = element.type === 'checkbox' ? element.checked : element.value
    })
  }

  const renderMenu = () => {
    if (typeof document === 'undefined') return
    const layer = ensureOverlay().querySelector('[data-tpl-layer="menu"]')
    const menu = state.catMenu
    if (!menu) { layer.innerHTML = ''; return }
    const found = findCat(menu.id)
    if (!found) { layer.innerHTML = ''; return }
    const isTop = !found.parent
    const left = Math.max(12, Math.min(menu.x - 168, window.innerWidth - 184))
    const top = Math.min(menu.y + 6, window.innerHeight - 160)
    layer.innerHTML = `<div class="tpl-menu" role="menu" aria-label="${esc(found.cat.name)}分类操作" style="left:${left}px;top:${top}px">
      <button type="button" role="menuitem" data-tpl-action="open-cat-rename" data-id="${esc(menu.id)}">重命名分类</button>
      ${isTop && menu.id !== UNCAT ? `<button type="button" role="menuitem" data-tpl-action="open-cat-sub" data-id="${esc(menu.id)}">新建二级分类</button>` : ''}
      ${menu.id !== UNCAT ? `<button type="button" role="menuitem" class="danger" data-tpl-action="open-cat-delete" data-id="${esc(menu.id)}">删除分类</button>` : ''}
    </div>`
    const first = layer.querySelector('[role="menuitem"]')
    if (first) first.focus()
  }

  /* ---------------- 变更操作 ---------------- */
  const reassignCats = (fromIds, toId) => {
    state.courses.forEach((c) => { if (fromIds.has(c.catId)) c.catId = toId })
    state.versions.forEach((v) => v.levels.forEach((l) => {
      (l.added || []).forEach((c) => { if (fromIds.has(c.catId)) c.catId = toId })
      Object.values(l.overrides || {}).forEach((o) => { if (o.catId && fromIds.has(o.catId)) o.catId = toId })
    }))
  }
  const ensureUncat = () => {
    if (!state.categories.some((c) => c.id === UNCAT)) state.categories.push({ id: UNCAT, name: '未分类', color: 'gray', children: [] })
  }
  const allCodes = (level) => new Set([...state.courses.map((c) => c.code), ...(level.added || []).map((c) => c.code)])
  const autoCode = (level) => {
    const codes = allCodes(level)
    let n = 261400
    while (codes.has(`B${n}`)) n += 1
    return `B${n}`
  }

  const switchVersion = (id) => {
    const version = state.versions.find((v) => v.id === id)
    if (!version) return
    state.versionId = version.id
    state.levelId = version.levels[0] ? version.levels[0].id : ''
  }

  const levelDraft = (vid, level) => level
    ? { levelId: level.id, vid, name: level.name, type: level.type, quota: String(level.quota), tuition: level.tuition, partner: level.partner || '' }
    : { levelId: '', vid, name: '', type: '普通班', quota: '', tuition: DEFAULT_TUITION, partner: '', source: '' }

  const managerModal = () => ({ kind: 'version-manager', title: '版本与班型管理', size: 'lg' })

  const emitChange = (detail = {}) => {
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(new CustomEvent('talent-plan-levels-changed', {
        detail: { version: currentVersion(), level: currentLevel(), ...detail }
      }))
    }
  }

  const persistSyncState = () => {
    try {
      if (typeof localStorage === 'undefined') return
      const payload = {
        versionId: state.versionId,
        levelId: state.levelId,
        expanded: state.expanded,
        versions: state.versions
      }
      localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(payload))
    } catch { /* ignore storage errors */ }
  }

  const restoreSyncState = () => {
    try {
      if (typeof localStorage === 'undefined') return
      const raw = localStorage.getItem(SYNC_STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (parsed?.expanded && typeof parsed.expanded === 'object') {
        state.expanded = { ...state.expanded, ...parsed.expanded }
      }
      if (Array.isArray(parsed?.versions) && parsed.versions.length) {
        state.versions = parsed.versions
        if (parsed.versionId && state.versions.some((v) => v.id === parsed.versionId)) state.versionId = parsed.versionId
        const ver = currentVersion()
        if (parsed.levelId && ver.levels.some((l) => l.id === parsed.levelId)) state.levelId = parsed.levelId
        else state.levelId = ver.levels[0]?.id || ''
        // Auto-expand categories containing synced/added courses so hard reload shows them immediately
        for (const v of state.versions) {
          for (const l of (v.levels || [])) {
            for (const c of (l.added || [])) {
              if (c.catId) {
                state.expanded[c.catId] = true
                const parentCat = findCat(c.catId)?.parent
                if (parentCat) state.expanded[parentCat.id] = true
              }
            }
          }
        }
      }
    } catch { /* ignore invalid sync state */ }
  }

  const syncPublishedPlan = (payload = {}) => {
    const versionName = String(payload.versionName || '').trim() || currentVersion().name
    const grade = String(payload.grade || '').trim() || (versionName.match(/\d{4}/) ? `${versionName.match(/\d{4}/)[0]}级` : currentVersion().grade)
    let version = state.versions.find((v) => v.id === payload.versionId || v.name === versionName)
    if (!version) {
      const baseVer = currentVersion()
      version = {
        id: nextId('v'),
        name: versionName,
        grade,
        levels: baseVer.levels.map((l) => makeLevel(nextId('l'), l.name, l.type, l.quota, {
          tuition: l.tuition, partner: l.partner,
          added: clone(l.added || []), removed: clone(l.removed || []), overrides: clone(l.overrides || [])
        }))
      }
      state.versions.unshift(version)
    }
    let level = version.levels.find((l) => l.id === payload.levelId || l.name === payload.levelName)
    if (!level) {
      const levelName = String(payload.levelName || '普通班').trim() || '普通班'
      level = makeLevel(nextId('l'), levelName, LEVEL_TYPES.includes(levelName) ? levelName : '普通班', 60)
      version.levels.push(level)
    }
    const existingCodes = allCodes(level)
    for (const c of (payload.coursesToAdd || [])) {
      const code = String(c.code || '').trim() || autoCode(level)
      const catId = catForRow(c.type || '专业核心必修', c.college || '建筑工程学院')
      const row = {
        code,
        name: String(c.name || '').trim(),
        ai: c.ai || `${c.name}-智能体`,
        team: String(c.college || '建筑工程学院'),
        credit: String(c.credits ?? 2),
        term: String(c.semester || '第4学期'),
        goals: String(c.goals || 3),
        catId: catId === UNCAT ? 'pro-core' : catId
      }
      if (!row.name) continue
      const idx = level.added.findIndex((x) => x.code === code || x.name === row.name)
      if (idx >= 0) level.added[idx] = row
      else if (!existingCodes.has(code)) { level.added.push(row); existingCodes.add(code) }
      else level.overrides[code] = { name: row.name, credit: row.credit, term: row.term, catId: row.catId, team: row.team }
      state.expanded[row.catId] = true
      const parentCat = findCat(row.catId)?.parent
      if (parentCat) state.expanded[parentCat.id] = true
    }
    for (const c of (payload.coursesToUpgrade || [])) {
      const base = state.courses.find((x) => x.code === c.code || x.name === c.oldName || x.name === c.name)
      if (base) {
        level.overrides[base.code] = {
          ...(level.overrides[base.code] || {}),
          name: c.newName || c.name || base.name,
          credit: String(c.credits ?? base.credit),
          term: String(c.semester || base.term)
        }
      } else if (c.newName || c.name) {
        const code = String(c.code || '').trim() || autoCode(level)
        if (!level.added.some((x) => x.code === code)) {
          level.added.push({
            code,
            name: c.newName || c.name,
            ai: `${c.newName || c.name}-智能体`,
            team: String(c.college || '建筑工程学院'),
            credit: String(c.credits ?? 3),
            term: String(c.semester || '第5学期'),
            goals: '3',
            catId: 'pro-core'
          })
        }
      }
    }
    for (const c of (payload.coursesToRemove || [])) {
      const base = state.courses.find((x) => x.code === c.code || x.name === c.name)
      if (base && !level.removed.includes(base.code)) {
        level.removed.push(base.code)
        delete level.overrides[base.code]
      }
    }
    level.syncedContent = {
      planId: payload.planId || '',
      planName: payload.planName || '',
      versionName: version.name,
      levelName: level.name,
      syncedAt: payload.syncedAt || new Date().toISOString(),
      goalsOverview: payload.goalsOverview || '',
      goals: Array.isArray(payload.goals) ? clone(payload.goals) : [],
      requirementsOverview: payload.requirementsOverview || '',
      requirements: Array.isArray(payload.requirements) ? clone(payload.requirements) : [],
      goalMatrixRows: Array.isArray(payload.goalMatrixRows) ? clone(payload.goalMatrixRows) : [],
      courseSupportMatrix: Array.isArray(payload.courseSupportMatrix) ? clone(payload.courseSupportMatrix) : [],
      coverageSummary: payload.coverageSummary ? clone(payload.coverageSummary) : null
    }
    state.versionId = version.id
    state.levelId = level.id
    persistSyncState()
    refreshRegions()
    emitChange({ reason: 'sync-published', syncedContent: level.syncedContent })
    return { version, level }
  }

  const submitModal = () => {
    syncDraft()
    const modal = state.modal
    const d = modal.draft
    const fail = (message) => { modal.error = message; renderModal() }
    modal.error = ''
    switch (modal.kind) {
      case 'version-new': {
        const name = d.name.trim()
        const levels = d.levels.filter((l) => l.name.trim())
        if (!d.grade) return fail('请选择版本适用年级')
        if (!name) return fail('请填写版本名称')
        if (state.versions.some((v) => v.name === name)) return fail(`已存在「${name}」，请更换版本名称`)
        if (!levels.length) return fail('请至少填写一个培养班型名称')
        if (new Set(levels.map((l) => l.name.trim())).size !== levels.length) return fail('同一版本下的培养班型名称不能重复')
        const source = state.versions.find((v) => v.id === d.copyFrom)
        const version = { id: nextId('v'), name, grade: d.grade, levels: levels.map((l) => {
          const from = source && l.sourceId ? source.levels.find((x) => x.id === l.sourceId) : null
          return makeLevel(nextId('l'), l.name.trim(), l.type, Number(l.quota) || 0, from ? { tuition: from.tuition, partner: from.partner, added: clone(from.added), removed: clone(from.removed), overrides: clone(from.overrides) } : {})
        }) }
        state.versions.unshift(version)
        switchVersion(version.id)
        modal.returnTo ? openModal(managerModal(), true) : closeModal()
        persistSyncState()
        refreshRegions()
        emitChange({ reason: 'version-created' })
        toast(`已创建${name}，含 ${version.levels.length} 个培养班型`)
        return
      }
      case 'version-edit': {
        const version = state.versions.find((v) => v.id === d.id)
        const name = d.name.trim()
        if (!name) return fail('请填写版本名称')
        if (state.versions.some((v) => v.id !== d.id && v.name === name)) return fail(`已存在「${name}」`)
        version.name = name
        version.grade = d.grade.trim() || version.grade
        backOrClose()
        persistSyncState()
        refreshRegions()
        emitChange({ reason: 'version-edited' })
        toast('已保存版本信息')
        return
      }
      case 'level-form': {
        const version = state.versions.find((v) => v.id === d.vid)
        const name = d.name.trim()
        if (!name) return fail('请填写班型名称')
        if (version.levels.some((l) => l.id !== d.levelId && l.name === name)) return fail(`${version.name}下已有「${name}」`)
        const values = { name, type: d.type, quota: Number(d.quota) || 0, tuition: d.tuition.trim() || DEFAULT_TUITION, partner: d.partner.trim() }
        if (d.levelId) {
          Object.assign(version.levels.find((l) => l.id === d.levelId), values)
          toast('已保存培养班型')
        } else {
          const from = version.levels.find((l) => l.id === d.source)
          const level = makeLevel(nextId('l'), name, values.type, values.quota, { tuition: values.tuition, partner: values.partner, ...(from ? { added: clone(from.added), removed: clone(from.removed), overrides: clone(from.overrides) } : {}) })
          version.levels.push(level)
          state.versionId = version.id
          state.levelId = level.id
          toast(`已在${version.name}下添加培养班型：${name}`)
        }
        backOrClose()
        persistSyncState()
        refreshRegions()
        emitChange({ reason: 'level-saved' })
        return
      }
      case 'confirm': {
        modal.onConfirm()
        return
      }
      case 'course-form': {
        const level = currentLevel()
        const name = d.name.trim()
        if (!name) return fail('请填写课程名称')
        const values = { name, credit: String(d.credit || 0), term: d.term, catId: d.catId, team: d.team.trim(), ai: d.ai.trim(), goals: String(d.goals || 0) }
        if (modal.mode === 'add') {
          const code = d.code.trim() || autoCode(level)
          if (allCodes(level).has(code)) return fail(`课程代码 ${code} 已存在`)
          if (d.scope === 'version') state.courses.push({ code, ...values })
          else level.added.push({ code, ...values })
          state.expanded[values.catId] = true
          const parent = findCat(values.catId)?.parent
          if (parent) state.expanded[parent.id] = true
          closeModal()
          refreshRegions(['courses'])
          toast(`已添加课程：${name}`)
          return
        }
        const code = d.code
        if (d.src === 'added') {
          Object.assign(level.added.find((c) => c.code === code), values)
        } else if (d.scope === 'version') {
          Object.assign(state.courses.find((c) => c.code === code), values)
          delete level.overrides[code]
        } else {
          const base = state.courses.find((c) => c.code === code)
          const diff = {}
          Object.keys(values).forEach((key) => { if (String(values[key]) !== String(base[key] ?? '')) diff[key] = values[key] })
          if (Object.keys(diff).length) level.overrides[code] = diff
          else delete level.overrides[code]
        }
        closeModal()
        refreshRegions(['courses'])
        toast(`已保存课程：${name}`)
        return
      }
      case 'cat-form': {
        const name = d.name.trim()
        if (!name) return fail('请填写分类名称')
        if (modal.mode === 'rename') {
          findCat(d.id).cat.name = name
          findCat(d.id).cat.color = d.color
        } else if (modal.mode === 'new' && d.level === '1') {
          const id = nextId('cat')
          const uncatIndex = state.categories.findIndex((c) => c.id === UNCAT)
          state.categories.splice(uncatIndex < 0 ? state.categories.length : uncatIndex, 0, { id, name, color: d.color, children: [] })
          state.expanded[id] = true
        } else {
          const parent = findCat(d.parent)?.cat
          if (!parent || parent.id === UNCAT) return fail('请选择上级分类')
          const id = nextId('cat')
          const hadNoChildren = !(parent.children || []).length
          parent.children = parent.children || []
          parent.children.push({ id, name, color: d.color })
          if (hadNoChildren) reassignCats(new Set([parent.id]), id)
          state.expanded[parent.id] = true
          state.expanded[id] = true
        }
        closeModal()
        refreshRegions(['courses'])
        toast(modal.mode === 'rename' ? '已更新课程分类' : `已新建课程分类：${name}`)
        return
      }
      default: closeModal()
    }
  }

  const confirmModal = (title, message, submitLabel, onConfirm, returnTo) => openModal({ kind: 'confirm', title, message, submitLabel, danger: true, onConfirm, returnTo, size: 'sm' }, true)

  const actions = {
    'toggle-version-menu': () => { state.versionMenu = !state.versionMenu; refreshRegions(['sidebar']); if (state.versionMenu) requestAnimationFrame(() => document.querySelector('.tpl-version-pop .tpl-pop-item')?.focus()) },
    'pick-version': (el) => {
      state.versionMenu = false
      switchVersion(el.dataset.id)
      persistSyncState()
      refreshRegions()
      emitChange({ reason: 'pick-version' })
      toast(`已切换到${currentVersion().name} › ${currentLevel().name}`)
    },
    'pick-level': (el) => {
      if (state.levelId === el.dataset.id) return
      state.levelId = el.dataset.id
      persistSyncState()
      refreshRegions()
      emitChange({ reason: 'pick-level' })
      toast(`当前培养班型：${currentLevel().name}`)
    },
    'open-version-manager': () => { state.versionMenu = false; refreshRegions(['sidebar']); openModal(managerModal(), !!state.modal) },
    'open-version-new': () => {
      const fromManager = state.modal && state.modal.kind === 'version-manager'
      state.versionMenu = false
      refreshRegions(['sidebar'])
      const source = state.versions[0]
      openModal({ kind: 'version-new', title: '新建培养方案版本', size: 'lg', submitLabel: '创建版本', returnTo: fromManager ? managerModal : null,
        draft: { grade: '', name: '', copyFrom: source.id, lastCopy: source.id, levels: source.levels.map((l) => ({ name: l.name, type: l.type, quota: String(l.quota), sourceId: l.id })) } }, fromManager)
    },
    'open-version-edit': (el) => {
      const v = state.versions.find((x) => x.id === el.dataset.id)
      openModal({ kind: 'version-edit', title: '编辑版本', size: 'sm', returnTo: managerModal, draft: { id: v.id, name: v.name, grade: v.grade } }, true)
    },
    'open-version-delete': (el) => {
      const v = state.versions.find((x) => x.id === el.dataset.id)
      if (state.versions.length <= 1) return toast('至少保留一个版本')
      confirmModal('删除版本', `确认删除<b>${esc(v.name)}</b>？该版本下的 ${v.levels.length} 个培养班型及其课程调整将一并移除，删除后不可恢复。`, '确认删除', () => {
        state.versions = state.versions.filter((x) => x.id !== v.id)
        if (state.versionId === v.id) switchVersion(state.versions[0].id)
        openModal(managerModal(), true)
        persistSyncState()
        refreshRegions()
        emitChange({ reason: 'version-deleted' })
        toast(`已删除${v.name}`)
      }, managerModal)
    },
    'open-level-add': (el) => {
      const vid = el.dataset.vid || state.versionId
      const fromManager = state.modal && state.modal.kind === 'version-manager'
      openModal({ kind: 'level-form', title: '添加培养班型', submitLabel: '添加', returnTo: fromManager ? managerModal : null, draft: levelDraft(vid) }, fromManager)
    },
    'open-level-edit': (el) => {
      const found = findLevel(el.dataset.id)
      openModal({ kind: 'level-form', title: '编辑培养班型', returnTo: managerModal, draft: levelDraft(found.version.id, found.level) }, true)
    },
    'open-level-delete': (el) => {
      const { version, level } = findLevel(el.dataset.id)
      if (version.levels.length <= 1) return toast('每个版本至少保留一个培养班型')
      confirmModal('删除培养班型', `确认删除${esc(version.name)}下的<b>${esc(level.name)}</b>？该班型的课程调整与班级归属将一并移除，删除后不可恢复。`, '确认删除', () => {
        version.levels = version.levels.filter((l) => l.id !== level.id)
        if (state.levelId === level.id) state.levelId = version.levels[0].id
        openModal(managerModal(), true)
        persistSyncState()
        refreshRegions()
        emitChange({ reason: 'level-deleted' })
        toast(`已删除培养班型：${level.name}`)
      }, managerModal)
    },
    'vn-add-row': () => { syncDraft(); state.modal.draft.levels.push({ name: '', type: '普通班', quota: '' }); renderModal() },
    'vn-del-row': (el) => { syncDraft(); state.modal.draft.levels.splice(Number(el.dataset.index), 1); renderModal() },
    'set-view': (el) => { state.view = el.dataset.view; refreshRegions(['courses']) },
    'toggle-cat': (el) => {
      const id = el.dataset.id
      const isTerm = id.startsWith('term-')
      const open = isTerm ? state.expanded[id] !== false : !!state.expanded[id]
      state.expanded[id] = !open
      persistSyncState()
      refreshRegions(['courses'])
    },
    'apply-search': () => {
      const inputEl = document.querySelector('[data-tpl-input="query"]')
      state.query = inputEl ? inputEl.value : state.query
      refreshRegions(['courses'])
    },
    'clear-filters': () => { state.query = ''; state.catFilter = ''; state.termFilter = ''; refreshRegions(['courses']) },
    'open-course-add': (el) => {
      const leaves = leafCats()
      const catId = el.dataset.cat && leaves.some((c) => c.id === el.dataset.cat) ? el.dataset.cat : (state.catFilter && leaves.some((c) => c.id === state.catFilter) ? state.catFilter : leaves[0].id)
      openModal({ kind: 'course-form', mode: 'add', title: `添加课程 · ${currentLevel().name}`, size: 'md', submitLabel: '添加',
        draft: { name: '', code: '', credit: '2', term: '第1学期', catId, team: '建筑工程学院', ai: '', goals: '3', scope: 'level', src: '' } })
    },
    'open-course-edit': (el) => {
      const course = levelCourses().find((c) => c.code === el.dataset.code)
      if (!course) return
      openModal({ kind: 'course-form', mode: 'edit', title: `编辑课程 · ${course.name}`, size: 'md', submitLabel: '保存',
        draft: { name: course.name, code: course.code, credit: course.credit, term: course.term, catId: leafCats().some((c) => c.id === course.catId) ? course.catId : UNCAT, team: course.team, ai: course.ai, goals: course.goals, scope: 'level', src: course.src } })
    },
    'open-course-remove': (el) => {
      const level = currentLevel()
      const course = levelCourses(level).find((c) => c.code === el.dataset.code)
      if (!course) return
      confirmModal('移除课程', `确认从<b>${esc(level.name)}</b>移除「${esc(course.name)}」？${course.src === 'added' ? '该课程为本班型新增，移除后需重新添加。' : '其他培养班型不受影响，可在“已移除”中恢复。'}`, '确认移除', () => {
        if (course.src === 'added') level.added = level.added.filter((c) => c.code !== course.code)
        else { level.removed.push(course.code); delete level.overrides[course.code] }
        closeModal()
        refreshRegions(['courses'])
        toast(`已从${level.name}移除：${course.name}`)
      })
    },
    'open-removed': () => openModal({ kind: 'removed-list', title: `已移除课程 · ${currentLevel().name}`, size: 'md' }),
    'restore-course': (el) => {
      const level = currentLevel()
      level.removed = level.removed.filter((code) => code !== el.dataset.code)
      refreshRegions(['courses'])
      if (level.removed.length) renderModal()
      else closeModal()
      toast('已恢复课程')
    },
    'open-cat-menu': (el) => {
      const rect = el.getBoundingClientRect()
      state.catMenu = state.catMenu && state.catMenu.id === el.dataset.id ? null : { id: el.dataset.id, x: rect.right, y: rect.bottom }
      focusOrigin = el
      renderMenu()
    },
    'open-cat-rename': (el) => {
      const { cat } = findCat(el.dataset.id)
      openModal({ kind: 'cat-form', mode: 'rename', title: '编辑课程分类', size: 'sm', draft: { id: cat.id, name: cat.name, color: cat.color } })
    },
    'open-cat-sub': (el) => {
      const { cat } = findCat(el.dataset.id)
      openModal({ kind: 'cat-form', mode: 'sub', title: `新建二级分类 · ${cat.name}`, size: 'sm', draft: { level: '2', parent: cat.id, name: '', color: COLORS[(cat.children || []).length % COLORS.length][0] } })
    },
    'open-cat-new': () => {
      const firstParent = state.categories.find((c) => c.id !== UNCAT)
      openModal({ kind: 'cat-form', mode: 'new', title: '新建课程分类', size: 'sm', draft: { level: '1', parent: firstParent ? firstParent.id : '', name: '', color: 'blue' } })
    },
    'open-cat-delete': (el) => {
      const { cat, parent } = findCat(el.dataset.id)
      const ids = new Set(catIdsUnder(cat.id))
      const count = state.courses.filter((c) => ids.has(c.catId)).length
      confirmModal('删除课程分类', `确认删除「${esc(parent ? `${parent.name} / ` : '')}${esc(cat.name)}」？${(cat.children || []).length ? `其下 ${(cat.children || []).length} 个二级分类将一并删除，` : ''}分类内 ${count} 门课程将移入「未分类」。`, '确认删除', () => {
        ensureUncat()
        if (parent) {
          parent.children = parent.children.filter((c) => c.id !== cat.id)
          // 父级只剩空时，课程挂回父级
          reassignCats(ids, parent.children.length ? UNCAT : parent.id)
        } else {
          state.categories = state.categories.filter((c) => c.id !== cat.id)
          reassignCats(ids, UNCAT)
        }
        if (state.catFilter && ids.has(state.catFilter)) state.catFilter = ''
        closeModal()
        refreshRegions(['courses'])
        toast(`已删除分类：${cat.name}`)
      })
    },
    'pick-color': (el) => { syncDraft(); state.modal.draft.color = el.dataset.color; renderModal() },
    'modal-submit': submitModal,
    'modal-cancel': backOrClose,
    'modal-close': closeModal
  }

  const onRerenderField = () => {
    syncDraft()
    const modal = state.modal
    if (modal && modal.kind === 'version-new') {
      const d = modal.draft
      if (d.grade && (!d.name || /^\d{4}版本$/.test(d.name))) d.name = `${d.grade.slice(0, 4)}版本`
      if (d.copyFrom !== d.lastCopy) {
        const source = state.versions.find((v) => v.id === d.copyFrom)
        if (source) d.levels = source.levels.map((l) => ({ name: l.name, type: l.type, quota: String(l.quota), sourceId: l.id }))
        d.lastCopy = d.copyFrom
      }
    }
    renderModal()
  }

  const install = () => {
    if (typeof document === 'undefined' || typeof document.addEventListener !== 'function' || install.done) return
    install.done = true
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null
      if (!target) return
      const actionEl = target.closest('[data-tpl-action]')
      if (state.versionMenu && !target.closest('.tpl-version')) {
        state.versionMenu = false
        refreshRegions(['sidebar'])
      }
      if (state.catMenu && !target.closest('.tpl-menu') && !(actionEl && actionEl.dataset.tplAction === 'open-cat-menu')) {
        state.catMenu = null
        renderMenu()
      }
      if (!actionEl) {
        if (target.hasAttribute('data-tpl-mask')) closeModal()
        return
      }
      if (actionEl.disabled) return
      const handler = actions[actionEl.dataset.tplAction]
      if (!handler) return
      event.preventDefault()
      handler(actionEl, event)
    })
    document.addEventListener('change', (event) => {
      const target = event.target instanceof Element ? event.target : null
      if (!target) return
      const key = target.getAttribute('data-tpl-change')
      if (key) {
        state[key] = target.value
        refreshRegions(['courses'])
        return
      }
      if (target.hasAttribute('data-tpl-rerender') && target.closest('.tpl-overlay')) onRerenderField()
    })
    document.addEventListener('keydown', (event) => {
      const target = event.target instanceof Element ? event.target : null
      if (event.key === 'Enter' && target && target.matches('[data-tpl-input="query"]')) {
        event.preventDefault()
        state.query = target.value
        refreshRegions(['courses'])
        requestAnimationFrame(() => {
          const next = document.querySelector('[data-tpl-input="query"]')
          if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length) }
        })
        return
      }
      if (event.key === 'Enter' && state.modal && target && target.closest('.tpl-modal') && target.matches('input:not([type="radio"])')) {
        event.preventDefault()
        submitModal()
        return
      }
      if (event.key !== 'Escape') return
      if (state.catMenu) { state.catMenu = null; renderMenu(); if (focusOrigin && focusOrigin.isConnected) focusOrigin.focus(); return }
      if (state.modal) { event.stopPropagation(); backOrClose(); return }
      if (state.versionMenu) { state.versionMenu = false; refreshRegions(['sidebar']); document.querySelector('.tpl-version-btn')?.focus() }
    }, true)
    // 弹窗打开时阻止滚轮/触控板滚动穿透到页面
    document.addEventListener('wheel', (event) => {
      if (!state.modal) return
      const target = event.target instanceof Element ? event.target : null
      if (!target || !target.closest('.tpl-modal-body')) event.preventDefault()
    }, { passive: false })
  }

  restoreSyncState()
  install()

  const buildCourseWorkspaceUrl = () => {
    const baseHref = typeof window !== 'undefined' && window.location ? window.location.href : 'file:///index.html'
    const url = new URL('../ai-course/index.html', baseHref)
    url.hash = 'workspace'
    return url.toString()
  }

  const buildCourseGoalsUrl = (triggerEl, options = {}) => {
    const baseHref = typeof window !== 'undefined' && window.location ? window.location.href : 'file:///index.html'
    const url = new URL('../ai-course/index.html', baseHref)
    const ds = triggerEl?.dataset || {}
    const version = options.version || currentVersion()?.name || '2026版本'
    const level = options.level || currentLevel()?.name || '普通班'
    const params = new URLSearchParams()
    const entries = {
      course: options.course || ds.courseName || '',
      code: options.code || ds.courseCode || '',
      team: options.team || ds.courseTeam || '',
      credit: options.credit || ds.courseCredit || '',
      term: options.term || ds.courseTerm || '',
      cat: options.cat || ds.courseCat || '',
      goals: options.goals || ds.courseGoals || '',
      plan: options.plan || '智能建造工程专业培养方案',
      version,
      level
    }
    Object.entries(entries).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        params.set(key, String(value).trim())
      }
    })
    url.hash = `course-admin/objectives?${params.toString()}`
    return url.toString()
  }

  global.TalentPlanLevels = {
    setCourses,
    sidebarHtml,
    contextHtml,
    courseHtml,
    refresh: refreshRegions,
    levelCourses,
    termNumbers,
    getState: () => state,
    currentVersion,
    currentLevel,
    syncPublishedPlan,
    buildCourseWorkspaceUrl,
    buildCourseGoalsUrl,
    getSyncedContent: (levelId) => {
      const found = levelId ? findLevel(levelId)?.level : currentLevel()
      return found?.syncedContent || null
    }
  }
})(typeof window !== 'undefined' ? window : globalThis)
