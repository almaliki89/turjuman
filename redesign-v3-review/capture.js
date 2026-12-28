'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const { startEphemeralTestServer } = require('../tests/test-server');

const OUT_DIR = path.resolve(process.env.TURJUMAN_UX_CAPTURE_DIR || path.join(__dirname, 'screenshots'));
const MANIFEST_PATH = path.resolve(process.env.TURJUMAN_UX_MANIFEST_PATH || path.join(__dirname, 'manifest.json'));
const DIAGNOSTICS_PATH = path.resolve(process.env.TURJUMAN_UX_DIAGNOSTICS_PATH || path.join(__dirname, 'diagnostics.json'));

const ALLOWED_EXTERNAL_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);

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

function resolveCommitSha() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8').trim() || null;
  } catch {
    return null;
  }
}

function isAllowedExternalFontUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return ALLOWED_EXTERNAL_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function attachErrorListeners(page, baseOrigin) {
  const errs = { pageErrors: [], consoleErrors: [], failedRequests: [], httpErrors: [] };
  page.on('pageerror', (e) => errs.pageErrors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') {
      const txt = m.text();
      if (!/fonts\.googleapis|fonts\.gstatic/i.test(txt)) {
        errs.consoleErrors.push(txt);
      }
    }
  });
  page.on('requestfailed', (req) => {
    const u = req.url();
    if (isAllowedExternalFontUrl(u)) return;
    errs.failedRequests.push({
      method: req.method(),
      url: u,
      resourceType: req.resourceType(),
      reason: req.failure()?.errorText || 'failed'
    });
  });
  page.on('response', (res) => {
    const status = res.status();
    if (status < 400 || status >= 600) return;
    const u = res.url();
    let isFirstParty = false;
    try {
      isFirstParty = new URL(u).origin === baseOrigin;
    } catch {
      isFirstParty = false;
    }
    if (!isFirstParty && isAllowedExternalFontUrl(u)) return;
    errs.httpErrors.push({
      method: res.request().method(),
      url: u,
      status,
      resourceType: res.request().resourceType(),
      firstParty: isFirstParty
    });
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
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth
  }));
  if (item.titleIncludes && !info.title.includes(item.titleIncludes)) {
    throw new Error(`${item.name}: Unexpected title "${info.title}" (expected "${item.titleIncludes}")`);
  }
  if (expectedTheme && info.theme !== expectedTheme) {
    throw new Error(`${item.name}: Expected theme "${expectedTheme}", got "${info.theme}"`);
  }
  for (const bad of (item.forbidText || [])) {
    if (info.text.includes(bad)) {
      throw new Error(`${item.name}: Forbidden text found: "${bad}"`);
    }
  }
  for (const sel of (item.mustVisible || [])) {
    const vis = await page.locator(sel).first().isVisible();
    if (!vis) {
      throw new Error(`${item.name}: Required selector not visible: ${sel}`);
    }
  }
  const contentChecks = item.contentCheck ? await item.contentCheck(page) : { passed: true, checks: [] };
  if (!contentChecks.passed) {
    throw new Error(`${item.name}: Content check failed: ${JSON.stringify(contentChecks)}`);
  }
  if (info.overflow) {
    throw new Error(`${item.name}: Horizontal overflow detected (scrollWidth=${info.scrollWidth}, innerWidth=${info.innerWidth})`);
  }
  const firstPartyHttpErrors = errs.httpErrors.filter((h) => h.firstParty);
  if (errs.pageErrors.length || errs.consoleErrors.length || errs.failedRequests.length || firstPartyHttpErrors.length) {
    throw new Error(`${item.name}: Runtime/network errors ${JSON.stringify({
      pageErrors: errs.pageErrors,
      consoleErrors: errs.consoleErrors,
      failedRequests: errs.failedRequests,
      firstPartyHttpErrors
    })}`);
  }
  return { info, contentChecks };
}

async function checkHomeContent(page, expectFourCols) {
  return page.evaluate((checkCols) => {
    const greet = (document.getElementById('greet')?.textContent || '').trim();
    const contText = (document.getElementById('continueCard')?.textContent || '').trim();
    const contLink = document.querySelector('#continueCard a[href]');
    const dailyText = (document.getElementById('dailyChallengeCard')?.textContent || '').trim();
    const tg = document.getElementById('toolGrid');
    const toolCount = tg ? tg.querySelectorAll('a, .tool-card').length : 0;
    const cols = tg ? getComputedStyle(tg).gridTemplateColumns.split(' ').length : 0;
    const checks = [
      { id: 'greet-non-empty', ok: greet.length > 0 },
      { id: 'continue-cta', ok: contText.length > 10 && !!contLink },
      { id: 'daily-challenge', ok: dailyText.length > 10 },
      { id: 'tool-strip-items', ok: toolCount === 4 },
      { id: 'tool-strip-outside-split', ok: !!tg && !tg.closest('.dash-split') }
    ];
    if (checkCols) checks.push({ id: 'tool-strip-4-cols', ok: cols === 4, detail: cols });
    return { passed: checks.every((c) => c.ok), checks };
  }, expectFourCols);
}

async function checkLibraryContent(page) {
  return page.evaluate(() => {
    const expectedBooks = Array.isArray(window.BOOKS) ? window.BOOKS.length : 0;
    const renderedCards = document.querySelectorAll('#bookGrid .book-card').length;
    const paths = document.querySelectorAll('#libGuidedPaths .lib-path-btn').length;
    const checks = [
      { id: 'manifest-books-loaded', ok: expectedBooks > 0, detail: expectedBooks },
      { id: 'all-books-rendered', ok: renderedCards === expectedBooks, detail: `${renderedCards}/${expectedBooks}` },
      { id: 'guided-paths-present', ok: paths >= 4, detail: paths }
    ];
    return { passed: checks.every((c) => c.ok), checks };
  });
}

async function checkBookContent(page, isMobile) {
  return page.evaluate((mobile) => {
    const title = document.querySelector('#bookHero h1')?.textContent || '';
    const chapterLinks = document.querySelectorAll('#chapterNav .chapter-link').length;
    const mobDetails = document.getElementById('bookChaptersMobile');
    const unitRows = document.querySelectorAll('.unit-row').length;
    const legendText = (document.querySelector('.book-status-legend')?.textContent || '').trim();
    const checks = [
      { id: 'book-title-basics', ok: title.includes('أساسيات'), detail: title },
      { id: 'chapter-links-present', ok: chapterLinks >= 2, detail: chapterLinks },
      { id: 'unit-rows-present', ok: unitRows >= 5, detail: unitRows },
      { id: 'status-legend-non-empty', ok: legendText.length > 0 }
    ];
    if (mobile) {
      checks.push({ id: 'mobile-chapters-collapsed', ok: !!mobDetails && !mobDetails.open && getComputedStyle(mobDetails).display !== 'none' });
    } else {
      checks.push({ id: 'desktop-rail-visible', ok: getComputedStyle(document.getElementById('chapterNav')).display !== 'none' });
    }
    return { passed: checks.every((c) => c.ok), checks };
  }, isMobile);
}

async function checkUnitContent(page) {
  return page.evaluate(() => {
    const unitId = window.UNIT_DATA?.id || '';
    const heading = (document.querySelector('#stage h1, main h1')?.textContent || '').trim();
    const phases = document.querySelectorAll('.lesson-plan li a[data-phase]').length;
    const quizCount = document.querySelectorAll('#quiz .q').length;
    const hasEnText = !!document.querySelector('#stage [dir="ltr"], #stage [lang="en"], #stage .en-text, #stage .en');
    const checks = [
      { id: 'unit-id-basics-01', ok: unitId === 'basics-01', detail: unitId },
      { id: 'unit-heading-matches', ok: heading.includes('الحرفي أم التواصلي'), detail: heading },
      { id: 'five-lesson-phases', ok: phases === 5, detail: phases },
      { id: 'quiz-questions-present', ok: quizCount >= 3, detail: quizCount },
      { id: 'studio-and-decision-map', ok: !!document.getElementById('trStudio') && !!document.getElementById('decisionMap') },
      { id: 'english-source-text-present', ok: hasEnText }
    ];
    return { passed: checks.every((c) => c.ok), checks };
  });
}

async function checkDrawerContent(page, tab, requiredTerms) {
  return page.evaluate(({ tabName, terms }) => {
    const drawer = document.getElementById('marginDrawer');
    const backdrop = document.getElementById('marginBackdrop');
    const btn = document.getElementById('unitMarginBtn');
    const activeTab = drawer?.querySelector(`[data-drawer-tab="${tabName}"]`);
    const bodyText = drawer?.querySelector('.margin-drawer-body')?.textContent || '';
    const checks = [
      { id: 'drawer-open', ok: !!drawer && !drawer.hidden },
      { id: 'backdrop-visible', ok: !!backdrop && !backdrop.hidden },
      { id: 'aria-expanded-true', ok: btn?.getAttribute('aria-expanded') === 'true' },
      { id: 'active-tab-selected', ok: !!activeTab && activeTab.getAttribute('aria-selected') === 'true' },
      ...terms.map((t) => ({ id: `drawer-text:${t}`, ok: bodyText.includes(t) }))
    ];
    return { passed: checks.every((c) => c.ok), checks };
  }, { tabName: tab, terms: requiredTerms });
}

async function checkLabContent(page, expectedTool) {
  return page.evaluate((tool) => {
    const tabSelected = document.querySelector(`#labToolTabs [data-tool="${tool}"]`)?.getAttribute('aria-selected') === 'true';
    const guideText = (document.getElementById('labToolGuide')?.textContent || '').trim();
    const bridgeHref = document.querySelector('#labToolGuide .v4-guide-bridge')?.getAttribute('href') || '';
    const tokens = document.querySelectorAll('#labStage .anat-token').length;
    const checks = [
      { id: `lab-tab-${tool}-selected`, ok: tabSelected },
      { id: 'lab-guide-non-empty', ok: guideText.length > 20 },
      { id: 'lab-bridge-workbench', ok: bridgeHref.startsWith('workbench.html'), detail: bridgeHref },
      { id: 'lab-anatomy-tokens', ok: tool !== 'anatomy' || tokens > 0, detail: tokens }
    ];
    return { passed: checks.every((c) => c.ok), checks };
  }, expectedTool);
}

async function checkWorkbenchContent(page, expectedTool) {
  return page.evaluate((tool) => {
    const wfCurrent = document.querySelector(`#wbWorkflowBar [data-wf-tool="${tool}"]`)?.getAttribute('aria-current') === 'step';
    const tabSelected = document.querySelector(`#wbToolTabs [data-tool="${tool}"]`)?.getAttribute('aria-selected') === 'true';
    const bridgeHref = document.querySelector('#wbWorkflowBar .v4-guide-bridge')?.getAttribute('href') || '';
    const draftA = document.getElementById('diffDraftA');
    const draftB = document.getElementById('diffDraftB');
    const checks = [
      { id: `wb-stepper-${tool}-current`, ok: wfCurrent },
      { id: `wb-tab-${tool}-selected`, ok: tabSelected },
      { id: 'wb-bridge-lab', ok: bridgeHref === 'lab.html', detail: bridgeHref },
      { id: 'wb-diff-editors-present', ok: tool !== 'diff' || (!!draftA && !!draftB) }
    ];
    return { passed: checks.every((c) => c.ok), checks };
  }, expectedTool);
}

const CAPTURES = [
  { name: '01-home-light-1440', url: '/index.html', viewport: [1440, 900], theme: 'light', titleIncludes: 'تُرْجُمان', expectedIdentity: 'home:dashboard', selectedTool: null, interactiveState: 'default', mustVisible: ['#greet', '#continueCard', '#dailyChallengeCard', '#statGrid', '#toolGrid'], contentCheck: (p) => checkHomeContent(p, true) },
  { name: '02-home-dark-1440', url: '/index.html', viewport: [1440, 900], theme: 'dark', titleIncludes: 'تُرْجُمان', expectedIdentity: 'home:dashboard', selectedTool: null, interactiveState: 'dark-theme', mustVisible: ['#continueCard', '#toolGrid'], contentCheck: (p) => checkHomeContent(p, true) },
  { name: '03-library-paths-light-1440', url: '/library.html?view=editorial', viewport: [1440, 900], theme: 'light', titleIncludes: 'المكتبة', expectedIdentity: 'library:editorial', selectedTool: 'editorial', interactiveState: 'guided-paths', mustVisible: ['#libGuidedPaths', '#bookGrid'], contentCheck: checkLibraryContent },
  { name: '04-book-monograph-light-1440', url: '/book.html?b=basics', viewport: [1440, 900], theme: 'light', titleIncludes: 'أساسيات', expectedIdentity: 'book:basics', selectedTool: null, interactiveState: 'desktop-rail', forbidText: ['الكتاب غير موجود'], mustVisible: ['.book-workspace.has-rail', '#chapterNav', '.book-status-legend', '#bookParts'], contentCheck: (p) => checkBookContent(p, false) },
  { name: '05-unit-studio-light-1440', url: '/unit.html?u=basics-01', viewport: [1440, 900], theme: 'light', titleIncludes: 'الحرفي أم التواصلي', expectedIdentity: 'unit:basics-01', selectedTool: null, interactiveState: 'reading-studio', forbidText: ['هذه الوحدة لم تُكتب بعد'], mustVisible: ['.lesson-plan', '#unitMarginBtn', '#trStudio', '#decisionMap'], contentCheck: checkUnitContent },
  { name: '06-unit-studio-reading-1440', url: '/unit.html?u=basics-01', viewport: [1440, 900], theme: 'reading', titleIncludes: 'الحرفي أم التواصلي', expectedIdentity: 'unit:basics-01', selectedTool: null, interactiveState: 'reading-theme', forbidText: ['هذه الوحدة لم تُكتب بعد'], mustVisible: ['.lesson-plan', '#stage'], contentCheck: checkUnitContent },
  { name: '07-unit-margin-margins-1440', url: '/unit.html?u=basics-01', viewport: [1440, 900], theme: 'light', titleIncludes: 'الحرفي أم التواصلي', expectedIdentity: 'unit:basics-01:drawer', selectedTool: 'margins', interactiveState: 'margin-drawer-open:margins', mustVisible: ['#marginDrawer', '#marginBackdrop'], fullPage: false, afterLoad: async (page) => { await page.click('.sec-bm-btn >> nth=0'); await page.click('#unitMarginBtn'); await page.waitForSelector('#marginDrawer:not([hidden])'); }, contentCheck: (p) => checkDrawerContent(p, 'margins', ['العلامات المرجعية المحفوظة']) },
  { name: '08-unit-margin-context-1440', url: '/unit.html?u=basics-01', viewport: [1440, 900], theme: 'light', titleIncludes: 'الحرفي أم التواصلي', expectedIdentity: 'unit:basics-01:drawer', selectedTool: 'context', interactiveState: 'margin-drawer-open:context', mustVisible: ['#marginDrawer', '#marginBackdrop'], fullPage: false, seed: true, afterLoad: async (page) => { await page.click('#unitMarginBtn'); await page.click('#marginDrawer [data-drawer-tab="context"]'); await page.waitForSelector('#marginDrawer [data-drawer-tab="context"].is-on'); }, contentCheck: (p) => checkDrawerContent(p, 'context', ['equivalence', 'التكافؤ', 'ما الفرق بين الترجمة الحرفية والتواصلية؟']) },
  { name: '09-lab-guide-light-1440', url: '/lab.html?tool=anatomy', viewport: [1440, 900], theme: 'light', titleIncludes: 'المختبر اللغوي', expectedIdentity: 'lab:anatomy', selectedTool: 'anatomy', interactiveState: 'guide-visible', mustVisible: ['#labToolGuide', '#labStage'], contentCheck: (p) => checkLabContent(p, 'anatomy') },
  { name: '10-workbench-stepper-light-1440', url: '/workbench.html?tool=diff', viewport: [1440, 900], theme: 'light', titleIncludes: 'محترف المترجم', expectedIdentity: 'workbench:diff', selectedTool: 'diff', interactiveState: 'stepper-active', mustVisible: ['#wbWorkflowBar', '#wbStage', '#diffDraftA'], contentCheck: (p) => checkWorkbenchContent(p, 'diff') },
  { name: '11-glossary-light-1440', url: '/glossary.html', viewport: [1440, 900], theme: 'light', titleIncludes: 'الذاكرة المصطلحية', expectedIdentity: 'knowledge:glossary', selectedTool: null, interactiveState: 'seeded-terms', seed: true, mustVisible: ['#termList', '#glossaryModeTabs'], contentCheck: (p) => p.evaluate(() => { const t = document.getElementById('termList')?.textContent || ''; const checks = [{ id: 'has-equivalence', ok: t.includes('equivalence') }, { id: 'has-arabic-term', ok: t.includes('التكافؤ') }, { id: 'has-register', ok: t.includes('register') }]; return { passed: checks.every((c) => c.ok), checks }; }) },
  { name: '12-notebook-light-1440', url: '/notebook.html', viewport: [1440, 900], theme: 'light', titleIncludes: 'مختبر الأخطاء', expectedIdentity: 'knowledge:notebook', selectedTool: null, interactiveState: 'seeded-errors', seed: true, mustVisible: ['#nbList', '#nbIntro'], contentCheck: (p) => p.evaluate(() => { const t = document.getElementById('nbList')?.textContent || ''; const checks = [{ id: 'has-seeded-error', ok: t.includes('ما الفرق بين الترجمة الحرفية والتواصلية؟') }]; return { passed: checks.every((c) => c.ok), checks }; }) },
  { name: '13-progress-cues-light-1440', url: '/progress.html', viewport: [1440, 900], theme: 'light', titleIncludes: 'مرصد التقدّم', expectedIdentity: 'progress:observatory', selectedTool: null, interactiveState: 'action-cues-visible', seed: true, mustVisible: ['#obsWorkspaceStrip', '#obsActionCues', '#obsRadarSvgWrap'], contentCheck: (p) => p.evaluate(() => { const hrefs = Array.from(document.querySelectorAll('#obsActionCues .obs-cue-item')).map((a) => a.getAttribute('href')); const hasSvg = !!document.querySelector('#obsRadarSvgWrap svg'); const checks = [{ id: 'cue-notebook', ok: hrefs.includes('notebook.html') }, { id: 'cue-glossary', ok: hrefs.includes('glossary.html') }, { id: 'cue-unit', ok: hrefs.includes('unit.html?u=basics-01') }, { id: 'radar-svg', ok: hasSvg }]; return { passed: checks.every((c) => c.ok), checks }; }) },
  { name: '14-home-light-390', url: '/index.html', viewport: [390, 844], theme: 'light', titleIncludes: 'تُرْجُمان', expectedIdentity: 'home:dashboard', selectedTool: null, interactiveState: 'mobile-390', mustVisible: ['#continueCard', '#toolGrid'], contentCheck: (p) => checkHomeContent(p, false) },
  { name: '15-book-mobile-390', url: '/book.html?b=basics', viewport: [390, 844], theme: 'light', titleIncludes: 'أساسيات', expectedIdentity: 'book:basics', selectedTool: null, interactiveState: 'mobile-chapters-collapsed', forbidText: ['الكتاب غير موجود'], mustVisible: ['#bookChaptersMobile', '.book-status-legend', '.unit-row'], contentCheck: (p) => checkBookContent(p, true) },
  { name: '16-unit-mobile-390', url: '/unit.html?u=basics-01', viewport: [390, 844], theme: 'light', titleIncludes: 'الحرفي أم التواصلي', expectedIdentity: 'unit:basics-01', selectedTool: null, interactiveState: 'mobile-tools-collapsed', forbidText: ['هذه الوحدة لم تُكتب بعد'], mustVisible: ['.lesson-plan', '#unitToolsDisclosure summary'], contentCheck: checkUnitContent },
  { name: '17-lab-mobile-360', url: '/lab.html?tool=anatomy', viewport: [360, 800], theme: 'light', titleIncludes: 'المختبر اللغوي', expectedIdentity: 'lab:anatomy', selectedTool: 'anatomy', interactiveState: 'mobile-360', mustVisible: ['#labToolGuide', '#labStage'], contentCheck: (p) => checkLabContent(p, 'anatomy') },
  { name: '18-workbench-mobile-360', url: '/workbench.html?tool=diff', viewport: [360, 800], theme: 'light', titleIncludes: 'محترف المترجم', expectedIdentity: 'workbench:diff', selectedTool: 'diff', interactiveState: 'mobile-360', mustVisible: ['#wbWorkflowBar', '#wbStage'], contentCheck: (p) => checkWorkbenchContent(p, 'diff') }
];

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.mkdirSync(path.dirname(DIAGNOSTICS_PATH), { recursive: true });

  const srv = await startEphemeralTestServer();
  const baseUrl = srv.url;
  const baseOrigin = new URL(baseUrl).origin;
  let browser;
  let browserVersion = null;
  const manifest = [];
  const diagnostics = [];
  let failed = false;
  let failureMessage = null;

  try {
    browser = await chromium.launch({ headless: true, executablePath: resolveExecPath() });
    browserVersion = browser.version();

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
      const errs = attachErrorListeners(page, baseOrigin);
      let res = null;
      try {
        res = await page.goto(baseUrl + item.url, { waitUntil: 'networkidle' });
        await settle(page);
        if (item.afterLoad) {
          await item.afterLoad(page);
          await page.waitForTimeout(200);
        }
        const { info, contentChecks } = await assertClean(page, res, item, item.theme, errs);
        const outPath = path.join(OUT_DIR, `${item.name}.png`);
        await page.screenshot({ path: outPath, fullPage: item.fullPage !== false });
        const bytes = fs.statSync(outPath).size;
        const errorCounts = {
          pageErrors: errs.pageErrors.length,
          consoleErrors: errs.consoleErrors.length,
          failedRequests: errs.failedRequests.length,
          httpErrors: errs.httpErrors.length,
          firstPartyHttpErrors: errs.httpErrors.filter((h) => h.firstParty).length
        };
        manifest.push({
          file: `${item.name}.png`,
          url: item.url,
          expectedIdentity: item.expectedIdentity,
          selectedTool: item.selectedTool,
          interactiveState: item.interactiveState,
          viewport: `${item.viewport[0]}x${item.viewport[1]}`,
          theme: info.theme,
          title: info.title,
          httpStatus: res.status(),
          fullPage: item.fullPage !== false,
          seededDemoData: !!item.seed,
          bytes,
          overflow: info.overflow,
          scrollWidth: info.scrollWidth,
          innerWidth: info.innerWidth,
          errorCounts,
          semanticAssertionsPassed: true,
          contentChecks: contentChecks.checks
        });
        diagnostics.push({
          name: item.name,
          url: item.url,
          expectedIdentity: item.expectedIdentity,
          status: 'passed',
          httpStatus: res.status(),
          errorCounts,
          errors: errs
        });
        console.log(`PASS ${item.name} (${bytes} B)`);
      } catch (routeErr) {
        diagnostics.push({
          name: item.name,
          url: item.url,
          expectedIdentity: item.expectedIdentity,
          status: 'failed',
          httpStatus: res ? res.status() : null,
          error: routeErr.message,
          errors: errs
        });
        throw routeErr;
      } finally {
        await ctx.close();
      }
    }
  } catch (err) {
    failed = true;
    failureMessage = err.message || String(err);
    console.error('V3 CAPTURE FAILED:', err.stack || err.message);
  } finally {
    if (browser) await browser.close();
    if (srv && srv.srv) {
      srv.srv.closeAllConnections?.();
      await new Promise((resolve) => srv.srv.close(resolve));
    }
    const generatedAt = new Date().toISOString();
    const provenance = {
      commitSha: resolveCommitSha(),
      platform: process.platform,
      arch: process.arch,
      nodeVersion: process.version,
      browserVersion,
      baseUrlMode: 'ephemeral-express',
      outDir: path.relative(process.cwd(), OUT_DIR) || OUT_DIR
    };
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify({
      schemaVersion: 4,
      generatedAt,
      ...provenance,
      allAssertionsPassed: !failed && manifest.length === CAPTURES.length,
      capturedCount: manifest.length,
      expectedCount: CAPTURES.length,
      captures: manifest
    }, null, 2));
    fs.writeFileSync(DIAGNOSTICS_PATH, JSON.stringify({
      schemaVersion: 1,
      generatedAt,
      ...provenance,
      allPassed: !failed && manifest.length === CAPTURES.length,
      failureMessage,
      passedCount: diagnostics.filter((d) => d.status === 'passed').length,
      failedCount: diagnostics.filter((d) => d.status === 'failed').length,
      expectedCount: CAPTURES.length,
      routes: diagnostics
    }, null, 2));
  }
  process.exit(failed ? 1 : 0);
}

run();
