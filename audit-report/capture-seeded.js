const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { startEphemeralTestServer } = require('../tests/test-server.js');

const OUT = path.join(__dirname, 'screenshots');

function dayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${da}`;
}

function realSeed(theme = 'dark', exp3d = 'off') {
  const now = Date.now();
  const daysAgo = (n) => now - n * 86400000;
  const days = [];
  for (let i = 0; i < 9; i++) days.push(dayKey(new Date(daysAgo(i))));
  return {
    'mutarjim.theme.v5': theme,
    'mutarjim.prefs.v2': JSON.stringify({
      themeMode: theme, fontSize: 'md', lineHeight: 'editorial',
      readingWidth: 'standard', numerals: 'arabic', bilingualLayout: 'stacked',
      density: 'balanced', motion: 'static', experience3d: exp3d
    }),
    'mutarjim.name': 'مصطفى المالكي',
    'mutarjim.dailyChallenge.v2': JSON.stringify({ date: dayKey(), unitId: 'basics-01', done: false }),
    'mutarjim.visits': JSON.stringify({
      'basics-01': daysAgo(1), 'basics-02': daysAgo(2), 'basics-03': daysAgo(0),
      'between-01': daysAgo(4), 'legalterms-01': daysAgo(5), 'oldman-01': daysAgo(3)
    }),
    'mutarjim.quizResults': JSON.stringify({
      'basics-01': { score: 4, total: 5, best: 4, at: daysAgo(1) },
      'basics-02': { score: 5, total: 5, best: 5, at: daysAgo(2) },
      'between-01': { score: 3, total: 5, best: 3, at: daysAgo(4) },
      'legalterms-01': { score: 4, total: 5, best: 4, at: daysAgo(5) }
    }),
    'mutarjim.days': JSON.stringify(days),
    'mutarjim.glossary': JSON.stringify([
      { en: 'consideration', ar: 'عِوَض / مقابل تعاقدي', note: 'في العقود الإنجليزية لا يعني «مراعاة»', cat: 'ترجمة قانونية', bookId: 'legalterms', unitId: 'legalterms-01', at: daysAgo(1) },
      { en: 'collocation', ar: 'تلازم لفظي', note: 'اقتران اعتيادي بين كلمتين أو أكثر', cat: 'لسانيات', bookId: 'basics', unitId: 'basics-12', at: daysAgo(2) },
      { en: 'sitting duck', ar: 'هدف سهل مكشوف', note: 'اصطلاح لا يُنقل حرفياً', cat: 'ترجمة', bookId: 'basics', unitId: 'basics-02', at: daysAgo(0) },
      { en: 'register', ar: 'سجل / مستوى لغوي', note: 'يتحدد بالمقام والجمهور والوسيط', cat: 'ترجمة إعلامية', bookId: 'media', unitId: 'media-01', at: daysAgo(3) }
    ]),
    'mutarjim.notebook.basics-02': JSON.stringify([
      { q: 'ما الترجمة الأدق لعبارة Don’t beat about the bush؟', chosen: 'لا تضرب حول الشجيرة', right: 'لا تلفّ وتدور', why: 'اصطلاح يُنقل بمكافئ وظيفي لا حرفي.', at: daysAgo(1) },
      { q: 'كيف نترجم pass a law؟', chosen: 'يمرر قانوناً', right: 'يصدر / يسنّ قانوناً', why: 'التلازم الفعلي العربي هو أصدر أو سنّ.', at: daysAgo(4) }
    ]),
    'mutarjim.notebook.legalterms-01': JSON.stringify([
      { q: 'في عقد تجاري، ماذا تعني consideration؟', chosen: 'مراعاة', right: 'مقابل / عِوَض تعاقدي', why: 'مصطلح قانوني مقيّد بالسجل.', at: daysAgo(2) }
    ]),
    'mutarjim.decisions.v2': JSON.stringify([
      { unitId: 'basics-01', title: 'الحرفي أم التواصلي؟', strategy: 'تواصلية', note: 'حافظنا على أثر التعبير المجازي للقارئ العربي.', at: daysAgo(1) }
    ])
  };
}

(async () => {
  const srvInfo = await startEphemeralTestServer(path.join(__dirname, '..'));
  const exec = '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';
  const browser = await chromium.launch({
    executablePath: fs.existsSync(exec) ? exec : undefined,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript((map) => {
      for (const [k, v] of Object.entries(map)) localStorage.setItem(k, v);
    }, realSeed('dark', 'off'));
    const shots = [
      ['/index.html', '40_home_populated_dark_1440.png', false],
      ['/index.html', '40b_home_populated_dark_1440_full.png', true],
      ['/progress.html', '41_progress_populated_dark_1440.png', true],
      ['/glossary.html', '42_glossary_populated_dark_1440.png', false],
      ['/glossary.html?tab=memory', '42b_glossary_memory_populated_dark_1440.png', false],
      ['/notebook.html', '43_notebook_populated_dark_1440.png', false],
      ['/library.html?view=constellation', '44_constellation_populated_dark_1440.png', false],
    ];
    for (const [u, f, full] of shots) {
      const p = await ctx.newPage();
      await p.goto(srvInfo.url + u, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await p.evaluate(() => document.fonts.ready);
      if (u.includes('constellation')) {
        await p.locator('.const-svg').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await p.locator('.const-svg').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' })).catch(() => {});
      }
      await p.waitForTimeout(250);
      await p.screenshot({ path: path.join(OUT, f), fullPage: full });
      await p.close();
    }
    await ctx.close();
    console.log('Captured populated verification shots:', shots.length);
  } finally {
    await browser.close();
    await new Promise((r) => srvInfo.srv.close(r));
  }
})();
