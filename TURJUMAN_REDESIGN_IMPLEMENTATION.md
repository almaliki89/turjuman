# TURJUMAN — Redesign & UX Architecture Implementation Summary (V3 / V3.1)
## صالة القراءة والمطبعة · The Archival Press & Daylight Scholar's Desk

**Date:** 2026-12-28  
**Remote CI Reference (Pre-V3.1 HEAD):** Run #27 — `Turjuman CI (Windows)` (`id: 52258872050`, `conclusion: success`, `head_sha: e4145e2f087fcc2e0ee7ebf4c251d543699e87de`, `2026-12-28T08:41:34Z` → `08:48:56Z`, `https://github.com/almaliki89/turjuman/actions/runs/52258872050`)  
**UX Architecture Plan:** `TURJUMAN_UX_ARCHITECTURE_V3.md`  
**Visual Strategy (Preserved, Not Redesigned):** Warm cotton paper `#F7F4EE`, Deep Lapis `#1B4378`, Editorial Vermilion `#9E3B28`, `IBM Plex Sans Arabic`, `Source Serif 4`, daylight-first `light` default + `dark` + `reading`.

---

## 1. V3.1 End-to-End UX Verification & Windows CI Integration

### A. `package.json` & `.github/workflows/ci.yml`
- Added `node --check tests/journey.test.js` and `node --check redesign-v3-review/capture.js` to both `build` and `lint` scripts.
- Added `"test:journey": "node --test tests/journey.test.js"` and `"test:ux:capture": "node redesign-v3-review/capture.js"`.
- Kept `.github/workflows/ci.yml` strictly Windows-only (`windows-latest`, Node 22) and added two steps before `test:visual:capture` and artifact upload:
  1. `Run V3 end-to-end UX journey test suite` (`TURJUMAN_JOURNEY_REPORT_PATH: tests/artifacts/ux-v3/journey-results.json`).
  2. `Run V3 dedicated UX semantic capture (Windows artifacts)` (`TURJUMAN_UX_CAPTURE_DIR`, `TURJUMAN_UX_MANIFEST_PATH`, `TURJUMAN_UX_DIAGNOSTICS_PATH` writing under `tests/artifacts/ux-v3/` so tracked `redesign-v3-review/` files are never overwritten).

### B. Hardened `redesign-v3-review/capture.js`
- Supports configurable output paths via `TURJUMAN_UX_CAPTURE_DIR`, `TURJUMAN_UX_MANIFEST_PATH`, and `TURJUMAN_UX_DIAGNOSTICS_PATH`.
- Tracks first-party HTTP 400–599 responses via `page.on('response')` (allowlisting only external `fonts.googleapis.com` / `fonts.gstatic.com`).
- Enforces route-specific identity and meaningful content checks (`window.BOOKS.length`, `window.UNIT_DATA.id === 'basics-01'`, 5 `.lesson-plan` phases, English source text, active Lab/Workbench tool states, open margin drawer tabs/items, seeded Glossary/Notebook/Progress links).
- Emits provenance manifest (`schemaVersion: 4` with `commitSha`, `platform`, `arch`, `nodeVersion`, `browserVersion`, `expectedIdentity`, `selectedTool`, `interactiveState`, `errorCounts`, `overflow`, `semanticAssertionsPassed`) and `diagnostics.json`, failing fast on any route error.

### C. Expanded `tests/journey.test.js`
- **Home:** `#toolGrid.tool-grid-strip` layout, 4-column desktop grid, CTA, Daily Challenge, zero overflow/errors.
- **Library & Book Monograph:** Dynamic manifest integrity (**23 books / 672 units** from `window.BOOKS`), guided paths, search, status filter, reset, 4 view modes (`editorial`, `shelf`, `catalogue`, `constellation`), desktop 2-col rail, unit filter, non-link check on any planned rows, mobile collapsed `<details>`.
- **Reading Studio:** 5 lesson phases, font scale & bilingual toggle, real bookmark & annotation UI, drawer focus entry & restoration (`Escape`, backdrop click, close button), tab switch focus retention, reload persistence, quiz completion saving a real error.
- **Linguistic Lab (5 tools):** Real operations across `anatomy`, `spectrum`, `register`, `collocations`, and `corpus`, unique contextual guides, bridge to `workbench.html`.
- **Translator Workbench (5 stages):** Real operations across `diff`, `qa`, `radar`, `simulator`, and `portfolio` (including real JSON export download verification), stepper sync, bridge to `lab.html`.
- **Knowledge Integration:** Pure real UI flow (`glossary.html` `#termForm` → Studio bookmark/annotation/quiz error → `progress.html` `#obsActionCues` → Studio margin drawer verifying plain-text quiz error with no raw HTML tags), plus a clearly labeled seeded fixture check for a unit-linked glossary term in the Studio context tab.
- **Mobile Matrix:** Zero horizontal overflow and zero errors across `360×800`, `390×844`, and `430×932`.
- **CI Reporting:** Optional JSON summary via `TURJUMAN_JOURNEY_REPORT_PATH`.

### D. Reading Studio Margin Drawer Accessibility Fix (`render-unit.js`)
- Opening `#marginDrawer` moves focus to `#closeMarginDrawer`.
- Closing via `Escape`, `#marginBackdrop` click, or `#closeMarginDrawer` restores focus to `#unitMarginBtn` (or `#unitToolsDisclosure summary` if collapsed on mobile), while skipping restoration for `[data-jump-sec]` anchor jumps.
- Switching tabs inside `#marginDrawer` restores focus to the newly rendered active tab button.

---

## 2. Prior V3 Architecture Summary (Preserved)
- **Home (`index.html`, `dashboard.js`, `platform.css`):** Deduplicated CTAs, full-width 4-col `#toolGrid.tool-grid-strip`, clickable `#recentGlossary` unit links.
- **Library (`library.html`, `home.js`, `library.css`):** Horizontal `#libGuidedPaths` strip synced with search, status tabs, domain chips, and `resetAllFilters()`.
- **Book Monograph (`book.js`, `library.css`):** 2-column `.book-workspace.has-rail` with sticky `#chapterNav`, scroll-spy, `.book-status-legend`, and mobile collapsed `#bookChaptersMobile`.
- **Reading Studio (`unit.html`, `render-unit.js`, `styles.css`):** Sticky `.lesson-plan` stepper, `#marginBackdrop`, `Escape` dismissal, 2 contextual tabs (`الهوامش والعلامات` / `مصطلحات وأخطاء الدرس`), dark-mode non-text contrast fix on `.margin-tab-btn`.
- **Lab & Workbench (`lab.html`, `lab.js`, `workbench.html`, `workbench.js`, `lab-workbench.css`):** `#labToolGuide` + `#wbWorkflowBar` 5-step stepper with bidirectional bridge links.
- **Knowledge & Progress (`glossary.js`, `progress.html`, `progress.js`, `platform.css`):** TM `book.html?b=...` fallback links and real-data `#obsActionCues`.

---

## 3. Protected Invariants Verified
- `tests/visual-baseline.json` — **untouched** (`sha256:7b53cd06a4bd38c7977f72daeb23c6de2865138d6657ea95c967d2c8bbdb1373`)
- `redesign-v3-review/manifest.json` — **untouched** (`sha256:d7169b62e12262838b6f1630808cb1027ca764defbc2c16468486e4106c8e296`)
- `data/*` — **untouched** (23 books / 672 units)
- `/audit-report/` — **untouched** (historical archive)
- `workbench.js` HTML export palette (`#0B1210` / `#C9A462`) — **untouched**
- `mutarjim.*` `localStorage` keys — **untouched**
