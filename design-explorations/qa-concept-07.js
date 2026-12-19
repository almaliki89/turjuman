'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { chromium } = require('playwright');
const { resolveTestTarget } = require('../tests/test-server.js');

const OUT_DIR = path.join(__dirname, 'screenshots', 'c07');
fs.mkdirSync(OUT_DIR, { recursive: true });

const VIEWPORTS = [
  { width: 1440, height: 900, name: '1440x900' },
  { width: 1280, height: 800, name: '1280x800' },
  { width: 1024, height: 768, name: '1024x768' },
  { width: 768,  height: 1024, name: '768x1024' },
  { width: 390,  height: 844, name: '390x844' },
  { width: 360,  height: 800, name: '360x800' }
];

async function waitFonts(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(180);
}

async function checkOverflowAcrossViewports(page, label, url) {
  const results = [];
  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto(url, { waitUntil: 'networkidle' });
    await waitFonts(page);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      overflowX: document.documentElement.scrollWidth - window.innerWidth
    }));
    results.push({ vp: vp.name, ...metrics });
    assert.ok(
      metrics.overflowX <= 1,
      `[${label}] Horizontal overflow at ${vp.name}: scrollWidth=${metrics.scrollWidth} innerWidth=${metrics.innerWidth}`
    );
  }
  return results;
}

function attachMonitors(page, bucket) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') bucket.consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => bucket.pageErrors.push(String(err)));
  page.on('response', (res) => {
    if (res.status() >= 400) bucket.badResponses.push(`${res.status()} ${res.url()}`);
  });
}

async function run() {
  const target = await resolveTestTarget({ env: {}, rootDir: process.cwd() });
  const browser = await chromium.launch({ headless: true });
  const report = {
    baseUrl: target.url,
    pages: {}
  };

  try {
    // ------------------------------------------------------------------
    // 0. COMPARISON ENTRANCE
    // ------------------------------------------------------------------
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      const errs = { consoleErrors: [], pageErrors: [], badResponses: [] };
      attachMonitors(page, errs);
      const url = `${target.url}/design-explorations/concept-07-comparison.html`;

      const ov = await checkOverflowAcrossViewports(page, 'comparison', url);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: 'networkidle' });
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'comparison-desktop.png'), fullPage: true });

      const links = await page.locator('a.launch').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
      assert.deepStrictEqual(links, [
        'concept-07-language-as-matter.html',
        'concept-07-infinite-translation-space.html',
        'concept-07-translators-instrument.html'
      ], 'Comparison links mismatch');

      await page.setViewportSize({ width: 390, height: 844 });
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'comparison-mobile.png'), fullPage: true });

      assert.strictEqual(errs.consoleErrors.length, 0, 'Comparison console errors: ' + errs.consoleErrors.join('; '));
      assert.strictEqual(errs.pageErrors.length, 0, 'Comparison page errors: ' + errs.pageErrors.join('; '));
      assert.strictEqual(errs.badResponses.length, 0, 'Comparison 4xx/5xx: ' + errs.badResponses.join('; '));

      report.pages.comparison = { ok: true, viewports: ov, ...errs };
      await ctx.close();
      console.log('✓ Comparison entrance passed (6 viewports, zero errors)');
    }

    // ------------------------------------------------------------------
    // 1. EXPERIMENT A — LANGUAGE AS MATTER
    // ------------------------------------------------------------------
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      const errs = { consoleErrors: [], pageErrors: [], badResponses: [] };
      attachMonitors(page, errs);
      const url = `${target.url}/design-explorations/concept-07-language-as-matter.html`;

      const ov = await checkOverflowAcrossViewports(page, 'expA', url);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.evaluate(() => localStorage.clear());
      await page.reload({ waitUntil: 'networkidle' });
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'a-initial-desktop.png'), fullPage: false });

      // Select idiom token & split it
      await page.locator('[data-tok-id="t-break"]').click();
      await waitFonts(page);
      const splitBtn = page.locator('#toggleSplitBtn');
      assert.ok(await splitBtn.isVisible(), 'Exp A: split button should be visible for idiom');
      await splitBtn.click();
      // Switch to alternative C
      await page.locator('[data-alt-id="alt-c"]').click();
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'a-active-desktop.png'), fullPage: true });

      // Toggle dual proof comparison
      await page.locator('#toggleDualBtn').click();
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'a-comparison-desktop.png'), fullPage: true });

      // Inline edit & save proof snapshot
      await page.locator('#editCounterBtn').click();
      await page.locator('#counterEditor').fill('قرّرت اللجنة كسر الجمود عبر حوار متوازن يصون العلاقات.');
      await page.locator('#saveCounterEdit').click();
      await page.locator('#saveProofBtn').click();

      // Open drawer, add rationale & note, test reload persistence
      await page.locator('#openDrawerBtn').click();
      await page.locator('#rationaleInput').fill('توازن بين الحسم والحفاظ على القنوات المفتوحة.');
      await page.locator('#noteInput').fill('بديل تجريبي لاختبار الحاشية.');
      await page.locator('#noteForm button[type="submit"]').click();
      await page.locator('#drawerSaveProofBtn').click();
      await page.locator('#closeDrawerBtn').click();

      // Verify reload persistence & isolated namespace
      const keysA = await page.evaluate(() => Object.keys(localStorage));
      assert.ok(keysA.includes('turjuman.c07.matter.v1'), 'Exp A storage key missing');
      assert.ok(!keysA.some((k) => k.startsWith('mutarjim.')), 'Exp A polluted mutarjim.* keys');
      await page.reload({ waitUntil: 'networkidle' });
      await waitFonts(page);
      const bodyTextAfterReload = await page.textContent('#galley');
      assert.ok(bodyTextAfterReload.includes('حوار متوازن'), 'Exp A edit did not persist across reload');

      // Switch to Arabic specimen (AR -> EN)
      await page.locator('[data-sc-id="s2-unity"]').click();
      await page.locator('[data-tok-id="u-ranks"]').click();
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'a-arabic-desktop.png'), fullPage: true });

      // Mobile initial & active
      await page.setViewportSize({ width: 390, height: 844 });
      await page.locator('[data-sc-id="s1-deadlock"]').click();
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'a-mobile-initial.png'), fullPage: false });
      await page.locator('[data-tok-id="t-burn"]').click();
      await page.locator('#toggleDualBtn').click();
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'a-mobile-active.png'), fullPage: true });

      // Reset check
      await page.locator('#resetBtn').click();
      await waitFonts(page);
      const afterResetA = await page.evaluate(() => Object.keys(localStorage));
      assert.ok(!afterResetA.includes('turjuman.c07.matter.v1'), 'Exp A reset should clear storage');

      assert.strictEqual(errs.consoleErrors.length, 0, 'Exp A console errors: ' + errs.consoleErrors.join('; '));
      assert.strictEqual(errs.pageErrors.length, 0, 'Exp A page errors: ' + errs.pageErrors.join('; '));
      assert.strictEqual(errs.badResponses.length, 0, 'Exp A 4xx/5xx: ' + errs.badResponses.join('; '));

      report.pages.expA = { ok: true, viewports: ov, ...errs };
      await ctx.close();
      console.log('✓ Experiment A passed (6 viewports, flows, persistence, reset, zero errors)');
    }

    // ------------------------------------------------------------------
    // 2. EXPERIMENT B — INFINITE TRANSLATION SPACE
    // ------------------------------------------------------------------
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      const errs = { consoleErrors: [], pageErrors: [], badResponses: [] };
      attachMonitors(page, errs);
      const url = `${target.url}/design-explorations/concept-07-infinite-translation-space.html`;

      const ov = await checkOverflowAcrossViewports(page, 'expB', url);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.evaluate(() => localStorage.clear());
      await page.reload({ waitUntil: 'networkidle' });
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'b-initial-desktop.png'), fullPage: false });

      // Spawn a new branch
      await page.locator('#toggleNewBranchBtn').click();
      await page.locator('#nbTitle').fill('مسار دبلوماسي مقتضب');
      await page.locator('#nbText').fill('قررت اللجنة حلّ الأزمة دون قطيعة.');
      await page.locator('#nbX').fill('84');
      await page.locator('#nbY').fill('22');
      await page.locator('#newBranchForm button[type="submit"]').click();
      await page.locator('#zoomInBtn').click();
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'b-active-desktop.png'), fullPage: false });

      // Enable Delta Bridge comparison with alt-a
      await page.locator('#brCmpSelect').selectOption('alt-a');
      await page.locator('#brRatArea').fill('اختصار واضح ومناسب للبرقيات.');
      await page.locator('#saveDecisionBtn').click();
      await page.locator('#fitBtn').click();
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'b-comparison-desktop.png'), fullPage: true });

      // Reload & verify isolated namespace
      const keysB = await page.evaluate(() => Object.keys(localStorage));
      assert.ok(keysB.includes('turjuman.c07.space.v1'), 'Exp B storage key missing');
      assert.ok(!keysB.some((k) => k.startsWith('mutarjim.')), 'Exp B polluted mutarjim.* keys');
      await page.reload({ waitUntil: 'networkidle' });
      await waitFonts(page);
      const insText = await page.textContent('#atlasInspector');
      assert.ok(insText.includes('مسار دبلوماسي مقتضب') || (await page.textContent('#mapWorld')).includes('مسار دبلوماسي'), 'Exp B custom branch did not persist');

      // Switch to Arabic specimen (AR -> EN)
      await page.locator('[data-sc-id="s2-unity"]').click();
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'b-arabic-desktop.png'), fullPage: true });

      // Mobile initial & active
      await page.setViewportSize({ width: 390, height: 844 });
      await page.locator('[data-sc-id="s1-deadlock"]').click();
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'b-mobile-initial.png'), fullPage: false });
      await page.locator('#mobileAtlasList [data-br-id="alt-c"]').click();
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'b-mobile-active.png'), fullPage: true });

      // Reset check
      await page.locator('#resetBtn').click();
      await waitFonts(page);
      const afterResetB = await page.evaluate(() => Object.keys(localStorage));
      assert.ok(!afterResetB.includes('turjuman.c07.space.v1'), 'Exp B reset should clear storage');

      assert.strictEqual(errs.consoleErrors.length, 0, 'Exp B console errors: ' + errs.consoleErrors.join('; '));
      assert.strictEqual(errs.pageErrors.length, 0, 'Exp B page errors: ' + errs.pageErrors.join('; '));
      assert.strictEqual(errs.badResponses.length, 0, 'Exp B 4xx/5xx: ' + errs.badResponses.join('; '));

      report.pages.expB = { ok: true, viewports: ov, ...errs };
      await ctx.close();
      console.log('✓ Experiment B passed (6 viewports, flows, persistence, reset, zero errors)');
    }

    // ------------------------------------------------------------------
    // 3. EXPERIMENT C — THE TRANSLATOR'S INSTRUMENT
    // ------------------------------------------------------------------
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      const errs = { consoleErrors: [], pageErrors: [], badResponses: [] };
      attachMonitors(page, errs);
      const url = `${target.url}/design-explorations/concept-07-translators-instrument.html`;

      const ov = await checkOverflowAcrossViewports(page, 'expC', url);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.evaluate(() => localStorage.clear());
      await page.reload({ waitUntil: 'networkidle' });
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'c-initial-desktop.png'), fullPage: false });

      // Record initial coordinates, then drag the SVG reticle to top-right (high metaphor + high explicitness -> strain banner!)
      const beforeCoords = await page.textContent('#coordsReadout');
      const box = await page.locator('#reticleSvg').boundingBox();
      await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.82, box.y + box.height * 0.2, { steps: 6 });
      await page.mouse.up();
      await page.locator('[data-vernier="pragmatic"][data-val="100"]').click();
      await page.locator('[data-tok-id="t-burn"]').click();
      await waitFonts(page);
      const afterCoords = await page.textContent('#coordsReadout');
      assert.notStrictEqual(beforeCoords, afterCoords, 'Exp C reticle drag did not update coords');
      await page.screenshot({ path: path.join(OUT_DIR, 'c-active-desktop.png'), fullPage: false });

      // Save Calibration Snapshot 1
      await page.locator('#snapNoteInput').fill('ضبط مجازي متوتّر');
      await page.locator('#btnSaveSnap').click();

      // Switch comparison dropdown to alt-a vs alt-c
      await page.locator('#cmpLeft').selectOption('alt-a');
      await page.locator('#cmpRight').selectOption('alt-c');
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'c-comparison-desktop.png'), fullPage: true });

      // Edit inline & save Snapshot 2
      await page.locator('#btnToggleEdit').click();
      await page.locator('#editTextarea').fill('قرّرت اللجنة كسر الجمود من دون إحراق جسور التفاهم.');
      await page.locator('#btnSaveEdit').click();
      await page.locator('#snapNoteInput').fill('نسخة هجينة محرّرة');
      await page.locator('#btnSaveSnap').click();

      // Open drawer, compare 2 snapshots, add rationale + note, restore snap 1
      await page.locator('#btnOpenLog').click();
      await page.locator('#rationaleInput').fill('اختبار حفظ واستعادة الشُعيرة والمَساطر.');
      await page.locator('#newNoteInput').fill('حاشية على المعايرة البصرية.');
      await page.locator('#btnAddNote').click();
      const cmpBtns = page.locator('[data-cmp-snap]');
      await cmpBtns.nth(0).click();
      await cmpBtns.nth(1).click();
      await waitFonts(page);
      assert.ok((await page.textContent('#revCompareArea')).includes('مسافة معجمية'), 'Exp C snapshot comparison missing');

      // Verify reload persistence & isolated namespace
      const keysC = await page.evaluate(() => Object.keys(localStorage));
      assert.ok(keysC.includes('turjuman.c07.instrument.v1'), 'Exp C storage key missing');
      assert.ok(!keysC.some((k) => k.startsWith('mutarjim.')), 'Exp C polluted mutarjim.* keys');
      await page.reload({ waitUntil: 'networkidle' });
      await waitFonts(page);
      assert.strictEqual(await page.textContent('#snapCount'), '2', 'Exp C snapshots did not persist');

      // Switch to Arabic specimen (AR -> EN)
      await page.locator('#btnScen2').click();
      await page.locator('[data-tok-id="u-ranks"]').click();
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'c-arabic-desktop.png'), fullPage: true });

      // Mobile initial & active
      await page.setViewportSize({ width: 390, height: 844 });
      await page.locator('#btnScen1').click();
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'c-mobile-initial.png'), fullPage: false });
      await page.locator('[data-vernier="formality"][data-val="100"]').click();
      await page.locator('[data-tok-id="t-break"]').click();
      await waitFonts(page);
      await page.screenshot({ path: path.join(OUT_DIR, 'c-mobile-active.png'), fullPage: true });

      // Reset check
      await page.locator('#btnReset').click();
      await waitFonts(page);
      const afterResetC = await page.evaluate(() => Object.keys(localStorage));
      assert.ok(!afterResetC.includes('turjuman.c07.instrument.v1'), 'Exp C reset should clear storage');

      assert.strictEqual(errs.consoleErrors.length, 0, 'Exp C console errors: ' + errs.consoleErrors.join('; '));
      assert.strictEqual(errs.pageErrors.length, 0, 'Exp C page errors: ' + errs.pageErrors.join('; '));
      assert.strictEqual(errs.badResponses.length, 0, 'Exp C 4xx/5xx: ' + errs.badResponses.join('; '));

      report.pages.expC = { ok: true, viewports: ov, ...errs };
      await ctx.close();
      console.log('✓ Experiment C passed (6 viewports, drag reticle, verniers, snapshots, reset, zero errors)');
    }

    fs.writeFileSync(path.join(OUT_DIR, 'qa-report.json'), JSON.stringify(report, null, 2));
    console.log('\nALL CONCEPT 07 QA CHECKS PASSED!');
  } finally {
    await browser.close();
    if (target.srv) await new Promise((r) => target.srv.close(r));
  }
}

run().catch((err) => {
  console.error('QA FAILED:', err);
  process.exit(1);
});
