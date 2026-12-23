'use strict';

importScripts('overlay-config.js');

const { OVERLAY_KEY, LS_KEY, TARGET_KEY, isWebUrl, defaultOverlay, normalizeOverlay } = self.PCOverlayConfig;
const LAST_TAB_KEY = 'prompt-composer.lastTab';
const FLOAT_BOUNDS_KEY = 'prompt-composer.floatBounds';
const PANEL_PATH = 'index.html?mode=compact';

let floatWindowId = null;
const activePanelTabs = new Set();

async function ensureOverlayDefaults() {
  const res = await chrome.storage.local.get(OVERLAY_KEY);
  const current = res && res[OVERLAY_KEY];
  if (!current || typeof current !== 'object') {
    await chrome.storage.local.set({ [OVERLAY_KEY]: defaultOverlay() });
  } else {
    const normalized = normalizeOverlay(current);
    if (JSON.stringify(normalized) !== JSON.stringify(current)) {
      await chrome.storage.local.set({ [OVERLAY_KEY]: normalized });
    }
  }
}

function clampFloatBounds(b) {
  const w = Math.min(1400, Math.max(320, Math.round(Number(b && b.width) || 440)));
  const h = Math.min(1200, Math.max(420, Math.round(Number(b && b.height) || 740)));
  const out = { width: w, height: h };
  if (b && Number.isFinite(Number(b.left)) && Number(b.left) >= 0) out.left = Math.round(Number(b.left));
  if (b && Number.isFinite(Number(b.top)) && Number(b.top) >= 0) out.top = Math.round(Number(b.top));
  return out;
}

function setupBehavior() {
  if (!chrome.sidePanel) return;
  if (chrome.sidePanel.setPanelBehavior) {
    try { chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }); } catch (_) {}
  }
  if (chrome.sidePanel.setOptions) {
    try { chrome.sidePanel.setOptions({ enabled: false }); } catch (_) {}
  }
}

function setupMenus() {
  if (!chrome.contextMenus) return;
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'pc-lock-target',
      title: '设为接收输入框',
      contexts: ['editable', 'page']
    });
    chrome.contextMenus.create({
      id: 'pc-save-capsule',
      title: '存进提示词素材库',
      contexts: ['selection']
    });
  });
}

setupBehavior();

chrome.runtime.onInstalled.addListener(() => {
  setupBehavior();
  setupMenus();
  ensureOverlayDefaults();
});

chrome.runtime.onStartup.addListener(() => {
  setupBehavior();
  ensureOverlayDefaults();
});

chrome.tabs.onActivated.addListener(async info => {
  try {
    if (chrome.sidePanel && chrome.sidePanel.setOptions) {
      if (activePanelTabs.has(info.tabId)) {
        chrome.sidePanel.setOptions({ tabId: info.tabId, path: PANEL_PATH, enabled: true });
      } else {
        chrome.sidePanel.setOptions({ tabId: info.tabId, enabled: false });
      }
    }
    const tab = await chrome.tabs.get(info.tabId);
    if (tab && isWebUrl(tab.url)) {
      chrome.storage.local.set({ [LAST_TAB_KEY]: tab.id });
    }
  } catch (_) {}
});

chrome.tabs.onRemoved.addListener(async tabId => {
  activePanelTabs.delete(tabId);
  const res = await chrome.storage.local.get(TARGET_KEY);
  const t = res[TARGET_KEY];
  if (t && t.tabId === tabId) {
    chrome.storage.local.remove(TARGET_KEY);
  }
});

chrome.windows.onRemoved.addListener(winId => {
  if (winId === floatWindowId) floatWindowId = null;
});

if (chrome.windows.onBoundsChanged) {
  chrome.windows.onBoundsChanged.addListener(win => {
    if (!win || win.id !== floatWindowId) return;
    if (win.state && win.state !== 'normal') return;
    const bounds = clampFloatBounds({ width: win.width, height: win.height, left: win.left, top: win.top });
    chrome.storage.local.set({ [FLOAT_BOUNDS_KEY]: bounds });
  });
}

async function lockTabTarget(tabId, frameId, fromContext) {
  try {
    const tab = await chrome.tabs.get(tabId);
    if (!tab || !isWebUrl(tab.url)) {
      return { ok: false, error: '当前页面不支持锁定输入框（浏览器内部页或本地页）' };
    }
    let resp = null;
    try {
      resp = await chrome.tabs.sendMessage(
        tabId,
        { type: 'PC_LOCK_CURRENT', fromContext: !!fromContext },
        typeof frameId === 'number' ? { frameId } : undefined
      );
    } catch (_) {
      await chrome.scripting.executeScript({ target: { tabId, allFrames: true }, files: ['overlay-config.js', 'content.js'] });
      resp = await chrome.tabs.sendMessage(
        tabId,
        { type: 'PC_LOCK_CURRENT', fromContext: !!fromContext },
        typeof frameId === 'number' ? { frameId } : undefined
      );
    }
    if (!resp || !resp.ok) return resp || { ok: false, error: '未能锁定输入框' };
    const target = {
      tabId: tabId,
      frameId: typeof frameId === 'number' ? frameId : 0,
      selector: resp.selector || '',
      label: resp.label || '输入框',
      title: resp.title || tab.title || tab.url,
      url: tab.url,
      updatedAt: Date.now()
    };
    await chrome.storage.local.set({ [TARGET_KEY]: target });
    return { ok: true, target };
  } catch (e) {
    return { ok: false, error: String(e && e.message ? e.message : e) };
  }
}

function uid() {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
}

async function saveSelectionToLibrary(text) {
  const clean = String(text || '').trim();
  if (!clean) return;
  const res = await chrome.storage.local.get(LS_KEY);
  const db = res[LS_KEY] || { pages: [], presets: [], library: [], settings: { theme: 'light', zoom: 100, colorStyle: 'vibrant' } };
  if (!Array.isArray(db.library)) db.library = [];
  let cat = db.library.find(c => c.name === '网页收藏');
  if (!cat) {
    cat = { id: uid(), name: '网页收藏', color: '#4f46e5', caps: [] };
    db.library.push(cat);
  }
  if (!Array.isArray(cat.caps)) cat.caps = [];
  cat.caps.push({ id: uid(), text: clean });
  await chrome.storage.local.set({ [LS_KEY]: db });
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab || !tab.id) return;
  if (info.menuItemId === 'pc-lock-target') {
    await lockTabTarget(tab.id, info.frameId, true);
    return;
  }
  if (info.menuItemId === 'pc-save-capsule' && info.selectionText) {
    await saveSelectionToLibrary(info.selectionText);
  }
});

async function openFloatPopup() {
  if (floatWindowId !== null) {
    try {
      await chrome.windows.update(floatWindowId, { focused: true });
      return { ok: true, reused: true };
    } catch (_) {
      floatWindowId = null;
    }
  }
  const store = await chrome.storage.local.get(FLOAT_BOUNDS_KEY);
  const bounds = clampFloatBounds(store && store[FLOAT_BOUNDS_KEY]);
  const createOpts = {
    url: chrome.runtime.getURL('index.html?mode=compact&popup=1'),
    type: 'popup',
    width: bounds.width,
    height: bounds.height
  };
  if (typeof bounds.left === 'number') createOpts.left = bounds.left;
  if (typeof bounds.top === 'number') createOpts.top = bounds.top;
  let win;
  try {
    win = await chrome.windows.create(createOpts);
  } catch (_) {
    delete createOpts.left;
    delete createOpts.top;
    win = await chrome.windows.create(createOpts);
  }
  floatWindowId = win.id;
  return { ok: true, windowId: win.id, bounds };
}

async function openFullTab() {
  const url = chrome.runtime.getURL('index.html');
  const existing = await chrome.tabs.query({ url: url + '*' });
  const full = existing.find(t => !String(t.url || '').includes('mode=compact'));
  if (full && full.id) {
    await chrome.tabs.update(full.id, { active: true });
    if (full.windowId) await chrome.windows.update(full.windowId, { focused: true });
    return { ok: true, tabId: full.id, reused: true };
  }
  const created = await chrome.tabs.create({ url });
  return { ok: true, tabId: created.id };
}

chrome.commands.onCommand.addListener(async command => {
  if (command === 'lock-target') {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.id) await lockTabTarget(tab.id, 0, false);
  } else if (command === 'open-float') {
    await openFloatPopup();
  }
});

async function resolveSendTarget(explicitTabId, preferTab) {
  const store = await chrome.storage.local.get([TARGET_KEY, LAST_TAB_KEY]);
  const locked = store[TARGET_KEY];
  if (explicitTabId) {
    const tab = await chrome.tabs.get(explicitTabId).catch(() => null);
    if (tab && isWebUrl(tab.url)) {
      const sameLocked = locked && locked.tabId === tab.id ? locked : null;
      return { tab, selector: sameLocked ? sameLocked.selector : '', frameId: sameLocked ? sameLocked.frameId : 0 };
    }
  }
  if (locked && locked.tabId) {
    const tab = await chrome.tabs.get(locked.tabId).catch(() => null);
    if (tab && isWebUrl(tab.url)) {
      return { tab, selector: locked.selector || '', frameId: locked.frameId || 0 };
    }
    chrome.storage.local.remove(TARGET_KEY);
  }
  if (preferTab && isWebUrl(preferTab.url)) {
    return { tab: preferTab, selector: '', frameId: 0 };
  }
  const [activeTab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (activeTab && isWebUrl(activeTab.url)) {
    return { tab: activeTab, selector: '', frameId: 0 };
  }
  const lastId = store[LAST_TAB_KEY];
  if (lastId) {
    const tab = await chrome.tabs.get(lastId).catch(() => null);
    if (tab && isWebUrl(tab.url)) return { tab, selector: '', frameId: 0 };
  }
  const allTabs = await chrome.tabs.query({});
  const webTab = allTabs.find(t => isWebUrl(t.url));
  if (webTab) return { tab: webTab, selector: '', frameId: 0 };
  return null;
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return;

  (async () => {
    if (msg.type === 'PC_GET_STATE') {
      const store = await chrome.storage.local.get(TARGET_KEY);
      let target = store[TARGET_KEY] || null;
      if (target && target.tabId) {
        const exists = await chrome.tabs.get(target.tabId).catch(() => null);
        if (!exists) {
          target = null;
          await chrome.storage.local.remove(TARGET_KEY);
        } else {
          target.title = exists.title || target.title;
        }
      }
      const tabs = await chrome.tabs.query({});
      const openTabs = tabs
        .filter(t => isWebUrl(t.url))
        .map(t => ({ id: t.id, title: t.title || t.url, url: t.url }));
      sendResponse({ ok: true, target, openTabs });
      return;
    }

    if (msg.type === 'PC_SET_TARGET_TAB') {
      const tab = await chrome.tabs.get(msg.tabId).catch(() => null);
      if (!tab || !isWebUrl(tab.url)) {
        sendResponse({ ok: false, error: '目标标签页已关闭或不支持注入' });
        return;
      }
      const target = {
        tabId: tab.id,
        frameId: 0,
        selector: '',
        label: '自动匹配输入框',
        title: tab.title || tab.url,
        url: tab.url,
        updatedAt: Date.now()
      };
      await chrome.storage.local.set({ [TARGET_KEY]: target });
      sendResponse({ ok: true, target });
      return;
    }

    if (msg.type === 'PC_CLEAR_TARGET') {
      await chrome.storage.local.remove(TARGET_KEY);
      sendResponse({ ok: true });
      return;
    }

    if (msg.type === 'PC_SEND_PROMPT') {
      const preferTab = (msg.isEmbed && sender && sender.tab) ? sender.tab : null;
      const resolved = await resolveSendTarget(msg.targetTabId, preferTab);
      if (!resolved) {
        sendResponse({ ok: false, error: '没有找到可用的网页标签页' });
        return;
      }
      const { tab, selector, frameId } = resolved;
      const payload = {
        type: 'PC_INJECT',
        text: String(msg.text || ''),
        selector,
        mode: msg.mode || 'replace',
        autoSubmit: !!msg.autoSubmit
      };
      let resp = null;
      try {
        resp = await chrome.tabs.sendMessage(tab.id, payload, frameId ? { frameId } : undefined);
      } catch (_) {
        await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, files: ['overlay-config.js', 'content.js'] });
        resp = await chrome.tabs.sendMessage(tab.id, payload, frameId ? { frameId } : undefined);
      }
      if (!resp || !resp.ok) {
        sendResponse(resp || { ok: false, error: '发送失败' });
        return;
      }
      const sameAsSender = !!(sender && sender.tab && sender.tab.id === tab.id);
      if (msg.focusTab && !(msg.isEmbed && sameAsSender)) {
        await chrome.tabs.update(tab.id, { active: true });
        if (tab.windowId) await chrome.windows.update(tab.windowId, { focused: true });
      }
      sendResponse({ ok: true, title: tab.title || resp.title, label: resp.label });
      return;
    }

    if (msg.type === 'PC_OPEN_FLOAT_POPUP') {
      sendResponse(await openFloatPopup());
      return;
    }

    if (msg.type === 'PC_OPEN_FULL_TAB') {
      sendResponse(await openFullTab());
      return;
    }

    if (msg.type === 'PC_SAVE_FLOAT_BOUNDS') {
      const bounds = clampFloatBounds(msg.bounds);
      await chrome.storage.local.set({ [FLOAT_BOUNDS_KEY]: bounds });
      sendResponse({ ok: true, bounds });
      return;
    }

    if (msg.type === 'PC_MARK_SIDEPANEL_TAB') {
      if (msg.tabId) activePanelTabs.add(msg.tabId);
      sendResponse({ ok: true });
      return;
    }

    if (msg.type === 'PC_OPEN_SIDEPANEL') {
      let targetTabId = sender.tab && sender.tab.id;
      if (!targetTabId) {
        const [activeTab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
        targetTabId = activeTab && activeTab.id;
      }
      if (chrome.sidePanel && chrome.sidePanel.open && targetTabId) {
        activePanelTabs.add(targetTabId);
        chrome.sidePanel.setOptions({ tabId: targetTabId, path: PANEL_PATH, enabled: true });
        await chrome.sidePanel.open({ tabId: targetTabId });
        sendResponse({ ok: true, tabId: targetTabId });
      } else {
        sendResponse({ ok: false, error: '当前浏览器版本不支持自动拉起侧边栏，请直接点击工具栏图标' });
      }
      return;
    }

    sendResponse({ ok: false, error: '未知指令' });
  })().catch(e => {
    sendResponse({ ok: false, error: String(e && e.message ? e.message : e) });
  });

  return true;
});
