import { useEffect, useState } from 'react'
import { Icon } from '../components/Icon'
import { Modal } from '../components/Modal'
import {
  DEFAULT_ASSESSMENT_MODULES,
  buildAiSuggestion,
  computeAssessmentSummary,
  objectiveStyle
} from './model.mjs'

export function CourseAssessmentView({ state, planData, onSaveAssessment, onNotice }) {
  const [activeTab, setActiveTab] = useState('matrix') // matrix | criteria
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(() => structuredClone(planData.assessment))
  const [modModalOpen, setModModalOpen] = useState(false)
  const [customModName, setCustomModName] = useState('')
  const [explainOpen, setExplainOpen] = useState(false)
  const [switchOpen, setSwitchOpen] = useState(false)
  const [clearOpen, setClearOpen] = useState(false)

  useEffect(() => {
    setEditing(false)
    setDraft(structuredClone(planData.assessment))
  }, [state.meta.activePlanName, state.meta.activeVersionName])

  useEffect(() => {
    if (!editing) setDraft(structuredClone(planData.assessment))
  }, [planData.assessment, editing])

  const objectives = planData.objectives || []
  const current = editing ? draft : planData.assessment
  const summary = computeAssessmentSummary(current, objectives)

  const startEdit = () => {
    setDraft(structuredClone(planData.assessment))
    setEditing(true)
  }

  const handleSave = () => {
    if (activeTab === 'matrix' && !summary.valid) {
      onNotice?.(summary.errors[0] || '请检查考核权重与分配比例')
      return
    }
    const label = activeTab === 'matrix'
      ? `修改评价矩阵（方式${draft.mode}）`
      : '更新考核评分标准与满分设置'
    onSaveAssessment(draft, label)
    setEditing(false)
  }

  const updateModuleField = (key, field, value) => {
    setDraft((prev) => ({
      ...prev,
      modules: prev.modules.map((m) => (m.key === key ? { ...m, [field]: value } : m))
    }))
  }

  const updateMode1Cell = (modKey, objId, value) => {
    const numVal = value === '' ? 0 : Math.max(0, Math.min(100, Number(value) || 0))
    setDraft((prev) => ({
      ...prev,
      mode1Matrix: {
        ...prev.mode1Matrix,
        [modKey]: {
          ...(prev.mode1Matrix[modKey] || {}),
          [objId]: numVal
        }
      }
    }))
  }

  const updateMode2Weight = (objId, value) => {
    const numVal = value === '' ? 0 : Math.max(0, Math.min(100, Number(value) || 0))
    setDraft((prev) => ({
      ...prev,
      objectiveWeights: {
        ...prev.objectiveWeights,
        [objId]: numVal
      }
    }))
  }

  const updateMode2Cell = (objId, modKey, value) => {
    const numVal = value === '' ? 0 : Math.max(0, Math.min(100, Number(value) || 0))
    setDraft((prev) => ({
      ...prev,
      mode2Matrix: {
        ...prev.mode2Matrix,
        [objId]: {
          ...(prev.mode2Matrix[objId] || {}),
          [modKey]: numVal
        }
      }
    }))
  }

  const toggleModuleInDraft = (modDef) => {
    setDraft((prev) => {
      const exists = prev.modules.some((m) => m.key === modDef.key)
      if (exists) {
        if (prev.modules.length <= 1) return prev
        const nextMods = prev.modules.filter((m) => m.key !== modDef.key)
        return { ...prev, modules: nextMods }
      }
      const nextMod = {
        key: modDef.key,
        name: modDef.name,
        weight: 0,
        fullScore: 100,
        criteria: `依据《${state.info.basic.nameZh}》课程目标与${modDef.name}要求进行评定。`
      }
      const nextM1 = { ...prev.mode1Matrix }
      nextM1[modDef.key] = {}
      objectives.forEach((o, i) => { nextM1[modDef.key][o.id] = i === 0 ? 100 : 0 })
      const nextM2 = structuredClone(prev.mode2Matrix)
      objectives.forEach((o) => {
        if (!nextM2[o.id]) nextM2[o.id] = {}
        nextM2[o.id][modDef.key] = 0
      })
      return {
        ...prev,
        modules: [...prev.modules, nextMod],
        mode1Matrix: nextM1,
        mode2Matrix: nextM2
      }
    })
  }

  const addCustomModule = () => {
    const name = customModName.trim()
    if (!name) return
    const key = `custom_${Date.now().toString(36)}`
    toggleModuleInDraft({ key, name })
    setCustomModName('')
  }

  const confirmSwitchMode = () => {
    setDraft((prev) => ({ ...prev, mode: prev.mode === 1 ? 2 : 1 }))
    setSwitchOpen(false)
    onNotice?.(`已切换为方式${draft.mode === 1 ? 2 : 1}，请核对权重合计后保存`)
  }

  const confirmClearAll = () => {
    setDraft((prev) => {
      const nextMods = prev.modules.map((m) => ({
        ...m,
        weight: m.key === 'exam' ? 100 : 0
      }))
      const nextM1 = {}
      nextMods.forEach((m) => {
        nextM1[m.key] = {}
        objectives.forEach((o, i) => { nextM1[m.key][o.id] = m.key === 'exam' && i === 0 ? 100 : 0 })
      })
      const nextObjW = {}
      const nextM2 = {}
      objectives.forEach((o, i) => {
        nextObjW[o.id] = i === 0 ? 100 : 0
        nextM2[o.id] = {}
        nextMods.forEach((m) => { nextM2[o.id][m.key] = m.key === 'exam' ? 100 : 0 })
      })
      return { ...prev, modules: nextMods, mode1Matrix: nextM1, objectiveWeights: nextObjW, mode2Matrix: nextM2 }
    })
    setClearOpen(false)
    onNotice?.('已清空非期末考试模块设置')
  }

  const aiFillCriteria = () => {
    const suggestions = buildAiSuggestion('criteria', state)
    setDraft((prev) => ({
      ...prev,
      modules: prev.modules.map((m) => {
        const hit = suggestions.find((s) => s.key === m.key)
        return hit ? { ...m, criteria: hit.criteria, fullScore: hit.fullScore } : m
      })
    }))
    setEditing(true)
    onNotice?.('已补充评分标准建议，请核对后保存')
  }

  const supportedObjectives = (modKey) => objectives.filter((_, idx) => {
    const oid = objectives[idx].id
    if (current.mode === 1) return (Number(current.mode1Matrix?.[modKey]?.[oid]) || 0) > 0
    return (Number(current.mode2Matrix?.[oid]?.[modKey]) || 0) > 0
  })

  return (
    <div className="ca-main">
      <header className="ca-topbar">
        <div className="ca-topbar-left">
          {!editing ? (
            <div className="ca-tabs" role="tablist" aria-label="课程考核评价">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'matrix'}
                className={`ca-tab ${activeTab === 'matrix' ? 'active' : ''}`}
                onClick={() => setActiveTab('matrix')}
              >
                评价方式
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'criteria'}
                className={`ca-tab ${activeTab === 'criteria' ? 'active' : ''}`}
                onClick={() => setActiveTab('criteria')}
              >
                评分标准
              </button>
            </div>
          ) : (
            <h1 className="ca-page-title">
              {activeTab === 'matrix' ? '编辑评价方式' : '编辑评分标准'}
            </h1>
          )}
        </div>

        <div className="ca-topbar-actions">
          {!editing ? (
            <button type="button" className="ca-btn" onClick={startEdit}>
              <Icon name="edit" size={14} />编辑
            </button>
          ) : (
            <>
              {activeTab === 'criteria' && (
                <button type="button" className="ca-btn soft" onClick={aiFillCriteria}>
                  <Icon name="sparkle" size={14} />AI帮写
                </button>
              )}
              <button type="button" className="ca-btn" onClick={() => { setDraft(structuredClone(planData.assessment)); setEditing(false) }}>
                取消
              </button>
              <button type="button" className="ca-btn primary" onClick={handleSave}>保存</button>
            </>
          )}
        </div>
      </header>

      <div className="ca-body">
        {activeTab === 'matrix' ? (
          <section className="ca-card">
            {editing && (
              <div className="ca-matrix-toolbar">
                <div className="ca-matrix-toolbar-left">
                  <span className="ca-mode-badge">正在使用方式{draft.mode}</span>
                  <button type="button" className="ca-btn mini" onClick={() => setExplainOpen(true)}>
                    <Icon name="info" size={14} />计算说明
                  </button>
                  <button type="button" className="ca-btn mini" onClick={() => setSwitchOpen(true)}>
                    <Icon name="swap" size={14} />切换
                  </button>
                  <button type="button" className="ca-btn mini danger" onClick={() => setClearOpen(true)}>
                    <Icon name="broom" size={14} />一键清空
                  </button>
                </div>
                <div className="ca-matrix-toolbar-right">
                  <span className={`ca-sum-indicator ${summary.valid ? '' : 'invalid'}`}>
                    {draft.mode === 1
                      ? `考核模块合计占比 = ${summary.moduleWeightSum}%`
                      : `课程目标合计权重 = ${summary.objectiveWeightSum}%`}
                  </span>
                  <button type="button" className="ca-btn mini soft" onClick={() => setModModalOpen(true)}>
                    <Icon name="sliders" size={14} />设置考核模块
                  </button>
                </div>
              </div>
            )}

            {editing && !summary.valid && (
              <div className="ca-matrix-error-banner" role="alert">
                {summary.errors.join('；')}
              </div>
            )}

            <div className="ca-matrix-grid">
              <div className="ca-matrix-col fixed">
                <div className="ca-matrix-head diagonal">
                  <span className="ca-diag-top">考核模块</span>
                  <span className="ca-diag-bottom">课程目标</span>
                </div>
                {objectives.map((obj, idx) => (
                  <div key={obj.id} className="ca-matrix-cell fixed-row">
                    <span className="ca-target-tag" style={objectiveStyle(idx)}>{obj.name}</span>
                    {editing && current.mode === 2 ? (
                      <span className="ca-percent-input">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          aria-label={`${obj.name}总权重`}
                          value={current.objectiveWeights?.[obj.id] ?? 0}
                          onChange={(e) => updateMode2Weight(obj.id, e.target.value)}
                        />
                        <span>%</span>
                      </span>
                    ) : (
                      <strong style={{ color: '#2166ff', fontSize: 13 }}>
                        {summary.computedObjectiveWeights[obj.id] ?? 0} %
                      </strong>
                    )}
                  </div>
                ))}
                <div className={`ca-matrix-cell footer ${editing && current.mode === 2 && Math.abs(summary.objectiveWeightSum - 100) > 0.01 ? 'invalid' : ''}`}>
                  {current.mode === 1 ? '考核分配合计' : `目标合计 ${summary.objectiveWeightSum}%`}
                </div>
              </div>

              {current.modules.map((mod) => {
                const modWeight = current.mode === 1 ? (Number(mod.weight) || 0) : (summary.computedModuleWeights[mod.key] || 0)
                const colSum = summary.moduleColumnTotals[mod.key] ?? 0
                const colInvalid = editing && current.mode === 1 && modWeight > 0 && Math.abs(colSum - 100) > 0.01
                return (
                  <div key={mod.key} className="ca-matrix-col">
                    <div className="ca-matrix-head">
                      <span className="ca-matrix-mod-name">{mod.name}</span>
                      {editing && current.mode === 1 ? (
                        <span className="ca-percent-input">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            aria-label={`${mod.name}模块占比`}
                            value={mod.weight}
                            onChange={(e) => updateModuleField(mod.key, 'weight', e.target.value === '' ? 0 : Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                          />
                          <span>%</span>
                        </span>
                      ) : (
                        <span className={`ca-matrix-mod-weight ${modWeight > 0 ? '' : 'muted'}`}>
                          {modWeight > 0 ? `${modWeight} %` : '-- %'}
                        </span>
                      )}
                    </div>

                    {objectives.map((obj) => {
                      const cellVal = current.mode === 1
                        ? (Number(current.mode1Matrix?.[mod.key]?.[obj.id]) || 0)
                        : (Number(current.mode2Matrix?.[obj.id]?.[mod.key]) || 0)
                      return (
                        <div key={obj.id} className="ca-matrix-cell">
                          {editing ? (
                            <span className="ca-percent-input">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                aria-label={`${mod.name}-${obj.name}占比`}
                                value={cellVal}
                                onChange={(e) => current.mode === 1
                                  ? updateMode1Cell(mod.key, obj.id, e.target.value)
                                  : updateMode2Cell(obj.id, mod.key, e.target.value)}
                              />
                              <span>%</span>
                            </span>
                          ) : (
                            <span>{cellVal > 0 ? `${cellVal} %` : '--'}</span>
                          )}
                        </div>
                      )
                    })}

                    <div className={`ca-matrix-cell footer ${colInvalid ? 'invalid' : ''}`}>
                      {current.mode === 1 ? `${colSum} %` : `${modWeight} %`}
                    </div>
                  </div>
                )
              })}
            </div>

            <p className="ca-matrix-tip">
              {current.mode === 1
                ? '每个启用模块纵向各课程目标占比之和 = 100%，且启用模块占比之和 = 100%'
                : '每个课程目标横向各考核模块占比之和 = 100%，且各课程目标权重之和 = 100%'}
            </p>
          </section>
        ) : (
          <section className="ca-card">
            <div className="ca-table-wrap">
              <table className="ca-table">
                <colgroup>
                  <col style={{ width: 64 }} />
                  <col style={{ width: 150 }} />
                  <col style={{ width: 170 }} />
                  <col />
                  <col style={{ width: 100 }} />
                </colgroup>
                <thead>
                  <tr>
                    <th className="center">序号</th>
                    <th><span className="ca-required">考核内容</span></th>
                    <th className="center">课程目标</th>
                    <th><span className="ca-required">评价标准及方式</span></th>
                    <th className="center">满分</th>
                  </tr>
                </thead>
                <tbody>
                  {current.modules.map((mod, idx) => {
                    const matched = supportedObjectives(mod.key)
                    return (
                      <tr key={mod.key}>
                        <td className="center">{idx + 1}</td>
                        <td><strong>{mod.name}</strong></td>
                        <td className="center">
                          <div className="ca-tag-list">
                            {matched.length ? matched.map((obj) => {
                              const oIdx = objectives.findIndex((o) => o.id === obj.id)
                              return (
                                <span key={obj.id} className="ca-target-tag" style={objectiveStyle(oIdx)}>
                                  {obj.name}
                                </span>
                              )
                            }) : <span style={{ color: '#9aa6bc' }}>—</span>}
                          </div>
                        </td>
                        <td>
                          {editing ? (
                            <textarea
                              className="ca-textarea"
                              value={mod.criteria || ''}
                              placeholder="请输入评价标准及计分方式"
                              onChange={(e) => updateModuleField(mod.key, 'criteria', e.target.value)}
                            />
                          ) : (
                            <div className="ca-target-text">{mod.criteria || ''}</div>
                          )}
                        </td>
                        <td className="center">
                          {editing ? (
                            <input
                              type="number"
                              min="0"
                              className="ca-input"
                              style={{ width: 72, textAlign: 'center' }}
                              value={mod.fullScore}
                              onChange={(e) => updateModuleField(mod.key, 'fullScore', Math.max(0, Number(e.target.value) || 0))}
                            />
                          ) : (
                            <strong>{mod.fullScore}</strong>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {modModalOpen && (
        <Modal
          title="设置考核模块"
          onClose={() => setModModalOpen(false)}
          footer={<button type="button" className="ca-btn primary" onClick={() => setModModalOpen(false)}>完成</button>}
        >
          <div className="ca-form-stack">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
              {DEFAULT_ASSESSMENT_MODULES.map((m) => {
                const checked = draft.modules.some((item) => item.key === m.key)
                return (
                  <label key={m.key} className="ca-tag-option" style={{ border: '1px solid #e6ebf5', padding: '8px 10px' }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleModuleInDraft(m)}
                    />
                    <span>{m.name}</span>
                  </label>
                )
              })}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="ca-input"
                placeholder="输入自定义考核模块名称"
                value={customModName}
                maxLength={16}
                onChange={(e) => setCustomModName(e.target.value)}
              />
              <button type="button" className="ca-btn primary" onClick={addCustomModule}>新增模块</button>
            </div>
          </div>
        </Modal>
      )}

      {explainOpen && (
        <Modal
          title="计算说明"
          onClose={() => setExplainOpen(false)}
          footer={<button type="button" className="ca-btn primary" onClick={() => setExplainOpen(false)}>知道了</button>}
        >
          <div className="ca-form-stack" style={{ fontSize: 13.5, lineHeight: 1.65, color: '#394966' }}>
            <p><strong>方式 1（按考核模块纵向分配）</strong>：先确定各考核模块占总评成绩的比例（合计 100%），再在每个启用模块内将分值纵向分配至各课程目标（每列合计 100%），系统自动汇总各课程目标总权重。</p>
            <p><strong>方式 2（按课程目标横向分配）</strong>：先确定各课程目标总权重（合计 100%），再为每个目标横向分配各考核模块支撑比例（每行合计 100%），系统自动汇总各考核模块总占比。</p>
          </div>
        </Modal>
      )}

      {switchOpen && (
        <Modal
          title="切换计算方式"
          onClose={() => setSwitchOpen(false)}
          footer={
            <>
              <button type="button" className="ca-btn" onClick={() => setSwitchOpen(false)}>取消</button>
              <button type="button" className="ca-btn primary" onClick={confirmSwitchMode}>确定</button>
            </>
          }
        >
          <p>切换为方式{draft.mode === 1 ? 2 : 1}后，权重录入方向将发生变化，请核对合计为 100% 后保存。</p>
        </Modal>
      )}

      {clearOpen && (
        <Modal
          title="一键清空"
          onClose={() => setClearOpen(false)}
          footer={
            <>
              <button type="button" className="ca-btn" onClick={() => setClearOpen(false)}>取消</button>
              <button type="button" className="ca-btn danger" onClick={confirmClearAll}>确定</button>
            </>
          }
        >
          <p>将清空除考试外的其他考核模块占比与矩阵设置，是否继续？</p>
        </Modal>
      )}
    </div>
  )
}
