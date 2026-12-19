/* ==========================================================================
   TURJUMAN — CONCEPT 07 SHARED LINGUISTIC DATA MODEL
   Isolated from production data & mutarjim.* localStorage keys.
   All analytical descriptions & numeric dimension profiles below are
   explicitly curated DEMONSTRATION DATA (not live AI semantic analysis).
   ========================================================================== */
(function () {
  'use strict';

  const DIMENSIONS = [
    { key: 'metaphor',     label: 'أمانة المجاز',       en: 'Metaphor Fidelity',    pairHint: 'مقابل التكيّف الثقافي' },
    { key: 'pragmatic',    label: 'الدقة التداولية',    en: 'Pragmatic Fidelity',   pairHint: 'مقابل الحرفية الصورية' },
    { key: 'naturalness',  label: 'الطبيعية والانسياب', en: 'Naturalness',          pairHint: 'مقابل أثر الأصل الأجنبي' },
    { key: 'formality',    label: 'الرسمية',            en: 'Formality',            pairHint: 'مقابل العفوية والمرونة' },
    { key: 'register',     label: 'اتّساق السجل',       en: 'Register Fit',         pairHint: 'الخطاب المؤسسي / الصحفي' },
    { key: 'adaptation',   label: 'التكيّف الثقافي',    en: 'Cultural Adaptation',  pairHint: 'مقابل أمانة المجاز' },
    { key: 'concision',    label: 'الإيجاز',            en: 'Concision',            pairHint: 'مقابل الصراحة والتوضيح' },
    { key: 'explicitness', label: 'الصراحة والتوضيح',   en: 'Explicitness',         pairHint: 'مقابل الإيجاز والإيحاء' }
  ];

  const SCENARIOS = [
    {
      id: 's1-deadlock',
      shortTitle: 'الغموض الاصطلاحي',
      dirBadge: 'EN → AR',
      srcLang: 'en',
      tgtLang: 'ar',
      srcDir: 'ltr',
      tgtDir: 'rtl',
      domain: 'مفاوضات ومؤسّسات',
      register: 'رسمي دبلوماسي',
      isCurated: true,
      source: 'The committee decided to break the deadlock without burning bridges.',
      summaryAr: 'موازنة دقيقة بين حسم الأزمة (كسر الجمود) وتجنّب القطيعة (حرق الجسور).',
      tokens: [
        {
          id: 't-comm', text: 'The committee', mapKey: 'comm', role: 'فاعل مؤسّسي',
          parts: ['The', 'committee'],
          isIdiom: false,
          literal: 'اللجنة',
          cultural: 'تفضّل العربية تقديم الفعل على الفاعل في السرد الإخباري: «قررت اللجنة».',
          pragmatic: 'يسند القرار إلى جهة جماعية لا إلى فرد.',
          functional: 'الجهة المفوّضة بالحسم.'
        },
        {
          id: 't-dec', text: 'decided', mapKey: 'dec', role: 'فعل القرار',
          parts: ['decided'],
          isIdiom: false,
          literal: 'قرّرت',
          cultural: 'يمكن تخفيفه تأويلياً إلى «سعت إلى» إن أريد إبراز التدرّج لا الجزم.',
          pragmatic: 'إثبات العزم والقطع بالمآل.',
          functional: 'نقطة التحوّل الحدثية.'
        },
        {
          id: 't-break', text: 'to break the deadlock', mapKey: 'break', role: 'غاية (تعبير اصطلاحي)',
          parts: ['to', 'break', 'the', 'deadlock'],
          isIdiom: true,
          literal: 'كسر القفل الميت',
          cultural: 'استقرّت «كسر الجمود» في الصحافة العربية، بينما يفضّل التحليل «فكّ الانسداد».',
          pragmatic: 'إنهاء حالة تعطّل المفاوضات بتدخل حاسم.',
          functional: 'إنهاء حالة الجمود.'
        },
        {
          id: 't-with', text: 'without', mapKey: 'with', role: 'رابط تقييدي',
          parts: ['without'],
          isIdiom: false,
          literal: 'دون / بدون',
          cultural: 'تتحول إيقاعياً إلى «مع الحفاظ على» عندما يُصاغ ما بعدها بصورة إيجابية.',
          pragmatic: 'شرط احترازي يصون العلاقة أثناء الحسم.',
          functional: 'قيد الموازنة الدبلوماسية.'
        },
        {
          id: 't-burn', text: 'burning bridges', mapKey: 'burn', role: 'قيد استراتيجي (استعارة)',
          parts: ['burning', 'bridges'],
          isIdiom: true,
          literal: 'إحراق الجسور',
          cultural: 'استعارة عسكرية أوروبية دخلت العربية، لكنها قد تبدو حرفية في المذكّرات الرسمية.',
          pragmatic: 'تفادي القطيعة التي تُغلق فرص التعاون مستقبلاً.',
          functional: 'الحفاظ على قنوات التواصل.'
        }
      ],
      interpretations: [
        { id: 'i-met', label: 'تأويل استعاري', note: 'إبقاء الصورة المادية حيّة (قفل يُكسر وجسر يُحرق) لحفظ الطاقة البلاغية.' },
        { id: 'i-fun', label: 'تأويل تواصلي', note: 'تحويل الاستعارة إلى أثرها العملي المباشر في ذهن القارئ المؤسّسي.' },
        { id: 'i-int', label: 'تأويل تفسيري', note: 'الكشف الصريح عن البُعد النفسي والسياسي وتخفيف حدّة الجزم.' }
      ],
      alternatives: [
        {
          id: 'alt-a',
          interpId: 'i-met',
          code: 'أ',
          title: 'محافظة على المجاز',
          strategy: 'مقاربة دلالية / مجازية',
          tone: 'حيوي · صحفي',
          x: 18, y: 28,
          text: 'قررت اللجنة كسر الجمود دون حرق الجسور.',
          preserves: 'الصورتين الاستعاريتين والإيجاز الأصلي ووقع الجملة.',
          loses: 'أثرٌ طفيف للترجمة المباشرة في الخطاب الرسمي المحافظ.',
          added: 'لا شيء يُذكر خارج نطاق الأصل.',
          scores: { metaphor: 96, pragmatic: 78, naturalness: 76, formality: 74, register: 72, adaptation: 40, concision: 94, explicitness: 46 },
          segments: [
            { text: 'قررت', key: 'dec' },
            { text: 'اللجنة', key: 'comm' },
            { text: 'كسر الجمود', key: 'break', shift: true },
            { text: 'دون', key: 'with' },
            { text: 'حرق الجسور.', key: 'burn', shift: true }
          ]
        },
        {
          id: 'alt-b',
          interpId: 'i-fun',
          code: 'ب',
          title: 'وظيفية وطبيعية',
          strategy: 'مقاربة تواصلية / وظيفية',
          tone: 'مؤسّسي متّزن · سلس',
          x: 52, y: 50,
          text: 'قررت اللجنة إنهاء حالة الجمود مع الحفاظ على قنوات التواصل.',
          preserves: 'القصد التداولي الكامل والانسيابية العربية الرسمية.',
          loses: 'تذوب الصورة الحسية لـ «حرق الجسور» لصالح عبارة وظيفية.',
          added: 'توضيح صريح لمفهوم «قنوات التواصل».',
          scores: { metaphor: 36, pragmatic: 96, naturalness: 95, formality: 92, register: 94, adaptation: 88, concision: 66, explicitness: 82 },
          segments: [
            { text: 'قررت', key: 'dec' },
            { text: 'اللجنة', key: 'comm' },
            { text: 'إنهاء حالة الجمود', key: 'break', shift: true },
            { text: 'مع', key: 'with' },
            { text: 'الحفاظ على قنوات التواصل.', key: 'burn', shift: true }
          ]
        },
        {
          id: 'alt-c',
          interpId: 'i-int',
          code: 'ج',
          title: 'تأويلية تفسيرية',
          strategy: 'مقاربة تأويلية / تحليلية',
          tone: 'فكري رصين · تحليلي',
          x: 84, y: 74,
          text: 'سعت اللجنة إلى فكّ الانسداد من دون التضحية بعلاقاتها.',
          preserves: 'عمق الدافع السياسي والعلاقات القائمة ومرونة الطرح.',
          loses: 'يخفف الجزم في «decided» إلى «سعت إلى» ويُلغي الاستعارة.',
          added: 'إظهار ضمني لمفهوم «التضحية بالعلاقات».',
          scores: { metaphor: 24, pragmatic: 86, naturalness: 88, formality: 84, register: 80, adaptation: 92, concision: 72, explicitness: 90 },
          segments: [
            { text: 'سعت', key: 'dec', shift: true },
            { text: 'اللجنة إلى', key: 'comm' },
            { text: 'فكّ الانسداد', key: 'break', shift: true },
            { text: 'من دون', key: 'with' },
            { text: 'التضحية بعلاقاتها.', key: 'burn', shift: true }
          ]
        }
      ]
    },
    {
      id: 's2-unity',
      shortTitle: 'وحدة الصف',
      dirBadge: 'AR → EN',
      srcLang: 'ar',
      tgtLang: 'en',
      srcDir: 'rtl',
      tgtDir: 'ltr',
      domain: 'إعلام وتقارير سياسية',
      register: 'إخباري رسمي',
      isCurated: true,
      source: 'أقرت اللجنة الإجراء بفارق ضئيل حرصاً على وحدة الصف.',
      summaryAr: 'تصويت بأغلبية هشة مبرَّر خطابياً بالحفاظ على التماسك الداخلي.',
      tokens: [
        {
          id: 'u-pass', text: 'أقرت اللجنة', mapKey: 'pass', role: 'فعل وفاعل (VSO)',
          parts: ['أقرت', 'اللجنة'],
          isIdiom: false,
          literal: 'approved the committee',
          cultural: 'ينقلب الترتيب في الإنجليزية إلى SVO: الفاعل قبل الفعل.',
          pragmatic: 'اعتماد رسمي نافذ بعد مداولة.',
          functional: 'The committee approved.'
        },
        {
          id: 'u-meas', text: 'الإجراء', mapKey: 'meas', role: 'مفعول به',
          parts: ['الإجراء'],
          isIdiom: false,
          literal: 'the procedure',
          cultural: 'في التصويت المؤسسي يُفضَّل measure أو motion على procedure.',
          pragmatic: 'البند المطروح للتصويت.',
          functional: 'the measure.'
        },
        {
          id: 'u-marg', text: 'بفارق ضئيل', mapKey: 'marg', role: 'قيد كمّي (موضع لبس)',
          parts: ['بفارق', 'ضئيل'],
          isIdiom: true,
          literal: 'with a tiny difference',
          cultural: 'يُعدّ «by a narrow margin» التلازم الإنجليزي الدقيق؛ وتضخيمه إلى «overwhelming» خطأ فادح.',
          pragmatic: 'إبراز هشاشة الأغلبية وتقارب الأصوات.',
          functional: 'by a narrow margin.'
        },
        {
          id: 'u-ranks', text: 'حرصاً على وحدة الصف', mapKey: 'ranks', role: 'مفعول لأجله (مجاز)',
          parts: ['حرصاً', 'على', 'وحدة', 'الصف'],
          isIdiom: true,
          literal: 'out of eagerness for row unity',
          cultural: 'صورة عربية خطابية تقابلها وظيفياً internal cohesion أو استعارياً close ranks.',
          pragmatic: 'تلطيف أثر الانقسام بإظهار أولوية التماسك.',
          functional: 'to maintain internal cohesion.'
        }
      ],
      interpretations: [
        { id: 'ui-lit', label: 'نقل قريب مباشر', note: 'حفظ أقرب بناء لفظي لتوقّف النبرة الخبرية الموجزة.' },
        { id: 'ui-fun', label: 'نقل مؤسّسي طبيعي', note: 'استعمال التلازم الإنجليزي الرسمي القياسي (narrow margin / cohesion).' },
        { id: 'ui-int', label: 'نقل اصطلاحي تأويلي', note: 'استبدال المجاز العربي باستعارة إنجليزية موازية (close ranks).' }
      ],
      alternatives: [
        {
          id: 'u-alt-a',
          interpId: 'ui-lit',
          code: 'أ',
          title: 'مباشرة وموجزة',
          strategy: 'مقاربة حرفية مصقولة',
          tone: 'مقتضب · برقيات أخبار',
          x: 20, y: 24,
          text: 'The committee narrowly approved the measure to preserve unity.',
          preserves: 'الإيجاز ودقة النسبة وسرعة القراءة الخبرية.',
          loses: 'تُختصر ظلال «وحدة الصف» البلاغية إلى كلمة واحدة.',
          added: 'تحويل «بفارق ضئيل» إلى ظرف مدمج (narrowly).',
          scores: { metaphor: 44, pragmatic: 90, naturalness: 94, formality: 82, register: 86, adaptation: 76, concision: 96, explicitness: 58 },
          segments: [
            { text: 'The committee', key: 'pass' },
            { text: 'narrowly', key: 'marg', shift: true },
            { text: 'approved', key: 'pass' },
            { text: 'the measure', key: 'meas' },
            { text: 'to preserve unity.', key: 'ranks', shift: true }
          ]
        },
        {
          id: 'u-alt-b',
          interpId: 'ui-fun',
          code: 'ب',
          title: 'وظيفية مؤسّسية',
          strategy: 'مقاربة تواصلية / رسمية',
          tone: 'تقارير دولية · رصين',
          x: 52, y: 52,
          text: 'The committee passed the measure by a narrow margin to maintain internal cohesion.',
          preserves: 'دقة التصويت والطابع المؤسّسي المحايد للتعليل.',
          loses: 'تبرّد الحرارة الخطابية للمجاز العربي.',
          added: 'وصف «internal» لإزالة لبس نطاق الوحدة.',
          scores: { metaphor: 32, pragmatic: 96, naturalness: 92, formality: 96, register: 96, adaptation: 86, concision: 62, explicitness: 88 },
          segments: [
            { text: 'The committee passed', key: 'pass' },
            { text: 'the measure', key: 'meas' },
            { text: 'by a narrow margin', key: 'marg', shift: true },
            { text: 'to maintain internal cohesion.', key: 'ranks', shift: true }
          ]
        },
        {
          id: 'u-alt-c',
          interpId: 'ui-int',
          code: 'ج',
          title: 'اصطلاحية تأويلية',
          strategy: 'مقاربة تكافؤ استعاري',
          tone: 'تحليلي · افتتاحيات',
          x: 84, y: 78,
          text: 'The committee adopted the motion by a slim margin in order to close ranks.',
          preserves: 'الروح المجازية الجمعية لـ «وحدة الصف» عبر close ranks.',
          loses: 'تُضيف ظلاً دفاعياً/تكتيكياً أشد قليلاً من النص العربي.',
          added: 'استبدال الإجراء بـ motion والوحدة باستعارة رصّ الصفوف.',
          scores: { metaphor: 90, pragmatic: 80, naturalness: 84, formality: 74, register: 78, adaptation: 92, concision: 68, explicitness: 84 },
          segments: [
            { text: 'The committee adopted', key: 'pass' },
            { text: 'the motion', key: 'meas', shift: true },
            { text: 'by a slim margin', key: 'marg', shift: true },
            { text: 'in order to close ranks.', key: 'ranks', shift: true }
          ]
        }
      ]
    }
  ];

  function isArabicText(str) {
    return /[\u0600-\u06FF]/.test(str || '');
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildCustomScenario(raw) {
    const clean = String(raw || '').trim().replace(/\s+/g, ' ');
    const ar = isArabicText(clean);
    const words = clean.split(' ').filter(Boolean);
    const tokens = words.map((w, i) => ({
      id: `ct-${i}`,
      text: w,
      mapKey: `ck-${i}`,
      role: 'وحدة نصّية مخصّصة',
      parts: [w],
      isIdiom: false,
      literal: 'تحليل يدوي — أدخل المعنى الحرفي في حاشيتك.',
      cultural: 'تحليل يدوي — لا يوجد محرّك دلالي آلي متّصل.',
      pragmatic: 'تحليل يدوي — وثّق قصد المتكلم بحسب السياق.',
      functional: 'تحليل يدوي — دوّن المقابل الوظيفي المقترح.'
    }));

    return {
      id: 's3-custom',
      shortTitle: 'نصّ مخصّص',
      dirBadge: ar ? 'AR → EN' : 'EN → AR',
      srcLang: ar ? 'ar' : 'en',
      tgtLang: ar ? 'en' : 'ar',
      srcDir: ar ? 'rtl' : 'ltr',
      tgtDir: ar ? 'ltr' : 'rtl',
      domain: 'إدخال شخصي',
      register: 'يحدّده المترجم',
      isCurated: false,
      source: clean,
      summaryAr: 'نص أدخلته يدوياً؛ التقطيع لفظي آلي فقط بينما التحليل والبدائل بيدك.',
      tokens,
      interpretations: [
        { id: 'ci-lit', label: 'تأويل قريب', note: 'مسودة قريبة من بنية الأصل — قابلة للتحرير.' },
        { id: 'ci-fun', label: 'تأويل تواصلي', note: 'مسودة تركّز على المعنى والطبيعية.' },
        { id: 'ci-int', label: 'تأويل تفسيري', note: 'مسودة تشرح القصد الضمني.' }
      ],
      alternatives: [
        {
          id: 'c-alt-a', interpId: 'ci-lit', code: 'أ', title: 'مسودة قريبة',
          strategy: 'محتوى مستخدم يدوي', tone: 'أمين للأصل', x: 20, y: 30,
          text: ar ? '[Edit your faithful English translation]' : 'أكتب صياغتك القريبة من الأصل هنا…',
          preserves: 'يُحدَّد يدوياً بعد التحرير.', loses: 'يُحدَّد يدوياً بعد التحرير.', added: 'يُحدَّد يدوياً بعد التحرير.',
          scores: { metaphor: 75, pragmatic: 68, naturalness: 64, formality: 74, register: 70, adaptation: 45, concision: 80, explicitness: 55 },
          segments: [{ text: ar ? '[Edit your faithful English translation]' : 'أكتب صياغتك القريبة من الأصل هنا…', key: 'ck-0' }]
        },
        {
          id: 'c-alt-b', interpId: 'ci-fun', code: 'ب', title: 'مسودة وظيفية',
          strategy: 'محتوى مستخدم يدوي', tone: 'تواصلي سلس', x: 52, y: 52,
          text: ar ? '[Edit your natural communicative translation]' : 'أكتب صياغتك الوظيفية الطبيعية هنا…',
          preserves: 'يُحدَّد يدوياً بعد التحرير.', loses: 'يُحدَّد يدوياً بعد التحرير.', added: 'يُحدَّد يدوياً بعد التحرير.',
          scores: { metaphor: 45, pragmatic: 88, naturalness: 90, formality: 82, register: 85, adaptation: 85, concision: 68, explicitness: 78 },
          segments: [{ text: ar ? '[Edit your natural communicative translation]' : 'أكتب صياغتك الوظيفية الطبيعية هنا…', key: 'ck-0' }]
        },
        {
          id: 'c-alt-c', interpId: 'ci-int', code: 'ج', title: 'مسودة تأويلية',
          strategy: 'محتوى مستخدم يدوي', tone: 'تحليلي تفسيري', x: 84, y: 74,
          text: ar ? '[Edit your interpretive translation]' : 'أكتب صياغتك التأويلية الموسّعة هنا…',
          preserves: 'يُحدَّد يدوياً بعد التحرير.', loses: 'يُحدَّد يدوياً بعد التحرير.', added: 'يُحدَّد يدوياً بعد التحرير.',
          scores: { metaphor: 32, pragmatic: 82, naturalness: 84, formality: 76, register: 78, adaptation: 90, concision: 60, explicitness: 90 },
          segments: [{ text: ar ? '[Edit your interpretive translation]' : 'أكتب صياغتك التأويلية الموسّعة هنا…', key: 'ck-0' }]
        }
      ]
    };
  }

  function wordDiff(oldStr, newStr) {
    const a = String(oldStr || '').trim().split(/\s+/).filter(Boolean);
    const b = String(newStr || '').trim().split(/\s+/).filter(Boolean);
    const n = a.length;
    const m = b.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i -= 1) {
      for (let j = m - 1; j >= 0; j -= 1) {
        if (a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
        else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const out = [];
    let i = 0; let j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) { out.push({ type: 'eq', text: a[i] }); i += 1; j += 1; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ type: 'del', text: a[i] }); i += 1; }
      else { out.push({ type: 'add', text: b[j] }); j += 1; }
    }
    while (i < n) { out.push({ type: 'del', text: a[i] }); i += 1; }
    while (j < m) { out.push({ type: 'add', text: b[j] }); j += 1; }
    return out;
  }

  function formatTime(iso) {
    try {
      return new Date(iso).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' });
    } catch (_) {
      return '';
    }
  }

  function tokenOverlapStats(textA, textB) {
    const norm = (s) => String(s || '').replace(/[.,;:!?؟،«»()]/g, '').trim().split(/\s+/).filter(Boolean);
    const setA = new Set(norm(textA));
    const setB = new Set(norm(textB));
    const shared = [];
    const onlyA = [];
    const onlyB = [];
    setA.forEach((w) => { if (setB.has(w)) shared.push(w); else onlyA.push(w); });
    setB.forEach((w) => { if (!setA.has(w)) onlyB.push(w); });
    const unionSize = new Set([...setA, ...setB]).size || 1;
    return {
      shared, onlyA, onlyB,
      distancePct: Math.round((1 - shared.length / unionSize) * 100)
    };
  }

  window.C07_DATA = {
    DIMENSIONS,
    SCENARIOS,
    isArabicText,
    esc,
    buildCustomScenario,
    wordDiff,
    formatTime,
    tokenOverlapStats
  };
}());
