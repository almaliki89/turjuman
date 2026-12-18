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
- Install dependencies and the Playwright Chromium browser binary:

```bash
npm install
npm run test:setup
```

On minimal Linux environments without browser system libraries, install Chromium with OS dependencies:

```bash
npx playwright install --with-deps chromium
```

### Running Checks

- `npm run build` — Syntax validation (`node --check`) across all application scripts.
- `npm run lint` — Syntax validation across application scripts and test suites.
- `npm test` — Runs unit and DOM integration tests (`tests/turjuman.test.js`).
- `npm run test:browser` — Runs real Chromium tests (`tests/browser.test.js`), covering the 12 routes × 6 viewports matrix (72 checks), RTL/LTR directionality, responsive shell, keyboard focus visibility, and interactive workspace persistence. Automatically starts an ephemeral Express server on `127.0.0.1` if port `3000` is not running.
- `npm run test:visual` — Runs browser tests plus captures 47 Desktop (`1440x1000`) and Mobile (`390x844`, `360x800`) screenshots to `tests/artifacts/screenshots/` and validates dimensions, luminance variance, and layout stability against `tests/visual-baseline.json`.
- `npm run test:visual:baseline` — Captures fresh screenshots and intentionally regenerates `tests/visual-baseline.json` after approved UI changes.

### Windows (PowerShell)

```powershell
npm ci
npm run test:setup
npm run build
npm run lint
npm test
npm run test:browser
npm run test:visual
```

### Linux / macOS

```bash
npm ci
npm run test:setup
npm run build && npm run lint && npm test && npm run test:browser && npm run test:visual
```

### CI & Artifacts

GitHub Actions (`.github/workflows/ci.yml`) runs on `push` to `main`, `pull_request` targeting `main`, and `workflow_dispatch` on `ubuntu-latest` (Node.js 22). Each run uploads the `turjuman-qa-artifacts` bundle containing:

- `tests/artifacts/screenshots/*.png` (47 captured Desktop & Mobile QA views)
- `tests/artifacts/browser-report.json` (route/viewport matrix execution summary)
- `tests/artifacts/visual-report.json` (dimensions, variance, and visual diff metrics)


