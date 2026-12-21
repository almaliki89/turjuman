# 02. البنية التقنية والهندسية — تُرْجُمان (`Section 03`)

## القسم 03 — البنية التقنية والمعمارية (`Technical Architecture`)

### 1. النموذج المعماري العام
يعتمد **تُرْجُمان** معمارية **تطبيق ساكن متعدد الصفحات دون حزمة تجميع (`Zero-Build Vanilla MPA + Client State`)**:
- **لا يوجد Vite أو Webpack أو Babel أو React أو TypeScript في كود التطبيق الفعلي.**
- كل صفحة من الصفحات الـ 10 عبارة عن ملف HTML مستقل يحمّل:
  1. **سكربت تمهيد فوري مضمّن (`FOUC Prevention Inline Script`)** داخل `<head>` في السطر 8 من كل الصفحات الـ 10، يقرأ فوراً من `localStorage` مفاتيح `mutarjim.prefs.v2` و`mutarjim.theme.v5` و`mutarjim.theme` و`mutarjim.sidebarCollapsed` ويضبط على `<html>` سمات: `data-theme`, `data-font`, `data-leading`, `data-width`, `data-numerals`, `data-bilingual`, `data-density`, `data-motion`, `data-3d` وصنف `sidebar-collapsed` قبل الرسم الأول (`First Paint`).
  2. ملفات الأنماط `atelier.css` + ملف/ملفات CSS الخاصة بالصفحة.
  3. ملفات البيانات كمتغيرات عامة (`window.BOOKS`, `window.BOOK_METHODS`, `window.LINGUISTIC_LAB`, `window.CORPUS_INDEX`, `window.UNIT_DATA`).
  4. المنطق المشترك (`platform.js` ← `window.PF`) ثم الغلاف التفاعلي (`shell.js` ← `window.ATELIER`).
  5. منطق الصفحة المحدد بصيغة `IIFE` (`dashboard.js`, `home.js`, `book.js`, `render-unit.js`, `app.js`, `lab.js`, `workbench.js`, `progress.js`, `glossary.js`, `notebook.js`).
  6. **استثناء ES Module وحيد في الإنتاج:** في `index.html` فقط، يُحمَّل `js/immersive/book-loader.js` عبر `<script type="module" defer>`، والذي يستورد ديناميكياً `living-book.js` و`vendor/three/three.module.js` (إصدار Three.js `REVISION = '187'`).

### 2. هندسة الخادم والتشغيل (`server.js` مقابل `tests/test-server.js`)
| الجانب | الخادم الإنتاجي `server.js` (33 L) | خادم الاختبار `tests/test-server.js` (107 L) |
|---|---|---|
| إطار العمل | Express `^5.2.1` | Express `^5.2.1` |
| المنفذ | `process.env.PORT || 3000` | منفذ عابر (`port: 0`) معزول افتراضياً لتجنب التداخل مع المنفذ `3000` |
| الملفات الساكنة | `express.static(__dirname)` | `express.static(rootDir)` |
| المسارات المجهولة (`404`) | **يُعيد `index.html` بحالة 200** عبر `app.use((req, res) => res.sendFile('index.html'))` (Fallback يشبه SPA) | **يُعيد حالة `HTTP 404` حقيقية** (`404 — Page not found`) للتحقق السلبي في الاختبارات |
| فحص الاعتمادية | `npm run build` و`npm run lint` يقومان بتشغيل `node --check` على ملفات JS فقط (دون bundling) | `npm test` يشغّل `turjuman.test.js` + `browser.test.js` |

### 3. غياب الخادم الخلفي وقواعد البيانات والذكاء الاصطناعي (`Honest Engineering Fact`)
- **Backend APIs:** `Not Implemented` — لا توجد أي نقاط نهاية `API` أو خادم تزامن أو حفظ سحابي.
- **Database & Auth:** `Not Implemented` — كل البيانات التعليمية مضمّنة محلياً كملفات `.js` ساكنة، وكل بيانات المتعلّم محفوظة حصراً في `localStorage` مع أداة تصدير/استيراد JSON يدوي.
- **AI / LLM Features:** `Not Implemented` — جميع أدوات التحليل (محرك الفروق الدلالية `analyzeSemanticDiff`, التصنيف التلقائي للأخطاء `classifyError`, فحص الجودة `runDeterministicQa`, بناء كوكبة المعرفة `buildKnowledgeGraph`, وحساب أبعاد الأداء `performanceDimensions`) هي **خوارزميات حتمية بالكامل (`Deterministic Algorithms`)** تعتمد على البرمجة الديناميكية (`LCS DP`) والتعبيرات النمطية (`Regex`) وقواعد الربط المنهجي المبرمجة مسبقاً.

### 4. التحميل الديناميكي للوحدات الـ 672
في صفحة `unit.html` (`render-unit.js:1761-1778`)، يقرأ التطبيق معرّف الوحدة من `?u=<unitId>` ثم يحقن وسم `<script src="data/units/${unitId}.js">` ديناميكياً في `document.body`. عند اكتمال التحميل (`onload`) يقرأ الكائن العام `window.UNIT_DATA` ويُشغّل دالة `boot()` لتوليد واجهة الدرس التفاعلية ذات المراحل الخمس. أما `unit-02.html` فتُبقي ربطاً مباشراً بملف `data/unit-02.js` + `app.js` كصفحة مستقلة موروثة (`Legacy Standalone Lesson`).

### 5. مخطط المعمارية (`Mermaid Architecture Diagram`)

```mermaid
flowchart TB
    subgraph Browser["المتصفح (RTL Arabic First + LocalStorage)"]
        HeadBoot["Inline Head Boot Script\n(FOUC Prevention: theme, font, motion, 3D)"]
        Shell["shell.js (window.ATELIER)\nSidebar, Topbar, Cmd Palette Ctrl+K, Prefs Modal, Mobile Sheet"]
        CorePF["platform.js (window.PF)\nState, Deterministic Diff/Error/Graph Engines, Backup"]
        LS[("localStorage\n31+ mutarjim.* Keys")]

        subgraph Pages["صفحات الإنتاج الـ 10"]
            Dash["index.html + dashboard.js"]
            Lib["library.html + home.js"]
            BookP["book.html + book.js"]
            UnitP["unit.html + render-unit.js\n(Dynamic <script> loader)"]
            Unit02["unit-02.html + app.js (Legacy)"]
            LabP["lab.html + lab.js (Tools 01-05)"]
            WbP["workbench.html + workbench.js (Tools 06-10)"]
            ObsP["progress.html + progress.js"]
            GlossP["glossary.html + glossary.js"]
            NbP["notebook.html + notebook.js"]
        end

        subgraph Immersive3D["محرك V5 ثلاثي الأبعاد (ES Module)"]
            Loader["js/immersive/book-loader.js"]
            LB["living-book.js\nWebGL Scene, Pointer/Keyboard, Diagnostics"]
            Geo["book-geometry.js\nMorocco Codex, Deformable Pages & Ribbon"]
            Tex["book-textures.js\nProcedural Canvas Gold Foil & Spreads"]
            Three["vendor/three/three.module.js (r187)\n+ RoomEnvironment.js"]
        end

        subgraph StaticData["البيانات المحلية (Window Globals)"]
            Manifest["data/manifest.js (23 Books, 672 Refs)"]
            Methods["data/methods.js (23 BOOK_METHODS)"]
            LabData["data/linguistic-lab.js"]
            CorpusData["data/corpus-index.js (834 Entries)"]
            UnitsDir["data/units/*.js (672 Files)"]
        end
    end

    Server["Express Static Server (server.js :3000)\nZero API Routes · Zero DB · Zero CDN"]

    Server --> Pages
    HeadBoot --> Pages
    CorePF <--> LS
    StaticData --> CorePF
    StaticData --> Pages
    CorePF --> Shell
    CorePF --> Pages
    Dash --> Loader
    Loader --> LB
    LB --> Geo
    LB --> Tex
    LB --> Three
    UnitP -. "Dynamic <script>" .-> UnitsDir
```
