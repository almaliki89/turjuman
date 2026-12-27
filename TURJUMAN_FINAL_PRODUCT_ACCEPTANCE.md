# تُرْجُمان — مَرْصَد المَعنى | THE PRECISION OBSERVATORY
## Final Product Acceptance & Evidence-Based Quality Verification Report

---

## A. Executive Acceptance Summary

- **Verdict:** **`ACCEPTED WITH LIMITATIONS`**
- **Evaluated Product:** **تُرْجُمان — مَرْصَد المَعنى (`Observatory of Meaning`)** (`https://github.com/almaliki89/turjuman`, branch `main`).
- **Latest Verified Commit on `main`:** `5d57cec001451472ca3b27d47aa9014ce36af044` (`fix(ui): improve responsive layout and book loader states`, `2026-12-27T18:52:20Z`). Verified via GitHub API as the pushed HEAD commit on `main`.
- **Latest Windows CI Verification:** **Run #24** (`https://github.com/almaliki89/turjuman/actions/runs/52155399079`) — Workflow `Turjuman CI (Windows)` (`push` on `main`, `windows-latest`, Node 22, `timeout-minutes: 20`) — **`completed` / `success`** (`2026-12-27T18:52:23Z`–`18:59:49Z`, job `161275790412`).
- **Evidence Summary & Distinctions:**
  - **CI Step Outcomes (Verified via GitHub Actions API):** All 14 executed steps in Run #24 completed with `success` (clean `npm ci`, Playwright Chromium install, build/syntax check, lint, unit & integration tests, native Windows Chromium browser suite, capture-only visual validation, artifact upload). Both candidate-baseline generation steps (`#11` and `#13`) were `skipped` as expected on `push`.
  - **Artifact & Raw Log Access Limitation:** Run #24 uploaded artifact `turjuman-qa-artifacts-windows` (ID `17993559061`, `10,769,669` bytes, `sha256:df4a987788672a2c6cbd7273358073bb249c4ca01771081f78ae33f5e6c459b1`, expires `2027-01-10T18:59:43Z`). In this unauthenticated environment, downloading the artifact zip returned **`HTTP 401`** and reading raw job/run logs returned **`HTTP 403`**. Consequently, Run #24's Windows stdout test counts and Windows-rendered PNGs inside artifact `17993559061` were **not** retrieved or visually inspected locally.
  - **Direct Visual Inspection (This Review):** **20 of the 33 committed PNGs** in `redesign-review/screenshots/` (generated prior to push at `2026-12-27T09:49:05.329Z`) were manually inspected directly. The remaining 13 PNGs in `redesign-review/screenshots/` were captured and structurally validated (`redesign-review/dom-metrics.json` records `verificationScope.visuallyReviewed: false`).
  - **Visual Baseline Comparison:** `tests/visual-baseline.json` (`2,244,850` bytes, `sha256:7b53cd06a4bd38c7977f72daeb23c6de2865138d6657ea95c967d2c8bbdb1373`) remains **untouched**. Pixel-diff baseline comparison was **not** executed (`capture-only` mode).
  - **Accessibility Testing Scope:** Automated `axe-core` + programmatic contrast/target/focus assertions (`tests/browser.test.js` Test #14) are included in the passing Run #24 browser step; manual screen-reader testing (NVDA, Narrator, JAWS, VoiceOver) and full manual keyboard-only walkthroughs were **not** executed.

---

## B. Evidence Classification & Visual Review Matrix

To avoid conflating distinct forms of QA evidence, every route uses these explicit labels:
- **Inspected (PNG)** — Manually viewed in this verification pass from committed `redesign-review/screenshots/`.
- **Captured Only** — Exists in `redesign-review/screenshots/` and structurally verified (`dom-metrics.json`), not manually viewed in this pass.
- **Automated Assertion** — Covered by `tests/browser.test.js` (`12 routes × 6 viewports` matrix: `1440×1000`, `1024×768`, `768×1024`, `430×932`, `390×844`, `360×800`, plus feature/WCAG tests). Run #24 step `#9` concluded `success` on Windows; raw stdout was inaccessible (`HTTP 403`).
- **Not Captured Locally** — No PNG exists for that route/theme/viewport in committed `redesign-review/screenshots/`, and Run #24's Windows artifact archive was inaccessible (`HTTP 401`).

| Route / View | `1440` Dark | `1440` Light | `1440` Reading | `1280` Dark | `768` Dark | `390` Dark | `360` / Other Mobile |
|---|---|---|---|---|---|---|---|
| `index.html` (Home) | **Inspected (PNG)** (`01_home_dark_1440.png`) | **Inspected (PNG)** (`11_home_light_1440.png`) | Automated Assertion only | **Inspected (PNG)** (`24_home_dark_1280.png`) | Automated Assertion only | **Inspected (PNG)** (`31_home_dark_390.png`) | Automated Assertion only (`360` not in `redesign-review`) |
| `library.html` (Editorial / Constellation) | **Inspected (PNG)** (`02_library_editorial_dark_1440.png`, `02d_library_constellation_dark_1440.png`) | **Inspected (PNG)** (`12_library_light_1440.png`; `12b_constellation_light_1440.png` Captured Only) | Automated Assertion only | Not Captured Locally | **Inspected (PNG)** (`28_library_dark_768.png`) | **Inspected (PNG)** (`32_library_dark_390.png`) | Automated Assertion only (`360` not in `redesign-review`) |
| `book.html?b=basics` | **Inspected (PNG)** (`03_book_basics_dark_1440.png`) | Automated Assertion only | Not Captured Locally | Not Captured Locally | Automated Assertion only | Automated Assertion only (`Test #19`) | Automated Assertion only (`360` not in `redesign-review`) |
| `unit.html?u=basics-01` | **Inspected (PNG)** (`04_unit_basics01_dark_1440.png`) | Captured Only (`14_unit_light_1440.png`) | **Inspected (PNG)** (`20_unit_reading_1440.png`) | Not Captured Locally | Automated Assertion only | **Inspected (PNG)** (`33_unit_dark_390.png`) | Automated Assertion only (`360` not in `redesign-review`) |
| `unit-02.html` | **Inspected (PNG)** (`05_unit02_dark_1440.png`) | Automated Assertion only | Not Captured Locally | Not Captured Locally | Automated Assertion only | Automated Assertion only | Automated Assertion only (`360` not in `redesign-review`) |
| `lab.html` (5 tools) | **Inspected (PNG)** (`06_lab_anatomy_dark_1440.png`; `06b_lab_spectrum_dark_1440.png` Captured Only) | Captured Only (`15_lab_light_1440.png`) | Not Captured Locally | Not Captured Locally | Automated Assertion only | Automated Assertion only (`Test #19`) | Automated Assertion only (`Test #19`; `360` not in `redesign-review`) |
| `workbench.html` (5 tools) | **Inspected (PNG)** (`07_wb_diff_dark_1440.png`; `07b_wb_radar_dark_1440.png` Captured Only) | Captured Only (`16_wb_light_1440.png`) | Not Captured Locally | Not Captured Locally | Automated Assertion only | **Inspected (PNG)** (`35_wb_dark_390.png`) | Automated Assertion only (`Test #19`; `360` not in `redesign-review`) |
| `progress.html` | **Inspected (PNG)** (`08_progress_dark_1440.png`; `08b_progress_dark_1440_full.png` Captured Only) | Captured Only (`17_progress_light_1440.png`) | Not Captured Locally | Not Captured Locally | Automated Assertion only | Automated Assertion only | Automated Assertion only (`360` not in `redesign-review`) |
| `glossary.html` | **Inspected (PNG)** (`09_glossary_dark_1440.png`; `09b_glossary_clusters_dark_1440.png` Captured Only) | Captured Only (`18_glossary_light_1440.png`) | Not Captured Locally | Not Captured Locally | Automated Assertion only | Automated Assertion only (`Test #19`) | Automated Assertion only (`Test #19`; `360` not in `redesign-review`) |
| `notebook.html` | **Inspected (PNG)** (`10_notebook_dark_1440.png`) | Captured Only (`19_notebook_light_1440.png`) | Not Captured Locally | Not Captured Locally | Automated Assertion only | Automated Assertion only (`Test #19`) | Automated Assertion only (`Test #19`; `360` not in `redesign-review`) |

**Additional `redesign-review/screenshots/` files (Captured Only, not manually viewed in this pass):** `01b_home_dark_1440_full.png`, `21_home_zero_dark_1440.png`.
**Important:** `redesign-review/dom-metrics.json` covers 14 URL entries across 4 viewports (`1440×900`, `1280×800`, `768×1024`, `390×844`) and 3 themes (`dark`, `light`, `reading`). It does **not** capture `360px` viewports, light theme below `1440px`, or reading theme outside `unit.html`. Prior session runtime output under `tests/artifacts/` (`90` PNGs) is gitignored and absent from the local repository checkout.

---

## C. Verified Defects Fixed in Commit `5d57cec`

| ID | Severity | Defect | Root Cause | Actual Files Modified in `5d57cec` | Verification Basis |
|---|---|---|---|---|---|
| **VO-01** | **P1** | Blank vertical void (~`190px`) appeared on mobile Home below `يوم متواصل` while the 3D Living Book loaded. | `#livingBookFallback` **already existed in `index.html`** (`<div class="living-book-fallback" id="livingBookFallback" hidden>`), while `js/immersive/book-loader.js` kept it hidden on WebGL-capable browsers until `window.load` + `250ms` + `requestIdleCallback` + Three.js ES import completed. | `js/immersive/book-loader.js` (added `showPreloadCover()`, `isFocusMode()` guards, and `controller.getDiagnostics().fallback` check before `hideFallback()`) and `platform.css` (`.living-book-stage.is-preloading` rules and compact mobile cover `138×184px` / `min-height: 190px`). **`index.html` was not modified in `5d57cec`.** | Manually inspected `31_home_dark_390.png`, `01_home_dark_1440.png`, `11_home_light_1440.png`, `24_home_dark_1280.png` (compact Obsidian Slate fallback cover visible immediately; zero blank void). Test #19 passed in Run #24 step `#9`. *(Note: these captures show the preloading cover, not the post-mount WebGL 3D scene.)* |
| **VO-02** | **P1** | Horizontal tab/chip strips clipped items mid-word on narrow mobile viewports (`390px` / `360px`) across Lab, Workbench, Glossary, and Notebook. | `flex-wrap: nowrap; overflow-x: auto;` with edge masks forced horizontal clipping/scrolling. | `lab-workbench.css` (`.v4-tool-tabs` wrapped on `<= 720px`), `platform.css` (`.tm-mode-tabs`, `.tm-tablist`, `.tm-ext-links` wrapped on `<= 720px`), `library.css` (`#nbCatChips.chips` wrapped on `<= 720px`). | Manually inspected `35_wb_dark_390.png` (all 5 Workbench tabs wrap cleanly across 2 rows with zero clipping). Lab, Glossary, Notebook, and `360px` states are confirmed by **automated assertion** (`tests/browser.test.js` Test #19; Run #24 step `#9` passed), **not** by inspected PNGs. |
| **VO-03** | **P2** | English book subtitles sat flush-left far from their RTL Arabic titles on Library cards and `book.html`. | `.book-en`, `.book-en-hero`, and `.cat-title span` used `direction: ltr; text-align: start;` without `text-align: right`. | `library.css` (added `unicode-bidi: isolate; text-align: right;` while preserving `direction: ltr`). | Manually inspected `02_library_editorial_dark_1440.png`, `12_library_light_1440.png`, `03_book_basics_dark_1440.png` (`Basics of Translation`, `Between English and Arabic` align cleanly under Arabic titles). `library.html?view=catalogue` & mobile `390px` covered by Test #19 automated assertions. |
| **VO-04** | **P2** | Section inline action links (`.sec-title small a`, `.v4-meta-line a`) fell below the `24px` WCAG 2.2 AA minimum target height. | Inline anchors lacked vertical padding/minimum height. | `atelier.css` (`.sec-title small a`) and `lab-workbench.css` (`.v4-meta-line a`) set `display: inline-flex; align-items: center; min-height: 28px; padding: 2px 4px;`. | Source CSS verified in commit `5d57cec` diff; automated target-size check runs in `tests/browser.test.js` Test #14 (Run #24 step `#9` passed). |

---

## D. Design System & Visual Observations (Inspected Screenshots)

- **Three Theme Palettes Verified in Inspected PNGs:**
  - Dark (`ليل المرصد`): Obsidian Slate (`#0B0E11`) + Optical Brass (`#D4A853`) + Verdigris-Teal (`#67B7B2`) observed across `01`–`10`, `24`, `28`, `31`, `32`, `33`, `35`.
  - Light (`غرفة القراءة`): Stone-White (`#F3F2EE`) + Antique Bronze (`#8C6218`) + Deep Verdigris (`#1E6B66`) observed in `11_home_light_1440.png` and `12_library_light_1440.png`.
  - Reading (`الطبعة النقدية`): Warm critical paper (`#EBE3D2`) observed in `20_unit_reading_1440.png`.
- **Geometry & Hierarchy:** Sharp `2px`/`4px` corners, hairline borders, and a single filled Optical Brass primary CTA (`#heroPrimaryCta`) beside calm secondary actions observed across inspected views.
- **Minor Benign Truncations Observed:**
  - Inside `02_library_editorial_dark_1440.png` and `12_library_light_1440.png`, narrow book-cover thumbnails truncate long English cover text (`Between English and...`) and `02d_library_constellation_dark_1440.png` truncates outer constellation node labels with ellipses to prevent collisions.
  - Inside `32_library_dark_390.png` and `28_library_dark_768.png`, long Arabic titles inside compact recent-book cards truncate with ellipses (`المصطلحات القانونية في الع...`).

---

## E. Arabic Typography & Bilingual Directionality

- **Inspected Visuals:** Arabic diacritics (`تُرْجُمان — مَرْصَد المَعنى`), RTL reading rhythm, and inline English isolation (`Our food is out of this world`, `Don't beat about the bush — send me the numbers.`, `However, he resigned.`, `The students answered the difficult questions quickly`) render cleanly without broken glyphs or inverted punctuation across all 20 inspected PNGs.
- **Automated Checks (`tests/browser.test.js`):** Test #11 verifies bidirectional Arabic-Indic / Western numeral toggling preserves English sentences, code, and inputs; Test #14 verifies typography/leading/font checks. Run #24 step `#9` concluded `success` on Windows (raw stdout inaccessible without auth).

---

## F. Responsive Coverage & Structural Validation

- **Committed `redesign-review/dom-metrics.json` (`2026-12-27T09:49:05.329Z`):**
  - `expectedCount`: `33`, `capturedCount`: `33`.
  - `pageErrors`: `0`, `consoleErrors`: `0`, `firstPartyFailedReqs`: `0`, `overflowFailures`: `0` (max `overflowX`: `0`).
  - `verificationScope`: `captureSucceeded: true`, `structurallyValidated: true`, **`visuallyReviewed: false`**, **`baselineCompared: false`**.
- **Automated Responsive Matrix (`tests/browser.test.js:310-317`):**
  - Tests 12 routes × 6 viewports (`1440×1000`, `1024×768`, `768×1024`, `430×932`, `390×844`, `360×800`) = 72 route × viewport checks. *(Note: `1280×800` is captured by `redesign-review/capture.js`, not part of `VIEWPORTS` in `tests/browser.test.js`.)*
  - Test #18 verifies `#unitToolsDisclosure` (`720/721px`) and `#libFiltersDisclosure` (`767/768px`) collapsed-mobile start, user toggle, persistence, auto-close on `#marginDrawer`, and breakpoint restoration.
  - Test #19 verifies mobile Living Book non-blank preload/canvas state (`390×844`, `360×800`), Lab/Workbench/Glossary/Notebook tab/chip wrapping (`390px`, `360px`), and RTL-aligned LTR-isolated English subtitles (`390px`).
  - All three tests are present in commit `5d57cec` and executed in Windows CI Run #24 step `#9` (`success`).

---

## G. Accessibility Verification (Automated vs. Manual)

- **Automated Checks (`tests/browser.test.js` Test #14 — `axe-core` + programmatic DOM audit):**
  - Tags audited: `['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']`.
  - Scope in source: `13` desktop routes (`1440×1000`) + `unit.html?u=basics-01#marginDrawer-open` and `4` mobile routes (`390×844`) + `index.html#mobile-more-sheet`, across Dark & Light themes, plus programmatic text contrast, non-text contrast (`>= 3.0:1`), target sizes (`>= 24×24px`), horizontal overflow, and `H1` geometry checks, plus `.at-nav-idx` contrast regression across dark/light/reading at `390`/`360`.
  - Additional automated keyboard/ARIA tests: Test #3 (Mobile More Modal focus trap, `inert` background, scroll lock), Test #4 (`Ctrl+K` command palette & focus visibility), Test #12 (Constellation keyboard navigation & focus restoration), Test #13 (Skill Radar & ARIA tablists).
  - Run #24 step `#9` concluded `success` on Windows (exact generated `accessibility-report.json` inside artifact `17993559061` was inaccessible without auth).
- **Manual Assistive-Technology Testing — NOT PERFORMED:**
  - Manual **NVDA**, **Windows Narrator**, **JAWS**, and **VoiceOver** screen-reader sessions have **not** been executed.
  - A full end-to-end **manual keyboard-only walkthrough** by a human tester across all 10 routes has **not** been executed.
  - Automated `axe-core` passes do **not** constitute WCAG certification or assistive-technology sign-off.

---

## H. Functional Test Suite Scope

- **Unit & Integration Tests (`tests/turjuman.test.js`):** **`25` `test(...)` definitions** in source. Run #24 step `#8` concluded `success` in `2s` on Windows (raw stdout inaccessible without auth).
- **Browser Tests (`tests/browser.test.js`):** **`19` `test(...)` definitions** in source. Run #24 step `#9` concluded `success` in `144s` on Windows (raw stdout inaccessible without auth).
- **Preserved Product Contracts:** Curriculum (`23` books, `672` units), `mutarjim.*` `localStorage` keys, legacy `unit-02.html` route, and Windows-only `.github/workflows/ci.yml` (`timeout-minutes: 20`) remain intact.

---

## I. Verified GitHub Actions CI Evidence

### Latest Run — **CI Run #24** (`5d57cec`)
- **URL:** `https://github.com/almaliki89/turjuman/actions/runs/52155399079`
- **Workflow:** `Turjuman CI (Windows)` (`run_number: 24`, `run_attempt: 1`, `event: push`, `head_branch: main`)
- **Tested Commit SHA:** `5d57cec001451472ca3b27d47aa9014ce36af044`
- **Status / Conclusion:** **`completed` / `success`** (`2026-12-27T18:52:23Z` → `18:59:49Z`, runner `windows-latest`, job `Windows QA (Node 22)` ID `161275790412`, duration `~7m 23s` within `timeout-minutes: 20`).
- **Step Breakdown:**
  - `#1` Set up job — `success` (`1s`)
  - `#2` Check out repository — `success` (`10s`)
  - `#3` Set up Node.js 22 — `success` (`8s`)
  - `#4` Install dependencies cleanly (`npm ci`) — `success` (`7s`)
  - `#5` Install Playwright Chromium natively on Windows — `success` (`23s`)
  - `#6` Syntax check (`npm run build`) — `success` (`2s`)
  - `#7` Lint checks (`npm run lint`) — `success` (`2s`)
  - `#8` Run unit and integration tests (`npm test`) — `success` (`2s`)
  - `#9` Run native Windows Chromium browser test suite (`npm run test:browser`) — `success` (`144s`)
  - `#10` Run Windows visual screenshot capture and structural validation (capture-only) — `success` (`237s`)
  - `#11` Generate candidate Windows visual baseline (manual review required) — `skipped` (`0s`, expected on `push`)
  - `#12` Upload Windows QA screenshots and diagnostic reports — `success` (`2s`)
  - `#13` Upload candidate Windows visual baseline (REVIEW REQUIRED) — `skipped` (`0s`, expected on `push`)
  - `#25` Post Set up Node.js 22 — `success` (`0s`)
  - `#26` Post Check out repository — `success` (`3s`)
  - `#27` Complete job — `success` (`0s`)
- **Artifact Uploaded:** `turjuman-qa-artifacts-windows` (`id: 17993559061`, `10,769,669` bytes, `sha256:df4a987788672a2c6cbd7273358073bb249c4ca01771081f78ae33f5e6c459b1`, `expired: false`, expires `2027-01-10T18:59:43Z`).
- **Retrieval Limitation:** Archive zip returned **`HTTP 401`** and raw workflow/job logs returned **`HTTP 403`** without GitHub authentication in this environment.

### Historical CI Runs (Preserved Context)
| Run # | Run ID | Commit SHA | Event | Conclusion | Notes |
|---|---|---|---|---|---|
| #20 | `52066381404` | `729e378af1a1307537fb79cce7390977909d9afe` | `push` | `success` | Daily challenge fixture & visual stability helpers |
| #21 | `52070567330` | `e9b250d51111f9434b5f6f144b38607bd0f24940` | `push` | `success` | Automated visual capture script & initial UI audit reports |
| #22 | `52079591097` | `bbd5cefaa8fdbd9d74ae29cac2f96756f3f7c8e4` | `push` | `failure` | Collapsed mobile `#unitToolsDisclosure` blocked `unit-parallel-studio` / `unit-margin-drawer` visual captures |
| #23 | `52085867369` | `6c9a31169f43e92ca5106193e7a7b3d3a37b990f` | `push` | `success` | Precision Observatory theme stabilization & mobile disclosure test (`#18`) |
| **#24** | **`52155399079`** | **`5d57cec001451472ca3b27d47aa9014ce36af044`** | **`push`** | **`success`** | Responsive layout, Living Book preload cover & Test (`#19`) — **latest** |

---

## J. Visual Baseline Integrity & Pending Transition

- **`tests/visual-baseline.json` Status:** **UNMODIFIED** (`2,244,850` bytes, `sha256:7b53cd06a4bd38c7977f72daeb23c6de2865138d6657ea95c967d2c8bbdb1373`). No Linux PNGs were written into it, no tolerances were weakened, and `/audit-report/` (`62` historical PNGs) remains untouched.
- **Comparison Status:** **NOT PERFORMED / PENDING.** Run #24 executed step `#10` in capture-only mode and skipped steps `#11` and `#13`. Automated pixel-diff regression (`npm run test:visual`) is **not** active yet.
- **Remaining Windows Baseline Workflow (Requires Human Review on Windows):**
  1. Trigger `.github/workflows/ci.yml` via `workflow_dispatch` with `refresh_windows_visual_baseline=true` to generate `turjuman-windows-visual-baseline-CANDIDATE-review-required`.
  2. Download and visually review the Windows-rendered candidate screenshots on Windows (including `360px`, mobile `lab.html`/`glossary.html`/`notebook.html`, and Windows DirectWrite/ClearType font rendering).
  3. Only after human approval, copy the candidate `visual-baseline.json` into `tests/visual-baseline.json`, verify `npm run test:visual` passes on Windows, and update `.github/workflows/ci.yml` to enforce comparison mode.

---

## K. Remaining Blockers & Explicit Limitations

1. **Run #24 Windows Artifacts & Raw Logs Not Inspected Locally:** Artifact `17993559061` returned `HTTP 401` and job/run logs returned `HTTP 403` without GitHub authentication; Windows stdout counts and Windows-rendered PNGs inside the Run #24 zip must be reviewed by an authenticated user.
2. **Visual Baseline Pixel-Diff Comparison Pending:** `tests/visual-baseline.json` remains untouched and Run #24 ran capture-only; visual regression comparison is not yet active on Windows.
3. **Partial Manual Screenshot Coverage:** 20 of 33 committed `redesign-review/screenshots/` PNGs were manually inspected in this audit. Committed `redesign-review` lacks `360px` captures, mobile PNGs for `book.html`/`unit-02.html`/`lab.html`/`progress.html`/`glossary.html`/`notebook.html`, and light-theme captures below `1440px`. Those states currently rest on automated Chromium assertions rather than manual visual review.
4. **Preload vs. Post-Mount 3D WebGL Capture:** Inspected Home screenshots (`01`, `11`, `24`, `31`) prove the immediate `#livingBookFallback` preloading cover renders cleanly without a blank void, not the post-mount animated WebGL canvas on Windows hardware.
5. **Manual Assistive-Technology Testing Not Performed:** Automated `axe-core` and DOM checks do not replace manual NVDA/Narrator/JAWS/VoiceOver screen-reader testing or a full manual keyboard-only audit.
