import { useEffect, useRef, useState } from 'react';
import {
  Robot,
  ChalkboardTeacher,
  CheckSquareOffset,
  Toolbox,
  Lightbulb,
  Sparkle,
  CaretDown,
  CaretUp,
  ArrowLineLeft,
  ArrowLineRight,
  Database,
} from '@phosphor-icons/react';
import { Modal } from '../components/Modal';
import { CorrectingAssistant } from './CorrectingAssistant';
import { CustomAgentWorkspace } from './CustomAgentWorkspace';
import {
  COURSE_KNOWLEDGE_BASES,
  loadGradingState,
  saveGradingState,
  loadAgentsState,
  saveAgentsState,
} from './model.mjs';
import './ai-center.css';

export const AI_CENTER_PAGES = [
  'intelligent-accompany',
  'lesson-prepare-assistant',
  'correcting-assistant',
  'teaching-toolkit',
  'prompt-library',
];

export function readAiCenterPage() {
  const path = location.hash.split('?')[0];
  if (!path.startsWith('#ai-center/')) return 'correcting-assistant';
  const seg = path.slice('#ai-center/'.length);
  return AI_CENTER_PAGES.includes(seg) ? seg : 'correcting-assistant';
}

const TOOL_MENU = [
  { id: 'intelligent-accompany', title: '24小时智能学伴', desc: '个性化问答学习', Icon: Robot, tone: 'sky' },
  { id: 'lesson-prepare-assistant', title: '智能备课助手', desc: '辅助教学设计', Icon: ChalkboardTeacher, tone: 'violet' },
  { id: 'correcting-assistant', title: '智能批改', desc: '批改作业、评价反馈', Icon: CheckSquareOffset, tone: 'blue' },
  { id: 'teaching-toolkit', title: '教学百宝箱', desc: '辅助教学的工具集', Icon: Toolbox, tone: 'indigo' },
];

export function AiCenter({ page, onNavigate, courseName, versions = [], onNotice, restrictedMode = false }) {
  const handleSelectTool = (id) => {
    if (restrictedMode && id !== 'correcting-assistant' && id !== 'intelligent-accompany') {
      onNotice?.('该模块尚未开放');
      return;
    }
    onNavigate(id);
  };
  const [gradingState, setGradingState] = useState(() => loadGradingState());
  const [agentsState, setAgentsState] = useState(() => loadAgentsState());
  const [sideCollapsed, setSideCollapsed] = useState(false);
  const [kbOpen, setKbOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const kbRef = useRef(null);

  useEffect(() => {
    saveGradingState(gradingState);
  }, [gradingState]);

  useEffect(() => {
    saveAgentsState(agentsState);
  }, [agentsState]);

  useEffect(() => {
    if (!kbOpen) return;
    const onDown = (e) => {
      if (!kbRef.current?.contains(e.target)) setKbOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setKbOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [kbOpen]);

  const openClassIds = gradingState.openClassIds || [];
  const toggleClass = (classId) => {
    setGradingState((prev) => {
      const set = new Set(prev.openClassIds || []);
      if (set.has(classId)) set.delete(classId);
      else set.add(classId);
      return { ...prev, openClassIds: Array.from(set) };
    });
  };

  return (
    <div className={`ac-layout ${sideCollapsed ? 'collapsed' : ''}`}>
      <aside className="ac-left-side" aria-label="AI应用菜单">
        <div className="ac-collapse-row">
          <button
            type="button"
            className="ac-collapse-btn"
            aria-label={sideCollapsed ? '展开AI应用栏' : '收起AI应用栏'}
            onClick={() => setSideCollapsed((v) => !v)}
          >
            {sideCollapsed ? <ArrowLineRight size={15} /> : <ArrowLineLeft size={15} />}
          </button>
        </div>

        <div className="ac-menu-scroll">
          <ul className="ac-tool-menu">
            {TOOL_MENU.map(({ id, title, desc, Icon, tone }) => {
              const active = page === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={`ac-tool-item ${active ? 'active' : ''}`}
                    title={title}
                    onClick={() => handleSelectTool(id)}
                  >
                    <span className={`ac-tool-icon tone-${tone}`}>
                      <Icon size={20} weight={active ? 'fill' : 'duotone'} />
                    </span>
                    {!sideCollapsed && (
                      <span className="ac-tool-text">
                        <strong>{title}</strong>
                        <small>{desc}</small>
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="ac-sep-line" />

          <button
            type="button"
            className={`ac-func-item ${page === 'prompt-library' ? 'active' : ''}`}
            title="指令库"
            onClick={() => handleSelectTool('prompt-library')}
          >
            <span className="ac-func-icon">
              <Lightbulb size={18} weight="duotone" />
            </span>
            {!sideCollapsed && <span>指令库</span>}
          </button>
        </div>

        {!sideCollapsed && (
          <section className="ac-bottom-info">
            <button
              type="button"
              className="ac-publish-btn"
              onClick={() => setPublishOpen(true)}
            >
              <Sparkle size={16} weight="fill" />
              开放 AI 应用
            </button>
            <ul className="ac-usage-list">
              <li>
                <span>使用情况</span>
                <strong>{openClassIds.length}个班级正在使用</strong>
              </li>
              <li className="ac-kb-row" ref={kbRef}>
                <span>已连接</span>
                <button
                  type="button"
                  className="ac-kb-trigger"
                  aria-expanded={kbOpen}
                  onClick={() => setKbOpen((v) => !v)}
                >
                  {COURSE_KNOWLEDGE_BASES.length}个知识库
                  {kbOpen ? <CaretUp size={12} /> : <CaretDown size={12} />}
                </button>
                {kbOpen && (
                  <div className="ac-kb-popover" role="region" aria-label="已连接知识库">
                    {COURSE_KNOWLEDGE_BASES.map((kb) => (
                      <div key={kb.id} className="ac-kb-item">
                        <Database size={14} />
                        <div>
                          <strong>{kb.name}</strong>
                          <small>{kb.docCount} 份文档 · {kb.chunkCount} 切片</small>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </li>
            </ul>
          </section>
        )}
      </aside>

      <div className="ac-router-view">
        {page === 'correcting-assistant' && (
          <CorrectingAssistant
            state={gradingState}
            setState={setGradingState}
            onNotice={onNotice}
          />
        )}

        {page === 'intelligent-accompany' && (
          <CustomAgentWorkspace
            state={agentsState}
            setState={setAgentsState}
            onNotice={onNotice}
          />
        )}

        {page === 'lesson-prepare-assistant' && (
          <section className="ac-secondary-card">
            <span className="ac-tool-icon tone-violet lg">
              <ChalkboardTeacher size={32} weight="duotone" />
            </span>
            <h2>智能备课助手</h2>
            <p>围绕「{courseName}」教学目标生成教案框架、任务单与课堂提问建议。当前教学应用已连接 {COURSE_KNOWLEDGE_BASES.length} 个课程知识库。</p>
            <div className="ac-secondary-actions">
              <button type="button" className="ca-btn-primary-sm" onClick={() => onNavigate('correcting-assistant')}>
                进入智能批改
              </button>
              <button type="button" className="ca-btn-soft" onClick={() => onNavigate('intelligent-accompany')}>
                维护自定义智能体
              </button>
            </div>
          </section>
        )}

        {page === 'teaching-toolkit' && (
          <section className="ac-secondary-card">
            <span className="ac-tool-icon tone-indigo lg">
              <Toolbox size={32} weight="duotone" />
            </span>
            <h2>教学百宝箱</h2>
            <p>集中管理课程高频辅助工具，包含规则模板库、课堂互动出题与实训核查清单。</p>
            <div className="ac-secondary-actions">
              <button type="button" className="ca-btn-primary-sm" onClick={() => onNavigate('correcting-assistant')}>
                进入智能批改
              </button>
            </div>
          </section>
        )}

        {page === 'prompt-library' && (
          <section className="ac-prompt-lib">
            <header>
              <h2>指令库</h2>
              <p>汇总「{courseName}」已沉淀的批阅指令与输出规范，可直接用于批改规则与自定义智能体。</p>
            </header>
            <div className="ac-prompt-grid">
              {gradingState.rules
                .filter((r) => r.instructionPrompt)
                .map((r) => (
                  <article key={r.id} className="ca-card">
                    <div className="ca-card-head">
                      <h3>{r.name}</h3>
                      <span className="ca-ver-pill">{r.version}</span>
                    </div>
                    <pre className="ca-prompt-pre">{r.instructionPrompt.slice(0, 260)}{r.instructionPrompt.length > 260 ? '…' : ''}</pre>
                    <div className="ca-sample-footer">
                      <button
                        type="button"
                        className="ca-btn-soft"
                        onClick={() => {
                          setGradingState((prev) => ({ ...prev, activeRuleId: r.id }));
                          onNavigate('correcting-assistant');
                        }}
                      >
                        在智能批改中查看
                      </button>
                    </div>
                  </article>
                ))}
            </div>
          </section>
        )}
      </div>

      {publishOpen && (
        <Modal
          title="开放 AI 应用至教学班"
          className="ca-modal"
          onClose={() => setPublishOpen(false)}
          footer={
            <>
              <button type="button" className="outlined" onClick={() => setPublishOpen(false)}>
                取消
              </button>
              <button
                type="button"
                className="primary"
                onClick={() => {
                  setPublishOpen(false);
                  onNotice?.(`已保存开放配置（${openClassIds.length} 个班级）`);
                }}
              >
                确认开放
              </button>
            </>
          }
        >
          <div className="ca-modal-form">
            <p className="ca-muted">勾选需要开放「智能批改」与「24小时智能学伴」的教学班级：</p>
            <div className="ca-checkbox-col">
              {versions.map((cls) => (
                <label key={cls.id} className="ca-check">
                  <input
                    type="checkbox"
                    checked={openClassIds.includes(cls.id)}
                    onChange={() => toggleClass(cls.id)}
                  />
                  {cls.name}（{cls.versionLabel} · {cls.members}人）
                </label>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
