(function () {
'use strict';

/* ============================================================
   0. 基础工具
   ============================================================ */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const nowMs = () => Date.now();

const ICONS = {
  prev: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5L5.5 8 10 12.5"/></svg>',
  next: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8 6 12.5"/></svg>',
  fold: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.2 5l2.8 3-2.8 3M13.8 5L11 8l2.8 3M8 3.2v9.6"/></svg>',
  unfold: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.2 5L2.4 8l2.8 3M10.8 5l2.8 3-2.8 3M8 3.2v9.6"/></svg>',
  edit: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M11.3 2.7a1.4 1.4 0 0 1 2 2L5.6 12.4 2.5 13.5l1.1-3.1z"/></svg>',
  del: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6"/></svg>'
};

const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ESC_MAP[c]);

/* 全局颜色风格池：支持活力鲜艳 / 商务极简 / 电竞霓虹 / 马卡龙 / 森系复古 / 国风雅韵 */
const COLOR_STYLES = {
  vibrant: {
    id: 'vibrant', name: '活力鲜艳', tag: '学生党',
    colors: [
      '#4f46e5', '#10b981', '#f59e0b', '#e11d48', '#0ea5e9', '#8b5cf6',
      '#f97316', '#14b8a6', '#ec4899', '#65a30d', '#3b82f6', '#dc2626',
      '#06b6d4', '#a855f7', '#eab308', '#22c55e', '#f43f5e', '#0891b2',
      '#7c3aed', '#0d9488', '#d946ef', '#2563eb', '#84cc16', '#ef4444'
    ],
    extra: () => {
      const out = [];
      for (let h = 0; h < 360; h += 6) out.push(hslToHex(h, 66, 52));
      return out;
    }
  },
  business: {
    id: 'business', name: '商务极简', tag: '黑白灰',
    colors: [
      '#18181b', '#71717a', '#3f3f46', '#52525b', '#78716c', '#27272a',
      '#6b7280', '#404040', '#8b8b90', '#4b5563', '#57534e', '#33363d',
      '#737373', '#44403c', '#5e636b', '#2e3136', '#7d828a', '#4d4d52',
      '#666970', '#383a40', '#85858a', '#555860', '#484a50', '#232529'
    ],
    extra: () => {
      const out = [];
      for (let l = 24; l <= 68; l += 4) {
        out.push(hslToHex(220, 6, l));
        out.push(hslToHex(30, 4, l + 2));
      }
      return out;
    }
  },
  esports: {
    id: 'esports', name: '电竞霓虹', tag: '赛博风',
    colors: [
      '#00b4d8', '#ff2a85', '#8338ec', '#06d6a0', '#ff5400', '#3a86ff',
      '#ffbe0b', '#ef233c', '#7209b7', '#2ec4b6', '#fb5607', '#4361ee',
      '#f72585', '#00c49a', '#4cc9f0', '#b5179e', '#ff6d00', '#2563eb',
      '#e63946', '#0096c7', '#7b2cbf', '#10b981', '#06b6d4', '#560bad'
    ],
    extra: () => {
      const out = [];
      for (let h = 0; h < 360; h += 6) out.push(hslToHex(h, 88, 52));
      return out;
    }
  },
  pastel: {
    id: 'pastel', name: '马卡龙', tag: '温柔',
    colors: [
      '#5b9bd5', '#e07a5f', '#52b788', '#9c89b8', '#e9a84a', '#d9789d',
      '#4ea8de', '#81b29a', '#f4978e', '#7f8ff4', '#d4a373', '#64b6ac',
      '#c77dff', '#e09f3e', '#74c69d', '#e5989b', '#56cfe1', '#b5838d',
      '#95b878', '#e29578', '#6d9dc5', '#a5a58d', '#70a9a1', '#b08968'
    ],
    extra: () => {
      const out = [];
      for (let h = 0; h < 360; h += 6) out.push(hslToHex(h, 52, 64));
      return out;
    }
  },
  vintage: {
    id: 'vintage', name: '森系复古', tag: '胶片',
    colors: [
      '#588157', '#bc6c25', '#3d5a80', '#9b2226', '#ca6702', '#0a9396',
      '#6d597a', '#6c584c', '#4f772d', '#bb3e03', '#2a6f97', '#ae2012',
      '#b08968', '#005f73', '#606c38', '#9c6644', '#3a5a40', '#9e2a2b',
      '#7f5539', '#4a7c59', '#5e503f', '#283618', '#774936', '#8c5e3c'
    ],
    extra: () => {
      const out = [];
      for (let h = 0; h < 360; h += 6) out.push(hslToHex(h, 42, 42));
      return out;
    }
  },
  guofeng: {
    id: 'guofeng', name: '国风雅韵', tag: '东方',
    colors: [
      '#2b4c7e', '#c83c23', '#2e8b57', '#d4901a', '#8b5e83', '#1d6f8a',
      '#b83b5e', '#4a6b53', '#c67d30', '#3b5998', '#3a8878', '#a45b2a',
      '#6d4c7d', '#247ba0', '#a63446', '#5c7a49', '#b5651d', '#2f6690',
      '#8e4162', '#52796f', '#9a4d2e', '#3d7068', '#7b506f', '#485696'
    ],
    extra: () => {
      const out = [];
      for (let h = 0; h < 360; h += 6) out.push(hslToHex(h, 48, 46));
      return out;
    }
  }
};
const COLOR_STYLE_LIST = Object.keys(COLOR_STYLES).map(k => COLOR_STYLES[k]);
const PALETTE = COLOR_STYLES.vibrant.colors;
const curColorStyleId = () => (db && db.settings && COLOR_STYLES[db.settings.colorStyle]) ? db.settings.colorStyle : 'vibrant';
const curColorStyle = () => COLOR_STYLES[curColorStyleId()];
const currentPalette = () => curColorStyle().colors;

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const v = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return Math.round(255 * v).toString(16).padStart(2, '0');
  };
  return '#' + f(0) + f(8) + f(4);
}

/* 所有区块 / 分类的主色（不同区块之间用于避开相近色） */
function usedGroupColors() {
  const set = new Set();
  db.pages.forEach(p => p.groups.forEach(g => {
    if (!g.libId && g.color) set.add(g.color);
  }));
  db.library.forEach(c => { if (c.color) set.add(c.color); });
  return set;
}

/* 所有已被占用的颜色（链接区域取分类的颜色） */
function usedColors() {
  const set = usedGroupColors();
  db.pages.forEach(p => p.groups.forEach(g => {
    g.caps.forEach(x => { if (!x.ref && x.color) set.add(x.color); });
  }));
  db.library.forEach(c => {
    c.caps.forEach(x => { if (x.color) set.add(x.color); });
  });
  return set;
}

function allSwatches() {
  const st = curColorStyle();
  const base = st.colors.slice();
  const seen = new Set(base);
  st.extra().forEach(c => { if (!seen.has(c)) { seen.add(c); base.push(c); } });
  return base;
}

/* 取一个还没被占用的颜色，并且尽量和已用颜色拉开色相距离 */
function hexHue(hex) {
  const n = parseInt(String(hex).slice(1), 16);
  if (isNaN(n)) return -1;
  const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return -1;
  let h;
  if (mx === r) h = ((g - b) / d) % 6;
  else if (mx === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h *= 60;
  return (h + 360) % 360;
}

function hexToHsl(hex) {
  const n = parseInt(String(hex).slice(1), 16);
  if (isNaN(n)) return { h: 220, s: 60, l: 50 };
  const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  const l = (mx + mn) / 2;
  if (!d) return { h: 0, s: 0, l: Math.round(l * 100) };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (mx === r) h = ((g - b) / d) % 6;
  else if (mx === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h = Math.round(((h * 60) + 360) % 360);
  return { h: h, s: Math.round(s * 100), l: Math.round(l * 100) };
}

/* 同区块内部派生相近色（同色系深浅/微调色相，既统一又可区分） */
const CAP_TONAL_STEPS = [
  [0, 0, 0],
  [9, -4, 9],
  [-9, 4, -8],
  [15, -8, 13],
  [-15, 6, -12],
  [5, -10, 5],
  [-5, 8, -5],
  [13, -3, -10],
  [-13, -6, 11],
  [18, 4, 4]
];

function deriveCapColor(baseColor, index, styleId) {
  if (!index) return baseColor;
  const st = styleId || curColorStyleId();
  const hsl = hexToHsl(baseColor);
  const lap = Math.floor(index / CAP_TONAL_STEPS.length);
  const step = CAP_TONAL_STEPS[index % CAP_TONAL_STEPS.length];
  if (st === 'business') {
    const lTargets = [hsl.l, 32, 46, 60, 24, 39, 53, 67, 28, 43, 57, 71];
    const l = Math.max(22, Math.min(72, lTargets[index % lTargets.length] + (lap ? (lap % 2 ? 3 : -3) : 0)));
    const s = Math.min(12, hsl.s);
    return hslToHex(hsl.h, s, l);
  }
  const dh = step[0] + (lap ? (lap % 2 ? 4 : -4) : 0);
  const ds = step[1];
  const dl = step[2] + (lap ? (lap % 2 ? -3 : 3) : 0);
  const h = (hsl.h + dh + 360) % 360;
  const s = Math.max(26, Math.min(92, hsl.s + ds));
  const l = Math.max(28, Math.min(68, hsl.l + dl));
  return hslToHex(h, s, l);
}

function pickCapColor(baseColor, siblingColors) {
  const taken = new Set(siblingColors || []);
  for (let k = 0; k < 24; k++) {
    const col = deriveCapColor(baseColor, k);
    if (!taken.has(col)) return col;
  }
  return deriveCapColor(baseColor, (siblingColors || []).length + 1);
}

function farColorFrom(usedSet, swatches, isMono) {
  const curated = currentPalette();
  const curatedFree = curated.filter(x => !usedSet.has(x));
  const pool = curatedFree.length ? curatedFree : swatches.filter(x => !usedSet.has(x));
  if (!pool.length) return swatches[0] || '#94a3b8';
  if (isMono) return pool[0];
  const hues = [];
  usedSet.forEach(c => { const h = hexHue(c); if (h >= 0) hues.push(h); });
  if (!hues.length) return pool[0];
  let best = pool[0], bestD = -1;
  pool.forEach(c => {
    const h = hexHue(c);
    let d = 999;
    hues.forEach(uh => { const diff = Math.abs(h - uh); d = Math.min(d, Math.min(diff, 360 - diff)); });
    if (d > bestD) { bestD = d; best = c; }
  });
  return best;
}

/* 为区块 / 分类选一个与其他区块尽量拉开色相差距的主色 */
function pickGroupColor(except) {
  const used = usedGroupColors();
  if (except) used.delete(except);
  return farColorFrom(used, allSwatches(), curColorStyleId() === 'business');
}

function pickFreeColor(except) {
  return pickGroupColor(except);
}

function fmtTime(t) {
  const d = new Date(t), n = new Date();
  if (d.toDateString() === n.toDateString()) {
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  const y = new Date(n); y.setDate(n.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return '昨天';
  if (d.getFullYear() === n.getFullYear()) return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate();
}
function estTokens(text) {
  if (!text) return 0;
  const cjk = (text.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g) || []).length;
  const rest = text.replace(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g, ' ');
  const words = (rest.match(/[A-Za-z0-9]+(?:[._'-][A-Za-z0-9]+)*/g) || []).length;
  const other = rest.replace(/[A-Za-z0-9]+(?:[._'-][A-Za-z0-9]+)*/g, ' ').replace(/\s/g, '').length;
  return Math.round(cjk * 1.35 + words * 1.3 + other * 0.45);
}
function findVars(text) {
  const set = new Set();
  const re = /\{\{\s*([^{}\n]{1,40}?)\s*\}\}/g;
  let m;
  while ((m = re.exec(text))) set.add(m[1].trim());
  return Array.from(set).slice(0, 14);
}

/* ============================================================
   1. 数据层
   ============================================================ */
const LS_KEY = 'prompt-composer.v1';
const TARGET_KEY = 'prompt-composer.target';
const FLOAT_BOUNDS_KEY = 'prompt-composer.floatBounds';
const OLD_KEY = 'prompt-vault.v1';
const BACKUP_KEY = 'prompt-composer.v1.before-restore';
const ZOOM_STEPS = [75, 100, 125, 150, 175, 200];
const IS_EXT = typeof chrome !== 'undefined' && !!(chrome.runtime && chrome.runtime.id && chrome.storage && chrome.storage.local);
const _urlParams = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams('');
const IS_COMPACT = _urlParams.get('mode') === 'compact';
const IS_POPUP = _urlParams.get('popup') === '1';
const IS_EMBED = _urlParams.get('embed') === '1';
const EMBED_COMPACT_BP = 820;

function isNarrowLayout() {
  return document.body.classList.contains('is-compact') || window.innerWidth <= 820;
}

function syncMenuBtnUI() {
  const btn = $('#btnMenu');
  if (!btn) return;
  const narrow = isNarrowLayout();
  const collapsed = !narrow && document.body.classList.contains('sidebar-collapsed');
  const tip = narrow ? '展开列表' : (collapsed ? '展开左侧栏' : '收起左侧栏');
  const label = $('#btnMenuLabel');
  if (label) label.textContent = collapsed ? '展开侧栏' : '收起侧栏';
  btn.classList.toggle('is-open', !narrow && !collapsed);
  btn.setAttribute('data-tip', tip);
  btn.removeAttribute('title');
  btn.setAttribute('aria-label', tip);
  btn.setAttribute('aria-expanded', String(narrow ? $('#sidebar').classList.contains('open') : !collapsed));
}

function syncResponsiveCompact() {
  if (!IS_EMBED) return;
  document.body.classList.toggle('is-compact', window.innerWidth < EMBED_COMPACT_BP);
  syncMenuBtnUI();
}

function snapZoom(v) {
  const n = Number(v);
  if (!isFinite(n)) return 100;
  let best = 100, bestD = Infinity;
  ZOOM_STEPS.forEach(s => {
    const d = Math.abs(s - n);
    if (d < bestD) { bestD = d; best = s; }
  });
  return best;
}

let db = { pages: [], presets: [], library: [], settings: { theme: 'light', zoom: 100, composeLayout: 'stack', sidebarCollapsed: false, lastExportAt: 0, colorStyle: 'vibrant', send: { mode: 'replace', focusTab: !IS_COMPACT && !IS_EMBED, autoSubmit: false } } };
let ui = { pageId: null, presetId: null, catId: null, query: '', tagFilter: '', tab: 'home', presetEdit: false, tagAdding: false, varValues: {} };
let extState = { target: null, openTabs: [], pipWin: null, pipTab: 'compose' };
let isApplyingRemote = false;
let undoStack = [];
let saveTimer = null;

const JOIN_MAP = {
  nl: { label: '换行', sep: '\n' },
  nn: { label: '空行', sep: '\n\n' },
  commaEn: { label: '逗号 ,', sep: ', ' },
  commaZh: { label: '顿号 、', sep: '、' },
  space: { label: '空格', sep: ' ' }
};
const joinSep = mode => (JOIN_MAP[mode] || JOIN_MAP.nl).sep;

function renderVarFields(vars) {
  if (!vars.length) return '';
  return '<span style="opacity:.8">变量填值</span>' + vars.map(v => {
    const val = ui.varValues[v] || '';
    return '<span class="varfield">' +
      '<button type="button" data-var="' + esc(v) + '" title="点击复制 {{' + esc(v) + '}}">' + esc(v) + '</button>' +
      '<input data-var-input="' + esc(v) + '" value="' + esc(val) + '" placeholder="填值…">' +
    '</span>';
  }).join('');
}

function applyVars(text) {
  const vars = findVars(text);
  let out = text;
  let replaced = 0;
  vars.forEach(v => {
    const val = ui.varValues[v];
    if (val != null && val !== '') {
      const re = new RegExp('\\{\\{\\s*' + escapeRe(v) + '\\s*\\}\\}', 'g');
      out = out.replace(re, () => { replaced++; return val; });
    }
  });
  return { text: out, replaced: replaced };
}

const mkCap = (text, on) => ({ id: uid(), text: text || '', on: on !== false });
function mkGroup(name, caps, color, i) {
  return { id: uid(), name: name, color: color || pickFreeColor(), caps: caps || [] };
}

function seedDB() {
  const t = nowMs();
  const libRole = {
    id: uid(), name: '常用角色', color: PALETTE[5],
    caps: [
      { id: uid(), text: '你是资深文案，擅长小红书风格。' },
      { id: uid(), text: '你是一名严谨的产品经理，说话直接不绕弯。' },
      { id: uid(), text: '你是数据分析师，只讲结论和依据，不写废话。' }
    ]
  };
  const libTone = {
    id: uid(), name: '语气与红线', color: PALETTE[6],
    caps: [
      { id: uid(), text: '语气轻松，不夸张、不用感叹号。' },
      { id: uid(), text: '不使用「最」「第一」「绝对」等绝对化用语。' }
    ]
  };
  const lines = [
    '你是资深文案，擅长小红书风格，目标人群是 25-35 岁的都市白领。',
    '请为新产品写一段卖点介绍，输出 3 个版本供选择，每个不超过 80 字。',
    '简洁有力，突出性价比，语气轻松、不夸张、不用感叹号。',
    '结尾带 3 个话题标签。'
  ];
  const samplePage = {
    id: uid(),
    title: '示例：产品卖点文案',
    createdAt: t,
    updatedAt: t,
    splitMode: 'line',
    draft: '',
    groups: lines.map((text, i) => mkGroup(autoGroupName(text, i), [mkCap(text, true)], PALETTE[i % PALETTE.length]))
  };
  const samplePreset = {
    id: uid(),
    title: '示例：产品卖点文案',
    note: '保存自「拼装」的独立成品，可自由改标题、加标签或直接改字',
    tags: ['示例', '小红书'],
    lines: lines.map((text, i) => ({ text: text, color: PALETTE[i % PALETTE.length] })),
    text: lines.join('\n'),
    customText: false,
    sourceTitle: '示例：产品卖点文案',
    createdAt: t,
    updatedAt: t
  };
  return {
    pages: [samplePage],
    presets: [samplePreset],
    library: [libRole, libTone],
    settings: { theme: 'light', zoom: 100, composeLayout: 'stack', lastExportAt: 0, presetsMigrated: true, colorStyle: 'vibrant', colorHarmonized: true }
  };
}

/* 从上一版（版本快照）迁移：取最新版内容按换行拆成胶囊 */
function migrateOld() {
  let raw = null;
  try { raw = localStorage.getItem(OLD_KEY); } catch (e) { return null; }
  if (!raw) return null;
  let old;
  try { old = JSON.parse(raw); } catch (e) { return null; }
  if (!old || !Array.isArray(old.prompts) || !old.prompts.length) return null;

  const pages = old.prompts.map(p => {
    const vs = Array.isArray(p.versions) ? p.versions : [];
    const latest = vs.length ? vs[vs.length - 1] : { content: '', at: nowMs() };
    return {
      id: uid(),
      title: p.title || '未命名页面',
      createdAt: p.createdAt || nowMs(),
      updatedAt: p.updatedAt || nowMs(),
      splitMode: 'line',
      draft: String(latest.content || ''),
      groups: []
    };
  }).filter(p => p.draft.trim());

  if (!pages.length) return null;
  return { pages: pages, settings: { theme: (old.settings && old.settings.theme) || 'light' } };
}

function harmonizeGroupCaps(baseColor, caps, isNormalGroup, force) {
  if (!Array.isArray(caps) || !caps.length) return;
  if (isNormalGroup) {
    if (caps.length === 1) {
      if (force) delete caps[0].color;
      return;
    }
    const seen = new Set([baseColor]);
    caps.forEach((c, idx) => {
      if (idx === 0) {
        if (force) delete c.color;
        return;
      }
      if (force || !c.color || seen.has(c.color)) {
        c.color = pickCapColor(baseColor, seen);
      }
      seen.add(c.color);
    });
    return;
  }
  const seen = new Set();
  caps.forEach((c, idx) => {
    if (force || !c.color || seen.has(c.color)) {
      c.color = pickCapColor(baseColor, seen);
    }
    seen.add(c.color);
  });
}

/* 颜色协调：不同区块之间拉开色相差距，同一区块内使用同色系相近色 */
function dedupeColors(forceHarmonize) {
  const usedGroups = new Set();
  const gen = allSwatches();
  const isMono = curColorStyleId() === 'business';
  const farGroup = () => farColorFrom(usedGroups, gen, isMono);
  const tooCloseToUsed = hex => {
    if (isMono) return false;
    const h = hexHue(hex);
    if (h < 0) return false;
    for (const u of usedGroups) {
      const uh = hexHue(u);
      if (uh < 0) continue;
      const diff = Math.abs(h - uh);
      if (Math.min(diff, 360 - diff) < 22) return true;
    }
    return false;
  };
  const takeGroup = obj => {
    if (obj.color && !usedGroups.has(obj.color) && !(forceHarmonize && tooCloseToUsed(obj.color))) {
      usedGroups.add(obj.color);
      return;
    }
    const c = farGroup();
    obj.color = c;
    usedGroups.add(c);
  };

  db.library.forEach(cat => {
    if (!cat.color) cat.color = '';
    takeGroup(cat);
    harmonizeGroupCaps(cat.color, cat.caps, false, forceHarmonize);
  });
  db.pages.forEach(p => p.groups.forEach(g => {
    if (g.libId) return;
    if (!g.color) g.color = '';
    takeGroup(g);
    harmonizeGroupCaps(g.color, g.caps, true, forceHarmonize);
  }));
}

function snapshotPageToPreset(p) {
  if (!p) return null;
  let lines = [];
  if (Array.isArray(p.groups) && p.groups.length) {
    lines = buildOutputLines(p).map(l => ({ text: l.text, color: l.color }));
    if (!lines.length) {
      p.groups.forEach(g => capsOf(g).forEach(c => {
        if (c.text && c.text.trim()) lines.push({ text: c.text, color: c.color || groupColor(g) });
      }));
    }
  } else if (p.draft && p.draft.trim()) {
    const pal = currentPalette();
    lines = splitOutput(p.draft, p.splitMode || 'line').map((txt, i) => ({
      text: txt,
      color: pal[i % pal.length]
    }));
  }
  const sep = joinSep(p.joinMode);
  return {
    id: uid(),
    title: (p.title || '').trim() || '未命名模板',
    note: '',
    tags: [],
    lines: lines,
    text: lines.map(l => l.text).join(sep),
    joinMode: p.joinMode || 'nl',
    customText: false,
    sourceTitle: (p.title || '').trim() || '未命名拼装',
    createdAt: p.createdAt || nowMs(),
    updatedAt: p.updatedAt || nowMs()
  };
}

function normalize() {
  if (!db || !Array.isArray(db.pages)) db = { pages: [], presets: [], library: [], settings: { theme: 'light', zoom: 100, composeLayout: 'stack', lastExportAt: 0 } };
  if (!db.settings) db.settings = { theme: 'light', zoom: 100, composeLayout: 'stack', lastExportAt: 0 };
  db.settings.zoom = snapZoom(db.settings.zoom);
  db.settings.composeLayout = db.settings.composeLayout === 'split' ? 'split' : 'stack';
  db.settings.sidebarCollapsed = db.settings.sidebarCollapsed === true;
  db.settings.lastExportAt = Number(db.settings.lastExportAt) || 0;
  db.settings.colorStyle = COLOR_STYLES[db.settings.colorStyle] ? db.settings.colorStyle : 'vibrant';
  const snd = (db.settings.send && typeof db.settings.send === 'object') ? db.settings.send : {};
  db.settings.send = {
    mode: snd.mode === 'append' ? 'append' : 'replace',
    focusTab: typeof snd.focusTab === 'boolean' ? snd.focusTab : (!IS_COMPACT && !IS_EMBED),
    autoSubmit: snd.autoSubmit === true
  };
  if (!Array.isArray(db.library)) db.library = [];
  if (!Array.isArray(db.presets)) db.presets = [];
  const normPal = currentPalette();
  db.library.forEach((c, i) => {
    c.id = c.id || uid();
    c.name = c.name || '未命名分类';
    c.color = c.color || normPal[i % normPal.length];
    if (!Array.isArray(c.caps)) c.caps = [];
    c.caps.forEach(x => {
      x.id = x.id || uid();
      x.text = x.text == null ? '' : String(x.text);
    });
  });
  db.pages.forEach(p => {
    p.id = p.id || uid();
    p.title = p.title || '';
    p.createdAt = p.createdAt || nowMs();
    p.updatedAt = p.updatedAt || p.createdAt;
    p.splitMode = p.splitMode === 'sentence' ? 'sentence' : 'line';
    p.joinMode = JOIN_MAP[p.joinMode] ? p.joinMode : 'nl';
    p.draft = typeof p.draft === 'string' ? p.draft : '';
    if (!Array.isArray(p.groups)) p.groups = [];
    p.groups.forEach((g, i) => {
      g.id = g.id || uid();
      if (g.libId) {
        const lcat = getCat(g.libId);
        const validId = id => !lcat || lcat.caps.some(c => c.id === id);
        g.off = Array.isArray(g.off) ? g.off.filter(validId) : [];
        g.fold = Array.isArray(g.fold) ? g.fold.filter(validId) : [];
        g.exclusive = g.exclusive === true;
        if (g.exclusive && lcat) {
          const lit = lcat.caps.filter(c => g.off.indexOf(c.id) < 0);
          if (lit.length > 1) {
            lit.slice(1).forEach(c => { if (g.off.indexOf(c.id) < 0) g.off.push(c.id); });
          }
        }
        g.caps = [];
        return;
      }
      g.name = g.name || '区域 ' + (i + 1);
      g.color = g.color || PALETTE[i % PALETTE.length];
      if (!Array.isArray(g.caps)) g.caps = [];
      g.caps.forEach(c => {
        c.id = c.id || uid();
        c.text = c.text == null ? '' : String(c.text);
        c.on = c.on !== false;
        c.folded = c.folded === true;
      });
    });
  });
  db.presets.forEach(pr => {
    pr.id = pr.id || uid();
    pr.title = typeof pr.title === 'string' ? pr.title : '';
    pr.note = typeof pr.note === 'string' ? pr.note : '';
    if (pr.note === '源自编排的单次镜像，可独立修改标题、标签与正文') {
      pr.note = '保存自「拼装」的独立成品，可自由改标题、加标签或直接改字';
    }
    pr.tags = Array.isArray(pr.tags)
      ? Array.from(new Set(pr.tags.map(t => String(t).trim()).filter(Boolean)))
      : [];
    pr.lines = Array.isArray(pr.lines)
      ? pr.lines.map(l => ({ text: String(l && l.text != null ? l.text : ''), color: (l && l.color) || PALETTE[0] })).filter(l => l.text.trim())
      : [];
    pr.text = typeof pr.text === 'string' ? pr.text : pr.lines.map(l => l.text).join('\n');
    pr.joinMode = JOIN_MAP[pr.joinMode] ? pr.joinMode : 'nl';
    pr.customText = pr.customText === true;
    pr.sourceTitle = typeof pr.sourceTitle === 'string' ? pr.sourceTitle : '';
    pr.createdAt = pr.createdAt || nowMs();
    pr.updatedAt = pr.updatedAt || pr.createdAt;
  });
  if (!db.settings.presetsMigrated && db.presets.length === 0 && db.pages.length > 0) {
    db.pages.forEach(p => {
      const pr = snapshotPageToPreset(p);
      if (pr) db.presets.push(pr);
    });
    db.settings.presetsMigrated = true;
    if (db.presets.length) ui._justMigratedPresets = db.presets.length;
  } else if (db.presets.length > 0) {
    db.settings.presetsMigrated = true;
  }
  const needHarmonize = !db.settings.colorHarmonized;
  dedupeColors(needHarmonize);
  db.settings.colorHarmonized = true;
}

function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) { db = JSON.parse(raw); normalize(); return; }
  } catch (e) { console.warn('读取本地数据失败', e); }

  const migrated = migrateOld();
  if (migrated) {
    db = migrated;
    normalize();
    persistNow();
    setTimeout(() => toast('已把上一版的内容按换行拆成片段'), 700);
    return;
  }
  db = seedDB();
  normalize();
  persistNow();
}

async function loadAsync() {
  if (!IS_EXT) { load(); return; }
  try {
    const res = await chrome.storage.local.get(LS_KEY);
    if (res && res[LS_KEY] && typeof res[LS_KEY] === 'object') {
      db = res[LS_KEY];
      normalize();
      return;
    }
  } catch (e) { console.warn('读取扩展存储失败', e); }

  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      db = JSON.parse(raw);
      normalize();
      persistNow();
      setTimeout(() => toast('已将本地数据迁移到浏览器扩展存储'), 500);
      return;
    }
  } catch (e) { /* 忽略 */ }

  const migrated = migrateOld();
  if (migrated) {
    db = migrated;
    normalize();
    persistNow();
    setTimeout(() => toast('已把上一版的内容按换行拆成片段'), 700);
    return;
  }
  db = seedDB();
  normalize();
  persistNow();
}

function persistNow() {
  if (isApplyingRemote) return;
  if (IS_EXT) {
    try { chrome.storage.local.set({ [LS_KEY]: db }); } catch (e) { /* 空间不足静默 */ }
  } else {
    try { localStorage.setItem(LS_KEY, JSON.stringify(db)); } catch (e) { /* 空间不足静默 */ }
  }
  if (extState.pipWin && !extState.pipWin.closed) renderPiP();
}
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persistNow, 220);
}
function pushUndo(label, scope) {
  const sc = scope === 'presets' ? 'presets' : 'pages';
  undoStack.push({ label: label, scope: sc, data: JSON.stringify(sc === 'presets' ? db.presets : db.pages) });
  if (undoStack.length > 25) undoStack.shift();
}
function undoLast() {
  const snap = undoStack.pop();
  if (!snap) { toast('没有可撤销的操作'); return; }
  if (snap.scope === 'presets') {
    db.presets = JSON.parse(snap.data);
    normalize();
    if (!getPreset(ui.presetId)) ui.presetId = db.presets.length ? db.presets[0].id : null;
  } else {
    db.pages = JSON.parse(snap.data);
    normalize();
    if (!getPage(ui.pageId)) ui.pageId = db.pages.length ? db.pages[0].id : null;
  }
  persistNow(); renderSidebar(); renderMain();
  toast('已撤销：' + snap.label);
}

/* ============================================================
   2. 状态辅助
   ============================================================ */
const getPage = id => db.pages.find(p => p.id === id) || null;
const curPage = () => getPage(ui.pageId);
const getPreset = id => db.presets.find(pr => pr.id === id) || null;
const curPreset = () => getPreset(ui.presetId);
const getCat = id => db.library.find(c => c.id === id) || null;

/* 一个区域里的胶囊：普通区域用自己的，链接区域从胶囊库实时取 */
function capsOf(g) {
  if (g.libId) {
    const cat = getCat(g.libId);
    if (!cat) return [];
    const off = g.off || [];
    const fold = g.fold || [];
    return cat.caps.map(c => ({
      id: c.id, text: c.text,
      on: off.indexOf(c.id) < 0,
      folded: fold.indexOf(c.id) >= 0,
      linked: true,
      color: c.color || cat.color
    }));
  }
  const gc = g.color || PALETTE[0];
  return g.caps.map(c => {
    if (c.ref) {
      const cat = getCat(c.ref.catId);
      const lc = cat && cat.caps.find(x => x.id === c.ref.capId);
      if (lc) {
        return { id: c.id, text: lc.text, on: c.on !== false, folded: !!c.folded, linked: true, color: lc.color || cat.color, ref: c.ref };
      }
    }
    return { id: c.id, text: c.text, on: c.on !== false, folded: !!c.folded, color: c.color || gc };
  });
}
const isLinked = g => !!g.libId;
function groupName(g) {
  if (g.libId) { const c = getCat(g.libId); return c ? c.name : '（分类已删除）'; }
  return g.name || '区域';
}
function groupColor(g) {
  if (g.libId) { const c = getCat(g.libId); if (c) return c.color; }
  return g.color || PALETTE[0];
}

/* 写入统一走这三个函数，链接区域改的是胶囊库本身 */
function toggleCapOn(g, cid) {
  if (g.libId) {
    const caps = capsOf(g);
    if (g.exclusive) {
      const target = caps.find(c => c.id === cid);
      if (!target) return;
      const litIds = caps.filter(c => c.on).map(c => c.id);
      if (!target.on || litIds.length > 1) {
        g.off = caps.filter(c => c.id !== cid).map(c => c.id);
      } else {
        g.off = caps.map(c => c.id);
      }
      return;
    }
    g.off = g.off || [];
    const i = g.off.indexOf(cid);
    if (i >= 0) g.off.splice(i, 1); else g.off.push(cid);
  } else {
    const c = g.caps.find(x => x.id === cid);
    if (c) c.on = !c.on;
  }
}
function setCapText(g, cid, text) {
  if (g.libId) {
    const cat = getCat(g.libId);
    const c = cat && cat.caps.find(x => x.id === cid);
    if (c) c.text = text;
    return;
  }
  const c = g.caps.find(x => x.id === cid);
  if (!c) return;
  if (c.ref) {
    const cat = getCat(c.ref.catId);
    const lc = cat && cat.caps.find(x => x.id === c.ref.capId);
    if (lc) { lc.text = text; return; }
  }
  c.text = text;
}
function removeCap(g, cid) {
  if (g.libId) {
    const cat = getCat(g.libId);
    if (cat) cat.caps = cat.caps.filter(x => x.id !== cid);
  } else {
    g.caps = g.caps.filter(x => x.id !== cid);
  }
}
function addCap(g, text) {
  const id = uid();
  if (g.libId) {
    const cat = getCat(g.libId);
    if (cat) {
      const col = pickCapColor(cat.color, cat.caps.map(c => c.color));
      cat.caps.push({ id: id, text: text, color: col });
      if (g.exclusive) {
        g.off = cat.caps.filter(c => c.id !== id).map(c => c.id);
      }
    }
  } else {
    const col = g.caps.length ? pickCapColor(groupColor(g), [groupColor(g)].concat(g.caps.map(c => c.color))) : undefined;
    g.caps.push({ id: id, text: text, on: true, color: col });
  }
  return id;
}
function setAllCaps(g, on) {
  if (g.libId) {
    const caps = capsOf(g);
    if (on && g.exclusive) {
      const keep = caps.find(c => c.on) || caps[0];
      g.off = keep ? caps.filter(c => c.id !== keep.id).map(c => c.id) : [];
    } else {
      g.off = on ? [] : caps.map(c => c.id);
    }
  } else {
    g.caps.forEach(c => c.on = on);
  }
}
function toggleFold(g, cid) {
  if (g.libId) {
    g.fold = g.fold || [];
    const i = g.fold.indexOf(cid);
    if (i >= 0) g.fold.splice(i, 1); else g.fold.push(cid);
  } else {
    const c = g.caps.find(x => x.id === cid);
    if (c) c.folded = !c.folded;
  }
}

function buildOutput(p) {
  const lines = [];
  p.groups.forEach(g => capsOf(g).forEach(c => { if (c.on && c.text.trim()) lines.push(c.text); }));
  return lines.join(joinSep(p.joinMode));
}
function countCaps(p) {
  let all = 0, on = 0;
  p.groups.forEach(g => capsOf(g).forEach(c => { all++; if (c.on) on++; }));
  return { all, on };
}
const findGroup = (p, gid) => p.groups.find(g => g.id === gid) || null;
function findCap(p, cid) {
  for (const g of p.groups) {
    const c = capsOf(g).find(x => x.id === cid);
    if (c) return { group: g, cap: c };
  }
  return null;
}

/* ============================================================
   3. Toast / Modal / Menu
   ============================================================ */
function toast(msg, action) {
  const el = document.createElement('div');
  el.className = 'toast';
  const span = document.createElement('span');
  span.textContent = msg;
  el.appendChild(span);
  if (action) {
    const b = document.createElement('button');
    b.textContent = action.label;
    b.onclick = () => { try { action.fn(); } finally { el.remove(); } };
    el.appendChild(b);
  }
  $('#toasts').appendChild(el);
  const ttl = action ? 6000 : 2300;
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, ttl);
}

function openModal(opts) {
  const wrap = document.createElement('div');
  wrap.className = 'backdrop';
  wrap.innerHTML =
    '<div class="modal ' + (opts.cls || '') + '">' +
      '<div class="modal-head"><h3>' + esc(opts.title) + '</h3><div class="spacer"></div>' +
        '<button class="icon-btn mclose" title="关闭">✕</button></div>' +
      '<div class="modal-body">' + opts.body + '</div>' +
      (opts.footer ? '<div class="modal-foot">' + opts.footer + '</div>' : '') +
    '</div>';
  $('#modalRoot').appendChild(wrap);
  const close = () => {
    wrap.classList.add('closing');
    setTimeout(() => wrap.remove(), 160);
  };
  wrap.querySelector('.mclose').onclick = close;
  wrap.addEventListener('mousedown', e => { if (e.target === wrap) close(); });
  if (opts.onMount) opts.onMount(wrap, close);
  return { el: wrap, close: close };
}

let activeMenu = null;
function closeMenu() {
  if (activeMenu) { activeMenu.remove(); activeMenu = null; }
  document.removeEventListener('mousedown', onDocDown);
}
function showMenu(anchor, items) {
  closeMenu();
  const m = document.createElement('div');
  const hasRich = items.some(it => it && (it.icon || it.desc || it.group));
  m.className = 'menu' + (hasRich ? ' is-rich' : '');
  items.forEach(it => {
    if (it.sep) { m.appendChild(document.createElement('hr')); return; }
    if (it.group) {
      const g = document.createElement('div');
      g.className = 'menu-group-label';
      g.textContent = it.group;
      m.appendChild(g);
      return;
    }
    const b = document.createElement('button');
    b.type = 'button';
    if (it.danger) b.className = 'danger';
    if (it.icon || it.desc) {
      b.classList.add('is-rich-item');
      let html = '';
      if (it.icon) html += '<span class="menu-ico" aria-hidden="true">' + it.icon + '</span>';
      html += '<span class="menu-text"><span class="menu-title-row"><span class="menu-title">' + esc(it.label) + '</span>';
      if (it.badge) html += '<span class="menu-badge">' + esc(it.badge) + '</span>';
      html += '</span>';
      if (it.desc) html += '<span class="menu-desc">' + esc(it.desc) + '</span>';
      html += '</span>';
      if (it.kbd) html += '<span class="menu-kbd">' + esc(it.kbd) + '</span>';
      b.innerHTML = html;
    } else {
      b.textContent = it.label;
    }
    b.onclick = () => { closeMenu(); it.fn(); };
    m.appendChild(b);
  });
  m.style.visibility = 'hidden';
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  const mw = m.offsetWidth, mh = m.offsetHeight;
  let left = r.right - mw, top = r.bottom + 6;
  if (left + mw > window.innerWidth - 8) left = window.innerWidth - mw - 8;
  if (left < 8) left = 8;
  if (top + mh > window.innerHeight - 8) top = r.top - mh - 6;
  if (top < 8) top = 8;
  m.style.left = left + 'px';
  m.style.top = top + 'px';
  m.style.visibility = '';
  activeMenu = m;
  setTimeout(() => document.addEventListener('mousedown', onDocDown), 0);
}
function onDocDown(e) {
  if (activeMenu && !activeMenu.contains(e.target)) {
    closeMenu();
    document.removeEventListener('mousedown', onDocDown);
  }
}

/* 取色板：区块改主色时避开其他区块；单胶囊改色时优先推荐同区块协调色 */
function openColorPicker(anchor, current, onPick, opts) {
  closeMenu();
  const o = opts || {};
  const used = o.groupLevel ? usedGroupColors() : usedColors();
  used.delete(current);
  const familyHTML = o.familyBase
    ? '<div style="font-size:10px;color:var(--muted);margin-bottom:5px">同区块相近色（推荐）</div>' +
      '<div class="cgrid" style="margin-bottom:8px">' +
      Array.from({ length: 8 }, (_, k) => deriveCapColor(o.familyBase, k)).map(c =>
        '<button class="csw' + (c === current ? ' on' : '') + '" data-c="' + c + '" title="' + c + '" style="background:' + c + '"></button>'
      ).join('') + '</div><div style="font-size:10px;color:var(--muted);margin-bottom:5px">更多颜色</div>'
    : '';
  const m = document.createElement('div');
  m.className = 'menu colorpick';
  m.innerHTML =
    familyHTML +
    '<div class="cgrid">' + allSwatches().map(c => {
      const taken = used.has(c);
      return '<button class="csw' + (c === current ? ' on' : '') + (taken ? ' taken' : '') + '"' +
        ' data-c="' + c + '"' + (taken ? ' disabled' : '') +
        ' title="' + (taken ? '这个颜色已被其他区块占用' : c) + '" style="background:' + c + '"></button>';
    }).join('') + '</div>' +
    '<div class="chint">' + (o.groupLevel ? '不同分组错开色相，选好后组内片段自动匹配同色系' : '同分组建议选用相近色，视觉更统一') + '</div>';
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  m.style.visibility = 'hidden';
  m.style.left = '0px';
  m.style.top = '0px';
  const mw = m.offsetWidth, mh = m.offsetHeight;
  let left = r.left, top = r.bottom + 6;
  if (left + mw > window.innerWidth - 8) left = window.innerWidth - mw - 8;
  if (top + mh > window.innerHeight - 8) top = r.top - mh - 6;
  m.style.left = Math.max(8, left) + 'px';
  m.style.top = Math.max(8, top) + 'px';
  m.style.visibility = '';
  m.querySelectorAll('.csw').forEach(b => {
    b.onclick = () => { closeMenu(); onPick(b.dataset.c); };
  });
  activeMenu = m;
  setTimeout(() => document.addEventListener('mousedown', onDocDown), 0);
}

function confirmDialog(title, msg, okText, danger) {
  return new Promise(resolve => {
    let settled = false;
    const finish = (val, close) => { if (settled) return; settled = true; close(); resolve(val); };
    openModal({
      title: title,
      body: '<div style="font-size:13px;line-height:1.75;color:var(--text-2)">' + msg + '</div>',
      footer: '<div class="spacer"></div><button class="btn" data-x>取消</button>' +
              '<button class="btn ' + (danger ? 'danger' : 'primary') + '" data-ok>' + esc(okText || '确定') + '</button>',
      onMount: (el, close) => {
        el.querySelector('[data-x]').onclick = () => finish(false, close);
        el.querySelector('[data-ok]').onclick = () => finish(true, close);
        el.querySelector('.mclose').onclick = () => finish(false, close);
        el.addEventListener('mousedown', e => { if (e.target === el) finish(false, close); });
      }
    });
  });
}

/* ============================================================
   4. 侧栏
   ============================================================ */
function updateBackupHint() {
  const btn = $('#btnBackupWarn');
  if (!btn) return;
  const total = db.pages.length + db.presets.length;
  const last = db.settings.lastExportAt || 0;
  const stale = last > 0 ? (nowMs() - last > 7 * 86400 * 1000) : (total >= 3);
  btn.classList.toggle('hidden', !stale);
}

function renderSidebar() {
  updateBackupHint();
  const tfBar = $('#tagFilterBar');
  const csPanel = $('#colorStylePanel');
  if (ui.tab === 'library') {
    if (tfBar) tfBar.classList.add('hidden');
    return renderLibSidebar();
  }
  if (csPanel) csPanel.classList.add('hidden');
  $('#sidebar').classList.toggle('lib-mode', false);
  const q = ui.query.trim().toLowerCase();
  const box = $('#promptList');

  if (ui.tab === 'home') {
    $('#btnNew2').textContent = '＋ 新建模板';
    $('#listHint').textContent = '独立成品 · 可直接改字';
    const allTags = [];
    const tagSet = new Set();
    db.presets.forEach(pr => (pr.tags || []).forEach(t => {
      if (!tagSet.has(t)) { tagSet.add(t); allTags.push(t); }
    }));
    if (ui.tagFilter && !tagSet.has(ui.tagFilter)) ui.tagFilter = '';
    if (tfBar) {
      if (allTags.length) {
        tfBar.classList.remove('hidden');
        tfBar.innerHTML =
          '<button type="button" class="tfchip' + (!ui.tagFilter ? ' on' : '') + '" data-ftag="">全部</button>' +
          allTags.map(t => '<button type="button" class="tfchip' + (ui.tagFilter === t ? ' on' : '') + '" data-ftag="' + esc(t) + '">' + esc(t) + '</button>').join('');
      } else {
        tfBar.classList.add('hidden');
        tfBar.innerHTML = '';
      }
    }
    const list = db.presets.filter(pr => {
      if (ui.tagFilter && !(pr.tags || []).includes(ui.tagFilter)) return false;
      if (!q) return true;
      if ((pr.title || '').toLowerCase().includes(q)) return true;
      if ((pr.note || '').toLowerCase().includes(q)) return true;
      if ((pr.tags || []).some(t => t.toLowerCase().includes(q))) return true;
      return presetDisplayText(pr).toLowerCase().includes(q);
    });
    $('#listCount').textContent = (q || ui.tagFilter) ? list.length + ' / ' + db.presets.length + ' 个模板' : db.presets.length + ' 个模板';
    if (!list.length) {
      box.innerHTML = '<div class="center-note" style="padding:24px 12px">' +
        (db.presets.length ? '没有匹配的模板' : '还没有模板<br>去「拼装」页组合好后点「存为模板」') + '</div>';
      return;
    }
    box.innerHTML = list.map(pr => {
      const active = pr.id === ui.presetId;
      const title = pr.title || '未命名模板';
      const firstTag = pr.tags && pr.tags.length ? pr.tags[0] : '';
      return '<div class="pitem' + (active ? ' active' : '') + '" data-id="' + pr.id + '"' +
        ' draggable="true" tabindex="0" title="' + esc(title) + '">' +
        '<span class="pdrag" title="拖动排序">⋮⋮</span>' +
        '<span class="pitem-title">' + esc(title) + '</span>' +
        (firstTag ? '<span class="pitem-tags">' + esc(firstTag) + (pr.tags.length > 1 ? '+' + (pr.tags.length - 1) : '') + '</span>' : '') +
        '<button class="pdel" title="删除模板">✕</button>' +
      '</div>';
    }).join('');
    return;
  }

  if (tfBar) tfBar.classList.add('hidden');
  $('#btnNew2').textContent = '＋ 新建拼装';
  $('#listHint').textContent = '点击片段开关';
  let list = db.pages.filter(p => {
    if (!q) return true;
    if (p.title.toLowerCase().includes(q)) return true;
    return p.groups.some(g => groupName(g).toLowerCase().includes(q) || capsOf(g).some(c => c.text.toLowerCase().includes(q)));
  });
  // 顺序由用户拖拽决定，不按更新时间重排
  $('#listCount').textContent = q ? list.length + ' / ' + db.pages.length + ' 个拼装' : db.pages.length + ' 个拼装';

  if (!list.length) {
    box.innerHTML = '<div class="center-note" style="padding:24px 12px">' +
      (db.pages.length ? '没有匹配的拼装' : '还没有拼装<br>点上方按钮新建一个') + '</div>';
    return;
  }
  box.innerHTML = list.map(p => {
    const active = p.id === ui.pageId;
    const title = p.title || '未命名拼装';
    return '<div class="pitem' + (active ? ' active' : '') + '" data-id="' + p.id + '"' +
      ' draggable="true" tabindex="0" title="' + esc(title) + '">' +
      '<span class="pdrag" title="拖动排序">⋮⋮</span>' +
      '<span class="pitem-title">' + esc(title) + '</span>' +
      '<button class="pdel" title="删除拼装">✕</button>' +
    '</div>';
  }).join('');
}

/* ============================================================
   5. 主区域
   ============================================================ */
function emptyHTML() {
  return '<div class="empty">' +
    '<div class="eicon">✎</div>' +
    '<h2>还没有拼装内容</h2>' +
    '<p>新建一个拼装页面，先把整段提示词粘进来，再点「拆成片段组」。挑好需要启用的片段后，点「存为模板」就能保存为独立成品。</p>' +
    '<div class="row">' +
      '<button class="btn primary" id="eNew">＋ 新建拼装</button>' +
      '<button class="btn" id="eImport">从文本导入</button>' +
    '</div></div>';
}

function capHTML(c, color) {
  const text = c.text.trim();
  const col = c.color || color || PALETTE[0];
  return '<div class="cap' + (c.on ? ' on' : '') + (c.folded ? ' folded' : '') + '"' +
    ' data-cid="' + c.id + '" draggable="true" tabindex="0" style="--gc:' + esc(col) + '"' +
    ' title="' + esc(c.text) + (c.ref || (c.linked && c.linked) ? '（来自素材库）' : '') + '">' +
    '<span class="dot"></span>' +
    '<span class="txt">' + (text ? esc(text) : '<i>空片段</i>') + '</span>' +
    '<span class="cap-acts">' +
      '<button type="button" data-cprev title="前移一位（Alt+←）">' + ICONS.prev + '</button>' +
      '<button type="button" data-cnext title="后移一位（Alt+→）">' + ICONS.next + '</button>' +
      '<button type="button" data-cfold title="' + (c.folded ? '展开内容' : '收起显示（内容仍生效）') + '">' + (c.folded ? ICONS.unfold : ICONS.fold) + '</button>' +
      '<button type="button" data-cedit title="编辑内容">' + ICONS.edit + '</button>' +
      '<button type="button" data-cdel title="删除片段">' + ICONS.del + '</button>' +
    '</span></div>';
}

function groupHTML(g) {
  const caps = capsOf(g);
  const onN = caps.filter(c => c.on).length;
  const allOn = caps.length > 0 && onN === caps.length;
  const linked = isLinked(g);
  const exclusive = linked && !!g.exclusive;
  const color = groupColor(g);
  const name = groupName(g);
  return '<section class="group' + (exclusive ? ' is-exclusive' : '') + '" data-gid="' + g.id + '" style="--gc:' + esc(color) + '">' +
    '<div class="ghead">' +
      '<span class="ghandle" draggable="true" title="拖动调整分组顺序">⋮⋮</span>' +
      '<span class="gdot" data-gdot style="background:' + esc(color) + '" title="' + (linked ? '颜色跟随素材库分类' : '更换分组颜色') + '"></span>' +
      (linked
        ? '<span class="gname-text" title="' + esc(name) + '">' + esc(name) + '</span>' +
          '<span class="glink">素材库</span>' +
          '<button class="gunique' + (exclusive ? ' on' : '') + '" data-gunique title="' +
            (exclusive ? '单选已开启：组内每次只启用一个片段（再次点击关闭）' : '开启单选：组内每次只启用一个片段') + '">' +
            (exclusive ? '◉ 单选' : '单选') + '</button>'
        : '<input class="gname" data-gname value="' + esc(name) + '" maxlength="24" spellcheck="false">') +
      '<span class="gcount">' + onN + '/' + caps.length + '</span>' +
      '<div class="spacer"></div>' +
      '<div class="gacts">' +
        '<button class="gbtn" data-gtoggle title="全选 / 取消全选">' + (allOn ? '◉' : '○') + '</button>' +
        '<button class="gbtn" data-gadd title="' + (linked ? '添加到素材库' : '添加片段') + '">＋</button>' +
        '<button class="gbtn" data-gmenu title="更多操作">⋯</button>' +
      '</div>' +
    '</div>' +
    '<div class="gbody" data-gbody>' +
      caps.map(c => capHTML(c, color)).join('') +
      '<button class="cap add" data-gadd2>＋ ' + (linked ? '加进素材库' : '添加片段') + '</button>' +
    '</div>' +
  '</section>';
}

/* ============================================================
   5.4 预设（功能 1，完全独立镜像） & 胶囊库
   ============================================================ */
function presetDisplayText(pr) {
  if (!pr) return '';
  if (typeof pr.text === 'string' && (pr.customText || !pr.lines || !pr.lines.length)) return pr.text;
  if (pr.lines && pr.lines.length) return pr.lines.map(l => l.text).join(joinSep(pr.joinMode));
  return pr.text || '';
}

function syncPresetLinesFromText(pr) {
  if (!pr) return;
  const prevLines = Array.isArray(pr.lines) ? pr.lines : [];
  const rawLines = String(pr.text || '').replace(/\r\n/g, '\n').split('\n');
  const nonEmpty = rawLines.map(s => s.replace(/\s+$/g, '')).filter(s => s.trim().length > 0);
  const prevByText = new Map();
  prevLines.forEach(l => {
    const k = l.text.trim();
    if (k && !prevByText.has(k)) prevByText.set(k, l.color);
  });
  pr.lines = nonEmpty.map((line, i) => {
    const exactColor = prevByText.get(line.trim());
    if (exactColor) return { text: line, color: exactColor };
    if (prevLines[i] && prevLines[i].color) return { text: line, color: prevLines[i].color };
    const pal = currentPalette();
    return { text: line, color: pal[i % pal.length] };
  });
}

function savePresetFromCompose(p) {
  const lines = buildOutputLines(p);
  if (!lines.length) { toast('结果预览还是空的，先开启至少一个片段'); return; }
  const t = nowMs();
  const sep = joinSep(p.joinMode);
  const pr = {
    id: uid(),
    title: (p.title || '').trim() || '未命名模板',
    note: '',
    tags: [],
    lines: lines.map(l => ({ text: l.text, color: l.color })),
    text: lines.map(l => l.text).join(sep),
    joinMode: p.joinMode || 'nl',
    customText: false,
    sourceTitle: (p.title || '').trim() || '未命名拼装',
    createdAt: t,
    updatedAt: t
  };
  db.presets.unshift(pr);
  ui.presetId = pr.id;
  ui.presetEdit = false;
  ui.tagAdding = false;
  persistNow();
  switchTab('home');
  toast('已存为独立模板');
}

function sendPresetToCompose(pr) {
  const t = nowMs();
  const lines = (pr.lines && pr.lines.length)
    ? pr.lines.map(l => l.text)
    : presetDisplayText(pr).split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const page = {
    id: uid(),
    title: (pr.title || '未命名模板') + ' · 拼装',
    createdAt: t,
    updatedAt: t,
    splitMode: 'line',
    joinMode: pr.joinMode || 'nl',
    draft: '',
    groups: []
  };
  page.groups = lines.map((txt, i) => ({
    id: uid(),
    name: autoGroupName(txt, i),
    color: '',
    caps: [{ id: uid(), text: txt, on: true }]
  }));
  db.pages.unshift(page);
  page.groups.forEach(g => { g.color = pickFreeColor(); });
  ui.pageId = page.id;
  persistNow();
  switchTab('compose');
  toast('已根据模板新建拼装页面');
}

function newPreset() {
  const t = nowMs();
  const pr = {
    id: uid(),
    title: '',
    note: '',
    tags: [],
    lines: [],
    text: '',
    customText: true,
    sourceTitle: '',
    createdAt: t,
    updatedAt: t
  };
  db.presets.unshift(pr);
  ui.presetId = pr.id;
  ui.presetEdit = true;
  ui.tagAdding = false;
  persist();
  if (ui.tab !== 'home') switchTab('home');
  else { renderSidebar(); renderMain(); }
  const ti = $('#presetTitleInput');
  if (ti) ti.focus();
}

function duplicatePreset(pr) {
  const copy = JSON.parse(JSON.stringify(pr));
  copy.id = uid();
  copy.title = (pr.title || '未命名模板') + ' 副本';
  copy.createdAt = copy.updatedAt = nowMs();
  db.presets.unshift(copy);
  ui.presetId = copy.id;
  ui.presetEdit = false;
  persist(); renderSidebar(); renderMain();
  toast('已复制为新模板');
}

async function deletePreset(pr) {
  const ok = await confirmDialog('删除模板',
    '确定删除「' + esc(pr.title || '未命名模板') + '」？<br>只删除这个模板本身，不影响「拼装」和「素材库」。',
    '删除', true);
  if (!ok) return;
  pushUndo('删除模板', 'presets');
  const idx = db.presets.findIndex(x => x.id === pr.id);
  db.presets.splice(idx, 1);
  ui.presetId = db.presets.length ? db.presets[Math.min(idx, db.presets.length - 1)].id : null;
  ui.presetEdit = false;
  persist(); renderSidebar(); renderMain();
  toast('已删除模板', { label: '撤销', fn: undoLast });
}

function exportPresetMarkdown(pr) {
  const out = presetDisplayText(pr);
  let md = '# ' + (pr.title || '未命名模板') + '\n\n';
  if (pr.tags && pr.tags.length) md += '标签：' + pr.tags.map(t => '#' + t).join(' ') + '\n\n';
  if (pr.note) md += '> ' + pr.note + '\n\n';
  md += out + '\n';
  download((pr.title || 'preset').replace(/[\\/:*?"<>|]/g, '_') + '.md', md, 'text/markdown;charset=utf-8');
  toast('已导出 Markdown');
}

function selectPreset(id) {
  if (ui.presetEdit && ui.presetId && ui.presetId !== id) {
    syncPresetLinesFromText(curPreset());
    ui.presetEdit = false;
  }
  ui.tagAdding = false;
  ui.presetId = id;
  renderSidebar();
  renderMain();
  if (window.innerWidth <= 820) $('#sidebar').classList.remove('open');
}

function renderHome(main) {
  main.classList.remove('split-mode');
  syncFloatBar();
  const pr = curPreset();
  if (!pr) {
    main.innerHTML = '<div class="preset-wrap"><div class="empty"><div class="eicon">✦</div><h2>还没有模板</h2>' +
      '<p>模板是保存下来的成品提示词。去「拼装」页组合好片段，点右上角「存为模板」就会保存到这里；保存后可独立改标题、加标签或直接改字。</p>' +
      '<div class="row"><button class="btn primary" id="hGo">去拼装</button>' +
      '<button class="btn" id="hNew">＋ 新建空白模板</button></div></div></div>';
    $('#hGo').onclick = () => switchTab('compose');
    $('#hNew').onclick = newPreset;
    return;
  }

  const out = presetDisplayText(pr);
  const segCount = pr.customText
    ? out.split(/\r?\n/).filter(l => l.trim()).length
    : (pr.lines ? pr.lines.length : 0);
  const vars = findVars(out);

  const tagsHTML = (pr.tags || []).map(t =>
    '<span class="ptag">' + esc(t) +
      '<button class="ptag-del" data-del-tag="' + esc(t) + '" title="移除标签">✕</button>' +
    '</span>'
  ).join('') +
  (ui.tagAdding
    ? '<input class="ptag-input" id="tagInput" placeholder="输入标签，回车添加" maxlength="24">'
    : '<button class="ptag-add" id="btnAddTag">＋ 添加标签</button>');

  const blocks = (pr.lines && pr.lines.length)
    ? pr.lines.map(l => '<div class="pblk" style="--c:' + esc(l.color) + '">' + esc(l.text) + '</div>').join('')
    : (out.trim()
        ? out.split(/\r?\n/).filter(l => l.trim()).map((l, i) => {
            const pal = currentPalette();
            return '<div class="pblk" style="--c:' + pal[i % pal.length] + '">' + esc(l) + '</div>';
          }).join('')
        : '<div class="pempty">这个模板还没有内容。点击右上角「编辑文字」即可直接输入。</div>');

  main.innerHTML =
    '<div class="preset-wrap">' +
      '<section class="preset-hero">' +
        '<div class="preset-hero-top">' +
          '<div class="preset-title-wrap">' +
            '<input class="preset-title-input" id="presetTitleInput" value="' + esc(pr.title) + '" placeholder="未命名模板" maxlength="100">' +
            '<input class="preset-note-input" id="presetNoteInput" value="' + esc(pr.note || '') + '" placeholder="添加备注或适用场景说明（可选）…" maxlength="160">' +
          '</div>' +
          '<div class="preset-actions">' +
            '<button class="btn' + (ui.presetEdit ? ' primary' : '') + '" id="btnPresetEdit">' +
              (ui.presetEdit ? '完成编辑' : '编辑文字') + '</button>' +
            '<button class="target-chip ext-only" id="hTarget" data-ext-target title="点击选择接收网页或发送设置"><span class="tdot"></span><span class="tname">发往当前页</span></button>' +
            '<button class="btn send-btn ext-only" id="hSend" title="把内容直接填入目标网页输入框">发送</button>' +
            '<button class="btn' + (ui.presetEdit ? '' : ' copy-main-btn') + '" id="hCopy">复制全文</button>' +
            '<button class="icon-btn" id="btnPresetMenu" title="更多操作">⋯</button>' +
          '</div>' +
        '</div>' +
        '<div class="preset-tags" id="presetTags">' + tagsHTML + '</div>' +
        '<div class="home-sub">' +
          '<span id="presetStats">' + segCount + ' 段 · ' + out.length + ' 字 · ≈' + estTokens(out) + ' tokens</span>' +
          '<span>保存于 ' + fmtTime(pr.createdAt) + '</span>' +
          (pr.sourceTitle ? '<span>来自「' + esc(pr.sourceTitle) + '」</span>' : '') +
          (pr.customText ? '<span class="preset-badge-edited">已独立修改</span>' : '') +
        '</div>' +
      '</section>' +
      (vars.length ? '<div class="preset-vars" id="presetVars">' + renderVarFields(vars) + '</div>' : '') +
      (ui.presetEdit
        ? '<section class="preset-editor-card">' +
            '<div class="preset-editor-bar">' +
              '<span class="edit-pill">文字编辑</span>' +
              '<span class="edit-tip">只修改当前模板，不影响「拼装」和「素材库」</span>' +
              '<div style="flex:1"></div>' +
              '<button class="btn sm primary" id="btnPresetDone">完成编辑</button>' +
            '</div>' +
            '<textarea class="preset-textarea" id="presetTextarea" spellcheck="false" placeholder="在这里自由修改模板文字…">' + esc(out) + '</textarea>' +
          '</section>'
        : '<div class="preview" id="preview">' + blocks +
            '<div class="copy-hint">点击预览区复制全文</div>' +
          '</div>') +
    '</div>';

  const titleIn = $('#presetTitleInput');
  titleIn.addEventListener('input', () => {
    pr.title = titleIn.value;
    pr.updatedAt = nowMs();
    persist();
    renderSidebar();
  });

  const noteIn = $('#presetNoteInput');
  noteIn.addEventListener('input', () => {
    pr.note = noteIn.value;
    pr.updatedAt = nowMs();
    persist();
  });

  const tagsBox = $('#presetTags');
  tagsBox.addEventListener('click', e => {
    const del = e.target.closest('[data-del-tag]');
    if (del) {
      const tag = del.dataset.delTag;
      pr.tags = (pr.tags || []).filter(t => t !== tag);
      pr.updatedAt = nowMs();
      persist(); renderSidebar(); renderMain();
      return;
    }
    if (e.target.closest('#btnAddTag')) {
      ui.tagAdding = true;
      renderMain();
      const ti = $('#tagInput');
      if (ti) ti.focus();
    }
  });

  const tagIn = $('#tagInput');
  if (tagIn) {
    const commitTag = () => {
      const val = tagIn.value.trim();
      ui.tagAdding = false;
      if (val) {
        pr.tags = pr.tags || [];
        if (pr.tags.indexOf(val) < 0) {
          pr.tags.push(val);
          pr.updatedAt = nowMs();
          persist();
        }
      }
      renderSidebar(); renderMain();
    };
    tagIn.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commitTag(); }
      if (e.key === 'Escape') { e.preventDefault(); ui.tagAdding = false; renderMain(); }
    });
    tagIn.addEventListener('blur', commitTag);
  }

  const pvars = $('#presetVars');
  if (pvars) {
    pvars.addEventListener('click', e => {
      const b = e.target.closest('[data-var]');
      if (b) copyText('{{' + b.dataset.var + '}}', '已复制 {{' + b.dataset.var + '}}');
    });
    pvars.addEventListener('input', e => {
      const inp = e.target.closest('[data-var-input]');
      if (inp) ui.varValues[inp.dataset.varInput] = inp.value;
    });
  }

  const toggleEdit = () => {
    if (ui.presetEdit) {
      syncPresetLinesFromText(pr);
      ui.presetEdit = false;
      persist();
    } else {
      if (typeof pr.text !== 'string' || (!pr.customText && pr.lines && pr.lines.length)) {
        pr.text = presetDisplayText(pr);
      }
      ui.presetEdit = true;
    }
    renderMain();
    if (ui.presetEdit) {
      const ta = $('#presetTextarea');
      if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
    }
  };

  $('#btnPresetEdit').onclick = toggleEdit;
  const doneBtn = $('#btnPresetDone');
  if (doneBtn) doneBtn.onclick = toggleEdit;

  const ta = $('#presetTextarea');
  if (ta) {
    ta.addEventListener('input', () => {
      pr.text = ta.value;
      pr.customText = true;
      pr.updatedAt = nowMs();
      persist();
      const stats = $('#presetStats');
      if (stats) {
        const segs = pr.text.split(/\r?\n/).filter(l => l.trim()).length;
        stats.textContent = segs + ' 段 · ' + pr.text.length + ' 字 · ≈' + estTokens(pr.text) + ' tokens';
      }
    });
  }

  const doCopy = () => {
    const raw = presetDisplayText(pr);
    if (!raw.trim()) { toast('这个模板还是空的'); return; }
    const res = applyVars(raw);
    copyText(res.text, res.replaced
      ? '已替换变量并复制「' + (pr.title || '未命名模板') + '」'
      : '已复制「' + (pr.title || '未命名模板') + '」');
  };
  $('#hCopy').onclick = doCopy;
  const hSend = $('#hSend');
  if (hSend) hSend.onclick = () => sendPromptText(presetDisplayText(pr));
  const hTarget = $('#hTarget');
  if (hTarget) hTarget.onclick = openSendTargetPopover;
  if (IS_EXT) updateTargetUI();
  const prev = $('#preview');
  if (prev) prev.onclick = doCopy;

  $('#btnPresetMenu').onclick = e => {
    showMenu(e.currentTarget, [
      { label: '以此新建拼装', fn: () => sendPresetToCompose(pr) },
      { label: '复制这个模板', fn: () => duplicatePreset(pr) },
      { label: '导出为 Markdown', fn: () => exportPresetMarkdown(pr) },
      { sep: true },
      { label: '删除这个模板', danger: true, fn: () => deletePreset(pr) }
    ]);
  };
}

function libCapHTML(cat, c) {
  const col = c.color || cat.color;
  return '<div class="libcap" data-cid="' + c.id + '" draggable="true" style="--c:' + esc(col) + '">' +
    '<span class="libdrag" title="拖动调整片段顺序">⋮⋮</span>' +
    '<button class="lcdot" data-lcolor title="改颜色" style="background:' + esc(col) + '"></button>' +
    '<div class="lctext">' + (c.text.trim() ? esc(c.text) : '<i style="opacity:.55">空片段</i>') + '</div>' +
    '<div class="lcacts">' +
      '<button type="button" data-ledit title="编辑">' + ICONS.edit + '</button>' +
      '<button type="button" class="del" data-ldel title="删除">' + ICONS.del + '</button>' +
    '</div></div>';
}

function renderLibrary(main) {
  main.classList.remove('split-mode');
  syncFloatBar();
  const cat = getCat(ui.catId);
  if (!cat) {
    main.innerHTML = '<div class="lib-wrap"><div class="empty"><div class="eicon">🗂</div><h2>还没有分类</h2>' +
      '<p>每个分类用来存放一组可复用的常用片段。引用到「拼装」页后，改这里的内容，所有引用处都会同步更新。</p>' +
      '<div class="row"><button class="btn primary" id="lNew">＋ 新建分类</button></div></div></div>';
    $('#lNew').onclick = newCategory;
    return;
  }

  main.innerHTML =
    '<div class="lib-wrap">' +
    '<div class="lib-head">' +
      '<button class="gdot" id="libDot" style="width:12px;height:12px;background:' + esc(cat.color) + '" title="更换分类颜色"></button>' +
      '<input class="lib-name" id="libName" value="' + esc(cat.name) + '" maxlength="24" spellcheck="false">' +
      '<span class="lib-count">' + cat.caps.length + ' 个片段</span>' +
      '<div style="flex:1"></div>' +
      '<button class="btn" id="libLink">引用到拼装</button>' +
      '<button class="btn danger" id="libDel">删除分类</button>' +
    '</div>' +
    '<div class="lib-body" id="libBody">' +
      cat.caps.map(c => libCapHTML(cat, c)).join('') +
      '<button class="addlibcap" id="libAdd">＋ 添加片段</button>' +
    '</div></div>';

  $('#libDot').onclick = e => {
    openColorPicker(e.currentTarget, cat.color, c => {
      cat.color = c;
      harmonizeGroupCaps(cat.color, cat.caps, false, true);
      persist(); renderSidebar(); renderMain();
      toast('分类颜色已改，组内片段已匹配同色系');
    }, { groupLevel: true });
  };

  const nameIn = $('#libName');
  nameIn.addEventListener('input', () => {
    cat.name = nameIn.value;
    persist();
    renderSidebar();
  });
  nameIn.addEventListener('blur', () => renderMain());

  $('#libAdd').onclick = () => openLibCapEditor(cat, null);
  $('#libDel').onclick = () => deleteCategory(cat);
  $('#libLink').onclick = () => openPagePicker(cat);
  bindLibDrag(cat);
}

function bindLibDrag(cat) {
  const body = $('#libBody');
  if (!body) return;
  let dragCid = null, dropTarget = null;
  const clear = () => $$('.libcap.drop-t,.libcap.drop-b', body).forEach(el => el.classList.remove('drop-t', 'drop-b'));

  body.addEventListener('dragstart', e => {
    const row = e.target.closest('.libcap');
    if (!row) return;
    dragCid = row.dataset.cid;
    row.classList.add('dragging');
    try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragCid); } catch (_) {}
  });
  body.addEventListener('dragend', e => {
    const row = e.target.closest('.libcap');
    if (row) row.classList.remove('dragging');
    clear(); dragCid = null; dropTarget = null;
  });
  body.addEventListener('dragover', e => {
    if (!dragCid) return;
    const row = e.target.closest('.libcap');
    if (!row || row.dataset.cid === dragCid) return;
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'move'; } catch (_) {}
    clear();
    const r = row.getBoundingClientRect();
    dropTarget = { cid: row.dataset.cid, after: e.clientY > r.top + r.height / 2 };
    row.classList.add(dropTarget.after ? 'drop-b' : 'drop-t');
  });
  body.addEventListener('drop', e => {
    if (!dragCid || !dropTarget) return;
    e.preventDefault();
    const from = cat.caps.findIndex(c => c.id === dragCid);
    if (from < 0) return;
    const item = cat.caps.splice(from, 1)[0];
    let idx = cat.caps.findIndex(c => c.id === dropTarget.cid);
    if (idx < 0) idx = cat.caps.length;
    if (dropTarget.after) idx++;
    cat.caps.splice(idx, 0, item);
    clear(); dragCid = null; dropTarget = null;
    persist(); renderMain();
    toast('片段顺序已更新（引用分组已同步）');
  });
}

function renderColorStylePanel() {
  const panel = $('#colorStylePanel');
  if (!panel) return;
  if (ui.tab !== 'library') { panel.classList.add('hidden'); return; }
  const curId = curColorStyleId();
  panel.classList.remove('hidden');
  panel.innerHTML =
    '<div class="cstyle-head"><b>颜色风格</b><span>' + esc(COLOR_STYLES[curId].name) + '</span></div>' +
    '<div class="cstyle-grid">' +
      COLOR_STYLE_LIST.map(st => {
        const dots = st.colors.slice(0, 4).map(c => '<i style="background:' + c + '"></i>').join('');
        return '<button type="button" class="cstyle-btn' + (st.id === curId ? ' on' : '') + '" data-cstyle="' + st.id + '" title="' + esc(st.name + ' · ' + st.tag) + '">' +
          '<span class="cstyle-dots">' + dots + '</span>' +
          '<span class="cstyle-name">' + esc(st.name) + '</span>' +
        '</button>';
      }).join('') +
    '</div>';
}

function renderLibSidebar() {
  $('#btnNew2').textContent = '＋ 新建分类';
  $('#listHint').textContent = '修改后同步到拼装';
  renderColorStylePanel();
  const q = ui.query.trim().toLowerCase();
  const list = db.library.filter(c =>
    !q || c.name.toLowerCase().includes(q) || c.caps.some(x => x.text.toLowerCase().includes(q)));
  $('#listCount').textContent = q ? list.length + ' / ' + db.library.length + ' 个分类' : db.library.length + ' 个分类';

  const box = $('#promptList');
  if (!list.length) {
    box.innerHTML = '<div class="center-note" style="padding:24px 12px">' +
      (db.library.length ? '没有匹配的分类' : '还没有分类<br>点上面新建一个') + '</div>';
    return;
  }
  box.innerHTML = list.map(c => {
    const active = c.id === ui.catId;
    return '<div class="libcat' + (active ? ' active' : '') + '" data-lid="' + c.id + '" draggable="true">' +
      '<span class="gdot" style="background:' + esc(c.color) + '"></span>' +
      '<span class="lname">' + esc(c.name) + '</span>' +
      '<span class="lcount">' + c.caps.length + '</span>' +
      '<button class="ldel" title="删除分类">✕</button>' +
    '</div>';
  }).join('');
}

function tabNewBtnText(tab) {
  if (tab === 'library') return '＋ 新建分类';
  if (tab === 'compose') return '＋ 新建拼装';
  return '＋ 新建模板';
}

function switchTab(tab) {
  if (ui.tab === 'home' && tab !== 'home' && ui.presetEdit) {
    syncPresetLinesFromText(curPreset());
    ui.presetEdit = false;
  }
  ui.tagAdding = false;
  ui.tab = tab;
  db.settings.tab = tab;
  if (tab === 'library' && !getCat(ui.catId) && db.library.length) ui.catId = db.library[0].id;
  if (tab === 'home' && !getPreset(ui.presetId) && db.presets.length) ui.presetId = db.presets[0].id;
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  $('#btnNew').textContent = tabNewBtnText(tab);
  persist();
  renderSidebar();
  renderMain();
  if (window.innerWidth <= 820) $('#sidebar').classList.remove('open');
}

function newCategory() {
  const cat = { id: uid(), name: '新分类', color: pickFreeColor(), caps: [] };
  db.library.push(cat);
  ui.catId = cat.id;
  if (ui.tab !== 'library') { ui.tab = 'library'; db.settings.tab = 'library'; $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === 'library')); }
  persist(); renderSidebar(); renderMain();
  const n = $('#libName');
  if (n) { n.focus(); n.select(); }
}

async function deleteCategory(cat) {
  const linked = db.pages.reduce((n, p) => n + p.groups.filter(g => g.libId === cat.id).length, 0);
  const ok = await confirmDialog('删除分类',
    '删除「' + esc(cat.name) + '」和里面的 ' + cat.caps.length + ' 个片段？' +
    (linked ? '<br><br><b style="color:var(--danger)">有 ' + linked + ' 个拼装分组正在引用这个分类，删除后它们会变为空分组。</b>' : ''),
    '删除', true);
  if (!ok) return;
  db.library = db.library.filter(c => c.id !== cat.id);
  if (ui.catId === cat.id) ui.catId = db.library.length ? db.library[0].id : null;
  persist(); renderSidebar(); renderMain();
  toast('已删除分类');
}

function openLibCapEditor(cat, cid) {
  const cap = cid ? cat.caps.find(c => c.id === cid) : null;
  if (cid && !cap) return;
  const linked = db.pages.reduce((n, p) => n + p.groups.filter(g => g.libId === cat.id).length, 0);

  openModal({
    title: (cap ? '编辑' : '新建') + '片段 · ' + cat.name,
    body:
      '<div class="field" style="margin-bottom:8px">' +
        '<textarea class="textarea" id="libCapText" style="min-height:180px" placeholder="写一段可复用的提示词片段">' +
          esc(cap ? cap.text : '') +
        '</textarea>' +
        '<div class="desc">' + (linked
          ? '这个分类正被 ' + linked + ' 个拼装分组引用，修改后会同步更新。'
          : '还没有拼装分组引用这个分类。') + '　⌘/Ctrl + Enter 保存。</div>' +
      '</div>',
    footer: '<div style="flex:1"></div><button class="btn" id="libCapCancel">取消</button>' +
      '<button class="btn primary" id="libCapSave">保存</button>',
    onMount: (el, close) => {
      const ta = el.querySelector('#libCapText');
      setTimeout(() => { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 50);
      const save = () => {
        const text = ta.value.replace(/\s+$/g, '');
        if (!text.trim()) {
          if (cap) { cat.caps = cat.caps.filter(c => c.id !== cap.id); }
          close(); persist(); renderSidebar(); renderMain();
          if (cap) toast('空片段已删除');
          return;
        }
        if (cap) cap.text = text;
        else {
          const nid = uid();
          const col = pickCapColor(cat.color, cat.caps.map(c => c.color));
          cat.caps.push({ id: nid, text: text, color: col });
          db.pages.forEach(pg => pg.groups.forEach(g => {
            if (g.libId === cat.id && g.exclusive) {
              const hasLit = cat.caps.some(c => c.id !== nid && (g.off || []).indexOf(c.id) < 0);
              if (hasLit) { g.off = g.off || []; g.off.push(nid); }
            }
          }));
        }
        persist(); close(); renderSidebar(); renderMain();
        if (linked) toast('已保存，' + linked + ' 个链接区块同步更新');
      };
      el.querySelector('#libCapCancel').onclick = close;
      el.querySelector('#libCapSave').onclick = save;
      ta.addEventListener('keydown', e => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); save(); }
      });
    }
  });
}

function deleteLibCap(cat, cid) {
  const c = cat.caps.find(x => x.id === cid);
  if (!c) return;
  const preview = c.text.replace(/\s+/g, ' ').slice(0, 40);
  confirmDialog('删除片段', '删除「' + esc(preview) + (c.text.length > 40 ? '…' : '') + '」？所有引用分组都会少这一条。', '删除', true)
    .then(ok => {
      if (!ok) return;
      cat.caps = cat.caps.filter(x => x.id !== cid);
      persist(); renderSidebar(); renderMain();
      toast('已删除');
    });
}

function openPagePicker(cat) {
  if (!db.pages.length) { toast('还没有拼装，先去「拼装」页新建一个'); return; }
  const chosen = new Set();

  openModal({
    title: '把「' + cat.name + '」链接到（可多选）',
    body: '<div class="picklist">' + db.pages.map(p =>
        '<button class="pickrow" data-pid="' + p.id + '">' +
          '<span class="pname"><span class="pcheck">✓</span><span>' + esc(p.title || '未命名拼装') + '</span></span>' +
          '<span class="pmeta">' + p.groups.length + ' 个区域</span>' +
        '</button>').join('') + '</div>' +
      '<div style="margin-top:9px;font-size:11px;color:var(--muted);line-height:1.6">会在这个拼装末尾新增一个引用分组，内容从素材库实时读取。</div>',
    footer: '<span id="pickCount" style="font-size:11px;color:var(--muted)">已选 0 个</span>' +
      '<div style="flex:1"></div>' +
      '<button class="btn" id="pickCancel">取消</button>' +
      '<button class="btn primary" id="pickOk" disabled>链接</button>',
    onMount: (el, close) => {
      const ok = el.querySelector('#pickOk');
      const cnt = el.querySelector('#pickCount');
      const sync = () => {
        cnt.textContent = '已选 ' + chosen.size + ' 个';
        ok.disabled = chosen.size === 0;
        ok.textContent = chosen.size ? '链接 ' + chosen.size + ' 个' : '链接';
      };
      $$('.pickrow', el).forEach(b => {
        b.onclick = () => {
          const id = b.dataset.pid;
          if (chosen.has(id)) { chosen.delete(id); b.classList.remove('picked'); }
          else { chosen.add(id); b.classList.add('picked'); }
          sync();
        };
      });
      el.querySelector('#pickCancel').onclick = close;
      ok.onclick = () => {
        let first = null, n = 0;
        chosen.forEach(id => {
          const p = getPage(id);
          if (!p) return;
          p.groups.push({ id: uid(), libId: cat.id, caps: [], off: [], fold: [] });
          p.updatedAt = nowMs();
          if (!first) first = p;
          n++;
        });
        persist(); close();
        if (first) { ui.pageId = first.id; switchTab('compose'); }
        toast('已引用到 ' + n + ' 个拼装');
      };
      sync();
    }
  });
}

function openCatPicker(p) {
  if (!db.library.length) { toast('素材库还没有分类，先去「素材库」建一个'); return; }
  const chosen = new Set();

  openModal({
    title: '引用素材库分类（可多选）',
    body: '<div class="picklist">' + db.library.map(c =>
        '<button class="pickrow" data-cid="' + c.id + '">' +
          '<span class="pname"><span class="pcheck">✓</span>' +
            '<span class="gdot" style="display:inline-block;vertical-align:middle;margin-right:7px;background:' + esc(c.color) + '"></span>' +
            esc(c.name) + '</span>' +
          '<span class="pmeta">' + c.caps.length + ' 个片段</span>' +
        '</button>').join('') + '</div>' +
      '<div style="margin-top:9px;font-size:11px;color:var(--muted);line-height:1.6">可多选。引用后分组内容来自素材库，改素材库会同步到所有引用它的拼装。</div>',
    footer: '<span id="pickCount" style="font-size:11px;color:var(--muted)">已选 0 个</span>' +
      '<div style="flex:1"></div>' +
      '<button class="btn" id="pickCancel">取消</button>' +
      '<button class="btn primary" id="pickOk" disabled>链接</button>',
    onMount: (el, close) => {
      const ok = el.querySelector('#pickOk');
      const cnt = el.querySelector('#pickCount');
      const sync = () => {
        cnt.textContent = '已选 ' + chosen.size + ' 个';
        ok.disabled = chosen.size === 0;
        ok.textContent = chosen.size ? '链接 ' + chosen.size + ' 个' : '链接';
      };
      $$('.pickrow', el).forEach(b => {
        b.onclick = () => {
          const id = b.dataset.cid;
          if (chosen.has(id)) { chosen.delete(id); b.classList.remove('picked'); }
          else { chosen.add(id); b.classList.add('picked'); }
          sync();
        };
      });
      el.querySelector('#pickCancel').onclick = close;
      ok.onclick = () => {
        let n = 0;
        chosen.forEach(id => {
          const cat = getCat(id);
          if (!cat) return;
          p.groups.push({ id: uid(), libId: cat.id, caps: [], off: [], fold: [] });
          n++;
        });
        p.updatedAt = nowMs();
        persist(); close(); renderSidebar(); renderMain();
        toast('已链接 ' + n + ' 个分类');
      };
      sync();
    }
  });
}

/* 单选：把单个胶囊链接进某个分类 */
function openCatPickerSingle(title, onPick) {
  if (!db.library.length) { toast('素材库还没有分类，先去「素材库」建一个'); return; }
  openModal({
    title: title,
    body: '<div class="picklist">' + db.library.map(c =>
        '<button class="pickrow" data-cid="' + c.id + '">' +
          '<span><span class="gdot" style="display:inline-block;vertical-align:middle;margin-right:7px;background:' + esc(c.color) + '"></span>' + esc(c.name) + '</span>' +
          '<span class="pmeta">' + c.caps.length + ' 个片段</span>' +
        '</button>').join('') + '</div>',
    onMount: (el, close) => {
      $$('.pickrow', el).forEach(b => {
        b.onclick = () => { close(); onPick(b.dataset.cid); };
      });
    }
  });
}

function renderMain() {
  const main = $('#main');
  if (ui.tab === 'home') return renderHome(main);
  if (ui.tab === 'library') return renderLibrary(main);
  main.classList.remove('home-mode', 'lib-mode');
  const p = curPage();
  if (!p) {
    main.classList.remove('split-mode');
    main.innerHTML = '<div class="compose-wrap">' + emptyHTML() + '</div>';
    const n = $('#eNew'), im = $('#eImport');
    if (n) n.onclick = newPage;
    if (im) im.onclick = openImport;
    syncFloatBar();
    return;
  }

  const draft = p.groups.length === 0;
  const isSplit = !draft && db.settings.composeLayout === 'split';
  main.classList.toggle('split-mode', isSplit);
  const seg = p.splitMode === 'sentence';
  const segHTML =
    '<div class="seg" id="splitSeg">' +
      '<button data-sm="line" class="' + (seg ? '' : 'on') + '" title="按回车换行切分">换行</button>' +
      '<button data-sm="sentence" class="' + (seg ? 'on' : '') + '" title="按句号切分，每句一段">句号</button>' +
    '</div>';
  const joinSelHTML =
    '<select class="join-sel" id="joinModeSel" title="设置结果预览的拼接分隔符">' +
      Object.keys(JOIN_MAP).map(k =>
        '<option value="' + k + '"' + ((p.joinMode || 'nl') === k ? ' selected' : '') + '>' + JOIN_MAP[k].label + '</option>'
      ).join('') +
    '</select>';

  main.innerHTML =
    '<div class="compose-wrap' + (isSplit ? ' is-split' : '') + '">' +
    '<div class="page-head">' +
      '<input class="title-input" id="titleInput" value="' + esc(p.title) + '" placeholder="未命名拼装" maxlength="80">' +
      (!draft ? '<button class="btn sm ghost" id="btnLayoutToggle" title="切换上下视图 / 左右分栏">' +
        (isSplit ? '☰ 上下视图' : '◫ 分栏视图') + '</button>' : '') +
      '<button class="icon-btn" id="btnPageMenu" title="更多操作">⋯</button>' +
    '</div>' +
    '<div class="compose-body' + (isSplit ? ' is-split' : '') + '">' +
    '<div class="output">' +
      '<div class="ohead">' +
        '<span class="otitle"><span class="olive"></span>' + (draft ? '输入提示词' : '结果预览') + '</span>' +
        '<span class="ometa" id="oMeta"></span>' +
        '<div class="spacer"></div>' +
        (draft
          ? segHTML +
            '<button class="btn sm" id="btnLinkDraft">引用素材库</button>' +
            '<button class="btn sm primary" id="btnSplit">拆成片段组</button>'
          : joinSelHTML +
            '<button class="btn sm ghost" id="btnAllOn">全开</button>' +
            '<button class="btn sm ghost" id="btnAllOff">全关</button>' +
            '<button class="target-chip ext-only" id="btnTargetOut" data-ext-target title="点击选择接收网页或发送设置"><span class="tdot"></span><span class="tname">发往当前页</span></button>' +
            '<button class="btn sm send-btn ext-only" id="btnSendOut" title="把结果直接填入目标网页输入框">发送</button>' +
            '<button class="btn sm copy-main-btn" id="btnCopyOut">复制</button>' +
            '<button class="btn sm" id="btnSavePreset" title="把当前结果存为独立模板">存为模板</button>') +
      '</div>' +
      (draft
        ? '<div class="editor" id="editorBox">' +
            '<textarea class="obody" id="outBody" spellcheck="false" placeholder="把整段提示词粘进来，一行一段。写完点右上角「拆成片段组」"></textarea>' +
          '</div>'
        : '<div class="olist" id="olist"></div>') +
      '<div class="ofoot" id="varBox"></div>' +
    '</div>' +
    (draft
      ? '<div class="draft-hint">' +
          '<div class="dh-icon">✂</div>' +
          '<div><b>还没有拆分</b>' +
          '<p>上面的文字会按行切开：点 <kbd>拆成片段组</kbd> 后，每行变成独立可开关的彩色片段。需要调整内容时，点击片段右侧的编辑图标即可。</p></div>' +
        '</div>'
      : '<div class="groups" id="groups">' +
          p.groups.map(groupHTML).join('') +
          '<div class="addrow">' +
            '<button class="addgroup" id="btnAddGroup">＋ 新建分组</button>' +
            '<button class="addgroup" id="btnLinkGroup">引用素材库</button>' +
          '</div>' +
        '</div>') +
    '</div></div>';

  paintOutput(p);
  bindMain(p);
  syncFloatBar();
}

function clipWidth(str, maxUnits) {
  let w = 0, out = '';
  for (const ch of String(str || '').trim()) {
    const u = ch.charCodeAt(0) > 0xff ? 2 : 1;
    if (w + u > maxUnits) break;
    out += ch;
    w += u;
  }
  return out || '区域';
}

function buildOutputLines(p) {
  const lines = [];
  p.groups.forEach(g => {
    const gname = groupName(g);
    capsOf(g).forEach(c => {
      if (c.on && c.text.trim()) {
        lines.push({ text: c.text, color: c.color || groupColor(g), gid: g.id, cid: c.id, groupName: gname, folded: !!c.folded });
      }
    });
  });
  return lines;
}

function renderOutputList(p) {
  const box = $('#olist');
  if (!box) return;
  const lines = buildOutputLines(p);
  if (!lines.length) {
    box.innerHTML = '<div class="oempty">还没有启用的片段。点击下面的片段，它就会出现在这里。</div>';
    return;
  }
  const seenByGroup = {};
  const html = [];
  lines.forEach((l, idx) => {
    if (idx > 0 && l.gid !== lines[idx - 1].gid) {
      html.push('<span class="ogsep" aria-hidden="true"></span>');
    }
    const usedCols = seenByGroup[l.gid] || (seenByGroup[l.gid] = new Set());
    let col = l.color;
    if (usedCols.has(col)) {
      const alt = currentPalette().find(c => !usedCols.has(c));
      if (alt) col = alt;
    }
    usedCols.add(col);

    const folded = !!l.folded;
    const shown = folded ? clipWidth(l.groupName, 8) : l.text;
    html.push('<div class="oblk' + (folded ? ' folded' : '') + ' has-fold"' +
      ' data-gid="' + l.gid + '" data-cid="' + l.cid + '" style="--c:' + esc(col) + '"' +
      ' title="' + esc(folded ? (l.groupName + '：' + l.text) : '点一下跳到对应的区域') + '">' +
      '<span class="otxt">' + esc(shown) + '</span>' +
      '<button type="button" class="ofold" data-cfold title="' + (folded ? '展开' : '折叠（内容仍然生效）') + '">' +
        (folded ? ICONS.unfold : ICONS.fold) +
      '</button>' +
      '</div>');
  });
  box.innerHTML = html.join('');
}

function paintOutput(p, force) {
  if (p.groups.length === 0) {
    const ta = $('#outBody');
    if (ta) {
      if (force || document.activeElement !== ta) ta.value = p.draft || '';
      autosizeOutput();
    }
  } else {
    renderOutputList(p);
  }
  updateMeta(p);
}

/* 草稿态的 textarea 不会自己撑开，按内容算高度 */
function autosizeOutput() {
  const box = $('#editorBox'), ta = $('#outBody');
  if (!box || !ta) return;
  const z = (db.settings.zoom || 100) / 100;
  const maxH = Math.max(120, Math.round((window.innerHeight / z) * 0.42) - 96);
  const need = ta.scrollHeight + 2;
  const h = Math.min(Math.max(need, 120), maxH);
  box.style.height = h + 'px';
  ta.style.overflowY = need > maxH + 1 ? 'auto' : 'hidden';
}

function updateMeta(p) {
  const draft = p.groups.length === 0;
  const ta = $('#outBody');
  const shown = draft ? (ta ? ta.value : (p.draft || '')) : buildOutput(p);
  const meta = $('#oMeta');

  if (meta) {
    if (draft) {
      const n = splitOutput(shown, p.splitMode || 'line').length;
      meta.textContent = '将分成 ' + n + ' 段 · ' + shown.length + ' 字 · ≈' + estTokens(shown) + ' tokens';
    } else {
      const c = countCaps(p);
      meta.textContent = c.on + '/' + c.all + ' 段 · ' + shown.length + ' 字 · ≈' + estTokens(shown) + ' tokens';
      const fbMeta = $('#fbMeta');
      if (fbMeta) fbMeta.textContent = c.on + '/' + c.all + ' 段';
    }
  }

  const box = $('#varBox');
  if (box) {
    const vars = findVars(shown);
    box.innerHTML = renderVarFields(vars);
  }
}

function onEditorScroll() {
  const box = $('#editorBox'), ta = $('#outBody');
  if (!box || !ta) return;
  const more = ta.scrollHeight > ta.clientHeight + 4 && (ta.scrollTop + ta.clientHeight < ta.scrollHeight - 4);
  box.classList.toggle('has-more', more);
}

/* ============================================================
   5.5 文本分段（草稿 → 区域）
   ============================================================ */
function splitOutput(text, mode) {
  const t = String(text || '').replace(/\r\n/g, '\n');
  const lines = t.split('\n').map(s => s.trim()).filter(Boolean);
  if (mode !== 'sentence') return lines;
  const out = [];
  lines.forEach(l => {
    const parts = l.match(/[^。！？]*[。！？]+|[^。！？]+/g) || [];
    parts.forEach(s => { const v = s.trim(); if (v) out.push(v); });
  });
  return out;
}

/* 只刷新派生信息，不重建 DOM（保住滚动位置和动画） */
function refreshDerived(p) {
  paintOutput(p, true);
  p.groups.forEach(g => {
    const sec = document.querySelector('.group[data-gid="' + g.id + '"]');
    if (!sec) return;
    const caps = capsOf(g);
    const onN = caps.filter(c => c.on).length;
    const gc = sec.querySelector('.gcount');
    if (gc) gc.textContent = onN + '/' + caps.length;
    const tg = sec.querySelector('[data-gtoggle]');
    if (tg) tg.textContent = (caps.length && onN === caps.length) ? '◉' : '○';
  });
  syncFloatBar();
}

function syncFloatBar() {
  const fb = $('#floatBar');
  if (!fb) return;
  const p = ui.tab === 'compose' ? curPage() : null;
  if (!p || p.groups.length === 0) {
    fb.classList.remove('show');
    return;
  }
  const bodyEl = $('#main .compose-body');
  const isActualSplit = !!(bodyEl && window.getComputedStyle(bodyEl).display === 'grid');
  if (isActualSplit) {
    fb.classList.remove('show');
    return;
  }
  const mainEl = $('#main');
  const ohead = $('#main .ohead');
  if (!mainEl || !ohead) {
    fb.classList.remove('show');
    return;
  }
  const mr = mainEl.getBoundingClientRect();
  const hr = ohead.getBoundingClientRect();
  fb.classList.toggle('show', hr.bottom <= mr.top + 6);
}

/* ============================================================
   6. 主区域事件
   ============================================================ */
function bindMain(p) {
  const isDraft = p.groups.length === 0;

  const ti = $('#titleInput');
  ti.addEventListener('input', () => {
    p.title = ti.value;
    p.updatedAt = nowMs();
    persist();
    renderSidebar();
  });

  $('#btnPageMenu').onclick = e => {
    const items = [
      { label: '复制这个拼装', fn: () => duplicatePage(p) },
      { label: '导出为 Markdown', fn: () => exportMarkdown(p) }
    ];
    if (!isDraft) {
      items.push({ label: '撤销分区，回到整段编辑', fn: () => resplit(p) });
      items.push({ label: '批量替换文字', fn: () => openReplace(p) });
    }
    items.push({ sep: true });
    items.push({ label: '删除这个拼装', danger: true, fn: () => deletePage(p) });
    showMenu(e.currentTarget, items);
  };

  const btnSplit = $('#btnSplit');
  if (btnSplit) btnSplit.onclick = () => doSplit(p);

  const btnLinkDraft = $('#btnLinkDraft');
  if (btnLinkDraft) btnLinkDraft.onclick = () => linkFromDraft(p);

  const btnLayout = $('#btnLayoutToggle');
  if (btnLayout) btnLayout.onclick = () => {
    db.settings.composeLayout = db.settings.composeLayout === 'split' ? 'stack' : 'split';
    persist();
    renderMain();
  };

  const joinSel = $('#joinModeSel');
  if (joinSel) joinSel.onchange = () => {
    p.joinMode = JOIN_MAP[joinSel.value] ? joinSel.value : 'nl';
    p.updatedAt = nowMs();
    persist();
    updateMeta(p);
    toast('拼接方式已切换为「' + JOIN_MAP[p.joinMode].label + '」');
  };

  const btnCopy = $('#btnCopyOut');
  if (btnCopy) btnCopy.onclick = () => {
    const raw = buildOutput(p);
    if (!raw.trim()) { toast('结果预览还是空的'); return; }
    const res = applyVars(raw);
    copyText(res.text, res.replaced ? '已替换变量并复制全部内容' : '已复制全部结果');
  };

  const btnSendOut = $('#btnSendOut');
  if (btnSendOut) btnSendOut.onclick = () => sendPromptText(buildOutput(p));
  const btnTargetOut = $('#btnTargetOut');
  if (btnTargetOut) btnTargetOut.onclick = openSendTargetPopover;
  if (IS_EXT) updateTargetUI();

  const btnSavePreset = $('#btnSavePreset');
  if (btnSavePreset) btnSavePreset.onclick = () => savePresetFromCompose(p);

  const btnOn = $('#btnAllOn');
  if (btnOn) btnOn.onclick = () => {
    let n = 0;
    p.groups.forEach(g => capsOf(g).forEach(c => { if (!c.on) n++; }));
    if (!n) { toast('已经全亮了'); return; }
    p.groups.forEach(g => setAllCaps(g, true));
    persist(); renderMain();
    toast('启用了 ' + n + ' 个片段');
  };

  const btnOff = $('#btnAllOff');
  if (btnOff) btnOff.onclick = () => {
    let n = 0;
    p.groups.forEach(g => capsOf(g).forEach(c => { if (c.on) n++; }));
    if (!n) { toast('已经全灭了'); return; }
    p.groups.forEach(g => setAllCaps(g, false));
    persist(); renderMain();
    toast('关闭了 ' + n + ' 个片段');
  };

  const btnGroup = $('#btnAddGroup');
  if (btnGroup) btnGroup.onclick = () => addGroup(p);

  const btnLink = $('#btnLinkGroup');
  if (btnLink) btnLink.onclick = () => openCatPicker(p);

  const vb = $('#varBox');
  if (vb) {
    vb.addEventListener('click', e => {
      const b = e.target.closest('[data-var]');
      if (!b) return;
      copyText('{{' + b.dataset.var + '}}', '已复制 {{' + b.dataset.var + '}}');
    });
    vb.addEventListener('input', e => {
      const inp = e.target.closest('[data-var-input]');
      if (inp) ui.varValues[inp.dataset.varInput] = inp.value;
    });
  }

  const ob = $('#outBody');
  if (ob) {
    ob.addEventListener('input', () => {
      p.draft = ob.value;
      persist();
      autosizeOutput();
      updateMeta(p);
    });
    ob.addEventListener('scroll', onEditorScroll);
  }

  const olist = $('#olist');
  if (olist) {
    olist.addEventListener('click', e => {
      const fb = e.target.closest('.ofold');
      if (fb) {
        e.stopPropagation();
        const hit = findCap(p, fb.closest('.oblk').dataset.cid);
        if (!hit) return;
        toggleFold(hit.group, hit.cap.id);
        const after = capsOf(hit.group).find(c => c.id === hit.cap.id);
        p.updatedAt = nowMs();
        persist(); renderMain();
        toast(after && after.folded ? '已折叠，内容仍然生效' : '已展开');
        return;
      }
      const b = e.target.closest('.oblk');
      if (!b) return;
      const sec = document.querySelector('.group[data-gid="' + b.dataset.gid + '"]');
      if (!sec) return;
      sec.scrollIntoView({ block: 'center', behavior: 'smooth' });
      sec.classList.add('hl');
      setTimeout(() => sec.classList.remove('hl'), 1200);
    });
  }

  $$('#splitSeg button').forEach(b => {
    b.onclick = () => {
      const m = b.dataset.sm;
      if ((p.splitMode || 'line') === m) return;
      p.splitMode = m;
      p.draft = ob ? ob.value : (p.draft || '');
      persist(); renderMain();
      toast(m === 'sentence' ? '按句号切分，每句一段' : '按回车换行切分，每行一段');
    };
  });

  bindGroups(p);
}

function nudgeCap(p, gid, cid, dir) {
  const g = findGroup(p, gid);
  if (!g) return;
  const linked = isLinked(g);
  const arr = linked ? (getCat(g.libId) ? getCat(g.libId).caps : null) : g.caps;
  if (!arr || arr.length < 2) return;
  const i = arr.findIndex(c => c.id === cid);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= arr.length) return;
  const item = arr.splice(i, 1)[0];
  arr.splice(j, 0, item);
  p.updatedAt = nowMs();
  persist();
  renderMain();
  const movedEl = document.querySelector('.group[data-gid="' + gid + '"] .cap[data-cid="' + cid + '"]');
  if (movedEl) movedEl.focus();
  if (linked) toast('顺序已调整，素材库已同步更新');
}

function bindGroups(p) {
  const wrap = $('#groups');
  if (!wrap) return;

  wrap.addEventListener('click', e => {
    if (nowMs() - justDragged < 250) return;

    const gsec = e.target.closest('.group');
    const gid = gsec ? gsec.dataset.gid : null;

    const prevBtn = e.target.closest('[data-cprev]');
    if (prevBtn) {
      e.stopPropagation();
      nudgeCap(p, gid, prevBtn.closest('.cap').dataset.cid, -1);
      return;
    }
    const nextBtn = e.target.closest('[data-cnext]');
    if (nextBtn) {
      e.stopPropagation();
      nudgeCap(p, gid, nextBtn.closest('.cap').dataset.cid, 1);
      return;
    }

    const foldBtn = e.target.closest('[data-cfold]');
    if (foldBtn) {
      e.stopPropagation();
      const hit = findCap(p, foldBtn.closest('.cap').dataset.cid);
      if (!hit) return;
      toggleFold(hit.group, hit.cap.id);
      const after = capsOf(hit.group).find(c => c.id === hit.cap.id);
      p.updatedAt = nowMs();
      persist(); renderMain();
      toast(after && after.folded ? '已折叠，内容仍然生效' : '已展开');
      return;
    }

    const editBtn = e.target.closest('[data-cedit]');
    if (editBtn) {
      e.stopPropagation();
      openCapEditor(p, gid, editBtn.closest('.cap').dataset.cid, false);
      return;
    }
    const delBtn = e.target.closest('[data-cdel]');
    if (delBtn) {
      e.stopPropagation();
      deleteCap(p, gid, delBtn.closest('.cap').dataset.cid);
      return;
    }
    if (e.target.closest('[data-gadd]') || e.target.closest('[data-gadd2]')) {
      e.stopPropagation();
      openCapEditor(p, gid, null, true);
      return;
    }
    const tg = e.target.closest('[data-gtoggle]');
    if (tg) {
      const g = findGroup(p, gid);
      if (!g) return;
      const caps = capsOf(g);
      const anyOn = caps.some(c => c.on);
      const allOn = caps.length > 0 && caps.every(c => c.on);
      setAllCaps(g, g.exclusive ? !anyOn : !allOn);
      persist(); renderMain();
      return;
    }
    const uq = e.target.closest('[data-gunique]');
    if (uq) {
      e.stopPropagation();
      const g = findGroup(p, gid);
      if (!g || !isLinked(g)) return;
      g.exclusive = !g.exclusive;
      let trimmed = false;
      if (g.exclusive) {
        const caps = capsOf(g);
        const lit = caps.filter(c => c.on);
        if (lit.length > 1) {
          g.off = caps.filter(c => c.id !== lit[0].id).map(c => c.id);
          trimmed = true;
        }
      }
      p.updatedAt = nowMs();
      persist(); renderMain();
      toast(g.exclusive
        ? (trimmed ? '已开启单选，仅保留当前首个启用片段' : '已开启单选：组内每次只启用一个片段')
        : '已关闭单选');
      return;
    }
    const gm = e.target.closest('[data-gmenu]');
    if (gm) {
      const g = findGroup(p, gid);
      if (g) groupMenu(gm, p, g);
      return;
    }
    const dot = e.target.closest('[data-gdot]');
    if (dot) {
      const g = findGroup(p, gid);
      if (!g) return;
      if (g.libId) {
        const cat = getCat(g.libId);
        if (cat) { ui.catId = cat.id; switchTab('library'); }
        return;
      }
      openColorPicker(dot, g.color, c => {
        g.color = c;
        harmonizeGroupCaps(g.color, g.caps, true, true);
        p.updatedAt = nowMs();
        persist(); renderSidebar(); renderMain();
        toast('分组颜色已改，组内片段已匹配同色系');
      }, { groupLevel: true });
      return;
    }

    const cap = e.target.closest('.cap');
    if (cap && !cap.classList.contains('add') && !e.target.closest('.cap-acts')) {
      const hit = findCap(p, cap.dataset.cid);
      if (!hit) { renderMain(); return; }
      toggleCapOn(hit.group, hit.cap.id);
      const capsNow = capsOf(hit.group);
      gsec.querySelectorAll('.cap:not(.add)').forEach(el => {
        const st = capsNow.find(x => x.id === el.dataset.cid);
        el.classList.toggle('on', !!(st && st.on));
      });
      p.updatedAt = nowMs();
      persist();
      refreshDerived(p);
    }
  });

  wrap.addEventListener('input', e => {
    const inp = e.target.closest('[data-gname]');
    if (!inp) return;
    const g = findGroup(p, inp.closest('.group').dataset.gid);
    if (!g) return;
    g.name = inp.value;
    p.updatedAt = nowMs();
    persist();
  });

  wrap.addEventListener('keydown', e => {
    if (e.target.matches('[data-gname]') && e.key === 'Enter') {
      e.preventDefault();
      e.target.blur();
    }
    if (e.target.matches('.cap') && e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      const gid = e.target.closest('.group').dataset.gid;
      nudgeCap(p, gid, e.target.dataset.cid, e.key === 'ArrowLeft' ? -1 : 1);
      return;
    }
    if (e.target.matches('.cap') && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      e.target.click();
    }
  });

  bindDrag(p, wrap);
  bindGroupDrag(p, wrap);
}

/* ---------- 拖拽排序 / 跨区域移动 ---------- */
let dragCtx = null;
let dropCtx = null;
let justDragged = 0;

function clearDropMarks() {
  $$('.cap.drop-l,.cap.drop-r').forEach(el => el.classList.remove('drop-l', 'drop-r'));
  $$('.gbody.dragover').forEach(el => el.classList.remove('dragover'));
}

function bindDrag(p, wrap) {
  wrap.addEventListener('dragstart', e => {
    if (e.target.closest('.ghandle')) return;
    const cap = e.target.closest('.cap');
    if (!cap || cap.classList.contains('add')) { e.preventDefault(); return; }
    dragCtx = { gid: cap.closest('.group').dataset.gid, cid: cap.dataset.cid };
    cap.classList.add('dragging');
    try {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', cap.dataset.cid);
    } catch (_) {}
  });

  wrap.addEventListener('dragend', e => {
    const cap = e.target.closest('.cap');
    if (cap) cap.classList.remove('dragging');
    clearDropMarks();
    dragCtx = null;
    dropCtx = null;
    justDragged = nowMs();
  });

  wrap.addEventListener('dragover', e => {
    if (!dragCtx) return;
    const gbody = e.target.closest('[data-gbody]');
    if (!gbody) return;
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'move'; } catch (_) {}
    clearDropMarks();
    const capEl = e.target.closest('.cap:not(.add)');
    if (capEl) {
      const r = capEl.getBoundingClientRect();
      const after = (e.clientX - r.left) > r.width / 2;
      capEl.classList.add(after ? 'drop-r' : 'drop-l');
      dropCtx = { gid: gbody.closest('.group').dataset.gid, beforeCid: capEl.dataset.cid, after: after };
    } else {
      gbody.classList.add('dragover');
      dropCtx = { gid: gbody.closest('.group').dataset.gid, beforeCid: null, after: true };
    }
  });

  wrap.addEventListener('drop', e => {
    if (!dragCtx || !dropCtx) return;
    e.preventDefault();
    const from = dragCtx, to = dropCtx;
    clearDropMarks();
    dragCtx = null; dropCtx = null;
    moveCap(p, from.gid, from.cid, to.gid, to.beforeCid, to.after);
  });
}

/* ---------- 区域拖动排序 ---------- */
let gDrag = null, gDrop = null;

function clearGroupMarks() {
  $$('.group.gdrop-t,.group.gdrop-b').forEach(el => el.classList.remove('gdrop-t', 'gdrop-b'));
}

function bindGroupDrag(p, wrap) {
  wrap.addEventListener('dragstart', e => {
    const h = e.target.closest('.ghandle');
    if (!h) return;
    const g = h.closest('.group');
    gDrag = g.dataset.gid;
    g.classList.add('dragging');
    try {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', gDrag);
      e.dataTransfer.setDragImage(g, 30, 18);
    } catch (_) {}
  });

  wrap.addEventListener('dragend', e => {
    const g = e.target.closest('.group');
    if (g) g.classList.remove('dragging');
    clearGroupMarks();
    gDrag = null;
    gDrop = null;
  });

  wrap.addEventListener('dragover', e => {
    if (!gDrag) return;
    const g = e.target.closest('.group');
    if (!g || g.dataset.gid === gDrag) return;
    e.preventDefault();
    clearGroupMarks();
    const r = g.getBoundingClientRect();
    gDrop = { id: g.dataset.gid, after: e.clientY > r.top + r.height / 2 };
    g.classList.add(gDrop.after ? 'gdrop-b' : 'gdrop-t');
  });

  wrap.addEventListener('drop', e => {
    if (!gDrag || !gDrop) return;
    e.preventDefault();
    const from = p.groups.findIndex(x => x.id === gDrag);
    if (from < 0) return;
    const g = p.groups.splice(from, 1)[0];
    let idx = p.groups.findIndex(x => x.id === gDrop.id);
    if (idx < 0) idx = p.groups.length;
    if (gDrop.after) idx++;
    p.groups.splice(idx, 0, g);
    clearGroupMarks();
    gDrag = null;
    gDrop = null;
    p.updatedAt = nowMs();
    persist(); renderMain();
    toast('区域顺序已更新');
  });
}

function moveCap(p, srcGid, cid, dstGid, beforeCid, after) {
  const src = findGroup(p, srcGid), dst = findGroup(p, dstGid);
  if (!src || !dst) return;
  if (isLinked(src) || isLinked(dst)) {
    if (!(isLinked(src) && isLinked(dst) && src.libId === dst.libId)) {
      toast('跨分组拖动暂不支持混入引用分组，请在当前分组内调整顺序');
      return;
    }
    const cat = getCat(src.libId);
    if (!cat) return;
    const i = cat.caps.findIndex(c => c.id === cid);
    if (i < 0 || beforeCid === cid) return;
    const cap = cat.caps.splice(i, 1)[0];
    let idx = cat.caps.length;
    if (beforeCid) {
      const j = cat.caps.findIndex(c => c.id === beforeCid);
      if (j >= 0) idx = after ? j + 1 : j;
    }
    cat.caps.splice(idx, 0, cap);
    p.updatedAt = nowMs();
    persist(); renderMain();
    toast('顺序已更新，素材库已同步更新');
    return;
  }
  const i = src.caps.findIndex(c => c.id === cid);
  if (i < 0 || beforeCid === cid) return;
  const cap = src.caps.splice(i, 1)[0];
  let idx = dst.caps.length;
  if (beforeCid) {
    const j = dst.caps.findIndex(c => c.id === beforeCid);
    if (j >= 0) idx = after ? j + 1 : j;
  }
  dst.caps.splice(idx, 0, cap);
  p.updatedAt = nowMs();
  persist(); renderMain();
}

/* ============================================================
   7. 增删改
   ============================================================ */
function newPage() {
  const t = nowMs();
  const p = { id: uid(), title: '', createdAt: t, updatedAt: t, splitMode: 'line', draft: '', groups: [] };
  db.pages.unshift(p);
  ui.pageId = p.id;
  persist(); renderSidebar(); renderMain();
  const ti = $('#titleInput');
  if (ti) ti.focus();
}

/* 把一段文字按当前拆分方式切成若干区域 */
function autoGroupName(text, i) {
  const head = String(text).split(/[，。：；、！？,.:;!?\n]/)[0].trim();
  const s = (head || String(text).trim()).slice(0, 14);
  return s || ('区域 ' + (i + 1));
}

/* 把草稿按当前拆分方式切成区域（只改数据） */
function splitDraftToGroups(p) {
  const segs = splitOutput(p.draft || '', p.splitMode || 'line');
  if (!segs.length) return 0;
  p.groups = segs.map((t, i) => ({
    id: uid(), name: autoGroupName(t, i), color: '',
    caps: [{ id: uid(), text: t, on: true }]
  }));
  // 颜色要等 groups 挂上去之后再取，否则会取到同一个
  p.groups.forEach(g => { g.color = pickFreeColor(); });
  p.draft = '';
  p.updatedAt = nowMs();
  return segs.length;
}

function doSplit(p) {
  const n = splitDraftToGroups(p);
  if (!n) { toast('还没有内容，先在上面写点东西'); return 0; }
  persist(); renderSidebar(); renderMain();
  toast('已分成 ' + n + ' 个区域');
  return n;
}

/* 草稿态直接链接胶囊库：先把文字分成区域，再追加链接区域 */
function linkFromDraft(p) {
  let n = 0;
  if (!p.groups.length && (p.draft || '').trim()) n = splitDraftToGroups(p);
  persist(); renderSidebar(); renderMain();
  openCatPicker(p);
  if (n) toast('先把文字分成了 ' + n + ' 个区域');
}

async function resplit(p) {
  const out = buildOutput(p);
  if (!out.trim()) { toast('结果预览是空的'); return; }
  const ok = await confirmDialog('撤销分区',
    '现在的 ' + p.groups.length + ' 个区域（含名字、颜色、熄灭状态）会全部取消，文字回到上面的编辑框，你可以重新分割。<br><br>' +
    '片段文字不会丢。',
    '撤销分区', true);
  if (!ok) return;
  pushUndo('撤销分区');
  p.draft = out;
  p.groups = [];
  p.updatedAt = nowMs();
  persist(); renderSidebar(); renderMain();
  toast('已回到整段编辑，可以重新分割');
}

function addGroup(p) {
  const g = mkGroup('新区域', [], pickFreeColor());
  p.groups.push(g);
  p.updatedAt = nowMs();
  persist(); renderSidebar(); renderMain();
  const sec = document.querySelector('.group[data-gid="' + g.id + '"]');
  if (sec) {
    sec.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const inp = sec.querySelector('[data-gname]');
    if (inp) { inp.focus(); inp.select(); }
  }
}

/* 普通区域 → 存成胶囊库分类，并自动把两者链接起来 */
function saveGroupToLibrary(p, g) {
  if (isLinked(g)) return;
  const caps = capsOf(g);
  if (!caps.length) { toast('这个分组还没有片段'); return; }
  pushUndo('存为素材库分类');

  const cat = { id: uid(), name: groupName(g), color: g.color, caps: [] };
  db.library.push(cat);

  const map = {};
  const usedSibs = [];
  g.caps.forEach(c => {
    const id = uid();
    map[c.id] = id;
    const col = pickCapColor(cat.color, usedSibs);
    usedSibs.push(col);
    cat.caps.push({ id: id, text: c.text, color: col });
  });
  g.off = g.caps.filter(c => !c.on).map(c => map[c.id]);
  g.fold = g.caps.filter(c => c.folded).map(c => map[c.id]);
  g.libId = cat.id;
  g.caps = [];
  p.updatedAt = nowMs();

  persist(); renderSidebar(); renderMain();
  toast('已存为「' + cat.name + '」并链接');
}

function groupMenu(anchor, p, g) {
  const i = p.groups.indexOf(g);
  const linked = isLinked(g);
  const caps = capsOf(g);
  const items = [
    { label: '全部点亮', fn: () => { setAllCaps(g, true); persist(); renderMain(); } },
    { label: '全部熄灭', fn: () => { setAllCaps(g, false); persist(); renderMain(); } },
    { sep: true },
    { label: '上移区域', fn: () => { if (i > 0) { p.groups.splice(i, 1); p.groups.splice(i - 1, 0, g); persist(); renderMain(); } } },
    { label: '下移区域', fn: () => { if (i < p.groups.length - 1) { p.groups.splice(i, 1); p.groups.splice(i + 1, 0, g); persist(); renderMain(); } } },
    { sep: true }
  ];
  if (linked) {
    items.push({ label: '去素材库编辑这个分类', fn: () => { ui.catId = g.libId; switchTab('library'); } });
    items.push({ label: '取消引用', danger: true, fn: async () => {
      const ok = await confirmDialog('取消引用', '把这个分组从当前拼装移除？素材库里的分类和内容不受影响。', '取消引用', true);
      if (!ok) return;
      pushUndo('取消链接');
      p.groups.splice(i, 1);
      persist(); renderMain();
      toast('已取消链接', { label: '撤销', fn: undoLast });
    } });
  } else {
    items.push({ label: '存为素材库分类并引用', fn: () => saveGroupToLibrary(p, g) });
    items.push({ label: '清空这个分组', danger: true, fn: async () => {
      if (!caps.length) { toast('这个分组已经是空的'); return; }
      const ok = await confirmDialog('清空分组', '删除「' + esc(groupName(g)) + '」里的 ' + caps.length + ' 个片段？', '清空', true);
      if (!ok) return;
      pushUndo('清空区域');
      g.caps = [];
      persist(); renderMain();
      toast('已清空', { label: '撤销', fn: undoLast });
    } });
    items.push({ label: '删除这个区域', danger: true, fn: async () => {
      if (p.groups.length <= 1) { toast('至少保留一个区域'); return; }
      const ok = await confirmDialog('删除分组', '删除「' + esc(groupName(g)) + '」及里面的 ' + caps.length + ' 个片段？', '删除', true);
      if (!ok) return;
      pushUndo('删除区域');
      p.groups.splice(i, 1);
      persist(); renderMain();
      toast('已删除区域', { label: '撤销', fn: undoLast });
    } });
  }
  showMenu(anchor, items);
}

function openCapEditor(p, gid, cid, isNew) {
  const g = findGroup(p, gid);
  if (!g) return;
  const caps = capsOf(g);
  const cap = cid ? caps.find(c => c.id === cid) : null;
  if (cid && !cap) return;
  const linked = isLinked(g);
  const cat = linked ? getCat(g.libId) : null;

  openModal({
    title: (isNew ? '新建片段 · ' : '编辑片段 · ') + groupName(g),
    body:
      '<div class="field" style="margin-bottom:8px">' +
        '<textarea class="textarea" id="capText" style="min-height:190px" placeholder="写一段提示词片段，比如：语气轻松，不夸张、不用感叹号">' +
          esc(cap ? cap.text : '') +
        '</textarea>' +
        '<div class="desc">' + (linked
          ? '这个分组引用了素材库分类「' + esc(cat ? cat.name : '') + '」，修改后会同步到所有引用它的拼装。'
          : '这段文字会整段拼进结果预览。') + '　⌘/Ctrl + Enter 保存。</div>' +
      '</div>' +
      (cap ? '<label class="checkline" style="margin-top:4px"><input type="checkbox" id="capOn"' + (cap.on ? ' checked' : '') + '>保存后保持点亮</label>' : ''),
    footer: (linked
        ? '<div class="spacer"></div>'
        : '<button class="btn" id="capLink" title="加入素材库，之后多处同步">引用到素材库</button><div class="spacer"></div>') +
      '<button class="btn" id="capCancel">取消</button>' +
      '<button class="btn primary" id="capSave">保存</button>',
    onMount: (el, close) => {
      const ta = el.querySelector('#capText');
      const onBox = el.querySelector('#capOn');
      setTimeout(() => { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 50);

      const linkBtn = el.querySelector('#capLink');
      if (linkBtn) {
        linkBtn.onclick = () => {
          const text = ta.value.replace(/\s+$/g, '');
          if (!text.trim()) { toast('先写点内容再链接'); return; }
          openCatPickerSingle('把这段链接到哪个分类', catId => {
            const cat = getCat(catId);
            if (!cat) return;
            const lid = uid();
            cat.caps.push({ id: lid, text: text, color: pickCapColor(cat.color, cat.caps.map(x => x.color)) });
            if (cap) {
              const real = g.caps.find(x => x.id === cap.id);
              if (real) { real.ref = { catId: catId, capId: lid }; real.text = ''; }
            } else {
              g.caps.push({ id: uid(), on: true, ref: { catId: catId, capId: lid } });
            }
            p.updatedAt = nowMs();
            persist(); renderMain(); close();
            toast('已加入「' + cat.name + '」并链接');
          });
        };
      }

      const save = () => {
        const text = ta.value.replace(/\s+$/g, '');
        if (!text.trim()) {
          if (cap) {
            removeCap(g, cap.id);
            persist(); renderMain(); close();
            toast('空片段已删除');
          } else {
            close();
          }
          return;
        }
        if (cap) {
          setCapText(g, cap.id, text);
          if (onBox) {
            const now = capsOf(g).find(c => c.id === cap.id);
            if (now && now.on !== onBox.checked) toggleCapOn(g, cap.id);
          }
        } else {
          addCap(g, text);
        }
        p.updatedAt = nowMs();
        persist(); renderMain(); close();
      };

      el.querySelector('#capCancel').onclick = close;
      el.querySelector('#capSave').onclick = save;
      ta.addEventListener('keydown', e => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); save(); }
      });
    }
  });
}

function deleteCap(p, gid, cid) {
  const g = findGroup(p, gid);
  if (!g) return;
  const cap = capsOf(g).find(c => c.id === cid);
  if (!cap) return;
  const preview = cap.text.replace(/\s+/g, ' ').slice(0, 40);
  const linked = isLinked(g);
  confirmDialog('删除片段',
    '确定删除「' + esc(preview) + (cap.text.length > 40 ? '…' : '') + '」？' +
    (linked ? '<br><br><b style="color:var(--danger)">这个分组引用了素材库，删除会同步移除素材库里的这一条。</b>' : ''),
    '删除', true)
    .then(ok => {
      if (!ok) return;
      pushUndo('删除片段');
      removeCap(g, cid);
      p.updatedAt = nowMs();
      persist(); renderMain();
      toast('已删除', { label: '撤销', fn: undoLast });
    });
}

function duplicatePage(p) {
  const copy = JSON.parse(JSON.stringify(p));
  copy.id = uid();
  copy.title = (p.title || '未命名') + ' 副本';
  copy.createdAt = copy.updatedAt = nowMs();
  copy.groups.forEach(g => { g.id = uid(); g.caps.forEach(c => c.id = uid()); });
  db.pages.unshift(copy);
  persist();
  ui.pageId = copy.id;
  renderSidebar(); renderMain();
  toast('已复制为新页面');
}

async function deletePage(p) {
  const ok = await confirmDialog('删除拼装',
    '确定删除「' + esc(p.title || '未命名拼装') + '」？<br>里面的 ' + p.groups.length + ' 个分组和所有片段会一起删除。',
    '删除', true);
  if (!ok) return;
  pushUndo('删除拼装');
  const idx = db.pages.findIndex(x => x.id === p.id);
  db.pages.splice(idx, 1);
  ui.pageId = db.pages.length ? db.pages[Math.min(idx, db.pages.length - 1)].id : null;
  persist(); renderSidebar(); renderMain();
  toast('已删除拼装', { label: '撤销', fn: undoLast });
}

/* ============================================================
   8. 复制 / 导入 / 导出
   ============================================================ */
function copyText(text, okMsg) {
  const done = () => toast(okMsg || '已复制');
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}
function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); done(); }
  catch (e) { toast('复制失败，请手动选中复制'); }
  ta.remove();
}

function download(filename, content, mime) {
  const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

function exportAll() {
  db.settings.lastExportAt = nowMs();
  persistNow();
  updateBackupHint();
  download('prompt-composer-' + new Date().toISOString().slice(0, 10) + '.json',
    JSON.stringify(db, null, 2), 'application/json');
  toast('已导出全部数据');
}

function exportMarkdown(p) {
  let md = '# ' + (p.title || '未命名拼装') + '\n\n';
  if (!p.groups.length) {
    md += (p.draft || '') + '\n';
  } else {
    p.groups.forEach(g => {
      md += '## ' + groupName(g) + (isLinked(g) ? '（素材库）' : '') + '\n\n';
      capsOf(g).forEach(c => { md += '- [' + (c.on ? 'x' : ' ') + '] ' + c.text.replace(/\n/g, '\n  ') + '\n'; });
      md += '\n';
    });
    md += '---\n\n## 生成结果\n\n' + buildOutput(p) + '\n';
  }
  download((p.title || 'prompt').replace(/[\\/:*?"<>|]/g, '_') + '.md', md, 'text/markdown;charset=utf-8');
  toast('已导出 Markdown');
}

function openImport() {
  openModal({
    title: '导入提示词',
    cls: 'tall',
    body:
      '<div class="field"><label>页面标题</label>' +
        '<input class="input" id="impTitle" placeholder="例如：小红书文案">' +
      '</div>' +
      '<div class="field">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">' +
          '<label style="margin:0">把记事本里的内容整段粘进来</label>' +
          '<button class="btn sm" id="impFile">从文件读取</button>' +
          '<input type="file" id="impFileInput" accept=".txt,.md,.markdown,.json,text/plain,application/json" style="display:none">' +
        '</div>' +
        '<textarea class="textarea" id="impText" style="min-height:180px" placeholder="你是资深文案&#10;请写一段卖点介绍&#10;要求简洁有力，突出性价比&#10;输出 3 个版本"></textarea>' +
        '<div class="desc">导入后是一段草稿，点「分割成区域」才会按行切成区域。也可以把 .txt / .md 文件拖进这个窗口。</div>' +
      '</div>' +
      '<div class="field"><label>预览</label><div id="impPreview"></div></div>',
    footer: '<div class="spacer"></div><button class="btn" id="impCancel">取消</button>' +
      '<button class="btn primary" id="impOk">导入</button>',
    onMount: (el, close) => {
      const ta = el.querySelector('#impText');
      const prev = el.querySelector('#impPreview');
      const titleIn = el.querySelector('#impTitle');

      const parts = () => splitOutput(ta.value, 'line');

      const update = () => {
        const ps = parts();
        if (!ps.length) { prev.innerHTML = '<div class="center-note" style="padding:12px">还没有内容</div>'; return; }
        let html = '<div class="mcount">将分成 <b>' + ps.length + '</b> 个区域</div><div class="matchlist">';
        ps.slice(0, 14).forEach((t, i) => {
          html += '<div class="matchrow"><span style="color:var(--muted);font-size:10px;margin-right:6px">' + (i + 1) + '</span>' +
            esc(t.replace(/\s+/g, ' ').slice(0, 100)) + (t.length > 100 ? '…' : '') + '</div>';
        });
        if (ps.length > 14) html += '<div class="matchrow" style="color:var(--muted)">…还有 ' + (ps.length - 14) + ' 个</div>';
        prev.innerHTML = html + '</div>';
      };

      ta.addEventListener('input', update);
      el.querySelector('#impCancel').onclick = close;
      el.querySelector('#impFile').onclick = () => el.querySelector('#impFileInput').click();
      const take = f => {
        if (!f) return;
        if (/\.json$/i.test(f.name) || /json/.test(f.type)) {
          close();
          setTimeout(openBackupImport, 180);
          return;
        }
        readFile(f, txt => {
          ta.value = txt;
          if (!titleIn.value) titleIn.value = f.name.replace(/\.(txt|md|markdown)$/i, '');
          update();
        });
      };
      el.querySelector('#impFileInput').onchange = e => { take(e.target.files[0]); e.target.value = ''; };
      el.addEventListener('dragover', e => e.preventDefault());
      el.addEventListener('drop', e => {
        e.preventDefault();
        take(e.dataTransfer.files && e.dataTransfer.files[0]);
      });

      el.querySelector('#impOk').onclick = () => {
        const text = ta.value.replace(/\r\n/g, '\n').trim();
        if (!text) { toast('没有可导入的内容'); return; }
        const t = nowMs();
        const p = {
          id: uid(),
          title: titleIn.value.trim() || '导入的页面',
          createdAt: t, updatedAt: t, splitMode: 'line',
          draft: text, groups: []
        };
        db.pages.unshift(p);
        persist(); close();
        ui.pageId = p.id;
        if (ui.tab !== 'compose') switchTab('compose');
        else { renderSidebar(); renderMain(); }
        toast('已导入，点「分割成区域」切成 ' + splitOutput(text, 'line').length + ' 个区域');
      };

      update();
      setTimeout(() => ta.focus(), 60);
    }
  });
}

function readFile(file, cb) {
  const r = new FileReader();
  r.onload = () => cb(String(r.result || ''));
  r.readAsText(file, 'utf-8');
}

/* 把老版本导出的 JSON 规整成当前结构（兼容最早 {prompts:[{versions}]} 的格式） */
function normalizeBackup(src) {
  if (!src || typeof src !== 'object' || Array.isArray(src)) throw new Error('不是有效的备份文件');
  let data = src;
  if (!Array.isArray(data.pages) && Array.isArray(data.prompts)) {
    const pages = data.prompts.map(p => {
      const vs = Array.isArray(p.versions) ? p.versions : [];
      const latest = vs.length ? vs[vs.length - 1] : { content: '' };
      return {
        id: uid(), title: p.title || '未命名页面',
        createdAt: p.createdAt || nowMs(), updatedAt: p.updatedAt || nowMs(),
        splitMode: 'line', draft: String(latest.content || ''), groups: []
      };
    });
    data = { pages: pages, library: [], settings: data.settings || {} };
  }
  if (!Array.isArray(data.pages)) throw new Error('备份里没有找到拼装数据');
  const hadPresets = Array.isArray(data.presets);
  if (!hadPresets) data.presets = [];
  if (!Array.isArray(data.library)) data.library = [];
  if (!data.settings || typeof data.settings !== 'object') data.settings = {};
  if (!hadPresets) data.settings.presetsMigrated = false;
  return data;
}

/* 合并：全部重新分配 ID，同时把区域和胶囊的引用一起改掉，避免和现有数据撞 ID */
function mergeBackup(data) {
  const catMap = {}, capMap = {};
  data.library.forEach(c => {
    const oldCat = c.id || uid();
    const newCat = uid();
    catMap[oldCat] = newCat;
    c.id = newCat;
    if (!Array.isArray(c.caps)) c.caps = [];
    c.caps.forEach(cap => {
      const oldCap = cap.id || uid();
      const newCap = uid();
      capMap[oldCap] = newCap;
      cap.id = newCap;
    });
    db.library.push(c);
  });
  const firstPage = data.pages[0] || null;
  data.pages.forEach(p => {
    p.id = uid();
    if (!Array.isArray(p.groups)) p.groups = [];
    p.groups.forEach(g => {
      g.id = uid();
      if (g.libId) {
        g.libId = catMap[g.libId] || g.libId;
        g.off = Array.isArray(g.off) ? g.off.map(id => capMap[id] || id) : [];
        g.fold = Array.isArray(g.fold) ? g.fold.map(id => capMap[id] || id) : [];
        g.caps = [];
      } else {
        if (!Array.isArray(g.caps)) g.caps = [];
        g.caps.forEach(c => {
          c.id = uid();
          if (c.ref) {
            c.ref = {
              catId: catMap[c.ref.catId] || c.ref.catId,
              capId: capMap[c.ref.capId] || c.ref.capId
            };
          }
        });
      }
    });
    db.pages.push(p);
  });
  const mergedPresets = (data.presets || []).slice();
  if (!mergedPresets.length && data.settings && data.settings.presetsMigrated === false) {
    data.pages.forEach(p => {
      const pr = snapshotPageToPreset(p);
      if (pr) mergedPresets.push(pr);
    });
  }
  mergedPresets.forEach(pr => {
    pr.id = uid();
    db.presets.push(pr);
  });
  return firstPage;
}

function applyBackup(data, mode) {
  let pageId = null;
  if (mode === 'replace') {
    try { localStorage.setItem(BACKUP_KEY, JSON.stringify(db)); } catch (_) {}
    db = data;
    normalize();
    pageId = db.pages.length ? db.pages[0].id : null;
    ui.presetId = db.presets.length ? db.presets[0].id : null;
    ui.catId = db.library.length ? db.library[0].id : null;
    const theme = data.settings.theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    db.settings.theme = theme;
    applyColorStyleAttr(db.settings.colorStyle);
    applyZoom(db.settings.zoom, true);
    const tab = data.settings.tab;
    ui.tab = (tab === 'compose' || tab === 'home' || tab === 'library') ? tab : 'home';
  } else {
    const first = mergeBackup(data);
    normalize();
    pageId = first ? first.id : ui.pageId;
    if (!getPreset(ui.presetId) && db.presets.length) ui.presetId = db.presets[0].id;
    ui.tab = 'home';
  }
  if (!getPage(pageId)) pageId = db.pages.length ? db.pages[0].id : null;
  ui.pageId = pageId;
  ui.presetEdit = false;
  ui.tagAdding = false;
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === ui.tab));
  $('#btnNew').textContent = tabNewBtnText(ui.tab);
  persistNow();
  renderSidebar();
  renderMain();
  return mode;
}

function openBackupImport() {
  openModal({
    title: '恢复备份数据',
    cls: 'tall',
    body:
      '<div class="field">' +
        '<div id="bkDrop" style="border:1px dashed var(--border-strong);border-radius:12px;padding:22px 14px;text-align:center;color:var(--text-2);font-size:12.5px;line-height:1.8;cursor:pointer">' +
          '<div style="font-size:26px;margin-bottom:4px">📂</div>' +
          '点击选择 .json 备份文件，或直接把文件拖到这里' +
        '</div>' +
        '<input type="file" id="bkFile" accept=".json,application/json" style="display:none">' +
      '</div>' +
      '<div class="field" id="bkInfo" style="display:none"></div>' +
      '<div class="field" id="bkMode" style="display:none">' +
        '<label>导入方式</label>' +
        '<label style="display:flex;gap:8px;align-items:flex-start;margin-bottom:8px;font-size:12.5px;color:var(--text-2);line-height:1.6">' +
          '<input type="radio" name="bkmode" value="merge" checked style="margin-top:3px">' +
          '<span><b style="color:var(--text)">合并到现有数据</b><br>保留当前的模板、拼装和分类，备份里的内容追加进来（自动避开 ID 冲突）</span></label>' +
        '<label style="display:flex;gap:8px;align-items:flex-start;font-size:12.5px;color:var(--text-2);line-height:1.6">' +
          '<input type="radio" name="bkmode" value="replace" style="margin-top:3px">' +
          '<span><b style="color:var(--text)">覆盖现有数据</b><br>完全恢复成备份时的样子，覆盖前会自动在浏览器里留一份当前数据</span></label>' +
      '</div>',
    footer: '<div class="spacer"></div><button class="btn" id="bkCancel">取消</button>' +
      '<button class="btn primary" id="bkOk" disabled>恢复</button>',
    onMount: (el, close) => {
      let data = null;
      const info = el.querySelector('#bkInfo');
      const modeBox = el.querySelector('#bkMode');
      const ok = el.querySelector('#bkOk');
      el.querySelector('#bkCancel').onclick = close;

      const loadText = txt => {
        try {
          const parsed = normalizeBackup(JSON.parse(txt));
          if (!parsed.pages.length && !parsed.library.length) throw new Error('备份里没有内容');
          data = parsed;
          const caps = parsed.library.reduce((n, c) => n + (Array.isArray(c.caps) ? c.caps.length : 0), 0);
          const pcount = Array.isArray(parsed.presets) ? parsed.presets.length : 0;
          const names = parsed.pages.slice(0, 6).map(p => p.title || '未命名拼装').join('、');
          info.innerHTML =
            '<label>备份内容</label>' +
            '<div style="font-size:13px;color:var(--text)"><b>' + pcount + '</b> 个模板 · <b>' + parsed.pages.length + '</b> 个拼装 · <b>' +
              parsed.library.length + '</b> 个素材分类 · <b>' + caps + '</b> 个素材片段</div>' +
            (names ? '<div class="desc">拼装：' + esc(names) + (parsed.pages.length > 6 ? ' …' : '') + '</div>' : '');
          info.style.display = '';
          modeBox.style.display = '';
          ok.disabled = false;
        } catch (e) {
          data = null;
          info.innerHTML = '<label>读取失败</label><div class="desc" style="color:var(--danger)">' + esc(e.message || '文件格式不对') + '</div>';
          info.style.display = '';
          modeBox.style.display = 'none';
          ok.disabled = true;
        }
      };

      const pick = f => {
        if (!f) return;
        if (!/\.json$/i.test(f.name) && !/json/.test(f.type)) {
          toast('请选择 .json 备份文件');
          return;
        }
        readFile(f, loadText);
      };

      const drop = el.querySelector('#bkDrop');
      drop.onclick = () => el.querySelector('#bkFile').click();
      el.querySelector('#bkFile').onchange = e => { pick(e.target.files[0]); e.target.value = ''; };
      drop.addEventListener('dragover', e => { e.preventDefault(); drop.style.opacity = '.6'; });
      drop.addEventListener('dragleave', () => { drop.style.opacity = ''; });
      drop.addEventListener('drop', e => {
        e.preventDefault();
        drop.style.opacity = '';
        pick(e.dataTransfer.files && e.dataTransfer.files[0]);
      });

      ok.onclick = async () => {
        if (!data) return;
        const checked = el.querySelector('input[name=bkmode]:checked');
        const mode = checked ? checked.value : 'merge';
        if (mode === 'replace') {
          const yes = await confirmDialog('确认覆盖',
            '当前数据会被备份里的 ' + data.pages.length + ' 个拼装替换。<br>现有数据会先存一份在浏览器里，确认继续吗？',
            '覆盖并恢复', true);
          if (!yes) return;
        }
        applyBackup(data, mode);
        close();
        toast(mode === 'replace' ? '已恢复备份数据' : '已合并备份数据');
      };
    }
  });
}

/* ============================================================
   9. 批量替换（当前页所有胶囊）
   ============================================================ */
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function buildRegex(q, o) {
  let src = o.regex ? q : escapeRe(q);
  if (!o.regex && o.whole && /^[\x00-\x7F\s]+$/.test(q)) src = '\\b' + src + '\\b';
  return new RegExp(src, 'g' + (o.caseSensitive ? '' : 'i'));
}
function collectMatches(text, re) {
  const out = [];
  re.lastIndex = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m[0] === '') { re.lastIndex++; continue; }
    out.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
    if (out.length > 3000) break;
  }
  return out;
}
function replaceAllIn(text, re, repl, isRegex) {
  const r = isRegex ? repl : repl.replace(/\$/g, '$$$$');
  re.lastIndex = 0;
  return text.replace(re, r);
}

function openReplace(p) {
  const sel = (() => {
    const s = window.getSelection();
    const t = s ? s.toString().trim() : '';
    return t && t.length < 60 ? t : '';
  })();

  openModal({
    title: '批量替换文字',
    body:
      '<div class="field"><label>查找</label>' +
        '<input class="input" id="rFind" placeholder="要替换的词" value="' + esc(sel) + '">' +
      '</div>' +
      '<div class="field"><label>替换为</label>' +
        '<input class="input" id="rRepl" placeholder="留空表示删除">' +
      '</div>' +
      '<div class="checks">' +
        '<label class="checkline"><input type="checkbox" id="rCase">区分大小写</label>' +
        '<label class="checkline"><input type="checkbox" id="rRegex">正则表达式</label>' +
        '<label class="checkline"><input type="checkbox" id="rWhole">整词匹配（英文）</label>' +
      '</div>' +
      '<div class="field" style="margin-top:14px"><label>预览</label><div id="rPreview"></div></div>' +
      '<div class="warnbox">只替换当前拼装里所有分组的片段文字，包括已关闭的。</div>',
    footer: '<span id="rHint" style="font-size:11px;color:var(--muted)"></span><div class="spacer"></div>' +
      '<button class="btn" id="rCancel">取消</button>' +
      '<button class="btn primary" id="rApply" disabled>全部替换</button>',
    onMount: (el, close) => {
      const fFind = el.querySelector('#rFind');
      const fRepl = el.querySelector('#rRepl');
      const cCase = el.querySelector('#rCase');
      const cRegex = el.querySelector('#rRegex');
      const cWhole = el.querySelector('#rWhole');
      const prev = el.querySelector('#rPreview');
      const applyBtn = el.querySelector('#rApply');
      const hint = el.querySelector('#rHint');
      const opts = () => ({ caseSensitive: cCase.checked, regex: cRegex.checked, whole: cWhole.checked });
      let lastRe = null;

      const update = () => {
        const q = fFind.value;
        applyBtn.disabled = true; lastRe = null; hint.textContent = '';
        if (!q) { prev.innerHTML = '<div class="center-note" style="padding:12px">输入要查找的内容</div>'; return; }
        let re;
        try { re = buildRegex(q, opts()); }
        catch (err) { prev.innerHTML = '<div class="warnbox">正则表达式无效：' + esc(err.message) + '</div>'; return; }
        lastRe = re;

        let total = 0;
        const samples = [];
        p.groups.forEach(g => capsOf(g).forEach(c => {
          const ms = collectMatches(c.text, re);
          total += ms.length;
          ms.slice(0, 3).forEach(mm => {
            if (samples.length >= 24) return;
            const s = Math.max(0, mm.start - 22), e2 = Math.min(c.text.length, mm.end + 22);
            samples.push({
              g: groupName(g),
              before: (s > 0 ? '…' : '') + c.text.slice(s, mm.start),
              hit: mm.text,
              after: c.text.slice(mm.end, e2) + (e2 < c.text.length ? '…' : '')
            });
          });
        }));

        hint.textContent = total ? '共 ' + total + ' 处' : '没有找到匹配';
        applyBtn.disabled = total === 0;
        if (!total) { prev.innerHTML = '<div class="center-note" style="padding:12px">没有匹配项</div>'; return; }
        prev.innerHTML = '<div class="mcount">找到 <b>' + total + '</b> 处' +
          (samples.length < total ? '<span style="color:var(--muted)">（预览前 ' + samples.length + ' 处）</span>' : '') +
          '</div><div class="matchlist">' + samples.map(s =>
            '<div class="matchrow"><span style="color:var(--muted);font-size:10px;margin-right:6px">' + esc(s.g) + '</span>' +
            esc(s.before) + '<mark>' + esc(s.hit) + '</mark>' + esc(s.after) + '</div>').join('') + '</div>';
      };

      [fFind, fRepl].forEach(i => i.addEventListener('input', update));
      [cCase, cRegex, cWhole].forEach(c => c.addEventListener('change', update));
      el.querySelector('#rCancel').onclick = close;

      applyBtn.onclick = () => {
        if (!lastRe) return;
        pushUndo('批量替换');
        let n = 0;
        p.groups.forEach(g => capsOf(g).forEach(c => {
          const before = c.text;
          const after = replaceAllIn(before, lastRe, fRepl.value, cRegex.checked);
          if (after !== before) {
            n += collectMatches(before, lastRe).length;
            setCapText(g, c.id, after);
          }
        }));
        p.updatedAt = nowMs();
        persist(); renderSidebar(); renderMain(); close();
        toast('已替换 ' + n + ' 处', { label: '撤销', fn: undoLast });
      };

      update();
      setTimeout(() => fFind.focus(), 60);
    }
  });
}

/* ============================================================
   10. 主题 / 缩放 / 说明
   ============================================================ */
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  db.settings.theme = t;
  persistNow();
}

function applyColorStyleAttr(styleId) {
  const id = COLOR_STYLES[styleId] ? styleId : 'vibrant';
  document.documentElement.setAttribute('data-cstyle', id);
  return id;
}

function setColorStyle(styleId) {
  const id = applyColorStyleAttr(styleId);
  if (db.settings.colorStyle === id) return;
  db.settings.colorStyle = id;
  const swatches = allSwatches();
  const isMono = id === 'business';
  const usedGroups = new Set();
  const oldToNew = new Map();
  let presetIdx = 0;

  const assignGroupColor = oldC => {
    const nc = farColorFrom(usedGroups, swatches, isMono);
    usedGroups.add(nc);
    if (oldC && !oldToNew.has(oldC)) oldToNew.set(oldC, nc);
    return nc;
  };

  db.library.forEach(cat => {
    const oldCatC = cat.color;
    cat.color = assignGroupColor(oldCatC);
    const seenCap = new Set();
    cat.caps.forEach(c => {
      const oldCapC = c.color;
      c.color = pickCapColor(cat.color, seenCap);
      seenCap.add(c.color);
      if (oldCapC && !oldToNew.has(oldCapC)) oldToNew.set(oldCapC, c.color);
    });
  });

  db.pages.forEach(p => p.groups.forEach(g => {
    if (g.libId) return;
    const oldGC = g.color;
    g.color = assignGroupColor(oldGC);
    harmonizeGroupCaps(g.color, g.caps, true, true);
    if (oldGC && !oldToNew.has(oldGC)) oldToNew.set(oldGC, g.color);
    g.caps.forEach(c => {
      if (!c.ref && c.color && !oldToNew.has(c.color)) oldToNew.set(c.color, c.color);
    });
  }));

  db.presets.forEach(pr => {
    const pal = currentPalette();
    (pr.lines || []).forEach((l, i) => {
      if (l.color && oldToNew.has(l.color)) l.color = oldToNew.get(l.color);
      else l.color = pal[presetIdx++ % pal.length];
    });
  });

  db.settings.colorHarmonized = true;
  persistNow();
  renderSidebar();
  renderMain();
  toast('已切换为「' + COLOR_STYLES[id].name + '」颜色风格');
}

function applyZoom(val, skipPersist) {
  const z = snapZoom(val);
  document.documentElement.style.setProperty('--page-zoom', String(z / 100));
  const fz = z >= 100 ? Math.min(1.65, z / 100) : 1;
  document.documentElement.style.setProperty('--float-zoom', String(fz));
  const bzMap = { 75: 1, 100: 1, 125: 1.12, 150: 1.22, 175: 1.30, 200: 1.36 };
  const bz = bzMap[z] || 1;
  document.documentElement.style.setProperty('--bar-zoom', String(bz));
  document.documentElement.style.setProperty('--tip-zoom', String(fz));
  const r = $('#zoomRange'), v = $('#zoomVal');
  if (r) r.value = String(z);
  if (v) v.textContent = z + '%';
  db.settings.zoom = z;
  if (!skipPersist) persist();
  autosizeOutput();
  onEditorScroll();
  syncFloatBar();
  return z;
}

/* 可缩放悬停提示气泡：接管所有 title，字号随 --tip-zoom 等比放大 */
function initSmartTooltips() {
  if (!document || !document.createElement || !document.body || !document.body.appendChild) return;
  let tipEl = null;
  let curTarget = null;
  let showTimer = null;

  const ensureEl = () => {
    if (!tipEl) {
      tipEl = document.createElement('div');
      tipEl.className = 'app-tip';
      tipEl.setAttribute('role', 'tooltip');
      document.body.appendChild(tipEl);
    }
    return tipEl;
  };
  const hide = () => {
    clearTimeout(showTimer);
    curTarget = null;
    if (tipEl) tipEl.classList.remove('show');
  };
  const place = (target, el) => {
    const r = target.getBoundingClientRect();
    const tr = el.getBoundingClientRect();
    const vw = window.innerWidth || 1200;
    const vh = window.innerHeight || 800;
    let left = r.left + r.width / 2 - tr.width / 2;
    left = Math.max(8, Math.min(vw - tr.width - 8, left));
    let top = r.bottom + 8;
    if (top + tr.height > vh - 8 && r.top - tr.height - 8 > 8) {
      top = r.top - tr.height - 8;
    }
    el.style.left = Math.round(left) + 'px';
    el.style.top = Math.round(top) + 'px';
  };
  const findTipTarget = node => {
    let el = node;
    while (el && el !== document.body && el !== document) {
      if (el.getAttribute) {
        const t = el.getAttribute('title');
        if (t && t.trim()) {
          el.setAttribute('data-tip', t);
          if (el.removeAttribute) el.removeAttribute('title');
          return el;
        }
        const dt = el.getAttribute('data-tip');
        if (dt && dt.trim()) return el;
      }
      el = el.parentElement || el.parentNode;
    }
    return null;
  };

  document.addEventListener('pointerover', e => {
    const t = findTipTarget(e.target);
    if (!t) { hide(); return; }
    if (t === curTarget) return;
    hide();
    curTarget = t;
    showTimer = setTimeout(() => {
      if (curTarget !== t) return;
      const text = t.getAttribute('data-tip');
      if (!text) return;
      const el = ensureEl();
      el.textContent = text;
      el.classList.add('show');
      place(t, el);
    }, 220);
  }, true);
  document.addEventListener('pointerout', e => {
    if (!curTarget) return;
    const rel = e.relatedTarget;
    if (rel && curTarget.contains && curTarget.contains(rel)) return;
    hide();
  }, true);
  document.addEventListener('pointerdown', hide, true);
  document.addEventListener('scroll', hide, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); }, true);
}

function bindZoom() {
  const range = $('#zoomRange');
  const valBtn = $('#zoomVal');
  const ctrl = $('#zoomCtrl');
  if (!range || !valBtn) return;

  range.addEventListener('input', () => applyZoom(Number(range.value)));
  range.addEventListener('change', () => applyZoom(Number(range.value)));

  let dragging = false, startX = 0, startIdx = 1, moved = false;
  valBtn.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startIdx = Math.max(0, ZOOM_STEPS.indexOf(snapZoom(db.settings.zoom)));
    e.preventDefault();
  });
  document.addEventListener('mousemove', e => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4) moved = true;
    const stepShift = Math.round(dx / 18);
    const nextIdx = Math.max(0, Math.min(ZOOM_STEPS.length - 1, startIdx + stepShift));
    const next = ZOOM_STEPS[nextIdx];
    if (next !== db.settings.zoom) applyZoom(next);
  });
  document.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    if (!moved && db.settings.zoom !== 100) {
      applyZoom(100);
      toast('页面比例已重置为 100%');
    }
  });

  if (ctrl) {
    ctrl.addEventListener('wheel', e => {
      e.preventDefault();
      const idx = Math.max(0, ZOOM_STEPS.indexOf(snapZoom(db.settings.zoom)));
      const dir = e.deltaY < 0 || e.deltaX > 0 ? 1 : -1;
      const next = ZOOM_STEPS[Math.max(0, Math.min(ZOOM_STEPS.length - 1, idx + dir))];
      if (next !== db.settings.zoom) applyZoom(next);
    }, { passive: false });
  }
}

function openHelp() {
  openModal({
    title: '使用说明',
    body:
      '<div style="font-size:13px;line-height:1.95;color:var(--text-2)">' +
        '<p style="margin:0 0 8px"><b style="color:var(--text)">三个模块，一眼分清：</b>模板存成品、拼装做组合、素材库存复用片段。</p>' +
        '<p style="margin:0 0 10px"><b style="color:var(--text)">① 模板</b>　保存好的成品提示词，与拼装和素材库完全独立。可改大标题、加标签和备注，或点「编辑文字」自由修改，点击预览区即可复制全文。</p>' +
        '<p style="margin:0 0 10px"><b style="color:var(--text)">② 拼装</b>　点击片段控制启用/停用，拖动调整顺序（结果预览实时同步；引用素材库时也会同步）。引用的分组可开启「单选」，组内每次只启用一个。调好后点「存为模板」保存成品。</p>' +
        '<p style="margin:0 0 10px"><b style="color:var(--text)">③ 素材库</b>　按分类管理可复用的常用片段，修改文字或顺序后，所有引用该分类的拼装分组会同步更新。</p>' +
        '<hr style="border:none;border-top:1px solid var(--border);margin:12px 0">' +
        '<div style="font-size:12px;color:var(--muted);line-height:1.8">' +
          '顶栏滑块可调节界面大小（75% – 200%），顶栏与悬停提示会同步放大；点击百分比一键恢复 100%。<br>' +
          '快捷键：<kbd>⌘F</kbd> 搜索　<kbd>⌘⇧F</kbd> 批量替换　<kbd>⌘Z</kbd> 撤销删除　<kbd>Alt+←/→</kbd> 微调顺序　<kbd>Esc</kbd> 关闭弹窗' +
        '</div>' +
      '</div>'
  });
}

/* ============================================================
   10.5 浏览器扩展适配器（存储同步 / 跨标签发送 / 置顶浮窗）
   ============================================================ */
function extSendMsg(msg) {
  if (!IS_EXT) return Promise.resolve({ ok: false, error: '当前不是浏览器扩展模式' });
  return new Promise(resolve => {
    try {
      chrome.runtime.sendMessage(msg, resp => {
        const err = chrome.runtime.lastError;
        if (err) resolve({ ok: false, error: err.message || '扩展通信失败' });
        else resolve(resp || { ok: false, error: '无响应' });
      });
    } catch (e) {
      resolve({ ok: false, error: String(e && e.message ? e.message : e) });
    }
  });
}

function shortTabLabel(target) {
  if (!target || !target.title) return '发往当前页';
  const s = String(target.title).replace(/\s+/g, ' ').trim();
  return s.length > 9 ? s.slice(0, 8) + '…' : s;
}

function updateTargetUI() {
  if (!IS_EXT) return;
  const t = extState.target;
  const locked = !!(t && t.tabId);
  const label = shortTabLabel(t);
  const fullTip = locked
    ? '已锁定：' + (t.title || '') + (t.label ? '（' + t.label + '）' : '') + ' · 点击切换'
    : '默认发往当前活跃网页的输入框 · 点击锁定指定网页';
  $$('[data-ext-target]').forEach(el => {
    el.classList.toggle('locked', locked);
    el.setAttribute('data-tip', fullTip);
    if (el.removeAttribute) el.removeAttribute('title');
    const nameEl = el.querySelector('.tname');
    if (nameEl) nameEl.textContent = label;
    else el.textContent = (locked ? '● ' : '') + label;
  });
  if (extState.pipWin && !extState.pipWin.closed) {
    const pt = extState.pipWin.document.getElementById('pipTarget');
    if (pt) pt.textContent = locked ? '● ' + label : '发往当前页';
  }
}

async function refreshExtTarget() {
  if (!IS_EXT) return;
  const resp = await extSendMsg({ type: 'PC_GET_STATE' });
  if (resp && resp.ok) {
    extState.target = resp.target || null;
    extState.openTabs = Array.isArray(resp.openTabs) ? resp.openTabs : [];
    updateTargetUI();
  }
}

async function sendPromptText(rawText) {
  if (!IS_EXT) { toast('跨标签发送需在浏览器扩展中使用'); return false; }
  const raw = String(rawText || '');
  if (!raw.trim()) { toast('内容还是空的，没法发送'); return false; }
  const res = applyVars(raw);
  const cfg = db.settings.send || { mode: 'replace', focusTab: !IS_COMPACT && !IS_EMBED, autoSubmit: false };
  const resp = await extSendMsg({
    type: 'PC_SEND_PROMPT',
    text: res.text,
    mode: cfg.mode,
    focusTab: cfg.focusTab,
    autoSubmit: cfg.autoSubmit,
    isEmbed: IS_EMBED
  });
  if (!resp || !resp.ok) {
    toast((resp && resp.error) || '发送失败，请先点击目标网页的输入框');
    return false;
  }
  const dest = resp.title ? shortTabLabel({ title: resp.title }) : '目标网页';
  toast((res.replaced ? '已替换变量并发送到「' : '已发送到「') + dest + '」');
  return true;
}

function hostOf(url) {
  try { return new URL(url).hostname; } catch (_) { return ''; }
}

async function openSendTargetPopover() {
  if (!IS_EXT) return;
  await refreshExtTarget();
  const cfg = db.settings.send;
  const t = extState.target;
  const lockedHtml = t && t.tabId
    ? '<div class="send-locked-bar">' +
        '<span style="color:var(--accent);font-weight:700">●</span>' +
        '<div class="sl-info"><b>已锁定：</b>' + esc(t.title || t.url || '标签页') + (t.label ? ' · ' + esc(t.label) : '') + '</div>' +
        '<button type="button" class="btn sm ghost" id="btnClearTarget">解除锁定</button>' +
      '</div>'
    : '<div class="send-locked-bar" style="background:var(--panel-2);border-color:var(--border)">' +
        '<div class="sl-info">当前为<b>发往当前页</b>模式：自动填入最近活跃的网页输入框</div>' +
      '</div>';

  const tabsHtml = extState.openTabs.length
    ? extState.openTabs.map(tab =>
        '<button type="button" class="send-tab-row' + (t && t.tabId === tab.id ? ' on' : '') + '" data-lock-tab="' + tab.id + '">' +
          '<span class="st-title">' + esc(tab.title || tab.url) + '</span>' +
          '<span class="st-host">' + esc(hostOf(tab.url)) + '</span>' +
        '</button>'
      ).join('')
    : '<div class="center-note">暂无可注入的普通网页标签页（http/https）</div>';

  openModal({
    title: '发送目标与发送选项',
    body:
      lockedHtml +
      '<div style="font-size:12px;color:var(--text-2);font-weight:600;margin-top:4px">点击下方标签页锁定接收目标</div>' +
      '<div class="send-tab-list" id="sendTabList">' + tabsHtml + '</div>' +
      '<div class="send-opts">' +
        '<label class="checkline"><input type="checkbox" id="optSendAppend"' + (cfg.mode === 'append' ? ' checked' : '') + '> 追加到输入框末尾（不勾选则覆盖原内容）</label>' +
        '<label class="checkline"><input type="checkbox" id="optSendFocus"' + (cfg.focusTab ? ' checked' : '') + '> 发送后自动切换到目标标签页</label>' +
        '<label class="checkline"><input type="checkbox" id="optSendSubmit"' + (cfg.autoSubmit ? ' checked' : '') + '> 发送后自动触发回车提交</label>' +
      '</div>' +
      '<div class="send-tip">小技巧：想固定发给某个输入框，可在网页输入框上<b>右键 → 设为接收输入框</b>，或按 <kbd>Alt+Shift+S</kbd>。</div>',
    onMount: (el, close) => {
      const clr = $('#btnClearTarget', el);
      if (clr) clr.onclick = async () => {
        await extSendMsg({ type: 'PC_CLEAR_TARGET' });
        extState.target = null;
        updateTargetUI();
        close();
        toast('已恢复发往当前页模式');
      };
      $$('[data-lock-tab]', el).forEach(btn => {
        btn.onclick = async () => {
          const tabId = Number(btn.dataset.lockTab);
          const resp = await extSendMsg({ type: 'PC_SET_TARGET_TAB', tabId });
          if (resp && resp.ok) {
            extState.target = resp.target;
            updateTargetUI();
            close();
            toast('已锁定：' + shortTabLabel(resp.target));
          } else {
            toast((resp && resp.error) || '锁定失败');
          }
        };
      });
      const bindOpt = (id, fn) => {
        const inp = $(id, el);
        if (inp) inp.onchange = () => { fn(inp.checked); persistNow(); };
      };
      bindOpt('#optSendAppend', v => { db.settings.send.mode = v ? 'append' : 'replace'; });
      bindOpt('#optSendFocus', v => { db.settings.send.focusTab = v; });
      bindOpt('#optSendSubmit', v => { db.settings.send.autoSubmit = v; });
    }
  });
}

function pipToast(msg) {
  const pw = extState.pipWin;
  if (!pw || pw.closed) return;
  const el = pw.document.getElementById('pipToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(pw._toastTimer);
  pw._toastTimer = setTimeout(() => el.classList.remove('show'), 1400);
}

function pipActiveText() {
  if (extState.pipTab === 'preset') {
    const pr = curPreset();
    return pr ? presetDisplayText(pr) : '';
  }
  const p = curPage();
  return p ? buildOutput(p) : '';
}

function renderPiP() {
  const pw = extState.pipWin;
  if (!pw || pw.closed) return;
  const doc = pw.document;
  doc.documentElement.setAttribute('data-theme', db.settings.theme || 'light');
  doc.documentElement.setAttribute('data-color-style', db.settings.colorStyle || 'vibrant');

  const tab = extState.pipTab === 'preset' ? 'preset' : 'compose';
  const mainEl = doc.getElementById('pipMain');
  const titleEl = doc.getElementById('pipTitle');
  const btnC = doc.getElementById('pipTabC');
  const btnP = doc.getElementById('pipTabP');
  if (!mainEl) return;
  if (btnC) btnC.classList.toggle('on', tab === 'compose');
  if (btnP) btnP.classList.toggle('on', tab === 'preset');

  if (tab === 'preset') {
    const pr = curPreset();
    if (titleEl) titleEl.textContent = (pr && pr.title) ? pr.title : '模板列表';
    const listHtml = db.presets.map(item =>
      '<button type="button" class="pip-cap' + (pr && pr.id === item.id ? ' on' : '') + '" data-pip-pr="' + item.id + '">' +
        esc(item.title || '未命名模板') +
      '</button>'
    ).join('');
    const out = pr ? presetDisplayText(pr) : '';
    mainEl.innerHTML =
      '<div class="pip-card"><div class="pip-caps">' + (listHtml || '<span style="font-size:12px;color:var(--muted)">暂无模板</span>') + '</div></div>' +
      '<div class="pip-card"><div class="pip-preview">' + esc(out || '（空模板）') + '</div></div>';
    mainEl.querySelectorAll('[data-pip-pr]').forEach(b => {
      b.onclick = () => {
        ui.presetId = b.dataset.pipPr;
        renderPiP();
        if (ui.tab === 'home') { renderSidebar(); renderMain(); }
      };
    });
  } else {
    const p = curPage();
    if (titleEl) titleEl.textContent = (p && p.title) ? p.title : '当前拼装';
    if (!p) {
      mainEl.innerHTML = '<div class="pip-card"><div class="pip-preview">暂无拼装页面</div></div>';
      return;
    }
    const out = buildOutput(p);
    const groupsHtml = p.groups.map(g => {
      const caps = capsOf(g);
      if (!caps.length) return '';
      return '<div class="pip-card">' +
        '<div style="font-size:11px;font-weight:600;color:var(--text-2);display:flex;align-items:center;gap:5px">' +
          '<span style="width:7px;height:7px;border-radius:50%;background:' + esc(groupColor(g)) + '"></span>' +
          esc(groupName(g)) + (g.exclusive ? ' <span style="opacity:.6">· 唯一</span>' : '') +
        '</div>' +
        '<div class="pip-caps">' + caps.map(c =>
          '<button type="button" class="pip-cap' + (c.on ? ' on' : '') + '" style="--c:' + esc(c.color || groupColor(g)) + '" data-pip-g="' + g.id + '" data-pip-c="' + c.id + '">' +
            esc(clipWidth(c.text || '空', 18)) +
          '</button>'
        ).join('') + '</div>' +
      '</div>';
    }).join('');
    mainEl.innerHTML =
      '<div class="pip-card"><div class="pip-preview">' + esc(out || '还没有启用的片段') + '</div></div>' +
      groupsHtml;
    mainEl.querySelectorAll('[data-pip-c]').forEach(b => {
      b.onclick = () => {
        const g = p.groups.find(x => x.id === b.dataset.pipG);
        if (!g) return;
        const caps = capsOf(g);
        const c = caps.find(x => x.id === b.dataset.pipC);
        if (!c) return;
        toggleCapOn(g, c.id);
        p.updatedAt = nowMs();
        persist();
        renderPiP();
        if (ui.tab === 'compose') renderMain();
      };
    });
  }
  updateTargetUI();
}

async function openPiPFloat() {
  if (extState.pipWin && !extState.pipWin.closed) {
    try { extState.pipWin.focus(); } catch (_) {}
    return;
  }
  if (window.documentPictureInPicture && typeof window.documentPictureInPicture.requestWindow === 'function') {
    try {
      let pipW = 390, pipH = 580;
      if (IS_EXT) {
        try {
          const st = await chrome.storage.local.get(FLOAT_BOUNDS_KEY);
          const b = st && st[FLOAT_BOUNDS_KEY];
          if (b && Number(b.width) >= 320 && Number(b.height) >= 420) {
            pipW = Math.min(1400, Math.round(Number(b.width)));
            pipH = Math.min(1200, Math.round(Number(b.height)));
          }
        } catch (_) {}
      }
      const pw = await window.documentPictureInPicture.requestWindow({ width: pipW, height: pipH });
      extState.pipWin = pw;
      const doc = pw.document;
      const link = doc.createElement('link');
      link.rel = 'stylesheet';
      link.href = IS_EXT ? chrome.runtime.getURL('app.css') : 'app.css';
      doc.head.appendChild(link);
      doc.title = '提示词工坊 · 置顶浮窗';
      doc.body.className = 'pip-body';
      doc.body.innerHTML =
        '<div class="pip-head">' +
          '<span class="pip-title" id="pipTitle">提示词工坊</span>' +
          '<div class="pip-tabs">' +
            '<button type="button" id="pipTabC">拼装</button>' +
            '<button type="button" id="pipTabP">模板</button>' +
          '</div>' +
        '</div>' +
        '<div class="pip-main" id="pipMain"></div>' +
        '<div class="pip-foot">' +
          '<button type="button" class="btn sm ghost" id="pipTarget" style="flex:0 0 auto;max-width:108px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">发往当前页</button>' +
          '<button type="button" class="btn sm tonal" id="pipCopy">复制</button>' +
          '<button type="button" class="btn sm primary send-btn" id="pipSend">发送</button>' +
        '</div>' +
        '<div class="pip-toast" id="pipToast"></div>';
      extState.pipTab = ui.tab === 'home' ? 'preset' : 'compose';
      doc.getElementById('pipTabC').onclick = () => { extState.pipTab = 'compose'; renderPiP(); };
      doc.getElementById('pipTabP').onclick = () => { extState.pipTab = 'preset'; renderPiP(); };
      doc.getElementById('pipTarget').onclick = () => { window.focus && window.focus(); openSendTargetPopover(); };
      doc.getElementById('pipCopy').onclick = () => {
        const raw = pipActiveText();
        if (!raw.trim()) { pipToast('内容为空'); return; }
        const res = applyVars(raw);
        copyText(res.text);
        pipToast(res.replaced ? '已替换变量并复制' : '已复制');
      };
      doc.getElementById('pipSend').onclick = async () => {
        const ok = await sendPromptText(pipActiveText());
        pipToast(ok ? '已发送 ✓' : '发送失败');
      };
      let pipResizeTimer = null;
      const savePipSize = () => {
        if (!IS_EXT || !pw || pw.closed) return;
        const w = Math.round(pw.outerWidth || pw.innerWidth || 0);
        const h = Math.round(pw.outerHeight || pw.innerHeight || 0);
        if (w >= 320 && h >= 420) {
          extSendMsg({ type: 'PC_SAVE_FLOAT_BOUNDS', bounds: { width: w, height: h } });
        }
      };
      pw.addEventListener('resize', () => {
        clearTimeout(pipResizeTimer);
        pipResizeTimer = setTimeout(savePipSize, 300);
      });
      pw.addEventListener('pagehide', () => {
        clearTimeout(pipResizeTimer);
        savePipSize();
        extState.pipWin = null;
      });
      renderPiP();
      return;
    } catch (e) {
      console.warn('画中画启动失败，回退为独立小窗', e);
    }
  }
  const resp = await extSendMsg({ type: 'PC_OPEN_FLOAT_POPUP' });
  if (resp && resp.ok) toast('当前环境不支持置顶画中画，已打开独立悬浮小窗');
  else toast((resp && resp.error) || '打开浮窗失败');
}

function openExtFloatMenu(anchor) {
  const items = [
    { group: '切换窗口形态' },
    {
      label: '置顶画中画',
      badge: '置顶',
      desc: '始终悬浮在网页最上方 · 记住尺寸',
      icon: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="14" height="11" rx="2" opacity=".45"/><rect x="8.5" y="7.5" width="7.5" height="6.5" rx="1.6" fill="currentColor" fill-opacity=".16"/></svg>',
      fn: () => openPiPFloat()
    },
    {
      label: '独立小窗口',
      kbd: 'Alt+Shift+P',
      desc: '弹出独立浏览器窗口 · 记住位置与大小',
      icon: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3" width="13" height="12" rx="2.2"/><path d="M2.5 6.5h13"/><circle cx="5.2" cy="4.75" r=".6" fill="currentColor" stroke="none"/><circle cx="7.4" cy="4.75" r=".6" fill="currentColor" stroke="none"/></svg>',
      fn: async () => {
        const r = await extSendMsg({ type: 'PC_OPEN_FLOAT_POPUP' });
        if (!r || !r.ok) toast((r && r.error) || '打开小窗失败');
      }
    },
    {
      label: '原生右侧栏',
      desc: '停靠浏览器最右侧 · 不遮挡网页正文',
      icon: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3" width="13" height="12" rx="2.2"/><path d="M11 3v12"/><rect x="11" y="3" width="4.5" height="12" rx="1" fill="currentColor" fill-opacity=".16" stroke="none"/></svg>',
      fn: async () => {
        const r = await extSendMsg({ type: 'PC_OPEN_SIDEPANEL' });
        if (!r || !r.ok) toast((r && r.error) || '请从工具栏扩展弹窗中打开原生侧边栏');
      }
    },
    {
      label: '大屏标签页',
      desc: '在新标签页里打开完整宽屏工作台',
      icon: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 3H15v4.5M15 3l-6 6M7.5 3.5H4.3A1.8 1.8 0 0 0 2.5 5.3v8.4a1.8 1.8 0 0 0 1.8 1.8h8.4a1.8 1.8 0 0 0 1.8-1.8V10.5"/></svg>',
      fn: async () => {
        await extSendMsg({ type: 'PC_OPEN_FULL_TAB' });
      }
    }
  ];
  showMenu(anchor, items);
}

function openSettingsMenu(anchor) {
  const items = [];
  if (IS_EXT) {
    items.push({ group: '发送' });
    items.push({
      label: '发送目标与选项',
      desc: '选择接收网页、覆盖/追加、自动提交',
      icon: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 2.5L8.2 9.8M15.5 2.5l-4.6 13-2.7-5.7-5.7-2.7 13-4.6z"/></svg>',
      fn: () => openSendTargetPopover()
    });
    items.push({ sep: true });
  }
  items.push({ group: '数据备份' });
  items.push({
    label: '导入备份或文本',
    desc: '支持 .json 完整备份或纯文本导入',
    icon: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3v8.2M5.8 8.2L9 11.4l3.2-3.2M3 13.5v.8a1.2 1.2 0 0 0 1.2 1.2h9.6a1.2 1.2 0 0 0 1.2-1.2v-.8"/></svg>',
    fn: () => openImport()
  });
  items.push({
    label: '导出全部数据',
    desc: '保存为本地 .json 完整备份文件',
    icon: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11.4V3M5.8 6.2L9 3l3.2 3.2M3 13.5v.8a1.2 1.2 0 0 0 1.2 1.2h9.6a1.2 1.2 0 0 0 1.2-1.2v-.8"/></svg>',
    fn: () => exportAll()
  });
  items.push({
    label: ui.tab === 'home' ? '导出当前模板（.md）' : '导出当前拼装（.md）',
    desc: '以 Markdown 格式导出当前条目',
    icon: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2.5h5.8L14 5.7v9.8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1z"/><path d="M10.5 2.5V6H14M6.8 10h4.4M6.8 12.8h3"/></svg>',
    fn: () => {
      if (ui.tab === 'home') { const pr = curPreset(); pr ? exportPresetMarkdown(pr) : toast('先选一个模板'); }
      else { const p = curPage(); p ? exportMarkdown(p) : toast('先选一个拼装'); }
    }
  });
  items.push({ sep: true });
  items.push({
    label: '使用说明与快捷键',
    desc: '查看三个模块用法及快捷键说明',
    icon: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="9" r="6.5"/><path d="M7.1 7.1a2 2 0 1 1 2.8 1.8c-.55.28-.9.7-.9 1.35"/><circle cx="9" cy="12.7" r=".6" fill="currentColor" stroke="none"/></svg>',
    fn: () => openHelp()
  });
  showMenu(anchor, items);
}

function bindPopupBoundsSync() {
  if (!IS_EXT || !IS_POPUP) return;
  let timer = null;
  const save = () => {
    const w = Math.round(window.outerWidth || window.innerWidth || 0);
    const h = Math.round(window.outerHeight || window.innerHeight || 0);
    if (w < 320 || h < 420) return;
    const bounds = { width: w, height: h };
    if (typeof window.screenX === 'number' && window.screenX >= 0) bounds.left = Math.round(window.screenX);
    if (typeof window.screenY === 'number' && window.screenY >= 0) bounds.top = Math.round(window.screenY);
    extSendMsg({ type: 'PC_SAVE_FLOAT_BOUNDS', bounds });
  };
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(save, 300);
  });
  window.addEventListener('beforeunload', save);
}

function bindExtSync() {
  if (!IS_EXT || !chrome.storage || !chrome.storage.onChanged) return;
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes[TARGET_KEY]) {
      extState.target = changes[TARGET_KEY].newValue || null;
      updateTargetUI();
    }
    if (changes[LS_KEY] && changes[LS_KEY].newValue) {
      const incoming = changes[LS_KEY].newValue;
      let same = false;
      try { same = JSON.stringify(incoming) === JSON.stringify(db); } catch (_) {}
      if (same) return;
      isApplyingRemote = true;
      try {
        db = incoming;
        normalize();
        if (!getPage(ui.pageId)) ui.pageId = db.pages.length ? db.pages[0].id : null;
        if (!getPreset(ui.presetId)) ui.presetId = db.presets.length ? db.presets[0].id : null;
        if (!getCat(ui.catId)) ui.catId = db.library.length ? db.library[0].id : null;
        document.documentElement.setAttribute('data-theme', db.settings.theme || 'light');
        applyColorStyleAttr(db.settings.colorStyle);
        applyZoom(db.settings.zoom, true);
        document.body.classList.toggle('sidebar-collapsed', !!db.settings.sidebarCollapsed);
        syncMenuBtnUI();
        renderSidebar();
        const ae = document.activeElement;
        const inText = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable);
        if (!inText) renderMain();
        if (extState.pipWin && !extState.pipWin.closed) renderPiP();
      } finally {
        isApplyingRemote = false;
      }
    }
  });
}

/* ============================================================
   11. 全局事件 & 启动
   ============================================================ */
let pageDrag = null;
let pageDrop = null;

function clearPageMarks() {
  $$('.pitem.drop-t,.pitem.drop-b,.libcat.drop-t,.libcat.drop-b').forEach(el => el.classList.remove('drop-t', 'drop-b'));
}

/* 侧栏拖拽排序：预设列表 / 编排列表 / 胶囊库分类列表 共用 */
function bindPageDrag() {
  const plist = $('#promptList');
  const sel = () => ui.tab === 'library' ? '.libcat' : '.pitem';
  const idOf = el => ui.tab === 'library' ? el.dataset.lid : el.dataset.id;
  const arrOf = () => ui.tab === 'library' ? db.library : (ui.tab === 'home' ? db.presets : db.pages);

  plist.addEventListener('dragstart', e => {
    if (ui.query.trim()) { e.preventDefault(); return; }
    const it = e.target.closest(sel());
    if (!it) return;
    pageDrag = idOf(it);
    it.classList.add('dragging');
    try {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', pageDrag);
    } catch (_) {}
  });

  plist.addEventListener('dragend', e => {
    const it = e.target.closest(sel());
    if (it) it.classList.remove('dragging');
    clearPageMarks();
    pageDrag = null;
    pageDrop = null;
  });

  plist.addEventListener('dragover', e => {
    if (!pageDrag) return;
    const it = e.target.closest(sel());
    if (!it || idOf(it) === pageDrag) return;
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'move'; } catch (_) {}
    clearPageMarks();
    const r = it.getBoundingClientRect();
    pageDrop = { id: idOf(it), after: e.clientY > r.top + r.height / 2 };
    it.classList.add(pageDrop.after ? 'drop-b' : 'drop-t');
  });

  plist.addEventListener('drop', e => {
    if (!pageDrag || !pageDrop) return;
    e.preventDefault();
    const arr = arrOf();
    const from = arr.findIndex(x => x.id === pageDrag);
    if (from < 0) return;
    const item = arr.splice(from, 1)[0];
    let idx = arr.findIndex(x => x.id === pageDrop.id);
    if (idx < 0) idx = arr.length;
    if (pageDrop.after) idx++;
    arr.splice(idx, 0, item);
    clearPageMarks();
    pageDrag = null;
    pageDrop = null;
    persist(); renderSidebar();
    toast('顺序已保存');
  });
}

function selectPage(id) {
  ui.pageId = id;
  renderSidebar();
  renderMain();
  if (window.innerWidth <= 820) $('#sidebar').classList.remove('open');
}

function bindGlobal() {
  $('#btnNew').onclick = () => { if (ui.tab === 'library') newCategory(); else if (ui.tab === 'home') newPreset(); else newPage(); };
  $('#btnNew2').onclick = () => { if (ui.tab === 'library') newCategory(); else if (ui.tab === 'home') newPreset(); else newPage(); };
  $('#btnImport').onclick = e => {
    showMenu(e.currentTarget, [
      { label: '导入备份文件（.json）', fn: openBackupImport },
      { label: '从文本导入拼装', fn: openImport }
    ]);
  };
  $('#btnExport').onclick = () => {
    showMenu($('#btnExport'), [
      { label: '导出全部数据（.json）', fn: exportAll },
      {
        label: ui.tab === 'home' ? '导出当前模板（.md）' : '导出当前拼装（.md）',
        fn: () => {
          if (ui.tab === 'home') { const pr = curPreset(); pr ? exportPresetMarkdown(pr) : toast('先选一个模板'); }
          else { const p = curPage(); p ? exportMarkdown(p) : toast('先选一个拼装'); }
        }
      }
    ]);
  };
  $('#btnTheme').onclick = () => {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  bindZoom();
  $('#btnHelp').onclick = e => { e.preventDefault(); openHelp(); };
  $('#btnMenu').onclick = () => {
    if (isNarrowLayout()) {
      $('#sidebar').classList.toggle('open');
      syncMenuBtnUI();
      return;
    }
    const next = !document.body.classList.contains('sidebar-collapsed');
    document.body.classList.toggle('sidebar-collapsed', next);
    db.settings.sidebarCollapsed = next;
    persist();
    syncMenuBtnUI();
    autosizeOutput();
    syncFloatBar();
  };

  $$('#tabs button').forEach(b => { b.onclick = () => switchTab(b.dataset.tab); });

  const si = $('#searchInput');
  si.addEventListener('input', () => { ui.query = si.value; renderSidebar(); });
  si.addEventListener('keydown', e => {
    if (e.key === 'Escape') { si.value = ''; ui.query = ''; renderSidebar(); si.blur(); }
    if (e.key === 'Enter') {
      const first = ui.tab === 'library' ? $('#promptList .libcat') : $('#promptList .pitem');
      if (first) {
        if (ui.tab === 'library') { ui.catId = first.dataset.lid; renderSidebar(); renderMain(); }
        else if (ui.tab === 'home') selectPreset(first.dataset.id);
        else selectPage(first.dataset.id);
      }
    }
  });

  const tfBar = $('#tagFilterBar');
  if (tfBar) {
    tfBar.addEventListener('click', e => {
      const btn = e.target.closest('[data-ftag]');
      if (!btn) return;
      ui.tagFilter = btn.dataset.ftag || '';
      renderSidebar();
    });
  }
  const csPanel = $('#colorStylePanel');
  if (csPanel) {
    csPanel.addEventListener('click', e => {
      const btn = e.target.closest('[data-cstyle]');
      if (!btn) return;
      setColorStyle(btn.dataset.cstyle);
    });
  }
  const bw = $('#btnBackupWarn');
  if (bw) bw.onclick = exportAll;

  const plist = $('#promptList');
  plist.addEventListener('click', e => {
    if (ui.tab === 'library') {
      const del = e.target.closest('.ldel');
      if (del) {
        e.stopPropagation();
        const c = getCat(del.closest('.libcat').dataset.lid);
        if (c) deleteCategory(c);
        return;
      }
      const cat = e.target.closest('.libcat');
      if (cat) { ui.catId = cat.dataset.lid; renderSidebar(); renderMain(); }
      return;
    }
    if (ui.tab === 'home') {
      const del = e.target.closest('.pdel');
      if (del) {
        e.stopPropagation();
        const pr = getPreset(del.closest('.pitem').dataset.id);
        if (pr) deletePreset(pr);
        return;
      }
      const b = e.target.closest('.pitem');
      if (b) selectPreset(b.dataset.id);
      return;
    }
    const del = e.target.closest('.pdel');
    if (del) {
      e.stopPropagation();
      const pg = getPage(del.closest('.pitem').dataset.id);
      if (pg) deletePage(pg);
      return;
    }
    const b = e.target.closest('.pitem');
    if (!b) return;
    selectPage(b.dataset.id);
  });
  plist.addEventListener('keydown', e => {
    if (e.target.matches('.pitem') && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      if (ui.tab === 'home') selectPreset(e.target.dataset.id);
      else selectPage(e.target.dataset.id);
    }
  });
  bindPageDrag();

  // 胶囊库里的胶囊操作（委托到 #main）
  $('#main').addEventListener('click', e => {
    if (ui.tab !== 'library') return;
    const cat = getCat(ui.catId);
    if (!cat) return;
    const ed = e.target.closest('[data-ledit]');
    if (ed) { openLibCapEditor(cat, ed.closest('.libcap').dataset.cid); return; }
    const dl = e.target.closest('[data-ldel]');
    if (dl) { deleteLibCap(cat, dl.closest('.libcap').dataset.cid); return; }
    const lc = e.target.closest('[data-lcolor]');
    if (lc) {
      const cap = cat.caps.find(x => x.id === lc.closest('.libcap').dataset.cid);
      if (!cap) return;
      openColorPicker(lc, cap.color || cat.color, c => {
        cap.color = c;
        persist(); renderSidebar(); renderMain();
        toast('片段颜色已改');
      }, { familyBase: cat.color });
      return;
    }
  });

  document.addEventListener('keydown', e => {
    const meta = e.metaKey || e.ctrlKey;
    if (e.key === 'Escape') {
      const backs = $$('.backdrop');
      if (backs.length) {
        const last = backs[backs.length - 1];
        const btn = last.querySelector('.mclose');
        if (btn) btn.click();
        return;
      }
      closeMenu();
    }
    if (meta && e.key.toLowerCase() === 'z' && !e.shiftKey) {
      const ae = document.activeElement;
      const inText = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable);
      if (!inText && !$$('.backdrop').length) {
        e.preventDefault();
        undoLast();
        return;
      }
    }
    if (meta && e.key.toLowerCase() === 'f') {
      if (e.shiftKey) {
        if (ui.tab === 'compose') {
          const p = curPage();
          if (p) { e.preventDefault(); openReplace(p); }
        }
      } else {
        e.preventDefault();
        si.focus(); si.select();
      }
    }
  });

  $('#main').addEventListener('scroll', syncFloatBar);
  if ($('#btnExtFloat')) $('#btnExtFloat').onclick = e => openExtFloatMenu(e.currentTarget);
  if ($('#btnSettings')) $('#btnSettings').onclick = e => openSettingsMenu(e.currentTarget);
  if ($('#btnExtFull')) $('#btnExtFull').onclick = () => extSendMsg({ type: 'PC_OPEN_FULL_TAB' });
  if ($('#fbTarget')) $('#fbTarget').onclick = openSendTargetPopover;
  if ($('#fbSend')) $('#fbSend').onclick = () => {
    const p = curPage();
    if (p) sendPromptText(buildOutput(p));
  };
  if ($('#fbCopy')) $('#fbCopy').onclick = () => {
    const p = curPage();
    if (!p) return;
    const raw = buildOutput(p);
    if (!raw.trim()) { toast('结果预览还是空的'); return; }
    const res = applyVars(raw);
    copyText(res.text, res.replaced ? '已替换变量并复制全部内容' : '已复制全部结果');
  };
  if ($('#fbSave')) $('#fbSave').onclick = () => {
    const p = curPage();
    if (p) savePresetFromCompose(p);
  };
  if ($('#fbAllOn')) $('#fbAllOn').onclick = () => {
    const p = curPage();
    if (!p) return;
    let n = 0;
    p.groups.forEach(g => capsOf(g).forEach(c => { if (!c.on) n++; }));
    if (!n) { toast('已经全亮了'); return; }
    const st = $('#main').scrollTop;
    p.groups.forEach(g => setAllCaps(g, true));
    persist(); renderMain();
    $('#main').scrollTop = st;
    syncFloatBar();
    toast('启用了 ' + n + ' 个片段');
  };
  if ($('#fbAllOff')) $('#fbAllOff').onclick = () => {
    const p = curPage();
    if (!p) return;
    let n = 0;
    p.groups.forEach(g => capsOf(g).forEach(c => { if (c.on) n++; }));
    if (!n) { toast('已经全灭了'); return; }
    const st = $('#main').scrollTop;
    p.groups.forEach(g => setAllCaps(g, false));
    persist(); renderMain();
    $('#main').scrollTop = st;
    syncFloatBar();
    toast('关闭了 ' + n + ' 个片段');
  };
  if ($('#fbTop')) $('#fbTop').onclick = () => {
    const m = $('#main');
    if (m.scrollTo) m.scrollTo({ top: 0, behavior: 'smooth' });
    else m.scrollTop = 0;
  };

  window.addEventListener('beforeunload', persistNow);
  window.addEventListener('resize', () => {
    syncResponsiveCompact();
    syncMenuBtnUI();
    autosizeOutput();
    onEditorScroll();
    syncFloatBar();
  });
}

async function init() {
  if (IS_EXT) document.documentElement.classList.add('is-ext');
  if (IS_EMBED) {
    document.documentElement.classList.add('is-embed');
    syncResponsiveCompact();
  } else if (IS_COMPACT) {
    document.body.classList.add('is-compact');
  }

  await loadAsync();
  const theme = db.settings.theme || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
  db.settings.theme = theme;
  applyColorStyleAttr(db.settings.colorStyle);
  applyZoom(db.settings.zoom, true);
  document.body.classList.toggle('sidebar-collapsed', !!db.settings.sidebarCollapsed);
  syncMenuBtnUI();

  bindGlobal();
  initSmartTooltips();
  if (IS_EXT) { bindExtSync(); bindPopupBoundsSync(); }

  if (db.pages.length) ui.pageId = db.pages[0].id;
  if (db.presets.length) ui.presetId = db.presets[0].id;
  if (db.library.length) ui.catId = db.library[0].id;

  const saved = db.settings.tab;
  ui.tab = (saved === 'compose' || saved === 'library') ? saved : 'home';
  if (ui.tab === 'library' && !db.library.length) ui.tab = db.pages.length ? 'compose' : 'home';
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === ui.tab));
  $('#btnNew').textContent = tabNewBtnText(ui.tab);

  renderSidebar();
  renderMain();
  persistNow();
  if (IS_EXT) refreshExtTarget();
  if (ui._justMigratedPresets) {
    const n = ui._justMigratedPresets;
    ui._justMigratedPresets = 0;
    setTimeout(() => toast('已把原有的 ' + n + ' 条内容同步恢复到「模板」'), 400);
  }
}

init();
})();
