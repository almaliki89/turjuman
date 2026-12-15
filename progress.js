const { arNum, esc } = PF;

function paintProfile() {
  const n = PF.name();
  document.getElementById('profName').textContent = n ? `${n} — مسارك في المنصة` : 'مسارك في المنصة';
  document.getElementById('nameInput').value = n;
}

document.getElementById('nameForm').addEventListener('submit', (e) => {
  e.preventDefault();
  PF.setName(document.getElementById('nameInput').value);
  document.getElementById('nameMsg').textContent = 'حُفظ الاسم.';
  paintProfile();
});

const S = PF.stats();

document.getElementById('profStats').innerHTML = [
  { n: arNum(S.completed), l: 'وحدة أنهيتها', note: `من ${arNum(S.units)}` },
  { n: arNum(S.started), l: 'وحدة بدأتها', note: `${arNum(S.units - S.started)} لم تُفتح` },
  { n: S.answered ? arNum(S.accuracy) + '٪' : '—', l: 'دقة الاختبارات', note: S.answered ? `${arNum(S.correct)} من ${arNum(S.answered)}` : 'لم تجب بعد' },
  { n: arNum(S.streak), l: 'يوم متواصل', note: 'افتح أي درس لتُبقي السلسلة' }
].map((s) => `<article class="stat"><b>${s.n}</b><span>${s.l}</span><small>${s.note}</small></article>`).join('');

const next = PF.nextUnit();
document.getElementById('nextCard').innerHTML = next
  ? `<div class="cont-main">
      <p class="cont-eyebrow">${PF.unitState(next.id).key === 'new' ? 'البداية' : 'أكملها'}</p>
      <h2>${esc(next.title)}</h2>
      <p class="cont-meta">${esc(next.bookTitle)} · الوحدة ${arNum(next.num)}</p>
    </div>
    <a class="btn" href="unit.html?u=${next.id}">افتح الدرس ←</a>`
  : `<div class="cont-main"><h2>أنهيت كل الوحدات</h2><p class="cont-meta">أعد وحدة صعبة أو راجع دفتر الأخطاء.</p></div>
     <a class="btn" href="notebook.html">دفتر الأخطاء ←</a>`;

document.getElementById('bookProgress').innerHTML = (window.BOOKS || []).map((b) => {
  const st = PF.bookStats(b.id);
  if (!st.total) {
    return `<a class="bp-row is-idle" href="book.html?b=${b.id}">
      <span class="bp-title">${esc(b.title)}</span>
      <span class="bp-meta">قيد الإعداد</span>
    </a>`;
  }
  return `<a class="bp-row" href="book.html?b=${b.id}">
    <div class="bp-top">
      <span class="bp-title">${esc(b.title)}</span>
      <span class="bp-meta">${arNum(st.done)}/${arNum(st.total)} · ${st.pct ? arNum(st.pct) + '٪' : 'لم تبدأ'}</span>
    </div>
    <div class="bar bar-sm"><span style="width:${st.pct}%"></span></div>
  </a>`;
}).join('');

document.getElementById('backupBtn').addEventListener('click', () => {
  const data = PF.exportBackup();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'turjuman-backup-' + data.exportedAt.slice(0, 10) + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  document.getElementById('backupMsg').textContent = 'نُزّل الملف — احفظه في مكان آمن.';
});

document.getElementById('restoreInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    let payload;
    try { payload = JSON.parse(reader.result); } catch (err) { payload = null; }
    const res = PF.importBackup(payload);
    document.getElementById('backupMsg').textContent = res.ok
      ? 'استُعيدت النسخة — سيتحدث التقدّم في كل الصفحات.'
      : 'الملف غير صالح: اختر ملف نسخة احتياطية نزّلتها من المنصة.';
    e.target.value = '';
  };
  reader.readAsText(file);
});

paintProfile();
