# Turjuman V4 Design System — Cool Alabaster Observatory

**Product:** تُرْجُمان — مرصد المعنى (Observatory of Meaning)  
**Architecture:** Vanilla HTML / CSS / JavaScript MPA (no framework migration)  
**Themes:** Daylight Light (default), Obsidian Slate Dark, Neutral Reading Folio  

## 1. Color Tokens (`atelier.css`)

| Role | Light (Default) | Dark | Reading |
| --- | --- | --- | --- |
| Primary Canvas (`--bg`) | `#F6F8FB` (Cool Alabaster) | `#0B1017` (Obsidian Slate) | `#F2EFE9` (Neutral Ivory) |
| Surface (`--surface`) | `#FFFFFF` | `#121923` | `#FAF8F4` |
| Secondary Surface (`--bg-secondary`) | `#EEF2F7` | `#0F1620` | `#EAE5DC` |
| Primary Accent (`--accent`) | `#0F4C81` (Deep Academic Cobalt) | `#91C4F6` | `#0F4C81` |
| Secondary Accent (`--accent-2`) | `#8A5316` (Warm Archival Ochre) | `#E2B366` | `#8A5316` |
| Control Border (`--line-control`) | `#5B6B82` (WCAG >= 3:1 non-text) | High-contrast slate | Warm slate |

All banned warm-beige hexes (`#F7F3EA`, `#FAF8F3`, `#EFECE4`) and `999px` pill enclosures are eliminated.

## 2. Typography & RTL Discipline

- **Arabic UI & Body:** `IBM Plex Sans Arabic`, strict `letter-spacing: 0` across headings and body.
- **English Counterpoint & Source Texts:** `Source Serif 4` / serif editorial pairing with explicit `dir="ltr"` isolation.
- **Numerals:** `tabular-nums` on all metrics, counters, tables, and curriculum indices. Bidirectional Arabic/Western numeral sync preserved via `platform.js`.

## 3. Navigation Shell Transformation

- **Desktop (`>= 1024px`):** Replaced the legacy `248px` vertical right sidebar with a sleek **single-row sticky horizontal top navigation bar** (`.at-sidebar` transformed to `width: 100%; min-height: 58px; flex-direction: row;`) with bottom-border active states, freeing `+248px` of full-width workspace canvas on every route. At `1024px`, icons hide gracefully to keep all 7 links on a single line with zero wrap or overflow.
- **Collapse Toggle (`#sidebarCollapseBtn`):** Preserved for compact rail density (`html.sidebar-collapsed`).
- **Mobile (`< 1024px`):** Retains the 5-slot `.at-bottom-nav` grid, `#mobMoreBtn`, and modal `.at-mob-sheet` with focus trap, `inert` background, and `env(safe-area-inset-bottom)`.

## 4. Distinct Workspace Silhouettes

1. **Home (`index.html`):** Asymmetric Personal Translation Desk — `#continueCard` and `#dailyChallengeCard` paired above the fold, horizontal `#statGrid` ledger, 2×2 active books paired beside the 3D Living Manuscript.
2. **Library (`library.html`):** Two-Pane Curatorial Catalogue — sticky `276px` left filter/search/path rail beside a 2-column monograph grid. Expands automatically to full-width single-column when Knowledge Constellation (`#constellationShell`) is active for crisp SVG legibility.
3. **Book Detail (`book.html`):** Architectural Monograph Cover Spread with `2px solid var(--accent)` top edge, tabular metadata strip, sticky chapter TOC rail, and hairline curriculum table.
4. **Reading Studio (`unit.html`):** Calm floating white folio sheet over Cool Alabaster with bilingual parallel cards, Translation Compass, and full modal `#marginDrawer` (V3.2 focus trap & live deletion preserved).
5. **Linguistic Lab (`lab.html`):** Split Vertical Research Instrument — sticky `276px` vertical 5-tool rail beside an open interactive canvas with no top hero banner.
6. **Translator Workbench (`workbench.html`):** Professional IDE Studio — single compact segmented tool bar + docked 5-step pipeline ribbon positioned directly above the fold over editors/Diff/QA/Radar/Simulator/Portfolio.
7. **Glossary (`glossary.html`):** Unified Terminology Console shell combining header, mode tabs, add-term strip, and filter controls in one structured instrument.
8. **Error Notebook (`notebook.html`):** Two-Column Diagnostic Error Lab — sticky `292px` search/filter/taxonomy reference rail (1-column stacked diagnostic guide) beside the error review stream.
9. **Progress Observatory (`progress.html`):** Observatory Insights Sheet — hero with embedded `#profStats`, 2-column radar and acquisition cards, 30-day activity strip, domain bars, full 23-book ledger, and quiet settings/backup band.
