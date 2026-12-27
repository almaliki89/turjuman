const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const express = require('express');
const { PNG } = require('pngjs');

const { chromium } = require('playwright');
const { verifyScreenshotSet } = require('./visual-qa');
const { resolveTestTarget, verifyExternalTurjumanServer, fetchText } = require('./test-server');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS_DIR = path.join(ROOT, 'tests', 'artifacts');
const SCREENSHOT_DIR = path.join(ARTIFACTS_DIR, 'screenshots');
const BASELINE_PATH = path.join(ROOT, 'tests', 'visual-baseline.json');
const BASELINE_OUTPUT_PATH = process.env.VISUAL_BASELINE_OUT
  ? path.resolve(ROOT, process.env.VISUAL_BASELINE_OUT)
  : BASELINE_PATH;
const BROWSER_REPORT_PATH = path.join(ARTIFACTS_DIR, 'browser-report.json');
const ACCESSIBILITY_REPORT_PATH = path.join(ARTIFACTS_DIR, 'accessibility-report.json');
const VISUAL_REPORT_PATH = path.join(ARTIFACTS_DIR, 'visual-report.json');
const VISUAL_CAPTURE_REPORT_PATH = path.join(ARTIFACTS_DIR, 'visual-capture-report.json');
const AXE_SOURCE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const CAPTURE_VISUALS = process.env.CAPTURE_VISUALS === '1' || process.argv.includes('--visual');
const UPDATE_BASELINE = process.env.UPDATE_VISUAL_BASELINE === '1';
const VISUAL_CAPTURE_ONLY = process.env.VISUAL_CAPTURE_ONLY === '1';

const DAILY_CHALLENGE_STORAGE_KEY = 'mutarjim.dailyChallenge.v2';
const VISUAL_DAILY_CHALLENGE_UNIT_ID = 'basics-01';

// Mirrors platform.js dayKey(d) using local calendar year-month-day (YYYY-MM-DD).
function localDayKey(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function createDailyChallengeFixture(date = new Date()) {
  return {
    date: localDayKey(date),
    unitId: VISUAL_DAILY_CHALLENGE_UNIT_ID,
    done: false
  };
}

// Seeds localStorage only when keys are absent so fresh contexts always begin from
// a known deterministic fixture while in-context mutations persist across reloads.
async function seedLocalStorageIfMissing(context, entries) {
  await context.addInitScript((map) => {
    for (const [k, v] of Object.entries(map)) {
      if (localStorage.getItem(k) === null) {
        localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      }
    }
  }, entries);
}

async function waitForVisualStability(page) {
  await page.evaluate(async () => {
    if (typeof document.getAnimations === 'function') {
      const anims = document.getAnimations({ subtree: true }).filter((a) => {
        const timing = typeof a.effect?.getComputedTiming === 'function' ? a.effect.getComputedTiming() : null;
        return timing ? Number.isFinite(timing.endTime) : true;
      });
      await Promise.race([
        Promise.all(anims.map((a) => a.finished.catch(() => {}))),
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function measureSvgViewportAlignment(page, selector = '.const-svg') {
  return page.evaluate((sel) => {
    const svg = document.querySelector(sel);
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const centerY = r.top + (r.height / 2);
    const centerOffsetRatio = Math.abs(centerY - (vh / 2)) / Math.max(1, vh);
    return {
      top: Math.round(r.top),
      bottom: Math.round(r.bottom),
      left: Math.round(r.left),
      right: Math.round(r.right),
      width: Math.round(r.width),
      height: Math.round(r.height),
      viewportHeight: vh,
      viewportWidth: vw,
      centerY: Math.round(centerY),
      centerOffsetRatio: Number(centerOffsetRatio.toFixed(4)),
      visibleCenterBand: centerOffsetRatio <= 0.25 && r.top >= -r.height * 0.25 && r.bottom <= vh + r.height * 0.25
    };
  }, selector);
}

async function centerConstellationAndSelectNode(page) {
  await page.waitForSelector('.const-svg', { state: 'visible' });
  const unselected = page.locator('.const-svg .const-concept:not(.is-selected)').first();
  await unselected.waitFor({ state: 'visible' });

  const targetNodeId = await unselected.getAttribute('data-node');
  assert.ok(targetNodeId, 'Unselected constellation node must expose a data-node identifier');

  await page.locator('.const-svg').evaluate((el) => {
    el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
  });
  await waitForVisualStability(page);
  const before = await measureSvgViewportAlignment(page, '.const-svg');
  assert.ok(before && before.visibleCenterBand, `Constellation SVG must be centered before click (got ${JSON.stringify(before)})`);

  await page.locator(`.const-svg .const-concept[data-node="${targetNodeId}"]`).click();

  const selectedSelector = `.const-svg .const-concept[data-node="${targetNodeId}"].is-selected`;
  await page.waitForSelector(selectedSelector, { state: 'visible' });
  const selectedState = await page.locator(selectedSelector).evaluate((el) => ({
    pressed: el.getAttribute('aria-pressed'),
    hasSelectedClass: el.classList.contains('is-selected')
  }));
  assert.equal(selectedState.hasSelectedClass, true, `Clicked constellation node (${targetNodeId}) must become .is-selected`);
  assert.equal(selectedState.pressed, 'true', `Clicked constellation node (${targetNodeId}) must report aria-pressed="true"`);

  // Re-center after selection in case inspector height changed during re-render.
  await page.locator('.const-svg').evaluate((el) => {
    el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
  });
  await waitForVisualStability(page);
  const after = await measureSvgViewportAlignment(page, '.const-svg');
  assert.ok(after && after.visibleCenterBand, `Constellation SVG center must remain in the central visible band after selection (got ${JSON.stringify(after)})`);

  return { targetNodeId, before, after };
}

function resolveChromiumExecutable() {
  const candidates = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    typeof chromium.executablePath === 'function' ? chromium.executablePath() : '',
    '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return candidates[0] || '';
}

async function ensureUnitToolsOpen(page, requiredSelector = '#unitBilingualBtn') {
  const disclosure = page.locator('#unitToolsDisclosure');
  await disclosure.waitFor({ state: 'attached' });
  const isOpen = await disclosure.evaluate((el) => el.open === true);
  if (!isOpen) {
    const toggle = disclosure.locator(':scope > summary.unit-tools-toggle');
    await toggle.waitFor({ state: 'visible' });
    await toggle.click();
    await page.waitForFunction(() => {
      const el = document.getElementById('unitToolsDisclosure');
      return !!(el && el.open === true);
    });
  }
  if (requiredSelector) {
    await page.waitForSelector(requiredSelector, { state: 'visible' });
  }
}

async function closeUnitToolsIfToggleVisible(page) {
  const toggle = page.locator('#unitToolsDisclosure > summary.unit-tools-toggle');
  if (await toggle.isVisible()) {
    const isOpen = await page.locator('#unitToolsDisclosure').evaluate((el) => el.open === true);
    if (isOpen) {
      await toggle.click();
      await page.waitForFunction(() => {
        const el = document.getElementById('unitToolsDisclosure');
        return !!(el && el.open === false);
      });
    }
  }
}

const ALL_PAGES = [
  {
    name: 'dashboard',
    path: 'index.html',
    titleIncludes: 'مرصد المعنى',
    activeNavHref: 'index.html',
    requiredSelector: '#greet',
    forbiddenSelector: '#bookGrid',
    contentIncludes: 'مساحتك الهادئة لممارسة الترجمة',
    modeCheck: () => !!document.getElementById('continueCard') && !!document.getElementById('statGrid')
  },
  {
    name: 'library',
    path: 'library.html',
    titleIncludes: 'المكتبة الأكاديمية',
    activeNavHref: 'library.html',
    requiredSelector: '#bookGrid .book-card',
    forbiddenSelector: '#greet',
    contentIncludes: 'مكتبة المترجم',
    modeCheck: () => {
      const grid = document.getElementById('bookGrid');
      const editorialTab = document.querySelector('#viewModeTabs [data-view="editorial"]');
      return !!grid && !grid.classList.contains('book-catalogue') && !!editorialTab && editorialTab.classList.contains('is-on');
    }
  },
  {
    name: 'library-catalogue',
    path: 'library.html?view=catalogue',
    titleIncludes: 'المكتبة الأكاديمية',
    activeNavHref: 'library.html',
    requiredSelector: '#bookGrid.book-catalogue',
    forbiddenSelector: '#greet',
    contentIncludes: 'مكتبة المترجم',
    modeCheck: () => {
      const grid = document.getElementById('bookGrid');
      const catTab = document.querySelector('#viewModeTabs [data-view="catalogue"]');
      return !!grid && grid.classList.contains('book-catalogue') && !!catTab && catTab.classList.contains('is-on');
    }
  },
  {
    name: 'book',
    path: 'book.html?b=basics',
    activeNavHref: 'library.html',
    requiredSelector: '#bookHero .book-hero-title, #bookHero h1',
    forbiddenSelector: '#greet',
    contentIncludes: 'أساسيات الترجمة',
    modeCheck: () => !!document.getElementById('bookParts') && document.getElementById('bookParts').innerText.trim().length > 20 && !!document.getElementById('researchDesk')
  },
  {
    name: 'unit',
    path: 'unit.html?u=basics-01',
    activeNavHref: 'library.html',
    requiredSelector: '#trStudio',
    forbiddenSelector: '#greet',
    contentIncludes: 'الحرفي أم التواصلي؟',
    modeCheck: () => !!document.getElementById('decisionMap') && !!document.getElementById('quiz')
  },
  {
    name: 'unit-02',
    path: 'unit-02.html',
    titleIncludes: 'الوحدة ٢',
    activeNavHref: 'library.html',
    requiredSelector: '#examples .ex',
    forbiddenSelector: '#greet',
    contentIncludes: 'الحرفية: متى تكون صحيحة؟',
    modeCheck: () => document.querySelectorAll('#examples .ex').length === 6 && !!document.getElementById('modelBtn')
  },
  {
    name: 'lab',
    path: 'lab.html?tool=anatomy',
    titleIncludes: 'المختبر اللغوي',
    activeNavHref: 'lab.html',
    requiredSelector: '#labToolTabs [data-tool="anatomy"].is-on',
    forbiddenSelector: '#greet',
    contentIncludes: 'تشريح الجملة',
    modeCheck: () => !!document.getElementById('labStage') && !document.getElementById('wbToolTabs')
  },
  {
    name: 'workbench',
    path: 'workbench.html?tool=diff',
    titleIncludes: 'محترف المترجم',
    activeNavHref: 'workbench.html',
    requiredSelector: '#wbToolTabs [data-tool="diff"].is-on',
    forbiddenSelector: '#greet',
    contentIncludes: 'محرك الفروق',
    modeCheck: () => !!document.getElementById('diffDraftA') && !!document.getElementById('diffDraftB') && !document.querySelector('#wbStage [data-sim-pick]')
  },
  {
    name: 'workbench-simulator',
    path: 'workbench.html?tool=simulator',
    titleIncludes: 'محترف المترجم',
    activeNavHref: 'workbench.html',
    requiredSelector: '#wbToolTabs [data-tool="simulator"].is-on',
    forbiddenSelector: '#greet',
    contentIncludes: 'محاكي',
    modeCheck: () => !!document.querySelector('#wbStage [data-sim-pick]') && !document.getElementById('diffDraftA')
  },
  {
    name: 'progress',
    path: 'progress.html',
    titleIncludes: 'مرصد التقدّم',
    activeNavHref: 'progress.html',
    requiredSelector: '#obsRadarSvgWrap',
    forbiddenSelector: '#greet',
    contentIncludes: 'مسارك في المنصة',
    modeCheck: () => !!document.getElementById('obsWorkspaceStrip') && !!document.getElementById('backupBtn')
  },
  {
    name: 'glossary',
    path: 'glossary.html',
    titleIncludes: 'الذاكرة المصطلحية',
    activeNavHref: 'glossary.html',
    requiredSelector: '#termForm',
    forbiddenSelector: '#greet',
    contentIncludes: 'قاموسك الشخصي',
    modeCheck: () => !!document.getElementById('glossaryModeTabs') && !!document.getElementById('termList')
  },
  {
    name: 'notebook',
    path: 'notebook.html',
    titleIncludes: 'مختبر الأخطاء',
    activeNavHref: 'notebook.html',
    requiredSelector: '#nbSummaryStrip',
    forbiddenSelector: '#greet',
    contentIncludes: 'دفتر الأخطاء',
    modeCheck: () => !!document.getElementById('nbIntro') && !!document.getElementById('nbSelfTestBtn')
  }
];

const VIEWPORTS = [
  { name: 'desktop-1440', width: 1440, height: 1000, mobile: false },
  { name: 'tablet-landscape-1024', width: 1024, height: 768, mobile: false },
  { name: 'tablet-portrait-768', width: 768, height: 1024, mobile: true },
  { name: 'mobile-430', width: 430, height: 932, mobile: true },
  { name: 'mobile-390', width: 390, height: 844, mobile: true },
  { name: 'mobile-360', width: 360, height: 800, mobile: true }
];

let baseUrl = '';
let ownServer = null;
let serverMode = 'ephemeral-express';
let browser = null;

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
    const errText = req.failure()?.errorText || 'failed';
    // Lazy-loaded 3D manuscript ES modules imported in the background can legitimately
    // receive net::ERR_ABORTED when Playwright navigates/reloads away before fetch finishes.
    const isBenignLazy3dAbort =
      errText === 'net::ERR_ABORTED' &&
      /\/(?:vendor\/three|js\/immersive)\//.test(reqUrl);
    if (reqUrl.startsWith(origin) && !isBenignLazy3dAbort) {
      failedRequests.push(`${req.method()} ${reqUrl} (${errText})`);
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
  platform: process.platform,
  arch: process.arch,
  matrixRoutes: ALL_PAGES.length,
  matrixViewports: VIEWPORTS.length,
  matrixChecks: 0,
  visualCaptureEnabled: CAPTURE_VISUALS,
  visualCaptureOnly: VISUAL_CAPTURE_ONLY
};

test.before(async () => {
  fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
  const target = await resolveTestTarget({ env: process.env, rootDir: ROOT });
  ownServer = target.srv;
  baseUrl = target.url;
  serverMode = target.mode;

  const execPath = resolveChromiumExecutable();
  if (!execPath || !fs.existsSync(execPath)) {
    throw new Error(
      `Playwright Chromium executable not found at "${execPath}". Run "npm run test:setup" (or "npx playwright install --with-deps chromium" on Linux CI) before running browser tests.`
    );
  }

  try {
    browser = await chromium.launch({ executablePath: execPath });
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
    suiteMetrics.baseUrlMode = serverMode;
    suiteMetrics.baseUrlOrigin = baseUrl;
    fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
    fs.writeFileSync(BROWSER_REPORT_PATH, JSON.stringify(suiteMetrics, null, 2) + '\n', 'utf8');
  }
});

test('Test server integrity: ephemeral isolation (no port 3000 reuse), strict 404 on unknown routes, and external URL guard', async () => {
  if (!process.env.TURJUMAN_URL) {
    assert.equal(serverMode, 'ephemeral-express');
    assert.ok(ownServer, 'Default test execution must spin up its own ephemeral Express server');
    assert.notEqual(new URL(baseUrl).port, '3000', 'Harness must never auto-reuse port 3000 without explicit TURJUMAN_URL');
  }

  // Negative HTTP 404 checks (both raw HTTP and real browser navigation)
  if (serverMode === 'ephemeral-express') {
    const missingHtmlRes = await fetchText(`${baseUrl}/missing-turjuman-page.html`);
    assert.equal(missingHtmlRes.status, 404, 'Unknown HTML route must return HTTP 404, not index.html');
    assert.equal(missingHtmlRes.body.includes('id="atelierShell"'), false, '404 response must not silently serve index.html');

    const missingAssetRes = await fetchText(`${baseUrl}/missing-turjuman-asset.js`);
    assert.equal(missingAssetRes.status, 404, 'Unknown JS asset must return HTTP 404');

    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    try {
      const page = await context.newPage();
      const navRes = await page.goto(`${baseUrl}/missing-turjuman-page.html`, { waitUntil: 'domcontentloaded' });
      assert.equal(navRes.status(), 404, 'Playwright navigation to missing HTML route must observe HTTP 404');
      assert.equal(await page.locator('#greet').count(), 0, '404 page must not fall back to dashboard DOM');
    } finally {
      await context.close();
    }
  }

  // Guard: unreachable or non-Turjuman TURJUMAN_URL must fail loudly without fallback
  await assert.rejects(
    () => verifyExternalTurjumanServer('http://127.0.0.1:1'),
    /unreachable|Refusing/i
  );

  const unrelatedApp = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<html><body><h1>Generic App on Port</h1></body></html>');
  });
  await new Promise((resolve) => unrelatedApp.listen(0, '127.0.0.1', resolve));
  try {
    const unrelatedPort = unrelatedApp.address().port;
    await assert.rejects(
      () => verifyExternalTurjumanServer(`http://127.0.0.1:${unrelatedPort}`),
      /does not appear to be serving Turjuman/i
    );
  } finally {
    if (typeof unrelatedApp.closeAllConnections === 'function') unrelatedApp.closeAllConnections();
    await new Promise((resolve) => unrelatedApp.close(resolve));
  }
});

test('12 routes × 6 viewports matrix: HTTP 200, route identity, query modes, zero errors, RTL/LTR, zero overflow, responsive nav', async () => {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      hasTouch: !!vp.mobile,
      isMobile: !!vp.mobile
    });
    const page = await context.newPage();
    const collector = attachErrorCollectors(page, baseUrl);

    try {
      for (const pg of ALL_PAGES) {
        const res = await page.goto(`${baseUrl}/${pg.path}`, { waitUntil: 'load' });
        assert.ok(res && res.status() === 200, `${pg.path} @ ${vp.name} must return 200`);
        await page.waitForSelector(pg.requiredSelector, { timeout: 5000 });
        await waitForPageReady(page);
        await page.waitForTimeout(100);

        const metrics = await page.evaluate((spec) => {
          const htmlDir = document.documentElement.getAttribute('dir');
          const scrollW = document.documentElement.scrollWidth;
          const innerW = window.innerWidth;
          const ltrNodes = Array.from(document.querySelectorAll('[dir="ltr"], .en-text, .ex-en, .notice-en, .task-en'));
          const badLtr = ltrNodes.filter((el) => getComputedStyle(el).direction !== 'ltr').length;
          const hasBottomNav = !!document.querySelector('.at-bottom-nav');
          const bottomNavVisible = hasBottomNav && getComputedStyle(document.querySelector('.at-bottom-nav')).display !== 'none';
          const sidebarEl = document.querySelector('.at-sidebar');
          const sidebarVisible = sidebarEl && getComputedStyle(sidebarEl).display !== 'none';
          const activeNav = document.querySelector('.at-sidebar .at-nav-link.is-active');
          const activeNavHref = activeNav ? activeNav.getAttribute('href') : '';
          const bodyText = document.body ? document.body.innerText.trim() : '';
          const forbiddenFound = spec.forbiddenSelector ? document.querySelectorAll(spec.forbiddenSelector).length : 0;
          return {
            title: document.title,
            bodyTextLen: bodyText.length,
            hasContentMarker: spec.contentIncludes ? bodyText.includes(spec.contentIncludes) : true,
            forbiddenFound,
            activeNavHref,
            htmlDir,
            scrollW,
            innerW,
            badLtr,
            bottomNavVisible,
            sidebarVisible
          };
        }, {
          forbiddenSelector: pg.forbiddenSelector || '',
          contentIncludes: pg.contentIncludes || ''
        });

        assert.ok(metrics.bodyTextLen > 80, `${pg.path} @ ${vp.name} must render substantial content`);
        if (pg.titleIncludes) {
          assert.ok(metrics.title.includes(pg.titleIncludes), `${pg.path} @ ${vp.name} title "${metrics.title}" must include "${pg.titleIncludes}"`);
        }
        assert.equal(metrics.hasContentMarker, true, `${pg.path} @ ${vp.name} missing expected content "${pg.contentIncludes}"`);
        assert.equal(metrics.forbiddenFound, 0, `${pg.path} @ ${vp.name} rendered unexpected selector "${pg.forbiddenSelector}" (possible fallback leak)`);
        assert.equal(metrics.activeNavHref, pg.activeNavHref, `${pg.path} @ ${vp.name} active sidebar link must be "${pg.activeNavHref}"`);

        const modeOk = await page.evaluate(pg.modeCheck);
        assert.equal(modeOk, true, `${pg.path} @ ${vp.name} failed route/query-mode identity verification`);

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
    } finally {
      await context.close();
    }
  }
  assert.equal(suiteMetrics.matrixChecks, ALL_PAGES.length * VIEWPORTS.length, 'Expected 72 route × viewport checks');
});

test('Mobile More Modal accessibility in real Chromium: focus trap, inert background, scroll lock restoration, active indicator', async () => {
  for (const vp of [VIEWPORTS[4], VIEWPORTS[5]]) { // 390x844 and 360x800
    const { context, page, collector } = await openIsolatedPage(vp, 'index.html');
    try {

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
    } finally {
      await context.close();
    }
  }
});

test('Global Shell: Desktop sidebar collapse, keyboard focus visibility, breadcrumbs, and Ctrl+K command palette', async () => {
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'index.html');
  try {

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
  } finally {
    await context.close();
  }
});

test('Library: search, filter, Editorial / Catalogue / Constellation views, and Book Detail navigation', async () => {
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'library.html');
  try {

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
  } finally {
    await context.close();
  }
});

test('Lesson Workspace A (unit.html + render-unit.js): full interactive flow & deep links', async () => {
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'unit.html?u=basics-01');
  try {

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
  } finally {
    await context.close();
  }
});

test('Lesson Workspace B (unit-02.html + app.js): standalone examples, model answer, quiz, notebook & focus mode', async () => {
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'unit-02.html');
  try {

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
  } finally {
    await context.close();
  }
});

test('Linguistic Lab & Translator Workbench: all 5 tools each switch and render cleanly', async () => {
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'lab.html?tool=anatomy');
  try {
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
  } finally {
    await context.close();
  }
});

test('Glossary CRUD + TM tab, Error Notebook triage, Observatory & Backup round-trip', async () => {
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'glossary.html');
  try {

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
  } finally {
    await context.close();
  }
});

test('Daily Challenge lifecycle: hidden initial state, draft typing, reveal, completion persistence, repeat toggle, reload & edge fallbacks', async () => {
  // 1. Standard lifecycle on clean storage
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'index.html');
  try {
    await page.waitForSelector('#dailyRevealBtn', { timeout: 5000 });
    await page.waitForSelector('#dailyAnswerBox', { state: 'attached' });

    const initial = await page.evaluate(() => {
      const box = document.getElementById('dailyAnswerBox');
      const btn = document.getElementById('dailyRevealBtn');
      return {
        hiddenAttr: box.hidden,
        display: getComputedStyle(box).display,
        rectHeight: box.getBoundingClientRect().height,
        expanded: btn.getAttribute('aria-expanded'),
        itemComm: (window.UNIT_DATA && window.UNIT_DATA.compare && window.UNIT_DATA.compare.items && window.UNIT_DATA.compare.items[0]?.comm) || '',
        itemWhy: (window.UNIT_DATA && window.UNIT_DATA.compare && window.UNIT_DATA.compare.items && window.UNIT_DATA.compare.items[0]?.why) || ''
      };
    });
    assert.equal(initial.hiddenAttr, true, 'Answer box must have hidden attribute initially');
    assert.equal(initial.display, 'none', 'Answer box must compute display:none initially');
    assert.equal(initial.rectHeight, 0, 'Answer box must not be visibly rendered initially');
    assert.equal(initial.expanded, 'false', 'Reveal button must report aria-expanded="false" initially');
    assert.ok(initial.itemComm.length > 0, 'Daily challenge must load a real compare item');

    // Type draft without revealing
    await page.locator('#dailyDraft').fill('مسودة اختبارية لتحدي اليوم');
    assert.equal(await page.evaluate(() => document.getElementById('dailyAnswerBox').hidden), true);

    // Reveal answer
    await page.locator('#dailyRevealBtn').click();
    const revealed = await page.evaluate(() => {
      const box = document.getElementById('dailyAnswerBox');
      const btn = document.getElementById('dailyRevealBtn');
      const saved = JSON.parse(localStorage.getItem('mutarjim.dailyChallenge.v2') || 'null');
      return {
        hiddenAttr: box.hidden,
        display: getComputedStyle(box).display,
        text: box.innerText,
        expanded: btn.getAttribute('aria-expanded'),
        btnText: btn.textContent.trim(),
        savedDone: !!(saved && saved.done)
      };
    });
    assert.equal(revealed.hiddenAttr, false);
    assert.notEqual(revealed.display, 'none');
    assert.ok(revealed.text.includes(initial.itemComm), 'Revealed box must display communicative translation');
    assert.ok(revealed.text.includes(initial.itemWhy), 'Revealed box must display reasoning');
    assert.equal(revealed.expanded, 'true');
    assert.equal(revealed.savedDone, true, 'Revealing must persist daily challenge completion');

    // Hide again + repeat toggle
    await page.locator('#dailyRevealBtn').click();
    assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('dailyAnswerBox')).display), 'none');
    assert.equal(await page.locator('#dailyRevealBtn').getAttribute('aria-expanded'), 'false');
    await page.locator('#dailyRevealBtn').click();
    assert.notEqual(await page.evaluate(() => getComputedStyle(document.getElementById('dailyAnswerBox')).display), 'none');

    // Reload persistence: button reflects completed state while answer starts hidden again
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#dailyRevealBtn', { timeout: 5000 });
    const afterReload = await page.evaluate(() => ({
      btnText: document.getElementById('dailyRevealBtn').textContent.trim(),
      hiddenAttr: document.getElementById('dailyAnswerBox').hidden,
      display: getComputedStyle(document.getElementById('dailyAnswerBox')).display
    }));
    assert.ok(afterReload.btnText.includes('أُنجز'), `After reload button should show completed state (got "${afterReload.btnText}")`);
    assert.equal(afterReload.hiddenAttr, true);
    assert.equal(afterReload.display, 'none');

    collector.assertClean('daily-challenge-lifecycle');
  } finally {
    await context.close();
  }

  // 2. Missing compare item fallback
  const ctxNoItem = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  try {
    const p = await ctxNoItem.newPage();
    await p.route('**/data/units/*.js', (route) => route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: 'window.UNIT_DATA = { compare: { items: [] } };'
    }));
    await p.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('#dailyChallengeCard .daily-actions a', { timeout: 5000 });
    assert.equal(await p.locator('#dailyRevealBtn').count(), 0, 'Empty compare.items must render fallback link instead of broken reveal button');
  } finally {
    await ctxNoItem.close();
  }

  // 3. Unavailable unit script (HTTP 404) fallback
  const ctx404 = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  try {
    const p = await ctx404.newPage();
    await p.route('**/data/units/*.js', (route) => route.fulfill({ status: 404, body: 'Not found' }));
    await p.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('#dailyChallengeCard .daily-actions a', { timeout: 5000 });
    assert.equal(await p.locator('#dailyRevealBtn').count(), 0, 'Unavailable unit script must render graceful fallback');
  } finally {
    await ctx404.close();
  }
});

test('Numeral synchronization: bidirectional Arabic/Western sync across dynamic renders without corrupting inputs, code, or English text', async () => {
  // Load in latin mode and switch dynamically
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'index.html', {
    'mutarjim.prefs.v2': { themeMode: 'dark', numerals: 'latin' }
  });
  try {
    await page.waitForSelector('#dailyChallengeCard .daily-head', { timeout: 5000 });
    await page.locator('#dailyDraft').fill('اختبار ١٢٣ و 456');

    const checkCounts = () => page.evaluate(() => ({
      streak: document.getElementById('streakNum').textContent.trim(),
      streakZero: document.getElementById('streakNum').getAttribute('data-is-zero'),
      statAr: (document.getElementById('statGrid').innerText.match(/[\u0660-\u0669]/g) || []).length,
      statLat: (document.getElementById('statGrid').innerText.match(/[0-9]/g) || []).length,
      draftVal: document.getElementById('dailyDraft').value,
      dailyAr: (document.getElementById('dailyChallengeCard').innerText.match(/[\u0660-\u0669]/g) || []).length
    }));

    const initLat = await checkCounts();
    assert.equal(initLat.streak, '—', 'Unstarted zero streak must display intentional em-dash placeholder');
    assert.equal(initLat.streakZero, '1', 'Zero streak must expose data-is-zero="1"');
    assert.equal(initLat.statAr, 0, 'Dashboard stats must have zero Arabic-Indic digits in latin mode');
    assert.ok(initLat.statLat > 0, 'Dashboard stats must show Western digits in latin mode');
    assert.equal(initLat.draftVal, 'اختبار ١٢٣ و 456', 'User input must never be mutated by numeral sync');
    assert.equal(initLat.dailyAr, 0, 'Async Daily Challenge card must sync to latin mode');

    // Toggle latin -> arabic -> latin -> arabic without reload
    await page.evaluate(() => PF.setPrefs({ numerals: 'arabic' }));
    await page.waitForTimeout(60);
    const asAr = await checkCounts();
    assert.equal(asAr.streak, '—', 'Zero streak placeholder must remain em-dash in arabic mode');
    assert.equal(asAr.streakZero, '1');
    assert.equal(asAr.statLat, 0, 'Switching latin->arabic without reload must leave zero Western digits in #statGrid');
    assert.ok(asAr.statAr > 0);
    assert.equal(asAr.draftVal, 'اختبار ١٢٣ و 456', 'User input must stay untouched on switch');

    // Theme switch must preserve numerals pref
    await page.evaluate(() => PF.setPrefs({ themeMode: 'light' }));
    await page.waitForTimeout(40);
    assert.equal(await page.evaluate(() => PF.prefs().numerals), 'arabic');
    await page.evaluate(() => PF.setPrefs({ numerals: 'latin' }));
    await page.waitForTimeout(40);
    const backLat = await checkCounts();
    assert.equal(backLat.statAr, 0);
    assert.ok(backLat.statLat > 0);
    await page.evaluate(() => PF.setPrefs({ numerals: 'arabic' }));
    await page.waitForTimeout(40);
    const backAr = await checkCounts();
    assert.equal(backAr.statLat, 0);
    assert.ok(backAr.statAr > 0);
    await page.evaluate(() => PF.setPrefs({ numerals: 'latin', themeMode: 'dark' }));
    await page.waitForTimeout(40);

    // Active (non-zero) streak must switch real digits Latin <-> Arabic without reload
    await page.evaluate(() => {
      const now = new Date();
      const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const prev = new Date(now);
      prev.setDate(prev.getDate() - 1);
      localStorage.setItem('mutarjim.days', JSON.stringify([fmt(prev), fmt(now)]));
      if (typeof renderDashboard === 'function') renderDashboard();
    });
    await page.waitForTimeout(40);
    const activeLat = await checkCounts();
    assert.equal(activeLat.streakZero, '0');
    assert.equal(activeLat.streak, '2', 'Active 2-day streak must render Western "2" in latin mode');
    await page.evaluate(() => PF.setPrefs({ numerals: 'arabic' }));
    await page.waitForTimeout(40);
    const activeAr = await checkCounts();
    assert.equal(activeAr.streak, '٢', 'Active 2-day streak must render Arabic-Indic "٢" in arabic mode');
    await page.evaluate(() => PF.setPrefs({ numerals: 'latin' }));
    await page.waitForTimeout(40);
    assert.equal((await checkCounts()).streak, '2', 'Active 2-day streak must toggle back to Western "2"');

    // Workbench dynamic tab switch (diff -> radar) in latin mode
    await page.goto(`${baseUrl}/workbench.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#wbToolTabs');
    await page.locator('#wbToolTabs [data-tool="radar"]').click();
    await page.waitForTimeout(100);
    const wbRadarAr = await page.evaluate(() => (document.getElementById('wbStage').innerText.match(/[\u0660-\u0669]/g) || []).length);
    assert.equal(wbRadarAr, 0, 'Workbench radar tab must contain zero Arabic-Indic digits in latin mode');

    // Glossary dynamic entry in latin mode
    await page.goto(`${baseUrl}/glossary.html`, { waitUntil: 'domcontentloaded' });
    await page.locator('#termEn').fill('ISO 9001');
    await page.locator('#termAr').fill('معيار الجودة 2015');
    await page.locator('#termForm button[type="submit"]').click();
    await page.waitForTimeout(80);
    const glCheck = await page.evaluate(() => ({
      arInList: (document.getElementById('termList').innerText.match(/[\u0660-\u0669]/g) || []).length,
      hasIso: document.getElementById('termList').innerText.includes('ISO 9001')
    }));
    assert.equal(glCheck.arInList, 0);
    assert.equal(glCheck.hasIso, true, 'Embedded English codes/numbers must stay intact');

    // Library dynamic toggle & English year preservation
    await page.goto(`${baseUrl}/library.html?view=catalogue`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#bookGrid.book-catalogue');
    const libAr = await page.evaluate(() => (document.getElementById('statLine').innerText.match(/[\u0660-\u0669]/g) || []).length);
    assert.equal(libAr, 0);

    // Notebook switch without reload
    await page.evaluate(() => {
      localStorage.setItem('mutarjim.notebook.basics-01', JSON.stringify([
        { q: 'اختبار رقم', chosen: 'أ', right: 'ب', why: 'سبب', at: '2026-01-02T00:00:00.000Z' }
      ]));
    });
    await page.goto(`${baseUrl}/notebook.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#nbSummaryStrip');
    assert.equal(await page.evaluate(() => (document.getElementById('nbSummaryStrip').innerText.match(/[\u0660-\u0669]/g) || []).length), 0);
    await page.evaluate(() => PF.setPrefs({ numerals: 'arabic' }));
    await page.waitForTimeout(60);
    assert.equal(await page.evaluate(() => (document.getElementById('nbSummaryStrip').innerText.match(/[0-9]/g) || []).length), 0);

    collector.assertClean('numeral-synchronization');
  } finally {
    await context.close();
  }
});

test('Knowledge Constellation: zero desktop collisions, zero clipping, keyboard navigation with focus restoration, ARIA states, and readable mobile scroll view', async () => {
  const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'library.html?view=constellation');
  try {
    await page.waitForSelector('.const-svg');
    const desk = await page.evaluate(() => {
      const svg = document.querySelector('.const-svg');
      const sr = svg.getBoundingClientRect();
      const vb = svg.viewBox.baseVal;
      const scale = sr.width / vb.width;
      const texts = Array.from(svg.querySelectorAll('text')).map((t) => {
        const r = t.getBoundingClientRect();
        const cs = getComputedStyle(t);
        return {
          txt: t.textContent.trim(),
          renFs: +(parseFloat(cs.fontSize) * scale).toFixed(2),
          left: r.left - sr.left, right: r.right - sr.left,
          top: r.top - sr.top, bottom: r.bottom - sr.top
        };
      });
      const collisions = [];
      for (let i = 0; i < texts.length; i += 1) {
        for (let j = i + 1; j < texts.length; j += 1) {
          const a = texts[i], b = texts[j];
          const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (ox > 1 && oy > 1) collisions.push(`${a.txt} × ${b.txt}`);
        }
      }
      const clipped = texts.filter((t) => t.left < -1 || t.top < -1 || t.right > sr.width + 1 || t.bottom > sr.height + 1);
      const selected = svg.querySelector('.const-concept.is-selected');
      return {
        collisions,
        clipped: clipped.map((x) => x.txt),
        minRenPx: Math.min(...texts.map((t) => t.renFs)),
        selectedNode: selected ? selected.getAttribute('data-node') : '',
        selectedPressed: selected ? selected.getAttribute('aria-pressed') : '',
        pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 1
      };
    });
    assert.deepEqual(desk.collisions, [], 'Desktop Knowledge Constellation must have zero overlapping labels');
    assert.deepEqual(desk.clipped, [], 'Desktop Knowledge Constellation must have zero clipped labels');
    assert.equal(desk.selectedPressed, 'true');
    assert.equal(desk.pageOverflow, false);
    assert.ok(desk.minRenPx >= 8.2, `Desktop SVG text must remain legible (got ${desk.minRenPx}px)`);

    // Keyboard ArrowRight must move selection AND restore focus to the newly selected SVG node
    const beforeNode = desk.selectedNode;
    await page.locator(`.const-svg [data-node="${beforeNode}"]`).focus();
    await page.keyboard.press('ArrowRight');
    const afterKey = await page.evaluate(() => {
      const ae = document.activeElement;
      return {
        activeNode: ae ? ae.getAttribute('data-node') : '',
        activeInSvg: !!(ae && ae.closest('.const-svg')),
        ariaPressed: ae ? ae.getAttribute('aria-pressed') : ''
      };
    });
    assert.notEqual(afterKey.activeNode, beforeNode, 'ArrowRight must select the next concept node');
    assert.equal(afterKey.activeInSvg, true, 'Focus must be restored to the newly selected SVG node after re-render');
    assert.equal(afterKey.ariaPressed, 'true');

    collector.assertClean('constellation-desktop');
  } finally {
    await context.close();
  }

  for (const mobVp of [VIEWPORTS[4], VIEWPORTS[5]]) {
    const { context, page, collector } = await openIsolatedPage(mobVp, 'library.html?view=constellation');
    try {
      await page.waitForSelector('.const-svg');
      const mob = await page.evaluate(() => {
        const svg = document.querySelector('.const-svg');
        const sr = svg.getBoundingClientRect();
        const vb = svg.viewBox.baseVal;
        const scale = sr.width / vb.width;
        const minRenPx = Math.min(...Array.from(svg.querySelectorAll('text')).map((t) => parseFloat(getComputedStyle(t).fontSize) * scale));
        const clipped = Array.from(svg.querySelectorAll('text')).filter((t) => {
          const r = t.getBoundingClientRect();
          return (r.left - sr.left) < -1 || (r.top - sr.top) < -1 || (r.right - sr.left) > sr.width + 1 || (r.bottom - sr.top) > sr.height + 1;
        });
        return {
          minRenPx: +minRenPx.toFixed(2),
          pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          clippedCount: clipped.length
        };
      });
      assert.equal(mob.pageOverflow, false, `Mobile Constellation @ ${mobVp.name} must not cause page-level horizontal overflow`);
      assert.equal(mob.clippedCount, 0, `Mobile Constellation @ ${mobVp.name} must not clip SVG labels`);
      assert.ok(mob.minRenPx >= 10, `Mobile Constellation @ ${mobVp.name} SVG text must be >= 10px inside scroll view (got ${mob.minRenPx}px)`);
      collector.assertClean(`constellation-${mobVp.name}`);
    } finally {
      await context.close();
    }
  }
});

test('Interactive SVG & ARIA tablist keyboard navigation: Skill Radar, Constellation, Lab/Workbench/Glossary/Studio tabs', async () => {
  // 1. Skill Radar SVG + axis tablist on progress.html
  {
    const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'progress.html');
    try {
      await page.waitForSelector('.obs-radar-svg .obs-radar-node');
      const initRadar = await page.evaluate(() => {
        const svg = document.querySelector('.obs-radar-svg');
        const nodes = Array.from(svg.querySelectorAll('.obs-radar-node'));
        const statusEl = document.getElementById('obsRadarStatus');
        const panelEl = document.getElementById('obsAxisPanel');
        const dimKeys = nodes.map((n) => n.getAttribute('data-dim'));
        const tab0 = document.querySelector(`.obs-axis-btn[data-dim="${dimKeys[0]}"]`);
        return {
          svgRole: svg.getAttribute('role'),
          describedBy: svg.getAttribute('aria-describedby'),
          dimKeys,
          statusLen: statusEl ? statusEl.textContent.trim().length : 0,
          panelRole: panelEl ? panelEl.getAttribute('role') : '',
          tab0Selected: tab0 ? tab0.getAttribute('aria-selected') : ''
        };
      });
      assert.equal(initRadar.svgRole, 'group');
      assert.equal(initRadar.describedBy, 'obsRadarStatus');
      assert.ok(initRadar.dimKeys.length >= 4);
      assert.ok(initRadar.statusLen > 20);
      assert.equal(initRadar.panelRole, 'tabpanel');
      assert.equal(initRadar.tab0Selected, 'true');

      // Keyboard navigation on SVG radar node (ArrowRight -> End -> Home)
      await page.locator(`.obs-radar-svg .obs-radar-node[data-dim="${initRadar.dimKeys[0]}"]`).focus();
      await page.keyboard.press('ArrowRight');
      const afterSvgRight = await page.evaluate((nextDim) => ({
        dim: document.activeElement?.getAttribute('data-dim'),
        inSvg: !!document.activeElement?.closest('.obs-radar-svg'),
        pressed: document.activeElement?.getAttribute('aria-pressed'),
        tab1Selected: document.querySelector(`.obs-axis-btn[data-dim="${nextDim}"]`)?.getAttribute('aria-selected'),
        statusText: document.getElementById('obsRadarStatus')?.textContent || ''
      }), initRadar.dimKeys[1]);
      assert.equal(afterSvgRight.dim, initRadar.dimKeys[1]);
      assert.equal(afterSvgRight.inSvg, true, 'Focus must restore to active SVG radar node');
      assert.equal(afterSvgRight.pressed, 'true');
      assert.equal(afterSvgRight.tab1Selected, 'true');

      await page.keyboard.press('End');
      const afterSvgEnd = await page.evaluate(() => document.activeElement?.getAttribute('data-dim'));
      assert.equal(afterSvgEnd, initRadar.dimKeys[initRadar.dimKeys.length - 1]);

      await page.keyboard.press('Home');
      const afterSvgHome = await page.evaluate(() => document.activeElement?.getAttribute('data-dim'));
      assert.equal(afterSvgHome, initRadar.dimKeys[0]);

      // Keyboard navigation on HTML tablist .obs-axis-tabs
      await page.locator(`.obs-axis-btn[data-dim="${initRadar.dimKeys[0]}"]`).focus();
      await page.keyboard.press('ArrowRight');
      const afterTabRight = await page.evaluate(() => ({
        dim: document.activeElement?.getAttribute('data-dim'),
        isBtn: document.activeElement?.classList.contains('obs-axis-btn'),
        selected: document.activeElement?.getAttribute('aria-selected')
      }));
      assert.equal(afterTabRight.dim, initRadar.dimKeys[1]);
      assert.equal(afterTabRight.isBtn, true);
      assert.equal(afterTabRight.selected, 'true');

      collector.assertClean('svg-radar-keyboard');
    } finally {
      await context.close();
    }
  }

  // 2. Glossary isolated ARIA tablist + logo-mark.svg asset integrity check
  {
    const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'glossary.html');
    try {
      await page.waitForSelector('#tabGlossaryBtn');
      const logoRes = await fetch(`${baseUrl}/assets/logo-mark.svg`);
      assert.equal(logoRes.status, 200, 'assets/logo-mark.svg must resolve HTTP 200');
      assert.match(logoRes.headers.get('content-type') || '', /image\/svg\+xml/i, 'assets/logo-mark.svg must serve image/svg+xml');
      const logoBody = await logoRes.text();
      assert.match(logoBody, /<svg\b[\s\S]*<\/svg>/i, 'assets/logo-mark.svg must contain valid SVG markup');

      const faviconHref = await page.getAttribute('link[rel="icon"]', 'href');
      assert.equal(faviconHref, 'assets/logo-mark.svg', 'glossary.html must reference assets/logo-mark.svg as icon');

      const glAria = await page.evaluate(() => {
        const list = document.querySelector('#glossaryModeTabs .tm-tablist');
        const linkOutside = document.querySelector('#glossaryModeTabs a[href="lab.html?tool=spectrum"]');
        const tabs = Array.from(document.querySelectorAll('#glossaryModeTabs [role="tab"]'));
        return {
          listRole: list ? list.getAttribute('role') : '',
          tabIds: tabs.map((t) => t.id),
          tabIndexes: tabs.map((t) => t.getAttribute('tabindex')),
          linkInsideTablist: !!(linkOutside && linkOutside.closest('[role="tablist"]')),
          paneRole: document.getElementById('glossaryPane')?.getAttribute('role'),
          clustersRole: document.getElementById('clustersPane')?.getAttribute('role'),
          memRole: document.getElementById('memoryPane')?.getAttribute('role')
        };
      });
      assert.equal(glAria.listRole, 'tablist');
      assert.deepEqual(glAria.tabIds, ['tabGlossaryBtn', 'tabClustersBtn', 'tabMemoryBtn']);
      assert.deepEqual(glAria.tabIndexes, ['0', '-1', '-1'], 'Only active tab should have tabindex="0"');
      assert.equal(glAria.linkInsideTablist, false, 'Navigation link must sit outside role="tablist"');
      assert.equal(glAria.paneRole, 'tabpanel');
      assert.equal(glAria.clustersRole, 'tabpanel');
      assert.equal(glAria.memRole, 'tabpanel');

      const readTabState = () => page.evaluate(() => ({
        activeId: document.activeElement?.id,
        selected: Array.from(document.querySelectorAll('#glossaryModeTabs [role="tab"]')).map((t) => ({
          id: t.id,
          sel: t.getAttribute('aria-selected'),
          tabindex: t.getAttribute('tabindex')
        })),
        visiblePane: ['glossaryPane', 'clustersPane', 'memoryPane'].find((id) => !document.getElementById(id)?.hidden) || ''
      }));

      // Forward sequence: Glossary -> Clusters -> Memory
      await page.locator('#tabGlossaryBtn').focus();
      await page.keyboard.press('ArrowRight');
      let ts = await readTabState();
      assert.equal(ts.activeId, 'tabClustersBtn');
      assert.equal(ts.visiblePane, 'clustersPane');
      assert.deepEqual(ts.selected.map((x) => x.tabindex), ['-1', '0', '-1']);

      await page.keyboard.press('ArrowRight');
      ts = await readTabState();
      assert.equal(ts.activeId, 'tabMemoryBtn');
      assert.equal(ts.visiblePane, 'memoryPane');
      assert.deepEqual(ts.selected.map((x) => x.tabindex), ['-1', '-1', '0']);

      // Reverse sequence: Memory -> Clusters -> Glossary
      await page.keyboard.press('ArrowLeft');
      ts = await readTabState();
      assert.equal(ts.activeId, 'tabClustersBtn');
      assert.equal(ts.visiblePane, 'clustersPane');

      await page.keyboard.press('ArrowLeft');
      ts = await readTabState();
      assert.equal(ts.activeId, 'tabGlossaryBtn');
      assert.equal(ts.visiblePane, 'glossaryPane');

      // End -> Memory, Home -> Glossary
      await page.keyboard.press('End');
      ts = await readTabState();
      assert.equal(ts.activeId, 'tabMemoryBtn');
      assert.equal(ts.visiblePane, 'memoryPane');

      await page.keyboard.press('Home');
      ts = await readTabState();
      assert.equal(ts.activeId, 'tabGlossaryBtn');
      assert.equal(ts.visiblePane, 'glossaryPane');

      await page.waitForLoadState('networkidle');
      collector.assertClean('tablist-keyboard-nav-glossary');
    } finally {
      await context.close();
    }
  }

  // 3. Workbench tool tablist arrow key in its own isolated context (prevents cross-page favicon abort)
  {
    const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'workbench.html?tool=diff');
    try {
      await page.waitForSelector('#wbToolTabs [data-tool="diff"]');
      await page.locator('#wbToolTabs [data-tool="diff"]').focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-tool')), 'radar');
      await page.waitForLoadState('networkidle');
      collector.assertClean('tablist-keyboard-nav-workbench');
    } finally {
      await context.close();
    }
  }

  // 4. Unit studio insight tablist arrow key + dynamic label alignment in its own isolated context
  {
    const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'unit.html?u=basics-01');
    try {
      await page.waitForSelector('.tr-insight-tabs [role="tab"]');
      const firstInsight = page.locator('.tr-insight-tabs [role="tab"]').first();
      await firstInsight.focus();
      await page.keyboard.press('ArrowRight');
      const insightAfter = await page.evaluate(() => ({
        selected: document.activeElement?.getAttribute('aria-selected'),
        controls: document.activeElement?.getAttribute('aria-controls')
      }));
      assert.equal(insightAfter.selected, 'true');
      assert.equal(insightAfter.controls, 'trInsightPanel');
      await page.waitForLoadState('networkidle');
      collector.assertClean('tablist-keyboard-nav-unit');
    } finally {
      await context.close();
    }
  }
});

test('WCAG 2.2 AA & axe-core full verification (dark & light, non-text contrast, target sizes, focus non-obscuration, typography)', async () => {
  const desktopRoutes = [
    'index.html',
    'library.html?view=editorial',
    'library.html?view=constellation',
    'book.html?b=basics',
    'unit.html?u=basics-01',
    'unit-02.html',
    'lab.html?tool=anatomy',
    'workbench.html?tool=diff',
    'workbench.html?tool=radar',
    'progress.html',
    'glossary.html',
    'glossary.html?tab=memory',
    'notebook.html'
  ];
  const mobileRoutes = ['index.html', 'library.html?view=editorial', 'unit.html?u=basics-01', 'progress.html'];

  const a11yReport = {
    generatedAt: new Date().toISOString(),
    wcagTags: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
    desktopRoutesCount: desktopRoutes.length,
    mobileRoutesCount: mobileRoutes.length,
    themes: {},
    interactiveStates: [],
    totalViolations: 0,
    checks: []
  };

  async function runPageAccessibilityAudit(page, routeLabel, theme, viewportName, isMobile) {
    await page.addScriptTag({ content: AXE_SOURCE });
    const axeRes = await page.evaluate(async () => {
      return window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
      });
    });
    const violations = (axeRes.violations || []).map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 5).map((n) => ({ target: n.target, failureSummary: n.failureSummary }))
    }));
    assert.deepEqual(violations, [], `axe-core WCAG violations in ${theme} (${viewportName}) on ${routeLabel}: ${JSON.stringify(violations)}`);

    const domAudit = await page.evaluate((mobileFlag) => {
      function parse(str) {
        const m = (str || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null;
      }
      function blend(fg, bg) {
        const a = fg.a;
        return { r: Math.round(fg.r * a + bg.r * (1 - a)), g: Math.round(fg.g * a + bg.g * (1 - a)), b: Math.round(fg.b * a + bg.b * (1 - a)), a: 1 };
      }
      function lum(c) {
        const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
      }
      function cr(c1, c2) {
        const l1 = lum(c1), l2 = lum(c2);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      }
      function effBg(el, stopAtParent = false) {
        const layers = [];
        let cur = stopAtParent ? el.parentElement : el;
        while (cur && cur.nodeType === 1) {
          const bg = parse(getComputedStyle(cur).backgroundColor);
          if (bg && bg.a > 0) layers.push(bg);
          if (bg && bg.a >= 0.99) break;
          cur = cur.parentElement;
        }
        let base = document.documentElement.dataset.theme === 'light'
          ? { r: 243, g: 242, b: 238, a: 1 }
          : { r: 11, g: 14, b: 17, a: 1 };
        for (let i = layers.length - 1; i >= 0; i -= 1) base = blend(layers[i], base);
        return base;
      }

      const textFailures = [];
      const nonTextFailures = [];
      const smallTargets = [];

      for (const el of document.querySelectorAll('body *')) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const tag = el.tagName.toLowerCase();

        // SVG stroke non-text contrast for data/radar/constellation geometry
        if (el.classList.contains('obs-radar-ring') || el.classList.contains('rad-ring')) {
          const stroke = parse(cs.stroke);
          if (stroke && stroke.a > 0) {
            const svgWrap = el.closest('svg')?.parentElement || document.body;
            const bg = effBg(svgWrap);
            const ratio = cr(blend(stroke, bg), bg);
            if (ratio < 3.0) nonTextFailures.push(`svg.${el.getAttribute('class')}=${ratio.toFixed(2)}`);
          }
        }

        if (['svg', 'g', 'path', 'circle', 'line', 'polygon', 'rect'].includes(tag)) {
          if (el.matches('g[role="button"], g[tabindex="0"]')) {
            if (r.width < 24 || r.height < 24) {
              smallTargets.push(`g.${el.getAttribute('class')}:${Math.round(r.width)}x${Math.round(r.height)}`);
            }
          }
          continue;
        }

        if (tag === 'text') {
          const fg = parse(cs.fill);
          if (!fg) continue;
          let bg = null;
          if (el.classList.contains('const-node-count') && el.parentElement) {
            const dot = el.parentElement.querySelector('circle.const-dot');
            if (dot) bg = parse(getComputedStyle(dot).fill);
          }
          if (!bg) bg = effBg(el.closest('svg')?.parentElement || document.body);
          const ratio = cr(blend(fg, bg), bg);
          if (ratio < 4.5) textFailures.push(`svg.${el.getAttribute('class')}=${ratio.toFixed(2)}`);
          continue;
        }

        // Interactive control border / surface non-text contrast + target sizing
        if (el.matches('button:not(:disabled), a.btn, input:not([type="hidden"]), select, textarea, [role="tab"], .lib-status-tabs, .v4-tool-tabs')) {
          const parentBg = effBg(el, true);
          const ownBg = parse(cs.backgroundColor);
          const effOwnBg = ownBg ? blend(ownBg, parentBg) : parentBg;
          const fillContrast = cr(effOwnBg, parentBg);
          let borderContrast = 0;
          for (const side of ['Top', 'Bottom', 'Left', 'Right']) {
            const bw = parseFloat(cs[`border${side}Width`] || '0') || 0;
            const bs = cs[`border${side}Style`];
            const bc = parse(cs[`border${side}Color`]);
            if (bw >= 1 && bs !== 'none' && bc && bc.a > 0) {
              borderContrast = Math.max(borderContrast, cr(blend(bc, parentBg), parentBg));
            }
          }
          // Segmented .status-tab / .v4-tab-btn children sit inside a bordered rail; active tabs & standalone controls are audited directly
          const inSegmentedTrack = (el.classList.contains('status-tab') || el.classList.contains('v4-tab-btn')) && !el.classList.contains('is-on') && !!el.closest('.lib-status-tabs, .v4-tool-tabs');
          const needsBoundary = !inSegmentedTrack && el.matches('input, select, textarea, .btn-ghost, .chip, .status-tab.is-on, .v4-tab-btn.is-on, .lib-status-tabs, .v4-tool-tabs, [role="tab"], .dm-strat-btn, .tr-para-btn');
          if (needsBoundary && Math.max(borderContrast, fillContrast) < 3.0) {
            nonTextFailures.push(`${tag}.${String(el.className || '').trim().split(/\s+/).slice(0, 2).join('.')}=${Math.max(borderContrast, fillContrast).toFixed(2)}<3.0`);
          }
          // WCAG 2.2 AA 24x24 minimum target size (exclude container wrappers)
          if (!el.matches('.lib-status-tabs, .v4-tool-tabs') && (r.width < 24 || r.height < 24)) {
            smallTargets.push(`${tag}#${el.id || ''}.${String(el.className || '').trim().split(/\s+/)[0] || ''}:${Math.round(r.width)}x${Math.round(r.height)}`);
          }
        }

        const dt = Array.from(el.childNodes).filter((n) => n.nodeType === 3 && n.nodeValue.trim()).map((n) => n.nodeValue.trim()).join(' ');
        if (!dt) continue;
        const fg = parse(cs.color);
        if (!fg) continue;
        const bg = effBg(el);
        const ratio = cr(blend(fg, bg), bg);
        const fs = parseFloat(cs.fontSize);
        const fw = parseInt(cs.fontWeight, 10) || 400;
        const min = (fs >= 24 || (fs >= 18.66 && fw >= 700)) ? 3.0 : 4.5;
        if (ratio < min) {
          textFailures.push(`${tag}.${String(el.className || '').trim().split(/\s+/).slice(0, 2).join('.')}=${ratio.toFixed(2)}<${min}`);
        }
      }

      // Mobile 44x44 utility controls check
      const mobileSmallUtility = [];
      if (mobileFlag) {
        for (const id of ['cmdOpenBtn', 'prefsOpenBtn', 'mobMoreBtn']) {
          const btn = document.getElementById(id);
          if (btn && getComputedStyle(btn).display !== 'none') {
            const br = btn.getBoundingClientRect();
            if (br.width < 43.5 || br.height < 43.5) {
              mobileSmallUtility.push(`${id}:${Math.round(br.width)}x${Math.round(br.height)}`);
            }
          }
        }
      }

      // Typography invariants
      const bodyCs = getComputedStyle(document.body);
      const h1 = document.querySelector('h1');
      const h1Cs = h1 ? getComputedStyle(h1) : null;
      const h1Rect = h1 ? h1.getBoundingClientRect() : null;
      const bodyFontSize = parseFloat(bodyCs.fontSize) || 16;
      const bodyLineRatio = (parseFloat(bodyCs.lineHeight) || bodyFontSize * 1.6) / bodyFontSize;
      const h1FontSize = h1Cs ? parseFloat(h1Cs.fontSize) : 28;
      const h1LineRatio = h1Cs ? (parseFloat(h1Cs.lineHeight) || h1FontSize * 1.3) / h1FontSize : 1.3;
      const declaredArabicFont = /IBM Plex Sans Arabic/i.test(bodyCs.fontFamily);
      const loadedArabicFont = typeof document.fonts?.check === 'function' ? document.fonts.check('16px "IBM Plex Sans Arabic"') : false;

      return {
        textFailures: Array.from(new Set(textFailures)),
        nonTextFailures: Array.from(new Set(nonTextFailures)),
        smallTargets: Array.from(new Set(smallTargets)),
        mobileSmallUtility,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        h1Visible: !!(h1Rect && h1Rect.width > 0 && h1Rect.height > 0 && h1Rect.right <= window.innerWidth + 2),
        declaredArabicFont,
        loadedArabicFont,
        bodyLetterSpacing: bodyCs.letterSpacing,
        h1LetterSpacing: h1Cs ? h1Cs.letterSpacing : '0px',
        bodyLineRatio: +bodyLineRatio.toFixed(2),
        h1LineRatio: +h1LineRatio.toFixed(2)
      };
    }, isMobile);

    assert.deepEqual(domAudit.textFailures, [], `Text contrast failures (${theme}, ${viewportName}) on ${routeLabel}`);
    assert.deepEqual(domAudit.nonTextFailures, [], `Non-text contrast <3.0 failures (${theme}, ${viewportName}) on ${routeLabel}`);
    assert.deepEqual(domAudit.smallTargets, [], `Target size <24x24px failures (${theme}, ${viewportName}) on ${routeLabel}`);
    assert.deepEqual(domAudit.mobileSmallUtility, [], `Mobile top/bottom utility target <44x44px (${theme}) on ${routeLabel}`);
    assert.equal(domAudit.overflow, false, `Horizontal overflow (${theme}, ${viewportName}) on ${routeLabel}`);
    assert.equal(domAudit.h1Visible, true, `H1 geometry invalid (${theme}, ${viewportName}) on ${routeLabel}`);
    assert.equal(domAudit.declaredArabicFont, true, `Body fontFamily must declare IBM Plex Sans Arabic on ${routeLabel}`);
    assert.ok(['0px', 'normal'].includes(domAudit.bodyLetterSpacing), `Arabic body letter-spacing must be 0px/normal on ${routeLabel} (got ${domAudit.bodyLetterSpacing})`);
    assert.ok(['0px', 'normal'].includes(domAudit.h1LetterSpacing), `Arabic H1 letter-spacing must be 0px/normal on ${routeLabel} (got ${domAudit.h1LetterSpacing})`);
    assert.ok(domAudit.bodyLineRatio >= 1.45, `Body line-height ratio >= 1.45 on ${routeLabel} (got ${domAudit.bodyLineRatio})`);
    assert.ok(domAudit.h1LineRatio >= 1.15, `Heading line-height ratio >= 1.15 on ${routeLabel} (got ${domAudit.h1LineRatio})`);

    a11yReport.checks.push({
      route: routeLabel,
      theme,
      viewport: viewportName,
      axePasses: (axeRes.passes || []).length,
      axeViolations: violations.length,
      loadedArabicFont: domAudit.loadedArabicFont,
      bodyLineRatio: domAudit.bodyLineRatio,
      h1LineRatio: domAudit.h1LineRatio
    });
  }

  for (const theme of ['dark', 'light']) {
    a11yReport.themes[theme] = { routesAudited: 0, violations: 0 };
    const { context, page, collector } = await openIsolatedPage(VIEWPORTS[0], 'index.html', {
      'mutarjim.prefs.v2': { themeMode: theme, numerals: 'arabic', motion: 'reduced' }
    });
    try {
      const reducedOk = await page.evaluate(() => {
        const btn = document.querySelector('.btn');
        return document.documentElement.getAttribute('data-motion') === 'reduced' &&
          (!btn || getComputedStyle(btn).transitionDuration === '0s');
      });
      assert.equal(reducedOk, true, `Reduced motion must disable transitions in ${theme} theme`);

      for (const route of desktopRoutes) {
        await page.goto(`${baseUrl}/${route}`, { waitUntil: 'domcontentloaded' });
        await waitForPageReady(page);
        await page.waitForTimeout(140);
        await runPageAccessibilityAudit(page, route, theme, 'desktop-1440', false);
        a11yReport.themes[theme].routesAudited += 1;
      }

      // Focus Not Obscured verification on unit.html (sticky topbar) and index.html
      await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
      await waitForPageReady(page);
      for (const sel of ['#unitFontUp', '#studioSaveBtn', '#quiz .q[data-q="0"] .opt[data-o="0"]']) {
        const loc = page.locator(sel);
        await loc.scrollIntoViewIfNeeded();
        await loc.focus();
        const notObscured = await page.evaluate((selector) => {
          const el = document.querySelector(selector);
          if (!el) return { ok: false, reason: 'missing' };
          const r = el.getBoundingClientRect();
          const topbar = document.querySelector('.at-topbar');
          const topLim = topbar ? topbar.getBoundingClientRect().bottom : 0;
          const bnav = document.querySelector('.at-bottom-nav');
          const botVisible = bnav && getComputedStyle(bnav).display !== 'none';
          const botLim = botVisible ? bnav.getBoundingClientRect().top : window.innerHeight;
          const cx = Math.round(r.left + r.width / 2);
          const cy = Math.round(r.top + r.height / 2);
          const hit = document.elementFromPoint(cx, cy);
          return {
            ok: r.top >= topLim - 2 && r.bottom <= botLim + 2 && !!(hit && (hit === el || el.contains(hit))),
            top: r.top,
            topLim,
            bottom: r.bottom,
            botLim,
            hitTag: hit ? hit.tagName : 'none'
          };
        }, sel);
        assert.equal(notObscured.ok, true, `Focused ${sel} must not be obscured by fixed/sticky bars in ${theme}: ${JSON.stringify(notObscured)}`);
      }

      // Interactive state axe audits: Open Margin Drawer in Light/Dark
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForSelector('#unitMarginBtn');
      await page.locator('#unitMarginBtn').click();
      await page.waitForFunction(() => {
        const d = document.getElementById('marginDrawer');
        return d && !d.hidden && getComputedStyle(d).display !== 'none';
      });
      await page.evaluate(async () => {
        const d = document.getElementById('marginDrawer');
        if (d && typeof d.getAnimations === 'function') {
          await Promise.all(d.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {})));
        }
      });
      await runPageAccessibilityAudit(page, 'unit.html?u=basics-01#marginDrawer-open', theme, 'desktop-1440', false);
      a11yReport.interactiveStates.push(`margin-drawer-${theme}`);

      collector.assertClean(`wcag-desktop-${theme}`);
    } finally {
      await context.close();
    }

    // Mobile 390x844 WCAG & axe audit + Open Mobile Sheet
    const mobSetup = await openIsolatedPage(VIEWPORTS[4], 'index.html', {
      'mutarjim.prefs.v2': { themeMode: theme, numerals: 'arabic' }
    });
    try {
      for (const route of mobileRoutes) {
        await mobSetup.page.goto(`${baseUrl}/${route}`, { waitUntil: 'domcontentloaded' });
        await waitForPageReady(mobSetup.page);
        await mobSetup.page.waitForTimeout(140);
        await runPageAccessibilityAudit(mobSetup.page, route, theme, 'mobile-390', true);
      }
      await mobSetup.page.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded' });
      await waitForPageReady(mobSetup.page);
      await mobSetup.page.locator('#mobMoreBtn').click();
      await mobSetup.page.waitForSelector('#atMobSheet', { state: 'visible' });
      await mobSetup.page.evaluate(async () => {
        const sh = document.getElementById('atMobSheet');
        if (sh && typeof sh.getAnimations === 'function') {
          await Promise.all(sh.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {})));
        }
      });
      await runPageAccessibilityAudit(mobSetup.page, 'index.html#mobile-more-sheet', theme, 'mobile-390', true);
      a11yReport.interactiveStates.push(`mobile-more-sheet-${theme}`);
      mobSetup.collector.assertClean(`wcag-mobile-${theme}`);
    } finally {
      await mobSetup.context.close();
    }
  }

  // Explicit Mobile More Sheet .at-nav-idx contrast regression across light/dark/reading & 390/360 viewports
  // verifying both inactive and active link states immediately on open (catches mid-animation opacity regressions).
  for (const sheetTheme of ['light', 'dark', 'reading']) {
    for (const vp of [VIEWPORTS[4], VIEWPORTS[5]]) {
      for (const sheetRoute of ['index.html', 'progress.html']) {
        const sheetSetup = await openIsolatedPage(vp, sheetRoute, {
          'mutarjim.prefs.v2': { themeMode: sheetTheme, numerals: 'arabic' }
        });
        try {
          await sheetSetup.page.addScriptTag({ content: AXE_SOURCE });
          await sheetSetup.page.locator('#mobMoreBtn').click();
          await sheetSetup.page.waitForSelector('#atMobSheet', { state: 'visible' });
          const sheetAudit = await sheetSetup.page.evaluate(async () => {
            const sheet = document.getElementById('atMobSheet');
            const sheetOpacity = parseFloat(getComputedStyle(sheet).opacity || '1');
            const parse = (s) => {
              const m = String(s || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
              return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : +m[4] } : null;
            };
            const blend = (f, b) => {
              const a = f.a + b.a * (1 - f.a);
              return a === 0 ? { r: 0, g: 0, b: 0, a: 0 } : { r: (f.r * f.a + b.r * b.a * (1 - f.a)) / a, g: (f.g * f.a + b.g * b.a * (1 - f.a)) / a, b: (f.b * f.a + b.b * b.a * (1 - f.a)) / a, a };
            };
            const lum = (c) => [c.r, c.g, c.b].map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))).reduce((acc, v, i) => acc + v * [0.2126, 0.7152, 0.0722][i], 0);
            const cr = (a, b) => {
              const l1 = lum(a);
              const l2 = lum(b);
              return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
            };
            const indices = Array.from(sheet.querySelectorAll('.at-mob-sheet-link .at-nav-idx')).map((el) => {
              const link = el.closest('a');
              const fg = parse(getComputedStyle(el).color);
              const bg = parse(getComputedStyle(link).backgroundColor);
              const effFg = blend({ ...fg, a: fg.a * sheetOpacity }, bg);
              return {
                href: link?.getAttribute('href'),
                active: !!link?.classList.contains('is-active'),
                fg: getComputedStyle(el).color,
                bg: getComputedStyle(link).backgroundColor,
                ratio: +cr(effFg, bg).toFixed(2)
              };
            });
            const axeRes = await window.axe.run(sheet, { runOnly: ['color-contrast'] });
            return {
              sheetOpacity,
              indices,
              axeViolations: axeRes.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target[0]) }))
            };
          });
          assert.equal(sheetAudit.sheetOpacity, 1, `Mobile More Sheet must open at full opacity (${sheetTheme}, ${vp.name}, ${sheetRoute})`);
          assert.deepEqual(sheetAudit.axeViolations, [], `Mobile More Sheet axe color-contrast violations (${sheetTheme}, ${vp.name}, ${sheetRoute})`);
          for (const item of sheetAudit.indices) {
            assert.ok(item.ratio >= 4.5, `.at-nav-idx contrast ${item.ratio}:1 < 4.5:1 (${sheetTheme}, ${vp.name}, ${sheetRoute}, ${item.href}, active=${item.active})`);
          }
          a11yReport.checks.push({ route: `${sheetRoute}#mobile-more-sheet-indices`, theme: sheetTheme, viewport: vp.name, indices: sheetAudit.indices });
          sheetSetup.collector.assertClean(`wcag-mob-sheet-${sheetTheme}-${vp.name}-${sheetRoute}`);
        } finally {
          await sheetSetup.context.close();
        }
      }
    }
  }

  fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
  fs.writeFileSync(ACCESSIBILITY_REPORT_PATH, JSON.stringify(a11yReport, null, 2) + '\n', 'utf8');
  suiteMetrics.accessibilityChecks = a11yReport.checks.length;
});

test('Visual QA 10-defect negative-control mutation suite: rejects color, shift, missing component, size, region, crop MAE/SSIM, focus/error state, corrupt PNG, blank render, and fullPage height drift', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'turjuman-vqa-neg10-'));
  try {
    const W = 256;
    const H = 256;
    const makePng = (w, h, painter) => {
      const png = new PNG({ width: w, height: h });
      for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
          const off = (y * w + x) * 4;
          const [r, g, b] = painter(x, y);
          png.data[off] = r;
          png.data[off + 1] = g;
          png.data[off + 2] = b;
          png.data[off + 3] = 255;
        }
      }
      return png;
    };

    const basePainter = (x, y) => {
      if (y < 32) return [30, 38, 48];
      if (x >= 24 && x < 120 && y >= 56 && y < 136) return [212, 168, 83]; // brass card
      if (x >= 140 && x < 232 && y >= 56 && y < 136) return [103, 183, 178]; // teal card
      if (x >= 40 && x < 88 && y >= 176 && y < 212) return [196, 91, 91]; // active state badge
      if (x >= 24 && x < 232 && y >= 164 && y < 224) return [237, 234, 225]; // ivory band
      return [11, 14, 17];
    };

    const crops = [
      { name: 'brass-card', x: 24, y: 56, width: 96, height: 80 },
      { name: 'state-badge', x: 40, y: 176, width: 48, height: 36 }
    ];

    const baseFile = path.join(tmpDir, 'sample.png');
    const baselinePath = path.join(tmpDir, 'baseline.json');
    fs.writeFileSync(baseFile, PNG.sync.write(makePng(W, H, basePainter)));
    verifyScreenshotSet({
      screenshotDir: tmpDir,
      baselinePath,
      expectedItems: [{ file: 'sample.png', width: W, height: H, crops }],
      updateBaseline: true
    });

    // 1–5: Global / structural / region mutations
    const gridMutations = [
      { name: '01-color-change', w: W, h: H, painter: (x, y) => { const [r, g, b] = basePainter(x, y); return [Math.min(255, r + 40), Math.max(0, g - 35), Math.min(255, b + 45)]; } },
      { name: '02-position-shift', w: W, h: H, painter: (x, y) => basePainter(x, (y + 48) % H) },
      { name: '03-missing-component', w: W, h: H, painter: (x, y) => (x >= 24 && x < 232 && y >= 164 && y < 224 ? [11, 14, 17] : basePainter(x, y)) },
      { name: '04-dimension-change', w: 240, h: 240, painter: (x, y) => basePainter(Math.min(W - 1, x), Math.min(H - 1, y)) },
      { name: '05-altered-region', w: W, h: H, painter: (x, y) => (x >= 24 && x < 120 && y >= 56 && y < 136 ? [220, 48, 48] : basePainter(x, y)) }
    ];
    for (const c of gridMutations) {
      fs.writeFileSync(baseFile, PNG.sync.write(makePng(c.w, c.h, c.painter)));
      assert.throws(
        () => verifyScreenshotSet({
          screenshotDir: tmpDir,
          baselinePath,
          expectedItems: [{ file: 'sample.png', width: W, height: H, crops }]
        }),
        /Visual QA failed/,
        `Negative control "${c.name}" must fail`
      );
    }

    // 6: Localized defect inside component crop even with global grid tolerances loosened
    fs.writeFileSync(
      baseFile,
      PNG.sync.write(makePng(W, H, (x, y) => (x >= 32 && x < 84 && y >= 68 && y < 116 ? [18, 22, 28] : basePainter(x, y))))
    );
    assert.throws(
      () => verifyScreenshotSet({
        screenshotDir: tmpDir,
        baselinePath,
        expectedItems: [{ file: 'sample.png', width: W, height: H, crops }],
        maxMeanDiff: 100,
        maxBlockChannelDiff: 255,
        maxGrid8MeanDiff: 100,
        maxGrid8BlockDiff: 255,
        maxGrid4MeanDiff: 100,
        maxRegionMeanDiff: 100,
        maxElevatedCellsRatio: 1
      }),
      /crop "brass-card" (MAE|SSIM)/,
      '06-localized-crop-mae-ssim-drift must be caught by component crop verification alone'
    );

    // 7: Missing focus/error badge highlight inside state-badge crop
    fs.writeFileSync(
      baseFile,
      PNG.sync.write(makePng(W, H, (x, y) => (x >= 40 && x < 88 && y >= 176 && y < 212 ? [237, 234, 225] : basePainter(x, y))))
    );
    assert.throws(
      () => verifyScreenshotSet({
        screenshotDir: tmpDir,
        baselinePath,
        expectedItems: [{ file: 'sample.png', width: W, height: H, crops }],
        maxMeanDiff: 100,
        maxBlockChannelDiff: 255,
        maxGrid8MeanDiff: 100,
        maxGrid8BlockDiff: 255,
        maxGrid4MeanDiff: 100,
        maxRegionMeanDiff: 100,
        maxElevatedCellsRatio: 1
      }),
      /crop "state-badge"/,
      '07-broken-interactive-state must fail crop check'
    );

    // 8: Corrupted PNG
    fs.writeFileSync(baseFile, Buffer.from('not-a-valid-png-payload'));
    assert.throws(
      () => verifyScreenshotSet({ screenshotDir: tmpDir, baselinePath, expectedItems: [{ file: 'sample.png', width: W, height: H }] }),
      /Invalid or corrupted PNG/,
      '08-corrupted-png must fail'
    );

    // 9: Blank / low-variance render
    fs.writeFileSync(baseFile, PNG.sync.write(makePng(W, H, () => [11, 14, 17])));
    assert.throws(
      () => verifyScreenshotSet({ screenshotDir: tmpDir, baselinePath, expectedItems: [{ file: 'sample.png', width: W, height: H }] }),
      /blank or low-variance render/,
      '09-blank-low-variance must fail'
    );

    // 10: Full-page height drift (>5% shrinkage or layout truncation)
    const fpFile = path.join(tmpDir, 'fullpage.png');
    const fpBaseline = path.join(tmpDir, 'fp-baseline.json');
    fs.writeFileSync(fpFile, PNG.sync.write(makePng(256, 400, (x, y) => (y % 40 < 20 ? [212, 168, 83] : [20, 26, 34]))));
    verifyScreenshotSet({
      screenshotDir: tmpDir,
      baselinePath: fpBaseline,
      expectedItems: [{ file: 'fullpage.png', width: 256, minHeight: 300, fullPage: true }],
      updateBaseline: true
    });
    fs.writeFileSync(fpFile, PNG.sync.write(makePng(256, 320, (x, y) => (y % 40 < 20 ? [212, 168, 83] : [20, 26, 34]))));
    assert.throws(
      () => verifyScreenshotSet({
        screenshotDir: tmpDir,
        baselinePath: fpBaseline,
        expectedItems: [{ file: 'fullpage.png', width: 256, minHeight: 300, fullPage: true }]
      }),
      /baseline dimension mismatch/,
      '10-fullpage-height-drift must fail'
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Visual QA determinism regression: Daily Challenge fixture locks basics-01 across isolated contexts without altering production behavior', async () => {
  const fixture = createDailyChallengeFixture();
  assert.match(fixture.date, /^\d{4}-\d{2}-\d{2}$/, 'Daily Challenge fixture date must match YYYY-MM-DD');
  assert.equal(fixture.unitId, 'basics-01');
  assert.equal(fixture.done, false);

  const readDailyState = async (ctxSeed) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    try {
      if (ctxSeed) await seedLocalStorageIfMissing(context, ctxSeed);
      const page = await context.newPage();
      const collector = attachErrorCollectors(page, baseUrl);
      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'load' });
      await waitForPageReady(page);
      await page.waitForSelector('#dailyRevealBtn');
      const beforeReveal = await page.evaluate((key) => ({
        stored: JSON.parse(localStorage.getItem(key) || 'null'),
        en: document.querySelector('#dailyChallengeCard .daily-en')?.textContent.trim() || ''
      }), DAILY_CHALLENGE_STORAGE_KEY);
      await page.locator('#dailyRevealBtn').click();
      await page.waitForSelector('#dailyAnswerBox:not([hidden])');
      const afterReveal = await page.evaluate((key) => ({
        stored: JSON.parse(localStorage.getItem(key) || 'null'),
        answerText: document.getElementById('dailyAnswerBox')?.innerText.trim() || ''
      }), DAILY_CHALLENGE_STORAGE_KEY);
      collector.assertClean('daily-determinism');
      return { beforeReveal, afterReveal };
    } finally {
      await context.close();
    }
  };

  // Two isolated fixture contexts must produce identical Daily Challenge content
  const runA = await readDailyState({
    'mutarjim.prefs.v2': { themeMode: 'light', numerals: 'arabic' },
    [DAILY_CHALLENGE_STORAGE_KEY]: fixture
  });
  const runB = await readDailyState({
    'mutarjim.prefs.v2': { themeMode: 'light', numerals: 'arabic' },
    [DAILY_CHALLENGE_STORAGE_KEY]: createDailyChallengeFixture()
  });

  assert.equal(runA.beforeReveal.stored.unitId, 'basics-01');
  assert.equal(runA.beforeReveal.stored.done, false);
  assert.equal(runA.beforeReveal.en, 'Our food is out of this world.');
  assert.equal(runA.afterReveal.stored.done, true, 'Revealing Daily Challenge should record done: true inside its own context');
  assert.ok(runA.afterReveal.answerText.includes('طعام لا يُقاوَم'));

  assert.equal(runB.beforeReveal.stored.unitId, 'basics-01');
  assert.equal(runB.beforeReveal.stored.done, false, 'Previous context reveal must not leak into subsequent isolated context');
  assert.equal(runB.beforeReveal.en, runA.beforeReveal.en);
  assert.equal(runB.afterReveal.answerText, runA.afterReveal.answerText);

  // Confirm live unseeded behavior still uses dynamic PF.dailyChallengeMeta()
  const unseeded = await readDailyState({ 'mutarjim.prefs.v2': { themeMode: 'light', numerals: 'arabic' } });
  assert.equal(unseeded.beforeReveal.stored.date, fixture.date);
  assert.ok(unseeded.beforeReveal.stored.unitId, 'Unseeded Daily Challenge must still pick a real unit dynamically');
});

test('Visual QA determinism regression: Constellation selected view centers .const-svg deterministically before and after node click', async () => {
  const runOnce = async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    try {
      await seedLocalStorageIfMissing(context, {
        'mutarjim.prefs.v2': { themeMode: 'light', numerals: 'arabic' },
        [DAILY_CHALLENGE_STORAGE_KEY]: createDailyChallengeFixture()
      });
      const page = await context.newPage();
      const collector = attachErrorCollectors(page, baseUrl);
      await page.goto(`${baseUrl}/library.html?view=constellation`, { waitUntil: 'load' });
      await waitForPageReady(page);
      const result = await centerConstellationAndSelectNode(page);
      await page.waitForLoadState('networkidle');
      collector.assertClean('constellation-determinism');
      return result;
    } finally {
      await context.close();
    }
  };

  const first = await runOnce();
  const second = await runOnce();

  assert.equal(second.targetNodeId, first.targetNodeId, 'Constellation click must select the same deterministic node across runs');
  assert.ok(Math.abs(second.after.top - first.after.top) <= 2, `Constellation SVG vertical top must stay deterministic (${first.after.top} vs ${second.after.top})`);
  assert.ok(Math.abs(second.after.height - first.after.height) <= 2, `Constellation SVG height must stay deterministic (${first.after.height} vs ${second.after.height})`);
});

test('Responsive reading tools & library filters disclosures: mobile 390/360 collapsed start, user toggle, persistence, and 720/721 + 767/768 breakpoint transitions', async () => {
  // 1. Mobile viewports 390x844 and 360x800: reading tools disclosure lifecycle on unit.html
  for (const vp of [VIEWPORTS[4], VIEWPORTS[5]]) {
    const { context, page, collector } = await openIsolatedPage(vp, 'unit.html?u=basics-01');
    try {
      await page.waitForSelector('#trStudio');
      const initial = await page.evaluate(() => {
        const disc = document.getElementById('unitToolsDisclosure');
        const toggle = disc.querySelector(':scope > summary.unit-tools-toggle');
        const tr = toggle.getBoundingClientRect();
        return {
          open: disc.open,
          toggleVisible: getComputedStyle(toggle).display !== 'none' && tr.height >= 24 && tr.width >= 24,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1
        };
      });
      const bilingualVisible = await page.locator('#unitBilingualBtn').isVisible();
      const marginVisible = await page.locator('#unitMarginBtn').isVisible();
      assert.equal(initial.open, false, `${vp.name}: #unitToolsDisclosure must start collapsed on <=720px`);
      assert.equal(initial.toggleVisible, true, `${vp.name}: .unit-tools-toggle summary must be visible and sized >=24px`);
      assert.equal(bilingualVisible, false, `${vp.name}: #unitBilingualBtn must be hidden while disclosure is collapsed`);
      assert.equal(marginVisible, false, `${vp.name}: #unitMarginBtn must be hidden while disclosure is collapsed`);
      assert.equal(initial.overflow, false, `${vp.name}: collapsed unit page must have zero horizontal overflow`);

      // Real user click opens disclosure & exposes all 6 reading controls cleanly inside viewport
      await ensureUnitToolsOpen(page, '#unitBilingualBtn');
      const opened = await page.evaluate(() => {
        const controlsWrap = document.querySelector('#unitToolsDisclosure .unit-studio-controls');
        const cr = controlsWrap.getBoundingClientRect();
        const ids = ['unitFontDown', 'unitFontUp', 'unitLeadingBtn', 'unitBilingualBtn', 'unitMarginBtn', 'unitFocusBtn'];
        return {
          open: document.getElementById('unitToolsDisclosure').open,
          allVisible: ids.every((id) => {
            const b = document.getElementById(id);
            const r = b && b.getBoundingClientRect();
            return !!(r && r.width >= 24 && r.height >= 24);
          }),
          panelInsideViewport: cr.left >= -1 && cr.right <= window.innerWidth + 1,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1
        };
      });
      assert.equal(opened.open, true, `${vp.name}: clicking summary must open #unitToolsDisclosure`);
      assert.equal(opened.allVisible, true, `${vp.name}: all 6 reading controls must be visible >=24px when opened`);
      assert.equal(opened.panelInsideViewport, true, `${vp.name}: opened studio popover must fit within viewport width`);
      assert.equal(opened.overflow, false, `${vp.name}: opened disclosure must not cause horizontal overflow`);

      // Toggle bilingual parallel mode while open, then collapse cleanly via summary
      await page.locator('#unitBilingualBtn').click();
      await page.waitForFunction(() => document.documentElement.getAttribute('data-bilingual') === 'parallel');
      const prefSaved = await page.evaluate(() => JSON.parse(localStorage.getItem('mutarjim.prefs.v2') || '{}').bilingualLayout);
      assert.equal(prefSaved, 'parallel', `${vp.name}: clicking #unitBilingualBtn must persist parallel layout`);

      await closeUnitToolsIfToggleVisible(page);
      assert.equal(await page.evaluate(() => document.getElementById('unitToolsDisclosure').open), false);
      assert.equal(await page.locator('#unitBilingualBtn').isVisible(), false, `${vp.name}: closing disclosure must hide #unitBilingualBtn`);

      // Opening Margin Drawer from disclosure auto-collapses disclosure on <=720px & displays drawer cleanly
      await ensureUnitToolsOpen(page, '#unitMarginBtn');
      await page.locator('#unitMarginBtn').click();
      await page.waitForSelector('#marginDrawer:not([hidden])', { state: 'visible' });
      const drawerState = await page.evaluate(() => ({
        drawerHidden: document.getElementById('marginDrawer').hidden,
        discOpen: document.getElementById('unitToolsDisclosure').open,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1
      }));
      assert.equal(drawerState.drawerHidden, false);
      assert.equal(drawerState.discOpen, false, `${vp.name}: opening margin drawer should auto-collapse mobile tools popover`);
      assert.equal(drawerState.overflow, false);
      await page.locator('#closeMarginDrawer').click();
      assert.equal(await page.evaluate(() => document.getElementById('marginDrawer').hidden), true);

      // Reload persists bilingual preference while disclosure still starts collapsed
      await page.reload({ waitUntil: 'domcontentloaded' });
      await waitForPageReady(page);
      await page.waitForSelector('#trStudio');
      const afterReload = await page.evaluate(() => ({
        bilingual: document.documentElement.getAttribute('data-bilingual'),
        open: document.getElementById('unitToolsDisclosure').open
      }));
      assert.equal(afterReload.bilingual, 'parallel', `${vp.name}: bilingual preference must persist after reload`);
      assert.equal(afterReload.open, false, `${vp.name}: disclosure must still initialize collapsed on mobile after reload`);

      collector.assertClean(`mobile-unit-disclosure-${vp.name}`);
    } finally {
      await context.close();
    }
  }

  // 2. Breakpoint boundary verification: 720px (collapsed) vs 721px (inline expanded) on unit.html
  for (const bp of [
    { width: 720, height: 844, expectCollapsed: true },
    { width: 721, height: 844, expectCollapsed: false }
  ]) {
    const { context, page, collector } = await openIsolatedPage(
      { name: `bp-${bp.width}`, width: bp.width, height: bp.height, mobile: bp.width <= 720 },
      'unit.html?u=basics-01'
    );
    try {
      await page.waitForSelector('#trStudio');
      const state = await page.evaluate(() => {
        const disc = document.getElementById('unitToolsDisclosure');
        const toggle = disc.querySelector(':scope > summary.unit-tools-toggle');
        return {
          open: disc.open,
          toggleDisplay: getComputedStyle(toggle).display,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1
        };
      });
      const biVisible = await page.locator('#unitBilingualBtn').isVisible();
      if (bp.expectCollapsed) {
        assert.equal(state.open, false, 'At 720px width #unitToolsDisclosure must start collapsed');
        assert.notEqual(state.toggleDisplay, 'none', 'At 720px width .unit-tools-toggle must be visible');
        assert.equal(biVisible, false, 'At 720px width reading buttons must stay inside collapsed disclosure');
      } else {
        assert.equal(state.open, true, 'At 721px width #unitToolsDisclosure must stay open inline');
        assert.equal(state.toggleDisplay, 'none', 'At 721px width .unit-tools-toggle must be hidden by CSS');
        assert.equal(biVisible, true, 'At 721px width reading buttons must be directly visible inline');
      }
      assert.equal(state.overflow, false, `At ${bp.width}px width unit.html must have zero horizontal overflow`);
      collector.assertClean(`unit-breakpoint-${bp.width}`);
    } finally {
      await context.close();
    }
  }

  // 3. Library filter disclosure boundary: 390px/767px (collapsed) vs 768px (inline expanded)
  for (const lb of [
    { width: 390, height: 844, expectCollapsed: true },
    { width: 767, height: 900, expectCollapsed: true },
    { width: 768, height: 900, expectCollapsed: false }
  ]) {
    const { context, page, collector } = await openIsolatedPage(
      { name: `lib-bp-${lb.width}`, width: lb.width, height: lb.height, mobile: lb.width <= 767 },
      'library.html'
    );
    try {
      await page.waitForSelector('#bookGrid .book-card');
      const state = await page.evaluate(() => {
        const disc = document.getElementById('libFiltersDisclosure');
        const toggle = disc.querySelector(':scope > summary.lib-filters-toggle');
        return {
          open: disc.open,
          toggleDisplay: getComputedStyle(toggle).display,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1
        };
      });
      const chipVisible = await page.locator('#domainChips .chip').first().isVisible();
      assert.equal(state.overflow, false, `Library @ ${lb.width}px must have zero horizontal overflow`);
      if (lb.expectCollapsed) {
        assert.equal(state.open, false, `Library @ ${lb.width}px #libFiltersDisclosure must start collapsed`);
        assert.notEqual(state.toggleDisplay, 'none', `Library @ ${lb.width}px summary toggle must be visible`);
        assert.equal(chipVisible, false, `Library @ ${lb.width}px filter chips must wait for user disclosure toggle`);
        await page.locator('#libFiltersDisclosure > summary.lib-filters-toggle').click();
        await page.waitForSelector('#domainChips .chip', { state: 'visible' });
        assert.equal(await page.evaluate(() => document.getElementById('libFiltersDisclosure').open), true);
      } else {
        assert.equal(state.open, true, `Library @ ${lb.width}px #libFiltersDisclosure must start open inline`);
        assert.equal(state.toggleDisplay, 'none', `Library @ ${lb.width}px summary toggle must be hidden`);
        assert.equal(chipVisible, true, `Library @ ${lb.width}px filter chips must be visible inline`);
      }
      collector.assertClean(`lib-breakpoint-${lb.width}`);
    } finally {
      await context.close();
    }
  }
});

test('Precision Observatory visual acceptance regression: zero blank Living Book void on mobile, full tab/chip visibility on 360/390, and RTL-aligned English subtitles', async () => {
  // 1. Mobile Home Living Book stage must never expose an empty 190px blank hole before 3D mounts
  for (const vp of [
    { name: 'home-390', width: 390, height: 844, mobile: true },
    { name: 'home-360', width: 360, height: 800, mobile: true }
  ]) {
    const { context, page, collector } = await openIsolatedPage(vp, 'index.html');
    try {
      await page.waitForSelector('#livingBookStage');
      const bookState = await page.evaluate(() => {
        const fallback = document.getElementById('livingBookFallback');
        const mount = document.getElementById('livingBookCanvasMount');
        const canvas = mount && mount.querySelector('canvas');
        const fbRect = fallback ? fallback.getBoundingClientRect() : null;
        const cvRect = canvas ? canvas.getBoundingClientRect() : null;
        const fallbackVisible = !!fallback && !fallback.hidden && getComputedStyle(fallback).display !== 'none' && fbRect.height >= 160;
        const canvasVisible = !!canvas && cvRect.width >= 100 && cvRect.height >= 150 && getComputedStyle(mount).display !== 'none';
        return {
          fallbackVisible,
          canvasVisible,
          fbHeight: fbRect ? Math.round(fbRect.height) : 0,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1
        };
      });
      assert.equal(bookState.overflow, false, `${vp.name} must have zero horizontal overflow`);
      assert.equal(
        bookState.fallbackVisible || bookState.canvasVisible,
        true,
        `${vp.name} must display either preloading/fallback cover or rendered 3D canvas (no blank void)`
      );
      if (bookState.fallbackVisible) {
        assert.ok(bookState.fbHeight <= 220, `${vp.name} mobile cover height (${bookState.fbHeight}px) must stay compact <= 220px`);
      }
      collector.assertClean(`visual-accept-${vp.name}`);
    } finally {
      await context.close();
    }
  }

  // 2. Lab, Workbench, Glossary & Notebook tabs/chips must wrap cleanly on 360px/390px without mid-word clipping
  const wrapChecks = [
    { path: 'lab.html?tool=anatomy', container: '#labToolTabs', itemSel: '.v4-tab-btn', expectedCount: 5 },
    { path: 'workbench.html?tool=diff', container: '#wbToolTabs', itemSel: '.v4-tab-btn', expectedCount: 5 },
    { path: 'glossary.html', container: '#glossaryModeTabs', itemSel: '[role="tab"]', expectedCount: 3 },
    { path: 'notebook.html', container: '#nbCatChips', itemSel: '.chip', expectedCount: 8 }
  ];
  for (const w of [390, 360]) {
    for (const chk of wrapChecks) {
      const { context, page, collector } = await openIsolatedPage(
        { name: `wrap-${w}`, width: w, height: 844, mobile: true },
        chk.path
      );
      try {
        await page.waitForSelector(`${chk.container} ${chk.itemSel}`);
        const res = await page.evaluate(({ contSel, itemSel, innerW }) => {
          const cont = document.querySelector(contSel);
          const items = Array.from(cont.querySelectorAll(itemSel));
          const clipped = items.filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width < 10 || r.height < 24 || r.left < -1 || r.right > innerW + 1;
          }).map((el) => el.innerText.trim());
          return {
            count: items.length,
            scrollWidth: cont.scrollWidth,
            clientWidth: cont.clientWidth,
            clipped,
            overflow: document.documentElement.scrollWidth > innerW + 1
          };
        }, { contSel: chk.container, itemSel: chk.itemSel, innerW: w });
        assert.equal(res.overflow, false, `${chk.path} @ ${w}px must not overflow horizontally`);
        assert.equal(res.count, chk.expectedCount, `${chk.path} @ ${w}px expected ${chk.expectedCount} items`);
        assert.ok(res.scrollWidth <= res.clientWidth + 2, `${chk.path} @ ${w}px ${chk.container} must wrap without horizontal overflow (${res.scrollWidth} > ${res.clientWidth})`);
        assert.deepEqual(res.clipped, [], `${chk.path} @ ${w}px must not clip items off viewport`);
        collector.assertClean(`visual-accept-wrap-${w}-${chk.path}`);
      } finally {
        await context.close();
      }
    }
  }

  // 3. Bilingual book English subtitles must align right inside RTL cards while preserving LTR bidi isolation
  for (const routeCheck of [
    { path: 'library.html?view=editorial', sel: '#bookGrid .book-en' },
    { path: 'library.html?view=catalogue', sel: '#bookGrid .cat-title span' },
    { path: 'book.html?b=basics', sel: '.book-en-hero' }
  ]) {
    const { context, page, collector } = await openIsolatedPage(
      { name: 'subtitle-align', width: 390, height: 844, mobile: true },
      routeCheck.path
    );
    try {
      await page.waitForSelector(routeCheck.sel);
      const typo = await page.evaluate((sel) => {
        const cs = getComputedStyle(document.querySelector(sel));
        return { dir: cs.direction, unicodeBidi: cs.unicodeBidi, textAlign: cs.textAlign };
      }, routeCheck.sel);
      assert.equal(typo.dir, 'ltr', `${routeCheck.path} subtitle must retain direction: ltr`);
      assert.equal(typo.unicodeBidi, 'isolate', `${routeCheck.path} subtitle must isolate bidi`);
      assert.equal(typo.textAlign, 'right', `${routeCheck.path} subtitle must align right under Arabic title`);
      collector.assertClean(`visual-accept-typo-${routeCheck.path}`);
    } finally {
      await context.close();
    }
  }
});

if (CAPTURE_VISUALS) {
  test('Capture & validate Dark + Light Mode (with 10 Light interactive states), component crop MAE/SSIM, Mobile (390/360) & Full-Page screenshots', async () => {
    const visualFixtureDate = new Date();
    const darkShots = [
      { key: 'dashboard', url: 'index.html', crops: ['.at-topbar', '#statGrid', '#dailyChallengeCard'] },
      { key: 'library-editorial', url: 'library.html?view=editorial', crops: ['.at-topbar', '#bookGrid'] },
      { key: 'library-catalogue', url: 'library.html?view=catalogue' },
      { key: 'library-constellation', url: 'library.html?view=constellation', crops: ['.const-svg'] },
      { key: 'unit-reading', url: 'unit.html?u=basics-01', crops: ['.at-topbar', '.u-hero'] },
      {
        key: 'unit-parallel-studio',
        url: 'unit.html?u=basics-01#trStudio',
        setup: async (page) => {
          await ensureUnitToolsOpen(page, '#unitBilingualBtn');
          await page.locator('#unitBilingualBtn').click();
          await page.waitForFunction(() => document.documentElement.getAttribute('data-bilingual') === 'parallel');
          await closeUnitToolsIfToggleVisible(page);
          await page.locator('#trStudio').scrollIntoViewIfNeeded();
        },
        crops: ['#trStudio']
      },
      {
        key: 'unit-margin-drawer',
        url: 'unit.html?u=basics-01',
        setup: async (page) => {
          await page.waitForSelector('#sec-1 .sec-bm-btn', { state: 'visible' });
          await page.locator('#sec-1 .sec-bm-btn').click();
          await ensureUnitToolsOpen(page, '#unitMarginBtn');
          await page.locator('#unitMarginBtn').click();
          await page.waitForSelector('#marginDrawer:not([hidden])', { state: 'visible' });
        },
        crops: ['#marginDrawer']
      },
      { key: 'unit-02', url: 'unit-02.html' },
      { key: 'lab-anatomy', url: 'lab.html?tool=anatomy' },
      { key: 'lab-corpus', url: 'lab.html?tool=corpus' },
      { key: 'workbench-diff', url: 'workbench.html?tool=diff', crops: ['.at-topbar', '#wbStage'] },
      { key: 'workbench-qa', url: 'workbench.html?tool=qa' },
      { key: 'progress-observatory', url: 'progress.html', crops: ['#obsRadarSvgWrap', '#obsAxisPanel'] },
      { key: 'glossary', url: 'glossary.html' },
      { key: 'notebook', url: 'notebook.html' }
    ];

    const lightStaticShots = [
      { key: 'dashboard', url: 'index.html', crops: ['.at-topbar', '#statGrid', '#dailyChallengeCard'] },
      { key: 'library-editorial', url: 'library.html?view=editorial', crops: ['.at-topbar', '#bookGrid'] },
      { key: 'library-catalogue', url: 'library.html?view=catalogue' },
      { key: 'library-constellation', url: 'library.html?view=constellation', crops: ['.const-svg'] },
      { key: 'unit-reading', url: 'unit.html?u=basics-01', crops: ['.at-topbar', '.u-hero'] },
      { key: 'lab-anatomy', url: 'lab.html?tool=anatomy' },
      { key: 'workbench-diff', url: 'workbench.html?tool=diff' },
      { key: 'progress-observatory', url: 'progress.html', crops: ['#obsRadarSvgWrap'] },
      { key: 'glossary', url: 'glossary.html' },
      { key: 'notebook', url: 'notebook.html' }
    ];

    const lightInteractiveDesktopShots = [
      {
        key: 'unit-parallel-studio',
        url: 'unit.html?u=basics-01#trStudio',
        setup: async (page) => {
          await ensureUnitToolsOpen(page, '#unitBilingualBtn');
          await page.locator('#unitBilingualBtn').click();
          await page.waitForFunction(() => document.documentElement.getAttribute('data-bilingual') === 'parallel');
          await closeUnitToolsIfToggleVisible(page);
          await page.locator('#trStudio').scrollIntoViewIfNeeded();
        },
        crops: ['#trStudio']
      },
      {
        key: 'unit-margin-drawer',
        url: 'unit.html?u=basics-01',
        setup: async (page) => {
          await page.waitForSelector('#sec-1 .sec-bm-btn', { state: 'visible' });
          await page.locator('#sec-1 .sec-bm-btn').click();
          await ensureUnitToolsOpen(page, '#unitMarginBtn');
          await page.locator('#unitMarginBtn').click();
          await page.waitForSelector('#marginDrawer:not([hidden])', { state: 'visible' });
        },
        crops: ['#marginDrawer']
      },
      {
        key: 'constellation-selected',
        url: 'library.html?view=constellation',
        setup: async (page) => {
          await centerConstellationAndSelectNode(page);
        },
        crops: ['.const-svg']
      },
      {
        key: 'library-search-results',
        url: 'library.html?view=editorial',
        setup: async (page) => {
          await page.waitForSelector('#libSearch');
          await page.locator('#libSearch').fill('أساسيات');
          await page.waitForTimeout(100);
        }
      },
      {
        key: 'library-filters-active',
        url: 'library.html?view=editorial',
        setup: async (page) => {
          await page.waitForSelector('#domainChips .chip');
          await page.locator('#domainChips .chip').nth(1).click();
          await page.locator('#statusTabs [data-status="new"]').click();
          await page.waitForTimeout(80);
        }
      },
      {
        key: 'glossary-memory',
        url: 'glossary.html?tab=memory',
        setup: async (page) => {
          await page.waitForSelector('#memoryPane:not([hidden])');
        }
      },
      {
        key: 'notebook-self-test',
        url: 'notebook.html',
        setup: async (page) => {
          await page.waitForSelector('#nbSelfTestBtn');
          await page.locator('#nbSelfTestBtn').click();
        }
      },
      {
        key: 'unit-quiz-error',
        url: 'unit.html?u=basics-01',
        setup: async (page) => {
          await page.waitForSelector('#quiz .q[data-q="0"] .opt[data-o="0"]');
          await page.locator('#quiz .q[data-q="0"] .opt[data-o="0"]').click();
          await page.locator('#quiz').scrollIntoViewIfNeeded();
        },
        crops: ['#quiz']
      }
    ];

    const fullPageRoutes = [
      { key: 'dashboard', url: 'index.html' },
      { key: 'library-editorial', url: 'library.html?view=editorial' },
      { key: 'library-constellation', url: 'library.html?view=constellation' },
      { key: 'unit-reading', url: 'unit.html?u=basics-01' },
      { key: 'progress-observatory', url: 'progress.html' },
      { key: 'glossary', url: 'glossary.html' },
      { key: 'notebook', url: 'notebook.html' },
      { key: 'workbench-diff', url: 'workbench.html?tool=diff' }
    ];

    const seed = {
      'mutarjim.name': 'ليلى المترجمة',
      [DAILY_CHALLENGE_STORAGE_KEY]: createDailyChallengeFixture(visualFixtureDate),
      'mutarjim.glossary': [
        { en: 'out of this world', ar: 'لا يُقاوَم', note: 'تعبير مجازي', at: '2026-01-01T10:00:00.000Z' },
        { en: 'pass a law', ar: 'يُصدر قانوناً', note: 'تلازم لفظي', at: '2026-01-02T10:00:00.000Z' }
      ],
      'mutarjim.studioRevisions.v3': [
        { unitId: 'basics-01', paragraphIdx: 0, text: 'طعامنا يفوق الوصف.', rationale: 'ترجمة تواصلية طبيعية', at: '2026-01-02T10:30:00.000Z' }
      ],
      'mutarjim.notebook.basics-01': [
        { q: 'ترجمة Don’t mention it', chosen: 'لا تذكرها', right: 'العفو، لا شكر على واجب', why: 'رد مجاملة اصطلاحي', at: '2026-01-02T11:00:00.000Z' }
      ]
    };
    const lightSeed = {
      ...seed,
      'mutarjim.prefs.v2': { themeMode: 'light', numerals: 'arabic' }
    };
    const cleanLightSeed = {
      'mutarjim.prefs.v2': { themeMode: 'light', numerals: 'arabic' },
      [DAILY_CHALLENGE_STORAGE_KEY]: createDailyChallengeFixture(visualFixtureDate)
    };

    async function measureVisibleCrops(page, selectors, maxW, maxH) {
      if (!selectors || !selectors.length) return undefined;
      const crops = await page.evaluate(({ sels, w, h }) => {
        const out = [];
        for (const sel of sels) {
          const el = document.querySelector(sel);
          if (!el) continue;
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          const r = el.getBoundingClientRect();
          const x = Math.max(0, Math.floor(r.left));
          const y = Math.max(0, Math.floor(r.top));
          const right = Math.min(w, Math.ceil(r.right));
          const bottom = Math.min(h, Math.ceil(r.bottom));
          const cw = right - x;
          const ch = bottom - y;
          if (cw >= 24 && ch >= 24) {
            out.push({ name: sel.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, ''), x, y, width: cw, height: ch });
          }
        }
        return out;
      }, { sels: selectors, w: maxW, h: maxH });
      return crops.length ? crops : undefined;
    }

    const expectedItems = [];

    // 1. Dark Mode Desktop 1440x1000 + Full-Page Dark Captures
    const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    try {
      await seedLocalStorageIfMissing(deskCtx, seed);
      const deskPage = await deskCtx.newPage();
      const deskCollector = attachErrorCollectors(deskPage, baseUrl);

      for (const s of darkShots) {
        const res = await deskPage.goto(`${baseUrl}/${s.url}`, { waitUntil: 'load' });
        assert.ok(res || s.url.includes('#'), `${s.url} (dark desktop) did not return HTTP response`);
        if (res) assert.ok(res.status() < 400, `${s.url} (dark desktop) HTTP status must be <400`);
        await waitForPageReady(deskPage);
        await deskPage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        if (s.setup) await s.setup(deskPage);
        await waitForVisualStability(deskPage);
        await deskPage.waitForTimeout(140);
        const crops = await measureVisibleCrops(deskPage, s.crops, 1440, 1000);
        const fileName = `${s.key}__desktop-1440.png`;
        await deskPage.screenshot({ path: path.join(SCREENSHOT_DIR, fileName), fullPage: false });
        expectedItems.push({ file: fileName, width: 1440, height: 1000, ...(crops ? { crops } : {}) });
      }

      for (const fp of fullPageRoutes) {
        const res = await deskPage.goto(`${baseUrl}/${fp.url}`, { waitUntil: 'load' });
        assert.ok(res && res.status() < 400, `${fp.url} (dark full-page) HTTP status must be <400`);
        await waitForPageReady(deskPage);
        await deskPage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await waitForVisualStability(deskPage);
        await deskPage.waitForTimeout(140);
        const docMetrics = await deskPage.evaluate(() => ({
          scrollW: document.documentElement.scrollWidth,
          innerW: window.innerWidth,
          scrollH: document.documentElement.scrollHeight
        }));
        assert.ok(docMetrics.scrollW <= docMetrics.innerW + 1, `Full-page ${fp.key} horizontal overflow`);
        const fileName = `fullpage__${fp.key}__desktop-1440.png`;
        await deskPage.screenshot({ path: path.join(SCREENSHOT_DIR, fileName), fullPage: true });
        expectedItems.push({ file: fileName, width: 1440, minHeight: 900, fullPage: true });
      }
      deskCollector.assertClean('visual-capture-dark-desktop');
    } finally {
      await deskCtx.close();
    }

    // 2. Light Mode (Daylight Reading Room) Desktop 1440x1000: static + 8 interactive states + key full-page
    const lightDeskCtx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    try {
      await seedLocalStorageIfMissing(lightDeskCtx, lightSeed);
      const lightDeskPage = await lightDeskCtx.newPage();
      const lightDeskCollector = attachErrorCollectors(lightDeskPage, baseUrl);

      for (const s of [...lightStaticShots, ...lightInteractiveDesktopShots]) {
        const res = await lightDeskPage.goto(`${baseUrl}/${s.url}`, { waitUntil: 'load' });
        assert.ok(res || s.url.includes('#'), `${s.url} (light desktop) did not return HTTP response`);
        if (res) assert.ok(res.status() < 400, `${s.url} (light desktop) HTTP status must be <400`);
        await waitForPageReady(lightDeskPage);
        await lightDeskPage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        if (s.setup) await s.setup(lightDeskPage);
        await waitForVisualStability(lightDeskPage);
        await lightDeskPage.waitForTimeout(140);
        const crops = await measureVisibleCrops(lightDeskPage, s.crops, 1440, 1000);
        const fileName = `${s.key}__light__desktop-1440.png`;
        await lightDeskPage.screenshot({ path: path.join(SCREENSHOT_DIR, fileName), fullPage: false });
        expectedItems.push({ file: fileName, width: 1440, height: 1000, ...(crops ? { crops } : {}) });
      }

      for (const fp of fullPageRoutes.slice(0, 4)) {
        const res = await lightDeskPage.goto(`${baseUrl}/${fp.url}`, { waitUntil: 'load' });
        assert.ok(res && res.status() < 400, `${fp.url} (light full-page) HTTP status must be <400`);
        await waitForPageReady(lightDeskPage);
        await lightDeskPage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await waitForVisualStability(lightDeskPage);
        await lightDeskPage.waitForTimeout(140);
        const fileName = `fullpage__${fp.key}__light__desktop-1440.png`;
        await lightDeskPage.screenshot({ path: path.join(SCREENSHOT_DIR, fileName), fullPage: true });
        expectedItems.push({ file: fileName, width: 1440, minHeight: 900, fullPage: true });
      }
      lightDeskCollector.assertClean('visual-capture-light-desktop');
    } finally {
      await lightDeskCtx.close();
    }

    // 2b. Clean zero-state Light Dashboard + Daily Challenge revealed (#10 Light interactive state)
    const cleanLightCtx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    try {
      await seedLocalStorageIfMissing(cleanLightCtx, cleanLightSeed);
      const cleanPage = await cleanLightCtx.newPage();
      const cleanCollector = attachErrorCollectors(cleanPage, baseUrl);
      const res = await cleanPage.goto(`${baseUrl}/index.html`, { waitUntil: 'load' });
      assert.ok(res && res.status() < 400, 'index.html (clean light) HTTP status must be <400');
      await waitForPageReady(cleanPage);
      await cleanPage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await cleanPage.waitForSelector('#dailyRevealBtn');
      const dailyUnit = await cleanPage.evaluate((key) => JSON.parse(localStorage.getItem(key) || 'null')?.unitId || '', DAILY_CHALLENGE_STORAGE_KEY);
      assert.equal(dailyUnit, VISUAL_DAILY_CHALLENGE_UNIT_ID, 'Clean Light Dashboard must load deterministic basics-01 Daily Challenge');
      await cleanPage.locator('#dailyRevealBtn').click();
      await cleanPage.waitForSelector('#dailyAnswerBox:not([hidden])');
      await waitForVisualStability(cleanPage);
      await cleanPage.waitForTimeout(120);
      const crops = await measureVisibleCrops(cleanPage, ['#dailyChallengeCard', '#statGrid'], 1440, 1000);
      const fileName = 'dashboard-zero-challenge__light__desktop-1440.png';
      await cleanPage.screenshot({ path: path.join(SCREENSHOT_DIR, fileName), fullPage: false });
      expectedItems.push({ file: fileName, width: 1440, height: 1000, ...(crops ? { crops } : {}) });
      cleanCollector.assertClean('visual-capture-light-clean-zero');
    } finally {
      await cleanLightCtx.close();
    }

    // 3. Dark Mode Mobile 390x844 and 360x800
    for (const mobVp of [VIEWPORTS[4], VIEWPORTS[5]]) {
      const mobCtx = await browser.newContext({
        viewport: { width: mobVp.width, height: mobVp.height },
        hasTouch: true,
        isMobile: true
      });
      try {
        await seedLocalStorageIfMissing(mobCtx, seed);
        const mobPage = await mobCtx.newPage();
        const mobCollector = attachErrorCollectors(mobPage, baseUrl);

        for (const s of darkShots) {
          const res = await mobPage.goto(`${baseUrl}/${s.url}`, { waitUntil: 'load' });
          assert.ok(res || s.url.includes('#'), `${s.url} (${mobVp.name}) did not return HTTP response`);
          if (res) assert.ok(res.status() < 400, `${s.url} (${mobVp.name}) HTTP status must be <400`);
          await waitForPageReady(mobPage);
          await mobPage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
          if (s.setup) await s.setup(mobPage);
          await waitForVisualStability(mobPage);
          await mobPage.waitForTimeout(140);
          const ov = await mobPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          assert.ok(ov <= 1, `${s.key} (${mobVp.name}) horizontal overflow +${ov}px`);
          const fileName = `${s.key}__${mobVp.name}.png`;
          await mobPage.screenshot({ path: path.join(SCREENSHOT_DIR, fileName), fullPage: false });
          expectedItems.push({ file: fileName, width: mobVp.width, height: mobVp.height });
        }

        const mobHomeRes = await mobPage.goto(`${baseUrl}/index.html`, { waitUntil: 'load' });
        assert.ok(mobHomeRes && mobHomeRes.status() < 400);
        await waitForPageReady(mobPage);
        await mobPage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await mobPage.locator('#mobMoreBtn').click();
        await mobPage.waitForSelector('#atMobSheet', { state: 'visible' });
        await waitForVisualStability(mobPage);
        await mobPage.waitForTimeout(160);
        const crops = await measureVisibleCrops(mobPage, ['#atMobSheet'], mobVp.width, mobVp.height);
        const sheetFileName = `mobile-more-sheet__${mobVp.name}.png`;
        await mobPage.screenshot({ path: path.join(SCREENSHOT_DIR, sheetFileName), fullPage: false });
        expectedItems.push({ file: sheetFileName, width: mobVp.width, height: mobVp.height, ...(crops ? { crops } : {}) });
        mobCollector.assertClean(`visual-capture-dark-${mobVp.name}`);
      } finally {
        await mobCtx.close();
      }
    }

    // 4. Light Mode Mobile 390x844 (static + Mobile More Sheet + Secondary Active Nav)
    const lightMobCtx = await browser.newContext({
      viewport: { width: VIEWPORTS[4].width, height: VIEWPORTS[4].height },
      hasTouch: true,
      isMobile: true
    });
    try {
      await seedLocalStorageIfMissing(lightMobCtx, lightSeed);
      const lightMobPage = await lightMobCtx.newPage();
      const lightMobCollector = attachErrorCollectors(lightMobPage, baseUrl);

      for (const s of lightStaticShots) {
        const res = await lightMobPage.goto(`${baseUrl}/${s.url}`, { waitUntil: 'load' });
        assert.ok(res || s.url.includes('#'), `${s.url} (light mobile-390) did not return HTTP response`);
        if (res) assert.ok(res.status() < 400, `${s.url} (light mobile-390) HTTP status must be <400`);
        await waitForPageReady(lightMobPage);
        await lightMobPage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await waitForVisualStability(lightMobPage);
        await lightMobPage.waitForTimeout(140);
        const ov = await lightMobPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert.ok(ov <= 1, `${s.key} (light mobile-390) horizontal overflow +${ov}px`);
        const fileName = `${s.key}__light__mobile-390.png`;
        await lightMobPage.screenshot({ path: path.join(SCREENSHOT_DIR, fileName), fullPage: false });
        expectedItems.push({ file: fileName, width: VIEWPORTS[4].width, height: VIEWPORTS[4].height });
      }

      // Light Mobile More Sheet open (#3 Light interactive state)
      await lightMobPage.goto(`${baseUrl}/index.html`, { waitUntil: 'load' });
      await waitForPageReady(lightMobPage);
      await lightMobPage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await lightMobPage.locator('#mobMoreBtn').click();
      await lightMobPage.waitForSelector('#atMobSheet', { state: 'visible' });
      await waitForVisualStability(lightMobPage);
      await lightMobPage.waitForTimeout(160);
      const sheetCrops = await measureVisibleCrops(lightMobPage, ['#atMobSheet'], VIEWPORTS[4].width, VIEWPORTS[4].height);
      await lightMobPage.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-more-sheet__light__mobile-390.png'), fullPage: false });
      expectedItems.push({
        file: 'mobile-more-sheet__light__mobile-390.png',
        width: VIEWPORTS[4].width,
        height: VIEWPORTS[4].height,
        ...(sheetCrops ? { crops: sheetCrops } : {})
      });

      // Light Secondary Nav active on mobile progress (#4 Light interactive state)
      await lightMobPage.locator('#atMobSheet a[href="progress.html"]').click();
      await lightMobPage.waitForURL('**/progress.html');
      await waitForPageReady(lightMobPage);
      await lightMobPage.waitForTimeout(120);
      await lightMobPage.screenshot({ path: path.join(SCREENSHOT_DIR, 'secondary-nav-progress__light__mobile-390.png'), fullPage: false });
      expectedItems.push({
        file: 'secondary-nav-progress__light__mobile-390.png',
        width: VIEWPORTS[4].width,
        height: VIEWPORTS[4].height
      });
      lightMobCollector.assertClean('visual-capture-light-mobile-390');
    } finally {
      await lightMobCtx.close();
    }

    const report = verifyScreenshotSet({
      screenshotDir: SCREENSHOT_DIR,
      baselinePath: UPDATE_BASELINE ? BASELINE_OUTPUT_PATH : BASELINE_PATH,
      reportPath: VISUAL_CAPTURE_ONLY ? VISUAL_CAPTURE_REPORT_PATH : VISUAL_REPORT_PATH,
      expectedItems,
      updateBaseline: UPDATE_BASELINE,
      skipBaselineComparison: VISUAL_CAPTURE_ONLY
    });
    if (VISUAL_CAPTURE_ONLY) {
      fs.writeFileSync(VISUAL_REPORT_PATH, JSON.stringify(report, null, 2) + '\n', 'utf8');
    }
    const modeDesc = UPDATE_BASELINE
      ? 'Windows candidate baseline generation'
      : (VISUAL_CAPTURE_ONLY ? 'structural capture-only checks (baseline comparison skipped)' : 'Windows visual baseline comparison');
    assert.equal(report.passedCount, expectedItems.length, `All captured screenshots must pass ${modeDesc}`);
  });
}
