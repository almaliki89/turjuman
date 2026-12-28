const { arNum, esc } = PF;

const PREF_LABELS = {
  themeMode: { light: 'ضوء القراءة', dark: 'سكون الليل', reading: 'الورق المصقول', system: 'تلقائي (النظام)' },
  fontSize: { sm: 'مضغوط', md: 'قياسي', lg: 'مريح', xl: 'كبير' },
  lineHeight: { tight: 'متقارب', editorial: 'أكاديمي', spacious: 'رحب' },
  readingWidth: { narrow: 'أكاديمي ضيق', standard: 'قياسي', wide: 'واسع' },
  numerals: { arabic: 'أرقام عربية (٠١٢)', latin: 'أرقام لاتينية (012)' },
  bilingualLayout: { stacked: 'متتابع', parallel: 'متوازي' },
  density: { airy: 'رحب', balanced: 'متوازن', compact: 'مكثّف' }
};

let activeRadarKey = 'semantic';
let bookProgMode = 'all'; /* 'all' | 'active' | 'idle' */

function paintProfile() {
  const n = PF.name();
  document.getElementById('profName').textContent = n ? `${n} — مرصد التقدّم` : 'مسارك في المنصة';
  document.getElementById('nameInput').value = n;
}

function paintPrefsSummary() {
  const p = PF.prefs();
  const grid = document.getElementById('obsPrefsGrid');
  if (!grid) return;
  grid.innerHTML = [
    { k: 'المظهر', v: PREF_LABELS.themeMode[p.themeMode] || 'ليلي' },
    { k: 'حجم الخط', v: PREF_LABELS.fontSize[p.fontSize] || 'قياسي' },
    { k: 'تباعد الأسطر', v: PREF_LABELS.lineHeight[p.lineHeight] || 'أكاديمي' },
    { k: 'عرض القراءة', v: PREF_LABELS.readingWidth[p.readingWidth] || 'قياسي' },
    { k: 'الأرقام', v: PREF_LABELS.numerals[p.numerals] || 'عربية' },
    { k: 'العرض الثنائي', v: PREF_LABELS.bilingualLayout[p.bilingualLayout] || 'متتابع' }
  ].map((item) => `
    <div class="obs-pref-item">
      <span>${esc(item.k)}</span>
      <strong>${esc(item.v)}</strong>
    </div>`).join('');
}

function renderSkillRadar(focusTarget) {
  const dims = PF.performanceDimensions();
  const wrap = document.getElementById('obsRadarSvgWrap');
  const inspector = document.getElementById('obsRadarInspector');
  const statusEl = document.getElementById('obsRadarStatus');
  if (!wrap || !inspector) return;

  const measuredCount = dims.filter((d) => d.measured).length;
  if (statusEl) {
    statusEl.textContent = measuredCount
      ? `${arNum(measuredCount)} من ${arNum(dims.length)} محاور مقاسة فعلياً`
      : 'لا محاور مقاسة بعد — تظهر القيم عند حلّ الاختبارات';
  }

  if (!dims.some((d) => d.key === activeRadarKey)) activeRadarKey = dims[0].key;

  const cx = 175;
  const cy = 152;
  const R = 94;
  const N = dims.length;
  const pointAt = (idx, ratio) => {
    const angle = (-Math.PI / 2) + (idx * 2 * Math.PI / N);
    return {
      x: +(cx + Math.cos(angle) * R * ratio).toFixed(2),
      y: +(cy + Math.sin(angle) * R * ratio).toFixed(2),
      lx: +(cx + Math.cos(angle) * (R + 28)).toFixed(2),
      ly: +(cy + Math.sin(angle) * (R + 24)).toFixed(2)
    };
  };

  const rings = [0.25, 0.5, 0.75, 1].map((r) => {
    const pts = dims.map((_, i) => {
      const p = pointAt(i, r);
      return `${p.x},${p.y}`;
    }).join(' ');
    return `<polygon class="obs-radar-ring" points="${pts}" aria-hidden="true"></polygon>`;
  }).join('');

  const spokes = dims.map((_, i) => {
    const p = pointAt(i, 1);
    return `<line class="obs-radar-spoke" x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" aria-hidden="true"></line>`;
  }).join('');

  const polyPoints = dims.map((d, i) => {
    const ratio = d.measured ? Math.max(0.12, (d.accuracy || 0) / 100) : 0.08;
    const p = pointAt(i, ratio);
    return `${p.x},${p.y}`;
  }).join(' ');

  const vertices = dims.map((d, i) => {
    const ratio = d.measured ? Math.max(0.12, (d.accuracy || 0) / 100) : 0.08;
    const p = pointAt(i, ratio);
    const labelPt = pointAt(i, 1);
    const isOn = d.key === activeRadarKey;
    let anchor = 'middle';
    if (labelPt.lx < cx - 22) anchor = 'end';
    else if (labelPt.lx > cx + 22) anchor = 'start';
    const valStr = d.measured ? arNum(d.accuracy) + '٪' : 'غير مقاس بعد';
    return `
      <g class="obs-radar-node ${d.measured ? 'is-measured' : 'is-unmeasured'} ${isOn ? 'is-active' : ''}" data-dim="${esc(d.key)}" tabindex="0" role="button" aria-pressed="${isOn ? 'true' : 'false'}" aria-label="${esc(d.label)}: ${esc(valStr)}">
        <circle class="obs-radar-hit" cx="${p.x}" cy="${p.y}" r="18" aria-hidden="true"></circle>
        <circle class="obs-radar-focus-ring" cx="${p.x}" cy="${p.y}" r="11" aria-hidden="true"></circle>
        <circle class="obs-radar-dot" cx="${p.x}" cy="${p.y}" r="${isOn ? 6.5 : 5}" aria-hidden="true"></circle>
        <text class="obs-radar-label" x="${labelPt.lx}" y="${labelPt.ly}" text-anchor="${anchor}" aria-hidden="true">${esc(d.label)}</text>
      </g>`;
  }).join('');

  wrap.innerHTML = `
    <svg class="obs-radar-svg" viewBox="0 0 350 304" role="group" aria-label="مخطط المحاور الخمسة للأداء الترجمي" aria-describedby="obsRadarStatus">
      ${rings}
      ${spokes}
      ${measuredCount ? `<polygon class="obs-radar-area" points="${polyPoints}" aria-hidden="true"></polygon>` : ''}
      ${vertices}
    </svg>
    <p class="obs-radar-caption">تمثّل العقد المملوءة المحاور المقاسة باختبارات مكتملة، بينما تبقى العقد المفرغة غير مقاسة حتى تُختبر وحداتها.</p>`;

  const sel = dims.find((d) => d.key === activeRadarKey) || dims[0];
  inspector.innerHTML = `
    <div class="obs-axis-tabs" role="tablist" aria-label="محاور المهارة">
      ${dims.map((d) => `
        <button type="button" role="tab" id="obsTab-${esc(d.key)}" aria-selected="${d.key === sel.key ? 'true' : 'false'}" aria-controls="obsAxisPanel" class="obs-axis-btn ${d.key === sel.key ? 'is-on' : ''}" data-dim="${esc(d.key)}">
          <span>${esc(d.label)}</span>
          <b class="tabular">${d.measured ? arNum(d.accuracy) + '٪' : '—'}</b>
        </button>`).join('')}
    </div>
    <div class="obs-axis-detail" id="obsAxisPanel" role="tabpanel" aria-labelledby="obsTab-${esc(sel.key)}">
      <div class="obs-axis-head">
        <div>
          <h3>${esc(sel.label)}</h3>
          <span class="en-text">${esc(sel.en)}</span>
        </div>
        <strong class="obs-axis-score tabular ${sel.measured ? '' : 'is-unmeasured'}">
          ${sel.measured ? arNum(sel.accuracy) + '٪' : 'غير مقاس بعد'}
        </strong>
      </div>
      <p class="obs-axis-goal">${esc(sel.goal)}</p>
      <div class="obs-axis-metrics">
        <div><span>الوحدات المنجزة</span><b class="tabular${sel.completedUnits ? '' : ' is-unmeasured'}">${sel.completedUnits ? `${arNum(sel.completedUnits)} / ${arNum(sel.totalUnits)}` : `لم تُنجز بعد · من أصل ${arNum(sel.totalUnits)}`}</b></div>
        <div><span>إجابات الاختبار</span><b class="tabular${sel.answered ? '' : ' is-unmeasured'}">${sel.answered ? `${arNum(sel.correct)} من ${arNum(sel.answered)}` : 'لا محاولات بعد'}</b></div>
        ${sel.key === 'terminological' ? `<div><span>المصطلحات المحفوظة</span><b class="tabular${sel.savedTerms ? '' : ' is-unmeasured'}">${sel.savedTerms ? arNum(sel.savedTerms) : '—'}</b></div>` : ''}
      </div>
    </div>`;

  if (focusTarget && window.TURJUMAN_MOTION && window.TURJUMAN_MOTION.canAnimate()) {
    const panel = inspector.querySelector('#obsAxisPanel');
    if (panel) panel.classList.add('obs-axis-enter');
  }

  const dimKeys = dims.map((d) => d.key);
  const selectDim = (key, source) => {
    if (!key) return;
    activeRadarKey = key;
    renderSkillRadar({ key, source });
  };
  const handleAxisKey = (ev, curKey, source) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      selectDim(curKey, source);
      return;
    }
    const idx = dimKeys.indexOf(curKey);
    if (idx === -1) return;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
      ev.preventDefault();
      selectDim(dimKeys[(idx + 1) % dimKeys.length], source);
    } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      selectDim(dimKeys[(idx - 1 + dimKeys.length) % dimKeys.length], source);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      selectDim(dimKeys[0], source);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      selectDim(dimKeys[dimKeys.length - 1], source);
    }
  };

  wrap.querySelectorAll('[data-dim]').forEach((el) => {
    const key = el.getAttribute('data-dim');
    el.addEventListener('click', () => selectDim(key, 'svg'));
    el.addEventListener('keydown', (ev) => handleAxisKey(ev, key, 'svg'));
  });
  inspector.querySelectorAll('[data-dim]').forEach((el) => {
    const key = el.getAttribute('data-dim');
    el.addEventListener('click', () => selectDim(key, 'tab'));
    el.addEventListener('keydown', (ev) => handleAxisKey(ev, key, 'tab'));
  });

  if (focusTarget && focusTarget.key) {
    const selector = focusTarget.source === 'tab'
      ? `.obs-axis-tabs [data-dim="${focusTarget.key}"]`
      : `.obs-radar-svg [data-dim="${focusTarget.key}"]`;
    const hostEl = focusTarget.source === 'tab' ? inspector : wrap;
    const targetEl = hostEl.querySelector(selector);
    if (targetEl && typeof targetEl.focus === 'function') targetEl.focus({ preventScroll: true });
  }
}

function renderAcqAndMistakes() {
  const host = document.getElementById('obsAcquisitionWrap');
  if (!host) return;
  const terms = PF.glossary();
  const statusCounts = { new: 0, learning: 0, mastered: 0 };
  const domainMap = new Map();
  terms.forEach((t) => {
    const st = PF.getTermStatus(t);
    statusCounts[st] = (statusCounts[st] || 0) + 1;
    const cat = t.category || 'عام';
    domainMap.set(cat, (domainMap.get(cat) || 0) + 1);
  });
  const totalTerms = terms.length;
  const pct = (n) => (totalTerms ? Math.round((n / totalTerms) * 100) : 0);
  const topCats = Array.from(domainMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4);

  const errs = PF.notebookAll();
  const resolvedMap = PF.resolvedErrors();
  const catBuckets = PF.ERROR_CATEGORIES.map((c) => ({ ...c, total: 0, resolved: 0 }));
  const bucketByKey = new Map(catBuckets.map((b) => [b.key, b]));
  errs.forEach((e) => {
    const cat = PF.classifyError(e);
    const b = bucketByKey.get(cat.key) || bucketByKey.get('unclassified');
    if (b) {
      b.total += 1;
      if (resolvedMap[PF.errorEntryId(e)]) b.resolved += 1;
    }
  });
  const activeBuckets = catBuckets.filter((b) => b.total > 0).sort((a, b) => b.total - a.total);
  const maxErr = activeBuckets.length ? Math.max(...activeBuckets.map((b) => b.total)) : 1;

  host.innerHTML = `
    <div class="obs-acq-block">
      <div class="obs-acq-head">
        <h3>اكتساب المصطلحات</h3>
        <a href="glossary.html">${totalTerms ? `${arNum(totalTerms)} مصطلح محفوظ ←` : 'افتح القاموس ←'}</a>
      </div>
      ${totalTerms ? `
        <div class="obs-stacked-bar" aria-label="توزيع إتقان المصطلحات">
          ${statusCounts.mastered ? `<span class="seg-mastered" style="width:${pct(statusCounts.mastered)}%" title="متقَن: ${arNum(statusCounts.mastered)}"></span>` : ''}
          ${statusCounts.learning ? `<span class="seg-learning" style="width:${pct(statusCounts.learning)}%" title="قيد التثبيت: ${arNum(statusCounts.learning)}"></span>` : ''}
          ${statusCounts.new ? `<span class="seg-new" style="width:${pct(statusCounts.new)}%" title="جديد: ${arNum(statusCounts.new)}"></span>` : ''}
        </div>
        <div class="obs-acq-legend">
          <span><i class="dot-mastered"></i> متقَن: <b class="tabular">${arNum(statusCounts.mastered)}</b></span>
          <span><i class="dot-learning"></i> قيد التثبيت: <b class="tabular">${arNum(statusCounts.learning)}</b></span>
          <span><i class="dot-new"></i> جديد: <b class="tabular">${arNum(statusCounts.new)}</b></span>
        </div>
        ${topCats.length ? `<p class="obs-acq-cats">أبرز المجالات: ${topCats.map(([c, n]) => `${esc(c)} (${arNum(n)})`).join(' · ')}</p>` : ''}
      ` : '<p class="obs-acq-empty">لم تضف مصطلحات بعد؛ كل مصطلح تحفظه من أي درس سيظهر توزيعه وإتقانه هنا.</p>'}
    </div>

    <div class="obs-acq-block">
      <div class="obs-acq-head">
        <h3>تصنيف الأخطاء المتكررة</h3>
        <a href="notebook.html">${errs.length ? `${arNum(errs.length)} خطأ مسجّل ←` : 'مختبر الأخطاء ←'}</a>
      </div>
      ${activeBuckets.length ? `
        <div class="obs-err-bars">
          ${activeBuckets.map((b) => `
            <div class="obs-err-row">
              <div class="obs-err-meta">
                <span>${esc(b.label)}</span>
                <small class="tabular">${arNum(b.total)}${b.resolved ? ` (${arNum(b.resolved)} مستوعَب)` : ''}</small>
              </div>
              <div class="bar bar-sm"><span style="width:${Math.round((b.total / maxErr) * 100)}%"></span></div>
            </div>`).join('')}
        </div>
      ` : '<p class="obs-acq-empty">لا توجد أخطاء مسجّلة حتى الآن؛ عند الإجابة في أي اختبار تُصنّف الأخطاء وفق شواهدها هنا.</p>'}
    </div>`;
}

function paintObservatory() {
  const S = PF.stats();
  const remaining = Math.max(0, S.units - S.completed);
  const decs = PF.decisions();
  const terms = PF.glossary();
  const masteredTerms = terms.filter((t) => PF.getTermStatus(t) === 'mastered').length;
  const errs = PF.notebookAll();
  const resolvedMap = PF.resolvedErrors();
  const resolvedCount = errs.filter((e) => resolvedMap[PF.errorEntryId(e)]).length;
  const bms = PF.bookmarks();
  const anns = PF.annotations();
  const revs = PF.studioRevisions();

  document.getElementById('profStats').innerHTML = [
    {
      n: S.completed > 0 ? arNum(S.completed) : '—',
      cls: S.completed === 0 ? 'is-unmeasured' : '',
      l: S.completed === 0 ? 'وحدات منجزة' : 'وحدة منجزة',
      note: S.completed === 0 ? `لم تُنهِ وحدة بعد · من أصل ${arNum(S.units)}` : `من أصل ${arNum(S.units)} وحدة`
    },
    {
      n: S.started > 0 ? arNum(S.started) : '—',
      cls: S.started === 0 ? 'is-unmeasured' : '',
      l: S.started === 0 ? 'وحدات مفتوحة' : 'وحدة مفتوحة',
      note: S.started === 0 ? `لم تبدأ وحدة بعد · المتبقي ${arNum(remaining)}` : `المتبقي ${arNum(remaining)} وحدة`
    },
    {
      n: S.answered ? arNum(S.accuracy) + '٪' : '—',
      cls: S.answered ? '' : 'is-unmeasured',
      l: 'دقة الاختبارات',
      note: S.answered ? `${arNum(S.correct)} من ${arNum(S.answered)} إجابة صحيحة` : 'لا محاولات اختبار بعد'
    },
    {
      n: S.streak > 0 ? arNum(S.streak) : '—',
      cls: S.streak === 0 ? 'is-unmeasured' : '',
      l: S.streak === 0 ? 'أيام متواصلة' : 'يوم متواصل',
      note: S.bestStreak ? `أطول سلسلة: ${arNum(S.bestStreak)} يوماً` : 'لا سلسلة نشطة · تُفعَّل بفتح أي وحدة'
    }
  ].map((s) => `<article class="stat"><b class="${s.cls}">${s.n}</b><span>${s.l}</span><small>${s.note}</small></article>`).join('');

  const readingFootCount = revs.length + anns.length + bms.length;

  document.getElementById('obsWorkspaceStrip').innerHTML = `
    <a class="obs-ws-card" href="glossary.html">
      <span>الذاكرة المصطلحية</span>
      <b class="tabular${terms.length ? '' : ' is-unmeasured'}">${terms.length ? `${arNum(terms.length)} مصطلح` : '—'}</b>
      <small>${terms.length ? `${masteredTerms ? arNum(masteredTerms) + ' متقَن' : 'قيد التثبيت'} · افتح المراجعة ←` : 'أضف أول مصطلح ←'}</small>
    </a>
    <a class="obs-ws-card" href="notebook.html">
      <span>مختبر الأخطاء الترجمية</span>
      <b class="tabular${errs.length ? '' : ' is-unmeasured'}">${errs.length ? `${arNum(errs.length)} خطأ مسجّل` : '—'}</b>
      <small>${errs.length ? `${resolvedCount ? arNum(resolvedCount) + ' مستوعَب' : 'جاهز للمراجعة'} · راجع المختبر ←` : 'لا توجد أخطاء مسجّلة'}</small>
    </a>
    <a class="obs-ws-card" href="library.html?view=constellation">
      <span>قرارات بوصلة الترجمة</span>
      <b class="tabular${decs.length ? '' : ' is-unmeasured'}">${decs.length ? `${arNum(decs.length)} قرار محفوظ` : '—'}</b>
      <small>${decs.length ? `آخرها في ${esc(decs[0].strategy || 'درس تطبيقي')} ←` : 'استكشف كوكبة المعرفة ←'}</small>
    </a>
    <a class="obs-ws-card" href="glossary.html?tab=memory">
      <span>القراءة وتطور المسودات</span>
      <b class="tabular${readingFootCount ? '' : ' is-unmeasured'}">${readingFootCount ? `${arNum(revs.length)} مسودة · ${arNum(anns.length + bms.length)} هامش` : '—'}</b>
      <small>${readingFootCount ? `${arNum(bms.length)} علامة · ${arNum(anns.length)} حاشية ←` : 'تتشكّل أثناء القراءة والترجمة ←'}</small>
    </a>`;

  const cuesEl = document.getElementById('obsActionCues');
  if (cuesEl) {
    const unresolvedErrs = errs.length - resolvedCount;
    const dueTerms = terms.length - masteredTerms;
    const latestAnn = anns[0] || null;
    const latestBm = bms[0] || null;
    const cues = [];
    if (unresolvedErrs > 0) {
      cues.push(`<a class="obs-cue-item" href="notebook.html"><span>أخطاء بانتظار استيعاب قاعدتها</span><b class="tabular">${arNum(unresolvedErrs)} خطأ</b><em>راجعها الآن ←</em></a>`);
    }
    if (dueTerms > 0) {
      cues.push(`<a class="obs-cue-item" href="glossary.html"><span>مصطلحات قيد التثبيت</span><b class="tabular">${arNum(dueTerms)} مصطلح</b><em>ابدأ استدعاءً ←</em></a>`);
    }
    if (latestAnn && latestAnn.unitId) {
      const u = PF.unitById(latestAnn.unitId);
      cues.push(`<a class="obs-cue-item" href="unit.html?u=${esc(latestAnn.unitId)}"><span>آخر حاشية محفوظة</span><b>${esc(u ? u.title : (latestAnn.sectionTitle || 'درس'))}</b><em>ارجع للدرس ←</em></a>`);
    } else if (latestBm && latestBm.unitId) {
      const u = PF.unitById(latestBm.unitId);
      cues.push(`<a class="obs-cue-item" href="unit.html?u=${esc(latestBm.unitId)}"><span>آخر علامة قراءة</span><b>${esc(u ? u.title : (latestBm.sectionTitle || 'درس'))}</b><em>استأنف القراءة ←</em></a>`);
    }
    if (cues.length) {
      cuesEl.hidden = false;
      cuesEl.innerHTML = `<div class="obs-cues-head"><strong>مراجعة مباشرة من سجلاتك</strong></div><div class="obs-cues-grid">${cues.join('')}</div>`;
    } else {
      cuesEl.hidden = true;
      cuesEl.innerHTML = '';
    }
  }

  renderSkillRadar();
  renderAcqAndMistakes();

  /* سجل ٣٠ يوماً */
  const days = PF.activityDays(30);
  const activeCount = days.filter((d) => d.active).length;
  document.getElementById('obsActivity').innerHTML = `
    <div class="activity-head">
      <h2>سجل النشاط (آخر ${arNum(30)} يوماً)</h2>
      <span>${activeCount ? `${arNum(activeCount)} يوماً نشطاً خلال الشهر الماضي` : 'لا أيام نشطة مسجّلة بعد خلال الشهر الماضي'}</span>
    </div>
    <div class="activity-strip is-30" role="list">
      ${days.map((d) => `
        <div class="act-cell" role="listitem" title="${esc(d.label)}${d.visits ? ' · فتح ' + arNum(d.visits) : ''}${d.quizzes ? ' · اختبار ' + arNum(d.quizzes) : ''}">
          <span class="act-box lvl-${d.level}"></span>
          <span class="act-day">${arNum(d.key.slice(8))}</span>
        </div>`).join('')}
    </div>`;
  if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals();

  /* الميادين */
  const domains = PF.domainStats().sort((a, b) => (b.completed - a.completed) || (b.units - a.units));
  document.getElementById('domainBars').innerHTML = domains.map((d) => `
    <div class="domain-row">
      <div class="domain-row-top">
        <strong>${esc(d.domain)}</strong>
        <span>${d.completed ? `${arNum(d.completed)}/${arNum(d.units)} وحدة` : `${arNum(d.units)} وحدة · لم تبدأ`}${d.accuracy !== null ? ' · دقة ' + arNum(d.accuracy) + '٪' : ''}</span>
      </div>
      <div class="bar bar-sm"><span style="width:${d.pct}%"></span></div>
    </div>`).join('');

  /* مواضع الضعف */
  const weak = PF.weakAreas().slice(0, 6);
  document.getElementById('weakAreas').innerHTML = weak.length
    ? weak.map((w) => `
        <a class="weak-row" href="unit.html?u=${esc(w.unitId)}">
          <div>
            <strong>${esc(w.unit.title)}</strong>
            <small>${esc(w.unit.bookTitle)}${w.accuracy !== null ? ' · دقة الاختبار ' + arNum(w.accuracy) + '٪' : ''}</small>
          </div>
          <span class="weak-badge">${w.mistakes ? arNum(w.mistakes) + ' خطأ' : 'تحتاج إعادة'}</span>
        </a>`).join('')
    : `<p class="empty">لا توجد مواضع ضعف مسجّلة حالياً. عند تسجيل أخطاء في اختبارات الوحدات ستظهر هنا مرتّبةً حسب الأولوية.</p>`;

  /* الخطوة التالية */
  const next = PF.nextUnit();
  document.getElementById('nextCard').innerHTML = next
    ? `<div class="cont-main">
        <p class="cont-eyebrow">${PF.unitState(next.id).key === 'new' ? 'الخطوة المقترحة' : 'أكمل ما بدأته'}</p>
        <h2>${esc(next.title)}</h2>
        <p class="cont-meta">${esc(next.bookTitle)} · الوحدة ${arNum(next.num)}</p>
      </div>
      <a class="btn" href="unit.html?u=${esc(next.id)}">افتح الدرس ←</a>`
    : `<div class="cont-main"><h2>أنهيت كل الوحدات</h2><p class="cont-meta">أعد وحدة صعبة أو راجع مختبر الأخطاء.</p></div>
       <a class="btn" href="notebook.html">مختبر الأخطاء ←</a>`;

  /* تقدّم كل كتاب مع تصفية سريعة */
  const allBooks = (window.BOOKS || []).map((b) => {
    const st = PF.bookStats(b.id);
    return { b, st, isStarted: st.done > 0 || st.pct > 0 || (st.started && st.started > 0) };
  });
  const startedBooksCount = allBooks.filter((x) => x.isStarted).length;
  const idleBooksCount = allBooks.length - startedBooksCount;
  const bpFilterEl = document.getElementById('bookProgFilter');
  const renderBookProgressList = () => {
    const visible = bookProgMode === 'active'
      ? allBooks.filter((x) => x.isStarted)
      : bookProgMode === 'idle'
        ? allBooks.filter((x) => !x.isStarted)
        : allBooks;
    if (bpFilterEl) {
      bpFilterEl.innerHTML = [
        { k: 'all', l: `الكل (${arNum(allBooks.length)})` },
        { k: 'active', l: startedBooksCount ? `قيد التقدّم (${arNum(startedBooksCount)})` : 'قيد التقدّم' },
        { k: 'idle', l: idleBooksCount ? `لم تبدأ (${arNum(idleBooksCount)})` : 'لم تبدأ' }
      ].map((f) => `<button type="button" role="tab" aria-selected="${bookProgMode === f.k ? 'true' : 'false'}" class="obs-bp-tab${bookProgMode === f.k ? ' is-on' : ''}" data-bp-mode="${f.k}">${f.l}</button>`).join('');
      bpFilterEl.querySelectorAll('[data-bp-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          bookProgMode = btn.getAttribute('data-bp-mode') || 'all';
          renderBookProgressList();
        });
      });
    }
    const host = document.getElementById('bookProgress');
    if (!host) return;
    if (!visible.length) {
      host.innerHTML = `<p class="empty obs-bp-empty">${bookProgMode === 'active' ? 'لم تبدأ أي كتاب بعد — اختر أي مرجع من المكتبة أو افتح الدرس الأول أعلاه.' : 'جميع الكتب قيد التقدّم حالياً.'}</p>`;
      return;
    }
    host.innerHTML = visible.map(({ b, st }) => {
      if (!st.total) {
        return `<a class="bp-row is-idle" href="book.html?b=${esc(b.id)}">
          <span class="bp-title">${esc(b.title)}</span>
          <span class="bp-meta">قيد الإعداد</span>
        </a>`;
      }
      const metaLabel = st.done
        ? `${arNum(st.done)}/${arNum(st.total)} · ${st.pct ? arNum(st.pct) + '٪' : 'مفتوح'}`
        : `${arNum(st.total)} وحدة · لم تبدأ`;
      return `<a class="bp-row" href="book.html?b=${esc(b.id)}">
        <div class="bp-top">
          <span class="bp-title">${esc(b.title)}</span>
          <span class="bp-meta">${metaLabel}</span>
        </div>
        <div class="bar bar-sm"><span style="width:${st.pct}%"></span></div>
      </a>`;
    }).join('');
  };
  renderBookProgressList();

  /* ملخّص محتويات النسخة الاحتياطية الحالية */
  const backupSumEl = document.getElementById('backupSummary');
  if (backupSumEl) {
    const parts = [];
    if (S.completed > 0) parts.push(`${arNum(S.completed)} وحدة مكتملة`);
    if (S.started > 0) parts.push(`${arNum(S.started)} وحدة مفتوحة`);
    if (terms.length > 0) parts.push(`${arNum(terms.length)} مصطلح`);
    if (errs.length > 0) parts.push(`${arNum(errs.length)} خطأ مسجّل`);
    if (decs.length > 0) parts.push(`${arNum(decs.length)} قرار ترجمي`);
    if (revs.length > 0) parts.push(`${arNum(revs.length)} مسودة`);
    if (anns.length + bms.length > 0) parts.push(`${arNum(anns.length + bms.length)} حاشية/علامة`);
    backupSumEl.textContent = parts.length
      ? `البيانات الجاهزة للتصدير الآن: ${parts.join(' · ')}.`
      : 'لا بيانات تدريب محفوظة محلياً بعد — يمكنك التصدير لاحقاً أو استعادة نسخة سابقة الآن.';
  }
}

document.getElementById('openPrefsFromObs').addEventListener('click', () => {
  if (window.ATELIER && typeof window.ATELIER.openPrefsModal === 'function') {
    window.ATELIER.openPrefsModal();
  }
});

window.addEventListener('turjuman:prefs', () => {
  paintPrefsSummary();
  paintObservatory();
});

document.getElementById('nameForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const val = document.getElementById('nameInput').value.trim();
  PF.setName(val);
  document.getElementById('nameMsg').textContent = val ? 'حُفظ الاسم.' : 'أُزيل الاسم المخصّص — يظهر العنوان الافتراضي.';
  paintProfile();
});

const restoreLabel = document.querySelector('.backup-import');
if (restoreLabel) {
  restoreLabel.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const inp = document.getElementById('restoreInput');
      if (inp && typeof inp.click === 'function') inp.click();
    }
  });
}

function setBackupMsg(text, ok) {
  const el = document.getElementById('backupMsg');
  if (!el) return;
  el.textContent = text;
  el.classList.toggle('is-ok', ok === true);
  el.classList.toggle('is-err', ok === false);
}

document.getElementById('backupBtn').addEventListener('click', () => {
  const data = PF.exportBackup();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'turjuman-backup-' + data.exportedAt.slice(0, 10) + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  setBackupMsg('نُزّل الملف — احفظه في مكان آمن.', true);
});

document.getElementById('restoreInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    let payload;
    try { payload = JSON.parse(reader.result); } catch (err) { payload = null; }
    const res = PF.importBackup(payload);
    setBackupMsg(
      res.ok
        ? 'استُعيدت النسخة بنجاح — حُدّثت البيانات في كل الصفحات.'
        : 'الملف غير صالح: اختر ملف نسخة احتياطية نزّلتها من المنصة.',
      !!res.ok
    );
    e.target.value = '';
    if (res.ok) {
      paintProfile();
      paintPrefsSummary();
      paintObservatory();
    }
  };
  reader.readAsText(file);
});

paintProfile();
paintPrefsSummary();
paintObservatory();

if (window.TURJUMAN_MOTION && typeof window.TURJUMAN_MOTION.revealElements === 'function') {
  window.TURJUMAN_MOTION.revealElements(
    document.querySelectorAll('.obs-observatory-grid, .activity-panel, .obs-split, .backup-box'),
    { stagger: 42, maxDelay: 220 }
  );
}
