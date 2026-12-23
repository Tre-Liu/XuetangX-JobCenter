import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  PaperPlaneTilt,
  Robot,
  ArrowCounterClockwise,
  Eye,
} from '@phosphor-icons/react';
import { Modal } from '../components/Modal';
import { CollabPermissionsPanel } from './CollabPermissionsPanel';
import {
  COURSE_KNOWLEDGE_BASES,
  createCustomAgent,
  commitAgentVersion,
  rollbackAgentVersion,
  runAgentDebugMessage,
  addCollaboratorToItem,
  updateCollaboratorRoleInItem,
  removeCollaboratorFromItem,
  updateItemShareScope,
} from './model.mjs';

function makeAgentDraft(agent) {
  return {
    name: agent.name,
    description: agent.description || '',
    systemPrompt: agent.systemPrompt || '',
    welcomeMessage: agent.welcomeMessage || '',
    knowledgeBaseIds: [...(agent.knowledgeBaseIds || [])],
    temperature: agent.temperature ?? 0.3,
    status: agent.status || 'published',
  };
}

export function CustomAgentWorkspace({ state, setState, onNotice }) {
  const [activeTab, setActiveTab] = useState('config'); // config | versions | collab
  const [createModal, setCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [saveModal, setSaveModal] = useState(false);
  const [saveNote, setSaveNote] = useState('');
  const [snapshotModal, setSnapshotModal] = useState(null);
  const [debugInput, setDebugInput] = useState('');

  const activeAgent = useMemo(
    () => state.agents.find((a) => a.id === state.activeAgentId) || state.agents[0],
    [state.agents, state.activeAgentId]
  );

  const [draft, setDraft] = useState(() => makeAgentDraft(activeAgent));
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setDraft(makeAgentDraft(activeAgent));
    setDirty(false);
  }, [activeAgent.id, activeAgent.version]);

  const updateDraft = (patch) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  };

  const updateCollabAgent = (fn) => {
    setState((prev) => ({
      ...prev,
      agents: prev.agents.map((a) => (a.id === activeAgent.id ? fn(a) : a)),
    }));
  };

  const sendDebug = (e) => {
    e?.preventDefault();
    if (!debugInput.trim()) return;
    setState((prev) => runAgentDebugMessage(prev, activeAgent.id, debugInput));
    setDebugInput('');
    onNotice?.('已生成调试回复并记录日志');
  };

  const handleSave = () => {
    setState((prev) => commitAgentVersion(prev, activeAgent.id, draft, { note: saveNote }));
    setSaveModal(false);
    setSaveNote('');
    setDirty(false);
    onNotice?.('智能体配置已保存并发布新版本');
  };

  return (
    <div className="ca-manager-layout">
      <aside className="ca-side-panel" aria-label="课程自定义智能体列表">
        <h4 className="ca-side-title">24小时智能学伴</h4>
        <div className="ca-rule-list-scroll">
          <div className="ca-rule-group">
            <div className="ca-rule-group-title">专业自定义智能体</div>
            <ul className="ca-rule-list">
              {state.agents.map((agent) => (
                <li key={agent.id} className={`ca-rule-item ${agent.id === activeAgent.id ? 'active' : ''}`}>
                  <button
                    type="button"
                    className="ca-rule-item-btn"
                    onClick={() => setState((prev) => ({ ...prev, activeAgentId: agent.id }))}
                  >
                    <span className="ca-rule-item-name">{agent.name}</span>
                    <small className="ca-mini-ver">{agent.version}</small>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="ca-side-footer">
          <button
            type="button"
            className="ca-create-btn"
            onClick={() => {
              setNewName('');
              setNewDesc('');
              setCreateModal(true);
            }}
          >
            <Plus size={14} weight="bold" />
            <span>新建智能体</span>
          </button>
        </div>
      </aside>

      <section className="ca-main-panel">
        <header className="ca-main-header">
          <div className="ca-main-title-row">
            <Robot size={18} className="ca-accent-icon" />
            <h3>{activeAgent.name}</h3>
            <span className="ca-ver-pill">{activeAgent.version}</span>
            <span className={`ca-status-chip ${activeAgent.status === 'published' ? 'pub' : 'draft'}`}>
              {activeAgent.status === 'published' ? '已发布' : '调试中'}
            </span>
          </div>

          <div className="ca-header-right">
            <div className="ca-view-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'config'}
                className={activeTab === 'config' ? 'active' : ''}
                onClick={() => setActiveTab('config')}
              >
                配置与调试
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'versions'}
                className={activeTab === 'versions' ? 'active' : ''}
                onClick={() => setActiveTab('versions')}
              >
                版本管理
                <span className="ca-tab-badge">{activeAgent.versions?.length || 0}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'collab'}
                className={activeTab === 'collab' ? 'active' : ''}
                onClick={() => setActiveTab('collab')}
              >
                协作者与权限
                <span className="ca-tab-badge">{activeAgent.collaborators?.length || 0}</span>
              </button>
            </div>
            {activeTab === 'config' && (
              <button
                type="button"
                className="ca-btn-primary-sm"
                onClick={() => setSaveModal(true)}
              >
                {dirty ? '保存并发布新版本' : '发布新版本'}
              </button>
            )}
          </div>
        </header>

        <div className="ca-body-scroll">
          <div className="ca-content-inner wide">
            {activeTab === 'config' && (
              <div className="ca-agent-split">
                <section className="ca-card ca-agent-form">
                  <div className="ca-card-head">
                    <h3>智能体配置</h3>
                    <select
                      aria-label="发布状态"
                      className="ca-role-select"
                      value={draft.status}
                      onChange={(e) => updateDraft({ status: e.target.value })}
                    >
                      <option value="published">已发布</option>
                      <option value="draft">调试中</option>
                    </select>
                  </div>
                  <label className="ca-form-item">
                    <span>智能体名称</span>
                    <input value={draft.name} onChange={(e) => updateDraft({ name: e.target.value })} />
                  </label>
                  <label className="ca-form-item">
                    <span>功能简介</span>
                    <textarea
                      rows={2}
                      value={draft.description}
                      onChange={(e) => updateDraft({ description: e.target.value })}
                    />
                  </label>
                  <label className="ca-form-item">
                    <span>系统提示词</span>
                    <textarea
                      rows={5}
                      value={draft.systemPrompt}
                      onChange={(e) => updateDraft({ systemPrompt: e.target.value })}
                    />
                  </label>
                  <label className="ca-form-item">
                    <span>欢迎语</span>
                    <textarea
                      rows={2}
                      value={draft.welcomeMessage}
                      onChange={(e) => updateDraft({ welcomeMessage: e.target.value })}
                    />
                  </label>
                  <div className="ca-form-item">
                    <span>关联知识库</span>
                    <div className="ca-checkbox-col">
                      {COURSE_KNOWLEDGE_BASES.map((kb) => {
                        const checked = (draft.knowledgeBaseIds || []).includes(kb.id);
                        return (
                          <label key={kb.id} className="ca-check">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                const set = new Set(draft.knowledgeBaseIds || []);
                                if (e.target.checked) set.add(kb.id);
                                else set.delete(kb.id);
                                updateDraft({ knowledgeBaseIds: Array.from(set) });
                              }}
                            />
                            {kb.name}（{kb.docCount} 份文档）
                          </label>
                        );
                      })}
                    </div>
                  </div>
                  <label className="ca-form-item">
                    <span>回复发散度：{draft.temperature}</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={draft.temperature}
                      onChange={(e) => updateDraft({ temperature: Number(e.target.value) })}
                    />
                  </label>
                </section>

                <section className="ca-card ca-agent-debug">
                  <div className="ca-card-head">
                    <h3>实时调试对话</h3>
                    <span className="ca-count-chip">当前版本 {activeAgent.version}</span>
                  </div>
                  <div className="ca-chat-stream">
                    <div className="ca-chat-msg bot">
                      <span className="ca-chat-role">{activeAgent.name}</span>
                      <p>{draft.welcomeMessage}</p>
                    </div>
                    {[...(activeAgent.debugSessions || [])].reverse().map((s) => (
                      <div key={s.id} className="ca-chat-pair">
                        <div className="ca-chat-msg user">
                          <span className="ca-chat-role">
                            {s.operator} · {s.timestamp}
                          </span>
                          <p>{s.question}</p>
                        </div>
                        <div className="ca-chat-msg bot">
                          <span className="ca-chat-role">
                            {activeAgent.name} · {s.version}
                          </span>
                          <p>{s.answer}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <form className="ca-chat-input" onSubmit={sendDebug}>
                    <input
                      aria-label="输入调试问题"
                      placeholder="输入教学问题验证智能体回复效果"
                      value={debugInput}
                      onChange={(e) => setDebugInput(e.target.value)}
                    />
                    <button type="submit" className="ca-btn-primary-sm" disabled={!debugInput.trim()}>
                      <PaperPlaneTilt size={15} />
                      发送调试
                    </button>
                  </form>
                </section>
              </div>
            )}

            {activeTab === 'versions' && (
              <div className="ca-card">
                <div className="ca-card-head">
                  <div>
                    <h3>版本管理与修改记录</h3>
                    <p>记录每次智能体提示词、知识库关联与参数调整历史，支持快照核验与版本回滚</p>
                  </div>
                </div>
                <div className="ca-version-timeline">
                  {(activeAgent.versions || []).map((ver, idx) => (
                    <article key={ver.id} className="ca-ver-card">
                      <header>
                        <span className={`ca-ver-pill ${idx === 0 ? 'current' : ''}`}>
                          {ver.version} {idx === 0 ? '当前' : ''}
                        </span>
                        <strong>{ver.note}</strong>
                        <span className="ca-muted ca-nowrap">
                          {ver.author}（{ver.role}） · {ver.timestamp}
                        </span>
                      </header>
                      {ver.diffs?.length > 0 && (
                        <ul className="ca-diff-list">
                          {ver.diffs.map((d, di) => (
                            <li key={di}>
                              <span className="ca-diff-field">{d.label}</span>
                              <div className="ca-diff-vals">
                                <span className="before">前：{d.before}</span>
                                <span className="after">后：{d.after}</span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                      <footer>
                        <button type="button" className="ca-btn-soft" onClick={() => setSnapshotModal(ver)}>
                          <Eye size={14} />
                          查看快照
                        </button>
                        {idx > 0 && (
                          <button
                            type="button"
                            className="ca-btn-soft"
                            onClick={() => {
                              setState((prev) => rollbackAgentVersion(prev, activeAgent.id, ver.id));
                              onNotice?.(`已回滚至 ${ver.version}`);
                            }}
                          >
                            <ArrowCounterClockwise size={14} />
                            回滚到此版本
                          </button>
                        )}
                      </footer>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'collab' && (
              <CollabPermissionsPanel
                item={activeAgent}
                entityLabel="智能体"
                onNotice={onNotice}
                onChangeShareScope={(scope) => updateCollabAgent((a) => updateItemShareScope(a, scope))}
                onAddCollaborator={(member) => updateCollabAgent((a) => addCollaboratorToItem(a, member))}
                onUpdateRole={(colId, role) => updateCollabAgent((a) => updateCollaboratorRoleInItem(a, colId, role))}
                onRemoveCollaborator={(colId) => updateCollabAgent((a) => removeCollaboratorFromItem(a, colId))}
              />
            )}
          </div>
        </div>
      </section>

      {createModal && (
        <Modal
          title="新建专业自定义智能体"
          className="ca-modal"
          onClose={() => setCreateModal(false)}
          footer={
            <>
              <button type="button" className="outlined" onClick={() => setCreateModal(false)}>
                取消
              </button>
              <button
                type="button"
                className="primary"
                onClick={() => {
                  setState((prev) => createCustomAgent(prev, { name: newName, description: newDesc }));
                  setCreateModal(false);
                  onNotice?.('已创建新智能体');
                }}
              >
                创建
              </button>
            </>
          }
        >
          <div className="ca-modal-form">
            <label>
              <span>智能体名称</span>
              <input autoFocus value={newName} placeholder="例如：变频调速实训助手" onChange={(e) => setNewName(e.target.value)} />
            </label>
            <label>
              <span>功能简介</span>
              <textarea rows={3} value={newDesc} placeholder="说明该智能体服务的教学场景与目标" onChange={(e) => setNewDesc(e.target.value)} />
            </label>
          </div>
        </Modal>
      )}

      {saveModal && (
        <Modal
          title="发布智能体新版本"
          className="ca-modal"
          onClose={() => setSaveModal(false)}
          footer={
            <>
              <button type="button" className="outlined" onClick={() => setSaveModal(false)}>
                取消
              </button>
              <button type="button" className="primary" onClick={handleSave}>
                确认发布
              </button>
            </>
          }
        >
          <div className="ca-modal-form">
            <label>
              <span>版本说明</span>
              <textarea
                rows={3}
                autoFocus
                placeholder="描述本次提示词、知识库或参数变更内容"
                value={saveNote}
                onChange={(e) => setSaveNote(e.target.value)}
              />
            </label>
          </div>
        </Modal>
      )}

      {snapshotModal && (
        <Modal
          title={`智能体快照：${snapshotModal.version}`}
          className="wide ca-modal"
          onClose={() => setSnapshotModal(null)}
          footer={
            <button type="button" className="primary" onClick={() => setSnapshotModal(null)}>
              关闭
            </button>
          }
        >
          <pre className="ca-json-box ca-prompt-modal">
            {JSON.stringify(snapshotModal.snapshot, null, 2)}
          </pre>
        </Modal>
      )}
    </div>
  );
}
