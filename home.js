const { arNum, esc } = PF;

const AR = (n) => arNum(n);
const books = window.BOOKS || [];

function unitCount(book) {
  return book.parts.reduce((n, p) => n + p.units.filter((u) => typeof u === 'object').length, 0);
}

function plannedCount(book) {
  return book.parts.reduce((n, p) => n + p.units.filter((u) => typeof u === 'string').length, 0);
}

const totalUnits = books.reduce((n, b) => n + unitCount(b), 0);

document.getElementById('statLine').textContent =
  `${AR(books.length)} كتاباً · ${AR(totalUnits)} وحدة تفاعلية · ${AR(PF.stats().completed)} وحدة أنهيتها حتى الآن`;

const domains = ['الكل', ...Array.from(new Set(books.map((b) => b.domain).filter(Boolean)))];
let activeDomain = 'الكل';
let query = '';

const chips = document.getElementById('domainChips');
chips.innerHTML = domains.map((d, i) =>
  `<button class="chip${i === 0 ? ' is-on' : ''}" type="button" data-d="${esc(d)}">${esc(d)}</button>`
).join('');

function paint() {
  const q = query.trim();
  const list = books.filter((b) => {
    const okDomain = activeDomain === 'الكل' || b.domain === activeDomain;
    const hay = [b.title, b.en, b.author, b.domain, b.blurb].join(' ').toLowerCase();
    return okDomain && (!q || hay.includes(q.toLowerCase()));
  });

  document.getElementById('bookGrid').innerHTML = list.map((b) => {
    const n = unitCount(b);
    const planned = plannedCount(b);
    const s = PF.bookStats(b.id);
    const state = n > 0 ? `${AR(n)} وحدة${planned ? ` · ${AR(planned)} في الطريق` : ''}` : 'في قائمة العمل';
    return `
      <a class="book-card ${n ? '' : 'is-idle'}" href="book.html?b=${b.id}">
        <span class="book-domain">${esc(b.domain || 'عام')}</span>
        <span class="book-title">${esc(b.title)}</span>
        <span class="book-en" dir="ltr">${esc(b.en || '')}</span>
        ${(window.BOOK_METHODS || {})[b.id] && window.BOOK_METHODS[b.id].tag ? `<span class="book-method">منهج: ${esc(window.BOOK_METHODS[b.id].tag)}</span>` : ''}
        <span class="book-meta">${esc(b.author || 'مؤلف غير محدد')}${b.year ? ' · ' + esc(b.year) : ''}</span>
        <span class="book-count ${n ? '' : 'is-idle'}">${state}</span>
        ${n ? `<span class="book-progress">
          <span class="bar bar-sm"><span style="width:${s.pct}%"></span></span>
          <small>${AR(s.done)}/${AR(s.total)} أنهيتها</small>
        </span>` : ''}
      </a>`;
  }).join('');

  document.getElementById('noBooks').hidden = list.length > 0;
}

chips.addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  activeDomain = btn.dataset.d;
  chips.querySelectorAll('.chip').forEach((c) => c.classList.toggle('is-on', c === btn));
  paint();
});

document.getElementById('libSearch').addEventListener('input', (e) => {
  query = e.target.value;
  paint();
});

paint();
