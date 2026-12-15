window.UNIT_DATA = {
  id: 'murphy-12',
  bookId: 'murphy',
  num: 12,
  title: 'أدوات الربط والشروط: الوحدات ١١٣–١٢٠',
  lede: 'although, in spite of, unless, as long as, in case, for/during/while, by/until — سبع أدوات يفرّق بينها المعنى لا القاعدة.',
  minutes: '١٤ دقيقة', level: 'متوسط', skill: 'مهارة: أدوات الربط',

  hook: {
    en: 'Although it was raining, we went out. / In spite of the rain, we went out.',
    caption: 'معنى واحد وبنية مختلفة',
    bad: 'متعلّم كتب: «<b class="bad">Although the rain, we went out</b>» — although تأخذ جملة كاملة، وحرف الجر يأخذ اسماً.',
    reaction: 'أدوات الربط نوعان: من تأخذ جملة (although, unless, as long as, in case) ومن تأخذ اسماً أو -ing (in spite of, despite, during). وخلط النوعين أشهر خطأ في هذه المجموعة.',
    revealTitle: 'ثلاث علاقات',
    reveal: [
      '<b>التضاد</b>: although/though + جملة، لكن despite/in spite of + اسم أو -ing (u113). <b>الشرط السلبي</b>: unless = if…not (u115)، وin case = تحوطاً من (u114). <b>الزمن والمدة</b>: for مدة، during خلال، while جملة متوازية (u119)، وby = قبل نقطة، until = حتى نقطة (u120).',
      'وas تعدد: حين = بينما، وسبب = لأن (u116)، وlike = مثل (شبه)، وas = بوصفه (u117–118).'
    ],
    note: 'unless لا تأتي بنفي بعدها: «unless you don’t…» خطأ مزدوج.'
  },

  idea: [
    '<b>although/though + جملة</b>؛ despite/in spite of + اسم أو -ing (u113).',
    '<b>in case</b>: احتياطاً لشيء قد يقع (u114).',
    '<b>unless</b>: إن لم (u115)؛ as long as/provided: بشرط أن (u115).',
    '<b>as</b>: بينما/لأن/بما أن (u116)؛ like vs as (u117–118).',
    '<b>for/during/while</b>: مدة/خلال/أثناء جملة (u119).',
    '<b>by/until</b>: قبل نقطة زمنية/إلى نقطة زمنية (u120).'
  ],

  rules: {
    title: 'القاعدة: صنّف الأداة',
    items: [
      { q: 'جملة أم اسم؟', a: 'although/as/unless/while ← جملة؛ despite/during ← اسم أو -ing.', soft: true },
      { q: 'ما العلاقة؟', a: 'تضاد، شرط، سبب، توازٍ، مدة — لكل علاقة أدواتها.', soft: true },
      { q: 'اختبر بالنفي', a: 'unless = if not: لا تضع نفيين.' }
    ],
    golden: 'القاعدة الذهبية: <b>الأداة تتبع نوع ما بعدها: جملة أم اسم</b>.'
  },

  compare: {
    title: 'المقارنة: أربع أدوات',
    helper: 'البنية تحدد الاختيار',
    items: [
      { en: 'Although he was tired, he continued.', literal: 'رغم أنه كان متعباً', comm: 'although + جملة', why: 'الجملة بعد although.' },
      { en: 'Despite his tiredness, he continued.', literal: 'رغم تعبه', comm: 'despite + اسم', why: 'الاسم بعد حرف الجر.' },
      { en: 'You’ll fail unless you study.', literal: 'ستفشل إن لم تدرس', comm: 'unless = if…not', why: 'الشرط السلبي.' },
      { en: 'Take an umbrella in case it rains.', literal: 'احمل مظلة تحوطاً', comm: 'in case: الاحتياط', why: 'الاحتمال لا الشرط.' }
    ]
  },

  practice: {
    title: 'التطبيق: اختر الأداة',
    task: 'أكمل: «(1) ___ he was ill, he came. (2) ___ his illness, he came. He saved money (3) ___ three years and worked (4) ___ the summer.»',
    helper: 'جملة أم اسم؟ مدة أم خلال؟',
    fields: [{ label: 'الأدوات الأربع', rows: 2 }],
    model: ['«Although he was ill, he came. Despite his illness, he came. He saved money for three years and worked during the summer» — for مدة، during خلال.'],
    note: 'الفرق بين for وduring بالمعنى لا بالقاعدة: مدة متصلة مقابل فترة يقع فيها شيء.'
  },

  quiz: [
    { q: '«Although being tired…»:', opts: ['صحيحة', 'خطأ: Although he was tired', 'صحيحة أمريكياً'], answer: 1, why: 'although تأخذ جملة.' },
    { q: '«unless» تعني:', opts: ['إذا', 'إن لم', 'لأن'], answer: 1, why: 'الشرط السلبي.' },
    { q: '«in case it rains»:', opts: ['شرط', 'احتياط', 'سبب'], answer: 1, why: 'التحوط.' },
    { q: '«by Monday» تعني:', opts: ['إلى يوم الاثنين ويستمر', 'قبل/في موعد لا يتجاوز الاثنين', 'خلال يوم الاثنين'], answer: 1, why: 'by = نقطة نهاية.' }
  ],

  cards: [
    { label: 'بطاقة مراجعة', q: 'سؤالان', a: 'ما نوع ما بعد الأداة (جملة/اسم)؟ وما العلاقة (تضاد/شرط/زمن)؟' }
  ],

  footnote: ['يغطي الوحدات ١١٣–١٢٠ من <b>English Grammar in Use</b>.'],
  next: 'الوحدة الأخيرة: حروف الجر والأفعال المركبة (الوحدات ١٢١–١٤٥).'
};
