# تُرْجُمان — مَرْصَد المَعنى | THE PRECISION OBSERVATORY
## Final Visual Excellence, Product Acceptance & Quality Engineering Report

---

## A. Executive Acceptance Summary

- **Verdict:** **ACCEPTED WITH VERIFIED FIXES — PENDING WINDOWS BASELINE REGENERATION & POST-POLISH CI RUN**
- **Evaluated Product:** **تُرْجُمان — مَرْصَد المَعنى (`Observatory of Meaning`)** (`almaliki89/turjuman`, branch `main`).
- **CI Reference:** Windows CI Run #23 (`https://github.com/almaliki89/turjuman/actions/runs/52085867369` at commit `6c9a31169f43e92ca5106193e7a7b3d3a37b990f`, status `SUCCESS`), followed by the final local product-acceptance audit, defect remediation, regression test addition, and full Linux/Chromium re-verification documented below.
- **What Was Verified Directly:**
  - Inspected all 10 production routes (`index.html`, `library.html`, `book.html`, `unit.html`, `unit-02.html`, `lab.html`, `workbench.html`, `progress.html`, `glossary.html`, `notebook.html`), including query modes (`library.html?view=editorial|catalogue|constellation`, `unit.html?u=basics-01`, all 5 Lab tools, all 5 Workbench tools), across Dark (`ليل المرصد`), Light (`غرفة القراءة`), and Reading (`الطبعة النقدية`) modes and across Desktop (`1440×900`/`1000`), Laptop (`1280×800`), Tablet (`768×1024`), and Mobile (`390×844`, `360×800`) viewports via `tests/artifacts/screenshots/` (90 PNGs), `redesign-review/screenshots/` (33 PNGs), and live Playwright DOM/computed-style inspection.
  - Resolved **4 genuine visual/usability defects** discovered during screenshot review (`index.html`, `js/immersive/book-loader.js`, `platform.css`, `lab-workbench.css`, `library.css`, `atelier.css`) and locked them down with a new Playwright regression test (`#19` in `tests/browser.test.js`).
- **Explicit Evidence & Boundary Honesty:**
  - GitHub API confirmed Windows CI Run #23 artifact metadata (`turjuman-qa-artifacts-windows`, artifact ID `17966643441`, `10,560,885` bytes), while the authenticated zip download endpoint returned `HTTP 401` because `.git`, `gh` CLI, and GitHub credentials are absent in the sandbox container. Therefore, Windows-rendered artifact PNGs inside Run #23's zip were not downloaded locally; post-fix visual review was conducted on newly generated Chromium PNGs (`90/90` + `33/33`) and live DOM checks on Linux.
  - `tests/visual-baseline.json` comparison remains disabled (`baselineCompared: false` / `"skipped-platform-capture-only"`), and final polish edits made after commit `6c9a311` still require `git commit`/`push` plus a fresh Windows CI pass and manual candidate baseline approval on Windows.

---

## B. Visual Review Matrix (All 10 Routes & Viewports)

| Route / View | Desktop `1440` Dark | Desktop `1440` Light | Laptop `1280` / Reading | Tablet `768` | Mobile `390` & `360` | Evidence Source & Status |
|---|---|---|---|---|---|---|
| `index.html` (Home & Daily Challenge) | Accepted | Accepted | Accepted (`1280`) | Accepted | **Fixed & Accepted** | Live Playwright + `dashboard__desktop-1440.png`, `dashboard__mobile-390.png`, `dashboard__light__mobile-390.png`, `dashboard__mobile-360.png` — compact fallback cover eliminates mobile preload blank void |
| `library.html` (Editorial / Catalogue / Constellation) | Accepted | Accepted | Accepted (`1280`) | Accepted | **Fixed & Accepted** | `library-editorial__desktop-1440.png`, `library-catalogue__mobile-390.png`, `constellation__*.png` — `#libFiltersDisclosure` auto-collapses on `<= 767px`; RTL book subtitles isolate cleanly |
| `book.html?b=basics` (Book Monograph) | Accepted | Accepted | Verified (`1280`) | Verified (`768`) | **Fixed & Accepted** | `03_book_basics_dark_1440.png`, live DOM check — `.book-en-hero` aligned cleanly to right under Arabic title; 0 overflow |
| `unit.html?u=basics-01` (Primary Studio) | Accepted | Accepted | Accepted (`Reading` theme) | Accepted | Accepted | `04_unit_basics01_dark_1440.png`, `20_unit_reading_1440.png`, `unit-parallel-studio__*.png`, `unit-margin-drawer__*.png` |
| `unit-02.html` (Legacy Unit Route) | Accepted | Accepted | Verified (`1280`) | Verified (`768`) | Accepted | `21_unit02_dark_1440.png`, `22_unit02_mobile_390.png` — factual label `الوحدة ٢ من ٣٩`, clean card & model answer toggle |
| `lab.html` (5 Linguistic Lab Tools) | Accepted | Accepted | Verified (`1280`) | Verified (`768`) | **Fixed & Accepted** | `lab-anatomy__mobile-390.png`, `06_lab_dark_1440.png`, interactive switch test across tools `01–05` — all 5 tabs visible on `360`/`390` |
| `workbench.html` (5 Workbench Tools) | Accepted | Accepted | Verified (`1280`) | Verified (`768`) | **Fixed & Accepted** | `workbench-diff__mobile-390.png`, `08_workbench_dark_1440.png`, interactive switch test across tools `01–05` — comparative diff visible above fold; all 5 tabs wrap cleanly |
| `progress.html` (Observatory & Radar) | Accepted | Accepted | Verified (`1280`) | Verified (`768`) | Accepted | `progress__*.png`, `10_progress_dark_1440.png` — 5-axis SVG skill radar crisp in Dark & Light with balanced telemetry hierarchy |
| `glossary.html` (Glossary & TM) | Accepted | Accepted | Verified (`1280`) | Verified (`768`) | **Fixed & Accepted** | `glossary__mobile-390.png`, `12_glossary_dark_1440.png` — mode tabs & external cross-links wrap cleanly on narrow viewports |
| `notebook.html` (Error Lab & Triage) | Accepted | Accepted | Verified (`1280`) | Verified (`768`) | **Fixed & Accepted** | `notebook__mobile-390.png`, `14_notebook_dark_1440.png` — all 8 category chips wrap visibly on `390`/`360`; danger zone isolated at bottom |

*Scope Clarification:* Matrix entries marked **Verified** at `1280` and `768` passed live Chromium viewport/layout/runtime/overflow checks (`tests/browser.test.js` 12×6 matrix) plus Reading theme inspections on `unit.html` / `redesign-review`; visual PNG artifacts on disk are captured at `1440`, `390`, and `360` (plus `1280` & `768` inside `redesign-review/screenshots/` for core shell, library, unit, lab, workbench, and observatory). Windows CI Run #23 PNGs remain inside GitHub's authenticated artifact archive (`401` without token).

---

## C. Verified Defects Identified & Resolved

| ID | Severity | Symptom (Evidence) | Root Cause | Fix & Files Modified | Verification |
|---|---|---|---|---|---|
| **VO-01** | **P1** | On `390×844` and `360×800`, Home (`index.html`) displayed a `190px` blank empty band below `يوم متواصل` and above `.living-book-controls` in initial captures (`dashboard__mobile-390.png`, `dashboard__mobile-360.png`, `dashboard__light__mobile-390.png`). | `.living-book-mount` reserved `190px` while `js/immersive/book-loader.js` kept `#livingBookFallback` (`hidden`) suppressed on WebGL browsers until `window.load` + `250ms` + `requestIdleCallback` + Three.js ES import finished (`~500–1300ms`). | Added `.living-book-stage.is-preloading` immediate fallback preview (`showPreloadCover()`) in `index.html`, `js/immersive/book-loader.js`, and `platform.css`, hiding `#livingBookFallback` only after `createLivingBookController()` mounts while preserving non-blocking WebGL warmup so Daily Challenge execution never stalls. | Inspected regenerated mobile & desktop screenshots + Regression Test #19. |
| **VO-02** | **P1** | On `390×844` and `360×800`, horizontal tab bars clipped tool titles mid-word (`ذاكرة الترجمة و`, `٠٣. محاكي المواق`) and hid tools `04–05` off-screen (`lab.html`, `workbench.html`, `glossary.html`, `notebook.html`). | `flex-wrap: nowrap; overflow-x: auto;` with edge mask forced scrolling instead of wrapping on narrow viewports. | Added `@media (max-width: 720px)` clean wrapping rules on `.v4-tool-tabs` (`lab-workbench.css`), `.tm-mode-tabs` / `.tm-tablist` / `.tm-ext-links` (`platform.css`), and `#nbCatChips.chips` (`library.css`). | Inspected regenerated PNGs + Regression Test #19 (`390px` & `360px` full tab/chip visibility). |
| **VO-03** | **P2** | On `library.html` Catalogue/Editorial cards and `book.html`, English book subtitles sat flush-left far from their RTL Arabic titles, crowding near the mobile progress counter. | `.book-en`, `.book-en-hero`, and `.cat-title span` used `direction: ltr; text-align: start;` without `text-align: right`. | Enforced `direction: ltr; unicode-bidi: isolate; text-align: right;` across all three selectors in `library.css`. | Inspected `library-catalogue__mobile-390.png`, `library-editorial__desktop-1440.png`, `03_book_basics_dark_1440.png` + Test #19. |
| **VO-04** | **P2** | Section inline action links (`.sec-title small a`, `.v4-meta-line a`) had computed height `< 24px` (`~19–21px`). | Inline text anchors lacked minimum interactive block height. | Added `display: inline-flex; align-items: center; min-height: 28px; padding: 2px 4px;` in `atelier.css` and `lab-workbench.css`. | Live computed bounding-box verification across shell & lab views. |

---

## D. Design System Consistency

- **Color Polarity & Theme Separation:** Verified across all three themes—**Obsidian Slate (`#0B0E11`) + Optical Brass (`#D4A853`) + Verdigris-Teal (`#67B7B2`)** in Dark (`ليل المرصد`), **Stone-White (`#F3F2EE`) + Antique Bronze (`#8C6218`) + Deep Verdigris (`#1E6B66`)** in Light (`غرفة القراءة`), and **Critical Paper (`#EBE3D2`)** in Reading (`الطبعة النقدية`). Zero legacy emerald leather (`#0B2E25`/`#0F4034`) or unrequested dark/light mixes remain in HTML, CSS, or WebGL Living Book canvas textures.
- **Architectural Geometry & Zero-Pill Discipline:** `2px`/`4px` square/chamfered corners enforced consistently (`0` `999px` pill enclosures), clean `1px` architectural hairlines (`--line`, `--line-strong`, `--line-control`), and single primary CTA hierarchy (`#heroPrimaryCta` above the fold while `#continueCard` uses calm `.btn-ghost.btn-sm`).
- **Typography Scale & Tokens:** Body `16.5px` (`1.86` leading, `1.94` in Reading theme), Hero `h1` `54.4px` desktop (`~3.3x` hierarchy), Page `h1` `36px`. `IBM Plex Sans Arabic`, `Source Serif 4`, and `IBM Plex Mono` confirmed loaded via `document.fonts`.

---

## E. Arabic Typography & Bilingual Directionality Quality

- **Arabic Glyph Integrity:** Automated sweep across all 10 routes confirmed `0` instances of `IBM Plex Mono` applied to Arabic characters (`tests/browser.test.js`), clean diacritic/tashkeel rendering (`تُرْجُمان — مَرْصَد المَعنى`), balanced `1.18–1.22` heading leading, and `1.86` Arabic prose line-height.
- **BiDi Isolation & Numerals:** English subtitles, literary clauses, and syntax specimens render cleanly inside `<bdi dir="ltr">` with `unicode-bidi: isolate`. Bidirectional Arabic-Indic / Western numeral toggling preserves English sentences, code blocks, and input values without corruption (Test #11).

---

## F. Responsive Acceptance (`1440`, `1280`, `768`, `390`, `360`)

- **Zero Horizontal Overflow:** Verified `overflowX === 0` across all 12 checked routes × 6 viewports (`1440×1000`, `1280×800`, `768×1024`, `390×844`, `360×800`, and `390` landscape variants), `90/90` visual validation captures, and `33/33` `redesign-review` captures (`overflowFailures: []`).
- **Breakpoint Hysteresis Verified:** Both `#unitToolsDisclosure` (`720px / 721px`) and `#libFiltersDisclosure` (`767px / 768px`) start collapsed cleanly on mobile to protect above-the-fold reading space, expand via user click without obscuring sibling drawers (auto-closing on `#marginDrawer` or Focus Mode), and revert cleanly to inline toolbars on wider viewports (Test #18).

---

## G. Accessibility Engineering & Target Geometry

- **Automated WCAG 2.2 AA (`axe-core`):** Passed with **`0` violations** across **13 desktop routes × Dark & Light themes** plus **4 mobile interactive overlay states** (`margin-drawer` and `mobile-more-sheet` in Dark & Light) logged in `tests/artifacts/accessibility-report.json`.
- **Keyboard, Focus & Target Compliance Verified:**
  - Mobile utility header buttons (`#cmdOpenBtn`, `#prefsOpenBtn`, `#mobMoreBtn`) maintain `>= 44×44px` hit areas; mobile disclosure summaries and reading controls maintain `>= 36px` height; inline section links (`>= 28px`) meet WCAG 2.2 `24×24px` target minimum.
  - Skip links, `aria-current="page"`, modal focus trap + `inert` background handling on the Mobile More sheet, and arrow-key navigation across Knowledge Constellation, Skill Radar, and ARIA tablists all passed in real Chromium.
- **Honest Scope Caveat:** Automated `axe-core` + programmatic contrast/target assertions do not substitute for full assistive-technology screen-reader user testing (NVDA/JAWS/VoiceOver); no such unverified certification is claimed.

---

## H. Functional Integrity & Zero-Error Runtime

- **Curriculum & Persistence Preserved:** All `23` curriculum books (`672` units), `mutarjim.*` `localStorage` keys, and all routes (`unit-02.html` preserved untouched) continue functioning without migration breakage.
- **Interactive Flows Verified (`19 / 19` Browser Tests, `25 / 25` Unit Tests):** Library search/filter/3 view modes, `book.html` syllabus navigation, Lesson Studio parallel contrast + margin drawer + quiz, Workspace B standalone flow, all 5 Linguistic Lab instruments, all 5 Workbench instruments + JSON/HTML portfolio export, Glossary CRUD + TM matching, Error Notebook triage + clean clear danger-zone, Progress Observatory telemetry + backup import/export round-trip, Daily Challenge deterministic fixture & lifecycle, and `0` console/page/first-party network errors.

---

## I. CI & Environment Evidence

- **GitHub Actions Windows CI (Pre-Polish Reference):**
  - **Run #23:** `https://github.com/almaliki89/turjuman/actions/runs/52085867369`
  - **Commit:** `6c9a31169f43e92ca5106193e7a7b3d3a37b990f`
  - **Workflow:** `Turjuman CI (Windows)` (`windows-latest`, Node 22, `timeout-minutes: 20`) — **`SUCCESS`**.
  - **Remote Artifact Status:** Metadata confirmed for `turjuman-qa-artifacts-windows` (`id: 17966643441`, `10,560,885` bytes); archive download returned `HTTP 401` due to missing GitHub credentials in container.
- **Post-Polish Local Verification (After Final Edits in `/app/applet`):**
  - `compile_applet` & `lint_applet` / `npm run lint`: **Passed (`0` errors across 26 JS files)**.
  - `npm run build`: **Passed**.
  - `npm test` (`tests/turjuman.test.js`, temporary container `bun.lock` removed): **25 / 25 passed**.
  - `npm run test:browser` (`tests/browser.test.js`): **19 / 19 passed** (`~207s`).
  - `CAPTURE_VISUALS=1 VISUAL_CAPTURE_ONLY=1 node --test --test-name-pattern="Capture & validate Dark" tests/browser.test.js`: **1 / 1 passed** (`90 / 90` PNGs including `12` full-page captures; `0` failures in `tests/artifacts/visual-capture-report.json`).
  - `node redesign-review/capture.js`: **33 / 33 passed** (`pageErrors: 0`, `consoleErrors: 0`, `firstPartyFailedReqs: 0`, `overflowFailures: 0` in `redesign-review/dom-metrics.json`).

---

## J. Visual Baseline Status & Windows Transition Plan

- **Current CI Mode (`tests/visual-baseline.json`):** Untouched (`baselineCompared: false`, `"skipped-platform-capture-only"`). No Linux PNGs or tolerances were written into `tests/visual-baseline.json`, and `/audit-report/` pre-redesign captures remain intact.
- **Exact Next Steps on Windows Repository Checkout:**
  1. Commit and push the post-`6c9a311` visual acceptance fixes (`index.html`, `js/immersive/book-loader.js`, `platform.css`, `lab-workbench.css`, `library.css`, `atelier.css`, `tests/browser.test.js`, and documentation) to `main` and verify a green Windows CI run.
  2. Trigger `.github/workflows/ci.yml` via `workflow_dispatch` with `refresh_windows_visual_baseline=true` to produce `turjuman-windows-visual-baseline-CANDIDATE-review-required`.
  3. Inspect the Windows candidate screenshots on Windows, promote the approved `visual-baseline.json` into `tests/visual-baseline.json`, verify `npm run test:visual` passes locally on Windows, and switch the CI step from `npm run test:visual:capture` to `npm run test:visual`.

---

## K. Remaining Issues & Honest Limitations

1. **Git Push & Fresh Windows CI Pending:** Because `/app/applet` lacks `.git`, `gh` CLI, and a Windows runner, the 4 visual acceptance fixes added after commit `6c9a311` have been verified locally on Linux Chromium (`25/25` unit, `19/19` browser, `90/90` + `33/33` visual captures) but have **not yet been pushed or run on Windows CI**.
2. **Remote Run #23 Zip Un-Inspected Locally:** GitHub artifact download returned `HTTP 401` without auth; font rasterization subtle differences between Windows DirectWrite/ClearType and Linux FreeType must be confirmed during step J.3's Windows candidate baseline inspection.
3. **Full Screen-Reader QA Not Executed:** Only automated `axe-core` WCAG 2.2 AA (`0` violations) and Chromium keyboard focus checks were performed; manual NVDA/Narrator verification on Arabic/Latin mixed passages remains a recommended post-release check.
