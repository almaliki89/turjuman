window.UNIT_DATA = {
  id: 'rapid-07',
  bookId: 'rapid',
  num: 7,
  title: 'المصادر و-ing والمقارنة: الدروس ١٣–١٦',
  lede: 'الفرق بين to + فعل و-ing ليس شكلياً: غيّر المعنى. والمقارنة الثلاثية لها مواضع ثابتة.',
  minutes: '١٤ دقيقة',
  level: 'متوسط',
  skill: 'مهارة: الصيغ الفعلية والمقارنة',

  hook: {
    en: '“I stopped to smoke” ≠ “I stopped smoking”',
    caption: 'حرف واحد يقلب المعنى',
    bad: 'مترجم كتب الاثنين: «توقف عن التدخين» — فدمج معنيين مختلفين.',
    reaction: 'الأولى: توقف (لشيء) حتى يدخّن. والثانية: توقف عن التدخين (أقلع). المصدر يفيد الغرض، و-ing يفيد الاستمرار أو الفعل نفسه.',
    revealTitle: 'أربعة دروس',
    reveal: [
      'المصادر (درس ١٣)، وأنماط السؤال بhow (درس ١٤)، و-ing forms (درس ١٥)، والمقارنة (درس ١٦).',
      'والقاعدة الجامعة: <b>to + فعل غرض، و-ing فعل أو استمرار — لا تُسوِّ بينهما</b>.'
    ],
    note: 'remember/forget/try/stop تتبدل دلالتها بحسب الصيغة التالية.'
  },

  idea: [
    '<b>المصدر</b>: غرض (to buy)، تتمة (want to go)، فاعل صوري (It is easy to learn).',
    '<b>-ing</b>: فعل جاري، موضوع (Smoking is bad)، بعد حروف الجر (before leaving).',
    '<b>الأفعال الحاكمة</b>: stop/remember/forget/try/like تتبدل دلالتها.',
    '<b>how</b>: how long مدة، how often تكرار، how far مسافة، how much كمية.',
    '<b>المقارنة</b>: as…as تساوي؛ -er than تفاضل؛ the most تفوّق على الثلاثة فأكثر.',
    '<b>الشاذ</b>: good/better/best، bad/worse/worst.'
  ],

  rules: {
    title: 'القاعدة: ثلاث خطوات',
    items: [
      { q: 'اسأل: غرض أم فعل؟', a: 'غرض ← to + فعل؛ استمرار أو موضوع ← -ing.', soft: true },
      { q: 'افحص الفعل الحاكم', a: 'stop/remember/try تتبدل؛ احفظ أزواجها.', soft: false },
      { q: 'قِس بالمقارنة', a: 'تساوي as…as، تفاضل -er/than، تفوّق the most.', soft: false }
    ],
    golden: 'القاعدة الذهبية: <b>الصيغة دلالة</b>.'
  },

  compare: {
    title: 'المقارنة: ثلاث نقلات',
    helper: 'الصيغة تغير المعنى',
    items: [
      { en: '“I remembered to lock the door.”', literal: 'تذكرت أن أقفل الباب', comm: 'تذكّرت أن أقفل، فقفلت', why: 'to + فعل: فعل الذاكرة ثم التنفيذ.' },
      { en: '“I remember locking the door.”', literal: 'أتذكر أنني أقفل الباب', comm: 'أتذكر أنني قفلت الباب', why: '-ing: ذكرى حدث وقع.' },
      { en: '“as tall as his brother”', literal: 'طويل مثل أخيه', comm: 'بطول أخيه تماماً', why: 'التساوي يُنقل بـ«طول» أو «مثل» بلا تفاضل.' }
    ]
  },

  practice: {
    title: 'التطبيق: ثلاثة أزواج',
    task: 'اكتب جملة عربية لكل صيغة: «I forgot to call» و«I forgot calling»، ثم «as fast as» و«faster than».',
    helper: 'الأولى لم تحدث؛ والثانية حدثت.',
    fields: [{ label: 'الجمل', rows: 4 }],
    model: [
      '«نسيت أن أتصل» (لم يحدث) / «نسيتُ أنني اتصلت» (حدث). «سريع مثل أخيه» / «أسرع من أخيه».'
    ],
    note: 'الفرق بين النسيانِ عن الفعل والنسيانِ عن الذكرى هو الفرق بين to و-ing.'
  },

  quiz: [
    { q: '“stop to smoke”:', opts: ['أقلع عن التدخين', 'توقفت لكي أدخن', 'بلا فرق'], answer: 1, why: 'المصدر غرض.' },
    { q: '“remember + -ing”:', opts: ['ذكرى حدث', 'فعل لم يحدث', 'أمر'], answer: 0, why: 'ذكرى.' },
    { q: 'المقارنة على ثلاثة:', opts: ['-er than', 'the most', 'as…as'], answer: 1, why: 'التفوّق.' },
    { q: '“how often”:', opts: ['مدة', 'تكرار', 'مسافة'], answer: 1, why: 'التكرار.' }
  ],

  cards: [
    { label: 'بطاقة مراجعة', q: 'صيغ', a: 'to غرض، -ing فعل/موضوع؛ والحاكم stop/remember/try يبدل الدلالة. والمقارنة ثلاثة مستويات.' }
  ],

  footnote: ['مبني على الدروس ١٣–١٦ (The Uses of Infinitives; Question and Answer Patterns with HOW; The Uses of Ing-Forms; Forms and Patterns for Comparison) من <b>Rapid Review of English Grammar</b>؛ والأمثلة من إعداد هذه الوحدة.'],
  deep: [
    { title: 'المصادر بعد الأفعال والصفات', text: 'to + مصدر تأتي بعد أفعال الرغبة والقرار (want, hope, decide, promise) وبعد الصفات (glad to, easy to)، وبعد مفعول (ask someone to do). العربية تقابلها بالمصدر الصريح «أن يفعل» أو بالفعل المباشر: «decided to leave» → «قرّر أن يرحل». والخطأ الشائع وضع -ing بعد want، أو to بعد enjoy.' },
    { title: 'صيغ السؤال HOW', text: 'how long للمدة، how far للمسافة، how often للتكرار، how much للكمية غير المعدودة، how many للعدد. العربية تسأل بـ«كم» و«إلى أي مدى» و«كم مرة»، لكنها تحتاج تمييزاً: «كم تستغرق؟» للمدة، «كم تبعد؟» للمسافة، «كم مرة؟» للتكرار.' },
    { title: 'صيغ -ing', text: '-ing تأتي بعد حروف الجر بلا استثناء (before leaving, interested in learning)، وبعد أفعال (enjoy, avoid, mind, finish)، وكاسم في موقع الفاعل (Swimming is fun). العربية تقابلها بالمصدر «السباحة» أو «أن يسبح» أو بجملة فعلية بحسب الموقع. والقاعدة: بعد حرف الجر لا مصدر بـto.' },
    { title: 'المقارنة والتفضيل', text: 'الصفة القصيرة تأخذ -er والطويلة more، والتفضيل the -est أو the most، والمساواة as ... as. العربية تقابلها بـ«أكبر/أكثر» و«أكبر من» و«كـ...». والخطأ المتكرر: المقارنة المزدوجة (more better) ومقارنة ما لا يقارن (unique).' }
  ],

  next: 'الوحدة التالية: التبعية والتسبّب والشرط والمبني للمجهول والأزمنة التامة.'
};
