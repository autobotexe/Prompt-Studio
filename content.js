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
    // Prefer larger boxes (typical chat prompt inputs over tiny search bars) and lower on the page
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

    // ContentEditable / ProseMirror / Lexical / Quill / Slate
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
})();
