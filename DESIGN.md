# DESIGN.md — تُرْجُمان | مرصد المعنى (Observatory of Meaning)

## Methodology Note
No standalone `Impeccable` skill package, `PRODUCT.md`, or prior `DESIGN.md` existed in this environment. This redesign follows the installed `frontend-design` constitution (`references/9_museum_editorial_institutional.md`) alongside strict anti-AI-slop design principles, native RTL/LTR bilingual typography engineering, and real browser verification via Playwright.

## 1. Visual World & Art Direction
**Concept:** *Observatory of Meaning (مَرْصَد المَعْنى)* — a quiet, scholarly nocturnal studio inspired by optical brass instruments, astronomical manuscripts, and contemporary museum monographs. It replaces the previous neon acid-lime (`#D7FF3F`) / cyan (`#70DCE8`) developer-console aesthetic with deliberate authority and reading calm.

## 2. Color Architecture (60 / 30 / 10 Discipline)
### Dark Mode (Default — Night Observatory)
- **Canvas (60%):** Obsidian Slate `#0B0E11` (`--bg`), Archive Band `#10151A` (`--bg-secondary`), Specimen Well `#07090C` (`--specimen-bg`).
- **Structural Surfaces & Ink (30%):** Graphite `#151B22` (`--surface`), Muted Surface `#1C232C`, Hairline `#252E37` (`--line`), Strong Rule `#3B4652` (`--line-strong`), Chalk Ivory Ink `#EDEAE1` (`--ink`), Body `#BFC5C0`, Muted `#858E94`.
- **Accent (10%):** Optical Brass `#D4A853` (`--accent`, hover `#E2BA6C`, ink `#0B0E11`, soft `rgba(212,168,83,0.11)`), paired strictly for comparative/analytical contrast with Verdigris-Teal `#67B7B2` (`--accent-2`).
- **Semantic Verification:** Good `#5CB88A`, Warn `#D9A441`, Bad `#DE7171` (always paired with explicit Arabic text labels, never color alone).

### Light Mode (Daylight Reading Room)
- **Canvas:** Crisp Archival Stone-White `#F3F2EE` (`--bg`), Secondary `#EAE8E1`, Pure Paper `#FFFFFF` (`--surface`). *(Never uses banned legacy parchment hex values.)*
- **Ink:** `#111519` (`--ink`), Body `#2B3137`, Muted `#565E66`, Hairline `#CFCBC1`, Strong Rule `#111519`.
- **Accents (AA Contrast):** Antique Bronze `#8C6218` (`--accent`, text `#6E4B0E`), Deep Verdigris `#1E6B66` (`--accent-2`).

## 3. Typography System (2+1 Rule — Zero Space Grotesk)
- **Primary & Display (Arabic):** `IBM Plex Sans Arabic` (400 / 500 / 600 / 700), `letter-spacing: 0` across body and headings.
- **Literary Counterpoint (Latin / English Specimens):** `Source Serif 4` (400 / 600 / 400 italic) with `direction: ltr; unicode-bidi: isolate;` so English source sentences, citations, and book titles read with classical typographic poise beside Arabic prose.
- **Technical Indices Only (ASCII):** `IBM Plex Mono` strictly for ASCII indices (`01..07`) and keyboard hints (`Ctrl+K`).
- **Critical Numeral Fix:** Arabic-Indic numerals (`٠١٢٣٤٥٦٧٨٩`) in `.streak-num`, `.stat b`, `.prof-stat b`, and counters MUST use `IBM Plex Sans Arabic` with `font-variant-numeric: tabular-nums` instead of `IBM Plex Mono` (which rendered `٠` as a microscopic speck).

## 4. Layout, Geometry & Anti-AI-Slop Rules
- **Sharp Architectural Geometry:** `0px–2px` border radii (`--radius-sm: 2px`, zero `999px` pill enclosures).
- **No Thick Side Accent Stripes:** Replaced repeated `border-inline-start: 3px/4px` callout stripes with quiet hairline borders, balanced top rules, surface contrast, and generous negative space.
- **Single Focal Anchor Per Viewport:** On the dashboard hero split, only the primary Resume Lesson action carries the filled brass button; secondary actions (`كشف التحليل والمقارنة`, topbar quick resume) use quiet ghost/outlined styling.
- **Eliminated Mechanical Uppercase Counterpoints:** Removed left-aligned uppercase CLI-style kickers (`01 / COMMAND DECK · ...`) in favor of calm bilingual italic `Source Serif 4` editorial subtitles aligned naturally in the RTL flow.
- **Zero Duplicate Hero Copy:** Distinguished the eyebrow (`تُرْجُمان · مَرْصَد المَعْنى`) from the main H1 (`مساحتك الهادئة لممارسة الترجمة` / user greeting).
- **Open Ledger Hierarchy:** Progress metrics, book catalogue plates, lab tools, and glossary entries rely on whitespace and 1px hairline dividers rather than nested rounded cards.

## 5. Motion & Accessibility
- Routine interaction feedback settles within `140–200ms` using `cubic-bezier(0.16, 1, 0.3, 1)` on compositor properties (`transform`, `opacity`, color/border).
- Full `prefers-reduced-motion: reduce` and `[data-motion="reduced"]` support.
- High-contrast `:focus-visible` brass outline, keyboard-navigable command palette (`Ctrl+K`), accessible focus-trapped mobile drawer (`#atMobSheet`), and `>= 44px` mobile touch targets.
