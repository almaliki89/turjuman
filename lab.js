/* المختبر اللغوي التفاعلي V4: تشريح الجملة، طيف المعنى، الأسلوب، التلازمات، والمدوّنة المتوازية */
(function () {
  const { arNum, esc } = PF;
  const LAB = window.LINGUISTIC_LAB || {};
  const CORPUS = window.CORPUS_INDEX || [];
  const stage = document.getElementById('labStage');
  const tabsWrap = document.getElementById('labToolTabs');

  const VALID_TOOLS = new Set(['anatomy', 'spectrum', 'register', 'collocations', 'corpus']);
  const params = new URLSearchParams(location.search);
  let activeTool = VALID_TOOLS.has(params.get('tool')) ? params.get('tool') : 'anatomy';

  /* حالة كل أداة */
  let anatIdx = 0;
  let anatLang = 'en'; /* 'en' | 'ar' */
  let anatTokenIdx = 0;
  let anatVariantIdx = 0;

  let specWordIdx = 0;
  let specSenseIdx = 0;
  let specDomainFilter = 'all';

  let regStudyIdx = 0;
  let regLeftKey = 'formal';
  let regRightKey = 'journalistic';
  let regShowAll = false;
  let regUserDraft = '';

  let colHubIdx = 0;
  let colQuery = '';
  let colTab = 'explore'; /* 'explore' | 'saved' */
  let colCompareIds = [];

  let corQuery = params.get('q') || '';
  let corBook = 'all';
  let corDomain = 'all';
  let corSavedOnly = false;
  let corLimit = 20;

  function syncUrlTool() {
    try {
      const url = new URL(location.href);
      url.searchParams.set('tool', activeTool);
      history.replaceState(null, '', url.toString());
    } catch (e) { /* تجاهل */ }
  }

  function highlightKwic(text, query) {
    const raw = String(text || '');
    const q = (query || '').trim();
    if (!q || q.length < 2) return esc(raw);
    const low = raw.toLowerCase();
    const qLow = q.toLowerCase();
    let out = '';
    let pos = 0;
    let idx = low.indexOf(qLow, pos);
    while (idx !== -1) {
      out += esc(raw.slice(pos, idx));
      out += `<mark class="cor-kwic-mark">${esc(raw.slice(idx, idx + q.length))}</mark>`;
      pos = idx + q.length;
      idx = low.indexOf(qLow, pos);
    }
    out += esc(raw.slice(pos));
    return out;
  }

  /* =========================================================================
     ٠١. تشريح الجملة (Sentence Anatomy)
     ========================================================================= */
  function renderAnatomy() {
    const list = LAB.anatomy || [];
    if (!list.length) {
      stage.innerHTML = '<p class="empty">لا توجد جمل تحليلية محمّلة.</p>';
      return;
    }
    if (anatIdx >= list.length) anatIdx = 0;
    const item = list[anatIdx];
    const variant = item.variants[anatVariantIdx] || item.variants[0];
    const tokens = anatLang === 'en' ? item.enTokens : variant.arTokens;
    if (anatTokenIdx >= tokens.length) anatTokenIdx = 0;
    const selTok = tokens[anatTokenIdx] || tokens[0];

    stage.innerHTML = `
      <div class="v4-panel">
        <div class="v4-panel-head">
          <h2>اختر جملةً من المنهج لتشريح بنيتها وأثرها في الترجمة</h2>
          <span class="v4-meta-line">${arNum(list.length)} نماذج تقابلية موثّقة</span>
        </div>
        <div class="anat-sample-grid" role="group" aria-label="جمل التشريح">
          ${list.map((it, i) => `
            <button type="button" class="v4-choice-btn${i === anatIdx ? ' is-on' : ''}" data-anat-idx="${i}">
              ${arNum(i + 1)}. ${esc(it.domain)} — ${esc(it.title)}
            </button>`).join('')}
        </div>
      </div>

      <div class="v4-split">
        <div class="v4-panel anat-canvas">
          <div class="v4-panel-head">
            <div>
              <h3>${esc(item.title)}</h3>
              <div class="v4-meta-line">
                <span>${esc(item.bookTitle)}</span>
                <span aria-hidden="true">·</span>
                <a href="unit.html?u=${esc(item.unitId)}">افتح الوحدة المصدر ←</a>
              </div>
            </div>
            <a class="btn btn-ghost btn-sm" href="workbench.html?tool=diff">جرّب في محرك الفروق ←</a>
          </div>

          <div class="anat-clause-box">
            <span class="anat-clause-label">١. الأصل الإنجليزي (انقر أي عنصر لتفحص وظيفته النحوية والدلالية)</span>
            <div class="anat-token-row is-en">
              ${item.enTokens.map((tk, ti) => `
                <button type="button" class="anat-token${anatLang === 'en' && ti === anatTokenIdx ? ' is-selected' : ''}" data-tok-lang="en" data-tok-idx="${ti}">
                  <span class="anat-token-txt" dir="ltr">${esc(tk.text)}</span>
                  <span class="anat-token-role">${esc(tk.syn)}</span>
                </button>`).join('')}
            </div>
          </div>

          <div class="anat-alt-wrap" role="group" aria-label="خيارات التركيب العربي">
            <span class="anat-alt-label">جرّب بنيةً عربيةً بديلة:</span>
            <div class="anat-alt-grid">
              ${item.variants.map((vr, vi) => `
                <button type="button" class="v4-choice-btn${vi === anatVariantIdx ? ' is-on' : ''}" data-anat-var="${vi}">
                  ${esc(vr.label)}
                </button>`).join('')}
            </div>
          </div>

          <div class="anat-clause-box">
            <span class="anat-clause-label">٢. التحقق العربي المختار: ${esc(variant.structureName)}</span>
            <div class="anat-token-row is-ar">
              ${variant.arTokens.map((tk, ti) => `
                <button type="button" class="anat-token${anatLang === 'ar' && ti === anatTokenIdx ? ' is-selected' : ''}" data-tok-lang="ar" data-tok-idx="${ti}">
                  <span class="anat-token-txt">${esc(tk.text)}</span>
                  <span class="anat-token-role">${esc(tk.syn)}</span>
                </button>`).join('')}
            </div>
          </div>

          <div class="anat-implication">
            <strong>أثر التركيب في القرار الترجمي (${esc(variant.label)})</strong>
            <p><b>البؤرة الإعلامية:</b> ${esc(variant.focusRule)}</p>
            <p><b>التضمين التطبيقي:</b> ${esc(variant.implication)}</p>
          </div>
        </div>

        <aside class="v4-panel" aria-label="بطاقة تشريح العنصر والجملة">
          <div class="v4-panel-head">
            <h3>بطاقة تشريح العنصر المحدّد</h3>
            <span class="v4-meta-line">${anatLang === 'en' ? 'عنصر إنجليزي' : 'عنصر عربي'}</span>
          </div>

          <div class="anat-kv">
            <span>العنصر المختار</span>
            <strong dir="${anatLang === 'en' ? 'ltr' : 'rtl'}" style="font-size:17px;">${esc(selTok.text)}</strong>
          </div>

          <div class="anat-kv-grid">
            <div class="anat-kv">
              <span>الوظيفة النحوية (Subject / Verb / Object)</span>
              <strong>${esc(selTok.syn)}</strong>
            </div>
            <div class="anat-kv">
              <span>الدور الدلالي (Semantic Role)</span>
              <strong>${esc(selTok.sem)}</strong>
            </div>
            <div class="anat-kv">
              <span>البؤرة والمعلومة (Information Focus)</span>
              <strong>${esc(selTok.info)}</strong>
            </div>
            <div class="anat-kv">
              <span>الزمن والجهة (Tense / Modality)</span>
              <strong>${esc(item.tense)}</strong>
            </div>
          </div>

          <div class="anat-kv">
            <span>البنية الكلية للجملة المصدر</span>
            <strong>${esc(item.structure)}</strong>
          </div>

          <div class="anat-implication">
            <strong>ملاحظة تقابلية للترجمة</strong>
            <p>${esc(selTok.note || item.focusSummary)}</p>
          </div>

          <div class="anat-implication">
            <strong>الخلاصة البنيوية للدرس</strong>
            <p>${esc(item.focusSummary)}</p>
          </div>
        </aside>
      </div>
    `;

    stage.querySelectorAll('[data-anat-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        anatIdx = Number(btn.dataset.anatIdx);
        anatVariantIdx = 0;
        anatTokenIdx = 0;
        anatLang = 'en';
        renderAnatomy();
      });
    });

    stage.querySelectorAll('[data-anat-var]').forEach((btn) => {
      btn.addEventListener('click', () => {
        anatVariantIdx = Number(btn.dataset.anatVar);
        anatLang = 'ar';
        anatTokenIdx = 0;
        renderAnatomy();
      });
    });

    stage.querySelectorAll('[data-tok-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        anatLang = btn.dataset.tokLang;
        anatTokenIdx = Number(btn.dataset.tokIdx);
        renderAnatomy();
      });
    });
  }

  /* =========================================================================
     ٠٢. طيف المعنى السياقي (Meaning Spectrum)
     ========================================================================= */
  function renderSpectrum() {
    const words = LAB.spectrum || [];
    if (!words.length) return;
    if (specWordIdx >= words.length) specWordIdx = 0;
    const entry = words[specWordIdx];
    const allDomains = Array.from(new Set(entry.senses.map((s) => s.domain)));
    const visibleSenses = specDomainFilter === 'all'
      ? entry.senses
      : entry.senses.filter((s) => s.domain === specDomainFilter);
    if (specSenseIdx >= visibleSenses.length) specSenseIdx = 0;
    const sense = visibleSenses[specSenseIdx] || entry.senses[0];

    const glossaryMatches = PF.glossary().filter((t) =>
      String(t.en || '').toLowerCase().includes(entry.word.toLowerCase()) ||
      String(t.ar || '').includes(sense.ar.split('/')[0].trim())
    );
    const corpusMatches = CORPUS.filter((c) =>
      c.en.toLowerCase().includes(entry.word.toLowerCase())
    ).slice(0, 4);

    stage.innerHTML = `
      <div class="v4-panel">
        <div class="v4-panel-head">
          <h2>اختر مفردةً لاستكشاف تحوّل معناها بتبدّل السياق والمجال</h2>
          <span class="v4-meta-line">${arNum(words.length)} مفردات محورية من المنهج</span>
        </div>
        <div class="spec-word-grid">
          ${words.map((w, i) => `
            <button type="button" class="v4-choice-btn${i === specWordIdx ? ' is-on' : ''}" data-spec-word="${i}">
              <bdi class="en-text" dir="ltr">${esc(w.word)}</bdi>
              <span class="spec-word-count">${arNum(w.senses.length)} معانٍ</span>
            </button>`).join('')}
        </div>
      </div>

      <div class="v4-split">
        <div class="v4-panel">
          <div class="v4-panel-head">
            <div>
              <h2 dir="ltr" class="en-text" style="font-size:22px;">${esc(entry.word)}</h2>
              <div class="v4-meta-line">
                <span>${esc(entry.pos)}</span>
                <span aria-hidden="true">·</span>
                <span>${esc(entry.origin)}</span>
                <span aria-hidden="true">·</span>
                <a href="unit.html?u=${esc(entry.unitId)}">${esc(entry.bookTitle)} ←</a>
              </div>
            </div>
          </div>

          <div class="v4-selector-strip">
            <button type="button" class="v4-choice-btn${specDomainFilter === 'all' ? ' is-on' : ''}" data-spec-dom="all">كل المجالات</button>
            ${allDomains.map((d) => `
              <button type="button" class="v4-choice-btn${specDomainFilter === d ? ' is-on' : ''}" data-spec-dom="${esc(d)}">${esc(d)}</button>`).join('')}
          </div>

          <div class="spec-axis" role="group" aria-label="أطياف المعنى السياقية">
            ${visibleSenses.map((s, si) => `
              <button type="button" class="spec-node${s.id === sense.id ? ' is-on' : ''}" data-spec-sense="${si}">
                <span class="spec-node-dom">${esc(s.domain)}</span>
                <span class="spec-node-ar">${esc(s.ar)}</span>
                <span class="spec-node-reg">${esc(s.register)}</span>
              </button>`).join('')}
          </div>

          <div class="anat-implication">
            <strong>المعنى المقصود في هذا المقام</strong>
            <p>${esc(sense.meaning)}</p>
          </div>

          ${sense.trap && sense.trap !== '—' ? `
            <div class="spec-trap">
              <strong>فخ الحرفية المحتمل:</strong> ${esc(sense.trap)}
            </div>` : ''}
        </div>

        <aside class="v4-panel">
          <div class="v4-panel-head">
            <h3>الشاهد التطبيقي والارتباط بقاموسك</h3>
            <button type="button" class="btn btn-sm" id="specAddGlossaryBtn">＋ أضف إلى قاموسي</button>
          </div>
          <p class="form-msg" id="specMsg" role="status" style="margin:0;"></p>

          <div class="anat-kv-grid">
            <div class="anat-kv">
              <span>المقابل العربي المعتمد للمجال</span>
              <strong>${esc(sense.ar)}</strong>
            </div>
            <div class="anat-kv">
              <span>السجل والمستوى</span>
              <strong>${esc(sense.register)}</strong>
            </div>
          </div>

          <div class="anat-kv">
            <span>التلازمات الكاشفة لهذا المعنى (Collocations)</span>
            <strong dir="ltr" class="en-text">${esc(sense.collocations.join(' · '))}</strong>
          </div>

          <div class="anat-clause-box">
            <span class="anat-clause-label">مثال تطبيقي موثّق</span>
            <p class="reg-en" dir="ltr">${highlightKwic(sense.exampleEn, entry.word)}</p>
            <p class="reg-ar">${esc(sense.exampleAr)}</p>
            <div class="v4-meta-line">
              <a href="unit.html?u=${esc(sense.unitRef)}">الدرس المرجعي (${esc(sense.unitRef)}) ←</a>
            </div>
          </div>

          <div class="anat-kv">
            <span>في قاموسك الشخصي (${glossaryMatches.length ? arNum(glossaryMatches.length) : 'لا تطابق بعد'})</span>
            ${glossaryMatches.length ? glossaryMatches.map((g) => `<p style="margin:4px 0 0;font-size:13px;"><b dir="ltr" class="en-text">${esc(g.en)}</b> ← ${esc(g.ar)}</p>`).join('') : '<small style="color:var(--muted);">لم تحفظ هذه المفردة بعد في قاموسك.</small>'}
          </div>

          ${corpusMatches.length ? `
            <div class="anat-kv">
              <span>شواهد إضافية من المدوّنة المتوازية (${arNum(corpusMatches.length)})</span>
              ${corpusMatches.map((cm) => `
                <div style="margin-top:6px;padding-top:6px;border-top:1px solid var(--line-subtle);font-size:13px;">
                  <div dir="ltr" class="en-text">${highlightKwic(cm.en, entry.word)}</div>
                  <div>${esc(cm.ar)} · <a href="unit.html?u=${esc(cm.u)}">${esc(cm.ut)}</a></div>
                </div>`).join('')}
            </div>` : ''}
        </aside>
      </div>
    `;

    stage.querySelectorAll('[data-spec-word]').forEach((btn) => {
      btn.addEventListener('click', () => {
        specWordIdx = Number(btn.dataset.specWord);
        specSenseIdx = 0;
        specDomainFilter = 'all';
        renderSpectrum();
      });
    });

    stage.querySelectorAll('[data-spec-dom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        specDomainFilter = btn.dataset.specDom;
        specSenseIdx = 0;
        renderSpectrum();
      });
    });

    stage.querySelectorAll('[data-spec-sense]').forEach((btn) => {
      btn.addEventListener('click', () => {
        specSenseIdx = Number(btn.dataset.specSense);
        renderSpectrum();
      });
    });

    const addBtn = document.getElementById('specAddGlossaryBtn');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const res = PF.addTerm({
          en: `${entry.word} (${sense.collocations[0] || sense.domain})`,
          ar: sense.ar,
          note: `${sense.domain}: ${sense.meaning}`,
          category: sense.domain,
          unitId: sense.unitRef
        });
        const msg = document.getElementById('specMsg');
        if (msg) msg.textContent = res.added ? '✓ أُضيف هذا المعنى السياقي إلى قاموسك.' : '✓ محدّث في قاموسك.';
      });
    }
  }

  /* =========================================================================
     ٠٣. مرسم الأسلوب والمستوى اللغوي (Register & Tone Studio)
     ========================================================================= */
  const REG_KEYS = ['formal', 'informal', 'academic', 'literary', 'professional', 'journalistic'];

  function renderRegister() {
    const studies = LAB.registers || [];
    if (!studies.length) return;
    if (regStudyIdx >= studies.length) regStudyIdx = 0;
    const study = studies[regStudyIdx];
    const left = study.versions[regLeftKey];
    const right = study.versions[regRightKey];

    stage.innerHTML = `
      <div class="v4-panel">
        <div class="v4-panel-head">
          <div>
            <h2>اختر موقفاً تواصلياً وقارن كيف يتبدّل اللفظ والتركيب والنبرة عبر ٦ مستويات</h2>
            <div class="v4-meta-line">
              <span>${esc(study.bookTitle)}</span>
              <span aria-hidden="true">·</span>
              <a href="unit.html?u=${esc(study.unitId)}">افتح الدرس المرتبط ←</a>
            </div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="regToggleMatrixBtn">
            ${regShowAll ? 'العودة للمقارنة الثنائية' : 'عرض المصفوفة السداسية كاملة'}
          </button>
        </div>

        <div class="reg-study-grid">
          ${studies.map((st, i) => `
            <button type="button" class="v4-choice-btn${i === regStudyIdx ? ' is-on' : ''}" data-reg-study="${i}">
              ${arNum(i + 1)}. ${esc(st.title)}
            </button>`).join('')}
        </div>

        <div class="anat-implication">
          <strong>الفكرة الدلالية الأساسية المشتركة:</strong>
          <p>${esc(study.baseIdea)}</p>
        </div>
      </div>

      ${regShowAll ? `
        <div class="reg-compare-grid">
          ${REG_KEYS.map((rk) => {
            const v = study.versions[rk];
            return `
              <article class="reg-card">
                <div class="reg-card-head">
                  <strong>${esc(v.label)}</strong>
                </div>
                <p class="reg-en" dir="ltr">${esc(v.en)}</p>
                <p class="reg-ar">${esc(v.ar)}</p>
                <ul class="reg-list">
                  <li><b>اختيار المفردة:</b> ${esc(v.lexical.join(' · '))}</li>
                  <li><b>التحوّل التركيبي:</b> ${esc(v.structure)}</li>
                  <li><b>النبرة:</b> ${esc(v.tone)}</li>
                </ul>
              </article>`;
          }).join('')}
        </div>
      ` : `
        <div class="reg-compare-grid">
          <article class="reg-card">
            <div class="reg-card-head">
              <strong style="font-size:13px;color:var(--muted);">المستوى الأول (أ)</strong>
              <select id="regLeftSel" aria-label="اختيار المستوى الأول">
                ${REG_KEYS.map((rk) => `<option value="${rk}"${rk === regLeftKey ? ' selected' : ''}>${esc(study.versions[rk].label)}</option>`).join('')}
              </select>
            </div>
            <p class="reg-en" dir="ltr">${esc(left.en)}</p>
            <p class="reg-ar">${esc(left.ar)}</p>
            <ul class="reg-list">
              <li><b>اختيار المفردات:</b> ${esc(left.lexical.join(' · '))}</li>
              <li><b>البنية النحوية:</b> ${esc(left.structure)}</li>
              <li><b>النبرة والمخاطبة:</b> ${esc(left.tone)}</li>
            </ul>
          </article>

          <article class="reg-card">
            <div class="reg-card-head">
              <strong style="font-size:13px;color:var(--muted);">المستوى الثاني (ب)</strong>
              <select id="regRightSel" aria-label="اختيار المستوى الثاني">
                ${REG_KEYS.map((rk) => `<option value="${rk}"${rk === regRightKey ? ' selected' : ''}>${esc(study.versions[rk].label)}</option>`).join('')}
              </select>
            </div>
            <p class="reg-en" dir="ltr">${esc(right.en)}</p>
            <p class="reg-ar">${esc(right.ar)}</p>
            <ul class="reg-list">
              <li><b>اختيار المفردات:</b> ${esc(right.lexical.join(' · '))}</li>
              <li><b>البنية النحوية:</b> ${esc(right.structure)}</li>
              <li><b>النبرة والمخاطبة:</b> ${esc(right.tone)}</li>
            </ul>
          </article>
        </div>
      `}

      <div class="v4-panel">
        <div class="v4-panel-head">
          <h3>مختبر التحويل التطبيقي: أعد صياغة النص في المستوى الثاني (${esc(right.label)})</h3>
          <button type="button" class="btn btn-ghost btn-sm" id="regSavePortfolioBtn">＋ حفظ التجربة في ملف الأعمال</button>
        </div>
        <textarea class="v4-textarea" id="regPracticeTa" placeholder="اكتب صياغتك العربية المقترحة لهذا الموقف وفق نبرة ${esc(right.label)}…">${esc(regUserDraft)}</textarea>
        <div id="regPracticeDiff" class="anat-implication"${regUserDraft.trim() ? '' : ' hidden'}>
          <strong>مقارنة صياغتك مع النموذج المرجعي للمستوى (${esc(right.label)})</strong>
          <div class="diff-line" style="font-size:14.5px;">${regUserDraft.trim() ? PF.computeWordDiff(right.ar, regUserDraft).map((tok) => tok.type === 'del' ? `<del class="diff-del">${esc(tok.text)}</del>` : tok.type === 'add' ? `<ins class="diff-add">${esc(tok.text)}</ins>` : `<span>${esc(tok.text)}</span>`).join(' ') : ''}</div>
        </div>
        <p class="form-msg" id="regSavedMsg" role="status" style="margin:0;"></p>
      </div>
    `;

    stage.querySelectorAll('[data-reg-study]').forEach((btn) => {
      btn.addEventListener('click', () => {
        regStudyIdx = Number(btn.dataset.regStudy);
        regUserDraft = '';
        renderRegister();
      });
    });

    document.getElementById('regToggleMatrixBtn').addEventListener('click', () => {
      regShowAll = !regShowAll;
      renderRegister();
    });

    const leftSel = document.getElementById('regLeftSel');
    const rightSel = document.getElementById('regRightSel');
    if (leftSel) leftSel.addEventListener('change', () => { regLeftKey = leftSel.value; renderRegister(); });
    if (rightSel) rightSel.addEventListener('change', () => { regRightKey = rightSel.value; renderRegister(); });

    const ta = document.getElementById('regPracticeTa');
    const diffOut = document.getElementById('regPracticeDiff');
    if (ta) {
      ta.addEventListener('input', () => {
        regUserDraft = ta.value;
        if (!diffOut) return;
        const val = regUserDraft.trim();
        diffOut.hidden = !val;
        if (val) {
          const line = diffOut.querySelector('.diff-line');
          if (line) {
            line.innerHTML = PF.computeWordDiff(right.ar, val).map((tok) =>
              tok.type === 'del' ? `<del class="diff-del">${esc(tok.text)}</del>`
                : tok.type === 'add' ? `<ins class="diff-add">${esc(tok.text)}</ins>`
                : `<span>${esc(tok.text)}</span>`
            ).join(' ');
          }
        }
      });
    }

    const pfBtn = document.getElementById('regSavePortfolioBtn');
    if (pfBtn) {
      pfBtn.addEventListener('click', () => {
        const val = regUserDraft.trim() || right.ar;
        PF.savePortfolioItem({
          title: `تحويل الأسلوب: ${study.title} (${right.label})`,
          domain: 'أسلوبية وسجل لغوي',
          unitId: study.unitId,
          sourceText: right.en,
          drafts: [{ text: left.ar, rationale: `مقارنة من مستوى ${left.label}`, at: new Date().toISOString() }],
          finalText: val,
          decisions: right.lexical,
          reflection: `التحوّل التركيبي المعتمد: ${right.structure}`
        });
        document.getElementById('regSavedMsg').textContent = '✓ حُفظت تجربة الأسلوب في ملف أعمالك.';
      });
    }
  }

  /* =========================================================================
     ٠٤. مستكشف التلازمات اللفظية (Collocation Explorer)
     ========================================================================= */
  function renderCollocations() {
    const hubs = LAB.collocations || [];
    const saved = PF.savedCollocations();
    const savedIds = new Set(saved.map((x) => x.id));
    const q = colQuery.trim().toLowerCase();

    const filteredHubs = hubs.filter((h) => {
      if (!q) return true;
      return `${h.pivotEn} ${h.pivotAr} ${h.domain}`.toLowerCase().includes(q) ||
        h.partners.some((p) => `${p.en} ${p.ar} ${p.trap} ${p.note}`.toLowerCase().includes(q));
    });
    if (colHubIdx >= filteredHubs.length) colHubIdx = 0;
    const activeHub = filteredHubs[colHubIdx] || null;

    const allPartners = [];
    hubs.forEach((h) => {
      h.partners.forEach((p, idx) => {
        allPartners.push({ ...p, id: `${h.id}::${idx}`, unitId: h.unitId, bookTitle: h.bookTitle, domain: h.domain });
      });
    });
    const comparedItems = allPartners.filter((p) => colCompareIds.includes(p.id));

    const corpusEvidence = activeHub
      ? CORPUS.filter((c) => {
          const piv = activeHub.pivotEn.split('/')[0].trim().toLowerCase();
          return c.en.toLowerCase().includes(piv) || c.ar.includes(activeHub.pivotAr.split('/')[0].trim());
        }).slice(0, 4)
      : [];

    stage.innerHTML = `
      <div class="v4-panel">
        <div class="v4-panel-head">
          <h2>اكتشاف التلازمات اللفظية وكشف مصائد الحرفية</h2>
          <div class="v4-selector-strip">
            <button type="button" class="v4-choice-btn${colTab === 'explore' ? ' is-on' : ''}" data-col-tab="explore">محاور التلازم (${arNum(hubs.length)})</button>
            <button type="button" class="v4-choice-btn${colTab === 'saved' ? ' is-on' : ''}" data-col-tab="saved">${saved.length ? `تلازماتي المحفوظة (${arNum(saved.length)})` : 'تلازماتي المحفوظة'}</button>
          </div>
        </div>

        <label class="cor-field">
          <span>ابحث عن كلمة محور أو تلازم (بالعربية أو الإنجليزية)</span>
          <input id="colSearchInp" type="search" value="${esc(colQuery)}" placeholder="مثال: decision, قرار, crime, heavy, جريمة…">
        </label>
      </div>

      ${comparedItems.length ? `
        <div class="v4-panel">
          <div class="v4-panel-head">
            <h3>لوحة المقارنة الجانبية للتلازمات (${arNum(comparedItems.length)})</h3>
            <button type="button" class="link-btn" id="colClearCompareBtn">مسح المقارنة</button>
          </div>
          <div class="col-grid">
            ${comparedItems.map((it) => `
              <article class="col-card">
                <span class="v4-meta-line">${esc(it.kind)} · ${esc(it.domain)}</span>
                <div class="col-en" dir="ltr">${esc(it.en)}</div>
                <div class="col-ar">✓ ${esc(it.ar)}</div>
                <div class="col-trap">✗ الحرفية الشائعة: ${esc(it.trap)}</div>
                <p style="margin:0;font-size:12.5px;color:var(--body);">${esc(it.note)}</p>
              </article>`).join('')}
          </div>
        </div>` : ''}

      ${colTab === 'saved' ? `
        <div class="v4-panel">
          <div class="v4-panel-head">
            <h3>${saved.length ? `مجموعتك الشخصية من التلازمات اللفظية (${arNum(saved.length)})` : 'مجموعتك الشخصية من التلازمات اللفظية'}</h3>
          </div>
          ${saved.length ? `
            <div class="col-grid">
              ${saved.map((it) => `
                <article class="col-card">
                  <span class="v4-meta-line">${esc(it.kind || 'تلازم')} · ${esc(it.bookTitle || '')}</span>
                  <div class="col-en" dir="ltr">${esc(it.en)}</div>
                  <div class="col-ar">✓ ${esc(it.ar)}</div>
                  ${it.trap ? `<div class="col-trap">✗ ${esc(it.trap)}</div>` : ''}
                  ${it.note ? `<p style="margin:0;font-size:12.5px;color:var(--body);">${esc(it.note)}</p>` : ''}
                  <div class="col-actions">
                    <button type="button" class="link-btn" data-col-unsave="${esc(it.id)}">إزالة من المحفوظات</button>
                  </div>
                </article>`).join('')}
            </div>
          ` : '<p class="empty">لم تحفظ تلازمات بعد. انقر «حفظ في مجموعتي» على أي تلازم لتجميع مرجعك الشخصي.</p>'}
        </div>
      ` : `
        <div class="v4-panel">
          <div class="col-hub-grid">
            ${filteredHubs.map((h, i) => `
              <button type="button" class="v4-choice-btn${i === colHubIdx ? ' is-on' : ''}" data-col-hub="${i}">
                <bdi class="en-text" dir="ltr">${esc(h.pivotEn)}</bdi>
                <span class="col-hub-ar">${esc(h.pivotAr)}</span>
              </button>`).join('')}
          </div>

          ${activeHub ? `
            <div class="v4-panel-head">
              <div>
                <h3>محور: <span dir="ltr" class="en-text">${esc(activeHub.pivotEn)}</span> (${esc(activeHub.pivotAr)})</h3>
                <div class="v4-meta-line">
                  <span>${esc(activeHub.domain)}</span>
                  <span aria-hidden="true">·</span>
                  <span>${esc(activeHub.bookTitle)}</span>
                  <span aria-hidden="true">·</span>
                  <a href="unit.html?u=${esc(activeHub.unitId)}">افتح الدرس المصدر ←</a>
                </div>
              </div>
            </div>

            <div class="col-grid">
              ${activeHub.partners.map((p, pi) => {
                const pid = `${activeHub.id}::${pi}`;
                const isSaved = savedIds.has(pid);
                const isCmp = colCompareIds.includes(pid);
                return `
                  <article class="col-card">
                    <span class="v4-meta-line">${esc(p.kind)}</span>
                    <div class="col-pair">
                      <span class="col-en" dir="ltr">${esc(p.en)}</span>
                      <span class="col-ar">✓ ${esc(p.ar)}</span>
                      <span class="col-trap">✗ حرفية خاطئة: ${esc(p.trap)}</span>
                    </div>
                    <p style="margin:0;font-size:13px;color:var(--body);line-height:1.6;">${esc(p.note)}</p>
                    <div class="col-actions">
                      <button type="button" class="v4-choice-btn${isSaved ? ' is-on' : ''}" data-col-save="${esc(pid)}">${isSaved ? '✓ محفوظ' : 'حفظ التلازم'}</button>
                      <button type="button" class="v4-choice-btn${isCmp ? ' is-on' : ''}" data-col-cmp="${esc(pid)}">${isCmp ? 'في المقارنة' : 'قارن'}</button>
                      <button type="button" class="v4-choice-btn" data-col-glos="${esc(pid)}">＋ قاموسي</button>
                    </div>
                  </article>`;
              }).join('')}
            </div>

            ${corpusEvidence.length ? `
              <div class="anat-implication">
                <strong>شواهد من المدوّنة المتوازية للمنهج</strong>
                ${corpusEvidence.map((ce) => `
                  <p><span dir="ltr" class="en-text">${esc(ce.en)}</span> ← <b>${esc(ce.ar)}</b> (<a href="unit.html?u=${esc(ce.u)}">${esc(ce.ut)}</a>)</p>
                `).join('')}
              </div>` : ''}
          ` : '<p class="empty">لا توجد محاور تلازم مطابقة لبحثك.</p>'}
        </div>
      `}
      <p class="form-msg" id="colStatusMsg" role="status" style="margin:0;"></p>
    `;

    const sInp = document.getElementById('colSearchInp');
    if (sInp) {
      sInp.addEventListener('input', () => {
        colQuery = sInp.value;
        const pos = sInp.selectionStart;
        renderCollocations();
        const r = document.getElementById('colSearchInp');
        if (r) { r.focus(); try { r.setSelectionRange(pos, pos); } catch (e) { /* تجاهل */ } }
      });
    }

    stage.querySelectorAll('[data-col-tab]').forEach((btn) => {
      btn.addEventListener('click', () => { colTab = btn.dataset.colTab; renderCollocations(); });
    });

    stage.querySelectorAll('[data-col-hub]').forEach((btn) => {
      btn.addEventListener('click', () => { colHubIdx = Number(btn.dataset.colHub); renderCollocations(); });
    });

    stage.querySelectorAll('[data-col-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const it = allPartners.find((x) => x.id === btn.dataset.colSave);
        if (!it) return;
        PF.toggleSavedCollocation(it);
        renderCollocations();
      });
    });

    stage.querySelectorAll('[data-col-unsave]').forEach((btn) => {
      btn.addEventListener('click', () => {
        PF.toggleSavedCollocation({ id: btn.dataset.colUnsave });
        renderCollocations();
      });
    });

    stage.querySelectorAll('[data-col-cmp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.colCmp;
        if (colCompareIds.includes(id)) colCompareIds = colCompareIds.filter((x) => x !== id);
        else colCompareIds = [...colCompareIds.slice(-2), id];
        renderCollocations();
      });
    });

    const clrCmp = document.getElementById('colClearCompareBtn');
    if (clrCmp) clrCmp.addEventListener('click', () => { colCompareIds = []; renderCollocations(); });

    stage.querySelectorAll('[data-col-glos]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const it = allPartners.find((x) => x.id === btn.dataset.colGlos);
        if (!it) return;
        const res = PF.addTerm({ en: it.en, ar: it.ar, note: `${it.kind}: ${it.note}`, category: it.domain, unitId: it.unitId });
        const msg = document.getElementById('colStatusMsg');
        if (msg) msg.textContent = res.added ? `✓ أُضيف «${it.ar}» إلى قاموسك.` : `✓ حُدّث «${it.ar}» في قاموسك.`;
      });
    });
  }

  /* =========================================================================
     ٠٥. مستكشف المدوّنة المتوازية (Parallel Corpus Explorer)
     ========================================================================= */
  function renderCorpus() {
    const savedList = PF.savedCorpusExamples();
    const savedSet = new Set(savedList.map((x) => x.id));
    const q = corQuery.trim().toLowerCase();

    const domains = Array.from(new Set(CORPUS.map((c) => c.d).filter(Boolean)));
    const books = (window.BOOKS || []).filter((b) => CORPUS.some((c) => c.b === b.id));

    const matched = CORPUS.filter((c) => {
      if (corSavedOnly && !savedSet.has(c.id)) return false;
      if (corBook !== 'all' && c.b !== corBook) return false;
      if (corDomain !== 'all' && c.d !== corDomain) return false;
      if (!q) return true;
      return `${c.en} ${c.lit} ${c.ar} ${c.why} ${c.ut} ${c.bt}`.toLowerCase().includes(q);
    });

    const shown = matched.slice(0, corLimit);
    const glossaryMatches = q.length >= 2
      ? PF.glossary().filter((t) => `${t.en} ${t.ar} ${t.note || ''}`.toLowerCase().includes(q)).slice(0, 6)
      : [];

    stage.innerHTML = `
      <div class="v4-panel">
        <div class="v4-panel-head">
          <div>
            <h2>مستكشف المدوّنة المتوازية (${arNum(CORPUS.length)} شاهداً حقيقياً من المنهج)</h2>
            <div class="v4-meta-line">
              <span>${matched.length ? `${arNum(matched.length)} نتيجة مطابقة` : 'لا نتائج مطابقة'}</span>
              <span aria-hidden="true">·</span>
              <span>${savedList.length ? `${arNum(savedList.length)} شواهد محفوظة في مجموعتك` : 'لا شواهد محفوظة بعد'}</span>
            </div>
          </div>
          <button type="button" class="v4-choice-btn${corSavedOnly ? ' is-on' : ''}" id="corSavedToggle">
            ${corSavedOnly ? 'عرض كل المدوّنة' : (savedList.length ? `مجموعتي المحفوظة (${arNum(savedList.length)})` : 'مجموعتي المحفوظة')}
          </button>
        </div>

        <div class="cor-toolbar">
          <label class="cor-field">
            <span>ابحث سياقياً بالعربية أو الإنجليزية (KWIC Concordance)</span>
            <input id="corSearchInp" type="search" value="${esc(corQuery)}" placeholder="مثال: shall, metaphor, قضاء, قرار, التلازم…">
          </label>
          <label class="cor-field">
            <span>تصفية حسب المرجع</span>
            <select id="corBookSel">
              <option value="all">كل المراجع (${arNum(books.length)})</option>
              ${books.map((b) => `<option value="${esc(b.id)}"${corBook === b.id ? ' selected' : ''}>${esc(b.title)}</option>`).join('')}
            </select>
          </label>
          <label class="cor-field">
            <span>تصفية حسب الحقل</span>
            <select id="corDomSel">
              <option value="all">كل الحقول (${arNum(domains.length)})</option>
              ${domains.map((d) => `<option value="${esc(d)}"${corDomain === d ? ' selected' : ''}>${esc(d)}</option>`).join('')}
            </select>
          </label>
          <button type="button" class="btn btn-ghost btn-sm" id="corResetBtn">مسح</button>
        </div>

        ${glossaryMatches.length ? `
          <div class="anat-implication">
            <strong>مقارنة مع قراراتك المحفوظة في القاموس الشخصي (${arNum(glossaryMatches.length)})</strong>
            <p>${glossaryMatches.map((g) => `<span dir="ltr" class="en-text">${esc(g.en)}</span> ← <b>${esc(g.ar)}</b>`).join(' · ')}</p>
          </div>` : ''}
      </div>

      ${shown.length ? `
        <div class="v4-stage">
          ${shown.map((row) => {
            const isSaved = savedSet.has(row.id);
            return `
              <article class="cor-row">
                <div class="cor-row-cols">
                  <div class="cor-cell">
                    <span>النص المصدر (EN)</span>
                    <p dir="ltr" class="en-text">${highlightKwic(row.en, corQuery)}</p>
                  </div>
                  <div class="cor-cell">
                    <span>المعالجة الحرفية / الأولى</span>
                    <p>${highlightKwic(row.lit || '—', corQuery)}</p>
                  </div>
                  <div class="cor-cell">
                    <span>المعالجة التواصلية / المرجعية</span>
                    <p><b>${highlightKwic(row.ar, corQuery)}</b></p>
                  </div>
                </div>
                ${row.why ? `<p style="margin:0;font-size:13px;color:var(--body);line-height:1.6;"><b>التعليل المنهجي:</b> ${highlightKwic(row.why, corQuery)}</p>` : ''}
                <div class="cor-foot">
                  <span>المصدر: <a href="book.html?b=${esc(row.b)}">${esc(row.bt)}</a>${row.au ? ' (' + esc(row.au) + (row.yr ? ' · ' + esc(row.yr) : '') + ')' : ''} — <a href="unit.html?u=${esc(row.u)}">${esc(row.ut)}</a> · ${esc(row.d)}</span>
                  <div class="col-actions" style="margin:0;">
                    <button type="button" class="v4-choice-btn${isSaved ? ' is-on' : ''}" data-cor-save="${esc(row.id)}">${isSaved ? '✓ في مجموعتي' : 'جمع الشاهد'}</button>
                    <a class="btn btn-ghost btn-sm" href="workbench.html?tool=diff">تحليل في محرك الفروق ←</a>
                  </div>
                </div>
              </article>`;
          }).join('')}
        </div>
        ${matched.length > shown.length ? `
          <div style="display:flex;justify-content:center;">
            <button type="button" class="btn btn-ghost" id="corLoadMoreBtn">عرض ${arNum(Math.min(20, matched.length - shown.length))} شاهداً إضافياً (متبقٍ ${arNum(matched.length - shown.length)})</button>
          </div>` : ''}
      ` : '<p class="empty">لا توجد شواهد مطابقة في المدوّنة لهذه التصفية.</p>'}
    `;

    const sInp = document.getElementById('corSearchInp');
    if (sInp) {
      sInp.addEventListener('input', () => {
        corQuery = sInp.value;
        corLimit = 20;
        const pos = sInp.selectionStart;
        renderCorpus();
        const r = document.getElementById('corSearchInp');
        if (r) { r.focus(); try { r.setSelectionRange(pos, pos); } catch (e) { /* تجاهل */ } }
      });
    }

    document.getElementById('corBookSel').addEventListener('change', (e) => {
      corBook = e.target.value;
      corLimit = 20;
      renderCorpus();
    });
    document.getElementById('corDomSel').addEventListener('change', (e) => {
      corDomain = e.target.value;
      corLimit = 20;
      renderCorpus();
    });
    document.getElementById('corSavedToggle').addEventListener('click', () => {
      corSavedOnly = !corSavedOnly;
      corLimit = 20;
      renderCorpus();
    });
    document.getElementById('corResetBtn').addEventListener('click', () => {
      corQuery = '';
      corBook = 'all';
      corDomain = 'all';
      corSavedOnly = false;
      corLimit = 20;
      renderCorpus();
    });

    const moreBtn = document.getElementById('corLoadMoreBtn');
    if (moreBtn) {
      moreBtn.addEventListener('click', () => {
        corLimit += 20;
        renderCorpus();
      });
    }

    stage.querySelectorAll('[data-cor-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const row = CORPUS.find((x) => x.id === btn.dataset.corSave);
        if (!row) return;
        PF.toggleSavedCorpusExample(row);
        renderCorpus();
      });
    });
  }

  function animateStageEnter() {
    if (!stage || !window.TURJUMAN_MOTION || !window.TURJUMAN_MOTION.canAnimate()) return;
    stage.classList.remove('v4-stage-enter');
    if (typeof stage.offsetWidth === 'number') void stage.offsetWidth;
    stage.classList.add('v4-stage-enter');
  }

  const LAB_GUIDES = {
    anatomy: {
      focus: 'تفكيك الجملة إلى وظائف نحوية وأدوار دلالية ومقارنة أثر ترتيب الكلمات العربية.',
      input: 'اختر شاهداً من المنهج ثم انقر أي عنصر أو جرّب بنيةً عربيةً بديلة.',
      impact: 'يُظهر كيف يغيّر تقديم المبتدأ أو الفعل البؤرة الإعلامية في الترجمة.',
      bridgeHref: 'workbench.html?tool=diff',
      bridgeLabel: 'جرّب صياغتين في محترف المترجم ←'
    },
    spectrum: {
      focus: 'رصد تبدّل معنى اللفظ الواحد عبر السياقات القانونية والإعلامية والأدبية.',
      input: 'اختر مفردة ثم صفِّ حسب المجال أو قارن الشاهد بقاموسك الشخصي.',
      impact: 'يمنع النقل الحرفي لكلمة متعددة المعاني خارج حقلها التخصصي.',
      bridgeHref: 'workbench.html?tool=qa',
      bridgeLabel: 'دقّق اتساق المصطلح في مكتب QA ←'
    },
    register: {
      focus: 'المقارنة بين مستويات الأسلوب (رسمي، صحفي، أكاديمي، إبداعي) للمعنى ذاته.',
      input: 'حدّد السجلّ الأيمن والأيسر أو اكتب صياغتك لمطابقة النبرة.',
      impact: 'يضبط ملاءمة النص للجمهور المستهدف وقنوات النشر.',
      bridgeHref: 'workbench.html?tool=radar',
      bridgeLabel: 'قيّم جودة صياغتك برادار المعايير ←'
    },
    collocations: {
      focus: 'اكتشاف التلازمات اللفظية الطبيعية وتفادي الترجمة الكلسية المفكّكة.',
      input: 'استكشف محور الفعل أو ابحث في التلازمات المحفوظة وقارن بينها.',
      impact: 'يرفع سلاسة العربية وفصاحتها المعجمية في المسودات المهنية.',
      bridgeHref: 'workbench.html?tool=portfolio',
      bridgeLabel: 'وثّق اختيارك في ملف الأعمال ←'
    },
    corpus: {
      focus: 'البحث داخل شواهد المنهج المتوازية (إنجليزي ↔ عربي) واسترجاع سياقها الأصلي.',
      input: 'اكتب كلمةً أو صفِّ بحسب الكتاب والمجال لعرض السياق الكامل.',
      impact: 'يوثّق القرارات الترجمية بشواهد حقيقية من المراجع الـ ٢٣.',
      bridgeHref: 'workbench.html?tool=diff',
      bridgeLabel: 'استورد شاهداً للمقارنة في المحترف ←'
    }
  };

  function renderLabGuide() {
    const guideEl = document.getElementById('labToolGuide');
    if (!guideEl) return;
    const g = LAB_GUIDES[activeTool] || LAB_GUIDES.anatomy;
    guideEl.innerHTML = `
      <div class="v4-guide-items">
        <div class="v4-guide-cell"><span>ماذا تحلّل</span><strong>${esc(g.focus)}</strong></div>
        <div class="v4-guide-cell"><span>المدخل المطلوب</span><strong>${esc(g.input)}</strong></div>
        <div class="v4-guide-cell"><span>الأثر الترجمي</span><strong>${esc(g.impact)}</strong></div>
      </div>
      <a class="v4-guide-bridge" href="${esc(g.bridgeHref)}">${esc(g.bridgeLabel)}</a>`;
  }

  function render(opts) {
    tabsWrap.querySelectorAll('[data-tool]').forEach((btn) => {
      const on = btn.dataset.tool === activeTool;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-selected', String(on));
    });
    renderLabGuide();
    if (activeTool === 'anatomy') renderAnatomy();
    else if (activeTool === 'spectrum') renderSpectrum();
    else if (activeTool === 'register') renderRegister();
    else if (activeTool === 'collocations') renderCollocations();
    else renderCorpus();
    if (opts && opts.animate) animateStageEnter();
  }

  tabsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tool]');
    if (!btn) return;
    activeTool = btn.dataset.tool;
    syncUrlTool();
    render({ animate: true });
  });
  tabsWrap.addEventListener('keydown', (e) => {
    const btns = Array.from(tabsWrap.querySelectorAll('[data-tool]'));
    const cur = e.target.closest('[data-tool]');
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
      activeTool = target.dataset.tool;
      syncUrlTool();
      render({ animate: true });
      target.focus();
    }
  });

  window.addEventListener('turjuman:prefs', () => {
    render();
    if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals();
  });
  render();
  if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals();
}());
