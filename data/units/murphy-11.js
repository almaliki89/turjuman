window.UNIT_DATA = {
  id: 'murphy-11',
  bookId: 'murphy',
  num: 11,
  title: 'الصفات والظروف وترتيب الكلمات: الوحدات ٩٨–١١٢',
  lede: 'الصفة تصف الاسم وتسبقه، والظرف يصف الفعل ويطارد المكان — والخلط بينهما (good/well) أخطاء المتعلمين العرب الأولى.',
  minutes: '١٤ دقيقة', level: 'متوسط', skill: 'مهارة: الصفة والظرف والترتيب',

  hook: {
    en: 'She sings good. / She sings well.',
    caption: 'صفة في موضع ظرف',
    bad: 'متعلّم قال «<b class="bad">He drives very good</b>» — استعمل الصفة لمكان يحتاج ظرفاً. والعكس: «a well book» بمعنى كتاب جيد.',
    reaction: 'القاعدة النحوية: الظرف يُصنع من الصفة بـ-ly (quick ← quickly) ويصف الفعل أو الصفة أو الظرف. والاستثناءات الشهيرة: well (ظرف good)، fast/hard/late تظرف بلا -ly، وhardly/late معناها مختلف تماماً.',
    revealTitle: 'ثلاثة فصول في واحدة',
    reveal: [
      '<b>الصفات</b>: -ing/-ed (boring/bored: مصدر الإحساس مقابل المتلقّي، u98–99)، وترتيب الصفات قبل الاسم: رأي ← حجم ← عمر ← لون (a nice new house, u99).',
      '<b>الظروف</b>: quick/quickly, well/fast/late/hardly (u100–101)، والفروق الدلالية so/such, enough/too, quite/rather (u102–104).',
      '<b>المقارنة والترتيب</b>: المقارنات الثلاث (u105–108)، وترتيب الجملة: فعل ← مفعول ← مكان ← زمن (u109–111).'
    ],
    note: 'ترتيب الصفات في العربية حراً، وفي الإنجليزية نظام صارم — ومن نقل الترتيب العربي كتب صيغة أجنبية.'
  },

  idea: [
    '<b>-ing/-ed</b>: the film is boring / I am bored (u98).',
    '<b>ترتيب الصفات</b>: opinion + size + age + colour + noun (u99).',
    '<b>quickly/well/fast/hard</b>: الظرف الشاذ (u100–101).',
    '<b>so/such, enough/too</b>: so hot / such a hot day؛ too hot للسلبي (u102–103).',
    '<b>المقارنة</b>: cheaper / more expensive / the most (u105–108).',
    '<b>ترتيب الجملة</b>: فعل + مفعول ثم مكان ثم زمن؛ ولا يفصل الظرفُ الفعلَ عن مفعوله (u109–111).'
  ],

  rules: {
    title: 'القاعدة: ثلاثة أسئلة',
    items: [
      { q: 'ما يصفه الكلمة؟', a: 'اسم ← صفة؛ فعل/صفة/جملة ← ظرف.', soft: true },
      { q: 'هل الظرف شاذ؟', a: 'well, fast, hard, late — احفظها بلا -ly ومعانيها الانقلابية.', soft: true },
      { q: 'أين موضع الظرف؟', a: 'منتصف الجملة مع الأفعال العادية، أو آخرها مع المكان والزمن.' }
    ],
    golden: 'القاعدة الذهبية: <b>لا تضع شيئاً بين الفعل والمفعول المباشر</b>.'
  },

  compare: {
    title: 'المقارنة: أربعة أخطاء شائعة',
    helper: 'الصواب والخطأ جنباً إلى جنب',
    items: [
      { en: 'He speaks English very well.', literal: 'يجيد الإنجليزية', comm: 'well ظرف، لا good', why: 'الظرف يصف الفعل.' },
      { en: 'It’s such a good film.', literal: 'فيلم رائع', comm: 'such + a + صفة + اسم', why: 'so لا تأتي قبل a + اسم مباشرة.' },
      { en: 'I like very much this song.', literal: 'أحب هذه الأغنية كثيراً', comm: 'I like this song very much', why: 'المفعول لا يبتعد عن الفعل.' },
      { en: 'This is the most useful book I have read.', literal: 'أنفع كتاب قرأته', comm: 'مقارنة مطلقة', why: 'the most + صفة طويلة.' }
    ]
  },

  practice: {
    title: 'التطبيق: رتّب وأصحّح',
    task: 'صحّح: «She is a tall beautiful young woman, and she sings very good and drives her car very fastly.»',
    helper: 'ترتيب الصفات + الظرف الشاذ.',
    fields: [{ label: 'الجملة الصحيحة', rows: 2 }],
    model: ['«She is a beautiful tall young woman, and she sings very well and drives very fast» — fast ظرف بلا -ly.'],
    note: 'ترتيب الصفات: opinion (beautiful) ثم size/age (tall young).'
  },

  quiz: [
    { q: 'ظرف good هو:', opts: ['goodly', 'well', 'better'], answer: 1, why: 'الشذوذ.' },
    { q: '«The film was bored»:', opts: ['صحيحة', 'خطأ: boring', 'صحيحة بمعنى آخر'], answer: 1, why: 'المصدر ممل، المتلقي مندفع.' },
    { q: 'المفعول المباشر يقع:', opts: ['بعد الظرف', 'مباشرة بعد الفعل', 'آخر الجملة'], answer: 1, why: 'ترتيب الجملة.' },
    { q: '«too expensive» تعني:', opts: ['غالية جداً (سلبية)', 'غالية جداً (إيجابية)', 'أغلى شيء'], answer: 0, why: 'too للسلبي.' }
  ],

  cards: [
    { label: 'بطاقة مراجعة', q: 'سؤالان', a: 'ما تصفه الكلمة؟ وأين موضعها في الجملة؟' }
  ],

  footnote: ['يغطي الوحدات ٩٨–١١٢ من <b>English Grammar in Use</b>.'],
  next: 'الوحدة التالية: أدوات الربط والفترة الزمنية (الوحدات ١١٣–١٢٠).'
};
