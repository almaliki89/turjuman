/* طبقة المنصة المشتركة: التخزين، الإحصاءات، القاموس، دفتر الأخطاء، السمة، التخصيص */
(function () {
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const arNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[d]);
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

  /* مفاتيح V2 متوافقة مع النسخ الاحتياطي وقابلة للتوسعة */
  const PREFS_KEY = 'mutarjim.prefs.v2';
  const DECISIONS_KEY = 'mutarjim.decisions.v2';
  const GLOSSARY_REV_KEY = 'mutarjim.glossaryReview.v2';
  const ERR_RESOLVED_KEY = 'mutarjim.resolvedErrors.v2';
  const ERR_META_KEY = 'mutarjim.errorMeta.v2';
  const DAILY_KEY = 'mutarjim.dailyChallenge.v2';
  const LIB_VIEW_KEY = 'mutarjim.libraryView.v2';
  const STUDIO_PREFIX = 'mutarjim.studio.';
  const PRACTICE_PREFIX = 'mutarjim.practice.';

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
        if (x.lastAt && y.lastAt) return y.lastAt.localeCompare(x.lastAt);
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
      .sort((x, y) => y.lastAt.localeCompare(x.lastAt))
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

  /* مسودات مرسم الترجمة */
  function studioDraft(unitId) {
    return read(STUDIO_PREFIX + unitId, { translation: '', notes: '', activePara: 0, dir: 'rtl' });
  }

  function saveStudioDraft(unitId, data) {
    write(STUDIO_PREFIX + unitId, { ...data, updatedAt: new Date().toISOString() });
  }

  /* الهوية */
  function name() { return read(NAME_KEY, ''); }
  function setName(n) {
    write(NAME_KEY, String(n || '').trim());
  }

  /* التفضيلات الموحدة (السمة، الخط، عرض القراءة، الكثافة، الحركة) */
  const DEFAULT_PREFS = {
    themeMode: 'light', /* 'light' | 'dark' | 'system' */
    fontSize: 'md',     /* 'sm' | 'md' | 'lg' | 'xl' */
    readingWidth: 'standard', /* 'narrow' | 'standard' | 'wide' */
    density: 'balanced',      /* 'airy' | 'balanced' | 'compact' */
    motion: 'system'          /* 'system' | 'reduced' */
  };

  function resolveTheme(mode) {
    if (mode === 'dark') return 'dark';
    if (mode === 'light') return 'light';
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  }

  function prefs() {
    const saved = read(PREFS_KEY, null);
    let legacyTheme = 'light';
    try { legacyTheme = localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (e) { /* تجاهل */ }
    if (!saved) return { ...DEFAULT_PREFS, themeMode: legacyTheme };
    return { ...DEFAULT_PREFS, ...saved };
  }

  function applyPrefs(p) {
    const cfg = p || prefs();
    const resolved = resolveTheme(cfg.themeMode);
    const root = document.documentElement;
    if (resolved === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');

    root.setAttribute('data-font', cfg.fontSize || 'md');
    root.setAttribute('data-width', cfg.readingWidth || 'standard');
    root.setAttribute('data-density', cfg.density || 'balanced');
    if (cfg.motion === 'reduced') root.setAttribute('data-motion', 'reduced');
    else root.removeAttribute('data-motion');

    try { localStorage.setItem(THEME_KEY, resolved); } catch (e) { /* تجاهل */ }
    window.dispatchEvent(new CustomEvent('turjuman:theme', { detail: resolved }));
    window.dispatchEvent(new CustomEvent('turjuman:prefs', { detail: cfg }));
    return cfg;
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
    const mode = t === 'dark' ? 'dark' : (t === 'system' ? 'system' : 'light');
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
    try { return localStorage.getItem(LIB_VIEW_KEY) === 'catalogue' ? 'catalogue' : 'editorial'; } catch (e) { return 'editorial'; }
  }

  function setLibraryView(v) {
    try { localStorage.setItem(LIB_VIEW_KEY, v === 'catalogue' ? 'catalogue' : 'editorial'); } catch (e) { /* تجاهل */ }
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

  const BACKUP_KEYS = [
    VISITS_KEY, QUIZ_KEY, PCT_KEY, DAYS_KEY, GLOSSARY_KEY, NAME_KEY,
    PREFS_KEY, DECISIONS_KEY, GLOSSARY_REV_KEY, ERR_RESOLVED_KEY, ERR_META_KEY, DAILY_KEY
  ];

  function exportBackup() {
    const data = { app: 'turjuman', version: 1, exportedAt: new Date().toISOString(), data: {} };
    BACKUP_KEYS.forEach((k) => {
      const raw = localStorage.getItem(k);
      if (raw !== null) data.data[k] = JSON.parse(raw);
    });
    Object.keys(localStorage).forEach((k) => {
      if (k.indexOf(NOTEBOOK_PREFIX) === 0 || k.indexOf(STUDIO_PREFIX) === 0 || k.indexOf(PRACTICE_PREFIX) === 0) {
        data.data[k] = JSON.parse(localStorage.getItem(k));
      }
    });
    return data;
  }

  function importBackup(payload) {
    if (!payload || payload.app !== 'turjuman' || typeof payload.data !== 'object' || !payload.data) {
      return { ok: false };
    }
    Object.keys(payload.data).forEach((k) => {
      if (
        BACKUP_KEYS.indexOf(k) > -1 ||
        k.indexOf(NOTEBOOK_PREFIX) === 0 ||
        k.indexOf(STUDIO_PREFIX) === 0 ||
        k.indexOf(PRACTICE_PREFIX) === 0
      ) {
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
    studioDraft, saveStudioDraft,
    name, setName,
    prefs, setPrefs, applyPrefs, theme, setTheme, toggleTheme,
    isSidebarCollapsed, setSidebarCollapsed,
    libraryView, setLibraryView,
    exportBackup, importBackup
  };
}());
