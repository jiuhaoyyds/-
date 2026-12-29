/**
 * Deterministic DOM + Canvas OpenFilm Protocol 0.1 Scene Runtime
 * Every lyric, subtitle, and Polaroid card is a selectable DOM element so
 * OpenFilm Studio users can click, move, scale, recolor, and retype directly.
 */
function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function easeOutCubic(x) { const t = clamp01(x); return 1 - Math.pow(1 - t, 3); }
function easeOutBack(x) {
  const t = clamp01(x);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
function seeded(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function mountOpenFilmChapter(chapter, options = {}) {
  const useCloudFallback = Boolean(options.useCloudFallback);
  const dur = Number((chapter.end - chapter.start).toFixed(3));

  const root = document.getElementById('scene-root');
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');

  // 1. Cinematic Letterbox bars (if enabled)
  let topBar = null;
  let botBar = null;
  if (chapter.letterbox || chapter.letterboxTail) {
    topBar = document.createElement('div');
    botBar = document.createElement('div');
    topBar.className = 'letterbox letterbox-top';
    botBar.className = 'letterbox letterbox-bottom';
    root.append(topBar, botBar);
  }

  // 2. Editable Polaroid DOM cards (Chapter 3 5-photo wall or Chapter 6 4-corner jump)
  const polaroidEls = [];
  const polaroidData = chapter.polaroidWall || chapter.cornerPolaroids || [];
  const isCornerMode = Boolean(chapter.cornerPolaroids);
  for (const p of polaroidData) {
    const card = document.createElement('figure');
    card.id = `polaroid-${p.id}`;
    card.className = 'polaroid-card';
    card.style.width = `${p.w}px`;
    const img = document.createElement('img');
    img.src = `../${useCloudFallback ? p.cloudFallback : p.file}`;
    img.alt = p.id;
    card.appendChild(img);
    root.appendChild(card);
    polaroidEls.push({ el: card, data: p, isCornerMode });
  }

  // 3. Editable Lyric / Title DOM nodes
  const lyricEls = [];
  for (const l of chapter.lyrics || []) {
    const el = document.createElement('div');
    el.id = l.id;
    el.className = `lyric ${l.font === 'serif' ? 'font-serif' : 'font-hand'} ${l.vertical ? 'vertical' : ''} ${l.chalk ? 'chalk-glow' : ''}`;
    el.textContent = l.text;
    el.style.left = `${l.x}%`;
    el.style.top = `${l.y}%`;
    el.style.fontSize = `${l.size}px`;
    el.style.color = l.color;
    root.appendChild(el);
    lyricEls.push({ el, data: l });
  }

  function renderFrame(localT) {
    const absT = chapter.start + localT;
    const w = window.innerWidth || 1920;
    const h = window.innerHeight || 1080;
    if (fxCanvas.width !== w || fxCanvas.height !== h) {
      fxCanvas.width = w;
      fxCanvas.height = h;
    }
    fxCtx.clearRect(0, 0, w, h);

    // Letterbox animation
    if (topBar && botBar) {
      if (chapter.letterbox) {
        const p = easeOutCubic(clamp01(localT / 1.4));
        const barH = Math.round(126 - 48 * p);
        topBar.style.height = `${barH}px`;
        botBar.style.height = `${barH}px`;
      } else if (chapter.letterboxTail) {
        const [ls, le] = chapter.letterboxTail;
        const active = absT >= ls && absT <= le;
        const p = active ? easeOutCubic(clamp01((absT - ls) / 0.35)) : 0;
        const barH = Math.round(92 * p);
        topBar.style.height = `${barH}px`;
        botBar.style.height = `${barH}px`;
      }
    }

    // Warm light leak (Chapter 1)
    if (chapter.warmLeak) {
      const p = Math.sin(clamp01(localT / dur) * Math.PI);
      const g = fxCtx.createRadialGradient(w * 0.14, h * 0.16, 10, w * 0.14, h * 0.16, w * 0.52);
      g.addColorStop(0, `rgba(255, 224, 152, ${(0.34 * p).toFixed(3)})`);
      g.addColorStop(0.5, `rgba(245, 158, 11, ${(0.14 * p).toFixed(3)})`);
      g.addColorStop(1, 'rgba(245, 158, 11, 0)');
      fxCtx.fillStyle = g;
      fxCtx.fillRect(0, 0, w, h);
    }

    // Flowing starfield gradient (Chapter 2)
    if (chapter.starfield) {
      const sg = fxCtx.createLinearGradient(0, 0, 0, h * 0.55);
      sg.addColorStop(0, 'rgba(13, 21, 44, 0.72)');
      sg.addColorStop(0.6, 'rgba(30, 27, 62, 0.28)');
      sg.addColorStop(1, 'rgba(13, 21, 44, 0)');
      fxCtx.fillStyle = sg;
      fxCtx.fillRect(0, 0, w, h * 0.55);

      const rand = seeded(2026);
      for (let i = 0; i < 65; i++) {
        const sx = ((rand() + localT * 0.015 * (0.4 + rand())) % 1) * w;
        const sy = rand() * h * 0.48;
        const r = 1.2 + rand() * 2.8;
        const tw = 0.35 + 0.65 * Math.sin(localT * 3.6 + rand() * 6.28);
        fxCtx.beginPath();
        fxCtx.arc(sx, sy, r, 0, Math.PI * 2);
        fxCtx.fillStyle = i % 3 === 0 ? `rgba(201,242,255,${tw.toFixed(2)})` : `rgba(255,250,206,${tw.toFixed(2)})`;
        fxCtx.fill();
      }
    }

    // Jagged paper-tear wipe transition (Chapter 5 end: 21.55-22.07s)
    if (chapter.tearTransition) {
      const [ts, te] = chapter.tearTransition;
      if (absT >= ts && absT <= te) {
        const p = easeOutCubic((absT - ts) / (te - ts));
        const edgeX = w * (1 - p);
        fxCtx.save();
        fxCtx.beginPath();
        fxCtx.moveTo(w, 0);
        fxCtx.lineTo(edgeX, 0);
        const steps = 26;
        for (let i = 1; i <= steps; i++) {
          const y = (h / steps) * i;
          const jag = ((i % 2 === 0 ? 1 : -1) * 28) + Math.sin(i * 2.7) * 14;
          fxCtx.lineTo(edgeX + jag, y);
        }
        fxCtx.lineTo(w, h);
        fxCtx.closePath();
        fxCtx.fillStyle = '#fffcec';
        fxCtx.fill();
        fxCtx.restore();
      }
    }

    // Underwater subtle vignette & bubble shimmer (Chapter 6: 24.67-26.87s)
    if (chapter.underwaterRange) {
      const [us, ue] = chapter.underwaterRange;
      if (absT >= us && absT <= ue) {
        const g = fxCtx.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, w * 0.65);
        g.addColorStop(0, 'rgba(34, 211, 238, 0.06)');
        g.addColorStop(1, 'rgba(4, 28, 50, 0.42)');
        fxCtx.fillStyle = g;
        fxCtx.fillRect(0, 0, w, h);
      }
    }

    // Sun flare transition (Chapter 7: 38.2-39.4s)
    if (chapter.sunFlare) {
      const [fs, fe] = chapter.sunFlare;
      if (absT >= fs && absT <= fe) {
        const p = Math.sin(((absT - fs) / (fe - fs)) * Math.PI);
        const g = fxCtx.createRadialGradient(w * 0.72, h * 0.34, 10, w * 0.72, h * 0.34, w * 0.62);
        g.addColorStop(0, `rgba(255, 250, 224, ${(0.88 * p).toFixed(3)})`);
        g.addColorStop(0.35, `rgba(251, 191, 36, ${(0.45 * p).toFixed(3)})`);
        g.addColorStop(1, 'rgba(251, 191, 36, 0)');
        fxCtx.fillStyle = g;
        fxCtx.fillRect(0, 0, w, h);
      }
    }

    // Golden Sahara dust particles (Chapter 8: 44.6-47.4s)
    if (chapter.goldDust) {
      const [ds, de] = chapter.goldDust;
      if (absT >= ds && absT <= de) {
        const dt = absT - ds;
        const rand = seeded(888);
        for (let i = 0; i < 48; i++) {
          const px = ((rand() + dt * 0.05 * (0.4 + rand())) % 1) * w;
          const py = ((rand() - dt * 0.03 * (0.3 + rand())) % 1 + 1) % 1 * h;
          const r = 1.6 + rand() * 3.8;
          const a = (0.3 + 0.55 * Math.sin(dt * 3 + i)) * Math.min(1, dt / 0.4);
          const g = fxCtx.createRadialGradient(px, py, 0, px, py, r * 2.4);
          g.addColorStop(0, `rgba(255, 240, 184, ${a.toFixed(3)})`);
          g.addColorStop(1, 'rgba(255, 240, 184, 0)');
          fxCtx.fillStyle = g;
          fxCtx.beginPath();
          fxCtx.arc(px, py, r * 2.4, 0, Math.PI * 2);
          fxCtx.fill();
        }
      }
    }

    // Polaroid cards motion
    for (const item of polaroidEls) {
      const { el, data, isCornerMode } = item;
      if (isCornerMode) {
        // Chapter 6: 22.07-24.67s slow-mo jump -> 4 corners stay clear of center 60%, burst outward at splash (24.5s)
        const active = localT < 2.65;
        if (!active) {
          el.style.opacity = '0';
          continue;
        }
        const enter = easeOutBack(clamp01(localT / 0.55));
        const burst = localT > 2.25 ? easeOutCubic((localT - 2.25) / 0.4) : 0;
        const dirX = data.x < 50 ? -1 : 1;
        const dirY = data.y < 50 ? -1 : 1;
        const ox = dirX * (burst * 260 + (1 - enter) * 140);
        const oy = dirY * (burst * 220 + (1 - enter) * 100);
        const floatY = Math.sin(localT * 2.4 + data.rot) * 6;
        el.style.left = `${data.x}%`;
        el.style.top = `${data.y}%`;
        el.style.opacity = String(clamp01(enter * (1 - burst)));
        el.style.transform = `translate(calc(-50% + ${ox.toFixed(1)}px), calc(-50% + ${(oy + floatY).toFixed(1)}px)) rotate(${(data.rot + burst * dirX * 16).toFixed(1)}deg) scale(${(0.75 + 0.25 * enter).toFixed(3)})`;
      } else {
        // Chapter 3: 5-photo floating Polaroid wall during 0..1.72s
        const inWall = localT < 1.78;
        if (!inWall) {
          el.style.opacity = '0';
          continue;
        }
        const lt = localT - (data.delay || 0);
        const enter = lt <= 0 ? 0 : easeOutBack(clamp01(lt / 0.45));
        const out = localT > 1.5 ? clamp01((localT - 1.5) / 0.25) : 0;
        const floatY = Math.sin(localT * 2.6 + data.rot) * 8;
        el.style.left = `${data.x}%`;
        el.style.top = `${data.y}%`;
        el.style.opacity = String(clamp01(enter * (1 - out)));
        el.style.transform = `translate(-50%, calc(-50% + ${((1 - enter) * 90 + floatY).toFixed(1)}px)) rotate(${data.rot}deg) scale(${(0.8 + 0.2 * enter).toFixed(3)})`;
      }
    }

    // Lyrics animation (staggered pop-in + subtle drift + clean fade-out)
    for (const item of lyricEls) {
      const { el, data } = item;
      const lt = absT - data.at;
      if (lt < 0 || lt > data.dur) {
        el.style.opacity = '0';
        continue;
      }
      const enter = easeOutBack(clamp01(lt / 0.34));
      const exit = lt > data.dur - 0.24 ? clamp01((data.dur - lt) / 0.24) : 1;
      const op = clamp01(enter * exit);
      const yShift = (1 - enter) * 24;
      const sc = 0.88 + 0.12 * enter;
      el.style.opacity = String(op);
      el.style.transform = `translate(-50%, calc(-50% + ${yShift.toFixed(1)}px)) rotate(${data.rotate || 0}deg) scale(${sc.toFixed(3)})`;
    }
  }

  const readyPromises = [document.fonts ? document.fonts.ready : Promise.resolve()];
  for (const item of polaroidEls) {
    const img = item.el.querySelector('img');
    if (img && !img.complete) {
      readyPromises.push(new Promise((res) => { img.onload = res; img.onerror = res; }));
    }
  }

  window.film = {
    duration: dur,
    ready: Promise.all(readyPromises),
    frame(t) {
      renderFrame(t);
    }
  };

  if (!window.filmHost) {
    const t0 = performance.now();
    const loop = () => {
      const t = ((performance.now() - t0) / 1000) % dur;
      renderFrame(t);
      requestAnimationFrame(loop);
    };
    window.film.ready.then(loop);
  }
}
