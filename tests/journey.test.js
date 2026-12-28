'use strict';

const fs = require('node:fs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { startEphemeralTestServer } = require('./test-server');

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

async function openFreshPage(browser, baseUrl, viewport = { width: 1440, height: 900 }) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!/favicon|fonts\.googleapis|fonts\.gstatic/i.test(txt)) {
        errors.push(`console.error: ${txt}`);
      }
    }
  });
  return { context, page, errors };
}

test('V3 E2E learning journey, contextual studio drawer, Lab/Workbench differentiation & Knowledge integration', async (t) => {
  const srv = await startEphemeralTestServer();
  const baseUrl = srv.baseUrl || srv.url;
  let browser;

  try {
    browser = await chromium.launch({ headless: true, executablePath: resolveExecPath() });
    await t.test('Home layout keeps tool strip outside dash-split and avoids overflow', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#toolGrid.tool-grid-strip');
        const info = await page.evaluate(() => {
          const tg = document.getElementById('toolGrid');
          const insideSplit = !!tg.closest('.dash-split');
          const cols = getComputedStyle(tg).gridTemplateColumns.split(' ').length;
          const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
          return { insideSplit, cols, overflow };
        });
        assert.equal(info.insideSplit, false, '#toolGrid should be full-width below .dash-split');
        assert.equal(info.cols, 4, '#toolGrid-strip should have 4 columns at 1440px');
        assert.equal(info.overflow, false, 'Home should not overflow horizontally at 1440px');
        assert.deepEqual(errors, [], `Home runtime errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await t.test('Library guided paths filter books and transition cleanly to 2-col Book Monograph', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/library.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#libGuidedPaths .lib-path-btn');
        const allCount = await page.locator('#bookGrid .book-card').count();
        assert.ok(allCount >= 10, `Expected full library catalog, got ${allCount}`);

        await page.click('#libGuidedPaths [data-path="foundation"]');
        await page.waitForTimeout(120);
        const foundCount = await page.locator('#bookGrid .book-card').count();
        assert.ok(foundCount > 0 && foundCount < allCount, `Foundation path should filter catalog (${foundCount}/${allCount})`);

        await page.click('#libGuidedPaths [data-path="all"]');
        await page.waitForTimeout(120);
        await page.click('a.book-card[href*="book.html?b=basics"]');
        await page.waitForURL('**/book.html?b=basics');
        await page.waitForSelector('.book-workspace.has-rail');

        const bookInfo = await page.evaluate(() => {
          const rail = document.querySelector('.book-rail');
          const nav = document.getElementById('chapterNav');
          const mobDetails = document.getElementById('bookChaptersMobile');
          const legend = document.querySelector('.book-status-legend');
          return {
            hasRail: !!rail,
            navVisible: !!nav && getComputedStyle(nav).display !== 'none',
            mobHidden: !mobDetails || getComputedStyle(mobDetails).display === 'none',
            hasLegend: !!legend,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1
          };
        });
        assert.equal(bookInfo.hasRail, true);
        assert.equal(bookInfo.navVisible, true, 'Desktop chapter rail should be visible');
        assert.equal(bookInfo.mobHidden, true, 'Mobile chapter jump <details> should be hidden on desktop');
        assert.equal(bookInfo.hasLegend, true, 'Status legend should render');
        assert.equal(bookInfo.overflow, false, 'Book page should not overflow at 1440px');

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

    await t.test('Reading Studio contextual margin drawer, backdrop, Escape close & persistence', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#unitMarginBtn');
        await page.waitForSelector('.lesson-plan');

        const stickyPos = await page.evaluate(() => getComputedStyle(document.querySelector('.lesson-plan')).position);
        assert.equal(stickyPos, 'sticky', '.lesson-plan should be sticky');

        await page.click('.sec-bm-btn >> nth=0');
        await page.click('#unitMarginBtn');
        await page.waitForSelector('#marginDrawer:not([hidden])');

        const backdropOpen = await page.evaluate(() => !document.getElementById('marginBackdrop').hidden);
        assert.equal(backdropOpen, true, '#marginBackdrop should appear when drawer opens');

        const tabCount = await page.locator('#marginDrawer [data-drawer-tab]').count();
        assert.equal(tabCount, 2, 'Margin drawer should provide 2 contextual tabs');

        await page.click('#marginDrawer [data-drawer-tab="context"]');
        await page.waitForSelector('#marginDrawer [data-drawer-tab="context"].is-on');

        await page.keyboard.press('Escape');
        await page.waitForFunction(() => document.getElementById('marginDrawer').hidden === true);

        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#unitMarginBtn');
        const btnText = await page.locator('#unitMarginBtn').textContent();
        assert.ok(btnText && btnText.includes('١'), `Expected persisted bookmark count in #unitMarginBtn, got "${btnText}"`);
        assert.deepEqual(errors, [], `Studio runtime errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await t.test('Linguistic Lab 5 tools update contextual guide and bridge to Workbench', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/lab.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#labToolGuide .v4-guide-bridge');
        const tools = ['anatomy', 'spectrum', 'register', 'collocations', 'corpus'];
        const seenTexts = new Set();
        for (const tool of tools) {
          await page.click(`#labToolTabs [data-tool="${tool}"]`);
          await page.waitForTimeout(80);
          const guideText = (await page.locator('#labToolGuide').textContent()) || '';
          assert.ok(guideText.trim().length > 20, `Guide should render for Lab tool "${tool}"`);
          seenTexts.add(guideText.trim());
          const href = await page.locator('#labToolGuide .v4-guide-bridge').getAttribute('href');
          assert.ok(href && href.startsWith('workbench.html'), `Lab bridge should point to workbench.html (${href})`);
        }
        assert.equal(seenTexts.size, 5, 'Each Lab tool should render a unique guide');
        assert.deepEqual(errors, [], `Lab runtime errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await t.test('Translator Workbench workflow stepper switches all 5 stages and bridges to Lab', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/workbench.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#wbWorkflowBar .v4-wf-step');
        const bridgeHref = await page.locator('#wbWorkflowBar .v4-guide-bridge').getAttribute('href');
        assert.equal(bridgeHref, 'lab.html', 'Workbench bridge should link to lab.html');

        for (const tool of ['diff', 'qa', 'radar', 'simulator', 'portfolio']) {
          await page.click(`#wbWorkflowBar [data-wf-tool="${tool}"]`);
          await page.waitForTimeout(80);
          const isCur = await page.locator(`#wbWorkflowBar [data-wf-tool="${tool}"]`).getAttribute('aria-current');
          assert.equal(isCur, 'step', `Workflow step "${tool}" should have aria-current="step"`);
          const tabOn = await page.locator(`#wbToolTabs [data-tool="${tool}"]`).getAttribute('aria-selected');
          assert.equal(tabOn, 'true', `Tab "${tool}" should stay synced with workflow stepper`);
        }
        assert.deepEqual(errors, [], `Workbench runtime errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await t.test('Knowledge Hub connects real saved glossary/errors/bookmarks back to Progress & Studio', async () => {
      const { context, page, errors } = await openFreshPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded' });
        await page.evaluate(() => {
          localStorage.setItem('mutarjim.glossary', JSON.stringify([
            { en: 'equivalence', ar: 'التكافؤ', note: 'مفهوم تأسيسي', unitId: 'basics-01', bookId: 'basics', status: 'learning', at: new Date().toISOString() }
          ]));
          localStorage.setItem('mutarjim.notebook.basics-01', JSON.stringify([
            { q: 'ما تعريف التكافؤ؟', chosen: 'الترجمة الحرفية', right: 'نقل الأثر الدلالي', why: 'اختبار', at: new Date().toISOString() }
          ]));
          localStorage.setItem('mutarjim.bookmarks.v3', JSON.stringify([
            { unitId: 'basics-01', sectionIdx: 1, sectionTitle: 'الفكرة المحورية', snippet: 'مقتطف', at: new Date().toISOString() }
          ]));
        });

        await page.goto(`${baseUrl}/progress.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#obsActionCues:not([hidden])');
        const cueLinks = await page.locator('#obsActionCues .obs-cue-item').evaluateAll((els) => els.map((el) => el.getAttribute('href')));
        assert.ok(cueLinks.includes('notebook.html'), 'Progress cues should link to notebook.html');
        assert.ok(cueLinks.includes('glossary.html'), 'Progress cues should link to glossary.html');
        assert.ok(cueLinks.includes('unit.html?u=basics-01'), 'Progress cues should link back to saved unit');

        await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#unitMarginBtn');
        await page.click('#unitMarginBtn');
        await page.click('#marginDrawer [data-drawer-tab="context"]');
        const ctxText = (await page.locator('#marginDrawer .margin-drawer-body').textContent()) || '';
        assert.ok(ctxText.includes('equivalence'), 'Studio context tab should display saved unit term');
        assert.ok(ctxText.includes('التكافؤ'), 'Studio context tab should display saved unit Arabic term');
        assert.ok(ctxText.includes('ما تعريف التكافؤ؟'), 'Studio context tab should display saved unit error');
        assert.deepEqual(errors, [], `Knowledge integration errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });
  } finally {
    if (browser) await browser.close();
    if (srv && srv.srv) {
      srv.srv.closeAllConnections?.();
      await new Promise((resolve) => srv.srv.close(resolve));
    }
  }
});
