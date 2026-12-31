/* Authentic Inner Mongolia University Bio-Manufacturing programme dataset
   derived from the supplied 生物制造专业人才培养方案 PDF and public IMU Life Sciences records.
   Shared by the Vue application and the static file-based entry. */
;(function (root) {
  if (root.FutureLearningCenterData) return

  const school = {
    name: '内蒙古大学',
    nameEn: 'Inner Mongolia University',
    college: '生命科学学院',
    major: '生物制造专业',
    majorEn: 'Biomanufacturing',
    degree: '工学学士',
    duration: '学制 4 年（修业年限 3-6 年）',
    totalCredits: 165,
    tagline: '国家“双一流”生物学学科支撑 · 服务国家“十五五”绿色生物制造战略',
    heroIntro: '生物制造是国家“十五五”规划中发展新质生产力的关键未来产业。内蒙古大学生命科学学院依托国家“双一流”建设学科（生物学）与国家生命科学本科实验教学示范中心，以工业生物技术为核心，结合工程学技术原理，通过酶、微生物细胞等生物元件进行物质转化与规模化加工，立足内蒙古生物制造产业链与创新链深度融合战略需求，培养厚基础、强实践、重创新、具有坚定政治信念和国际视野的生物制造卓越工程与拔尖创新人才。',
    collegeBrief: '生命科学学院前身为 1957 年建校时成立的生物学系，1995 年建院；2017 年与 2022 年连续入选国家“双一流”建设学科。拥有省部共建草原家畜生殖调控与繁育国家重点实验室、牧草与特色作物生物学教育部重点实验室等国家级与省部级科研平台，现有教职工 145 人（博士占比 72.4%），“十四五”期间获批科研项目 480 余项、经费 4.14 亿元，授权国家发明专利 217 项。',
    heroMetrics: [
      { value: '165', unit: '学分', label: '准予毕业总学分', basis: '来源：《生物制造专业人才培养方案》第五章课程体系' },
      { value: '49.5', unit: '学分', label: '实践教学环节（30.0%）', basis: '来源：《生物制造专业人才培养方案》，含专业实践 41.5 学分' },
      { value: '72.4%', unit: '', label: '教学科研人员博士占比', basis: '来源：生命科学学院简介，教学科研人员 115 人中博士 105 人' },
      { value: '4.14', unit: '亿元', label: '“十四五”获批科研经费', basis: '来源：生命科学学院简介，累计获批科研项目 480 余项' },
      { value: '217', unit: '项', label: '授权国家发明专利', basis: '来源：生命科学学院简介，另发表一区/二区论文 463 篇、制定标准 27 项' },
    ],
    creditBreakdown: [
      { name: '通识教育课', credits: 46, ratio: '27.9%', courses: 23 },
      { name: '专业类基础课', credits: 38, ratio: '23.0%', courses: 14 },
      { name: '专业核心课', credits: 26.5, ratio: '16.1%', courses: 11 },
      { name: '专业方向课', credits: 33.5, ratio: '20.3%', courses: 30 },
      { name: '综合性实践', credits: 21, ratio: '12.7%', courses: 8 },
    ],
  }

  const goals = [
    {
      id: 'goal:1',
      code: '培养目标 1',
      title: '核心知识与交叉融通',
      description: '系统构建生物制造核心知识体系与前沿认知，融通数学、物理、化学、工程学及信息科学基础。',
    },
    {
      id: 'goal:2',
      code: '培养目标 2',
      title: '工程实践与批判创新',
      description: '能够设计并实施挑战性工程实践项目，发展形成批判性思维与解决生物制造全链条复杂工程问题的创新能力。',
    },
    {
      id: 'goal:3',
      code: '培养目标 3',
      title: '科学精神与兴蒙固边',
      description: '践行求真务实的科学精神与工程伦理，融合人文素养与家国情怀，主动担当服务区域发展的兴蒙固边使命，将科研成果应用于服务国家生物经济战略与民族地区产业升级。',
    },
    {
      id: 'goal:4',
      code: '培养目标 4',
      title: '跨学科协作与卓越引领',
      description: '具备跨学科工程交流与产业协作能力，持续适应生物制造学科与产业发展需求，成长为具备突出工程能力与创新引领潜质的生物制造领域卓越工程人才。',
    },
  ]

  const graduationRequirements = [
    {
      id: 'req:1',
      code: '毕业要求 1',
      name: '知识要求',
      summary: '系统解析生命科学核心理论体系与前沿进展，融贯数理化及信息科学交叉知识；熟练应用多层次生物分析方法并评析学科重大突破与应用趋势。',
      indicators: [
        { code: '1.1', name: '文化与数理信息基础', desc: '掌握数学、物理、化学等自然科学基本理论和计算方法；熟练掌握一门外语；具备计算机及信息科学、人文社科等方面的基本素质。' },
        { code: '1.2', name: '生物制造专业核心素质', desc: '系统掌握分子生物学、微生物学、生物化学、遗传学等基础理论，掌握发酵工程、基因工程、酶工程、代谢工程等专业核心知识。' },
        { code: '1.3', name: '交叉学科与工艺链逻辑', desc: '了解合成生物学、生物信息学、生物技术、生物工程等相近学科原理和方法论，理解生物制造完整工艺链逻辑。' },
        { code: '1.4', name: '前沿政策与法规准则', desc: '掌握生物学及产业发展趋势；熟悉国家“双碳”战略、生物经济政策；了解 GMP 规范、知识产权保护、生物安全法等法律法规。' },
      ],
    },
    {
      id: 'req:2',
      code: '毕业要求 2',
      name: '能力要求',
      summary: '设计并实施挑战性科研项目，解析复杂生物学问题并提出创新性解决方案；参与工程交流与产业协作，构建自主知识更新体系。',
      indicators: [
        { code: '2.1', name: '科研实训与实验创新能力', desc: '具备独立检索文献、设计实验方案、操作实验仪器设备、整理分析实验数据、撰写学术规范报告的能力与多学科团队合作能力。' },
        { code: '2.2', name: '批判性思维与终身学习', desc: '养成独立思考习惯，能够质疑和反思现有方案局限性；掌握文献检索、数据分析和现代计算工具使用技能。' },
        { code: '2.3', name: '国际视野与交流合作', desc: '能够阅读英文科技文献，参与国际学术会议或在线交流，了解国际生物制造产业发展动态和技术标准。' },
      ],
    },
    {
      id: 'req:3',
      code: '毕业要求 3',
      name: '素质要求',
      summary: '恪守学术伦理与科技道德底线，担当兴蒙固边责任，献身国家生命科学事业；涵养人文精神与健全人格，引领行业可持续发展。',
      indicators: [
        { code: '3.1', name: '思想道德与科研诚信', desc: '具备正确政治方向，遵纪守法、诚信为人，具有健全人格；遵守学术道德规范，恪守科研诚信。' },
        { code: '3.2', name: '社会责任感与绿色理念', desc: '热爱生命科学基础研究与应用开发，为内蒙古自治区经济社会发展和国家“双碳”目标、乡村振兴战略做出贡献，树立绿色制造理念。' },
      ],
    },
    {
      id: 'req:4',
      code: '毕业要求 4',
      name: '就业导向能力要求',
      summary: '夯实生物制造工艺与智能装备应用能力，胜任研发转化与生产优化核心岗位，担当产业技术升级重任；融汇绿色理念与工程伦理，引领生物经济可持续高质量发展。',
      indicators: [
        { code: '4.1', name: '企业一线实践胜任力', desc: '能够在乳品、食品、生物医药、生物材料等领域的企业中，承担研发工程师、工艺工程师、质量控制人员等岗位的工作任务。' },
        { code: '4.2', name: '工程设计与项目管理', desc: '能够进行生物制造工艺流程设计、生物反应器选型、生产线规划等基础工程设计工作，具备项目进度、成本与风险评估管理能力。' },
        { code: '4.3', name: '绿色制造与零废弃闭环', desc: '在工程实践中主动采取环保措施，对发酵工业废弃物进行无害化处理和资源化利用，践行“零废弃发酵”“绿色闭环”理念。' },
      ],
    },
  ]

  // Real faculty records from Inner Mongolia University School of Life Sciences public website.
  const teachers = [
    {
      id: 'morigen',
      name: '莫日根',
      initials: '莫',
      photo: 'faculty/morigen.jpg',
      title: '二级教授 · 博士生导师',
      badge: '国家级一流本科课程负责人',
      department: '遗传发育与细胞生物学系',
      accent: '#38bdf8',
      research: '细菌细胞周期分子调控、DNA 复制起始机制与分子生物学教学创新',
      courses: ['分子生物学', '基因工程', '新生研讨课 A'],
      highlights: [
        '教育部首批国家级一流本科课程《分子生物学》负责人',
        '内蒙古自治区细胞分子调控重点实验室创始人之一',
        '长期深耕国家生物学理科基地与拔尖学生培养计划 2.0 教学改革',
      ],
      source: '依据内蒙古大学生命科学学院官网公开师资信息整理',
    },
    {
      id: 'liguangpeng',
      name: '李光鹏',
      initials: '李',
      photo: 'faculty/liguangpeng.jpg',
      title: '教授 · 博士生导师',
      badge: '国家重点实验室首任主任',
      department: '生物技术与现代农学系',
      accent: '#34d399',
      research: '哺乳动物生殖调控、草原家畜种质创新、胚胎工程与生物育种制造',
      courses: ['胚胎工程与生命系统设计', '细胞工程', '创新研究'],
      highlights: [
        '省部共建草原家畜生殖调控与繁育国家重点实验室首任主任',
        '国家技术发明奖二等奖、国家自然科学二等奖获得者',
        '全国“五一”劳动奖章获得者，牵头建设 899 亩草原家畜种质创新基地',
      ],
      source: '依据内蒙古大学生命科学学院及教育部公开资料整理',
    },
    {
      id: 'xingwanjin',
      name: '邢万金',
      initials: '邢',
      photo: 'faculty/xingwanjin.jpg',
      title: '教授 · 博士生导师',
      badge: '校级卓越教学名师奖',
      department: '遗传发育与细胞生物学系',
      accent: '#818cf8',
      research: '遗传学、基因工程技术及动物分子遗传育种',
      courses: ['遗传学 B', '基因工程', '基因工程实验 B'],
      highlights: [
        '荣获内蒙古大学“卓越教学名师奖”',
        '长期主讲《遗传学》《基因工程》等国家级一流本科专业核心课程',
        '主持多项自治区级精品课程与本科教学质量工程项目',
      ],
      source: '依据内蒙古大学生命科学学院官网公开师资信息整理',
    },
    {
      id: 'huwei',
      name: '胡薇',
      initials: '胡',
      photo: 'faculty/huwei.jpg',
      title: '教授 · 博士生导师',
      badge: '微生物工程学科带头人',
      department: '微生物学与微生物工程系',
      accent: '#2dd4bf',
      research: '工业微生物代谢调控、病原与功能微生物机制、绿色生物发酵技术',
      courses: ['微生物学 B', '发酵工程', '代谢工程'],
      highlights: [
        '聚焦工业微生物底盘改造与功能菌株高效表达体系',
        '面向内蒙古乳业益生菌与生物医药发酵开展产学研协同攻关',
        '指导本科生多次在合成生物学与生命科学竞赛中获奖',
      ],
      source: '依据内蒙古大学生命科学学院官网公开师资信息整理',
    },
    {
      id: 'liangchengguang',
      name: '梁成光',
      initials: '梁',
      photo: 'faculty/liangchengguang.jpg',
      title: '教授 · 博士生导师',
      badge: '细胞与发育生物学骨干',
      department: '遗传发育与细胞生物学系',
      accent: '#a78bfa',
      research: '细胞生物学、表观遗传调控与生命系统精密设计',
      courses: ['细胞生物学 B', '表观遗传学 B', '现代生物技术仪器分析实验'],
      highlights: [
        '依托国家生命科学本科实验教学示范中心推进研究型实验教学',
        '在细胞分子调控与表观遗传领域发表多篇高水平 SCI 论文',
        '深度参与生物制造上游核心技术模块课程群建设',
      ],
      source: '依据内蒙古大学生命科学学院官网公开师资信息整理',
    },
    {
      id: 'machaomei',
      name: '马超美',
      initials: '马',
      photo: 'faculty/machaomei.jpg',
      title: '教授 · 博士生导师',
      badge: '天然产物与生物化学骨干',
      department: '生物化学与生理学系',
      accent: '#fbbf24',
      research: '天然产物化学分析、生物活性成分转化与生物医药开发',
      courses: ['生物化学 B', '天然产物分析技术', '生物药物设计与开发'],
      highlights: [
        '深耕中蒙药特色天然产物分离分析与绿色生物合成转化',
        '衔接下游生物分离与天然产物应用技术模块课程群',
        '助力自治区生物医药与功能食品产业链技术升级',
      ],
      source: '依据内蒙古大学生命科学学院官网公开师资信息整理',
    },
    {
      id: 'baoyuying',
      name: '包玉英',
      initials: '包',
      photo: 'faculty/baoyuying.jpg',
      title: '教授 · 博士生导师',
      badge: '生物化学与生理学系教授',
      department: '生物化学与生理学系',
      accent: '#f472b6',
      research: '特色微生物资源挖掘、草原生态生物活性物质与生物转化应用',
      courses: ['普通生物学 A', '生物化学 B', '生物制造概念与中试验证'],
      highlights: [
        '长期从事内蒙古特色生物资源开发与生物转化基础研究',
        '主持多项国家自然科学基金及自治区重大科技专项',
        '深度参与本科生创新研究与科研实训指导工作',
      ],
      source: '依据内蒙古大学生命科学学院官网公开师资信息整理',
    },
    {
      id: 'wangyingchun',
      name: '王迎春',
      initials: '王',
      photo: 'faculty/wangyingchun.jpg',
      title: '教授 · 博士生导师',
      badge: '牧草与特色作物生物学骨干',
      department: '生物化学与生理学系',
      accent: '#fb7185',
      research: '特色植物抗逆分子机制、次生代谢物合成调控与绿色生物制造',
      courses: ['代谢工程', '天然产物分析技术实验', '创新创业基础'],
      highlights: [
        '依托牧草与特色作物生物学教育部重点实验室开展代谢通路研究',
        '推动特色植物次生代谢物异源合成与高值化利用',
        '指导本科生多次获全国大学生生命科学竞赛一等奖',
      ],
      source: '依据内蒙古大学生命科学学院官网公开师资信息整理',
    },
  ]

  // Authentic courses from the supplied 生物制造专业教学计划表 (pages 10-13)
  const courses = [
    {
      code: '2315250250',
      name: '生物化学 B',
      category: '专业核心课',
      credits: '4.0 学分',
      hours: '64 学时',
      semester: '第 2 学年秋',
      level: '自治区级精品课程',
      teacher: '马超美 / 包玉英 团队',
      description: '系统讲授蛋白质、核酸、酶催化动力学及细胞代谢网络，为下游代谢工程与酶工程奠定分子基础。',
      tags: ['核心必修', '配套实验 1.5 学分', '双一流学科核心'],
      direction: 'core',
      cover: 'courses/cover-biochemistry.jpg',
      learners: '1.8万+',
    },
    {
      code: '2315260800',
      name: '基因工程',
      category: '上游核心技术',
      credits: '2.0 学分',
      hours: '32 学时',
      semester: '第 3 学年春',
      level: '国家级一流课程依托',
      teacher: '莫日根 / 邢万金 团队',
      description: '涵盖工具酶、载体构建、重组 DNA 表达与工程菌株改造，配套 48 学时《基因工程实验 B》。',
      tags: ['上游核心', '配套实验 1.5 学分', '研究型教学'],
      direction: 'upstream',
      cover: 'courses/cover-genetic-engineering.jpg',
      learners: '1.4万+',
    },
    {
      code: '2515270020',
      name: '智能基因编辑与合成生物学',
      category: '上游核心技术',
      credits: '2.0 学分',
      hours: '32 学时',
      semester: '第 3 学年秋',
      level: '前沿特色示范课',
      teacher: '生命科学学院合成生物学团队',
      description: '聚焦 CRISPR 精准编辑、基因线路设计与 AI 辅助蛋白/底盘细胞构建，打造生物制造“芯片”能力。',
      tags: ['合成生物学', 'AI+生物', '前沿模块'],
      direction: 'upstream',
      cover: 'courses/cover-gene-editing-synbio.jpg',
      learners: '8,640',
    },
    {
      code: '2315250270',
      name: '微生物学 B',
      category: '专业核心课',
      credits: '3.0 学分',
      hours: '48 学时',
      semester: '第 1 学年春',
      level: '专业核心精品课',
      teacher: '胡薇 / 微生物工程系团队',
      description: '解析工业微生物形态、生理代谢、菌种选育与生态规律，衔接乳业益生菌与发酵制药产业需求。',
      tags: ['核心必修', '配套实验 1.5 学分', '产教衔接'],
      direction: 'core',
      cover: 'courses/cover-microbiology.jpg',
      learners: '1.2万+',
    },
    {
      code: '2515270100',
      name: '发酵工程与绿色制造技术',
      category: '中游规模生产',
      credits: '4.0 学分',
      hours: '64 学时',
      semester: '第 2-3 学年',
      level: '产教融合示范课',
      teacher: '胡薇 / 企业联合导师团队',
      description: '融合《发酵工程》《发酵工程实验》与《发酵工程绿色制造技术》，贯穿工艺放大、过程控制与“零废弃发酵”闭环。',
      tags: ['中游放大量产', '绿色闭环', '校企共建'],
      direction: 'midstream',
      cover: 'courses/cover-fermentation.jpg',
      learners: '9,320',
    },
    {
      code: '2515270070',
      name: '生物反应器设计与优化',
      category: '中游规模生产',
      credits: '2.0 学分',
      hours: '32 学时',
      semester: '第 3 学年春',
      level: '工程实践特色课',
      teacher: '生物过程工程教学团队',
      description: '训练气升式、搅拌式等生物反应器传质传热计算、选型优化与中试放大生产线规划能力。',
      tags: ['反应器选型', '中试放大', '工程设计'],
      direction: 'midstream',
      cover: 'courses/cover-bioreactor.jpg',
      learners: '5,180',
    },
    {
      code: '2315250280',
      name: '遗传学 B',
      category: '专业核心课',
      credits: '3.0 学分',
      hours: '48 学时',
      semester: '第 3 学年秋',
      level: '自治区级精品课程',
      teacher: '邢万金 团队',
      description: '系统掌握经典遗传、分子遗传与表观遗传规律，支撑优良菌种诱变筛选与动植物种质创新。',
      tags: ['核心必修', '配套实验 1.5 学分', '名师主讲'],
      direction: 'core',
      cover: 'courses/cover-genetics.jpg',
      learners: '1.1万+',
    },
    {
      code: '2515270140',
      name: '生物药物设计与开发',
      category: '下游应用与跨专业',
      credits: '2.0 学分',
      hours: '32 学时',
      semester: '第 3 学年春',
      level: '产业导向方向课',
      teacher: '马超美 / 生物医药联合团队',
      description: '面向重组蛋白、疫苗与天然产物活性药物，覆盖靶点发现、GMP 质控与精准智能递药全流程。',
      tags: ['生物医药', 'GMP 规范', '金宇/联邦对接'],
      direction: 'downstream',
      cover: 'courses/cover-biopharma.jpg',
      learners: '6,490',
    },
    {
      code: '2515270180',
      name: '生物制造与智能控制',
      category: '下游应用与跨专业',
      credits: '2.0 学分',
      hours: '32 学时',
      semester: '第 3 学年秋',
      level: '学科交叉创新课',
      teacher: '智能生物过程交叉团队',
      description: '融合 Python 程序设计、生物信息学与过程自动化传感技术，实现发酵在线监测与智能调控。',
      tags: ['智能制造', '跨专业融合', '数字化工艺'],
      direction: 'downstream',
      cover: 'courses/cover-intelligent-control.jpg',
      learners: '7,210',
    },
    {
      code: '2515270220',
      name: '代谢工程',
      category: '上游核心技术',
      credits: '2.0 学分',
      hours: '32 学时',
      semester: '第 3 学年春',
      level: '上游核心骨干课',
      teacher: '王迎春 / 合成生物学团队',
      description: '系统讲授代谢通量平衡分析、限速酶定向改造、辅因子再生及细胞工厂高产途径构建。',
      tags: ['代谢通量', '菌株高产', '上游核心'],
      direction: 'upstream',
      cover: 'courses/cover-metabolic-engineering.jpg',
      learners: '5,860',
    },
    {
      code: '1915260340',
      name: '生物分离工程',
      category: '下游应用与跨专业',
      credits: '2.0 学分',
      hours: '32 学时',
      semester: '第 2 学年春',
      level: '工程转化核心课',
      teacher: '马超美 / 生物过程团队',
      description: '覆盖发酵液预处理、膜超滤浓缩、离子交换与亲和层析纯化及结晶干燥收率优化。',
      tags: ['层析纯化', '膜分离', '下游工艺'],
      direction: 'downstream',
      cover: 'courses/cover-bioseparation.jpg',
      learners: '4,950',
    },
    {
      code: '2515270150',
      name: '生物制品质量控制',
      category: '下游应用与跨专业',
      credits: '2.0 学分',
      hours: '32 学时',
      semester: '第 3 学年春',
      level: '行业合规特色课',
      teacher: '生物医药联合导师团队',
      description: '围绕 GMP 规范、内毒素与纯度检测、稳定性留样及放行标准，对接疫苗与生物药企业 QA/QC 岗位。',
      tags: ['GMP 规范', 'QA/QC', '生物安全'],
      direction: 'downstream',
      cover: 'courses/cover-quality-control.svg',
      learners: '4,320',
    },
  ]

  // Course-group graph data for 学习中心 -> 共建课程群图谱
  const courseGroups = [
    {
      id: 'cg-core',
      name: '生命科学基础与核心课程群',
      credits: '26.5 学分 · 11 门',
      color: '#38bdf8',
      lead: '莫日根 / 邢万金 / 梁成光',
      summary: '筑牢分子生物学、生物化学、微生物学、细胞生物学、遗传学与仪器分析底座，支撑“厚基础”培养要求。',
      courses: [
        { code: '2315250290', name: '普通生物学 A', credits: '4.0', semester: '1秋', points: ['生命大分子结构', '原核与真核细胞演化', '生态与系统生物学'] },
        { code: '2315250250', name: '生物化学 B', credits: '4.0', semester: '2秋', points: ['酶催化动力学', '糖脂氨基酸代谢网络', '核酸复制与转录调控'] },
        { code: '2315250270', name: '微生物学 B', credits: '3.0', semester: '1春', points: ['工业微生物类群', '微生物营养与代谢', '菌种保藏与诱变育种'] },
        { code: '2315250260', name: '细胞生物学 B', credits: '3.0', semester: '2春', points: ['生物膜跨膜转运', '细胞信号转导', '细胞周期与分化调控'] },
        { code: '2315250280', name: '遗传学 B', credits: '3.0', semester: '3秋', points: ['基因连锁与重组', '原核/真核表达调控', '群体遗传与育种策略'] },
        { code: '2315270410', name: '仪器分析', credits: '2.0', semester: '3秋', points: ['液相/气相色谱分离', '质谱与波谱结构解析', '生物样品定量表征'] },
      ],
    },
    {
      id: 'cg-upstream',
      name: '上游核心技术课程群',
      credits: '17.0 学分 · 9 门',
      color: '#818cf8',
      lead: '莫日根 / 李光鹏 / 梁成光',
      summary: '聚焦基因编辑、合成生物学、代谢工程、蛋白质智能设计与底盘细胞构建，突破生物制造上游“卡脖子”核心元件。',
      courses: [
        { code: '2315260800', name: '基因工程', credits: '2.0', semester: '3春', points: ['载体与表达元件设计', '同源重组与分子克隆', '外源蛋白高效表达'] },
        { code: '2515270020', name: '智能基因编辑与合成生物学', credits: '2.0', semester: '3秋', points: ['CRISPR-Cas 编辑系统', '人工基因线路设计', '细胞工厂模块组装'] },
        { code: '2515270220', name: '代谢工程', credits: '2.0', semester: '3春', points: ['代谢通量平衡分析', '限速酶改造与途径优化', '辅因子再生调控'] },
        { code: '2515270030', name: '蛋白质智能设计', credits: '1.5', semester: '3秋', points: ['蛋白质结构预测', '酶定向进化与理性改造', '热稳定性与催化活性提升'] },
        { code: '2515270040', name: '底盘细胞设计', credits: '1.5', semester: '3秋', points: ['大肠杆菌/酵母底盘精简', '耐受性增强与鲁棒性改造', '异源途径适配'] },
        { code: '1915261100', name: '胚胎工程与生命系统设计', credits: '2.0', semester: '3春', points: ['哺乳动物胚胎操作', '种质资源分子设计', '特色生物系统构建'] },
      ],
    },
    {
      id: 'cg-midstream',
      name: '中游规模生产技术课程群',
      credits: '13.5 学分 · 7 门',
      color: '#34d399',
      lead: '胡薇 / 产教联合工程团队',
      summary: '打通实验室小试到工业中试与规模化发酵生产的关键瓶颈，强化生物反应器选型、过程自动化控制与绿色闭环制造。',
      courses: [
        { code: '2515270060', name: '生物制造概念与中试验证', credits: '2.0', semester: '3春', points: ['工艺技术经济评估', '中试放大关键参数', '批次稳定性验证'] },
        { code: '2515270070', name: '生物反应器设计与优化', credits: '2.0', semester: '3春', points: ['溶氧与传质系数计算', '搅拌剪切与流体仿真', '反应器放大准则'] },
        { code: '2515270080', name: '过程控制与自动化', credits: '2.0', semester: '3春', points: ['pH/DO/温度在线闭环控制', '补料分批动态策略', 'PAT 过程分析技术'] },
        { code: '2515270090', name: '生物过程模拟与放大', credits: '2.0', semester: '3春', points: ['发酵动力学建模', '数字孪生工艺仿真', '放大偏差诊断与校正'] },
        { code: '2515270100', name: '发酵工程', credits: '2.0', semester: '2春/3春', points: ['种子扩大培养工艺', '灭菌与染菌防控', '高密度发酵调控'] },
        { code: '2515270120', name: '发酵工程绿色制造技术', credits: '2.0', semester: '3春', points: ['发酵废水/废渣资源化', '零废弃发酵工艺设计', '碳足迹核算与双碳减排'] },
      ],
    },
    {
      id: 'cg-downstream',
      name: '下游应用与智能跨专业课程群',
      credits: '24.5 学分 · 14 门',
      color: '#f59e0b',
      lead: '马超美 / 跨学科智能团队',
      summary: '面向乳品食品、动物疫苗、生物医药与生物材料终端应用，融合分离纯化、GMP 质控、生物信息学与智能控制。',
      courses: [
        { code: '1915260340', name: '生物分离工程', credits: '2.0', semester: '2春', points: ['膜过滤与超滤浓缩', '层析纯化工艺优化', '结晶干燥与收率提升'] },
        { code: '2315280470', name: '免疫生物技术', credits: '1.5', semester: '2春', points: ['抗原抗体制备技术', '重组疫苗设计与评价', '免疫检测质量控制'] },
        { code: '2515270140', name: '生物药物设计与开发', credits: '2.0', semester: '3春', points: ['生物大分子成药性评价', '临床前工艺规范', '靶向递药系统设计'] },
        { code: '2515270150', name: '生物制品质量控制', credits: '2.0', semester: '3春', points: ['GMP 质量管理体系', '内毒素与纯度检测标准', '稳定性与留样放行'] },
        { code: '2315260660', name: '生物信息', credits: '2.0', semester: '3春', points: ['多组学序列比对', '基因注释与通路富集', '菌株基因组挖掘'] },
        { code: '2515270180', name: '生物制造与智能控制', credits: '2.0', semester: '3秋', points: ['Python 工艺数据分析', '发酵过程软测量建模', '智能工厂协同控制'] },
      ],
    },
  ]

  // Co-built Course Cluster Graph (共建课程群图谱) — 3-tier Course -> Knowledge Module -> Knowledge Point hierarchy
  // Grounded in Inner Mongolia University Bio-Manufacturing teaching plan (《生物制造专业教学计划表》)
  const courseClusterGraph = {
    courses: [
      {
        id: 'cc-biochem',
        code: '2315250250',
        name: '生物化学 B',
        color: '#4e73ff',
        halo: '#a5bfff',
        hull: 'rgba(176, 206, 255, 0.36)',
        modules: [
          { id: 'm-bc-1', name: '蛋白质结构与功能', points: ['氨基酸理化性质', '空间构象与折叠', '变构调节机制'] },
          { id: 'm-bc-2', name: '酶催化动力学', points: ['米氏方程与动力学', '可逆与不可逆抑制', '催化机制与活性中心'] },
          { id: 'm-bc-3', name: '糖代谢网络', points: ['糖酵解途径', '三羧酸循环', '磷酸戊糖途径'] },
          { id: 'm-bc-4', name: '脂质与氨基酸代谢', points: ['脂肪酸β-氧化', '转氨基与脱氨基', '尿素循环与氮平衡'] },
          { id: 'm-bc-5', name: '生物氧化与能量偶联', points: ['电子传递链', '氧化磷酸化', '质子动力势'] },
          { id: 'm-bc-6', name: '核酸代谢与表达', points: ['DNA半保留复制', '转录与剪接加工', '翻译与密码子调控'] },
        ],
      },
      {
        id: 'cc-micro',
        code: '2315250270',
        name: '微生物学 B',
        color: '#32b8e8',
        halo: '#99e3fb',
        hull: 'rgba(153, 227, 251, 0.32)',
        modules: [
          { id: 'm-mi-1', name: '工业微生物类群', points: ['细菌与放线菌', '酵母与丝状真菌', '噬菌体防控机制'] },
          { id: 'm-mi-2', name: '微生物营养与代谢', points: ['碳氮源与生长因子', '初级与次级代谢', '能量代谢与发酵型'] },
          { id: 'm-mi-3', name: '微生物生长与控制', points: ['生长曲线与动力学', '连续培养与恒化器', '灭菌与消毒原理'] },
          { id: 'm-mi-4', name: '微生物遗传与育种', points: ['自然选育与诱变', '原生质体融合', '菌种复壮与保藏'] },
          { id: 'm-mi-5', name: '工业益生菌与应用', points: ['乳酸菌耐受机制', '草原特色菌种挖掘', '微生态制剂制备'] },
        ],
      },
      {
        id: 'cc-gene',
        code: '2315260800',
        name: '基因工程',
        color: '#6366f1',
        halo: '#b4b8ff',
        hull: 'rgba(180, 184, 255, 0.30)',
        modules: [
          { id: 'm-ge-1', name: '工具酶与DNA操作', points: ['限制性内切酶', 'DNA连接酶与聚合酶', 'PCR扩增与定点突变'] },
          { id: 'm-ge-2', name: '克隆与表达载体', points: ['质粒载体元件', '噬菌体与人工染色体', '启动子与RBS元件'] },
          { id: 'm-ge-3', name: '重组DNA构建策略', points: ['同源重组克隆', 'Golden Gate组装', '电转化与感受态制备'] },
          { id: 'm-ge-4', name: '外源蛋白表达系统', points: ['大肠杆菌包涵体复性', '毕赤酵母分泌表达', '哺乳动物细胞表达'] },
          { id: 'm-ge-5', name: '重组体筛选与鉴定', points: ['抗性与蓝白斑筛选', '菌落PCR与测序验证', 'Western Blot检测'] },
        ],
      },
      {
        id: 'cc-synbio',
        code: '2515270020',
        name: '智能基因编辑与合成生物学',
        color: '#5080ff',
        halo: '#a9c4ff',
        hull: 'rgba(169, 196, 255, 0.34)',
        modules: [
          { id: 'm-sy-1', name: 'CRISPR基因编辑', points: ['Cas9靶向切割机制', '单碱基与引导编辑', '脱靶评估与sgRNA设计'] },
          { id: 'm-sy-2', name: '合成生物元件标准', points: ['生物砖与启动子库', '核糖体开关调控', '终止子与绝缘子设计'] },
          { id: 'm-sy-3', name: '人工基因线路设计', points: ['拨动开关与振荡器', '逻辑门信号传导', '群体感应动态调控'] },
          { id: 'm-sy-4', name: '底盘细胞与蛋白设计', points: ['最小基因组底盘', 'AI蛋白质结构预测', '酶热稳定性理性改造'] },
          { id: 'm-sy-5', name: '细胞工厂构建测试', points: ['DBTL循环迭代', '高通量液滴筛选', '多基因通路模块组装'] },
        ],
      },
      {
        id: 'cc-metab',
        code: '2515270220',
        name: '代谢工程',
        color: '#22b8cf',
        halo: '#99e9f2',
        hull: 'rgba(153, 233, 242, 0.30)',
        modules: [
          { id: 'm-me-1', name: '代谢网络重构', points: ['基因组尺度代谢模型', '化学计量矩阵构建', '中心碳代谢流分配'] },
          { id: 'm-me-2', name: '通量分析与预测', points: ['通量平衡分析FBA', '13C同位素示踪', '代谢控制分析MCA'] },
          { id: 'm-me-3', name: '限速步骤与途径强化', points: ['瓶颈酶过表达', '竞争支路敲除', '异源合成通路引入'] },
          { id: 'm-me-4', name: '辅因子与能量平衡', points: ['NADH/NADPH再生', 'ATP供给与消耗匹配', '氧化还原稳态调控'] },
          { id: 'm-me-5', name: '动态调控与鲁棒性', points: ['产物反馈抑制解除', '代谢物生物传感器', '底物共利用与耐毒性'] },
        ],
      },
      {
        id: 'cc-ferm',
        code: '2515270100',
        name: '发酵工程',
        color: '#26b692',
        halo: '#9be7d2',
        hull: 'rgba(155, 231, 210, 0.30)',
        modules: [
          { id: 'm-fe-1', name: '培养基与灭菌工艺', points: ['碳氮比与配方优化', '培养基连消工艺', '空气过滤除菌系统'] },
          { id: 'm-fe-2', name: '种子扩大培养', points: ['摇瓶与多级种子罐', '接种量与种龄控制', '菌体活力与形态监控'] },
          { id: 'm-fe-3', name: '发酵动力学与操作', points: ['分批与补料分批发酵', '高密度发酵策略', '底物抑制与流加调控'] },
          { id: 'm-fe-4', name: '过程参数监测调控', points: ['溶氧DO与通气搅拌', '温度pH与泡沫控制', '染菌诊断与应急处置'] },
          { id: 'm-fe-5', name: '绿色发酵与零废弃', points: ['发酵副产物资源化', '废水厌氧产沼回用', '碳足迹与双碳核算'] },
        ],
      },
      {
        id: 'cc-reactor',
        code: '2515270070',
        name: '生物反应器设计与优化',
        color: '#3b82f6',
        halo: '#9ec5fe',
        hull: 'rgba(158, 197, 254, 0.32)',
        modules: [
          { id: 'm-re-1', name: '反应器构型与选型', points: ['机械搅拌式反应器', '气升与鼓泡塔反应器', '固定化细胞反应器'] },
          { id: 'm-re-2', name: '传质与传热工程', points: ['体积传质系数kLa', '氧传递速率OTR测定', '发酵热衡算与换热'] },
          { id: 'm-re-3', name: '流体力学与剪切', points: ['搅拌桨型与功耗准数', 'CFD流场混合仿真', '细胞剪切敏感保护'] },
          { id: 'm-re-4', name: '中试放大准则', points: ['几何与功率相似放大', '等kLa与等溶氧放大', '中试偏差诊断校正'] },
        ],
      },
      {
        id: 'cc-sep',
        code: '1915260340',
        name: '生物分离工程与质量控制',
        color: '#7c6cf2',
        halo: '#c4bdfa',
        hull: 'rgba(196, 189, 250, 0.30)',
        modules: [
          { id: 'm-se-1', name: '预处理与细胞破壁', points: ['絮凝沉淀与离心过滤', '高压均质细胞破碎', '微滤澄清与除菌'] },
          { id: 'm-se-2', name: '膜分离与浓缩技术', points: ['超滤与纳滤膜分离', '切向流过滤通量控制', '膜污染清洗与再生'] },
          { id: 'm-se-3', name: '层析纯化工艺', points: ['离子交换层析', '亲和与疏水层析', '凝胶过滤脱盐精制'] },
          { id: 'm-se-4', name: '结晶干燥与收率', points: ['等电点与溶剂结晶', '真空冷冻干燥曲线', '多步收率与活性保持'] },
          { id: 'm-se-5', name: 'GMP规范与质量放行', points: ['内毒素与宿主蛋白检测', '高效液相纯度表征', '稳定性留样与QA放行'] },
        ],
      },
    ],
    crossLinks: [
      { from: 'm-bc-6', to: 'm-ge-1' },
      { from: 'm-bc-2', to: 'm-sy-4' },
      { from: 'm-bc-3', to: 'm-me-1' },
      { from: 'm-mi-4', to: 'm-sy-1' },
      { from: 'm-mi-3', to: 'm-fe-2' },
      { from: 'm-ge-3', to: 'm-sy-2' },
      { from: 'm-ge-4', to: 'm-se-3' },
      { from: 'm-sy-5', to: 'm-me-3' },
      { from: 'm-me-2', to: 'm-fe-3' },
      { from: 'm-fe-4', to: 'm-re-2' },
      { from: 'm-re-4', to: 'm-fe-3' },
      { from: 'm-fe-5', to: 'm-se-1' },
    ],
  }

  // 8-layer panorama model for MajorPanoramaRelations (内蒙古大学 生物制造专业全景图谱)
  // Grounded in 《生物制造专业人才培养方案》与《生物制造专业教学计划表》（5 产业链、15 产业环节、7 岗位群 25 岗位、20 项细分培养目标、12 项毕业要求指标点、60 门课程、多目标与细粒度知识点网络）
  function buildPanoramaModel() {
    const nodes = []
    const edges = []
    const nodeIds = new Set()
    const edgeKeys = new Set()
    const addNode = (id, layer, label, detail, extra) => {
      if (nodeIds.has(id)) return
      nodeIds.add(id)
      nodes.push(Object.assign({ id, layer, label, detail }, extra))
    }
    const connect = (from, to) => {
      if (!nodeIds.has(from) || !nodeIds.has(to)) return
      const key = `${from}->${to}`
      if (edgeKeys.has(key)) return
      edgeKeys.add(key)
      edges.push({ from, to })
    }

    // Layer 0: 产业链 (5 — 衔接《生物制造专业人才培养方案》医药、食品、化工、农业、能源环保产业布局)
    const chains = [
      { id: 'ch-dairy', label: '绿色乳业与食品生物制造链', detail: '服务呼和浩特“中国乳都”千亿级乳业集群，聚焦益生菌国产化、功能发酵乳制品及食品配料绿色生物合成。' },
      { id: 'ch-pharma', label: '生物医药与动物疫苗制造链', detail: '面向重组蛋白药物、新型动物疫苗与生物发酵原料药制造，对接呼和浩特生物医药与动物生物制品产业集群。' },
      { id: 'ch-green', label: '生物基材料与绿色化工链', detail: '服务国家“双碳”战略与生物基化学品升级，推进可降解生物材料、中蒙药天然产物绿色合成与生物转化。' },
      { id: 'ch-agro', label: '草原农牧种质与生物农业链', detail: '依托内蒙古草原畜牧与特色作物资源，发展家畜种质创新、饲用微生态制剂与绿色生物育种制造。' },
      { id: 'ch-eco', label: '生物能源与数智环保制造链', detail: '聚焦高密度发酵放大、智能过程控制、非粮生物质转化与“零废弃发酵”绿色闭环工艺体系。' },
    ]
    chains.forEach(c => addNode(c.id, 0, c.label, c.detail))

    // Layer 1: 产业环节 (15 — 每条产业链细分 2–4 个关键环节)
    const segments = [
      { id: 'seg-probiotic', label: '益生菌挖掘与发酵剂开发', detail: '草原传统发酵乳微生物资源挖掘、耐酸耐胆盐益生菌驯化与直投式发酵剂制备。', chains: ['ch-dairy'] },
      { id: 'seg-dairy-ing', label: '功能乳品与营养配料合成', detail: '母乳低聚糖、乳铁蛋白与功能寡糖等高值食品配料生物合成工艺开发。', chains: ['ch-dairy', 'ch-green'] },
      { id: 'seg-food-enz', label: '食品工业酶制剂绿色催化', detail: '乳糖酶、凝乳酶及食品加工专用酶的定向改造与连续固定化催化应用。', chains: ['ch-dairy'] },
      { id: 'seg-gene', label: '基因编辑与合成元件创制', detail: 'CRISPR 精准编辑、标准化生物元件库、人工基因线路与底盘基因组重构。', chains: ['ch-pharma', 'ch-green'] },
      { id: 'seg-vaccine', label: '重组蛋白与动物疫苗研发', detail: '动物细胞悬浮培养、重组蛋白/单抗及新型兽用疫苗抗原工艺开发。', chains: ['ch-pharma'] },
      { id: 'seg-sep', label: '生物分离纯化与制剂精制', detail: '发酵液预处理、切向流膜浓缩、多模式层析纯化、结晶冻干与活性保护。', chains: ['ch-pharma', 'ch-dairy'] },
      { id: 'seg-gmp', label: '生物制品 GMP 质控与合规', detail: '洁净环境监测、理化杂质谱与无菌检定、GMP 工艺验证及合规放行管理。', chains: ['ch-pharma'] },
      { id: 'seg-enzyme', label: '酶分子设计与细胞工厂构建', detail: 'AI 蛋白质结构预测、工业酶理性改造、代谢通量优化与高产细胞工厂构建。', chains: ['ch-green', 'ch-pharma'] },
      { id: 'seg-biomat', label: '生物基单体与可降解材料', detail: '有机酸、氨基酸单体发酵合成及 PHA/PLA 生物可降解医用与包装材料制造。', chains: ['ch-green'] },
      { id: 'seg-natural', label: '中蒙药天然产物生物转化', detail: '特色植物萜类、黄酮等活性成分通路解析、异源合成与绿色精制提取。', chains: ['ch-green', 'ch-agro'] },
      { id: 'seg-germplasm', label: '草原家畜种质与胚胎工程', detail: '哺乳动物生殖调控、胚胎操作与分子标记辅助育种等特色种质创新环节。', chains: ['ch-agro'] },
      { id: 'seg-bioagro', label: '饲用微生态与生物农业制剂', detail: '青贮乳酸菌发酵剂、饲用微生态制剂与微生物菌肥绿色生物农业生产。', chains: ['ch-agro', 'ch-dairy'] },
      { id: 'seg-ferm', label: '反应器设计与高密度发酵', detail: '搅拌与气升式反应器选型计算、气液传质优化、补料分批与高密度发酵运行。', chains: ['ch-eco', 'ch-dairy', 'ch-pharma'] },
      { id: 'seg-scale', label: '中试放大与过程智能控制', detail: '实验室小试到中试比例放大、PAT 在线传感、数字孪生与多变量闭环自控。', chains: ['ch-eco', 'ch-pharma'] },
      { id: 'seg-zero', label: '零废弃发酵与碳足迹治理', detail: '非粮生物质糖化发酵、菌渣与废水资源化利用及全生命周期碳足迹核算。', chains: ['ch-eco', 'ch-green', 'ch-agro'] },
    ]
    segments.forEach(s => {
      addNode(s.id, 1, s.label, s.detail)
      s.chains.forEach(ch => connect(ch, s.id))
    })

    // Layer 2: 岗位（7 大岗位群 · 25 个专业岗位）
    const jobGroupClusters = [
      {
        id: 'grp-rd',
        label: '菌种与合成研发岗位群',
        detail: '面向乳品益生菌、合成生物与工业酶研发团队，覆盖菌种选育、基因编辑与细胞工厂构建岗位。',
        segments: ['seg-probiotic', 'seg-gene', 'seg-enzyme'],
        jobs: [
          { id: 'job-strain', label: '工业菌种与益生菌研发工程师', detail: '承担特色工业菌株分离筛选、耐受驯化、诱变育种及菌种库保藏复壮。', goals: ['goal:2', 'goal:3', 'goal:6'] },
          { id: 'job-synbio', label: '合成生物与基因编辑工程师', detail: '负责基因载体组装、CRISPR 精准编辑、人工基因线路及高产底盘细胞构建。', goals: ['goal:4', 'goal:6', 'goal:7'] },
          { id: 'job-metab', label: '代谢工程与底盘构建工程师', detail: '开展基因组尺度代谢网络建模、限速途径强化、支路敲除与辅因子平衡优化。', goals: ['goal:3', 'goal:4', 'goal:7'] },
          { id: 'job-protein', label: '蛋白质工程与酶改造工程师', detail: '开展工业酶结构解析、定点饱和突变、定向进化及热稳定性与活性优化。', goals: ['goal:2', 'goal:4', 'goal:7'] },
        ],
      },
      {
        id: 'grp-ferm',
        label: '发酵与过程工程岗位群',
        detail: '面向乳品食品与生物制药中试车间及规模发酵产线，覆盖培养基优化、中试放大与过程自控岗位。',
        segments: ['seg-dairy-ing', 'seg-ferm', 'seg-scale'],
        jobs: [
          { id: 'job-ferm', label: '发酵工艺与培养基优化工程师', detail: '负责工业培养基配方寻优、多级种子扩培、高密度补料发酵及染菌防控。', goals: ['goal:3', 'goal:8', 'goal:16'] },
          { id: 'job-pilot', label: '中试放大与工艺转化工程师', detail: '打通实验室小试到中试车间比例放大、批次稳定性验证与技术经济核算。', goals: ['goal:8', 'goal:10', 'goal:17'] },
          { id: 'job-reactor', label: '生物反应器设计与选型工程师', detail: '承担搅拌与气升式反应器传质传热核算、选型优化与生产线工艺规划。', goals: ['goal:1', 'goal:8', 'goal:17'] },
          { id: 'job-ctrl', label: '过程自动化与 PAT 自控工程师', detail: '配置溶氧、pH 与尾气在线传感回路、PAT 光谱软测量及 ISA-88 批控制程序。', goals: ['goal:5', 'goal:8', 'goal:17'] },
        ],
      },
      {
        id: 'grp-sep',
        label: '分离纯化与制剂岗位群',
        detail: '面向生物药、酶制剂与天然产物下游精制，覆盖膜分离、层析纯化与冻干制剂岗位。',
        segments: ['seg-food-enz', 'seg-sep', 'seg-natural'],
        jobs: [
          { id: 'job-sep', label: '生物分离与膜纯化工艺工程师', detail: '负责细胞破碎澄清、切向流超滤膜浓缩及下游工艺收率提升优化。', goals: ['goal:1', 'goal:9', 'goal:16'] },
          { id: 'job-chrom', label: '层析精制与蛋白复性工程师', detail: '开发亲和、离子交换与疏水多步层析工艺及包涵体复性高纯度精制方案。', goals: ['goal:2', 'goal:9', 'goal:10'] },
          { id: 'job-form', label: '冻干制剂与无菌灌装工程师', detail: '制定生物活性物质结晶、真空冷冻干燥曲线与无菌制剂稳定化工艺。', goals: ['goal:9', 'goal:12', 'goal:16'] },
          { id: 'job-nat', label: '天然产物提取与转化工程师', detail: '面向中蒙药与食品功能配料开展高效提取分离、酶法转化与成分定量表征。', goals: ['goal:2', 'goal:9', 'goal:15'] },
        ],
      },
      {
        id: 'grp-pharma',
        label: '生物医药与疫苗开发岗位群',
        detail: '面向生物医药、重组抗体与动物疫苗企业，覆盖细胞培养、药学开发与工艺验证岗位。',
        segments: ['seg-vaccine', 'seg-biomat'],
        jobs: [
          { id: 'job-mab', label: '重组蛋白与抗体开发工程师', detail: '承担靶点发现、CHO 工程细胞株筛选及重组蛋白与抗体临床前工艺开发。', goals: ['goal:2', 'goal:6', 'goal:16'] },
          { id: 'job-vac', label: '动物疫苗与细胞培养工程师', detail: '负责无血清悬浮细胞放大、病毒抗原培养收获与动物疫苗工艺稳定化生产。', goals: ['goal:6', 'goal:8', 'goal:16'] },
          { id: 'job-cmc', label: 'CMC 工艺验证与注册专员', detail: '开展关键质量属性表征、三批工艺性能确认及 IND/NDA 药学注册申报。', goals: ['goal:11', 'goal:12', 'goal:18', 'goal:19'] },
        ],
      },
      {
        id: 'grp-qc',
        label: '质量控制与合规管理岗位群',
        detail: '面向生物制品、乳品与食品质量体系，覆盖理化检验、无菌检测、QA 保证与生物安全合规岗位。',
        segments: ['seg-gmp', 'seg-sep'],
        jobs: [
          { id: 'job-qc', label: '生物制品 QC 理化分析工程师', detail: '运用高效液相、质谱与电泳开展纯度、宿主蛋白残留及杂质谱定量放行检验。', goals: ['goal:6', 'goal:11', 'goal:12'] },
          { id: 'job-microqc', label: '微生物与无菌检验工程师', detail: '执行洁净室环境监测、无菌检验、支原体及内毒素生物安全性放行检测。', goals: ['goal:3', 'goal:11', 'goal:12'] },
          { id: 'job-qa', label: 'GMP 质量保证（QA）工程师', detail: '维护 GMP 质量管理体系、电子批记录审计、偏差 CAPA 调查与产品放行审核。', goals: ['goal:11', 'goal:12', 'goal:18'] },
          { id: 'job-biosafe', label: '生物安全与法规合规专员', detail: '落实生物安全法、实验伦理审查、工程菌台账溯源与知识产权合规管理。', goals: ['goal:11', 'goal:12', 'goal:13', 'goal:19'] },
        ],
      },
      {
        id: 'grp-ai',
        label: '数智生物与信息分析岗位群',
        detail: '面向生物信息计算与智能生物工厂升级，覆盖多组学分析、AI 蛋白设计与数字孪生岗位。',
        segments: ['seg-gene', 'seg-enzyme', 'seg-scale'],
        jobs: [
          { id: 'job-bioinfo', label: '生物信息与多组学分析工程师', detail: '开展基因组拼接注释、RNA-seq 差异分析、次级代谢基因簇挖掘与通路建模。', goals: ['goal:5', 'goal:10', 'goal:19'] },
          { id: 'job-aipro', label: 'AI 蛋白设计与计算生物工程师', detail: '融合深度学习蛋白折叠预测与机器学习定向进化模型加速酶元件理性设计。', goals: ['goal:4', 'goal:5', 'goal:20'] },
          { id: 'job-twin', label: '生物制造数据与数字孪生工程师', detail: '基于 Python 时序建模、贝叶斯优化与数字孪生仿真实现智能工厂协同决策。', goals: ['goal:5', 'goal:10', 'goal:18', 'goal:20'] },
        ],
      },
      {
        id: 'grp-green',
        label: '绿色制造与农牧种质岗位群',
        detail: '面向绿色低碳生物制造与内蒙古农牧种质创新，覆盖资源化利用、减碳评估与生物育种岗位。',
        segments: ['seg-biomat', 'seg-germplasm', 'seg-bioagro', 'seg-zero'],
        jobs: [
          { id: 'job-carbon', label: '绿色发酵与副产物资源化工程师', detail: '负责清洁发酵节水回用、菌渣单细胞蛋白高值转化与废水厌氧产沼工程。', goals: ['goal:14', 'goal:15', 'goal:17'] },
          { id: 'job-lca', label: '环保减碳与 LCA 评估工程师', detail: '开展生物制造全生命周期评价、ISO 14067 碳足迹核算与绿色工艺降碳设计。', goals: ['goal:13', 'goal:14', 'goal:19', 'goal:20'] },
          { id: 'job-breed', label: '种质创新与生物农业研发工程师', detail: '承担草原家畜胚胎工程、分子标记育种及饲用微生态制剂产业化开发。', goals: ['goal:13', 'goal:15', 'goal:16', 'goal:20'] },
        ],
      },
    ]
    const jobEntries = []
    jobGroupClusters.forEach(cluster => {
      addNode(
        cluster.id,
        2,
        cluster.label,
        `${cluster.detail} 包含岗位：${cluster.jobs.map(j => j.label).join('、')}`,
        { isGroup: true }
      )
      cluster.segments.forEach(seg => connect(seg, cluster.id))
      cluster.jobs.forEach(j => {
        addNode(j.id, 2, j.label, `所属岗位群：${cluster.label} · ${j.detail}`, { groupId: cluster.id })
        connect(cluster.id, j.id)
        jobEntries.push(j)
      })
    })

    // Layer 3: 培养目标 (20 项细分培养目标条目 — 严格归属培养方案 4 大培养目标，细化梳理供教学团队核验)
    const panoramaGoals = [
      { id: 'goal:1', parent: 1, title: '数理化学与工程计算基础', description: '归属培养目标 1（核心知识与交叉融通）· 夯实高等数学、线性代数、大学物理、大学化学及化工原理数理工程底座。' },
      { id: 'goal:2', parent: 1, title: '生命科学分子与细胞理论', description: '归属培养目标 1（核心知识与交叉融通）· 系统掌握生物化学、细胞生物学与普通生物学核心理论体系。' },
      { id: 'goal:3', parent: 1, title: '工业微生物与遗传调控原理', description: '归属培养目标 1（核心知识与交叉融通）· 掌握工业微生物生理代谢、菌种选育与分子遗传表达调控规律。' },
      { id: 'goal:4', parent: 1, title: '基因编辑与合成生物前沿认知', description: '归属培养目标 1（核心知识与交叉融通）· 贯通基因工程、CRISPR 编辑、蛋白质智能设计与合成生物学前沿知识。' },
      { id: 'goal:5', parent: 1, title: '信息科学与生物制造工艺融通', description: '归属培养目标 1（核心知识与交叉融通）· 融通人工智能、Python 科学计算、生物信息学与完整生物制造工艺链逻辑。' },
      { id: 'goal:6', parent: 2, title: '科研实训与实验方案设计', description: '归属培养目标 2（工程实践与批判创新）· 能够独立检索文献、设计实验方案、规范操作分析仪器并处理实验数据。' },
      { id: 'goal:7', parent: 2, title: '细胞工厂与代谢通路重构实践', description: '归属培养目标 2（工程实践与批判创新）· 能够开展基因载体组装、代谢通量分析与高产工程底盘细胞构建。' },
      { id: 'goal:8', parent: 2, title: '高密度发酵与中试放大能力', description: '归属培养目标 2（工程实践与批判创新）· 能够解决多级种子扩培、高密度发酵调控及实验室到中试车间比例放大问题。' },
      { id: 'goal:9', parent: 2, title: '生物分离纯化与工艺优化创新', description: '归属培养目标 2（工程实践与批判创新）· 能够集成膜浓缩、层析精纯与制剂干燥技术提升下游收率与产物品质。' },
      { id: 'goal:10', parent: 2, title: '批判性思维与复杂问题诊断', description: '归属培养目标 2（工程实践与批判创新）· 形成独立质疑与反思习惯，能够系统诊断生物制造全链条复杂工程瓶颈。' },
      { id: 'goal:11', parent: 3, title: '科学精神与学术科研诚信', description: '归属培养目标 3（科学精神与兴蒙固边）· 践行求真务实的科学精神，恪守学术道德规范与原始数据完整性底线。' },
      { id: 'goal:12', parent: 3, title: '生物安全伦理与 GMP 合规意识', description: '归属培养目标 3（科学精神与兴蒙固边）· 熟悉生物安全法、生命伦理审查、知识产权保护及 GMP 质量管理准则。' },
      { id: 'goal:13', parent: 3, title: '兴蒙固边使命与家国情怀', description: '归属培养目标 3（科学精神与兴蒙固边）· 坚定正确政治方向，主动担当服务北疆民族地区生物经济发展的兴蒙固边使命。' },
      { id: 'goal:14', parent: 3, title: '绿色制造与零废弃双碳践行', description: '归属培养目标 3（科学精神与兴蒙固边）· 树立绿色制造与可持续发展理念，践行“零废弃发酵”与双碳减排闭环。' },
      { id: 'goal:15', parent: 3, title: '人文素养与区域产业担当', description: '归属培养目标 3（科学精神与兴蒙固边）· 融通人文艺术审美与社会责任感，助力乳品医药与农牧特色产业升级。' },
      { id: 'goal:16', parent: 4, title: '乳品医药生物材料一线胜任', description: '归属培养目标 4（跨学科协作与卓越引领）· 能够胜任乳品、食品、生物医药与生物材料企业研发、工艺与质控一线岗位。' },
      { id: 'goal:17', parent: 4, title: '反应器选型与产线工程规划', description: '归属培养目标 4（跨学科协作与卓越引领）· 具备生物制造流程设计、反应器选型计算与智能生产线规划工程能力。' },
      { id: 'goal:18', parent: 4, title: '多学科团队沟通与项目管理', description: '归属培养目标 4（跨学科协作与卓越引领）· 具备跨学科专业表达、团队协作以及项目进度、成本与风险评估管理能力。' },
      { id: 'goal:19', parent: 4, title: '国际文献阅读与技术标准对标', description: '归属培养目标 4（跨学科协作与卓越引领）· 熟练阅读英文科技文献，追踪国际生物制造前沿动态与行业技术标准。' },
      { id: 'goal:20', parent: 4, title: '自主知识更新与产业创新引领', description: '归属培养目标 4（跨学科协作与卓越引领）· 构建终身学习与自主知识更新体系，成长为生物制造领域卓越工程领军人才。' },
    ]
    panoramaGoals.forEach((g, idx) => {
      addNode(g.id, 3, `目标${idx + 1} ${g.title}`, g.description, { num: idx + 1, code: `目标${idx + 1}` })
    })
    jobEntries.forEach(j => {
      j.goals.forEach(gid => connect(j.id, gid))
    })

    // Layer 4: 毕业要求指标点 (12 — 依据《生物制造专业人才培养方案》第四章及支撑矩阵)
    const reqGoalLinks = {
      '1.1': ['goal:1', 'goal:5', 'goal:15'],
      '1.2': ['goal:2', 'goal:3', 'goal:4'],
      '1.3': ['goal:4', 'goal:5', 'goal:7'],
      '1.4': ['goal:12', 'goal:14', 'goal:19'],
      '2.1': ['goal:6', 'goal:7', 'goal:9'],
      '2.2': ['goal:5', 'goal:10', 'goal:20'],
      '2.3': ['goal:18', 'goal:19', 'goal:20'],
      '3.1': ['goal:11', 'goal:12', 'goal:13'],
      '3.2': ['goal:13', 'goal:14', 'goal:15'],
      '4.1': ['goal:7', 'goal:9', 'goal:16'],
      '4.2': ['goal:8', 'goal:17', 'goal:18'],
      '4.3': ['goal:14', 'goal:17', 'goal:20'],
    }
    const indicatorList = []
    graduationRequirements.forEach(req => {
      req.indicators.forEach(ind => {
        const id = `req:${ind.code}`
        indicatorList.push({ id, code: ind.code, name: ind.name, parent: req.name })
        addNode(id, 4, `${ind.code} ${ind.name}`, `${req.code} · ${req.name}：${ind.desc}`)
        ;(reqGoalLinks[ind.code] || []).forEach(gid => connect(gid, id))
      })
    })

    // Layer 5: 课程体系 (60 门课程 — 全部取自内蒙古大学《生物制造专业教学计划表》，分通识/学科基础课/专业核心课/专业方向课/实践 5 大模块)
    // Layer 6: 课程目标 (3–6 项/门，覆盖 16 门核心方向深度课程 6 项完整目标及 44 门基础与拓展课程目标)
    // Layer 7: 知识点 (保留 16 门核心方向课全部 1,730 个知识点，并补充其余 44 门课程细粒度知识点)
    const courseCatalog = [
      // === 通识（5 门）===
      {
        id: 'crs-2514410010',
        code: '2514410010',
        name: '人工智能 A',
        module: '通识',
        meta: '通识教育必修课 · 3.0 学分 · 48 学时 · 第 1 学年秋',
        reqs: ['1.1', '2.2'],
        objective: '掌握人工智能基础算法思维与大模型在生命科学中的应用范式',
        outline: `
# 人工智能基础与计算思维
智能演化与范式｜人工智能发展脉络、符号推理与连接主义、数据驱动科学范式、大模型通用智能特征
搜索与知识表示｜启发式图搜索算法、知识图谱三元组表示、本体语义推理基础、规则引擎决策逻辑
# 机器学习与深度学习入门
监督与无监督学习｜线性与逻辑回归模型、决策树与集成学习、K-means聚类分析、交叉验证与泛化误差
神经网络基础｜多层感知机反向传播、卷积神经网络特征提取、注意力与Transformer机制、科学领域AI案例
# 生成式AI与科研伦理
生成式模型应用｜提示词工程结构化设计、科技文献检索总结辅助、科研代码生成复核、AI生成内容可信评估
伦理安全与合规｜算法偏见与公平性、科研学术诚信红线、生物数据隐私安全保护、负责任人工智能准则`,
      },
      {
        id: 'crs-1914210010',
        code: '1914210010',
        name: '大学外语Ⅰ',
        module: '通识',
        meta: '通识教育必修课 · 3.0 学分 · 48 学时 · 第 1 学年秋',
        reqs: ['1.1', '2.3'],
        objective: '夯实学术英语听说读写基础，支撑科技文献阅读与国际交流',
        outline: `
# 学术英语阅读与词汇
阅读理解策略｜科技语篇结构剖析、长难句语法切分、生物化学常用词根词缀、学术高频搭配积累
# 听辨交流与口语表达
课堂与学术听说｜主旨细节速记方法、学术观点清晰陈述、跨文化交流礼仪规范、小组英文讨论协作
# 基础英文写作规范
段落与摘要写作｜主题句与衔接逻辑、图表趋势英文描述、学术书信格式规范、语法准确性自查`,
      },
      {
        id: 'crs-1914210020',
        code: '1914210020',
        name: '大学外语Ⅱ',
        module: '通识',
        meta: '通识教育必修课 · 3.0 学分 · 48 学时 · 第 1 学年春',
        reqs: ['1.1', '2.3'],
        objective: '提升生物工程领域英文文献精读、摘要撰写与学术口头汇报能力',
        outline: `
# 科技文献精读与翻译
专业语篇解析｜Nature与Science简讯精读、实验方法与结果段阅读、科技英语被动语态翻译、国际标准术语对照
# 学术论文摘要写作
摘要结构规范｜背景目的方法结论四要素、客观精准动词选用、文献引用与改写防抄袭、图文注释英文表达
# 国际会议口头汇报
演讲与问答训练｜学术PPT英文提炼、口头报告节奏控制、同行提问应答技巧、跨文化科研合作沟通`,
      },
      {
        id: 'crs-GE-MOD-C',
        code: 'GE-MOD-C',
        name: '哲学智慧与批判性思维',
        module: '通识',
        meta: '通识教育选修课 · 2.0 学分 · 32 学时 · 第 2 学年春',
        reqs: ['1.1', '2.2', '3.1'],
        objective: '训练严密逻辑论证、科学方法论与工程决策中的批判性反思能力',
        outline: `
# 逻辑推理与论证结构
形式逻辑基础｜命题逻辑与演绎推理、归纳推理与因果检验、隐含前提识别分析、常见逻辑谬误辨析
# 科学哲学与范式反思
科学发现逻辑｜假说演绎与可证伪性、科学范式转换历程、实验证据强度分级、技术理性与价值权衡
# 批判性工程决策
复杂问题反思｜多视角方案利弊权衡、反事实推理风险预判、伦理两难情境思辨、独立判断与审慎结论`,
      },
      {
        id: 'crs-GE-MOD-B',
        code: 'GE-MOD-B',
        name: '人类文明与现代社会',
        module: '通识',
        meta: '通识教育选修课 · 2.0 学分 · 32 学时 · 第 2 学年秋',
        reqs: ['1.1', '3.1', '3.2'],
        objective: '拓宽人文社会视野，理解科技革命、生态文明与区域社会协同发展',
        outline: `
# 文明演进与科技变革
科技社会史｜农业与工业文明转型、生命科学革命社会影响、全球产业分工格局演进、北疆草原历史文化脉络
# 生态文明与绿色发展
可持续发展观｜人与自然生命共同体、双碳战略与产业转型、乡村振兴与区域协调、生物经济治理新范式
# 现代治理与社会责任
公民与职业担当｜法治精神与制度意识、科技工作者社会责任、公共卫生与民生福祉、民族团结与兴蒙使命`,
      },
      // === 学科基础课（10 门）===
      {
        id: 'crs-1914130021',
        code: '1914130021',
        name: '高等数学 B1',
        module: '学科基础课',
        meta: '专业类基础课 · 6.0 学分 · 96 学时 · 第 1 学年秋',
        reqs: ['1.1', '2.2'],
        objective: '掌握一元函数微积分与常微分方程工具，支撑生物动力学定量分析',
        outline: `
# 函数极限与连续性
极限理论｜数列与函数极限定义、无穷小比较与等价替换、两个重要极限应用、闭区间连续函数性质、间断点分类判别
# 一元函数微分学
导数与微分｜导数几何与变化率意义、复合与隐函数求导法则、高阶导数与莱布尼茨公式、微分近似计算
中值定理应用｜罗尔与拉格朗日中值定理、洛必达法则求未定式、泰勒公式多项式逼近、单调极值与函数作图、曲率与最优化建模
# 一元函数积分学
不定与定积分｜换元积分与分部积分法、定积分黎曼和与牛顿公式、反常积分收敛判别、定积分求面积体积与功
# 微分方程基础
一阶与二阶方程｜可分离变量与齐次方程、一阶线性微分方程通解、二阶常系数齐次非齐次方程、生物群体指数与Logistic模型`,
      },
      {
        id: 'crs-1914130022',
        code: '1914130022',
        name: '高等数学 B2',
        module: '学科基础课',
        meta: '专业类基础课 · 4.0 学分 · 64 学时 · 第 1 学年春',
        reqs: ['1.1', '2.2'],
        objective: '掌握多元微积分、级数与概率统计基础，服务反应工程与多变量分析',
        outline: `
# 多元函数微分学
偏导与梯度｜空间解析几何与曲面方程、多元函数偏导数与全微分、复合函数链式求导、方向导数与梯度向量、拉格朗日乘数法条件极值
# 重积分与曲线积分
多重积分计算｜直角与极坐标二重积分、柱面与球面三重积分、质心与流量物理应用、格林公式与路径无关性
# 无穷级数
级数收敛与展开｜正项级数比值与根值判别、交错级数与绝对收敛、幂级数收敛半径求解、傅里叶级数周期信号展开
# 概率与统计初步
随机变量分析｜条件概率与贝叶斯公式、正态与泊松分布特征、期望方差与协方差核算、参数估计与假设检验基础`,
      },
      {
        id: 'crs-1914130040',
        code: '1914130040',
        name: '线性代数',
        module: '学科基础课',
        meta: '专业类基础课 · 3.0 学分 · 48 学时 · 第 1 学年秋',
        reqs: ['1.1', '2.2'],
        objective: '掌握矩阵运算、线性方程组与特征分解，为化学计量与多组学建模奠基',
        outline: `
# 行列式与矩阵运算
矩阵代数｜行列式展开与克莱姆法则、矩阵乘法逆矩阵与分块、初等变换与矩阵秩求解、化学计量矩阵基础表达
# 向量空间与线性方程组
线性相关性｜向量组线性相关与极大无关组、向量空间基与维数、齐次方程组基础解系、非齐次线性方程组解结构、零空间与代谢通量空间
# 特征值与二次型
谱分解方法｜特征值与特征向量计算、相似矩阵与对角化条件、实对称矩阵正交对角化、奇异值分解SVD与降维、二次型标准形与正定判别`,
      },
      {
        id: 'crs-1914230021',
        code: '1914230021',
        name: '大学物理 B1',
        module: '学科基础课',
        meta: '专业类基础课 · 3.0 学分 · 48 学时 · 第 1 学年春',
        reqs: ['1.1', '1.3'],
        objective: '掌握力学、热学、电磁与波动光学原理，支撑仪器分析与生物过程工程',
        outline: `
# 力学与流体物理基础
守恒与流体｜牛顿运动定律与动量守恒、刚体转动惯量与角动量、理想流体伯努利方程、黏性流体雷诺数与层流湍流
# 热力学与统计物理
热力学定律｜理想气体状态方程与能均分、热力学第一定律与功热转换、卡诺循环与热力学第二定律、熵增原理与自由能判据
# 电磁学与波动光学
电磁与光学｜静电场高斯定理与电势、恒定磁场与电磁感应定律、光的干涉衍射与分光原理、偏振光旋光性与光谱测量基础`,
      },
      {
        id: 'crs-2314240030',
        code: '2314240030',
        name: '大学物理实验',
        module: '学科基础课',
        meta: '专业类基础课 · 2.0 学分 · 64 学时 · 第 1 学年春',
        reqs: ['1.1', '2.1'],
        objective: '训练精密物理量测量、误差不确定度评估与光学电学仪器规范操作',
        outline: `
# 测量误差与数据处理
不确定度分析｜系统误差与随机误差区分、有效数字运算法则、A类与B类不确定度合成、最小二乘法线性回归拟合
# 力热与流体测量实验
物理参数测定｜液体黏滞系数落球法测定、表面张力拉脱法测量、金属比热容与热导率测定、超声波声速驻波法测量
# 电学与光学精密实验
仪控与光学｜惠斯通电桥精密测电阻、示波器波形与相位测量、分光计测三棱镜折射率、迈克尔逊干涉仪微位移测距`,
      },
      {
        id: 'crs-1915138010',
        code: '1915138010',
        name: '大学化学 1',
        module: '学科基础课',
        meta: '专业类基础课 · 4.0 学分 · 64 学时 · 第 1 学年秋',
        reqs: ['1.1', '1.2'],
        objective: '掌握无机化学热力学、溶液平衡、配位化学与物质结构基础理论',
        outline: `
# 化学热力学与动力学
反应方向速率｜标准摩尔生成焓与吉布斯自由能、化学平衡常数与移动原理、反应速率方程与活化能、催化剂降低活化能机理
# 水溶液四大平衡
酸碱沉淀氧化｜弱酸弱碱解离与缓冲溶液pH、沉淀溶解平衡与溶度积规则、电极电势与能斯特方程、配位化合物稳定常数与螯合效应
# 原子与分子结构
化学键理论｜量子数与核外电子排布规律、杂化轨道与分子空间构型、分子间作用力与氢键特性、过渡金属离子生物配位功能`,
      },
      {
        id: 'crs-1915138020',
        code: '1915138020',
        name: '大学化学 2',
        module: '学科基础课',
        meta: '专业类基础课 · 3.0 学分 · 48 学时 · 第 1 学年春',
        reqs: ['1.1', '1.2'],
        objective: '掌握有机分子结构、立体化学与官能团反应机理，衔接生物化学代谢',
        outline: `
# 有机结构与立体化学
构型与构象｜碳杂化与诱导共轭效应、顺反异构与手性对映异构、R/S构型标记与旋光活性、环己烷椅式构象稳定性
# 烃类与含氧官能团反应
亲核亲电机理｜烯烃亲电加成与马氏规则、卤代烃SN1/SN2亲核取代、醇酚醚脱水与氧化还原、醛酮亲核加成与羟醛缩合
# 羧酸衍生物与生物有机
酰基与杂环｜羧酸及酯酰胺水解氨解、含氮杂环嘌呤嘧啶化学性质、单糖环状半缩醛与糖苷键、氨基酸与多肽缩合化学原理`,
      },
      {
        id: 'crs-1915138030',
        code: '1915138030',
        name: '大学化学 3',
        module: '学科基础课',
        meta: '专业类基础课 · 3.0 学分 · 48 学时 · 第 2 学年秋',
        reqs: ['1.1', '1.2', '2.1'],
        objective: '掌握物理化学相平衡、界面胶体及定量分析化学滴定与光谱方法',
        outline: `
# 相平衡与化学动力学
多相体系规律｜拉乌尔与亨利稀溶液定律、依数性与渗透压测定、二组分气液相图与精馏基础、复相反应与催化表面动力学
# 表面现象与胶体化学
界面与分散系｜表面张力与表面活性剂胶束、固液吸附朗缪尔等温式、溶胶双电层与聚沉稳定、乳状液破乳与消泡机理
# 定量分析化学基础
滴定与分光｜酸碱与配位滴定终点误差、氧化还原滴定定量分析、朗伯-比尔定律吸光光度法、分析结果置信区间与显著性检验`,
      },
      {
        id: 'crs-1915138040',
        code: '1915138040',
        name: '化工原理',
        module: '学科基础课',
        meta: '专业类基础课 · 3.0 学分 · 48 学时 · 第 2 学年秋',
        reqs: ['1.1', '1.3', '4.2'],
        objective: '掌握动量、热量与质量传递三传原理及单元操作设备设计计算',
        outline: `
# 流体流动与输送机械
动量传递｜流体静力学与柏努利方程应用、管路阻力摩擦系数与沿程损失、离心泵特性曲线与气蚀余量、流量计选型与非牛顿流体流变
# 传热过程与换热设备
热量传递｜傅里叶热传导与多层平壁计算、对流传热准数关联式推导、总传热系数与对数平均温差、管壳与板式换热器选型核算
# 传质分离单元操作
质量传递｜分子扩散菲克定律与双膜理论、气液吸收与传质单元高度、液液萃取相平衡与多级逆流、过滤干燥与蒸发浓缩单元操作`,
      },
      {
        id: 'crs-2515138040',
        code: '2515138040',
        name: '工程制图',
        module: '学科基础课',
        meta: '专业类基础课 · 3.0 学分 · 48 学时 · 第 2 学年秋',
        reqs: ['1.1', '4.2'],
        objective: '掌握机械与化工设备制图标准、CAD 建模与生物车间工艺流程图识绘',
        outline: `
# 投影基础与组合体视图
正投影规律｜国家制图标准与线型比例、点线面与基本体三视图、截交线与相贯线画法、剖视图断面图表达方法
# 化工设备图与 CAD 建模
设备与零件图｜压力容器筒体封头标准件、法兰人孔与搅拌轴装配图、尺寸公差与表面粗糙度标注、AutoCAD二维与三维建模实操
# 工艺流程与车间布置图
生物工厂图纸｜工艺方块图与PFD流程图、带控制点管道仪表图P&ID识读、发酵车间洁净区设备平立面布置、管道标高与物料流向规范`,
      },
      // === 专业核心课（11 门：含原有 4 门深度核心理论课 + 普通生物学 A、仪器分析及 5 门核心实验课）===
      {
        id: 'crs-2315250290',
        code: '2315250290',
        name: '普通生物学 A',
        module: '专业核心课',
        meta: '专业核心课 · 4.0 学分 · 64 学时 · 第 1 学年秋',
        reqs: ['1.2', '1.3', '3.2'],
        objective: '建立生命从分子、细胞、个体到生态系统的整体认知框架',
        outline: `
# 生命的化学与细胞基础
生命物质组成｜生物大分子与水分子极性、原核与真核细胞演化特征、细胞能量获取与呼吸光合、细胞分裂与生命周期概览
# 动物与植物形态生理
个体结构功能｜高等植物组织器官与水分运输、动物消化循环与呼吸排泄、神经体液调节与稳态维持、免疫防御与生殖发育规律
# 生物多样性与演化生态
类群与生态｜原核真菌植物动物系统分类、达尔文自然选择与物种形成、种群增长与群落演替规律、生态系统能量流动与物质循环
# 现代生命科学前沿导引
生物制造启蒙｜基因组测序与分子育种概览、微生物细胞工厂概念引入、北疆草原生态生物资源特色、生命科学实验安全基本准则`,
      },
      {
        id: 'crs-2315270100',
        code: '2315270100',
        name: '普通生物学实验 A',
        module: '专业核心课',
        meta: '专业核心课 · 1.5 学分 · 48 学时 · 第 1 学年秋',
        reqs: ['1.2', '2.1'],
        objective: '掌握显微镜规范操作、生物制片解剖与动植物类群形态鉴定实验技能',
        outline: `
# 显微技术与细胞观察
光学显微操作｜复式显微镜调焦与测微尺标定、临时装片制作与细胞质壁分离、动植物组织切片形态鉴别、有丝分裂装片观察
# 植物与动物形态解剖
器官系统实操｜被子植物根茎叶解剖结构、典型无脊椎与脊椎动物解剖、草原特色植物标本采集鉴定、生物绘图规范与实验记录
# 生理测定与生态调查
基础生理实验｜植物光合速率与呼吸强度测定、酶催化过氧化氢定性观察、校园水体微生物与浮游生物观察、实验报告数据分析规范`,
      },
      {
        id: 'crs-2315250250',
        code: '2315250250',
        name: '生物化学 B',
        module: '专业核心课',
        meta: '专业核心课 · 4.0 学分 · 64 学时 · 第 2 学年秋',
        reqs: ['1.1', '1.2', '2.1'],
        objective: '解析生物大分子结构、酶催化动力学与中心代谢网络',
        outline: `
# 蛋白质结构与功能
氨基酸与肽键｜氨基酸分类与理化性质、等电点与酸碱解离、肽键平面与共振结构、寡肽生物活性、双缩脲与茚三酮显色、手性碳与L/D构型旋光性、侧链疏水指数与极性分级
空间构象层次｜一级序列与同源性、α-螺旋与β-折叠、β-转角与无规卷曲、结构域与超二级结构、四级亚基协同效应、Ramachandran二面角允许区、卷曲螺旋与锌指超二级模体
折叠与变性｜蛋白质折叠动力学、分子伴侣辅助折叠、变性与复性机制、蛋白质定量与电泳表征、等电聚焦与双向电泳、Anfinsen热力学假说验证、盐析盐溶与等电沉淀规律
# 酶学与催化动力学
酶催化机制｜活性中心与结合基团、过渡态稳定理论、酸碱催化与共价催化、金属离子与辅酶作用、诱导契合模型、邻近定向效应与张力形变、核酶与抗体酶催化特征
动力学方程｜米氏方程稳态推导、Km与Vmax物理意义、转换数kcat与催化效率、双倒数图谱线性拟合、Eadie-Hofstee作图、双底物有序与乒乓机制、温度与pH对酶活双侧影响
抑制与调节｜竞争性抑制动力学、非竞争与反竞争抑制、不可逆抑制剂修饰、别构酶与共价修饰调节、同工酶组织分布、酶原不可逆蛋白水解激活、磷酸化与乙酰化共价修饰开关
# 糖类与能量代谢网络
糖酵解与糖异生｜糖酵解十步限速调控、丙酮酸代谢去路、糖异生旁路反应、巴斯德与瓦伯格效应、糖原合成与分解调控、果糖-2,6-二磷酸双向调控、乳酸循环Cori循环能量核算
三羧酸循环｜丙酮酸脱氢酶复合体、柠檬酸循环产能机制、回补反应与乙醛酸循环、磷酸戊糖途径NADPH生成、糖醛酸途径、异柠檬酸与α-酮戊二酸脱氢酶限速、草酰乙酸回补与丙酮酸羧化酶
生物氧化偶联｜线粒体呼吸链复合物、化学渗透假说、ATP合酶旋转催化机制、解偶联与氧化磷酸化调控、苹果酸-天冬氨酸穿梭、电子传递链氧化还原电位阶梯、呼吸链抑制剂与解偶联剂作用位点
# 脂质与氨基酸代谢
脂质分解合成｜脂肪酸活化与肉碱穿梭、脂肪酸β-氧化途径、酮体生成与利用、脂肪酸从头合成调控、磷脂与胆固醇合成、奇数链与不饱和脂肪酸氧化途径、乙酰辅酶A羧化酶柠檬酸别构激活
氨基酸代谢｜转氨基与氧化脱氨基、尿素循环氮排出机制、生糖与生酮氨基酸、一碳单位代谢转移、芳香族氨基酸合成、谷氨酰胺合成酶级联共价调节、支链氨基酸分解与前体供给
代谢整合调控｜糖脂氨基酸代谢交汇点、AMPK与能量感应、激素信号对代谢流调控、工业菌株代谢瓶颈解析、饥饿与饱食状态器官代谢分工、NADH/NAD+比值对碳流向约束
# 核酸结构与遗传信息流
核酸理化性质｜核苷酸组成与磷酸二酯键、DNA双螺旋构象类型、DNA热变性与复性动力学、RNA二级结构与核酶、紫外吸收与增色效应、碱基堆积力与氢键协同稳定、Tm值与GC含量及离子强度关联
复制与转录｜DNA半保留与半不连续复制、原核与真核DNA聚合酶、RNA聚合酶转录起始延伸、真核mRNA剪接加帽加尾、逆转录酶作用机制、端粒酶逆转录维持末端完整、原核ρ依赖与非依赖转录终止
翻译与调控｜遗传密码简并性、tRNA氨酰化保真机制、核糖体肽链延伸周期、信号肽与翻译后修饰、分子泛素化降解途径、Shine-Dalgarno序列起始定位、氨酰tRNA合成酶校正编辑功能
# 生物化学实验与定量表征
光谱与电泳分析｜考马斯亮蓝蛋白定量标准曲线、聚丙烯酰胺凝胶电泳分子量标定、琼脂糖凝胶核酸迁移率分析、紫外分光光度法核酸纯度判定、Bradford与BCA蛋白定量干扰排查、Western转膜效率丽春红校验
层析分离基础｜凝胶过滤层析脱盐洗脱曲线、离子交换层析梯度洗脱分离、纸层析与薄层层析氨基酸鉴定、酶比活力与纯化倍数核算、疏水相互作用层析高盐上样原理、亲和层析配基洗脱条件优化
酶动力学与代谢实操｜过氧化氢酶米氏常数Km测定、淀粉酶最适pH与温度曲线绘制、抑制剂类型Lineweaver-Burk判定、分光光度法NADH偶联连续测活、实验误差传递与置信区间分析`,
      },
      {
        id: 'crs-2315270090',
        code: '2315270090',
        name: '生物化学实验 B',
        module: '专业核心课',
        meta: '专业核心课 · 1.5 学分 · 48 学时 · 第 2 学年秋',
        reqs: ['1.2', '2.1'],
        objective: '掌握蛋白质核酸分离纯化、电泳定量与酶动力学实测技能',
        outline: `
# 蛋白质分离与定量实验
提取与定量｜硫酸铵分段盐析与透析脱盐、Bradford考马斯亮蓝标准曲线、Folin酚法低浓度蛋白测定、凝胶过滤层析脱盐收集
# 电泳表征与核酸提取
电泳与核酸｜SDS-PAGE不连续胶配制电泳、蛋白分子量标准曲线标定、酵母RNA碱裂解提取与紫外定量、琼脂糖凝胶电泳染色成像
# 酶活测定与动力学实操
酶学实测｜唾液淀粉酶最适温度与pH测定、蔗糖酶米氏常数Km双倒数拟合、激活剂与抑制剂对酶活影响、酶比活力与回收率核算`,
      },
      {
        id: 'crs-2315250270',
        code: '2315250270',
        name: '微生物学 B',
        module: '专业核心课',
        meta: '专业核心课 · 3.0 学分 · 48 学时 · 第 1 学年春',
        reqs: ['1.2', '2.1', '4.1'],
        objective: '掌握工业微生物类群特征、营养代谢及菌种选育保藏',
        outline: `
# 微生物形态与工业类群
原核微生物｜革兰氏阳性与阴性细胞壁、芽孢形成与抗逆机制、大肠杆菌与谷氨酸棒杆菌、放线菌菌丝与孢子特征、蓝细菌与古菌特征、肽聚糖交联桥与溶菌酶作用、质粒与异染颗粒胞内储藏物
真核微生物｜酿酒酵母出芽与生活史、毕赤酵母甲醇诱导特性、黑曲霉与丝状真菌形态、工业真菌孢子收集、担子菌与大型真菌发酵、酵母线粒体呼吸缺陷型小菌落、丝状真菌菌丝分化与产孢诱导
非细胞型微生物｜烈性与温和噬菌体周期、噬菌体污染工业发酵特征、工业菌株抗噬菌体机制、宿主限制修饰系统、一步生长曲线潜伏期与裂解量、CRISPR原核适应性免疫防御
# 微生物营养与培养基
营养要素与类型｜碳源氮源与无机盐需求、生长因子与微量元素、化能异养与自养代谢类型、营养物跨膜运输方式、铁载体螯合与微量元素摄取、基团转位磷酸转移酶PTS系统
培养基配制原理｜碳氮比与缓冲体系设计、天然半合成与合成培养基、选择与鉴别培养基应用、工业廉价原料替代策略、氧化还原电位Eh与厌氧指示剂、工业副产物玉米浆与糖蜜预处理
无菌操作技术｜平板划线与稀释涂布法、单菌落纯化与镜检鉴定、革兰氏染色质控要点、厌氧与微需氧培养方法、厌氧罐与Hungate滚管厌氧培养、最可能数MPN法活菌统计学估算
# 微生物能量与次级代谢
产能代谢类型｜有氧呼吸与无氧呼吸、乙醇与乳酸发酵途径、混合酸与丁二醇发酵、氧化磷酸化与底物水平磷酸化、ED途径与磷酸酮醇酶途径特征、硝酸盐与硫酸盐无氧呼吸末端受体
次级代谢调控｜初级与次级代谢时相耦合、抗生素与多糖合成机制、碳代谢物阻遏效应、氮磷调节对次级代谢影响、群体感应信号诱导抗生素合成、前体供给与反馈阻遏解除策略
极端与特色微生物｜耐酸耐胆盐乳酸菌生理、嗜盐嗜碱草原微生物、低温酶产菌适应机制、微生态菌群互作机制、嗜热菌膜醚键脂质与热稳定酶、草原瘤胃纤维素降解复合菌群
# 微生物生长控制与灭菌
生长动力学｜微生物生长曲线四时期、比生长速率与代时计算、恒化器与恒浊器连续培养、活菌计数与生物量测定、比浊法与干重标定、连续培养恒化器稳态稀释率、维持能量系数与表观得率修正
物理化学灭菌｜湿热高压蒸汽灭菌动力学、干热灭菌与紫外辐射、膜过滤除菌孔径选择、化学消毒剂作用与残留、D值Z值与热死灭时间曲线核算、环氧乙烷与过氧化氢汽化空间灭菌
环境胁迫控制｜温度pH与渗透压影响、水活度与防腐机制、溶氧氧化还原电位控制、生物膜形成与清除策略、相容性溶质海藻糖与甜菜碱抗渗、酸胁迫质子外排与热休克蛋白响应
# 菌种选育保藏与益生菌应用
诱变与筛选｜物理化学诱变剂机制、营养缺陷型与抗性筛选、高通量微孔板初筛复筛、原生质体融合育种、理性定向筛选策略、常压室温等离子体ARTP诱变技术、基因组重排与原生质体电融合
菌种退化与复壮｜菌种退化遗传与生理成因、单孢子分离纯化复壮、传代次数与稳定性评估、工业菌种档案编码规范、自发突变与质粒丢失退化机制、寄主复壮与限营养淘汰弱株策略
菌种保藏与益生菌｜斜面与甘油低温冻存、真空冷冻干燥保藏工艺、乳业益生菌胃肠耐受评价、草原传统发酵乳菌种挖掘、液氮超低温保藏保护剂配方优化、草原酸马奶益生菌抑菌谱表征
# 微生物实验诊断与生态应用
显微观测与生理鉴定｜油镜使用与菌体测微标定、芽孢荚膜鞭毛特殊染色、IMViC与糖发酵生理生化鉴定、16S rRNA菌种分子鉴定、相差与荧光活死菌双染显微鉴别、MALDI-TOF质谱快速菌种指纹鉴定
工业与环境微生物｜乳品发酵剂活力滴定测试、抗生素效价管碟法生物测定、土壤与牧草根际功能菌分离、实验室生物废弃物高压灭菌、乳酸菌直投式发酵剂冻干存活率、工业废水氨氮降解功能菌群驯化
微生物筛选与保藏实训｜土壤样品梯度稀释与平板菌落计数、透明圈法产蛋白酶与淀粉酶初筛、牛津杯法抑菌圈直径定量测定、甘油管与冻干保护剂长期保藏演练、无菌操作台洁净度沉降菌自检`,
      },
      {
        id: 'crs-2315270400',
        code: '2315270400',
        name: '微生物学实验 B',
        module: '专业核心课',
        meta: '专业核心课 · 1.5 学分 · 48 学时 · 第 1 学年春',
        reqs: ['1.2', '2.1', '4.1'],
        objective: '熟练掌握无菌接种、染色镜检、活菌计数及功能菌株初筛实验技能',
        outline: `
# 培养基灭菌与无菌接种
基础无菌实操｜牛肉膏蛋白胨培养基配制、高压蒸汽灭菌锅安全操作、三区划线单菌落分离纯化、斜面穿刺与液体摇瓶接种
# 染色镜检与数量测定
形态与计数｜油镜使用与革兰氏染色鉴别、芽孢染色与酵母美蓝活死染色、血球计数板显微直接计数、梯度稀释平板菌落CFU统计
# 生化鉴定与功能菌筛选
鉴定与筛选｜糖发酵与IMViC生理生化试验、土壤产淀粉酶菌株透明圈筛选、抑菌圈法抗菌活性初评、甘油管低温保藏规范操作`,
      },
      {
        id: 'crs-2315250260',
        code: '2315250260',
        name: '细胞生物学 B',
        module: '专业核心课',
        meta: '专业核心课 · 3.0 学分 · 48 学时 · 第 2 学年春',
        reqs: ['1.2', '1.3', '2.1'],
        objective: '阐明细胞膜转运、信号转导与细胞周期增殖调控机制',
        outline: `
# 细胞膜结构与跨膜运输
生物膜分子模型｜磷脂双分子层流动性、膜蛋白跨膜螺旋结构、脂筏微区与膜不对称性、糖萼识别与保护功能、胆固醇对膜相变温度双向缓冲、荧光漂白恢复FRAP测膜流动性
被动与主动运输｜简单扩散与通道蛋白、载体蛋白协助扩散、Na+-K+泵与质子泵机制、协同转运与次级主动运输、ABC转运蛋白家族ATP水解外排、水通道蛋白AQP选择性通透机制
胞吞与胞吐｜网格蛋白介导内吞、吞噬与胞饮途径、组成型与调节型胞吐、外排泵与产物跨膜分泌、小窝蛋白介导内吞与跨胞转运、分泌囊泡Rab GTP酶靶向锚定
# 内膜系统与蛋白分选
内质网与折叠｜粗面内质网蛋白合成、N-连接糖基化修饰、二硫键异构与折叠质控、未折叠蛋白响应UPR、信号识别颗粒SRP共翻译转运、内质网相关降解ERAD泛素清除
高尔基体加工｜顺面至反面囊泡转运、O-连接糖基化与分选标签、COPII与COPI囊泡包被、SNARE膜融合识别机制、甘露糖-6-磷酸溶酶体分选标签、高尔基体囊泡成熟与逆向回收
溶酶体与分泌通路｜溶酶体酸性水解酶定位、自噬体形成与降解回收、哺乳动物细胞分泌表达路径、蛋白分泌瓶颈工程优化、自噬LC3脂化与mTOR营养感应、工程细胞信号肽替换提分泌效率
# 细胞骨架与能量细胞器
微丝与微管｜肌动蛋白聚合动力学、微管动态不稳定性、驱动蛋白与动力蛋白运输、微丝皮层张力与胞质环流、微管组织中心MTOC与γ-微管蛋白、中间丝角蛋白与核纤层力学支撑
线粒体与叶绿体｜线粒体半自主遗传特征、线粒体融合分裂动力学、叶绿体光合磷酸化机制、过氧化物酶体活性氧代谢、线粒体蛋白TOM/TIM跨膜导入、线粒体膜电位与ROS氧化应激
细胞连接与基质｜紧密连接与黏附连接、缝隙连接与细胞通讯、整合素介导贴壁信号、细胞外基质胶原与纤连蛋白、桥粒与半桥粒抗机械剪切结构、蛋白聚糖与透明质酸水合微环境
# 细胞信号转导网络
膜受体家族｜G蛋白偶联受体GPCR激活、受体酪氨酸激酶RTK二聚化、配体门控离子通道、细胞因子JAK-STAT通路、核内受体类固醇激素转录激活、Notch邻分泌蛋白水解信号传导
第二信使级联｜cAMP与PKA信号通路、IP3/DAG与钙离子振荡、MAPK三级激酶级联、PI3K-Akt生长代谢通路、钙调蛋白CaM与CaMK下游磷酸化、Wnt/β-catenin细胞命运决定通路
信号交叉与终止｜受体脱敏与内化降解、磷酸酶负反馈调控、工业细胞无血清适应信号、机械力与低氧HIF信号响应、支架蛋白空间隔离信号保真度、细胞密度接触抑制Hippo-YAP通路
# 细胞周期分裂与凋亡调控
细胞周期引擎｜G1/S/G2/M四期时相特征、周期蛋白Cyclin与CDK复合物、G1/S与纺锤体检查点、p53与Rb抑癌通路、APC/C泛素连接酶推动中后期转换、DNA损伤ATM/ATR检查点阻滞
分裂与分化｜有丝分裂纺锤体组装、染色体分离与胞质分裂、干细胞多能性与定向分化、CHO细胞传代稳定性管理、细胞重编程iPSC多能因子诱导、CHO细胞单克隆拷贝数漂移监控
细胞凋亡与衰老｜线粒体内源凋亡通路、死亡受体外源凋亡通路、Caspase级联裂解反应、高密度培养抗凋亡调控、细胞焦亡与铁死亡非经典程序死亡、端粒缩短与衰老相关分泌表型SASP
# 细胞培养实验与流式表征
体外细胞培养技术｜贴壁细胞胰酶消化传代、无血清悬浮细胞驯化培养、台盼蓝拒染法活率计数、细胞冻存复苏与支原体排查、生物反应器微载体贴壁放大培养、细胞批次流加乳酸氨代谢副产控制
显微成像与流式分析｜相差与激光共聚焦荧光成像、细胞器特异性荧光探针标记、流式细胞术细胞周期分布测定、Annexin V凋亡双染定量、活细胞延时成像追踪分裂动力学、流式荧光补偿与多色门控策略
细胞工程与表征实训｜CHO悬浮细胞摇瓶生长曲线与倍增时间测定、乳酸与葡萄糖在线代谢底物分析、荧光免疫染色微管与细胞核共定位、无血清培养基渗透压与pH缓冲配制、细胞库复苏活率与污染排查记录`,
      },
      {
        id: 'crs-2315270390',
        code: '2315270390',
        name: '细胞生物学实验 B',
        module: '专业核心课',
        meta: '专业核心课 · 1.5 学分 · 48 学时 · 第 2 学年春',
        reqs: ['1.2', '2.1'],
        objective: '掌握动物细胞无菌培养、荧光染色成像及细胞活力与凋亡测定技能',
        outline: `
# 细胞器分离与荧光染色
细胞器与骨架｜差速离心分离细胞核与线粒体、詹纳斯绿B活体线粒体染色、DAPI细胞核荧光染色观察、微丝骨架鬼笔环肽荧光标记
# 体外细胞培养基础
传代与冻存｜生物安全柜细胞无菌换液、胰酶消化贴壁细胞传代操作、台盼蓝拒染法活细胞率测定、程序降温细胞冻存与快速复苏
# 细胞增殖与毒性检测
活性表征｜CCK-8细胞增殖曲线测定、细胞划痕迁移能力定量观测、细胞融合PEG诱导实操、荧光显微图像采集与定量分析`,
      },
      {
        id: 'crs-2315250280',
        code: '2315250280',
        name: '遗传学 B',
        module: '专业核心课',
        meta: '专业核心课 · 3.0 学分 · 48 学时 · 第 3 学年秋',
        reqs: ['1.2', '2.1', '2.2'],
        objective: '运用分子遗传、基因表达调控与诱变规律指导菌种改良',
        outline: `
# 经典遗传与连锁重组
分离与自由组合｜孟德尔分离定律验证、独立分配与表型比例、不完全显性与共显性、基因互作与上位效应、复等位基因与ABO血型共显性、外显率与表现度及表型模拟
连锁交换与作图｜完全连锁与不完全连锁、重组率与遗传距离估算、三点测交与干扰系数、真菌四分子遗传分析、双交换频率与并发系数计算、着丝粒距离与顺序四分子分析
伴性遗传与核外｜性染色体决定机制、伴性遗传家系推断、线粒体母系遗传规律、质粒不相容性与拷贝遗传、剂量补偿与X染色体失活巴氏小体、叶绿体杂色遗传与母体影响区分
# 染色体变异与基因组结构
染色体结构变异｜缺失与重复的遗传效应、倒位环与交换抑制、易位与半不育机制、位置效应与表型花斑、臂内倒位与臂间倒位配子育性、罗伯逊易位与染色体融合演化
染色体数目变异｜整倍体与多倍体育种、非整倍体产生机制、常染色质与异染色质、核型分析与染色体显带、秋水仙素诱导多倍体加倍机制、单倍体育种花药培养纯合化
基因组组织特征｜原核操纵子紧凑排布、真核内含子与重复序列、转座子与插入序列移动、水平基因转移与噬菌体转导、串联重复微卫星SSR与转座元件、细菌质粒整合Hfr高频重组菌株
# 原核与真核基因表达调控
原核转录调控｜乳糖操纵子负控与正控、色氨酸操纵子弱化机制、Sigma因子切换调控、双组分信号调控系统、阿拉伯糖操纵子双功能AraC调控、严紧反应ppGpp全局转录重编程
真核转录调控｜增强子沉默子与绝缘子、转录因子DNA结合域、染色质重塑复合物、三维基因组拓扑结构域、中介体复合物桥接增强子与启动子、先锋转录因子开启致密染色质
表观与转录后｜DNA甲基化与基因印记、组蛋白乙酰化与甲基化、siRNA与miRNA沉默机制、可变剪接与mRNA稳定性、长链非编码RNA染色质招募调控、m6A甲基化修饰调控mRNA翻译效率
# 基因突变与修复机制
突变分子类型｜碱基置换与错义无义突变、移码突变与阅读框偏移、自发突变与复制滑动、理化诱变剂损伤特征、转换与颠换及同义密码子偏好、三核苷酸重复动态突变扩展机制
DNA损伤修复｜光复活与直接修复、碱基切除与核苷酸切除、错配修复MMR系统、同源重组与非同源末端连接、SOS应急修复与易错聚合酶跨损、同源重组RecA/Rad51链入侵机制
突变筛选与互补｜顺反测验与等位性检验、抑制基因突变机制、适应性实验室进化ALE、全基因组重测序定位突变、条件致死温度敏感突变株筛选、青霉素富集法筛选营养缺陷型
# 数量群体遗传与工业育种
数量性状分析｜多基因假说与连续变异、广义与狭义遗传力估算、QTL定位与全基因组关联、杂种优势分子假说、近交系数计算与纯系自交退化、基因组选择GS与育种值BLUP估算
群体遗传平衡｜哈迪-温伯格平衡定律、自然选择与适应度系数、遗传漂变与奠基者效应、基因流与群体分化、选择与突变平衡估算等位基因频率、有效群体大小Ne与近交衰退防控
生物制造育种｜工业菌株定向诱变策略、基因组改组技术、草原家畜分子标记辅助育种、抗逆高产性状聚合、抗噬菌体与抗逆高产菌株选育、合成致死与生长偶联正选择筛选
# 遗传学实验与突变体鉴定
细胞与经典遗传实验｜果蝇杂交与伴性连锁统计、植物根尖有丝分裂压片、减数分裂同源染色体联会观察、卡方检验拟合遗传比率、唾腺多线染色体带纹观察定位、人类系谱图遗传方式概率推断
微生物遗传实验｜细菌接合中断杂交作图、紫外诱变营养缺陷型影印筛选、Ames致突变回复试验、酵母互补测验与四分体剖析、噬菌体rII基因精细结构缺失作图、大肠杆菌P1噬菌体普遍性转导定位
分子遗传与育种分析实训｜SSR与SNP分子标记PCR分型电泳分析、诱变剂量致死率与正突变率曲线拟合、适应性实验室进化传代耐酸筛选设计、重测序VCF变异注释与因果突变筛选、群体哈迪-温伯格平衡卡方检验`,
      },
      {
        id: 'crs-2315270410-EXP',
        code: '2315270410-EXP',
        name: '遗传学实验 B',
        module: '专业核心课',
        meta: '专业核心课 · 1.5 学分 · 48 学时 · 第 3 学年秋',
        reqs: ['1.2', '2.1'],
        objective: '掌握染色体核型压片、经典杂交统计与微生物诱变筛选实验技术',
        outline: `
# 细胞遗传与染色体观察
核型与分裂｜植物根尖预处理与压片技术、减数分裂花粉母细胞联会观察、果蝇唾腺多线染色体制备、染色体核型显微测量配对
# 经典杂交与统计检验
性状与连锁｜果蝇单双因子杂交实验设计、伴性遗传正反交结果统计、三点测交基因连锁图距计算、卡方检验拟合度显著性分析
# 微生物诱变与分子标记
菌株与分型｜大肠杆菌紫外诱变致死率曲线、影印平板法筛选营养缺陷型、SSR分子标记PCR扩增电泳、突变体表型回复稳定性验证`,
      },
      {
        id: 'crs-2315270410',
        code: '2315270410',
        name: '仪器分析',
        module: '专业核心课',
        meta: '专业核心课 · 2.0 学分 · 32 学时 · 第 3 学年秋',
        reqs: ['1.2', '2.1', '4.1'],
        objective: '掌握色谱、质谱与光谱现代分析仪器原理，支撑生物样品精准表征',
        outline: `
# 色谱分离分析原理
液相与气相｜塔板理论与范德姆特速率方程、高效液相色谱HPLC梯度洗脱、反相与亲水色谱柱选型策略、气相色谱GC毛细管柱与衍生化、紫外荧光与示差折光检测器
# 质谱分析与联用技术
质谱解析｜电喷雾ESI与基质辅助MALDI离子源、四极杆飞行时间与轨道阱质量分析器、液质联用LC-MS多反应监测MRM、蛋白质肽质量指纹与代谢物鉴定
# 光学与波谱结构表征
光谱与波谱｜紫外可见吸收与荧光发射光谱、红外光谱官能团特征峰归属、核磁共振氢谱与化学位移解析、原子吸收与ICP-MS痕量金属检测
# 分析方法学验证
定量质控｜内标法与外标法标准曲线构建、检出限LOD与定量限LOQ测定、加标回收率与精密度RSD评估、发酵液与生物药样品前处理规范`,
      },
      // === 专业方向课（30 门：涵盖上游 9 门、中游 7 门、下游 9 门、跨专业 5 门）===
      {
        id: 'crs-2315260800',
        code: '2315260800',
        name: '基因工程',
        module: '专业方向课',
        meta: '上游核心技术 · 2.0 学分 · 32 学时 · 第 3 学年春',
        reqs: ['1.2', '2.1', '3.1', '4.1'],
        objective: '独立完成工具酶操作、载体构建与外源蛋白重组表达',
        outline: `
# 核酸工具酶与体外扩增
限制与修饰酶｜II型限制性内切酶识别位点、黏性末端与平末端切割、DNA甲基化酶保护作用、同尾酶与星号活性控制、CRISPR体外切割酶切、限制性内切酶缓冲液兼容性与双切、DNA甲基化敏感性对酶切位点影响
连接与聚合酶｜T4 DNA连接酶反应机制、高保真DNA聚合酶校对、逆转录酶cDNA合成、碱性磷酸酶去磷酸化防自连、Klenow片段补平黏性末端原理、T4多核苷酸激酶末端磷酸化标记
PCR扩增技术｜引物设计退火温度计算、梯度PCR与降落PCR、重叠延伸PCR定点突变、实时荧光定量qPCR原理、数字微滴ddPCR定量、巢式PCR提升低丰度模板特异性、长片段LA-PCR高保真扩增优化
# 克隆与表达载体设计
质粒载体元件｜复制起始位点与拷贝数、抗性筛选标记基因、多克隆位点与读码框、质粒稳定性与分配系统、ColE1/p15A/pSC101质粒兼容共存、无抗性营养缺陷互补质粒稳定系统
原核表达元件｜T7与lac诱导型启动子、核糖体结合位点RBS强度、His/GST/MBP融合标签、转录终止子与密码子优化、稀有密码子补偿策略、冷休克cspA与自诱导启动子应用、SUMO与Trx促溶融合标签及蛋白酶切
真核与穿梭载体｜酿酒酵母整合与游离载体、毕赤酵母AOX1分泌载体、哺乳动物CMV与EF1α启动子、病毒载体与人工染色体、昆虫杆状病毒Bac-to-Bac表达载体、PiggyBac与慢病毒稳定整合载体
# 重组DNA组装与转化
传统与无缝组装｜双酶切定向连接策略、Gibson等温无缝组装、Golden Gate IIS型酶组装、同源重组In-Fusion克隆、酵母体内同源重组组装、LIC连接非依赖克隆与SLIC组装、多基因操纵子串联表达盒设计
宿主导入技术｜氯化钙热激感受态制备、高压电穿孔转化优化、酵母醋酸锂化学转化、脂质体与电转染技术、农杆菌介导T-DNA植物转化机制、接合转移三亲本交配导入非模式菌
转化效率质控｜无模板与空载体阴性对照、阳性对照转化率标定、复苏培养时间与抗生素浓度、多片段组装摩尔比优化、DpnI消化模板降低定点突变背景、连接体系PEG促聚与盐离子脱盐
# 原核与真核表达系统
大肠杆菌表达｜BL21(DE3)菌株特性选择、IPTG诱导温度与浓度优化、可溶性表达与分子伴侣共表达、包涵体变性复性策略、周质空间分泌表达、自诱导培养基高密度可溶表达、二硫键形成宿主Origami/SHuffle选型
酵母表达系统｜毕赤酵母高密度分泌表达、α-因子信号肽引导切割、甲醇流加诱导调控、糖基化修饰与蛋白酶敲除、组成型GAP启动子无甲醇表达替代、内质网伴侣PDI/HAC1共表达增产
哺乳动物表达｜CHO与HEK293细胞体系、稳转细胞株加压筛选、单克隆源性验证、无血清悬浮高表达优化、瞬时转染工艺放大、谷氨酰胺合成酶GS与DHFR基因扩增、PEI瞬时转染DNA与载体质量比优化
# 重组体筛选鉴定与生物安全
阳性克隆鉴定｜蓝白斑α-互补初筛、菌落PCR快速验证、重组质粒酶切图谱分析、Sanger测序与阅读框比对、菌落PCR假阳性排查与跨接头引物、全质粒三代纳米孔测序快速验收
蛋白表达验证｜SDS-PAGE电泳条带判读、Western Blot免疫印迹、目标蛋白酶活与滴度初测、摇瓶表达稳定性复测、可溶组分与包涵体占比定量分析、ELISA夹心法定量重组分泌蛋白
基因工程安全｜生物安全等级BSL划分、工程菌株登记与台账溯源、重组废弃物高压灭活规范、生物安全法合规红线、农业转基因生物安全评价分级管理、基因逃逸生物遏制营养缺陷设计
# 基因工程实验全流程训练
核酸提取与克隆操作｜碱裂解法质粒小量抽提、凝胶回收纯化目的片段、连接产物转化涂布平板、单克隆挑取与甘油菌留样、微量分光光度计A260/280纯度质检、酶切产物琼脂糖凝胶切胶回收技巧
诱导表达与亲和初纯｜摇瓶OD600监测与IPTG诱导、超声破菌上清与沉淀分离、镍柱His标签亲和纯化、咪唑梯度洗脱与透析换液、SDS-PAGE上样变性与考马斯亮蓝染色、Bradford法测定纯化后目标蛋白浓度
重组构建与表达综合实训｜多片段Gibson无缝克隆引物同源臂设计、重组质粒双酶切与测序比对验收、摇瓶诱导温度与IPTG浓度正交优化、GST与His双标签亲和纯化对比、重组菌株生物安全台账与灭活记录`,
      },
      {
        id: 'crs-2315280100',
        code: '2315280100',
        name: '基因工程实验 B',
        module: '专业方向课',
        meta: '上游核心技术 · 1.5 学分 · 48 学时 · 第 3 学年秋',
        reqs: ['1.2', '2.1', '4.1'],
        objective: '完成目的基因扩增、重组质粒克隆转化及原核诱导表达全流程实验',
        outline: `
# 目的基因扩增与载体制备
克隆准备｜高保真PCR扩增目的基因、质粒碱裂解抽提与纯度检验、双酶切线性化与切胶回收、无缝同源重组连接反应配置
# 感受态转化与阳性鉴定
筛选鉴定｜大肠杆菌热激转化涂布、菌落PCR快速筛选阳性单克隆、重组质粒双酶切电泳复核、Sanger测序读码框比对确认
# 重组蛋白诱导与纯化检验
表达纯化｜IPTG低温诱导重组蛋白表达、超声破碎离心分离可溶上清、镍柱亲和层析梯度洗脱纯化、SDS-PAGE与Western验证`,
      },
      {
        id: 'crs-2515270020',
        code: '2515270020',
        name: '智能基因编辑与合成生物学',
        module: '专业方向课',
        meta: '上游核心技术 · 2.0 学分 · 32 学时 · 第 3 学年秋',
        reqs: ['1.3', '2.1', '2.2', '3.1'],
        objective: '设计 CRISPR 编辑方案与人工基因线路构建高产细胞工厂',
        outline: `
# CRISPR-Cas 精准编辑技术
CRISPR作用机制｜Cas9核酸酶PAM识别机制、sgRNA靶向设计与评分、Cas12a与Cas13系统特性、双链断裂修复路径选择、Cas变体PAM拓宽改造、非同源末端连接与同源定向修复平衡、λ-Red重组工程协同CRISPR反筛
无断裂精准编辑｜胞嘧啶与腺嘌呤碱基编辑器、引导编辑Prime Editing原理、CRISPRi转录抑制调控、CRISPRa基因激活系统、PE3与epegRNA引导编辑效率提升、Cas13靶向RNA敲低与分子诊断SHERLOCK
脱靶评估与递送｜全基因组脱靶位点预测、高保真Cas变体选择、质粒与RNP复合物递送、多靶点串联阵列编辑、GUIDE-seq脱靶实测、腺相关病毒AAV血清型组织靶向递送、CRISPR多基因位点同步无痕敲除
# 标准化生物元件与调控
生物元件标准化｜BioBrick与标准化组装接口、组成型启动子强度梯度库、化学与光控诱导启动子、RBS计算器翻译强度预测、Anderson启动子库与RBS标准化表征、相对启动子单位RPU跨实验室标定
RNA调控元件｜核糖体开关配体响应机制、Toehold开关精准翻译激活、合成小RNA反义抑制、mRNA降解标签调控半衰期、CRISPR-Cas靶向RNA降解与剪接调控、反义RNA与Hfq伴侣蛋白协同调控
绝缘与正交元件｜核酶自剪切绝缘子RiboJ、正交T7与噬菌体聚合酶、人工转录因子锌指与TALE、合成终止子防通读设计、双顺反子设计BCD消除5端二级结构、正交核糖体与正交mRNA独立翻译通道
# 人工基因线路与动态开关
基础逻辑线路｜基因拨动开关双稳态设计、抑制振荡器动态节律、与或非生物逻辑门构建、级联放大与阈值滤波、前馈环FFL脉冲发生与延迟滤波、基因重组酶单向翻转细胞状态记忆
动态代谢开关｜群体感应密度依赖调控、生长与生产两阶段解耦、代谢物响应反馈回路、温度与光控动态切换线路、生物传感器驱动双功能动态分流、光遗传Optogenetics蓝光精确诱导
线路鲁棒性｜基因表达随机噪声分析、宿主代谢负担与资源竞争、正交耦合减载设计、基因线路长期进化稳定性、积分反馈控制器实现鲁棒完美适应、细胞生长负担实时监测与减载回路
# 最小基因组与底盘细胞构建
底盘细胞选型｜大肠杆菌工业底盘特征、酿酒酵母真核合成底盘、谷氨酸棒杆菌与枯草芽孢杆菌、非模式耐逆底盘开发、解脂耶氏酵母产油脂与萜类底盘、嗜盐菌Halomonas开放无灭菌底盘
基因组精简与合成｜非必需基因与前噬菌体敲除、大片段DNA酵母组装TAR、染色体人工合成与重排SCRaMbLE、最小基因组生存边界、CRISPR-Cas9介导大片段基因组缺失、酵母人工染色体YAC与合成酵母Sc2.0
细胞工厂适配｜异源途径基因拷贝数平衡、亚细胞区室化限域合成、多酶支架空间邻近效应、人工生物正交辅因子体系、过氧化物酶体与线粒体区室化工程、DNA/RNA纳米支架固定多酶级联反应
# DBTL循环与高通量表型筛选
DBTL迭代范式｜设计-构建-测试-学习闭环、自动化液体工作站移液、DNA组装自动化流程、标准化元数据记录规范、SBOL合成生物学开放语言数据标准、组合文库设计DoE与高通量表型采集
高通量筛选技术｜微流控液滴包裹分选FADS、荧光激活细胞分选FACS、生长偶联选择压力设计、生物传感器荧光偶联初筛、基于转录因子的全细胞生物传感器、单细胞拉曼分选RACS免标记筛选
AI赋能合成生物｜机器学习预测启动子活性、主动学习指导组合文库搜索、自动化生物铸造厂Biofoundry、合成生物伦理与两用风险评估、深度生成模型设计从头合成启动子、大语言模型辅助实验方案与文献挖掘
# 无细胞合成系统与基因组重编
无细胞蛋白合成｜大肠杆菌裂解物无细胞体系、能量再生与辅因子补给、线性DNA模板快速原型测试、膜蛋白与毒性蛋白体外合成
全基因组密码子重编｜琥珀终止密码子全局替换、非天然氨基酸正交氨酰tRNA合成酶、遗传防火墙生物遏制设计、噬菌体广谱免疫重编底盘、多义密码子压缩与正交翻译系统扩展、依赖合成营养物的生物遏制安全开关
合成生物学DBTL实训｜CRISPR靶点sgRNA在线评分与脱靶核查、Golden Gate多元件层级克隆组装设计、荧光报告基因启动子强度梯度测定、双稳态开关Hill方程动力学仿真、合成生物安全两用风险伦理评估报告`,
      },
      {
        id: 'crs-2515270220',
        code: '2515270220',
        name: '代谢工程',
        module: '专业方向课',
        meta: '上游核心技术 · 2.0 学分 · 32 学时 · 第 3 学年春',
        reqs: ['1.2', '1.3', '2.1', '4.1'],
        objective: '开展代谢通量平衡分析与途径重编程以提升目标产物得率',
        outline: `
# 代谢网络重构与化学计量
网络拓扑构建｜基因组注释与反应关联、基因-蛋白-反应GPR规则、基因组尺度代谢模型GEM、亚细胞区室化反应约束、KEGG与BiGG反应数据库标准化映射、缺口填补Gap-filling补全代谢连通性
化学计量分析｜化学计量矩阵S构建、质量与电荷守恒校验、基本通量模式EFM分析、最大理论产物得率计算、零空间矩阵与稳态通量锥空间界定、还原度平衡与理论碳原子经济性核算
中心碳代谢分配｜糖酵解与磷酸戊糖分流比、TCA循环前体供给节点、丙酮酸与乙酰辅酶A枢纽、碳源转运与磷酸化消耗、乙醛酸分流途径维持C2碳源生长、Entner-Doudoroff途径NADPH供给特征
# 代谢通量分析与同位素示踪
约束优化建模｜通量平衡分析FBA原理、目标函数生物量最大化、通量变异性分析FVA、最小代谢调整MOMA预测、简约通量平衡分析pFBA削减无效循环、基因敲除算法OptKnock与OptForce预测
13C同位素示踪｜13C标记底物喂养实验、质谱质荷比同位素分布、胞内代谢流定量反演、分支点通量分配验证、质谱碎片离子质量同位素体分布MID、非稳态INST-MFA动态通量定量解析
代谢控制分析｜通量控制系数FCC定义、弹性系数与加和定理、限速步骤定量识别、多酶协同表达配比优化、通量响应系数与代谢物浓度控制系数、全局灵敏度分析识别协同限速酶组
# 限速途径强化与支路敲除
瓶颈酶解除｜限速酶过表达与启动子替换、异源高活性同工酶替代、解除末端产物反馈抑制、酶融合与底物通道构建、RBS文库微调多酶表达化学计量比、代谢物通道化支架缩短中间体扩散
竞争支路阻断｜副产物合成基因敲除策略、乙酸与乳酸溢流途径削减、必需基因CRISPRi弱化、碳流向目标通路重定向、动态降调必需基因维持生长与产率平衡、敲除降解回流途径防止目标产物再消耗
异源途径组装｜中蒙药天然产物途径挖掘、模块划分与多模块平衡、细胞色素P450膜蛋白表达、跨物种途径限速诊断、植物P450还原酶伴侣配对与膜锚定改造、多模块通路拷贝数与启动子正交优化
# 辅因子再生与能量偶联
还原力平衡｜NADH与NADPH池互换调控、转氢酶与GAPDH改造、磷酸戊糖途径强化供氢、甲酸脱氢酶原位供氢再生、NADPH依赖型与NADH依赖型酶偏好互换、水形成NADH氧化酶调控胞内氧化还原态
ATP能量供给｜能量电荷与维护系数、呼吸链P/O比优化、低氧条件下血红蛋白表达、无ATP消耗旁路设计、ATP合酶F1模块过表达调节能量电荷、底物水平磷酸化旁路提升厌氧产能
氧碳氮协同｜碳氮流耦合与谷氨酸节点、乙酰辅酶A胞质供给策略、多辅因子协同平衡设计、无碳损失非氧化糖酵解构建、一碳与多碳底物混合喂养协同增效、氮源同化GS/GOGAT与GDH途径能耗权衡
# 产物耐受与动态代谢调控
毒性缓解与外排｜产物胞内积累毒性诊断、ABC与RND外排泵共表达、细胞膜脂质组成耐逆改造、原位萃取解耦产物抑制、响应产物浓度的外排泵动态诱导表达、热休克与全局转录因子gTME耐逆改造
底物共利用｜葡萄糖与木糖共利用改造、解除碳代谢物阻遏CCR、非粮生物质水解液适配、一碳甲醇与甲酸同化途径、木质纤维素水解液抑制物糠醛脱毒改造、甘油与乳清废液低成本底物高效利用
适应性进化与放大｜高通量耐受进化筛选、遗传稳定性传代评估、摇瓶与发酵罐代谢流差异、工业高产菌株多轮迭代复盘、恒化器与连续传代进化筛选高耐受株、基因组重测序逆向代谢工程解析机制
# 典型生物基化学品细胞工厂
氨基酸与有机酸合成｜谷氨酸与赖氨酸高产途径重构、琥珀酸与乳酸还原TCA固定CO2、柠檬酸黑曲霉跨膜转运强化、3-羟基丙酸双途径平衡、L-苏氨酸与L-色氨酸外排转运体强化、丁二酸与衣康酸低pH耐酸酵母合成
萜类与芳香族合成｜甲羟戊酸MVA与MEP异戊二烯途径、莽草酸途径芳香族前体强化、乳品功能寡糖母乳低聚糖合成、可降解材料PHA单体比例调控、角鲨烯与番茄红素脂滴区室化储存、白藜芦醇与紫杉二烯植物途径重构
代谢建模与通量实训｜COBRApy载入大肠杆菌核心代谢网络模型、FBA计算不同碳源下理论最大产物得率、单双基因敲除表型与合成致死仿真、OptKnock筛选高产琥珀酸改造靶点组合、代谢瓶颈诊断与途径重编程方案撰写`,
      },
      {
        id: 'crs-2515270030',
        code: '2515270030',
        name: '蛋白质智能设计',
        module: '专业方向课',
        meta: '上游核心技术 · 1.5 学分 · 48 学时 · 第 3 学年秋',
        reqs: ['1.2', '1.3', '2.2', '2.3'],
        objective: '融合 AI 结构预测与定向进化开展工业酶理性改造',
        outline: `
# 蛋白质折叠与结构表征
结构解析基础｜X射线晶体学电子密度图、冷冻电镜Cryo-EM单颗粒重构、PDB数据库结构文件解析、核磁共振溶液构象动态表征、小角X射线散射SAXS解析溶液低分辨轮廓、圆二色谱CD与荧光光谱表征二级结构
作用力与能量面｜疏水核心堆积驱动力、氢键网络与盐桥稳定、折叠自由能ΔΔG热力学、拉氏图二面角立体化学校验、Rosetta全原子能量函数与打分项、π-π堆积与阳离子-π相互作用稳定
构象动态特征｜B因子与柔性环区分析、分子动力学模拟MD轨迹、RMSD与RMSF波动表征、变构通讯路径网络分析、主成分分析PCA提取蛋白集体运动模式、增强采样元动力学解析构象转换能垒
# 人工智能蛋白结构预测
深度学习折叠｜多序列比对MSA共进化信息、AlphaFold结构预测原理、pLDDT置信度与PAE误差图、多聚体复合物界面预测、AlphaFold3蛋白-配体-核酸联合复合物预测、RoseTTAFold三轨注意力几何等变网络
蛋白语言模型｜ESM语言模型嵌入表征、零样本突变适应度预测、进化保守位点自动识别、结构词表与序列联合生成、ProGen与ProtGPT2自回归功能序列生成、微调蛋白语言模型预测特定酶催化适应度
从头蛋白设计｜扩散模型RFdiffusion骨架生成、ProteinMPNN逆向折叠序列、功能基序支架精准移植、人工结合蛋白与纳米抗体设计、骨架-序列联合迭代与AlphaFold自洽过滤、从头设计荧光传感蛋白与金属结合酶
# 酶催化机制与理性设计
活性口袋工程｜底物分子对接Docking分析、催化三联体空间几何约束、底物结合通道扩宽与重塑、辅酶偏好性转换改造、过渡态类似物共晶结构指导定点改造、通道工程Caver分析底物进出与产物释放
立体与区域选择｜对映体过量值ee手性调控、关键残基丙氨酸扫描、过渡态模拟QM/MM计算、非天然催化反应混杂性开发、Kazlauskas规则与手性口袋空间位阻重塑、非天然卡宾与氮宾转移人工金属酶设计
半理性组合设计｜饱和突变SM与简并密码子NNK、CASTing组合活性位点测试、聚焦理性迭代位点突变FRISM、祖先序列重构ASR稳定骨架、智能减并简并密码子NDT/DBK缩减库容、热点残基协同上位效应成对饱和突变
# 定向进化与突变体库筛选
文库构建技术｜易错PCR随机突变调控、DNA改组与家族重排、体内连续定向进化PACE、交错延伸StEP体外重组、定点饱和突变QuikChange与多点同步引入、CRISPR碱基编辑原位饱和扫描突变库
筛选与表征方法｜显色荧光底物微孔板测定、微流控超高通量酶活分选、动力学参数kcat/Km高通量测定、酵母与噬菌体表面展示筛选、mRNA展示与核糖体展示超大文库淘选、自动化酶标仪连续动力学曲线批处理
机器学习辅助进化｜MLDE序列-功能回归模型、高斯过程主动采样迭代、上位效应与组合突变预测、小样本突变集特征编码评估、主动学习与贝叶斯优化降低湿实验轮次、图神经网络GNN融合三维微环境特征打分
# 工业酶热稳定性与固定化
热稳定性改造｜理性引入二硫键与脯氨酸、表面电荷重分布与盐桥优化、共进化一致序列回溯设计、熔解温度Tm差示扫描量热、FoldX与PROSS热力学稳定突变组合计算、环区缩短与柔韧高B因子区域刚性化
耐酸碱与有机溶剂｜工业极端pH耐受表面改造、有机共溶剂界面稳定策略、蛋白酶切敏感位点消除、高盐与高底物浓度耐受进化、表面带电残基等电点调控防盐析聚集、水化层维持策略提升极性溶剂耐受性
工业酶制剂与固定化｜物理吸附与共价交联固定化、磁性微球与MOF载体包埋、多酶级联共固定化催化、固定化酶连续柱反应器寿命评估、交联酶聚集体CLEAs无载体高载量固定、微胶囊包埋与膜反应器连续酶法转化
# 生物催化工艺与绿色酶工程
典型工业酶开发｜乳品凝乳酶与乳糖酶定向改造、手性医药中间体转氨酶催化、聚酯塑料降解PETase工程优化、生物催化剂工艺成本核算、手性酮还原酶与亚胺还原酶不对称催化、纤维素酶多组分协同高效糖化非粮生物质
多酶级联与工艺放大｜体外多酶级联无细胞生物催化、辅酶循环再生耦联反应体系、水相与两相体系产物原位结晶、生物催化原子经济性与吨级放大、高底物载量流加催化与时空产率优化、酶法合成替代多步化学合成绿色评估
蛋白质AI设计综合实训｜AlphaFold预测工业酶结构与pLDDT置信度评估、AutoDock分子对接定位催化口袋热点残基、FoldX计算单点与组合突变自由能变化ΔΔG、ESM零样本适应度打分筛选高活热稳定突变体、ProteinMPNN骨架逆向折叠序列设计与验证`,
      },
      {
        id: 'crs-2515270040',
        code: '2515270040',
        name: '底盘细胞设计',
        module: '专业方向课',
        meta: '上游核心技术 · 1.5 学分 · 24 学时 · 第 3 学年秋',
        reqs: ['1.2', '1.3', '4.1'],
        objective: '掌握模式与非模式工业底盘精简、耐逆重编程与高产适配设计',
        outline: `
# 工业底盘谱系与评估
底盘选型准则｜大肠杆菌与枯草芽孢杆菌底盘、酿酒酵母与解脂耶氏酵母底盘、谷氨酸棒杆菌食品级安全底盘、极端嗜盐菌开放发酵底盘
# 基因组精简与稳定改造
基因组工程｜冗余基因与插入序列定向删除、前噬菌体清除与噬菌体抗性、整合位点安全港筛选表征、无抗性染色体稳定整合系统
# 鲁棒性增强与底盘适配
耐逆与区室化｜酸热渗透压多重胁迫耐受工程、全局转录机器工程gTME、过氧化物酶体亚细胞区室化、低成本非粮碳源底物适配`,
      },
      {
        id: 'crs-2515270050',
        code: '2515270050',
        name: '细胞工程',
        module: '专业方向课',
        meta: '上游核心技术 · 2.0 学分 · 32 学时 · 第 3 学年秋',
        reqs: ['1.2', '2.1', '4.1'],
        objective: '掌握动植物细胞规模化培养、杂交瘤融合与工程细胞株构建技术',
        outline: `
# 动物细胞工程与建库
工程细胞培养｜无血清化学限定培养基设计、贴壁微载体与悬浮驯化放大、CHO单克隆株加压筛选与建库、杂交瘤细胞融合与单抗制备
# 植物细胞与次生代谢物
植物细胞工厂｜愈伤组织诱导与悬浮细胞培养、植物原生质体制备与电融合、发状根培养生产中蒙药活性成分、诱导子刺激次生代谢产物增产
# 干细胞与组织工程应用
细胞治疗与支架｜成体与多能干细胞定向分化、三维细胞球体与类器官构建、生物墨水3D打印组织支架、细胞制剂冷链与质量标准`,
      },
      {
        id: 'crs-1915261100',
        code: '1915261100',
        name: '胚胎工程与生命系统设计',
        module: '专业方向课',
        meta: '上游核心技术 · 2.0 学分 · 32 学时 · 第 3 学年春',
        reqs: ['1.2', '1.3', '3.2'],
        objective: '掌握哺乳动物生殖调控、胚胎操作与草原家畜种质创新设计',
        outline: `
# 配子发育与体外受精
生殖调控基础｜卵母细胞体外成熟培养技术、精子获能与体外受精IVF操作、显微受精ICSI精准操作原理、草原牛羊超数排卵激素调控
# 胚胎操作与克隆育种
胚胎工程核心｜早期胚胎体外发育培养体系、体细胞核移植SCNT克隆机制、胚胎分割与玻璃化超低温冷冻、胚胎移植同期发情管理
# 基因编辑与种质创新
生物育种前沿｜受精卵显微注射基因编辑育种、优良产奶与抗病性状分子改良、草原家畜种质资源库建设规范、动物生物育种伦理与安全监管`,
      },
      {
        id: 'crs-2315260210',
        code: '2315260210',
        name: '表观遗传学 B',
        module: '专业方向课',
        meta: '上游核心技术 · 2.0 学分 · 32 学时 · 第 3 学年春',
        reqs: ['1.2', '2.2'],
        objective: '阐明 DNA 甲基化、组蛋白修饰与非编码 RNA 对表达稳定性的调控',
        outline: `
# DNA甲基化与染色质重塑
表观修饰基础｜CpG岛甲基化建立与维持机制、TET双加氧酶主动去甲基化、核小体定位与ATP依赖染色质重塑、DNA甲基化亚硫酸盐测序表征
# 组蛋白密码与三维基因组
组蛋白修饰｜组蛋白乙酰化甲基化与磷酸化、表观读写擦除酶协同调控、增强子启动子三维染色质成环、ChIP-seq与ATAC-seq开放区分析
# 非编码RNA与工业应用
表达稳定性｜miRNA与lncRNA基因沉默网络、CHO细胞外源基因表观沉默防治、表观编辑dCas9-TET定向激活、环境胁迫跨代记忆机制`,
      },
      {
        id: 'crs-2515270100',
        code: '2515270100',
        name: '发酵工程',
        module: '专业方向课',
        meta: '中游规模生产 · 2.0 学分 · 32 学时 · 第 2 学年春',
        reqs: ['1.2', '2.1', '4.1', '4.2'],
        objective: '掌握培养基优化、灭菌、种子扩培及高密度补料分批发酵工艺',
        outline: `
# 工业发酵培养基设计与优化
原料选型与配比｜工业碳源糖蜜与淀粉水解液、玉米浆酵母粉等有机氮源、无机盐微量元素与前体添加、消泡剂选型与对溶氧影响、培养基成本核算与供应链稳定性、工业原料批次波动理化指标快检
试验设计优化｜单因素轮换与Plackett-Burman筛选、正交试验极差与方差分析、最陡爬坡与响应面法RSM、人工神经网络辅助配方寻优、Box-Behnken与中心复合设计CCD对比、多响应期望函数同步优化滴度与收率
营养调控策略｜碳氮比C/N对菌体生长影响、磷酸盐限制诱导次级代谢、分解代谢物阻遏解除技术、渗透压与底物初始浓度控制、流加限制性碳源避免溢流代谢、前体分批补加降低细胞毒性抑制
# 培养基灭菌与空气除菌
湿热灭菌动力学｜微生物热死灭一级动力学、阿伦尼乌斯方程与活化能、灭菌判据F0值与失败概率、分批实消蒸汽升温保温冷却、热敏营养组分褐变与美拉德反应控制、灭菌失败概率与罐容积比例缩放核算
连续灭菌工艺｜连续灭菌连消塔与维持罐、高温短时HTST营养保护优势、板式换热器热能回收计算、灭菌死角排查与疏水阀配置、连消喷射加热器汽液混合噪声与压降、无菌补料管路在线灭菌SIP验证
空气净化除菌｜深层纤维与疏水微孔滤膜、对数穿透定律与过滤器选型、空压机油水分离与降温除湿、滤芯完整性泡点与扩散流测试、三级空气除菌过滤站压降与寿命管理、压缩空气相对湿度控制防滤芯浸润
# 种子扩大培养与无菌管理
多级种子扩培｜斜面摇瓶至一二级种子罐、接种量种龄与移种标准制定、种子罐溶氧温度与形态监控、无菌差压移种管路操作规程、多级种子罐容积级比与接种周期匹配、孢子接种与菌丝体接种工艺特性差异
菌体活力质控｜菌丝形态镜检与染菌初筛、比生长速率与糖耗速率判据、噬菌体污染早期征兆识别、种子异常判定与备用切换机制、流式细胞术快速评估种子菌体活率、异常延滞期根因排查与补救措施
无菌屏障体系｜正压发酵与轴封无菌密封、取样阀与补料口在线蒸汽灭菌、发酵车间洁净分区管理、染菌事故分级追溯制度、磁力传动无轴封泄漏生物反应器屏障、机械双端面密封无菌冷凝水润滑监控
# 分批与补料分批发酵工艺
发酵动力学模型｜Monod生长动力学方程、底物与产物抑制动力学修正、Luedeking-Piret产物合成模型、比消耗速率与得率系数核算、Logistic菌体生长与产物关联动力学、底物维持系数与呼吸热关联建模
补料分批操作｜指数流加维持恒定比生长速率、溶氧反馈DO-stat补料、pH-stat酸碱联控补料策略、恒速与变速分段补料优化、底物浓度在线软测量反馈精确流加、两阶段温度与补料协同诱导表达策略
高密度发酵调控｜高细胞密度培养HCDC瓶颈、纯氧富集与罐压协同提升、乙酸等代谢副产物溢流抑制、分阶段变温诱导表达策略、高密度发酵呼吸商与尾气监测调控、微氧与高溶氧分段切换促产物积累
# 染菌诊断防控与发酵收率优化
染菌类型与诊断｜无菌试验斜面与肉汤检验、显微镜形态观察与杂菌鉴别、溶氧异常下降与pH骤变特征、尾气CO2与呼吸商异常判别、发酵前期中期后期染菌成因图谱分析、噬菌体裂解斑检测与异常泡沫识别
染菌防控与应急｜阀门垫片与换热盘管检漏、灭菌温度曲线复核与死角改造、轻度染菌挽救与彻底报废判定、彻底消杀与抗噬菌体菌株轮换、全车间空间雾化过氧化氢终末消毒、噬菌体污染后管路碱煮与高温蒸汽灭杀
工艺参数与收率｜发酵周期与时空产率优化、呼吸商RQ与代谢状态诊断、发酵液黏度与泡沫突变、放罐时机与下游衔接协同、发酵批间一致性统计与黄金批次模板、发酵成本拆解与单耗定额持续对标
# 发酵工程中试实验与放行交接
台式罐发酵实操｜5L全自动发酵罐组装与电极校准、空消实消蒸汽联锁程序运行、在线溶氧温度pH曲线实时记录、定时无菌取样测定OD600与残糖、发酵尾气分析仪校准与呼吸商RQ计算、补料蠕动泵流量标定与指数流加编程
发酵放罐与收率核算｜终点产物滴度HPLC定量分析、底物转化率与时空产率计算、CIP原位清洗碱洗酸洗流程、发酵批次生产记录规范填写、发酵液低温暂存与下游澄清交接标准、染菌应急演练与故障原因鱼骨图复盘
发酵工艺放大综合实训｜响应面法优化益生菌高密度发酵培养基、连消系统热衡算与蒸汽节能回收计算、5L至50L中试罐补料分批放大参数映射、高密度发酵溶氧级联与乙酸溢流抑制实操、工业发酵批次经济核算与工艺SOP编制`,
      },
      {
        id: 'crs-2515270110',
        code: '2515270110',
        name: '发酵工程实验',
        module: '专业方向课',
        meta: '中游规模生产 · 1.5 学分 · 48 学时 · 第 2 学年春',
        reqs: ['1.2', '2.1', '4.1'],
        objective: '掌握台式发酵罐装罐灭菌、在线监测、补料控制与发酵液分析实操',
        outline: `
# 摇瓶筛选与培养基优化
小试工艺实操｜单因素摇瓶碳氮源筛选、正交试验优化发酵培养基、种子液生长曲线与移种时机、摇瓶溶氧与装液量影响测试
# 台式发酵罐运行控制
全自动罐实操｜5L机械搅拌发酵罐电极校正、在位空消实消压力温度控制、溶氧与转速通气级联调控、定时无菌取样测菌浓残糖
# 产物测定与罐体清洗
分析与收尾｜发酵终点有机酸与酶活测定、糖酸转化率与得率核算、染菌镜检排查与异常处理、罐体CIP清洗与维护记录`,
      },
      {
        id: 'crs-2515270060',
        code: '2515270060',
        name: '生物制造概念与中试验证',
        module: '专业方向课',
        meta: '中游规模生产 · 2.0 学分 · 32 学时 · 第 3 学年春',
        reqs: ['1.3', '4.1', '4.2'],
        objective: '掌握生物工艺概念设计、技术经济评估与中试放大的工程验证流程',
        outline: `
# 生物工艺概念设计
流程规划｜生物制造全工艺链概念框图、上下游物料衡算与水电汽定额、原料路线与细胞工厂工艺比选、批次周期与年产能排产核算
# 技术经济与风险评估
可行性分析｜设备投资CAPEX与运行成本OPEX、单位产物制造成本敏感性分析、净现值与投资回收期评估、工艺技术就绪度TRL分级诊断
# 中试车间验证与转化
放大验证｜小试到中试工艺交接技术包、中试连续三批重现性验证、中试放大偏差根因排查、工业化技术转移标准操作规程`,
      },
      {
        id: 'crs-2515270070',
        code: '2515270070',
        name: '生物反应器设计与优化',
        module: '专业方向课',
        meta: '中游规模生产 · 2.0 学分 · 32 学时 · 第 3 学年春',
        reqs: ['1.3', '2.2', '4.2'],
        objective: '完成反应器构型选型、传质传热计算与中试产线放大规划',
        outline: `
# 生物反应器构型与选型
机械搅拌式反应器｜发酵罐高径比与装液系数、Rushton涡轮桨与轴流桨组合、挡板消除漩涡与气体分布器、顶置与底置磁力搅拌驱动、多级搅拌桨间距布置与气泛临界转速、非牛顿高黏度体系螺带与宽叶桨选型
气升与鼓泡塔｜内循环与外循环气升反应器、表观气速与气含率关联、无机械密封低剪切优势、多相流动循环液速计算、导流筒截面积比对循环推动力影响、气升反应器在高剪切敏感真菌发酵应用
新型与专用反应器｜固定床与流化床反应器、微载体灌流培养系统、一次性波浪与搅拌生物袋、微反应器高通量平行放大、连续灌流交替切向流ATF细胞截留、光生物反应器微藻光程与光衰减设计
# 气液传质与溶氧动力学
氧传递基础理论｜双膜理论液膜控制机制、体积氧传质系数kLa定义、氧传递速率OTR与摄氧率OUR、临界溶氧浓度Ccrit界定、亨利定律温度压力与离子强度修正、气泡聚并抑制剂对界面积a的调控
kLa测定与关联｜亚硫酸钠氧化法测定kLa、动态溶氧电极法响应校正、气体平衡尾气分析法测算、功耗比与表观气速经验关联式、尾气质谱高精度实时测算OUR与CER、搅拌通气功率下降曲线Michel-Miller关联
供氧强化策略｜提高通气量与液泛临界判据、多级搅拌桨分散气泡优化、微孔曝气与纯氧富集方案、提升罐压与氧载体强化传质、多级错流桨叶组合消除气穴提高分散、高溶氧需求期罐压与纯氧配比经济优化
# 发酵热衡算与传热优化
热负荷来源核算｜微生物代谢产热估算方法、搅拌机械输入热功当量、蒸发潜热与显热散失核算、总发酵热负荷峰值核算、呼吸热与耗氧量经验关联式精确核算、高温灭菌升温与降温阶段瞬态热负荷
换热结构设计｜外夹套与半管式盘管对比、罐内竖管排管与蛇管设计、外置板式换热器大罐循环、换热面积与安全裕量校核、罐内列管换热与防挂料清洗流道设计、大容积发酵罐外循环泵低剪切选型
温度控制优化｜冷却水入口温度与温差选取、热负荷突变温度超调抑制、结垢热阻与定期除垢维护、余热回收与节水型冷却设计、闭式冷却塔与冷水机组季节能耗优化、分段变温发酵工艺热交换动态响应
# 流体力学与剪切保护
混合时间与流场｜混合时间定义与示踪剂测定、循环时间与局部死区识别、补料口局部过浓梯度效应、非牛顿发酵液假塑性流变、大型发酵罐顶部补料与底部补料混合对比、pH与底物微环境异质性对菌株代谢影响
剪切应力与损伤｜叶端线速度与平均剪切率、Kolmogorov微涡旋尺度判据、丝状真菌菌丝断裂阈值、哺乳动物细胞剪切破裂防护、气泡破裂液面张力损伤与泊洛沙姆保护、搅拌桨功耗准数Np与雷诺数Re曲线
CFD流场仿真｜网格划分与湍流模型选择、气液两相欧拉-欧拉仿真、示踪剂浓度分布瞬态模拟、基于CFD的桨型挡板结构改进、群体平衡模型PBM预测气泡粒径分布、CFD耦合发酵动力学虚拟放大评估
# 反应器中试放大与偏差校正
放大准则对比｜几何相似与等单位体积功耗、等叶端线速度与等剪切率、等kLa与等溶氧放大策略、等混合时间与传质受限权衡、多准则冲突下基于限速步骤的主导准则选择、不同规模罐体液柱静压对溶氧二氧化碳影响
放大效应与诊断｜大罐溶解CO2累积毒害效应、顶底部静压差与气体膨胀、混合滞后引发微环境振荡、缩小模型Scale-down复现大罐波动、双室循环缩小模型模拟大罐底物溶氧振荡、大罐通气二氧化碳吹脱效率与pH漂移诊断
工程设计与规划｜带控制点管道仪表流程图PID、反应器材质316L表面粗糙度、公用工程蒸汽压缩空气配比、中试生产线布局与投资估算、生物发酵车间洁净度与防爆通风设计、压力容器设计规范与安全阀爆破片校核
# 反应器选型计算与工程实训
传质传热工程计算｜10吨级发酵罐几何尺寸与装液校核、通气搅拌功率与kLa关联计算、发酵高峰热负荷与盘管换热面积核算、安全阀泄放量与公用工程耗量清单、气液两相搅拌轴功率修正与电机选型、发酵罐外置板式换热器压降与循环流量校核
反应器流体与放大实训｜Fluent搭建搅拌罐三维网格与流场仿真、对比不同桨型气含率与混合时间分布、基于缩小模型模拟大罐补料局部过浓、编制中试发酵反应器工艺数据表与PID图纸、评估工业发酵罐放大瓶颈并提出结构改造方案`,
      },
      {
        id: 'crs-2515270080',
        code: '2515270080',
        name: '过程控制与自动化',
        module: '专业方向课',
        meta: '中游规模生产 · 2.0 学分 · 32 学时 · 第 3 学年春',
        reqs: ['1.3', '2.2', '4.2'],
        objective: '配置发酵过程在线传感、PAT 软测量与多变量 PID 闭环控制',
        outline: `
# 生物过程在线传感与检测
理化常规传感器｜pH玻璃电极与在位灭菌耐受、光学荧光溶氧电极测量原理、PT100热电阻高精度测温、压力质量流量与称重传感、电极在位蒸汽灭菌后斜率与零点漂移检定、热式质量流量计精准计量通气与补氧流量
生物量与尾气监测｜电容法在线活细胞生物量监测、近红外浊度光密度探头、尾气顺磁氧与红外CO2分析、在线尾气质谱实时呼吸商、在线微流控芯片取样与生物传感器耦合、多通道尾气切换阀标定与零点气体校验
传感器标定维护｜两点缓冲液pH标定与斜率诊断、溶氧零点与空气饱和度标定、电极响应滞后与漂移补偿、传感器冗余配置与故障切换、离线取样数据校准在线仪表软修正算法、仪表预防性维护周期与备件寿命管理
# 经典反馈与PID控制原理
控制回路基础｜被控对象传递函数与阶跃响应、纯滞后与时间常数辨识、反馈控制框图与稳态误差、执行机构调节阀与变频泵特性、调节阀等百分比与线性流量特性选型、气动隔膜阀无菌结构与死区消除设计
PID控制器整定｜比例积分微分三作用机理、Ziegler-Nichols工程整定法、积分饱和现象与抗饱和策略、超调量调节时间性能指标、内模控制IMC整定兼顾响应速度与鲁棒性、变增益PID适配发酵不同时相非线性特性
复杂控制结构｜串级控制抑制夹套水温扰动、前馈控制补偿补料热负荷、分程控制协调酸碱双阀调节、比值控制维持通气与补氧比例、Smith预估器补偿在线取样分析大纯滞后、选择性超驰控制保护反应器压力安全上限
# 溶氧pH温度多变量耦合控制
溶氧级联控制｜搅拌转速优先与通气量联动、罐压微调与纯氧补充级联、低剪切模式氧分压优先策略、避免溶氧振荡的死区参数设置、多级溶氧级联切换平滑无扰过渡设计、基于摄氧率变化率的前馈溶氧稳定控制
pH与补料联动｜氨水与磷酸自动流加控pH、碳源耗尽pH反跳信号识别、补料与pH协同解耦避免过补、发酵中后期碱耗量代谢指示、弱缓冲培养基pH控制滞后防超调策略、利用pH-stat与DO-stat双判据防误触发补料
泡沫与液位控制｜电极式与电容式泡沫探测、机械消泡桨与脉冲加消泡剂、消泡剂过量对kLa抑制防护、液位与罐重高精度闭环管理、消泡剂定时限量联锁防止过量抑制氧传质、罐重变送器扣除通气扰动实时估算装液量
# PAT过程分析与软测量技术
在线光谱PAT｜拉曼光谱原位监测底物产物、近红外NIR无损多组分检测、中红外ATR光谱特征峰解析、光谱基线校正与去噪预处理、荧光二维光谱同步捕捉辅酶与蛋白表达、光谱探头抗气泡与菌体附着光学窗口设计
化学计量学建模｜偏最小二乘PLS光谱定量模型、主成分分析PCA降维提取特征、外部样本验证与RMSEP评估、多批次模型迁移与在线更新、正交信号校正OSC剔除温度浊度背景干扰、区间偏最小二乘iPLS优选特征波段
状态估计软测量｜基于尾气数据的OUR/CER软测量、扩展卡尔曼滤波EKF状态估计、质量守恒软测量推算生物量、关键质量属性CQA实时关联、粒子滤波非线性状态估计追踪底物浓度、融合机理平衡与PLS光谱的混合软测量
# 批控制标准ISA-88与SCADA监控
ISA-88批控制｜物理模型单元设备与控制模块、配方分层主配方与控制配方、阶段逻辑与状态机转换管理、电子批记录EBR与审计追踪、配方参数版本控制与权限分级电子签名、多品种柔性车间设备单元动态分配调度
PLC与SCADA架构｜工业PLC梯形图与顺控逻辑、OPC-UA工业通讯协议集成、SCADA人机界面HMI报警设计、联锁保护与紧急停车ESD系统、冗余PLC热备切换保障连续发酵不中断、工业防火墙与OT车间控制系统网络安全
统计过程监控｜多变量统计过程控制MSPC、批次轨迹展开与黄金批次包络、霍特林T²与SPE异常早期报警、批次偏离根因贡献图诊断、多向主成分分析MPCA监控三维批次数据、早期异常报警响应时间与误报率平衡优化
# 生物过程动态模拟与控制实训
控制回路仿真调试｜Simulink搭建发酵罐温度串级控制模型、PID参数整定对比超调量与抗扰动性能、溶氧级联转速风量补氧逻辑仿真验证、前馈补偿抑制补料引发的温度波动、辨识发酵罐换热纯滞后并设计Smith预估器、模拟电极漂移故障测试冗余切换保护逻辑
批控制与PAT综合实训｜编写ISA-88发酵罐自动CIP/SIP顺控程序、利用拉曼光谱数据集建立PLS残糖定量模型、基于黄金批次包络实现多变量MSPC异常报警、配置SCADA监控画面并演练联锁安全处置、输出符合GMP电子批记录要求的工艺曲线报告`,
      },
      {
        id: 'crs-2515270090',
        code: '2515270090',
        name: '生物过程模拟与放大',
        module: '专业方向课',
        meta: '中游规模生产 · 2.0 学分 · 32 学时 · 第 3 学年春',
        reqs: ['1.3', '2.2', '4.2'],
        objective: '运用过程模拟软件与动力学建模开展全流程仿真与工业放大优化',
        outline: `
# 生物过程动力学与建模
数学模型构建｜非结构与结构化细胞生长模型、底物产物抑制与死灭动力学、传质反应耦合微分代数方程、实验数据参数辨识与灵敏度
# 全流程工艺模拟软件
流程仿真｜SuperPro Designer单元模块配置、上下游发酵纯化全流程物料衡算、瓶颈工序识别与设备排程甘特图、批次数与水电汽峰值负荷分析
# 放大偏差诊断与校正
跨尺度映射｜小试中试生产罐混合时间对比、缩小模型验证大罐微环境振荡、放大收率衰减根因建模解析、数字孪生驱动放大参数寻优`,
      },
      {
        id: 'crs-2515270120',
        code: '2515270120',
        name: '发酵工程绿色制造技术',
        module: '专业方向课',
        meta: '中游规模生产 · 2.0 学分 · 32 学时 · 第 3 学年春',
        reqs: ['1.4', '3.2', '4.3'],
        objective: '设计“零废弃发酵”工艺、副产物资源化及全生命周期碳足迹方案',
        outline: `
# 绿色生物制造与零废弃理念
双碳与绿色原则｜国家双碳战略与生物经济机遇、绿色化学十二原则工程映射、原子经济性与E因子评估、零废弃发酵闭环设计范式、清洁生产审核与单位产品综合能耗对标、绿色工厂评价指标与生物制造行业标准
非粮生物质原料｜木质纤维素农业废弃物构成、秸秆预处理与酶解糖化、糖蜜乳清废液等副产利用、非粮原料抑制物脱毒策略、玉米芯与甜菜粕北疆特色农副原料利用、一步法同步糖化共发酵SSCF降本增效
原位耦合强化｜膜耦合原位产物移除ISPR、高底物浓度节水发酵工艺、无灭菌嗜盐菌开放发酵、绿色反应溶剂替代传统有机溶剂、双水相原位萃取解除高浓度产物反馈抑制、高固含量浓醪发酵大幅削减废水产生量
# 清洁发酵与水能梯级回用
水资源闭环回用｜发酵母液与洗水膜法回用、冷凝水与冷却水梯级利用、CIP清洗液回收再生利用、北疆干旱区节水冷却塔优化、分质回用减少新鲜水单耗工艺网络集成、发酵车间水平衡测试与零液体排放ZLD探索
过程节能降耗｜连消热交换预热能量回收、高效率节能搅拌桨降低电耗、余热驱动低温浓缩与干燥、变频控制匹配空压机负荷、发酵尾气余压回收与空压机群联控节能、热泵蒸发浓缩替代传统多效蒸汽浓缩
绿色工艺优化｜低盐无铵绿色培养基配方、减少酸碱中和盐分排放、连续发酵降低清洗灭菌频次、生物催化替代高污染化学合成、无有机溶剂水相结晶减少VOCs排放、酶法脱色脱胶替代传统强酸强碱工艺
# 发酵菌渣与废液高值资源化
菌体蛋白资源化｜发酵菌渣灭活脱毒处理技术、单细胞蛋白饲用高值转化、酵母细胞壁多糖与核酸提取、菌渣制备生物有机肥工艺、菌体酶解制备氨基酸螯合微肥与诱食剂、菌渣生物安全性与工程菌DNA残留消解
发酵废液提取｜高浓度有机废液膜浓缩回收、母液残留氨基酸与有机酸提取、腐植酸与水溶肥副产物开发、发酵废液生物炭与土壤改良剂、纳滤分盐实现废液中硫酸铵结晶回用、发酵浓缩液制备北疆盐碱地微生物改良剂
农牧循环耦合｜草原牧草青贮乳酸菌绿色发酵、乳品加工乳清废液发酵转化、农牧废弃物发酵制备生物基料、种养加一体区域生态循环链、发酵菌渣反刍动物饲喂营养价值评估、奶牛养殖粪污沼液与牧草种植养分闭环
# 工业废水厌氧产沼与深度处理
高浓废水厌氧｜UASB与IC厌氧反应器原理、有机废水产甲烷沼气回收、厌氧氨氧化低碳脱氮工艺、沼气脱硫提纯锅炉并网供能、厌氧颗粒污泥培养与高硫酸盐抑制调控、沼气热电联产CHP支撑发酵车间蒸汽电力
好氧与深度处理｜A/O与MBR膜生物反应器、高级氧化降解难降解COD、反渗透RO中水回用达标排放、高盐浓水蒸发结晶分盐、芬顿与臭氧催化氧化破环难降解抗生素残留、生物活性炭BAF深度净化保障回用水质
废气除臭治理｜发酵尾气生物滤池除臭技术、VOCs冷凝吸附与催化燃烧、喷雾干燥尾气粉尘回收、厂界恶臭在线监测与合规、酸碱化学洗涤耦合生物滴滤协同除臭、发酵尾气除沫器减少气溶胶外逸损耗
# 生命周期评价与碳足迹核算
LCA方法框架｜ISO 14040生命周期评价四阶段、功能单位与系统边界划定、清单分析LCI物料能耗采集、影响评价全球变暖与酸化潜力、摇篮到大门与摇篮到坟墓边界情景对比、多产物副产物分配质量法与经济价值法
产品碳足迹核算｜ISO 14067产品碳足迹标准、Scope1/2/3碳排放因子库、生物源固碳与化石碳替代核算、发酵电力与蒸汽碳排敏感分析、绿电直供与生物质锅炉替代燃煤降碳核算、碳足迹不确定性蒙特卡洛模拟分析
绿证与绿色经济｜绿色制造技术经济综合评估TEA-LCA、碳交易与欧盟碳边境机制CBAM应对、生物基产品绿色认证标签、企业ESG可持续发展披露、全生命周期减碳边际成本曲线MACC分析、绿色供应链审核与低碳产品市场溢价评估
# 绿色制造工艺设计与碳核查实训
零废弃闭环方案设计｜核算典型发酵工厂水电汽物料平衡、设计菌渣饲用与废水厌氧产沼耦合路线、评估母液膜回用对废水COD削减贡献、编写发酵车间清洁生产审核改进方案、模拟计算CIP酸碱回收与冷凝水回用节水率、设计北疆乳业乳清废液高值发酵闭环工艺
LCA碳足迹核算实训｜使用OpenLCA搭建生物发酵产品生命周期模型、导入原料蒸汽电力清单计算单位产品碳足迹、识别发酵碳排放热点工序并制定减碳路径、对比化学合成与生物制造路线温室气体减排、完成生物基产品绿色合规与TEA-LCA评估报告`,
      },
      {
        id: 'crs-1915260340',
        code: '1915260340',
        name: '生物分离工程',
        module: '专业方向课',
        meta: '下游应用技术 · 2.0 学分 · 32 学时 · 第 2 学年春',
        reqs: ['1.2', '2.1', '4.1', '4.2'],
        objective: '集成破壁澄清、膜浓缩、多步层析纯化与冻干干燥以优化收率',
        outline: `
# 发酵液预处理与固液分离
预处理调控｜发酵液等电点絮凝与凝聚、助滤剂硅藻土预涂降低滤阻、发酵液黏度降低酶解预处理、热处理变性去除杂蛋白、阳离子聚电解质絮凝去除核酸与细胞碎片、酸碱调质与低温静置降低胞内目标蛋白降解
固液离心过滤｜板框压滤与真空转鼓过滤、碟片式离心机沉降系数计算、管式高速离心机收集菌体、连续离心澄清收率与浊度控制、错流微滤澄清替代传统离心能耗对比、深层过滤滤板截留胶体杂质保护下游膜柱
细胞破碎技术｜高压均质机破碎压力与次数、高速珠磨机剪切与冷却控制、超声破碎与酶解化学破壁、胞内包涵体释放与碎片清除、多次高压均质粒径微细化对下游澄清影响、渗透压休克选择性释放周质空间目标蛋白
# 萃取沉淀与膜分离浓缩
沉淀与盐析｜硫酸铵分级盐析Hofmeister序列、等电点沉淀与有机溶剂沉淀、聚乙二醇PEG选择性沉淀、沉淀颗粒老化与离心分离、非离子聚合物与盐双水相温和沉淀蛋白、低温乙醇分级沉淀血浆与重组蛋白工艺
萃取分离技术｜溶剂液液萃取分配系数与pH、双水相萃取PEG/盐体系分配、反胶团萃取保护生物活性、超临界CO2萃取天然活性物、多级逆流离心萃取机强化传质与分相速度、离子液体与低共熔溶剂绿色萃取天然产物
膜分离浓缩技术｜微滤超滤纳滤截留分子量MWCO、切向流过滤TFF跨膜压差TMP、浓差极化与凝胶层限制通量、在线碱洗酶洗与次氯酸钠再生、恒流渗透控制优化超滤浓缩与洗滤换液倍数、中空纤维与平板膜包剪切力及放大选型
# 色谱层析精细纯化工艺
层析基础理论｜分配系数分辨率与塔板高度、范德姆特方程与流速优化、线性梯度洗脱与阶段洗脱、动态载量DBC突破曲线测定、装柱对称因子与理论塔板数HETP柱效评价、柱床压缩与壁效应对大规模层析峰展宽影响
离子与疏水层析｜阳阴离子交换层析电荷结合、pH与离子强度选择性洗脱、疏水相互作用层析HIC高盐上样、混合模式层析去除紧密杂质、流穿模式阴离子层析高效清除宿主DNA与病毒、疏水配基链长与盐类型对蛋白保留构象影响
亲和与排阻层析｜Protein A与金属螯合亲和层析、配基脱落与洗脱pH耐受控制、分子排阻脱盐与聚体去除、连续层析模拟移动床SMB、亲和配基耐碱改造耐受0.5M氢氧化钠在位清洗、多柱周期性逆流层析PCC提升填料利用率
# 蛋白复性与病毒清除保障
包涵体复性工艺｜包涵体洗涤与尿素盐酸胍变性、稀释透析与柱上层析复性、氧化还原谷胱甘肽二硫键形成、精氨酸等助溶剂抑制聚体生成、脉冲分批稀释复性控制低浓度抑制错误折叠、复性过程折叠中间体聚集动力学在线监测
病毒灭活与去除｜低pH孵育与S/D有机溶剂灭活、除病毒纳滤膜20nm孔径截留、阴离子层析流穿去除病毒、病毒清除验证对数减少值LRV、指示病毒加标缩小模型合规清除验证设计、两步正交不同机制病毒去除安全边际核算
热原与杂质脱除｜内毒素亲和吸附与超滤截留、宿主细胞蛋白HCP分层去除、宿主残留DNA高效清除策略、工艺相关浸出物析出物控制、去热原高温干热与超滤截留内毒素团簇、多步层析正交组合实现杂质ppm级深度脱除
# 结晶干燥制剂与下游收率评估
结晶精制工艺｜过饱和度控制与介稳区宽度、冷却蒸发与等电点结晶、晶种投加控制晶体粒度分布、重结晶提纯与母液循环利用、溶析结晶溶剂比例优化减少细晶夹带母液、晶体晶习与多晶型控制提升过滤干燥效率
干燥与活性保护｜喷雾干燥雾化与进出风温度、真空冷冻干燥共晶点与升华曲线、海藻糖蔗糖冻干保护剂配方、成品残余水分与复溶稳定性、流化床造粒干燥制备耐贮存工业酶制剂微粒、冻干机板层温度退火工艺加速冰晶升华
全流程收率优化｜单步收率与总收率乘积效应、纯化倍数与比活力平衡表、下游成本占比与瓶颈步骤诊断、上下游集成设计简化分离步骤、层析树脂寿命循环验证与单批填料摊销核算、连续流下游纯化集成降低厂房占地与缓冲液耗量
# 生物分离纯化综合实验实训
破壁超滤与层析实操｜高压均质破壁率与蛋白释放测定、切向流超滤浓缩通量与TMP曲线绘制、AKTA离子交换层析线性盐梯度纯化、分子排阻脱盐与SDS-PAGE纯度检验、测定离子交换树脂10%动态突破载量DBC、在线监测紫外280nm电导率与pH收集目标峰
下游工艺设计与优化实训｜制定重组蛋白三步纯化工艺路线与缓冲液清单、核算全流程各步收率纯化倍数与树脂成本、设计包涵体稀释复性氧化还原正交优化方案、评估切向流膜清洗水通量恢复率与寿命、编写生物分离纯化中试工艺规程与偏差预案`,
      },
      {
        id: 'crs-2315280470',
        code: '2315280470',
        name: '免疫生物技术',
        module: '专业方向课',
        meta: '下游应用技术 · 1.5 学分 · 24 学时 · 第 2 学年春',
        reqs: ['1.2', '2.1', '4.1'],
        objective: '掌握抗原抗体反应原理、单克隆抗体制备与免疫检测核心技术',
        outline: `
# 免疫应答与抗原抗体
免疫学基础｜固有免疫与适应性免疫机制、抗原表位与免疫原性设计、免疫球蛋白结构与五类功能、补体激活与细胞因子调控
# 抗体工程与疫苗制备
单抗与疫苗｜杂交瘤单克隆抗体制备工艺、噬菌体展示筛选人源化抗体、纳米抗体VHH结构与表达优势、灭活亚单位与重组疫苗设计
# 免疫分析与诊断应用
检测技术｜ELISA夹心与竞争法定量检测、胶体金免疫层析试纸条原理、免疫荧光与流式表面抗原分型、生物制品免疫原性评价标准`,
      },
      {
        id: 'crs-2315260730',
        code: '2315260730',
        name: '精准智能递药与靶向治疗',
        module: '专业方向课',
        meta: '下游应用技术 · 2.0 学分 · 32 学时 · 第 4 学年秋',
        reqs: ['1.3', '2.3', '4.1'],
        objective: '掌握纳米递药载体设计、刺激响应释药与核酸蛋白精准靶向递送原理',
        outline: `
# 药物递送屏障与载体
递送基础｜生物大分子口服与跨膜屏障、脂质体与聚合物纳米粒载体、外泌体与仿生细胞膜递药系统、聚乙二醇化长循环隐身修饰
# 靶向策略与智能响应
精准控释｜肿瘤EPR被动靶向与配体主动靶向、pH酶与氧化还原微环境响应释药、微针经皮与肺部吸入递送技术、控释微球长效缓释动力学
# 核酸与蛋白药物递送
前沿转化｜mRNA可电离脂质纳米粒LNP设计、GalNAc肝靶向siRNA偶联递送、抗体偶联药物ADC连接子设计、纳米制剂粒径电位与安全性评价`,
      },
      {
        id: 'crs-2315260860',
        code: '2315260860',
        name: '天然产物分析技术',
        module: '专业方向课',
        meta: '下游应用技术 · 2.0 学分 · 32 学时 · 第 3 学年秋',
        reqs: ['1.2', '2.1', '4.1'],
        objective: '掌握中蒙药及植物天然活性成分提取、分离纯化与波谱结构鉴定方法',
        outline: `
# 天然产物化学分类与提取
成分与提取｜黄酮萜类生物碱与皂苷结构特征、超声微波与超临界绿色提取、大孔吸附树脂富集与脱色工艺、中蒙药北疆特色药材活性资源
# 现代分离与指纹图谱
分离表征｜硅胶与反相制备液相精准分离、高速逆流色谱HSCCC无载体分离、HPLC多成分指纹图谱相似度评价、液质联用高分辨质谱组分快速去重
# 结构鉴定与生物转化
鉴定与转化｜紫外红外与一维二维核磁结构解析、圆二色谱确定手性天然产物绝对构型、微生物与酶法定向转化提升活性、天然产物质量标准与稳定性研究`,
      },
      {
        id: 'crs-1915280220',
        code: '1915280220',
        name: '天然产物分析技术实验',
        module: '专业方向课',
        meta: '下游应用技术 · 1.5 学分 · 48 学时 · 第 3 学年秋',
        reqs: ['1.2', '2.1'],
        objective: '训练植物活性成分提取、薄层与柱层析分离及 HPLC 含量测定实操',
        outline: `
# 提取浓缩与薄层鉴别
提取初筛｜黄芪或甘草总黄酮超声回流提取、旋转蒸发减压浓缩操作规范、硅胶薄层层析TLC展开与显色、比移值Rf定性比对标准品
# 柱层析分离与纯化
制备分离｜大孔树脂吸附与乙醇梯度洗脱、常压硅胶柱装柱与洗脱分段收集、重结晶精制与熔点纯度判定
# 含量测定与抗氧化评估
定量分析｜高效液相色谱外标法测有效成分、分光光度法测定总多酚总黄酮、DPPH自由基清除抗氧化活性评价`,
      },
      {
        id: 'crs-2515270130',
        code: '2515270130',
        name: '现代生物技术仪器分析实验',
        module: '专业方向课',
        meta: '下游应用技术 · 1.5 学分 · 48 学时 · 第 3 学年春',
        reqs: ['1.2', '2.1', '4.1'],
        objective: '熟练操作 HPLC、GC、荧光定量 PCR 及流式等大型精密分析仪器',
        outline: `
# 色谱质谱精密实操
色谱分析｜HPLC反相梯度测定发酵有机酸、气相色谱GC定量分析挥发醇类、液质联用样品前处理与谱图解析、标准曲线线性与加标回收验证
# 分子与细胞分析仪器
高精表征｜实时荧光定量qPCR相对表达分析、荧光分光光度计测蛋白构象变化、圆二色谱分析蛋白二级结构含量、流式细胞仪多色荧光检测实操
# 大型仪器数据规范
质量控制｜大型仪器系统适用性SST核查、异常色谱峰拖尾分叉故障排查、原始谱图审计追踪与规范报告撰写`,
      },
      {
        id: 'crs-2515270140',
        code: '2515270140',
        name: '生物药物设计与开发',
        module: '专业方向课',
        meta: '下游应用技术 · 2.0 学分 · 32 学时 · 第 3 学年春',
        reqs: ['1.3', '1.4', '4.1'],
        objective: '贯通生物药靶点筛选、单抗与疫苗工艺及临床前合规开发全流程',
        outline: `
# 生物药靶点与分子设计
靶点发现验证｜疾病通路关键靶标识别、基因敲除与单细胞验证靶点、生物大分子成药性评估、先导候选分子筛选流程、多组学大数据驱动新靶点发掘与成药性排序、表面等离子共振SPR测定候选分子亲和力KD
分子工程设计｜抗体人源化与亲和力成熟、双特异性抗体与多抗结构、抗体偶联药物ADC载荷连接子、融合蛋白Fc长效半衰期改造、Fc段突变调控ADCC/CDC免疫效应功能、基于结构与AI预测规避抗体易聚与脱酰胺热点
生物药分类特征｜单克隆抗体与重组蛋白药物、多肽药物与重组激素制剂、核酸药物mRNA与siRNA特征、细胞与基因治疗产品前沿、溶瘤病毒与CAR-T细胞治疗CMC工艺特征、重组凝血因子与酶替代疗法药学要点
# 重组蛋白与单抗药物开发
工程细胞株构建｜CHO细胞株转染与加压筛选、单克隆源性成像验证、主细胞库MCB与工作细胞库WCB、细胞株60代传代稳定性评估、自动化高通量单克隆挑取与滴度初筛平台、细胞库内外源因子无菌支原体全面检定
上游与下游CMC｜灌流与补料分批平台工艺、Protein A亲和三步纯化平台、关键质量属性CQA全谱表征、糖基化异质性与半衰期改造、工艺参数设计空间DoE界定正常操作范围、多聚体电荷异质体与N端修饰工艺精细调控
生物类似药比对｜参比制剂多批次质量剖析、一级结构肽图与高级结构比对、体外生物学活性等效性评估、临床前药代相似性桥接、核磁与氢氘交换质谱HDX-MS高级结构比对、生物类似药头对头质量相似性统计学判定
# 动物疫苗与精准递药系统
动物疫苗工艺｜口蹄疫等病毒样颗粒VLP疫苗、悬浮细胞高密度培养扩增、超滤浓缩与密度梯度层析纯化、佐剂配伍与免疫效力攻毒评价、无血清悬浮BHK-21细胞高效产毒工艺放大、疫苗抗原灭活动力学验证与冷链效价稳定性
核酸与蛋白递药｜脂质纳米粒LNP微流控组装、mRNA加帽修饰与稳定化配方、靶向配体修饰主动递送机制、缓释微球与水凝胶长效递药、可电离阳离子脂质pKa调控内体逃逸效率、聚乙二醇化脂质比例调节粒径与体内分布
制剂处方与稳定｜蛋白聚集氧化脱酰胺降解路径、缓冲体系表面活性剂与稳定剂、预充针与冻干粉针包材相容性、加速与长期稳定性货架期预测、差示扫描荧光DSF高通量筛选最优缓冲配方、可见异物不溶性微粒与硅油迁移相容性评估
# 天然产物生物转化与生物材料
中蒙药生物合成｜特色天然产物代谢途径解析、细胞工厂异源绿色合成替代、酶法定向修饰提升生物利用度、有效成分指纹图谱质控标准、糖基转移酶催化天然产物水溶性与成药性改造、中蒙药活性单体多靶点网络药理学机制解析
医用生物材料｜可降解聚乳酸与胶原组织支架、透明质酸微生物发酵医美应用、重组人源化胶原蛋白合成制备、生物相容性与细胞毒性评价、医用级重组胶原蛋白三螺旋结构表征验证、植入级生物材料内毒素与免疫原性严格控制
功能食品与乳品｜母乳低聚糖HMO合成生物制造、乳铁蛋白重组表达与纯化、功能益生菌微胶囊包埋耐胃酸、新食品原料安全性毒理评估、乳铁蛋白铁饱和度与抑菌活性功能验证、新食品原料实质等同性与遗传毒性申报资料
# 临床前药代毒理与注册申报
药代动力学PK｜大分子药吸收分布代谢排泄、FcRn循环与靶点介导清除TMDD、免疫原性抗药抗体ADA评估、人用首次临床剂量换算策略、双抗与ADC毒素脱落血浆稳定性生物分析、群药代动力学模型支持临床给药方案优化
非临床安全性｜GLP急性与长期重复给药毒理、组织交叉反应TCR脱靶筛查、生殖毒性与致突变性评价、生物标志物伴随诊断开发、食蟹猴等种属相关性选择与安全药理评价、细胞因子释放综合征CRS体外全血预测
药政注册与知产｜IND临床试验申报资料CTD结构、药品上市许可持有人MAH制度、医药化合物与工艺专利布局、国际ICH多中心注册审评要求、突破性治疗药物与优先审评加速通道策略、工艺变更前后可比性研究与补充申请规范
# 生物药物研发转化案例实训
候选药CMC设计实训｜确定重组单抗药物关键质量属性CQA清单、规划从MCB建库到原液纯化的平台工艺流程、设计抗体糖型与聚体控制策略与分析方法、评估LNP包封率粒径与多分散系数工艺窗口、对比动物疫苗悬浮放大与贴壁工艺成本效益
注册合规与转化实训｜撰写生物药IND申报CTD模块三工艺描述大纲、分析生物药加速稳定性降解曲线预测有效期、模拟开展候选生物药自由实施FTO专利检索、评估创新动物疫苗从实验室到中试转化风险、完成生物药物临床前开发综合技术方案路演`,
      },
      {
        id: 'crs-2515270150',
        code: '2515270150',
        name: '生物制品质量控制',
        module: '专业方向课',
        meta: '下游应用技术 · 2.0 学分 · 32 学时 · 第 3 学年春',
        reqs: ['1.4', '3.1', '4.1'],
        objective: '执行 GMP 质量体系、药典检验、无菌监测与合规放行管理',
        outline: `
# GMP质量管理体系与法规准则
GMP法规框架｜药品生产质量管理规范GMP原则、中国药典生物制品总论与通则、ICH Q8/Q9/Q10质量源于设计、欧盟与FDA生物制品法规对标、新版GMP附录生物制品与无菌药品核心条款、药品上市许可持有人质量协议与受托生产监管
质量风险与文件｜失效模式影响分析FMEA风险评估、标准操作规程SOP编写受控分发、批生产记录审核与数据完整性、ALCOA+原始数据完整性要求、计算机化系统验证CSV与审计追踪复核规范、质量风险定期回顾与年度产品质量回顾PQR
生物安全与伦理｜生物安全法与实验室合规、高等级病原体与工程菌管理、生命伦理审查与科研诚信底线、医疗废物与生物安全无害化处置、两用生物技术合规审查与菌毒种双人双锁管理、生物制品生产车间活毒区负压隔离安全保障
# 洁净室环境监测与无菌保障
洁净区设计管控｜ABCD四级洁净区悬浮粒子标准、压差梯度单向流与换气次数、高效过滤器HEPA检漏测试、人流物流气锁更衣污染控制、隔离器与限制进出屏障系统RABS无菌防护、洁净区温湿度压差连续在线监控报警体系
环境微生物监测｜沉降菌浮游菌与表面接触碟、人员手部与洁净服微生物监测、警戒限与纠偏限趋势统计分析、洁净室臭氧与汽化过氧化氢灭菌、环境分离菌种库建立与耐药芽孢针对性消杀、无菌灌装区动态持续粒子与浮游菌联动监控
无菌工艺模拟｜培养基模拟灌装APS验证方案、干预操作最差条件挑战设计、无菌更衣资格确认与再确认、灭菌柜热分布与热穿透验证、生物指示剂嗜热脂肪地芽孢杆菌杀灭率验证、除菌过滤滤芯工艺液细菌截留挑战试验
# 理化纯度与杂质谱分析检验
理化与纯度分析｜反相与分子排阻HPLC纯度测定、毛细管电泳CE-SDS与cIEF电荷分析、肽图液质联用确认一级序列、渗透压pH外观与可见异物检验、圆二色谱与差示扫描量热表征蛋白高级结构、多角度激光散射SEC-MALS精确测定分子量聚体
工艺杂质定量｜宿主细胞蛋白HCP酶联免疫测定、宿主残留DNA qPCR灵敏检测、Protein A配基脱落残留分析、残留溶剂与重金属元素杂质ICP-MS、专属抗HCP多抗覆盖率双向电泳验证、工艺相关消泡剂表面活性剂痕量色谱检测
生物学活性测定｜基于细胞的增殖抑制效价测定、ELISA结合活性与亲和力SPR、参考品标定与平行线生物统计、方法转移与系统适用性要求、报告基因法替代动物实验测定单抗生物学活性、四参数逻辑曲线拟合计算半数有效浓度EC50
# 微生物无菌与外源因子检验
无菌与微生物限度｜薄膜过滤法与直接接种法无菌检验、方法适用性抑菌活性消除验证、非无菌产品微生物限度控制菌、快速微生物检测RMM技术前沿、隔离器内无菌检验避免假阳性操作规范、生物发光ATP与固相细胞计数快速无菌筛查
内毒素与热原｜细菌内毒素凝胶法与动态浊度法、鲎试剂灵敏度复核与干扰试验、重组C因子替代传统鲎试剂、单核细胞活化试验MAT测热原、样品最大有效稀释倍数MVD计算与干扰排除、非内毒素热原检出与家兔热原替代趋势
外源病毒与支原体｜支原体培养法与核酸扩增法、外源病毒细胞接种血吸附检测、逆转录病毒电镜与透射定量、NGS高通量测序广谱外源筛查、细胞基质成瘤性与致瘤性安全评价标准、牛源猪源胰酶与血清特定外源病毒专项检定
# 工艺验证偏差CAPA与质量放行
分析与工艺验证｜分析方法专属性线性精密度验证、三批连续工艺性能确认PPQ、清洁验证残留限度MACO计算、持续工艺确认CPV控制图监控、分析方法耐用性与中间精密度多实验室评估、基于毒理学ADE计算多产品共线清洁残留限度
偏差OOS与CAPA｜检验结果超标OOS与超趋势OOT、实验室调查与根本原因五问法、纠正与预防措施CAPA闭环验证、变更控制分级评估与审批、鱼骨图与故障树分析定位批次偏差根本原因、CAPA实施后有效性评估指标与再发率追踪
稳定性与放行｜加速与长期稳定性留样计划、强制降解研究验证指示能力、质量受权人QP批记录审核放行、产品召回演练与投诉追踪管理、冷链运输温度偏移模拟与极端温湿度稳定性、质量受权人独立放行核查清单与年度质量回顾
# 生物制品质量检验与合规实训
药典检验实操｜执行SEC-HPLC测定单抗单体与聚体纯度、开展动态显色法细菌内毒素定量与干扰试验、采用ELISA测定重组蛋白中宿主蛋白HCP残留、规范完成洁净室沉降菌浮游菌监测与记录、开展qPCR方法验证定量测定宿主残留DNA、配制标准品执行四参数曲线拟合测定生物效价
质量体系与审核实训｜编制重组蛋白原液质量标准与分析方法验证方案、模拟处理HPLC纯度OOS检验异常并撰写调查报告、运用FMEA识别无菌灌装环节高风险点制定CAPA、核算共线生产发酵罐清洁验证MACO限度标准、模拟质量受权人审核完整电子批记录并出具放行意见`,
      },
      {
        id: 'crs-2515270170',
        code: '2515270170',
        name: '生命伦理与安全',
        module: '专业方向课',
        meta: '下游应用技术 · 2.0 学分 · 32 学时 · 第 3 学年秋',
        reqs: ['1.4', '3.1', '3.2'],
        objective: '树牢生物安全红线、生命科技伦理与科研诚信法治合规意识',
        outline: `
# 国家生物安全法规体系
法律红线｜中华人民共和国生物安全法要义、病原微生物实验室分级BSL规范、人类遗传资源与生物种质保护、两用生物技术出口与风险监管
# 基因编辑与合成生物伦理
科技向善｜人体基因编辑伦理禁区与审查、人工智能赋能生命科学伦理边界、实验动物福利与3R伦理原则、转基因产品生态安全评价规范
# 科研诚信与实验室应急
安全文化｜学术不端与数据造假防范机制、危险化学品与高压气体安全管理、生物气溶胶泄漏应急处置演练、工程伦理案例研讨与责任担当`,
      },
      {
        id: 'crs-2515270160',
        code: '2515270160',
        name: '统计软件与应用',
        module: '专业方向课',
        meta: '跨专业方向 · 2.0 学分 · 32 学时 · 第 2 学年秋',
        reqs: ['1.1', '2.1', '2.2'],
        objective: '运用 R 与统计软件开展生物实验设计、方差检验与多变量数据分析',
        outline: `
# 生物统计描述与推断
统计基础｜正态分布检验与置信区间估计、单双样本t检验与非参数检验、单因素与双因素方差分析ANOVA、多重比较与p值校正控制假阳性
# 回归与实验设计软件实现
实验设计｜一元与多元线性回归模型诊断、正交试验与响应面方差分析、主成分分析与聚类热图可视化、生存分析与逻辑回归分类建模
# 统计软件工程实操
R与SPSS实战｜数据清洗与缺失值规范处理、发酵批间一致性方差分析、出版级生物统计图表脚本绘制、统计结果规范解读与报告撰写`,
      },
      {
        id: 'crs-2315260660',
        code: '2315260660',
        name: '生物信息',
        module: '专业方向课',
        meta: '跨专业方向 · 2.0 学分 · 32 学时 · 第 3 学年春',
        reqs: ['1.3', '2.2', '2.3'],
        objective: '掌握序列比对、基因组注释、转录组分析与蛋白结构生物信息检索工具',
        outline: `
# 生物数据库与序列比对
序列分析｜NCBI/UniProt/KEGG核心数据库检索、双序列动态规划全局局部比对、BLAST同源搜索与E-value判读、多序列比对Clustal与进化树构建
# 基因组与转录组分析
组学流程｜原核微生物基因组拼接与注释、次级代谢基因簇antiSMASH挖掘、RNA-seq差异表达基因筛选、GO功能与KEGG代谢通路富集
# 结构生物信息与菌株挖掘
功能预测｜蛋白质理化性质与跨膜区预测、同源建模与保守催化基序定位、非编码RNA与启动子元件预测、比较基因组挖掘工业高产靶点`,
      },
      {
        id: 'crs-2515270180',
        code: '2515270180',
        name: '生物制造与智能控制',
        module: '专业方向课',
        meta: '跨专业方向 · 2.0 学分 · 32 学时 · 第 3 学年秋',
        reqs: ['1.1', '1.3', '2.2', '4.2', '4.3'],
        objective: '应用多组学数据分析、Python 建模与数字孪生驱动智能生物制造',
        outline: `
# 生物制造多组学数据挖掘
序列与基因组分析｜高通量测序FASTQ质控与拼接、基因功能注释与同源序列比对、次级代谢合成基因簇BGC挖掘、比较基因组识别高产突变位点、三代长读长测序组装与甲基化修饰检测、泛基因组分析挖掘工业菌株核心与特有基因
转录与代谢组学｜RNA-seq差异表达基因筛选、KEGG代谢通路富集分析、LC-MS非靶向代谢组学峰提取、关键限速前体与副产物关联、单细胞转录组解析发酵群体表型异质性、靶向定量代谢组学追踪关键辅因子波动
多组学整合建模｜转录组数据约束代谢通量模型、蛋白表达与酶活相关性分析、多组学特征融合识别菌株瓶颈、公共数据库NCBI与BRENDA检索、加权基因共表达网络WGCNA识别关键模块、多组学特征融合预测菌株高产表型与瓶颈
# Python工艺数据分析与建模
科学计算基础｜NumPy数组与Pandas发酵批次表处理、时序传感器数据清洗与缺失填补、异常尖峰滤波与多批次时间对齐、Matplotlib工艺曲线可视化、多批次非等长发酵时序数据插值与重采样、多变量相关性热图与批次关键特征工程
统计与实验分析｜假设检验与方差分析ANOVA、多元线性与非线性最小二乘拟合、响应面回归模型构建与寻优、批次重现性与工艺能力指数Cpk、主成分分析PCA与偏最小二乘判别PLS-DA、混合效应模型分离批次与罐间随机误差
动力学参数反演｜SciPy常微分方程ODE数值求解、发酵生长与产率动力学参数拟合、参数敏感性分析与置信区间、实验数据与模型残差诊断、贝叶斯MCMC参数估计与后验不确定性量化、全局优化遗传算法求解非线性发酵参数
# 发酵过程数字孪生与仿真
机理与混合建模｜质量能量传递机理方程构建、神经网络与机理耦合混合模型、多尺度细胞代谢-反应器耦合、跨罐型放大数字孪生映射、物理信息神经网络PINN嵌入物料守恒约束、跨尺度发酵罐CFD流场与胞内代谢耦合
动态仿真与预测｜实时数据流驱动状态同步更新、未来时域底物耗尽与溶氧预测、不同补料曲线离线虚拟试错、异常染菌与换热故障仿真演练、在线数据同化卡尔曼滤波更新状态估计、虚拟试错评估补料曲线与诱导时机敏感性
软测量与虚拟仪表｜基于在线易测变量推断生物量、产物滴度实时软测量模型部署、模型漂移监测与在线增量更新、数字孪生可视化监控驾驶舱、迁移学习应对换菌株与换罐型软测量漂移、集成学习软测量置信区间实时输出监控
# 机器学习优化培养基与工艺
监督学习优化｜随机森林与XGBoost预测发酵滴度、特征重要性解析关键工艺因子、过拟合防范与模型可解释性SHAP、交叉验证与小样本泛化评估、小样本正则化回归与留一批次交叉验证、SHAP依赖图解析关键工艺参数交互效应
贝叶斯主动优化｜高斯过程代理模型与采集函数、贝叶斯优化迭代设计培养基配方、多目标帕累托优化滴度与能耗、自动化高通量实验闭环寻优、批次并行贝叶斯优化设计多孔板同步实验、约束贝叶斯优化在安全边界内寻找最优解
机器视觉与检测｜显微图像自动识别菌丝形态与孢子、菌落平板自动计数与污染识别、发酵液泡沫高度视觉监测、在线包装外观缺陷视觉质检、深度学习目标检测自动识别菌丝分支形态、在线显微流式成像实时监测细胞活率聚集
# 智能生物工厂集成与决策
工业数据底座｜实验室LIMS与制造执行MES集成、批次数据湖与工艺知识图谱构建、实时设备OEE与能耗碳排看板、电子批记录全链路数据贯通、工业时序数据库存储高频率传感器数据流、生物工艺本体与知识图谱赋能根因检索
智能调度与闭环｜多发酵罐并行排程与种子衔接、模型预测控制MPC在线优化设定值、预测性维护降低非计划停机、公用工程蒸汽冷量智能负荷分配、强化学习优化补料分批动态控制策略、基于数字孪生的发酵车间能源与产能协同
数智治理与伦理｜生物数据隐私与企业知识产权保护、AI算法决策可解释与人工复核机制、人机协同智能体辅助工艺诊断、国际智能生物制造标准对标、联邦学习实现多厂区隐私保护工艺协同建模、工业AI模型生命周期监控与漂移合规审计
# 跨学科综合实训与智能体开发
智能生物过程实训｜发酵历史批次数据集探索性分析、Python软测量回归模型训练部署、异常染菌早期报警阈值回测、生物制造工艺诊断智能体提示工程、基于Python构建多批次发酵黄金轨迹包络、贝叶斯优化开源库寻优模拟发酵培养基配方
生物数据挖掘与建模实训｜Python清洗对齐多批次发酵在线传感器时序表、SciPy拟合Monod生长与产物合成微分方程参数、XGBoost回归预测发酵滴度与SHAP特征归因、高斯过程贝叶斯优化迭代寻优培养基配方、异常染菌早期多变量统计预警模型回测
数字孪生与智能体实训｜混合神经网络-机理模型构建溶氧软测量仪表、发酵过程数字孪生状态同步与补料离线推演、显微图像目标检测计数菌落与污染识别、面向工艺故障诊断的领域知识库与智能体构建`,
      },
      {
        id: 'crs-2515270190',
        code: '2515270190',
        name: 'Python 程序设计',
        module: '专业方向课',
        meta: '跨专业方向 · 2.0 学分 · 32 学时 · 第 3 学年春',
        reqs: ['1.1', '2.2'],
        objective: '掌握 Python 编程、科学计算与生物序列及工艺数据自动化脚本开发',
        outline: `
# Python基础与数据结构
语法与控制｜变量类型与列表字典集合操作、分支循环与函数模块化封装、文件读写CSV与JSON数据解析、异常处理与面向对象编程基础
# 科学计算与数据可视化
工程工具库｜NumPy矩阵向量化数值计算、Pandas表格清洗分组聚合统计、Matplotlib与Seaborn多维绘图、SciPy拟合与微分方程求解
# 生物信息与工艺脚本
领域应用｜Biopython解析FASTA与GenBank序列、自动化批处理酶标仪检测数据、发酵传感器时序数据清洗脚本、轻量机器学习建模流程初探`,
      },
      {
        id: 'crs-2515270200',
        code: '2515270200',
        name: '生物材料及应用',
        module: '专业方向课',
        meta: '跨专业方向 · 2.0 学分 · 32 学时 · 第 4 学年秋',
        reqs: ['1.3', '3.2', '4.1', '4.3'],
        objective: '掌握生物基高分子、医用组织工程材料合成表征及绿色应用开发',
        outline: `
# 生物基高分子材料合成
绿色材料｜聚羟基脂肪酸酯PHA发酵合成、聚乳酸PLA聚合与结晶调控、细菌纤维素与透明质酸制备、生物基聚氨酯与可降解薄膜
# 医用生物材料与相容性
组织工程｜重组胶原蛋白水凝胶支架构建、壳聚糖海藻酸钠创面敷料、材料降解速率与力学性能匹配、细胞相容性与血液相容性评价
# 表征分析与产业应用
材料表征｜扫描电镜SEM与热重分析TGA、力学拉伸模量与孔隙率测定、医用植入材料灭菌与合规标准、生物可降解包装替代传统塑料`,
      },
      // === 实践（4 门）===
      {
        id: 'crs-2515270200-COG',
        code: '2515270200-COG',
        name: '认知实习',
        module: '实践',
        meta: '综合性实践 · 2.0 学分 · 2 周 · 第 2 学年秋',
        reqs: ['1.3', '3.2', '4.1'],
        objective: '深入区域乳业、生物医药与发酵企业一线，建立产业链全景工程认知',
        outline: `
# 生物制造企业一线认知
产业现场｜乳品益生菌发酵车间工艺观摩、动物疫苗洁净生产与质控流程、发酵工程公用工程与环保站认知、企业岗位职责与职业发展访谈
# 工艺链梳理与安全素养
工程启蒙｜入厂安全生产与GMP行为规范、全流程工艺框图现场测绘梳理、上下游成本能耗关键节点记录、认知实习总结报告与汇报交流
# 行业标准与职业规划
产业视野｜区域生物经济龙头企业技术对标、工艺研发与生产管理岗位胜任模型、个人专业方向与能力短板自评`,
      },
      {
        id: 'crs-2515270300',
        code: '2515270300',
        name: '创新研究',
        module: '实践',
        meta: '综合性实践 · 3.0 学分 · 48 学时 · 第 2-3 学年',
        reqs: ['2.1', '2.2', '3.1'],
        objective: '依托重点实验室与竞赛平台开展探索性科研训练与创新方案验证',
        outline: `
# 文献调研与课题立项
科研训练｜中英文前沿文献系统检索综述、科学问题凝练与实验假说提出、正交实验方案设计与对照设置、科研经费预算与进度甘特规划
# 实验实施与数据分析
课题攻关｜独立开展菌株构建或工艺测试、实验原始记录规范与异常复盘、多组学或动力学数据统计可视化、实验结果可重复性交叉校验
# 竞赛转化与成果汇报
创新表达｜iGEM合成生物学与生命科学竞赛、发明专利交底书与学术论文初稿、学术墙报制作与阶段答辩汇报`,
      },
      {
        id: 'crs-2315290480',
        code: '2315290480',
        name: '专业（毕业）实习',
        module: '实践',
        meta: '综合性实践 · 2.0 学分 · 4 周 · 第 4 学年秋',
        reqs: ['3.2', '4.1', '4.2', '4.3'],
        objective: '在合作企业研发、发酵或质控岗位顶岗实训，提升复杂一线工程胜任力',
        outline: `
# 企业岗位实战训练
一线胜任｜参与菌种筛选或发酵中试运行、执行下游分离纯化与QC检验SOP、协同排查现场工艺波动与偏差、遵守企业GMP安全与保密规范
# 工艺优化与成本分析
现场改进｜收集产线关键工艺参数与收率数据、识别能耗物耗与废液减排改进点、提出工艺优化或质量防错建议
# 工程反思与双导师考核
综合评估｜梳理岗位能力与课程知识映射、撰写企业生产实习工程实践报告、校企双导师岗位考核与答辩评价`,
      },
      {
        id: 'crs-1915290490',
        code: '1915290490',
        name: '毕业论文（设计）',
        module: '实践',
        meta: '综合性实践 · 6.0 学分 · 12 周 · 第 4 学年春',
        reqs: ['2.1', '2.2', '2.3', '3.1', '4.2', '4.3'],
        objective: '综合运用多学科知识完成生物制造科研课题或工厂工艺设计并规范答辩',
        outline: `
# 选题开题与方案论证
课题设计｜紧扣区域生物制造真问题选题、国内外研究进展与技术路线论证、实验或工厂工艺设计开题答辩、生物安全与实验伦理合规审查
# 课题研究与工程计算
深度实施｜系统开展湿实验或发酵车间设计、多组数据统计显著性与误差分析、物料热量衡算与设备选型图纸、工艺技术经济与绿色低碳评估
# 论文撰写与学术答辩
成果交付｜恪守科研诚信规范撰写学位论文、规范制作中英文摘要与图表文献、毕业设计答辩陈述与专家质询应答、研究资料归档与技术交接`,
      },
    ]

    const objTemplates = [
      u => `理解并掌握「${u}」的基本概念、核心机理与理论基础`,
      u => `能够运用「${u}」的定量方法与模型开展分析与计算`,
      u => `能够结合「${u}」的关键技术解决专业核心问题`,
      u => `能够围绕「${u}」开展工艺设计、参数调控与方案优化`,
      u => `能够依据「${u}」开展系统评价、合规质控与风险防控`,
      u => `具备「${u}」的综合实验实训、工程实践与协同应用能力`,
    ]

    const kpSummaryByCourse = []
    const allObjectiveSummaries = []
    courseCatalog.forEach(course => {
      addNode(course.id, 5, course.name, `${course.meta} · 编号 ${course.code} · 来源：内蒙古大学《生物制造专业教学计划表》`, {
        module: course.module || course.meta.split('·')[0].trim(),
      })

      // 解析课程教学单元与全部知识点
      const units = []
      for (const rawLine of course.outline.trim().split('\n')) {
        const line = rawLine.trim()
        if (!line) continue
        if (line.startsWith('# ')) {
          units.push({ name: line.slice(2).trim(), items: [] })
          continue
        }
        const [sectionName, leaves] = line.split('｜')
        if (!sectionName || !leaves || !units.length) continue
        const curUnit = units[units.length - 1]
        for (const leaf of leaves.split('、')) {
          const pointName = leaf.trim()
          if (!pointName) continue
          curUnit.items.push({ section: sectionName.trim(), point: pointName })
        }
      }

      // 每门课程按教学单元构建独立课程目标（主干核心与方向课 6 项，通识/基础/实验/实践课 2–4 项，含 OBE 能力导向描述）
      const objIds = units.map((unit, uIdx) => {
        const objId = `obj-${course.code}-${uIdx + 1}`
        const desc = objTemplates[uIdx % objTemplates.length](unit.name)
        addNode(objId, 6, `课程目标${uIdx + 1}`, desc, {
          courseId: course.id,
          objectiveIndex: uIdx,
        })
        connect(course.id, objId)
        allObjectiveSummaries.push(`${course.name} · 课程目标${uIdx + 1}：${unit.name}`)
        return objId
      })
      if (course.reqs.length && objIds.length) {
        const pairCount = Math.max(course.reqs.length, objIds.length)
        for (let i = 0; i < pairCount; i++) {
          connect(`req:${course.reqs[i % course.reqs.length]}`, objIds[i % objIds.length])
        }
      }

      // 课程目标 <-> 知识点 多对多关联（每个知识点归属主教学单元目标，并协同支撑同课程相关目标）
      let kpIndex = 0
      const objCount = objIds.length
      units.forEach((unit, uIdx) => {
        const primaryObjId = objIds[uIdx]
        unit.items.forEach(({ section, point }, itemIdx) => {
          kpIndex += 1
          const kpId = `kp:${course.code}:${kpIndex}`
          addNode(
            kpId,
            7,
            point,
            `${course.name}（${course.code}）· ${unit.name} · ${section} · 知识点梳理建议（待课程团队核验）`,
            {
              courseId: course.id,
              primaryObjectiveId: primaryObjId,
              unitIndex: uIdx,
              level: itemIdx === 0 ? 1 : 2,
            }
          )
          // 主关联
          connect(primaryObjId, kpId)
          // 多对多协同关联：基础/核心/方法知识点同步支撑后续应用与综合实践目标
          if (objCount >= 2) {
            if (itemIdx % 2 === 0) {
              const nextIdx = (uIdx + 1) % objCount
              if (nextIdx !== uIdx) connect(objIds[nextIdx], kpId)
            }
            if (objCount >= 3 && itemIdx % 3 === 0) {
              const synIdx = uIdx < objCount - 1 ? objCount - 1 : 0
              if (synIdx !== uIdx) connect(objIds[synIdx], kpId)
            }
            if (objCount >= 5 && itemIdx % 5 === 2) {
              const crossIdx = (uIdx + 2) % objCount
              if (crossIdx !== uIdx) connect(objIds[crossIdx], kpId)
            }
          }
        })
      })
      kpSummaryByCourse.push(`${course.name}（${kpIndex} 个知识点）`)
    })

    const totalKpCount = nodes.filter(n => n.layer === 7).length
    const totalObjCount = nodes.filter(n => n.layer === 6).length
    return {
      basis: '依据内蒙古大学《生物制造专业人才培养方案》（4 大培养目标细化为 20 项培养目标条目、12 项毕业要求指标点及 60 门课程教学计划表）与区域生物制造产业集群资料梳理构建；16 门核心与主干方向课程配置 6 项课程目标与 100+ 细分知识点，其余通识、基础、实验与实践课程同步补齐课程目标与知识点多对多支撑关系，供课程团队核验完善。',
      layers: [
        { index: 0, name: '产业链', count: chains.length, items: chains.map(c => c.label) },
        { index: 1, name: '产业环节', count: segments.length, items: segments.map(s => s.label) },
        { index: 2, name: '岗位', count: jobEntries.length, items: jobEntries.map(j => j.label) },
        { index: 3, name: '培养目标', count: panoramaGoals.length, items: panoramaGoals.map((g, i) => `目标${i + 1} · ${g.title}`) },
        { index: 4, name: '毕业要求指标点', count: indicatorList.length, items: indicatorList.map(i => `${i.code} ${i.name}`) },
        { index: 5, name: '课程体系', count: courseCatalog.length, items: courseCatalog.map(c => c.name) },
        { index: 6, name: '课程目标', count: totalObjCount, items: allObjectiveSummaries },
        { index: 7, name: `知识点（${totalKpCount}）`, count: totalKpCount, items: kpSummaryByCourse },
      ],
      nodes,
      edges,
    }
  }

  const panoramaModel = buildPanoramaModel()

  // Resource Center catalog grounded in IMU Life Sciences platforms & teaching plan
  const resources = [
    {
      id: 'res-1',
      type: '一流课程资源',
      title: '《分子生物学》国家级一流本科课程数字资源包',
      provider: '莫日根教授团队 · 生命科学学院',
      meta: '双语课件 · 48 讲微课 · 学科前沿论文导读',
      summary: '依托教育部首批国家级一流本科课程建设，覆盖基因复制、转录调控、表观遗传及合成生物元件设计专题。',
      tag: '国家级一流',
    },
    {
      id: 'res-2',
      type: '科研与实验平台',
      title: '省部共建草原家畜生殖调控与繁育国家重点实验室开放项目集',
      provider: '国家重点实验室 · 899 亩种质创新基地',
      meta: '研究型实验 16 项 · 仪器共享规范 · 生物安全指引',
      summary: '将国家级科研平台转化为本科研究型与创新型实验资源，支持高年级学生开展种质创新与胚胎工程实训。',
      tag: '国家重点实验室',
    },
    {
      id: 'res-3',
      type: '科研与实验平台',
      title: '国家生命科学本科实验教学示范中心三层次实验手册',
      provider: '国家实验教学示范中心',
      meta: '基础实验 · 研究型实验 · 创新型实验（49.5 实践学分）',
      summary: '对应《生物化学实验 B》《微生物学实验 B》《基因工程实验 B》《发酵工程实验》全流程标准操作规程（SOP）。',
      tag: '国家级示范中心',
    },
    {
      id: 'res-4',
      type: '产教融合案例',
      title: '呼和浩特乳业益生菌国产化与发酵工艺放大案例库',
      provider: '内蒙古大学 × 蒙牛集团 / 伊利集团联合教学组',
      meta: '真实工艺参数 · 菌种筛选流程 · 质控标准',
      summary: '依托校企联合实验室，围绕乳酸菌高密度发酵、菌株耐酸耐胆盐筛选及乳品营养包装材料转化构建工程案例。',
      tag: '校企共建',
    },
    {
      id: 'res-5',
      type: '产教融合案例',
      title: '动物新型疫苗中试发酵与 GMP 质量放行实训项目',
      provider: '内蒙古大学 × 金宇保灵 / 联邦制药（内蒙古）',
      meta: '生物反应器中试 · GMP 合规清单 · 零废弃环保闭环',
      summary: '面向生物医药与动物生物制品产线，覆盖上游细胞培养、中游过程控制、下游层析纯化及发酵副产物资源化处理。',
      tag: '生物医药实训',
    },
    {
      id: 'res-6',
      type: '培养方案与标准',
      title: '内蒙古大学生物制造专业人才培养方案与教学计划表（165 学分）',
      provider: '生命科学学院教学指导委员会',
      meta: '4 大培养目标 · 12 项毕业要求指标点 · 86 门课程清单',
      summary: '完整收录通识教育、专业类基础、专业核心、四大专业方向与综合性实践教学计划及矩阵支撑关系。',
      tag: '培养方案原文',
    },
    {
      id: 'res-7',
      type: '虚拟仿真与工具',
      title: '生物反应器流体传质与发酵过程数字孪生仿真套件',
      provider: '生物过程工程与智能控制教学团队',
      meta: 'Python 工艺建模 · 溶氧/pH 闭环调控 · 放大偏差模拟',
      summary: '服务《生物反应器设计与优化》《生物过程模拟与放大》《生物制造与智能控制》，支持在线参数调节与工艺演练。',
      tag: '数智实训',
    },
    {
      id: 'res-8',
      type: '科研与实验平台',
      title: '牧草与特色作物生物学教育部重点实验室天然产物资源库',
      provider: '教育部重点实验室 · 生物化学与生理学系',
      meta: '中蒙药活性成分 · 色谱质谱图谱 · 绿色合成路径',
      summary: '支撑《天然产物分析技术》《仪器分析》与酵母细胞工厂绿色合成天然产物研究性实验。',
      tag: '教育部重点实验室',
    },
  ]

  // 资源中心 · 交互课件（重磅沉浸式仿真实验介绍卡片）
  const interactiveCourseware = [
    {
      id: 'cw-pendulum',
      featured: true,
      code: 'MECHANICS / EXP.03',
      labBrand: 'NEXUS PHYSICS LAB',
      category: '物理与精密测量',
      title: '摆律天衡',
      subtitle: '单摆法测定重力加速度',
      titleEn: 'PENDULUM CHRONOMETRY',
      tagline: '一根细线、一枚摆球、一束光。用最朴素的机械运动，测量看不见的重力场；在周期与摆长的关系里，完成一次精密物理实验。',
      summary: '围绕单摆小角线性化与精密计时测量链，构建从实验之问、原理推导、7 部件光电门装置拆解、RK4 实时交互实验台、T²–L 最小二乘线性拟合、振幅与阻尼误差探究，到随堂测验与随机点名的 12 章节完整教学闭环。',
      courseBind: '大学物理实验 · 专业类基础课',
      formula: 'T = 2π√(L / g)   →   g = 4π²L / T²',
      engine: 'RK4 实时数值积分 · 0.1 ms 光电门计时',
      visualType: 'pendulum',
      accent: '#5fe6ff',
      accentSecondary: '#a184ff',
      stats: [
        { value: '12', unit: '章节', label: '沉浸式教学闭环' },
        { value: '0.1', unit: 'ms', label: '光电门计时分辨率' },
        { value: '3', unit: '星体', label: '地球 / 月球 / 火星重力' },
        { value: '7', unit: '部件', label: '可拆解精密测量链' },
      ],
      hud: [
        { k: 'L', v: '1.000 m' },
        { k: 'θ₀', v: '5.0°' },
        { k: 'T', v: '2.006 s' },
        { k: 'g', v: '9.81 m/s²' },
      ],
      chapters: [
        '00 开篇 · 摆律天衡',
        '01 实验之问 · 质量无关性',
        '02 实验原理 · 小角近似',
        '03 实验装置 · 光门测量链',
        '04 交互实验台 · RK4 仿真',
        '05 数据分析 · T²–L 拟合',
        '06 误差探究 · 振幅与阻尼',
        '07–09 课堂挑战 · 测验三题',
        '10 课堂互动 · 粒子光轮点名',
        '11 实验总结 · 误差预算归档',
      ],
      highlights: [
        '支持拖动摆球释放、0.25×/0.5×/1.0× 变速与单步帧进，实时叠加恢复力矢量、机械能柱图与 θ–t 波形',
        '内置地球（9.81）、月球（1.62）、火星（3.71 m/s²）多重力环境切换，直观对比摆长与周期变化规律',
        '采集多组 L–T 数据后自动执行 T²–L 最小二乘线性回归，实时输出斜率 k、残差分布、R² 与不确定度 u(g)',
        '误差探究模块动态呈现 θ₀ > 5° 非线性偏差与阻尼指数衰减包络，并内置单选、计算填空与方案设计 Rubric 评分',
      ],
      params: [
        '摆长 L：0.400–1.200 m（分辨率 0.5 mm）',
        '初始摆角 θ₀：2.0°–30.0°（小角边界 5° 预警）',
        '摆球质量 m：20–200 g（惯性与引力质量抵消验证）',
        '等效阻尼 γ：0–0.12 s⁻¹（含品质因数 Q 实时测算）',
      ],
      teachingFlow: '课前直觉预测（质量是否影响周期）→ 课中装置拆解与多点光门计时 → T²–L 回归与误差预算讨论 → 课堂随机点名与随堂三题即时反馈。',
    },
    {
      id: 'cw-enzyme',
      featured: false,
      code: 'BIOCHEM / EXP.05',
      labBrand: 'NEXUS BIO-LAB',
      category: '生物化学与分析',
      title: '酶律动力学',
      subtitle: '米氏方程与酶抑制催化动力学实验',
      titleEn: 'ENZYME KINETICS LAB',
      tagline: '在底物浓度与反应初速度的饱和曲线之间，定量测定 Km 与 Vmax，辨析竞争性、非竞争性与反竞争性抑制的分子机制。',
      summary: '面向《生物化学 B》《酶工程》核心实验，通过紫外分光光度连续测活仿真，实时绘制米氏双曲线与 Lineweaver-Burk 双倒数图谱，动态切换抑制剂类型与温度/pH 失活边界。',
      courseBind: '生物化学 B · 酶工程',
      formula: 'v = Vmax · [S] / (Km + [S])',
      engine: 'ODE 稳态动力学求解 · 分光光度连续采样',
      visualType: 'enzyme',
      accent: '#34d399',
      accentSecondary: '#38bdf8',
      stats: [
        { value: '10', unit: '章节', label: '探究式实验流程' },
        { value: '3', unit: '类型', label: '酶抑制机制切换' },
        { value: '0.01', unit: 'Abs', label: '光度计读数精度' },
      ],
      hud: [
        { k: 'Km', v: '2.40 mM' },
        { k: 'Vmax', v: '84.0 μM/min' },
        { k: 'pH', v: '7.40' },
      ],
      chapters: [
        '01 催化之问 · 饱和现象成因',
        '02 米氏方程 · 稳态假设推导',
        '03 分光光度计光路与比色皿校准',
        '04 交互测活台 · 梯度底物进样',
        '05 双倒数拟合 · Km 与 Vmax 反演',
        '06 抑制机制对比 · 竞争/非竞争/反竞争',
        '07 温度与 pH 失活窗口探究',
        '08–10 课堂测验与实验报告归档',
      ],
      highlights: [
        '底物浓度 [S]、酶量 [E] 与抑制剂浓度 [I] 连续可调，同步更新产率–时间曲线与米氏饱和曲线',
        '一键叠加无抑制剂与三类抑制剂的 Lineweaver-Burk 直线，直观呈现截距与斜率偏移规律',
        '对比双倒数法、Eadie-Hofstee 法与非线性最小二乘拟合的误差敏感度，强化定量分析思维',
      ],
      params: [
        '底物浓度 [S]：0.1–25.0 mM（多梯度自动配液）',
        '抑制剂浓度 [I]：0–10.0 mM（支持 Ki 反演计算）',
        '反应温度：15–65 ℃（含热变性失活拐点）',
      ],
      teachingFlow: '先预测不同抑制剂对 Km/Vmax 的影响，再通过梯度吸光度采集完成双倒数回归与机制判别。',
    },
    {
      id: 'cw-bioreactor',
      featured: false,
      code: 'BIOPROCESS / EXP.08',
      labBrand: 'NEXUS BIOPROCESS',
      category: '发酵与过程工程',
      title: '酵海智控',
      subtitle: '搅拌式生物反应器溶氧传质与补料放大实验',
      titleEn: 'BIOREACTOR KLA & FED-BATCH',
      tagline: '从 250 mL 摇瓶到 50 L 中试发酵罐，实时平衡搅拌剪切、通气速率与溶氧传质系数 kLa，避免代谢溢流与溶氧限制。',
      summary: '衔接《发酵工程》《生物反应器设计与优化》《生物制造与智能控制》，构建搅拌式生物反应器传质传热耦合仿真实验台，支持溶氧/pH 闭环控制、指数补料与放大偏差排查。',
      courseBind: '发酵工程 · 生物反应器设计与优化',
      formula: 'OTR = kLa · (C* − CL)',
      engine: '气液传质耦合求解 · PID 闭环控制',
      visualType: 'bioreactor',
      accent: '#38bdf8',
      accentSecondary: '#818cf8',
      stats: [
        { value: '12', unit: '章节', label: '工艺放大全流程' },
        { value: '50', unit: 'L', label: '中试罐比例放大' },
        { value: 'PID', unit: '闭环', label: 'DO / pH 在线调控' },
      ],
      hud: [
        { k: 'kLa', v: '148 h⁻¹' },
        { k: 'DO', v: '32.4%' },
        { k: 'RPM', v: '500 r/min' },
      ],
      chapters: [
        '01 放大之问 · 摇瓶收率如何复现',
        '02 气液传质 · kLa 与耗氧速率 OUR',
        '03 罐体拆解 · 搅拌桨/分布器/电极',
        '04 交互发酵台 · 转速通气联动调控',
        '05 指数补料策略 · 规避乙酸溢流',
        '06 染菌与泡沫异常诊断演练',
        '07 零废弃物料衡算与能耗评估',
        '08–12 工艺答辩测验与批次归档',
      ],
      highlights: [
        '动态可视化气液气泡分散、涡轮桨流场与溶氧/生物量/底物/产物四曲线同步演进',
        '支持按等单位体积功率（P/V）或等 kLa 准则对比 5 L 与 50 L 放大结果，量化剪切与能耗权衡',
        '内置补料过量、通气不足与杂菌污染等典型工况故障，训练工艺工程师在线诊断决策能力',
      ],
      params: [
        '搅拌转速：200–900 r/min（关联功率准数与剪切力）',
        '通气比：0.2–2.0 vvm（空气/富氧切换）',
        '补料速率：恒速 / 指数流加 / DO-stat 反馈模式',
      ],
      teachingFlow: '围绕“中试放大溶氧跌落”工程问题，完成参数调优、补料闭环验证与绿色低碳物料衡算。',
    },
    {
      id: 'cw-michelson',
      featured: false,
      code: 'OPTICS / EXP.04',
      labBrand: 'NEXUS OPTICS LAB',
      category: '物理与精密测量',
      title: '光影干涉',
      subtitle: '迈克尔逊干涉仪与纳米位移精密测量',
      titleEn: 'MICHELSON INTERFEROMETRY',
      tagline: '一束 He-Ne 激光经分光镜一分为二，在微米级光程差与明暗同心圆条纹的吞吐计数中，实现波长与折射率的纳米级精密测量。',
      summary: '延续精密测量实验体系，完整还原迈克尔逊干涉仪光路调节、补偿板作用、等倾干涉条纹实时渲染、鼓轮空程误差探究与逐差法波长反演。',
      courseBind: '大学物理实验 · 光学精密测量',
      formula: 'Δd = N · λ / 2',
      engine: '相干光程实时波前计算 · 0.0001 mm 鼓轮',
      visualType: 'optics',
      accent: '#f472b6',
      accentSecondary: '#a78bfa',
      stats: [
        { value: '10', unit: '章节', label: '光路至误差闭环' },
        { value: '632.8', unit: 'nm', label: 'He-Ne 激光波长' },
        { value: '100', unit: 'nm', label: '微调鼓轮分度' },
      ],
      hud: [
        { k: 'λ', v: '632.8 nm' },
        { k: 'ΔN', v: '50 环' },
        { k: 'Δd', v: '15.82 μm' },
      ],
      chapters: [
        '01 测量之问 · 如何丈量光波长度',
        '02 分振幅干涉与补偿板等光程原理',
        '03 干涉仪 6 部件交互拆解',
        '04 交互光路台 · 粗微调与条纹计数',
        '05 逐差法数据处理与波长反演',
        '06 空程误差与薄膜折射率拓展实验',
        '07–10 随堂测验与精密读数考核',
      ],
      highlights: [
        '实时渲染等倾同心圆干涉环随动镜移动的“冒出/缩进”动态变化，支持单向微调消除机械回程差',
        '内置玻璃薄膜插入光路与气室抽真空模块，可拓展测定透明介质与空气折射率',
        '自动记录多组 ΔN = 50 环的鼓轮读数并执行逐差法计算，量化读数估读与空程系统误差',
      ],
      params: [
        '光源波长：632.8 nm（He-Ne）/ 589.3 nm（钠光双线）',
        '动镜行程：0–50.0000 mm（微调鼓轮最小分度 0.0001 mm）',
        '气室气压：0–101.3 kPa（折射率线性反演）',
      ],
      teachingFlow: '从等光程调节入手，完成条纹吞吐计数、空程误差对照实验与逐差法不确定度评定。',
    },
    {
      id: 'cw-hplc',
      featured: false,
      code: 'ANALYTICS / EXP.07',
      labBrand: 'NEXUS ANALYTICS LAB',
      category: '生物化学与分析',
      title: '谱析微澜',
      subtitle: '高效液相色谱（HPLC）分离与梯度洗脱实验',
      titleEn: 'HPLC CHROMATOGRAPHY LAB',
      tagline: '调控反相 C18 色谱柱流动相极性、流速与梯度斜率，在保留时间、理论塔板数与分离度 Rs 之间找到最优分析窗口。',
      summary: '服务《天然产物分析技术》《现代生物技术仪器分析实验》，面向中蒙药活性成分与发酵液代谢产物分离，支持等度/梯度洗脱切换、范第姆特方程优化与外标法峰面积定量。',
      courseBind: '天然产物分析技术 · 仪器分析实验',
      formula: 'Rs = 2(tR2 − tR1) / (W1 + W2)',
      engine: '塔板理论与梯度洗脱仿真 · 紫外检测器',
      visualType: 'hplc',
      accent: '#fbbf24',
      accentSecondary: '#38bdf8',
      stats: [
        { value: '11', unit: '章节', label: '方法开发全链路' },
        { value: '12400', unit: 'N', label: '理论塔板数测算' },
        { value: 'Rs', unit: '≥ 1.5', label: '基线分离判据' },
      ],
      hud: [
        { k: 'Rs', v: '2.18' },
        { k: 'tR', v: '6.42 min' },
        { k: 'Flow', v: '1.0 mL/min' },
      ],
      chapters: [
        '01 分离之问 · 复杂提取液如何定性定量',
        '02 塔板理论与范第姆特速率方程',
        '03 高压泵/进样阀/C18 柱/DAD 检测器拆解',
        '04 交互色谱台 · 等度与梯度洗脱调优',
        '05 标准曲线建立与外标法含量反演',
        '06 拖尾峰、柱压异常与死时间排查',
        '07–11 方法验证测验与谱图报告归档',
      ],
      highlights: [
        '实时联动乙腈/水流动相比例、流速与柱温，观察多组分色谱峰保留时间迁移与分离度 Rs 变化',
        '同步绘制 Van Deemter 曲线（H–u），直观理解涡流扩散、纵向扩散与传质阻力对柱效的影响',
        '支持标准品多浓度进样生成峰面积–浓度回归方程（R² ≥ 0.999），完成未知样品定量测算',
      ],
      params: [
        '流动相有机相比例：10%–90%（支持分段线性梯度）',
        '柱流速：0.4–2.0 mL/min · 柱温：25–50 ℃',
        '检测波长：210–360 nm（二极管阵列紫外吸收）',
      ],
      teachingFlow: '针对多组分活性成分共洗脱难题，通过梯度方法开发达到 Rs ≥ 1.5 基线分离并完成外标定量。',
    },
  ]

  // 资源中心 · 教学百宝箱（按课程与教学场景分类聚合的专属智能体与教学微工具）
  const teachingToolboxCatalog = [
    {
      id: 'tb-course-synbio',
      name: '智能基因编辑与合成生物学',
      code: '2515270020',
      direction: '上游核心技术',
      accent: '#6366f1',
      groups: [
        {
          id: 'grp-synbio-class',
          title: '课堂互动与导学智能体',
          desc: '覆盖随堂互动抽取、基因元件选型与前沿思辨引导',
          items: [
            {
              id: 'tb-rollcall',
              category: '课堂互动工具',
              title: '粒子光轮随机点名器',
              subtitle: '班级花名册不重复抽取与课堂提问联动',
              badge: '互动组件',
              icon: 'timer',
              tone: 'violet',
              summary: '支持导入班级花名册、开启不重复抽取模式、留存本轮点名历史并联动课堂提问任务，适配大屏授课与研讨课。',
              specs: ['支持自定义名单导入', '默认不重复抽取', '全屏大屏展示模式'],
              scene: '理论课随堂提问 / 实验课预测发言 / 汇报抽签',
              prompts: ['导入本班 36 人名单，按实验分组随机抽取 1 名汇报人', '开启无放回模式连续抽取 3 名同学回答 CRISPR 机制问题'],
              status: '已就绪 · 随交互课件内置',
            },
            {
              id: 'tb-crispr-sgrna',
              category: '基因编辑智能体',
              title: 'CRISPR 靶点与脱靶评估助手',
              subtitle: 'sgRNA 活性打分与潜在脱靶位点速查',
              badge: '智能体',
              icon: 'dna',
              tone: 'indigo',
              summary: '面向大肠杆菌与酿酒酵母常见底盘基因组，辅助设计 SpCas9/Cas12a 引导 RNA，分析 PAM 约束、GC 含量分布及潜在脱靶错配风险。',
              specs: ['PAM 序列自动识别', '脱靶错配位点分级', '多候选 sgRNA 对比'],
              scene: '基因编辑理论研讨 / 菌株敲除实验预习 / 竞赛方案设计',
              prompts: ['为大肠杆菌 lacZ 基因设计 3 条高活性 sgRNA 并说明 PAM 位点选择依据', '比较 Cas9 与 Cas12a 在多基因同步编辑场景下的载体构建差异'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-circuit-sim',
              category: '合成生物智能体',
              title: '基因线路逻辑推演智能体',
              subtitle: '拨动开关、振荡器与逻辑门动力学推演',
              badge: '智能体',
              icon: 'spark',
              tone: 'blue',
              summary: '解析阻遏蛋白、激活因子与诱导剂之间的 Hill 函数调控关系，辅助推演 AND/NOT 逻辑门、双稳态拨动开关与振荡线路的稳态响应。',
              specs: ['Hill 系数敏感度分析', '真值表与稳态推演', '正交元件冲突检查'],
              scene: '合成生物学课堂推演 / 基因线路设计作业 / 翻转研讨',
              prompts: ['推演一个由 IPTG 与 aTc 双输入控制的 AND 逻辑门基因线路组成', '当阻遏蛋白降解速率减半时，基因振荡器的周期和振幅会如何变化？'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-promoter-lib',
              category: '元件选型智能体',
              title: '启动子强度与 RBS 选型顾问',
              subtitle: '常用原核/真核元件库分级与表达梯度匹配',
              badge: '智能体',
              icon: 'toolbox',
              tone: 'violet',
              summary: '聚合 Anderson 组成型启动子库、常见诱导型启动子与 RBS 翻译起始强度对照，帮助学生按代谢通量需求合理配比多基因表达梯度。',
              specs: ['组成型/诱导型对照', '翻译起始速率匹配', '宿主底盘适配提示'],
              scene: '代谢通路平衡设计 / 蛋白过表达调优 / 载体元件选型',
              prompts: ['针对毒性中间代谢物积累问题，如何搭配高低强度启动子平衡两步催化酶表达？', '对比 T7、tac 与 araBAD 启动子在大肠杆菌发酵中的可控性差异'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-codon-opt',
              category: '序列优化工具',
              title: '密码子偏好性与表达优化工具',
              subtitle: '宿主密码子适应指数与 GC 含量窗口诊断',
              badge: '微工具',
              icon: 'calc',
              tone: 'cyan',
              summary: '面向异源蛋白与天然产物合成酶基因，核查稀有密码子簇、局部过高 GC 区域与隐蔽酶切位点，生成适配目标宿主的编码序列优化清单。',
              specs: ['CAI 指数与稀有密码子标红', '局部 GC 窗口波动检测', '禁止酶切位点排除'],
              scene: '基因合成前自查 / 异源表达优化实验 / 生物信息实训',
              prompts: ['检查一段植物源萜类合酶基因在大肠杆菌中表达时最易受阻的稀有密码子类型', '如何在保持氨基酸序列不变的前提下消除内部 EcoRI 与 BamHI 位点？'],
              status: '可在线调用',
            },
            {
              id: 'tb-synbio-debate',
              category: '伦理思辨智能体',
              title: '合成生物学伦理思辨主持助手',
              subtitle: '基因驱动与生物安全课堂分组辩论引导',
              badge: '智能体',
              icon: 'shield',
              tone: 'indigo',
              summary: '围绕《生物安全法》、基因驱动生态风险与工程菌环境释放防控，自动生成正反方辩题背景卡、质询追问链与伦理边界总结框架。',
              specs: ['正反方辩题素材卡', '多维追问与反例生成', '法规条款关联核对'],
              scene: '新生研讨课 / 工程伦理课堂辩论 / 课程思政专题',
              prompts: ['围绕“工程菌株环境治理释放的生物遏制机制”生成一组课堂分组辩论提纲', '梳理高校实验室开展 CRISPR 编辑教学须遵守的生物安全合规要点'],
              status: '知识库已挂载',
            },
          ],
        },
        {
          id: 'grp-synbio-lab',
          title: '实验设计与序列分析',
          desc: '衔接《基因工程实验 B》与上游菌株构建实训环节',
          items: [
            {
              id: 'tb-primer-check',
              category: '分子实验工具',
              title: '引物二聚体与 Tm 值核验助手',
              subtitle: 'PCR 与同源重组引物特异性一键检查',
              badge: '微工具',
              icon: 'dna',
              tone: 'teal',
              summary: '快速校核上下游引物退火温度差、3′ 端发夹结构、二聚体形成倾向及同源臂重叠长度，降低克隆实验非特异性扩增风险。',
              specs: ['Tm 值与 ΔTm 校核', '发夹与二聚体预警', '同源臂长度规范检查'],
              scene: '基因工程实验预习 / 载体克隆引物设计 / 实验排错',
              prompts: ['核查这对 PCR 引物的退火温度差是否超出 5 ℃ 并给出调整建议', 'Gibson 组装三片段拼接时，相邻重叠区长度与 Tm 应控制在什么区间？'],
              status: '可在线调用',
            },
            {
              id: 'tb-plasmid-map',
              category: '载体设计智能体',
              title: '质粒图谱与酶切位点解析器',
              subtitle: '载体多克隆位点与重组克隆策略生成',
              badge: '智能体',
              icon: 'microscope',
              tone: 'blue',
              summary: '针对 pET、pUC、pRS 等常见教学与科研载体，辅助比选双酶切位点、核对阅读框移码风险并生成重组质粒验证电泳预期条带表。',
              specs: ['双酶切缓冲液兼容性', '阅读框与标签核对', '菌落 PCR 预期条带'],
              scene: '基因工程载体构建 / 菌株转化验证实验 / 实验报告复核',
              prompts: ['在 pET-28a 载体中插入 1.2 kb 目的基因并保留 N 端 His 标签，给出酶切与阅读框核查要点', '预测单酶切、双酶切与空载对照在琼脂糖凝胶电泳中的预期条带大小'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-pathway-flux',
              category: '代谢工程智能体',
              title: '代谢通量限速步骤诊断智能体',
              subtitle: '前体竞争途径识别与辅因子平衡建议',
              badge: '智能体',
              icon: 'wave',
              tone: 'violet',
              summary: '面向细胞工厂高产途径改造，协助拆解中心碳代谢分流节点、NADPH/ATP 辅因子再生瓶颈及副产物敲除策略权衡。',
              specs: ['竞争支路瓶颈识别', '辅因子再生方案比选', '产物反馈抑制分析'],
              scene: '代谢工程课程案例 / 菌株改造开题 / 科研实训指导',
              prompts: ['在大肠杆菌异源合成苯丙素类产物时，如何提升前体芳香族氨基酸通量？', '分析过量消耗 NADPH 对底盘细胞生长速率与产物得率的双向制约'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-gibson-calc',
              category: '分子实验配液',
              title: '同源重组片段摩尔比配液器',
              subtitle: '多片段拼接体积换算与体系配制单生成',
              badge: '微工具',
              icon: 'flask',
              tone: 'cyan',
              summary: '根据载体与插入片段的长度（bp）和实测浓度（ng/μL），自动按推荐摩尔比换算加样体积并生成 10 μL / 20 μL 反应体系配液清单。',
              specs: ['片段摩尔比自动换算', '低体积移液稀释提醒', '体系配制单速查'],
              scene: '基因工程实验台 / 合成生物学实训 / 克隆体系配制',
              prompts: ['载体 5400 bp（80 ng/μL）与两段插入基因（1200 bp、850 bp）按 1:2:2 摩尔比配制 20 μL 体系'],
              status: '可在线调用',
            },
          ],
        },
        {
          id: 'grp-synbio-eval',
          title: '文献精读与课程评价',
          desc: '支撑高阶批判性思维训练与过程性考核评价',
          items: [
            {
              id: 'tb-paper-critic',
              category: '文献研读智能体',
              title: '顶刊实验对照批判精读助手',
              subtitle: '拆解前沿论文实验逻辑与潜在局限性',
              badge: '智能体',
              icon: 'rubric',
              tone: 'amber',
              summary: '引导本科生结构化精读 Nature Biotechnology、Metabolic Engineering 等文献，聚焦实验对照设置、统计检验严谨性与工艺放大边界。',
              specs: ['摘要与图注结构化拆解', '对照设计完备性追问', '放大可行性评估提示'],
              scene: '文献研讨课 / 创新研究开题 / 学术汇报准备',
              prompts: ['从底盘菌株、对照组设置与产量指标三个维度拆解这篇代谢工程论文', '指出该文献摇瓶发酵数据向工业中试放大时尚未验证的关键假设'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-quiz-rubric',
              category: '课堂评价工具',
              title: '随堂测验与方案 Rubric 评分卡',
              subtitle: '单选填空即时统计与开放方案要点核查',
              badge: '评价组件',
              icon: 'rubric',
              tone: 'indigo',
              summary: '支持单选概念辨析、实验数据计算填空与开放式实验方案关键词覆盖度自动统计，帮助教师即时定位班级薄弱知识点。',
              specs: ['单选 / 填空 / 开放题', '班级作答分布统计', '关键词 Rubric 命中'],
              scene: '翻转课堂随堂检 / 实验预习考核 / 过程性评价',
              prompts: ['针对《基因工程》载体构建方案设计，生成一份 5 维度百分制 Rubric 评分表'],
              status: '已就绪 · 随交互课件内置',
            },
            {
              id: 'tb-igem-coach',
              category: '竞赛指导智能体',
              title: '合成生物学竞赛立项导师',
              subtitle: '选题创新性评估、工程周期与答辩演练',
              badge: '智能体',
              icon: 'spark',
              tone: 'emerald',
              summary: '结合内蒙古特色生物资源与绿色制造产业需求，协助本科生团队梳理竞赛立项痛点、DBTL 迭代里程碑与评委高频质询清单。',
              specs: ['DBTL 工程周期规划', '产业应用场景校准', '答辩质询演练题库'],
              scene: 'iGEM 备赛 / 全国大学生生命科学竞赛 / 创新创业训练',
              prompts: ['结合草原乳业副产物乳清高值化利用，构思一个合成生物学竞赛选题框架'],
              status: '知识库已挂载',
            },
          ],
        },
      ],
    },
    {
      id: 'tb-course-ferment',
      name: '发酵工程与绿色制造技术',
      code: '2515270100',
      direction: '中游规模生产',
      accent: '#10b981',
      groups: [
        {
          id: 'grp-ferment-calc',
          title: '工艺计算与放大智能体',
          desc: '贯穿摇瓶优化、传质通气核算与中试放大工艺决策',
          items: [
            {
              id: 'tb-mass-balance',
              category: '工程设计模板',
              title: '工艺物料与能耗衡算模板库',
              subtitle: '发酵传质通气、收率台账与水电汽物料衡算',
              badge: '工程套件',
              icon: 'calc',
              tone: 'emerald',
              summary: '内置发酵罐传质通气核算、中试放大功率准数估算、下游层析收率台账与“零废弃发酵”水电汽物料衡算标准工作表。',
              specs: ['发酵放大核算表', '收率与成本敏感度', '碳足迹与三废清单'],
              scene: '生物反应器设计 / 毕业设计 / 产教联合课题',
              prompts: ['编制 50 L 补料分批发酵批次的碳氮底物投入与产物收率物料衡算表'],
              status: '模板已归档',
            },
            {
              id: 'tb-kla-calc',
              category: '传质核算工具',
              title: '溶氧传质系数 kLa 核算助手',
              subtitle: '搅拌转速、通气比与氧传递速率联动测算',
              badge: '微工具',
              icon: 'flask',
              tone: 'teal',
              summary: '基于搅拌输入功率密度、表观气速与发酵液表观黏度经验关联式，快速估算不同罐型与工况下的 kLa 及最大供氧能力 OTR。',
              specs: ['搅拌功率与通气比联动', '高黏度体系修正系数', '供氧瓶颈边界预警'],
              scene: '发酵工程课堂计算 / 中试罐通气参数设定 / 放大方案复核',
              prompts: ['当通气比由 1.0 vvm 提升至 1.5 vvm 且搅拌功率增加 20% 时，估算 kLa 增幅'],
              status: '可在线调用',
            },
            {
              id: 'tb-scaleup-advisor',
              category: '放大工艺智能体',
              title: '摇瓶至中试罐放大准则顾问',
              subtitle: '等 P/V 与等叶尖线速度多方案权衡分析',
              badge: '智能体',
              icon: 'spark',
              tone: 'blue',
              summary: '针对不同菌种剪切敏感度与耗氧特性，系统对比等单位体积功率、等 kLa、等叶尖线速度与等混合时间四大放大准则的适用边界。',
              specs: ['四大放大准则对比', '剪切力与溶氧权衡', '中试放大参数校核表'],
              scene: '发酵工艺放大研讨 / 企业认知实习 / 工艺工程师实训',
              prompts: ['丝状真菌与大肠杆菌从 5 L 放大到 500 L 时，分别应优先采用哪种放大准则？'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-fedbatch-plan',
              category: '补料控制智能体',
              title: '指数补料曲线与溢流预警助手',
              subtitle: '比生长速率控制与副产物积累阈值诊断',
              badge: '智能体',
              icon: 'wave',
              tone: 'cyan',
              summary: '依据目标比生长速率 μ_set、菌体得率系数与维持系数推导指数补料速率方程，结合 DO-stat 与 pH-stat 策略抑制乙酸/乙醇溢流代谢。',
              specs: ['指数补料速率方程推导', 'DO-stat / pH-stat 联动', '溢流代谢风险诊断'],
              scene: '高密度发酵实验设计 / 过程控制专题 / 工艺优化任务',
              prompts: ['设定大肠杆菌高密度发酵目标 μ=0.18 h⁻¹，列出指数补料阶段关键参数与溢流预警信号'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-media-calc',
              category: '生物实验配液',
              title: '培养基配方与缓冲液配制助手',
              subtitle: '碳氮比换算、梯度稀释与常用缓冲液速查',
              badge: '实验台工具',
              icon: 'flask',
              tone: 'emerald',
              summary: '面向微生物学与发酵工程实验，快速换算碳氮比（C/N）、摩尔浓度、梯度稀释倍数及常见磷酸盐/Tris 缓冲液配比。',
              specs: ['C/N 比与补料换算', '梯度稀释表生成', '常用缓冲液配方速查'],
              scene: '微生物学实验 / 发酵工程实验 / 科研实训',
              prompts: ['配置 2 L 碳氮比为 20:1 的酵母发酵基础培养基，并给出磷酸盐缓冲液调节配比'],
              status: '可在线调用',
            },
          ],
        },
        {
          id: 'grp-ferment-green',
          title: '工况诊断与绿色闭环',
          desc: '对接北疆乳业、绿色发酵与企业一线异常处置场景',
          items: [
            {
              id: 'tb-contam-triage',
              category: '故障排查智能体',
              title: '发酵染菌应急排查智能体',
              subtitle: '溶氧/尾气 CO₂ 异常波形溯源与处置路径',
              badge: '智能体',
              icon: 'shield',
              tone: 'amber',
              summary: '结合发酵中前期与中后期 DO 陡降或回升、pH 异常漂移、尾气 CER/OUR 变化及镜检特征，辅助定位染菌环节与噬菌体污染排查顺序。',
              specs: ['在线曲线异常指纹库', '染菌环节逐级溯源', '止损与清罐 SOP 指引'],
              scene: '发酵异常处理实训 / 工艺仿真排错 / 生产案例研讨',
              prompts: ['发酵 18 小时后溶氧突然回升、尾气 CO₂ 骤降且镜检菌体裂解，如何区分噬菌体与营养耗尽？'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-zero-waste',
              category: '绿色制造智能体',
              title: '“零废弃发酵”三废资源化评估',
              subtitle: '菌渣饲料化与废水厌氧产沼闭环测算',
              badge: '智能体',
              icon: 'toolbox',
              tone: 'emerald',
              summary: '立足内蒙古节水环保与国家“双碳”目标，评估发酵菌渣高蛋白饲料化、高浓度有机废水厌氧产沼及冷却水循环回用的减碳降本效益。',
              specs: ['废液厌氧产沼估算', '菌渣高值化路径比选', '节水与碳排核算口径'],
              scene: '绿色制造专题研讨 / 毕业要求 4.3 实训 / 区域产业课题',
              prompts: ['围绕呼和浩特某发酵产线废液与菌渣，设计一套水资源回用与有机固废资源化闭环方案'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-dairy-starter',
              category: '区域产业智能体',
              title: '草原益生菌与乳品发酵工艺库',
              subtitle: '对接区域乳业直投式发酵剂工艺要点',
              badge: '智能体',
              icon: 'microscope',
              tone: 'teal',
              summary: '整合乳酸菌、双歧杆菌等益生菌高密度培养、冻干保护剂配方及酸乳后酸化控制教学案例，服务自治区乳业生物制造特色方向。',
              specs: ['益生菌高密度培养要点', '冻干保护剂组合对照', '活菌数稳定性评估'],
              scene: '区域产业案例教学 / 校企联合实训 / 乳品发酵专题',
              prompts: ['比较海藻糖、脱脂乳与谷氨酸钠在乳酸菌冷冻干燥中的协同保护机理'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-sterilize-check',
              category: '灭菌验证工具',
              title: '实罐灭菌 F₀ 值与热致死校验',
              subtitle: '升温保温冷却阶段灭菌彻底性与营养破坏评估',
              badge: '微工具',
              icon: 'timer',
              tone: 'blue',
              summary: '按时间-温度分段积分核算实罐灭菌与连消工艺的累计 F₀ 值与杂菌残存概率，平衡灭菌可靠性与热敏性碳氮源褐变损失。',
              specs: ['三阶段热致死积分', '连消与实罐能耗对比', '热敏组分单独过滤提示'],
              scene: '发酵罐灭菌操作实训 / 工艺安全复核 / 工程计算作业',
              prompts: ['校核 121 ℃ 保温 20 分钟实罐灭菌下耐热芽孢的理论灭活对数值'],
              status: '可在线调用',
            },
          ],
        },
      ],
    },
    {
      id: 'tb-course-biochem',
      name: '生物化学与分子基础',
      code: '2315250250',
      direction: '专业核心课',
      accent: '#38bdf8',
      groups: [
        {
          id: 'grp-biochem-concept',
          title: '核心概念与动力学互动',
          desc: '服务《生物化学 B》《微生物学 B》重难点可视化与数理核算',
          items: [
            {
              id: 'tb-enzyme-kinetics',
              category: '酶学分析智能体',
              title: '米氏方程与抑制剂类型判别器',
              subtitle: '双倒数图拟合、Km/Vmax 求解与抑制机理判读',
              badge: '智能体',
              icon: 'wave',
              tone: 'blue',
              summary: '结合底物浓度-初速率观测数据，自动比对竞争性、非竞争性与反竞争性抑制对表观 Km 与 Vmax 的影响规律并解释分子结合机理。',
              specs: ['Km / Vmax 线性与非线性拟合', '三类可逆抑制判别', '动力学曲线残差检查'],
              scene: '生物化学酶学章节 / 酶活测定实验 / 课堂随堂推演',
              prompts: ['已知加入抑制剂后表观 Km 增大而 Vmax 不变，判断抑制类型并说明分子结合位点'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-pathway-map',
              category: '代谢串讲智能体',
              title: '三大代谢通路串讲与调控助手',
              subtitle: '糖酵解、TCA 循环与氧化磷酸化联动梳理',
              badge: '智能体',
              icon: 'dna',
              tone: 'indigo',
              summary: '串联糖代谢、脂代谢与氨基酸代谢关键限速酶、别构调节物与能量（ATP/NADH）净产出核算，帮助学生建立全局代谢网络观。',
              specs: ['关键限速酶与变构位点', 'ATP / NADH 净产出核算', '跨通路枢纽节点定位'],
              scene: '生物化学复习串讲 / 代谢网络构建作业 / 考研与期中自测',
              prompts: ['逐一列出糖酵解途径三个不可逆限速步骤及其核心别构激活剂与抑制剂'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-protein-pi',
              category: '生化计算工具',
              title: '蛋白质等电点与电荷状态估算',
              subtitle: '不同 pH 下多肽净电荷与纯化缓冲液选型',
              badge: '微工具',
              icon: 'calc',
              tone: 'cyan',
              summary: '根据多肽氨基酸组成与解离常数估算理论等电点 pI 及目标 pH 下的净电荷符号，辅助确定等电点沉淀与离子交换层析上样条件。',
              specs: ['氨基酸 pKa 贡献拆解', 'pH-净电荷滴定曲线', '层析介质电荷匹配建议'],
              scene: '蛋白质化学理论课 / 蛋白纯化实验设计 / 生物化学作业',
              prompts: ['估算目标蛋白 pI=5.8 在 pH 7.4 缓冲液中的带电性质，应选用阳离子还是阴离子交换柱？'],
              status: '可在线调用',
            },
            {
              id: 'tb-uncertainty',
              category: '实验数据处理',
              title: '实验误差与不确定度计算器',
              subtitle: 'A/B 类不确定度合成与最小二乘线性回归',
              badge: '数理工具',
              icon: 'calc',
              tone: 'violet',
              summary: '一键完成多组观测值的 A 类标准不确定度、仪器分度 B 类不确定度合成、逐差法计算与最小二乘线性回归残差检验。',
              specs: ['A/B 类不确定度合成', '最小二乘斜率与 R²', '有效数字修约核验'],
              scene: '大学物理实验 / 仪器分析实验 / 数据报告复核',
              prompts: ['对 6 组 Bradford 蛋白标准曲线吸光度数据执行最小二乘拟合与 R² 检验'],
              status: '可在线调用',
            },
            {
              id: 'tb-sds-page',
              category: '电泳排障智能体',
              title: 'SDS-PAGE 凝胶电泳排障助手',
              subtitle: '条带拖尾、微笑效应与上样量异常诊断',
              badge: '智能体',
              icon: 'microscope',
              tone: 'teal',
              summary: '针对浓缩胶/分离胶配制比例、样本还原变性不充分、电压过高发热与缓冲液配错等常见现象，提供电泳异常条带快速归因与改进清单。',
              specs: ['分离胶浓度按分子量推荐', '异常条带图谱归因', '染色脱色规范核查'],
              scene: '生物化学实验课 / 蛋白表达鉴定 / 实验失败复盘',
              prompts: ['SDS-PAGE 电泳出现条带弯曲呈“微笑状”且小分子区扩散，可能由哪些操作原因引起？'],
              status: '知识库已挂载',
            },
          ],
        },
        {
          id: 'grp-biochem-eval',
          title: '实验预习与报告批阅',
          desc: '强化本科实验规范操作习惯与数据处理严谨性',
          items: [
            {
              id: 'tb-buffer-quiz',
              category: '实验预习组件',
              title: '生化实验预习随堂闯关助手',
              subtitle: '移液规范、显色原理与对照设计即时检验',
              badge: '互动组件',
              icon: 'timer',
              tone: 'blue',
              summary: '在进入实验室前通过 5 分钟微闯关核验分光光度计调零、空白对照设置、移液枪量程选择与危化品防护要点。',
              specs: ['5 分钟进实验室前微测', '高频失误操作警示', '预习达标情况汇总'],
              scene: '生物化学实验预习 / 微生物实验准入 / 安全规范考核',
              prompts: ['生成一套针对“DNS 法测定还原糖含量”实验的 6 道进场前预习核查题'],
              status: '已就绪',
            },
            {
              id: 'tb-lab-report',
              category: '报告批阅智能体',
              title: '实验报告量纲与误差讨论审查',
              subtitle: '有效数字修约、拟合残差与结论严谨性自查',
              badge: '智能体',
              icon: 'rubric',
              tone: 'indigo',
              summary: '对照本科实验报告评分规范，审查物理量纲一致性、有效数字保留位数、图表坐标标注完整性及误差来源分析深度。',
              specs: ['量纲与有效数字核对', '图表规范性检查', '误差归因深度提示'],
              scene: '实验报告提交前自查 / 教师批量批阅辅助 / 过程性反馈',
              prompts: ['审阅这段关于酶促反应标准曲线偏离线性区的误差分析是否严谨并提出修改建议'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-mol-visual',
              category: '结构认知智能体',
              title: '生物大分子结构辨识助手',
              subtitle: 'α-螺旋、β-折叠与酶活性口袋位点讲解',
              badge: '智能体',
              icon: 'spark',
              tone: 'cyan',
              summary: '辅助解读蛋白质四级结构稳定作用力、氢键几何特征及活性中心关键催化残基，将抽象三维构象转化为清晰的结构-功能因果链。',
              specs: ['二级/三级结构特征对照', '活性中心催化机理拆解', '突变体构象影响推演'],
              scene: '生物化学课堂讲解 / 蛋白质工程预习 / 结构生物学导学',
              prompts: ['解释丝氨酸蛋白酶催化三联体（Ser-His-Asp）在肽键水解中的协同作用机制'],
              status: '知识库已挂载',
            },
          ],
        },
      ],
    },
    {
      id: 'tb-course-downstream',
      name: '生物分离与制品质量控制',
      code: '1915260340',
      direction: '下游应用与质控',
      accent: '#f59e0b',
      groups: [
        {
          id: 'grp-down-sep',
          title: '分离纯化与色谱分析',
          desc: '覆盖发酵液预处理、膜分离、层析纯化与中蒙药活性成分分析',
          items: [
            {
              id: 'tb-hplc-method',
              category: '色谱诊断智能体',
              title: 'HPLC 梯度洗脱与分离度诊断',
              subtitle: '流动相比例优化、保留时间迁移与峰拖尾排查',
              badge: '智能体',
              icon: 'wave',
              tone: 'amber',
              summary: '围绕反相高效液相色谱方法开发，协助调整有机相梯度斜率、柱温与缓冲盐 pH，诊断峰拖尾、前伸峰与共洗脱分离度不足问题。',
              specs: ['分离度 Rs 达标优化', '峰形异常快速归因', 'Van Deemter 柱效解读'],
              scene: '仪器分析实验 / 天然产物分析技术 / 质控方法开发',
              prompts: ['反相 C18 柱分离极性酸类组分时色谱峰明显拖尾，如何从流动相 pH 与柱温排查？'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-chrom-select',
              category: '纯化路线智能体',
              title: '层析填料与纯化路线决策助手',
              subtitle: '亲和、离子交换与分子筛多步串联策略',
              badge: '智能体',
              icon: 'toolbox',
              tone: 'blue',
              summary: '遵循“捕获—中度纯化—精细抛光”三步设计原则，根据目标蛋白分子量、等电点、疏水性与亲和标签生成最优层析串联路线。',
              specs: ['三步纯化原则匹配', '洗脱梯度与缓冲液建议', '填料载量与寿命评估'],
              scene: '生物分离工程课程 / 重组蛋白纯化实训 / 工艺设计作业',
              prompts: ['为无亲和标签、pI=5.2、分子量 68 kDa 的重组酶设计一套三步层析纯化流程'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-membrane-flux',
              category: '膜分离工具',
              title: '超滤膜通量衰减与清洗评估器',
              subtitle: '跨膜压差优化与截留分子量匹配建议',
              badge: '微工具',
              icon: 'flask',
              tone: 'cyan',
              summary: '协助选定截留分子量（MWCO）规格、评估浓差极化与凝胶层阻力对通量衰减的影响，并给出碱洗/酶洗在线清洗（CIP）方案建议。',
              specs: ['MWCO 与目标物 3–5 倍原则', '跨膜压差与通量关系', 'CIP 清洗恢复率评估'],
              scene: '膜分离实验 / 下游浓缩脱盐工艺 / 工程设计计算',
              prompts: ['浓缩分子量 45 kDa 的蛋白溶液时应选用多大截留分子量的超滤膜并说明理由'],
              status: '可在线调用',
            },
            {
              id: 'tb-yield-ledger',
              category: '收率核算工具',
              title: '多步纯化收率与纯化倍数台账',
              subtitle: '逐步比活、总活回收率与收率瓶颈定位',
              badge: '微工具',
              icon: 'calc',
              tone: 'emerald',
              summary: '录入各纯化步骤体积、总蛋白浓度与总酶活，自动生成标准纯化台账表，计算单步收率、累计收率与纯化倍数并标记最大损失环节。',
              specs: ['标准纯化台账自动核算', '单步与累计收率对比', '最大失活步骤标红'],
              scene: '生物分离工程实验 / 酶纯化报告编制 / 工艺经济性复核',
              prompts: ['根据粗提液、盐析、离子交换三步数据核算累计回收率与纯化倍数'],
              status: '可在线调用',
            },
            {
              id: 'tb-natural-extract',
              category: '天然产物智能体',
              title: '中蒙药天然产物萃取条件顾问',
              subtitle: '超声/超临界提取参数与活性保留要点',
              badge: '智能体',
              icon: 'microscope',
              tone: 'amber',
              summary: '结合内蒙古特色药用植物与黄酮、皂苷、生物碱理化特性，辅助优化溶剂极性、料液比、提取温度与热敏活性成分保护条件。',
              specs: ['溶剂极性梯度选型', '热敏活性成分保护', '正交提取参数表生成'],
              scene: '天然产物分析技术 / 特色资源开发实训 / 科研训练',
              prompts: ['针对内蒙古特色药材黄酮类成分超声提取，设计一组 3 因素 3 水平正交优化方案'],
              status: '知识库已挂载',
            },
          ],
        },
        {
          id: 'grp-down-gmp',
          title: 'GMP 合规与放行核查',
          desc: '衔接生物医药、疫苗与功能食品企业 QA/QC 岗位规范',
          items: [
            {
              id: 'tb-biosafety',
              category: '安全合规核查',
              title: '实验室生物安全与 GMP 清场清单',
              subtitle: '菌株领用灭活、洁净区清场与 CAPA 记录模板',
              badge: '合规清单',
              icon: 'shield',
              tone: 'amber',
              summary: '依据《生物安全法》与 GMP 规范编制，涵盖工程菌株领用登记、高压蒸汽灭菌验证、洁净区清场与偏差 CAPA 记录模板。',
              specs: ['菌株领用与灭活记录', 'SOP 逐项核对清单', '实验记录可追溯规范'],
              scene: '基因工程实验 / 生物药物开发 / 企业认知实习',
              prompts: ['生成一份生物洁净区换批清场 SOP 逐项核查表与签字留痕字段'],
              status: '标准清单已归档',
            },
            {
              id: 'tb-endotoxin-qa',
              category: '质控合规智能体',
              title: '内毒素与生物制品放行标准顾问',
              subtitle: '药典限度核查与稳定性留样方案梳理',
              badge: '智能体',
              icon: 'shield',
              tone: 'indigo',
              summary: '对照《中国药典》生物制品通则，梳理纯度、宿主蛋白残留、宿主 DNA 残留及细菌内毒素（鲎试剂法）检测逻辑与批放行要点。',
              specs: ['关键质量属性 CQA 拆解', '内毒素限度公式校核', '加速与长期稳定性方案'],
              scene: '生物制品质量控制课程 / 疫苗企业实习 / QA 岗位实训',
              prompts: ['解释重组蛋白注射液放行检验中为何必须同步控制宿主 DNA 残留与细菌内毒素'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-capa-writer',
              category: '质量管理智能体',
              title: '质量偏差根因与 CAPA 报告助手',
              subtitle: '鱼骨归因分析与纠正预防措施结构化撰写',
              badge: '智能体',
              icon: 'rubric',
              tone: 'violet',
              summary: '围绕生产与检验偏差事件，通过“人机料法环测”六维鱼骨法辅助定位根本原因，输出可验证、可闭环的纠正与预防措施（CAPA）草案。',
              specs: ['六维鱼骨根因拆解', '偏差风险分级评估', 'CAPA 闭环验证条目'],
              scene: 'GMP 质量管理实训 / 案例分析作业 / 企业岗位任务演练',
              prompts: ['针对“层析洗脱液电导率超标偏差”，按人机料法环测梳理根因并拟定 CAPA 条目'],
              status: '知识库已挂载',
            },
          ],
        },
      ],
    },
    {
      id: 'tb-course-reactor',
      name: '生物反应器与智能控制',
      code: '2515270070',
      direction: '工程与智能交叉',
      accent: '#8b5cf6',
      groups: [
        {
          id: 'grp-reactor-ctrl',
          title: '装备选型与传感控制',
          desc: '融合《生物反应器设计与优化》与《生物制造与智能控制》',
          items: [
            {
              id: 'tb-reactor-size',
              category: '装备选型智能体',
              title: '搅拌式/气升式反应器选型助手',
              subtitle: '高径比、桨叶构型与剪切敏感度综合匹配',
              badge: '智能体',
              icon: 'toolbox',
              tone: 'violet',
              summary: '依据培养体系类型（细菌、酵母、丝状真菌或动物细胞）、耗氧强度与泡沫特性，比选机械搅拌式、气升式与一次性生物反应器几何构型。',
              specs: ['高径比与挡板参数建议', 'Rushton/斜叶桨选型', '动物细胞低剪切适配'],
              scene: '生物反应器设计课程 / 产线规划项目 / 毕业设计选型',
              prompts: ['对比 Rushton 圆盘涡轮桨与宽叶翼型桨在高黏度发酵体系中的传质与能耗差异'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-pid-tuner',
              category: '自控实训智能体',
              title: '发酵 pH/溶氧 PID 整定实训助手',
              subtitle: '比例积分微分参数响应与超调抑制分析',
              badge: '智能体',
              icon: 'wave',
              tone: 'blue',
              summary: '结合发酵罐非线性滞后特性，讲解 pH 酸碱滴加与 DO 级联控制（转速→通气→补氧）中 P、I、D 参数对响应速度与震荡超调的影响。',
              specs: ['DO 多级联控制逻辑', 'PID 参数震荡诊断', '滞后补偿调参指引'],
              scene: '生物制造与智能控制 / 过程自动化实验 / 仿真控参练习',
              prompts: ['发酵过程 pH 控碱频繁超调震荡，应如何依次调整 PID 的比例带与积分时间？'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-python-bio',
              category: '数据科学助教',
              title: '生物过程 Python 数据分析助教',
              subtitle: '发酵时序曲线清洗、绘图与软测量脚本纠错',
              badge: '智能体',
              icon: 'spark',
              tone: 'indigo',
              summary: '面向生物制造专业本科生，提供发酵批次 CSV 数据缺失值插补、生长曲线可视化及基于在线传感变量预测生物量的 Python 代码辅导。',
              specs: ['时序异常值清洗模板', '多轴发酵曲线绘图', '按批次防泄漏切分校验'],
              scene: 'Python 与生物信息交叉课 / 软测量实训 / 科研作图',
              prompts: ['帮我写一段读取发酵批次传感器 CSV 并绘制 OD600、溶氧与补料速率三轴联动图的 Python 脚本'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-sensor-calib',
              category: '仪表运维工具',
              title: '电极标定与在线漂移校验工具',
              subtitle: 'pH 两点标定与溶氧电极零点满度核验清单',
              badge: '微工具',
              icon: 'timer',
              tone: 'teal',
              summary: '规范灭菌前 pH 电极斜率/零点电位验收与灭菌后溶氧电极 0%/100% 空气饱和度标定流程，记录斜率衰减并提示膜片更换时机。',
              specs: ['pH 电极斜率合格区间', '溶氧极化与饱和标定', '在线漂移离线复核表'],
              scene: '发酵罐开罐准备 / 实验仪器运维 / 工艺操作考核',
              prompts: ['列出 5 L 发酵罐高压灭菌前后 pH 电极与溶氧电极的标准标定步骤与合格判定标准'],
              status: '可在线调用',
            },
            {
              id: 'tb-heat-transfer',
              category: '热工核算工具',
              title: '夹套与盘管发酵换热面积测算',
              subtitle: '代谢产热估算与冷却水流量平衡核算',
              badge: '微工具',
              icon: 'calc',
              tone: 'cyan',
              summary: '综合微生物代谢释热与机械搅拌产热，按传热总系数 K 与对数平均温差估算发酵罐所需冷却换热面积与冷水循环流量。',
              specs: ['代谢热与搅拌热叠加', '对数平均温差计算', '夹套/内盘管方案比选'],
              scene: '生物反应器热工计算 / 课程设计 / 工厂设计专题',
              prompts: ['估算 10 m³ 需氧发酵罐高峰耗氧期的代谢产热量与夹套冷却水最低流量'],
              status: '可在线调用',
            },
          ],
        },
        {
          id: 'grp-reactor-eng',
          title: '工程绘图与项目协作',
          desc: '支撑课程综合设计、经济性评估与毕业设计全过程',
          items: [
            {
              id: 'tb-pfd-check',
              category: '工程规范智能体',
              title: 'PFD/PID 工艺流程图规范审校',
              subtitle: '仪表位号、阀件符号与物料流向完整性核查',
              badge: '智能体',
              icon: 'rubric',
              tone: 'violet',
              summary: '对照化工与生物工程制图标准，检查工艺流程图中公用工程接口、无菌隔膜阀位、取样口灭菌蒸汽管路及仪表控制回路标注完整性。',
              specs: ['ISA 仪表位号规范核查', '无菌管路死角审查', '公用工程接口完整性'],
              scene: '生物反应器课程设计 / 毕业设计图纸自查 / 工程实训',
              prompts: ['检查发酵罐空气进气与尾气排气 PID 管路中除菌过滤器、止回阀与背压阀的布置要点'],
              status: '知识库已挂载',
            },
            {
              id: 'tb-cost-est',
              category: '技术经济工具',
              title: '生物工厂中试成本敏感度测算',
              subtitle: '原料、能耗与下游纯化成本占比动态拆解',
              badge: '微工具',
              icon: 'calc',
              tone: 'amber',
              summary: '将底物单耗、效价滴度、公用工程电汽水费与层析填料折旧纳入单位产物成本模型，定量评估菌株提产与工艺降本的边际收益。',
              specs: ['单位产物成本结构拆解', '效价与收率敏感度分析', '投资回收期估算框架'],
              scene: '生物制造技术经济分析 / 产教联合项目 / 毕业设计论证',
              prompts: ['分析当发酵效价提升 25% 或下游纯化收率提升 10% 时，哪项对单位成品成本下降贡献更大？'],
              status: '可在线调用',
            },
            {
              id: 'tb-capstone-review',
              category: '毕设辅导智能体',
              title: '毕业设计开题与方案论证助手',
              subtitle: '技术路线可行性、标准引用与风险预案核查',
              badge: '智能体',
              icon: 'spark',
              tone: 'blue',
              summary: '面向生物制造专业大四本科生，围绕毕业设计（论文）选题边界、实验与工程工作量评估、国家/行业标准引用及伦理合规开展预审。',
              specs: ['选题边界与工作量校核', '实验对照与工程规范核查', '开题答辩高频问题清单'],
              scene: '毕业设计开题 / 中期检查 / 毕业论文答辩演练',
              prompts: ['对照工学学士毕业设计要求，审查“年产 50 吨乳酸菌发酵剂车间工艺设计”开题框架的完备性'],
              status: '知识库已挂载',
            },
          ],
        },
      ],
    },
  ]

  const teachingToolbox = teachingToolboxCatalog.flatMap(course =>
    course.groups.flatMap(group =>
      group.items.map(item => ({
        ...item,
        courseId: course.id,
        courseName: course.name,
        courseCode: course.code,
        courseDirection: course.direction,
        groupId: group.id,
        groupTitle: group.title,
      }))
    )
  )

  // 资源中心 · 智能体（专业级智能体 + 课程级智能体矩阵）
  const teachingAgents = [
    {
      id: 'ag-advisor',
      category: '专业导学',
      name: '生物制造全景导学智能体',
      role: '培养方案解读与个性化选课规划师',
      shortDesc: '挂载 165 学分培养方案与 86 门课程先修关系，解答学分修读、方向选择与深造路径',
      status: '知识库已挂载',
      accent: '#38bdf8',
      icon: 'compass',
      cardType: 0,
      summary: '挂载内蒙古大学《生物制造专业人才培养方案》（165 学分）、4 大培养目标、12 项毕业要求指标点与 86 门课程先修关系，解答学分修读、方向选择与深造就业路径问题。',
      capabilities: ['培养方案问答', '课程先修依赖梳理', '毕业要求矩阵解读', '学业与深造规划'],
      prompts: [
        '我想走“上游合成生物学与菌株改造”方向，大二到大三建议优先选修哪些方向课？',
        '《发酵工程与绿色制造技术》和《生物反应器设计与优化》分别支撑哪几项毕业要求指标点？',
      ],
      knowledgeScope: '165 学分教学计划表、课程群拓扑关系、四大专业方向模块说明与北疆产业岗位画像。',
    },
    {
      id: 'ag-exp-coach',
      category: '实验助教',
      name: '实验设计与误差诊断助教',
      role: '物理精密测量与生化发酵实验指导专家',
      shortDesc: '结合正交与响应面设计原理，辅助排查实验系统误差、分析拟合残差并优化对照方案',
      status: '知识库已挂载',
      accent: '#5fe6ff',
      icon: 'flask',
      cardType: 1,
      summary: '结合《摆律天衡》等交互实验的误差预算方法与正交/响应面设计原理，协助学生排查系统误差、分析拟合残差异常，并给出对照实验改进建议。',
      capabilities: ['正交与响应面设计', '误差来源定量拆解', '回归残差异常诊断', '实验方案 Rubric 预审'],
      prompts: [
        '单摆实验里为什么摆角超过 5° 会让反演得到的 g 偏小？如何通过多点拟合判断截距异常？',
        '设计一组优化乳酸菌发酵产率的 3 因素 3 水平正交试验方案，并说明对照设置。',
      ],
      knowledgeScope: '精密测量不确定度评定规范、经典数理化与生物实验误差模型、实验报告评分量表。',
    },
    {
      id: 'ag-synbio',
      category: '学科前沿',
      name: '合成生物学与底盘设计助手',
      role: '基因线路、酶改造与文献精读协作者',
      shortDesc: '面向基因线路推演、CRISPR 编辑策略对比与代谢通路瓶颈诊断的学科前沿助手',
      status: '知识库已挂载',
      accent: '#a78bfa',
      icon: 'dna',
      cardType: 0,
      summary: '服务《智能基因编辑与合成生物学》《代谢工程》《基因工程》，辅助梳理 CRISPR 编辑策略、代谢通路限速步骤及顶刊文献实验设计批判性精读。',
      capabilities: ['基因线路逻辑推演', '代谢通量瓶颈分析', 'CRISPR 策略对比', '顶刊文献批判精读'],
      prompts: [
        '对比大肠杆菌与酿酒酵母作为底盘细胞异源合成天然产物时的代谢优势与改造难点。',
        '帮我梳理一篇 Metabolic Engineering 论文的实验对照严谨性与潜在局限性。',
      ],
      knowledgeScope: '分子生物学与基因工程核心知识图谱、代谢通路模块与典型合成生物学教学案例。',
    },
    {
      id: 'ag-ferment',
      category: '产教工艺',
      name: '发酵放大与智能控制工艺顾问',
      role: '中游反应器放大与绿色闭环工艺参谋',
      shortDesc: '针对摇瓶到中试罐放大中的溶氧限制、补料控制与染菌处置提供工艺分析框架',
      status: '知识库已挂载',
      accent: '#34d399',
      icon: 'reactor',
      cardType: 1,
      summary: '面向区域乳业、生物医药与绿色发酵产业链，针对摇瓶到中试罐放大中的溶氧限制、补料溢流、染菌应急处置与“零废弃发酵”三废治理提供工艺分析框架。',
      capabilities: ['kLa 与通气参数核算', '放大准则权衡分析', '发酵异常工况诊断', '绿色闭环物料评估'],
      prompts: [
        '从 5 L 发酵罐放大到 50 L 中试罐时，等 P/V 与等叶尖线速度两种放大准则各有什么利弊？',
        '发酵中后期溶氧突然回升且尾气 CO₂ 下降，可能是什么工艺异常？应按什么顺序排查？',
      ],
      knowledgeScope: '生物反应器设计与优化课程库、内蒙古区域乳业/动保/生物医药发酵工艺案例。',
    },
    {
      id: 'ag-gmp',
      category: '合规伦理',
      name: '生物安全与 GMP 合规审查官',
      role: '实验记录溯源、伦理边界与法规顾问',
      shortDesc: '围绕《生物安全法》与 GMP 规范，核查实验原始记录完整性、SOP 要点与伦理边界',
      status: '知识库已挂载',
      accent: '#fbbf24',
      icon: 'shield',
      cardType: 0,
      summary: '围绕《生物安全法》、GMP 规范与学术诚信准则，协助核查实验原始记录完整性、SOP 关键控制点、基因编辑伦理风险及质量偏差 CAPA 报告逻辑。',
      capabilities: ['生物安全等级核查', 'GMP 关键质量属性梳理', '偏差根因与 CAPA 辅助', '科研诚信与伦理问答'],
      prompts: [
        '帮我检查这份重组菌株发酵实验记录是否满足 GMP“可追溯、完整、及时”的规范要点。',
        '开展 CRISPR 基因编辑教学研讨时，应从哪几个维度界定技术安全与生命伦理边界？',
      ],
      knowledgeScope: '《生物安全法》核心条款、药品/食品 GMP 规范要点、生命科学学院实验安全手册。',
    },
    {
      id: 'ag-grader',
      category: '教学评价',
      name: '实验报告润色与 Rubric 评阅助教',
      role: '过程性评价与规范写作反馈助手',
      shortDesc: '对照课程考核量表自动核查量纲、有效数字、图表标注与误差讨论深度，辅助师生迭代',
      status: '知识库已挂载',
      accent: '#f472b6',
      icon: 'rubric',
      cardType: 1,
      summary: '对照课程实验考核 Rubric，自动检查实验报告的物理量纲、有效数字、图表标注、误差讨论深度与结论严谨性，辅助教师高效批阅与学生自查迭代。',
      capabilities: ['量纲与有效数字核对', '图表与拟合规范审查', '误差讨论深度诊断', '分维度 Rubric 建议'],
      prompts: [
        '对照本科实验报告规范，帮我审阅这段关于 T²–L 拟合残差与系统误差的讨论是否严谨。',
        '针对《生物化学实验》酶活测定报告，生成一份 5 维度过程性评价 Rubric 量表。',
      ],
      knowledgeScope: '实验报告撰写规范、各专业核心实验考核标准与常见失分点案例库。',
    },
    {
      id: 'ag-career',
      category: '产教融合',
      name: '北疆生物产业岗位导航员',
      role: '区域产业链岗位胜任力与实践规划顾问',
      shortDesc: '对接呼和浩特生物医药、乳业发酵与动保产业链岗位标准，规划实习与能力补齐路径',
      status: '知识库已挂载',
      accent: '#60a5fa',
      icon: 'briefcase',
      cardType: 0,
      summary: '立足内蒙古乳业发酵、生物制药、动物疫苗与农牧资源高值化转化产业链，围绕菌种研发、发酵放大、分离质控与智能制造四类核心岗位，提供胜任力对标与实习准备建议。',
      capabilities: ['四类核心岗位胜任力对标', '课程与岗位任务映射', '企业实习简历与答辩辅导', '升学与就业路径对比'],
      prompts: [
        '我想应聘发酵工艺与中试放大工程师岗位，大三实践学期应重点积累哪些项目经历？',
        '对照生物制药分离与质控工程师的岗位要求，我在 HPLC 与 GMP 模块还需补强哪些课程？',
      ],
      knowledgeScope: '生物制造四类核心岗位工作任务清单、区域重点企业技术需求与校企联合培养案例。',
    },
    {
      id: 'ag-literature',
      category: '科研素养',
      name: '生物信息与顶刊文献精读官',
      role: '英文文献解构、数据复现与综述梳理助手',
      shortDesc: '辅助拆解 Nature Biotechnology、Metabolic Engineering 等文献的实验设计与对照逻辑',
      status: '知识库已挂载',
      accent: '#818cf8',
      icon: 'book',
      cardType: 1,
      summary: '面向本科生科研训练与毕业论文开题，辅助拆解合成生物学、酶工程与生物制造领域高水平英文论文的科学假设、关键图表证据链与实验可复现性要点。',
      capabilities: ['英文摘要与图表证据拆解', '实验对照严谨性评析', '同类工艺路线横向对比', '开题文献综述框架梳理'],
      prompts: [
        '帮我按“科学问题—底盘改造策略—发酵验证指标—局限性”四步拆解这篇工程菌株论文。',
        '梳理近五年玉米秸秆水解液木糖共利用菌株改造的代表性技术路线与瓶颈。',
      ],
      knowledgeScope: '生物制造学科高频英文术语库、科研论文批判性阅读指南与本科毕业论文开题规范。',
    },
    {
      id: 'ag-igem',
      category: '双创竞赛',
      name: 'iGEM 与生命科学竞赛导师',
      role: '选题立意、湿实验设计与路演答辩参谋',
      shortDesc: '服务 iGEM 与全国大学生生命科学竞赛，指导部件标准化、人类实践与评委问答演练',
      status: '知识库已挂载',
      accent: '#2dd4bf',
      icon: 'trophy',
      cardType: 0,
      summary: '结合内蒙古草原生态与特色农牧生物资源背景，辅助参赛团队完成 iGEM 及全国大学生生命科学竞赛选题论证、BioBrick 部件设计、数学建模与全英文/中文答辩预演。',
      capabilities: ['竞赛选题创新性评估', '标准生物部件与安全核查', '干湿实验耦合方案推演', '答辩评委高频追问演练'],
      prompts: [
        '如果我们围绕“乳业副产物乳清高值化生物转化”申报生命科学竞赛，如何设计核心对照实验？',
        '模拟 iGEM 评委，针对我们的工程菌生物安全防逃逸开关（Kill Switch）提出 5 个关键追问。',
      ],
      knowledgeScope: 'iGEM 奖项评判维度与安全表单规范、全国大学生生命科学竞赛评分细则与获奖案例特征。',
    },
  ]

  // 资源中心 · 课程智能体（按真实课程与教学场景分组的专属课程智能体）
  const courseAgents = [
    // 分组 1：课堂导学与概念精讲
    {
      id: 'cag-crispr-sgrna',
      group: '课堂导学与概念精讲',
      courseCode: '2515270020',
      courseName: '智能基因编辑与合成生物学',
      name: 'CRISPR 靶点与脱靶评估助手',
      summary: '面向大肠杆菌与酿酒酵母常见底盘基因组，辅助设计 SpCas9/Cas12a 引导 RNA，分析 PAM 约束与脱靶风险',
      icon: 'dna',
      tone: 'indigo',
      status: '知识库已挂载',
      capabilities: ['PAM 序列自动识别', '脱靶错配位点分级', '多候选 sgRNA 对比'],
      knowledgeScope: '《智能基因编辑与合成生物学》课程讲义、主流底盘菌株基因编辑实验规范。',
      prompts: [
        '为大肠杆菌 lacZ 基因设计 3 条高活性 sgRNA 并说明 PAM 位点选择依据。',
        '比较 Cas9 与 Cas12a 在多基因同步编辑场景下的载体构建差异。',
      ],
    },
    {
      id: 'cag-gene-circuit',
      group: '课堂导学与概念精讲',
      courseCode: '2515270020',
      courseName: '智能基因编辑与合成生物学',
      name: '基因线路逻辑推演智能体',
      summary: '解析阻遏蛋白、激活因子与诱导剂之间的 Hill 函数调控关系，推演双稳态拨动开关与逻辑门响应',
      icon: 'spark',
      tone: 'violet',
      status: '知识库已挂载',
      capabilities: ['Hill 系数敏感度分析', '真值表与稳态推演', '正交元件冲突检查'],
      knowledgeScope: '合成生物学标准元件库、基因调控动力学模型与课堂翻转案例。',
      prompts: [
        '推演一个由 IPTG 与 aTc 双输入控制的 AND 逻辑门基因线路组成。',
        '当阻遏蛋白降解速率减半时，基因振荡器的周期和振幅会如何变化？',
      ],
    },
    {
      id: 'cag-enzyme-kinetics',
      group: '课堂导学与概念精讲',
      courseCode: '2315250250',
      courseName: '生物化学 B',
      name: '米氏方程与酶抑制动力学助手',
      summary: '通过双倒数作图与非线性拟合解析竞争性、非竞争性及反竞争性抑制特征，辨析 Km 与 Vmax 变化规律',
      icon: 'chart',
      tone: 'blue',
      status: '知识库已挂载',
      capabilities: ['双倒数曲线判别', 'Km 与 Vmax 参数反演', '别构酶协同效应精讲'],
      knowledgeScope: '《生物化学 B》酶学章节知识图谱、交互实验《酶律动力学》参数模型。',
      prompts: [
        '竞争性抑制与反竞争性抑制在 Lineweaver-Burk 双倒数图上的交点位置有何不同？',
        '为什么直接用双倒数线性回归求 Km 容易放大低底物浓度点的测量误差？',
      ],
    },
    {
      id: 'cag-metabolism-map',
      group: '课堂导学与概念精讲',
      courseCode: '2315250250',
      courseName: '生物化学 B',
      name: '糖脂代谢通路串讲助教',
      summary: '串联糖酵解、三羧酸循环、磷酸戊糖途径与氧化磷酸化的限速酶调控网络，辅助跨章节能量核算',
      icon: 'network',
      tone: 'cyan',
      status: '知识库已挂载',
      capabilities: ['限速酶与变构调控梳理', 'ATP 与还原力净生成核算', '跨通路碳流去向追踪'],
      knowledgeScope: '《生物化学 B》物质代谢与能量代谢核心知识图谱及高频易错点题库。',
      prompts: [
        '比较高能荷与低能荷状态下 PFK-1 与柠檬酸合酶的变构调控方向。',
        '核算 1 分子葡萄糖经 EMP–TCA 完全氧化后在原核与真核细胞中的 ATP 净产率差异。',
      ],
    },
    {
      id: 'cag-metabolic-flux',
      group: '课堂导学与概念精讲',
      courseCode: '2515270220',
      courseName: '代谢工程',
      name: '代谢通量限速步骤诊断智能体',
      summary: '结合化学计量矩阵与通量平衡分析（FBA）思路，识别辅因子失衡、竞争副产物与前体供给瓶颈',
      icon: 'nodes',
      tone: 'indigo',
      status: '知识库已挂载',
      capabilities: ['FBA 目标函数与约束解析', 'NADPH/ATP 辅因子平衡检查', '旁路敲除与过表达权衡'],
      knowledgeScope: '《代谢工程》通量分析讲义、典型氨基酸与有机酸工程菌改造案例。',
      prompts: [
        '在谷氨酸棒杆菌产赖氨酸通路中，NADPH 供给不足通常会通过哪条分支途径强化？',
        '过度敲除乙酸合成旁路为什么有时反而导致大肠杆菌高密度生长受抑？',
      ],
    },
    {
      id: 'cag-vector-design',
      group: '课堂导学与概念精讲',
      courseCode: '2315260800',
      courseName: '基因工程',
      name: '重组表达载体构建与引物顾问',
      summary: '辅助完成酶切位点筛查、Gibson 组装同源臂设计、抗性筛选标记匹配及克隆阳性率排查',
      icon: 'dna',
      tone: 'purple',
      status: '知识库已挂载',
      capabilities: ['酶切与无缝克隆方案对比', '引物 Tm 值与二聚体初筛', '表达标签与诱导体系选型'],
      knowledgeScope: '《基因工程》载体构建实验手册、大肠杆菌与酵母常用表达质粒图谱库。',
      prompts: [
        '使用 pET-28a(+) 在 BL21(DE3) 中诱导表达易形成包涵体，可从哪些载体与诱导参数入手优化？',
        'Gibson 组装设计 20 bp 同源臂时，如何避免引物 3’ 端发夹结构影响扩增效率？',
      ],
    },

    // 分组 2：实验设计与误差诊断
    {
      id: 'cag-gel-troubleshoot',
      group: '实验设计与误差诊断',
      courseCode: '2315250250',
      courseName: '生物化学 B',
      name: 'PCR 与电泳异常排障助教',
      summary: '针对琼脂糖与 SDS-PAGE 凝胶电泳中的拖尾、非特异条带、空泳道与笑脸效应提供分步排查清单',
      icon: 'flask',
      tone: 'cyan',
      status: '知识库已挂载',
      capabilities: ['条带异常图像特征诊断', '退火温度与模板稀释建议', '缓冲液与上样量误差核查'],
      knowledgeScope: '《生物化学实验》分子与蛋白电泳操作规程及典型异常案例库。',
      prompts: [
        'PCR 产物在琼脂糖凝胶电泳中出现多条非特异性杂带，应优先调整哪些反应参数？',
        'SDS-PAGE 跑胶出现“笑脸”条带或蛋白条带扩散，常见诱因分别是什么？',
      ],
    },
    {
      id: 'cag-hplc-method',
      group: '实验设计与误差诊断',
      courseCode: '1915260340',
      courseName: '生物分离工程',
      name: 'HPLC 色谱峰异常与梯度诊断助手',
      summary: '面向反相与离子交换色谱实训，分析保留时间漂移、峰拖尾、分离度不足及梯度洗脱条件优化',
      icon: 'wave',
      tone: 'blue',
      status: '知识库已挂载',
      capabilities: ['分离度 Rs 与拖尾因子核算', '流动相 pH 与梯度斜率调优', '色谱柱压异常故障定位'],
      knowledgeScope: '《生物分离工程》色谱章节、《谱析微澜》高效液相色谱仿真参数模型。',
      prompts: [
        '反相 HPLC 分析中两个相邻活性组分分离度 Rs 只有 1.1，如何通过调整梯度斜率与柱温改善？',
        '色谱峰出现明显前沿峰（前伸峰）通常与柱过载还是流动相匹配有关？如何验证？',
      ],
    },
    {
      id: 'cag-ferment-contaminate',
      group: '实验设计与误差诊断',
      courseCode: '2515270100',
      courseName: '发酵工程与绿色制造技术',
      name: '发酵染菌与异常工况排查助教',
      summary: '结合镜检形态、溶氧/pH 曲线拐点与尾气呼吸商变化，快速定位种子罐、空气过滤器或补料管路染菌源',
      icon: 'alert',
      tone: 'emerald',
      status: '知识库已挂载',
      capabilities: ['DO/pH 异常曲线联动判读', '染菌来源溯源排查树', '应急止损与灭菌复盘建议'],
      knowledgeScope: '《发酵工程与绿色制造技术》染菌防控专题及企业中试罐故障处置案例。',
      prompts: [
        '发酵前期 8 h 溶氧骤降且泡沫异常增多，同时 pH 持续走低，如何判断是否染菌并定位污染环节？',
        '无菌空气过滤器在连续运行中压差突然升高，可能是什么原因？应如何规范灭菌维护？',
      ],
    },

    // 分组 3：工艺计算与工程推演
    {
      id: 'cag-kla-calc',
      group: '工艺计算与工程推演',
      courseCode: '2515270070',
      courseName: '生物反应器设计与优化',
      name: '溶氧传质系数 kLa 核算助手',
      summary: '关联搅拌转速、通气量、单位体积功率 P/V 与表观气速，辅助完成好氧发酵供氧能力与氧摄取率匹配核算',
      icon: 'reactor',
      tone: 'indigo',
      status: '知识库已挂载',
      capabilities: ['OTR 与 OUR 供需平衡核算', '动态法与亚硫酸盐法对比', '放大准则参数敏感度分析'],
      knowledgeScope: '《生物反应器设计与优化》气液传质章节、《酵海智控》动态传质仿真模型。',
      prompts: [
        '已知菌体耗氧速率 OUR 为 85 mmol/(L·h)，如何反推当前发酵罐所需的最小 kLa 值？',
        '高黏度丝状菌发酵体系中，为什么单纯提高通气量对提升 kLa 的边际收益很低？',
      ],
    },
    {
      id: 'cag-fedbatch',
      group: '工艺计算与工程推演',
      courseCode: '2515270100',
      courseName: '发酵工程与绿色制造技术',
      name: '指数补料与碳氮比策略推演助手',
      summary: '基于比生长速率 μ 设定、菌体得率系数与底物抑制阈值，推演分批补料（Fed-Batch）流加速率曲线',
      icon: 'chart',
      tone: 'emerald',
      status: '知识库已挂载',
      capabilities: ['指数补料速率方程推导', 'pH-stat 与 DO-stat 策略对比', '溢流代谢乙酸抑制规避'],
      knowledgeScope: '《发酵工程与绿色制造技术》过程控制与高密度培养教学案例库。',
      prompts: [
        '在大肠杆菌高密度发酵中，如何根据目标比生长速率 μ=0.18 h⁻¹ 推导指数补料流加公式？',
        'DO-stat 反馈补料在菌体对数末期出现振荡，应如何调整溶氧设定点与脉冲补料量？',
      ],
    },
    {
      id: 'cag-purification-route',
      group: '工艺计算与工程推演',
      courseCode: '1915260340',
      courseName: '生物分离工程',
      name: '下游分离纯化工艺路线参谋',
      summary: '围绕目标蛋白分子量、等电点与热稳定性，组合细胞破碎、超滤浓缩、亲和/离子交换层析与收率衡算',
      icon: 'layers',
      tone: 'violet',
      status: '知识库已挂载',
      capabilities: ['多步纯化总收率与纯化倍数核算', '层析介质与 pH 窗口选型', '膜污染清洗与通量恢复'],
      knowledgeScope: '《生物分离工程》下游集成工艺设计规范与生物制药纯化案例。',
      prompts: [
        '针对等电点 pI=5.8、分子量 45 kDa 的胞内重组酶，设计一套三步分离纯化路线并说明捕获介质选择。',
        '如何平衡离子交换层析中的载量提升与杂质去除率，避免后续精纯步骤负荷过大？',
      ],
    },
    {
      id: 'cag-pid-softsensor',
      group: '工艺计算与工程推演',
      courseCode: '2515270180',
      courseName: '生物制造与智能控制',
      name: '发酵 PID 整定与软测量建模助教',
      summary: '辅助理解温度/pH/溶氧串级 PID 整定与基于在线传感数据的菌体浓度软测量建模，规避跨批次数据泄漏',
      icon: 'cpu',
      tone: 'blue',
      status: '知识库已挂载',
      capabilities: ['串级 PID 参数整定推演', '批次切分防泄漏规范检查', '关键工艺特征重要性解析'],
      knowledgeScope: '《生物制造与智能控制》过程自控与工业机器学习实训资料。',
      prompts: [
        '为什么发酵溶氧控制常采用“搅拌转速—通气量—罐压”分程串级控制而非单一阀门 PID？',
        '构建发酵菌体浓度软测量回归模型时，为什么不能把多批次采样点混在一起随机划分训练集？',
      ],
    },

    // 分组 4：质量合规与案例实训
    {
      id: 'cag-gmp-qa',
      group: '质量合规与案例实训',
      courseCode: '2515270150',
      courseName: '生物制品质量控制',
      name: 'GMP 放行标准与偏差 CAPA 顾问',
      summary: '围绕生物制品关键质量属性（CQA）、内毒素/宿主残留 DNA 限度与质量偏差根因分析开展情景化实训',
      icon: 'shield',
      tone: 'amber',
      status: '知识库已挂载',
      capabilities: ['CQA 与 CPP 关联矩阵梳理', '鱼骨图/5-Why 偏差根因分析', '批记录合规性要点审查'],
      knowledgeScope: '《生物制品质量控制》药典检测标准、药品 GMP 规范与 CAPA 案例库。',
      prompts: [
        '重组蛋白注射液放行检项中，宿主细胞蛋白（HCP）与细菌内毒素的常规检测方法与控制要求是什么？',
        '某中试批次纯化收率突降 18%，请用 5-Why 分析法梳理偏差调查报告的核心章节。',
      ],
    },
    {
      id: 'cag-method-validation',
      group: '质量合规与案例实训',
      courseCode: '2515270150',
      courseName: '生物制品质量控制',
      name: '分析方法学验证计算助手',
      summary: '指导专属性、线性范围、精密度（RSD）、加标回收率及检测限/定量限的统计学核验与判定',
      icon: 'check',
      tone: 'indigo',
      status: '知识库已挂载',
      capabilities: ['线性回归 R² 与残差核查', '重复性与中间精密度 RSD 核算', '加标回收率可接受标准对照'],
      knowledgeScope: '《中国药典》分析方法验证指导原则及《生物制品质量控制》实训案例。',
      prompts: [
        'HPLC 含量测定方法学验证中，低、中、高三个浓度的加标回收率与 RSD 通常需满足什么判定范围？',
        '如何根据标准曲线斜率与空白响应标准差估算定量限（LOQ）并进行信噪比验证？',
      ],
    },
    {
      id: 'cag-green-lca',
      group: '质量合规与案例实训',
      courseCode: '2515270100',
      courseName: '发酵工程与绿色制造技术',
      name: '绿色闭环发酵与三废资源化参谋',
      summary: '面向“零废弃发酵”目标，辅助核算发酵废液 COD、菌渣蛋白回用与能耗碳排，评估清洁生产改进方案',
      icon: 'leaf',
      tone: 'emerald',
      status: '知识库已挂载',
      capabilities: ['物料与水耗闭合衡算', '高浓度有机废水处理工艺对比', '副产物高值化利用路径评估'],
      knowledgeScope: '《发酵工程与绿色制造技术》绿色制造专题与内蒙古农牧生物资源循环案例。',
      prompts: [
        '发酵产线产生的高盐高 COD 母液，对比 MVR 蒸发结晶与厌氧消化耦合适用场景有哪些差异？',
        '核算玉米原料发酵产线的碳氮物料闭合率时，尾气 CO₂ 与菌体湿渣应如何计入质量平衡？',
      ],
    },

    // 分组 5：作业评阅与科研写作
    {
      id: 'cag-lab-rubric',
      group: '作业评阅与科研写作',
      courseCode: '2315250250',
      courseName: '生物化学 B',
      name: '生化实验报告自查与润色助教',
      summary: '逐项核查标准曲线拟合规范、酶活单位换算、有效数字修约及误差讨论深度，给出分维度修改建议',
      icon: 'rubric',
      tone: 'pink',
      status: '知识库已挂载',
      capabilities: ['酶活单位与量纲一致核查', '图表坐标与拟合方程规范检查', '误差讨论逻辑完整性点评'],
      knowledgeScope: '《生物化学实验》报告撰写规范与过程性评分 Rubric 量表。',
      prompts: [
        '帮我检查这段 Bradford 法测蛋白浓度的标准曲线描述和稀释倍数换算是否存在量纲遗漏。',
        '为什么实验报告的“结果与讨论”不能只写“操作误差导致偏低”，应如何展开定量误差分析？',
      ],
    },
    {
      id: 'cag-reactor-design-review',
      group: '作业评阅与科研写作',
      courseCode: '2515270070',
      courseName: '生物反应器设计与优化',
      name: '课程设计说明书规范审查助手',
      summary: '针对发酵罐结构选型、高径比、冷却盘管传热面积与 P&ID 工艺流程图说明书提供工程规范预审',
      icon: 'blueprint',
      tone: 'purple',
      status: '知识库已挂载',
      capabilities: ['罐体几何尺寸与高径比校核', '传热负荷与冷却面积复算', '工程制图与符号规范检查'],
      knowledgeScope: '《生物反应器设计与优化》课程设计任务书、发酵设备工程设计标准。',
      prompts: [
        '请帮我预审 50 m³ 机械搅拌通风发酵罐设计说明书中，高径比、挡板宽度与搅拌桨层数配置是否合理。',
        '计算发酵高峰期发酵热负荷时，为什么必须同时计入代谢产热与机械搅拌输入功率？',
      ],
    },
    {
      id: 'cag-synbio-ethics',
      group: '作业评阅与科研写作',
      courseCode: '2515270020',
      courseName: '智能基因编辑与合成生物学',
      name: '基因编辑科技伦理思辨助教',
      summary: '围绕体细胞与生殖系编辑边界、工程菌生物防逃逸及双用途科研风险，引导学生撰写结构化伦理评述',
      icon: 'scale',
      tone: 'amber',
      status: '知识库已挂载',
      capabilities: ['伦理争议多视角拆解', '法规条款与安全分级引用', '辩论立论与反驳结构辅导'],
      knowledgeScope: '《智能基因编辑与合成生物学》课程思政案例库与《生物安全法》核心条目。',
      prompts: [
        '以“环境释放工程菌降解农田残膜”为议题，从技术收益、生态风险与治理机制三方面构建思辨提纲。',
        '比较体细胞基因治疗与可遗传生殖系基因编辑在国际伦理共识上的核心红线。',
      ],
    },
  ]

  // Placeholder showcases for 开放共享中心 and 数据决策中心 (formal business copy)
  const openSharingShowcase = {
    title: '开放共享中心',
    subtitle: '面向校际协作、区域产教联合体与国家重点实验室资源互通的开放门户展位',
    status: '规划建设中 · 平台接口待接入',
    cards: [
      {
        title: '“双一流”生物学与生物制造校际共享课程池',
        badge: '校际课程互通',
        desc: '规划面向自治区高校及“双一流”生物学学科联盟开放《分子生物学》《智能基因编辑与合成生物学》《发酵工程绿色制造技术》等优质课程资源与学分互认通道。',
        metrics: ['规划共享课程 12 门', '跨校选修通道待接入'],
      },
      {
        title: '生命科学大型仪器与国家级实验平台预约共享',
        badge: '设备开放预约',
        desc: '衔接生命科学科研公共平台、国家重点实验室与本科实验教学示范中心，提供色谱质谱、发酵中试罐与细胞分析仪器的跨院系及校企开放预约入口。',
        metrics: ['公共科研平台 1 个', '预约系统待对接'],
      },
      {
        title: '内蒙古生物制造产教融合联盟与成果转化集市',
        badge: '产学研共享',
        desc: '汇聚学院 217 项国家发明专利与 27 项技术标准，联动伊利、蒙牛、金宇保灵、联邦制药等区域龙头企业发布联合攻关需求与本科生实习实践岗位。',
        metrics: ['可转化专利池 217 项', '企业需求大厅待接入'],
      },
    ],
  }

  const dataDecisionShowcase = {
    title: '数据决策中心',
    subtitle: '贯通生物制造专业全局概览、AI课程运行监测与学生个性化学习路径的数智决策驾驶舱',
    status: '培养方案已核验 · 运行与学情测算基线（支持正式记录导入）',
    kpis: [
      { label: '毕业要求指标点覆盖率', value: '12 / 12', note: '对应培养方案 1.1–4.3 全量指标点' },
      { label: '实践教学学分占比', value: '30.0%', note: '49.5 / 165 学分（含专业实践 41.5 学分）' },
      { label: '已建 AI 主干课程', value: '12 门', note: '覆盖基础核心与上中下游特色方向' },
      { label: '个性化进阶学习方案', value: '16 份', note: '衔接工艺链课程群与实验专训' },
    ],
    modules: [
      {
        id: 'decision-overview',
        title: '专业全局概览',
        desc: '贯通 4 项培养目标、12 项毕业要求指标点、86 门培养方案课程与 4 大数智教学资源底座，支持按工艺链方向筛选并一键下钻课程运行态势。',
        state: '培养方案已核验 · 资源档案实时汇聚',
      },
      {
        id: 'decision-attainment',
        title: '专业达成度分析',
        desc: '汇聚 4 项毕业要求与 12 项分解指标点达成度评价，呈现专业整体达成仪表盘、毕业要求雷达对比与支撑课程成绩录入完整度明细。',
        state: '评价档案测算基线 · 支持阈值调整与报告导出',
      },
      {
        id: 'decision-ai-course',
        title: 'AI课程运行',
        desc: '聚合 12 门 AI 课程空间与 6 类教学智能体应用交互态势，提供分日调用趋势、课程活跃排行及正式运行日志导入核验。',
        state: '专业档案测算基线 · 支持导入正式运行记录',
      },
      {
        id: 'decision-learning-path',
        title: '个性化学习路径',
        desc: '追踪上中下游 16 套自适应学习方案修读时长、学习投入趋势与高频知识点掌握正确率，支持正式学习行为记录导入。',
        state: '图谱方案测算基线 · 支持导入正式学习记录',
      },
    ],
  }

  // 8-pillar (四梁八柱) rich multi-level quality goal system grounded in 内蒙古大学《生物制造专业人才培养方案》
  const qp = (name, description, ...children) => ({
    name,
    description,
    source: '内蒙古大学《生物制造专业人才培养方案》',
    ...(children.length ? { children } : {}),
  })

  const qualityRequirementItems = [
    {
      code: 'R1',
      text: '素质要求：政治信念与兴蒙固边',
      children: [
        '践行求真务实的科学精神，铸牢中华民族共同体意识，主动担当服务区域发展的兴蒙固边使命。',
        '3.1 思想道德素质：正确政治方向，遵纪守法，拥护中国特色社会主义制度。',
        '3.2 社会责任感：服务内蒙古自治区经济社会发展和国家“双碳”目标、乡村振兴战略。',
      ],
      points: [
        qp('铸牢中华民族共同体意识', '深入理解民族地区高质量发展战略，将专业成长融入国家与自治区发展大局。',
          qp('北疆生态与产业认同', '调研内蒙古草原畜牧、绿色乳业与生物医药产业现状，形成服务边疆的价值认同。'),
          qp('兴蒙固边使命担当', '结合“科技兴蒙”行动，在科研训练与社会实践中回应区域产业关键需求。')),
        qp('理想信念与家国情怀', '坚定政治方向，厚植科技报国情怀，服务国家“十五五”生物制造核心技术自主化。',
          qp('新质生产力战略认知', '关注国家生物经济规划与未来产业政策，明确生物制造人才的时代使命。'),
          qp('榜样力量与学科传承', '学习李继侗等老一辈学者扎根北疆的科学精神，传承“求真务实”校训传统。')),
        qp('服务“双碳”与乡村振兴', '以生命科学技术赋能草原生态保护、特色农牧业提质与绿色低碳转型。',
          qp('农牧特色资源转化意识', '在牧草、乳品及特色作物研究中兼顾生态承载力与农牧民增收需求。')),
      ],
    },
    {
      code: 'R2',
      text: '素质要求：科研诚信与生命伦理',
      children: [
        '恪守学术伦理与科技道德底线，严格遵守生物安全法与基因编辑伦理规范。',
        '3.1 遵守学术道德规范，恪守科研诚信，具备健全人格。',
        '1.4 了解生物安全法、知识产权保护等法律法规和行业准则。',
      ],
      points: [
        qp('实验原始数据诚信', '如实记录发酵曲线、电泳条带与质谱谱图，杜绝篡改、拼接或选择性报告数据。',
          qp('实验记录可追溯性', '按规范完整留存实验日期、菌株编号、培养基配方与仪器导出原始文件。',
            qp('异常数据如实复核', '面对批间波动或染菌异常，客观披露偏差并设计对照复测排查原因。')),
          qp('学术引证与署名规范', '在课程论文、实验报告与毕业设计中严格规范文献引用与贡献署名。')),
        qp('生物安全法底线意识', '熟悉《生物安全法》与实验室生物安全等级要求，严守菌种管理与废弃物灭活红线。',
          qp('工程菌株合规管控', '规范执行重组微生物保藏、领用登记与高压蒸汽灭菌无害化处置流程。'),
          qp('实验室应急与防护规范', '熟练掌握生物安全柜操作、化学品泄漏处置与个人生物防护准则。')),
        qp('生命伦理与技术边界', '在基因编辑、合成生物学与胚胎工程实践中审慎评估伦理风险与社会影响。',
          qp('基因编辑伦理审视', '在《生命伦理与安全》研讨中辨析 CRISPR 技术的可控边界与双用途风险。')),
      ],
    },
    {
      code: 'R3',
      text: '素质要求：科学思维与批判创新',
      children: [
        '系统融通数理化与信息科学基础，发展批判性思维与解决复杂生物制造问题的创新能力。',
        '2.1 具备独立检索文献、设计实验方案、分析数据与撰写规范研究报告的能力。',
        '2.2 养成独立思考习惯，能够质疑和反思现有技术方案局限性。',
      ],
      points: [
        qp('批判性思维与问题意识', '不盲从既有工艺参数，敢于对菌株转化率瓶颈与分离收率损失提出质疑。',
          qp('文献批判性精读', '对比国内外合成生物学高水平论文，剖析实验设计的对照严谨性与结论边界。'),
          qp('多路径替代方案评估', '针对同一目标产物，比较化学合成、酶催化与微生物发酵的技术经济性。')),
        qp('数理化与信息交叉思维', '将高等数学、化工原理、统计学与 Python 编程融贯应用于生物过程建模。',
          qp('多组学数据定量分析', '运用统计软件与生物信息工具解析基因表达谱与代谢通量分布。'),
          qp('控制变量与正交优化', '运用响应面法与正交试验设计优化培养基配比与发酵温度、pH 条件。')),
        qp('挑战性科研项目实践', '依托国家重点实验室与创新研究课程，完成从立项调研到实验验证的完整闭环。',
          qp('实验失败复盘与迭代', '系统总结克隆构建或表达失败原因，形成可复用的实验优化日志。')),
      ],
    },
    {
      code: 'R4',
      text: '素质要求：工艺链工程实践素养',
      children: [
        '理解生物制造“上游元件—中游发酵—下游分离”完整工艺链逻辑，具备一线工程胜任力。',
        '1.2 掌握发酵工程、基因工程、酶工程、代谢工程等专业核心知识。',
        '4.1 胜任乳品、食品、生物医药、生物材料企业研发与工艺工程师岗位。',
      ],
      points: [
        qp('上游生物元件创制素养', '规范开展载体构建、基因编辑、底盘细胞设计与蛋白质智能改造实验。',
          qp('分子克隆精细操作', '严格控制酶切连接体系与转化效率，确保工程菌株测序验证准确无误。'),
          qp('底盘鲁棒性评估', '从生长速率、产物耐受性与遗传稳定性多维度评估菌株工业适配性。')),
        qp('中游发酵放大与反应器素养', '建立从摇瓶小试到生物反应器中试放大的传质、传热与溶氧调控工程思维。',
          qp('反应器选型与参数核算', '结合剪切敏感性与耗氧速率完成搅拌桨型、通气量与补料策略设计。'),
          qp('在线过程监控意识', '利用 pH/DO/尾气在线传感数据判断菌体代谢阶段，预防染菌与代谢溢流。')),
        qp('下游分离纯化与分析素养', '统筹目标产物活性保持与纯化收率，熟练运用色谱、质谱与膜分离表征手段。',
          qp('分离工序经济性平衡', '在多步层析纯化中权衡纯度指标、辅料成本与回收率目标。')),
      ],
    },
    {
      code: 'R5',
      text: '素质要求：质量合规与 GMP 责任',
      children: [
        '树立严苛的质量控制与法规合规意识，胜任生物制品、食品与医药行业质量管理要求。',
        '1.4 了解 GMP 规范、知识产权保护等法律法规和行业准则。',
        '4.1 承担生物医药、乳品企业质量控制（QA/QC）与工艺合规任务。',
      ],
      points: [
        qp('GMP 规范与标准化执行', '严格遵循药品及食品生产质量管理规范，做到“写你所做、做你所写、记你所做”。',
          qp('SOP 标准操作规程遵守', '在发酵与分析实验中逐项核对清场确认、仪器校验与批次留样记录。'),
          qp('洁净区与无菌保障纪律', '严守灭菌验证、环境沉降菌监测与无菌接种操作规范。')),
        qp('全流程质量追溯与偏差处置', '针对纯度不达标或内毒素超标情况，建立根因分析与纠正预防措施（CAPA）。',
          qp('原料与中间体放行核验', '在关键质量属性（CQA）检测合格后方可流转至下一工序。')),
        qp('知识产权保护与专利意识', '在菌株选育与工艺创新中检索国内外专利文献，注重核心技术成果的专利布局。',
          qp('技术秘密与校企合规边界', '在企业实习与联合课题中严守合作方工艺参数保密协议。')),
      ],
    },
    {
      code: 'R6',
      text: '素质要求：绿色制造与零废弃闭环',
      children: [
        '践行“零废弃发酵”“绿色闭环”理念，以生物制造技术助力双碳目标与生态文明建设。',
        '4.3 在工程实践中主动采取环保措施，对发酵工业废弃物进行无害化处理和资源化利用。',
      ],
      points: [
        qp('“零废弃发酵”工艺意识', '在工艺设计源头减少高盐高有机废水排放，提高碳源转化率与原子经济性。',
          qp('发酵副产物资源化利用', '探索菌体蛋白回收、废液厌氧产沼及残渣制有机肥等循环利用路径。'),
          qp('绿色替代溶剂与节能减排', '优先选用低毒绿色萃取介质与低温高效膜浓缩工艺降低综合能耗。')),
        qp('全生命周期碳足迹核算', '对比传统石油基化工与绿色生物基制造的能耗与碳排放差异，量化环保效益。',
          qp('水电汽物料衡算意识', '在《发酵工程绿色制造技术》课程设计中编制完整的物料衡算与三废治理清单。')),
        qp('北疆生态安全守护责任', '结合内蒙古水资源约束与草原生态脆弱特征，优先设计节水闭环生物制造产线。',
          qp('节水型循环冷却设计', '在中试与生产线规划中引入中水回用与冷却水循环利用指标。')),
      ],
    },
    {
      code: 'R7',
      text: '素质要求：跨学科协作与国际视野',
      children: [
        '具备跨学科工程交流、项目管理与国际学术对话能力，适应全球生物经济竞争与合作。',
        '2.3 能够阅读英文科技文献，参与国际学术会议，了解国际生物制造动态与标准。',
        '4.2 具备项目进度管理、成本控制、风险评估等工程管理与团队协作能力。',
      ],
      points: [
        qp('多学科团队协同攻坚', '在生物、化工、自动化与信息团队中清晰界定接口参数，高效推进联合课题。',
          qp('工程项目进度与成本统筹', '制定中试项目甘特图、物料预算与风险应急预案，按期交付阶段里程碑。'),
          qp('产教一线沟通表达', '能面向研发人员、车间工艺员与质控团队准确传达技术方案与变更要点。')),
        qp('国际视野与双语学术能力', '依托《分子生物学》双语教学与“111”引智基地，跟踪国际合成生物学前沿进展。',
          qp('英文顶刊文献精准研读', '独立阅读 Nature Biotechnology、Metabolic Engineering 等国际期刊文献。'),
          qp('国际技术标准与法规对标', '了解 FDA/EMA 与中国药典在生物制品注册与质控上的标准异同。')),
        qp('竞赛与开源社区协作', '积极参与 iGEM 国际基因工程机器大赛及全国生命科学竞赛，锻炼跨文化展示能力。'),
      ],
    },
    {
      code: 'R8',
      text: '素质要求：终身学习与人文美育',
      children: [
        '涵养人文精神、美学素养与健全人格，构建面向未来数智生物制造的自主知识更新体系。',
        '1.1 具备人文社科基本素质；修读美学体验、人类文明、哲学智慧与批判性思维通识模块。',
        '2.2 具备适应社会需求变化、继续深造和职业发展的终身学习潜力。',
      ],
      points: [
        qp('AI 时代自主知识更新', '主动跟踪 AI 蛋白质预测（如 AlphaFold）与自动化生物铸造厂等前沿范式跃迁。',
          qp('计算工具持续迁移学习', '将 Python、生物信息数据库与智能过程控制工具持续融入个人科研工作流。'),
          qp('职业发展与深造规划', '结合生涯规划与就业指导课程，明确攻读硕博或投身生物制造龙头企业的路径。')),
        qp('人文底蕴与美学体验', '通过“美学体验与艺术鉴赏”“人类文明与现代社会”通识修读涵养科学与艺术交融视野。',
          qp('生命结构之美与科普表达', '善于用可视化图表与清晰叙事向公众传播合成生物学与绿色生物制造价值。')),
        qp('劳动精神与身心健康', '在劳动教育、认知实习与体育锻炼中锤炼坚韧意志、安全意识与抗压调适能力。',
          qp('实验与车间健康作业习惯', '科学安排长时间发酵值守与精密实验节奏，保持良好身心状态与团队互助氛围。')),
      ],
    },
  ]

  // 人才培养：《生物制造专业人才培养方案》原文 PDF 与方案要点提炼（依据原文第一至六章及教学计划表）
  const talentPlan = {
    title: '生物制造专业人才培养方案',
    pdf: 'talent-plan/bio-manufacturing-talent-plan.pdf',
    downloadName: '内蒙古大学-生物制造专业人才培养方案.pdf',
    positioning: '立足国家与自治区生物经济战略需求，面向医药、化工、食品、农业、能源、环保等领域，以“面向需求、立足前沿、拓展交叉、特色一流”为办学特色，培养厚基础、强实践、重创新的生物制造卓越工程人才。',
    facts: [
      { value: '165', unit: '学分', label: '准予毕业总学分', note: '必修 125.5 · 选修 39.5' },
      { value: '4', unit: '年', label: '基本学制', note: '修业年限 3–6 年 · 工学学士' },
      { value: '49.5', unit: '学分', label: '实践教学环节', note: '占总学分 30.0%' },
      { value: '12', unit: '项', label: '毕业要求指标点', note: '4 类毕业要求逐项分解' },
    ],
    requiredRatio: { required: 125.5, elective: 39.5 },
    matrix: {
      goals: ['目标 1', '目标 2', '目标 3', '目标 4'],
      rows: [
        { name: '知识要求', levels: ['H', 'H', 'L', 'H'] },
        { name: '能力要求', levels: ['M', 'H', 'L', 'H'] },
        { name: '素质要求', levels: ['L', 'L', 'H', 'H'] },
        { name: '就业导向', levels: ['H', 'H', 'H', 'H'] },
      ],
    },
    pathway: [
      { year: '第一学年', focus: '通识与数理化基础', courses: ['普通生物学A', '微生物学B', '高等数学B', '大学化学', '人工智能A'] },
      { year: '第二学年', focus: '专业核心与工程基础', courses: ['生物化学B', '细胞生物学B', '化工原理', '发酵工程', '生物分离工程'] },
      { year: '第三学年', focus: '方向模块与工艺放大', courses: ['基因工程', '代谢工程', '生物反应器设计与优化', '生物过程模拟与放大', '生物制品质量控制'] },
      { year: '第四学年', focus: '综合创新与毕业设计', courses: ['精准智能递药与靶向治疗', '生物材料及应用', '毕业论文（设计）'] },
    ],
    directions: [
      { name: '上游核心技术', short: '上游', count: 9, tone: 'up', sample: ['基因工程', '智能基因编辑与合成生物学', '代谢工程', '蛋白质智能设计', '底盘细胞设计'] },
      { name: '中游规模生产', short: '中游', count: 7, tone: 'mid', sample: ['生物制造概念与中试验证', '生物反应器设计与优化', '过程控制与自动化', '发酵工程绿色制造技术'] },
      { name: '下游应用技术', short: '下游', count: 9, tone: 'down', sample: ['生物分离工程', '生物药物设计与开发', '生物制品质量控制', '生命伦理与安全'] },
      { name: '跨专业方向', short: '跨专业', count: 5, tone: 'cross', sample: ['统计软件与应用', '生物信息', '生物制造与智能控制', 'Python程序设计'] },
    ],
    rules: [
      '思政选择性必修课须修读 2 学分，可任选 1 门。',
      '通识选修须修读“美学体验与艺术鉴赏”模块不少于 2 学分。',
      '“人类文明与现代社会”“哲学智慧与批判性思维”两模块各修读 2 学分，不得选修本学院开设的通识选修课。',
    ],
    chapters: [
      { id: 'college', page: 1, label: '学院简介', match: '一、学院简介' },
      { id: 'intro', page: 2, label: '专业介绍', match: '二、专业介绍' },
      { id: 'goals', page: 2, label: '培养目标', match: '三、培养目标' },
      { id: 'requirements', page: 3, label: '毕业要求', match: '四、毕业要求' },
      { id: 'curriculum', page: 6, label: '课程体系', match: '五、课程体系' },
      { id: 'rules', page: 8, label: '其他要求', match: '六、其他要求' },
      { id: 'schedule', page: 10, label: '教学计划表', match: '课程编号课程名称总学分' },
    ],
  }

  // 素养中心整体总结与八柱课程/指标点映射（依据《生物制造专业人才培养方案》整理）
  const literacyMeta = {
    eyebrow: 'LITERACY CENTER · 立德树人 · 四梁八柱',
    title: '专业素养中心',
    lead: '以“立德树人”为总纲、“以社会主义核心价值观为引领”为根基，围绕价值引领、科学底线、工程责任与绿色开放四大育人主梁，将内蒙古大学生物制造专业 8 项素质目标逐级拆解为可观察、可教学、可核验的树状素质点体系，贯穿 165 学分课程体系与 49.5 学分实践环节。',
    beams: [
      {
        id: 'beam-value',
        code: '梁一',
        name: '价值引领 · 铸魂立心',
        short: '价值引领',
        color: '#983139',
        pillars: ['R1', 'R8'],
        summary: '以“铸牢中华民族共同体意识”与兴蒙固边使命为引领，融合人文美育底蕴、劳动精神与 AI 时代终身学习内驱力，奠定扎根北疆、科技报国的精神底色。',
        clause: '铸牢中华民族共同体意识，厚植扎根北疆、科技报国的精神底色与 AI 时代终身学习内驱力',
        carriers: ['思政选择性必修课', '美学体验与艺术鉴赏', '人类文明与现代社会', '劳动教育与认知实习'],
      },
      {
        id: 'beam-science',
        code: '梁二',
        name: '科学底线 · 守正求真',
        short: '科学底线',
        color: '#b45309',
        pillars: ['R2', 'R3'],
        summary: '严守实验原始数据可追溯、生物安全法与基因编辑伦理红线，融通数理化、多组学信息分析与批判性科研思维，做到科研伦理稳固、创新思维活跃。',
        clause: '严守实验原始数据可追溯、生物安全法与基因编辑伦理红线，锤炼多组学交叉与批判性科研思维',
        carriers: ['生命伦理与安全', '生物化学 B', '微生物学 B', '创新研究'],
      },
      {
        id: 'beam-engineering',
        code: '梁三',
        name: '工程责任 · 精工致用',
        short: '工程责任',
        color: '#1d4ed8',
        pillars: ['R4', 'R5'],
        summary: '贯通“上游生物元件创制—中游发酵放大—下游分离纯化”全工艺链工程胜任力，嵌入 GMP 标准化执行、全流程偏差处置（CAPA）与知识产权保护防线。',
        clause: '沿“上游生物元件创制—中游发酵放大—下游分离纯化”全工艺链筑牢工程胜任力、GMP 标准化执行与偏差处置防线',
        carriers: ['基因工程', '生物反应器设计与优化', '生物分离工程', '生物制品质量控制'],
      },
      {
        id: 'beam-future',
        code: '梁四',
        name: '绿色开放 · 未来引领',
        short: '绿色开放',
        color: '#0f766e',
        pillars: ['R6', 'R7'],
        summary: '践行“零废弃发酵”与节水绿色闭环理念，立足内蒙古草原生态安全与国家“双碳”战略，同步锤炼多学科工程协同与国际双语学术对话能力。',
        clause: '同频内蒙古草原生态安全与国家“双碳”战略，提升多学科工程协同与国际双语学术对话能力',
        carriers: ['发酵工程绿色制造技术', '分子生物学（双语）', '生物制造与智能控制', 'iGEM 与产教实训基地'],
      },
    ],
    pillars: {
      R1: {
        beamId: 'beam-value',
        beamShort: '价值引领',
        color: '#983139',
        indicators: ['3.1 思想道德素质', '3.2 社会责任感'],
        courses: ['思政选择性必修课', '新生研讨课 A', '社会实践与认知实习'],
        focus: '将民族地区高质量发展、科技兴蒙与“双碳”乡村振兴转化为专业学习的内生价值坐标。',
      },
      R2: {
        beamId: 'beam-science',
        beamShort: '科学底线',
        color: '#b45309',
        indicators: ['3.1 科研诚信', '1.4 生物安全法'],
        courses: ['生命伦理与安全', '微生物学 B', '基因工程实验 B'],
        focus: '以原始数据可追溯、工程菌株合规管控与基因编辑伦理审视筑牢实验室与科研红线。',
      },
      R3: {
        beamId: 'beam-science',
        beamShort: '科学底线',
        color: '#b45309',
        indicators: ['2.1 科研实训创新', '2.2 批判性思维'],
        courses: ['生物化学 B', '统计软件与应用', '创新研究'],
        focus: '培养文献批判精读、数理信息交叉建模与实验失败迭代复盘的科学探究方法论。',
      },
      R4: {
        beamId: 'beam-engineering',
        beamShort: '工程责任',
        color: '#1d4ed8',
        indicators: ['1.2 专业核心素质', '4.1 企业工程胜任力'],
        courses: ['智能基因编辑与合成生物学', '生物反应器设计与优化', '生物分离工程'],
        focus: '沿着“上游元件—中游发酵—下游分离”完整工艺链建立一线研发与工艺放大胜任力。',
      },
      R5: {
        beamId: 'beam-engineering',
        beamShort: '工程责任',
        color: '#1d4ed8',
        indicators: ['1.4 法规与行业准则', '4.1 QA/QC 合规'],
        courses: ['生物制品质量控制', '生物药物设计与开发', '发酵工程'],
        focus: '强化 GMP 标准化操作纪律、全流程质量追溯与校企合作中的知识产权保护意识。',
      },
      R6: {
        beamId: 'beam-future',
        beamShort: '绿色开放',
        color: '#0f766e',
        indicators: ['4.3 零废弃闭环', '3.2 绿色制造理念'],
        courses: ['发酵工程绿色制造技术', '生物制造概念与中试验证', '生物过程模拟与放大'],
        focus: '面向北疆水资源与生态约束，推动零废弃发酵、碳足迹核算与节水闭环工艺设计。',
      },
      R7: {
        beamId: 'beam-future',
        beamShort: '绿色开放',
        color: '#0f766e',
        indicators: ['2.3 国际视野合作', '4.2 工程项目管理'],
        courses: ['分子生物学（双语）', '代谢工程', '毕业论文（设计）'],
        focus: '打通生物、化工、自动化多学科接口协同，提升双语顶刊研读与国际标准对标能力。',
      },
      R8: {
        beamId: 'beam-value',
        beamShort: '价值引领',
        color: '#983139',
        indicators: ['1.1 人文社科基础', '2.2 终身学习潜力'],
        courses: ['美学体验与艺术鉴赏', '人工智能 A', '生物制造与智能控制'],
        focus: '在 AI 驱动的生物制造范式跃迁中保持持续学习力、审美表达力与健康劳动习惯。',
      },
    },
    takeaways: [
      {
        step: '01 · 体系耦合',
        title: '价值引领、科学底线与工艺链深度耦合',
        desc: '素质培养并非脱离专业教学的抽象口号，而是沿“上游生物元件创制—中游发酵放大—下游分离质控”全链条自然嵌入，将思政引领、生物安全伦理与 GMP 质量责任落实到每一次实验记录与工艺参数决策中。',
      },
      {
        step: '02 · 区域特色',
        title: '北疆兴蒙使命与国家“双碳”战略同频',
        desc: '依托国家“双一流”生物学学科与内蒙古绿色乳业、草原畜牧及生物医药产业基础，把“铸牢中华民族共同体意识”“零废弃发酵”“节水型循环冷却”等区域真需求转化为可观测的素养表现指标。',
      },
      {
        step: '03 · 闭环评价',
        title: '脑图树状拆解支撑课程思政与达成度核验',
        desc: '从 8 项宏观素质目标逐级向下分解至 61 项具体素质点（最深至第 3 级“异常数据如实复核”），并与 11 项毕业要求指标点及核心课程建立映射，支持教研团队开展课程思政对标、学情诊断与持续改进。',
      },
    ],
  }

  // 专业适配核心岗位画像（与学习任务库及人才培养方案毕业要求 4.1–4.3 对齐，面向学生呈现专业可适配岗位方向）
  const learningTaskRoles = [
    {
      id: 'job-rd',
      name: '合成生物与菌种研发工程师',
      stage: '上游 · 菌种与生物元件创制',
      accent: '#818cf8',
      gradReq: '对应毕业要求 4.1 · 研发转化方向',
      industryFit: '生物医药研发 · 乳业益生菌开发 · 合成生物企业',
      summary: '面向生物医药、绿色乳业与生物基材料企业研发团队，承担工业功能菌株基因元件改造、高产底盘细胞代谢重编程及特色益生菌筛选保藏任务。',
    },
    {
      id: 'job-proc',
      name: '发酵工艺与中试放大工程师',
      stage: '中游 · 规模发酵与中试放大',
      accent: '#34d399',
      gradReq: '对应毕业要求 4.2 · 工艺放大方向',
      industryFit: '发酵工艺放大 · 中试产线运行 · 生物过程工程',
      summary: '面向乳品与生物制药中试车间及规模发酵产线，负责生物反应器选型核算、5 L 至中试规模溶氧传质放大、种子扩大培养及染菌异常在线诊断处置。',
    },
    {
      id: 'job-qc',
      name: '生物制药分离与质控工程师',
      stage: '下游 · 分离纯化与 GMP 质控',
      accent: '#f59e0b',
      gradReq: '对应毕业要求 1.4 / 4.1 · 纯化与合规方向',
      industryFit: '生物药下游纯化 · 动物疫苗 QA/QC · GMP 质量管理',
      summary: '面向生物制药、动物疫苗及天然产物精制企业，承担发酵液膜超滤浓缩与多步层析纯化路线设计、GMP 放行检验与偏差根因 CAPA 闭环处置。',
    },
    {
      id: 'job-auto',
      name: '绿色智能生物过程工程师',
      stage: '闭环 · 智能控制与零废弃制造',
      accent: '#22d3ee',
      gradReq: '对应毕业要求 4.3 · 智能绿色方向',
      industryFit: '数智发酵产线 · 过程数据分析 · 绿色低碳工厂',
      summary: '面向数智化生物工厂与绿色制造升级场景，综合运用 Python 软测量建模、在线智能调控与“零废弃发酵”水碳物料衡算，提升产线能效与环保闭环水平。',
    },
  ]

  // 资源中心 · 学习任务库（依据 AI 课程“岗位典型工作任务 → 教学化转化 → 课程学习型工作任务”范式编制）
  // 关联内蒙古大学《生物制造专业人才培养方案》核心/方向课程、四大核心岗位群与核心知识点体系
  const learningWorkTasks = [
    {
      id: 'lt-vector-cloning',
      code: 'LT-01',
      title: '重组表达载体构建与工程菌株转化验证',
      mappingMode: '分段式',
      mappingNote: '由上游典型工作任务拆分出的基础工程载体构建段，衔接高阶代谢重编程任务',
      accent: '#818cf8',
      course: {
        code: '2315260800',
        name: '基因工程',
        group: '上游核心技术课程群',
        direction: 'upstream',
        semester: '第 3 学年春',
        hours: '8 学时',
        teacher: '莫日根 / 邢万金 团队',
        relatedCourses: ['基因工程实验 B', '分子生物学'],
      },
      role: {
        id: 'job-rd',
        name: '合成生物与菌种研发工程师',
        chain: '生物医药与动物疫苗制造链',
        segment: '上游：菌种与生物元件创制',
      },
      sourceTask: {
        code: 'WT-UP-01',
        title: '工业功能菌株基因元件改造与表达体系构建',
        workContext: '针对生物医药或功能蛋白生产需求，完成目标基因克隆、表达载体组装、宿主转化与表达水平验证。',
      },
      drivingQuestion: '如何在限定质粒骨架与抗性筛选条件下完成目标基因重组表达载体构建，并用酶切电泳、菌落 PCR、测序与 SDS-PAGE 证据证明工程菌株可准确表达？',
      courseGoal: '综合运用《基因工程》工具酶切连接与同源重组原理，规范完成质粒构建与工程菌转化验证，用可追溯的电泳与测序原始记录说明方案可靠性。',
      learners: '生物制造专业三年级本科生（已完成分子生物学与微生物学基础训练）',
      prerequisites: '掌握 PCR 扩增原理、琼脂糖凝胶电泳读图与无菌操作规程；实施前完成生物安全准入核查。',
      sixElements: {
        object: '目标蛋白编码基因片段、pET 系列原核表达质粒与大肠杆菌 BL21(DE3) 感受态细胞',
        content: '引物与酶切位点设计、重组质粒组装、热激转化筛选、阳性克隆鉴定及 IPTG 诱导表达验证',
        tools: 'SnapGene 载体设计软件、梯度 PCR 仪、超净工作台、凝胶成像系统、蛋白电泳仪与过程记录表',
        organization: '3 人一组，轮换方案设计、精细加样操作与实验原始记录复核角色，关键转化与诱导节点由教师抽查签认',
        environment: '国家生命科学本科实验教学示范中心分子生物学实验室；先完成载体序列计算机拼接仿真，复核无误后进入湿实验',
        product: '重组质粒图谱、引物与反应体系清单、电泳与测序原始图谱、诱导表达验证报告与菌种灭活登记单',
      },
      knowledgePoints: [
        { name: '载体与表达元件设计', course: '基因工程' },
        { name: '同源重组与分子克隆', course: '基因工程' },
        { name: '外源蛋白高效表达', course: '基因工程' },
        { name: '酶催化动力学', course: '生物化学 B' },
      ],
      abilities: [
        { code: 'AB-UP-01K', category: '知识', title: '解析质粒复制子、启动子、抗性标记与酶切位点匹配规则' },
        { code: 'AB-UP-01S', category: '技能', title: '独立完成重组载体组装、工程菌转化及阳性克隆多维验证' },
        { code: 'AB-UP-01Q', category: '素养', title: '严格遵守重组菌株生物安全登记与灭活规范，如实留存原始电泳图谱' },
      ],
      stages: [
        { phase: '明确任务与获取信息', activity: '解析目标基因序列与载体图谱，核查多克隆位点与阅读框', evidence: '序列分析与风险核查表', abilityCategory: '知识', knowledgePoints: ['载体与表达元件设计'] },
        { phase: '制定工作计划', activity: '编制引物设计、PCR 扩增与重组连接试剂配比及分工计划', evidence: '引物清单与实验排程表', abilityCategory: '技能', knowledgePoints: ['同源重组与分子克隆'] },
        { phase: '方案决策', activity: '对比双酶切连接与无缝同源重组方案的周期、背景假阳性与成本', evidence: '克隆方案比选记录', abilityCategory: '知识', knowledgePoints: ['同源重组与分子克隆'] },
        { phase: '实施与过程记录', activity: '完成扩增、重组组装、热激转化、涂板筛选与诱导表达操作', evidence: '湿实验原始台账与凝胶原图', abilityCategory: '技能', knowledgePoints: ['外源蛋白高效表达'] },
        { phase: '检查与质量控制', activity: '开展菌落 PCR、测序比对与 SDS-PAGE 目的条带核验，排查空载偏差', evidence: '测序比对单与质检结论表', abilityCategory: '技能', knowledgePoints: ['外源蛋白高效表达', '酶催化动力学'] },
        { phase: '评价反馈与迁移', activity: '完成菌株灭活归档与成果汇报，提出更换分泌型启动子的迁移改造方案', evidence: '交接归档包与迁移说明', abilityCategory: '素养', knowledgePoints: ['载体与表达元件设计'] },
      ],
      scaffold: '提供载体设计检查表、标准 PCR 与连接操作规程（SOP）及阴性/阳性对照示范；先完成虚拟载体拼接再进入湿实验。',
      criteria: '阅读框与测序序列 100% 匹配无移码；设置无模板与空载体对照；SDS-PAGE 呈现清晰目标条带；实验原始记录完整可追溯且完成高压灭菌签认。',
      transfer: '将目标蛋白更换为易形成包涵体的重组酶，调整表达宿主、融合标签或低温诱导策略并说明方案依据。',
      basis: '依据内蒙古大学《生物制造专业人才培养方案》课程体系与生物制造岗位画像测算编制，保留课岗映射与教学化结构，供课程团队复核调整。',
    },
    {
      id: 'lt-synbio-metabolic',
      code: 'LT-02',
      title: '高产天然产物底盘细胞代谢通路重编程与 CRISPR 优化',
      mappingMode: '循环进阶式',
      mappingNote: '与 LT-01 同源于 WT-UP-01，由单基因载体构建进阶至多基因代谢通量重编程与底盘系统改造',
      accent: '#a78bfa',
      course: {
        code: '2515270020',
        name: '智能基因编辑与合成生物学',
        group: '上游核心技术课程群',
        direction: 'upstream',
        semester: '第 3 学年秋',
        hours: '12 学时',
        teacher: '生命科学学院合成生物学团队 / 王迎春',
        relatedCourses: ['代谢工程', '底盘细胞设计'],
      },
      role: {
        id: 'job-rd',
        name: '合成生物与菌种研发工程师',
        chain: '生物基材料与绿色化工链',
        segment: '上游：菌种与生物元件创制',
      },
      sourceTask: {
        code: 'WT-UP-01',
        title: '工业功能菌株基因元件改造与表达体系构建',
        workContext: '面向中蒙药特色天然产物与高值生物基化学品异源合成，诊断代谢限速瓶颈并迭代构建高产细胞工厂。',
      },
      drivingQuestion: '面对底盘细胞前体供给不足与副产物分流瓶颈，如何结合代谢通量平衡分析与 CRISPR 精准编辑重构合成通路，并用发酵滴度与遗传稳定性数据验证改造增益？',
      courseGoal: '融合《智能基因编辑与合成生物学》与《代谢工程》方法，提出多靶点底盘重编程策略，量化评估途径限速、辅因子平衡与改造伦理边界。',
      learners: '生物制造专业三年级高阶模块学生（已修读生物化学、遗传学与基因工程基础）',
      prerequisites: '熟悉中心碳代谢网络、CRISPR-Cas9 靶点设计原则及基础代谢通量计算工具。',
      sixElements: {
        object: '酿酒酵母/大肠杆菌工业底盘细胞模型与特色天然产物异源合成代谢通路',
        content: '限速节点与竞争分支识别、sgRNA 脱靶风险评估、动态基因线路设计、多轮构建-测试-学习（DBTL）迭代优化',
        tools: 'COBRApy 代谢通量建模脚本、CRISPR 靶点评分工具、多组学通路数据库、摇瓶表型测试平台与 HPLC 滴度数据表',
        organization: '4 人跨分工科研小组（通量建模、元件编辑、发酵表型、伦理合规），以阶段答辩方式开展方案评审',
        environment: '学院合成生物学创新实验室与教育部重点实验室开放课题环境，遵循“干实验建模预测 → 湿实验验证”闭环',
        product: '代谢通量优化报告、CRISPR 编辑与基因线路方案、DBTL 迭代数据台账与生物安全伦理评估书',
      },
      knowledgePoints: [
        { name: 'CRISPR-Cas 编辑系统', course: '智能基因编辑与合成生物学' },
        { name: '人工基因线路设计', course: '智能基因编辑与合成生物学' },
        { name: '代谢通量平衡分析', course: '代谢工程' },
        { name: '限速酶改造与途径优化', course: '代谢工程' },
      ],
      abilities: [
        { code: 'AB-UP-02K', category: '知识', title: '运用代谢网络与基因线路理论诊断前体分流与辅因子失衡瓶颈' },
        { code: 'AB-UP-02S', category: '技能', title: '制定 CRISPR 多靶点编辑与启动子强弱微调方案并完成定量对比验证' },
        { code: 'AB-UP-02Q', category: '素养', title: '在基因编辑实践中审慎界定生物安全与生命伦理边界，客观披露负结果' },
      ],
      stages: [
        { phase: '明确任务与获取信息', activity: '检索目标天然产物异源通路文献，梳理前体消耗与限速酶步骤', evidence: '通路瓶颈诊断报告', abilityCategory: '知识', knowledgePoints: ['代谢通量平衡分析'] },
        { phase: '制定工作计划', activity: '规划敲除竞争支路、强化前体池与诱导型基因线路的 DBTL 迭代路线', evidence: 'DBTL 迭代研发计划', abilityCategory: '技能', knowledgePoints: ['人工基因线路设计'] },
        { phase: '方案决策', activity: '基于 FBA 预测与 sgRNA 脱靶评分筛选 2 套候选编辑策略并论证取舍', evidence: '靶点决策与伦理审查单', abilityCategory: '知识', knowledgePoints: ['CRISPR-Cas 编辑系统', '限速酶改造与途径优化'] },
        { phase: '实施与过程记录', activity: '完成底盘编辑验证、梯度碳源摇瓶培养与滴度/生物量动态采样', evidence: '菌株表型与滴度过程台账', abilityCategory: '技能', knowledgePoints: ['CRISPR-Cas 编辑系统', '限速酶改造与途径优化'] },
        { phase: '检查与质量控制', activity: '复核传代 5 代遗传稳定性、滴度重复性与副产物占比，排除假阳性增益', evidence: '稳定性复测与统计检验表', abilityCategory: '技能', knowledgePoints: ['代谢通量平衡分析'] },
        { phase: '评价反馈与迁移', activity: '组织方案答辩并提出面向下一轮高通量筛选的自动化迭代建议', evidence: '研发结题汇报与迁移建议书', abilityCategory: '素养', knowledgePoints: ['人工基因线路设计'] },
      ],
      scaffold: '提供开放性能指标与代谢数据库资源边界，由学生自主提出改造假设与验证指标，教师在通路决策与伦理评审节点引导质询。',
      criteria: '方案完整解释理论最大得率与实际差距；至少完成两套编辑策略的统计对比（含 3 组生物学重复）；明确说明脱靶排查与生物安全合规措施。',
      transfer: '当目标产物对宿主产生反馈毒性时，提出外排泵共表达或两阶段生长-合成解耦线路的迁移设计。',
      basis: '依据内蒙古大学《生物制造专业人才培养方案》与合成生物学方向课程大纲编制，供课程教学团队结合课题条件核验实施。',
    },
    {
      id: 'lt-probiotic-screening',
      code: 'LT-03',
      title: '乳业益生菌耐酸耐胆盐筛选与菌种保藏工艺建立',
      mappingMode: '分段式',
      mappingNote: '立足呼和浩特绿色乳业产业场景，将菌种筛选驯化典型任务转化为微生物学核心实训任务',
      accent: '#38bdf8',
      course: {
        code: '2315250270',
        name: '微生物学 B',
        group: '生命科学基础与核心课程群',
        direction: 'core',
        semester: '第 1 学年春',
        hours: '6 学时',
        teacher: '胡薇 / 微生物工程系团队',
        relatedCourses: ['微生物学实验 B', '发酵工程'],
      },
      role: {
        id: 'job-rd',
        name: '合成生物与菌种研发工程师',
        chain: '绿色乳业与食品生物制造链',
        segment: '上游：菌种与生物元件创制',
      },
      sourceTask: {
        code: 'WT-UP-02',
        title: '特色工业微生物菌种筛选、驯化与保藏评价',
        workContext: '围绕内蒙古特色发酵乳制品与益生菌国产化需求，完成优势乳酸菌分离纯化、胃肠耐受筛选与稳定保藏。',
      },
      drivingQuestion: '如何从传统发酵乳源样本中筛选出兼顾耐酸（pH 2.5）、耐胆盐（0.3%）与高活菌数复苏率的益生菌株，并建立可复现的斜面/甘油管保藏档案？',
      courseGoal: '扎实掌握《微生物学 B》无菌分离纯化、生理生化鉴定与保藏技术，建立面向区域乳品产业的菌种评价与规范建档意识。',
      learners: '生物制造专业一年级下学期至二年级学生',
      prerequisites: '已掌握显微镜油镜使用、革兰氏染色、高压蒸汽灭菌锅安全操作及稀释涂布平板法。',
      sixElements: {
        object: '草原传统发酵乳样本、MRS 选择性培养基与候选乳酸菌分离纯化菌株',
        content: '梯度稀释分离、菌落形态与革兰氏染色初筛、模拟胃液酸度与胆盐耐受测试、活菌计数及低温甘油保藏建档',
        tools: '生物安全柜、恒温培养箱、pH 计、酶标仪、MRS 培养基配方工具与菌种保藏标签模板',
        organization: '3 人小组协作，分别负责梯度配液与无菌操作、生长曲线监测、计数核验与档案录入',
        environment: '国家生命科学本科实验教学示范中心微生物实验室，严格执行无菌操作与空白对照规范',
        product: '候选菌株分离纯化记录、耐酸耐胆盐存活率对比表、菌种保藏编码卡与复苏验证单',
      },
      knowledgePoints: [
        { name: '工业微生物类群', course: '微生物学 B' },
        { name: '微生物营养与代谢', course: '微生物学 B' },
        { name: '菌种保藏与诱变育种', course: '微生物学 B' },
        { name: '培养基配方与缓冲体系', course: '微生物学 B' },
      ],
      abilities: [
        { code: 'AB-UP-03K', category: '知识', title: '阐明乳酸菌营养代谢特征及酸/胆盐胁迫下的生理响应机制' },
        { code: 'AB-UP-03S', category: '技能', title: '规范完成梯度稀释分离、活菌平板计数及菌种低温保藏复苏检验' },
        { code: 'AB-UP-03Q', category: '素养', title: '养成严守无菌对照纪律与规范菌种编号溯源的科研习惯' },
      ],
      stages: [
        { phase: '明确任务与获取信息', activity: '明确乳业益生菌活菌数与耐酸耐胆盐筛选阈值，查阅 MRS 配方与灭菌要求', evidence: '筛选标准与灭菌核查清单', abilityCategory: '知识', knowledgePoints: ['工业微生物类群', '培养基配方与缓冲体系'] },
        { phase: '制定工作计划', activity: '设计 10⁻¹–10⁻⁷ 梯度稀释方案、空白对照设置及 3 组平行样分工', evidence: '稀释涂布与分组计划表', abilityCategory: '技能', knowledgePoints: ['微生物营养与代谢'] },
        { phase: '方案决策', activity: '比较厌氧罐与微需氧培养条件及 15%/20% 甘油保护剂保藏差异', evidence: '培养与保藏条件选择表', abilityCategory: '知识', knowledgePoints: ['菌种保藏与诱变育种'] },
        { phase: '实施与过程记录', activity: '执行分离纯化、革兰氏染色镜检、酸/胆盐胁迫培养与梯度活菌计数', evidence: '镜检图谱与活菌计数原始表', abilityCategory: '技能', knowledgePoints: ['工业微生物类群', '微生物营养与代谢'] },
        { phase: '检查与质量控制', activity: '复核空白对照是否长菌、平板菌落数是否处于 30–300 CFU 有效区间及冻存复苏率', evidence: '质控复核与存活率计算表', abilityCategory: '技能', knowledgePoints: ['菌种保藏与诱变育种'] },
        { phase: '评价反馈与迁移', activity: '提交菌种保藏身份证卡，讨论工业冻干保护剂配比优化的迁移思路', evidence: '菌种档案包与反思小结', abilityCategory: '素养', knowledgePoints: ['菌种保藏与诱变育种'] },
      ],
      scaffold: '提供标准稀释倍数换算表、MRS 培养基配制指南与示范染色照片，教师在无菌接种与灭菌环节现场指导。',
      criteria: '空白对照零染菌；有效计数平板落在 30–300 CFU 区间；清晰计算各株菌耐酸/耐胆盐存活率并建立完整编号的保藏复苏记录。',
      transfer: '将筛选目标拓展至耐高温饲料用芽孢杆菌，调整前处理热激条件与培养基组分并制定新的初筛流程。',
      basis: '依据内蒙古大学《生物制造专业人才培养方案》及区域乳业益生菌校企共建教学方向整理，供课程实践复核使用。',
    },
    {
      id: 'lt-bioreactor-scaleup',
      code: 'LT-04',
      title: '5 L 至 50 L 搅拌式发酵罐溶氧传质放大与补料调控',
      mappingMode: '对应式',
      mappingNote: '完整对应中游反应器选型与中试放大核心工作任务，贯通传质核算、仿真调优与中试验证',
      accent: '#34d399',
      course: {
        code: '2515270070',
        name: '生物反应器设计与优化',
        group: '中游规模生产技术课程群',
        direction: 'midstream',
        semester: '第 3 学年春',
        hours: '10 学时',
        teacher: '生物过程工程教学团队',
        relatedCourses: ['生物过程模拟与放大', '生物制造概念与中试验证'],
      },
      role: {
        id: 'job-proc',
        name: '发酵工艺与中试放大工程师',
        chain: '绿色乳业与食品生物制造链',
        segment: '中游：规模发酵与中试放大',
      },
      sourceTask: {
        code: 'WT-MID-01',
        title: '生物反应器选型核算与中试发酵工艺放大',
        workContext: '解决实验室摇瓶/小罐工艺向中试发酵罐放大过程中的传质受限、剪切损伤、代谢溢流与能耗攀升问题。',
      },
      drivingQuestion: '从 5 L 试验罐放大至 50 L 中试发酵罐时，如何在等单位体积功率（P/V）与等溶氧传质系数（kLa）准则间做出权衡，使溶氧稳定维持在 30% 以上且避免乙酸溢流？',
      courseGoal: '运用《生物反应器设计与优化》气液传质与搅拌放大理论，完成中试罐参数核算、补料策略设计与偏差诊断，形成可核查的工艺放大数据包。',
      learners: '生物制造专业三年级本科生（已修读化工原理、发酵工程基础）',
      prerequisites: '理解氧传递速率 OTR = kLa(C* − CL)、雷诺数与功率准数概念，能读懂发酵在线监测曲线。',
      sixElements: {
        object: '5 L 基准发酵工艺数据与 50 L 机械搅拌式生物反应器放大工况',
        content: '几何相似参数核算、kLa 与搅拌功率估算、指数补料与 DO-stat 耦合控制、放大溶氧跌落偏差排查',
        tools: '发酵传质核算表、《酵海智控》反应器仿真套件、5 L 台式发酵罐实训平台、DO/pH 在线电极记录仪',
        organization: '3 人工程小组（工艺核算、调控实施、过程质量复核），按中试交接评审制完成方案签核',
        environment: '先在数字仿真实验台完成 5 L/50 L 参数对照演练，再于校内生物过程工程实训室完成台式罐实测验证',
        product: '反应器放大参数核算书、搅拌通气与补料控制曲线、能耗剪切权衡分析表与中试工艺交接包',
      },
      knowledgePoints: [
        { name: '溶氧与传质系数计算', course: '生物反应器设计与优化' },
        { name: '搅拌剪切与流体仿真', course: '生物反应器设计与优化' },
        { name: '反应器放大准则', course: '生物反应器设计与优化' },
        { name: '高密度发酵调控', course: '发酵工程' },
      ],
      abilities: [
        { code: 'AB-MID-01K', category: '知识', title: '辨析等 P/V、等 kLa 与等叶尖线速度三种放大准则的适用边界' },
        { code: 'AB-MID-01S', category: '技能', title: '完成生物反应器传质通气核算、补料参数整定与中试偏差校正' },
        { code: 'AB-MID-01Q', category: '素养', title: '统筹产能收率、搅拌能耗与设备安全边界，建立严谨工程经济观念' },
      ],
      stages: [
        { phase: '明确任务与获取信息', activity: '梳理 5 L 基准批次的菌体生长速率、耗氧峰值与产物抑制阈值', evidence: '基准批次关键参数表', abilityCategory: '知识', knowledgePoints: ['溶氧与传质系数计算'] },
        { phase: '制定工作计划', activity: '建立几何放大尺寸清单、kLa 测定步骤与多工况对比验证矩阵', evidence: '放大核算与试验计划书', abilityCategory: '技能', knowledgePoints: ['反应器放大准则'] },
        { phase: '方案决策', activity: '对比等 P/V 与等叶尖线速度下的剪切力、能耗与溶氧裕度，确定推荐方案', evidence: '放大准则决策矩阵', abilityCategory: '知识', knowledgePoints: ['搅拌剪切与流体仿真', '反应器放大准则'] },
        { phase: '实施与过程记录', activity: '执行仿真放大调控与台式罐实测，采集转速、通气比、DO、OD600 与补料日志', evidence: '在线过程曲线与操作日志', abilityCategory: '技能', knowledgePoints: ['高密度发酵调控'] },
        { phase: '检查与质量控制', activity: '核算实际 kLa、比生长速率及乙酸副产物水平，复测溶氧跌落应对策略', evidence: '放大偏差核验与整改表', abilityCategory: '技能', knowledgePoints: ['溶氧与传质系数计算', '高密度发酵调控'] },
        { phase: '评价反馈与迁移', activity: '汇报 50 L 放大工艺包，提出向 500 L 生产罐切换气升式或富氧通气的迁移方案', evidence: '中试工艺交接包与迁移方案', abilityCategory: '素养', knowledgePoints: ['反应器放大准则'] },
      ],
      scaffold: '提供反应器几何比例参考表与传质公式模板，逐步撤去操作提示，要求小组独立论证参数取舍依据。',
      criteria: '放大参数计算过程完整且量纲一致；仿真与实测均维持 DO ≥ 30%（无持续溶氧限制）；给出剪切力、功率消耗与产率三维度定量权衡结论。',
      transfer: '当发酵对象由大肠杆菌切换为剪切敏感型丝状真菌或动物细胞时，重新选择搅拌桨型、分布器与放大准则。',
      basis: '依据内蒙古大学《生物制造专业人才培养方案》中游模块课程目标与发酵工艺工程师岗位画像编制，供教学实施复核。',
    },
    {
      id: 'lt-fermentation-diagnostics',
      code: 'LT-05',
      title: '高密度种子扩大培养与染菌异常在线诊断处置',
      mappingMode: '分段式',
      mappingNote: '聚焦发酵生产运行期最具风险的种子接力与染菌诊断段，强化在线信号识别与应急处置',
      accent: '#2dd4bf',
      course: {
        code: '2515270100',
        name: '发酵工程与绿色制造技术',
        group: '中游规模生产技术课程群',
        direction: 'midstream',
        semester: '第 2-3 学年',
        hours: '8 学时',
        teacher: '胡薇 / 企业联合导师团队',
        relatedCourses: ['过程控制与自动化', '微生物学 B'],
      },
      role: {
        id: 'job-proc',
        name: '发酵工艺与中试放大工程师',
        chain: '生物医药与动物疫苗制造链',
        segment: '中游：规模发酵与中试放大',
      },
      sourceTask: {
        code: 'WT-MID-02',
        title: '规模化发酵批次运行监控与工艺异常排除',
        workContext: '在工业连续发酵批次中监控种龄活力、灭菌完整性与在线传感趋势，第一时间识别染菌或噬菌体污染并止损溯源。',
      },
      drivingQuestion: '发酵中后期在线溶氧突然异常回升、pH 持续漂移且尾气 CO₂ 骤降时，如何依据传感轨迹与镜检证据快速区分染菌、补料堵塞与代谢停滞，并形成根因排查闭环？',
      courseGoal: '结合《发酵工程与绿色制造技术》种子扩大培养与灭菌控制知识，训练发酵批次异常多信号联动诊断与规范应急处置能力。',
      learners: '生物制造专业二至三年级本科生',
      prerequisites: '掌握高压灭菌 Fo 值概念、种子罐逐级放大原则及常见发酵杂菌镜检识别特征。',
      sixElements: {
        object: '三级种子扩大培养工艺链与含异常工况日志的发酵运行批次数据',
        content: '种龄移种窗口确定、实罐灭菌与空气过滤完整性核查、在线曲线异常研判、无菌取样镜检确认与应急处置复盘',
        tools: '发酵在线监控趋势图、Fo 值灭菌核算单、显微镜镜检图库、异常诊断故障树（FTA）模板与应急处置 SOP',
        organization: '3 人轮值班组模式（主操监控、取样镜检、记录与根因分析），按工单流程模拟产线交接班',
        environment: '校内发酵工程实训室与校企联合案例研讨室，依托真实工艺异常特征库开展诊断演练',
        product: '种子移种质控表、实消完整性核查单、异常工况故障树分析报告与批次预防改进清单',
      },
      knowledgePoints: [
        { name: '种子扩大培养工艺', course: '发酵工程与绿色制造技术' },
        { name: '灭菌与染菌防控', course: '发酵工程与绿色制造技术' },
        { name: 'pH/DO/温度在线闭环控制', course: '过程控制与自动化' },
        { name: '补料分批动态策略', course: '过程控制与自动化' },
      ],
      abilities: [
        { code: 'AB-MID-02K', category: '知识', title: '解读 DO、pH、尾气 CO₂ 与补料泵速曲线耦合变化所对应的生理与故障含义' },
        { code: 'AB-MID-02S', category: '技能', title: '按标准流程执行灭菌核查、无菌取样鉴别与发酵染菌应急处置' },
        { code: 'AB-MID-02Q', category: '素养', title: '面对批次异常不隐瞒、不侥幸，严格依据证据执行止损与根因闭环排查' },
      ],
      stages: [
        { phase: '明确任务与获取信息', activity: '核查三级种子移种标准（OD、镜检、pH）与本批次发酵历史运行基线', evidence: '种子移种与基线核查表', abilityCategory: '知识', knowledgePoints: ['种子扩大培养工艺'] },
        { phase: '制定工作计划', activity: '编制灭菌关键控制点清单、无菌取样频次与异常响应分级预案', evidence: '灭菌与巡检计划单', abilityCategory: '技能', knowledgePoints: ['灭菌与染菌防控'] },
        { phase: '方案决策', activity: '针对异常趋势构建故障树，确定“传感复核 → 无菌取样镜检 → 平板复检”的排查优先级', evidence: '故障树诊断决策图', abilityCategory: '知识', knowledgePoints: ['pH/DO/温度在线闭环控制'] },
        { phase: '实施与过程记录', activity: '开展灭菌参数核验、无菌取样显微鉴别与补料/通气联锁应急演练', evidence: '异常处置过程台账', abilityCategory: '技能', knowledgePoints: ['灭菌与染菌防控', '补料分批动态策略'] },
        { phase: '检查与质量控制', activity: '交叉核验空气过滤器压差、阀门密封与取样口灭菌记录，定位真正污染源', evidence: '根因定位与复核报告', abilityCategory: '技能', knowledgePoints: ['灭菌与染菌防控'] },
        { phase: '评价反馈与迁移', activity: '汇报异常处置复盘并修订车间巡检 SOP，迁移至噬菌体污染防控场景', evidence: 'SOP 修订稿与复盘报告', abilityCategory: '素养', knowledgePoints: ['种子扩大培养工艺'] },
      ],
      scaffold: '提供典型发酵异常趋势对照卡片与故障树骨架，由小组自主推理排查路径并在节点由企业/校内导师点评。',
      criteria: '准确区分设备传感漂移、补料中断与杂菌污染三类工况；根因分析须指向可核查的物理/操作节点；整改措施具备可落地的防错机制。',
      transfer: '当发酵后期突发溶氧骤降且泡沫溢出时，对比消泡剂过量对传质的负面影响并设计在线预警联锁策略。',
      basis: '依据内蒙古大学《生物制造专业人才培养方案》与产教融合发酵案例方向编制，供授课教师复核调整。',
    },
    {
      id: 'lt-downstream-purification',
      code: 'LT-06',
      title: '重组蛋白发酵液膜超滤浓缩与多步层析纯化工艺设计',
      mappingMode: '对应式',
      mappingNote: '对应生物制药下游分离纯化工程师典型工作任务，平衡目标蛋白纯度、活性保持与综合收率',
      accent: '#f59e0b',
      course: {
        code: '1915260340',
        name: '生物分离工程',
        group: '下游应用与跨专业课程群',
        direction: 'downstream',
        semester: '第 2 学年春',
        hours: '8 学时',
        teacher: '马超美 / 生物过程团队',
        relatedCourses: ['天然产物分析技术', '仪器分析'],
      },
      role: {
        id: 'job-qc',
        name: '生物制药分离与质控工程师',
        chain: '生物医药与动物疫苗制造链',
        segment: '下游：分离纯化与 GMP 质控',
      },
      sourceTask: {
        code: 'WT-DN-01',
        title: '生物发酵液下游分离纯化路线制定与收率优化',
        workContext: '面对发酵液成分复杂、目标蛋白热敏易失活且下游成本占比高的痛点，设计高效、低损、可放大的分离纯化工艺链。',
      },
      drivingQuestion: '如何在目标蛋白纯度 ≥ 95%、比活保留率 ≥ 85% 的质量约束下，组合预处理、切向流超滤与离子交换/亲和层析工序，使全流程总收率最大化并控制辅料成本？',
      courseGoal: '综合应用《生物分离工程》膜分离与层析分配原理，建立多步纯化收率与纯化倍数台账，权衡质量指标与工艺经济性。',
      learners: '生物制造专业二至三年级本科生',
      prerequisites: '理解蛋白质等电点（pI）、分子量截留值（MWCO）、离子交换与反相/亲和层析分离机制。',
      sixElements: {
        object: '含重组目标蛋白与宿主杂蛋白/核酸的粗发酵上清液',
        content: '离心澄清预处理、切向流超滤浓缩换液、捕获层析与精纯层析梯度洗脱优化、全流程纯化表编制',
        tools: '切向流超滤系统、蛋白层析仪（UV280/电导在线检测）、《谱析微澜》色谱仿真套件与纯化收率核算表',
        organization: '3 人小组协作，分工负责膜浓缩与缓冲液配制、层析洗脱曲线采集、蛋白浓度与纯度核算',
        environment: '学院生物分离与仪器分析实验平台，执行低温操作与缓冲液脱气过滤规范',
        product: '多步纯化路线图、洗脱色谱图谱、逐级纯化表（总蛋白/总活/比活/纯化倍数/收率）与成本优化建议',
      },
      knowledgePoints: [
        { name: '膜过滤与超滤浓缩', course: '生物分离工程' },
        { name: '层析纯化工艺优化', course: '生物分离工程' },
        { name: '结晶干燥与收率提升', course: '生物分离工程' },
        { name: '液相/气相色谱分离', course: '仪器分析' },
      ],
      abilities: [
        { code: 'AB-DN-01K', category: '知识', title: '依据目标分子理化性质（分子量、pI、疏水性）合理选择膜孔径与层析填料' },
        { code: 'AB-DN-01S', category: '技能', title: '完成梯度洗脱参数调优、分离度 Rs 评估与多步纯化收率平衡核算' },
        { code: 'AB-DN-01Q', category: '素养', title: '树立工艺经济性与质量平衡意识，严控样品低温活性保护与数据真实性' },
      ],
      stages: [
        { phase: '明确任务与获取信息', activity: '梳理目标蛋白分子量、等电点、热稳定窗口及主要宿主杂质特征', evidence: '目标分子理化性质档案', abilityCategory: '知识', knowledgePoints: ['膜过滤与超滤浓缩'] },
        { phase: '制定工作计划', activity: '规划“澄清 → 超滤换液 → 捕获层析 → 精纯”工序顺序与缓冲液体系', evidence: '下游纯化工艺路线图', abilityCategory: '技能', knowledgePoints: ['层析纯化工艺优化'] },
        { phase: '方案决策', activity: '对比两步层析与三步层析在纯度、总收率（乘积效应）与填料成本上的权衡', evidence: '工艺路线经济性比选表', abilityCategory: '知识', knowledgePoints: ['层析纯化工艺优化', '结晶干燥与收率提升'] },
        { phase: '实施与过程记录', activity: '开展超滤膜通量监测与层析梯度洗脱收集，分段测定蛋白浓度与活性', evidence: '洗脱峰收集台账与色谱图', abilityCategory: '技能', knowledgePoints: ['膜过滤与超滤浓缩', '液相/气相色谱分离'] },
        { phase: '检查与质量控制', activity: '编制完整纯化表并验证分离度 Rs ≥ 1.5、纯度 ≥ 95%，定位收率损失最大工序', evidence: '逐级纯化表与瓶颈诊断单', abilityCategory: '技能', knowledgePoints: ['液相/气相色谱分离', '结晶干燥与收率提升'] },
        { phase: '评价反馈与迁移', activity: '汇报工艺优化结果，提出面向冻干制剂保护剂配方的下游衔接迁移方案', evidence: '下游工艺数据包与反思单', abilityCategory: '素养', knowledgePoints: ['结晶干燥与收率提升'] },
      ],
      scaffold: '提供纯化表标准核算公式与洗脱峰积分参考案例，引导小组重点分析“多步收率乘积衰减”现象。',
      criteria: '逐级纯化表数据自洽（步收率与总收率验算无误）；分离度与纯度达标；明确指出损失最显著环节并给出量化改进方向。',
      transfer: '将分离对象由胞外分泌蛋白切换为胞内包涵体蛋白，补充细胞破碎、洗涤与复性环节并重新核算总收率。',
      basis: '依据内蒙古大学《生物制造专业人才培养方案》下游方向课程与生物分离工艺岗位画像编制，供教学团队复核使用。',
    },
    {
      id: 'lt-gmp-capa',
      code: 'LT-07',
      title: '生物制品 GMP 放行检验与偏差根因 CAPA 闭环处置',
      mappingMode: '对应式',
      mappingNote: '直接衔接生物制药及动物疫苗企业 QA/QC 岗位合规职责，强化数据完整性与偏差调查闭环',
      accent: '#fb7185',
      course: {
        code: '2515270150',
        name: '生物制品质量控制',
        group: '下游应用与跨专业课程群',
        direction: 'downstream',
        semester: '第 3 学年春',
        hours: '8 学时',
        teacher: '生物医药联合导师团队',
        relatedCourses: ['生物药物设计与开发', '免疫生物技术'],
      },
      role: {
        id: 'job-qc',
        name: '生物制药分离与质控工程师',
        chain: '生物医药与动物疫苗制造链',
        segment: '下游：分离纯化与 GMP 质控',
      },
      sourceTask: {
        code: 'WT-DN-02',
        title: '生物药品与疫苗 GMP 质量检验、放行审核与偏差调查',
        workContext: '依据中国药典与药品 GMP 规范开展关键质量属性（CQA）检验、批生产记录审核与超标偏差 CAPA 闭环处置。',
      },
      drivingQuestion: '当某批次生物制品留样出现细菌内毒素临近限值且批记录存在清场签名缺失时，如何按 GMP 与 ALCOA+ 数据完整性原则完成放行风险判定与 CAPA 闭环？',
      courseGoal: '掌握《生物制品质量控制》GMP 合规要点、CQA 放行检验标准与偏差根因分析（5-Why / 鱼骨图），形成“质量源于设计、合规高于效率”的职业底线。',
      learners: '生物制造专业三年级下学期本科生',
      prerequisites: '了解中国药典生物制品通则、无菌与内毒素检测原理及基础洁净区管理规范。',
      sixElements: {
        object: '生物制品批生产与检验记录包（含纯度、内毒素、效价检验数据与清场日志）',
        content: 'CQA 放行标准逐项核对、数据完整性（ALCOA+）审计、偏差分级与根因调查、纠正与预防措施（CAPA）编制',
        tools: 'GMP 批记录审核核查表、中国药典检验标准摘录、偏差 CAPA 报告模板、5-Why 根因分析表',
        organization: '3 人 QA/QC 协同小组（QC 检验复核、QA 批记录审计、质量风险评审官），开展角色扮演式放行审查会',
        environment: '校内质量法规案例实训室，参照金宇保灵、联邦制药等区域生物医药企业 GMP 质量体系逻辑组织',
        product: '批记录审核问题清单、CQA 放行风险评估结论、偏差根因分析图与 CAPA 闭环整改单',
      },
      knowledgePoints: [
        { name: 'GMP 质量管理体系', course: '生物制品质量控制' },
        { name: '内毒素与纯度检测标准', course: '生物制品质量控制' },
        { name: '稳定性与留样放行', course: '生物制品质量控制' },
        { name: '抗原抗体与免疫效价评价', course: '免疫生物技术' },
      ],
      abilities: [
        { code: 'AB-DN-02K', category: '知识', title: '准确识别生物制品关键质量属性（CQA）、GMP 合规条款与数据完整性红线' },
        { code: 'AB-DN-02S', category: '技能', title: '独立开展批记录交叉审核、偏差风险分级及可验证的 CAPA 措施编制' },
        { code: 'AB-DN-02Q', category: '素养', title: '坚守“写你所做、做你所写、记你所做”的质量诚信底线，拒绝违规放行' },
      ],
      stages: [
        { phase: '明确任务与获取信息', activity: '研读目标生物制品质量放行标准与 GMP 批记录审核核查项', evidence: 'CQA 与放行标准对照表', abilityCategory: '知识', knowledgePoints: ['GMP 质量管理体系', '内毒素与纯度检测标准'] },
        { phase: '制定工作计划', activity: '按原料、发酵、纯化、灌装与检验五段规划批记录审计分工与核对顺序', evidence: '批记录审计工作计划', abilityCategory: '技能', knowledgePoints: ['GMP 质量管理体系'] },
        { phase: '方案决策', activity: '识别记录缺陷与检验临近限值风险，判定偏差级别（次要/主要/严重）与是否暂停放行', evidence: '偏差分级与放行暂停决策单', abilityCategory: '知识', knowledgePoints: ['稳定性与留样放行'] },
        { phase: '实施与过程记录', activity: '运用鱼骨图与 5-Why 从人机料法环测追踪内毒素升高及记录缺失的直接与系统根因', evidence: '根因调查访谈与证据链', abilityCategory: '技能', knowledgePoints: ['内毒素与纯度检测标准', '抗原抗体与免疫效价评价'] },
        { phase: '检查与质量控制', activity: '核验 CAPA 措施的可执行性、完成时限与有效性验证指标，排查复发漏洞', evidence: 'CAPA 有效性审核清单', abilityCategory: '技能', knowledgePoints: ['稳定性与留样放行'] },
        { phase: '评价反馈与迁移', activity: '模拟质量受权人放行答辩，迁移至疫苗冷链稳定性超温偏差处置场景', evidence: '质量放行评审包与迁移方案', abilityCategory: '素养', knowledgePoints: ['GMP 质量管理体系'] },
      ],
      scaffold: '提供 GMP 审计检查清单与偏差分级矩阵模板，引导小组基于客观记录而非主观猜测作出放行判定。',
      criteria: '完整检出全部预置数据完整性与合规缺陷；偏差分级有明确法规条款支撑；CAPA 同时涵盖即时纠正措施与长期防错预防措施。',
      transfer: '针对动物疫苗冷链运输途中出现 4 小时超温记录，设计稳定性复测、风险评估与产品处置方案。',
      basis: '依据内蒙古大学《生物制造专业人才培养方案》毕业要求 1.4/4.1 及 QA/QC 岗位画像编制，供质量课程教学复核。',
    },
    {
      id: 'lt-smart-zero-waste',
      code: 'LT-08',
      title: '基于 Python 软测量的发酵过程智能调控与“零废弃”物料衡算',
      mappingMode: '对应式',
      mappingNote: '面向北疆绿色低碳与智能制造交叉前沿，整合数字软测量建模与“零废弃发酵”环保闭环',
      accent: '#22d3ee',
      course: {
        code: '2515270180',
        name: '生物制造与智能控制',
        group: '下游应用与跨专业课程群',
        direction: 'downstream',
        semester: '第 3 学年秋',
        hours: '10 学时',
        teacher: '智能生物过程交叉团队',
        relatedCourses: ['发酵工程绿色制造技术', 'Python 程序设计'],
      },
      role: {
        id: 'job-auto',
        name: '绿色智能生物过程工程师',
        chain: '生物基材料与绿色化工链',
        segment: '闭环：智能控制与零废弃制造',
      },
      sourceTask: {
        code: 'WT-GR-01',
        title: '生物制造产线数字化监控优化与发酵废弃物零废弃闭环改造',
        workContext: '服务国家“双碳”战略与内蒙古节水生态约束，利用过程数据建模提升产线能效，并实现发酵菌渣与废液的资源化循环利用。',
      },
      drivingQuestion: '在缺乏昂贵在线生物量传感器的产线条件下，如何利用易测的 DO/pH/尾气/补料数据构建 Python 软测量模型预测菌体浓度与产率，并同步设计发酵废水废渣“零废弃”回用方案？',
      courseGoal: '跨学科融合《生物制造与智能控制》与《发酵工程绿色制造技术》，完成过程数据清洗、软测量预测建模与全流程水电汽/碳足迹闭环评估。',
      learners: '生物制造专业三年级跨学科创新方向学生',
      prerequisites: '具备 Python 数据分析（pandas/scikit-learn）基础，了解发酵物料衡算与工业三废处理工艺。',
      sixElements: {
        object: '多批次发酵在线时序数据集与发酵产线水/碳/氮物料及三废排放清单',
        content: '传感异常值清洗与特征工程、生物量/产物软测量回归建模、补料节能控制建议、菌体蛋白回收与中水回用零废弃设计',
        tools: 'Python Jupyter 分析环境、发酵时序数据表、物料与碳足迹衡算模板、零废弃工艺流程绘制工具',
        organization: '4 人跨专业团队（数据建模、生物工艺、环保核算、方案呈现），采用工程课题路演制验收',
        environment: '数智生物制造交叉实训室，结合内蒙古水资源约束与绿色工厂评价维度开展开放式设计',
        product: 'Python 软测量分析代码与预测评估报告、节能补料策略建议、产线“零废弃”物料平衡图与碳减排测算书',
      },
      knowledgePoints: [
        { name: 'Python 工艺数据分析', course: '生物制造与智能控制' },
        { name: '发酵过程软测量建模', course: '生物制造与智能控制' },
        { name: '零废弃发酵工艺设计', course: '发酵工程绿色制造技术' },
        { name: '碳足迹核算与双碳减排', course: '发酵工程绿色制造技术' },
      ],
      abilities: [
        { code: 'AB-GR-01K', category: '知识', title: '理解软测量特征相关性、过拟合风险及发酵废弃物资源化转化路径' },
        { code: 'AB-GR-01S', category: '技能', title: '运用 Python 建立发酵过程预测模型并编制完整水电汽与碳足迹物料衡算表' },
        { code: 'AB-GR-01Q', category: '素养', title: '主动践行北疆节水环保与“零废弃发酵”绿色制造理念，客观评估技术经济可行性' },
      ],
      stages: [
        { phase: '明确任务与获取信息', activity: '解析多批次在线传感变量与离线取样频次，梳理发酵产线废液、菌渣与冷却水去向', evidence: '数据字典与三废源清单', abilityCategory: '知识', knowledgePoints: ['Python 工艺数据分析', '零废弃发酵工艺设计'] },
        { phase: '制定工作计划', activity: '划定训练集/测试集按批次切分规则（防数据泄漏）及物料衡算边界', evidence: '建模与衡算技术路线图', abilityCategory: '技能', knowledgePoints: ['发酵过程软测量建模'] },
        { phase: '方案决策', activity: '对比多元线性回归、随机森林与机理-数据混合模型精度，比选厌氧产沼与菌渣饲料化路径', evidence: '算法与绿色路径比选报告', abilityCategory: '知识', knowledgePoints: ['发酵过程软测量建模', '碳足迹核算与双碳减排'] },
        { phase: '实施与过程记录', activity: '编写 Python 脚本完成特征构造与留一批次交叉验证，编制全流程碳氮水物料平衡表', evidence: '可执行脚本与物料衡算表', abilityCategory: '技能', knowledgePoints: ['Python 工艺数据分析', '零废弃发酵工艺设计'] },
        { phase: '检查与质量控制', activity: '核验测试批次 RMSE/R² 与误差分布，复核质量守恒误差（≤ 3%）与节水减碳测算口径', evidence: '模型验证与衡算复核单', abilityCategory: '技能', knowledgePoints: ['发酵过程软测量建模', '碳足迹核算与双碳减排'] },
        { phase: '评价反馈与迁移', activity: '路演智能绿色改造方案，提出对接内蒙古乳业/氨基酸大厂的产线推广边界说明', evidence: '路演报告与推广边界说明书', abilityCategory: '素养', knowledgePoints: ['碳足迹核算与双碳减排'] },
      ],
      scaffold: '提供开放工程边界、碳排因子参考口径与基础数据读取模板，由团队自主选型建模并论证环保与成本平衡。',
      criteria: '严禁跨批次随机切分导致的数据泄漏，须报告独立批次预测误差；物料衡算闭合误差 ≤ 3%；明确披露模型适用工况边界与绿色方案投入产出假设。',
      transfer: '当产线切换菌株或原料改为玉米秸秆水解液时，提出迁移学习模型微调与高盐废液资源化应对策略。',
      basis: '依据内蒙古大学《生物制造专业人才培养方案》毕业要求 4.3 及智能绿色生物过程岗位画像编制，供跨专业课程复核实施。',
    },
  ]

  // 资源中心 · 课程资源（按课程类型与 8 学期全周期编排，依据内蒙古大学《生物制造专业人才培养方案》整理）
  const courseResourceCategories = [
    { id: 'all', label: '全部课程类型', en: 'ALL TRACKS', desc: '全专业 8 学期课程资源总览' },
    { id: '专业基础课', label: '专业基础课', en: 'FOUNDATION', desc: '数理化与生命科学底层基础' },
    { id: '专业核心课', label: '专业核心课', en: 'CORE ENGINE', desc: '生物制造主干理论与工艺核心' },
    { id: '专业拓展课', label: '专业拓展课', en: 'FRONTIER', desc: 'AI+生物、绿色制造与医药前沿' },
    { id: '集中实践环节', label: '集中实践环节', en: 'PRACTICE LAB', desc: '中试实训、工程设计与毕业论文' },
    { id: '第二课堂', label: '第二课堂', en: 'INNOVATION', desc: '学科竞赛、专利实务与安全准入' },
  ]

  const courseResourceSemesters = [
    { id: 'y1-s1', year: '第一年', term: '第一学期', label: '第一年 第一学期', code: 'TERM 01', phase: '基础启航' },
    { id: 'y1-s2', year: '第一年', term: '第二学期', label: '第一年 第二学期', code: 'TERM 02', phase: '数理夯基' },
    { id: 'y2-s3', year: '第二年', term: '第三学期', label: '第二年 第三学期', code: 'TERM 03', phase: '核心筑底' },
    { id: 'y2-s4', year: '第二年', term: '第四学期', label: '第二年 第四学期', code: 'TERM 04', phase: '工艺贯通' },
    { id: 'y3-s5', year: '第三年', term: '第五学期', label: '第三年 第五学期', code: 'TERM 05', phase: '前沿跃升' },
    { id: 'y3-s6', year: '第三年', term: '第六学期', label: '第三年 第六学期', code: 'TERM 06', phase: '工程放大' },
    { id: 'y4-s7', year: '第四年', term: '第七学期', label: '第四年 第七学期', code: 'TERM 07', phase: '产教攻坚' },
    { id: 'y4-s8', year: '第四年', term: '第八学期', label: '第四年 第八学期', code: 'TERM 08', phase: '综合毕业' },
  ]

  const courseResources = [
    {
      id: 'cr-general-biology',
      code: '2315250290',
      name: '普通生物学 A',
      semesterId: 'y1-s1',
      category: '专业基础课',
      credits: '4.0 学分',
      hours: '64 学时',
      teacher: '生命科学基础教学团队',
      level: '自治区级一流课程',
      cover: 'courses/cover-general-biology.svg',
      accent: '#14b8a6',
      description: '系统构建生命大分子、细胞结构、遗传演化与生态系统认知框架，奠定生物制造专业入门理论底座。',
      tags: ['专业基础课程', '必修', 'AI知识图谱'],
      metrics: { videos: 48, slides: 32, labs: 8, aiEnabled: true },
      modules: ['生命大分子与细胞演化', '代谢能量转换机制', '遗传信息传递与调控', '生物多样性与生态工程'],
    },
    {
      id: 'cr-ai-bio-computing',
      code: '2515210010',
      name: '人工智能与生物计算导论',
      semesterId: 'y1-s1',
      category: '专业基础课',
      credits: '2.5 学分',
      hours: '40 学时',
      teacher: '生物信息与智能计算团队',
      level: 'AI+专业融合示范课',
      cover: 'courses/cover-ai-bio-computing.svg',
      accent: '#6366f1',
      description: '面向大一新生建立计算思维与人工智能通识基础，解析大模型、机器学习在序列分析与工艺预测中的核心范式。',
      tags: ['专业基础课程', 'AI+生物', '数智素养'],
      metrics: { videos: 36, slides: 24, labs: 6, aiEnabled: true },
      modules: ['AI 基础原理与 Prompt 工程', '生物大数据特征表示', '智能辅助蛋白与菌株检索', '实验数据自动化可视化'],
    },
    {
      id: 'cr-bio-frontier',
      code: '2515210020',
      name: '生物制造专业导论与科技前沿',
      semesterId: 'y1-s1',
      category: '专业拓展课',
      credits: '1.5 学分',
      hours: '24 学时',
      teacher: '莫日根 / 李光鹏 / 企业导师',
      level: '名师领航先导课',
      cover: 'courses/cover-bio-frontier.svg',
      accent: '#0ea5e9',
      description: '围绕国家“十五五”生物经济战略与内蒙古特色产业链，全景导览细胞工厂、绿色发酵与未来生物医药前沿。',
      tags: ['专业拓展课程', '产业前沿', '名师讲堂'],
      metrics: { videos: 20, slides: 16, labs: 2, aiEnabled: true },
      modules: ['生物制造产业版图与双碳使命', '上中下游核心技术链全景', '北疆乳业与生物医药龙头案例', '学业规划与科研启蒙'],
    },
    {
      id: 'cr-lab-safety',
      code: '2515290010',
      name: '生命科学认知实践与安全准入',
      semesterId: 'y1-s1',
      category: '第二课堂',
      credits: '1.0 学分',
      hours: '16 学时',
      teacher: '国家级实验教学示范中心',
      level: '准入认证必修模块',
      cover: 'courses/cover-lab-safety.svg',
      accent: '#22c55e',
      description: '通过虚拟仿真考核与实验室现场演练，掌握生物安全等级规范、危化品处置与高压灭菌操作准入标准。',
      tags: ['第二课堂', '安全准入', '虚拟仿真'],
      metrics: { videos: 16, slides: 12, labs: 5, aiEnabled: false },
      modules: ['BSL 生物安全分级与防护', '高压蒸汽灭菌与离心机规范', '危化品与生物废液合规处置', '应急演练与准入认证考核'],
    },
    {
      id: 'cr-microbiology',
      code: '2315250270',
      name: '微生物学 B',
      semesterId: 'y1-s2',
      category: '专业核心课',
      credits: '3.0 学分',
      hours: '48 学时',
      teacher: '胡薇 / 微生物工程系团队',
      level: '专业核心精品课',
      cover: 'courses/cover-microbiology.jpg',
      accent: '#06b6d4',
      description: '解析工业微生物形态、生理代谢、菌种选育与生态规律，衔接乳业益生菌与发酵制药产业需求。',
      tags: ['专业核心课程', '配套实验', '产教衔接'],
      metrics: { videos: 44, slides: 30, labs: 10, aiEnabled: true },
      modules: ['工业微生物类群与超微结构', '微生物营养代谢与生长动力学', '菌种保藏、诱变与定向选育', '无菌操作与显微形态鉴定'],
    },
    {
      id: 'cr-bio-chemistry-base',
      code: '2315220110',
      name: '大学化学与生物分析基础',
      semesterId: 'y1-s2',
      category: '专业基础课',
      credits: '3.5 学分',
      hours: '56 学时',
      teacher: '化学与生命交叉教学团队',
      level: '核心数理化基础课',
      cover: 'courses/cover-bio-chemistry-base.svg',
      accent: '#3b82f6',
      description: '贯通无机化学、有机官能团反应与现代定量分析技术，为生物化学反应机理与产物检测打牢化学根基。',
      tags: ['专业基础课程', '定量分析', '实验配套'],
      metrics: { videos: 42, slides: 28, labs: 8, aiEnabled: false },
      modules: ['化学热力学与酸碱缓冲体系', '有机大分子结构与反应机制', '分光光度与滴定定量分析', '生物样品前处理与误差评估'],
    },
    {
      id: 'cr-python-data',
      code: '2515220080',
      name: 'Python 程序设计与数据科学',
      semesterId: 'y1-s2',
      category: '专业基础课',
      credits: '2.5 学分',
      hours: '40 学时',
      teacher: '数智工程教学团队',
      level: '数智赋能基础课',
      cover: 'courses/cover-python-data.svg',
      accent: '#0891b2',
      description: '围绕生物实验数据清洗、发酵时序曲线拟合与统计建模，训练 Python 编程与自动化分析实战能力。',
      tags: ['专业基础课程', '数据分析', '实战编程'],
      metrics: { videos: 38, slides: 26, labs: 12, aiEnabled: true },
      modules: ['Python 核心语法与科学计算栈', '生物实验表格清洗与批量处理', '酶动力学与生长曲线非线性拟合', '可视化仪表板与报告自动生成'],
    },
    {
      id: 'cr-strain-practice',
      code: '2515280020',
      name: '工业微生物菌种认知实习',
      semesterId: 'y1-s2',
      category: '集中实践环节',
      credits: '1.5 学分',
      hours: '2 周',
      teacher: '胡薇 / 校企实训导师',
      level: '产教融合认知实践',
      cover: 'courses/cover-strain-practice.svg',
      accent: '#8b5cf6',
      description: '走进内蒙古特色发酵与乳品企业研发一线，完成典型工业菌株分离纯化、保藏与发酵罐工艺流程认知。',
      tags: ['集中实践环节', '企业一线', '菌种实训'],
      metrics: { videos: 14, slides: 10, labs: 6, aiEnabled: false },
      modules: ['企业菌种保藏中心现场观摩', '平板划线与单菌落纯化实操', '菌株表型特征记录与镜检', '企业认知实践报告答辩'],
    },
    {
      id: 'cr-biochemistry',
      code: '2315250250',
      name: '生物化学 B',
      semesterId: 'y2-s3',
      category: '专业核心课',
      credits: '4.0 学分',
      hours: '64 学时',
      teacher: '马超美 / 包玉英 团队',
      level: '自治区级精品课程',
      cover: 'courses/cover-biochemistry.jpg',
      accent: '#38bdf8',
      description: '系统讲授蛋白质、核酸、酶催化动力学及细胞代谢网络，为下游代谢工程与酶工程奠定分子基础。',
      tags: ['专业核心课程', '双一流核心', 'AI助教'],
      metrics: { videos: 62, slides: 40, labs: 12, aiEnabled: true },
      modules: ['蛋白质三维结构与功能调控', '米氏酶动力学与抑制剂分析', '糖酵解、TCA 循环与氧化磷酸化', '核酸复制、转录与代谢集成'],
    },
    {
      id: 'cr-chemical-principles',
      code: '2315230150',
      name: '化工原理与传递过程',
      semesterId: 'y2-s3',
      category: '专业基础课',
      credits: '3.5 学分',
      hours: '56 学时',
      teacher: '生物过程工程团队',
      level: '工程基础核心课',
      cover: 'courses/cover-chemical-principles.svg',
      accent: '#0284c7',
      description: '聚焦流体输送、传热计算与气液传质原理，建立生物反应器放大与分离单元操作的工程计算能力。',
      tags: ['专业基础课程', '工程计算', '单元操作'],
      metrics: { videos: 46, slides: 34, labs: 6, aiEnabled: true },
      modules: ['流体静力学与柏努利方程应用', '换热器传热系数与灭菌热衡算', '气液传质与 kLa 溶氧传递模型', '过滤、沉降与离心分离计算'],
    },
    {
      id: 'cr-bio-ethics',
      code: '2515270190',
      name: '生命伦理与生物安全法规',
      semesterId: 'y2-s3',
      category: '专业拓展课',
      credits: '1.5 学分',
      hours: '24 学时',
      teacher: '生命伦理与政策教研组',
      level: '课程思政示范课',
      cover: 'courses/cover-bio-ethics.svg',
      accent: '#6366f1',
      description: '解读国家《生物安全法》、基因编辑伦理准则与生物制造知识产权体系，筑牢科研诚信与合规底线。',
      tags: ['专业拓展课程', '生物安全法', '课程思政'],
      metrics: { videos: 22, slides: 18, labs: 2, aiEnabled: false },
      modules: ['生物安全法与实验室合规治理', '基因编辑与合成生命伦理边界', '药品与食品法规监管框架', '科研诚信与数据可追溯规范'],
    },
    {
      id: 'cr-igem-workshop',
      code: '2515290040',
      name: 'iGEM 合成生物学创新工坊',
      semesterId: 'y2-s3',
      category: '第二课堂',
      credits: '1.5 学分',
      hours: '24 学时',
      teacher: '合成生物学竞赛指导组',
      level: '高水平科创训练营',
      cover: 'courses/cover-igem-workshop.svg',
      accent: '#a855f7',
      description: '以国际基因工程机器大赛（iGEM）赛题为牵引，开展标准生物元件设计、湿实验验证与人类实践路演训练。',
      tags: ['第二课堂', '学科竞赛', '项目制'],
      metrics: { videos: 18, slides: 16, labs: 8, aiEnabled: true },
      modules: ['BioBrick 标准元件与线路建模', '基因组装与表征湿实验训练', '社会调研与产业应用可行性评估', '英文 Wiki 与国际路演答辩'],
    },
    {
      id: 'cr-cell-biology',
      code: '2315250260',
      name: '细胞生物学 B',
      semesterId: 'y2-s4',
      category: '专业核心课',
      credits: '3.0 学分',
      hours: '48 学时',
      teacher: '梁成光 / 细胞生物学团队',
      level: '国家级基地核心课',
      cover: 'courses/cover-cell-biology.svg',
      accent: '#10b981',
      description: '剖析生物膜跨膜转运、细胞器协同、信号转导及细胞周期调控规律，支撑真核表达系统与细胞工程构建。',
      tags: ['专业核心课程', '信号转导', '显微成像'],
      metrics: { videos: 45, slides: 32, labs: 9, aiEnabled: true },
      modules: ['细胞膜结构与物质跨膜运输', '内膜系统与蛋白质分选分泌', '细胞信号转导与基因表达耦合', '细胞周期、凋亡与干细胞调控'],
    },
    {
      id: 'cr-bioseparation',
      code: '1915260340',
      name: '生物分离工程',
      semesterId: 'y2-s4',
      category: '专业核心课',
      credits: '2.0 学分',
      hours: '32 学时',
      teacher: '马超美 / 生物过程团队',
      level: '工程转化核心课',
      cover: 'courses/cover-bioseparation.jpg',
      accent: '#0ea5e9',
      description: '覆盖发酵液预处理、膜超滤浓缩、离子交换与亲和层析纯化及结晶干燥收率优化，贯通下游精制全链条。',
      tags: ['专业核心课程', '层析纯化', '膜分离'],
      metrics: { videos: 34, slides: 26, labs: 8, aiEnabled: true },
      modules: ['细胞破碎与发酵液澄清预处理', '超滤与纳滤膜分离工艺设计', '离子交换与亲和层析纯化优化', '结晶干燥与收率成本综合核算'],
    },
    {
      id: 'cr-fermentation',
      code: '2515270100',
      name: '发酵工程与绿色制造技术',
      semesterId: 'y2-s4',
      category: '专业核心课',
      credits: '4.0 学分',
      hours: '64 学时',
      teacher: '胡薇 / 企业联合导师团队',
      level: '产教融合示范课',
      cover: 'courses/cover-fermentation.jpg',
      accent: '#10b981',
      description: '融合种子扩大培养、高密度补料发酵调控与“零废弃发酵”绿色闭环工艺，对接大型生物发酵生产产线。',
      tags: ['专业核心课程', '中游量产', '校企共建'],
      metrics: { videos: 56, slides: 38, labs: 14, aiEnabled: true },
      modules: ['培养基优化与种子三级扩大培养', '灭菌工程与染菌风险防控体系', '溶氧/pH/补料分批动态调控策略', '发酵尾液资源化与绿色制造闭环'],
    },
    {
      id: 'cr-process-sim',
      code: '2515280050',
      name: '生物工艺仿真与实验实训',
      semesterId: 'y2-s4',
      category: '集中实践环节',
      credits: '2.0 学分',
      hours: '3 周',
      teacher: '生物制造虚仿实验中心',
      level: '虚拟仿真金课实训',
      cover: 'courses/cover-process-sim.svg',
      accent: '#38bdf8',
      description: '依托数字孪生发酵与层析纯化仿真平台，开展全流程工况异常诊断、参数调优与批次稳定性实训。',
      tags: ['集中实践环节', '数字孪生', '仿真实验'],
      metrics: { videos: 24, slides: 16, labs: 12, aiEnabled: true },
      modules: ['50L 发酵罐在线传感与 PID 联调', '补料失衡与染菌工况应急处置', '层析洗脱梯度仿真与峰形解析', '批次放大成本与能耗评估报告'],
    },
    {
      id: 'cr-genetics',
      code: '2315250280',
      name: '遗传学 B',
      semesterId: 'y3-s5',
      category: '专业核心课',
      credits: '3.0 学分',
      hours: '48 学时',
      teacher: '邢万金 团队',
      level: '自治区级精品课程',
      cover: 'courses/cover-genetics.jpg',
      accent: '#818cf8',
      description: '系统掌握经典遗传、分子遗传与表观遗传规律，支撑优良菌种诱变筛选与动植物种质分子创新。',
      tags: ['专业核心课程', '名师主讲', '配套实验'],
      metrics: { videos: 48, slides: 34, labs: 10, aiEnabled: true },
      modules: ['染色体连锁互换与遗传图谱绘制', '原核与真核基因表达精细调控', '基因组突变、修复与菌种育种', '表观遗传与群体遗传学分析'],
    },
    {
      id: 'cr-synbio',
      code: '2515270020',
      name: '智能基因编辑与合成生物学',
      semesterId: 'y3-s5',
      category: '专业核心课',
      credits: '2.0 学分',
      hours: '32 学时',
      teacher: '合成生物学前沿团队',
      level: '前沿特色示范课',
      cover: 'courses/cover-gene-editing-synbio.jpg',
      accent: '#38bdf8',
      description: '聚焦 CRISPR 精准编辑、人工基因线路设计与 AI 辅助底盘细胞构建，打造生物制造核心“芯片”能力。',
      tags: ['专业核心课程', '合成生物学', 'AI+生物'],
      metrics: { videos: 38, slides: 26, labs: 8, aiEnabled: true },
      modules: ['CRISPR-Cas 与碱基编辑工具箱', '逻辑门与动态响应基因线路设计', '无细胞合成与模块化路径组装', '高通量自动化铸造厂 DBTL 循环'],
    },
    {
      id: 'cr-intelligent-control',
      code: '2515270180',
      name: '生物制造与智能控制',
      semesterId: 'y3-s5',
      category: '专业拓展课',
      credits: '2.0 学分',
      hours: '32 学时',
      teacher: '智能生物过程交叉团队',
      level: '学科交叉创新课',
      cover: 'courses/cover-intelligent-control.jpg',
      accent: '#06b6d4',
      description: '融合在线拉曼/近红外 PAT 传感、软测量建模与自适应控制算法，实现发酵产线实时感知与智能闭环调控。',
      tags: ['专业拓展课程', '智能制造', 'PAT传感'],
      metrics: { videos: 32, slides: 24, labs: 8, aiEnabled: true },
      modules: ['过程分析技术（PAT）与在线传感', '发酵软测量与多变量时序建模', '模型预测控制（MPC）补料策略', '智慧生物工厂数据采集与联动'],
    },
    {
      id: 'cr-protein-design',
      code: '2515270030',
      name: '蛋白质智能设计与底盘构建',
      semesterId: 'y3-s5',
      category: '专业拓展课',
      credits: '2.0 学分',
      hours: '32 学时',
      teacher: '计算生物学与酶工程团队',
      level: 'AI 赋能前沿方向课',
      cover: 'courses/cover-protein-design.svg',
      accent: '#8b5cf6',
      description: '运用结构预测大模型与分子动力学模拟，开展工业用酶热稳定性改造、理性进化与高效底盘细胞精简设计。',
      tags: ['专业拓展课程', '蛋白设计', '大模型应用'],
      metrics: { videos: 30, slides: 22, labs: 6, aiEnabled: true },
      modules: ['蛋白质三维结构预测与结合口袋分析', '酶催化位点理性改造与定向进化', '大肠杆菌与酵母底盘基因组精简', '异源合成途径耐受性与鲁棒性优化'],
    },
    {
      id: 'cr-genetic-engineering',
      code: '2315260800',
      name: '基因工程',
      semesterId: 'y3-s6',
      category: '专业核心课',
      credits: '2.0 学分',
      hours: '32 学时',
      teacher: '莫日根 / 邢万金 团队',
      level: '国家级一流课程依托',
      cover: 'courses/cover-genetic-engineering.jpg',
      accent: '#3b82f6',
      description: '涵盖工具酶、表达载体构建、同源重组与外源蛋白高效表达，配套 48 学时《基因工程实验 B》全流程实操。',
      tags: ['专业核心课程', '国家级一流', '研究型教学'],
      metrics: { videos: 40, slides: 28, labs: 10, aiEnabled: true },
      modules: ['限制性内切酶与无缝克隆组装', '原核/真核高效表达载体设计', '重组工程菌筛选与表达条件优化', '包涵体复性与融合标签纯化'],
    },
    {
      id: 'cr-metabolic-engineering',
      code: '2515270220',
      name: '代谢工程',
      semesterId: 'y3-s6',
      category: '专业核心课',
      credits: '2.0 学分',
      hours: '32 学时',
      teacher: '王迎春 / 合成生物学团队',
      level: '上游核心骨干课',
      cover: 'courses/cover-metabolic-engineering.jpg',
      accent: '#14b8a6',
      description: '系统讲授代谢通量平衡分析（FBA）、限速酶定向改造、辅因子再生及细胞工厂高产途径构建方法。',
      tags: ['专业核心课程', '代谢通量', '菌株高产'],
      metrics: { videos: 36, slides: 24, labs: 7, aiEnabled: true },
      modules: ['全基因组尺度代谢网络模型构建', '代谢通量平衡分析与瓶颈识别', '辅因子平衡与竞争途径敲除策略', '氨基酸与天然产物细胞工厂案例'],
    },
    {
      id: 'cr-bioreactor',
      code: '2515270070',
      name: '生物反应器设计与优化',
      semesterId: 'y3-s6',
      category: '专业核心课',
      credits: '2.0 学分',
      hours: '32 学时',
      teacher: '生物过程工程教学团队',
      level: '工程实践特色课',
      cover: 'courses/cover-bioreactor.jpg',
      accent: '#0284c7',
      description: '训练气升式、搅拌式及光生物反应器传质传热计算、流场剪切仿真与中试放大生产线选型设计能力。',
      tags: ['专业核心课程', '反应器选型', '中试放大'],
      metrics: { videos: 34, slides: 26, labs: 8, aiEnabled: true },
      modules: ['搅拌桨型设计与流体剪切力分析', '反应器溶氧传质与冷却夹套计算', '等功率/等 kLa 中试放大准则', '连续培养与灌流反应器工程选型'],
    },
    {
      id: 'cr-biopharma',
      code: '2515270140',
      name: '生物药物设计与开发',
      semesterId: 'y3-s6',
      category: '专业拓展课',
      credits: '2.0 学分',
      hours: '32 学时',
      teacher: '马超美 / 生物医药联合团队',
      level: '产业导向方向课',
      cover: 'courses/cover-biopharma.jpg',
      accent: '#ec4899',
      description: '面向重组蛋白、新型疫苗与活性多肽药物，覆盖靶点发现、中试工艺开发与精准智能递药系统设计。',
      tags: ['专业拓展课程', '生物医药', '校企联合'],
      metrics: { videos: 30, slides: 22, labs: 5, aiEnabled: true },
      modules: ['生物药物靶点验证与分子成药性', '单抗与重组疫苗上游表达工艺', '纳米载体与精准靶向递药技术', '临床前药效评估与注册申报要点'],
    },
    {
      id: 'cr-quality-control',
      code: '2515270150',
      name: '生物制品质量控制',
      semesterId: 'y3-s6',
      category: '专业拓展课',
      credits: '2.0 学分',
      hours: '32 学时',
      teacher: '生物医药联合导师团队',
      level: '行业合规特色课',
      cover: 'courses/cover-quality-control.svg',
      accent: '#f97316',
      description: '围绕 GMP 规范、HPLC 纯度检测、内毒素与宿主残留分析及稳定性留样，对接生物药企 QA/QC 核心岗位。',
      tags: ['专业拓展课程', 'GMP规范', 'QA/QC'],
      metrics: { videos: 28, slides: 22, labs: 6, aiEnabled: false },
      modules: ['GMP 质量管理体系与验证文件', 'HPLC/质谱纯度与杂质谱分析', '内毒素、无菌与宿主 DNA 残留检测', '偏差调查、CAPA 与批次放行审核'],
    },
    {
      id: 'cr-pilot-plant',
      code: '2515280090',
      name: '企业中试放大生产实习',
      semesterId: 'y3-s6',
      category: '集中实践环节',
      credits: '4.0 学分',
      hours: '6 周',
      teacher: '企业首席工程师 / 校内导师',
      level: '龙头企业驻场实训',
      cover: 'courses/cover-pilot-plant.svg',
      accent: '#0891b2',
      description: '进驻内蒙古生物制造与医药龙头企业中试车间，完整参与从百升级到吨级发酵生产、纯化与质检轮岗任务。',
      tags: ['集中实践环节', '中试车间', '双导师制'],
      metrics: { videos: 20, slides: 14, labs: 10, aiEnabled: false },
      modules: ['中试车间 SOP 与洁净区规范上岗', '吨级发酵罐补料与在线监控轮岗', '下游连续纯化与冻干包装实操', '企业工艺优化提案与答辩考核'],
    },
    {
      id: 'cr-green-biomanuf',
      code: '2515270120',
      name: '绿色生物制造与双碳工艺专题',
      semesterId: 'y4-s7',
      category: '专业拓展课',
      credits: '2.0 学分',
      hours: '32 学时',
      teacher: '绿色制造与生态工程团队',
      level: '国家双碳战略专题课',
      cover: 'courses/cover-green-biomanuf.svg',
      accent: '#10b981',
      description: '聚焦农林生物质炼制、发酵废水菌渣高值化利用与全生命周期碳足迹核算，践行北疆节水降碳绿色闭环。',
      tags: ['专业拓展课程', '双碳战略', '零废弃发酵'],
      metrics: { videos: 26, slides: 20, labs: 4, aiEnabled: true },
      modules: ['木质纤维素与非粮生物质转化', '发酵三废资源化与中水回用设计', '全生命周期评价（LCA）与碳足迹核算', '绿色生物工厂技术经济综合评估'],
    },
    {
      id: 'cr-capstone-lab',
      code: '2515280110',
      name: '生物制造综合工程创新实践',
      semesterId: 'y4-s7',
      category: '集中实践环节',
      credits: '3.0 学分',
      hours: '4 周',
      teacher: '专业核心课程群联合导师',
      level: '高阶综合工程项目',
      cover: 'courses/cover-capstone-lab.svg',
      accent: '#4f46e5',
      description: '以企业真实研发命题为驱动，跨小组完成菌株构建、工艺优化、分离纯化与质量检验全链条闭环工程交付。',
      tags: ['集中实践环节', '全链条闭环', '项目制'],
      metrics: { videos: 16, slides: 12, labs: 10, aiEnabled: true },
      modules: ['工程命题拆解与可行性技术路线', '上游构建与摇瓶/发酵罐工艺验证', '下游纯化工艺确立与样品表征', '工程交付包评审与成果路演'],
    },
    {
      id: 'cr-innovation-patent',
      code: '2515290080',
      name: '产教融合科创竞赛与专利实务',
      semesterId: 'y4-s7',
      category: '第二课堂',
      credits: '2.0 学分',
      hours: '32 学时',
      teacher: '创新创业学院 / 专利代理师',
      level: '创新成果转化模块',
      cover: 'courses/cover-innovation-patent.svg',
      accent: '#f59e0b',
      description: '结合生命科学竞赛、大创项目与技术转移案例，系统训练发明专利检索撰写、商业计划构建与科研成果路演。',
      tags: ['第二课堂', '专利撰写', '成果转化'],
      metrics: { videos: 20, slides: 18, labs: 4, aiEnabled: true },
      modules: ['生物技术专利检索与权利要求撰写', '全国大学生生命科学竞赛备赛实战', '科技成果技术成熟度与转化路径', '路演答辩与评审专家模拟质询'],
    },
    {
      id: 'cr-graduation-design',
      code: '2515280120',
      name: '毕业论文（工程设计）',
      semesterId: 'y4-s8',
      category: '集中实践环节',
      credits: '10.0 学分',
      hours: '16 周',
      teacher: '全体博士生导师 / 企业联合导师',
      level: '毕业综合能力验收',
      cover: 'courses/cover-graduation-design.svg',
      accent: '#2563eb',
      description: '围绕生物制造前沿科学问题或真实产线工程设计课题，独立完成开题论证、实验研究、工艺图纸与毕业答辩。',
      tags: ['集中实践环节', '双导师指导', '毕业验收'],
      metrics: { videos: 12, slides: 10, labs: 16, aiEnabled: true },
      modules: ['文献综述与开题论证审查', '独立实验探究或产线工艺包设计', '中期检查与数据合规性复核', '论文定稿查重与公开毕业答辩'],
    },
  ]

  root.FutureLearningCenterData = {
    school,
    talentPlan,
    goals,
    graduationRequirements,
    teachers,
    courses,
    courseResourceCategories,
    courseResourceSemesters,
    courseResources,
    courseGroups,
    courseClusterGraph,
    panoramaModel,
    resources,
    interactiveCourseware,
    teachingToolboxCatalog,
    teachingToolbox,
    teachingAgents,
    courseAgents,
    learningTaskRoles,
    learningWorkTasks,
    openSharingShowcase,
    dataDecisionShowcase,
    qualityRequirementItems,
    literacyMeta,
  }
})(globalThis)
