# TURJUMAN — R0 FORENSIC AUDIT REPORT (`TURJUMAN_R0_REPORT.md`)

**تاريخ الفحص:** 2026-12-21  
**طبيعة المرحلة:** فحص هندسي وحماية بيانات وتشخيص حيّ داخل المتصفح فقط (قراءة فقط — صفر تعديلات على ملفات التطبيق أو CSS أو JS أو `localStorage`).  
**النطاق:** جميع الصفحات الأساسية التسع + مراجعة الملفات المعزولة + تدقيق التخزين + التحقق من الأرقام والمحرك ثلاثي الأبعاد والاختبارات المسموحة.

---

## ١. حالة اللقطة الأساسية (Baseline Snapshot)

| البند | النتيجة | التصنيف |
|---|---|---|
| توفر `git` في بيئة العمل | غير متاح (`GIT_AVAILABLE=no`) — لم يُنشأ فرع `reformation` ولا commit | `BLOCKED` |
| البديل المقترح لحماية الحالة | أخذ نسخة احتياطية مضغوطة خارج مجلد العمل (أو تصدير حزمة المشروع) قبل بدء التعديل في `R1`، مع حفظ سجلّ التغييرات داخل تقارير المراحل وتثبيت نتائج `node --test tests/turjuman.test.js` مرجعاً آلياً | `VERIFIED` |
| سلامة الملفات الموجودة | لم يُعدَّل أو يُحذَف أو يُنقَل أي ملف موجود، ولم يُلمَس `design-explorations/` | `VERIFIED` |

---

## ٢. تدقيق `localStorage` وتغطية النسخ الاحتياطي

### أ. المفاتيح المرصودة فعلياً داخل المتصفح الحيّ (دون أي مسح أو إعادة تعيين)

| المفتاح | الحجم الفعلي | مضمّن في `PF.exportBackup()`؟ | المصدر في `platform.js` |
|---|---:|---|---|
| `mutarjim.dailyChallenge.v2` | 55B | نعم ✅ | `BACKUP_KEYS` (سطر 1432) |
| `mutarjim.days` | 14B | نعم ✅ | `BACKUP_KEYS` (سطر 1430) |
| `mutarjim.motion.v5` | 6B | نعم ✅ | `BACKUP_KEYS` (سطر 1434) |
| `mutarjim.pct` | 16B | نعم ✅ | `BACKUP_KEYS` (سطر 1430) |
| `mutarjim.preferences.v5` | 58B | نعم ✅ | `BACKUP_KEYS` (سطر 1434) |
| `mutarjim.progress.basics-01` | 3B | **نعم ✅** | `PROGRESS_PREFIX` (سطر 1428) + `isPrefixedBackupKey` (سطر 1442) |
| `mutarjim.theme` | 4B | **لا ❌** | `THEME_KEY` (سطر 33) — غير مُدرَج في `BACKUP_KEYS` |
| `mutarjim.theme.v5` | 4B | نعم ✅ | `BACKUP_KEYS` (سطر 1434) |
| `mutarjim.visits` | 40B | نعم ✅ | `BACKUP_KEYS` (سطر 1430) |

### ب. تأكيد حالة ثغرة `mutarjim.progress.<unitId>`

- **الحالة الفعلية من الكود:** الثغرة السابقة **مُعالَجة حالياً**.
- في `platform.js:1428` عُرِّف `const PROGRESS_PREFIX = 'mutarjim.progress.';` وأُدرج في `isPrefixedBackupKey(k)` (سطر 1437–1444)، وتستدعي كلّ من `exportBackup()` (سطر 1464) و`importBackup()` (سطر 1476) هذه الدالة. كما اجتاز الاختبار رقم 10 (`Omega 0 safety fixes: mutarjim.progress.* backup round-trip`) في `tests/turjuman.test.js`.

### ج. جميع المفاتيح الثابتة والبادئات المعرّفة في `platform.js:26–62` و`1428–1444`

- **مضمّنة عبر `BACKUP_KEYS` (27 مفتاحاً):** `mutarjim.visits`, `mutarjim.quizResults`, `mutarjim.pct`, `mutarjim.days`, `mutarjim.glossary`, `mutarjim.name`, `mutarjim.prefs.v2`, `mutarjim.decisions.v2`, `mutarjim.glossaryReview.v2`, `mutarjim.resolvedErrors.v2`, `mutarjim.errorMeta.v2`, `mutarjim.dailyChallenge.v2`, `mutarjim.bookmarks.v3`, `mutarjim.annotations.v3`, `mutarjim.studioRevisions.v3`, `mutarjim.collocations.v4`, `mutarjim.corpusSaved.v4`, `mutarjim.scenarios.v4`, `mutarjim.portfolio.v4`, `mutarjim.qa.v4`, `mutarjim.rubrics.v4`, `mutarjim.theme.v5`, `mutarjim.motion.v5`, `mutarjim.preferences.v5`, `mutarjim.workspace.v5`, `mutarjim.readingMode.v5`, `mutarjim.accessibility.v5`.
- **مضمّنة عبر `isPrefixedBackupKey` (4 بادئات):** `mutarjim.notebook.*`, `mutarjim.studio.*`, `mutarjim.practice.*`, `mutarjim.progress.*`.
- **غير مضمّنة في النسخ الاحتياطي (3 مفاتيح واجهة فقط):** `mutarjim.theme` (سطر 33), `mutarjim.sidebarCollapsed` (سطر 34), `mutarjim.libraryView.v2` (سطر 43).

**التصنيف:** `VERIFIED` (مع ملاحظة استبعاد مفاتيح الواجهة الثلاثة أعلاه فقط).

---

## ٣. التشخيص الجنائي للتخطيط (فحص حيّ داخل Chromium)

### أ. القيم الثابتة عبر الصفحات التسع

- **`direction` المحسوب لـ `document.documentElement` و`body`:** `rtl` / `rtl` على جميع الصفحات والمقاسات الثلاثة.
- **`data-width` على `<html>`:** `standard` على جميع الصفحات التسع (يُضبَط عالمياً عبر `<script>` السطر 8 في كل ملف HTML، ويُفعّل `--reading-max: 840px` في `atelier.css:246`).
- **القائمة الجانبية `.at-sidebar` (`atelier.css:481–493`):** بلا `id`، `position: fixed`، `inset-inline-start: 0`، عرض `264px` على سطح المكتب (`left: 1176px, right: 1440px` عند `1440px`؛ `left: 1656px, right: 1920px` عند `1920px`؛ `right: 0px`)، وعرض `0px` عند `390×844` (مُخفاة للجوال).
- **الحاوية `.at-workspace` (`atelier.css:495–503`):** `display: flex; flex-direction: column; margin-inline-start: var(--sidebar-w);` ← تُحسَب فعلياً `margin-right: 264px; margin-left: 0px`:
  - عند `1440px`: العرض `1176px` (`0..1176`).
  - عند `1920px`: العرض `1656px` (`0..1656`).
  - عند `390px`: العرض `390px` (`0..390`, `margin: 0`).
- **لا يوجد `scrollW > innerWidth`** في أي صفحة أو مقاس (`scrollW === vw`).
- **كل حاويات `main`:** `position: static; float: none`.

### ب. جدول القياسات الفعلية عند عرض `1920×1080`

| الصفحة | المحدد | `max-width` المحسوب | الهامش الأيسر | الهامش الأيمن | العرض المشغول | الإحداثيات (`L..R`) | الفراغ يسار الشاشة | الفراغ بين المحتوى والقائمة | الفراغ الكلي يمين الشاشة (مع القائمة 264) | الشريط العلوي `.at-topbar-inner` |
|---|---|---:|---:|---:|---:|---|---:|---:|---:|---|
| `index.html` | `main.wrap.wrap-wide` | `1240px` | `208px` | `208px` | `1240px` | `208..1448` | `208px` | `208px` | `472px` | `208..1448` (`1240px`) |
| `library.html` | `main.wrap.wrap-wide` | `1240px` | `208px` | `208px` | `1240px` | `208..1448` | `208px` | `208px` | `472px` | `208..1448` (`1240px`) |
| `book.html?b=basics` | `main.wrap` | `840px` | `408px` | `408px` | `840px` | `408..1248` | `408px` | `408px` | `672px` | `208..1448` (`1240px`) |
| `unit.html?u=basics-01` | `main.wrap` | `840px` | `408px` | `408px` | `840px` | `408..1248` | `408px` | `408px` | `672px` | `208..1448` (`1240px`) |
| `lab.html` | `main.wrap.wrap-wide` | `1240px` | `208px` | `208px` | `1240px` | `208..1448` | `208px` | `208px` | `472px` | `208..1448` (`1240px`) |
| `workbench.html` | `main.wrap.wrap-wide` | `1240px` | `208px` | `208px` | `1240px` | `208..1448` | `208px` | `208px` | `472px` | `208..1448` (`1240px`) |
| `progress.html` | `main.wrap.wrap-wide` | `1240px` | `208px` | `208px` | `1240px` | `208..1448` | `208px` | `208px` | `472px` | `208..1448` (`1240px`) |
| `glossary.html` | `main.wrap.wrap-wide` | `1240px` | `208px` | `208px` | `1240px` | `208..1448` | `208px` | `208px` | `472px` | `208..1448` (`1240px`) |
| `notebook.html` | `main.wrap.wrap-wide` | `1240px` | `208px` | `208px` | `1240px` | `208..1448` | `208px` | `208px` | `472px` | `208..1448` (`1240px`) |

### ج. جدول القياسات الفعلية عند عرض `1440×900`

| الصفحة | المحدد | `max-width` | الهامش الأيسر | الهامش الأيمن | العرض | `L..R` | الفراغ يساراً | الفراغ بين المحتوى والقائمة | الفراغ الكلي يميناً |
|---|---|---:|---:|---:|---:|---|---:|---:|---:|
| `index.html`, `library.html`, `lab.html`, `workbench.html`, `progress.html`, `glossary.html`, `notebook.html` | `main.wrap.wrap-wide` | `1240px` | `0px` | `0px` | `1176px` | `0..1176` | `0px` | `0px` | `264px` |
| `book.html?b=basics`, `unit.html?u=basics-01` | `main.wrap` | `840px` | `168px` | `168px` | `840px` | `168..1008` | `168px` | `168px` | `432px` |

### د. جدول القياسات الفعلية عند عرض `390×844` (الجوال)

- جميع الصفحات التسع: `sidebar width = 0px`, `workspace = 390px`, `main width = 390px`, `margin = 0px / 0px`, `padding = 18px / 18px`, `L..R = 0..390`, `scrollW = 390` (صفر تمرير أفقي).
- `book.html` و`unit.html`: `max-width = 840px` (غير مُقيَّد فعلياً على عرض 390px).
- بقية الصفحات: `max-width = 1240px`.

### هـ. ملفات CSS وأرقام الأسطر الرابضة النهائية

- `atelier.css:106–110`: `--sidebar-w: 264px; --sidebar-collapsed-w: 72px; --content-max: 1240px; --reading-max: 840px;`
- `atelier.css:245–247`: `[data-width="narrow"] { --reading-max: 680px; }`, `[data-width="standard"] { --reading-max: 840px; }`, `[data-width="wide"] { --reading-max: 1020px; }`
- `atelier.css:481–493`: `.at-sidebar` (`position: fixed; inset-inline-start: 0; width: var(--sidebar-w);`)
- `atelier.css:495–503`: `.at-workspace` (`flex: 1 1 auto; margin-inline-start: var(--sidebar-w);`)
- `atelier.css:793–802`: `.at-topbar-inner` (`width: 100%; max-width: var(--content-max); margin: 0 auto; padding: 8px 32px;`)
- `atelier.css:927–937`: `.wrap` (`width: 100%; max-width: var(--reading-max); margin: 0 auto; padding: 0 32px;`) و`.wrap-wide` (`max-width: var(--content-max);`)
- لم يُعثَر على أي قاعدة `.wrap` متنازعة أو متجاوزة في `styles.css` أو `platform.css` أو `library.css` أو `lab-workbench.css`.

### و. اختبار الفرضيات `H1`–`H7` بالدليل الحيّ

| الفرضية | الحكم | الدليل القاطع |
|---|---|---|
| **H1:** `margin-inline: auto` موجود لكن override يفسد التوسيط | **منفية** | `margin: 0 auto` (`atelier.css:931`) نشطة وتحسب هوامش متساوية فعلياً داخل `.at-workspace`: `208px / 208px` (لـ`.wrap-wide`) و`408px / 408px` (لـ`.wrap`) عند `1920px`. |
| **H2:** الحاوية تستخدم `float` أو `position` مطلقاً | **منفية** | جميع عناصر `main` و`.at-workspace` تعيد `position: static; float: none`. |
| **H3:** سمة `data-width` مطبقة عالمياً مع هامش صريح يهزم `auto` | **مؤكدة جزئياً** | `data-width="standard"` مطبقة فعلياً على `<html>` في كل الصفحات (`atelier.css:246` + سطر 8 في كل HTML)، لكن **لا يوجد هامش صريح يهزم `auto`**؛ كما أن صفحات التطبيق السبع تحمل `.wrap-wide` فتتجاوز `840px` إلى `1240px`. صفحتا `book.html` و`unit.html` فقط مقيدتان عند `840px`. |
| **H4:** تخطيط grid/flex يضع المحتوى في عمود أول والبقية فارغة | **منفية** | `.at-shell` يستعمل `display: flex; flex-direction: row` بينما القائمة الجانبية `fixed` خارج التدفق، و`.at-workspace` تشغل كامل العرض المتبقي (`1656px` عند `1920px`). |
| **H5:** HTML بـ RTL وقواعد التخطيط بعقل LTR (`margin-left: auto`) | **منفية** | القواعد تعتمد خصائص منطقية صحيحة (`inset-inline-start`, `margin-inline-start`, `border-inline-end`, `margin: 0 auto`). |
| **H6:** حاوية داخلية موسّطة بينما الخارجية كاملة العرض — عدم تطابق بين الطبقات | **مؤكدة ✅ (السبب البنيوي الرئيسي)** | عند `1920px` تمتد `.at-workspace` بعرض `1656px` (`0..1656`) بينما تُقفَص `.wrap-wide` عند `1240px` فتظهر فجوة ميتة `208px` بين يمين المحتوى والقائمة الجانبية (`472px` عن حافة الشاشة اليمنى مقابل `208px` يساراً). والأشد وضوحاً في `book.html` و`unit.html`: `.wrap` مقيد عند `840px` بينما `.at-topbar-inner` عند `1240px`، مما يصنع فجوة `408px` بجوار القائمة الجانبية (`672px` عن حافة الشاشة اليمنى) وعتبة بصرية `200px` عن الشريط العلوي من كل جانب. |
| **H7:** هامش القائمة الجانبية محسوب مرتين | **منفية** | القائمة `fixed` والهامش مطبق مرة واحدة فقط: `264 + 1656 = 1920` و`264 + 1176 = 1440` بدون أي تجاوز أفقي. |

**ملاحظات بصرية إضافية من لقطتَي `r0-index-1920.png` و`r0-unit-1920.png`:**
- على `index.html` عند `1920px`: يُظهر `r0-index-1920.png` المحتوى موسّطاً داخل `1656px` مع فجوة `208px` بين حافته اليمنى والقائمة الجانبية، ويستقر المخطوط ثلاثي الأبعاد يساراً مع فراغ خلفي واضح.
- أرقام `٠` (U+0660) في بطاقات إحصاءات `index.html` تظهر بصرياً كنقطة صغيرة في خط `IBM Plex Sans Arabic`.

**التصنيف:** `VERIFIED` (التشخيص الجنائي مكتمل بالقياس الحيّ واللقطات الفعلية؛ وتبين أن الظاهرة البصرية ناتجة عن **H6** وليس عن `margin-left: auto` مكسور أو `float`).

---

## ٤. التحقق من الأرقام والمخزون

| المقياس | العدد الحقيقي | المصدر الفعلي في الكود | ملاحظة توضيحية |
|---|---:|---|---|
| الكتب (`BOOKS`) | **23** | `data/manifest.js` (`window.BOOKS.length`) | مطابقة تامة |
| المجالات (`domains`) | **13** | `new Set(window.BOOKS.map(b => b.domain))` | يُفسِّر ظهور رقم `13` في تقارير المخزون |
| الفصول (`parts`) | **581** | مجموع `b.parts.length` في `data/manifest.js` | مطابقة تامة |
| الوحدات في الفهرس | **672** | `PF.allUnits().length` (`platform.js:76–98`) | 672 معرّفاً فريداً |
| ملفات الوحدات على القرص | **672** | `data/units/*.js` | 0 زيادة، 0 نقصان (مطابقة 1:1 مع `manifest.js`) |
| مدخلات المدونة المتوازية | **834** | `data/corpus-index.js` (`window.CORPUS_INDEX.length`) | تنويه: الفحص السريع أظهر `bookId` فريداً واحداً فقط داخل `CORPUS_INDEX` (موضوع للمراجعة لاحقاً) |
| الرقم `673` | **غير موجود في بيانات التطبيق** | فحص `grep -rn "673\|٦٧٣"` | ظهر فقط في تعليق داخل `vendor/three/three.core.js:38436`؛ التفسير الأرجح هو جمع `672` + الدرس المعزول القديم `data/unit-02.js` |
| الرقم `13` على لوحتي (إن ظهر لدى مستخدم) | ديناميكي = `S.started` | `dashboard.js:104`, `progress.js:285`, `platform.js:174` | يقيس عدد الوحدات الفريدة التي بدأها المتعلّم (`visits ∪ quizResults`). في جلسة نظيفة يظهر `٠`. |
| الرقم `١٣٪ مقروء` في `unit.html` | ديناميكي = نسبة التمرير | `mutarjim.pct` (`render-unit.js`) | يمثل موضع القراءة داخل الوحدة الواحدة، لا إجمالي المنهج |

**التصنيف:** `VERIFIED`.

---

## ٥. حالة المسارات ومعاملات الاستعلام

- **ملفات HTML في الجذر (10 ملفات):** `index.html`, `library.html`, `book.html`, `unit.html`, `lab.html`, `workbench.html`, `progress.html`, `glossary.html`, `notebook.html`, و`unit-02.html` (قديمة معزولة).
- **`library.html?view=constellation`:** مُفعَّل ومقرؤ في `home.js:88` (مع معاملات `concept`, `lens`, `compare`, `book`)، ومرتبط من `book.js:258, 296`, `progress.js:315`, `shell.js:75`.
- **`glossary.html?tab=memory`:** مُفعَّل ومقرؤ في `glossary.js:315`، ومرتبط من `book.js:320`, `progress.js:320`, `render-unit.js:758`, `shell.js:78`.
- **`lab.html?tool=…`:** مُفعَّل ومقرؤ في `lab.js:10` (`anatomy`, `spectrum`, `register`, `collocations`, `corpus`) ومرتبط من `shell.js:80–84` و`glossary.html:29–30`.
- **`workbench.html?tool=…`:** مُفعَّل ومقرؤ في `workbench.js:10` (`diff`, `radar`, `simulator`, `portfolio`, `qa`) ومرتبط من `shell.js:85–89`, `lab.js:108, 859`, `render-unit.js:873–874`, `progress.html:57, 74`.

**التصنيف:** `VERIFIED`.

---

## ٦. حالة المحرك ثلاثي الأبعاد (`js/immersive/`)

| الملف | عدد الأسطر الفعلي |
|---|---:|
| `js/immersive/book-loader.js` | 189 |
| `js/immersive/book-geometry.js` | 312 |
| `js/immersive/book-textures.js` | 1,056 |
| `js/immersive/living-book.js` | 1,189 |
| `js/immersive/manuscript-adapter.js` (مُضاف في Ω2) | 241 |
| **الإجمالي** | **2,987** |

- **واجهة `window.TURJUMAN_BOOK` (متحقَّق منها حيّاً في المتصفح):** `isOpen`, `toggleOpen`, `setOpen`, `turnNext`, `nextSpread`, `turnPrev`, `getSpread`, `updateSpreads`, `openAndNavigate`, `reset`, `resetView`, `destroy`, `getDiagnostics`.
- **مخرجات `getDiagnostics()` الفعلية على `index.html`:** `webgl: true`, `software: true`, `pixelRatio: 1`, `drawCalls: 55`, `triangles: 12518`, `geometries: 16`, `textures: 30`, `spreadCount: 3`, `activeSpread: 0`, `activeSpreadTitle: "الحرفي أم التواصلي؟"`, `contentMode: "live-curriculum"`, `isOpen: false`, `focusPaused: false`.

### حالة الثيمات الثلاث في `atelier.css`
- `[data-theme="dark"]` (`atelier.css:22`) — **Emerald Night** (الافتراضي).
- `[data-theme="light"]` (`atelier.css:122`) — **Ivory Manuscript**.
- `[data-theme="reading"]` (`atelier.css:179`) — **Academic Paper**.

**التصنيف:** `VERIFIED`.

---

## ٧. قائمة الملفات المعزولة / القديمة (توثيق فقط دون حذف)

| المسار | حالة الإشارة في الإنتاج | ملاحظة |
|---|---|---|
| `unit-02.html` | غير مرتبط في قوائم التنقل/الروابط؛ مذكور فقط في تصنيف المسار داخل `shell.js:36, 49` | درس قديم مستقل |
| `data/unit-01.js` | 0 إشارات في كود الإنتاج | غير مستخدم |
| `data/unit-02.js` | يُحمَّل فقط من `unit-02.html:164` | مرتبط بالدرس القديم فقط |
| `design-explorations/` | 0 إشارات في الإنتاج | تجارب معزولة — لم تُلمَس |
| `src/assets/images/` (11 ملف JPG ≈ 4.4MB) | 0 إشارات في كود الإنتاج | أصول تصميم سابقة غير مستخدمة |
| `fonts/space-grotesk-latin-500.css` و`fonts/space-grotesk-latin-700.css` | 0 إشارات في كود الإنتاج | أوراق خطوط غير مستدعاة |

**التصنيف:** `VERIFIED`.

---

## ٨. نتائج الاختبارات المسموحة (حرفياً)

- **`npm run build`**: نجح (`exit 0`) — اجتازت جميع ملفات JS الـ21 فحص `node --check`.
- **`npm run lint`**: نجح (`exit 0`) — اجتازت جميع ملفات JS وملفات الاختبار الـ25 فحص `node --check`.
- **`node --test tests/turjuman.test.js`**: **`16/16 pass, 0 fail`** (المدة: `1635.083778 ms`).
- **`tests/browser.test.js`**: لم يُشغَّل التزاماً بقيود المرحلة R0.

**التصنيف:** `VERIFIED`.

---

## ٩. خطة الإصلاح المقترحة للمرحلة `R1` (وصف فقط — بلا كود)

1. **توسيع سقف العرض وتوحيد إيقاع الطبقات للشاشات العريضة (`atelier.css`)**:
   - رفع قيمة `--content-max` على الشاشات العريضة (`≥1600px` / `1920px`) من `1240px` إلى نطاق أكثر اتزاناً مع مساحة العمل (مثلاً `1440px–1520px` أو سائل بحد أقصى مريح) لتقليص الفجوة الميتة بين يمين المحتوى والقائمة الجانبية (`208px` حالياً عند `1920px`).
   - في `book.html` و`unit.html`: إزالة التباين البصري الحاد بين الشريط العلوي (`1240px`) وعمود القراءة (`840px` → فجوة `408px` عند `1920px`)، إما بمواءمة عرض الشريط العلوي مع عمود القراءة أو بجعل عرض عمود الدرس الافتراضي `wide` (`1020px–1080px`) أو استثمار هامش القراءة/البطاقات الجانبية في `R1/R2` مع إبقاء سطر القراءة نفسه ضمن `65–75ch` للراحة البصرية.
2. **معالجة ظهور `٠` (U+0660) كنقطة في بطاقات الإحصاءات (`dashboard.js`, `progress.js`)**:
   - مراجعة عرض الأصفار المنفردة في لوحة القيادة والمرصد لضمان وضوحها بصرياً في خط `IBM Plex Sans Arabic`.
3. **إكمال تغطية النسخ الاحتياطي إن لزم (`platform.js`)**:
   - تقييم إدراج مفاتيح الواجهة الثلاثة المتبقية (`mutarjim.theme`, `mutarjim.sidebarCollapsed`, `mutarjim.libraryView.v2`) في `BACKUP_KEYS` أو إبقائها محلية عمداً مع توثيق القرار.
4. **مراجعة `data/corpus-index.js`**:
   - التحقق مما إذا كان اقتصار `CORPUS_INDEX` على `bookId` فريد واحد مقصوداً أم نتيجة قصور في التوليد.
5. **ثوابت يُحظَر تغييرها في `R1`:**
   - جميع مفاتيح التخزين `mutarjim.*` وبيانات المتعلّم.
   - جميع المسارات ومعاملات الاستعلام والـ 672 وحدة و23 كتاباً و13 مجالاً و581 فصلاً.
   - الثيمات الثلاث (`dark`, `light`, `reading`).
   - قاعدة Zero-pill (صفر `999px`) و`letter-spacing: 0` للعربية ومنع `backdrop-filter` فوق WebGL.
   - المحرك ثلاثي الأبعاد `js/immersive/` ومجلد `design-explorations/`.

---

## ١٠. ملخص التصنيفات النهائي للمرحلة R0

| القسم | الحالة |
|---|---|
| ١. اللقطة الأساسية (`git`) | `BLOCKED` |
| ٢. تدقيق `localStorage` والنسخ الاحتياطي | `VERIFIED` |
| ٣. التشخيص الجنائي للتخطيط (`1440` / `1920` / `390`) | `VERIFIED` |
| ٤. التحقق من الأرقام والمخزون | `VERIFIED` |
| ٥. المسارات ومعاملات الاستعلام | `VERIFIED` |
| ٦. المحرك ثلاثي الأبعاد والثيمات | `VERIFIED` |
| ٧. الملفات المعزولة/القديمة | `VERIFIED` |
| ٨. الاختبارات المسموحة | `VERIFIED` |
| ٩. خطة الإصلاح المقترحة لـ `R1` | `IMPLEMENTED` (توثيق وصفي فقط) |
