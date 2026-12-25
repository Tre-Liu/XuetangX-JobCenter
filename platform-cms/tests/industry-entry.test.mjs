import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { industryDataset, industryMajorSelection } from '../../packages/industry-core/index.mjs';
import chainJobCounts from '../../packages/industry-core/data/industry-chain-job-counts.json' with { type: 'json' };
import * as state from '../src/industry/state.mjs';
import { managementHomeHref } from '../src/home-link.mjs';
import { createIndustryBrowserBridge } from '../../packages/data-access/industry-browser.mjs';

async function openEntry(saved, options = {}) {
  const html = await readFile(new URL('../industry.html', import.meta.url), 'utf8');
  const script = await readFile(new URL('../src/industry/main.js', import.meta.url), 'utf8');
  const dom = new JSDOM(html, { url: options.url || 'https://cms.example.com/industry.html?entry=industry', runScripts: 'outside-only' });
  const context = dom.getInternalVMContext();
  Object.assign(context, { industryDataset, IndustryMajorSelection: industryMajorSelection, chainJobCounts, createIndustryBrowserBridge, managementHomeHref, ...state });
  if (saved) dom.window.localStorage.setItem(state.INDUSTRY_STATE_KEY, JSON.stringify(saved));
  if (options.noStorage) Object.defineProperty(dom.window, 'localStorage', { get() { throw new Error('storage blocked'); } });
  vm.runInContext(script.replace(/^import .*;\n/gm, ''), context);
  return dom;
}
const click = (dom, selector) => dom.window.document.querySelector(selector).click();
const identity = major => ({ level: major.uiLevel, sourceLevel: major.sourceLevel, code: major.code, name: major.name });
const openSavedConfiguration = dom => {
  click(dom, '#topInit');
  click(dom, '#confirmInitMajorPicker');
};

test('initialization keeps major and chain edits inside one dialog until the final save', async () => {
  const dom = await openEntry(null);
  try {
    const { document, localStorage } = dom.window;
    click(dom, '#topInit');
    click(dom, '[data-init-major-level="vocational"]');
    click(dom, '#initMajorList input');
    click(dom, '#confirmInitMajorPicker');
    const overlay = document.querySelector('#initMajorPickerOverlay');
    assert.equal(overlay.hidden, false);
    assert.ok(overlay.contains(document.querySelector('#chainList')));
    assert.ok(overlay.contains(document.querySelector('#catalogChainList')));
    assert.match(document.querySelector('#chainList').textContent, /食品饮料产业链/);
    assert.equal(localStorage.getItem(state.INDUSTRY_STATE_KEY), null);
    click(dom, '#chainList button');
    click(dom, '#backToMajorStep');
    click(dom, '#confirmInitMajorPicker');
    assert.equal(document.querySelector('#draftChainCount').textContent, '0 条');
    click(dom, '#cancelInitMajorPicker');
    assert.equal(localStorage.getItem(state.INDUSTRY_STATE_KEY), null);
    assert.equal(document.querySelector('#empty').hidden, false);
    click(dom, '#topInit');
    click(dom, '#initMajorList input');
    click(dom, '#confirmInitMajorPicker');
    click(dom, '#saveIndustryConfig');
    assert.equal(overlay.hidden, true);
    assert.equal(document.querySelector('#topInit').textContent.trim(), '数据初始化');
    assert.match(document.querySelector('#associatedMajorResults').textContent, /种子生产技术/);
    const savedRows = [...document.querySelectorAll('#associatedChainList tr')];
    assert.deepEqual(savedRows.map(row => [...row.cells].map(cell => cell.textContent.trim())), [
      ['食品饮料产业链', '93', '892'],
    ]);
    assert.equal(document.querySelector('#industryPage').contains(document.querySelector('#catalogChainList')), false);
  } finally { dom.window.close(); }
});

test('CMS restores the first valid major and its chain choices from multi-major storage', async () => {
  const firstRelation = industryDataset.relations[0];
  const secondRelation = industryDataset.relations.find(r => r.majorKey !== firstRelation.majorKey && r.chainId !== firstRelation.chainId);
  const majors = [firstRelation, secondRelation].map(r => industryDataset.majors.find(m => m.key === r.majorKey));
  const dom = await openEntry({ officialMajors: majors.map(identity), selectedChainIds: [firstRelation.chainId, secondRelation.chainId] });
  try {
    const document = dom.window.document;
    assert.equal(document.querySelector('#industryPage').hidden, false);
    assert.ok(document.querySelector('#associatedMajorResults').textContent.includes(majors[0].name));
    assert.ok(!document.querySelector('#associatedMajorResults').textContent.includes(majors[1].name));
    assert.equal(document.querySelector('#associatedChainCount').textContent, '1 条');
    openSavedConfiguration(dom);
    click(dom, `.select[data-id="${firstRelation.chainId}"]`);
    click(dom, '#saveIndustryConfig');
    const saved = JSON.parse(dom.window.localStorage.getItem(state.INDUSTRY_STATE_KEY));
    assert.deepEqual(saved.officialMajors.map(major => major.code), [majors[0].code]);
    assert.equal(saved.selectedChainIds.includes(firstRelation.chainId), false);
    assert.equal(saved.selectedChainIds.includes(secondRelation.chainId), false);
    const refreshed = await openEntry(saved);
    assert.equal(refreshed.window.document.querySelector('#associatedChainCount').textContent, '0 条');
    refreshed.window.close();
  } finally { dom.window.close(); }
});

test('selecting another major replaces the draft across education levels and cancellation retains the existing major', async () => {
  const major = industryDataset.majors.find(m => m.uiLevel === 'undergraduate');
  const dom = await openEntry({ officialMajor: identity(major), selectedChainIds: [] });
  try {
    click(dom, '#topInit');
    const document = dom.window.document;
    const search = document.querySelector('#initMajorSearch');
    search.value = '不存在的专业';
    search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    assert.match(document.querySelector('#initMajorSelected').textContent, new RegExp(major.code));
    assert.match(document.querySelector('#initMajorList').textContent, /未找到/);
    click(dom, '[data-init-major-level="vocational"]');
    click(dom, '#initMajorList input');
    assert.equal(document.querySelectorAll('#initMajorList input:checked').length, 1);
    assert.match(document.querySelector('#initMajorSelected').textContent, /610101/);
    assert.doesNotMatch(document.querySelector('#initMajorSelected').textContent, new RegExp(major.code));
    click(dom, '#cancelInitMajorPicker');
    click(dom, '#topInit');
    assert.match(document.querySelector('#initMajorSelected').textContent, new RegExp(major.code));
  } finally { dom.window.close(); }
});

test('full catalog shows both deduplicated counts and saves choices beyond the recommendation list', async () => {
  const major = industryDataset.majors.find(major => major.key === '普通本科:081001');
  const dom = await openEntry({ officialMajor: identity(major), selectedChainIds: [] });
  try {
    const document = dom.window.document;
    openSavedConfiguration(dom);
    assert.match(document.querySelector('#chainList').textContent, /基础设施与城市建设产业链/);
    assert.equal(document.querySelector('#catalogCount').textContent, '33 条');
    const search = document.querySelector('#catalogSearch');
    search.value = '人工智能';
    search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    const rows = document.querySelectorAll('#catalogChainList tr');
    assert.equal(rows.length, 1);
    assert.deepEqual([...rows[0].cells].slice(0, 3).map(cell => cell.textContent.trim()), ['人工智能产业链', '28', '184']);
    rows[0].querySelector('button').click();
    search.value = '旅游住宿';
    search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    document.querySelector('#catalogChainList button').click();
    assert.equal(document.querySelector('#associatedChainCount').textContent, '0 条');
    click(dom, '#saveIndustryConfig');
    const saved = JSON.parse(dom.window.localStorage.getItem(state.INDUSTRY_STATE_KEY));
    assert.ok(saved.selectedChainIds.includes('chain-75155ff272'));
    const refreshed = await openEntry(saved);
    try {
      assert.equal(refreshed.window.document.querySelector('#topInit').textContent.trim(), '数据初始化');
      assert.match(refreshed.window.document.querySelector('#associatedChainList').textContent, /人工智能产业链/);
      assert.match(refreshed.window.document.querySelector('#associatedChainList').textContent, /旅游住宿与会展服务产业链/);
    } finally { refreshed.window.close(); }
  } finally { dom.window.close(); }
});

test('a major with recommendations can switch modes and retain its chain and job choices after reload', async () => {
  const major = industryDataset.majors.find(major => major.key === '普通本科:081001');
  const chain = 'chain-9e9e843530';
  const dom = await openEntry({ officialMajor: identity(major), selectedChainIds: [chain] });
  try {
    const document = dom.window.document;
    let completeMatching;
    dom.window.setTimeout = callback => { completeMatching = callback; return 1; };
    openSavedConfiguration(dom);
    click(dom, '#jobNameMatching');
    assert.equal(document.querySelector('#chainRecommendations').hidden, true);
    assert.equal(document.querySelector('#jobMatchLoading').hidden, false);
    completeMatching();
    assert.match(document.querySelector('#jobMatchList').textContent, /BIM建模工程师/);
    assert.match(document.querySelector('#jobMatchBasis').textContent, /土木工程/);
    click(dom, '#jobMatchList input');
    click(dom, '#chainMatching');
    click(dom, '#saveIndustryConfig');
    const saved = JSON.parse(dom.window.localStorage.getItem(state.INDUSTRY_STATE_KEY));
    assert.equal(saved.matchingMode, 'chain');
    assert.deepEqual(saved.selectedChainIds, [chain]);
    const refreshed = await openEntry(saved);
    try {
      assert.equal(refreshed.window.document.querySelector('#associatedChainCount').textContent, '1 条');
      refreshed.window.setTimeout = callback => { callback(); return 1; };
      openSavedConfiguration(refreshed);
      click(refreshed, '#jobNameMatching');
      assert.equal(refreshed.window.document.querySelector('#jobMatchList input').checked, false);
    } finally { refreshed.window.close(); }
  } finally { dom.window.close(); }
});

test('file bridge initializes without storage and exposes valid return action', async () => {
  const major = industryDataset.majors.find(m => m.uiLevel === 'undergraduate');
  const url = state.createIndustryCmsUrl('file:///tmp/cms/industry.html', { state: { officialMajor: identity(major), selectedChainIds: [] }, returnTo: 'file:///tmp/major/index.html', baseUrl: 'file:///tmp/major/index.html' });
  const dom = await openEntry(null, { url, noStorage: true });
  try {
    assert.ok(dom.window.document.querySelector('#associatedMajorResults').textContent.includes(major.name));
    assert.equal(dom.window.document.querySelector('#returnToPlatform').hidden, false);
    click(dom, '#topInit');
    assert.equal(dom.window.document.querySelector('#confirmInitMajorPicker').disabled, false);
  } finally { dom.window.close(); }
});

test('malformed persisted fields do not crash entry and creation requires school, type and college', async () => {
  const major = industryDataset.majors[0];
  const dom = await openEntry({ officialMajor: identity(major), selectedChainIds: {} });
  try {
    click(dom, '#backToCourseList');
    click(dom, '#openCreateCourse');
    dom.window.HTMLElement.prototype.scrollIntoView = () => {};
    click(dom, '#confirmCreateCourse');
    const document = dom.window.document;
    assert.equal(document.querySelector('#courseSchoolError').hidden, false);
    assert.equal(document.querySelector('#createCourseOverlay').hidden, false);
    assert.equal(dom.window.localStorage.getItem('major-construction-platform:cms-ai-course-creation'), null);
  } finally { dom.window.close(); }
});

for (const noStorage of [false, true]) {
  test(`CMS bridge reload retains an edited chain selection with ${noStorage ? 'unavailable' : 'available'} storage`, async () => {
    const relation = industryDataset.relations[0];
    const major = industryDataset.majors.find(m => m.key === relation.majorKey);
    const url = state.createIndustryCmsUrl(noStorage ? 'file:///tmp/cms/industry.html#panel=associations' : 'https://cms.example.com/industry.html#panel=associations', {
      state: { officialMajor: identity(major), selectedChainIds: [relation.chainId] },
      baseUrl: 'https://cms.example.com/index.html',
    });
    const dom = await openEntry(null, { url, noStorage });
    try {
      assert.equal(dom.window.document.querySelector('#associatedChainCount').textContent, '1 条');
      openSavedConfiguration(dom);
      click(dom, `.select[data-id="${relation.chainId}"]`);
      click(dom, '#saveIndustryConfig');
      assert.equal(dom.window.document.querySelector('#associatedChainCount').textContent, '0 条');
      const saved = noStorage ? null : JSON.parse(dom.window.localStorage.getItem(state.INDUSTRY_STATE_KEY));
      const refreshed = await openEntry(saved, { url: dom.window.location.href, noStorage });
      try {
        assert.equal(refreshed.window.document.querySelector('#associatedChainCount').textContent, '0 条');
        assert.equal(new URLSearchParams(refreshed.window.location.hash.slice(1)).get('panel'), 'associations');
      } finally { refreshed.window.close(); }
    } finally { dom.window.close(); }
  });
}

test('graduation analysis tab switches panels and persists toggle state alongside industry config', async () => {
  const relation = industryDataset.relations[0];
  const major = industryDataset.majors.find(m => m.key === relation.majorKey);
  const dom = await openEntry({ officialMajor: identity(major), selectedChainIds: [relation.chainId] });
  try {
    const { document, localStorage } = dom.window;
    assert.equal(document.querySelector('#industryPanel').hidden, false);
    assert.equal(document.querySelector('#graduateAnalysisPanel').hidden, true);
    click(dom, '#graduateAnalysisTab');
    assert.equal(document.querySelector('#industryPanel').hidden, true);
    assert.equal(document.querySelector('#graduateAnalysisPanel').hidden, false);
    const toggle = document.querySelector('#graduateAnalysisToggle');
    assert.equal(toggle.checked, true);
    assert.equal(document.querySelector('#graduateAnalysisToggleText').textContent, '已开启');
    toggle.checked = false;
    toggle.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    assert.equal(document.querySelector('#graduateAnalysisToggleText').textContent, '已关闭');
    const saved = JSON.parse(localStorage.getItem(state.INDUSTRY_STATE_KEY));
    assert.equal(saved.graduateAnalysisEnabled, false);
    assert.deepEqual(saved.selectedChainIds, [relation.chainId]);
    const reloaded = await openEntry(saved);
    try {
      assert.equal(reloaded.window.document.querySelector('#graduateAnalysisToggle').checked, false);
      assert.equal(reloaded.window.document.querySelector('#graduateAnalysisToggleText').textContent, '已关闭');
    } finally { reloaded.window.close(); }
  } finally { dom.window.close(); }
});

test('school-data mode shows searchable multi-select chain list, gates save, and persists selection with badge', async () => {
  const major = industryDataset.majors.find(m => m.key === '普通本科:081001');
  const dom = await openEntry({ officialMajor: identity(major), selectedChainIds: ['chain-9e9e843530'] });
  try {
    const { document, localStorage } = dom.window;
    openSavedConfiguration(dom);
    click(dom, '#schoolDataMatching');
    assert.equal(document.querySelector('#schoolDataPanel').hidden, false);
    assert.equal(document.querySelector('#schoolDataEmpty').hidden, true);
    assert.equal(document.querySelector('#schoolDataContent').hidden, false);
    assert.equal(document.querySelector('#chainRecommendations').hidden, true);
    assert.equal(document.querySelector('#jobMatchingPanel').hidden, true);
    assert.equal(document.querySelector('#saveIndustryConfig').disabled, true);
    assert.equal(document.querySelector('#draftSchoolChainCount').textContent, '0 条');
    assert.equal(document.querySelector('#schoolChainCount').textContent, '10 条');
    assert.equal(document.querySelectorAll('#schoolChainList tr').length, 8);
    assert.equal(document.querySelector('#schoolChainPagination').hidden, false);
    const search = document.querySelector('#schoolChainSearch');
    search.value = '人工智能';
    search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    const aiRows = document.querySelectorAll('#schoolChainList tr');
    assert.equal(aiRows.length, 1);
    aiRows[0].querySelector('button').click();
    assert.equal(document.querySelector('#draftSchoolChainCount').textContent, '1 条');
    assert.equal(document.querySelector('#saveIndustryConfig').disabled, false);
    search.value = '机器人';
    search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    document.querySelector('#schoolChainList button').click();
    assert.equal(document.querySelector('#draftSchoolChainCount').textContent, '2 条');
    click(dom, '#saveIndustryConfig');
    assert.equal(document.querySelector('#savedChainModeBadge').hidden, false);
    assert.equal(document.querySelector('#savedChainModeBadge').textContent.trim(), '使用校本数据');
    assert.equal(document.querySelector('#associatedChainCount').textContent, '2 条');
    assert.match(document.querySelector('#associatedChainList').textContent, /人工智能产业链/);
    assert.match(document.querySelector('#associatedChainList').textContent, /机器人产业链/);
    const saved = JSON.parse(localStorage.getItem(state.INDUSTRY_STATE_KEY));
    assert.equal(saved.matchingMode, 'school-data');
    assert.equal(saved.initialized, true);
    assert.deepEqual(saved.schoolChainIds, ['chain-75155ff272', 'chain-ca3e2403b8']);
    assert.deepEqual(saved.selectedChainIds, ['chain-9e9e843530']);
    const refreshed = await openEntry(saved);
    try {
      assert.equal(refreshed.window.document.querySelector('#savedChainModeBadge').hidden, false);
      assert.equal(refreshed.window.document.querySelector('#associatedChainCount').textContent, '2 条');
      openSavedConfiguration(refreshed);
      assert.equal(refreshed.window.document.querySelector('#schoolDataMatching').checked, true);
      assert.equal(refreshed.window.document.querySelector('#draftSchoolChainCount').textContent, '2 条');
      assert.equal(refreshed.window.document.querySelector('#saveIndustryConfig').disabled, false);
    } finally { refreshed.window.close(); }
  } finally { dom.window.close(); }
});

test('school-data mode shows empty-data prompt and disables save when schoolData=0', async () => {
  const major = industryDataset.majors.find(m => m.key === '普通本科:081001');
  const dom = await openEntry(
    { officialMajor: identity(major), selectedChainIds: ['chain-9e9e843530'] },
    { url: 'https://cms.example.com/industry.html?entry=industry&schoolData=0' }
  );
  try {
    const { document } = dom.window;
    openSavedConfiguration(dom);
    click(dom, '#schoolDataMatching');
    assert.equal(document.querySelector('#schoolDataPanel').hidden, false);
    assert.equal(document.querySelector('#schoolDataEmpty').hidden, false);
    assert.equal(document.querySelector('#schoolDataContent').hidden, true);
    assert.match(document.querySelector('#schoolDataEmpty').textContent, /暂无校本数据，请提数据清洗定制需求/);
    assert.equal(document.querySelector('#saveIndustryConfig').disabled, true);
    click(dom, '#chainMatching');
    assert.equal(document.querySelector('#schoolDataPanel').hidden, true);
    assert.equal(document.querySelector('#chainRecommendations').hidden, false);
    assert.equal(document.querySelector('#saveIndustryConfig').disabled, false);
  } finally { dom.window.close(); }
});
