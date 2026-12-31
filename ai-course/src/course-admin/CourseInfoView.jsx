import { useEffect, useState } from 'react'
import { Icon } from '../components/Icon'
import { COVER_THEMES } from './model.mjs'

const INFO_TABS = [
  { key: 'basic', label: '基础信息' },
  { key: 'ext', label: '拓展信息' },
  { key: 'fit', label: '适配专业' },
  { key: 'display', label: '平台展示信息' }
]

export function CourseInfoView({ state, onSaveInfo, onNotice }) {
  const [activeTab, setActiveTab] = useState('basic')
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(() => structuredClone(state.info))
  const [tagsText, setTagsText] = useState(() => (state.info.fit.tags || []).join('、'))

  useEffect(() => {
    if (!editing) {
      setDraft(structuredClone(state.info))
      setTagsText((state.info.fit.tags || []).join('、'))
    }
  }, [state.info, editing])

  const startEdit = () => {
    setDraft(structuredClone(state.info))
    setTagsText((state.info.fit.tags || []).join('、'))
    setEditing(true)
  }

  const cancelEdit = () => {
    setDraft(structuredClone(state.info))
    setTagsText((state.info.fit.tags || []).join('、'))
    setEditing(false)
  }

  const updateSection = (sec, field, value) => {
    setDraft((prev) => {
      const nextSec = { ...prev[sec], [field]: value }
      if (sec === 'basic' && ['theoryHours', 'labHours', 'practiceHours'].includes(field)) {
        const theory = Math.max(0, Number(nextSec.theoryHours) || 0)
        const lab = Math.max(0, Number(nextSec.labHours) || 0)
        const practice = Math.max(0, Number(nextSec.practiceHours) || 0)
        nextSec.totalHours = theory + lab + practice
      }
      return { ...prev, [sec]: nextSec }
    })
  }

  const handleSave = () => {
    const basicName = draft.basic.nameZh.trim()
    if (!basicName) {
      onNotice?.('请输入课程名称（中文）')
      return
    }
    const parsedTags = tagsText
      .split(/[、,，\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    const nextInfo = {
      ...draft,
      basic: {
        ...draft.basic,
        nameZh: basicName,
        credit: Math.max(0, Number(draft.basic.credit) || 0),
        theoryHours: Math.max(0, Number(draft.basic.theoryHours) || 0),
        labHours: Math.max(0, Number(draft.basic.labHours) || 0),
        practiceHours: Math.max(0, Number(draft.basic.practiceHours) || 0),
        totalHours: Math.max(0, Number(draft.basic.totalHours) || 0)
      },
      fit: {
        ...draft.fit,
        tags: parsedTags
      }
    }
    const tabLabel = INFO_TABS.find((t) => t.key === activeTab)?.label || '课程信息'
    onSaveInfo(nextInfo, `更新「${tabLabel}」字段内容`)
    setEditing(false)
  }

  const handleCoverFile = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateSection('display', 'coverUrl', reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const coverTheme = COVER_THEMES.find((t) => t.key === draft.display.coverTheme) || COVER_THEMES[0]
  const current = editing ? draft : state.info

  const renderRow = (label, value, editorNode, extraNode = null) => (
    <div className="ca-info-row">
      <div className="ca-info-label">{label}</div>
      <div>
        {editing ? editorNode : <div className="ca-info-value">{value || ''}</div>}
        {extraNode}
      </div>
    </div>
  )

  return (
    <div className="ca-main">
      <header className="ca-topbar">
        <div className="ca-topbar-left">
          <div className="ca-tabs" role="tablist" aria-label="课程信息分类">
            {INFO_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={activeTab === t.key}
                className={`ca-tab ${activeTab === t.key ? 'active' : ''}`}
                onClick={() => setActiveTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="ca-topbar-actions">
          {!editing ? (
            <button type="button" className="ca-btn" onClick={startEdit}>
              <Icon name="edit" size={14} />编辑
            </button>
          ) : (
            <>
              <button type="button" className="ca-btn" onClick={cancelEdit}>取消</button>
              <button type="button" className="ca-btn primary" onClick={handleSave}>保存</button>
            </>
          )}
        </div>
      </header>

      <div className="ca-body">
        <section className="ca-card">
          {activeTab === 'basic' && (
            <div className="ca-info-grid">
              {renderRow(
                '课程名称（中文）',
                current.basic.nameZh,
                <input
                  className="ca-input"
                  value={draft.basic.nameZh}
                  onChange={(e) => updateSection('basic', 'nameZh', e.target.value)}
                  placeholder="请输入中文课程名称"
                />
              )}
              {renderRow(
                '课程代码',
                current.basic.code,
                <input
                  className="ca-input"
                  value={draft.basic.code}
                  onChange={(e) => updateSection('basic', 'code', e.target.value)}
                  placeholder="请输入课程代码"
                />
              )}
              {renderRow(
                '课程名称（英文）',
                current.basic.nameEn,
                <input
                  className="ca-input"
                  value={draft.basic.nameEn}
                  onChange={(e) => updateSection('basic', 'nameEn', e.target.value)}
                  placeholder="请输入英文课程名称"
                />
              )}
              {renderRow(
                '课程简介（中文）',
                current.basic.summaryZh,
                <textarea
                  className="ca-textarea"
                  value={draft.basic.summaryZh}
                  onChange={(e) => updateSection('basic', 'summaryZh', e.target.value)}
                  placeholder="请输入中文课程简介"
                />
              )}
              {renderRow(
                '课程简介（英文）',
                current.basic.summaryEn,
                <textarea
                  className="ca-textarea"
                  value={draft.basic.summaryEn}
                  onChange={(e) => updateSection('basic', 'summaryEn', e.target.value)}
                  placeholder="请输入英文课程简介"
                />
              )}
              {renderRow(
                '详细介绍',
                current.basic.detail,
                <textarea
                  className="ca-textarea"
                  rows={3}
                  value={draft.basic.detail}
                  onChange={(e) => updateSection('basic', 'detail', e.target.value)}
                  placeholder="请输入课程详细介绍"
                />
              )}
              {renderRow(
                '课程思政',
                current.basic.ideology,
                <textarea
                  className="ca-textarea"
                  value={draft.basic.ideology}
                  onChange={(e) => updateSection('basic', 'ideology', e.target.value)}
                  placeholder="请输入课程思政育人元素与融入方式"
                />
              )}
              {renderRow(
                '学分',
                String(current.basic.credit),
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className="ca-input"
                  style={{ maxWidth: 160 }}
                  value={draft.basic.credit}
                  onChange={(e) => updateSection('basic', 'credit', e.target.value)}
                />
              )}
              {renderRow(
                '总学时',
                String(current.basic.totalHours),
                <input
                  type="number"
                  min="0"
                  className="ca-input"
                  style={{ maxWidth: 160 }}
                  value={draft.basic.totalHours}
                  readOnly
                />,
                editing ? (
                  <div className="ca-hours-inputs">
                    <label>
                      <small style={{ color: '#7c89a3', display: 'block', marginBottom: 4 }}>理论学时</small>
                      <input
                        type="number"
                        min="0"
                        className="ca-input"
                        value={draft.basic.theoryHours}
                        onChange={(e) => updateSection('basic', 'theoryHours', e.target.value)}
                      />
                    </label>
                    <label>
                      <small style={{ color: '#7c89a3', display: 'block', marginBottom: 4 }}>实验学时</small>
                      <input
                        type="number"
                        min="0"
                        className="ca-input"
                        value={draft.basic.labHours}
                        onChange={(e) => updateSection('basic', 'labHours', e.target.value)}
                      />
                    </label>
                    <label>
                      <small style={{ color: '#7c89a3', display: 'block', marginBottom: 4 }}>实践学时</small>
                      <input
                        type="number"
                        min="0"
                        className="ca-input"
                        value={draft.basic.practiceHours}
                        onChange={(e) => updateSection('basic', 'practiceHours', e.target.value)}
                      />
                    </label>
                  </div>
                ) : (
                  <div className="ca-info-sub">
                    <span>理论学时: {current.basic.theoryHours}</span>
                    <span>实验学时: {current.basic.labHours}</span>
                    <span>实践学时: {current.basic.practiceHours}</span>
                  </div>
                )
              )}
            </div>
          )}

          {activeTab === 'ext' && (
            <div className="ca-info-grid">
              {renderRow(
                '开课学院',
                current.ext.college,
                <input className="ca-input" value={draft.ext.college} onChange={(e) => updateSection('ext', 'college', e.target.value)} />
              )}
              {renderRow(
                '先修课程',
                current.ext.preCourses,
                <input className="ca-input" value={draft.ext.preCourses} onChange={(e) => updateSection('ext', 'preCourses', e.target.value)} />
              )}
              {renderRow(
                '后修课程',
                current.ext.postCourses,
                <input className="ca-input" value={draft.ext.postCourses} onChange={(e) => updateSection('ext', 'postCourses', e.target.value)} />
              )}
              {renderRow(
                '授课语言',
                current.ext.language,
                <select className="ca-select" style={{ maxWidth: 220 }} value={draft.ext.language} onChange={(e) => updateSection('ext', 'language', e.target.value)}>
                  <option value="中文">中文</option>
                  <option value="双语">双语</option>
                  <option value="英文">英文</option>
                </select>
              )}
              {renderRow(
                '授课学期',
                current.ext.term,
                <input className="ca-input" style={{ maxWidth: 220 }} value={draft.ext.term} onChange={(e) => updateSection('ext', 'term', e.target.value)} />
              )}
              {renderRow(
                '课程教材',
                current.ext.textbook,
                <textarea className="ca-textarea" value={draft.ext.textbook} onChange={(e) => updateSection('ext', 'textbook', e.target.value)} />
              )}
              {renderRow(
                '参考书目',
                current.ext.references,
                <textarea className="ca-textarea" value={draft.ext.references} onChange={(e) => updateSection('ext', 'references', e.target.value)} />
              )}
              {renderRow(
                '授课层次',
                current.ext.level || '无',
                <select className="ca-select" style={{ maxWidth: 220 }} value={draft.ext.level} onChange={(e) => updateSection('ext', 'level', e.target.value)}>
                  <option value="无">无</option>
                  <option value="专科/高职">专科/高职</option>
                  <option value="本科">本科</option>
                  <option value="高职/本科">高职/本科</option>
                  <option value="研究生">研究生</option>
                </select>
              )}
              {renderRow(
                '先修知识',
                current.ext.preKnowledge,
                <textarea className="ca-textarea" value={draft.ext.preKnowledge} onChange={(e) => updateSection('ext', 'preKnowledge', e.target.value)} />
              )}
            </div>
          )}

          {activeTab === 'fit' && (
            <div className="ca-info-grid">
              {renderRow(
                '适用学科',
                current.fit.discipline,
                <input className="ca-input" value={draft.fit.discipline} onChange={(e) => updateSection('fit', 'discipline', e.target.value)} />
              )}
              {renderRow(
                '适用专业',
                current.fit.major,
                <input className="ca-input" value={draft.fit.major} onChange={(e) => updateSection('fit', 'major', e.target.value)} />
              )}
              {renderRow(
                '课程类型',
                current.fit.courseType,
                <input className="ca-input" value={draft.fit.courseType} onChange={(e) => updateSection('fit', 'courseType', e.target.value)} />
              )}
              {renderRow(
                '课程性质',
                current.fit.courseNature || '无',
                <select className="ca-select" style={{ maxWidth: 220 }} value={draft.fit.courseNature} onChange={(e) => updateSection('fit', 'courseNature', e.target.value)}>
                  <option value="无">无</option>
                  <option value="必修">必修</option>
                  <option value="选修">选修</option>
                  <option value="限选">限选</option>
                  <option value="实践">实践</option>
                </select>
              )}
              {renderRow(
                '课程标签',
                (current.fit.tags || []).length ? (
                  <div className="ca-tag-list" style={{ justifyContent: 'flex-start' }}>
                    {current.fit.tags.map((tag) => <span key={tag} className="ca-pill">{tag}</span>)}
                  </div>
                ) : '无',
                <input
                  className="ca-input"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="多个标签用顿号或空格分隔"
                />
              )}
              {renderRow(
                '面向对象',
                current.fit.audience,
                <input className="ca-input" value={draft.fit.audience} onChange={(e) => updateSection('fit', 'audience', e.target.value)} />
              )}
              {renderRow(
                '先修模式',
                current.fit.preMode || '无',
                <select className="ca-select" style={{ maxWidth: 220 }} value={draft.fit.preMode} onChange={(e) => updateSection('fit', 'preMode', e.target.value)}>
                  <option value="无">无</option>
                  <option value="无强制前置">无强制前置</option>
                  <option value="建议先修">建议先修</option>
                  <option value="必须先修">必须先修</option>
                </select>
              )}
            </div>
          )}

          {activeTab === 'display' && (
            <div className="ca-info-grid">
              {renderRow(
                '课程预告片',
                current.display.trailer || '无',
                <input className="ca-input" value={draft.display.trailer} onChange={(e) => updateSection('display', 'trailer', e.target.value)} placeholder="请输入视频链接或填写无" />
              )}
              {renderRow(
                '课程老师',
                current.display.teacher,
                <input className="ca-input" value={draft.display.teacher} onChange={(e) => updateSection('display', 'teacher', e.target.value)} />
              )}
              {renderRow(
                '课程封面',
                <div
                  className="ca-cover-box"
                  style={current.display.coverUrl ? { backgroundImage: `url(${current.display.coverUrl})` } : { background: coverTheme.gradient }}
                >
                  <strong>{state.info.basic.nameZh}</strong>
                  <span>{state.info.basic.code}</span>
                </div>,
                <div>
                  <div
                    className="ca-cover-box"
                    style={draft.display.coverUrl ? { backgroundImage: `url(${draft.display.coverUrl})` } : { background: coverTheme.gradient }}
                  >
                    <strong>{draft.basic.nameZh || state.info.basic.nameZh}</strong>
                    <span>{draft.basic.code || state.info.basic.code}</span>
                  </div>
                  <div className="ca-theme-dots">
                    {COVER_THEMES.map((theme) => (
                      <button
                        key={theme.key}
                        type="button"
                        aria-label={`选择${theme.label}封面配色`}
                        className={`ca-theme-dot ${!draft.display.coverUrl && draft.display.coverTheme === theme.key ? 'selected' : ''}`}
                        style={{ background: theme.gradient }}
                        onClick={() => setDraft((prev) => ({ ...prev, display: { ...prev.display, coverTheme: theme.key, coverUrl: '' } }))}
                      />
                    ))}
                    <label className="ca-btn mini" style={{ cursor: 'pointer' }}>
                      <Icon name="upload" size={14} />上传封面图
                      <input type="file" accept="image/*" hidden onChange={handleCoverFile} />
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
