# 05. منظومة الحركة والكتاب ثلاثي الأبعاد — تُرْجُمان (`Section 07`)

## القسم 07 — نظام الحركة والكتاب التفاعلي (`Motion & 3D Architecture`)

### 1. معمارية الحركة والتفاعلات الدقيقة (`CSS Motion Tokens`)
تعرف `atelier.css:113-119` توقيتات الحركة المعمارية الرصينة:
- `--ease-standard: cubic-bezier(0.22, 1, 0.36, 1)`
- `--ease-soft: cubic-bezier(0.16, 1, 0.3, 1)`
- `--ease-emphasis: cubic-bezier(0.65, 0, 0.35, 1)`
- السرعات: `--dur-fast: 140ms`, `--dur-med: 240ms`, `--dur-panel: 340ms`.
- الحركة الوحيدة المسجّلة عبر `@keyframes` هي `@keyframes atModalIn` (انبثاق شفاف مع إزاحة `6px` عمودياً لمدة `140–150ms`) لحوار النوافذ المنبثقة والدرج السفلي.
- **حركات CSS التفاعلية في الصفحات:**
  - إمالة مجسمة طفيفة على أغلفة الكتب في المكتبة عند التحويم: `transform: perspective(640px) translateY(-3px) rotateY(-5deg)` (`library.css:208`).
  - انزلاق كعوب المجلدات لأعلى عند الاختيار أو التحويم في وضع الرف (`shelf-spine`).
  - دوران علامة `+` بزاوية `45deg` في تفاصيل منهج الكتاب (`details[open]`).
- **احترام تقليل الحركة (`Reduced/Static Motion`):**
  - سواء عبر تفضيل النظام `@media (prefers-reduced-motion: reduce)` أو عبر تفضيل المنصة اليدوي `data-motion="reduced" | "static"`, تُعطّل كافة انتقالات CSS وanimation وتُثبّت حركات التكوين ثلاثي الأبعاد.

---

### 2. تجربة التوقيع V5: المخطوط ثلاثي الأبعاد (`js/immersive/`)

> **الحالة:** `Implemented` & `Verified` في متصفح Chromium حقيقي (`webgl: true, software: true, triangles: 12,518–15,206`).

#### أ. سلسلة التحميل والتحقق (`js/immersive/book-loader.js` — 152 L)
1. يفحص `data-3d="off"` و`WebGL` ووضع `prefers-reduced-motion` عند إقلاع `index.html`.
2. يدعم أزرار التحكم المصاحبة في DOM (`فتح المخطوط` / `تقليب صفحة` / `إعادة الزاوية` + النقر أو Enter/Space على `#livingBookMount`).
3. إن تعذر تهيئة WebGL أو أُغلق التفضيل الثلاثي الأبعاد (`experience3d: 'off'`)، يفعّل `.living-book-stage.is-fallback` لإظهار `#livingBookFallback` المصنوع من جلد وعنوان ذهبي بـ CSS، ويوفر أيضاً مستشعراً للتبديل الحي الفوري عند تغيير إعداد `turjuman:prefs`.

#### ب. الهندسة الإجرائية للمخطوط (`js/immersive/book-geometry.js` — 313 L)
مخطوط مكتبي عربي الاتجاه **RTL** (العمود الفقري على اليمين `+X`, الغلاف الأمامي يفتح لليمين/للخارج كما في الكتب العربية):
- **الأبعاد الأساسية:** العرض `BOOK_W = 2.18`, الارتفاع `BOOK_H = 2.98`, سُمك كتلة الأوراق `PAGES_T = 0.36`, سُمك الغلاف `COVER_T = 0.052`, بروز الهامش `OVERHANG = 0.055`, تقسيم تقليب الصفحات `32 × 18` رأساً قابلاً للتشوه.
- **مجموعة الغلاف الأمامي والخلفي (`Leather Covers`):** جلد مغربي زمردي داكن (`#0B3429`) بخريطة خشونة وتضاريس إجرائية، إطار مذهب مجوف، وزخارف ركنية مذهبة (`brass corner bosses`) مع مسامير بارزة مقبّبة (`domed rivets`).
- **الكعب الدائري والضُلوع (`Rounded Spine + 5 Ribs`):** كعب نصفي أسطواني يضم **5 ضلوع بارزة مذهبة (`raised brass ribs`)**.
- **الورق والشريط الدال (`Page Block + 3 Turning Leaves + Silk Ribbon`):**
  - كتلة أوراق عاجية دافئة متدرجة الحواف.
  - **3 أزواج صفحات قابلة للانحناء لحظياً** عبر `deformPagePair()` تحاكي انحناء الورقة فيزيائياً وتقوّسها عند التقليب، تعرض 3 فواصل ثنائية اللغة (`SPREAD_CONTENT`: صفحة عربية RTL يميناً وصفحة إنجليزية LTR يساراً).
  - **فاصل قماشي أرجواني (`Fabric Bookmark Ribbon`)** متعدد المقاطع يتشوه بسلاسة (`deformRibbon()`) مع انفتاح الغلاف وحركة التنفس الخفيفة للكتاب.
- **المواد والبيئة (`PBR Materials`):** `THREE.MeshPhysicalMaterial` + إضاءة تصويرية متوازنة (`Key + Fill + Rim Lights`) وبيئة انعكاس استوديوية مصنوعة عبر `PMREMGenerator` و`RoomEnvironment` (`vendor/three/RoomEnvironment.js`), مع ظل تلامسي ناعم وقاعدة دائرة بوصلة (`Compass Ring`).

#### ج. الأنسجة والطباعة الذهبية (`js/immersive/book-textures.js` — 991 L)
- ترسم لوحة الغلاف إجرائياً بدقة `Canvas 2D` مع نقوش هندسية إسلامية دائرية، اسم **«تُرْجُمان — المخطوط الحيّ»**، شعار **«من اللفظ إلى المعنى.»** مع لمعة `Gold Foil` وإعادة توليد تلقائية للنسيج فور جاهزية خطوط الويب (`document.fonts.ready`).
- ترسم 6 صفحات ثنائية اللغة (3 صفحات عربية RTL + 3 صفحات إنجليزية LTR) بتخطيط ورقي دافئ وأرقام صفحات وخطوط إرشادية.

#### د. محرك المشهد والأداء التكيّفي (`js/immersive/living-book.js` — 1,110 L)
- يدير حلقة التصيير، دوران المؤشر الناعم (`Pointer Drag + Parallax`)، فتح/إغلاق الغلاف (`toggleOpen`), تقليب الصفحات (`nextSpread`), وإعادة الزاوية (`resetView`).
- **التكيّف مع التصيير البرمجي (`Software WebGL / SwiftShader Adaptation`):** يكتشف `SwiftShader` / `llvmpipe` تلقائياً، يضبط `pixelRatio = 1`, يقلّل تعقيد الظلال/الانعكاسات عند اللزوم، يستخدم مزامنة `fenceSync` ويوقف حلقة الرسم تلقائياً أثناء `focus-mode` أو عند خروج اللوحة عن نطاق الرؤية أو خمول الحركة الساكنة (`static`).
- يعرض واجهة برمجية تشخيصية موثّقة: `window.TURJUMAN_BOOK` بدوال `toggleOpen()`, `nextSpread()`, `resetView()`, `getDiagnostics()`, وقد أُثبتت قيمتها الفعلية في الاختبار الحي: `{ webgl: true, software: true, fontsReady: true, pixelRatio: 1, drawCalls: 55..61, triangles: 12518..15206, geometries: 16..22, textures: 30..35, spreadCount: 3, isOpen: false/true }`.
