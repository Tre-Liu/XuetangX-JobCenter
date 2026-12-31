import { useEffect, useState } from 'react'
import { Icon } from '../components/Icon'
import { Modal } from '../components/Modal'
import { buildAiSuggestion, makeId, objectiveStyle } from './model.mjs'

export function CourseSyllabusView({ state, planData, onSaveSyllabus, onSaveColumns, onNotice }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(() => structuredClone(planData.syllabus))
  const [colModalOpen, setColModalOpen] = useState(false)
  const [colDraft, setColDraft] = useState([])
  const [aiModalOpen, setAiModalOpen] = useState(false)
  const [aiItems, setAiItems] = useState([])

  useEffect(() => {
    setEditing(false)
    setDraft(structuredClone(planData.syllabus))
  }, [state.meta.activePlanName, state.meta.activeVersionName])

  useEffect(() => {
    if (!editing) setDraft(structuredClone(planData.syllabus))
  }, [planData.syllabus, editing])

  const columns = planData.syllabusColumns || []
  const colMap = Object.fromEntries(columns.map((c) => [c.key, c]))
  const showCol = (key) => Boolean(colMap[key]?.required || colMap[key]?.visible)
  const colTitle = (key, fallback) => colMap[key]?.title || fallback

  const rows = editing ? draft : planData.syllabus
  const totalUnitHours = rows.reduce((sum, r) => sum + (Number(r.hours) || 0), 0)
  const courseTotalHours = Number(state.info.basic.totalHours) || 0
  const hoursMismatch = courseTotalHours > 0 && rows.length > 0 && Math.abs(totalUnitHours - courseTotalHours) > 0

  const addUnit = () => {
    const newRow = {
      id: makeId('syl'),
      title: `模块${draft.length + 1}：教学单元`,
      description: '',
      requirement: '',
      hours: 4,
      method: '讲授',
      objectiveIds: planData.objectives[0] ? [planData.objectives[0].id] : [],
      difficulty: ''
    }
    setDraft((prev) => [...prev, newRow])
    if (!editing) setEditing(true)
  }

  const updateRow = (id, patch) => {
    setDraft((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }

  const moveRow = (index, delta) => {
    const target = index + delta
    if (target < 0 || target >= draft.length) return
    setDraft((prev) => {
      const next = [...prev]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      return next
    })
  }

  const toggleObjective = (rowId, objId) => {
    setDraft((prev) => prev.map((r) => {
      if (r.id !== rowId) return r
      const set = new Set(r.objectiveIds || [])
      if (set.has(objId)) set.delete(objId)
      else set.add(objId)
      return { ...r, objectiveIds: [...set] }
    }))
  }

  const handleSave = () => {
    if (draft.some((r) => !String(r.title || '').trim())) {
      onNotice?.('请填写教学内容标题')
      return
    }
    onSaveSyllabus(draft.map((r) => ({
      ...r,
      title: r.title.trim(),
      hours: Math.max(0, Number(r.hours) || 0)
    })))
    setEditing(false)
  }

  const openColSettings = () => {
    setColDraft(structuredClone(columns))
    setColModalOpen(true)
  }

  const saveColSettings = () => {
    onSaveColumns(colDraft.map((c) => ({
      ...c,
      title: (c.title || '').trim().slice(0, 10) || c.title,
      visible: c.required ? true : Boolean(c.visible)
    })))
    setColModalOpen(false)
  }

  const openAiHelp = () => {
    setAiItems(buildAiSuggestion('syllabus', state))
    setAiModalOpen(true)
  }

  const applyAi = (mode) => {
    setDraft((prev) => (mode === 'replace' ? aiItems : [...prev, ...aiItems]))
    setEditing(true)
    setAiModalOpen(false)
    onNotice?.('已生成教学大纲草稿，点击保存生效')
  }

  return (
    <div className="ca-main">
      <header className="ca-topbar">
        <div className="ca-topbar-left">
          <h1 className="ca-page-title">
            教学大纲
            {rows.length > 0 && <span className="ca-title-count">({rows.length})</span>}
          </h1>
          {rows.length > 0 && (
            <span className={`ca-title-meta ${hoursMismatch ? 'warn' : ''}`}>
              大纲合计 {totalUnitHours} 学时{courseTotalHours > 0 ? ` / 课程总学时 ${courseTotalHours} 学时` : ''}
            </span>
          )}
        </div>
        <div className="ca-topbar-actions">
          <button type="button" className="ca-btn" onClick={openColSettings}>
            <Icon name="sliders" size={14} />表头设置
          </button>
          {!editing ? (
            <>
              <button type="button" className="ca-btn soft" onClick={openAiHelp}>
                <Icon name="sparkle" size={14} />AI帮写
              </button>
              {rows.length > 0 && (
                <button type="button" className="ca-btn" onClick={() => { setDraft(structuredClone(planData.syllabus)); setEditing(true) }}>
                  <Icon name="edit" size={14} />编辑
                </button>
              )}
            </>
          ) : (
            <>
              <button type="button" className="ca-btn soft" onClick={openAiHelp}>
                <Icon name="sparkle" size={14} />AI帮写
              </button>
              <button type="button" className="ca-btn" onClick={() => { setDraft(structuredClone(planData.syllabus)); setEditing(false) }}>
                取消
              </button>
              <button type="button" className="ca-btn primary" onClick={handleSave}>保存</button>
            </>
          )}
        </div>
      </header>

      <div className="ca-body">
        <section className="ca-card">
          {rows.length === 0 ? (
            <div className="ca-empty">
              <Icon name="list" size={42} style={{ color: '#b9c8e8' }} />
              <p>暂未添加教学大纲</p>
              <div className="ca-empty-actions">
                <button type="button" className="ca-btn soft" onClick={openAiHelp}>
                  <Icon name="sparkle" size={14} />AI帮写
                </button>
                <button type="button" className="ca-btn primary" onClick={() => { addUnit(); }}>
                  <Icon name="plus" size={14} />手动添加
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="ca-table-wrap">
                <table className="ca-table">
                  <thead>
                    <tr>
                      {showCol('index') && <th className="center" style={{ width: 60 }}>{colTitle('index', '序号')}</th>}
                      <th style={{ minWidth: 180 }}><span className="ca-required">{colTitle('title', '教学内容')}</span></th>
                      {showCol('description') && <th style={{ minWidth: 200 }}>{colTitle('description', '描述')}</th>}
                      <th style={{ minWidth: 180 }}><span className="ca-required">{colTitle('requirement', '教学要求')}</span></th>
                      {showCol('hours') && <th className="center" style={{ width: 84 }}>{colTitle('hours', '学时')}</th>}
                      {showCol('method') && <th style={{ width: 130 }}>{colTitle('method', '教学方式')}</th>}
                      {showCol('objectives') && <th style={{ minWidth: 150 }}>{colTitle('objectives', '课程目标')}</th>}
                      {showCol('difficulty') && <th style={{ minWidth: 180 }}>{colTitle('difficulty', '教学重难点')}</th>}
                      {editing && <th className="center" style={{ width: 112 }}>操作</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, idx) => (
                      <tr key={row.id}>
                        {showCol('index') && <td className="center">{idx + 1}</td>}
                        <td>
                          {editing
                            ? <input className="ca-input" value={row.title} onChange={(e) => updateRow(row.id, { title: e.target.value })} />
                            : <strong>{row.title}</strong>}
                        </td>
                        {showCol('description') && (
                          <td>
                            {editing
                              ? <textarea className="ca-textarea" value={row.description} onChange={(e) => updateRow(row.id, { description: e.target.value })} />
                              : (
                                <div className="ca-target-text">
                                  {colMap.description?.mode === 'bullets'
                                    ? String(row.description || '').split(/[；;。\n]/).filter(Boolean).map((line, li) => <div key={li}>• {line}</div>)
                                    : (row.description || '—')}
                                </div>
                              )}
                          </td>
                        )}
                        <td>
                          {editing
                            ? <textarea className="ca-textarea" value={row.requirement} onChange={(e) => updateRow(row.id, { requirement: e.target.value })} />
                            : <div className="ca-target-text">{row.requirement || '—'}</div>}
                        </td>
                        {showCol('hours') && (
                          <td className="center">
                            {editing
                              ? <input type="number" min="0" className="ca-input" style={{ width: 64, textAlign: 'center' }} value={row.hours} onChange={(e) => updateRow(row.id, { hours: e.target.value })} />
                              : row.hours}
                          </td>
                        )}
                        {showCol('method') && (
                          <td>
                            {editing
                              ? <input className="ca-input" value={row.method} onChange={(e) => updateRow(row.id, { method: e.target.value })} />
                              : (row.method || '—')}
                          </td>
                        )}
                        {showCol('objectives') && (
                          <td>
                            {editing ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                {planData.objectives.map((obj, oIdx) => (
                                  <label key={obj.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, cursor: 'pointer' }}>
                                    <input
                                      type="checkbox"
                                      checked={(row.objectiveIds || []).includes(obj.id)}
                                      onChange={() => toggleObjective(row.id, obj.id)}
                                    />
                                    <span className="ca-target-tag" style={objectiveStyle(oIdx)}>{obj.name}</span>
                                  </label>
                                ))}
                              </div>
                            ) : (
                              <div className="ca-tag-list" style={{ justifyContent: 'flex-start' }}>
                                {(row.objectiveIds || []).map((oid) => {
                                  const oIdx = planData.objectives.findIndex((o) => o.id === oid)
                                  if (oIdx < 0) return null
                                  return <span key={oid} className="ca-target-tag" style={objectiveStyle(oIdx)}>{planData.objectives[oIdx].name}</span>
                                })}
                                {!(row.objectiveIds || []).length && '—'}
                              </div>
                            )}
                          </td>
                        )}
                        {showCol('difficulty') && (
                          <td>
                            {editing
                              ? <textarea className="ca-textarea" value={row.difficulty} onChange={(e) => updateRow(row.id, { difficulty: e.target.value })} />
                              : <div className="ca-target-text">{row.difficulty || '—'}</div>}
                          </td>
                        )}
                        {editing && (
                          <td className="center">
                            <div style={{ display: 'inline-flex', gap: 4 }}>
                              <button type="button" className="ca-link-btn" aria-label="上移" disabled={idx === 0} onClick={() => moveRow(idx, -1)}>
                                <Icon name="up" size={14} />
                              </button>
                              <button type="button" className="ca-link-btn" aria-label="下移" disabled={idx === rows.length - 1} onClick={() => moveRow(idx, 1)}>
                                <Icon name="down" size={14} />
                              </button>
                              <button type="button" className="ca-link-btn danger" aria-label="删除单元" onClick={() => setDraft((prev) => prev.filter((r) => r.id !== row.id))}>
                                <Icon name="trash" size={14} />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {editing && (
                <button type="button" className="ca-add-row-bar" onClick={addUnit}>
                  <Icon name="plus" size={15} />添加教学单元
                </button>
              )}
            </>
          )}
        </section>
      </div>

      {colModalOpen && (
        <Modal
          title="教学大纲表头设置"
          onClose={() => setColModalOpen(false)}
          footer={
            <>
              <button type="button" className="ca-btn" onClick={() => setColModalOpen(false)}>取消</button>
              <button type="button" className="ca-btn primary" onClick={saveColSettings}>确定</button>
            </>
          }
        >
          <div className="ca-col-setting-row" style={{ fontWeight: 600, color: '#56688f', fontSize: 12.5 }}>
            <span>表头标题</span>
            <span>显示模式 / 说明</span>
            <span style={{ textAlign: 'center' }}>字段显示</span>
          </div>
          {colDraft.map((col, idx) => (
            <div key={col.key} className="ca-col-setting-row">
              <input
                className="ca-input"
                maxLength={10}
                placeholder="最多输入10个字"
                value={col.title}
                onChange={(e) => setColDraft((prev) => prev.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c)))}
              />
              {col.key === 'description' ? (
                <select
                  className="ca-select"
                  style={{ height: 34, padding: '0 6px', fontSize: 12.5 }}
                  value={col.mode || 'overall'}
                  onChange={(e) => setColDraft((prev) => prev.map((c, i) => (i === idx ? { ...c, mode: e.target.value } : c)))}
                >
                  <option value="overall">整体内容概述</option>
                  <option value="bullets">分节要点描述</option>
                </select>
              ) : (
                <span style={{ fontSize: 12.5, color: '#7c89a3' }}>{col.required ? '必须显示' : '可选字段'}</span>
              )}
              <div style={{ textAlign: 'center' }}>
                <input
                  type="checkbox"
                  disabled={col.required}
                  checked={col.required || col.visible}
                  onChange={(e) => setColDraft((prev) => prev.map((c, i) => (i === idx ? { ...c, visible: e.target.checked } : c)))}
                />
              </div>
            </div>
          ))}
        </Modal>
      )}

      {aiModalOpen && (
        <Modal
          title="AI帮写 · 教学大纲建议"
          wide
          onClose={() => setAiModalOpen(false)}
          footer={
            <>
              <button type="button" className="ca-btn" onClick={() => setAiModalOpen(false)}>取消</button>
              <button type="button" className="ca-btn soft" onClick={() => applyAi('append')}>追加单元</button>
              <button type="button" className="ca-btn primary" onClick={() => applyAi('replace')}>应用大纲</button>
            </>
          }
        >
          <p style={{ marginBottom: 12, fontSize: 13, color: '#6b7a96' }}>
            已依据《{state.info.basic.nameZh}》（{state.info.basic.totalHours} 学时）生成结构化教学大纲建议：
          </p>
          <div className="ca-form-stack">
            {aiItems.map((item, i) => (
              <div key={item.id} style={{ padding: 12, border: '1px solid #e6ebf5', borderRadius: 6, background: '#fafbff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <strong>{i + 1}. {item.title}</strong>
                  <span className="ca-pill">{item.hours} 学时</span>
                </div>
                <p style={{ fontSize: 13, color: '#556785' }}>{item.description}</p>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  )
}
