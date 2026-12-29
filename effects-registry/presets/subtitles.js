export const SUBTITLE_EFFECTS = [
  {
    id: 'S01',
    category: 'subtitles',
    name: '逐字高亮',
    englishName: 'Word-by-Word Highlight',
    purpose: '跟随播报节奏逐字点亮当前读到的文字，强化听觉与视觉同步。',
    scenarios: ['口播讲解', '旅行 Vlog 旁白', '知识科普短视频'],
    tags: ['字幕', '卡拉OK', '高亮', '口播', '节奏'],
    supportStatus: 'native',
    supportNote: '同时支持 OpenFilm WebVTT :past/:future 字幕轨与透明 window.film 精确叠加页。',
    openfilmMapping: {
      mode: 'overlay-page',
      target: 'overlays',
      mechanism: 'WebVTT 逐字时间戳样式 + window.film frame(t) 透明字幕页'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'easing', 'color', 'opacity', 'text'],
    defaults: {
      intensity: 3,
      duration: 3.2,
      startTime: 0.4,
      speed: 1,
      direction: 'right',
      easing: 'ease-out',
      color: '#f59e0b',
      opacity: 1,
      text: '海拔 5175 米 · 我们登顶萨武神山'
    },
    previewLoopDuration: 3.6
  },
  {
    id: 'S02',
    category: 'subtitles',
    name: '关键词弹性放大',
    englishName: 'Keyword Spring Pop',
    purpose: '让句子中的核心关键词以果冻回弹感放大并变色，一眼抓住观众注意力。',
    scenarios: ['卖点强调', '观点金句', '高光时刻标题'],
    tags: ['字幕', '关键词', '弹性', '放大', '强调'],
    supportStatus: 'native',
    supportNote: '对应 OpenFilm overrides runs 样式分段 + 弹性缩放 @keyframes / window.film 页。',
    openfilmMapping: {
      mode: 'overlay-page',
      target: 'overlays',
      mechanism: 'overrides.runs 关键词着色 + spring 曲线 scale 关键帧页'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'direction', 'easing', 'color', 'opacity', 'text', 'keyword'],
    directionOptions: ['up', 'down', 'in'],
    defaults: {
      intensity: 3,
      duration: 2.8,
      startTime: 0.5,
      speed: 1,
      direction: 'up',
      easing: 'spring',
      color: '#f59e0b',
      opacity: 1,
      text: '穿越云海抵达 5175 米 主峰',
      keyword: '5175 米'
    },
    previewLoopDuration: 3.2
  },
  {
    id: 'S03',
    category: 'subtitles',
    name: '打字机动画',
    englishName: 'Typewriter Reveal',
    purpose: '模拟键盘逐字敲击并伴随闪烁光标，营造记录感、纪实感或极客氛围。',
    scenarios: ['地点/时间标注', '科技产品开场', '旅行日记章节页'],
    tags: ['字幕', '打字机', '光标', '纪实', '极客'],
    supportStatus: 'page',
    supportNote: '通过确定性 window.film frame(t) 字符步进封装，确保逐帧渲染无漂移。',
    openfilmMapping: {
      mode: 'overlay-page',
      target: 'overlays',
      mechanism: 'window.film frame(t) 确定性字符截取 + 光标脉冲'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'easing', 'color', 'opacity', 'text'],
    defaults: {
      intensity: 3,
      duration: 2.8,
      startTime: 0.3,
      speed: 1,
      direction: 'right',
      easing: 'linear',
      color: '#22d3ee',
      opacity: 1,
      text: 'DAY 04 // SAWU SHENSHAN 5175M'
    },
    previewLoopDuration: 3.4
  },
  {
    id: 'S04',
    category: 'subtitles',
    name: '字幕滑入',
    englishName: 'Clean Slide-In',
    purpose: '让字幕沿遮罩边界顺滑推入并停稳，是最百搭、专业感极强的现代字幕入场。',
    scenarios: ['采访人名条', '章节小标题', '通用信息字幕'],
    tags: ['字幕', '滑入', '遮罩', '极简', '百搭'],
    supportStatus: 'native',
    supportNote: '使用 OpenFilm 标准 translate + opacity @keyframes 配合裁剪边界实现。',
    openfilmMapping: {
      mode: 'overlay-page',
      target: 'overlays',
      mechanism: 'film.html @keyframes translate/opacity + 裁剪容器页'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'direction', 'easing', 'color', 'opacity', 'text'],
    directionOptions: ['up', 'down', 'left', 'right'],
    defaults: {
      intensity: 3,
      duration: 2.6,
      startTime: 0.3,
      speed: 1,
      direction: 'up',
      easing: 'expo-out',
      color: '#f8fafc',
      opacity: 1,
      text: '日落时分的海岸线 · 慢下来看世界'
    },
    previewLoopDuration: 3.2
  },
  {
    id: 'S05',
    category: 'subtitles',
    name: '文字模糊渐显',
    englishName: 'Cinematic Blur Reveal',
    purpose: '文字由失焦光斑缓缓合焦并微幅舒展，带来高级电影片头质感。',
    scenarios: ['电影感开场白', '情绪独白', '结尾致谢字幕'],
    tags: ['字幕', '模糊', '渐显', '电影感', '情绪'],
    supportStatus: 'native',
    supportNote: '直接映射 OpenFilm 原生 --fx-blur 与 opacity 关键帧过渡。',
    openfilmMapping: {
      mode: 'overlay-page',
      target: 'overlays',
      mechanism: 'OpenFilm --fx-blur 滤镜关键帧 + letter-spacing 舒展'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'easing', 'color', 'opacity', 'text'],
    defaults: {
      intensity: 3,
      duration: 3.0,
      startTime: 0.4,
      speed: 1,
      direction: 'in',
      easing: 'ease-in-out',
      color: '#e2e8f0',
      opacity: 1,
      text: '风声退去之后，只剩下雪山与光'
    },
    previewLoopDuration: 3.5
  }
];
