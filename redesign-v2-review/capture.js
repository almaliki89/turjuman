'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { startEphemeralTestServer } = require('../tests/test-server');

const OUT_DIR = path.join(__dirname, 'screenshots');

const DESKTOP_LIGHT = [
  { name: '01-home-light-1440', url: '/index.html' },
  { name: '02-library-editorial-light-1440', url: '/library.html?view=editorial' },
  { name: '03-library-constellation-light-1440', url: '/library.html?view=constellation' },
  { name: '04-book-light-1440', url: '/book.html?b=basics' },
  { name: '05-unit-light-1440', url: '/unit.html?u=basics-01' },
  { name: '06-unit02-light-1440', url: '/unit-02.html' },
  { name: '07-lab-light-1440', url: '/lab.html' },
  { name: '08-workbench-light-1440', url: '/workbench.html' },
  { name: '09-progress-light-1440', url: '/progress.html' },
  { name: '10-glossary-light-1440', url: '/glossary.html' },
  { name: '11-notebook-light-1440', url: '/notebook.html' }
];

const THEMES = [
  { name: '12-home-dark-1440', url: '/index.html', theme: 'dark' },
  { name: '13-library-dark-1440', url: '/library.html?view=editorial', theme: 'dark' },
  { name: '14-unit-reading-1440', url: '/unit.html?u=basics-01', theme: 'reading' },
  { name: '15-workbench-dark-1440', url: '/workbench.html', theme: 'dark' }
];

const RESPONSIVE = [
  { name: '16-home-laptop-1024', url: '/index.html', width: 1024, height: 768 },
  { name: '17-library-tablet-768', url: '/library.html?view=editorial', width: 768, height: 1024 },
  { name: '18-home-mobile-430', url: '/index.html', width: 430, height: 932 },
  { name: '19-home-mobile-390', url: '/index.html', width: 390, height: 844 },
  { name: '20-library-mobile-390', url: '/library.html?view=editorial', width: 390, height: 844 },
  { name: '21-unit-mobile-390', url: '/unit.html?u=basics-01', width: 390, height: 844 },
  { name: '22-lab-mobile-390', url: '/lab.html', width: 390, height: 844 },
  { name: '23-workbench-mobile-390', url: '/workbench.html', width: 390, height: 844 },
  { name: '24-glossary-mobile-360', url: '/glossary.html', width: 360, height: 800 },
  { name: '25-notebook-mobile-360', url: '/notebook.html', width: 360, height: 800 }
];

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(350);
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
  try {
    // 1. Desktop Light 1440x900
    const ctxLight = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ar-SA' });
    const pageL = await ctxLight.newPage();
    for (const item of DESKTOP_LIGHT) {
      await pageL.goto(baseUrl + item.url, { waitUntil: 'networkidle' });
      await settle(pageL);
      const out = path.join(OUT_DIR, `${item.name}.png`);
      await pageL.screenshot({ path: out, fullPage: true });
      manifest.push({ file: `${item.name}.png`, url: item.url, theme: 'light', viewport: '1440x900' });
      console.log('Captured', item.name);
    }
    await ctxLight.close();

    // 2. Dark & Reading theme comparisons
    for (const item of THEMES) {
      const ctxT = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ar-SA' });
      await ctxT.addInitScript((t) => {
        try { localStorage.setItem('mutarjim.theme', t); localStorage.setItem('mutarjim.theme.v5', t); localStorage.setItem('mutarjim.prefs.v2', JSON.stringify({ themeMode: t })); } catch (e) {}
      }, item.theme);
      const p = await ctxT.newPage();
      await p.goto(baseUrl + item.url, { waitUntil: 'networkidle' });
      await settle(p);
      await p.screenshot({ path: path.join(OUT_DIR, `${item.name}.png`), fullPage: true });
      manifest.push({ file: `${item.name}.png`, url: item.url, theme: item.theme, viewport: '1440x900' });
      console.log('Captured', item.name);
      await ctxT.close();
    }

    // 3. Responsive matrix (Laptop, Tablet, Mobile 430 / 390 / 360)
    for (const item of RESPONSIVE) {
      const ctxR = await browser.newContext({ viewport: { width: item.width, height: item.height }, locale: 'ar-SA' });
      const p = await ctxR.newPage();
      await p.goto(baseUrl + item.url, { waitUntil: 'networkidle' });
      await settle(p);
      await p.screenshot({ path: path.join(OUT_DIR, `${item.name}.png`), fullPage: false });
      manifest.push({ file: `${item.name}.png`, url: item.url, theme: 'light', viewport: `${item.width}x${item.height}` });
      console.log('Captured', item.name);
      await ctxR.close();
    }

    // 4. Interactive states: Margin Drawer on unit.html & Mobile More Sheet on 390x844
    const ctxI1 = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ar-SA' });
    const pI1 = await ctxI1.newPage();
    await pI1.goto(baseUrl + '/unit.html?u=basics-01', { waitUntil: 'networkidle' });
    await settle(pI1);
    const marginBtn = pI1.locator('#marginOpenBtn');
    if (await marginBtn.count()) {
      await marginBtn.click();
      await pI1.waitForTimeout(260);
    }
    await pI1.screenshot({ path: path.join(OUT_DIR, '26-unit-margin-drawer-1440.png'), fullPage: false });
    manifest.push({ file: '26-unit-margin-drawer-1440.png', url: '/unit.html?u=basics-01#marginDrawer', theme: 'light', viewport: '1440x900' });
    await ctxI1.close();

    const ctxI2 = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-SA' });
    const pI2 = await ctxI2.newPage();
    await pI2.goto(baseUrl + '/index.html', { waitUntil: 'networkidle' });
    await settle(pI2);
    const moreBtn = pI2.locator('#mobMoreBtn');
    if (await moreBtn.count()) {
      await moreBtn.click();
      await pI2.waitForTimeout(260);
    }
    await pI2.screenshot({ path: path.join(OUT_DIR, '27-mobile-more-sheet-390.png'), fullPage: false });
    manifest.push({ file: '27-mobile-more-sheet-390.png', url: '/index.html#moreSheet', theme: 'light', viewport: '390x844' });
    await ctxI2.close();

    fs.writeFileSync(path.join(__dirname, 'manifest.json'), JSON.stringify({ generatedAt: new Date().toISOString(), count: manifest.length, screenshots: manifest }, null, 2));
    console.log(`Done. Saved ${manifest.length} screenshots to ${OUT_DIR}`);
  } finally {
    await browser.close();
    if (typeof srv.close === 'function') await srv.close();
    else if (srv.server && typeof srv.server.close === 'function') await new Promise((r) => srv.server.close(r));
  }
}

run().catch((err) => { console.error(err); process.exit(1); });
