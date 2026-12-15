const { arNum, esc } = PF;

const list = document.getElementById('termList');
const empty = document.getElementById('termEmpty');
const msg = document.getElementById('formMsg');
const search = document.getElementById('termSearch');
const bookFilter = document.getElementById('termBookFilter');
const catFilter = document.getElementById('termCatFilter');
const statusTabs = document.getElementById('termStatusTabs');
const recallBox = document.getElementById('recallBox');
const recallHost = document.getElementById('recallCardHost');
const recallMeta = document.getElementById('recallMeta');

let activeStatus = 'all';
let recallQueue = [];
let recallPos = 0;
let recallFlipped = false;

function termDomain(t) {
  if (t.category) return t.category;
  const u = t.unitId ? PF.unitById(t.unitId) : null;
  if (u && u.domain) return u.domain;
  if (t.bookId) {
    const b = (window.BOOKS || []).find((x) => x.id === t.bookId);
    if (b && b.domain) return b.domain;
  }
  return 'إضافة شخصية';
}

function sourceLabel(t) {
  const u = t.unitId ? PF.unitById(t.unitId) : null;
  if (u) {
    return `<a href="unit.html?u=${esc(u.id)}">${esc(u.bookTitle)} · ${esc(u.title)}</a>`;
  }
  if (t.bookId) {
    const b = (window.BOOKS || []).find((x) => x.id === t.bookId);
    if (b) return `<a href="book.html?b=${esc(b.id)}">${esc(b.title)}</a>`;
  }
  return esc(termDomain(t));
}

function fillFilters() {
  const all = PF.glossary();
  const bookIds = Array.from(new Set(all.map((t) => {
    if (t.bookId) return t.bookId;
    const u = t.unitId ? PF.unitById(t.unitId) : null;
    return u ? u.bookId : '';
  }).filter(Boolean)));

  const prevBook = bookFilter.value || 'all';
  bookFilter.innerHTML = `<option value="all">كل المصادر</option>` + bookIds.map((bid) => {
    const b = (window.BOOKS || []).find((x) => x.id === bid);
    return `<option value="${esc(bid)}">${esc(b ? b.title : bid)}</option>`;
  }).join('') + `<option value="personal">إضافات شخصية</option>`;
  bookFilter.value = (prevBook === 'personal' || bookIds.includes(prevBook)) ? prevBook : 'all';

  const cats = Array.from(new Set(all.map((t) => termDomain(t)).filter(Boolean)));
  const prevCat = catFilter.value || 'all';
  catFilter.innerHTML = `<option value="all">كل المجالات</option>` + cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  catFilter.value = cats.includes(prevCat) ? prevCat : 'all';
}

function filteredTerms() {
  const all = PF.glossary();
  const q = search.value.trim().toLowerCase();
  const bf = bookFilter.value;
  const cf = catFilter.value;

  return all.filter((t) => {
    const u = t.unitId ? PF.unitById(t.unitId) : null;
    const bid = t.bookId || (u ? u.bookId : '');
    const okBook = bf === 'all' || (bf === 'personal' ? !bid : bid === bf);
    const okCat = cf === 'all' || termDomain(t) === cf;
    const st = PF.getTermStatus(t);
    const okStatus = activeStatus === 'all' || st === activeStatus;
    const okQuery = !q ||
      t.en.toLowerCase().includes(q) ||
      t.ar.toLowerCase().includes(q) ||
      (t.note || '').toLowerCase().includes(q);
    return okBook && okCat && okStatus && okQuery;
  });
}

function paint() {
  const all = PF.glossary();
  const mastered = all.filter((t) => PF.getTermStatus(t) === 'mastered').length;
  document.getElementById('termIntro').textContent =
    `${arNum(all.length)} مصطلحاً محفوظاً · ${arNum(mastered)} متقَن — كل مصطلح تقرّره في درس يُحفظ هنا مع مصدره وحالة مراجعته.`;

  const shown = filteredTerms();
  list.innerHTML = shown.map((t, idx) => {
    const st = PF.getTermStatus(t);
    const dom = termDomain(t);
    return `
      <article class="term" data-term-at="${esc(t.at)}">
        <div class="term-head-row">
          <div class="term-pair">
            <b dir="ltr">${esc(t.en)}</b>
            <span aria-hidden="true">←</span>
            <b>${esc(t.ar)}</b>
          </div>
          <div class="term-status-btns" role="group" aria-label="حالة حفظ المصطلح">
            <button class="term-st-btn${st === 'new' ? ' is-on' : ''}" type="button" data-st="new" data-idx="${idx}">جديد</button>
            <button class="term-st-btn${st === 'learning' ? ' is-on' : ''}" type="button" data-st="learning" data-idx="${idx}">قيد التثبيت</button>
            <button class="term-st-btn${st === 'mastered' ? ' is-on' : ''}" type="button" data-st="mastered" data-idx="${idx}">متقَن</button>
          </div>
        </div>
        ${t.note ? `<p class="term-why">${esc(t.note)}</p>` : ''}
        <div class="term-foot">
          <small>${sourceLabel(t)} · ${esc(dom)}</small>
          <button class="link-btn" type="button" data-at="${esc(t.at)}">حذف</button>
        </div>
      </article>`;
  }).join('');

  empty.hidden = shown.length > 0;
}

function renderRecall() {
  if (!recallQueue.length) {
    recallHost.innerHTML = `<p style="margin:0;">لا توجد مصطلحات متاحة للتمرين وفق التصفية الحالية.</p>`;
    recallMeta.textContent = '';
    return;
  }
  if (recallPos >= recallQueue.length) {
    recallHost.innerHTML = `
      <strong style="color:var(--good);font-size:17px;">أتممت مراجعة ${arNum(recallQueue.length)} مصطلحاً ✓</strong>
      <div class="recall-controls">
        <button class="btn btn-sm" id="recallRestartBtn" type="button">إعادة التمرين</button>
      </div>`;
    recallMeta.textContent = 'اكتملت الجلسة';
    document.getElementById('recallRestartBtn').addEventListener('click', () => {
      recallPos = 0;
      recallFlipped = false;
      renderRecall();
    });
    return;
  }

  const t = recallQueue[recallPos];
  recallMeta.textContent = `بطاقة ${arNum(recallPos + 1)} من ${arNum(recallQueue.length)}`;
  recallHost.innerHTML = `
    <span style="font-size:12px;color:var(--muted);">${esc(termDomain(t))}</span>
    <div class="recall-prompt" dir="ltr">${esc(t.en)}</div>
    ${recallFlipped ? `
      <div class="recall-answer">
        <strong>${esc(t.ar)}</strong>
        ${t.note ? `<span style="font-size:13.5px;color:var(--body);">${esc(t.note)}</span>` : ''}
      </div>
      <div class="recall-controls">
        <button class="btn btn-sm" type="button" data-rate="mastered">أتقنته ✓</button>
        <button class="btn btn-ghost btn-sm" type="button" data-rate="learning">يحتاج تثبيتاً</button>
      </div>
    ` : `
      <div class="recall-controls">
        <button class="btn btn-sm" id="recallFlipBtn" type="button">استرجعته ذهنياً — اكشف المقابل</button>
      </div>
    `}
  `;

  const flipBtn = document.getElementById('recallFlipBtn');
  if (flipBtn) {
    flipBtn.addEventListener('click', () => {
      recallFlipped = true;
      renderRecall();
    });
  }

  recallHost.querySelectorAll('[data-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      PF.setTermStatus(t, btn.dataset.rate);
      recallPos += 1;
      recallFlipped = false;
      paint();
      renderRecall();
    });
  });
}

document.getElementById('recallStartBtn').addEventListener('click', () => {
  const pool = filteredTerms();
  const priority = pool.filter((t) => PF.getTermStatus(t) !== 'mastered');
  recallQueue = priority.length ? priority : pool;
  recallPos = 0;
  recallFlipped = false;
  recallBox.hidden = false;
  renderRecall();
});

document.getElementById('recallCloseBtn').addEventListener('click', () => {
  recallBox.hidden = true;
});

document.getElementById('termForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const en = document.getElementById('termEn');
  const ar = document.getElementById('termAr');
  const note = document.getElementById('termNote');
  const cat = document.getElementById('termCatInput');
  if (!en.value.trim() || !ar.value.trim()) return;
  const res = PF.addTerm({ en: en.value, ar: ar.value, note: note.value, category: cat.value });
  msg.textContent = res.added ? 'أُضيف المصطلح إلى ذاكرتك.' : 'المصطلح موجود؛ حُدِّثت ملاحظته.';
  en.value = '';
  ar.value = '';
  note.value = '';
  fillFilters();
  paint();
  en.focus();
});

search.addEventListener('input', paint);
bookFilter.addEventListener('change', paint);
catFilter.addEventListener('change', paint);

statusTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  activeStatus = btn.dataset.st;
  statusTabs.querySelectorAll('.chip').forEach((c) => c.classList.toggle('is-on', c === btn));
  paint();
});

list.addEventListener('click', (e) => {
  const stBtn = e.target.closest('.term-st-btn');
  if (stBtn) {
    const shown = filteredTerms();
    const t = shown[Number(stBtn.dataset.idx)];
    if (t) {
      PF.setTermStatus(t, stBtn.dataset.st);
      paint();
    }
    return;
  }

  const btn = e.target.closest('.link-btn');
  if (!btn) return;
  PF.removeTerm(btn.dataset.at);
  msg.textContent = 'حُذف المصطلح.';
  fillFilters();
  paint();
});

document.getElementById('exportBtn').addEventListener('click', () => {
  const rows = [['English', 'Arabic', 'Note', 'Category', 'Status', 'Source']];
  PF.glossary().forEach((t) => {
    const u = t.unitId ? PF.unitById(t.unitId) : null;
    rows.push([
      t.en,
      t.ar,
      t.note || '',
      termDomain(t),
      PF.getTermStatus(t),
      u ? u.bookTitle + ' — ' + u.title : 'إضافة شخصية'
    ]);
  });
  const csv = rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'turjuman-glossary.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  msg.textContent = 'صُدِّر القاموس كملف CSV.';
});

fillFilters();
paint();
