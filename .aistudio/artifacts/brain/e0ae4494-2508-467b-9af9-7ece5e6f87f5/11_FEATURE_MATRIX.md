# 11. مصفوفة اكتمال الميزات والشخصية والموثوقية — تُرْجُمان (`Sections 15, 16, 20`)

## القسم 15 — مصفوفة اكتمال الميزات (`Feature Completeness Matrix`)

| الفئة / الميزة | الحالة الصارمة | الدليل البرمجي / الفحصي |
|---|---|---|
| الغلاف الموحد (`shell.js` — Sidebar, Topbar, Mobile 5-slot, More Sheet, Focus Mode) | `Verified` | مفحوص في `turjuman.test.js` + المعاينة الحية على `1440px` و`390px` |
| نظام المظاهر الثلاثة (`dark` / `light` / `reading`) وتخصيص الطباعة والأرقام | `Verified` | مفحوص في `atelier.css`, `platform.js`, ولقطات Chromium الحية `01`, `02`, `03` |
| المخطوط ثلاثي الأبعاد V5 (`WebGL Three.js r187`: فتح، تقليب، فاصل، إعادة زاوية) | `Verified` | مفحوص حياً في Chromium (`isOpen: false/true, triangles: 12518/15206`) |
| البديل ثنائي الأبعاد عند تعطيل WebGL (`#livingBookFallback`) | `Implemented` | موجود في `index.html`, `platform.css`, `book-loader.js` (غير مفعّل في اللقطة الحية لنجاح WebGL) |
| المكتبة الأكاديمية الـ 23 كتاباً والأنماط الـ 4 (`Editorial, Shelf, Catalogue, Constellation`) | `Verified` | مفحوص في `home.js` واللقطات `04`, `04b`, `04c` |
| المحتوى المنهجي (672 وحدة في `data/units/*.js`، 581 فصلاً، 23 منهجاً) | `Verified` | 672/672 وحدة جاهزة مطابقة لـ `manifest.js` دون نقص |
| محرك الدروس الموحد (`unit.html` + `render-unit.js`: المراحل الـ 5 + البوصلة + المبارزة + المرسم + الحواشي) | `Verified` | مفحوص في `turjuman.test.js:633` واللقطة الحية `06-unit-lesson-1440.png` |
| صفحة `unit-02.html` المستقلة القديمة | `Verified` | مفحوصة في `turjuman.test.js:681` |
| المختبر اللغوي (01 تشريح، 02 طيف، 03 سجل، 04 تلازم، 05 مدوّنة 834) | `Verified` | مفحوصة في `turjuman.test.js` واللقطة `07a` |
| محترف المترجم (06 فروق، 07 رادار، 08 محاكي، 09 ملف أعمال، 10 مكتب QA) | `Verified` | مفحوصة في `turjuman.test.js` واللقطة `07b` |
| القاموس الشخصي والاستدعاء النشط وخريطة الحقول وذاكرة الترجمة | `Verified` | مفحوصة في `turjuman.test.js` واللقطة `08b` |
| مختبر الأخطاء التشخيصي والنسخ الاحتياطي JSON | `Verified` | مفحوصة في `turjuman.test.js` واللقطات `08a`, `08c` |
| مفاتيح `mutarjim.workspace.v5`, `mutarjim.readingMode.v5`, `mutarjim.accessibility.v5` | `Partially Implemented` | مصرَّح بها في ثوابت `platform.js` و`BACKUP_KEYS` دون أي استهلاك وظيفي أو قراءة/كتابة لاحقة |
| مزامنة نص زر المظهر في Topbar عند استدعاء `PF.setPrefs({themeMode})` خارجياً | `Partially Implemented` | تحدّث السمة فوراً لكن `syncThemeBtn()` في `shell.js` لا تشترك في حدث `turjuman:prefs` |
| خط الأساس البصري `tests/visual-baseline.json` و`tests/browser.test.js` | `Documented Only` / `Stale` | متزامنان مع المرحلة السادسة (`Obsidian Slate`)، ولم يُعاد توليد `visual-baseline.json` بعد انتقال الألوان في V5 |
| مزامنة سحابية / قاعدة بيانات / حسابات مستخدمين / ذكاء اصطناعي (AI/LLM) | `Not Implemented` | غائب بالكامل بحكم التصميم المحلي الحتمي |

---

## القسم 16 — شخصية العلامة والاتجاه البصري (`Brand Intent vs Reality`)

- **الفجوة بين المرحلة السادسة (الموثّقة) والإصدار الخامس (الفعلي):** بينما يصف `DESIGN.md` و`assets/logo-lockup.svg` شخصية «مرصد المعنى» بحجر السبج الداكن (`#0B0E11`) والنحاس البصري (`#D4A853`), طوّر الإصدار الخامس شخصية **«المخطوط الحيّ» (`Living Manuscript`)**: غلاف جلد مغربي زمردي داكن، حبر دافئ عاجي، وذهب عتيق (`#0B1411` + `#D1AE70` + `#8FC5A5`) مع إبقاء شعار `logo-mark.svg` بلونه القديم في رأس الشريط الجانبي — وهي نقطة يمكن مواءمتها مستقبلاً.
- **الاتساق البصري الحقيقي:** التطبيق يخلو فعلياً من قوالب البطاقات الدائرية العامة، ويلتزم تماماً بالهندسة الحادة (`2px`)، الترقيم الأحادي المسافة (`01..07`)، وضبط الطباعة العربية (`letter-spacing: 0`) في كل الصفحات العشر.

---

## القسم 20 — التصنيف التوثيقي الصارم (`Verified vs Runtime vs Unknown`)

### أ. Verified by Code Inspection (مؤكّد بفحص الكود المباشر)
- الجرد الدقيق للملفات والبيانات: 23 كتاباً، 13 ميداناً، 581 فصلاً، 672 وحدة جاهزة 100% (`0` مخططة)، 2,973 قاعدة، 2,988 مقارنة، 3,232 سؤال اختبار، 1,238 بطاقة، 834 شاهد مدوّنة، و12 بند تدقيق QA.
- غياب كامل لأي مكالمات AI/LLM أو قاعدة بيانات أو API خلفية أو أُطر React/Vite.
- وجود `mutarjim.progress.<unitId>` خارج `exportBackup()` ووجود 3 ثوابت V5 غير مستهلكة (`workspace.v5`, `readingMode.v5`, `accessibility.v5`).
- تعارض مسارات 404 بين `server.js` (يرد بـ `index.html`) و`tests/test-server.js` (يرد بـ `HTTP 404`).
- نجاح `npm run build`, `npm run lint`, و`node --test tests/turjuman.test.js` (`9/9 pass`).

### ب. Verified at Runtime (مؤكّد في المتصفح الحي)
- إقلاع جميع الصفحات الـ 10 + أوضاع المكتبة + أداة تشريح الجملة والرادار دون أي أخطاء `console` أو `pageerror` أو تمرير أفقي (`scrollWidth === innerWidth` عند `1440px` و`390px`).
- عمل WebGL الثلاثي الأبعاد (`Three.js r187`) في كل من سطح المكتب والجوال (`SwiftShader software fallback`, فتح الغلاف `isOpen: true, openProgress: 1`, ورسم الصفحتين العربية والإنجليزية).
- التبديل الحي للثيمات الثلاثة (`dark`, `light`, `reading`).

### ج. Unknown / Not Verified in This Session (`لم يُتحقّق منه وقت التشغيل في هذه الجلسة`)
- لم يُعَد تشغيل `npm run test:browser` (التابع لـ `tests/browser.test.js`) تجنباً للكتابة داخل `tests/artifacts/` احترامًا لقاعدة عدم تعديل أي ملف في مساحة العمل؛ لذا فإن حالة نجاح/فشل اختبارات المقارنة البصرية الحالية `tests/browser.test.js` أمام واجهات V5 الجديدة تظل **غير مختبرة عملياً (`Not Verified`)** (مع توقع فشل مقارنة `visual-baseline.json` لأن خط الأساس ما يزال من Phase VI.2).
- لم يُختبر سلوك التبديل الحقيقي إلى `#livingBookFallback` عند فشل WebGL داخل المتصفح لنجاح WebGL عبر SwiftShader في البيئة.
- لم تُفحص كل مسودات التجارب الـ 7 داخل `design-explorations/` في متصفح حي باعتبارها معزولة كلياً عن تطبيق الإنتاج.
