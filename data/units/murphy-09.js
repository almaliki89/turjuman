window.UNIT_DATA = {
  id: 'murphy-09',
  bookId: 'murphy',
  num: 9,
  title: 'الأفعال وأتباعها: -ing أم to؟ الوحدات ٥١–٦٨',
  lede: 'بعد الفعل الأول يأتي إما -ing وإما to — والاختيار ليس ذوقاً: الفعل نفسه يفرضه، وبعض الأفعال تقبل الاثنين بمعنيين مختلفين.',
  minutes: '١٥ دقيقة', level: 'متوسط', skill: 'مهارة: أنماط الأفعال',

  hook: {
    en: 'I stopped smoking. / I stopped to smoke.',
    caption: 'فعل واحد ومعنيان متضادان',
    bad: 'متعلّم استعمل الاثنين بنفس المعنى: «<b class="bad">I stopped to smoke years ago</b>» — فقال إنه أوقف سيارته ليقهر، لا إنه أقلع عن التدخين!',
    reaction: 'stop + -ing = كفّ عن الفعل؛ stop + to = توقّف بغرض فعل شيء آخر. أربعة أفعال مثلها: remember, forget, try, regret — ومن حفظ معنى الاثنين سلم من أخطر فخ في القواعد.',
    revealTitle: 'ثلاثة أنماط',
    reveal: [
      '<b>فعل + -ing</b>: enjoy, finish, avoid, mind, suggest (u53). <b>فعل + to</b>: decide, hope, promise, refuse, want (u54–55). <b>فعل يقبل الاثنين</b>: remember/regret/try/stop — بالمعنيين المختلفين (u56–58)، وlike/would like (u58–59).',
      'وبعد الحروف الجر دائماً -ing: interested in learning (u60–63)، وبعد الصفات: to (difficult to understand, u65).'
    ],
    note: 'سؤال الفحص: هل ما بعد الفعل حرف جر أو حرف أداة؟ ← -ing مؤكد.'
  },

  idea: [
    '<b>enjoy/avoid/finish + -ing</b>: الفعل كنشاط (u53).',
    '<b>decide/promise/want + to</b>: النية والهدف (u54–55).',
    '<b>remember/forget/try/stop/regret</b>: الاثنان بمعنيين (u56–57).',
    '<b>like vs would like</b>: استمتاع عام vs رغبة الآن (u58–59).',
    '<b>حرف جر + -ing</b>: succeed in, accuse of, interested in (u60–63).',
    '<b>الصفة + to</b>: difficult to please, afraid to do (u65–66).'
  ],

  rules: {
    title: 'القاعدة: ثلاث خطوات',
    items: [
      { q: 'هل الفعل يفرض نمطه؟', a: 'احفظ الفعل مع نمطه كوحدة: enjoy doing، decide to do.', soft: true },
      { q: 'هل بعده حرف جر؟', a: 'نعم ← -ing دائماً (in learning, of coming).', soft: true },
      { q: 'هل الفعل من الفخار؟', a: 'remember/forget/try/stop/regret: حدد المعنى ثم اختر.' }
    ],
    golden: 'القاعدة الذهبية: <b>to هنا حرف مصدر لا حرف جر — ولهذا لا يأتي بعده -ing</b>.'
  },

  compare: {
    title: 'المقارنة: الاثنان بمعنيين',
    helper: 'فخم الأفعال المشتركة',
    items: [
      { en: 'I remember locking the door.', literal: 'أتذكر أنني أغلقت الباب', comm: 'ذكرى فعل وقع', why: '-ing: فعل سابق.' },
      { en: 'I remembered to lock the door.', literal: 'تذكّرت أن أغلق الباب', comm: 'ثم فعله', why: 'to: فعل لاحق.' },
      { en: 'I tried opening the window.', literal: 'جرّبت فتح النافذة', comm: 'تجربة كحل', why: '-ing: تجربة.' },
      { en: 'I tried to open the window.', literal: 'حاولت فتح النافذة', comm: 'جهد بلا نجاح مؤكد', why: 'to: محاولة جهد.' }
    ]
  },

  practice: {
    title: 'التطبيق: أكمل النمط',
    task: 'أكمل: «He suggested (go) by train, but I decided (drive) because I’m not used to (travel) in crowds.»',
    helper: 'suggested + ؟، decided + ؟، used to + ؟',
    fields: [{ label: 'الأنماط الثلاثة', rows: 2 }],
    model: ['«He suggested going by train, but I decided to drive because I’m not used to travelling in crowds» — بعد حرف الجر to هنا -ing.'],
    note: 'be used to + -ing (اعتاد) ≠ used to + مصدر (كان يفعل).'
  },

  quiz: [
    { q: '«I stopped to buy a newspaper»:', opts: ['كفّت عن الشراء', 'توقفت لكي أشتري', 'لم أشترِ'], answer: 1, why: 'to = الغرض.' },
    { q: '«enjoy to swim»:', opts: ['صحيحة', 'خطأ: enjoy swimming', 'صحيحة بريطانياً'], answer: 1, why: 'enjoy يفرض -ing.' },
    { q: '«accused him of steal»:', opts: ['صحيحة', 'خطأ: of stealing', 'خطأ: to steal'], answer: 1, why: 'حرف جر + -ing.' },
    { q: '«I would like to sit» تعني:', opts: ['أحب الجلوس عامةً', 'أرغب الآن في الجلوس', 'اعتدت الجلوس'], answer: 1, why: 'would like: رغبة الآن.' }
  ],

  cards: [
    { label: 'بطاقة مراجعة', q: 'فخم الأربعة', a: 'remember, forget, try, stop: بـ-ing الفعل سابق/تجربة؛ بـ-to نية أو غرض.' }
  ],

  footnote: ['يغطي الوحدات ٥١–٦٨ من <b>English Grammar in Use</b>.'],
  next: 'الوحدة التالية: الأسماء والأدوات والكمّ (الوحدات ٦٩–٩١).'
};
