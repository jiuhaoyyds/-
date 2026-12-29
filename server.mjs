import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { CATEGORIES, EFFECTS, PARAM_DEFINITIONS, SUPPORT_META } from './effects-registry/index.js';
import { parseEffectCommand, formatEffectCommand } from './engine/command-parser.js';
import { applyEffectsToOpenFilmProject } from './engine/openfilm-compiler.js';

const execFileAsync = promisify(execFile);

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname));
const PROFILE_PATH = path.join(ROOT, 'profile', 'aesthetic-library.json');
const PROJECT_DIR = path.join(ROOT, 'project');
const ENGINE_DIR = path.join(ROOT, 'engine');
const PORT = Number(process.env.PORT || 4180);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.vtt': 'text/vtt; charset=utf-8'
};

function readJson(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data, null, 2);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString('utf8');
  if (!text) return {};
  return JSON.parse(text);
}

function inspectProject() {
  const filmPath = path.join(PROJECT_DIR, 'film.html');
  const filmHtml = fs.existsSync(filmPath) ? fs.readFileSync(filmPath, 'utf8') : '';
  const manifest = readJson(path.join(PROJECT_DIR, 'applied-presets.json'), { appliedEffects: [], notes: [] });
  const photoDir = path.join(PROJECT_DIR, 'assets', 'photos');
  const photos = fs.existsSync(photoDir)
    ? fs.readdirSync(photoDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()
    : [];
  const trackMatches = [...filmHtml.matchAll(/<section[^>]*data-track-role="([^"]+)"/g)].map((m) => m[1]);
  const clipMatches = [...filmHtml.matchAll(/<(img|video|iframe|audio)\s+[^>]*id="([^"]+)"/g)].map((m) => ({
    tag: m[1],
    id: m[2]
  }));
  return {
    projectDir: 'project',
    filmFile: 'project/film.html',
    viewport: '1920x1080',
    tracks: trackMatches,
    clips: clipMatches,
    photos: photos.map((p) => `/project/assets/photos/${p}`),
    filmHtml,
    manifest
  };
}

function recomputeStyleSummary(profile) {
  const savedVals = Object.values(profile.savedPresets || {});
  const intensities = savedVals.map((p) => Number(p.intensity)).filter((n) => Number.isFinite(n));
  const avgIntensity = intensities.length
    ? Math.round(intensities.reduce((a, b) => a + b, 0) / intensities.length)
    : 2;

  const easingCounts = {};
  for (const p of savedVals) {
    if (p.easing) easingCounts[p.easing] = (easingCounts[p.easing] || 0) + 1;
  }
  const preferredEasing = Object.entries(easingCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'ease-in-out';
  const accentColor = savedVals.find((p) => p.color)?.color || profile.styleSummary?.accentColor || '#f59e0b';

  profile.styleSummary = {
    preferredIntensity: avgIntensity,
    preferredEasing,
    accentColor,
    favoriteCount: (profile.favorites || []).length,
    savedPresetCount: Object.keys(profile.savedPresets || {}).length,
    notes: profile.styleSummary?.notes || '偏好克制流畅的镜头运动与重点突出的现代字幕节奏'
  };
  return profile;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    const pathname = decodeURIComponent(url.pathname);

    // ==================== API ROUTES ====================
    if (pathname === '/api/registry' && req.method === 'GET') {
      return sendJson(res, 200, {
        categories: CATEGORIES,
        effects: EFFECTS,
        paramDefinitions: PARAM_DEFINITIONS,
        supportMeta: SUPPORT_META
      });
    }

    if (pathname === '/api/project' && req.method === 'GET') {
      return sendJson(res, 200, inspectProject());
    }

    if (pathname === '/api/profile' && req.method === 'GET') {
      const profile = recomputeStyleSummary(readJson(PROFILE_PATH, {
        version: '1.0.0',
        owner: '我的个人审美库',
        favorites: [],
        savedPresets: {},
        combos: [],
        feedbackLog: []
      }));
      return sendJson(res, 200, profile);
    }

    if (pathname === '/api/profile' && req.method === 'POST') {
      const body = await readBody(req);
      const current = readJson(PROFILE_PATH, {
        version: '1.0.0',
        owner: '我的个人审美库',
        favorites: [],
        savedPresets: {},
        combos: [],
        feedbackLog: []
      });
      const updated = recomputeStyleSummary({
        ...current,
        ...body,
        updatedAt: new Date().toISOString()
      });
      fs.mkdirSync(path.dirname(PROFILE_PATH), { recursive: true });
      fs.writeFileSync(PROFILE_PATH, JSON.stringify(updated, null, 2), 'utf8');
      return sendJson(res, 200, updated);
    }

    if (pathname === '/api/command' && req.method === 'POST') {
      const body = await readBody(req);
      const profile = readJson(PROFILE_PATH, { savedPresets: {} });
      const parsed = parseEffectCommand(body.command || '', profile.savedPresets || {});
      let applied = null;
      if (body.apply && parsed.items.length > 0) {
        applied = applyEffectsToOpenFilmProject({
          projectDir: PROJECT_DIR,
          engineDir: ENGINE_DIR,
          effects: parsed.items,
          footageMode: body.footageMode || 'photos',
          targetClip: body.targetClip || 'shot-1'
        });
      }
      return sendJson(res, 200, {
        parsed,
        formattedCommand: formatEffectCommand(parsed.items),
        applied
      });
    }

    if (pathname === '/api/apply' && req.method === 'POST') {
      const body = await readBody(req);
      const effects = Array.isArray(body.effects) ? body.effects : [];
      const result = applyEffectsToOpenFilmProject({
        projectDir: PROJECT_DIR,
        engineDir: ENGINE_DIR,
        effects,
        footageMode: body.footageMode || 'photos',
        targetClip: body.targetClip || 'shot-1'
      });
      return sendJson(res, 200, {
        ...result,
        project: inspectProject(),
        command: formatEffectCommand(result.manifest.appliedEffects)
      });
    }

    if (pathname === '/api/openfilm/look' && req.method === 'POST') {
      const body = await readBody(req);
      const moments = Array.isArray(body.moments) && body.moments.length > 0
        ? body.moments.map((m) => String(m))
        : ['1.2', '4.3', '6.0'];
      try {
        const { stdout, stderr } = await execFileAsync(
          'npx',
          ['-y', 'openfilm@latest', 'film', 'look', ...moments],
          { cwd: PROJECT_DIR, timeout: 60000 }
        );
        const match = stdout.match(/→\s+(.+\.(?:jpg|jpeg|png))/i);
        const relImage = match ? match[1].trim() : null;
        return sendJson(res, 200, {
          ok: true,
          stdout,
          stderr,
          imageUrl: relImage ? `/project/${relImage.replace(/^\.?\//, '')}?t=${Date.now()}` : null
        });
      } catch (err) {
        return sendJson(res, 500, {
          ok: false,
          error: err.message,
          stdout: err.stdout || '',
          stderr: err.stderr || ''
        });
      }
    }

    // ==================== STATIC FILE SERVING ====================
    let targetPath;
    if (pathname === '/' || pathname === '/index.html') {
      targetPath = path.join(ROOT, 'studio-ui', 'index.html');
    } else if (
      pathname.startsWith('/effects-registry/') ||
      pathname.startsWith('/engine/') ||
      pathname.startsWith('/profile/') ||
      pathname.startsWith('/project/')
    ) {
      targetPath = path.join(ROOT, pathname.slice(1));
    } else {
      targetPath = path.join(ROOT, 'studio-ui', pathname.slice(1));
    }

    // Security check: confine inside ROOT
    const resolved = path.resolve(targetPath);
    if (!resolved.startsWith(ROOT)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      const ext = path.extname(resolved).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'no-store'
      });
      return fs.createReadStream(resolved).pipe(res);
    }

    res.writeHead(404);
    res.end('Not Found');
  } catch (err) {
    console.error('[server error]', err);
    sendJson(res, 500, { ok: false, error: err.message });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`OpenFilm Visual Effect Selector running at http://localhost:${PORT}`);
});
