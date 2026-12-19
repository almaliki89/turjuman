const AR = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠', '١١', '١٢', '١٣', '١٤', '١٥', '١٦', '١٧', '١٨', '١٩', '٢٠'];
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[d]);
const _params = new URLSearchParams(location.search);
const unitId = _params.get('u') || _params.get('id');
const stage = document.getElementById('stage');

let UNIT = null;
let answered = 0;
let correctCount = 0;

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
  { id: 'p3', name: 'قابل', hint: 'ترجمتان أمامك' },
  { id: 'p4', name: 'طبّق', hint: 'اكتب ثم اختبر' },
  { id: 'p5', name: 'ثبّت', hint: 'دفترك وبطاقاتك' }
];

function planHtml() {
  return `<nav class="lesson-plan" aria-label="خطة الدرس">
    <p class="plan-title">خطة الدرس</p>
    <ol>${PHASES.map((p, i) => `<li><a href="#${p.id}"><b aria-hidden="true">${AR[i]}</b> ${p.name}<span aria-hidden="true">${p.hint}</span></a></li>`).join('')}</ol>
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

function hero(book) {
  return `<section class="hero">
    <p class="eyebrow">الوحدة ${AR[UNIT.num - 1] || UNIT.num}</p>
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
              <span>${same ? 'الحرفية هنا صحيحة' : badLabel}</span><span class="ex-txt">${ex.literal}</span>
            </div>
            <div class="ex-item ex-good">
              <span>${same ? 'المعنى نفسه' : goodLabel}</span><span class="ex-txt">${ex.comm}</span>
            </div>
          </div>
          <p class="ex-why">${ex.why}</p>
          <div class="ex-actions">
            <button class="ex-toggle" type="button" data-ex="${i}" aria-expanded="false">لماذا؟</button>
            <a class="ex-save" role="button" tabindex="0" data-ex="${i}">＋ إلى قاموسي</a>
          </div>
        </article>`;
      }).join('')}
    </div>`);
}

function practiceSection() {
  const p = UNIT.practice;
  return section(5, p.title, `
    ${p.task ? `<p class="task-en" dir="ltr">${p.task}</p>` : ''}
    <p class="helper">${p.helper}</p>
    ${p.fields.map((f, i) => `
      <label class="field">
        <span>${f.label}</span>
        <textarea rows="${f.rows || 2}" placeholder="${f.placeholder || 'اكتب هنا…'}"></textarea>
      </label>`).join('')}
    <button class="btn" id="modelBtn" type="button">أظهر الترجمة النموذجية</button>
    <div id="modelAnswer" class="model" hidden>
      ${p.model.map((line) => `<p>${line}</p>`).join('')}
      ${p.note ? `<p class="note">${p.note}</p>` : ''}
    </div>`);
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
    <button class="btn btn-ghost" id="clearNotebook" type="button">تفريغ الدفتر</button>`);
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
  const flat = book.parts.flatMap((p) => p.units);
  const i = flat.findIndex((u) => u.id === UNIT.id);
  const prev = flat[i - 1];
  const next = flat[i + 1];
  return `<nav class="unit-nav">
    ${prev ? `<a class="unit-link" href="unit.html?u=${prev.id}">→ ${prev.title}</a>` : ''}
    <a class="unit-link is-current" href="book.html?b=${book.id}">${book.title}</a>
    ${next ? `<a class="unit-link" href="unit.html?u=${next.id}">${next.title} ←</a>` : ''}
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
    btn.textContent = open ? 'إخفاء' : 'لماذا؟';
  });
  host.addEventListener('keydown', (e) => {
    const save = e.target.closest('.ex-save');
    if (save && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      save.click();
    }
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
  host.innerHTML = list.map((n) => `<div class="nb-item">
      <b>${n.q}</b>
      <span>اخترت: ${n.chosen} — الصواب: ${n.right}<br>${n.why}</span>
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
    box.innerHTML = `أجبت عن <b>${answered}</b> من ${UNIT.quiz.length} — الصحيح حتى الآن: <b>${correctCount}</b>.`;
    return;
  }
  const verdict =
    correctCount === UNIT.quiz.length ? 'ممتاز: القاعدة صارت عندك قراراً.' :
    correctCount >= 3 ? 'جيد. راجع الأخطاء في الدفتر ثم أعد الاختبار ذهنياً.' :
    'عد إلى قسم القاعدة قبل المتابعة؛ القرار أهم من الإجابة.';
  box.innerHTML = `نتيجتك: <b>${correctCount} / ${UNIT.quiz.length}</b>. ${verdict}`;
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
  const paint = () => {
    const pct = Math.round((seen.size / blocks.length) * 100);
    bar.style.width = pct + '%';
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
}

/* ---------- الإقلاع ---------- */

function deepSection() {
  if (!UNIT.deep || !UNIT.deep.length) return '';
  return `<section class="sub deep" data-track>
    <h3>تفصيل الدروس <small>على طريقة الكتاب</small></h3>
    ${UNIT.deep.map((d) => `<div class="deep-item"><h4>${d.title}</h4><p>${d.text}</p></div>`).join('')}
  </section>`;
}

function boot() {
  const book = window.BOOKS.find((b) => b.id === UNIT.bookId) || { title: '', id: '', parts: [] };
  document.title = `تُرْجُمان — ${UNIT.title}`;
  document.getElementById('backChip').textContent = book.title || 'المكتبة';
  document.getElementById('backChip').href = `book.html?b=${book.id}`;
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
  wireQuiz();
  renderNotebook();
  wireProgress();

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
  stage.innerHTML = '<h1>لا توجد وحدة محددة</h1><p class="lede"><a href="index.html">ارجع إلى المكتبة</a>.</p>';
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
    stage.innerHTML = '<h1>هذه الوحدة لم تُكتب بعد</h1><p class="lede"><a href="index.html">ارجع إلى المكتبة</a> واختر وحدة جاهزة.</p>';
  };
  document.body.appendChild(s);
}
