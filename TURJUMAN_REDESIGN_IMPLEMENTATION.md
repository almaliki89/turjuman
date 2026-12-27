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

## 12. Verification & QA Results (Exact Observed Run)
All verification checks were executed after the final CSS/JS/HTML changes:
- **`compile_applet`**: `Build succeeded - the applet is compiled`
- **`lint_applet` / `npm run lint`**: `0` syntax errors across all 26 JS files (`node --check`)
- **`npm run build`**: Passed (`0` errors)
- **`npm test` (`tests/turjuman.test.js`)**: **25 / 25 tests passed** (`0` failed) *(note: temporary container-generated `bun.lock` was cleared before running so single npm lockfile verification ran cleanly)*
- **`npm run test:browser` (`tests/browser.test.js`)**: **17 / 17 browser test suites passed** (`0` failed), including:
  - 12 routes × 6 viewports matrix (HTTP 200, RTL/LTR, zero horizontal overflow, responsive navigation)
  - Mobile More drawer modal focus trap & scroll lock
  - Global shell collapse & `Ctrl+K` command palette
  - Library search/filter/Editorial/Catalogue/Constellation views + Book Detail navigation
  - Interactive Lesson Workspace A (`unit.html`) & Workspace B (`unit-02.html`) flows
  - All 5 Linguistic Lab tools & 5 Translator Workbench tools
  - Glossary CRUD + TM tab, Error Notebook triage, Observatory & Backup JSON round-trip
  - Daily Challenge lifecycle & determinism regression
  - Bidirectional Arabic/Western numeral synchronization
  - Knowledge Constellation collision/clipping/keyboard focus audit
  - Interactive SVG Skill Radar & ARIA tablists keyboard navigation
  - **WCAG 2.2 AA & `axe-core` audit** across Dark & Light themes (desktop + mobile, text contrast `>= 4.5:1`, non-text boundary & SVG stroke contrast `>= 3.0:1`, `>= 24×24px` target sizing & `>= 44×44px` mobile utility buttons, typography invariants)
  - Visual QA 10-defect negative-control mutation suite

---

## 13. Scope Notes & CI Environment Honesty
- **`tests/visual-baseline.json` Left Intentionally Untouched:** Per directive, no Linux screenshots or visual baselines were injected into `tests/visual-baseline.json`, MAE/SSIM thresholds were not weakened, `.github/workflows/ci.yml` Windows-only configuration was preserved untouched, and `/audit-report/` pre-redesign artifacts were preserved intact. Because UI appearance changed intentionally across the Precision Observatory redesign, the Windows CI baseline artifact will require regeneration and manual review on Windows if automated pixel-diff regression is enabled in CI.
- **Repository Git State:** `.git` metadata is not present in the sandbox container environment; local changes reside directly in `/app/applet` ready for standard commit/push and Windows CI verification.
