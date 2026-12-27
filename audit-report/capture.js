const http = require('http');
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
  const daysAgo = (n) => now - n * 86400000;
  const activity = {};
  for (let i = 0; i < 20; i++) {
    const d = new Date(daysAgo(i * 1.4));
    activity[dayKey(d)] = (i % 4) + 1;
  }
  return {
    'mutarjim.theme.v5': theme,
    'mutarjim.prefs.v2': JSON.stringify({
      themeMode: theme, fontSize: 'md', lineHeight: 'editorial',
      readingWidth: 'standard', numerals: 'arabic', bilingualLayout: 'stacked',
      density: 'balanced', motion: 'static', experience3d: 'off'
    }),
    'mutarjim.name': 'مصطفى المالكي',
    'mutarjim.dailyChallenge.v2': JSON.stringify({ date: dayKey(), unitId: 'basics-01', done: false }),
    'mutarjim.progress.v1': JSON.stringify({
      'basics-01': { opened: true, done: true, score: 4, total: 5, best: 4, at: daysAgo(1) },
      'basics-02': { opened: true, done: true, score: 5, total: 5, best: 5, at: daysAgo(2) },
      'basics-03': { opened: true, done: false, at: daysAgo(0) },
      'between-01': { opened: true, done: true, score: 3, total: 5, best: 3, at: daysAgo(4) },
      'legalterms-01': { opened: true, done: true, score: 4, total: 5, best: 4, at: daysAgo(5) },
      'oldman-01': { opened: true, done: false, at: daysAgo(3) }
    }),
    'mutarjim.activity.v1': JSON.stringify(activity),
    'mutarjim.recentBooks.v1': JSON.stringify(['basics', 'between', 'legalterms', 'oldman']),
    'mutarjim.glossary.v1': JSON.stringify([
      { en: 'consideration', ar: 'عِوَض / مقابل تعاقدي', note: 'في العقود الإنجليزية لا يعني «مراعاة»', cat: 'ترجمة قانونية', bookId: 'legalterms', unitId: 'legalterms-01', status: 'mastered', at: daysAgo(1) },
      { en: 'collocation', ar: 'تلازم لفظي', note: 'اقتران اعتيادي بين كلمتين أو أكثر', cat: 'لسانيات', bookId: 'basics', unitId: 'basics-12', status: 'learning', at: daysAgo(2) },
      { en: 'sitting duck', ar: 'هدف سهل مكشوف', note: 'اصطلاح لا يُنقل حرفياً', cat: 'ترجمة', bookId: 'basics', unitId: 'basics-02', status: 'new', at: daysAgo(0) },
      { en: 'register', ar: 'سجل / مستوى لغوي', note: 'يتحدد بالمقام والجمهور والوسيط', cat: 'ترجمة إعلامية', bookId: 'media', unitId: 'media-01', status: 'learning', at: daysAgo(3) }
    ]),
    'mutarjim.notebook.v1': JSON.stringify([
      { q: 'ما الترجمة الأدق لعبارة Don’t beat about the bush؟', chosen: 'لا تضرب حول الشجيرة', right: 'لا تلفّ وتدور', why: 'اصطلاح يُنقل بمكافئ وظيفي لا حرفي.', cat: 'اصطلاح', bookId: 'basics', unitId: 'basics-02', at: daysAgo(1), resolved: false },
      { q: 'في عقد تجاري، ماذا تعني consideration؟', chosen: 'مراعاة', right: 'مقابل / عِوَض تعاقدي', why: 'مصطلح قانوني مقيّد بالسجل.', cat: 'سجل / مصطلح', bookId: 'legalterms', unitId: 'legalterms-01', at: daysAgo(2), resolved: false },
      { q: 'كيف نترجم pass a law؟', chosen: 'يمرر قانوناً', right: 'يصدر / يسنّ قانوناً', why: 'التلازم الفعلي العربي هو أصدر أو سنّ.', cat: 'تلازم لفظي', bookId: 'basics', unitId: 'basics-13', at: daysAgo(4), resolved: true }
    ]),
    'mutarjim.decisions.v1': JSON.stringify([
      { unitId: 'basics-01', bookId: 'basics', title: 'الحرفي أم التواصلي؟', strategy: 'تواصلية', note: 'حافظنا على أثر التعبير المجازي للقارئ العربي.', at: daysAgo(1) }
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
    const btns = [...document.querySelectorAll('button, a.btn, [role="tab"]')].filter(el => el.offsetParent !== null);
    const smallTargets = btns.filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.height < 36;
    }).length;
    const borderBoxes = [...document.querySelectorAll('*')].filter(el => {
      if (el.offsetParent === null) return false;
      const cs = getComputedStyle(el);
      const hasAll4 = parseFloat(cs.borderTopWidth) >= 1 && parseFloat(cs.borderRightWidth) >= 1 && parseFloat(cs.borderBottomWidth) >= 1 && parseFloat(cs.borderLeftWidth) >= 1 && cs.borderTopColor !== 'rgba(0, 0, 0, 0)';
      return hasAll4;
    });
    const radiiSet = {};
    borderBoxes.forEach(el => {
      const r = getComputedStyle(el).borderRadius;
      radiiSet[r] = (radiiSet[r] || 0) + 1;
    });
    let maxBorderDepth = 0;
    const boxSet = new Set(borderBoxes);
    borderBoxes.forEach(el => {
      let d = 1, p = el.parentElement;
      while (p) { if (boxSet.has(p)) d++; p = p.parentElement; }
      if (d > maxBorderDepth) maxBorderDepth = d;
    });
    const tinyText = [...document.querySelectorAll('p, span, a, li, small, label, button, th, td, div')].filter(el => {
      if (!el.offsetParent) return false;
      const txt = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join('');
      if (!txt) return false;
      return parseFloat(getComputedStyle(el).fontSize) < 12;
    }).length;
    const loadedFonts = [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family}:${f.weight}`);
    const uniqueLoadedFonts = [...new Set(loadedFonts)];
    const imgs = [...document.querySelectorAll('img')];
    const brokenImgs = imgs.filter(i => !i.complete || i.naturalWidth === 0).length;
    const main = document.querySelector('main');
    const mainRect = main ? main.getBoundingClientRect() : null;
    const bgColor = getComputedStyle(body).backgroundColor;
    const fgColor = getComputedStyle(body).color;
    return {
      label: lbl,
      url: location.pathname + location.search,
      viewport: `${vw}x${vh}`,
      theme: doc.getAttribute('data-theme'),
      scrollHeight: doc.scrollHeight,
      heightRatio: Number((doc.scrollHeight / vh).toFixed(2)),
      overflowX,
      bgColor, fgColor,
      bodyFont: bodyStyle.fontFamily.slice(0, 60),
      bodyFontSize: bodyStyle.fontSize,
      bodyLineHeight: bodyStyle.lineHeight,
      h1Text: h1 ? h1.textContent.trim().slice(0, 60) : null,
      h1FontSize: h1Style ? h1Style.fontSize : null,
      h1FontWeight: h1Style ? h1Style.fontWeight : null,
      h1Top: h1 ? Math.round(h1.getBoundingClientRect().top) : null,
      mainWidth: mainRect ? Math.round(mainRect.width) : null,
      visibleButtons: btns.length,
      buttonsUnder36pxTall: smallTargets,
      fourSidedBorderBoxes: borderBoxes.length,
      maxBorderNestDepth: maxBorderDepth,
      radiiDistribution: radiiSet,
      elementsWithSub12pxText: tinyText,
      brokenImgs,
      loadedFontsCount: uniqueLoadedFonts.length,
      sampleLoadedFonts: uniqueLoadedFonts.slice(0, 8),
      svgCount: document.querySelectorAll('svg').length
    };
  }, label);
}

async function waitStable(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await page.waitForTimeout(250);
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
    if (opts.scrollTo !== undefined) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), opts.scrollTo);
      await waitStable(page);
    }
    const m = await collectMetrics(page, file);
    metrics.push(m);
    await page.screenshot({ path: path.join(OUT, file), fullPage: !!opts.fullPage });
    await page.close();
  }

  try {
    // 1. Desktop 1440 Dark (Seeded) — All 10 pages + key views
    const d1440 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await seedContext(d1440, buildSeed('dark'));
    await shoot(d1440, '/index.html', '01_home_dark_1440.png');
    await shoot(d1440, '/index.html', '01b_home_dark_1440_full.png', { fullPage: true });
    await shoot(d1440, '/index.html', '01c_home_prefs_modal_dark_1440.png', {
      setup: async (p) => { await p.click('#prefsOpenBtn'); }
    });
    await shoot(d1440, '/index.html', '01d_home_cmd_palette_dark_1440.png', {
      setup: async (p) => { await p.click('#cmdOpenBtn'); await p.waitForTimeout(100); }
    });
    await shoot(d1440, '/library.html', '02_library_editorial_dark_1440.png');
    await shoot(d1440, '/library.html?view=shelf', '02b_library_shelf_dark_1440.png');
    await shoot(d1440, '/library.html?view=catalogue', '02c_library_catalogue_dark_1440.png');
    await shoot(d1440, '/library.html?view=constellation', '02d_library_constellation_dark_1440.png', {
      setup: async (p) => {
        await p.locator('.const-svg').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await p.locator('.const-svg').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' })).catch(() => {});
      }
    });
    await shoot(d1440, '/book.html?b=basics', '03_book_basics_dark_1440.png');
    await shoot(d1440, '/unit.html?u=basics-01', '04_unit_basics01_dark_1440.png');
    await shoot(d1440, '/unit.html?u=basics-01', '04b_unit_basics01_dark_1440_full.png', { fullPage: true });
    await shoot(d1440, '/unit-02.html', '05_unit02_legacy_dark_1440.png');
    await shoot(d1440, '/lab.html?tool=anatomy', '06_lab_anatomy_dark_1440.png');
    await shoot(d1440, '/lab.html?tool=spectrum', '06b_lab_spectrum_dark_1440.png');
    await shoot(d1440, '/lab.html?tool=corpus', '06c_lab_corpus_dark_1440.png');
    await shoot(d1440, '/workbench.html?tool=diff', '07_wb_diff_dark_1440.png');
    await shoot(d1440, '/workbench.html?tool=radar', '07b_wb_radar_dark_1440.png');
    await shoot(d1440, '/workbench.html?tool=simulator', '07c_wb_sim_dark_1440.png');
    await shoot(d1440, '/progress.html', '08_progress_dark_1440.png');
    await shoot(d1440, '/progress.html', '08b_progress_dark_1440_full.png', { fullPage: true });
    await shoot(d1440, '/glossary.html', '09_glossary_dark_1440.png');
    await shoot(d1440, '/glossary.html?tab=clusters', '09b_glossary_clusters_dark_1440.png');
    await shoot(d1440, '/glossary.html?tab=memory', '09c_glossary_memory_dark_1440.png');
    await shoot(d1440, '/notebook.html', '10_notebook_dark_1440.png');
    await d1440.close();

    // 2. Desktop 1440 Light Mode (Daylight / Ivory Manuscript)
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
    await shoot(l1440, '/book.html?b=basics', '13_book_light_1440.png');
    await shoot(l1440, '/unit.html?u=basics-01', '14_unit_light_1440.png');
    await shoot(l1440, '/lab.html?tool=anatomy', '15_lab_light_1440.png');
    await shoot(l1440, '/workbench.html?tool=diff', '16_wb_light_1440.png');
    await shoot(l1440, '/progress.html', '17_progress_light_1440.png');
    await shoot(l1440, '/glossary.html', '18_glossary_light_1440.png');
    await shoot(l1440, '/notebook.html', '19_notebook_light_1440.png');
    await l1440.close();

    // 3. Reading Mode (Academic Paper) sample + Zero-State samples
    const r1440 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await seedContext(r1440, buildSeed('reading'));
    await shoot(r1440, '/unit.html?u=basics-01', '20_unit_reading_1440.png');
    await r1440.close();

    const z1440 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await seedContext(z1440, buildZeroSeed('dark'));
    await shoot(z1440, '/index.html', '21_home_zero_dark_1440.png');
    await shoot(z1440, '/glossary.html', '22_glossary_zero_dark_1440.png');
    await shoot(z1440, '/notebook.html', '23_notebook_zero_dark_1440.png');
    await z1440.close();

    // 4. Laptop 1280x800
    const d1280 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await seedContext(d1280, buildSeed('dark'));
    await shoot(d1280, '/index.html', '24_home_dark_1280.png');
    await shoot(d1280, '/library.html', '25_library_dark_1280.png');
    await shoot(d1280, '/unit.html?u=basics-01', '26_unit_dark_1280.png');
    await d1280.close();

    // 5. Tablet 768x1024
    const t768 = await browser.newContext({ viewport: { width: 768, height: 1024 } });
    await seedContext(t768, buildSeed('dark'));
    await shoot(t768, '/index.html', '27_home_dark_768.png');
    await shoot(t768, '/library.html', '28_library_dark_768.png');
    await shoot(t768, '/unit.html?u=basics-01', '29_unit_dark_768.png');
    await shoot(t768, '/lab.html?tool=anatomy', '30_lab_dark_768.png');
    await t768.close();

    // 6. Mobile 390x844 (Dark + Light + More Sheet)
    const m390 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await seedContext(m390, buildSeed('dark'));
    await shoot(m390, '/index.html', '31_home_dark_390.png');
    await shoot(m390, '/index.html', '31b_home_more_sheet_dark_390.png', {
      setup: async (p) => { await p.click('#mobMoreBtn'); }
    });
    await shoot(m390, '/library.html', '32_library_dark_390.png');
    await shoot(m390, '/unit.html?u=basics-01', '33_unit_dark_390.png');
    await shoot(m390, '/lab.html?tool=anatomy', '34_lab_dark_390.png');
    await shoot(m390, '/workbench.html?tool=diff', '35_wb_dark_390.png');
    await shoot(m390, '/glossary.html', '36_glossary_dark_390.png');
    await shoot(m390, '/notebook.html', '37_notebook_dark_390.png');
    await m390.close();

    // 7. Mobile 360x780 (Light)
    const m360 = await browser.newContext({ viewport: { width: 360, height: 780 } });
    await seedContext(m360, buildSeed('light'));
    await shoot(m360, '/index.html', '38_home_light_360.png');
    await shoot(m360, '/unit.html?u=basics-01', '39_unit_light_360.png');
    await m360.close();

    fs.writeFileSync(path.join(__dirname, 'dom-metrics.json'), JSON.stringify({
      generatedAt: new Date().toISOString(),
      totalScreenshots: metrics.length,
      consoleErrors,
      failedReqs,
      metrics
    }, null, 2));

    console.log(`Captured ${metrics.length} screenshots | consoleErrors: ${consoleErrors.length} | failedReqs: ${failedReqs.length}`);
    const overflows = metrics.filter(m => m.overflowX > 0);
    console.log(`Horizontal overflows: ${overflows.length}`, overflows.map(m => `${m.label}:+${m.overflowX}px`));
    if (consoleErrors.length) console.log('Console errors:', consoleErrors.slice(0, 10));
    if (failedReqs.length) console.log('Failed reqs:', failedReqs.slice(0, 10));
  } finally {
    await browser.close();
    await new Promise((r) => srvInfo.srv.close(r));
  }
})().catch((e) => { console.error(e); process.exit(1); });
