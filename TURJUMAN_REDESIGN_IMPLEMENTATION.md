# TURJUMAN — Redesign Implementation Summary
## صالة القراءة والمطبعة · The Archival Press & Daylight Scholar's Desk

**Date:** 2026-12-27  
**Design Strategy Reference:** `TURJUMAN_NEW_DESIGN_STRATEGY.md`  
**Screenshot Review Directory:** `redesign-v2-review/screenshots/` (27 PNGs, separate from historical `/audit-report/` and untouched `tests/visual-baseline.json`).

---

## 1. Key Transformations Implemented

### A. Brand Identity & Default Daylight Theme
- **Brand Mark (`assets/logo-mark.svg`, `assets/logo-mark-light.svg`, `shell.js`):** Rebuilt around **Deep Lapis Ink** (`#1B4378`), warm ivory monogram (`#FBF9F4`), **Editorial Vermilion** (`#C9523B` / `#9E3B28`), and archival gold (`#D8A84E`).
- **Default First-Load Theme (`platform.js` + all 10 HTML `<head>` boot scripts):** Shifted default from obsidian dark (`dark`) to **ضوء القراءة** (`light` — warm cotton paper `#F7F4EE`), while keeping explicit saved preferences (`dark` / `light` / `reading` / `system`) fully persisted in `mutarjim.prefs.v2`, `mutarjim.theme`, and `mutarjim.theme.v5`.
- **Three Distinct Reading Modes (`atelier.css`, `shell.js`, `progress.js`):**
  - `light` — **ضوء القراءة** (warm cotton paper `#F7F4EE`, crisp `#FFFFFF` folio sheets, `#1B4378` Lapis, `#9E3B28` Vermilion)
  - `dark` — **سكون الليل** (calm ink night `#12161E`, `#1A1F29` surfaces, `#82B0EE` sky-lapis, `#E8917A` terracotta)
  - `reading` — **الورق المصقول** (warm laid paper `#EFE6D3`, `#F8F3E6` reading column, `#1D3F6E` ink lapis, `#8C3220` vermilion)

### B. Shared Shell & Design System (`atelier.css`)
- Replaced heavy bordered active sidebar boxes with a clean inline-start Lapis accent rule + soft white folio lift.
- Updated architectural corner tokens to disciplined `--radius-sm: 4px`, `--radius-md: 6px`, `--radius-lg: 8px` (zero `999px` pill radii anywhere across all 5 stylesheets).
- Softened mastheads (`page-hero`, `foot`) and modal frames (`.at-modal` with `3px` Lapis top rule) for calm editorial hierarchy.
- Updated RTL native select chevrons (`#535B63` for light/reading, `#9EA5AF` for dark).

### C. Living Book 3D + Static Mobile Fallback (`js/immersive/book-textures.js`, `platform.css`)
- Restyled both the procedural Three.js PBR cover (`createLeatherPBR`, `createFrontCoverPBR`, `createSpinePBR`, `createEndpaperTexture`, `createSilkRibbonPBR`) and the static fallback (`.lb-fallback-book`) to **Royal Lapis Buckram Cloth** (`#1B3B68` / `#112645`) with ivory/gold rules and a **Vermilion silk bookmark ribbon** (`#9E3B28`).
- Updated manuscript spread ink on cotton pages to deep slate-lapis (`#172336`) and vermilion subtitles (`#8C3220`).

### D. Page-by-Page Redesign Across All 10 Routes
- **Home (`index.html`, `platform.css`):** Asymmetric daylight reading desk; `.continue-card` elevated as a luminous cotton-white folio sheet with solid Lapis primary CTA; `.daily-card` framed as a warm parchment prompt sheet; `.dash-panel` converted to open hairline sections; light/reading heatmap and activity strips harmonized to Deep Lapis Ink opacity scales.
- **Library & Monograph (`library.html`, `book.html`, `library.css`):** Replaced boxed status-tab frame with open underline tabs (`border-bottom: 1px solid var(--line-control)` for WCAG `>= 3.0:1` contrast); upgraded all 6 book-binding domain palettes (`.tone-teal`, `.tone-ink`, `.tone-copper`, `.tone-slate`, `.tone-olive`, `.tone-plum`) to rich university-press cloth hues; daylight Knowledge Constellation automatically adapts through semantic CSS variables.
- **Reading Studio (`unit.html`, `unit-02.html`, `styles.css`):** Calmer hairline hero rule, crisp cotton-white mobile tool disclosure popover with Lapis top rule, refined parchment specimen wells.
- **Linguistic Lab & Translator Workbench (`lab.html`, `workbench.html`, `lab-workbench.css`):** Compact instrument-first masthead keeping all 5 Lab and 5 Workbench tools above the fold; sleek underline `.v4-tool-tabs` with accessible `--line-control` base rule; clean wrapping on `360`/`390` mobile viewports.
- **Progress, Glossary, Notebook (`progress.html`, `glossary.html`, `notebook.html`, `platform.css`):** Harmonized theme labels, clean open hairline ledgers, crisp semantic contrast.

---

## 2. Files Modified
- `assets/logo-mark.svg`, `assets/logo-mark-light.svg`
- `index.html`, `library.html`, `book.html`, `unit.html`, `unit-02.html`, `lab.html`, `workbench.html`, `progress.html`, `glossary.html`, `notebook.html` (inline theme-boot default `'dark'` → `'light'`)
- `platform.js`, `shell.js`, `progress.js`
- `atelier.css`, `platform.css`, `library.css`, `styles.css`, `lab-workbench.css`
- `js/immersive/book-textures.js`
- `tests/turjuman.test.js` (intentional assertions updated for new Lapis/Ivory/Vermilion brand mark & daylight-first `'light'` default; zero thresholds weakened)

## 3. Files Created
- `TURJUMAN_NEW_DESIGN_STRATEGY.md`
- `redesign-v2-review/capture.js` & `redesign-v2-review/screenshots/*.png` (27 screenshots) + `redesign-v2-review/manifest.json`

## 4. Protected Invariants Preserved
- `tests/visual-baseline.json` — untouched
- `.github/workflows/ci.yml` — untouched (Windows-only CI configuration preserved)
- `data/*` — untouched (23 books / 672 units)
- `/audit-report/` — untouched (historical archive)
- `workbench.js` standalone HTML export — untouched (`#0B1210` / `#C9A462` preserved)
- Zero `999px` pill radii across all production CSS
