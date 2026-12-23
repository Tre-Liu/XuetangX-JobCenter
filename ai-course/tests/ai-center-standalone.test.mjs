import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const packHtmlPath = new URL('../../AI应用智能批改与智能体协同-独立包/index.html', import.meta.url);
const packReadmePath = new URL('../../AI应用智能批改与智能体协同-独立包/README.md', import.meta.url);

const wait = async (fn) => {
  for (let i = 0; i < 180; i++) {
    if (fn()) return;
    await new Promise((r) => setTimeout(r, 10));
  }
  assert.fail('Standalone AI center view not ready');
};

function openPack(search = '', hash = '') {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(e.message));
  const dom = new JSDOM(fs.readFileSync(packHtmlPath, 'utf8'), {
    url: `http://localhost/index.html${search}${hash}`,
    runScripts: 'dangerously',
    virtualConsole: vc,
    beforeParse(w) {
      w.structuredClone = structuredClone;
      w.scrollTo = () => {};
      w.URL.createObjectURL = () => 'blob:local-check';
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = () => {};
    },
  });
  return { d: dom.window.document, w: dom.window, errors };
}

const clickBtn = (d, text) => {
  const el = [...d.querySelectorAll('button')].find(
    (b) => b.textContent.trim() === text || b.getAttribute('aria-label') === text || b.textContent.includes(text)
  );
  assert.ok(el, `Missing button: ${text}`);
  el.click();
};

test('standalone package README contains zero forbidden demo wording and stays lightweight', () => {
  const stat = fs.statSync(packHtmlPath);
  assert.ok(stat.size > 100 * 1024 && stat.size < 2 * 1024 * 1024, `Unexpected bundle size: ${stat.size}`);
  const readme = fs.readFileSync(packReadmePath, 'utf8');
  assert.ok(!/演示|模拟数据|示例数据|测试数据|无演示样本|\bdemo\b/i.test(readme));
});

test('standalone package defaults to 智能批改, restricts unrelated nav items, and supports full grading & agent flows', async () => {
  const { d, w, errors } = openPack();
  try {
    await wait(() => d.querySelector('.ca-manager-layout'));
    assert.match(d.querySelector('.ca-main-title-row').textContent, /写作全文批改/);
    assert.match(d.querySelector('.ca-rubric-table').textContent, /权重 \(25\)/);

    for (const label of ['知识库', '课程模型', 'AI决策中心', '智能备课助手', '教学百宝箱', '指令库']) {
      clickBtn(d, label);
      await wait(() => d.querySelector('.toast')?.textContent.includes('该模块尚未开放'));
      assert.ok(d.querySelector('.ca-manager-layout'), `Should remain in AI center after clicking ${label}`);
    }

    clickBtn(d, 'PLC实训报告智能批改');
    await wait(() => d.querySelector('.ca-title-input')?.value === 'PLC实训报告智能批改');

    clickBtn(d, '批改测试');
    await wait(() => d.querySelector('.ca-eval-shell'));
    clickBtn(d, '开始评分');
    await wait(() => d.querySelector('.ca-result-panel'));
    clickBtn(d, '原始 JSON');
    await wait(() => d.querySelector('.ca-json-box'));
    assert.equal(JSON.parse(d.querySelector('.ca-json-box').textContent).rule_version, 'v2.1');

    clickBtn(d, '调试记录');
    await wait(() => d.querySelector('.ca-trace-wrap'));
    clickBtn(d, '协作与权限');
    await wait(() => d.querySelector('.ca-matrix-table'));

    clickBtn(d, '24小时智能学伴');
    await wait(() => d.querySelector('.ca-agent-split'));
    assert.match(d.querySelector('.ca-main-title-row').textContent, /电气控制与PLC课程学伴/);

    assert.deepEqual(errors, []);
  } finally {
    w.close();
  }
});

test('standalone package supports ?page=agent direct entry', async () => {
  const { d, w, errors } = openPack('?page=agent');
  try {
    await wait(() => d.querySelector('.ca-agent-split'));
    assert.match(d.querySelector('.ca-main-title-row').textContent, /电气控制与PLC课程学伴/);
    assert.deepEqual(errors, []);
  } finally {
    w.close();
  }
});
