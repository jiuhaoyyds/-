export const AUDIO_EFFECTS = [
  {
    id: 'A01',
    category: 'audio',
    name: '音量淡入淡出',
    englishName: 'Audio Fade In & Out',
    purpose: '让音乐或人声在开头平滑渐强、结尾自然渐弱，消除突兀的起停断层。',
    scenarios: ['片头音乐进入', '片尾自然收束', '段落切换过渡'],
    tags: ['音频', '淡入', '淡出', '平滑', '基础'],
    supportStatus: 'native',
    supportNote: '100% 对应 OpenFilm 原生 <audio>/<video> overrides: [{"fade":[in,out]}]，不重编码音频文件。',
    openfilmMapping: {
      mode: 'audio-override',
      target: 'music',
      mechanism: 'OpenFilm overrides: [{"fade": [inSec, outSec]}]'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'direction', 'easing', 'color', 'opacity'],
    directionOptions: ['both', 'in', 'out'],
    defaults: {
      intensity: 3,
      duration: 1.5,
      startTime: 0,
      speed: 1,
      direction: 'both',
      easing: 'ease-in-out',
      color: '#34d399',
      opacity: 1
    },
    previewLoopDuration: 3.6
  },
  {
    id: 'A02',
    category: 'audio',
    name: '人声突出',
    englishName: 'Vocal Clarity Enhance',
    purpose: '自动降噪并微调中高频清晰度，让人声口播从环境音中清晰跳脱出来。',
    scenarios: ['户外迎风口播', '室内收音发闷', '人物采访配音'],
    tags: ['音频', '人声', '降噪', '清晰', '口播'],
    supportStatus: 'native',
    supportNote: '直接写入 OpenFilm 原生 overrides audio.enhance / denoise / eq 与 data-sound-role="voice"。',
    openfilmMapping: {
      mode: 'audio-override',
      target: 'voice',
      mechanism: 'OpenFilm overrides.audio: { enhance, denoise, eq } + data-sound-role="voice"'
    },
    applicableParams: ['intensity', 'startTime', 'color', 'opacity'],
    defaults: {
      intensity: 3,
      duration: 4.5,
      startTime: 0,
      speed: 1,
      direction: 'in',
      easing: 'linear',
      color: '#22d3ee',
      opacity: 1
    },
    previewLoopDuration: 3.4
  },
  {
    id: 'A03',
    category: 'audio',
    name: '背景音乐压低',
    englishName: 'Auto Music Ducking',
    purpose: '人声响起时自动把背景音乐柔和压低，说完后再自然回升，保证听感专业不打架。',
    scenarios: ['Vlog 旁白配乐', '教程解说背景音', '播客/纪录片混音'],
    tags: ['音频', '闪避', '压低', 'BGM', '混音'],
    supportStatus: 'native',
    supportNote: '100% 对应 OpenFilm 原生 overrides.audio.duck (1–30 dB) + data-sound-role="music"，无需手绘音量关键帧。',
    openfilmMapping: {
      mode: 'audio-override',
      target: 'music',
      mechanism: 'OpenFilm 原生 overrides.audio.duck (dB) + data-sound-role="music"'
    },
    applicableParams: ['intensity', 'startTime', 'easing', 'color', 'opacity'],
    defaults: {
      intensity: 3,
      duration: 4.5,
      startTime: 0,
      speed: 1,
      direction: 'down',
      easing: 'ease-in-out',
      color: '#f59e0b',
      opacity: 1
    },
    previewLoopDuration: 3.8
  },
  {
    id: 'A04',
    category: 'audio',
    name: '节拍同步',
    englishName: 'Beat-Sync Cut & Pulse',
    purpose: '按音乐鼓点节拍自动对齐切镜时刻与轻微画面脉冲，轻松剪出爽快卡点感。',
    scenarios: ['旅行快剪卡点', '高光集锦混剪', '动感产品展示'],
    tags: ['音频', '卡点', '节拍', 'BPM', '节奏'],
    supportStatus: 'partial',
    supportNote: '遵循 OpenFilm SPEC.md §1 推荐架构，通过预计算节拍文件 assets/beats.json 驱动切点与脉冲页；更换自定义音乐需重新生成 beats.json。',
    openfilmMapping: {
      mode: 'beat-sync',
      target: 'footage',
      mechanism: '读取预计算 assets/beats.json 对齐镜头切点 + 节拍脉冲叠加页'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'color', 'opacity'],
    defaults: {
      intensity: 3,
      duration: 4.0,
      startTime: 0,
      speed: 1,
      direction: 'in',
      easing: 'expo-out',
      color: '#fb7185',
      opacity: 0.9
    },
    previewLoopDuration: 3.2
  },
  {
    id: 'A05',
    category: 'audio',
    name: '转场音效',
    englishName: 'Transition Whoosh SFX',
    purpose: '在镜头切换或文字划入的瞬间精准叠加“咻”声氛围音效，让转场更有质感与临场感。',
    scenarios: ['配合滑入/缩放转场', '弹出信息卡片', '章节标题切入'],
    tags: ['音频', '音效', 'Whoosh', '转场', 'SFX'],
    supportStatus: 'native',
    supportNote: '直接向 OpenFilm 音效轨写入 <audio data-sound-role="sfx" src="assets/sfx-whoosh.wav"> 并精确校准落点时刻。',
    openfilmMapping: {
      mode: 'sfx-clip',
      target: 'sfx',
      mechanism: 'OpenFilm <audio data-sound-role="sfx"> 精准 at 落点 + volume/fade'
    },
    applicableParams: ['intensity', 'duration', 'startTime', 'speed', 'color', 'opacity'],
    defaults: {
      intensity: 3,
      duration: 0.85,
      startTime: 4.1,
      speed: 1,
      direction: 'right',
      easing: 'ease-out',
      color: '#38bdf8',
      opacity: 1
    },
    previewLoopDuration: 3.0
  }
];
