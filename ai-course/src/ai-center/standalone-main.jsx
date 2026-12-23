import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ChalkboardTeacher,
  Cards,
  IdentificationBadge,
  Sparkle,
  Robot,
  Books,
  Graph,
  ChartLineUp,
  Users,
  Check,
  GraduationCap,
} from '@phosphor-icons/react';
import { AiCenter } from './AiCenter';
import '../styles.css';
import '../classrooms/classroom-shell.css';

const COURSE_NAME = '电气控制与PLC';

const STANDALONE_CLASSES = [
  { id: 'plc-2026-autumn-01', name: '2026秋 · 机电2401班', versionLabel: 'V2.1', members: 48 },
  { id: 'plc-2026-autumn-02', name: '2026秋 · 机电2402班', versionLabel: 'V2.2', members: 46 },
  { id: 'plc-2026-spring-01', name: '2026春 · 机电2301班', versionLabel: 'V1.8', members: 45 },
];

const ALLOWED_PAGES = ['correcting-assistant', 'intelligent-accompany'];

function readInitialPage() {
  const params = new URLSearchParams(location.search);
  const queryPage = params.get('page');
  if (queryPage === 'agent' || queryPage === 'intelligent-accompany') {
    return 'intelligent-accompany';
  }
  const path = location.hash.split('?')[0];
  if (path.startsWith('#ai-center/')) {
    const seg = path.slice('#ai-center/'.length);
    if (ALLOWED_PAGES.includes(seg)) return seg;
  }
  return 'correcting-assistant';
}

const TOP_TABS = [
  { name: '知识库', Icon: Books },
  { name: '课程模型', Icon: Graph },
  { name: 'AI应用', Icon: Sparkle },
  { name: 'AI决策中心', Icon: ChartLineUp },
];

function StandaloneApp() {
  const [page, setPage] = useState(readInitialPage);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const sync = () => setPage(readInitialPage());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const notifyUnavailable = () => setToast('该模块尚未开放');

  const navigate = (nextPage) => {
    if (!ALLOWED_PAGES.includes(nextPage)) {
      notifyUnavailable();
      return;
    }
    setPage(nextPage);
    location.hash = `ai-center/${nextPage}`;
  };

  return (
    <div className="app ai-center-view">
      <aside className="global-rail" aria-label="全局导航栏">
        <button
          type="button"
          className="brand"
          aria-label="课程首页"
          onClick={notifyUnavailable}
          title={COURSE_NAME}
        >
          <GraduationCap size={20} weight="duotone" color="#3b6ea5" />
        </button>
        <nav className="shell-nav" aria-label="全局导航">
          <button type="button" aria-label="课程班级" onClick={notifyUnavailable}>
            <ChalkboardTeacher size={27} />
            <span>课程班级</span>
          </button>
          <button type="button" aria-label="资源库" onClick={notifyUnavailable}>
            <Cards size={27} />
            <span>资源库</span>
          </button>
          <button
            type="button"
            className="active"
            aria-label="AI工作台"
            aria-current="page"
            onClick={() => navigate(page)}
          >
            <IdentificationBadge size={27} />
            <span>AI工作台</span>
          </button>
          <button type="button" aria-label="AI空间" onClick={notifyUnavailable}>
            <Sparkle size={27} />
            <span>AI空间</span>
          </button>
        </nav>
        <div className="rail-bottom">
          <button
            type="button"
            title="智能批改"
            aria-label="智能批改"
            onClick={() => navigate('correcting-assistant')}
          >
            <Robot size={26} />
          </button>
          <div className="rail-line" />
          <span>AI 课程</span>
        </div>
      </aside>

      <header className="topbar">
        <div className="course-name">
          <span className="ai-mark">AI</span>
          {COURSE_NAME}
        </div>
        <nav aria-label="顶部菜单">
          {TOP_TABS.map(({ name, Icon }) => {
            const active = name === 'AI应用';
            return (
              <button
                key={name}
                type="button"
                className={active ? 'active' : ''}
                onClick={active ? () => navigate(page) : notifyUnavailable}
              >
                <Icon size={19} />
                {name}
              </button>
            );
          })}
        </nav>
        <button type="button" className="members" onClick={notifyUnavailable}>
          <Users size={16} />
          成员
        </button>
      </header>

      <main>
        <AiCenter
          page={page}
          onNavigate={navigate}
          courseName={COURSE_NAME}
          versions={STANDALONE_CLASSES}
          onNotice={setToast}
          restrictedMode
        />
      </main>

      {toast && (
        <div className="toast" role="status">
          <Check size={16} />
          {toast}
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StandaloneApp />
  </React.StrictMode>
);
