import fs from 'node:fs';
import path from 'node:path';
import { FILM_SPEC, CHAPTERS, auditCompliance } from '../project-2026-annual/config.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PROJ = path.join(ROOT, 'project-2026-annual');
const SCENES_DIR = path.join(PROJ, 'scenes');
const ASSETS_PHOTOS = path.join(PROJ, 'assets', 'photos');
const ASSETS_AUDIO = path.join(PROJ, 'assets', 'audio');

fs.mkdirSync(SCENES_DIR, { recursive: true });
fs.mkdirSync(ASSETS_PHOTOS, { recursive: true });
fs.mkdirSync(ASSETS_AUDIO, { recursive: true });

// 0. Audit blacklist & Egypt < 25% redlines before generating anything
const audit = auditCompliance();
if (!audit.blacklistPass) {
  throw new Error(`Blacklist violation detected: ${JSON.stringify(audit.blacklistHits)}`);
}
if (!audit.egyptPass) {
  throw new Error(`Egypt duration ${audit.egyptSec}s (${audit.egyptRatio}%) exceeds 25% cap!`);
}
console.log(`Compliance PASS: Egypt=${audit.egyptSec}s (${audit.egyptRatio}% < 25%), Blacklist hits=0`);

// Copy the 10 uploaded photos into project-2026-annual/assets/photos/ for cloud preview fallback
const srcPhotosDir = path.join(ROOT, 'project', 'assets', 'photos');
if (fs.existsSync(srcPhotosDir)) {
  for (const f of fs.readdirSync(srcPhotosDir)) {
    if (/\.(jpe?g|png)$/i.test(f)) {
      fs.copyFileSync(path.join(srcPhotosDir, f), path.join(ASSETS_PHOTOS, f));
    }
  }
}

// 1. Generate 55.1s Cloud Preview BGM with genuine 540Hz underwater lowpass filter at 24.67-26.87s
function writeWav(filePath, L, R, sr = 48000) {
  const n = L.length;
  const dataSize = n * 4;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);
  let off = 44;
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), off);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), off + 2);
    off += 4;
  }
  fs.writeFileSync(filePath, buf);
}

{
  const sr = 48000;
  const dur = 55.1;
  const n = Math.round(sr * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const chords = [
    [146.83, 220.0, 293.66, 369.99, 440.0],
    [110.0, 220.0, 277.18, 329.63, 493.88],
    [123.47, 246.94, 293.66, 369.99, 440.0],
    [98.0, 196.0, 246.94, 293.66, 369.99]
  ];
  let lpL = 0;
  let lpR = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const bar = Math.floor(t / 2.8);
    const chord = chords[bar % chords.length];
    const bt = t % 2.8;
    const env = Math.min(1, bt / 0.25) * Math.min(1, (2.8 - bt) / 0.2);

    let sL = 0;
    let sR = 0;
    for (let k = 0; k < chord.length; k++) {
      const f = chord[k];
      const w = 0.09 / (1 + k * 0.15);
      sL += Math.sin(2 * Math.PI * (f + 0.4) * t) * w;
      sR += Math.sin(2 * Math.PI * (f - 0.4) * t) * w;
    }
    const kickActive = (t >= 5.5 && t < 24.67) || (t >= 28.03 && t < 41.2) || (t >= 47.4 && t < 53.5);
    let kick = 0;
    if (kickActive) {
      const kt = t % 0.5;
      kick = Math.sin(2 * Math.PI * (50 + 90 * Math.exp(-kt * 32)) * kt) * Math.exp(-kt * 20) * 0.24;
    }
    let rawL = sL * env + kick;
    let rawR = sR * env + kick;

    // 24.67s–26.87s underwater 540Hz lowpass muffled transition
    if (t >= 24.67 && t <= 26.87) {
      const alpha = 0.068; // ~540 Hz 1-pole LPF at 48kHz
      lpL += alpha * (rawL - lpL);
      lpR += alpha * (rawR - lpR);
      rawL = lpL * 0.85;
      rawR = lpR * 0.85;
    } else {
      lpL = rawL;
      lpR = rawR;
    }
    const masterFade = Math.min(1, t / 0.6) * Math.min(1, (dur - t) / 0.45);
    L[i] = Math.tanh(rawL * 1.2) * 0.68 * masterFade;
    R[i] = Math.tanh(rawR * 1.2) * 0.68 * masterFade;
  }
  writeWav(path.join(ASSETS_AUDIO, 'cloud_preview_55_1s.wav'), L, R, sr);
}

// 2. Generate the 8 editable DOM OpenFilm scene pages (both local-asset and cloud-preview variants)
function buildSceneHtml(chapter, useCloudFallback) {
  const fontFaceCss = useCloudFallback
    ? ''
    : `  @font-face {
    font-family: 'QiGongXingKai';
    src: url('../assets/fonts/qigong.ttf') format('truetype');
    font-display: swap;
  }
  @font-face {
    font-family: 'SourceHanSerifCN';
    src: url('../assets/fonts/serif_cn.otf') format('opentype');
    font-display: swap;
  }`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<style>
${fontFaceCss}
  html, body {
    margin: 0; padding: 0; width: 100%; height: 100%;
    overflow: hidden; background: transparent;
  }
  #scene-root {
    position: relative; width: 100%; height: 100%;
  }
  #fx-canvas {
    position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;
  }
  .letterbox {
    position: absolute; left: 0; right: 0; background: #040507; z-index: 20;
  }
  .letterbox-top { top: 0; }
  .letterbox-bottom { bottom: 0; }
  .polaroid-card {
    position: absolute; margin: 0; padding: 14px 14px 44px;
    background: #fffcec; border-radius: 4px;
    box-shadow: 0 22px 48px rgba(0, 0, 0, 0.52), 0 4px 12px rgba(0, 0, 0, 0.28);
    z-index: 12;
  }
  .polaroid-card img {
    display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 2px;
  }
  .lyric {
    position: absolute; z-index: 30; white-space: nowrap;
    line-height: 1.15; letter-spacing: 0.04em;
    text-shadow: 0 4px 20px rgba(0, 0, 0, 0.78), 0 1px 4px rgba(0, 0, 0, 0.92);
  }
  .font-hand {
    font-family: 'QiGongXingKai', 'STKaiti', 'KaiTi', 'Noto Serif SC', serif;
    font-weight: 700;
  }
  .font-serif {
    font-family: 'SourceHanSerifCN', 'Noto Serif SC', 'Songti SC', serif;
    font-weight: 500;
    letter-spacing: 0.14em;
  }
  .vertical {
    writing-mode: vertical-rl;
    text-orientation: upright;
    letter-spacing: 0.22em;
  }
  .chalk-glow {
    filter: drop-shadow(0 0 26px rgba(255, 240, 178, 0.58)) drop-shadow(0 6px 24px rgba(0, 0, 0, 0.82));
  }
</style>
</head>
<body>
<div id="scene-root">
  <canvas id="fx-canvas" width="1920" height="1080"></canvas>
</div>
<script type="module">
import { CHAPTERS } from '../config.js';
import { mountOpenFilmChapter } from './shared-scene.js';
const chapter = CHAPTERS.find((c) => c.id === '${chapter.id}');
mountOpenFilmChapter(chapter, { useCloudFallback: ${useCloudFallback ? 'true' : 'false'} });
</script>
</body>
</html>
`;
}

for (const ch of CHAPTERS) {
  fs.writeFileSync(path.join(SCENES_DIR, `${ch.id}.html`), buildSceneHtml(ch, false), 'utf8');
  fs.writeFileSync(path.join(SCENES_DIR, `${ch.id}.cloud.html`), buildSceneHtml(ch, true), 'utf8');
}

// 3. Generate BOTH `film.html` (for Windows local raw 4K/1080p footage) AND `film-cloud-preview.html` (verifiable right now in cloud VM)
function buildFilmHtml(mode) {
  const isCloud = mode === 'cloud';
  const rel = isCloud ? '../../' : '';
  const sceneClips = CHAPTERS.map((ch) => {
    const dur = (ch.end - ch.start).toFixed(3);
    const src = isCloud ? `${rel}scenes/${ch.id}.cloud.html` : `scenes/${ch.id}.html`;
    return `  <iframe id="ov-${ch.id}" src="${src}#t=0,${dur}" at="${ch.start.toFixed(3)}" style="left: 0px; top: 0px; width: 1920px; height: 1080px"></iframe>`;
  });

  const footageClips = [];
  for (const ch of CHAPTERS) {
    for (const c of ch.clips) {
      const styleParts = ['left: 0px', 'top: 0px', 'width: 1920px', 'height: 1080px'];
      // Crop bottom 14% on 赏舞.mp4 to strip DJI watermark cleanly via OpenFilm box placement
      if (c.cropBottom) {
        styleParts.splice(0, 4, 'left: -140px', 'top: 0px', 'width: 2200px', 'height: 1260px', 'object-position: center 0%');
      }
      if (c.id === 'c04-wall-bg') {
        styleParts.push('--fx-blur: 14px', 'filter: blur(var(--fx-blur, 0px)) brightness(0.52)');
      }
      const fadeAttr = c.id === 'c29-wings' ? ` overrides='[{"fade":[0,0.25]}]'` : c.id === 'c01-hada' ? ` overrides='[{"fade":[0.35,0]}]'` : '';
      if (isCloud) {
        footageClips.push(
          `  <img id="${c.id}" src="${rel}${c.cloudFallback}#t=0,${c.dur.toFixed(3)}" at="${c.at.toFixed(3)}" class="shot" style="${styleParts.join('; ')}; animation: subtle-push ${c.dur.toFixed(2)}s ease-in-out both"${fadeAttr}>`
        );
      } else {
        const srcOut = Number((c.inSec + c.dur * (c.speed || 1)).toFixed(3));
        const speedAttr = c.speed && c.speed !== 1 ? ` speed="${c.speed}"` : '';
        footageClips.push(
          `  <video id="${c.id}" src="${c.localFile}#t=${c.inSec},${srcOut}" at="${c.at.toFixed(3)}"${speedAttr} muted class="shot" style="${styleParts.join('; ')}"${fadeAttr}></video>`
        );
      }
    }
  }

  const audioClip = isCloud
    ? `  <audio id="music-master" data-sound-role="music" src="${rel}assets/audio/cloud_preview_55_1s.wav#t=0,55.1" at="0" volume="0.88"></audio>`
    : `  <audio id="music-master" data-sound-role="music" src="assets/audio/music_master.mp3#t=0,55.1" at="0" volume="0.95"></audio>`;

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1920, height=1080">
<style>
  .shot { object-fit: cover; }
  @keyframes subtle-push { from { scale: 1; } to { scale: 1.07; } }
</style>
</head>
<body>
<section data-track-role="overlays">
${sceneClips.join('\n')}
</section>
<section data-track-role="footage">
${footageClips.join('\n')}
</section>
<section data-track-role="music">
${audioClip}
</section>
</body>
</html>
`;
}

const cloudTimelineDir = path.join(PROJ, 'timelines', 'CloudPreview');
fs.mkdirSync(cloudTimelineDir, { recursive: true });
fs.writeFileSync(path.join(PROJ, 'film.html'), buildFilmHtml('windows'), 'utf8');
fs.writeFileSync(path.join(cloudTimelineDir, 'film.html'), buildFilmHtml('cloud'), 'utf8');

// 4. Generate Windows one-click hydration script (.mjs + .cmd, bypassing PowerShell .ps1 ExecutionPolicy!)
const syncMjs = `import fs from 'node:fs';
import path from 'node:path';
import { FILM_SPEC, CHAPTERS, auditCompliance } from './config.js';

const BASE = path.resolve(path.dirname(new URL(import.meta.url).pathname));
const audit = auditCompliance();
console.log('合规审计:', audit);
if (!audit.blacklistPass || !audit.egyptPass) {
  console.error('违反黑名单或埃及占比红线，已中止！');
  process.exit(1);
}

function linkOrCopy(src, relDest) {
  if (!src) return;
  const dest = path.join(BASE, relDest);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (!fs.existsSync(src)) {
    console.warn('[缺失] 未找到源素材:', src);
    return;
  }
  if (fs.statSync(src).isDirectory()) {
    console.log('[目录提示] 请手动挑选 1 段高光素材放至:', relDest, '来源目录:', src);
    return;
  }
  fs.copyFileSync(src, dest);
  console.log('[已同步]', relDest);
}

// Fonts
linkOrCopy(FILM_SPEC.fonts.handwriting.windowsSource, FILM_SPEC.fonts.handwriting.localFile);
linkOrCopy(FILM_SPEC.fonts.serif.windowsSource, FILM_SPEC.fonts.serif.localFile);

// Audio
if (fs.existsSync(FILM_SPEC.audio.master.windowsSource)) {
  linkOrCopy(FILM_SPEC.audio.master.windowsSource, FILM_SPEC.audio.master.localFile);
} else {
  linkOrCopy(FILM_SPEC.audio.master.fallbackWav, 'assets/audio/music.wav');
}

// Clips & Polaroids
for (const ch of CHAPTERS) {
  for (const c of ch.clips) linkOrCopy(c.windowsSource, c.localFile);
  for (const p of [...(ch.polaroidWall || []), ...(ch.cornerPolaroids || [])]) {
    linkOrCopy(p.windowsSource, p.file);
  }
}

console.log('\\n同步完成！现在运行: npx -y openfilm@latest open .');
`;

const syncCmd = `@echo off
chcp 65001 >nul
echo === 2026 年度个人视觉大片 · OpenFilm 本地素材一键同步与启动 ===
node "%~dp0sync-windows-assets.mjs"
echo.
echo 正在启动 OpenFilm Studio 网页微调界面...
cd /d "%~dp0"
npx.cmd -y openfilm@latest open .
pause
`;

fs.writeFileSync(path.join(PROJ, 'sync-windows-assets.mjs'), syncMjs, 'utf8');
fs.writeFileSync(path.join(PROJ, 'sync-windows-assets.cmd'), syncCmd, 'utf8');

console.log('Generated 55.1s OpenFilm project at:', PROJ);
