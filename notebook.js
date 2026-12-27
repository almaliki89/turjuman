const { arNum, esc } = PF;

const listHost = document.getElementById('nbList');
const empty = document.getElementById('nbEmpty');
const bookSel = document.getElementById('nbBook');
const searchInp = document.getElementById('nbSearch');
const selfTestBtn = document.getElementById('nbSelfTestBtn');
const catChips = document.getElementById('nbCatChips');
const summaryStrip = document.getElementById('nbSummaryStrip');
const sortSel = document.getElementById('nbSort');
const taxVisual = document.getElementById('nbTaxonomyVisual');

const msgEl = document.getElementById('nbMsg');

let selfTestMode = false;
let activeCat = 'all';

function setNbMsg(text, ok) {
  if (!msgEl) return;
  msgEl.textContent = text;
  msgEl.classList.toggle('is-ok', ok === true);
  msgEl.classList.toggle('is-err', ok === false);
}

function animateNbList() {
  if (!listHost || !window.TURJUMAN_MOTION || !window.TURJUMAN_MOTION.canAnimate()) return;
  listHost.classList.remove('tm-pane-enter');
  void listHost.offsetWidth;
  listHost.classList.add('tm-pane-enter');
}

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

function renderCatChips(all) {
  const counts = {};
  all.forEach((e) => {
    const c = PF.classifyError(e);
    counts[c.key] = (counts[c.key] || 0) + 1;
  });

  const defs = [{ key: 'all', label: 'كل التصنيفات' }, ...PF.ERROR_CATEGORIES];
  catChips.innerHTML = defs.map((d) => {
    const cnt = d.key === 'all' ? all.length : (counts[d.key] || 0);
    const label = cnt > 0 ? `${esc(d.label)} (${arNum(cnt)})` : esc(d.label);
    return `<button class="chip${activeCat === d.key ? ' is-on' : ''}" type="button" data-cat="${d.key}">${label}</button>`;
  }).join('');
}

function paint() {
  const all = entries();
  const resolvedMap = PF.resolvedErrors();
  const resolvedTotal = all.filter((e) => resolvedMap[PF.errorEntryId(e)]).length;
  const unitCounts = {};
  all.forEach((e) => { unitCounts[e.unitId] = (unitCounts[e.unitId] || 0) + 1; });

  const unitCount = new Set(all.map((e) => e.unitId)).size;
  document.getElementById('nbIntro').textContent = all.length
    ? `${arNum(all.length)} خطأ مسجّل من ${arNum(unitCount)} وحدة · ${resolvedTotal ? `${arNum(resolvedTotal)} تم استيعاب قاعدتها.` : 'لم يُؤكَّد استيعاب أي قاعدة بعد.'}`
    : 'لا توجد أخطاء مسجّلة بعد — كل خيار خاطئ في أي اختبار يُسجَّل هنا تلقائياً مع تعليله ومصدره.';

  renderCatChips(all);

  const catCounts = {};
  all.forEach((e) => {
    const k = PF.classifyError(e).label;
    catCounts[k] = (catCounts[k] || 0) + 1;
  });
  const topCat = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0];

  const resolvedPct = all.length ? Math.round((resolvedTotal / all.length) * 100) : 0;
  summaryStrip.innerHTML = all.length
    ? `<span>الإجمالي: <strong>${arNum(all.length)}</strong> · قيد المراجعة: <strong>${arNum(all.length - resolvedTotal)}</strong> · ${resolvedTotal ? `تم الاستيعاب: <strong>${arNum(resolvedTotal)}</strong> (${arNum(resolvedPct)}٪)` : 'لم يُؤكَّد استيعاب قاعدة بعد'}${topCat ? ` · الغالب: <strong>${esc(topCat[0])}</strong>` : ''}</span>
       <span>يُحتفظ بالسجلات الأصلية كاملة حتى بعد تأكيد الاستيعاب</span>`
    : '';

  if (taxVisual) {
    if (!all.length) {
      taxVisual.innerHTML = `
        <div class="nb-tax-empty-guide">
          <div class="nb-tax-head">
            <strong>معايير التصنيف التشخيصي في المختبر</strong>
            <span>تُصنَّف الأخطاء تلقائياً بالشاهد اللغوي فقط أو باختيارك اليدوي</span>
          </div>
          <div class="nb-tax-guide-grid">
            ${PF.ERROR_CATEGORIES.map((c) => `
              <div class="nb-tax-guide-cell">
                <strong>${esc(c.label)}</strong>
                <span>متاح لتصنيف أخطاء الاختبارات التفاعلية</span>
              </div>`).join('')}
          </div>
        </div>`;
    } else {
      const catBreakdown = PF.ERROR_CATEGORIES.map((c) => {
        const count = all.filter((e) => PF.classifyError(e).key === c.key).length;
        return { key: c.key, label: c.label, count, pct: Math.round((count / all.length) * 100) };
      }).filter((x) => x.count > 0).sort((a, b) => b.count - a.count);

      taxVisual.innerHTML = `
        <div class="nb-tax-grid">
          <div class="nb-tax-card">
            <div class="nb-tax-head">
              <strong>مؤشر استيعاب القواعد</strong>
              <span class="tabular">${arNum(resolvedTotal)} / ${arNum(all.length)} (${arNum(resolvedPct)}٪)</span>
            </div>
            <div class="obs-stacked-bar" aria-hidden="true">
              ${resolvedTotal ? `<span class="seg-mastered" style="width:${resolvedPct}%"></span>` : ''}
              ${all.length - resolvedTotal ? `<span class="seg-bad" style="width:${Math.max(0, 100 - resolvedPct)}%"></span>` : ''}
            </div>
            <div class="obs-acq-legend">
              <span><i class="dot-mastered"></i> تم الاستيعاب: <strong>${arNum(resolvedTotal)}</strong></span>
              <span><i class="dot-bad"></i> بانتظار المراجعة: <strong>${arNum(all.length - resolvedTotal)}</strong></span>
            </div>
          </div>
          <div class="nb-tax-card">
            <div class="nb-tax-head">
              <strong>توزيع أنماط الأخطاء (انقر للتصفية)</strong>
              <span>${arNum(catBreakdown.length)} ${catBreakdown.length === 1 ? 'تصنيف' : 'تصنيفات'}</span>
            </div>
            <div class="nb-tax-bars">
              ${catBreakdown.map((c) => `
                <button type="button" class="nb-tax-row${activeCat === c.key ? ' is-on' : ''}" data-tax-cat="${esc(c.key)}" aria-pressed="${activeCat === c.key ? 'true' : 'false'}">
                  <div class="nb-tax-row-meta">
                    <span>${esc(c.label)}</span>
                    <b class="tabular">${arNum(c.count)} (${arNum(c.pct)}٪)</b>
                  </div>
                  <div class="nb-tax-track" aria-hidden="true"><span class="nb-tax-fill" style="width:${Math.max(4, c.pct)}%"></span></div>
                </button>`).join('')}
            </div>
          </div>
        </div>`;
    }
  }

  const filter = bookSel.value;
  const q = searchInp.value.trim().toLowerCase();
  const sortMode = sortSel ? sortSel.value : 'recent';

  const shown = all.filter((e) => {
    const u = PF.unitById(e.unitId);
    const cat = PF.classifyError(e);
    const okBook = filter === 'all' || (u && u.bookId === filter);
    const okCat = activeCat === 'all' || cat.key === activeCat;
    const hay = [e.q, e.chosen, e.right, e.why, cat.label, u ? u.title : '', u ? u.bookTitle : ''].join(' ').toLowerCase();
    return okBook && okCat && (!q || hay.includes(q));
  }).sort((a, b) => {
    if (sortMode === 'unresolved') {
      const ra = resolvedMap[PF.errorEntryId(a)] ? 1 : 0;
      const rb = resolvedMap[PF.errorEntryId(b)] ? 1 : 0;
      if (ra !== rb) return ra - rb;
    } else if (sortMode === 'repeat') {
      const ca = unitCounts[a.unitId] || 0;
      const cb = unitCounts[b.unitId] || 0;
      if (cb !== ca) return cb - ca;
    }
    return String(b.at || '').localeCompare(String(a.at || ''));
  });

  const groups = new Map();
  shown.forEach((e) => {
    if (!groups.has(e.unitId)) groups.set(e.unitId, []);
    groups.get(e.unitId).push(e);
  });

  listHost.innerHTML = Array.from(groups.entries()).map(([unitId, items]) => {
    const u = PF.unitById(unitId);
    const totalInUnit = unitCounts[unitId] || items.length;
    const fallbackHref = unitId === 'unit-02' ? 'unit-02.html' : `unit.html?u=${esc(unitId)}`;
    const fallbackTitle = unitId === 'unit-02'
      ? 'الحرفية: متى تكون صحيحة؟'
      : `وحدة تدريبية محفوظة (${esc(unitId)})`;
    const fallbackSub = unitId === 'unit-02' ? 'النحو التطبيقي والكتابة' : 'سجل اختبار محفوظ';
    return `<section class="nb-group">
      <header class="nb-head">
        <div>
          <a href="${u ? `unit.html?u=${esc(unitId)}` : fallbackHref}">${u ? esc(u.title) : fallbackTitle}</a>
          <small>${u ? esc(u.bookTitle) + ' · ' + esc(u.chapter) : fallbackSub}</small>
        </div>
        <span class="nb-count">${totalInUnit >= 2 ? 'تكرار: ' : ''}${arNum(items.length)} خطأ</span>
      </header>
      ${items.map((e) => {
        const eid = PF.errorEntryId(e);
        const isRes = !!resolvedMap[eid];
        const cat = PF.classifyError(e);
        return `<article class="nb-item${isRes ? ' is-resolved' : ''}" data-eid="${esc(eid)}">
          <div class="nb-item-top">
            <b>${esc(e.q || 'سؤال')}</b>
            <span class="nb-cat-label">${esc(cat.label)}${cat.source === 'evidence' ? ' (بالشاهد)' : ''}</span>
          </div>
          <div class="nb-compare">
            <div class="nb-choice is-wrong">
              <span>✕ اختيارك الخاطئ</span>
              <div>${esc(e.chosen)}</div>
            </div>
            <div class="nb-choice is-right ${selfTestMode ? 'is-hidden-answer' : ''}">
              <span>✓ القرار الصواب</span>
              <div class="nb-answer-val">${esc(e.right)}</div>
              ${selfTestMode ? `<button class="nb-reveal-inline" type="button">اكشف الإجابة</button>` : ''}
            </div>
          </div>
          ${e.why ? `<p class="nb-why" ${selfTestMode ? 'hidden' : ''}>${esc(e.why)}</p>` : ''}
          <div class="nb-foot">
            <div class="nb-foot-controls">
              <button class="nb-resolve-btn${isRes ? ' is-done' : ''}" type="button" data-resolve-idx="${esc(e.unitId)}::${esc(e.at)}">
                ${isRes ? '✓ تم استيعاب القاعدة' : 'تأكيد استيعاب القاعدة'}
              </button>
              <select class="nb-cat-select" data-cat-unit="${esc(e.unitId)}" data-cat-at="${esc(e.at)}" aria-label="تعديل تصنيف الخطأ">
                <option value="auto">تصنيف حسب الشاهد</option>
                ${PF.ERROR_CATEGORIES.map((c) => `<option value="${c.key}"${cat.source === 'manual' && cat.key === c.key ? ' selected' : ''}>${esc(c.label)}</option>`).join('')}
              </select>
              <small>${e.at ? new Date(e.at).toLocaleDateString('ar-EG') : ''}</small>
            </div>
            <button class="link-btn" type="button" data-key="${esc(e.storeKey)}" data-at="${esc(e.at)}">حذف</button>
          </div>
        </article>`;
      }).join('')}
    </section>`;
  }).join('');

  empty.hidden = shown.length > 0;
  if (!shown.length) {
    empty.textContent = all.length
      ? 'لا أخطاء تطابق البحث أو التصنيف الحالي — غيّر الكلمة المفتاحية أو اختر «كل التصنيفات».'
      : 'لا أخطاء مسجّلة بعد. جرّب اختبار أي وحدة؛ أي خطأ يُسجَّل تلقائياً هنا مع تعليله.';
  }
}

bookSel.addEventListener('change', paint);
searchInp.addEventListener('input', paint);
if (sortSel) sortSel.addEventListener('change', paint);

if (taxVisual) {
  taxVisual.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tax-cat]');
    if (!btn) return;
    const k = btn.dataset.taxCat;
    activeCat = activeCat === k ? 'all' : k;
    paint();
    animateNbList();
  });
}

catChips.addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  activeCat = btn.dataset.cat;
  paint();
  animateNbList();
});

selfTestBtn.addEventListener('click', () => {
  selfTestMode = !selfTestMode;
  selfTestBtn.setAttribute('aria-pressed', String(selfTestMode));
  selfTestBtn.textContent = selfTestMode ? 'وضع المراجعة مفعّل (إظهار الكل)' : 'وضع المراجعة: إخفاء الصواب';
  paint();
});

listHost.addEventListener('change', (e) => {
  const sel = e.target.closest('.nb-cat-select');
  if (!sel) return;
  const target = entries().find((item) => item.unitId === sel.dataset.catUnit && String(item.at) === String(sel.dataset.catAt));
  if (target) {
    PF.setErrorCategory(target, sel.value);
    paint();
  }
});

listHost.addEventListener('click', (e) => {
  const reveal = e.target.closest('.nb-reveal-inline');
  if (reveal) {
    const item = reveal.closest('.nb-item');
    const rightBox = reveal.closest('.nb-choice');
    rightBox.classList.remove('is-hidden-answer');
    reveal.remove();
    const why = item.querySelector('.nb-why');
    if (why) why.hidden = false;
    return;
  }

  const resBtn = e.target.closest('.nb-resolve-btn');
  if (resBtn) {
    const parts = resBtn.dataset.resolveIdx.split('::');
    const uid = parts[0];
    const at = parts.slice(1).join('::');
    const target = entries().find((item) => item.unitId === uid && String(item.at) === String(at));
    if (target) {
      PF.toggleErrorResolved(target);
      paint();
    }
    return;
  }

  const btn = e.target.closest('.link-btn');
  if (!btn) return;
  PF.removeNotebookEntry(btn.dataset.key, btn.dataset.at);
  fillFilter();
  paint();
});

document.getElementById('nbExport').addEventListener('click', () => {
  const allEntries = entries();
  if (!allEntries.length) {
    setNbMsg('لا توجد أخطاء مسجّلة لتصديرها بعد.', false);
    return;
  }
  const resolvedMap = PF.resolvedErrors();
  const rows = [['الكتاب', 'الوحدة', 'التصنيف', 'السؤال', 'اخترت', 'الصواب', 'السبب', 'الحالة', 'التاريخ']];
  allEntries.forEach((e) => {
    const u = PF.unitById(e.unitId);
    const cat = PF.classifyError(e);
    const isRes = !!resolvedMap[PF.errorEntryId(e)];
    rows.push([
      u ? u.bookTitle : '',
      u ? u.title : e.unitId,
      cat.label,
      e.q || 'سؤال',
      e.chosen || '',
      e.right || '',
      e.why || '',
      isRes ? 'تم الاستيعاب' : 'قيد المراجعة',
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
  setNbMsg('صُدِّر الدفتر كملف CSV.', true);
});

let clearArmed = false;
let clearTimer = null;
document.getElementById('nbClear').addEventListener('click', (e) => {
  const btn = e.currentTarget;
  if (!entries().length) {
    setNbMsg('دفتر الأخطاء فارغ بالفعل.', false);
    return;
  }
  if (!clearArmed) {
    clearArmed = true;
    btn.textContent = 'اضغط مجدداً للتأكيد';
    clearTimeout(clearTimer);
    clearTimer = setTimeout(() => {
      clearArmed = false;
      btn.textContent = 'مسح الدفتر كله';
    }, 4000);
    return;
  }
  clearArmed = false;
  clearTimeout(clearTimer);
  btn.textContent = 'مسح الدفتر كله';
  const keys = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const k = localStorage.key(i);
    if (k && k.startsWith('mutarjim.notebook.')) keys.push(k);
  }
  keys.forEach((k) => localStorage.removeItem(k));
  fillFilter();
  paint();
  setNbMsg('مُسح دفتر الأخطاء.', true);
});

window.addEventListener('turjuman:prefs', () => {
  fillFilter();
  paint();
  if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals();
});

fillFilter();
paint();
if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals();

if (window.TURJUMAN_MOTION && typeof window.TURJUMAN_MOTION.revealElements === 'function') {
  window.TURJUMAN_MOTION.revealElements(
    document.querySelectorAll('.lib-tools, .nb-taxonomy-visual, .nb-list'),
    { stagger: 42, maxDelay: 200 }
  );
}
