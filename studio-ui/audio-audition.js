/**
 * Lightweight Web Audio API real-time audition engine for Audio Effects A01-A05.
 * Generates instant, clean audio demonstrations reflecting the user's current parameters.
 */
let audioCtx = null;
let activeNodes = [];

function getCtx() {
  if (!audioCtx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function stopAudition() {
  for (const n of activeNodes) {
    try { n.stop?.(); } catch {}
    try { n.disconnect?.(); } catch {}
  }
  activeNodes = [];
}

export function auditionAudioEffect(effectId, params = {}) {
  const ctx = getCtx();
  if (!ctx) return false;
  stopAudition();

  const now = ctx.currentTime;
  const lvl = Math.max(1, Math.min(5, Number(params.intensity) || 3));
  const dur = Math.min(3.2, Math.max(0.7, Number(params.duration) || 2.0));

  const master = ctx.createGain();
  master.gain.value = 0.25;
  master.connect(ctx.destination);
  activeNodes.push(master);

  if (effectId === 'A01') {
    // Fade in / out warm chord
    const fadeSec = Math.min(dur * 0.45, 0.35 + lvl * 0.18);
    const dir = params.direction || 'both';
    const g = ctx.createGain();
    g.connect(master);
    if (dir === 'both' || dir === 'in') {
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(1.0, now + fadeSec);
    } else {
      g.gain.setValueAtTime(1.0, now);
    }
    if (dir === 'both' || dir === 'out') {
      g.gain.setValueAtTime(1.0, now + dur - fadeSec);
      g.gain.linearRampToValueAtTime(0.001, now + dur);
    }
    for (const freq of [220, 277.18, 329.63, 440]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.connect(g);
      osc.start(now);
      osc.stop(now + dur + 0.05);
      activeNodes.push(osc);
    }
  } else if (effectId === 'A02') {
    // Vocal clarity EQ presence sweep demo
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    const bp = ctx.createBiquadFilter();
    bp.type = 'peaking';
    bp.frequency.value = 2400;
    bp.gain.value = lvl * 3;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.7, now + 0.1);
    g.gain.setValueAtTime(0.7, now + 1.4);
    g.gain.linearRampToValueAtTime(0.001, now + 1.8);
    osc.connect(bp).connect(lp).connect(g).connect(master);
    osc.start(now);
    osc.stop(now + 1.85);
    activeNodes.push(osc, bp, lp, g);
  } else if (effectId === 'A03') {
    // Auto-ducking: BGM dips cleanly at 0.7s..1.9s when voice plays
    const bgmGain = ctx.createGain();
    const duckRatio = Math.max(0.12, 1 - lvl * 0.16);
    bgmGain.gain.setValueAtTime(0.9, now);
    bgmGain.gain.setValueAtTime(0.9, now + 0.6);
    bgmGain.gain.linearRampToValueAtTime(duckRatio, now + 0.78);
    bgmGain.gain.setValueAtTime(duckRatio, now + 1.85);
    bgmGain.gain.linearRampToValueAtTime(0.9, now + 2.2);
    bgmGain.gain.linearRampToValueAtTime(0.001, now + 2.6);
    bgmGain.connect(master);

    for (const freq of [196, 246.94, 293.66]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(bgmGain);
      osc.start(now);
      osc.stop(now + 2.65);
      activeNodes.push(osc);
    }
    // Simulated voice chime during duck window
    const vOsc = ctx.createOscillator();
    const vGain = ctx.createGain();
    vOsc.type = 'triangle';
    vOsc.frequency.setValueAtTime(440, now + 0.75);
    vOsc.frequency.setValueAtTime(523.25, now + 1.25);
    vGain.gain.setValueAtTime(0.001, now);
    vGain.gain.setValueAtTime(0.65, now + 0.75);
    vGain.gain.setValueAtTime(0.001, now + 1.85);
    vOsc.connect(vGain).connect(master);
    vOsc.start(now + 0.72);
    vOsc.stop(now + 1.9);
    activeNodes.push(vOsc, vGain);
  } else if (effectId === 'A04') {
    // 120 BPM 4-beat kick pulse
    const spd = Number(params.speed) || 1;
    const step = 0.5 / spd;
    for (let i = 0; i < 4; i++) {
      const t0 = now + i * step;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.setValueAtTime(140, t0);
      osc.frequency.exponentialRampToValueAtTime(46, t0 + 0.14);
      g.gain.setValueAtTime(0.45 + lvl * 0.12, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(g).connect(master);
      osc.start(t0);
      osc.stop(t0 + 0.25);
      activeNodes.push(osc, g);
    }
  } else if (effectId === 'A05') {
    // Filtered noise transition whoosh
    const len = Math.floor(ctx.sampleRate * 0.9);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.42);
    filter.frequency.exponentialRampToValueAtTime(280, now + 0.88);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.35 + lvl * 0.14, now + 0.42);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.88);

    src.connect(filter).connect(g).connect(master);
    src.start(now);
    src.stop(now + 0.9);
    activeNodes.push(src, filter, g);
  }
  return true;
}
