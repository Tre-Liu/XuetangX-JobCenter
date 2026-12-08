/**
 * Graduate employment region & employer distribution model.
 * Cleans, classifies, normalizes, and aggregates 《就业岗位（24-26届）》 records
 * without fabricating missing survey fields.
 */
;(function (root) {
  if (root.GraduateAnalysisModel) return

  const INNER_MONGOLIA_CITIES = [
    '呼和浩特', '包头', '鄂尔多斯', '赤峰', '通辽', '呼伦贝尔',
    '巴彦淖尔', '乌兰察布', '兴安盟', '锡林郭勒盟', '阿拉善盟', '乌海',
  ]

  const EDU_KEYWORDS = ['大学', '学院', '研究所', '语言学校', '日本语学校', 'University']
  const FLEX_KEYWORDS = [
    '家教', '放牧', '农作物', '农田', '农家乐', '摄影师', '精修师',
    '英语陪练', '文案撰写', '网店运营', '接单', '灵活就业', '校对员',
    '助教', '托管服务站',
  ]
  const MILITARY_EXACT = new Set(['军队', '中国人民解放军'])

  const REMARK_PATTERNS = [
    /[（(](考研已录取|军官直招已录取|三方已签|事业单位|地方选调生|云南选调)[)）]/g,
  ]

  const NORMALIZE_MAP = new Map([
    ['内蒙古联通通信有限公司通辽市分公司', '中国联合网络通信有限公司通辽市分公司'],
    ['鄂尔多斯市康巴什教育体育局', '鄂尔多斯市康巴什区教育体育局'],
    ['东胜教体局', '鄂尔多斯市东胜区教育体育局'],
    ['东软集团', '东软集团股份有限公司'],
    ['比亚迪', '比亚迪股份有限公司'],
    ['工行', '中国工商银行（未标明分行）'],
    ['中国工商银行', '中国工商银行（未标明分行）'],
    ['军队', '中国人民解放军'],
  ])

  const UNKNOWN_EXACT = new Set([
    '工行', '中国工商银行', '中国银行', '国家电网', '国能', '宣传部',
    '军队', '中国人民解放军', '中国平安财产保险股份有限公司',
    '民生人寿保险股份有限公司', '中国通信服务建设有限公司',
    '外企德科信息科技有限公司', '钦原科技有限公司',
  ])

  // Priority 1: Explicit branches / subsidiaries (override HQ city)
  const BRANCH_RULES = [
    [/霍林郭勒/, { scope: 'inner_mongolia', province: '内蒙古', city: '通辽', precision: 'exact' }],
    [/乌兰浩特/, { scope: 'inner_mongolia', province: '内蒙古', city: '兴安盟', precision: 'exact' }],
    [/呼和浩特/, { scope: 'inner_mongolia', province: '内蒙古', city: '呼和浩特', precision: 'exact' }],
    [/湛江/, { scope: 'outside', province: '广东', city: '湛江', precision: 'exact' }],
    [/广州/, { scope: 'outside', province: '广东', city: '广州', precision: 'exact' }],
    [/合肥/, { scope: 'outside', province: '安徽', city: '合肥', precision: 'exact' }],
    [/大连/, { scope: 'outside', province: '辽宁', city: '大连', precision: 'exact' }],
    [/南宁/, { scope: 'outside', province: '广西', city: '南宁', precision: 'exact' }],
    [/温州/, { scope: 'outside', province: '浙江', city: '温州', precision: 'exact' }],
    [/湖北省分行/, { scope: 'outside', province: '湖北', city: '武汉', precision: 'exact' }],
    [/辽宁有限公司/, { scope: 'outside', province: '辽宁', city: '沈阳', precision: 'exact' }],
    [/宣城|宁国/, { scope: 'outside', province: '安徽', city: '宣城', precision: 'exact' }],
    [/内蒙古自治区分行|内蒙古分公司/, { scope: 'inner_mongolia', province: '内蒙古', city: '呼和浩特', precision: 'province_level' }],
  ]

  // Priority 2: Inner Mongolia 12 leagues/cities, flags/counties & local enterprises
  const INNER_CITY_RULES = [
    [/呼和浩特|玉泉区|赛罕区|伊利|天骄航空|内蒙古银行|内蒙古广播电视台|内蒙古智行慧联|内蒙古全向智能|内蒙古渊渟泽汇|内蒙古顺丰速运|电能计量分公司|大唐（内蒙古）|三峡陆上新能源|国网内蒙古东部电力有限公司$/, '呼和浩特', 'exact'],
    [/包头|东河区|九原区|固阳县|中核北方核燃料|蒙商银行/, '包头', 'exact'],
    [/鄂尔多斯|康巴什|东胜|薛家湾|国能神东煤炭|国能新朔铁路|内蒙古蒙泰/, '鄂尔多斯', 'exact'],
    [/赤峰|巴林左旗|巴林右旗|喀喇沁旗/, '赤峰', 'exact'],
    [/通辽|霍林郭勒|科尔沁左翼后旗|内蒙古霍煤鸿骏|内蒙古电投能源/, '通辽', 'exact'],
    [/呼伦贝尔|扎兰屯|内蒙古森林工业|华能内蒙古东部能源/, '呼伦贝尔', 'exact'],
    [/巴彦淖尔|五原县/, '巴彦淖尔', 'exact'],
    [/乌兰察布|集宁区/, '乌兰察布', 'exact'],
    [/兴安盟|乌兰浩特|科尔沁右翼前旗/, '兴安盟', 'exact'],
    [/锡林郭勒/, '锡林郭勒盟', 'exact'],
    [/阿拉善/, '阿拉善盟', 'exact'],
    [/乌海/, '乌海', 'exact'],
  ]

  // Priority 3: Inner Mongolia autonomous-region-level agencies
  const INNER_PROVINCE_LEVEL_RE = /内蒙古/

  // Priority 4: Outside provinces, cities, counties & known HQs
  const OUTSIDE_RULES = [
    [/北京|京东方|绿盟科技|超星智慧教育/, '北京', '北京'],
    [/深圳|比亚迪/, '广东', '深圳'],
    [/广州|公诚管理咨询/, '广东', '广州'],
    [/珠海/, '广东', '珠海'],
    [/佛山|广东新锦成/, '广东', '佛山'],
    [/清远/, '广东', '清远'],
    [/广东/, '广东', '广东'],
    [/上海|万得信息/, '上海', '上海'],
    [/杭州|新华三/, '浙江', '杭州'],
    [/浙江/, '浙江', '浙江'],
    [/大连/, '辽宁', '大连'],
    [/沈阳|东软集团/, '辽宁', '沈阳'],
    [/南京|浩鲸云计算/, '江苏', '南京'],
    [/徐州/, '江苏', '徐州'],
    [/泗洪/, '江苏', '宿迁'],
    [/江苏/, '江苏', '江苏'],
    [/高密/, '山东', '潍坊'],
    [/庆云/, '山东', '德州'],
    [/山东/, '山东', '济南'],
    [/湖北|烽火通信/, '湖北', '武汉'],
    [/安徽|江淮汽车/, '安徽', '合肥'],
    [/重庆/, '重庆', '重庆'],
    [/四川/, '四川', '成都'],
    [/贵阳|都匀|平塘|贵州/, '贵州', '贵阳'],
    [/保山|云南/, '云南', '保山'],
    [/若羌|巴格托格拉克|新疆/, '新疆', '新疆'],
    [/依安/, '黑龙江', '齐齐哈尔'],
    [/吉林|龙井/, '吉林', '延边'],
    [/郑州|宇通/, '河南', '郑州'],
    [/仙游/, '福建', '莆田'],
    [/华容/, '湖南', '岳阳'],
    [/河北/, '河北', '石家庄'],
    [/宁夏/, '宁夏', '银川'],
    [/青海/, '青海', '西宁'],
    [/广西/, '广西', '南宁'],
  ]

  function cleanRawName(raw) {
    const singleLine = String(raw || '').replace(/[\r\n]+/g, '').trim()
    const remarks = []
    let cleaned = singleLine
    for (const pattern of REMARK_PATTERNS) {
      cleaned = cleaned.replace(pattern, (_, text) => {
        remarks.push(text)
        return ''
      })
    }
    return {
      rawName: singleLine,
      cleanedName: cleaned.trim(),
      remark: remarks.join('、'),
    }
  }

  function classifyDestination(cleanedName) {
    if (EDU_KEYWORDS.some(kw => cleanedName.includes(kw))) return 'further_study'
    if (FLEX_KEYWORDS.some(kw => cleanedName.includes(kw))) return 'flexible'
    if (MILITARY_EXACT.has(cleanedName)) return 'military'
    return 'employment'
  }

  function normalizeEmployerName(cleanedName) {
    return NORMALIZE_MAP.get(cleanedName) || cleanedName
  }

  function resolveRegion(cleanedName, destinationType, remark) {
    if (destinationType !== 'employment') {
      return { scope: 'unknown', province: '不适用', city: '—', precision: 'unknown' }
    }
    if (UNKNOWN_EXACT.has(cleanedName)) {
      return { scope: 'unknown', province: '属地待确认', city: '待确认', precision: 'unknown' }
    }

    const fullText = remark ? `${cleanedName}（${remark}）` : cleanedName

    // Priority 1: Explicit branches
    for (const [regex, region] of BRANCH_RULES) {
      if (regex.test(cleanedName)) return { ...region }
    }

    // Priority 2: Inner Mongolia 12 leagues/cities
    for (const [regex, city, precision] of INNER_CITY_RULES) {
      if (regex.test(cleanedName)) {
        return { scope: 'inner_mongolia', province: '内蒙古', city, precision }
      }
    }

    // Priority 3: Province-level Inner Mongolia
    if (INNER_PROVINCE_LEVEL_RE.test(cleanedName)) {
      return { scope: 'inner_mongolia', province: '内蒙古', city: '呼和浩特', precision: 'province_level' }
    }

    // Priority 4: Outside provinces
    for (const [regex, province, city] of OUTSIDE_RULES) {
      if (regex.test(fullText)) {
        return { scope: 'outside', province, city, precision: 'exact' }
      }
    }

    return { scope: 'unknown', province: '属地待确认', city: '待确认', precision: 'unknown' }
  }

  function classifyEmployerCategory(cleanedName, destinationType, remark) {
    if (destinationType === 'military') return '军队与国防'
    if (destinationType === 'further_study') return '升学深造'
    if (destinationType === 'flexible') return '灵活就业'
    const text = `${cleanedName} ${remark || ''}`
    if (/银行|工行|保险|证券|农商/.test(text)) return '金融与保险'
    if (/联通|联合网络通信|通信集团|中国移动|移动通信|电信|电力|电网|能源|煤炭|大唐|华能|三峡|核燃料|铁路|铝电|光伏|矿业|矿冶|煤化工/.test(text)) return '通信与能源电力'
    if (/人民政府|委员会|税务|海关|公安局|审计局|水利局|教育局|教体局|体育局|人社|人力资源|退役军人|公务员|选调|宣传部|政务服务|大数据中心|融媒体|电视台|烟草|储备局|事业单位|安全中心|服务中心|运输服务|畜牧业|船口村|兵团|森林工业/.test(text)) return '党政机关与事业单位'
    if (/科技|软件|信息|数据|网络|智能|数码|云|通信服务|东软|小米|绿盟|新华三|海康|大华|达梦|万得|烽火|超星|卓望|博乐|久其|艾宾|金证|慧通|智算|医为|网银在线|好未来|核桃教育/.test(text)) return '科技与软件企业'
    return '制造与其他企业'
  }

  function buildRecords(cohorts) {
    const records = []
    Object.entries(cohorts).forEach(([year, cohort]) => {
      ;(cohort.units || []).forEach((raw, idx) => {
        const { rawName, cleanedName, remark } = cleanRawName(raw)
        if (!cleanedName) return
        const destinationType = classifyDestination(cleanedName)
        const normalizedName = normalizeEmployerName(cleanedName)
        const region = resolveRegion(cleanedName, destinationType, remark)
        const employerCategory = classifyEmployerCategory(cleanedName, destinationType, remark)
        records.push({
          cohort: year,
          rawIndex: idx + 1,
          rawName,
          cleanedName,
          normalizedName,
          remark,
          destinationType,
          regionScope: region.scope,
          province: region.province,
          city: region.city,
          cityPrecision: region.precision,
          employerCategory,
        })
      })
    })
    return records
  }

  function pct(part, total) {
    if (!total) return 0
    return (part / total) * 100
  }

  function safeRate(part, total, minSample = 10) {
    if (!total || part < minSample) return null
    return pct(part, total)
  }

  function fmtPct(value, digits = 1) {
    return value == null ? '—' : `${value.toFixed(digits)}%`
  }

  function summarizeRecords(records, { provinceLevelInHohhot = true } = {}) {
    const employment = records.filter(r => r.destinationType === 'employment')
    const furtherStudy = records.filter(r => r.destinationType === 'further_study')
    const flexible = records.filter(r => r.destinationType === 'flexible')
    const military = records.filter(r => r.destinationType === 'military')

    const inner = employment.filter(r => r.regionScope === 'inner_mongolia')
    const outside = employment.filter(r => r.regionScope === 'outside')
    const unknown = employment.filter(r => r.regionScope === 'unknown')
    const determinedCount = inner.length + outside.length
    const provinceLevelCount = inner.filter(r => r.cityPrecision === 'province_level').length

    // 12 leagues/cities summary
    const cityMap = new Map(INNER_MONGOLIA_CITIES.map(name => [name, {
      name,
      count: 0,
      exactCount: 0,
      provinceLevelCount: 0,
      employers: new Map(),
    }]))

    inner.forEach(r => {
      const targetCity = (!provinceLevelInHohhot && r.cityPrecision === 'province_level') ? null : r.city
      if (!targetCity || !cityMap.has(targetCity)) return
      const entry = cityMap.get(targetCity)
      entry.count += 1
      if (r.cityPrecision === 'province_level') entry.provinceLevelCount += 1
      else entry.exactCount += 1
      entry.employers.set(r.normalizedName, (entry.employers.get(r.normalizedName) || 0) + 1)
    })

    const cities = [...cityMap.values()]
      .map(c => ({
        name: c.name,
        count: c.count,
        exactCount: c.exactCount,
        provinceLevelCount: c.provinceLevelCount,
        share: inner.length ? pct(c.count, inner.length) : 0,
        rate: safeRate(c.count, inner.length, 10),
        topEmployers: [...c.employers.entries()]
          .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
          .slice(0, 3)
          .map(([name, count]) => ({ name, count })),
      }))
      .sort((a, b) => b.count - a.count || INNER_MONGOLIA_CITIES.indexOf(a.name) - INNER_MONGOLIA_CITIES.indexOf(b.name))

    // Outside provinces summary
    const provMap = new Map()
    outside.forEach(r => {
      if (!provMap.has(r.province)) {
        provMap.set(r.province, { name: r.province, count: 0, citySet: new Set() })
      }
      const p = provMap.get(r.province)
      p.count += 1
      if (r.city && r.city !== r.province) p.citySet.add(r.city)
    })

    const outsideProvinces = [...provMap.values()]
      .map(p => ({
        name: p.name,
        count: p.count,
        share: outside.length ? pct(p.count, outside.length) : 0,
        rate: safeRate(p.count, outside.length, 10),
        cities: [...p.citySet],
      }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'))

    // Employer categories
    const catOrder = ['通信与能源电力', '金融与保险', '党政机关与事业单位', '科技与软件企业', '制造与其他企业']
    const catMap = new Map(catOrder.map(name => [name, { name, count: 0, innerCount: 0, outsideCount: 0, unknownCount: 0 }]))
    employment.forEach(r => {
      if (!catMap.has(r.employerCategory)) {
        catMap.set(r.employerCategory, { name: r.employerCategory, count: 0, innerCount: 0, outsideCount: 0, unknownCount: 0 })
      }
      const item = catMap.get(r.employerCategory)
      item.count += 1
      if (r.regionScope === 'inner_mongolia') item.innerCount += 1
      else if (r.regionScope === 'outside') item.outsideCount += 1
      else item.unknownCount += 1
    })
    const categories = [...catMap.values()].filter(c => c.count > 0).sort((a, b) => b.count - a.count)

    // Aggregated employers
    const empMap = new Map()
    employment.forEach(r => {
      const key = `${r.normalizedName}__${r.regionScope}__${r.province}__${r.city}`
      if (!empMap.has(key)) {
        empMap.set(key, {
          name: r.normalizedName,
          regionScope: r.regionScope,
          province: r.province,
          city: r.city,
          cityPrecision: r.cityPrecision,
          category: r.employerCategory,
          count: 0,
          cohorts: new Set(),
          remarks: new Set(),
        })
      }
      const g = empMap.get(key)
      g.count += 1
      g.cohorts.add(r.cohort)
      if (r.remark) g.remarks.add(r.remark)
    })

    const employerGroups = [...empMap.values()]
      .map(g => ({
        ...g,
        cohorts: [...g.cohorts].sort(),
        remarks: [...g.remarks],
      }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'))

    const uniqueInner = new Set(inner.map(r => r.normalizedName)).size
    const uniqueOutside = new Set(outside.map(r => r.normalizedName)).size
    const uniqueUnknown = new Set(unknown.map(r => r.normalizedName)).size
    const uniqueAll = new Set(employment.map(r => r.normalizedName)).size

    // Repeated destination frequency across all raw records (units + study + flexible)
    const freqMap = new Map()
    records.forEach(r => {
      const key = r.normalizedName
      if (!freqMap.has(key)) {
        freqMap.set(key, {
          name: key,
          count: 0,
          destinationType: r.destinationType,
          employerCategory: r.employerCategory,
          regionScope: r.regionScope,
          province: r.province,
          city: r.city,
        })
      }
      freqMap.get(key).count += 1
    })

    const enrichedRecords = records.map((r, idx) => ({
      ...r,
      displayRank: idx + 1,
      sameUnitCount: freqMap.get(r.normalizedName)?.count || 1,
    }))

    const topRepeatedUnits = [...freqMap.values()]
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'))
      .slice(0, 10)

    const destinationBreakdown = [
      { key: 'employment', label: '明确就业单位', count: employment.length, share: pct(employment.length, records.length), color: '#3478f6' },
      { key: 'further_study', label: '升学深造院校', count: furtherStudy.length, share: pct(furtherStudy.length, records.length), color: '#6c5ce7' },
      { key: 'flexible', label: '自主与灵活就业', count: flexible.length, share: pct(flexible.length, records.length), color: '#f59e0b' },
      { key: 'military', label: '军队与国防', count: military.length, share: pct(military.length, records.length), color: '#22b8a8' },
    ].filter(item => item.count > 0)

    return {
      totalRaw: records.length,
      employmentCount: employment.length,
      furtherStudyCount: furtherStudy.length,
      flexibleCount: flexible.length,
      militaryCount: military.length,
      innerCount: inner.length,
      outsideCount: outside.length,
      unknownCount: unknown.length,
      determinedCount,
      provinceLevelCount,
      innerRate: determinedCount >= 10 ? pct(inner.length, determinedCount) : null,
      outsideRate: determinedCount >= 10 ? pct(outside.length, determinedCount) : null,
      uniqueEmployers: {
        total: uniqueAll,
        inner: uniqueInner,
        outside: uniqueOutside,
        unknown: uniqueUnknown,
      },
      cities,
      outsideProvinces,
      categories,
      employerGroups,
      topEmployers: employerGroups.slice(0, 10),
      topRepeatedUnits,
      destinationBreakdown,
      records: enrichedRecords,
      employmentRecords: employment,
    }
  }

  function classifyInstitutionType(name) {
    const text = String(name || '').trim()
    if (text === '内蒙古大学' || text.startsWith('内蒙古大学')) {
      return { key: 'home', label: '本校深造', color: '#3478f6' }
    }
    if (/香港|澳门|University|海外|英国|日本/.test(text)) {
      return { key: 'overseas', label: '国（境）外高校', color: '#f59e0b' }
    }
    if (/研究所|科学院/.test(text)) {
      return { key: 'institute', label: '科研院所', color: '#22b8a8' }
    }
    return { key: 'domestic', label: '境内其他高校', color: '#6c5ce7' }
  }

  const RUNON_MENTOR_TERMS = [
    '数据挖掘', '机器学习', '人工智能', '智能信息处理', '金融交易技术', '自然语言处理',
  ]

  const MENTOR_CLUSTERS = [
    { key: 'ai', label: '人工智能与大模型', color: '#3478f6', re: /人工智能|大语言模型|意图网络|具身智能/ },
    { key: 'ml', label: '机器学习与深度学习', color: '#6c5ce7', re: /机器学习|深度学习|图学习|联邦学习/ },
    { key: 'cv', label: '视觉与多模态计算', color: '#22b8a8', re: /计算机视觉|机器视觉|图像处理|多媒体|视频|多模态/ },
    { key: 'data', label: '大数据与智能信息', color: '#0ea5e9', re: /大数据|数据挖掘|图数据|信息处理|自然语言|语音|声学/ },
    { key: 'net', label: '网络通信与物联网', color: '#f59e0b', re: /计算机网络|通信网络|下一代互联网|物联网|网络安全|区块链|位置服务|低空/ },
    { key: 'se', label: '云计算与软件工程', color: '#6366f1', re: /云计算|软件工程|软件测试|软件可靠性|形式化|开发框架|自动化测试/ },
    { key: 'cross', label: '交叉智能与脑科学', color: '#ec4899', re: /脑科学|神经|生物信息|智慧教育|智慧交通|信息医疗|机器人/ },
  ]

  function parseMentorDirections(raw) {
    const text = String(raw || '').trim()
    if (!text) return []
    if (!/[，、；;,.\s]/.test(text) && RUNON_MENTOR_TERMS.every(t => text.includes(t))) {
      return [...RUNON_MENTOR_TERMS]
    }
    return text
      .split(/[；;]+/)
      .flatMap(part => {
        const stripped = part.replace(/^\d+\.\s*/, '').trim()
        if (!stripped) return []
        if (stripped.length > 18 && !/[，、,]/.test(stripped)) return [stripped]
        return stripped.split(/[，、,]+/).map(s => s.trim()).filter(Boolean)
      })
  }

  function summarizeMentors(mentors = [], mentorField = '') {
    const list = mentors.map(([name, title, rawDirections], idx) => {
      const tags = parseMentorDirections(rawDirections)
      const clusterKeys = MENTOR_CLUSTERS
        .filter(c => c.re.test(rawDirections))
        .map(c => c.key)
      return {
        index: idx + 1,
        name,
        title,
        rawDirections,
        tags,
        clusterKeys,
      }
    })

    const titleOrder = ['教授', '研究员', '副教授']
    const titleCounts = titleOrder.map(title => ({
      title,
      count: list.filter(m => m.title === title).length,
    })).filter(t => t.count > 0)

    const clusters = MENTOR_CLUSTERS.map(c => ({
      ...c,
      count: list.filter(m => m.clusterKeys.includes(c.key)).length,
    })).filter(c => c.count > 0).sort((a, b) => b.count - a.count)

    return {
      field: mentorField,
      total: list.length,
      titleCounts,
      clusters,
      list,
    }
  }

  function createModel(data) {
    const cohorts = data?.cohorts || {}
    const years = Object.keys(cohorts).sort()
    const allRecords = buildRecords(cohorts)
    const cache = new Map()
    const studyCache = new Map()
    const mentorSummary = summarizeMentors(data?.mentors || [], data?.mentorField || '')

    function summarize(yearKey = 'all') {
      const key = String(yearKey || 'all')
      if (cache.has(key)) return cache.get(key)
      const filtered = key === 'all'
        ? allRecords
        : allRecords.filter(r => r.cohort === key)
      const result = summarizeRecords(filtered)
      cache.set(key, result)
      return result
    }

    const studyTrend = years.map((year, idx) => {
      const c = cohorts[year] || { graduates: null, destinations: [] }
      const admitted = (c.destinations || []).reduce((s, [, n]) => s + n, 0)
      const graduates = typeof c.graduates === 'number' && c.graduates > 0 ? c.graduates : null
      const studyRate = graduates ? pct(admitted, graduates) : null
      let homeCount = 0
      ;(c.destinations || []).forEach(([name, n]) => {
        if (classifyInstitutionType(name).key === 'home') homeCount += n
      })
      const prevAdmitted = idx > 0
        ? (cohorts[years[idx - 1]]?.destinations || []).reduce((s, [, n]) => s + n, 0)
        : null
      return {
        year,
        admitted,
        graduates,
        studyRate,
        homeCount,
        otherCount: admitted - homeCount,
        schoolCount: (c.destinations || []).length,
        deltaAdmitted: prevAdmitted == null ? null : admitted - prevAdmitted,
      }
    })

    function summarizeStudy(yearKey = 'all') {
      const key = String(yearKey || 'all')
      if (studyCache.has(key)) return studyCache.get(key)

      let rawPairs = []
      let graduates = null
      let rateBasis = ''
      let studyRate = null
      let deltaAdmitted = null
      const label = key === 'all' ? '2024—2026届汇总' : `${key}届`

      if (key !== 'all') {
        const c = cohorts[key] || { graduates: null, destinations: [] }
        rawPairs = (c.destinations || []).map(([name, count]) => [name, count])
        graduates = typeof c.graduates === 'number' && c.graduates > 0 ? c.graduates : null
        const admittedTmp = rawPairs.reduce((s, [, n]) => s + n, 0)
        studyRate = graduates ? pct(admittedTmp, graduates) : null
        rateBasis = graduates ? `毕业总人数 ${graduates} 人` : `${key}届毕业总人数待补齐`
        const trendItem = studyTrend.find(t => t.year === key)
        deltaAdmitted = trendItem?.deltaAdmitted ?? null
      } else {
        const merged = new Map()
        years.forEach(y => {
          ;(cohorts[y]?.destinations || []).forEach(([name, count]) => {
            merged.set(name, (merged.get(name) || 0) + count)
          })
        })
        rawPairs = [...merged.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
        const knownYears = studyTrend.filter(t => t.graduates != null)
        const knownGrad = knownYears.reduce((s, t) => s + t.graduates, 0)
        const knownAdm = knownYears.reduce((s, t) => s + t.admitted, 0)
        graduates = knownGrad || null
        studyRate = knownGrad ? pct(knownAdm, knownGrad) : null
        rateBasis = knownYears.length < years.length
          ? `按${knownYears.map(t => t.year.slice(2)).join('-')}届已核定毕业人数（${knownGrad}人）测算，26届待补齐`
          : `三届毕业总人数 ${knownGrad} 人`
      }

      const admitted = rawPairs.reduce((s, [, n]) => s + n, 0)
      const typeOrder = [
        { key: 'home', label: '本校深造', color: '#3478f6', count: 0, schools: 0 },
        { key: 'domestic', label: '境内其他高校', color: '#6c5ce7', count: 0, schools: 0 },
        { key: 'institute', label: '科研院所', color: '#22b8a8', count: 0, schools: 0 },
        { key: 'overseas', label: '国（境）外高校', color: '#f59e0b', count: 0, schools: 0 },
      ]
      const typeMap = new Map(typeOrder.map(t => [t.key, { ...t }]))

      const destinations = rawPairs.map(([name, count], idx) => {
        const inst = classifyInstitutionType(name)
        const bucket = typeMap.get(inst.key)
        if (bucket) {
          bucket.count += count
          bucket.schools += 1
        }
        return {
          rank: idx + 1,
          name,
          count,
          share: admitted ? pct(count, admitted) : 0,
          type: inst.key,
          typeLabel: inst.label,
          typeColor: inst.color,
        }
      })

      const typeBreakdown = [...typeMap.values()]
        .filter(t => t.count > 0)
        .map(t => ({ ...t, share: admitted ? pct(t.count, admitted) : 0 }))

      const homeBucket = typeMap.get('home')
      const result = {
        yearKey: key,
        label,
        admitted,
        schoolCount: destinations.length,
        graduates,
        studyRate,
        rateBasis,
        deltaAdmitted,
        homeCount: homeBucket ? homeBucket.count : 0,
        homeShare: admitted && homeBucket ? pct(homeBucket.count, admitted) : 0,
        outsideStudyCount: admitted - (homeBucket ? homeBucket.count : 0),
        destinations,
        typeBreakdown,
        studyTrend,
      }
      studyCache.set(key, result)
      return result
    }

    const trend = years.map(year => {
      const s = summarize(year)
      return {
        year,
        innerCount: s.innerCount,
        outsideCount: s.outsideCount,
        unknownCount: s.unknownCount,
        determinedCount: s.determinedCount,
        innerRate: s.innerRate,
        employmentCount: s.employmentCount,
      }
    })

    return {
      years,
      allRecords,
      summarize,
      summarizeStudy,
      mentorSummary,
      studyTrend,
      trend,
    }
  }

  root.GraduateAnalysisModel = {
    INNER_MONGOLIA_CITIES,
    cleanRawName,
    classifyDestination,
    normalizeEmployerName,
    resolveRegion,
    classifyEmployerCategory,
    classifyInstitutionType,
    parseMentorDirections,
    summarizeMentors,
    buildRecords,
    summarizeRecords,
    createModel,
    pct,
    safeRate,
    fmtPct,
  }
})(globalThis)
