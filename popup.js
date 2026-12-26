(() => {
  'use strict';

  const C = window.PCOverlayConfig;
  const $ = s => document.querySelector(s);

  let cfg = C.defaultOverlay();
  let activeTab = null;
  let toastTimer = null;

  function showToast(text) {
    const el = $('#popToast');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
  }

  function applyTheme(settings) {
    const base = settings && typeof settings === 'object' ? { ...settings } : {};
    if (!base.theme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      base.theme = 'dark';
    }
    const acc = C.resolveAccent(base);
    document.documentElement.setAttribute('data-theme', acc.theme);
    document.documentElement.style.setProperty('--accent', acc.accent);
    document.documentElement.style.setProperty('--accent-fg', acc.fg);
    document.documentElement.style.setProperty('--accent-ink', acc.ink);
    document.documentElement.style.setProperty(
      '--accent-soft',
      acc.theme === 'dark' ? `color-mix(in srgb, ${acc.accent} 18%, transparent)` : `color-mix(in srgb, ${acc.accent} 11%, transparent)`
    );
  }

  async function saveOverlay(patch) {
    cfg = C.normalizeOverlay({
      ...cfg,
      ...patch,
      bubble: patch.bubble ? { ...cfg.bubble, ...patch.bubble } : cfg.bubble,
      panel: patch.panel ? { ...cfg.panel, ...patch.panel } : cfg.panel
    });
    await chrome.storage.local.set({ [C.OVERLAY_KEY]: cfg });
    render();
  }

  function setWlErr(msg) {
    const el = $('#wlErr');
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
    } else {
      el.textContent = msg;
      el.classList.remove('hidden');
    }
  }

  function render() {
    const url = (activeTab && activeTab.url) || '';
    const isWeb = C.isWebUrl(url);
    const hostRule = isWeb ? C.extractHostRule(url) : '';
    const matched = isWeb && C.shouldShowOnUrl(url, cfg);
    const exactInList = hostRule && cfg.whitelist.includes(hostRule);
    const matchedRules = isWeb ? cfg.whitelist.filter(r => C.matchesRule(url, r)) : [];

    // Status pill
    const pill = $('#statusPill');
    pill.classList.remove('on', 'warn');
    if (cfg.scope === 'off') {
      pill.textContent = '已暂不显示';
    } else if (!isWeb) {
      pill.textContent = '当前页受限';
      pill.classList.add('warn');
    } else if (matched) {
      pill.textContent = '当前页已启用';
      pill.classList.add('on');
    } else {
      pill.textContent = '当前页未启用';
    }

    // Scope segmented control
    document.querySelectorAll('#scopeSeg button').forEach(btn => {
      btn.classList.toggle('on', btn.dataset.scope === cfg.scope);
    });

    // Mode segmented control
    const modeCard = $('#modeCard');
    modeCard.classList.toggle('hidden', cfg.scope === 'off');
    document.querySelectorAll('#modeSeg button').forEach(btn => {
      btn.classList.toggle('on', btn.dataset.mode === cfg.mode);
    });

    // Current site row
    const siteRow = $('#siteRow');
    const siteHost = $('#siteHost');
    const siteDesc = $('#siteDesc');
    const btnToggle = $('#btnToggleSite');
    siteRow.classList.toggle('is-restricted', !isWeb);
    btnToggle.classList.add('hidden');

    if (!isWeb) {
      siteHost.textContent = '浏览器内部或受限页面';
      siteDesc.textContent = '此类页面无法嵌入悬浮窗，可点下方「独立小窗」或「大屏编辑」。';
    } else {
      siteHost.textContent = hostRule;
      if (cfg.scope === 'global') {
        siteDesc.textContent = '全局模式下所有普通网页默认显示右侧悬浮球。';
      } else if (cfg.scope === 'off') {
        siteDesc.textContent = '已在所有网页暂停显示内嵌悬浮窗。';
      } else {
        if (exactInList || matchedRules.length) {
          siteDesc.textContent = exactInList
            ? '已在白名单中，打开此网站自动显示悬浮窗。'
            : '已命中规则：' + matchedRules[0];
          btnToggle.textContent = exactInList ? '移出白名单' : '移除匹配项';
          btnToggle.className = 'btn sm tonal';
        } else {
          siteDesc.textContent = '当前网站未在白名单中，不会显示悬浮窗。';
          btnToggle.textContent = '＋ 加入白名单';
          btnToggle.className = 'btn sm primary';
        }
        btnToggle.classList.remove('hidden');
      }
    }

    // Whitelist card
    const wlCard = $('#wlCard');
    wlCard.classList.toggle('hidden', cfg.scope !== 'whitelist');
    $('#wlCount').textContent = cfg.whitelist.length + ' 条';
    const wlList = $('#wlList');
    wlList.innerHTML = '';
    if (!cfg.whitelist.length) {
      const empty = document.createElement('div');
      empty.className = 'wl-empty';
      empty.textContent = '暂无白名单，可点上方按钮一键添加当前网站';
      wlList.appendChild(empty);
    } else {
      cfg.whitelist.forEach(rule => {
        const chip = document.createElement('div');
        chip.className = 'wl-chip';
        const span = document.createElement('span');
        span.textContent = rule;
        span.title = rule;
        const del = document.createElement('button');
        del.type = 'button';
        del.textContent = '×';
        del.title = '移除 ' + rule;
        del.onclick = () => {
          saveOverlay({ whitelist: cfg.whitelist.filter(r => r !== rule) });
          showToast('已移除 ' + rule);
        };
        chip.appendChild(span);
        chip.appendChild(del);
        wlList.appendChild(chip);
      });
    }
  }

  function bindEvents() {
    document.querySelectorAll('#scopeSeg button').forEach(btn => {
      btn.onclick = () => {
        const nextScope = btn.dataset.scope;
        if (nextScope === cfg.scope) return;
        setWlErr('');
        saveOverlay({ scope: nextScope });
        if (nextScope === 'global') showToast('已切为全局显示');
        else if (nextScope === 'whitelist') showToast('已切为白名单模式');
        else showToast('已暂不显示悬浮窗');
      };
    });

    document.querySelectorAll('#modeSeg button').forEach(btn => {
      btn.onclick = () => {
        const nextMode = btn.dataset.mode;
        if (nextMode === cfg.mode) return;
        saveOverlay({ mode: nextMode });
      };
    });

    $('#btnToggleSite').onclick = () => {
      const url = (activeTab && activeTab.url) || '';
      const hostRule = C.extractHostRule(url);
      if (!hostRule) return;
      if (cfg.whitelist.includes(hostRule)) {
        saveOverlay({ whitelist: cfg.whitelist.filter(r => r !== hostRule) });
        showToast('已移出 ' + hostRule);
        return;
      }
      const matchedRules = cfg.whitelist.filter(r => C.matchesRule(url, r));
      if (matchedRules.length) {
        saveOverlay({ whitelist: cfg.whitelist.filter(r => !matchedRules.includes(r)) });
        showToast('已移除匹配规则');
        return;
      }
      saveOverlay({ whitelist: [...cfg.whitelist, hostRule] });
      showToast('已加入 ' + hostRule);
    };

    $('#wlForm').onsubmit = e => {
      e.preventDefault();
      const input = $('#wlInput');
      const rule = C.normalizeRule(input.value);
      if (!rule) {
        setWlErr('请输入有效域名或网址，如 chatgpt.com');
        return;
      }
      if (cfg.whitelist.includes(rule)) {
        setWlErr('这条规则已经在白名单里了');
        return;
      }
      setWlErr('');
      input.value = '';
      saveOverlay({ whitelist: [...cfg.whitelist, rule] });
      showToast('已添加 ' + rule);
    };

    $('#wlInput').oninput = () => setWlErr('');

    $('#btnResetBounds').onclick = () => {
      const def = C.defaultOverlay();
      saveOverlay({ bubble: def.bubble, panel: def.panel });
      showToast('已重置位置与大小');
    };

    $('#btnFloatPopup').onclick = () => {
      chrome.runtime.sendMessage({ type: 'PC_OPEN_FLOAT_POPUP' }, () => window.close());
    };

    $('#btnFullTab').onclick = () => {
      chrome.runtime.sendMessage({ type: 'PC_OPEN_FULL_TAB' }, () => window.close());
    };

    $('#btnSidePanel').onclick = () => {
      const tabId = activeTab && activeTab.id;
      if (chrome.sidePanel && chrome.sidePanel.open && tabId) {
        try {
          chrome.sidePanel.setOptions({ tabId, path: 'index.html?mode=compact', enabled: true });
          const p = chrome.sidePanel.open({ tabId });
          chrome.runtime.sendMessage({ type: 'PC_MARK_SIDEPANEL_TAB', tabId });
          if (p && typeof p.then === 'function') {
            p.then(() => window.close()).catch(() => showToast('当前页面无法打开原生侧边栏'));
          } else {
            window.close();
          }
          return;
        } catch (_) {}
      }
      showToast('当前环境不支持原生侧边栏');
    };
  }

  async function init() {
    bindEvents();
    const [tabs, store] = await Promise.all([
      chrome.tabs.query({ active: true, currentWindow: true }).catch(() => []),
      chrome.storage.local.get([C.OVERLAY_KEY, C.LS_KEY]).catch(() => ({}))
    ]);
    activeTab = (tabs && tabs[0]) || null;
    cfg = C.normalizeOverlay(store[C.OVERLAY_KEY]);
    const db = store[C.LS_KEY];
    applyTheme(db && db.settings);
    render();

    if (chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'local') return;
        if (changes[C.OVERLAY_KEY]) {
          cfg = C.normalizeOverlay(changes[C.OVERLAY_KEY].newValue);
          render();
        }
        if (changes[C.LS_KEY] && changes[C.LS_KEY].newValue) {
          applyTheme(changes[C.LS_KEY].newValue.settings);
        }
      });
    }
  }

  init();
})();
