export const CAMERA_EFFECTS = [
  {
    id: 'C01',
    category: 'camera',
    name: '缓慢推进',
    englishName: 'Slow Push In',
    purpose: '镜头平稳向前靠近主体，把静态照片或定机位画面变成有呼吸感的电影镜头。',
    scenarios: ['风景照动态化', '人物特写情绪递进', '开场建立镜头'],
    tags: ['运镜', '推进', 'KenBurns', '电影感', '缓慢'],
    supportStatus: 'native',
    supportNote: '直接写入 OpenFilm film.html 片段 @keyframes scale 动画，零损耗矢量变换。',
    openfilmMapping: {
      mode: 'clip-css',
      target: 'footage',
      mechanism: 'film.html @keyframes scale(1 -> 1+delta) + --fx-ax/--fx-ay 锚点'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'easing', 'opacity'],
    defaults: {
      intensity: 2,
      duration: 4.5,
      startTime: 0,
      speed: 1,
      direction: 'in',
      easing: 'ease-in-out',
      opacity: 1
    },
    previewLoopDuration: 4.0
  },
  {
    id: 'C02',
    category: 'camera',
    name: '缓慢拉远',
    englishName: 'Slow Pull Out',
    purpose: '镜头从近景稳步后退，逐步揭示更宏大的环境与空间全貌。',
    scenarios: ['展现雪山/海岸全景', '结尾告别镜头', '叙事留白'],
    tags: ['运镜', '拉远', '全景', '结尾', '呼吸感'],
    supportStatus: 'native',
    supportNote: '直接写入 OpenFilm film.html 片段 @keyframes scale 由大回落至 1.0。',
    openfilmMapping: {
      mode: 'clip-css',
      target: 'footage',
      mechanism: 'film.html @keyframes scale(1+delta -> 1)'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'easing', 'opacity'],
    defaults: {
      intensity: 2,
      duration: 4.5,
      startTime: 0,
      speed: 1,
      direction: 'out',
      easing: 'ease-out',
      opacity: 1
    },
    previewLoopDuration: 4.0
  },
  {
    id: 'C03',
    category: 'camera',
    name: '左右平移',
    englishName: 'Horizontal Pan',
    purpose: '镜头沿水平方向平稳横移，自然浏览宽幅风光或串联画面左右元素。',
    scenarios: ['宽幅地平线风景', '建筑空间巡览', '多元素对比画面'],
    tags: ['运镜', '平移', '横移', '航拍感', '风景'],
    supportStatus: 'native',
    supportNote: 'OpenFilm film.html 自动预留安全缩放余量 + translate X 平移，避免黑边。',
    openfilmMapping: {
      mode: 'clip-css',
      target: 'footage',
      mechanism: 'film.html @keyframes scale(安全余量) + translate X 轴平移'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'direction', 'easing', 'opacity'],
    directionOptions: ['left', 'right'],
    defaults: {
      intensity: 3,
      duration: 4.5,
      startTime: 0,
      speed: 1,
      direction: 'right',
      easing: 'ease-in-out',
      opacity: 1
    },
    previewLoopDuration: 4.0
  },
  {
    id: 'C04',
    category: 'camera',
    name: '快速局部放大',
    englishName: 'Punch-In Zoom',
    purpose: '在关键瞬间迅猛推近画面局部，制造强节奏重音或突出细节爆点。',
    scenarios: ['卡点重音', '表情/动作特写', '产品细节强调'],
    tags: ['运镜', '急推', '放大', '卡点', '重点'],
    supportStatus: 'native',
    supportNote: 'OpenFilm @keyframes 使用高爆发曲线驱动 scale 与 translate 锚点急推。',
    openfilmMapping: {
      mode: 'clip-css',
      target: 'footage',
      mechanism: 'film.html @keyframes 爆发曲线 scale + translate 锚点'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'direction', 'easing', 'opacity'],
    directionOptions: ['in', 'up', 'left', 'right'],
    defaults: {
      intensity: 3,
      duration: 1.4,
      startTime: 0.4,
      speed: 1.2,
      direction: 'in',
      easing: 'expo-out',
      opacity: 1
    },
    previewLoopDuration: 3.0
  },
  {
    id: 'C05',
    category: 'camera',
    name: '视差运动',
    englishName: '2.5D Parallax Depth',
    purpose: '让前景主体与背景远景以不同速度错位移动，赋予平面照片立体景深感。',
    scenarios: ['照片变 2.5D 动态海报', '人物与远山分离', '片头空间感营造'],
    tags: ['运镜', '视差', '2.5D', '景深', '立体'],
    supportStatus: 'partial',
    supportNote: '自制多图层直接原生支持；单张实拍图/视频在 OpenFilm 中需启用 --of-cutout 本地主体抠像拆分前景与背景双轨。',
    openfilmMapping: {
      mode: 'clip-css',
      target: 'footage',
      mechanism: '双轨前景(--of-cutout: 1)与背景错速 translate/scale 动画'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'direction', 'easing', 'opacity'],
    directionOptions: ['right', 'left', 'up', 'down'],
    defaults: {
      intensity: 3,
      duration: 4.5,
      startTime: 0,
      speed: 1,
      direction: 'right',
      easing: 'ease-in-out',
      opacity: 1
    },
    previewLoopDuration: 4.0
  }
];
