/* الغلاف المشترك للمنصة: الشريط الجانبي، الرأس السياقي، لوحة الأوامر (Ctrl+K)، مركز التخصيص، والتنقل المحمول */
(function () {
  const { arNum, esc } = PF;

  const ICONS = {
    home: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>',
    library: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h8"/><path d="M8 11h6"/></svg>',
    progress: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/></svg>',
    glossary: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M3 6h18"/><path d="M6 12c2.5 0 4.5-2 4.5-6"/><path d="M13.5 6c0 4 2 6 4.5 6"/><path d="M6 18h6"/><path d="M14 18h4"/></svg>',
    notebook: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9.5 14.5 5-5"/><path d="m9.5 9.5 5 5"/></svg>',
    sun: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>',
    moon: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    collapse: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/><path d="m10 9 2 3-2 3"/></svg>',
    arrowLeft: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
    compass: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    search: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    sliders: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2.5" fill="var(--surface)"/><circle cx="15" cy="17" r="2.5" fill="var(--surface)"/></svg>',
    focus: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>',
    lab: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6l-5 8.5A2 2 0 0 0 6.7 20h10.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M8.5 14h7"/></svg>',
    workbench: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="M7 9h2"/><path d="M7 13h2"/><path d="M15 9h2"/><path d="M15 13h2"/></svg>',
    more: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/></svg>'
  };

  const LOGO_MARK_SVG = '<svg class="at-logo-svg" viewBox="0 0 128 128" fill="none" aria-hidden="true">'
    + '<rect x="8" y="8" width="112" height="112" stroke="#FBF9F4" stroke-width="3" stroke-opacity="0.92"/>'
    + '<rect x="27.25" y="31.25" width="73.5" height="7.5" fill="#FBF9F4"/>'
    + '<rect x="60.25" y="35" width="7.5" height="57.5" fill="#FBF9F4"/>'
    + '<path d="M 31 64 L 31 74 C 31 87.5 43.5 92.5 64 92.5 C 84.5 92.5 97 87.5 97 74 L 97 64" stroke="#FBF9F4" stroke-width="7.5" stroke-linecap="butt" stroke-linejoin="round"/>'
    + '<circle cx="47.5" cy="61.5" r="5.6" fill="#C9523B"/>'
    + '<circle cx="80.5" cy="61.5" r="5.6" fill="#D8A84E"/>'
    + '</svg>';

  function currentPage() {
    const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file === '' || file === 'index.html') return 'home';
    if (file === 'library.html' || file === 'book.html' || file === 'unit.html' || file === 'unit-02.html') return 'library';
    if (file === 'lab.html') return 'lab';
    if (file === 'workbench.html') return 'workbench';
    if (file === 'progress.html') return 'progress';
    if (file === 'glossary.html') return 'glossary';
    if (file === 'notebook.html') return 'notebook';
    return 'home';
  }

  function pageCrumb(active) {
    const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file === 'library.html') return { label: 'المكتبة', sub: '٢٣ مرجعاً في الترجمة واللغة' };
    if (file === 'book.html') return { label: 'المكتبة', href: 'library.html', sub: 'صفحة المرجع' };
    if (file === 'unit.html' || file === 'unit-02.html') return { label: 'المكتبة', href: 'library.html', sub: 'مرسم الدرس' };
    if (active === 'lab') return { label: 'مختبر اللغة', sub: 'تشريح الجملة، طيف المعنى، والمدوّنة' };
    if (active === 'workbench') return { label: 'محترف المترجم', sub: 'الفروق الدلالية، السيناريو، والجودة' };
    if (active === 'progress') return { label: 'مرصد التقدّم', sub: 'تحليل المسار والدقة' };
    if (active === 'glossary') return { label: 'الذاكرة المصطلحية', sub: 'قاموسي الشخصي' };
    if (active === 'notebook') return { label: 'مختبر الأخطاء', sub: 'دفتر المراجعة' };
    return { label: 'لوحتي', sub: 'مرصد المعنى' };
  }

  function setFocusMode(enabled) {
    document.documentElement.classList.toggle('focus-mode', !!enabled);
    window.dispatchEvent(new CustomEvent('turjuman:focus', { detail: !!enabled }));
  }

  /* ---------- لوحة الأوامر الشاملة (Ctrl+K / Cmd+K) ---------- */
  let cmdBackdrop = null;
  let cmdItems = [];
  let cmdSelected = 0;

  function buildCmdIndex(q) {
    const query = (q || '').trim().toLowerCase();
    const out = [];

    const actions = [
      { id: 'act-home', group: 'التنقل السريع', title: 'لوحتي — مركز قيادة المترجم', sub: 'العودة إلى الرئيسية', type: 'صفحة', run: () => { location.href = 'index.html'; } },
      { id: 'act-lib', group: 'التنقل السريع', title: 'المكتبة الأكاديمية (٢٣ مرجعاً)', sub: 'تصفّح المراجع والأقسام', type: 'صفحة', run: () => { location.href = 'library.html'; } },
      { id: 'act-const', group: 'التنقل السريع', title: 'كوكبة المعرفة (خريطة العلاقات)', sub: 'ربط المراجع بالمفاهيم والاستراتيجيات', type: 'خريطة', run: () => { location.href = 'library.html?view=constellation'; } },
      { id: 'act-prog', group: 'التنقل السريع', title: 'المرصد اللغوي والتقدّم', sub: 'الأداء الخماسي، الإحصاءات، والنسخ الاحتياطي', type: 'مرصد', run: () => { location.href = 'progress.html'; } },
      { id: 'act-glos', group: 'التنقل السريع', title: 'الذاكرة المصطلحية (قاموسي)', sub: 'مراجعة المصطلحات والاستدعاء النشط', type: 'صفحة', run: () => { location.href = 'glossary.html'; } },
      { id: 'act-mem', group: 'التنقل السريع', title: 'ذاكرة الترجمة وتطور المحاولات', sub: 'سجل مسوداتك وقراراتك عبر الدروس', type: 'ذاكرة', run: () => { location.href = 'glossary.html?tab=memory'; } },
      { id: 'act-nb', group: 'التنقل السريع', title: 'مختبر الأخطاء الترجمية', sub: 'تصنيف الأخطاء ومراجعتها', type: 'صفحة', run: () => { location.href = 'notebook.html'; } },
      { id: 'act-lab-anat', group: 'المختبر اللغوي', title: 'تشريح الجملة (Sentence Anatomy)', sub: 'تحليل الفاعل والفعل والبؤرة والأدوار الدلالية', type: 'مختبر', run: () => { location.href = 'lab.html?tool=anatomy'; } },
      { id: 'act-lab-spec', group: 'المختبر اللغوي', title: 'طيف المعنى السياقي (Meaning Spectrum)', sub: 'تعدّد المعاني بحسب المجال والسياق والتلازم', type: 'مختبر', run: () => { location.href = 'lab.html?tool=spectrum'; } },
      { id: 'act-lab-reg', group: 'المختبر اللغوي', title: 'مرسم الأسلوب والمستوى اللغوي (Register Studio)', sub: 'مقارنة الرسمي والأكاديمي والأدبي والصحفي', type: 'مختبر', run: () => { location.href = 'lab.html?tool=register'; } },
      { id: 'act-lab-col', group: 'المختبر اللغوي', title: 'مستكشف التلازمات اللفظية (Collocations)', sub: 'اكتشاف الاقترانات اللفظية ومصائد الحرفية', type: 'مختبر', run: () => { location.href = 'lab.html?tool=collocations'; } },
      { id: 'act-lab-cor', group: 'المختبر اللغوي', title: 'مستكشف المدوّنة المتوازية (Parallel Corpus)', sub: 'بحث سياقي في شواهد المنهج بمصادرها', type: 'مختبر', run: () => { location.href = 'lab.html?tool=corpus'; } },
      { id: 'act-wb-diff', group: 'محترف المترجم', title: 'محرك الفروق الدلالية (Semantic Diff)', sub: 'رصد الفروق النصية والبنيوية وتغيّر المعنى', type: 'محترف', run: () => { location.href = 'workbench.html?tool=diff'; } },
      { id: 'act-wb-rad', group: 'محترف المترجم', title: 'رادار جودة الترجمة (Quality Radar)', sub: 'تقييم سداسي الأبعاد وفق المعايير والشواهد', type: 'محترف', run: () => { location.href = 'workbench.html?tool=radar'; } },
      { id: 'act-wb-sim', group: 'محترف المترجم', title: 'محاكي مواقف المترجم (Scenario Simulator)', sub: 'قرارات متفرّعة في الجمهور والمقام والاستراتيجية', type: 'محترف', run: () => { location.href = 'workbench.html?tool=simulator'; } },
      { id: 'act-wb-pf', group: 'محترف المترجم', title: 'ملف أعمال المترجم (Portfolio)', sub: 'دراسات حالة قابلة للتصدير مع المسودات والتعليل', type: 'محترف', run: () => { location.href = 'workbench.html?tool=portfolio'; } },
      { id: 'act-wb-qa', group: 'محترف المترجم', title: 'مكتب ضمان الجودة (QA Desk)', sub: 'قائمة تدقيق تفاعلية للنحو والمصطلح والترقيم', type: 'محترف', run: () => { location.href = 'workbench.html?tool=qa'; } },
      { id: 'act-prefs', group: 'إجراءات المرسم', title: 'مختبر الخط والقراءة والطباعة العربية', sub: 'السطر، الحجم، الأرقام، والسمة', type: 'إعداد', run: () => { closeCmdPalette(); openPrefsModal(); } },
      { id: 'act-theme', group: 'إجراءات المرسم', title: 'تبديل المظهر النهاري / الليلي', sub: 'تغيير سمة القراءة فوراً', type: 'إجراء', run: () => { PF.toggleTheme(); syncThemeBtn(); closeCmdPalette(); } }
    ];

    if (/unit(-02)?\.html$/i.test(location.pathname)) {
      actions.unshift({
        id: 'act-focus',
        group: 'إجراءات المرسم',
        title: document.documentElement.classList.contains('focus-mode') ? 'إنهاء وضع التركيز' : 'تفعيل وضع التركيز للقراءة والترجمة',
        sub: 'إخفاء الشريط الجانبي للتفرغ للنص',
        type: 'وضع',
        run: () => {
          setFocusMode(!document.documentElement.classList.contains('focus-mode'));
          closeCmdPalette();
        }
      });
    }

    const match = (hay) => !query || hay.toLowerCase().includes(query);

    actions.filter((a) => match(a.title + ' ' + a.sub)).slice(0, query ? 5 : 8).forEach((a) => out.push(a));

    (window.BOOKS || []).forEach((b) => {
      if (match(`${b.title} ${b.en} ${b.author} ${b.domain}`)) {
        out.push({
          id: 'book-' + b.id,
          group: 'المراجع والكتب',
          title: b.title,
          sub: `${b.domain || 'مرجع'}${b.author ? ' · ' + b.author : ''}`,
          type: 'مرجع',
          run: () => { location.href = `book.html?b=${encodeURIComponent(b.id)}`; }
        });
      }
    });

    const unitLimit = query ? 12 : 4;
    let addedUnits = 0;
    PF.allUnits().forEach((u) => {
      if (addedUnits >= unitLimit) return;
      if (match(`${u.title} ${u.bookTitle} ${u.chapter} ${u.domain}`)) {
        addedUnits += 1;
        out.push({
          id: 'unit-' + u.id,
          group: 'الدروس والوحدات',
          title: u.title,
          sub: `${u.bookTitle} · ${u.chapter}`,
          type: 'وحدة',
          run: () => { location.href = `unit.html?u=${encodeURIComponent(u.id)}`; }
        });
      }
    });

    if (query) {
      PF.glossary().filter((t) => match(`${t.en} ${t.ar} ${t.note || ''}`)).slice(0, 6).forEach((t) => {
        out.push({
          id: 'term-' + t.at,
          group: 'الذاكرة المصطلحية',
          title: `${t.en} ← ${t.ar}`,
          sub: t.note || 'مصطلح محفوظ',
          type: 'مصطلح',
          run: () => { location.href = 'glossary.html'; }
        });
      });

      PF.notebookAll().filter((n) => match(`${n.q} ${n.chosen} ${n.right} ${n.why || ''}`)).slice(0, 5).forEach((n) => {
        out.push({
          id: 'err-' + n.at,
          group: 'مختبر الأخطاء',
          title: n.q || 'خطأ مسجّل',
          sub: `الصواب: ${n.right}`,
          type: 'خطأ',
          run: () => { location.href = 'notebook.html'; }
        });
      });
    }

    return out;
  }

  function renderCmdList(q) {
    const list = cmdBackdrop.querySelector('#atCmdList');
    cmdItems = buildCmdIndex(q);
    cmdSelected = 0;
    if (!cmdItems.length) {
      list.innerHTML = '<div class="empty" style="margin:8px;">لا توجد نتائج مطابقة في الكتب أو الدروس أو قاموسك.</div>';
      return;
    }

    let lastGroup = '';
    list.innerHTML = cmdItems.map((it, i) => {
      const hdr = it.group !== lastGroup ? `<div class="at-cmd-group">${esc(it.group)}</div>` : '';
      lastGroup = it.group;
      return `${hdr}<button class="at-cmd-item${i === 0 ? ' is-selected' : ''}" type="button" data-cmd-idx="${i}">
        <span class="at-cmd-item-main">
          <span class="at-cmd-item-title">${esc(it.title)}</span>
          <span class="at-cmd-item-sub">${esc(it.sub)}</span>
        </span>
        <span class="at-cmd-type">${esc(it.type)}</span>
      </button>`;
    }).join('');
  }

  function updateCmdSelection(nextIdx) {
    if (!cmdItems.length) return;
    cmdSelected = (nextIdx + cmdItems.length) % cmdItems.length;
    const btns = cmdBackdrop.querySelectorAll('.at-cmd-item');
    btns.forEach((b, idx) => {
      const on = idx === cmdSelected;
      b.classList.toggle('is-selected', on);
      if (on) b.scrollIntoView({ block: 'nearest' });
    });
  }

  function openCmdPalette() {
    ensureModals();
    cmdBackdrop.hidden = false;
    const input = cmdBackdrop.querySelector('#atCmdInput');
    input.value = '';
    renderCmdList('');
    setTimeout(() => input.focus(), 10);
  }

  function closeCmdPalette() {
    if (cmdBackdrop) cmdBackdrop.hidden = true;
  }

  /* ---------- مركز التخصيص ومختبر الطباعة العربية ---------- */
  let prefsBackdrop = null;

  function renderPrefsBody() {
    if (!prefsBackdrop) return;
    const p = PF.prefs();
    const groups = [
      {
        key: 'themeMode',
        label: 'مظهر صالة القراءة',
        hint: 'ضوء القراءة، سكون الليل، أو الورق المصقول',
        opts: [
          { val: 'light', text: 'ضوء القراءة' },
          { val: 'dark', text: 'سكون الليل' },
          { val: 'reading', text: 'الورق المصقول' },
          { val: 'system', text: 'النظام' }
        ]
      },
      {
        key: 'fontSize',
        label: 'حجم الخط العربي',
        hint: 'معايرة القراءة الطويلة',
        opts: [
          { val: 'sm', text: 'مضغوط' },
          { val: 'md', text: 'قياسي' },
          { val: 'lg', text: 'مريح' },
          { val: 'xl', text: 'كبير' }
        ]
      },
      {
        key: 'lineHeight',
        label: 'تباعد الأسطر (الإيقاع الطباعي)',
        hint: 'توازن تشكيل العربية مع اللاتينية',
        opts: [
          { val: 'tight', text: 'متماسك' },
          { val: 'editorial', text: 'تحريري' },
          { val: 'spacious', text: 'مخطوطي رحب' }
        ]
      },
      {
        key: 'readingWidth',
        label: 'عرض عمود القراءة',
        hint: 'طول السطر الأمثل للعين',
        opts: [
          { val: 'narrow', text: 'أكاديمي ضيق' },
          { val: 'standard', text: 'قياسي' },
          { val: 'wide', text: 'واسع' }
        ]
      },
      {
        key: 'numerals',
        label: 'نسق الأرقام',
        hint: 'في الإحصاءات والترقيم',
        opts: [
          { val: 'arabic', text: 'مشرقية (٠١٢)' },
          { val: 'latin', text: 'غربية (012)' }
        ]
      },
      {
        key: 'bilingualLayout',
        label: 'عرض المقارنات الثنائية',
        hint: 'في غرفة القراءة والدروس',
        opts: [
          { val: 'stacked', text: 'متتابع تحتي' },
          { val: 'parallel', text: 'متقابل ثنائي' }
        ]
      },
      {
        key: 'density',
        label: 'كثافة الواجهة',
        hint: 'تباعد البطاقات واللوحات',
        opts: [
          { val: 'airy', text: 'رحب' },
          { val: 'balanced', text: 'متوازن' },
          { val: 'compact', text: 'مكثّف' }
        ]
      },
      {
        key: 'motion',
        label: 'مستوى الحركة والمؤثرات',
        hint: 'يتوافق مع إعداد النظام',
        opts: [
          { val: 'system', text: 'تجربة كاملة' },
          { val: 'reduced', text: 'حركة محدودة' },
          { val: 'static', text: 'ساكن' }
        ]
      },
      {
        key: 'experience3d',
        label: 'المخطوط ثلاثي الأبعاد',
        hint: 'معاينة الكتاب التفاعلي في البداية',
        opts: [
          { val: 'on', text: 'مفعّل' },
          { val: 'off', text: 'مبسّط (ثابت)' }
        ]
      }
    ];

    prefsBackdrop.querySelector('#atPrefsBody').innerHTML = `
      <div class="at-typo-specimen">
        <span class="at-typo-label">مختبر التوازن الطباعي الثنائي</span>
        <p class="at-typo-sample">المعنى لا يُنقل، بل يُكتشف؛ انظر في توازن <span class="en-text" dir="ltr">Source Serif 4</span> مع الحرف العربي في السطر الواحد (${arNum(145)} وحدة).</p>
      </div>` + groups.map((g) => `
      <div class="at-pref-row">
        <div class="at-pref-label">
          <span>${esc(g.label)}</span>
          <small>${esc(g.hint)}</small>
        </div>
        <div class="at-seg" role="group" aria-label="${esc(g.label)}">
          ${g.opts.map((o) => `
            <button class="at-seg-btn${p[g.key] === o.val ? ' is-on' : ''}" type="button" data-pref-key="${g.key}" data-pref-val="${o.val}">
              ${esc(o.text)}
            </button>`).join('')}
        </div>
      </div>`).join('') + `
      <div class="at-pref-row">
        <div class="at-pref-label">
          <span>الشريط الجانبي على سطح المكتب</span>
          <small>توسيع أو طيّ القائمة</small>
        </div>
        <div class="at-seg" role="group" aria-label="حالة الشريط الجانبي">
          <button class="at-seg-btn${!PF.isSidebarCollapsed() ? ' is-on' : ''}" type="button" data-sidebar-val="0">مفتوح</button>
          <button class="at-seg-btn${PF.isSidebarCollapsed() ? ' is-on' : ''}" type="button" data-sidebar-val="1">مطوي</button>
        </div>
      </div>`;
  }

  function openPrefsModal() {
    ensureModals();
    renderPrefsBody();
    prefsBackdrop.hidden = false;
  }

  function closePrefsModal() {
    if (prefsBackdrop) prefsBackdrop.hidden = true;
  }

  function ensureModals() {
    if (!cmdBackdrop) {
      cmdBackdrop = document.createElement('div');
      cmdBackdrop.className = 'at-modal-backdrop';
      cmdBackdrop.hidden = true;
      cmdBackdrop.innerHTML = `
        <div class="at-modal" role="dialog" aria-modal="true" aria-label="لوحة البحث والأوامر السريعة">
          <div class="at-cmd-head">
            ${ICONS.search}
            <input class="at-cmd-input" id="atCmdInput" type="search" placeholder="ابحث عن كتاب، درس، مصطلح، خطأ، أو أمر…">
            <button class="at-cmd-close" type="button" id="atCmdClose">Esc</button>
          </div>
          <div class="at-cmd-list" id="atCmdList"></div>
          <div class="at-cmd-foot">
            <span>الأسهم للتنقل · Enter للفتح · Esc للإغلاق</span>
            <span>بحث فوري في بياناتك</span>
          </div>
        </div>`;
      document.body.appendChild(cmdBackdrop);

      const input = cmdBackdrop.querySelector('#atCmdInput');
      input.addEventListener('input', () => renderCmdList(input.value));
      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); updateCmdSelection(cmdSelected + 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); updateCmdSelection(cmdSelected - 1); }
        else if (e.key === 'Enter' && cmdItems[cmdSelected]) {
          e.preventDefault();
          cmdItems[cmdSelected].run();
        }
      });

      cmdBackdrop.querySelector('#atCmdList').addEventListener('click', (e) => {
        const btn = e.target.closest('.at-cmd-item');
        if (!btn) return;
        const item = cmdItems[Number(btn.dataset.cmdIdx)];
        if (item) item.run();
      });

      cmdBackdrop.querySelector('#atCmdClose').addEventListener('click', closeCmdPalette);
      cmdBackdrop.addEventListener('click', (e) => { if (e.target === cmdBackdrop) closeCmdPalette(); });
    }

    if (!prefsBackdrop) {
      prefsBackdrop = document.createElement('div');
      prefsBackdrop.className = 'at-modal-backdrop';
      prefsBackdrop.hidden = true;
      prefsBackdrop.innerHTML = `
        <div class="at-modal" role="dialog" aria-modal="true" aria-label="مركز التخصيص والمظهر">
          <div class="at-prefs-head">
            <h2>مختبر الطباعة العربية والتخصيص</h2>
            <button class="at-cmd-close" type="button" id="atPrefsClose">إغلاق</button>
          </div>
          <div class="at-prefs-body" id="atPrefsBody"></div>
        </div>`;
      document.body.appendChild(prefsBackdrop);

      prefsBackdrop.querySelector('#atPrefsClose').addEventListener('click', closePrefsModal);
      prefsBackdrop.addEventListener('click', (e) => { if (e.target === prefsBackdrop) closePrefsModal(); });
      prefsBackdrop.querySelector('#atPrefsBody').addEventListener('click', (e) => {
        const prefBtn = e.target.closest('[data-pref-key]');
        if (prefBtn) {
          PF.setPrefs({ [prefBtn.dataset.prefKey]: prefBtn.dataset.prefVal });
          syncThemeBtn();
          renderPrefsBody();
          return;
        }
        const sideBtn = e.target.closest('[data-sidebar-val]');
        if (sideBtn) {
          PF.setSidebarCollapsed(sideBtn.dataset.sidebarVal === '1');
          renderPrefsBody();
        }
      });
    }
  }

  function syncThemeBtn() {
    const t = PF.theme();
    const dark = t === 'dark';
    const ico = document.getElementById('themeIco');
    const lbl = document.getElementById('themeLbl');
    if (ico) ico.innerHTML = dark ? ICONS.sun : ICONS.moon;
    if (lbl) lbl.textContent = dark ? 'نهاري' : 'ليلي';
  }

  function buildShell() {
    const shell = document.getElementById('atelierShell');
    if (!shell) return;

    const active = currentPage();
    const nbCount = PF.notebookAll().length;
    const glCount = PF.glossary().length;
    const userName = PF.name();
    const nextU = PF.nextUnit();
    const isUnitPage = /unit(-02)?\.html$/i.test(location.pathname);

    const navItems = [
      { idx: '01', key: 'home', href: 'index.html', label: 'لوحتي', short: 'لوحتي', icon: ICONS.home },
      { idx: '02', key: 'library', href: 'library.html', label: 'المكتبة', short: 'المكتبة', icon: ICONS.library },
      { idx: '03', key: 'lab', href: 'lab.html', label: 'مختبر اللغة', short: 'المختبر', icon: ICONS.lab },
      { idx: '04', key: 'workbench', href: 'workbench.html', label: 'محترف المترجم', short: 'المحترف', icon: ICONS.workbench },
      { idx: '05', key: 'progress', href: 'progress.html', label: 'تقدّمي', short: 'تقدّمي', icon: ICONS.progress },
      { idx: '06', key: 'glossary', href: 'glossary.html', label: 'قاموسي', short: 'قاموسي', icon: ICONS.glossary, count: glCount },
      { idx: '07', key: 'notebook', href: 'notebook.html', label: 'دفتر الأخطاء', short: 'الأخطاء', icon: ICONS.notebook, count: nbCount }
    ];

    const sidebar = document.createElement('aside');
    sidebar.className = 'at-sidebar';
    sidebar.setAttribute('aria-label', 'التنقل الرئيسي');
    sidebar.innerHTML = `
      <div class="at-side-top">
        <a class="at-brand" href="index.html">
          <span class="at-mark" aria-hidden="true">${LOGO_MARK_SVG}</span>
          <span class="at-brand-copy">
            <strong class="at-brand-name">تُرْجُمان</strong>
            <span class="at-brand-sub">مَرْصَد المَعنى</span>
          </span>
        </a>
        <button class="at-collapse-btn" id="sidebarCollapseBtn" type="button" aria-label="طي أو توسيع القائمة الجانبية" title="طي أو توسيع القائمة">
          ${ICONS.collapse}
        </button>
      </div>

      <nav class="at-nav" aria-label="أقسام المنصة">
        ${navItems.map((it, idx) => {
          const groupLabel = idx === 0 ? 'الممارسة' : idx === 2 ? 'الأدوات البحثية' : idx === 4 ? 'الذاكرة والتقدّم' : '';
          const gHtml = groupLabel ? `<span class="at-nav-group-lbl" aria-hidden="true">${groupLabel}</span>` : '';
          return `${gHtml}<a class="at-nav-link${active === it.key ? ' is-active' : ''}" href="${it.href}"${active === it.key ? ' aria-current="page"' : ''} title="${esc(it.label)}">
            <span class="at-nav-idx" aria-hidden="true">${it.idx}</span>
            <span class="at-nav-ico" aria-hidden="true">${it.icon}</span>
            <span class="at-nav-label">${esc(it.label)}</span>
            ${typeof it.count === 'number' && it.count > 0 ? `<span class="at-nav-count">${arNum(it.count)}</span>` : ''}
          </a>`;
        }).join('')}
      </nav>

      <div class="at-side-foot">
        <p class="at-philosophy">«المعنى لا يُنقل، بل يُكتشف.»</p>
        <a class="at-profile-link" href="progress.html#nameForm">
          <span class="at-avatar" aria-hidden="true">${userName ? esc(userName.charAt(0)) : 'م'}</span>
          <span class="at-profile-meta">
            <strong>${userName ? esc(userName) : 'مترجم متدرّب'}</strong>
            <small>${userName ? 'تعديل الهوية والنسخ' : 'أضف اسمك'}</small>
          </span>
        </a>
      </div>
    `;

    const crumb = pageCrumb(active);
    const topbar = document.createElement('header');
    topbar.className = 'at-topbar';
    topbar.innerHTML = `
      <div class="at-topbar-inner">
        <div class="at-topbar-start">
          <a class="at-mob-brand" href="index.html">
            <span class="at-mark" aria-hidden="true">${LOGO_MARK_SVG}</span>
            <span class="at-brand-name">تُرْجُمان</span>
          </a>
          <div class="at-crumb" id="shellCrumb">
            ${crumb.href ? `<a href="${crumb.href}">${esc(crumb.label)}</a>` : `<span>${esc(crumb.label)}</span>`}
            <span class="at-sep" aria-hidden="true">/</span>
            <span id="crumbSub">${esc(crumb.sub)}</span>
          </div>
        </div>
        <div class="at-topbar-end">
          <button class="at-cmd-trigger" id="cmdOpenBtn" type="button" title="بحث سريع — لوحة البحث والأوامر (Ctrl+K)" aria-keyshortcuts="Control+K Meta+K">
            ${ICONS.search}
            <span class="at-cmd-txt">بحث سريع</span>
            <span class="sr-only"> لوحة البحث والأوامر</span>
            <kbd class="at-kbd" aria-hidden="true">Ctrl+K</kbd>
          </button>
          ${!isUnitPage && nextU ? `
            <a class="at-quick-resume" href="unit.html?u=${esc(nextU.id)}">
              <span>متابعة: ${esc(nextU.title)}</span>
              <span class="at-ico-inline" aria-hidden="true">${ICONS.arrowLeft}</span>
            </a>` : ''}
          <button class="at-icon-btn" id="prefsOpenBtn" type="button" aria-label="مركز التخصيص والقراءة" title="تخصيص الخط والقراءة">
            ${ICONS.sliders}
          </button>
          <button class="at-theme-btn" id="themeToggleBtn" type="button" title="تبديل المظهر الفاتح والداكن">
            <span class="at-theme-ico" id="themeIco" aria-hidden="true"></span>
            <span class="at-theme-lbl" id="themeLbl"></span>
            <span class="sr-only"> — تبديل المظهر الفاتح والداكن</span>
          </button>
        </div>
      </div>
    `;

    const focusBar = document.createElement('div');
    focusBar.className = 'at-focus-bar';
    focusBar.innerHTML = `
      <span class="at-focus-title" id="focusBarTitle">وضع التركيز للقراءة والترجمة</span>
      <div class="at-focus-actions">
        <button class="btn btn-ghost btn-sm" id="focusPrefsBtn" type="button">تخصيص القراءة</button>
        <button class="btn btn-sm" id="focusExitBtn" type="button">الخروج من التركيز (Esc)</button>
      </div>
    `;

    const primaryMobKeys = ['home', 'library', 'lab', 'workbench'];
    const primaryMobItems = navItems.filter((it) => primaryMobKeys.indexOf(it.key) > -1);
    const secondaryMobItems = navItems.filter((it) => primaryMobKeys.indexOf(it.key) === -1);
    const isSecondaryActive = secondaryMobItems.some((it) => it.key === active);

    const bottomNav = document.createElement('nav');
    bottomNav.className = 'at-bottom-nav';
    bottomNav.setAttribute('aria-label', 'التنقل السريع');
    bottomNav.innerHTML = primaryMobItems.map((it) => `
      <a class="at-bnav-link${active === it.key ? ' is-active' : ''}" href="${it.href}"${active === it.key ? ' aria-current="page"' : ''}>
        <span class="at-bnav-ico" aria-hidden="true">${it.icon}</span>
        <span class="at-bnav-lbl">${esc(it.short)}</span>
      </a>`).join('') + `
      <button class="at-bnav-link at-bnav-more${isSecondaryActive ? ' is-active' : ''}" id="mobMoreBtn" type="button" aria-expanded="false" aria-controls="atMobSheet" aria-haspopup="dialog">
        ${isSecondaryActive ? '<span class="at-bnav-dot" aria-hidden="true"></span>' : ''}
        <span class="at-bnav-ico" aria-hidden="true">${ICONS.more}</span>
        <span class="at-bnav-lbl">المزيد</span>
      </button>`;

    const mobSheetBackdrop = document.createElement('div');
    mobSheetBackdrop.className = 'at-mob-backdrop';
    mobSheetBackdrop.id = 'atMobSheetBackdrop';
    mobSheetBackdrop.hidden = true;
    mobSheetBackdrop.innerHTML = `
      <div class="at-mob-sheet" id="atMobSheet" role="dialog" aria-modal="true" aria-labelledby="atMobSheetTitle" tabindex="-1">
        <div class="at-mob-sheet-head">
          <strong id="atMobSheetTitle">بقية مساحات تُرْجُمان</strong>
          <button class="at-cmd-close" type="button" id="atMobSheetClose">إغلاق</button>
        </div>
        <nav class="at-mob-sheet-nav" aria-label="الأقسام الثانوية">
          ${secondaryMobItems.map((it) => `
            <a class="at-mob-sheet-link${active === it.key ? ' is-active' : ''}" href="${it.href}"${active === it.key ? ' aria-current="page"' : ''}>
              <span class="at-nav-idx" aria-hidden="true">${it.idx}</span>
              <span class="at-nav-ico" aria-hidden="true">${it.icon}</span>
              <span>${esc(it.label)}</span>
              ${typeof it.count === 'number' && it.count > 0 ? `<span class="at-nav-count">${arNum(it.count)}</span>` : ''}
            </a>`).join('')}
        </nav>
        <div class="at-mob-sheet-actions">
          ${!isUnitPage && nextU ? `
            <a class="at-mob-sheet-action at-mob-sheet-action-wide" href="unit.html?u=${esc(nextU.id)}">
              <span>متابعة: ${esc(nextU.title)}</span>
              <span class="at-ico-inline" aria-hidden="true">${ICONS.arrowLeft}</span>
            </a>` : ''}
          <button class="at-mob-sheet-action" type="button" id="mobSheetCmdBtn">بحث سريع</button>
          <button class="at-mob-sheet-action" type="button" id="mobSheetPrefsBtn">الخط والقراءة</button>
        </div>
      </div>`;

    const mainWrap = shell.querySelector('.at-workspace');
    const mainLandmark = mainWrap ? mainWrap.querySelector('main') : null;
    if (mainLandmark) {
      if (!mainLandmark.id) mainLandmark.id = 'mainContent';
      if (!mainLandmark.hasAttribute('tabindex')) mainLandmark.setAttribute('tabindex', '-1');
    }
    const skipTargetId = mainLandmark && mainLandmark.id ? mainLandmark.id : 'mainContent';
    const skipLink = document.createElement('a');
    skipLink.className = 'skip-link';
    skipLink.href = '#' + skipTargetId;
    skipLink.textContent = 'تخطَّ إلى المحتوى الرئيسي';
    shell.insertBefore(skipLink, mainWrap);
    shell.insertBefore(sidebar, mainWrap);
    mainWrap.insertBefore(topbar, mainWrap.firstChild);
    mainWrap.insertBefore(focusBar, topbar.nextSibling);
    shell.appendChild(bottomNav);
    shell.appendChild(mobSheetBackdrop);

    syncThemeBtn();

    const mobSheetEl = document.getElementById('atMobSheet');
    let savedBgAttrs = null;
    let savedScrollLock = null;
    let lastSheetFocus = null;

    function getMobSheetFocusable() {
      if (!mobSheetEl || typeof mobSheetEl.querySelectorAll !== 'function') return [];
      const nodes = Array.from(mobSheetEl.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ));
      return nodes.filter((el) => {
        if (el.hidden || (el.hasAttribute && el.hasAttribute('hidden'))) return false;
        if (typeof window.getComputedStyle === 'function') {
          const cs = window.getComputedStyle(el);
          if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
        }
        return true;
      });
    }

    function applyMobSheetIsolation() {
      const bgTargets = [sidebar, mainWrap, bottomNav].filter(Boolean);
      savedBgAttrs = bgTargets.map((el) => ({
        el,
        hadInert: el.hasAttribute ? el.hasAttribute('inert') : false,
        inertProp: !!el.inert,
        hadAriaHidden: el.hasAttribute ? el.hasAttribute('aria-hidden') : false,
        ariaHiddenVal: el.getAttribute ? el.getAttribute('aria-hidden') : null
      }));
      bgTargets.forEach((el) => {
        el.inert = true;
        if (el.setAttribute) {
          el.setAttribute('inert', '');
          el.setAttribute('aria-hidden', 'true');
        }
      });

      const docEl = document.documentElement;
      const bodyEl = document.body;
      savedScrollLock = {
        docOverflow: docEl && docEl.style ? docEl.style.overflow || '' : '',
        docOverscroll: docEl && docEl.style ? docEl.style.overscrollBehavior || '' : '',
        bodyOverflow: bodyEl && bodyEl.style ? bodyEl.style.overflow || '' : '',
        bodyPaddingRight: bodyEl && bodyEl.style ? bodyEl.style.paddingRight || '' : ''
      };
      if (docEl && docEl.style) {
        const scrollbarW = (typeof window.innerWidth === 'number' && typeof docEl.clientWidth === 'number')
          ? Math.max(0, window.innerWidth - docEl.clientWidth)
          : 0;
        docEl.style.overflow = 'hidden';
        docEl.style.overscrollBehavior = 'contain';
        if (bodyEl && bodyEl.style) {
          bodyEl.style.overflow = 'hidden';
          if (scrollbarW > 0) bodyEl.style.paddingRight = `${scrollbarW}px`;
        }
      }
    }

    function restoreMobSheetIsolation() {
      if (savedBgAttrs) {
        savedBgAttrs.forEach((s) => {
          s.el.inert = s.inertProp;
          if (s.el.setAttribute && s.el.removeAttribute) {
            if (!s.hadInert) s.el.removeAttribute('inert');
            else s.el.setAttribute('inert', '');
            if (s.hadAriaHidden && s.ariaHiddenVal !== null) s.el.setAttribute('aria-hidden', s.ariaHiddenVal);
            else s.el.removeAttribute('aria-hidden');
          }
        });
        savedBgAttrs = null;
      }
      if (savedScrollLock) {
        if (document.documentElement && document.documentElement.style) {
          document.documentElement.style.overflow = savedScrollLock.docOverflow;
          document.documentElement.style.overscrollBehavior = savedScrollLock.docOverscroll;
        }
        if (document.body && document.body.style) {
          document.body.style.overflow = savedScrollLock.bodyOverflow;
          document.body.style.paddingRight = savedScrollLock.bodyPaddingRight;
        }
        savedScrollLock = null;
      }
    }

    function openMobSheet() {
      if (!mobSheetBackdrop.hidden) return;
      lastSheetFocus = document.activeElement && typeof document.activeElement.focus === 'function'
        ? document.activeElement
        : document.getElementById('mobMoreBtn');
      applyMobSheetIsolation();
      mobSheetBackdrop.hidden = false;
      const btn = document.getElementById('mobMoreBtn');
      if (btn) btn.setAttribute('aria-expanded', 'true');
      const focusables = getMobSheetFocusable();
      const firstTarget = focusables[0] || document.getElementById('atMobSheetClose') || mobSheetEl;
      if (firstTarget && typeof firstTarget.focus === 'function') firstTarget.focus();
    }

    function closeMobSheet(restoreFocus) {
      if (mobSheetBackdrop.hidden) return;
      mobSheetBackdrop.hidden = true;
      restoreMobSheetIsolation();
      const btn = document.getElementById('mobMoreBtn');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      if (restoreFocus) {
        const target = (lastSheetFocus && typeof lastSheetFocus.focus === 'function' && (!lastSheetFocus.closest || !lastSheetFocus.closest('#atMobSheet')))
          ? lastSheetFocus
          : btn;
        if (target && typeof target.focus === 'function') target.focus();
      }
      lastSheetFocus = null;
    }

    const mobMoreBtn = document.getElementById('mobMoreBtn');
    if (mobMoreBtn) {
      mobMoreBtn.addEventListener('click', () => {
        if (mobSheetBackdrop.hidden) openMobSheet();
        else closeMobSheet(false);
      });
    }
    const mobCloseBtn = document.getElementById('atMobSheetClose');
    if (mobCloseBtn) mobCloseBtn.addEventListener('click', () => closeMobSheet(true));
    mobSheetBackdrop.addEventListener('click', (e) => {
      if (e.target === mobSheetBackdrop) closeMobSheet(true);
    });
    mobSheetBackdrop.addEventListener('touchmove', (e) => {
      if (e.target === mobSheetBackdrop) e.preventDefault();
    }, { passive: false });

    const mobSheetCmdBtn = document.getElementById('mobSheetCmdBtn');
    if (mobSheetCmdBtn) {
      mobSheetCmdBtn.addEventListener('click', () => {
        closeMobSheet(false);
        openCmdPalette();
      });
    }
    const mobSheetPrefsBtn = document.getElementById('mobSheetPrefsBtn');
    if (mobSheetPrefsBtn) {
      mobSheetPrefsBtn.addEventListener('click', () => {
        closeMobSheet(false);
        openPrefsModal();
      });
    }

    document.addEventListener('focusin', (e) => {
      if (mobSheetBackdrop.hidden || !mobSheetEl) return;
      const target = e.target;
      if (target === mobSheetEl || (mobSheetEl.contains && mobSheetEl.contains(target))) return;
      const focusables = getMobSheetFocusable();
      const firstTarget = focusables[0] || mobSheetEl;
      if (firstTarget && typeof firstTarget.focus === 'function') firstTarget.focus();
    });

    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      PF.toggleTheme();
      syncThemeBtn();
    });

    document.getElementById('sidebarCollapseBtn').addEventListener('click', () => {
      const next = !document.documentElement.classList.contains('sidebar-collapsed');
      PF.setSidebarCollapsed(next);
    });

    document.getElementById('cmdOpenBtn').addEventListener('click', openCmdPalette);
    document.getElementById('prefsOpenBtn').addEventListener('click', openPrefsModal);
    document.getElementById('focusPrefsBtn').addEventListener('click', openPrefsModal);
    document.getElementById('focusExitBtn').addEventListener('click', () => setFocusMode(false));

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        closeMobSheet(false);
        if (cmdBackdrop && !cmdBackdrop.hidden) closeCmdPalette();
        else openCmdPalette();
        return;
      }
      if (e.key === 'Tab' && !mobSheetBackdrop.hidden) {
        const focusables = getMobSheetFocusable();
        if (!focusables.length) {
          e.preventDefault();
          if (mobSheetEl && typeof mobSheetEl.focus === 'function') mobSheetEl.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const activeEl = document.activeElement;
        const insideSheet = mobSheetEl && (activeEl === mobSheetEl || focusables.includes(activeEl) || (mobSheetEl.contains && mobSheetEl.contains(activeEl)));
        if (!insideSheet) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
          return;
        }
        if (e.shiftKey && (activeEl === first || activeEl === mobSheetEl)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && activeEl === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      if (e.key === 'Escape') {
        if (!mobSheetBackdrop.hidden) closeMobSheet(true);
        else if (cmdBackdrop && !cmdBackdrop.hidden) closeCmdPalette();
        else if (prefsBackdrop && !prefsBackdrop.hidden) closePrefsModal();
        else if (document.documentElement.classList.contains('focus-mode')) setFocusMode(false);
      }
    });
  }

  let themeSyncBound = false;
  let syncingThemeBtn = false;
  function bindThemeSync() {
    if (themeSyncBound || typeof window.addEventListener !== 'function') return;
    themeSyncBound = true;
    const onExternalTheme = () => {
      if (syncingThemeBtn) return;
      syncingThemeBtn = true;
      try { syncThemeBtn(); } finally { syncingThemeBtn = false; }
    };
    window.addEventListener('turjuman:theme', onExternalTheme);
    window.addEventListener('turjuman:prefs', onExternalTheme);
  }

  window.ATELIER = {
    ICONS,
    buildShell,
    syncThemeBtn,
    openCmdPalette,
    closeCmdPalette,
    openPrefsModal,
    closePrefsModal,
    setFocusMode
  };
  bindThemeSync();
  buildShell();
}());
