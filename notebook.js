const { arNum, esc } = PF;

const listHost = document.getElementById('nbList');
const empty = document.getElementById('nbEmpty');
const bookSel = document.getElementById('nbBook');
const searchInp = document.getElementById('nbSearch');
const selfTestBtn = document.getElementById('nbSelfTestBtn');
const catChips = document.getElementById('nbCatChips');
const summaryStrip = document.getElementById('nbSummaryStrip');

let selfTestMode = false;
let activeCat = 'all';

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
    return `<button class="chip${activeCat === d.key ? ' is-on' : ''}" type="button" data-cat="${d.key}">${esc(d.label)} (${arNum(cnt)})</button>`;
  }).join('');
}

function paint() {
  const all = entries();
  const resolvedMap = PF.resolvedErrors();
  const resolvedTotal = all.filter((e) => resolvedMap[PF.errorEntryId(e)]).length;
  const unitCounts = {};
  all.forEach((e) => { unitCounts[e.unitId] = (unitCounts[e.unitId] || 0) + 1; });

  document.getElementById('nbIntro').textContent =
    `${arNum(all.length)} خطأ مسجّل من ${arNum(new Set(all.map((e) => e.unitId)).size)} وحدة · ${arNum(resolvedTotal)} تم استيعاب قاعدتها.`;

  renderCatChips(all);

  const catCounts = {};
  all.forEach((e) => {
    const k = PF.classifyError(e).label;
    catCounts[k] = (catCounts[k] || 0) + 1;
  });
  const topCat = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0];

  summaryStrip.innerHTML = all.length
    ? `<span>الإجمالي: <strong>${arNum(all.length)}</strong> · قيد المراجعة: <strong>${arNum(all.length - resolvedTotal)}</strong> · تم الاستيعاب: <strong>${arNum(resolvedTotal)}</strong>${topCat ? ` · الغالب: <strong>${esc(topCat[0])}</strong>` : ''}</span>
       <span>يُحتفظ بالسجلات الأصلية كاملة حتى بعد تأكيد الاستيعاب</span>`
    : '';

  const filter = bookSel.value;
  const q = searchInp.value.trim().toLowerCase();

  const shown = all.filter((e) => {
    const u = PF.unitById(e.unitId);
    const cat = PF.classifyError(e);
    const okBook = filter === 'all' || (u && u.bookId === filter);
    const okCat = activeCat === 'all' || cat.key === activeCat;
    const hay = [e.q, e.chosen, e.right, e.why, cat.label, u ? u.title : '', u ? u.bookTitle : ''].join(' ').toLowerCase();
    return okBook && okCat && (!q || hay.includes(q));
  });

  const groups = new Map();
  shown.forEach((e) => {
    if (!groups.has(e.unitId)) groups.set(e.unitId, []);
    groups.get(e.unitId).push(e);
  });

  listHost.innerHTML = Array.from(groups.entries()).map(([unitId, items]) => {
    const u = PF.unitById(unitId);
    const totalInUnit = unitCounts[unitId] || items.length;
    return `<section class="nb-group">
      <header class="nb-head">
        <div>
          <a href="unit.html?u=${esc(unitId)}">${u ? esc(u.title) : esc(unitId)}</a>
          <small>${u ? esc(u.bookTitle) + ' · ' + esc(u.chapter) : ''}</small>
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
}

bookSel.addEventListener('change', paint);
searchInp.addEventListener('input', paint);

catChips.addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  activeCat = btn.dataset.cat;
  paint();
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
  const resolvedMap = PF.resolvedErrors();
  const rows = [['الكتاب', 'الوحدة', 'التصنيف', 'السؤال', 'اخترت', 'الصواب', 'السبب', 'الحالة', 'التاريخ']];
  entries().forEach((e) => {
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
  document.getElementById('nbMsg').textContent = 'صُدِّر الدفتر كملف CSV.';
});

let clearArmed = false;
let clearTimer = null;
document.getElementById('nbClear').addEventListener('click', (e) => {
  const btn = e.currentTarget;
  if (!entries().length) return;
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
  document.getElementById('nbMsg').textContent = 'مُسح دفتر الأخطاء.';
});

window.addEventListener('turjuman:prefs', () => {
  fillFilter();
  paint();
  if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals();
});

fillFilter();
paint();
if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals();
