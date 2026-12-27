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

## 10. Before & After Visual Capture Summary
- **Pre-Redesign Audit Baseline Preserved:** `/audit-report/screenshots/` (62 screenshots) remains untouched as the historical "Before" reference.
- **Post-Redesign Review Captures:** `/redesign-review/screenshots/` (33 screenshots captured via `/redesign-review/capture.js`, documented in `/redesign-review/dom-metrics.json`, `generatedAt: 2026-12-27T09:49:05.329Z`):
  - **Capture & Structural Validation:** `33/33` PNGs captured, `pageErrors: 0`, `consoleErrors: 0`, `firstPartyFailedReqs: 0`, `overflowFailures: 0` (max `overflowX: 0`).
  - **Evidence Scope:** `dom-metrics.json` records `verificationScope.visuallyReviewed: false` and `baselineCompared: false`. These captures cover 14 URL entries across `1440×900`, `1280×800`, `768×1024`, and `390×844` (not `360px` or light themes below `1440px`), and remain separate from `tests/visual-baseline.json`.
  - **Key Historical Fixes Reflected:** Resolved the desktop `.unit-tools-toggle` leak (`04_unit_basics01_dark_1440.png`, `20_unit_reading_1440.png`), `lastAt.localeCompare` crash (`02_library_editorial_dark_1440.png`, `01_home_dark_1440.png`), and Obsidian Slate + Optical Brass `.lb-fallback-book` styling.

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
The redesign and verification progressed cumulatively across four verified repository milestones:
1. **Phase 1 — Initial Precision Observatory Reconstruction (`bbd5cef`, historical CI Run #22 `failure`):**
   - Reconstructed UI/UX across all 10 routes with 25 unit tests and 17 browser tests defined at that milestone. Windows CI Run #22 (`52079591097`) failed because collapsed mobile `#unitToolsDisclosure` blocked `unit-parallel-studio` / `unit-margin-drawer` visual capture interactions.
2. **Phase 2 — Responsive Test Stabilization (`6c9a311`, historical CI Run #23 `success`):**
   - Fixed mobile disclosure handling in `tests/browser.test.js` and `render-unit.js`, aligned live 3D Living Book textures (`js/immersive/book-textures.js`, `js/immersive/manuscript-adapter.js`) to Obsidian Slate, hardened `redesign-review/capture.js`, and added browser test #18 (`Responsive reading tools & library filters disclosures`).
   - **Windows CI Run #23 (`https://github.com/almaliki89/turjuman/actions/runs/52085867369` at `6c9a31169f43e92ca5106193e7a7b3d3a37b990f`)** completed with **`success`** on `windows-latest` (`timeout-minutes: 20`).
3. **Phase 3 — Mobile Living Book Fallback, Tab/Chip Wrapping & RTL Subtitle Fixes (`5d57cec`, CI Run #24 `success`):**
   - Improved the **pre-existing** `#livingBookFallback` element (already present in `index.html`; `index.html` was **not** modified in `5d57cec`) via `js/immersive/book-loader.js` and `platform.css`, wrapped narrow mobile tabs/chips (`lab-workbench.css`, `platform.css`, `library.css`), aligned English book subtitles inside RTL layouts (`library.css`), raised inline section link touch targets (`atelier.css`, `lab-workbench.css`), and added browser test #19 (`Precision Observatory visual acceptance regression`).
   - Commit **`5d57cec001451472ca3b27d47aa9014ce36af044`** is pushed to `main` (verified via GitHub API), and **Windows CI Run #24 (`https://github.com/almaliki89/turjuman/actions/runs/52155399079`)** completed with **`success`** (`2026-12-27T18:52:23Z`–`18:59:49Z`, job `161275790412`, all 14 executed steps `success`, 2 candidate-baseline steps `skipped` as expected on `push`).
4. **Phase 4 — Documentation Reconciliation & Manual Spot-Check Audit (This Pass):**
   - Updated `TURJUMAN_FINAL_PRODUCT_ACCEPTANCE.md` and `TURJUMAN_REDESIGN_IMPLEMENTATION.md` to match verified CI Run #24 metadata, commit `5d57cec` diffs, source test definitions (`25` unit, `19` browser), and actual manual PNG inspection scope (20 of 33 `redesign-review/screenshots/` PNGs directly inspected). No application, CSS, test, CI, or baseline files were changed in this documentation pass.

---

## 13. Scope Notes & CI Environment Honesty
- **`tests/visual-baseline.json` Untouched:** Size `2,244,850` bytes, `sha256:7b53cd06a4bd38c7977f72daeb23c6de2865138d6657ea95c967d2c8bbdb1373`. No Linux screenshots were written into it, MAE/SSIM thresholds were not weakened, `.github/workflows/ci.yml` Windows-only configuration was preserved untouched, and `/audit-report/` pre-redesign artifacts remain intact. Visual baseline comparison remains **not performed / pending** a Windows `workflow_dispatch` candidate baseline review.
- **Unauthenticated Artifact/Log Boundary:** GitHub API metadata confirmed Run #24's commit (`5d57cec`), step outcomes, and artifact `turjuman-qa-artifacts-windows` (`id: 17993559061`, `10,769,669` bytes, `sha256:df4a987788672a2c6cbd7273358073bb249c4ca01771081f78ae33f5e6c459b1`). Because this environment has no GitHub credentials (`HTTP 401` on artifact zip download, `HTTP 403` on raw workflow/job logs), Run #24's Windows stdout test counts and Windows-rendered PNGs inside the archive were not inspected locally.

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

## 15. Final Product Acceptance Polish (`5d57cec`) & CI Run #24 Verification
See **`TURJUMAN_FINAL_PRODUCT_ACCEPTANCE.md`** for the complete evidence-based acceptance report (Sections A–K, verdict: **`ACCEPTED WITH LIMITATIONS`**).
- **Changes Pushed in Commit `5d57cec001451472ca3b27d47aa9014ce36af044`:**
  1. **Mobile Home Living Book Preloading Behavior (`js/immersive/book-loader.js`, `platform.css`):** Improved behavior of the **pre-existing** `<div class="living-book-fallback" id="livingBookFallback" hidden>` element in `index.html` (`index.html` itself was **not** modified in `5d57cec`). Added `.living-book-stage.is-preloading`, `showPreloadCover()`, `isFocusMode()` guards, diagnostic fallback check before `hideFallback()`, and compact mobile fallback sizing (`138×184px` / `min-height: 190px`) while keeping non-blocking `window.load` + `250ms` + `requestIdleCallback` Three.js scheduling.
  2. **Mobile Tab/Chip Wrapping (`lab-workbench.css`, `platform.css`, `library.css`):** Enabled clean wrapping at `<= 720px` for `.v4-tool-tabs` (`lab.html`, `workbench.html`), `.tm-mode-tabs` / `.tm-tablist` / `.tm-ext-links` (`glossary.html`), and `#nbCatChips.chips` (`notebook.html`).
  3. **RTL/LTR English Subtitle Alignment (`library.css`):** Set `unicode-bidi: isolate; text-align: right;` (retaining `direction: ltr`) on `.book-en`, `.book-en-hero`, and `.cat-title span`.
  4. **Section Link Touch Targets (`atelier.css`, `lab-workbench.css`):** Raised `.sec-title small a` and `.v4-meta-line a` to `display: inline-flex; align-items: center; min-height: 28px; padding: 2px 4px;`.
  5. **Regression Test #19 (`tests/browser.test.js`):** Added `Precision Observatory visual acceptance regression: zero blank Living Book void on mobile, full tab/chip visibility on 360/390, and RTL-aligned English subtitles` (+106 lines).
- **Preserved Files (Untouched):** `.github/workflows/ci.yml` (`runs-on: windows-latest`, `timeout-minutes: 20`), `tests/visual-baseline.json` (`2,244,850` bytes), and `/audit-report/` (`62` historical screenshots).
- **Windows CI Run #24 Status (Verified via GitHub Actions API):**
  - Run `52155399079` (`https://github.com/almaliki89/turjuman/actions/runs/52155399079`) tested `5d57cec001451472ca3b27d47aa9014ce36af044` on `windows-latest` (`2026-12-27T18:52:23Z`–`18:59:49Z`): **14/14 executed steps `success`** (`npm ci` 7s, Playwright install 23s, build 2s, lint 2s, unit tests 2s, browser suite 144s, capture-only visual validation 237s, artifact upload 2s); **2/2 candidate-baseline steps `skipped`** (expected on `push`).
  - Artifact `turjuman-qa-artifacts-windows` (`id: 17993559061`, `10,769,669` bytes) uploaded (`expired: false`); download returned `HTTP 401` and raw step logs returned `HTTP 403` without authentication.
  - Current repository test definitions: `25` tests in `tests/turjuman.test.js`, `19` tests in `tests/browser.test.js` (including Test #14 `axe-core` WCAG 2.2 AA automated audit across 13 desktop + 4 mobile routes + overlay states).
- **Remaining Follow-Up (Outside Documentation Scope):** Authenticated review of Run #24 Windows artifacts/logs, Windows candidate baseline generation and approval (`workflow_dispatch` with `refresh_windows_visual_baseline=true`), manual visual review of uncaptured mobile/360px/light states, and manual assistive-technology (NVDA/Narrator/JAWS/VoiceOver) testing.


