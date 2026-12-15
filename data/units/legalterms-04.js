window.UNIT_DATA = {
  id: 'legalterms-04',
  bookId: 'legalterms',
  num: 4,
  title: 'التوكيل والتفويض: من يوقّع باسم غيره',
  lede: 'من يوقّع عقداً بلا سلطة يُلزم نفسه لا موكّله. ومصطلحات التوكيل هي التي تكشف السلطة أو تغيبها، فترجمتها بدقة عمل قانوني لا لغوي.',
  minutes: '١٥ دقيقة',
  level: 'متوسط',
  skill: 'مهارة: مصطلح التوكيل',

  hook: {
    en: 'The Agent warrants that he has full authority to execute this Agreement on behalf of the Principal.',
    caption: 'بند توكيل من عقد',
    bad: 'ترجمها أحدهم: «الوكيل <b class="bad">يضمن</b> أن لديه سلطة كاملة لتنفيذ هذا الاتفاق بدلاً من المدير»، فصار «Principal» مديراً وصار التوكيل تنفيذاً.',
    reaction: '<b>principal</b> في التوكيل «الموكِّل» لا «المدير»، و<b>execute</b> هنا «يوقّع/يبرم» لا «ينفّذ». ومصطلحات الوكالة منظومة مغلقة: وكيل، موكِّل، سلطة، إقرار. الخروج عنها يخرج النص من القانون.',
    revealTitle: 'ثلاث كلمات تُغيّر المسؤولية',
    reveal: [
      'السلطة ثلاثة مستويات: <b>actual authority</b> سلطة فعلية ممنوحة، و<b>apparent authority</b> سلطة ظاهرة للغير، و<b>warranty of authority</b> ضمان الوكيل لوجود سلطته. الأخيرة هي التي تحمّل الوكيل المسؤولية إذا تبيّن أنه لا سلطة له، وترجمتها «ضمان» لا «تعهّد» تعبيراً.'
    ],
    note: '«power of attorney» ليست «قوة المحامي» بل «توكيل رسمي». و«attorney-in-fact» وكيل بالتفويض لا محامياً أمام المحاكم.'
  },

  idea: [
    '<b>principal = الموكِّل</b>: صاحب السلطة الأصلية. وليست «الرئيس» ولا «المدير».',
    '<b>agent = الوكيل</b>: من يتصرف باسم الموكّل. و«representative» الممثل، مختلف عنه.',
    '<b>power of attorney = توكيل رسمي</b>: وثيقة التفويض. و«attorney» هنا ليست محامياً.',
    '<b>authority = السلطة/التفويض</b>: و«authorised signatory» = المفوّض بالتوقيع.',
    '<b>ratification = الإقرار/الإجازة اللاحقة</b>: إجازة الموكّل لتصرف صدر بلا سلطة. وليست «المصادقة» العامة.',
    '<b>execute = يوقّع/يبرم</b>: في العقود لا «ينفّذ». و«performance» هي التنفيذ.'
  ],

  rules: {
    title: 'القاعدة: ثلاث خطوات للوكالة',
    items: [
      { q: 'من الطرفان؟', a: 'principal = الموكّل، agent = الوكيل. لا تُبدّل أحدهما بالآخر تحت أي سياق.', soft: true },
      { q: 'ما نوع السلطة؟', a: 'actual فعلية، apparent ظاهرة، warranty of authority ضمان السلطة. لكل نوع حكمه.', soft: true },
      { q: 'ما الفعل؟', a: 'execute = يوقّع، perform = ينفّذ، ratify = يُقرّ. ثلاثة أفعال لا تُخلط.' }
    ],
    golden: 'القاعدة الذهبية: <b>في الوكالة، من يوقّع ومن يلزم هما النص</b> — خطأ في تعيينهما يقلب المسؤولية.'
  },

  compare: {
    title: 'المقارنة: أربعة مصطلحات',
    helper: 'الدقة قبل السلاسة',
    items: [
      { en: 'The Agent acts on behalf of the Principal.', literal: 'الوكيل يعمل على نصف الموكّل', comm: 'يتصرف الوكيل نيابةً عن الموكِّل', why: 'on behalf of = نيابةً عن؛ والحرفية هنا تُنتج لغة غير قانونية.' },
      { en: 'This Power of Attorney is irrevocable for one year.', literal: 'قوة المحامي هذه غير قابلة للإلغاء لسنة', comm: 'هذا التوكيل الرسمي غير قابل للإلغاء لمدة سنة', why: 'power of attorney = توكيل رسمي، لا «قوة محامٍ».' },
      { en: 'Any unauthorised act shall be subject to ratification.', literal: 'أي فعل غير مأذون يكون خاضعاً للمصادقة', comm: 'كل تصرف بلا تفويض يخضع لإقرار الموكِّل', why: 'ratification في الوكالة «إقرار»، و«unauthorised» بلا تفويض.' },
      { en: 'The signatory warrants that he is duly authorised.', literal: 'الموقّع يضمن أنه مأذون حسب الأصول', comm: 'يضمن الموقّع أنه مفوّض تفويضاً صحيحاً', why: 'duly authorised = مفوّض صحيحاً؛ و«حسب الأصول» غامضة في العقود.' }
    ]
  },

  practice: {
    title: 'التطبيق: بند تفويض',
    task: 'البند: «The Buyer may appoint an agent, provided that any such agent acts within the limits of the authority granted in writing.»',
    helper: 'ترجمه، ثم بيّن ما يقيّد الوكيل.',
    fields: [{ label: 'الترجمة', rows: 3 }, { label: 'القيود', rows: 2 }],
    model: [
      '<b>الترجمة:</b> «يجوز للمشتري تعيين وكيل، بشرط أن يعمل كل وكيل من هذا القبيل في حدود التفويض الممنوح كتابةً».',
      '<b>القيود:</b> التفويض المكتوب وحدوده؛ فالتصرف خارجها غير نافذ في حق الموكّل ما لم يُقرّه.'
    ],
    note: '«provided that» هنا شرط لا استثناء: «بشرط أن»، وليست «ما دام».'
  },

  quiz: [
    { q: 'principal في الوكالة:', opts: ['المدير', 'الموكِّل', 'الرئيس'], answer: 1, why: 'صاحب السلطة الأصلية هو الموكّل.' },
    { q: 'power of attorney:', opts: ['قوة المحامي', 'توكيل رسمي', 'سلطة القضاء'], answer: 1, why: 'وثيقة تفويض، ولا علاقة لها بالمحاماة.' },
    { q: 'execute في العقود:', opts: ['ينفّذ', 'يوقّع/يبرم', 'يعدم'], answer: 1, why: 'التنفيذ performance، والإبرام execute.' },
    { q: 'ratification:', opts: ['المصادقة العامة', 'إقرار الموكّل لتصرف لاحق', 'الإلغاء'], answer: 1, why: 'إجازة لاحقة لتصرف صدر بلا سلطة.' }
  ],

  cards: [
    { label: 'بطاقة مراجعة', q: 'منظومة الوكالة', a: 'principal الموكّل، agent الوكيل، power of attorney توكيل رسمي، authority تفويض، execute يوقّع، ratify يُقرّ، actual/apparent authority سلطة فعلية/ظاهرة.' }
  ],

  footnote: ['مبني على فصل الوكالة في <b>Legal Terminology in English Contracts</b> لمصطفى سلمان حبيب، بتطبيقات من إعداد هذه الوحدة.'],
  next: 'الوحدة التالية في «المترجم القانوني في الميدان»: الوثائق القضائية.'
};
