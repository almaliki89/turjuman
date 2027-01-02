const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arNum = (n) => (window.PF ? PF.arNum(n) : String(n).replace(/\d/g, (d) => AR_DIGITS[d]));
const AR = Array.from({ length: 20 }, (_, i) => arNum(i + 1));
const _params = new URLSearchParams(location.search);
const unitId = _params.get('u') || _params.get('id');
const stage = document.getElementById('stage');
const unitToolsDisc = document.getElementById('unitToolsDisclosure');
if (unitToolsDisc && window.innerWidth <= 720) unitToolsDisc.open = false;

let UNIT = null;
let answered = 0;
let correctCount = 0;

function stripTags(html) {
  return String(html || '').replace(/<[^>]+>/g, '');
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    /* التخزين قد يكون معطّلاً في وضع التصفح الخاص */
  }
}

const NOTEBOOK_KEY = () => 'mutarjim.notebook.' + UNIT.id;
const PROGRESS_KEY = () => 'mutarjim.progress.' + UNIT.id;
const PRACTICE_KEY = () => 'mutarjim.practice.' + UNIT.id;

function section(n, title, inner) {
  const name = label(n, title);
  const sub = name !== title ? `<small>${title}</small>` : '';
  const bmOn = window.PF && UNIT ? PF.isBookmarked(UNIT.id, n) : false;
  const idxNum = arNum(String(n).padStart(2, '0'));
  return `<section class="sub" id="sec-${n}" data-sec-idx="${n}" data-sec-title="${window.PF ? PF.esc(name) : name}" data-track>
    <div class="sub-head">
      <h3><span class="sec-folio-idx" aria-hidden="true">${idxNum}</span>${name}${sub}</h3>
      <div class="sub-tools">
        <button class="sub-tool-btn sec-bm-btn${bmOn ? ' is-on' : ''}" type="button" data-bm-sec="${n}" aria-pressed="${bmOn}">${bmOn ? '✓ علامة محفوظة' : 'حفظ علامة'}</button>
        <button class="sub-tool-btn sec-ann-btn" type="button" data-ann-sec="${n}">＋ حاشية</button>
      </div>
    </div>
    ${inner}
    <div class="sec-margin-host" data-sec-notes="${n}"></div>
  </section>`;
}

const PHASES = [
  { id: 'p1', name: 'ابدأ', hint: 'موقف يفتح السؤال', action: 'تأمّل النص المصدر والسؤال المفتاحي' },
  { id: 'p2', name: 'افهم', hint: 'الفكرة والقاعدة والتفصيل', action: 'استخلص المبدأ قبل النظر إلى البدائل' },
  { id: 'p3', name: 'قابل', hint: 'مقارنة ومبارزة وبوصلة', action: 'قارن الحرفي بالتواصلي وحدّد القرار' },
  { id: 'p4', name: 'طبّق', hint: 'مرسم الترجمة والاختبار', action: 'صُغ ترجمتك ثم تحقّق بالفهم' },
  { id: 'p5', name: 'ثبّت', hint: 'دفترك وبطاقاتك', action: 'راجع الأخطاء واسترجع الخلاصات' }
];

const BILINGUAL_MODES = [
  { id: 'stacked', label: 'متتابع', short: 'الكل متتابعاً' },
  { id: 'parallel', label: 'متوازي', short: 'جنباً إلى جنب' },
  { id: 'source', label: 'المصدر', short: 'تركيز إنجليزي' },
  { id: 'target', label: 'الترجمة', short: 'تركيز عربي' }
];

function findBookChapter(book) {
  if (!book || !Array.isArray(book.parts) || !UNIT) return null;
  for (let i = 0; i < book.parts.length; i++) {
    const p = book.parts[i];
    if (p && Array.isArray(p.units) && p.units.some((u) => typeof u === 'object' && u.id === UNIT.id)) {
      return { part: p, index: i };
    }
  }
  return null;
}

function planHtml() {
  return `<aside class="rs-rail" aria-label="دليل الدراسة ومراحل الدرس">
    <nav class="lesson-plan" aria-label="خطة الدرس">
      <div class="plan-title"><span>مراحل الدرس الخمس</span><span class="plan-kbd"><kbd dir="ltr">Alt+1–5</kbd></span></div>
      <ol>${PHASES.map((p, i) => `<li><a href="#${p.id}" data-phase="${p.id}"${i === 0 ? ' class="is-current" aria-current="location"' : ''}><div class="lesson-plan-top"><b>${AR[i]}</b> ${p.name}<span class="rs-phase-dot" aria-hidden="true"></span></div><span>${p.hint}</span></a></li>`).join('')}</ol>
    </nav>
    <div class="rs-rail-panel">
      <div class="rs-rail-progress" aria-hidden="true">
        <div class="rs-rail-progress-head">
          <span>تقدّم القراءة</span>
          <strong id="rsRailPct">بداية الدرس</strong>
        </div>
        <div class="rs-rail-bar"><span id="rsRailBarFill"></span></div>
      </div>
      <div class="rs-rail-stations" aria-label="محطات العمل داخل الدرس">
        <span class="rs-rail-label">محطات العمل</span>
        <a href="#sec-1">النص المصدر</a>
        <a href="#decisionMap">بوصلة القرار</a>
        <a href="#translationDuel">مبارزة الترجمات</a>
        <a href="#trStudio">مرسم الترجمة</a>
        <a href="#quiz">الاختبار التفاعلي</a>
        <a href="#sec-8">بطاقات التثبيت</a>
      </div>
      <button class="rs-rail-margin-btn" id="rsRailMarginBtn" type="button" aria-controls="marginDrawer">
        <span>الهوامش والعلامات</span>
        <b id="rsRailMarginCount">٠</b>
      </button>
    </div>
  </aside>`;
}

function phase(i, inner) {
  const p = PHASES[i];
  const nextP = PHASES[i + 1] || null;
  const phaseNum = arNum(String(i + 1).padStart(2, '0'));
  const backToSource = i === 1
    ? '<a class="rs-back-ref" href="#sec-1">العودة إلى النص المصدر ↑</a>'
    : '';
  const nextLink = nextP
    ? `<div class="rs-phase-next"><a href="#${nextP.id}">المرحلة التالية: <strong>${AR[i + 1]} · ${nextP.name}</strong> <span>— ${nextP.hint}</span> ←</a></div>`
    : `<div class="rs-phase-next rs-phase-done"><span>ختام الوحدة: راجع دفترك أو انتقل إلى الدرس التالي في أسفل الصفحة.</span></div>`;
  return `<section class="phase rs-phase rs-phase-${i + 1}" id="${p.id}" data-phase-idx="${i}">
    <header class="phase-head rs-phase-head">
      <div class="rs-phase-head-main">
        <span class="rs-phase-kicker">المرحلة ${phaseNum} من ٠٥</span>
        <h2><span class="pnum">${AR[i]}</span>${p.name}</h2>
        <p>${p.action || p.hint}</p>
      </div>
      <div class="rs-phase-head-side">
        <span class="rs-phase-state" data-phase-state="${p.id}">قيد الاستكشاف</span>
        ${backToSource}
      </div>
    </header>
    <div class="rs-phase-body">${inner}</div>
    ${nextLink}
  </section>`;
}

const METHOD = () => (window.BOOK_METHODS || {})[UNIT.bookId] || null;

function label(n, fallback) {
  const m = METHOD();
  return (m && m.labels && m.labels[n]) || fallback;
}

function methodStrip() {
  const m = METHOD();
  if (!m) return '';
  return `<details class="method-strip rs-method-strip">
    <summary>منهج الكتاب${m.tag ? ' · ' + m.tag : ''}</summary>
    <p class="method-approach">${m.approach}</p>
    <ol class="method-list">${m.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
    ${m.focus ? `<p class="method-focus">${m.focus}</p>` : ''}
  </details>`;
}

function hero(book) {
  const esc = window.PF ? PF.esc : (s) => String(s || '');
  const chapterHit = findBookChapter(book);
  const chapterLabel = chapterHit && chapterHit.part && chapterHit.part.title ? chapterHit.part.title : '';
  const unitNumStr = AR[UNIT.num - 1] || arNum(UNIT.num);
  const cp = (book && book.en ? book.en : 'Translation Studio') + ' · Unit ' + String(UNIT.num || 1).padStart(2, '0');
  const currentMode = document.documentElement.getAttribute('data-bilingual') || 'stacked';
  return `<section class="hero rs-opening">
    <div class="rs-opening-crumbs">
      <div class="rs-crumb-chain">
        ${book && book.id ? `<a href="book.html?b=${esc(book.id)}">${esc(book.title || 'الكتاب')}</a>` : `<span>${esc(book.title || 'المكتبة')}</span>`}
        ${chapterLabel ? `<span class="rs-crumb-sep" aria-hidden="true">/</span><span>${esc(chapterLabel)}</span>` : ''}
        <span class="rs-crumb-sep" aria-hidden="true">/</span><span class="rs-crumb-unit">الوحدة ${unitNumStr}</span>
      </div>
      <span class="hero-counterpoint" dir="ltr">${esc(cp)}</span>
    </div>
    <h1>${UNIT.title}</h1>
    <p class="lede">${UNIT.lede}</p>
    <ul class="meta rs-meta">
      <li>${UNIT.minutes}</li>
      <li>${UNIT.level}</li>
      <li>${UNIT.skill}</li>
    </ul>
    <div class="rs-opening-actions">
      <a class="btn rs-start-cta" href="#p1">ابدأ المرحلة الأولى ←</a>
      <a class="btn btn-ghost" href="#trStudio">انتقل إلى مرسم الترجمة</a>
    </div>
    <div class="rs-opening-bar" aria-label="أوضاع القراءة الثنائية">
      <div class="rs-mode-group" role="group" aria-label="نمط عرض النصوص الثنائية">
        <span class="rs-mode-label">نمط القراءة:</span>
        <div class="rs-mode-btns">
          ${BILINGUAL_MODES.map((m) => `<button class="rs-mode-btn${currentMode === m.id ? ' is-active' : ''}" type="button" data-bilingual-mode="${m.id}" aria-pressed="${currentMode === m.id}" title="${m.short}">${m.label}</button>`).join('')}
        </div>
      </div>
      <div class="rs-open-progress" aria-hidden="true">
        <span class="rs-open-progress-lbl" id="rsOpenPct">بداية الدرس</span>
        <div class="rs-open-progress-track"><span id="rsOpenBarFill"></span></div>
      </div>
    </div>
  </section>`;
}

function hookSection() {
  const h = UNIT.hook;
  return section(1, label(1, 'الخطّاف'), `
    <figure class="notice rs-source-plate">
      <div class="rs-plate-head">
        <span dir="ltr">EN · SOURCE PLATE</span>
        <span>النص المصدر للدراسة</span>
      </div>
      <div class="notice-en" dir="ltr">${h.en}</div>
      <figcaption>${h.caption}</figcaption>
    </figure>
    <p class="hook-bad">${h.bad}</p>
    <p>${h.reaction}</p>
    <details class="reveal">
      <summary>${h.revealTitle}</summary>
      <div class="reveal-body">
        ${h.reveal.map((p) => `<p>${p}</p>`).join('')}
        ${h.note ? `<p class="note">${h.note}</p>` : ''}
      </div>
    </details>`);
}

function ideaSection() {
  return section(2, label(2, 'الفكرة في خمسة أسطر'), `
    <ol class="ledger">${UNIT.idea.map((t) => `<li>${t}</li>`).join('')}</ol>`);
}

function rulesSection() {
  const r = UNIT.rules;
  return section(3, r.title, `
    <div class="rules rs-rules-ledger">
      ${r.items.map((it) => `
        <div class="rule ${it.soft ? '' : 'rule-b'}">
          <p class="rule-q">${it.q}</p>
          <p class="rule-a-txt">${it.a}</p>
        </div>`).join('')}
    </div>
    <p class="golden">${r.golden}</p>`);
}

function compareSection() {
  const c = UNIT.compare;
  const badLabel = c.badLabel || 'ترجمة حرفية';
  const goodLabel = c.goodLabel || 'ترجمة تواصلية';
  return section(4, c.title, `
    <p class="helper">${c.helper}</p>
    <div class="rs-mode-hint" aria-live="polite" id="rsModeHint"></div>
    <div class="examples" id="examples">
      ${c.items.map((ex, i) => {
        const same = ex.literal === ex.comm;
        return `<article class="ex" id="ex-${i}" tabindex="-1">
          <div class="rs-ex-source">
            <span class="rs-ex-lang" dir="ltr">EN · ${arNum(i + 1)}</span>
            <p class="ex-en" dir="ltr">${ex.en}</p>
          </div>
          <div class="ex-row">
            <div class="ex-item ${same ? 'ex-good' : 'ex-bad'}">
              <span>${same ? 'الحرفية هنا صحيحة ✓' : '✕ ' + badLabel}</span><span class="ex-txt">${ex.literal}</span>
            </div>
            <div class="ex-item ex-good">
              <span>${same ? '✓ المعنى نفسه' : '✓ ' + goodLabel}</span><span class="ex-txt">${ex.comm}</span>
            </div>
          </div>
          <p class="ex-why">${ex.why}</p>
          <div class="ex-actions">
            <button class="ex-toggle" type="button" data-ex="${i}" aria-expanded="false">لماذا؟</button>
            <button class="ex-save" type="button" data-ex="${i}">＋ إلى قاموسي</button>
          </div>
        </article>`;
      }).join('')}
    </div>
    ${duelShell()}
    ${decisionMapShell()}`);
}

/* ---------- مبارزة الترجمات | TRANSLATION DUEL ---------- */
function duelShell() {
  const items = (UNIT.compare && UNIT.compare.items) || [];
  const duelItems = items.filter((ex) => ex.literal && ex.comm && ex.literal !== ex.comm);
  if (!duelItems.length) return '';
  return `
    <section class="duel-box" id="translationDuel" aria-label="مبارزة الترجمات">
      <div class="duel-head">
        <div>
          <h4>مبارزة الترجمات</h4>
          <span class="duel-sub">TRANSLATION DUEL</span>
        </div>
        <div class="dm-tabs" id="duelRoundTabs">
          ${duelItems.map((_, idx) => `<button class="dm-tab${idx === 0 ? ' is-active' : ''}" type="button" data-duel-idx="${idx}">جولة ${arNum(idx + 1)}</button>`).join('')}
        </div>
      </div>
      <div class="duel-body" id="duelBody"></div>
    </section>`;
}

function wireTranslationDuel() {
  const host = document.getElementById('translationDuel');
  if (!host) return;
  const esc = window.PF ? PF.esc : (s) => String(s || '');
  const items = ((UNIT.compare && UNIT.compare.items) || []).filter((ex) => ex.literal && ex.comm && ex.literal !== ex.comm);
  if (!items.length) return;

  const badLabel = UNIT.compare.badLabel || 'ترجمة حرفية';
  const goodLabel = UNIT.compare.goodLabel || 'ترجمة تواصلية';

  let roundIdx = 0;
  let pickedSide = null; /* 'A' | 'B' */
  let flaggedTokens = new Set();
  let reasonText = '';
  let revealed = false;

  function renderRound() {
    const ex = items[roundIdx];
    const flip = roundIdx % 2 === 1;
    const varA = flip
      ? { id: 'A', text: ex.comm, isWinner: true, label: goodLabel }
      : { id: 'A', text: ex.literal, isWinner: false, label: badLabel };
    const varB = flip
      ? { id: 'B', text: ex.literal, isWinner: false, label: badLabel }
      : { id: 'B', text: ex.comm, isWinner: true, label: goodLabel };
    const variants = [varA, varB];

    const body = document.getElementById('duelBody');
    body.innerHTML = `
      <div class="duel-source" dir="ltr">${esc(ex.en)}</div>
      <p class="helper duel-helper">اضغط على أي لفظة ترى فيها مشكلة لتمييزها، ثم اختر الترجمة الأقوى، وعلّل اختيارك قبل الكشف.</p>
      <div class="duel-variants">
        ${variants.map((v, vi) => {
          const words = String(v.text).split(/\s+/);
          const stateCls = revealed
            ? (v.isWinner ? 'is-winner' : 'is-loser')
            : (pickedSide === v.id ? 'is-picked' : '');
          return `
            <article class="duel-card ${stateCls}">
              <div class="duel-card-head">
                <strong>النسخة ${vi === 0 ? 'الأولى' : 'الثانية'}</strong>
                ${revealed ? `<span class="duel-verdict-tag">${v.isWinner ? '✓ الأنسب (' + esc(v.label) + ')' : '✕ أضعف (' + esc(v.label) + ')'}</span>` : ''}
              </div>
              <div class="duel-tokens">
                ${words.map((w, wi) => {
                  const key = `${v.id}:${wi}`;
                  return `<button class="duel-tok${flaggedTokens.has(key) ? ' is-flagged' : ''}" type="button" data-tok="${key}">${esc(w)}</button>`;
                }).join('')}
              </div>
              <div class="duel-card-foot">
                <button class="btn btn-sm ${pickedSide === v.id ? '' : 'btn-ghost'}" type="button" data-pick="${v.id}">
                  ${pickedSide === v.id ? '✓ اخترتُ هذه الترجمة' : 'اختر بوصفها الأقوى'}
                </button>
              </div>
            </article>`;
        }).join('')}
      </div>
      <label class="field tr-field-tight">
        <span>علّل اختيارك في سطر (ما الفرق الجوهري بين النسختين؟)</span>
        <textarea class="duel-reason-input" id="duelReason" placeholder="مثال: النسخة الأخرى تنقل اللفظ حرفياً وتُخلّ بالتلازم…">${esc(reasonText)}</textarea>
      </label>
      <div class="duel-actions-row">
        <button class="btn btn-sm" id="duelRevealBtn" type="button">${revealed ? 'إعادة الجولة' : 'كشف التحليل التعليمي'}</button>
        <span class="draft-status">${flaggedTokens.size ? arNum(flaggedTokens.size) + ' موضعاً محدداً للمراجعة' : ''}</span>
      </div>
      ${revealed ? `
        <div class="duel-reveal">
          <strong>التعليل التعليمي:</strong> ${esc(ex.why)}
        </div>` : ''}
    `;

    body.querySelectorAll('.duel-tok').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.tok;
        if (flaggedTokens.has(k)) flaggedTokens.delete(k);
        else flaggedTokens.add(k);
        renderRound();
      });
    });

    body.querySelectorAll('[data-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pickedSide = btn.dataset.pick;
        renderRound();
      });
    });

    const reasonEl = document.getElementById('duelReason');
    reasonEl.addEventListener('input', () => { reasonText = reasonEl.value; });

    document.getElementById('duelRevealBtn').addEventListener('click', () => {
      if (revealed) {
        revealed = false;
        pickedSide = null;
        flaggedTokens = new Set();
        reasonText = '';
      } else {
        revealed = true;
      }
      renderRound();
    });
  }

  document.getElementById('duelRoundTabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.dm-tab');
    if (!tab) return;
    roundIdx = Number(tab.dataset.duelIdx);
    pickedSide = null;
    flaggedTokens = new Set();
    reasonText = '';
    revealed = false;
    host.querySelectorAll('#duelRoundTabs .dm-tab').forEach((t) => t.classList.toggle('is-active', t === tab));
    renderRound();
  });

  renderRound();
}

/* ---------- بوصلة القرار الترجمي V2 | TRANSLATION DECISION MAP ---------- */
function decisionMapShell() {
  const items = (UNIT.compare && UNIT.compare.items) || [];
  if (!items.length) return '';
  const compassSvg = (window.ATELIER && window.ATELIER.ICONS && window.ATELIER.ICONS.compass) || '';
  return `
    <section class="decision-map" id="decisionMap" aria-label="بوصلة القرار الترجمي">
      <div class="dm-head">
        <div class="dm-title-group">
          <span class="dm-icon" aria-hidden="true">${compassSvg}</span>
          <div>
            <h4>بوصلة القرار الترجمي</h4>
            <span class="dm-en-sub">TRANSLATION DECISION MAP</span>
          </div>
        </div>
        <button class="dm-predict-toggle" id="dmPredictBtn" type="button" aria-pressed="false">
          اختبر توقعك قبل الكشف
        </button>
      </div>
      <div class="dm-flow-bar" id="dmFlowBar" aria-label="مسار التحليل المتصل"></div>
      <div class="dm-tabs" id="dmTabs" role="tablist" aria-label="حالات التحليل">
        ${items.map((ex, i) => `
          <button class="dm-tab${i === 0 ? ' is-active' : ''}" type="button" role="tab" aria-selected="${i === 0}" data-dm-idx="${i}">
            الحالة ${arNum(i + 1)}
          </button>`).join('')}
      </div>
      <div class="dm-body" id="dmBody"></div>
      <div class="dm-history-box" id="dmHistoryBox"></div>
    </section>`;
}

function wireDecisionMap(book) {
  const host = document.getElementById('decisionMap');
  if (!host) return;
  const items = (UNIT.compare && UNIT.compare.items) || [];
  const badLabel = UNIT.compare.badLabel || 'ترجمة حرفية';
  const goodLabel = UNIT.compare.goodLabel || 'ترجمة تواصلية';
  const m = METHOD();
  const esc = window.PF ? PF.esc : (s) => String(s || '');

  const STEPS = [
    { key: 1, title: '١. النص المصدر' },
    { key: 2, title: '٢. تحليل السياق' },
    { key: 3, title: '٣. المشكلة اللغوية' },
    { key: 4, title: '٤. الاستراتيجيات' },
    { key: 5, title: '٥. البدائل' },
    { key: 6, title: '٦. القرار المختار' },
    { key: 7, title: '٧. التعليل والحفظ' }
  ];

  const availableStrategies = [];
  if (m && Array.isArray(m.steps)) m.steps.forEach((s) => availableStrategies.push(s));
  if (UNIT.rules && Array.isArray(UNIT.rules.items)) {
    UNIT.rules.items.forEach((it) => availableStrategies.push(stripTags(it.q) + ': ' + stripTags(it.a)));
  }
  if (!availableStrategies.length) availableStrategies.push(UNIT.skill);

  let activeIdx = 0;
  let activeStep = 7; /* افتراضياً يعرض المسار كاملاً، والنقر على عقدة يبرز مرحلتها */
  let predictMode = false;
  let revealed = true;
  let selectedStrategy = availableStrategies[0] || '';
  let userNote = '';

  function renderFlowBar() {
    document.getElementById('dmFlowBar').innerHTML = STEPS.map((st, idx) => `
      <button class="dm-step-node${activeStep === st.key ? ' is-on' : ''}" type="button" data-dm-step="${st.key}">
        ${esc(st.title)}
      </button>${idx < STEPS.length - 1 ? '<span class="dm-step-arrow" aria-hidden="true">←</span>' : ''}`
    ).join('');
  }

  function renderHistory() {
    const box = document.getElementById('dmHistoryBox');
    if (!window.PF) return;
    const all = PF.decisions();
    const forUnit = all.filter((d) => d.unitId === UNIT.id);
    const list = forUnit.length ? forUnit : all.slice(0, 3);
    box.innerHTML = `
      <div class="dm-history-head">
        <strong>سجل قراراتك الشخصية (${arNum(all.length)})</strong>
        <span>${forUnit.length ? arNum(forUnit.length) + ' في هذا الدرس' : 'آخر القرارات المحفوظة'}</span>
      </div>
      ${list.length ? `<div class="dm-history-list">
        ${list.map((d) => `
          <div class="dm-hist-item">
            <div class="dm-hist-item-top">
              <span dir="ltr">${esc(d.source)}</span>
              <button class="link-btn" type="button" data-del-dec="${esc(d.id)}">حذف</button>
            </div>
            <div><b>القرار:</b> ${esc(d.chosen)}${d.strategy ? ' · <b>الاستراتيجية:</b> ' + esc(d.strategy) : ''}</div>
            ${d.note ? `<div style="color:var(--muted);">ملاحظتك: ${esc(d.note)}</div>` : ''}
          </div>`).join('')}
      </div>` : '<p class="helper" style="margin:0;font-size:13px;">لم تحفظ قرارات بعد. اختر استراتيجية ثم احفظ القرار في الأسفل.</p>'}
    `;

    box.querySelectorAll('[data-del-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        PF.removeDecision(btn.dataset.delDec);
        renderHistory();
      });
    });
  }

  function renderCase() {
    renderFlowBar();
    const ex = items[activeIdx];
    const same = ex.literal === ex.comm;
    const body = document.getElementById('dmBody');
    const ruleRef = (UNIT.rules && UNIT.rules.items && UNIT.rules.items[activeIdx % UNIT.rules.items.length]) || null;

    const problemText = same
      ? 'تطابق وظيفي: الحرفية هنا تنقل المعنى والمصطلح المستقر دون إخلال بالسياق أو التركيب.'
      : (ruleRef ? `${stripTags(ruleRef.q)} — ${stripTags(ruleRef.a)}` : 'موضع قرار لغوي: النقل المباشر للألفاظ يُخلّ بالمعنى أو السجل أو التلازم.');

    const contextText = `${book.title || ''}${book.domain ? ' · ' + book.domain : ''} · ${UNIT.skill}`;
    const showVerdict = !predictMode || revealed;

    body.innerHTML = `
      <div class="dm-source-box">
        <span class="dm-node-label">١. النص المصدر</span>
        <p class="dm-source-en" dir="ltr">${esc(ex.en)}</p>
      </div>

      <div class="dm-grid">
        <div class="dm-node" style="${activeStep === 2 ? 'border-color:var(--accent);' : ''}">
          <span class="dm-node-label">٢. تحليل السياق وميدان النص</span>
          <p>${esc(contextText)}</p>
        </div>
        <div class="dm-node" style="${activeStep === 3 ? 'border-color:var(--accent);' : ''}">
          <span class="dm-node-label">٣. المشكلة اللغوية وموضع الاختبار</span>
          <p>${esc(problemText)}</p>
        </div>
      </div>

      <div class="dm-node" style="${activeStep === 4 ? 'border-color:var(--accent);' : ''}">
        <span class="dm-node-label">٤. الاستراتيجيات المتاحة (اختر ما تعتمده)</span>
        <div class="dm-strategies-pick">
          ${availableStrategies.slice(0, 3).map((st) => `
            <button class="dm-strat-btn${selectedStrategy === st ? ' is-picked' : ''}" type="button" data-strat="${esc(st)}">
              ${selectedStrategy === st ? '✓ ' : ''}${esc(st)}
            </button>`).join('')}
        </div>
      </div>

      <div class="dm-node" style="${activeStep === 5 || activeStep === 6 ? 'border-color:var(--accent);' : ''}">
        <span class="dm-node-label">٥–٦. البدائل المطروحة والقرار المختار</span>
        <div class="dm-options-grid">
          <div class="dm-option ${showVerdict ? (same ? 'is-chosen' : 'is-rejected') : ''}">
            <strong>${showVerdict ? (same ? '✓ الحرفية هنا صالحة' : '✕ خيار مستبعد (' + esc(badLabel) + ')') : 'البديل الأول'}</strong>
            <span>${esc(ex.literal)}</span>
          </div>
          <div class="dm-option ${showVerdict ? 'is-chosen' : ''}">
            <strong>${showVerdict ? '✓ القرار المختار (' + esc(goodLabel) + ')' : 'البديل الثاني'}</strong>
            <span>${esc(ex.comm)}</span>
          </div>
        </div>
      </div>

      ${showVerdict ? `
        <div class="dm-verdict-box" style="${activeStep === 7 ? 'border-color:var(--accent);' : ''}">
          <span class="dm-node-label">٧. التعليل الشخصي والحفظ في السجل</span>
          <p>${esc(ex.why)}</p>
          <textarea class="dm-note-box" id="dmUserNote" aria-label="تعليل أو ملاحظة قرار الترجمة" placeholder="أضف تعليلك أو ملاحظتك الخاصة قبل حفظ القرار…">${esc(userNote)}</textarea>
          <div class="dm-verdict-actions" style="margin-top:10px;">
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button class="btn btn-sm" type="button" id="dmSaveDecision">حفظ القرار في سجلي</button>
              <button class="ex-save" type="button" id="dmSaveTerm">＋ إلى قاموسي</button>
            </div>
            <span class="draft-status" id="dmSaveMsg"></span>
          </div>
        </div>
      ` : `
        <button class="dm-reveal-btn" type="button" id="dmRevealBtn">حدّد قرارك ذهنياً ثم اضغط لكشف الاختيار والتعليل</button>
      `}
    `;

    body.querySelectorAll('[data-strat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedStrategy = btn.dataset.strat;
        renderCase();
      });
    });

    const noteEl = document.getElementById('dmUserNote');
    if (noteEl) noteEl.addEventListener('input', () => { userNote = noteEl.value; });

    const revBtn = document.getElementById('dmRevealBtn');
    if (revBtn) {
      revBtn.addEventListener('click', () => {
        revealed = true;
        renderCase();
      });
    }

    const saveDecBtn = document.getElementById('dmSaveDecision');
    if (saveDecBtn && window.PF) {
      saveDecBtn.addEventListener('click', () => {
        PF.saveDecision({
          unitId: UNIT.id,
          bookId: UNIT.bookId,
          source: ex.en,
          problem: problemText,
          strategy: selectedStrategy,
          chosen: ex.comm,
          note: userNote
        });
        document.getElementById('dmSaveMsg').textContent = '✓ حُفظ القرار في سجلك الشخصي.';
        renderHistory();
      });
    }

    const saveBtn = document.getElementById('dmSaveTerm');
    if (saveBtn && window.PF) {
      saveBtn.addEventListener('click', () => {
        const res = PF.addTerm({ en: ex.en, ar: ex.comm, note: ex.why, bookId: UNIT.bookId, unitId: UNIT.id });
        saveBtn.textContent = res.added ? '✓ حُفظ في قاموسك' : 'موجود في قاموسك';
        saveBtn.classList.add('is-saved');
      });
    }
  }

  document.getElementById('dmFlowBar').addEventListener('click', (e) => {
    const stepBtn = e.target.closest('.dm-step-node');
    if (!stepBtn) return;
    activeStep = Number(stepBtn.dataset.dmStep);
    renderCase();
  });

  const dmTabsEl = document.getElementById('dmTabs');
  const activateDmTab = (tab) => {
    activeIdx = Number(tab.dataset.dmIdx);
    revealed = !predictMode;
    host.querySelectorAll('#dmTabs .dm-tab').forEach((t) => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    renderCase();
  };
  dmTabsEl.addEventListener('click', (e) => {
    const tab = e.target.closest('.dm-tab');
    if (!tab) return;
    activateDmTab(tab);
  });
  dmTabsEl.addEventListener('keydown', (e) => {
    const btns = Array.from(dmTabsEl.querySelectorAll('.dm-tab'));
    const cur = e.target.closest('.dm-tab');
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
      activateDmTab(btns[nextIdx]);
      btns[nextIdx].focus();
    }
  });

  document.getElementById('dmPredictBtn').addEventListener('click', (e) => {
    predictMode = !predictMode;
    revealed = !predictMode;
    e.currentTarget.setAttribute('aria-pressed', String(predictMode));
    e.currentTarget.textContent = predictMode ? 'وضع التوقع مفعّل (اضغط للإلغاء)' : 'اختبر توقعك قبل الكشف';
    renderCase();
  });

  renderCase();
  renderHistory();
}

/* ---------- مرسم الترجمة الثنائي التطبيقي | SPLIT TRANSLATION STUDIO ---------- */
function studioWorkspaceShell(book) {
  const esc = window.PF ? PF.esc : (s) => String(s || '');
  const p = UNIT.practice;
  const cmpItems = (UNIT.compare && UNIT.compare.items) || [];
  const sentences = [];
  if (p && p.task) {
    const taskEn = stripTags(p.task);
    const norm = (str) => String(str || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
    const matchedCmp = cmpItems.find((item) => norm(item.en) === norm(taskEn)) || null;
    sentences.push({
      en: taskEn,
      literal: matchedCmp ? matchedCmp.literal : 'قارن صياغتك الأولى بالنموذج المرجعي بعد الكتابة',
      comm: matchedCmp ? matchedCmp.comm : stripTags((p.model && p.model[0]) || ''),
      model: (p.model || []).map(stripTags).join(' — '),
      why: p.note ? stripTags(p.note) : (p.helper || ''),
      kind: 'مهمة التطبيق الرئيسية'
    });
  }
  cmpItems.forEach((ex, i) => {
    sentences.push({
      en: ex.en,
      literal: ex.literal,
      comm: ex.comm,
      model: ex.why,
      why: ex.why,
      kind: `جملة المقارنة ${arNum(i + 1)}`
    });
  });

  if (!sentences.length) return '';

  return `
    <section class="tr-studio" id="trStudio" aria-label="مرسم الترجمة التطبيقي">
      <div class="tr-studio-head">
        <div>
          <h4>مرسم الترجمة التطبيقي</h4>
          <span class="duel-sub">BILINGUAL TRANSLATION STUDIO</span>
        </div>
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <span class="tr-pair-tag" dir="ltr">EN → AR</span>
          <span class="draft-status" id="studioSaveStatus">${esc(book.title || '')} · ${esc(UNIT.skill)}</span>
        </div>
      </div>
      <div class="tr-studio-grid" id="trStudioGrid"></div>
      <div class="tr-compare-strip" id="trCompareStrip"></div>
      <div class="tr-evolution-box" id="trEvolutionBox"></div>
    </section>`;
}

function wireTranslationStudio(book) {
  const host = document.getElementById('trStudio');
  if (!host || !window.PF) return;
  const esc = PF.esc;
  const p = UNIT.practice;
  const cmpItems = (UNIT.compare && UNIT.compare.items) || [];
  const sentences = [];

  if (p && p.task) {
    const taskEn = stripTags(p.task);
    const norm = (str) => String(str || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
    const matchedCmp = cmpItems.find((item) => norm(item.en) === norm(taskEn)) || null;
    sentences.push({
      en: taskEn,
      literal: matchedCmp ? matchedCmp.literal : 'تجنّب النقل الحرفي وقارن صياغتك بالبديل التواصلي أدناه',
      comm: matchedCmp ? matchedCmp.comm : ((p.model && p.model[0]) ? stripTags(p.model[0]) : ''),
      model: (p.model || []).map(stripTags).join(' · '),
      why: p.note ? stripTags(p.note) : (p.helper || ''),
      kind: 'مهمة التطبيق الرئيسية'
    });
  }
  cmpItems.forEach((ex, i) => {
    sentences.push({
      en: ex.en,
      literal: ex.literal,
      comm: ex.comm,
      model: ex.why,
      why: ex.why,
      kind: `جملة المقارنة ${arNum(i + 1)}`
    });
  });
  if (!sentences.length) return;

  const draft = PF.studioDraft(UNIT.id);
  let activeSent = Math.min(draft.activePara || 0, sentences.length - 1);
  let activeInsight = 'meaning';
  let userDir = draft.dir === 'ltr' ? 'ltr' : 'rtl';
  let translationVal = draft.translation || '';
  let notesVal = draft.notes || '';
  let rationaleVal = '';

  const m = METHOD();
  const insightsData = {
    meaning: (UNIT.idea && UNIT.idea[0]) ? stripTags(UNIT.idea[0]) : UNIT.lede,
    grammar: (UNIT.rules && UNIT.rules.items && UNIT.rules.items[0]) ? `${stripTags(UNIT.rules.items[0].q)} — ${stripTags(UNIT.rules.items[0].a)}` : 'راجع قاعدة الدرس حول البنية والترتيب.',
    style: (UNIT.rules && UNIT.rules.golden) ? stripTags(UNIT.rules.golden) : UNIT.skill,
    strategy: (m && m.focus) ? m.focus : (m && m.approach ? m.approach : 'اعتمد المقارنة الوظيفية بين النصين.')
  };

  function countStats(txt) {
    const clean = txt.trim();
    const words = clean ? clean.split(/\s+/).length : 0;
    const chars = txt.length;
    return words ? `${arNum(words)} كلمة · ${arNum(chars)} حرفاً` : 'بانتظار الصياغة';
  }

  let statusTimer = 0;
  function flashStudioStatus(msg) {
    const stEl = document.getElementById('studioSaveStatus');
    if (!stEl) return;
    stEl.textContent = msg;
    stEl.classList.remove('is-saved');
    if (typeof stEl.offsetWidth === 'number') void stEl.offsetWidth;
    stEl.classList.add('is-saved');
    if (statusTimer) clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      stEl.classList.remove('is-saved');
    }, 1800);
  }

  function persistStudio() {
    PF.saveStudioDraft(UNIT.id, {
      translation: translationVal,
      notes: notesVal,
      activePara: activeSent,
      dir: userDir
    });
    flashStudioStatus('حُفظت مسودتك تلقائياً ✓');
  }

  function paintCompare() {
    const s = sentences[activeSent];
    document.getElementById('trCompareStrip').innerHTML = `
      <strong style="font-size:13px;color:var(--ink);">مقارنة المعالجات للنص المحدّد (المرجع التعليمي مقابل محاولة المتدرّب)</strong>
      <div class="tr-compare-cols">
        <div class="tr-cmp-cell">
          <strong>النص المصدر</strong>
          <p dir="ltr" style="font-family:var(--font-latin);">${esc(s.en)}</p>
        </div>
        <div class="tr-cmp-cell">
          <strong>الترجمة الحرفية / الأولى (مرجع الدرس)</strong>
          <p>${esc(s.literal)}</p>
        </div>
        <div class="tr-cmp-cell">
          <strong>المعالجة التواصلية (مرجع الدرس)</strong>
          <p>${esc(s.comm)}</p>
        </div>
        <div class="tr-cmp-cell">
          <strong>مسودتك الحالية في المرسم (غير معتمدة مهنياً)</strong>
          <p dir="${userDir}">${translationVal.trim() ? esc(translationVal) : '<span style="color:var(--muted);">اكتب في المحرر أعلاه للمقارنة المباشرة…</span>'}</p>
        </div>
      </div>
      ${s.model ? `<div class="tr-cmp-cell"><strong>البديل والتعليل المرجعي من الدرس</strong><p>${esc(s.model)}</p></div>` : ''}
    `;
  }

  function renderDiffTokens(prevText, nextText) {
    const tokens = PF.computeWordDiff(prevText, nextText);
    return tokens.map((tok) => {
      if (tok.type === 'del') return `<del class="diff-del">${esc(tok.text)}</del>`;
      if (tok.type === 'add') return `<ins class="diff-add">${esc(tok.text)}</ins>`;
      return `<span>${esc(tok.text)}</span>`;
    }).join(' ');
  }

  function paintEvolution() {
    const box = document.getElementById('trEvolutionBox');
    if (!box) return;
    const revs = PF.studioRevisions(UNIT.id, activeSent);
    box.innerHTML = `
      <div class="tr-evo-head">
        <div>
          <strong>سجل تطور الترجمة لهذه الجملة (${arNum(revs.length)})</strong>
          <span class="tr-evo-badge">مسودات متدرّب محفوظة · للمراجعة الذاتية وليست ترجمة مرجعية معتمدة</span>
        </div>
        <a href="glossary.html?tab=memory">كل ذاكرة الترجمة ←</a>
      </div>
      ${revs.length ? `
        <ol class="tr-evo-timeline">
          ${revs.map((rev, idx) => {
            const older = revs[idx + 1];
            const dateStr = rev.at ? new Date(rev.at).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
            return `
              <li class="tr-evo-item">
                <div class="tr-evo-meta">
                  <strong>الإصدار ${arNum(rev.versionNum || (revs.length - idx))}</strong>
                  <span>${esc(dateStr)}${rev.strategy ? ' · ' + esc(rev.strategy) : ''}</span>
                  <div class="tr-evo-btns">
                    <button type="button" class="sub-tool-btn" data-rev-restore="${esc(rev.id)}">استعادة إلى المحرر</button>
                    <button type="button" class="link-btn" data-rev-del="${esc(rev.id)}">حذف</button>
                  </div>
                </div>
                <p class="tr-evo-text">${esc(rev.translation)}</p>
                ${rev.rationale ? `<p class="tr-evo-rationale"><b>تعليل المراجعة:</b> ${esc(rev.rationale)}</p>` : ''}
                ${rev.termsUsed && rev.termsUsed.length ? `<p class="tr-evo-terms">المصطلحات المستحضرة: ${rev.termsUsed.map((t) => `<span dir="ltr" class="en-text">${esc(t.en)}</span> ← ${esc(t.ar)}`).join(' · ')}</p>` : ''}
                ${older ? `<div class="tr-evo-diff"><span>الفرق عن الإصدار ${arNum(older.versionNum || (revs.length - idx - 1))}:</span><div class="diff-line">${renderDiffTokens(older.translation, rev.translation)}</div></div>` : ''}
              </li>`;
          }).join('')}
        </ol>
      ` : '<p class="helper" style="margin:0;font-size:13px;">اكتب مسودتك في المحرر ثم اضغط «حفظ إصدار في السجل» لتتبّع تطور صياغتك ومقارنة الفروق بين المحاولات.</p>'}
    `;

    box.querySelectorAll('[data-rev-restore]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = revs.find((x) => x.id === btn.dataset.revRestore);
        if (!found) return;
        translationVal = found.translation;
        notesVal = found.rationale || notesVal;
        persistStudio();
        paintStudio();
      });
    });

    box.querySelectorAll('[data-rev-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        PF.removeStudioRevision(btn.dataset.revDel);
        paintEvolution();
      });
    });
  }

  function findGlossaryMatches(sourceText) {
    const terms = PF.glossary();
    if (!terms.length) return [];
    const STOP = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'your', 'have', 'was', 'were', 'are', 'but', 'not', 'she', 'her', 'his']);
    const tokens = String(sourceText || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 3 && !STOP.has(w));
    return terms.filter((t) => {
      const enLow = String(t.en || '').toLowerCase();
      if (t.unitId === UNIT.id) return true;
      return tokens.some((tok) => enLow.includes(tok));
    }).slice(0, 5);
  }

  function paintStudio(focusOpts) {
    const s = sentences[activeSent];
    const grid = document.getElementById('trStudioGrid');
    const matches = findGlossaryMatches(s.en);
    const insightOrder = ['meaning', 'grammar', 'style', 'strategy'];
    grid.innerHTML = `
      <div class="tr-pane tr-pane-source">
        <div class="tr-para-nav">
          <strong style="font-size:13px;color:var(--ink);">النص المصدر والسياق</strong>
          <div class="tr-para-dots">
            ${sentences.map((_, i) => `<button class="tr-para-btn${i === activeSent ? ' is-on' : ''}" type="button" data-sent="${i}">${arNum(i + 1)}</button>`).join('')}
          </div>
        </div>
        <div class="tr-source-card">
          <p class="tr-source-txt" dir="ltr">${esc(s.en)}</p>
          <span class="tr-source-meta">${esc(s.kind)} · ${esc(book.domain || 'ترجمة')} · ${esc(UNIT.level)}</span>
        </div>
        <div class="tr-insight-tabs" role="tablist" aria-label="مستويات تحليل الجملة">
          <button class="tr-insight-tab${activeInsight === 'meaning' ? ' is-on' : ''}" id="trInsightTab-meaning" type="button" role="tab" aria-selected="${activeInsight === 'meaning' ? 'true' : 'false'}" aria-controls="trInsightPanel" data-ins="meaning">الدلالة</button>
          <button class="tr-insight-tab${activeInsight === 'grammar' ? ' is-on' : ''}" id="trInsightTab-grammar" type="button" role="tab" aria-selected="${activeInsight === 'grammar' ? 'true' : 'false'}" aria-controls="trInsightPanel" data-ins="grammar">القواعد</button>
          <button class="tr-insight-tab${activeInsight === 'style' ? ' is-on' : ''}" id="trInsightTab-style" type="button" role="tab" aria-selected="${activeInsight === 'style' ? 'true' : 'false'}" aria-controls="trInsightPanel" data-ins="style">السجل والأسلوب</button>
          <button class="tr-insight-tab${activeInsight === 'strategy' ? ' is-on' : ''}" id="trInsightTab-strategy" type="button" role="tab" aria-selected="${activeInsight === 'strategy' ? 'true' : 'false'}" aria-controls="trInsightPanel" data-ins="strategy">الاستراتيجية</button>
        </div>
        <div class="tr-insight-panel" id="trInsightPanel" role="tabpanel" aria-labelledby="trInsightTab-${esc(activeInsight)}">${esc(insightsData[activeInsight])}</div>
        <div class="tr-glossary-box">
          <div class="tr-glossary-head">
            <span>الذاكرة المصطلحية السياقية</span>
            <a href="glossary.html" style="font-size:11.5px;text-decoration:none;">قاموسي ←</a>
          </div>
          ${matches.length ? `<div class="tr-glossary-list">
            ${matches.map((mItem) => `<button class="tr-glos-btn" type="button" data-insert-term="${esc(mItem.ar)}" title="انقر لإدراج المقابل في المحرر"><span dir="ltr">${esc(mItem.en)}</span> ← ${esc(mItem.ar)}</button>`).join('')}
          </div>` : '<span style="font-size:12px;color:var(--muted);">لا تطابقات في قاموسك لهذه الجملة بعد — احفظ قرارك من المحرر.</span>'}
        </div>
      </div>

      <div class="tr-pane">
        <div class="tr-editor-top">
          <strong style="font-size:13px;color:var(--ink);">محرر المترجم</strong>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="tr-counts" id="studioCounts">${countStats(translationVal)}</span>
            <button class="tr-para-btn" id="studioDirBtn" type="button">${userDir === 'rtl' ? 'عربي (RTL)' : 'إنجليزي (LTR)'}</button>
          </div>
        </div>
        <textarea id="studioEditorTa" aria-label="محرر الترجمة في مرسم الدرس" dir="${userDir}" rows="4" placeholder="صُغ ترجمتك هنا مع مراقبة السياق والأسلوب…">${esc(translationVal)}</textarea>
        <label class="field tr-field-tight">
          <span>ملاحظات المترجم الشخصية (سبب الاختيار أو الإشكال)</span>
          <textarea id="studioNotesTa" rows="2" placeholder="سجّل ملاحظتك حول التلازم أو الصياغة…">${esc(notesVal)}</textarea>
        </label>
        <label class="field tr-field-tight">
          <span>تعليل هذا الإصدار عند حفظه في سجل التطور (اختياري)</span>
          <input id="studioRationaleInput" type="text" value="${esc(rationaleVal)}" placeholder="مثال: عدّلت الفعل ليتسق مع التلازم العربي…">
        </label>
        <div class="tr-actions-row">
          <button class="btn btn-sm" id="studioSaveRevBtn" type="button">حفظ إصدار في السجل</button>
          <button class="btn btn-ghost btn-sm" id="studioSaveBtn" type="button">حفظ المسودة السريعة</button>
          <button class="btn btn-ghost btn-sm" id="studioToGlossaryBtn" type="button">＋ حفظ كقرار مصطلحي</button>
          <button class="btn btn-ghost btn-sm" id="studioToPortfolioBtn" type="button">＋ إلى ملف الأعمال</button>
          <a class="btn btn-ghost btn-sm" href="workbench.html?tool=qa&unit=${esc(UNIT.id)}">فحص الجودة (QA) ←</a>
          <a class="btn btn-ghost btn-sm" href="workbench.html?tool=diff&unit=${esc(UNIT.id)}">تحليل الفروق ←</a>
        </div>
      </div>
    `;

    grid.querySelectorAll('[data-sent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSent = Number(btn.dataset.sent);
        persistStudio();
        paintStudio({ sentIdx: activeSent });
      });
    });

    grid.querySelectorAll('[data-ins]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeInsight = btn.dataset.ins;
        paintStudio({ insightKey: activeInsight });
      });
      btn.addEventListener('keydown', (e) => {
        const idx = insightOrder.indexOf(btn.dataset.ins);
        if (idx === -1) return;
        let nextIdx = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % insightOrder.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + insightOrder.length) % insightOrder.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = insightOrder.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          activeInsight = insightOrder[nextIdx];
          paintStudio({ insightKey: activeInsight });
        }
      });
    });

    if (focusOpts && focusOpts.insightKey) {
      const targetTab = grid.querySelector(`[data-ins="${focusOpts.insightKey}"]`);
      const insPanel = grid.querySelector('#trInsightPanel');
      if (insPanel && window.TURJUMAN_MOTION && window.TURJUMAN_MOTION.canAnimate()) {
        insPanel.classList.add('om-insight-enter');
      }
      if (targetTab && typeof targetTab.focus === 'function') targetTab.focus({ preventScroll: true });
    } else if (focusOpts && typeof focusOpts.sentIdx === 'number') {
      const targetSent = grid.querySelector(`[data-sent="${focusOpts.sentIdx}"]`);
      if (window.TURJUMAN_MOTION && window.TURJUMAN_MOTION.canAnimate()) {
        grid.classList.remove('om-panel-enter');
        if (typeof grid.offsetWidth === 'number') void grid.offsetWidth;
        grid.classList.add('om-panel-enter');
      }
      if (targetSent && typeof targetSent.focus === 'function') targetSent.focus({ preventScroll: true });
    }

    grid.querySelectorAll('[data-insert-term]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.insertTerm || '';
        const sep = translationVal && !/\s$/.test(translationVal) ? ' ' : '';
        translationVal = translationVal + sep + val;
        const ta = document.getElementById('studioEditorTa');
        ta.value = translationVal;
        document.getElementById('studioCounts').textContent = countStats(translationVal);
        persistStudio();
        paintCompare();
        ta.focus();
      });
    });

    document.getElementById('studioDirBtn').addEventListener('click', () => {
      userDir = userDir === 'rtl' ? 'ltr' : 'rtl';
      persistStudio();
      paintStudio();
    });

    const edTa = document.getElementById('studioEditorTa');
    edTa.addEventListener('input', () => {
      translationVal = edTa.value;
      document.getElementById('studioCounts').textContent = countStats(translationVal);
      persistStudio();
      paintCompare();
    });

    const ntTa = document.getElementById('studioNotesTa');
    ntTa.addEventListener('input', () => {
      notesVal = ntTa.value;
      persistStudio();
    });

    const ratInp = document.getElementById('studioRationaleInput');
    ratInp.addEventListener('input', () => {
      rationaleVal = ratInp.value;
    });

    document.getElementById('studioSaveBtn').addEventListener('click', persistStudio);

    document.getElementById('studioSaveRevBtn').addEventListener('click', () => {
      if (!translationVal.trim()) {
        flashStudioStatus('اكتب ترجمتك أولاً لحفظ إصدار في السجل');
        const ta = document.getElementById('studioEditorTa');
        if (ta && typeof ta.focus === 'function') ta.focus();
        return;
      }
      const used = matches.filter((mt) => translationVal.includes(mt.ar)).map((mt) => ({ en: mt.en, ar: mt.ar }));
      const res = PF.saveStudioRevision({
        unitId: UNIT.id,
        sentIdx: activeSent,
        sourceEn: s.en,
        translation: translationVal.trim(),
        rationale: rationaleVal.trim() || notesVal.trim(),
        termsUsed: used,
        strategy: (m && m.tag) ? m.tag : UNIT.skill
      });
      rationaleVal = '';
      paintStudio();
      flashStudioStatus(`✓ حُفظ الإصدار ${arNum(res.versionNum)} في سجل التطور`);
    });

    document.getElementById('studioToGlossaryBtn').addEventListener('click', () => {
      if (!translationVal.trim()) {
        flashStudioStatus('اكتب ترجمتك أولاً لحفظ قرار مصطلحي');
        const ta = document.getElementById('studioEditorTa');
        if (ta && typeof ta.focus === 'function') ta.focus();
        return;
      }
      const res = PF.addTerm({
        en: s.en,
        ar: translationVal.trim(),
        note: notesVal.trim() || s.why,
        bookId: UNIT.bookId,
        unitId: UNIT.id
      });
      paintStudio();
      flashStudioStatus(res.added ? '✓ أُضيف المصطلح لقاموسك' : '✓ محدّث في قاموسك');
    });

    const pfBtn = document.getElementById('studioToPortfolioBtn');
    if (pfBtn) {
      pfBtn.addEventListener('click', () => {
        if (!translationVal.trim()) {
          flashStudioStatus('اكتب ترجمتك أولاً لإضافتها إلى ملف الأعمال');
          const ta = document.getElementById('studioEditorTa');
          if (ta && typeof ta.focus === 'function') ta.focus();
          return;
        }
        const revs = PF.studioRevisions(UNIT.id, activeSent).map((rv) => ({
          text: rv.translation,
          rationale: rv.rationale || '',
          at: rv.at
        }));
        PF.savePortfolioItem({
          title: `${UNIT.title} — مثال ${arNum(activeSent + 1)}`,
          domain: book.domain || 'ترجمة',
          unitId: UNIT.id,
          sourceText: s.en,
          drafts: revs.length ? revs : [{ text: translationVal.trim(), rationale: notesVal.trim(), at: new Date().toISOString() }],
          finalText: translationVal.trim(),
          decisions: matches.map((mt) => `${mt.en} ← ${mt.ar}`),
          reflection: notesVal.trim() || rationaleVal.trim()
        });
        flashStudioStatus('✓ أُضيفت دراسة الحالة إلى ملف الأعمال');
      });
    }

    paintCompare();
    paintEvolution();
  }

  paintStudio();
}

function practiceSection() {
  const p = UNIT.practice;
  const savedDrafts = loadJSON(PRACTICE_KEY(), []);
  return section(5, p.title, `
    ${p.task ? `<p class="task-en" dir="ltr">${p.task}</p>` : ''}
    <p class="helper">${p.helper}</p>
    ${p.fields.map((f, i) => `
      <label class="field">
        <span>${f.label}</span>
        <textarea data-practice-idx="${i}" rows="${f.rows || 2}" placeholder="${f.placeholder || 'اكتب هنا…'}">${window.PF ? PF.esc(savedDrafts[i] || '') : ''}</textarea>
      </label>`).join('')}
    <div class="practice-actions">
      <button class="btn" id="modelBtn" type="button">أظهر الترجمة النموذجية</button>
      <span class="draft-status" id="draftStatus">${savedDrafts.some(Boolean) ? 'مسودتك محفوظة محلياً' : ''}</span>
    </div>
    <div id="modelAnswer" class="model" hidden>
      ${p.model.map((line) => `<p>${line}</p>`).join('')}
      ${p.note ? `<p class="note">${p.note}</p>` : ''}
    </div>
    ${studioWorkspaceShell(window.BOOKS.find((b) => b.id === UNIT.bookId) || {})}`);
}

function quizSection() {
  return section(6, label(6, 'الاختبار'), `
    <p class="helper">${arNum(UNIT.quiz.length)} أسئلة، تغذية راجعة بعد كل اختيار. أخطاؤك تُسجَّل تلقائياً في دفترك.</p>
    <div id="quiz" class="quiz">
      ${UNIT.quiz.map((item, qi) => `
        <div class="q" data-q="${qi}">
          <p class="q-text">${arNum(qi + 1)}. ${item.q}</p>
          <ul class="opts">
            ${item.opts.map((o, oi) => `<li><button class="opt" type="button" data-q="${qi}" data-o="${oi}">${o}</button></li>`).join('')}
          </ul>
          <p class="q-why">${item.why}</p>
        </div>`).join('')}
    </div>
    <div id="quizResult" class="quiz-result" hidden></div>`);
}

function notebookSection() {
  return section(7, label(7, 'دفتر أخطائي'), `
    <div id="notebook" class="notebook"></div>
    <button class="btn btn-ghost btn-sm" id="clearNotebook" type="button">تفريغ دفتر هذه الوحدة</button>`);
}

function cardsSection() {
  return section(8, label(8, 'التثبيت'), `
    <div class="cards-toolbar">
      <span class="cards-toolbar-meta">${arNum(UNIT.cards.length)} بطاقات تثبيت — فعّل الاختبار الذاتي لإخفاء الخلاصات واختبار استرجاعك.</span>
      <button class="btn btn-ghost btn-sm" id="cardsSelfTestBtn" type="button" aria-pressed="false">اختبار ذاتي: إخفاء الخلاصة</button>
    </div>
    <div class="cards" id="unitCardsGrid">
      ${UNIT.cards.map((c, idx) => `<article class="card" data-card-idx="${idx}">
        <p class="card-label">${c.label}</p>
        <p class="card-q">${c.q}</p>
        <p class="card-a">${c.a}</p>
        <div class="card-foot-bar" hidden>
          <button class="sub-tool-btn card-reveal-btn" type="button" aria-expanded="false">اكشف الخلاصة</button>
        </div>
      </article>`).join('')}
    </div>`);
}

function wireCards() {
  const grid = document.getElementById('unitCardsGrid');
  const toggleBtn = document.getElementById('cardsSelfTestBtn');
  if (!grid || !toggleBtn) return;

  let selfTest = false;
  const syncCards = () => {
    grid.classList.toggle('is-self-test', selfTest);
    toggleBtn.setAttribute('aria-pressed', String(selfTest));
    toggleBtn.textContent = selfTest ? 'إظهار كل الخلاصات' : 'اختبار ذاتي: إخفاء الخلاصة';
    grid.querySelectorAll('.card').forEach((card) => {
      const foot = card.querySelector('.card-foot-bar');
      const revBtn = card.querySelector('.card-reveal-btn');
      if (foot) foot.hidden = !selfTest;
      if (!selfTest) {
        card.classList.remove('is-revealed');
        if (revBtn) {
          revBtn.setAttribute('aria-expanded', 'false');
          revBtn.textContent = 'اكشف الخلاصة';
        }
      }
    });
  };

  toggleBtn.addEventListener('click', () => {
    selfTest = !selfTest;
    syncCards();
  });

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.card-reveal-btn');
    if (!btn || !selfTest) return;
    const card = btn.closest('.card');
    if (!card) return;
    const open = card.classList.toggle('is-revealed');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'أخفِ للمراجعة' : 'اكشف الخلاصة';
  });
}

function navHtml(book) {
  const flat = book.parts.flatMap((p) => p.units).filter((u) => typeof u === 'object');
  const i = flat.findIndex((u) => u.id === UNIT.id);
  const prev = flat[i - 1];
  const next = flat[i + 1];
  return `<nav class="unit-nav" aria-label="التنقل بين وحدات الكتاب">
    ${prev ? `<a class="unit-link" href="unit.html?u=${prev.id}">→ ${prev.title}</a>` : '<span></span>'}
    <a class="unit-link is-current" href="book.html?b=${book.id}">${book.title}</a>
    ${next ? `<a class="unit-link" href="unit.html?u=${next.id}">${next.title} ←</a>` : '<span></span>'}
  </nav>`;
}

/* ---------- التفاعل ---------- */

function wireExamples() {
  const host = document.getElementById('examples');
  host.addEventListener('click', (e) => {
    const save = e.target.closest('.ex-save');
    if (save && window.PF) {
      const ex = UNIT.compare.items[Number(save.dataset.ex)];
      const res = PF.addTerm({ en: ex.en, ar: ex.comm, note: ex.why, bookId: UNIT.bookId, unitId: UNIT.id });
      save.textContent = res.added ? '✓ حُفظ في قاموسك' : 'موجود في قاموسك';
      save.classList.add('is-saved');
      return;
    }
    const btn = e.target.closest('.ex-toggle');
    if (!btn) return;
    const card = btn.closest('.ex');
    const open = card.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'إخفاء التحليل' : 'لماذا؟';
  });
}

function wirePracticeDrafts() {
  const fields = document.querySelectorAll('textarea[data-practice-idx]');
  const status = document.getElementById('draftStatus');
  fields.forEach((ta) => {
    ta.addEventListener('input', () => {
      const vals = Array.from(fields).map((el) => el.value);
      saveJSON(PRACTICE_KEY(), vals);
      if (status) status.textContent = vals.some((v) => v.trim()) ? 'حُفظت مسودتك محلياً' : '';
    });
  });
}

function renderNotebook() {
  const list = loadJSON(NOTEBOOK_KEY(), []);
  const host = document.getElementById('notebook');
  const clearBtn = document.getElementById('clearNotebook');

  if (!list.length) {
    host.className = 'notebook nb-empty';
    host.textContent = 'فارغ حتى الآن. كل خطأ تختاره في الاختبار يُسجَّل هنا مع سببه، لتعود إليه قبل المراجعة.';
    clearBtn.hidden = true;
    return;
  }

  clearBtn.hidden = false;
  host.className = 'notebook';
  const esc = window.PF ? PF.esc : (s) => String(s || '');
  host.innerHTML = list.map((n) => `<div class="nb-item">
      <b>${esc(n.q)}</b>
      <span>اخترت: ${esc(n.chosen)} — الصواب: ${esc(n.right)}<br>${esc(n.why)}</span>
    </div>`).join('');
}

function addToNotebook(entry) {
  const list = loadJSON(NOTEBOOK_KEY(), []);
  list.unshift({ ...entry, at: new Date().toISOString() });
  saveJSON(NOTEBOOK_KEY(), list.slice(0, 30));
  renderNotebook();
}

function updateResult() {
  const box = document.getElementById('quizResult');
  if (answered === 0) { box.hidden = true; return; }
  if (window.PF) PF.saveQuiz(UNIT.id, correctCount, answered, UNIT.quiz.length);
  box.hidden = false;
  if (answered < UNIT.quiz.length) {
    box.innerHTML = `أجبت عن <b>${arNum(answered)}</b> من ${arNum(UNIT.quiz.length)} — الصحيح حتى الآن: <b>${arNum(correctCount)}</b>.`;
    return;
  }
  const verdict =
    correctCount === UNIT.quiz.length ? 'ممتاز: القاعدة صارت عندك قراراً.' :
    correctCount >= 3 ? 'جيد. راجع الأخطاء في الدفتر ثم أعد الاختبار ذهنياً.' :
    'عد إلى قسم القاعدة قبل المتابعة؛ القرار أهم من الإجابة.';
  box.innerHTML = `نتيجتك: <b>${arNum(correctCount)} / ${arNum(UNIT.quiz.length)}</b>. ${verdict}`;
}

function wireQuiz() {
  const host = document.getElementById('quiz');
  host.addEventListener('click', (e) => {
    const btn = e.target.closest('.opt');
    if (!btn || btn.disabled) return;
    const qi = Number(btn.dataset.q);
    const oi = Number(btn.dataset.o);
    const item = UNIT.quiz[qi];
    const card = host.querySelector(`.q[data-q="${qi}"]`);
    if (card.classList.contains('answered')) return;

    card.classList.add('answered');
    card.querySelectorAll('.opt').forEach((b) => {
      b.disabled = true;
      const idx = Number(b.dataset.o);
      if (idx === item.answer) b.classList.add('correct');
      else if (idx === oi) b.classList.add('wrong');
    });

    answered += 1;
    if (oi === item.answer) {
      correctCount += 1;
    } else {
      addToNotebook({
        q: item.q.replace(/<[^>]+>/g, ''),
        chosen: item.opts[oi],
        right: item.opts[item.answer],
        why: item.why
      });
    }
    updateResult();
  });
}

function wireProgress() {
  const blocks = [...document.querySelectorAll('[data-track]')];
  const seen = new Set(loadJSON(PROGRESS_KEY(), []));
  const bar = document.getElementById('progressBar');
  const pctLabel = document.getElementById('studioPctRead');
  const phaseEls = PHASES.map((p) => document.getElementById(p.id)).filter(Boolean);
  const phaseLinks = document.querySelectorAll('.lesson-plan a[data-phase]');
  const planNav = document.querySelector('.lesson-plan');

  const syncVisitedPhases = () => {
    phaseLinks.forEach((a) => {
      const pid = a.dataset.phase;
      const pEl = pid ? document.getElementById(pid) : null;
      if (!pEl) return;
      const pBlocks = [...pEl.querySelectorAll('[data-track]')];
      const visited = pBlocks.length > 0 && pBlocks.every((blk) => seen.has(blocks.indexOf(blk)));
      const someVisited = pBlocks.some((blk) => seen.has(blocks.indexOf(blk)));
      a.classList.toggle('is-visited', visited);
      const stateEl = pEl.querySelector(`[data-phase-state="${pid}"]`);
      if (stateEl) {
        stateEl.textContent = visited ? '✓ مكتملة' : someVisited ? 'قيد القراءة' : 'جاهزة للدراسة';
        stateEl.classList.toggle('is-done', visited);
      }
    });
  };

  const setActivePhase = (pid) => {
    phaseLinks.forEach((a) => {
      const isOn = a.dataset.phase === pid;
      a.classList.toggle('is-current', isOn);
      if (isOn) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };

  // Explicit phase navigation must win over stale IntersectionObserver entries
  // generated by an earlier smooth-scroll animation.
  let explicitPhaseTarget = null;
  let explicitPhaseReleaseTimer = null;
  const navigateToPhase = (pid) => {
    const target = document.getElementById(pid);
    if (!target || !phaseEls.includes(target)) return false;

    explicitPhaseTarget = pid;
    if (explicitPhaseReleaseTimer) window.clearTimeout(explicitPhaseReleaseTimer);
    setActivePhase(pid);
    markEngaged();

    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    const rect = target.getBoundingClientRect();
    const marginTop = parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
    window.scrollTo(0, Math.max(0, window.scrollY + rect.top - marginTop));
    root.style.scrollBehavior = previousScrollBehavior;

    explicitPhaseReleaseTimer = window.setTimeout(() => {
      explicitPhaseTarget = null;
      explicitPhaseReleaseTimer = null;
    }, 1200);
    return true;
  };

  const paint = () => {
    const pct = blocks.length ? Math.round((seen.size / blocks.length) * 100) : 0;
    const statusTxt = pct === 0
      ? 'بداية الدرس'
      : pct >= 100
        ? 'اكتملت القراءة ✓'
        : `${arNum(pct)}٪ مقروء`;
    if (bar) bar.style.width = pct + '%';
    if (pctLabel) {
      pctLabel.classList.toggle('is-start', pct === 0);
      pctLabel.classList.toggle('is-complete', pct >= 100);
      pctLabel.textContent = statusTxt;
    }
    const railPct = document.getElementById('rsRailPct');
    const railFill = document.getElementById('rsRailBarFill');
    const openPct = document.getElementById('rsOpenPct');
    const openFill = document.getElementById('rsOpenBarFill');
    if (railPct) railPct.textContent = statusTxt;
    if (railFill) railFill.style.width = pct + '%';
    if (openPct) openPct.textContent = statusTxt;
    if (openFill) openFill.style.width = pct + '%';
    syncVisitedPhases();
    if (window.PF) PF.setPct(UNIT.id, pct);
  };
  paint();

  // Only start counting newly intersecting blocks once the learner engages (scrolls/jumps),
  // avoiding a misleading "١٣٪ مقروء" flash at scrollY=0 on tall desktop monitors.
  let userEngaged = seen.size > 0 || (typeof window !== 'undefined' && (window.scrollY || 0) > 16);
  const pendingVisible = new Set();

  const commitVisible = () => {
    let changed = false;
    pendingVisible.forEach((key) => {
      if (!seen.has(key)) {
        seen.add(key);
        changed = true;
      }
    });
    if (changed) {
      saveJSON(PROGRESS_KEY(), [...seen]);
      paint();
    }
  };

  const markEngaged = () => {
    if (userEngaged) return;
    userEngaged = true;
    commitVisible();
  };

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('scroll', markEngaged, { passive: true, once: true });
    window.addEventListener('hashchange', markEngaged, { once: true });
  }
  if (planNav && typeof planNav.addEventListener === 'function') {
    planNav.addEventListener('click', (ev) => {
      const link = ev.target.closest('a[data-phase]');
      if (!link) return;
      ev.preventDefault();
      navigateToPhase(link.dataset.phase);
    });
  }

  // Phase-to-phase links use the same deterministic navigation path.
  phaseEls.forEach((phaseEl) => {
    const nextLink = phaseEl.querySelector('.rs-phase-next a[href^="#p"]');
    if (!nextLink) return;
    nextLink.addEventListener('click', (ev) => {
      const pid = (nextLink.getAttribute('href') || '').slice(1);
      if (!document.getElementById(pid)) return;
      ev.preventDefault();
      navigateToPhase(pid);
    });
  });

  const io = new IntersectionObserver((entries) => {
    let changed = false;
    entries.forEach((entry) => {
      const key = blocks.indexOf(entry.target);
      if (key === -1) return;
      if (entry.isIntersecting) {
        pendingVisible.add(key);
        if (userEngaged && !seen.has(key)) {
          seen.add(key);
          changed = true;
        }
      } else {
        pendingVisible.delete(key);
      }
    });
    if (changed) {
      saveJSON(PROGRESS_KEY(), [...seen]);
      paint();
    }
  }, { threshold: 0.35 });

  blocks.forEach((b) => io.observe(b));

  const phaseIo = new IntersectionObserver((entries) => {
    if (explicitPhaseTarget) {
      const selectedEntry = entries.find((entry) =>
        entry.target.id === explicitPhaseTarget && entry.isIntersecting
      );
      if (selectedEntry) {
        setActivePhase(explicitPhaseTarget);
        explicitPhaseTarget = null;
        if (explicitPhaseReleaseTimer) {
          window.clearTimeout(explicitPhaseReleaseTimer);
          explicitPhaseReleaseTimer = null;
        }
      }
      // Ignore queued entries from the previous scroll until the requested
      // phase is observed. Manual scrolling resumes normal tracking.
      return;
    }
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      setActivePhase(entry.target.id);
    });
  }, { rootMargin: '-20% 0px -65% 0px' });
  phaseEls.forEach((el) => phaseIo.observe(el));

  document.addEventListener('keydown', (e) => {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement && document.activeElement.tagName) || '')) return;
    const idx = ['1', '2', '3', '4', '5'].indexOf(e.key);
    if (idx === -1 || !phaseEls[idx]) return;
    e.preventDefault();
    markEngaged();
    navigateToPhase(phaseEls[idx].id);
  });

  if (window.TURJUMAN_MOTION && typeof window.TURJUMAN_MOTION.onCleanup === 'function') {
    window.TURJUMAN_MOTION.onCleanup(() => {
      io.disconnect();
      phaseIo.disconnect();
    });
  }
}

function wireReadingAndFocusControls() {
  const fontScale = ['sm', 'md', 'lg', 'xl'];
  const leadingScale = ['tight', 'editorial', 'spacious'];
  const leadingNames = { tight: 'متقارب', editorial: 'أكاديمي', spacious: 'رحب' };
  const down = document.getElementById('unitFontDown');
  const up = document.getElementById('unitFontUp');
  const leadBtn = document.getElementById('unitLeadingBtn');
  const biBtn = document.getElementById('unitBilingualBtn');
  const focusBtn = document.getElementById('unitFocusBtn');

  const biLabels = { stacked: 'متتابع', parallel: 'متوازي', source: 'المصدر', target: 'الترجمة' };
  const biHints = {
    stacked: '',
    parallel: 'عرض متوازي: قارن الترجمة الحرفية والتواصلية جنباً إلى جنب مع النص المصدر.',
    source: 'وضع التركيز على المصدر: اقرأ النص الإنجليزي أولاً، ومرّر أو ركّز على المثال لمعاينة الترجمات العربية.',
    target: 'وضع التركيز على الترجمة: اقرأ الصياغة العربية أولاً، ومرّر أو ركّز على المثال لإظهار النص الإنجليزي كاملاً.'
  };
  const syncLabels = () => {
    if (!window.PF) return;
    const p = PF.prefs();
    const biMode = p.bilingualLayout || 'stacked';
    if (leadBtn) {
      const txt = `تباعد: ${leadingNames[p.lineHeight] || 'أكاديمي'}`;
      leadBtn.removeAttribute('aria-label');
      leadBtn.innerHTML = `${PF.esc(txt)}<span class="sr-only"> — تبديل تباعد الأسطر</span>`;
    }
    if (biBtn) {
      const txt = `عرض: ${biLabels[biMode] || 'متتابع'}`;
      biBtn.removeAttribute('aria-label');
      biBtn.innerHTML = `${PF.esc(txt)}<span class="sr-only"> — تبديل عرض النصوص الثنائية</span>`;
    }
    document.querySelectorAll('[data-bilingual-mode]').forEach((btn) => {
      const on = btn.dataset.bilingualMode === biMode;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    const modeHint = document.getElementById('rsModeHint');
    if (modeHint) {
      const msg = biHints[biMode] || '';
      modeHint.textContent = msg;
      modeHint.hidden = !msg;
    }
  };
  syncLabels();
  window.addEventListener('turjuman:prefs', syncLabels);

  document.querySelectorAll('[data-bilingual-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!window.PF) return;
      PF.setPrefs({ bilingualLayout: btn.dataset.bilingualMode || 'stacked' });
    });
  });

  if (down && window.PF) {
    down.addEventListener('click', () => {
      const idx = fontScale.indexOf(PF.prefs().fontSize || 'md');
      if (idx > 0) PF.setPrefs({ fontSize: fontScale[idx - 1] });
    });
  }
  if (up && window.PF) {
    up.addEventListener('click', () => {
      const idx = fontScale.indexOf(PF.prefs().fontSize || 'md');
      if (idx < fontScale.length - 1) PF.setPrefs({ fontSize: fontScale[idx + 1] });
    });
  }
  if (leadBtn && window.PF) {
    leadBtn.addEventListener('click', () => {
      const cur = PF.prefs().lineHeight || 'editorial';
      const next = leadingScale[(leadingScale.indexOf(cur) + 1) % leadingScale.length];
      PF.setPrefs({ lineHeight: next });
    });
  }
  if (biBtn && window.PF) {
    biBtn.addEventListener('click', () => {
      const cur = PF.prefs().bilingualLayout || 'stacked';
      PF.setPrefs({ bilingualLayout: cur === 'parallel' ? 'stacked' : 'parallel' });
    });
  }
  if (focusBtn && window.ATELIER) {
    focusBtn.addEventListener('click', () => {
      const next = !document.documentElement.classList.contains('focus-mode');
      ATELIER.setFocusMode(next);
      focusBtn.setAttribute('aria-pressed', String(next));
      const ft = document.getElementById('focusBarTitle');
      if (ft && UNIT) ft.textContent = `وضع التركيز · ${UNIT.title}`;
      if (next && unitToolsDisc && window.innerWidth <= 720) unitToolsDisc.open = false;
    });
  }
}

/* ---------- غرفة القراءة الأكاديمية: العلامات والحواشي والتظليل ---------- */
function applySectionHighlight(secEl, quote, annId) {
  if (!secEl || !quote || quote.length < 3) return;
  const walker = document.createTreeWalker(secEl, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest('.sec-margin-host, .sub-head, button, textarea, input, select, mark, script, style')) {
        return NodeFilter.FILTER_REJECT;
      }
      return node.nodeValue && node.nodeValue.includes(quote)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_SKIP;
    }
  });
  const textNode = walker.nextNode();
  if (!textNode) return;
  const idx = textNode.nodeValue.indexOf(quote);
  if (idx === -1) return;
  const range = document.createRange();
  range.setStart(textNode, idx);
  range.setEnd(textNode, idx + quote.length);
  const mark = document.createElement('mark');
  mark.className = 'manuscript-hl';
  mark.dataset.annId = annId;
  try {
    range.surroundContents(mark);
  } catch (e) {
    /* تجاهل إذا تقاطع التحديد مع حدود وسوم متعددة */
  }
}

function wireManuscriptReadingRoom() {
  if (!window.PF || !UNIT) return;
  const esc = PF.esc;
  const marginBtn = document.getElementById('unitMarginBtn');
  const drawer = document.getElementById('marginDrawer');
  const pop = document.getElementById('selPopover');
  const popBtn = document.getElementById('selHighlightBtn');
  let openComposerSec = null;
  let prefillQuote = '';
  let pendingSelection = null;

  const marginBackdrop = document.getElementById('marginBackdrop');
  let activeDrawerTab = 'margins'; /* 'margins' | 'context' */
  let savedDrawerBgAttrs = null;
  let savedDrawerScrollLock = null;
  let drawerLiveMsg = '';

  function getDrawerFocusable() {
    if (!drawer || drawer.hidden) return [];
    const nodes = Array.from(drawer.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    ));
    return nodes.filter((el) => {
      if (el.hidden || (el.hasAttribute && el.hasAttribute('hidden'))) return false;
      if (typeof window.getComputedStyle === 'function') {
        const cs = window.getComputedStyle(el);
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
      }
      return true;
    });
  }

  function applyMarginDrawerIsolation() {
    const targets = [];
    const workspace = drawer.parentElement;
    if (workspace) {
      Array.from(workspace.children).forEach((el) => {
        if (el !== drawer && el !== marginBackdrop && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE') {
          targets.push(el);
        }
      });
      const shell = workspace.parentElement;
      if (shell) {
        Array.from(shell.children).forEach((el) => {
          if (el !== workspace && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE') {
            targets.push(el);
          }
        });
        Array.from(document.body.children).forEach((el) => {
          if (el !== shell && el !== drawer && el !== marginBackdrop && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE') {
            targets.push(el);
          }
        });
      }
    }
    savedDrawerBgAttrs = targets.map((el) => ({
      el,
      hadInert: el.hasAttribute ? el.hasAttribute('inert') : false,
      inertProp: !!el.inert,
      hadAriaHidden: el.hasAttribute ? el.hasAttribute('aria-hidden') : false,
      ariaHiddenVal: el.getAttribute ? el.getAttribute('aria-hidden') : null
    }));
    targets.forEach((el) => {
      el.inert = true;
      if (el.setAttribute) {
        el.setAttribute('inert', '');
        el.setAttribute('aria-hidden', 'true');
      }
    });

    const docEl = document.documentElement;
    const bodyEl = document.body;
    savedDrawerScrollLock = {
      docOverflow: docEl && docEl.style ? docEl.style.overflow || '' : '',
      docOverscroll: docEl && docEl.style ? docEl.style.overscrollBehavior || '' : '',
      bodyOverflow: bodyEl && bodyEl.style ? bodyEl.style.overflow || '' : '',
      bodyPaddingRight: bodyEl && bodyEl.style ? bodyEl.style.paddingRight || '' : ''
    };
    if (docEl && docEl.style) {
      const scrollbarW = (typeof window.innerWidth === 'number' && typeof docEl.clientWidth === 'number')
        ? Math.max(0, window.innerWidth - docEl.clientWidth)
        : 0;
      docEl.style.overflow = 'hidden';
      docEl.style.overscrollBehavior = 'contain';
      if (bodyEl && bodyEl.style) {
        bodyEl.style.overflow = 'hidden';
        if (scrollbarW > 0) bodyEl.style.paddingRight = `${scrollbarW}px`;
      }
    }
  }

  function restoreMarginDrawerIsolation() {
    if (savedDrawerBgAttrs) {
      savedDrawerBgAttrs.forEach((s) => {
        s.el.inert = s.inertProp;
        if (s.el.setAttribute && s.el.removeAttribute) {
          if (!s.hadInert) s.el.removeAttribute('inert');
          else s.el.setAttribute('inert', '');
          if (s.hadAriaHidden && s.ariaHiddenVal !== null) s.el.setAttribute('aria-hidden', s.ariaHiddenVal);
          else s.el.removeAttribute('aria-hidden');
        }
      });
      savedDrawerBgAttrs = null;
    }
    if (savedDrawerScrollLock) {
      if (document.documentElement && document.documentElement.style) {
        document.documentElement.style.overflow = savedDrawerScrollLock.docOverflow;
        document.documentElement.style.overscrollBehavior = savedDrawerScrollLock.docOverscroll;
      }
      if (document.body && document.body.style) {
        document.body.style.overflow = savedDrawerScrollLock.bodyOverflow;
        document.body.style.paddingRight = savedDrawerScrollLock.bodyPaddingRight;
      }
      savedDrawerScrollLock = null;
    }
  }

  function setDrawerOpen(open, opts = {}) {
    if (!drawer || !marginBtn) return;
    const wasOpen = !drawer.hidden;
    const restoreFocus = opts.restoreFocus !== false;
    drawer.hidden = !open;
    if (marginBackdrop) marginBackdrop.hidden = !open;
    marginBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      if (unitToolsDisc && window.innerWidth <= 720) unitToolsDisc.open = false;
      drawerLiveMsg = '';
      if (!wasOpen) applyMarginDrawerIsolation();
      renderMarginDrawer();
      const closeBtn = document.getElementById('closeMarginDrawer');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    } else if (wasOpen) {
      restoreMarginDrawerIsolation();
      if (restoreFocus) {
        const toolsHidden = unitToolsDisc && !unitToolsDisc.open && unitToolsDisc.contains(marginBtn);
        const canFocusMargin = !toolsHidden && marginBtn.getBoundingClientRect().height > 0;
        if (canFocusMargin) {
          marginBtn.focus({ preventScroll: true });
        } else if (unitToolsDisc) {
          const sum = unitToolsDisc.querySelector('summary');
          if (sum) sum.focus({ preventScroll: true });
        }
      }
    }
  }

  function escapeAttrSelector(val) {
    const str = String(val);
    return (typeof CSS !== 'undefined' && typeof CSS.escape === 'function')
      ? CSS.escape(str)
      : str.replace(/["\\]/g, '\\$&');
  }

  function renderMarginDrawer() {
    if (!drawer || !marginBtn) return;
    const bms = PF.bookmarks(UNIT.id);
    const anns = PF.annotations(UNIT.id);
    const unitTerms = PF.glossary().filter((t) => t.unitId === UNIT.id);
    const unitErrors = PF.notebookAll().filter((e) => e.unitId === UNIT.id);
    const total = bms.length + anns.length;
    const ctxTotal = unitTerms.length + unitErrors.length;
    marginBtn.textContent = total ? `الهوامش والعلامات (${arNum(total)})` : 'الهوامش والعلامات';

    const marginsHtml = `
      <div class="margin-group" data-margin-group="bookmarks">
        <h4>العلامات المرجعية المحفوظة (${arNum(bms.length)})</h4>
        ${bms.length ? bms.map((bm) => `
          <div class="margin-card" data-bm-card="${bm.sectionIdx}">
            <div class="margin-card-top">
              <a href="#sec-${bm.sectionIdx}" data-jump-sec="${bm.sectionIdx}">${esc(bm.sectionTitle || 'القسم ' + arNum(bm.sectionIdx))}</a>
              <button type="button" class="link-btn" data-del-bm="${bm.sectionIdx}">إزالة</button>
            </div>
            ${bm.snippet ? `<p>${esc(bm.snippet)}</p>` : ''}
          </div>`).join('') : '<p class="margin-empty">استخدم «حفظ علامة» عند أي قسم للرجوع السريع إليه.</p>'}
      </div>
      <div class="margin-group" data-margin-group="annotations">
        <h4>الحواشي والتظليلات الشخصية (${arNum(anns.length)})</h4>
        ${anns.length ? anns.map((an) => `
          <div class="margin-card" data-ann-card="${esc(an.id)}">
            <div class="margin-card-top">
              <a href="#sec-${an.sectionIdx}" data-jump-sec="${an.sectionIdx}">${esc(an.tag || 'ملاحظة')} · ${esc(an.sectionTitle)}</a>
              <button type="button" class="link-btn" data-del-ann="${esc(an.id)}">حذف</button>
            </div>
            ${an.quote ? `<blockquote class="margin-quote">${esc(an.quote)}</blockquote>` : ''}
            ${an.note ? `<p>${esc(an.note)}</p>` : ''}
          </div>`).join('') : '<p class="margin-empty">ظلّل أي عبارة في الدرس أو اضغط «＋ حاشية» لتدوين ملاحظاتك الأكاديمية.</p>'}
      </div>`;

    const contextHtml = `
      <div class="margin-group" data-margin-group="terms">
        <div class="margin-group-head">
          <h4>مصطلحات هذا الدرس (${arNum(unitTerms.length)})</h4>
          <a class="margin-group-link" href="glossary.html">كل القاموس ←</a>
        </div>
        ${unitTerms.length ? unitTerms.map((t) => `
          <div class="margin-card">
            <div class="margin-card-top">
              <b dir="ltr" class="en-text">${esc(t.en)}</b>
              <span class="margin-ctx-tag">${esc(PF.getTermStatus(t) === 'mastered' ? 'متقَن' : PF.getTermStatus(t) === 'learning' ? 'قيد التثبيت' : 'جديد')}</span>
            </div>
            <p>${esc(t.ar)}</p>
          </div>`).join('') : '<p class="margin-empty">لم تحفظ مصطلحات مرتبطة بهذا الدرس بعد. ستظهر اختياراتك المصطلحية هنا فور حفظها.</p>'}
      </div>
      <div class="margin-group" data-margin-group="errors">
        <div class="margin-group-head">
          <h4>أخطاء مسجّلة في هذا الدرس (${arNum(unitErrors.length)})</h4>
          <a class="margin-group-link" href="notebook.html">مختبر الأخطاء ←</a>
        </div>
        ${unitErrors.length ? unitErrors.map((err) => `
          <div class="margin-card">
            <div class="margin-card-top">
              <strong>${esc(err.q || 'سؤال اختبار')}</strong>
            </div>
            <p class="margin-err-line"><span>اختيارك:</span> ${esc(err.chosen || '—')}</p>
            <p class="margin-ok-line"><span>الصواب:</span> ${esc(err.right || '—')}</p>
          </div>`).join('') : '<p class="margin-empty">لا أخطاء مسجّلة لهذا الدرس حتى الآن.</p>'}
      </div>`;

    const isMargins = activeDrawerTab === 'margins';
    drawer.innerHTML = `
      <div class="margin-drawer-head">
        <div>
          <strong id="marginDrawerTitle">مكتب الهوامش والسياق</strong>
          <small id="marginDrawerCounts">${arNum(bms.length)} علامة · ${arNum(anns.length)} حاشية · ${arNum(unitTerms.length)} مصطلح</small>
        </div>
        <button class="studio-ctrl-btn" type="button" id="closeMarginDrawer">إغلاق</button>
      </div>
      <div class="margin-drawer-tabs" role="tablist" aria-label="أقسام مكتب الهوامش">
        <button type="button" role="tab" id="marginTab-margins" aria-controls="marginPanel-margins" class="margin-tab-btn${isMargins ? ' is-on' : ''}" aria-selected="${isMargins ? 'true' : 'false'}" tabindex="${isMargins ? '0' : '-1'}" data-drawer-tab="margins">
          الهوامش والعلامات${total ? ` (${arNum(total)})` : ''}
        </button>
        <button type="button" role="tab" id="marginTab-context" aria-controls="marginPanel-context" class="margin-tab-btn${!isMargins ? ' is-on' : ''}" aria-selected="${!isMargins ? 'true' : 'false'}" tabindex="${!isMargins ? '0' : '-1'}" data-drawer-tab="context">
          مصطلحات وأخطاء الدرس${ctxTotal ? ` (${arNum(ctxTotal)})` : ''}
        </button>
      </div>
      <div class="margin-drawer-body" id="marginPanel-${activeDrawerTab}" role="tabpanel" aria-labelledby="marginTab-${activeDrawerTab}" tabindex="0">
        ${isMargins ? marginsHtml : contextHtml}
      </div>
      <span class="sr-only" id="marginDrawerStatus" role="status" aria-live="polite">${esc(drawerLiveMsg)}</span>`;

    const closeBtn = document.getElementById('closeMarginDrawer');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => setDrawerOpen(false));
    }

    const tabBtns = Array.from(drawer.querySelectorAll('[data-drawer-tab]'));
    const switchTab = (nextTab) => {
      activeDrawerTab = nextTab === 'context' ? 'context' : 'margins';
      drawerLiveMsg = '';
      renderMarginDrawer();
      const activeBtn = drawer.querySelector(`[data-drawer-tab="${activeDrawerTab}"]`);
      if (activeBtn) activeBtn.focus({ preventScroll: true });
    };
    tabBtns.forEach((tabBtn, tIdx) => {
      tabBtn.addEventListener('click', () => {
        switchTab(tabBtn.dataset.drawerTab || 'margins');
      });
      tabBtn.addEventListener('keydown', (ev) => {
        if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
          ev.preventDefault();
          const nextIdx = (tIdx + 1) % tabBtns.length;
          switchTab(tabBtns[nextIdx].dataset.drawerTab || 'margins');
        } else if (ev.key === 'Home') {
          ev.preventDefault();
          switchTab('margins');
        } else if (ev.key === 'End') {
          ev.preventDefault();
          switchTab('context');
        }
      });
    });

    drawer.querySelectorAll('[data-jump-sec]').forEach((lnk) => {
      lnk.addEventListener('click', () => {
        setDrawerOpen(false, { restoreFocus: false });
      });
    });

    drawer.querySelectorAll('[data-del-bm]').forEach((btn, bmIdx) => {
      btn.addEventListener('click', () => {
        const secIdx = Number(btn.dataset.delBm);
        PF.toggleBookmark({ unitId: UNIT.id, sectionIdx: secIdx });
        drawerLiveMsg = 'تمت إزالة العلامة المرجعية.';
        renderAllSectionMargins();
        if (!drawer.hidden) {
          const nextBms = drawer.querySelectorAll('[data-del-bm]');
          const nextAnns = drawer.querySelectorAll('[data-del-ann]');
          const target = nextBms.length
            ? nextBms[Math.min(bmIdx, nextBms.length - 1)]
            : (nextAnns.length ? nextAnns[0] : document.getElementById('closeMarginDrawer'));
          if (target) target.focus({ preventScroll: true });
        }
      });
    });

    drawer.querySelectorAll('[data-del-ann]').forEach((btn, annIdx) => {
      btn.addEventListener('click', () => {
        const annId = btn.dataset.delAnn;
        PF.removeAnnotation(annId);
        stage.querySelectorAll(`mark.manuscript-hl[data-ann-id="${escapeAttrSelector(annId)}"]`).forEach((mk) => {
          const parent = mk.parentNode;
          if (!parent) return;
          parent.replaceChild(document.createTextNode(mk.textContent || ''), mk);
          parent.normalize();
        });
        drawerLiveMsg = 'تم حذف الحاشية.';
        renderAllSectionMargins();
        if (!drawer.hidden) {
          const nextAnns = drawer.querySelectorAll('[data-del-ann]');
          const nextBms = drawer.querySelectorAll('[data-del-bm]');
          const target = nextAnns.length
            ? nextAnns[Math.min(annIdx, nextAnns.length - 1)]
            : (nextBms.length ? nextBms[0] : document.getElementById('closeMarginDrawer'));
          if (target) target.focus({ preventScroll: true });
        }
      });
    });
  }

  function renderAllSectionMargins() {
    const anns = PF.annotations(UNIT.id);
    stage.querySelectorAll('.sub[data-sec-idx]').forEach((secEl) => {
      const idx = Number(secEl.dataset.secIdx);
      const bmOn = PF.isBookmarked(UNIT.id, idx);
      const bmBtn = secEl.querySelector('.sec-bm-btn');
      if (bmBtn) {
        bmBtn.classList.toggle('is-on', bmOn);
        bmBtn.setAttribute('aria-pressed', String(bmOn));
        bmBtn.textContent = bmOn ? '✓ علامة محفوظة' : 'حفظ علامة';
      }

      const host = secEl.querySelector('.sec-margin-host');
      if (!host) return;
      const secAnns = anns.filter((a) => a.sectionIdx === idx);
      const isComposerOpen = openComposerSec === idx;

      secAnns.forEach((an) => {
        if (an.quote && !secEl.querySelector(`mark.manuscript-hl[data-ann-id="${CSS.escape(an.id)}"]`)) {
          applySectionHighlight(secEl, an.quote, an.id);
        }
      });

      host.innerHTML = `
        ${isComposerOpen ? `
          <form class="sec-ann-form" data-ann-form="${idx}">
            ${prefillQuote ? `<blockquote class="margin-quote">${esc(prefillQuote)}</blockquote>` : `
              <input class="sec-ann-quote-inp" type="text" placeholder="عبارة مقتبسة من القسم (اختياري)…" value="">
            `}
            <div class="sec-ann-row">
              <select class="sec-ann-tag">
                <option value="قاعدة محورية">قاعدة محورية</option>
                <option value="ملاحظة أسلوبية">ملاحظة أسلوبية</option>
                <option value="سؤال للمراجعة">سؤال للمراجعة</option>
                <option value="ملاحظة قراءة">ملاحظة قراءة</option>
              </select>
              <button class="btn btn-sm" type="submit">حفظ الحاشية</button>
              <button class="btn btn-ghost btn-sm" type="button" data-cancel-ann>إلغاء</button>
            </div>
            <textarea class="sec-ann-note" rows="2" required placeholder="دوّن تعليقك أو ربطك المنهجي هنا…"></textarea>
          </form>` : ''}
        ${secAnns.length ? `
          <div class="sec-ann-list">
            ${secAnns.map((an) => `
              <div class="sec-ann-card">
                <div class="sec-ann-card-head">
                  <span class="sec-ann-tag-txt">${esc(an.tag || 'حاشية')}</span>
                  <button type="button" class="link-btn" data-remove-ann="${esc(an.id)}">حذف</button>
                </div>
                ${an.quote ? `<blockquote class="margin-quote">${esc(an.quote)}</blockquote>` : ''}
                ${an.note ? `<p>${esc(an.note)}</p>` : ''}
              </div>`).join('')}
          </div>` : ''}
      `;

      const form = host.querySelector('[data-ann-form]');
      if (form) {
        form.addEventListener('submit', (ev) => {
          ev.preventDefault();
          const quoteInp = form.querySelector('.sec-ann-quote-inp');
          const quote = prefillQuote || (quoteInp ? quoteInp.value.trim() : '');
          const tag = form.querySelector('.sec-ann-tag').value;
          const note = form.querySelector('.sec-ann-note').value.trim();
          if (!note && !quote) return;
          const saved = PF.addAnnotation({
            unitId: UNIT.id,
            sectionIdx: idx,
            sectionTitle: secEl.dataset.secTitle || '',
            quote,
            note,
            tag
          });
          if (quote) applySectionHighlight(secEl, quote, saved.id);
          openComposerSec = null;
          prefillQuote = '';
          renderAllSectionMargins();
        });
        const cancelBtn = form.querySelector('[data-cancel-ann]');
        if (cancelBtn) {
          cancelBtn.addEventListener('click', () => {
            openComposerSec = null;
            prefillQuote = '';
            renderAllSectionMargins();
          });
        }
      }

      host.querySelectorAll('[data-remove-ann]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const aid = btn.dataset.removeAnn;
          PF.removeAnnotation(aid);
          secEl.querySelectorAll(`mark.manuscript-hl[data-ann-id="${CSS.escape(aid)}"]`).forEach((mk) => {
            const parent = mk.parentNode;
            if (!parent) return;
            parent.replaceChild(document.createTextNode(mk.textContent || ''), mk);
            parent.normalize();
          });
          renderAllSectionMargins();
        });
      });
    });

    renderMarginDrawer();
  }

  stage.addEventListener('click', (e) => {
    const bmBtn = e.target.closest('.sec-bm-btn');
    if (bmBtn) {
      const idx = Number(bmBtn.dataset.bmSec);
      const secEl = bmBtn.closest('.sub');
      const firstP = secEl ? secEl.querySelector('p, li') : null;
      PF.toggleBookmark({
        unitId: UNIT.id,
        sectionIdx: idx,
        sectionTitle: secEl ? (secEl.dataset.secTitle || '') : '',
        snippet: firstP ? firstP.textContent.trim().slice(0, 90) : ''
      });
      renderAllSectionMargins();
      return;
    }

    const annBtn = e.target.closest('.sec-ann-btn');
    if (annBtn) {
      const idx = Number(annBtn.dataset.annSec);
      openComposerSec = openComposerSec === idx ? null : idx;
      prefillQuote = '';
      renderAllSectionMargins();
      const noteEl = stage.querySelector(`#sec-${idx} .sec-ann-note`);
      if (noteEl) noteEl.focus();
    }
  });

  if (marginBtn && drawer) {
    marginBtn.addEventListener('click', () => {
      setDrawerOpen(drawer.hidden);
    });
  }
  if (marginBackdrop && drawer) {
    marginBackdrop.addEventListener('click', () => setDrawerOpen(false));
  }
  document.addEventListener('keydown', (ev) => {
    if (!drawer || drawer.hidden) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      setDrawerOpen(false);
      return;
    }
    if (ev.key === 'Tab') {
      const focusables = getDrawerFocusable();
      if (!focusables.length) {
        ev.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (ev.shiftKey) {
        if (!drawer.contains(active) || active === first) {
          ev.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else if (!drawer.contains(active) || active === last) {
        ev.preventDefault();
        first.focus({ preventScroll: true });
      }
    }
  });

  document.addEventListener('selectionchange', () => {
    if (!pop) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) {
      pop.hidden = true;
      pendingSelection = null;
      return;
    }
    const text = sel.toString().trim();
    if (text.length < 3 || text.length > 220) {
      pop.hidden = true;
      pendingSelection = null;
      return;
    }
    const range = sel.getRangeAt(0);
    const commonEl = range.commonAncestorContainer.nodeType === 1
      ? range.commonAncestorContainer
      : range.commonAncestorContainer.parentElement;
    if (!commonEl || !stage.contains(commonEl) || commonEl.closest('textarea, input, button, .sec-margin-host')) {
      pop.hidden = true;
      pendingSelection = null;
      return;
    }
    const secEl = commonEl.closest('.sub[data-sec-idx]');
    if (!secEl) {
      pop.hidden = true;
      pendingSelection = null;
      return;
    }
    const rect = range.getBoundingClientRect();
    pendingSelection = { secIdx: Number(secEl.dataset.secIdx), quote: text };
    pop.style.top = Math.max(10, rect.top - 44) + 'px';
    pop.style.left = Math.max(12, Math.min(window.innerWidth - 190, rect.left + rect.width / 2 - 80)) + 'px';
    pop.hidden = false;
  });

  if (popBtn && pop) {
    popBtn.addEventListener('click', () => {
      if (!pendingSelection) return;
      openComposerSec = pendingSelection.secIdx;
      prefillQuote = pendingSelection.quote;
      pop.hidden = true;
      try { window.getSelection().removeAllRanges(); } catch (e) { /* تجاهل */ }
      renderAllSectionMargins();
      const form = stage.querySelector(`#sec-${openComposerSec} .sec-ann-note`);
      if (form) form.focus();
    });
  }

  renderAllSectionMargins();
}

function sourceProvenanceCard(book) {
  const chapterObj = (book.parts || []).find((p) => p.units.some((u) => typeof u === 'object' && u.id === UNIT.id));
  const m = METHOD();
  const siblingUnits = chapterObj
    ? chapterObj.units.filter((u) => typeof u === 'object' && u.id !== UNIT.id).slice(0, 4)
    : [];
  const esc = window.PF ? PF.esc : (s) => String(s || '');

  return `
    <section class="unit-provenance" aria-label="إسناد الدرس والمصدر">
      <div class="unit-prov-top">
        <div>
          <span class="unit-prov-kicker">إسناد المصدر والبحث</span>
          <h3>${esc(book.title || 'المرجع الأساسي')}</h3>
          <p class="unit-prov-meta">${[book.author, book.year ? arNum(book.year) : '', chapterObj ? chapterObj.title : '', m && m.tag ? 'منهج: ' + m.tag : ''].filter(Boolean).map(esc).join(' · ')}</p>
        </div>
        ${book.id ? `<a class="btn btn-sm btn-ghost" href="book.html?b=${esc(book.id)}#researchDesk">مكتب المصدر الكامل ←</a>` : ''}
      </div>
      ${siblingUnits.length ? `
        <div class="unit-prov-siblings">
          <span>دروس مجاورة في الفصل نفسه:</span>
          ${siblingUnits.map((u) => `<a href="unit.html?u=${esc(u.id)}">${esc(u.title)}</a>`).join('')}
        </div>` : ''}
    </section>`;
}

function deepSection() {
  if (!UNIT.deep || !UNIT.deep.length) return '';
  return section(9, 'تفصيل الدروس', `
    ${UNIT.deep.map((d) => `<div class="deep-item"><h4>${d.title}</h4><p>${d.text}</p></div>`).join('')}`);
}

function boot() {
  const book = window.BOOKS.find((b) => b.id === UNIT.bookId) || { title: '', id: '', domain: '', parts: [] };
  document.title = `تُرْجُمان — ${UNIT.title}`;
  document.getElementById('backChip').textContent = `→ ${book.title || 'المكتبة'}`;
  document.getElementById('backChip').href = book.id ? `book.html?b=${book.id}` : 'library.html';
  const crumbSub = document.getElementById('crumbSub');
  if (crumbSub) crumbSub.textContent = UNIT.title;

  if (window.PF) { PF.markVisit(UNIT.id); PF.touchDay(); }

  stage.innerHTML = [
    `<div class="rs-layout">`,
    `<div class="rs-folio">`,
    hero(book),
    methodStrip(),
    phase(0, hookSection()),
    phase(1, ideaSection() + rulesSection() + deepSection()),
    phase(2, compareSection()),
    phase(3, practiceSection() + quizSection()),
    phase(4, notebookSection() + cardsSection()),
    sourceProvenanceCard(book),
    navHtml(book),
    `<footer class="foot">
      ${(UNIT.footnote || []).map((f) => `<p>${f}</p>`).join('')}
      ${UNIT.next ? `<p>${UNIT.next}</p>` : ''}
    </footer>`,
    `</div>`,
    planHtml(),
    `</div>`
  ].join('');

  wireExamples();
  wireTranslationDuel();
  wireDecisionMap(book);
  wireTranslationStudio(book);
  wirePracticeDrafts();
  wireQuiz();
  wireCards();
  renderNotebook();
  wireProgress();
  wireReadingAndFocusControls();
  wireManuscriptReadingRoom();

  const railMarginBtn = document.getElementById('rsRailMarginBtn');
  const railMarginCount = document.getElementById('rsRailMarginCount');
  const topMarginBtn = document.getElementById('unitMarginBtn');
  const syncRailMarginCount = () => {
    if (!railMarginCount || !window.PF || !UNIT) return;
    const total = PF.bookmarks(UNIT.id).length + PF.annotations(UNIT.id).length;
    railMarginCount.textContent = arNum(total);
  };
  syncRailMarginCount();
  if (railMarginBtn && topMarginBtn) {
    railMarginBtn.addEventListener('click', () => topMarginBtn.click());
  }
  stage.addEventListener('click', () => setTimeout(syncRailMarginCount, 40));
  const mDrawer = document.getElementById('marginDrawer');
  if (mDrawer) {
    mDrawer.addEventListener('click', () => setTimeout(syncRailMarginCount, 40));
  }

  if (window.TURJUMAN_MOTION && typeof window.TURJUMAN_MOTION.revealElements === 'function') {
    window.TURJUMAN_MOTION.revealElements(stage.querySelectorAll('.phase'), {
      stagger: 40,
      maxDelay: 220
    });
  }

  document.getElementById('modelBtn').addEventListener('click', () => {
    const box = document.getElementById('modelAnswer');
    box.hidden = !box.hidden;
    const btn = document.getElementById('modelBtn');
    btn.textContent = box.hidden ? 'أظهر الترجمة النموذجية' : 'إخفاء الترجمة النموذجية';
  });

  document.getElementById('clearNotebook').addEventListener('click', (e) => {
    e.preventDefault();
    saveJSON(NOTEBOOK_KEY(), []);
    answered = 0;
    correctCount = 0;
    renderNotebook();
    document.getElementById('quizResult').hidden = true;
    document.querySelectorAll('.q').forEach((card) => {
      card.classList.remove('answered');
      card.querySelectorAll('.opt').forEach((b) => {
        b.disabled = false;
        b.classList.remove('correct', 'wrong');
      });
    });
  });
}

if (!unitId) {
  stage.innerHTML = '<h1>لا توجد وحدة محددة</h1><p class="lede"><a href="library.html">ارجع إلى المكتبة</a>.</p>';
} else {
  const s = document.createElement('script');
  s.src = `data/units/${unitId}.js`;
  s.onload = () => {
    UNIT = window.UNIT_DATA;
    if (!UNIT) {
      stage.innerHTML = '<h1>ملف الوحدة غير صالح</h1>';
      return;
    }
    boot();
  };
  s.onerror = () => {
    stage.innerHTML = '<h1>هذه الوحدة لم تُكتب بعد</h1><p class="lede"><a href="library.html">ارجع إلى المكتبة</a> واختر وحدة جاهزة.</p>';
  };
  document.body.appendChild(s);
}
