window.UNIT_DATA = {
  id: 'murphy-13',
  bookId: 'murphy',
  num: 13,
  title: 'حروف الجر والأفعال المركبة: الوحدات ١٢١–١٤٥',
  lede: 'at/in/on ثلاثتها «في» بالعربية — وبينها فرق يقلب المعنى. والأفعال المركبة (phrasal verbs) لا تُفهم من جزأيها.',
  minutes: '١٦ دقيقة', level: 'متقدم', skill: 'مهارة: الجر والفعل المركب',

  hook: {
    en: 'at school / in school / on the school bus',
    caption: 'حروف لا تُترجم حرفياً',
    bad: 'متعلّم ترجم «on time» فقال «<b class="bad">في الوقت</b>»، وترجم «at night» بـ«في الليل» فصارت صيغة غريبة: الصواب «ليلاً».',
    revealTitle: 'ثلاث مجموعات',
    reveal: [
      '<b>الزمن</b>: at + نقطة (at 5, at night)، on + يوم (on Monday)، in + فترة (in July, in the morning) (u121–122). <b>المكان</b>: at نقطة، in داخل، on سطح، to اتجاه (u123–128).',
      '<b>التركيبات الثابتة</b>: noun + preposition (reason for)، adjective + preposition (afraid of)، verb + preposition (depend on, insist on) (u129–136). <b>الأفعال المركبة</b>: go out, take off, look up, put up with — المعنى في المركب لا في الجزأين (u137–145).'
    ],
    note: 'قاعدة الحفظ: حرف الجر جزء من الكلمة؛ لا تترجمه بل تحفظه مع كلمته.'
  },

  idea: [
    '<b>at/on/in + الزمن</b>: نقطة/يوم/فترة (u121).',
    '<b>on time vs in time</b>: في الموعد/قبل فوات الأوان (u122).',
    '<b>at/in/on + المكان</b>: نقطة/داخل/سطح (u123–125).',
    '<b>to/at/in/into/by</b>: الاتجاه والوصول والوسيلة (u126–128).',
    '<b>التركيبات الثابتة</b>: reason for, afraid of, depend on, apologi[z]e for (u129–136).',
    '<b>الأفعال المركبة</b>: in/out, on/off, up/down, away/back — وحذف بعضها قابل للفصل (turn it off) وبعضها لا (look after him) (u137–145).'
  ],

  rules: {
    title: 'القاعدة: احفظ الوحدة لا الحرف',
    items: [
      { q: 'الزمن', a: 'at نقطة، on يوم وتاريخ، in فترة وأشهر وسنوات.', soft: true },
      { q: 'المكان', a: 'at مبنى/نقطة، in داخل مساحة، on سطح أو خط.', soft: true },
      { q: 'المركّب', a: 'تعلم الفعل المركب كوحدة واحدة بمعناه، وسجل هل يقبل الفصل.' }
    ],
    golden: 'القاعدة الذهبية: <b>حرف الجر يُحفظ مع كلمته؛ الفعل المركب يُحفظ كلمة واحدة</b>.'
  },

  compare: {
    title: 'المقارنة: أربعة فروق',
    helper: 'حرف يقلب المعنى',
    items: [
      { en: 'on time', literal: 'في الموعد بالضبط', comm: 'on time ≠ in time', why: 'in time: قبل فوات الأوان.' },
      { en: 'at the station / in the station', literal: 'عند المحطة/داخلها', comm: 'نقطة مقابل داخل', why: 'at للنقطة، in للمساحة.' },
      { en: 'turn it off', literal: 'أطفئه', comm: 'الفصل ممكن', why: 'turn off قابل للفصل: turn the light off.' },
      { en: 'look after him', literal: 'يرعاه', comm: 'لا فصل', why: 'لا يقال look him after.' }
    ]
  },

  practice: {
    title: 'التطبيق: اضبط الجرّ',
    task: 'أكمل: «I’ll meet you ___ Monday ___ 5 p.m. ___ the café. I depend ___ you to be ___ time.»',
    helper: 'at/on/in + depend on + on time.',
    fields: [{ label: 'الفراغات الستة', rows: 2 }],
    model: ['«on Monday at 5 p.m. in the café. I depend on you to be on time» — يوم ← on، ساعة ← at، مكان ← in.'],
    note: 'depend on تركيب ثابت: لا تقبله depend of أو depend from.'
  },

  quiz: [
    { q: '«___ July»:', opts: ['at', 'on', 'in'], answer: 2, why: 'فترة/شهر ← in.' },
    { q: '«___ night»:', opts: ['at', 'in', 'on'], answer: 0, why: 'استثناء ثابت: at night.' },
    { q: '«turn off it»:', opts: ['صحيحة', 'خطأ: turn it off', 'صياغة رسمية'], answer: 1, why: 'الضمير يفصل الفعل المركب.' },
    { q: '«rely ___ him»:', opts: ['of', 'on', 'at'], answer: 1, why: 'تركيب ثابت.' }
  ],

  cards: [
    { label: 'بطاقة مراجعة', q: 'ثلاث مجموعات', a: 'زمن (at/on/in)، مكان (نقطة/داخل/سطح)، وتركيبات ثابتة + أفعال مركبة تُحفظ كوحدة.' }
  ],

  footnote: ['يغطي الوحدات ١٢١–١٤٥ من <b>English Grammar in Use</b>، وبذلك تكتمل تغطية وحداته الـ١٤٥ كلها في هذه المكتبة.'],
  next: 'الوحدات القادمة: بقية فصول الكتب الأخرى.'
};
