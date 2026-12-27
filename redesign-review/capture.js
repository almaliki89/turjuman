const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { startEphemeralTestServer } = require('../tests/test-server.js');

const OUT = path.join(__dirname, 'screenshots');
fs.mkdirSync(OUT, { recursive: true });

function execPath() {
  const candidates = [
    '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
    '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

function dayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${da}`;
}

function buildSeed(theme = 'dark') {
  const now = Date.now();
  const isoDaysAgo = (n) => new Date(now - n * 86400000).toISOString();
  const days = [];
  for (let i = 0; i < 9; i++) days.push(dayKey(new Date(now - i * 86400000)));
  return {
    'mutarjim.theme.v5': theme,
    'mutarjim.prefs.v2': JSON.stringify({
      themeMode: theme, fontSize: 'md', lineHeight: 'editorial',
      readingWidth: 'standard', numerals: 'arabic', bilingualLayout: 'stacked',
      density: 'balanced', motion: 'static', experience3d: 'off'
    }),
    'mutarjim.name': 'مصطفى المالكي',
    'mutarjim.dailyChallenge.v2': JSON.stringify({ date: dayKey(), unitId: 'basics-01', done: false }),
    'mutarjim.visits': JSON.stringify({
      'basics-01': isoDaysAgo(1), 'basics-02': isoDaysAgo(2), 'basics-03': isoDaysAgo(0),
      'between-01': isoDaysAgo(4), 'legalterms-01': isoDaysAgo(5), 'oldman-01': isoDaysAgo(3)
    }),
    'mutarjim.quizResults': JSON.stringify({
      'basics-01': { score: 4, total: 5, best: 4, at: isoDaysAgo(1) },
      'basics-02': { score: 5, total: 5, best: 5, at: isoDaysAgo(2) },
      'between-01': { score: 3, total: 5, best: 3, at: isoDaysAgo(4) },
      'legalterms-01': { score: 4, total: 5, best: 4, at: isoDaysAgo(5) }
    }),
    'mutarjim.days': JSON.stringify(days),
    'mutarjim.glossary': JSON.stringify([
      { en: 'consideration', ar: 'عِوَض / مقابل تعاقدي', note: 'في العقود الإنجليزية لا يعني «مراعاة»', category: 'ترجمة قانونية', bookId: 'legalterms', unitId: 'legalterms-01', status: 'mastered', at: isoDaysAgo(1) },
      { en: 'collocation', ar: 'تلازم لفظي', note: 'اقتران اعتيادي بين كلمتين أو أكثر', category: 'لسانيات', bookId: 'basics', unitId: 'basics-12', status: 'learning', at: isoDaysAgo(2) },
      { en: 'sitting duck', ar: 'هدف سهل مكشوف', note: 'اصطلاح لا يُنقل حرفياً', category: 'ترجمة', bookId: 'basics', unitId: 'basics-02', status: 'new', at: isoDaysAgo(0) },
      { en: 'register', ar: 'سجل / مستوى لغوي', note: 'يتحدد بالمقام والجمهور والوسيط', category: 'ترجمة إعلامية', bookId: 'media', unitId: 'media-01', status: 'learning', at: isoDaysAgo(3) }
    ]),
    'mutarjim.notebook.basics-02': JSON.stringify([
      { q: 'ما الترجمة الأدق لعبارة Don’t beat about the bush؟', chosen: 'لا تضرب حول الشجيرة', right: 'لا تلفّ وتدور', why: 'اصطلاح يُنقل بمكافئ وظيفي لا حرفي.', at: isoDaysAgo(1) },
      { q: 'كيف نترجم pass a law؟', chosen: 'يمرر قانوناً', right: 'يصدر / يسنّ قانوناً', why: 'التلازم الفعلي العربي هو أصدر أو سنّ.', at: isoDaysAgo(4) }
    ]),
    'mutarjim.notebook.legalterms-01': JSON.stringify([
      { q: 'في عقد تجاري، ماذا تعني consideration؟', chosen: 'مراعاة', right: 'مقابل / عِوَض تعاقدي', why: 'مصطلح قانوني مقيّد بالسجل.', at: isoDaysAgo(2) }
    ]),
    'mutarjim.decisions.v2': JSON.stringify([
      { id: 'dec-1', unitId: 'basics-01', source: 'He kicked the bucket.', chosen: 'التكافؤ الوظيفي: انتقل إلى جوار ربه', strategy: 'تواصلية', note: 'حافظنا على أثر التعبير المجازي للقارئ العربي.', at: isoDaysAgo(1) }
    ])
  };
}

function buildZeroSeed(theme = 'dark') {
  return {
    'mutarjim.theme.v5': theme,
    'mutarjim.prefs.v2': JSON.stringify({
      themeMode: theme, fontSize: 'md', lineHeight: 'editorial',
      readingWidth: 'standard', numerals: 'arabic', bilingualLayout: 'stacked',
      density: 'balanced', motion: 'static', experience3d: 'off'
    }),
    'mutarjim.dailyChallenge.v2': JSON.stringify({ date: dayKey(), unitId: 'basics-01', done: false })
  };
}

async function seedContext(ctx, entries) {
  await ctx.addInitScript((map) => {
    for (const [k, v] of Object.entries(map)) {
      if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
    }
  }, entries);
}

async function collectMetrics(page, label) {
  return page.evaluate((lbl) => {
    const doc = document.documentElement;
    const body = document.body;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const overflowX = Math.max(0, doc.scrollWidth - vw);
    const h1 = document.querySelector('h1');
    const h1Style = h1 ? getComputedStyle(h1) : null;
    const bodyStyle = getComputedStyle(body);
    return {
      label: lbl,
      url: location.pathname + location.search,
      viewport: `${vw}x${vh}`,
      theme: doc.getAttribute('data-theme'),
      scrollHeight: doc.scrollHeight,
      overflowX,
      bodyFontSize: bodyStyle.fontSize,
      h1FontSize: h1Style ? h1Style.fontSize : null,
      h1Top: h1 ? Math.round(h1.getBoundingClientRect().top) : null
    };
  }, label);
}

async function waitStable(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await page.waitForTimeout(220);
}

(async () => {
  const srvInfo = await startEphemeralTestServer(path.join(__dirname, '..'));
  const baseUrl = srvInfo.url;
  const metrics = [];
  const consoleErrors = [];
  const failedReqs = [];

  const browser = await chromium.launch({
    executablePath: execPath(),
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  async function shoot(ctx, urlPath, file, opts = {}) {
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push({ file, text: m.text().slice(0, 140) }); });
    page.on('pageerror', (e) => consoleErrors.push({ file, text: String(e).slice(0, 140) }));
    page.on('response', (r) => { if (r.status() >= 400) failedReqs.push({ file, url: r.url(), status: r.status() }); });
    await page.goto(baseUrl + urlPath, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await waitStable(page);
    if (opts.setup) {
      await opts.setup(page);
      await waitStable(page);
    }
    const m = await collectMetrics(page, file);
    metrics.push(m);
    await page.screenshot({ path: path.join(OUT, file), fullPage: !!opts.fullPage });
    await page.close();
  }

  try {
    // 1. Desktop 1440 Dark (Seeded)
    const d1440 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await seedContext(d1440, buildSeed('dark'));
    await shoot(d1440, '/index.html', '01_home_dark_1440.png');
    await shoot(d1440, '/index.html', '01b_home_dark_1440_full.png', { fullPage: true });
    await shoot(d1440, '/library.html', '02_library_editorial_dark_1440.png');
    await shoot(d1440, '/library.html?view=constellation', '02d_library_constellation_dark_1440.png', {
      setup: async (p) => {
        await p.locator('.const-svg').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await p.locator('.const-svg').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' })).catch(() => {});
      }
    });
    await shoot(d1440, '/book.html?b=basics', '03_book_basics_dark_1440.png');
    await shoot(d1440, '/unit.html?u=basics-01', '04_unit_basics01_dark_1440.png');
    await shoot(d1440, '/unit-02.html', '05_unit02_dark_1440.png');
    await shoot(d1440, '/lab.html?tool=anatomy', '06_lab_anatomy_dark_1440.png');
    await shoot(d1440, '/lab.html?tool=spectrum', '06b_lab_spectrum_dark_1440.png');
    await shoot(d1440, '/workbench.html?tool=diff', '07_wb_diff_dark_1440.png');
    await shoot(d1440, '/workbench.html?tool=radar', '07b_wb_radar_dark_1440.png');
    await shoot(d1440, '/progress.html', '08_progress_dark_1440.png');
    await shoot(d1440, '/progress.html', '08b_progress_dark_1440_full.png', { fullPage: true });
    await shoot(d1440, '/glossary.html', '09_glossary_dark_1440.png');
    await shoot(d1440, '/glossary.html?tab=clusters', '09b_glossary_clusters_dark_1440.png');
    await shoot(d1440, '/notebook.html', '10_notebook_dark_1440.png');
    await d1440.close();

    // 2. Desktop 1440 Light Mode
    const l1440 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await seedContext(l1440, buildSeed('light'));
    await shoot(l1440, '/index.html', '11_home_light_1440.png');
    await shoot(l1440, '/library.html', '12_library_light_1440.png');
    await shoot(l1440, '/library.html?view=constellation', '12b_constellation_light_1440.png', {
      setup: async (p) => {
        await p.locator('.const-svg').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await p.locator('.const-svg').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' })).catch(() => {});
      }
    });
    await shoot(l1440, '/unit.html?u=basics-01', '14_unit_light_1440.png');
    await shoot(l1440, '/lab.html?tool=anatomy', '15_lab_light_1440.png');
    await shoot(l1440, '/workbench.html?tool=diff', '16_wb_light_1440.png');
    await shoot(l1440, '/progress.html', '17_progress_light_1440.png');
    await shoot(l1440, '/glossary.html', '18_glossary_light_1440.png');
    await shoot(l1440, '/notebook.html', '19_notebook_light_1440.png');
    await l1440.close();

    // 3. Reading Mode (Critical Edition) + Zero State
    const r1440 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await seedContext(r1440, buildSeed('reading'));
    await shoot(r1440, '/unit.html?u=basics-01', '20_unit_reading_1440.png');
    await r1440.close();

    const z1440 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await seedContext(z1440, buildZeroSeed('dark'));
    await shoot(z1440, '/index.html', '21_home_zero_dark_1440.png');
    await z1440.close();

    // 4. Laptop 1280x800 + Tablet 768x1024 + Mobile 390x844
    const d1280 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await seedContext(d1280, buildSeed('dark'));
    await shoot(d1280, '/index.html', '24_home_dark_1280.png');
    await d1280.close();

    const t768 = await browser.newContext({ viewport: { width: 768, height: 1024 } });
    await seedContext(t768, buildSeed('dark'));
    await shoot(t768, '/library.html', '28_library_dark_768.png');
    await t768.close();

    const m390 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await seedContext(m390, buildSeed('dark'));
    await shoot(m390, '/index.html', '31_home_dark_390.png');
    await shoot(m390, '/library.html', '32_library_dark_390.png');
    await shoot(m390, '/unit.html?u=basics-01', '33_unit_dark_390.png');
    await shoot(m390, '/workbench.html?tool=diff', '35_wb_dark_390.png');
    await m390.close();

    fs.writeFileSync(path.join(__dirname, 'dom-metrics.json'), JSON.stringify({
      generatedAt: new Date().toISOString(),
      totalScreenshots: metrics.length,
      consoleErrors,
      failedReqs,
      metrics
    }, null, 2));

    console.log(`Captured ${metrics.length} post-redesign screenshots | consoleErrors: ${consoleErrors.length} | failedReqs: ${failedReqs.length}`);
    const overflows = metrics.filter(m => m.overflowX > 0);
    console.log(`Horizontal overflows: ${overflows.length}`, overflows.map(m => `${m.label}:+${m.overflowX}px`));
  } finally {
    await browser.close();
    await new Promise((r) => srvInfo.srv.close(r));
  }
})().catch((e) => { console.error(e); process.exit(1); });
