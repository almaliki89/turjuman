# TURJUMAN — Final Product Acceptance Report
## صالة القراءة والمطبعة · The Archival Press & Daylight Scholar's Desk

**Date:** 2026-12-27  
**Environment:** Local Linux sandbox (`/app/applet` — Node.js + Playwright Chromium).  
**Verdict:** **ACCEPTED WITH ENVIRONMENT LIMITATIONS** (all local unit, functional, responsive, and WCAG 2.2 AA browser checks passed; remote Windows CI re-run and manual screen-reader certification remain pending outside this sandbox).

---

## 1. Automated Test Results (Local Sandbox)

| Suite | Command | Result | Notes |
|---|---|---|---|
| Production Build | `npm run build` | **PASS** | Clean build |
| Lint | `npm run lint` | **PASS** | Zero errors |
| Unit & Integrity | `npm test` | **25 / 25 PASS** | 0 failed, 0 skipped. Intentional updates only to brand-mark SVG color assertions and default theme (`light`). |
| Full Browser Suite | `npm run test:browser` | **18 / 19 initial → 19 / 19 after fix** | Initial run caught `div.lib-status-tabs` border contrast (`1.37 < 3.0`) in dark mode; fixed with `var(--line-control)` on both `.lib-status-tabs` and `.v4-tool-tabs`, after which Test #14 (`WCAG 2.2 AA & axe-core full verification`) passed cleanly. |
| Pill Radius Check | `grep '999px' *.css` | **0 matches** | Strict zero-pill geometry preserved |

### Accessibility Highlights (Automated)
- **Test #14 (`WCAG 2.2 AA`):** Passed across both `light` and `dark` themes on desktop and mobile routes, including open `marginDrawer` and `mobile-more-sheet`:
  - Text contrast `>= 4.5:1`
  - Non-text control/border contrast `>= 3.0:1`
  - Interactive target sizes `>= 24×24px` (44px on mobile nav/controls)
  - Focus non-obscuration & visible focus outlines
  - Keyboard navigation across Skill Radar, Knowledge Constellation, ARIA tablists, and command palette (`Ctrl+K`)

---

## 2. Visual Inspection Results (`redesign-v2-review/screenshots/`)

27 PNG screenshots were captured across all 10 routes, 3 themes (`light`, `dark`, `reading`), and responsive viewports (`1440×900`, `1024×768`, `768×1024`, `430×932`, `390×844`, `360×800`).  
**22 screenshots were manually inspected directly:**

- **Desktop Light (`1440×900`):** `01-home-light-1440.png`, `02-library-editorial-light-1440.png`, `03-library-constellation-light-1440.png`, `04-book-light-1440.png`, `05-unit-light-1440.png`, `06-unit02-light-1440.png`, `07-lab-light-1440.png`, `08-workbench-light-1440.png`, `09-progress-light-1440.png`, `10-glossary-light-1440.png`, `11-notebook-light-1440.png`
- **Desktop Dark & Reading (`1440×900`):** `12-home-dark-1440.png`, `13-library-dark-1440.png`, `14-unit-reading-1440.png`
- **Responsive & Interactive:** `16-home-laptop-1024.png`, `17-library-tablet-768.png`, `19-home-mobile-390.png`, `21-unit-mobile-390.png`, `22-lab-mobile-390.png`, `24-glossary-mobile-360.png`, `25-notebook-mobile-360.png`, `27-mobile-more-sheet-390.png`

*(All 22 listed PNGs rendered cleanly with crisp Arabic/Latin typography, warm daylight cotton paper, Royal Lapis Buckram 3D Living Book + vermilion ribbon, rich university-press book plates, zero horizontal overflow, and clean mobile tab wrapping.)*

---

## 3. Verified Minor Visual Observations (Non-Blocking)
1. **`06-unit02-light-1440.png` (legacy `unit-02.html`):** In section `٢. الفكرة في خمسة أسطر`, two short bold lead phrases (`تلازماً لفظياً` / `خطوة أولى`) wrap onto two lines inside a narrow flex lead column. Functional and readable, left as minor polish note.
2. **`26-unit-margin-drawer-1440.png`:** Capture script used `#marginOpenBtn` instead of `#marginDrawerBtn`, so the captured shot showed the closed Studio view (note: the open `marginDrawer` itself IS verified for contrast/a11y by automated Test #14).

---

## 4. Protected Files & Environment Boundaries
- **`tests/visual-baseline.json`:** Untouched (`sha256:7b53cd06a4bd38c7977f72daeb23c6de2865138d6657ea95c967d2c8bbdb1373` — verified via `sha256sum`).
- **`.github/workflows/ci.yml`:** Untouched (Windows-only CI).
- **Environment Limitation:** This sandbox has no `.git` history, no `gh` CLI credentials, and no Windows runner, so these new local redesign changes have **not** been committed, pushed, or executed in GitHub Actions Windows CI (`Turjuman CI (Windows)`), and manual screen-reader testing (NVDA/Narrator/JAWS/VoiceOver) was **not** performed.
- **Next Step Before Baseline Approval:** Commit & push to `main`, run `Turjuman CI (Windows)` on `windows-latest`, and review a fresh Windows candidate visual baseline before updating `tests/visual-baseline.json`.
