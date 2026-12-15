window.UNIT_DATA = {
  id: 'rapid-04',
  bookId: 'rapid',
  num: 4,
  title: 'الأفعال الشاذة والمصادر: الجدول الذي لا يُخمَّن',
  lede: 'لا قاعدة تُنتج went من go. الأفعال الشاذة تُحفظ بالاستعمال، والمصادر تحتاج تمييزاً بين ما ينتهي بـto وما ينتهي بـ-ing.',
  minutes: '١٤ دقيقة',
  level: 'مبتدئ',
  skill: 'مهارة: صيغ الفعل',

  hook: {
    en: 'I have went there yesterday.',
    caption: 'خطأ شائع',
    bad: 'ترجمها أحدهم حرفياً: «لقد <b class="bad">ذهبتُ</b> هناك أمس» — الجملة العربية سليمة، والخطأ في صيغة الفعل الإنجليزي.',
    reaction: 'have + التصريف الثالث: have gone لا have went. والخطأ لا يظهر في الترجمة العربية لأن العربية لا تصرّف الفعل بعد «قد». ولذلك تُصحَّح الصيغة في الإنجليزية أولاً، لا بعد الترجمة.',
    revealTitle: 'ثلاثة تصريفات ومصدران',
    reveal: [
      'كل فعل إنجليزي ثلاثة تصريفات: <b>base</b> (go)، و<b>past</b> (went)، و<b>past participle</b> (gone). والمصادر نوعان: <b>to + infinitive</b> (want to go) و<b>-ing</b> (enjoy going). وبعض الأفعال تقبل الاثنين بمعنى مختلف: stop to smoke / stop smoking.'
    ],
    note: '«remember to do» تذكّر أن يفعل لاحقاً، و«remember doing» تذكّر أنه فعل سابقاً. الفرق في الزمن لا في المعنى المعجمي.'
  },

  idea: [
    '<b>التصريف الثالث</b>: يُستخدم بعد have وبعد be (المبني للمجهول): gone, written, taken.',
    '<b>أشهر الأخطاء</b>: have went، have saw، have took — الصواب gone, seen, taken.',
    '<b>to + inf</b>: want, decide, hope, plan, need.',
    '<b>-ing</b>: enjoy, avoid, finish, mind, suggest.',
    '<b>بلا فرق</b>: like, start, begin, continue تقبل الاثنين.',
    '<b>فرق المعنى</b>: stop/remember/forget/try — تُختبر بالسياق لا بالحفظ وحده.'
  ],

  rules: {
    title: 'القاعدة: ثلاث خطوات للفعل',
    items: [
      { q: 'أي تصريف؟', a: 'بعد have/be: الثالث. بعد yesterday/ago: الثاني.', soft: true },
      { q: 'أي مصدر؟', a: 'بعد حروف معينة: enjoy+ing، want+to. احفظ الحرف لا الفعل.', soft: true },
      { q: 'هل الفعل شاذ؟', a: 'افحص الجدول: لا تخمّن من القاعدة.' }
    ],
    golden: 'القاعدة الذهبية: <b>الشاذ يُحفظ بالاستعمال</b> — والقراءة اليومية أفضل من جدول يُنسى.'
  },

  compare: {
    title: 'المقارنة: أربعة فروق',
    helper: 'المعنى يتغير بالصيغة',
    items: [
      { en: 'I stopped to smoke.', literal: 'توقفت لأدخّن', comm: 'توقفت كي أدخّن', why: 'to: غرض التوقف.' },
      { en: 'I stopped smoking.', literal: 'توقفت عن التدخين', comm: 'أقلعت عن التدخين', why: '-ing: التوقف عن الفعل نفسه.' },
      { en: 'I remember locking the door.', literal: 'أتذكر إغلاقي الباب', comm: 'أتذكر أني أغلقت الباب', why: 'فعل سابق مذكور.' },
      { en: 'I remembered to lock the door.', literal: 'تذكرت أن أغلق الباب', comm: 'تذكرت أن أغلق الباب (فأغلقتُه)', why: 'واجب لاحق أُدّي.' }
    ]
  },

  practice: {
    title: 'التطبيق: تصحيح',
    task: 'صحّح: «She has wrote three letters and decided going home.»',
    helper: 'بيّن الخطأين، ثم اكتب الجملة الصحيحة وترجمتها.',
    fields: [{ label: 'الخطآن', rows: 2 }, { label: 'الجملة + الترجمة', rows: 2 }],
    model: [
      '<b>الخطآن:</b> has wrote ← has written (تصريف ثالث)، وdecided going ← decided to go.',
      '<b>الجملة:</b> «She has written three letters and decided to go home» — «كتبت ثلاث رسائل وقرّرت العودة إلى البيت».'
    ],
    note: 'decide من أفعال to + infinitive؛ وhas تحتاج التصريف الثالث.'
  },

  quiz: [
    { q: 'have + go:', opts: ['have went', 'have gone', 'have goed'], answer: 1, why: 'التصريف الثالث gone.' },
    { q: 'enjoy:', opts: ['to go', 'going', 'go'], answer: 1, why: 'enjoy + -ing.' },
    { q: 'stop to smoke:', opts: ['أقلع عن التدخين', 'توقف كي يدخن', 'توقف عن الكلام'], answer: 1, why: 'to تفيد الغرض.' },
    { q: 'remember doing:', opts: ['فعل لاحق', 'فعل سابق', 'نية'], answer: 1, why: 'يتذكر فعلاً وقع.' }
  ],

  cards: [
    { label: 'بطاقة مراجعة', q: 'الفعل', a: 'ثلاثة تصريفات (go/went/gone). ومصدران: to (want, decide) و-ing (enjoy, avoid). وفروق المعنى: stop/remember/forget/try.' }
  ],

  footnote: ['مبني على فصول الأفعال في <b>Rapid Review of English Grammar</b>، بتطبيقات من إعداد هذه الوحدة.'],
  next: 'الوحدة التالية في «النحو التقابلي»: الضمائر والإحالة.'
};
