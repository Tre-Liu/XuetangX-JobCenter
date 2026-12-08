(() => {
  if (customElements.get('decision-attainment')) return

  const escape = value => String(value ?? '').replace(/[&<>"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  })[character])

  const evaluationKey = 'major-construction.decision-attainment.v1'
  function loadEvaluations() {
    try {
      const saved = JSON.parse(localStorage.getItem(evaluationKey) || '{}')
      return Object.entries(saved).filter(([, rows]) => Array.isArray(rows))
    } catch {
      return []
    }
  }

  const checksFor = plan => [
    { section: 'requirements', label: '毕业要求', count: plan.requirementCount, unit: '项', ready: plan.requirementCount > 0 },
    { section: 'courses', label: '课程体系', count: plan.courseCount, unit: '门', ready: plan.courseCount > 0 },
    { section: 'weights', label: '课程与毕业要求支撑权重', ready: plan.hasWeights === true },
  ]

  class DecisionAttainment extends HTMLElement {
    #plans = []
    #activeVersion = ''
    #checksOpen = true
    #evaluations = new Map(loadEvaluations())
    #error = ''

    #plan() {
      return this.#plans.find(plan => plan.version === this.#activeVersion)
    }

    #results(plan) {
      const codes = new Set(plan?.requirementCodes || [])
      return (this.#evaluations.get(plan?.version) || [])
        .filter(row => codes.has(row.code) && Number.isFinite(row.value) && Number.isFinite(row.threshold))
    }

    #importResults = async input => {
      const plan = this.#plan()
      if (!plan || !input.files.length) return
      this.#error = ''
      try {
        const workbook = globalThis.XLSX.read(await input.files[0].arrayBuffer(), { type: 'array' })
        const rows = globalThis.XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { raw: false, defval: '' })
        const valid = new Set(plan.requirementCodes)
        const number = cell => String(cell ?? '').trim() ? Number(cell) : NaN
        const results = rows.map(row => ({
          code: String(row['毕业要求'] || '').trim(), value: number(row['达成值']), threshold: number(row['评价阈值']),
        }))
        const validPercentage = score => Number.isFinite(score) && score >= 0 && score <= 100
        if (!results.length || new Set(results.map(row => row.code)).size !== results.length ||
          results.some(row => !valid.has(row.code) || !validPercentage(row.value) || !validPercentage(row.threshold))) {
          throw new Error('请核对毕业要求编号，并填写 0 至 100 的达成值和评价阈值。每项要求填写一次。')
        }
        const records = new Map(this.#evaluations)
        records.set(plan.version, results)
        localStorage.setItem(evaluationKey, JSON.stringify(Object.fromEntries(records)))
        this.#evaluations = records
      } catch (error) {
        this.#error = error.message || '评价结果导入失败。'
      }
      this.#render()
    }

    set plans(plans) {
      this.#plans = Array.isArray(plans) ? plans : []
      if (!this.#plans.some(plan => plan.version === this.#activeVersion)) {
        this.#activeVersion = this.#plans[0]?.version ?? ''
      }
      this.#render()
    }

    connectedCallback() {
      this.addEventListener('change', this.#change)
      this.addEventListener('click', this.#click)
      this.addEventListener('keydown', this.#keydown)
      this.#render()
    }

    disconnectedCallback() {
      this.removeEventListener('change', this.#change)
      this.removeEventListener('click', this.#click)
      this.removeEventListener('keydown', this.#keydown)
    }

    #change = event => {
      if (event.target.matches('[data-attainment-evaluation]')) {
        void this.#importResults(event.target)
        return
      }
      if (!event.target.matches('[data-attainment-version]')) return
      this.#activeVersion = event.target.value
      this.#checksOpen = true
      this.#render('[data-attainment-version]')
    }

    #click = event => {
      const button = event.target.closest('button')
      if (!button) return
      if (button.hasAttribute('data-attainment-show-checks')) {
        this.#checksOpen = true
        this.#render('[data-attainment-close-checks]')
      } else if (button.hasAttribute('data-attainment-close-checks')) {
        this.#closeChecks()
      } else if (button.hasAttribute('data-attainment-setup')) {
        this.dispatchEvent(new CustomEvent('decision-attainment-navigate', {
          bubbles: true,
          detail: { section: button.dataset.attainmentSetup },
        }))
      }
    }

    #keydown = event => {
      if (event.key !== 'Escape' || !this.#checksOpen) return
      event.preventDefault()
      event.stopPropagation()
      this.#closeChecks()
    }

    #closeChecks() {
      this.#checksOpen = false
      this.#render('[data-attainment-version]')
    }

    #render(focusSelector) {
      if (!this.isConnected) return
      const plan = this.#plan()
      const checks = plan ? checksFor(plan) : []
      const results = this.#results(plan)
      const average = results.length ? Math.round(results.reduce((sum, row) => sum + row.value, 0) / results.length * 10) / 10 : null
      const progressAngle = ((average ?? 0) * 2.36).toFixed(2)
      const attained = results.filter(row => row.value >= row.threshold).length
      const showChecks = this.#checksOpen && plan && !results.length
      this.innerHTML = `
        <header class="decision-attainment-heading">
          <h2>专业达成度分析</h2>
          <select aria-label="培养方案版本" data-attainment-version ${plan ? '' : 'disabled'}>
            ${plan ? this.#plans.map(item => `<option value="${escape(item.version)}" ${item.version === this.#activeVersion ? 'selected' : ''}>${escape(item.version)}</option>`).join('') : '<option>暂无培养方案</option>'}
          </select>
          ${plan?.requirementCodes?.length ? '<label class="decision-attainment-file">导入评价结果 <input type="file" data-attainment-evaluation accept=".xlsx,.xls,.csv" aria-label="导入评价结果"></label>' : ''}
        </header>
        ${this.#error ? `<p class="decision-attainment-import-status" role="status">${escape(this.#error)}</p>` : ''}
        <div class="decision-attainment-body">
          <div class="decision-attainment-report" ${showChecks ? 'inert' : ''}>
            <div class="decision-attainment-grid">
              <section class="decision-attainment-card decision-attainment-summary">
                <h3>专业达成度概述</h3>
                <div class="decision-attainment-gauge" style="--attainment-progress: clamp(0deg, ${progressAngle}deg, 236deg)">
                  <span class="decision-attainment-ring" aria-hidden="true"></span>
                  <span class="decision-attainment-marker" aria-hidden="true"></span>
                  <div class="decision-attainment-gauge-value"><span>专业整体达成度</span><strong>${average === null ? '—' : `${average}%`}</strong></div>
                </div>
                <div class="decision-attainment-stat"><span aria-hidden="true">✓</span><div>毕业要求达成数量<strong>${average === null ? '—' : `${attained} / ${results.length} 项`}</strong></div></div>
              </section>
              <section class="decision-attainment-card decision-attainment-comparison">
                <h3>毕业要求达成度对比</h3>
                ${results.length ? `<ul class="decision-attainment-bars">${results.map(row => `<li><span>${escape(row.code)}</span><meter min="0" max="100" value="${row.value}" aria-label="${escape(row.code)} 达成度"></meter><strong>${row.value}%</strong></li>`).join('')}</ul>` : '<p>暂无达成度结果</p>'}
              </section>
            </div>
            <section class="decision-attainment-card decision-attainment-details">
              <h3>毕业要求达成明细</h3>
              ${results.length ? `<p>已评价 ${results.length} / ${plan.requirementCount} 项。整体达成度为已评价要求的平均值，数据来自导入的评价结果。</p>
                <div class="dc-table-scroll"><table class="dc-table"><thead><tr><th>毕业要求</th><th>达成值</th><th>评价阈值</th><th>结论</th></tr></thead>
                  <tbody>${results.map(row => `<tr><td>${escape(row.code)}</td><td>${row.value}%</td><td>${row.threshold}%</td><td>${row.value >= row.threshold ? '达成' : '未达成'}</td></tr>`).join('')}</tbody></table></div>`
                : `<p>${plan ? '完成数据准备并生成达成度结果后，可查看毕业要求达成明细。' : '请先创建培养方案。'}</p>
                ${plan ? '<p>已有评价结果时，可导入含毕业要求、达成值、评价阈值的表格。</p><button class="decision-attainment-review" type="button" data-attainment-show-checks>查看数据准备情况</button>' : ''}`}
            </section>
          </div>
          ${showChecks ? `
            <div class="decision-attainment-overlay">
              <section class="decision-attainment-checks" role="dialog" aria-labelledby="decision-attainment-checks-title">
                <header>
                  <h3 id="decision-attainment-checks-title">暂未生成达成度结果</h3>
                  <button type="button" class="decision-attainment-close" aria-label="关闭数据准备情况" data-attainment-close-checks>×</button>
                </header>
                <div class="decision-attainment-checklist">
                  <p>${checks.some(check => !check.ready) ? '请完善以下信息' : '已完成基础配置，等待录入达成度评价结果。'}</p>
                  <ul>
                    ${checks.map(check => `<li>
                      <span class="${!check.ready && !check.unit ? 'decision-attainment-missing' : ''}">
                        ${check.label}${check.unit ? ` <strong class="${check.ready ? '' : 'decision-attainment-missing'}">${check.count}</strong> ${check.unit}` : ''}
                      </span>
                      <button type="button" aria-label="${check.ready ? '查看' : '去完善'}${check.label}" class="${check.ready ? '' : 'decision-attainment-setup-primary'}" data-attainment-setup="${check.section}">${check.ready ? '查看' : '去完善'}<span aria-hidden="true"> ↗</span></button>
                    </li>`).join('')}
                  </ul>
                </div>
              </section>
            </div>` : ''}
        </div>`
      if (focusSelector) this.querySelector(focusSelector)?.focus()
    }
  }

  customElements.define('decision-attainment', DecisionAttainment)
})()
