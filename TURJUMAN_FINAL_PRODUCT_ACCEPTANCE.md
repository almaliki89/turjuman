# TURJUMAN — Final Product Acceptance Report (V3)
## صالة القراءة والمطبعة · The Archival Press & Daylight Scholar's Desk

**Date:** 2026-12-28  
**Environment:** Local Linux sandbox (`/app/applet` — Node.js + Playwright Chromium).  
**Verdict:** **ACCEPTED LOCALLY WITH ENVIRONMENT LIMITATIONS** (all local build, lint, unit, full browser/WCAG 2.2 AA, E2E journey, and V3 capture checks pass; local V3 changes have **not** been pushed to GitHub or executed on the Windows CI runner).

---

## 1. Remote Windows CI Verification (Pre-V3 Base Commit)
Verified directly via GitHub REST API (`https://api.github.com/repos/almaliki89/turjuman/actions/runs?per_page=5`):
- **Run #26 (`Turjuman CI (Windows)`):** `id: 52249212032`, `status: completed`, `conclusion: success`, `head_branch: main`, `head_sha: 8146caa5f7b372e3c5de96f6a5feeeb3b1e8ada7`, `created_at: 2026-12-28T07:36:13Z`, `updated_at: 2026-12-28T07:44:01Z`.
- **URL:** `https://github.com/almaliki89/turjuman/actions/runs/52249212032`
- **Important Distinction:** Run #26 reflects the **pre-V3** commit `8146caa5f7b372e3c5de96f6a5feeeb3b1e8ada7`, not the local V3 edits described in this report.

---

## 2. Automated Verification Results (Local Sandbox)

| Suite | Command | Result | Notes |
|---|---|---|---|
| Production Build | `npm run build` | **PASS** | Clean syntax verification across all scripts |
| Lint | `npm run lint` | **PASS** | Zero errors |
| Unit & Integrity | `npm test` | **25 / 25 PASS** | 0 failed, 0 skipped (including lockfile integrity & server parity) |
| Full Browser Suite | `npm run test:browser` | **18 / 19 initial → 19 / 19 PASS** | Initial run caught `.margin-tab-btn` inactive border non-text contrast (`1.00 < 3.0`) in dark mode; fixed with `border-bottom: 2px solid var(--line-control)`, then full WCAG 2.2 AA & axe-core suite passed 19/19 |
| E2E Journey Suite | `node --test tests/journey.test.js` | **7 / 7 PASS** | Home layout, Library guided paths → 2-col Book Monograph, mobile collapsed `<details>`, sticky Reading Studio + contextual margin drawer + backdrop + Escape + persistence, Lab 5 guides, Workbench 5 workflow steps, real Knowledge→Progress→Studio links |
| Pill Radius Audit | `grep -rn "999px" *.css` | **0 matches** | Strict zero-pill geometry preserved |
| V2 Capture Pipeline | `node redesign-v2-review/capture.js` | **27 / 27 PASS** | Fixed invalid routes/selectors from prior V2 run |
| V3 Capture Pipeline | `node redesign-v3-review/capture.js` | **18 / 18 PASS** | Re-run after `.lib-paths-band` horizontal flex fix |

*(Note: After editing `.lib-paths-band` CSS in `library.css`, `redesign-v3-review/capture.js` was re-run and passed 18/18 with zero overflow and zero runtime errors. Re-verify full `tests/browser.test.js` on Windows CI after pushing.)*

---

## 3. Evidence Classification (Strict Distinction)

- **Captured & Semantically Validated:**
  - `redesign-v2-review/screenshots/` (27 PNGs — `schemaVersion: 2`, `allAssertionsPassed: true`).
  - `redesign-v3-review/screenshots/` (18 PNGs — `schemaVersion: 3`, `allAssertionsPassed: true`; seeded demo data flags recorded explicitly per capture in `manifest.json`).
- **Manually Inspected Directly (Exact Filenames):**
  - **Corrected V2 (4 PNGs):** `redesign-v2-review/screenshots/01-home-light-1440.png`, `redesign-v2-review/screenshots/04-book-light-1440.png`, `redesign-v2-review/screenshots/05-unit-light-1440.png`, `redesign-v2-review/screenshots/26-unit-margin-drawer-1440.png`.
  - **V3 Final (10 PNGs):**
    - `redesign-v3-review/screenshots/01-home-light-1440.png`
    - `redesign-v3-review/screenshots/02-home-dark-1440.png`
    - `redesign-v3-review/screenshots/03-library-paths-light-1440.png` *(re-inspected after horizontal flex fix)*
    - `redesign-v3-review/screenshots/04-book-monograph-light-1440.png`
    - `redesign-v3-review/screenshots/08-unit-margin-context-1440.png`
    - `redesign-v3-review/screenshots/09-lab-guide-light-1440.png`
    - `redesign-v3-review/screenshots/10-workbench-stepper-light-1440.png`
    - `redesign-v3-review/screenshots/13-progress-cues-light-1440.png`
    - `redesign-v3-review/screenshots/15-book-mobile-390.png`
    - `redesign-v3-review/screenshots/17-lab-mobile-360.png`
- **Automated-Tested (Not Manually Viewed in V3):** Remaining V3 PNGs (`05`, `06`, `07`, `11`, `12`, `14`, `16`, `18`) passed HTTP 200, exact title, required DOM selectors, theme, overflow, and zero console/page error checks in `capture.js`.
- **Baseline-Compared on Windows:** **Not performed** for local V3 edits (no Windows runner in sandbox; `tests/visual-baseline.json` remains untouched).

---

## 4. Historical V2 Defect Correction
The earlier V2 report noted `26-unit-margin-drawer-1440.png` showed a closed drawer due to `#marginOpenBtn`, and prior V2 `manifest.json` actually captured error states for `/book.html?b=basics-01` (`الكتاب غير موجود`) and `/unit.html?b=basics-01&u=01` (`هذه الوحدة لم تُكتب بعد`). All three were corrected in `redesign-v2-review/capture.js` and regenerated cleanly (`27/27 PASS`).

---

## 5. Protected Files & Sandbox Limitations
- **`tests/visual-baseline.json`:** Untouched (`sha256:7b53cd06a4bd38c7977f72daeb23c6de2865138d6657ea95c967d2c8bbdb1373`).
- **`.github/workflows/ci.yml`:** Untouched (Windows-only CI).
- **Sandbox Limitations:** No `.git` directory, no `gh` CLI credentials, no Windows runner, and no manual screen-reader verification (NVDA/Narrator/JAWS/VoiceOver).
- **Required Next Step Outside Sandbox:** Commit and push V3 changes to `main`, run `Turjuman CI (Windows)` on `windows-latest`, and inspect a fresh Windows candidate visual baseline before updating `tests/visual-baseline.json`.
