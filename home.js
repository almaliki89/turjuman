const { arNum, esc } = PF;

const AR = (n) => arNum(n);
const books = window.BOOKS || [];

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

/* رسوم هندسية أصلية لأغلفة الكتب حسب الحقل المعرفي */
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

function bookTone(domain) {
  return DOMAIN_TONES[domain] || 'tone-ink';
}

function unitCount(book) {
  return book.parts.reduce((n, p) => n + p.units.filter((u) => typeof u === 'object').length, 0);
}

function plannedCount(book) {
  return book.parts.reduce((n, p) => n + p.units.filter((u) => typeof u === 'string').length, 0);
}

const totalUnits = books.reduce((n, b) => n + unitCount(b), 0);
const stats = PF.stats();

document.getElementById('statLine').textContent =
  `${AR(books.length)} مرجعاً · ${AR(totalUnits)} وحدة تفاعلية · ${AR(stats.completed)} وحدة أنهيتها حتى الآن`;

/* شريط الكتب المفتوحة مؤخراً */
const opened = PF.openedBooks(4);
const recentWrap = document.getElementById('recentOpenedWrap');
if (opened.length) {
  recentWrap.hidden = false;
  document.getElementById('recentOpenedStrip').innerHTML = opened.map(({ b, s }) => `
    <a class="recent-opened-item ${bookTone(b.domain)}" href="book.html?b=${esc(b.id)}">
      <span class="recent-opened-code" aria-hidden="true">${esc(b.id.slice(0, 4))}</span>
      <div class="recent-opened-meta">
        <strong>${esc(b.title)}</strong>
        <small>${AR(s.done)}/${AR(s.total)} وحدة · ${esc(b.domain)}</small>
      </div>
    </a>`).join('');
}

const domains = ['الكل', ...Array.from(new Set(books.map((b) => b.domain).filter(Boolean)))];
const urlParams = new URLSearchParams(location.search);
const urlView = urlParams.get('view');
const urlConcept = urlParams.get('concept');
let activeDomain = 'الكل';
let activeStatus = 'all';
let viewMode = (urlView === 'constellation' || urlView === 'catalogue' || urlView === 'editorial')
  ? urlView
  : PF.libraryView();
if (urlView) PF.setLibraryView(viewMode);
let query = '';
let selectedGraphNode = urlConcept ? ('concept:' + urlConcept) : 'concept:c-literal-comm';

const chips = document.getElementById('domainChips');
chips.innerHTML = domains.map((d, i) =>
  `<button class="chip${i === 0 ? ' is-on' : ''}" type="button" data-d="${esc(d)}">${esc(d)}</button>`
).join('');

const viewTabs = document.getElementById('viewModeTabs');
viewTabs.querySelectorAll('.status-tab').forEach((t) => {
  t.classList.toggle('is-on', t.dataset.view === viewMode);
});

function matchesStatus(s, ready) {
  if (activeStatus === 'all') return true;
  if (activeStatus === 'done') return ready > 0 && s.done === ready;
  if (activeStatus === 'active') return s.started > 0 && s.done < ready;
  if (activeStatus === 'new') return s.started === 0;
  return true;
}

function shortConstTitle(title, maxLen) {
  const clean = String(title || '').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.55 ? cut.slice(0, lastSpace) : cut).trim() + '…';
}

function renderConstellation(filteredList, restoreFocusTarget) {
  const shell = document.getElementById('constellationShell');
  if (!shell) return;
  if (!filteredList.length) {
    shell.hidden = true;
    shell.innerHTML = '';
    return;
  }

  const graph = PF.buildKnowledgeGraph();
  const visibleBookIds = new Set(filteredList.map((b) => b.id));
  const visibleBooks = graph.books.filter((bn) => visibleBookIds.has(bn.id));
  const conceptEdges = graph.edges.filter((e) => e.kind === 'concept' && visibleBookIds.has(e.from.replace('book:', '')));

  const validSelected =
    (selectedGraphNode.startsWith('concept:') && graph.concepts.some((c) => c.nodeId === selectedGraphNode)) ||
    (selectedGraphNode.startsWith('book:') && visibleBooks.some((b) => b.nodeId === selectedGraphNode));
  if (!validSelected) {
    selectedGraphNode = graph.concepts[0] ? graph.concepts[0].nodeId : (visibleBooks[0] ? visibleBooks[0].nodeId : '');
  }

  const W = 940;
  const H = 680;
  const cx = W / 2;
  const cy = H / 2;
  const conceptRadius = 136;
  const bookRadius = 250;

  const posMap = new Map();
  graph.concepts.forEach((c, idx) => {
    const angle = (-Math.PI / 2) + (idx * 2 * Math.PI / graph.concepts.length);
    posMap.set(c.nodeId, {
      x: +(cx + Math.cos(angle) * conceptRadius).toFixed(1),
      y: +(cy + Math.sin(angle) * conceptRadius).toFixed(1),
      angle
    });
  });

  visibleBooks.forEach((b, idx) => {
    const angle = (-Math.PI / 2) + (idx * 2 * Math.PI / Math.max(1, visibleBooks.length));
    posMap.set(b.nodeId, {
      x: +(cx + Math.cos(angle) * bookRadius).toFixed(1),
      y: +(cy + Math.sin(angle) * bookRadius).toFixed(1),
      angle
    });
  });

  const isConnectedEdge = (edge) => edge.from === selectedGraphNode || edge.to === selectedGraphNode;
  const connectedIds = new Set([selectedGraphNode]);
  conceptEdges.forEach((e) => {
    if (e.from === selectedGraphNode) connectedIds.add(e.to);
    if (e.to === selectedGraphNode) connectedIds.add(e.from);
  });

  const edgeSvg = conceptEdges.map((e) => {
    const p1 = posMap.get(e.from);
    const p2 = posMap.get(e.to);
    if (!p1 || !p2) return '';
    const active = isConnectedEdge(e);
    return `<line class="const-edge ${active ? 'is-active' : ''}" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}"></line>`;
  }).join('');

  const conceptNodesSvg = graph.concepts.map((c, idx) => {
    const p = posMap.get(c.nodeId);
    const isSel = c.nodeId === selectedGraphNode;
    const isLit = connectedIds.has(c.nodeId);
    const count = conceptEdges.filter((e) => e.to === c.nodeId).length;
    const r = isSel ? 23 : 19;
    /* Place concept labels inward away from the outer book ring to prevent collisions at all viewport widths */
    let lx = p.x;
    let ly = p.y + 36;
    if (p.y > cy + 60) {
      ly = p.y - 29;
      if (p.x > cx + 20) lx = p.x - 18;
      else if (p.x < cx - 20) lx = p.x + 18;
    } else if (p.y < cy - 60) {
      ly = p.y + 39;
    } else if (p.x > cx) {
      lx = p.x - 14;
      ly = p.y + 36;
    } else if (p.x < cx) {
      lx = p.x + 14;
      ly = p.y + 36;
    }
    return `
      <g class="const-node const-concept ${isSel ? 'is-selected' : ''} ${isLit ? 'is-lit' : ''}" data-node="${esc(c.nodeId)}" data-group="concept" data-idx="${idx}" tabindex="0" role="button" aria-pressed="${isSel ? 'true' : 'false'}" aria-label="${esc(c.title)} (${AR(count)} مرجع)">
        <circle class="const-focus-ring" cx="${p.x}" cy="${p.y}" r="${r + 5}"></circle>
        <circle class="const-dot" cx="${p.x}" cy="${p.y}" r="${r}"></circle>
        <text class="const-node-count" x="${p.x}" y="${p.y + 4.5}" text-anchor="middle">${AR(count)}</text>
        <text class="const-node-label" x="${lx}" y="${ly}" text-anchor="middle" direction="rtl" unicode-bidi="plaintext">${esc(shortConstTitle(c.title, 18))}</text>
      </g>`;
  }).join('');

  const bookNodesSvg = visibleBooks.map((b, idx) => {
    const p = posMap.get(b.nodeId);
    const isSel = b.nodeId === selectedGraphNode;
    const isLit = connectedIds.has(b.nodeId);
    const hasActivity = b.stats.done > 0 || b.learner.termsCount > 0 || b.learner.decsCount > 0 || b.learner.annCount > 0 || b.learner.bmCount > 0;
    const cos = Math.cos(p.angle);
    const sin = Math.sin(p.angle);
    /* Radial outward anchor with slight pole stagger so adjacent polar books never overlap */
    let lx = p.x;
    let ly = p.y + 4;
    let anchor = 'middle';
    if (cos > 0.22) {
      lx = +(p.x + 17).toFixed(1);
      ly = +(p.y + 4).toFixed(1);
      anchor = 'start';
    } else if (cos < -0.22) {
      lx = +(p.x - 17).toFixed(1);
      ly = +(p.y + 4).toFixed(1);
      anchor = 'end';
    } else if (sin < 0) {
      lx = p.x;
      ly = +(p.y - (idx % 2 === 0 ? 22 : 42)).toFixed(1);
      anchor = 'middle';
    } else {
      lx = p.x;
      ly = +(p.y + (idx % 2 === 0 ? 26 : 46)).toFixed(1);
      anchor = 'middle';
    }
    const shortTitle = shortConstTitle(b.title, 17);
    const r = isSel ? 11 : 8.5;
    return `
      <g class="const-node const-book ${isSel ? 'is-selected' : ''} ${isLit ? 'is-lit' : ''} ${hasActivity ? 'has-activity' : ''}" data-node="${esc(b.nodeId)}" data-group="book" data-idx="${idx}" tabindex="0" role="button" aria-pressed="${isSel ? 'true' : 'false'}" aria-label="${esc(b.title)}">
        <circle class="const-focus-ring" cx="${p.x}" cy="${p.y}" r="${r + 6}"></circle>
        ${hasActivity ? `<circle class="const-halo" cx="${p.x}" cy="${p.y}" r="14"></circle>` : ''}
        <circle class="const-dot" cx="${p.x}" cy="${p.y}" r="${r}"></circle>
        <text class="const-book-label" x="${lx}" y="${ly}" text-anchor="${anchor}" direction="rtl" unicode-bidi="plaintext">${esc(shortTitle)}</text>
      </g>`;
  }).join('');

  let inspectorHtml = '';
  if (selectedGraphNode.startsWith('concept:')) {
    const concept = graph.concepts.find((c) => c.nodeId === selectedGraphNode) || graph.concepts[0];
    const relEdges = conceptEdges.filter((e) => e.to === concept.nodeId);
    const relBooks = relEdges.map((e) => {
      const bNode = visibleBooks.find((b) => b.nodeId === e.from);
      return bNode ? { book: bNode, edge: e } : null;
    }).filter(Boolean);

    const totalTerms = relBooks.reduce((n, x) => n + x.book.learner.termsCount, 0);
    const totalDecs = relBooks.reduce((n, x) => n + x.book.learner.decsCount, 0);
    const totalNotes = relBooks.reduce((n, x) => n + x.book.learner.annCount + x.book.learner.bmCount, 0);

    inspectorHtml = `
      <div class="const-insp-head">
        <span class="const-insp-kicker">عقدة مفهوم منهجي</span>
        <h3>${esc(concept.title)}</h3>
        <span class="en-text">${esc(concept.en)}</span>
      </div>
      <div class="const-insp-stats">
        <span>المراجع المرتبطة: <b class="tabular">${AR(relBooks.length)}</b></span>
        <span>مصطلحاتك فيها: <b class="tabular">${AR(totalTerms)}</b></span>
        <span>قراراتك: <b class="tabular">${AR(totalDecs)}</b></span>
        <span>علامات وحواشٍ: <b class="tabular">${AR(totalNotes)}</b></span>
      </div>
      <div class="const-insp-list">
        ${relBooks.length ? relBooks.map(({ book, edge }) => {
          const sampleUnits = book.units.filter((u) => edge.matchedUnits && edge.matchedUnits.includes(u.id)).slice(0, 3);
          return `
            <article class="const-rel-card">
              <div class="const-rel-top">
                <button type="button" class="const-rel-focus" data-node="${esc(book.nodeId)}">${esc(book.title)}</button>
                <a class="const-rel-link" href="book.html?b=${esc(book.id)}">الكتاب ←</a>
              </div>
              <p class="const-rel-reason">${esc(book.domain)} · ${esc(edge.reason)}</p>
              ${sampleUnits.length ? `
                <div class="const-unit-links">
                  ${sampleUnits.map((u) => `<a href="unit.html?u=${esc(u.id)}">${esc(u.title)}</a>`).join('')}
                </div>` : ''}
            </article>`;
        }).join('') : '<p class="const-empty">لا مراجع مطابقة للتصفية الحالية ضمن هذا المفهوم.</p>'}
      </div>`;
  } else {
    const book = visibleBooks.find((b) => b.nodeId === selectedGraphNode) || visibleBooks[0];
    const relEdges = conceptEdges.filter((e) => e.from === book.nodeId);
    const relConcepts = relEdges.map((e) => {
      const c = graph.concepts.find((x) => x.nodeId === e.to);
      return c ? { concept: c, edge: e } : null;
    }).filter(Boolean);
    const authorLine = [book.author, book.year].filter(Boolean).join(' · ') || 'مرجع جماعي';

    inspectorHtml = `
      <div class="const-insp-head">
        <span class="const-insp-kicker">مرجع دراسي · ${esc(book.domain)}</span>
        <h3>${esc(book.title)}</h3>
        <span class="en-text">${esc(book.en)}</span>
        <p class="const-insp-meta">${esc(authorLine)}${book.methodTag ? ' · منهج: ' + esc(book.methodTag) : ''}</p>
      </div>
      ${book.methodApproach ? `<p class="const-insp-approach">${esc(book.methodApproach)}</p>` : ''}
      <div class="const-insp-stats">
        <span>الإنجاز: <b class="tabular">${AR(book.stats.done)}/${AR(book.stats.total)}</b></span>
        <span>مصطلحات: <b class="tabular">${AR(book.learner.termsCount)}</b></span>
        <span>قرارات: <b class="tabular">${AR(book.learner.decsCount)}</b></span>
        <span>حواشٍ: <b class="tabular">${AR(book.learner.annCount + book.learner.bmCount)}</b></span>
      </div>
      <div class="const-insp-concepts">
        <h4>المفاهيم المتصلة بهذا المرجع</h4>
        <div class="const-concept-links">
          ${relConcepts.map(({ concept, edge }) => `
            <button type="button" class="const-rel-chip" data-node="${esc(concept.nodeId)}">
              <strong>${esc(concept.title)}</strong>
              <small>${esc(edge.reason)}</small>
            </button>`).join('')}
        </div>
      </div>
      ${book.units.length ? `
        <div class="const-insp-concepts">
          <h4>وحدات مختارة من الكتاب</h4>
          <div class="const-unit-links">
            ${book.units.slice(0, 5).map((u) => `<a href="unit.html?u=${esc(u.id)}">${esc(u.title)}</a>`).join('')}
          </div>
        </div>` : ''}
      <div class="const-insp-actions">
        <a class="btn btn-sm" href="book.html?b=${esc(book.id)}#researchDesk">مكتب المصدر والمراجع ←</a>
      </div>`;
  }

  shell.hidden = false;
  shell.innerHTML = `
    <div class="const-concept-bar" role="tablist" aria-label="المفاهيم المحورية في الكوكبة">
      ${graph.concepts.map((c) => `
        <button type="button" role="tab" aria-selected="${c.nodeId === selectedGraphNode ? 'true' : 'false'}" class="chip ${c.nodeId === selectedGraphNode ? 'is-on' : ''}" data-node="${esc(c.nodeId)}" data-bar="1">
          ${esc(c.title)}
        </button>`).join('')}
    </div>
    <div class="const-grid">
      <div class="const-canvas-wrap">
        <p class="const-mobile-hint">اسحب أفقياً لاستكشاف الكوكبة بالحجم الكامل، أو اختر مفهوماً من الشريط أعلاه.</p>
        <div class="const-canvas-scroll" role="region" aria-label="خريطة كوكبة المعرفة">
          <svg class="const-svg" dir="ltr" viewBox="0 0 ${W} ${H}" role="img" aria-label="كوكبة المعرفة التي تربط المفاهيم بالكتب والأنشطة">
            <circle class="const-orbit" cx="${cx}" cy="${cy}" r="${conceptRadius}"></circle>
            <circle class="const-orbit is-outer" cx="${cx}" cy="${cy}" r="${bookRadius}"></circle>
            ${edgeSvg}
            <g class="const-core">
              <circle cx="${cx}" cy="${cy}" r="50"></circle>
              <text x="${cx}" y="${cy - 5}" text-anchor="middle" direction="rtl" class="const-core-ar">تُرْجُمان</text>
              <text x="${cx}" y="${cy + 16}" text-anchor="middle" direction="rtl" class="const-core-sub">من اللفظ إلى المعنى</text>
            </g>
            ${conceptNodesSvg}
            ${bookNodesSvg}
          </svg>
        </div>
        <div class="const-legend">
          <span><i class="leg-concept"></i> مفهوم محوري</span>
          <span><i class="leg-book"></i> مرجع في المكتبة</span>
          <span><i class="leg-active"></i> مرجع فيه إنجاز أو تدوين شخصي</span>
        </div>
      </div>
      <aside class="const-inspector" aria-live="polite">
        ${inspectorHtml}
      </aside>
    </div>`;

  /* Center horizontal scroll container on narrow screens so core and selected concept are immediately visible */
  const scrollWrap = shell.querySelector('.const-canvas-scroll');
  if (scrollWrap && scrollWrap.scrollWidth > scrollWrap.clientWidth) {
    scrollWrap.scrollLeft = Math.round((scrollWrap.scrollWidth - scrollWrap.clientWidth) / 2);
  }

  const orderedConcepts = graph.concepts.map((c) => c.nodeId);
  const orderedBooks = visibleBooks.map((b) => b.nodeId);

  const selectAndFocus = (nid, fromBar) => {
    if (!nid) return;
    selectedGraphNode = nid;
    renderConstellation(filteredList, { nid, fromBar: !!fromBar });
  };

  shell.querySelectorAll('[data-node]').forEach((el) => {
    const isBar = el.getAttribute('data-bar') === '1';
    const isSvgNode = el.tagName.toLowerCase() === 'g';
    el.addEventListener('click', () => {
      selectAndFocus(el.getAttribute('data-node'), isBar);
    });
    el.addEventListener('keydown', (ev) => {
      const nid = el.getAttribute('data-node');
      if (!nid) return;
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        selectAndFocus(nid, isBar);
        return;
      }
      if (!isSvgNode && !isBar) return;
      const list = nid.startsWith('concept:') ? orderedConcepts : orderedBooks;
      const idx = list.indexOf(nid);
      if (idx === -1) return;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
        ev.preventDefault();
        const nextId = list[(idx + 1) % list.length];
        selectAndFocus(nextId, isBar);
      } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        const prevId = list[(idx - 1 + list.length) % list.length];
        selectAndFocus(prevId, isBar);
      } else if (ev.key === 'Home') {
        ev.preventDefault();
        selectAndFocus(list[0], isBar);
      } else if (ev.key === 'End') {
        ev.preventDefault();
        selectAndFocus(list[list.length - 1], isBar);
      }
    });
  });

  if (restoreFocusTarget && restoreFocusTarget.nid) {
    const selector = restoreFocusTarget.fromBar
      ? `.const-concept-bar [data-node="${restoreFocusTarget.nid}"]`
      : `.const-svg [data-node="${restoreFocusTarget.nid}"]`;
    const nextEl = shell.querySelector(selector);
    if (nextEl && typeof nextEl.focus === 'function') nextEl.focus({ preventScroll: true });
  }
}

function paint() {
  document.getElementById('statLine').textContent =
    `${AR(books.length)} مرجعاً · ${AR(totalUnits)} وحدة تفاعلية · ${AR(PF.stats().completed)} وحدة أنهيتها حتى الآن`;

  const q = query.trim().toLowerCase();
  const list = books.filter((b) => {
    const okDomain = activeDomain === 'الكل' || b.domain === activeDomain;
    const ready = unitCount(b);
    const s = PF.bookStats(b.id);
    const okStatus = matchesStatus(s, ready);
    const hay = [b.title, b.en, b.author, b.domain, b.blurb].join(' ').toLowerCase();
    return okDomain && okStatus && (!q || hay.includes(q));
  });

  document.getElementById('libCountNote').textContent =
    `يعرض ${AR(list.length)} من أصل ${AR(books.length)} مرجعاً`;

  const host = document.getElementById('bookGrid');
  const shell = document.getElementById('constellationShell');

  if (viewMode === 'constellation') {
    host.hidden = true;
    host.innerHTML = '';
    renderConstellation(list);
  } else if (viewMode === 'catalogue') {
    if (shell) { shell.hidden = true; shell.innerHTML = ''; }
    host.hidden = false;
    host.className = 'book-catalogue';
    host.innerHTML = list.map((b) => {
      const n = unitCount(b);
      const s = PF.bookStats(b.id);
      const m = (window.BOOK_METHODS || {})[b.id];
      const tone = bookTone(b.domain);
      const authorLine = [b.author, b.year].filter(Boolean).join(' · ') || 'مرجع جماعي';
      return `
        <a class="cat-row ${tone} ${n ? '' : 'is-idle'}" href="book.html?b=${esc(b.id)}">
          <span class="cat-code">${esc(b.id)}</span>
          <div class="cat-title">
            <strong>${esc(b.title)}</strong>
            <span dir="ltr">${esc(b.en || '')}</span>
          </div>
          <span class="cat-domain">${esc(b.domain || 'عام')}${m && m.tag ? ' · ' + esc(m.tag) : ''}</span>
          <span class="cat-author">${esc(authorLine)}</span>
          <div class="cat-prog">
            <span>${n ? `${AR(s.done)}/${AR(s.total)} وحدة` : 'قيد الإعداد'}</span>
            ${n ? `<div class="bar bar-sm"><span style="width:${s.pct}%"></span></div>` : ''}
          </div>
        </a>`;
    }).join('');
  } else {
    if (shell) { shell.hidden = true; shell.innerHTML = ''; }
    host.hidden = false;
    host.className = 'book-grid';
    host.innerHTML = list.map((b) => {
      const n = unitCount(b);
      const planned = plannedCount(b);
      const s = PF.bookStats(b.id);
      const m = (window.BOOK_METHODS || {})[b.id];
      const tone = bookTone(b.domain);
      const isComplete = n > 0 && s.done === n;
      const metaParts = [];
      if (b.author) metaParts.push(b.author);
      if (b.year) metaParts.push(b.year);
      const authorLine = metaParts.length ? metaParts.join(' · ') : 'مرجع جماعي / غير منسوب لمؤلف مفرد';

      const stateText = n > 0
        ? `${AR(n)} وحدة تفاعلية${planned ? ` · ${AR(planned)} قيد الإعداد` : ''}`
        : 'في قائمة الإعداد';

      const folioNo = String(books.indexOf(b) + 1).padStart(2, '0');
      return `
        <a class="book-card ${n ? '' : 'is-idle'}" href="book.html?b=${esc(b.id)}">
          <div class="book-cover ${tone}" aria-hidden="true">
            <span class="book-cover-motif">${coverMotif(b.domain)}</span>
            <div class="book-cover-top">
              <span class="book-cover-code">${esc(b.id)}</span>
              <span class="book-cover-folio">#${folioNo}</span>
            </div>
            <div>
              <div class="book-cover-title">${esc(b.title)}</div>
              <div class="book-cover-rule"></div>
              <div class="book-cover-en">${esc(b.en || '')}</div>
            </div>
          </div>
          <div class="book-body">
            <div class="book-kicker">
              <span>${esc(b.domain || 'عام')}</span>
              ${m && m.tag ? `<span class="book-kicker-sep" aria-hidden="true">·</span><span class="book-kicker-method">منهج: ${esc(m.tag)}</span>` : ''}
            </div>
            <span class="book-title">${esc(b.title)}</span>
            <span class="book-en" dir="ltr">${esc(b.en || '')}</span>
            <span class="book-meta">${esc(authorLine)}</span>
            <div class="book-foot-row">
              <div class="book-progress-meta">
                <span>${stateText}</span>
                ${n ? `<strong class="${isComplete ? 'book-status-done' : ''}">${isComplete ? 'مكتمل ✓' : `${AR(s.done)}/${AR(s.total)}`}</strong>` : ''}
              </div>
              ${n ? `<div class="bar bar-sm"><span style="width:${s.pct}%"></span></div>` : ''}
            </div>
          </div>
        </a>`;
    }).join('');
  }

  document.getElementById('noBooks').hidden = list.length > 0;
  if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals();
}

chips.addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  activeDomain = btn.dataset.d;
  chips.querySelectorAll('.chip').forEach((c) => c.classList.toggle('is-on', c === btn));
  paint();
});

document.getElementById('statusTabs').addEventListener('click', (e) => {
  const btn = e.target.closest('.status-tab');
  if (!btn) return;
  activeStatus = btn.dataset.status;
  document.querySelectorAll('#statusTabs .status-tab').forEach((t) => t.classList.toggle('is-on', t === btn));
  paint();
});

viewTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('.status-tab');
  if (!btn) return;
  viewMode = btn.dataset.view;
  PF.setLibraryView(viewMode);
  viewTabs.querySelectorAll('.status-tab').forEach((t) => t.classList.toggle('is-on', t === btn));
  paint();
});

document.getElementById('libSearch').addEventListener('input', (e) => {
  query = e.target.value;
  paint();
});

window.addEventListener('turjuman:prefs', paint);

paint();
