# DESIGN.md — تُرْجُمان — مَرْصَد المَعْنى (The Precision Observatory)

## 1. Visual World & Brand Identity
- **Unified Master Identity:** **تُرْجُمان — مَرْصَد المَعْنى (`Observatory of Meaning`)** across all 10 application pages (`index.html`, `library.html`, `book.html`, `unit.html`, `unit-02.html`, `lab.html`, `workbench.html`, `progress.html`, `glossary.html`, `notebook.html`). Competing secondary mastheads (*The Translator’s Atelier*, *المخطوط الحيّ*) were retired cleanly.
- **Aesthetic Posture:** Architectural editorial instrument and scholarly Arabic/English translation studio. High signal-to-noise hierarchy built from hairline ledgers, quiet surface contrast, restrained Optical Brass / Antique Bronze action cues, and Verdigris analytical signals.

## 2. Color Architecture (Three Cohesive Observatory Modes)
All interactive controls, inputs, tabs, and SVG geometric rings maintain WCAG 2.2 AA contrast (`>= 4.5:1` for text, `>= 3.0:1` for UI control boundaries and graphical strokes).

### Dark Mode — `ليل المرصد` (`data-theme="dark"`, Default)
- **Canvas & Surfaces:** `#0B0E11` (`--bg`), `#10151A` (`--bg-secondary`), `#14191F` (`--surface`), `#1C232C` (`--surface-muted`), `#1F2730` (`--surface-elevated`), Specimen Well `#080B0E` (`--specimen-bg`).
- **Ink & Structural Rules:** `#EDEAE1` (`--ink`), `#CED2CE` (`--body`), `#9AA1A6` (`--muted`), `#242D37` (`--line`), `#3B4652` (`--line-strong`), `#67727E` (`--line-control`, calibrated for `>= 3.0:1` contrast even over `--surface-elevated`).
- **Accents:** Optical Brass `#D4A853` (`--accent`, `--accent-text` `#E2BA6C`, `--accent-ink` `#0B0E11`), Verdigris-Teal `#67B7B2` (`--accent-2`) reserved for analytical signals, diffs, and grammar markers.
- **Semantic Verification:** Good `#63C292`, Warn `#DFAA4B`, Bad `#E87C7C` (always paired with explicit Arabic text labels).

### Light Mode — `غرفة القراءة` (`data-theme="light"`)
- **Canvas & Surfaces:** Archival Stone-White `#F3F2EE` (`--bg`), Secondary `#EAE8E1` (`--bg-secondary`), Pure Paper `#FFFFFF` (`--surface`), Specimen `#E9E6DD` (`--specimen-bg`).
- **Ink & Rules:** `#111519` (`--ink`), `#2B3137` (`--body`), `#515A63` (`--muted`), `#CFCBC1` (`--line`), `#111519` (`--line-strong`), `#687078` (`--line-control`).
- **Accents:** Antique Bronze `#8C6218` (`--accent`, `--accent-text` `#6E4B0E`), Deep Verdigris `#1E6B66` (`--accent-2`).

### Reading Edition — `الطبعة النقدية` (`data-theme="reading"`)
- **Canvas & Surfaces:** Warm Critical-Edition Paper `#EBE3D2` (`--bg`), `#E5DCC9` (`--bg-secondary`), `#F6F1E5` (`--surface`), `#E3DAC6` (`--specimen-bg`).
- **Typography Comfort:** Dedicated reading measure (`--reading-max: 820px`) and generous academic line-height (`--body-leading: 1.94`).
- **Accents:** Burnished Bronze `#7A5110` (`--accent`, `--accent-text` `#63400B`), Verdigris Ink `#1B5E5A` (`--accent-2`).

## 3. Typography & Bilingual Discipline
- **Primary Arabic UI & Editorial Prose:** `IBM Plex Sans Arabic` (`400 / 500 / 600 / 700`), strictly `letter-spacing: 0` across body copy and all headings (`h1..h4`).
- **Latin Literary & Source Specimens:** `Source Serif 4` (`400 / 600 / 400 italic`) wrapped cleanly with `direction: ltr; unicode-bidi: isolate;` (`<bdi dir="ltr">` / `.en-text`) so English clauses, titles, and editorial counterpoints coexist without RTL punctuation collisions.
- **Monospace Indices Only:** `IBM Plex Mono` restricted to ASCII indices (`01..07`) and keyboard shortcut hints (`Ctrl+K`, `Esc`). Arabic-Indic numerals (`٠١٢٣٤٥٦٧٨٩`) in counters, telemetry, and headers always render in `IBM Plex Sans Arabic` with `font-variant-numeric: tabular-nums`.
- *(Note: Legacy files in `fonts/space-grotesk-latin-*.css` belong exclusively to `design-explorations/` reference prototypes and are excluded from production stylesheets.)*

## 4. Architectural Geometry, Hierarchy & Page Systems
- **Zero-Pill Sharp Geometry:** `2px` (`--radius-sm`) and `4px` (`--radius-md`) architectural corners (`0` pill `border-radius: 999px` anywhere in production CSS). Replaced thick `2px–4px` left accent bars and heavy drop shadows with clean `1px` hairlines (`--line`, `--line-strong`) and restrained surface stepping.
- **Single Focal Action Per Fold:** On the home deck (`index.html`), `#heroPrimaryCta` is the sole filled Optical Brass CTA above the fold; daily challenge reveal, continue-book links, and secondary actions use quiet ghost or link treatments.
- **Shell & Navigation (`shell.js`, `atelier.css`):** Grouped sidebar navigation (`الممارسة`, `الأدوات البحثية`, `الذاكرة والتقدّم`), consolidated top utility bar (`Ctrl+K` command palette, compact theme switcher, reading preferences modal), and `>= 44×44px` mobile utility touch targets.
- **Responsive Progressive Disclosures:**
  - `unit.html`: `<details id="unitToolsDisclosure">` stays expanded inline in a single slim strip on desktop (`>= 721px`) for frictionless access to font/bilingual/margin controls, and collapses cleanly into a compact disclosure toggle on narrow mobile viewports (`<= 720px`).
  - `library.html`: `<details id="libFiltersDisclosure">` stays expanded inline on desktop (`>= 768px`) and collapses on mobile (`<= 767px`) so book covers appear promptly above the fold.
- **Observatory, Glossary & Error Lab Hierarchy (`progress.html`, `glossary.html`, `notebook.html`):**
  - `progress.html` leads with KPI telemetry, workspace summary strip, 5-axis skill radar, acquisition breakdown, and 30-day activity strip before placing identity & preference configuration cleanly near backup controls.
  - `glossary.html` separates its `role="tablist"` mode switcher from external tool cross-links (`.tm-ext-links`), keeps `#termForm` compact and always accessible, and uses calm semantic-tinted mastery status buttons instead of glaring high-luminance patches.
  - `notebook.html` places destructive full-notebook reset (`#nbClear`) in a quiet bottom `.nb-danger-zone` strip separated from search/filter controls and enforces strict RTL inline-start progress bar direction.
- **Lab & Workbench (`lab.html`, `workbench.html`):** Compact hero bands, unified 1px hairline grids across all 10 interactive tools, sequential workbench tab numbering (`01–05`), and immediate visibility of comparative diff results (`#diffEngine`) above methodology guidance.

## 5. Motion & Accessibility
- Motion primitives in `js/motion/motion-core.js` operate cleanly over compositor-friendly properties (`opacity`, `transform`), settling within `140–220ms` and honoring `prefers-reduced-motion: reduce`, `[data-motion="reduced"]`, and `[data-motion="static"]`.
- Keyboard navigation includes `.skip-link`, ARIA `tablist` roving `tabindex` (`Home` / `End` / Arrow keys) on tabs and SVG skill-radar nodes, custom focus rings (`2px solid var(--accent)`), and full WCAG 2.2 AA verification across desktop and mobile viewports in Dark and Light themes.
