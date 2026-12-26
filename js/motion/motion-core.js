/* ==========================================================================
   TURJUMAN OMEGA — Unified Motion & Experience Foundation (motion-core.js)
   Vanilla JS, zero-dependency, RTL-aware, preference-safe, lifecycle-managed.
   Respects: data-motion="reduced|static", prefers-reduced-motion, focus-mode.
   ========================================================================== */
(function () {
  'use strict';

  const cleanupFns = new Set();
  const activeObservers = new Set();
  let pagehideBound = false;

  const TIMINGS = {
    micro: 140,
    control: 200,
    panel: 300,
    spatial: 460,
    educational: 640
  };

  const EASE = {
    standard: 'cubic-bezier(0.22, 1, 0.36, 1)',
    soft: 'cubic-bezier(0.16, 1, 0.3, 1)',
    emphasis: 'cubic-bezier(0.65, 0, 0.35, 1)'
  };

  function getMotionMode() {
    try {
      const attr = document.documentElement.getAttribute('data-motion');
      if (attr === 'static') return 'static';
      if (attr === 'reduced') return 'reduced';
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return 'reduced';
      }
    } catch (e) { /* safe default */ }
    return 'full';
  }

  function isStatic() {
    return getMotionMode() === 'static';
  }

  function canAnimate() {
    if (getMotionMode() !== 'full') return false;
    try {
      if (document.documentElement.classList.contains('focus-mode')) return false;
    } catch (e) { /* ignore */ }
    return true;
  }

  function bindPageHide() {
    if (pagehideBound || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    pagehideBound = true;
    window.addEventListener('pagehide', dispose, { once: true });
  }

  function onCleanup(fn) {
    if (typeof fn !== 'function') return () => {};
    cleanupFns.add(fn);
    bindPageHide();
    return () => cleanupFns.delete(fn);
  }

  function dispose() {
    activeObservers.forEach((obs) => {
      try { obs.disconnect(); } catch (e) { /* ignore */ }
    });
    activeObservers.clear();
    cleanupFns.forEach((fn) => {
      try { fn(); } catch (e) { /* ignore */ }
    });
    cleanupFns.clear();
  }

  /* Format numbers using platform numerals preference when available */
  function formatNum(value) {
    if (window.PF && typeof window.PF.arNum === 'function') {
      return window.PF.arNum(value);
    }
    return String(value);
  }

  /* Subtle compositor-only entrance reveal; never traps content invisible */
  function revealElements(nodes, options) {
    const opts = options || {};
    const list = Array.from(nodes || []).filter(Boolean);
    if (!list.length) return () => {};

    const delayStep = typeof opts.stagger === 'number' ? opts.stagger : 42;
    const maxDelay = typeof opts.maxDelay === 'number' ? opts.maxDelay : 260;

    if (!canAnimate() || typeof IntersectionObserver !== 'function') {
      list.forEach((el) => {
        el.classList.add('om-revealed');
        el.classList.remove('om-reveal-pending');
      });
      return () => {};
    }

    const revealOne = (el, idx) => {
      if (el.classList.contains('om-revealed')) return;
      const delay = Math.min(maxDelay, idx * delayStep);
      el.style.setProperty('--om-delay', delay + 'ms');
      el.classList.remove('om-reveal-pending');
      el.classList.add('om-revealed');
    };

    /* Only stage elements that are below the initial viewport fold */
    const vh = typeof window.innerHeight === 'number' ? window.innerHeight : 900;
    const pending = [];
    list.forEach((el, idx) => {
      if (el.classList.contains('om-revealed')) return;
      let rectTop = 0;
      try {
        rectTop = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect().top : 0;
      } catch (e) { rectTop = 0; }
      if (rectTop <= vh * 0.94) {
        revealOne(el, idx);
      } else {
        el.classList.add('om-reveal-pending');
        pending.push(el);
      }
    });

    if (!pending.length) return () => {};

    const obs = new IntersectionObserver((entries) => {
      let batchIdx = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        revealOne(entry.target, batchIdx);
        batchIdx += 1;
        obs.unobserve(entry.target);
      });
    }, { threshold: opts.threshold || 0.01, rootMargin: '0px 0px 120px 0px' });

    pending.forEach((el) => obs.observe(el));
    activeObservers.add(obs);

    let safetyTimer = 0;
    const flushPending = () => {
      if (safetyTimer) {
        window.clearTimeout(safetyTimer);
        safetyTimer = 0;
      }
      pending.forEach((el) => revealOne(el, 0));
      obs.disconnect();
      activeObservers.delete(obs);
    };

    /* Safety timer: ensure elements never remain pending if scrolling stalls */
    if (typeof window.setTimeout === 'function') {
      safetyTimer = window.setTimeout(flushPending, 700);
    }

    const onMotionChange = () => {
      if (!canAnimate()) {
        flushPending();
      }
    };
    window.addEventListener('turjuman:prefs', onMotionChange);
    bindPageHide();

    return onCleanup(() => {
      if (safetyTimer) {
        window.clearTimeout(safetyTimer);
        safetyTimer = 0;
      }
      obs.disconnect();
      activeObservers.delete(obs);
      window.removeEventListener('turjuman:prefs', onMotionChange);
    });
  }

  /* Smooth numeric counter for verified real stats (instant in reduced/static) */
  function animateNumber(el, fromVal, toVal, options) {
    if (!el) return;
    const opts = options || {};
    const suffix = opts.suffix || '';
    const format = typeof opts.format === 'function' ? opts.format : formatNum;
    const duration = typeof opts.duration === 'number' ? opts.duration : 420;
    const start = Number(fromVal) || 0;
    const target = Number(toVal) || 0;

    if (!canAnimate() || start === target || typeof window.requestAnimationFrame !== 'function') {
      el.textContent = format(target) + suffix;
      return;
    }

    const t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    let rafId = 0;

    const tick = (now) => {
      const elapsed = (now || Date.now()) - t0;
      const p = Math.min(1, Math.max(0, elapsed / duration));
      const eased = 1 - Math.pow(1 - p, 3);
      const current = Math.round(start + (target - start) * eased);
      el.textContent = format(current) + suffix;
      if (p < 1 && canAnimate()) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        el.textContent = format(target) + suffix;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    onCleanup(() => {
      if (rafId) window.cancelAnimationFrame(rafId);
    });
  }

  /* SVG stroke-draw transition primitive */
  function drawSvgPath(pathEl, options) {
    if (!pathEl || typeof pathEl.getTotalLength !== 'function') return;
    const opts = options || {};
    const duration = typeof opts.duration === 'number' ? opts.duration : TIMINGS.educational;
    const length = pathEl.getTotalLength();
    if (!canAnimate()) {
      pathEl.style.strokeDasharray = '';
      pathEl.style.strokeDashoffset = '';
      return;
    }
    pathEl.style.transition = 'none';
    pathEl.style.strokeDasharray = String(length);
    pathEl.style.strokeDashoffset = String(length);
    pathEl.getBoundingClientRect();
    pathEl.style.transition = `stroke-dashoffset ${duration}ms ${EASE.standard}`;
    pathEl.style.strokeDashoffset = '0';
  }

  /* Reusable FLIP layout transition for view/filter switches */
  function flipLayout(container, selector, mutateFn, options) {
    const opts = options || {};
    const keyAttr = opts.keyAttr || 'data-flip-id';
    const duration = typeof opts.duration === 'number' ? opts.duration : TIMINGS.spatial;

    if (!container || typeof mutateFn !== 'function') return;
    if (!canAnimate() || typeof container.querySelectorAll !== 'function') {
      mutateFn();
      return;
    }

    const first = new Map();
    Array.from(container.querySelectorAll(selector)).forEach((el) => {
      const k = el.getAttribute(keyAttr);
      if (k) first.set(k, el.getBoundingClientRect());
    });

    mutateFn();

    if (!first.size) return;
    Array.from(container.querySelectorAll(selector)).forEach((el) => {
      const k = el.getAttribute(keyAttr);
      const prev = k ? first.get(k) : null;
      if (!prev || typeof el.animate !== 'function') return;
      const next = el.getBoundingClientRect();
      const dx = prev.left - next.left;
      const dy = prev.top - next.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      el.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)` },
          { transform: 'translate(0, 0)' }
        ],
        { duration, easing: EASE.standard }
      );
    });
  }

  /* Stable, unique MPA View Transition identity tagging (safe progressive enhancement) */
  function tagTransitionName(el, name) {
    if (!el || !el.style) return;
    if (!name || !canAnimate()) {
      el.style.viewTransitionName = '';
      return;
    }
    const safe = String(name).replace(/[^a-zA-Z0-9_-]/g, '-');
    el.style.viewTransitionName = safe;
  }

  /* Defensively abort cross-document ViewTransitions in non-animating or modal states */
  function guardCrossDocumentTransition(ev) {
    try {
      const vt = ev && ev.viewTransition;
      if (!vt || typeof vt.skipTransition !== 'function') return;
      const modalOpen = !!(document.querySelector && document.querySelector('.at-modal-backdrop:not([hidden])'));
      if (!canAnimate() || modalOpen) {
        vt.skipTransition();
      }
      if (vt.finished && typeof vt.finished.catch === 'function') {
        vt.finished.catch(() => { /* aborted navigation transition is harmless */ });
      }
      if (vt.ready && typeof vt.ready.catch === 'function') {
        vt.ready.catch(() => { /* aborted snapshot readiness is harmless */ });
      }
    } catch (e) { /* never block navigation */ }
  }

  /* Sync root class so CSS knows when motion OS is live */
  function syncRootAttr() {
    try {
      document.documentElement.setAttribute('data-motion-os', getMotionMode());
    } catch (e) { /* ignore */ }
  }

  syncRootAttr();
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('turjuman:prefs', syncRootAttr);
    window.addEventListener('turjuman:focus', syncRootAttr);
    window.addEventListener('pageswap', guardCrossDocumentTransition);
    window.addEventListener('pagereveal', guardCrossDocumentTransition);
  }

  window.TURJUMAN_MOTION = {
    TIMINGS,
    EASE,
    getMotionMode,
    isStatic,
    canAnimate,
    revealElements,
    animateNumber,
    drawSvgPath,
    flipLayout,
    tagTransitionName,
    onCleanup,
    dispose
  };
}());
