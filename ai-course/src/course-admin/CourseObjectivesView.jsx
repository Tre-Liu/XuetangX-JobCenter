import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { Modal } from '../components/Modal'
import {
  PRESET_OBJECTIVE_TAGS,
  buildAiSuggestion,
  makeId,
  objectiveStyle
} from './model.mjs'

export function CourseObjectivesView({ state, planData, onSaveObjectives, onSaveColumns, onNotice }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(() => structuredClone(planData.objectives))
  const [tagPicker, setTagPicker] = useState(null) // { objId, x, y }
  const [customTagText, setCustomTagText] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [colModalOpen, setColModalOpen] = useState(false)
  const [colDraft, setColDraft] = useState([])
  const [aiModalOpen, setAiModalOpen] = useState(false)
  const [aiCandidates, setAiCandidates] = useState([])
  const pickerRef = useRef(null)

  useEffect(() => {
    setEditing(false)
    setDraft(structuredClone(planData.objectives))
    setTagPicker(null)
    setConfirmDeleteId(null)
  }, [state.meta.activePlanName, state.meta.activeVersionName])

  useEffect(() => {
    if (!editing) {
      setDraft(structuredClone(planData.objectives))
    }
  }, [planData.objectives, editing])

  useEffect(() => {
    if (!tagPicker) return undefined
    const onDown = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target) && !event.target.closest?.('[data-tag-trigger]')) {
        setTagPicker(null)
      }
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [tagPicker])

  const columns = planData.objectiveColumns || []
  const visibleColumns = columns.filter((c) => c.visible || c.required)
  const tagsCol = columns.find((c) => c.key === 'tags')
  const gradReqCol = columns.find((c) => c.key === 'gradReq')
  const contentCol = columns.find((c) => c.key === 'content')

  const isDirty = JSON.stringify(draft) !== JSON.stringify(planData.objectives)

  const startEdit = () => {
    setDraft(structuredClone(planData.objectives))
    setEditing(true)
  }

  const requestCancel = () => {
    if (isDirty) setConfirmCancel(true)
    else {
      setDraft(structuredClone(planData.objectives))
      setEditing(false)
      setTagPicker(null)
    }
  }

  const handleSave = () => {
    const cleaned = draft.map((item, idx) => ({
      ...item,
      name: (item.name || '').trim() || `课程目标${idx + 1}`,
      content: (item.content || '').trim(),
      tags: Array.isArray(item.tags) ? item.tags.filter(Boolean) : [],
      gradReq: (item.gradReq || '').trim()
    }))
    if (!cleaned.length) {
      onNotice?.('请至少保留一条课程目标')
      return
    }
    if (cleaned.some((item) => !item.content)) {
      onNotice?.('请填写完整的课程目标内容')
      return
    }
    onSaveObjectives(cleaned)
    setEditing(false)
    setTagPicker(null)
  }

  const updateRow = (id, patch) => {
    setDraft((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))
  }

  const addRow = () => {
    setDraft((prev) => [
      ...prev,
      {
        id: makeId('obj'),
        name: `课程目标${prev.length + 1}`,
        content: '',
        tags: [],
        gradReq: ''
      }
    ])
  }

  const toggleTag = (objId, tag) => {
    setDraft((prev) => prev.map((row) => {
      if (row.id !== objId) return row
      const set = new Set(row.tags || [])
      if (set.has(tag)) set.delete(tag)
      else set.add(tag)
      return { ...row, tags: [...set] }
    }))
  }

  const addCustomTag = (objId) => {
    const value = customTagText.trim()
    if (!value) return
    setDraft((prev) => prev.map((row) => {
      if (row.id !== objId) return row
      const nextTags = Array.from(new Set([...(row.tags || []), value]))
      return { ...row, tags: nextTags }
    }))
    setCustomTagText('')
  }

  const openTagPicker = (event, objId) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const left = Math.max(12, Math.min(rect.right - 224, window.innerWidth - 236))
    const top = Math.min(rect.bottom + 6, window.innerHeight - 250)
    setTagPicker((prev) => (prev?.objId === objId ? null : { objId, x: left, y: top }))
    setCustomTagText('')
  }

  const openColSettings = () => {
    setColDraft(structuredClone(columns))
    setColModalOpen(true)
  }

  const saveColSettings = () => {
    const sanitized = colDraft.map((col) => ({
      ...col,
      title: (col.title || '').trim().slice(0, 10) || col.title,
      visible: col.required ? true : Boolean(col.visible)
    }))
    onSaveColumns(sanitized)
    setColModalOpen(false)
  }

  const openAiHelp = () => {
    setAiCandidates(buildAiSuggestion('objectives', state))
    setAiModalOpen(true)
  }

  const applyAiSuggestions = (mode) => {
    if (mode === 'replace') {
      setDraft(aiCandidates.map((item, i) => ({ ...item, name: `课程目标${i + 1}` })))
    } else {
      setDraft((prev) => [
        ...prev,
        ...aiCandidates.map((item, i) => ({ ...item, name: `课程目标${prev.length + i + 1}` }))
      ])
    }
    setEditing(true)
    setAiModalOpen(false)
    onNotice?.(mode === 'replace' ? '已替换编辑草稿，点击保存生效' : '已追加至编辑草稿，点击保存生效')
  }

  const currentPickerRow = tagPicker ? draft.find((r) => r.id === tagPicker.objId) : null
  const allTagOptions = Array.from(new Set([
    ...PRESET_OBJECTIVE_TAGS,
    ...draft.flatMap((r) => r.tags || [])
  ]))

  return (
    <div className="ca-main">
      <header className="ca-topbar">
        <div className="ca-topbar-left">
          <h1 className="ca-page-title">
            {editing ? '编辑课程目标' : '课程目标'}
            {!editing && <span className="ca-title-count">({planData.objectives.length})</span>}
          </h1>
        </div>
        <div className="ca-topbar-actions">
          {!editing ? (
            <button type="button" className="ca-btn" onClick={startEdit}>
              <Icon name="edit" size={14} />编辑
            </button>
          ) : (
            <>
              <button type="button" className="ca-btn soft" onClick={openAiHelp}>
                <Icon name="sparkle" size={14} />AI帮写
              </button>
              <button type="button" className="ca-btn" onClick={openColSettings}>
                <Icon name="sliders" size={14} />表头设置
              </button>
              <button type="button" className="ca-btn" onClick={requestCancel}>取消</button>
              <button type="button" className="ca-btn primary" onClick={handleSave}>保存</button>
            </>
          )}
        </div>
      </header>

      <div className="ca-body">
        <section className="ca-card">
          <div className="ca-table-wrap">
            <table className="ca-table">
              <colgroup>
                <col />
                {gradReqCol?.visible && <col style={{ width: 220 }} />}
                {tagsCol?.visible && <col style={{ width: 156 }} />}
                {editing && <col style={{ width: 84 }} />}
              </colgroup>
              <thead>
                <tr>
                  <th>
                    <span className="ca-required">{contentCol?.title || '课程目标'}</span>
                  </th>
                  {gradReqCol?.visible && <th>{gradReqCol.title || '对应毕业要求'}</th>}
                  {tagsCol?.visible && <th className="center">{tagsCol.title || '标签'}</th>}
                  {editing && <th className="center">操作</th>}
                </tr>
              </thead>
              <tbody>
                {(editing ? draft : planData.objectives).map((item, idx) => (
                  <tr key={item.id}>
                    <td>
                      {editing ? (
                        <div className="ca-obj-edit-row">
                          <input
                            className="ca-input"
                            aria-label={`课程目标${idx + 1}名称`}
                            value={item.name}
                            maxLength={24}
                            onChange={(e) => updateRow(item.id, { name: e.target.value })}
                          />
                          <textarea
                            className="ca-textarea"
                            aria-label={`课程目标${idx + 1}内容`}
                            placeholder="请输入课程目标"
                            value={item.content}
                            onChange={(e) => updateRow(item.id, { content: e.target.value })}
                          />
                        </div>
                      ) : (
                        <div className="ca-target-cell">
                          <span className="ca-target-tag" style={objectiveStyle(idx)}>{item.name}</span>
                          <span className="ca-target-text">{item.content}</span>
                        </div>
                      )}
                    </td>

                    {gradReqCol?.visible && (
                      <td>
                        {editing ? (
                          <input
                            className="ca-input"
                            placeholder="如：毕业要求 1.1"
                            value={item.gradReq || ''}
                            onChange={(e) => updateRow(item.id, { gradReq: e.target.value })}
                          />
                        ) : (
                          <span>{item.gradReq || '—'}</span>
                        )}
                      </td>
                    )}

                    {tagsCol?.visible && (
                      <td className="center">
                        <div className="ca-tag-list">
                          {(item.tags || []).map((tag) => (
                            <span key={tag} className={`ca-pill ${tag === '知识' ? '' : tag === '能力' ? 'green' : tag === '素质' ? 'purple' : 'amber'}`}>
                              {tag}
                            </span>
                          ))}
                          {editing && (
                            <button
                              type="button"
                              className="ca-link-btn"
                              data-tag-trigger
                              aria-label={`编辑${item.name}标签`}
                              onClick={(e) => openTagPicker(e, item.id)}
                            >
                              <Icon name="plus" size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}

                    {editing && (
                      <td className="center">
                        <button
                          type="button"
                          className="ca-link-btn danger"
                          aria-label={`删除${item.name}`}
                          onClick={() => setConfirmDeleteId(item.id)}
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {editing && (
            <button type="button" className="ca-add-row-bar" onClick={addRow}>
              <Icon name="plus" size={15} />添加课程目标
            </button>
          )}

          {!editing && visibleColumns.length === 0 && (
            <div className="ca-empty">
              <p>暂无课程目标</p>
            </div>
          )}
        </section>
      </div>

      {tagPicker && currentPickerRow && (
        <div
          ref={pickerRef}
          className="ca-tag-popover"
          role="dialog"
          aria-label="选择目标标签"
          style={{ left: tagPicker.x, top: tagPicker.y }}
        >
          {allTagOptions.map((tag) => {
            const checked = (currentPickerRow.tags || []).includes(tag)
            return (
              <label key={tag} className="ca-tag-option">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleTag(currentPickerRow.id, tag)}
                />
                <span>{tag}</span>
              </label>
            )
          })}
          <div className="ca-tag-custom">
            <input
              placeholder="输入自定义名称"
              value={customTagText}
              maxLength={12}
              onChange={(e) => setCustomTagText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addCustomTag(currentPickerRow.id)
                }
              }}
            />
            <button type="button" className="ca-btn primary mini" onClick={() => addCustomTag(currentPickerRow.id)}>
              新增
            </button>
          </div>
        </div>
      )}

      {confirmDeleteId && (
        <Modal
          title="确认删除"
          onClose={() => setConfirmDeleteId(null)}
          footer={
            <>
              <button type="button" className="ca-btn" onClick={() => setConfirmDeleteId(null)}>取消</button>
              <button
                type="button"
                className="ca-btn danger"
                onClick={() => {
                  setDraft((prev) => prev.filter((r) => r.id !== confirmDeleteId))
                  setConfirmDeleteId(null)
                }}
              >
                确定
              </button>
            </>
          }
        >
          <p>您确认删除该课程目标吗？保存后考核分配矩阵将同步调整。</p>
        </Modal>
      )}

      {confirmCancel && (
        <Modal
          title="取消编辑"
          onClose={() => setConfirmCancel(false)}
          footer={
            <>
              <button type="button" className="ca-btn" onClick={() => setConfirmCancel(false)}>继续编辑</button>
              <button
                type="button"
                className="ca-btn primary"
                onClick={() => {
                  setDraft(structuredClone(planData.objectives))
                  setEditing(false)
                  setConfirmCancel(false)
                  setTagPicker(null)
                }}
              >
                放弃修改
              </button>
            </>
          }
        >
          <p>当前存在未保存的课程目标修改，取消后会还原至已保存状态。</p>
        </Modal>
      )}

      {colModalOpen && (
        <Modal
          title="课程目标表头设置"
          onClose={() => setColModalOpen(false)}
          footer={
            <>
              <button type="button" className="ca-btn" onClick={() => setColModalOpen(false)}>取消</button>
              <button type="button" className="ca-btn primary" onClick={saveColSettings}>确定</button>
            </>
          }
        >
          <div className="ca-col-setting-row" style={{ fontWeight: 600, color: '#56688f', fontSize: 12.5 }}>
            <span>表头标题（最多10个字）</span>
            <span>字段说明</span>
            <span style={{ textAlign: 'center' }}>是否显示</span>
          </div>
          {colDraft.map((col, idx) => (
            <div key={col.key} className="ca-col-setting-row">
              <input
                className="ca-input"
                maxLength={10}
                value={col.title}
                onChange={(e) => setColDraft((prev) => prev.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c)))}
              />
              <span style={{ fontSize: 12.5, color: '#7c89a3' }}>{col.required ? '必须显示' : '可选字段'}</span>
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
          title="AI帮写 · 课程目标建议"
          wide
          onClose={() => setAiModalOpen(false)}
          footer={
            <>
              <button type="button" className="ca-btn" onClick={() => setAiModalOpen(false)}>取消</button>
              <button type="button" className="ca-btn soft" onClick={() => applyAiSuggestions('append')}>追加至列表</button>
              <button type="button" className="ca-btn primary" onClick={() => applyAiSuggestions('replace')}>替换当前目标</button>
            </>
          }
        >
          <p style={{ marginBottom: 12, fontSize: 13, color: '#6b7a96' }}>
            已结合《{state.info.basic.nameZh}》（{state.info.fit.courseType}）生成以下课程目标建议，应用后可继续编辑调整。
          </p>
          <div className="ca-form-stack">
            {aiCandidates.map((item, idx) => (
              <div key={item.id} style={{ padding: 12, border: '1px solid #e6ebf5', borderRadius: 6, background: '#fafbff' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span className="ca-target-tag" style={objectiveStyle(idx)}>{item.name}</span>
                  {(item.tags || []).map((t) => <span key={t} className="ca-pill">{t}</span>)}
                </div>
                <div style={{ fontSize: 13.5, lineHeight: 1.6, color: '#2f3b54' }}>{item.content}</div>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  )
}
