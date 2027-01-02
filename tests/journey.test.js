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
    const reqUrl = req.url();
    const errText = req.failure()?.errorText || 'failed';
    if (isAllowedExternalFontUrl(reqUrl)) return;
    // Mirror browser.test.js: local bundled .woff2 font requests can emit net::ERR_ABORTED
    // when Playwright navigates away or reloads before the font download completes.
    const isBenignLocalFontAbort =
      errText === 'net::ERR_ABORTED' &&
      reqUrl.startsWith(baseOrigin) &&
      /\/fonts\/files\/[^/?#]+\.woff2(?:[?#].*)?$/i.test(reqUrl);
    if (isBenignLocalFontAbort) return;
    errors.push(`requestfailed: ${req.method()} ${reqUrl} (${errText})`);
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

test('V3.2 E2E UX journey, modal drawer accessibility & deletion reliability, full Lab/Workbench persistence, Knowledge integration & 6-viewport matrix', async (t) => {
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

        await page.click('#libGuidedPaths [data-path="foundation"]');
        await page.waitForTimeout(100);
        const foundCount = await page.locator('#bookGrid .book-card').count();
        assert.ok(foundCount > 0 && foundCount < integrity.books, `Foundation path should filter catalog (${foundCount}/${integrity.books})`);
        await page.click('#libGuidedPaths [data-path="all"]');
        await page.waitForTimeout(100);

        await page.fill('#libSearch', 'القانونية');
        await page.waitForTimeout(120);
        const searchCount = await page.locator('#bookGrid .book-card').count();
        assert.ok(searchCount > 0 && searchCount < integrity.books, `Search should narrow books (${searchCount})`);
        await page.waitForSelector('#libResetFilters:not([hidden])');
        await page.click('#libResetFilters');
        await page.waitForTimeout(120);
        assert.equal(await page.locator('#bookGrid .book-card').count(), integrity.books, 'Reset should restore all books');

        await page.click('#statusTabs [data-status="new"]');
        await page.waitForTimeout(100);
        assert.equal(await page.locator('#bookGrid .book-card').count(), integrity.books, 'Fresh profile should list all books under "new"');
        await page.click('#statusTabs [data-status="all"]');

        for (const mode of ['shelf', 'catalogue', 'constellation', 'editorial']) {
          await page.click(`#viewModeTabs [data-view="${mode}"]`);
          await page.waitForTimeout(100);
          const cls = await page.locator(`#viewModeTabs [data-view="${mode}"]`).getAttribute('class');
          assert.ok(cls && cls.includes('is-on'), `View mode "${mode}" should activate`);
        }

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

    await recordSubtest('Reading Studio margin drawer modal accessibility, focus trap, live deletion (bookmarks & annotations), empty states & mobile focus restoration', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#unitMarginBtn');
        await page.waitForSelector('.lesson-plan');

        // Verify modal dialog ARIA wiring on trigger and drawer
        const ariaMeta = await page.evaluate(() => {
          const btn = document.getElementById('unitMarginBtn');
          const d = document.getElementById('marginDrawer');
          return {
            btnHasPopup: btn?.getAttribute('aria-haspopup'),
            btnControls: btn?.getAttribute('aria-controls'),
            drawerRole: d?.getAttribute('role'),
            drawerModal: d?.getAttribute('aria-modal'),
            drawerLabelledBy: d?.getAttribute('aria-labelledby')
          };
        });
        assert.equal(ariaMeta.btnHasPopup, 'dialog');
        assert.equal(ariaMeta.btnControls, 'marginDrawer');
        assert.equal(ariaMeta.drawerRole, 'dialog');
        assert.equal(ariaMeta.drawerModal, 'true');
        assert.equal(ariaMeta.drawerLabelledBy, 'marginDrawerTitle');

        // Create TWO real bookmarks via UI (no localStorage seeding)
        await page.click('.sec-bm-btn >> nth=0');
        await page.click('.sec-bm-btn >> nth=1');
        assert.equal(await page.evaluate(() => PF.bookmarks('basics-01').length), 2);

        // Pick a real plain-text snippet inside section 0 for highlight test
        const quoteText = await page.evaluate(() => {
          const sec0 = document.querySelector('.sub[data-sec-idx]');
          const walker = document.createTreeWalker(sec0, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
              const p = node.parentElement;
              if (!p || p.closest('.sec-margin-host, .sub-head, button, textarea, input, select, mark')) return NodeFilter.FILTER_REJECT;
              return node.nodeValue && node.nodeValue.trim().length >= 12 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
            }
          });
          const tn = walker.nextNode();
          return tn ? tn.nodeValue.trim().slice(0, 14) : '';
        });
        assert.ok(quoteText.length >= 6, 'Expected real section text snippet for inline highlight test');

        // Create TWO real annotations (first with quote highlight, second plain note)
        await page.click('.sec-ann-btn >> nth=0');
        await page.waitForSelector('.sec-ann-form');
        await page.fill('.sec-ann-quote-inp', quoteText);
        await page.fill('.sec-ann-note', 'الحاشية الأولى المظللة');
        await page.click('.sec-ann-form button[type="submit"]');
        await page.waitForSelector('mark.manuscript-hl');

        await page.click('.sec-ann-btn >> nth=1');
        await page.waitForSelector('.sec-ann-form');
        await page.fill('.sec-ann-note', 'الحاشية الثانية الباقية');
        await page.click('.sec-ann-form button[type="submit"]');
        assert.equal(await page.evaluate(() => PF.annotations('basics-01').length), 2);

        // Open drawer -> verify isolation, scroll lock, heading, initial focus
        await page.click('#unitMarginBtn');
        await page.waitForSelector('#marginDrawer:not([hidden])');
        const openState = await page.evaluate(() => ({
          backdropVisible: !document.getElementById('marginBackdrop').hidden,
          stageInert: document.getElementById('stage').hasAttribute('inert'),
          crumbAriaHidden: document.querySelector('.unit-crumb').getAttribute('aria-hidden'),
          docOverflow: document.documentElement.style.overflow,
          titleText: document.getElementById('marginDrawerTitle')?.textContent?.trim(),
          focusInside: document.getElementById('marginDrawer').contains(document.activeElement),
          activeTabId: document.querySelector('#marginDrawer [role="tab"][aria-selected="true"]')?.id,
          panelLabelledBy: document.querySelector('#marginDrawer [role="tabpanel"]')?.getAttribute('aria-labelledby')
        }));
        assert.equal(openState.backdropVisible, true);
        assert.equal(openState.stageInert, true, '#stage should be inert while modal drawer is open');
        assert.equal(openState.crumbAriaHidden, 'true', '.unit-crumb should be aria-hidden while modal drawer is open');
        assert.equal(openState.docOverflow, 'hidden', 'Background scrolling should be locked');
        assert.equal(openState.titleText, 'مكتب الهوامش والسياق');
        assert.equal(openState.focusInside, true);
        assert.equal(openState.activeTabId, 'marginTab-margins');
        assert.equal(openState.panelLabelledBy, 'marginTab-margins');

        // Verify Tab / Shift+Tab focus trap stays inside drawer
        for (let i = 0; i < 12; i++) {
          await page.keyboard.press('Tab');
          assert.equal(
            await page.evaluate(() => document.getElementById('marginDrawer').contains(document.activeElement)),
            true,
            `Tab step ${i + 1} escaped #marginDrawer`
          );
        }
        await page.focus('#closeMarginDrawer');
        await page.keyboard.press('Shift+Tab');
        assert.equal(
          await page.evaluate(() => document.getElementById('marginDrawer').contains(document.activeElement)),
          true,
          'Shift+Tab from first control should wrap inside #marginDrawer'
        );

        // Verify Arrow key tab switching & ARIA updates
        await page.focus('#marginTab-margins');
        await page.keyboard.press('ArrowLeft');
        assert.equal(await page.evaluate(() => document.activeElement?.id), 'marginTab-context');
        assert.equal(await page.evaluate(() => document.getElementById('marginTab-context').getAttribute('aria-selected')), 'true');
        assert.equal(await page.evaluate(() => document.getElementById('marginTab-margins').getAttribute('tabindex')), '-1');
        await page.keyboard.press('ArrowRight');
        assert.equal(await page.evaluate(() => document.activeElement?.id), 'marginTab-margins');

        // DELETE BOOKMARK 1 (live inside open drawer)
        const bmCardsBefore = await page.locator('#marginDrawer [data-bm-card]').count();
        assert.equal(bmCardsBefore, 2);
        const firstBmSec = await page.locator('#marginDrawer [data-bm-card] >> nth=0').getAttribute('data-bm-card');
        await page.click('#marginDrawer [data-del-bm] >> nth=0');
        assert.equal(await page.locator('#marginDrawer [data-bm-card]').count(), 1, 'Deleted bookmark card must disappear immediately');
        assert.equal(await page.locator(`#marginDrawer [data-bm-card="${firstBmSec}"]`).count(), 0);
        assert.equal(await page.evaluate(() => document.getElementById('marginDrawer').hidden), false, 'Drawer must stay open after deletion');
        assert.equal(await page.evaluate(() => document.getElementById('marginTab-margins').getAttribute('aria-selected')), 'true', 'Active tab must remain margins');
        assert.equal(await page.evaluate(() => document.getElementById('marginDrawer').contains(document.activeElement)), true, 'Focus must stay meaningful inside drawer after bookmark deletion');
        assert.ok(((await page.locator('#unitMarginBtn').textContent()) || '').includes('٣'), 'Trigger count should drop from ٤ to ٣ immediately');

        // DELETE FINAL BOOKMARK -> verify empty state
        await page.click('#marginDrawer [data-del-bm] >> nth=0');
        assert.equal(await page.locator('#marginDrawer [data-bm-card]').count(), 0);
        const bmGroupText = (await page.locator('#marginDrawer [data-margin-group="bookmarks"]').textContent()) || '';
        assert.ok(bmGroupText.includes('استخدم «حفظ علامة»'), 'Bookmarks empty state should appear after deleting final bookmark');

        // DELETE QUOTED ANNOTATION (verify inline <mark> unwraps AND other annotation remains)
        const quotedCard = page.locator('#marginDrawer [data-ann-card]', { hasText: 'الحاشية الأولى المظللة' });
        assert.equal(await quotedCard.count(), 1);
        await quotedCard.locator('[data-del-ann]').click();
        assert.equal(await page.locator('#marginDrawer [data-ann-card]', { hasText: 'الحاشية الأولى المظللة' }).count(), 0, 'Deleted annotation card must disappear immediately');
        assert.equal(await page.locator('#stage mark.manuscript-hl').count(), 0, 'Inline highlight mark must be removed on annotation deletion');
        assert.equal(await page.locator('#marginDrawer [data-ann-card]', { hasText: 'الحاشية الثانية الباقية' }).count(), 1, 'Other annotation must remain visible');
        assert.equal(await page.evaluate(() => document.getElementById('marginDrawer').contains(document.activeElement)), true, 'Focus must stay inside drawer after annotation deletion');

        // DELETE FINAL ANNOTATION -> verify empty state & zero count
        await page.click('#marginDrawer [data-del-ann] >> nth=0');
        assert.equal(await page.locator('#marginDrawer [data-ann-card]').count(), 0);
        const annGroupText = (await page.locator('#marginDrawer [data-margin-group="annotations"]').textContent()) || '';
        assert.ok(annGroupText.includes('ظلّل أي عبارة في الدرس'), 'Annotations empty state should appear');
        assert.equal((await page.locator('#unitMarginBtn').textContent())?.trim(), 'الهوامش والعلامات', 'Count badge should clear when empty');

        // Escape close -> isolation restored + focus restored to #unitMarginBtn
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => document.getElementById('marginDrawer').hidden === true);
        assert.equal(await page.evaluate(() => document.getElementById('stage').hasAttribute('inert')), false, '#stage inert must be removed on close');
        assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '', 'Scroll lock must be restored on close');
        assert.equal(await page.evaluate(() => document.activeElement?.id), 'unitMarginBtn');

        // Backdrop click & close button restoration
        await page.click('#unitMarginBtn');
        await page.waitForSelector('#marginDrawer:not([hidden])');
        await page.evaluate(() => document.getElementById('marginBackdrop').click());
        await page.waitForFunction(() => document.getElementById('marginDrawer').hidden === true);
        assert.equal(await page.evaluate(() => document.activeElement?.id), 'unitMarginBtn');

        await page.click('#unitMarginBtn');
        await page.waitForSelector('#closeMarginDrawer');
        await page.click('#closeMarginDrawer');
        await page.waitForFunction(() => document.getElementById('marginDrawer').hidden === true);
        assert.equal(await page.evaluate(() => document.activeElement?.id), 'unitMarginBtn');

        // Reload and verify ALL deletions persisted
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#unitMarginBtn');
        assert.equal(await page.evaluate(() => PF.bookmarks('basics-01').length), 0);
        assert.equal(await page.evaluate(() => PF.annotations('basics-01').length), 0);
        assert.equal(await page.locator('#stage mark.manuscript-hl').count(), 0);

        // Mobile 390x844 focus restoration to #unitToolsDisclosure summary
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#unitToolsDisclosure summary');
        const isOpenMob = await page.evaluate(() => document.getElementById('unitToolsDisclosure').open);
        if (!isOpenMob) await page.click('#unitToolsDisclosure summary');
        await page.click('#unitMarginBtn');
        await page.waitForSelector('#marginDrawer:not([hidden])');
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => document.getElementById('marginDrawer').hidden === true);
        assert.equal(
          await page.evaluate(() => document.activeElement?.matches('#unitToolsDisclosure summary')),
          true,
          'On mobile with collapsed tools, closing drawer should restore focus to #unitToolsDisclosure summary'
        );

        assert.deepEqual(errors, [], `Studio modal/deletion runtime errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await recordSubtest('Linguistic Lab verifies real outputs, persistence & removal across all 5 tools', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/lab.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#labToolGuide .v4-guide-bridge');
        const seenGuides = new Set();

        // 1. Anatomy — verify tokens/analysis change across example & variant
        seenGuides.add(((await page.locator('#labToolGuide').textContent()) || '').trim());
        const anatInitial = await page.locator('#labStage').textContent();
        await page.click('[data-anat-idx="1"]');
        await page.waitForTimeout(80);
        const anatAfterIdx = await page.locator('#labStage').textContent();
        assert.notEqual(anatAfterIdx, anatInitial, 'Anatomy analysis should change when selecting another example');
        const anatBeforeVar = await page.locator('.anat-implication, .anat-variants, #labStage').first().textContent();
        await page.click('[data-anat-var="1"]');
        await page.waitForTimeout(80);
        const anatAfterVar = await page.locator('.anat-implication, .anat-variants, #labStage').first().textContent();
        assert.notEqual(anatAfterVar, anatBeforeVar, 'Anatomy output should update when changing variant');
        assert.ok(await page.locator('#labStage .anat-token').count() > 0, 'Anatomy should render linguistic tokens');

        // 2. Spectrum — select word/domain/sense, save, verify PF.glossary() AND reload persistence
        await page.click('#labToolTabs [data-tool="spectrum"]');
        await page.waitForSelector('[data-spec-word]');
        seenGuides.add(((await page.locator('#labToolGuide').textContent()) || '').trim());
        await page.click('[data-spec-word="1"]');
        if (await page.locator('[data-spec-dom]').count() > 1) {
          await page.click('[data-spec-dom] >> nth=1');
        }
        await page.click('[data-spec-sense] >> nth=0');
        await page.click('#specAddGlossaryBtn');
        await page.waitForTimeout(80);
        const savedSpecTerms = await page.evaluate(() => PF.glossary());
        assert.ok(savedSpecTerms.length >= 1, 'Spectrum save should persist an actual entry in PF.glossary()');
        const savedWord = savedSpecTerms[0].en;
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#labToolTabs');
        assert.equal(
          await page.evaluate((w) => PF.glossary().some((t) => t.en === w), savedWord),
          true,
          'Spectrum glossary term should survive page reload'
        );

        // 3. Register — enter draft, verify comparison output, save to portfolio, verify PF.portfolioItems()
        await page.click('#labToolTabs [data-tool="register"]');
        await page.waitForSelector('[data-reg-study]');
        seenGuides.add(((await page.locator('#labToolGuide').textContent()) || '').trim());
        await page.click('[data-reg-study="1"]');
        await page.fill('#regPracticeTa', 'صياغة تجريبية لاختبار مقارنة النبرة والأسلوب');
        await page.waitForSelector('#regPracticeDiff:not([hidden])');
        const regDiffTxt = ((await page.locator('#regPracticeDiff').textContent()) || '').trim();
        assert.ok(regDiffTxt.length > 15, 'Register comparison output should contain meaningful analysis');
        await page.click('#regSavePortfolioBtn');
        await page.waitForTimeout(80);
        assert.ok(await page.evaluate(() => PF.portfolioItems().length >= 1), 'Register save should persist an entry in PF.portfolioItems()');

        // 4. Collocations — save, inspect saved tab & PF.savedCollocations(), remove, verify removal
        await page.click('#labToolTabs [data-tool="collocations"]');
        await page.waitForSelector('[data-col-save]');
        seenGuides.add(((await page.locator('#labToolGuide').textContent()) || '').trim());
        await page.click('[data-col-save] >> nth=0');
        await page.waitForTimeout(80);
        const savedCols = await page.evaluate(() => PF.savedCollocations());
        assert.equal(savedCols.length, 1, 'Collocation save should persist in PF.savedCollocations()');
        await page.click('[data-col-tab="saved"]');
        await page.waitForSelector('[data-col-unsave]');
        const savedColText = (await page.locator('#labStage').textContent()) || '';
        assert.ok(savedColText.includes(savedCols[0].en || savedCols[0].ar || ''), 'Saved collocation content should appear in saved tab');
        await page.click('[data-col-unsave] >> nth=0');
        await page.waitForTimeout(80);
        assert.equal(await page.evaluate(() => PF.savedCollocations().length), 0, 'Collocation removal should persist');
        assert.equal(await page.locator('[data-col-unsave]').count(), 0, 'Removed collocation should disappear immediately');

        // 5. Corpus — deterministic supported query derived from CORPUS, save, view saved, remove (no silent skips!)
        await page.click('#labToolTabs [data-tool="corpus"]');
        await page.waitForSelector('#corSearchInp');
        seenGuides.add(((await page.locator('#labToolGuide').textContent()) || '').trim());
        const queryWord = await page.evaluate(() => {
          const row = (window.CORPUS_INDEX || [])[0];
          return row ? (row.en || '').split(/\s+/).find((w) => w.replace(/[^a-z]/gi, '').length >= 4) || 'the' : 'the';
        });
        const cleanQuery = queryWord.replace(/[^a-z]/gi, '');
        await page.fill('#corSearchInp', cleanQuery);
        await page.waitForTimeout(100);
        const corMatchCount = await page.locator('[data-cor-save]').count();
        assert.ok(corMatchCount >= 1, `Corpus query "${cleanQuery}" unexpectedly returned 0 results`);
        await page.click('[data-cor-save] >> nth=0');
        await page.waitForTimeout(80);
        assert.equal(await page.evaluate(() => PF.savedCorpusExamples().length), 1, 'Corpus excerpt should save to PF.savedCorpusExamples()');
        await page.click('#corSavedToggle');
        await page.waitForTimeout(80);
        assert.equal(await page.locator('[data-cor-save]').count(), 1, 'Saved corpus view should display the saved excerpt');
        await page.click('[data-cor-save] >> nth=0');
        await page.waitForTimeout(80);
        assert.equal(await page.evaluate(() => PF.savedCorpusExamples().length), 0, 'Toggling saved corpus item should remove it');

        assert.equal(seenGuides.size, 5, 'Each Lab tool should render a unique contextual guide');
        const bridgeHref = await page.locator('#labToolGuide .v4-guide-bridge').getAttribute('href');
        assert.ok(bridgeHref && bridgeHref.startsWith('workbench.html'), `Lab bridge should link to workbench.html (${bridgeHref})`);
        assert.deepEqual(errors, [], `Lab runtime errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await recordSubtest('Translator Workbench verifies real persistence across Diff, QA, Radar, sequential Simulator & Portfolio JSON export', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/workbench.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#wbWorkflowBar .v4-wf-step');
        assert.equal(await page.locator('#wbWorkflowBar .v4-guide-bridge').getAttribute('href'), 'lab.html');

        // A. Diff: compare, swap, transfer to QA
        const srcText = 'The agreement shall enter into force immediately.';
        const draftA = 'الاتفاقية تدخل حيز التنفيذ حالاً.';
        const draftB = 'تسري هذه الاتفاقية فوراً.';
        await page.fill('#diffSourceInput', srcText);
        await page.fill('#diffDraftA', draftA);
        await page.fill('#diffDraftB', draftB);
        await page.waitForTimeout(80);
        const diffBeforeSwap = await page.locator('#wbStage').textContent();
        assert.ok(diffBeforeSwap.includes('الاتفاقية') && diffBeforeSwap.includes('فوراً'), 'Diff view should display both drafts');
        await page.click('#diffSwapBtn');
        await page.waitForTimeout(80);
        assert.equal(await page.inputValue('#diffDraftA'), draftB);
        assert.equal(await page.inputValue('#diffDraftB'), draftA);
        await page.click('#diffToQaBtn');
        await page.waitForSelector('#qaSrcInput');
        assert.equal(await page.inputValue('#qaSrcInput'), srcText, 'Transfer to QA should carry source text');
        assert.equal(await page.inputValue('#qaTrgInput'), draftA, 'Transfer to QA should carry Draft B (now swapped value)');

        // B. QA: save source/target/note/check, switch away, return, reload & verify recovery
        const qaNote = 'مراجعة أولية معتمدة للاتفاقية';
        await page.fill('#qaTrgInput', 'تسري هذه الاتفاقية فوراً دون تأخير.');
        await page.click('[data-qa-id][data-qa-val="pass"] >> nth=0');
        await page.fill('#qaNoteInput', qaNote);
        await page.click('#qaSaveAllBtn');
        await page.waitForTimeout(80);
        const qaStored = await page.evaluate(() => PF.qaStates().custom);
        assert.ok(qaStored, 'QA state should persist under PF.qaStates().custom');
        assert.equal(qaStored.note, qaNote);
        assert.equal(qaStored.sourceEn, srcText);
        assert.equal(qaStored.targetAr, 'تسري هذه الاتفاقية فوراً دون تأخير.');

        await page.click('#wbWorkflowBar [data-wf-tool="diff"]');
        await page.click('#wbWorkflowBar [data-wf-tool="qa"]');
        await page.waitForSelector('#qaNoteInput');
        assert.equal(await page.inputValue('#qaNoteInput'), qaNote);

        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#qaSrcInput');
        assert.equal(await page.inputValue('#qaSrcInput'), srcText, 'QA source text must recover after reload');
        assert.equal(await page.inputValue('#qaTrgInput'), 'تسري هذه الاتفاقية فوراً دون تأخير.', 'QA target text must recover after reload');
        assert.equal(await page.inputValue('#qaNoteInput'), qaNote, 'QA note must recover after reload');
        assert.ok(
          (await page.locator('[data-qa-id][data-qa-val="pass"] >> nth=0').getAttribute('class') || '').includes('is-pass'),
          'QA checklist selection must recover after reload'
        );

        // C. Radar: score 2 dimensions, leave others unmeasured, save, switch away, reload & verify
        await page.click('#qaToRadarBtn');
        await page.waitForSelector('#rubricTitleInput');
        const rubTitle = 'تقييم عقد تجريبي متكامل';
        const rubNotes = 'دقة مصطلحية ممتازة مع حاجة لمراجعة الإيقاع';
        await page.fill('#rubricTitleInput', rubTitle);
        const firstDim = await page.locator('[data-rub-dim][data-rub-score="4"] >> nth=0').getAttribute('data-rub-dim');
        await page.click(`[data-rub-dim="${firstDim}"][data-rub-score="4"]`);
        await page.fill('#rubricNotesInput', rubNotes);
        await page.click('#saveRubricBtn');
        await page.waitForTimeout(80);
        const rubricsStored = await page.evaluate(() => PF.qualityRubrics());
        assert.equal(rubricsStored.length, 1);
        assert.equal(rubricsStored[0].workTitle, rubTitle);
        assert.equal(rubricsStored[0].notes, rubNotes);
        assert.equal(rubricsStored[0].scores[firstDim], 4);
        assert.equal(Object.keys(rubricsStored[0].scores).length, 1, 'Unmeasured dimensions must not be fabricated');

        await page.click('#wbWorkflowBar [data-wf-tool="diff"]');
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.click('#wbWorkflowBar [data-wf-tool="radar"]');
        await page.waitForSelector('#wbStage');
        assert.ok(((await page.locator('#wbStage').textContent()) || '').includes(rubTitle), 'Saved radar evaluation must persist after reload');

        // D. Simulator: genuine sequential walkthrough from stage 0 through EVERY gate (no direct jump!)
        await page.click('#wbWorkflowBar [data-wf-tool="simulator"]');
        await page.waitForSelector('[data-sim-opt]');
        const totalGates = await page.locator('.scen-step-ind').count() - 1;
        assert.ok(totalGates >= 3, `Expected multiple sequential simulator gates, got ${totalGates}`);
        for (let g = 0; g < totalGates; g++) {
          await page.waitForSelector('[data-sim-opt]');
          await page.click('[data-sim-opt] >> nth=0');
          if (g === 1) {
            // Confirm stepping back retains previous answer
            await page.click('#simPrevBtn');
            await page.waitForSelector('[data-sim-opt].is-on');
            await page.click('#simNextBtn');
            await page.waitForSelector('[data-sim-opt].is-on');
          }
          await page.click('#simNextBtn');
          await page.waitForTimeout(60);
        }
        await page.waitForSelector('#simDraftInput');
        const simDraftVal = 'صياغة محاكاة اختبارية كاملة التسلسل';
        const simJustVal = 'تبرير قرار السجل القانوني عبر المراحل كافة';
        await page.fill('#simDraftInput', simDraftVal);
        await page.fill('#simJustInput', simJustVal);
        await page.click('#simSaveRunBtn');
        await page.waitForTimeout(80);
        const simRuns = await page.evaluate(() => PF.scenarioRuns());
        assert.equal(simRuns.length, 1);
        assert.equal(simRuns[0].totalStages, totalGates);
        assert.equal(simRuns[0].choices.length, totalGates);
        assert.equal(simRuns[0].finalDraft, simDraftVal);
        assert.equal(simRuns[0].justification, simJustVal);
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.click('#wbWorkflowBar [data-wf-tool="simulator"]');
        await page.waitForSelector('#wbStage');
        assert.equal(await page.evaluate(() => PF.scenarioRuns().length), 1, 'Simulator run must persist after reload');

        // E. Portfolio: create, reload, verify exact content in JSON export download
        await page.click('#wbWorkflowBar [data-wf-tool="portfolio"]');
        await page.waitForSelector('#pfToggleFormBtn');
        await page.click('#pfToggleFormBtn');
        await page.waitForSelector('#pfCaseForm');
        const pfTitle = 'دراسة حالة اختبارية موثقة';
        const pfSrc = 'The court dismissed the appeal.';
        const pfFinal = 'قضت المحكمة برد الاستئناف.';
        await page.fill('#pfTitleInp', pfTitle);
        await page.fill('#pfSrcInp', pfSrc);
        await page.fill('#pfDraft0Inp', 'المحكمة رفضت الاستئناف.');
        await page.fill('#pfFinalInp', pfFinal);
        await page.click('#pfCaseForm button[type="submit"]');
        await page.waitForSelector('.pf-card');
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.click('#wbWorkflowBar [data-wf-tool="portfolio"]');
        await page.waitForSelector('#pfExportJsonBtn');
        assert.ok(((await page.locator('.pf-card').first().textContent()) || '').includes(pfTitle), 'Saved portfolio entry must persist after reload');

        const [download] = await Promise.all([
          page.waitForEvent('download'),
          page.click('#pfExportJsonBtn')
        ]);
        const dlPath = await download.path();
        assert.ok(dlPath && fs.existsSync(dlPath));
        const exported = JSON.parse(fs.readFileSync(dlPath, 'utf8'));
        const itemsArr = Array.isArray(exported) ? exported : (exported.items || exported.portfolio || []);
        const match = itemsArr.find((x) => x.title === pfTitle);
        assert.ok(match, 'Exported JSON must include the saved portfolio entry');
        assert.equal(match.sourceText, pfSrc);
        assert.equal(match.finalText, pfFinal);

        assert.deepEqual(errors, [], `Workbench runtime errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await recordSubtest('Real UI-driven Knowledge integration & reload integrity (no duplication, mutarjim.* preserved)', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/glossary.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#termForm');
        await page.fill('#termEn', 'skopos');
        await page.fill('#termAr', 'الغائية الوظيفية');
        await page.fill('#termNote', 'أولوية غرض النص الهدف');
        await page.click('#termForm button[type="submit"]');
        await page.waitForTimeout(100);
        assert.ok(((await page.locator('#termList').textContent()) || '').includes('skopos'));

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

        await page.goto(`${baseUrl}/progress.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#obsActionCues:not([hidden])');
        const cueLinks = await page.locator('#obsActionCues .obs-cue-item').evaluateAll((els) => els.map((el) => el.getAttribute('href')));
        assert.ok(cueLinks.includes('notebook.html'));
        assert.ok(cueLinks.includes('glossary.html'));
        assert.ok(cueLinks.includes('unit.html?u=basics-01'));

        await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#unitMarginBtn');
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#unitMarginBtn');
        const countsAfterReload = await page.evaluate(() => ({
          bookmarks: PF.bookmarks('basics-01').length,
          annotations: PF.annotations('basics-01').length,
          keys: Object.keys(localStorage).filter((k) => k.startsWith('mutarjim.'))
        }));
        assert.equal(countsAfterReload.bookmarks, 1, 'Reload must not duplicate bookmarks');
        assert.equal(countsAfterReload.annotations, 1, 'Reload must not duplicate annotations');
        assert.ok(countsAfterReload.keys.length >= 3, 'Existing mutarjim.* storage keys must be preserved');

        await page.click('#unitMarginBtn');
        const marginsText = (await page.locator('#marginDrawer .margin-drawer-body').textContent()) || '';
        assert.ok(marginsText.includes('ربط بين الغاية والصياغة'));
        await page.click('#marginDrawer [data-drawer-tab="context"]');
        const ctxText = (await page.locator('#marginDrawer .margin-drawer-body').textContent()) || '';
        assert.ok(ctxText.includes(expectedQ), 'Context tab should display real quiz error');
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
        assert.ok(ctxText.includes('equivalence') && ctxText.includes('التكافؤ'));
        assert.deepEqual(errors, [], `Seeded context fixture errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await recordSubtest('6-viewport responsive matrix (360..1440) and Reading Studio theme switching have zero overflow', async () => {
      const viewports = [
        { width: 360, height: 800 },
        { width: 390, height: 844 },
        { width: 430, height: 932 },
        { width: 768, height: 1024 },
        { width: 1024, height: 768 },
        { width: 1440, height: 900 }
      ];
      const routes = ['/index.html', '/library.html', '/book.html?b=basics', '/unit.html?u=basics-01', '/lab.html', '/workbench.html', '/progress.html'];
      for (const vp of viewports) {
        const { context, page, errors } = await openFreshPage(browser, baseUrl, vp);
        try {
          for (const route of routes) {
            await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' });
            await page.waitForTimeout(80);
            const m = await page.evaluate(() => ({
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
              scrollW: document.documentElement.scrollWidth,
              innerW: window.innerWidth
            }));
            assert.equal(m.overflow, false, `Overflow on ${route} at ${vp.width}x${vp.height} (${m.scrollW} > ${m.innerW})`);
          }
          assert.deepEqual(errors, [], `Viewport errors at ${vp.width}x${vp.height}: ${errors.join('; ')}`);
        } finally {
          await context.close();
        }
      }

      // Verify all 3 reading themes render cleanly on Reading Studio
      for (const theme of ['light', 'dark', 'reading']) {
        const { context, page, errors } = await openFreshPage(browser, baseUrl, { width: 1440, height: 900 });
        try {
          await page.addInitScript((t) => {
            localStorage.setItem('mutarjim.theme', t);
            localStorage.setItem('mutarjim.theme.v5', t);
            localStorage.setItem('mutarjim.prefs.v2', JSON.stringify({ themeMode: t }));
          }, theme);
          await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
          await page.waitForSelector('#unitMarginBtn');
          assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-theme')), theme);
          assert.deepEqual(errors, [], `Theme ${theme} errors: ${errors.join('; ')}`);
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
        schemaVersion: 2,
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
