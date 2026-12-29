/**
 * 2026 年度个人视觉大片 (55.100s / 1653 frames @ 30fps / 1920x1080)
 * OpenFilm Protocol 0.1 Single Source of Truth Config
 */
export const FILM_SPEC = {
  title: '2026 年度个人视觉大片',
  duration: 55.1,
  fps: 30,
  totalFrames: 1653,
  width: 1920,
  height: 1080,
  palette: {
    creamYellow: '#ffface',
    softLavender: '#e5d9ff',
    iceBlue: '#c9f2ff',
    warmWhite: '#fffdf3',
    polaroidPaper: '#fffcec'
  },
  fonts: {
    handwriting: {
      family: 'QiGongXingKai',
      localFile: 'assets/fonts/qigong.ttf',
      windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\hf_2026_personal_film\\assets\\fonts\\qigong.ttf'
    },
    serif: {
      family: 'SourceHanSerifCN',
      localFile: 'assets/fonts/serif_cn.otf',
      windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\hf_2026_personal_film\\assets\\fonts\\serif_cn.otf'
    }
  },
  audio: {
    master: {
      localFile: 'assets/audio/music_master.mp3',
      windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\hf_2026_personal_film\\assets\\audio\\music_master.mp3',
      fallbackWav: 'C:\\Users\\jiuha\\Documents\\Codex\\2026年度总结-示例风格\\工程\\music.wav',
      underwaterWindow: [24.67, 26.87]
    }
  }
};

// 永久黑名单（任何同步或编排均强制校验拦截）
export const BLACKLIST_PATTERNS = [
  'E226',        // 竖屏海豚
  '0132_D.MP4',  // 岸边跑入海里
  'E050',        // 岸边跑入海里
  'D0620', 'D0619', 'D0617', 'E211', 'E212', 'E213', 'E214', 'E215', // 湖边陌生女生
  'D0612',       // 云裳谷白衣路人女生
  'D0605', 'E202', // CoCo/HUAWEI 街景
  'D0567', 'E191', // 0 km/h 静止雨车
  'D0632',       // 高铁站拉裤子
  '6027',        // 扛锄头拿刀
  'S046', 'P41', // 背阔肌展示
  'E074', 'E179', 'E180', // 生日蛋糕/敷面膜
  'p050.jpg'     // 全黑废照片
];

export const CHAPTERS = [
  {
    id: 's01_intro',
    name: '01 · 哈达赐福与签名墙',
    start: 0.0,
    end: 2.8,
    sceneFile: 'scenes/s01_intro.html',
    letterbox: true,
    warmLeak: true,
    clips: [
      {
        id: 'c01-hada',
        label: '弯腰接受哈达落肩',
        at: 0.0,
        dur: 1.85,
        inSec: 2.35,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s01_hada.mp4',
        windowsSource: 'D:\\DJaction5prosucai\\6yue3号最近的\\DJI_20260410191332_0075_D.MP4',
        cloudFallback: 'assets/photos/photo-2.jpg'
      },
      {
        id: 'c02-sign',
        label: '哈巴神山签名墙落笔',
        at: 1.85,
        dur: 0.95,
        inSec: 12.75,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s01_sign.mp4',
        windowsSource: 'D:\\DJaction5prosucai\\6yue3号最近的\\DJI_20260410191332_0075_D.MP4',
        cloudFallback: 'assets/photos/photo-1.jpg'
      }
    ],
    lyrics: [
      { id: 'l-future-1', text: '“未”', at: 0.18, dur: 1.65, x: 30, y: 42, size: 156, rotate: -6, color: '#ffface', font: 'handwriting', chalk: true },
      { id: 'l-future-2', text: '“来”', at: 0.36, dur: 1.48, x: 68, y: 50, size: 156, rotate: 5, color: '#fffdf3', font: 'handwriting', chalk: true },
      { id: 'l-sub-1', text: '回头看，我已经走了这么远', at: 0.55, dur: 1.3, x: 50, y: 84, size: 34, rotate: 0, color: '#fffdf3', font: 'serif' },
      { id: 'l-jiayou', text: '加油', at: 1.92, dur: 0.85, x: 74, y: 74, size: 92, rotate: -4, color: '#ffface', font: 'handwriting' }
    ]
  },
  {
    id: 's02_snow_stars',
    name: '02 · 雪山星空',
    start: 2.8,
    end: 5.5,
    sceneFile: 'scenes/s02_snow_stars.html',
    starfield: true,
    clips: [
      {
        id: 'c03-snow',
        label: '红冲锋衣雪山',
        at: 2.8,
        dur: 2.7,
        inSec: 8.35,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s02_snow_red.mp4',
        windowsSource: 'C:\\Users\\jiuha\\Desktop\\共享文件夹\\2026总结\\copy_F6505494-B69F-4AA9-9400-8D951E590EC4.MOV',
        cloudFallback: 'assets/photos/photo-1.jpg'
      }
    ],
    lyrics: [
      { id: 'l-roads', text: '那些走过的路', at: 2.95, dur: 1.35, x: 34, y: 26, size: 68, rotate: -3, color: '#c9f2ff', font: 'handwriting' },
      { id: 'l-stars', text: '星天外～', at: 4.15, dur: 1.3, x: 68, y: 34, size: 96, rotate: 4, color: '#e5d9ff', font: 'handwriting' }
    ]
  },
  {
    id: 's03_polaroid_sea',
    name: '03 · 5张拍立得墙与海面秋千',
    start: 5.5,
    end: 8.7,
    sceneFile: 'scenes/s03_polaroid_sea.html',
    polaroidWall: [
      { id: 'p030', file: 'assets/photos/p030.jpg', windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\recap_2026\\norm_photos\\p030.jpg', cloudFallback: 'assets/photos/photo-2.jpg', x: 50, y: 50, w: 360, rot: -2, delay: 0.12 },
      { id: 'p064', file: 'assets/photos/p064.jpg', windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\recap_2026\\norm_photos\\p064.jpg', cloudFallback: 'assets/photos/photo-7.jpg', x: 20, y: 30, w: 250, rot: -8, delay: 0.24 },
      { id: 'p025', file: 'assets/photos/p025.jpg', windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\recap_2026\\norm_photos\\p025.jpg', cloudFallback: 'assets/photos/photo-6.jpg', x: 80, y: 30, w: 250, rot: 7, delay: 0.34 },
      { id: 'p037', file: 'assets/photos/p037.jpg', windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\recap_2026\\norm_photos\\p037.jpg', cloudFallback: 'assets/photos/photo-8.jpg', x: 22, y: 74, w: 245, rot: 6, delay: 0.44 },
      { id: 'p094', file: 'assets/photos/p094.jpg', windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\recap_2026\\norm_photos\\p094.jpg', cloudFallback: 'assets/photos/photo-10.jpg', x: 78, y: 74, w: 245, rot: -6, delay: 0.54 }
    ],
    clips: [
      {
        id: 'c04-wall-bg',
        label: '暗蓝虚化回忆墙底景',
        at: 5.5,
        dur: 1.75,
        inSec: 0,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s03_station_bg.mp4',
        windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\hf_2026_personal_film\\assets\\clips\\c04_station.mp4',
        cloudFallback: 'assets/photos/photo-7.jpg'
      },
      {
        id: 'c05-swing',
        label: '蓝海木秋千 Live',
        at: 7.25,
        dur: 1.45,
        inSec: 0,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s03_swing.mp4',
        windowsSource: 'C:\\Users\\jiuha\\Desktop\\共享文件夹\\新2026文件夹\\IMG_0312.MOV',
        cloudFallback: 'assets/photos/photo-8.jpg'
      }
    ],
    lyrics: [
      { id: 'l-storm', text: '“暴风雨”', at: 5.68, dur: 1.5, x: 50, y: 17, size: 88, rotate: -2, color: '#c9f2ff', font: 'handwriting' },
      { id: 'l-storm-sub', text: '也要出发', at: 5.9, dur: 1.28, x: 91, y: 50, size: 32, rotate: 0, color: '#fffdf3', font: 'serif', vertical: true },
      { id: 'l-cleanse', text: '“洗净”', at: 7.42, dur: 1.2, x: 28, y: 72, size: 96, rotate: 3, color: '#c9f2ff', font: 'handwriting' }
    ]
  },
  {
    id: 's04_persona_outfit',
    name: '04 · 游艇、射箭三联、赏舞与集中变装',
    start: 8.7,
    end: 16.6,
    sceneFile: 'scenes/s04_persona_outfit.html',
    triptychWindows: [
      { start: 10.1, end: 12.1, label: '射箭三联屏' },
      { start: 13.9, end: 15.1, label: '竖屏三联屏手掌遮镜' }
    ],
    clips: [
      {
        id: 'c06-yacht',
        label: '游艇海面视角',
        at: 8.7,
        dur: 1.4,
        inSec: 0,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s04_yacht.mp4',
        windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\hf_2026_personal_film\\assets\\clips\\c06_yacht.mp4',
        cloudFallback: 'assets/photos/photo-6.jpg'
      },
      {
        id: 'c07-archery',
        label: '射箭三联屏',
        at: 10.1,
        dur: 2.0,
        inSec: 0,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s04_archery.mp4',
        windowsSource: 'C:\\Users\\jiuha\\Desktop\\共享文件夹\\2026总结\\IMG_3606.MOV',
        cloudFallback: 'assets/photos/photo-5.jpg'
      },
      {
        id: 'c08-dance',
        label: '赏舞与捧杯（裁底 14% 去 DJI 水印）',
        at: 12.1,
        dur: 1.8,
        inSec: 8.8,
        speed: 1,
        cropBottom: 0.14,
        isEgypt: false,
        localFile: 'assets/clips/s04_dance.mp4',
        windowsSource: 'C:\\Users\\jiuha\\Downloads\\赏舞.mp4',
        cloudFallback: 'assets/photos/photo-3.jpg'
      },
      {
        id: 'c09-hand-wipe',
        label: '竖屏三联屏手掌遮镜变装',
        at: 13.9,
        dur: 1.2,
        inSec: 3.55,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s04_outfit_wipe.mp4',
        windowsSource: 'C:\\Users\\jiuha\\Desktop\\共享文件夹\\2026总结\\copy_EC9B0B30-7A5B-4CEF-B303-48A3DFB16F98.MOV',
        cloudFallback: 'assets/photos/photo-4.jpg'
      },
      {
        id: 'c10-turn-1',
        label: 'D0455/D0456/D0457 连续转身亮相',
        at: 15.1,
        dur: 1.5,
        inSec: 0,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s04_turn_combo.mp4',
        windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\hf_2026_personal_film\\assets\\clips\\c10_turn.mp4',
        cloudFallback: 'assets/photos/photo-5.jpg'
      }
    ],
    lyrics: [
      { id: 'l-smile', text: '“对” 着镜头笑', at: 8.85, dur: 1.2, x: 30, y: 76, size: 74, rotate: -3, color: '#ffface', font: 'handwriting' },
      { id: 'l-world', text: '“世界” 无限热爱', at: 10.25, dur: 1.75, x: 50, y: 20, size: 84, rotate: 2, color: '#fffdf3', font: 'handwriting' },
      { id: 'l-hold', text: '“不住”', at: 12.25, dur: 1.5, x: 74, y: 72, size: 96, rotate: -4, color: '#e5d9ff', font: 'handwriting' },
      { id: 'l-eyes', text: '“双眼”', at: 15.2, dur: 1.35, x: 50, y: 76, size: 108, rotate: 3, color: '#ffface', font: 'handwriting' }
    ]
  },
  {
    id: 's05_drift_raft',
    name: '05 · 雨夜宝马漂移、激流漂流与撕纸转场',
    start: 16.6,
    end: 22.07,
    sceneFile: 'scenes/s05_drift_raft.html',
    tearTransition: [21.55, 22.07],
    clips: [
      {
        id: 'c11-bmw-1',
        label: '雨夜宝马漂移 A',
        at: 16.6,
        dur: 2.0,
        inSec: 43.2,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s05_bmw_1.mp4',
        windowsSource: 'D:\\DJaction5prosucai\\6yue3号最近的\\DJI_20261001210626_0568_D.MP4',
        cloudFallback: 'assets/photos/photo-5.jpg'
      },
      {
        id: 'c12-bmw-2',
        label: '雨夜宝马漂移 B',
        at: 18.6,
        dur: 2.0,
        inSec: 46.2,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s05_bmw_2.mp4',
        windowsSource: 'D:\\DJaction5prosucai\\6yue3号最近的\\DJI_20261001211125_0569_D.MP4',
        cloudFallback: 'assets/photos/photo-6.jpg'
      },
      {
        id: 'c13-raft',
        label: '激流漂流水花',
        at: 20.6,
        dur: 1.47,
        inSec: 5.8,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s05_rafting.mp4',
        windowsSource: 'C:\\Users\\jiuha\\Downloads\\漂移.mp4',
        cloudFallback: 'assets/photos/photo-7.jpg'
      }
    ],
    lyrics: [
      { id: 'l-wind', text: '“像” 风吹过了夜色', at: 16.75, dur: 1.8, x: 32, y: 24, size: 78, rotate: -4, color: '#c9f2ff', font: 'handwriting' },
      { id: 'l-road', text: '“我” 在路上', at: 18.75, dur: 1.75, x: 70, y: 76, size: 88, rotate: 3, color: '#ffface', font: 'handwriting' },
      { id: 'l-here', text: '“在这”', at: 20.75, dur: 1.15, x: 50, y: 50, size: 112, rotate: -3, color: '#fffdf3', font: 'handwriting' }
    ]
  },
  {
    id: 's06_jump_underwater',
    name: '06 · 船上跳海慢动作、四角拍立得与入水低通',
    start: 22.07,
    end: 28.03,
    sceneFile: 'scenes/s06_jump_underwater.html',
    cornerPolaroids: [
      { id: 'p011', file: 'assets/photos/p011.jpg', windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\recap_2026\\norm_photos\\p011.jpg', cloudFallback: 'assets/photos/photo-1.jpg', x: 12, y: 22, w: 220, rot: -9 },
      { id: 'p008', file: 'assets/photos/p008.jpg', windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\recap_2026\\norm_photos\\p008.jpg', cloudFallback: 'assets/photos/photo-6.jpg', x: 88, y: 22, w: 220, rot: 8 },
      { id: 'p057', file: 'assets/photos/p057.jpg', windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\recap_2026\\norm_photos\\p057.jpg', cloudFallback: 'assets/photos/photo-8.jpg', x: 12, y: 78, w: 220, rot: 7 },
      { id: 'p093', file: 'assets/photos/p093.jpg', windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\recap_2026\\norm_photos\\p093.jpg', cloudFallback: 'assets/photos/photo-10.jpg', x: 88, y: 78, w: 220, rot: -7 }
    ],
    underwaterRange: [24.67, 26.87],
    letterboxTail: [26.87, 28.03],
    clips: [
      {
        id: 'c14-jump',
        label: '船上跳海慢动作 (0.64x)',
        at: 22.07,
        dur: 2.6,
        inSec: 12.6,
        speed: 0.64,
        isEgypt: true,
        localFile: 'assets/clips/s06_boat_jump.mp4',
        windowsSource: 'D:\\DJaction5prosucai\\埃及\\DJI_20260622133403_0360_D.MP4',
        cloudFallback: 'assets/photos/photo-7.jpg'
      },
      {
        id: 'c15-splash',
        label: '游艇入水瞬间',
        at: 24.67,
        dur: 0.7,
        inSec: 0.85,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s06_splash.mp4',
        windowsSource: 'C:\\Users\\jiuha\\Desktop\\共享文件夹\\2026总结\\copy_F0C94760-51AB-49EB-BF1C-D16D7162D5BD.MOV',
        cloudFallback: 'assets/photos/photo-8.jpg'
      },
      {
        id: 'c16-bubbles',
        label: '水下气泡（音频 540Hz 低通闷响）',
        at: 25.37,
        dur: 1.5,
        inSec: 15.53,
        speed: 1,
        isEgypt: true,
        localFile: 'assets/clips/s06_bubbles.mp4',
        windowsSource: 'D:\\DJaction5prosucai\\埃及\\DJI_20260622102607_0318_D.MP4',
        cloudFallback: 'assets/photos/photo-7.jpg'
      },
      {
        id: 'c17-flowers',
        label: '金色花海 D0614',
        at: 26.87,
        dur: 1.16,
        inSec: 0,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s06_flowers.mp4',
        windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\hf_2026_personal_film\\assets\\clips\\c17_flowers.mp4',
        cloudFallback: 'assets/photos/photo-6.jpg'
      }
    ],
    lyrics: [
      { id: 'l-hesitate', text: '不要徘徊', at: 22.25, dur: 2.2, x: 50, y: 12, size: 78, rotate: 0, color: '#ffface', font: 'handwriting' },
      { id: 'l-fast', text: '“快” 再往前一点', at: 25.15, dur: 1.6, x: 50, y: 50, size: 84, rotate: -2, color: '#c9f2ff', font: 'handwriting' },
      { id: 'l-farther', text: '接下来，去更远的地方', at: 27.0, dur: 1.0, x: 50, y: 84, size: 36, rotate: 0, color: '#fffdf3', font: 'serif' }
    ]
  },
  {
    id: 's07_part2_world',
    name: '07 · PART 2 紧凑旅行快剪与沙漠指日爆发',
    start: 28.03,
    end: 41.2,
    sceneFile: 'scenes/s07_part2_world.html',
    sunFlare: [38.2, 39.4],
    clips: [
      {
        id: 'c18-transit',
        label: '登机/出发紧凑快切 (5-6镜)',
        at: 28.03,
        dur: 3.17,
        inSec: 0,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s07_transit.mp4',
        windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\hf_2026_personal_film\\assets\\clips\\c18_transit.mp4',
        cloudFallback: 'assets/photos/photo-5.jpg'
      },
      {
        id: 'c19-pyramid',
        label: '吉萨金字塔 D0243',
        at: 31.2,
        dur: 1.6,
        inSec: 0,
        speed: 1,
        isEgypt: true,
        localFile: 'assets/clips/s07_pyramid.mp4',
        windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\hf_2026_personal_film\\assets\\clips\\c19_pyramid.mp4',
        cloudFallback: 'assets/photos/photo-3.jpg'
      },
      {
        id: 'c20-temple',
        label: '神庙石柱 D0256',
        at: 32.8,
        dur: 1.5,
        inSec: 0,
        speed: 1,
        isEgypt: true,
        localFile: 'assets/clips/s07_temple.mp4',
        windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\hf_2026_personal_film\\assets\\clips\\c20_temple.mp4',
        cloudFallback: 'assets/photos/photo-4.jpg'
      },
      {
        id: 'c21-redsea',
        label: '红海游艇 D0295/D0331',
        at: 34.3,
        dur: 1.8,
        inSec: 0,
        speed: 1,
        isEgypt: true,
        localFile: 'assets/clips/s07_redsea.mp4',
        windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\hf_2026_personal_film\\assets\\clips\\c21_redsea.mp4',
        cloudFallback: 'assets/photos/photo-8.jpg'
      },
      {
        id: 'c22-city',
        label: '城市喷泉与夜景 D0625/X27',
        at: 36.1,
        dur: 1.8,
        inSec: 0,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s07_city.mp4',
        windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\hf_2026_personal_film\\assets\\clips\\c22_city.mp4',
        cloudFallback: 'assets/photos/photo-10.jpg'
      },
      {
        id: 'c23-desert-sun',
        label: '沙漠指日高光 + 光晕耀斑',
        at: 37.9,
        dur: 2.15,
        inSec: 16.5,
        speed: 1,
        isEgypt: true,
        localFile: 'assets/clips/s07_desert_sun.mp4',
        windowsSource: 'C:\\Users\\jiuha\\Desktop\\共享文件夹\\新2026文件夹\\copy_3644E248-4CFB-4C48-83F4-58675BFACD4B.MOV',
        cloudFallback: 'assets/photos/photo-9.jpg'
      },
      {
        id: 'c24-rapid-burst',
        label: '5镜 4-6帧极速重拍闪切',
        at: 40.05,
        dur: 1.15,
        inSec: 0,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s07_rapid_burst.mp4',
        windowsSource: 'C:\\Users\\jiuha\\.gemini\\antigravity\\scratch\\hf_2026_personal_film\\assets\\clips\\c24_burst.mp4',
        cloudFallback: 'assets/photos/photo-1.jpg'
      }
    ],
    lyrics: [
      { id: 'l-part2', text: 'PART 2', at: 28.2, dur: 2.6, x: 18, y: 42, size: 78, rotate: 0, color: '#ffface', font: 'serif' },
      { id: 'l-onroad', text: '2026 / ON THE ROAD', at: 28.45, dur: 2.35, x: 18, y: 53, size: 28, rotate: 0, color: '#fffdf3', font: 'serif' }
    ]
  },
  {
    id: 's08_finale',
    name: '08 · 海上日出、撒哈拉独行与雪山张开翅膀',
    start: 41.2,
    end: 55.1,
    sceneFile: 'scenes/s08_finale.html',
    goldDust: [44.6, 47.4],
    clips: [
      {
        id: 'c25-sunrise',
        label: '海上日出慢放',
        at: 41.2,
        dur: 3.4,
        inSec: 156.24,
        speed: 0.72,
        isEgypt: false,
        localFile: 'assets/clips/s08_sunrise.mp4',
        windowsSource: 'D:\\DJaction5prosucai\\埃及\\DJI_20260621055100_0290_D.MP4',
        cloudFallback: 'assets/photos/photo-6.jpg'
      },
      {
        id: 'c26-sahara',
        label: '撒哈拉逆光独行 + 金色尘埃',
        at: 44.6,
        dur: 2.8,
        inSec: 8.5,
        speed: 0.82,
        isEgypt: false,
        localFile: 'assets/clips/s08_sahara_walk.mp4',
        windowsSource: 'C:\\Users\\jiuha\\Desktop\\共享文件夹\\新2026文件夹\\copy_3644E248-4CFB-4C48-83F4-58675BFACD4B.MOV',
        cloudFallback: 'assets/photos/photo-9.jpg'
      },
      {
        id: 'c27-climax-beats',
        label: '重拍推进高潮（红衣雪山/签名墙呼应开场）',
        at: 47.4,
        dur: 5.1,
        inSec: 0,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s08_climax_beats.mp4',
        windowsSource: 'D:\\DJaction5prosucai\\好看的素材',
        cloudFallback: 'assets/photos/photo-2.jpg'
      },
      {
        id: 'c28-glove',
        label: '手套移开镜头遮挡转场',
        at: 52.5,
        dur: 1.0,
        inSec: 7.58,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s08_glove_wipe.mp4',
        windowsSource: 'C:\\Users\\jiuha\\Desktop\\共享文件夹\\2026总结\\copy_F6505494-B69F-4AA9-9400-8D951E590EC4.MOV',
        cloudFallback: 'assets/photos/photo-1.jpg'
      },
      {
        id: 'c29-wings',
        label: '雪山顶峰双臂完全张开（最后 0.25s 淡出）',
        at: 53.5,
        dur: 1.6,
        inSec: 11.46,
        speed: 1,
        isEgypt: false,
        localFile: 'assets/clips/s08_wings_finale.mp4',
        windowsSource: 'C:\\Users\\jiuha\\Desktop\\共享文件夹\\2026总结\\copy_F6505494-B69F-4AA9-9400-8D951E590EC4.MOV',
        cloudFallback: 'assets/photos/photo-1.jpg'
      }
    ],
    lyrics: [
      { id: 'l-firstlight', text: '“我” 追着第一束光', at: 41.5, dur: 2.9, x: 50, y: 78, size: 78, rotate: -2, color: '#ffface', font: 'handwriting' },
      { id: 'l-journey', text: '“征途”', at: 44.8, dur: 2.4, x: 34, y: 34, size: 102, rotate: -4, color: '#ffface', font: 'handwriting' },
      { id: 'l-journey-sub', text: '从脚下开始', at: 45.0, dur: 2.2, x: 86, y: 50, size: 32, rotate: 0, color: '#fffdf3', font: 'serif', vertical: true },
      { id: 'l-limit', text: '“极限”', at: 47.55, dur: 0.95, x: 34, y: 32, size: 108, rotate: -5, color: '#c9f2ff', font: 'handwriting' },
      { id: 'l-sky', text: '高空', at: 48.55, dur: 0.95, x: 68, y: 40, size: 98, rotate: 4, color: '#e5d9ff', font: 'handwriting' },
      { id: 'l-worthy', text: '不负', at: 49.55, dur: 0.95, x: 32, y: 68, size: 98, rotate: -3, color: '#ffface', font: 'handwriting' },
      { id: 'l-expect', text: '期待', at: 50.55, dur: 0.95, x: 68, y: 68, size: 98, rotate: 3, color: '#fffdf3', font: 'handwriting' },
      { id: 'l-fly', text: '越飞越高', at: 51.55, dur: 0.95, x: 50, y: 50, size: 108, rotate: -2, color: '#c9f2ff', font: 'handwriting' },
      { id: 'l-wings-1', text: '把翅膀', at: 53.6, dur: 1.45, x: 24, y: 38, size: 128, rotate: -5, color: '#ffface', font: 'handwriting', chalk: true },
      { id: 'l-wings-2', text: '张开', at: 53.8, dur: 1.25, x: 76, y: 62, size: 136, rotate: 4, color: '#fffdf3', font: 'handwriting', chalk: true }
    ]
  }
];

export function auditCompliance() {
  let egyptSec = 0;
  const blacklistHits = [];
  for (const ch of CHAPTERS) {
    for (const c of ch.clips) {
      if (c.isEgypt) egyptSec += c.dur;
      const hay = `${c.id} ${c.label} ${c.windowsSource || ''}`;
      for (const bad of BLACKLIST_PATTERNS) {
        if (hay.includes(bad)) blacklistHits.push({ clip: c.id, rule: bad });
      }
    }
    for (const p of [...(ch.polaroidWall || []), ...(ch.cornerPolaroids || [])]) {
      for (const bad of BLACKLIST_PATTERNS) {
        if ((p.file + ' ' + p.windowsSource).includes(bad)) blacklistHits.push({ clip: p.id, rule: bad });
      }
    }
  }
  const egyptRatio = Number(((egyptSec / FILM_SPEC.duration) * 100).toFixed(1));
  return {
    totalDuration: FILM_SPEC.duration,
    egyptSec: Number(egyptSec.toFixed(2)),
    egyptRatio,
    egyptPass: egyptSec < 13.77,
    blacklistHits,
    blacklistPass: blacklistHits.length === 0
  };
}
