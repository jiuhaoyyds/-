import { getEffectById, resolveParams } from '../effects-registry/index.js';

/**
 * Parses natural Chinese shorthand commands such as:
 *   "字幕S02，转场T03，镜头C01，力度2。"
 *   "S02 力度3 颜色#22d3ee, T01 时长1.2, A03 力度4"
 * into normalized OpenFilm effect preset calls.
 */
export function parseEffectCommand(input, savedPresets = {}) {
  const raw = String(input || '').trim();
  if (!raw) {
    return { raw, globalOverrides: {}, items: [], warnings: ['指令为空'] };
  }

  const globalOverrides = {};
  const warnings = [];

  // Extract global modifiers (e.g., trailing "力度2" or "速度1.2")
  const globalIntensityMatch = raw.match(/(?:^|[，,、\s；;])(?:统一|整体|全局)?力度\s*[:：]?\s*([1-5])(?=$|[，,、\s；;。!！])/);
  if (globalIntensityMatch) {
    globalOverrides.intensity = Number(globalIntensityMatch[1]);
  }
  const globalSpeedMatch = raw.match(/(?:^|[，,、\s；;])速度\s*[:：]?\s*(\d+(?:\.\d+)?)/);
  if (globalSpeedMatch) {
    globalOverrides.speed = Number(globalSpeedMatch[1]);
  }
  const globalColorMatch = raw.match(/#[0-9a-fA-F]{3,6}/);
  if (globalColorMatch) {
    globalOverrides.color = globalColorMatch[0];
  }

  // Split clauses to detect per-effect local overrides if present
  const clauses = raw.split(/[，,；;。\n]+/).map((s) => s.trim()).filter(Boolean);
  const items = [];
  const seen = new Set();

  for (const clause of clauses) {
    const idMatches = clause.match(/\b[SCTVIA]\d{2,3}\b/gi) || clause.match(/[SCTVIA]\d{2,3}/gi);
    if (!idMatches) continue;

    // Local clause modifiers
    const localOverrides = {};
    const li = clause.match(/力度\s*[:：]?\s*([1-5])/);
    if (li) localOverrides.intensity = Number(li[1]);
    const ld = clause.match(/时长\s*[:：]?\s*(\d+(?:\.\d+)?)/);
    if (ld) localOverrides.duration = Number(ld[1]);
    const ls = clause.match(/速度\s*[:：]?\s*(\d+(?:\.\d+)?)/);
    if (ls) localOverrides.speed = Number(ls[1]);
    const lt = clause.match(/(?:时刻|开始|第)\s*[:：]?\s*(\d+(?:\.\d+)?)\s*秒?/);
    if (lt) localOverrides.startTime = Number(lt[1]);
    const lc = clause.match(/#[0-9a-fA-F]{3,6}/);
    if (lc) localOverrides.color = lc[0];

    for (const rawId of idMatches) {
      const id = rawId.toUpperCase();
      const preset = getEffectById(id);
      if (!preset) {
        warnings.push(`未找到编号 ${id} 对应的效果预设`);
        continue;
      }
      if (seen.has(id)) continue;
      seen.add(id);

      const userSaved = savedPresets[id] || {};
      const mergedParams = resolveParams(id, {
        ...userSaved,
        ...globalOverrides,
        ...localOverrides
      });
      items.push({
        id,
        name: preset.name,
        category: preset.category,
        supportStatus: preset.supportStatus,
        params: mergedParams
      });
    }
  }

  if (items.length === 0) {
    warnings.push('未识别到效果编号，示例格式：字幕S02，转场T03，镜头C01，力度2。');
  }

  return { raw, globalOverrides, items, warnings };
}

/**
 * Format an active effect list back into a concise reusable shorthand command.
 */
export function formatEffectCommand(items = []) {
  if (!items.length) return '';
  const prefixMap = {
    subtitles: '字幕',
    camera: '镜头',
    transitions: '转场',
    vfx: '特效',
    infographics: '信息',
    audio: '音频'
  };
  const intensities = new Set(items.map((x) => Number(x.params?.intensity ?? 3)));
  const sharedIntensity = intensities.size === 1 ? [...intensities][0] : null;
  const parts = items.map((x) => {
    const label = prefixMap[x.category] || '';
    if (sharedIntensity !== null) return `${label}${x.id}`;
    return `${label}${x.id}(力度${x.params?.intensity ?? 3})`;
  });
  if (sharedIntensity !== null) {
    parts.push(`力度${sharedIntensity}`);
  }
  return parts.join('，') + '。';
}
