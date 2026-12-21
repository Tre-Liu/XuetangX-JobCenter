(() => {
  if (customElements.get('graduate-analysis')) return

  const { cohorts, mentorField } = globalThis.GraduateAnalysisData
  const Model = globalThis.GraduateAnalysisModel
  const model = Model.createModel(globalThis.GraduateAnalysisData)
  const years = Object.keys(cohorts).sort()

  const tabs = [
    ['employers', '单位分析'],
    ['destinations', '升学去向'],
    ['region', '区域分布'],
  ]
  globalThis.GraduateAnalysisPages = tabs

  const normalizeTab = tab => (tabs.some(([k]) => k === tab) ? tab : 'employers')

  const icons = {
    school: 'm3 9 9-5 9 5-9 5-9-5Zm4 3v5c3 3 7 3 10 0v-5m4-3v7',
    destination: 'M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    info: 'M12 11v6m0-10v1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    search: 'M21 21l-4.35-4.35M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z',
    pin: 'M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    chart: 'M4 19V5m0 14h16M8 15v-4m5 4V7m5 8v-6',
    brief: 'M8 7V4h8v3M3 7h18v13H3ZM3 12c6 3 12 3 18 0m-9 0v4',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0m3-3.87a4 4 0 0 1 0 7.75',
    arrow: 'M5 12h14m-5-5 5 5-5 5',
    download: 'M12 3v12m-5-5 5 5 5-5M5 16v5h14v-5',
    close: 'm6 6 12 12M6 18 18 6',
    layers: 'm12 2 10 5-10 5L2 7l10-5Zm10 10-10 5-10-5m20 5-10 5-10-5',
    award: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm-3.8 0L7 22l5-3 5 3-1.2-7',
  }

  const icon = (name, size = 16) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name] || icons.info}"/></svg>`

  const escape = value => String(value ?? '').replace(/[&<>"]/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  })[char])

  const categoryPalette = {
    '通信与能源电力': '#3478f6',
    '金融与保险': '#22b8a8',
    '党政机关与事业单位': '#6c5ce7',
    '科技与软件企业': '#f59e0b',
    '制造与其他企业': '#64748b',
    '升学深造': '#7c5dfa',
    '灵活就业': '#d97706',
    '军队与国防': '#0d9488',
  }

  const scopeBadge = scope => {
    if (scope === 'inner_mongolia') return '<span class="grad-badge is-inner">省内</span>'
    if (scope === 'outside') return '<span class="grad-badge is-outside">省外</span>'
    return '<span class="grad-badge is-unknown">待确认</span>'
  }

  const destBadge = type => ({
    employment: '<span class="grad-badge is-inner">就业单位</span>',
    further_study: '<span class="grad-badge is-study">升学深造</span>',
    flexible: '<span class="grad-badge is-flex">灵活就业</span>',
    military: '<span class="grad-badge is-teal">军队国防</span>',
  })[type] || '<span class="grad-badge is-unknown">其他</span>'

  const instBadge = type => ({
    home: '<span class="grad-badge is-inner">本校深造</span>',
    domestic: '<span class="grad-badge is-study">境内高校</span>',
    institute: '<span class="grad-badge is-teal">科研院所</span>',
    overseas: '<span class="grad-badge is-flex">国(境)外</span>',
  })[type] || '<span class="grad-badge is-unknown">其他</span>'

  const titleBadge = title => {
    if (title === '教授') return '<span class="grad-badge is-inner">教授</span>'
    if (title === '研究员') return '<span class="grad-badge is-study">研究员</span>'
    if (title === '副教授') return '<span class="grad-badge is-teal">副教授</span>'
    return `<span class="grad-badge is-unknown">${escape(title)}</span>`
  }

  const rankBadge = rank => {
    const num = Number(rank)
    const cls = num === 1 ? 'is-gold' : num === 2 ? 'is-silver' : num === 3 ? 'is-bronze' : ''
    const label = num <= 9 ? String(num).padStart(2, '0') : String(num)
    return `<span class="graduate-rank ${cls}">${label}</span>`
  }

  const DEST_PAGE_SIZE = 8
  const MENTOR_PAGE_SIZE = 8
  const EMPLOYER_PAGE_SIZE = 10

  function paginateRows(rows, page, pageSize) {
    const total = rows.length
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const currentPage = Math.min(Math.max(1, Number(page) || 1), totalPages)
    const start = (currentPage - 1) * pageSize
    const slice = rows.slice(start, start + pageSize)
    return {
      total,
      totalPages,
      currentPage,
      start,
      end: start + slice.length,
      rows: slice,
    }
  }

  function buildPageTokens(current, total) {
    if (total <= 7) {
      return Array.from({ length: total }, (_, idx) => idx + 1)
    }
    const tokens = [1]
    const start = Math.max(2, current - 1)
    const end = Math.min(total - 1, current + 1)
    if (start > 2) tokens.push('ellipsis')
    for (let p = start; p <= end; p += 1) tokens.push(p)
    if (end < total - 1) tokens.push('ellipsis')
    tokens.push(total)
    return tokens
  }

  function renderPagination({ target, total, totalPages, currentPage, start, end, unitLabel = '条', ariaLabel = '分页导航' }) {
    if (!total) return ''
    const rangeText = totalPages > 1
      ? `第 ${start + 1}–${end} ${unitLabel}，共 ${total} ${unitLabel}`
      : `共 ${total} ${unitLabel}`
    if (totalPages <= 1) {
      return `<div class="grad-pagination is-single" aria-label="${escape(ariaLabel)}">
        <span class="grad-pagination-info">${rangeText}</span>
      </div>`
    }
    const tokens = buildPageTokens(currentPage, totalPages)
    return `<nav class="grad-pagination" aria-label="${escape(ariaLabel)}">
      <span class="grad-pagination-info">${rangeText}</span>
      <div class="grad-pagination-controls">
        <button type="button" class="grad-page-btn is-nav" data-grad-action="page" data-page-target="${escape(target)}" data-page="${currentPage - 1}" ${currentPage <= 1 ? 'disabled' : ''} aria-label="上一页">‹</button>
        ${tokens.map(token => token === 'ellipsis'
          ? '<span class="grad-page-ellipsis" aria-hidden="true">…</span>'
          : `<button type="button" class="grad-page-btn ${token === currentPage ? 'is-active' : ''}" data-grad-action="page" data-page-target="${escape(target)}" data-page="${token}" ${token === currentPage ? 'aria-current="page"' : ''}>${token}</button>`
        ).join('')}
        <button type="button" class="grad-page-btn is-nav" data-grad-action="page" data-page-target="${escape(target)}" data-page="${currentPage + 1}" ${currentPage >= totalPages ? 'disabled' : ''} aria-label="下一页">›</button>
      </div>
    </nav>`
  }

  function renderKpiCard({
    label,
    value,
    unit = '',
    sub = '',
    badge = '',
    iconName = 'chart',
    tone = 'blue',
    jumpTab = '',
    action = '',
    actionAttrs = '',
    actionLabel = '',
    segments = null,
  }) {
    const clickable = Boolean(jumpTab || action)
    const interactAttr = jumpTab
      ? `data-grad-action="switch-tab" data-tab="${escape(jumpTab)}" role="button" tabindex="0"`
      : action
        ? `data-grad-action="${escape(action)}" ${actionAttrs} role="button" tabindex="0"`
        : ''
    const footLink = jumpTab
      ? `<em class="grad-kpi-link">详情 ${icon('arrow', 12)}</em>`
      : actionLabel
        ? `<em class="grad-kpi-link">${escape(actionLabel)} ${icon('arrow', 12)}</em>`
        : ''
    return `<article class="grad-kpi-card tone-${escape(tone)} ${clickable ? 'is-clickable' : ''}" ${interactAttr}>
      <div class="grad-kpi-top">
        <span class="grad-kpi-label">${escape(label)}</span>
        <span class="ea-kpi-icon ${escape(tone)}">${icon(iconName, 17)}</span>
      </div>
      <div class="grad-kpi-mid">
        <div class="grad-kpi-val">${escape(value)}${unit ? `<small>${escape(unit)}</small>` : ''}</div>
        ${badge ? `<span class="grad-kpi-pill">${escape(badge)}</span>` : ''}
      </div>
      ${Array.isArray(segments) && segments.length ? `<div class="grad-kpi-bar" aria-hidden="true">
        ${segments.map(seg => `<span style="width:${Math.max(2, seg.share)}%;background:${seg.color}"></span>`).join('')}
      </div>` : ''}
      <div class="grad-kpi-foot">
        <span title="${escape(sub)}">${escape(sub)}</span>
        ${footLink}
      </div>
    </article>`
  }

  function renderDonutSvg(items, total, centerLabel, size = 148) {
    let offset = 0
    const r = 54
    const circles = items.map(item => {
      const length = total > 0 ? (item.count / total) * 100 : 0
      const seg = `<circle cx="70" cy="70" r="${r}" pathLength="100" fill="none" stroke="${item.color}"
        stroke-width="18" stroke-dasharray="${length} ${Math.max(0, 100 - length)}" stroke-dashoffset="${-offset}"
        transform="rotate(-90 70 70)"/>`
      offset += length
      return seg
    }).join('')
    return `<div class="grad-donut-box" style="--donut-size:${size}px">
      <svg viewBox="0 0 140 140" role="img" aria-label="${escape(centerLabel)}，共${total}条">
        <circle cx="70" cy="70" r="${r}" fill="none" stroke="#eef3fb" stroke-width="18"/>
        ${circles}
      </svg>
      <div class="grad-donut-center">
        <strong>${total}</strong>
        <span>${escape(centerLabel)}</span>
      </div>
    </div>`
  }

  function mapFill(count, maxCount, active) {
    if (active) return '#2364dc'
    if (!count) return '#edf2f7'
    const ratio = maxCount > 0 ? count / maxCount : 0
    if (ratio >= 0.65) return '#3b82f6'
    if (ratio >= 0.3) return '#78aef5'
    if (ratio >= 0.12) return '#a8cbf8'
    return '#cfe2fc'
  }

  function renderInnerMap(summary, selectedCity) {
    const geo = globalThis.staticRegionCityGeoData?.['内蒙古']
    const cityNames = Model.INNER_MONGOLIA_CITIES
    const maxCount = Math.max(...summary.cities.map(c => c.count), 1)
    if (!geo) {
      return `<div class="grad-map-fallback">地图地理数据未加载</div>`
    }
    const lookup = name => summary.cities.find(c => name.replace(/市$/, '') === c.name)
    return `<div class="ea-map grad-map">
      <svg viewBox="${escape(geo.viewBox)}" role="img" aria-label="内蒙古各盟市就业单位人数分布，点击盟市查看详情">
        ${geo.features.map(g => {
          const row = lookup(g.name)
          const count = row?.count || 0
          const shortName = g.name.replace(/市$/, '')
          const active = selectedCity === shortName
          const fill = mapFill(count, maxCount, active)
          const darkText = !(active || (maxCount > 0 && count / maxCount >= 0.65))
          const labelName = cityNames.find(x => g.name.startsWith(x)) || shortName
          return `<g class="ea-map-city ${active ? 'active' : ''}" role="button" tabindex="0"
            aria-label="${escape(g.name)}，${count}人" data-grad-action="city" data-city="${escape(shortName)}">
            <path d="${escape(g.d)}" fill="${fill}" stroke="#fff" stroke-width="1.6"/>
            <title>${escape(g.name)}：${count} 人${row?.rate != null ? `（占省内 ${Model.fmtPct(row.rate)}）` : ''}</title>
            <text x="${g.x}" y="${g.y}" text-anchor="middle" class="${darkText ? 'is-dark-label' : 'is-light-label'}" fill="${darkText ? '#3e587d' : '#ffffff'}">${escape(labelName)}</text>
          </g>`
        }).join('')}
      </svg>
      <div class="ea-map-scale"><span>就业人数</span><i></i><span>0</span><span>${maxCount}人</span></div>
    </div>`
  }

  function renderCohortRegionTrend(activeYear) {
    const rows = model.trend
    const maxTotal = Math.max(...rows.map(r => r.innerCount + r.outsideCount), 10)
    const chartH = 128
    const baseY = 148
    const xs = [72, 195, 318]
    const barW = 42
    const rateY = rate => {
      const clamped = Math.max(0, Math.min(100, rate ?? 0))
      return baseY - (clamped / 100) * chartH
    }
    const linePoints = rows.map((r, i) => `${xs[i]},${rateY(r.innerRate)}`).join(' ')
    return `<div class="grad-trend-svg-wrap">
      <svg viewBox="0 0 390 184" role="img" aria-label="2024至2026届省内与省外就业人数及留蒙比例趋势">
        ${[0, 25, 50, 75, 100].map(pct => {
          const y = baseY - (pct / 100) * chartH
          return `<line x1="28" y1="${y}" x2="364" y2="${y}" stroke="#edf2fa" stroke-dasharray="3 4"/>`
        }).join('')}
        ${rows.map((r, i) => {
          const total = r.innerCount + r.outsideCount
          const innerH = (r.innerCount / maxTotal) * (chartH - 12)
          const outH = (r.outsideCount / maxTotal) * (chartH - 12)
          const x = xs[i] - barW / 2
          const selected = activeYear === 'all' || activeYear === r.year
          return `<g class="grad-trend-col ${selected ? 'is-active' : ''}" data-grad-action="year" data-year="${r.year}" role="button" tabindex="0">
            <rect x="${x}" y="${baseY - innerH}" width="${barW}" height="${innerH}" rx="3" fill="${selected ? '#3478f6' : '#a4c4fb'}"/>
            <rect x="${x}" y="${baseY - innerH - outH}" width="${barW}" height="${outH}" rx="3" fill="${selected ? '#22b8a8' : '#a8e2db'}"/>
            <text x="${xs[i]}" y="${baseY - innerH - outH - 6}" text-anchor="middle" class="grad-svg-count">${total}人</text>
            <text x="${xs[i]}" y="${baseY + 18}" text-anchor="middle" class="grad-svg-axis">${r.year}届</text>
          </g>`
        }).join('')}
        <polyline points="${linePoints}" fill="none" stroke="#6c4ee5" stroke-width="2.2"/>
        ${rows.map((r, i) => {
          const cy = rateY(r.innerRate)
          return `<circle cx="${xs[i]}" cy="${cy}" r="4" fill="#fff" stroke="#6c4ee5" stroke-width="2.2"/>
            <text x="${xs[i] + 24}" y="${cy + 4}" text-anchor="start" class="grad-svg-rate">${Model.fmtPct(r.innerRate)}</text>`
        }).join('')}
      </svg>
      <div class="grad-trend-legend">
        <span><i style="background:#3478f6"></i>省内</span>
        <span><i style="background:#22b8a8"></i>省外</span>
        <span><i class="is-line" style="background:#6c4ee5"></i>留蒙比例</span>
      </div>
    </div>`
  }

  function renderStudyTrendSvg(activeYear) {
    const rows = model.studyTrend
    const maxAdm = Math.max(...rows.map(r => r.admitted), 20)
    const chartH = 112
    const baseY = 136
    const xs = [62, 165, 268]
    const barW = 36
    const topPts = rows.map((r, i) => {
      const totalH = (r.admitted / maxAdm) * (chartH - 14)
      return { x: xs[i], y: baseY - totalH }
    })
    const linePts = topPts.map(p => `${p.x},${p.y}`).join(' ')

    return `<div class="grad-study-svg-wrap">
      <svg viewBox="0 0 330 168" role="img" aria-label="2024至2026届升研人数趋势">
        ${[0, 0.33, 0.66, 1].map(step => {
          const y = baseY - step * chartH
          return `<line x1="20" y1="${y}" x2="310" y2="${y}" stroke="#edf2fa" stroke-dasharray="3 4"/>`
        }).join('')}
        ${rows.map((r, i) => {
          const homeH = (r.homeCount / maxAdm) * (chartH - 14)
          const otherH = (r.otherCount / maxAdm) * (chartH - 14)
          const x = xs[i] - barW / 2
          const selected = activeYear === 'all' || activeYear === r.year
          return `<g class="grad-trend-col ${selected ? 'is-active' : ''}" data-grad-action="year" data-year="${r.year}" role="button" tabindex="0">
            <rect x="${x}" y="${baseY - homeH}" width="${barW}" height="${homeH}" rx="3" fill="${selected ? '#3478f6' : '#a8c6fb'}"/>
            <rect x="${x}" y="${baseY - homeH - otherH}" width="${barW}" height="${otherH}" rx="3" fill="${selected ? '#7c5dfa' : '#c6b8fb'}"/>
            <text x="${xs[i]}" y="${baseY - homeH - otherH - 8}" text-anchor="middle" class="grad-svg-count">${r.admitted}人</text>
            <text x="${xs[i]}" y="${baseY + 17}" text-anchor="middle" class="grad-svg-axis">${r.year}届</text>
          </g>`
        }).join('')}
        ${topPts.length > 1 ? `<polyline points="${linePts}" fill="none" stroke="#0d9488" stroke-width="2" stroke-dasharray="4 3"/>` : ''}
        ${topPts.map(p => `<circle cx="${p.x}" cy="${p.y}" r="3.4" fill="#fff" stroke="#0d9488" stroke-width="2"/>`).join('')}
      </svg>
      <div class="grad-trend-legend">
        <span><i style="background:#3478f6"></i>本校深造</span>
        <span><i style="background:#7c5dfa"></i>外校及院所</span>
        <span><i class="is-line" style="background:#0d9488"></i>录取人数变化</span>
      </div>
    </div>`
  }

  function renderMethodDrawer(open, summary, study) {
    if (!open) return ''
    return `<div class="ea-overlay grad-drawer-overlay" data-grad-overlay>
      <section class="ea-drawer grad-drawer" role="dialog" aria-modal="true" aria-labelledby="grad-method-title" tabindex="-1">
        <header>
          <div>
            <span>数据来源与统计规则</span>
            <h2 id="grad-method-title">毕业分析统计口径说明</h2>
          </div>
          <button type="button" class="ea-icon-button" data-grad-action="close-method" aria-label="关闭口径说明">${icon('close', 20)}</button>
        </header>
        <div class="ea-drawer-body">
          <div class="ea-method-state">${icon('info', 16)}业务统计口径 · 缺失项如实留空</div>
          <p>本模块基于学院 2024—2026 届毕业生就业与升研统计台账汇总计算，指标与明细保持一致。</p>
          <dl>
            <dt>统计数据范围</dt>
            <dd>1. 升学深造数据：汇总 2024—2026 届毕业生考入高校及科研院所的录取记录（当前范围共 ${study.admitted} 人、${study.schoolCount} 所院校）。<br>
            2. 毕业去向台账：完整保留各届毕业生就业单位及其他去向记录（当前范围共 ${summary.totalRaw} 条记录）。<br>
            3. 导师与研究方向：收录计算机应用技术方向 ${model.mentorSummary.total} 位导师的职称及重点研究方向。</dd>
            <dt>去向分类与单位汇总规则</dt>
            <dd>系统将全部去向记录自动划分为明确用人单位（${summary.employmentCount} 条）、高校及科研院所升学（${summary.furtherStudyCount} 条）、自主与灵活就业（${summary.flexibleCount} 条）及军队国防（${summary.militaryCount} 条），仅明确用人单位纳入用人单位排行与区域分布统计。同一单位的不同简称在聚合排行中自动合并统计，同时支持切换查看去向逐条明细。</dd>
            <dt>属地判定优先级</dt>
            <dd>1. 企业驻内蒙古分支机构（如霍林郭勒分公司、乌兰浩特卷烟厂、呼和浩特分公司等）优先按实际工作地归属省内对应盟市。<br>
            2. 自治区直属及省级分行（如国有商业银行内蒙古自治区分行等，当前共 ${summary.provinceLevelCount} 人）归入首府呼和浩特统计并显式标注。<br>
            3. 未标明具体分行的全国性单位（当前共 ${summary.unknownCount} 人）归为“属地待确认”，不计入留蒙比例分母。</dd>
            <dt>指标展示规则</dt>
            <dd>1. 2026 届毕业总人数核定中，故当前仅展示升研录取人数与流向结构，不展示毕业升研比例。<br>
            2. 单一盟市、省份或细分类型人数少于 10 人时，占比统一显示为 “—”。</dd>
          </dl>
        </div>
        <footer>
          <button type="button" class="ea-button primary" data-grad-action="close-method">我已了解</button>
        </footer>
      </section>
    </div>`
  }

  class GraduateAnalysis extends HTMLElement {
    static get observedAttributes() {
      return ['graduate-tab']
    }

    attributeChangedCallback(name, _oldValue, newValue) {
      if (name !== 'graduate-tab' || !this._connected) return
      const next = normalizeTab(newValue)
      if (next !== this.tab) {
        this.tab = next
        this.render()
      }
    }

    connectedCallback() {
      this._connected = true
      this.year = years[years.length - 1]
      const initialTab = this.getAttribute('graduate-tab')
      this.tab = normalizeTab(initialTab)

      // Destinations tab filters
      this.destTypeFilter = 'all'
      this.destQuery = ''
      this.destPage = 1
      this.mentorTitleFilter = 'all'
      this.mentorClusterFilter = 'all'
      this.mentorQuery = ''
      this.mentorPage = 1

      // Region & unified Employers tab filters
      this.selectedCity = ''
      this.selectedProvince = ''
      this.structureView = 'category'
      this.categoryScope = 'all'
      this.rawTypeFilter = 'all'
      this.tableScope = 'all'
      this.tableCategory = 'all'
      this.tableQuery = ''
      this.tableMode = 'grouped'
      this.employerPage = 1

      this.showMethodology = false
      this.toastMessage = ''
      this._toastTimer = null

      this.setAttribute('role', 'region')
      this.setAttribute('aria-label', '毕业分析')

      this.addEventListener('click', this.handleClick.bind(this))
      this.addEventListener('change', this.handleChange.bind(this))
      this.addEventListener('input', this.handleInput.bind(this))
      this.addEventListener('keydown', this.handleKeydown.bind(this))
      this.addEventListener('pointerover', this.handlePointerOver.bind(this))
      this.addEventListener('pointerout', this.handlePointerOut.bind(this))
      this.addEventListener('focusin', this.handleFocusIn.bind(this))
      this.addEventListener('focusout', this.handleFocusOut.bind(this))
      this.addEventListener('scroll', this.hideDirectionTooltip.bind(this), true)

      this.render()
      requestAnimationFrame(() => {
        this.closest('.job-content-area')?.querySelector('.job-graduate-overview')
          ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      })
    }

    showToast(msg) {
      this.toastMessage = msg
      const el = this.querySelector('[data-grad-toast]')
      if (el) {
        el.textContent = msg
        el.hidden = !msg
      }
      clearTimeout(this._toastTimer)
      this._toastTimer = setTimeout(() => {
        this.toastMessage = ''
        const current = this.querySelector('[data-grad-toast]')
        if (current) current.hidden = true
      }, 2600)
    }

    selectYear(year) {
      if (year === this.year) return
      this.year = year
      this.selectedCity = ''
      this.selectedProvince = ''
      this.destPage = 1
      this.employerPage = 1
      this.render()
    }

    setTab(tab) {
      const next = normalizeTab(tab)
      if (next === this.tab) return
      this.tab = next
      this.render()
    }

    navigateToTab(tab) {
      this.setTab(tab)
      this.dispatchEvent(new CustomEvent('graduate-page-change', {
        bubbles: true,
        detail: { page: this.tab },
      }))
    }

    showOverview(tab = 'employers') {
      this.setTab(tab)
    }

    exportCurrentCsv() {
      const summary = model.summarize(this.year)
      const study = model.summarizeStudy(this.year)
      const scopeTag = this.year === 'all' ? '2024-2026届' : `${this.year}届`
      let filename = `毕业分析_${scopeTag}.csv`
      let headers = []
      let rows = []

      if (this.tab === 'destinations') {
        filename = `升学去向汇总_${scopeTag}.csv`
        headers = ['排名', '录取院校或科研院所', '流向类型', '升研人数', '占升研总数比例']
        rows = this.getFilteredDestinations(study).map(d => [
          d.rank,
          d.name,
          d.typeLabel,
          d.count,
          `${d.share.toFixed(1)}%`,
        ])
      } else if (this.tab === 'region') {
        filename = `就业区域分布_${scopeTag}.csv`
        headers = ['区域类别', '盟市或省份', '就业人数', '区域内占比', '代表用人单位']
        rows = [
          ...summary.cities.filter(c => c.count > 0).map(c => [
            '省内',
            c.name,
            c.count,
            Model.fmtPct(c.rate),
            c.topEmployers.map(e => `${e.name}(${e.count})`).join('；'),
          ]),
          ...summary.outsideProvinces.map(p => [
            '省外',
            p.name,
            p.count,
            Model.fmtPct(p.rate),
            p.cities.join(' / '),
          ]),
        ]
      } else {
        const filtered = this.getFilteredTableData(summary)
        if (filtered.mode === 'raw') {
          filename = `毕业生去向台账_${scopeTag}.csv`
          headers = ['序号', '届别', '单位或去向名称', '去向类型', '行业或领域', '区域归属', '盟市或省份', '同届人数', '备注']
          rows = filtered.rows.map(r => [
            r.rawIndex,
            `${r.cohort}届`,
            r.rawName,
            { employment: '就业单位', further_study: '升学深造', flexible: '灵活就业', military: '军队国防' }[r.destinationType] || '其他',
            r.employerCategory,
            { inner_mongolia: '省内', outside: '省外', unknown: '待确认或不适用' }[r.regionScope] || '',
            r.destinationType === 'employment' ? `${r.province}${r.city && r.city !== r.province ? ' ' + r.city : ''}` : '—',
            r.sameUnitCount,
            r.remark || '',
          ])
        } else {
          filename = `用人单位排行_${scopeTag}.csv`
          headers = ['排名', '用人单位名称', '区域归属', '省份', '城市或盟市', '单位类型', '录用人数', '涉及届别']
          rows = filtered.rows.map((g, idx) => [
            idx + 1,
            g.name,
            { inner_mongolia: '省内', outside: '省外', unknown: '属地待确认' }[g.regionScope] || '',
            g.province,
            g.city,
            g.category,
            g.count,
            g.cohorts.map(c => `${c}届`).join('/'),
          ])
        }
      }

      const csvCell = v => `"${String(v ?? '').replace(/"/g, '""')}"`
      const csv = '\uFEFF' + [headers, ...rows].map(line => line.map(csvCell).join(',')).join('\r\n')
      try {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        document.body.appendChild(link)
        link.click()
        link.remove()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
        this.showToast(`已导出 ${filename}（共 ${rows.length} 行）`)
      } catch {
        this.showToast('当前环境暂不支持文件下载')
      }
    }

    handleClick(event) {
      if (event.target.matches('[data-grad-overlay]')) {
        this.showMethodology = false
        this.render()
        return
      }
      const actionEl = event.target.closest('[data-grad-action]')
      if (!actionEl) return
      const action = actionEl.dataset.gradAction

      if (action === 'switch-tab') {
        this.navigateToTab(actionEl.dataset.tab)
        return
      }
      if (action === 'year') {
        this.selectYear(actionEl.dataset.year)
        return
      }
      if (action === 'toggle-method') {
        this.showMethodology = !this.showMethodology
        this.render()
        return
      }
      if (action === 'close-method') {
        this.showMethodology = false
        this.render()
        return
      }
      if (action === 'export-csv') {
        this.exportCurrentCsv()
        return
      }

      if (action === 'page') {
        const target = actionEl.dataset.pageTarget
        const nextPage = Number(actionEl.dataset.page)
        if (!Number.isFinite(nextPage) || nextPage < 1) return
        this.hideDirectionTooltip()
        if (target === 'dest') {
          this.destPage = nextPage
          this.renderDestinationsTableBody()
        } else if (target === 'mentor') {
          this.mentorPage = nextPage
          this.renderMentorsTableBody()
        } else if (target === 'employers') {
          this.employerPage = nextPage
          this.renderTableArea()
        }
        return
      }

      // Destinations & Mentors interactions
      if (action === 'dest-type') {
        const next = actionEl.dataset.type || 'all'
        this.destTypeFilter = this.destTypeFilter === next && next !== 'all' ? 'all' : next
        this.destPage = 1
        this.render()
        return
      }
      if (action === 'dest-reset') {
        this.destTypeFilter = 'all'
        this.destQuery = ''
        this.destPage = 1
        this.render()
        return
      }
      if (action === 'mentor-title') {
        this.mentorTitleFilter = actionEl.dataset.title || 'all'
        this.mentorPage = 1
        this.render()
        return
      }
      if (action === 'mentor-cluster') {
        const key = actionEl.dataset.cluster || 'all'
        this.mentorClusterFilter = this.mentorClusterFilter === key && key !== 'all' ? 'all' : key
        this.mentorPage = 1
        this.render()
        return
      }
      if (action === 'mentor-reset') {
        this.mentorTitleFilter = 'all'
        this.mentorClusterFilter = 'all'
        this.mentorQuery = ''
        this.mentorPage = 1
        this.render()
        return
      }

      // Region & Employers interactions
      if (action === 'city') {
        const city = actionEl.dataset.city
        this.selectedCity = this.selectedCity === city ? '' : city
        this.selectedProvince = ''
        this.tableScope = this.selectedCity ? 'inner_mongolia' : 'all'
        this.employerPage = 1
        this.render()
        return
      }
      if (action === 'clear-city') {
        this.selectedCity = ''
        this.tableScope = 'all'
        this.employerPage = 1
        this.render()
        return
      }
      if (action === 'province') {
        const prov = actionEl.dataset.province
        this.selectedProvince = this.selectedProvince === prov ? '' : prov
        this.selectedCity = ''
        this.tableScope = this.selectedProvince ? 'outside' : 'all'
        this.employerPage = 1
        this.render()
        return
      }
      if (action === 'clear-province') {
        this.selectedProvince = ''
        this.tableScope = 'all'
        this.employerPage = 1
        this.render()
        return
      }
      if (action === 'jump-employers') {
        const city = actionEl.dataset.city || ''
        const prov = actionEl.dataset.province || ''
        if (city) {
          this.selectedCity = city
          this.selectedProvince = ''
          this.tableScope = 'inner_mongolia'
        } else if (prov) {
          this.selectedProvince = prov
          this.selectedCity = ''
          this.tableScope = 'outside'
        }
        this.tableCategory = 'all'
        this.rawTypeFilter = 'all'
        this.tableQuery = ''
        this.tableMode = 'grouped'
        this.employerPage = 1
        this.navigateToTab('employers')
        return
      }
      if (action === 'structure-view') {
        const nextView = actionEl.dataset.view === 'destination' ? 'destination' : 'category'
        if (nextView !== this.structureView) {
          this.structureView = nextView
          this.render()
        }
        return
      }
      if (action === 'pick-category') {
        const cat = actionEl.dataset.category || 'all'
        this.tableCategory = this.tableCategory === cat ? 'all' : cat
        this.tableMode = 'grouped'
        this.employerPage = 1
        this.render()
        return
      }
      if (action === 'pick-destination-type') {
        const next = actionEl.dataset.type || 'all'
        this.rawTypeFilter = this.rawTypeFilter === next && next !== 'all' ? 'all' : next
        this.tableMode = 'raw'
        this.employerPage = 1
        this.render()
        return
      }
      if (action === 'raw-type') {
        const next = actionEl.dataset.type || 'all'
        this.rawTypeFilter = this.rawTypeFilter === next && next !== 'all' ? 'all' : next
        this.employerPage = 1
        this.render()
        return
      }
      if (action === 'pick-employer') {
        const name = actionEl.dataset.name || ''
        this.tableQuery = this.tableQuery === name ? '' : name
        this.employerPage = 1
        this.render()
        return
      }
      if (action === 'clear-drilldown') {
        this.selectedCity = ''
        this.selectedProvince = ''
        this.tableScope = 'all'
        this.employerPage = 1
        this.render()
        return
      }
      if (action === 'cat-scope') {
        this.categoryScope = actionEl.dataset.scope
        this.render()
        return
      }
      if (action === 'table-scope') {
        this.tableScope = actionEl.dataset.scope
        if (this.tableScope !== 'inner_mongolia') this.selectedCity = ''
        if (this.tableScope !== 'outside') this.selectedProvince = ''
        this.employerPage = 1
        this.render()
        return
      }
      if (action === 'table-mode') {
        this.tableMode = actionEl.dataset.mode === 'raw' ? 'raw' : 'grouped'
        this.employerPage = 1
        this.render()
        return
      }
      if (action === 'reset-filters') {
        this.selectedCity = ''
        this.selectedProvince = ''
        this.tableScope = 'all'
        this.tableCategory = 'all'
        this.rawTypeFilter = 'all'
        this.tableQuery = ''
        this.employerPage = 1
        this.render()
      }
    }

    handleChange(event) {
      const target = event.target
      if (target.matches('[data-grad-year-select]')) {
        this.selectYear(target.value)
        return
      }
      if (target.matches('[data-grad-category-select]')) {
        this.tableCategory = target.value
        this.employerPage = 1
        this.render()
      }
    }

    handleInput(event) {
      const target = event.target
      if (target.matches('[data-dest-search]')) {
        this.destQuery = target.value
        this.destPage = 1
        this.renderDestinationsTableBody()
        return
      }
      if (target.matches('[data-mentor-search]')) {
        this.mentorQuery = target.value
        this.mentorPage = 1
        this.renderMentorsTableBody()
        return
      }
      if (target.matches('[data-grad-search]')) {
        this.tableQuery = target.value
        this.employerPage = 1
        this.renderTableArea()
      }
    }

    handleKeydown(event) {
      if (event.key === 'Escape' && this.showMethodology) {
        this.showMethodology = false
        this.render()
        return
      }
      if (event.key === 'Escape') {
        this.hideDirectionTooltip()
        return
      }
      if (event.key !== 'Enter' && event.key !== ' ') return
      const actionEl = event.target.closest('[data-grad-action="city"], [data-grad-action="year"], [data-grad-action="switch-tab"], [data-grad-action="pick-category"], [data-grad-action="pick-employer"]')
      if (!actionEl) return
      event.preventDefault()
      actionEl.click()
    }

    showDirectionTooltip(trigger) {
      const tooltip = this.querySelector('[data-grad-tooltip]')
      if (!tooltip || !trigger) return
      const mentorIdx = Number(trigger.dataset.mentorIndex)
      const mentor = model.mentorSummary.list.find(item => item.index === mentorIdx)
      if (!mentor || !mentor.tags.length) return

      this._activeTooltipTrigger = trigger
      tooltip.innerHTML = `
        <div class="grad-tooltip-head">
          <strong>${escape(mentor.name)}</strong>
          <span>${escape(mentor.title)} · 共 ${mentor.tags.length} 项重点研究方向</span>
        </div>
        <div class="grad-tooltip-tags">
          ${mentor.tags.map(tag => `<span class="grad-tooltip-chip">${escape(tag)}</span>`).join('')}
        </div>`
      tooltip.hidden = false
      tooltip.classList.remove('is-below')

      const hostRect = this.getBoundingClientRect()
      const triggerRect = trigger.getBoundingClientRect()
      const scale = hostRect.width && this.offsetWidth ? hostRect.width / this.offsetWidth : 1
      const hostW = this.clientWidth || (hostRect.width / scale)
      const hostH = this.clientHeight || (hostRect.height / scale)
      const tipW = tooltip.offsetWidth
      const tipH = tooltip.offsetHeight
      const anchorX = (triggerRect.left - hostRect.left + triggerRect.width / 2) / scale
      const anchorTop = (triggerRect.top - hostRect.top) / scale
      const anchorBottom = (triggerRect.bottom - hostRect.top) / scale
      const pad = 12
      const gap = 8

      const left = Math.max(pad, Math.min(hostW - tipW - pad, anchorX - tipW / 2))
      let top = anchorTop - tipH - gap
      if (top < pad && anchorBottom + tipH + gap <= hostH - pad) {
        top = anchorBottom + gap
        tooltip.classList.add('is-below')
      } else {
        top = Math.max(pad, top)
      }

      tooltip.style.left = `${left}px`
      tooltip.style.top = `${top}px`
    }

    hideDirectionTooltip() {
      this._activeTooltipTrigger = null
      const tooltip = this.querySelector('[data-grad-tooltip]')
      if (tooltip) tooltip.hidden = true
    }

    handlePointerOver(event) {
      const trigger = event.target instanceof Element ? event.target.closest('[data-mentor-tooltip]') : null
      if (!trigger) return
      if (trigger === this._activeTooltipTrigger) return
      this.showDirectionTooltip(trigger)
    }

    handlePointerOut(event) {
      const trigger = event.target instanceof Element ? event.target.closest('[data-mentor-tooltip]') : null
      if (!trigger) return
      const related = event.relatedTarget instanceof Element ? event.relatedTarget.closest('[data-mentor-tooltip]') : null
      if (related === trigger) return
      this.hideDirectionTooltip()
    }

    handleFocusIn(event) {
      const trigger = event.target instanceof Element ? event.target.closest('[data-mentor-tooltip]') : null
      if (trigger) this.showDirectionTooltip(trigger)
    }

    handleFocusOut(event) {
      const trigger = event.target instanceof Element ? event.target.closest('[data-mentor-tooltip]') : null
      if (trigger) this.hideDirectionTooltip()
    }

    /* ================= 2. 升学去向 (destinations) ================= */
    getFilteredDestinations(study) {
      const q = this.destQuery.trim().toLowerCase()
      return study.destinations.filter(d => {
        if (this.destTypeFilter !== 'all' && d.type !== this.destTypeFilter) return false
        if (q && !`${d.name} ${d.typeLabel}`.toLowerCase().includes(q)) return false
        return true
      })
    }

    getFilteredMentors() {
      const q = this.mentorQuery.trim().toLowerCase()
      return model.mentorSummary.list.filter(m => {
        if (this.mentorTitleFilter !== 'all' && m.title !== this.mentorTitleFilter) return false
        if (this.mentorClusterFilter !== 'all' && !m.clusterKeys.includes(this.mentorClusterFilter)) return false
        if (q && !`${m.name} ${m.title} ${m.rawDirections}`.toLowerCase().includes(q)) return false
        return true
      })
    }

    renderDestinationsTableBody() {
      const container = this.querySelector('[data-dest-table-body]')
      const paginationEl = this.querySelector('[data-dest-pagination]')
      const countEl = this.querySelector('[data-dest-count]')
      if (!container) return
      const study = model.summarizeStudy(this.year)
      const rows = this.getFilteredDestinations(study)
      const maxCount = Math.max(...study.destinations.map(d => d.count), 1)

      if (countEl) {
        const people = rows.reduce((s, r) => s + r.count, 0)
        countEl.textContent = `${rows.length} 所 · ${people} 人`
      }

      if (!rows.length) {
        container.innerHTML = `<div class="grad-empty">
          <p>当前筛选条件下无匹配录取院校。</p>
          <button type="button" class="ea-text-button" data-grad-action="dest-reset">恢复全部院校</button>
        </div>`
        if (paginationEl) paginationEl.innerHTML = ''
        return
      }

      const paged = paginateRows(rows, this.destPage, DEST_PAGE_SIZE)
      this.destPage = paged.currentPage

      container.innerHTML = `<table class="graduate-table grad-dest-table" aria-labelledby="graduate-destinations-title">
        <thead>
          <tr>
            <th scope="col" class="col-rank">排名</th>
            <th scope="col">录取院校／科研院所</th>
            <th scope="col" class="col-type">流向类别</th>
            <th scope="col" class="col-scale">录取人数与占比</th>
          </tr>
        </thead>
        <tbody>
          ${paged.rows.map(d => {
            const barPct = Math.max(6, (d.count / maxCount) * 100)
            return `<tr>
              <th scope="row" class="col-rank">${rankBadge(d.rank)}</th>
              <td><strong class="grad-school-name" title="${escape(d.name)}">${escape(d.name)}</strong></td>
              <td class="col-type">${instBadge(d.type)}</td>
              <td class="col-scale">
                <div class="grad-scale-cell">
                  <div class="grad-scale-track"><i style="width:${barPct}%;background:${d.typeColor}"></i></div>
                  <strong>${d.count}<small>人</small></strong>
                  <em>${d.share.toFixed(1)}%</em>
                </div>
              </td>
            </tr>`
          }).join('')}
        </tbody>
      </table>`

      if (paginationEl) {
        paginationEl.innerHTML = renderPagination({
          target: 'dest',
          ...paged,
          unitLabel: '所',
          ariaLabel: '升学去向院校排行分页',
        })
      }
    }

    renderMentorsTableBody() {
      const container = this.querySelector('[data-mentor-table-body]')
      const paginationEl = this.querySelector('[data-mentor-pagination]')
      const countEl = this.querySelector('[data-mentor-count]')
      if (!container) return
      const rows = this.getFilteredMentors()

      if (countEl) {
        countEl.textContent = rows.length === model.mentorSummary.total
          ? `${rows.length} 位导师`
          : `筛选 ${rows.length} / ${model.mentorSummary.total} 位`
      }

      if (!rows.length) {
        container.innerHTML = `<div class="grad-empty">
          <p>当前筛选条件下暂无匹配导师。</p>
          <button type="button" class="ea-text-button" data-grad-action="mentor-reset">清空筛选</button>
        </div>`
        if (paginationEl) paginationEl.innerHTML = ''
        return
      }

      const paged = paginateRows(rows, this.mentorPage, MENTOR_PAGE_SIZE)
      this.mentorPage = paged.currentPage

      container.innerHTML = `<table class="graduate-table grad-mentor-table" aria-labelledby="graduate-mentors-title">
        <thead>
          <tr>
            <th scope="col" class="col-mentor">导师姓名</th>
            <th scope="col" class="col-title">职称</th>
            <th scope="col">重点研究方向</th>
          </tr>
        </thead>
        <tbody>
          ${paged.rows.map(m => {
            const visibleTags = []
            let charBudget = 0
            for (const tag of m.tags) {
              const cost = Math.min(tag.length, 10)
              if (visibleTags.length >= 3 || (visibleTags.length >= 2 && charBudget + cost > 16)) break
              visibleTags.push(tag)
              charBudget += cost
            }
            if (!visibleTags.length && m.tags.length) visibleTags.push(m.tags[0])
            const hiddenCount = m.tags.length - visibleTags.length
            const hasLongTag = visibleTags.some(tag => tag.length > 9)
            const needsTooltip = hiddenCount > 0 || hasLongTag
            return `<tr>
            <th scope="row" class="col-mentor">
              <div class="grad-mentor-person">
                <span class="grad-mentor-avatar" aria-hidden="true">${escape(m.name.slice(0, 1))}</span>
                <span>${escape(m.name)}</span>
              </div>
            </th>
            <td class="col-title">${titleBadge(m.title)}</td>
            <td>
              <div class="grad-tag-wrap ${needsTooltip ? 'has-tooltip' : ''}" ${needsTooltip ? `data-mentor-tooltip="1" data-mentor-index="${m.index}" tabindex="0" aria-label="${escape(m.name)}全部重点研究方向：${escape(m.tags.join('、'))}"` : ''}>
                ${visibleTags.map(tag => `<span class="grad-topic-chip">${escape(tag)}</span>`).join('')}
                ${hiddenCount > 0 ? `<span class="grad-topic-chip is-more">+${hiddenCount}</span>` : ''}
              </div>
            </td>
          </tr>`
          }).join('')}
        </tbody>
      </table>`

      if (paginationEl) {
        paginationEl.innerHTML = renderPagination({
          target: 'mentor',
          ...paged,
          unitLabel: '位',
          ariaLabel: '研究方向与导师团队分页',
        })
      }
    }

    renderDestinationsView() {
      const study = model.summarizeStudy(this.year)
      const ms = model.mentorSummary
      const deltaBadge = study.deltaAdmitted != null
        ? (study.deltaAdmitted >= 0 ? `较上届 +${study.deltaAdmitted} 人` : `较上届 ${study.deltaAdmitted} 人`)
        : (this.year === 'all' ? '三届累计' : `${this.year}届基期`)

      return `
        <div class="grad-page-stack">

          <div class="grad-kpi-grid is-three" aria-label="升学概况核心指标">
            ${renderKpiCard({
              label: '升研录取人数',
              value: study.admitted,
              unit: '人',
              badge: deltaBadge,
              sub: `${study.label} · 覆盖 ${study.schoolCount} 所高校与院所`,
              iconName: 'school',
              tone: 'blue',
            })}
            ${renderKpiCard({
              label: '录取院校与院所',
              value: study.schoolCount,
              unit: '所',
              badge: `本校占 ${Model.fmtPct(study.homeShare)}`,
              sub: `本校 ${study.homeCount} 人 · 外校及院所 ${study.outsideStudyCount} 人`,
              iconName: 'destination',
              tone: 'cyan',
              segments: study.typeBreakdown,
            })}
            ${renderKpiCard({
              label: '重点方向导师',
              value: ms.total,
              unit: '位',
              badge: mentorField,
              sub: ms.titleCounts.map(t => `${t.title} ${t.count} 位`).join(' · '),
              iconName: 'award',
              tone: 'orange',
            })}
          </div>

          <div class="grad-dest-charts-row">
            <section class="ea-card grad-study-overview-card" aria-labelledby="graduate-trend-title">
              <header class="ea-card-head grad-compact-head">
                <div>
                  <h3 id="graduate-trend-title">近三届升研趋势与深造流向结构</h3>
                  <p>左侧点击柱体切换届别 · 右侧点击流向类别可联动筛选下方录取院校表</p>
                </div>
                ${this.destTypeFilter !== 'all' ? `<button type="button" class="ea-text-button" data-grad-action="dest-reset">重置流向筛选</button>` : ''}
              </header>
              <div class="grad-study-dual">
                ${renderStudyTrendSvg(this.year)}
                <div class="grad-study-structure">
                  <div class="grad-split-bar" role="img" aria-label="深造流向结构">
                    ${study.typeBreakdown.map(t => `<span style="width:${t.share}%;background:${t.color}" title="${escape(t.label)} ${t.count}人"></span>`).join('')}
                  </div>
                  <div class="grad-structure-tiles">
                    ${study.typeBreakdown.map(t => `
                      <button type="button" class="grad-structure-tile ${this.destTypeFilter === t.key ? 'is-active' : ''}"
                        data-grad-action="dest-type" data-type="${t.key}">
                        <span class="grad-tile-head"><i style="background:${t.color}"></i>${escape(t.label)}</span>
                        <strong>${t.count}<small>人</small></strong>
                        <em>${t.schools} 所 · ${t.share.toFixed(1)}%</em>
                      </button>
                    `).join('')}
                  </div>
                </div>
              </div>
            </section>

            <section class="ea-card grad-study-overview-card">
              <header class="ea-card-head grad-compact-head">
                <div>
                  <h3>导师重点研究领域分布</h3>
                  <p>${escape(mentorField)} · 点击领域柱条可联动筛选右侧导师名录</p>
                </div>
                ${this.mentorClusterFilter !== 'all' ? `<button type="button" class="ea-text-button" data-grad-action="mentor-reset">显示全部</button>` : `<span class="graduate-count">${ms.total} 位导师</span>`}
              </header>
              <div class="grad-mentor-cluster-bars">
                ${ms.clusters.map(c => {
                  const maxC = Math.max(...ms.clusters.map(x => x.count), 1)
                  const barW = Math.max(10, (c.count / maxC) * 100)
                  return `<button type="button" class="grad-cluster-bar-row ${this.mentorClusterFilter === c.key ? 'is-active' : ''}"
                    data-grad-action="mentor-cluster" data-cluster="${c.key}">
                    <span class="grad-cluster-bar-name"><i style="background:${c.color}"></i>${escape(c.label)}</span>
                    <span class="grad-cluster-bar-track"><b style="width:${barW}%;background:${c.color}"></b></span>
                    <strong>${c.count}<small>位</small></strong>
                  </button>`
                }).join('')}
              </div>
            </section>
          </div>

          <div class="grad-dest-tables-row">
            <section class="graduate-results ea-card grad-ledger-card grad-fixed-ledger">
              <header class="graduate-section grad-ledger-head">
                <div class="graduate-section-copy">
                  <h2 id="graduate-destinations-title">升学去向院校排行</h2>
                  <p>汇总${escape(study.label)}录取高校与院所，展示深造流向与占比。</p>
                </div>
                <span class="graduate-count" data-dest-count>${study.schoolCount} 所 · ${study.admitted} 人</span>
              </header>
              <div class="grad-inline-filterbar grad-dest-filterbar">
                <div class="grad-mini-pills" role="group" aria-label="深造流向筛选">
                  <button type="button" data-grad-action="dest-type" data-type="all" aria-pressed="${this.destTypeFilter === 'all'}">全部 <em>${study.admitted}</em></button>
                  ${study.typeBreakdown.map(t =>
                    `<button type="button" data-grad-action="dest-type" data-type="${t.key}" aria-pressed="${this.destTypeFilter === t.key}">
                      ${escape(t.label.replace('深造', '').replace('其他', '').replace('高校', '').replace(/（/g, '(').replace(/）/g, ')'))} <em>${t.count}</em>
                    </button>`
                  ).join('')}
                </div>
                <label class="grad-search-box is-compact">
                  ${icon('search', 14)}
                  <input type="search" data-dest-search placeholder="搜索院校或院所…" value="${escape(this.destQuery)}">
                </label>
              </div>
              <div class="graduate-scroll" role="region" aria-labelledby="graduate-destinations-title" data-graduate-table="destinations" data-dest-table-body tabindex="0"></div>
              <div class="grad-pagination-slot" data-dest-pagination></div>
            </section>

            <section class="graduate-results ea-card grad-ledger-card grad-fixed-ledger">
              <header class="graduate-section grad-ledger-head">
                <div class="graduate-section-copy">
                  <h2 id="graduate-mentors-title">研究方向与导师团队</h2>
                  <p>${escape(mentorField)}导师名录，支持按职称与研究方向检索。</p>
                </div>
                <span class="graduate-count" data-mentor-count>${ms.total} 位导师</span>
              </header>
              <div class="grad-inline-filterbar">
                <div class="grad-mini-pills" role="group" aria-label="导师职称筛选">
                  <button type="button" data-grad-action="mentor-title" data-title="all" aria-pressed="${this.mentorTitleFilter === 'all'}">全部 <em>${ms.total}</em></button>
                  ${ms.titleCounts.map(t =>
                    `<button type="button" data-grad-action="mentor-title" data-title="${escape(t.title)}" aria-pressed="${this.mentorTitleFilter === t.title}">${escape(t.title)} <em>${t.count}</em></button>`
                  ).join('')}
                </div>
                <label class="grad-search-box is-compact">
                  ${icon('search', 14)}
                  <input type="search" data-mentor-search placeholder="搜索导师或研究方向…" value="${escape(this.mentorQuery)}">
                </label>
              </div>
              <div class="graduate-scroll" role="region" aria-labelledby="graduate-mentors-title" data-graduate-table="mentors" data-mentor-table-body tabindex="0"></div>
              <div class="grad-pagination-slot" data-mentor-pagination></div>
            </section>
          </div>
        </div>`
    }

    /* ================= 3. 区域分布 (region) ================= */
    renderRegionView() {
      const summary = model.summarize(this.year)
      const selectedCityRow = this.selectedCity ? summary.cities.find(c => c.name === this.selectedCity) : null
      const selectedProvRow = this.selectedProvince ? summary.outsideProvinces.find(p => p.name === this.selectedProvince) : null

      const activeCities = summary.cities.filter(c => c.count > 0)
      const zeroCities = summary.cities.filter(c => c.count === 0)

      const innerPctBar = summary.employmentCount ? Model.pct(summary.innerCount, summary.employmentCount) : 0
      const outPctBar = summary.employmentCount ? Model.pct(summary.outsideCount, summary.employmentCount) : 0

      return `
        <div class="grad-page-stack">

          <div class="grad-kpi-grid" aria-label="就业区域核心指标">
            ${renderKpiCard({
              label: '留蒙就业人数',
              value: summary.innerCount,
              unit: '人',
              badge: '服务自治区',
              sub: `明确就业单位 ${summary.employmentCount} 人`,
              iconName: 'pin',
              tone: 'blue',
            })}
            ${renderKpiCard({
              label: '留蒙就业比例',
              value: summary.innerRate == null ? '—' : summary.innerRate.toFixed(1),
              unit: summary.innerRate == null ? '' : '%',
              badge: `自治区级 ${summary.provinceLevelCount} 人`,
              sub: '省内就业 / 明确就业单位人数',
              iconName: 'chart',
              tone: 'purple',
            })}
            ${renderKpiCard({
              label: '省外就业人数',
              value: summary.outsideCount,
              unit: '人',
              badge: `占 ${Model.fmtPct(summary.outsideRate)}`,
              sub: `分布于全国 ${summary.outsideProvinces.length} 个省（区、市）`,
              iconName: 'destination',
              tone: 'cyan',
            })}
            ${renderKpiCard({
              label: '覆盖区域广度',
              value: `${activeCities.length} / ${summary.outsideProvinces.length}`,
              unit: '盟市·省市',
              badge: `共 ${activeCities.length + summary.outsideProvinces.length} 个区域`,
              sub: `省内覆盖 ${activeCities.length}/12 盟市 · 省外 ${summary.outsideProvinces.length} 省市`,
              iconName: 'brief',
              tone: 'orange',
            })}
          </div>

          <div class="grad-coverage-strip">
            <span>去向记录 <b>${summary.totalRaw}</b> 条</span>
            <span>明确就业单位 <b>${summary.employmentCount}</b> 人</span>
            <span>升学深造 <b>${summary.furtherStudyCount}</b> 人</span>
            <span>灵活就业 <b>${summary.flexibleCount}</b> 人</span>
            <span>军队国防 <b>${summary.militaryCount}</b> 人</span>
          </div>

          <div class="ea-grid map-grid grad-equal-row">
            <section class="ea-card grad-panel-card grad-map-card">
              <header class="ea-card-head">
                <div>
                  <h3>内蒙古 12 盟市就业分布</h3>
                  <p>按分支机构实际工作地优先归属</p>
                </div>
                ${this.selectedCity ? `<button type="button" class="ea-text-button" data-grad-action="clear-city">查看全区</button>` : '<span class="ea-tag">内蒙古自治区</span>'}
              </header>
              <div class="grad-map-stage">
                ${renderInnerMap(summary, this.selectedCity)}
              </div>
            </section>

            <section class="ea-card grad-panel-card grad-city-rank-card">
              <header class="ea-card-head">
                <div>
                  <h3>省内主要就业盟市排行</h3>
                  <p>占省内就业人数的比例 · 少于 10 人隐藏占比</p>
                </div>
                <span class="graduate-count">覆盖 ${activeCities.length} / 12 盟市</span>
              </header>
              <div class="ea-city-list grad-city-list">
                ${activeCities.map((c, i) => `<button type="button" data-grad-action="city" data-city="${escape(c.name)}" class="${this.selectedCity === c.name ? 'selected' : ''}">
                  ${rankBadge(i + 1)}
                  <div>
                    <span>${escape(c.name)}${c.provinceLevelCount > 0 ? `<small class="grad-city-note">含自治区级 ${c.provinceLevelCount}</small>` : ''}</span>
                    <i><b style="width:${Math.max(4, c.share)}%"></b></i>
                  </div>
                  <strong>${c.count}<small>人</small></strong>
                  <em title="${c.rate == null ? '样本不足10人隐藏占比' : ''}">${Model.fmtPct(c.rate)}</em>
                </button>`).join('')}
              </div>
              ${zeroCities.length ? `<p class="grad-footnote">暂无记录盟市：${escape(zeroCities.map(c => c.name).join('、'))}</p>` : ''}
            </section>
          </div>

          <div class="ea-grid two grad-equal-row">
            <section class="ea-card grad-panel-card">
              <header class="ea-card-head">
                <div>
                  <h3>省内外就业结构与近三届趋势</h3>
                  <p>省内与省外就业人数对比及 2024—2026 届留蒙比例变化</p>
                </div>
              </header>
              <div class="grad-split-bar-wrap">
                <div class="grad-split-bar" role="img" aria-label="省内${summary.innerCount}人，省外${summary.outsideCount}人">
                  <span style="width:${innerPctBar}%;background:#3478f6" title="省内 ${summary.innerCount}人"></span>
                  <span style="width:${outPctBar}%;background:#22b8a8" title="省外 ${summary.outsideCount}人"></span>
                </div>
                <div class="grad-split-stats">
                  <div><i style="background:#3478f6"></i><span>省内</span><strong>${summary.innerCount} 人</strong><em>${Model.fmtPct(summary.innerRate)}</em></div>
                  <div><i style="background:#22b8a8"></i><span>省外</span><strong>${summary.outsideCount} 人</strong><em>${Model.fmtPct(summary.outsideRate)}</em></div>
                </div>
              </div>
              ${renderCohortRegionTrend(this.year)}
            </section>

            <section class="ea-card grad-panel-card grad-city-rank-card">
              <header class="ea-card-head">
                <div>
                  <h3>省外主要就业省份</h3>
                  <p>按实际工作地省份统计 · 点击省份可下钻查看对应单位</p>
                </div>
                <span class="graduate-count">${summary.outsideProvinces.length} 个省市</span>
              </header>
              <div class="ea-city-list grad-prov-list">
                ${summary.outsideProvinces.slice(0, 8).map((p, i) => `<button type="button" data-grad-action="province" data-province="${escape(p.name)}" class="${this.selectedProvince === p.name ? 'selected' : ''}">
                  ${rankBadge(i + 1)}
                  <div>
                    <span>${escape(p.name)}${p.cities.length ? `<small class="grad-city-note">${escape(p.cities.slice(0, 3).join(' / '))}</small>` : ''}</span>
                    <i><b style="width:${Math.max(5, p.share)}%;background:#22b8a8"></b></i>
                  </div>
                  <strong>${p.count}<small>人</small></strong>
                  <em title="${p.rate == null ? '样本不足10人隐藏占比' : ''}">${Model.fmtPct(p.rate)}</em>
                </button>`).join('')}
              </div>
              ${selectedProvRow ? `<div class="ea-city-detail grad-drill-bar">
                <div><span>已选省份</span><h4>${escape(selectedProvRow.name)}</h4></div>
                <div><b>${selectedProvRow.count} 人</b><span>省外就业</span></div>
                <div class="grad-drill-actions">
                  <button type="button" class="grad-jump-btn" data-grad-action="jump-employers" data-province="${escape(selectedProvRow.name)}">查看该省单位 ${icon('arrow', 13)}</button>
                  <button type="button" class="ea-text-button" data-grad-action="clear-province">清除</button>
                </div>
              </div>` : ''}
              ${summary.outsideProvinces.length > 8 ? `<p class="grad-footnote">其余 ${summary.outsideProvinces.length - 8} 个省份：${escape(summary.outsideProvinces.slice(8).map(p => `${p.name}(${p.count})`).join('、'))}</p>` : ''}
            </section>
          </div>
        </div>`
    }

    /* ================= 1. 单位分析 (employers，融合原单位排名与单位分析) ================= */
    getFilteredTableData(summary) {
      const query = this.tableQuery.trim().toLowerCase()
      if (this.tableMode === 'raw') {
        const rows = summary.records.filter(r => {
          if (this.rawTypeFilter !== 'all' && r.destinationType !== this.rawTypeFilter) return false
          if (this.selectedCity && r.city !== this.selectedCity) return false
          if (this.selectedProvince && r.province !== this.selectedProvince) return false
          if (query) {
            const hay = `${r.rawName} ${r.normalizedName} ${r.province} ${r.city} ${r.employerCategory} ${r.remark}`.toLowerCase()
            if (!hay.includes(query)) return false
          }
          return true
        })
        return { mode: 'raw', rows }
      }

      const rows = summary.employerGroups.filter(g => {
        if (this.tableScope !== 'all' && g.regionScope !== this.tableScope) return false
        if (this.selectedCity && g.city !== this.selectedCity) return false
        if (this.selectedProvince && g.province !== this.selectedProvince) return false
        if (this.tableCategory !== 'all' && g.category !== this.tableCategory) return false
        if (query) {
          const hay = `${g.name} ${g.province} ${g.city} ${g.category} ${g.remarks.join(' ')}`.toLowerCase()
          if (!hay.includes(query)) return false
        }
        return true
      })
      return { mode: 'grouped', rows }
    }

    renderTableArea() {
      const container = this.querySelector('[data-grad-table-body]')
      const paginationEl = this.querySelector('[data-grad-table-pagination]')
      const countBadge = this.querySelector('[data-grad-table-count]')
      if (!container) return
      const summary = model.summarize(this.year)
      const { mode, rows } = this.getFilteredTableData(summary)

      if (countBadge) {
        if (mode === 'grouped') {
          const totalPeople = rows.reduce((s, r) => s + r.count, 0)
          countBadge.textContent = `${rows.length} 家单位 · ${totalPeople} 人`
        } else {
          countBadge.textContent = rows.length === summary.totalRaw
            ? `共 ${rows.length} 条记录`
            : `筛选 ${rows.length} / ${summary.totalRaw} 条`
        }
      }

      if (!rows.length) {
        container.innerHTML = `<div class="grad-empty">
          <p>当前筛选条件下暂无匹配的单位或去向记录。</p>
          <button type="button" class="ea-text-button" data-grad-action="reset-filters">清空筛选条件</button>
        </div>`
        if (paginationEl) paginationEl.innerHTML = ''
        return
      }

      const paged = paginateRows(rows, this.employerPage, EMPLOYER_PAGE_SIZE)
      this.employerPage = paged.currentPage

      if (mode === 'grouped') {
        container.innerHTML = `<table class="graduate-table grad-unit-table" aria-labelledby="graduate-region-table-title">
          <thead>
            <tr>
              <th scope="col" class="col-rank">排名</th>
              <th scope="col">用人单位名称</th>
              <th scope="col" class="col-scope">区域</th>
              <th scope="col" class="col-loc">盟市 / 省份</th>
              <th scope="col" class="col-cat">单位类型</th>
              <th scope="col" class="col-num">录用人数</th>
              <th scope="col" class="col-cohort">届别</th>
            </tr>
          </thead>
          <tbody>
            ${paged.rows.map((g, idx) => `<tr>
              <th scope="row" class="col-rank">${rankBadge(paged.start + idx + 1)}</th>
              <td>
                <div class="grad-unit-name">${escape(g.name)}</div>
                ${g.remarks.length ? `<div class="grad-unit-remark">${escape(g.remarks.join(' · '))}</div>` : ''}
              </td>
              <td class="col-scope">${scopeBadge(g.regionScope)}</td>
              <td class="col-loc">${escape(g.regionScope === 'inner_mongolia'
                ? `${g.city}${g.cityPrecision === 'province_level' ? '（自治区级）' : ''}`
                : g.regionScope === 'outside'
                  ? (g.city && g.city !== g.province ? `${g.province} · ${g.city}` : g.province)
                  : '属地待确认')}</td>
              <td class="col-cat"><span class="grad-cat-dot" style="background:${categoryPalette[g.category] || '#64748b'}"></span>${escape(g.category)}</td>
              <td class="col-num"><strong>${g.count}</strong> 人</td>
              <td class="col-cohort">${escape(g.cohorts.map(c => `${c.slice(2)}届`).join(' / '))}</td>
            </tr>`).join('')}
          </tbody>
        </table>`
      } else {
        const showCohortCol = this.year === 'all'
        container.innerHTML = `<table class="graduate-table grad-rich-units-table" aria-labelledby="graduate-region-table-title">
          <thead>
            <tr>
              <th scope="col" class="col-rank">序号</th>
              ${showCohortCol ? '<th scope="col" class="col-cohort">届别</th>' : ''}
              <th scope="col">单位／去向名称</th>
              <th scope="col" class="col-type">去向类型</th>
              <th scope="col" class="col-cat">行业／领域</th>
              <th scope="col" class="col-loc">属地归属</th>
            </tr>
          </thead>
          <tbody>
            ${paged.rows.map(r => {
              const inst = r.destinationType === 'further_study' ? Model.classifyInstitutionType(r.cleanedName) : null
              const catColor = categoryPalette[r.employerCategory] || '#64748b'
              let locHtml = '<span class="grad-muted">—</span>'
              if (r.destinationType === 'employment') {
                const locText = r.regionScope === 'inner_mongolia'
                  ? `${r.city}${r.cityPrecision === 'province_level' ? '·自治区级' : ''}`
                  : r.regionScope === 'outside'
                    ? (r.city && r.city !== r.province ? `${r.province}·${r.city}` : r.province)
                    : '待确认'
                locHtml = `${scopeBadge(r.regionScope)} <span class="grad-loc-text">${escape(locText)}</span>`
              } else if (inst) {
                locHtml = instBadge(inst.key)
              }
              return `<tr>
                <th scope="row" class="col-rank">${rankBadge(showCohortCol ? r.displayRank : r.rawIndex)}</th>
                ${showCohortCol ? `<td class="col-cohort"><span class="grad-cohort-tag">${escape(r.cohort)}届</span></td>` : ''}
                <td>
                  <div class="grad-unit-cell">
                    <span class="grad-unit-primary">${escape(r.cleanedName || r.rawName)}</span>
                    ${r.remark ? `<span class="grad-inline-remark">${escape(r.remark)}</span>` : ''}
                    ${r.sameUnitCount > 1 ? `<span class="grad-freq-chip" title="当前统计范围内共出现 ${r.sameUnitCount} 次">同届 ×${r.sameUnitCount}</span>` : ''}
                  </div>
                </td>
                <td class="col-type">${destBadge(r.destinationType)}</td>
                <td class="col-cat"><span class="grad-cat-dot" style="background:${catColor}"></span>${escape(r.employerCategory)}</td>
                <td class="col-loc">${locHtml}</td>
              </tr>`
            }).join('')}
          </tbody>
        </table>`
      }

      if (paginationEl) {
        paginationEl.innerHTML = renderPagination({
          target: 'employers',
          ...paged,
          unitLabel: mode === 'grouped' ? '家' : '条',
          ariaLabel: '用人单位排行与去向台账分页',
        })
      }
    }

    renderEmployersView() {
      const summary = model.summarize(this.year)
      const topCat = summary.categories[0]
      const topEmp = summary.topEmployers[0]
      const maxTopEmp = Math.max(...summary.topEmployers.map(u => u.count), 1)
      const coveredCities = summary.cities.filter(c => c.count > 0).length

      const catRows = summary.categories
        .map(c => {
          const count = this.categoryScope === 'inner_mongolia'
            ? c.innerCount
            : this.categoryScope === 'outside'
              ? c.outsideCount
              : c.count
          return {
            name: c.name,
            count,
            color: categoryPalette[c.name] || '#3478f6',
          }
        })
        .filter(c => c.count > 0)
        .sort((a, b) => b.count - a.count)
      const catTotal = catRows.reduce((s, r) => s + r.count, 0)

      const rawTypeFilters = [
        ['all', '全部', summary.totalRaw],
        ['employment', '就业单位', summary.employmentCount],
        ['further_study', '升学深造', summary.furtherStudyCount],
        ['flexible', '灵活就业', summary.flexibleCount],
        ...(summary.militaryCount ? [['military', '军队国防', summary.militaryCount]] : []),
      ]

      const hasActiveFilters = Boolean(
        this.selectedCity || this.selectedProvince || this.tableQuery.trim()
        || (this.tableMode === 'grouped' && (this.tableScope !== 'all' || this.tableCategory !== 'all'))
        || (this.tableMode === 'raw' && this.rawTypeFilter !== 'all')
      )

      return `
        <div class="grad-page-stack">

          <div class="grad-kpi-grid" aria-label="就业单位分析核心指标">
            ${renderKpiCard({
              label: '明确就业单位',
              value: summary.employmentCount,
              unit: '人',
              badge: `${summary.uniqueEmployers.total} 家单位`,
              sub: `去向台账 ${summary.totalRaw} 条 · 省内 ${summary.uniqueEmployers.inner} 家 · 省外 ${summary.uniqueEmployers.outside} 家`,
              iconName: 'brief',
              tone: 'blue',
              segments: summary.destinationBreakdown,
            })}
            ${renderKpiCard({
              label: '主力吸纳类型',
              value: topCat ? topCat.name.replace('与事业单位', '').replace('企业', '') : '—',
              unit: '',
              badge: topCat ? `${topCat.count} 人` : '',
              sub: topCat ? `省内 ${topCat.innerCount} 人 · 省外 ${topCat.outsideCount} 人` : '暂无数据',
              iconName: 'chart',
              tone: 'purple',
            })}
            ${renderKpiCard({
              label: '榜首吸纳单位',
              value: topEmp ? `${topEmp.count}` : '—',
              unit: topEmp ? '人' : '',
              badge: topEmp ? (topEmp.regionScope === 'inner_mongolia' ? '省内单位' : '省外单位') : '',
              sub: topEmp ? topEmp.name : '暂无数据',
              iconName: 'award',
              tone: 'cyan',
            })}
            ${renderKpiCard({
              label: '留蒙就业承接',
              value: summary.innerCount,
              unit: '人',
              badge: `占比 ${Model.fmtPct(summary.innerRate)}`,
              sub: `覆盖内蒙古 ${coveredCities} / 12 个盟市`,
              iconName: 'pin',
              tone: 'orange',
            })}
          </div>

          <div class="ea-grid two grad-equal-row">
            <section class="ea-card grad-panel-card">
              <header class="ea-card-head grad-structure-head">
                <div>
                  <h3>${this.structureView === 'category' ? '就业单位类型分布' : '台账去向构成'}</h3>
                  <p>${this.structureView === 'category'
                    ? '按行业与单位性质归类 · 点击类型联动下方台账'
                    : '覆盖全部毕业去向记录 · 点击类别联动下方去向明细'}</p>
                </div>
                <div class="grad-structure-controls">
                  <div class="grad-mini-pills" role="group" aria-label="结构分析视角切换">
                    <button type="button" data-grad-action="structure-view" data-view="category" aria-pressed="${this.structureView === 'category'}">行业类型</button>
                    <button type="button" data-grad-action="structure-view" data-view="destination" aria-pressed="${this.structureView === 'destination'}">去向构成</button>
                  </div>
                </div>
              </header>
              ${this.structureView === 'category' ? `
                <div class="grad-sub-controls">
                  <div class="grad-mini-pills" role="group" aria-label="单位类型区域切换">
                    ${[['all', '全部区域'], ['inner_mongolia', '仅省内'], ['outside', '仅省外']].map(([k, label]) =>
                      `<button type="button" data-grad-action="cat-scope" data-scope="${k}" aria-pressed="${this.categoryScope === k}">${label}</button>`
                    ).join('')}
                  </div>
                  ${this.tableCategory !== 'all' ? `<button type="button" class="ea-text-button" data-grad-action="pick-category" data-category="all">清除类型筛选</button>` : ''}
                </div>
                <div class="grad-emp-cat-body">
                  ${renderDonutSvg(catRows, catTotal, '就业人数', 134)}
                  <div class="ea-bars grad-cat-bars">
                    ${catRows.map(r => {
                      const pctVal = catTotal ? Model.pct(r.count, catTotal) : 0
                      const rateStr = r.count >= 10 && catTotal ? `${pctVal.toFixed(1)}%` : '—'
                      const isSelected = this.tableMode === 'grouped' && this.tableCategory === r.name
                      return `<button type="button" class="ea-bar-row grad-cat-bar-btn ${isSelected ? 'is-active' : ''}"
                        data-grad-action="pick-category" data-category="${escape(r.name)}">
                        <div class="ea-bar-caption">
                          <span><i class="grad-cat-dot" style="background:${r.color}"></i>${escape(r.name)}</span>
                          <strong>${r.count} 人 <small>${rateStr}</small></strong>
                        </div>
                        <div class="ea-bar-track"><i style="width:${pctVal}%;background:${r.color}"></i></div>
                      </button>`
                    }).join('')}
                  </div>
                </div>
              ` : `
                <div class="grad-emp-cat-body grad-dest-structure-body">
                  ${renderDonutSvg(summary.destinationBreakdown, summary.totalRaw, '台账记录', 134)}
                  <div class="grad-donut-list">
                    ${summary.destinationBreakdown.map(item => `
                      <button type="button" class="grad-donut-item ${this.tableMode === 'raw' && this.rawTypeFilter === item.key ? 'is-active' : ''}"
                        data-grad-action="pick-destination-type" data-type="${item.key}">
                        <span class="grad-donut-dot" style="background:${item.color}"></span>
                        <span class="grad-donut-name">${escape(item.label)}</span>
                        <strong>${item.count}<small>条</small></strong>
                        <em>${item.share.toFixed(1)}%</em>
                      </button>
                    `).join('')}
                  </div>
                </div>
              `}
            </section>

            <section class="ea-card grad-panel-card">
              <header class="ea-card-head">
                <div>
                  <h3>重点吸纳用人单位 TOP 10</h3>
                  <p>按录用人数排序 · 点击单位可在下方台账快速定位</p>
                </div>
                <span class="graduate-count">前 10 位</span>
              </header>
              <div class="grad-top-units">
                ${summary.topEmployers.map((u, idx) => {
                  const fillW = Math.max(8, (u.count / maxTopEmp) * 100)
                  const isPicked = this.tableQuery && this.tableQuery === u.name
                  return `<button type="button" class="grad-top-unit-row ${isPicked ? 'is-active' : ''}"
                    data-grad-action="pick-employer" data-name="${escape(u.name)}" style="--unit-fill:${fillW}%">
                    ${rankBadge(idx + 1)}
                    <div class="grad-top-unit-info">
                      <strong title="${escape(u.name)}">${escape(u.name)}</strong>
                      <span>${scopeBadge(u.regionScope)} ${escape(u.regionScope === 'inner_mongolia' ? `内蒙古 · ${u.city}` : u.regionScope === 'outside' ? u.province : '属地待确认')}</span>
                    </div>
                    <b class="grad-top-unit-count">${u.count}<small>人</small></b>
                  </button>`
                }).join('')}
              </div>
            </section>
          </div>

          <section class="ea-card grad-table-card">
            <header class="graduate-section grad-table-header">
              <div class="graduate-section-copy">
                <h2 id="graduate-region-table-title">用人单位排行与去向台账</h2>
                <p>${this.tableMode === 'grouped'
                  ? '按用人单位录用规模聚合排行，支持按区域与行业类型联合筛选。'
                  : '展示毕业生去向逐条明细，支持按去向类型与关键词快速检索。'}</p>
              </div>
              <div class="grad-table-header-right">
                <div class="grad-mini-pills" role="group" aria-label="列表视图切换">
                  <button type="button" data-grad-action="table-mode" data-mode="grouped" aria-pressed="${this.tableMode === 'grouped'}">单位聚合排行</button>
                  <button type="button" data-grad-action="table-mode" data-mode="raw" aria-pressed="${this.tableMode === 'raw'}">去向逐条明细</button>
                </div>
                <span class="graduate-count" data-grad-table-count></span>
              </div>
            </header>

            <div class="grad-table-filters">
              ${this.tableMode === 'grouped' ? `
                <div class="grad-mini-pills" role="group" aria-label="区域筛选">
                  ${[['all', '全部'], ['inner_mongolia', '省内'], ['outside', '省外']].map(([k, label]) =>
                    `<button type="button" data-grad-action="table-scope" data-scope="${k}" aria-pressed="${this.tableScope === k}">${label}</button>`
                  ).join('')}
                </div>
              ` : `
                <div class="grad-mini-pills" role="group" aria-label="去向类型筛选">
                  ${rawTypeFilters.map(([k, label, cnt]) =>
                    `<button type="button" data-grad-action="raw-type" data-type="${k}" aria-pressed="${this.rawTypeFilter === k}">
                      ${escape(label)} <em>${cnt}</em>
                    </button>`
                  ).join('')}
                </div>
              `}

              ${this.selectedCity || this.selectedProvince ? `<span class="grad-active-chip">
                ${this.selectedCity ? `盟市：${escape(this.selectedCity)}` : `省份：${escape(this.selectedProvince)}`}
                <button type="button" data-grad-action="clear-drilldown" aria-label="清除区域联动">×</button>
              </span>` : ''}

              ${this.tableMode === 'grouped' ? `
                <select class="grad-select" data-grad-category-select aria-label="单位类型筛选">
                  <option value="all" ${this.tableCategory === 'all' ? 'selected' : ''}>全部单位类型</option>
                  ${summary.categories.map(c => `<option value="${escape(c.name)}" ${this.tableCategory === c.name ? 'selected' : ''}>${escape(c.name)}</option>`).join('')}
                </select>
              ` : ''}

              <label class="grad-search-box">
                ${icon('search', 14)}
                <input type="search" data-grad-search placeholder="${this.tableMode === 'grouped' ? '搜索单位、盟市或省份…' : '搜索单位、院校、城市或行业…'}" value="${escape(this.tableQuery)}">
              </label>

              ${hasActiveFilters ? `<button type="button" class="ea-text-button" data-grad-action="reset-filters">重置</button>` : ''}
            </div>

            <div class="grad-table-scroll" data-grad-table-body tabindex="0"></div>
            <div class="grad-pagination-slot" data-grad-table-pagination></div>
          </section>
        </div>`
    }

    render() {
      const prevBody = this.querySelector('[data-grad-scroll-root]')
      const prevTabChanged = this._lastRenderedTab && this._lastRenderedTab !== this.tab
      const prevScrollTop = (!prevTabChanged && prevBody) ? prevBody.scrollTop : 0
      this._lastRenderedTab = this.tab

      this.dataset.activeTab = this.tab
      const summary = model.summarize(this.year)
      const study = model.summarizeStudy(this.year)

      this.innerHTML = `
        <div class="graduate-toolbar ea-filterbar" ${this.showMethodology ? 'inert' : ''}>
          <div class="grad-toolbar-left">
            <span class="grad-toolbar-label">毕业届别</span>
            <label class="graduate-year grad-mobile-year-select" aria-label="毕业届别">
              <select data-grad-year-select>
                ${[...years].reverse().map(year => `<option value="${year}" ${this.year === year ? 'selected' : ''}>${year}届</option>`).join('')}
                <option value="all" ${this.year === 'all' ? 'selected' : ''}>全部（24-26届）</option>
              </select>
            </label>
            <div class="grad-cohort-pills" role="group" aria-label="毕业届别切换">
              ${[...years].reverse().map(year =>
                `<button type="button" data-grad-action="year" data-year="${year}" aria-pressed="${this.year === year}">${year}届</button>`
              ).join('')}
              <button type="button" data-grad-action="year" data-year="all" aria-pressed="${this.year === 'all'}">三届汇总</button>
            </div>
          </div>
        </div>

        <div class="grad-tab-body is-scrollable" data-grad-scroll-root ${this.showMethodology ? 'inert' : ''}>
          ${this.tab === 'destinations'
            ? this.renderDestinationsView()
            : this.tab === 'region'
              ? this.renderRegionView()
              : this.renderEmployersView()}
        </div>

        <div class="grad-direction-tooltip" data-grad-tooltip role="tooltip" hidden></div>
        <div class="ea-toast" data-grad-toast role="status" aria-live="polite" ${this.toastMessage ? '' : 'hidden'}>${escape(this.toastMessage)}</div>
        ${renderMethodDrawer(this.showMethodology, summary, study)}`

      if (this.tab === 'destinations') {
        this.renderDestinationsTableBody()
        this.renderMentorsTableBody()
      } else if (this.tab === 'employers') {
        this.renderTableArea()
      }

      const nextBody = this.querySelector('[data-grad-scroll-root]')
      if (nextBody) {
        nextBody.scrollTop = prevScrollTop
      }
    }
  }

  customElements.define('graduate-analysis', GraduateAnalysis)
})()
