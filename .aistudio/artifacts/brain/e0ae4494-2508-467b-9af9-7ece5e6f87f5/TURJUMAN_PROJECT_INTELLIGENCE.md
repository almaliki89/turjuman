# التقرير الاستخباراتي الشامل لمشروع تُرْجُمان (`TURJUMAN — COMPLETE PROJECT INTELLIGENCE REPORT`)

> **النطاق:** فحص تحليلي وتوثيقي صرف بدون أي تعديل على ملفات المشروع (`Zero-Mutation Audit`).  
> **الهدف:** نقل الصورة الهندسية والبصرية والتربوية الحقيقية الكاملة لمشروع **تُرْجُمان (`Turjuman V5`)** كما هو موجود فعلياً على القرص وفي المتصفح الحي، ليكون مرجعاً مباشراً لنموذج ذكاء اصطناعي آخر (ChatGPT) في التخطيط الإبداعي والتصميمي والهندسي المتقدم.

---

## بطاقة التحقق السريعة (`Executive Fact Sheet`)
- **الهوية الفعلية:** `تُرْجُمان — المخطوط الحيّ | The Translator's Atelier` («من اللفظ إلى المعنى.»)
- **البنية:** 10 صفحات HTML سكنية-غلاف + Vanilla JS (`IIFEs`) + ES Module لـ WebGL (`Three.js r187`) + Express `^5.2.1` على المنفذ `3000` + `localStorage` (`Zero Backend / Zero DB / Zero AI / Zero CDN`).
- **الحجم التعليمي الفعلي المحقّق:** **23 مرجعاً** · **13 ميداناً** · **581 فصلاً** · **672 وحدة تفاعلية جاهزة 100%** · **2,988 مثال مقارنة** · **3,232 سؤال اختبار** · **1,238 بطاقة تثبيت** · **834 شاهد مدوّنة متوازية** · **23 منهج كتاب** · **10 أدوات مختبر ومحترف متكاملة**.
- **نتيجة الفحص الآلي والتشغيل الحي:** `npm run build` ناجح · `npm run lint` ناجح · `turjuman.test.js` (`9/9 Pass`) · فحص Chromium الحي على `1440×900` و`390×844` سجّل `0` أخطاء Console و`0` تمرير أفقي مع تأكيد عمل الـ 3D Codex.

---

## فهرس التقارير التفصيلية (الأقسام 01 – 21)

| الملف | الأقسام المغطاة | الوصف المختصر |
|---|---|---|
| [01_PROJECT_OVERVIEW.md](./01_PROJECT_OVERVIEW.md) | القسمان `01` و`02` | هوية المشروع، الفروقات مع التوثيق القديم (`README`/`DESIGN`), والجرد الدقيق لجميع المجلدات والملفات والأحجام. |
| [02_TECHNICAL_ARCHITECTURE.md](./02_TECHNICAL_ARCHITECTURE.md) | القسم `03` | البنية التقنية، سكربت منع FOUC، Express مقابل `test-server.js`، غياب AI/DB، التحميل الديناميكي للوحدات، ومخطط Mermaid. |
| [03_PAGES_AND_FEATURES.md](./03_PAGES_AND_FEATURES.md) | القسم `04` | تحليل تفصيلي لجميع الصفحات الـ 10 (`index` حتى `notebook` + `unit-02`) وتوثيق عزلة `/design-explorations/`. |
| [04_VISUAL_DNA.md](./04_VISUAL_DNA.md) | الأقسام `05`, `06`, `13` | جميع متغيرات الألوان عبر الثيمات الثلاثة (`dark`/`light`/`reading`)، الطباعة المحلية، قواعد RTL/LTR، ونقاط الاستجابة للجوال. |
| [05_MOTION_AND_INTERACTIONS.md](./05_MOTION_AND_INTERACTIONS.md) | القسم `07` | توقيتات الحركة وتقليلها، وشرح مفصّل لهندسة المخطوط ثلاثي الأبعاد V5 (`book-loader`, `book-geometry`, `book-textures`, `living-book`) + البديل `#livingBookFallback`. |
| [06_EDUCATIONAL_SYSTEM.md](./06_EDUCATIONAL_SYSTEM.md) | القسمان `09`, `10` | الأرقام المجمعة للمنهج عبر الـ 672 وحدة، فلسفة الـ 23 كتاباً، والـ 19+ محركاً تفاعلياً حتمياً دون AI. |
| [07_DATA_AND_STORAGE.md](./07_DATA_AND_STORAGE.md) | القسم `11` | جرد الـ 31+ مفتاح `localStorage`، آلية النسخ الاحتياطي والاسترداد، وثغرتا `mutarjim.progress.*` ومفاتيح V5 غير المستعملة. |
| [08_COMPONENT_MAP.md](./08_COMPONENT_MAP.md) | الأقسام `12`, `14`, `19` | خريطة الوظائف في كل ملف JS، جرد الخطوط والشعارات والأصول غير المستخدمة (`src/assets/images/`), ومقتطفات شيفرة موثّقة. |
| [09_USER_JOURNEYS.md](./09_USER_JOURNEYS.md) | القسم `08` | رحلات المتعلّم الأربع عبر المنصة ومخطط تدفق Mermaid تفاعلي. |
| [10_VISUAL_WIREFRAMES.md](./10_VISUAL_WIREFRAMES.md) | القسمان `17`, `18` | رسوم ASCII لتخطيطات سطح المكتب والجوال والدرس، وفهرس الـ 15 لقطة حية الملتقطة في Chromium. |
| [11_FEATURE_MATRIX.md](./11_FEATURE_MATRIX.md) | الأقسام `15`, `16`, `20` | جدول التصنيف الصارم للميزات، تحليل فجوة العلامة بين Phase VI وV5، والجدول الثلاثي للتحقق (`Verified / Runtime / Unknown`). |
| [12_CHATGPT_HANDOFF.md](./12_CHATGPT_HANDOFF.md) | القسم `21` | مذكرة الإحاطة الهندسية والتصميمية المباشرة الجاهزة لنقلها إلى ChatGPT. |
| [TURJUMAN_CONTEXT.json](./TURJUMAN_CONTEXT.json) | البيانات المهيكلة | ملف JSON آلي شامل ومطابق للمخطط المطلوب للدمج في أي موجه ذكي. |
