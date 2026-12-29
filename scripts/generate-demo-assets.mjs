import fs from 'node:fs';
import path from 'node:path';

const ASSETS_DIR = path.resolve('project/assets');
fs.mkdirSync(ASSETS_DIR, { recursive: true });

/**
 * Write a stereo 16-bit PCM WAV file from float32 L/R sample arrays.
 */
function writeWav(filePath, left, right, sampleRate = 48000) {
  const numChannels = 2;
  const numSamples = left.length;
  const bytesPerSample = 2;
  const dataSize = numSamples * numChannels * bytesPerSample;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20);  // PCM format
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * numChannels * bytesPerSample, 28);
  buf.writeUInt16LE(numChannels * bytesPerSample, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), offset);
    buf.writeInt16LE(Math.round(r * 32767), offset + 2);
    offset += 4;
  }
  fs.writeFileSync(filePath, buf);
}

// 1. Self-made BGM (12s, 120 BPM cinematic warm pad + subtle kick pulse)
{
  const sr = 48000;
  const dur = 12;
  const n = sr * dur;
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  // Warm chord progression: Am9 -> Fmaj7 -> Cmaj9 -> G6 (each 3s)
  const chords = [
    [220.0, 261.63, 329.63, 392.0, 493.88],
    [174.61, 220.0, 261.63, 329.63, 392.0],
    [261.63, 329.63, 392.0, 493.88, 587.33],
    [196.0, 246.94, 293.66, 329.63, 392.0],
  ];
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const chordIdx = Math.min(chords.length - 1, Math.floor(t / 3));
    const chord = chords[chordIdx];
    const localT = t % 3;
    const env = Math.min(1, localT / 0.25) * Math.min(1, (3 - localT) / 0.2);

    let padL = 0;
    let padR = 0;
    for (let k = 0; k < chord.length; k++) {
      const f = chord[k];
      const detune = (k % 2 === 0 ? 1 : -1) * 0.45;
      padL += Math.sin(2 * Math.PI * (f + detune) * t) * (0.11 / (1 + k * 0.18));
      padR += Math.sin(2 * Math.PI * (f - detune) * t) * (0.11 / (1 + k * 0.18));
    }
    // 120 BPM soft kick/pulse every 0.5s
    const beatT = t % 0.5;
    const kickEnv = Math.exp(-beatT * 24);
    const kickFreq = 52 + 88 * Math.exp(-beatT * 35);
    const kick = Math.sin(2 * Math.PI * kickFreq * beatT) * kickEnv * 0.24;

    // Gentle high arpeggio plucks on 8th notes
    const eighthIdx = Math.floor(t / 0.25);
    const eighthT = t % 0.25;
    const arpFreq = chord[eighthIdx % chord.length] * 2;
    const arp = Math.sin(2 * Math.PI * arpFreq * t) * Math.exp(-eighthT * 14) * 0.06;

    const masterFade = Math.min(1, t / 0.15) * Math.min(1, (dur - t) / 0.2);
    L[i] = (padL * env + kick + arp * 0.8) * masterFade * 0.65;
    R[i] = (padR * env + kick + arp * 1.1) * masterFade * 0.65;
  }
  writeWav(path.join(ASSETS_DIR, 'demo-bgm.wav'), L, R, sr);
}

// 2. Self-made Voice / Speech cadence demo clip (12s, spoken phrases at 1.2-4.2s & 6.2-9.2s)
{
  const sr = 48000;
  const dur = 12;
  const n = sr * dur;
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const phrases = [
    { start: 1.2, end: 4.2 },
    { start: 6.2, end: 9.2 },
  ];
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let active = 0;
    for (const p of phrases) {
      if (t >= p.start && t <= p.end) {
        const lt = t - p.start;
        const pDur = p.end - p.start;
        const syll = Math.max(0, Math.sin(lt * Math.PI * 5.2) * 0.65 + 0.35);
        const edge = Math.min(1, lt / 0.08) * Math.min(1, (pDur - lt) / 0.1);
        active = syll * edge;
      }
    }
    if (active > 0) {
      // Rich speech-like formant stack around 145Hz fundamental + 520Hz + 1450Hz + 2400Hz
      const f0 = 142 + 18 * Math.sin(t * 4.1);
      const s =
        Math.sin(2 * Math.PI * f0 * t) * 0.36 +
        Math.sin(2 * Math.PI * (f0 * 3.5) * t) * 0.22 +
        Math.sin(2 * Math.PI * (f0 * 9.8) * t) * 0.12 +
        Math.sin(2 * Math.PI * (f0 * 16.5) * t) * 0.05;
      const val = s * active * 0.72;
      L[i] = val;
      R[i] = val;
    }
  }
  writeWav(path.join(ASSETS_DIR, 'demo-voice.wav'), L, R, sr);
}

// 3. Self-made Transition Whoosh SFX (0.9s)
{
  const sr = 48000;
  const dur = 0.9;
  const n = Math.floor(sr * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };
  let lpL = 0;
  let lpR = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const u = t / dur;
    const bell = Math.pow(Math.sin(Math.PI * u), 1.6);
    const cutoff = 0.02 + 0.32 * Math.sin(Math.PI * u);
    const noiseL = rand();
    const noiseR = rand();
    lpL += cutoff * (noiseL - lpL);
    lpR += cutoff * (noiseR - lpR);
    const sweepTone = Math.sin(2 * Math.PI * (90 + 360 * u * (1 - 0.5 * u)) * t) * 0.25 * bell;
    L[i] = (lpL * 0.9 * bell + sweepTone) * 0.8;
    R[i] = (lpR * 0.9 * bell + sweepTone) * 0.8;
  }
  writeWav(path.join(ASSETS_DIR, 'sfx-whoosh.wav'), L, R, sr);
}

// 4. Precomputed beats.json (120 BPM over 12s, following OpenFilm SPEC §1)
{
  const bpm = 120;
  const interval = 60 / bpm;
  const beats = [];
  for (let t = 0; t <= 12.001; t += interval) {
    beats.push(Number(t.toFixed(3)));
  }
  fs.writeFileSync(
    path.join(ASSETS_DIR, 'beats.json'),
    JSON.stringify({ bpm, duration: 12, beats }, null, 2)
  );
}

// 5. Self-made Demo SVG visuals (high-craft stylized scenes, zero external dependencies)
const demoSceneA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
  <defs>
    <linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0b1526"/>
      <stop offset="48%" stop-color="#193354"/>
      <stop offset="82%" stop-color="#3a5d7c"/>
      <stop offset="100%" stop-color="#d8925a"/>
    </linearGradient>
    <radialGradient id="sunA" cx="68%" cy="62%" r="34%">
      <stop offset="0%" stop-color="#fff4d2" stop-opacity="0.95"/>
      <stop offset="35%" stop-color="#f6ae5c" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="#f6ae5c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="mtn1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#22344d"/>
      <stop offset="100%" stop-color="#0e1726"/>
    </linearGradient>
    <linearGradient id="mtn2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#152236"/>
      <stop offset="100%" stop-color="#080d16"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#skyA)"/>
  <rect width="1280" height="720" fill="url(#sunA)"/>
  <circle cx="870" cy="442" r="56" fill="#fff7e2" opacity="0.9"/>
  <path d="M0 540 L210 340 L370 430 L580 230 L785 415 L970 300 L1280 495 L1280 720 L0 720 Z" fill="url(#mtn1)"/>
  <path d="M580 230 L640 288 L592 315 L558 292 Z" fill="#e8eef7" opacity="0.72"/>
  <path d="M970 300 L1028 338 L980 356 L944 334 Z" fill="#f7dec2" opacity="0.55"/>
  <path d="M0 610 L180 465 L410 560 L660 410 L895 545 L1120 450 L1280 540 L1280 720 L0 720 Z" fill="url(#mtn2)"/>
  <g opacity="0.88" transform="translate(640, 422)">
    <rect x="-4" y="-92" width="8" height="92" rx="3" fill="#e2e8f0"/>
    <path d="M4 -88 L64 -68 L4 -48 Z" fill="#f59e0b"/>
  </g>
</svg>`;

const demoSceneB = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
  <defs>
    <linearGradient id="skyB" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#171d2b"/>
      <stop offset="45%" stop-color="#3d3448"/>
      <stop offset="78%" stop-color="#b85d3b"/>
      <stop offset="100%" stop-color="#f2a65a"/>
    </linearGradient>
    <linearGradient id="seaB" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#243347"/>
      <stop offset="100%" stop-color="#0b111c"/>
    </linearGradient>
    <radialGradient id="glowB" cx="72%" cy="54%" r="32%">
      <stop offset="0%" stop-color="#ffe7b0" stop-opacity="0.95"/>
      <stop offset="40%" stop-color="#f97316" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#f97316" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#skyB)"/>
  <rect width="1280" height="720" fill="url(#glowB)"/>
  <circle cx="920" cy="390" r="64" fill="#fff1c9" opacity="0.92"/>
  <rect x="0" y="420" width="1280" height="300" fill="url(#seaB)"/>
  <g opacity="0.45" fill="#fbbf24">
    <ellipse cx="920" cy="452" rx="140" ry="7"/>
    <ellipse cx="920" cy="482" rx="190" ry="8"/>
    <ellipse cx="915" cy="518" rx="125" ry="6"/>
    <ellipse cx="922" cy="560" rx="86" ry="5"/>
  </g>
  <path d="M0 440 Q220 390 420 435 L420 720 L0 720 Z" fill="#101521"/>
  <rect x="130" y="340" width="160" height="190" rx="16" fill="#1b2436" stroke="#334155" stroke-width="2"/>
  <rect x="155" y="368" width="110" height="68" rx="8" fill="#0f172a"/>
  <circle cx="210" cy="402" r="22" fill="#22d3ee" opacity="0.85"/>
</svg>`;

fs.writeFileSync(path.join(ASSETS_DIR, 'demo-scene-a.svg'), demoSceneA);
fs.writeFileSync(path.join(ASSETS_DIR, 'demo-scene-b.svg'), demoSceneB);

console.log('Generated demo assets in', ASSETS_DIR);
