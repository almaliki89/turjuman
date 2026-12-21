# 01. النظرة العامة والجرد الهندسي الكامل — تُرْجُمان (`Turjuman V5`)

> **تصنيف الوثيقة:** توثيق تحليلي هندسي مبني على الفحص المباشر للملفات والتنفيذ الحي في المتصفح (Zero-Mutation Audit).  
> **مسار المشروع المفحوص:** `/app/applet`

---

## القسم 01 — هوية المشروع وموضعه الفعلي (`Project Identity`)

| السمة | القيمة الموثّقة فعلياً في الكود | الحالة |
|---|---|---|
| الاسم العربي الرسمي | **تُرْجُمان — المخطوط الحيّ** (وفي المسار الفرعي لصفحة البداية: `مرصد المعنى`) | `Implemented` & `Verified` |
| الاسم الإنجليزي | **The Translator's Atelier** (وفي شعار `assets/logo-lockup.svg` الموروث من المرحلة السادسة: `Observatory of Meaning`) | `Implemented` & `Verified` |
| الشعار اللفظي (`Motto`) | **«من اللفظ إلى المعنى.»** — مع الحكمة الجانبية: **«المعنى لا يُنقل، بل يُكتشف.»** | `Implemented` & `Verified` |
| الإصدار الحالي الفعلي | **V5 — المخطوط الحيّ (`The Living Manuscript`)** مع إرث V2 / V3 / V4 / Phase VI.1–VI.2 مدمجاً بالكامل داخل نفس الكود | `Implemented` & `Verified` |
| نوع المنصة | تطبيق ويب تعليمي تفاعلي متعدد الصفحات (`Multi-Page Static-Shell Web App`) يعمل محلياً عبر `Express` بدون قاعدة بيانات، بدون مصادقة مستخدمين، وبدون أي استدعاء لنماذج ذكاء اصطناعي (`Zero AI/LLM Calls`) | `Implemented` & `Verified` |
| لغة الواجهة والاتجاه | واجهة عربية أساسية (`lang="ar" dir="rtl"`) مع دعم أصيل للنصوص الإنجليزية اللاتينية المعزولة (`dir="ltr"`, `.en-text`) | `Implemented` & `Verified` |
| الحزمة البرمجية | `package.json`: `"name": "turjuman"`, `"version": "1.0.0"`, التبعية الإنتاجية الوحيدة `"express": "^5.2.1"`, وتبعيات التطوير `playwright` و`axe-core` و`pngjs` | `Implemented` & `Verified` |

### تباينات التوثيق القديم مقارنةً بالواقع الفعلي (`Stale Docs Check`)
1. **`README.md`:** ما يزال يذكر أن المنصة تحتوي على **182 وحدة جاهزة + 148 وحدة مخططة (الإجمالي 330)**، بينما الفحص البرمجي الفعلي لملفات `data/manifest.js` و`data/units/*.js` يُثبت وجود **672 وحدة جاهزة بنسبة 100%** موزعة على **581 فصلاً في 23 مرجعاً** (0 وحدات مخططة غير مكتوبة).
2. **`DESIGN.md`:** يوثّق لغة التصميم **المرحلة السادسة (`Scholarly Observatory`)** بلوحة `#0B0E11` (Obsidian Slate) و`#D4A853` (Optical Brass)، بينما طبّق الإصدار **V5 (`atelier.css`)** لوحة **الليل الزمردي (`#0B1411` + `#D1AE70` + `#8FC5A5`)** مع مظهر نهاري عاجي (`#F7F5EF` + `#103E34`) ومظهر قراءة ورقي (`#F3EEE2`).
3. **`TURJUMAN_V5_STATUS.md`:** يوثّق انتقال الواجهة إلى V5 وإضافة تجربة المخطوط ثلاثي الأبعاد (`js/immersive/*.js`) مع التنبيه بأن `tests/visual-baseline.json` ما يزال مرجعاً قديماً للمرحلة السادسة (`Phase VI.2`) ولم يُعاد توليده لـ V5، وبأن `tests/browser.test.js` يبحث في `index.html` عن العنوان القديم `'مرصد المعنى'` (الذي ما زال موجوداً في `<title>` لـ `index.html` بصيغة `تُرْجُمان — المخطوط الحيّ | مرصد المعنى`).

---

## القسم 02 — الجرد الهيكلي الكامل للمشروع (`Complete Project Inventory`)

> **ملاحظة:** لا يوجد مجلد `.git` داخل مساحة العمل `/app/applet` عند الفحص (`git status` يعيد `fatal: not a git repository`).

### 1. ملخص المجلدات وحجم الملفات
| المجلد / المسار | عدد الملفات | الحجم بالبايت | عدد الأسطر | الدور الوظيفي الفعلي |
|---|---:|---:|---:|---|
| الجذر `/` | 35 ملفاً | 757,011 B | 21,761 L | صفحات HTML الـ 10، سكربتات المنصة والصفحات (`*.js`)، أنماط CSS الـ 5، الخادم `server.js`، ملفات التوثيق والإعدادات |
| `data/` (إجمالي شامل) | 678 ملفاً | 10,179,802 B | 67,135 L | الفهرس الرئيسي `manifest.js` (1,955 سطر / 144,943 B)، المناهج `methods.js` (285 L)، المختبر `linguistic-lab.js` (1,151 L)، المدوّنة `corpus-index.js` (402,712 B)، الوحدتان القديمتان `unit-01.js` و`unit-02.js`، و**672 ملف وحدة** في `data/units/*.js` (9,505,090 B / 63,594 L) |
| `js/immersive/` | 4 ملفات | 88,143 B | 2,562 L | محرك الكتاب ثلاثي الأبعاد V5 (`book-loader.js` 152 L، `book-geometry.js` 313 L، `book-textures.js` 991 L، `living-book.js` 1,110 L) |
| `vendor/three/` | 3 ملفات | 2,138,671 B | 80,884 L | مكتبة **Three.js r187** محلية بالكامل (`three.core.js`, `three.module.js`, `RoomEnvironment.js`) دون أي CDN |
| `assets/` | 3 ملفات | 3,807 B | 51 L | شعارات SVG (`logo-mark.svg`, `logo-mark-light.svg`, `logo-lockup.svg`) |
| `fonts/` و`fonts/files/` | 51 ملفاً | 825,914 B | 136 L | 17 ملف CSS لـ `@font-face` + 34 ملف خط ثنائي `.woff`/`.woff2` (IBM Plex Sans Arabic, Source Serif 4, IBM Plex Mono؛ إضافة لملفَي `space-grotesk-latin-500/700.css` غير المستوردين في `atelier.css`) |
| `tests/` | 5 ملفات + `artifacts/` | 2,410,877 B | 157,356 L | اختبارات Node + DOM المحاكى (`turjuman.test.js` 876 L)، اختبارات المتصفح وإمكانية الوصول WCAG 2.2 AA (`browser.test.js` 2,100 L)، مقارنة بصرية متعددة المقاييس (`visual-qa.js` 659 L)، خادم الاختبار (`test-server.js` 107 L)، خط الأساس البصري (`visual-baseline.json` 153,618 L)، ونتائج تشغيل سابقة من المرحلة VI.2 في `tests/artifacts/` |
| `design-explorations/` | 78 ملفاً (بالمرفقات الفرعية) | 13,111,236 B | 135,282 L | **بيئة تجارب معزولة كلياً** (Concept 06 وConcept 07 `language-as-matter`, `infinite-translation-space`, `translators-instrument`, `comparison`, مع `before-after/` و`screenshots/`). **لا توجد أي إحالة إليها من صفحات الإنتاج.** |
| `src/assets/images/` | 11 ملف JPEG | 4,491,663 B | — | لوحات ومرئيات تصميمية مرجعية (`turjuman_brand_sheet_*`, `turjuman_logo_*`, `turjuman_ux_*`) **غير مستخدمة أو مربوطة في HTML/CSS/JS الإنتاجي**. |
| `.github/workflows/` | 1 ملف | 2,635 B | 98 L | مسار التكامل المستمر `.github/workflows/ci.yml` |

### 2. جرد ملفات الإنتاج الأساسية في الجذر
- **صفحات HTML الإنتاجية (10 صفحات):** `index.html`, `library.html`, `book.html`, `unit.html`, `unit-02.html`, `lab.html`, `workbench.html`, `progress.html`, `glossary.html`, `notebook.html`.
- **ملفات CSS الإنتاجية (5 ملفات — إجمالي 9,938 سطراً / 189,674 B):** `atelier.css` (1,807 L), `platform.css` (2,681 L), `library.css` (1,998 L), `styles.css` (2,530 L), `lab-workbench.css` (922 L).
- **ملفات JavaScript الأساسية (14 ملفاً إنتاجياً):**
  - النواة والهيكل: `platform.js` (1,497 L), `shell.js` (826 L).
  - وحدات الصفحات: `dashboard.js` (337 L), `home.js` (788 L), `book.js` (415 L), `render-unit.js` (1,779 L), `app.js` (219 L), `lab.js` (974 L), `workbench.js` (1,466 L), `progress.js` (457 L), `glossary.js` (753 L), `notebook.js` (348 L).
  - الخادم: `server.js` (33 L).
  - ثلاثي الأبعاد ES Module: `js/immersive/book-loader.js`, `living-book.js`, `book-geometry.js`, `book-textures.js`.
