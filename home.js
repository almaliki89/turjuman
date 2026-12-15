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
let activeDomain = 'الكل';
let activeStatus = 'all';
let viewMode = PF.libraryView();
let query = '';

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

function paint() {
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
  if (viewMode === 'catalogue') {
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

      return `
        <a class="book-card ${n ? '' : 'is-idle'}" href="book.html?b=${esc(b.id)}">
          <div class="book-cover ${tone}" aria-hidden="true">
            <span class="book-cover-motif">${coverMotif(b.domain)}</span>
            <span class="book-cover-code">${esc(b.id)}</span>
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

paint();
