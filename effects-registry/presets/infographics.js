export const INFOGRAPHIC_EFFECTS = [
  {
    id: 'I01',
    category: 'infographics',
    name: '数字滚动',
    englishName: 'Rolling Counter Metric',
    purpose: '让关键数据（如海拔、里程、销量、涨幅）从零动态滚跳定格，极具说服力。',
    scenarios: ['海拔/徒步里程展示', '商业数据汇报', '产品性能参数'],
    tags: ['信息', '数字', '计数', '数据', '海拔'],
    supportStatus: 'page',
    supportNote: '封装为独立透明 window.film 数据卡片页，可在 Studio 中直接拖拽位置与修改文字。',
    openfilmMapping: {
      mode: 'overlay-page',
      target: 'overlays',
      mechanism: 'window.film frame(t) 确定性数值插值 + 单位标签页'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'easing', 'color', 'opacity', 'label', 'value'],
    defaults: {
      intensity: 3,
      duration: 2.6,
      startTime: 0.6,
      speed: 1,
      direction: 'up',
      easing: 'expo-out',
      color: '#f59e0b',
      opacity: 0.96,
      label: '当前主峰海拔',
      value: '5175 m'
    },
    previewLoopDuration: 3.4
  },
  {
    id: 'I02',
    category: 'infographics',
    name: '产品卡片',
    englishName: 'Floating Feature Card',
    purpose: '在画面一侧优雅弹出毛玻璃信息卡片，清晰展示装备名称、地点或产品卖点。',
    scenarios: ['户外装备介绍', '好物测评标注', '旅行打卡地点卡'],
    tags: ['信息', '卡片', '产品', '测评', '弹窗'],
    supportStatus: 'page',
    supportNote: '封装为标准 DOM 结构 window.film 页，支持在 OpenFilm Studio 直接点选改字改色。',
    openfilmMapping: {
      mode: 'overlay-page',
      target: 'overlays',
      mechanism: 'window.film 玻璃质感 DOM 信息卡页 + 弹性入场'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'direction', 'easing', 'color', 'opacity', 'label', 'value'],
    directionOptions: ['left', 'right', 'up', 'down'],
    defaults: {
      intensity: 3,
      duration: 3.4,
      startTime: 0.5,
      speed: 1,
      direction: 'left',
      easing: 'spring',
      color: '#22d3ee',
      opacity: 0.95,
      label: '萨武神山 · 主峰',
      value: '四川阿坝 · 5175M · 冲顶成功'
    },
    previewLoopDuration: 3.8
  },
  {
    id: 'I03',
    category: 'infographics',
    name: '进度条动画',
    englishName: 'Timeline Progress Bar',
    purpose: '直观呈现章节进度、爬升比例或任务完成度，让观众对节奏一目了然。',
    scenarios: ['长视频章节导航', '登山海拔进度条', '步骤教程进度'],
    tags: ['信息', '进度条', '章节', '指示器', '结构'],
    supportStatus: 'page',
    supportNote: '封装为透明 window.film 进度条叠加页，按时间精确映射完成百分比。',
    openfilmMapping: {
      mode: 'overlay-page',
      target: 'overlays',
      mechanism: 'window.film frame(t) 精确进度条宽度与里程碑点亮'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'direction', 'easing', 'color', 'opacity', 'label'],
    directionOptions: ['right', 'left'],
    defaults: {
      intensity: 3,
      duration: 4.0,
      startTime: 0,
      speed: 1,
      direction: 'right',
      easing: 'ease-out',
      color: '#f59e0b',
      opacity: 0.95,
      label: '冲顶进度 · 03 冰川雪坡'
    },
    previewLoopDuration: 3.6
  },
  {
    id: 'I04',
    category: 'infographics',
    name: '图表动画',
    englishName: 'Animated Data Chart',
    purpose: '用柱状图/海拔曲线从基线顺滑生长，将枯燥数据转化为易懂的动态视觉图表。',
    scenarios: ['海拔爬升曲线', '性能/价格对比', '财经科普图表'],
    tags: ['信息', '图表', '柱状图', '数据可视化', '增长'],
    supportStatus: 'page',
    supportNote: '封装为透明 window.film SVG/Canvas 图表页，严格遵循 frame(t) 确定性绘帧。',
    openfilmMapping: {
      mode: 'overlay-page',
      target: 'overlays',
      mechanism: 'window.film frame(t) 阶梯生长柱状/折线图表页'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'easing', 'color', 'opacity', 'label'],
    defaults: {
      intensity: 3,
      duration: 3.2,
      startTime: 0.5,
      speed: 1,
      direction: 'up',
      easing: 'expo-out',
      color: '#22d3ee',
      opacity: 0.95,
      label: '行程每日海拔 (m)'
    },
    previewLoopDuration: 3.6
  },
  {
    id: 'I05',
    category: 'infographics',
    name: '重点标注框',
    englishName: 'Callout Focus Box',
    purpose: '在画面指定目标周围动态绘出精准线框与指引标签，清晰圈出讲解细节。',
    scenarios: ['画面细节圈点', '软件界面教学', '景点/地标标注'],
    tags: ['信息', '标注框', '圈选', '指引线', '教学'],
    supportStatus: 'page',
    supportNote: '结合 OpenFilm SVG 路径描边绘制思路封装为透明 window.film 标注页。',
    openfilmMapping: {
      mode: 'overlay-page',
      target: 'overlays',
      mechanism: 'window.film SVG 动态描边框 + 引线标签页'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'direction', 'easing', 'color', 'opacity', 'label'],
    directionOptions: ['right', 'left', 'up', 'down'],
    defaults: {
      intensity: 3,
      duration: 2.8,
      startTime: 0.5,
      speed: 1,
      direction: 'right',
      easing: 'expo-out',
      color: '#f59e0b',
      opacity: 1,
      label: '海拔 5175M 登顶路标'
    },
    previewLoopDuration: 3.4
  }
];
