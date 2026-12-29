# TURJUMAN — Redesign & UX Architecture Implementation Summary (V3 / V3.1 / V3.2)
## صالة القراءة والمطبعة · The Archival Press & Daylight Scholar's Desk

**Date:** 2026-12-28  
**Remote CI Reference (Latest Verified — V3.1):** Run #28 — `Turjuman CI (Windows)` (`id: 52264777952`, `conclusion: success`, `head_sha: c2866a625002e5ff3dc7b55fd83059d4dc0af568`, `2026-12-28T09:19:30Z` → `09:27:56Z`, `https://github.com/almaliki89/turjuman/actions/runs/52264777952`, artifact `turjuman-qa-artifacts-windows` `id: 18038146019`, `16,328,824` bytes).  
**Visual Strategy (Preserved, Not Redesigned):** Warm cotton paper `#F7F4EE`, Deep Lapis `#1B4378`, Editorial Vermilion `#9E3B28`, `IBM Plex Sans Arabic`, `Source Serif 4`, daylight-first `light` default + `dark` + `reading`.

---

## 1. V3.2 Functional Reliability, Accessibility & Test Changes

### A. Reading Studio Margin Drawer Modal Accessibility & Live Deletion (`unit.html`, `render-unit.js`)
- Changed `#marginDrawer` to `role="dialog" aria-modal="true" aria-labelledby="marginDrawerTitle"` and added `aria-haspopup="dialog" aria-controls="marginDrawer"` to `#unitMarginBtn`.
- Added background isolation (`inert` + `aria-hidden="true"` on siblings of `#marginDrawer` / `.at-workspace` / `#atelierShell`, never ancestors) and document scroll lock with scrollbar-width compensation, restoring original attributes and styles on close.
- Added `Tab` / `Shift+Tab` focus trap while the dialog is open, keeping keyboard focus inside `#marginDrawer`.
- Added complete ARIA `tablist` / `tabpanel` wiring (`marginTab-margins`, `marginTab-context`, `aria-controls`, `aria-labelledby`, roving `tabindex`, `ArrowLeft` / `ArrowRight` / `Home` / `End` keyboard switching).
- Added `#marginDrawerStatus` (`role="status" aria-live="polite"`) for deletion feedback, deterministic focus retention across remaining `[data-del-bm]` / `[data-del-ann]` buttons (falling back to `#closeMarginDrawer`), safe CSS attribute selector escaping when unwrapping inline `<mark class="manuscript-hl">` highlights, and explicit collapsed-`<details>` / bounding-height checks for mobile focus restoration to `#unitToolsDisclosure summary`.
- Added `data-margin-group`, `data-bm-card`, and `data-ann-card` hooks for targeted deletion assertions.

### B. Workbench QA Reload Persistence Fix (`workbench.js`)
- Hydrated `qaSourceEn` and `qaTargetAr` from `PF.qaStates()[qaEntryId]` on initial load and when switching `#qaSourceSelect`, ensuring saved QA source text, target text, note, and checklist selections all recover cleanly after reload.

### C. Expanded V3.2 E2E Journey Suite (`tests/journey.test.js`)
- Real UI-driven bookmark & annotation creation, live deletion inside open drawer, immediate card/count/inline-`<mark>` removal, empty-state verification, and reload persistence (no seeded `localStorage`).
- Modal dialog ARIA, `inert` isolation, scroll lock, 12-step `Tab` / `Shift+Tab` focus trap, arrow-key tablist navigation, desktop (`#unitMarginBtn`) & mobile (`#unitToolsDisclosure summary`) focus restoration.
- All 5 Lab tools verified for real output changes, persistence across reload, and removal (`anatomy`, `spectrum`, `register`, `collocations`, `corpus` with deterministic query and zero silent skips).
- All 5 Workbench stages verified for real persistence (`diff` compare/swap/transfer, `qa` reload recovery, `radar` exact `workTitle`/unmeasured dimensions, **sequential `simulator` walkthrough across all gates**, `portfolio` reload + parsed JSON export match).
- Full 6-viewport responsive matrix (`360×800`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1440×900`) plus `light` / `dark` / `reading` themes on Reading Studio.
- Emits JSON report (`schemaVersion: 2`) to `TURJUMAN_JOURNEY_REPORT_PATH` when set.

---

## 2. Prior V3 / V3.1 Summary (Preserved)
- **V3.1 (`c2866a625002e5ff3dc7b55fd83059d4dc0af568` — CI #28 `success`):** Integrated `test:journey` and `test:ux:capture` into `package.json` (`build`, `lint`, scripts) and Windows-only `.github/workflows/ci.yml` writing CI artifacts to `tests/artifacts/ux-v3/`; hardened `redesign-v3-review/capture.js` with configurable env paths, first-party HTTP 400–599 tracking, route/content checks, provenance manifest (`schemaVersion: 4`), and `diagnostics.json`.
- **V3:** Home deduplicated CTAs & full-width `#toolGrid.tool-grid-strip`; Library horizontal `#libGuidedPaths`; Book Monograph 2-column `.book-workspace.has-rail` + mobile collapsed `#bookChaptersMobile`; Reading Studio sticky `.lesson-plan` + `#marginBackdrop` + 2 contextual tabs + `.margin-tab-btn` dark-mode non-text contrast fix; Lab `#labToolGuide` & Workbench `#wbWorkflowBar` bridges; Knowledge Hub `book.html?b=...` TM fallbacks & real-data `#obsActionCues`.
- **Historical V2 Correction:** Fixed invalid routes/selectors in `redesign-v2-review/capture.js` (`27/27 PASS`).

---

## 3. Protected Invariants Verified
- `tests/visual-baseline.json` — **untouched** (`sha256:7b53cd06a4bd38c7977f72daeb23c6de2865138d6657ea95c967d2c8bbdb1373`)
- `redesign-v3-review/manifest.json` — **untouched** (`sha256:d7169b62e12262838b6f1630808cb1027ca764defbc2c16468486e4106c8e296`)
- `.github/workflows/ci.yml` — **untouched in V3.2** (Windows-only `windows-latest`, Node 22, writes V3 UX output to `tests/artifacts/ux-v3/`)
- `data/*` — **untouched** (23 books / 672 units)
- `/audit-report/` — **untouched** (historical archive)
- `workbench.js` HTML export palette (`#0B1210` / `#C9A462`) — **untouched**
- `mutarjim.*` `localStorage` keys — **untouched**
