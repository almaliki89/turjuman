'use strict';

const DEFAULT_ALLOWED_EXTERNAL_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);

function isAllowedExternalFontUrl(rawUrl, allowedHosts = DEFAULT_ALLOWED_EXTERNAL_HOSTS) {
  try {
    return allowedHosts.has(new URL(rawUrl).hostname.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Navigation-aware request lifecycle tracker for Playwright pages.
 *
 * Classifies net::ERR_ABORTED strictly by main-frame document epoch so only
 * cancellations belonging to a replaced/unloaded previous document are treated
 * as benign unload aborts. Active-document aborts, non-abort failures, HTTP
 * 4xx/5xx responses, console errors, and uncaught page errors still fail.
 */
function attachRequestLifecycleTracker(page, baseOrigin, opts = {}) {
  const allowedHosts = opts.allowedExternalHosts || DEFAULT_ALLOWED_EXTERNAL_HOSTS;
  const errors = [];
  const abortDiagnostics = [];
  const pendingAborts = [];
  const reqEpoch = new WeakMap();
  let committedEpoch = 0;
  let requestedEpoch = 0;
  let pendingMainFrameNav = false;

  page.on('pageerror', (err) => {
    errors.push(`pageerror: ${err.message || String(err)}`);
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!/fonts\.googleapis|fonts\.gstatic/i.test(txt)) {
        errors.push(`console.error: ${txt}`);
      }
    }
  });

  page.on('request', (req) => {
    let isMainNav = false;
    try {
      isMainNav = req.isNavigationRequest() && req.frame() === page.mainFrame();
    } catch {
      isMainNav = false;
    }
    if (isMainNav) {
      requestedEpoch += 1;
      pendingMainFrameNav = true;
      reqEpoch.set(req, requestedEpoch);
    } else {
      reqEpoch.set(req, committedEpoch);
    }
  });

  page.on('framenavigated', (frame) => {
    try {
      if (frame !== page.mainFrame()) return;
    } catch {
      return;
    }
    committedEpoch = Math.max(committedEpoch + 1, requestedEpoch);
    pendingMainFrameNav = false;

    for (let i = pendingAborts.length - 1; i >= 0; i -= 1) {
      const rec = pendingAborts[i];
      if (rec.epoch < committedEpoch) {
        abortDiagnostics.push({
          reason: 'previous-document-unload',
          fromEpoch: rec.epoch,
          replacedByEpoch: committedEpoch,
          method: rec.method,
          url: rec.url,
          errText: rec.errText
        });
        pendingAborts.splice(i, 1);
      }
    }
  });

  page.on('requestfailed', (req) => {
    const reqUrl = req.url();
    const errText = req.failure()?.errorText || 'failed';
    if (isAllowedExternalFontUrl(reqUrl, allowedHosts)) return;

    const epoch = reqEpoch.has(req) ? reqEpoch.get(req) : committedEpoch;
    let isMainNav = false;
    try {
      isMainNav = req.isNavigationRequest() && req.frame() === page.mainFrame();
    } catch {
      isMainNav = false;
    }

    if (errText === 'net::ERR_ABORTED' && !isMainNav) {
      if (epoch < committedEpoch) {
        abortDiagnostics.push({
          reason: 'unloaded-document-abort',
          fromEpoch: epoch,
          activeEpoch: committedEpoch,
          method: req.method(),
          url: reqUrl,
          errText
        });
        return;
      }
      if (pendingMainFrameNav && epoch === committedEpoch) {
        pendingAborts.push({ epoch, method: req.method(), url: reqUrl, errText });
        return;
      }
    }

    errors.push(`requestfailed: ${req.method()} ${reqUrl} (${errText}) [epoch=${epoch}, active=${committedEpoch}]`);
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
    if (!firstParty && isAllowedExternalFontUrl(u, allowedHosts)) return;
    if (firstParty) {
      errors.push(`http ${status}: ${res.request().method()} ${u}`);
    }
  });

  function flushPendingAborts() {
    for (const rec of pendingAborts.splice(0, pendingAborts.length)) {
      if (rec.epoch < committedEpoch) {
        abortDiagnostics.push({
          reason: 'unloaded-document-abort-flushed',
          fromEpoch: rec.epoch,
          activeEpoch: committedEpoch,
          method: rec.method,
          url: rec.url,
          errText: rec.errText
        });
      } else {
        errors.push(`requestfailed: ${rec.method} ${rec.url} (${rec.errText}) [active-document-abort epoch=${rec.epoch}]`);
      }
    }
    return errors;
  }

  async function verifyActiveDocumentAssets(activeUrl) {
    // Wait for fonts declared for the active document (bounded wait)
    const fontInfo = await page.evaluate(async () => {
      if (!document.fonts) return { ready: true, loadedCount: 0, families: [] };
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 2500))
        ]);
      } catch {
        /* report below */
      }
      const loaded = Array.from(document.fonts).filter((f) => f.status === 'loaded');
      const failed = Array.from(document.fonts).filter((f) => f.status === 'error').map((f) => f.family);
      return {
        ready: true,
        loadedCount: loaded.length,
        failedFamilies: failed
      };
    });

    const logoCheck = await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('img[src*="logo-mark.svg"]'));
      const rendered = imgs.map((img) => ({
        src: img.getAttribute('src') || '',
        complete: img.complete,
        naturalWidth: img.naturalWidth
      }));
      let fetchStatus = null;
      try {
        const res = await fetch('/assets/logo-mark.svg', { cache: 'no-store' });
        fetchStatus = res.status;
      } catch (e) {
        fetchStatus = `error:${e.message}`;
      }
      return { rendered, fetchStatus };
    });

    if (fontInfo.failedFamilies && fontInfo.failedFamilies.length) {
      errors.push(`active-document font error on ${activeUrl || page.url()}: ${fontInfo.failedFamilies.join(', ')}`);
    }
    if (logoCheck.fetchStatus !== 200) {
      errors.push(`active-document logo check failed (${logoCheck.fetchStatus}) on ${activeUrl || page.url()}`);
    }
    for (const img of logoCheck.rendered) {
      if (!img.complete || img.naturalWidth <= 0) {
        errors.push(`active-document logo img failed to decode: ${img.src} (complete=${img.complete}, w=${img.naturalWidth})`);
      }
    }
    return { fontInfo, logoCheck };
  }

  return {
    errors,
    abortDiagnostics,
    flushPendingAborts,
    verifyActiveDocumentAssets,
    getEpoch: () => committedEpoch
  };
}

module.exports = { attachRequestLifecycleTracker, isAllowedExternalFontUrl };
