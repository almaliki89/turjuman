# 04. الحمض النووي البصري والطباعي والاستجابة — تُرْجُمان (`Sections 05, 06, 13`)

## القسم 05 — الحمض النووي البصري (`Visual & Design DNA V5`)

### 1. الهوية اللونية الكاملة عبر المظاهر الثلاثة (`atelier.css:21-234`)
اعتمد الإصدار V5 (`المخطوط الحيّ`) نظام **ثلاثة مظاهر متكاملة** بديلاً عن الثنائية البحتة في المرحلة VI.2:

| المتغير (`CSS Variable`) | الليل الزمردي (`dark` - الافتراضي) | المخطوط العاجي (`light`) | الورق الأكاديمي (`reading`) | الوظيفة البصرية |
|---|---|---|---|---|
| `--bg` | `#0B1411` | `#F7F5EF` | `#F3EEE2` | الخلفية الرئيسية للوحة العمل |
| `--bg-secondary` | `#0F1A16` | `#F1EDE3` | `#EAE2D1` | خلفية الشريط الجانبي والبطاقات المسطحة |
| `--surface` | `#111F1A` | `#FFFEFA` | `#FAF6EC` | سطح العناصر التفاعلية والأزرار الثانوية |
| `--surface-muted` | `#172720` | `#EAE5D8` | `#E4DAC4` | مسارات التقدم والأسطح الهامشية |
| `--surface-elevated` | `#192A23` | `#FFFFFF` | `#FCF9F2` | الطبقات المرفوعة |
| `--ink` | `#F0EBDD` | `#172E27` | `#1C2621` | حبر العناوين والنصوص الأعلى تبايناً |
| `--body` | `#C9D3CA` | `#2C433B` | `#323F38` | حبر المتن الفقري |
| `--muted` | `#98AAA0` | `#53675D` | `#536058` | التسميات والمعلومات الوصفية الثانوية |
| `--stone` | `#899D92` | `#5B6E64` | `#5D6860` | الفواصل والأيقونات الخافتة |
| `--line` | `#24372E` | `#E3E1D7` | `#DBD2BE` | خطوط الشبكة والحدود الفاصلة |
| `--line-control` | `#527062` | `#6C746B` | `#6E6A5C` | حدود أزرار التحكم (تباين ≥ 3:1 لـ WCAG 2.2) |
| `--line-strong` | `#395246` | `#172E27` | `#23302A` | الحدود المعمارية الغليظة للعناوين والأقسام |
| `--accent` | `#D1AE70` (ذهب عتيق) | `#103E34` (زمردي عميق) | `#103E34` | اللون التفاعلي الأول وأزرار CTA |
| `--accent-hover` | `#E0C188` | `#082C25` | `#082C25` | حالة التحويم على الأزرار الرئيسية |
| `--accent-ink` | `#0B1411` | `#F7F5EF` | `#FAF6EC` | النص فوق خلفية `--accent` |
| `--accent-text` | `#D1AE70` | `#103E34` | `#103E34` | النصوص المميّزة باللون الأساسي |
| `--accent-2` | `#8FC5A5` (نعناع زمردي) | `#87672F` (برونز دافئ) | `#7E5E27` | اللون الثانوي المتناقض (`Secondary Accent`) |
| `--good` | `#6CC492` | `#286143` | `#255C3E` | حالة الصواب والإتقان (`Pass`) |
| `--bad` | `#E07D71` | `#99392F` | `#96362C` | حالة الخطأ والحرفية المرفوضة (`Fail`) |
| `--warn` | `#D9AE5B` | `#7D581B` | `#7A5416` | حالة التنبيه والمراجعة (`Warn`) |
| `--specimen-bg` | `#0D1814` | `#0E231D` | `#132A23` | خلفية لوحات العيّنات والبطاقة المستأنَفة (تظل زمردية داكنة لإبراز الشواهد حتى في النهار!) |

### 2. قواعد الهندسة المعمارية (`Architectural Geometry & Anti-AI-Slop`)
- **انضباط انعدام الكبسولات (`Zero-Pill Discipline`):** محظور تماماً استخدام `border-radius: 999px` (يُختبر آلياً في `tests/turjuman.test.js:366`). قيم نصف القطر في `atelier.css:96-98` صارمة وصغيرة: `--radius-sm: 2px`, `--radius-md: 2px`, `--radius-lg: 4px`, أو `0` في الجداول والألسنة والتبويبات.
- **التكوين التحريري المفتوح (`Unboxed Editorial Sections`):** تجنب تغليف أقسام `index.html` و`progress.html` بصناديق متطابقة (`tests/turjuman.test.js:383-387` تمنع `.dash-panel` فيهما)، والاعتماد على خطوط علوية سميكة (`border-top: 1px solid var(--line-strong)`), فهارس أحادية المسافة (`.ed-idx` مثل `01`, `02`), وجداول دفترية (`.ed-ledger`, `.ed-row`).
- **انعدام `backdrop-filter`:** `0` استخدام فعلي لـ `backdrop-filter` عبر كامل الـ 9,938 سطر CSS لضمان سلاسة WebGL ووضوح التباين.

---

## القسم 06 — الحمض النووي الطباعي (`Typography DNA`)

### 1. عائلات الخطوط المحلية بالكامل (`Offline Fonts in fonts/`)
تستورد `atelier.css:1-15` الخطوط محلياً بصيغ `.woff2` و`.woff`:
- **العربي والعناوين (`--font-sans`, `--font-display`):** `"IBM Plex Sans Arabic", system-ui, sans-serif` (الأوزان `400, 500, 600, 700` للمجموعتين `arabic` و`latin`).
- **الإنجليزي والشواهد (`--font-latin`, `--font-serif`):** `"Source Serif 4", Georgia, serif` (الأوزان `400`, `600`, `400 italic`).
- **الأرقام والرموز البرمجية (`--font-mono`):** `"IBM Plex Mono", ui-monospace, monospace` (الأوزان `400, 500, 600, 700`).
- **ملاحظة جرد:** ملفا `fonts/space-grotesk-latin-500.css` و`700.css` موجودان في المجلد ولكنهما **غير مستوردين** في `atelier.css`.

### 2. قواعد الطباعة العربية المُلزمة
- **`letter-spacing: 0;` صارم** على `body` و`h1..h4` وجميع عناوين الصفحات (مفحوص آلياً في `turjuman.test.js:371-380`) لمنع تقطيع الحروف العربية المتصلة.
- **عزل النصوص الإنجليزية:** `.en-text, [dir="ltr"]` تفرض `direction: ltr; unicode-bidi: isolate; font-family: var(--font-latin); letter-spacing: -0.005em;`.
- **تخصيص الطباعة الحي (`Live Personalization Attributes` على `<html>`):**
  - `data-font`: `sm` (`15px / 1.72`), `md` (`16.5px / 1.84`), `lg` (`18.5px / 1.94`), `xl` (`20.5px / 2.04`).
  - `data-leading`: `tight` (`1.64`), `editorial` (`1.86`), `spacious` (`2.08`).
  - `data-width`: `narrow` (`680px`), `standard` (`840px`), `wide` (`1020px`).
  - `data-density`: `airy` (`--pad-card: 26px`), `balanced` (`20px`), `compact` (`14px`).
  - `data-numerals`: تبديل لحظي بين الأرقام العربية المشرقية (`٠١٢٣`) واللاتينية (`0123`) عبر `PF.arNum()` و`PF.syncPageNumerals()`.
  - `data-bilingual`: `stacked` (متتابع) أو `parallel` (عمودان جنباً إلى جنب `1fr 1fr` للشواهد في المختبر والدرس والطباعة).

---

## القسم 13 — معمارية الاستجابة (`Responsive & Mobile Architecture`)

### 1. نقاط التوقف الفعلية (`Verified CSS Breakpoints`)
- **`atelier.css`:** `@media (max-width: 1023px)` (التحول من الشريط الجانبي الثابت `264px` إلى الشريط السفلي `at-bottom-nav`), `@media (max-width: 900px) and (max-height: 500px)` (تصغير شريط التنقل للشاشات العرضية المنخفضة), `@media (max-width: 640px)`, `@media (max-width: 600px)`, `@media (prefers-reduced-motion: reduce)`.
- **`platform.css`:** `1040px`, `960px`, `780px`, `680px`, `480px`.
- **`library.css`:** `min-width: 680px`, `min-width: 820px`, `max-width: 980px`, `860px`, `780px`, `760px`, `480px`.
- **`styles.css`:** `min-width: 680px`, `min-width: 780px`, `max-width: 720px`, `640px`.
- **`lab-workbench.css`:** `960px`, `600px`.

### 2. سلوك الجوال (`<= 1023px`) وإتاحة اللمس
- إخفاء `.at-sidebar` وإظهار شعار `.at-mob-brand` في Topbar وتعديل هامش `.at-workspace` إلى `0` مع حشوة سفلية تحترم `env(safe-area-inset-bottom, 0)`.
- **شريط التنقل السفلي الخماسي (`.at-bottom-nav`):** `grid-template-columns: repeat(5, minmax(0, 1fr))` يضم 4 مسارات أساسية (`لوحتي`, `المكتبة`, `المختبر`, `المحترف`) + زر `#mobMoreBtn` (`المزيد`) مع نقطة مؤشر `.at-bnav-dot` إذا كان المستخدم على أحد المسارات الثانوية (`تقدّمي`, `قاموسي`, `دفتر الأخطاء`).
- **درج المزيد (`#atMobSheet`):** نافذة سفلية (`role="dialog" aria-modal="true"`) تحتوي عزل خلفية كامل (`inert` + `aria-hidden="true"` على الشريط الجانبي والورشة والشريط السفلي)، فخ تركيز دوري (`Tab` / `Shift+Tab`), قفل تمرير مع استعادة أنماط الصفحة الأصلية عند الإغلاق، ومفاتيح سريعة لـ `Ctrl+K` ومختبر الطباعة.
- في الفحص الحي على عرض **`390×844`** (`09-mobile-390.png`)، ثبَت `scrollWidth === 390` (صفر تمرير أفقي)، وعمل المشهد ثلاثي الأبعاد (`webgl: true`) أسفل أزرار الافتتاحية بسلاسة تامة.
