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

function setGlossaryMsg(text, ok) {
  if (!msg) return;
  msg.textContent = text;
  msg.classList.toggle('is-ok', ok === true);
  msg.classList.toggle('is-err', ok === false);
}

function animatePaneEnter(el) {
  if (!el || !window.TURJUMAN_MOTION || !window.TURJUMAN_MOTION.canAnimate()) return;
  el.classList.remove('tm-pane-enter');
  void el.offsetWidth;
  el.classList.add('tm-pane-enter');
}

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
  const learning = all.filter((t) => PF.getTermStatus(t) === 'learning').length;
  const fresh = Math.max(0, all.length - mastered - learning);

  document.getElementById('termIntro').textContent = all.length
    ? `${arNum(all.length)} مصطلحاً محفوظاً · ${mastered ? `${arNum(mastered)} متقَن` : 'لم يُتقَن مصطلح بعد'} — كل مصطلح تقرّره في درس يُحفظ هنا مع مصدره وحالة مراجعته.`
    : 'لا مصطلحات محفوظة بعد — كل مصطلح تقرّره في درس أو تضيفه هنا يُحفظ مع مصدره وحالة مراجعته.';

  const masteryStrip = document.getElementById('termMasteryStrip');
  if (masteryStrip) {
    if (!all.length) {
      masteryStrip.innerHTML = '';
      masteryStrip.hidden = true;
    } else {
      const tot = all.length;
      const pM = Math.round((mastered / tot) * 100);
      const pL = Math.round((learning / tot) * 100);
      const pN = Math.max(0, 100 - pM - pL);
      masteryStrip.hidden = false;
      masteryStrip.innerHTML = `
        <div class="term-mastery-head">
          <span>توزيع الإتقان في القاموس</span>
          <div class="obs-acq-legend">
            <span><i class="dot-mastered"></i> متقَن: <strong class="${mastered ? '' : 'is-unmeasured'}">${mastered ? arNum(mastered) : '—'}</strong></span>
            <span><i class="dot-learning"></i> قيد التثبيت: <strong class="${learning ? '' : 'is-unmeasured'}">${learning ? arNum(learning) : '—'}</strong></span>
            <span><i class="dot-new"></i> جديد: <strong class="${fresh ? '' : 'is-unmeasured'}">${fresh ? arNum(fresh) : '—'}</strong></span>
          </div>
        </div>
        <div class="obs-stacked-bar" aria-hidden="true">
          ${mastered ? `<span class="seg-mastered" style="width:${pM}%"></span>` : ''}
          ${learning ? `<span class="seg-learning" style="width:${pL}%"></span>` : ''}
          ${fresh ? `<span class="seg-new" style="width:${pN}%"></span>` : ''}
        </div>`;
    }
  }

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
    recallHost.innerHTML = `<p class="recall-empty">لا توجد مصطلحات متاحة للتمرين وفق التصفية الحالية.</p>`;
    recallMeta.textContent = '';
    return;
  }
  if (recallPos >= recallQueue.length) {
    recallHost.innerHTML = `
      <strong class="recall-done-title">أتممت مراجعة ${arNum(recallQueue.length)} مصطلحاً ✓</strong>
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
    <span class="recall-domain">${esc(termDomain(t))}</span>
    <div class="recall-prompt" dir="ltr">${esc(t.en)}</div>
    ${recallFlipped ? `
      <div class="recall-answer">
        <strong>${esc(t.ar)}</strong>
        ${t.note ? `<span class="recall-note">${esc(t.note)}</span>` : ''}
      </div>
      <div class="recall-controls">
        <button class="btn btn-sm" type="button" data-rate="mastered">أتقنته ✓</button>
        <button class="btn btn-ghost btn-sm" type="button" data-rate="learning">يحتاج تثبيتاً</button>
      </div>
    ` : `
      <div class="recall-controls">
        <button class="btn btn-sm" id="recallFlipBtn" type="button">استرجعته ذهنياً — اكشف المقابل</button>
      </div>
      <p class="recall-kbd-hint">أو اضغط <kbd dir="ltr">Space</kbd> للكشف و<kbd dir="ltr">Esc</kbd> للإنهاء</p>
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
  if (!pool.length) {
    setGlossaryMsg('أضف مصطلحاً واحداً على الأقل ضمن التصفية الحالية لبدء التمرين.', false);
    return;
  }
  const priority = pool.filter((t) => PF.getTermStatus(t) !== 'mastered');
  recallQueue = priority.length ? priority : pool;
  recallPos = 0;
  recallFlipped = false;
  recallBox.hidden = false;
  setGlossaryMsg('', null);
  animatePaneEnter(recallBox);
  renderRecall();
});

function closeRecallBox() {
  if (recallBox.hidden) return;
  recallBox.hidden = true;
  const startBtn = document.getElementById('recallStartBtn');
  if (startBtn && typeof startBtn.focus === 'function') startBtn.focus({ preventScroll: true });
}

document.getElementById('recallCloseBtn').addEventListener('click', closeRecallBox);

document.addEventListener('keydown', (e) => {
  if (recallBox.hidden) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeRecallBox();
    return;
  }
  if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement && document.activeElement.tagName) || '')) return;
  if (e.code === 'Space' && !recallFlipped && recallPos < recallQueue.length) {
    e.preventDefault();
    recallFlipped = true;
    renderRecall();
  }
});

document.getElementById('termForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const en = document.getElementById('termEn');
  const ar = document.getElementById('termAr');
  const note = document.getElementById('termNote');
  const cat = document.getElementById('termCatInput');
  if (!en.value.trim() || !ar.value.trim()) return;
  const res = PF.addTerm({ en: en.value, ar: ar.value, note: note.value, category: cat.value });
  setGlossaryMsg(res.added ? 'أُضيف المصطلح إلى ذاكرتك.' : 'المصطلح موجود؛ حُدِّثت ملاحظته.', true);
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
  setGlossaryMsg('حُذف المصطلح.', true);
  fillFilters();
  paint();
});

document.getElementById('exportBtn').addEventListener('click', () => {
  const allTerms = PF.glossary();
  if (!allTerms.length) {
    setGlossaryMsg('لا توجد مصطلحات محفوظة لتصديرها بعد.', false);
    return;
  }
  const rows = [['English', 'Arabic', 'Note', 'Category', 'Status', 'Source']];
  allTerms.forEach((t) => {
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
  setGlossaryMsg('صُدِّر القاموس كملف CSV.', true);
});

const glossaryPane = document.getElementById('glossaryPane');
const clustersPane = document.getElementById('clustersPane');
const memoryPane = document.getElementById('memoryPane');
const modeTabs = document.getElementById('glossaryModeTabs');
const heroTitle = document.getElementById('glossaryHeroTitle');

const urlTab = new URLSearchParams(location.search).get('tab');
let activeTab = urlTab === 'memory' ? 'memory' : (urlTab === 'clusters' ? 'clusters' : 'glossary');
let tmQuery = '';
let tmFilter = 'all'; /* 'all' | 'revisions' | 'decisions' */

function switchTab(nextTab) {
  activeTab = nextTab === 'memory' ? 'memory' : (nextTab === 'clusters' ? 'clusters' : 'glossary');
  if (modeTabs) {
    modeTabs.querySelectorAll('[data-tab]').forEach((btn) => {
      const on = btn.dataset.tab === activeTab;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-selected', String(on));
      btn.setAttribute('tabindex', on ? '0' : '-1');
    });
  }
  if (glossaryPane) glossaryPane.hidden = activeTab !== 'glossary';
  if (clustersPane) clustersPane.hidden = activeTab !== 'clusters';
  if (memoryPane) memoryPane.hidden = activeTab !== 'memory';

  if (activeTab === 'memory') {
    if (heroTitle) heroTitle.textContent = 'ذاكرة الترجمة وتطور المحاولات الشخصية';
    renderMemoryVisualizer();
    animatePaneEnter(memoryPane);
  } else if (activeTab === 'clusters') {
    if (heroTitle) heroTitle.textContent = 'خريطة الحقول الدلالية وترابط المصطلحات';
    renderClusterMap();
    animatePaneEnter(clustersPane);
  } else {
    if (heroTitle) heroTitle.textContent = 'قاموسك الشخصي: ذاكرة قراراتك لا قوائم جاهزة';
    paint();
    animatePaneEnter(glossaryPane);
  }
}

function buildClusterGroups(terms) {
  const map = new Map();
  terms.forEach((t) => {
    const dom = termDomain(t);
    if (!map.has(dom)) {
      map.set(dom, { domain: dom, items: [], newCount: 0, learningCount: 0, masteredCount: 0, books: new Set() });
    }
    const g = map.get(dom);
    g.items.push(t);
    const st = PF.getTermStatus(t);
    if (st === 'mastered') g.masteredCount += 1;
    else if (st === 'learning') g.learningCount += 1;
    else g.newCount += 1;
    if (t.bookId) {
      const b = (window.BOOKS || []).find((x) => x.id === t.bookId);
      if (b) g.books.add(b.title);
    }
  });
  return Array.from(map.values()).sort((a, b) => b.items.length - a.items.length);
}

function renderClusterMap() {
  if (!clustersPane) return;
  const terms = PF.glossary();
  const groups = buildClusterGroups(terms);

  document.getElementById('termIntro').textContent = terms.length
    ? `${arNum(terms.length)} مصطلحاً موزّعة على ${arNum(groups.length)} حقلاً دلالياً — تتبّع إتقان كل حقل وابدأ مراجعته مباشرة.`
    : 'تتشكّل خريطة الحقول الدلالية تلقائياً عند حفظ مصطلحاتك من الدروس أو القاموس؛ وتظهر أدناه الحقول العلمية للمكتبة.';

  const domainAtlas = (() => {
    const dMap = new Map();
    (window.BOOKS || []).forEach((b) => {
      const dom = b.domain || 'عام';
      if (!dMap.has(dom)) dMap.set(dom, { domain: dom, books: [], unitCount: 0 });
      const d = dMap.get(dom);
      d.books.push(b);
      d.unitCount += (b.parts || []).reduce((acc, p) => acc + p.units.length, 0);
    });
    return Array.from(dMap.values());
  })();

  clustersPane.innerHTML = groups.length ? `
    <div class="tm-epistemic-banner">
      <strong>الحقول الدلالية المكتسبة:</strong>
      <span>يجمع هذا العرض مصطلحاتك المحفوظة حسب حقولها المعرفية لتكشف الفجوات بين الحفظ والإتقان عبر التخصصات.</span>
    </div>
    <div class="cl-grid">
      ${groups.map((g, gi) => {
        const tot = g.items.length;
        const mPct = Math.round((g.masteredCount / tot) * 100);
        const lPct = Math.round((g.learningCount / tot) * 100);
        const nPct = Math.max(0, 100 - mPct - lPct);
        const booksArr = Array.from(g.books);
        return `
          <article class="cl-card">
            <div class="cl-card-head">
              <div>
                <span class="cl-idx">${arNum(String(gi + 1).padStart(2, '0'))}</span>
                <h3>${esc(g.domain)}</h3>
              </div>
              <span class="cl-total">${arNum(tot)} ${tot === 1 ? 'مصطلح' : 'مصطلحات'}</span>
            </div>
            <div class="obs-stacked-bar" aria-hidden="true">
              ${g.masteredCount ? `<span class="seg-mastered" style="width:${mPct}%"></span>` : ''}
              ${g.learningCount ? `<span class="seg-learning" style="width:${lPct}%"></span>` : ''}
              ${g.newCount ? `<span class="seg-new" style="width:${nPct}%"></span>` : ''}
            </div>
            <div class="cl-metrics">
              <span>متقَن: <b class="${g.masteredCount ? '' : 'is-unmeasured'}">${g.masteredCount ? arNum(g.masteredCount) : '—'}</b></span>
              <span>تثبيت: <b class="${g.learningCount ? '' : 'is-unmeasured'}">${g.learningCount ? arNum(g.learningCount) : '—'}</b></span>
              <span>جديد: <b class="${g.newCount ? '' : 'is-unmeasured'}">${g.newCount ? arNum(g.newCount) : '—'}</b></span>
              <span>الإتقان: <b class="${mPct ? '' : 'is-unmeasured'}">${mPct ? `${arNum(mPct)}٪` : '—'}</b></span>
            </div>
            ${booksArr.length ? `<p class="cl-books">المراجع المرتبطة: ${esc(booksArr.slice(0, 3).join(' · '))}</p>` : ''}
            <ul class="cl-term-samples">
              ${g.items.slice(0, 4).map((t) => `
                <li><b dir="ltr">${esc(t.en)}</b><span>← ${esc(t.ar)}</span></li>
              `).join('')}
            </ul>
            <div class="cl-actions">
              <button class="btn btn-sm btn-ghost" type="button" data-cluster-filter="${esc(g.domain)}">تصفية القاموس بهذا المجال</button>
              <button class="btn btn-sm" type="button" data-cluster-recall="${esc(g.domain)}">استدعاء نشط للمجال</button>
            </div>
          </article>`;
      }).join('')}
    </div>
  ` : `
    <div class="tm-epistemic-banner">
      <strong>أطلس الحقول العلمية في المكتبة:</strong>
      <span>قاموسك الشخصي ما زال خالياً؛ أضف مصطلحات من الدروس أو التبويب الأول لتتحول هذه الحقول إلى خريطة إتقان شخصية.</span>
    </div>
    <div class="cl-grid">
      ${domainAtlas.map((d, di) => `
        <article class="cl-card">
          <div class="cl-card-head">
            <div>
              <span class="cl-idx">${arNum(String(di + 1).padStart(2, '0'))}</span>
              <h3>${esc(d.domain)}</h3>
            </div>
            <span class="cl-total">${arNum(d.books.length)} كتب · ${arNum(d.unitCount)} وحدة</span>
          </div>
          <p class="cl-books">أبرز المراجع: ${esc(d.books.slice(0, 3).map((b) => b.title).join(' · '))}</p>
          <div class="cl-actions">
            <a class="btn btn-sm btn-ghost" href="library.html">استكشف كتب الحقل ←</a>
          </div>
        </article>`).join('')}
    </div>
  `;

  clustersPane.querySelectorAll('[data-cluster-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dom = btn.dataset.clusterFilter;
      fillFilters();
      if (catFilter) catFilter.value = dom;
      switchTab('glossary');
    });
  });

  clustersPane.querySelectorAll('[data-cluster-recall]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dom = btn.dataset.clusterRecall;
      fillFilters();
      if (catFilter) catFilter.value = dom;
      switchTab('glossary');
      const startBtn = document.getElementById('recallStartBtn');
      if (startBtn) startBtn.click();
    });
  });
}

function renderDiffInline(prevText, nextText) {
  const tokens = PF.computeWordDiff(prevText, nextText);
  return tokens.map((tok) => {
    if (tok.type === 'del') return `<del class="diff-del">${esc(tok.text)}</del>`;
    if (tok.type === 'add') return `<ins class="diff-add">${esc(tok.text)}</ins>`;
    return `<span>${esc(tok.text)}</span>`;
  }).join(' ');
}

function renderMemoryVisualizer() {
  if (!memoryPane) return;
  const revs = PF.studioRevisions();
  const decs = PF.decisions();

  document.getElementById('termIntro').textContent = (revs.length || decs.length)
    ? `${revs.length ? `${arNum(revs.length)} مسودة مراجعة محفوظة` : 'لا مسودات مراجعة بعد'} · ${decs.length ? `${arNum(decs.length)} قراراً في البوصلة` : 'لا قرارات بوصلة بعد'} — سجل شخصي لتطور محاولاتك ومقارنتها بمحاولة جديدة.`
    : 'لا مسودات أو قرارات محفوظة بعد — تتشكّل ذاكرة الترجمة هنا عند الحفظ داخل مرسم الدرس أو بوصلة القرار.';

  const q = tmQuery.trim().toLowerCase();

  /* تجميع مسودات المرسم حسب (unitId, sentIdx) */
  const groupsMap = new Map();
  revs.forEach((rv) => {
    const key = `${rv.unitId}::${rv.sentIdx}`;
    if (!groupsMap.has(key)) groupsMap.set(key, []);
    groupsMap.get(key).push(rv);
  });

  const revGroups = Array.from(groupsMap.entries()).map(([key, items]) => {
    const sorted = [...items].sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
    const latest = sorted[0];
    const earliest = sorted[sorted.length - 1];
    const unit = PF.unitById(latest.unitId);
    return { key, items: sorted, latest, earliest, unit };
  }).filter((g) => {
    if (tmFilter === 'decisions') return false;
    if (!q) return true;
    const hay = [
      g.latest.sourceEn,
      g.unit ? g.unit.title : '',
      g.unit ? g.unit.bookTitle : '',
      ...g.items.map((x) => `${x.translation} ${x.rationale} ${x.strategy}`)
    ].join(' ').toLowerCase();
    return hay.includes(q);
  });

  const shownDecs = decs.filter((d) => {
    if (tmFilter === 'revisions') return false;
    if (!q) return true;
    const u = d.unitId ? PF.unitById(d.unitId) : null;
    const hay = [d.source, d.chosen, d.strategy, d.note, u ? u.title : ''].join(' ').toLowerCase();
    return hay.includes(q);
  });

  memoryPane.innerHTML = `
    <div class="tm-epistemic-banner">
      <strong>ملاحظة منهجية:</strong>
      <span>يعرض هذا السجل محاولاتك ومسوداتك الشخصية المحفوظة من مرسم الدرس وبوصلة القرار؛ وهي سجلات تدريب ومراجعة ذاتية ولا تُعدّ ترجمات مرجعية معتمدة مهنياً.</span>
    </div>

    <div class="lib-tools">
      <div class="lib-tools-row">
        <label class="search">
          <span>ابحث في ذاكرة الترجمة</span>
          <input id="tmSearchInput" type="search" value="${esc(tmQuery)}" placeholder="ابحث في النص الإنجليزي أو ترجماتك أو التعليل…">
        </label>
        <div class="lib-status-tabs" id="tmTypeTabs" role="group" aria-label="تصفية سجل الذاكرة">
          <button class="status-tab${tmFilter === 'all' ? ' is-on' : ''}" type="button" data-tmf="all">الكل</button>
          <button class="status-tab${tmFilter === 'revisions' ? ' is-on' : ''}" type="button" data-tmf="revisions">${revGroups.length ? `سجل المسودات (${arNum(revGroups.length)})` : 'سجل المسودات'}</button>
          <button class="status-tab${tmFilter === 'decisions' ? ' is-on' : ''}" type="button" data-tmf="decisions">${decs.length ? `قرارات البوصلة (${arNum(decs.length)})` : 'قرارات البوصلة'}</button>
        </div>
      </div>
    </div>

    ${revGroups.length ? `
      <div class="tm-section-head">
        <h2>تطور مسودات المرسم (${arNum(revGroups.length)} نص)</h2>
      </div>
      <div class="tm-groups">
        ${revGroups.map((g, gi) => {
          const allTerms = [];
          const seenTerm = new Set();
          g.items.forEach((it) => {
            (it.termsUsed || []).forEach((t) => {
              const k = `${t.en}::${t.ar}`;
              if (!seenTerm.has(k)) { seenTerm.add(k); allTerms.push(t); }
            });
          });
          return `
            <article class="tm-card" data-tm-group="${esc(g.key)}">
              <div class="tm-card-top">
                <div>
                  <span class="tm-card-tag">محاولة متدرّب محفوظة · ${arNum(g.items.length)} ${g.items.length === 1 ? 'إصدار' : 'إصدارات'}</span>
                  <p class="tm-source-en" dir="ltr">${esc(g.latest.sourceEn || 'نص من المرسم')}</p>
                </div>
                ${g.unit ? `<a class="btn btn-sm btn-ghost" href="unit.html?u=${esc(g.unit.id)}#trStudio">افتح في المرسم ←</a>` : ''}
              </div>
              <p class="tm-card-meta">${g.unit ? `${esc(g.unit.bookTitle)} · ${esc(g.unit.title)}` : 'وحدة محذوفة'}${g.latest.strategy ? ' · الاستراتيجية: ' + esc(g.latest.strategy) : ''}</p>
              ${allTerms.length ? `<p class="tm-terms-line">اختيارات المصطلح المستعملة: ${allTerms.map((t) => `<span dir="ltr" class="en-text">${esc(t.en)}</span> ← ${esc(t.ar)}`).join(' · ')}</p>` : ''}

              ${g.items.length > 1 ? `
                <div class="tm-evo-diff-box">
                  <span>الفارق الإجمالي بين أول مسودة وآخر إصدار:</span>
                  <div class="diff-line">${renderDiffInline(g.earliest.translation, g.latest.translation)}</div>
                </div>` : ''}

              <ol class="tm-rev-list">
                ${g.items.map((rv, rIdx) => {
                  const prevRv = g.items[rIdx + 1];
                  const dStr = rv.at ? new Date(rv.at).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
                  return `
                    <li class="tm-rev-row">
                      <div class="tm-rev-head">
                        <strong>الإصدار ${arNum(rv.versionNum || (g.items.length - rIdx))}</strong>
                        <span>${esc(dStr)}</span>
                        <button type="button" class="link-btn" data-tm-del-rev="${esc(rv.id)}">حذف</button>
                      </div>
                      <p class="tm-rev-txt">${esc(rv.translation)}</p>
                      ${rv.rationale ? `<p class="tm-rev-why"><b>التعليل:</b> ${esc(rv.rationale)}</p>` : ''}
                      ${prevRv ? `<div class="tm-rev-step-diff"><span>عن الإصدار ${arNum(prevRv.versionNum || (g.items.length - rIdx - 1))}:</span> ${renderDiffInline(prevRv.translation, rv.translation)}</div>` : ''}
                    </li>`;
                }).join('')}
              </ol>

              <div class="tm-reattempt-box">
                <label>
                  <span>جرّب صياغة جديدة الآن وقارنها مباشرةً بآخر إصدار لك:</span>
                  <div class="tm-reattempt-row">
                    <input type="text" class="tm-reattempt-inp" data-tm-idx="${gi}" placeholder="اكتب محاولة جديدة هنا للمقارنة الفورية…">
                    <button type="button" class="btn btn-sm" data-tm-save-new="${esc(g.key)}">حفظ كإصدار جديد</button>
                  </div>
                </label>
                <div class="tm-live-diff" id="tmLiveDiff-${gi}" hidden></div>
              </div>
            </article>`;
        }).join('')}
      </div>
    ` : ''}

    ${shownDecs.length ? `
      <div class="tm-section-head">
        <h2>قرارات بوصلة الترجمة (${arNum(shownDecs.length)})</h2>
      </div>
      <div class="tm-dec-grid">
        ${shownDecs.map((d) => {
          const u = d.unitId ? PF.unitById(d.unitId) : null;
          const b = !u && d.bookId ? (window.BOOKS || []).find((x) => x.id === d.bookId) : null;
          const backLink = u
            ? `<a class="tm-dec-link" href="unit.html?u=${esc(u.id)}#decisionMap">${esc(u.bookTitle)} · ${esc(u.title)} ←</a>`
            : b
              ? `<a class="tm-dec-link" href="book.html?b=${esc(b.id)}">${esc(b.title)} ←</a>`
              : '';
          return `
            <article class="tm-dec-card">
              <div class="tm-dec-top">
                <span class="tm-card-tag">قرار بوصلة الترجمة</span>
                <button type="button" class="link-btn" data-tm-del-dec="${esc(d.id)}">حذف</button>
              </div>
              <p class="tm-source-en" dir="ltr">${esc(d.source)}</p>
              <p class="tm-dec-chosen"><b>القرار المختار (مسار المتدرّب):</b> ${esc(d.chosen)}</p>
              ${d.strategy ? `<p class="tm-rev-why"><b>الاستراتيجية:</b> ${esc(d.strategy)}</p>` : ''}
              ${d.note ? `<p class="tm-rev-why"><b>ملاحظتك:</b> ${esc(d.note)}</p>` : ''}
              ${backLink}
            </article>`;
        }).join('')}
      </div>
    ` : ''}

    ${(!revGroups.length && !shownDecs.length) ? `
      <p class="empty">لا توجد محاولات أو قرارات محفوظة تطابق بحثك بعد. افتح أي درس واحفظ إصداراً في «مرسم الترجمة» أو قراراً في «بوصلة القرار» لتتشكّل ذاكرتك هنا.</p>
    ` : ''}
  `;

  const searchInp = document.getElementById('tmSearchInput');
  if (searchInp) {
    searchInp.addEventListener('input', () => {
      tmQuery = searchInp.value;
      const pos = searchInp.selectionStart;
      renderMemoryVisualizer();
      const restored = document.getElementById('tmSearchInput');
      if (restored) {
        restored.focus();
        try { restored.setSelectionRange(pos, pos); } catch (e) { /* تجاهل */ }
      }
    });
  }

  memoryPane.querySelectorAll('[data-tmf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      tmFilter = btn.dataset.tmf;
      renderMemoryVisualizer();
    });
  });

  memoryPane.querySelectorAll('[data-tm-del-rev]').forEach((btn) => {
    btn.addEventListener('click', () => {
      PF.removeStudioRevision(btn.dataset.tmDelRev);
      renderMemoryVisualizer();
    });
  });

  memoryPane.querySelectorAll('[data-tm-del-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      PF.removeDecision(btn.dataset.tmDelDec);
      renderMemoryVisualizer();
    });
  });

  memoryPane.querySelectorAll('.tm-reattempt-inp').forEach((inp) => {
    inp.addEventListener('input', () => {
      const idx = Number(inp.dataset.tmIdx);
      const group = revGroups[idx];
      const out = document.getElementById('tmLiveDiff-' + idx);
      if (!group || !out) return;
      const val = inp.value.trim();
      if (!val) {
        out.hidden = true;
        out.innerHTML = '';
        return;
      }
      out.hidden = false;
      out.innerHTML = `<span>الفارق عن آخر إصدار محفوظ:</span> <div class="diff-line">${renderDiffInline(group.latest.translation, val)}</div>`;
    });
  });

  memoryPane.querySelectorAll('[data-tm-save-new]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.tmSaveNew;
      const group = revGroups.find((g) => g.key === key);
      if (!group) return;
      const card = btn.closest('.tm-card');
      const inp = card ? card.querySelector('.tm-reattempt-inp') : null;
      const txt = inp ? inp.value.trim() : '';
      if (!txt) return;
      PF.saveStudioRevision({
        unitId: group.latest.unitId,
        sentIdx: group.latest.sentIdx,
        sourceEn: group.latest.sourceEn,
        translation: txt,
        rationale: 'مراجعة جديدة من ذاكرة الترجمة',
        termsUsed: group.latest.termsUsed || [],
        strategy: group.latest.strategy || ''
      });
      renderMemoryVisualizer();
    });
  });
}

if (modeTabs) {
  modeTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    switchTab(btn.dataset.tab);
  });
  modeTabs.addEventListener('keydown', (e) => {
    const btns = Array.from(modeTabs.querySelectorAll('[role="tab"]'));
    const cur = e.target.closest('[role="tab"]');
    if (!cur || !btns.length) return;
    const idx = btns.indexOf(cur);
    if (idx === -1) return;
    let nextIdx = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % btns.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + btns.length) % btns.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = btns.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      const target = btns[nextIdx];
      switchTab(target.dataset.tab);
      target.focus();
    }
  });
}

window.addEventListener('turjuman:prefs', () => {
  if (activeTab === 'memory') renderMemoryVisualizer();
  else if (activeTab === 'clusters') renderClusterMap();
  else paint();
  if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals();
});

fillFilters();
switchTab(activeTab);
if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals();

if (window.TURJUMAN_MOTION && typeof window.TURJUMAN_MOTION.revealElements === 'function') {
  window.TURJUMAN_MOTION.revealElements(
    document.querySelectorAll('.term-form, .lib-tools, .tm-epistemic-banner, .cl-grid'),
    { stagger: 40, maxDelay: 200 }
  );
}
