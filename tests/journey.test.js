'use strict';

const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { startEphemeralTestServer } = require('./test-server');

const REPORT_PATH = process.env.TURJUMAN_JOURNEY_REPORT_PATH
  ? path.resolve(process.env.TURJUMAN_JOURNEY_REPORT_PATH)
  : null;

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

function isAllowedExternalFontUrl(rawUrl) {
  try {
    return ALLOWED_EXTERNAL_HOSTS.has(new URL(rawUrl).hostname.toLowerCase());
  } catch {
    return false;
  }
}

async function openFreshPage(browser, baseUrl, viewport = { width: 1440, height: 900 }) {
  const baseOrigin = new URL(baseUrl).origin;
  const context = await browser.newContext({ viewport, acceptDownloads: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!/fonts\.googleapis|fonts\.gstatic/i.test(txt)) {
        errors.push(`console.error: ${txt}`);
      }
    }
  });
  page.on('requestfailed', (req) => {
    if (isAllowedExternalFontUrl(req.url())) return;
    errors.push(`requestfailed: ${req.method()} ${req.url()} (${req.failure()?.errorText || 'failed'})`);
  });
  page.on('response', (res) => {
    const status = res.status();
    if (status < 400 || status >= 600) return;
    const u = res.url();
    let firstParty = false;
    try {
      firstParty = new URL(u).origin === baseOrigin;
    } catch {
      firstParty = false;
    }
    if (!firstParty && isAllowedExternalFontUrl(u)) return;
    if (firstParty) {
      errors.push(`http ${status}: ${res.request().method()} ${u}`);
    }
  });
  return { context, page, errors };
}

test('V3.1 E2E UX journey, Studio drawer focus restoration, 5 Lab tools, 5 Workbench stages, real Knowledge integration & mobile matrix', async (t) => {
  const srv = await startEphemeralTestServer();
  const baseUrl = srv.baseUrl || srv.url;
  let browser;
  const results = [];

  async function recordSubtest(name, fn) {
    const startedAt = Date.now();
    await t.test(name, async () => {
      try {
        await fn();
        results.push({ name, status: 'passed', durationMs: Date.now() - startedAt });
      } catch (err) {
        results.push({ name, status: 'failed', durationMs: Date.now() - startedAt, error: err.message });
        throw err;
      }
    });
  }

  try {
    browser = await chromium.launch({ headless: true, executablePath: resolveExecPath() });

    await recordSubtest('Home layout keeps tool strip outside dash-split and renders core modules cleanly', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#toolGrid.tool-grid-strip');
        const info = await page.evaluate(() => {
          const tg = document.getElementById('toolGrid');
          return {
            insideSplit: !!tg.closest('.dash-split'),
            cols: getComputedStyle(tg).gridTemplateColumns.split(' ').length,
            greetText: (document.getElementById('greet')?.textContent || '').trim(),
            hasContinueCta: !!document.querySelector('#continueCard a[href]'),
            hasDaily: (document.getElementById('dailyChallengeCard')?.textContent || '').trim().length > 10,
            statCells: document.querySelectorAll('#statGrid > *').length,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1
          };
        });
        assert.equal(info.insideSplit, false, '#toolGrid should be full-width below .dash-split');
        assert.equal(info.cols, 4, '#toolGrid-strip should have 4 columns at 1440px');
        assert.ok(info.greetText.length > 0, '#greet should be rendered');
        assert.equal(info.hasContinueCta, true, '#continueCard should include a CTA link');
        assert.equal(info.hasDaily, true, '#dailyChallengeCard should have content');
        assert.ok(info.statCells >= 3, '#statGrid should show KPI cells');
        assert.equal(info.overflow, false, 'Home should not overflow horizontally at 1440px');
        assert.deepEqual(errors, [], `Home runtime errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await recordSubtest('Library catalogue integrity (23 books / 672 units), search/status/reset, view modes & Book Monograph', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/library.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#libGuidedPaths .lib-path-btn');

        const integrity = await page.evaluate(() => {
          const books = window.BOOKS || [];
          let totalUnits = 0;
          let readyUnits = 0;
          let plannedUnits = 0;
          for (const b of books) {
            for (const p of (b.parts || [])) {
              for (const u of (p.units || [])) {
                totalUnits += 1;
                if (typeof u === 'string') plannedUnits += 1;
                else readyUnits += 1;
              }
            }
          }
          return {
            books: books.length,
            totalUnits,
            readyUnits,
            plannedUnits,
            renderedCards: document.querySelectorAll('#bookGrid .book-card').length
          };
        });
        assert.equal(integrity.books, 23, `Expected 23 books in manifest, got ${integrity.books}`);
        assert.equal(integrity.totalUnits, 672, `Expected 672 total units in manifest, got ${integrity.totalUnits}`);
        assert.equal(integrity.renderedCards, integrity.books, 'All manifest books should render initially');

        // Guided path filter
        await page.click('#libGuidedPaths [data-path="foundation"]');
        await page.waitForTimeout(100);
        const foundCount = await page.locator('#bookGrid .book-card').count();
        assert.ok(foundCount > 0 && foundCount < integrity.books, `Foundation path should filter catalog (${foundCount}/${integrity.books})`);
        await page.click('#libGuidedPaths [data-path="all"]');
        await page.waitForTimeout(100);

        // Search filter + reset
        await page.fill('#libSearch', 'القانونية');
        await page.waitForTimeout(120);
        const searchCount = await page.locator('#bookGrid .book-card').count();
        assert.ok(searchCount > 0 && searchCount < integrity.books, `Search should narrow books (${searchCount})`);
        await page.waitForSelector('#libResetFilters:not([hidden])');
        await page.click('#libResetFilters');
        await page.waitForTimeout(120);
        assert.equal(await page.locator('#bookGrid .book-card').count(), integrity.books, 'Reset should restore all books');

        // Status filter
        await page.click('#statusTabs [data-status="new"]');
        await page.waitForTimeout(100);
        assert.equal(await page.locator('#bookGrid .book-card').count(), integrity.books, 'Fresh profile should list all books under "new"');
        await page.click('#statusTabs [data-status="all"]');

        // View modes
        for (const mode of ['shelf', 'catalogue', 'constellation', 'editorial']) {
          await page.click(`#viewModeTabs [data-view="${mode}"]`);
          await page.waitForTimeout(100);
          const pressed = await page.locator(`#viewModeTabs [data-view="${mode}"]`).getAttribute('class');
          assert.ok(pressed && pressed.includes('is-on'), `View mode "${mode}" should activate`);
        }

        // Navigate into Book Monograph
        await page.click('a.book-card[href*="book.html?b=basics"]');
        await page.waitForURL('**/book.html?b=basics');
        await page.waitForSelector('.book-workspace.has-rail');

        const bookDesktop = await page.evaluate(() => {
          const nav = document.getElementById('chapterNav');
          const mobDetails = document.getElementById('bookChaptersMobile');
          const plannedRows = Array.from(document.querySelectorAll('.unit-row.is-planned'));
          return {
            navVisible: !!nav && getComputedStyle(nav).display !== 'none',
            mobHidden: !mobDetails || getComputedStyle(mobDetails).display === 'none',
            hasLegend: !!document.querySelector('.book-status-legend'),
            totalRows: document.querySelectorAll('.unit-row').length,
            plannedRowsAreNonLinks: plannedRows.every((el) => el.tagName !== 'A'),
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1
          };
        });
        assert.equal(bookDesktop.navVisible, true, 'Desktop chapter rail should be visible');
        assert.equal(bookDesktop.mobHidden, true, 'Mobile chapter jump <details> should be hidden on desktop');
        assert.equal(bookDesktop.hasLegend, true, 'Status legend should render');
        assert.ok(bookDesktop.totalRows >= 6, 'Expected basics book unit rows');
        assert.equal(bookDesktop.plannedRowsAreNonLinks, true, 'Any planned unit rows must be non-links');
        assert.equal(bookDesktop.overflow, false, 'Book Monograph should not overflow at 1440px');

        // Unit filter inside Book Monograph
        if (await page.locator('#bookUnitFilter').count() > 0) {
          const beforeText = await page.locator('#bookUnitFilterCount').textContent();
          await page.fill('#bookUnitFilter', 'الحرفي');
          await page.waitForTimeout(100);
          const visibleRows = await page.locator('.unit-row:not([hidden])').count();
          assert.ok(visibleRows >= 1 && visibleRows < bookDesktop.totalRows, `Book unit filter should narrow rows (${visibleRows}/${bookDesktop.totalRows})`);
          await page.fill('#bookUnitFilter', '');
          await page.waitForTimeout(100);
          assert.equal(await page.locator('#bookUnitFilterCount').textContent(), beforeText, 'Clearing unit filter should restore count');
        }

        // Mobile Monograph
        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForTimeout(120);
        const mobInfo = await page.evaluate(() => {
          const nav = document.getElementById('chapterNav');
          const mobDetails = document.getElementById('bookChaptersMobile');
          return {
            navHidden: !!nav && getComputedStyle(nav).display === 'none',
            mobVisible: !!mobDetails && getComputedStyle(mobDetails).display !== 'none',
            mobCollapsed: !!mobDetails && !mobDetails.open,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1
          };
        });
        assert.equal(mobInfo.navHidden, true, 'Desktop rail should hide at 390px');
        assert.equal(mobInfo.mobVisible, true, 'Mobile <details> jump menu should be visible at 390px');
        assert.equal(mobInfo.mobCollapsed, true, 'Mobile <details> jump menu should start collapsed');
        assert.equal(mobInfo.overflow, false, 'Book page should not overflow at 390px');
        assert.deepEqual(errors, [], `Library/Book runtime errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await recordSubtest('Reading Studio phases, controls, real bookmark/annotation, drawer focus restoration, reload persistence & quiz error', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#unitMarginBtn');
        await page.waitForSelector('.lesson-plan');

        const studioMeta = await page.evaluate(() => ({
          unitId: window.UNIT_DATA?.id,
          phases: document.querySelectorAll('.lesson-plan li a[data-phase]').length,
          stickyPos: getComputedStyle(document.querySelector('.lesson-plan')).position,
          hasStudio: !!document.getElementById('trStudio'),
          hasDecisionMap: !!document.getElementById('decisionMap')
        }));
        assert.equal(studioMeta.unitId, 'basics-01');
        assert.equal(studioMeta.phases, 5, 'Expected 5 lesson phases');
        assert.equal(studioMeta.stickyPos, 'sticky', '.lesson-plan should be sticky');
        assert.equal(studioMeta.hasStudio, true);
        assert.equal(studioMeta.hasDecisionMap, true);

        // Reading controls: font scale & bilingual toggle
        const prevScale = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--read-scale') || document.documentElement.dataset.fontScale || '');
        await page.click('#unitFontUp');
        await page.click('#unitBilingualBtn');
        await page.waitForTimeout(80);
        const prefsAfter = await page.evaluate(() => JSON.parse(localStorage.getItem('mutarjim.prefs.v2') || '{}'));
        assert.ok(prefsAfter.bilingualLayout === 'parallel', `Expected parallel bilingualLayout after toggle, got ${JSON.stringify(prefsAfter)}`);
        assert.ok(prevScale !== null);

        // Real bookmark & real annotation UI
        await page.click('.sec-bm-btn >> nth=0');
        await page.click('.sec-ann-btn >> nth=0');
        await page.waitForSelector('.sec-ann-form');
        await page.fill('.sec-ann-note', 'ملاحظة اختبار حقيقية من واجهة الدرس');
        await page.click('.sec-ann-form button[type="submit"]');
        await page.waitForSelector('.sec-ann-card');

        // Open drawer -> verify focus moves into drawer
        await page.click('#unitMarginBtn');
        await page.waitForSelector('#marginDrawer:not([hidden])');
        assert.equal(await page.evaluate(() => document.getElementById('marginBackdrop').hidden), false, '#marginBackdrop should appear');
        assert.equal(await page.evaluate(() => document.getElementById('marginDrawer').contains(document.activeElement)), true, 'Focus should move into #marginDrawer on open');

        // Switch tab -> focus stays on newly rendered active tab
        await page.click('#marginDrawer [data-drawer-tab="context"]');
        await page.waitForSelector('#marginDrawer [data-drawer-tab="context"].is-on');
        assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-drawer-tab')), 'context', 'Focus should remain on active tab after switch');

        // Close with Escape -> focus restored to #unitMarginBtn
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => document.getElementById('marginDrawer').hidden === true);
        assert.equal(await page.evaluate(() => document.activeElement?.id), 'unitMarginBtn', 'Escape close should restore focus to #unitMarginBtn');

        // Re-open & close via backdrop -> focus restored to #unitMarginBtn
        await page.click('#unitMarginBtn');
        await page.waitForSelector('#marginDrawer:not([hidden])');
        await page.evaluate(() => document.getElementById('marginBackdrop').click());
        await page.waitForFunction(() => document.getElementById('marginDrawer').hidden === true);
        assert.equal(await page.evaluate(() => document.activeElement?.id), 'unitMarginBtn', 'Backdrop close should restore focus to #unitMarginBtn');

        // Re-open & close via close button -> focus restored to #unitMarginBtn
        await page.click('#unitMarginBtn');
        await page.waitForSelector('#closeMarginDrawer');
        await page.click('#closeMarginDrawer');
        await page.waitForFunction(() => document.getElementById('marginDrawer').hidden === true);
        assert.equal(await page.evaluate(() => document.activeElement?.id), 'unitMarginBtn', 'Close button should restore focus to #unitMarginBtn');

        // Complete quiz with one intentional wrong answer & rest correct
        const quizLen = await page.evaluate(() => window.UNIT_DATA.quiz.length);
        for (let qi = 0; qi < quizLen; qi++) {
          const optIdx = await page.evaluate((idx) => {
            const ans = window.UNIT_DATA.quiz[idx].answer;
            return idx === 0 ? (ans === 0 ? 1 : 0) : ans;
          }, qi);
          await page.click(`#quiz .q[data-q="${qi}"] .opt[data-o="${optIdx}"]`);
        }
        await page.waitForSelector('#quizResult:not([hidden])');
        const nbCount = await page.evaluate(() => JSON.parse(localStorage.getItem('mutarjim.notebook.basics-01') || '[]').length);
        assert.equal(nbCount, 1, 'Expected 1 real wrong quiz answer saved to mutarjim.notebook.basics-01');

        // Reload and verify persistence
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#unitMarginBtn');
        const btnText = await page.locator('#unitMarginBtn').textContent();
        assert.ok(btnText && btnText.includes('٢'), `Expected persisted bookmark + annotation count (٢) in #unitMarginBtn, got "${btnText}"`);
        await page.click('#unitMarginBtn');
        const drawerText = (await page.locator('#marginDrawer .margin-drawer-body').textContent()) || '';
        assert.ok(drawerText.includes('ملاحظة اختبار حقيقية من واجهة الدرس'), 'Saved annotation should persist after reload');

        assert.deepEqual(errors, [], `Studio runtime errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await recordSubtest('Linguistic Lab executes real operations across all 5 tools', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/lab.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#labToolGuide .v4-guide-bridge');
        const seenGuides = new Set();

        // 1. Anatomy
        seenGuides.add(((await page.locator('#labToolGuide').textContent()) || '').trim());
        await page.click('[data-anat-idx="1"]');
        await page.click('[data-anat-var="1"]');
        assert.ok(await page.locator('#labStage .anat-token').count() > 0, 'Anatomy should render tokens after switching sentence & variant');

        // 2. Spectrum
        await page.click('#labToolTabs [data-tool="spectrum"]');
        await page.waitForSelector('[data-spec-word]');
        seenGuides.add(((await page.locator('#labToolGuide').textContent()) || '').trim());
        await page.click('[data-spec-word="1"]');
        await page.click('[data-spec-dom] >> nth=1');
        await page.click('[data-spec-sense] >> nth=0');
        await page.click('#specAddGlossaryBtn');
        await page.waitForTimeout(80);
        const specMsg = ((await page.locator('#specMsg').textContent()) || '').trim();
        assert.ok(specMsg.length > 0, 'Spectrum should show confirmation status after adding to glossary');

        // 3. Register
        await page.click('#labToolTabs [data-tool="register"]');
        await page.waitForSelector('[data-reg-study]');
        seenGuides.add(((await page.locator('#labToolGuide').textContent()) || '').trim());
        await page.click('[data-reg-study="1"]');
        await page.fill('#regPracticeTa', 'صياغة تجريبية لاختبار مقارنة النبرة');
        await page.waitForTimeout(80);
        await page.waitForSelector('#regPracticeDiff:not([hidden])');
        await page.click('#regSavePortfolioBtn');
        await page.waitForTimeout(80);
        assert.ok(((await page.locator('#regSavedMsg').textContent()) || '').trim().length > 0, 'Register should confirm saving to portfolio');

        // 4. Collocations
        await page.click('#labToolTabs [data-tool="collocations"]');
        await page.waitForSelector('#colSearchInp');
        seenGuides.add(((await page.locator('#labToolGuide').textContent()) || '').trim());
        await page.click('[data-col-save] >> nth=0');
        await page.click('[data-col-cmp] >> nth=0');
        await page.click('[data-col-tab="saved"]');
        await page.waitForTimeout(80);
        assert.ok(await page.locator('[data-col-unsave]').count() >= 1, 'Saved collocation should appear in saved tab');

        // 5. Corpus
        await page.click('#labToolTabs [data-tool="corpus"]');
        await page.waitForSelector('#corSearchInp');
        seenGuides.add(((await page.locator('#labToolGuide').textContent()) || '').trim());
        await page.fill('#corSearchInp', 'الترجمة');
        await page.waitForTimeout(100);
        if (await page.locator('[data-cor-save]').count() > 0) {
          await page.click('[data-cor-save] >> nth=0');
          await page.waitForTimeout(60);
          const saveBtnTxt = await page.locator('[data-cor-save] >> nth=0').textContent();
          assert.ok(saveBtnTxt && saveBtnTxt.includes('مجموعتي'), `Expected corpus excerpt saved state, got "${saveBtnTxt}"`);
        }

        assert.equal(seenGuides.size, 5, 'Each Lab tool should render a unique contextual guide');
        const bridgeHref = await page.locator('#labToolGuide .v4-guide-bridge').getAttribute('href');
        assert.ok(bridgeHref && bridgeHref.startsWith('workbench.html'), `Lab bridge should link to workbench.html (${bridgeHref})`);
        assert.deepEqual(errors, [], `Lab runtime errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await recordSubtest('Translator Workbench executes real operations across all 5 stages & exports portfolio JSON', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/workbench.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#wbWorkflowBar .v4-wf-step');
        assert.equal(await page.locator('#wbWorkflowBar .v4-guide-bridge').getAttribute('href'), 'lab.html');

        // 1. Diff
        await page.fill('#diffDraftA', 'المسودة الأولى للاختبار');
        await page.fill('#diffDraftB', 'المسودة الثانية المنقحة');
        await page.click('#diffSwapBtn');
        await page.waitForTimeout(80);
        assert.equal(await page.inputValue('#diffDraftA'), 'المسودة الثانية المنقحة', 'Diff swap should exchange drafts');
        await page.click('#diffToQaBtn');
        await page.waitForSelector('#qaSrcInput');
        assert.equal(await page.locator('#wbWorkflowBar [data-wf-tool="qa"]').getAttribute('aria-current'), 'step');

        // 2. QA
        await page.fill('#qaSrcInput', 'The agreement shall enter into force immediately.');
        await page.fill('#qaTrgInput', 'تسري هذه الاتفاقية فوراً.');
        await page.fill('#qaNoteInput', 'تدقيق أولي مكتمل');
        await page.click('#qaSaveAllBtn');
        await page.waitForTimeout(80);
        await page.click('#qaToRadarBtn');
        await page.waitForSelector('#rubricTitleInput');
        assert.equal(await page.locator('#wbWorkflowBar [data-wf-tool="radar"]').getAttribute('aria-current'), 'step');

        // 3. Radar
        await page.fill('#rubricTitleInput', 'تقييم عقد تجريبي');
        await page.click('[data-rub-dim][data-rub-score="4"] >> nth=0');
        await page.fill('#rubricNotesInput', 'انضباط مصطلحي جيد');
        await page.click('#saveRubricBtn');
        await page.waitForTimeout(80);

        // 4. Simulator
        await page.click('#wbWorkflowBar [data-wf-tool="simulator"]');
        await page.waitForSelector('[data-sim-opt]');
        await page.click('[data-sim-opt] >> nth=0');
        await page.click('#simNextBtn');
        await page.waitForTimeout(80);
        await page.click('[data-sim-jump="5"]');
        await page.waitForSelector('#simDraftInput');
        await page.fill('#simDraftInput', 'صياغة محاكاة اختبارية كاملة');
        await page.fill('#simJustInput', 'اختيار سجل قانوني محكم');
        await page.click('#simSaveRunBtn');
        await page.waitForTimeout(80);

        // 5. Portfolio + real JSON export download
        await page.click('#wbWorkflowBar [data-wf-tool="portfolio"]');
        await page.waitForSelector('#pfToggleFormBtn');
        await page.click('#pfToggleFormBtn');
        await page.waitForSelector('#pfCaseForm');
        await page.fill('#pfTitleInp', 'دراسة حالة اختبارية');
        await page.fill('#pfSrcInp', 'The court dismissed the appeal.');
        await page.fill('#pfDraft0Inp', 'المحكمة رفضت الاستئناف.');
        await page.fill('#pfFinalInp', 'قضت المحكمة برد الاستئناف.');
        await page.click('#pfCaseForm button[type="submit"]');
        await page.waitForSelector('#pfExportJsonBtn');

        const [download] = await Promise.all([
          page.waitForEvent('download'),
          page.click('#pfExportJsonBtn')
        ]);
        const dlPath = await download.path();
        assert.ok(dlPath && fs.existsSync(dlPath), 'Portfolio export should trigger a real downloadable JSON file');
        const exported = JSON.parse(fs.readFileSync(dlPath, 'utf8'));
        assert.ok(Array.isArray(exported) ? exported.length >= 1 : Object.keys(exported).length >= 1, 'Exported JSON should contain portfolio data');

        assert.deepEqual(errors, [], `Workbench runtime errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await recordSubtest('Real UI-driven Knowledge integration: Glossary form -> Quiz error -> Annotation -> Progress cues -> Studio drawer', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        // 1. Add term via real Glossary form (no localStorage seeding)
        await page.goto(`${baseUrl}/glossary.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#termForm');
        await page.fill('#termEn', 'skopos');
        await page.fill('#termAr', 'الغائية الوظيفية');
        await page.fill('#termNote', 'أولوية غرض النص الهدف');
        await page.click('#termForm button[type="submit"]');
        await page.waitForTimeout(100);
        const termListText = (await page.locator('#termList').textContent()) || '';
        assert.ok(termListText.includes('skopos') && termListText.includes('الغائية الوظيفية'), 'Glossary form should persist and display new term');

        // 2. Real Studio bookmark, annotation, and wrong quiz answer
        await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('.sec-bm-btn');
        await page.click('.sec-bm-btn >> nth=0');
        await page.click('.sec-ann-btn >> nth=0');
        await page.waitForSelector('.sec-ann-form');
        await page.fill('.sec-ann-note', 'ربط بين الغاية والصياغة');
        await page.click('.sec-ann-form button[type="submit"]');
        const wrongIdx = await page.evaluate(() => (window.UNIT_DATA.quiz[0].answer === 0 ? 1 : 0));
        const expectedQ = await page.evaluate(() => window.UNIT_DATA.quiz[0].q.replace(/<[^>]+>/g, ''));
        await page.click(`#quiz .q[data-q="0"] .opt[data-o="${wrongIdx}"]`);
        await page.waitForTimeout(80);

        // 3. Progress observatory cues link back cleanly
        await page.goto(`${baseUrl}/progress.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#obsActionCues:not([hidden])');
        const cueLinks = await page.locator('#obsActionCues .obs-cue-item').evaluateAll((els) => els.map((el) => el.getAttribute('href')));
        assert.ok(cueLinks.includes('notebook.html'), 'Progress cues should link to notebook.html');
        assert.ok(cueLinks.includes('glossary.html'), 'Progress cues should link to glossary.html');
        assert.ok(cueLinks.includes('unit.html?u=basics-01'), 'Progress cues should link back to basics-01');

        // 4. Studio drawer shows real quiz error (context tab) and bookmark/annotation (margins tab)
        await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#unitMarginBtn');
        await page.click('#unitMarginBtn');
        const marginsText = (await page.locator('#marginDrawer .margin-drawer-body').textContent()) || '';
        assert.ok(marginsText.includes('ربط بين الغاية والصياغة'), 'Margins tab should display real annotation');
        await page.click('#marginDrawer [data-drawer-tab="context"]');
        const ctxText = (await page.locator('#marginDrawer .margin-drawer-body').textContent()) || '';
        assert.ok(ctxText.includes(expectedQ), 'Context tab should display real quiz error saved from Studio quiz');
        assert.equal(ctxText.includes('<em>'), false, 'Context tab should not expose raw HTML tags');

        assert.deepEqual(errors, [], `Real UI Knowledge integration errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await recordSubtest('Seeded fixture check: unit-linked glossary term renders in Studio context drawer', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded' });
        await page.evaluate(() => {
          localStorage.setItem('mutarjim.glossary', JSON.stringify([
            { en: 'equivalence', ar: 'التكافؤ', note: 'مفهوم تأسيسي', unitId: 'basics-01', bookId: 'basics', status: 'learning', at: new Date().toISOString() }
          ]));
        });
        await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#unitMarginBtn');
        await page.click('#unitMarginBtn');
        await page.click('#marginDrawer [data-drawer-tab="context"]');
        const ctxText = (await page.locator('#marginDrawer .margin-drawer-body').textContent()) || '';
        assert.ok(ctxText.includes('equivalence') && ctxText.includes('التكافؤ'), 'Studio context tab should display unit-linked glossary term fixture');
        assert.deepEqual(errors, [], `Seeded context fixture errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await recordSubtest('Mobile viewport matrix (360x800, 390x844, 430x932) has zero horizontal overflow', async () => {
      const viewports = [
        { width: 360, height: 800 },
        { width: 390, height: 844 },
        { width: 430, height: 932 }
      ];
      const routes = ['/index.html', '/library.html', '/book.html?b=basics', '/unit.html?u=basics-01', '/lab.html', '/workbench.html', '/progress.html'];
      for (const vp of viewports) {
        const { context, page, errors } = await openFreshPage(browser, baseUrl, vp);
        try {
          for (const route of routes) {
            await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' });
            await page.waitForTimeout(100);
            const m = await page.evaluate(() => ({
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
              scrollW: document.documentElement.scrollWidth,
              innerW: window.innerWidth
            }));
            assert.equal(m.overflow, false, `Overflow on ${route} at ${vp.width}x${vp.height} (${m.scrollW} > ${m.innerW})`);
          }
          assert.deepEqual(errors, [], `Mobile errors at ${vp.width}x${vp.height}: ${errors.join('; ')}`);
        } finally {
          await context.close();
        }
      }
    });
  } finally {
    if (browser) await browser.close();
    if (srv && srv.srv) {
      srv.srv.closeAllConnections?.();
      await new Promise((resolve) => srv.srv.close(resolve));
    }
    if (REPORT_PATH) {
      fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
      fs.writeFileSync(REPORT_PATH, JSON.stringify({
        schemaVersion: 1,
        generatedAt: new Date().toISOString(),
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.version,
        passedCount: results.filter((r) => r.status === 'passed').length,
        failedCount: results.filter((r) => r.status === 'failed').length,
        tests: results
      }, null, 2));
    }
  }
});
