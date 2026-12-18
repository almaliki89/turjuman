const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const express = require('express');

const { chromium } = require('playwright');
const { verifyScreenshotSet } = require('./visual-qa');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS_DIR = path.join(ROOT, 'tests', 'artifacts');
const SCREENSHOT_DIR = path.join(ARTIFACTS_DIR, 'screenshots');
const BASELINE_PATH = path.join(ROOT, 'tests', 'visual-baseline.json');
const BROWSER_REPORT_PATH = path.join(ARTIFACTS_DIR, 'browser-report.json');
const VISUAL_REPORT_PATH = path.join(ARTIFACTS_DIR, 'visual-report.json');
const CAPTURE_VISUALS = process.env.CAPTURE_VISUALS === '1' || process.argv.includes('--visual');
const UPDATE_BASELINE = process.env.UPDATE_VISUAL_BASELINE === '1';

const ALL_PAGES = [
  { name: 'dashboard', path: 'index.html' },
  { name: 'library', path: 'library.html' },
  { name: 'library-catalogue', path: 'library.html?view=catalogue' },
  { name: 'book', path: 'book.html?b=basics' },
  { name: 'unit', path: 'unit.html?u=basics-01' },
  { name: 'unit-02', path: 'unit-02.html' },
  { name: 'lab', path: 'lab.html?tool=anatomy' },
  { name: 'workbench', path: 'workbench.html?tool=diff' },
  { name: 'workbench-simulator', path: 'workbench.html?tool=simulator' },
  { name: 'progress', path: 'progress.html' },
  { name: 'glossary', path: 'glossary.html' },
  { name: 'notebook', path: 'notebook.html' }
];

const VIEWPORTS = [
  { name: 'desktop-1440', width: 1440, height: 1000, mobile: false },
  { name: 'tablet-landscape-1024', width: 1024, height: 768, mobile: false },
  { name: 'tablet-portrait-768', width: 768, height: 1024, mobile: true },
  { name: 'mobile-430', width: 430, height: 932, mobile: true },
  { name: 'mobile-390', width: 390, height: 844, mobile: true },
  { name: 'mobile-360', width: 360, height: 800, mobile: true }
];

let baseUrl = 'http://127.0.0.1:3000';
let ownServer = null;
let browser = null;

function isServerReachable(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode < 500);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1200, () => {
      req.destroy();
      resolve(false);
    });
  });
}

function startEphemeralServer() {
  return new Promise((resolve) => {
    const app = express();
    app.use(express.static(ROOT));
    app.use((req, res) => {
      res.sendFile(path.join(ROOT, 'index.html'));
    });
    const srv = app.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      resolve({ srv, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function attachErrorCollectors(page, origin) {
  const pageErrors = [];
  const consoleErrors = [];
  const failedRequests = [];

  page.on('pageerror', (err) => {
    pageErrors.push(err.message || String(err));
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(txt)) {
        consoleErrors.push(txt);
      }
    }
  });
  page.on('requestfailed', (req) => {
    const reqUrl = req.url();
    if (reqUrl.startsWith(origin)) {
      failedRequests.push(`${req.method()} ${reqUrl} (${req.failure()?.errorText || 'failed'})`);
    }
  });
  page.on('response', (res) => {
    const resUrl = res.url();
    if (resUrl.startsWith(origin) && res.status() >= 400) {
      failedRequests.push(`HTTP ${res.status()} ${resUrl}`);
    }
  });

  return {
    assertClean(label) {
      assert.deepEqual(pageErrors, [], `${label}: uncaught page errors`);
      assert.deepEqual(consoleErrors, [], `${label}: console errors`);
      assert.deepEqual(failedRequests, [], `${label}: failed first-party requests`);
    }
  };
}

async function waitForPageReady(page) {
  await page.waitForFunction(() => document.body && document.body.innerText.trim().length > 40);
  await page.evaluate(() => {
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    return Promise.race([fontsReady, new Promise((resolve) => setTimeout(resolve, 600))]);
  });
}

async function assertFocusVisibleOnActive(page, label) {
  const focusInfo = await page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return { exists: false };
    const cs = getComputedStyle(el);
    const hasMatchesFocusVisible = typeof el.matches === 'function' ? el.matches(':focus-visible') : false;
    const outlineWidthPx = parseFloat(cs.outlineWidth || '0') || 0;
    const hasOutline = cs.outlineStyle !== 'none' && outlineWidthPx >= 1;
    const hasBoxShadow = cs.boxShadow && cs.boxShadow !== 'none';
    return {
      exists: true,
      id: el.id || el.tagName,
      matchesFocusVisible: hasMatchesFocusVisible,
      outlineStyle: cs.outlineStyle,
      outlineWidth: cs.outlineWidth,
      outlineColor: cs.outlineColor,
      visibleIndicator: hasOutline || hasBoxShadow
    };
  });
  assert.equal(focusInfo.exists, true, `${label}: an active focused element must exist`);
  assert.equal(focusInfo.matchesFocusVisible, true, `${label}: focused control (${focusInfo.id}) must match :focus-visible on keyboard navigation`);
  assert.equal(
    focusInfo.visibleIndicator,
    true,
    `${label}: focused control (${focusInfo.id}) must display visible focus indicator (got outline ${focusInfo.outlineStyle} ${focusInfo.outlineWidth})`
  );
}

async function openIsolatedPage(viewport, route = 'index.html', seedStorage = null) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    hasTouch: !!viewport.mobile,
    isMobile: !!viewport.mobile
  });
  if (seedStorage) {
    await context.addInitScript((entries) => {
      for (const [k, v] of Object.entries(entries)) {
        localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      }
    }, seedStorage);
  }
  const page = await context.newPage();
  const collector = attachErrorCollectors(page, baseUrl);
  const res = await page.goto(`${baseUrl}/${route}`, { waitUntil: 'domcontentloaded' });
  assert.ok(res && res.status() === 200, `${route} should return HTTP 200`);
  await waitForPageReady(page);
  await page.waitForTimeout(120);
  return { context, page, collector };
}

const suiteMetrics = {
  startedAt: new Date().toISOString(),
  matrixRoutes: ALL_PAGES.length,
  matrixViewports: VIEWPORTS.length,
  matrixChecks: 0,
  visualCaptureEnabled: CAPTURE_VISUALS
};

test.before(async () => {
  fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
  if (process.env.TURJUMAN_URL) {
    baseUrl = process.env.TURJUMAN_URL.replace(/\/$/, '');
  } else {
    const up = process.env.TURJUMAN_EPHEMERAL === '1'
      ? false
      : await isServerReachable('http://127.0.0.1:3000/index.html');
    if (!up) {
      const started = await startEphemeralServer();
      ownServer = started.srv;
      baseUrl = started.url;
    }
  }

  const execPath = chromium.executablePath();
  if (!execPath || !fs.existsSync(execPath)) {
    throw new Error(
      `Playwright Chromium executable not found at "${execPath}". Run "npm run test:setup" (or "npx playwright install --with-deps chromium" on Linux CI) before running browser tests.`
    );
  }

  try {
    browser = await chromium.launch();
  } catch (err) {
    throw new Error(
      `Failed to launch Playwright Chromium (${execPath}): ${err.message}. Ensure browser binaries and system dependencies are installed via "npm run test:setup".`
    );
  }

  if (CAPTURE_VISUALS) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }
});

test.after(async () => {
  try {
    if (browser) await browser.close();
  } finally {
    if (ownServer) {
      if (typeof ownServer.closeAllConnections === 'function') {
        ownServer.closeAllConnections();
      }
      await new Promise((resolve) => ownServer.close(resolve));
    }
    suiteMetrics.finishedAt = new Date().toISOString();
    suiteMetrics.baseUrlMode = ownServer ? 'ephemeral-express' : 'external-server';
    fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
    fs.writeFileSync(BROWSER_REPORT_PATH, JSON.stringify(suiteMetrics, null, 2) + '\n', 'utf8');
  }
});

test('12 routes × 6 viewports matrix: HTTP 200, zero errors, RTL/LTR directionality, zero horizontal overflow, responsive navigation', async () => {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      hasTouch: !!vp.mobile,
      isMobile: !!vp.mobile
    });
    const page = await context.newPage();
    const collector = attachErrorCollectors(page, baseUrl);

    for (const pg of ALL_PAGES) {
      const res = await page.goto(`${baseUrl}/${pg.path}`, { waitUntil: 'load' });
      assert.ok(res && res.status() === 200, `${pg.path} @ ${vp.name} must return 200`);
      await page.waitForTimeout(140);
      await page.waitForFunction(() => document.body && document.body.innerText.trim().length > 80);

      const metrics = await page.evaluate(() => {
        const htmlDir = document.documentElement.getAttribute('dir');
        const scrollW = document.documentElement.scrollWidth;
        const innerW = window.innerWidth;
        const ltrNodes = Array.from(document.querySelectorAll('[dir="ltr"], .en-text, .ex-en, .notice-en, .task-en'));
        const badLtr = ltrNodes.filter((el) => getComputedStyle(el).direction !== 'ltr').length;
        const hasBottomNav = !!document.querySelector('.at-bottom-nav');
        const bottomNavVisible = hasBottomNav && getComputedStyle(document.querySelector('.at-bottom-nav')).display !== 'none';
        const sidebarEl = document.querySelector('.at-sidebar');
        const sidebarVisible = sidebarEl && getComputedStyle(sidebarEl).display !== 'none';
        return { htmlDir, scrollW, innerW, badLtr, bottomNavVisible, sidebarVisible };
      });

      assert.equal(metrics.htmlDir, 'rtl', `${pg.path} @ ${vp.name} must have dir="rtl" on <html>`);
      assert.ok(metrics.scrollW <= metrics.innerW + 1, `${pg.path} @ ${vp.name} overflow: scrollWidth=${metrics.scrollW} > innerWidth=${metrics.innerW}`);
      assert.equal(metrics.badLtr, 0, `${pg.path} @ ${vp.name} has LTR nodes without computed direction:ltr`);
      if (vp.width < 1024) {
        assert.equal(metrics.bottomNavVisible, true, `${pg.path} @ ${vp.name} must show mobile bottom nav`);
        assert.equal(metrics.sidebarVisible, false, `${pg.path} @ ${vp.name} must hide desktop sidebar`);
      } else {
        assert.equal(metrics.bottomNavVisible, false, `${pg.path} @ ${vp.name} must hide mobile bottom nav`);
        assert.equal(metrics.sidebarVisible, true, `${pg.path} @ ${vp.name} must show desktop sidebar`);
      }
      suiteMetrics.matrixChecks += 1;
    }

    collector.assertClean(`viewport-matrix-${vp.name}`);
    await context.close();
  }
  assert.equal(suiteMetrics.matrixChecks, ALL_PAGES.length * VIEWPORTS.length, 'Expected 72 route × viewport checks');
});

test('Mobile More Modal accessibility in real Chromium: focus trap, inert background, scroll lock restoration, active indicator', async () => {
  for (const vp of [VIEWPORTS[4], VIEWPORTS[5]]) { // 390x844 and 360x800
    const { context, page, collector } = await openIsolatedPage(vp, 'index.html');

    // Preset page inline overflow styles to confirm exact restoration
    await page.evaluate(() => {
      document.documentElement.style.overflow = 'auto';
      document.body.style.overflow = 'visible';
      document.body.style.paddingRight = '4px';
      window.scrollTo(0, 320);
    });
    const scrollBefore = await page.evaluate(() => window.scrollY);

    const navCheck = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('.at-bottom-nav a.at-bnav-link'));
      return {
        linkHrefs: links.map((a) => a.getAttribute('href')),
        moreExists: !!document.getElementById('mobMoreBtn')
      };
    });
    assert.deepEqual(navCheck.linkHrefs, ['index.html', 'library.html', 'lab.html', 'workbench.html']);
    assert.equal(navCheck.moreExists, true);

    await page.locator('#mobMoreBtn').focus();
    await page.locator('#mobMoreBtn').click();

    const openState = await page.evaluate(() => {
      const sheetBackdrop = document.getElementById('atMobSheetBackdrop');
      const sheet = document.getElementById('atMobSheet');
      const workspace = document.querySelector('.at-workspace');
      const bottomNav = document.querySelector('.at-bottom-nav');
      const activeEl = document.activeElement;
      const sheetRect = sheet.getBoundingClientRect();
      return {
        hidden: sheetBackdrop.hidden,
        expanded: document.getElementById('mobMoreBtn').getAttribute('aria-expanded'),
        workspaceInert: workspace.inert === true && workspace.hasAttribute('inert'),
        workspaceAriaHidden: workspace.getAttribute('aria-hidden'),
        bottomNavInert: bottomNav.inert === true && bottomNav.hasAttribute('inert'),
        backdropInert: sheetBackdrop.inert === true || sheetBackdrop.hasAttribute('inert'),
        docOverflow: document.documentElement.style.overflow,
        bodyOverflow: document.body.style.overflow,
        focusInsideSheet: sheet.contains(activeEl),
        activeId: activeEl ? activeEl.id : '',
        sheetFitsViewport: sheetRect.top >= 0 && sheetRect.bottom <= window.innerHeight + 1 && sheetRect.left >= 0 && sheetRect.right <= window.innerWidth + 1
      };
    });

    assert.equal(openState.hidden, false);
    assert.equal(openState.expanded, 'true');
    assert.equal(openState.workspaceInert, true);
    assert.equal(openState.workspaceAriaHidden, 'true');
    assert.equal(openState.bottomNavInert, true);
    assert.equal(openState.backdropInert, false);
    assert.equal(openState.docOverflow, 'hidden');
    assert.equal(openState.bodyOverflow, 'hidden');
    assert.equal(openState.focusInsideSheet, true);
    assert.equal(openState.sheetFitsViewport, true, `Mobile More sheet must fit inside ${vp.name} viewport`);

    // Attempt mouse wheel scroll while open — background scrollY must stay locked
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(80);
    const scrollWhileOpen = await page.evaluate(() => window.scrollY);
    assert.equal(scrollWhileOpen, scrollBefore, 'Background scroll position must remain locked while modal is open');

    // Cycle Tab through all focusables + verify wrap-around never leaves #atMobSheet
    const focusableCount = await page.evaluate(() => {
      const sheet = document.getElementById('atMobSheet');
      return sheet.querySelectorAll('a[href], button:not([disabled])').length;
    });
    assert.ok(focusableCount >= 5);

    const visitedTargets = [];
    for (let i = 0; i < focusableCount + 2; i += 1) {
      await page.keyboard.press('Tab');
      await assertFocusVisibleOnActive(page, `mobile-sheet-tab-${i}-${vp.name}`);
      const cur = await page.evaluate(() => {
        const sheet = document.getElementById('atMobSheet');
        return {
          inside: sheet.contains(document.activeElement),
          idOrHref: document.activeElement.id || document.activeElement.getAttribute('href') || document.activeElement.tagName
        };
      });
      assert.equal(cur.inside, true, `Tab step ${i} escaped #atMobSheet`);
      visitedTargets.push(cur.idOrHref);
    }
    // Wrap back via Shift+Tab from first focusable
    while ((await page.evaluate(() => document.activeElement.id)) !== 'atMobSheetClose') {
      await page.keyboard.press('Tab');
    }
    await page.keyboard.press('Shift+Tab');
    const shiftWrappedId = await page.evaluate(() => document.activeElement.id || document.activeElement.getAttribute('href'));
    assert.equal(shiftWrappedId, 'mobSheetPrefsBtn', 'Shift+Tab from #atMobSheetClose must wrap to #mobSheetPrefsBtn');
    await assertFocusVisibleOnActive(page, `mobile-sheet-shift-tab-${vp.name}`);

    // Close via Escape and verify full restoration
    await page.keyboard.press('Escape');
    const closedState = await page.evaluate(() => ({
      hidden: document.getElementById('atMobSheetBackdrop').hidden,
      expanded: document.getElementById('mobMoreBtn').getAttribute('aria-expanded'),
      workspaceInert: document.querySelector('.at-workspace').inert || document.querySelector('.at-workspace').hasAttribute('inert'),
      workspaceAriaHidden: document.querySelector('.at-workspace').hasAttribute('aria-hidden'),
      docOverflow: document.documentElement.style.overflow,
      bodyOverflow: document.body.style.overflow,
      bodyPaddingRight: document.body.style.paddingRight,
      focusedId: document.activeElement ? document.activeElement.id : ''
    }));
    assert.equal(closedState.hidden, true);
    assert.equal(closedState.expanded, 'false');
    assert.equal(closedState.workspaceInert, false);
    assert.equal(closedState.workspaceAriaHidden, false);
    assert.equal(closedState.docOverflow, 'auto');
    assert.equal(closedState.bodyOverflow, 'visible');
    assert.equal(closedState.bodyPaddingRight, '4px');
    assert.equal(closedState.focusedId, 'mobMoreBtn', 'Escape must return focus to #mobMoreBtn');

    // Re-open and close via backdrop click
    await page.locator('#mobMoreBtn').click();
    await page.locator('#atMobSheetBackdrop').click({ position: { x: 10, y: 10 } });
    assert.equal(await page.evaluate(() => document.getElementById('atMobSheetBackdrop').hidden), true);

    // Navigate to secondary route (progress.html) and verify #mobMoreBtn active dot & class
    await page.locator('#mobMoreBtn').click();
    await page.locator('#atMobSheet a[href="progress.html"]').click();
    await page.waitForURL('**/progress.html');
    const secActive = await page.evaluate(() => ({
      isActive: document.getElementById('mobMoreBtn').classList.contains('is-active'),
      hasDot: !!document.querySelector('#mobMoreBtn .at-bnav-dot')
    }));
    assert.equal(secActive.isActive, true);
    assert.equal(secActive.hasDot, true);

    collector.assertClean(`mobile-modal-${vp.name}`);
    await context.close();
  }
});

test('Global Shell: Desktop sidebar collapse, keyboard focus visibility, breadcrumbs, and Ctrl+K command palette', async () => {
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'index.html');

  // Verify keyboard Tab navigation produces visible :focus-visible outline on shell controls
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await assertFocusVisibleOnActive(page, 'desktop-shell-tab');

  await page.locator('#sidebarCollapseBtn').click();
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('sidebar-collapsed')), true);
  await page.locator('#sidebarCollapseBtn').click();
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('sidebar-collapsed')), false);

  await page.keyboard.press('Control+k');
  await page.locator('#atCmdInput').fill('الحرفي');
  await page.waitForTimeout(100);
  const cmdCount = await page.locator('#atCmdList .at-cmd-item').count();
  assert.ok(cmdCount > 0, 'Command palette search should return matching items');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.querySelector('.at-modal-backdrop:not([hidden])') === null), true);

  collector.assertClean('shell-desktop');
  await context.close();
});

test('Library: search, filter, Editorial / Catalogue / Constellation views, and Book Detail navigation', async () => {
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'library.html');

  await page.locator('#viewModeTabs [data-view="catalogue"]').click();
  assert.equal(await page.evaluate(() => document.getElementById('bookGrid').classList.contains('book-catalogue')), true);

  await page.locator('#viewModeTabs [data-view="constellation"]').click();
  assert.equal(await page.evaluate(() => document.getElementById('constellationShell').hidden), false);

  await page.locator('#viewModeTabs [data-view="editorial"]').click();
  await page.locator('#libSearch').fill('أساسيات');
  await page.waitForTimeout(100);
  const filteredBooks = await page.locator('#bookGrid .book-card').count();
  assert.ok(filteredBooks >= 1);

  await page.locator('#bookGrid .book-card').first().click();
  await page.waitForURL('**/book.html?b=*');
  assert.ok((await page.locator('#bookHero').innerText()).length > 10);

  collector.assertClean('library-book');
  await context.close();
});

test('Lesson Workspace A (unit.html + render-unit.js): full interactive flow & deep links', async () => {
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'unit.html?u=basics-01');

  await page.waitForSelector('#trStudio');
  assert.equal(await page.evaluate(() => document.documentElement.getAttribute('dir')), 'rtl');
  assert.ok((await page.locator('#stage [dir="ltr"]').count()) > 0);

  // Reading controls: font size, leading, bilingual parallel, focus mode
  await page.locator('#unitFontUp').click();
  await page.locator('#unitLeadingBtn').click();
  await page.locator('#unitBilingualBtn').click();
  assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-bilingual')), 'parallel');
  await page.locator('#unitFocusBtn').click();
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('focus-mode')), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('focus-mode')), false);

  // Bookmark section + add annotation + open margin drawer
  await page.locator('#sec-1 .sec-bm-btn').click();
  assert.equal(await page.locator('#sec-1 .sec-bm-btn').getAttribute('aria-pressed'), 'true');
  await page.locator('#sec-1 .sec-ann-btn').click();
  await page.locator('#sec-1 .sec-ann-note').fill('ملاحظة اختبارية عن المعنى التواصلي');
  await page.locator('#sec-1 [data-ann-form] button[type="submit"]').click();
  assert.ok((await page.locator('#sec-1 .sec-ann-card').count()) >= 1);

  await page.locator('#unitMarginBtn').click();
  assert.equal(await page.evaluate(() => document.getElementById('marginDrawer').hidden), false);
  await page.locator('#closeMarginDrawer').click();

  // Translation Duel & Decision Map
  if ((await page.locator('#duelRoundTabs button').count()) > 1) {
    await page.locator('#duelRoundTabs button').nth(1).click();
  }
  await page.locator('#decisionMap .dm-strat-btn').first().click();
  await page.locator('#dmSaveDecision').click();

  // Translation Studio draft + revision save
  await page.locator('#studioEditorTa').fill('طعامنا يفوق الوصف والمذاق.');
  await page.locator('#studioRationaleInput').fill('استبدال المجاز بمقابل عربي طبيعي');
  await page.locator('#studioSaveBtn').click();
  await page.locator('#studioSaveRevBtn').click();
  const revStored = await page.evaluate(() => {
    const raw = localStorage.getItem('mutarjim.studioRevisions.v3');
    return raw ? JSON.parse(raw) : [];
  });
  assert.ok(revStored.length >= 1, 'Translation Studio must save revision');

  // Quiz wrong + right -> error notebook persistence
  await page.locator('#quiz .q[data-q="0"] .opt[data-o="0"]').click();
  await page.locator('#quiz .q[data-q="1"] .opt[data-o="1"]').click();
  const nbStored = await page.evaluate(() => {
    const raw = localStorage.getItem('mutarjim.notebook.basics-01');
    return raw ? JSON.parse(raw) : [];
  });
  assert.equal(nbStored.length, 1, 'Wrong quiz choice must record into mutarjim.notebook.basics-01');

  // Deep links
  await page.goto(`${baseUrl}/unit.html?u=basics-01#trStudio`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#trStudio');
  await page.goto(`${baseUrl}/unit.html?u=basics-01#decisionMap`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#decisionMap');

  collector.assertClean('lesson-unit-html');
  await context.close();
});

test('Lesson Workspace B (unit-02.html + app.js): standalone examples, model answer, quiz, notebook & focus mode', async () => {
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'unit-02.html');

  assert.ok((await page.locator('#examples .ex').count()) === 6, 'unit-02.html must display 6 examples');
  await page.locator('#examples .ex-toggle').first().click();
  assert.equal(await page.locator('#examples .ex').first().evaluate((el) => el.classList.contains('open')), true);

  await page.locator('#literalInput').fill('تلازم + اصطلاح');
  await page.locator('#commInput').fill('الخزينة هدف مكشوف في هذه المفاوضات');
  await page.locator('#modelBtn').click();
  assert.equal(await page.evaluate(() => document.getElementById('modelAnswer').hidden), false);

  // Quiz answer: Q0 correct is idx 1, so idx 0 records an error into mutarjim.notebook.unit-02
  await page.locator('#quiz .q[data-q="0"] .opt[data-o="0"]').click();
  await page.locator('#quiz .q[data-q="1"] .opt[data-o="1"]').click();
  const nbBeforeClear = await page.evaluate(() => ({
    entries: JSON.parse(localStorage.getItem('mutarjim.notebook.unit-02') || '[]'),
    resultHidden: document.getElementById('quizResult').hidden
  }));
  assert.equal(nbBeforeClear.entries.length, 1);
  assert.equal(nbBeforeClear.resultHidden, false);

  await page.locator('#clearNotebook').click();
  const nbAfterClear = await page.evaluate(() => ({
    entries: JSON.parse(localStorage.getItem('mutarjim.notebook.unit-02') || '[]'),
    resultHidden: document.getElementById('quizResult').hidden
  }));
  assert.equal(nbAfterClear.entries.length, 0);
  assert.equal(nbAfterClear.resultHidden, true);

  await page.locator('#u2FocusBtn').click();
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('focus-mode')), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('focus-mode')), false);

  collector.assertClean('lesson-unit-02');
  await context.close();
});

test('Linguistic Lab & Translator Workbench: all 5 tools each switch and render cleanly', async () => {
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'lab.html?tool=anatomy');
  for (const tool of ['anatomy', 'spectrum', 'register', 'collocations', 'corpus']) {
    await page.locator(`#labToolTabs [data-tool="${tool}"]`).click();
    await page.waitForTimeout(80);
    const len = await page.locator('#labStage').evaluate((el) => el.innerText.trim().length);
    assert.ok(len > 40, `lab tool ${tool} should render substantial content`);
  }

  await page.goto(`${baseUrl}/workbench.html?tool=diff`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#wbToolTabs');
  for (const tool of ['diff', 'radar', 'simulator', 'portfolio', 'qa']) {
    await page.locator(`#wbToolTabs [data-tool="${tool}"]`).click();
    await page.waitForTimeout(80);
    const len = await page.locator('#wbStage').evaluate((el) => el.innerText.trim().length);
    assert.ok(len > 40, `workbench tool ${tool} should render substantial content`);
  }

  collector.assertClean('lab-and-workbench');
  await context.close();
});

test('Glossary CRUD + TM tab, Error Notebook triage, Observatory & Backup round-trip', async () => {
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'glossary.html');

  await page.locator('#termEn').fill('Force majeure');
  await page.locator('#termAr').fill('القوة القاهرة');
  await page.locator('#termNote').fill('بند تعاقدي قياسي');
  await page.locator('#termForm button[type="submit"]').click();
  await page.waitForTimeout(80);
  assert.ok((await page.locator('#termList .term').count()) >= 1);

  await page.locator('#glossaryModeTabs [data-tab="memory"]').click();
  assert.equal(await page.evaluate(() => document.getElementById('memoryPane').hidden), false);

  // Seed an error and test notebook resolve & self-test
  await page.evaluate(() => {
    localStorage.setItem('mutarjim.notebook.basics-01', JSON.stringify([
      { q: 'اختبار مصطلح', chosen: 'حرفية', right: 'تواصلية', why: 'السياق يفرض التعديل', at: '2026-01-02T00:00:00.000Z' }
    ]));
  });
  await page.goto(`${baseUrl}/notebook.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.nb-item');
  await page.locator('.nb-resolve-btn').first().click();
  assert.equal(await page.locator('.nb-item').first().evaluate((el) => el.classList.contains('is-resolved')), true);
  await page.locator('#nbSelfTestBtn').click();
  assert.equal(await page.locator('#nbSelfTestBtn').getAttribute('aria-pressed'), 'true');

  // Observatory name save + backup compatibility check
  await page.goto(`${baseUrl}/progress.html`, { waitUntil: 'domcontentloaded' });
  await page.locator('#nameInput').fill('سارة المترجمة');
  await page.locator('#nameForm button[type="submit"]').click();
  const roundTripOk = await page.evaluate(() => {
    const snap = PF.exportBackup();
    localStorage.clear();
    const res = PF.importBackup(snap);
    return res.ok && PF.glossary().length === 1 && PF.name() === 'سارة المترجمة';
  });
  assert.equal(roundTripOk, true);

  collector.assertClean('personal-data-flows');
  await context.close();
});

if (CAPTURE_VISUALS) {
  test('Capture & validate Desktop (1440x1000) and Mobile (390x844 & 360x800) screenshots against visual baseline', async () => {
    const shots = [
      { key: 'dashboard', url: 'index.html' },
      { key: 'library-editorial', url: 'library.html?view=editorial' },
      { key: 'library-catalogue', url: 'library.html?view=catalogue' },
      { key: 'library-constellation', url: 'library.html?view=constellation' },
      { key: 'unit-reading', url: 'unit.html?u=basics-01' },
      {
        key: 'unit-parallel-studio',
        url: 'unit.html?u=basics-01#trStudio',
        setup: async (page) => {
          await page.waitForSelector('#unitBilingualBtn');
          await page.locator('#unitBilingualBtn').click();
          await page.locator('#trStudio').scrollIntoViewIfNeeded();
        }
      },
      {
        key: 'unit-margin-drawer',
        url: 'unit.html?u=basics-01',
        setup: async (page) => {
          await page.waitForSelector('#unitMarginBtn');
          await page.locator('#sec-1 .sec-bm-btn').click();
          await page.locator('#unitMarginBtn').click();
        }
      },
      { key: 'unit-02', url: 'unit-02.html' },
      { key: 'lab-anatomy', url: 'lab.html?tool=anatomy' },
      { key: 'lab-corpus', url: 'lab.html?tool=corpus' },
      { key: 'workbench-diff', url: 'workbench.html?tool=diff' },
      { key: 'workbench-qa', url: 'workbench.html?tool=qa' },
      { key: 'progress-observatory', url: 'progress.html' },
      { key: 'glossary', url: 'glossary.html' },
      { key: 'notebook', url: 'notebook.html' }
    ];

    const seed = {
      'mutarjim.name': 'ليلى المترجمة',
      'mutarjim.glossary': [
        { en: 'out of this world', ar: 'لا يُقاوَم', note: 'تعبير مجازي', at: '2026-01-01T10:00:00.000Z' },
        { en: 'pass a law', ar: 'يُصدر قانوناً', note: 'تلازم لفظي', at: '2026-01-02T10:00:00.000Z' }
      ],
      'mutarjim.notebook.basics-01': [
        { q: 'ترجمة Don’t mention it', chosen: 'لا تذكرها', right: 'العفو، لا شكر على واجب', why: 'رد مجاملة اصطلاحي', at: '2026-01-02T11:00:00.000Z' }
      ]
    };

    const expectedItems = [];
    const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    try {
      await deskCtx.addInitScript((entries) => {
        for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      }, seed);
      const deskPage = await deskCtx.newPage();

      for (const s of shots) {
        await deskPage.goto(`${baseUrl}/${s.url}`, { waitUntil: 'load' });
        await waitForPageReady(deskPage);
        if (s.setup) await s.setup(deskPage);
        await deskPage.waitForTimeout(140);
        const fileName = `${s.key}__desktop-1440.png`;
        await deskPage.screenshot({
          path: path.join(SCREENSHOT_DIR, fileName),
          fullPage: false
        });
        expectedItems.push({ file: fileName, width: 1440, height: 1000 });
      }
    } finally {
      await deskCtx.close();
    }

    for (const mobVp of [VIEWPORTS[4], VIEWPORTS[5]]) { // 390x844 and 360x800
      const mobCtx = await browser.newContext({
        viewport: { width: mobVp.width, height: mobVp.height },
        hasTouch: true,
        isMobile: true
      });
      try {
        await mobCtx.addInitScript((entries) => {
          for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        }, seed);
        const mobPage = await mobCtx.newPage();

        for (const s of shots) {
          await mobPage.goto(`${baseUrl}/${s.url}`, { waitUntil: 'load' });
          await waitForPageReady(mobPage);
          if (s.setup) await s.setup(mobPage);
          await mobPage.waitForTimeout(140);
          const fileName = `${s.key}__${mobVp.name}.png`;
          await mobPage.screenshot({
            path: path.join(SCREENSHOT_DIR, fileName),
            fullPage: false
          });
          expectedItems.push({ file: fileName, width: mobVp.width, height: mobVp.height });
        }

        // Also capture open Mobile More Sheet
        await mobPage.goto(`${baseUrl}/index.html`, { waitUntil: 'load' });
        await waitForPageReady(mobPage);
        await mobPage.locator('#mobMoreBtn').click();
        await mobPage.waitForSelector('#atMobSheet', { state: 'visible' });
        await mobPage.waitForTimeout(160);
        const sheetFileName = `mobile-more-sheet__${mobVp.name}.png`;
        await mobPage.screenshot({
          path: path.join(SCREENSHOT_DIR, sheetFileName),
          fullPage: false
        });
        expectedItems.push({ file: sheetFileName, width: mobVp.width, height: mobVp.height });
      } finally {
        await mobCtx.close();
      }
    }

    const report = verifyScreenshotSet({
      screenshotDir: SCREENSHOT_DIR,
      baselinePath: BASELINE_PATH,
      reportPath: VISUAL_REPORT_PATH,
      expectedItems,
      updateBaseline: UPDATE_BASELINE
    });
    assert.equal(report.passedCount, expectedItems.length, 'All captured screenshots must pass dimension, variance, and baseline checks');
  });
}
