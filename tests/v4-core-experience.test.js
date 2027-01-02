'use strict';

const fs = require('node:fs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { startEphemeralTestServer } = require('./test-server');
const { attachRequestLifecycleTracker } = require('./request-tracker');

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

async function openTrackedPage(browser, baseUrl, viewport = { width: 1440, height: 900 }) {
  const baseOrigin = new URL(baseUrl).origin;
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const tracker = attachRequestLifecycleTracker(page, baseOrigin);
  return { context, page, tracker, errors: tracker.errors };
}

test('V4 Core Experience: Book Detail 6 completion states, interactions, 4 bilingual modes, 5 phases, Translation Studio persistence, mobile & request tracker', async (t) => {
  const srv = await startEphemeralTestServer();
  const baseUrl = srv.baseUrl || srv.url;
  let browser;

  try {
    browser = await chromium.launch({ headless: true, executablePath: resolveExecPath() });

    await t.test('Book Detail handles all 6 completion and availability states without false continuation CTAs', async () => {
      const { context, page, tracker, errors } = await openTrackedPage(browser, baseUrl);
      try {
        // Use a real curriculum book (legalterms: 26 ready units) for fresh, partial, in-progress, and completed
        await page.goto(`${baseUrl}/book.html?b=legalterms`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#bookHero[data-book-state]');
        const meta = await page.evaluate(() => {
          const b = window.BOOKS.find((x) => x.id === 'legalterms');
          const units = b.parts.flatMap((p, pi) =>
            p.units.filter((u) => typeof u === 'object').map((u) => ({ id: u.id, title: u.title, pi }))
          );
          return { units, partsCount: b.parts.length };
        });
        assert.ok(meta.units.length >= 4);

        // Case A: Fresh profile
        const fresh = await page.evaluate(() => ({
          state: document.getElementById('bookHero').getAttribute('data-book-state'),
          ctaText: (document.querySelector('.bd-primary-cta')?.textContent || '').trim(),
          ctaHref: document.querySelector('.bd-primary-cta')?.getAttribute('href') || '',
          activeLinkCount: document.querySelectorAll('#chapterNav .chapter-link.is-active').length,
          ariaCurrentCount: document.querySelectorAll('#chapterNav .chapter-link[aria-current="location"]').length
        }));
        assert.equal(fresh.state, 'fresh');
        assert.ok(fresh.ctaText.includes('ابدأ القراءة'), `Fresh CTA must start reading, got: ${fresh.ctaText}`);
        assert.equal(fresh.ctaHref, `unit.html?u=${meta.units[0].id}`);
        assert.equal(fresh.activeLinkCount, 1);
        assert.equal(fresh.ariaCurrentCount, 1);

        // Case B: Partially completed (unit 0 done, none started) -> points to unit 1
        await page.evaluate((u0) => {
          localStorage.setItem('mutarjim.quizResults', JSON.stringify({
            [u0]: { score: 4, answered: 4, total: 4, at: '2026-01-01T10:00:00.000Z' }
          }));
        }, meta.units[0].id);
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#bookHero[data-book-state="partial"]');
        const partial = await page.evaluate(() => ({
          ctaText: (document.querySelector('.bd-primary-cta')?.textContent || '').trim(),
          ctaHref: document.querySelector('.bd-primary-cta')?.getAttribute('href') || '',
          activeChapterIdx: document.querySelector('#chapterNav .chapter-link.is-active')?.getAttribute('data-chapter-idx')
        }));
        assert.ok(partial.ctaText.includes('تابع الدراسة'));
        assert.equal(partial.ctaHref, `unit.html?u=${meta.units[1].id}`);
        assert.equal(Number(partial.activeChapterIdx), meta.units[1].pi);

        // Case C: In-progress lesson (unit 3 visited more recently than unit 1) -> prefers unit 3
        await page.evaluate(({ u0, u2, u3 }) => {
          localStorage.setItem('mutarjim.quizResults', JSON.stringify({
            [u0]: { score: 4, answered: 4, total: 4, at: '2026-01-01T10:00:00.000Z' }
          }));
          localStorage.setItem('mutarjim.visits', JSON.stringify({
            [u2]: '2026-01-02T09:00:00.000Z',
            [u3]: '2026-01-03T12:00:00.000Z'
          }));
        }, { u0: meta.units[0].id, u2: meta.units[2].id, u3: meta.units[3].id });
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#bookHero[data-book-state="in-progress"]');
        const inProg = await page.evaluate(() => ({
          ctaText: (document.querySelector('.bd-primary-cta')?.textContent || '').trim(),
          ctaHref: document.querySelector('.bd-primary-cta')?.getAttribute('href') || '',
          activeChapterIdx: document.querySelector('#chapterNav .chapter-link.is-active')?.getAttribute('data-chapter-idx'),
          nextTag: (document.querySelector('.unit-row.is-next .unit-state-tag')?.textContent || '').trim()
        }));
        assert.ok(inProg.ctaText.includes('تابع الدراسة'));
        assert.equal(inProg.ctaHref, `unit.html?u=${meta.units[3].id}`);
        assert.equal(Number(inProg.activeChapterIdx), meta.units[3].pi);
        assert.equal(inProg.nextTag, 'تابع من هنا');

        // Case D: Fully completed book -> NO false continuation, NO active chapter 0, offers review + other book
        await page.evaluate((units) => {
          const quiz = {};
          units.forEach((u) => {
            quiz[u.id] = { score: 4, answered: 4, total: 4, at: '2026-01-04T12:00:00.000Z' };
          });
          localStorage.setItem('mutarjim.quizResults', JSON.stringify(quiz));
        }, meta.units);
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#bookHero[data-book-state="completed"]');
        const completed = await page.evaluate(() => ({
          ctaText: (document.querySelector('.bd-primary-cta')?.textContent || '').trim(),
          noteText: (document.querySelector('.bd-state-note.is-completed')?.textContent || '').trim(),
          secondaryHref: Array.from(document.querySelectorAll('.bd-cta-row a')).map((a) => a.getAttribute('href') || ''),
          activeChapterCount: document.querySelectorAll('#chapterNav .chapter-link.is-active').length,
          ariaCurrentCount: document.querySelectorAll('#chapterNav .chapter-link[aria-current="location"]').length,
          nextRowCount: document.querySelectorAll('.unit-row.is-next').length,
          currentChBadgeCount: Array.from(document.querySelectorAll('.bd-ch-status')).filter((el) => el.textContent.includes('الفصل الحالي')).length
        }));
        assert.equal(completed.ctaText.includes('تابع الدراسة'), false, 'Completed book must NOT show false continuation CTA');
        assert.ok(completed.ctaText.includes('مراجعة'), 'Completed book CTA must clearly label review');
        assert.ok(completed.noteText.includes('أكملت جميع الوحدات المتاحة'));
        assert.ok(completed.secondaryHref.some((h) => h.startsWith('book.html?b=') && h !== 'book.html?b=legalterms'), 'Completed book should link to another unfinished book');
        assert.equal(completed.activeChapterCount, 0, 'Completed book must NOT mark chapter 0 active');
        assert.equal(completed.ariaCurrentCount, 0, 'Completed book must NOT set aria-current on chapter 0');
        assert.equal(completed.nextRowCount, 0, 'Completed book must NOT highlight any unit as next');
        assert.equal(completed.currentChBadgeCount, 0, 'Completed book must NOT badge any chapter as current');

        // Cases E & F (empty, planned-only, and completed-with-planned) using fixture route interception of manifest.js
        // only on an isolated sub-page (production data/manifest.js remains completely untouched!)
        const fixtureCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
        const fPage = await fixtureCtx.newPage();
        await fPage.route('**/data/manifest.js', (route) => {
          route.fulfill({
            contentType: 'application/javascript; charset=utf-8',
            body: `window.BOOKS = [
              { id: 'fx-empty', title: 'مرجع فارغ تجريبي', en: 'Empty Fixture', domain: 'ترجمة', parts: [{ title: 'فصل أول', units: [] }] },
              { id: 'fx-planned', title: 'مرجع مخطط فقط', en: 'Planned Fixture', domain: 'ترجمة', parts: [{ title: 'فصل التخطيط', units: ['وحدة مخططة ١', 'وحدة مخططة ٢'] }] },
              { id: 'fx-mixed', title: 'مرجع مكتمل مع مخطط', en: 'Mixed Fixture', domain: 'ترجمة', parts: [
                { title: 'فصل جاهز', units: [{ id: 'fx-u1', title: 'وحدة جاهزة وحيدة' }] },
                { title: 'فصل قادم', units: ['وحدة قادمة'] }
              ]}
            ];`
          });
        });

        try {
          // Case E: empty book
          await fPage.goto(`${baseUrl}/book.html?b=fx-empty`, { waitUntil: 'domcontentloaded' });
          await fPage.waitForSelector('#bookHero[data-book-state="empty"]');
          assert.equal(await fPage.locator('.bd-primary-cta').getAttribute('href'), 'library.html');
          assert.equal(await fPage.locator('.unit-row').count(), 0);

          // Planned-only book
          await fPage.goto(`${baseUrl}/book.html?b=fx-planned`, { waitUntil: 'domcontentloaded' });
          await fPage.waitForSelector('#bookHero[data-book-state="planned-only"]');
          assert.equal(await fPage.locator('.bd-primary-cta').getAttribute('href'), 'library.html');
          assert.equal(await fPage.locator('a.unit-row').count(), 0, 'Planned units must never render clickable unit links');
          assert.equal(await fPage.locator('.unit-row.is-planned').count(), 2);

          // Case F: completed-with-planned
          await fPage.evaluate(() => {
            localStorage.setItem('mutarjim.quizResults', JSON.stringify({
              'fx-u1': { score: 4, answered: 4, total: 4, at: '2026-01-05T10:00:00.000Z' }
            }));
          });
          await fPage.goto(`${baseUrl}/book.html?b=fx-mixed`, { waitUntil: 'domcontentloaded' });
          await fPage.waitForSelector('#bookHero[data-book-state="completed-with-planned"]');
          const mixedNote = (await fPage.locator('.bd-state-note.is-completed').textContent()) || '';
          assert.ok(mixedNote.includes('أكملت جميع الوحدات المتاحة'));
          assert.ok(mixedNote.includes('قيد الإعداد'));
          assert.equal(await fPage.locator('#chapterNav .chapter-link.is-active').count(), 0);
          assert.equal((await fPage.locator('.bd-primary-cta').textContent()).includes('تابع الدراسة'), false);
        } finally {
          await fixtureCtx.close();
        }

        tracker.flushPendingAborts();
        assert.deepEqual(errors, [], `Book completion fixture errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await t.test('Book Detail interactions: expand/collapse, search auto-expand, combined status filters, ARIA pressed & citation copy', async () => {
      const { context, page, tracker, errors } = await openTrackedPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/book.html?b=basics`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#bookStatusFilter');

        // Initial aria-pressed states
        const initPressed = await page.locator('#bookStatusFilter .bd-ftab').evaluateAll((btns) =>
          btns.map((b) => ({ filter: b.dataset.bfilter, pressed: b.getAttribute('aria-pressed') }))
        );
        assert.deepEqual(initPressed, [
          { filter: 'all', pressed: 'true' },
          { filter: 'started', pressed: 'false' },
          { filter: 'done', pressed: 'false' },
          { filter: 'new', pressed: 'false' }
        ]);

        // Collapse all, then verify clicking a collapsed chapter in rail expands it
        await page.click('#bdCollapseAllBtn');
        assert.equal(await page.locator('.bd-chapter-acc[open]').count(), 0);
        await page.click('#chapterNav .chapter-link[data-chapter-idx="3"]');
        assert.equal(await page.locator('#part-3').evaluate((el) => el.open), true);

        // Expand all
        await page.click('#bdExpandAllBtn');
        const totalAcc = await page.locator('.bd-chapter-acc').count();
        assert.equal(await page.locator('.bd-chapter-acc[open]').count(), totalAcc);

        // Collapse all then search for a unit inside a collapsed chapter -> auto-expands matching chapter and hides empty ones
        await page.click('#bdCollapseAllBtn');
        const sampleSearch = await page.evaluate(() => {
          const b = window.BOOKS.find((x) => x.id === 'basics');
          const part = b.parts[2];
          return { chTitle: part.title, unitTitle: part.units[0].title };
        });
        await page.fill('#bookUnitFilter', sampleSearch.unitTitle);
        assert.equal(await page.locator('#part-2').evaluate((el) => el.hidden), false);
        assert.equal(await page.locator('#part-2').evaluate((el) => el.open), true);
        assert.equal(await page.locator('#part-0').evaluate((el) => el.hidden), true);

        // Search by chapter title
        await page.fill('#bookUnitFilter', sampleSearch.chTitle);
        assert.equal(await page.locator('#part-2').evaluate((el) => el.hidden), false);
        assert.equal(await page.locator('#part-2').evaluate((el) => el.open), true);

        // Combined filter: search + 'done' when nothing is done -> empty state visible
        await page.click('#bookStatusFilter [data-bfilter="done"]');
        assert.equal(await page.locator('#bookStatusFilter [data-bfilter="done"]').getAttribute('aria-pressed'), 'true');
        assert.equal(await page.locator('#bookFilterEmpty').evaluate((el) => el.hidden), false);
        assert.equal(await page.locator('#bookFilterEmpty').getAttribute('role'), 'status');

        // Copy citation button updates feedback
        await page.click('#copyCitationBtn');
        await page.waitForSelector('#copyCitationMsg:not([hidden])');
        assert.ok(((await page.locator('#copyCitationMsg').textContent()) || '').includes('أساسيات الترجمة'));

        tracker.flushPendingAborts();
        assert.deepEqual(errors, [], `Book interaction errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await t.test('Reading Studio 4 bilingual modes synchronize with prefs, compact toolbar, reload, and navigation', async () => {
      const { context, page, tracker, errors } = await openTrackedPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('[data-bilingual-mode="parallel"]');

        // Parallel mode -> 2-column grid + synced aria-pressed + toolbar label
        await page.click('[data-bilingual-mode="parallel"]');
        await page.waitForFunction(() => document.documentElement.getAttribute('data-bilingual') === 'parallel');
        const parallelCheck = await page.evaluate(() => ({
          attr: document.documentElement.getAttribute('data-bilingual'),
          pref: PF.prefs().bilingualLayout,
          pressed: document.querySelector('[data-bilingual-mode="parallel"]').getAttribute('aria-pressed'),
          toolbarLabel: document.getElementById('unitBilingualBtn').textContent,
          cols: getComputedStyle(document.querySelector('#stage .ex .ex-row')).gridTemplateColumns.split(' ').length,
          enDir: document.querySelector('#stage .ex .ex-en').getAttribute('dir')
        }));
        assert.equal(parallelCheck.attr, 'parallel');
        assert.equal(parallelCheck.pref, 'parallel');
        assert.equal(parallelCheck.pressed, 'true');
        assert.ok(parallelCheck.toolbarLabel.includes('متوازي'));
        assert.equal(parallelCheck.cols, 2, 'Parallel mode must render 2 columns at 1440px');
        assert.equal(parallelCheck.enDir, 'ltr');

        // Source focus mode -> target rows dimmed while English stays readable
        await page.click('[data-bilingual-mode="source"]');
        await page.waitForFunction(() => document.documentElement.getAttribute('data-bilingual') === 'source');
        await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('#stage .ex .ex-row')).opacity) < 0.5);
        const sourceOpacity = await page.evaluate(() => Number(getComputedStyle(document.querySelector('#stage .ex .ex-row')).opacity));
        assert.ok(sourceOpacity < 0.5, `Source mode should dim target rows initially, got ${sourceOpacity}`);
        assert.ok((await page.locator('#unitBilingualBtn').textContent()).includes('المصدر'));

        // Target focus mode -> source dimmed while Arabic stays full opacity
        await page.click('[data-bilingual-mode="target"]');
        await page.waitForFunction(() => document.documentElement.getAttribute('data-bilingual') === 'target');
        await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('#stage .ex .rs-ex-source')).opacity) < 0.6);
        await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('#stage .ex .ex-row')).opacity) > 0.95);
        const targetCheck = await page.evaluate(() => ({
          srcOpacity: Number(getComputedStyle(document.querySelector('#stage .ex .rs-ex-source')).opacity),
          rowOpacity: Number(getComputedStyle(document.querySelector('#stage .ex .ex-row')).opacity),
          toolbar: document.getElementById('unitBilingualBtn').textContent
        }));
        assert.ok(targetCheck.srcOpacity < 0.6, `Target mode should soften English source initially, got ${targetCheck.srcOpacity}`);
        assert.equal(targetCheck.rowOpacity, 1);
        assert.ok(targetCheck.toolbar.includes('الترجمة'));

        // Reload persistence + navigate away and return persistence
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector('[data-bilingual-mode="target"]');
        assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-bilingual')), 'target');
        assert.equal(await page.locator('[data-bilingual-mode="target"]').getAttribute('aria-pressed'), 'true');

        await page.goto(`${baseUrl}/book.html?b=basics`, { waitUntil: 'domcontentloaded' });
        await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('[data-bilingual-mode="target"]');
        assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-bilingual')), 'target');

        // Compact toolbar toggle switches to parallel
        await page.click('#unitBilingualBtn');
        await page.waitForFunction(() => document.documentElement.getAttribute('data-bilingual') === 'parallel');
        assert.equal(await page.locator('[data-bilingual-mode="parallel"]').getAttribute('aria-pressed'), 'true');

        // Back to stacked
        await page.click('[data-bilingual-mode="stacked"]');
        await page.waitForFunction(() => document.documentElement.getAttribute('data-bilingual') === 'stacked');
        assert.equal(await page.locator('[data-bilingual-mode="stacked"]').getAttribute('aria-pressed'), 'true');

        tracker.flushPendingAborts();
        assert.deepEqual(errors, [], `Bilingual mode errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await t.test('Reading Studio 5 phases, Alt+1..5 shortcuts (ignoring inputs), transitions & draft/annotation safety', async () => {
      const { context, page, tracker, errors } = await openTrackedPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('.lesson-plan a[data-phase]');

        // All 5 phases exist and link correctly
        assert.equal(await page.locator('.rs-phase').count(), 5);
        const phaseHrefs = await page.locator('.lesson-plan a[data-phase]').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
        assert.deepEqual(phaseHrefs, ['#p1', '#p2', '#p3', '#p4', '#p5']);

        // Save a bookmark, annotation, and translation draft BEFORE jumping phases
        await page.click('.sec-bm-btn >> nth=0');
        await page.fill('#studioEditorTa', 'مسودة اختبارية لا تُمحى عند التنقل');
        await page.waitForTimeout(80);

        // Next-phase link from P1 -> P2 and back-to-source link in P2
        await page.click('#p1 .rs-phase-next a');
        assert.equal(await page.locator('#p2 .rs-back-ref').getAttribute('href'), '#sec-1');
        assert.equal(await page.locator('.lesson-plan a[data-phase="p2"]').getAttribute('aria-current'), 'location');

        // Alt+4 navigates deterministically, without allowing a queued observer
        // entry from the previous scroll to clear the selected phase.
        await page.keyboard.press('Alt+4');
        await page.waitForFunction(() =>
          document.querySelector('.lesson-plan a[data-phase="p4"]')?.getAttribute('aria-current') === 'location'
        );
        const p4Position = await page.locator('#p4').evaluate((el) => ({
          top: el.getBoundingClientRect().top,
          scrollY: window.scrollY
        }));
        assert.ok(p4Position.scrollY > 0, 'Alt+4 must scroll the requested phase into view');
        assert.ok(p4Position.top < 120, 'Alt+4 must align the requested phase instead of leaving an older scroll active');

        // Typing Alt+2 while focused inside textarea MUST NOT switch phase away from p4
        await page.focus('#studioEditorTa');
        await page.keyboard.press('Alt+2');
        await page.waitForTimeout(80);
        assert.equal(await page.locator('.lesson-plan a[data-phase="p4"]').getAttribute('aria-current'), 'location');

        // Confirm draft and bookmark survive phase navigation & mode changes
        await page.click('[data-bilingual-mode="parallel"]');
        await page.waitForTimeout(60);
        assert.equal(await page.inputValue('#studioEditorTa'), 'مسودة اختبارية لا تُمحى عند التنقل');
        assert.equal(await page.evaluate(() => PF.bookmarks('basics-01').length), 1);

        // Translation Studio: counts, LTR toggle, notes, insight tabs, glossary match insertion, revision create/restore/delete, reload
        await page.evaluate(() => {
          PF.addTerm({ en: 'translation', ar: 'الترجمة الدقيقة', note: 'مصطلح تأسيسي', unitId: 'basics-01', bookId: 'basics' });
        });
        await page.click('#studioDirBtn');
        assert.equal(await page.locator('#studioEditorTa').getAttribute('dir'), 'ltr');
        await page.click('#studioDirBtn');
        assert.equal(await page.locator('#studioEditorTa').getAttribute('dir'), 'rtl');

        assert.ok(((await page.locator('#studioCounts').textContent()) || '').includes('كلمة'));
        await page.fill('#studioNotesTa', 'ملاحظة أسلوبية اختبارية');
        await page.click('[data-ins="grammar"]');
        assert.equal(await page.locator('[data-ins="grammar"]').getAttribute('aria-selected'), 'true');

        await page.fill('#studioRationaleInput', 'تبرير الإصدار الأول');
        await page.click('#studioSaveRevBtn');
        await page.waitForSelector('.tr-evo-item');
        assert.equal(await page.evaluate(() => PF.studioRevisions('basics-01', 0).length), 1);

        // Reload restores draft and revision
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#studioEditorTa');
        assert.equal(await page.inputValue('#studioEditorTa'), 'مسودة اختبارية لا تُمحى عند التنقل');
        assert.equal(await page.inputValue('#studioNotesTa'), 'ملاحظة أسلوبية اختبارية');
        assert.equal(await page.locator('.tr-evo-item').count(), 1);

        // Revision restore + delete
        await page.fill('#studioEditorTa', 'نص معدّل مؤقت');
        await page.click('.tr-evo-item [data-rev-restore]');
        assert.equal(await page.inputValue('#studioEditorTa'), 'مسودة اختبارية لا تُمحى عند التنقل');
        await page.click('.tr-evo-item [data-rev-del]');
        assert.equal(await page.evaluate(() => PF.studioRevisions('basics-01', 0).length), 0);

        // Phase 5 review & cards self-test toggle
        await page.click('#cardsSelfTestBtn');
        assert.equal(await page.locator('#cardsSelfTestBtn').getAttribute('aria-pressed'), 'true');

        tracker.flushPendingAborts();
        assert.deepEqual(errors, [], `Reading Studio journey errors: ${errors.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    await t.test('Mobile dedicated Reading Studio (360, 390, 430) & themes: unclipped 5-phase nav, tools disclosure, parallel stack, zero overflow', async () => {
      const mobileVps = [
        { width: 360, height: 800 },
        { width: 390, height: 844 },
        { width: 430, height: 932 }
      ];
      for (const vp of mobileVps) {
        for (const theme of ['light', 'dark', 'reading']) {
          const { context, page, tracker, errors } = await openTrackedPage(browser, baseUrl, vp);
          try {
            await page.addInitScript((t) => {
              localStorage.setItem('mutarjim.theme', t);
              localStorage.setItem('mutarjim.theme.v5', t);
              localStorage.setItem('mutarjim.prefs.v2', JSON.stringify({ themeMode: t }));
            }, theme);
            await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
            await page.waitForSelector('#unitToolsDisclosure');

            const m = await page.evaluate(() => {
              const disc = document.getElementById('unitToolsDisclosure');
              const phases = Array.from(document.querySelectorAll('.rs-rail .lesson-plan li a'));
              const outOfBounds = phases.filter((el) => {
                const r = el.getBoundingClientRect();
                return r.left < -1 || r.right > window.innerWidth + 1;
              }).length;
              return {
                theme: document.documentElement.getAttribute('data-theme'),
                discOpen: disc.open,
                phaseCount: phases.length,
                outOfBounds,
                overflow: document.documentElement.scrollWidth > window.innerWidth + 1
              };
            });
            assert.equal(m.theme, theme);
            assert.equal(m.discOpen, false, `${vp.width} (${theme}): tools disclosure must start collapsed`);
            assert.equal(m.phaseCount, 5);
            assert.equal(m.outOfBounds, 0, `${vp.width} (${theme}): all 5 phases must fit without clipping`);
            assert.equal(m.overflow, false, `${vp.width} (${theme}): zero horizontal overflow`);

            if (theme === 'light') {
              // Switch to parallel mode on mobile and verify single-column readable stacking
              await page.click('[data-bilingual-mode="parallel"]');
              await page.waitForFunction(() => document.documentElement.getAttribute('data-bilingual') === 'parallel');
              const pCols = await page.evaluate(() => ({
                cols: getComputedStyle(document.querySelector('#stage .ex .ex-row')).gridTemplateColumns.split(' ').length,
                overflow: document.documentElement.scrollWidth > window.innerWidth + 1
              }));
              assert.equal(pCols.cols, 1, `${vp.width}: parallel mode must stack cleanly on mobile`);
              assert.equal(pCols.overflow, false);
            }

            tracker.flushPendingAborts();
            assert.deepEqual(errors, [], `Mobile ${vp.width} ${theme} errors: ${errors.join('; ')}`);
          } finally {
            await context.close();
          }
        }
      }
    });

    await t.test('Request lifecycle tracker distinguishes unloaded-document aborts from real active-document failures', async () => {
      const { context, page, tracker } = await openTrackedPage(browser, baseUrl);
      try {
        await page.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('img[src*="logo-mark.svg"], svg');

        // 1. Verify active-document logo and fonts succeed cleanly
        await tracker.verifyActiveDocumentAssets('/index.html');
        assert.deepEqual(tracker.errors, [], 'Valid active-document logo & fonts must pass');

        // 2. Active-document 404 on missing SVG must FAIL loudly
        await page.evaluate(() => fetch('/assets/definitely-missing-logo-check.svg').catch(() => {}));
        await page.waitForTimeout(120);
        assert.ok(tracker.errors.some((e) => e.includes('404') && e.includes('definitely-missing-logo-check.svg')), 'Missing active-document SVG must fail');

        // 3. Active-document aborted fetch (no navigation replacing document!) must FAIL loudly
        tracker.errors.length = 0;
        await page.evaluate(() => {
          const ac = new AbortController();
          const p = fetch('/assets/logo-mark.svg', { signal: ac.signal }).catch(() => {});
          ac.abort();
          return p;
        });
        await page.waitForTimeout(120);
        tracker.flushPendingAborts();
        assert.ok(tracker.errors.some((e) => e.includes('requestfailed') && e.includes('ERR_ABORTED')), 'Active-document abort without navigation must fail');

        // 4. Simulate previous-document unloaded abort across real navigation: must NOT enter errors
        tracker.errors.length = 0;
        await page.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded' });
        await page.evaluate(() => {
          // Trigger an in-flight logo request right before replacing the document
          fetch('/assets/logo-mark.svg?slow=unload-check').catch(() => {});
        });
        await page.goto(`${baseUrl}/unit.html?u=basics-01`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#unitMarginBtn');
        await tracker.verifyActiveDocumentAssets('/unit.html?u=basics-01');
        tracker.flushPendingAborts();
        assert.deepEqual(tracker.errors, [], `Previous-document unload abort must not fail active page: ${tracker.errors.join('; ')}`);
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
