(() => {
  'use strict';

  if (window.__promptComposerContentLoaded) return;
  window.__promptComposerContentLoaded = true;

  let lastEditable = null;
  let lastContextTarget = null;

  function isEditable(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName;
    if (tag === 'TEXTAREA') return !el.disabled && !el.readOnly;
    if (tag === 'INPUT') {
      const t = (el.type || 'text').toLowerCase();
      return !el.disabled && !el.readOnly &&
        ['text', 'search', 'url', 'email', 'tel', 'number', ''].includes(t);
    }
    if (el.isContentEditable) return true;
    const role = el.getAttribute && el.getAttribute('role');
    if (role === 'textbox' && (el.getAttribute('contenteditable') !== 'false')) return true;
    return false;
  }

  function findEditableUp(node) {
    let cur = node;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (isEditable(cur)) return cur;
      if (cur.isContentEditable && cur.parentElement && !cur.parentElement.isContentEditable) return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 20 || r.height < 14) return false;
    const cs = window.getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) !== 0;
  }

  function findBestEditable() {
    if (isEditable(document.activeElement) && isVisible(document.activeElement)) return document.activeElement;
    if (lastEditable && document.contains(lastEditable) && isVisible(lastEditable)) return lastEditable;

    const candidates = Array.from(document.querySelectorAll(
      'textarea, [contenteditable="true"], [contenteditable=""], [role="textbox"], input[type="text"], input:not([type])'
    )).filter(el => isEditable(el) && isVisible(el));

    if (!candidates.length) return null;
    candidates.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const score = (el, r) => {
        let s = r.width * Math.min(r.height, 260);
        if (el.tagName === 'TEXTAREA' || el.isContentEditable) s += 40000;
        const ph = (el.getAttribute('placeholder') || el.getAttribute('aria-label') || '').toLowerCase();
        if (/prompt|message|ask|chat|问|聊|输入|说点|发送/.test(ph)) s += 120000;
        if (r.bottom > window.innerHeight * 0.5) s += 25000;
        return s;
      };
      return score(b, rb) - score(a, ra);
    });
    return candidates[0];
  }

  function buildSelector(el) {
    if (!el || el.nodeType !== 1) return '';
    if (el.id && document.querySelectorAll('#' + CSS.escape(el.id)).length === 1) {
      return '#' + CSS.escape(el.id);
    }
    const parts = [];
    let cur = el;
    let depth = 0;
    while (cur && cur.nodeType === 1 && cur !== document.body && depth < 6) {
      let part = cur.tagName.toLowerCase();
      if (cur.id && document.querySelectorAll('#' + CSS.escape(cur.id)).length === 1) {
        parts.unshift('#' + CSS.escape(cur.id));
        break;
      }
      const name = cur.getAttribute('name');
      if (name) part += '[name="' + name.replace(/"/g, '\\"') + '"]';
      const parent = cur.parentElement;
      if (parent) {
        const same = Array.from(parent.children).filter(x => x.tagName === cur.tagName);
        if (same.length > 1) {
          part += ':nth-of-type(' + (same.indexOf(cur) + 1) + ')';
        }
      }
      parts.unshift(part);
      const sel = parts.join(' > ');
      try {
        if (document.querySelectorAll(sel).length === 1) return sel;
      } catch (_) {}
      cur = parent;
      depth++;
    }
    return parts.join(' > ');
  }

  function describeElement(el) {
    const ph = (el.getAttribute && (el.getAttribute('placeholder') || el.getAttribute('aria-label') || el.getAttribute('data-placeholder'))) || '';
    if (ph.trim()) return ph.trim().slice(0, 24);
    if (el.tagName === 'TEXTAREA') return '多行输入框';
    if (el.isContentEditable) return '富文本输入框';
    return '输入框';
  }

  function flashBadge(el, text, color) {
    try {
      const prevOutline = el.style.outline;
      const prevOffset = el.style.outlineOffset;
      el.style.outline = '2.5px solid ' + (color || '#6366f1');
      el.style.outlineOffset = '2px';
      setTimeout(() => {
        el.style.outline = prevOutline;
        el.style.outlineOffset = prevOffset;
      }, 1100);
    } catch (_) {}

    const tip = document.createElement('div');
    tip.textContent = text;
    tip.style.cssText =
      'position:fixed;right:20px;bottom:20px;z-index:2147483647;padding:8px 14px;' +
      'border-radius:10px;background:' + (color || '#18181b') + ';color:#fff;' +
      'font:500 13px/1.4 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;' +
      'box-shadow:0 10px 30px rgba(0,0,0,.28);pointer-events:none;transition:opacity .25s;';
    document.documentElement.appendChild(tip);
    setTimeout(() => { tip.style.opacity = '0'; setTimeout(() => tip.remove(), 260); }, 1800);
  }

  function setNativeValue(el, value) {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (desc && desc.set) desc.set.call(el, value);
    else el.value = value;
  }

  function insertIntoEditable(el, text, mode) {
    el.focus();
    const isReplace = mode !== 'append';

    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      const cur = el.value || '';
      const next = isReplace ? text : (cur ? cur + '\n' + text : text);
      setNativeValue(el, next);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      try { el.setSelectionRange(next.length, next.length); } catch (_) {}
      return true;
    }

    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(el);
    if (!isReplace) range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);

    const payload = (!isReplace && (el.innerText || '').trim()) ? '\n' + text : text;

    let ok = false;
    try {
      if (isReplace) {
        document.execCommand('selectAll', false, null);
      }
      ok = document.execCommand('insertText', false, payload);
    } catch (_) {
      ok = false;
    }

    if (!ok) {
      try {
        const dt = new DataTransfer();
        dt.setData('text/plain', payload);
        const pasteEv = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
        el.dispatchEvent(pasteEv);
        ok = (el.innerText || '').includes(text.slice(0, Math.min(8, text.length)));
      } catch (_) {}
    }

    if (!ok) {
      if (isReplace) el.textContent = text;
      else el.textContent = (el.textContent || '') + payload;
      try {
        el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: payload }));
      } catch (_) {
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    return true;
  }

  function triggerSubmit(el) {
    setTimeout(() => {
      const evInit = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true };
      el.dispatchEvent(new KeyboardEvent('keydown', evInit));
      el.dispatchEvent(new KeyboardEvent('keypress', evInit));
      el.dispatchEvent(new KeyboardEvent('keyup', evInit));
    }, 80);
  }

  document.addEventListener('focusin', e => {
    const ed = findEditableUp(e.target);
    if (ed) lastEditable = ed;
  }, true);

  document.addEventListener('contextmenu', e => {
    lastContextTarget = findEditableUp(e.target) || lastEditable;
  }, true);

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'PC_LOCK_CURRENT') {
      const el = (msg.fromContext && lastContextTarget && document.contains(lastContextTarget) ? lastContextTarget : null)
        || findEditableUp(document.activeElement)
        || (lastEditable && document.contains(lastEditable) ? lastEditable : null)
        || findBestEditable();
      if (!el) {
        sendResponse({ ok: false, error: '当前页面没有找到可用的输入框' });
        return;
      }
      const selector = buildSelector(el);
      const label = describeElement(el);
      flashBadge(el, '已设为提示词接收框：' + label, '#4f46e5');
      sendResponse({ ok: true, selector, label, title: document.title || location.hostname, url: location.href });
      return;
    }

    if (msg.type === 'PC_INJECT') {
      let el = null;
      if (msg.selector) {
        try {
          const hit = document.querySelector(msg.selector);
          if (hit && isEditable(hit)) el = hit;
        } catch (_) {}
      }
      if (!el) el = findBestEditable();
      if (!el) {
        sendResponse({ ok: false, error: '没有找到可填入的输入框，请先在目标输入框右键「设为提示词接收框」' });
        return;
      }
      try {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      } catch (_) {}
      insertIntoEditable(el, String(msg.text || ''), msg.mode || 'replace');
      if (msg.autoSubmit) triggerSubmit(el);
      flashBadge(el, msg.autoSubmit ? '已发送并提交' : '已填入提示词', '#10b981');
      sendResponse({ ok: true, label: describeElement(el), title: document.title || location.hostname });
    }
  });

  /* ============================================================
     网页内嵌悬浮球 / 贴边隐藏 / 可调双栏悬浮面板（仅顶层网页注入）
     ============================================================ */
  const C = window.PCOverlayConfig;
  if (window !== window.top || !C || !C.isWebUrl(location.href)) return;

  const DUAL_COL_BP = 820;
  const DUAL_TOGGLE_WIDE = 920;
  const DUAL_TOGGLE_COMPACT = 440;
  const HOST_ID = '__pc-overlay-host';

  let cfg = C.defaultOverlay();
  let accentInfo = C.resolveAccent({});
  let hasTargetLock = false;
  let lastUrl = location.href;

  let host = null;
  let shadow = null;
  let rootEl = null;
  let bubbleWrap = null;
  let bubbleBtn = null;
  let hideMiniBtn = null;
  let lockDot = null;
  let edgeTab = null;
  let panelEl = null;
  let panelBar = null;
  let layoutBadge = null;
  let collapseBtn = null;
  let collapseTimer = null;
  let lastRenderedMode = null;
  let iframeWrap = null;
  let iframeEl = null;
  let dragShield = null;

  let activeInteraction = false;
  let urlWatchTimer = null;

  const OVERLAY_CSS = `
:host{
  all:initial;
  --pc-accent:#0071e3;
  --pc-accent-fg:#ffffff;
  --pc-accent-ink:#0066cc;
  --pc-panel:#ffffff;
  --pc-bar:#f6f6f8;
  --pc-border:rgba(0,0,0,.11);
  --pc-border-strong:rgba(0,0,0,.18);
  --pc-text:#1d1d1f;
  --pc-muted:#6e6e73;
  --pc-hover:rgba(0,0,0,.06);
  --pc-shadow:0 18px 48px rgba(0,0,0,.20),0 2px 8px rgba(0,0,0,.08);
  --pc-ball-shadow:0 6px 18px rgba(0,0,0,.18),0 1px 4px rgba(0,0,0,.10);
  --pc-sans:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
}
.pc-root{
  font-family:var(--pc-sans);
  color:var(--pc-text);
  line-height:1.4;
  -webkit-font-smoothing:antialiased;
}
.pc-root[data-theme="dark"]{
  --pc-panel:#161618;
  --pc-bar:#1e1e22;
  --pc-border:rgba(255,255,255,.12);
  --pc-border-strong:rgba(255,255,255,.20);
  --pc-text:#f5f5f7;
  --pc-muted:#a1a1a6;
  --pc-hover:rgba(255,255,255,.10);
  --pc-shadow:0 22px 60px rgba(0,0,0,.58),0 2px 10px rgba(0,0,0,.35);
  --pc-ball-shadow:0 8px 22px rgba(0,0,0,.45),0 2px 6px rgba(0,0,0,.30);
}
.pc-hidden{display:none!important}

/* ---- 1. 边缘磁吸 P 悬浮球 ---- */
.pc-bubble-wrap{
  position:fixed;
  z-index:2147483647;
  pointer-events:auto;
  display:flex;
  align-items:center;
  padding:14px 4px 4px 10px;
  touch-action:none;
  user-select:none;
}
.pc-bubble-wrap.is-left{
  padding:14px 10px 4px 4px;
}
.pc-bubble-wrap.is-dragging{
  transition:none!important;
}
.pc-bubble{
  position:relative;
  width:40px;
  height:40px;
  border-radius:999px;
  border:1.5px solid color-mix(in srgb,var(--pc-accent-fg) 26%,transparent);
  background:var(--pc-accent);
  color:var(--pc-accent-fg);
  display:grid;
  place-items:center;
  font-family:var(--pc-sans);
  font-size:17px;
  font-weight:750;
  letter-spacing:-0.4px;
  cursor:grab;
  box-shadow:var(--pc-ball-shadow);
  opacity:0.9;
  transition:opacity .16s ease,transform .16s cubic-bezier(.2,.9,.3,1.15),box-shadow .16s ease;
  padding:0;
}
.pc-bubble:hover{
  opacity:1;
  transform:scale(1.06);
}
.pc-bubble-wrap.is-dragging .pc-bubble{
  cursor:grabbing;
  opacity:1;
  transform:scale(1.08);
}
.pc-lock-dot{
  position:absolute;
  top:-2px;
  left:-2px;
  width:10px;
  height:10px;
  border-radius:50%;
  background:#10b981;
  border:2px solid var(--pc-panel);
  box-shadow:0 1px 4px rgba(0,0,0,.22);
  pointer-events:none;
}
.pc-bubble-wrap.is-left .pc-lock-dot{
  left:auto;
  right:-2px;
}
.pc-hide-btn{
  position:absolute;
  top:2px;
  left:0;
  width:20px;
  height:20px;
  border-radius:50%;
  border:1px solid var(--pc-border-strong);
  background:var(--pc-panel);
  color:var(--pc-muted);
  display:grid;
  place-items:center;
  cursor:pointer;
  padding:0;
  box-shadow:0 2px 8px rgba(0,0,0,.16);
  opacity:0;
  transform:scale(.82);
  pointer-events:none;
  transition:opacity .14s ease,transform .14s ease,color .14s ease,background .14s ease;
}
.pc-bubble-wrap.is-left .pc-hide-btn{
  left:auto;
  right:0;
}
.pc-bubble-wrap:hover .pc-hide-btn,
.pc-bubble-wrap:focus-within .pc-hide-btn{
  opacity:1;
  transform:scale(1);
  pointer-events:auto;
}
.pc-bubble-wrap.is-dragging .pc-hide-btn{
  opacity:0!important;
  pointer-events:none!important;
}
.pc-hide-btn:hover{
  color:var(--pc-text);
  background:var(--pc-bar);
}

/* ---- 2. 贴边隐藏抽屉拉手（固定尺寸 + 纯 transform 滑出，杜绝抖动与闪烁） ---- */
.pc-edge{
  position:fixed;
  z-index:2147483647;
  pointer-events:auto;
  box-sizing:border-box;
  width:44px;
  height:42px;
  padding:0;
  border:1px solid var(--pc-border-strong);
  background:color-mix(in srgb,var(--pc-panel) 94%,transparent);
  backdrop-filter:blur(12px);
  color:var(--pc-accent-ink);
  cursor:pointer;
  touch-action:none;
  user-select:none;
  box-shadow:0 6px 20px rgba(0,0,0,.16);
  opacity:.88;
  transition:transform .22s cubic-bezier(.32,.72,0,1),opacity .18s ease,box-shadow .18s ease,background .18s ease;
  will-change:transform;
}
.pc-edge.is-right{
  right:0;
  border-right:none;
  border-radius:21px 0 0 21px;
  transform:translate3d(26px,0,0);
}
.pc-edge.is-left{
  left:0;
  border-left:none;
  border-radius:0 21px 21px 0;
  transform:translate3d(-26px,0,0);
}
.pc-edge:hover,
.pc-edge:focus-visible,
.pc-edge.is-dragging{
  transform:translate3d(0,0,0);
  opacity:1;
  background:var(--pc-panel);
  box-shadow:0 8px 26px rgba(0,0,0,.20);
  outline:none;
}
.pc-edge.is-dragging{
  transition:none!important;
  cursor:grabbing;
}
.pc-edge-bar{
  position:absolute;
  top:50%;
  left:7px;
  width:3.5px;
  height:18px;
  border-radius:99px;
  background:var(--pc-accent);
  transform:translateY(-50%);
  opacity:.92;
  transition:opacity .16s ease;
  pointer-events:none;
}
.pc-edge.is-left .pc-edge-bar{
  left:auto;
  right:7px;
}
.pc-edge:hover .pc-edge-bar,
.pc-edge:focus-visible .pc-edge-bar,
.pc-edge.is-dragging .pc-edge-bar{
  opacity:0;
}
.pc-edge-inner{
  position:absolute;
  inset:0;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:2px;
  padding-left:2px;
  opacity:0;
  transition:opacity .18s ease;
  pointer-events:none;
}
.pc-edge.is-left .pc-edge-inner{
  flex-direction:row-reverse;
  padding-left:0;
  padding-right:2px;
}
.pc-edge:hover .pc-edge-inner,
.pc-edge:focus-visible .pc-edge-inner,
.pc-edge.is-dragging .pc-edge-inner{
  opacity:1;
}
.pc-edge-chev{
  width:12px;
  height:12px;
  display:block;
  flex:none;
  color:var(--pc-muted);
}
.pc-edge.is-left .pc-edge-chev{transform:rotate(180deg)}
.pc-edge-logo{
  width:22px;
  height:22px;
  border-radius:999px;
  background:var(--pc-accent);
  color:var(--pc-accent-fg);
  font-family:var(--pc-sans);
  font-size:12px;
  font-weight:750;
  display:grid;
  place-items:center;
  flex:none;
  letter-spacing:-.3px;
}

/* ---- 3. 可拖动 / 可拉伸悬浮面板（平滑侧滑进出） ---- */
.pc-panel{
  position:fixed;
  z-index:2147483647;
  pointer-events:auto;
  display:flex;
  flex-direction:column;
  background:var(--pc-panel);
  border:1px solid var(--pc-border-strong);
  border-radius:14px;
  box-shadow:var(--pc-shadow);
  overflow:visible;
  box-sizing:border-box;
  opacity:1;
  transform:translate3d(0,0,0);
  transition:transform .24s cubic-bezier(.32,.72,0,1),opacity .18s ease;
  will-change:transform,opacity;
}
.pc-panel.is-slide-right{
  opacity:0;
  transform:translate3d(calc(100% + 28px),0,0);
  pointer-events:none;
}
.pc-panel.is-slide-left{
  opacity:0;
  transform:translate3d(calc(-100% - 28px),0,0);
  pointer-events:none;
}
.pc-panel.is-interacting{
  user-select:none;
  transition:none!important;
}
.pc-bar{
  flex:0 0 36px;
  height:36px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  padding:0 8px 0 11px;
  background:var(--pc-bar);
  border-bottom:1px solid var(--pc-border);
  border-radius:13px 13px 0 0;
  cursor:grab;
  user-select:none;
  touch-action:none;
}
.pc-panel.is-dragging .pc-bar{cursor:grabbing}
.pc-bar-left{
  display:flex;
  align-items:center;
  gap:7px;
  min-width:0;
  pointer-events:none;
}
.pc-bar-logo{
  width:18px;
  height:18px;
  border-radius:5px;
  background:var(--pc-accent);
  color:var(--pc-accent-fg);
  font-size:11px;
  font-weight:750;
  display:grid;
  place-items:center;
  flex:none;
}
.pc-bar-title{
  font-size:12px;
  font-weight:620;
  color:var(--pc-text);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.pc-layout-badge{
  font-size:10px;
  font-weight:560;
  padding:1px 6px;
  border-radius:999px;
  background:color-mix(in srgb,var(--pc-accent) 14%,transparent);
  color:var(--pc-accent-ink);
  white-space:nowrap;
}
.pc-bar-actions{
  display:flex;
  align-items:center;
  gap:6px;
  flex:none;
}
.pc-bar-btn{
  box-sizing:border-box;
  height:24px;
  padding:0 8px;
  border-radius:7px;
  border:1px solid var(--pc-border-strong);
  background:var(--pc-panel);
  color:var(--pc-text);
  font-family:var(--pc-sans);
  font-size:11.5px;
  font-weight:540;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:4px;
  cursor:pointer;
  white-space:nowrap;
  transition:background .15s ease,color .15s ease,border-color .15s ease;
}
.pc-bar-btn:hover{
  background:var(--pc-hover);
  border-color:color-mix(in srgb,var(--pc-text) 24%,transparent);
}
.pc-bar-btn:active{filter:brightness(.94)}
.pc-bar-btn.is-collapse{
  padding:0 9px;
  background:color-mix(in srgb,var(--pc-accent) 11%,var(--pc-panel));
  border-color:color-mix(in srgb,var(--pc-accent) 32%,transparent);
  color:var(--pc-accent-ink);
  font-weight:600;
}
.pc-bar-btn.is-collapse:hover{
  background:var(--pc-accent);
  border-color:transparent;
  color:var(--pc-accent-fg);
}
.pc-bar-btn.is-collapse.is-flip{flex-direction:row-reverse}
.pc-bar-btn.is-collapse.is-flip svg{transform:rotate(180deg)}
.pc-bar-btn svg{
  width:13px;
  height:13px;
  display:block;
  flex:none;
}
@media (prefers-reduced-motion:reduce){
  .pc-edge,.pc-edge-bar,.pc-edge-inner,.pc-panel,.pc-bar-btn{transition:none!important}
}
.pc-frame-wrap{
  flex:1 1 auto;
  min-height:0;
  position:relative;
  overflow:hidden;
  border-radius:0 0 13px 13px;
  background:var(--pc-panel);
}
.pc-iframe{
  width:100%;
  height:100%;
  border:0;
  display:block;
  background:var(--pc-panel);
}
.pc-shield{
  position:absolute;
  inset:0;
  z-index:5;
  display:none;
  background:transparent;
}
.pc-panel.is-interacting .pc-shield{display:block}
.pc-panel.is-interacting .pc-iframe{pointer-events:none}

/* 八方向拉伸热区 */
.pc-rz{position:absolute;z-index:10;touch-action:none}
.pc-rz-n{top:-4px;left:10px;right:10px;height:8px;cursor:ns-resize}
.pc-rz-s{bottom:-4px;left:10px;right:10px;height:8px;cursor:ns-resize}
.pc-rz-e{right:-4px;top:10px;bottom:10px;width:8px;cursor:ew-resize}
.pc-rz-w{left:-4px;top:10px;bottom:10px;width:8px;cursor:ew-resize}
.pc-rz-nw{top:-5px;left:-5px;width:14px;height:14px;cursor:nwse-resize}
.pc-rz-ne{top:-5px;right:-5px;width:14px;height:14px;cursor:nesw-resize}
.pc-rz-sw{bottom:-5px;left:-5px;width:14px;height:14px;cursor:nesw-resize}
.pc-rz-se{bottom:-5px;right:-5px;width:14px;height:14px;cursor:nwse-resize}
.pc-rz-grip{
  position:absolute;
  width:10px;
  height:10px;
  pointer-events:none;
  z-index:11;
  opacity:.42;
  transition:opacity .15s;
}
.pc-panel:hover .pc-rz-grip{opacity:.78}
.pc-rz-grip-bl{
  left:4px;
  bottom:4px;
  background:linear-gradient(225deg,transparent 0 42%,var(--pc-muted) 42% 52%,transparent 52% 66%,var(--pc-muted) 66% 76%,transparent 76%);
}
.pc-rz-grip-br{
  right:4px;
  bottom:4px;
  background:linear-gradient(135deg,transparent 0 42%,var(--pc-muted) 42% 52%,transparent 52% 66%,var(--pc-muted) 66% 76%,transparent 76%);
}
`;

  function persistOverlayPatch(patch) {
    cfg = C.normalizeOverlay({
      ...cfg,
      ...patch,
      bubble: patch.bubble ? { ...cfg.bubble, ...patch.bubble } : cfg.bubble,
      panel: patch.panel ? { ...cfg.panel, ...patch.panel } : cfg.panel
    });
    try {
      chrome.storage.local.set({ [C.OVERLAY_KEY]: cfg });
    } catch (_) {}
  }

  function applyThemeVars() {
    if (!host || !rootEl) return;
    rootEl.setAttribute('data-theme', accentInfo.theme);
    host.style.setProperty('--pc-accent', accentInfo.accent);
    host.style.setProperty('--pc-accent-fg', accentInfo.fg);
    host.style.setProperty('--pc-accent-ink', accentInfo.ink);
  }

  function createActionBtn(label, title, svgHtml, cls, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pc-bar-btn' + (cls ? ' ' + cls : '');
    btn.title = title;
    btn.innerHTML = svgHtml + '<span>' + label + '</span>';
    btn.addEventListener('pointerdown', e => e.stopPropagation());
    btn.addEventListener('dblclick', e => e.stopPropagation());
    btn.addEventListener('click', e => {
      e.stopPropagation();
      onClick();
    });
    return btn;
  }

  function ensureHost() {
    if (host) {
      if (!document.documentElement.contains(host)) {
        document.documentElement.appendChild(host);
      }
      return;
    }

    host = document.createElement('div');
    host.id = HOST_ID;
    host.style.cssText = 'all:initial;position:fixed;inset:0;width:0;height:0;overflow:visible;z-index:2147483647;pointer-events:none;';
    shadow = host.attachShadow({ mode: 'open' });

    const styleEl = document.createElement('style');
    styleEl.textContent = OVERLAY_CSS;
    shadow.appendChild(styleEl);

    rootEl = document.createElement('div');
    rootEl.className = 'pc-root';
    shadow.appendChild(rootEl);

    // 1. Bubble
    bubbleWrap = document.createElement('div');
    bubbleWrap.className = 'pc-bubble-wrap pc-hidden';

    bubbleBtn = document.createElement('button');
    bubbleBtn.type = 'button';
    bubbleBtn.className = 'pc-bubble';
    bubbleBtn.title = '提示词工坊（点击展开 · 拖动换位置）';
    bubbleBtn.textContent = 'P';

    lockDot = document.createElement('span');
    lockDot.className = 'pc-lock-dot pc-hidden';
    lockDot.title = '已锁定接收输入框';
    bubbleBtn.appendChild(lockDot);

    hideMiniBtn = document.createElement('button');
    hideMiniBtn.type = 'button';
    hideMiniBtn.className = 'pc-hide-btn';
    hideMiniBtn.title = '贴边收起';
    hideMiniBtn.innerHTML = '<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8h8"/></svg>';
    hideMiniBtn.addEventListener('pointerdown', e => e.stopPropagation());
    hideMiniBtn.addEventListener('click', e => {
      e.stopPropagation();
      persistOverlayPatch({ mode: 'edge' });
      renderOverlay();
    });

    bubbleWrap.appendChild(bubbleBtn);
    bubbleWrap.appendChild(hideMiniBtn);
    bindBubbleDrag();

    // 2. Edge hidden tab
    edgeTab = document.createElement('button');
    edgeTab.type = 'button';
    edgeTab.className = 'pc-edge is-right pc-hidden';
    edgeTab.title = '点击展开提示词工坊（可上下拖动）';
    edgeTab.innerHTML =
      '<span class="pc-edge-bar"></span>' +
      '<span class="pc-edge-inner">' +
        '<svg class="pc-edge-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5L5.5 8l4.5 4.5"/></svg>' +
        '<span class="pc-edge-logo">P</span>' +
      '</span>';
    bindEdgeDrag();

    // 3. Expanded panel
    panelEl = document.createElement('div');
    panelEl.className = 'pc-panel pc-hidden';

    panelBar = document.createElement('div');
    panelBar.className = 'pc-bar';
    panelBar.title = '按住拖动位置 · 双击切换单栏/双栏宽度';

    const barLeft = document.createElement('div');
    barLeft.className = 'pc-bar-left';
    const barLogo = document.createElement('span');
    barLogo.className = 'pc-bar-logo';
    barLogo.textContent = 'P';
    const barTitle = document.createElement('span');
    barTitle.className = 'pc-bar-title';
    barTitle.textContent = '提示词工坊';
    layoutBadge = document.createElement('span');
    layoutBadge.className = 'pc-layout-badge pc-hidden';
    layoutBadge.textContent = '双栏';
    barLeft.appendChild(barLogo);
    barLeft.appendChild(barTitle);
    barLeft.appendChild(layoutBadge);

    const barActions = document.createElement('div');
    barActions.className = 'pc-bar-actions';

    barActions.appendChild(createActionBtn(
      '大屏',
      '在新标签页打开完整大屏',
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3H13v3.5M13 3L7.5 8.5M6.5 3.5H4a1 1 0 0 0-1 1V12a1 1 0 0 0 1 1h7.5a1 1 0 0 0 1-1V9.5"/></svg>',
      '',
      () => {
        try { chrome.runtime.sendMessage({ type: 'PC_OPEN_FULL_TAB' }); } catch (_) {}
      }
    ));

    collapseBtn = document.createElement('button');
    collapseBtn.type = 'button';
    collapseBtn.className = 'pc-bar-btn is-collapse';
    collapseBtn.title = '收起到屏幕边缘（点击边缘拉手随时展开）';
    collapseBtn.innerHTML =
      '<span>收起</span>' +
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l4 4-4 4M11.5 3.5v9"/></svg>';
    collapseBtn.addEventListener('pointerdown', e => e.stopPropagation());
    collapseBtn.addEventListener('dblclick', e => e.stopPropagation());
    collapseBtn.addEventListener('click', e => {
      e.stopPropagation();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cur = C.computePanelRect(cfg.panel, vw, vh);
      const edgeSide = (cur.left + cur.width / 2) < vw / 2 ? 'left' : 'right';
      const alignedTopRatio = C.clamp((cur.top + cur.height / 2 - 21) / Math.max(1, vh), 0.04, 0.92);
      persistOverlayPatch({ mode: 'edge', bubble: { side: edgeSide, topRatio: alignedTopRatio } });
      renderOverlay();
    });
    barActions.appendChild(collapseBtn);

    panelBar.appendChild(barLeft);
    panelBar.appendChild(barActions);

    iframeWrap = document.createElement('div');
    iframeWrap.className = 'pc-frame-wrap';
    dragShield = document.createElement('div');
    dragShield.className = 'pc-shield';
    iframeWrap.appendChild(dragShield);

    panelEl.appendChild(panelBar);
    panelEl.appendChild(iframeWrap);

    ['n', 's', 'e', 'w', 'nw', 'ne', 'sw', 'se'].forEach(dir => {
      const h = document.createElement('div');
      h.className = 'pc-rz pc-rz-' + dir;
      bindResizeHandle(h, dir);
      panelEl.appendChild(h);
    });
    const gripBL = document.createElement('div');
    gripBL.className = 'pc-rz-grip pc-rz-grip-bl';
    const gripBR = document.createElement('div');
    gripBR.className = 'pc-rz-grip pc-rz-grip-br';
    panelEl.appendChild(gripBL);
    panelEl.appendChild(gripBR);

    bindPanelDrag();

    rootEl.appendChild(bubbleWrap);
    rootEl.appendChild(edgeTab);
    rootEl.appendChild(panelEl);

    applyThemeVars();
    document.documentElement.appendChild(host);
  }

  function ensureIframeMounted() {
    if (!iframeWrap || iframeEl) return;
    if (document.visibilityState !== 'visible') return;
    iframeEl = document.createElement('iframe');
    iframeEl.className = 'pc-iframe';
    iframeEl.setAttribute('allow', 'clipboard-read; clipboard-write');
    iframeEl.title = '提示词工坊';
    iframeEl.src = chrome.runtime.getURL('index.html?embed=1');
    iframeWrap.insertBefore(iframeEl, dragShield);
  }

  function unmountIframe() {
    if (!iframeEl) return;
    iframeEl.remove();
    iframeEl = null;
  }

  function destroyHost() {
    clearTimeout(collapseTimer);
    collapseTimer = null;
    lastRenderedMode = null;
    unmountIframe();
    if (host) {
      host.remove();
      host = null;
      shadow = null;
      rootEl = null;
      bubbleWrap = null;
      bubbleBtn = null;
      hideMiniBtn = null;
      lockDot = null;
      edgeTab = null;
      panelEl = null;
      panelBar = null;
      layoutBadge = null;
      collapseBtn = null;
      iframeWrap = null;
      dragShield = null;
    }
  }

  function applyBubblePos() {
    if (!bubbleWrap) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const topPx = Math.round(C.clamp(cfg.bubble.topRatio * vh, 12, Math.max(12, vh - 66)));
    const isLeft = cfg.bubble.side === 'left';
    bubbleWrap.classList.toggle('is-left', isLeft);
    bubbleWrap.style.top = topPx + 'px';
    bubbleWrap.style.left = isLeft ? '6px' : 'auto';
    bubbleWrap.style.right = isLeft ? 'auto' : '6px';
    if (lockDot) lockDot.classList.toggle('pc-hidden', !hasTargetLock);
  }

  function applyEdgePos() {
    if (!edgeTab) return;
    const vh = window.innerHeight;
    const topPx = Math.round(C.clamp(cfg.bubble.topRatio * vh, 12, Math.max(12, vh - 54)));
    const isLeft = cfg.bubble.side === 'left';
    edgeTab.classList.toggle('is-left', isLeft);
    edgeTab.classList.toggle('is-right', !isLeft);
    edgeTab.style.top = topPx + 'px';
  }

  function applyPanelRect(rectOverride) {
    if (!panelEl) return;
    const vw = window.innerWidth;
    const r = rectOverride || C.computePanelRect(cfg.panel, vw, window.innerHeight);
    panelEl.style.left = r.left + 'px';
    panelEl.style.top = r.top + 'px';
    panelEl.style.width = r.width + 'px';
    panelEl.style.height = r.height + 'px';
    if (layoutBadge) layoutBadge.classList.toggle('pc-hidden', r.width < DUAL_COL_BP);
    if (collapseBtn) {
      const dockLeft = (r.left + r.width / 2) < vw / 2;
      collapseBtn.classList.toggle('is-flip', dockLeft);
    }
  }

  function syncFullscreen() {
    if (!host) return;
    host.style.display = document.fullscreenElement ? 'none' : '';
  }

  function updateUrlWatcher() {
    const needWatch = cfg.scope === 'whitelist' && cfg.whitelist.some(r => r.includes('/'));
    if (needWatch && !urlWatchTimer) {
      urlWatchTimer = setInterval(() => {
        if (location.href !== lastUrl) {
          lastUrl = location.href;
          renderOverlay();
        }
      }, 900);
    } else if (!needWatch && urlWatchTimer) {
      clearInterval(urlWatchTimer);
      urlWatchTimer = null;
    }
  }

  function renderOverlay() {
    updateUrlWatcher();
    const show = C.shouldShowOnUrl(location.href, cfg);
    if (!show) {
      destroyHost();
      return;
    }

    ensureHost();
    applyThemeVars();
    syncFullscreen();

    const prevMode = lastRenderedMode;
    const nextMode = cfg.mode;
    lastRenderedMode = nextMode;

    const canAnimate = prevMode !== null && prevMode !== nextMode && document.visibilityState === 'visible';
    if (prevMode !== nextMode) {
      clearTimeout(collapseTimer);
      collapseTimer = null;
    }

    bubbleWrap.classList.toggle('pc-hidden', nextMode !== 'bubble');
    edgeTab.classList.toggle('pc-hidden', nextMode !== 'edge');

    if (nextMode === 'panel') {
      panelEl.classList.remove('pc-hidden', 'is-slide-left', 'is-slide-right');
      applyPanelRect();
      ensureIframeMounted();
      if (canAnimate) {
        const vw = window.innerWidth;
        const r = C.computePanelRect(cfg.panel, vw, window.innerHeight);
        const slideCls = (r.left + r.width / 2) < vw / 2 ? 'is-slide-left' : 'is-slide-right';
        panelEl.classList.add(slideCls);
        void panelEl.offsetWidth;
        requestAnimationFrame(() => {
          if (panelEl && cfg.mode === 'panel') {
            panelEl.classList.remove('is-slide-left', 'is-slide-right');
          }
        });
      }
      return;
    }

    if (nextMode === 'bubble') applyBubblePos();
    if (nextMode === 'edge') applyEdgePos();

    if (prevMode === 'panel' && canAnimate && !panelEl.classList.contains('pc-hidden')) {
      const vw = window.innerWidth;
      const r = C.computePanelRect(cfg.panel, vw, window.innerHeight);
      const slideCls = (r.left + r.width / 2) < vw / 2 ? 'is-slide-left' : 'is-slide-right';
      panelEl.classList.remove('is-slide-left', 'is-slide-right');
      panelEl.classList.add(slideCls);
      collapseTimer = setTimeout(() => {
        collapseTimer = null;
        if (!panelEl || cfg.mode === 'panel') return;
        panelEl.classList.add('pc-hidden');
        panelEl.classList.remove('is-slide-left', 'is-slide-right');
        unmountIframe();
      }, 250);
    } else if (prevMode === nextMode && collapseTimer) {
      return;
    } else {
      panelEl.classList.add('pc-hidden');
      panelEl.classList.remove('is-slide-left', 'is-slide-right');
      unmountIframe();
    }
  }

  function bindBubbleDrag() {
    bubbleBtn.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const rect = bubbleWrap.getBoundingClientRect();
      let moved = false;
      let curLeft = rect.left;
      let curTop = rect.top;
      bubbleBtn.setPointerCapture(e.pointerId);

      const onMove = ev => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        moved = true;
        bubbleWrap.classList.add('is-dragging');
        curLeft = C.clamp(rect.left + dx, 0, Math.max(0, window.innerWidth - rect.width));
        curTop = C.clamp(rect.top + dy, 0, Math.max(0, window.innerHeight - rect.height));
        bubbleWrap.style.left = curLeft + 'px';
        bubbleWrap.style.right = 'auto';
        bubbleWrap.style.top = curTop + 'px';
      };

      const onUp = () => {
        bubbleBtn.removeEventListener('pointermove', onMove);
        bubbleBtn.removeEventListener('pointerup', onUp);
        bubbleBtn.removeEventListener('pointercancel', onUp);
        bubbleWrap.classList.remove('is-dragging');
        if (!moved) {
          persistOverlayPatch({ mode: 'panel' });
          renderOverlay();
          return;
        }
        const side = (curLeft + rect.width / 2) < window.innerWidth / 2 ? 'left' : 'right';
        const topRatio = C.clamp(curTop / Math.max(1, window.innerHeight), 0.04, 0.92);
        persistOverlayPatch({ bubble: { side, topRatio } });
        applyBubblePos();
      };

      bubbleBtn.addEventListener('pointermove', onMove);
      bubbleBtn.addEventListener('pointerup', onUp);
      bubbleBtn.addEventListener('pointercancel', onUp);
    });
  }

  function bindEdgeDrag() {
    edgeTab.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const rect = edgeTab.getBoundingClientRect();
      let moved = false;
      let curTop = rect.top;
      let curX = e.clientX;
      edgeTab.setPointerCapture(e.pointerId);

      const onMove = ev => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        moved = true;
        edgeTab.classList.add('is-dragging');
        curX = ev.clientX;
        curTop = C.clamp(rect.top + dy, 12, Math.max(12, window.innerHeight - rect.height - 12));
        edgeTab.style.top = curTop + 'px';
      };

      const onUp = () => {
        edgeTab.removeEventListener('pointermove', onMove);
        edgeTab.removeEventListener('pointerup', onUp);
        edgeTab.removeEventListener('pointercancel', onUp);
        edgeTab.classList.remove('is-dragging');
        if (!moved) {
          persistOverlayPatch({ mode: 'panel' });
          renderOverlay();
          return;
        }
        const side = curX < window.innerWidth / 2 ? 'left' : 'right';
        const topRatio = C.clamp(curTop / Math.max(1, window.innerHeight), 0.04, 0.92);
        persistOverlayPatch({ bubble: { side, topRatio } });
        applyEdgePos();
      };

      edgeTab.addEventListener('pointermove', onMove);
      edgeTab.addEventListener('pointerup', onUp);
      edgeTab.addEventListener('pointercancel', onUp);
    });
  }

  function bindPanelDrag() {
    panelBar.addEventListener('dblclick', e => {
      if (e.target.closest('.pc-bar-btn')) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cur = C.computePanelRect(cfg.panel, vw, vh);
      const wantWide = cur.width < DUAL_COL_BP;
      const nextW = wantWide ? Math.min(DUAL_TOGGLE_WIDE, Math.max(320, vw - 16)) : DUAL_TOGGLE_COMPACT;
      const nextLeft = C.clamp(cur.left + (cur.width - nextW), 6, Math.max(6, vw - nextW - 6));
      const nextRect = { left: nextLeft, top: cur.top, width: nextW, height: cur.height };
      const anchored = C.panelRectToAnchor(nextRect, vw, vh);
      persistOverlayPatch({ panel: anchored });
      applyPanelRect(C.computePanelRect(cfg.panel, vw, vh));
    });

    panelBar.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('.pc-bar-btn')) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const startRect = C.computePanelRect(cfg.panel, vw, vh);
      const startX = e.clientX;
      const startY = e.clientY;
      let curRect = { ...startRect };
      let moved = false;
      activeInteraction = true;
      panelBar.setPointerCapture(e.pointerId);

      const onMove = ev => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) < 4) return;
        if (!moved) {
          moved = true;
          panelEl.classList.add('is-interacting', 'is-dragging');
        }
        const maxL = Math.max(6, window.innerWidth - startRect.width - 6);
        const maxT = Math.max(6, window.innerHeight - startRect.height - 6);
        curRect = {
          left: Math.round(C.clamp(startRect.left + dx, 6, maxL)),
          top: Math.round(C.clamp(startRect.top + dy, 6, maxT)),
          width: startRect.width,
          height: startRect.height
        };
        applyPanelRect(curRect);
      };

      const onUp = () => {
        panelBar.removeEventListener('pointermove', onMove);
        panelBar.removeEventListener('pointerup', onUp);
        panelBar.removeEventListener('pointercancel', onUp);
        activeInteraction = false;
        panelEl.classList.remove('is-interacting', 'is-dragging');
        if (!moved) return;
        const anchored = C.panelRectToAnchor(curRect, window.innerWidth, window.innerHeight);
        persistOverlayPatch({ panel: anchored });
      };

      panelBar.addEventListener('pointermove', onMove);
      panelBar.addEventListener('pointerup', onUp);
      panelBar.addEventListener('pointercancel', onUp);
    });
  }

  function bindResizeHandle(handle, dir) {
    handle.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const startRect = C.computePanelRect(cfg.panel, vw, vh);
      const startX = e.clientX;
      const startY = e.clientY;
      const minW = Math.min(320, Math.max(240, vw - 12));
      const minH = Math.min(380, Math.max(240, vh - 12));
      let curRect = { ...startRect };
      activeInteraction = true;
      panelEl.classList.add('is-interacting');
      handle.setPointerCapture(e.pointerId);

      const onMove = ev => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        let left = startRect.left;
        let top = startRect.top;
        let right = startRect.left + startRect.width;
        let bottom = startRect.top + startRect.height;
        const curVw = window.innerWidth;
        const curVh = window.innerHeight;

        if (dir.includes('w')) {
          left = C.clamp(startRect.left + dx, 6, right - minW);
        }
        if (dir.includes('e')) {
          right = C.clamp(startRect.left + startRect.width + dx, left + minW, curVw - 6);
        }
        if (dir.includes('n')) {
          top = C.clamp(startRect.top + dy, 6, bottom - minH);
        }
        if (dir.includes('s')) {
          bottom = C.clamp(startRect.top + startRect.height + dy, top + minH, curVh - 6);
        }

        curRect = {
          left: Math.round(left),
          top: Math.round(top),
          width: Math.round(right - left),
          height: Math.round(bottom - top)
        };
        applyPanelRect(curRect);
      };

      const onUp = () => {
        handle.removeEventListener('pointermove', onMove);
        handle.removeEventListener('pointerup', onUp);
        handle.removeEventListener('pointercancel', onUp);
        activeInteraction = false;
        panelEl.classList.remove('is-interacting');
        const anchored = C.panelRectToAnchor(curRect, window.innerWidth, window.innerHeight);
        persistOverlayPatch({ panel: anchored });
      };

      handle.addEventListener('pointermove', onMove);
      handle.addEventListener('pointerup', onUp);
      handle.addEventListener('pointercancel', onUp);
    });
  }

  let resizeRaf = 0;
  window.addEventListener('resize', () => {
    if (!host || activeInteraction) return;
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      if (cfg.mode === 'bubble') applyBubblePos();
      else if (cfg.mode === 'edge') applyEdgePos();
      else if (cfg.mode === 'panel') applyPanelRect();
    });
  });

  document.addEventListener('fullscreenchange', syncFullscreen);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      lastUrl = location.href;
      renderOverlay();
    }
  });
  window.addEventListener('popstate', () => { lastUrl = location.href; renderOverlay(); });
  window.addEventListener('hashchange', () => { lastUrl = location.href; renderOverlay(); });

  function resolveSettingsWithOS(settings) {
    const base = settings && typeof settings === 'object' ? { ...settings } : {};
    if (!base.theme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      base.theme = 'dark';
    }
    return base;
  }

  async function initOverlay() {
    try {
      const store = await chrome.storage.local.get([C.OVERLAY_KEY, C.LS_KEY, C.TARGET_KEY]);
      cfg = C.normalizeOverlay(store[C.OVERLAY_KEY]);
      const db = store[C.LS_KEY];
      accentInfo = C.resolveAccent(resolveSettingsWithOS(db && db.settings));
      hasTargetLock = !!(store[C.TARGET_KEY] && store[C.TARGET_KEY].tabId);
      renderOverlay();
    } catch (_) {}

    if (chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'local') return;
        if (changes[C.OVERLAY_KEY]) {
          cfg = C.normalizeOverlay(changes[C.OVERLAY_KEY].newValue);
          if (!activeInteraction) renderOverlay();
        }
        if (changes[C.LS_KEY] && changes[C.LS_KEY].newValue) {
          accentInfo = C.resolveAccent(resolveSettingsWithOS(changes[C.LS_KEY].newValue.settings));
          applyThemeVars();
        }
        if (changes[C.TARGET_KEY]) {
          const t = changes[C.TARGET_KEY].newValue;
          hasTargetLock = !!(t && t.tabId);
          if (lockDot) lockDot.classList.toggle('pc-hidden', !hasTargetLock);
        }
      });
    }
  }

  initOverlay();
})();
