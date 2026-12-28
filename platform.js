/* طبقة المنصة المشتركة: التخزين، الإحصاءات، القاموس، دفتر الأخطاء، السمة، التخصيص */
(function () {
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  const VISITS_KEY = 'mutarjim.visits';
  const QUIZ_KEY = 'mutarjim.quizResults';
  const PCT_KEY = 'mutarjim.pct';
  const DAYS_KEY = 'mutarjim.days';
  const GLOSSARY_KEY = 'mutarjim.glossary';
  const NAME_KEY = 'mutarjim.name';
  const NOTEBOOK_PREFIX = 'mutarjim.notebook.';
  const THEME_KEY = 'mutarjim.theme';
  const SIDEBAR_KEY = 'mutarjim.sidebarCollapsed';

  /* مفاتيح V2 و V3 متوافقة مع النسخ الاحتياطي وقابلة للتوسعة */
  const PREFS_KEY = 'mutarjim.prefs.v2';
  const DECISIONS_KEY = 'mutarjim.decisions.v2';
  const GLOSSARY_REV_KEY = 'mutarjim.glossaryReview.v2';
  const ERR_RESOLVED_KEY = 'mutarjim.resolvedErrors.v2';
  const ERR_META_KEY = 'mutarjim.errorMeta.v2';
  const DAILY_KEY = 'mutarjim.dailyChallenge.v2';
  const LIB_VIEW_KEY = 'mutarjim.libraryView.v2';
  const BOOKMARKS_KEY = 'mutarjim.bookmarks.v3';
  const ANNOTATIONS_KEY = 'mutarjim.annotations.v3';
  const STUDIO_REV_KEY = 'mutarjim.studioRevisions.v3';
  /* مفاتيح V4 للمختبر اللغوي ومحترف المترجم */
  const COLLOCATIONS_KEY = 'mutarjim.collocations.v4';
  const CORPUS_SAVED_KEY = 'mutarjim.corpusSaved.v4';
  const SCENARIOS_KEY = 'mutarjim.scenarios.v4';
  const PORTFOLIO_KEY = 'mutarjim.portfolio.v4';
  const QA_KEY = 'mutarjim.qa.v4';
  const RUBRICS_KEY = 'mutarjim.rubrics.v4';
  const STUDIO_PREFIX = 'mutarjim.studio.';
  const PRACTICE_PREFIX = 'mutarjim.practice.';
  /* مفاتيح تفضيلات V5 (المخطوط الحيّ) — معزولة ولا تغيّر بنية بيانات المتعلم */
  const V5_THEME_KEY = 'mutarjim.theme.v5';
  const V5_MOTION_KEY = 'mutarjim.motion.v5';
  const V5_PREFS_KEY = 'mutarjim.preferences.v5';
  const V5_WORKSPACE_KEY = 'mutarjim.workspace.v5';
  const V5_READING_MODE_KEY = 'mutarjim.readingMode.v5';
  const V5_A11Y_KEY = 'mutarjim.accessibility.v5';

  function arNum(n) {
    const cfg = read(PREFS_KEY, null);
    if (cfg && cfg.numerals === 'latin') return String(n);
    return String(n).replace(/\d/g, (d) => AR_DIGITS[d]);
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function dayKey(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function allUnits() {
    const out = [];
    (window.BOOKS || []).forEach((b) => {
      let n = 0;
      b.parts.forEach((p) => {
        p.units.forEach((u) => {
          if (typeof u !== 'object') return;
          n += 1;
          out.push({
            id: u.id,
            title: u.title,
            bookId: b.id,
            bookTitle: b.title,
            bookEn: b.en || '',
            domain: b.domain,
            chapter: p.title,
            num: n
          });
        });
      });
    });
    return out;
  }

  function unitById(id) {
    return allUnits().find((u) => u.id === id) || null;
  }

  function visits() { return read(VISITS_KEY, {}); }
  function results() { return read(QUIZ_KEY, {}); }
  function pcts() { return read(PCT_KEY, {}); }

  function markVisit(id) {
    const v = visits();
    if (!v[id]) {
      v[id] = new Date().toISOString();
      write(VISITS_KEY, v);
    }
    touchDay();
  }

  function touchDay() {
    const days = read(DAYS_KEY, []);
    const today = dayKey(new Date());
    if (!days.includes(today)) {
      days.push(today);
      write(DAYS_KEY, days);
    }
  }

  function streak() {
    const days = new Set(read(DAYS_KEY, []));
    const d = new Date();
    if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (days.has(dayKey(d))) {
      n += 1;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }

  function longestStreak() {
    const days = Array.from(new Set(read(DAYS_KEY, []))).sort();
    if (!days.length) return 0;
    let best = 1;
    let cur = 1;
    for (let i = 1; i < days.length; i += 1) {
      const prev = new Date(days[i - 1] + 'T00:00:00');
      const curr = new Date(days[i] + 'T00:00:00');
      const diff = Math.round((curr - prev) / 86400000);
      if (diff === 1) {
        cur += 1;
        if (cur > best) best = cur;
      } else {
        cur = 1;
      }
    }
    return best;
  }

  function saveQuiz(id, correct, answered, total) {
    const r = results();
    r[id] = { correct, answered, total, at: new Date().toISOString() };
    write(QUIZ_KEY, r);
  }

  function setPct(id, pct) {
    const p = pcts();
    if (p[id] === pct) return;
    p[id] = pct;
    write(PCT_KEY, p);
  }

  function stats() {
    const v = visits();
    const r = results();
    const completed = Object.keys(r);
    const started = new Set([...Object.keys(v), ...completed]);
    let correct = 0;
    let answered = 0;
    completed.forEach((id) => {
      correct += r[id].correct || 0;
      answered += r[id].answered || 0;
    });
    return {
      books: (window.BOOKS || []).length,
      units: allUnits().length,
      started: started.size,
      completed: completed.length,
      correct,
      answered,
      accuracy: answered ? Math.round((correct / answered) * 100) : 0,
      streak: streak(),
      bestStreak: longestStreak()
    };
  }

  function unitPct(id) {
    const r = results()[id];
    if (r) return 100;
    return pcts()[id] || 0;
  }

  function unitState(id) {
    const r = results()[id];
    if (r) return { key: 'done', label: 'أُنجزت' };
    if (visits()[id] || pcts()[id]) return { key: 'started', label: 'بدأت' };
    return { key: 'new', label: '' };
  }

  function nextUnit() {
    const units = allUnits();
    const r = results();
    const v = visits();
    let last = null;
    Object.keys(v).forEach((id) => {
      if (!last || v[id] > last.at) last = { id, at: v[id] };
    });
    if (last && !r[last.id]) {
      const u = units.find((x) => x.id === last.id);
      if (u) return u;
    }
    if (last) {
      const i = units.findIndex((x) => x.id === last.id);
      if (i > -1) {
        for (let j = i + 1; j < units.length; j += 1) {
          if (!r[units[j].id]) return units[j];
        }
      }
    }
    return units.find((u) => !r[u.id]) || null;
  }

  function bookStats(bookId) {
    const units = allUnits().filter((u) => u.bookId === bookId);
    const r = results();
    const v = visits();
    const done = units.filter((u) => r[u.id]).length;
    const started = units.filter((u) => v[u.id] || r[u.id]).length;
    return {
      total: units.length,
      done,
      started,
      pct: units.length ? Math.round((done / units.length) * 100) : 0
    };
  }

  function recentBooks(limit) {
    const v = visits();
    const r = results();
    const units = allUnits();
    const latestByBook = {};
    units.forEach((u) => {
      const ts = (r[u.id] && r[u.id].at) || v[u.id] || '';
      if (ts && (!latestByBook[u.bookId] || ts > latestByBook[u.bookId])) {
        latestByBook[u.bookId] = ts;
      }
    });
    return (window.BOOKS || [])
      .map((b) => ({ b, s: bookStats(b.id), lastAt: latestByBook[b.id] || '' }))
      .sort((x, y) => {
        if (x.lastAt && y.lastAt) return String(y.lastAt).localeCompare(String(x.lastAt));
        if (x.lastAt) return -1;
        if (y.lastAt) return 1;
        return (y.s.done - x.s.done) || (x.b.id > y.b.id ? 1 : -1);
      })
      .slice(0, limit || 4);
  }

  function openedBooks(limit) {
    const v = visits();
    const r = results();
    const units = allUnits();
    const latestByBook = {};
    units.forEach((u) => {
      const ts = (r[u.id] && r[u.id].at) || v[u.id] || '';
      if (ts && (!latestByBook[u.bookId] || ts > latestByBook[u.bookId])) {
        latestByBook[u.bookId] = ts;
      }
    });
    return (window.BOOKS || [])
      .filter((b) => latestByBook[b.id])
      .map((b) => ({ b, s: bookStats(b.id), lastAt: latestByBook[b.id] }))
      .sort((x, y) => String(y.lastAt || '').localeCompare(String(x.lastAt || '')))
      .slice(0, limit || 6);
  }

  function activityDays(count) {
    const n = count || 14;
    const activeSet = new Set(read(DAYS_KEY, []));
    const v = visits();
    const r = results();
    const dLogs = decisions();
    const gList = glossary();
    const visitCounts = {};
    const quizCounts = {};
    const decisionCounts = {};
    const termCounts = {};

    Object.values(v).forEach((iso) => {
      const k = String(iso).slice(0, 10);
      visitCounts[k] = (visitCounts[k] || 0) + 1;
    });
    Object.values(r).forEach((entry) => {
      if (!entry || !entry.at) return;
      const k = String(entry.at).slice(0, 10);
      quizCounts[k] = (quizCounts[k] || 0) + 1;
    });
    dLogs.forEach((entry) => {
      if (!entry || !entry.at) return;
      const k = String(entry.at).slice(0, 10);
      decisionCounts[k] = (decisionCounts[k] || 0) + 1;
    });
    gList.forEach((entry) => {
      if (!entry || !entry.at) return;
      const k = String(entry.at).slice(0, 10);
      termCounts[k] = (termCounts[k] || 0) + 1;
    });

    const out = [];
    const today = new Date();
    for (let i = n - 1; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = dayKey(d);
      const vc = visitCounts[key] || 0;
      const qc = quizCounts[key] || 0;
      const dc = decisionCounts[key] || 0;
      const tc = termCounts[key] || 0;
      const score = vc + qc * 2 + dc + tc;
      const active = activeSet.has(key) || score > 0;
      const level = !active ? 0 : score >= 4 ? 3 : score >= 2 ? 2 : 1;
      out.push({
        key,
        active,
        visits: vc,
        quizzes: qc,
        decisions: dc,
        terms: tc,
        score,
        level,
        weekday: d.getDay(),
        label: d.toLocaleDateString('ar-EG', { weekday: 'short', day: 'numeric', month: 'short' })
      });
    }
    return out;
  }

  function domainStats() {
    const map = new Map();
    const v = visits();
    const r = results();
    const nb = notebookAll();
    const mistakesByUnit = {};
    nb.forEach((e) => {
      mistakesByUnit[e.unitId] = (mistakesByUnit[e.unitId] || 0) + 1;
    });

    (window.BOOKS || []).forEach((b) => {
      const dom = b.domain || 'عام';
      if (!map.has(dom)) {
        map.set(dom, { domain: dom, books: 0, units: 0, started: 0, completed: 0, mistakes: 0, correct: 0, answered: 0 });
      }
      const d = map.get(dom);
      d.books += 1;
      b.parts.forEach((p) => {
        p.units.forEach((u) => {
          if (typeof u !== 'object') return;
          d.units += 1;
          if (v[u.id] || r[u.id]) d.started += 1;
          if (r[u.id]) {
            d.completed += 1;
            d.correct += r[u.id].correct || 0;
            d.answered += r[u.id].answered || 0;
          }
          d.mistakes += mistakesByUnit[u.id] || 0;
        });
      });
    });

    return Array.from(map.values()).map((d) => ({
      ...d,
      pct: d.units ? Math.round((d.completed / d.units) * 100) : 0,
      accuracy: d.answered ? Math.round((d.correct / d.answered) * 100) : null
    }));
  }

  /* مؤشرات الأداء الخمسة — مستندة حصراً إلى بيانات حقيقية مع التمييز الصريح بين المقاس وغير المقاس */
  function performanceDimensions() {
    const r = results();
    const units = allUnits();
    const gList = glossary();
    const byBook = {
      semantic: ['basics', 'between', 'critical', 'advanced'],
      lexical: ['basics', 'between', 'elimam', 'yule', 'advanced'],
      grammatical: ['murphy', 'communicate', 'rapid', 'contrastive', 'abdulraof'],
      stylistic: ['ghazala', 'landers', 'oldman', 'return', 'balagha', 'elimam'],
      terminological: ['legalterms', 'legalguide', 'media', 'map', 'advanced']
    };

    const meta = [
      { key: 'semantic', label: 'الدقة الدلالية', en: 'Semantic Accuracy', goal: 'نقل المعنى المقصود وسياق الخطاب دون تشويه حرفي' },
      { key: 'lexical', label: 'الضبط المعجمي', en: 'Lexical Precision', goal: 'اختيار المتلازمات اللفظية وتجنب الأصدقاء الزائفين' },
      { key: 'grammatical', label: 'الوعي النحوي', en: 'Grammatical Awareness', goal: 'ضبط الزمن والمبني للمجهول والانتقالات النحوية بين اللغتين' },
      { key: 'stylistic', label: 'الجودة الأسلوبية', en: 'Stylistic Quality', goal: 'حفظ الإيقاع والنبرة والصورة البلاغية في الصياغة العربية' },
      { key: 'terminological', label: 'الاتساق المصطلحي', en: 'Terminology Consistency', goal: 'تثبيت المقابل المتخصص والالتزام به عبر النص' }
    ];

    return meta.map((dim) => {
      const bookIds = byBook[dim.key];
      const dimUnits = units.filter((u) => bookIds.includes(u.bookId));
      let completed = 0;
      let correct = 0;
      let answered = 0;

      dimUnits.forEach((u) => {
        const res = r[u.id];
        if (res) {
          completed += 1;
          correct += res.correct || 0;
          answered += res.answered || 0;
        }
      });

      const savedTerms = dim.key === 'terminological' ? gList.length : 0;
      const measured = answered > 0;
      const accuracy = measured ? Math.round((correct / answered) * 100) : null;

      return {
        ...dim,
        totalUnits: dimUnits.length,
        completedUnits: completed,
        correct,
        answered,
        savedTerms,
        measured,
        accuracy
      };
    });
  }

  /* رؤى التعلّم المشتقة من التاريخ الفعلي للمتعلم */
  function learningInsights() {
    const S = stats();
    const doms = domainStats();
    const activeDoms = doms.filter((d) => d.answered > 0);
    const nb = notebookAll();
    const resolved = resolvedErrors();
    const resolvedCount = nb.filter((e) => resolved[errorEntryId(e)]).length;
    const decs = decisions();
    const days7 = activityDays(7);
    const active7 = days7.filter((d) => d.active).length;

    const insights = [];

    if (S.started === 0 && S.completed === 0) {
      insights.push({
        label: 'بداية المسار',
        text: 'لم تفتح وحدة بعد؛ ابدأ بالوحدة المقترحة في الأعلى لتتشكّل خريطة أدائك تلقائياً.'
      });
      return insights;
    }

    if (activeDoms.length) {
      const top = [...activeDoms].sort((a, b) => (b.accuracy - a.accuracy) || (b.completed - a.completed))[0];
      insights.push({
        label: 'أعلى مجال قياساً',
        text: `أداؤك الأعلى في «${top.domain}» بدقة ${arNum(top.accuracy)}٪ عبر ${arNum(top.completed)} وحدة مكتملة.`
      });
    } else {
      insights.push({
        label: 'قياس الدقة',
        text: `فتحت ${arNum(S.started)} وحدة؛ أكمل اختبار وحدة واحدة لتبدأ قراءة الدقة الدلالية والنحوية.`
      });
    }

    insights.push({
      label: 'إيقاع الأسبوع',
      text: active7
        ? `تدرّبت في ${arNum(active7)} من آخر ٧ أيام${S.bestStreak > 1 ? ` · أطول سلسلة متواصلة: ${arNum(S.bestStreak)} أيام` : ''}.`
        : 'لا نشاط مسجّل في الأيام السبعة الأخيرة؛ جلسة واحدة اليوم تُحيي إيقاعك.'
    });

    if (nb.length) {
      insights.push({
        label: 'مختبر الأخطاء',
        text: resolvedCount
          ? `عالجت ${arNum(resolvedCount)} من أصل ${arNum(nb.length)} خطأ مسجّل في دفترك.`
          : `لديك ${arNum(nb.length)} خطأ مسجّل بانتظار المراجعة وتأكيد الاستيعاب.`
      });
    } else if (decs.length) {
      insights.push({
        label: 'سجل القرارات',
        text: `وثّقت ${arNum(decs.length)} قراراً ترجمياً في بوصلة القرار حتى الآن.`
      });
    }

    return insights;
  }

  function weakAreas() {
    const nb = notebookAll();
    const r = results();
    const resolved = resolvedErrors();
    const byUnit = new Map();

    nb.forEach((e) => {
      if (resolved[errorEntryId(e)]) return;
      if (!byUnit.has(e.unitId)) byUnit.set(e.unitId, { unitId: e.unitId, mistakes: 0, quiz: r[e.unitId] || null });
      byUnit.get(e.unitId).mistakes += 1;
    });

    Object.keys(r).forEach((uid) => {
      const res = r[uid];
      if (res && res.answered > 0 && res.correct < res.answered) {
        if (!byUnit.has(uid)) byUnit.set(uid, { unitId: uid, mistakes: 0, quiz: res });
      }
    });

    return Array.from(byUnit.values())
      .map((item) => {
        const u = unitById(item.unitId);
        const acc = item.quiz && item.quiz.answered ? Math.round((item.quiz.correct / item.quiz.answered) * 100) : null;
        return {
          ...item,
          unit: u,
          accuracy: acc
        };
      })
      .filter((item) => item.unit)
      .sort((a, b) => (b.mistakes - a.mistakes) || ((a.accuracy ?? 100) - (b.accuracy ?? 100)));
  }

  /* القاموس وحالات مراجعته */
  function glossary() { return read(GLOSSARY_KEY, []); }
  function glossaryReviewMap() { return read(GLOSSARY_REV_KEY, {}); }

  function termKey(t) {
    return String(t.en || '').toLowerCase() + '::' + String(t.ar || '');
  }

  function getTermStatus(t) {
    const map = glossaryReviewMap();
    return map[termKey(t)] || map[t.at] || 'new';
  }

  function setTermStatus(t, status) {
    const map = glossaryReviewMap();
    map[termKey(t)] = status;
    write(GLOSSARY_REV_KEY, map);
    return status;
  }

  function addTerm(t) {
    const list = glossary();
    const dup = list.findIndex((x) => x.en.toLowerCase() === t.en.toLowerCase() && x.ar === t.ar);
    const entry = {
      en: t.en.trim(),
      ar: t.ar.trim(),
      note: (t.note || '').trim(),
      bookId: t.bookId || '',
      unitId: t.unitId || '',
      category: (t.category || '').trim(),
      at: new Date().toISOString()
    };
    if (!entry.category && entry.bookId) {
      const b = (window.BOOKS || []).find((x) => x.id === entry.bookId);
      if (b && b.domain) entry.category = b.domain;
    }
    if (dup > -1) {
      list[dup] = { ...list[dup], ...entry };
      write(GLOSSARY_KEY, list);
      return { added: false };
    }
    list.unshift(entry);
    write(GLOSSARY_KEY, list);
    return { added: true };
  }

  function removeTerm(at) {
    write(GLOSSARY_KEY, glossary().filter((x) => x.at !== at));
  }

  /* دفتر الأخطاء + التصنيف القائم على الشواهد + حالة الاستيعاب */
  function notebookAll() {
    const out = [];
    let keys = [];
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k.startsWith(NOTEBOOK_PREFIX)) keys.push(k);
      }
    } catch (e) {
      keys = [];
    }
    keys.forEach((k) => {
      const id = k.slice(NOTEBOOK_PREFIX.length);
      read(k, []).forEach((e) => {
        out.push({ ...e, unitId: id, storeKey: k });
      });
    });
    return out.sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
  }

  function removeNotebookEntry(storeKey, at) {
    const list = read(storeKey, []).filter((x) => x.at !== at);
    write(storeKey, list);
  }

  function errorEntryId(e) {
    return `${e.unitId}::${e.at || ''}::${(e.q || '').slice(0, 32)}`;
  }

  function resolvedErrors() { return read(ERR_RESOLVED_KEY, {}); }

  function toggleErrorResolved(entry) {
    const map = resolvedErrors();
    const id = errorEntryId(entry);
    if (map[id]) delete map[id];
    else map[id] = new Date().toISOString();
    write(ERR_RESOLVED_KEY, map);
    return !!map[id];
  }

  function errorMeta() { return read(ERR_META_KEY, {}); }

  function setErrorCategory(entry, category) {
    const map = errorMeta();
    const id = errorEntryId(entry);
    if (!category || category === 'auto') delete map[id];
    else map[id] = category;
    write(ERR_META_KEY, map);
  }

  const ERROR_CATEGORIES = [
    { key: 'semantic', label: 'خطأ دلالي' },
    { key: 'lexical', label: 'خطأ معجمي' },
    { key: 'grammatical', label: 'خطأ نحوي' },
    { key: 'stylistic', label: 'خطأ أسلوبي' },
    { key: 'cultural', label: 'خطأ ثقافي' },
    { key: 'terminological', label: 'خطأ مصطلحي' },
    { key: 'unclassified', label: 'غير مصنّف' }
  ];

  /* تصنيف قائم على شواهد نصية ومنهجية صريحة فقط — وإلا يعيد «غير مصنّف» */
  function classifyError(entry) {
    const manual = errorMeta()[errorEntryId(entry)];
    if (manual) {
      const found = ERROR_CATEGORIES.find((c) => c.key === manual);
      if (found) return { ...found, source: 'manual' };
    }

    const u = entry.unitId ? unitById(entry.unitId) : null;
    const text = `${entry.q || ''} ${entry.chosen || ''} ${entry.right || ''} ${entry.why || ''}`;

    if (/(مصطلح|المقابل القانوني|المصطلح المستقر|العقد|الوكالة|breach|termination)/i.test(text) || (u && u.bookId === 'legalterms')) {
      return { key: 'terminological', label: 'خطأ مصطلحي', source: 'evidence' };
    }
    if (/(ثقاف|توطين|تغريب|عَلَم|كنية|إحالة ثقافية)/i.test(text)) {
      return { key: 'cultural', label: 'خطأ ثقافي', source: 'evidence' };
    }
    if (/(نحو|الزمن|الماضي|المضارع|المبني للمجهول|الشرط|الإحالة|الضمير|حرف جر|ترتيب الجملة)/i.test(text) || (u && (u.domain === 'قواعد' || u.domain === 'نحو تقابلي'))) {
      return { key: 'grammatical', label: 'خطأ نحوي', source: 'evidence' };
    }
    if (/(أسلوب|إيقاع|استعارة|تشبيه|كناية|مجاز|سجل|نبرة|صوت الراوي|بلاغ)/i.test(text) || (u && (u.domain === 'بلاغة' || u.domain === 'ترجمة أدبية'))) {
      return { key: 'stylistic', label: 'خطأ أسلوبي', source: 'evidence' };
    }
    if (/(تلازم|شريك الكلمة|معجم|أصدقاء زائفون|مرادف|تعدد المعنى|اصطلاح)/i.test(text)) {
      return { key: 'lexical', label: 'خطأ معجمي', source: 'evidence' };
    }
    if (/(دلال|معنى|حرفية|تواصلي|سياق|القصد)/i.test(text)) {
      return { key: 'semantic', label: 'خطأ دلالي', source: 'evidence' };
    }

    return { key: 'unclassified', label: 'غير مصنّف', source: 'none' };
  }

  /* سجل قرارات بوصلة القرار الترجمي */
  function decisions() { return read(DECISIONS_KEY, []); }

  function saveDecision(dec) {
    const list = decisions();
    const entry = {
      id: dec.id || ('dec-' + Date.now()),
      unitId: dec.unitId || '',
      bookId: dec.bookId || '',
      source: String(dec.source || '').trim(),
      problem: String(dec.problem || '').trim(),
      strategy: String(dec.strategy || '').trim(),
      chosen: String(dec.chosen || '').trim(),
      note: String(dec.note || '').trim(),
      at: new Date().toISOString()
    };
    const idx = list.findIndex((x) => x.unitId === entry.unitId && x.source === entry.source);
    if (idx > -1) list[idx] = entry;
    else list.unshift(entry);
    write(DECISIONS_KEY, list.slice(0, 120));
    touchDay();
    return entry;
  }

  function removeDecision(id) {
    write(DECISIONS_KEY, decisions().filter((d) => d.id !== id));
  }

  /* تحدي اليوم — اختيار وحدة حقيقية من المنصة وتذكر حالة إنجازها */
  function dailyChallengeMeta() {
    const today = dayKey(new Date());
    const stored = read(DAILY_KEY, null);
    const units = allUnits();
    if (!units.length) return null;

    if (stored && stored.date === today && unitById(stored.unitId)) {
      return stored;
    }

    /* اختيار متوازن يربط تاريخ اليوم مع وحدات الكتاب المتاح */
    const seed = Number(today.replace(/-/g, '')) || 1;
    const next = nextUnit();
    let picked = units[seed % units.length];
    if (next) {
      const sameBook = units.filter((u) => u.bookId === next.bookId);
      if (sameBook.length) picked = sameBook[seed % sameBook.length];
    }

    const fresh = { date: today, unitId: picked.id, done: false };
    write(DAILY_KEY, fresh);
    return fresh;
  }

  function markDailyDone(unitId) {
    const today = dayKey(new Date());
    write(DAILY_KEY, { date: today, unitId, done: true, at: new Date().toISOString() });
    touchDay();
  }

  /* مسودات وتاريخ تطور مرسم الترجمة */
  function studioDraft(unitId) {
    return read(STUDIO_PREFIX + unitId, { translation: '', notes: '', activePara: 0, dir: 'rtl' });
  }

  function saveStudioDraft(unitId, data) {
    write(STUDIO_PREFIX + unitId, { ...data, updatedAt: new Date().toISOString() });
  }

  function studioRevisions(unitId, sentIdx) {
    const all = read(STUDIO_REV_KEY, []);
    return all.filter((rev) => {
      if (unitId && rev.unitId !== unitId) return false;
      if (typeof sentIdx === 'number' && rev.sentIdx !== sentIdx) return false;
      return true;
    });
  }

  function saveStudioRevision(rev) {
    const all = read(STUDIO_REV_KEY, []);
    const sameSent = all.filter((x) => x.unitId === rev.unitId && x.sentIdx === rev.sentIdx);
    const versionNum = sameSent.length + 1;
    const entry = {
      id: 'rev-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      unitId: rev.unitId || '',
      sentIdx: typeof rev.sentIdx === 'number' ? rev.sentIdx : 0,
      sourceEn: String(rev.sourceEn || '').trim(),
      translation: String(rev.translation || '').trim(),
      rationale: String(rev.rationale || '').trim(),
      termsUsed: Array.isArray(rev.termsUsed) ? rev.termsUsed : [],
      strategy: String(rev.strategy || '').trim(),
      versionNum,
      at: new Date().toISOString()
    };
    all.unshift(entry);
    write(STUDIO_REV_KEY, all.slice(0, 260));
    touchDay();
    return { entry, versionNum };
  }

  function removeStudioRevision(id) {
    write(STUDIO_REV_KEY, read(STUDIO_REV_KEY, []).filter((x) => x.id !== id));
  }

  /* محرك مقارنة الكلمات (LCS Diff) لتتبع تطور الترجمة */
  function computeWordDiff(prevText, nextText) {
    const a = String(prevText || '').trim().split(/\s+/).filter(Boolean);
    const b = String(nextText || '').trim().split(/\s+/).filter(Boolean);
    const m = a.length;
    const n = b.length;
    if (!m && !n) return [];
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i -= 1) {
      for (let j = n - 1; j >= 0; j -= 1) {
        if (a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
        else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const tokens = [];
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (a[i] === b[j]) {
        tokens.push({ type: 'same', text: a[i] });
        i += 1;
        j += 1;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        tokens.push({ type: 'del', text: a[i] });
        i += 1;
      } else {
        tokens.push({ type: 'add', text: b[j] });
        j += 1;
      }
    }
    while (i < m) { tokens.push({ type: 'del', text: a[i] }); i += 1; }
    while (j < n) { tokens.push({ type: 'add', text: b[j] }); j += 1; }
    return tokens;
  }

  /* غرفة القراءة: الإشارات المرجعية والحواشي والتظليل الشخصي */
  function bookmarks(unitId) {
    const all = read(BOOKMARKS_KEY, []);
    return unitId ? all.filter((b) => b.unitId === unitId) : all;
  }

  function isBookmarked(unitId, sectionIdx) {
    return bookmarks(unitId).some((b) => b.sectionIdx === sectionIdx);
  }

  function toggleBookmark(bm) {
    const all = read(BOOKMARKS_KEY, []);
    const idx = all.findIndex((b) => b.unitId === bm.unitId && b.sectionIdx === bm.sectionIdx);
    if (idx > -1) {
      all.splice(idx, 1);
      write(BOOKMARKS_KEY, all);
      return { saved: false };
    }
    all.unshift({
      id: 'bm-' + Date.now(),
      unitId: bm.unitId || '',
      sectionIdx: typeof bm.sectionIdx === 'number' ? bm.sectionIdx : 0,
      sectionTitle: String(bm.sectionTitle || '').trim(),
      snippet: String(bm.snippet || '').trim(),
      at: new Date().toISOString()
    });
    write(BOOKMARKS_KEY, all.slice(0, 180));
    touchDay();
    return { saved: true };
  }

  function annotations(unitId) {
    const all = read(ANNOTATIONS_KEY, []);
    return unitId ? all.filter((a) => a.unitId === unitId) : all;
  }

  function addAnnotation(ann) {
    const all = read(ANNOTATIONS_KEY, []);
    const entry = {
      id: 'ann-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      unitId: ann.unitId || '',
      sectionIdx: typeof ann.sectionIdx === 'number' ? ann.sectionIdx : 0,
      sectionTitle: String(ann.sectionTitle || '').trim(),
      quote: String(ann.quote || '').trim(),
      note: String(ann.note || '').trim(),
      tag: String(ann.tag || 'ملاحظة قراءة').trim(),
      at: new Date().toISOString()
    };
    all.unshift(entry);
    write(ANNOTATIONS_KEY, all.slice(0, 240));
    touchDay();
    return entry;
  }

  function removeAnnotation(id) {
    write(ANNOTATIONS_KEY, read(ANNOTATIONS_KEY, []).filter((a) => a.id !== id));
  }

  /* كوكبة المعرفة: بناء شبكة العلاقات الحقيقية من الكتب والمناهج وبيانات المتعلّم */
  function buildKnowledgeGraph() {
    const books = window.BOOKS || [];
    const methods = window.BOOK_METHODS || {};
    const r = results();
    const gList = glossary();
    const dList = decisions();
    const nbList = notebookAll();
    const bmList = bookmarks();
    const annList = annotations();
    const revList = studioRevisions();

    const CONCEPTS = [
      { id: 'c-literal-comm', label: 'الحرفية والتواصلية', en: 'Literal & Communicative', rx: /(حرفية|تواصلية|دلالية|إعادة الصياغة|التكيّف|التكافؤ)/i },
      { id: 'c-syntax-shifts', label: 'الانتقالات والنحو التقابلي', en: 'Shifts & Contrastive Syntax', rx: /(انتقالات|نحو|تقابلي|قواعد|الجملة|الزمن|المبني للمجهول|ضمائر|حذف|إضافة)/i },
      { id: 'c-style-rhetoric', label: 'الأسلوب والصورة البلاغية', en: 'Stylistics & Rhetoric', rx: /(أسلوب|بلاغة|استعارة|تشبيه|كناية|مجاز|أدبية|إيقاع|سرد|شعر|حوار|راوي)/i },
      { id: 'c-term-register', label: 'المصطلح والسجل المتخصص', en: 'Terminology & Register', rx: /(مصطلح|قانون|عقد|وثائق|إعلام|عنوان|خبر|سجل|تلازم|معجم|أصدقاء زائفون)/i },
      { id: 'c-theory-research', label: 'النظرية ومنهج البحث', en: 'Theory & Research', rx: /(نظرية|سكوبوس|أمانة|توطين|تغريب|بحث|مدوّنات|تحليل الخطاب|الولاء)/i },
      { id: 'c-phonetics-sound', label: 'الصوتيات والنبر والإيقاع', en: 'Phonetics & Prosody', rx: /(صوت|فونيم|مورفيم|نبر|تنغيم|نطق|مخرج|صامت|صوائت|نسخ صوتي)/i }
    ];

    const domains = Array.from(new Set(books.map((b) => b.domain).filter(Boolean)));
    const edges = [];
    const conceptBooks = new Map(CONCEPTS.map((c) => [c.id, []]));

    const bookNodes = books.map((b) => {
      const m = methods[b.id] || null;
      const units = [];
      b.parts.forEach((p) => {
        p.units.forEach((u) => {
          if (typeof u === 'object') units.push({ ...u, chapter: p.title });
        });
      });

      const bookHay = [b.title, b.domain, b.blurb, m ? m.tag : '', m ? m.approach : '', m ? m.focus : ''].join(' ');
      const st = bookStats(b.id);
      const bookUnitIds = new Set(units.map((u) => u.id));

      const termsCount = gList.filter((t) => t.bookId === b.id || bookUnitIds.has(t.unitId)).length;
      const decsCount = dList.filter((d) => d.bookId === b.id || bookUnitIds.has(d.unitId)).length;
      const errCount = nbList.filter((e) => bookUnitIds.has(e.unitId)).length;
      const bmCount = bmList.filter((bm) => bookUnitIds.has(bm.unitId)).length;
      const annCount = annList.filter((an) => bookUnitIds.has(an.unitId)).length;
      const revCount = revList.filter((rv) => bookUnitIds.has(rv.unitId)).length;

      edges.push({
        from: 'dom:' + b.domain,
        to: 'book:' + b.id,
        kind: 'domain',
        reason: `الميدان المعرفي: ${b.domain}`
      });

      CONCEPTS.forEach((c) => {
        const matchedUnits = units.filter((u) => c.rx.test(`${u.title} ${u.chapter}`));
        if (matchedUnits.length > 0 || c.rx.test(bookHay)) {
          conceptBooks.get(c.id).push({
            book: b,
            matchedUnits: matchedUnits.slice(0, 6)
          });
          edges.push({
            from: 'book:' + b.id,
            to: 'concept:' + c.id,
            kind: 'concept',
            matchedUnits: matchedUnits.map((u) => u.id),
            reason: matchedUnits.length
              ? `يرد في ${arNum(matchedUnits.length)} من دروس الكتاب`
              : `وارد في منهج «${b.title}»`
          });
        }
      });

      return {
        nodeId: 'book:' + b.id,
        type: 'book',
        id: b.id,
        title: b.title,
        en: b.en || '',
        author: b.author || '',
        year: b.year || '',
        domain: b.domain || '',
        methodTag: m ? m.tag : '',
        methodApproach: m ? m.approach : '',
        units,
        stats: st,
        learner: { termsCount, decsCount, errCount, bmCount, annCount, revCount }
      };
    });

    const domainNodes = domains.map((dom) => {
      const members = bookNodes.filter((bn) => bn.domain === dom);
      return {
        nodeId: 'dom:' + dom,
        type: 'domain',
        id: dom,
        title: dom,
        bookCount: members.length,
        unitCount: members.reduce((n, m) => n + m.units.length, 0),
        doneCount: members.reduce((n, m) => n + m.stats.done, 0)
      };
    });

    const conceptNodes = CONCEPTS.map((c) => {
      const refs = conceptBooks.get(c.id) || [];
      return {
        nodeId: 'concept:' + c.id,
        type: 'concept',
        id: c.id,
        title: c.label,
        en: c.en,
        refs
      };
    });

    return {
      domains: domainNodes,
      books: bookNodes,
      concepts: conceptNodes,
      edges,
      summary: {
        books: books.length,
        units: allUnits().length,
        completed: Object.keys(r).length,
        terms: gList.length,
        decisions: dList.length,
        annotations: annList.length + bmList.length
      }
    };
  }

  /* الهوية */
  function name() { return read(NAME_KEY, ''); }
  function setName(n) {
    write(NAME_KEY, String(n || '').trim());
  }

  /* التفضيلات الموحدة ومختبر الطباعة العربية (السمة، الخط، السطر، العرض، الأرقام، العرض الثنائي، الكثافة، الحركة، ثلاثي الأبعاد) */
  const DEFAULT_PREFS = {
    themeMode: 'light',         /* 'light' | 'dark' | 'reading' | 'system' */
    fontSize: 'md',             /* 'sm' | 'md' | 'lg' | 'xl' */
    lineHeight: 'editorial',    /* 'tight' | 'editorial' | 'spacious' */
    readingWidth: 'standard',   /* 'narrow' | 'standard' | 'wide' */
    numerals: 'arabic',         /* 'arabic' | 'latin' */
    bilingualLayout: 'stacked', /* 'stacked' | 'parallel' */
    density: 'balanced',        /* 'airy' | 'balanced' | 'compact' */
    motion: 'system',           /* 'system' | 'reduced' | 'static' */
    experience3d: 'on'          /* 'on' | 'off' */
  };

  function resolveTheme(mode) {
    if (mode === 'light') return 'light';
    if (mode === 'reading') return 'reading';
    if (mode === 'dark') return 'dark';
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  }

  function prefs() {
    const saved = read(PREFS_KEY, null);
    let legacyTheme = 'light';
    try {
      const raw = localStorage.getItem(THEME_KEY);
      if (raw === 'dark' || raw === 'reading' || raw === 'light') legacyTheme = raw;
    } catch (e) { /* تجاهل */ }
    if (!saved) return { ...DEFAULT_PREFS, themeMode: legacyTheme };
    return { ...DEFAULT_PREFS, ...saved };
  }

  const NUM_ORIG_TEXT = typeof WeakMap === 'function' ? new WeakMap() : null;
  function shouldSkipNumeralNode(parent) {
    let cur = parent;
    while (cur && cur.nodeType === 1) {
      const tag = String(cur.tagName || '').toUpperCase();
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'CODE' || tag === 'PRE') return true;
      if (typeof cur.hasAttribute === 'function' && cur.hasAttribute('data-numerals-ignore')) return true;
      if (typeof cur.getAttribute === 'function' && cur.getAttribute('contenteditable') === 'true') return true;
      cur = cur.parentNode;
    }
    return false;
  }

  function syncPageNumerals(numeralsMode, rootEl) {
    if (typeof document === 'undefined' || typeof document.createTreeWalker !== 'function') return;
    if (typeof NodeFilter === 'undefined') return;
    const target = rootEl || document.body;
    if (!target) return;
    const mode = numeralsMode || (prefs() && prefs().numerals) || 'arabic';
    const toLatin = mode === 'latin';
    const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentNode;
      if (!parent || shouldSkipNumeralNode(parent)) continue;
      const cur = node.nodeValue || '';
      if (toLatin) {
        if (/[\u0660-\u0669]/.test(cur)) {
          if (NUM_ORIG_TEXT && !NUM_ORIG_TEXT.has(node)) NUM_ORIG_TEXT.set(node, cur);
          node.nodeValue = cur.replace(/[\u0660-\u0669]/g, (ch) => String(AR_DIGITS.indexOf(ch)));
        }
      } else if (NUM_ORIG_TEXT && NUM_ORIG_TEXT.has(node)) {
        node.nodeValue = NUM_ORIG_TEXT.get(node);
      }
    }
  }

  function applyPrefs(p) {
    const cfg = p || prefs();
    const resolved = resolveTheme(cfg.themeMode);
    const root = document.documentElement;
    root.setAttribute('data-theme', (resolved === 'light' || resolved === 'reading') ? resolved : 'dark');

    root.setAttribute('data-font', cfg.fontSize || 'md');
    root.setAttribute('data-leading', cfg.lineHeight || 'editorial');
    root.setAttribute('data-width', cfg.readingWidth || 'standard');
    root.setAttribute('data-numerals', cfg.numerals || 'arabic');
    root.setAttribute('data-bilingual', cfg.bilingualLayout || 'stacked');
    root.setAttribute('data-density', cfg.density || 'balanced');
    root.setAttribute('data-3d', cfg.experience3d === 'off' ? 'off' : 'on');
    if (cfg.motion === 'reduced' || cfg.motion === 'static') root.setAttribute('data-motion', cfg.motion);
    else root.removeAttribute('data-motion');

    try {
      localStorage.setItem(THEME_KEY, resolved);
      localStorage.setItem(V5_THEME_KEY, resolved);
      localStorage.setItem(V5_MOTION_KEY, cfg.motion || 'system');
      localStorage.setItem(V5_PREFS_KEY, JSON.stringify({
        themeMode: cfg.themeMode,
        motion: cfg.motion,
        experience3d: cfg.experience3d === 'off' ? 'off' : 'on'
      }));
    } catch (e) { /* تجاهل */ }
    window.dispatchEvent(new CustomEvent('turjuman:theme', { detail: resolved }));
    window.dispatchEvent(new CustomEvent('turjuman:prefs', { detail: cfg }));
    syncPageNumerals(cfg.numerals || 'arabic');
    return cfg;
  }

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('DOMContentLoaded', () => {
      syncPageNumerals(prefs().numerals || 'arabic');
      setTimeout(() => syncPageNumerals(prefs().numerals || 'arabic'), 60);
    });
  }

  function setPrefs(patch) {
    const next = { ...prefs(), ...patch };
    write(PREFS_KEY, next);
    return applyPrefs(next);
  }

  function theme() {
    return resolveTheme(prefs().themeMode);
  }

  function setTheme(t) {
    const mode = (t === 'light' || t === 'reading' || t === 'system') ? t : 'dark';
    setPrefs({ themeMode: mode });
    return resolveTheme(mode);
  }

  function toggleTheme() {
    const next = theme() === 'dark' ? 'light' : 'dark';
    setPrefs({ themeMode: next });
    return next;
  }

  function isSidebarCollapsed() {
    try { return localStorage.getItem(SIDEBAR_KEY) === '1'; } catch (e) { return false; }
  }

  function setSidebarCollapsed(collapsed) {
    document.documentElement.classList.toggle('sidebar-collapsed', !!collapsed);
    try { localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0'); } catch (e) { /* تجاهل */ }
  }

  function libraryView() {
    try {
      const val = localStorage.getItem(LIB_VIEW_KEY);
      if (val === 'catalogue' || val === 'constellation' || val === 'shelf') return val;
      return 'editorial';
    } catch (e) {
      return 'editorial';
    }
  }

  function setLibraryView(v) {
    const safe = (v === 'catalogue' || v === 'constellation' || v === 'shelf') ? v : 'editorial';
    try { localStorage.setItem(LIB_VIEW_KEY, safe); } catch (e) { /* تجاهل */ }
  }

  /* استمع لتغيّر سمة النظام إذا اختار المستخدم «تلقائي» */
  try {
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (prefs().themeMode === 'system') applyPrefs(prefs());
      });
    }
  } catch (e) { /* تجاهل */ }

  /* تطبيق التفضيلات فور التحميل */
  applyPrefs(prefs());

  /* ---------- تخزين وتحليل V4 للمختبر اللغوي ومحترف المترجم ---------- */
  function savedCollocations() {
    return read(COLLOCATIONS_KEY, []);
  }

  function toggleSavedCollocation(item) {
    const all = savedCollocations();
    const id = item && item.id ? String(item.id) : (String(item.en || '').trim().toLowerCase() + '::' + String(item.ar || '').trim());
    const idx = all.findIndex((x) => x.id === id);
    if (idx > -1) {
      all.splice(idx, 1);
      write(COLLOCATIONS_KEY, all);
      return { saved: false, items: all };
    }
    all.unshift({
      id,
      en: String(item.en || '').trim(),
      ar: String(item.ar || '').trim(),
      trap: String(item.trap || '').trim(),
      kind: String(item.kind || '').trim(),
      note: String(item.note || '').trim(),
      unitId: String(item.unitId || '').trim(),
      bookTitle: String(item.bookTitle || '').trim(),
      at: new Date().toISOString()
    });
    write(COLLOCATIONS_KEY, all.slice(0, 200));
    touchDay();
    return { saved: true, items: all };
  }

  function savedCorpusExamples() {
    return read(CORPUS_SAVED_KEY, []);
  }

  function toggleSavedCorpusExample(item) {
    const all = savedCorpusExamples();
    const id = String(item && item.id ? item.id : '');
    if (!id) return { saved: false, items: all };
    const idx = all.findIndex((x) => x.id === id);
    if (idx > -1) {
      all.splice(idx, 1);
      write(CORPUS_SAVED_KEY, all);
      return { saved: false, items: all };
    }
    all.unshift({
      id,
      u: item.u || '',
      b: item.b || '',
      d: item.d || '',
      ut: item.ut || '',
      bt: item.bt || '',
      en: item.en || '',
      lit: item.lit || '',
      ar: item.ar || '',
      why: item.why || '',
      at: new Date().toISOString()
    });
    write(CORPUS_SAVED_KEY, all.slice(0, 220));
    touchDay();
    return { saved: true, items: all };
  }

  function scenarioRuns() {
    return read(SCENARIOS_KEY, []);
  }

  function saveScenarioRun(run) {
    const all = scenarioRuns();
    const entry = {
      id: run.id || ('scen-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)),
      scenarioId: run.scenarioId || '',
      title: String(run.title || '').trim(),
      domain: String(run.domain || '').trim(),
      unitId: String(run.unitId || '').trim(),
      sourceText: String(run.sourceText || '').trim(),
      choices: Array.isArray(run.choices) ? run.choices : [],
      optimalCount: Number(run.optimalCount) || 0,
      totalStages: Number(run.totalStages) || 0,
      finalDraft: String(run.finalDraft || '').trim(),
      justification: String(run.justification || '').trim(),
      at: new Date().toISOString()
    };
    all.unshift(entry);
    write(SCENARIOS_KEY, all.slice(0, 80));
    touchDay();
    return entry;
  }

  function removeScenarioRun(id) {
    write(SCENARIOS_KEY, scenarioRuns().filter((x) => x.id !== id));
  }

  function portfolioItems() {
    return read(PORTFOLIO_KEY, []);
  }

  function savePortfolioItem(item) {
    const all = portfolioItems();
    const id = item.id || ('pf-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6));
    const idx = all.findIndex((x) => x.id === id);
    const entry = {
      id,
      title: String(item.title || 'دراسة حالة ترجمية').trim(),
      domain: String(item.domain || 'ترجمة').trim(),
      unitId: String(item.unitId || '').trim(),
      sourceText: String(item.sourceText || '').trim(),
      drafts: Array.isArray(item.drafts) ? item.drafts : [],
      finalText: String(item.finalText || '').trim(),
      decisions: Array.isArray(item.decisions) ? item.decisions : [],
      reflection: String(item.reflection || '').trim(),
      createdAt: (idx > -1 && all[idx].createdAt) ? all[idx].createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    if (idx > -1) all[idx] = entry;
    else all.unshift(entry);
    write(PORTFOLIO_KEY, all.slice(0, 120));
    touchDay();
    return entry;
  }

  function removePortfolioItem(id) {
    write(PORTFOLIO_KEY, portfolioItems().filter((x) => x.id !== id));
  }

  function qaStates() {
    return read(QA_KEY, {});
  }

  function saveQaState(entryId, stateObj) {
    const all = qaStates();
    all[entryId] = {
      ...(all[entryId] || {}),
      ...stateObj,
      updatedAt: new Date().toISOString()
    };
    write(QA_KEY, all);
    touchDay();
    return all[entryId];
  }

  function qualityRubrics() {
    return read(RUBRICS_KEY, []);
  }

  function saveQualityRubric(rubricObj) {
    const all = qualityRubrics();
    const id = rubricObj.id || ('rub-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6));
    const idx = all.findIndex((x) => x.id === id);
    const entry = {
      id,
      workTitle: String(rubricObj.workTitle || 'تقييم عمل ترجمي').trim(),
      unitId: String(rubricObj.unitId || '').trim(),
      portfolioId: String(rubricObj.portfolioId || '').trim(),
      sourceKind: String(rubricObj.sourceKind || 'تقييم معياري موثّق').trim(),
      scores: rubricObj.scores && typeof rubricObj.scores === 'object' ? rubricObj.scores : {},
      notes: String(rubricObj.notes || '').trim(),
      at: new Date().toISOString()
    };
    if (idx > -1) all[idx] = entry;
    else all.unshift(entry);
    write(RUBRICS_KEY, all.slice(0, 100));
    touchDay();
    return entry;
  }

  function removeQualityRubric(id) {
    write(RUBRICS_KEY, qualityRubrics().filter((x) => x.id !== id));
  }

  /* تحليل فروق نصية وبنيوية حتمي (يُميّز صراحةً عن الأخطاء الدلالية المحققة) */
  function analyzeSemanticDiff(sourceEn, draftA, draftB) {
    const a = String(draftA || '').trim();
    const b = String(draftB || '').trim();
    const tokens = computeWordDiff(a, b);
    const added = tokens.filter((t) => t.type === 'add');
    const removed = tokens.filter((t) => t.type === 'del');

    /* تجميع الفروق المتجاورة لإبراز التعبيرات المعدّلة (delete + insert متتالية) */
    const spans = [];
    for (let i = 0; i < tokens.length; i += 1) {
      const cur = tokens[i];
      if (cur.type === 'del') {
        const dels = [];
        const adds = [];
        while (i < tokens.length && tokens[i].type === 'del') { dels.push(tokens[i].text); i += 1; }
        while (i < tokens.length && tokens[i].type === 'add') { adds.push(tokens[i].text); i += 1; }
        i -= 1;
        if (dels.length && adds.length) {
          spans.push({ kind: 'modified', from: dels.join(' '), to: adds.join(' ') });
        } else {
          spans.push({ kind: 'removed', from: dels.join(' '), to: '' });
        }
      } else if (cur.type === 'add') {
        const adds = [];
        while (i < tokens.length && tokens[i].type === 'add') { adds.push(tokens[i].text); i += 1; }
        i -= 1;
        spans.push({ kind: 'added', from: '', to: adds.join(' ') });
      }
    }

    const structural = [];
    const meaningShifts = [];

    const sentSplit = (txt) => txt.split(/[.!؟?؛]+/).map((s) => s.trim()).filter(Boolean);
    const sentA = sentSplit(a).length;
    const sentB = sentSplit(b).length;
    if (a && b && sentA !== sentB) {
      structural.push(`تغيّر عدد الجمل من ${arNum(sentA)} إلى ${arNum(sentB)} (إعادة تقسيم أو وصل تركيبي).`);
    }

    const startsPassiveA = /^(تمّ|تم|جرى|أُجري|يُعد|يُذكر|اعتُقل|قُدّم)/.test(a);
    const startsPassiveB = /^(تمّ|تم|جرى|أُجري|يُعد|يُذكر|اعتُقل|قُدّم)/.test(b);
    if (startsPassiveA !== startsPassiveB) {
      structural.push(startsPassiveB
        ? 'تحوّل المطلع نحو المبني للمجهول أو الصيغة الإجرائية («تمّ/جرى»).'
        : 'خروج المطلع من صيغة المجهول/«تمّ» إلى فعل مبني للمعلوم أو صيغة مباشرة.');
    }

    const negRe = /(?:^|\s)(?:لا|لم|لن|ليس|ليست|غير|دون|بلا|قط|أبداً)(?=\s|$)/g;
    const negA = (a.match(negRe) || []).length;
    const negB = (b.match(negRe) || []).length;
    if (negA !== negB) {
      meaningShifts.push('رُصد اختلاف في أدوات النفي والاستثناء بين الصياغتين — راجع اتساق الإثبات والنفي مع الأصل.');
    }

    const modRe = /(?:يلتزم|يجب|ينبغي|يُحظر|يجوز|لا يجوز|قد|ربما|سوف|سيـ?)/g;
    const modA = (a.match(modRe) || []).join('، ');
    const modB = (b.match(modRe) || []).join('، ');
    if (modA !== modB) {
      meaningShifts.push(`تبدّلت صيغة الوجوب أو الاحتمال (${modA || 'دون أداة إلزام'} ← ${modB || 'دون أداة إلزام'})، ما قد يغيّر قوة الالتزام أو التوقّع.`);
    }

    const numsSrc = (String(sourceEn || '').match(/\d+(?:[.,]\d+)?/g) || []);
    const arToLat = (s) => s.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
    const numsB = (arToLat(b).match(/\d+(?:[.,]\d+)?/g) || []);
    if (numsSrc.length && numsSrc.some((n) => !numsB.includes(n))) {
      meaningShifts.push('يحتوي النص المصدر على أرقام لا تظهر مطابقةً حرفياً في الصياغة الثانية — تحقّق من نقل الأعداد أو كتابتها بالحروف.');
    }

    if (a && b && Math.abs(b.length - a.length) / Math.max(1, a.length) >= 0.35) {
      structural.push(b.length > a.length
        ? 'توسّع حجم الصياغة بنسبة ملحوظة (قد يعكس إضافة توضيحية أو إطناباً).'
        : 'انكماش حجم الصياغة بنسبة ملحوظة (قد يعكس إيجازاً أو حذفاً).'
      );
    }

    return {
      tokens,
      spans,
      addedCount: added.length,
      removedCount: removed.length,
      modifiedCount: spans.filter((s) => s.kind === 'modified').length,
      structural,
      meaningShifts
    };
  }

  const PROGRESS_PREFIX = 'mutarjim.progress.';
  const BACKUP_KEYS = [
    VISITS_KEY, QUIZ_KEY, PCT_KEY, DAYS_KEY, GLOSSARY_KEY, NAME_KEY,
    PREFS_KEY, DECISIONS_KEY, GLOSSARY_REV_KEY, ERR_RESOLVED_KEY, ERR_META_KEY,
    DAILY_KEY, BOOKMARKS_KEY, ANNOTATIONS_KEY, STUDIO_REV_KEY,
    COLLOCATIONS_KEY, CORPUS_SAVED_KEY, SCENARIOS_KEY, PORTFOLIO_KEY, QA_KEY, RUBRICS_KEY,
    V5_THEME_KEY, V5_MOTION_KEY, V5_PREFS_KEY, V5_WORKSPACE_KEY, V5_READING_MODE_KEY, V5_A11Y_KEY
  ];

  function isPrefixedBackupKey(k) {
    return (
      k.indexOf(NOTEBOOK_PREFIX) === 0 ||
      k.indexOf(STUDIO_PREFIX) === 0 ||
      k.indexOf(PRACTICE_PREFIX) === 0 ||
      k.indexOf(PROGRESS_PREFIX) === 0
    );
  }

  function exportBackup() {
    const data = { app: 'turjuman', version: 1, exportedAt: new Date().toISOString(), data: {} };
    BACKUP_KEYS.forEach((k) => {
      const raw = localStorage.getItem(k);
      if (raw !== null) {
        try { data.data[k] = JSON.parse(raw); } catch (e) { data.data[k] = raw; }
      }
    });
    const keys = [];
    if (typeof localStorage.length === 'number' && typeof localStorage.key === 'function') {
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k !== null) keys.push(k);
      }
    } else {
      Object.keys(localStorage).forEach((k) => keys.push(k));
    }
    keys.forEach((k) => {
      if (isPrefixedBackupKey(k)) {
        try { data.data[k] = JSON.parse(localStorage.getItem(k)); } catch (e) { /* تجاهل البيانات التالفة */ }
      }
    });
    return data;
  }

  function importBackup(payload) {
    if (!payload || payload.app !== 'turjuman' || typeof payload.data !== 'object' || !payload.data) {
      return { ok: false };
    }
    Object.keys(payload.data).forEach((k) => {
      if (BACKUP_KEYS.indexOf(k) > -1 || isPrefixedBackupKey(k)) {
        try { localStorage.setItem(k, JSON.stringify(payload.data[k])); } catch (e) { /* تجاهل */ }
      }
    });
    applyPrefs(prefs());
    return { ok: true };
  }

  window.PF = {
    arNum, esc, read, write,
    allUnits, unitById, unitState, unitPct, bookStats, recentBooks, openedBooks,
    activityDays, domainStats, weakAreas, performanceDimensions, learningInsights,
    visits, results, markVisit, touchDay, streak, longestStreak, setPct, saveQuiz, stats, nextUnit,
    glossary, addTerm, removeTerm, getTermStatus, setTermStatus,
    notebookAll, removeNotebookEntry, errorEntryId, resolvedErrors, toggleErrorResolved,
    ERROR_CATEGORIES, classifyError, setErrorCategory,
    decisions, saveDecision, removeDecision,
    dailyChallengeMeta, markDailyDone,
    studioDraft, saveStudioDraft, studioRevisions, saveStudioRevision, removeStudioRevision, computeWordDiff,
    bookmarks, isBookmarked, toggleBookmark, annotations, addAnnotation, removeAnnotation,
    buildKnowledgeGraph,
    savedCollocations, toggleSavedCollocation,
    savedCorpusExamples, toggleSavedCorpusExample,
    scenarioRuns, saveScenarioRun, removeScenarioRun,
    portfolioItems, savePortfolioItem, removePortfolioItem,
    qaStates, saveQaState,
    qualityRubrics, saveQualityRubric, removeQualityRubric,
    analyzeSemanticDiff,
    name, setName,
    prefs, setPrefs, applyPrefs, syncPageNumerals, theme, setTheme, toggleTheme,
    isSidebarCollapsed, setSidebarCollapsed,
    libraryView, setLibraryView,
    exportBackup, importBackup
  };
}());
