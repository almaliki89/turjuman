# TURJUMAN — Redesign & UX Architecture Implementation Summary (V3)
## صالة القراءة والمطبعة · The Archival Press & Daylight Scholar's Desk

**Date:** 2026-12-28  
**Remote CI Reference (Pre-V3 Base Commit):** Run #26 — `Turjuman CI (Windows)` (`id: 52249212032`, `conclusion: success`, `head_sha: 8146caa5f7b372e3c5de96f6a5feeeb3b1e8ada7`, `2026-12-28T07:36:13Z` → `07:44:01Z`, `https://github.com/almaliki89/turjuman/actions/runs/52249212032`)  
**UX Architecture Plan:** `TURJUMAN_UX_ARCHITECTURE_V3.md`  
**Visual Strategy (Preserved, Not Redesigned):** `TURJUMAN_NEW_DESIGN_STRATEGY.md` — warm cotton paper `#F7F4EE`, Deep Lapis `#1B4378`, Editorial Vermilion `#9E3B28`, `IBM Plex Sans Arabic`, `Source Serif 4`, daylight-first `light` default + `dark` + `reading`.  
**Screenshot Review Directories:**
- `redesign-v2-review/` — fixed and regenerated cleanly (`27/27` semantic assertions PASS, separate from historical `/audit-report/`).
- `redesign-v3-review/` — fresh V3 UX captures (`18/18` semantic assertions PASS, separate from `redesign-v2-review/` and untouched `tests/visual-baseline.json`).

---

## 1. Historical V2 Capture Correction (Priority 1)
Prior V2 captures had three capture-script route/selector defects that produced invalid screenshots:
- `/book.html?b=basics-01` rendered `الكتاب غير موجود` (fixed to `/book.html?b=basics`).
- `/unit.html?b=basics-01&u=01` rendered `هذه الوحدة لم تُكتب بعد` (fixed to `/unit.html?u=basics-01`).
- `#marginOpenBtn` did not exist (fixed to `#unitMarginBtn` waiting for `#marginDrawer` visible and `aria-expanded="true"`), and `#mobMoreBtn` now waits for `#atMobSheet` visible.

`redesign-v2-review/capture.js` was updated with strict semantic assertions (HTTP 200, exact HTML titles, forbidden error markers, `UNIT_DATA.id === 'basics-01'`, overflow, and runtime errors) and regenerated cleanly (`27/27 PASS`).

---

## 2. V3 UX Architecture & Workflow Transformations (Priorities 2–5)

### A. Home (`index.html`, `dashboard.js`, `platform.css`)
- Removed duplicated primary unit CTAs across `#continueCard` and the default Living Book context actions (replacing repeated "افتح الوحدة ←" with complementary navigation: `فهرس المرجع`, `تفاصيل الدرس`, `جرّب تحدّي اليوم`).
- Promoted `#toolGrid.tool-grid-strip` to a balanced full-width 4-column desktop strip (2-col tablet, 1-col mobile) below `.dash-split` so columns `03` and `04` align symmetrically.
- Converted `#recentGlossary` rows into clickable links back to their source unit (`unit.html?u=...`) with source title hints.

### B. Library (`library.html`, `home.js`, `library.css`)
- Added `#libGuidedPaths` horizontal discovery strip (`all`, `foundation`, `applied`, `theory`, `active`, `new`) above search/filters, synced with `#statusTabs`, domain chips, and `resetAllFilters()`.
- Fixed `.lib-paths-band` from stacked grid rows to a compact horizontal flex row after manual V3 screenshot inspection.

### C. Book Monograph (`book.js`, `library.css`)
- Rebuilt desktop TOC into a 2-column `.book-workspace.has-rail` (`268px minmax(0, 1fr)`): sticky scrollable `#chapterNav` rail on desktop with live progress indicators and IntersectionObserver scroll-spy.
- Added explicit `.book-status-legend` counters (`جاهزة`, `قيد الدراسة`, `مكتملة`, `قيد الإعداد`) while keeping planned units clearly non-interactive.
- On mobile (`<= 959px`), collapsed the chapter list into `#bookChaptersMobile` (`<details>`) so unit rows appear immediately.

### D. Reading Studio (`unit.html`, `render-unit.js`, `styles.css`)
- Made `.lesson-plan` a single calm sticky editorial phase stepper (`position: sticky; top: var(--topbar-h); z-index: 18;`) and softened `.unit-quick-strip`.
- Added `#marginBackdrop` click-to-dismiss scrim and `Escape` key dismissal to `#marginDrawer`.
- Added **2 contextual tabs** inside `#marginDrawer`: `الهوامش والعلامات` (bookmarks/annotations) and `مصطلحات وأخطاء الدرس` (real live `PF.glossary()` + `PF.notebookAll()` filtered by `UNIT.id`, with direct links to `glossary.html` / `notebook.html`).
- Ensured `.margin-tab-btn` passes WCAG 2.2 AA `>= 3.0:1` non-text contrast via `border-bottom: 2px solid var(--line-control)`.

### E. Linguistic Lab vs Translator Workbench (`lab.html`, `lab.js`, `workbench.html`, `workbench.js`, `lab-workbench.css`)
- **Lab:** Added `#labToolGuide` strip dynamically describing what the active tool analyzes, required input, and translation impact, with a direct bridge link to `workbench.html`.
- **Workbench:** Added `#wbWorkflowBar` interactive 5-step workflow stepper (`01 مقارنة المسودات → 02 تدقيق QA → 03 تقييم بالرادار → 04 محاكاة مهنية → 05 ملف الأعمال`) synced with `#wbToolTabs` and a bridge link back to `lab.html`.
- Standalone HTML export in `workbench.js` (`#0B1210` / `#C9A462`) left completely untouched.

### F. Knowledge Hub & Progress (`glossary.js`, `progress.html`, `progress.js`, `platform.css`)
- Added fallback `book.html?b=...` return-to-context links on Translation Memory decision cards when `bookId` exists without a `unitId`.
- Added `#obsActionCues` inside `progress.html` / `progress.js` surfacing direct review links strictly from real saved user data (unresolved errors → `notebook.html`, unmastered terms → `glossary.html`, latest annotation/bookmark → `unit.html?u=...`). Hidden when empty; zero fabricated metrics.

---

## 3. Protected Invariants Verified
- `tests/visual-baseline.json` — **untouched** (`sha256:7b53cd06a4bd38c7977f72daeb23c6de2865138d6657ea95c967d2c8bbdb1373`)
- `.github/workflows/ci.yml` — **untouched** (Windows-only CI)
- `data/*` — **untouched** (23 books / 672 units)
- `/audit-report/` — **untouched** (historical archive)
- `workbench.js` HTML export palette (`#0B1210` / `#C9A462`) — **untouched**
- Zero `999px` pill radii across all 5 production CSS files (`atelier.css`, `styles.css`, `library.css`, `platform.css`, `lab-workbench.css`).
