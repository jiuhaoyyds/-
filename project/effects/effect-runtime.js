/**
 * OpenFilm Shared Deterministic Effect Runtime Engine
 * --------------------------------------------------
 * Pure function of time `t`: same (effectId, params, t) ALWAYS draws the exact
 * same pixels. Used identically by:
 *   1. Visual Effect Selector preview cards (all 30 effects)
 *   2. Multi-effect Combo Preview stage
 *   3. Generated OpenFilm `window.film` pages (`project/effects/*.html`)
 */

export const EASINGS = {
  linear: (x) => clamp01(x),
  'ease-out': (x) => {
    const t = clamp01(x);
    return 1 - Math.pow(1 - t, 3);
  },
  'ease-in': (x) => {
    const t = clamp01(x);
    return t * t * t;
  },
  'ease-in-out': (x) => {
    const t = clamp01(x);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  },
  'expo-out': (x) => {
    const t = clamp01(x);
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  },
  spring: (x) => {
    const t = clamp01(x);
    if (t === 0 || t === 1) return t;
    return 1 - Math.exp(-6.5 * t) * Math.cos(t * Math.PI * 3.1);
  }
};

export function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function easeValue(name, x) {
  const fn = EASINGS[name] || EASINGS['ease-out'];
  return fn(clamp01(x));
}

export function cssEasingFor(name) {
  switch (name) {
    case 'linear': return 'linear';
    case 'ease-in': return 'cubic-bezier(0.42, 0, 1, 1)';
    case 'ease-out': return 'cubic-bezier(0, 0, 0.58, 1)';
    case 'ease-in-out': return 'cubic-bezier(0.42, 0, 0.58, 1)';
    case 'expo-out': return 'cubic-bezier(0.16, 1, 0.3, 1)';
    case 'spring': return 'cubic-bezier(0.34, 1.56, 0.64, 1)';
    default: return 'cubic-bezier(0.42, 0, 0.58, 1)';
  }
}

export function hexToRgba(hex, alpha = 1) {
  const clean = String(hex || '#f59e0b').replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function intensityFactor(intensity = 3) {
  const lvl = Math.max(1, Math.min(5, Number(intensity) || 3));
  return [0, 0.42, 0.72, 1.0, 1.38, 1.82][lvl];
}

function seededRand(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Draw image with CSS object-fit: cover semantics into (w, h).
 */
export function drawCoverImage(ctx, img, w, h, fallbackIndex = 0) {
  if (img && img.complete && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    return;
  }
  drawProceduralScene(ctx, w, h, fallbackIndex);
}

/**
 * Self-made deterministic procedural demo scenes (zero external dependency fallback).
 */
export function drawProceduralScene(ctx, w, h, variant = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  if (variant % 2 === 0) {
    g.addColorStop(0, '#0b1526');
    g.addColorStop(0.5, '#193556');
    g.addColorStop(0.84, '#3a5d7c');
    g.addColorStop(1, '#d8925a');
  } else {
    g.addColorStop(0, '#161b29');
    g.addColorStop(0.45, '#3b3246');
    g.addColorStop(0.76, '#b85d3b');
    g.addColorStop(1, '#f2a65a');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Sun glow
  const sx = w * (variant % 2 === 0 ? 0.68 : 0.72);
  const sy = h * (variant % 2 === 0 ? 0.56 : 0.52);
  const rad = ctx.createRadialGradient(sx, sy, 2, sx, sy, w * 0.32);
  rad.addColorStop(0, 'rgba(255,244,210,0.92)');
  rad.addColorStop(0.35, 'rgba(246,174,92,0.42)');
  rad.addColorStop(1, 'rgba(246,174,92,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  ctx.beginPath();
  ctx.arc(sx, sy, Math.min(w, h) * 0.068, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,247,226,0.9)';
  ctx.fill();

  if (variant % 2 === 0) {
    // Alpine silhouette
    ctx.beginPath();
    ctx.moveTo(0, h * 0.78);
    ctx.lineTo(w * 0.18, h * 0.48);
    ctx.lineTo(w * 0.34, h * 0.6);
    ctx.lineTo(w * 0.47, h * 0.32);
    ctx.lineTo(w * 0.64, h * 0.58);
    ctx.lineTo(w * 0.79, h * 0.42);
    ctx.lineTo(w, h * 0.68);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = '#142235';
    ctx.fill();

    // Snow ridge highlight
    ctx.beginPath();
    ctx.moveTo(w * 0.47, h * 0.32);
    ctx.lineTo(w * 0.52, h * 0.41);
    ctx.lineTo(w * 0.48, h * 0.44);
    ctx.lineTo(w * 0.445, h * 0.40);
    ctx.closePath();
    ctx.fillStyle = 'rgba(232,238,247,0.75)';
    ctx.fill();

    // Foreground ridge + summit flag
    ctx.beginPath();
    ctx.moveTo(0, h * 0.86);
    ctx.lineTo(w * 0.28, h * 0.66);
    ctx.lineTo(w * 0.54, h * 0.78);
    ctx.lineTo(w * 0.82, h * 0.64);
    ctx.lineTo(w, h * 0.76);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = '#09101a';
    ctx.fill();
  } else {
    // Sunset sea horizon + reflections
    ctx.fillStyle = '#182436';
    ctx.fillRect(0, h * 0.58, w, h * 0.42);
    ctx.fillStyle = 'rgba(251,191,36,0.42)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(sx, h * (0.64 + i * 0.075), w * (0.14 - i * 0.022), h * 0.011, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(0, h * 0.62);
    ctx.quadraticCurveTo(w * 0.2, h * 0.55, w * 0.35, h * 0.62);
    ctx.lineTo(w * 0.35, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = '#0e1420';
    ctx.fill();
  }
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/**
 * Compute camera transform (scale, tx, ty, blurPx) for camera effects C01-C05.
 */
export function computeCameraTransform(effectId, params, localT, w, h) {
  const fac = intensityFactor(params.intensity);
  const dur = Math.max(0.3, (params.duration || 4) / (params.speed || 1));
  const rawP = clamp01(localT / dur);
  const p = easeValue(params.easing || 'ease-in-out', rawP);

  let scale = 1;
  let tx = 0;
  let ty = 0;
  let fgShiftX = 0;
  let fgShiftY = 0;

  if (effectId === 'C01') {
    const delta = 0.14 * fac;
    scale = 1 + delta * p;
  } else if (effectId === 'C02') {
    const delta = 0.14 * fac;
    scale = 1 + delta * (1 - p);
  } else if (effectId === 'C03') {
    const amp = w * 0.065 * fac;
    scale = 1 + 0.14 * fac;
    const dir = params.direction === 'left' ? -1 : 1;
    tx = (p - 0.5) * 2 * amp * dir;
  } else if (effectId === 'C04') {
    const punchDur = Math.min(0.65, dur * 0.45);
    const punchP = easeValue(params.easing || 'expo-out', clamp01(localT / punchDur));
    scale = 1 + 0.28 * fac * punchP;
    if (params.direction === 'left') tx = w * 0.08 * fac * punchP;
    else if (params.direction === 'right') tx = -w * 0.08 * fac * punchP;
    else if (params.direction === 'up') ty = h * 0.06 * fac * punchP;
  } else if (effectId === 'C05') {
    const amp = w * 0.045 * fac;
    scale = 1 + 0.09 * fac;
    const dir = params.direction === 'left' ? -1 : 1;
    const isVert = params.direction === 'up' || params.direction === 'down';
    const vDir = params.direction === 'up' ? -1 : 1;
    if (isVert) {
      ty = (p - 0.5) * amp * 0.7 * vDir;
      fgShiftY = (p - 0.5) * amp * 2.1 * vDir;
    } else {
      tx = (p - 0.5) * amp * 0.7 * dir;
      fgShiftX = (p - 0.5) * amp * 2.1 * dir;
    }
  }
  return { scale, tx, ty, fgShiftX, fgShiftY, p };
}

/**
 * Draw base footage with optional camera effect (C01-C05) and VFX clip modifiers (V03/V04).
 */
export function drawFootageLayer(ctx, w, h, imgA, cameraEffect, vfxEffects, t, isCardPreview = false) {
  ctx.save();
  let scale = 1;
  let tx = 0;
  let ty = 0;
  let fgShiftX = 0;
  let fgShiftY = 0;
  let isParallax = false;

  if (cameraEffect) {
    const localT = isCardPreview ? t : Math.max(0, t - (cameraEffect.params.startTime || 0));
    const xf = computeCameraTransform(cameraEffect.id, cameraEffect.params, localT, w, h);
    scale = xf.scale;
    tx = xf.tx;
    ty = xf.ty;
    fgShiftX = xf.fgShiftX;
    fgShiftY = xf.fgShiftY;
    isParallax = cameraEffect.id === 'C05';
  }

  // Check for V03 (Background Bokeh) or V04 (Motion Blur)
  const v03 = vfxEffects.find((e) => e.id === 'V03');
  const v04 = vfxEffects.find((e) => e.id === 'V04');

  if (v04) {
    const p = v04.params;
    const fac = intensityFactor(p.intensity);
    const dur = Math.max(0.4, (p.duration || 2.2) / (p.speed || 1));
    const lt = isCardPreview ? t : Math.max(0, t - (p.startTime || 0));
    const u = (lt % dur) / dur;
    const motionCurve = Math.sin(u * Math.PI);
    const shift = w * 0.032 * fac * motionCurve;
    const dir = p.direction || 'right';
    const dx = dir === 'left' ? -shift : dir === 'right' ? shift : 0;
    const dy = dir === 'up' ? -shift : dir === 'down' ? shift : 0;

    // Multi-sample directional motion blur smear (matches OpenFilm shutter averaging)
    const samples = 5;
    for (let i = 0; i < samples; i++) {
      const f = (i / (samples - 1)) - 0.5;
      ctx.save();
      ctx.globalAlpha = i === 0 ? 1 : 0.34;
      ctx.translate(w / 2 + tx + dx * f * 1.9, h / 2 + ty + dy * f * 1.9);
      ctx.scale(scale * (1 + 0.04 * fac * motionCurve), scale * (1 + 0.04 * fac * motionCurve));
      ctx.translate(-w / 2, -h / 2);
      drawCoverImage(ctx, imgA, w, h, 0);
      ctx.restore();
    }
    // Subtle shutter speed lines for visual clarity
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.14 * motionCurve * (p.opacity ?? 1)).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1, h * 0.004);
    for (let k = 0; k < 7; k++) {
      const ly = h * (0.14 + k * 0.12);
      const lx = ((k * 173 + lt * 420 * (p.speed || 1)) % (w * 1.2)) - w * 0.1;
      ctx.beginPath();
      if (dir === 'up' || dir === 'down') {
        const vx = w * (0.15 + k * 0.11);
        ctx.moveTo(vx, ly);
        ctx.lineTo(vx, ly + h * 0.14 * fac * motionCurve);
      } else {
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + w * 0.16 * fac * motionCurve, ly);
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  // Standard background footage draw
  ctx.save();
  if (v03) {
    const fac = intensityFactor(v03.params.intensity);
    const blurPx = Math.max(2, (w / 320) * 4.5 * fac);
    ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    ctx.translate(w / 2 + tx, h / 2 + ty);
    ctx.scale(scale * 1.07, scale * 1.07);
    ctx.translate(-w / 2, -h / 2);
  } else {
    ctx.translate(w / 2 + tx, h / 2 + ty);
    ctx.scale(scale, scale);
    ctx.translate(-w / 2, -h / 2);
  }
  drawCoverImage(ctx, imgA, w, h, 0);
  ctx.restore();

  // Foreground crisp subject inset for V03 (Bokeh)
  if (v03) {
    const p = v03.params;
    const fac = intensityFactor(p.intensity);
    const lt = isCardPreview ? t : Math.max(0, t - (p.startTime || 0));
    const settle = easeValue(p.easing || 'ease-out', clamp01(lt / 0.7));
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.54, w * 0.25, h * 0.39, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(w / 2 + tx, h / 2 + ty);
    ctx.scale(scale * (1 + 0.02 * settle), scale * (1 + 0.02 * settle));
    ctx.translate(-w / 2, -h / 2);
    drawCoverImage(ctx, imgA, w, h, 0);
    ctx.restore();

    // Soft bokeh orbs on defocused rim
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const rand = seededRand(303);
    for (let i = 0; i < 8; i++) {
      const bx = (i < 4 ? 0.06 + rand() * 0.2 : 0.74 + rand() * 0.2) * w;
      const by = (0.15 + rand() * 0.7) * h;
      const br = (0.02 + rand() * 0.032) * h * fac;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 224, 166, ${(0.16 * (p.opacity ?? 1)).toFixed(3)})`;
      ctx.fill();
    }
    ctx.restore();
  }

  // Foreground depth plane for C05 (2.5D Parallax)
  if (isParallax) {
    ctx.save();
    ctx.translate(fgShiftX, fgShiftY);
    // Crisp foreground mountain/subject silhouette frame showing clear parallax separation
    const r = Math.min(w, h) * 0.26;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.48)';
    ctx.shadowBlur = w * 0.04;
    drawRoundedRect(ctx, w * 0.5 - r * 0.72, h * 0.52 - r * 0.72, r * 1.44, r * 1.56, r * 0.14);
    ctx.clip();
    ctx.translate(w / 2 + fgShiftX * 0.35, h / 2 + fgShiftY * 0.35);
    ctx.scale(1.18, 1.18);
    ctx.translate(-w / 2, -h / 2);
    drawCoverImage(ctx, imgA, w, h, 0);
    ctx.restore();
    drawRoundedRect(ctx, w * 0.5 - r * 0.72, h * 0.52 - r * 0.72, r * 1.44, r * 1.56, r * 0.14);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = Math.max(1.2, w * 0.0025);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Render Transition effects T01-T05 blending Scene A -> Scene B.
 */
export function drawTransitionLayer(ctx, w, h, imgA, imgB, effectId, params, t, isCardPreview = false) {
  const fac = intensityFactor(params.intensity);
  const dur = Math.max(0.25, (params.duration || 0.85) / (params.speed || 1));

  // In card preview: hold Scene A (0..0.35), transition (0.35..0.35+dur), hold Scene B
  let rawP = 0;
  let phase = 'before';
  if (isCardPreview) {
    const holdA = 0.75;
    const cycle = holdA + dur + 1.05;
    const ct = t % cycle;
    if (ct < holdA) {
      phase = 'before';
      rawP = 0;
    } else if (ct < holdA + dur) {
      phase = 'during';
      rawP = (ct - holdA) / dur;
    } else {
      phase = 'after';
      rawP = 1;
    }
  } else {
    const start = Math.max(0, (params.startTime ?? 4.5) - dur / 2);
    if (t < start) {
      phase = 'before';
      rawP = 0;
    } else if (t <= start + dur) {
      phase = 'during';
      rawP = (t - start) / dur;
    } else {
      phase = 'after';
      rawP = 1;
    }
  }

  const p = easeValue(params.easing || 'ease-in-out', rawP);

  if (phase === 'before') {
    if (isCardPreview) drawCoverImage(ctx, imgA, w, h, 0);
    return { active: false, phase };
  }
  if (phase === 'after') {
    drawCoverImage(ctx, imgB, w, h, 1);
    return { active: false, phase };
  }

  const opacity = params.opacity ?? 1;

  if (effectId === 'T01') {
    // Cross Dissolve
    if (isCardPreview) drawCoverImage(ctx, imgA, w, h, 0);
    ctx.save();
    ctx.globalAlpha = p * opacity;
    drawCoverImage(ctx, imgB, w, h, 1);
    ctx.restore();
  } else if (effectId === 'T02') {
    // Whip Blur Slide
    const dir = params.direction || 'left';
    const blur = Math.sin(rawP * Math.PI) * (w / 320) * 6.5 * fac;
    const dxA = dir === 'left' ? -w * p : dir === 'right' ? w * p : 0;
    const dyA = dir === 'up' ? -h * p : dir === 'down' ? h * p : 0;
    const dxB = dir === 'left' ? w * (1 - p) : dir === 'right' ? -w * (1 - p) : 0;
    const dyB = dir === 'up' ? h * (1 - p) : dir === 'down' ? -h * (1 - p) : 0;

    ctx.save();
    ctx.filter = `blur(${blur.toFixed(1)}px)`;
    ctx.save();
    ctx.translate(dxA, dyA);
    drawCoverImage(ctx, imgA, w, h, 0);
    ctx.restore();
    ctx.save();
    ctx.translate(dxB, dyB);
    ctx.globalAlpha = opacity;
    drawCoverImage(ctx, imgB, w, h, 1);
    ctx.restore();
    ctx.restore();
  } else if (effectId === 'T03') {
    // Mask Wipe Reveal
    if (isCardPreview) drawCoverImage(ctx, imgA, w, h, 0);
    const dir = params.direction || 'right';
    ctx.save();
    ctx.beginPath();
    if (dir === 'right') ctx.rect(0, 0, w * p, h);
    else if (dir === 'left') ctx.rect(w * (1 - p), 0, w * p, h);
    else if (dir === 'down') ctx.rect(0, 0, w, h * p);
    else if (dir === 'up') ctx.rect(0, h * (1 - p), w, h * p);
    else {
      const maxR = Math.hypot(w, h) * 0.65;
      ctx.arc(w / 2, h / 2, maxR * p, 0, Math.PI * 2);
    }
    ctx.clip();
    ctx.globalAlpha = opacity;
    drawCoverImage(ctx, imgB, w, h, 1);
    ctx.restore();

    // Clean luminous wipe edge accent
    const edgeColor = params.color || '#f59e0b';
    const edgeW = Math.max(2, (w / 320) * 2.5 * fac);
    ctx.save();
    ctx.strokeStyle = hexToRgba(edgeColor, 0.9 * Math.sin(rawP * Math.PI));
    ctx.lineWidth = edgeW;
    ctx.beginPath();
    if (dir === 'right') {
      ctx.moveTo(w * p, 0); ctx.lineTo(w * p, h);
    } else if (dir === 'left') {
      ctx.moveTo(w * (1 - p), 0); ctx.lineTo(w * (1 - p), h);
    } else if (dir === 'down') {
      ctx.moveTo(0, h * p); ctx.lineTo(w, h * p);
    } else if (dir === 'up') {
      ctx.moveTo(0, h * (1 - p)); ctx.lineTo(w, h * (1 - p));
    } else {
      ctx.arc(w / 2, h / 2, Math.hypot(w, h) * 0.65 * p, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.restore();
  } else if (effectId === 'T04') {
    // Zoom Through Transition
    const zoomOut = params.direction === 'out';
    const blur = Math.sin(rawP * Math.PI) * (w / 320) * 5.5 * fac;
    const sA = zoomOut ? 1 - 0.35 * fac * p : 1 + 0.65 * fac * p;
    const sB = zoomOut ? 1 + 0.55 * fac * (1 - p) : 0.72 + 0.28 * p;
    ctx.save();
    ctx.filter = `blur(${blur.toFixed(1)}px)`;
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(Math.max(0.2, sA), Math.max(0.2, sA));
    ctx.translate(-w / 2, -h / 2);
    drawCoverImage(ctx, imgA, w, h, 0);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = clamp01((p - 0.15) / 0.7) * opacity;
    ctx.translate(w / 2, h / 2);
    ctx.scale(Math.max(0.2, sB), Math.max(0.2, sB));
    ctx.translate(-w / 2, -h / 2);
    drawCoverImage(ctx, imgB, w, h, 1);
    ctx.restore();
    ctx.restore();
  } else if (effectId === 'T05') {
    // Match Cut Bridge (Focal anchor lock + rhythmic snap cut)
    const half = rawP < 0.5;
    const subP = half ? easeValue('ease-in', rawP * 2) : easeValue('expo-out', (rawP - 0.5) * 2);
    const scaleA = 1 + 0.24 * fac * subP;
    const scaleB = 1.24 * (1 - 0.19 * subP) + 0.04 * (1 - subP);
    ctx.save();
    ctx.translate(w * 0.66, h * 0.52);
    ctx.scale(half ? scaleA : Math.max(1, scaleB), half ? scaleA : Math.max(1, scaleB));
    ctx.translate(-w * 0.66, -h * 0.52);
    drawCoverImage(ctx, half ? imgA : imgB, w, h, half ? 0 : 1);
    ctx.restore();

    // Subtle focal alignment reticle showing match-cut lock
    const flash = Math.sin(rawP * Math.PI);
    ctx.save();
    ctx.strokeStyle = hexToRgba(params.color || '#22d3ee', 0.78 * flash * opacity);
    ctx.lineWidth = Math.max(1.5, w * 0.004);
    const r = Math.min(w, h) * (0.14 - 0.04 * flash);
    ctx.beginPath();
    ctx.arc(w * 0.66, h * 0.52, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  return { active: true, phase, p };
}

/**
 * Draw overlay effects: Subtitles (S01-S05), VFX overlays (V01, V02, V05),
 * Infographics (I01-I05), and Audio visualizers (A01-A05).
 */
export function drawOverlayEffect(ctx, effectId, params, t, w, h, options = {}) {
  const isCardPreview = Boolean(options.isCardPreview);
  const fac = intensityFactor(params.intensity);
  const dur = Math.max(0.3, (params.duration || 3.0) / (params.speed || 1));
  const start = isCardPreview ? 0 : (params.startTime || 0);

  if (!isCardPreview && t < start) return;
  const localT = isCardPreview ? t : (t - start);
  if (!isCardPreview && !effectId.startsWith('V') && !effectId.startsWith('A') && localT > dur + 0.6) return;

  const opacity = params.opacity ?? 1;
  const accent = params.color || '#f59e0b';
  const unit = w / 360; // scales seamlessly from 360px card to 1920px 1080p OpenFilm stage!

  ctx.save();
  ctx.globalAlpha = opacity;

  // ===================== SUBTITLES (S01-S05) =====================
  if (effectId === 'S01') {
    const text = params.text || '海拔 5175 米 · 我们登顶萨武神山';
    const chars = Array.from(text);
    const p = easeValue(params.easing || 'linear', clamp01(localT / (dur * 0.85)));
    const activeCount = p * chars.length;

    const fontSize = Math.round((16 + 2 * fac) * unit);
    ctx.font = `700 ${fontSize}px "Noto Sans SC", "PingFang SC", sans-serif`;
    ctx.textBaseline = 'middle';

    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0);
    const padX = 14 * unit;
    const padY = 9 * unit;
    const boxY = h * 0.78;

    drawRoundedRect(ctx, (w - totalW) / 2 - padX, boxY - fontSize / 2 - padY, totalW + padX * 2, fontSize + padY * 2, 8 * unit);
    ctx.fillStyle = 'rgba(9, 12, 18, 0.72)';
    ctx.fill();

    let cx = (w - totalW) / 2;
    for (let i = 0; i < chars.length; i++) {
      const lit = clamp01(activeCount - i);
      const isCurrent = Math.abs(activeCount - i - 0.5) < 0.8;
      if (lit > 0.2) {
        ctx.fillStyle = accent;
        if (isCurrent) {
          ctx.save();
          ctx.shadowColor = hexToRgba(accent, 0.75);
          ctx.shadowBlur = 10 * unit * fac;
          ctx.fillText(chars[i], cx, boxY - 1.5 * unit * fac * lit);
          ctx.restore();
        } else {
          ctx.fillText(chars[i], cx, boxY);
        }
      } else {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
        ctx.fillText(chars[i], cx, boxY);
      }
      cx += widths[i];
    }
  } else if (effectId === 'S02') {
    const text = params.text || '穿越云海抵达 5175 米 主峰';
    const kw = params.keyword || '5175 米';
    const idx = kw ? text.indexOf(kw) : -1;
    const before = idx >= 0 ? text.slice(0, idx) : text;
    const match = idx >= 0 ? kw : '';
    const after = idx >= 0 ? text.slice(idx + kw.length) : '';

    const enterP = easeValue('ease-out', clamp01(localT / 0.45));
    const popStart = 0.35;
    const popDur = Math.max(0.4, 0.85 / (params.speed || 1));
    const popP = localT < popStart ? 0 : easeValue(params.easing || 'spring', clamp01((localT - popStart) / popDur));

    const baseSize = Math.round(16 * unit);
    const kwScale = 1 + (0.28 * fac) * popP;
    const yOff = (1 - enterP) * 14 * unit * (params.direction === 'down' ? -1 : 1);
    const baseY = h * 0.78 + yOff;

    ctx.textBaseline = 'middle';
    ctx.font = `600 ${baseSize}px "Noto Sans SC", "PingFang SC", sans-serif`;
    const wBefore = ctx.measureText(before).width;
    const wAfter = ctx.measureText(after).width;
    ctx.font = `800 ${baseSize}px "Noto Sans SC", "PingFang SC", sans-serif`;
    const wMatch = ctx.measureText(match).width;
    const gap = match ? 6 * unit : 0;
    const totalW = wBefore + wMatch * kwScale + wAfter + gap * 2;

    drawRoundedRect(ctx, (w - totalW) / 2 - 14 * unit, baseY - baseSize * 0.95, totalW + 28 * unit, baseSize * 1.9, 9 * unit);
    ctx.fillStyle = `rgba(9, 12, 18, ${(0.72 * enterP).toFixed(3)})`;
    ctx.fill();

    let cx = (w - totalW) / 2;
    ctx.globalAlpha = opacity * enterP;
    ctx.font = `600 ${baseSize}px "Noto Sans SC", "PingFang SC", sans-serif`;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(before, cx, baseY);
    cx += wBefore + gap;

    if (match) {
      const mCenterX = cx + (wMatch * kwScale) / 2;
      ctx.save();
      ctx.translate(mCenterX, baseY);
      ctx.scale(kwScale, kwScale);
      ctx.font = `800 ${baseSize}px "Noto Sans SC", "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = accent;
      ctx.shadowColor = hexToRgba(accent, 0.55);
      ctx.shadowBlur = 10 * unit;
      ctx.fillText(match, 0, 0);
      ctx.restore();
      cx += wMatch * kwScale + gap;
    }

    ctx.textAlign = 'left';
    ctx.font = `600 ${baseSize}px "Noto Sans SC", "PingFang SC", sans-serif`;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(after, cx, baseY);
  } else if (effectId === 'S03') {
    const text = params.text || 'DAY 04 // SAWU SHENSHAN 5175M';
    const chars = Array.from(text);
    const typeP = easeValue(params.easing || 'linear', clamp01(localT / (dur * 0.72)));
    const shown = Math.floor(typeP * chars.length);
    const sub = chars.slice(0, shown).join('');
    const cursorOn = Math.floor(localT * 3.5) % 2 === 0;

    const fontSize = Math.round((13.5 + 1.2 * fac) * unit);
    ctx.font = `700 ${fontSize}px "JetBrains Mono", "SF Mono", monospace`;
    ctx.textBaseline = 'middle';
    const fullW = ctx.measureText(text + ' ').width;
    const subW = ctx.measureText(sub).width;
    const bx = (w - fullW) / 2;
    const by = h * 0.78;

    drawRoundedRect(ctx, bx - 12 * unit, by - fontSize * 0.9, fullW + 24 * unit, fontSize * 1.8, 6 * unit);
    ctx.fillStyle = 'rgba(8, 12, 18, 0.78)';
    ctx.fill();
    ctx.strokeStyle = hexToRgba(accent, 0.35);
    ctx.lineWidth = Math.max(1, 1 * unit);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.fillText(sub, bx, by);

    if (cursorOn) {
      ctx.fillStyle = accent;
      ctx.fillRect(bx + subW + 2 * unit, by - fontSize * 0.52, 2.4 * unit * Math.min(1.5, fac), fontSize * 1.04);
    }
  } else if (effectId === 'S04') {
    const text = params.text || '日落时分的海岸线 · 慢下来看世界';
    const inDur = Math.min(0.75, dur * 0.32);
    const p = easeValue(params.easing || 'expo-out', clamp01(localT / inDur));
    const fontSize = Math.round(16 * unit);
    ctx.font = `700 ${fontSize}px "Noto Sans SC", "PingFang SC", sans-serif`;
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(text).width;
    const boxW = tw + 30 * unit;
    const boxH = fontSize * 2.05;
    const bx = (w - boxW) / 2;
    const by = h * 0.78 - boxH / 2;

    const dist = 28 * unit * fac;
    const dir = params.direction || 'up';
    const ox = dir === 'left' ? dist * (1 - p) : dir === 'right' ? -dist * (1 - p) : 0;
    const oy = dir === 'up' ? dist * (1 - p) : dir === 'down' ? -dist * (1 - p) : 0;

    ctx.save();
    drawRoundedRect(ctx, bx - 4 * unit, by - 4 * unit, boxW + 8 * unit, boxH + 8 * unit, 8 * unit);
    ctx.clip();
    ctx.globalAlpha = opacity * p;
    ctx.translate(ox, oy);

    drawRoundedRect(ctx, bx, by, boxW, boxH, 7 * unit);
    ctx.fillStyle = 'rgba(11, 15, 23, 0.76)';
    ctx.fill();

    // Accent bar on left
    ctx.fillStyle = accent;
    ctx.fillRect(bx, by, 3.5 * unit, boxH);

    ctx.fillStyle = '#f8fafc';
    ctx.fillText(text, bx + 16 * unit, by + boxH / 2);
    ctx.restore();
  } else if (effectId === 'S05') {
    const text = params.text || '风声退去之后，只剩下雪山与光';
    const inDur = Math.min(1.4, dur * 0.55);
    const p = easeValue(params.easing || 'ease-in-out', clamp01(localT / inDur));
    const blurPx = (1 - p) * 9 * unit * fac;
    const tracking = (1 - p) * 4 * unit * fac;
    const fontSize = Math.round(17 * unit);

    ctx.save();
    ctx.globalAlpha = opacity * p;
    ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    ctx.font = `600 ${fontSize}px "Noto Sans SC", "PingFang SC", sans-serif`;
    ctx.textBaseline = 'middle';

    const chars = Array.from(text);
    const widths = chars.map((c) => ctx.measureText(c).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
    let cx = (w - totalW) / 2;
    const cy = h * 0.76;

    ctx.shadowColor = 'rgba(0,0,0,0.68)';
    ctx.shadowBlur = 12 * unit;
    ctx.fillStyle = accent;
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], cx, cy);
      cx += widths[i] + tracking;
    }
    ctx.restore();
  }

  // ===================== VISUAL EFFECTS (V01, V02, V05) =====================
  else if (effectId === 'V01') {
    // Soft Halation Glow
    const pulse = 0.85 + 0.15 * Math.sin(localT * 2.2 * (params.speed || 1));
    const r = Math.min(w, h) * (0.45 + 0.14 * fac) * pulse;
    const gx = w * 0.66;
    const gy = h * 0.44;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
    grad.addColorStop(0, hexToRgba(accent, Math.min(0.85, 0.52 * fac * opacity)));
    grad.addColorStop(0.45, hexToRgba(accent, Math.min(0.45, 0.22 * fac * opacity)));
    grad.addColorStop(1, hexToRgba(accent, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Secondary warm anamorphic streak
    const streak = ctx.createLinearGradient(0, gy, w, gy);
    streak.addColorStop(0, hexToRgba(accent, 0));
    streak.addColorStop(0.66, hexToRgba(accent, Math.min(0.32, 0.16 * fac * opacity * pulse)));
    streak.addColorStop(1, hexToRgba(accent, 0));
    ctx.fillStyle = streak;
    ctx.fillRect(0, gy - 14 * unit * fac, w, 28 * unit * fac);
    ctx.restore();
  } else if (effectId === 'V02') {
    // Spotlight Vignette Focus
    const breathe = 0.96 + 0.04 * Math.sin(localT * 2 * (params.speed || 1));
    const innerR = Math.min(w, h) * Math.max(0.14, 0.34 - 0.045 * fac) * breathe;
    const outerR = Math.hypot(w, h) * 0.56;
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, innerR, w * 0.5, h * 0.48, outerR);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.65, hexToRgba(accent, Math.min(0.75, 0.36 * fac * opacity)));
    grad.addColorStop(1, hexToRgba(accent, Math.min(0.96, 0.72 * fac * opacity)));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (effectId === 'V05') {
    // Deterministic Floating Atmospheric Particles
    const count = Math.round(18 + 14 * fac);
    const rand = seededRand(505);
    const dir = params.direction || 'up';
    const spd = (params.speed || 1) * 0.14 * fac;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < count; i++) {
      const x0 = rand();
      const y0 = rand();
      const size = (1.3 + rand() * 3.2) * unit * Math.min(1.4, 0.65 + fac * 0.35);
      const speedMul = 0.5 + rand() * 1.1;
      const phase = rand() * Math.PI * 2;
      let px = x0;
      let py = y0;
      if (dir === 'up') {
        py = (y0 - localT * spd * speedMul) % 1;
        if (py < 0) py += 1;
        px = (x0 + Math.sin(localT * 1.3 + phase) * 0.03 + 1) % 1;
      } else if (dir === 'down') {
        py = (y0 + localT * spd * speedMul) % 1;
        px = (x0 + Math.sin(localT * 1.3 + phase) * 0.03 + 1) % 1;
      } else if (dir === 'right') {
        px = (x0 + localT * spd * speedMul) % 1;
        py = (y0 + Math.cos(localT * 1.2 + phase) * 0.03 + 1) % 1;
      } else {
        px = (x0 - localT * spd * speedMul) % 1;
        if (px < 0) px += 1;
        py = (y0 + Math.cos(localT * 1.2 + phase) * 0.03 + 1) % 1;
      }
      const twinkle = 0.45 + 0.55 * Math.sin(localT * 2.8 + phase);
      const g = ctx.createRadialGradient(px * w, py * h, 0, px * w, py * h, size * 2.4);
      g.addColorStop(0, hexToRgba(accent, 0.9 * twinkle * opacity));
      g.addColorStop(1, hexToRgba(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px * w, py * h, size * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ===================== INFOGRAPHICS (I01-I05) =====================
  else if (effectId === 'I01') {
    // Rolling Counter Metric
    const rawVal = String(params.value || '5175 m');
    const numMatch = rawVal.match(/[\d,.]+/);
    const targetNum = numMatch ? parseFloat(numMatch[0].replace(/,/g, '')) : 5175;
    const suffix = numMatch ? rawVal.slice(numMatch.index + numMatch[0].length) : ' m';
    const prefix = numMatch ? rawVal.slice(0, numMatch.index) : '';

    const p = easeValue(params.easing || 'expo-out', clamp01(localT / (dur * 0.72)));
    const curVal = Math.round(targetNum * p);
    const label = params.label || '当前主峰海拔';

    const cardW = 166 * unit;
    const cardH = 74 * unit;
    const cx = w * 0.06;
    const cy = h * 0.14;

    ctx.globalAlpha = opacity * clamp01(localT / 0.25);
    drawRoundedRect(ctx, cx, cy, cardW, cardH, 10 * unit);
    ctx.fillStyle = 'rgba(11, 15, 23, 0.8)';
    ctx.fill();
    ctx.strokeStyle = hexToRgba(accent, 0.45);
    ctx.lineWidth = Math.max(1, 1.2 * unit);
    ctx.stroke();

    ctx.fillStyle = 'rgba(203, 213, 225, 0.82)';
    ctx.font = `600 ${Math.round(10 * unit)}px "Noto Sans SC", sans-serif`;
    ctx.fillText(label, cx + 14 * unit, cy + 20 * unit);

    ctx.fillStyle = accent;
    ctx.font = `800 ${Math.round((24 + 2 * fac) * unit)}px "JetBrains Mono", "Noto Sans SC", monospace`;
    ctx.fillText(`${prefix}${curVal.toLocaleString()}${suffix}`, cx + 14 * unit, cy + 54 * unit);
  } else if (effectId === 'I02') {
    // Floating Feature / Product Card
    const inDur = Math.min(0.7, dur * 0.3);
    const p = easeValue(params.easing || 'spring', clamp01(localT / inDur));
    const cardW = 196 * unit;
    const cardH = 78 * unit;
    const dir = params.direction || 'left';
    const baseX = dir === 'right' ? w - cardW - 18 * unit : 18 * unit;
    const baseY = h * 0.14;
    const offX = dir === 'right' ? (1 - p) * 38 * unit : dir === 'left' ? -(1 - p) * 38 * unit : 0;
    const offY = dir === 'up' ? (1 - p) * 30 * unit : dir === 'down' ? -(1 - p) * 30 * unit : 0;

    ctx.save();
    ctx.globalAlpha = opacity * clamp01(p);
    ctx.translate(offX, offY);
    drawRoundedRect(ctx, baseX, baseY, cardW, cardH, 12 * unit);
    ctx.fillStyle = 'rgba(13, 18, 28, 0.84)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = Math.max(1, 1 * unit);
    ctx.stroke();

    // Accent pill marker
    drawRoundedRect(ctx, baseX + 12 * unit, baseY + 14 * unit, 4 * unit, cardH - 28 * unit, 2 * unit);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 ${Math.round(13 * unit)}px "Noto Sans SC", sans-serif`;
    ctx.fillText(params.label || '萨武神山 · 主峰', baseX + 26 * unit, baseY + 31 * unit);

    ctx.fillStyle = 'rgba(203, 213, 225, 0.84)';
    ctx.font = `500 ${Math.round(10 * unit)}px "Noto Sans SC", sans-serif`;
    ctx.fillText(params.value || '四川阿坝 · 5175M · 冲顶成功', baseX + 26 * unit, baseY + 54 * unit);
    ctx.restore();
  } else if (effectId === 'I03') {
    // Timeline Progress Bar
    const p = easeValue(params.easing || 'ease-out', clamp01(localT / (dur * 0.88)));
    const barW = w * 0.84;
    const barH = (5 + fac * 1.4) * unit;
    const bx = (w - barW) / 2;
    const by = h * 0.84;

    drawRoundedRect(ctx, bx - 10 * unit, by - 24 * unit, barW + 20 * unit, 38 * unit, 8 * unit);
    ctx.fillStyle = 'rgba(10, 14, 22, 0.74)';
    ctx.fill();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = `600 ${Math.round(10 * unit)}px "Noto Sans SC", sans-serif`;
    ctx.fillText(params.label || '冲顶进度 · 03 冰川雪坡', bx, by - 8 * unit);

    ctx.textAlign = 'right';
    ctx.fillStyle = accent;
    ctx.font = `700 ${Math.round(10 * unit)}px "JetBrains Mono", monospace`;
    ctx.fillText(`${Math.round(p * 100)}%`, bx + barW, by - 8 * unit);
    ctx.textAlign = 'left';

    drawRoundedRect(ctx, bx, by, barW, barH, barH / 2);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fill();

    const fillW = Math.max(barH, barW * p);
    const fillX = params.direction === 'left' ? bx + barW - fillW : bx;
    drawRoundedRect(ctx, fillX, by, fillW, barH, barH / 2);
    ctx.fillStyle = accent;
    ctx.fill();
  } else if (effectId === 'I04') {
    // Animated Data Chart
    const p = easeValue(params.easing || 'expo-out', clamp01(localT / (dur * 0.72)));
    const boxW = 190 * unit;
    const boxH = 112 * unit;
    const bx = w - boxW - 18 * unit;
    const by = h * 0.12;

    drawRoundedRect(ctx, bx, by, boxW, boxH, 10 * unit);
    ctx.fillStyle = 'rgba(11, 15, 23, 0.82)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = Math.max(1, 1 * unit);
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = `600 ${Math.round(10 * unit)}px "Noto Sans SC", sans-serif`;
    ctx.fillText(params.label || '行程每日海拔 (m)', bx + 12 * unit, by + 18 * unit);

    const values = [0.42, 0.62, 0.78, 0.96, 0.70];
    const labels = ['D1', 'D2', 'D3', 'D4', 'D5'];
    const chartBottom = by + boxH - 22 * unit;
    const maxH = 56 * unit;
    const colW = 20 * unit;
    const gap = 12 * unit;

    for (let i = 0; i < values.length; i++) {
      const stagger = clamp01((p - i * 0.08) / 0.65);
      const bh = maxH * values[i] * stagger;
      const x = bx + 16 * unit + i * (colW + gap);
      drawRoundedRect(ctx, x, chartBottom - bh, colW, Math.max(2 * unit, bh), 3 * unit);
      ctx.fillStyle = i === 3 ? accent : hexToRgba(accent, 0.48);
      ctx.fill();

      ctx.fillStyle = 'rgba(148,163,184,0.9)';
      ctx.font = `600 ${Math.round(8.5 * unit)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(labels[i], x + colW / 2, chartBottom + 12 * unit);
    }
    ctx.textAlign = 'left';
  } else if (effectId === 'I05') {
    // Callout Focus Box with SVG-style stroke trim
    const p = easeValue(params.easing || 'expo-out', clamp01(localT / (dur * 0.55)));
    const bw = 96 * unit;
    const bh = 68 * unit;
    const bx = w * 0.48 - bw / 2;
    const by = h * 0.44 - bh / 2;
    const sw = Math.max(1.5, (1.8 + 0.6 * fac) * unit);

    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = sw;
    const perim = (bw + bh) * 2;
    ctx.setLineDash([perim * p, perim]);
    drawRoundedRect(ctx, bx, by, bw, bh, 6 * unit);
    ctx.stroke();
    ctx.setLineDash([]);

    // Corner ticks
    if (p > 0.3) {
      const cp = clamp01((p - 0.3) / 0.7);
      const dir = params.direction || 'right';
      const lx0 = dir === 'left' ? bx : bx + bw;
      const ly0 = by + bh * 0.3;
      const lx1 = dir === 'left' ? lx0 - 34 * unit * cp : lx0 + 34 * unit * cp;
      const ly1 = ly0 - 16 * unit * cp;

      ctx.beginPath();
      ctx.moveTo(lx0, ly0);
      ctx.lineTo(lx1, ly1);
      ctx.stroke();

      if (cp > 0.5) {
        const tag = params.label || '海拔 5175M 登顶路标';
        ctx.font = `700 ${Math.round(10 * unit)}px "Noto Sans SC", sans-serif`;
        const tw = ctx.measureText(tag).width + 16 * unit;
        const tx = dir === 'left' ? lx1 - tw : lx1;
        const ty = ly1 - 12 * unit;
        drawRoundedRect(ctx, tx, ty, tw, 22 * unit, 5 * unit);
        ctx.fillStyle = 'rgba(10, 14, 22, 0.88)';
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(1, 1 * unit);
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.textBaseline = 'middle';
        ctx.fillText(tag, tx + 8 * unit, ty + 11 * unit);
      }
    }
    ctx.restore();
  }

  // ===================== AUDIO VISUALIZATIONS (A01-A05) =====================
  else if (effectId.startsWith('A')) {
    drawAudioPreview(ctx, effectId, params, localT, w, h, unit, fac, accent, isCardPreview);
  }

  ctx.restore();
}

function drawAudioPreview(ctx, effectId, params, localT, w, h, unit, fac, accent, isCardPreview) {
  const panelH = isCardPreview ? h : Math.min(h * 0.24, 150 * unit);
  const panelY = isCardPreview ? 0 : h - panelH;

  if (isCardPreview) {
    // Rich dark studio audio scope backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0d1118');
    bg.addColorStop(1, '#151c28');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = 'rgba(9, 12, 18, 0.78)';
    ctx.fillRect(0, panelY, w, panelH);
  }

  const pad = 16 * unit;
  const innerW = w - pad * 2;
  const innerH = panelH - pad * 2;
  const midY = panelY + panelH * 0.54;
  const dur = Math.max(1.2, params.duration || 3.4);
  const playU = (localT % dur) / dur;
  const playX = pad + innerW * playU;

  // Baseline grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = Math.max(1, 0.8 * unit);
  ctx.beginPath();
  ctx.moveTo(pad, midY);
  ctx.lineTo(w - pad, midY);
  ctx.stroke();

  const bars = 44;
  const barGap = innerW / bars;

  if (effectId === 'A01') {
    // Volume Fade In & Out
    const fadeRatio = Math.min(0.45, 0.16 + 0.06 * fac);
    const dir = params.direction || 'both';
    for (let i = 0; i < bars; i++) {
      const u = i / (bars - 1);
      let env = 1;
      if ((dir === 'both' || dir === 'in') && u < fadeRatio) env = easeValue(params.easing || 'ease-in-out', u / fadeRatio);
      if ((dir === 'both' || dir === 'out') && u > 1 - fadeRatio) env = easeValue(params.easing || 'ease-in-out', (1 - u) / fadeRatio);
      const wave = (0.35 + 0.65 * Math.abs(Math.sin(i * 0.7 + 1.1))) * env;
      const bh = innerH * 0.62 * wave;
      const bx = pad + i * barGap;
      ctx.fillStyle = u <= playU ? accent : hexToRgba(accent, 0.34);
      drawRoundedRect(ctx, bx + 1, midY - bh / 2, Math.max(2, barGap * 0.62), Math.max(2, bh), 2);
      ctx.fill();
    }
    // Envelope line
    ctx.beginPath();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = Math.max(1.5, 1.4 * unit);
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      let env = 1;
      if ((dir === 'both' || dir === 'in') && u < fadeRatio) env = easeValue(params.easing || 'ease-in-out', u / fadeRatio);
      if ((dir === 'both' || dir === 'out') && u > 1 - fadeRatio) env = easeValue(params.easing || 'ease-in-out', (1 - u) / fadeRatio);
      const x = pad + u * innerW;
      const y = midY - env * innerH * 0.34;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (effectId === 'A02') {
    // Vocal Clarity Enhance (Noise floor drops, mid-high speech peaks sharpen)
    for (let i = 0; i < bars; i++) {
      const u = i / (bars - 1);
      const isVoiceBand = u > 0.2 && u < 0.78;
      const rawAmp = isVoiceBand ? (0.35 + 0.45 * Math.abs(Math.sin(i * 0.9 + localT * 5))) : 0.26 * Math.abs(Math.cos(i * 1.4 + localT * 3));
      const enhancedAmp = isVoiceBand
        ? Math.min(0.95, rawAmp * (1 + 0.25 * fac))
        : rawAmp * Math.max(0.08, 1 - 0.42 * fac);
      const bx = pad + i * barGap;
      // Original ghost bar
      const rawH = innerH * 0.56 * rawAmp;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.fillRect(bx + 1, midY - rawH / 2, Math.max(2, barGap * 0.6), rawH);
      // Enhanced crisp bar
      const enhH = innerH * 0.66 * enhancedAmp;
      ctx.fillStyle = isVoiceBand ? accent : 'rgba(100,116,139,0.45)';
      drawRoundedRect(ctx, bx + 1, midY - enhH / 2, Math.max(2, barGap * 0.6), Math.max(2, enhH), 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `600 ${Math.round(9.5 * unit)}px "JetBrains Mono", monospace`;
    ctx.fillText(`ENHANCE +${Math.round(fac * 45)}% · DENOISE -${Math.round(fac * 14)}dB`, pad, panelY + 18 * unit);
  } else if (effectId === 'A03') {
    // Auto Music Ducking under Voice
    const duckDepth = Math.min(0.84, 0.28 + 0.22 * fac);
    for (let i = 0; i < bars; i++) {
      const u = i / (bars - 1);
      const voiceOn = (u > 0.2 && u < 0.46) || (u > 0.62 && u < 0.86);
      const bgmLevel = voiceOn ? (1 - duckDepth) : 0.86;
      const bx = pad + i * barGap;

      // Top voice track waveform
      if (voiceOn) {
        const vh = innerH * 0.24 * (0.4 + 0.6 * Math.abs(Math.sin(i * 1.3 + localT * 6)));
        ctx.fillStyle = '#22d3ee';
        drawRoundedRect(ctx, bx + 1, panelY + panelH * 0.28 - vh / 2, Math.max(2, barGap * 0.58), Math.max(2, vh), 2);
        ctx.fill();
      }
      // Bottom music track waveform ducking down
      const mh = innerH * 0.34 * bgmLevel * (0.6 + 0.4 * Math.abs(Math.cos(i * 0.6)));
      ctx.fillStyle = u <= playU ? accent : hexToRgba(accent, 0.4);
      drawRoundedRect(ctx, bx + 1, panelY + panelH * 0.72 - mh / 2, Math.max(2, barGap * 0.58), Math.max(2, mh), 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `600 ${Math.round(9.5 * unit)}px "JetBrains Mono", monospace`;
    ctx.fillText(`AUTO DUCK -${Math.round(4 + fac * 6)} dB (VOICE DETECTED)`, pad, panelY + 16 * unit);
  } else if (effectId === 'A04') {
    // Beat Sync Cut & Pulse (120 BPM = every 0.5s)
    const beatPhase = (localT * 2 * (params.speed || 1)) % 1;
    const hit = Math.exp(-beatPhase * 6.5);
    for (let i = 0; i < bars; i++) {
      const u = i / (bars - 1);
      const distToBeat = Math.min(Math.abs((u * 4) % 1), 1 - Math.abs((u * 4) % 1));
      const isMarker = distToBeat < 0.07;
      const bh = innerH * (isMarker ? 0.68 * (0.7 + 0.3 * hit) : 0.22 + 0.16 * Math.abs(Math.sin(i * 1.2)));
      const bx = pad + i * barGap;
      ctx.fillStyle = isMarker ? accent : 'rgba(148,163,184,0.34)';
      drawRoundedRect(ctx, bx + 1, midY - bh / 2, Math.max(2, barGap * 0.6), Math.max(2, bh), 2);
      ctx.fill();
    }
    // Pulsing beat ring
    ctx.beginPath();
    ctx.arc(w - pad - 14 * unit, panelY + 18 * unit, (5 + 5 * hit * fac) * unit, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(accent, 0.3 + 0.65 * hit);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `600 ${Math.round(9.5 * unit)}px "JetBrains Mono", monospace`;
    ctx.fillText(`120 BPM · BEAT SYNC`, pad, panelY + 18 * unit);
  } else if (effectId === 'A05') {
    // Transition Whoosh SFX envelope
    for (let i = 0; i < bars; i++) {
      const u = i / (bars - 1);
      const bell = Math.pow(Math.sin(Math.PI * u), 1.7);
      const tex = 0.55 + 0.45 * Math.abs(Math.sin(i * 2.3 + localT * 10));
      const bh = innerH * 0.72 * bell * tex * Math.min(1.25, 0.65 + fac * 0.3);
      const bx = pad + i * barGap;
      ctx.fillStyle = u <= playU ? accent : hexToRgba(accent, 0.35);
      drawRoundedRect(ctx, bx + 1, midY - bh / 2, Math.max(2, barGap * 0.6), Math.max(2, bh), 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `600 ${Math.round(9.5 * unit)}px "JetBrains Mono", monospace`;
    ctx.fillText(`SFX · WHOOSH @ ${(params.startTime ?? 4.1).toFixed(1)}s`, pad, panelY + 18 * unit);
  }

  // Playhead cursor
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = Math.max(1.2, 1.3 * unit);
  ctx.beginPath();
  ctx.moveTo(playX, panelY + pad * 0.6);
  ctx.lineTo(playX, panelY + panelH - pad * 0.6);
  ctx.stroke();
}

/**
 * Render a single effect card preview (self-contained looping dynamic demo).
 */
export function renderSingleCardPreview(ctx, effect, params, t, w, h, assets = {}) {
  const imgA = assets.sceneA || null;
  const imgB = assets.sceneB || null;
  const loopDur = effect.previewLoopDuration || 3.4;
  const lt = t % loopDur;

  ctx.clearRect(0, 0, w, h);

  if (effect.category === 'audio') {
    drawOverlayEffect(ctx, effect.id, params, lt, w, h, { isCardPreview: true });
    return;
  }

  if (effect.category === 'transitions') {
    drawTransitionLayer(ctx, w, h, imgA, imgB, effect.id, params, lt, true);
    return;
  }

  const cam = effect.category === 'camera' ? { id: effect.id, params } : null;
  const vfxList = effect.category === 'vfx' ? [{ id: effect.id, params }] : [];
  drawFootageLayer(ctx, w, h, imgA, cam, vfxList, lt, true);

  if (effect.category === 'subtitles' || effect.category === 'infographics' || ['V01', 'V02', 'V05'].includes(effect.id)) {
    drawOverlayEffect(ctx, effect.id, params, lt, w, h, { isCardPreview: true });
  }
}

/**
 * Render a multi-effect combined composition (Combo Preview Stage).
 */
export function renderCompositeFrame(ctx, activeItems, t, w, h, assets = {}) {
  const imgA = assets.sceneA || null;
  const imgB = assets.sceneB || null;
  ctx.clearRect(0, 0, w, h);

  const cameraEffect = activeItems.find((x) => x.id.startsWith('C')) || null;
  const transitionEffect = activeItems.find((x) => x.id.startsWith('T')) || null;
  const vfxEffects = activeItems.filter((x) => x.id.startsWith('V'));
  const infoEffects = activeItems.filter((x) => x.id.startsWith('I'));
  const subtitleEffects = activeItems.filter((x) => x.id.startsWith('S'));
  const audioEffects = activeItems.filter((x) => x.id.startsWith('A'));

  // Determine whether we are in scene A, transition, or scene B
  if (transitionEffect) {
    const dur = Math.max(0.25, (transitionEffect.params.duration || 0.85) / (transitionEffect.params.speed || 1));
    const cutAt = transitionEffect.params.startTime ?? 4.5;
    if (t < cutAt - dur / 2) {
      drawFootageLayer(ctx, w, h, imgA, cameraEffect, vfxEffects, t, false);
    } else if (t <= cutAt + dur / 2) {
      drawFootageLayer(ctx, w, h, imgA, cameraEffect, vfxEffects, t, false);
      drawTransitionLayer(ctx, w, h, imgA, imgB, transitionEffect.id, transitionEffect.params, t, false);
    } else {
      drawFootageLayer(ctx, w, h, imgB, cameraEffect, vfxEffects, Math.max(0, t - cutAt), false);
    }
  } else {
    const useB = t >= 4.5;
    drawFootageLayer(ctx, w, h, useB ? imgB : imgA, cameraEffect, vfxEffects, useB ? t - 4.5 : t, false);
  }

  // Beat pulse subtle flash if A04 is active
  const beatSync = audioEffects.find((x) => x.id === 'A04');
  if (beatSync) {
    const beatPhase = (t * 2 * (beatSync.params.speed || 1)) % 1;
    const hit = Math.exp(-beatPhase * 8);
    const fac = intensityFactor(beatSync.params.intensity);
    ctx.save();
    ctx.strokeStyle = hexToRgba(beatSync.params.color || '#fb7185', 0.42 * hit * Math.min(1.4, fac));
    ctx.lineWidth = Math.max(2, (w / 360) * 4 * hit);
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.restore();
  }

  // Visual overlays
  for (const fx of vfxEffects) {
    if (['V01', 'V02', 'V05'].includes(fx.id)) {
      drawOverlayEffect(ctx, fx.id, fx.params, t, w, h, { isCardPreview: false });
    }
  }
  for (const info of infoEffects) {
    drawOverlayEffect(ctx, info.id, info.params, t, w, h, { isCardPreview: false });
  }
  for (const sub of subtitleEffects) {
    drawOverlayEffect(ctx, sub.id, sub.params, t, w, h, { isCardPreview: false });
  }
  if (audioEffects.length > 0) {
    drawOverlayEffect(ctx, audioEffects[audioEffects.length - 1].id, audioEffects[audioEffects.length - 1].params, t, w, h, { isCardPreview: false });
  }
}
