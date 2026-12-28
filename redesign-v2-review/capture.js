'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { startEphemeralTestServer } = require('../tests/test-server');

const OUT_DIR = path.join(__dirname, 'screenshots');

const UNIT_BAD_MARKERS = ['هذه الوحدة لم تُكتب بعد', 'الوحدة غير موجودة'];
const BOOK_BAD_MARKERS = ['الكتاب غير موجود'];

const DESKTOP_LIGHT = [
  {
    name: '01-home-light-1440',
    url: '/index.html',
    titleIncludes: 'تُرْجُمان',
    mustVisible: ['#greet', '#continueCard', '#dailyChallengeCard', '#statGrid'],
    forbidText: []
  },
  {
    name: '02-library-editorial-light-1440',
    url: '/library.html?view=editorial',
    titleIncludes: 'المكتبة',
    mustVisible: ['#bookGrid', '#viewModeTabs', '#libSearch'],
    forbidText: []
  },
  {
    name: '03-library-constellation-light-1440',
    url: '/library.html?view=constellation',
    titleIncludes: 'المكتبة',
    mustVisible: ['#constellationShell', '#constAstrolabeSvg'],
    forbidText: []
  },
  {
    name: '04-book-light-1440',
    url: '/book.html?b=basics',
    titleIncludes: 'أساسيات',
    mustVisible: ['#bookHero', '#bookParts', '#researchDesk'],
    forbidText: BOOK_BAD_MARKERS,
    customCheck: async (page) => {
      const ok = await page.evaluate(() => {
        const rows = document.querySelectorAll('#bookParts .unit-row');
        return rows.length >= 5 && !!document.querySelector('#bookHero h1');
      });
      if (!ok) throw new Error('book.html?b=basics missing monograph heading or unit rows');
    }
  },
  {
    name: '05-unit-light-1440',
    url: '/unit.html?u=basics-01',
    titleIncludes: 'الحرفي أم التواصلي',
    mustVisible: ['#stage', '#backChip', '#unitMarginBtn', '#trStudio', '#decisionMap', '#quiz'],
    forbidText: UNIT_BAD_MARKERS,
    customCheck: async (page) => {
      const data = await page.evaluate(() => ({
        id: window.UNIT_DATA && window.UNIT_DATA.id,
        title: window.UNIT_DATA && window.UNIT_DATA.title,
        text: document.body.innerText
      }));
      if (data.id !== 'basics-01') throw new Error(`Expected UNIT_DATA.id === 'basics-01', got ${data.id}`);
      if (!String(data.text || '').includes('الحرفي أم التواصلي؟')) {
        throw new Error('unit.html?u=basics-01 missing expected lesson title "الحرفي أم التواصلي؟"');
      }
    }
  },
  {
    name: '06-unit02-light-1440',
    url: '/unit-02.html',
    titleIncludes: 'الحرفية',
    mustVisible: ['#examples', '#modelBtn'],
    forbidText: UNIT_BAD_MARKERS
  },
  {
    name: '07-lab-light-1440',
    url: '/lab.html',
    titleIncludes: 'المختبر اللغوي',
    mustVisible: ['#labToolTabs', '#labStage'],
    forbidText: [],
    customCheck: async (page) => {
      const ok = await page.evaluate(() => {
        const active = document.querySelector('#labToolTabs .v4-tab-btn.is-on');
        return !!active && document.querySelectorAll('#labStage .anat-token').length >= 2;
      });
      if (!ok) throw new Error('lab.html missing active tool tab or anatomy tokens');
    }
  },
  {
    name: '08-workbench-light-1440',
    url: '/workbench.html',
    titleIncludes: 'محترف المترجم',
    mustVisible: ['#wbToolTabs', '#wbStage', '#diffSourceInput', '#diffDraftA', '#diffDraftB'],
    forbidText: [],
    customCheck: async (page) => {
      const ok = await page.evaluate(() => {
        const active = document.querySelector('#wbToolTabs .v4-tab-btn.is-on');
        return !!active && !!document.querySelector('.diff-summary-strip');
      });
      if (!ok) throw new Error('workbench.html missing active tool tab or diff output');
    }
  },
  {
    name: '09-progress-light-1440',
    url: '/progress.html',
    titleIncludes: 'تقدّم',
    mustVisible: ['#profStats', '#obsWorkspaceStrip', '#backupBtn'],
    forbidText: []
  },
  {
    name: '10-glossary-light-1440',
    url: '/glossary.html',
    titleIncludes: 'الذاكرة المصطلحية',
    mustVisible: ['#glossaryModeTabs', '#termForm', '#termEmpty'],
    forbidText: []
  },
  {
    name: '11-notebook-light-1440',
    url: '/notebook.html',
    titleIncludes: 'مختبر الأخطاء',
    mustVisible: ['#nbIntro', '#nbCatChips', '#nbSelfTestBtn'],
    forbidText: []
  }
];

const THEMES = [
  { name: '12-home-dark-1440', url: '/index.html', theme: 'dark', mustVisible: ['#greet', '#continueCard'], forbidText: [] },
  { name: '13-library-dark-1440', url: '/library.html?view=editorial', theme: 'dark', mustVisible: ['#bookGrid'], forbidText: [] },
  {
    name: '14-unit-reading-1440',
    url: '/unit.html?u=basics-01',
    theme: 'reading',
    mustVisible: ['#stage', '#trStudio', '#decisionMap', '#quiz'],
    forbidText: UNIT_BAD_MARKERS,
    customCheck: async (page) => {
      const id = await page.evaluate(() => window.UNIT_DATA && window.UNIT_DATA.id);
      if (id !== 'basics-01') throw new Error(`reading theme unit expected basics-01, got ${id}`);
    }
  },
  { name: '15-workbench-dark-1440', url: '/workbench.html', theme: 'dark', mustVisible: ['#wbToolTabs', '#diffDraftA', '#diffDraftB'], forbidText: [] }
];

const RESPONSIVE = [
  { name: '16-home-laptop-1024', url: '/index.html', width: 1024, height: 768, mustVisible: ['#greet', '#continueCard'], forbidText: [] },
  { name: '17-library-tablet-768', url: '/library.html?view=editorial', width: 768, height: 1024, mustVisible: ['#bookGrid'], forbidText: [] },
  { name: '18-home-mobile-430', url: '/index.html', width: 430, height: 932, mustVisible: ['#greet', '#mobMoreBtn'], forbidText: [] },
  { name: '19-home-mobile-390', url: '/index.html', width: 390, height: 844, mustVisible: ['#greet', '#mobMoreBtn'], forbidText: [] },
  { name: '20-library-mobile-390', url: '/library.html?view=editorial', width: 390, height: 844, mustVisible: ['#bookGrid', '#libFiltersDisclosure'], forbidText: [] },
  {
    name: '21-unit-mobile-390',
    url: '/unit.html?u=basics-01',
    width: 390,
    height: 844,
    mustVisible: ['#stage', '#unitToolsDisclosure', '#backChip'],
    forbidText: UNIT_BAD_MARKERS,
    customCheck: async (page) => {
      const id = await page.evaluate(() => window.UNIT_DATA && window.UNIT_DATA.id);
      if (id !== 'basics-01') throw new Error(`mobile unit expected basics-01, got ${id}`);
    }
  },
  { name: '22-lab-mobile-390', url: '/lab.html', width: 390, height: 844, mustVisible: ['#labToolTabs', '#labStage'], forbidText: [] },
  { name: '23-workbench-mobile-390', url: '/workbench.html', width: 390, height: 844, mustVisible: ['#wbToolTabs', '#diffDraftA'], forbidText: [] },
  { name: '24-glossary-mobile-360', url: '/glossary.html', width: 360, height: 800, mustVisible: ['#glossaryModeTabs', '#termForm'], forbidText: [] },
  { name: '25-notebook-mobile-360', url: '/notebook.html', width: 360, height: 800, mustVisible: ['#nbIntro', '#nbCatChips'], forbidText: [] }
];

function isIgnorableRequestFailure(reqUrl, failureText) {
  if (/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(reqUrl)) return true;
  if (/favicon\.ico$/i.test(reqUrl)) return true;
  if (/ERR_ABORTED/i.test(failureText || '')) return true;
  return false;
}

function attachErrorListeners(page) {
  const errors = { pageErrors: [], consoleErrors: [], failedRequests: [] };
  page.on('pageerror', (err) => errors.pageErrors.push(String(err)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(txt)) return;
      if (/Failed to load resource/i.test(txt) && /favicon/i.test(txt)) return;
      errors.consoleErrors.push(txt);
    }
  });
  page.on('requestfailed', (req) => {
    const rUrl = req.url();
    const errText = req.failure() && req.failure().errorText;
    if (isIgnorableRequestFailure(rUrl, errText)) return;
    errors.failedRequests.push(`${rUrl} (${errText || 'failed'})`);
  });
  return errors;
}

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(380);
}

async function assertSemantics(page, res, item, expectedTheme, errors, checkOverflow = true) {
  if (!res || res.status() !== 200) {
    throw new Error(`[${item.name}] HTTP ${res ? res.status() : 'NO_RESPONSE'} for ${item.url}`);
  }
  const title = await page.title();
  if (item.titleIncludes && !title.includes(item.titleIncludes)) {
    throw new Error(`[${item.name}] Unexpected title "${title}", expected to include "${item.titleIncludes}"`);
  }
  const bodyText = await page.evaluate(() => document.body.innerText || '');
  for (const bad of (item.forbidText || [])) {
    if (bodyText.includes(bad)) {
      throw new Error(`[${item.name}] Forbidden error text found: "${bad}"`);
    }
  }
  const themeNow = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  if (expectedTheme && themeNow !== expectedTheme) {
    throw new Error(`[${item.name}] Theme mismatch: expected "${expectedTheme}", got "${themeNow}"`);
  }
  for (const sel of (item.mustVisible || [])) {
    const loc = page.locator(sel).first();
    const vis = await loc.isVisible().catch(() => false);
    if (!vis) {
      throw new Error(`[${item.name}] Required selector not visible: ${sel}`);
    }
  }
  if (checkOverflow) {
    const overflow = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth
    }));
    if (overflow.scrollW > overflow.innerW + 1) {
      throw new Error(`[${item.name}] Horizontal overflow: scrollWidth=${overflow.scrollW} > innerWidth=${overflow.innerW}`);
    }
  }
  if (typeof item.customCheck === 'function') {
    await item.customCheck(page);
  }
  if (errors.pageErrors.length || errors.consoleErrors.length || errors.failedRequests.length) {
    throw new Error(`[${item.name}] Runtime errors: ${JSON.stringify(errors)}`);
  }
  return { title, theme: themeNow, scrollW: await page.evaluate(() => document.documentElement.scrollWidth) };
}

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

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const srv = await startEphemeralTestServer();
  const baseUrl = srv.baseUrl || srv.url;
  const execPath = resolveExecPath();
  const browser = await chromium.launch({ headless: true, executablePath: execPath });
  const manifest = [];
  let hadFailure = false;

  try {
    // 1. Desktop Light 1440x900
    for (const item of DESKTOP_LIGHT) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ar-SA' });
      const page = await ctx.newPage();
      const errors = attachErrorListeners(page);
      const res = await page.goto(baseUrl + item.url, { waitUntil: 'networkidle' });
      await settle(page);
      const meta = await assertSemantics(page, res, item, 'light', errors);
      const out = path.join(OUT_DIR, `${item.name}.png`);
      await page.screenshot({ path: out, fullPage: true });
      const stat = fs.statSync(out);
      manifest.push({
        file: `${item.name}.png`,
        url: item.url,
        httpStatus: res.status(),
        title: meta.title,
        theme: meta.theme,
        viewport: '1440x900',
        fullPage: true,
        bytes: stat.size,
        assertionsPassed: true,
        errors: { pageErrors: 0, consoleErrors: 0, failedRequests: 0 }
      });
      console.log(`PASS ${item.name} (${stat.size} B)`);
      await ctx.close();
    }

    // 2. Dark & Reading themes
    for (const item of THEMES) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ar-SA' });
      await ctx.addInitScript((t) => {
        try {
          localStorage.setItem('mutarjim.theme', t);
          localStorage.setItem('mutarjim.theme.v5', t);
          localStorage.setItem('mutarjim.prefs.v2', JSON.stringify({ themeMode: t }));
        } catch (e) {}
      }, item.theme);
      const page = await ctx.newPage();
      const errors = attachErrorListeners(page);
      const res = await page.goto(baseUrl + item.url, { waitUntil: 'networkidle' });
      await settle(page);
      const meta = await assertSemantics(page, res, item, item.theme, errors);
      const out = path.join(OUT_DIR, `${item.name}.png`);
      await page.screenshot({ path: out, fullPage: true });
      const stat = fs.statSync(out);
      manifest.push({
        file: `${item.name}.png`,
        url: item.url,
        httpStatus: res.status(),
        title: meta.title,
        theme: meta.theme,
        viewport: '1440x900',
        fullPage: true,
        bytes: stat.size,
        assertionsPassed: true,
        errors: { pageErrors: 0, consoleErrors: 0, failedRequests: 0 }
      });
      console.log(`PASS ${item.name} (${stat.size} B)`);
      await ctx.close();
    }

    // 3. Responsive matrix
    for (const item of RESPONSIVE) {
      const ctx = await browser.newContext({ viewport: { width: item.width, height: item.height }, locale: 'ar-SA' });
      const page = await ctx.newPage();
      const errors = attachErrorListeners(page);
      const res = await page.goto(baseUrl + item.url, { waitUntil: 'networkidle' });
      await settle(page);
      const meta = await assertSemantics(page, res, item, 'light', errors);
      const out = path.join(OUT_DIR, `${item.name}.png`);
      await page.screenshot({ path: out, fullPage: false });
      const stat = fs.statSync(out);
      manifest.push({
        file: `${item.name}.png`,
        url: item.url,
        httpStatus: res.status(),
        title: meta.title,
        theme: meta.theme,
        viewport: `${item.width}x${item.height}`,
        fullPage: false,
        bytes: stat.size,
        assertionsPassed: true,
        errors: { pageErrors: 0, consoleErrors: 0, failedRequests: 0 }
      });
      console.log(`PASS ${item.name} (${stat.size} B)`);
      await ctx.close();
    }

    // 4. Interactive state: Margin Drawer on unit.html?u=basics-01
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ar-SA' });
      const page = await ctx.newPage();
      const errors = attachErrorListeners(page);
      const res = await page.goto(baseUrl + '/unit.html?u=basics-01', { waitUntil: 'networkidle' });
      await settle(page);
      await assertSemantics(page, res, {
        name: '26-unit-margin-drawer-1440',
        url: '/unit.html?u=basics-01',
        titleIncludes: 'الحرفي أم التواصلي',
        mustVisible: ['#unitMarginBtn'],
        forbidText: UNIT_BAD_MARKERS
      }, 'light', errors);
      await page.locator('#unitMarginBtn').click();
      await page.locator('#marginDrawer').waitFor({ state: 'visible', timeout: 5000 });
      await page.waitForTimeout(260);
      const drawerState = await page.evaluate(() => {
        const d = document.getElementById('marginDrawer');
        const btn = document.getElementById('unitMarginBtn');
        return { hidden: d ? d.hidden : true, textLen: d ? d.innerText.trim().length : 0, expanded: btn ? btn.getAttribute('aria-expanded') : null };
      });
      if (drawerState.hidden || drawerState.textLen < 10 || drawerState.expanded !== 'true') {
        throw new Error(`[26-unit-margin-drawer-1440] #marginDrawer did not open properly: ${JSON.stringify(drawerState)}`);
      }
      const out = path.join(OUT_DIR, '26-unit-margin-drawer-1440.png');
      await page.screenshot({ path: out, fullPage: false });
      const stat = fs.statSync(out);
      manifest.push({
        file: '26-unit-margin-drawer-1440.png',
        url: '/unit.html?u=basics-01#marginDrawer',
        httpStatus: res.status(),
        title: await page.title(),
        theme: 'light',
        viewport: '1440x900',
        interactiveState: 'marginDrawer-open',
        fullPage: false,
        bytes: stat.size,
        assertionsPassed: true,
        errors: { pageErrors: 0, consoleErrors: 0, failedRequests: 0 }
      });
      console.log(`PASS 26-unit-margin-drawer-1440 (${stat.size} B)`);
      await ctx.close();
    }

    // 5. Interactive state: Mobile More Sheet on 390x844
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-SA' });
      const page = await ctx.newPage();
      const errors = attachErrorListeners(page);
      const res = await page.goto(baseUrl + '/index.html', { waitUntil: 'networkidle' });
      await settle(page);
      await assertSemantics(page, res, {
        name: '27-mobile-more-sheet-390',
        url: '/index.html',
        titleIncludes: 'تُرْجُمان',
        mustVisible: ['#mobMoreBtn'],
        forbidText: []
      }, 'light', errors);
      await page.locator('#mobMoreBtn').click();
      await page.locator('#atMobSheet').waitFor({ state: 'visible', timeout: 5000 });
      await page.waitForTimeout(260);
      const sheetState = await page.evaluate(() => {
        const bd = document.getElementById('atMobSheetBackdrop');
        const sh = document.getElementById('atMobSheet');
        const btn = document.getElementById('mobMoreBtn');
        return { backdropHidden: bd ? bd.hidden : true, sheetVisible: !!(sh && sh.getBoundingClientRect().height > 80), expanded: btn ? btn.getAttribute('aria-expanded') : null };
      });
      if (sheetState.backdropHidden || !sheetState.sheetVisible || sheetState.expanded !== 'true') {
        throw new Error(`[27-mobile-more-sheet-390] #atMobSheet did not open properly: ${JSON.stringify(sheetState)}`);
      }
      const out = path.join(OUT_DIR, '27-mobile-more-sheet-390.png');
      await page.screenshot({ path: out, fullPage: false });
      const stat = fs.statSync(out);
      manifest.push({
        file: '27-mobile-more-sheet-390.png',
        url: '/index.html#moreSheet',
        httpStatus: res.status(),
        title: await page.title(),
        theme: 'light',
        viewport: '390x844',
        interactiveState: 'mobileMoreSheet-open',
        fullPage: false,
        bytes: stat.size,
        assertionsPassed: true,
        errors: { pageErrors: 0, consoleErrors: 0, failedRequests: 0 }
      });
      console.log(`PASS 27-mobile-more-sheet-390 (${stat.size} B)`);
      await ctx.close();
    }

    fs.writeFileSync(
      path.join(__dirname, 'manifest.json'),
      JSON.stringify({
        generatedAt: new Date().toISOString(),
        schemaVersion: 2,
        environment: 'linux-sandbox-chromium (NOT Windows CI baseline)',
        baseCommitNote: 'Post Run #26 (8146caa5f7b372e3c5de96f6a5feeeb3b1e8ada7) — Archival Press V2 corrected capture',
        count: manifest.length,
        allAssertionsPassed: true,
        screenshots: manifest
      }, null, 2)
    );
    console.log(`Done. Validated & saved ${manifest.length} screenshots to ${OUT_DIR}`);
  } catch (err) {
    hadFailure = true;
    console.error('CAPTURE FAILED:', err && err.stack ? err.stack : err);
  } finally {
    await browser.close().catch(() => {});
    if (srv && srv.server && typeof srv.server.closeAllConnections === 'function') {
      srv.server.closeAllConnections();
    }
    if (srv && typeof srv.close === 'function') await srv.close().catch(() => {});
    else if (srv && srv.server && typeof srv.server.close === 'function') {
      await new Promise((r) => srv.server.close(() => r()));
    }
    process.exit(hadFailure ? 1 : 0);
  }
}

run().catch((err) => { console.error(err); process.exit(1); });
