import fs from 'node:fs';
import path from 'node:path';
import { getEffectById, resolveParams } from '../effects-registry/index.js';
import { cssEasingFor } from './effect-runtime.js';

function intensityFactor(intensity = 3) {
  const lvl = Math.max(1, Math.min(5, Number(intensity) || 3));
  return [0, 0.42, 0.72, 1.0, 1.38, 1.82][lvl];
}

function escapeAttr(str) {
  return String(str).replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/"/g, '&quot;');
}

/**
 * Generate a standalone, deterministic OpenFilm Protocol 0.1 page (`window.film`)
 * that imports `./effect-runtime.js` so preview and rendered output match pixel-for-pixel.
 */
function buildOverlayPageHtml(effect, params) {
  const safeJson = JSON.stringify({ id: effect.id, name: effect.name, params }, null, 2)
    .replace(/<\/script/gi, '<\\/script');
  const dur = Math.max(0.5, Number(params.duration) || 3.5);

  return `<!doctype html>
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
  duration: ${dur.toFixed(3)},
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
}

/**
 * Compile one or more selected effects + parameters into a valid OpenFilm project:
 * - Syncs shared `effect-runtime.js` into `project/effects/`
 * - Generates deterministic `window.film` pages for overlay effects
 * - Compiles native CSS `@keyframes`, `--fx-*`, `--of-*`, `data-link` transitions,
 *   and `overrides` (`fade`, `audio.enhance`, `audio.duck`) into `project/film.html`
 * - Writes `project/applied-presets.json` for zero-token reuse
 */
export function applyEffectsToOpenFilmProject({
  projectDir,
  engineDir,
  effects = [],
  footageMode = 'photos',
  targetClip = 'shot-1'
}) {
  const absProject = path.resolve(projectDir);
  const effectsOutDir = path.join(absProject, 'effects');
  fs.mkdirSync(effectsOutDir, { recursive: true });

  // Keep project self-contained by copying shared effect-runtime.js
  fs.copyFileSync(
    path.join(path.resolve(engineDir), 'effect-runtime.js'),
    path.join(effectsOutDir, 'effect-runtime.js')
  );

  // Normalize effect list with defaults
  const resolvedList = [];
  for (const item of effects) {
    const def = getEffectById(item.id);
    if (!def) continue;
    resolvedList.push({
      def,
      params: resolveParams(def.id, item.params || {})
    });
  }

  // Choose shots based on footage mode (user photos or self-made vector scenes)
  const shotSources = footageMode === 'demo'
    ? [
        { id: 'shot-1', src: 'assets/demo-scene-a.svg', dur: 4.5, at: 0 },
        { id: 'shot-2', src: 'assets/demo-scene-b.svg', dur: 4.5, at: 4.5 },
        { id: 'shot-3', src: 'assets/demo-scene-a.svg', dur: 3.0, at: 9.0 }
      ]
    : [
        { id: 'shot-1', src: 'assets/photos/photo-2.jpg', dur: 4.5, at: 0 },
        { id: 'shot-2', src: 'assets/photos/photo-6.jpg', dur: 4.5, at: 4.5 },
        { id: 'shot-3', src: 'assets/photos/photo-10.jpg', dur: 3.0, at: 9.0 }
      ];

  const cssRules = [];
  const overlayClips = [];
  const transitionClips = [];
  const sfxClips = [];
  const generatedPages = [];
  const notes = [];

  // Track clip-specific modifiers for shot-1, shot-2, shot-3
  const clipAnims = { 'shot-1': [], 'shot-2': [], 'shot-3': [] };
  const clipStyles = { 'shot-1': [], 'shot-2': [], 'shot-3': [] };
  const clipOverrides = { 'shot-1': {}, 'shot-2': {}, 'shot-3': {}, 'voice-1': {}, 'bgm-1': {} };

  let splitShot2ForDissolve = null;
  let enableParallaxFg = null;
  let enableBokehFg = null;

  // Apply beat sync alignment if A04 present
  const beatEffect = resolvedList.find((x) => x.def.id === 'A04');
  if (beatEffect) {
    const beatsPath = path.join(absProject, 'assets', 'beats.json');
    if (fs.existsSync(beatsPath)) {
      const beatData = JSON.parse(fs.readFileSync(beatsPath, 'utf8'));
      const cutBeat = beatData.beats.find((b) => b >= 4.0) ?? 4.0;
      shotSources[0].dur = cutBeat;
      shotSources[1].at = cutBeat;
      shotSources[1].dur = 4.5;
      shotSources[2].at = Number((cutBeat + 4.5).toFixed(3));
      notes.push(`A04 节拍同步：已读取 assets/beats.json (${beatData.bpm} BPM)，将主切点对齐到 ${cutBeat}s 鼓点。`);
    }
  }

  for (const { def, params } of resolvedList) {
    const id = def.id;
    const fac = intensityFactor(params.intensity);
    const dur = Math.max(0.3, (Number(params.duration) || 3) / (Number(params.speed) || 1));
    const start = Math.max(0, Number(params.startTime) || 0);
    const ease = cssEasingFor(params.easing);
    const targetId = clipAnims[targetClip] ? targetClip : 'shot-1';

    // 1. Subtitles (S01-S05) & Infographics (I01-I05) & VFX overlays (V01, V02, V05)
    if (
      def.category === 'subtitles' ||
      def.category === 'infographics' ||
      ['V01', 'V02', 'V05'].includes(id)
    ) {
      const pageFile = `fx-${id.toLowerCase()}.html`;
      const html = buildOverlayPageHtml(def, params);
      fs.writeFileSync(path.join(effectsOutDir, pageFile), html, 'utf8');
      generatedPages.push(`effects/${pageFile}`);

      const loopAttr = id === 'V05' ? ' data-openfilm-loop' : '';
      const clipDur = id === 'V05' ? Math.max(dur, 9) : dur;
      overlayClips.push(
        `  <iframe id="fx-${id.toLowerCase()}" src="effects/${pageFile}#t=0,${clipDur.toFixed(2)}" at="${start.toFixed(2)}"${loopAttr} style="left: 0px; top: 0px; width: 1920px; height: 1080px"></iframe>`
      );
      if (id === 'V02') {
        clipStyles[targetId].push(`--of-vignette: ${(0.25 * fac).toFixed(2)}`);
      }
      if (id === 'V01') {
        clipStyles[targetId].push(`--fx-glow: ${(4 * fac).toFixed(1)}px`);
      }
      notes.push(`${id} (${def.name})：已生成确定性 OpenFilm 叠加页 effects/${pageFile} 并挂载至时间线 ${start.toFixed(2)}s。`);
    }

    // 2. Camera motion (C01-C05) -> Native film.html @keyframes
    else if (def.category === 'camera') {
      const kf = `fx-${id.toLowerCase()}-${targetId}`;
      if (id === 'C01') {
        const endScale = (1 + 0.14 * fac).toFixed(3);
        cssRules.push(`  @keyframes ${kf} { from { scale: 1; } to { scale: ${endScale}; } }`);
        clipAnims[targetId].push(`${kf} ${dur.toFixed(2)}s ${ease} both`);
      } else if (id === 'C02') {
        const startScale = (1 + 0.14 * fac).toFixed(3);
        cssRules.push(`  @keyframes ${kf} { from { scale: ${startScale}; } to { scale: 1; } }`);
        clipAnims[targetId].push(`${kf} ${dur.toFixed(2)}s ${ease} both`);
      } else if (id === 'C03') {
        const amp = Math.round(90 * fac);
        const safeScale = (1 + 0.14 * fac).toFixed(3);
        const dir = params.direction === 'left' ? -1 : 1;
        cssRules.push(
          `  @keyframes ${kf} { from { scale: ${safeScale}; translate: ${-amp * dir}px 0; } to { scale: ${safeScale}; translate: ${amp * dir}px 0; } }`
        );
        clipAnims[targetId].push(`${kf} ${dur.toFixed(2)}s ${ease} both`);
      } else if (id === 'C04') {
        const punchScale = (1 + 0.28 * fac).toFixed(3);
        const dx = params.direction === 'left' ? Math.round(110 * fac) : params.direction === 'right' ? -Math.round(110 * fac) : 0;
        const dy = params.direction === 'up' ? Math.round(70 * fac) : 0;
        cssRules.push(
          `  @keyframes ${kf} { 0% { scale: 1; translate: 0 0; } 100% { scale: ${punchScale}; translate: ${dx}px ${dy}px; } }`
        );
        clipAnims[targetId].push(`${kf} ${Math.min(1.4, dur).toFixed(2)}s ${ease} ${start.toFixed(2)}s both`);
      } else if (id === 'C05') {
        const bgAmp = Math.round(32 * fac);
        const fgAmp = Math.round(92 * fac);
        const safeScale = (1 + 0.1 * fac).toFixed(3);
        const dir = params.direction === 'left' ? -1 : 1;
        cssRules.push(
          `  @keyframes ${kf}-bg { from { scale: ${safeScale}; translate: ${-bgAmp * dir}px 0; } to { scale: ${safeScale}; translate: ${bgAmp * dir}px 0; } }`
        );
        cssRules.push(
          `  @keyframes ${kf}-fg { from { scale: 1.06; translate: ${-fgAmp * dir}px 0; } to { scale: 1.06; translate: ${fgAmp * dir}px 0; } }`
        );
        clipAnims[targetId].push(`${kf}-bg ${dur.toFixed(2)}s ${ease} both`);
        enableParallaxFg = { targetId, kf: `${kf}-fg`, dur, ease };
        notes.push(`C05 视差运动：已构建背景/前景错速双轨动画（若需对单张人像实拍自动分离主体，可在 OpenFilm Studio 开启 --of-cutout: 1）。`);
      }
      if (id !== 'C05') {
        notes.push(`${id} (${def.name})：已写入 OpenFilm 原生 @keyframes ${kf} 到 ${targetId}。`);
      }
    }

    // 3. Transitions (T01-T05) at cut between shot-1 and shot-2
    else if (def.category === 'transitions') {
      const cutAt = shotSources[1].at;
      const tDur = Math.min(2.0, Math.max(0.25, dur));
      const tStart = Math.max(0, cutAt - tDur);

      if (id === 'T01') {
        // Official OpenFilm SPEC.md cross-dissolve using data-link + fade
        splitShot2ForDissolve = { tDur, cutAt, tStart };
        notes.push(`T01 交叉渐隐：已按 OpenFilm SPEC 标准生成 data-link 双轨叠化 (${tDur.toFixed(2)}s)。`);
      } else if (id === 'T02') {
        const dir = params.direction || 'left';
        const blurPx = (14 * fac).toFixed(1);
        const outX = dir === 'left' ? '-100vw' : dir === 'right' ? '100vw' : '0';
        const outY = dir === 'up' ? '-100vh' : dir === 'down' ? '100vh' : '0';
        const inX = dir === 'left' ? '100vw' : dir === 'right' ? '-100vw' : '0';
        const inY = dir === 'up' ? '100vh' : dir === 'down' ? '-100vh' : '0';
        cssRules.push(
          `  @keyframes fx-t02-out { 0% { translate: 0 0; --fx-blur: 0px; } 50% { --fx-blur: ${blurPx}px; } 100% { translate: ${outX} ${outY}; --fx-blur: 0px; } }`
        );
        cssRules.push(
          `  @keyframes fx-t02-in { 0% { translate: ${inX} ${inY}; --fx-blur: ${blurPx}px; } 100% { translate: 0 0; --fx-blur: 0px; } }`
        );
        clipStyles['shot-1'].push('filter: blur(var(--fx-blur, 0px))');
        clipAnims['shot-1'].push(`fx-t02-out ${tDur.toFixed(2)}s ${ease} calc(var(--clip-length) - ${tDur.toFixed(2)}s) both`);
        transitionClips.push(
          `  <img id="tr-t02-in" src="${shotSources[1].src}#t=0,${tDur.toFixed(2)}" at="${tStart.toFixed(2)}" class="shot" style="left: 0px; top: 0px; width: 1920px; height: 1080px; filter: blur(var(--fx-blur, 0px)); animation: fx-t02-in ${tDur.toFixed(2)}s ${ease} both">`
        );
        notes.push(`T02 模糊滑动：已生成 --fx-blur + translate 双轨甩镜转场 (${tDur.toFixed(2)}s)。`);
      } else if (id === 'T03') {
        const dir = params.direction || 'right';
        let fromClip = 'inset(0 100% 0 0)';
        let toClip = 'inset(0 0% 0 0)';
        if (dir === 'left') fromClip = 'inset(0 0 0 100%)';
        else if (dir === 'down') fromClip = 'inset(0 0 100% 0)';
        else if (dir === 'up') fromClip = 'inset(100% 0 0 0)';
        else if (dir === 'in') {
          fromClip = 'circle(0% at 50% 50%)';
          toClip = 'circle(75% at 50% 50%)';
        }
        cssRules.push(`  @keyframes fx-t03-wipe { from { clip-path: ${fromClip}; } to { clip-path: ${toClip}; } }`);
        transitionClips.push(
          `  <img id="tr-t03-wipe" src="${shotSources[1].src}#t=0,${tDur.toFixed(2)}" at="${tStart.toFixed(2)}" class="shot" style="left: 0px; top: 0px; width: 1920px; height: 1080px; animation: fx-t03-wipe ${tDur.toFixed(2)}s ${ease} both">`
        );
        notes.push(`T03 遮罩揭示：已生成 clip-path 动态揭示转场 (${dir}, ${tDur.toFixed(2)}s)。`);
      } else if (id === 'T04') {
        const zoomOut = params.direction === 'out';
        const blurPx = (12 * fac).toFixed(1);
        const sOut = zoomOut ? (1 - 0.25 * fac).toFixed(2) : (1 + 0.5 * fac).toFixed(2);
        const sIn = zoomOut ? (1 + 0.35 * fac).toFixed(2) : '0.78';
        cssRules.push(
          `  @keyframes fx-t04-out { 0% { scale: 1; --fx-blur: 0px; } 100% { scale: ${sOut}; --fx-blur: ${blurPx}px; } }`
        );
        cssRules.push(
          `  @keyframes fx-t04-in { 0% { scale: ${sIn}; opacity: 0; --fx-blur: ${blurPx}px; } 100% { scale: 1; opacity: 1; --fx-blur: 0px; } }`
        );
        clipStyles['shot-1'].push('filter: blur(var(--fx-blur, 0px))');
        clipAnims['shot-1'].push(`fx-t04-out ${tDur.toFixed(2)}s ease-in calc(var(--clip-length) - ${tDur.toFixed(2)}s) both`);
        transitionClips.push(
          `  <img id="tr-t04-in" src="${shotSources[1].src}#t=0,${tDur.toFixed(2)}" at="${tStart.toFixed(2)}" class="shot" style="left: 0px; top: 0px; width: 1920px; height: 1080px; filter: blur(var(--fx-blur, 0px)); animation: fx-t04-in ${tDur.toFixed(2)}s ${ease} both">`
        );
        notes.push(`T04 缩放转场：已生成冲刺缩放 + 模糊联动转场 (${tDur.toFixed(2)}s)。`);
      } else if (id === 'T05') {
        const sPeak = (1 + 0.2 * fac).toFixed(2);
        cssRules.push(`  @keyframes fx-t05-out { from { scale: 1; } to { scale: ${sPeak}; } }`);
        cssRules.push(`  @keyframes fx-t05-in { from { scale: ${sPeak}; } to { scale: 1; } }`);
        clipStyles['shot-1'].push('--fx-ax: 280px; --fx-ay: 20px');
        clipStyles['shot-2'].push('--fx-ax: 280px; --fx-ay: 20px');
        clipAnims['shot-1'].push(`fx-t05-out ${(tDur / 2).toFixed(2)}s ease-in calc(var(--clip-length) - ${(tDur / 2).toFixed(2)}s) both`);
        clipAnims['shot-2'].push(`fx-t05-in ${(tDur / 2).toFixed(2)}s ease-out both`);
        notes.push(`T05 匹配剪辑：已对齐 shot-1 与 shot-2 的焦点锚点 (--fx-ax/--fx-ay) 并注入快切缩放衔接。`);
      }
    }

    // 4. Clip-level VFX (V03 Bokeh, V04 Motion Blur)
    else if (id === 'V03') {
      const blurPx = (10 * fac).toFixed(1);
      clipStyles[targetId].push(`--fx-blur: ${blurPx}px; filter: blur(var(--fx-blur, 0px))`);
      enableBokehFg = { targetId };
      notes.push(`V03 背景虚化：已对背景层注入 --fx-blur: ${blurPx}px，并构建前景聚焦层（实拍人像可在 Studio 启用 --of-cutout: 1 精细抠像）。`);
    } else if (id === 'V04') {
      const mb = Math.min(100, Math.round(35 * fac));
      clipStyles[targetId].push(`--of-motion-blur: ${mb}`);
      notes.push(`V04 运动模糊：已写入 OpenFilm 原生 --of-motion-blur: ${mb}（支持 --blur 多采样渲染）。`);
    }

    // 5. Audio Effects (A01-A05)
    else if (id === 'A01') {
      const fadeSec = Math.min(3.0, Math.max(0.3, Number(params.duration) || 1.5));
      const dir = params.direction || 'both';
      clipOverrides['bgm-1'].fade = [
        dir === 'out' ? 0 : Number(fadeSec.toFixed(2)),
        dir === 'in' ? 0 : Number(fadeSec.toFixed(2))
      ];
      notes.push(`A01 音量淡入淡出：已写入 bgm-1 原生 overrides fade: [${clipOverrides['bgm-1'].fade.join(', ')}]。`);
    } else if (id === 'A02') {
      const enhance = Number(Math.min(1, 0.32 + 0.16 * fac).toFixed(2));
      const denoise = Number(Math.min(1, 0.25 + 0.16 * fac).toFixed(2));
      const midBoost = Number(Math.min(6, 1.5 * fac).toFixed(1));
      const hiBoost = Number(Math.min(6, 2.0 * fac).toFixed(1));
      clipOverrides['voice-1'].audio = {
        ...(clipOverrides['voice-1'].audio || {}),
        enhance,
        denoise,
        eq: [-1.5, midBoost, hiBoost]
      };
      notes.push(`A02 人声突出：已写入 voice-1 原生 audio enhance=${enhance}, denoise=${denoise}, eq=[-1.5,${midBoost},${hiBoost}]。`);
    } else if (id === 'A03') {
      const duckDb = Math.min(24, Math.max(4, Math.round(5 + 4.5 * fac)));
      clipOverrides['bgm-1'].audio = {
        ...(clipOverrides['bgm-1'].audio || {}),
        duck: duckDb
      };
      notes.push(`A03 背景音乐压低：已写入 bgm-1 原生 audio.duck = ${duckDb} dB（人声自动闪避）。`);
    } else if (id === 'A05') {
      const sfxAt = Math.max(0, Number(params.startTime ?? (shotSources[1].at - 0.35)));
      const sfxVol = Number(Math.min(1.2, 0.55 + 0.15 * fac).toFixed(2));
      sfxClips.push(
        `  <audio id="sfx-a05" data-sound-role="sfx" src="assets/sfx-whoosh.wav#t=0,0.85" at="${sfxAt.toFixed(2)}" volume="${sfxVol}" overrides='[{"fade":[0.04,0.18]}]'></audio>`
      );
      notes.push(`A05 转场音效：已在 ${sfxAt.toFixed(2)}s 落点挂载 assets/sfx-whoosh.wav (volume=${sfxVol})。`);
    }
  }

  // Helper to build clip tag attributes cleanly
  function renderShotTag(shot, extraOverride = {}) {
    const styles = ['left: 0px', 'top: 0px', 'width: 1920px', 'height: 1080px', ...clipStyles[shot.id]];
    if (clipAnims[shot.id].length > 0) {
      styles.push(`animation: ${clipAnims[shot.id].join(', ')}`);
    }
    const ov = { ...clipOverrides[shot.id], ...extraOverride };
    const ovAttr = Object.keys(ov).length > 0 ? ` overrides='${escapeAttr(JSON.stringify([ov]))}'` : '';
    const linkAttr = shot.dataLink ? ` data-link="${shot.dataLink}"` : '';
    const frag = shot.frag || `#t=0,${shot.dur.toFixed(2)}`;
    return `  <img id="${shot.id}"${linkAttr} src="${shot.src}${frag}" at="${shot.at.toFixed(2)}" class="shot" style="${styles.join('; ')}"${ovAttr}>`;
  }

  // Assemble footage track clips
  const footageClips = [];
  for (const shot of shotSources) {
    if (shot.id === 'shot-2' && splitShot2ForDissolve) {
      const { tDur, cutAt, tStart } = splitShot2ForDissolve;
      transitionClips.push(
        `  <img id="shot-2-in" data-link="shot-2" src="${shot.src}#t=0,${tDur.toFixed(2)}" at="${tStart.toFixed(2)}" class="shot" style="left: 0px; top: 0px; width: 1920px; height: 1080px" overrides='[{"fade":[${tDur.toFixed(2)},0]}]'>`
      );
      footageClips.push(
        renderShotTag({
          ...shot,
          id: 'shot-2',
          dataLink: 'shot-2',
          frag: `#t=0,${Math.max(0.5, shot.dur - tDur).toFixed(2)}`,
          at: cutAt
        })
      );
    } else {
      footageClips.push(renderShotTag(shot));
    }
  }

  // Optional parallax or bokeh foreground track
  const fgClips = [];
  if (enableParallaxFg) {
    const s = shotSources.find((x) => x.id === enableParallaxFg.targetId) || shotSources[0];
    fgClips.push(
      `  <img id="fg-parallax" src="${s.src}#t=0,${s.dur.toFixed(2)}" at="${s.at.toFixed(2)}" class="shot" style="left: 420px; top: 140px; width: 1080px; height: 800px; border-radius: 28px; animation: ${enableParallaxFg.kf} ${enableParallaxFg.dur.toFixed(2)}s ${enableParallaxFg.ease} both">`
    );
  }
  if (enableBokehFg) {
    const s = shotSources.find((x) => x.id === enableBokehFg.targetId) || shotSources[0];
    fgClips.push(
      `  <img id="fg-bokeh" src="${s.src}#t=0,${s.dur.toFixed(2)}" at="${s.at.toFixed(2)}" class="shot" style="left: 0px; top: 0px; width: 1920px; height: 1080px; clip-path: ellipse(26% 42% at 50% 52%)">`
    );
  }

  // Audio tracks
  const voiceOv = Object.keys(clipOverrides['voice-1']).length > 0
    ? ` overrides='${escapeAttr(JSON.stringify([clipOverrides['voice-1']]))}'`
    : '';
  const bgmOv = Object.keys(clipOverrides['bgm-1']).length > 0
    ? ` overrides='${escapeAttr(JSON.stringify([clipOverrides['bgm-1']]))}'`
    : '';

  // Build sections strictly omitting empty tracks (OpenFilm SPEC compliance)
  const sections = [];
  if (overlayClips.length > 0) {
    sections.push(`<section data-track-role="overlays">\n${overlayClips.join('\n')}\n</section>`);
  }
  if (transitionClips.length > 0) {
    sections.push(`<section data-track-role="transitions">\n${transitionClips.join('\n')}\n</section>`);
  }
  if (fgClips.length > 0) {
    sections.push(`<section data-track-role="foreground">\n${fgClips.join('\n')}\n</section>`);
  }
  sections.push(`<section data-track-role="footage">\n${footageClips.join('\n')}\n</section>`);
  sections.push(
    `<section data-track-role="voice">\n  <audio id="voice-1" data-sound-role="voice" src="assets/demo-voice.wav#t=0,12" at="0" volume="0.9"${voiceOv}></audio>\n</section>`
  );
  sections.push(
    `<section data-track-role="music">\n  <audio id="bgm-1" data-sound-role="music" src="assets/demo-bgm.wav#t=0,12" at="0" volume="0.45"${bgmOv}></audio>\n</section>`
  );
  if (sfxClips.length > 0) {
    sections.push(`<section data-track-role="sfx">\n${sfxClips.join('\n')}\n</section>`);
  }

  const filmHtml = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1920, height=1080">
<style>
  .shot { object-fit: cover; }
${cssRules.join('\n')}
</style>
</head>
<body>
${sections.join('\n')}
</body>
</html>
`;

  const filmPath = path.join(absProject, 'film.html');
  fs.writeFileSync(filmPath, filmHtml, 'utf8');

  const manifest = {
    updatedAt: new Date().toISOString(),
    footageMode,
    targetClip,
    appliedEffects: resolvedList.map(({ def, params }) => ({
      id: def.id,
      name: def.name,
      category: def.category,
      supportStatus: def.supportStatus,
      params
    })),
    generatedPages,
    notes
  };
  fs.writeFileSync(
    path.join(absProject, 'applied-presets.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );

  return {
    ok: true,
    filmPath,
    filmHtml,
    manifest
  };
}
