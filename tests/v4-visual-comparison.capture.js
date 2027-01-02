'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const { startEphemeralTestServer } = require('./test-server');

const ROOT = path.resolve(__dirname, '..');
const BASELINE_SHA = '35aa98e5260dd538045d5d402139750597e8a7a3';
const OUT = path.resolve(process.env.TURJUMAN_V4_COMPARE_OUT || path.join(ROOT, 'tests/artifacts/v4-visual-comparison'));
const BASELINE_ROOT = path.join(os.tmpdir(), 'turjuman-v32-' + process.pid);
const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '390x844', width: 390, height: 844 },
  { name: '360x800', width: 360, height: 800 }
];
const ROUTES = [
  { name: 'book', url: '/book.html?b=basics', selector: '#bookHero h1' },
  { name: 'unit', url: '/unit.html?u=basics-01', selector: '.lesson-plan' }
];

function closeServer(server) {
  if (!server || !server.srv) return Promise.resolve();
  if (server.srv.closeAllConnections) server.srv.closeAllConnections();
  return new Promise((resolve) => server.srv.close(resolve));
}

async function createBrowserContext(browser, viewport) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
    locale: 'ar-SA',
    timezoneId: 'UTC',
    reducedMotion: 'reduce'
  });
  await context.addInitScript(() => {
    localStorage.setItem('mutarjim.theme', 'light');
    localStorage.setItem('mutarjim.theme.v5', 'light');
    localStorage.setItem('mutarjim.prefs.v2', JSON.stringify({
      themeMode: 'light',
      bilingualLayout: 'stacked',
      motion: 'reduced'
    }));
  });
  return context;
}

async function capturePair(browser, side, server, route, viewport, browserVersion) {
  const context = await createBrowserContext(browser, viewport);
  const page = await context.newPage();
  const errors = [];
  const firstPartyOrigin = new URL(server.url).origin;

  page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && !/fonts\.googleapis|fonts\.gstatic/i.test(message.text())) {
      errors.push('console.error: ' + message.text());
    }
  });
  page.on('requestfailed', (request) => {
    let firstParty = false;
    try { firstParty = new URL(request.url()).origin === firstPartyOrigin; } catch {}
    if (firstParty) errors.push('requestfailed: ' + request.url() + ' (' + (request.failure()?.errorText || 'failed') + ')');
  });
  page.on('response', (response) => {
    let firstParty = false;
    try { firstParty = new URL(response.url()).origin === firstPartyOrigin; } catch {}
    if (firstParty && response.status() >= 400) {
      errors.push('http ' + response.status() + ': ' + response.url());
    }
  });

  try {
    const response = await page.goto(server.url + route.url, { waitUntil: 'networkidle' });
    if (!response || response.status() !== 200) {
      throw new Error(side + '/' + route.name + ': expected HTTP 200 for ' + route.url);
    }
    await page.waitForSelector(route.selector);
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(180);

    const info = await page.evaluate(() => ({
      title: document.title,
      theme: document.documentElement.getAttribute('data-theme'),
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      devicePixelRatio: window.devicePixelRatio
    }));
    if (info.theme !== 'light') throw new Error(side + '/' + route.name + ': unexpected theme ' + info.theme);
    if (info.scrollWidth > info.viewportWidth + 1) {
      throw new Error(side + '/' + route.name + ': horizontal overflow ' + info.scrollWidth + ' > ' + info.viewportWidth);
    }
    if (errors.length) throw new Error(side + '/' + route.name + ': ' + errors.join('; '));

    const dir = path.join(OUT, side, 'viewport');
    const fullDir = path.join(OUT, side, 'full-page');
    fs.mkdirSync(dir, { recursive: true });
    fs.mkdirSync(fullDir, { recursive: true });

    const viewportFile = path.join(dir, route.name + '-' + viewport.name + '.png');
    const fullPageFile = path.join(fullDir, route.name + '-' + viewport.name + '.png');
    await page.screenshot({ path: viewportFile, fullPage: false, animations: 'disabled' });
    await page.screenshot({ path: fullPageFile, fullPage: true, animations: 'disabled' });

    const png = PNG.sync.read(fs.readFileSync(viewportFile));
    if (png.width !== viewport.width || png.height !== viewport.height) {
      throw new Error('Unexpected viewport dimensions for ' + viewportFile + ': ' + png.width + 'x' + png.height);
    }
    return {
      side,
      page: route.name,
      url: route.url,
      viewport: viewport.name,
      viewportFile: path.relative(ROOT, viewportFile).split(path.sep).join('/'),
      fullPageFile: path.relative(ROOT, fullPageFile).split(path.sep).join('/'),
      viewportDimensions: png.width + 'x' + png.height,
      browserVersion,
      theme: info.theme,
      devicePixelRatio: info.devicePixelRatio,
      status: 'passed'
    };
  } finally {
    await context.close();
  }
}

async function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  let baselineAdded = false;
  let baselineServer = null;
  let afterServer = null;
  let browser = null;
  const captures = [];

  try {
    execFileSync('git', ['worktree', 'add', '--detach', BASELINE_ROOT, BASELINE_SHA], {
      cwd: ROOT,
      stdio: 'inherit'
    });
    baselineAdded = true;

    baselineServer = await startEphemeralTestServer(BASELINE_ROOT);
    afterServer = await startEphemeralTestServer(ROOT);
    browser = await chromium.launch({ headless: true });
    const browserVersion = browser.version();

    for (const viewport of VIEWPORTS) {
      for (const route of ROUTES) {
        captures.push(await capturePair(browser, 'before', baselineServer, route, viewport, browserVersion));
        captures.push(await capturePair(browser, 'after', afterServer, route, viewport, browserVersion));
      }
    }

    const manifest = {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      baselineCommit: BASELINE_SHA,
      currentCommit: process.env.GITHUB_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim(),
      platform: process.platform,
      nodeVersion: process.version,
      browserVersion,
      deviceScaleFactor: 1,
      locale: 'ar-SA',
      timezone: 'UTC',
      reducedMotion: 'reduce',
      captureMode: 'matched viewport + separate full-page',
      captures
    };
    fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
    console.log('V4 matched visual comparison passed: ' + captures.length + ' screenshots with paired viewport/full-page evidence.');
  } finally {
    if (browser) await browser.close();
    await closeServer(afterServer);
    await closeServer(baselineServer);
    if (baselineAdded) {
      try {
        execFileSync('git', ['worktree', 'remove', '--force', BASELINE_ROOT], { cwd: ROOT, stdio: 'inherit' });
      } catch (error) {
        console.warn('Could not remove temporary V3.2 worktree: ' + error.message);
      }
    }
  }
}

main().catch((error) => {
  console.error('V4 visual comparison failed:', error.stack || error.message || error);
  process.exitCode = 1;
});
