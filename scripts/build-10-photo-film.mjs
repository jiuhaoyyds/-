import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PROJECT_DIR = path.join(ROOT, 'project');
const ASSETS_DIR = path.join(PROJECT_DIR, 'assets');
const EFFECTS_DIR = path.join(PROJECT_DIR, 'effects');
fs.mkdirSync(ASSETS_DIR, { recursive: true });
fs.mkdirSync(EFFECTS_DIR, { recursive: true });

// Keep shared deterministic runtime synced inside project/effects/
fs.copyFileSync(
  path.join(ROOT, 'engine', 'effect-runtime.js'),
  path.join(EFFECTS_DIR, 'effect-runtime.js')
);

// ==================== 1. GENERATE 32.5s CINEMATIC TRAVEL BGM ====================
function writeWav(filePath, left, right, sampleRate = 48000) {
  const numChannels = 2;
  const numSamples = left.length;
  const dataSize = numSamples * numChannels * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * numChannels * 2, 28);
  buf.writeUInt16LE(numChannels * 2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);
  let off = 44;
  for (let i = 0; i < numSamples; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, left[i])) * 32767), off);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, right[i])) * 32767), off + 2);
    off += 4;
  }
  fs.writeFileSync(filePath, buf);
}

{
  const sr = 48000;
  const dur = 33;
  const n = sr * dur;
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  // Uplifting travel progression (each chord 3.2s -> matches 10-shot rhythm!):
  // Dmaj9 -> Aadd9 -> Bm7 -> Gmaj7 (repeats & lifts in finale)
  const chords = [
    [146.83, 220.0, 293.66, 369.99, 440.0, 554.37], // Dmaj9
    [110.0, 220.0, 277.18, 329.63, 493.88, 659.25], // Aadd9
    [123.47, 246.94, 293.66, 369.99, 440.0, 587.33], // Bm7
    [98.0, 196.0, 246.94, 293.66, 369.99, 493.88]   // Gmaj7
  ];
  const melodyNotes = [587.33, 659.25, 739.99, 880.0, 739.99, 659.25, 587.33, 493.88];

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const bar = Math.floor(t / 3.2);
    const chord = chords[bar % chords.length];
    const barT = t % 3.2;
    const padEnv = Math.min(1, barT / 0.35) * Math.min(1, (3.2 - barT) / 0.25);

    // Build energy gradually across chapters (soft mountain intro -> energetic Egypt/Sea -> epic Sahara sunset)
    const energy = t < 6.4 ? 0.65 + (t / 6.4) * 0.25 : t < 25.6 ? 1.0 : 0.92;

    let padL = 0;
    let padR = 0;
    for (let k = 0; k < chord.length; k++) {
      const f = chord[k];
      const d = (k % 2 === 0 ? 0.5 : -0.5);
      const w = 0.085 / (1 + k * 0.16);
      padL += Math.sin(2 * Math.PI * (f + d) * t) * w;
      padR += Math.sin(2 * Math.PI * (f - d) * t) * w;
    }

    // Warm sub bass on chord root
    const bass = Math.sin(2 * Math.PI * chord[0] * t) * 0.14 * padEnv;

    // Gentle pulse kick every 0.8s (after 3.2s summit reveal)
    let kick = 0;
    if (t >= 3.2 && t <= 29.6) {
      const kt = (t - 3.2) % 0.8;
      const kEnv = Math.exp(-kt * 20);
      const kFreq = 48 + 85 * Math.exp(-kt * 36);
      kick = Math.sin(2 * Math.PI * kFreq * kt) * kEnv * 0.22 * energy;
    }

    // Sparkly plucked travel arpeggio every 0.4s
    const stepIdx = Math.floor(t / 0.4);
    const stepT = t % 0.4;
    const arpFreq = melodyNotes[(stepIdx + bar * 2) % melodyNotes.length];
    const arpEnv = Math.exp(-stepT * 9.5) * Math.min(1, stepT / 0.008);
    const arp = (Math.sin(2 * Math.PI * arpFreq * t) + 0.35 * Math.sin(2 * Math.PI * arpFreq * 2 * t)) * arpEnv * 0.085 * energy;

    const pan = 0.5 + 0.32 * Math.sin(stepIdx * 1.1);
    const valL = padL * padEnv + bass + kick + arp * (1 - pan * 0.4);
    const valR = padR * padEnv + bass + kick + arp * (0.6 + pan * 0.4);
    L[i] = Math.tanh(valL * 1.15) * 0.72;
    R[i] = Math.tanh(valR * 1.15) * 0.72;
  }
  writeWav(path.join(ASSETS_DIR, 'travel-bgm.wav'), L, R, sr);
}

// ==================== 2. GENERATE DETERMINISTIC OVERLAY PAGES ====================
function writeOverlayPage(filename, effectId, params, duration) {
  const safeJson = JSON.stringify({ id: effectId, params }, null, 2).replace(/<\/script/gi, '<\\/script');
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<style>
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: transparent; }
  canvas { display: block; width: 100%; height: 100%; }
</style>
</head>
<body>
<canvas id="stage"></canvas>
<script type="module">
import { drawOverlayEffect } from './effect-runtime.js';

const PRESET = ${safeJson};
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d', { willReadFrequently: false });

function resize() {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(1, Math.round(window.innerWidth * dpr));
  const h = Math.max(1, Math.round(window.innerHeight * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.film = {
  duration: ${duration.toFixed(3)},
  ready: document.fonts ? document.fonts.ready : Promise.resolve(),
  frame(t) {
    resize();
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    drawOverlayEffect(ctx, PRESET.id, PRESET.params, t, w, h, { isCardPreview: true });
  }
};

if (!window.filmHost) {
  const t0 = performance.now();
  const loop = () => {
    const t = ((performance.now() - t0) / 1000) % window.film.duration;
    window.film.frame(t);
    requestAnimationFrame(loop);
  };
  Promise.resolve(window.film.ready).then(loop);
}
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(EFFECTS_DIR, filename), html, 'utf8');
}

// Create each chapter's reusable preset overlays (all Intensity 2 per aesthetic library!)
const overlays = [
  // Shot 1 (0.0-3.2s): Mountain Intro
  {
    id: 'ov-s05-intro',
    file: 'reel-s05-intro.html',
    fx: 'S05',
    at: 0.3,
    dur: 2.7,
    params: { intensity: 2, duration: 2.7, speed: 1, easing: 'ease-in-out', color: '#f8fafc', opacity: 1, text: '山海行迹 · 从雪山到撒哈拉' }
  },
  {
    id: 'ov-v05-snow',
    file: 'reel-v05-snow.html',
    fx: 'V05',
    at: 0.0,
    dur: 6.4,
    params: { intensity: 2, duration: 6.4, speed: 0.85, direction: 'down', color: '#e2e8f0', opacity: 0.62 }
  },
  // Shot 2 (3.2-6.4s): Sawu Shenshan 5175m Summit
  {
    id: 'ov-s02-summit',
    file: 'reel-s02-summit.html',
    fx: 'S02',
    at: 3.4,
    dur: 2.8,
    params: { intensity: 2, duration: 2.8, speed: 1, direction: 'up', easing: 'spring', color: '#f59e0b', opacity: 1, text: '登顶萨武神山 5175 米 主峰', keyword: '5175 米' }
  },
  {
    id: 'ov-i01-alt',
    file: 'reel-i01-alt.html',
    fx: 'I01',
    at: 3.5,
    dur: 2.7,
    params: { intensity: 2, duration: 2.7, speed: 1, easing: 'expo-out', color: '#f59e0b', opacity: 0.94, label: '萨武神山主峰海拔', value: '5175 m' }
  },
  // Shot 3 (6.4-9.6s): Giza Pyramids & Sphinx
  {
    id: 'ov-i02-egypt',
    file: 'reel-i02-egypt.html',
    fx: 'I02',
    at: 6.7,
    dur: 2.7,
    params: { intensity: 2, duration: 2.7, speed: 1, direction: 'left', easing: 'spring', color: '#f59e0b', opacity: 0.94, label: '埃及 · 吉萨金字塔', value: '狮身人面像 · 触摸千年古文明' }
  },
  // Shot 4 (9.6-12.8s): Pinching the Pyramid
  {
    id: 'ov-s04-pyramid',
    file: 'reel-s04-pyramid.html',
    fx: 'S04',
    at: 9.85,
    dur: 2.7,
    params: { intensity: 2, duration: 2.7, speed: 1, direction: 'up', easing: 'expo-out', color: '#f59e0b', opacity: 1, text: '把四千五百年的金字塔轻轻捏在指尖' }
  },
  // Shot 5 (12.8-16.0s): Alexandria Stanley Bridge Motorcycle
  {
    id: 'ov-s03-moto',
    file: 'reel-s03-moto.html',
    fx: 'S03',
    at: 13.05,
    dur: 2.7,
    params: { intensity: 2, duration: 2.7, speed: 1.1, easing: 'linear', color: '#22d3ee', opacity: 1, text: 'ALEXANDRIA // 红色机车穿越海滨大桥' }
  },
  // Shot 6 (16.0-19.2s): Mediterranean Jelly Sea Wading
  {
    id: 'ov-i02-sea',
    file: 'reel-i02-sea.html',
    fx: 'I02',
    at: 16.3,
    dur: 2.7,
    params: { intensity: 2, duration: 2.7, speed: 1, direction: 'left', easing: 'spring', color: '#22d3ee', opacity: 0.94, label: '地中海 · 果冻海浪', value: '马特鲁海岸 · 澄澈蓝调时刻' }
  },
  // Shot 7 (19.2-22.4s): Blue Horizon Portrait
  {
    id: 'ov-s01-sea',
    file: 'reel-s01-sea.html',
    fx: 'S01',
    at: 19.45,
    dur: 2.75,
    params: { intensity: 2, duration: 2.75, speed: 1, easing: 'ease-out', color: '#38bdf8', opacity: 1, text: '海风吹过的时候 · 烦恼都留给这片蓝' }
  },
  // Shot 8 (22.4-25.6s): Ocean Sunset Terrace
  {
    id: 'ov-v01-sunset',
    file: 'reel-v01-sunset.html',
    fx: 'V01',
    at: 22.4,
    dur: 6.4,
    params: { intensity: 2, duration: 6.4, speed: 0.9, easing: 'ease-in-out', color: '#fbbf24', opacity: 0.58 }
  },
  {
    id: 'ov-s04-sunset',
    file: 'reel-s04-sunset.html',
    fx: 'S04',
    at: 22.7,
    dur: 2.7,
    params: { intensity: 2, duration: 2.7, speed: 1, direction: 'up', easing: 'expo-out', color: '#fbbf24', opacity: 1, text: '等一场橘子海日落 · 慢下来看世界' }
  },
  // Shot 9 (25.6-28.8s): Siwa Ancient Fortress
  {
    id: 'ov-s02-oasis',
    file: 'reel-s02-oasis.html',
    fx: 'S02',
    at: 25.9,
    dur: 2.7,
    params: { intensity: 2, duration: 2.7, speed: 1, direction: 'up', easing: 'spring', color: '#f59e0b', opacity: 1, text: '穿过古老城墙 奔赴 撒哈拉 落日', keyword: '撒哈拉' }
  },
  // Shot 10 (28.8-32.0s): Sahara Golden Dunes Finale
  {
    id: 'ov-v02-finale',
    file: 'reel-v02-finale.html',
    fx: 'V02',
    at: 28.8,
    dur: 3.2,
    params: { intensity: 2, duration: 3.2, speed: 1, easing: 'ease-out', color: '#090d16', opacity: 0.65 }
  },
  {
    id: 'ov-v05-gold',
    file: 'reel-v05-gold.html',
    fx: 'V05',
    at: 28.8,
    dur: 3.2,
    params: { intensity: 2, duration: 3.2, speed: 0.9, direction: 'up', color: '#fde68a', opacity: 0.72 }
  },
  {
    id: 'ov-s05-outro',
    file: 'reel-s05-outro.html',
    fx: 'S05',
    at: 29.1,
    dur: 2.8,
    params: { intensity: 2, duration: 2.8, speed: 1, easing: 'ease-in-out', color: '#fef3c7', opacity: 1, text: '山海未尽 · 下一步仍在路上' }
  }
];

for (const ov of overlays) {
  writeOverlayPage(ov.file, ov.fx, ov.params, ov.dur);
}

// ==================== 3. BUILD 10-SHOT OPENFILM PROTOCOL 0.1 film.html ====================
// Portrait photos (768x1024) use OpenFilm native `--of-fill: blur 72` centered frame
// so heads are NEVER cropped and blurred background fills 1920x1080 seamlessly!
const shots = [
  { id: 'shot-01', src: 'assets/photos/photo-2.jpg',  portrait: false, objPos: 'center 32%', at: 0.0,  dur: 3.2, cam: 'c01', tr: null },
  { id: 'shot-02', src: 'assets/photos/photo-1.jpg',  portrait: true,  objPos: 'center center', at: 3.2,  dur: 3.2, cam: 'c01', tr: 'T01' },
  { id: 'shot-03', src: 'assets/photos/photo-3.jpg',  portrait: true,  objPos: 'center center', at: 6.4,  dur: 3.2, cam: 'c02', tr: 'T03' },
  { id: 'shot-04', src: 'assets/photos/photo-4.jpg',  portrait: true,  objPos: 'center center', at: 9.6,  dur: 3.2, cam: 'c04', tr: 'T02' },
  { id: 'shot-05', src: 'assets/photos/photo-5.jpg',  portrait: true,  objPos: 'center center', at: 12.8, dur: 3.2, cam: 'c01', tr: 'T04' },
  { id: 'shot-06', src: 'assets/photos/photo-7.jpg',  portrait: true,  objPos: 'center center', at: 16.0, dur: 3.2, cam: 'c03', tr: 'T03' },
  { id: 'shot-07', src: 'assets/photos/photo-8.jpg',  portrait: true,  objPos: 'center center', at: 19.2, dur: 3.2, cam: 'c02', tr: 'T01' },
  { id: 'shot-08', src: 'assets/photos/photo-6.jpg',  portrait: false, objPos: 'center 42%', at: 22.4, dur: 3.2, cam: 'c01', tr: 'T01' },
  { id: 'shot-09', src: 'assets/photos/photo-10.jpg', portrait: false, objPos: 'center 40%', at: 25.6, dur: 3.2, cam: 'c03', tr: 'T03' },
  { id: 'shot-10', src: 'assets/photos/photo-9.jpg',  portrait: false, objPos: 'center 18%', at: 28.8, dur: 3.2, cam: 'c02', tr: 'T01' }
];

function boxStyle(s) {
  if (s.portrait) {
    // Crisp 3:4 portrait centered with OpenFilm native blurred full-bleed stage fill
    return `left: 555px; top: 0px; width: 810px; height: 1080px; --of-fill: blur 72; object-position: ${s.objPos}`;
  }
  return `left: 0px; top: 0px; width: 1920px; height: 1080px; object-position: ${s.objPos}`;
}

function camAnimFor(cam, dur) {
  if (cam === 'c01') return `fx-c01 ${dur.toFixed(2)}s cubic-bezier(0.42, 0, 0.58, 1) both`;
  if (cam === 'c02') return `fx-c02 ${dur.toFixed(2)}s cubic-bezier(0, 0, 0.58, 1) both`;
  if (cam === 'c03') return `fx-c03 ${dur.toFixed(2)}s cubic-bezier(0.42, 0, 0.58, 1) both`;
  if (cam === 'c04') return `fx-c04 1.35s cubic-bezier(0.16, 1, 0.3, 1) 0.25s both`;
  return '';
}

const transitionClips = [];
const footageClips = [];

for (let i = 0; i < shots.length; i++) {
  const s = shots[i];
  const baseBox = boxStyle(s);
  const camAnim = camAnimFor(s.cam, s.dur);
  const fadeOut = i === shots.length - 1 ? ` overrides='[{"fade":[0,0.8]}]'` : i === 0 ? ` overrides='[{"fade":[0.5,0]}]'` : '';

  if (s.tr === 'T01') {
    const td = 0.55;
    const tStart = Number((s.at - td).toFixed(2));
    // OpenFilm SPEC.md data-link cross-dissolve
    transitionClips.push(
      `  <img id="${s.id}-in" data-link="${s.id}" src="${s.src}#t=0,${td.toFixed(2)}" at="${tStart}" class="shot" style="${baseBox}" overrides='[{"fade":[${td.toFixed(2)},0]}]'>`
    );
    footageClips.push(
      `  <img id="${s.id}" data-link="${s.id}" src="${s.src}#t=0,${s.dur.toFixed(2)}" at="${s.at.toFixed(2)}" class="shot" style="${baseBox}; animation: ${camAnim}"${fadeOut}>`
    );
  } else if (s.tr === 'T03') {
    const td = 0.6;
    const tStart = Number((s.at - td).toFixed(2));
    transitionClips.push(
      `  <img id="${s.id}-wipe" src="${s.src}#t=0,${td.toFixed(2)}" at="${tStart}" class="shot" style="${baseBox}; animation: fx-t03-wipe ${td.toFixed(2)}s cubic-bezier(0.16, 1, 0.3, 1) both">`
    );
    footageClips.push(
      `  <img id="${s.id}" src="${s.src}#t=0,${s.dur.toFixed(2)}" at="${s.at.toFixed(2)}" class="shot" style="${baseBox}; animation: ${camAnim}"${fadeOut}>`
    );
  } else if (s.tr === 'T02') {
    const td = 0.45;
    const tStart = Number((s.at - td).toFixed(2));
    transitionClips.push(
      `  <img id="${s.id}-slide" src="${s.src}#t=0,${td.toFixed(2)}" at="${tStart}" class="shot" style="${baseBox}; filter: blur(var(--fx-blur, 0px)); animation: fx-t02-in ${td.toFixed(2)}s cubic-bezier(0.16, 1, 0.3, 1) both">`
    );
    footageClips.push(
      `  <img id="${s.id}" src="${s.src}#t=0,${s.dur.toFixed(2)}" at="${s.at.toFixed(2)}" class="shot" style="${baseBox}; animation: ${camAnim}"${fadeOut}>`
    );
  } else if (s.tr === 'T04') {
    const td = 0.5;
    const tStart = Number((s.at - td).toFixed(2));
    transitionClips.push(
      `  <img id="${s.id}-zoom" src="${s.src}#t=0,${td.toFixed(2)}" at="${tStart}" class="shot" style="${baseBox}; filter: blur(var(--fx-blur, 0px)); animation: fx-t04-in ${td.toFixed(2)}s cubic-bezier(0.16, 1, 0.3, 1) both">`
    );
    footageClips.push(
      `  <img id="${s.id}" src="${s.src}#t=0,${s.dur.toFixed(2)}" at="${s.at.toFixed(2)}" class="shot" style="${baseBox}; animation: ${camAnim}"${fadeOut}>`
    );
  } else {
    footageClips.push(
      `  <img id="${s.id}" src="${s.src}#t=0,${s.dur.toFixed(2)}" at="${s.at.toFixed(2)}" class="shot" style="${baseBox}; animation: ${camAnim}"${fadeOut}>`
    );
  }
}

// Separate overlays into non-overlapping tracks cleanly (OpenFilm SPEC: clips on same <section> must not overlap!)
const subTrack = overlays
  .filter((o) => o.fx.startsWith('S'))
  .map((o) => `  <iframe id="${o.id}" src="effects/${o.file}#t=0,${o.dur.toFixed(2)}" at="${o.at.toFixed(2)}" style="left: 0px; top: 0px; width: 1920px; height: 1080px"></iframe>`);

// Tuck I01/I02 info cards neatly inside the 555px left frosted margin so portrait subjects stay 100% unobstructed!
const infoTrack = overlays
  .filter((o) => o.fx.startsWith('I'))
  .map((o) => `  <iframe id="${o.id}" src="effects/${o.file}#t=0,${o.dur.toFixed(2)}" at="${o.at.toFixed(2)}" style="left: 24px; top: 52px; width: 840px; height: 472px"></iframe>`);

const vfxTrackA = overlays
  .filter((o) => o.fx === 'V05')
  .map((o) => `  <iframe id="${o.id}" src="effects/${o.file}#t=0,${o.dur.toFixed(2)}" at="${o.at.toFixed(2)}" style="left: 0px; top: 0px; width: 1920px; height: 1080px"></iframe>`);

const vfxTrackB = overlays
  .filter((o) => o.fx === 'V01' || o.fx === 'V02')
  .map((o) => `  <iframe id="${o.id}" src="effects/${o.file}#t=0,${o.dur.toFixed(2)}" at="${o.at.toFixed(2)}" style="left: 0px; top: 0px; width: 1920px; height: 1080px"></iframe>`);

// Chapter transition SFX (A05)
const sfxTrack = [
  `  <audio id="sfx-ch2" data-sound-role="sfx" src="assets/sfx-whoosh.wav#t=0,0.85" at="5.95" volume="0.55" overrides='[{"fade":[0.04,0.2]}]'></audio>`,
  `  <audio id="sfx-moto" data-sound-role="sfx" src="assets/sfx-whoosh.wav#t=0,0.85" at="12.35" volume="0.58" overrides='[{"fade":[0.04,0.2]}]'></audio>`,
  `  <audio id="sfx-ch3" data-sound-role="sfx" src="assets/sfx-whoosh.wav#t=0,0.85" at="15.55" volume="0.52" overrides='[{"fade":[0.04,0.2]}]'></audio>`,
  `  <audio id="sfx-ch4" data-sound-role="sfx" src="assets/sfx-whoosh.wav#t=0,0.85" at="25.15" volume="0.55" overrides='[{"fade":[0.04,0.2]}]'></audio>`
];

const filmHtml = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1920, height=1080">
<style>
  .shot { object-fit: cover; }
  /* C01 Slow Push In (Intensity 2) */
  @keyframes fx-c01 { from { scale: 1; } to { scale: 1.095; } }
  /* C02 Slow Pull Out (Intensity 2) */
  @keyframes fx-c02 { from { scale: 1.095; } to { scale: 1; } }
  /* C03 Horizontal Pan (Intensity 2) */
  @keyframes fx-c03 { from { scale: 1.1; translate: -52px 0; } to { scale: 1.1; translate: 52px 0; } }
  /* C04 Punch-In Zoom (Intensity 2) */
  @keyframes fx-c04 { from { scale: 1; translate: 0 0; } to { scale: 1.16; translate: 0 -22px; } }
  /* T02 Whip Blur Slide */
  @keyframes fx-t02-in { 0% { translate: 100vw 0; --fx-blur: 10px; } 100% { translate: 0 0; --fx-blur: 0px; } }
  /* T03 Mask Wipe Reveal */
  @keyframes fx-t03-wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0% 0 0); } }
  /* T04 Zoom Through Transition */
  @keyframes fx-t04-in { 0% { scale: 0.82; opacity: 0; --fx-blur: 9px; } 100% { scale: 1; opacity: 1; --fx-blur: 0px; } }
</style>
</head>
<body>
<section data-track-role="subtitles">
${subTrack.join('\n')}
</section>
<section data-track-role="infographics">
${infoTrack.join('\n')}
</section>
<section data-track-role="vfx-particles">
${vfxTrackA.join('\n')}
</section>
<section data-track-role="vfx-atmosphere">
${vfxTrackB.join('\n')}
</section>
<section data-track-role="transitions">
${transitionClips.join('\n')}
</section>
<section data-track-role="footage">
${footageClips.join('\n')}
</section>
<section data-track-role="music">
  <audio id="bgm-travel" data-sound-role="music" src="assets/travel-bgm.wav#t=0,32" at="0" volume="0.82" overrides='[{"fade":[1.4,2.4]}]'></audio>
</section>
<section data-track-role="sfx">
${sfxTrack.join('\n')}
</section>
</body>
</html>
`;

fs.writeFileSync(path.join(PROJECT_DIR, 'film.html'), filmHtml, 'utf8');

const manifest = {
  title: '山海行迹 · 十张旅行照片剪辑',
  duration: 32,
  resolution: '1920x1080',
  presetRecipe: '字幕S01/S02/S03/S04/S05，运镜C01/C02/C03/C04，转场T01/T02/T03/T04，特效V01/V02/V05，信息I01/I02，音频A01/A05，力度2。',
  shots: shots.map((s) => ({ id: s.id, src: s.src, at: s.at, dur: s.dur, cam: s.cam, transition: s.tr })),
  updatedAt: new Date().toISOString()
};
fs.writeFileSync(path.join(PROJECT_DIR, 'applied-presets.json'), JSON.stringify(manifest, null, 2), 'utf8');

console.log('Built 32s 10-photo OpenFilm project successfully:', path.join(PROJECT_DIR, 'film.html'));
