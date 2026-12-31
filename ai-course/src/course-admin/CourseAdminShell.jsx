import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { Modal } from '../components/Modal'
import {
  appendOperationLog,
  buildAiSuggestion,
  buildCourseAdminHash,
  buildCourseDocumentHtml,
  buildCourseJsonExport,
  createPlanData,
  getActivePlanData,
  loadCourseState,
  parseCourseAdminRoute,
  resolvePlanKey,
  saveCourseState,
  syncAssessmentWithObjectives,
  updateActivePlanData
} from './model.mjs'
import { CourseInfoView } from './CourseInfoView'
import { CourseObjectivesView } from './CourseObjectivesView'
import { CourseSyllabusView } from './CourseSyllabusView'
import { CourseAssessmentView } from './CourseAssessmentView'
import { CourseAttainmentView } from './CourseAttainmentView'
import { CourseTeamView } from './CourseTeamView'
import { CourseHistoryView } from './CourseHistoryView'
import { CourseLogsView } from './CourseLogsView'
import { CourseOutcomesView } from './CourseOutcomesView'
import './course-admin.css'

const MENU_GROUPS = [
  {
    title: '基础信息',
    items: [
      { key: 'info', label: '课程信息', icon: 'course-info' }
    ]
  },
  {
    title: '专业建设',
    showPlanCard: true,
    items: [
      { key: 'objectives', label: '课程教学目标', icon: 'target' },
      { key: 'syllabus', label: '教学内容与要求', icon: 'list' },
      { key: 'assessment', label: '课程考核评价', icon: 'star' },
      { key: 'attainment', label: '课程达成度', icon: 'chart' }
    ]
  },
  {
    title: '团队维护',
    items: [
      { key: 'team', label: '课程团队', icon: 'users' },
      { key: 'history', label: '建设历程', icon: 'history' },
      { key: 'logs', label: '操作日志', icon: 'clock' },
      { key: 'outcomes', label: '课程成果', icon: 'award' }
    ]
  }
]

const EXPORT_MODULES = [
  { key: 'info', label: '课程信息' },
  { key: 'objectives', label: '课程教学目标' },
  { key: 'syllabus', label: '教学内容与要求' },
  { key: 'assessment', label: '课程考核评价' },
  { key: 'attainment', label: '课程达成度' },
  { key: 'team', label: '课程团队' },
  { key: 'history', label: '建设历程' },
  { key: 'outcomes', label: '课程成果' }
]

export function CourseAdminShell({ onNotice }) {
  const [route, setRoute] = useState(() => parseCourseAdminRoute(location.hash))
  const [courseState, setCourseState] = useState(() => loadCourseState(route.params))
  const [collapsed, setCollapsed] = useState(false)

  // 培养方案版本切换弹层
  const [tpOpen, setTpOpen] = useState(false)
  const [tpPos, setTpPos] = useState({ left: 80, top: 150 })
  const [tpDraftPlan, setTpDraftPlan] = useState(courseState.meta.activePlanName)
  const [tpDraftVersion, setTpDraftVersion] = useState(courseState.meta.activeVersionName)
  const tpRef = useRef(null)

  // 智能导入与数据下载弹窗
  const [importOpen, setImportOpen] = useState(false)
  const [importFile, setImportFile] = useState(null)
  const [importPlan, setImportPlan] = useState(courseState.meta.activePlanName)
  const [importVersion, setImportVersion] = useState(courseState.meta.activeVersionName)
  const [importPreview, setImportPreview] = useState(null)

  const [exportOpen, setExportOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState('doc')
  const [exportSelected, setExportSelected] = useState(['info', 'objectives', 'syllabus', 'assessment'])

  useEffect(() => {
    const sync = () => {
      const nextRoute = parseCourseAdminRoute(location.hash)
      if (!nextRoute.isCourseAdmin) return
      setRoute(nextRoute)
      if (nextRoute.params.code && nextRoute.params.code !== courseState.meta.courseCode) {
        const nextState = loadCourseState(nextRoute.params)
        setCourseState(nextState)
      }
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [courseState.meta.courseCode])

  useEffect(() => {
    const prevTitle = document.title
    document.title = `${courseState.info.basic.nameZh} · 课程管理`
    return () => { document.title = prevTitle }
  }, [courseState.info.basic.nameZh])

  useEffect(() => {
    if (!tpOpen) return undefined
    const onDown = (event) => {
      if (tpRef.current && !tpRef.current.contains(event.target) && !event.target.closest?.('[data-tp-trigger]')) {
        setTpOpen(false)
      }
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [tpOpen])

  const commitState = (updater, noticeText) => {
    setCourseState((prev) => {
      const next = updater(prev)
      saveCourseState(next, route.params.code || next.meta.courseCode)
      return next
    })
    if (noticeText) onNotice?.(noticeText)
  }

  const navigateSection = (sectionKey) => {
    const nextHash = buildCourseAdminHash(sectionKey, route.params)
    history.replaceState(null, '', location.pathname + location.search + nextHash)
    setRoute((prev) => ({ ...prev, section: sectionKey }))
  }

  const openTpPopover = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    setTpPos({
      left: Math.min(rect.left, window.innerWidth - 324),
      top: Math.min(rect.bottom + 8, window.innerHeight - 250)
    })
    setTpDraftPlan(courseState.meta.activePlanName)
    setTpDraftVersion(courseState.meta.activeVersionName)
    setTpOpen((prev) => !prev)
  }

  const confirmTpSwitch = () => {
    const pKey = resolvePlanKey(tpDraftPlan, tpDraftVersion)
    commitState((prev) => {
      const hasData = Boolean(prev.planDataMap[pKey])
      const nextMap = hasData
        ? prev.planDataMap
        : {
            ...prev.planDataMap,
            [pKey]: createPlanData({
              courseName: prev.info.basic.nameZh,
              courseCode: prev.info.basic.code,
              cat: prev.info.fit.courseType,
              totalHours: prev.info.basic.totalHours,
              goalCount: 2,
              team: prev.info.ext.college
            })
          }
      const switched = {
        ...prev,
        meta: {
          ...prev.meta,
          activePlanName: tpDraftPlan,
          activeVersionName: tpDraftVersion
        },
        planDataMap: nextMap
      }
      return appendOperationLog(switched, {
        action: '编辑',
        module: '培养方案版本',
        summary: `切换至「${tpDraftPlan} / ${tpDraftVersion}」`,
        detail: {
          before: `${prev.meta.activePlanName} / ${prev.meta.activeVersionName}`,
          after: `${tpDraftPlan} / ${tpDraftVersion}`
        }
      })
    }, `已切换至 ${tpDraftVersion}`)
    setTpOpen(false)
  }

  const activePlanData = getActivePlanData(courseState)
  const selectedPlanObj = courseState.planCatalog.find((p) => p.name === tpDraftPlan) || courseState.planCatalog[0]
  const importPlanObj = courseState.planCatalog.find((p) => p.name === importPlan) || courseState.planCatalog[0]

  const handleSaveInfo = (nextInfo, summary) => {
    commitState((prev) => {
      const updated = {
        ...prev,
        info: nextInfo,
        meta: { ...prev.meta, courseCode: nextInfo.basic.code || prev.meta.courseCode }
      }
      return appendOperationLog(updated, {
        action: '编辑',
        module: '课程信息',
        summary,
        detail: {
          before: `${prev.info.basic.nameZh}（${prev.info.basic.code}，${prev.info.basic.credit}学分/${prev.info.basic.totalHours}学时）`,
          after: `${nextInfo.basic.nameZh}（${nextInfo.basic.code}，${nextInfo.basic.credit}学分/${nextInfo.basic.totalHours}学时）`
        }
      })
    }, '课程信息已保存')
  }

  const handleSaveObjectives = (nextObjectives) => {
    commitState((prev) => {
      const prevPlan = getActivePlanData(prev)
      const prevCount = prevPlan.objectives.length
      const nextCount = nextObjectives.length
      const action = nextCount > prevCount ? '新增' : nextCount < prevCount ? '删除' : '编辑'
      const updated = updateActivePlanData(prev, (p) => ({
        ...p,
        objectives: nextObjectives,
        assessment: syncAssessmentWithObjectives(p.assessment, nextObjectives)
      }))
      return appendOperationLog(updated, {
        action,
        module: '课程目标',
        summary: action === '新增'
          ? `新增了 ${nextCount - prevCount} 个课程目标`
          : action === '删除'
            ? `删除了 ${prevCount - nextCount} 个课程目标`
            : `更新了 ${nextCount} 个课程目标内容`,
        detail: {
          before: `课程目标共 ${prevCount} 条：${prevPlan.objectives.map((o) => o.name).join('、')}`,
          after: `课程目标共 ${nextCount} 条：${nextObjectives.map((o) => o.name).join('、')}`
        }
      })
    }, '课程目标已保存')
  }

  const handleSaveObjectiveCols = (cols) => {
    commitState((prev) => {
      const updated = updateActivePlanData(prev, (p) => ({ ...p, objectiveColumns: cols }))
      return appendOperationLog(updated, {
        action: '编辑',
        module: '课程目标',
        summary: '调整课程目标表头显示设置'
      })
    }, '表头设置已更新')
  }

  const handleSaveSyllabus = (nextSyllabus) => {
    commitState((prev) => {
      const prevPlan = getActivePlanData(prev)
      const updated = updateActivePlanData(prev, (p) => ({ ...p, syllabus: nextSyllabus }))
      return appendOperationLog(updated, {
        action: prevPlan.syllabus.length === 0 && nextSyllabus.length > 0 ? '新增' : '编辑',
        module: '教学内容与要求',
        summary: `保存教学大纲（共 ${nextSyllabus.length} 个教学单元）`,
        detail: {
          before: `${prevPlan.syllabus.length} 个单元`,
          after: `${nextSyllabus.length} 个单元，合计 ${nextSyllabus.reduce((s, x) => s + (Number(x.hours) || 0), 0)} 学时`
        }
      })
    }, '教学大纲已保存')
  }

  const handleSaveSyllabusCols = (cols) => {
    commitState((prev) => {
      const updated = updateActivePlanData(prev, (p) => ({ ...p, syllabusColumns: cols }))
      return appendOperationLog(updated, {
        action: '编辑',
        module: '教学内容与要求',
        summary: '调整教学大纲表头设置'
      })
    }, '大纲表头设置已更新')
  }

  const handleSaveAssessment = (nextAssessment, summary) => {
    commitState((prev) => {
      const updated = updateActivePlanData(prev, (p) => ({ ...p, assessment: nextAssessment }))
      return appendOperationLog(updated, {
        action: '编辑',
        module: '课程目标评价方式',
        summary,
        detail: {
          before: `方式${getActivePlanData(prev).assessment.mode}，${getActivePlanData(prev).assessment.modules.length} 个考核模块`,
          after: `方式${nextAssessment.mode}，${nextAssessment.modules.length} 个考核模块`
        }
      })
    }, '课程考核评价已保存')
  }

  const handleSaveAttainment = (nextAttainment, summary) => {
    commitState((prev) => {
      const updated = updateActivePlanData(prev, (p) => ({ ...p, attainment: nextAttainment }))
      return appendOperationLog(updated, {
        action: '编辑',
        module: '课程达成度',
        summary
      })
    }, summary)
  }

  const handleSaveTeam = (nextTeam, action, summary) => {
    commitState((prev) => appendOperationLog({ ...prev, team: nextTeam }, {
      action,
      module: '课程团队',
      summary
    }), '课程团队已更新')
  }

  const handleSaveHistory = (nextHistory, action, summary) => {
    commitState((prev) => appendOperationLog({ ...prev, history: nextHistory }, {
      action,
      module: '建设历程',
      summary
    }), '建设历程已保存')
  }

  const handleSaveOutcomes = (nextOutcomes, action, summary) => {
    commitState((prev) => appendOperationLog({ ...prev, outcomes: nextOutcomes }, {
      action,
      module: '课程成果',
      summary
    }), '课程成果已保存')
  }

  const startSmartParse = () => {
    if (!importFile) {
      onNotice?.('请先选择需要解析的课程文件')
      return
    }
    const parsedObjectives = buildAiSuggestion('objectives', courseState)
    const parsedSyllabus = buildAiSuggestion('syllabus', courseState)
    setImportPreview({ objectives: parsedObjectives, syllabus: parsedSyllabus, fileName: importFile.name })
  }

  const applySmartImport = () => {
    if (!importPreview) return
    const pKey = resolvePlanKey(importPlan, importVersion)
    commitState((prev) => {
      const current = prev.planDataMap[pKey] || createPlanData({
        courseName: prev.info.basic.nameZh,
        courseCode: prev.info.basic.code,
        cat: prev.info.fit.courseType,
        totalHours: prev.info.basic.totalHours,
        goalCount: importPreview.objectives.length,
        team: prev.info.ext.college
      })
      const nextPlan = {
        ...current,
        objectives: importPreview.objectives,
        syllabus: importPreview.syllabus,
        assessment: syncAssessmentWithObjectives(current.assessment, importPreview.objectives)
      }
      const nextState = {
        ...prev,
        meta: { ...prev.meta, activePlanName: importPlan, activeVersionName: importVersion },
        planDataMap: { ...prev.planDataMap, [pKey]: nextPlan }
      }
      return appendOperationLog(nextState, {
        action: '新增',
        module: '智能导入',
        summary: `从「${importPreview.fileName}」解析导入 ${importPreview.objectives.length} 条目标与 ${importPreview.syllabus.length} 个大纲单元`
      })
    }, '已完成智能导入并写入当前培养方案版本')
    setImportOpen(false)
    setImportFile(null)
    setImportPreview(null)
    navigateSection('objectives')
  }

  const performDownload = () => {
    if (!exportSelected.length) {
      onNotice?.('请至少选择一个导出模块')
      return
    }
    const isJson = exportFormat === 'json'
    const content = isJson
      ? buildCourseJsonExport(courseState, exportSelected)
      : buildCourseDocumentHtml(courseState, exportSelected)
    const mime = isJson ? 'application/json;charset=utf-8' : 'application/msword;charset=utf-8'
    const ext = isJson ? 'json' : 'doc'
    const url = URL.createObjectURL(new Blob([content], { type: mime }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${courseState.info.basic.nameZh}-${courseState.meta.activeVersionName}.${ext}`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setExportOpen(false)
    onNotice?.('课程档案已生成下载')
  }

  const shortEditTime = String(courseState.meta.lastEditedAt || '').slice(0, 16)

  return (
    <div className="course-admin-shell">
      <aside className={`ca-sidebar ${collapsed ? 'is-collapsed' : ''}`} aria-label="课程管理导航">
        <div className="ca-brand">
          <div className="ca-course-cover" title={courseState.info.basic.nameZh}>
            <Icon name="book" size={18} />
          </div>
          {!collapsed && (
            <div className="ca-course-meta">
              <div className="ca-course-name" title={courseState.info.basic.nameZh}>{courseState.info.basic.nameZh}</div>
              <div className="ca-course-code">{courseState.info.basic.code}</div>
            </div>
          )}
          <button
            type="button"
            className="ca-collapse-btn"
            aria-label={collapsed ? '展开侧栏' : '收起侧栏'}
            title={collapsed ? '展开' : '收起'}
            onClick={() => setCollapsed((prev) => !prev)}
          >
            <Icon name="collapse" size={15} />
          </button>
        </div>

        <nav className="ca-menu">
          {MENU_GROUPS.map((group) => (
            <div key={group.title} className="ca-menu-group">
              <div className="ca-group-title">{group.title}</div>

              {group.showPlanCard && !collapsed && (
                <div className="ca-tp-wrap">
                  <button
                    type="button"
                    className="ca-tp-card"
                    data-tp-trigger
                    aria-haspopup="dialog"
                    aria-expanded={tpOpen}
                    onClick={openTpPopover}
                    title={`${courseState.meta.activePlanName} · ${courseState.meta.activeVersionName}`}
                  >
                    <span className="ca-tp-name">{courseState.meta.activePlanName}</span>
                    <span className="ca-tp-version">{courseState.meta.activeVersionName}</span>
                  </button>
                </div>
              )}

              {group.items.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  title={item.label}
                  className={`ca-menu-item ${route.section === item.key ? 'active' : ''}`}
                  aria-current={route.section === item.key ? 'page' : undefined}
                  onClick={() => navigateSection(item.key)}
                >
                  <Icon name={item.icon} size={17} />
                  <span className="ca-menu-label">{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="ca-sidebar-footer">
          <div className="ca-footer-actions">
            <button
              type="button"
              className="ca-footer-btn"
              title="智能导入"
              onClick={() => {
                setImportPlan(courseState.meta.activePlanName)
                setImportVersion(courseState.meta.activeVersionName)
                setImportPreview(null)
                setImportOpen(true)
              }}
            >
              <Icon name="sparkle" size={14} />
              <span>智能导入</span>
            </button>
            <button
              type="button"
              className="ca-footer-btn"
              title="数据下载"
              onClick={() => setExportOpen(true)}
            >
              <Icon name="download" size={14} />
              <span>数据下载</span>
            </button>
          </div>
          <button
            type="button"
            className="ca-edit-meta"
            title={`${courseState.meta.lastEditor} 编辑于${courseState.meta.lastEditedAt}`}
            onClick={() => navigateSection('logs')}
          >
            <span>{courseState.meta.lastEditor} 编辑于{shortEditTime}</span>
            <Icon name="caret-right" size={12} />
          </button>
        </div>
      </aside>

      {route.section === 'info' && (
        <CourseInfoView state={courseState} onSaveInfo={handleSaveInfo} onNotice={onNotice} />
      )}
      {route.section === 'objectives' && (
        <CourseObjectivesView
          state={courseState}
          planData={activePlanData}
          onSaveObjectives={handleSaveObjectives}
          onSaveColumns={handleSaveObjectiveCols}
          onNotice={onNotice}
        />
      )}
      {route.section === 'syllabus' && (
        <CourseSyllabusView
          state={courseState}
          planData={activePlanData}
          onSaveSyllabus={handleSaveSyllabus}
          onSaveColumns={handleSaveSyllabusCols}
          onNotice={onNotice}
        />
      )}
      {route.section === 'assessment' && (
        <CourseAssessmentView
          state={courseState}
          planData={activePlanData}
          onSaveAssessment={handleSaveAssessment}
          onNotice={onNotice}
        />
      )}
      {route.section === 'attainment' && (
        <CourseAttainmentView
          state={courseState}
          planData={activePlanData}
          onSaveAttainment={handleSaveAttainment}
          onNavigateSection={navigateSection}
          onNotice={onNotice}
        />
      )}
      {route.section === 'team' && (
        <CourseTeamView state={courseState} onSaveTeam={handleSaveTeam} onNotice={onNotice} />
      )}
      {route.section === 'history' && (
        <CourseHistoryView state={courseState} onSaveHistory={handleSaveHistory} onNotice={onNotice} />
      )}
      {route.section === 'logs' && <CourseLogsView state={courseState} />}
      {route.section === 'outcomes' && (
        <CourseOutcomesView state={courseState} onSaveOutcomes={handleSaveOutcomes} onNotice={onNotice} />
      )}

      {tpOpen && (
        <div
          ref={tpRef}
          className="ca-tp-popover"
          role="dialog"
          aria-label="请选择培养方案版本"
          style={{ left: tpPos.left, top: tpPos.top }}
        >
          <h4>请选择培养方案版本</h4>
          <label>
            培养方案
            <select
              value={tpDraftPlan}
              onChange={(e) => {
                const nextPlanName = e.target.value
                setTpDraftPlan(nextPlanName)
                const matched = courseState.planCatalog.find((p) => p.name === nextPlanName)
                if (matched?.versions?.length) setTpDraftVersion(matched.versions[0])
              }}
            >
              {courseState.planCatalog.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
            </select>
          </label>
          <label>
            方案版本
            <select value={tpDraftVersion} onChange={(e) => setTpDraftVersion(e.target.value)}>
              {(selectedPlanObj?.versions || []).map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </label>
          <div className="ca-tp-popover-foot">
            <button type="button" className="ca-btn mini" onClick={() => setTpOpen(false)}>取消</button>
            <button type="button" className="ca-btn primary mini" onClick={confirmTpSwitch}>确定</button>
          </div>
        </div>
      )}

      {importOpen && (
        <Modal
          title="智能导入"
          onClose={() => setImportOpen(false)}
          footer={
            <>
              <button type="button" className="ca-btn" onClick={() => setImportOpen(false)}>取消</button>
              {!importPreview ? (
                <button type="button" className="ca-btn primary" onClick={startSmartParse}>开始解析</button>
              ) : (
                <button type="button" className="ca-btn primary" onClick={applySmartImport}>确认导入</button>
              )}
            </>
          }
        >
          <div className="ca-form-stack">
            <label className="ca-upload-zone">
              <Icon name="upload" size={28} style={{ color: '#2166ff' }} />
              <strong>{importFile ? importFile.name : '点击上传或拖拽文件至此，AI自动解析并输出规范化数据'}</strong>
              <small>支持 pdf、doc、docx、jpg、jpeg、png 格式</small>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    setImportFile(file)
                    setImportPreview(null)
                  }
                }}
              />
            </label>

            <p style={{ fontSize: 12.5, color: '#7c89a3' }}>课程目标需要关联具体培养方案，请选择</p>
            <div className="ca-form-grid2">
              <select
                className="ca-select"
                aria-label="选择培养方案"
                value={importPlan}
                onChange={(e) => {
                  setImportPlan(e.target.value)
                  const p = courseState.planCatalog.find((x) => x.name === e.target.value)
                  if (p?.versions?.length) setImportVersion(p.versions[0])
                }}
              >
                {courseState.planCatalog.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
              </select>
              <select
                className="ca-select"
                aria-label="选择方案版本"
                value={importVersion}
                onChange={(e) => setImportVersion(e.target.value)}
              >
                {(importPlanObj?.versions || []).map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            {importPreview && (
              <div style={{ padding: 12, borderRadius: 6, background: '#f4f8ff', border: '1px solid #d7e4ff', fontSize: 13 }}>
                <strong>解析完成：</strong>
                <span style={{ marginLeft: 6 }}>
                  提取到 {importPreview.objectives.length} 条课程目标、{importPreview.syllabus.length} 个教学大纲单元，确认后将写入「{importPlan} / {importVersion}」。
                </span>
              </div>
            )}
          </div>
        </Modal>
      )}

      {exportOpen && (
        <Modal
          title="数据下载"
          onClose={() => setExportOpen(false)}
          footer={
            <>
              <button type="button" className="ca-btn" onClick={() => setExportOpen(false)}>取消</button>
              <button type="button" className="ca-btn primary" onClick={performDownload}>确认下载</button>
            </>
          }
        >
          <div className="ca-form-stack">
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>选择导出模块</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                {EXPORT_MODULES.map((m) => {
                  const checked = exportSelected.includes(m.key)
                  return (
                    <label key={m.key} className="ca-tag-option" style={{ border: '1px solid #e6ebf5', padding: '7px 10px' }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => setExportSelected((prev) => (
                          checked ? prev.filter((k) => k !== m.key) : [...prev, m.key]
                        ))}
                      />
                      <span>{m.label}</span>
                    </label>
                  )
                })}
              </div>
            </div>
            <div className="ca-form-field">
              <label>导出格式</label>
              <select className="ca-select" value={exportFormat} onChange={(e) => setExportFormat(e.target.value)}>
                <option value="doc">Word 兼容文档（.doc）</option>
                <option value="json">结构化档案（.json）</option>
              </select>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
