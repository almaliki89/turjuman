/**
 * TURJUMAN V5 — Lazy Loader for the 3D Living Manuscript
 * Keeps initial dashboard parse zero-cost: dynamically imports Three.js
 * and the procedural codex only when WebGL is supported, 3D is enabled,
 * focus mode is off, and the stage enters view or the browser goes idle.
 */
const STAGE_ID = 'livingBookStage';
const FALLBACK_ID = 'livingBookFallback';
const TOGGLE_BTN_ID = 'bookToggleBtn';
const FLIP_BTN_ID = 'bookFlipBtn';

let loading = false;
let controller = null;
let adapterMod = null;
let lastDailyPayload = null;

function is3dEnabled() {
  return document.documentElement.getAttribute('data-3d') !== 'off';
}

function isFocusMode() {
  return document.documentElement.classList.contains('focus-mode');
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return true;
  } catch {
    return false;
  }
}

function showFallback() {
  const stage = document.getElementById(STAGE_ID);
  const fallback = document.getElementById(FALLBACK_ID);
  if (stage) stage.classList.add('is-fallback');
  if (fallback) fallback.hidden = false;
}

function hideFallback() {
  const stage = document.getElementById(STAGE_ID);
  const fallback = document.getElementById(FALLBACK_ID);
  if (stage) stage.classList.remove('is-fallback');
  if (fallback) fallback.hidden = true;
}

function pushCurriculumSpreads() {
  if (!controller || !adapterMod || typeof controller.updateSpreads !== 'function') return;
  try {
    const built = adapterMod.buildManuscriptSpreads({ dailyPayload: lastDailyPayload });
    controller.updateSpreads(built.spreads, { contentMode: built.contentMode });
  } catch { /* keep existing spreads safe */ }
}

let pendingAction = null;

async function mount3DBook(triggerAction) {
  if (controller) {
    if (triggerAction === 'toggle') controller.toggleOpen();
    if (triggerAction === 'flip') controller.turnNext();
    return controller;
  }
  if (triggerAction) pendingAction = triggerAction;
  if (loading) return null;

  const stage = document.getElementById(STAGE_ID);
  if (!stage) return null;

  if (!is3dEnabled() || isFocusMode() || !hasWebGL()) {
    showFallback();
    return null;
  }

  loading = true;
  try {
    const [mod, adapter] = await Promise.all([
      import('./living-book.js'),
      import('./manuscript-adapter.js').catch(() => null)
    ]);
    adapterMod = adapter;
    if (!is3dEnabled() || isFocusMode()) {
      showFallback();
      return null;
    }
    hideFallback();
    controller = mod.createLivingBookController();
    window.TURJUMAN_BOOK = controller;
    pushCurriculumSpreads();
    const actionToRun = pendingAction;
    pendingAction = null;
    if (controller && actionToRun === 'toggle') controller.toggleOpen();
    if (controller && actionToRun === 'flip') controller.turnNext();
    return controller;
  } catch {
    showFallback();
    return null;
  } finally {
    loading = false;
  }
}

function initLoader() {
  const stage = document.getElementById(STAGE_ID);
  if (!stage) return;

  if (!is3dEnabled() || !hasWebGL()) {
    showFallback();
    return;
  }

  // Trigger immediately if user interacts before idle load finishes
  const onEarlyToggle = () => { if (!controller) mount3DBook('toggle'); };
  const onEarlyFlip = () => { if (!controller) mount3DBook('flip'); };
  const onEarlyHover = () => { if (!controller) mount3DBook(); };

  const toggleBtn = document.getElementById(TOGGLE_BTN_ID);
  const flipBtn = document.getElementById(FLIP_BTN_ID);
  if (toggleBtn) toggleBtn.addEventListener('click', onEarlyToggle, { once: true });
  if (flipBtn) flipBtn.addEventListener('click', onEarlyFlip, { once: true });
  stage.addEventListener('pointerenter', onEarlyHover, { once: true, passive: true });

  // Lazy mount when hero stage is visible & main thread yields
  const schedule = () => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => mount3DBook(), { timeout: 600 });
    } else {
      window.setTimeout(() => mount3DBook(), 80);
    }
  };

  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        schedule();
      }
    }, { rootMargin: '80px' });
    io.observe(stage);
  } else {
    schedule();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLoader, { once: true });
} else {
  initLoader();
}

window.addEventListener('turjuman:daily-loaded', (e) => {
  if (e && e.detail && e.detail.unitMeta && e.detail.item) {
    lastDailyPayload = {
      unitMeta: e.detail.unitMeta,
      item: e.detail.item,
      revealed: Boolean(e.detail.revealed)
    };
    pushCurriculumSpreads();
  }
});

window.addEventListener('turjuman:daily-revealed', (e) => {
  if (lastDailyPayload) {
    lastDailyPayload = {
      ...lastDailyPayload,
      revealed: Boolean(e && e.detail ? e.detail.revealed : true)
    };
    pushCurriculumSpreads();
  }
});

window.addEventListener('turjuman:prefs', () => {
  if (!is3dEnabled()) {
    if (controller) {
      controller.destroy();
      controller = null;
      window.TURJUMAN_BOOK = null;
    }
    showFallback();
  } else if (!controller) {
    mount3DBook();
  } else {
    pushCurriculumSpreads();
  }
});
