import { useState } from 'react'
import { Icon } from '../components/Icon'
import { Modal } from '../components/Modal'
import { makeId } from './model.mjs'

export function CourseHistoryView({ state, onSaveHistory, onNotice }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ date: '', honor: '', content: '', leader: '', attachments: [], note: '' })

  const items = [...(state.history || [])].sort((a, b) => String(b.date).localeCompare(String(a.date)))

  const openCreate = () => {
    setEditingId(null)
    setForm({
      date: new Date().toISOString().slice(0, 10),
      honor: '',
      content: '',
      leader: state.team.leaders[0]?.name || '',
      attachments: [],
      note: ''
    })
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditingId(item.id)
    setForm({ ...item, attachments: [...(item.attachments || [])] })
    setModalOpen(true)
  }

  const handleFiles = (event) => {
    const files = Array.from(event.target.files || [])
    if (!files.length) return
    const next = [...form.attachments]
    for (const f of files) {
      if (next.length >= 10) {
        onNotice?.('最多可添加 10 个支持材料附件')
        break
      }
      next.push({ id: makeId('att'), name: f.name, size: f.size })
    }
    setForm((prev) => ({ ...prev, attachments: next }))
    event.target.value = ''
  }

  const handleSave = () => {
    if (!form.date.trim()) {
      onNotice?.('请选择建设时间')
      return
    }
    if (!form.honor.trim()) {
      onNotice?.('请输入建设荣誉')
      return
    }
    const entry = {
      id: editingId || makeId('his'),
      date: form.date.trim(),
      honor: form.honor.trim(),
      content: form.content.trim(),
      leader: form.leader.trim(),
      attachments: form.attachments,
      note: form.note.trim()
    }
    const nextList = editingId
      ? state.history.map((item) => (item.id === editingId ? entry : item))
      : [entry, ...(state.history || [])]
    onSaveHistory(nextList, editingId ? '编辑' : '新增', `${editingId ? '编辑' : '添加'}建设历程「${entry.honor}」`)
    setModalOpen(false)
  }

  const handleDelete = (item) => {
    onSaveHistory(
      state.history.filter((x) => x.id !== item.id),
      '删除',
      `删除建设历程「${item.honor}」`
    )
  }

  return (
    <div className="ca-main">
      <header className="ca-topbar">
        <div className="ca-topbar-left">
          <h1 className="ca-page-title">
            建设历程
            {items.length > 0 && <span className="ca-title-count">({items.length})</span>}
          </h1>
        </div>
        <div className="ca-topbar-actions">
          <button type="button" className="ca-btn primary" onClick={openCreate}>
            <Icon name="plus" size={14} />添加建设历程
          </button>
        </div>
      </header>

      <div className="ca-body">
        {items.length === 0 ? (
          <section className="ca-card ca-empty">
            <Icon name="history" size={44} style={{ color: '#b9c8e8' }} />
            <p>在这里可以添加您的课程建设历程～</p>
            <button type="button" className="ca-btn primary" onClick={openCreate}>开始添加</button>
          </section>
        ) : (
          <div className="ca-timeline">
            {items.map((item) => (
              <article key={item.id} className="ca-timeline-item">
                <div className="ca-timeline-date">{item.date}</div>
                <div>
                  <div className="ca-timeline-head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <h4>{item.honor}</h4>
                      <span className="ca-pill green">已归档</span>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="ca-link-btn" onClick={() => openEdit(item)}>编辑</button>
                      <button type="button" className="ca-link-btn danger" onClick={() => handleDelete(item)}>删除</button>
                    </div>
                  </div>
                  {item.content && <div className="ca-timeline-desc">{item.content}</div>}
                  <div className="ca-timeline-meta">
                    {item.leader && <span>负责老师：{item.leader}</span>}
                    {item.attachments?.length > 0 && (
                      <span>支持材料：{item.attachments.map((a) => a.name).join('、')}</span>
                    )}
                    {item.note && <span>备注：{item.note}</span>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <Modal
          title={editingId ? '编辑课程建设' : '添加课程建设'}
          wide
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button type="button" className="ca-btn" onClick={() => setModalOpen(false)}>取消</button>
              <button type="button" className="ca-btn primary" onClick={handleSave}>保存</button>
            </>
          }
        >
          <div className="ca-form-stack">
            <div className="ca-form-grid2">
              <div className="ca-form-field">
                <label><span className="ca-required">建设时间</span></label>
                <input type="date" className="ca-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="ca-form-field">
                <label>负责老师</label>
                <input
                  className="ca-input"
                  list="ca-team-leaders"
                  placeholder="请输入负责老师"
                  value={form.leader}
                  onChange={(e) => setForm({ ...form, leader: e.target.value })}
                />
                <datalist id="ca-team-leaders">
                  {(state.team.members || []).map((m) => <option key={m.id} value={m.name} />)}
                </datalist>
              </div>
            </div>

            <div className="ca-form-field">
              <label><span className="ca-required">建设荣誉</span></label>
              <textarea
                className="ca-textarea"
                rows={2}
                placeholder="请输入建设荣誉或立项名称"
                value={form.honor}
                onChange={(e) => setForm({ ...form, honor: e.target.value })}
              />
            </div>

            <div className="ca-form-field">
              <label>建设内容</label>
              <textarea
                className="ca-textarea"
                rows={3}
                placeholder="请输入建设内容"
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
            </div>

            <div className="ca-form-field">
              <label>支持材料</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <label className="ca-btn mini" style={{ cursor: 'pointer' }}>
                  <Icon name="attachment" size={14} />添加附件
                  <input type="file" multiple hidden onChange={handleFiles} />
                </label>
                <span style={{ fontSize: 12, color: '#8794ad' }}>
                  可上传10个附件，单个文件不超过30M，累计不超过100.00M
                </span>
              </div>
              {form.attachments.length > 0 && (
                <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {form.attachments.map((att) => (
                    <span key={att.id} className="ca-pill">
                      {att.name}
                      <button
                        type="button"
                        aria-label={`移除附件${att.name}`}
                        style={{ marginLeft: 4, padding: 0, color: '#6b7c9f' }}
                        onClick={() => setForm((prev) => ({ ...prev, attachments: prev.attachments.filter((x) => x.id !== att.id) }))}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="ca-form-field">
              <label>备注信息</label>
              <textarea
                className="ca-textarea"
                rows={2}
                placeholder="请输入备注信息"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
