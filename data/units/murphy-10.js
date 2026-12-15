window.UNIT_DATA = {
  id: 'murphy-10',
  bookId: 'murphy',
  num: 10,
  title: 'الأسماء والأدوات والكمّ: الوحدات ٦٩–٩١',
  lede: 'معدود أم غير معدود؟ a أم some أم the؟ وبعد الكمّ: of أم لا؟ — ثلاثة أسئلة تحكم هذه المجموعة كلها.',
  minutes: '١٥ دقيقة', level: 'متوسط', skill: 'مهارة: الاسم والأداة',

  hook: {
    en: 'I need a paper. / I need some paper.',
    caption: 'كلمة واحدة ونوعان',
    bad: 'متعلّم قال «<b class="bad">I need papers to write</b>» ليعني ورقة كتابة، فأفهم أنني أريد أوراقاً علمية.',
    reaction: 'paper غير معدود بمعنى الورق (some paper) ومعدود بمعنى جريدة أو بحث (a paper, papers). مثلها: hair, time, work, coffee. والعدد غير المعدود يأخذ some/any/the much ولا يأخذ a ولا many.',
    revealTitle: 'ثلاثة أسئلة',
    reveal: [
      '<b>معدود؟</b> a/an + مفرد، وجمع بـ-s (u69–71). <b>أداة؟</b> أول ذكر ← a/an، ثم معلوم ← the (u72–78)، والجنس والأماكن بلا أداة أو بـthe بحسب قواعد الأسماء (u75–78). <b>الكمّ؟</b> some/any، much/many، والكمّ الكلي مع of: most of the people (u85–91).',
      'وقاعدة of الذهبية: بعد most/both/none/all تأتي of إذا كان الاسم معرَّفاً (most people لكن most of the people).'
    ],
    note: 'العربية لا تفرّق بين a وthe؛ لهذا يخطئ الناطق بها في الأول والتعريف باستمرار.'
  },

  idea: [
    '<b>معدود/غير معدود</b>: water, money, advice لا تُجمع في الإنجليزية (u69–71).',
    '<b>a/an</b>: أول ذكر أو أيّ واحد؛ <b>the</b>: معلوم للسامع (u72–74).',
    '<b>the مع التعابير</b>: the school (المعنى) vs school (الحالة) (u74).',
    '<b>the + صفة</b>: the rich = الفقراء جمعاً (u76).',
    '<b>some/any/no</b>: كمية غير محددة، وany في النفي والسؤال (u85–86).',
    '<b>much/many/quantifiers</b>: غير المعدود much، المعدود many، والكل بـof عند التعريف (u87–91).'
  ],

  rules: {
    title: 'القاعدة: ثلاث خطوات',
    items: [
      { q: 'معدود؟', a: 'لا ← some/much/the بلا جمع؛ نعم ← a/an وجمع.', soft: true },
      { q: 'هل السامع يعرف أيّ؟', a: 'نعم ← the؛ لا ← a/an أو some.', soft: true },
      { q: 'الكمّ بعد التعريف؟', a: 'اسم معرَّف بعد الكمّ ← of (most of the students).' }
    ],
    golden: 'القاعدة الذهبية: <b>الكمّ + of + المعرَّف؛ الكمّ بلا of مع الاسم الجنس</b>.'
  },

  compare: {
    title: 'المقارنة: أربعة فروق',
    helper: 'الأداة تغيّر المعنى',
    items: [
      { en: 'She is at school.', literal: 'تدرس في المدرسة', comm: 'الحالة لا المكان', why: 'بلا أداة: غرض التعليم.' },
      { en: 'She is in the school.', literal: 'هي داخل المبنى', comm: 'مكان مادي', why: 'the + مكان.' },
      { en: 'Most people like tea.', literal: 'معظم الناس', comm: 'الجنس بلا of', why: 'اسم غير معرَّف.' },
      { en: 'Most of the people here know me.', literal: 'معظم الناس هنا', comm: 'مجموعة محددة', why: 'معرَّف ← of.' }
    ]
  },

  practice: {
    title: 'التطبيق: اضبط الاسم والأداة',
    task: 'أكمل: «Could I have (paper)? I need to write (letter). And can you give me (information) about trains?»',
    helper: 'paper هنا = ورق (غير معدود)؛ letter معدود أول ذكر؛ information غير معدود.',
    fields: [{ label: 'الأدوات الثلاث', rows: 2 }],
    model: ['«some paper / a letter / some information» — والمعلومة لا تُجمع في الإنجليزية أبداً.'],
    note: 'خطأ العربي الأشهر: «informations» — لا وجود له.'
  },

  quiz: [
    { q: '«advice»:', opts: ['معدود', 'غير معدود', 'جمع دائماً'], answer: 1, why: 'بلا a وجمع.' },
    { q: '«the rich» تعني:', opts: ['الغني واحد', 'الأغنياء', 'الثراء'], answer: 1, why: 'the + صفة = جمع.' },
    { q: '«most of students»:', opts: ['صحيحة', 'خطأ: most of the students', 'خطأ: most students فقط'], answer: 1, why: 'التعريف يفرض of.' },
    { q: '«a coffee»:', opts: ['خطأ دائماً', 'صحيحة بمعنى فنجان', 'جمع'], answer: 1, why: 'المعدود بالتمثيل.' }
  ],

  cards: [
    { label: 'بطاقة مراجعة', q: 'ثلاثة أسئلة', a: 'معدود؟ أيّ واحد؟ كمّ مع تعريف؟' }
  ],

  footnote: ['يغطي الوحدات ٦٩–٩١ من <b>English Grammar in Use</b>.'],
  next: 'الوحدة التالية: الصفات والظروف وترتيب الكلمات (الوحدات ٩٨–١١٢).'
};
