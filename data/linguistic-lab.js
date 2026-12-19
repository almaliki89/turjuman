/* بيانات المختبر اللغوي ومحترف المترجم — مستندة إلى مراجع المنهج ووحداته الفعلية */
window.LINGUISTIC_LAB = {
  /* =========================================================================
     01. SENTENCE ANATOMY — تشريح الجملة وبنيتها الدلالية والنحوية
     ========================================================================= */
  anatomy: [
    {
      id: 'anat-contrastive-svo',
      unitId: 'contrastive-01',
      bookTitle: 'نحو تقابلي بين الإنجليزية والعربية',
      domain: 'نحو تقابلي',
      title: 'ترتيب الجملة الفعليّة والاسمية والبؤرة الإعلامية',
      en: 'The students answered the difficult questions quickly.',
      tense: 'الماضي البسيط (Past Simple) — حدث مكتمل منجز',
      structure: 'جملة إنجليزية إلزامية الترتيب (SVO + Adv)',
      focusSummary: 'تثبت الإنجليزية الفاعل أولاً لغياب الإعراب الظاهر؛ بينما تمنح العربية المترجم قراراً أسلوبياً بين البدء بالحدث (جملة فعلية) أو بالفاعل (جملة اسمية) أو بالحال.',
      enTokens: [
        { text: 'The students', syn: 'فاعل (Subject)', sem: 'المنفّذ (Agent)', info: 'معلومة سابقة (Theme)', note: 'البدء بالفاعل إلزامي في الإنجليزية لأن ترتيب الكلمات هو الضامن لوظيفته.' },
        { text: 'answered', syn: 'فعل ماضٍ (Verb)', sem: 'الحدث / الفعل (Action)', info: 'بداية الخبر (Rheme)', note: 'يتأخر الفعل في الإنجليزية بعد الفاعل، ويجوز تقديمه عربياً ليحمل زخم الحدث.' },
        { text: 'the difficult questions', syn: 'مفعول به (Direct Object)', sem: 'المتأثر (Patient)', info: 'نواة الخبر الجديد', note: 'الصفة تسبق الموصوف في الإنجليزية (difficult questions) وتتبع الاسم في العربية.' },
        { text: 'quickly', syn: 'ظرف حال (Adverbial)', sem: 'الكيفية (Manner)', info: 'تذييل وصفي', note: 'يُترجم عربياً بحال أو مفعول مطلق أو جار ومجرور («بسرعة» / «إجابةً سريعة»).' }
      ],
      variants: [
        {
          key: 'vso',
          label: 'جملة فعلية (VSO) — سرد حيادي',
          structureName: 'فعل + فاعل + مفعول + جار ومجرور',
          focusRule: 'إبراز الحدث نفسه بوصفه الخبر الرئيسي في السرد.',
          implication: 'الأكثر طبيعيةً في السرد والخبر العربي؛ تخفّف ثقل «الطلاب أجابوا» المنسوخة عن الإنجليزية.',
          arTokens: [
            { text: 'أجابَ', syn: 'فعل ماضٍ', sem: 'الحدث', info: 'نقطة الانطلاق' },
            { text: 'الطلابُ', syn: 'فاعل مرفوع', sem: 'المنفّذ', info: 'المسند إليه' },
            { text: 'عن الأسئلةِ الصعبةِ', syn: 'متعلّق بالفعل (مفعول غير مباشر)', sem: 'المتأثر', info: 'البؤرة' },
            { text: 'بسرعةٍ.', syn: 'شبه جملة (حال)', sem: 'الكيفية', info: 'تخصيص الأداء' }
          ]
        },
        {
          key: 'svo',
          label: 'جملة اسمية (SVO) — توكيد الفاعل',
          structureName: 'مبتدأ + خبر فعلي',
          focusRule: 'تقديم «الطلاب» للرد على سؤال: مَن الذي أجاب؟ أو للمقابلة مع طرف آخر.',
          implication: 'تُختار عند وجود مقابلة («أما الطلاب فأجابوا...»)، وإلا بدت متأثرة بترتيب الأصل الإنجليزي.',
          arTokens: [
            { text: 'الطلابُ', syn: 'مبتدأ مرفوع', sem: 'المنفّذ', info: 'البؤرة المتقدمة (Theme)' },
            { text: 'أجابوا', syn: 'فعل + واو الجماعة (خبر)', sem: 'الحدث', info: 'المسند' },
            { text: 'عن الأسئلةِ الصعبةِ', syn: 'جار ومجرور', sem: 'المتأثر', info: 'تتمة الخبر' },
            { text: 'بسرعةٍ.', syn: 'حال / كيفية', sem: 'الكيفية', info: 'تذييل' }
          ]
        },
        {
          key: 'fronting',
          label: 'تقديم الحال/الوسيلة — بؤرة الكيفية',
          structureName: 'تقديم شبه الجملة + فعل + فاعل',
          focusRule: 'تقديم «بسرعة» يجعل الإيقاع والزمن هما محور الدهشة أو التقييم.',
          implication: 'استثمار حرّية الترتيب العربية التي يسمح بها الإعراب؛ لا يُنصح بها إلا حين يتطلب السياق إبراز السرعة.',
          arTokens: [
            { text: 'بسرعةٍ لافتةٍ', syn: 'جار ومجرور مقدّم', sem: 'الكيفية', info: 'بؤرة التركيز (Focus)' },
            { text: 'أجابَ', syn: 'فعل ماضٍ', sem: 'الحدث', info: 'المسند' },
            { text: 'الطلابُ', syn: 'فاعل مرفوع', sem: 'المنفّذ', info: 'المسند إليه' },
            { text: 'عن الأسئلةِ الصعبةِ.', syn: 'متعلّق بالفعل', sem: 'المتأثر', info: 'معلومة مكملة' }
          ]
        }
      ]
    },
    {
      id: 'anat-legal-shall',
      unitId: 'basics-01',
      bookTitle: 'أساسيات الترجمة',
      domain: 'ترجمة قانونية',
      title: 'صيغة الإلزام العقدي وفاعله في النصوص القانونية',
      en: 'The Tenant shall pay the monthly rent in advance.',
      tense: 'إلزام تشريعي/عقدي (Deontic Modality — shall ليست مستقبلاً)',
      structure: 'بنية إلزامية رسمية (Party + shall + Base Verb + Object + Manner)',
      focusSummary: 'في العقود الإنجليزية تعني «shall» الإلزام القانوني الملزم لا الزمن المستقبل؛ وترجمتها إلى «سيدفع» تُسقط الصفة الإلزامية وتُحوّل العقد إلى توقّع.',
      enTokens: [
        { text: 'The Tenant', syn: 'فاعل (Subject)', sem: 'الملتزِم (Obligor / Agent)', info: 'طرف العقد المحدّد (Theme)', note: 'يُعرّف بحرف كبير في العقود للدلالة على طرف معرّف في ديباجة العقد.' },
        { text: 'shall pay', syn: 'فعل إلزام + مصدر', sem: 'التزام تعاقدي ملزم', info: 'نواة الحكم القانوني', note: 'تُنقل في الفقه القانوني العربي بالمضارع المجرّد («يدفع») أو بصيغة («يلتزم المستأجر بدفع»).' },
        { text: 'the monthly rent', syn: 'مفعول به', sem: 'محل الالتزام (Theme/Object)', info: 'موضوع الأداء', note: 'دقة التحديد («الأجرة الشهرية» / «الإيجار الشهري») تمنع النزاع.' },
        { text: 'in advance', syn: 'ظرف زمني/كيفي', sem: 'شرط التوقيت (Temporal Condition)', info: 'قيد التنفيذ', note: '«مقدّماً» — قيد جوهري يحدد وقت استحقاق الدفع.' }
      ],
      variants: [
        {
          key: 'vso',
          label: 'مضارع تشريعي (القاعدة القانونية)',
          structureName: 'فعل مضارع ملزِم + فاعل + مفعول + ظرف',
          focusRule: 'العربية القانونية تعبّر عن الإلزام بالمضارع الدال على الثبوت دون «سوف».',
          implication: 'أدق صياغة عقدية موجزة؛ تلتزم بمبدأ الأمانة للشكل لأن الصيغة نفسها هي الحكم.',
          arTokens: [
            { text: 'يدفعُ', syn: 'فعل مضارع للإلزام', sem: 'التزام ملزم', info: 'بداية الحكم' },
            { text: 'المستأجرُ', syn: 'فاعل مرفوع', sem: 'الطرف الملتزم', info: 'الفاعل القانوني' },
            { text: 'الإيجارَ الشهريَّ', syn: 'مفعول به منصوب', sem: 'محل الالتزام', info: 'المتعلّق' },
            { text: 'مقدّماً.', syn: 'ظرف زمان/حال', sem: 'شرط الأداء', info: 'قيد زمني' }
          ]
        },
        {
          key: 'svo',
          label: 'صيغة الالتزام الصريح (يلتزم الطرف)',
          structureName: 'فعل التزام + فاعل + مصدر مؤول/صريح',
          focusRule: 'إظهار الإلزام لفظياً عبر «يلتزم... بـ» عند تعدد الأطراف والبنود.',
          implication: 'تمنع أي لبس مع الوصف الإخباري، ومفضلة في عقود الإذعان واللوائح الحديثة.',
          arTokens: [
            { text: 'يلتزمُ', syn: 'فعل مضارع للوجوب', sem: 'إلزام صريح', info: 'مفتاح الوجوب' },
            { text: 'المستأجرُ', syn: 'فاعل', sem: 'الطرف الملتزم', info: 'المسند إليه' },
            { text: 'بدفعِ الإيجارِ الشهريِّ', syn: 'جار ومجرور (مصدر)', sem: 'محل الالتزام', info: 'المتعلق' },
            { text: 'مقدّماً.', syn: 'ظرف حال', sem: 'شرط التوقيت', info: 'القيد' }
          ]
        }
      ]
    },
    {
      id: 'anat-media-passive',
      unitId: 'media-02',
      bookTitle: 'ترجمة النصوص الإعلامية',
      domain: 'ترجمة إعلامية',
      title: 'المبني للمجهول وتغييب الفاعل في الخبر السياسي',
      en: 'Dozens of protesters were arrested during the night.',
      tense: 'الماضي المبني للمجهول (Past Simple Passive)',
      structure: 'مفعول به مُقدَّم كنائب فاعل + فعل مجهول + ظرف زمان',
      focusSummary: 'تكثر الإنجليزية الصحفية من المبني للمجهول لتقديم المتأثر أو لحجب الفاعل سياسياً؛ والعربية الفصيحة تفضّل غالباً «اعتقلت السلطات» أو «أُلقي القبض على» أو استخدام المبني للمجهول مع الانتباه لعدم اختلاق فاعل غير مذكور.',
      enTokens: [
        { text: 'Dozens of protesters', syn: 'نائب فاعل (Patient-Subject)', sem: 'المتأثر (Patient)', info: 'موضع الابتداء الإخباري', note: 'تقديم الضحايا أو المتأثرين يجذب القارئ منذ الكلمة الأولى.' },
        { text: 'were arrested', syn: 'فعل ماضٍ مبني للمجهول', sem: 'الحدث الأمني', info: 'الخبر المركزي', note: 'حُذف الفاعل (by police)؛ على المترجم الحذر من إضافته إذا كان النص يتعمد تغييبه.' },
        { text: 'during the night', syn: 'شبه جملة زمانية', sem: 'الإطار الزمني (Temporal)', info: 'خلفية الخبر', note: '«خلال الليل» أو «ليلاً» — تحديد التوقيت في ختام الجملة.' }
      ],
      variants: [
        {
          key: 'vso',
          label: 'مبني للمجهول أمين للأصل (بلا اختلاق فاعل)',
          structureName: 'فعل مبني للمجهول + نائب فاعل + ظرف',
          focusRule: 'البدء بالفعل المجهول يحافظ على إخفاء الفاعل دون تبني رواية غير منصوص عليها.',
          implication: 'الأكثر أمانة مهنية في الخبر الحساس حيث لا يجوز للمترجم تسمية جهة لم يذكرها المصدر.',
          arTokens: [
            { text: 'اعتُقِلَ', syn: 'فعل ماضٍ مبني للمجهول', sem: 'الحدث', info: 'مطلع الخبر' },
            { text: 'عشراتُ المتظاهرين', syn: 'نائب فاعل مرفوع', sem: 'المتأثر', info: 'بؤرة الخبر' },
            { text: 'خلال الليل.', syn: 'ظرف زمان', sem: 'التوقيت', info: 'الإطار' }
          ]
        },
        {
          key: 'nominal',
          label: 'المطاوعة / المصدر الخبري (تخفيف المجهول)',
          structureName: 'فعل لازم/مصدر + شبه جملة',
          focusRule: 'توظيف صيغ مثل «تعرّض... للاعتقال» أو عنوان اسمي في الصحافة العربية.',
          implication: 'تمنح سلاسة إخبارية وتُبقي التركيز على «عشرات المتظاهرين» كما في بداية الجملة الإنجليزية.',
          arTokens: [
            { text: 'اعتقالُ', syn: 'مصدر مرفوع (عنوان خبري)', sem: 'الحدث الاسمى', info: 'تصدير الحدث' },
            { text: 'عشراتِ المتظاهرين', syn: 'مضاف إليه', sem: 'المتأثر', info: 'البؤرة' },
            { text: 'خلال الليل.', syn: 'ظرف زمان', sem: 'التوقيت', info: 'الزمان' }
          ]
        }
      ]
    },
    {
      id: 'anat-existential-fronting',
      unitId: 'contrastive-01',
      bookTitle: 'نحو تقابلي بين الإنجليزية والعربية',
      domain: 'نحو تقابلي',
      title: 'الجملة الوجودية وتقديم الخبر الظرفي',
      en: 'There is a growing consensus among researchers on this issue.',
      tense: 'المضارع البسيط الوجودي (Existential Present)',
      structure: 'فاعل صوري (Dummy There) + فعل كينونة + مبتدأ مؤخّر نكرة',
      focusSummary: 'تستخدم الإنجليزية «There is» لتأخير الاسم النكرة الجديد في الجملة؛ أما العربية فتستغني عن «هناك» المترجمة حرفياً وتقدّم الظرف أو تستعمل فعلاً دالاً على الوجود والتنامي.',
      enTokens: [
        { text: 'There is', syn: 'تركيب وجودي صوري', sem: 'تقرير الوجود (Existence)', info: 'تمهيد تقديمي فارغ معجمياً', note: '«There» ليست ظرف مكان هنا؛ ترجمتها بـ«هناك» دائماً بصمة ترجمة حرفية.' },
        { text: 'a growing consensus', syn: 'مبتدأ منطقي مؤخر (نكرة)', sem: 'الموجود / الظاهرة', info: 'المعلومة الجديدة (Focus)', note: 'اجتماع النكرة مع الصفة (إجماع متنامٍ) يؤخر في اللغتين ليبرز كخبر جديد.' },
        { text: 'among researchers', syn: 'شبه جملة مكانية مجازية', sem: 'النطاق / الفئة (Scope)', info: 'تحديد الحاملين للظاهرة', note: '«بين الباحثين» أو «لدى الباحثين».' },
        { text: 'on this issue', syn: 'متعلّق بالاسم (Prepositional Modifier)', sem: 'الموضوع (Topic)', note: '«بشأن هذه القضية / حول هذه المسألة».', info: 'الإطار الموضوعي' }
      ],
      variants: [
        {
          key: 'fronting',
          label: 'تقديم الخبر أو الفعل الدلالي (عربي فصيح)',
          structureName: 'فعل دال على التحقق + فاعل نكرة + متعلقات',
          focusRule: 'الاستعاضة عن «يوجد هناك» بفعل عربي حيّ مثل «يسود» أو «يتنامى» أو تقديم الجار والمجرور.',
          implication: 'يحذف الركاكة الإنجليزية ويحوّل الصيغة الجامدة إلى جملة عربية طبيعية محكمة.',
          arTokens: [
            { text: 'يسودُ', syn: 'فعل مضارع دال على التحقق', sem: 'الحضور والشيوع', info: 'بديل There is' },
            { text: 'بين الباحثين', syn: 'ظرف مكان متعلّق', sem: 'النطاق', info: 'تخصيص الفئة' },
            { text: 'إجماعٌ متنامٍ', syn: 'فاعل مؤخّر نكرة', sem: 'الظاهرة', info: 'المعلومة الجديدة' },
            { text: 'حول هذه المسألة.', syn: 'متعلق بالموضوع', sem: 'المجال', info: 'ختام التحديد' }
          ]
        },
        {
          key: 'svo',
          label: 'ترجمة مقاربة (وجود «هناك»)',
          structureName: 'خبر مقدم (هناك) + مبتدأ مؤخر',
          focusRule: 'إبقاء «هناك» في بداية الجملة كإشارة وجودية معنوية.',
          implication: 'مفهومة وشائعة في الصحافة الحديثة، لكن الإكثار منها يُضعف الفصاحة مقارنة بالفعل المخصوص.',
          arTokens: [
            { text: 'ثَمّةَ / هناك', syn: 'اسم إشارة للمكان (خبر مقدم)', sem: 'الوجود', info: 'مدخل وجودي' },
            { text: 'إجماعٌ متنامٍ', syn: 'مبتدأ مؤخر', sem: 'الظاهرة', info: 'المعلومة الجديدة' },
            { text: 'بين الباحثين', syn: 'شبه جملة صفة', sem: 'النطاق', info: 'تخصيص' },
            { text: 'بشأن هذه القضية.', syn: 'متعلّق', sem: 'الموضوع', info: 'تتمة' }
          ]
        }
      ]
    },
    {
      id: 'anat-literary-neg-inversion',
      unitId: 'contrastive-01',
      bookTitle: 'نحو تقابلي بين الإنجليزية والعربية',
      domain: 'ترجمة أدبية',
      title: 'القلب التركيبي للتوكيد النفيي في السرد الأدبي',
      en: 'Never had the old fisherman seen a sea so calm before dawn.',
      tense: 'الماضي التام المقلوب (Past Perfect with Negative Inversion)',
      structure: 'ظرف نفي متصدر + فعل مساعد + فاعل + اسم مفعول + مفعول + حال',
      focusSummary: 'تقلب الإنجليزية الفعل المساعد قبل الفاعل بعد «Never» لإحداث رهبة أسلوبية؛ والعربية لا تقلب بتلك الصورة بل تحقق الأثر ذاته بأداة النفي القاطعة («قطّ» / «لم يسبق لـ... أن»).',
      enTokens: [
        { text: 'Never', syn: 'ظرف نفي متصدر للتوكيد', sem: 'نفي مطلق زمني', info: 'بؤرة التوكيد الانفعالي', note: 'تصديره يفرض قلباً نحوياً في الإنجليزية (had the fisherman).' },
        { text: 'had ... seen', syn: 'فعل ماضٍ تام منشق', sem: 'الخبرة البصرية الممتدة', info: 'إطار ما قبل الحدث', note: 'الانشقاق النحوي بين had وseen علامة أسلوبية أدبية.' },
        { text: 'the old fisherman', syn: 'فاعل محصور بين الفعلين', sem: 'المُدرِك (Experiencer)', info: 'الشخصية المحورية', note: 'دوره الدلالي «مُدرِك/مُجرِّب» لا منفّذ حركة.' },
        { text: 'a sea so calm', syn: 'مفعول به + صفة مؤخرة', sem: 'المُدرَك (Phenomenon)', info: 'موضوع الدهشة', note: 'تأخير الصفة (so calm) في الإنجليزية يمنحها وقعاً شعرياً يجب حفظه.' },
        { text: 'before dawn', syn: 'ظرف زمان', sem: 'التوقيت (Temporal)', info: 'المشهد الزمني', note: '«قبيل الفجر» بالتصغير أو التحديد تمنح الجو الأدبي.' }
      ],
      variants: [
        {
          key: 'vso',
          label: 'صياغة أدبية عربية (قطّ + حفظ الإيقاع)',
          structureName: 'نفي جازم + فعل + فاعل + مفعول + نعت + ظرف',
          focusRule: 'نقل التوكيد بـ«لم... قطّ» أو «ما رأى... قطّ» مع إبقاء الصفة متأخرة لتفجير المفاجأة.',
          implication: 'تنقل الرهبة الأسلوبية دون إدخال تركيب هجين مثل «أبداً لم يرَ».',
          arTokens: [
            { text: 'لم يَرَ', syn: 'جزم ونفي', sem: 'نفي التجربة', info: 'مطلع قاطع' },
            { text: 'الصيّادُ العجوزُ', syn: 'فاعل مرفوع + نعت', sem: 'المُدرِك', info: 'الشخصية' },
            { text: 'قَطُّ', syn: 'ظرف استغراق للماضي', sem: 'نفي الإطلاق', info: 'مقابل Never الأدبي' },
            { text: 'بحراً بهذا السكونِ', syn: 'مفعول به + بدل وصف', sem: 'المُدرَك', info: 'بؤرة الجمال' },
            { text: 'قُبيلَ الفجر.', syn: 'ظرف زمان', sem: 'التوقيت', info: 'إطار المشهد' }
          ]
        },
        {
          key: 'fronting',
          label: 'صيغة الاستغراق الزمني (ما سبق أن...)',
          structureName: 'نفي + فعل سبق + مصدر مؤول',
          focusRule: 'تفكيك الماضي التام بصيغة «لم يسبق للصياد... أن رأى» لتأكيد الاستثنائية عبر العمر كله.',
          implication: 'تُبرز البعد التراكمي للزمن التام (Past Perfect) بوضوح كبير في النثر الحكائي.',
          arTokens: [
            { text: 'لم يسبقْ', syn: 'نفي + فعل تام الدلالة', sem: 'انتفاء السوابق', info: 'مكافئ Past Perfect' },
            { text: 'للصيّاد العجوزِ', syn: 'جار ومجرور', sem: 'المُدرِك', info: 'صاحب الخبرة' },
            { text: 'أنْ شهدَ', syn: 'مصدر مؤول (فاعل)', sem: 'المعاينة', info: 'الحدث' },
            { text: 'بحراً بمثل هذا السكونِ', syn: 'مفعول به ومتممه', sem: 'المُدرَك', info: 'البؤرة' },
            { text: 'قُبيل الفجر.', syn: 'ظرف زمان', sem: 'التوقيت', info: 'ختام المشهد' }
          ]
        }
      ]
    },
    {
      id: 'anat-advanced-split',
      unitId: 'advanced-05',
      bookTitle: 'الترجمة المتقدمة من الإنجليزية إلى العربية',
      domain: 'ترجمة',
      title: 'تفكيك الجملة الإنجليزية الطويلة إلى جمل عربية مترابطة',
      en: 'Despite facing unprecedented financial constraints, the institute launched three initiatives aimed at training young translators.',
      tense: 'الماضي مع جملة اعتراضية ونعتية مختزلة (Reduced Relative)',
      structure: 'عبارة استدراكية + جملة رئيسية + نعت فعلي مختزل',
      focusSummary: 'تحتمل الإنجليزية تكديس العبارات الثانوية حول فعل واحد رئيسي؛ بينما تميل العربية المحكمة إلى تفكيك الكتلة عبر الواو أو الفاء أو «التي تهدف إلى» لمنع انقطاع النفس الدلالي.',
      enTokens: [
        { text: 'Despite facing unprecedented financial constraints,', syn: 'عبارة استدراكية مقدمة', sem: 'المانع/التحدي (Concessive)', info: 'خلفية الموقف (Theme)', note: '«رغم ما واجهه من قيود مالية غير مسبوقة» — تحويل اسم الفعل facing إلى فعل يريح الجملة العربية.' },
        { text: 'the institute', syn: 'فاعل رئيسي', sem: 'المنفّذ (Agent)', info: 'صاحب المبادرة', note: 'يمكن تقديمه بعد «رغم» أو البدء به عبر «أطلق المعهد رغم...».' },
        { text: 'launched three initiatives', syn: 'فعل + مفعول به', sem: 'الفعل والإنتاج', info: 'نواة الخبر', note: '«أطلق ثلاث مبادرات» — تلازم طبيعي في العربية المؤسسية.' },
        { text: 'aimed at training young translators', syn: 'نعت مختزل (Past Participle Clause)', sem: 'الغاية (Purpose)', info: 'تفصيل الغاية', note: 'تُفكّك في العربية بجملة صلة («ترمي إلى» / «تهدف إلى»).' }
      ],
      variants: [
        {
          key: 'vso',
          label: 'تصديـر الحدث مع تأخير الاستدراك (سلس جداً)',
          structureName: 'فعل + فاعل + مفعول + جملة نعتية + استدراك',
          focusRule: 'البدء بالحدث الرئيسي («أطلق المعهد») يربط القارئ بالنتيجة فوراً قبل عرض العقبات.',
          implication: 'مثالية للأخبار والتقارير لأنها تمنع تعليق الفاعل طويلاً في مطلع الجملة.',
          arTokens: [
            { text: 'أطلقَ المعهدُ', syn: 'فعل + فاعل', sem: 'الحدث والمنفذ', info: 'بداية الخبر' },
            { text: 'ثلاثَ مبادراتٍ', syn: 'مفعول به', sem: 'المُنتَج', info: 'نواة الإنجاز' },
            { text: 'تهدفُ إلى تدريب المترجمين الشباب،', syn: 'جملة نعتية', sem: 'الغاية', info: 'الهدف' },
            { text: 'رغم ما يواجههُ من قيودٍ ماليةٍ غيرِ مسبوقة.', syn: 'استدراك متأخر', sem: 'التحدي', info: 'تقدير الصعوبة' }
          ]
        },
        {
          key: 'fronting',
          label: 'تصدير الاستدراك (بناء التحدي ثم الإنجاز)',
          structureName: 'رغم + جملة استدراكية + إلا أن / فقد + فعل',
          focusRule: 'إبقاء الاستدراك أولاً يضخّم قيمة الإنجاز في ذهن القارئ عبر التدرّج.',
          implication: 'تتطلب ربطاً عربياً واضحاً (مثل الواو أو «فقد») لكي لا تبدو الجملة مفككة بعد الفاصلة.',
          arTokens: [
            { text: 'على الرغم من القيودِ الماليةِ غيرِ المسبوقةِ التي واجهها،', syn: 'جار ومجرور + صلة', sem: 'العائق', info: 'تمهيد التحدي' },
            { text: 'فقد أطلقَ المعهدُ', syn: 'فاء الربط + فعل + فاعل', sem: 'الحسم', info: 'كسر العائق' },
            { text: 'ثلاثَ مبادراتٍ', syn: 'مفعول به', sem: 'المُنتَج', info: 'الإنجاز' },
            { text: 'تستهدفُ تدريبَ المترجمين الشباب.', syn: 'جملة نعتية', sem: 'الغاية', info: 'البؤرة الختامية' }
          ]
        }
      ]
    }
  ],

  /* =========================================================================
     02. MEANING SPECTRUM — طيف المعنى السياقي للكلمة
     ========================================================================= */
  spectrum: [
    {
      word: 'consideration',
      pos: 'اسم (Noun)',
      origin: 'قضية شائكة بين السياق العام والقانوني والأكاديمي',
      unitId: 'legalterms-01',
      bookTitle: 'المصطلحات القانونية في العقود الإنجليزية',
      senses: [
        {
          id: 'cons-legal',
          domain: 'ترجمة قانونية',
          register: 'عقدي / تشريعي شديد التقييد',
          ar: 'العِوَض / المقابل التعاقدي',
          trap: 'ترجمتها بـ«الاعتبار» أو «التقدير» في العقد يُبطل فهم ركن المعاوضة!',
          collocations: ['valuable consideration', 'in consideration of', 'lack of consideration'],
          meaning: 'البَدَل أو المنفعة المتبادلة التي تمنح العقد قوته الملزمة في القانون الأنجلوسكسوني.',
          exampleEn: 'In consideration of the mutual promises herein, the parties agree as follows.',
          exampleAr: 'مقابل الوعود المتبادلة الواردة في هذا العقد، اتفق الطرفان على ما يلي.',
          unitRef: 'legalterms-01'
        },
        {
          id: 'cons-academic',
          domain: 'منهجية بحث',
          register: 'أكاديمي / تحليلي',
          ar: 'الدراسة / النظر في / الاعتبار المنهجي',
          trap: 'لا تُختزل إلى «عوض»، بل تعبّر عن تمحيص متأنٍ لعناصر البحث.',
          collocations: ['careful consideration', 'take into consideration', 'under consideration'],
          meaning: 'التأمّل المنظّم أو دراسة عامل مؤثر في تحليل النص أو فرضية البحث.',
          exampleEn: 'Cultural context requires careful consideration before choosing a domestication strategy.',
          exampleAr: 'يتطلب السياق الثقافي نظراً متأنياً قبل اختيار استراتيجية التوطين.',
          unitRef: 'map-02'
        },
        {
          id: 'cons-general',
          domain: 'ترجمة',
          register: 'تواصلي / مهني عام',
          ar: 'المراعاة / اللطف / تقدير مشاعر الآخرين',
          trap: 'استعمال «مقابل مالي» في سياق إنساني يفسد الدلالة تماماً.',
          collocations: ['show consideration for', 'out of consideration'],
          meaning: 'مراعاة ظروف الغير واحترام راحتهم في التعامل اليومي أو المهني.',
          exampleEn: 'Please show consideration for other guests in the reading room.',
          exampleAr: 'يُرجى مراعاة راحة الروّاد الآخرين في قاعة القراءة.',
          unitRef: 'basics-09'
        },
        {
          id: 'cons-admin',
          domain: 'ترجمة إعلامية',
          register: 'إداري / صحفي',
          ar: 'قيد البحث / قيد الدرس',
          trap: '«تحت الاعتبار» ركيكة؛ العربية الإدارية الفصيحة تقول «قيد الدرس» أو «قيد النظر».',
          collocations: ['currently under consideration', 'give consideration to'],
          meaning: 'مسألة أو مقترح مطروح حالياً على طاولة اللجنة أو الإدارة للبتّ فيه.',
          exampleEn: 'Three reform proposals are currently under consideration by the council.',
          exampleAr: 'ثلاثة مقترحات إصلاحية مطروحة حالياً قيد الدرس لدى المجلس.',
          unitRef: 'media-05'
        }
      ]
    },
    {
      word: 'charge',
      pos: 'اسم / فعل (Noun / Verb)',
      origin: 'تعدد المعنى والاشتراك اللفظي (Polysemy)',
      unitId: 'basics-09',
      bookTitle: 'أساسيات الترجمة',
      senses: [
        {
          id: 'chg-legal',
          domain: 'ترجمة قانونية',
          register: 'قضائي / جنائي',
          ar: 'تُهمة / توجيه اتهام رسمي',
          trap: '«شحنة» أو «رسوم» في محضر محكمة خطأ فادح يقلب المعنى.',
          collocations: ['bring a charge', 'drop the charges', 'face criminal charges'],
          meaning: 'الادعاء الرسمي المنسوب إلى متهم أمام النيابة أو المحكمة.',
          exampleEn: 'The prosecutor dropped all charges due to insufficient evidence.',
          exampleAr: 'أسقط الادعاء العام جميع التهم لعدم كفاية الأدلة.',
          unitRef: 'legalguide-03'
        },
        {
          id: 'chg-finance',
          domain: 'ترجمة',
          register: 'مهني / تجاري / خدمي',
          ar: 'رسوم / أتعاب / يتقاضى مقابلاً',
          trap: 'ترجمتها بـ«اتهام» عند الحديث عن الفواتير أو الخدمات.',
          collocations: ['free of charge', 'service charge', 'extra charges'],
          meaning: 'المبلغ المالي المستحق مقابل خدمة أو رسوم إضافية.',
          exampleEn: 'Delivery is free of charge for orders placed before noon.',
          exampleAr: 'التوصيل مجاني (دون رسوم) للطلبات المقدّمة قبل الظهر.',
          unitRef: 'basics-09'
        },
        {
          id: 'chg-admin',
          domain: 'ترجمة إعلامية',
          register: 'مؤسسي / إداري',
          ar: 'مسؤولية / عُهدة / يتولّى قيادة',
          trap: '«في شحنة» حرفية ساذجة؛ السياق يدل على التفويض الإداري.',
          collocations: ['in charge of', 'take charge of', 'put in charge'],
          meaning: 'تولي زمام القيادة أو الإشراف المباشر على فريق أو مشروع.',
          exampleEn: 'She was placed in charge of the editorial desk during the crisis.',
          exampleAr: 'تولّت مسؤولية مكتب التحرير خلال الأزمة.',
          unitRef: 'basics-09'
        },
        {
          id: 'chg-tech',
          domain: 'ترجمة',
          register: 'تقني / فيزيائي',
          ar: 'شحنة كهربائية / شحن بطارية',
          trap: 'واضحة سياقياً، لكنها تفيد في التفريق بين الدلالة المجردة والحسية.',
          collocations: ['electric charge', 'positive charge', 'hold a charge'],
          meaning: 'الطاقة الكهربائية المخزونة أو الكامنة في جسم أو بطارية.',
          exampleEn: 'The device holds a full charge for twelve hours.',
          exampleAr: 'يحتفظ الجهاز بشحنه الكامل اثنتي عشرة ساعة.',
          unitRef: 'basics-09'
        }
      ]
    },
    {
      word: 'execute',
      pos: 'فعل (Verb)',
      origin: 'من الإنجاز العقدي إلى التنفيذ الجنائي',
      unitId: 'legalguide-02',
      bookTitle: 'المترجم القانوني في الميدان',
      senses: [
        {
          id: 'exe-contract',
          domain: 'ترجمة قانونية',
          register: 'عقدي / توثيقي',
          ar: 'يُبرِم / يوقّع ويُنفّذ العقد رسمياً',
          trap: '«يعدم العقد» كارثة معجمية ناتجة عن القاموس العام دون قراءة المجال!',
          collocations: ['execute a contract', 'duly executed', 'execute a deed'],
          meaning: 'استكمال إجراءات التوقيع والتوثيق التي تجعل الوثيقة القانونية نافذة.',
          exampleEn: 'This agreement shall take effect once duly executed by both parties.',
          exampleAr: 'يسري هذا الاتفاق فور إبرامه وتوقيعه أصولاً من الطرفين.',
          unitRef: 'legalguide-02'
        },
        {
          id: 'exe-criminal',
          domain: 'ترجمة إعلامية',
          register: 'قضائي / خبري',
          ar: 'ينفّذ حكم الإعدام',
          trap: 'لا تُعمّم على كل أمر قانوني؛ لا تعني الإعدام إلا في سياق العقوبة على شخص.',
          collocations: ['execute a prisoner', 'stay of execution'],
          meaning: 'تطبيق عقوبة الموت الصادرة بحكم قضائي.',
          exampleEn: 'The court granted a stay of execution pending appeal.',
          exampleAr: 'أمرت المحكمة بوقف تنفيذ حكم الإعدام ريثما يُبتّ في الاستئناف.',
          unitRef: 'legalguide-03'
        },
        {
          id: 'exe-project',
          domain: 'ترجمة',
          register: 'مهني / إداري / فني',
          ar: 'ينفّذ خطة / يُنجز بدقة',
          trap: 'نقلها بمعنى العقوبة عند الحديث عن البرامج أو التصاميم.',
          collocations: ['execute a plan', 'execute a command', 'poorly executed'],
          meaning: 'وضع خطة أو أمر تقني أو عمل إبداعي موضع التنفيذ الفعلي.',
          exampleEn: 'The translation strategy was thoughtfully planned and cleanly executed.',
          exampleAr: 'خُطّطت استراتيجية الترجمة بعناية ونُفّذت بإتقان.',
          unitRef: 'between-05'
        }
      ]
    },
    {
      word: 'serve',
      pos: 'فعل (Verb)',
      origin: 'تباين المعنى بين المحكمة والإعلام والحياة العامة',
      unitId: 'legalguide-03',
      bookTitle: 'المترجم القانوني في الميدان',
      senses: [
        {
          id: 'srv-legal',
          domain: 'ترجمة قانونية',
          register: 'إجرائي / قضائي',
          ar: 'يُبلِّغ رسمياً (أوراق دعوى / استدعاء)',
          trap: '«يخدم مذكرة استدعاء» ترجمة حرفية مرفوضة في المحاكم العربية.',
          collocations: ['serve a summons', 'serve notice', 'serve legal papers'],
          meaning: 'تسليم الإخطار أو لائحة الدعوى القضائية إلى الخصم وفق الأصول القانونية.',
          exampleEn: 'The defendant was formally served with a court summons.',
          exampleAr: 'بُلِّغ المدّعى عليه رسمياً بمذكرة استدعاء للمحكمة.',
          unitRef: 'legalguide-03'
        },
        {
          id: 'srv-sentence',
          domain: 'ترجمة إعلامية',
          register: 'قضائي / إخباري',
          ar: 'يقضي مدة العقوبة / محكوميته',
          trap: '«يخدم خمس سنوات» نقل حرفي يخلط بين الخدمة والقضاء.',
          collocations: ['serve a sentence', 'serve time', 'serve a term in office'],
          meaning: 'إمضاء المدة المقررة في السجن أو في منصب عام منتخب.',
          exampleEn: 'He served three years in prison before his conviction was overturned.',
          exampleAr: 'قضى ثلاث سنوات في السجن قبل نقض إدانته.',
          unitRef: 'media-06'
        },
        {
          id: 'srv-purpose',
          domain: 'نظرية',
          register: 'أكاديمي / تحليلي',
          ar: 'يُحقّق غاية / يؤدي وظيفة',
          trap: '«يخدم» مقبولة مجازياً، لكن «يؤدي وظيفة» أدق في كتابة الأبحاث.',
          collocations: ['serve a purpose', 'serve as a model', 'serve the reader'],
          meaning: 'تلبية هدف تواصلي أو وظيفة نصية وفق نظرية الغرض (Skopos).',
          exampleEn: 'Footnotes should serve the target reader rather than display erudition.',
          exampleAr: 'ينبغي أن تؤدي الحواشي وظيفةً للقارئ المستهدف لا أن تكون لاستعراض المعرفة.',
          unitRef: 'critical-04'
        }
      ]
    },
    {
      word: 'case',
      pos: 'اسم (Noun)',
      origin: 'من الحجة الجدلية إلى الدعوى القضائية',
      unitId: 'basics-12',
      bookTitle: 'أساسيات الترجمة',
      senses: [
        {
          id: 'case-arg',
          domain: 'منهجية بحث',
          register: 'أكاديمي / تداولي',
          ar: 'حُجّة / مسوّغ منطقي',
          trap: '«صنع قضية» عند ترجمة make a case خطأ تلازم شائع.',
          collocations: ['make a strong case for', 'build a case', 'compelling case'],
          meaning: 'تقديم مجموعة أدلة وبراهين متماسكة لدعم رأي أو أطروحة.',
          exampleEn: 'The committee made a strong case for raising taxes.',
          exampleAr: 'قدّمت اللجنة حجّة قوية لرفع الضرائب.',
          unitRef: 'basics-12'
        },
        {
          id: 'case-legal',
          domain: 'ترجمة قانونية',
          register: 'قضائي',
          ar: 'دعوى / قضية منظورة أمام المحكمة',
          trap: 'الخلط بين «قضية إعلامية» و«دعوى قضائية» في المحاضر الرسمية.',
          collocations: ['file a case', 'win a case', 'dismiss the case'],
          meaning: 'النزاع القانوني المرفوع أمام القضاء للفصل فيه.',
          exampleEn: 'The judge dismissed the case for lack of jurisdiction.',
          exampleAr: 'ردّ القاضي الدعوى لعدم الاختصاص.',
          unitRef: 'legalguide-03'
        },
        {
          id: 'case-study',
          domain: 'منهجية بحث',
          register: 'أكاديمي',
          ar: 'حالة دراسية / حالة خاصة',
          trap: '—',
          collocations: ['case study', 'in most cases', 'special case'],
          meaning: 'نموذج عيني محدّد يُدرس لاستخلاص قاعدة أو ظاهرة ترجمية.',
          exampleEn: 'Each literary metaphor is treated as a distinct translation case.',
          exampleAr: 'تُعامل كل استعارة أدبية بوصفها حالة ترجمية مستقلة.',
          unitRef: 'map-06'
        }
      ]
    },
    {
      word: 'interest',
      pos: 'اسم (Noun)',
      origin: 'المصلحة والاهتمام والفائدة المالية',
      unitId: 'between-04',
      bookTitle: 'بين الإنجليزية والعربية',
      senses: [
        {
          id: 'int-finance',
          domain: 'ترجمة',
          register: 'اقتصادي / مصرفي / قانوني',
          ar: 'فائدة مالية / عائد / حصة ملكية',
          trap: 'ترجمة interest rate بـ«معدل الاهتمام»! يجب قراءة التلازم (rate / bearing / conflict).',
          collocations: ['interest rate', 'interest-bearing', 'controlling interest'],
          meaning: 'العائد المحسوب على رأس المال أو الحصة القانونية في ملكية أصل.',
          exampleEn: 'Rising interest rates slowed down mortgage borrowing.',
          exampleAr: 'أدّى ارتفاع أسعار الفائدة إلى تباطؤ الاقتراض العقاري.',
          unitRef: 'advanced-07'
        },
        {
          id: 'int-pol',
          domain: 'ترجمة إعلامية',
          register: 'سياسي / قانوني',
          ar: 'مصلحة (عامة / قومية / متعارضة)',
          trap: '«اهتمام عام» أضعف بكثير من «مصلحة عامة» في صياغة القرارات.',
          collocations: ['public interest', 'conflict of interest', 'best interests'],
          meaning: 'المنفعة أو الغرض المحمي قانونياً أو سياسياً لطرف أو للمجتمع.',
          exampleEn: 'Officials must disclose any potential conflict of interest.',
          exampleAr: 'يجب على المسؤولين الإفصاح عن أي تضارب محتمل في المصالح.',
          unitRef: 'media-05'
        },
        {
          id: 'int-gen',
          domain: 'ترجمة',
          register: 'عام / تعليمي',
          ar: 'اهتمام / شغف',
          trap: '—',
          collocations: ['take an interest in', 'arouse interest', 'shared interest'],
          meaning: 'ميل ذهني وفضول معرفي تجاه موضوع أو نشاط.',
          exampleEn: 'Early exposure to bilingual poetry sparked her interest in translation.',
          exampleAr: 'أوقد اطّلاعها المبكر على الشعر الثنائي اهتمامها بالترجمة.',
          unitRef: 'between-04'
        }
      ]
    }
  ],

  /* =========================================================================
     03. REGISTER & TONE STUDIO — مرسم الأسلوب والمستوى اللغوي (٦ مستويات)
     ========================================================================= */
  registers: [
    {
      id: 'reg-policy-delay',
      title: 'الاعتذار عن التأخير وتعديل الموعد',
      unitId: 'elimam-07',
      bookTitle: 'الترجمة الأدبية بين العربية والإنجليزية',
      baseIdea: 'إبلاغ الطرف المقابل بأن تسليم العمل سيتأخر يومين بسبب مراجعة إضافية لضمان الجودة.',
      versions: {
        formal: {
          label: 'رسمي (Formal)',
          en: 'We regret to inform you that the submission will be postponed by forty-eight hours to allow for final verification.',
          ar: 'يؤسفنا إحاطتكم علماً بأن موعد التسليم سيُرجأ ثماني وأربعين ساعةً لاستكمال المراجعة الختامية والتدقيق.',
          lexical: ['regret to inform ← يؤسفنا إحاطتكم علماً', 'postponed ← سيُرجأ', 'verification ← التدقيق'],
          structure: 'توظيف صيغة الجمع المؤسسي، وتجنب الاختصارات، واستعمال المجهول أو المصدر المؤدب لتخفيف وقع الخبر.',
          tone: 'رصين، مسافة مهنية واضحة، يخاطب بصيغة الجمع للتبجيل.'
        },
        informal: {
          label: 'غير رسمي (Informal)',
          en: 'Sorry, we need two more days to double-check everything before we send it over!',
          ar: 'عذراً، نحتاج إلى يومين إضافيين لمراجعة كل التفاصيل بدقة قبل أن نرسلها إليك.',
          lexical: ['Sorry ← عذراً / المعذرة', 'double-check ← مراجعة ثانية', 'send it over ← نرسلها'],
          structure: 'جمل قصيرة مباشرة، ضمائر متكلم ومخاطب صريحة، وبلا مقدمات بروتوكولية.',
          tone: 'ودي، عفوي، قريب من المتلقي دون تكلف.'
        },
        academic: {
          label: 'أكاديمي (Academic)',
          en: 'Owing to the necessity of secondary textual verification, the final delivery has been rescheduled by a two-day interval.',
          ar: 'نظراً لمتطلبات التحقق النصي الثانوي، أُعيدَت جدولة التسليم النهائي بفارق يومين.',
          lexical: ['Owing to ← نظراً لـ', 'textual verification ← التحقق النصي', 'rescheduled ← أُعيدت جدولة'],
          structure: 'تصدير السبب المنهجي (Nominalization)، ونبرة موضوعية منزّهة عن الانفعال الشخصي.',
          tone: 'محايد، تحليلي، يركّز على السبب الإجرائي لا على الاعتذار العاطفي.'
        },
        literary: {
          label: 'أدبي (Literary)',
          en: 'The pages still ask for two quiet days of dusk and scrutiny before they leave our desk.',
          ar: 'لا تزال الصفحاتُ تطلبُ يومينِ من التمهّلِ والتأملِ قبل أن تغادرَ طاولةَ المترجم.',
          lexical: ['ask for ← تطلب', 'quiet days ← يومين من التمهّل', 'leave our desk ← تغادر طاولة المترجم'],
          structure: 'أنسنة الصفحات (Personification)، وإيقاع مرسل يقدّم الصورة والتأمل على الإخطار الجاف.',
          tone: 'تأملي، مصوّر، يُعلي من قيمة الصنعة والأناة.'
        },
        professional: {
          label: 'مهني / مؤسسي (Professional)',
          en: 'To ensure quality assurance compliance, our team has shifted the delivery deadline by two business days (new target: Thursday).',
          ar: 'حرصاً على استيفاء معايير ضبط الجودة، عدّل فريقنا موعد التسليم يومَي عمل ليصبح يوم الخميس.',
          lexical: ['quality assurance compliance ← استيفاء معايير ضبط الجودة', 'business days ← يومي عمل'],
          structure: 'تقديم الغاية العملية (To ensure...) ثم ذكر القرار والموعد البديل بدقة تنفيذية.',
          tone: 'مباشر، موثوق، موجّه بالحل والشفافية الإجرائية.'
        },
        journalistic: {
          label: 'صحفي / إعلامي (Journalistic)',
          en: 'Sources confirmed a 48-hour delay in the release of the report amid a final editorial review.',
          ar: 'أفادت مصادر بتأجيل إصدار التقرير ثماني وأربعين ساعة وسط مراجعة تحريرية أخيرة.',
          lexical: ['Sources confirmed ← أفادت مصادر', 'release ← إصدار', 'amid ← وسط'],
          structure: 'بدء بالفعل الإخباري المسند إلى مصدر، ثم الحدث، ثم الظرف المصاحب بإيجاز.',
          tone: 'تقريري، متوازن، ينسب الخبر ويختزل التفاصيل.'
        }
      }
    },
    {
      id: 'reg-water-shortage',
      title: 'أزمة ندرة المياه وسبل المعالجة',
      unitId: 'media-05',
      bookTitle: 'ترجمة النصوص الإعلامية',
      baseIdea: 'بيان واقع تناقص الموارد المائية والحاجة إلى ترشيد الاستهلاك.',
      versions: {
        formal: {
          label: 'رسمي (Formal)',
          en: 'Citizens are hereby urged to rationalize water consumption in light of declining seasonal reserves.',
          ar: 'تُهيب الجهات المختصة بالمواطنين ترشيد استهلاك المياه في ضوء تراجع المخزون الموسمي.',
          lexical: ['hereby urged ← تُهيب', 'rationalize ← ترشيد', 'in light of ← في ضوء'],
          structure: 'أسلوب النداء المؤسسي («تُهيب بـ») واستخدام المصادر الصريحة المنضبطة.',
          tone: 'حازم، مسؤول، بصيغة التوجيه العام.'
        },
        informal: {
          label: 'غير رسمي (Informal)',
          en: 'Water levels are getting really low this season, so we all need to watch how much we use.',
          ar: 'مستوى المياه انخفض كثيراً هذا الموسم، لذا علينا جميعاً الانتباه لكمية استهلاكنا.',
          lexical: ['getting really low ← انخفض كثيراً', 'watch how much ← الانتباه لكمية'],
          structure: 'ربط سببي بسيط («لذا») وضمير جماعي شامل («علينا جميعاً»).',
          tone: 'إنساني قريب، خالٍ من الصيغ السلطوية.'
        },
        academic: {
          label: 'أكاديمي (Academic)',
          en: 'Empirical hydrological indicators demonstrate a sustained depletion of aquifers, necessitating demand-side conservation policies.',
          ar: 'تُظهر المؤشرات الهيدرولوجية الميدانية استنزافاً متواصلاً للخزّانات الجوفية، مما يستوجب سياسات لترشيد الطلب.',
          lexical: ['Empirical ← ميدانية', 'depletion ← استنزاف', 'necessitating ← يستوجب'],
          structure: 'توظيف المصطلح التخصصي والتسلسل البرهاني من المعطى إلى النتيجة اللازمة.',
          tone: 'علمي موثّق، محايد تماماً، يخاطب الباحثين وصناع القرار.'
        },
        literary: {
          label: 'أدبي (Literary)',
          en: 'The wells grew lean beneath a thirsty summer, whispering that every drop must now be kept as treasure.',
          ar: 'غاضَ ماءُ الآبارِ تحت قيظِ صيفٍ ظامئ، كأنما يهمسُ أنَّ كلَّ قطرةٍ غدت أمانةً تُصان.',
          lexical: ['grew lean ← غاضَ', 'thirsty summer ← صيف ظامئ', 'whispering ← يهمس'],
          structure: 'لغة استعارية حسّية وجمل متوازية تستدعي الإيقاع الوجداني.',
          tone: 'شاعري، تأثري، يستثير الوعي عبر الصورة لا عبر الأمر.'
        },
        professional: {
          label: 'مهني / مؤسسي (Professional)',
          en: 'Due to a 18% drop in reservoir capacity, Phase II conservation protocols take effect across all municipal facilities.',
          ar: 'نظراً لانخفاض سعة الخزّانات بنسبة ١٨٪، تدخل إجراءات المرحلة الثانية للترشيد حيّز التنفيذ في جميع المرافق.',
          lexical: ['capacity ← سعة', 'protocols ← إجراءات', 'take effect ← تدخل حيّز التنفيذ'],
          structure: 'ذكر المعطى الرقمي أولاً، ثم الإجراء التشغيلي ونطاق تطبيقه المباشر.',
          tone: 'عملي، رقمي، إجرائي محدّد.'
        },
        journalistic: {
          label: 'صحفي / إعلامي (Journalistic)',
          en: 'Severe drought forces new water rationing measures as reservoir levels hit a five-year low.',
          ar: 'جفاف حادّ يفرض تدابير جديدة لتقنين المياه مع بلوغ الخزّانات أدنى مستوى منذ خمس سنوات.',
          lexical: ['forces ← يفرض', 'rationing measures ← تدابير تقنين', 'hit a low ← بلوغ أدنى مستوى'],
          structure: 'تقديم السبب والنتيجة في جملة خبرية مكثفة، وإبراز المفارقة الزمنية.',
          tone: 'مشدود الإيقاع، إخباري، يبرز أثر الحدث مباشرة.'
        }
      }
    },
    {
      id: 'reg-translation-fidelity',
      title: 'حرية المترجم وحدود التصرف في النص',
      unitId: 'critical-01',
      bookTitle: 'مدخل نقدي إلى دراسات الترجمة',
      baseIdea: 'مناقشة علاقة المترجم بالنص الأصلي عند تعارض الشكل مع الوضوح.',
      versions: {
        formal: {
          label: 'رسمي (Formal)',
          en: 'Translators are expected to preserve source intent while ensuring full clarity in the target language.',
          ar: 'يُنتظَر من المترجم أن يصون مقاصد النص الأصل مع ضمان الوضوح التام في اللغة الهدف.',
          lexical: ['preserve ← يصون', 'source intent ← مقاصد النص الأصل'],
          structure: 'صيغة معيارية واضحة تحدد الواجب الوظيفي بدقة.',
          tone: 'توجيهي متزن.'
        },
        informal: {
          label: 'غير رسمي (Informal)',
          en: 'Don’t stick to every single word if it makes the Arabic sound stiff—keep the real point clear.',
          ar: 'لا تتمسّك بكل كلمة حرفياً إذا جعلت العربية ثقيلة؛ المهم أن يبقى المعنى الحقيقي واضحاً.',
          lexical: ['stick to ← تتمسّك بـ', 'sound stiff ← تبدو ثقيلة'],
          structure: 'خطاب مباشر بصيغة الأمر التوضيحي وأدوات النصح العملي.',
          tone: 'تعليمي ودود ومباشر.'
        },
        academic: {
          label: 'أكاديمي (Academic)',
          en: 'Where formal equivalence compromises communicative intelligibility, functional adaptation becomes methodologically defensible.',
          ar: 'حيثما يخلّ التكافؤ الشكلي بوضوح التواصل، يغدو التكيّف الوظيفي مسوَّغاً من الناحية المنهجية.',
          lexical: ['formal equivalence ← التكافؤ الشكلي', 'intelligibility ← وضوح التواصل', 'defensible ← مسوَّغاً'],
          structure: 'شرطية معرفية مركبة ومصطلحات نظرية دقيقة من أدبيات نايدا ونيومارك.',
          tone: 'نظري، برهاني، مصطلحي.'
        },
        literary: {
          label: 'أدبي (Literary)',
          en: 'A faithful translator follows the spirit’s footprints, not the rigid shadow of isolated letters.',
          ar: 'المترجمُ الأمينُ يقتفي أثرَ المعنى الحيّ، لا ظلالَ الحروفِ الجامدة.',
          lexical: ['spirit’s footprints ← أثر المعنى الحي', 'rigid shadow ← ظلال جامدة'],
          structure: 'مقابلة بلاغية (الطباق بين الحي والجامد) وصورة مجازية مكثفة.',
          tone: 'بليغ، حكَمي، ذو نبرة جمالية.'
        },
        professional: {
          label: 'مهني / مؤسسي (Professional)',
          en: 'Prioritize target-audience readability over literal syntax unless handling binding legal or regulatory clauses.',
          ar: 'قدِّم يسرَ القراءة للجمهور المستهدف على التطابق النحوي الحرفي، ما لم يكن النص بنداً قانونياً أو تنظيمياً ملزِماً.',
          lexical: ['Prioritize ← قدّم', 'readability ← يسر القراءة', 'binding ← ملزِم'],
          structure: 'قاعدة تنفيذية متبوعة باستثناء محدّد (unless...) صالح لإرشادات العمل.',
          tone: 'معياري، حاسم، تطبيقي.'
        },
        journalistic: {
          label: 'صحفي / إعلامي (Journalistic)',
          en: 'Experts warn that word-for-word translation blurs key messages, urging focus on natural Arabic phrasing.',
          ar: 'يحذّر مختصون من أن الترجمة الحرفية تُضبّب الرسالة الأساسية، داعين إلى التركيز على الصياغة العربية الطبيعية.',
          lexical: ['warn ← يحذر', 'blurs ← تُضبّب', 'urging ← داعين إلى'],
          structure: 'تأطير الفكرة كخبر تحليلي منسوب إلى مختصين مع استخدام الحال.',
          tone: 'إخباري تحليلي.'
        }
      }
    }
  ],

  /* =========================================================================
     04. COLLOCATION EXPLORER — مستكشف التلازمات اللفظية من المنهج
     ========================================================================= */
  collocations: [
    {
      id: 'col-decision',
      pivotEn: 'decision',
      pivotAr: 'قرار',
      domain: 'ترجمة',
      unitId: 'basics-12',
      bookTitle: 'أساسيات الترجمة',
      partners: [
        { en: 'make / take a decision', ar: 'يتّخذ قراراً', trap: 'يصنع قراراً', kind: 'فعل + اسم', note: '«اتخذ» هو الفعل الملازم في الفصحى الحديثة للقرار الاختياري.' },
        { en: 'reach a decision', ar: 'يتوصّل إلى قرار', trap: 'يصل قراراً', kind: 'فعل + حرف + اسم', note: 'يُستعمل بعد مداولات أو نقاش مطول.' },
        { en: 'reverse / overturn a decision', ar: 'يعدل عن قرار / ينقض قراراً', trap: 'يعكس قراراً', kind: 'فعل + اسم', note: 'في القضاء «ينقض الحكم/القرار»، وفي الإدارة «يعدل عن القرار».' },
        { en: 'binding decision', ar: 'قرار ملزِم', trap: 'قرار رابط', kind: 'صفة + اسم', note: 'تلازم عقدي وإداري شائع.' }
      ]
    },
    {
      id: 'col-survey',
      pivotEn: 'survey / study',
      pivotAr: 'مسح / دراسة',
      domain: 'منهجية بحث',
      unitId: 'basics-13',
      bookTitle: 'أساسيات الترجمة',
      partners: [
        { en: 'carry out / conduct a survey', ar: 'يجري مسحاً / دراسةً', trap: 'يحمل مسحاً', kind: 'فعل + اسم', note: '«أجرى» هو الفعل المختص بالدراسات والاستطلاعات لا «حمل».' },
        { en: 'comprehensive study', ar: 'دراسة مستفيضة / شاملة', trap: 'دراسة متفاهمة', kind: 'صفة + اسم', note: 'وصف الاتساع والعمق البحثي.' },
        { en: 'yield findings', ar: 'تُسفر عن نتائج', trap: 'تستسلم لنتائج', kind: 'فعل + اسم', note: 'انتبه لـ yield هنا: تعني «تُثمر / تسفر عن» لا «تخضع».' }
      ]
    },
    {
      id: 'col-crime',
      pivotEn: 'crime / breach',
      pivotAr: 'جريمة / إخلال',
      domain: 'ترجمة قانونية',
      unitId: 'legalterms-05',
      bookTitle: 'المصطلحات القانونية في العقود الإنجليزية',
      partners: [
        { en: 'commit a crime', ar: 'يرتكب جريمةً', trap: 'يعمل جريمة', kind: 'فعل + اسم', note: '«ارتكب» يلازم الأفعال المحظورة والمخالفات.' },
        { en: 'commit a breach of contract', ar: 'يرتكب إخلالاً بالعقد / يخلّ بالعقد', trap: 'يعمل خرقاً للعقد', kind: 'فعل + اسم', note: 'التصريف الأفضل عربياً: «يُخلّ بالعقد».' },
        { en: 'material breach', ar: 'إخلال جوهري', trap: 'خرق مادي', kind: 'صفة + اسم', note: '«material» في القانون تعني «جوهري ومؤثر في أصل العقد» لا «ملموس مادياً».' },
        { en: 'remedy a breach', ar: 'يُصلح الإخلال / يتدارك الإخلال', trap: 'يداوي الخرق', kind: 'فعل + اسم', note: 'في سياق العقود تعني إزالة أثر المخالفة خلال المهلة الممنوحة.' }
      ]
    },
    {
      id: 'col-attention',
      pivotEn: 'attention',
      pivotAr: 'انتباه / اهتمام',
      domain: 'ترجمة',
      unitId: 'basics-12',
      bookTitle: 'أساسيات الترجمة',
      partners: [
        { en: 'pay attention to', ar: 'ينتبه إلى / يولي اهتماماً لـ', trap: 'يدفع انتباهاً', kind: 'فعل + اسم', note: 'يُختصر غالباً بفعل واحد أو بـ«أولى عناية/اهتماماً».' },
        { en: 'draw attention to', ar: 'يلفت الانتباه إلى / يسلّط الضوء على', trap: 'يرسم انتباهاً', kind: 'فعل + اسم', note: '«draw» هنا بمعنى الجذب واللفت لا الرسم.' },
        { en: 'undivided attention', ar: 'انتباه كامل / اهتمام غير منقوص', trap: 'انتباه غير مقسّم', kind: 'صفة + اسم', note: 'انصباب التركيز دون تشتت.' }
      ]
    },
    {
      id: 'col-measures',
      pivotEn: 'measures / steps',
      pivotAr: 'تدابير / خطوات',
      domain: 'ترجمة إعلامية',
      unitId: 'media-05',
      bookTitle: 'ترجمة النصوص الإعلامية',
      partners: [
        { en: 'take stringent measures', ar: 'يتّخذ تدابير صارمة', trap: 'يأخذ قياسات مشدودة', kind: 'فعل + صفة + اسم', note: '«measures» هنا ليست مقاسات هندسية بل إجراءات وتدابير.' },
        { en: 'implement precautionary measures', ar: 'يطبّق إجراءات احترازية', trap: 'ينفذ قياسات حذرة', kind: 'فعل + صفة + اسم', note: 'تلازم ثابت في البيانات الصحية والأمنية.' },
        { en: 'ease restrictions', ar: 'يُخفّف القيود', trap: 'يسهّل التحفظات', kind: 'فعل + اسم', note: 'شائع في التقارير الاقتصادية والإعلامية.' }
      ]
    },
    {
      id: 'col-rain',
      pivotEn: 'rain / weather',
      pivotAr: 'مطر / طقس',
      domain: 'ترجمة',
      unitId: 'basics-12',
      bookTitle: 'أساسيات الترجمة',
      partners: [
        { en: 'heavy rain / downpour', ar: 'أمطار غزيرة / وابل', trap: 'مطر ثقيل', kind: 'صفة + اسم', note: 'الوزن الثقيل في الإنجليزية يقابله الغزارة والشدة في العربية.' },
        { en: 'bitter cold', ar: 'برد قارس', trap: 'برد مرّ', kind: 'صفة + اسم', note: '«قارس» هي الصفة التاريخية الملازمة للبرد الشديد.' },
        { en: 'strong wind', ar: 'رياح عاتية / شديدة', trap: 'ريح قوية العضلات', kind: 'صفة + اسم', note: 'تنوّع الصفة العربية بحسب درجات الشدة (هبوب، عاصف، عاتية).' }
      ]
    },
    {
      id: 'col-evidence',
      pivotEn: 'evidence / proof',
      pivotAr: 'دليل / بيّنة',
      domain: 'ترجمة قانونية',
      unitId: 'legalguide-05',
      bookTitle: 'المترجم القانوني في الميدان',
      partners: [
        { en: 'adduce / present evidence', ar: 'يُقدّم بيّنةً / يسوق دليلاً', trap: 'يحضر دليلًا', kind: 'فعل + اسم', note: '«يسوق دليلاً» و«يقدم بيّنة» من لغة المرافعات الأصيلة.' },
        { en: 'conclusive evidence', ar: 'دليل قاطع / بيّنة جازمة', trap: 'دليل مختتم', kind: 'صفة + اسم', note: 'لا يُرَد ولا يقبل الشك.' },
        { en: 'circumstantial evidence', ar: 'قرينة / دليل ظرفي', trap: 'دليل مناسباتي', kind: 'صفة + اسم', note: 'تُميّز عن الدليل المباشر.' }
      ]
    },
    {
      id: 'col-metaphor',
      pivotEn: 'impression / effect',
      pivotAr: 'أثر / انطباع',
      domain: 'ترجمة أدبية',
      unitId: 'ghazala-02',
      bookTitle: 'كتاب في الترجمة الأدبية',
      partners: [
        { en: 'leave a lasting impression', ar: 'يترك أثراً باقياً / انطباعاً عميقاً', trap: 'يغادر طبعة طويلة', kind: 'فعل + صفة + اسم', note: '«leave» هنا بمعنى الإبقاء والإحداث لا المغادرة.' },
        { en: 'strike a chord', ar: 'يمسّ وتراً حسّاساً / يلقى صدىً', trap: 'يضرب حبلاً', kind: 'تعبير تلازمي مجازي', note: 'صورة موسيقية تعبّر عن التجاوب الوجداني.' },
        { en: 'break the silence', ar: 'يكسر الصمت / يقطع الصمت', trap: 'يحطم السكوت', kind: 'فعل + اسم', note: 'تلازم مشترك في الأدب والإعلام.' }
      ]
    }
  ],

  /* =========================================================================
     08. TRANSLATOR SCENARIO SIMULATOR — محاكي مواقف المترجم الاحترافي
     ========================================================================= */
  scenarios: [
    {
      id: 'scen-legal-nda',
      title: 'بند سرّية وعدم إفصاح في عقد شراكة تجارية',
      domain: 'ترجمة قانونية',
      unitId: 'legalterms-01',
      sourceText: 'The Receiving Party shall hold all Confidential Information in strict confidence and shall not disclose such information to any third party without prior written consent.',
      brief: 'أنت مترجم معتمد لدى شركة تقنية تتفاوض على اتفاقية سرية (NDA) مع شريك عربي، والنص سيُوقَّع ليصبح مرجعاً تعاقدياً ملزِماً أمام القضاء.',
      stages: [
        {
          id: 'audience',
          title: '١. تحديد الجمهور المستهدف',
          prompt: 'لمن تُكتب هذه الترجمة أولاً، وما أفق توقعه؟',
          options: [
            { id: 'aud-counsel', label: 'المستشارون القانونيون وأطراف العقد والمحاكم التجارية', scoreNote: 'اختيار دقيق: يتطلب لغة عقدية محكمة خالية من المجاز أو التلطيف.', impact: 'يفرض التقيد بالمصطلح التعاقدي الصارم وضبط الإحالات.', optimal: true },
            { id: 'aud-public', label: 'جمهور العملاء العام في نشرة تسويقية مبسطة', scoreNote: 'تحذير: التبسيط الزائد في العقود قد يُضيع أركان الالتزام القانوني.', impact: 'قد يغريك بتخفيف «shall» أو حذف «third party»، مما يُضعف الحماية القانونية.', optimal: false },
            { id: 'aud-students', label: 'طلاب مبتدئون يقرؤون شرحاً تمهيدياً', scoreNote: 'غير مناسب: وثيقة التوقيع لا تتحمل شروحاً تعليمية داخل المتن.', impact: 'إدراج حواشٍ تفسيرية داخل البند يُربك الصياغة الإلزامية.', optimal: false }
          ]
        },
        {
          id: 'texttype',
          title: '٢. تصنيف نوع النص ووظيفته (Skopos)',
          prompt: 'ما الوظيفة الحاسمة لهذا المقطع الإنجليزي؟',
          options: [
            { id: 'tt-normative', label: 'نص معياري مُنشئ للالتزام والحظر القانوني (Operative / Legal)', scoreNote: 'صواب منهجي: الشكل والبنية هنا هما المعنى والالتزام نفسه.', impact: 'يحكم معالجة «shall» (الالتزام) و«shall not» (الحظر القطعي).', optimal: true },
            { id: 'tt-informative', label: 'نص إخباري يصف عادةً متوقعة في المستقبل', scoreNote: 'خطأ في تصنيف الوظيفة: يترتب عليه ترجمة «shall» بصيغة «سوف يلتزم».', impact: 'يحوّل الإلزام الفوري إلى وعد مستقبلي ضعيف الإلزام.', optimal: false }
          ]
        },
        {
          id: 'context',
          title: '٣. قراءة السياق وحدود الضمان',
          prompt: 'ما الخطر الكامن في عبارة «without prior written consent»؟',
          options: [
            { id: 'ctx-prior', label: 'اجتماع القيدين معاً: أن تكون الموافقة «مسبقة» و«مكتوبة» لا شفهية ولا لاحقة', scoreNote: 'انتباه دقيق: إسقاط «مسبقة» أو «خطية» يفتح ثغرة إثبات خطيرة.', impact: 'يُلزمك بالحفاظ على الصفتين المتلازمتين («موافقة خطية مسبقة»).', optimal: true },
            { id: 'ctx-implied', label: 'يكفي القول «دون إذن الطرف الآخر» لأن الإذن يعني الكتابة ضمناً', scoreNote: 'مخاطرة قانونية: في النزاعات لا يُفترض ما لم يُنصّ عليه صراحةً.', impact: 'يُضعف موقف الطرف المفصح إذا ادّعى الطرف الآخر إذناً شفهياً.', optimal: false }
          ]
        },
        {
          id: 'terminology',
          title: '٤. اختيار المصطلح المحوري',
          prompt: 'كيف تترجم «The Receiving Party» و«third party»؟',
          options: [
            { id: 'term-exact', label: '«الطرف المتلقّي» و«أي طرف ثالث / غير»', scoreNote: 'مصطلح عقدي مستقر يطابق المصطلحات المعرّفة في ديباجة العقود العربية.', impact: 'يضمن اتساق الإحالات عبر كامل بنود الاتفاقية.', optimal: true },
            { id: 'term-loose', label: '«الشخص الذي استلم الورق» و«الناس الخارجيين»', scoreNote: 'انحراف أسلوبي خطير يخرج النص عن سجل العقود.', impact: 'يُفقد الوثيقة اعتبارها القانوني ويعرّض المصطلح للاضطراب.', optimal: false }
          ]
        },
        {
          id: 'strategy',
          title: '٥. استراتيجية الصياغة الإلزامية',
          prompt: 'أي معالجة أنسب لصيغة «shall hold ... and shall not disclose»؟',
          options: [
            { id: 'str-deontic', label: 'الأمانة للبنية الإلزامية: «يلتزم الطرف المتلقّي بحفظ... ويُحظَر عليه / ولا يجوز له الإفصاح...»', scoreNote: 'أفضل استراتيجية: توضح الإلزام الإيجابي والحظر السلبي بفصاحة قانونية عربية.', impact: 'تحقق التكافؤ التشريعي والوضوح التركيبي معاً.', optimal: true },
            { id: 'str-future', label: 'الترجمة الزمنية الحرفية: «سوف يمسك الطرف... وسوف لا يكشف...»', scoreNote: 'حرفية مضللة: «يمسك» ركيكة و«سوف» تضعف الإلزام القانوني.', impact: 'تُنتج نصاً مترجماً ثقيلاً ومطعوناً في إلزاميته.', optimal: false }
          ]
        }
      ],
      recommendedDraft: 'يلتزم الطرف المتلقّي بالمحافظة التامة على سرّية جميع المعلومات السرّية، ولا يجوز له الإفصاح عنها لأي طرف ثالث دون الحصول على موافقة خطية مسبقة.'
    },
    {
      id: 'scen-media-diplomatic',
      title: 'تصريح دبلوماسي متحفّظ حول مفاوضات متعثرة',
      domain: 'ترجمة إعلامية',
      unitId: 'media-05',
      sourceText: 'The envoy stopped short of blaming either side, noting only that substantive gaps remain ahead of next week’s talks.',
      brief: 'تترجم برقية لوكالة أنباء عربية رصينة. كل كلمة في التصريح الدبلوماسي موزونة لتفادي تحميل جهة محددة مسؤولية التعثر.',
      stages: [
        {
          id: 'audience',
          title: '١. الجمهور ومنبر النشر',
          prompt: 'أين يُنشر هذا النص وكيف يقرؤه المتلقي؟',
          options: [
            { id: 'aud-wire', label: 'نشرة إخبارية سياسية لقرّاء يتابعون التوازنات الدبلوماسية بدقة', scoreNote: 'صواب: النبرة هنا محايدة وتنقل التحفّظ كما هو.', impact: 'يمنع التهويل الصحفي أو تحوير درجة التحفّظ.', optimal: true },
            { id: 'aud-tabloid', label: 'عنوان إثارة سريع يبحث عن صدام ومواجهة', scoreNote: 'تحريف مهني: تحويل «stopped short of blaming» إلى «هاجم الطرفين» خيانة للخبر.', impact: 'يختلق موقفاً سياسياً لم يصدر عن المبعوث.', optimal: false }
          ]
        },
        {
          id: 'texttype',
          title: '٢. وظيفة النص ونبرته',
          prompt: 'ما الدور الدلالي لعبارة «stopped short of» و«noting only»؟',
          options: [
            { id: 'tt-hedge', label: 'تقييد التحفّظ الدبلوماسي (Hedging): الامتناع المتعمّد عن إلقاء اللوم', scoreNote: 'قراءة دقيقة: القوة هنا في الإحجام الدبلوماسي المدروس.', impact: 'يستوجب صيغة مثل «امتنع عن توجيه اللوم» أو «أحجم عن تحميل أيّ من الطرفين».', optimal: true },
            { id: 'tt-fail', label: 'التوقف المفاجئ عن الكلام لعجز المبعوث', scoreNote: 'سوء فهم للاصطلاح الصحفي «stop short of + -ing».', impact: 'يعطي معنى كاريكاتيرياً مغلوطاً عن الحدث.', optimal: false }
          ]
        },
        {
          id: 'context',
          title: '٣. تحليل «substantive gaps»',
          prompt: 'ماذا يقصد المبعوث بـ«substantive gaps»؟',
          options: [
            { id: 'ctx-sub', label: 'فجوات/خلافات جوهرية تمسّ صلب الملف التفاوضي لا تفاصيله الشكلية', scoreNote: 'دقيق: «جوهرية» تقابل substantive تماماً في العربية الدبلوماسية.', impact: 'تتجنب الحرفية الملتبسة مثل «فراغات مادية».', optimal: true },
            { id: 'ctx-lit', label: 'ثغرات موضوعية بسيطة', scoreNote: 'تخفيف يخل بدرجة خطورة التعثر المعلنة.', impact: 'يوحي بقرب الاتفاق خلافاً لنبرة المبعوث.', optimal: false }
          ]
        },
        {
          id: 'terminology',
          title: '٤. المصطلح الإعلامي الملائم',
          prompt: 'كيف تنقل «envoy» و«either side»؟',
          options: [
            { id: 'term-dip', label: '«المبعوث» و«أيٍّ من الطرفين / الجانبين»', scoreNote: 'تلازم دبلوماسي طبيعي ومحايد.', impact: 'يصون التوازن بين المتفاوضين.', optimal: true },
            { id: 'term-loose', label: '«الرسول» و«أحد الفريقين»', scoreNote: 'خروج عن المعجم السياسي الإعلامي المستقر.', impact: 'يربك سياق البرقية الدبلوماسية.', optimal: false }
          ]
        },
        {
          id: 'strategy',
          title: '٥. استراتيجية التركيب العربي',
          prompt: 'ما أنسب ربط للجملة العربية الإخبارية؟',
          options: [
            { id: 'str-news', label: 'البدء بالفعل الإخباري: «أحجم المبعوث عن... مكتفياً بالإشارة إلى...»', scoreNote: 'صياغة إخبارية رشيقة تحفظ التدرج الدلالي من الامتناع إلى الاكتفاء.', impact: 'تنقل الإيجاز الصحفي وتماسك الخبر.', optimal: true },
            { id: 'str-lit', label: 'محاكاة ترتيب الاسم الإنجليزي: «المبعوث توقف قصيراً عن لوم...»', scoreNote: 'حرفية ثقيلة تكشف عجمة التركيب فوراً.', impact: 'تفشل في نقل التعبير الاصطلاحي.', optimal: false }
          ]
        }
      ],
      recommendedDraft: 'أحجم المبعوث عن توجيه اللوم إلى أيٍّ من الطرفين، مكتفياً بالإشارة إلى أن ثغراتٍ/فجواتٍ جوهريةً لا تزال قائمةً قبيل محادثات الأسبوع المقبل.'
    },
    {
      id: 'scen-literary-voice',
      title: 'حوار روائي ومفارقة ثقافية في نص أدبي',
      domain: 'ترجمة أدبية',
      unitId: 'landers-01',
      sourceText: '“Don’t look at me like I’m the prodigal son,” he muttered, pulling his coat tighter against the November chill.',
      brief: 'مقطع من رواية حديثة يدور فيها توتر عائلي صامت في ليلة باردة. المطلوب نقل الصوت الدرامي والإحالة الثقافية دون تحويل الرواية إلى هامش تعليمي.',
      stages: [
        {
          id: 'audience',
          title: '١. قارئ الرواية وتجربته',
          prompt: 'ما الذي ينتظره قارئ النص الأدبي من المترجم هنا؟',
          options: [
            { id: 'aud-reader', label: 'انسياباً سردياً وإحساساً بالصوت الداخلي دون توقفات أو شروح ثقيلة', scoreNote: 'جوهر الترجمة الأدبية: التجربة الشعورية أولاً.', impact: 'تفضّل الحل السياقي المدمج على الحواشي الطويلة في الحوار.', optimal: true },
            { id: 'aud-linguist', label: 'حاشية من خمسة أسطر تشرح سياق التعبير في القواميس', scoreNote: 'الحاشية في وسط الحوار الروائي تقطع التماهي الدرامي.', impact: 'تُخرج القارئ من المشهد البارد إلى قاعة درس.', optimal: false }
          ]
        },
        {
          id: 'texttype',
          title: '٢. وظيفة الحوار والحدث المصاحب',
          prompt: 'كيف يتفاعل الحوار مع حركة «pulling his coat tighter»؟',
          options: [
            { id: 'tt-drama', label: 'الحوار متذمر خافت والحركة الجسدية تجسّد الانكماش الدفاعي والبرد معاً', scoreNote: 'قراءة حساسة للنص الأدبي: الكلمة والحركة تبنيان التوتر نفسه.', impact: 'اختيار «تمتم» مع «وهو يشدّ معطفه عليه» يحفظ التزامن الحسي.', optimal: true },
            { id: 'tt-flat', label: 'القول جاف والحركة مجرد تفصيل زخرفي ثانوي', scoreNote: 'إغفال الدلالة النفسية في النص السردي.', impact: 'يُسطّح الجملة إلى نقل إخباري بارد.', optimal: false }
          ]
        },
        {
          id: 'context',
          title: '٣. التعامل مع الإحالة «the prodigal son»',
          prompt: 'كيف تنقل «the prodigal son» (الابن الضال / التائب العائد) إلى القارئ العربي؟',
          options: [
            { id: 'ctx-recog', label: '«الابن الضال» — عبارة مألوفة أدبياً في العربية وتحفظ نبرة التهكم الذاتي', scoreNote: 'موفق: لها رصيد أدبي عربي معروف ولا تحتاج تفسيراً مفسِداً للإيقاع.', impact: 'تصون صوت الشخصية المتهكّم دون حاشية.', optimal: true },
            { id: 'ctx-omit', label: 'استبدالها بـ«كأنني مذنب» فقط دون أي إشارة لصورة العائد', scoreNote: 'خسارة للإيحاء العائلي والثقافي الكامل في التعبير.', impact: 'تفقد الجملة إيقاعها المألوف.', optimal: false }
          ]
        },
        {
          id: 'terminology',
          title: '٤. اختيار الفعل الصوتي والحسي',
          prompt: 'أي مقابل أدق لـ «muttered» و«November chill»؟',
          options: [
            { id: 'term-vivid', label: '«تمتم» و«قرّ تشرين الثاني / برد نوفمبر القارس»', scoreNote: 'فعل حسي دقيق وصورة زمنية متماسكة مع الإيقاع الأدبي.', impact: 'يرسم الخفوت والحدة النفسية.', optimal: true },
            { id: 'term-bland', label: '«قال» و«برودة شهر ١١»', scoreNote: 'نثر تقريري يقتل حيوية المشهد الأدبي.', impact: 'يُضعف السرد ويُشعر بترجمة رقمية جافة.', optimal: false }
          ]
        },
        {
          id: 'strategy',
          title: '٥. استراتيجية الحفاظ على الصوت',
          prompt: 'كيف تصوغ الافتتاحية العربية للحوار؟',
          options: [
            { id: 'str-voice', label: 'صوت محكي فصيح متوتر: «لا ترمقني وكأنني الابن الضال»، تمتم وهو يضمّ معطفه اتقاءً لقرّ نوفمبر.', scoreNote: 'توازن رفيع بين الفصاحة وحيوية الحوار الروائي.', impact: 'يحقق التكافؤ في الأثر الدرامي.', optimal: true },
            { id: 'str-stiff', label: 'صياغة مدرسية: «لا تنظر إليّ مثل أنا الابن المبذّر»، هو همس ساحبًا معطفه.', scoreNote: 'ترجمة حرفية متكلّفة في الضمائر والترتيب.', impact: 'تكسر وهْم الحوار الطبيعي لدى القارئ.', optimal: false }
          ]
        }
      ],
      recommendedDraft: '«لا ترمقني وكأنّي الابنُ الضال»، تمتم وهو يشدّ معطفه على جسده اتقاءً لبرد نوفمبر.'
    }
  ],

  /* =========================================================================
     07. QUALITY RADAR RUBRIC — سلم معايير التقييم السداسي لرادار الجودة
     ========================================================================= */
  qualityDimensions: [
    {
      key: 'accuracy',
      label: 'الدقة الدلالية',
      en: 'Accuracy',
      desc: 'نقل المعنى المقصود كاملاً دون إضافة غير مبرّرة أو حذف مخلّ أو تحريف دلالي.',
      levels: [
        { score: 1, label: '١ · اختلال دلالي', detail: 'أخطاء واضحة في فهم معنى الجملة أو تحريف في القضية المركزية.' },
        { score: 2, label: '٢ · نقل جزئي', detail: 'الفكرة العامة حاضرة لكن ثمة ثغرات في القرائن أو التفاصيل الدقيقة.' },
        { score: 3, label: '٣ · دقة موثوقة', detail: 'نقل كامل للمحتوى الدلالي مع التزام بمقاصد الجملة وسياقها.' },
        { score: 4, label: '٤ · إحكام دلالي تام', detail: 'استيفاء الفروق الدقيقة والتضمينات السياقية دون زيادة أو نقصان.' }
      ]
    },
    {
      key: 'fluency',
      label: 'السلاسة والطبيعية',
      en: 'Fluency',
      desc: 'انسياب العبارة العربية وخلوّها من ثقل التراكيب المنسوخة عن الأصل الأجنبي.',
      levels: [
        { score: 1, label: '١ · ركاكة مفرطة', detail: 'الجملة متعثرة القراءة ومطبوعة بترتيب الإنجليزية وحرفيتها.' },
        { score: 2, label: '٢ · سلاسة متقطعة', detail: 'مفهومة إجمالاً لكنها تحمل بصمات ترجمة («هناك»، «تمّ» بلا مسوّغ).' },
        { score: 3, label: '٣ · عربية سليمة سلسة', detail: 'تُقرأ بطبيعية واضحة مع ربط متماسك بين الجمل.' },
        { score: 4, label: '٤ · إيقاع عربي أصيل', detail: 'صياغة محكمة كأنها كُتبت أصلاً بالعربية مع وضوح تدفّقها.' }
      ]
    },
    {
      key: 'grammar',
      label: 'السلامة النحوية',
      en: 'Grammar',
      desc: 'صحة الإعراب والمطابقة والتعدية بحروف الجر والروابط وبنية الجملة.',
      levels: [
        { score: 1, label: '١ · أخطاء نحوية مخلة', detail: 'أخطاء في المطابقة أو حروف الجر أو بنية الفعل والفاعل.' },
        { score: 2, label: '٢ · هنات محدودة', detail: 'التركيب سليم عموماً مع بعض الخلل في الضمائر العائدة أو التعدية.' },
        { score: 3, label: '٣ · انضباط نحوي', detail: 'جمل سليمة نحوياً ومضبوطة التعدية والإحالة والترقيم الأساسي.' },
        { score: 4, label: '٤ · إحكام تركيبي رفيع', detail: 'استثمار بليغ لتقديم الفعل أو الاسم والروابط العربية الدقيقة.' }
      ]
    },
    {
      key: 'terminology',
      label: 'المصطلحات والتلازم',
      en: 'Terminology',
      desc: 'توظيف المصطلح التخصصي الدقيق والتلازم اللفظي العربي المألوف.',
      levels: [
        { score: 1, label: '١ · خلط مصطلحي أو تلازم حرفي', detail: 'ترجمة اصطلاحية مكسورة («صنع قراراً») أو خطأ في مصطلح الحقل.' },
        { score: 2, label: '٢ · اتساق جزئي', detail: 'بعض المصطلحات صحيح، مع تذبذب في التلازمات أو تكرار غير متسق.' },
        { score: 3, label: '٣ · مصطلح وتلازم دقيق', detail: 'التزام بالمصطلح المعتمد والتلازم الطبيعي عبر النص.' },
        { score: 4, label: '٤ · رصانة معجمية متسقة', detail: 'تطابق تام مع معجم المجال وتلازماته الأصيلة وقرارات القاموس.' }
      ]
    },
    {
      key: 'style',
      label: 'الأسلوب والسجل',
      en: 'Style',
      desc: 'موافقة مستوى الخطاب (قانوني، إعلامي، أدبي، أكاديمي) لطبيعة النص ووظيفته.',
      levels: [
        { score: 1, label: '١ · تنافر أسلوبي', detail: 'خلط بين العامية والفصحى أو استخدام أسلوب أدبي في نص عقدي.' },
        { score: 2, label: '٢ · تقارب غير مستقر', detail: 'الأسلوب قريب إجمالاً مع هبوط أو مبالغة في بعض المفردات.' },
        { score: 3, label: '٣ · سجل متوازن', detail: 'نبرة متسقة تلائم نوع النص والجمهور المستهدف.' },
        { score: 4, label: '٤ · براعة أسلوبية مطابقة', detail: 'اتساق كامل في النبرة، الإيجاز أو الإطناب، وطابع الجنس النصي.' }
      ]
    },
    {
      key: 'cultural',
      label: 'الملاءمة الثقافية',
      en: 'Cultural Appropriateness',
      desc: 'نقل الإحالات الثقافية والأمثال والكنايات بما يحفظ الأثر دون تشويه.',
      levels: [
        { score: 1, label: '١ · صدمة أو غياب ثقافي', detail: 'ترجمة مثل أو كناية حرفياً بما يُنتج معنى غامضاً أو غير لائق.' },
        { score: 2, label: '٢ · تقريب جزئي', detail: 'يفهم القارئ المعنى بشيء من الجهد مع فقدان النبرة الثقافية.' },
        { score: 3, label: '٣ · معالجة ثقافية واعية', detail: 'تكييف أو تعريب أو إبقاء واعٍ يتناسب مع وظيفة النص.' },
        { score: 4, label: '٤ · تكافؤ الأثر الثقافي', detail: 'إحداث الأثر نفسه لدى القارئ العربي مع احترام السياق الثقافي للأصل.' }
      ]
    }
  ],

  /* =========================================================================
     10. QUALITY ASSURANCE DESK — قائمة المراجعة والتحقق المهني (QA)
     ========================================================================= */
  qaChecklist: [
    { id: 'qa-gram-1', cat: 'القواعد والنحو', title: 'التعدية وحروف الجر العربية', guide: 'تحقّق أن كل فعل يتعدّى بالحرف العربي الأصيل («أجاب عن»، «أشار إلى»، «أثّر في») لا بترجمة حرف الجر الإنجليزي.' },
    { id: 'qa-gram-2', cat: 'القواعد والنحو', title: 'مرجع الضمائر والمطابقة', guide: 'تأكّد أن الضمير العائد يطابق الاسم في العدد والتذكير والتأنيث دون التباس عند تعدد الأسماء.' },
    { id: 'qa-term-1', cat: 'المصطلحات', title: 'الالتزام بالقاموس والتخصص', guide: 'راجع الكلمات المفتاحية للتأكد من عدم ترجمة مصطلح تخصصي (قانوني أو علمي) بمعناه العام الدارج.' },
    { id: 'qa-term-2', cat: 'المصطلحات', title: 'فحص التلازمات اللفظية', guide: 'اختبر كل تركيب (فعل + اسم أو صفة + اسم) بالسماع: هل يُقال هكذا في عربية أصيلة غير مترجمة؟' },
    { id: 'qa-cons-1', cat: 'الاتساق', title: 'توحيد المقابل عبر النص', guide: 'إذا اعتمدتَ مقابلاً معيناً لاسم كيان أو مصطلح محوري، فهل حافظتَ عليه في بقية الفقرات؟' },
    { id: 'qa-cons-2', cat: 'الاتساق', title: 'الأرقام والتواريخ والوحدات', guide: 'تحقّق من تطابق جميع الأعداد والنسب والتواريخ والعملات بين النص المصدر والهدف دون سقوط رقم.' },
    { id: 'qa-punc-1', cat: 'الترقيم', title: 'علامات الترقيم العربية (، ؛ ؟)', guide: 'تأكّد من استخدام الفاصلة العربية (،) وعلامة الاستفهام (؟) وتجنّب الفاصلة الإنجليزية (,) داخل المتن العربي.' },
    { id: 'qa-punc-2', cat: 'الترقيم', title: 'أقواس التنصيص والإشارات المزدوجة', guide: 'راجع توازن أقواس الاقتباس «» أو () وعدم ترك قوس مفتوح أو مسافة زائدة قبل علامة الترقيم.' },
    { id: 'qa-fmt-1', cat: 'التنسيق', title: 'اتجاه النصوص الثنائية والمسافات', guide: 'تأكّد من خلو النص من المسافات المضاعفة، وسلامة عزل الكلمات اللاتينية داخل السياق العربي.' },
    { id: 'qa-fmt-2', cat: 'التنسيق', title: 'سلامة الهمزات والتاء المربوطة', guide: 'راجع همزات القطع والوصل (إلى، أن، اعتماد، استثمار) والتمييز بين التاء المربوطة (ة) والهاء (ه).' },
    { id: 'qa-reg-1', cat: 'المستوى والأسلوب', title: 'انسجام السجل مع نوع النص', guide: 'هل حافظتَ على رصانة النص القانوني/الأكاديمي، أو حيوية السرد الأدبي، أو إيجاز الخبر الصحفي؟' },
    { id: 'qa-reg-2', cat: 'المستوى والأسلوب', title: 'اختبار القراءة الجهورية (النغمة)', guide: 'اقرأ الترجمة بصوت مرتفع: هل تتدفق الجمل بسلاسة أم يظهر تقطّع أو تكرار ثقيل للروابط مثل «الذي/تمّ/من خلال»؟' }
  ]
};
