# تُرْجُمان — The Translator's Atelier

من اللفظ إلى المعنى.  
تطبيق ويب تعليمي وتدريبي للترجمة وتطوير الحكم اللغوي والقرار الترجمي.

## التجارب والمساحات الرئيسية (V3)

1. **لوحة المُترجم (`index.html`)**: نظرة عامة على التقدم، مسار الاستئناف السريع، ومؤشرات الأداء الشخصية.
2. **المكتبة الأكاديمية وكوكبة المعرفة (`library.html`)**: عرض الشبكة أو الفهرس للكتب والوحدات، إضافة إلى كوكبة المعرفة التفاعلية (`?view=constellation`) التي تربط المفاهيم المنهجية بالكتب والدروس والمصطلحات المحفوظة بناءً على البيانات الفعلية للمنهج.
3. **مكتب المصادر والمرجع (`book.html`)**: بطاقات ببليوغرافية أرشيفية لكل كتاب، ربط بالمفاهيم المنهجية، مصادر ذات صلة، وملف إنجاز المتعلم الخاص بالكتاب.
4. **غرفة قراءة المخطوط واستوديو الترجمة (`unit.html`)**:
   - **غرفة القراءة**: نسبة التقدم القرائي، الإشارات المرجعية للأقسام، تظليل النصوص المختارة مع هوامش وتعليقات شخصية، ودرج الهوامش.
   - **تطور الترجمة الزمني**: حفظ مسودات متتابعة في الاستوديو مع سبب المراجعة وخيارات المصطلحات وعرض الفروق الكلمية (`LCS`) بين النسخ مع تمييز واضح بأن مسودات المتعلم ليست ترجمات مرجعية معتمدة.
5. **المرصد اللغوي (`progress.html`)**: مخطط راداري خماسي المحاور للمهارات المقاسة مقابل غير المقاسة، تفصيل اكتساب المصطلحات، وتصنيف الأخطاء السباعي، ونبض القراءة والمراجعة.
6. **القاموس وذاكرة الترجمة (`glossary.html`)**: القاموس الشخصي وتبويب ذاكرة الترجمة وتطور المحاولات (`?tab=memory`) لمقارنة القرارات والمسودات السابقة مع محاولات جديدة مباشرة.
7. **مختبر التيبوغرافيا العربية**: معاينة حية للخطوط ثنائية اللغة (`IBM Plex Sans Arabic`, `Source Serif 4`, `IBM Plex Mono`)، تباعد الأسطر، صيغة الأرقام (`٠١٢` / `012`)، وتخطيط الأمثلة (`مكدس` / `متوازي`).

## المختبر اللغوي ومحترف المترجم (V4)

1. **المختبر اللغوي التفاعلي (`lab.html`, `lab.js`, `data/linguistic-lab.js`, `data/corpus-index.js`)**:
   - **تشريح الجملة (`?tool=anatomy`)**: تحليل الفاعل والفعل والمفعول والزمن والبنية والأدوار الدلالية وبؤرة المعلومة وتبديل الترتيب مع أثره الترجمي.
   - **طيف المعنى (`?tool=spectrum`)**: تغيّر دلالة الكلمة بحسب المجال والسياق والسجل والتلازمات ومصائد الحرفية.
   - **مرسم الأسلوب (`?tool=register`)**: مقارنة ٦ مستويات لغوية (رسمي، غير رسمي، أكاديمي، أدبي، مهني، صحفي) وتدريب إعادة الصياغة.
   - **مستكشف التلازمات (`?tool=collocations`)**: بحث واستكشاف ومقارنة وحفظ التلازمات اللفظية ومصائد الترجمة الحرفية.
   - **المدوّنة المتوازية (`?tool=corpus`)**: بحث سياقي (KWIC) في **٨٣٤ شاهداً ثنائي اللغة** مستخرجاً من وحدات المنهج الـ ١٨٢ بمصادرها الكاملة مع مقارنة القاموس الشخصي.
2. **محترف المترجم وضبط الجودة (`workbench.html`, `workbench.js`)**:
   - **محرك الفروق الدلالية (`?tool=diff`)**: إبراز الإضافة والحذف والتعديل والتحوّلات البنيوية (المجهول، النفي، الإلزام، الأرقام) مع فصل واضح بين الاختلاف الأسلوبي والخطأ الدلالي المحقّق.
   - **رادار جودة الترجمة (`?tool=radar`)**: مخطط سداسي الأبعاد مبني على سلم التقييم المعياري الموثّق من المتعلم فقط دون أرقام مختلقة.
   - **محاكي مواقف المترجم (`?tool=simulator`)**: سيناريوهات قرار متفرعة من ٥ مراحل مع الصياغة النهائية والترقية إلى ملف الأعمال.
   - **ملف أعمال المترجم (`?tool=portfolio`)**: توثيق دراسات الحالة مع تطور المسودات وتصدير HTML وMarkdown وJSON.
   - **مكتب ضمان الجودة (`?tool=qa`)**: فحص آلي حتمي (الأرقام، الترقيم، الأقواس، التنسيق، القاموس) مع قائمة تدقيق من ١٢ بنداً في ٦ فئات.

## مفاتيح التخزين المحلي (`localStorage`)

تُحفظ بيانات المتعلم محلياً في المتصفح (بما في ذلك النسخ الاحتياطي والاستعادة)، وتشمل مفاتيح V3 وV4:
- `mutarjim.bookmarks.v3`: الإشارات المرجعية لأقسام الوحدات.
- `mutarjim.annotations.v3`: التظليلات والهوامش الشخصية المرتبطة بالنصوص المحددة.
- `mutarjim.studioRevisions.v3`: سجل مسودات الترجمة وتعليل المراجعات في الاستوديو.
- `mutarjim.collocations.v4`: التلازمات اللفظية المحفوظة.
- `mutarjim.corpusSaved.v4`: شواهد المدوّنة المتوازية المحفوظة.
- `mutarjim.scenarios.v4`: نتائج وتفاصيل محاكاة مواقف المترجم.
- `mutarjim.portfolio.v4`: دراسات حالة ملف أعمال المترجم.
- `mutarjim.qa.v4`: حالات قائمة تدقيق ضمان الجودة.
- `mutarjim.rubrics.v4`: التقييمات المعيارية السداسية لرادار الجودة.

## التشغيل والتحقق

```bash
npm start     # تشغيل الخادم على المنفذ 3000
npm run build # فحص صيغة ملفات JavaScript
npm run lint  # فحص سلامة ملفات JavaScript والاختبارات
```

## Testing & Quality Assurance

### Initial Setup

- **Requirement**: Node.js `>= 20.0.0` (verified on Node.js `22.x`).
- Install locked dependencies (`package-lock.json`) and Playwright Chromium:

```bash
npm ci
npm run test:setup
```

On minimal Linux environments without browser system libraries, install Chromium together with OS libraries:

```bash
npx playwright install --with-deps chromium
```

### Running Checks

- `npm run build` — Syntax validation (`node --check`) across all application scripts.
- `npm run lint` — Syntax validation across application scripts, test suites, and QA helpers.
- `npm test` — Runs unit and DOM integration tests (`tests/turjuman.test.js`), including isolated test-server 404 checks and visual-QA sensitivity checks.
- `npm run test:browser` — Launches an isolated ephemeral Express server on `127.0.0.1` (random free port, never reusing port `3000` automatically, returning real HTTP `404` for unknown routes) and runs real Chromium tests across the 12 routes × 6 viewports matrix (72 checks), route identity & query-mode verification, keyboard focus visibility, and localStorage persistence.
- `npm run test:visual` — Runs browser tests plus captures 47 Desktop (`1440x1000`) and Mobile (`390x844`, `360x800`) screenshots and validates PNG structure + multi-scale (`16×16`, `8×8`, `4×4`) and region-aware visual signatures against the canonical Linux baseline (`tests/visual-baseline.json`).
- `npm run test:visual:capture` — Cross-platform screenshot capture (used on Windows CI): launches native Chromium, captures all 47 expected screenshots, enforces PNG integrity, exact dimensions, and non-blank luminance variance, and records `tests/artifacts/visual-capture-report.json` without comparing pixels against the Linux baseline.
- `npm run test:visual:baseline` — Captures fresh Linux Chromium screenshots and intentionally regenerates `tests/visual-baseline.json` for review after approved visual changes. Never run automatically in CI.

### Why Visual Baselines Are Platform-Aware

The canonical `tests/visual-baseline.json` is captured on Linux Chromium. Native Windows Chromium uses DirectWrite font rasterization, subpixel anti-aliasing, and OS fallback fonts that legitimately differ from Linux FreeType rendering. Comparing Windows pixels directly against a Linux baseline would create false positives. The current GitHub Actions workflow defines a Windows-only job and runs `npm run test:visual:capture` (native Chromium execution + structural PNG validation); `npm run test:visual` remains available for local Linux/macOS verification against the Linux baseline. No Ubuntu CI job is currently configured.

### Windows (PowerShell)

```powershell
npm ci
npm run test:setup
npm run build
npm run lint
npm test
npm run test:browser
npm run test:visual:capture
```

### Linux / macOS

```bash
npm ci
npm run test:setup
npm run build && npm run lint && npm test && npm run test:browser && npm run test:visual
```

### Explicit External Server (`TURJUMAN_URL`)

By default, `test:browser` and `test:visual*` start an isolated ephemeral server. To verify an already running Turjuman server explicitly, supply `TURJUMAN_URL` (the harness validates reachability and Turjuman page identity and fails loudly without falling back if unreachable or unrelated):

```bash
TURJUMAN_URL=http://127.0.0.1:3000 npm run test:browser
```

```powershell
$env:TURJUMAN_URL="http://127.0.0.1:3000"; npm run test:browser; Remove-Item Env:TURJUMAN_URL
```

### CI & Artifacts

GitHub Actions (`.github/workflows/ci.yml`) currently runs one native Windows job on `push` to `main`, `pull_request` targeting `main`, and `workflow_dispatch` (Node.js `22`):

- **`windows` (`windows-latest`)** — Runs `npm ci`, installs Playwright Chromium, then executes `build`, `lint`, unit/integration tests, browser tests, the V3 end-to-end journey suite, V4 core-experience verification, semantic capture, structural visual capture, and the matched V3.2/V4 Book and Reading Studio screenshot comparison. It uploads **`turjuman-qa-artifacts-windows`**.

There is currently no Ubuntu job in the workflow. Linux/macOS checks remain available locally using the commands above. The Windows artifact preserves screenshots, browser and visual reports, journey diagnostics, V4 matched-comparison captures, and other files under `tests/artifacts/`.


