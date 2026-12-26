const UNIT = window.UNIT_DATA;

if (!UNIT) {
  throw new Error('UNIT_DATA غير محمّل: أضف ملف البيانات قبل app.js');
}

const UNIT_ID = UNIT.id;
const NOTEBOOK_KEY = 'mutarjim.notebook.' + UNIT_ID;
const PROGRESS_KEY = 'mutarjim.progress.' + UNIT_ID;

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

/* ---------- الأمثلة ---------- */

function renderExamples() {
  const host = document.getElementById('examples');
  const badLabel = UNIT.badLabel || 'ترجمة حرفية';
  const goodLabel = UNIT.goodLabel || 'ترجمة تواصلية';

  host.innerHTML = UNIT.examples.map((ex, i) => {
    const same = ex.literal === ex.comm;
    return `
      <article class="ex" id="ex-${i}">
        <p class="ex-en" dir="ltr">${ex.en}</p>
        <div class="ex-row">
          <div class="ex-item ${same ? 'ex-good' : 'ex-bad'}">
            <span>${same ? 'الحرفية هنا صحيحة ✓' : '✕ ' + badLabel}</span>
            <span class="ex-txt">${ex.literal}</span>
          </div>
          <div class="ex-item ex-good">
            <span>${same ? '✓ المعنى نفسه' : '✓ ' + goodLabel}</span>
            <span class="ex-txt">${ex.comm}</span>
          </div>
        </div>
        <p class="ex-why">${ex.why}</p>
        <div class="ex-actions">
          <button class="ex-toggle" type="button" data-ex="${i}" aria-expanded="false">لماذا؟</button>
        </div>
      </article>`;
  }).join('');

  host.addEventListener('click', (e) => {
    const btn = e.target.closest('.ex-toggle');
    if (!btn) return;
    const card = btn.closest('.ex');
    const open = card.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'إخفاء' : 'لماذا؟';
  });
}

/* ---------- الاختبار ---------- */

const QUIZ = UNIT.quiz;
let answered = 0;
let correctCount = 0;

function renderQuiz() {
  const host = document.getElementById('quiz');
  host.innerHTML = QUIZ.map((item, qi) => `
    <div class="q" data-q="${qi}">
      <p class="q-text">${qi + 1}. ${item.q}</p>
      <ul class="opts">
        ${item.opts.map((o, oi) => `<li><button class="opt" type="button" data-q="${qi}" data-o="${oi}">${o}</button></li>`).join('')}
      </ul>
      <p class="q-why">${item.why}</p>
    </div>`).join('');

  host.addEventListener('click', (e) => {
    const btn = e.target.closest('.opt');
    if (!btn || btn.disabled) return;
    const qi = Number(btn.dataset.q);
    const oi = Number(btn.dataset.o);
    const item = QUIZ[qi];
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

function updateResult() {
  const box = document.getElementById('quizResult');
  if (answered === 0) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  if (answered < QUIZ.length) {
    box.innerHTML = `أجبت عن <b>${answered}</b> من ${QUIZ.length} — الصحيح حتى الآن: <b>${correctCount}</b>.`;
    return;
  }
  const verdict =
    correctCount === QUIZ.length ? 'ممتاز: صار القرار واضحاً عندك.' :
    correctCount >= 3 ? 'جيد. راجع الأخطاء في الدفتر ثم أعد الاختبار ذهنياً.' :
    'عد إلى قسم القاعدة قبل المتابعة؛ القرار أهم من الإجابة.';
  box.innerHTML = `نتيجتك: <b>${correctCount} / ${QUIZ.length}</b>. ${verdict}`;
}

/* ---------- دفتر الأخطاء ---------- */

function addToNotebook(entry) {
  const list = loadJSON(NOTEBOOK_KEY, []);
  list.unshift({ ...entry, at: new Date().toISOString() });
  saveJSON(NOTEBOOK_KEY, list.slice(0, 30));
  renderNotebook();
}

function renderNotebook() {
  const list = loadJSON(NOTEBOOK_KEY, []);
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
  host.innerHTML = list.map((n) => `
    <div class="nb-item">
      <b>${n.q}</b>
      <span>اخترت: ${n.chosen} — الصواب: ${n.right}<br>${n.why}</span>
    </div>`).join('');
}

/* ---------- تقدّم القراءة ---------- */

function initProgress() {
  const blocks = [...document.querySelectorAll('[data-track]')];
  const seen = new Set(loadJSON(PROGRESS_KEY, []));
  const bar = document.getElementById('progressBar');

  const paint = () => {
    const pct = Math.round((seen.size / blocks.length) * 100);
    bar.style.width = pct + '%';
  };
  paint();

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const key = blocks.indexOf(entry.target);
      if (key === -1 || seen.has(key)) return;
      seen.add(key);
      saveJSON(PROGRESS_KEY, [...seen]);
      paint();
    });
  }, { threshold: 0.35 });

  blocks.forEach((b) => io.observe(b));
}

/* ---------- تشغيل ---------- */

renderExamples();
renderQuiz();
renderNotebook();
initProgress();

document.getElementById('modelBtn').addEventListener('click', () => {
  const box = document.getElementById('modelAnswer');
  const btn = document.getElementById('modelBtn');
  box.hidden = !box.hidden;
  btn.setAttribute('aria-expanded', String(!box.hidden));
  btn.textContent = box.hidden ? 'أظهر ترجمة نموذجية' : 'إخفاء الترجمة النموذجية';
});

document.getElementById('clearNotebook').addEventListener('click', (e) => {
  e.preventDefault();
  saveJSON(NOTEBOOK_KEY, []);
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
