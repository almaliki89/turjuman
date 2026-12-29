# TURJUMAN — Final Product Acceptance Report (V3.2)
## صالة القراءة والمطبعة · The Archival Press & Daylight Scholar's Desk

**Date:** 2026-12-28  
**Phase:** V3.2 — Functional Reliability, Accessibility & CI Completion (NOT a redesign)  
**Environment:** Local Linux sandbox (`/app/applet` — Linux `x64`, Node `v22.24.0`, Playwright Chromium `155.0.8059.12`).  
**Verdict:** **ACCEPTED WITH LIMITATIONS** (previous V3.1 commit passed native Windows CI #28, and all local Linux V3.2 fixes and expanded suites pass with zero WCAG 2.2 AA / axe-core violations; however, V3.2 edits cannot be committed, pushed, or executed on a new Windows CI run from inside this sandbox, baseline comparison remains skipped, and manual screen-reader verification was not performed).

---

## 1. Remote Windows CI Verification — Run #28 (V3.1 Commit)
Verified via GitHub REST API against `almaliki89/turjuman`:
- **Run #28 (`Turjuman CI (Windows)`):** `id: 52264777952`, `status: completed`, `conclusion: success`, `head_branch: main`, `head_sha: c2866a625002e5ff3dc7b55fd83059d4dc0af568`.
- **Title:** `test(ci, ux): integrate V3 journey and UX capture suites into CI`.
- **Timestamps:** `created_at: 2026-12-28T09:19:30Z`, `updated_at: 2026-12-28T09:27:56Z`.
- **URL:** `https://github.com/almaliki89/turjuman/actions/runs/52264777952`
- **Runner:** `windows-latest` (`GitHub Actions 1000000888`), Node 22.
- **Step Outcomes (all active steps `success`):** Checkout, Set up Node.js 22, `npm ci`, Playwright Chromium native install, Syntax check (`build`), Lint checks, Unit & integration tests, Native Windows Chromium browser test suite, **V3 end-to-end UX journey test suite**, **V3 dedicated UX semantic capture (Windows artifacts)**, Windows visual screenshot capture & structural validation (capture-only), Upload `turjuman-qa-artifacts-windows` (`id: 18038146019`, `16,328,824` bytes, `expired: false`). Candidate baseline generation/upload steps (13 & 15) were **`skipped`**.
- **Correction to prior V3.1 report:** V3.1 **has** been committed, pushed, and verified green on native Windows CI (#28).
- **Access Limitation:** Unauthenticated GitHub REST API does not permit downloading raw job log archives or artifact ZIPs; therefore artifact contents from Run #28 were verified only at the API metadata level (status/size/expiry).
- **Pending V3.2 Windows CI Run (#29):** **NOT YET EXECUTED** (this sandbox has no `.git`, no `gh` CLI credentials, and no Windows runner).

---

## 2. Automated Verification Results (Local Linux Sandbox — V3.2)

| Suite | Command | Result | Notes |
|---|---|---|---|
| Production Build | `npm run build` | **PASS** | All syntax checks pass |
| Lint | `npm run lint` | **PASS** | Zero errors |
| Unit & Integrity | `npm test` | **25 / 25 PASS** | 0 failed, 0 skipped (incl. lockfile, server parity, asset integrity) |
| Full Browser Suite | `npm run test:browser` | **19 / 19 PASS** | 72 matrix checks (12 routes × 6 viewports), Mobile More modal trap, visual mutation suite, determinism regressions |
| WCAG 2.2 AA & axe-core | *(inside `test:browser`)* | **0 violations / 50 checks** | `13` desktop routes (`dark` & `light`), `4` mobile routes, interactive states: `margin-drawer-dark`, `margin-drawer-light`, `mobile-more-sheet-dark`, `mobile-more-sheet-light` |
| V3.2 E2E Journey Suite | `npm run test:journey` | **9 / 9 PASS (8/8 subtests)** | Report written to `tests/artifacts/ux-v3/journey-results.json` (`schemaVersion: 2`, `passedCount: 8, failedCount: 0`) |
| V3 UX Semantic Capture | `npm run test:ux:capture` | **18 / 18 PASS** | CI-mode output under `tests/artifacts/ux-v3/` (`manifest.json` `schemaVersion: 4`, `diagnostics.json`: `0` errors, `0` overflow, `firstPartyHttpErrors: 0`) |
| Structural Visual Capture | `CAPTURE_VISUALS=1 VISUAL_CAPTURE_ONLY=1` | **PASS** | Mutation suite (3/3) + capture/validation subtest (1/1) verified separately after initial chained shell stream hit proxy timeout at ~6m |

---

## 3. V3.2 Verified Fixes & Functional Evidence

### A. Reading Studio Margin Drawer Reliability & Modal Accessibility (`unit.html`, `render-unit.js`)
- **Modal Dialog Semantics & Isolation:** `#unitMarginBtn` exposes `aria-haspopup="dialog" aria-controls="marginDrawer" aria-expanded`. `#marginDrawer` uses `role="dialog" aria-modal="true" aria-labelledby="marginDrawerTitle"`, applies `inert` + `aria-hidden="true"` to background siblings (restoring original attributes cleanly on close), and locks document scroll with scrollbar-width compensation.
- **Keyboard & Focus Management:** Opening focuses `#closeMarginDrawer`; `Tab` and `Shift+Tab` wrap cleanly inside the drawer; `Escape`, `#marginBackdrop` click, and `#closeMarginDrawer` close the drawer and restore focus to `#unitMarginBtn` on desktop or `#unitToolsDisclosure summary` on mobile when desktop controls are inside a collapsed `<details>` (verified directly via `getBoundingClientRect().height > 0` + `!unitToolsDisc.open`).
- **ARIA Tablist/Tabpanel:** Both contextual tabs (`الهوامش والعلامات` / `مصطلحات وأخطاء الدرس`) expose `id`, `aria-controls`, `aria-labelledby`, `aria-selected`, roving `tabindex`, and `ArrowLeft`/`ArrowRight`/`Home`/`End` navigation without dropping focus.
- **Live Deletion Reliability:** Deleting a bookmark or annotation (created via real UI, never seeded) updates `PF` persistence, updates inline section controls and unwraps inline `<mark class="manuscript-hl">` highlights, immediately re-renders the open drawer preserving the active tab, updates trigger and header counts, displays the empty state after removing the final item, announces deletion politely via `#marginDrawerStatus`, retains meaningful focus inside the drawer, and persists across reload.

### B. Workbench QA Persistence Defect Fixed (`workbench.js`)
- **Root Cause Found:** `PF.saveQaState()` saved `sourceEn`, `targetAr`, `note`, and `checks`, but `workbench.js` initialized `qaSourceEn` and `qaTargetAr` from `initPreset` on page load and did not restore saved entries on `#qaSourceSelect` changes.
- **Fix:** Hydrated `qaSourceEn` and `qaTargetAr` from `PF.qaStates()[qaEntryId]` on initial load and when selecting a saved entry, verified by full reload recovery tests in `tests/journey.test.js`.

### C. Workbench & Lab Persistence Verification (`tests/journey.test.js`)
- **Workbench:** Diff compare/swap/transfer-to-QA; QA save + switch + reload recovery (`sourceEn`, `targetAr`, `note`, checklist state); Radar `workTitle`/notes/scores persistence leaving unmeasured dimensions unfabricated; **sequential Simulator walkthrough** through every gate with back-step answer check + reload persistence; Portfolio creation + reload + parsed JSON export matching saved fields.
- **Lab (all 5 tools):** Anatomy token/variant updates; Spectrum save + reload persistence in `PF.glossary()`; Register comparison output + `PF.portfolioItems()` save; Collocations save/saved tab/removal persistence; Corpus deterministic query (no silent skip) + save/saved view/removal persistence.
- **Data Integrity:** Dynamic **23 books / 672 units** verified from `window.BOOKS`, zero duplication across reload, `mutarjim.*` storage keys preserved, real UI Knowledge integration (`glossary.html` → Studio → `progress.html` → Studio context tab with clean plain-text error), and 6-viewport matrix (`360×800` through `1440×900`) + 3 themes (`light`, `dark`, `reading`).

---

## 4. Protected Files & Evidence Separation
- **`tests/visual-baseline.json`:** Untouched (`sha256:7b53cd06a4bd38c7977f72daeb23c6de2865138d6657ea95c967d2c8bbdb1373`). Visual baseline comparison remains **SKIPPED**.
- **`redesign-v3-review/manifest.json`:** Untouched (`sha256:d7169b62e12262838b6f1630808cb1027ca764defbc2c16468486e4106c8e296`).
- **Historical Findings Preserved:** Prior V2 capture defect fixes (`redesign-v2-review/`, `27/27 PASS`) and V3 reconstruction remain documented in `TURJUMAN_REDESIGN_IMPLEMENTATION.md`.
- **Manual Screen-Reader Testing:** **NOT PERFORMED** (NVDA / Narrator / JAWS / VoiceOver unavailable).

## 5. Required Next Step Outside Sandbox
Commit and push the V3.2 changes (`unit.html`, `render-unit.js`, `workbench.js`, `tests/journey.test.js`, `TURJUMAN_FINAL_PRODUCT_ACCEPTANCE.md`, `TURJUMAN_REDESIGN_IMPLEMENTATION.md`) to `main`, execute `Turjuman CI (Windows)` (#29) on `windows-latest`, download and inspect `turjuman-qa-artifacts-windows` (including `tests/artifacts/ux-v3/`), and complete a manual screen-reader pass before promoting any new Windows visual baseline.
