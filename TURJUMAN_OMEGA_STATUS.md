# TURJUMAN — OMEGA EVOLUTION STATUS (`هندسة المعنى`)

آخر تحديث: 2026-12-25
النطاق المنفّذ حتى الآن: **Ω0 → Ω9 مكتملة ومتحقَّق منها بالكامل (مع R0/R1)**

## ملخص المراحل

| المرحلة | الحالة | الوصف |
|---|---|---|
| **Ω0 — Baseline & Safety Fixes** | `VERIFIED` | فحص البنية والاختبارات المرجعية، إصلاح نسخ/استعادة `mutarjim.progress.*`، مزامنة زر المظهر في `shell.js` مع `turjuman:prefs` و`turjuman:theme`، وتحديث شعار `assets/logo-mark.svg` إلى لوحة الزمرد الليلي V5. |
| **Ω1 — Motion & Experience Foundation** | `VERIFIED` | إنشاء `js/motion/motion-core.js` (`window.TURJUMAN_MOTION`) بدون تبعيات، مع دعم `data-motion="reduced|static"` و`prefers-reduced-motion` و`focus-mode` وتنظيف `pagehide`، وإضافة View Transitions تدريجية (`@view-transition`) وتحريكات دخول خفيفة (compositor-only) في `atelier.css`. |
| **Ω2 — Signature Immersive Dashboard** | `VERIFIED` | إنشاء `js/immersive/manuscript-adapter.js` (حزمة محدودة من ٣ صفحات مربوطة بالمنهج الحيّ وتحدّي اليوم وسجلّ المعرفة)، دعم التفاف النص الديناميكي في `book-textures.js`، إضافة `updateSpreads` وتنظيف خامات WebGL في `living-book.js` مع أسماء `nextSpread`/`resetView` وحدث `turjuman:book-spread`، قراءة دلالية وأفعال سياقية أسفل المخطوط، وصقل بطاقتي الاستئناف (`BOOK_METHODS.focus`) وتحدّي اليوم ومؤشر السلسلة الصفري (`—`). تم التحقق بصرياً (داكن/مفتوح/فاتح `1440×900` وهاتف `390×844`) دون أخطاء وحدة تحكم. |
| **Ω3 — Academic Library & Spatial Knowledge** | `VERIFIED` | ترقية صفحة المكتبة (`library.html`, `home.js`, `library.css`) إلى **«بوصلة المناهج وكوكبة المعنى»**: إضافة `js/spatial/astrolabe-math.js` (حسابات هندسية نقية ومقارنة الكتب)، ٣ عدسات مكانية (`كوكبة المفاهيم` مع إطار نحاسي بـ٣٦ شرطة قياس وعقرب خط الطول ووصلات جيوديسية منحنية، `ميدان المنهج` الثنائي الأبعاد مع مؤشّر معايرة ذهبي قابل للسحب والتحريك بلوحة المفاتيح يلتقط أقرب مرجع حيّاً، و`أثر المتعلّم` بأوزان الوحدات وأقواس التقدّم)، جسر مقارنة منهجية حيّ بين أي كتابين (`#bridgePeerSelect` أو `Shift+نقر` أو زر الخريطة) يعرض التقارب والمسافة ونقاط التلاقي وبطاقتي `BOOK_METHODS`، تحكّم مباشر بالكاميرا (سحب وتكبير ونقر مزدوج وأزرار `+`/`−`/`↺`)، تحريكات `flipLayout` و`.om-panel-enter` وتوجيه المجلدات المجاورة في الرف (`data-neighbor`)، وزر مسح التصفية `#libResetFilters` مع التزام تام بلوحة V5 Emerald Night و`letter-spacing: 0`. تم التحقق باختبارات `16/16 PASS` وفحص متصفح فعلي (سطح المكتب داكن/فاتح `1440×900` وهاتف `390×844` مع تمركز أفقي موثّق للبوصلة والميدان) دون أخطاء وحدة تحكم. |
| **R0 — Forensic Audit & Baseline** | `VERIFIED` | تقرير `TURJUMAN_R0_REPORT.md` بقياسات Chromium الحية (`1440`/`1920`/`390`)، وتأكيد إصلاح `mutarjim.progress.*`، والتحقق من `data/corpus-index.js` (٨٣٤ شاهداً عبر مفتاح `b`/`u`/`d`: ٢٣ كتاباً، ١٨٢ وحدة فريدة، ١٣ مجالاً). |
| **R1 — Widescreen Rhythm & Zero-Glyph Clarity** | `VERIFIED` | توسيع `--content-max` تدريجياً (`1460px` عند `1600px` و`1540px` عند `1840px`) وتقليص الفجوة مع القائمة الجانبية عند `1920px` من `208px` إلى `58px`، ترقية أعمدة `data-width` (`720/960/1180px`) ومواءمة عرض الشريط العلوي مع صفحات الدرس، إضافة `.wrap-wide` إلى `book.html` (تقليص الفجوة من `408px` إلى `58px` ومحاذاة الشريط العلوي تماماً)، واستبدال `٠` المنفرد في بطاقات الإحصاءات الفارغة (`dashboard.js`, `progress.js`) بـ `—` (`is-unmeasured`) لمنع التباسه بنقطة صغيرة. تم التحقق بـ `16/16 PASS` ولقطات متصفح `1920×1080` و`390×844` (صفر أخطاء). |
| **Ω4 — Translation Studio & Reading Experience** | `VERIFIED` | ربط `js/motion/motion-core.js` بصفحتَي `book.html` و`unit.html`، إزالة التباس الصفر العربي (`٠٪`/`٠`) في بطاقة الكتاب وملف البحث ومؤشر القراءة الابتدائي (`—` / `لم تُنهِ وحدة بعد` / `بداية الدرس` / `بانتظار الصياغة`)، إضافة مؤشرات إنجاز الفصول وتتبع التمرير في `#chapterNav`، تأخير احتساب التقدّم في `wireProgress()` حتى تفاعل القارئ مع الصفحة لمنع قفزة `١٣٪ مقروء` عند `scrollY=0` مع تمييز المراحل المُزارة (`.is-visited`) وتلميح `Alt+1–5`، إضافة تغذية راجعة لحفظ مسودات مرسم الترجمة (`flashStudioStatus`) وإصلاح تطابق جملة المقارنة الحرفية (`matchedCmp`) لمنع عرض جملة خاطئة مقابل مهمة التطبيق، مع التزام كامل بقواعد `reduced`/`static` وZero-Pill. تم التحقق باختبارات `17/17 PASS` وفحص متصفح فعلي (`1920×1080` و`1440×900` و`390×844` — صفر أخطاء وتحذيرات). |
| **Ω5 — Linguistic Lab & Workbench** | `VERIFIED` | ربط `js/motion/motion-core.js` بصفحتَي `lab.html` و`workbench.html` مع انتقال `.v4-stage-enter` عند تبديل الأدوات، توضيح الحالات الصفرية في الطيف والتلازمات والمدوّنة ومحرك الفروق ورادار الجودة والمحاكي ومكتب QA (`—` / `لا نتائج مطابقة` / `لا شواهد محفوظة بعد` / `ابدأ من البوابة الأولى`)، توحيد خطوة زر «عرض المزيد» في المدوّنة (`20`)، إضافة رسالة توجيه عند حفظ مقارنة فارغة، ترقية ألوان تصدير HTML لملف الأعمال إلى V5 Emerald Night (`#0B1210` / `#C9A462`)، وتحسين تباعد الشاشات العريضة (`>= 1600px`) وحلقات `focus-visible` مع تعطيل الحركة للوضعيْن `reduced`/`static`. تم التحقق بـ `18/18 PASS` وفحص متصفح فعلي (`1920×1080` و`1440×900` و`390×844` — ٨٣٤ شاهداً سليماً، صفر أخطاء وتحذيرات). |
| **Ω6 — Observatory & Analytics** | `VERIFIED` | ربط `js/motion/motion-core.js` بصفحة `progress.html`، إزالة التباس الصفر العربي (`٠`) في محاور الرادار وبطاقات مساحة العمل وسجل ٣٠ يوماً وميادين المعرفة وقائمة الكتب (`—` / `is-unmeasured` / `لم تبدأ` / `لا أيام نشطة مسجّلة بعد خلال الشهر الماضي`)، إضافة تبويبات تصفية الكتب `#bookProgFilter` (`الكل` / `قيد التقدّم` / `لم تبدأ`) مع حالة فراغ واضحة وتقسيم فاصل تحريري كامل العرض، إضافة ملخّص حيّ لمحتويات النسخة الاحتياطية `#backupSummary` وتنسيق حالات نجاح/خطأ الاستعادة (`setBackupMsg` / `.is-ok` / `.is-err`) وإتاحة لوحة المفاتيح لزر الاستعادة، وتفعيل حركة `.obs-axis-enter` عند تبديل محاور الرادار وحلقات `:focus-visible` مع تعطيل الحركة للوضعيْن `reduced`/`static`. تم التحقق بـ `19/19 PASS` ولقطات متصفح حية (`1920×1080` و`1440×900` و`390×844` — صفر أخطاء وتحذيرات وانعدام التمرير الأفقي). |
| **Ω7 — Living Glossary & Error Lab** | `VERIFIED` | ربط `js/motion/motion-core.js` بصفحتَي `glossary.html` و`notebook.html` مع انتقالات `.tm-pane-enter` عند تبديل التبويبات وتصفية الأخطاء، إزالة التباس الصفر العربي (`٠`) في القاموس وشريط الإتقان وخريطة الحقول الدلالية وتبويب ذاكرة الترجمة وشرائح تصنيف الأخطاء ومقدّمة الدفتر (`—` / `is-unmeasured` / عبارات عربية واضحة)، إضافة حراس التصدير الفارغ والتمرين الفارغ والمسح الفارغ برسائل دلالية (`.is-ok`/`.is-err`)، دعم إغلاق بطاقة الاستدعاء النشط بمفتاح `Escape` مع إعادة التركيز وإظهار تلميح لوحة المفاتيح (`Space`/`Esc`) أسفل الزر، إخفاء `.term-mastery-strip[hidden]` الفارغ، ومحاذاة معايير التصنيف السبعة في صف واحد متوازن على سطح المكتب (`>= 1120px`) مع حلقات `:focus-visible` وتعطيل الحركة للوضعيْن `reduced`/`static`. تم التحقق بـ `20/20 PASS` ولقطات متصفح حية (`1920×1080` و`1440×900` و`390×844` — صفر أخطاء وتحذيرات وانعدام التمرير الأفقي). |
| **Ω8 — Mobile Perfection & Accessibility** | `VERIFIED` | تدقيق آلي شامل في Chromium عبر ٩ مسارات × عرضَين (`390×844` و`768×1024` = ١٨ فحصاً)، حقن رابط تخطّي المحتوى `.skip-link` في `shell.js` لجميع الصفحات مع ضمان تركيز `<main tabindex="-1">`، إضافة تسميات `aria-label` لحقول النص غير الموسومة (`#dailyDraft` في `dashboard.js` و`#dmUserNote`/`#studioEditorTa` في `render-unit.js`)، إضافة حلقات `:focus-visible` لعناصر هيكل التنقل في `atelier.css`، وضبط الحد الأدنى لأهداف اللمس (`min-height: 36px` للروابط الثانوية و`48px` للتنقل السفلي عند `<= 980px`). تم التحقق بـ `21/21 PASS` وفحص متصفح فعلي (`18/18` ناجح، صفر أخطاء، صفر تمرير أفقي، وتفعيل `.skip-link` عند أول ضغطة `Tab`). |
| **Ω9 — Final Verification & Handoff** | `VERIFIED` | تحقّق ختامي شامل من عقد الحفظ: **٢٣** كتاباً، **١٣** مجالاً، **٥٨١** فصلاً، **٦٧٢** ملف وحدة، **٨٣٤** شاهداً لغوياً، وبقاء `design-explorations/` و`tests/visual-baseline.json` دون مساس. فحص ملفات CSS الخمسة (`0` قيم `999px`، `0` ألوان دافئة قديمة، وأقواس متوازنة ١٠٠٪)، التحقق الحيّ من المسارات التسعة عند `1920×1080` (`overflow: 0`, `.skip-link`، صفر أخطاء وحدة تحكم)، دورة النسخ الاحتياطي والاستعادة الكاملة (بما في ذلك `mutarjim.progress.*`)، الثيمات الثلاثة (`dark`/`light`/`reading`) بالمعاينة البصرية، ووضع الحركة الثابتة (`data-motion="static"`، `canAnimate: false`)، مع اجتياز `npm run build` و`npm run lint` و`21/21` اختباراً. |

## الملفات الجديدة
- `js/motion/motion-core.js`
- `js/spatial/astrolabe-math.js`
- `js/immersive/manuscript-adapter.js`
- `TURJUMAN_OMEGA_STATUS.md`
- `TURJUMAN_R0_REPORT.md`

## الملفات المعدّلة
- `platform.js` (`mutarjim.progress.*` في التصدير والاستيراد)
- `shell.js` (`syncThemeBtn` ومزامنة `turjuman:prefs`/`turjuman:theme`، Ω8: حقن `.skip-link` وتعيين `#mainContent` و`tabindex="-1"` للمحتوى الرئيسي)
- `assets/logo-mark.svg` (ألوان V5 Emerald Night)
- `atelier.css` (`@view-transition`, `.om-reveal-pending`/`.om-revealed`, reduced/static overrides, R1: توسيع `--content-max` للشاشات العريضة وترقية `--reading-max` ومواءمة `.at-topbar-inner` لصفحة الدرس، Ω8: أنماط `.skip-link`، حلقات `:focus-visible` للتنقل، وحد أدنى مريح لأهداف اللمس على الهاتف والجهاز اللوحي)
- `book.html` (R1: `wrap-wide`، Ω4: تحميل `js/motion/motion-core.js` قبل `book.js`)
- `book.js` (Ω4: وضوح الحالة الصفرية `—`/`لم تُنهِ وحدة بعد`، شارات تقدّم الفصول وتتبع التمرير في `#chapterNav`، وتفعيل `TURJUMAN_MOTION.revealElements`)
- `unit.html` (Ω4: تحميل `js/motion/motion-core.js` قبل `render-unit.js` وتحديث `#studioPctRead` الابتدائي إلى `بداية الدرس`)
- `render-unit.js` (Ω4: `planHtml` مع `Alt+1–5`، تأخير احتساب القراءة حتى تفاعل المستخدم، تمييز `.is-visited`، `countStats` نظيف، `flashStudioStatus`، توجيه الحفظ عند فراغ المحرر، تحريك `.om-insight-enter`/`.om-panel-enter`، وإصلاح `matchedCmp` في مقارنة مرسم الترجمة، Ω8: `aria-label` لـ `#dmUserNote` و`#studioEditorTa`)
- `styles.css` (Ω4: أنماط `.plan-title`/`.plan-kbd`، `.lesson-plan li a.is-visited`، `.studio-pct-read.is-start/.is-complete`، `.draft-status.is-saved`، `.om-insight-enter` مع تعطيل الحركة للوضعيْن `reduced`/`static`)
- `lab.html` (Ω5: تحميل `js/motion/motion-core.js` قبل `lab.js`)
- `lab.js` (Ω5: وضوح الحالات الصفرية، توحيد زيادة `corLimit += 20`، وانتقال `.v4-stage-enter` عند تبديل الأدوات)
- `workbench.html` (Ω5: تحميل `js/motion/motion-core.js` قبل `workbench.js`)
- `workbench.js` (Ω5: وضوح الحالات الصفرية `is-unmeasured`/`ابدأ من البوابة الأولى`، ترقية تصدير HTML إلى لوحة V5 Emerald Night، توجيه حفظ المقارنة الفارغة، وانتقال `.v4-stage-enter`)
- `lab-workbench.css` (Ω5: تباعد الشاشات العريضة `>=1600px`، `.is-unmeasured`، حلقات `:focus-visible`، انتقال `.v4-stage-enter` مع تعطيل الحركة للوضعيْن `reduced`/`static`)
- `js/immersive/book-textures.js` (`wrapTextLines`, `fitSingleLine`, `customSpread`)
- `js/immersive/living-book.js` (`updateSpreads`, disposal safe, `turjuman:book-spread`, `nextSpread`/`resetView`, `contentMode`/`activeSpreadTitle`)
- `js/immersive/book-loader.js` (ربط `manuscript-adapter.js` وأحداث `turjuman:daily-loaded` / `turjuman:daily-revealed`)
- `index.html` (`#lbSpreadMeta`, `#lbContextActions`, تحميل `motion-core.js`)
- `dashboard.js` (أحداث تحدي اليوم، مزامنة القراءة الدلالية والأفعال السياقية، الكشف التدريجي للأقسام السفلية، `#heroPrimaryCta`، R1: استخدام `—` بدل `٠` في الإحصاءات الصفرية، Ω8: `aria-label` لـ `#dailyDraft`)
- `progress.html` (Ω6: تحميل `js/motion/motion-core.js` قبل `progress.js`، إضافة `#bookProgFilter` و`#backupSummary`، وتفعيل `tabindex="0"` لزر الاستعادة)
- `progress.js` (R1 + Ω6: وضوح الحالات الصفرية `—`/`is-unmeasured`/`لم تبدأ` في الإحصاءات وبطاقات مساحة العمل والرادار وسجل ٣٠ يوماً والميادين والكتب، تبويبات تصفية الكتب `bookProgMode`، ملخّص النسخة الاحتياطية الحيّ، `setBackupMsg`، انتقال `.obs-axis-enter`، وتفعيل `TURJUMAN_MOTION.revealElements`)
- `glossary.html` (Ω7: تحميل `js/motion/motion-core.js` قبل `glossary.js`)
- `glossary.js` (Ω7: `setGlossaryMsg`، `animatePaneEnter`، وضوح الحالات الصفرية في المقدّمة وشريط الإتقان والحقول الدلالية وذاكرة الترجمة، حراس بدء التمرين والتصدير الفارغين، إغلاق بطاقة الاستدعاء بـ `Escape` مع إعادة التركيز، تلميح `Space`/`Esc` أسفل الزر، وتفعيل `TURJUMAN_MOTION.revealElements`)
- `notebook.html` (Ω7: تحميل `js/motion/motion-core.js` قبل `notebook.js`)
- `notebook.js` (Ω7: `setNbMsg`، `animateNbList`، وضوح الحالات الصفرية في المقدّمة والشرائح وملخّص الأخطاء، رسائل فراغ سياقية، حراس التصدير والمسح الفارغين، وتفعيل `TURJUMAN_MOTION.revealElements`)
- `platform.css` (صقل `.hero-streak`, `.continue-card`, `.daily-card`, `.lb-spread-meta`, `.lb-context-actions`, التوافق المحمول، Ω6، وΩ7: `.term-mastery-strip[hidden]`, `.cl-metrics b.is-unmeasured`/`.obs-acq-legend strong.is-unmeasured`, `.recall-kbd-hint`, صفوف `.nb-tax-guide-grid` السبعة على سطح المكتب، حلقات `:focus-visible`، وحركة `.tm-pane-enter` مع تعطيل الحركة للوضعيْن `reduced`/`static`)
- `package.json` (فحص نحو `motion-core.js` و`js/spatial/astrolabe-math.js` و`js/immersive/*.js`)
- `tests/turjuman.test.js` (اختبارات Ω0–Ω8 — `21/21 PASS`)
- `library.html` (`#libResetFilters`، تحميل `js/motion/motion-core.js` و`js/spatial/astrolabe-math.js` قبل `home.js`)
- `home.js` (`flipLayout`، `drawSvgPath`، `resetAllFilters`، `formatLibStatLine`، أزرار رف المجلدات `#shelfPrevBtn`/`#shelfNextBtn` ومغناطيسية الجوار `data-neighbor`، بوصلة المناهج بالعدسات الثلاث، مؤشّر المعايرة السحبي، جسر المقارنة المنهجية، كاميرا السحب والتكبير، وتمركز `.const-canvas-scroll` بـ`dir="ltr"`)
- `library.css` (صف واحد لشرائح الميادين الـ١٤ عند `1440px`، رموز V5 Emerald Night، أنماط بوصلة المناهج والميدان الثنائي الأبعاد وجسر المقارنة والعدسات وشريط الكاميرا، إمالة الجوار في الرف، `.om-panel-enter` و`.om-node-glide` مع تعطيل الحركة للوضعيْن reduced/static، Ω4: أنماط `.is-unmeasured` وتقدّم الفصول و`focus-visible`)

## القيود المحفوظة
- بقاء البنية Vanilla JS MPA + IIFE + Express دون إطارات عمل أو Bundler أو CDN أو AI.
- سلامة ٢٣ كتاباً، ١٣ مجالاً، ٥٨١ فصلاً، ٦٧٢ ملف وحدة، ٨٣٤ مدخلاً لغوياً، وجميع مفاتيح `mutarjim.*`.
- بقاء `design-explorations/` و`tests/visual-baseline.json` دون تعديل.
- صفر `999px`، صفر `backdrop-filter` فوق WebGL، و`letter-spacing: 0` للعربية.

## حالة التسليم النهائية
**اكتملت خارطة طريق OMEGA (Ω0–Ω9) بالكامل.** التطبيق يعمل مستقراً دون تبعيات إضافية أو أخطاء بناء أو اختبار، مع حفظ جميع البيانات التعليمية ووظائف V3/V4/V5 وتجربة المخطوط الحيّ Three.js وبوصلة المناهج والثيمات الثلاثة والتوافق الكامل مع الهاتف وإمكانية الوصول.
