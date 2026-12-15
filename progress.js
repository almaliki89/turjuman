const { arNum, esc } = PF;

const PREF_LABELS = {
  themeMode: { light: 'نهاري', dark: 'ليلي', system: 'تلقائي (النظام)' },
  fontSize: { sm: 'مضغوط', md: 'قياسي', lg: 'مريح', xl: 'كبير' },
  readingWidth: { narrow: 'أكاديمي ضيق', standard: 'قياسي', wide: 'واسع' },
  density: { airy: 'رحب', balanced: 'متوازن', compact: 'مكثّف' }
};

function paintProfile() {
  const n = PF.name();
  document.getElementById('profName').textContent = n ? `${n} — مرصد التقدّم` : 'مسارك في المنصة';
  document.getElementById('nameInput').value = n;
}

function paintPrefsSummary() {
  const p = PF.prefs();
  const grid = document.getElementById('obsPrefsGrid');
  if (!grid) return;
  grid.innerHTML = [
    { k: 'المظهر', v: PREF_LABELS.themeMode[p.themeMode] || 'نهاري' },
    { k: 'حجم الخط', v: PREF_LABELS.fontSize[p.fontSize] || 'قياسي' },
    { k: 'عرض القراءة', v: PREF_LABELS.readingWidth[p.readingWidth] || 'قياسي' },
    { k: 'كثافة الواجهة', v: PREF_LABELS.density[p.density] || 'متوازن' }
  ].map((item) => `
    <div class="obs-pref-item">
      <span>${esc(item.k)}</span>
      <strong>${esc(item.v)}</strong>
    </div>`).join('');
}

function paintObservatory() {
  const S = PF.stats();
  const remaining = Math.max(0, S.units - S.completed);
  const decs = PF.decisions();
  const terms = PF.glossary();
  const masteredTerms = terms.filter((t) => PF.getTermStatus(t) === 'mastered').length;
  const errs = PF.notebookAll();
  const resolvedMap = PF.resolvedErrors();
  const resolvedCount = errs.filter((e) => resolvedMap[PF.errorEntryId(e)]).length;

  document.getElementById('profStats').innerHTML = [
    { n: arNum(S.completed), l: 'وحدة منجزة', note: `من أصل ${arNum(S.units)} وحدة` },
    { n: arNum(S.started), l: 'وحدة مفتوحة', note: `المتبقي ${arNum(remaining)} وحدة` },
    { n: S.answered ? arNum(S.accuracy) + '٪' : '—', l: 'دقة الاختبارات', note: S.answered ? `${arNum(S.correct)} من ${arNum(S.answered)} إجابة صحيحة` : 'لم تجب عن اختبار بعد' },
    { n: arNum(S.streak), l: 'يوم متواصل', note: S.bestStreak ? `أطول سلسلة: ${arNum(S.bestStreak)} يوماً` : 'يتجدّد بفتح أي وحدة يومياً' }
  ].map((s) => `<article class="stat"><b>${s.n}</b><span>${s.l}</span><small>${s.note}</small></article>`).join('');

  document.getElementById('obsWorkspaceStrip').innerHTML = `
    <a class="obs-ws-card" href="glossary.html">
      <span>الذاكرة المصطلحية</span>
      <b>${arNum(terms.length)} مصطلح</b>
      <small>${terms.length ? `${arNum(masteredTerms)} متقَن · افتح المراجعة ←` : 'أضف أول مصطلح ←'}</small>
    </a>
    <a class="obs-ws-card" href="notebook.html">
      <span>مختبر الأخطاء الترجمية</span>
      <b>${arNum(errs.length)} خطأ مسجّل</b>
      <small>${errs.length ? `${arNum(resolvedCount)} مستوعَب · راجع المختبر ←` : 'لا توجد أخطاء مسجّلة'}</small>
    </a>
    <a class="obs-ws-card" href="library.html">
      <span>قرارات بوصلة الترجمة</span>
      <b>${arNum(decs.length)} قرار محفوظ</b>
      <small>${decs.length ? `آخرها في ${esc(decs[0].strategy || 'درس تطبيقي')} ←` : 'احفظ قرارك من أي درس ←'}</small>
    </a>`;

  /* سجل ٣٠ يوماً */
  const days = PF.activityDays(30);
  const activeCount = days.filter((d) => d.active).length;
  document.getElementById('obsActivity').innerHTML = `
    <div class="activity-head">
      <h2>سجل النشاط (آخر ٣٠ يوماً)</h2>
      <span>${arNum(activeCount)} يوماً نشطاً خلال الشهر الماضي</span>
    </div>
    <div class="activity-strip is-30" role="list">
      ${days.map((d) => `
        <div class="act-cell" role="listitem" title="${esc(d.label)}${d.visits ? ' · فتح ' + arNum(d.visits) : ''}${d.quizzes ? ' · اختبار ' + arNum(d.quizzes) : ''}">
          <span class="act-box lvl-${d.level}"></span>
          <span class="act-day">${arNum(d.key.slice(8))}</span>
        </div>`).join('')}
    </div>`;

  /* الميادين */
  const domains = PF.domainStats().sort((a, b) => (b.completed - a.completed) || (b.units - a.units));
  document.getElementById('domainBars').innerHTML = domains.map((d) => `
    <div class="domain-row">
      <div class="domain-row-top">
        <strong>${esc(d.domain)}</strong>
        <span>${arNum(d.completed)}/${arNum(d.units)} وحدة${d.accuracy !== null ? ' · دقة ' + arNum(d.accuracy) + '٪' : ''}</span>
      </div>
      <div class="bar bar-sm"><span style="width:${d.pct}%"></span></div>
    </div>`).join('');

  /* مواضع الضعف */
  const weak = PF.weakAreas().slice(0, 6);
  document.getElementById('weakAreas').innerHTML = weak.length
    ? weak.map((w) => `
        <a class="weak-row" href="unit.html?u=${esc(w.unitId)}">
          <div>
            <strong>${esc(w.unit.title)}</strong>
            <small>${esc(w.unit.bookTitle)}${w.accuracy !== null ? ' · دقة الاختبار ' + arNum(w.accuracy) + '٪' : ''}</small>
          </div>
          <span class="weak-badge">${w.mistakes ? arNum(w.mistakes) + ' خطأ' : 'تحتاج إعادة'}</span>
        </a>`).join('')
    : `<p class="empty">لا توجد مواضع ضعف مسجّلة حالياً. عند تسجيل أخطاء في اختبارات الوحدات ستظهر هنا مرتّبةً حسب الأولوية.</p>`;

  /* الخطوة التالية */
  const next = PF.nextUnit();
  document.getElementById('nextCard').innerHTML = next
    ? `<div class="cont-main">
        <p class="cont-eyebrow">${PF.unitState(next.id).key === 'new' ? 'الخطوة المقترحة' : 'أكمل ما بدأته'}</p>
        <h2>${esc(next.title)}</h2>
        <p class="cont-meta">${esc(next.bookTitle)} · الوحدة ${arNum(next.num)}</p>
      </div>
      <a class="btn" href="unit.html?u=${esc(next.id)}">افتح الدرس ←</a>`
    : `<div class="cont-main"><h2>أنهيت كل الوحدات</h2><p class="cont-meta">أعد وحدة صعبة أو راجع مختبر الأخطاء.</p></div>
       <a class="btn" href="notebook.html">مختبر الأخطاء ←</a>`;

  /* تقدّم كل كتاب */
  document.getElementById('bookProgress').innerHTML = (window.BOOKS || []).map((b) => {
    const st = PF.bookStats(b.id);
    if (!st.total) {
      return `<a class="bp-row is-idle" href="book.html?b=${esc(b.id)}">
        <span class="bp-title">${esc(b.title)}</span>
        <span class="bp-meta">قيد الإعداد</span>
      </a>`;
    }
    return `<a class="bp-row" href="book.html?b=${esc(b.id)}">
      <div class="bp-top">
        <span class="bp-title">${esc(b.title)}</span>
        <span class="bp-meta">${arNum(st.done)}/${arNum(st.total)} · ${st.pct ? arNum(st.pct) + '٪' : 'لم تبدأ'}</span>
      </div>
      <div class="bar bar-sm"><span style="width:${st.pct}%"></span></div>
    </a>`;
  }).join('');
}

document.getElementById('openPrefsFromObs').addEventListener('click', () => {
  if (window.ATELIER && typeof window.ATELIER.openPrefsModal === 'function') {
    window.ATELIER.openPrefsModal();
  }
});

window.addEventListener('turjuman:prefs', paintPrefsSummary);

document.getElementById('nameForm').addEventListener('submit', (e) => {
  e.preventDefault();
  PF.setName(document.getElementById('nameInput').value);
  document.getElementById('nameMsg').textContent = 'حُفظ الاسم.';
  paintProfile();
});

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
      ? 'استُعيدت النسخة بنجاح — حُدّثت البيانات في كل الصفحات.'
      : 'الملف غير صالح: اختر ملف نسخة احتياطية نزّلتها من المنصة.';
    e.target.value = '';
    if (res.ok) {
      paintProfile();
      paintPrefsSummary();
      paintObservatory();
    }
  };
  reader.readAsText(file);
});

paintProfile();
paintPrefsSummary();
paintObservatory();
