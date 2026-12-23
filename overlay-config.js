(function (root) {
  'use strict';

  const OVERLAY_KEY = 'prompt-composer.overlay';
  const LS_KEY = 'prompt-composer.v1';
  const TARGET_KEY = 'prompt-composer.target';

  const PANEL_DEFAULTS = {
    width: 440,
    height: 660,
    anchorX: 'right',
    offsetX: 16,
    anchorY: 'bottom',
    offsetY: 16
  };

  const BUBBLE_DEFAULTS = {
    side: 'right',
    topRatio: 0.62
  };

  const ACCENT_MAP = {
    vibrant: {
      light: { accent: '#0071e3', fg: '#ffffff', ink: '#0066cc' },
      dark: { accent: '#2997ff', fg: '#ffffff', ink: '#64b5ff' }
    },
    business: {
      light: { accent: '#1f2937', fg: '#ffffff', ink: '#111827' },
      dark: { accent: '#e4e4e7', fg: '#111114', ink: '#f4f4f5' }
    },
    esports: {
      light: { accent: '#7c3aed', fg: '#ffffff', ink: '#6d28d9' },
      dark: { accent: '#00b4d8', fg: '#091118', ink: '#67e8f9' }
    },
    pastel: {
      light: { accent: '#d96b8a', fg: '#ffffff', ink: '#b84569' },
      dark: { accent: '#e07a9b', fg: '#1b1116', ink: '#f4b3c8' }
    },
    vintage: {
      light: { accent: '#3a5a40', fg: '#ffffff', ink: '#2f4a34' },
      dark: { accent: '#6b9071', fg: '#0e1710', ink: '#a7c9ad' }
    },
    guofeng: {
      light: { accent: '#2b4c7e', fg: '#ffffff', ink: '#213d68' },
      dark: { accent: '#5b82b8', fg: '#0c1420', ink: '#9ec0eb' }
    }
  };

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function defaultOverlay() {
    return {
      scope: 'global',
      whitelist: [],
      mode: 'bubble',
      bubble: { side: BUBBLE_DEFAULTS.side, topRatio: BUBBLE_DEFAULTS.topRatio },
      panel: {
        width: PANEL_DEFAULTS.width,
        height: PANEL_DEFAULTS.height,
        anchorX: PANEL_DEFAULTS.anchorX,
        offsetX: PANEL_DEFAULTS.offsetX,
        anchorY: PANEL_DEFAULTS.anchorY,
        offsetY: PANEL_DEFAULTS.offsetY
      }
    };
  }

  function clampBubblePrefs(b) {
    const src = b && typeof b === 'object' ? b : {};
    const side = src.side === 'left' ? 'left' : 'right';
    const rawRatio = Number(src.topRatio);
    const topRatio = Number.isFinite(rawRatio) ? clamp(rawRatio, 0.04, 0.92) : BUBBLE_DEFAULTS.topRatio;
    return { side, topRatio };
  }

  function clampPanelPrefs(p) {
    const src = p && typeof p === 'object' ? p : {};
    const rw = Number(src.width);
    const rh = Number(src.height);
    const rx = Number(src.offsetX);
    const ry = Number(src.offsetY);
    return {
      width: Number.isFinite(rw) ? Math.round(clamp(rw, 320, 1800)) : PANEL_DEFAULTS.width,
      height: Number.isFinite(rh) ? Math.round(clamp(rh, 380, 1400)) : PANEL_DEFAULTS.height,
      anchorX: src.anchorX === 'left' ? 'left' : 'right',
      offsetX: Number.isFinite(rx) ? Math.round(clamp(rx, 0, 1600)) : PANEL_DEFAULTS.offsetX,
      anchorY: src.anchorY === 'top' ? 'top' : 'bottom',
      offsetY: Number.isFinite(ry) ? Math.round(clamp(ry, 0, 1200)) : PANEL_DEFAULTS.offsetY
    };
  }

  function isWebUrl(url) {
    return typeof url === 'string' && /^https?:\/\//i.test(url);
  }

  function normalizeRule(raw) {
    let s = String(raw || '').trim();
    if (!s) return '';
    if (/^(chrome|edge|about|chrome-extension|moz-extension|file|javascript|data):/i.test(s)) return '';
    if (/^https?:\/\//i.test(s)) {
      try {
        const u = new URL(s);
        const host = u.host.toLowerCase().replace(/^www\./, '');
        const path = u.pathname === '/' ? '' : u.pathname.replace(/\/+$/, '');
        return host + path;
      } catch (_) {
        s = s.replace(/^https?:\/\//i, '');
      }
    }
    s = s.replace(/#.*$/, '').trim();
    if (!s) return '';
    const slashIdx = s.indexOf('/');
    if (slashIdx >= 0) {
      const host = s.slice(0, slashIdx).toLowerCase().replace(/^www\./, '');
      let path = s.slice(slashIdx).replace(/\?.*$/, '').replace(/\/+$/, '');
      if (path === '/') path = '';
      if (!host) return '';
      return host + path;
    }
    const cleanHost = s.replace(/\?.*$/, '').toLowerCase().replace(/^www\./, '');
    if (!cleanHost || /\s/.test(cleanHost)) return '';
    if (!cleanHost.includes('.') && !cleanHost.includes('*') && !/^localhost(:\d+)?$/.test(cleanHost)) return '';
    return cleanHost;
  }

  function normalizeOverlay(raw) {
    const def = defaultOverlay();
    if (!raw || typeof raw !== 'object') return def;
    const scope = (raw.scope === 'whitelist' || raw.scope === 'off') ? raw.scope : 'global';
    const mode = (raw.mode === 'edge' || raw.mode === 'panel') ? raw.mode : 'bubble';
    const seen = new Set();
    const whitelist = [];
    if (Array.isArray(raw.whitelist)) {
      raw.whitelist.forEach(item => {
        const r = normalizeRule(item);
        if (r && !seen.has(r)) {
          seen.add(r);
          whitelist.push(r);
        }
      });
    }
    return {
      scope,
      whitelist,
      mode,
      bubble: clampBubblePrefs(raw.bubble),
      panel: clampPanelPrefs(raw.panel)
    };
  }

  function extractHostRule(urlStr) {
    if (!isWebUrl(urlStr)) return '';
    try {
      const u = new URL(urlStr);
      return u.host.toLowerCase().replace(/^www\./, '');
    } catch (_) {
      return '';
    }
  }

  function escapeRegex(str) {
    return str.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  }

  function matchesRule(urlStr, rule) {
    const r = normalizeRule(rule);
    if (!r || !isWebUrl(urlStr)) return false;
    let u;
    try { u = new URL(urlStr); } catch (_) { return false; }

    const slashIdx = r.indexOf('/');
    const ruleHost = slashIdx >= 0 ? r.slice(0, slashIdx) : r;
    const rulePath = slashIdx >= 0 ? r.slice(slashIdx) : '';
    const hasPort = /:\d+/.test(ruleHost);
    const host = (hasPort ? u.host : u.hostname).toLowerCase().replace(/^www\./, '');

    if (rulePath) {
      const target = (host + u.pathname).toLowerCase();
      const pattern = '^' + escapeRegex(r).replace(/\*/g, '.*');
      try {
        return new RegExp(pattern).test(target);
      } catch (_) {
        return target.startsWith(r);
      }
    }

    if (ruleHost.startsWith('*.')) {
      const base = ruleHost.slice(2).replace(/^www\./, '');
      return !!base && (host === base || host.endsWith('.' + base));
    }

    if (ruleHost.includes('*')) {
      const pattern = '^' + escapeRegex(ruleHost).replace(/\*/g, '.*') + '$';
      try {
        return new RegExp(pattern).test(host);
      } catch (_) {
        return false;
      }
    }

    return host === ruleHost || host.endsWith('.' + ruleHost);
  }

  function shouldShowOnUrl(urlStr, cfg) {
    if (!isWebUrl(urlStr)) return false;
    const c = cfg || defaultOverlay();
    if (c.scope === 'off') return false;
    if (c.scope === 'global') return true;
    return Array.isArray(c.whitelist) && c.whitelist.some(r => matchesRule(urlStr, r));
  }

  function resolveAccent(settings) {
    const s = settings && typeof settings === 'object' ? settings : {};
    const theme = s.theme === 'dark' ? 'dark' : 'light';
    const style = ACCENT_MAP[s.colorStyle] ? s.colorStyle : 'vibrant';
    const pal = ACCENT_MAP[style][theme];
    return { theme, style, accent: pal.accent, fg: pal.fg, ink: pal.ink };
  }

  function computePanelRect(panel, vw, vh) {
    const p = clampPanelPrefs(panel);
    const pad = 6;
    const safeVw = Math.max(260, Number(vw) || 1280);
    const safeVh = Math.max(260, Number(vh) || 800);
    const minW = Math.min(320, Math.max(240, safeVw - pad * 2));
    const minH = Math.min(380, Math.max(240, safeVh - pad * 2));
    const maxW = Math.max(minW, safeVw - pad * 2);
    const maxH = Math.max(minH, safeVh - pad * 2);
    const width = Math.round(clamp(p.width, minW, maxW));
    const height = Math.round(clamp(p.height, minH, maxH));
    let left = p.anchorX === 'left' ? p.offsetX : (safeVw - p.offsetX - width);
    let top = p.anchorY === 'top' ? p.offsetY : (safeVh - p.offsetY - height);
    left = Math.round(clamp(left, pad, Math.max(pad, safeVw - width - pad)));
    top = Math.round(clamp(top, pad, Math.max(pad, safeVh - height - pad)));
    return { left, top, width, height };
  }

  function panelRectToAnchor(rect, vw, vh) {
    const safeVw = Math.max(260, Number(vw) || 1280);
    const safeVh = Math.max(260, Number(vh) || 800);
    const width = Math.round(clamp(Number(rect.width) || PANEL_DEFAULTS.width, 320, 1800));
    const height = Math.round(clamp(Number(rect.height) || PANEL_DEFAULTS.height, 380, 1400));
    const left = Math.max(0, Math.round(Number(rect.left) || 0));
    const top = Math.max(0, Math.round(Number(rect.top) || 0));
    const rightDist = Math.max(0, Math.round(safeVw - (left + width)));
    const bottomDist = Math.max(0, Math.round(safeVh - (top + height)));
    const anchorX = left < rightDist ? 'left' : 'right';
    const offsetX = anchorX === 'left' ? left : rightDist;
    const anchorY = top < bottomDist ? 'top' : 'bottom';
    const offsetY = anchorY === 'top' ? top : bottomDist;
    return clampPanelPrefs({ width, height, anchorX, offsetX, anchorY, offsetY });
  }

  root.PCOverlayConfig = {
    OVERLAY_KEY,
    LS_KEY,
    TARGET_KEY,
    PANEL_DEFAULTS,
    BUBBLE_DEFAULTS,
    ACCENT_MAP,
    clamp,
    defaultOverlay,
    clampBubblePrefs,
    clampPanelPrefs,
    normalizeOverlay,
    normalizeRule,
    extractHostRule,
    isWebUrl,
    matchesRule,
    shouldShowOnUrl,
    resolveAccent,
    computePanelRect,
    panelRectToAnchor
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
