# TURJUMAN — Final Product Acceptance Report (V4)
## تُرْجُمان — مرصد المعنى · Cool Alabaster Observatory

**Date:** 2027-01-02  
**Phase:** V4 — Complete Product UI/UX Redesign (Full Experience Rebuild)  
**Environment:** Local Linux sandbox (`/app/applet` — Linux `x64`, Node `v22.24.0`, Playwright Headless Chromium).  
**Verdict:** **AUTOMATED V4 ACCEPTED — WINDOWS CI #34, #35, AND #36 ALL PASSED; MANUAL NVDA/NARRATOR REVIEW REMAINS**

---

## 1. Remote Windows CI Reference (Historical V3.1 Baseline)
- **Latest Remote Verified Run:** `Turjuman CI (Windows)` **#28** (`id: 52264777952`, commit `c2866a625002e5ff3dc7b55fd83059d4dc0af568`, `windows-latest`, Node 22) — **SUCCESS** (V3.1).
- **V4 Windows CI Run #34:** **SUCCESS** (`53283974938`, PR #1 head `546d09bb1d03660f49338676ab405a41eb2f30ba`, `windows-latest`, Node 22). All configured stages passed, including V4 core experience, legacy UX journey, semantic capture, structural visual QA, and matched V3.2/V4 comparison. PR #1 was merged to `main` as `a80ffc2101dbcadf156ac036598adb0e76d5d8e2`.
- **Post-merge Windows CI Run #35:** **SUCCESS** (`53284835837`, merge commit `a80ffc2101dbcadf156ac036598adb0e76d5d8e2`, `windows-latest`, Node 22). Every configured job step passed.
- **Documentation/test-label Windows CI Run #36:** **SUCCESS** (`53285163273`, `main` commit `b38523d8a3fb84a63cfa2ee6af1dae8c20feb115`, `windows-latest`, Node 22). Every configured job step passed.

---

## 2. Automated Verification Results (Local Linux Sandbox — V4)

| Suite | Command | Result | Notes |
| --- | --- | --- | --- |
| Build Syntax Check | `compile_applet` / `npm run build` | **PASS** | All JS/server modules pass |
| Lint | `lint_applet` / `npm run lint` | **PASS** | Zero errors |
| Unit & Integrity | `npm test` (with `bun.lock` removed) | **25 / 25 PASS** | Balanced CSS, zero `999px` radii, zero banned `#F7F3EA`/`#FAF8F3`/`#EFECE4` hexes, Arabic `letter-spacing: 0`, all required DOM IDs, server parity, lockfile integrity |
| Browser & WCAG 2.2 AA Suite | `npm run test:browser` | **19 / 19 PASS** | 12 routes × 6 viewports matrix (72 checks), axe-core & WCAG 2.2 AA (light & dark), Knowledge Constellation legibility, Mobile More modal focus trap, determinism & visual mutation suites |
| End-to-End UX Journey | `npm run test:journey` | **9 / 9 PASS** | Dynamic 23 books / 672 units, Reading Studio modal drawer accessibility & live deletion, all 5 Lab tools, all 5 Workbench tools persistence (incl. QA reload hydration), Knowledge integration, 6-viewport matrix |

*(Note: `bun.lock` is re-created by the container runtime across sessions; remove it with `rm -f bun.lock` before running `npm test` when verifying lockfile integrity.)*

---

## 3. V4 Visual & UX Verification Evidence

- **Design System & Navigation:** Rebuilt in `atelier.css` + `shell.js` with **Cool Alabaster `#F6F8FB` × Deep Academic Cobalt `#0F4C81` × Warm Archival Ochre `#8A5316`**, Obsidian Slate dark mode (`#0B1017`), Neutral Ivory reading mode (`#F2EFE9`), and a single-row sticky horizontal desktop top bar (`58px`, collapsing cleanly to compact `46px` rail density and icons hiding gracefully at `1024px`).
- **Workspace Silhouettes:** Rebuilt across all 9 primary pages (Home asymmetric translation desk, Library two-pane curatorial catalogue with full-width Knowledge Constellation expansion, Book monograph spread, Reading Studio floating white folio, Lab vertical research split, Workbench IDE segmented bar + pipeline ribbon, Glossary unified console, Notebook 2-column diagnostic error lab, and Progress observatory insights sheet).
- **Screenshots Captured & Inspected:**
  - **Before (V3.2):** `redesign-v4-review/before/` (`11` PNG captures)
  - **After (V4):** `redesign-v4-review/after/` (`23` PNG captures covering light, dark, reading theme, desktop `1440px`/`1024px`, mobile `390px`, Library Constellation & Shelf modes, Workbench QA Desk, and open Reading Studio `#marginDrawer`)

### Verified V4 QA Fixes Applied
1. **Library Search Rail Height (`library.css`):** Reset `.lib-rail-search .search` to `flex: 0 0 auto; width: 100%;` eliminating the `280px` vertical gap inherited from `.lib-tools` column flex.
2. **Notebook Diagnostic Taxonomy Stack (`platform.css`):** Stacked `#nbTaxonomyVisual` grids into a single readable column inside `.nb-v4-rail`.
3. **Knowledge Constellation Full-Width Canvas (`library.css`):** Added `.lib-v4-workspace:has(#constellationShell:not([hidden]))` full-width layout so desktop SVG labels remain crisp above `8.2px` with zero overlap or clipping.
4. **WCAG 2.2 AA Non-Text Contrast (`library.css`, `lab-workbench.css`):** Upgraded segmented rail boundaries on `.lib-view-switcher`, `.lib-rail-tabs`, `.lab-v4-tabs`, and `.wb-v4-tabs` to `var(--line-control)` (`>= 3.0:1`).
5. **Mobile Lab & Workbench Alignment (`lab-workbench.css`):** Converted 5-tab tool tracks and Workbench pipeline steps at `<= 680px` into balanced 2-column grids (5th item spanning full width), eliminating ragged wrapping at `390px`.

---

## 4. Protected Files & Integrity
- **`tests/visual-baseline.json`:** Untouched (`sha256:7b53cd06a4bd38c7977f72daeb23c6de2865138d6657ea95c967d2c8bbdb1373`).
- **`redesign-v3-review/manifest.json`:** Untouched (`sha256:d7169b62e12262838b6f1630808cb1027ca764defbc2c16468486e4106c8e296`).
- **`data/*`, `/audit-report/`, and `workbench.js` standalone export palette:** Untouched. `.github/workflows/ci.yml` was updated while preserving Windows-only `windows-latest` / Node 22 execution; no Ubuntu job was added.

---

## 5. Final Required Manual Review
V4 and its follow-up fixes have been merged to `main`. Windows CI #34 and matched visual evidence passed. The only remaining non-automated acceptance item is a manual screen-reader review with NVDA or Narrator. Do not promote or overwrite `tests/visual-baseline.json` without explicit manual visual review.

---

## 6. V4 Book Detail & Reading Studio Reconstruction (Final Core Experience)

### Modified Files
- **`book.js`, `library.css`**: Rebuilt Book Detail as a scholarly Monograph Home with scaled cover identity spread, RTL-aligned English counterpoint (`.bd-en-title.book-en-hero`), bibliographic line, inline overview metrics with `is-unmeasured` / `'لم تُنهِ وحدة بعد'` clarity prose, progress bar, primary Resume/Start CTA, collapsible methodology disclosure, expandable `<details>` chapter accordions (auto-expanding all for short books `<= 4` chapters; active + chapter 0 for long books), instant unit/chapter search, 4-state filter tabs (`الكل`/`قيد الدراسة`/`مكتملة`/`لم تبدأ`), Expand All / Collapse All buttons, sticky synced chapter rail, and `.unit-row.is-next` highlight.
- **`render-unit.js`, `styles.css`**: Rebuilt Reading Studio with a 2-column desktop layout (dominant `.rs-folio` + sticky `.rs-rail` study rail housing `.lesson-plan`, live progress meter, quick-jump stations, and synced `#rsRailMarginBtn`), cohesive lesson opening (`Book · Chapter · Unit` breadcrumb, learning objective, metadata, primary start CTA, inline reading progress bar, and **4-mode bilingual switcher** `متتابع`/`متوازي`/`المصدر`/`الترجمة` synced with `#unitBilingualBtn` & `turjuman:prefs`), distinct phase openers with completion states and deterministic next-phase / back-to-source navigation, framed `Source Serif 4` English plate (Phase 1), ruled editorial ledger (Phase 2), unified bilingual comparison spread with true 2-column parallel divider and hover/focus source/target focus modes (Phase 3), tonal drafting shift (Phase 4), and dedicated mobile Reading Studio (`<= 600px`: collapsed `#unitToolsDisclosure` with 2-column `44px` grid when expanded, unclipped 5-column equal phase stepper grid fitting `360×800`, full-width stacked bilingual cards, zero horizontal overflow). Preserved all V3.2 `#marginDrawer` modal accessibility logic and all `mutarjim.*` `localStorage` keys untouched.
- **`tests/request-tracker.js`, `tests/journey.test.js`**: Replaced extension-specific request-cancellation exceptions with navigation-aware document-epoch tracking. A cancellation is ignored only when it belongs to a replaced/unloaded document; active-document aborts, real resource failures, HTTP 4xx/5xx, console errors, and uncaught page errors remain failures.

### Matched Verification Screenshots (`redesign-v4-review/after/`)
- **`viewport/` (14 PNGs):** `book-1440x900.png`, `book-390x844.png`, `book-360x800.png`, `book-expanded-1440x900.png`, `unit-1440x900.png`, `unit-390x844.png`, `unit-360x800.png`, `unit-parallel-1440x900.png`, `unit-source-1440x900.png`, `unit-phase-p3-1440x900.png`, `unit-drawer-1440x900.png`, `unit-quiz-1440x900.png`, `unit-reading-theme-1440x900.png`, `unit-dark-1440x900.png`.
- **`full-page/` (4 PNGs):** `book-1440.png`, `book-390.png`, `unit-1440.png`, `unit-390.png`.
- **WCAG Fix Applied During Reconstruction:** Changed `.rs-crumb-sep` and `.rs-meta li + li::before` from `var(--line-control)` (`3.99` in dark mode) to `var(--muted)` (`>= 4.5:1`), restored `.book-en-hero` class on Book Detail subtitle, removed duplicate `::after` separator on `.rs-meta`, and aligned `.bd-en-title` right under the Arabic title.

### Latest Post-Reconstruction Automated Verification (Local Linux Sandbox)
- **`rm -f bun.lock && npm test`:** **25 / 25 PASS**
- **`npm run test:browser`:** **19 / 19 PASS** (zero axe-core / WCAG 2.2 AA violations in Light & Dark)
- **`npm run test:journey`:** **9 / 9 PASS**
- **Protected Hashes:** `tests/visual-baseline.json` (`7b53cd06...8bbdb1373`) and `redesign-v3-review/manifest.json` (`d7169b62...6c8e296`) verified unchanged.
- **Windows matched visual comparison:** Completed in CI #34. The newly generated evidence is stored in the `turjuman-qa-artifacts-windows` artifact under `v4-visual-comparison/`; previous repository captures remain untouched.

---

## 7. V4 Final Product Verification & Completion

1. **Files Modified:** `book.js`, `library.css`, `tests/request-tracker.js` (new), `tests/journey.test.js`, `tests/v4-core-experience.test.js` (new), `package.json`, `.github/workflows/ci.yml`, `TURJUMAN_FINAL_PRODUCT_ACCEPTANCE.md`. Added viewport screenshots: `redesign-v4-review/after/viewport/book-completed-1440x900.png` and `redesign-v4-review/after/viewport/unit-target-1440x900.png`.
2. **Book Completion-State Fix (`book.js`, `library.css`):** Implemented explicit 6-state machine (`data-book-state`: `empty`, `planned-only`, `completed`, `completed-with-planned`, `in-progress`, `partial`, `fresh`). Prefers most recently visited started unfinished unit (`PF.visits()` + `PF.unitState`, tie-broken by `PF.unitPct`). Eliminates false continuation CTAs on completed books (displays review CTA + suggested unfinished book or library link, zero `.is-next` rows, zero `الفصل الحالي` badges, and `activeChapterIdx = -1`). Never links to planned units. Fixed initial `<details open>` `toggle` event and initial `IntersectionObserver` callback so chapter 0 is no longer erroneously marked `.is-active` / `aria-current="location"` on initial load when `activeChapterIdx === -1` (only explicit user `<summary>` click or scrolling `>= 40px` updates the rail). Added WCAG AA `.bd-state-note` and `.bd-ch-status.is-planned` styles.
3. **Book Interactions & ARIA (`tests/v4-core-experience.test.js` — PASS):** Verified initial `aria-pressed="true"/"false"` on `#bookStatusFilter .bd-ftab`, `aria-label` on expand/collapse controls, `role="status" aria-live="polite"` on `#bookUnitFilterCount` and `#bookFilterEmpty`, chapter rail click expansion, search auto-expand, combined status filters, and citation copy.
4. **Four Bilingual Modes (`tests/v4-core-experience.test.js` — PASS):** Verified `stacked`, `parallel` (2-column grid at `1440px`, `dir="ltr"` source), `source` (dims target rows after transition), and `target` (dims source rows, keeps Arabic at full opacity), plus synchronization with `PF.prefs().bilingualLayout`, `#unitBilingualBtn`, reload persistence, and cross-unit navigation persistence.
5. **Five-Phase Journey (`tests/v4-core-experience.test.js` — PASS):** Verified all 5 learning phases (`ابدأ`/`افهم`/`قابل`/`طبّق`/`ثبّت`), `Alt+1–5` shortcuts (explicitly verified not to hijack typing inside `#studioEditorTa`), next-phase / back-to-source links, and draft/bookmark safety across transitions.
6. **Translation Studio Persistence (`tests/v4-core-experience.test.js` — PASS):** Verified editor input, RTL/LTR toggle, counts, notes, insight tabs, glossary insertion, draft autosave/restore, revision create/restore/delete, and decision persistence across reload.
7. **Responsive & Mobile Reading Studio (`tests/v4-core-experience.test.js` — PASS):** Verified `360×800`, `390×844`, and `430×932` across `light`, `dark`, and `reading` themes — unclipped 5-phase navigation, collapsed `#unitToolsDisclosure`, readable parallel stack, and zero horizontal overflow.
8. **Request Lifecycle Tracking (`tests/request-tracker.js`, `tests/journey.test.js` — PASS):** Replaced the narrow `.woff2` abort whitelist with navigation-aware main-frame document epoch tracking (`requestedEpoch` / `committedEpoch` / `pendingMainFrameNav`). Fixes Windows CI #31 `GET /assets/logo-mark.svg` `net::ERR_ABORTED` on document unload without whitelisting any file type or extension. Active-document aborts, non-abort failures, HTTP 4xx/5xx, console errors, and uncaught page errors still fail strictly. Added `verifyActiveDocumentAssets()` (`document.fonts.ready`, `/assets/logo-mark.svg` HTTP 200, decoded `<img>` check) and verified both positive and negative cases in a dedicated self-test subtest.
9. **Screenshots (`redesign-v4-review/after/`):** `16` viewport PNGs (including newly captured and visually inspected `book-completed-1440x900.png` and `unit-target-1440x900.png`) + `4` full-page PNGs. Existing V3.2 files in `redesign-v4-review/before/` (`11` PNGs) remain untouched; matched V3.2 viewport before-captures from commit `35aa98e5260dd538045d5d402139750597e8a7a3` could not be generated because this sandbox has no `.git` repository or remote fetch access.
10. **Protected-File Integrity (`sha256sum` verified):**
    - `tests/visual-baseline.json`: `7b53cd06a4bd38c7977f72daeb23c6de2865138d6657ea95c967d2c8bbdb1373` (unchanged)
    - `redesign-v3-review/manifest.json`: `d7169b62e12262838b6f1630808cb1027ca764defbc2c16468486e4106c8e296` (unchanged)
    - `data/*`, `/audit-report/`, and `workbench.js` export palette remain untouched.
11. **Windows CI Status & Automated Suite Results:**
    - **Local Linux Verification:** `rm -f bun.lock && npm test` (**25 / 25 PASS**), `npm run test:v4` (**6 / 6 subtests, 7 / 7 test entries PASS**), `npm run test:journey` (**8 / 8 subtests, 9 / 9 test entries PASS**), `npm run test:browser` (**19 / 19 PASS**, zero axe-core / WCAG 2.2 AA violations in Light & Dark).
    - **CI Wiring:** Added `npm run test:v4` step to Windows-only `.github/workflows/ci.yml` (`windows-latest`, Node 22) and added `tests/request-tracker.js` and `tests/v4-core-experience.test.js` to `package.json` `lint`.
    - **Remote Windows CI #34 (`53283974938`):** **SUCCESS** — Build, Lint, Unit/Integration, native Chromium, legacy UX Journey, V4 Core Experience (7/7 test entries passed), semantic capture, structural visual QA, matched V3.2/V4 comparison, and artifact upload all passed. Main-branch CI #35 (`53284835837`) is the additional post-merge confirmation run.
12. **Remaining Limitations:**
    - Manual NVDA/Narrator screen-reader verification remains pending; automated browser and WCAG checks passed.
    - Container runtime may regenerate `bun.lock`; run `rm -f bun.lock && npm test` before lockfile checks.
    - Manual screen-reader testing (NVDA/Narrator) remains pending outside automated checks.




## 8. Follow-up remediation after Windows CI #33

- CI #32 (`53279971587`, commit `e2b7c68`) passed all configured Windows stages, including the legacy UX journey and screenshot structural capture.
- CI #33 (`53282909332`, commit `32f8c76`) passed build, lint, unit/integration, Windows Chromium, and the legacy UX journey. The new V4 suite exposed a phase-navigation race: a queued `IntersectionObserver` callback from the prior smooth scroll could clear the explicit `Alt+4` selection (`aria-current` became null). The other V4 subtests passed in that Windows run, including seven book-state fixtures, four bilingual modes, mobile/theme checks, and request-lifecycle tracking.
- Follow-up branch `fix/v4-final-verification` (merged as `a80ffc2`) makes explicit phase navigation deterministic and prevents stale observer entries from overriding the selected phase until the requested stage is observed. The phase test waits for the real selected state and verifies the scroll destination instead of relying on a fixed 100 ms delay.
- Added a Windows capture script that checks out V3.2 commit `35aa98e5260dd538045d5d402139750597e8a7a3` in a temporary Git worktree and captures V3.2/V4 Book Detail and Reading Studio at matching 1440×900, 390×844, and 360×800 viewports using one Chromium version, device scale factor, locale, theme, and font-readiness procedure. Full-page captures are stored separately from viewport captures.
- Windows CI #34 completed successfully, including the matched visual-comparison capture. The post-merge main run #35 is the final branch-head confirmation.


## 9. Final V4 Closure — Windows CI #34 and Matched Visual Evidence

- **Merged to main:** PR #1, [Fix V4 phase navigation and add matched visual comparison](https://github.com/almaliki89/turjuman/pull/1), merged as `a80ffc2101dbcadf156ac036598adb0e76d5d8e2`.
- **Windows CI #34:** [Successful run](https://github.com/almaliki89/turjuman/actions/runs/53283974938). All configured steps completed successfully. The V4 core suite passed **7/7 test entries** (including seven Book Detail availability/completion cases, four bilingual modes, five learning phases, translation editor persistence, mobile/theme matrix, and request-lifecycle negative controls).
- **Phase-navigation race:** Fixed by routing phase rail, next-phase links, and Alt+1..5 shortcuts through deterministic navigation, and preventing stale IntersectionObserver callbacks from overriding the requested phase. The test now waits for the selected phase state and verifies the scroll destination rather than sleeping for 100 ms.
- **Request lifecycle:** The legacy UX journey passed with navigation-aware tracking. The tracker distinguishes previous-document unload cancellations from active-document request failures; it does not blanket-ignore `ERR_ABORTED`, asset types, or extensions.
- **Matched screenshot evidence:** CI captured **12 viewport screenshots** (six Before/After pairs) and **12 separate full-page screenshots** for Book Detail and Reading Studio at 1440×900, 390×844, and 360×800. All captures used Chromium `161.0.8219.4`, DPR 1, locale `ar-SA`, UTC, light theme, and reduced motion. Manifest: `v4-visual-comparison/manifest.json` inside artifact `18460078784` (`turjuman-qa-artifacts-windows`, 21,471,702 bytes).
- **Protected baseline:** `tests/visual-baseline.json` was not overwritten or auto-promoted. The workflow's candidate baseline step remained skipped as intended.
- **Remaining manual check:** NVDA/Narrator screen-reader review was not performed by this environment and remains the only outstanding manual verification item.
