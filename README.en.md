# Prompt Studio · 提示词工坊

[中文](README.md) | **English**

A **minimal, zero-dependency, local-first** AI prompt manager. Break long prompts into reusable, toggleable, draggable blocks — assemble them like bricks in **Composer**, reuse shared snippets from **Library**, and save standalone finished prompts in **Templates**.

Both the **online GitHub Pages web app** and the **Chrome / Edge browser extension (Manifest V3)** share the exact same source code (`index.html` + `app.css` + `app.js`).

---

## Credits & Story

To be completely upfront: **I don't know how to code**. Everything in this project — code, layout, extension, and docs — was built step by step through conversations with AI:

- **Initial prototype**: Built with **DeepSeek V4 Flash**;
- **Subsequent features, UI redesign, browser extension & documentation**: Completed with **Gemini**.

I put this repo on GitHub to keep a clean change history, maintain it long-term, and share it with anyone who finds it useful. Feel free to use it directly or fork it.

---

## Three Ways to Use

### 1. Online Web App (GitHub Pages)

- **Live URL**: <https://autobotexe.github.io/Prompt-Studio/>
  > Repository owner note: enable via `Settings → Pages → Build and deployment`, select `Deploy from a branch`, branch `main`, folder `/ (root)`.
- **Privacy**: In pure web mode, all data stays inside your browser's `localStorage` and is **never uploaded to any server**. Remember to back up via **Export (.json)** before clearing browser data or switching browsers.

### 2. Chrome / Edge Browser Extension (Recommended)

Includes an **embedded resizable floating panel (synced position & size across tabs, auto dual-column when widened), Document Picture-in-Picture always-on-top window, standalone popup window, native side panel, full-tab editor**, and **one-click cross-tab Send** into target webpage input boxes.

#### Install (Load Unpacked)

1. Download this repository (`Code → Download ZIP`) and unzip it to a permanent folder.
2. Open your browser's extensions page:
   - **Chrome**: `chrome://extensions/`
   - **Edge**: `edge://extensions/`
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the project root folder (the folder containing `manifest.json`).

#### Modes & Cross-Tab Send

- **Embedded Floating Panel (default)**:
  - On regular webpages, a sleek edge-snapped **`P` floating ball** appears by default (draggable vertically and snappable left/right; displays a green dot when a target input is locked).
  - **Click to open the resizable panel**: resize from any edge or corner and drag anywhere. **Position and size are synced across tabs and page reloads** via `chrome.storage.local` (temporarily clamped on narrow viewports without overwriting your saved wide dimensions).
  - **Smooth slide collapse & jitter-free edge pill**: click **`收起 ›|`** at the top-right of the panel header (automatically mirrors to **`|‹ 收起`** when docked left). The panel smoothly slides off-edge into a fixed-size edge pill tucked cleanly against the screen border; **hover smoothly glides out `‹ P` with zero resize jitter, and clicking reopens the panel directly** (the floating ball is only used as the initial default or when selected in the popup).
  - **Auto dual-column + collapsible sidebar**: widening the panel to **`≥ 820px`** automatically activates the sidebar + main dual-column layout (double-click the slim outer drag bar to toggle between compact `440px` and wide `920px`). In wide mode, use **`收起侧栏` / `展开侧栏`** at the top-left to collapse the sidebar and persist the preference.
- **Toolbar Settings Popup**: click the `P` toolbar icon to open the settings card:
  - **Visibility scope**: **Global** (default), **Whitelist** (only show on matching domains, `*.subdomain`, or path prefixes like `example.com/chat*`, with one-click toggle for the current site), or **Off**.
  - **Current state**: switch between **Floating Ball**, **Edge Hidden**, and **Expanded Panel**, plus **Reset position & size**.
  - Restricted pages (`chrome://`, `edge://`, etc.) show a clear notice with quick buttons for **Standalone Popup**, **Native Side Panel**, and **Full Tab**.
- **Clean `Float ▾` & Standalone `⚙ Settings` Menus**:
  - **`Float ▾`**: strictly window modes with icons and concise hints — **Document Picture-in-Picture** (Chrome / Edge 116+, always-on-top & remembers size), **Standalone Popup Window** (`Alt + Shift + P`, remembers size & position), **Native Side Panel**, and **Full-Tab Mode**.
  - **`⚙ Settings`**: cleanly houses **Send Target & Options**, **Import (.json / text)**, **Export All (.json)**, **Export Current (.md)**, and **Help & Shortcuts**. All modes share `chrome.storage.local` with real-time sync.
- **One-Click Cross-Tab Send**:
  - Click **`Send`** in **Templates**, **Composer** preview, the floating action bar, or the PiP window to inject the prompt (with `{{variable}}` substitution applied) directly into the target input box. In embedded mode, sending targets the host webpage by default without stealing focus.
  - To lock a specific input box, **right-click the input → Set as target input** (or press **`Alt + Shift + S`**), or open the target chip next to **Send** (or **`⚙ Settings → Send Target & Options`**) to pick a tab and toggle **Append / Replace**, **Focus target tab**, and **Auto-submit (Enter)**.
- **Right-Click Save to Library**: select text on any webpage and **right-click → Save to Prompt Library** to append it into the `"网页收藏"` category.
- **Migrating from Single-File / Online Web**: because browsers isolate `localStorage` across origins (`file://`, `https://`, and `chrome-extension://`), export a `.json` backup from the web/single-file version first, then import it once via **`⚙ Settings → Import`** in the extension. After that, every extension window stays in sync automatically.
- **Permissions**: the extension runs strictly locally with no external servers. `<all_urls>` and `web_accessible_resources` are used solely to mount the isolated local overlay (Shadow DOM + `iframe`), save selected text on right-click, and inject prompts into user-selected input boxes (supports standard `textarea`/`input` as well as React, ProseMirror, Lexical, Quill, and Slate editors).

### 3. Offline Single-File Version

If you prefer not to install an extension or go online:

1. Download **`提示词管理.html`** (self-contained bundle with the latest CSS and JS inlined).
2. Double-click to open it directly in any modern browser (Chrome, Edge, Safari, etc.).

---

## Core Features

### 1. Templates (Standalone Finished Prompts)
- Saved snapshots from **Composer**, fully decoupled from **Composer** and **Library**.
- Large editable title, notes, tag management, and sidebar tag filter bar.
- Color-coded block preview with segment count, character count, token estimate, and timestamp.
- Independent text editing mode, plus one-click "Create Composer from Template".

### 2. Composer (Modular Assembly)
- Paste a prompt and split it by **line** or **sentence** into color-coded block groups.
- **Block actions**: click to enable/disable, clean SVG action bar (move left/right, collapse, edit, delete), drag-and-drop reordering (`Alt + ← / →` also supported). Collapsed blocks show only the short group name in the live preview, distinguished with harmonious shades inside the same group.
- **Single-select mode**: linked **Library** groups can toggle **Single-select**, highlighting the group border and keeping at most one block active at a time.
- **Separators & Variables**: switch join separators (newline, blank line, comma, Chinese comma, space); auto-detect `{{variables}}` for quick inline fill-in before copy/send.
- **Views & Floating Bar**: stack view (with a right-side frosted floating bar that scales proportionally with zoom when scrolled past the preview) and widescreen split view.

### 3. Library (Reusable Snippets & Color Themes)
- Manage reusable snippet categories with drag reordering synced across all linked Composer groups.
- **6 global color themes** (Vibrant, Minimal Monochrome, Esports Neon, Pastel, Forest Vintage, Traditional Ink) with inter-group hue separation and intra-group tonal harmony. UI buttons follow one unified accent color hierarchy (Apple/Google-inspired neutral styling).

### 4. Scaling, Tooltips & Backups
- Light/dark theme switch and page zoom slider (`75%–200%`, `25%` steps): at `125%–200%`, the **topbar, floating bar, and custom hover tooltips scale up together** (with safe caps to prevent overflow); click the percentage readout to reset to `100%`.
- **Shortcuts**:
  - In-page: `⌘/Ctrl + F` search, `⌘/Ctrl + Shift + F` bulk replace, `⌘/Ctrl + Z` undo delete, `Alt + ← / →` reorder block, `Esc` close dialog.
  - Extension global: `Alt + Shift + S` lock current input, `Alt + Shift + P` open standalone popup.
- Full `.json` export/merge/replace backup and `.md` export (organized under the **`⚙ Settings`** menu in compact/embedded modes).

---

## Project Structure

```text
Prompt-Studio/
├── manifest.json      # Chrome / Edge MV3 extension manifest (v1.2.1)
├── overlay-config.js  # Shared overlay config (global/whitelist/off, rule matching, anchor math)
├── background.js      # Service worker (overlay defaults / context menus / send / popup bounds)
├── content.js         # Content script (3-state embedded overlay, target locking & text injection)
├── popup.html         # Toolbar settings popup markup
├── popup.css          # Toolbar settings popup styles
├── popup.js           # Toolbar settings popup logic (scope, whitelist, state & mode controls)
├── icons/             # Extension icons (16 / 48 / 128 px)
├── index.html         # Web entry & extension page (no inline scripts, MV3 CSP compliant)
├── app.css            # Unified stylesheet (light/dark, responsive dual-column, collapsible sidebar, rich menus)
├── app.js             # Core app logic (chrome.storage.local in extension, localStorage on web)
├── 提示词管理.html     # Self-contained offline single-file bundle
├── README.md          # Chinese documentation (default)
├── README.en.md       # English documentation
├── LICENSE            # MIT License
└── .gitignore         # Git ignore rules
```

---

## License

Released under the [MIT License](LICENSE).
