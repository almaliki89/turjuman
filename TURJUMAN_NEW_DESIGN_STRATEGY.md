# TURJUMAN — New Design Strategy
## صالة القراءة والمطبعة · The Archival Press & Daylight Scholar's Desk

**Product:** تُرْجُمان — مَرْصَد المَعنى (`Observatory of Meaning`)  
**Scope:** Ground-up UI/UX redesign across all 10 production routes (`index.html`, `library.html`, `book.html`, `unit.html`, `unit-02.html`, `lab.html`, `workbench.html`, `progress.html`, `glossary.html`, `notebook.html`).  
**Protected Baseline:** `tests/visual-baseline.json`, `.github/workflows/ci.yml`, `data/*`, and `/audit-report/` remain strictly untouched.

---

## 1. Diagnosis of the Previous Experience (Precision Observatory)

Before designing the new experience, the existing implementation was audited across all 10 HTML pages, 5 stylesheets (`atelier.css`, `styles.css`, `library.css`, `platform.css`, `lab-workbench.css`), `shell.js`, `platform.js`, `js/immersive/book-textures.js`, and existing automated checks:

1. **Dark-First Fatigue for Long-Form Reading:** Defaulting to an obsidian night palette (`#0B0E11`) suited a technical dashboard more than an academic translation studio where students read Arabic and English prose for 30–60 minutes at a time.
2. **Repetitive Bordered Box-in-Box Wireframes:** Across Home, Library, Progress, Glossary, and Notebook, almost every list item, metric, and filter sat inside full 4-sided card borders, creating visual grid noise instead of calm typographic hierarchy.
3. **Heavy Tool Mastheads:** Lab and Workbench spent too much vertical height above the fold on decorative framing before exposing the actual translation controls and text editors.
4. **Disconnected Brand Chromaticity:** Dark obsidian + amber brass felt ornamental rather than scholarly, whereas classic Arabic/European bilingual editions anchor authority in warm cotton paper, deep lapis ink, and crisp vermilion marginalia.
5. **Theme Mode Ambiguity:** Users needed three purposeful reading environments rather than a generic dark/light inversion: a daylight scholar's desk (`ضوء القراءة`, default), a calm ink-night desk (`سكون الليل`), and a warm laid-paper reading edition (`الورق المصقول`).

---

## 2. New Design Concept: The Archival Press & Daylight Scholar's Desk

**Guiding Metaphor:** A quiet university translation reading room — warm cotton paper laid on a daylight desk, annotated with deep lapis ink and restrained vermilion bookmark accents, organized by hairline rules rather than heavy boxes.

### Core Product Principles
1. **Daylight First, Reading Comfort Always:** `data-theme="light"` (`ضوء القراءة`) becomes the default first-load experience. Explicit user choices (`dark` / `light` / `reading`) remain fully persisted in `mutarjim.prefs.v2`, `mutarjim.theme`, and `mutarjim.theme.v5`.
2. **Open Hairline Architecture:** Replace repetitive 4-sided cards with breathable open surfaces separated by single-axis hairline rules (`border-top` / `border-bottom`). Reserve elevated white folio sheets strictly for primary focal objects (Active Resume Unit, Book Plate, Specimen Paper, Workbench Output).
3. **Tools Above the Fold:** Compact editorial mastheads bring interactive translation tools, search inputs, and study controls immediately into view on both `1440×900` and `1024×768`.
4. **Strict Zero-Pill & Crisp Corner Discipline:** All interactive controls, tabs, and containers use disciplined architectural corners (`4px`, `6px`, `8px`)—zero `999px` pill radii anywhere.
5. **Bilingual Typographic Rigor:** Arabic remains pure RTL with `IBM Plex Sans Arabic` (`letter-spacing: 0`, `tabular-nums`). English titles and counterpoints render in `Source Serif 4` with explicit `direction: ltr; unicode-bidi: isolate; text-align: right;` alignment inside Arabic lists so mixed punctuation never scrambles. ASCII indices and shortcuts use `IBM Plex Mono`.

---

## 3. Color System (3 Purposeful Themes)

| Token | `light` — ضوء القراءة (Default) | `dark` — سكون الليل | `reading` — الورق المصقول | Role |
|---|---|---|---|---|
| `--bg` | `#F7F4EE` | `#12161E` | `#EFE6D3` | Primary canvas paper |
| `--bg-secondary` | `#EFEAE0` | `#0E1117` | `#E6DAC1` | Sidebar rail & footer ground |
| `--surface` | `#FFFFFF` | `#1A1F29` | `#F8F3E6` | Primary folio sheets & editors |
| `--surface-muted` | `#EAE4D7` | `#202633` | `#E2D5BA` | Subtle interactive wells |
| `--specimen-bg` | `#EFEADF` | `#0D1016` | `#E5D9BF` | Book stage & specimen mat |
| `--ink` | `#171B20` | `#F1EDE3` | `#211B13` | Display & heading ink |
| `--body` | `#2E3338` | `#C9CDD4` | `#3A3126` | Long-form reading prose |
| `--muted` | `#535B63` (`> 5.8:1`) | `#9EA5AF` | `#5C5040` | Secondary metadata & labels |
| `--line` | `#DFD8CA` | `#28303F` | `#D1C3A8` | Hairline editorial dividers |
| `--line-control` | `#6C747E` (`>= 3.0:1`) | `#6D7789` | `#6D604E` | Form & button control borders |
| `--accent` | `#1B4378` (Deep Lapis) | `#82B0EE` | `#1D3F6E` | Primary action, active rule |
| `--accent-2` | `#9E3B28` (Vermilion) | `#E8917A` | `#8C3220` | Bookmark ribbon, literary cue |
| `--good` | `#1D5E43` | `#66C79A` | `#1D5E43` | Mastered / correct (with text) |
| `--warn` | `#805310` | `#E2AE55` | `#805310` | Needs review (with text) |
| `--bad` | `#9B2C2C` | `#EC8181` | `#9B2C2C` | Error / alert (with text) |

**Living Book Cover (3D + Static Mobile Fallback):** Unified **Royal Lapis Buckram Cloth** (`#1B3B68` / `#132B4D`) with ivory/gold editorial rules and a vermilion silk bookmark accent (`#9E3B28`), synchronized identically across `js/immersive/book-textures.js` and `.lb-fallback-book` in `platform.css`.

---

## 4. Information Architecture & Route Redesign Plan

| Route | Experience Role | Key Structural Shift |
|---|---|---|
| `index.html` | Daylight Scholar's Desk | Asymmetric open reading desk, compact hairline KPI ledger, elevated folio resume card + parchment daily prompt, calm curriculum band |
| `library.html` | Archival Catalogue | Compact catalogue masthead, underline status tabs, collapsible mobile filters, tactile book plates with domain spine colors, daylight Knowledge Constellation |
| `book.html` | Monograph Landing | Refined accession dossier, clear chapter ledger, crisp reading resume CTA |
| `unit.html` / `unit-02.html` | Paper Reading Studio | Generous `780–820px` cotton-paper reading column, parchment specimen wells, calm numbered phases (`١–٥`), whisper-quiet inline tool disclosure |
| `lab.html` | Linguistic Instrument | Compact tool-first masthead exposing all 5 analysis tools above the fold, wrapping underline tabs on mobile, clean split panes |
| `workbench.html` | Translator's Press | Side-by-side paper drafting panes, crisp diff highlights, HTML export format preserved (`#0B1210`/`#C9A462`) |
| `progress.html` | Learning Broadsheet | Open KPI strip, harmonious Lapis/Vermilion 5-axis skill radar, clean 30-day activity strip, hairline book-progress ledger |
| `glossary.html` | Dictionary Ledger | Open underline mode tabs, compact quick-add row, hairline term entries with text-backed mastery indicators |
| `notebook.html` | Diagnostic Study Log | Clear vermilion (`×`) vs pine (`✓`) contrast, RTL-aligned taxonomy bars, isolated bottom reset action |

---

## 5. Responsive & Accessibility Commitments

- **Breakpoints:** Verified across `1440×900`, `1024×768`, `768×1024`, `430×932`, `390×844`, and `360×800`.
- **Zero Overflow & Clean Wrapping:** Lab (5), Workbench (5), Glossary (3), and Notebook (8) tab/chip groups wrap naturally at `<= 720px` with zero horizontal clipping.
- **Mobile Living Book Budget:** Preloading/fallback cover stays immediately visible and capped at `<= 220px` height on `<= 680px` viewports.
- **WCAG 2.2 AA Targets:** All text contrast `>= 4.5:1`, non-text control contrast `>= 3.0:1`, touch targets `>= 24×24px` (44px preferred on mobile nav/buttons), visible Lapis `:focus-visible` outlines, and keyboard-accessible drawers/modals.

---

## 6. Preserved Technical & Data Invariants

- Vanilla HTML/CSS/JS MPA + Express server (`package.json`).
- All 23 books / 672 units in `data/` untouched.
- All `mutarjim.*` `localStorage` keys and legacy `unit-02.html` preserved.
- All existing JS IDs, ARIA semantics, and interactive tools preserved.
- `workbench.js` standalone HTML export intentionally preserved per existing regression check.
- `tests/turjuman.test.js` brand-mark SVG regex updated intentionally to reflect the new Lapis/Ivory/Vermilion identity mark; no test thresholds weakened.
