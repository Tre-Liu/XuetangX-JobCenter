import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const wait = async (fn) => {
  for (let i = 0; i < 180; i++) {
    if (fn()) return;
    await new Promise((r) => setTimeout(r, 10));
  }
  assert.fail('AI center view not ready');
};

function open(entry, hash) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(e.message));
  const dom = new JSDOM(fs.readFileSync(new URL('../' + entry, import.meta.url), 'utf8'), {
    url: 'http://localhost/#' + hash,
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
  return { dom, d: dom.window.document, w: dom.window, errors };
}

const clickBtn = (d, text) => {
  const el = [...d.querySelectorAll('button')].find(
    (b) => b.textContent.trim() === text || b.getAttribute('aria-label') === text || b.textContent.includes(text)
  );
  assert.ok(el, `Missing button: ${text}`);
  el.click();
};

for (const entry of ['index.html', 'offline.html']) {
  test(`${entry} renders 智能批改, supports clone/edit/version, debug test, collab permissions and custom agents`, async () => {
    const { d, w, errors } = open(entry, 'ai-center/correcting-assistant');
    try {
      await wait(() => d.querySelector('.ca-manager-layout'));
      assert.match(d.querySelector('.ca-main-title-row').textContent, /写作全文批改/);
      assert.match(d.querySelector('.ca-rubric-table').textContent, /权重 \(25\)/);
      assert.match(d.body.textContent, /指令要求/);
      assert.match(d.body.textContent, /输出要求/);

      // Clone template into editable rule
      clickBtn(d, '创建副本');
      await wait(() => d.querySelector('.ca-title-input'));
      const titleInput = d.querySelector('.ca-title-input');
      assert.match(titleInput.value, /写作全文批改（副本）/);

      // Edit instruction prompt & save version
      const inst = d.querySelector('#ca-instruction');
      Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype, 'value').set.call(
        inst,
        inst.value + '\n补充：检查工程术语规范。'
      );
      inst.dispatchEvent(new w.Event('input', { bubbles: true }));
      await wait(() => [...d.querySelectorAll('button')].some((b) => b.textContent.trim() === '保存修改'));
      clickBtn(d, '保存修改');
      await wait(() => d.querySelector('[role="dialog"]'));
      clickBtn(d, '保存并生成版本');
      await wait(() => d.querySelector('.ca-ver-pill')?.textContent.includes('v1.1'));

      // Run 批改测试
      clickBtn(d, '批改测试');
      await wait(() => d.querySelector('.ca-eval-shell'));
      assert.ok(d.querySelector('#eval-answer').value.length > 0);
      clickBtn(d, '开始评分');
      await wait(() => d.querySelector('.ca-result-panel'));
      clickBtn(d, '原始 JSON');
      await wait(() => d.querySelector('.ca-json-box'));
      const jsonText = d.querySelector('.ca-json-box').textContent;
      assert.equal(JSON.parse(jsonText).rule_version, 'v1.1');

      // Return and inspect trace records
      clickBtn(d, '调试记录');
      await wait(() => d.querySelector('.ca-trace-wrap'));
      assert.match(d.querySelector('.ca-trace-wrap').textContent, /DBG-/);
      clickBtn(d, '规则版本与修改记录');
      await wait(() => d.querySelector('.ca-version-timeline'));
      assert.match(d.querySelector('.ca-version-timeline').textContent, /v1\.1/);

      // Open 协作与权限 and change a role
      clickBtn(d, '协作与权限');
      await wait(() => d.querySelector('.ca-matrix-table'));
      clickBtn(d, '添加协作者');
      await wait(() => d.querySelector('[role="dialog"]'));
      const nameInput = d.querySelector('[role="dialog"] input');
      Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(nameInput, '周文斌');
      nameInput.dispatchEvent(new w.Event('input', { bubbles: true }));
      clickBtn(d, '确认添加');
      await wait(() => d.querySelector('.ca-matrix-table').textContent.includes('周文斌'));
      const roleSelect = d.querySelector('[aria-label="周文斌的角色"]');
      roleSelect.value = 'publisher';
      roleSelect.dispatchEvent(new w.Event('change', { bubbles: true }));
      await wait(() => d.querySelector('.ca-audit-list').textContent.includes('发布者'));

      // Switch to 24小时智能学伴 (custom agents)
      clickBtn(d, '24小时智能学伴');
      await wait(() => d.querySelector('.ca-agent-split'));
      assert.match(d.querySelector('.ca-main-title-row').textContent, /电气控制与PLC课程学伴/);
      clickBtn(d, '协作者与权限');
      await wait(() => d.querySelector('.ca-matrix-table'));
      assert.match(d.querySelector('.ca-matrix-table').textContent, /张明远/);

      assert.deepEqual(errors, []);
    } finally {
      w.close();
    }
  });
}
