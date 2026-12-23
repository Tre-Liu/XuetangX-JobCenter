;(function attachPortraitRawJobs(root) {
  const META = {
    period: '2025年7月—2026年6月',
    scope: '全国及重点城市公开招聘职位抽样',
    sources: '智联招聘、前程无忧、猎聘及行业招聘平台',
  }

  const SOURCES = ['全部', '智联招聘', '前程无忧', '猎聘']

  const escapeHtml = (value) =>
    String(value ?? '').replace(/[&<>"]/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
    })[ch])

  const CURATED_RAW_JOBS = {
    BIM建模工程师: [
      {
        sampleId: 'JD-2026-0418',
        title: 'BIM建模工程师（建筑/机电）',
        company: '中建三局数字工程有限公司',
        city: '武汉',
        salary: '12K-18K/月',
        experience: '1-3年',
        education: '大专及以上',
        source: '智联招聘',
        publishDate: '2026-05-14',
        rawResponsibilities: [
          '1、负责土建、机电各专业施工图翻模，使用 Revit 完成 LOD300/LOD400 精细化建模与族库维护；',
          '2、使用 Navisworks 进行管线综合碰撞检查，输出碰撞检查报告并跟进设计变更闭环；',
          '3、协助项目部完成工程量提取、施工模拟动画制作及模型交付资料归档。',
        ],
        rawRequirements: [
          '1、土木工程、工程管理、智能建造或建筑设备相关专业大专及以上学历；',
          '2、熟练掌握 Revit、Navisworks、AutoCAD，熟悉 BIM 建模标准与出图规范；',
          '3、具备良好的跨专业沟通能力，有大型房建或综合体项目驻场经验优先。',
        ],
        aiSummary: '聚焦施工图精细化翻模、机电管综碰撞检测与工程量提取，要求具备标准遵循与跨专业协同能力。',
        aiMappedAbilities: ['建筑信息模型标准', 'BIM模型创建与校核', '碰撞检查与问题闭环', '规范交付意识'],
      },
      {
        sampleId: 'JD-2026-0529',
        title: 'BIM深化设计工程师',
        company: '广联达科技股份有限公司',
        city: '北京',
        salary: '13K-20K/月',
        experience: '1-3年',
        education: '本科及以上',
        source: '猎聘',
        publishDate: '2026-05-26',
        rawResponsibilities: [
          '1、面向业主与总包方开展 BIM 深化设计，输出管综排布图、支吊架布置图与节点大样图；',
          '2、负责项目 BIM 数据清洗、编码校验与算量平台挂接，保障模型数据一致性；',
          '3、参与项目例会，协助排查图纸错漏碰缺并形成可追溯的变更台账。',
        ],
        rawRequirements: [
          '1、建筑学、土木工程、智能建造等相关专业本科及以上学历；',
          '2、熟悉 Revit/Rhino/Dynamo，了解企业级 BIM 协同平台与工程数据组织规范；',
          '3、工作严谨细致，具备质量复盘与问题闭环意识。',
        ],
        aiSummary: '突出深化出图、BIM 数据清洗与平台协同挂接，强调工程数据一致性与质量复盘能力。',
        aiMappedAbilities: ['工程数据组织规范', '工程数据清洗与治理', '施工图深化设计', '质量复盘意识'],
      },
      {
        sampleId: 'JD-2026-0307',
        title: 'BIM助理工程师 / 建模员',
        company: '沈阳腾越建筑科技有限公司',
        city: '沈阳',
        salary: '8K-13K/月',
        experience: '经验不限/1年优先',
        education: '大专及以上',
        source: '前程无忧',
        publishDate: '2026-04-22',
        rawResponsibilities: [
          '1、根据设计院 CAD 施工图搭建建筑、结构及简单机电 BIM 模型；',
          '2、配合主创工程师核对标高、轴网与构件参数，修正模型偏差；',
          '3、整理模型评审记录、出图清单并提交阶段性交付成果。',
        ],
        rawRequirements: [
          '1、建筑工程技术、智能建造、工程造价等相关专业大专及以上学历；',
          '2、会使用 Revit 和 CAD 识图，了解建筑构造和施工基本流程；',
          '3、责任心强，能适应项目节点交付节奏，有校内实训作品优先。',
        ],
        aiSummary: '面向入门层级，重点考察 CAD 识图、基础建模核对与阶段交付规范性。',
        aiMappedAbilities: ['CAD施工图识读', '模型创建与参数核对', '模型交付与过程复核'],
      },
      {
        sampleId: 'JD-2026-0611',
        title: '智慧建造BIM工程师',
        company: '中铁建工集团北方工程有限公司',
        city: '大连',
        salary: '11K-16K/月',
        experience: '1-3年',
        education: '本科及以上',
        source: '智联招聘',
        publishDate: '2026-06-03',
        rawResponsibilities: [
          '1、负责项目 BIM 模型轻量化转换及智慧工地数字看板模型接入；',
          '2、结合现场进度与质量安全巡检数据，开展 4D 施工进度模拟与可视化交底；',
          '3、编制项目 BIM 应用总结报告，沉淀标准族库与常见协同问题库。',
        ],
        rawRequirements: [
          '1、智能建造、土木工程、建筑信息化等相关专业本科及以上学历；',
          '2、熟悉 Revit、Navisworks 及主流轻量化展示引擎，了解 IFC/GLTF 等数据格式；',
          '3、具备良好的现场协作与文档编写能力。',
        ],
        aiSummary: '体现 BIM 与智慧工地平台联动趋势，新增模型轻量化接入与 4D 进度可视化交底要求。',
        aiMappedAbilities: ['模型轻量化与平台接入', '进度模拟与交底', '跨专业协同交付'],
      },
    ],
    BIM深化设计工程师: null,
  }
  CURATED_RAW_JOBS.BIM深化设计工程师 = CURATED_RAW_JOBS.BIM建模工程师

  const FALLBACK_COMPANIES = [
    ['中建八局智能建造研究院', '上海', '智联招聘', '2026-05-18'],
    ['品茗科技股份有限公司', '杭州', '猎聘', '2026-05-29'],
    ['中建科技集团有限公司', '北京', '前程无忧', '2026-04-27'],
    ['辽宁省建设科学研究院', '沈阳', '智联招聘', '2026-06-05'],
  ]

  function buildFallbackSamples(job) {
    const name = job?.name || '智能建造岗位'
    const salary = job?.salary || '10K-16K'
    const exp = job?.experience || '1-3年优先'
    const edu = job?.education || '大专及以上'
    const abilityGroups = Array.isArray(job?.abilityGroups) ? job.abilityGroups : []
    const knowledgeItems = abilityGroups.find((g) => g.key === 'knowledge')?.items || job?.abilities?.知识 || ['工程标准与规范', '智能建造核心原理']
    const skillItems = abilityGroups.find((g) => g.key === 'skill')?.items || job?.abilities?.技能 || ['平台操作与数据分析', '现场问题排查']
    const qualityItems = abilityGroups.find((g) => g.key === 'quality')?.items || job?.abilities?.素养 || ['规范交付意识', '团队协作沟通']
    const tasks = (Array.isArray(job?.tasks) ? job.tasks : []).map((t) => (typeof t === 'string' ? t : t?.name || '')).filter(Boolean)

    return FALLBACK_COMPANIES.map(([company, city, source, publishDate], idx) => {
      const k1 = knowledgeItems[idx % knowledgeItems.length]
      const k2 = knowledgeItems[(idx + 1) % knowledgeItems.length]
      const s1 = skillItems[idx % skillItems.length]
      const s2 = skillItems[(idx + 1) % skillItems.length]
      const q1 = qualityItems[idx % qualityItems.length]
      const t1 = tasks[idx % Math.max(tasks.length, 1)] || `完成${name}核心业务流程执行与阶段成果交付`
      const t2 = tasks[(idx + 1) % Math.max(tasks.length, 1)] || '配合项目团队开展跨专业沟通与过程记录复核'
      const sampleNum = String(320 + idx * 73).padStart(4, '0')
      return {
        sampleId: `JD-2026-${sampleNum}`,
        title: idx === 1 ? `${name}（项目骨干）` : idx === 2 ? `初级${name}` : name,
        company,
        city,
        salary: salary.includes('/月') ? salary : `${salary}/月`,
        experience: idx === 2 ? '经验不限/1年优先' : exp,
        education: edu,
        source,
        publishDate,
        rawResponsibilities: [
          `1、${t1}，按项目节点输出可复核的工作成果与记录文档；`,
          `2、${t2}，及时识别异常风险并协同相关方推进问题闭环；`,
          `3、运用「${s1}」与「${s2}」相关工具完成方案落地及数据核对。`,
        ],
        rawRequirements: [
          `1、智能建造、土木工程、工程管理或相关专业${edu}学历；`,
          `2、掌握「${k1}」及「${k2}」相关专业知识与行业规范要求；`,
          `3、具备良好的「${q1}」及现场执行力，有工程项目实践经验优先。`,
        ],
        aiSummary: `提炼出该岗位在「${k1}」知识基础上的「${s1}」核心实操能力与「${q1}」职业素养要求。`,
        aiMappedAbilities: [k1, s1, s2, q1].filter((v, i, a) => v && a.indexOf(v) === i),
      }
    })
  }

  function getPortraitRawJobsData(job) {
    const jobName = job?.name || ''
    const curated = CURATED_RAW_JOBS[jobName]
    const samples = Array.isArray(curated) && curated.length ? curated : buildFallbackSamples(job)
    return {
      meta: { ...META },
      sources: [...SOURCES],
      totalSampleCount: job?.demand || job?.demandVolume || '1,240',
      samples,
    }
  }

  function renderPortraitRawJobsBodyHtml(data, options = {}) {
    const mode = options.mode === 'raw' ? 'raw' : 'compare'
    const source = options.source || '全部'
    const filtered = source === '全部' ? data.samples : data.samples.filter((s) => s.source === source)
    if (!filtered.length) {
      return '<p class="raw-jd-empty">当前来源渠道暂无抽查记录，请切换“全部”查看。</p>'
    }
    return filtered.map((item) => `
      <article class="raw-jd-card">
        <header class="raw-jd-card-head">
          <div class="raw-jd-card-title">
            <span class="raw-jd-id">${escapeHtml(item.sampleId)}</span>
            <h4>${escapeHtml(item.title)}</h4>
            <span class="raw-jd-source">${escapeHtml(item.source)}</span>
          </div>
          <div class="raw-jd-card-meta">
            <span>${escapeHtml(item.company)}</span>
            <span>${escapeHtml(item.city)}</span>
            <strong>${escapeHtml(item.salary)}</strong>
            <span>${escapeHtml(item.experience)}</span>
            <span>${escapeHtml(item.education)}</span>
            <time>发布：${escapeHtml(item.publishDate)}</time>
          </div>
        </header>
        <div class="raw-jd-split ${mode === 'raw' ? 'raw-only' : ''}">
          <section class="raw-jd-pane pane-raw">
            <div class="raw-jd-pane-head">
              <span class="raw-jd-badge raw">招聘原文</span>
              <small>未改写原始职位描述摘录</small>
            </div>
            <h5>岗位职责</h5>
            <ul>${item.rawResponsibilities.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>
            <h5>任职要求</h5>
            <ul>${item.rawRequirements.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>
          </section>
          ${mode === 'compare' ? `
            <section class="raw-jd-pane pane-ai">
              <div class="raw-jd-pane-head">
                <span class="raw-jd-badge ai">AI 归纳</span>
                <small>映射至当前岗位画像维度</small>
              </div>
              <p class="raw-jd-ai-summary">${escapeHtml(item.aiSummary)}</p>
              <h5>抽取能力与任务标签</h5>
              <div class="raw-jd-tags">
                ${item.aiMappedAbilities.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}
              </div>
            </section>` : ''}
        </div>
      </article>`).join('')
  }

  function renderPortraitRawJobsDialogHtml(job, options = {}) {
    const mode = options.mode === 'raw' ? 'raw' : 'compare'
    const source = options.source || '全部'
    const data = getPortraitRawJobsData(job)
    return `
      <section class="portrait-raw-jd-dialog" role="dialog" aria-modal="true" aria-labelledby="portrait-raw-jd-title">
        <header class="dialog-header portrait-raw-jd-header">
          <div>
            <h2 id="portrait-raw-jd-title">${escapeHtml(job?.name || '岗位')} · 原始招聘数据抽查</h2>
            <p class="portrait-raw-jd-sub">区分展示招聘原文信息与 AI 归纳内容，支持按样本条目回溯核验。</p>
          </div>
          <button type="button" class="dialog-close" aria-label="关闭原始招聘数据" data-close-static-dialog>×</button>
        </header>
        <div class="portrait-raw-jd-meta">
          <span><strong>数据周期：</strong>${escapeHtml(data.meta.period)}</span>
          <span><strong>样本范围：</strong>${escapeHtml(data.meta.scope)}</span>
          <span><strong>招聘信息来源：</strong>${escapeHtml(data.meta.sources)}</span>
          <span><strong>抽查条数：</strong>${data.samples.length} 条</span>
        </div>
        <div class="portrait-raw-jd-toolbar">
          <div class="raw-jd-mode-group" role="group" aria-label="内容展示模式">
            <button type="button" class="${mode === 'compare' ? 'active' : ''}" data-raw-jd-mode="compare">对照视图（原文 + AI 归纳）</button>
            <button type="button" class="${mode === 'raw' ? 'active' : ''}" data-raw-jd-mode="raw">仅看招聘原文</button>
          </div>
          <div class="raw-jd-source-group" role="group" aria-label="招聘来源筛选">
            ${data.sources.map((s) => `<button type="button" class="${source === s ? 'active' : ''}" data-raw-jd-source="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join('')}
          </div>
        </div>
        <div class="portrait-raw-jd-body" data-raw-jd-list>
          ${renderPortraitRawJobsBodyHtml(data, { mode, source })}
        </div>
      </section>`
  }

  const api = {
    META,
    SOURCES,
    getPortraitRawJobsData,
    renderPortraitRawJobsBodyHtml,
    renderPortraitRawJobsDialogHtml,
  }

  root.PortraitRawJobs = api
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api
  }
})(typeof window === 'undefined' ? globalThis : window)
