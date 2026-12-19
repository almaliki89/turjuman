const { arNum, esc } = PF;

const S = PF.stats();

document.getElementById('greet').textContent = PF.name()
  ? `أهلاً بك، ${PF.name()}`
  : 'مساحتك للتدريب على الترجمة';
document.getElementById('streakNum').textContent = arNum(S.streak);

/* بطاقة المتابعة */
const cont = document.getElementById('continueCard');
const next = PF.nextUnit();

if (!next) {
  cont.className = 'continue-card is-done';
  cont.innerHTML = `<div>
      <p class="cont-eyebrow">أنهيت كل الوحدات</p>
      <h2>مكتبتك كلها مغلقة — راجع أخطاءك أو أعد وحدة صعبة</h2>
    </div>
    <a class="btn" href="notebook.html">افتح دفتر الأخطاء</a>`;
} else {
  const st = PF.unitState(next.id);
  const pct = PF.unitPct(next.id);
  cont.innerHTML = `<div class="cont-main">
      <p class="cont-eyebrow">${st.key === 'new' ? 'ابدأ الآن' : 'تابع من حيث توقفت'}</p>
      <h2>${esc(next.title)}</h2>
      <p class="cont-meta">${esc(next.bookTitle)} · ${esc(next.chapter)} · الوحدة ${arNum(next.num)}</p>
      <div class="bar"><span style="width:${pct}%"></span></div>
      <p class="cont-pct">${pct ? arNum(pct) + '٪ من الدرس' : 'لم تبدأ بعد'}</p>
    </div>
    <a class="btn" href="unit.html?u=${next.id}">${st.key === 'new' ? 'ابدأ الدرس' : 'أكمل الدرس'} ←</a>`;
}

/* الإحصاءات */
document.getElementById('statGrid').innerHTML = [
  { n: arNum(S.started), l: 'وحدة بدأتها', note: `من ${arNum(S.units)}` },
  { n: arNum(S.completed), l: 'وحدة أنهيتها', note: S.units ? arNum(Math.round((S.completed / S.units) * 100)) + '٪ من المكتبة' : '' },
  { n: S.answered ? arNum(S.accuracy) + '٪' : '—', l: 'دقة الاختبارات', note: S.answered ? `${arNum(S.correct)} من ${arNum(S.answered)} إجابة` : 'لم تجب بعد' },
  { n: arNum(PF.glossary().length), l: 'مصطلح في قاموسك', note: 'يُضاف من قسم «قابل»' }
].map((s) => `<article class="stat">
    <b>${s.n}</b>
    <span>${s.l}</span>
    <small>${s.note}</small>
  </article>`).join('');

/* الأدوات */
const tools = [
  { href: 'library.html', t: 'المكتبة', d: `${arNum(S.books)} كتاباً · ${arNum(S.units)} وحدة تفاعلية`, k: 'اقرأ واختر' },
  { href: 'progress.html', t: 'تقدّمي', d: `${arNum(S.completed)} وحدة مكتملة`, k: 'خطتك القادمة' },
  { href: 'glossary.html', t: 'قاموسي', d: `${arNum(PF.glossary().length)} مصطلحاً`, k: 'ابنِ معجمك' },
  { href: 'notebook.html', t: 'دفتر الأخطاء', d: `${arNum(PF.notebookAll().length)} خطأ مسجّل`, k: 'راجع قبل الاختبار' }
];
document.getElementById('toolGrid').innerHTML = tools.map((t) => `
  <a class="tool-card" href="${t.href}">
    <span class="tool-k">${t.k}</span>
    <b>${t.t}</b>
    <span class="tool-d">${t.d}</span>
    <span class="tool-arrow" aria-hidden="true">←</span>
  </a>`).join('');

/* آخر الأخطاء */
const notes = PF.notebookAll().slice(0, 3);
document.getElementById('recentNotes').innerHTML = notes.length
  ? notes.map((n) => {
      const u = PF.unitById(n.unitId);
      return `<a class="recent-note" href="unit.html?u=${esc(n.unitId)}">
        <b>${esc(n.q || 'سؤال')}</b>
        <span>اخترت: ${esc(n.chosen)} — الصواب: ${esc(n.right)}</span>
        <small>${u ? esc(u.bookTitle) + ' · ' + esc(u.title) : esc(n.unitId)}</small>
      </a>`;
    }).join('')
  : `<p class="empty">دفترك فارغ. أخطاء الاختبار تُسجَّل تلقائياً هنا لتراجعها قبل الجلسة القادمة.</p>`;

/* من مكتبتك */
const books = (window.BOOKS || []).map((b) => ({ b, s: PF.bookStats(b.id) }))
  .sort((x, y) => (y.s.done - x.s.done) || (x.b.id > y.b.id ? 1 : -1))
  .slice(0, 4);
document.getElementById('miniBooks').innerHTML = books.map(({ b, s }) => `
  <a class="mini-book" href="book.html?b=${b.id}">
    <span class="mini-domain">${esc(b.domain)}</span>
    <b>${esc(b.title)}</b>
    <div class="bar bar-sm"><span style="width:${s.pct}%"></span></div>
    <small>${arNum(s.done)}/${arNum(s.total)} وحدة</small>
  </a>`).join('');
