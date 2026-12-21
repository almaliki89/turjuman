# TURJUMAN — OMEGA EVOLUTION STATUS (`هندسة المعنى`)

آخر تحديث: 2026-12-20
النطاق المنفّذ حتى الآن: **Ω0 (الفحص والتثبيت) + Ω1 (أساس الحركة والتجربة) + Ω2 (لوحة القيادة والمخطوط الحيّ) + Ω3 (المكتبة الأكاديمية والمعرفة المكانية)**

## ملخص المراحل

| المرحلة | الحالة | الوصف |
|---|---|---|
| **Ω0 — Baseline & Safety Fixes** | `VERIFIED` | فحص البنية والاختبارات المرجعية، إصلاح نسخ/استعادة `mutarjim.progress.*`، مزامنة زر المظهر في `shell.js` مع `turjuman:prefs` و`turjuman:theme`، وتحديث شعار `assets/logo-mark.svg` إلى لوحة الزمرد الليلي V5. |
| **Ω1 — Motion & Experience Foundation** | `VERIFIED` | إنشاء `js/motion/motion-core.js` (`window.TURJUMAN_MOTION`) بدون تبعيات، مع دعم `data-motion="reduced|static"` و`prefers-reduced-motion` و`focus-mode` وتنظيف `pagehide`، وإضافة View Transitions تدريجية (`@view-transition`) وتحريكات دخول خفيفة (compositor-only) في `atelier.css`. |
| **Ω2 — Signature Immersive Dashboard** | `VERIFIED` | إنشاء `js/immersive/manuscript-adapter.js` (حزمة محدودة من ٣ صفحات مربوطة بالمنهج الحيّ وتحدّي اليوم وسجلّ المعرفة)، دعم التفاف النص الديناميكي في `book-textures.js`، إضافة `updateSpreads` وتنظيف خامات WebGL في `living-book.js` مع أسماء `nextSpread`/`resetView` وحدث `turjuman:book-spread`، قراءة دلالية وأفعال سياقية أسفل المخطوط، وصقل بطاقتي الاستئناف (`BOOK_METHODS.focus`) وتحدّي اليوم ومؤشر السلسلة الصفري (`—`). تم التحقق بصرياً (داكن/مفتوح/فاتح `1440×900` وهاتف `390×844`) دون أخطاء وحدة تحكم. |
| **Ω3 — Academic Library & Spatial Knowledge** | `VERIFIED` | ترقية صفحة المكتبة (`library.html`, `home.js`, `library.css`) إلى **«بوصلة المناهج وكوكبة المعنى»**: إضافة `js/spatial/astrolabe-math.js` (حسابات هندسية نقية ومقارنة الكتب)، ٣ عدسات مكانية (`كوكبة المفاهيم` مع إطار نحاسي بـ٣٦ شرطة قياس وعقرب خط الطول ووصلات جيوديسية منحنية، `ميدان المنهج` الثنائي الأبعاد مع مؤشّر معايرة ذهبي قابل للسحب والتحريك بلوحة المفاتيح يلتقط أقرب مرجع حيّاً، و`أثر المتعلّم` بأوزان الوحدات وأقواس التقدّم)، جسر مقارنة منهجية حيّ بين أي كتابين (`#bridgePeerSelect` أو `Shift+نقر` أو زر الخريطة) يعرض التقارب والمسافة ونقاط التلاقي وبطاقتي `BOOK_METHODS`، تحكّم مباشر بالكاميرا (سحب وتكبير ونقر مزدوج وأزرار `+`/`−`/`↺`)، تحريكات `flipLayout` و`.om-panel-enter` وتوجيه المجلدات المجاورة في الرف (`data-neighbor`)، وزر مسح التصفية `#libResetFilters` مع التزام تام بلوحة V5 Emerald Night و`letter-spacing: 0`. تم التحقق باختبارات `16/16 PASS` وفحص متصفح فعلي (سطح المكتب داكن/فاتح `1440×900` وهاتف `390×844` مع تمركز أفقي موثّق للبوصلة والميدان) دون أخطاء وحدة تحكم. |
| **Ω4 — Translation Studio & Reading Experience** | `PENDING` | المرحلة التالية. |
| **Ω5 — Linguistic Lab & Workbench** | `PENDING` | لم تُبدأ. |
| **Ω6 — Observatory & Analytics** | `PENDING` | لم تُبدأ. |
| **Ω7 — Living Glossary & Error Lab** | `PENDING` | لم تُبدأ. |
| **Ω8 — Mobile Perfection & Accessibility** | `PENDING` | لم تُبدأ (تم التحقق الأساسي للهاتف `390×844` في Ω2 وΩ3). |
| **Ω9 — Final Verification & Handoff** | `PENDING` | لم تُبدأ. |

## الملفات الجديدة
- `js/motion/motion-core.js`
- `js/spatial/astrolabe-math.js`
- `js/immersive/manuscript-adapter.js`
- `TURJUMAN_OMEGA_STATUS.md`

## الملفات المعدّلة
- `platform.js` (`mutarjim.progress.*` في التصدير والاستيراد)
- `shell.js` (`syncThemeBtn` ومزامنة `turjuman:prefs`/`turjuman:theme`)
- `assets/logo-mark.svg` (ألوان V5 Emerald Night)
- `atelier.css` (`@view-transition`, `.om-reveal-pending`/`.om-revealed`, reduced/static overrides)
- `js/immersive/book-textures.js` (`wrapTextLines`, `fitSingleLine`, `customSpread`)
- `js/immersive/living-book.js` (`updateSpreads`, disposal safe, `turjuman:book-spread`, `nextSpread`/`resetView`, `contentMode`/`activeSpreadTitle`)
- `js/immersive/book-loader.js` (ربط `manuscript-adapter.js` وأحداث `turjuman:daily-loaded` / `turjuman:daily-revealed`)
- `index.html` (`#lbSpreadMeta`, `#lbContextActions`, تحميل `motion-core.js`)
- `dashboard.js` (أحداث تحدي اليوم، مزامنة القراءة الدلالية والأفعال السياقية، الكشف التدريجي للأقسام السفلية، ووسم انتقال `#heroPrimaryCta`)
- `platform.css` (صقل `.hero-streak`, `.continue-card`, `.daily-card`, `.lb-spread-meta`, `.lb-context-actions`, والتوافق المحمول)
- `package.json` (فحص نحو `motion-core.js` و`js/spatial/astrolabe-math.js` و`js/immersive/*.js`)
- `tests/turjuman.test.js` (اختبارات Ω0 وΩ1 وΩ2 وΩ3+ — `16/16 PASS`)
- `library.html` (`#libResetFilters`، تحميل `js/motion/motion-core.js` و`js/spatial/astrolabe-math.js` قبل `home.js`)
- `home.js` (`flipLayout`، `drawSvgPath`، `resetAllFilters`، `formatLibStatLine`، أزرار رف المجلدات `#shelfPrevBtn`/`#shelfNextBtn` ومغناطيسية الجوار `data-neighbor`، بوصلة المناهج بالعدسات الثلاث، مؤشّر المعايرة السحبي، جسر المقارنة المنهجية، كاميرا السحب والتكبير، وتمركز `.const-canvas-scroll` بـ`dir="ltr"`)
- `library.css` (صف واحد لشرائح الميادين الـ١٤ عند `1440px`، رموز V5 Emerald Night، أنماط بوصلة المناهج والميدان الثنائي الأبعاد وجسر المقارنة والعدسات وشريط الكاميرا، إمالة الجوار في الرف، `.om-panel-enter` و`.om-node-glide` مع تعطيل الحركة للوضعيْن reduced/static، وأنماط التصفية ورف المجلدات)

## القيود المحفوظة
- بقاء البنية Vanilla JS MPA + IIFE + Express دون إطارات عمل أو Bundler أو CDN أو AI.
- سلامة ٢٣ كتاباً، ١٣ مجالاً، ٥٨١ فصلاً، ٦٧٢ ملف وحدة، ٨٣٤ مدخلاً لغوياً، وجميع مفاتيح `mutarjim.*`.
- بقاء `design-explorations/` و`tests/visual-baseline.json` دون تعديل.
- صفر `999px`، صفر `backdrop-filter` فوق WebGL، و`letter-spacing: 0` للعربية.

## المرحلة التالية المقترحة
**Ω4 — Translation Studio & Reading Experience** (`book.html`, `book.js`, `unit.html`, `render-unit.js`): صقل تجربة القراءة وبطاقات الفصول والانتقال السياقي بين المرجع والوحدة ومساحة الترجمة دون المساس بـ ٦٧٢ وحدة تعليمية أو ١٩ محركاً تعليمياً.
