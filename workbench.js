/* محترف المترجم وضبط الجودة V4: الفروق الدلالية، رادار الجودة، المحاكي، ملف الأعمال، ومكتب QA */
(function () {
  const { arNum, esc } = PF;
  const LAB = window.LINGUISTIC_LAB || {};
  const CORPUS = window.CORPUS_INDEX || [];
  const stage = document.getElementById('wbStage');
  const tabsWrap = document.getElementById('wbToolTabs');

  const VALID_TOOLS = new Set(['diff', 'radar', 'simulator', 'portfolio', 'qa']);
  const params = new URLSearchParams(location.search);
  let activeTool = VALID_TOOLS.has(params.get('tool')) ? params.get('tool') : 'diff';
  const paramUnitId = params.get('unit') || '';

  /* --- الحالة الابتدائية المحمّلة من المنهج أو بيانات المتعلّم --- */
  function findInitialPreset() {
    if (paramUnitId) {
      const unitPairs = CORPUS.filter((c) => c.u === paramUnitId);
      const unitRevs = PF.studioRevisions(paramUnitId);
      const unitDraft = PF.studioDraft(paramUnitId);
      if (unitPairs.length) {
        const pair = unitPairs[0];
        const learnerText = (unitRevs[0] && unitRevs[0].translation) || (unitDraft && unitDraft.translation) || '';
        return {
          title: `${pair.bt} · ${pair.ut}`,
          unitId: paramUnitId,
          sourceEn: pair.en,
          draftA: learnerText || pair.lit || pair.en,
          draftB: pair.ar
        };
      }
    }
    const revs = PF.studioRevisions();
    if (revs.length >= 2) {
      const latest = revs[0];
      const earlier = revs.find((r) => r.unitId === latest.unitId && r.sentIdx === latest.sentIdx && r.id !== latest.id) || revs[1];
      return {
        title: 'مقارنة مسودات المرسم الشخصي',
        unitId: latest.unitId || '',
        sourceEn: latest.sourceEn || '',
        draftA: earlier.translation || '',
        draftB: latest.translation || ''
      };
    }
    const sample = CORPUS.find((c) => c.lit && c.ar && c.lit !== c.ar) || CORPUS[0];
    if (sample) {
      return {
        title: `${sample.bt} · ${sample.ut}`,
        unitId: sample.u,
        sourceEn: sample.en,
        draftA: sample.lit || sample.ar,
        draftB: sample.ar
      };
    }
    return { title: '', unitId: '', sourceEn: '', draftA: '', draftB: '' };
  }

  const initPreset = findInitialPreset();
  let diffState = {
    label: initPreset.title,
    unitId: initPreset.unitId,
    sourceEn: initPreset.sourceEn,
    draftA: initPreset.draftA,
    draftB: initPreset.draftB,
    statusMsg: ''
  };

  /* حالة رادار الجودة */
  let radarWorkTitle = initPreset.title || '';
  let radarUnitId = paramUnitId || '';
  let radarPortfolioId = '';
  let radarScores = {};
  let radarNotes = '';
  let radarStatusMsg = '';

  /* حالة المحاكي */
  const SCENARIOS = LAB.scenarios || [];
  let simScenarioIdx = 0;
  let simStageIdx = 0;
  let simAnswers = {}; /* { [stageId]: optionId } */
  let simDraft = '';
  let simJustification = '';
  let simShowRef = false;
  let simSavedMsg = '';

  /* حالة ملف الأعمال */
  let pfShowForm = false;
  let pfEditingId = '';
  let pfStatusMsg = '';

  /* حالة مكتب ضمان الجودة */
  let qaEntryId = paramUnitId ? `unit:${paramUnitId}` : 'custom';
  const savedInitialQa = PF.qaStates()[qaEntryId] || null;
  let qaSourceEn = (savedInitialQa && savedInitialQa.sourceEn) || initPreset.sourceEn;
  let qaTargetAr = (savedInitialQa && savedInitialQa.targetAr) || (paramUnitId && PF.studioDraft(paramUnitId).translation) || initPreset.draftB;
  let qaStatusMsg = '';

  function syncUrlTool() {
    try {
      const url = new URL(location.href);
      url.searchParams.set('tool', activeTool);
      history.replaceState(null, '', url.toString());
    } catch (e) { /* تجاهل */ }
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1200);
  }

  /* =========================================================================
     ٠٦. محرك الفروق الدلالية (Semantic Difference Engine)
     ========================================================================= */
  function renderDiffEngine() {
    const res = PF.analyzeSemanticDiff(diffState.sourceEn, diffState.draftA, diffState.draftB);
    const corpusPresets = CORPUS.filter((c) => c.lit && c.ar && c.lit !== c.ar).slice(0, 24);
    const revisions = PF.studioRevisions();
    const portfolio = PF.portfolioItems();

    /* الأخطاء الدلالية المحقّقة مرتبطة فقط بسجل أخطاء المتعلم الفعلي إن وجدت */
    const nbEntries = PF.notebookAll();
    const verifiedSemantic = nbEntries.filter((e) => {
      const cls = PF.classifyError(e);
      if (cls.key !== 'semantic' && cls.key !== 'terminological' && cls.key !== 'lexical') return false;
      if (diffState.unitId && e.unitId === diffState.unitId) return true;
      const hay = `${diffState.sourceEn} ${diffState.draftA}`.toLowerCase();
      return e.chosen && hay.includes(String(e.chosen).toLowerCase());
    });

    const inlineHtml = res.tokens.map((tok) => {
      if (tok.type === 'del') return `<del class="diff-del">${esc(tok.text)}</del>`;
      if (tok.type === 'add') return `<ins class="diff-add">${esc(tok.text)}</ins>`;
      return `<span>${esc(tok.text)}</span>`;
    }).join(' ');

    const spanLabel = (k) => (k === 'modified' ? 'تعبير معدّل' : k === 'added' ? 'إضافة' : 'حذف');

    stage.innerHTML = `
      <div class="v4-panel">
        <div class="v4-panel-head">
          <div>
            <h2>محرك الفروق النصية والبنيوية والدلالية</h2>
            <div class="v4-meta-line">قارن مسودّتين أو صياغة حرفية مقابل تواصلية مع فصلٍ صريح بين التغيّر الأسلوبي والخطأ الدلالي المحقَّق.</div>
          </div>
          <div class="v4-selector-strip">
            <label class="cor-field" style="min-width:240px;">
              <span>استيراد من المدوّنة أو مسوداتك</span>
              <select id="diffPresetSelect" class="v4-select">
                <option value="">اختر نصاً للمقارنة…</option>
                ${revisions.length ? `<optgroup label="مسودات المرسم الشخصي (${arNum(revisions.length)})">
                  ${revisions.slice(0, 12).map((rv, i) => `<option value="rev:${i}">${esc((rv.sourceEn || '').slice(0, 52))} · نسخة ${arNum(rv.versionNum || 1)}</option>`).join('')}
                </optgroup>` : ''}
                ${portfolio.length ? `<optgroup label="ملف الأعمال (${arNum(portfolio.length)})">
                  ${portfolio.slice(0, 10).map((p, i) => `<option value="pf:${i}">${esc(p.title)}</option>`).join('')}
                </optgroup>` : ''}
                <optgroup label="شواهد المنهج (حرفي مقابل تواصلي)">
                  ${corpusPresets.map((c, i) => `<option value="cor:${i}">${esc(c.bt)} · ${esc(c.en.slice(0, 46))}</option>`).join('')}
                </optgroup>
              </select>
            </label>
          </div>
        </div>

        <label class="cor-field">
          <span>النص المصدر الإنجليزي (للتحقق من اتساق الأرقام والسياق)</span>
          <textarea id="diffSourceInput" class="v4-textarea" dir="ltr" rows="2" placeholder="Paste or type English source sentence...">${esc(diffState.sourceEn)}</textarea>
        </label>

        <div class="v4-split-equal">
          <label class="cor-field">
            <span>الصياغة الأولى (المسودة أ / الترجمة الحرفية)</span>
            <textarea id="diffDraftA" class="v4-textarea" rows="2" placeholder="اكتب الصياغة الأولى…">${esc(diffState.draftA)}</textarea>
          </label>
          <label class="cor-field">
            <span>الصياغة الثانية (المسودة ب / الصياغة المنقّحة)</span>
            <textarea id="diffDraftB" class="v4-textarea" rows="2" placeholder="اكتب الصياغة الثانية…">${esc(diffState.draftB)}</textarea>
          </label>
        </div>

        <div class="wb-diff-actions">
          <button type="button" class="btn btn-ghost btn-sm" id="diffSwapBtn">تبديل الصياغتين ⇄</button>
          <button type="button" class="btn btn-ghost btn-sm" id="diffToPortfolioBtn">＋ حفظ في ملف الأعمال</button>
          <button type="button" class="btn btn-ghost btn-sm" id="diffToQaBtn">فحص الصياغة الثانية في مكتب QA ←</button>
          ${diffState.statusMsg ? `<span class="form-msg" role="status">${esc(diffState.statusMsg)}</span>` : ''}
        </div>
      </div>

      <div class="diff-summary-strip" aria-label="ملخص الفروق">
        <div class="diff-stat"><span>كلمات مضافة</span><b class="${res.addedCount ? '' : 'is-unmeasured'}">${res.addedCount ? arNum(res.addedCount) : '—'}</b></div>
        <div class="diff-stat"><span>كلمات محذوفة</span><b class="${res.removedCount ? '' : 'is-unmeasured'}">${res.removedCount ? arNum(res.removedCount) : '—'}</b></div>
        <div class="diff-stat"><span>تعبيرات معدّلة</span><b class="${res.modifiedCount ? '' : 'is-unmeasured'}">${res.modifiedCount ? arNum(res.modifiedCount) : '—'}</b></div>
        <div class="diff-stat"><span>اختلافات بنيوية ودلالية</span><b class="${(res.structural.length + res.meaningShifts.length) ? '' : 'is-unmeasured'}">${(res.structural.length + res.meaningShifts.length) ? arNum(res.structural.length + res.meaningShifts.length) : '—'}</b></div>
      </div>

      <div class="v4-split">
        <div class="v4-panel">
          <div class="v4-panel-head">
            <h3>العرض المقارن المدمج</h3>
            <span class="v4-meta-line">المشطوب من «أ» · الملوّن من «ب»</span>
          </div>
          <div class="anat-clause-box">
            <div class="diff-line" style="font-size:16px;line-height:1.9;">${inlineHtml || '<span class="v4-meta-line">أدخل صياغتين للمقارنة.</span>'}</div>
          </div>

          <h3 style="margin:4px 0 0;font-size:15px;">تفكيك المقاطع المتغيّرة (${arNum(res.spans.length)})</h3>
          ${res.spans.length ? `
            <div class="diff-span-list">
              ${res.spans.map((sp) => `
                <div class="diff-span-row">
                  <span class="v4-meta-line">${spanLabel(sp.kind)}</span>
                  <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                    ${sp.from ? `<del class="diff-del">${esc(sp.from)}</del>` : ''}
                    ${(sp.from && sp.to) ? '<span aria-hidden="true">←</span>' : ''}
                    ${sp.to ? `<ins class="diff-add">${esc(sp.to)}</ins>` : ''}
                  </div>
                </div>`).join('')}
            </div>
          ` : `<p class="v4-meta-line" style="margin:0;">النصان متطابقان لفظياً.</p>`}
        </div>

        <div class="v4-panel">
          <div class="v4-panel-head">
            <h3>الفروق البنيوية وتنبيهات تغيّر المعنى</h3>
          </div>

          <div class="anat-clause-box">
            <span class="anat-clause-label">الاختلافات البنيوية المرصودة</span>
            ${res.structural.length
              ? `<ul class="reg-list">${res.structural.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`
              : `<p class="v4-meta-line" style="margin:0;">لم يُرصد تبدّل في عدد الجمل أو مطلع المجهول أو الاتساع الحجمي.</p>`}
          </div>

          <div class="anat-clause-box">
            <span class="anat-clause-label">تغيّرات محتملة في المعنى (أدوات النفي / الإلزام / الأرقام)</span>
            ${res.meaningShifts.length
              ? `<ul class="reg-list">${res.meaningShifts.map((m) => `<li style="color:var(--copper);">${esc(m)}</li>`).join('')}</ul>`
              : `<p class="v4-meta-line" style="margin:0;">تتطابق أدوات النفي والإلزام والأرقام بين الصياغتين.</p>`}
          </div>

          <div class="anat-clause-box">
            <span class="anat-clause-label">أخطاء دلالية ومعجمية محقّقة (من دفتر الأخطاء)</span>
            ${verifiedSemantic.length
              ? `<ul class="reg-list">${verifiedSemantic.slice(0, 4).map((e) => `<li><b>${esc(e.q || '')}</b> — اختيارك السابق: «${esc(e.chosen || '')}» ← الصواب: «${esc(e.right || '')}»</li>`).join('')}</ul>`
              : `<p class="v4-meta-line" style="margin:0;">لا توجد أخطاء محقّقة مسجّلة في دفتر الأخطاء تطابق هذا النص تحديداً.</p>`}
          </div>
        </div>
      </div>

      <div class="diff-epistemic-box">
        <strong>تمييز معرفي مهم:</strong>
        يرصد هذا المحرك حتمياً الفروق اللفظية (الإضافة، الحذف، التبديل) والتحوّلات البنيوية (عدد الجمل، البناء للمجهول، النفي، أدوات الإلزام، تطابق الأرقام). ولا يساوي الاختلاف الأسلوبي بالضرورة <em>خطأً دلالياً</em>؛ إذ تبقى الأخطاء الدلالية المحققة منوطة بشواهد المنهج أو دفتر أخطائك الموثّق.
      </div>
    `;

    document.getElementById('diffPresetSelect').addEventListener('change', (e) => {
      const val = e.target.value;
      if (!val) return;
      const [kind, rawIdx] = val.split(':');
      const idx = Number(rawIdx);
      if (kind === 'rev' && revisions[idx]) {
        const rv = revisions[idx];
        const prev = revisions.find((x, j) => j > idx && x.unitId === rv.unitId && x.sentIdx === rv.sentIdx);
        diffState.unitId = rv.unitId || '';
        diffState.sourceEn = rv.sourceEn || '';
        diffState.draftA = prev ? prev.translation : '';
        diffState.draftB = rv.translation || '';
        diffState.label = 'مراجعة مسودة من المرسم';
      } else if (kind === 'pf' && portfolio[idx]) {
        const p = portfolio[idx];
        diffState.unitId = p.unitId || '';
        diffState.sourceEn = p.sourceText || '';
        diffState.draftA = (p.drafts && p.drafts[0] && p.drafts[0].text) || '';
        diffState.draftB = p.finalText || '';
        diffState.label = p.title;
      } else if (kind === 'cor' && corpusPresets[idx]) {
        const c = corpusPresets[idx];
        diffState.unitId = c.u;
        diffState.sourceEn = c.en;
        diffState.draftA = c.lit;
        diffState.draftB = c.ar;
        diffState.label = `${c.bt} · ${c.ut}`;
      }
      diffState.statusMsg = '';
      renderDiffEngine();
    });

    const srcEl = document.getElementById('diffSourceInput');
    const aEl = document.getElementById('diffDraftA');
    const bEl = document.getElementById('diffDraftB');
    const bindInput = (el, key) => {
      el.addEventListener('input', () => {
        const pos = el.selectionStart;
        diffState[key] = el.value;
        diffState.statusMsg = '';
        renderDiffEngine();
        const restored = document.getElementById(el.id);
        if (restored) {
          restored.focus();
          try { restored.setSelectionRange(pos, pos); } catch (err) { /* تجاهل */ }
        }
      });
    };
    bindInput(srcEl, 'sourceEn');
    bindInput(aEl, 'draftA');
    bindInput(bEl, 'draftB');

    document.getElementById('diffSwapBtn').addEventListener('click', () => {
      const tmp = diffState.draftA;
      diffState.draftA = diffState.draftB;
      diffState.draftB = tmp;
      renderDiffEngine();
    });

    document.getElementById('diffToPortfolioBtn').addEventListener('click', () => {
      if (!diffState.draftB.trim() && !diffState.draftA.trim()) {
        diffState.statusMsg = 'أدخل صياغة واحدة على الأقل قبل الحفظ في ملف الأعمال.';
        renderDiffEngine();
        return;
      }
      PF.savePortfolioItem({
        title: diffState.label || 'دراسة مقارنة بين صياغتين',
        domain: (diffState.unitId && PF.unitById(diffState.unitId) && PF.unitById(diffState.unitId).domain) || 'ترجمة',
        unitId: diffState.unitId,
        sourceText: diffState.sourceEn,
        drafts: diffState.draftA ? [{ label: 'الصياغة الأولى', text: diffState.draftA, note: 'من محرك الفروق' }] : [],
        finalText: diffState.draftB || diffState.draftA,
        decisions: ['مراجعة الفروق اللفظية والبنيوية عبر محرك الفروق الدلالية'],
        reflection: res.meaningShifts.length ? res.meaningShifts.join(' ') : 'مقارنة موثقة بين صياغتين.'
      });
      diffState.statusMsg = 'حُفظت المقارنة في ملف الأعمال.';
      renderDiffEngine();
    });

    document.getElementById('diffToQaBtn').addEventListener('click', () => {
      qaEntryId = 'custom';
      qaSourceEn = diffState.sourceEn;
      qaTargetAr = diffState.draftB || diffState.draftA;
      activeTool = 'qa';
      syncUrlTool();
      updateTabsUi();
      renderStage();
    });
  }

  /* =========================================================================
     ٠٧. رادار جودة الترجمة السداسي (Translation Quality Radar)
     ========================================================================= */
  function buildRadarSvg(axes) {
    const cx = 230;
    const cy = 195;
    const maxR = 104;
    const rings = [25, 50, 75, 100];
    const n = axes.length;
    const angleFor = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const pt = (i, pct) => {
      const r = (pct / 100) * maxR;
      const a = angleFor(i);
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    };

    const ringPolys = rings.map((pct) => {
      const pts = axes.map((_, i) => pt(i, pct).map((v) => v.toFixed(1)).join(',')).join(' ');
      return `<polygon class="rad-ring" points="${pts}" aria-hidden="true"/>`;
    }).join('');

    const spokes = axes.map((_, i) => {
      const [x2, y2] = pt(i, 100);
      return `<line class="rad-spoke" x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" aria-hidden="true"/>`;
    }).join('');

    const measuredAxes = axes.filter((a) => a.measured);
    const polyPts = axes.map((a, i) => pt(i, a.measured ? a.pct : 0).map((v) => v.toFixed(1)).join(',')).join(' ');

    const nodes = axes.map((a, i) => {
      const [x, y] = pt(i, a.measured ? a.pct : 12);
      const [lx, ly] = pt(i, 136);
      const anchor = Math.abs(lx - cx) < 12 ? 'middle' : (lx > cx ? 'end' : 'start');
      const valText = a.measured ? `${arNum(a.pct)}٪` : 'غير مقاس';
      return `
        <g class="rad-node${a.measured ? ' is-measured' : ''}" aria-hidden="true">
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>
          <text class="rad-label" x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" text-anchor="${anchor}" direction="rtl" unicode-bidi="isolate">${esc(a.label)}</text>
          <text x="${lx.toFixed(1)}" y="${(ly + 14).toFixed(1)}" text-anchor="${anchor}" direction="rtl" unicode-bidi="isolate" style="font-size:11px;fill:var(--muted);">${esc(valText)}</text>
        </g>`;
    }).join('');

    return `
      <svg class="rad-svg" viewBox="0 0 460 390" role="img" aria-label="رادار جودة الترجمة السداسي">
        ${ringPolys}
        ${spokes}
        ${measuredAxes.length >= 2 ? `<polygon class="rad-area" points="${polyPts}" aria-hidden="true"/>` : ''}
        ${nodes}
      </svg>`;
  }

  function renderQualityRadar() {
    const dims = LAB.qualityDimensions || [];
    const rubrics = PF.qualityRubrics();
    const portfolio = PF.portfolioItems();
    const perfDims = PF.performanceDimensions();
    const qaAll = PF.qaStates();

    /* حساب المتوسط من التقييمات الحقيقية المحفوظة فقط — دون أي أرقام مختلقة */
    const axes = dims.map((d) => {
      const rated = rubrics
        .map((r) => (r.scores && typeof r.scores[d.key] === 'number' ? r.scores[d.key] : null))
        .filter((v) => v !== null && v >= 1 && v <= 4);
      if (!rated.length) {
        return { ...d, measured: false, pct: 0, count: 0, avgScore: 0 };
      }
      const avg = rated.reduce((s, v) => s + v, 0) / rated.length;
      return { ...d, measured: true, pct: Math.round((avg / 4) * 100), count: rated.length, avgScore: avg };
    });

    const measuredCount = axes.filter((a) => a.measured).length;
    const qaCount = Object.keys(qaAll).length;

    stage.innerHTML = `
      <div class="v4-split">
        <div class="v4-panel">
          <div class="v4-panel-head">
            <div>
              <h2>رادار جودة الترجمة السداسي</h2>
              <div class="v4-meta-line">
                ${rubrics.length
                  ? `مستمد من ${arNum(rubrics.length)} تقييم/تقييمات معيارية موثّقة (${arNum(measuredCount)} من ${arNum(dims.length)} محاور مقاسة)`
                  : 'لم تُوثَّق تقييمات معيارية بعد — المحاور غير المقاسة تبقى ظاهرةً بوضوح دون افتراض أرقام.'}
              </div>
            </div>
            <a class="btn btn-ghost btn-sm" href="progress.html">مرصد التقدّم العام ←</a>
          </div>

          <div class="rad-svg-wrap">
            ${buildRadarSvg(axes)}
          </div>

          <div class="anat-kv-grid">
            ${axes.map((a) => `
              <div class="anat-kv">
                <span>${esc(a.label)} (${esc(a.en)})</span>
                <strong>${a.measured ? `${arNum(a.avgScore.toFixed(1))} / ${arNum(4)} (${arNum(a.pct)}٪ · ${arNum(a.count)} تقييم)` : 'غير مقاس بعد'}</strong>
              </div>`).join('')}
          </div>

          <div class="anat-implication">
            <strong>شواهد داعمة من بقية أدوات المنصة</strong>
            <p>
              ${(() => {
                const st = PF.stats();
                const quizTxt = st.answered ? `${arNum(st.accuracy)}٪ عبر ${arNum(st.completed)} وحدة` : 'لا توجد اختبارات منجزة بعد';
                const qaTxt = qaCount ? arNum(qaCount) : 'لا توجد بعد';
                const pfTxt = portfolio.length ? arNum(portfolio.length) : 'لا توجد بعد';
                return `متوسط اختبارات الفهم المقاسة: ${quizTxt} · أعمال مفحوصة في مكتب الجودة QA: ${qaTxt} · دراسات حالة في ملف الأعمال: ${pfTxt}.`;
              })()}
            </p>
          </div>
        </div>

        <div class="v4-panel">
          <div class="v4-panel-head">
            <h3>توثيق تقييم معياري جديد (Rubric)</h3>
            <span class="v4-meta-line">قيّم الأبعاد التي فحصتها فقط</span>
          </div>

          <div class="v4-split-equal rubric-head-fields">
            <label class="cor-field">
              <span>اربط التقييم بعمل من ملف الأعمال (اختياري)</span>
              <select id="rubricPortfolioSel" class="v4-select">
                <option value="">عمل مخصّص / حر…</option>
                ${portfolio.map((p) => `<option value="${esc(p.id)}"${radarPortfolioId === p.id ? ' selected' : ''}>${esc(p.title)}</option>`).join('')}
              </select>
            </label>
            <label class="cor-field">
              <span>عنوان العمل المقيَّم</span>
              <input id="rubricTitleInput" class="v4-input" value="${esc(radarWorkTitle)}" placeholder="مثال: ترجمة عقد السرية — النسخة ٢">
            </label>
          </div>

          <div style="display:grid;gap:10px;">
            ${dims.map((d) => {
              const cur = radarScores[d.key] || 0;
              return `
                <div class="rubric-dim-row">
                  <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline;">
                    <strong style="font-size:14px;">${esc(d.label)}</strong>
                    <span class="v4-meta-line">${cur ? `المختار: ${arNum(cur)} / ${arNum(4)}` : 'غير محدّد (يُترك غير مقاس)'}</span>
                  </div>
                  <p class="v4-meta-line" style="margin:0;">${esc(d.desc)}</p>
                  <div class="rubric-levels">
                    ${d.levels.map((lv) => `
                      <button type="button" class="rubric-lvl-btn${cur === lv.score ? ' is-on' : ''}" data-rub-dim="${esc(d.key)}" data-rub-score="${lv.score}" title="${esc(lv.detail)}">
                        ${esc(lv.label)}
                      </button>`).join('')}
                  </div>
                </div>`;
            }).join('')}
          </div>

          <label class="cor-field">
            <span>ملاحظات المقيّم / مواطن التحسين</span>
            <textarea id="rubricNotesInput" class="v4-textarea" rows="2" placeholder="دوّن ملاحظة محددة حول الدقة أو السجل أو التلازم…">${esc(radarNotes)}</textarea>
          </label>

          <div class="v4-selector-strip">
            <button type="button" class="btn" id="saveRubricBtn">حفظ التقييم في الرادار</button>
            <button type="button" class="btn btn-ghost btn-sm" id="clearRubricFormBtn">تفريغ الاختيارات</button>
            ${radarStatusMsg ? `<span class="form-msg" role="status">${esc(radarStatusMsg)}</span>` : ''}
          </div>
        </div>
      </div>

      <div class="v4-panel">
        <div class="v4-panel-head">
          <h3>سجل التقييمات المحفوظة (${arNum(rubrics.length)})</h3>
        </div>
        ${rubrics.length ? `
          <div style="display:grid;gap:10px;">
            ${rubrics.map((r) => {
              const keys = Object.keys(r.scores || {});
              const dateStr = r.at ? new Date(r.at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
              return `
                <article class="qa-check-row">
                  <div class="qa-check-top">
                    <div>
                      <strong>${esc(r.workTitle)}</strong>
                      <span class="v4-meta-line">${esc(dateStr)} · ${arNum(keys.length)} أبعاد مقيّمة</span>
                    </div>
                    <button type="button" class="link-btn" data-del-rubric="${esc(r.id)}">حذف</button>
                  </div>
                  <div class="v4-meta-line">
                    ${dims.filter((d) => r.scores && r.scores[d.key]).map((d) => `<span>${esc(d.label)}: <b>${arNum(r.scores[d.key])}/${arNum(4)}</b></span>`).join(' · ')}
                  </div>
                  ${r.notes ? `<p style="margin:0;font-size:13.5px;color:var(--body);">${esc(r.notes)}</p>` : ''}
                </article>`;
            }).join('')}
          </div>
        ` : `<p class="empty">لا توجد تقييمات محفوظة بعد. اختر المستويات التي تحقّقت منها في اللوحة المجاورة واضغط «حفظ التقييم في الرادار».</p>`}
      </div>
    `;
    if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals(undefined, stage);

    document.getElementById('rubricPortfolioSel').addEventListener('change', (e) => {
      const pid = e.target.value;
      radarPortfolioId = pid;
      const found = portfolio.find((p) => p.id === pid);
      if (found) {
        radarWorkTitle = found.title;
        radarUnitId = found.unitId || '';
      }
      renderQualityRadar();
    });

    document.getElementById('rubricTitleInput').addEventListener('input', (e) => {
      radarWorkTitle = e.target.value;
    });
    document.getElementById('rubricNotesInput').addEventListener('input', (e) => {
      radarNotes = e.target.value;
    });

    stage.querySelectorAll('[data-rub-dim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dim = btn.dataset.rubDim;
        const sc = Number(btn.dataset.rubScore);
        if (radarScores[dim] === sc) delete radarScores[dim];
        else radarScores[dim] = sc;
        radarStatusMsg = '';
        renderQualityRadar();
      });
    });

    document.getElementById('clearRubricFormBtn').addEventListener('click', () => {
      radarScores = {};
      radarNotes = '';
      radarStatusMsg = '';
      renderQualityRadar();
    });

    document.getElementById('saveRubricBtn').addEventListener('click', () => {
      if (!Object.keys(radarScores).length) {
        radarStatusMsg = 'اختر تقييماً لبُعد واحد على الأقل قبل الحفظ.';
        renderQualityRadar();
        return;
      }
      PF.saveQualityRubric({
        workTitle: radarWorkTitle || 'عمل ترجمي مقيَّم',
        unitId: radarUnitId,
        portfolioId: radarPortfolioId,
        scores: { ...radarScores },
        notes: radarNotes
      });
      radarScores = {};
      radarNotes = '';
      radarStatusMsg = 'حُفظ التقييم المعياري وتحدّث الرادار.';
      renderQualityRadar();
    });

    stage.querySelectorAll('[data-del-rubric]').forEach((btn) => {
      btn.addEventListener('click', () => {
        PF.removeQualityRubric(btn.dataset.delRubric);
        renderQualityRadar();
      });
    });
  }

  /* =========================================================================
     ٠٨. محاكي مواقف المترجم (Translator Scenario Simulator)
     ========================================================================= */
  function renderSimulator() {
    if (!SCENARIOS.length) {
      stage.innerHTML = '<p class="empty">لا توجد سيناريوهات محمّلة.</p>';
      return;
    }
    if (simScenarioIdx >= SCENARIOS.length) simScenarioIdx = 0;
    const sc = SCENARIOS[simScenarioIdx];
    const totalGates = sc.stages.length;
    const onFinalStage = simStageIdx >= totalGates;
    const curStage = onFinalStage ? null : sc.stages[simStageIdx];
    const selectedOptId = curStage ? simAnswers[curStage.id] : null;
    const selectedOpt = curStage && selectedOptId ? curStage.options.find((o) => o.id === selectedOptId) : null;

    const completedChoices = sc.stages.map((st) => {
      const oid = simAnswers[st.id];
      const opt = st.options.find((o) => o.id === oid);
      return opt ? { stageId: st.id, stageTitle: st.title, label: opt.label, optimal: !!opt.optimal, impact: opt.impact } : null;
    }).filter(Boolean);
    const optimalCount = completedChoices.filter((c) => c.optimal).length;
    const pastRuns = PF.scenarioRuns();

    stage.innerHTML = `
      <div class="v4-panel">
        <div class="v4-panel-head">
          <div>
            <h2>اختر موقفاً مهنياً لمحاكاة سلسلة قرارات المترجم</h2>
            <div class="v4-meta-line">٥ بوابات تحليلية متدرّجة: الجمهور ← نوع النص ← السياق ← المصطلح ← الاستراتيجية، ثم الصياغة والتبرير.</div>
          </div>
          <a class="btn btn-ghost btn-sm" href="unit.html?u=${esc(sc.unitId)}">الوحدة المرجعية للسيناريو ←</a>
        </div>
        <div class="sim-pick-grid">
          ${SCENARIOS.map((s, i) => `
            <button type="button" class="v4-choice-btn${i === simScenarioIdx ? ' is-on' : ''}" data-sim-pick="${i}">
              ${arNum(i + 1)}. ${esc(s.domain)} — ${esc(s.title)}
            </button>`).join('')}
        </div>
      </div>

      <div class="v4-split">
        <div class="v4-panel">
          <div class="v4-panel-head">
            <h3>${esc(sc.title)}</h3>
            <span class="v4-meta-line">${esc(sc.domain)}</span>
          </div>

          <div class="anat-clause-box">
            <span class="anat-clause-label">سياق التكليف المهني</span>
            <p style="margin:0;font-size:14px;line-height:1.7;">${esc(sc.brief)}</p>
          </div>

          <div class="anat-clause-box">
            <span class="anat-clause-label">النص المصدر المطلوب ترجمته</span>
            <p dir="ltr" style="margin:0;font-family:var(--font-latin);font-size:15.5px;line-height:1.65;color:var(--ink);">${esc(sc.sourceText)}</p>
          </div>

          <div class="scen-steps-bar" aria-label="مراحل القرار">
            ${sc.stages.map((st, idx) => {
              const done = !!simAnswers[st.id];
              const cls = !onFinalStage && idx === simStageIdx ? 'is-cur' : (done ? 'is-done' : '');
              return `<button type="button" class="scen-step-ind ${cls}" data-sim-jump="${idx}">${esc(st.title)}</button>`;
            }).join('')}
            <button type="button" class="scen-step-ind ${onFinalStage ? 'is-cur' : ''}" data-sim-jump="${totalGates}">٦. الصياغة والتبرير</button>
          </div>

          ${!onFinalStage ? `
            <div style="display:grid;gap:10px;">
              <h3 style="margin:0;font-size:16px;">${esc(curStage.title)}: ${esc(curStage.prompt)}</h3>
              ${curStage.options.map((opt) => `
                <button type="button" class="scen-opt-btn${selectedOptId === opt.id ? ' is-on' : ''}" data-sim-opt="${esc(opt.id)}">
                  <span>${esc(opt.label)}</span>
                </button>`).join('')}

              ${selectedOpt ? `
                <div class="scen-consequence ${selectedOpt.optimal ? 'is-opt' : 'is-warn'}">
                  <strong>أثر القرار وتداعياته:</strong>
                  <p style="margin:4px 0 0;">${esc(selectedOpt.scoreNote)} — ${esc(selectedOpt.impact)}</p>
                </div>` : ''}

              <div class="v4-selector-strip" style="justify-content:space-between;">
                <button type="button" class="btn btn-ghost btn-sm" id="simPrevBtn"${simStageIdx === 0 ? ' disabled' : ''}>المرحلة السابقة</button>
                <button type="button" class="btn btn-sm" id="simNextBtn"${!selectedOpt ? ' disabled' : ''}>
                  ${simStageIdx + 1 === totalGates ? 'انتقل إلى الصياغة النهائية ←' : 'المرحلة التالية ←'}
                </button>
              </div>
            </div>
          ` : `
            <div style="display:grid;gap:12px;">
              <h3 style="margin:0;font-size:16px;">٦. صياغة الترجمة النهائية وتبرير القرارات</h3>
              <label class="cor-field">
                <span>ترجمتك النهائية بناءً على قراراتك السابقة</span>
                <textarea id="simDraftInput" class="v4-textarea" rows="3" placeholder="اكتب صياغتك العربية المتكاملة هنا…">${esc(simDraft)}</textarea>
              </label>
              <label class="cor-field">
                <span>تبرير المترجم (لماذا اخترت هذه البنية وهذا المصطلح؟)</span>
                <textarea id="simJustInput" class="v4-textarea" rows="2" placeholder="علّل قراراتك في السجل والمصطلح والتلازم…">${esc(simJustification)}</textarea>
              </label>
              <div class="v4-selector-strip">
                <button type="button" class="btn" id="simSaveRunBtn">حفظ المحاكاة في سجلّي</button>
                <button type="button" class="btn btn-ghost btn-sm" id="simPromotePortfolioBtn">ترقية إلى ملف الأعمال ＋</button>
                <button type="button" class="btn btn-ghost btn-sm" id="simToggleRefBtn">${simShowRef ? 'إخفاء الصياغة المقترحة' : 'اعرض صياغة نموذجية للمقارنة'}</button>
              </div>
              ${simSavedMsg ? `<span class="form-msg" role="status">${esc(simSavedMsg)}</span>` : ''}
              ${simShowRef ? `
                <div class="anat-implication">
                  <strong>صياغة مرجعية للمقارنة (تأمّل فيها بعد محاولتك):</strong>
                  <p>${esc(sc.recommendedDraft)}</p>
                </div>` : ''}
            </div>
          `}
        </div>

        <div class="v4-panel">
          <div class="v4-panel-head">
            <h3>مسار قراراتك في هذا السيناريو</h3>
            <span class="v4-meta-line">${completedChoices.length ? `${arNum(completedChoices.length)} / ${arNum(totalGates)} قرارات · ${optimalCount ? `${arNum(optimalCount)} دقيقة` : 'لا قرارات دقيقة بعد'}` : 'ابدأ من البوابة الأولى'}</span>
          </div>

          ${completedChoices.length ? `
            <div style="display:grid;gap:8px;">
              ${completedChoices.map((c) => `
                <div class="scen-consequence ${c.optimal ? 'is-opt' : 'is-warn'}">
                  <strong>${esc(c.stageTitle)}</strong>
                  <p style="margin:3px 0;">${esc(c.label)}</p>
                  <small style="color:var(--muted);">${esc(c.impact)}</small>
                </div>`).join('')}
            </div>
          ` : `<p class="v4-meta-line" style="margin:0;">اختر إجابتك في المرحلة الأولى لتبدأ سلسلة الآثار المترتبة.</p>`}

          <div class="v4-panel-head" style="margin-top:8px;">
            <h3>محاكياتك المحفوظة (${arNum(pastRuns.length)})</h3>
          </div>
          ${pastRuns.length ? `
            <div style="display:grid;gap:8px;">
              ${pastRuns.slice(0, 6).map((run) => `
                <article class="qa-check-row">
                  <div class="qa-check-top">
                    <strong>${esc(run.title)}</strong>
                    <button type="button" class="link-btn" data-del-run="${esc(run.id)}">حذف</button>
                  </div>
                  <span class="v4-meta-line">قرارات دقيقة: ${arNum(run.optimalCount)} / ${arNum(run.totalStages)}</span>
                  ${run.finalDraft ? `<p style="margin:0;font-size:13.5px;color:var(--ink);">${esc(run.finalDraft)}</p>` : ''}
                </article>`).join('')}
            </div>
          ` : `<p class="v4-meta-line" style="margin:0;">لم تُحفظ محاكاة مكتملة بعد.</p>`}
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-sim-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        simScenarioIdx = Number(btn.dataset.simPick);
        simStageIdx = 0;
        simAnswers = {};
        simDraft = '';
        simJustification = '';
        simShowRef = false;
        simSavedMsg = '';
        renderSimulator();
      });
    });

    stage.querySelectorAll('[data-sim-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        simStageIdx = Number(btn.dataset.simJump);
        renderSimulator();
      });
    });

    stage.querySelectorAll('[data-sim-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!curStage) return;
        simAnswers[curStage.id] = btn.dataset.simOpt;
        simSavedMsg = '';
        renderSimulator();
      });
    });

    const prevBtn = document.getElementById('simPrevBtn');
    if (prevBtn) prevBtn.addEventListener('click', () => { simStageIdx = Math.max(0, simStageIdx - 1); renderSimulator(); });
    const nextBtn = document.getElementById('simNextBtn');
    if (nextBtn) nextBtn.addEventListener('click', () => { simStageIdx = Math.min(totalGates, simStageIdx + 1); renderSimulator(); });

    const draftInp = document.getElementById('simDraftInput');
    if (draftInp) draftInp.addEventListener('input', () => { simDraft = draftInp.value; });
    const justInp = document.getElementById('simJustInput');
    if (justInp) justInp.addEventListener('input', () => { simJustification = justInp.value; });

    const toggleRefBtn = document.getElementById('simToggleRefBtn');
    if (toggleRefBtn) toggleRefBtn.addEventListener('click', () => { simShowRef = !simShowRef; renderSimulator(); });

    const saveRunBtn = document.getElementById('simSaveRunBtn');
    if (saveRunBtn) {
      saveRunBtn.addEventListener('click', () => {
        PF.saveScenarioRun({
          scenarioId: sc.id,
          title: sc.title,
          domain: sc.domain,
          unitId: sc.unitId,
          sourceText: sc.sourceText,
          choices: completedChoices,
          optimalCount,
          totalStages: totalGates,
          finalDraft: simDraft,
          justification: simJustification
        });
        simSavedMsg = 'حُفظت نتيجة المحاكاة وصياغتك في سجلّك.';
        renderSimulator();
      });
    }

    const promoBtn = document.getElementById('simPromotePortfolioBtn');
    if (promoBtn) {
      promoBtn.addEventListener('click', () => {
        PF.savePortfolioItem({
          title: `دراسة حالة: ${sc.title}`,
          domain: sc.domain,
          unitId: sc.unitId,
          sourceText: sc.sourceText,
          drafts: simDraft ? [{ label: 'صياغة المحاكي', text: simDraft, note: 'من محاكي مواقف المترجم' }] : [],
          finalText: simDraft || sc.recommendedDraft,
          decisions: completedChoices.map((c) => `${c.stageTitle}: ${c.label}`),
          reflection: simJustification || `محاكاة مكتملة (${arNum(optimalCount)}/${arNum(totalGates)} قراراً دقيقاً).`
        });
        simSavedMsg = 'أُضيفت دراسة الحالة إلى ملف أعمال المترجم.';
        renderSimulator();
      });
    }

    stage.querySelectorAll('[data-del-run]').forEach((btn) => {
      btn.addEventListener('click', () => {
        PF.removeScenarioRun(btn.dataset.delRun);
        renderSimulator();
      });
    });
  }

  /* =========================================================================
     ٠٩. ملف أعمال المترجم (Translator Portfolio)
     ========================================================================= */
  function exportPortfolioHtml(item) {
    const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>${esc(item.title)} — ملف أعمال المترجم</title>
<style>
  body { font-family: "IBM Plex Sans Arabic", system-ui, sans-serif; max-width: 780px; margin: 40px auto; padding: 0 20px; background: #0B1210; color: #EDE6D6; line-height: 1.8; }
  h1 { border-bottom: 1px solid #C9A462; padding-bottom: 10px; font-size: 24px; }
  .meta { color: #96A59D; font-size: 13px; margin-bottom: 20px; }
  .box { border: 1px solid #24352E; border-radius: 2px; padding: 14px 16px; margin-bottom: 16px; background: #101916; }
  .en { direction: ltr; font-family: "Source Serif 4", Georgia, serif; }
  h2 { font-size: 16px; color: #C9A462; margin: 0 0 8px; }
</style>
</head>
<body>
  <h1>${esc(item.title)}</h1>
  <p class="meta">المجال: ${esc(item.domain || 'ترجمة')} · التحديث: ${esc((item.updatedAt || '').slice(0, 10))}</p>
  <section class="box"><h2>النص المصدر</h2><p class="en">${esc(item.sourceText)}</p></section>
  ${(item.drafts || []).length ? `<section class="box"><h2>المسودات السابقة</h2>${item.drafts.map((d) => `<p><strong>${esc(d.label || 'مسودة')}:</strong> ${esc(d.text)}</p>`).join('')}</section>` : ''}
  <section class="box"><h2>الصياغة النهائية</h2><p>${esc(item.finalText)}</p></section>
  ${(item.decisions || []).length ? `<section class="box"><h2>القرارات الترجمية</h2><ul>${item.decisions.map((dc) => `<li>${esc(dc)}</li>`).join('')}</ul></section>` : ''}
  ${item.reflection ? `<section class="box"><h2>التأمل المنهجي</h2><p>${esc(item.reflection)}</p></section>` : ''}
</body>
</html>`;
    downloadFile(`turjuman-case-${item.id}.html`, html, 'text/html;charset=utf-8');
  }

  function exportPortfolioMd(item) {
    const md = [
      `# ${item.title}`,
      `- المجال: ${item.domain || 'ترجمة'}`,
      `- التاريخ: ${(item.updatedAt || '').slice(0, 10)}`,
      '',
      '## النص المصدر',
      item.sourceText || '',
      '',
      ...(item.drafts && item.drafts.length
        ? ['## المسودات السابقة', ...item.drafts.map((d) => `- **${d.label || 'مسودة'}:** ${d.text}`), '']
        : []),
      '## الصياغة النهائية',
      item.finalText || '',
      '',
      ...(item.decisions && item.decisions.length
        ? ['## القرارات الترجمية', ...item.decisions.map((dc) => `- ${dc}`), '']
        : []),
      ...(item.reflection ? ['## التأمل المنهجي', item.reflection, ''] : [])
    ].join('\n');
    downloadFile(`turjuman-case-${item.id}.md`, md, 'text/markdown;charset=utf-8');
  }

  function renderPortfolio() {
    const items = PF.portfolioItems();
    const revisions = PF.studioRevisions();
    const rubrics = PF.qualityRubrics();
    const qaMap = PF.qaStates();
    const editTarget = pfEditingId ? items.find((p) => p.id === pfEditingId) : null;

    /* تجميع مسودات المرسم حسب الوحدة والجملة لتسهيل الاستيراد كدراسة حالة متكاملة */
    const revGroupsMap = new Map();
    revisions.forEach((rv) => {
      const k = `${rv.unitId}::${rv.sentIdx}`;
      if (!revGroupsMap.has(k)) revGroupsMap.set(k, []);
      revGroupsMap.get(k).push(rv);
    });
    const revGroups = Array.from(revGroupsMap.entries()).map(([k, list]) => {
      const sorted = [...list].sort((a, b) => String(a.at || '').localeCompare(String(b.at || '')));
      return { key: k, drafts: sorted, latest: sorted[sorted.length - 1], unit: PF.unitById(sorted[0].unitId) };
    });

    stage.innerHTML = `
      <div class="v4-panel">
        <div class="v4-panel-head">
          <div>
            <h2>ملف أعمال المترجم ودراسات الحالة (${arNum(items.length)})</h2>
            <div class="v4-meta-line">اجمع نصوصك ومسوداتك وقراراتك وتأملاتك في دراسات حالة قابلة للتصدير بصيغ HTML وMarkdown وJSON.</div>
          </div>
          <div class="v4-selector-strip">
            <button type="button" class="btn btn-sm" id="pfToggleFormBtn">${pfShowForm ? 'إغلاق النموذج' : '＋ دراسة حالة جديدة'}</button>
            ${revGroups.length ? `
              <select id="pfImportRevSel" class="v4-select" style="width:auto;min-width:210px;" aria-label="استيراد من مسودات المرسم">
                <option value="">استورد من مسودات المرسم…</option>
                ${revGroups.map((g, i) => `<option value="${i}">${esc(g.unit ? g.unit.title : 'وحدة')} · ${arNum(g.drafts.length)} مسودات</option>`).join('')}
              </select>` : ''}
            ${items.length ? `<button type="button" class="btn btn-ghost btn-sm" id="pfExportJsonBtn">تصدير الملف كاملاً JSON</button>` : ''}
          </div>
        </div>
        ${pfStatusMsg ? `<span class="form-msg" role="status">${esc(pfStatusMsg)}</span>` : ''}

        ${pfShowForm ? `
          <form id="pfCaseForm" style="display:grid;gap:10px;padding-top:6px;">
            <div class="v4-split-equal">
              <label class="cor-field">
                <span>عنوان دراسة الحالة</span>
                <input id="pfTitleInp" class="v4-input" required value="${esc(editTarget ? editTarget.title : '')}" placeholder="مثال: تعريب بند التحكيم التجاري">
              </label>
              <label class="cor-field">
                <span>المجال</span>
                <select id="pfDomainInp" class="v4-select">
                  ${['ترجمة', 'ترجمة قانونية', 'ترجمة أدبية', 'ترجمة إعلامية', 'بلاغة', 'لسانيات'].map((dm) => `
                    <option value="${esc(dm)}"${editTarget && editTarget.domain === dm ? ' selected' : ''}>${esc(dm)}</option>`).join('')}
                </select>
              </label>
            </div>
            <label class="cor-field">
              <span>النص المصدر الإنجليزي</span>
              <textarea id="pfSrcInp" class="v4-textarea" dir="ltr" rows="2" required placeholder="English source text...">${esc(editTarget ? editTarget.sourceText : '')}</textarea>
            </label>
            <div class="v4-split-equal">
              <label class="cor-field">
                <span>المسودة الأولية (اختياري)</span>
                <textarea id="pfDraft0Inp" class="v4-textarea" rows="3" placeholder="أول مسودة كتبتها للمقارنة مع الصياغة النهائية…">${esc(editTarget && editTarget.drafts && editTarget.drafts[0] ? editTarget.drafts[0].text : '')}</textarea>
              </label>
              <label class="cor-field">
                <span>الترجمة النهائية المعتمدة في ملفك</span>
                <textarea id="pfFinalInp" class="v4-textarea" rows="3" required placeholder="اكتب الصياغة النهائية المنقّحة…">${esc(editTarget ? editTarget.finalText : '')}</textarea>
              </label>
            </div>
            <label class="cor-field">
              <span>أبرز القرارات الترجمية (كل قرار في سطر)</span>
              <textarea id="pfDecisionsInp" class="v4-textarea" rows="2" placeholder="تحويل المبني للمجهول إلى مبني للمعلوم&#10;استبدال التلازم الحرفي بمقابل قانوني مستقر">${esc(editTarget ? (editTarget.decisions || []).join('\n') : '')}</textarea>
            </label>
            <label class="cor-field">
              <span>التأمل الشخصي والدروس المستفادة</span>
              <textarea id="pfReflectionInp" class="v4-textarea" rows="2" placeholder="ما الذي تغيّر في فهمك للجملة بعد المراجعة؟">${esc(editTarget ? editTarget.reflection : '')}</textarea>
            </label>
            <div class="v4-selector-strip">
              <button type="submit" class="btn">${editTarget ? 'تحديث دراسة الحالة' : 'حفظ في ملف الأعمال'}</button>
              <button type="button" class="btn btn-ghost btn-sm" id="pfCancelFormBtn">إلغاء</button>
            </div>
          </form>
        ` : ''}
      </div>

      ${items.length ? `
        <div style="display:grid;gap:14px;">
          ${items.map((item) => {
            const firstDraft = item.drafts && item.drafts[0] ? item.drafts[0].text : '';
            const hasDiff = firstDraft && item.finalText && firstDraft !== item.finalText;
            const diffTokens = hasDiff ? PF.computeWordDiff(firstDraft, item.finalText) : [];
            const attachedRubric = rubrics.find((r) => r.portfolioId === item.id);
            const qaState = qaMap[`pf:${item.id}`];
            const qaPassCount = qaState && qaState.checks ? Object.values(qaState.checks).filter((v) => v === 'pass').length : 0;
            const u = item.unitId ? PF.unitById(item.unitId) : null;
            return `
              <article class="pf-card">
                <div class="pf-card-head">
                  <div>
                    <h3>${esc(item.title)}</h3>
                    <div class="v4-meta-line">
                      <span>${esc(item.domain)}</span>
                      ${u ? `<span aria-hidden="true">·</span><a href="unit.html?u=${esc(u.id)}">${esc(u.bookTitle)} · ${esc(u.title)}</a>` : ''}
                      ${qaState ? `<span aria-hidden="true">·</span><span>فحص QA: ${arNum(qaPassCount)} مستوفى</span>` : ''}
                      ${attachedRubric ? `<span aria-hidden="true">·</span><span>مقيّمة بالرادار (${arNum(Object.keys(attachedRubric.scores || {}).length)} أبعاد)</span>` : ''}
                    </div>
                  </div>
                  <div class="v4-selector-strip">
                    <button type="button" class="btn btn-ghost btn-sm" data-pf-qa="${esc(item.id)}">فحص QA</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-pf-rad="${esc(item.id)}">تقييم بالرادار</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-pf-md="${esc(item.id)}">تصدير MD</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-pf-html="${esc(item.id)}">تصدير HTML</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-pf-edit="${esc(item.id)}">تعديل</button>
                    <button type="button" class="link-btn" data-pf-del="${esc(item.id)}">حذف</button>
                  </div>
                </div>

                <div class="v4-split-equal">
                  <div class="cor-cell">
                    <span>النص المصدر</span>
                    <p dir="ltr" style="font-family:var(--font-latin);">${esc(item.sourceText)}</p>
                  </div>
                  <div class="cor-cell">
                    <span>الصياغة النهائية</span>
                    <p><strong>${esc(item.finalText)}</strong></p>
                  </div>
                </div>

                ${hasDiff ? `
                  <div class="anat-clause-box">
                    <span class="anat-clause-label">تطوّر المراجعة (المسودة الأولى ← النهائية عبر ${arNum((item.drafts || []).length)} مسودات)</span>
                    <div class="diff-line">${diffTokens.map((t) => (t.type === 'del' ? `<del class="diff-del">${esc(t.text)}</del>` : t.type === 'add' ? `<ins class="diff-add">${esc(t.text)}</ins>` : `<span>${esc(t.text)}</span>`)).join(' ')}</div>
                  </div>` : ''}

                ${(item.decisions || []).length ? `
                  <div>
                    <strong style="font-size:13px;color:var(--ink);">القرارات الترجمية:</strong>
                    <ul class="reg-list">${item.decisions.map((dc) => `<li>${esc(dc)}</li>`).join('')}</ul>
                  </div>` : ''}

                ${item.reflection ? `<p style="margin:0;font-size:13.5px;color:var(--body);"><b>التأمل المنهجي:</b> ${esc(item.reflection)}</p>` : ''}
              </article>`;
          }).join('')}
        </div>
      ` : `<p class="empty">ملف أعمالك فارغ حالياً. أنشئ دراسة حالة جديدة أو استورد مسوداتك من مرسم الدرس أو محاكي المواقف.</p>`}
    `;

    document.getElementById('pfToggleFormBtn').addEventListener('click', () => {
      pfShowForm = !pfShowForm;
      if (!pfShowForm) pfEditingId = '';
      renderPortfolio();
    });

    const importRevSel = document.getElementById('pfImportRevSel');
    if (importRevSel) {
      importRevSel.addEventListener('change', (e) => {
        const idx = Number(e.target.value);
        if (Number.isNaN(idx) || !revGroups[idx]) return;
        const g = revGroups[idx];
        PF.savePortfolioItem({
          title: g.unit ? `${g.unit.title} — دراسة حالة` : 'دراسة حالة من المرسم',
          domain: (g.unit && g.unit.domain) || 'ترجمة',
          unitId: g.latest.unitId || '',
          sourceText: g.latest.sourceEn || '',
          drafts: g.drafts.map((d, k) => ({ label: `الإصدار ${arNum(d.versionNum || k + 1)}`, text: d.translation, note: d.rationale || '' })),
          finalText: g.latest.translation || '',
          decisions: g.drafts.map((d) => d.rationale || d.strategy).filter(Boolean),
          reflection: g.latest.strategy ? `الاستراتيجية المعتمدة: ${g.latest.strategy}` : ''
        });
        pfStatusMsg = 'استُوردت سلسلة المسودات إلى ملف الأعمال.';
        renderPortfolio();
      });
    }

    const expJson = document.getElementById('pfExportJsonBtn');
    if (expJson) {
      expJson.addEventListener('click', () => {
        downloadFile('turjuman-portfolio.json', JSON.stringify({ exportedAt: new Date().toISOString(), items }, null, 2), 'application/json;charset=utf-8');
        pfStatusMsg = 'صُدّر ملف الأعمال كاملاً بصيغة JSON.';
        renderPortfolio();
      });
    }

    const form = document.getElementById('pfCaseForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('pfTitleInp').value.trim();
        const domain = document.getElementById('pfDomainInp').value;
        const sourceText = document.getElementById('pfSrcInp').value.trim();
        const draft0 = document.getElementById('pfDraft0Inp').value.trim();
        const finalText = document.getElementById('pfFinalInp').value.trim();
        const decisionsRaw = document.getElementById('pfDecisionsInp').value;
        const reflection = document.getElementById('pfReflectionInp').value.trim();
        const existing = pfEditingId ? items.find((x) => x.id === pfEditingId) : null;
        PF.savePortfolioItem({
          id: pfEditingId || undefined,
          title,
          domain,
          unitId: existing ? existing.unitId : '',
          sourceText,
          drafts: draft0 ? [{ label: 'المسودة الأولية', text: draft0, note: '' }] : (existing ? existing.drafts : []),
          finalText,
          decisions: decisionsRaw.split('\n').map((s) => s.trim()).filter(Boolean),
          reflection
        });
        pfShowForm = false;
        pfEditingId = '';
        pfStatusMsg = existing ? 'حُدّثت دراسة الحالة.' : 'أُضيفت دراسة الحالة إلى ملف أعمالك.';
        renderPortfolio();
      });
      document.getElementById('pfCancelFormBtn').addEventListener('click', () => {
        pfShowForm = false;
        pfEditingId = '';
        renderPortfolio();
      });
    }

    stage.querySelectorAll('[data-pf-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pfEditingId = btn.dataset.pfEdit;
        pfShowForm = true;
        pfStatusMsg = '';
        renderPortfolio();
      });
    });

    stage.querySelectorAll('[data-pf-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        PF.removePortfolioItem(btn.dataset.pfDel);
        pfStatusMsg = 'حُذفت دراسة الحالة.';
        renderPortfolio();
      });
    });

    stage.querySelectorAll('[data-pf-md]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const it = items.find((x) => x.id === btn.dataset.pfMd);
        if (it) exportPortfolioMd(it);
      });
    });

    stage.querySelectorAll('[data-pf-html]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const it = items.find((x) => x.id === btn.dataset.pfHtml);
        if (it) exportPortfolioHtml(it);
      });
    });

    stage.querySelectorAll('[data-pf-qa]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const it = items.find((x) => x.id === btn.dataset.pfQa);
        if (!it) return;
        qaEntryId = `pf:${it.id}`;
        qaSourceEn = it.sourceText || '';
        qaTargetAr = it.finalText || '';
        activeTool = 'qa';
        syncUrlTool();
        updateTabsUi();
        renderStage();
      });
    });

    stage.querySelectorAll('[data-pf-rad]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const it = items.find((x) => x.id === btn.dataset.pfRad);
        if (!it) return;
        radarPortfolioId = it.id;
        radarWorkTitle = it.title;
        radarUnitId = it.unitId || '';
        activeTool = 'radar';
        syncUrlTool();
        updateTabsUi();
        renderStage();
      });
    });
  }

  /* =========================================================================
     ١٠. مكتب ضمان الجودة (Quality Assurance Desk)
     ========================================================================= */
  function runDeterministicQa(sourceEn, targetAr) {
    const findings = [];
    const src = String(sourceEn || '').trim();
    const trg = String(targetAr || '').trim();
    const arToLat = (s) => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

    if (!trg) {
      return [{ ok: false, label: 'النص المستهدف فارغ — أدخل نصاً عربياً لإجراء الفحص الآلي.' }];
    }

    /* ١. تطابق الأرقام */
    const srcNums = src.match(/\d+(?:[.,]\d+)?/g) || [];
    const trgNums = arToLat(trg).match(/\d+(?:[.,]\d+)?/g) || [];
    if (srcNums.length) {
      const missingNums = srcNums.filter((n) => !trgNums.includes(n));
      findings.push(missingNums.length
        ? { ok: false, label: `فحص الأرقام: الرقم (${missingNums.join('، ')}) وارد في الأصل ولم يُعثر عليه مطابَقاً في العربية.` }
        : { ok: true, label: `فحص الأرقام: جميع الأعداد (${arNum(srcNums.length)}) متطابقة بين المصدر والهدف.` });
    }

    /* ٢. علامات الترقيم العربية مقابل اللاتينية */
    const hasLatinPuncInAr = /[\u0600-\u06FF]\s*[,?]/.test(trg);
    findings.push(hasLatinPuncInAr
      ? { ok: false, label: 'فحص الترقيم: وُجدت فاصلة إنجليزية (,) أو علامة استفهام لاتينية (?) بعد كلمة عربية؛ استبدلها بـ (،) أو (؟).' }
      : { ok: true, label: 'فحص الترقيم: خلو النص من علامات الترقيم اللاتينية الملتصقة بالعربية.' });

    /* ٣. توازن الأقواس وعلامات التنصيص */
    const countCh = (s, ch) => (s.split(ch).length - 1);
    const unbalanced =
      countCh(trg, '(') !== countCh(trg, ')') ||
      countCh(trg, '«') !== countCh(trg, '»') ||
      countCh(trg, '[') !== countCh(trg, ']');
    findings.push(unbalanced
      ? { ok: false, label: 'فحص الأقواس: ثمة قوس مفتوح أو علامة تنصيص غير مغلقة في النص العربي.' }
      : { ok: true, label: 'فحص الأقواس: جميع الأقواس وعلامات التنصيص متوازنة.' });

    /* ٤. المسافات المضاعفة أو مسافة قبل علامة الترقيم */
    const badSpaces = / {2,}/.test(trg) || /\s+[،؛.؟!]/.test(trg);
    findings.push(badSpaces
      ? { ok: false, label: 'فحص التنسيق: وُجدت مسافة مزدوجة أو مسافة زائدة قبل علامة الترقيم.' }
      : { ok: true, label: 'فحص التنسيق: المسافات وعلامات الوقف منضبطة.' });

    /* ٥. اتساق القاموس الشخصي */
    const gList = PF.glossary();
    const matchedTerms = gList.filter((t) => t.en && src.toLowerCase().includes(t.en.toLowerCase()));
    if (matchedTerms.length) {
      const missingTerms = matchedTerms.filter((t) => t.ar && !trg.includes(t.ar.split('/')[0].trim()));
      findings.push(missingTerms.length
        ? { ok: false, label: `اتساق القاموس الشخصي: ورد في الأصل مصطلحك (${missingTerms.map((t) => `${t.en} ← ${t.ar}`).join('؛ ')}) دون ظهور مقابله المحفوظ نصياً.` }
        : { ok: true, label: `اتساق القاموس الشخصي: استُعملت مقابلاتك المحفوظة (${arNum(matchedTerms.length)}) في النص العربي.` });
    }

    return findings;
  }

  function renderQaDesk() {
    const checklist = LAB.qaChecklist || [];
    const portfolio = PF.portfolioItems();
    const revisions = PF.studioRevisions();
    const allQa = PF.qaStates();
    const curState = allQa[qaEntryId] || { checks: {}, note: '' };
    const checksMap = curState.checks || {};

    const passCount = checklist.filter((c) => checksMap[c.id] === 'pass').length;
    const warnCount = checklist.filter((c) => checksMap[c.id] === 'warn').length;
    const pendingCount = checklist.length - passCount - warnCount - checklist.filter((c) => checksMap[c.id] === 'na').length;

    const autoFindings = runDeterministicQa(qaSourceEn, qaTargetAr);
    const categories = Array.from(new Set(checklist.map((c) => c.cat)));

    stage.innerHTML = `
      <div class="v4-panel">
        <div class="v4-panel-head">
          <div>
            <h2>مكتب ضمان الجودة المهني (QA Desk)</h2>
            <div class="v4-meta-line">فحص حتمي للأرقام والترقيم والأقواس واتساق القاموس، مع قائمة تدقيق تفاعلية من ٦ محاور.</div>
          </div>
          <label class="cor-field" style="min-width:240px;">
            <span>تحميل نص للفحص</span>
            <select id="qaSourceSelect" class="v4-select">
              <option value="custom"${qaEntryId === 'custom' ? ' selected' : ''}>نص حر / مخصّص</option>
              ${portfolio.length ? `<optgroup label="دراسات ملف الأعمال (${arNum(portfolio.length)})">
                ${portfolio.map((p) => `<option value="pf:${esc(p.id)}"${qaEntryId === `pf:${p.id}` ? ' selected' : ''}>${esc(p.title)}</option>`).join('')}
              </optgroup>` : ''}
              ${revisions.length ? `<optgroup label="مسودات المرسم (${arNum(revisions.length)})">
                ${revisions.slice(0, 12).map((rv) => `<option value="rev:${esc(rv.id)}"${qaEntryId === `rev:${rv.id}` ? ' selected' : ''}>${esc((rv.sourceEn || '').slice(0, 44))} · ن${arNum(rv.versionNum || 1)}</option>`).join('')}
              </optgroup>` : ''}
            </select>
          </label>
        </div>

        <div class="v4-split-equal">
          <label class="cor-field">
            <span>النص المصدر (الإنجليزي)</span>
            <textarea id="qaSrcInput" class="v4-textarea" dir="ltr" rows="3" placeholder="English source text...">${esc(qaSourceEn)}</textarea>
          </label>
          <label class="cor-field">
            <span>النص المترجم (العربي)</span>
            <textarea id="qaTrgInput" class="v4-textarea" rows="3" placeholder="الصياغة العربية المراد تدقيقها…">${esc(qaTargetAr)}</textarea>
          </label>
        </div>

        <div style="display:grid;gap:8px;">
          <strong style="font-size:13.5px;color:var(--ink);">نتائج الفحص الآلي المباشر (أرقام، ترقيم، أقواس، تنسيق، قاموس شخصي):</strong>
          ${autoFindings.map((f) => `
            <div class="qa-auto-finding ${f.ok ? 'is-ok' : 'is-issue'}">
              <span>${f.ok ? '✓' : '!'} ${esc(f.label)}</span>
            </div>`).join('')}
        </div>
      </div>

      <div class="v4-panel">
        <div class="v4-panel-head">
          <h3>قائمة التدقيق المهنية (${arNum(checklist.length)} بنود)</h3>
          <div class="v4-meta-line">
            <span>مستوفى: <b class="${passCount ? '' : 'is-unmeasured'}">${passCount ? arNum(passCount) : '—'}</b></span>
            <span>· يحتاج مراجعة: <b class="${warnCount ? '' : 'is-unmeasured'}">${warnCount ? arNum(warnCount) : '—'}</b></span>
            <span>· قيد الانتظار: <b class="${pendingCount ? '' : 'is-unmeasured'}">${pendingCount ? arNum(pendingCount) : '—'}</b></span>
          </div>
        </div>

        <div style="display:grid;gap:14px;">
          ${categories.map((cat) => `
            <section style="display:grid;gap:8px;">
              <h4 style="margin:0;font-size:14px;color:var(--copper);">${esc(cat)}</h4>
              ${checklist.filter((c) => c.cat === cat).map((chk) => {
                const st = checksMap[chk.id] || 'pending';
                return `
                  <div class="qa-check-row">
                    <div class="qa-check-top">
                      <div>
                        <strong style="font-size:14.5px;">${esc(chk.title)}</strong>
                        <p style="margin:3px 0 0;font-size:13px;color:var(--body);">${esc(chk.guide)}</p>
                      </div>
                      <div class="qa-status-seg" role="group" aria-label="${esc(chk.title)}">
                        <button type="button" class="qa-st-btn${st === 'pass' ? ' is-pass' : ''}" data-qa-id="${esc(chk.id)}" data-qa-val="pass">مستوفى ✓</button>
                        <button type="button" class="qa-st-btn${st === 'warn' ? ' is-warn' : ''}" data-qa-id="${esc(chk.id)}" data-qa-val="warn">يحتاج تعديلاً</button>
                        <button type="button" class="qa-st-btn${st === 'na' ? ' is-na' : ''}" data-qa-id="${esc(chk.id)}" data-qa-val="na">غير منطبق</button>
                      </div>
                    </div>
                  </div>`;
              }).join('')}
            </section>`).join('')}
        </div>

        <label class="cor-field">
          <span>ملاحظة المراجع الختامية</span>
          <textarea id="qaNoteInput" class="v4-textarea" rows="2" placeholder="خلاصة ملاحظات التدقيق قبل الاعتماد النهائي…">${esc(curState.note || '')}</textarea>
        </label>

        <div class="v4-selector-strip">
          <button type="button" class="btn" id="qaSaveAllBtn">حفظ سجل الجودة</button>
          <button type="button" class="btn btn-ghost btn-sm" id="qaToRadarBtn">افتح في رادار الجودة ←</button>
          ${qaStatusMsg ? `<span class="form-msg" role="status">${esc(qaStatusMsg)}</span>` : ''}
        </div>
      </div>
    `;

    document.getElementById('qaSourceSelect').addEventListener('change', (e) => {
      const val = e.target.value;
      qaEntryId = val;
      const savedEntry = PF.qaStates()[val];
      if (savedEntry && (savedEntry.sourceEn || savedEntry.targetAr)) {
        qaSourceEn = savedEntry.sourceEn || '';
        qaTargetAr = savedEntry.targetAr || '';
      } else if (val.startsWith('pf:')) {
        const p = portfolio.find((x) => `pf:${x.id}` === val);
        if (p) { qaSourceEn = p.sourceText || ''; qaTargetAr = p.finalText || ''; }
      } else if (val.startsWith('rev:')) {
        const rv = revisions.find((x) => `rev:${x.id}` === val);
        if (rv) { qaSourceEn = rv.sourceEn || ''; qaTargetAr = rv.translation || ''; }
      }
      qaStatusMsg = '';
      renderQaDesk();
    });

    const srcEl = document.getElementById('qaSrcInput');
    const trgEl = document.getElementById('qaTrgInput');
    const bindQaInp = (el, isSrc) => {
      el.addEventListener('input', () => {
        const pos = el.selectionStart;
        if (isSrc) qaSourceEn = el.value;
        else qaTargetAr = el.value;
        qaStatusMsg = '';
        renderQaDesk();
        const r = document.getElementById(el.id);
        if (r) {
          r.focus();
          try { r.setSelectionRange(pos, pos); } catch (err) { /* تجاهل */ }
        }
      });
    };
    bindQaInp(srcEl, true);
    bindQaInp(trgEl, false);

    stage.querySelectorAll('[data-qa-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.qaId;
        const val = btn.dataset.qaVal;
        const nextChecks = { ...checksMap };
        if (nextChecks[cid] === val) delete nextChecks[cid];
        else nextChecks[cid] = val;
        PF.saveQaState(qaEntryId, {
          checks: nextChecks,
          note: (document.getElementById('qaNoteInput') && document.getElementById('qaNoteInput').value) || curState.note || '',
          sourceEn: qaSourceEn,
          targetAr: qaTargetAr
        });
        qaStatusMsg = '';
        renderQaDesk();
      });
    });

    document.getElementById('qaSaveAllBtn').addEventListener('click', () => {
      const noteVal = document.getElementById('qaNoteInput').value;
      PF.saveQaState(qaEntryId, {
        checks: checksMap,
        note: noteVal,
        sourceEn: qaSourceEn,
        targetAr: qaTargetAr
      });
      qaStatusMsg = 'حُفظت حالة المراجعة في سجل ضمان الجودة.';
      renderQaDesk();
    });

    document.getElementById('qaToRadarBtn').addEventListener('click', () => {
      radarWorkTitle = qaEntryId.startsWith('pf:')
        ? ((portfolio.find((p) => `pf:${p.id}` === qaEntryId) || {}).title || 'عمل مفحوص بـ QA')
        : 'عمل مفحوص بمكتب ضمان الجودة';
      radarPortfolioId = qaEntryId.startsWith('pf:') ? qaEntryId.slice(3) : '';
      activeTool = 'radar';
      syncUrlTool();
      updateTabsUi();
      renderStage();
    });
  }

  /* =========================================================================
     التوجيه وإدارة الألسنة
     ========================================================================= */
  function updateTabsUi() {
    if (!tabsWrap) return;
    tabsWrap.querySelectorAll('[data-tool]').forEach((btn) => {
      const on = btn.dataset.tool === activeTool;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-selected', String(on));
    });
  }

  function animateStageEnter() {
    if (!stage || !window.TURJUMAN_MOTION || !window.TURJUMAN_MOTION.canAnimate()) return;
    stage.classList.remove('v4-stage-enter');
    if (typeof stage.offsetWidth === 'number') void stage.offsetWidth;
    stage.classList.add('v4-stage-enter');
  }

  const WB_WORKFLOW_STEPS = [
    { id: 'diff', n: '01', label: 'مقارنة المسودات', hint: 'كشف الفروق الدلالية' },
    { id: 'qa', n: '02', label: 'تدقيق QA', hint: 'الأرقام والنفي والمصطلح' },
    { id: 'radar', n: '03', label: 'تقييم بالرادار', hint: '٦ محاور جودة' },
    { id: 'simulator', n: '04', label: 'محاكاة مهنية', hint: 'قرارات تحت الضغط' },
    { id: 'portfolio', n: '05', label: 'ملف الأعمال', hint: 'توثيق وتصدير' }
  ];

  function renderWorkflowBar() {
    const bar = document.getElementById('wbWorkflowBar');
    if (!bar) return;
    const activeIdx = WB_WORKFLOW_STEPS.findIndex((s) => s.id === activeTool);
    bar.innerHTML = `
      <div class="v4-wf-steps">
        ${WB_WORKFLOW_STEPS.map((st, idx) => `
          <button type="button" class="v4-wf-step${st.id === activeTool ? ' is-current' : idx < activeIdx ? ' is-passed' : ''}" data-wf-tool="${st.id}"${st.id === activeTool ? ' aria-current="step"' : ''}>
            <b class="tabular">${st.n}</b>
            <span>${esc(st.label)}</span>
          </button>`).join('')}
      </div>
      <a class="v4-guide-bridge" href="lab.html">حلّل الشاهد في المختبر اللغوي ←</a>`;
    bar.querySelectorAll('[data-wf-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.wfTool;
        if (!VALID_TOOLS.has(next)) return;
        activeTool = next;
        syncUrlTool();
        updateTabsUi();
        renderStage({ animate: true });
      });
    });
  }

  function renderStage(opts) {
    renderWorkflowBar();
    if (activeTool === 'diff') renderDiffEngine();
    else if (activeTool === 'radar') renderQualityRadar();
    else if (activeTool === 'simulator') renderSimulator();
    else if (activeTool === 'portfolio') renderPortfolio();
    else renderQaDesk();
    if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals(undefined, stage);
    if (opts && opts.animate) animateStageEnter();
  }

  if (tabsWrap) {
    tabsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tool]');
      if (!btn || !VALID_TOOLS.has(btn.dataset.tool)) return;
      activeTool = btn.dataset.tool;
      syncUrlTool();
      updateTabsUi();
      renderStage({ animate: true });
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
        updateTabsUi();
        renderStage({ animate: true });
        target.focus();
      }
    });
  }

  window.addEventListener('turjuman:prefs', renderStage);

  updateTabsUi();
  renderStage();
}());
