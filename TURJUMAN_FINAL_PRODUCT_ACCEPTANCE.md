# TURJUMAN — Final Product Acceptance Report (V3.1)
## صالة القراءة والمطبعة · The Archival Press & Daylight Scholar's Desk

**Date:** 2026-12-28  
**Phase:** V3.1 — End-to-End UX Verification & Windows CI Integration (NOT a redesign)  
**Environment:** Local Linux sandbox (`/app/applet` — Linux `x64`, Node `v22.24.0`, Playwright Chromium `155.0.8059.12`).  
**Verdict:** **ACCEPTED WITH LIMITATIONS** (all local Linux V3.1 build, lint, unit, browser/WCAG 2.2 AA, expanded E2E journey, and hardened UX capture checks pass, and CI workflow integration is prepared; V3.1 changes have **not** yet been committed, pushed to GitHub, or executed on the Windows CI runner, and manual screen-reader testing was not performed).

---

## 1. Remote Windows CI Verification (Pre-V3.1 HEAD)
Verified via GitHub REST API against `almaliki89/turjuman`:
- **Run #27 (`Turjuman CI (Windows)`):** `id: 52258872050`, `status: completed`, `conclusion: success`, `head_branch: main`, `head_sha: e4145e2f087fcc2e0ee7ebf4c251d543699e87de`, `display_title: feat(ux): implement v3 redesign and navigation architecture`.
- **Timestamps:** `created_at: 2026-12-28T08:41:34Z`, `updated_at: 2026-12-28T08:48:56Z`.
- **URL:** `https://github.com/almaliki89/turjuman/actions/runs/52258872050`
- **Runner:** `windows-latest` (`GitHub Actions 1000000887`), Node 22.
- **Executed Steps in Run #27:** Checkout, setup Node 22, `npm ci`, `npm run test:setup`, `npm run build`, `npm run lint`, `npm test`, `npm run test:browser`, `npm run test:visual:capture` (capture-only), upload `turjuman-qa-artifacts-windows` (`tests/artifacts/`). Candidate baseline refresh steps were `skipped`.
- **Strict Separation:** Run #27 reflects the **pre-V3.1** commit `e4145e2f087fcc2e0ee7ebf4c251d543699e87de`. Neither `tests/journey.test.js` nor `redesign-v3-review/capture.js` executed in Run #27.
- **Pending V3.1 Windows CI Run:** **NOT YET EXECUTED** (requires commit/push outside this sandbox).

---

## 2. Automated Verification Results (Local Linux Sandbox — V3.1)

| Suite | Command | Result | Notes |
|---|---|---|---|
| Production Build | `npm run build` | **PASS** | Now includes `node --check tests/journey.test.js` and `node --check redesign-v3-review/capture.js` |
| Lint | `npm run lint` | **PASS** | Zero syntax errors across app, tests, and V3 capture script |
| Unit & Integrity | `npm test` | **25 / 25 PASS** | 0 failed, 0 skipped (incl. lockfile integrity, build/lint coverage, server parity, local asset integrity) |
| Full Browser & A11y | `npm run test:browser` | **19 / 19 PASS** | 12 routes × 6 viewports, Mobile More modal focus trap, WCAG 2.2 AA & axe-core (dark & light), 10-defect Visual QA mutation suite, determinism regressions |
| Expanded E2E Journey | `npm run test:journey` | **9 / 9 PASS (8/8 subtests)** | Home layout, Library **23 books / 672 units** integrity + search/status/reset/views, Book Monograph desktop+mobile, Reading Studio controls/bookmark/annotation/drawer focus restoration/reload persistence/quiz error, all 5 Lab tools real ops, all 5 Workbench stages real ops + JSON export download, real UI-driven Knowledge→Progress→Studio integration, seeded unit-linked glossary context check, mobile matrix (`360×800`, `390×844`, `430×932`); JSON report emitted to `tests/artifacts/ux-v3/journey-results.json` |
| Hardened UX Capture (CI-mode paths) | `npm run test:ux:capture` | **18 / 18 PASS** | Writes to `tests/artifacts/ux-v3/` via env vars without modifying tracked `redesign-v3-review/`; tracks first-party HTTP 400–599, exact route identity, content checks, provenance manifest (`schemaVersion: 4`), and `diagnostics.json` (0 errors, 0 overflow) |

---

## 3. Evidence Classification (Strict Separation)

- **Remote Pre-V3.1 Windows CI (Run #27):** Passed (`success`) on `e4145e2f087fcc2e0ee7ebf4c251d543699e87de`; visual baseline comparison **skipped** (capture-only).
- **Local Linux V3.1 Automated Tests & CI-mode Captures:**
  - `tests/artifacts/ux-v3/journey-results.json` (`passedCount: 8, failedCount: 0`).
  - `tests/artifacts/ux-v3/manifest.json` (`schemaVersion: 4`, `platform: linux`, `arch: x64`, `nodeVersion: v22.24.0`, `browserVersion: 155.0.8059.12`, `commitSha: null`, `allAssertionsPassed: true`, `18/18` captures).
  - `tests/artifacts/ux-v3/diagnostics.json` (`allPassed: true`, `passedCount: 18`, `failedCount: 0`, `firstPartyHttpErrors: 0`).
  - Tracked `redesign-v3-review/manifest.json` remained **untouched** (`sha256:d7169b62e12262838b6f1630808cb1027ca764defbc2c16468486e4106c8e296`).
- **Pending Native Windows V3.1 CI Evidence:** Not yet executed. Must be run after pushing V3.1 changes to `main`.
- **Visual Baseline Comparison:** **SKIPPED** (`tests/visual-baseline.json` untouched).
- **Manual Screen-Reader Verification (NVDA / Narrator / JAWS / VoiceOver):** **NOT PERFORMED** (unavailable in headless sandbox).

---

## 4. V3.1 Defect Fixed
- **Reading Studio Margin Drawer Focus Restoration (`render-unit.js`):** Previously, closing `#marginDrawer` via `Escape`, `#marginBackdrop` click, or `#closeMarginDrawer` left focus lost instead of returning it to `#unitMarginBtn`, opening did not move focus into the drawer, and switching drawer tabs dropped focus when `drawer.innerHTML` re-rendered. Fixed cleanly with focus entry on open (`#closeMarginDrawer`), focus restoration on close (`#unitMarginBtn` or `#unitToolsDisclosure summary` if hidden on mobile, skipping restore on `[data-jump-sec]` anchor jumps), and active-tab focus retention after switching tabs. Verified end-to-end in `tests/journey.test.js`.

---

## 5. Protected Files & Required Next Step Outside Sandbox
- **`tests/visual-baseline.json`:** Untouched (`sha256:7b53cd06a4bd38c7977f72daeb23c6de2865138d6657ea95c967d2c8bbdb1373`).
- **`data/*`, `/audit-report/`, `workbench.js` HTML export (`#0B1210` / `#C9A462`), and `mutarjim.*` storage keys:** Untouched.
- **`.github/workflows/ci.yml`:** Windows-only (`windows-latest`, Node 22), updated to also run `npm run test:journey` and `npm run test:ux:capture` into `tests/artifacts/ux-v3/`.
- **Sandbox Limitations:** No `.git` directory, no `gh` CLI credentials, no Windows runner, and no manual screen-reader verification.
- **Next Step Outside Sandbox:** Commit and push V3.1 changes to `main`, execute `Turjuman CI (Windows)` on `windows-latest`, download and review `turjuman-qa-artifacts-windows` (including `tests/artifacts/ux-v3/`), and perform a manual screen-reader pass before promoting a new Windows visual baseline.
