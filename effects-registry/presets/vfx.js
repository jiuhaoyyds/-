export const VFX_EFFECTS = [
  {
    id: 'V01',
    category: 'vfx',
    name: '柔和光晕',
    englishName: 'Soft Halation Glow',
    purpose: '为画面高光区域镀上一层温柔的电影柔光滤镜（类似黑柔 1/4），提升氛围与通透度。',
    scenarios: ['日落逆光镜头', '雪山圣光氛围', '温馨回忆片段'],
    tags: ['特效', '光晕', '黑柔', '逆光', '氛围'],
    supportStatus: 'native',
    supportNote: '结合 OpenFilm 原生 --fx-glow 与 mix-blend-mode: screen 柔光叠加层。',
    openfilmMapping: {
      mode: 'overlay-page',
      target: 'overlays',
      mechanism: '片段 --fx-glow 滤镜 + screen 混合柔光光斑页'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'easing', 'color', 'opacity'],
    defaults: {
      intensity: 3,
      duration: 4.5,
      startTime: 0,
      speed: 1,
      direction: 'in',
      easing: 'ease-in-out',
      color: '#fbbf24',
      opacity: 0.65
    },
    previewLoopDuration: 3.6
  },
  {
    id: 'V02',
    category: 'vfx',
    name: '局部聚焦',
    englishName: 'Spotlight Vignette Focus',
    purpose: '压暗并柔化画面四周边缘，把视线自然聚拢到画面核心区域。',
    scenarios: ['引导观众看重点', '人物情绪特写', '屏幕操作演示'],
    tags: ['特效', '聚焦', '暗角', '聚光灯', '引导'],
    supportStatus: 'native',
    supportNote: '直接映射 OpenFilm 原生 --of-vignette 与径向遮罩叠加页。',
    openfilmMapping: {
      mode: 'overlay-page',
      target: 'overlays',
      mechanism: 'OpenFilm --of-vignette + 径向聚光暗角 window.film 页'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'easing', 'color', 'opacity'],
    defaults: {
      intensity: 3,
      duration: 4.5,
      startTime: 0,
      speed: 1,
      direction: 'in',
      easing: 'ease-out',
      color: '#090d16',
      opacity: 0.8
    },
    previewLoopDuration: 3.4
  },
  {
    id: 'V03',
    category: 'vfx',
    name: '背景虚化',
    englishName: 'Shallow Depth Bokeh',
    purpose: '保留前景人物或主体清晰锐利，同时虚化后景杂乱环境，模拟大光圈镜头景深。',
    scenarios: ['人像口播突出', '竖屏素材横屏铺底', '重点产品展示'],
    tags: ['特效', '虚化', '大光圈', '景深', '人像'],
    supportStatus: 'partial',
    supportNote: '竖屏铺底可直接用 OpenFilm 原生 --of-fill: blur；人像主体分离需启用本地抠像 --of-cutout: 1 + 背景轨 --fx-blur。',
    openfilmMapping: {
      mode: 'clip-css',
      target: 'footage',
      mechanism: '背景轨 --fx-blur + 前景主体 --of-cutout: 1（或 --of-fill: blur）'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'easing', 'opacity'],
    defaults: {
      intensity: 3,
      duration: 4.5,
      startTime: 0,
      speed: 1,
      direction: 'in',
      easing: 'ease-out',
      opacity: 1
    },
    previewLoopDuration: 3.6
  },
  {
    id: 'V04',
    category: 'vfx',
    name: '运动模糊',
    englishName: 'Directional Motion Blur',
    purpose: '在画面快速移动时加入真实的相机快门拖影，让高速动作更丝滑、更具冲击力。',
    scenarios: ['快速运镜/甩镜', '延时加速画面', '动感开场卡点'],
    tags: ['特效', '运动模糊', '拖影', '速度感', '快门'],
    supportStatus: 'native',
    supportNote: '视频片段原生支持 OpenFilm --of-motion-blur: 1-100 与 --blur 多采样渲染；图片动效辅以方向模糊残影。',
    openfilmMapping: {
      mode: 'clip-css',
      target: 'footage',
      mechanism: 'OpenFilm 原生 --of-motion-blur (1-100) + 动效模糊关键帧'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'direction', 'easing', 'opacity'],
    directionOptions: ['right', 'left', 'up', 'down'],
    defaults: {
      intensity: 3,
      duration: 2.2,
      startTime: 0.2,
      speed: 1.4,
      direction: 'right',
      easing: 'expo-out',
      opacity: 1
    },
    previewLoopDuration: 3.0
  },
  {
    id: 'V05',
    category: 'vfx',
    name: '粒子动画',
    englishName: 'Floating Atmospheric Particles',
    purpose: '叠加缓缓飘浮的微光尘埃或雪粒光点，让静态空镜立刻充满空气感与层次。',
    scenarios: ['雪山/逆光氛围强化', '科技发布会背景', '标题片头点缀'],
    tags: ['特效', '粒子', '雪花', '浮尘', '氛围感'],
    supportStatus: 'page',
    supportNote: '以确定性伪随机种子封装为透明 window.film Canvas 叠加页（支持 data-openfilm-loop），任意时刻回放完全一致。',
    openfilmMapping: {
      mode: 'overlay-page',
      target: 'overlays',
      mechanism: '确定性 window.film Canvas 粒子叠加页 (data-openfilm-loop)'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'direction', 'color', 'opacity'],
    directionOptions: ['up', 'down', 'right', 'left'],
    defaults: {
      intensity: 3,
      duration: 6.0,
      startTime: 0,
      speed: 1,
      direction: 'up',
      easing: 'linear',
      color: '#fde68a',
      opacity: 0.82
    },
    previewLoopDuration: 4.0
  }
];
