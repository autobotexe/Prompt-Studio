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

- **Live URL**: <https://autobotexe.github.io/prompt-composer/>
  > Repository owner note: enable via `Settings → Pages → Build and deployment`, select `Deploy from a branch`, branch `main`, folder `/ (root)`.
- **Privacy**: In pure web mode, all data stays inside your browser's `localStorage` and is **never uploaded to any server**. Remember to back up via **Export (.json)** before clearing browser data or switching browsers.

### 2. Chrome / Edge Browser Extension (Recommended)

Includes **per-tab Side Panel, Document Picture-in-Picture always-on-top window, standalone popup window, full-tab editor**, and **one-click cross-tab Send** into target webpage input boxes.

#### Install (Load Unpacked)

1. Download this repository (`Code → Download ZIP`) and unzip it to a permanent folder.
2. Open your browser's extensions page:
   - **Chrome**: `chrome://extensions/`
   - **Edge**: `edge://extensions/`
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the project root folder (the folder containing `manifest.json`).

#### Modes & Cross-Tab Send

- **Per-tab Side Panel (default)**: Click the `P` toolbar icon to open the compact side panel **only on the active tab** (switching to other tabs automatically hides it).
- **Full-Tab Mode**: Click **`⤢ 大屏`** in the compact topbar (or via the **Float ▾** menu) to open the full editor in a separate tab. All modes share `chrome.storage.local` with real-time sync.
- **Floating Windows (remembers size)**: Open the **Float ▾** menu:
  - **Document Picture-in-Picture** (Chrome / Edge 116+): stays on top of web pages for toggling blocks, switching templates, copying, and sending — **automatically remembers your last window width & height**. Falls back to the standalone popup if PiP isn't supported.
  - **Standalone Popup Window** (`Alt + Shift + P`): **automatically remembers its last width, height, and screen position**.
  - *Note*: Chrome/Edge's `chrome.sidePanel` API does not currently expose width read/write APIs, so if you want a remembered custom width (e.g., 30% of your screen), use the standalone popup or PiP window.
- **One-Click Cross-Tab Send**:
  - Click **`Send`** in **Templates**, **Composer** preview, the floating action bar, or the PiP window to inject the prompt (with `{{variable}}` substitution applied) directly into the target input box.
  - Defaults to the currently active webpage. To lock a specific input box, **right-click the input → Set as target input** (or press **`Alt + Shift + S`**), or click the target chip next to **Send** to pick a tab and toggle **Append / Replace**, **Focus target tab**, and **Auto-submit (Enter)**.
- **Right-Click Save to Library**: Select text on any webpage and **right-click → Save to Prompt Library** to append it into the `"网页收藏"` category.
- **Migrating from Single-File / Online Web**: Because browsers isolate `localStorage` across origins (`file://`, `https://`, and `chrome-extension://`), export a `.json` backup from the web/single-file version first, then click **Import** in the extension side panel or full tab once. After that, every extension window stays in sync automatically.
- **Permissions**: The extension runs strictly locally with no external servers. `<all_urls>` is used solely to save selected text on right-click and inject prompts into user-selected input boxes (supports standard `textarea`/`input` as well as React, ProseMirror, Lexical, Quill, and Slate editors).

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
- Light/dark theme switch and page zoom slider (`25%–150%`): at `125% / 150%`, the **topbar, floating bar, and custom hover tooltips scale up together** so controls and hints remain sharp and readable.
- **Shortcuts**:
  - In-page: `⌘/Ctrl + F` search, `⌘/Ctrl + Shift + F` bulk replace, `⌘/Ctrl + Z` undo delete, `Alt + ← / →` reorder block, `Esc` close dialog.
  - Extension global: `Alt + Shift + S` lock current input, `Alt + Shift + P` open standalone popup.
- Full `.json` export/merge/replace backup and `.md` export.

---

## Project Structure

```text
prompt-composer/
├── manifest.json      # Chrome / Edge MV3 extension manifest
├── background.js      # Service worker (per-tab side panel / context menus / send / popup bounds)
├── content.js         # Content script (target locking & rich-editor text injection)
├── icons/             # Extension icons (16 / 48 / 128 px)
├── index.html         # Web entry & extension page (no inline scripts, MV3 CSP compliant)
├── app.css            # Unified stylesheet (light/dark, compact side panel, PiP, scalable tooltips)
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
