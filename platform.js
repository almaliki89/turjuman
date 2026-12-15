/* طبقة المنصة المشتركة: التخزين، الإحصاءات، القاموس، دفتر الأخطاء */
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
      streak: streak()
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
    const done = units.filter((u) => r[u.id]).length;
    return { total: units.length, done, pct: units.length ? Math.round((done / units.length) * 100) : 0 };
  }

  function glossary() { return read(GLOSSARY_KEY, []); }

  function addTerm(t) {
    const list = glossary();
    const dup = list.findIndex((x) => x.en.toLowerCase() === t.en.toLowerCase() && x.ar === t.ar);
    const entry = {
      en: t.en.trim(),
      ar: t.ar.trim(),
      note: (t.note || '').trim(),
      bookId: t.bookId || '',
      unitId: t.unitId || '',
      at: new Date().toISOString()
    };
    if (dup > -1) {
      list[dup] = entry;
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

  function name() { return read(NAME_KEY, ''); }
  function setName(n) {
    write(NAME_KEY, String(n || '').trim());
  }

  const BACKUP_KEYS = [VISITS_KEY, QUIZ_KEY, PCT_KEY, DAYS_KEY, GLOSSARY_KEY, NAME_KEY];

  function exportBackup() {
    const data = { app: 'turjuman', version: 1, exportedAt: new Date().toISOString(), data: {} };
    BACKUP_KEYS.forEach((k) => {
      const raw = localStorage.getItem(k);
      if (raw !== null) data.data[k] = JSON.parse(raw);
    });
    Object.keys(localStorage).forEach((k) => {
      if (k.indexOf(NOTEBOOK_PREFIX) === 0) data.data[k] = JSON.parse(localStorage.getItem(k));
    });
    return data;
  }

  function importBackup(payload) {
    if (!payload || payload.app !== 'turjuman' || typeof payload.data !== 'object' || !payload.data) {
      return { ok: false };
    }
    Object.keys(payload.data).forEach((k) => {
      if (BACKUP_KEYS.indexOf(k) > -1 || k.indexOf(NOTEBOOK_PREFIX) === 0) {
        try { localStorage.setItem(k, JSON.stringify(payload.data[k])); } catch (e) { /* تجاهل */ }
      }
    });
    return { ok: true };
  }

  window.PF = {
    arNum, esc, read, write,
    allUnits, unitById, unitState, unitPct, bookStats,
    visits, results, markVisit, touchDay, streak, setPct, saveQuiz, stats, nextUnit,
    glossary, addTerm, removeTerm,
    notebookAll, removeNotebookEntry,
    name, setName,
    exportBackup, importBackup
  };
}());
