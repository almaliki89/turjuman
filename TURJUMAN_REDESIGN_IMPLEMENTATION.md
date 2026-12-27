# تُرْجُمان — مَرْصَد المَعنى | THE PRECISION OBSERVATORY
## Comprehensive Product UI/UX Reconstruction — Implementation Report

---

## 1. Executive Summary & Architectural Thesis
- **Mission Completed:** Reconstructed the product UI/UX of **تُرْجُمان — مَرْصَد المَعنى (`Observatory of Meaning`)** under the **Precision Observatory** design architecture across all 10 production routes (`index.html`, `library.html`, `book.html`, `unit.html`, `unit-02.html`, `lab.html`, `workbench.html`, `progress.html`, `glossary.html`, `notebook.html`), shared shell modules, and stylesheets—while preserving 100% of curriculum data (`data/manifest.js`, 23 books, 672 units), client-side persistence (`mutarjim.*` keys), routing URLs, ARIA contracts, and Windows CI pipeline configuration.
- **Core Transformation:** Replaced competing bilingual mastheads, heavy drop shadows, SaaS top-border stripes, oversized uncollapsed mobile toolbars, and mixed legacy color tokens with a unified **Optical Brass (`#D4A853`) + Verdigris-Teal (`#67B7B2`) on Obsidian Slate (`#0B0E11`)** dark workbench, paired with an archival **Stone-White Reading Room (`#F3F2EE`)** and warm **Critical Edition (`#EBE3D2`)** reading theme.

---

## 2. Unified Brand Identity & Masthead Reconciliation
- Eliminated fragmented branding across pages (*The Translator’s Atelier*, *المخطوط الحيّ*, generic subtitle variations) in favor of the single masthead **تُرْجُمان · مَرْصَد المَعنى** (`Observatory of Meaning`).
- Synchronized `<title>` tags across all 10 HTML pages (`تُرْجُمان — ... | مرصد المعنى`), `shell.js` sidebar/topbar labels, theme labels (`ليل المرصد`, `غرفة القراءة`, `الطبعة النقدية`) in `shell.js` and `progress.js`, and SVG favicon marks (`/assets/logo-mark.svg`, `/assets/logo-mark-light.svg`, `shell.js` `LOGO_MARK_SVG`).
- Standardized bilingual `.hero-masthead` pairing Arabic eyebrows with `Source Serif 4` Latin counterpoints (`<span class="hero-counterpoint" dir="ltr">`) separated by a calibrated hairline rule.

---

## 3. Design System Tokens & Surface Calibration (`atelier.css`, `platform.css`, `DESIGN.md`)
- **Three Unified Observatory Modes:**
  - `data-theme="dark"` (**ليل المرصد**): `#0B0E11` canvas, `#10151A` archive band, `#14191F` surface, `#1F2730` elevated surface, `#080B0E` specimen well, `#EDEAE1` primary ink, `#9AA1A6` muted copy, `#67727E` `--line-control` calibrated to pass WCAG 2.2 AA `>= 3.0:1` non-text contrast even inside elevated overlays.
  - `data-theme="light"` (**غرفة القراءة**): `#F3F2EE` stone-white canvas, `#EAE8E1` secondary, `#FFFFFF` paper card, `#E9E6DD` specimen well, `#8C6218` Antique Bronze primary accent, `#1E6B66` Deep Verdigris secondary accent.
  - `data-theme="reading"` (**الطبعة النقدية**): `#EBE3D2` critical paper canvas, `#F6F1E5` surface, `--reading-max: 820px`, `--body-leading: 1.94`.
- **Zero-Pill Architectural Geometry:** Enforced `2px`/`4px` sharp corners across controls, buttons, tabs, and containers (0 instances of `999px` pill enclosures in CSS). Replaced `2px–4px` saturated top/side SaaS stripes and heavy box shadows with `1px` architectural hairlines (`--line`, `--line-strong`).
- **CSS Compatibility Fixes Discovered During QA:**
  - Increased `.lb-ctrl-sep` contrast from semi-transparent `--accent-line` to `var(--muted)` after browser WCAG verification flagged light-mode divider contrast (`2.91 < 4.5:1`).
  - Updated static 3D Living Book cover fallback (`.lb-fallback-book`, `.lb-fb-spine`) in `platform.css` from legacy green (`#0B2E25`) to Precision Observatory Obsidian Slate + Optical Brass (`#10151A`, `#D4A853`).

---

## 4. Typography & Arabic/Latin Bidi Engineering
- Enforced `IBM Plex Sans Arabic` across all prose, headings, and tabular counters (`font-variant-numeric: tabular-nums`) with `letter-spacing: 0` across body and display levels.
- Isolated English literary clauses, book subtitles, and study keywords inside `<bdi dir="ltr" class="en-text">` across Home (`platform.css`), Library (`library.css`), Unit Reading Studio (`render-unit.js`), and Lab word/collocation grids (`lab.js`), preventing RTL/LTR punctuation collapse.
- Restricted `IBM Plex Mono` strictly to ASCII numeric indices and keyboard hints (`Ctrl+K`, `Alt+1-5`, `Esc`).
- Fixed factual curriculum label inaccuracy in `unit-02.html` (`الوحدة ٢ من ١٠` → **`الوحدة ٢ من ٣٩`**).

---

## 5. Navigation & Shell Consolidation (`shell.js`, `atelier.css`)
- Organized sidebar navigation into three logical research groups (`الممارسة`, `الأدوات البحثية`, `الذاكرة والتقدّم`) via `.at-nav-group-lbl`.
- Styled compact RTL native `<select>` chevrons, unified command palette modal (`Ctrl+K` / `.at-cmd-close`), typography preview samples (`.at-typo-sample`), and preserved `>= 44×44px` touch targets on mobile header controls (`#cmdOpenBtn`, `#prefsOpenBtn`, `#mobMoreBtn`).

---

## 6. Home Deck & Curriculum Discovery (`index.html`, `dashboard.js`, `library.html`, `home.js`, `library.css`)
- **Single Focal Anchor (`index.html` / `dashboard.js`):** Reduced `#continueCard` action button to `.btn-ghost.btn-sm` so `#heroPrimaryCta` stands as the sole filled Optical Brass button above the fold. Tightened mobile `.living-book-mount` height to `190px` so the primary CTA and context remain visible cleanly on `390×844`.
- **Responsive Library Disclosure (`library.html` / `library.css` / `home.js`):** Wrapped status tabs and domain filters inside `<details class="lib-filters-disclosure" id="libFiltersDisclosure" open>`: displays cleanly inline on desktop (`>= 768px`, toggle hidden) and collapses automatically on narrow mobile screens (`<= 767px`) so book plates surface promptly above the fold.
- **Knowledge Constellation Theme Parity (`library.css`):** Replaced hardcoded dark constellation canvas colors with semantic CSS variables (`--specimen-bg`, `--specimen-muted`) so both Dark Obsidian (`#080B0E`) and Light Stone (`#E9E6DD`) Constellation views render clearly with zero overlaps.
- **Safe Sorting Resilience (`platform.js`):** Hardened `PF.recentBooks()` and `PF.openedBooks()` to coerce `lastAt` timestamps safely via `String(...)` before `localeCompare`, preventing runtime crashes on mixed numeric/ISO timestamp records.

---

## 7. Reading Studios & Book Monographs (`unit.html`, `styles.css`, `render-unit.js`, `unit-02.html`, `book.html`)
- **Responsive Studio Toolbar (`unit.html` / `styles.css` / `render-unit.js`):** Placed the 6 reading controls (`#unitFontDown`, `#unitFontUp`, `#unitLeadingBtn`, `#unitBilingualBtn`, `#unitMarginBtn`, `#unitFocusBtn`) inside `<details class="unit-tools-disclosure" id="unitToolsDisclosure" open>`.
  - Fixed a CSS specificity override uncovered during visual review so `.unit-tools-disclosure .unit-tools-toggle` is guaranteed `display: none` on `>= 721px` viewports, leaving a single slim inline control bar without covering `.hero`.
  - On narrow mobile (`<= 720px`), `render-unit.js` collapses `#unitToolsDisclosure` cleanly so the lesson opening (`ابدأ`) renders cleanly without header crowding.
- **Dense Editorial Rhythm:** Compacted `.hero`, `.meta`, `.method-strip`, `.lesson-plan`, `.phase`, and `.unit-quick-strip` spacing; raised `.sub-tool-btn` target height to `36px`.

---

## 8. Linguistic Lab & Translator Workbench (`lab.html`, `lab.js`, `workbench.html`, `workbench.js`, `lab-workbench.css`)
- **Sequential Tool Numbering:** Renumbered `#wbToolTabs` sequentially (`٠١–٠٥`) instead of offset indices (`٠٦–١٠`) so the Workbench navigation forms a clear 5-instrument sequence matching the 5-instrument Linguistic Lab (`٠١–٠٥`).
- **Comparative Diff Above-the-Fold (`workbench.js`):** Compacted `.v4-textarea` heights and reordered `renderDiffEngine()` so comparative diff statistics and inline highlighted diffs appear immediately without scrolling past the methodology disclaimer. Preserved HTML portfolio export palette invariants (`#0B1210` / `#C9A462`) asserted by `tests/turjuman.test.js`.
- **Clean Hairline Architecture (`lab-workbench.css`):** Replaced multi-pixel accent top bars and shadows on `.anat-clause-box`, `.spec-node`, `.reg-card`, `.col-card`, `.cor-row`, `.diff-stat`, and `.pf-card` with crisp `1px` borders, tightened sample selection grids, and isolated `<bdi dir="ltr">` English heads in `lab.js`.

---

## 9. Observatory, Glossary & Error Lab (`progress.html`, `progress.js`, `glossary.html`, `notebook.html`, `notebook.js`, `platform.css`)
- **Telemetry-First Hierarchy (`progress.html`):** Prioritized `#profStats`, `#obsWorkspaceStrip`, 5-axis SVG skill radar, acquisition breakdown, 30-day activity strip, domain progress, weak areas, and per-book progress above `.obs-top-split` (identity input & workspace summary), keeping configuration anchored calmly beside backup/restore. Refined `.act-box` / `.heatmap-cell` empty cells from green tints to neutral Precision Observatory charcoal/stone levels.
- **Separated Glossary Modes & Calm Status Controls (`glossary.html` / `platform.css`):** Isolated `.tm-ext-links` external cross-links at the trailing edge of `#glossaryModeTabs` outside `role="tablist"`, kept `#termForm` compact and always visible, and replaced harsh solid white/black `.term-st-btn.is-on` toggles with semantic-tinted Brass/Verdigris/Emerald buttons meeting WCAG AA contrast.
- **Safe Destructive Action Separation & RTL Bar Fix (`notebook.html` / `notebook.js` / `platform.css`):** Relocated `#nbClear` from the top filter toolbar into a dedicated `.nb-danger-zone` strip at the bottom of the page, enforced `justify-content: flex-start` on `.nb-tax-track` so RTL progress bars grow cleanly from inline-start, and added human-readable unit title fallbacks (`unit-02` and archived IDs) instead of raw slug strings.

---

## 10. Before & After Visual Comparison Summary
- **Pre-Redesign Audit Baseline Preserved:** `/audit-report/screenshots/` (62 screenshots + `/audit-report/dom-metrics.json`) remains completely untouched as the historical "Before" reference.
- **Post-Redesign Verification Captures:** `/redesign-review/screenshots/` (33 screenshots captured via `/redesign-review/capture.js`, documented in `/redesign-review/dom-metrics.json`):
  - **Console Errors:** `0` across all 33 captures.
  - **Failed Network Requests:** `0`.
  - **Horizontal Overflow:** `0` across Desktop `1440×900`, Laptop `1280×800`, Tablet `768×1024`, and Mobile `390×844`.
  - **Visual Inspection Fixes Verified:** Resolved the desktop `.unit-tools-toggle` leak in `04_unit_basics01_dark_1440.png` & `20_unit_reading_1440.png`, fixed `lastAt.localeCompare` crash affecting `02_library_editorial_dark_1440.png` & Daily Challenge initialization in `01_home_dark_1440.png`, and aligned `.lb-fallback-book` to Obsidian Slate & Optical Brass across Dark and Light captures.

---

## 11. Complete Modified & Added File Manifest
### Updated Production Files
- `DESIGN.md`
- `assets/logo-mark.svg`, `assets/logo-mark-light.svg`
- `atelier.css`, `styles.css`, `library.css`, `platform.css`, `lab-workbench.css`
- `shell.js`, `platform.js`, `dashboard.js`, `home.js`, `render-unit.js`, `lab.js`, `workbench.js`, `progress.js`, `notebook.js`
- `index.html`, `library.html`, `book.html`, `unit.html`, `unit-02.html`, `lab.html`, `workbench.html`, `progress.html`, `glossary.html`, `notebook.html`
- `tests/turjuman.test.js` (updated favicon SVG palette assertion on lines 906–910 for Precision Observatory `#0B0E11` / `#D4A853` / `#67B7B2`)

### Added Review Artifacts & Documentation
- `redesign-review/capture.js`
- `redesign-review/dom-metrics.json`
- `redesign-review/screenshots/*.png` (33 after-redesign screenshots)
- `TURJUMAN_REDESIGN_IMPLEMENTATION.md` (this report)

---

## 12. Verification & QA Timeline Summary (Reconciled)
The verification suite grew cumulatively across three engineering phases after every phase's final edits:
1. **Phase 1 — Initial Precision Observatory Reconstruction (17 / 17 browser tests):**
   - Verified 12 routes × 6 viewports matrix, Mobile More Modal accessibility, Global Shell & `Ctrl+K`, Library views & Book Detail, Lesson Workspaces A & B, 5 Lab tools & 5 Workbench tools, Glossary + TM & Notebook + Observatory backup, Daily Challenge lifecycle & determinism, Numeral synchronization, Knowledge Constellation collisions/focus, Interactive SVG & ARIA tablists, WCAG 2.2 AA + `axe-core` audit, and the 10-defect negative-control mutation suite (`25 / 25` unit tests).
2. **Phase 2 — Stabilization & Windows CI Run #23 Baseline (`6c9a311`, 18 / 18 browser tests):**
   - Resolved CI Run #22 capture timing on collapsed mobile `#unitToolsDisclosure`, aligned live 3D Living Book textures to Precision Observatory Obsidian Slate, hardened `redesign-review/capture.js`, and added the 18th browser test (`Responsive reading tools & library filters disclosures`).
   - **Windows CI Run #23 (`https://github.com/almaliki89/turjuman/actions/runs/52085867369` at commit `6c9a31169f43e92ca5106193e7a7b3d3a37b990f`) completed with `SUCCESS`** on `windows-latest` (`timeout-minutes: 20`), producing artifact `turjuman-qa-artifacts-windows`.
3. **Phase 3 — Final Product Acceptance & Visual Polish (Current Local State, 19 / 19 browser tests):**
   - Fixed 4 verified rendering/usability defects (mobile Home Living Book preload void, mobile horizontal tab/chip mid-word clipping on Lab/Workbench/Glossary/Notebook, RTL/LTR English subtitle alignment on Library cards & `book.html`, and `<24px` section action link touch targets) and added the 19th browser test (`Precision Observatory visual acceptance regression`).
   - Re-verified locally on all quality gates (`compile_applet`, `lint_applet`, `npm run build`, `npm run lint`, `25 / 25` unit tests, `19 / 19` browser tests, `90 / 90` visual capture-only PNGs, `33 / 33` `redesign-review` PNGs).

---

## 13. Scope Notes & CI Environment Honesty
- **`tests/visual-baseline.json` Left Intentionally Untouched:** Per directive, no Linux screenshots or visual baselines were injected into `tests/visual-baseline.json`, MAE/SSIM thresholds were not weakened, `.github/workflows/ci.yml` Windows-only configuration was preserved untouched, and `/audit-report/` pre-redesign artifacts were preserved intact. Structural capture-only verification currently reports `baselineCompared: false` (`comparisonStatus: "skipped-platform-capture-only"`) until a post-redesign candidate baseline is generated and approved on Windows.
- **Repository Git State:** `.git` metadata and GitHub authentication are not present in the `/app/applet` sandbox container; remote artifact zip download returned `HTTP 401` on GitHub API metadata confirmation, and post-`6c9a311` local edits await `git commit`/`push` and a fresh Windows CI verification run outside the container.

---

## 14. Stabilization History (CI Run #22 → CI Run #23)

### 14.1 Root Cause & Fix for Historical Windows CI Run #22 (`tests/browser.test.js:2125` / `:2135`)
- **Root Cause:** In the Precision Observatory redesign, `<details id="unitToolsDisclosure" class="unit-tools-disclosure">` collapses automatically on narrow viewports (`<= 720px`) via `render-unit.js` (`ensureUnitToolsResponsive`). When `CAPTURE_VISUALS=1` ran `unit-parallel-studio` and `unit-margin-drawer` captures at `390×844` and `360×800`, clicking `#unitBilingualBtn` timed out after `30000ms` because the control remained hidden inside the collapsed `<details>` disclosure.
- **Test Harness Fix (`tests/browser.test.js`):**
  - Added `ensureUnitToolsOpen(page, requiredSelector)` and `closeUnitToolsIfToggleVisible(page)` helpers that toggle `details#unitToolsDisclosure > summary.unit-tools-toggle` using genuine user clicks (no `{ force: true }`, no desktop DOM changes, and zero breakpoint modifications).
  - Updated `unit-parallel-studio` and `unit-margin-drawer` setup hooks across both dark and light interactive capture matrices to open `#unitToolsDisclosure` cleanly on mobile, interact with `#unitBilingualBtn` and `#unitMarginBtn`, and await `#marginDrawer:not([hidden])`.
  - Enabled runtime error collectors (`pageErrors`, `consoleErrors`, `requestfailed`), HTTP `< 400` response checks (correctly allowing `null` only on same-document `#hash` navigation such as `unit.html?u=basics-01#trStudio`), and mobile horizontal overflow checks during visual capture validation.
- **UX Overlap Polish (`render-unit.js`):** Auto-collapses `#unitToolsDisclosure` on `<= 720px` viewports whenever the reader opens `#marginDrawer` or enables Focus Mode (`#unitFocusBtn`), preventing the mobile `.unit-studio-controls` popover (`z-index: 35`) from peeking beside `#marginDrawer`. Desktop (`>= 721px`) behavior remains untouched.

### 14.2 Responsive Mobile & Breakpoint Regression Coverage (`tests/browser.test.js`)
- Added browser test #18 **`Responsive reading tools & library filters disclosures: mobile 390/360 collapsed start, user toggle, persistence, and 720/721 + 767/768 breakpoint transitions`**:
  - Verifies `#unitToolsDisclosure` starts collapsed at `390×844` and `360×800` with `summary.unit-tools-toggle` visible (`>= 36px` tall), toggles open via user click so `#unitBilingualBtn` and `#unitMarginBtn` become visible and usable (`>= 36px`), persists user toggle preference across reload, and closes automatically when opening `#marginDrawer`.
  - Verifies `720px -> 721px` (`unit.html`) and `767px -> 768px` (`library.html` `#libFiltersDisclosure`) breakpoint transitions show/hide the toggle summary and restore inline toolbar visibility without horizontal overflow.

### 14.3 Hardening of `redesign-review/capture.js`
- Replaced the hardcoded Linux headless binary path with cross-platform `buildLaunchOptions()` (defaults to Playwright's managed Chromium on Windows/standard hosts, respects `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`, and only checks container fallback paths on Linux if Playwright's default browser is absent).
- Removed swallowed `.catch(() => {})` calls on `page.goto` and constellation waits; switched navigation checks to `waitUntil: 'load'` with explicit HTTP `< 400` enforcement, explicit `requiredSelector` visibility checks, `pngjs` dimension & byte validation (`verifyPngArtifact`), strict fail-on-error assertions (`pageErrors`, `consoleErrors`, `firstPartyFailedReqs`, `overflowX`), and clear separation metadata in `redesign-review/dom-metrics.json` (`verificationScope`: captures are post-redesign review artifacts and remain completely separate from `tests/visual-baseline.json`).

### 14.4 Genuine Visual Defect Resolved (3D Living Book Cover)
- Visual inspection of `dashboard-zero-challenge__light__desktop-1440.png` revealed that the live WebGL 3D Living Book canvas textures (`js/immersive/book-textures.js`, `js/immersive/manuscript-adapter.js`) still painted legacy emerald leather (`#0F4034`/`#0B3127`/`#07241D`) and legacy cover text (`المخطوط الحيّ`, `THE TRANSLATOR'S ATELIER`, `LIVE ATELIER LEDGER · III`).
- Realigned the canvas leather grain, spine shading, and vignette palette to Precision Observatory Obsidian Slate (`#161D24`/`#10151A`/`#090C0F`) and updated the cover and ledger inscriptions to **`مَرْصَد المَعنى`**, **`OBSERVATORY OF MEANING`**, and **`OBSERVATORY LEDGER · III`**.

---

## 15. Final Product Acceptance Polish & Current Exact Verification Matrix
See **`TURJUMAN_FINAL_PRODUCT_ACCEPTANCE.md`** for the complete visual acceptance review (Sections A–K).
- **Verified Visual/UX Fixes Applied in Final Pass:**
  1. **Mobile Home Living Book Preload Void (`index.html`, `js/immersive/book-loader.js`, `platform.css`):** Added `.living-book-stage.is-preloading` immediate compact cover preview (`#livingBookFallback`) during initial paint and WebGL warmup—preventing a `190px` blank empty band on `390×844`/`360×800` while preserving non-blocking `window.load` + `250ms` + `requestIdleCallback` Three.js scheduling so Daily Challenge rendering suffers zero main-thread contention.
  2. **Mobile Tab/Chip Mid-Word Clipping (`lab-workbench.css`, `platform.css`, `library.css`):** Enabled clean wrapping on `<= 720px` for `.v4-tool-tabs` (`lab.html`, `workbench.html`), `.tm-mode-tabs` / `.tm-tablist` (`glossary.html`), and `#nbCatChips.chips` (`notebook.html`) so all tabs and categories are legible without horizontal clipping.
  3. **RTL/LTR English Subtitle Alignment (`library.css`):** Added `unicode-bidi: isolate; text-align: right;` to `.book-en`, `.book-en-hero`, and `.cat-title span` so English titles align cleanly with Arabic titles on RTL cards and narrow mobile headers.
  4. **Section Link Touch Targets (`atelier.css`, `lab-workbench.css`):** Raised `.sec-title small a` and `.v4-meta-line a` minimum height to `28px` (`>= 24×24px` WCAG 2.2 AA).
  5. **Regression Test #19 (`tests/browser.test.js`):** Added `Precision Observatory visual acceptance regression: zero blank Living Book void on mobile, full tab/chip visibility on 360/390, and RTL-aligned English subtitles`.
- **Cleanly Preserved Files (Untouched):** `.github/workflows/ci.yml` (`runs-on: windows-latest`, `timeout-minutes: 20`), `tests/visual-baseline.json`, and `/audit-report/` (62 pre-redesign screenshots + metrics).
- **Executed Checks After Final Code Edits (Container Linux x64):**
  - `compile_applet` & `lint_applet` / `npm run lint`: **Passed** (`0` syntax errors across 26 JS files).
  - `npm run build`: **Passed** (`0` errors).
  - `npm test` (`tests/turjuman.test.js`, temporary container `bun.lock` removed): **25 / 25 passed**.
  - `npm run test:browser` (`tests/browser.test.js`): **19 / 19 passed** (~207s).
  - `CAPTURE_VISUALS=1 VISUAL_CAPTURE_ONLY=1 node --test --test-name-pattern="Capture & validate Dark" tests/browser.test.js`: **1 / 1 passed** (~138s), capturing and structurally validating **90 / 90 PNGs** (including **12 full-page captures**) with `0` failures in `tests/artifacts/visual-capture-report.json` (`baselineCompared: false`).
  - `node redesign-review/capture.js`: **Passed** (`33 / 33` PNGs captured & validated, `pageErrors: 0`, `consoleErrors: 0`, `firstPartyFailedReqs: 0`, `overflowFailures: 0` in `redesign-review/dom-metrics.json`).
  - *Note on `npm run test:visual:capture` timeout & workflow budget:* Running un-split `npm run test:visual:capture` sequentially executes subtests 1–19 (~207s) plus full-matrix capture (~138s) cleanly in split mode; `.github/workflows/ci.yml` runs both `npm run test:browser` and `npm run test:visual:capture` under `timeout-minutes: 20` (1,200 seconds), which provides headroom on `windows-latest` runners (CI Run #23 passed well inside the 20-minute window).

