window.UNIT_DATA = {
  id: 'murphy-08',
  bookId: 'murphy',
  num: 8,
  title: 'المبني للمجهول والكلام المنقول: الوحدات ٤٢–٥٠',
  lede: 'حين يهمّ الفعلُ لا الفاعل، تُبنى الجملة للمجهول؛ وحين يروي أحد كلامَ غيره، يُنقل الكلام — ولكلٍّ قواعده.',
  minutes: '١٦ دقيقة', level: 'متوسط', skill: 'مهارة: المجهول والنقل',

  hook: {
    en: 'Somebody stole my bike. — My bike was stolen.',
    caption: 'تحوّل البطل',
    bad: 'متعلّم كتب: «<b class="bad">My bike was stole</b>» — نسي الجزء الثالث من الصيغة: be + p.p.',
    reaction: 'المجهول: be (بالزمن الصحيح) + التصريف الثالث، ويحذف الفاعل لأنه غير مهم أو مجهول. والكلام المنقول: يتراجع الزمن خطوة (is ← was, will ← would) وتتغير الضمائر والأزمنة الظرفية.',
    revealTitle: 'قاعدتان وثلاث حالات',
    reveal: [
      '<b>المجهول</b>: الحاضر/الماضي/المستقبل كلها على be + p.p (u42–44). وله صيغ خاصة: It is said that… (u45) وhave something done (u46).',
      '<b>النقل</b>: said that + زمن أقدم (u47–48). والأسئلة المنقولة تفقد صيغة السؤال وتصير جملة خبرية بـif/whether أو أداة الاستفهام (u49–50).'
    ],
    note: 'خطأ شائع: هل السؤال المنقول؟ «He asked me where was I going» — لا: «where I was going» (لا قلب).'
  },

  idea: [
    '<b>is done / was done</b>: المجهول في الحاضر والماضي (u42).',
    '<b>be done / being done / been done</b>: المجهول في بقية الأزمنة (u43–44).',
    '<b>It is said that…</b>: الإسناد الغامض (u45).',
    '<b>have something done</b>: حين يفعل غيرُك الشيءَ لأجلك (u46).',
    '<b>النقل ١</b>: say/tell + that + زمن أقدم (u47).',
    '<b>النقل ٢ والأسئلة</b>: تراجع الزمن، وasked if/wh + ترتيب خبري (u48–50).'
  ],

  rules: {
    title: 'القاعدة: خطوتان لكل تحويل',
    items: [
      { q: 'المجهول', a: 'الفعل المهم يصبح فاعلاً ← be بالزمن نفسه + p.p، وأسقط الفاعل الأصلي.', soft: true },
      { q: 'النقل', a: 'ارجع الزمن خطوة، وبدّل الضمائر والظروف (now ← then, here ← there)، والسؤال يصير خبرياً.' }
    ],
    golden: 'القاعدة الذهبية: <b>في السؤال المنقول: أداة + ترتيب خبري بلا قلب ولا do</b>.'
  },

  compare: {
    title: 'المقارنة: أربعة تحويلات',
    helper: 'التحول لا يغيّر المعنى',
    items: [
      { en: 'They built this bridge in 1990.', literal: 'بُني هذا الجسر ١٩٩٠', comm: 'This bridge was built in 1990', why: 'الفاعل غير مهم.' },
      { en: 'People say he is rich.', literal: 'يقال إنه غني', comm: 'He is said to be rich', why: 'صيغة الإسناد (u45).' },
      { en: '“I will call you,” he said.', literal: 'قال إنه سيتصل', comm: 'He said (that) he would call me', why: 'will ← would، وضمائر تتبدل.' },
      { en: '“Where do you live?”', literal: 'سألني أين أسكن', comm: 'He asked me where I lived', why: 'بلا قلب وبلا do، والزمن يتراجع.' }
    ]
  },

  practice: {
    title: 'التطبيق: حوّل',
    task: 'حوّل للمجهول ثم انقل: «“Someone has taken my umbrella,” she said.»',
    helper: 'خطوتان: مجهول أول، ثم نقل مع تراجع الزمن.',
    fields: [{ label: 'التحويلان', rows: 2 }],
    model: ['المجهول: «My umbrella has been taken». النقل: «She said (that) her umbrella had been taken» — has been ← had been.'],
    note: 'التراجع خطوة واحدة فقط: الحاضر التام ← الماضي التام.'
  },

  quiz: [
    { q: '«The window was broken» صيغتها:', opts: ['be + مضارع', 'be + p.p', 'have + p.p'], answer: 1, why: 'قاعدة المجهول.' },
    { q: '«He asked me if I was ready» يعني أصلاً:', opts: ['“Are you ready?”', '“You are ready”', '“Will you be ready?”'], answer: 0, why: 'السؤال المنقول بـif.' },
    { q: '«have my car repaired» يعني:', opts: ['أصلحها بنفسي', 'غيرٌ أصلحها لي', 'سيُصلحها'], answer: 1, why: 'have something done.' },
    { q: 'في النقل: now تصير:', opts: ['then', 'here', 'today'], answer: 0, why: 'تبديل الظروف.' }
  ],

  cards: [
    { label: 'بطاقة مراجعة', q: 'قاعدتان', a: 'المجهول: be + p.p. النقل: تراجع الزمن + تبديل الضمائر + سؤال بلا قلب.' }
  ],

  footnote: ['يغطي الوحدات ٤٢–٥٠ من <b>English Grammar in Use</b>.'],
  next: 'الوحدة التالية: الأفعال وأتباعها -ing/to (الوحدات ٥١–٦٨).'
};
