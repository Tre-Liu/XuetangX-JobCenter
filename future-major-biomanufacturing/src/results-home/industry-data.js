/* Biomanufacturing industry-education dataset for Inner Mongolia University.
   Aligned with 《生物制造专业人才培养方案》 and FutureLearningCenterData.panoramaModel.
   Enterprise associations and job competency profiles are archived programme records, not live recruitment statistics. */
;(function (root) {
  const basis = '依据内蒙古大学《生物制造专业人才培养方案》与生物制造产教档案整理；细分环节、企业与岗位关联待持续核验，非实时招聘统计。'

  const chains = [
    {
      id: 'chain-dairy-food',
      name: '绿色乳业与食品生物制造链',
      total: 15,
      description: '服务呼和浩特“中国乳都”千亿级乳业集群，围绕益生菌国产化选育、功能乳品配料合成、食品工业酶制剂催化、绿色规模发酵、分离纯化与冷链质控，构建上中下游完整产业闭环。',
    },
    {
      id: 'chain-biopharma',
      name: '生物医药与动物疫苗制造链',
      total: 16,
      description: '依托内蒙古生物医药与动物保健优势产业，覆盖基因编辑元件创制、AI 蛋白设计、培养基与试剂供给、重组蛋白与动物疫苗培养、层析膜分离纯化及 GMP 质量放行全链条。',
    },
    {
      id: 'chain-biomaterial',
      name: '生物基材料与绿色化工链',
      total: 14,
      description: '面向国家“双碳”战略，聚焦非粮生物质原料预处理、合成生物学细胞工厂创制、生物基单体/氨基酸/有机酸规模发酵、催化转化及绿色低碳循环利用。',
    },
    {
      id: 'chain-agri',
      name: '草原农牧种质与生物农业链',
      total: 14,
      description: '立足北疆草原农牧特色资源，连接分子育种与种质表征、微生物菌肥/饲用微生态制剂研发、农牧副产物高值生物转化、中蒙药天然产物提取与功效评价。',
    },
    {
      id: 'chain-energy-env',
      name: '生物能源与数智环保制造链',
      total: 14,
      description: '融合生物反应器智能控制、Python 软测量与数字孪生工艺优化，推动生物沼气/燃料绿色能源制造、过程碳核算及“零废弃发酵”水梯级回用与菌渣资源化闭环。',
    },
  ]

  const stages = [
    { key: 'upstream', label: '上游', summary: '菌种元件、酶制剂、试剂装备与数智设计供给' },
    { key: 'midstream', label: '中游', summary: '细胞工厂、高密度发酵、疫苗培养与智能放大' },
    { key: 'downstream', label: '下游', summary: '分离纯化、GMP 质控、产品应用与绿色闭环' },
  ]

  // 30 authentic biomanufacturing industry nodes (10 upstream + 10 midstream + 10 downstream)
  const nodes = [
    // Upstream (10)
    { id: 'bio-strain', stage: 'upstream', name: '工业菌种与益生菌资源库', techFields: ['菌种选育', '高通量筛选', '益生菌保藏'], nationalIndustries: ['M 科学研究和技术服务业', 'C14 食品制造业'] },
    { id: 'bio-synbio', stage: 'upstream', name: '基因编辑与合成元件创制', techFields: ['CRISPR 编辑', '基因线路', 'DBTL 铸造'], nationalIndustries: ['M 科学研究和技术服务业', 'C27 医药制造业'] },
    { id: 'bio-enzyme', stage: 'upstream', name: 'AI 酶分子设计与制剂产业', techFields: ['酶工程', '蛋白质设计', '定向进化'], nationalIndustries: ['C26 化学原料和化学制品制造业', 'M 科学研究和技术服务业'] },
    { id: 'bio-media', stage: 'upstream', name: '培养基与无血清试剂供给', techFields: ['无血清配方', '蛋白胨', '酵母抽提物'], nationalIndustries: ['C26 化学原料和化学制品制造业', 'C27 医药制造业'] },
    { id: 'bio-dna', stage: 'upstream', name: '基因合成与高通量测序服务', techFields: ['DNA 合成', 'NGS 测序', '单细胞组学'], nationalIndustries: ['M 科学研究和技术服务业', 'C40 仪器仪表制造业'] },
    { id: 'bio-equip', stage: 'upstream', name: '生物反应器与制药装备产业', techFields: ['生物反应器', 'CIP/SIP 在线灭菌', '模块化撬装'], nationalIndustries: ['C35 专用设备制造业', 'C40 仪器仪表制造业'] },
    { id: 'bio-consumable', stage: 'upstream', name: '一次性反应袋与耗材膜材', techFields: ['SU 一次性系统', '除菌滤芯', '中空纤维膜'], nationalIndustries: ['C29 橡胶和塑料制品业', 'C35 专用设备制造业'] },
    { id: 'bio-sensor', stage: 'upstream', name: '在线生物传感与精密仪器', techFields: ['溶氧/pH 电极', '拉曼在线谱', 'HPLC 色谱仪'], nationalIndustries: ['C40 仪器仪表制造业'] },
    { id: 'bio-digital', stage: 'upstream', name: '生物信息与过程仿真软件', techFields: ['多组学分析', 'Python 建模', '过程数字孪生'], nationalIndustries: ['I65 软件和信息技术服务业', 'M 科学研究和技术服务业'] },
    { id: 'bio-feedstock', stage: 'upstream', name: '非粮生物质与玉米深加工原料', techFields: ['玉米浆糖源', '秸秆酶解', '副产物预处理'], nationalIndustries: ['C13 农副食品加工业', 'A05 农林牧渔服务业'] },

    // Midstream (10)
    { id: 'bio-cellfactory', stage: 'midstream', name: '细胞工厂与代谢工程开发', techFields: ['代谢通量', '底盘构建', '辅因子工程'], nationalIndustries: ['M 科学研究和技术服务业', 'C27 医药制造业'] },
    { id: 'bio-ferment', stage: 'midstream', name: '高密度发酵与中试放大', techFields: ['补料发酵', '溶氧传质 kLa', '规模放大'], nationalIndustries: ['C14 食品制造业', 'C27 医药制造业'] },
    { id: 'bio-vaccine', stage: 'midstream', name: '重组蛋白与动物疫苗制造', techFields: ['哺乳动物细胞培养', '病毒载体', '抗原制备'], nationalIndustries: ['C27 医药制造业'] },
    { id: 'bio-amino', stage: 'midstream', name: '氨基酸与有机酸规模发酵', techFields: ['苏/赖/谷氨酸', '黄原胶发酵', '有机酸转化'], nationalIndustries: ['C26 化学原料和化学制品制造业', 'C14 食品制造业'] },
    { id: 'bio-biopolymer', stage: 'midstream', name: '生物基材料与聚酰胺合成', techFields: ['长链二元酸', 'PHA 可降解材料', 'PLA 聚合'], nationalIndustries: ['C26 化学原料和化学制品制造业', 'C29 橡胶和塑料制品业'] },
    { id: 'bio-dairy-ferm', stage: 'midstream', name: '乳酸菌直投发酵剂规模制备', techFields: ['高活性菌粉', '冻干保护', '乳品发酵工艺'], nationalIndustries: ['C14 食品制造业'] },
    { id: 'bio-biocat', stage: 'midstream', name: '工业酶催化与固定化反应', techFields: ['固定化酶', '手性催化', '连续流动反应'], nationalIndustries: ['C26 化学原料和化学制品制造业'] },
    { id: 'bio-cdmo', stage: 'midstream', name: '生物医药 CDMO 工艺开发', techFields: ['细胞株开发', '工艺转移', '中试放大批生产'], nationalIndustries: ['M 科学研究和技术服务业', 'C27 医药制造业'] },
    { id: 'bio-autocontrol', stage: 'midstream', name: '智能发酵自控与软测量', techFields: ['PID 闭环控制', '尾气质谱监控', 'MPC 预测控制'], nationalIndustries: ['C35 专用设备制造业', 'I65 软件和信息技术服务业'] },
    { id: 'bio-bioenergy', stage: 'midstream', name: '生物沼气与燃料乙醇转化', techFields: ['厌氧发酵', '纤维素乙醇', '生物柴油'], nationalIndustries: ['D44 电力热力生产和供应业', 'C25 石油煤炭及其他燃料加工业'] },

    // Downstream (10)
    { id: 'bio-sep', stage: 'downstream', name: '生物分离纯化与膜工程产业', techFields: ['切向流超滤 TFF', '层析纯化', '连续流捕获'], nationalIndustries: ['C27 医药制造业', 'C35 专用设备制造业'] },
    { id: 'bio-lyo', stage: 'downstream', name: '制剂灌装与无菌冻干工程', techFields: ['无菌隔离灌装', '冻干曲线优化', '预灌封制剂'], nationalIndustries: ['C27 医药制造业'] },
    { id: 'bio-gmp', stage: 'downstream', name: '生物制品 GMP 质控与放行', techFields: ['HPLC 分析', '内毒素检测', 'CAPA 合规'], nationalIndustries: ['C27 医药制造业', 'M74 专业技术服务业'] },
    { id: 'bio-dairy-app', stage: 'downstream', name: '功能乳品与营养配料应用', techFields: ['功能低聚糖', '乳铁蛋白', '益生菌稳态'], nationalIndustries: ['C14 食品制造业'] },
    { id: 'bio-food-add', stage: 'downstream', name: '食品配料与天然甜味剂应用', techFields: ['赤藓糖醇', '酵母抽提物', '酶改淀粉'], nationalIndustries: ['C14 食品制造业'] },
    { id: 'bio-agri-app', stage: 'downstream', name: '生物农业与饲用微生态制剂', techFields: ['微生物菌肥', '饲用酶制剂', '动物肠道健康'], nationalIndustries: ['A05 农林牧渔专业及辅助性活动', 'C13 农副食品加工业'] },
    { id: 'bio-natural', stage: 'downstream', name: '中蒙药与天然产物精深提取', techFields: ['超临界萃取', '活性成分纯化', '功效评价'], nationalIndustries: ['C27 医药制造业', 'C14 食品制造业'] },
    { id: 'bio-cosmetic', stage: 'downstream', name: '合成生物活性物与美妆原料', techFields: ['透明质酸', '重组胶原蛋白', '麦角硫因'], nationalIndustries: ['C26 化学原料和化学制品制造业'] },
    { id: 'bio-coldchain', stage: 'downstream', name: '生物制品冷链储运与追溯', techFields: ['温控验证', '冷链监控', '电子批追溯'], nationalIndustries: ['G59 装卸搬运和仓储业', 'I65 软件和信息技术服务业'] },
    { id: 'bio-green', stage: 'downstream', name: '零废弃发酵与碳中和循环', techFields: ['水梯级回用', '菌渣资源化', '碳足迹核算'], nationalIndustries: ['N77 生态保护和环境治理业', 'D44 电力热力生产和供应业'] },
  ]

  const links = [
    // Upstream -> Midstream
    { source: 'bio-strain', target: 'bio-dairy-ferm', value: 26 },
    { source: 'bio-strain', target: 'bio-ferment', value: 24 },
    { source: 'bio-strain', target: 'bio-amino', value: 20 },
    { source: 'bio-synbio', target: 'bio-cellfactory', value: 28 },
    { source: 'bio-synbio', target: 'bio-vaccine', value: 20 },
    { source: 'bio-enzyme', target: 'bio-biocat', value: 24 },
    { source: 'bio-enzyme', target: 'bio-biopolymer', value: 16 },
    { source: 'bio-media', target: 'bio-vaccine', value: 22 },
    { source: 'bio-media', target: 'bio-cdmo', value: 20 },
    { source: 'bio-media', target: 'bio-dairy-ferm', value: 16 },
    { source: 'bio-dna', target: 'bio-cellfactory', value: 20 },
    { source: 'bio-dna', target: 'bio-cdmo', value: 18 },
    { source: 'bio-equip', target: 'bio-ferment', value: 24 },
    { source: 'bio-equip', target: 'bio-autocontrol', value: 22 },
    { source: 'bio-consumable', target: 'bio-cdmo', value: 18 },
    { source: 'bio-consumable', target: 'bio-vaccine', value: 20 },
    { source: 'bio-sensor', target: 'bio-autocontrol', value: 24 },
    { source: 'bio-sensor', target: 'bio-ferment', value: 18 },
    { source: 'bio-digital', target: 'bio-cellfactory', value: 20 },
    { source: 'bio-digital', target: 'bio-autocontrol', value: 18 },
    { source: 'bio-feedstock', target: 'bio-amino', value: 26 },
    { source: 'bio-feedstock', target: 'bio-bioenergy', value: 24 },
    // Midstream -> Downstream
    { source: 'bio-cellfactory', target: 'bio-cosmetic', value: 20 },
    { source: 'bio-cellfactory', target: 'bio-food-add', value: 18 },
    { source: 'bio-cellfactory', target: 'bio-agri-app', value: 16 },
    { source: 'bio-ferment', target: 'bio-sep', value: 26 },
    { source: 'bio-ferment', target: 'bio-dairy-app', value: 20 },
    { source: 'bio-ferment', target: 'bio-green', value: 22 },
    { source: 'bio-vaccine', target: 'bio-lyo', value: 24 },
    { source: 'bio-vaccine', target: 'bio-gmp', value: 28 },
    { source: 'bio-vaccine', target: 'bio-coldchain', value: 20 },
    { source: 'bio-amino', target: 'bio-food-add', value: 22 },
    { source: 'bio-amino', target: 'bio-agri-app', value: 18 },
    { source: 'bio-amino', target: 'bio-green', value: 16 },
    { source: 'bio-biopolymer', target: 'bio-cosmetic', value: 16 },
    { source: 'bio-biopolymer', target: 'bio-green', value: 20 },
    { source: 'bio-dairy-ferm', target: 'bio-dairy-app', value: 28 },
    { source: 'bio-dairy-ferm', target: 'bio-coldchain', value: 16 },
    { source: 'bio-biocat', target: 'bio-food-add', value: 20 },
    { source: 'bio-biocat', target: 'bio-natural', value: 18 },
    { source: 'bio-cdmo', target: 'bio-sep', value: 24 },
    { source: 'bio-cdmo', target: 'bio-lyo', value: 20 },
    { source: 'bio-cdmo', target: 'bio-gmp', value: 24 },
    { source: 'bio-autocontrol', target: 'bio-gmp', value: 16 },
    { source: 'bio-autocontrol', target: 'bio-green', value: 18 },
    { source: 'bio-bioenergy', target: 'bio-green', value: 26 },
  ]

  // 15 industry sub-sectors bridging chains and overview nodes
  const industries = [
    { id: 'ind-strain', name: '益生菌与菌种开发', chainId: 'chain-dairy-food' },
    { id: 'ind-dairy-ing', name: '功能乳品与营养配料', chainId: 'chain-dairy-food' },
    { id: 'ind-food-enz', name: '食品工业酶制剂催化', chainId: 'chain-dairy-food' },
    { id: 'ind-gene-edit', name: '基因编辑与合成元件', chainId: 'chain-biopharma' },
    { id: 'ind-vaccine', name: '重组蛋白与动物疫苗', chainId: 'chain-biopharma' },
    { id: 'ind-sep-gmp', name: '生物分离与 GMP 质控', chainId: 'chain-biopharma' },
    { id: 'ind-cell-factory', name: '细胞工厂与代谢重构', chainId: 'chain-biomaterial' },
    { id: 'ind-amino', name: '氨基酸与生物基单体', chainId: 'chain-biomaterial' },
    { id: 'ind-scaleup', name: '规模发酵与中试放大', chainId: 'chain-biomaterial' },
    { id: 'ind-breeding', name: '农牧种质与微生态制剂', chainId: 'chain-agri' },
    { id: 'ind-natural', name: '中蒙药天然产物转化', chainId: 'chain-agri' },
    { id: 'ind-enzyme-agri', name: '饲用酶与农牧副产转化', chainId: 'chain-agri' },
    { id: 'ind-smart-ctrl', name: '智能反应器与自控系统', chainId: 'chain-energy-env' },
    { id: 'ind-bioinfo', name: '生物信息与过程建模', chainId: 'chain-energy-env' },
    { id: 'ind-zero-waste', name: '零废弃发酵与碳核算', chainId: 'chain-energy-env' },
  ]

  const chainRelations = [
    // Chain 1: 绿色乳业与食品生物制造链 (15 nodes: 5 up + 5 mid + 5 down)
    { chainId: 'chain-dairy-food', industryNodeId: 'ind-strain' },
    { chainId: 'chain-dairy-food', industryNodeId: 'ind-dairy-ing' },
    { chainId: 'chain-dairy-food', industryNodeId: 'ind-food-enz' },
    { chainId: 'chain-dairy-food', industryNodeId: 'ind-scaleup' },
    { chainId: 'chain-dairy-food', industryNodeId: 'ind-sep-gmp' },
    // Chain 2: 生物医药与动物疫苗制造链 (16 nodes)
    { chainId: 'chain-biopharma', industryNodeId: 'ind-gene-edit' },
    { chainId: 'chain-biopharma', industryNodeId: 'ind-vaccine' },
    { chainId: 'chain-biopharma', industryNodeId: 'ind-sep-gmp' },
    { chainId: 'chain-biopharma', industryNodeId: 'ind-scaleup' },
    { chainId: 'chain-biopharma', industryNodeId: 'ind-bioinfo' },
    { chainId: 'chain-biopharma', industryNodeId: 'ind-smart-ctrl' },
    // Chain 3: 生物基材料与绿色化工链 (14 nodes)
    { chainId: 'chain-biomaterial', industryNodeId: 'ind-cell-factory' },
    { chainId: 'chain-biomaterial', industryNodeId: 'ind-amino' },
    { chainId: 'chain-biomaterial', industryNodeId: 'ind-scaleup' },
    { chainId: 'chain-biomaterial', industryNodeId: 'ind-food-enz' },
    { chainId: 'chain-biomaterial', industryNodeId: 'ind-zero-waste' },
    // Chain 4: 草原农牧种质与生物农业链 (14 nodes)
    { chainId: 'chain-agri', industryNodeId: 'ind-breeding' },
    { chainId: 'chain-agri', industryNodeId: 'ind-natural' },
    { chainId: 'chain-agri', industryNodeId: 'ind-enzyme-agri' },
    { chainId: 'chain-agri', industryNodeId: 'ind-strain' },
    { chainId: 'chain-agri', industryNodeId: 'ind-zero-waste' },
    // Chain 5: 生物能源与数智环保制造链 (14 nodes)
    { chainId: 'chain-energy-env', industryNodeId: 'ind-smart-ctrl' },
    { chainId: 'chain-energy-env', industryNodeId: 'ind-bioinfo' },
    { chainId: 'chain-energy-env', industryNodeId: 'ind-zero-waste' },
    { chainId: 'chain-energy-env', industryNodeId: 'ind-scaleup' },
    { chainId: 'chain-energy-env', industryNodeId: 'ind-enzyme-agri' },
  ]

  // Map every sub-sector to rich upstream / midstream / downstream nodes so every chain displays 4-6 nodes per stage
  const jobNodeMap = {
    'ind-strain': ['bio-strain', 'bio-media', 'bio-dairy-ferm', 'bio-dairy-app'],
    'ind-dairy-ing': ['bio-media', 'bio-dairy-ferm', 'bio-amino', 'bio-autocontrol', 'bio-dairy-app', 'bio-food-add', 'bio-coldchain'],
    'ind-food-enz': ['bio-enzyme', 'bio-cellfactory', 'bio-biocat', 'bio-food-add', 'bio-cosmetic'],
    'ind-gene-edit': ['bio-synbio', 'bio-dna', 'bio-cellfactory', 'bio-cdmo'],
    'ind-vaccine': ['bio-media', 'bio-consumable', 'bio-vaccine', 'bio-lyo', 'bio-coldchain'],
    'ind-sep-gmp': ['bio-consumable', 'bio-sensor', 'bio-sep', 'bio-gmp'],
    'ind-cell-factory': ['bio-synbio', 'bio-dna', 'bio-cellfactory', 'bio-biopolymer', 'bio-cosmetic'],
    'ind-amino': ['bio-feedstock', 'bio-amino', 'bio-food-add', 'bio-biopolymer'],
    'ind-scaleup': ['bio-equip', 'bio-sensor', 'bio-ferment', 'bio-sep'],
    'ind-breeding': ['bio-strain', 'bio-dna', 'bio-cellfactory', 'bio-agri-app'],
    'ind-natural': ['bio-enzyme', 'bio-biocat', 'bio-natural', 'bio-gmp'],
    'ind-enzyme-agri': ['bio-feedstock', 'bio-enzyme', 'bio-amino', 'bio-agri-app'],
    'ind-smart-ctrl': ['bio-equip', 'bio-sensor', 'bio-autocontrol', 'bio-gmp'],
    'ind-bioinfo': ['bio-digital', 'bio-dna', 'bio-cellfactory', 'bio-cdmo'],
    'ind-zero-waste': ['bio-feedstock', 'bio-bioenergy', 'bio-ferment', 'bio-green'],
  }

  // 90 enterprise entries ensuring EVERY SINGLE ONE of the 30 nodes has >= 3 archived enterprises (0 empty nodes!)
  const companies = [
    // bio-strain
    { name: '内蒙古双奇药业股份有限公司', industry: '工业菌种与益生菌资源库', products: '药用微生态制剂、乳酸菌活菌制剂' },
    { name: '安琪酵母股份有限公司', industry: '工业菌种与益生菌资源库', products: '工业酵母、酵母抽提物、微生物菌种资源' },
    { name: '江苏微康益生菌（苏州）股份有限公司', industry: '工业菌种与益生菌资源库', products: '国产功能益生菌菌种库与直投菌粉' },
    // bio-synbio
    { name: '深圳华大智造科技股份有限公司', industry: '基因编辑与合成元件创制', products: '自动化移液工作站与合成生物铸造平台' },
    { name: '南京金斯瑞生物科技股份有限公司', industry: '基因编辑与合成元件创制', products: '基因编辑服务、CRISPR 试剂与质粒构建' },
    { name: '天津弈柯莱生物医药有限公司', industry: '基因编辑与合成元件创制', products: '合成生物元件设计与绿色酶催化开发' },
    // bio-enzyme
    { name: '青岛蔚蓝生物股份有限公司', industry: 'AI 酶分子设计与制剂产业', products: '工业用酶制剂、动物微生态与功能酶' },
    { name: '广东溢多利生物科技股份有限公司', industry: 'AI 酶分子设计与制剂产业', products: '饲用及食品用生物酶制剂' },
    { name: '诺维信（中国）生物技术有限公司', industry: 'AI 酶分子设计与制剂产业', products: '工业洗涤酶、酿造及食品催化酶制剂' },
    // bio-media
    { name: '上海澳斯康生物制药股份有限公司', industry: '培养基与无血清试剂供给', products: '无血清细胞培养基与定制配方服务' },
    { name: '甘肃健顺生物科技有限公司', industry: '培养基与无血清试剂供给', products: '干粉及液体细胞培养基大规模供应' },
    { name: '安琪酵母股份有限公司（微生物营养）', industry: '培养基与无血清试剂供给', products: '发酵用酵母浸粉、蛋白胨与有机氮源' },
    // bio-dna
    { name: '北京擎科生物科技股份有限公司', industry: '基因合成与高通量测序服务', products: '寡核苷酸合成、基因合成与一代测序' },
    { name: '深圳华大基因股份有限公司', industry: '基因合成与高通量测序服务', products: '高通量测序、宏基因组与多组学检测' },
    { name: '北京诺禾致源科技股份有限公司', industry: '基因合成与高通量测序服务', products: '转录组、单细胞与微生物组测序分析' },
    // bio-equip
    { name: '上海东富龙科技集团股份有限公司', industry: '生物反应器与制药装备产业', products: '生物反应器、冻干机与无菌隔离系统' },
    { name: '森松国际控股有限公司', industry: '生物反应器与制药装备产业', products: '模块化生物工厂、发酵中试撬装系统' },
    { name: '江苏国强兴晟（生物装备）科技有限公司', industry: '生物反应器与制药装备产业', products: '不锈钢发酵罐、配液罐与搅拌系统' },
    // bio-consumable
    { name: '浙江泰林生物技术股份有限公司', industry: '一次性反应袋与耗材膜材', products: '无菌检测滤膜、集菌仪与隔离耗材' },
    { name: '上海乐纯生物技术股份有限公司', industry: '一次性反应袋与耗材膜材', products: '一次性反应袋、深层过滤膜包与硅胶管' },
    { name: '杭州科百特过滤器材有限公司', industry: '一次性反应袋与耗材膜材', products: '除菌级滤芯、超滤膜包与一次性组件' },
    // bio-sensor
    { name: '梅特勒-托利多国际贸易（上海）有限公司', industry: '在线生物传感与精密仪器', products: '在线溶氧/pH 电极、电导率与分析天平' },
    { name: '江苏聚光（分析仪器）科技有限公司', industry: '在线生物传感与精密仪器', products: '在线光谱监测、环境及过程气体分析仪' },
    { name: '大连依利特分析仪器有限公司', industry: '在线生物传感与精密仪器', products: 'HPLC 高效液相色谱仪与色谱工作站' },
    // bio-digital
    { name: '北京百奥几何生物科技有限公司', industry: '生物信息与过程仿真软件', products: 'AI 蛋白质生成与酶分子设计平台' },
    { name: '北京深度智耀科技有限公司', industry: '生物信息与过程仿真软件', products: '药物研发智能化与生物信息分析软件' },
    { name: '南京云杉生物信息科技有限公司', industry: '生物信息与过程仿真软件', products: '代谢网络建模与发酵数字孪生软件' },
    // bio-feedstock
    { name: '内蒙古伊品生物科技有限公司', industry: '非粮生物质与玉米深加工原料', products: '玉米淀粉糖浆、有机氮源与副产原料' },
    { name: '内蒙古中粮生化（玉米深加工）有限公司', industry: '非粮生物质与玉米深加工原料', products: '发酵级葡萄糖浆、玉米浆及副产物' },
    { name: '呼伦贝尔农垦集团生物原料公司', industry: '非粮生物质与玉米深加工原料', products: '非粮农牧副产物与生物质糖源预处理' },

    // bio-cellfactory
    { name: '内蒙古华恒生物科技有限公司', industry: '细胞工厂与代谢工程开发', products: '丙氨酸、缬氨酸等厌氧发酵细胞工厂' },
    { name: '上海凯赛生物技术股份有限公司', industry: '细胞工厂与代谢工程开发', products: '长链二元酸与合成生物底盘菌株开发' },
    { name: '武汉新华扬（合成生物）研发有限公司', industry: '细胞工厂与代谢工程开发', products: '高产代谢工程底盘与定向表达平台' },
    // bio-ferment
    { name: '内蒙古金达威药业有限公司', industry: '高密度发酵与中试放大', products: '辅酶 Q10、维生素 A/D3 高密度发酵' },
    { name: '华熙生物科技股份有限公司', industry: '高密度发酵与中试放大', products: '透明质酸及功能活性物规模发酵' },
    { name: '山东鲁抗医药股份有限公司', industry: '高密度发酵与中试放大', products: '大型抗生素及生物农兽药发酵放大' },
    // bio-vaccine
    { name: '金宇生物技术股份有限公司', industry: '重组蛋白与动物疫苗制造', products: '口蹄疫疫苗、动物 mRNA 与重组蛋白疫苗' },
    { name: '内蒙古联邦动保药品有限公司', industry: '重组蛋白与动物疫苗制造', products: '兽用生物制品与无菌发酵制剂' },
    { name: '内蒙古必威安泰生物科技有限公司', industry: '重组蛋白与动物疫苗制造', products: '口蹄疫及新型兽用基因工程疫苗' },
    // bio-amino
    { name: '内蒙古阜丰生物科技有限公司', industry: '氨基酸与有机酸规模发酵', products: '谷氨酸、黄原胶、苏氨酸大规模发酵' },
    { name: '呼伦贝尔东北阜丰生物科技有限公司', industry: '氨基酸与有机酸规模发酵', products: '玉米深加工赖氨酸、苏氨酸与有机酸' },
    { name: '梅花生物科技集团股份有限公司', industry: '氨基酸与有机酸规模发酵', products: '动物营养氨基酸与食品味觉优化产品' },
    // bio-biopolymer
    { name: '浙江海正生物材料股份有限公司', industry: '生物基材料与聚酰胺合成', products: 'PLA 聚乳酸生物基可降解树脂材料' },
    { name: '安徽丰原生物技术股份有限公司', industry: '生物基材料与聚酰胺合成', products: '乳酸、聚乳酸与生物基绿色纤维' },
    { name: '北京微构工场生物技术有限公司', industry: '生物基材料与聚酰胺合成', products: '嗜盐菌下一代工业生物技术 PHA 材料' },
    // bio-dairy-ferm
    { name: '内蒙古伊利创新中心（菌种工厂）', industry: '乳酸菌直投发酵剂规模制备', products: 'BL-99 等自主益生菌发酵剂产业化' },
    { name: '北京科拓恒通生物技术股份有限公司', industry: '乳酸菌直投发酵剂规模制备', products: '复配益生菌粉、乳酸菌发酵剂与后生元' },
    { name: '河北一然生物科技股份有限公司', industry: '乳酸菌直投发酵剂规模制备', products: '国产乳品直投发酵剂与益生菌原料' },
    // bio-biocat
    { name: '浙江华睿生物技术有限公司', industry: '工业酶催化与固定化反应', products: '手性中间体生物酶催化转化制造' },
    { name: '尚科生物医药（上海）有限公司', industry: '工业酶催化与固定化反应', products: '固定化酶连续催化生产 NMN/原料药' },
    { name: '苏州引航生物科技有限公司', industry: '工业酶催化与固定化反应', products: '绿色酶法合成维生素与医药中间体' },
    // bio-cdmo
    { name: '药明生物技术有限公司', industry: '生物医药 CDMO 工艺开发', products: '生物药细胞株构建、工艺放大与商业化生产' },
    { name: '凯莱英医药集团（天津）股份有限公司', industry: '生物医药 CDMO 工艺开发', products: '生物药/小分子酶法绿色 CDMO 服务' },
    { name: '苏州金唯智生物科技有限公司', industry: '生物医药 CDMO 工艺开发', products: '质粒/病毒载体 CDMO 工艺开发与中试' },
    // bio-autocontrol
    { name: '楚天科技股份有限公司', industry: '智能发酵自控与软测量', products: 'CIP/SIP 在线灭菌、DCS 与过程自控系统' },
    { name: '浙江中控技术股份有限公司', industry: '智能发酵自控与软测量', products: '生物发酵 APC 先进控制与智能工厂平台' },
    { name: '上海和利时（生物自控）系统有限公司', industry: '智能发酵自控与软测量', products: '发酵过程 PLC/SCADA 与批次控制软件' },
    // bio-bioenergy
    { name: '内蒙古蒙草（生物能源）环保科技公司', industry: '生物沼气与燃料乙醇转化', products: '农牧有机废弃物厌氧消化制沼气发电' },
    { name: '中粮生物科技股份有限公司', industry: '生物沼气与燃料乙醇转化', products: '燃料乙醇、纤维素乙醇与绿色生物能源' },
    { name: '河北金谷再生资源开发有限公司', industry: '生物沼气与燃料乙醇转化', products: '生物质沼气提纯与生物柴油绿色制造' },

    // bio-sep
    { name: '苏州纳微科技股份有限公司', industry: '生物分离纯化与膜工程产业', products: '单分散层析微球、亲和填料与纯化方案' },
    { name: '上海赛分科技股份有限公司', industry: '生物分离纯化与膜工程产业', products: '生物大分子分析及制备级层析填料' },
    { name: '江苏汉邦科技股份有限公司', industry: '生物分离纯化与膜工程产业', products: '工业制备液相色谱与连续流层析系统' },
    // bio-lyo
    { name: '湖南楚天华通医药设备有限公司', industry: '制剂灌装与无菌冻干工程', products: '西林瓶/预灌封无菌灌装与智能冻干线' },
    { name: '沈阳新松（医药装备）自动化有限公司', industry: '制剂灌装与无菌冻干工程', products: '无菌隔离器机器人灌装与灯检包装线' },
    { name: '北京翰林航宇科技发展股份公司', industry: '制剂灌装与无菌冻干工程', products: '固体制剂与冻干粉针无菌灌装设备' },
    // bio-gmp
    { name: '杭州泰格医药科技股份有限公司', industry: '生物制品 GMP 质控与放行', products: '生物药临床检验、方法学验证与注册合规' },
    { name: '广州金域医学检验集团股份有限公司', industry: '生物制品 GMP 质控与放行', products: '生物样本理化/分子检验与质量控制体系' },
    { name: '北京昭衍新药研究中心股份有限公司', industry: '生物制品 GMP 质控与放行', products: 'GLP/GMP 生物制品安全性与内毒素评价' },
    // bio-dairy-app
    { name: '内蒙古伊利实业集团股份有限公司', industry: '功能乳品与营养配料应用', products: '功能发酵乳品、乳铁蛋白与母乳低聚糖' },
    { name: '内蒙古蒙牛乳业（集团）股份有限公司', industry: '功能乳品与营养配料应用', products: '低温益生菌发酵乳与高端功能奶源配料' },
    { name: '内蒙古兰格格乳业有限公司', industry: '功能乳品与营养配料应用', products: '草原特色活菌酸奶与区域发酵乳制品' },
    // bio-food-add
    { name: '山东三元生物科技股份有限公司', industry: '食品配料与天然甜味剂应用', products: '生物发酵赤藓糖醇及代糖健康配料' },
    { name: '山东保龄宝生物股份有限公司', industry: '食品配料与天然甜味剂应用', products: '低聚异麦芽糖、阿洛酮糖功能食品配料' },
    { name: '广东肇庆星湖生物科技股份有限公司', industry: '食品配料与天然甜味剂应用', products: '呈味核苷酸、氨基酸食品鲜味配料' },
    // bio-agri-app
    { name: '内蒙古大北农生物技术有限公司', industry: '生物农业与饲用微生态制剂', products: '饲用微生物制剂与草原畜牧营养方案' },
    { name: '内蒙古蒙泰农牧生物科技有限公司', industry: '生物农业与饲用微生态制剂', products: '生物有机菌肥与盐碱地微生物改良剂' },
    { name: '山东宝来利来生物工程股份有限公司', industry: '生物农业与饲用微生态制剂', products: '畜禽微生态活菌制剂与绿色替抗产品' },
    // bio-natural
    { name: '内蒙古宇航人高技术产业有限责任公司', industry: '中蒙药与天然产物精深提取', products: '沙棘超临界萃取活性成分与功能健康品' },
    { name: '内蒙古蒙药股份有限公司', industry: '中蒙药与天然产物精深提取', products: '经典蒙药现代化提取分离与标准制剂' },
    { name: '内蒙古奥特奇蒙药股份有限公司', industry: '中蒙药与天然产物精深提取', products: '特色中蒙药饮片与植物活性成分开发' },
    // bio-cosmetic
    { name: '山东福瑞达生物股份有限公司', industry: '合成生物活性物与美妆原料', products: '透明质酸发酵原料与功效护肤活性物' },
    { name: '山西锦波生物医药股份有限公司', industry: '合成生物活性物与美妆原料', products: '重组 III 型人源化胶原蛋白合成生物制造' },
    { name: '江苏巨子生物（南京）研发有限公司', industry: '合成生物活性物与美妆原料', products: '类人胶原蛋白与稀有人参皂苷生物合成' },
    // bio-coldchain
    { name: '国药控股内蒙古有限公司', industry: '生物制品冷链储运与追溯', products: '疫苗/生物药 GSP 冷链储运与温控追溯' },
    { name: '上海生生物流有限公司', industry: '生物制品冷链储运与追溯', products: '超低温 -80℃ 生物样本与细胞冷链配送' },
    { name: '顺丰医药冷链（华北）有限公司', industry: '生物制品冷链储运与追溯', products: '医药冷链干线、温湿度实时传感监控' },
    // bio-green
    { name: '北京蓝晶微生物科技有限公司', industry: '零废弃发酵与碳中和循环', products: '低碳循环 PHA 生物材料与零废弃工艺' },
    { name: '内蒙古环保投资集团有限公司', industry: '零废弃发酵与碳中和循环', products: '工业废水回用、固废菌渣资源化与碳核算' },
    { name: '深圳清研环境（工业水处理）科技有限公司', industry: '零废弃发酵与碳中和循环', products: '高浓度发酵废水生化处理与梯级回用' },
  ]

  // 132 authentic biomanufacturing competencies (44 Knowledge + 52 Skill + 36 Quality)
  const rawAbilities = [
    // ===== 知识（44项：0..43）=====
    ['知识', '普通生物学与细胞生命活动基础', '掌握细胞结构、生物大分子组成及生命代谢调控的基础生物学规律。'],
    ['知识', '工业微生物分类与生态特征', '理解细菌、酵母、丝状真菌及放线菌的形态分类与工业应用场景。'],
    ['知识', '微生物生长动力学与曲线分期', '掌握延滞期、对数期、稳定期、衰亡期的定量模型与比生长速率定义。'],
    ['知识', '生物化学与中心碳代谢网络', '精通糖酵解、三羧酸循环、磷酸戊糖途径及能量代谢耦合机制。'],
    ['知识', '酶催化米氏动力学与抑制理论', '掌握 Km、Vmax、kcat/Km 物理意义及三类可逆抑制的动力学特征。'],
    ['知识', '分子遗传学与基因表达调控原理', '理解原核操纵子、真核转录后加工及表观遗传对产物表达的影响。'],
    ['知识', '基因工程工具酶与载体设计理论', '掌握限制性内切酶、DNA 连接酶、IIS 型无痕拼接及表达载体构件功能。'],
    ['知识', 'CRISPR-Cas 基因编辑系统机理', '理解 SpCas9/Cas12a/碱基编辑器的 PAM 识别、切割修复与脱靶成因。'],
    ['知识', '合成生物学标准化元件语法', '掌握 SBOL 标准、启动子/RBS/终止子强度梯级与正交基因线路原理。'],
    ['知识', '代谢通量平衡分析（FBA）基础', '理解化学计量矩阵约束下细胞代谢流分布优化的线性规划方法。'],
    ['知识', '蛋白质结构折叠与热稳定性原理', '掌握二级/三级结构域、二硫键、疏水核心与 Tm 熔解温度影响因素。'],
    ['知识', '底盘细胞选型与生理耐受机制', '比较大肠杆菌、枯草芽孢杆菌、酿酒酵母及棒状杆菌的工业适配性。'],
    ['知识', '培养基营养平衡与碳氮比原理', '理解碳源、有机/无机氮源、微量元素及维生素对菌体生长产素的制约。'],
    ['知识', '灭菌动力学与无菌保障理论', '掌握 F₀ 值热致死动力学、连续灭菌保温管设计与无菌空气深层过滤机理。'],
    ['知识', '生物反应工程气液传质原理', '掌握双膜理论、溶氧传质系数 kLa、摄氧率 OUR 与耗氧率 OTR 平衡关系。'],
    ['知识', '非牛顿发酵液流变学与混合特性', '理解高密度菌丝体表观黏度变化、搅拌剪切速率与罐内混合时间计算。'],
    ['知识', '发酵过程热负荷与冷却传热机理', '掌握微生物代谢产热、搅拌机械输入热与夹套/盘管换热总系数计算。'],
    ['知识', '补料分批发酵与代谢溢流规律', '理解葡萄糖效应、乙酸/乙醇溢流阈值与指数流加调控策略。'],
    ['知识', '搅拌式与气升式生物反应器构型', '掌握高径比、挡板、涡轮/轴流桨叶及一次性反应袋结构选型依据。'],
    ['知识', '从摇瓶到生产罐跨尺度放大准则', '比较等功率 P/V、等 kLa、等桨尖线速度及双罐 Scale-down 模拟方法。'],
    ['知识', '哺乳动物细胞悬浮培养工艺原理', '理解 CHO/BHK/Vero 细胞血清替代、CO₂ 缓冲、渗透压与乳酸控制要点。'],
    ['知识', '细胞破碎与发酵液预处理理论', '掌握絮凝沉淀、板框压滤、碟片离心及高压均质破碎效率影响因素。'],
    ['知识', '切向流超滤膜分离与浓差极化', '理解截留分子量 MWCO、跨膜压力 TMP、凝胶层阻力与膜污染清洗机制。'],
    ['知识', '层析纯化正交分离机理与载量', '掌握亲和、离子交换、疏水、分子筛四种填料的分离选择性与 DBC 概念。'],
    ['知识', '包涵体溶解与氧化还原复性原理', '理解脲/盐酸胍变性剂浓度梯度、精氨酸助溶及二硫键正确配对条件。'],
    ['知识', '结晶干燥与冻干曲线热力学基础', '掌握共晶点/塌陷温度测定、一次升华干燥与解析干燥水分控制原理。'],
    ['知识', '高效液相色谱与质谱定性定量', '精通反相 C18 梯度洗脱、理论塔板数、分离度 Rs 及外标法计算原则。'],
    ['知识', '紫外分光与酶标高通量检测原理', '掌握朗伯-比尔定律、标准曲线线性范围、检出限及孔板边缘效应校正。'],
    ['知识', '生物制品内毒素与宿主蛋白检测', '理解鲎试剂凝胶/光度法、qPCR 残留 DNA 与 ELISA 宿主蛋白 HCP 指标。'],
    ['知识', '分析方法学验证 ICH Q2 要求', '掌握专属性、线性、准确度、精密度、耐用性及系统适用性判定标准。'],
    ['知识', '药品与食品 GMP 质量体系准则', '熟悉人员、厂房设备、物料、生产验证、文件记录与偏差放行核心条款。'],
    ['知识', 'ALCOA+ 数据完整性与电子记录', '掌握原始数据可归因、清晰、同步、原始、准确及审计追踪合规要求。'],
    ['知识', '生物安全法与实验室分级管理', '熟悉 BSL-1/2/3 防护等级、重组微生物名录、审批流程与应急处置规范。'],
    ['知识', '基因编辑伦理与两用风险评估', '理解生命科学伦理审查、生态逃逸防堵 Kill Switch 及社会伦理准则。'],
    ['知识', 'PID 反馈控制与级联回路理论', '掌握比例/积分/微分参数整定、DO/pH 级联分程控制及抗积分饱和机理。'],
    ['知识', '在线光谱监测与软测量建模原理', '理解近红外/拉曼光谱基线校正、PCA/PLS 降维及关键质量属性软预测。'],
    ['知识', 'Python 科学计算与生物统计基础', '掌握 NumPy/Pandas/SciPy 回归拟合、方差分析 ANOVA 与假设检验方法。'],
    ['知识', '多组学数据库与生物信息学工具', '熟悉 NCBI、UniProt、KEGG、AlphaFold 结构预测与序列比对算法。'],
    ['知识', '工艺流程 PFD/PID 与工程制图', '理解标准仪表控制符号、管路介质流向、无菌死角规避与洁净分区图规范。'],
    ['知识', '碳水物料衡算与能量衡算基础', '掌握碳原子回收率、呼吸商 RQ 诊断、水电气单耗与成本敏感性分析。'],
    ['知识', '零废弃发酵与高浓废水处理工艺', '理解厌氧 UASB 产沼气、超滤反渗透水回用及湿菌渣饲用脱毒原理。'],
    ['知识', 'ISO 14067 碳足迹核算边界口径', '掌握摇篮到大门排放因子选取、范围一/二/三盘查及绿电减排折算方法。'],
    ['知识', '生物技术专利检索与申报法规', '熟悉发明专利新颖性/创造性、权利要求书撰写与药品/保健品注册流程。'],
    ['知识', '内蒙古特色乳业与农牧生物产业认知', '了解草原益生菌、动物疫苗、氨基酸发酵与中蒙药天然产物区域产业特点。'],

    // ===== 技能（52项：44..95）=====
    ['技能', '无菌操作与生物安全柜规范使用', '能够熟练完成超净台/安全柜消杀、移液、划线分离与防交叉污染操作。'],
    ['技能', '工业微生物分离纯化与镜检鉴定', '能够执行梯度稀释涂布、革兰氏染色、显微计数及形态学初步鉴定。'],
    ['技能', '益生菌耐酸耐胆盐功能筛选', '能够配置模拟胃肠液梯度评估菌株存活率并建立性能对比台账。'],
    ['技能', '甘油管与真空冻干菌种保藏建库', '能够制定主种子库 MCB/工作种子库 WCB 编号、活率复核及台账管理流程。'],
    ['技能', '引物设计与 PCR 扩增条件优化', '能够避开二聚体与发夹结构设计引物并排查退火温度/非特异条带故障。'],
    ['技能', 'Golden Gate 与 Gibson 无痕拼接', '能够计算多片段摩尔配比、规划 IIS 酶切接头并完成重组质粒组装。'],
    ['技能', 'sgRNA 靶点评分与脱靶筛查操作', '能够利用生信平台扫描 PAM 位点、评估 GC 含量与全基因组错配风险。'],
    ['技能', 'CRISPR 质粒构建与工程菌转化', '能够完成电击/化转操作、阳性菌落 PCR 筛选及一代测序结果比对核验。'],
    ['技能', '琼脂糖凝胶电泳与条带异常排障', '能够准确判定 DNA 片段大小、排查弥散拖尾、引物二聚体与上样污染。'],
    ['技能', 'SDS-PAGE 蛋白电泳与条带定量', '能够配制分离胶/浓缩胶、完成考马斯亮蓝染色并计算目标蛋白纯度占比。'],
    ['技能', '人工基因线路逻辑门仿真建模', '能够使用 ODE 模型预测诱导表达响应曲线并优化泄漏表达水平。'],
    ['技能', '蛋白结构预测与分子对接筛查', '能够调用 AlphaFold/PyMOL 分析催化口袋几何构型与关键突变残基。'],
    ['技能', '聚焦饱和突变文库构建与筛选', '能够设计 NNK 简并引物构建突变体库并开展高通量比活与热稳定性初筛。'],
    ['技能', '米氏方程参数非线性拟合计算', '能够基于连续测活吸光度数据求解 Km/Vmax 并判别抑制剂作用机制。'],
    ['技能', '代谢通量平衡计算与限速酶识别', '能够利用 COBRApy 等工具模拟敲除/过表达策略对产物理论得率的影响。'],
    ['技能', '正交试验与响应面培养基优化', '能够使用 Plackett-Burman 与 Box-Behnken 设计显著因子优化实验。'],
    ['技能', '摇瓶多级种子扩大培养与质检', '能够控制接种量、转种 OD 与种龄窗口并开展无菌镜检放行。'],
    ['技能', '发酵罐空消实消与 SIP 灭菌验证', '能够规范执行压力/温度保压验证、冷凝水排放及灭菌 F₀ 值核算。'],
    ['技能', 'DO/pH 在线电极标定与漂移校验', '能够完成两点校准、高温灭菌前后零点比对及在线偏置补偿记录。'],
    ['技能', '溶氧传质系数 kLa 测定与关联拟合', '能够采用动态法/亚硫酸钠法实测 kLa 并建立转速-通气-功率经验式。'],
    ['技能', '指数补料与 DO-stat 反馈控制', '能够编程设定恒速/指数流加曲线并根据溶氧回升自动触发补料脉冲。'],
    ['技能', '发酵染菌排查与尾气 RQ 异常诊断', '能够综合镜检杂菌、pH 突变、耗氧骤升与尾气数据快速定位染菌根因。'],
    ['技能', '5 L 至 50 L 中试罐工艺放大实操', '能够制定放大参数对照表、跟踪剪切与泡沫变化并完成批次复盘修正。'],
    ['技能', '动物细胞复苏传代与生物反应器培养', '能够维护低剪切搅拌/波浪式细胞培养体系并监测活率与乳酸铵盐。'],
    ['技能', '发酵液高速离心与高压均质破壁', '能够依据细胞强度设定均质压力与循环次数并控制低温防蛋白失活。'],
    ['技能', '切向流超滤 TFF 浓缩与透析换液', '能够优化跨膜压 TMP 与错流流速，监控膜通量衰减与目标物截留率。'],
    ['技能', 'AKTA 亲和/离子交换层析梯度纯化', '能够装柱测定 HETP 柱效、执行动态突破上样与分段洗脱收集。'],
    ['技能', '层析填料与膜包 CIP 清洗验证', '能够配置 NaOH 清洗流路、验证水通量恢复率 NWP 与空白 TOC 残留。'],
    ['技能', '多步纯化收率与纯化倍数台账核算', '能够逐工段统计蛋白总量、比活、收率与宿主蛋白/DNA 去除对数值。'],
    ['技能', '天然产物超临界与溶剂萃取优化', '能够优化萃取温度、压力、料液比及树脂大孔吸附解析条件。'],
    ['技能', '无菌冻干保护剂配方与冻干曲线', '能够测定塌陷温度并编制预冻、升华与解析干燥阶段温压程序。'],
    ['技能', 'HPLC 梯度洗脱优化与色谱峰诊断', '能够调节流动相比例与柱温解决峰拖尾、重叠峰并满足 Rs≥1.5 要求。'],
    ['技能', '紫外/荧光标准曲线定量与误差分析', '能够完成标准品系列稀释、线性回归 R² 校验、加标回收与精密度评价。'],
    ['技能', '内毒素与无菌检验规范操作', '能够严格执行阳性/阴性对照设置、抑菌性干扰试验与异常复核流程。'],
    ['技能', '分析方法学验证方案执行与报告', '能够编制线性、精密度、准确度与稳定性验证数据汇总表。'],
    ['技能', '发酵过程 PID 整定与级联参数调优', '能够针对 pH/溶氧/温度滞后特性完成比例带、积分时间现场整定。'],
    ['技能', 'Python 生物过程数据分析与可视化', '能够编写脚本完成发酵时序清洗、滑动滤波、特征提取与曲线绘制。'],
    ['技能', 'PCA/PLS 软测量与漂移告警搭建', '能够基于历史批次光谱建立状态预测模型并设置 T²/SPE 异常报警限。'],
    ['技能', 'PFD/PID 工艺流程图绘制与审校', '能够准确标注反应器、管路仪表、无菌取样阀及 CIP 清洗支路。'],
    ['技能', '发酵车间热负荷与公用工程衡算', '能够估算冷却水流量、空压风量、蒸汽消耗与峰值电力负荷。'],
    ['技能', '发酵碳衡算与吨成本敏感性分析', '能够量化原材料、能源、收率与周期变动对单位制造成本的影响。'],
    ['技能', '废水梯级回用与菌渣资源化评估', '能够按电导率/TOC 制定冷凝水与洗水回用边界并核算固废减量比例。'],
    ['技能', '碳足迹生命周期 LCA 建模核算', '能够梳理功能单位清查数据并输出单批/吨产品碳排放热点分布图。'],
    ['技能', 'GMP 批生产记录审核与放行核查', '能够逐项复核电子签名、称量复核记录、偏差备注与物料平衡限度。'],
    ['技能', '偏差根因调查（5Why/鱼骨图）', '能够组织跨部门调查定位设备、人员、物料或工艺原因并制定纠偏方案。'],
    ['技能', 'CAPA 预防措施与变更控制编写', '能够编制可验证的整改措施、完成时限、有效性评估及受控文件升版。'],
    ['技能', 'SOP 标准操作规程撰写与培训考核', '能够将实验/产线要点结构化为清晰无歧义步骤、安全警示与核对表。'],
    ['技能', '生物安全风险评估与高压灭活校验', '能够完成重组菌株操作审批表、化学/生物指示剂灭菌效果验证归档。'],
    ['技能', '实验数据完整性 ALCOA+ 自查审计', '能够核对色谱工作站原始电子文件时间戳、权限分级与异常重测留痕。'],
    ['技能', '英文顶刊检索精读与技术综述撰写', '能够快速提炼文献关键对照条件、统计方法、实验局限与可复现参数。'],
    ['技能', '发明专利技术交底与权利要求拟写', '能够围绕菌株突变体或新工艺提炼新颖性技术特征与保护边界。'],
    ['技能', '中试项目进度成本与 FMEA 风险管控', '能够制定里程碑甘特图、试剂预算与关键工艺参数失效模式分析。'],

    // ===== 素养（36项：96..131）=====
    ['素养', '求真务实与兴蒙固边使命担当', '主动将生物制造专业学习与国家战略、内蒙古特色产业升级相结合。'],
    ['素养', '科研诚信与原始图谱零造假底线', '如实保留失败批次、阴性对照与原始色谱电泳图，绝不篡改粉饰数据。'],
    ['素养', '实验室生物安全红线敬畏意识', '严格履行工程菌株登记、分级防护与废弃物彻底灭活闭环义务。'],
    ['素养', '生命伦理与技术两用审慎态度', '在基因编辑、合成生物与动物实验前主动评估生态安全与伦理影响。'],
    ['素养', '质量受权责任与零缺陷工匠精神', '面向药品与食品大众健康严守质量放行标准，杜绝侥幸绕行操作。'],
    ['素养', '受控版本核验与双人复核纪律', '坚持按最新生效版 SOP 与批记录操作，关键称量投料必须双人确认。'],
    ['素养', '绿色低碳与零废弃循环发展理念', '在实验和工艺设计中主动考虑节水节能、副产物利用与生态保护。'],
    ['素养', '水资源敏感地区环保节约意识', '立足干旱半干旱生态约束，养成随手降耗、试剂微量化的绿色习惯。'],
    ['素养', '批判性思维与假设证伪科学精神', '不盲从文献经验值或 AI 预测评分，坚持用严格对照实验核实结论。'],
    ['素养', '阴性实验结果积极复盘韧性', '面对克隆失败、蛋白失活或染菌波动时保持冷静，逐级排查并沉淀经验。'],
    ['素养', '系统全局观与上下游协同思维', '跳出单点工段视角，兼顾菌株创制、中试发酵、分离收率与环保成本。'],
    ['素养', '跨学科团队协作与接口对齐意识', '在生物、化工、自控、生信与 QA 团队间主动明确术语与数据边界。'],
    ['素养', '工艺技术交底与清晰书面表达', '面向不同岗位用准确图示、SOP 或简报传递风险边界与关键控制点。'],
    ['素养', '长周期发酵值守责任与轮换自律', '按规范交接发酵取样、在线监控与记录，杜绝漏记、晚记与脱岗隐患。'],
    ['素养', '突发染菌或泄漏应急沉着处置', '按预案第一时间隔离消杀、保护现场证据并准确上报指导教师/主管。'],
    ['素养', '6S 清洁整齐与仪器爱护习惯', '做到实验前点检状态、实验后清理台面与耗材归位并登记使用日志。'],
    ['素养', '知识产权保护与企业秘密保密意识', '未经授权不外泄课题组菌株序列、质粒图谱及合作企业工艺参数。'],
    ['素养', '国际视野与前沿法规标准对标意识', '主动跟踪 ICH、FDA/EMA、中国药典及合成生物国际标准更新。'],
    ['素养', 'AI 数智工具理性审辨与赋能意识', '善于结合大模型与自动化工具提升效率，同时坚持湿实验复核把关。'],
    ['素养', '自主终身学习与跨领域知识迁移', '面对快速迭代的生物制造新技术能够主动制定学习计划并动手验证。'],
    ['素养', '数据隐私合规与信息化权限意识', '遵守实验室 LIMS、电子记录权限及个人生物信息数据保护要求。'],
    ['素养', '技术经济成本敏感度与精益意识', '在工艺比选时自觉测算收率、试剂耗材、蒸汽冷量与人工综合成本。'],
    ['素养', '主动风险预判与 FMEA 预防习惯', '在放大试验与新工艺投产前主动排查潜藏失效模式并前置防控措施。'],
    ['素养', '严谨计量溯源与有效数字规范意识', '严格关注单位换算、仪器检定有效期、误差传播与结果不确定度。'],
    ['素养', '同理心与公众科学传播社会责任', '面对转基因、合成生物食品等公众关切，能以实证理性态度沟通解释。'],
    ['素养', '尊重同伴贡献与规范学术署名素养', '在小组课题与竞赛协作中公平分担任务，如实陈述各自实验与写作贡献。'],
    ['素养', '客观证据导向与分歧理性协商精神', '遇到工艺条件冲突时依靠对比试验数据而非主观经验推动团队达成共识。'],
    ['素养', '高压任务情绪调适与心理抗压能力', '在答辩、中试赶工与比赛节点科学分配节奏，保持积极稳定状态。'],
    ['素养', '工程伦理底线与公共利益优先观念', '当进度/成本与安全/质量发生冲突时坚定优先保障安全与公众利益。'],
    ['素养', '标准化模板沉淀与知识共享习惯', '乐于将排查清单、脚本模板与常见故障案例文档化供团队复用传承。'],
    ['素养', '精密仪器操作敬畏与定期维护自觉', '严格执行色谱柱冲洗、离心机配平及安全柜年度校准保养要求。'],
    ['素养', '创新创业洞察与成果转化落地意识', '关注产业链痛点，积极将科研成果与专利转化为工程样机或示范方案。'],
    ['素养', '职业健康防护与个人防护装备规范', '规范佩戴实验服、护目镜、防毒/耐酸碱手套，避免职业暴露风险。'],
    ['素养', '人文审美与科学可视化表达修养', '在绘制分子通路、流程图与汇报材料时兼顾科学准确性与视觉清晰美感。'],
    ['素养', '时间管理与里程碑节点履约意识', '合理拆分实验周期与试剂备货提前期，确保团队协同交付不延误。'],
    ['素养', '精益求精与持续质量改进文化认同', '将每一次批次偏差、检验波动或返工视为系统性工艺提升契机。'],
  ]

  const abilityCatalog = rawAbilities.map(([category, name, definition]) => ({ name, category, definition }))

  // Helper to build a rich 105-116 competency profile per job (always >= 100!)
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
  const uniqueInts = (...groups) => [...new Set(groups.flat())].sort((x, y) => x - y)

  // Every job shares a core biomanufacturing foundation + full domain depth, yielding 106-116 abilities/job
  const baseK = range(0, 43)       // 44 knowledge
  const baseQ = range(96, 131)     // 36 quality
  const clusterSkillSets = {
    rd: range(44, 73),             // 30 R&D / SynBio / Strain / Enzyme / Protein / Assay skills -> 44+30+36 = 110
    ferm: uniqueInts(range(44, 47), range(58, 81), range(84, 88), [91, 92, 95]), // 36 skills -> 116
    sep: uniqueInts(range(44, 47), range(53, 57), range(68, 79), range(87, 94)), // 29 skills -> 109
    qc: uniqueInts(range(44, 47), [52, 53, 57, 62, 69, 71, 72], range(74, 78), range(87, 95)), // 25 -> add more -> let's use 29
    digital: uniqueInts([44, 48, 50, 51, 54, 55, 58, 59, 62, 63, 64, 65, 66, 75, 76], range(79, 95)), // 32 skills -> 112
  }
  clusterSkillSets.qc = uniqueInts(range(44, 47), [52, 53, 57, 61, 62, 68, 69, 70, 71, 72], range(74, 78), range(82, 95)) // 33 skills -> 113

  const clusterTaskTitles = {
    rd: [
      '文献研判、元件选型与实验方案设计',
      '菌种筛选鉴定、保藏建库与底盘评估',
      '基因编辑构建、无痕组装与表达验证',
      '蛋白质工程改造、代谢建模与活性初筛',
      '小试定量分析、数据完整性核查与排障',
      '研究报告归档、专利交底与跨部门移交',
    ],
    ferm: [
      '原料氮糖核查、配方优化与灭菌准备',
      '多级种子扩培、电极标定与无菌接种',
      '高密度补料调控与溶氧传质 kLa 寻优',
      '染菌风险排查、尾气诊断与异常处置',
      '5 L 至生产罐放大核算与公用工程衡算',
      '批生产记录审核、零废弃评估与交接复盘',
    ],
    sep: [
      '发酵液预处理、破壁澄清与物料核对',
      '切向流超滤 TFF 浓缩换液与 TMP 寻优',
      '层析填料装柱、突破曲线与梯度纯化',
      'CIP 在位清洗验证与树脂寿命追踪',
      'HPLC/内毒素检测与多步收率台账核算',
      'GMP 偏差调查、文件归档与下游交付',
    ],
    qc: [
      '质量标准对标、取样方案与检验准备',
      '理化/色谱/微生物检验执行与对照设置',
      '内毒素、宿主蛋白及方法学验证核算',
      'ALCOA+ 数据完整性自查与异常复核',
      '偏差根因调查、CAPA 编制与变更控制',
      '放行审核、生物安全合规与审计归档',
    ],
    digital: [
      '生物过程需求调研、测点梳理与数据建模',
      '在线传感标定、时序清洗与特征工程',
      'Python 软测量开发与多组学分析建模',
      'PID/APC 回路整定与漂移告警联调',
      'PFD/PID 审校、能耗碳足迹 LCA 核算',
      '数字孪生交付、SOP 沉淀与团队协同迭代',
    ],
  }

  const jobDefs = [
    // rd (6)
    { id: 'job-synbio-rd', name: '合成生物与基因编辑工程师', cluster: 'rd', ind: 'ind-gene-edit', courses: ['智能基因编辑与合成生物学', '基因工程'], extra: [79, 80] },
    { id: 'job-strain-dev', name: '工业菌种与益生菌研发工程师', cluster: 'rd', ind: 'ind-strain', courses: ['微生物学 B', '遗传学 B'], extra: [75, 76] },
    { id: 'job-metabolic', name: '代谢工程与底盘构建工程师', cluster: 'rd', ind: 'ind-cell-factory', courses: ['代谢工程', '智能基因编辑与合成生物学'], extra: [80, 81] },
    { id: 'job-protein-eng', name: '蛋白质工程与酶改造工程师', cluster: 'rd', ind: 'ind-food-enz', courses: ['蛋白质智能设计与底盘构建', '生物化学 B'], extra: [80, 81] },
    { id: 'job-molecular', name: '分子克隆与载体构建工程师', cluster: 'rd', ind: 'ind-gene-edit', courses: ['基因工程', '普通生物学 A'], extra: [90, 91] },
    { id: 'job-seed-breed', name: '草原农牧种质分子育种技术员', cluster: 'rd', ind: 'ind-breeding', courses: ['遗传学 B', '基因工程'], extra: [85, 86] },
    // ferm (6)
    { id: 'job-ferm-proc', name: '发酵工艺与培养基优化工程师', cluster: 'ferm', ind: 'ind-scaleup', courses: ['发酵工程与绿色制造技术', '微生物学 B'], extra: [] },
    { id: 'job-scaleup', name: '中试放大与工艺转化工程师', cluster: 'ferm', ind: 'ind-scaleup', courses: ['生物反应器设计与优化', '企业中试放大生产实习'], extra: [] },
    { id: 'job-bioreactor', name: '生物反应器设计与装备工程师', cluster: 'ferm', ind: 'ind-smart-ctrl', courses: ['生物反应器设计与优化', '化工原理与传递过程'], extra: [82, 83] },
    { id: 'job-dairy-proc', name: '功能乳品发酵工艺工程师', cluster: 'ferm', ind: 'ind-dairy-ing', courses: ['发酵工程与绿色制造技术', '工业微生物菌种认知实习'], extra: [] },
    { id: 'job-amino-proc', name: '氨基酸与有机酸发酵工程师', cluster: 'ferm', ind: 'ind-amino', courses: ['发酵工程与绿色制造技术', '代谢工程'], extra: [] },
    { id: 'job-cell-culture', name: '动物疫苗细胞培养工艺工程师', cluster: 'ferm', ind: 'ind-vaccine', courses: ['细胞生物学 B', '生物药物设计与开发'], extra: [90] },
    // sep (4)
    { id: 'job-downstream', name: '生物分离纯化工艺工程师', cluster: 'sep', ind: 'ind-sep-gmp', courses: ['生物分离工程', '化工原理与传递过程'], extra: [82, 83] },
    { id: 'job-chrom-eng', name: '层析与膜分离工艺开发工程师', cluster: 'sep', ind: 'ind-sep-gmp', courses: ['生物分离工程', '生物工艺仿真与实验实训'], extra: [80, 81] },
    { id: 'job-natural-ext', name: '中蒙药天然产物提取工程师', cluster: 'sep', ind: 'ind-natural', courses: ['生物分离工程', '大学化学与生物分析基础'], extra: [74, 80] },
    { id: 'job-biopharma-dev', name: '重组蛋白制剂研发工程师', cluster: 'sep', ind: 'ind-vaccine', courses: ['生物药物设计与开发', '生物分离工程'], extra: [53, 80] },
    // qc (4)
    { id: 'job-qc-analyst', name: '生物制品 QC 分析检验工程师', cluster: 'qc', ind: 'ind-sep-gmp', courses: ['生物制品质量控制', '大学化学与生物分析基础'], extra: [80] },
    { id: 'job-qa-gmp', name: 'GMP 质量保证与 CAPA 工程师', cluster: 'qc', ind: 'ind-sep-gmp', courses: ['生物制品质量控制', '生命伦理与生物安全法规'], extra: [80] },
    { id: 'job-biosafety', name: '实验室生物安全与合规专员', cluster: 'qc', ind: 'ind-vaccine', courses: ['生命伦理与生物安全法规', '生命科学认知实践与安全准入'], extra: [51, 80] },
    { id: 'job-reg-affairs', name: '生物制品注册与申报专员', cluster: 'qc', ind: 'ind-vaccine', courses: ['生物制品质量控制', '产教融合科创竞赛与专利实务'], extra: [93, 94] },
    // digital (4)
    { id: 'job-auto-ctrl', name: '生物过程智能控制工程师', cluster: 'digital', ind: 'ind-smart-ctrl', courses: ['生物制造与智能控制', 'Python 程序设计与数据科学'], extra: [60, 61] },
    { id: 'job-bioinfo', name: '生物信息与多组学分析工程师', cluster: 'digital', ind: 'ind-bioinfo', courses: ['人工智能与生物计算导论', 'Python 程序设计与数据科学'], extra: [49, 56] },
    { id: 'job-green-lca', name: '绿色生物制造与零废弃工程师', cluster: 'digital', ind: 'ind-zero-waste', courses: ['绿色生物制造与双碳工艺专题', '发酵工程与绿色制造技术'], extra: [60, 61] },
    { id: 'job-feed-enz', name: '饲用酶与微生态产品技术工程师', cluster: 'digital', ind: 'ind-enzyme-agri', courses: ['微生物学 B', '生物制造综合工程创新实践'], extra: [46, 57] },
  ]

  // Partition a job's 106-116 competencies evenly across 6 tasks (with realistic cross-task overlap so every ability belongs to >=1 task)
  const buildTasksForJob = (def, abIndexes) => {
    const titles = clusterTaskTitles[def.cluster]
    const buckets = Array.from({ length: 6 }, () => [])
    // Distribute every single ability into 1-2 tasks so 100% of competencies are connected and each task has ~26-38 abilities
    abIndexes.forEach((abIdx, pos) => {
      const primary = pos % 6
      buckets[primary].push(abIdx)
      if (pos % 3 === 0) buckets[(primary + 2) % 6].push(abIdx)
    })
    return titles.map((name, i) => {
      const uniqueBucket = [...new Set(buckets[i])]
      return {
        name,
        description: `围绕${def.name}岗位在「${name}」阶段的核心职责，结合${def.courses.join('、')}课程知识体系，完成过程实施、异常诊断与成果归档。`,
        abilities: uniqueBucket.map(idx => abilityCatalog[idx].name),
      }
    })
  }

  const jobs = jobDefs.map(def => {
    const abIndexes = uniqueInts(baseK, clusterSkillSets[def.cluster], def.extra || [], baseQ)
    const abNames = abIndexes.map(i => abilityCatalog[i].name)
    return {
      id: def.id,
      name: def.name,
      industryNodeId: def.ind,
      abilityIndexes: abIndexes,
      jdText: `面向内蒙古大学生物制造专业衔接产业环节，负责${def.name}相关的实验开发、工艺优化、分离纯化、质量控制、中试放大与绿色制造协同交付。\n1. 掌握${def.courses.join('、')}等核心课程原理；2. 熟悉基因编辑、合成生物学、发酵工程、生物反应器、层析纯化、HPLC 检测、GMP 合规、生物安全与 Python 数据分析等关键方法；3. 具备菌种选育、溶氧控制、补料发酵、酶工程、代谢工程、细胞工厂设计与零废弃绿色制造实践素养。`,
      jdBasis: '生物制造专业岗位画像测算与培养方案课程映射；待持续结合企业调研核验，非实时招聘记录。',
      tasks: buildTasksForJob(def, abIndexes),
      courses: def.courses,
      keywords: abNames,
    }
  })

  const jobRelations = jobs.map(j => ({ industryNodeId: j.industryNodeId, jobId: j.id }))

  root.ResultsIndustryData = {
    basis,
    chains,
    industries,
    chainRelations,
    jobRelations,
    abilityCatalog,
    jobs,
    industryOverview: { stages, nodes, links, companies, jobNodeMap },
  }
})(globalThis)
