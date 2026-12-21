/**
 * TURJUMAN OMEGA — Bounded Curriculum-Aware Manuscript Adapter
 * Connects the existing 3-spread Three.js Living Manuscript to real local
 * curriculum state (PF.nextUnit, BOOK_METHODS, live daily challenge item,
 * and verified learner counters) without loading all 672 units or exposing
 * private learner drafts.
 */
import { SPREAD_CONTENT } from './book-textures.js';

function num(n) {
  if (typeof window !== 'undefined' && window.PF && typeof window.PF.arNum === 'function') {
    return window.PF.arNum(n);
  }
  return String(n);
}

function padFolio(n, arabic) {
  const s = n < 10 ? `0${n}` : String(n);
  return arabic ? num(s) : s;
}

function splitWordsToLines(text, maxChars, maxLines) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const words = clean.split(' ');
  const lines = [];
  let cur = '';

  for (const w of words) {
    const candidate = cur ? `${cur} ${w}` : w;
    if (candidate.length <= maxChars) {
      cur = candidate;
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);

  // If truncated, append ellipsis cleanly on last line
  const joined = lines.join(' ');
  if (joined.length < clean.length && lines.length > 0) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] = last.length > maxChars - 1
      ? `${last.slice(0, Math.max(4, maxChars - 1)).trim()}…`
      : `${last}…`;
  }
  return lines;
}

function buildNextUnitSpread() {
  const PF = typeof window !== 'undefined' ? window.PF : null;
  if (!PF || typeof PF.nextUnit !== 'function') return { ...SPREAD_CONTENT[0], isLive: false };

  const next = PF.nextUnit();
  if (!next) return { ...SPREAD_CONTENT[0], isLive: false };

  const pct = typeof PF.unitPct === 'function' ? PF.unitPct(next.id) : 0;
  const method = (typeof window !== 'undefined' && window.BOOK_METHODS && window.BOOK_METHODS[next.bookId]) || null;
  const domainText = next.domain ? `المجال: ${next.domain}` : 'وحدة تفاعلية متكاملة';
  const progressLine = pct > 0
    ? `نسبة القراءة الحالية: ${num(pct)}٪`
    : 'وحدة جاهزة للاستكشاف الآن.';

  const chapterLine = next.chapter
    ? (String(next.chapter).trim().startsWith('الفصل') ? next.chapter : `الفصل: ${next.chapter}`)
    : domainText;
  const rightLines = [
    chapterLine,
    method && method.tag ? `منهج المرجع: ${method.tag}` : domainText,
    progressLine,
    'اقرأ النص في سياقه الكلّي،',
    'ثم حرّر قرارك الترجمي.'
  ].slice(0, 5);

  const bookEn = (PF.bookById && PF.bookById(next.bookId) && PF.bookById(next.bookId).en) || 'Active Curriculum Folio';
  const leftLines = [
    ...splitWordsToLines(bookEn, 28, 2),
    `Unit ${next.num < 10 ? '0' + next.num : next.num} · ${next.domain || 'Translation'}`,
    pct > 0 ? `Reading progress: ${pct}%` : 'Ready to open & annotate.',
    'Compare sense, tone, and form.'
  ].slice(0, 5);

  return {
    isLive: true,
    right: {
      title: next.title,
      subtitle: next.bookTitle || 'الوحدة الحالية',
      folio: padFolio(1, true),
      lines: rightLines
    },
    left: {
      title: method && method.en ? method.en : 'Active Study Unit',
      subtitle: `CURRICULUM · UNIT ${next.num < 10 ? '0' + next.num : next.num}`,
      folio: padFolio(2, false),
      lines: leftLines
    },
    meta: {
      kind: 'unit',
      index: 0,
      label: 'الوحدة الحالية',
      title: next.title,
      subtitle: `${next.bookTitle || ''}${next.chapter ? ' · ' + next.chapter : ''}`,
      primaryAction: {
        label: pct > 0 ? 'أكمل الدرس ←' : 'افتح الوحدة ←',
        href: `unit.html?u=${encodeURIComponent(next.id)}`
      },
      secondaryAction: next.bookId
        ? { label: 'فهرس الكتاب', href: `book.html?b=${encodeURIComponent(next.bookId)}` }
        : null
    }
  };
}

function buildDailySpread(dailyPayload) {
  if (!dailyPayload || !dailyPayload.unitMeta || !dailyPayload.item) {
    return {
      ...SPREAD_CONTENT[1],
      isLive: false,
      meta: {
        kind: 'editorial',
        index: 1,
        label: 'مقتطف منهجي',
        title: SPREAD_CONTENT[1].right.title,
        subtitle: SPREAD_CONTENT[1].right.subtitle,
        primaryAction: { label: 'جرّب الترجمة', scrollTo: 'dailyChallengeCard', focusId: 'dailyDraft' },
        secondaryAction: { label: 'تصفّح المكتبة ←', href: 'library.html' }
      }
    };
  }

  const { unitMeta, item, revealed } = dailyPayload;
  const enLines = splitWordsToLines(item.en || '', 30, 5);
  const arPromptLines = revealed && item.comm
    ? splitWordsToLines(item.comm, 30, 4).concat('تم كشف التحليل الكامل أسفله.')
    : [
        'جملة حيّة من منهج اليوم:',
        'اقرأ النص الإنجليزي مقابلاً،',
        'وجرّب صياغتك في البطاقة',
        'قبل كشف المعالجة التواصلية',
        'ومبررات الاختيار الدلالي.'
      ];

  return {
    isLive: true,
    right: {
      title: 'تحدّي اليوم',
      subtitle: unitMeta.bookTitle || 'مقتطف اليوم الترجمي',
      folio: padFolio(3, true),
      lines: arPromptLines.slice(0, 5)
    },
    left: {
      title: 'Daily Specimen',
      subtitle: revealed ? 'ANALYSIS REVEALED · II' : 'PARALLEL PROMPT · II',
      folio: padFolio(4, false),
      lines: enLines.length ? enLines : SPREAD_CONTENT[1].left.lines
    },
    meta: {
      kind: 'daily',
      index: 1,
      label: 'تحدّي اليوم الترجمي',
      title: unitMeta.title || 'تحدّي اليوم',
      subtitle: unitMeta.bookTitle || '',
      primaryAction: { label: 'جرّب الترجمة', scrollTo: 'dailyChallengeCard', focusId: 'dailyDraft' },
      secondaryAction: { label: 'الدرس الكامل ←', href: `unit.html?u=${encodeURIComponent(unitMeta.id)}` }
    }
  };
}

function buildManifestoSpread() {
  const PF = typeof window !== 'undefined' ? window.PF : null;
  if (!PF || typeof PF.stats !== 'function') {
    return {
      ...SPREAD_CONTENT[2],
      isLive: false,
      meta: {
        kind: 'glossary',
        index: 2,
        label: 'الذاكرة المصطلحية',
        title: SPREAD_CONTENT[2].right.title,
        subtitle: SPREAD_CONTENT[2].right.subtitle,
        primaryAction: { label: 'افتح قاموسي ←', href: 'glossary.html' },
        secondaryAction: { label: 'مرصد التقدّم', href: 'progress.html' }
      }
    };
  }

  const S = PF.stats();
  const gCount = typeof PF.glossary === 'function' ? PF.glossary().length : 0;
  const nbCount = typeof PF.notebookAll === 'function' ? PF.notebookAll().length : 0;

  return {
    isLive: true,
    right: {
      title: 'ذاكرة المترجم',
      subtitle: 'سجلّك المعرفي الحيّ',
      folio: padFolio(5, true),
      lines: [
        `الوحدات المكتملة: ${num(S.completed)} من ${num(S.units)}`,
        `المصطلحات المحفوظة: ${num(gCount)}`,
        `ملاحظات المراجعة: ${num(nbCount)}`,
        S.answered > 0 ? `دقة الاختبارات: ${num(S.accuracy)}٪` : 'لم تُسجّل اختبارات بعد.',
        'كل قرار توثّقه يبني أسلوبك.'
      ]
    },
    left: {
      title: 'Terminology Memory',
      subtitle: 'LIVE ATELIER LEDGER · III',
      folio: padFolio(6, false),
      lines: [
        `Completed units: ${S.completed} / ${S.units}`,
        `Saved glossary terms: ${gCount}`,
        `Error notebook items: ${nbCount}`,
        S.answered > 0 ? `Quiz accuracy: ${S.accuracy}%` : 'No quiz attempts yet.',
        'Precision grows with review.'
      ]
    },
    meta: {
      kind: 'ledger',
      index: 2,
      label: 'سجلّك المعرفي',
      title: 'ذاكرة المترجم',
      subtitle: `${num(gCount)} مصطلح · ${num(S.completed)} وحدة مكتملة`,
      primaryAction: { label: 'افتح قاموسي ←', href: 'glossary.html' },
      secondaryAction: { label: 'مختبر الأخطاء', href: 'notebook.html' }
    }
  };
}

export function buildManuscriptSpreads(options = {}) {
  const s0 = buildNextUnitSpread();
  const s1 = buildDailySpread(options.dailyPayload || null);
  const s2 = buildManifestoSpread();
  const spreads = [s0, s1, s2];
  const hasLive = Boolean(s0.isLive || s1.isLive);
  return {
    spreads,
    contentMode: hasLive ? 'live-curriculum' : 'editorial-fallback'
  };
}
