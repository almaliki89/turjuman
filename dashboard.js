const { arNum, esc } = PF;

const DASH_TONES = {
  'ترجمة': 'tone-teal',
  'ترجمة أدبية': 'tone-copper',
  'ترجمة إعلامية': 'tone-slate',
  'ترجمة قانونية': 'tone-ink',
  'منهجية بحث': 'tone-slate',
  'نظرية': 'tone-plum',
  'لسانيات': 'tone-olive',
  'صوتيات': 'tone-slate',
  'نطق': 'tone-teal',
  'قواعد': 'tone-ink',
  'نحو تقابلي': 'tone-olive',
  'بلاغة': 'tone-copper',
  'نص أدبي': 'tone-plum'
};

function renderDashboard() {
  const S = PF.stats();
  const next = PF.nextUnit();
  const gCount = PF.glossary().length;
  const nbList = PF.notebookAll();

  document.getElementById('greet').textContent = PF.name()
    ? `أهلاً بك في مرصدك، ${PF.name()}`
    : 'مساحتك الهادئة لممارسة الترجمة';

  document.getElementById('dashContext').textContent = next
    ? `سياقك الحالي: ${next.bookTitle} · ${next.chapter} — «المعنى لا يُنقل، بل يُكتشف.»`
    : 'أتممت وحدات المنهج كلها — «المعنى لا يُنقل، بل يُكتشف.»';

  const streakEl = document.getElementById('streakNum');
  streakEl.textContent = S.streak > 0 ? arNum(S.streak) : '—';
  streakEl.setAttribute('data-is-zero', S.streak === 0 ? '1' : '0');
  streakEl.setAttribute('aria-label', S.streak === 0 ? 'لا سلسلة نشطة بعد' : `${arNum(S.streak)} يوم متواصل`);
  document.getElementById('streakSub').textContent = S.streak > 0
    ? `سلسلة نشطة${S.bestStreak > S.streak ? ' · الأعلى ' + arNum(S.bestStreak) : ''}`
    : 'لا سلسلة نشطة · افتح درساً اليوم';

  const heroCta = document.getElementById('heroPrimaryCta');
  if (heroCta) {
    if (!next) {
      heroCta.href = 'notebook.html';
      heroCta.textContent = 'مختبر الأخطاء ←';
    } else {
      const nState = PF.unitState(next.id);
      heroCta.href = `unit.html?u=${encodeURIComponent(next.id)}`;
      heroCta.textContent = nState.key === 'new' && S.started === 0
        ? 'ابدأ رحلتك ←'
        : 'استئناف التعلّم ←';
    }
    if (window.TURJUMAN_MOTION && typeof window.TURJUMAN_MOTION.tagTransitionName === 'function') {
      window.TURJUMAN_MOTION.tagTransitionName(heroCta, 'hero-primary-cta');
    }
    if (!heroCta.dataset.bookBound) {
      heroCta.dataset.bookBound = '1';
      heroCta.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const book = window.TURJUMAN_BOOK;
        if (book && typeof book.openAndNavigate === 'function') {
          e.preventDefault();
          book.openAndNavigate(heroCta.getAttribute('href'));
        }
      });
    }
  }

  /* ١. بطاقة المتابعة الغامرة */
  const cont = document.getElementById('continueCard');
  if (!next) {
    cont.className = 'continue-card is-done';
    cont.innerHTML = `<div class="cont-main">
        <p class="cont-eyebrow">أتممت وحدات المكتبة كلها</p>
        <h2>أغلقت كل المسارات — راجع أخطاءك أو أعد درساً متقدماً</h2>
        <p class="cont-meta">${arNum(S.completed)} وحدة مكتملة بدقة ${arNum(S.accuracy)}٪</p>
      </div>
      <div class="cont-foot">
        <span class="cont-method">مختبر الأخطاء والذاكرة المصطلحية</span>
        <a class="btn" href="notebook.html">افتح مختبر الأخطاء ←</a>
      </div>`;
  } else {
    const st = PF.unitState(next.id);
    const pct = PF.unitPct(next.id);
    const method = (window.BOOK_METHODS || {})[next.bookId];
    const focusLine = method && method.focus ? `<p class="cont-focus">${esc(method.focus)}</p>` : '';
    cont.innerHTML = `<div class="cont-main">
        <p class="cont-eyebrow">${st.key === 'new' ? 'الخطوة المقترحة الآن' : 'تابع من حيث توقفت'}</p>
        <h2>${esc(next.title)}</h2>
        <p class="cont-meta">${esc(next.bookTitle)} · ${esc(next.chapter)} · الوحدة ${arNum(next.num)}</p>
        ${focusLine}
        <div class="bar"><span style="width:${pct}%"></span></div>
        <p class="cont-pct">${pct ? arNum(pct) + '٪ من الدرس مقروء' : 'وحدة جديدة بانتظارك'}</p>
      </div>
      <div class="cont-foot">
        <span class="cont-method">${method && method.tag ? 'منهج المرجع: ' + esc(method.tag) : esc(next.domain)}</span>
        <div class="cont-foot-links">
          <a class="lb-ctx-link" href="book.html?b=${esc(next.bookId)}">فهرس المرجع</a>
          <span class="lb-ctrl-sep" aria-hidden="true">·</span>
          <a class="lb-ctx-link is-primary" href="unit.html?u=${esc(next.id)}">${st.key === 'new' ? 'تفاصيل الدرس' : 'مواصلة القراءة'} ←</a>
        </div>
      </div>`;
  }

  /* ٣. الإحصاءات — حالات صفرية واضحة دون تكرار اللفظ */
  document.getElementById('statGrid').innerHTML = [
    {
      n: S.started > 0 ? arNum(S.started) : '—',
      cls: S.started === 0 ? 'is-unmeasured' : '',
      l: S.started === 0 ? 'وحدات بدأتها' : 'وحدة بدأتها',
      note: S.started === 0
        ? `لم تبدأ وحدة بعد · من أصل ${arNum(S.units)}`
        : `من أصل ${arNum(S.units)} وحدة`
    },
    {
      n: S.completed > 0 ? arNum(S.completed) : '—',
      cls: S.completed === 0 ? 'is-unmeasured' : '',
      l: S.completed === 0 ? 'وحدات مكتملة' : 'وحدة أنهيتها',
      note: S.completed === 0
        ? 'لم تُنهِ وحدة بعد'
        : (S.units ? arNum(Math.round((S.completed / S.units) * 100)) + '٪ من المنهج' : '')
    },
    {
      n: S.answered ? arNum(S.accuracy) + '٪' : '—',
      cls: S.answered ? '' : 'is-unmeasured',
      l: 'دقة الاختبارات',
      note: S.answered ? `${arNum(S.correct)} من ${arNum(S.answered)} إجابة` : 'لا محاولات اختبار بعد'
    },
    {
      n: gCount > 0 ? arNum(gCount) : '—',
      cls: gCount === 0 ? 'is-unmeasured' : '',
      l: gCount === 0 ? 'مصطلحات محفوظة' : 'مصطلح في ذاكرتك',
      note: gCount === 0
        ? (nbList.length ? `لا مصطلحات بعد · ${arNum(nbList.length)} خطأ للمراجعة` : 'لا مصطلحات ولا أخطاء بعد')
        : (nbList.length ? `${arNum(nbList.length)} خطأ للمراجعة` : 'لا أخطاء مسجّلة حالياً')
    }
  ].map((s) => `<article class="stat">
      <b class="${s.cls}">${s.n}</b>
      <span>${s.l}</span>
      <small>${s.note}</small>
    </article>`).join('');

  /* ٤. مؤشرات الأداء الخمسة (المقاس فعلياً مقابل أهداف المسار) */
  const dims = PF.performanceDimensions();
  document.getElementById('perfPanel').innerHTML = dims.map((d) => {
    let valHtml = '';
    let pct = 0;
    if (d.measured) {
      valHtml = `<span class="perf-val">مقاس: ${arNum(d.accuracy)}٪ (${arNum(d.completedUnits)}/${arNum(d.totalUnits)} وحدة)</span>`;
      pct = d.accuracy;
    } else if (d.savedTerms > 0) {
      valHtml = `<span class="perf-val">${arNum(d.savedTerms)} مصطلحاً مثبتاً · لم يُختبر بعد</span>`;
      pct = Math.min(100, d.savedTerms * 10);
    } else {
      valHtml = `<span class="perf-val is-unmeasured">هدف مسار قادم (لم يُقس بعد)</span>`;
      pct = 0;
    }
    return `
      <div class="perf-item">
        <div class="perf-top">
          <span class="perf-name">${esc(d.label)} <small dir="ltr">${esc(d.en)}</small></span>
          ${valHtml}
        </div>
        <div class="bar bar-sm"><span style="width:${pct}%"></span></div>
        <span class="perf-goal">${esc(d.goal)}</span>
      </div>`;
  }).join('');

  /* ٥. رؤى التعلّم وخريطة الأسابيع الثمانية (٥٦ يوماً حقيقياً) */
  const insights = PF.learningInsights();
  document.getElementById('insightsList').innerHTML = insights.map((inItem) => `
    <div class="insight-row">
      <strong>${esc(inItem.label)}</strong>
      <p>${esc(inItem.text)}</p>
    </div>`).join('');

  const heatDays = PF.activityDays(56);
  const weeks = [];
  for (let i = 0; i < heatDays.length; i += 7) {
    weeks.push(heatDays.slice(i, i + 7));
  }
  const activeHeatCount = heatDays.filter((d) => d.active).length;

  document.getElementById('heatmapBox').innerHTML = `
    <div class="heatmap-head">
      <strong>خريطة التعلّم (آخر ${arNum(8)} أسابيع)</strong>
      <span>${activeHeatCount ? arNum(activeHeatCount) + ' يوماً نشطاً' : 'سجلّ حقيقي فارغ حالياً'}</span>
    </div>
    <div class="heatmap-weeks" role="grid" aria-label="خريطة نشاط ${arNum(8)} أسابيع">
      ${weeks.map((wk) => `
        <div class="heatmap-col">
          ${wk.map((d) => `<span class="heatmap-cell lvl-${d.level}" title="${esc(d.label)}${d.visits ? ' · فتح ' + arNum(d.visits) : ''}${d.quizzes ? ' · اختبار ' + arNum(d.quizzes) : ''}${d.decisions ? ' · قرار ' + arNum(d.decisions) : ''}"></span>`).join('')}
        </div>`).join('')}
    </div>
    <div class="heatmap-legend">
      <span>قبل ${arNum(8)} أسابيع ← اليوم</span>
      <span class="heatmap-scale">أقل
        <i class="heatmap-cell"></i>
        <i class="heatmap-cell lvl-1"></i>
        <i class="heatmap-cell lvl-2"></i>
        <i class="heatmap-cell lvl-3"></i>
        أكثر
      </span>
    </div>`;

  /* ٦. آخر الأخطاء + آخر قرارات البوصلة */
  const notes = nbList.slice(0, 3);
  document.getElementById('recentNotes').innerHTML = notes.length
    ? notes.map((n) => {
        const u = PF.unitById(n.unitId);
        return `<a class="recent-note" href="unit.html?u=${esc(n.unitId)}">
          <b>${esc(n.q || 'سؤال')}</b>
          <div class="recent-note-diff">
            <span class="tag-wrong">اخترت: ${esc(n.chosen)}</span>
            <span aria-hidden="true">·</span>
            <span class="tag-right">الصواب: ${esc(n.right)}</span>
          </div>
          <small>${u ? esc(u.bookTitle) + ' · ' + esc(u.title) : esc(n.unitId)}</small>
        </a>`;
      }).join('')
    : `<p class="empty">دفتر أخطائك فارغ حالياً. كل خطأ تختاره في اختبارات الوحدات يُسجَّل هنا تلقائياً مع تعليله.</p>`;

  const decs = PF.decisions().slice(0, 2);
  document.getElementById('recentDecisions').innerHTML = decs.length
    ? `<h3>آخر قراراتك الموثّقة</h3>` + decs.map((d) => {
        const u = d.unitId ? PF.unitById(d.unitId) : null;
        return `<a class="dec-mini" href="unit.html?u=${esc(d.unitId)}">
          <strong dir="ltr">${esc(d.source)}</strong>
          <span>القرار: ${esc(d.chosen)}</span>
          <small>${u ? esc(u.bookTitle) + ' · ' + esc(u.title) : ''}${d.strategy ? ' · ' + esc(d.strategy) : ''}</small>
        </a>`;
      }).join('')
    : '';

  /* ٧. آخر المصطلحات + أدوات سريعة */
  const terms = PF.glossary().slice(0, 4);
  document.getElementById('recentGlossary').innerHTML = terms.length
    ? terms.map((t) => {
        const u = t.unitId ? PF.unitById(t.unitId) : null;
        return `
      <a class="recent-term-row" href="${u ? `unit.html?u=${esc(u.id)}` : 'glossary.html'}">
        <span class="en-term" dir="ltr">${esc(t.en)}</span>
        <span class="ar-term">${esc(t.ar)}${u ? `<small class="term-src-hint"> · ${esc(u.title)}</small>` : ''}</span>
      </a>`;
      }).join('')
    : `<p class="empty">لم تحفظ مصطلحات بعد. اضغط «＋ إلى قاموسي» في قسم المقارنة أو البوصلة بأي درس لحفظ اختياراتك.</p>`;

  const tools = [
    { href: 'lab.html', t: 'مختبر اللغة', d: 'تشريح الجملة، طيف المعنى، المدوّنة', k: 'استكشاف لغوي' },
    { href: 'workbench.html', t: 'محترف المترجم', d: 'الفروق الدلالية، الجودة، ملف الأعمال', k: 'ورشة تطبيقية' },
    { href: 'glossary.html', t: 'الذاكرة المصطلحية', d: gCount ? `${arNum(gCount)} مصطلحاً` : 'لا مصطلحات بعد', k: 'استدعاء ومراجعة' },
    { href: 'notebook.html', t: 'مختبر الأخطاء', d: nbList.length ? `${arNum(nbList.length)} خطأ للمراجعة` : 'لا أخطاء مسجّلة', k: 'تصنيف وتحليل' }
  ];
  document.getElementById('toolGrid').innerHTML = tools.map((t) => `
    <a class="tool-card" href="${t.href}">
      <span class="tool-k">${t.k}</span>
      <b>${t.t}</b>
      <span class="tool-d">${t.d}</span>
    </a>`).join('');

  /* ٨. من مكتبتك */
  const books = PF.recentBooks(4);
  document.getElementById('miniBooks').innerHTML = books.map(({ b, s }) => `
    <a class="mini-book ${DASH_TONES[b.domain] || 'tone-ink'}" href="book.html?b=${esc(b.id)}">
      <div class="mini-book-top">
        <span class="mini-spine" aria-hidden="true"></span>
        <span class="mini-domain">${esc(b.domain)}</span>
      </div>
      <b>${esc(b.title)}</b>
      ${b.en ? `<span class="mini-en" dir="ltr">${esc(b.en)}</span>` : ''}
      <div class="bar bar-sm"><span style="width:${s.pct}%"></span></div>
      <small>${arNum(s.done)} من ${arNum(s.total)} وحدة${s.pct ? ' · ' + arNum(s.pct) + '٪' : ''}</small>
    </a>`).join('');

  if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals();
}

/* ٢. تحدي اليوم الترجمي — يستقي جملة حقيقية من وحدة اليوم دون اختلاق */
function loadDailyChallenge() {
  const host = document.getElementById('dailyChallengeCard');
  const meta = PF.dailyChallengeMeta();
  if (!meta) return;
  const uMeta = PF.unitById(meta.unitId);
  if (!uMeta) return;

  const renderFallback = () => {
    host.innerHTML = `<div class="daily-head">
        <span class="daily-kicker">تحدّي اليوم الترجمي</span>
        <span class="daily-source">${esc(uMeta.bookTitle)}</span>
      </div>
      <p class="daily-intro">تدرّب اليوم على وحدة «${esc(uMeta.title)}».</p>
      <div class="daily-actions">
        <a class="btn btn-sm" href="unit.html?u=${esc(uMeta.id)}">افتح التمرين ←</a>
      </div>`;
    if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals(undefined, host);
  };

  const s = document.createElement('script');
  s.src = `data/units/${meta.unitId}.js`;
  s.onerror = renderFallback;
  s.onload = () => {
    const unitData = window.UNIT_DATA;
    const item = unitData && unitData.compare && unitData.compare.items && unitData.compare.items[0];
    if (!item) {
      renderFallback();
      return;
    }

    host.innerHTML = `
      <div class="daily-head">
        <span class="daily-kicker">تحدّي اليوم الترجمي</span>
        <span class="daily-source">${esc(uMeta.bookTitle)}</span>
      </div>
      <p class="daily-en" dir="ltr">${esc(item.en)}</p>
      <textarea class="daily-input" id="dailyDraft" aria-label="مسودة ترجمة تحدّي اليوم" placeholder="اكتب ترجمتك المقترحة قبل الكشف…"></textarea>
      <div id="dailyAnswerBox" class="daily-answer" hidden>
        <strong>المعالجة التواصلية: ${esc(item.comm)}</strong>
        <span>${esc(item.why)}</span>
      </div>
      <div class="daily-actions">
        <button class="btn btn-ghost btn-sm" id="dailyRevealBtn" type="button" aria-expanded="false" aria-controls="dailyAnswerBox">كشف التحليل والمقارنة</button>
        <a class="btn btn-ghost btn-sm" href="unit.html?u=${esc(uMeta.id)}">الدرس الكامل ←</a>
      </div>`;

    try {
      window.dispatchEvent(new CustomEvent('turjuman:daily-loaded', {
        detail: { unitMeta: uMeta, item, revealed: false }
      }));
    } catch { /* ignore */ }

    const revealBtn = document.getElementById('dailyRevealBtn');
    const ansBox = document.getElementById('dailyAnswerBox');
    if (meta.done) {
      revealBtn.textContent = '✓ أُنجز تحدي اليوم';
    }
    revealBtn.addEventListener('click', () => {
      const open = ansBox.hidden;
      ansBox.hidden = !open;
      revealBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        PF.markDailyDone(uMeta.id);
        revealBtn.textContent = '✓ تم التسجيل — إخفاء';
      } else {
        revealBtn.textContent = 'كشف التحليل والمقارنة';
      }
      try {
        window.dispatchEvent(new CustomEvent('turjuman:daily-revealed', {
          detail: { revealed: open }
        }));
      } catch { /* ignore */ }
    });
    if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals(undefined, host);
  };
  document.body.appendChild(s);
}

/* Sync semantic HTML readout & contextual actions alongside the 3D Living Manuscript */
function renderManuscriptMeta(detail) {
  const metaEl = document.getElementById('lbSpreadMeta');
  const actionsEl = document.getElementById('lbContextActions');
  if (!metaEl || !actionsEl) return;

  const next = PF.nextUnit();
  const isOpen = Boolean(detail && detail.isOpen);
  const idx = detail && typeof detail.activeSpread === 'number' ? detail.activeSpread : 0;
  const count = detail && typeof detail.spreadCount === 'number' ? detail.spreadCount : 3;
  const spMeta = detail && detail.spread && detail.spread.meta ? detail.spread.meta : null;

  const label = spMeta && spMeta.label
    ? spMeta.label
    : (next ? 'الوحدة الحالية' : 'مخطوط تُرْجُمان');
  const title = spMeta && spMeta.title
    ? spMeta.title
    : (next ? next.title : 'من اللفظ إلى المعنى.');
  const folioTag = isOpen
    ? `ورقة ${arNum(idx + 1)} من ${arNum(count)}`
    : 'مخطوط مغلق · انقر للاستكشاف';

  metaEl.innerHTML = `<span class="lb-meta-folio">${esc(folioTag)}</span><span class="lb-meta-sep" aria-hidden="true">·</span><span class="lb-meta-title">${esc(label)}: ${esc(title)}</span>`;

  const primary = spMeta && spMeta.primaryAction
    ? spMeta.primaryAction
    : { label: 'جرّب تحدّي اليوم', scrollTo: 'dailyChallengeCard', focusId: 'dailyDraft' };
  const secondary = spMeta && spMeta.secondaryAction
    ? spMeta.secondaryAction
    : (next ? { label: 'فهرس المرجع ←', href: `book.html?b=${encodeURIComponent(next.bookId)}` } : { label: 'استكشف المكتبة ←', href: 'library.html' });

  const renderAction = (act, cls) => {
    if (!act || !act.label) return '';
    if (act.href) {
      return `<a class="lb-ctx-link ${cls}" href="${esc(act.href)}">${esc(act.label)}</a>`;
    }
    if (act.scrollTo) {
      return `<button type="button" class="lb-ctx-link ${cls}" data-scroll-target="${esc(act.scrollTo)}" data-focus-target="${esc(act.focusId || '')}">${esc(act.label)}</button>`;
    }
    return '';
  };

  actionsEl.innerHTML = [
    renderAction(primary, 'is-primary'),
    secondary && primary ? '<span class="lb-ctrl-sep" aria-hidden="true">·</span>' : '',
    renderAction(secondary, '')
  ].join('');

  actionsEl.querySelectorAll('[data-scroll-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('data-scroll-target'));
      if (target && typeof target.scrollIntoView === 'function') {
        const reduced = window.TURJUMAN_MOTION && !window.TURJUMAN_MOTION.canAnimate();
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      }
      const focusEl = btn.getAttribute('data-focus-target') && document.getElementById(btn.getAttribute('data-focus-target'));
      if (focusEl && typeof focusEl.focus === 'function') {
        window.setTimeout(() => focusEl.focus({ preventScroll: true }), 260);
      }
    });
  });

  if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals(undefined, metaEl);
}

function initDashboardMotion() {
  if (!window.TURJUMAN_MOTION || typeof window.TURJUMAN_MOTION.revealElements !== 'function') return;
  const targets = document.querySelectorAll('.dash-perf-split .ed-section, .dash-split .ed-section, .mini-books');
  window.TURJUMAN_MOTION.revealElements(targets, { stagger: 48, maxDelay: 220 });
}

window.addEventListener('turjuman:book-spread', (e) => renderManuscriptMeta(e && e.detail));
window.addEventListener('turjuman:prefs', () => {
  renderDashboard();
  renderManuscriptMeta();
});

renderDashboard();
renderManuscriptMeta();
initDashboardMotion();
loadDailyChallenge();
