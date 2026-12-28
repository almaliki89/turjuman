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

function renderMethod(book) {
  const m = (window.BOOK_METHODS || {})[book.id];
  if (!m) return '';
  return `<section class="method-panel">
    <p class="method-eyebrow">منهج الكتاب${m.tag ? ' · ' + esc(m.tag) : ''}</p>
    <p class="method-approach">${esc(m.approach)}</p>
    <ol class="method-list">${m.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
    ${m.focus ? `<p class="method-focus">${esc(m.focus)}</p>` : ''}
  </section>`;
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
  const nextU = flat.find((u) => !done[u.id]);
  const tone = DOMAIN_TONES[book.domain] || 'tone-ink';

  document.title = `تُرْجُمان — ${book.title}`;
  const crumbSub = document.getElementById('crumbSub');
  if (crumbSub) crumbSub.textContent = book.title;

  const metaItems = [];
  if (book.author) metaItems.push(book.author + (book.year ? ' · ' + arNum(book.year) : ''));
  else if (book.year) metaItems.push(arNum(book.year));
  metaItems.push(`${arNum(ready)} وحدة تفاعلية جاهزة`);
  if (planned) metaItems.push(`${arNum(planned)} قيد الإعداد`);

  const folioIdx = (window.BOOKS || []).findIndex((b) => b.id === book.id);
  const folioLabel = folioIdx > -1 ? `المرجع ${arNum(folioIdx + 1)} من ${arNum((window.BOOKS || []).length)}` : '';

  const methodMeta = (window.BOOK_METHODS || {})[book.id];
  const pctText = st.pct > 0 ? `${arNum(st.pct)}٪` : '—';
  const progressSummary = st.done > 0
    ? `<strong>${arNum(st.done)}/${arNum(st.total)}</strong> وحدة أنهيتها${st.pct ? ' · ' + arNum(st.pct) + '٪' : ''}`
    : `لم تُنهِ وحدة بعد · من أصل <strong>${arNum(st.total)}</strong> وحدة`;

  document.getElementById('bookHero').innerHTML = `
    <div class="book-hero-grid">
      <div class="book-cover book-cover-lg ${tone}" aria-hidden="true">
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
      <div>
        <p class="eyebrow">${esc(book.domain)}${folioLabel ? ' · ' + folioLabel : ''}</p>
        <h1>${esc(book.title)}</h1>
        <p class="book-en-hero" dir="ltr">${esc(book.en || '')}</p>
        <p class="lede">${esc(book.blurb)}</p>
        <ul class="meta">${metaItems.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
        <div class="book-folio-strip" aria-label="ملخص المرجع">
          <div class="book-folio-cell"><span>الفصول</span><b class="tabular">${arNum(book.parts.length)}</b></div>
          <div class="book-folio-cell"><span>الوحدات الجاهزة</span><b class="tabular">${arNum(ready)}</b></div>
          <div class="book-folio-cell"><span>نسبة الإنجاز</span><b class="tabular${st.pct > 0 ? '' : ' is-unmeasured'}">${pctText}</b></div>
          <div class="book-folio-cell"><span>المنهج</span><b>${esc((methodMeta && methodMeta.tag) || 'تطبيق تحليلي')}</b></div>
        </div>
        ${ready ? `<div class="book-progress-hero">
          <div class="book-progress-top">
            <p>${progressSummary}</p>
            ${nextU ? `<a class="btn btn-sm" href="unit.html?u=${esc(nextU.id)}">${st.done ? 'تابع' : 'ابدأ'}: ${esc(nextU.title)} ←</a>` : '<span class="done-note">أنهيت وحدات هذا الكتاب كلها ✓</span>'}
          </div>
          <div class="bar"><span style="width:${st.pct}%"></span></div>
        </div>` : ''}
      </div>
    </div>
    ${renderMethod(book)}`;

  const chapterItemsHtml = book.parts.map((part, pi) => {
    const chUnits = part.units.filter((u) => typeof u === 'object');
    const chDone = chUnits.filter((u) => done[u.id]).length;
    const chClass = chUnits.length && chDone === chUnits.length
      ? ' is-done'
      : chDone > 0
        ? ' has-progress'
        : '';
    const progBadge = chDone > 0
      ? `<em class="chapter-prog tabular">${chDone === chUnits.length ? '✓' : `${arNum(chDone)}/${arNum(chUnits.length)}`}</em>`
      : '';
    return `<a class="chapter-link${pi === 0 ? ' is-active' : ''}${chClass}" href="#part-${pi}" data-chapter-idx="${pi}"${pi === 0 ? ' aria-current="location"' : ''}><b>${arNum(String(pi + 1).padStart(2, '0'))}</b><span>${esc(part.title)}</span>${progBadge}</a>`;
  }).join('');

  const hasRail = book.parts.length > 1;
  const chapterRail = hasRail
    ? `<aside class="book-rail" aria-label="فهرس فصول المرجع">
        <div class="book-rail-head">
          <strong>فصول الكتاب</strong>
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

  const doneCount = flat.filter((u) => PF.unitState(u.id).key === 'done').length;
  const startedCount = flat.filter((u) => PF.unitState(u.id).key === 'started').length;
  const statusLegend = `<div class="book-status-legend" aria-label="دليل حالات الوحدات">
    <span class="book-legend-item"><i class="book-legend-dot is-ready" aria-hidden="true"></i>جاهزة (${arNum(ready)})</span>
    <span class="book-legend-item"><i class="book-legend-dot is-started" aria-hidden="true"></i>قيد الدراسة (${arNum(startedCount)})</span>
    <span class="book-legend-item"><i class="book-legend-dot is-done" aria-hidden="true"></i>مكتملة (${arNum(doneCount)})</span>
    ${planned ? `<span class="book-legend-item"><i class="book-legend-dot is-planned" aria-hidden="true"></i>قيد الإعداد (${arNum(planned)})</span>` : ''}
  </div>`;

  const tocFilterBar = ready >= 6
    ? `<div class="book-toc-filter">
        <label class="search book-toc-search">
          <span>ابحث داخل فهرس الوحدات</span>
          <input id="bookUnitFilter" type="search" placeholder="مثال: استراتيجية، نصوص، مراجعة، مصطلح…">
        </label>
        <span class="book-toc-count tabular" id="bookUnitFilterCount">${arNum(ready)} وحدة في ${arNum(book.parts.length)} فصل</span>
      </div>`
    : '';

  const partsMarkup = book.parts.map((part, pi) => {
    const start = book.parts.slice(0, pi).reduce((n, p) => n + p.units.length, 0);
    const list = part.units.length
      ? part.units.map((u, i) => {
          if (typeof u === 'string') {
            return `<div class="unit-row is-planned" data-unit-title="${esc(u.toLowerCase())}">
              <span class="unit-no">${arNum(start + i + 1)}</span>
              <span class="unit-title">${esc(u)}</span>
              <span class="unit-go">قريباً</span>
            </div>`;
          }
          const state = PF.unitState(u.id);
          return `<a class="unit-row ${state.key === 'done' ? 'is-done' : state.key === 'started' ? 'is-started' : ''}" data-unit-title="${esc((u.title || '').toLowerCase())}" href="unit.html?u=${esc(u.id)}">
              <span class="unit-no">${arNum(start + i + 1)}</span>
              <span class="unit-title">${esc(u.title)}</span>
              ${state.label ? `<span class="unit-state">${esc(state.label)}</span>` : ''}
              <span class="unit-go">${state.key === 'done' ? 'راجع' : 'افتح'} ←</span>
            </a>`;
        }).join('')
      : '<p class="unit-empty">لم تُخطَّط وحدات هذا الفصل بعد.</p>';

    return `
      <section class="block book-part-section" id="part-${pi}">
        <h2><span class="num">${arNum(pi + 1)}</span>${esc(part.title)}</h2>
        <div class="unit-list">${list}</div>
      </section>`;
  }).join('');

  const partsHost = document.getElementById('bookParts');
  partsHost.innerHTML = `<div class="book-workspace${hasRail ? ' has-rail' : ''}">
    ${chapterRail}
    <div class="book-main-col">
      ${statusLegend}
      ${tocFilterBar}
      ${partsMarkup}
      <p class="empty" id="bookFilterEmpty" hidden>لا وحدة تطابق عبارة البحث داخل هذا الكتاب.</p>
    </div>
  </div>`;

  const chNavEl = partsHost.querySelector('#chapterNav');
  const chMobDetails = partsHost.querySelector('#bookChaptersMobile');
  if (chNavEl || chMobDetails) {
    const setActiveChapter = (idx) => {
      partsHost.querySelectorAll('.chapter-link').forEach((a) => {
        const isOn = Number(a.getAttribute('data-chapter-idx')) === idx;
        a.classList.toggle('is-active', isOn);
        if (isOn) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    };
    partsHost.addEventListener('click', (ev) => {
      const link = ev.target.closest('.chapter-link');
      if (!link) return;
      setActiveChapter(Number(link.getAttribute('data-chapter-idx')));
      if (chMobDetails && chMobDetails.contains(link)) {
        chMobDetails.open = false;
      }
    });

    if (typeof window.__bookChapterIo === 'object' && window.__bookChapterIo) {
      try { window.__bookChapterIo.disconnect(); } catch (e) { /* ignore */ }
    }
    if (typeof IntersectionObserver === 'function') {
      const secs = partsHost.querySelectorAll('.book-part-section');
      const chIo = new IntersectionObserver((entries) => {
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

  const filterInput = partsHost.querySelector('#bookUnitFilter');
  const filterCount = partsHost.querySelector('#bookUnitFilterCount');
  const filterEmpty = partsHost.querySelector('#bookFilterEmpty');
  if (filterInput) {
    filterInput.addEventListener('input', () => {
      const q = filterInput.value.trim().toLowerCase();
      let matchedTotal = 0;
      let visibleChapters = 0;
      partsHost.querySelectorAll('.book-part-section').forEach((sec) => {
        let secMatches = 0;
        sec.querySelectorAll('.unit-row').forEach((row) => {
          const title = row.getAttribute('data-unit-title') || '';
          const ok = !q || title.includes(q);
          row.hidden = !ok;
          if (ok) {
            secMatches += 1;
            matchedTotal += 1;
          }
        });
        sec.hidden = q ? secMatches === 0 : false;
        if (!sec.hidden) {
          visibleChapters += 1;
          sec.classList.add('om-revealed');
          sec.classList.remove('om-reveal-pending');
        }
      });
      if (filterCount) {
        filterCount.textContent = q
          ? `يعرض ${arNum(matchedTotal)} وحدة مطابقة في ${arNum(visibleChapters)} فصل`
          : `${arNum(ready)} وحدة في ${arNum(book.parts.length)} فصل`;
      }
      if (filterEmpty) filterEmpty.hidden = matchedTotal > 0;
    });
  }

  if (window.TURJUMAN_MOTION && typeof window.TURJUMAN_MOTION.revealElements === 'function') {
    window.TURJUMAN_MOTION.revealElements(partsHost.querySelectorAll('.book-part-section'), {
      stagger: 36,
      maxDelay: 220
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

  document.getElementById('bookFoot').innerHTML =
    `<p>${readyCount ? 'ابدأ بالوحدة الأولى ثم تابع بالترتيب؛ كل وحدة تفترض ما قبلها.' : 'هذا الكتاب في قائمة العمل: تُستخرج فصوله ثم تُكتب وحداته.'}</p>`;

  window.addEventListener('turjuman:prefs', paintBook);
}
