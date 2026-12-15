window.UNIT_DATA = {
  id: 'rapid-02',
  bookId: 'rapid',
  num: 2,
  title: 'أخطاء المتعلمين العرب المتكررة',
  lede: 'قائمة قصيرة من عشرة أخطاء تظهر في كل صف تقريباً، مرتبة بحسب سببها: نقل مباشر من العربية، أو خلط في الاستعمال الإنجليزي نفسه.',
  minutes: '١٦ دقيقة',
  level: 'مستوى: مبتدئ',
  skill: 'مهارة: تصحيح ذاتي',

  hook: {
    en: '“I am agree with you.”',
    caption: 'جملة معتادة في الصف',
    bad: 'نقلها الطالب من <b class="bad">«أنا أوافقك»</b> كلمة بكلمة.',
    reaction: 'قول «أوافق» فعل في العربية يحتاج مبتدأً وضميراً، و«agree» فعل في الإنجليزية لا يحتاج am. <b>agreement</b> اسم، و<b>agree</b> فعل — والخلط بينهما سبب الخطأ.',
    revealTitle: 'الأخطاء مواضع نقل لا جهل',
    reveal: [
      'معظم هذه الأخطاء ليس نقصاً في المعرفة بل <b>نقل عادة عربية</b> إلى الإنجليزية: تكرار الفاعل، والجملة الاسمية، وحروف الجر، والزمن. ولذلك يُصلحها التدريب على الفرق لا حفظ القاعدة.'
    ],
    note: 'الخطأ المتكرر يكشف نظام لغتك الأولى؛ ولهذا يُقال: تعلم الإنجليزية تعلّماً هو في نصفه وعيٌ بالعربية.'
  },

  idea: [
    '<b>I am agree</b> ← I agree (فعل لا اسم). و<b>I am agree with</b> ← I agree with.',
    '<b>He is discuss</b> ← He is discussing / He discusses؛ الفعل بعد is يكون participial.',
    '<b>My brother he</b> ← My brother (تكرار الفاعل).',
    '<b>I have 20 years</b> ← I am 20 years old (العمر بـ be لا have).',
    '<b>Since/for</b>: since + نقطة زمنية (since 2010)، for + مدة (for ten years).',
    '<b>prepositions</b>: depend on، interested in، married to، arrive at/in — تُحفظ مع الفعل لا منفصلة.',
    '<b>the</b>: لا تُستعمل مع الأسماء العامة: I like books لا the books.',
    '<b>plural</b>: information، advice، furniture بلا s؛ وpeople جمع بلا s.',
    '<b>present perfect</b>: I have lived here for five years (لا I live here since five years).',
    '<b>spelling/pronunciation</b>: comfortable، clothes، island — الحروف لا تنطق كما تُكتب.'
  ],

  rules: {
    title: 'القاعدة: ثلاث خطوات للتصحيح الذاتي',
    items: [
      { q: 'هل ترجمت حرفياً؟', a: 'راجع كل جملة: أي كلمة جاءت من العربية مباشرة؟ ابدأ بها.', soft: true },
      { q: 'هل الفعل في الصورة الصحيحة؟', a: 'افحص: زمن، اتفاق، مساعد. معظم الأخطاء هنا.', soft: true },
      { q: 'هل حرف الجر مع الفعل؟', a: 'احفظ الفعل مع حرفه: depend on، listen to، arrive at؛ لا تترجم الحرف.', soft: true }
    ],
    golden: 'القاعدة الذهبية: <b>صحّح بالنظام لا بالحفظ</b> — كل خطأ له سبب عربي أو إنجليزي، ومن عرف السبب لم يكرره.'
  },

  compare: {
    title: 'المقارنة: ستة أخطاء وتصحيحها',
    helper: 'ما سبب الخطأ؟',
    items: [
      { en: 'I am agree with you.', literal: '', comm: 'I agree with you.', why: 'نقل اسم/فعل: «أوافق» فعل، وagree فعل لا صفة.' },
      { en: 'I have 20 years.', literal: '', comm: 'I am 20 years old.', why: 'العمر في الإنجليزية بـ be؛ «عندي عشرون سنة» عربية.' },
      { en: 'She is discuss the plan.', literal: '', comm: 'She is discussing the plan.', why: 'بعد is يلزم اسم فاعل أو صفة؛ لا مصدر مجرد.' },
      { en: 'I live here since 2015.', literal: '', comm: 'I have lived here since 2015.', why: 'since مع المدة الممتدة إلى الآن يحتاج المضارع التام.' },
      { en: 'He gave me an advice.', literal: '', comm: 'He gave me some advice.', why: 'advice غير معدود؛ لا a ولا s.' },
      { en: 'We discussed about the problem.', literal: '', comm: 'We discussed the problem.', why: 'discuss يتعدى بلا حرف؛ «ناقش في» عربية.' }
    ]
  },

  practice: {
    title: 'التطبيق: خمس جمل',
    task: 'الجمل: «I am interested about history»، «He arrived to Cairo yesterday»، «The informations are useful»، «She married with a doctor»، «I didn’t went».',
    helper: 'صحّح كل جملة واذكر القاعدة في سطر واحد.',
    fields: [
      { label: 'التصحيح', rows: 3 },
      { label: 'القواعد', rows: 3 }
    ],
    model: [
      '<b>التصحيح:</b> I am interested in history. / He arrived in Cairo yesterday. / The information is useful. / She married a doctor. / I didn’t go.',
      '<b>القواعد:</b> interested in لا about؛ arrive in للمدينة؛ information غير معدودة ومفردة؛ marry بلا with؛ بعد didn’t فعل مجرد.'
    ],
    note: 'كل تصحيح هنا يعالج عادة عربية أو خلطاً إنجليزياً؛ مراجعتها أسبوعياً تبني «حسّاً تصحيحياً» يعمل أثناء الكتابة.'
  },

  quiz: [
    {
      q: 'الصواب:',
      opts: ['I am agree with you', 'I agree with you', 'I am agreeing with you دائماً'],
      answer: 1,
      why: 'agree فعل؛ لا حاجة إلى am، والمستمر يغيّر المعنى إلى موافقة لحظية.'
    },
    {
      q: 'العمر بالإنجليزية:',
      opts: ['I have 20 years', 'I am 20 years old', 'My age has 20'],
      answer: 1,
      why: 'العمر يُقال بـ be years old، لا have كما في العربية.'
    },
    {
      q: '«since 2015» يحتاج:',
      opts: ['المضارع البسيط', 'المضارع التام', 'الماضي البسيط دائماً'],
      answer: 1,
      why: 'المدة الممتدة من الماضي إلى الآن تُصاغ بالمضارع التام.'
    },
    {
      q: '«advice»:',
      opts: ['يأخذ a وs', 'غير معدود', 'جمع دائماً'],
      answer: 1,
      why: 'advice وinformation وfurniture غير معدودة في الإنجليزية.'
    },
    {
      q: 'الصواب مع discuss:',
      opts: ['discuss about', 'discuss', 'discuss on'],
      answer: 1,
      why: 'discuss فعل متعدٍ بلا حرف جر؛ «ناقش في» ترجمة حرفية.'
    }
  ],

  cards: [
    { label: 'بطاقة مراجعة', q: 'عشرة أخطاء', a: 'I am agree / I have 20 years / is discuss / since+بسيط / an advice / discuss about / interested about / arrive to / married with / didn’t went. كلها نقل عربي أو خلط صورة.' },
    { label: 'مهمة الأسبوع', q: 'دفتر أخطاء', a: 'افتح صفحة في دفترك بعنوان «أخطائي». كل مرة يصحح لك أحد خطأً، اكتبه مع سببه. راجع الصفحة قبل كل كتابة. بعد شهر ستجد أن الأخطاء تكرر أقل — لأنك توقفت عن نقل العادة.' }
  ],

  footnote: [
    'مبني على قسم الأخطاء الشائعة في <b>مراجعة سريعة لقواعد الإنجليزية</b> (Rapid Review of English Grammar). الأمثلة والشروح من إعداد هذه الوحدة.'
  ],
  next: 'نهاية الكتاب — والانتقال إلى «النحو التقابلي بين الإنجليزية والعربية».'
};
