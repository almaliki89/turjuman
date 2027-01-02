const { arNum, esc } = PF;

const DOMAIN_TONES = {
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

function renderMethodDisclosure(book) {
  const m = (window.BOOK_METHODS || {})[book.id];
  if (!m) return '';
  return `<details class="bd-method-disclosure">
    <summary>
      <span class="bd-method-sum-title">منهج الكتاب${m.tag ? ' · ' + esc(m.tag) : ''}</span>
      <span class="bd-method-sum-hint">كيف تُبنى وحدات هذا المرجع؟</span>
    </summary>
    <div class="bd-method-body">
      <p class="method-approach">${esc(m.approach)}</p>
      <ol class="method-list">${m.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      ${m.focus ? `<p class="method-focus">${esc(m.focus)}</p>` : ''}
    </div>
  </details>`;
}

function coverMotif(domain) {
  switch (domain) {
    case 'ترجمة قانونية':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="24" y1="6" x2="24" y2="42"/><line x1="10" y1="14" x2="38" y2="14"/><path d="M10 14l-5 12h10l-5-12z"/><path d="M38 14l-5 12h10l-5-12z"/><line x1="15" y1="42" x2="33" y2="42"/></svg>';
    case 'ترجمة أدبية':
    case 'نص أدبي':
    case 'بلاغة':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M38 8C26 8 16 18 12 36l8-6c8-2 16-10 18-22z"/><line x1="12" y1="36" x2="8" y2="42"/><line x1="18" y1="24" x2="28" y2="18"/></svg>';
    case 'ترجمة إعلامية':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="6" y="10" width="36" height="28" rx="2"/><line x1="12" y1="18" x2="36" y2="18"/><line x1="12" y1="25" x2="24" y2="25"/><line x1="12" y1="31" x2="30" y2="31"/></svg>';
    case 'صوتيات':
    case 'نطق':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 24h5l4-10 5 20 5-26 5 28 4-14 4 4h8"/></svg>';
    case 'قواعد':
    case 'نحو تقابلي':
    case 'لسانيات':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="24" cy="10" r="4"/><circle cx="12" cy="34" r="4"/><circle cx="36" cy="34" r="4"/><path d="M22 14L14 30M26 14l8 16M16 34h16"/></svg>';
    case 'منهجية بحث':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="24" cy="24" r="16"/><polygon points="30,18 26,26 18,30 22,22"/></svg>';
    case 'نظرية':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="19" cy="24" r="11"/><circle cx="29" cy="24" r="11"/></svg>';
    default:
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="8" y="8" width="14" height="32" rx="1"/><rect x="26" y="8" width="14" height="32" rx="1"/><path d="M22 24h4"/></svg>';
  }
}

const bookId = new URLSearchParams(location.search).get('b');
const book = (window.BOOKS || []).find((b) => b.id === bookId);

function renderBookMain(book) {
  const ready = book.parts.reduce((n, p) => n + p.units.filter((u) => typeof u === 'object').length, 0);
  const planned = book.parts.reduce((n, p) => n + p.units.filter((u) => typeof u === 'string').length, 0);
  const st = PF.bookStats(book.id);
  const done = PF.results();
  const flat = book.parts.reduce((a, p) => a.concat(p.units.filter((u) => typeof u === 'object')), []);
  const visits = PF.visits ? PF.visits() : {};
  const startedUnfinished = flat.filter((u) => !done[u.id] && PF.unitState(u.id).key === 'started');
  const resumeU = startedUnfinished.length
    ? startedUnfinished.reduce((best, cur) => {
        if (!best) return cur;
        const bAt = String(visits[best.id] || '');
        const cAt = String(visits[cur.id] || '');
        if (cAt !== bAt) return cAt > bAt ? cur : best;
        return PF.unitPct(cur.id) > PF.unitPct(best.id) ? cur : best;
      }, null)
    : null;
  const firstUnfinished = flat.find((u) => !done[u.id]) || null;
  const doneCount = flat.filter((u) => PF.unitState(u.id).key === 'done').length;
  const startedCount = flat.filter((u) => PF.unitState(u.id).key === 'started').length;
  const remainingCount = Math.max(0, ready - doneCount);
  const tone = DOMAIN_TONES[book.domain] || 'tone-ink';

  // Determine exact book learning state (Cases A–F)
  let bookState = 'fresh';
  let nextU = null;
  if (ready === 0 && planned === 0) {
    bookState = 'empty';
  } else if (ready === 0 && planned > 0) {
    bookState = 'planned-only';
  } else if (doneCount >= ready) {
    bookState = planned > 0 ? 'completed-with-planned' : 'completed';
  } else if (resumeU) {
    bookState = 'in-progress';
    nextU = resumeU;
  } else if (doneCount > 0) {
    bookState = 'partial';
    nextU = firstUnfinished;
  } else {
    bookState = 'fresh';
    nextU = firstUnfinished || flat[0] || null;
  }

  // Pick another relevant book when all ready lessons in this book are completed
  const otherBook = (bookState === 'completed' || bookState === 'completed-with-planned')
    ? ((window.BOOKS || []).find((other) => {
        if (other.id === book.id) return false;
        const ost = PF.bookStats(other.id);
        return other.domain === book.domain && ost.total > 0 && ost.done < ost.total;
      }) || (window.BOOKS || []).find((other) => {
        if (other.id === book.id) return false;
        const ost = PF.bookStats(other.id);
        return ost.total > 0 && ost.done < ost.total;
      }) || null)
    : null;

  // Identify active learning chapter; -1 when no unfinished lesson exists
  let activeChapterIdx = -1;
  if (nextU) {
    const foundPi = book.parts.findIndex((p) => p.units.some((u) => typeof u === 'object' && u.id === nextU.id));
    if (foundPi >= 0) activeChapterIdx = foundPi;
  }

  document.title = `تُرْجُمان — ${book.title}`;
  const crumbSub = document.getElementById('crumbSub');
  if (crumbSub) crumbSub.textContent = book.title;

  const folioIdx = (window.BOOKS || []).findIndex((b) => b.id === book.id);
  const folioLabel = folioIdx > -1 ? `المرجع ${arNum(folioIdx + 1)} من ${arNum((window.BOOKS || []).length)}` : '';
  const methodMeta = (window.BOOK_METHODS || {})[book.id];
  const pctText = st.pct > 0 ? `${arNum(st.pct)}٪` : '٠٪';

  const biblioLine = [
    book.author || '',
    book.year ? arNum(book.year) : '',
    book.domain || '',
    methodMeta && methodMeta.tag ? `منهج: ${methodMeta.tag}` : ''
  ].filter(Boolean);

  let stateNoteHtml = '';
  let progressLineHtml = '';
  let primaryCtaHtml = '';

  if (bookState === 'empty') {
    stateNoteHtml = `<p class="bd-state-note is-empty" role="status">لا توجد وحدات جاهزة في هذا المرجع بعد — المحتوى قيد الإعداد والتحرير.</p>`;
    primaryCtaHtml = `<a class="btn bd-primary-cta" href="library.html">استكشف المراجع الجاهزة في المكتبة ←</a>`;
  } else if (bookState === 'planned-only') {
    stateNoteHtml = `<p class="bd-state-note is-planned" role="status">الوحدات الجاهزة غير متاحة بعد؛ يضم هذا المرجع ${arNum(planned)} ${planned === 1 ? 'وحدة' : 'وحدات'} قيد الإعداد.</p>`;
    primaryCtaHtml = `<a class="btn bd-primary-cta" href="library.html">تصفّح المراجع الجاهزة في المكتبة ←</a>`;
  } else if (bookState === 'completed' || bookState === 'completed-with-planned') {
    const completeMsg = bookState === 'completed-with-planned'
      ? `أكملت جميع الوحدات المتاحة حالياً في هذا المرجع ✓ · وتوجد ${arNum(planned)} ${planned === 1 ? 'وحدة' : 'وحدات'} قيد الإعداد.`
      : 'أكملت جميع الوحدات المتاحة في هذا المرجع ✓ — يمكنك المراجعة أو الانتقال إلى مرجع آخر.';
    stateNoteHtml = `<p class="bd-state-note is-completed" role="status">${esc(completeMsg)}</p>`;
    progressLineHtml = `
      <div class="bd-progress-line">
        <div class="bar bd-bar" aria-hidden="true"><span style="width:100%"></span></div>
        <span class="bd-pct tabular">مكتمل بالكامل · ${arNum(doneCount)}/${arNum(ready)}</span>
      </div>`;
    primaryCtaHtml = `
      <a class="btn bd-primary-cta" href="unit.html?u=${esc(flat[0].id)}">مراجعة من الوحدة الأولى: ${esc(flat[0].title)} ←</a>
      ${otherBook ? `<a class="btn btn-ghost" href="book.html?b=${esc(otherBook.id)}">مرجع مقترح: ${esc(otherBook.title)} ←</a>` : `<a class="btn btn-ghost" href="library.html">العودة إلى المكتبة ←</a>`}`;
  } else {
    progressLineHtml = `
      <div class="bd-progress-line">
        <div class="bar bd-bar" aria-hidden="true"><span style="width:${st.pct}%"></span></div>
        <span class="bd-pct tabular">${st.done > 0 ? `${pctText} منجز` : `لم تُنهِ وحدة بعد · ${arNum(ready)} وحدة متاحة`}</span>
      </div>`;
    const ctaPrefix = bookState === 'in-progress' || bookState === 'partial' ? 'تابع الدراسة' : 'ابدأ القراءة';
    primaryCtaHtml = nextU
      ? `<a class="btn bd-primary-cta" href="unit.html?u=${esc(nextU.id)}">${ctaPrefix}: ${esc(nextU.title)} ←</a>`
      : '';
  }

  const heroEl = document.getElementById('bookHero');
  heroEl.setAttribute('data-book-state', bookState);
  heroEl.innerHTML = `
    <div class="bd-identity-spread">
      <div class="book-cover book-cover-lg bd-cover ${tone}" aria-hidden="true">
        <span class="book-cover-motif">${coverMotif(book.domain)}</span>
        <div class="book-cover-top">
          <span class="book-cover-code">${esc(book.id)}</span>
          ${folioIdx > -1 ? `<span class="book-cover-folio">#${String(folioIdx + 1).padStart(2, '0')}</span>` : ''}
        </div>
        <div>
          <div class="book-cover-title">${esc(book.title)}</div>
          <div class="book-cover-rule"></div>
          <div class="book-cover-en">${esc(book.en || '')}</div>
        </div>
      </div>

      <div class="bd-identity-body">
        <div class="bd-eyebrow-row">
          <span class="bd-domain">${esc(book.domain || 'مرجع ترجمي')}</span>
          ${folioLabel ? `<span class="bd-sep" aria-hidden="true">·</span><span class="bd-folio">${esc(folioLabel)}</span>` : ''}
        </div>
        <h1 class="bd-title">${esc(book.title)}</h1>
        ${book.en ? `<p class="bd-en-title book-en-hero" dir="ltr">${esc(book.en)}</p>` : ''}
        ${book.blurb ? `<p class="bd-lede">${esc(book.blurb)}</p>` : ''}
        ${biblioLine.length ? `<ul class="bd-biblio-line">${biblioLine.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}

        <div class="bd-overview-bar" aria-label="ملخص التقدم في المرجع">
          <div class="bd-overview-metrics">
            <div class="bd-metric"><b class="tabular">${arNum(book.parts.length)}</b><span>فصل</span></div>
            <div class="bd-metric"><b class="tabular">${arNum(ready)}</b><span>وحدة جاهزة</span></div>
            <div class="bd-metric${doneCount === 0 ? ' is-unmeasured' : ''}"><b class="tabular">${arNum(doneCount)}</b><span>مكتملة</span></div>
            <div class="bd-metric${startedCount === 0 ? ' is-unmeasured' : ''}"><b class="tabular">${arNum(startedCount)}</b><span>قيد الدراسة</span></div>
            <div class="bd-metric"><b class="tabular">${arNum(remainingCount)}</b><span>متبقية</span></div>
            ${planned ? `<div class="bd-metric is-planned"><b class="tabular">${arNum(planned)}</b><span>قيد الإعداد</span></div>` : ''}
          </div>
          ${progressLineHtml}
          ${stateNoteHtml}
        </div>

        <div class="bd-cta-row">
          ${primaryCtaHtml}
          ${book.parts.length ? `<a class="btn btn-ghost" href="#bookParts">تصفّح الفصول (${arNum(book.parts.length)})</a>` : ''}
          <a class="btn btn-ghost" href="#researchDesk">الإسناد والمصادر</a>
        </div>
      </div>
    </div>
    ${renderMethodDisclosure(book)}`;

  // Precompute chapter states and counts
  const chapterMeta = book.parts.map((part, pi) => {
    const chObjUnits = part.units.filter((u) => typeof u === 'object');
    const chPlannedCount = part.units.filter((u) => typeof u === 'string').length;
    const chDone = chObjUnits.filter((u) => PF.unitState(u.id).key === 'done').length;
    const chStarted = chObjUnits.filter((u) => PF.unitState(u.id).key === 'started').length;
    const chPct = chObjUnits.length ? Math.round((chDone / chObjUnits.length) * 100) : 0;
    const isAllDone = chObjUnits.length > 0 && chDone === chObjUnits.length;
    const isActiveCh = pi === activeChapterIdx;
    const chStateKey = isAllDone ? 'done' : (chDone > 0 || chStarted > 0) ? 'started' : 'new';
    return { chObjUnits, chPlannedCount, chDone, chStarted, chPct, isAllDone, isActiveCh, chStateKey };
  });

  // Expand all if short book (<= 4 chapters), otherwise open active chapter (if any) + chapter 0
  const autoExpandSet = new Set();
  if (book.parts.length <= 4) {
    book.parts.forEach((_, i) => autoExpandSet.add(i));
  } else {
    if (activeChapterIdx >= 0) autoExpandSet.add(activeChapterIdx);
    autoExpandSet.add(0);
  }

  const chapterItemsHtml = book.parts.map((part, pi) => {
    const cm = chapterMeta[pi];
    const isActiveLink = activeChapterIdx >= 0 && pi === activeChapterIdx;
    const chClass = cm.isAllDone ? ' is-done' : (cm.chDone > 0 || cm.chStarted > 0) ? ' has-progress' : '';
    const progBadge = cm.chDone > 0
      ? `<em class="chapter-prog tabular">${cm.isAllDone ? '✓' : `${arNum(cm.chDone)}/${arNum(cm.chObjUnits.length)}`}</em>`
      : cm.chStarted > 0
        ? `<em class="chapter-prog is-started tabular">جارٍ</em>`
        : `<em class="chapter-prog is-count tabular">${arNum(part.units.length)}</em>`;
    return `<a class="chapter-link${isActiveLink ? ' is-active' : ''}${chClass}" href="#part-${pi}" data-chapter-idx="${pi}"${isActiveLink ? ' aria-current="location"' : ''}><b>${arNum(String(pi + 1).padStart(2, '0'))}</b><span>${esc(part.title)}</span>${progBadge}</a>`;
  }).join('');

  const hasRail = book.parts.length > 1;
  const chapterRail = hasRail
    ? `<aside class="book-rail bd-rail" aria-label="فهرس فصول المرجع">
        <div class="book-rail-head">
          <strong>استكشاف الفصول</strong>
          <small class="tabular">${arNum(book.parts.length)} فصلاً</small>
        </div>
        <details class="book-chapters-mobile" id="bookChaptersMobile">
          <summary>الانتقال السريع إلى فصل (${arNum(book.parts.length)})</summary>
          <div class="book-chapters-mobile-list">${chapterItemsHtml}</div>
        </details>
        <nav class="chapter-nav" id="chapterNav" aria-label="فصول الكتاب">
          ${chapterItemsHtml}
        </nav>
      </aside>`
    : '';

  const partsMarkup = book.parts.map((part, pi) => {
    const cm = chapterMeta[pi];
    const start = book.parts.slice(0, pi).reduce((n, p) => n + p.units.length, 0);
    const isOpen = autoExpandSet.has(pi);
    const list = part.units.length
      ? part.units.map((u, i) => {
          if (typeof u === 'string') {
            return `<div class="unit-row is-planned" data-unit-title="${esc(u.toLowerCase())}" data-unit-state="planned">
              <span class="unit-no tabular">${arNum(start + i + 1)}</span>
              <span class="unit-title">${esc(u)}</span>
              <span class="unit-state-tag is-planned">قريباً</span>
              <span class="unit-go is-muted">—</span>
            </div>`;
          }
          const state = PF.unitState(u.id);
          const isNext = nextU && u.id === nextU.id && state.key !== 'done';
          const stateLabel = state.key === 'done'
            ? 'مكتملة ✓'
            : isNext
              ? (state.key === 'started' ? 'تابع من هنا' : 'المحطة التالية')
              : state.key === 'started'
                ? 'قيد الدراسة'
                : 'متاحة';
          const rowCls = [
            'unit-row',
            state.key === 'done' ? 'is-done' : state.key === 'started' ? 'is-started' : '',
            isNext ? 'is-next' : ''
          ].filter(Boolean).join(' ');
          return `<a class="${rowCls}" data-unit-title="${esc((u.title || '').toLowerCase())}" data-unit-state="${esc(state.key)}" href="unit.html?u=${esc(u.id)}">
              <span class="unit-no tabular">${arNum(start + i + 1)}</span>
              <span class="unit-title">${esc(u.title)}</span>
              <span class="unit-state-tag is-${esc(isNext ? 'next' : state.key)}">${esc(stateLabel)}</span>
              <span class="unit-go">${state.key === 'done' ? 'مراجعة' : isNext ? 'ابدأ / تابع' : 'افتح'} ←</span>
            </a>`;
        }).join('')
      : '<p class="unit-empty">لم تُخطَّط وحدات هذا الفصل بعد.</p>';

    const statusBadge = cm.isAllDone
      ? `<span class="bd-ch-status is-done">مكتمل ✓</span>`
      : cm.chObjUnits.length === 0 && cm.chPlannedCount > 0
        ? `<span class="bd-ch-status is-planned">قيد الإعداد</span>`
        : cm.chObjUnits.length === 0
          ? `<span class="bd-ch-status">بانتظار المحتوى</span>`
          : cm.chDone > 0
            ? `<span class="bd-ch-status is-started tabular">${arNum(cm.chDone)} من ${arNum(cm.chObjUnits.length)} منجزة</span>`
            : cm.chStarted > 0
              ? `<span class="bd-ch-status is-started">قيد الدراسة</span>`
              : cm.isActiveCh
                ? `<span class="bd-ch-status is-next">الفصل الحالي</span>`
                : `<span class="bd-ch-status">لم يبدأ</span>`;

    const countSummary = [
      cm.chObjUnits.length ? `${arNum(cm.chObjUnits.length)} ${cm.chObjUnits.length === 1 ? 'وحدة' : 'وحدات'}` : '',
      cm.chPlannedCount ? `${arNum(cm.chPlannedCount)} قيد الإعداد` : ''
    ].filter(Boolean).join(' · ');

    return `
      <details class="bd-chapter-acc book-part-section${cm.isAllDone ? ' is-done' : ''}${cm.isActiveCh ? ' is-active-chapter' : ''}" id="part-${pi}" data-chapter-idx="${pi}" data-chapter-state="${cm.chStateKey}"${isOpen ? ' open' : ''}>
        <summary class="bd-chapter-summary">
          <span class="bd-ch-num tabular">${arNum(String(pi + 1).padStart(2, '0'))}</span>
          <span class="bd-ch-main">
            <span class="bd-ch-title">${esc(part.title)}</span>
            <span class="bd-ch-meta">
              ${countSummary ? `<span class="tabular">${esc(countSummary)}</span>` : ''}
              ${cm.chObjUnits.length ? `<span class="bd-ch-mini-bar" aria-hidden="true"><i style="width:${cm.chPct}%"></i></span>` : ''}
            </span>
          </span>
          <span class="bd-ch-end">
            ${statusBadge}
            <span class="bd-ch-chevron" aria-hidden="true">▾</span>
          </span>
        </summary>
        <div class="bd-chapter-body">
          <div class="unit-list">${list}</div>
        </div>
      </details>`;
  }).join('');

  const partsHost = document.getElementById('bookParts');
  partsHost.innerHTML = `<div class="bd-contents-head">
      <div>
        <p class="eyebrow">هيكل المرجع والمنهج</p>
        <h2>محتويات الكتاب وفصوله</h2>
      </div>
      <div class="book-status-legend bd-legend" aria-label="دليل حالات الوحدات">
        <span class="book-legend-item"><i class="book-legend-dot is-ready" aria-hidden="true"></i>متاحة (${arNum(ready)})</span>
        <span class="book-legend-item"><i class="book-legend-dot is-started" aria-hidden="true"></i>قيد الدراسة (${arNum(startedCount)})</span>
        <span class="book-legend-item"><i class="book-legend-dot is-done" aria-hidden="true"></i>مكتملة (${arNum(doneCount)})</span>
        ${planned ? `<span class="book-legend-item"><i class="book-legend-dot is-planned" aria-hidden="true"></i>قيد الإعداد (${arNum(planned)})</span>` : ''}
      </div>
    </div>
    <div class="book-workspace bd-workspace${hasRail ? ' has-rail' : ''}">
      ${chapterRail}
      <div class="book-main-col bd-main-col">
        <div class="bd-toolbar">
          <label class="search bd-search">
            <span class="sr-only">ابحث داخل فهرس الوحدات</span>
            <input id="bookUnitFilter" type="search" placeholder="ابحث بعنوان الوحدة أو الفصل داخل هذا الكتاب…">
          </label>
          <div class="bd-toolbar-controls">
            <div class="bd-filter-tabs" id="bookStatusFilter" role="group" aria-label="تصفية الوحدات حسب الحالة">
              <button class="bd-ftab is-on" type="button" data-bfilter="all" aria-pressed="true">الكل</button>
              <button class="bd-ftab" type="button" data-bfilter="started" aria-pressed="false">قيد الدراسة</button>
              <button class="bd-ftab" type="button" data-bfilter="done" aria-pressed="false">مكتملة</button>
              <button class="bd-ftab" type="button" data-bfilter="new" aria-pressed="false">لم تبدأ</button>
            </div>
            ${book.parts.length > 1 ? `
              <div class="bd-expand-actions">
                <button class="btn btn-sm btn-ghost" type="button" id="bdExpandAllBtn" aria-label="توسيع جميع فصول الكتاب">توسيع الكل</button>
                <button class="btn btn-sm btn-ghost" type="button" id="bdCollapseAllBtn" aria-label="طي جميع فصول الكتاب">طي الكل</button>
              </div>` : ''}
          </div>
        </div>
        <p class="book-toc-count bd-toc-count tabular" id="bookUnitFilterCount" role="status" aria-live="polite">${arNum(ready)} وحدة في ${arNum(book.parts.length)} ${book.parts.length === 1 ? 'فصل' : 'فصول'}${planned ? ` · ${arNum(planned)} قيد الإعداد` : ''}${book.parts.length > 4 ? ' · الفصول المفعّلة مفتوحة افتراضياً لتسهيل التصفح' : ''}</p>
        <div class="bd-chapters-stack" id="bdChaptersStack">${partsMarkup}</div>
        <p class="empty" id="bookFilterEmpty" role="status" aria-live="polite" hidden>لا وحدة تطابق البحث أو التصفية الحالية داخل هذا الكتاب.</p>
      </div>
    </div>`;

  // Wire chapter quick-jump rail (auto-expands target chapter + focuses its summary)
  const chNavEl = partsHost.querySelector('#chapterNav');
  const chMobDetails = partsHost.querySelector('#bookChaptersMobile');
  const setActiveChapter = (idx) => {
    partsHost.querySelectorAll('.chapter-link').forEach((a) => {
      const isOn = Number(a.getAttribute('data-chapter-idx')) === idx;
      a.classList.toggle('is-active', isOn);
      if (isOn) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };

  if (chNavEl || chMobDetails) {
    partsHost.addEventListener('click', (ev) => {
      const link = ev.target.closest('.chapter-link');
      if (!link) return;
      const idx = Number(link.getAttribute('data-chapter-idx'));
      setActiveChapter(idx);
      const targetAcc = partsHost.querySelector(`#part-${idx}`);
      if (targetAcc) {
        targetAcc.open = true;
        targetAcc.classList.add('om-revealed');
        targetAcc.classList.remove('om-reveal-pending');
      }
      if (chMobDetails && chMobDetails.contains(link)) {
        chMobDetails.open = false;
      }
    });

    // Only update rail active state when the user explicitly toggles a chapter summary
    let pendingUserToggleIdx = -1;
    partsHost.querySelectorAll('.bd-chapter-acc').forEach((acc) => {
      const idx = Number(acc.getAttribute('data-chapter-idx'));
      const summary = acc.querySelector('.bd-chapter-summary');
      if (summary) {
        summary.addEventListener('click', () => { pendingUserToggleIdx = idx; });
      }
      acc.addEventListener('toggle', () => {
        if (pendingUserToggleIdx !== idx) return;
        pendingUserToggleIdx = -1;
        if (acc.open) setActiveChapter(idx);
      });
    });

    if (typeof window.__bookChapterIo === 'object' && window.__bookChapterIo) {
      try { window.__bookChapterIo.disconnect(); } catch (e) { /* ignore */ }
    }
    if (typeof IntersectionObserver === 'function') {
      const secs = partsHost.querySelectorAll('.book-part-section');
      let userScrolled = window.scrollY >= 40;
      const onScroll = () => {
        if (window.scrollY >= 40) userScrolled = true;
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      const chIo = new IntersectionObserver((entries) => {
        if (!userScrolled && window.scrollY < 40) return;
        entries.forEach((entry) => {
          if (!entry.isIntersecting || entry.target.hidden) return;
          const mIdx = /^part-(\d+)$/.exec(entry.target.id || '');
          if (mIdx) setActiveChapter(Number(mIdx[1]));
        });
      }, { rootMargin: '-18% 0px -68% 0px' });
      secs.forEach((sec) => chIo.observe(sec));
      window.__bookChapterIo = chIo;
    }
  }

  // Wire Expand All / Collapse All
  const expandAllBtn = partsHost.querySelector('#bdExpandAllBtn');
  const collapseAllBtn = partsHost.querySelector('#bdCollapseAllBtn');
  if (expandAllBtn) {
    expandAllBtn.addEventListener('click', () => {
      partsHost.querySelectorAll('.bd-chapter-acc').forEach((acc) => {
        if (!acc.hidden) acc.open = true;
      });
    });
  }
  if (collapseAllBtn) {
    collapseAllBtn.addEventListener('click', () => {
      partsHost.querySelectorAll('.bd-chapter-acc').forEach((acc) => {
        acc.open = false;
      });
    });
  }

  // Wire combined search + status filtering (auto-expands matching chapters)
  const filterInput = partsHost.querySelector('#bookUnitFilter');
  const filterCount = partsHost.querySelector('#bookUnitFilterCount');
  const filterEmpty = partsHost.querySelector('#bookFilterEmpty');
  const statusBtns = Array.from(partsHost.querySelectorAll('[data-bfilter]'));
  let activeStatus = 'all';

  const applyBookFilters = () => {
    const q = (filterInput ? filterInput.value : '').trim().toLowerCase();
    const isFiltering = Boolean(q) || activeStatus !== 'all';
    let matchedTotal = 0;
    let visibleChapters = 0;

    partsHost.querySelectorAll('.book-part-section').forEach((sec) => {
      const chTitle = (sec.querySelector('.bd-ch-title')?.textContent || '').toLowerCase();
      const chMatchesQuery = q && chTitle.includes(q);
      let secMatches = 0;

      sec.querySelectorAll('.unit-row').forEach((row) => {
        const title = row.getAttribute('data-unit-title') || '';
        const stKey = row.getAttribute('data-unit-state') || 'new';
        const matchQ = !q || title.includes(q) || chMatchesQuery;
        const matchSt =
          activeStatus === 'all' ||
          (activeStatus === 'done' && stKey === 'done') ||
          (activeStatus === 'started' && stKey === 'started') ||
          (activeStatus === 'new' && (stKey === 'new' || stKey === 'available' || stKey === 'unstarted'));
        const ok = matchQ && matchSt;
        row.hidden = !ok;
        if (ok) {
          secMatches += 1;
          matchedTotal += 1;
        }
      });

      sec.hidden = isFiltering ? secMatches === 0 : false;
      if (!sec.hidden) {
        visibleChapters += 1;
        if (isFiltering) sec.open = true;
        sec.classList.add('om-revealed');
        sec.classList.remove('om-reveal-pending');
      }
    });

    if (filterCount) {
      filterCount.textContent = isFiltering
        ? `يعرض ${arNum(matchedTotal)} وحدة مطابقة في ${arNum(visibleChapters)} ${visibleChapters === 1 ? 'فصل' : 'فصول'}`
        : `${arNum(ready)} وحدة في ${arNum(book.parts.length)} ${book.parts.length === 1 ? 'فصل' : 'فصول'}${book.parts.length > 4 ? ' · الفصول المفعّلة مفتوحة افتراضياً لتسهيل التصفح' : ''}`;
    }
    if (filterEmpty) filterEmpty.hidden = matchedTotal > 0;
  };

  if (filterInput) filterInput.addEventListener('input', applyBookFilters);
  statusBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeStatus = btn.getAttribute('data-bfilter') || 'all';
      statusBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      applyBookFilters();
    });
  });

  if (window.TURJUMAN_MOTION && typeof window.TURJUMAN_MOTION.revealElements === 'function') {
    window.TURJUMAN_MOTION.revealElements(partsHost.querySelectorAll('.book-part-section'), {
      stagger: 28,
      maxDelay: 180
    });
  }
}

function renderResearchDesk(book, ready, planned) {
  const host = document.getElementById('researchDesk');
  if (!host) return;
  const graph = PF.buildKnowledgeGraph();
  const bookNodeId = 'book:' + book.id;
  const bookNode = graph.books.find((b) => b.nodeId === bookNodeId);
  const unitSet = new Set((bookNode ? bookNode.units : []).map((u) => u.id));
  const m = (window.BOOK_METHODS || {})[book.id] || null;

  const conceptEdges = graph.edges.filter((e) => e.kind === 'concept' && e.from === bookNodeId);
  const concepts = conceptEdges.map((e) => {
    const c = graph.concepts.find((x) => x.nodeId === e.to);
    return c ? { concept: c, reason: e.reason } : null;
  }).filter(Boolean);

  const conceptIds = new Set(concepts.map((x) => x.concept.nodeId));
  const relatedBooks = (window.BOOKS || [])
    .filter((other) => other.id !== book.id)
    .map((other) => {
      const otherEdges = graph.edges.filter((e) => e.kind === 'concept' && e.from === 'book:' + other.id);
      const sharedConcepts = otherEdges.filter((e) => conceptIds.has(e.to)).length;
      const sameDomain = other.domain === book.domain ? 2 : 0;
      return { other, score: sameDomain + sharedConcepts, sameDomain: other.domain === book.domain, sharedConcepts };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const terms = PF.glossary().filter((t) => t.bookId === book.id || unitSet.has(t.unitId));
  const decs = PF.decisions().filter((d) => d.bookId === book.id || unitSet.has(d.unitId));
  const bms = PF.bookmarks().filter((bm) => unitSet.has(bm.unitId));
  const anns = PF.annotations().filter((an) => unitSet.has(an.unitId));
  const revs = PF.studioRevisions().filter((rv) => unitSet.has(rv.unitId));

  const citationText = [
    book.author || 'مرجع جماعي',
    book.year ? `(${book.year}).` : '',
    `«${book.title}»`,
    book.en ? `(${book.en}).` : '',
    'منصة تُرْجُمان — مرصد المعنى.',
    `[معرّف المرجع: ${book.id}]`
  ].filter(Boolean).join(' ');

  host.innerHTML = `
    <div class="rd-head">
      <div>
        <p class="eyebrow">مكتب المصدر والبحث</p>
        <h2>بطاقة الإسناد الببليوغرافي والتقاطع المنهجي</h2>
      </div>
      <div class="rd-head-actions">
        <button type="button" class="btn btn-sm" id="copyCitationBtn">نسخ الإسناد المرجعي</button>
        <a class="btn btn-sm btn-ghost" href="library.html?view=constellation">استكشف في كوكبة المعرفة ←</a>
      </div>
    </div>
    <p class="rd-copy-msg" id="copyCitationMsg" aria-live="polite" hidden></p>

    <div class="rd-meta-grid">
      <div class="rd-meta-cell">
        <span>المؤلف / المرجع</span>
        <strong>${esc(book.author || 'مرجع جماعي / تحريري')}</strong>
      </div>
      <div class="rd-meta-cell">
        <span>سنة النشر</span>
        <strong class="tabular">${book.year ? arNum(book.year) : 'طبعة مرجعية'}</strong>
      </div>
      <div class="rd-meta-cell">
        <span>الحقل المعرفي</span>
        <strong>${esc(book.domain || 'ترجمة')}</strong>
      </div>
      <div class="rd-meta-cell">
        <span>المنهج التربوي</span>
        <strong>${esc((m && m.tag) || 'تطبيق تحليلي')}</strong>
      </div>
      <div class="rd-meta-cell">
        <span>العنوان الأصلي للمرجع</span>
        <strong dir="ltr" class="en-text">${esc(book.en || '—')}</strong>
      </div>
      <div class="rd-meta-cell">
        <span>البنية والوحدات</span>
        <strong class="tabular">${arNum(book.parts.length)} فصل · ${arNum(ready)} وحدة جاهزة${planned ? ` · ${arNum(planned)} قيد الإعداد` : ''}</strong>
      </div>
    </div>

    <div class="rd-columns">
      <article class="rd-panel">
        <h3>المفاهيم المتقاطعة في هذا الكتاب</h3>
        ${concepts.length ? `
          <div class="rd-concept-list">
            ${concepts.map(({ concept, reason }) => `
              <a class="rd-concept-row" href="library.html?view=constellation&concept=${esc(concept.id)}">
                <div>
                  <strong>${esc(concept.title)}</strong>
                  <small>${esc(reason)}</small>
                </div>
                <span class="en-text">${esc(concept.en)}</span>
              </a>`).join('')}
          </div>
        ` : '<p class="rd-empty">لا توجد تقاطعات مفهومية مصنّفة بعد.</p>'}

        ${relatedBooks.length ? `
          <h3 class="rd-subhead">مراجع مكملة في المكتبة</h3>
          <div class="rd-related-grid">
            ${relatedBooks.map(({ other, sameDomain, sharedConcepts }) => `
              <a class="rd-related-card" href="book.html?b=${esc(other.id)}#researchDesk">
                <strong>${esc(other.title)}</strong>
                <small>${esc(other.domain)}${sameDomain ? ' · الحقل نفسه' : ''}${sharedConcepts ? ` · ${arNum(sharedConcepts)} تقاطع مفهومي` : ''}</small>
              </a>`).join('')}
          </div>` : ''}
      </article>

      <article class="rd-panel">
        <div class="rd-panel-head">
          <h3>ملف بحثك الشخصي في هذا المرجع</h3>
          <a href="glossary.html?tab=memory">ذاكرة الترجمة ←</a>
        </div>
        <div class="rd-dossier-stats">
          <div><span>مصطلحات</span><b class="tabular${terms.length ? '' : ' is-unmeasured'}">${terms.length ? arNum(terms.length) : '—'}</b></div>
          <div><span>قرارات بوصلة</span><b class="tabular${decs.length ? '' : ' is-unmeasured'}">${decs.length ? arNum(decs.length) : '—'}</b></div>
          <div><span>حواشٍ وعلامات</span><b class="tabular${(anns.length + bms.length) ? '' : ' is-unmeasured'}">${(anns.length + bms.length) ? arNum(anns.length + bms.length) : '—'}</b></div>
          <div><span>مسودات مراجعة</span><b class="tabular${revs.length ? '' : ' is-unmeasured'}">${revs.length ? arNum(revs.length) : '—'}</b></div>
        </div>
        ${(terms.length || decs.length || anns.length || bms.length) ? `
          <div class="rd-dossier-list">
            ${terms.slice(0, 3).map((t) => `
              <div class="rd-dossier-item">
                <span class="rd-item-kind">مصطلح</span>
                <p><b dir="ltr" class="en-text">${esc(t.en)}</b> ← ${esc(t.ar)}</p>
              </div>`).join('')}
            ${decs.slice(0, 2).map((d) => `
              <div class="rd-dossier-item">
                <span class="rd-item-kind">قرار ترجمي</span>
                <p>${esc(d.chosen)}${d.strategy ? ` <small>· ${esc(d.strategy)}</small>` : ''}</p>
              </div>`).join('')}
            ${anns.slice(0, 2).map((an) => {
              const u = PF.unitById(an.unitId);
              return `
                <a class="rd-dossier-item rd-dossier-link" href="unit.html?u=${esc(an.unitId)}">
                  <span class="rd-item-kind">${esc(an.tag || 'حاشية')} · ${esc(u ? u.title : an.sectionTitle)}</span>
                  <p>${esc(an.note || an.quote)}</p>
                </a>`;
            }).join('')}
            ${bms.slice(0, 2).map((bm) => {
              const u = PF.unitById(bm.unitId);
              return `
                <a class="rd-dossier-item rd-dossier-link" href="unit.html?u=${esc(bm.unitId)}">
                  <span class="rd-item-kind">علامة قراءة</span>
                  <p>${esc(bm.sectionTitle)}${u ? ` · ${esc(u.title)}` : ''}</p>
                </a>`;
            }).join('')}
          </div>
        ` : '<p class="rd-empty">كل مصطلح تقرّره، أو حاشية تدوّنها، أو علامة قراءة تحفظها داخل وحدات هذا الكتاب ستتجمّع هنا تلقائياً في ملف بحثك.</p>'}
      </article>
    </div>`;

  const copyBtn = host.querySelector('#copyCitationBtn');
  const copyMsg = host.querySelector('#copyCitationMsg');
  if (copyBtn && copyMsg) {
    copyBtn.addEventListener('click', () => {
      const done = (ok) => {
        copyMsg.hidden = false;
        copyMsg.textContent = ok
          ? `تم نسخ الإسناد المرجعي: ${citationText}`
          : `انسخ الإسناد يدوياً: ${citationText}`;
        copyBtn.textContent = ok ? 'تم النسخ ✓' : 'أُظهر الإسناد أدناه';
        setTimeout(() => {
          copyBtn.textContent = 'نسخ الإسناد المرجعي';
        }, 2400);
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(citationText).then(() => done(true)).catch(() => done(false));
      } else {
        try {
          const ta = document.createElement('textarea');
          ta.value = citationText;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand && document.execCommand('copy');
          ta.remove();
          done(!!ok);
        } catch (e) {
          done(false);
        }
      }
    });
  }
}

if (!book) {
  document.getElementById('bookHero').innerHTML =
    '<h1>الكتاب غير موجود</h1><p class="lede">ارجع إلى المكتبة واختر مرجعاً.</p>';
} else {
  const readyCount = book.parts.reduce((n, p) => n + p.units.filter((u) => typeof u === 'object').length, 0);
  const plannedCount = book.parts.reduce((n, p) => n + p.units.filter((u) => typeof u === 'string').length, 0);

  const paintBook = () => {
    renderBookMain(book);
    renderResearchDesk(book, readyCount, plannedCount);
  };
  paintBook();

  const footText = readyCount === 0
    ? (plannedCount > 0
      ? `هذا المرجع قيد الإعداد حالياً (${arNum(plannedCount)} وحدة مخططة).`
      : 'هذا الكتاب في قائمة العمل: تُستخرج فصوله ثم تُكتب وحداته.')
    : 'ابدأ بالوحدة الأولى ثم تابع بالترتيب؛ كل وحدة تفترض ما قبلها.';
  document.getElementById('bookFoot').innerHTML = `<p>${footText}</p>`;

  window.addEventListener('turjuman:prefs', paintBook);
}
