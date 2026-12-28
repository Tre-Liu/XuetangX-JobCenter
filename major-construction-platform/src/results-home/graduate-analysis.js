/* Shared external-facing graduate analysis showcase for results portal (launch & explore layouts).
 * Sources strictly from GraduateAnalysisData & GraduateAnalysisModel without fabricating missing fields. */
;(function (root) {
  if (root.ResultsGraduateAnalysis) return

  const NOTABLE_UNIVERSITIES = [
    '清华大学',
    '浙江大学',
    '中国科学技术大学',
    '同济大学',
    '中山大学',
    '北京航空航天大学',
    '北京理工大学',
    '天津大学',
    '东南大学',
    '华南理工大学',
    '中南大学',
    '厦门大学',
    '西北工业大学',
    '四川大学',
    '山东大学',
    '电子科技大学',
    '大连理工大学',
    '吉林大学',
    '东北大学',
    '湖南大学',
    '中国科学院大学',
    '香港大学',
    '香港理工大学',
    '香港城市大学',
    '南方科技大学',
    'University of Auckland',
  ]

  const TIER_INDEX = new Map(NOTABLE_UNIVERSITIES.map((name, idx) => [name, idx]))
  const CORE_HUB_CITIES = ['呼和浩特', '鄂尔多斯', '包头']
  const COHORT_OPTIONS = [
    ['all', '近三届汇总'],
    ['2026', '2026届'],
    ['2025', '2025届'],
    ['2024', '2024届'],
  ]

  const esc = (value = '') => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char])

  const fmtPct = (value, digits = 1) => (value == null || !Number.isFinite(value) ? '—' : `${value.toFixed(digits)}%`)

  function createViewModel(data, yearKey = 'all') {
    const safeYear = ['all', '2024', '2025', '2026'].includes(String(yearKey)) ? String(yearKey) : 'all'
    const Model = root.GraduateAnalysisModel
    if (!Model || !data) {
      return {
        yearKey: safeYear,
        summary: {
          totalRaw: 0, employmentCount: 0, furtherStudyCount: 0, flexibleCount: 0, militaryCount: 0,
          innerCount: 0, outsideCount: 0, unknownCount: 0, determinedCount: 0, provinceLevelCount: 0,
          innerRate: null, outsideRate: null,
          uniqueEmployers: { total: 0, inner: 0, outside: 0, unknown: 0 },
          cities: [], outsideProvinces: [], categories: [], employerGroups: [], topEmployers: [], destinationBreakdown: [],
        },
        study: {
          yearKey: safeYear, label: '近三届汇总', admitted: 0, schoolCount: 0, graduates: null,
          studyRate: null, rateBasis: '', deltaAdmitted: null, homeCount: 0, homeShare: 0,
          outsideStudyCount: 0, destinations: [], typeBreakdown: [], studyTrend: [],
        },
        mentors: { field: '', total: 0, titleCounts: [], clusters: [], list: [] },
        trend: [],
        studyTrend: [],
        coveredCities: 0,
        threeYearStudyGrowthPct: null,
        retentionDeltaPp: null,
        hubSummary: { cities: CORE_HUB_CITIES, count: 0, share: 0 },
        notableUniversities: [],
        topStudyDestinations: () => [],
        featuredEmployers: () => [],
      }
    }

    const model = Model.createModel(data)
    const summary = model.summarize(safeYear)
    const study = model.summarizeStudy(safeYear)
    const mentors = model.mentorSummary
    const trend = model.trend
    const studyTrend = model.studyTrend
    const coveredCities = summary.cities.filter(c => c.count > 0).length

    const firstStudy = studyTrend[0]
    const lastStudy = studyTrend[studyTrend.length - 1]
    const threeYearStudyGrowthPct = (studyTrend.length >= 2 && firstStudy?.admitted > 0 && lastStudy?.admitted >= 0)
      ? ((lastStudy.admitted - firstStudy.admitted) / firstStudy.admitted) * 100
      : null

    const validRetentionTrend = trend.filter(t => t.innerRate != null)
    const retentionDeltaPp = validRetentionTrend.length >= 2
      ? validRetentionTrend[validRetentionTrend.length - 1].innerRate - validRetentionTrend[0].innerRate
      : null

    const hubCount = summary.cities
      .filter(c => CORE_HUB_CITIES.includes(c.name))
      .reduce((acc, c) => acc + c.count, 0)
    const hubShare = summary.innerCount > 0 ? (hubCount / summary.innerCount) * 100 : 0

    const notableUniversities = study.destinations
      .filter(d => TIER_INDEX.has(d.name))
      .sort((a, b) => (TIER_INDEX.get(a.name) ?? 999) - (TIER_INDEX.get(b.name) ?? 999) || b.count - a.count)
      .slice(0, 10)
      .map(d => ({ name: d.name, count: d.count, type: d.type, typeLabel: d.typeLabel }))

    const topStudyDestinations = (limit = 8) => study.destinations.slice(0, limit)

    const featuredEmployers = (category = 'all', limit = 8) => {
      const pool = category === 'all'
        ? summary.employerGroups
        : summary.employerGroups.filter(g => g.category === category)
      return pool.slice(0, limit).map((g, idx) => ({
        rank: idx + 1,
        name: g.name,
        count: g.count,
        category: g.category,
        regionScope: g.regionScope,
        province: g.province,
        city: g.city,
        cityPrecision: g.cityPrecision,
        cohorts: g.cohorts,
      }))
    }

    return {
      yearKey: safeYear,
      summary,
      study,
      mentors,
      trend,
      studyTrend,
      coveredCities,
      threeYearStudyGrowthPct,
      retentionDeltaPp,
      hubSummary: { cities: CORE_HUB_CITIES, count: hubCount, share: hubShare },
      notableUniversities,
      topStudyDestinations,
      featuredEmployers,
    }
  }

  root.ResultsGraduateAnalysis = { createViewModel, NOTABLE_UNIVERSITIES }

  if (!root.customElements || root.customElements.get('results-graduate-analysis')) return

  const SHORT_LABEL_MAP = new Map([
    ['呼和浩特', '呼市'],
    ['乌兰察布', '乌兰察布'],
    ['锡林郭勒盟', '锡盟'],
    ['呼伦贝尔', '呼伦贝尔'],
    ['巴彦淖尔', '巴彦淖尔'],
    ['鄂尔多斯', '鄂尔多斯'],
    ['阿拉善盟', '阿拉善'],
    ['兴安盟', '兴安盟'],
    ['包头', '包头'],
    ['乌海', '乌海'],
    ['赤峰', '赤峰'],
    ['通辽', '通辽'],
  ])

  const LABEL_OFFSETS = new Map([
    ['呼和浩特', [0, 4]],
    ['包头', [-4, -2]],
    ['乌兰察布', [0, 0]],
    ['乌海', [0, 2]],
    ['鄂尔多斯', [0, 2]],
  ])

  const CATEGORY_SHORT = {
    '党政机关与事业单位': '党政与事业',
    '科技与软件企业': '科技与软件',
    '通信与能源电力': '通信与能源',
    '金融与保险': '金融与保险',
    '制造与其他企业': '制造与其他',
  }

  const INST_TYPE_CLASS = {
    home: 'is-home',
    domestic: 'is-domestic',
    institute: 'is-institute',
    overseas: 'is-overseas',
  }

  const DEST_SEGMENT_COLORS_DARK = {
    employment: '#4e8dff',
    further_study: '#8c6ff7',
    flexible: '#f5b041',
    military: '#2ec4b6',
  }

  const DEST_SEGMENT_COLORS_LIGHT = {
    employment: '#5f86ff',
    further_study: '#7b5cf5',
    flexible: '#c46ef0',
    military: '#b3a6ff',
  }

  const INST_COLORS_DARK = {
    home: '#4cc9f0',
    domestic: '#8c6ff7',
    institute: '#2ec4b6',
    overseas: '#f5b041',
  }

  const INST_COLORS_LIGHT = {
    home: '#5f86ff',
    domestic: '#7b5cf5',
    institute: '#b3a6ff',
    overseas: '#c46ef0',
  }

  const shortCohorts = cohorts => (cohorts || []).map(y => String(y).slice(2)).join('·') + '届'

  const rankClass = rank => (rank === 1 ? 'is-gold' : rank === 2 ? 'is-silver' : rank === 3 ? 'is-bronze' : '')

  class ResultsGraduateAnalysisEl extends HTMLElement {
    connectedCallback() {
      if (this.ready) return
      this.ready = true
      this.editing = new URL(root.location.href).searchParams.get('edit') === '1'
      this.year = 'all'
      this.selectedCity = ''
      this.regionMode = 'inner'
      this.employerCategory = 'all'
      this.selectedCluster = ''

      this.innerHTML = `
        <div class="rga-atmosphere" aria-hidden="true">
          <canvas class="rga-motion-ray" data-motion="ray"></canvas>
          <canvas class="rga-motion-star" data-motion="star"></canvas>
        </div>
        <div class="rga-scroll" tabindex="0" aria-label="毕业分析看板内容"></div>
      `

      this.onClick = event => this.handleClick(event)
      this.onKeydown = event => this.handleKeydown(event)
      this.addEventListener('click', this.onClick)
      this.addEventListener('keydown', this.onKeydown)

      this.shell = this.closest('.results-portal-shell')
      if (this.shell) {
        this.themeObserver = new MutationObserver(() => this.render())
        this.themeObserver.observe(this.shell, { attributes: true, attributeFilter: ['data-theme'] })
      }

      this.render()
      this.stopMotion = root.ResultsHomeMotion?.mount(
        this.querySelector('.rga-atmosphere'),
        this.getAttribute('asset-base') || './results-assets/',
        0
      )
    }

    disconnectedCallback() {
      this.stopMotion?.()
      this.stopMotion = null
      this.themeObserver?.disconnect()
      this.themeObserver = null
      this.removeEventListener('click', this.onClick)
      this.removeEventListener('keydown', this.onKeydown)
      this.ready = false
    }

    get isLight() {
      return this.shell?.dataset.theme === 'light'
    }

    editableTitle(key, fallback, label, multiline = false) {
      const editor = root.ResultsPageEditor
      const text = editor?.getText ? editor.getText(key, fallback) : fallback
      const attrs = editor?.editableAttrs
        ? editor.editableAttrs(key, fallback, { label, multiline, editing: this.editing })
        : ''
      return { text, attrs }
    }

    handleClick(event) {
      const yearBtn = event.target.closest('[data-rga-year]')
      if (yearBtn) {
        const nextYear = yearBtn.dataset.rgaYear || 'all'
        if (nextYear !== this.year) {
          this.year = nextYear
          this.selectedCity = ''
          this.render()
        }
        return
      }

      const barBtn = event.target.closest('[data-rga-study-year]')
      if (barBtn) {
        const clicked = barBtn.dataset.rgaStudyYear
        this.year = this.year === clicked ? 'all' : clicked
        this.selectedCity = ''
        this.render()
        return
      }

      const cityBtn = event.target.closest('[data-rga-city]')
      if (cityBtn) {
        const city = cityBtn.dataset.rgaCity || ''
        this.selectedCity = this.selectedCity === city ? '' : city
        this.regionMode = 'inner'
        this.render()
        return
      }

      if (event.target.closest('[data-rga-city-reset]')) {
        this.selectedCity = ''
        this.render()
        return
      }

      const regionModeBtn = event.target.closest('[data-rga-region-mode]')
      if (regionModeBtn) {
        const nextMode = regionModeBtn.dataset.rgaRegionMode
        if (nextMode && nextMode !== this.regionMode) {
          this.regionMode = nextMode
          this.render()
        }
        return
      }

      const catBtn = event.target.closest('[data-rga-category]')
      if (catBtn) {
        const nextCat = catBtn.dataset.rgaCategory || 'all'
        if (nextCat !== this.employerCategory) {
          this.employerCategory = nextCat
          this.render()
        }
        return
      }

      const clusterBtn = event.target.closest('[data-rga-cluster]')
      if (clusterBtn) {
        const nextCluster = clusterBtn.dataset.rgaCluster || ''
        if (nextCluster && nextCluster !== this.selectedCluster) {
          this.selectedCluster = nextCluster
          this.render()
        }
      }
    }

    handleKeydown(event) {
      if (event.key !== 'Enter' && event.key !== ' ') return
      const cityEl = event.target.closest('[data-rga-city]')
      if (cityEl) {
        event.preventDefault()
        const city = cityEl.dataset.rgaCity || ''
        this.selectedCity = this.selectedCity === city ? '' : city
        this.regionMode = 'inner'
        this.render()
      }
    }

    mapFill(count, maxCount, active) {
      if (this.isLight) {
        if (active) return '#6b50f4'
        if (!count) return 'rgba(214, 210, 240, 0.5)'
        const ratio = maxCount > 0 ? count / maxCount : 0
        if (ratio >= 0.65) return '#6f6cf6'
        if (ratio >= 0.3) return '#8f95ff'
        if (ratio >= 0.14) return '#b3b8ff'
        return '#d6d8ff'
      }
      if (active) return '#4cc9f0'
      if (!count) return 'rgba(130, 148, 200, 0.1)'
      const ratio = maxCount > 0 ? count / maxCount : 0
      if (ratio >= 0.65) return 'rgba(78, 141, 255, 0.88)'
      if (ratio >= 0.3) return 'rgba(115, 110, 240, 0.68)'
      if (ratio >= 0.14) return 'rgba(78, 141, 255, 0.44)'
      return 'rgba(92, 112, 178, 0.28)'
    }

    renderStudyTrendSvg(studyTrend, activeYear) {
      if (!studyTrend.length) return '<p class="rga-empty">暂无升研趋势数据</p>'
      const w = 460
      const h = 212
      const padTop = 44
      const padBottom = 30
      const chartH = h - padTop - padBottom
      const maxVal = Math.max(...studyTrend.map(t => t.admitted), 1)
      const scaleMax = Math.ceil((maxVal * 1.18) / 10) * 10
      const colW = 36
      const centers = studyTrend.map((_, i) => 92 + i * 138)
      const homeFill = this.isLight ? '#5f86ff' : '#4cc9f0'
      const otherFill = this.isLight ? '#7b5cf5' : '#8c6ff7'
      const lineStroke = this.isLight ? '#9a86ff' : '#9cc8ff'
      const textMain = this.isLight ? '#2d3a58' : '#edf0ff'
      const textMuted = this.isLight ? '#56688f' : '#9aa6c6'
      const gridColor = this.isLight ? 'rgba(115,134,188,0.18)' : 'rgba(155,174,242,0.14)'

      const points = studyTrend.map((item, i) => {
        const y = padTop + chartH - (item.admitted / scaleMax) * chartH
        return `${centers[i]},${y.toFixed(1)}`
      }).join(' ')

      const bars = studyTrend.map((item, i) => {
        const cx = centers[i]
        const x = cx - colW / 2
        const totalH = (item.admitted / scaleMax) * chartH
        const homeH = item.admitted > 0 ? (item.homeCount / item.admitted) * totalH : 0
        const otherH = Math.max(0, totalH - homeH)
        const baseY = padTop + chartH
        const homeY = baseY - homeH
        const otherY = homeY - otherH
        const isSelected = activeYear === item.year
        const isDimmed = activeYear !== 'all' && !isSelected
        const rateText = item.studyRate != null ? `深造率 ${item.studyRate.toFixed(1)}%` : '基数待核验'
        return `
          <g class="rga-study-bar ${isSelected ? 'is-selected' : ''} ${isDimmed ? 'is-dimmed' : ''}"
             data-rga-study-year="${esc(item.year)}" role="button" tabindex="0"
             aria-label="${esc(item.year)}届升研录取 ${item.admitted} 人，本校 ${item.homeCount} 人，外校及院所 ${item.otherCount} 人，${rateText}">
            <rect x="${x - 8}" y="${padTop - 8}" width="${colW + 16}" height="${chartH + 14}" rx="12" fill="transparent" class="rga-bar-hit"/>
            <rect x="${x}" y="${homeY.toFixed(1)}" width="${colW}" height="${homeH.toFixed(1)}" rx="0" fill="${homeFill}"/>
            <rect x="${x}" y="${otherY.toFixed(1)}" width="${colW}" height="${otherH.toFixed(1)}" rx="6" fill="${otherFill}"/>
            <rect x="${x}" y="${(otherY + Math.min(6, otherH)).toFixed(1)}" width="${colW}" height="${Math.max(0, otherH - Math.min(6, otherH)).toFixed(1)}" fill="${otherFill}"/>
            <text x="${cx}" y="${Math.max(16, otherY - 12).toFixed(1)}" text-anchor="middle" fill="${textMain}" font-size="16" font-weight="700">${item.admitted}<tspan font-size="11" font-weight="500" dx="2">人</tspan></text>
            <text x="${cx}" y="${baseY + 20}" text-anchor="middle" fill="${isSelected ? (this.isLight ? '#6b50f4' : '#78d7ff') : textMain}" font-size="13" font-weight="${isSelected ? '700' : '600'}">${esc(item.year)}届</text>
            <title>${esc(item.year)}届：共录取 ${item.admitted} 人（本校 ${item.homeCount} 人 · 外校及院所 ${item.otherCount} 人）</title>
          </g>`
      }).join('')

      return `
        <div class="rga-trend-wrap">
          <div class="rga-trend-legend">
            <span><i style="background:${homeFill}"></i>本校深造</span>
            <span><i style="background:${otherFill}"></i>外校及科研院所</span>
            <span class="rga-trend-tip">点击柱体切换届别</span>
          </div>
          <svg class="rga-trend-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="2024至2026届升研录取人数与结构趋势">
            <line x1="28" y1="${padTop + chartH}" x2="${w - 28}" y2="${padTop + chartH}" stroke="${gridColor}" stroke-width="1"/>
            <line x1="28" y1="${padTop + chartH * 0.5}" x2="${w - 28}" y2="${padTop + chartH * 0.5}" stroke="${gridColor}" stroke-width="1" stroke-dasharray="4 4"/>
            <polyline points="${points}" fill="none" stroke="${lineStroke}" stroke-width="2" stroke-opacity="0.7" stroke-linecap="round" stroke-linejoin="round"/>
            ${bars}
            ${studyTrend.map((item, i) => {
              const y = padTop + chartH - (item.admitted / scaleMax) * chartH
              return `<circle cx="${centers[i]}" cy="${y.toFixed(1)}" r="4" fill="${this.isLight ? '#ffffff' : '#0b1428'}" stroke="${lineStroke}" stroke-width="2"/>`
            }).join('')}
          </svg>
        </div>`
    }

    renderDonutSvg(items, total) {
      const palette = this.isLight ? DEST_SEGMENT_COLORS_LIGHT : DEST_SEGMENT_COLORS_DARK
      const trackColor = this.isLight ? 'rgba(115,134,188,0.16)' : 'rgba(155,174,242,0.12)'
      let offset = 0
      const r = 54
      const arcs = items.map(item => {
        const len = total > 0 ? (item.count / total) * 100 : 0
        const color = palette[item.key] || item.color
        const seg = `<circle cx="70" cy="70" r="${r}" pathLength="100" fill="none" stroke="${color}" stroke-width="17" stroke-dasharray="${len.toFixed(2)} ${Math.max(0, 100 - len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 70 70)"/>`
        offset += len
        return seg
      }).join('')

      return `
        <div class="rga-donut">
          <svg viewBox="0 0 140 140" role="img" aria-label="岗位台账去向构成，共 ${total} 条">
            <circle cx="70" cy="70" r="${r}" fill="none" stroke="${trackColor}" stroke-width="17"/>
            ${arcs}
          </svg>
          <div class="rga-donut-center">
            <strong>${total}</strong>
            <span>岗位台账</span>
          </div>
        </div>`
    }

    renderInnerMap(summary) {
      const geo = root.staticRegionCityGeoData?.['内蒙古']
      const maxCount = Math.max(...summary.cities.map(c => c.count), 1)
      if (!geo || !Array.isArray(geo.features)) {
        return `<div class="rga-map-fallback">
          ${summary.cities.map(c => `
            <button type="button" class="rga-map-tile ${this.selectedCity === c.name ? 'is-active' : ''}" data-rga-city="${esc(c.name)}">
              <span>${esc(c.name)}</span>
              <strong>${c.count}<small>人</small></strong>
            </button>`).join('')}
        </div>`
      }

      const cityLookup = name => summary.cities.find(c => name.replace(/市$/, '') === c.name)
      const stroke = this.isLight ? '#ffffff' : 'rgba(10, 17, 36, 0.85)'
      const lowScaleColor = this.isLight ? '#d6d8ff' : 'rgba(92,112,178,0.28)'
      const highScaleColor = this.isLight ? '#6f6cf6' : 'rgba(78,141,255,0.88)'

      const featuresMeta = geo.features.map(g => {
        const shortName = g.name.replace(/市$/, '')
        const row = cityLookup(g.name)
        const count = row?.count || 0
        const active = this.selectedCity === shortName
        const fill = this.mapFill(count, maxCount, active)
        const [dx, dy] = LABEL_OFFSETS.get(shortName) || [0, 0]
        const displayLabel = SHORT_LABEL_MAP.get(shortName) || shortName
        const isBright = active || (maxCount > 0 && count / maxCount >= 0.45)
        const labelFill = this.isLight
          ? (isBright ? '#ffffff' : '#2d3a58')
          : (active ? '#071226' : '#eef2ff')
        return { g, shortName, row, count, active, fill, dx, dy, displayLabel, labelFill }
      })

      return `
        <div class="rga-map-wrap">
          <svg class="rga-map-svg" viewBox="${esc(geo.viewBox)}" role="img" aria-label="内蒙古12盟市就业分布热力版图，点击盟市查看详情">
            <g class="rga-map-paths">
              ${featuresMeta.map(({ g, shortName, row, count, active, fill }) => `
                <g class="rga-map-city ${active ? 'is-active' : ''}" role="button" tabindex="0"
                   data-rga-city="${esc(shortName)}"
                   aria-label="${esc(g.name)}，就业 ${count} 人">
                  <path d="${esc(g.d)}" fill="${fill}" stroke="${stroke}" stroke-width="${active ? '2.4' : '1.4'}"/>
                  <title>${esc(g.name)}：${count} 人${count > 0 ? `（占省内 ${fmtPct(row?.share)}）` : ''}</title>
                </g>`).join('')}
            </g>
            <g class="rga-map-labels" aria-hidden="true">
              ${featuresMeta.map(({ g, dx, dy, displayLabel, labelFill, active }) => `
                <text x="${(g.x + dx).toFixed(1)}" y="${(g.y + dy).toFixed(1)}" text-anchor="middle" fill="${labelFill}" class="rga-map-label ${active ? 'is-active' : ''}">${esc(displayLabel)}</text>`).join('')}
            </g>
          </svg>
          <div class="rga-map-scale">
            <span>人数热度</span>
            <i style="background:linear-gradient(90deg, ${lowScaleColor}, ${highScaleColor})"></i>
            <span>0</span>
            <span>${maxCount} 人</span>
          </div>
        </div>`
    }

    render() {
      const scrollEl = this.querySelector('.rga-scroll')
      const prevScrollTop = scrollEl ? scrollEl.scrollTop : 0

      const vm = createViewModel(root.GraduateAnalysisData, this.year)
      const { summary, study, mentors, trend, studyTrend, coveredCities, threeYearStudyGrowthPct, retentionDeltaPp, hubSummary, notableUniversities } = vm

      if (this.selectedCluster && !mentors.clusters.some(c => c.key === this.selectedCluster)) {
        this.selectedCluster = ''
      }
      const activeCluster = mentors.clusters.find(c => c.key === this.selectedCluster) || mentors.clusters[0] || null
      if (activeCluster && !this.selectedCluster) this.selectedCluster = activeCluster.key

      const activeCategoryExists = this.employerCategory === 'all' || summary.categories.some(c => c.name === this.employerCategory)
      const activeCategory = activeCategoryExists ? this.employerCategory : 'all'
      const featured = vm.featuredEmployers(activeCategory, 8)
      const maxFeatured = Math.max(...featured.map(e => e.count), 1)
      const topStudy = vm.topStudyDestinations(8)
      const maxStudyDest = Math.max(...topStudy.map(d => d.count), 1)

      const instColors = this.isLight ? INST_COLORS_LIGHT : INST_COLORS_DARK
      const destColors = this.isLight ? DEST_SEGMENT_COLORS_LIGHT : DEST_SEGMENT_COLORS_DARK

      const defaultHeroTitle = '毕业生升学与就业质量概览'
      const heroTitle = this.editableTitle('graduate:title', defaultHeroTitle, '编辑毕业分析标题')
      const defaultHeroDesc = this.year === 'all'
        ? `近三届累计升研录取 ${study.admitted} 人（较2024届增长 ${threeYearStudyGrowthPct != null ? threeYearStudyGrowthPct.toFixed(1) + '%' : '—'}），覆盖 ${study.schoolCount} 所高校与科研院所；明确就业单位 ${summary.employmentCount} 人覆盖 ${summary.uniqueEmployers.total} 家用人单位，留蒙就业占比 ${fmtPct(summary.innerRate)}，服务内蒙古 ${coveredCities}/12 个盟市。`
        : `${study.label}升研录取 ${study.admitted} 人，覆盖 ${study.schoolCount} 所高校与院所${study.studyRate != null ? `（深造率 ${study.studyRate.toFixed(1)}%）` : '（毕业总人数待核验补齐）'}；明确就业单位 ${summary.employmentCount} 人，留蒙占比 ${fmtPct(summary.innerRate)}，覆盖 ${coveredCities}/12 个盟市。`
      const heroDesc = this.editableTitle('graduate:desc', defaultHeroDesc, '编辑毕业分析概览', true)

      const secStudy = this.editableTitle('graduate:sec-study', '升学深造跃升与名校流向', '编辑升学板块标题')
      const secStructure = this.editableTitle('graduate:sec-structure', '毕业去向结构与行业承载', '编辑结构板块标题')
      const secRegion = this.editableTitle('graduate:sec-region', '内蒙古 12 盟市服务热力版图', '编辑区域板块标题')
      const secEmployers = this.editableTitle('graduate:sec-employers', '重点吸纳用人单位榜单', '编辑单位板块标题')
      const secMentors = this.editableTitle('graduate:sec-mentors', '深造科研与导师方向支撑', '编辑导师板块标题')

      const innerBarPct = summary.employmentCount > 0 ? (summary.innerCount / summary.employmentCount) * 100 : 0
      const outBarPct = summary.employmentCount > 0 ? (summary.outsideCount / summary.employmentCount) * 100 : 0

      const selectedCityRow = this.selectedCity ? summary.cities.find(c => c.name === this.selectedCity) : null
      const rankList = this.regionMode === 'inner'
        ? summary.cities.filter(c => c.count > 0).slice(0, 6)
        : summary.outsideProvinces.slice(0, 6)
      const maxRankCount = Math.max(...rankList.map(r => r.count), 1)

      const clusterMentors = activeCluster
        ? mentors.list.filter(m => m.clusterKeys.includes(activeCluster.key))
        : []
      const visibleClusterMentors = clusterMentors.slice(0, 10)
      const hiddenMentorCount = Math.max(0, clusterMentors.length - visibleClusterMentors.length)
      const maxClusterCount = Math.max(...mentors.clusters.map(c => c.count), 1)

      const catMax = Math.max(...summary.categories.map(c => c.count), 1)
      const topInnerCat = [...summary.categories].sort((a, b) => b.innerCount - a.innerCount || b.count - a.count)[0] || null
      const topOutsideCat = [...summary.categories].sort((a, b) => b.outsideCount - a.outsideCount || b.count - a.count)[0] || null
      const energyAnchorCat = summary.categories.find(c => c.name === '通信与能源电力')
        || [...summary.categories].sort((a, b) => (b.count ? b.innerCount / b.count : 0) - (a.count ? a.innerCount / a.count : 0))[0]
        || null
      const insightCards = [
        {
          label: '留蒙承接主力',
          value: topInnerCat ? (CATEGORY_SHORT[topInnerCat.name] || topInnerCat.name) : '—',
          sub: topInnerCat ? `省内 ${topInnerCat.innerCount} 人 · 占该类 ${fmtPct(topInnerCat.count ? (topInnerCat.innerCount / topInnerCat.count) * 100 : 0)}` : '暂无数据',
          tone: 'is-cyan',
        },
        {
          label: '省外输送主力',
          value: topOutsideCat ? (CATEGORY_SHORT[topOutsideCat.name] || topOutsideCat.name) : '—',
          sub: topOutsideCat ? `省外 ${topOutsideCat.outsideCount} 人 · 占该类 ${fmtPct(topOutsideCat.count ? (topOutsideCat.outsideCount / topOutsideCat.count) * 100 : 0)}` : '暂无数据',
          tone: 'is-violet',
        },
        {
          label: '通信能源锚点',
          value: energyAnchorCat ? `留蒙 ${fmtPct(energyAnchorCat.count ? (energyAnchorCat.innerCount / energyAnchorCat.count) * 100 : 0)}` : '—',
          sub: energyAnchorCat ? `省内 ${energyAnchorCat.innerCount} / 共 ${energyAnchorCat.count} 人` : '暂无数据',
          tone: 'is-blue',
        },
        {
          label: '单位分布广度',
          value: `共 ${summary.uniqueEmployers.total} 家`,
          sub: `省内 ${summary.uniqueEmployers.inner} 家 · 省外 ${summary.uniqueEmployers.outside} 家`,
          tone: 'is-teal',
        },
      ]

      scrollEl.innerHTML = `
        <section class="rga-hero" aria-label="毕业发展质量全景">
          <div class="rga-hero-inner">
            <div class="rga-hero-copy">
              <div class="rga-eyebrow-row">
                <div class="rga-segment" role="group" aria-label="届别切换">
                  ${COHORT_OPTIONS.map(([key, label]) => `
                    <button type="button" data-rga-year="${key}" aria-pressed="${this.year === key}">${label}</button>
                  `).join('')}
                </div>
              </div>
              <h2 ${heroTitle.attrs}>${esc(heroTitle.text)}</h2>
              <p class="rga-hero-lead" ${heroDesc.attrs}>${esc(heroDesc.text)}</p>
            </div>
            <div class="rga-hero-metrics" aria-label="核心成效指标">
              <article class="rga-metric" style="--metric-color:var(--rga-violet)">
                <div class="rga-metric-top">
                  <span>升研录取人数</span>
                </div>
                <strong>${study.admitted}<small>人</small></strong>
                <p>覆盖 ${study.schoolCount} 所高校与院所</p>
              </article>
              <article class="rga-metric" style="--metric-color:var(--rga-cyan)">
                <div class="rga-metric-top">
                  <span>留蒙服务占比</span>
                </div>
                <strong>${summary.innerRate != null ? summary.innerRate.toFixed(1) : '—'}<small>${summary.innerRate != null ? '%' : ''}</small></strong>
                <p>省内就业 ${summary.innerCount} 人 · 覆盖 ${coveredCities}/12 盟市</p>
              </article>
              <article class="rga-metric" style="--metric-color:var(--rga-blue)">
                <div class="rga-metric-top">
                  <span>吸纳用人单位</span>
                </div>
                <strong>${summary.uniqueEmployers.total}<small>家</small></strong>
                <p>省内 ${summary.uniqueEmployers.inner} 家 · 省外 ${summary.uniqueEmployers.outside} 家</p>
              </article>
              <article class="rga-metric" style="--metric-color:var(--rga-amber)">
                <div class="rga-metric-top">
                  <span>重点方向导师</span>
                </div>
                <strong>${mentors.total}<small>位</small></strong>
                <p>${esc(mentors.titleCounts.map(t => `${t.title} ${t.count}`).join(' · '))}</p>
              </article>
            </div>
          </div>
        </section>

        <div class="rga-grid is-full">
          <section class="rga-card" aria-label="升学深造跃升与名校流向">
            <header class="rga-card-head">
              <div>
                <h3 ${secStudy.attrs}>${esc(secStudy.text)}</h3>
                <p>近三届升研录取持续走高，深造院校覆盖国内重点高校与科研院所</p>
              </div>
              <span class="rga-head-badge">${esc(study.label)} · ${study.admitted} 人</span>
            </header>

            <div class="rga-split is-study">
              <div class="rga-split-col">
            ${this.renderStudyTrendSvg(studyTrend, this.year)}

            <div class="rga-inst-bar" role="img" aria-label="深造院校层次占比">
              ${study.typeBreakdown.map(t => `<span style="width:${Math.max(2, t.share).toFixed(1)}%;background:${instColors[t.key] || t.color}" title="${esc(t.label)} ${t.count} 人"></span>`).join('')}
            </div>
            <div class="rga-inst-tiles">
              ${study.typeBreakdown.map(t => `
                <div class="rga-inst-tile">
                  <span class="rga-inst-label"><i style="background:${instColors[t.key] || t.color}"></i>${esc(t.label)}</span>
                  <strong>${t.count}<small>人</small></strong>
                  <em>${t.schools} 所 · ${t.share.toFixed(1)}%</em>
                </div>
              `).join('')}
            </div>

              </div>
              <div class="rga-split-col">
            <div class="rga-subhead">主要录取院校榜单 <span>TOP ${topStudy.length}</span></div>
            <div class="rga-study-grid">
              ${topStudy.map(d => {
                const barW = Math.max(8, (d.count / maxStudyDest) * 100)
                return `
                  <div class="rga-study-item">
                    <span class="rga-rank ${rankClass(d.rank)}">${String(d.rank).padStart(2, '0')}</span>
                    <div class="rga-study-meta">
                      <div class="rga-study-row">
                        <strong title="${esc(d.name)}">${esc(d.name)}</strong>
                        <b>${d.count}<small>人</small></b>
                      </div>
                      <div class="rga-study-sub">
                        <span class="rga-type-tag ${INST_TYPE_CLASS[d.type] || ''}">${esc(d.typeLabel)}</span>
                        <span class="rga-mini-track"><i style="width:${barW.toFixed(1)}%;background:${instColors[d.type] || d.typeColor}"></i></span>
                      </div>
                    </div>
                  </div>`
              }).join('')}
            </div>

            ${notableUniversities.length ? `
              <div class="rga-notable">
                <span class="rga-notable-label">代表重点高校与境内外名校</span>
                <div class="rga-chip-cloud">
                  ${notableUniversities.map(u => `<span class="rga-uni-chip" title="${esc(u.typeLabel)} · 录取 ${u.count} 人">${esc(u.name)}</span>`).join('')}
                </div>
              </div>
            ` : ''}
              </div>
            </div>
          </section>
        </div>

        <div class="rga-grid is-full">
          <section class="rga-card" aria-label="毕业去向结构与行业承载">
            <header class="rga-card-head">
              <div>
                <h3 ${secStructure.attrs}>${esc(secStructure.text)}</h3>
                <p>汇总就业去向台账构成，呈现各行业省内外人才输送格局</p>
              </div>
            </header>

            <div class="rga-split is-structure">
              <div class="rga-split-col">
            <div class="rga-donut-block">
              ${this.renderDonutSvg(summary.destinationBreakdown, summary.totalRaw)}
              <div class="rga-donut-legend">
                ${summary.destinationBreakdown.map(item => `
                  <div class="rga-donut-row">
                    <i style="background:${destColors[item.key] || item.color}"></i>
                    <span>${esc(item.label)}</span>
                    <strong>${item.count}<small>条</small></strong>
                    <em>${item.share.toFixed(1)}%</em>
                  </div>
                `).join('')}
              </div>
            </div>
            <p class="rga-scope-note">注：此处去向构成基于就业单位台账（${summary.totalRaw} 条）；升研专题录取总人数（${study.admitted} 人）来源于历届升研统计档案。</p>
              </div>
              <div class="rga-split-col">

            <div class="rga-subhead">
              就业行业省内外双轨分布
              <span class="rga-dual-legend">
                <em><i class="is-inner"></i>省内承接</em>
                <em><i class="is-out"></i>省外输送</em>
              </span>
            </div>
            <div class="rga-industry-bars">
              ${summary.categories.map(cat => {
                const totalW = Math.max(8, (cat.count / catMax) * 100)
                const inPct = cat.count > 0 ? (cat.innerCount / cat.count) * 100 : 0
                const outPct = cat.count > 0 ? (cat.outsideCount / cat.count) * 100 : 0
                return `
                  <div class="rga-industry-row">
                    <div class="rga-industry-head">
                      <strong>${esc(cat.name)}</strong>
                      <span>省内 <b>${cat.innerCount}</b> · 省外 <b>${cat.outsideCount}</b> · 合计 <em>${cat.count} 人</em></span>
                    </div>
                    <div class="rga-dual-track">
                      <div class="rga-dual-fill" style="width:${totalW.toFixed(1)}%">
                        <i class="is-inner" style="width:${inPct.toFixed(1)}%"></i>
                        <i class="is-out" style="width:${outPct.toFixed(1)}%"></i>
                      </div>
                    </div>
                  </div>`
              }).join('')}
            </div>

              </div>
              <div class="rga-split-col">
            <div class="rga-insight-wrap">
              <div class="rga-subhead rga-insight-title">结构特征摘要</div>
              <div class="rga-insight-grid">
                ${insightCards.map(item => `
                  <article class="rga-insight-card ${item.tone}">
                    <span>${esc(item.label)}</span>
                    <strong>${esc(item.value)}</strong>
                    <p>${esc(item.sub)}</p>
                  </article>
                `).join('')}
              </div>
            </div>
              </div>
            </div>
          </section>
        </div>

        <div class="rga-grid is-region">
          <section class="rga-card" aria-label="内蒙古 12 盟市服务热力版图">
            <header class="rga-card-head">
              <div>
                <h3 ${secRegion.attrs}>${esc(secRegion.text)}</h3>
                <p>聚焦服务自治区发展格局，点击盟市查看代表性吸纳单位</p>
              </div>
              <span class="rga-head-badge is-cyan">覆盖 ${coveredCities} / 12 个盟市</span>
            </header>

            ${this.renderInnerMap(summary)}

            <div class="rga-city-focus" aria-live="polite">
              ${selectedCityRow ? `
                <div class="rga-city-focus-head">
                  <div>
                    <strong>${esc(selectedCityRow.name)}</strong>
                    <span>就业 <b>${selectedCityRow.count}</b> 人 · 占省内 ${fmtPct(selectedCityRow.share)}</span>
                  </div>
                  <button type="button" class="rga-link-btn" data-rga-city-reset>查看全区</button>
                </div>
                ${selectedCityRow.topEmployers.length ? `
                  <div class="rga-city-employers">
                    ${selectedCityRow.topEmployers.map(emp => `<span class="rga-uni-chip">${esc(emp.name)}<em>${emp.count}人</em></span>`).join('')}
                  </div>
                ` : '<p class="rga-city-empty">当前届别暂无该盟市就业单位记录</p>'}
              ` : `
                <div class="rga-city-focus-head">
                  <div>
                    <strong>呼包鄂核心城市群</strong>
                    <span>呼和浩特、鄂尔多斯、包头合计承接 <b>${hubSummary.count}</b> 人，占省内就业 <b>${fmtPct(hubSummary.share)}</b></span>
                  </div>
                  <span class="rga-focus-hint">点击地图任意盟市查看明细</span>
                </div>
              `}
            </div>
          </section>

          <section class="rga-card" aria-label="留蒙趋势与省内外辐射排行">
            <header class="rga-card-head">
              <div>
                <h3>留蒙趋势与区域辐射</h3>
                <p>省内承接稳步提升，省外向京津冀、粤港澳、东北及长三角辐射</p>
              </div>
            </header>

            <div class="rga-balance">
              <div class="rga-balance-labels">
                <span><i class="is-inner"></i>留蒙就业 <strong>${summary.innerCount} 人</strong><em>${fmtPct(summary.innerRate)}</em></span>
                <span><i class="is-out"></i>省外就业 <strong>${summary.outsideCount} 人</strong><em>${fmtPct(summary.outsideRate)}</em></span>
              </div>
              <div class="rga-balance-bar" role="img" aria-label="留蒙与省外就业占比">
                <i class="is-inner" style="width:${innerBarPct.toFixed(1)}%"></i>
                <i class="is-out" style="width:${outBarPct.toFixed(1)}%"></i>
              </div>
            </div>

            <div class="rga-retention-box">
              <div class="rga-retention-head">
                <span>三届留蒙比例演变</span>
                ${retentionDeltaPp != null ? `<em class="rga-pill is-cyan">累计 ${retentionDeltaPp >= 0 ? '+' : ''}${retentionDeltaPp.toFixed(1)} 个百分点</em>` : ''}
              </div>
              <div class="rga-retention-list">
                ${trend.map(item => `
                  <div class="rga-retention-row ${this.year === item.year ? 'is-active' : ''}">
                    <span class="rga-ret-year">${esc(item.year)}届</span>
                    <div class="rga-ret-track">
                      <i style="width:${Math.max(4, item.innerRate ?? 0).toFixed(1)}%"></i>
                    </div>
                    <strong>${fmtPct(item.innerRate)}</strong>
                    <small>${item.innerCount}/${item.employmentCount}</small>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="rga-rank-head">
              <span>区域辐射排行</span>
              <div class="rga-segment is-compact" role="group" aria-label="区域排行视角">
                <button type="button" data-rga-region-mode="inner" aria-pressed="${this.regionMode === 'inner'}">省内核心盟市</button>
                <button type="button" data-rga-region-mode="outside" aria-pressed="${this.regionMode === 'outside'}">省外重点省市</button>
              </div>
            </div>
            <div class="rga-region-ranks">
              ${rankList.map((row, idx) => {
                const w = Math.max(8, (row.count / maxRankCount) * 100)
                if (this.regionMode === 'inner') {
                  return `
                    <button type="button" class="rga-region-row ${this.selectedCity === row.name ? 'is-active' : ''}" data-rga-city="${esc(row.name)}">
                      <span class="rga-rank ${rankClass(idx + 1)}">${String(idx + 1).padStart(2, '0')}</span>
                      <span class="rga-reg-name">${esc(row.name)}</span>
                      <span class="rga-reg-track"><i style="width:${w.toFixed(1)}%"></i></span>
                      <strong>${row.count}<small>人</small></strong>
                    </button>`
                }
                const cityDesc = row.cities?.length ? row.cities.slice(0, 3).join('、') : ''
                return `
                  <div class="rga-region-row is-static">
                    <span class="rga-rank ${rankClass(idx + 1)}">${String(idx + 1).padStart(2, '0')}</span>
                    <div class="rga-reg-name-group">
                      <span class="rga-reg-name">${esc(row.name)}</span>
                      ${cityDesc ? `<small>${esc(cityDesc)}</small>` : ''}
                    </div>
                    <span class="rga-reg-track is-out"><i style="width:${w.toFixed(1)}%"></i></span>
                    <strong>${row.count}<small>人</small></strong>
                  </div>`
              }).join('') || '<p class="rga-empty">暂无区域分布数据</p>'}
            </div>
          </section>
        </div>

        <div class="rga-grid is-full">
          <section class="rga-card" aria-label="重点吸纳用人单位榜单">
            <header class="rga-card-head is-wrap">
              <div>
                <h3 ${secEmployers.attrs}>${esc(secEmployers.text)}</h3>
                <p>聚焦重点用人单位，按经归一化后的正式就业单位汇总</p>
              </div>
              <span class="rga-head-badge">${summary.uniqueEmployers.total} 家单位</span>
            </header>

            <div class="rga-filter-pills" role="group" aria-label="按行业筛选用人单位">
              <button type="button" data-rga-category="all" aria-pressed="${activeCategory === 'all'}">全部 <em>${summary.employmentCount}</em></button>
              ${summary.categories.map(cat => `
                <button type="button" data-rga-category="${esc(cat.name)}" aria-pressed="${activeCategory === cat.name}">
                  ${esc(CATEGORY_SHORT[cat.name] || cat.name)} <em>${cat.count}</em>
                </button>
              `).join('')}
            </div>

            <div class="rga-employer-list">
              ${featured.map(emp => {
                const barW = Math.max(8, (emp.count / maxFeatured) * 100)
                const locationText = emp.regionScope === 'inner_mongolia'
                  ? `内蒙古 · ${emp.city}`
                  : `${emp.province}${emp.city && emp.city !== emp.province ? ` · ${emp.city}` : ''}`
                return `
                  <article class="rga-emp-row">
                    <span class="rga-rank ${rankClass(emp.rank)}">${String(emp.rank).padStart(2, '0')}</span>
                    <div class="rga-emp-main">
                      <div class="rga-emp-top">
                        <strong title="${esc(emp.name)}">${esc(emp.name)}</strong>
                        <b class="rga-emp-count">${emp.count}<small>人</small></b>
                      </div>
                      <div class="rga-emp-meta">
                        <span class="rga-tag is-cat">${esc(CATEGORY_SHORT[emp.category] || emp.category)}</span>
                        <span class="rga-tag ${emp.regionScope === 'inner_mongolia' ? 'is-inner' : 'is-out'}">${esc(locationText)}</span>
                        <span class="rga-tag">${esc(shortCohorts(emp.cohorts))}</span>
                        <span class="rga-emp-track"><i style="width:${barW.toFixed(1)}%"></i></span>
                      </div>
                    </div>
                  </article>`
              }).join('') || '<p class="rga-empty">当前筛选条件下暂无用人单位记录</p>'}
            </div>
          </section>
        </div>

        <div class="rga-grid is-full">
          <section class="rga-card" aria-label="深造科研与导师方向支撑">
            <header class="rga-card-head">
              <div>
                <h3 ${secMentors.attrs}>${esc(secMentors.text)}</h3>
                <p>高水平师资团队支撑学生深造培养与前沿科研训练</p>
              </div>
              <span class="rga-head-badge is-violet">${esc(mentors.field || '重点方向')}</span>
            </header>

            <div class="rga-split is-mentor">
              <div class="rga-split-col">
            <div class="rga-title-chips">
              ${mentors.titleCounts.map(t => `
                <div class="rga-title-chip">
                  <span>${esc(t.title)}</span>
                  <strong>${t.count}<small>位</small></strong>
                </div>
              `).join('')}
            </div>

            <div class="rga-cluster-list" role="group" aria-label="导师研究方向分布">
              ${mentors.clusters.map(c => {
                const w = Math.max(10, (c.count / maxClusterCount) * 100)
                const isActive = activeCluster?.key === c.key
                return `
                  <button type="button" class="rga-cluster-row ${isActive ? 'is-active' : ''}" data-rga-cluster="${esc(c.key)}" aria-pressed="${isActive}">
                    <span class="rga-cluster-name"><i style="background:${c.color}"></i>${esc(c.label)}</span>
                    <span class="rga-cluster-track"><b style="width:${w.toFixed(1)}%;background:${c.color}"></b></span>
                    <strong>${c.count}<small>位</small></strong>
                  </button>`
              }).join('')}
            </div>

              </div>
              <div class="rga-split-col">
            ${activeCluster ? `
              <div class="rga-mentor-panel">
                <div class="rga-mentor-panel-head">
                  <span><i style="background:${activeCluster.color}"></i>${esc(activeCluster.label)} · 代表导师</span>
                  <small>${clusterMentors.length} 位</small>
                </div>
                <div class="rga-mentor-chips">
                  ${visibleClusterMentors.map(m => `
                    <span class="rga-mentor-chip" title="${esc(m.rawDirections)}">
                      ${esc(m.name)}
                      <em>${esc(m.title)}</em>
                    </span>
                  `).join('')}
                  ${hiddenMentorCount > 0 ? `<span class="rga-mentor-chip is-more">+${hiddenMentorCount} 位</span>` : ''}
                </div>
              </div>
            ` : ''}
              </div>
            </div>
          </section>
        </div>
      `

      if (prevScrollTop > 0) scrollEl.scrollTop = prevScrollTop
    }
  }

  root.customElements.define('results-graduate-analysis', ResultsGraduateAnalysisEl)
})(globalThis)
