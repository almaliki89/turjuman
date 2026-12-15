const { arNum, esc } = PF;

const listHost = document.getElementById('nbList');
const empty = document.getElementById('nbEmpty');
const bookSel = document.getElementById('nbBook');

function entries() { return PF.notebookAll(); }

function fillFilter() {
  const all = entries();
  const bookIds = Array.from(new Set(all.map((e) => (PF.unitById(e.unitId) || {}).bookId).filter(Boolean)));
  const current = bookSel.value || 'all';
  bookSel.innerHTML = `<option value="all">كل الكتب</option>` + bookIds.map((id) => {
    const u = PF.unitById(all.find((e) => (PF.unitById(e.unitId) || {}).bookId === id).unitId);
    return `<option value="${esc(id)}">${esc(u.bookTitle)}</option>`;
  }).join('');
  bookSel.value = bookIds.includes(current) ? current : 'all';
}

function paint() {
  const all = entries();
  document.getElementById('nbIntro').textContent =
    `${arNum(all.length)} خطأ مسجّل من ${arNum(new Set(all.map((e) => e.unitId)).size)} وحدة — كل خيار خاطئ في أي اختبار يُسجَّل هنا مع سببه.`;

  const filter = bookSel.value;
  const shown = all.filter((e) => {
    if (filter === 'all') return true;
    const u = PF.unitById(e.unitId);
    return u && u.bookId === filter;
  });

  const groups = new Map();
  shown.forEach((e) => {
    if (!groups.has(e.unitId)) groups.set(e.unitId, []);
    groups.get(e.unitId).push(e);
  });

  listHost.innerHTML = Array.from(groups.entries()).map(([unitId, items]) => {
    const u = PF.unitById(unitId);
    return `<section class="nb-group">
      <header class="nb-head">
        <div>
          <a href="unit.html?u=${esc(unitId)}">${u ? esc(u.title) : esc(unitId)}</a>
          <small>${u ? esc(u.bookTitle) + ' · ' + esc(u.chapter) : ''}</small>
        </div>
        <span class="nb-count">${arNum(items.length)} خطأ</span>
      </header>
      ${items.map((e) => `<article class="nb-item">
        <b>${esc(e.q || 'سؤال')}</b>
        <p class="nb-pick">اخترت: <em>${esc(e.chosen)}</em> — الصواب: <strong>${esc(e.right)}</strong></p>
        ${e.why ? `<p class="nb-why">${esc(e.why)}</p>` : ''}
        <div class="nb-foot">
          <small>${e.at ? new Date(e.at).toLocaleDateString('ar-EG') : ''}</small>
          <button class="link-btn" type="button" data-key="${esc(e.storeKey)}" data-at="${esc(e.at)}">حذف</button>
        </div>
      </article>`).join('')}
    </section>`;
  }).join('');

  empty.hidden = shown.length > 0;
}

bookSel.addEventListener('change', paint);

listHost.addEventListener('click', (e) => {
  const btn = e.target.closest('.link-btn');
  if (!btn) return;
  PF.removeNotebookEntry(btn.dataset.key, btn.dataset.at);
  fillFilter();
  paint();
});

document.getElementById('nbExport').addEventListener('click', () => {
  const rows = [['الكتاب', 'الوحدة', 'السؤال', 'اخترت', 'الصواب', 'السبب', 'التاريخ']];
  entries().forEach((e) => {
    const u = PF.unitById(e.unitId);
    rows.push([
      u ? u.bookTitle : '',
      u ? u.title : e.unitId,
      e.q || 'سؤال',
      e.chosen || '',
      e.right || '',
      e.why || '',
      e.at ? new Date(e.at).toLocaleDateString('ar-EG') : ''
    ]);
  });
  const csv = rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'turjuman-notebook.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  document.getElementById('nbMsg').textContent = 'صُدِّر الدفتر كملف CSV.';
});

document.getElementById('nbClear').addEventListener('click', () => {
  if (!window.confirm('حذف كل أخطاء الدفتر؟ لا يمكن التراجع.')) return;
  let keys = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const k = localStorage.key(i);
    if (k && k.startsWith('mutarjim.notebook.')) keys.push(k);
  }
  keys.forEach((k) => localStorage.removeItem(k));
  fillFilter();
  paint();
});

fillFilter();
paint();
