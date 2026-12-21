# TURJUMAN V5 — Implementation Status (`المخطوط الحيّ`)

> Honest engineering status record for the non-destructive transformation of **تُرْجُمان (The Translator's Atelier)** into V5.

## Verified Curriculum Counts (From Actual Files)
- **Books in `data/manifest.js`:** 23 books
- **Ready units in `data/manifest.js`:** 672 units
- **Planned units:** 0
- **Unit files in `data/units/*.js`:** 672 files
- **Parallel corpus entries in `data/corpus-index.js`:** 834 entries
- **Correction applied:** `lab.html` updated from `١٨٢` to `٦٧٢` units. (`README.md` still references the older count and is queued for documentation sync.)

## Phase Status

| Phase | Scope | Status |
|---|---|---|
| Phase 0 | Workspace audit, curriculum count check, test invariant check | IMPLEMENTED & VERIFIED |
| Phase 1 | Foundation: Emerald Night / Ivory Manuscript / Academic Paper tokens (`atelier.css`), V5 preferences & keys (`platform.js`), Personalization modal & logo mark (`shell.js`), local offline Three.js vendor bundle (`/vendor/three/`), synced V5 inline boot script across all 10 production HTML pages (`index`, `library`, `book`, `unit`, `unit-02`, `lab`, `workbench`, `progress`, `glossary`, `notebook`) | IMPLEMENTED & VERIFIED |
| Phase 2 | Signature Dashboard Hero (`index.html`, `dashboard.js`, `platform.css`) + OMEGA Visual Perfection Pass + OMEGA 3D GOD MODE procedural codex (`book-textures.js`, `book-geometry.js`, `living-book.js`, `book-loader.js`) with RTL spread order, beveled brass bosses, deformable turning pages, silk bookmark, lazy loading, focus-mode pause, and accessible fallback | IMPLEMENTED & VERIFIED |
| Phase 3 | Library Atelier: 6 tactile binding families (`library.css`), CSS 3D hover lift, **Collector's Spine Shelf view (`shelf`)** with unit-scaled vertical leather spines, raised gold cord bands, RTL keyboard navigation, and interactive **Quick-Inspect Monograph Panel (`#shelfInspector`)** alongside `editorial`, `catalogue`, and `constellation` | IMPLEMENTED & VERIFIED |
| Phase 4 | Book Desk Monograph Spread (`book.html`, `book.js`, `library.css`): folio summary ledger strip, chapter zero-padding fix (`١٠` instead of `٠١٠`), active chapter highlight, live inline unit filter (`#bookUnitFilter`), balanced 3×2 metadata grid, and **Copy Bibliographic Citation (`#copyCitationBtn`)** with inline clipboard fallback | IMPLEMENTED & VERIFIED |
| Phase 5 | Lesson Desk Monograph & Active Recall (`render-unit.js`, `styles.css`): hero quick-jump station strip, folio section indices (`01`..`09`), interactive flashcard self-test conceal/reveal mode (`#cardsSelfTestBtn`), `Alt+1..5` phase shortcuts, Academic Paper specimen framing, and inline style cleanup | IMPLEMENTED & VERIFIED |
| Phase 6 | Glossary Semantic Cluster Map (`glossary.html`, `glossary.js`, `platform.css`): 3rd tab **«خريطة الحقول الدلالية» (`#tabClustersBtn` / `#clustersPane`)** grouping terms by domain with stacked mastery meter, reference links, direct domain filter/recall launch, curriculum domain atlas empty state, and `#termMasteryStrip` | IMPLEMENTED & VERIFIED |
| Phase 7 | Notebook Error Lab Visual Diagnostic Taxonomy (`notebook.html`, `notebook.js`, `platform.css`): `#nbTaxonomyVisual` resolution ratio meter, clickable category proportion bars synced with `#nbCatChips`, `#nbSort` ordering (`recent` / `unresolved` / `repeat`), and diagnostic guide empty state | IMPLEMENTED & VERIFIED |
| Phases 8–9 | Observatory & Lab V5 polish (note: `progress.js` now syncs `'reading'` label `'ورق أكاديمي'`), subtle optional paper/chime audio cues, and full-platform V5 mobile pass across Labs/Workbench | IN PROGRESS (`progress.js` synced; Lab/Workbench & audio remaining) |

## Files Added / Modified
- **Added (Vendor & 3D):** `/vendor/three/three.module.js`, `/vendor/three/three.core.js`, `/vendor/three/RoomEnvironment.js` (zero CDN), `/js/immersive/book-textures.js`, `/js/immersive/book-geometry.js`, `/js/immersive/living-book.js`, `/js/immersive/book-loader.js`
- **Added (Status):** `/TURJUMAN_V5_STATUS.md`
- **Modified (Core & Shell):** `/platform.js` (non-destructive V5 keys mirrored to `BACKUP_KEYS`, `reading` theme, `static` motion, `experience3d` toggle, `shelf` library view support), `/atelier.css`, `/shell.js`, `/platform.css`
- **Modified (Boot Sync across all 10 HTML pages):** `/index.html`, `/library.html`, `/book.html`, `/unit.html`, `/unit-02.html`, `/lab.html`, `/workbench.html`, `/progress.html`, `/glossary.html`, `/notebook.html`
- **Modified (Phases 3–7 & Observatory sync):** `/library.html`, `/home.js`, `/book.html`, `/book.js`, `/library.css`, `/render-unit.js`, `/styles.css`, `/glossary.html`, `/glossary.js`, `/notebook.html`, `/notebook.js`, `/progress.js`, `/tests/turjuman.test.js`
- **Modified (Data Accuracy):** `/lab.html` (`١٨٢` -> `٦٧٢` units)

## Protected Data & Compatibility
- All existing `mutarjim.*` `localStorage` keys and schemas are preserved.
- No `localStorage.clear()` added anywhere.
- All 23 books / 672 units / 834 corpus entries and all routes/query params remain untouched.
- `/design-explorations/concept-07-*.html` remains untouched and isolated.
- Note: `tests/visual-baseline.json` still reflects the prior Phase VI.2 Observatory palette and has not been overwritten.
- Note: `README.md` still references the older curriculum count and remains queued for documentation sync.
