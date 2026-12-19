const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[d]);

function renderMethod(book) {
  const m = (window.BOOK_METHODS || {})[book.id];
  if (!m) return '';
  return `<section class="method-panel">
    <p class="method-eyebrow">منهج الكتاب</p>
    <p class="method-approach">${m.approach}</p>
    <ol class="method-list">${m.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
    ${m.focus ? `<p class="method-focus">${m.focus}</p>` : ''}
  </section>`;
}

const bookId = new URLSearchParams(location.search).get('b');
const book = window.BOOKS.find((b) => b.id === bookId);

if (!book) {
  document.getElementById('bookHero').innerHTML =
    '<h1>الكتاب غير موجود</h1><p class="lede">ارجع إلى المكتبة واختر كتاباً.</p>';
} else {
  const ready = book.parts.reduce((n, p) => n + p.units.filter((u) => typeof u === 'object').length, 0);
  const st = PF.bookStats(book.id);
  const done = PF.results();
  const flat = book.parts.reduce((a, p) => a.concat(p.units.filter((u) => typeof u === 'object')), []);
  const nextU = flat.find((u) => !done[u.id]);

  document.title = `تُرْجُمان — ${book.title}`;
  document.getElementById('bookHero').innerHTML = `
    <p class="eyebrow">${book.domain}</p>
    <h1>${book.title}</h1>
    <p class="book-en-hero" dir="ltr">${book.en}</p>
    <p class="lede">${book.blurb}</p>
    <ul class="meta">
      <li>${book.author || 'مؤلف غير محدد'}${book.year ? ' · ' + book.year : ''}</li>
      <li>${arNum(ready)} وحدة جاهزة</li>
    </ul>
    ${ready ? `<div class="book-progress-hero">
      <div class="bar"><span style="width:${st.pct}%"></span></div>
      <p><b>${arNum(st.done)}/${arNum(st.total)}</b> وحدة أنهيتها${st.pct ? ' · ' + arNum(st.pct) + '٪' : ''}</p>
      ${nextU ? `<a class="btn" href="unit.html?u=${nextU.id}">${st.done ? 'تابع' : 'ابدأ'}: ${nextU.title} ←</a>` : '<p class="done-note">أنهيت وحدات هذا الكتاب كلها.</p>'}
    </div>` : ''}
    ${renderMethod(book)}`;

  document.getElementById('bookParts').innerHTML = book.parts.map((part, pi) => {
    const start = book.parts.slice(0, pi).reduce((n, p) => n + p.units.length, 0);
    const list = part.units.length
      ? part.units.map((u, i) => {
          if (typeof u === 'string') {
            return `<div class="unit-row is-planned">
              <span class="unit-no">${arNum(start + i + 1)}</span>
              <span class="unit-title">${u}</span>
              <span class="unit-go">قريباً</span>
            </div>`;
          }
          const state = PF.unitState(u.id);
          return `<a class="unit-row ${state.key === 'done' ? 'is-done' : state.key === 'started' ? 'is-started' : ''}" href="unit.html?u=${u.id}">
              <span class="unit-no">${arNum(start + i + 1)}</span>
              <span class="unit-title">${u.title}</span>
              ${state.label ? `<span class="unit-state">${state.label}</span>` : ''}
              <span class="unit-go">${state.key === 'done' ? 'راجع' : 'افتح'} ←</span>
            </a>`;
        }).join('')
      : '<p class="unit-empty">لم تُخطَّط وحدات هذا الفصل بعد.</p>';

    return `
      <section class="block">
        <h2><span class="num">${arNum(pi + 1)}</span>${part.title}</h2>
        <div class="unit-list">${list}</div>
      </section>`;
  }).join('');

  document.getElementById('bookFoot').innerHTML =
    `<p>${ready ? 'ابدأ بالوحدة الأولى ثم تابع بالترتيب؛ كل وحدة تفترض ما قبلها.' : 'هذا الكتاب في قائمة العمل: تُستخرج فصوله ثم تُكتب وحداته.'}</p>`;
}
