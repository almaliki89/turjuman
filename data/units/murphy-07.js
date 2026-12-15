window.UNIT_DATA = {
  id: 'murphy-07',
  bookId: 'murphy',
  num: 7,
  title: 'أشكال المستقبل: will أم going to أم المضارع؟',
  lede: 'الإنجليزية ليس لها مستقبل واحد: لها خمسة أشكال، وكل شكل يقول شيئاً عن سبب التوقع.',
  minutes: '١٤ دقيقة', level: 'متوسط', skill: 'مهارة: اختيار شكل المستقبل',

  hook: {
    en: 'I’ll help you. / I’m going to help you. / I’m helping tomorrow.',
    caption: 'وعد أم خطة أم ترتيب؟',
    bad: 'متعلّم استعمل will في كل المستقبل: «<b class="bad">Look at those clouds — it will rain</b>» — والعلامة قبل عينيه تجعل going to أوجب.',
    reaction: 'will يفيد قراراً لحظياً أو توقعاً بلا دليل محسوس؛ going to يفيد نية سابقة أو دليلاً ظاهراً؛ والمضارع المستمر يفيد ترتيباً مؤكداً مع آخرين. وهي وحدات ١٩–٢٣ عند ميرفي بالضبط.',
    revealTitle: 'خمسة أشكال',
    reveal: [
      '<b>will/shall</b>: قرار لحظي، وعد، توقع. <b>going to</b>: نية سبقت الكلام، أو دليل ظاهر. <b>المضارع المستمر</b>: ترتيب شخصي مؤكد. <b>المضارع البسيط</b>: جدول ومواعيد رسمية. <b>will be doing / will have done</b>: مستقبل مستمر وتام (u24).',
      'وحين يأتي when/if بعد زمن مستقبل، يأتي الفعل مضارعاً لا مستقبلاً (u25).'
    ],
    note: 'السؤال الحاكم: هل القرار اتُّخذ قبل الكلام؟ إن نعم: going to.'
  },

  idea: [
    '<b>will</b>: قرار الآن، عرض مساعدة، توقع عام (u21–22).',
    '<b>going to</b>: نية سابقة، دليل حاضر (u20).',
    '<b>will vs going to</b>: الفرق في توقيت القرار (u23).',
    '<b>will be doing</b>: سيكون واقعاً في وقت مستقبلي؛ <b>will have done</b>: سيكون منتهياً (u24).',
    '<b>when/if + مضارع</b>: «When I arrive…» لا «when I will arrive» (u25).',
    '<b>have got / used to</b>: وحدتان من هذه المجموعة تعودان للماضي والعادة (u17–18).'
  ],

  rules: {
    title: 'القاعدة: ثلاثة أسئلة للشكل',
    items: [
      { q: 'هل القرار سابق للكلام؟', a: 'نعم ← going to؛ لا (قرار لحظي) ← will.', soft: true },
      { q: 'هل هناك دليل ظاهر؟', a: 'نعم ← going to حتى بلا نية.', soft: true },
      { q: 'هل هو ترتيب مؤكد؟', a: 'نعم ← مضارع مستمر؛ موعد رسمي ← مضارع بسيط.' }
    ],
    golden: 'القاعدة الذهبية: <b>بعد when/if يأتي المضارع لا المستقبل</b>.'
  },

  compare: {
    title: 'المقارنة: أربعة مواقف',
    helper: 'الشكل يروي نية المتكلم',
    items: [
      { en: 'The phone is ringing. — I’ll get it.', literal: 'سأجيبه', comm: 'قرار لحظي', why: 'will للقرار في اللحظة.' },
      { en: 'I’m going to study medicine.', literal: 'سأدرس الطب', comm: 'نية سبقت الكلام', why: 'going to للنية السابقة.' },
      { en: 'The train leaves at 6:45.', literal: 'يغادر القطار ٦:٤٥', comm: 'جدول رسمي', why: 'مضارع بسيط للمواعيد الثابتة.' },
      { en: 'By 2030 he will have retired.', literal: 'بحلول ٢٠٣٠ يكون قد تقاعد', comm: 'مستقبل تام', why: 'will have + p.p.' }
    ]
  },

  practice: {
    title: 'التطبيق: اختر الشكل',
    task: 'أكمل بالشكل الأنسب: «Look out! That ladder (fall). — Don’t worry, I (hold) it for you.»',
    helper: 'دليل ظاهر؟ قرار لحظي؟',
    fields: [{ label: 'الشكلان', rows: 2 }],
    model: ['«That ladder is going to fall. — I’ll hold it for you» — الدليل الظاهر ← going to؛ والعرض اللحظي ← will.'],
    note: 'قلب الجملة الشائع: مبتدئ يقول will في الاثنتين.'
  },

  quiz: [
    { q: '«Watch out! You’re going to drop it»:', opts: ['نية سابقة', 'دليل ظاهر', 'قرار لحظي'], answer: 1, why: 'الدليل: الوضع الحاضر.' },
    { q: 'بعد «When she arrives…» الفعل التالي:', opts: ['will come', 'comes', 'is coming'], answer: 1, why: 'قاعدة when/if.' },
    { q: '«will have finished» يعني:', opts: ['مستقبل مستمر', 'منتهٍ قبل نقطة مستقبلية', 'نية'], answer: 1, why: 'المستقبل التام.' },
    { q: 'موعد قطار رسمي:', opts: ['will leave', 'leaves', 'is leaving'], answer: 1, why: 'مضارع بسيط للجداول.' }
  ],

  cards: [
    { label: 'بطاقة مراجعة', q: 'خمسة أشكال', a: 'will (لحظي) — going to (نية/دليل) — مضارع مستمر (ترتيب) — مضارع بسيط (جدول) — مستقبل تام/مستمر.' }
  ],

  footnote: ['يغطي الوحدات ١٧–٢٥ من <b>English Grammar in Use</b>.'],
  next: 'الوحدة التالية: المبني للمجهول والكلام المنقول (الوحدات ٤٢–٥٠).'
};
