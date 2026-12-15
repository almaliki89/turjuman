const AR = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠', '١١', '١٢', '١٣', '١٤', '١٥', '١٦', '١٧', '١٨', '١٩', '٢٠'];
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[d]);
const unitId = new URLSearchParams(location.search).get('u');
const stage = document.getElementById('stage');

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
  return `<section class="sub" data-track>
    <h3>${name}${sub}</h3>
    ${inner}
  </section>`;
}

const PHASES = [
  { id: 'p1', name: 'ابدأ', hint: 'موقف يفتح السؤال' },
  { id: 'p2', name: 'افهم', hint: 'الفكرة والقاعدة والتفصيل' },
  { id: 'p3', name: 'قابل', hint: 'مقارنة ومبارزة وبوصلة' },
  { id: 'p4', name: 'طبّق', hint: 'مرسم الترجمة والاختبار' },
  { id: 'p5', name: 'ثبّت', hint: 'دفترك وبطاقاتك' }
];

function planHtml() {
  return `<nav class="lesson-plan" aria-label="خطة الدرس">
    <p class="plan-title">مراحل الدرس الخمس</p>
    <ol>${PHASES.map((p, i) => `<li><a href="#${p.id}" data-phase="${p.id}"${i === 0 ? ' class="is-current"' : ''}><div class="lesson-plan-top"><b>${AR[i]}</b> ${p.name}</div><span>${p.hint}</span></a></li>`).join('')}</ol>
  </nav>`;
}

function phase(i, inner) {
  const p = PHASES[i];
  return `<section class="phase" id="${p.id}">
    <header class="phase-head">
      <h2><span class="pnum">${AR[i]}</span>${p.name}</h2>
      <p>${p.hint}</p>
    </header>
    ${inner}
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
  return `<details class="method-strip">
    <summary>منهج الكتاب${m.tag ? ' · ' + m.tag : ''}</summary>
    <p class="method-approach">${m.approach}</p>
    <ol class="method-list">${m.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
    ${m.focus ? `<p class="method-focus">${m.focus}</p>` : ''}
  </details>`;
}

function hero() {
  return `<section class="hero">
    <p class="eyebrow">الوحدة ${AR[UNIT.num - 1] || arNum(UNIT.num)}</p>
    <h1>${UNIT.title}</h1>
    <p class="lede">${UNIT.lede}</p>
    <ul class="meta">
      <li>${UNIT.minutes}</li>
      <li>${UNIT.level}</li>
      <li>${UNIT.skill}</li>
    </ul>
  </section>`;
}

function hookSection() {
  const h = UNIT.hook;
  return section(1, label(1, 'الخطّاف'), `
    <figure class="notice">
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
    <div class="rules">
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
    <div class="examples" id="examples">
      ${c.items.map((ex, i) => {
        const same = ex.literal === ex.comm;
        return `<article class="ex" id="ex-${i}">
          <p class="ex-en" dir="ltr">${ex.en}</p>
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
      <p class="helper" style="margin:0;">اضغط على أي لفظة ترى فيها مشكلة لتمييزها، ثم اختر الترجمة الأقوى، وعلّل اختيارك قبل الكشف.</p>
      <div class="duel-variants">
        ${variants.map((v, vi) => {
          const words = String(v.text).split(/\s+/);
          const stateCls = revealed
            ? (v.isWinner ? 'is-winner' : 'is-loser')
            : (pickedSide === v.id ? 'is-picked' : '');
          return `
            <article class="duel-card ${stateCls}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>النسخة ${vi === 0 ? 'الأولى' : 'الثانية'}</strong>
                ${revealed ? `<span style="font-size:12px;font-weight:700;">${v.isWinner ? '✓ الأنسب (' + esc(v.label) + ')' : '✕ أضعف (' + esc(v.label) + ')'}</span>` : ''}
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
      <label class="field" style="margin:0;">
        <span>علّل اختيارك في سطر (ما الفرق الجوهري بين النسختين؟)</span>
        <textarea class="duel-reason-input" id="duelReason" placeholder="مثال: النسخة الأخرى تنقل اللفظ حرفياً وتُخلّ بالتلازم…">${esc(reasonText)}</textarea>
      </label>
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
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
          <textarea class="dm-note-box" id="dmUserNote" placeholder="أضف تعليلك أو ملاحظتك الخاصة قبل حفظ القرار…">${esc(userNote)}</textarea>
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

  document.getElementById('dmTabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.dm-tab');
    if (!tab) return;
    activeIdx = Number(tab.dataset.dmIdx);
    revealed = !predictMode;
    host.querySelectorAll('#dmTabs .dm-tab').forEach((t) => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    renderCase();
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
    sentences.push({
      en: stripTags(p.task),
      literal: cmpItems[0] ? cmpItems[0].literal : 'قارن ترجمتك بالنموذج بعد الكتابة',
      comm: cmpItems[0] ? cmpItems[0].comm : stripTags((p.model && p.model[0]) || ''),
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
        <span class="draft-status" id="studioSaveStatus">${esc(book.title || '')} · ${esc(UNIT.skill)}</span>
      </div>
      <div class="tr-studio-grid" id="trStudioGrid"></div>
      <div class="tr-compare-strip" id="trCompareStrip"></div>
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
    sentences.push({
      en: stripTags(p.task),
      literal: cmpItems[0] ? cmpItems[0].literal : 'تجنّب النقل الحرفي للمواضع المقيّدة',
      comm: (p.model && p.model[0]) ? stripTags(p.model[0]) : '',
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
    return `${arNum(words)} كلمة · ${arNum(chars)} حرفاً`;
  }

  function persistStudio() {
    PF.saveStudioDraft(UNIT.id, {
      translation: translationVal,
      notes: notesVal,
      activePara: activeSent,
      dir: userDir
    });
    const stEl = document.getElementById('studioSaveStatus');
    if (stEl) stEl.textContent = 'حُفظت مسودتك تلقائياً ✓';
  }

  function paintCompare() {
    const s = sentences[activeSent];
    document.getElementById('trCompareStrip').innerHTML = `
      <strong style="font-size:13px;color:var(--ink);">مقارنة المعالجات للنص المحدّد (دون تقييم آلي مصطنع)</strong>
      <div class="tr-compare-cols">
        <div class="tr-cmp-cell">
          <strong>النص المصدر</strong>
          <p dir="ltr" style="font-family:var(--font-latin);">${esc(s.en)}</p>
        </div>
        <div class="tr-cmp-cell">
          <strong>الترجمة الحرفية / الأولى</strong>
          <p>${esc(s.literal)}</p>
        </div>
        <div class="tr-cmp-cell">
          <strong>المعالجة التواصلية</strong>
          <p>${esc(s.comm)}</p>
        </div>
        <div class="tr-cmp-cell">
          <strong>ترجمتك الحالية في المرسم</strong>
          <p dir="${userDir}">${translationVal.trim() ? esc(translationVal) : '<span style="color:var(--muted);">اكتب في المحرر أعلاه للمقارنة المباشرة…</span>'}</p>
        </div>
      </div>
      ${s.model ? `<div class="tr-cmp-cell"><strong>البديل والتعليل المرجعي من الدرس</strong><p>${esc(s.model)}</p></div>` : ''}
    `;
  }

  function paintStudio() {
    const s = sentences[activeSent];
    const grid = document.getElementById('trStudioGrid');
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
        <div class="tr-insight-tabs" role="tablist">
          <button class="tr-insight-tab${activeInsight === 'meaning' ? ' is-on' : ''}" type="button" data-ins="meaning">الدلالة</button>
          <button class="tr-insight-tab${activeInsight === 'grammar' ? ' is-on' : ''}" type="button" data-ins="grammar">القواعد</button>
          <button class="tr-insight-tab${activeInsight === 'style' ? ' is-on' : ''}" type="button" data-ins="style">السجل والأسلوب</button>
          <button class="tr-insight-tab${activeInsight === 'strategy' ? ' is-on' : ''}" type="button" data-ins="strategy">الاستراتيجية</button>
        </div>
        <div class="tr-insight-panel">${esc(insightsData[activeInsight])}</div>
      </div>

      <div class="tr-pane">
        <div class="tr-editor-top">
          <strong style="font-size:13px;color:var(--ink);">محرر المترجم</strong>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="tr-counts" id="studioCounts">${countStats(translationVal)}</span>
            <button class="tr-para-btn" id="studioDirBtn" type="button">${userDir === 'rtl' ? 'عربي (RTL)' : 'إنجليزي (LTR)'}</button>
          </div>
        </div>
        <textarea id="studioEditorTa" dir="${userDir}" rows="4" placeholder="صُغ ترجمتك هنا مع مراقبة السياق والأسلوب…">${esc(translationVal)}</textarea>
        <label class="field" style="margin:0;">
          <span>ملاحظات المترجم الشخصية (سبب الاختيار أو الإشكال)</span>
          <textarea id="studioNotesTa" rows="2" placeholder="سجّل ملاحظتك حول التلازم أو الصياغة…">${esc(notesVal)}</textarea>
        </label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm" id="studioSaveBtn" type="button">حفظ المسودة</button>
          <button class="btn btn-ghost btn-sm" id="studioToGlossaryBtn" type="button">＋ حفظ كقرار مصطلحي</button>
        </div>
      </div>
    `;

    grid.querySelectorAll('[data-sent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSent = Number(btn.dataset.sent);
        persistStudio();
        paintStudio();
      });
    });

    grid.querySelectorAll('[data-ins]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeInsight = btn.dataset.ins;
        paintStudio();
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

    document.getElementById('studioSaveBtn').addEventListener('click', persistStudio);
    document.getElementById('studioToGlossaryBtn').addEventListener('click', () => {
      if (!translationVal.trim()) return;
      const res = PF.addTerm({
        en: s.en,
        ar: translationVal.trim(),
        note: notesVal.trim() || s.why,
        bookId: UNIT.bookId,
        unitId: UNIT.id
      });
      document.getElementById('studioSaveStatus').textContent = res.added ? '✓ أُضيف المصطلح لقاموسك' : '✓ محدّث في قاموسك';
    });

    paintCompare();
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
    <div class="cards">
      ${UNIT.cards.map((c) => `<div class="card">
        <p class="card-label">${c.label}</p>
        <p class="card-q">${c.q}</p>
        <p class="card-a">${c.a}</p>
      </div>`).join('')}
    </div>`);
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
  const paint = () => {
    const pct = blocks.length ? Math.round((seen.size / blocks.length) * 100) : 0;
    bar.style.width = pct + '%';
    if (pctLabel) pctLabel.textContent = `${arNum(pct)}٪ مقروء`;
    if (window.PF) PF.setPct(UNIT.id, pct);
  };
  paint();

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const key = blocks.indexOf(entry.target);
      if (key === -1 || seen.has(key)) return;
      seen.add(key);
      saveJSON(PROGRESS_KEY(), [...seen]);
      paint();
    });
  }, { threshold: 0.35 });

  blocks.forEach((b) => io.observe(b));

  const phaseEls = PHASES.map((p) => document.getElementById(p.id)).filter(Boolean);
  const phaseLinks = document.querySelectorAll('.lesson-plan a[data-phase]');
  const phaseIo = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const pid = entry.target.id;
      phaseLinks.forEach((a) => a.classList.toggle('is-current', a.dataset.phase === pid));
    });
  }, { rootMargin: '-20% 0px -65% 0px' });
  phaseEls.forEach((el) => phaseIo.observe(el));
}

function wireReadingAndFocusControls() {
  const fontScale = ['sm', 'md', 'lg', 'xl'];
  const down = document.getElementById('unitFontDown');
  const up = document.getElementById('unitFontUp');
  const focusBtn = document.getElementById('unitFocusBtn');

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
  if (focusBtn && window.ATELIER) {
    focusBtn.addEventListener('click', () => {
      const next = !document.documentElement.classList.contains('focus-mode');
      ATELIER.setFocusMode(next);
      focusBtn.setAttribute('aria-pressed', String(next));
      const ft = document.getElementById('focusBarTitle');
      if (ft && UNIT) ft.textContent = `وضع التركيز · ${UNIT.title}`;
    });
  }
}

function deepSection() {
  if (!UNIT.deep || !UNIT.deep.length) return '';
  return `<section class="sub deep" data-track>
    <h3>تفصيل الدروس <small>على طريقة الكتاب</small></h3>
    ${UNIT.deep.map((d) => `<div class="deep-item"><h4>${d.title}</h4><p>${d.text}</p></div>`).join('')}
  </section>`;
}

function boot() {
  const book = window.BOOKS.find((b) => b.id === UNIT.bookId) || { title: '', id: '', domain: '', parts: [] };
  document.title = `تُرجُمان — ${UNIT.title}`;
  document.getElementById('backChip').textContent = `→ ${book.title || 'المكتبة'}`;
  document.getElementById('backChip').href = book.id ? `book.html?b=${book.id}` : 'library.html';
  const crumbSub = document.getElementById('crumbSub');
  if (crumbSub) crumbSub.textContent = UNIT.title;

  if (window.PF) { PF.markVisit(UNIT.id); PF.touchDay(); }

  stage.innerHTML = [
    hero(book),
    planHtml(),
    methodStrip(),
    phase(0, hookSection()),
    phase(1, ideaSection() + rulesSection() + deepSection()),
    phase(2, compareSection()),
    phase(3, practiceSection() + quizSection()),
    phase(4, notebookSection() + cardsSection()),
    navHtml(book),
    `<footer class="foot">
      ${(UNIT.footnote || []).map((f) => `<p>${f}</p>`).join('')}
      ${UNIT.next ? `<p>${UNIT.next}</p>` : ''}
    </footer>`
  ].join('');

  wireExamples();
  wireTranslationDuel();
  wireDecisionMap(book);
  wireTranslationStudio(book);
  wirePracticeDrafts();
  wireQuiz();
  renderNotebook();
  wireProgress();
  wireReadingAndFocusControls();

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
