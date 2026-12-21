# 07. نموذج البيانات والتخزين المحلي — تُرْجُمان (`Section 11`)

## القسم 11 — معمارية البيانات و`localStorage` (`Data & Storage Architecture`)

> لا يستخدم التطبيق أي قاعدة بيانات خادمية (`No DB / No Backend`)؛ جميع بيانات المتعلّم محلية تحت بادئة `mutarjim.*` داخل `localStorage` وتُدار مركزياً عبر `platform.js` (`window.PF`) بالإضافة لمفاتيح مباشرة في `shell.js` و`home.js` و`render-unit.js` و`app.js`.

### 1. الجرد الكامل لجميع مفاتيح `localStorage`

#### أ. مفاتيح الجيل الأول والثاني والثالث (مدرجة في `PF.BACKUP_KEYS`)
| المفتاح الدقيق | البنية والنوع | المسؤول عن الكتابة / الاستخدام |
|---|---|---|
| `mutarjim.name` | String (اسم المتعلّم في المرسم) | `progress.js`, `platform.js`, `shell.js`, `dashboard.js` |
| `mutarjim.visits` | `{ [unitId]: ISO_DateString }` | `PF.markVisit` عند فتح أي وحدة |
| `mutarjim.pct` | `{ [unitId]: number (0..100) }` | `PF.setPct` أثناء القراءة في `unit.html` / `unit-02.html` |
| `mutarjim.quizResults` | `{ [unitId]: { correct, total, pct, at } }` | `PF.saveQuiz` عند حل اختبارات الوحدات |
| `mutarjim.days` | `string[]` (تواريخ `YYYY-MM-DD`) | `PF.touchDay` لحساب السلسلة اليومية وخرائط الحرارة |
| `mutarjim.glossary` | `Array<{ id, en, ar, note, bookId, unitId, category, at }>` | `glossary.js`, `render-unit.js`, `dashboard.js`, `lab.js` |
| `mutarjim.prefs.v2` | `{ themeMode, fontSize, lineHeight, readingWidth, numerals, bilingualLayout, density, motion, experience3d }` | `PF.setPrefs` عبر نافذة التخصيص أو أوامر الشريط |
| `mutarjim.decisions.v2` | `Array<{ id, unitId, bookId, choice, rule, text, rationale, at }>` | بوصلة القرار في `render-unit.js` |
| `mutarjim.glossaryReview.v2` | `{ [termKey]: { status: 'new'\|'learning'\|'mastered', count, at } }` | حالة تثبيت المصطلحات في `glossary.js` |
| `mutarjim.resolvedErrors.v2` | `{ [errorEntryId]: ISO_DateString }` | حالة وسم الخطأ كمستوعب في `notebook.js` |
| `mutarjim.errorMeta.v2` | `{ [errorEntryId]: { category, note } }` | التصنيف اليدوي والملاحظة لأخطاء الدفتر |
| `mutarjim.dailyChallenge.v2` | `{ [YYYY-MM-DD]: { draft, revealed, at } }` | حفظ إجابة تحدي اليوم في `dashboard.js` |
| `mutarjim.bookmarks.v3` | `Array<{ unitId, sectionIdx, sectionTitle, snippet, at }>` | علامات القراءة المرجعية في `unit.html` |
| `mutarjim.annotations.v3` | `Array<{ id, unitId, sectionIdx, sectionTitle, quote, note, tag, at }>` | حواشي وتظليلات `Reading Room` |
| `mutarjim.studioRevisions.v3` | `Array<{ id, unitId, bookId, sourceEn, translation, strategy, rationale, versionNum, at }>` | مسودات مرسم الترجمة داخل الوحدات |

#### ب. مفاتيح الجيل الرابع (`V4 Lab & Workbench` — مدرجة في `BACKUP_KEYS`)
| المفتاح الدقيق | البنية والنوع |
|---|---|
| `mutarjim.collocations.v4` | مصفوفة التلازمات اللفظية المحفوظة من المختبر (`04`) |
| `mutarjim.corpusSaved.v4` | مصفوفة الشواهد المرجعية المحفوظة من المدوّنة (`05`) |
| `mutarjim.scenarios.v4` | سجل خيارات ومسودات محاكي المواقف (`08`) |
| `mutarjim.portfolio.v4` | دراسات الحالة المنشأة أو المستوردة في ملف الأعمال (`09`) |
| `mutarjim.qa.v4` | قاموس حالات الفحص والملاحظات لكل عمل في مكتب QA (`10`) |
| `mutarjim.rubrics.v4` | سجل التقييمات المعيارية السداسية للرادار (`07`) |

#### ج. مفاتيح الوحدات ذات البادئة الديناميكية (`Dynamic Prefixes`)
- `mutarjim.notebook.<unitId>`: قائمة أخطاء الوحدة التفاعلية (مدرجة في النسخ الاحتياطي، بحد أقصى 30 لكل وحدة).
- `mutarjim.studio.<unitId>`: المسودة الحية الجارية داخل مرسم الترجمة قبل الحفظ في السجل (مدرجة في النسخ الاحتياطي).
- `mutarjim.practice.<unitId>`: نصوص حقول التطبيق في قسم «طبّق» (مدرجة في النسخ الاحتياطي).
- `mutarjim.progress.<unitId>`: مصفوفة فهارس الأقسام المقروءة التي رصدها `IntersectionObserver` (`render-unit.js:34`, `app.js:9`). **ملاحظة اكتشاف فعلي:** هذا المفتاح **غير مشمول** في `PF.exportBackup()` / `importBackup()` (`platform.js:172` تفحص البادئات الثلاث `NOTEBOOK_PREFIX`, `STUDIO_PREFIX`, `PRACTICE_PREFIX` فقط؛ أي أن الاسترجاع يستعيد النسبة الإجمالية `mutarjim.pct` ولا يستعيد فهارس الفقرات المقروءة الفردية `mutarjim.progress.<unitId>`!).

#### د. مفاتيح الجيل الخامس (`V5`) ومفاتيح الواجهة المباشرة (`UI Keys`)
| المفتاح الدقيق | الحالة الفعلية في الكود | مشمول في `BACKUP_KEYS`؟ |
|---|---|---|
| `mutarjim.theme.v5` | نشط — يُكتب عند تغيير المظهر ويُقرأ عند التمهيد في `<head>` | نعم |
| `mutarjim.motion.v5` | نشط — يُكتب مع `PF.setPrefs` لإدارة تقليل الحركة | نعم |
| `mutarjim.preferences.v5` | نشط — نسخة متزامنة من تفضيلات `mutarjim.prefs.v2` | نعم |
| `mutarjim.workspace.v5` | **مصرَّح عنه فقط** في `platform.js:60` ومُدرج في `BACKUP_KEYS` — **غير مستخدم** للقراءة أو الكتابة في أي أداة (`Declared Only`) | نعم |
| `mutarjim.readingMode.v5` | **مصرَّح عنه فقط** في `platform.js:61` ومُدرج في `BACKUP_KEYS` — **غير مستخدم** للقراءة أو الكتابة (`Declared Only`) | نعم |
| `mutarjim.accessibility.v5` | **مصرَّح عنه فقط** في `platform.js:62` ومُدرج في `BACKUP_KEYS` — **غير مستخدم** للقراءة أو الكتابة (`Declared Only`) | نعم |
| `mutarjim.theme` | مفتاح التوافق القديم للمظهر — متزامن مع `setTheme` ويُقرأ في `<head>` | لا |
| `mutarjim.sidebarCollapsed` | `'1'` أو `'0'` — طي/توسيع القائمة الجانبية (`platform.js`, `shell.js`, `<head>`) | لا |
| `mutarjim.libraryView.v2` | تفضيل نمط عرض المكتبة الأخير (`editorial \| shelf \| catalogue \| constellation`) في `home.js` | لا |

### 2. آلية التصدير والاستيراد الكاملة (`exportBackup` / `importBackup`)
- تُنشئ `PF.exportBackup()` (`platform.js:840-875`) كائن JSON يتضمن `{ app: 'turjuman', schemaVersion: 2, exportedAt, keys, prefixes }` حيث يلتقط الكائن جميع المفاتيح الثابتة الـ 27 ومفاتيح البادئات الثلاث (`notebook.`, `studio.`, `practice.`).
- تتحقق `PF.importBackup(payload)` من صحة الهيكل (`payload.app === 'turjuman'`) وتعيد كتابة البيانات محلياً ثم تطبّق التفضيلات فوراُ عبر `applyPrefs()` دون إعادة تحميل الصفحة، أو تعرض رسالة خطأ عربية واضحة عند تلف الملف.
