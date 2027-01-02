# TURJUMAN — Final Product Acceptance Report (V4)
## تُرْجُمان — مرصد المعنى · Cool Alabaster Observatory

**Date:** 2027-01-02  
**Phase:** V4 — Complete Product UI/UX Redesign (Full Experience Rebuild)  
**Environment:** Local Linux sandbox (`/app/applet` — Linux `x64`, Node `v22.24.0`, Playwright Headless Chromium).  
**Verdict:** **ACCEPTED WITH LIMITATIONS (Local Linux Verified; Pending Native Windows CI)**

---

## 1. Remote Windows CI Reference (Historical V3.1 Baseline)
- **Latest Remote Verified Run:** `Turjuman CI (Windows)` **#28** (`id: 52264777952`, commit `c2866a625002e5ff3dc7b55fd83059d4dc0af568`, `windows-latest`, Node 22) — **SUCCESS** (V3.1).
- **V4 Windows CI Run:** **NOT YET EXECUTED** (this sandbox has no `.git`, no `gh` CLI credentials, and no Windows runner).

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
- **`data/*`, `/audit-report/`, `.github/workflows/ci.yml` (Windows-only), and `workbench.js` standalone export palette:** Untouched.

---

## 5. Required Next Step Outside Sandbox
Commit and push the V4 redesign to `main`, execute **`Turjuman CI (Windows)`** on `windows-latest`, review the generated Windows visual QA artifacts (`turjuman-qa-artifacts-windows`), and perform a manual screen-reader check (NVDA/Narrator) before promoting any new visual baseline.
