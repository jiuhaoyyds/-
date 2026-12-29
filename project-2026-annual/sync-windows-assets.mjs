import fs from 'node:fs';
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

console.log('\n同步完成！现在运行: npx -y openfilm@latest open .');
