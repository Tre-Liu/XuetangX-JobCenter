/**
 * 推荐课程候选。按岗位画像中的典型工作任务拟定，待核验。
 * 以岗位 ID 索引，课程名称和岗位对应关系均待正式数据替换。
 */
globalThis.PortraitRecommendedCourseData = new Map([
  ['job-bim-modeler', ['建筑工程识图', '建筑信息模型基础', 'BIM构件族建模', 'BIM建模综合实训']],
  ['job-bim-deepening', ['建筑信息模型技术', '机电管线综合深化设计', 'BIM碰撞检查与协同', 'BIM模型交付实训']],
  ['job-prefab-designer', ['装配式建筑构造', '装配式深化设计协同与应用', '预制构件拆分与设计']],
  ['job-smart-site-manager', ['工程项目智慧管理', '5G与物联网在智慧工地应用', '施工现场安全管理']],
])
