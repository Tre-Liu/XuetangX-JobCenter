import {managementHomeHref} from '../home-link.mjs';
import '../home-link.css';
import './styles.css';
import { industryDataset, industryMajorSelection as IndustryMajorSelection } from '../../../packages/industry-core/index.mjs';
import chainJobCounts from '../../../packages/industry-core/data/industry-chain-job-counts.json' with { type: 'json' };
import { safeIndustryReturnUrl, createIndustryReturnUrl } from './state.mjs';
import { createIndustryBrowserBridge } from '../../../packages/data-access/industry-browser.mjs';


    document.getElementById('managementHomeLink').href = managementHomeHref(location.href);
    const industryMajorChainData = industryDataset;
    if (!industryMajorChainData) throw new Error('产业链专业数据加载失败');
    const officialIndustryMajors = industryMajorChainData.majors;
    const catalogById = new Map(chainJobCounts.chains.map(chain => [chain.id, chain]));
    for (const chain of industryMajorChainData.chains) {
      if (!catalogById.has(chain.id)) catalogById.set(chain.id, chain);
    }
    const catalogChains = [...catalogById.values()];
    const countFormat = new Intl.NumberFormat('zh-CN');
    const formatChainCount = count => count == null ? '暂无数据' : countFormat.format(count);
    const source = chainJobCounts.source;
    const chainCountBasis = `来源为《${source.workbook.replace(/\.xlsx$/, '')}》${source.snapshotDate}快照，按链内岗位群和岗位去重，关联待核验。`;
    const schoolCatalogIds = [
      'chain-9e9e843530', // 基础设施与城市建设产业链
      'chain-75155ff272', // 人工智能产业链
      'chain-131d5e2458', // 高端装备与智能制造产业链
      'chain-9950c9af20', // 软件与数字安全产业链
      'chain-ca3e2403b8', // 机器人产业链
      'chain-59d9997d54', // 数据要素与数字经济产业链
      'chain-f49e7ff713', // 新能源与电力装备产业链
      'chain-6e6e267028', // 汽车与智能网联汽车产业链
      'chain-7e83ad96d8', // 商贸流通与电子商务产业链
      'chain-b4e85e2302', // 教育服务产业链
    ];
    const schoolCatalogChains = schoolCatalogIds.map(id => catalogById.get(id)).filter(Boolean);
    const schoolCatalogById = new Map(schoolCatalogChains.map(chain => [chain.id, chain]));
    const schoolChainBasis = '来源为校本数据清洗入库产业链，按链内岗位群和岗位去重。';
    document.querySelector('#catalogBasis').textContent = chainCountBasis;
    document.querySelector('#savedChainBasis').textContent = chainCountBasis;
    document.querySelector('#schoolChainBasis').textContent = schoolChainBasis;
    const disabledJobIds = new Set();
    let matchingMode = 'chain';
    let jobMatchingLoading = false;
    let jobMatchingTimer;
    const cancelJobMatching = () => {
      clearTimeout(jobMatchingTimer);
      jobMatchingTimer = undefined;
      jobMatchingLoading = false;
    };
    const cmsAiCourseCreationStateKey = 'major-construction-platform:cms-ai-course-creation';
    const cmsSearchParams = new URLSearchParams(window.location.search);
    const cmsEntryParam = cmsSearchParams.get('entry');
    const cmsProfessionalName = cmsSearchParams.get('majorName') || '智能建造工程专业';
    const schoolDataParam = (cmsSearchParams.get('schoolData') ?? '').trim().toLowerCase();
    const hasSchoolData = !['0', 'false', 'none', 'empty'].includes(schoolDataParam);
    const cmsAiCourseRows = [
      [3182, '萧瑟专业建设520', '是', '学堂自研 - 智谱GLM-4-Plus', '共建课程-专业建设', '黄河大学', '教学平台'],
      [3180, 'm空 专业建设', '是', '学堂自研 - 智谱GLM-4-Plus', '共建课程-专业建设', '黄河大学', '教学平台'],
      [3165, 'm专业建设', '是', '学堂自研 - 智谱GLM-4-Plus', '共建课程-专业建设', '黄河大学', '教学平台'],
      [3139, '萧瑟专业建设512', '是', '学堂自研 - DeepSeek-V3', '共建课程-专业建设', '黄河大学', '教学平台']
    ];
    const courseForm = { name: '', schoolId: '', schoolLabel: '', typeLevel1: '', typeLevel2: '', college: '' };
    const courseStaticErrors = {};
    document.querySelector('#cmsProfessionalName').textContent = cmsProfessionalName;
    const showCourseListPage = () => {
      document.querySelector('#courseListPage').hidden = false;
      document.querySelector('#industryPage').hidden = true;
      document.querySelector('#createCourseOverlay').hidden = true;
    };
    const showIndustryResearchPage = () => {
      document.querySelector('#courseListPage').hidden = true;
      document.querySelector('#industryPage').hidden = false;
      document.querySelector('#createCourseOverlay').hidden = true;
    };
    window.showIndustryResearchPage = showIndustryResearchPage;
    const renderCourseRows = () => {
      document.querySelector('#courseRows').innerHTML = cmsAiCourseRows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}<td><button class="link-button">管理</button></td></tr>`).join('');
    };
    const setStaticCourseError = (field, message = '') => {
      courseStaticErrors[field] = message;
      const errorNode = document.querySelector(`#${field}Error`);
      if (!errorNode) return;
      errorNode.textContent = message;
      errorNode.hidden = message === '';
    };
    const scrollStaticCourseModalToError = () => {
      const firstErrorField = Object.entries(courseStaticErrors).find(([, message]) => message)?.[0];
      if (!firstErrorField) return;
      const target = document.querySelector(`#${firstErrorField}`) || document.querySelector(`#${firstErrorField}Error`);
      target?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    };
    const resetStaticCourseForm = () => {
      Object.assign(courseForm, { name: '', schoolId: '', schoolLabel: '', typeLevel1: '', typeLevel2: '', college: '' });
      document.querySelector('#courseName').value = '';
      document.querySelector('#courseEnglishName').value = '';
      document.querySelector('#courseIntro').value = '';
      document.querySelector('#courseSchool').value = '';
      document.querySelector('#courseTypeLevel1').value = '';
      document.querySelector('#courseTypeLevel2').value = '';
      document.querySelector('#courseCollege').value = '';
      document.querySelector('#schoolExpandedFields').hidden = true;
      ['courseName', 'courseSchool', 'courseType', 'courseCollege'].forEach((field) => setStaticCourseError(field, ''));
    };
    const validateStaticCourseCreation = () => {
      courseForm.name = document.querySelector('#courseName').value.trim();
      courseForm.schoolId = document.querySelector('#courseSchool').value;
      courseForm.schoolLabel = document.querySelector('#courseSchool').selectedOptions[0]?.textContent || '';
      courseForm.typeLevel1 = document.querySelector('#courseTypeLevel1').value;
      courseForm.typeLevel2 = document.querySelector('#courseTypeLevel2').value;
      courseForm.college = document.querySelector('#courseCollege').value;
      document.querySelector('#schoolExpandedFields').hidden = courseForm.schoolId === '';
      setStaticCourseError('courseName', courseForm.name ? '' : '请输入名称');
      setStaticCourseError('courseSchool', courseForm.schoolId ? '' : '请选择所属学校');
      setStaticCourseError('courseType', courseForm.typeLevel1 === '学科共建' && courseForm.typeLevel2 === '专业建设' ? '' : '请选择学科共建 / 专业建设');
      setStaticCourseError('courseCollege', courseForm.college ? '' : '请选择所属学院');
      return !Object.values(courseStaticErrors).some(Boolean);
    };
    const getRecommendedChains = major => {
      const relations = industryMajorChainData.relations
        .filter(relation => relation.majorKey === major.key && catalogById.has(relation.chainId))
        .sort((first, second) => first.order - second.order);
      return IndustryMajorSelection.mergeChains([{
        major,
        chains: relations.map(relation => ({
          ...relation,
          ...catalogById.get(relation.chainId),
        })),
      }]);
    };
    const industryBrowserBridge = createIndustryBrowserBridge(window);
    const selected = new Set();
    const schoolSelected = new Set();
    const catalogPageSize = 8;
    let catalogPage = 1;
    let schoolCatalogPage = 1;
    let initMajorLevel = 'undergraduate';
    let draftMajor = null;
    let configMajor = null;
    let recommendedChains = [];
    const escapeMajorText = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
    let initMajorPage = 1;
    const initMajorPageSize = 8;
    let currentIndustryState = industryBrowserBridge.consume();
    let [savedMajor] = IndustryMajorSelection.restore(officialIndustryMajors, currentIndustryState);
    let graduateAnalysisEnabled = currentIndustryState?.graduateAnalysisEnabled !== false;
    const savedChainIds = recommendations => {
      const recommendedIds = new Set(recommendations.map(chain => chain.id));
      const manualIds = new Set(currentIndustryState.manualChainIds);
      return currentIndustryState.selectedChainIds.filter(id => recommendedIds.has(id) || manualIds.has(id));
    };
    const majorLabel = major => `${major.name}（${major.code} · ${major.sourceLevel}）`;
    const chainTags = chainIds => Array.from(chainIds, id => `<span>${escapeMajorText(catalogById.get(id).name)}</span>`).join('');
    const chainCountCells = chain => `<th scope="row">${escapeMajorText(chain.name)}</th>
      <td>${formatChainCount(chain.jobGroupCount)}</td><td>${formatChainCount(chain.jobCount)}</td>`;
    const persistSelection = () => {
      const selectedChainIds = [...selected];
      const schoolChainIds = [...schoolSelected];
      const recommendedIds = new Set(recommendedChains.map(chain => chain.id));
      currentIndustryState = industryBrowserBridge.write({
        initialized: matchingMode === 'job-name'
          ? true
          : matchingMode === 'school-data'
            ? schoolChainIds.length > 0
            : selected.size > 0,
        matchingMode,
        disabledJobIds: [...disabledJobIds],
        selectedChainIds,
        manualChainIds: selectedChainIds.filter(id => !recommendedIds.has(id)),
        schoolChainIds,
        graduateAnalysisEnabled,
        officialMajor: {
          level: configMajor.uiLevel,
          sourceLevel: configMajor.sourceLevel,
          code: configMajor.code,
          name: configMajor.name,
        },
        selectedAt: new Date().toISOString(),
      });
    };
    const filteredInitMajors = () => {
      const keyword = document.querySelector('#initMajorSearch').value.trim().toLowerCase();
      return officialIndustryMajors.filter((major) =>
        major.uiLevel === initMajorLevel &&
        (!keyword || major.code.toLowerCase().includes(keyword) || major.name.toLowerCase().includes(keyword))
      );
    };
    const buildCompactPageTokens = (currentPage, totalPages) => {
      const visiblePages = new Set([1, totalPages]);
      for (let page = currentPage - 2; page <= currentPage + 2; page += 1) {
        if (page >= 1 && page <= totalPages) visiblePages.add(page);
      }
      return [...visiblePages].sort((left, right) => left - right).reduce((tokens, page, index, pages) => {
        if (index > 0 && page - pages[index - 1] > 1) tokens.push('ellipsis');
        tokens.push(page);
        return tokens;
      }, []);
    };
    const renderInitMajorDraft = () => {
      document.querySelector('#confirmInitMajorPicker').disabled = !draftMajor;
      document.querySelector('#initMajorSelected').textContent = draftMajor
        ? `已选 ${majorLabel(draftMajor)}`
        : '请选择一个专业';
      for (const input of document.querySelectorAll('#initMajorList input')) {
        input.checked = input.value === draftMajor?.key;
        input.closest('label').classList.toggle('selected', input.checked);
      }
    };
    const renderInitMajorOptions = () => {
      const majors = filteredInitMajors();
      const totalPages = Math.max(1, Math.ceil(majors.length / initMajorPageSize));
      initMajorPage = Math.min(Math.max(1, initMajorPage), totalPages);
      const start = (initMajorPage - 1) * initMajorPageSize;
      document.querySelector('#initMajorList').innerHTML = majors.slice(start, start + initMajorPageSize).map(major => `
        <label class="cms-industry-major-option">
          <input type="radio" name="init-official-major" value="${escapeMajorText(major.key)}">
          <span><strong>${escapeMajorText(major.code)} ${escapeMajorText(major.name)}</strong><em>${escapeMajorText(major.sourceLevel)} · ${escapeMajorText(major.category)} / ${escapeMajorText(major.majorCategory)}</em><em>${escapeMajorText(major.matchStatus)}</em></span>
        </label>`).join('') || '<p>未找到相关专业，请调整搜索条件。</p>';
      document.querySelector('#initMajorList').scrollTop = 0;
      document.querySelector('#initMajorPagination').innerHTML = `<button ${initMajorPage === 1 ? 'disabled' : ''} data-init-major-page="${initMajorPage - 1}">上一页</button>` +
        buildCompactPageTokens(initMajorPage, totalPages).map(token => token === 'ellipsis'
          ? '<span class="cms-pagination-ellipsis" aria-hidden="true">…</span>'
          : `<button ${initMajorPage === token ? 'class="active" aria-current="page"' : ''} data-init-major-page="${token}">${token}</button>`).join('') +
        `<button ${initMajorPage === totalPages ? 'disabled' : ''} data-init-major-page="${initMajorPage + 1}">下一页</button>`;
      renderInitMajorDraft();
    };
    const showIndustryConfigStep = configuring => {
      document.querySelector('.cms-industry-major-dialog').classList.toggle('configuring', configuring);
      document.querySelector('#initMajorTitle').textContent = configuring ? '配置产业调研' : '选择教育部备案专业';
      document.querySelector('#initMajorSubtitle').textContent = configuring
        ? `备案专业：${majorLabel(configMajor)}`
        : '选择一个专业，查看相关产业链和岗位。';
      for (const id of ['initMajorStep', 'initMajorPagination', 'confirmInitMajorPicker']) {
        document.getElementById(id).hidden = configuring;
      }
      for (const id of ['chains', 'backToMajorStep', 'saveIndustryConfig']) {
        document.getElementById(id).hidden = !configuring;
      }
      document.querySelector(configuring ? '#initMajorTitle' : '#initMajorSearch').focus();
    };
    const openInitMajorPicker = () => {
      draftMajor = savedMajor;
      configMajor = null;
      if (savedMajor) initMajorLevel = savedMajor.uiLevel;
      document.querySelector('#initMajorSearch').value = '';
      initMajorPage = 1;
      document.querySelectorAll('[data-init-major-level]').forEach(button => {
        const active = button.dataset.initMajorLevel === initMajorLevel;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      document.querySelector('#initMajorPickerOverlay').hidden = false;
      document.querySelector('.cms-workspace').inert = true;
      document.querySelector('.cms-sidebar').inert = true;
      renderInitMajorOptions();
      showIndustryConfigStep(false);
    };
    const closeInitMajorPicker = () => {
      cancelJobMatching();
      document.querySelector('#initMajorPickerOverlay').hidden = true;
      document.querySelector('.cms-workspace').inert = false;
      document.querySelector('.cms-sidebar').inert = false;
      document.querySelector('#topInit').focus();
    };
    const renderSavedConfiguration = () => {
      if (!savedMajor) return;
      const summary = document.querySelector('#associatedMajorResults');
      summary.textContent = `备案专业：${majorLabel(savedMajor)}`;
      summary.hidden = false;
      document.querySelector('#empty').hidden = true;
      document.querySelector('#savedIndustryConfig').hidden = false;
      const savedMode = currentIndustryState.matchingMode;
      const jobMode = savedMode === 'job-name';
      const schoolMode = savedMode === 'school-data';
      document.querySelector('#savedChainSummary').hidden = jobMode;
      document.querySelector('#savedJobSummary').hidden = !jobMode;
      document.querySelector('#savedChainModeBadge').hidden = !schoolMode;
      document.querySelector('#savedChainBasis').textContent = schoolMode ? schoolChainBasis : chainCountBasis;
      if (jobMode) {
        const disabled = new Set(currentIndustryState.disabledJobIds);
        const jobs = currentIndustryState.initialized ? IndustryMajorSelection.matchJobs([savedMajor]) : [];
        const activeCount = jobs.filter(job => !disabled.has(job.id)).length;
        document.querySelector('#savedJobCount').textContent = `${activeCount} / ${jobs.length} 个岗位生效`;
      } else {
        const ids = schoolMode
          ? (currentIndustryState.schoolChainIds || []).filter(id => catalogById.has(id))
          : savedChainIds(getRecommendedChains(savedMajor));
        document.querySelector('#associatedChainCount').textContent = `${ids.length} 条`;
        document.querySelector('#associatedChainList').innerHTML = ids.map(id => `<tr>${chainCountCells(catalogById.get(id))}</tr>`).join('');
        document.querySelector('#savedChainTable').hidden = !ids.length;
        document.querySelector('#associatedChainEmpty').hidden = ids.length > 0;
      }
    };
    const renderDraftConfiguration = () => {
      document.querySelector('#industryResults').scrollTop = 0;
      document.querySelector('#chainEmpty').hidden = recommendedChains.length > 0;
      document.querySelector('#recommendedTable').hidden = recommendedChains.length === 0;
      document.querySelector('#chainList').innerHTML = recommendedChains.map(chain => `
        <tr><th scope="row">${escapeMajorText(chain.name)}${chain.relationType ? ` <small class="chain-relation-tag">${escapeMajorText(chain.relationType)}</small>` : ''}</th>
          <td>${escapeMajorText(chain.node)}</td><td>${chainAction(chain)}</td></tr>`).join('');
      document.querySelector('#catalogSearch').value = '';
      catalogPage = 1;
      document.querySelector('#schoolChainSearch').value = '';
      schoolCatalogPage = 1;
      renderCatalog();
      renderSchoolDataPanel();
      renderMode();
    };
    const confirmInitMajorPicker = () => {
      if (!draftMajor) return;
      if (draftMajor.key !== configMajor?.key) {
        cancelJobMatching();
        configMajor = draftMajor;
        recommendedChains = getRecommendedChains(configMajor);
        const restoring = configMajor.key === savedMajor?.key;
        const ids = restoring ? savedChainIds(recommendedChains) : recommendedChains.map(chain => chain.id);
        selected.clear();
        ids.forEach(id => selected.add(id));
        schoolSelected.clear();
        if (restoring && Array.isArray(currentIndustryState?.schoolChainIds)) {
          currentIndustryState.schoolChainIds.filter(id => schoolCatalogById.has(id)).forEach(id => schoolSelected.add(id));
        }
        disabledJobIds.clear();
        if (restoring) currentIndustryState.disabledJobIds.forEach(id => disabledJobIds.add(id));
        matchingMode = restoring && (currentIndustryState?.matchingMode === 'job-name' || currentIndustryState?.matchingMode === 'school-data')
          ? currentIndustryState.matchingMode
          : 'chain';
        renderDraftConfiguration();
      }
      showIndustryConfigStep(true);
    };
    const saveIndustryConfiguration = () => {
      if (!configMajor || jobMatchingLoading) return;
      if (matchingMode === 'school-data' && (!hasSchoolData || schoolSelected.size === 0)) return;
      persistSelection();
      savedMajor = configMajor;
      renderSavedConfiguration();
      closeInitMajorPicker();
    };
    const chainAction = chain => `<button type="button" class="select" data-id="${escapeMajorText(chain.id)}" data-name="${escapeMajorText(chain.name)}"></button>`;
    const schoolChainAction = chain => `<button type="button" class="select" data-school-chain-id="${escapeMajorText(chain.id)}" data-name="${escapeMajorText(chain.name)}"></button>`;
    const syncSaveButtonState = () => {
      const saveButton = document.querySelector('#saveIndustryConfig');
      if (matchingMode === 'job-name') {
        saveButton.disabled = jobMatchingLoading;
      } else if (matchingMode === 'school-data') {
        saveButton.disabled = !hasSchoolData || schoolSelected.size === 0;
      } else {
        saveButton.disabled = false;
      }
    };
    const renderAssociatedChains = () => {
      document.querySelector('#draftChainCount').textContent = `${selected.size} 条`;
      document.querySelector('#draftChainList').innerHTML = chainTags(selected);
      document.querySelector('#draftChainList').hidden = !selected.size;
      document.querySelector('#draftChainEmpty').hidden = selected.size > 0;
      for (const button of document.querySelectorAll('#chainRecommendations button.select[data-id]')) {
        const linked = selected.has(button.dataset.id);
        button.textContent = linked ? '解除关联' : '关联';
        button.setAttribute('aria-label', `${button.textContent}${button.dataset.name}`);
        button.classList.toggle('linked', linked);
      }
    };
    const renderSchoolChainSelection = () => {
      document.querySelector('#draftSchoolChainCount').textContent = `${schoolSelected.size} 条`;
      document.querySelector('#draftSchoolChainList').innerHTML = chainTags(schoolSelected);
      document.querySelector('#draftSchoolChainList').hidden = !schoolSelected.size;
      document.querySelector('#draftSchoolChainEmpty').hidden = schoolSelected.size > 0;
      for (const button of document.querySelectorAll('#schoolDataPanel button.select[data-school-chain-id]')) {
        const linked = schoolSelected.has(button.dataset.schoolChainId);
        button.textContent = linked ? '解除关联' : '关联';
        button.setAttribute('aria-label', `${button.textContent}${button.dataset.name}`);
        button.classList.toggle('linked', linked);
      }
      syncSaveButtonState();
    };
    const renderSchoolCatalog = () => {
      const keyword = document.querySelector('#schoolChainSearch').value.trim().toLowerCase();
      const visibleChains = schoolCatalogChains.filter(chain => chain.name.toLowerCase().includes(keyword));
      const totalPages = Math.max(1, Math.ceil(visibleChains.length / catalogPageSize));
      schoolCatalogPage = Math.min(Math.max(1, schoolCatalogPage), totalPages);
      const start = (schoolCatalogPage - 1) * catalogPageSize;
      document.querySelector('#schoolChainCount').textContent = `${schoolCatalogChains.length} 条`;
      document.querySelector('#schoolChainSearchEmpty').hidden = visibleChains.length > 0;
      document.querySelector('#schoolChainTable').hidden = !visibleChains.length;
      document.querySelector('#schoolChainFooter').hidden = !visibleChains.length;
      document.querySelector('#schoolChainPageSummary').textContent = `第 ${start + 1}–${Math.min(start + catalogPageSize, visibleChains.length)} 条，共 ${visibleChains.length} 条`;
      document.querySelector('#schoolChainList').innerHTML = visibleChains.slice(start, start + catalogPageSize)
        .map(chain => `<tr>${chainCountCells(chain)}<td>${schoolChainAction(chain)}</td></tr>`).join('');
      document.querySelector('#schoolChainPagination').innerHTML = `<button ${schoolCatalogPage === 1 ? 'disabled' : ''} data-school-chain-page="${schoolCatalogPage - 1}">上一页</button>` +
        buildCompactPageTokens(schoolCatalogPage, totalPages).map(token => token === 'ellipsis'
          ? '<span class="cms-pagination-ellipsis" aria-hidden="true">…</span>'
          : `<button ${schoolCatalogPage === token ? 'class="active" aria-current="page"' : ''} data-school-chain-page="${token}">${token}</button>`).join('') +
        `<button ${schoolCatalogPage === totalPages ? 'disabled' : ''} data-school-chain-page="${schoolCatalogPage + 1}">下一页</button>`;
      document.querySelector('#schoolChainPagination').hidden = totalPages < 2;
      renderSchoolChainSelection();
    };
    const renderSchoolDataPanel = () => {
      document.querySelector('#schoolDataEmpty').hidden = hasSchoolData;
      document.querySelector('#schoolDataContent').hidden = !hasSchoolData;
      if (hasSchoolData) renderSchoolCatalog();
      else syncSaveButtonState();
    };
    const renderCatalog = () => {
      const keyword = document.querySelector('#catalogSearch').value.trim().toLowerCase();
      const visibleChains = catalogChains.filter(chain => chain.name.toLowerCase().includes(keyword));
      const totalPages = Math.max(1, Math.ceil(visibleChains.length / catalogPageSize));
      catalogPage = Math.min(Math.max(1, catalogPage), totalPages);
      const start = (catalogPage - 1) * catalogPageSize;
      document.querySelector('#catalogCount').textContent = `${catalogChains.length} 条`;
      document.querySelector('#catalogEmpty').hidden = visibleChains.length > 0;
      document.querySelector('#catalogTable').hidden = !visibleChains.length;
      document.querySelector('#catalogFooter').hidden = !visibleChains.length;
      document.querySelector('#catalogPageSummary').textContent = `第 ${start + 1}–${Math.min(start + catalogPageSize, visibleChains.length)} 条，共 ${visibleChains.length} 条`;
      document.querySelector('#catalogChainList').innerHTML = visibleChains.slice(start, start + catalogPageSize)
        .map(chain => `<tr>${chainCountCells(chain)}<td>${chainAction(chain)}</td></tr>`).join('');
      document.querySelector('#pagination').innerHTML = `<button ${catalogPage === 1 ? 'disabled' : ''} data-chain-page="${catalogPage - 1}">上一页</button>` +
        buildCompactPageTokens(catalogPage, totalPages).map(token => token === 'ellipsis'
          ? '<span class="cms-pagination-ellipsis" aria-hidden="true">…</span>'
          : `<button ${catalogPage === token ? 'class="active" aria-current="page"' : ''} data-chain-page="${token}">${token}</button>`).join('') +
        `<button ${catalogPage === totalPages ? 'disabled' : ''} data-chain-page="${catalogPage + 1}">下一页</button>`;
      document.querySelector('#pagination').hidden = totalPages < 2;
      renderAssociatedChains();
    };
    const renderMode = () => {
      const isChainMode = matchingMode === 'chain';
      const isJobMode = matchingMode === 'job-name';
      const isSchoolMode = matchingMode === 'school-data';
      document.querySelector('#chainMatching').checked = isChainMode;
      document.querySelector('#jobNameMatching').checked = isJobMode;
      document.querySelector('#schoolDataMatching').checked = isSchoolMode;
      document.querySelector('#chainRecommendations').hidden = !isChainMode;
      document.querySelector('#jobMatchingPanel').hidden = !isJobMode;
      document.querySelector('#schoolDataPanel').hidden = !isSchoolMode;
      document.querySelector('#jobMatchingPanel').setAttribute('aria-busy', String(jobMatchingLoading));
      document.querySelector('#jobMatchLoading').hidden = !isJobMode || !jobMatchingLoading;
      document.querySelector('#jobMatchResults').hidden = !isJobMode || jobMatchingLoading;
      if (isSchoolMode) renderSchoolDataPanel();
      syncSaveButtonState();
      document.querySelector('#jobMatchBasis').textContent = `按“${configMajor.name}”匹配的岗位画像和任务能力数量为测算结果，待核验。此模式下前台展示岗位分析。`;
      if (!isJobMode || jobMatchingLoading) return;
      const jobs = IndustryMajorSelection.matchJobs([configMajor]);
      document.querySelector('#jobMatchSummary').textContent = jobs.length ? `匹配岗位 ${jobs.length} 个` : '暂无匹配岗位';
      document.querySelector('.job-match-table-wrap').hidden = !jobs.length;
      document.querySelector('#jobMatchList').innerHTML = jobs.map(job => `
        <tr><th scope="row">${escapeMajorText(job.name)}</th><td>${job.taskCount}</td><td>${job.abilityCount}</td>
          <td><label class="job-effectiveness-control"><input type="checkbox" role="switch" aria-label="${escapeMajorText(job.name)}是否生效"
            value="${escapeMajorText(job.id)}" ${disabledJobIds.has(job.id) ? '' : 'checked'}><span>${disabledJobIds.has(job.id) ? '不生效' : '生效'}</span></label></td></tr>`).join('');
    };
    const setMatchingMode = nextMode => {
      if (!configMajor) return;
      cancelJobMatching();
      matchingMode = nextMode;
      jobMatchingLoading = nextMode === 'job-name';
      document.querySelector('#industryResults').scrollTop = 0;
      renderMode();
      if (nextMode === 'job-name') {
        jobMatchingTimer = setTimeout(() => {
          jobMatchingTimer = undefined;
          jobMatchingLoading = false;
          renderMode();
        }, 1000);
      }
    };
    document.querySelector('#jobNameMatching').addEventListener('change', () => setMatchingMode('job-name'));
    document.querySelector('#chainMatching').addEventListener('change', () => setMatchingMode('chain'));
    document.querySelector('#schoolDataMatching').addEventListener('change', () => setMatchingMode('school-data'));
    document.querySelector('#jobMatchList').addEventListener('change', event => {
      const toggle = event.target;
      if (toggle.checked) disabledJobIds.delete(toggle.value);
      else disabledJobIds.add(toggle.value);
      toggle.nextElementSibling.textContent = toggle.checked ? '生效' : '不生效';
    });
    const renderGraduateAnalysisToggle = () => {
      const toggle = document.querySelector('#graduateAnalysisToggle');
      const text = document.querySelector('#graduateAnalysisToggleText');
      if (!toggle || !text) return;
      toggle.checked = graduateAnalysisEnabled;
      text.textContent = graduateAnalysisEnabled ? '已开启' : '已关闭';
    };
    const persistGraduateAnalysisToggle = enabled => {
      graduateAnalysisEnabled = Boolean(enabled);
      currentIndustryState = industryBrowserBridge.write({
        ...(currentIndustryState || {}),
        graduateAnalysisEnabled,
      });
      renderGraduateAnalysisToggle();
    };
    const setActiveCmsTab = tab => {
      const showGraduate = tab === 'graduate-analysis';
      const industryTab = document.querySelector('#industryTab');
      const graduateTab = document.querySelector('#graduateAnalysisTab');
      const industryPanel = document.querySelector('#industryPanel');
      const graduatePanel = document.querySelector('#graduateAnalysisPanel');
      if (!industryTab || !graduateTab || !industryPanel || !graduatePanel) return;
      industryTab.classList.toggle('active', !showGraduate);
      industryTab.setAttribute('aria-selected', String(!showGraduate));
      graduateTab.classList.toggle('active', showGraduate);
      graduateTab.setAttribute('aria-selected', String(showGraduate));
      industryPanel.hidden = showGraduate;
      graduatePanel.hidden = !showGraduate;
    };
    renderSavedConfiguration();
    renderGraduateAnalysisToggle();
    setActiveCmsTab(new URLSearchParams(window.location.search).get('tab') === 'graduate-analysis' ? 'graduate-analysis' : 'industry');
    renderCourseRows();
    if (cmsEntryParam === 'industry') showIndustryResearchPage();
    document.querySelector('#industryTab')?.addEventListener('click', () => setActiveCmsTab('industry'));
    document.querySelector('#graduateAnalysisTab')?.addEventListener('click', () => setActiveCmsTab('graduate-analysis'));
    document.querySelector('#graduateAnalysisToggle')?.addEventListener('change', event => {
      persistGraduateAnalysisToggle(event.target.checked);
    });
    document.querySelector('#backToCourseList').addEventListener('click', showCourseListPage);
    document.querySelector('#openCreateCourse').addEventListener('click', () => {
      resetStaticCourseForm();
      document.querySelector('#createCourseOverlay').hidden = false;
    });
    document.querySelector('#closeCreateCourse').addEventListener('click', () => {
      document.querySelector('#createCourseOverlay').hidden = true;
    });
    document.querySelector('#cancelCreateCourse').addEventListener('click', () => {
      document.querySelector('#createCourseOverlay').hidden = true;
    });
    document.addEventListener('change', (event) => {
      if (event.target.id === 'courseSchool') {
        courseForm.schoolId = event.target.value;
        courseForm.schoolLabel = event.target.selectedOptions[0]?.textContent || '';
        document.querySelector('#schoolExpandedFields').hidden = courseForm.schoolId === '';
      }
      if (event.target.id === 'courseTypeLevel1') courseForm.typeLevel1 = event.target.value;
      if (event.target.id === 'courseTypeLevel2') courseForm.typeLevel2 = event.target.value;
      if (event.target.id === 'courseCollege') courseForm.college = event.target.value;
      setStaticCourseError(event.target.id.replace(/Level1|Level2/, ''), '');
    });
    // 专业管理初始化预留：后续进入专业管理时先让用户选择专业，再 loading 出产业链推荐，最后让用户选择产业链。
    document.querySelector('#confirmCreateCourse').addEventListener('click', () => {
      if (!validateStaticCourseCreation()) {
        scrollStaticCourseModalToError();
        return;
      }
      try { localStorage.setItem(cmsAiCourseCreationStateKey, JSON.stringify({ ...courseForm, createdAt: new Date().toISOString() })); } catch { /* The form remains usable when browser storage is unavailable. */ }
      document.querySelector('#createCourseOverlay').hidden = true;
      showIndustryResearchPage();
    });
    document.querySelector('#topInit').addEventListener('click', openInitMajorPicker);
    document.querySelector('#closeInitMajorPicker').addEventListener('click', closeInitMajorPicker);
    document.querySelector('#cancelInitMajorPicker').addEventListener('click', closeInitMajorPicker);
    document.querySelector('#confirmInitMajorPicker').addEventListener('click', confirmInitMajorPicker);
    document.querySelector('#backToMajorStep').addEventListener('click', () => showIndustryConfigStep(false));
    document.querySelector('#saveIndustryConfig').addEventListener('click', saveIndustryConfiguration);
    document.querySelector('#initMajorList').addEventListener('change', event => {
      draftMajor = officialIndustryMajors.find(major => major.key === event.target.value);
      renderInitMajorDraft();
    });
    document.querySelector('#initMajorPickerOverlay').addEventListener('keydown', event => { if (event.key === 'Escape') closeInitMajorPicker(); });
    document.querySelector('#initMajorSearch').addEventListener('input', () => {
      initMajorPage = 1;
      renderInitMajorOptions();
    });
    document.querySelector('#catalogSearch').addEventListener('input', () => {
      catalogPage = 1;
      renderCatalog();
    });
    document.querySelector('#schoolChainSearch').addEventListener('input', () => {
      schoolCatalogPage = 1;
      renderSchoolCatalog();
    });
    document.querySelector('#schoolDataPanel').addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const id = button.dataset.schoolChainId;
      if (schoolCatalogById.has(id)) {
        if (schoolSelected.has(id)) schoolSelected.delete(id);
        else schoolSelected.add(id);
        renderSchoolChainSelection();
      }
      if (button.dataset.schoolChainPage) {
        schoolCatalogPage = Number(button.dataset.schoolChainPage);
        renderSchoolCatalog();
        document.querySelector('#schoolChainPagination [aria-current="page"]')?.focus();
      }
    });
    document.querySelector('#chainRecommendations').addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const id = button.dataset.id;
      if (catalogById.has(id)) {
        if (selected.has(id)) selected.delete(id);
        else selected.add(id);
        renderAssociatedChains();
      }
      if (button.dataset.chainPage) {
        catalogPage = Number(button.dataset.chainPage);
        renderCatalog();
        document.querySelector('#pagination [aria-current="page"]')?.focus();
      }
    });
    document.querySelector('#initMajorPickerOverlay').addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.initMajorLevel) {
        initMajorLevel = button.dataset.initMajorLevel;
        initMajorPage = 1;
        document.querySelector('#initMajorSearch').value = '';
        document.querySelectorAll('[data-init-major-level]').forEach(option => {
          option.classList.toggle('active', option === button);
          option.setAttribute('aria-pressed', String(option === button));
        });
        renderInitMajorOptions();
      }
      if (button.dataset.initMajorPage) {
        initMajorPage = Number(button.dataset.initMajorPage);
        renderInitMajorOptions();
        document.querySelector('#initMajorPagination [aria-current="page"]')?.focus();
      }
    });

    const returnTo = safeIndustryReturnUrl(new URLSearchParams(window.location.search).get('returnTo'), window.location.href);
    const returnButton = document.querySelector('#returnToPlatform');
    returnButton.hidden = !returnTo;
    returnButton.addEventListener('click', () => {
      const url = createIndustryReturnUrl(returnTo, currentIndustryState, window.location.href);
      if (url) window.location.assign(url);
    });
