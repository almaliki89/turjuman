'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { startEphemeralTestServer } = require('../tests/test-server');

const OUT_DIR = path.join(__dirname, 'screenshots');

function resolveExecPath() {
  const candidates = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || '',
    typeof chromium.executablePath === 'function' ? chromium.executablePath() : '',
    '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

function attachErrorListeners(page) {
  const errs = { pageErrors: [], consoleErrors: [], failedRequests: [] };
  page.on('pageerror', (e) => errs.pageErrors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') {
      const txt = m.text();
      if (!/favicon|fonts\.googleapis|fonts\.gstatic/i.test(txt)) errs.consoleErrors.push(txt);
    }
  });
  page.on('requestfailed', (req) => {
    const u = req.url();
    if (!/fonts\.googleapis|fonts\.gstatic/i.test(u)) errs.failedRequests.push(`${req.method()} ${u}`);
  });
  return errs;
}

async function settle(page) {
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (e) {}
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(250);
}

async function assertClean(page, res, item, expectedTheme, errs) {
  if (!res || res.status() !== 200) {
    throw new Error(`${item.name}: HTTP ${res ? res.status() : 'NONE'} for ${item.url}`);
  }
  const info = await page.evaluate(() => ({
    title: document.title,
    theme: document.documentElement.getAttribute('data-theme'),
    text: document.body.innerText,
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    scrollW: document.documentElement.scrollWidth
  }));
  if (item.titleIncludes && !info.title.includes(item.titleIncludes)) {
    throw new Error(`${item.name}: Unexpected title "${info.title}" (expected "${item.titleIncludes}")`);
  }
  if (expectedTheme && info.theme !== expectedTheme) {
    throw new Error(`${item.name}: Expected theme "${expectedTheme}", got "${info.theme}"`);
  }
  for (const bad of (item.forbidText || [])) {
    if (info.text.includes(bad)) throw new Error(`${item.name}: Forbidden text found: "${bad}"`);
  }
  for (const sel of (item.mustVisible || [])) {
    const vis = await page.locator(sel).first().isVisible();
    if (!vis) throw new Error(`${item.name}: Required selector not visible: ${sel}`);
  }
  if (info.overflow) {
    throw new Error(`${item.name}: Horizontal overflow detected (scrollWidth=${info.scrollW})`);
  }
  if (errs.pageErrors.length || errs.consoleErrors.length || errs.failedRequests.length) {
    throw new Error(`${item.name}: Runtime errors ${JSON.stringify(errs)}`);
  }
  return info;
}

const CAPTURES = [
  { name: '01-home-light-1440', url: '/index.html', viewport: [1440, 900], theme: 'light', titleIncludes: 'تُرْجُمان', mustVisible: ['#greet', '#continueCard', '#dailyChallengeCard', '#statGrid', '#toolGrid'] },
  { name: '02-home-dark-1440', url: '/index.html', viewport: [1440, 900], theme: 'dark', titleIncludes: 'تُرْجُمان', mustVisible: ['#continueCard', '#toolGrid'] },
  { name: '03-library-paths-light-1440', url: '/library.html?view=editorial', viewport: [1440, 900], theme: 'light', titleIncludes: 'المكتبة', mustVisible: ['#libGuidedPaths', '#bookGrid'] },
  { name: '04-book-monograph-light-1440', url: '/book.html?b=basics', viewport: [1440, 900], theme: 'light', titleIncludes: 'أساسيات', forbidText: ['الكتاب غير موجود'], mustVisible: ['.book-workspace.has-rail', '#chapterNav', '.book-status-legend', '#bookParts'] },
  { name: '05-unit-studio-light-1440', url: '/unit.html?u=basics-01', viewport: [1440, 900], theme: 'light', titleIncludes: 'الحرفي أم التواصلي', forbidText: ['هذه الوحدة لم تُكتب بعد'], mustVisible: ['.lesson-plan', '#unitMarginBtn', '#trStudio', '#decisionMap'] },
  { name: '06-unit-studio-reading-1440', url: '/unit.html?u=basics-01', viewport: [1440, 900], theme: 'reading', titleIncludes: 'الحرفي أم التواصلي', mustVisible: ['.lesson-plan', '#stage'] },
  { name: '07-unit-margin-margins-1440', url: '/unit.html?u=basics-01', viewport: [1440, 900], theme: 'light', titleIncludes: 'الحرفي أم التواصلي', mustVisible: ['#marginDrawer', '#marginBackdrop'], fullPage: false, afterLoad: async (page) => { await page.click('.sec-bm-btn >> nth=0'); await page.click('#unitMarginBtn'); await page.waitForSelector('#marginDrawer:not([hidden])'); } },
  { name: '08-unit-margin-context-1440', url: '/unit.html?u=basics-01', viewport: [1440, 900], theme: 'light', titleIncludes: 'الحرفي أم التواصلي', mustVisible: ['#marginDrawer', '#marginBackdrop'], fullPage: false, seed: true, afterLoad: async (page) => { await page.click('#unitMarginBtn'); await page.click('#marginDrawer [data-drawer-tab="context"]'); await page.waitForSelector('#marginDrawer [data-drawer-tab="context"].is-on'); } },
  { name: '09-lab-guide-light-1440', url: '/lab.html?tool=anatomy', viewport: [1440, 900], theme: 'light', titleIncludes: 'المختبر اللغوي', mustVisible: ['#labToolGuide', '#labStage'] },
  { name: '10-workbench-stepper-light-1440', url: '/workbench.html?tool=diff', viewport: [1440, 900], theme: 'light', titleIncludes: 'محترف المترجم', mustVisible: ['#wbWorkflowBar', '#wbStage', '#diffDraftA'] },
  { name: '11-glossary-light-1440', url: '/glossary.html', viewport: [1440, 900], theme: 'light', titleIncludes: 'الذاكرة المصطلحية', seed: true, mustVisible: ['#termList', '#glossaryModeTabs'] },
  { name: '12-notebook-light-1440', url: '/notebook.html', viewport: [1440, 900], theme: 'light', titleIncludes: 'مختبر الأخطاء', seed: true, mustVisible: ['#nbList', '#nbIntro'] },
  { name: '13-progress-cues-light-1440', url: '/progress.html', viewport: [1440, 900], theme: 'light', titleIncludes: 'مرصد التقدّم', seed: true, mustVisible: ['#obsWorkspaceStrip', '#obsActionCues', '#obsRadarSvgWrap'] },
  { name: '14-home-light-390', url: '/index.html', viewport: [390, 844], theme: 'light', titleIncludes: 'تُرْجُمان', mustVisible: ['#continueCard', '#toolGrid'] },
  { name: '15-book-mobile-390', url: '/book.html?b=basics', viewport: [390, 844], theme: 'light', titleIncludes: 'أساسيات', mustVisible: ['#bookChaptersMobile', '.book-status-legend', '.unit-row'] },
  { name: '16-unit-mobile-390', url: '/unit.html?u=basics-01', viewport: [390, 844], theme: 'light', titleIncludes: 'الحرفي أم التواصلي', mustVisible: ['.lesson-plan', '#unitToolsDisclosure summary'] },
  { name: '17-lab-mobile-360', url: '/lab.html?tool=anatomy', viewport: [360, 800], theme: 'light', titleIncludes: 'المختبر اللغوي', mustVisible: ['#labToolGuide', '#labStage'] },
  { name: '18-workbench-mobile-360', url: '/workbench.html?tool=diff', viewport: [360, 800], theme: 'light', titleIncludes: 'محترف المترجم', mustVisible: ['#wbWorkflowBar', '#wbStage'] }
];

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const srv = await startEphemeralTestServer();
  const baseUrl = srv.url;
  let browser;
  const manifest = [];
  let failed = false;

  try {
    browser = await chromium.launch({ headless: true, executablePath: resolveExecPath() });
    for (const item of CAPTURES) {
      const ctx = await browser.newContext({ viewport: { width: item.viewport[0], height: item.viewport[1] }, locale: 'ar-SA' });
      await ctx.addInitScript(({ theme, seed }) => {
        try {
          localStorage.setItem('mutarjim.theme', theme);
          localStorage.setItem('mutarjim.theme.v5', theme);
          localStorage.setItem('mutarjim.prefs.v2', JSON.stringify({ themeMode: theme }));
          if (seed) {
            localStorage.setItem('mutarjim.glossary', JSON.stringify([
              { en: 'equivalence', ar: 'التكافؤ', note: 'مفهوم تأسيسي', unitId: 'basics-01', bookId: 'basics', status: 'learning', at: new Date().toISOString() },
              { en: 'register', ar: 'السجل الأسلوبي', note: 'ملاءمة النبرة للمقام', unitId: 'basics-01', bookId: 'basics', status: 'mastered', at: new Date().toISOString() }
            ]));
            localStorage.setItem('mutarjim.notebook.basics-01', JSON.stringify([
              { q: 'ما الفرق بين الترجمة الحرفية والتواصلية؟', chosen: 'التطابق اللفظي الدائم', right: 'نقل الأثر الدلالي والمقامي', why: 'المعنى يتقدم على الترتيب السطحي.', at: new Date().toISOString() }
            ]));
            localStorage.setItem('mutarjim.bookmarks.v3', JSON.stringify([
              { unitId: 'basics-01', sectionIdx: 1, sectionTitle: 'الفكرة المحورية', snippet: 'تحديد الغاية التواصلية قبل صياغة الجملة.', at: new Date().toISOString() }
            ]));
          }
        } catch (e) {}
      }, { theme: item.theme, seed: !!item.seed });

      const page = await ctx.newPage();
      const errs = attachErrorListeners(page);
      const res = await page.goto(baseUrl + item.url, { waitUntil: 'networkidle' });
      await settle(page);
      if (item.afterLoad) {
        await item.afterLoad(page);
        await page.waitForTimeout(200);
      }
      const meta = await assertClean(page, res, item, item.theme, errs);
      const outPath = path.join(OUT_DIR, `${item.name}.png`);
      await page.screenshot({ path: outPath, fullPage: item.fullPage !== false });
      const bytes = fs.statSync(outPath).size;
      manifest.push({
        file: `${item.name}.png`,
        url: item.url,
        viewport: `${item.viewport[0]}x${item.viewport[1]}`,
        theme: meta.theme,
        title: meta.title,
        httpStatus: res.status(),
        fullPage: item.fullPage !== false,
        seededDemoData: !!item.seed,
        bytes,
        assertionsPassed: true
      });
      console.log(`PASS ${item.name} (${bytes} B)`);
      await ctx.close();
    }
  } catch (err) {
    failed = true;
    console.error('V3 CAPTURE FAILED:', err.stack || err.message);
  } finally {
    if (browser) await browser.close();
    if (srv && srv.srv) {
      srv.srv.closeAllConnections?.();
      await new Promise((resolve) => srv.srv.close(resolve));
    }
    const manifestPath = path.join(__dirname, 'manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify({
      schemaVersion: 3,
      generatedAt: new Date().toISOString(),
      environment: `${process.platform} (${process.arch}) Node ${process.version}`,
      baseUrlMode: 'ephemeral-express',
      allAssertionsPassed: !failed && manifest.length === CAPTURES.length,
      capturedCount: manifest.length,
      expectedCount: CAPTURES.length,
      captures: manifest
    }, null, 2));
  }
  process.exit(failed ? 1 : 0);
}

run();
