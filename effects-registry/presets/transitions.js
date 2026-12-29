export const TRANSITION_EFFECTS = [
  {
    id: 'T01',
    category: 'transitions',
    name: '交叉渐隐',
    englishName: 'Cross Dissolve',
    purpose: '前一个画面柔和淡出的同时后一个画面自然浮现，过渡温润、毫无生硬跳切感。',
    scenarios: ['舒缓旅行回忆', '时间流逝表达', '纪录片氛围衔接'],
    tags: ['转场', '叠化', '淡入淡出', '柔和', '经典'],
    supportStatus: 'native',
    supportNote: '100% 遵循 OpenFilm SPEC.md 标准 data-link 双轨切分 + overrides fade 叠化。',
    openfilmMapping: {
      mode: 'transition-track',
      target: 'transitions',
      mechanism: 'OpenFilm 标准 data-link 双轨叠化 + overrides: [{"fade":[d,0]}]'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'easing', 'opacity'],
    defaults: {
      intensity: 3,
      duration: 0.9,
      startTime: 4.5,
      speed: 1,
      direction: 'in',
      easing: 'ease-in-out',
      opacity: 1
    },
    previewLoopDuration: 3.4
  },
  {
    id: 'T02',
    category: 'transitions',
    name: '模糊滑动',
    englishName: 'Whip Blur Slide',
    purpose: '画面高速横扫/纵扫并伴随动态模糊，像摄影师快速甩镜般衔接下一场景。',
    scenarios: ['动感 Vlog 转场', '快节奏地点切换', '产品多角度切换'],
    tags: ['转场', '甩镜', '滑动', '模糊', '动感'],
    supportStatus: 'native',
    supportNote: 'OpenFilm 双轨 translate 滑移 + 原生 --fx-blur 关键帧峰值同步。',
    openfilmMapping: {
      mode: 'transition-track',
      target: 'transitions',
      mechanism: '双轨 @keyframes translate + --fx-blur 峰值同步'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'direction', 'easing', 'opacity'],
    directionOptions: ['left', 'right', 'up', 'down'],
    defaults: {
      intensity: 3,
      duration: 0.65,
      startTime: 4.5,
      speed: 1,
      direction: 'left',
      easing: 'expo-out',
      opacity: 1
    },
    previewLoopDuration: 3.2
  },
  {
    id: 'T03',
    category: 'transitions',
    name: '遮罩揭示',
    englishName: 'Mask Wipe Reveal',
    purpose: '用干净利落的几何边界或光带扫过屏幕，像拉开幕布一样揭开下一画面。',
    scenarios: ['前后对比展示', '高级商业片章节切换', '科技感转场'],
    tags: ['转场', '遮罩', '擦除', '揭示', '高级感'],
    supportStatus: 'native',
    supportNote: '使用 OpenFilm 支持的 clip-path / --mask-x/--mask-w 关键帧动态揭示。',
    openfilmMapping: {
      mode: 'transition-track',
      target: 'transitions',
      mechanism: '双轨叠层 + clip-path / --mask-* 动态边界 + 边缘色线'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'direction', 'easing', 'color', 'opacity'],
    directionOptions: ['right', 'left', 'up', 'down', 'in'],
    defaults: {
      intensity: 3,
      duration: 0.85,
      startTime: 4.5,
      speed: 1,
      direction: 'right',
      easing: 'expo-out',
      color: '#f59e0b',
      opacity: 1
    },
    previewLoopDuration: 3.4
  },
  {
    id: 'T04',
    category: 'transitions',
    name: '缩放转场',
    englishName: 'Zoom Through Transition',
    purpose: '前镜头急速冲入放大，紧接着后镜头顺势承接放大落稳，极具冲击力。',
    scenarios: ['音乐高潮切镜', '穿越空间感', '运动/户外大片'],
    tags: ['转场', '缩放', '冲刺', '冲击力', '节奏'],
    supportStatus: 'native',
    supportNote: 'OpenFilm 出入片段联动 scale + --fx-blur + opacity 关键帧实现。',
    openfilmMapping: {
      mode: 'transition-track',
      target: 'transitions',
      mechanism: '出镜冲刺 scale/blur + 入镜承接 scale/fade 双轨联动'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'direction', 'easing', 'opacity'],
    directionOptions: ['in', 'out'],
    defaults: {
      intensity: 3,
      duration: 0.7,
      startTime: 4.5,
      speed: 1,
      direction: 'in',
      easing: 'expo-out',
      opacity: 1
    },
    previewLoopDuration: 3.2
  },
  {
    id: 'T05',
    category: 'transitions',
    name: '匹配剪辑',
    englishName: 'Match Cut Bridge',
    purpose: '通过统一的视觉焦点、圆心或构图轴线对齐两段画面，一气呵成完成跨场景衔接。',
    scenarios: ['太阳/圆形物体衔接', '人物同动作跨地点', '叙事呼应镜头'],
    tags: ['转场', '匹配剪辑', '焦点对齐', '电影语言', '无缝'],
    supportStatus: 'partial',
    supportNote: '提供锚点对齐缩放与快切过渡模板；真正语义级的跨镜头匹配需要用户挑选具备相似构图/主体的前后两段素材。',
    openfilmMapping: {
      mode: 'transition-track',
      target: 'transitions',
      mechanism: '双镜头同锚点(--fx-ax/--fx-ay)对齐缩放 + 焦点辅助闪切'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'easing', 'color', 'opacity'],
    defaults: {
      intensity: 3,
      duration: 0.6,
      startTime: 4.5,
      speed: 1,
      direction: 'in',
      easing: 'ease-in-out',
      color: '#22d3ee',
      opacity: 1
    },
    previewLoopDuration: 3.4
  }
];
