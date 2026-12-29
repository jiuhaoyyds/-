import { SUBTITLE_EFFECTS } from './presets/subtitles.js';
import { CAMERA_EFFECTS } from './presets/camera.js';
import { TRANSITION_EFFECTS } from './presets/transitions.js';
import { VFX_EFFECTS } from './presets/vfx.js';
import { INFOGRAPHIC_EFFECTS } from './presets/infographics.js';
import { AUDIO_EFFECTS } from './presets/audio.js';

export const CATEGORIES = [
  { id: 'all', name: '全部效果', short: 'ALL', prefix: '', desc: '浏览全部可复用视觉与音频预设' },
  { id: 'subtitles', name: '字幕', short: 'S', prefix: 'S', desc: '逐字高亮、关键词强调与电影字幕入场' },
  { id: 'camera', name: '运镜', short: 'C', prefix: 'C', desc: '推拉摇移、急推与 2.5D 景深视差' },
  { id: 'transitions', name: '转场', short: 'T', prefix: 'T', desc: '叠化、甩镜、遮罩揭示与匹配剪辑' },
  { id: 'vfx', name: '视觉特效', short: 'V', prefix: 'V', desc: '光晕、聚焦、虚化、运动模糊与粒子' },
  { id: 'infographics', name: '信息展示', short: 'I', prefix: 'I', desc: '数字滚动、产品卡片、进度条、图表与标注框' },
  { id: 'audio', name: '音频处理', short: 'A', prefix: 'A', desc: '淡入淡出、人声增强、自动闪避、卡点与音效' }
];

export const SUPPORT_META = {
  native: {
    label: 'OpenFilm 原生支持',
    shortLabel: '原生支持',
    tone: 'emerald',
    desc: '直接编译为 OpenFilm 标准 film.html 属性、@keyframes 或 overrides。'
  },
  page: {
    label: 'OpenFilm 页面封装',
    shortLabel: '页面封装',
    tone: 'cyan',
    desc: '封装为确定性 window.film frame(t) 透明叠加页，预览与导出完全一致。'
  },
  partial: {
    label: '条件/辅助支持',
    shortLabel: '条件支持',
    tone: 'amber',
    desc: '支持模板化应用，但部分高级能力依赖主体抠像、节拍数据或指定素材。'
  }
};

export const PARAM_DEFINITIONS = {
  intensity: {
    key: 'intensity',
    label: '效果力度',
    type: 'level',
    min: 1,
    max: 5,
    step: 1,
    unit: '级',
    labels: { 1: '1 · 极轻', 2: '2 · 克制', 3: '3 · 标准', 4: '4 · 强烈', 5: '5 · 极限' }
  },
  duration: {
    key: 'duration',
    label: '动画时长',
    type: 'range',
    min: 0.3,
    max: 6.0,
    step: 0.05,
    unit: 's'
  },
  startTime: {
    key: 'startTime',
    label: '出现时刻',
    type: 'range',
    min: 0,
    max: 10.0,
    step: 0.1,
    unit: 's'
  },
  speed: {
    key: 'speed',
    label: '动画速度',
    type: 'range',
    min: 0.4,
    max: 2.5,
    step: 0.05,
    unit: 'x'
  },
  direction: {
    key: 'direction',
    label: '运动方向',
    type: 'select',
    options: [
      { value: 'right', label: '向右 →' },
      { value: 'left', label: '向左 ←' },
      { value: 'up', label: '向上 ↑' },
      { value: 'down', label: '向下 ↓' },
      { value: 'in', label: '推近 / 放大' },
      { value: 'out', label: '拉远 / 缩小' },
      { value: 'both', label: '首尾双向' }
    ]
  },
  easing: {
    key: 'easing',
    label: '缓动曲线',
    type: 'select',
    options: [
      { value: 'linear', label: '线性匀速 (Linear)' },
      { value: 'ease-out', label: '柔和减速 (Ease Out)' },
      { value: 'ease-in', label: '蓄力加速 (Ease In)' },
      { value: 'ease-in-out', label: '电影丝滑 (Ease In-Out)' },
      { value: 'expo-out', label: '迅猛刹停 (Expo Out)' },
      { value: 'spring', label: '弹性回弹 (Spring)' }
    ]
  },
  color: {
    key: 'color',
    label: '主色调',
    type: 'color',
    swatches: ['#f59e0b', '#22d3ee', '#f8fafc', '#34d399', '#fb7185', '#f97316', '#38bdf8']
  },
  opacity: {
    key: 'opacity',
    label: '透明度',
    type: 'range',
    min: 0.1,
    max: 1,
    step: 0.05,
    unit: '%'
  },
  text: {
    key: 'text',
    label: '示例文案',
    type: 'text',
    placeholder: '输入字幕文案...'
  },
  keyword: {
    key: 'keyword',
    label: '高亮关键词',
    type: 'text',
    placeholder: '需要放大的关键词'
  },
  label: {
    key: 'label',
    label: '主标题 / 标签',
    type: 'text',
    placeholder: '输入标签文本...'
  },
  value: {
    key: 'value',
    label: '数值 / 副标题',
    type: 'text',
    placeholder: '如 5175 m'
  }
};

export const EFFECTS = [
  ...SUBTITLE_EFFECTS,
  ...CAMERA_EFFECTS,
  ...TRANSITION_EFFECTS,
  ...VFX_EFFECTS,
  ...INFOGRAPHIC_EFFECTS,
  ...AUDIO_EFFECTS
];

export const EFFECT_MAP = new Map(EFFECTS.map((e) => [e.id, e]));

/**
 * Plug-in registration hook for scaling smoothly to 200+ effects.
 */
export function registerEffect(preset) {
  if (!preset || !preset.id) throw new Error('Effect preset must include an id');
  const existingIdx = EFFECTS.findIndex((e) => e.id === preset.id);
  if (existingIdx >= 0) {
    EFFECTS[existingIdx] = preset;
  } else {
    EFFECTS.push(preset);
  }
  EFFECT_MAP.set(preset.id, preset);
  return preset;
}

export function getEffectById(id) {
  if (!id) return null;
  return EFFECT_MAP.get(String(id).toUpperCase()) || null;
}

export function resolveParams(effectId, overrides = {}) {
  const effect = getEffectById(effectId);
  if (!effect) return { ...overrides };
  return { ...effect.defaults, ...overrides };
}
