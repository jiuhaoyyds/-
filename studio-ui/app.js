import {
  CATEGORIES,
  EFFECTS,
  PARAM_DEFINITIONS,
  SUPPORT_META,
  getEffectById,
  resolveParams
} from '/effects-registry/index.js';
import {
  renderSingleCardPreview,
  renderCompositeFrame
} from '/engine/effect-runtime.js';
import {
  parseEffectCommand,
  formatEffectCommand
} from '/engine/command-parser.js';
import { auditionAudioEffect } from '/audio-audition.js';

// ==================== APPLICATION STATE ====================
const state = {
  category: 'all', // 'all' | 'favorites' | category id
  supportFilter: 'all',
  search: '',
  footageMode: 'demo', // 'demo' | 'photos'
  targetClip: 'shot-1',
  selectedId: 'S02',
  comboIds: ['S02', 'C01', 'T03'],
  workingParams: {}, // effectId -> current edited params
  profile: {
    favorites: [],
    savedPresets: {},
    combos: [],
    feedbackLog: [],
    styleSummary: {}
  },
  project: null,
  playing: true,
  comboTime: 0,
  lastFrameMs: performance.now(),
  visibleCards: new Set()
};

// Preload self-made demo scenes and user photos for zero-lag canvas rendering
const loadedImages = {
  demoA: loadImg('/project/assets/demo-scene-a.svg'),
  demoB: loadImg('/project/assets/demo-scene-b.svg'),
  photoA: loadImg('/project/assets/photos/photo-2.jpg'),
  photoB: loadImg('/project/assets/photos/photo-6.jpg')
};

function loadImg(src) {
  const img = new Image();
  img.src = src;
  return img;
}

function getPreviewAssets() {
  if (state.footageMode === 'photos') {
    return { sceneA: loadedImages.photoA, sceneB: loadedImages.photoB };
  }
  return { sceneA: loadedImages.demoA, sceneB: loadedImages.demoB };
}

function getCurrentParams(effectId) {
  const saved = state.profile.savedPresets?.[effectId] || {};
  const working = state.workingParams[effectId] || {};
  return resolveParams(effectId, { ...saved, ...working });
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.remove('show'), 2600);
}

async function apiJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  return res.json();
}

async function persistProfile(patch) {
  const next = await apiJson('/api/profile', {
    method: 'POST',
    body: JSON.stringify(patch)
  });
  state.profile = next;
  renderProfileBox();
  renderCategoryNav();
}

// ==================== RENDERING UI SECTIONS ====================
function renderCategoryNav() {
  const nav = document.getElementById('category-nav');
  const favCount = state.profile.favorites.length;
  const items = [
    ...CATEGORIES.map((c) => ({
      id: c.id,
      name: c.name,
      short: c.short,
      count: c.id === 'all' ? EFFECTS.length : EFFECTS.filter((e) => e.category === c.id).length
    })),
    { id: 'favorites', name: '我的收藏', short: '★', count: favCount }
  ];

  nav.innerHTML = items
    .map(
      (item) => `
    <button
      type="button"
      id="nav-${item.id}"
      class="nav-item ${state.category === item.id ? 'active' : ''}"
      data-category="${item.id}"
    >
      <span class="nav-item-left">
        <span class="nav-prefix">${item.short}</span>
        <span>${item.name}</span>
      </span>
      <span class="nav-count">${item.count}</span>
    </button>
  `
    )
    .join('');

  nav.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.category;
      renderCategoryNav();
      renderEffectsGrid();
    });
  });
}

function renderComboStack() {
  const chipsEl = document.getElementById('combo-chips');
  const cmdEl = document.getElementById('combo-command-text');
  const badgeEl = document.getElementById('monitor-badge');

  const activeItems = state.comboIds
    .map((id) => {
      const def = getEffectById(id);
      return def ? { id, name: def.name, category: def.category, params: getCurrentParams(id) } : null;
    })
    .filter(Boolean);

  badgeEl.textContent = `组合预览 · ${activeItems.length} 个效果 (${state.footageMode === 'photos' ? '实拍照片' : '自制示例'})`;

  if (activeItems.length === 0) {
    chipsEl.innerHTML = '<span style="font-size:11.5px; color:var(--text-muted);">点击卡片上的「加入组合」即可叠加预览</span>';
    cmdEl.textContent = '未选择效果';
    return;
  }

  chipsEl.innerHTML = activeItems
    .map(
      (item) => `
    <span class="combo-chip" data-select-id="${item.id}" title="点击调整 ${item.name} 参数">
      <code>${item.id}</code>
      <span>${item.name}</span>
      <button type="button" class="chip-rm" data-rm-id="${item.id}" aria-label="移除 ${item.id}">×</button>
    </span>
  `
    )
    .join('');

  const cmd = formatEffectCommand(activeItems);
  cmdEl.textContent = cmd;

  chipsEl.querySelectorAll('.combo-chip').forEach((chip) => {
    chip.addEventListener('click', (e) => {
      if (e.target.classList.contains('chip-rm')) {
        const rmId = e.target.dataset.rmId;
        state.comboIds = state.comboIds.filter((x) => x !== rmId);
        renderComboStack();
        syncCardComboStates();
        return;
      }
      selectEffect(chip.dataset.selectId);
    });
  });
}

function renderProfileBox() {
  const statsEl = document.getElementById('profile-stats');
  const notesEl = document.getElementById('profile-notes');
  const combosEl = document.getElementById('saved-combos-list');
  const summary = state.profile.styleSummary || {};

  statsEl.innerHTML = `
    <div class="stat-tile"><div class="k">收藏效果</div><div class="v">${state.profile.favorites.length}</div></div>
    <div class="stat-tile"><div class="k">已存参数</div><div class="v">${Object.keys(state.profile.savedPresets || {}).length}</div></div>
    <div class="stat-tile"><div class="k">偏好力度</div><div class="v">${summary.preferredIntensity || 2} 级</div></div>
    <div class="stat-tile"><div class="k">常用曲线</div><div class="v" style="font-size:11px;">${summary.preferredEasing || 'ease-in-out'}</div></div>
  `;
  notesEl.textContent = summary.notes || '根据你的收藏与参数记录自动沉淀个人风格。';

  const combos = state.profile.combos || [];
  if (combos.length === 0) {
    combosEl.innerHTML = '<div style="font-size:11px; color:var(--text-muted);">暂无已存组合</div>';
    return;
  }

  combosEl.innerHTML = combos
    .map(
      (c, idx) => `
    <button type="button" class="saved-combo-btn" data-combo-idx="${idx}">
      <div class="name">${escapeHtml(c.name)}</div>
      <div class="cmd">${escapeHtml(c.command)}</div>
    </button>
  `
    )
    .join('');

  combosEl.querySelectorAll('.saved-combo-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const combo = combos[Number(btn.dataset.comboIdx)];
      if (!combo) return;
      document.getElementById('command-input').value = combo.command;
      runCommandText(combo.command, false);
      showToast(`已载入审美组合：${combo.name}`);
    });
  });
}

function getFilteredEffects() {
  const q = state.search.trim().toLowerCase();
  return EFFECTS.filter((e) => {
    if (state.category === 'favorites' && !state.profile.favorites.includes(e.id)) return false;
    if (state.category !== 'all' && state.category !== 'favorites' && e.category !== state.category) return false;
    if (state.supportFilter !== 'all' && e.supportStatus !== state.supportFilter) return false;
    if (!q) return true;
    const hay = [e.id, e.name, e.englishName, e.purpose, ...e.scenarios, ...e.tags].join(' ').toLowerCase();
    return hay.includes(q);
  });
}

let cardObserver = null;
const cardCanvases = new Map();

function renderEffectsGrid() {
  const grid = document.getElementById('effects-grid');
  const filtered = getFilteredEffects();
  document.getElementById('result-count').textContent = `显示 ${filtered.length} / ${EFFECTS.length} 种效果`;

  if (cardObserver) cardObserver.disconnect();
  cardCanvases.clear();
  state.visibleCards.clear();

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding:42px 20px; color:var(--text-muted); border:1px dashed var(--border-subtle); border-radius:12px;">
        没有匹配的效果，试试清空搜索词或切换分类。
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((effect) => {
      const sup = SUPPORT_META[effect.supportStatus];
      const isFav = state.profile.favorites.includes(effect.id);
      const inCombo = state.comboIds.includes(effect.id);
      const isSel = state.selectedId === effect.id;
      const catName = CATEGORIES.find((c) => c.id === effect.category)?.name || '';

      return `
      <article
        class="effect-card ${isSel ? 'selected' : ''}"
        id="card-${effect.id}"
        data-effect-id="${effect.id}"
      >
        <div class="card-preview-wrap">
          <canvas width="360" height="202" data-canvas-id="${effect.id}"></canvas>
          <span class="card-id-badge">${effect.id}</span>
          <span class="support-badge support-${effect.supportStatus}" title="${escapeHtml(effect.supportNote)}">${sup.shortLabel}</span>
        </div>
        <div class="card-body">
          <div class="card-head">
            <h3 class="card-title">${escapeHtml(effect.name)}</h3>
            <span class="card-cat">${catName}</span>
          </div>
          <p class="card-purpose">${escapeHtml(effect.purpose)}</p>
          <div class="card-scenarios">
            ${effect.scenarios.map((s) => `<span class="scenario-tag">${escapeHtml(s)}</span>`).join('')}
          </div>
          <div class="card-footer">
            <button
              type="button"
              id="fav-btn-${effect.id}"
              class="fav-btn ${isFav ? 'active' : ''}"
              data-fav-id="${effect.id}"
            >${isFav ? '★ 已收藏' : '☆ 收藏'}</button>
            <button
              type="button"
              id="apply-btn-${effect.id}"
              class="apply-card-btn ${inCombo ? 'in-combo' : ''}"
              data-combo-id="${effect.id}"
            >${inCombo ? '✓ 已在组合中' : '+ 加入组合 / 应用'}</button>
          </div>
        </div>
      </article>
    `;
    })
    .join('');

  cardObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = entry.target.dataset.canvasId;
        if (entry.isIntersecting) state.visibleCards.add(id);
        else state.visibleCards.delete(id);
      }
    },
    { threshold: 0.05 }
  );

  grid.querySelectorAll('canvas[data-canvas-id]').forEach((canvas) => {
    const id = canvas.dataset.canvasId;
    cardCanvases.set(id, canvas);
    cardObserver.observe(canvas);
    state.visibleCards.add(id);
  });

  grid.querySelectorAll('.effect-card').forEach((card) => {
    const id = card.dataset.effectId;
    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      selectEffect(id);
    });
  });

  grid.querySelectorAll('.fav-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(btn.dataset.favId);
    });
  });

  grid.querySelectorAll('.apply-card-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleComboEffect(btn.dataset.comboId);
    });
  });
}

function syncCardComboStates() {
  document.querySelectorAll('.apply-card-btn').forEach((btn) => {
    const id = btn.dataset.comboId;
    const inCombo = state.comboIds.includes(id);
    btn.classList.toggle('in-combo', inCombo);
    btn.textContent = inCombo ? '✓ 已在组合中' : '+ 加入组合 / 应用';
  });
}

function selectEffect(id) {
  if (!getEffectById(id)) return;
  state.selectedId = id;
  document.querySelectorAll('.effect-card').forEach((c) => {
    c.classList.toggle('selected', c.dataset.effectId === id);
  });
  renderInspector();
}

async function toggleFavorite(id) {
  const favs = new Set(state.profile.favorites || []);
  const added = !favs.has(id);
  if (added) favs.add(id);
  else favs.delete(id);

  await persistProfile({ favorites: [...favs] });
  const btn = document.getElementById(`fav-btn-${id}`);
  if (btn) {
    btn.classList.toggle('active', added);
    btn.textContent = added ? '★ 已收藏' : '☆ 收藏';
  }
  if (state.category === 'favorites') renderEffectsGrid();
  showToast(added ? `已收藏 ${id} 到我的个人审美库` : `已取消收藏 ${id}`);
}

function toggleComboEffect(id) {
  const idx = state.comboIds.indexOf(id);
  if (idx >= 0) {
    state.comboIds.splice(idx, 1);
    showToast(`已从组合预览移除 ${id}`);
  } else {
    state.comboIds.push(id);
    selectEffect(id);
    showToast(`已将 ${id} 加入组合预览`);
  }
  renderComboStack();
  syncCardComboStates();
}

// ==================== RIGHT PARAMETER INSPECTOR ====================
function renderInspector() {
  const effect = getEffectById(state.selectedId);
  if (!effect) return;
  const params = getCurrentParams(effect.id);
  const sup = SUPPORT_META[effect.supportStatus];

  const headEl = document.getElementById('inspector-head');
  headEl.innerHTML = `
    <div class="inspector-title-row">
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="inspector-id">${effect.id}</span>
        <h2 class="inspector-name">${escapeHtml(effect.name)}</h2>
      </div>
      <span class="support-badge support-${effect.supportStatus}">${sup.shortLabel}</span>
    </div>
    <div style="font-size:12px; color:var(--text-secondary);">${escapeHtml(effect.purpose)}</div>
    <div class="mapping-card">
      <div><strong>OpenFilm 集成方式：</strong>${escapeHtml(effect.supportNote)}</div>
      <div class="mapping-mech">${escapeHtml(effect.openfilmMapping.mechanism)}</div>
    </div>
  `;

  // Show audio audition button only for Audio effects
  const audioBtn = document.getElementById('btn-audition-single');
  audioBtn.style.display = effect.category === 'audio' ? 'inline-flex' : 'none';

  const formEl = document.getElementById('params-form');
  formEl.innerHTML = effect.applicableParams
    .map((key) => renderParamControl(effect, key, params[key]))
    .join('');

  // Bind immediate live-update listeners
  formEl.querySelectorAll('[data-param-key]').forEach((el) => {
    const key = el.dataset.paramKey;
    const type = el.dataset.paramType;

    if (type === 'level') {
      el.addEventListener('click', () => {
        const val = Number(el.dataset.levelVal);
        updateEffectParam(effect.id, key, val);
        el.parentElement.querySelectorAll('.level-btn').forEach((b) => {
          b.classList.toggle('active', Number(b.dataset.levelVal) === val);
        });
        const readout = document.getElementById(`val-${key}`);
        if (readout) readout.textContent = PARAM_DEFINITIONS.intensity.labels[val];
      });
    } else if (type === 'swatch') {
      el.addEventListener('click', () => {
        const val = el.dataset.colorVal;
        updateEffectParam(effect.id, key, val);
        const picker = document.getElementById(`input-${key}`);
        if (picker) picker.value = val;
        const readout = document.getElementById(`val-${key}`);
        if (readout) readout.textContent = val;
        el.parentElement.querySelectorAll('.swatch').forEach((s) => {
          s.classList.toggle('active', s.dataset.colorVal === val);
        });
      });
    } else {
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        let val = el.value;
        if (type === 'range') val = Number(val);
        updateEffectParam(effect.id, key, val);
        const readout = document.getElementById(`val-${key}`);
        if (readout) {
          if (key === 'opacity') readout.textContent = `${Math.round(val * 100)}%`;
          else if (PARAM_DEFINITIONS[key]?.unit) readout.textContent = `${Number(val).toFixed(2).replace(/\.00$/, '')}${PARAM_DEFINITIONS[key].unit}`;
          else readout.textContent = val;
        }
      });
    }
  });

  renderFeedbackList(effect.id);
}

function renderParamControl(effect, key, value) {
  const def = PARAM_DEFINITIONS[key];
  if (!def) return '';

  if (def.type === 'level') {
    const cur = Number(value) || 3;
    return `
      <div class="param-group">
        <div class="param-label-row">
          <span class="param-label">${def.label}</span>
          <span class="param-val" id="val-${key}">${def.labels[cur]}</span>
        </div>
        <div class="level-grid">
          ${[1, 2, 3, 4, 5]
            .map(
              (n) => `
            <button
              type="button"
              id="param-${key}-${n}"
              class="level-btn ${cur === n ? 'active' : ''}"
              data-param-key="${key}"
              data-param-type="level"
              data-level-val="${n}"
            >${n}</button>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  if (def.type === 'range') {
    const cur = Number(value ?? def.min);
    const displayVal = key === 'opacity'
      ? `${Math.round(cur * 100)}%`
      : `${cur.toFixed(2).replace(/\.00$/, '')}${def.unit}`;
    return `
      <div class="param-group">
        <div class="param-label-row">
          <label class="param-label" for="input-${key}">${def.label}</label>
          <span class="param-val" id="val-${key}">${displayVal}</span>
        </div>
        <input
          id="input-${key}"
          class="range-input"
          type="range"
          min="${def.min}"
          max="${def.max}"
          step="${def.step}"
          value="${cur}"
          data-param-key="${key}"
          data-param-type="range"
        >
      </div>
    `;
  }

  if (def.type === 'select') {
    const opts = key === 'direction' && effect.directionOptions
      ? def.options.filter((o) => effect.directionOptions.includes(o.value))
      : def.options;
    return `
      <div class="param-group">
        <div class="param-label-row">
          <label class="param-label" for="input-${key}">${def.label}</label>
        </div>
        <select
          id="input-${key}"
          class="select-input"
          data-param-key="${key}"
          data-param-type="select"
        >
          ${opts
            .map(
              (o) => `<option value="${o.value}" ${value === o.value ? 'selected' : ''}>${o.label}</option>`
            )
            .join('')}
        </select>
      </div>
    `;
  }

  if (def.type === 'color') {
    const cur = value || '#f59e0b';
    return `
      <div class="param-group">
        <div class="param-label-row">
          <label class="param-label" for="input-${key}">${def.label}</label>
          <span class="param-val" id="val-${key}">${cur}</span>
        </div>
        <div class="color-row">
          <input
            id="input-${key}"
            class="color-picker"
            type="color"
            value="${cur}"
            data-param-key="${key}"
            data-param-type="color"
          >
          <div class="swatches">
            ${def.swatches
              .map(
                (hex) => `
              <button
                type="button"
                class="swatch ${cur.toLowerCase() === hex.toLowerCase() ? 'active' : ''}"
                style="background:${hex};"
                data-param-key="${key}"
                data-param-type="swatch"
                data-color-val="${hex}"
                title="${hex}"
              ></button>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  if (def.type === 'text') {
    return `
      <div class="param-group">
        <div class="param-label-row">
          <label class="param-label" for="input-${key}">${def.label}</label>
        </div>
        <input
          id="input-${key}"
          class="text-input"
          type="text"
          value="${escapeHtml(value || '')}"
          placeholder="${def.placeholder || ''}"
          data-param-key="${key}"
          data-param-type="text"
        >
      </div>
    `;
  }

  return '';
}

function updateEffectParam(effectId, key, val) {
  if (!state.workingParams[effectId]) {
    state.workingParams[effectId] = { ...getCurrentParams(effectId) };
  }
  state.workingParams[effectId][key] = val;
  renderComboStack();
}

function renderFeedbackList(effectId) {
  const listEl = document.getElementById('feedback-list');
  const countEl = document.getElementById('feedback-count');
  const logs = (state.profile.feedbackLog || []).filter((f) => f.effectId === effectId);
  countEl.textContent = String(logs.length);
  if (logs.length === 0) {
    listEl.innerHTML = '<div style="font-size:11px; color:var(--text-muted);">暂无此效果的修改反馈</div>';
    return;
  }
  listEl.innerHTML = logs
    .slice()
    .reverse()
    .map(
      (item) => `
    <div class="feedback-item">
      <div class="meta">${item.effectId} · ${new Date(item.timestamp).toLocaleString('zh-CN', { hour12: false })}</div>
      <div>${escapeHtml(item.note)}</div>
    </div>
  `
    )
    .join('');
}

// ==================== OPENFILM INTEGRATION ACTIONS ====================
async function applyEffectsToOpenFilm(effectIds) {
  if (!effectIds.length) {
    showToast('请先至少选择 1 个效果');
    return;
  }
  const payload = {
    footageMode: state.footageMode,
    targetClip: state.targetClip,
    effects: effectIds.map((id) => ({ id, params: getCurrentParams(id) }))
  };
  const statusEl = document.getElementById('apply-status');
  statusEl.classList.add('visible');
  statusEl.textContent = '正在编译并写入 OpenFilm 项目 project/film.html ...';

  const res = await apiJson('/api/apply', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  if (res.ok) {
    state.project = res.project;
    const notes = res.manifest?.notes || [];
    statusEl.innerHTML = `<strong>已写入 OpenFilm (project/film.html)</strong> · 指令：<code>${escapeHtml(res.command)}</code><br>${notes.map((n) => `• ${escapeHtml(n)}`).join('<br>')}`;
    showToast(`已成功应用 ${effectIds.length} 个效果到 OpenFilm 项目`);
  } else {
    statusEl.textContent = `应用失败：${res.error || '未知错误'}`;
    showToast('应用到 OpenFilm 失败');
  }
}

async function runCommandText(commandText, alsoApply = false) {
  const parsed = parseEffectCommand(commandText, state.profile.savedPresets || {});
  if (parsed.items.length === 0) {
    showToast(parsed.warnings[0] || '未能解析效果指令');
    return;
  }
  state.comboIds = parsed.items.map((x) => x.id);
  for (const item of parsed.items) {
    state.workingParams[item.id] = { ...item.params };
  }
  selectEffect(parsed.items[0].id);
  renderComboStack();
  syncCardComboStates();

  if (alsoApply) {
    await applyEffectsToOpenFilm(state.comboIds);
  } else {
    showToast(`已解析 ${parsed.items.map((x) => x.id).join(' + ')} 到组合监视器`);
  }
}

async function openFilmCodeModal() {
  const proj = await apiJson('/api/project');
  state.project = proj;
  openModal(
    'OpenFilm 时间线源码 (project/film.html)',
    `
      <div style="font-size:12px; color:var(--text-secondary);">
        轨道：<code>${proj.tracks.join(', ') || '无'}</code> · 片段数：<code>${proj.clips.length}</code> · 分辨率：<code>${proj.viewport}</code>
      </div>
      <pre class="code-block">${escapeHtml(proj.filmHtml)}</pre>
    `
  );
}

async function runOpenFilmLook() {
  openModal(
    'OpenFilm 实机出图校验 (openfilm film look)',
    '<div style="font-size:13px; color:var(--text-secondary);">正在调用 OpenFilm CLI 渲染 1.2s / 4.3s / 6.0s 三个关键时刻的真实成片校验图，请稍候...</div>'
  );
  const res = await apiJson('/api/openfilm/look', {
    method: 'POST',
    body: JSON.stringify({ moments: ['1.2', '4.3', '6.0'] })
  });
  if (res.ok && res.imageUrl) {
    document.getElementById('modal-body').innerHTML = `
      <div style="font-size:12px; color:var(--accent-emerald);">✓ OpenFilm 确定性渲染校验通过（同一时间 t 重复绘帧完全一致）</div>
      <img class="look-preview-img" src="${res.imageUrl}" alt="OpenFilm 实机渲染校验图">
      <pre class="code-block">${escapeHtml(res.stdout)}</pre>
    `;
  } else {
    document.getElementById('modal-body').innerHTML = `
      <div style="color:var(--accent-rose);">校验执行失败：${escapeHtml(res.error || '未知错误')}</div>
      <pre class="code-block">${escapeHtml((res.stdout || '') + '\n' + (res.stderr || ''))}</pre>
    `;
  }
}

function openModal(title, bodyHtml) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  document.getElementById('modal-backdrop').classList.add('open');
}

function closeModal() {
  document.getElementById('modal-backdrop').classList.remove('open');
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ==================== SHARED 60FPS ANIMATION LOOP ====================
const comboCanvas = document.getElementById('combo-canvas');
const comboCtx = comboCanvas.getContext('2d');
const scrubber = document.getElementById('combo-scrubber');
const timecodeEl = document.getElementById('combo-timecode');

function formatTimecode(sec) {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = (s % 60).toFixed(2).padStart(5, '0');
  return `${String(mins).padStart(2, '0')}:${rem}`;
}

function tick(now) {
  const dt = Math.min(0.05, (now - state.lastFrameMs) / 1000);
  state.lastFrameMs = now;
  const globalT = now / 1000;
  const assets = getPreviewAssets();

  // 1. Update Combo Preview Monitor
  if (state.playing) {
    state.comboTime = (state.comboTime + dt) % 9.0;
    scrubber.value = state.comboTime.toFixed(2);
  }
  timecodeEl.textContent = `${formatTimecode(state.comboTime)} / 00:09.00`;

  const activeItems = state.comboIds.map((id) => ({
    id,
    params: getCurrentParams(id)
  }));
  renderCompositeFrame(comboCtx, activeItems, state.comboTime, comboCanvas.width, comboCanvas.height, assets);

  // 2. Render only visible effect cards smoothly
  for (const id of state.visibleCards) {
    const canvas = cardCanvases.get(id);
    if (!canvas) continue;
    const effect = getEffectById(id);
    if (!effect) continue;
    const ctx = canvas.getContext('2d');
    renderSingleCardPreview(ctx, effect, getCurrentParams(id), globalT, canvas.width, canvas.height, assets);
  }

  requestAnimationFrame(tick);
}

// ==================== EVENT WIRING & INIT ====================
function bindStaticEvents() {
  document.getElementById('search-input').addEventListener('input', (e) => {
    state.search = e.target.value;
    renderEffectsGrid();
  });

  document.querySelectorAll('#support-filters .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.supportFilter = btn.dataset.support;
      document.querySelectorAll('#support-filters .pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderEffectsGrid();
    });
  });

  document.getElementById('btn-footage-demo').addEventListener('click', () => {
    state.footageMode = 'demo';
    document.getElementById('btn-footage-demo').classList.add('active');
    document.getElementById('btn-footage-photos').classList.remove('active');
    renderComboStack();
  });

  document.getElementById('btn-footage-photos').addEventListener('click', () => {
    state.footageMode = 'photos';
    document.getElementById('btn-footage-photos').classList.add('active');
    document.getElementById('btn-footage-demo').classList.remove('active');
    renderComboStack();
  });

  document.getElementById('target-clip-select').addEventListener('change', (e) => {
    state.targetClip = e.target.value;
  });

  document.getElementById('btn-play-toggle').addEventListener('click', (e) => {
    state.playing = !state.playing;
    e.target.textContent = state.playing ? '暂停' : '播放';
  });

  scrubber.addEventListener('input', () => {
    state.playing = false;
    document.getElementById('btn-play-toggle').textContent = '播放';
    state.comboTime = Number(scrubber.value);
  });

  document.getElementById('btn-parse-cmd').addEventListener('click', () => {
    runCommandText(document.getElementById('command-input').value, false);
  });

  document.getElementById('btn-run-cmd').addEventListener('click', () => {
    runCommandText(document.getElementById('command-input').value, true);
  });

  document.getElementById('command-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runCommandText(e.target.value, false);
  });

  document.getElementById('btn-clear-combo').addEventListener('click', () => {
    state.comboIds = [];
    renderComboStack();
    syncCardComboStates();
  });

  document.getElementById('btn-copy-cmd').addEventListener('click', async () => {
    const text = document.getElementById('combo-command-text').textContent;
    if (!text || text === '未选择效果') return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
    document.getElementById('command-input').value = text;
    showToast(`已复制短指令：${text}`);
  });

  document.getElementById('btn-save-combo').addEventListener('click', async () => {
    if (!state.comboIds.length) {
      showToast('当前组合为空');
      return;
    }
    const items = state.comboIds.map((id) => ({
      id,
      category: getEffectById(id)?.category,
      params: getCurrentParams(id)
    }));
    const cmd = formatEffectCommand(items);
    const combos = [
      ...(state.profile.combos || []),
      {
        id: `combo-${Date.now()}`,
        name: `自定义组合 (${state.comboIds.join('+')})`,
        command: cmd,
        effects: items.map(({ id, params }) => ({ id, params })),
        createdAt: new Date().toISOString()
      }
    ];
    await persistProfile({ combos });
    showToast('已保存组合到我的个人审美库');
  });

  document.getElementById('btn-apply-combo').addEventListener('click', () => {
    applyEffectsToOpenFilm(state.comboIds);
  });

  document.getElementById('btn-apply-single').addEventListener('click', () => {
    if (!state.comboIds.includes(state.selectedId)) {
      state.comboIds.push(state.selectedId);
      renderComboStack();
      syncCardComboStates();
    }
    applyEffectsToOpenFilm([state.selectedId]);
  });

  document.getElementById('btn-save-preset').addEventListener('click', async () => {
    const id = state.selectedId;
    const savedPresets = {
      ...(state.profile.savedPresets || {}),
      [id]: getCurrentParams(id)
    };
    await persistProfile({ savedPresets });
    showToast(`已保存 ${id} 常用参数，后续无需重复生成代码`);
  });

  document.getElementById('btn-reset-preset').addEventListener('click', () => {
    const id = state.selectedId;
    delete state.workingParams[id];
    const effect = getEffectById(id);
    if (effect) {
      state.workingParams[id] = { ...effect.defaults };
    }
    renderInspector();
    renderComboStack();
    showToast(`已将 ${id} 恢复为默认参数`);
  });

  document.getElementById('btn-audition-single').addEventListener('click', () => {
    auditionAudioEffect(state.selectedId, getCurrentParams(state.selectedId));
    showToast(`正在试听 ${state.selectedId} 音频处理效果`);
  });

  document.getElementById('btn-audition-combo').addEventListener('click', () => {
    const audioId = state.comboIds.find((id) => id.startsWith('A')) || 'A03';
    auditionAudioEffect(audioId, getCurrentParams(audioId));
    showToast(`正在试听音频效果 ${audioId}`);
  });

  document.getElementById('btn-save-feedback').addEventListener('click', async () => {
    const input = document.getElementById('feedback-input');
    const note = input.value.trim();
    if (!note) return;
    const feedbackLog = [
      ...(state.profile.feedbackLog || []),
      {
        id: `fb-${Date.now()}`,
        effectId: state.selectedId,
        note,
        timestamp: new Date().toISOString()
      }
    ];
    await persistProfile({ feedbackLog });
    input.value = '';
    renderFeedbackList(state.selectedId);
    showToast('已记录修改反馈到个人审美库');
  });

  document.getElementById('btn-inspect-film').addEventListener('click', openFilmCodeModal);
  document.getElementById('btn-openfilm-look').addEventListener('click', runOpenFilmLook);
  document.getElementById('btn-close-modal').addEventListener('click', closeModal);
  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });
}

async function init() {
  bindStaticEvents();
  try {
    const [profile, project] = await Promise.all([
      apiJson('/api/profile'),
      apiJson('/api/project')
    ]);
    state.profile = profile;
    state.project = project;
    document.getElementById('project-meta').textContent = `${project.filmFile} · ${project.viewport}`;
  } catch (err) {
    console.warn('Initial API load fallback:', err);
  }
  renderCategoryNav();
  renderProfileBox();
  renderComboStack();
  renderEffectsGrid();
  renderInspector();
  requestAnimationFrame(tick);
}

init();
