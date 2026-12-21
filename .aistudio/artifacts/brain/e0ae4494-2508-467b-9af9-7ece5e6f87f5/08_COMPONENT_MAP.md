# 08. خريطة المكونات والموارد ومقتطفات الشيفرة — تُرْجُمان (`Sections 12, 14, 19`)

## القسم 12 — خريطة المكونات والدوال (`Component & Function Map`)

| الملف | النطاق / الفضاء العام | أبرز الدوال والمسؤوليات البرمجية |
|---|---|---|
| `platform.js` | `window.PF` | إدارة المظاهر والتفضيلات (`prefs`, `setPrefs`, `applyPrefs`, `toggleTheme`)، الأرقام المشرقية (`arNum`, `syncPageNumerals`)، التتبع (`markVisit`, `setPct`, `saveQuiz`, `touchDay`, `streak`)، القاموس والمراجعة (`addTerm`, `setTermStatus`)، الأخطاء (`notebookAll`, `classifyError`, `toggleErrorResolved`)، التحليل الحتمي (`computeWordDiff`, `analyzeSemanticDiff`, `buildKnowledgeGraph`, `performanceDimensions`)، الاستيراد/التصدير (`exportBackup`, `importBackup`). |
| `shell.js` | `window.ATELIER` | حقن الغلاف `#atelierShell`: القائمة الجانبية `sidebar`، الشريط العلوي `topbar`، لوحة الأوامر `openCmdPalette` (`Ctrl+K`)، نافذة مختبر الطباعة `renderPrefsBody`، وضع التركيز `setFocusMode`، التنقل السفلي للجوال ودرج `#atMobSheet` مع عزل `inert` وفخ التركيز. |
| `dashboard.js` | IIFE | رسم لوحة القيادة: السياق النشط، التحدي اليومي، بطاقات الإحصاء، أبعاد الأداء الـ 5، خريطة 56 يوماً، أحدث الأخطاء والمصطلحات، وأبرز 4 كتب. |
| `home.js` | IIFE | صفحة المكتبة: أشرطة القراءة الأخيرة، البحث والفرز الفوري، التبديل بين أنماط العرض الأربعة (`editorial`, `shelf`, `catalogue`, `constellation`)، ولوحة مفتش الكوكبة والرف. |
| `book.js` | IIFE | صفحة المرجع: بيانات الكتاب، عرض `BOOK_METHODS`، قائمة الفصول والوحدات، و`researchDesk` ذو التبويبات الثلاثة. |
| `render-unit.js` | IIFE | محرك الدروس الديناميكي للـ 672 وحدة: مراحل `PHASES` الـ 5، بوصلة القرار، مبارزة الترجمات، مرسم الترجمة + فروق الكلمات، الاختبار التفاعلي، بطاقات الاسترجاع الذاتي، غرفة القراءة والحواشي والتظليل عبر `TreeWalker`. |
| `app.js` | IIFE | مشغّل الدرس المستقل القديم (`unit-02.html`) المرتبط بـ `data/unit-02.js`. |
| `lab.js` | IIFE | المختبر اللغوي (الأدوات `01`–`05`: تشريح الجملة، طيف المعنى، مرسم الأسلوب، التلازمات، والمدوّنة المتوازية لـ 834 شاهداً). |
| `workbench.js` | IIFE | محترف المترجم (الأدوات `06`–`10`: محرك الفروق، رادار الجودة، محاكي المواقف، ملف الأعمال + تصدير MD/HTML/JSON، ومكتب QA الآلي `runDeterministicQa`). |
| `progress.js` | IIFE | مرصد التقدّم: الاسم الشخصي، ملخص الإعدادات، رادار التقدّم التفاعلي SVG، منحنى الاكتساب، سجل 30 يوماً، الميادين، والنسخ الاحتياطي. |
| `glossary.js` | IIFE | الذاكرة المصطلحية: CRUD القاموس الشخصي، تدريب الاستدعاء النشط، خريطة الحقول الدلالية، وذاكرة مسودات المرسم. |
| `notebook.js` | IIFE | مختبر الأخطاء: التصفية والتصنيف ضمن 7 فئات، الاختبار الذاتي لإخفاء الصواب، التصدير CSV. |
| `js/immersive/*.js` | `ES Module` + `window.TURJUMAN_BOOK` | تحميل وتكوين وتشغيل المخطوط ثلاثي الأبعاد عبر Three.js `r187` وتوليد أنسجة الغلاف والصفحات والبديل ثنائي الأبعاد. |

---

## القسم 14 — الأصول والموارد البصرية (`Assets & Visual Resources`)

| المورد / المسار | التفصيل الموثق فعلياً |
|---|---|
| `assets/logo-mark.svg` | مربع `128×128` على أرضية `#0B0E11` وإطار `#EDEAE1` يجمع التاء العربية «ت» بحرف `T` اللاتيني مع نقطتين إحداهما ذهبية (`#D4A853`) والأخرى عاجية (`#EDEAE1`). |
| `assets/logo-mark-light.svg` | نسخة نهارية (`#F3F2EE` وحبر `#111519` ونقطة برونزية `#8C6218`). |
| `assets/logo-lockup.svg` | قفل أفقي `420×112` يجمع الشعار بكلمة «تُرْجُمان» والعنوان الفرعي القديم `Observatory of Meaning`. |
| الأيقونات والرسوم التفاعلية | جميع الأيقونات (`20+` أيقونة ملاحة وأدوات) والرسوم البيانية (رادار السداسي، كوكبة المعرفة، خرائط المدارات) **SVG مضمّنة برمجياً (`Inline SVG`)** داخل `shell.js`, `home.js`, `progress.js`, `workbench.js` بدون مكتبة أيقونات خارجية. |
| الخطوط الثنائية (`fonts/files/`) | **34 ملفاً** (820,804 بايت) بصيغتي `.woff` و`.woff2` لخطوط `IBM Plex Sans Arabic`, `Source Serif 4`, و`IBM Plex Mono`. |
| `vendor/three/` | Three.js `r187` كاملة محلياً: `three.core.js` (61,162 L), `three.module.js` (19,537 L), `RoomEnvironment.js` (185 L). |
| `src/assets/images/` (غير مستخدمة إنتاجياً) | 11 صورة `.jpg` عالية الدقة (4.49 MB) تمثّل لوحات مفهوم بصرية (`turjuman_brand_sheet_*`, `turjuman_logo_*`, `turjuman_ux_*`) — **غير مربوطة في HTML/CSS الإنتاجي**. |

---

## القسم 19 — مقتطفات شيفرة ممثّلة للواقع الفعلي (`Representative Source Snippets`)

### 1. سكربت منع الوميض المضمّن (`index.html:8`)
```html
<script>(function(){try{var p=JSON.parse(localStorage.getItem('mutarjim.prefs.v2')||'null');var t=(p&&p.themeMode)||localStorage.getItem('mutarjim.theme.v5')||localStorage.getItem('mutarjim.theme')||'dark';if(t==='system'&&window.matchMedia)t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.setAttribute('data-theme',(t==='light'||t==='reading')?t:'dark');...}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();</script>
```

### 2. محرك الفروق الدلالية الحتمي (`platform.js:879-915`، تلخيص مباشر للآلية)
يُقسّم `PF.computeWordDiff(aText, bText)` النصين إلى مصفوفة كلمات ثم يبني مصفوفة البرمجة الديناميكية (`dp`) لأطول تسلسل مشترك (`LCS`) لإنتاج عناصر `{ type: 'same' | 'del' | 'add', text }`, وتفحص `PF.analyzeSemanticDiff` انزياحات النفي والأرقام والصيغ الملزمة (`shall/must`) عبر تعبيرات نمطية حتمية.

### 3. تكييف ثلاثي الأبعاد للبرمجيات وواجهة التشخيص (`js/immersive/living-book.js`)
تكتشف الدالة البيئة البرمجية (`SwiftShader` / `llvmpipe`)، تضبط `pixelRatio = 1`، وتوقِف دورة الرسم خلال `focus-mode` أو خروج اللوحة عن مجال الرؤية، وتوفّر `window.TURJUMAN_BOOK.getDiagnostics()` التي أعادت في Chromium الحي:
```json
{"webgl":true,"software":true,"fontsReady":true,"pixelRatio":1,"drawCalls":61,"triangles":15206,"geometries":22,"textures":35,"spreadCount":3,"activeSpread":0,"isOpen":true,"openProgress":1,"focusPaused":false}
```

### 4. مكتب ضمان الجودة الآلي (`workbench.js:1175-1228`)
```js
function runDeterministicQa(sourceEn, targetAr) {
  // 1. تطابق الأرقام العربية واللاتينية عبر تحويل [٠-٩] إلى [0-9]
  // 2. كشف الفواصل أو علامات الاستفهام اللاتينية بعد حروف عربية: /[\u0600-\u06FF]\s*[,?]/
  // 3. توازن الأقواس () و [] وعلامات التنصيص «»
  // 4. فحص المسافات المضاعفة / {2,}/ أو المسافة قبل علامة الوقف العربي /\s+[،؛.؟!]/
  // 5. مطابقة اتساق مصطلحات القاموس الشخصي PF.glossary()
}
```
