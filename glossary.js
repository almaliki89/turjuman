const { arNum, esc } = PF;

const list = document.getElementById('termList');
const empty = document.getElementById('termEmpty');
const msg = document.getElementById('formMsg');
const search = document.getElementById('termSearch');

function sourceLabel(t) {
  const u = t.unitId ? PF.unitById(t.unitId) : null;
  if (!u) return '';
  return `<a href="unit.html?u=${esc(u.id)}">${esc(u.bookTitle)} · ${esc(u.title)}</a>`;
}

function paint() {
  const all = PF.glossary();
  document.getElementById('termIntro').textContent =
    `${arNum(all.length)} مصطلحاً محفوظاً — كل مصطلح تقرّره في درس يُحفظ هنا مع مصدره.`;

  const q = search.value.trim().toLowerCase();
  const shown = all.filter((t) => !q || t.en.toLowerCase().includes(q) || t.ar.includes(q) || (t.note || '').includes(q));

  list.innerHTML = shown.map((t) => `
    <article class="term">
      <div class="term-pair">
        <b dir="ltr">${esc(t.en)}</b>
        <span aria-hidden="true">←</span>
        <b>${esc(t.ar)}</b>
      </div>
      ${t.note ? `<p class="term-why">${esc(t.note)}</p>` : ''}
      <div class="term-foot">
        <small>${sourceLabel(t)}</small>
        <button class="link-btn" type="button" data-at="${esc(t.at)}">حذف</button>
      </div>
    </article>`).join('');

  empty.hidden = shown.length > 0;
}

document.getElementById('termForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const en = document.getElementById('termEn');
  const ar = document.getElementById('termAr');
  const note = document.getElementById('termNote');
  if (!en.value.trim() || !ar.value.trim()) return;
  const res = PF.addTerm({ en: en.value, ar: ar.value, note: note.value });
  msg.textContent = res.added ? 'أُضيف المصطلح.' : 'المصطلح موجود؛ حُدِّثت ملاحظته ومصدره.';
  en.value = '';
  ar.value = '';
  note.value = '';
  paint();
  en.focus();
});

search.addEventListener('input', paint);

list.addEventListener('click', (e) => {
  const btn = e.target.closest('.link-btn');
  if (!btn) return;
  PF.removeTerm(btn.dataset.at);
  msg.textContent = 'حُذف المصطلح.';
  paint();
});

document.getElementById('exportBtn').addEventListener('click', () => {
  const rows = [['English', 'Arabic', 'Note', 'Source']];
  PF.glossary().forEach((t) => {
    const u = t.unitId ? PF.unitById(t.unitId) : null;
    rows.push([t.en, t.ar, t.note || '', u ? u.bookTitle + ' — ' + u.title : '']);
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

paint();
