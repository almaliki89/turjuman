/* ==========================================================================
   TURJUMAN — Spatial Astrolabe & Methodological Field Math
   Pure, dependency-free geometry & curriculum-bridge logic.
   Dual export: window.TURJUMAN_ASTROLABE (browser) + module.exports (node:test).
   All methodological coordinates are transparent pedagogical mappings derived
   from each reference's actual domain and curriculum method.
   ========================================================================== */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.TURJUMAN_ASTROLABE = api;
}(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  /* Transparent pedagogical placement: x = theory(0) → craft/practice(100), y = linguistic foundation(0) → specialized/literary text(100) */
  const BOOK_COORDS = {
    basics:      { x: 48, y: 42 },
    between:     { x: 64, y: 46 },
    advanced:    { x: 76, y: 74 },
    abdulraof:   { x: 56, y: 58 },
    elimam:      { x: 60, y: 74 },
    ghazala:     { x: 50, y: 82 },
    landers:     { x: 86, y: 78 },
    media:       { x: 80, y: 60 },
    map:         { x: 24, y: 50 },
    critical:    { x: 14, y: 64 },
    yule:        { x: 18, y: 18 },
    roach:       { x: 30, y: 10 },
    ladefoged:   { x: 16, y: 30 },
    oconnor:     { x: 74, y: 20 },
    murphy:      { x: 86, y: 12 },
    communicate: { x: 68, y: 28 },
    rapid:       { x: 58, y: 12 },
    contrastive: { x: 34, y: 36 },
    balagha:     { x: 30, y: 72 },
    legalterms:  { x: 68, y: 90 },
    legalguide:  { x: 88, y: 90 },
    oldman:      { x: 42, y: 86 },
    return:      { x: 30, y: 92 }
  };

  const DOMAIN_FALLBACK = {
    'ترجمة': { x: 60, y: 50 },
    'ترجمة أدبية': { x: 68, y: 82 },
    'ترجمة إعلامية': { x: 78, y: 68 },
    'ترجمة قانونية': { x: 78, y: 90 },
    'منهجية بحث': { x: 24, y: 54 },
    'نظرية': { x: 16, y: 62 },
    'لسانيات': { x: 20, y: 20 },
    'صوتيات': { x: 24, y: 18 },
    'نطق': { x: 72, y: 18 },
    'قواعد': { x: 74, y: 16 },
    'نحو تقابلي': { x: 34, y: 34 },
    'بلاغة': { x: 32, y: 76 },
    'نص أدبي': { x: 42, y: 92 }
  };

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function computeMethodCoordsNormalized(book) {
    if (!book) return { x: 50, y: 50 };
    if (BOOK_COORDS[book.id]) return { x: BOOK_COORDS[book.id].x, y: BOOK_COORDS[book.id].y };
    if (DOMAIN_FALLBACK[book.domain]) return { x: DOMAIN_FALLBACK[book.domain].x, y: DOMAIN_FALLBACK[book.domain].y };
    return { x: 50, y: 50 };
  }

  function mapFieldToSvg(norm, fieldBounds) {
    const b = fieldBounds || { left: 118, right: 822, top: 88, bottom: 584 };
    const nx = clamp(norm.x, 0, 100) / 100;
    const ny = clamp(norm.y, 0, 100) / 100;
    return {
      x: +(b.left + nx * (b.right - b.left)).toFixed(1),
      y: +(b.bottom - ny * (b.bottom - b.top)).toFixed(1)
    };
  }

  function mapSvgToField(sx, sy, fieldBounds) {
    const b = fieldBounds || { left: 118, right: 822, top: 88, bottom: 584 };
    return {
      x: Math.round(clamp(((sx - b.left) / (b.right - b.left)) * 100, 0, 100)),
      y: Math.round(clamp(((b.bottom - sy) / (b.bottom - b.top)) * 100, 0, 100))
    };
  }

  function computeConceptPositions(concepts, cx, cy, radius, rotationRad) {
    const list = concepts || [];
    const rot = rotationRad || 0;
    const out = new Map();
    list.forEach((c, idx) => {
      const angle = (-Math.PI / 2) + rot + (idx * 2 * Math.PI / Math.max(1, list.length));
      out.set(c.nodeId, {
        x: +(cx + Math.cos(angle) * radius).toFixed(1),
        y: +(cy + Math.sin(angle) * radius).toFixed(1),
        angle
      });
    });
    return out;
  }

  function computeBookOrbitPositions(books, cx, cy, radius, rotationRad) {
    const list = books || [];
    const rot = rotationRad || 0;
    const out = new Map();
    list.forEach((b, idx) => {
      const angle = (-Math.PI / 2) + rot + (idx * 2 * Math.PI / Math.max(1, list.length));
      out.set(b.nodeId, {
        x: +(cx + Math.cos(angle) * radius).toFixed(1),
        y: +(cy + Math.sin(angle) * radius).toFixed(1),
        angle
      });
    });
    return out;
  }

  function buildGeodesicPath(p1, p2, cx, cy, pullFactor) {
    if (!p1 || !p2) return '';
    const pull = typeof pullFactor === 'number' ? pullFactor : 0.24;
    const mx = (p1.x + p2.x) * 0.5;
    const my = (p1.y + p2.y) * 0.5;
    const qx = +(mx + (cx - mx) * pull).toFixed(1);
    const qy = +(my + (cy - my) * pull).toFixed(1);
    return `M ${p1.x} ${p1.y} Q ${qx} ${qy} ${p2.x} ${p2.y}`;
  }

  function computeBookBridge(bookNodeA, bookNodeB, graph) {
    if (!bookNodeA || !bookNodeB || !graph) return null;
    const edges = (graph.edges || []).filter((e) => e.kind === 'concept');
    const cMap = new Map((graph.concepts || []).map((c) => [c.nodeId, c]));

    const mapA = new Map();
    const mapB = new Map();
    edges.forEach((e) => {
      if (e.from === bookNodeA.nodeId) mapA.set(e.to, e);
      if (e.from === bookNodeB.nodeId) mapB.set(e.to, e);
    });

    const shared = [];
    const onlyA = [];
    const onlyB = [];

    mapA.forEach((edgeA, cid) => {
      const concept = cMap.get(cid);
      if (!concept) return;
      if (mapB.has(cid)) {
        shared.push({ concept, edgeA, edgeB: mapB.get(cid) });
      } else {
        onlyA.push({ concept, edge: edgeA });
      }
    });

    mapB.forEach((edgeB, cid) => {
      if (mapA.has(cid)) return;
      const concept = cMap.get(cid);
      if (concept) onlyB.push({ concept, edge: edgeB });
    });

    const unionSize = shared.length + onlyA.length + onlyB.length || 1;
    const affinityPct = Math.round((shared.length / unionSize) * 100);
    const coordsA = computeMethodCoordsNormalized(bookNodeA);
    const coordsB = computeMethodCoordsNormalized(bookNodeB);
    const dx = coordsA.x - coordsB.x;
    const dy = coordsA.y - coordsB.y;
    const distance = Math.round(Math.sqrt(dx * dx + dy * dy));

    return {
      bookA: bookNodeA,
      bookB: bookNodeB,
      shared,
      onlyA,
      onlyB,
      affinityPct,
      distance,
      coordsA,
      coordsB
    };
  }

  function findNearestBook(sx, sy, items) {
    if (!items || !items.length) return null;
    let best = null;
    let bestD2 = Infinity;
    for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      const dx = sx - it.x;
      const dy = sy - it.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = it;
      }
    }
    return best;
  }

  function parseViewBox(str, fallback) {
    const parts = String(str || '').trim().split(/\s+/).map(Number);
    if (parts.length === 4 && parts.every((n) => Number.isFinite(n) && n > -10000 && n < 10000)) {
      return { x: parts[0], y: parts[1], w: parts[2], h: parts[3] };
    }
    return fallback ? { ...fallback } : { x: 0, y: 0, w: 940, h: 680 };
  }

  function clampViewBox(vb, base) {
    const b = base || { x: 0, y: 0, w: 940, h: 680 };
    const w = clamp(vb.w, b.w * 0.42, b.w);
    const h = w * (b.h / b.w);
    const x = clamp(vb.x, -b.w * 0.12, b.w - w + b.w * 0.12);
    const y = clamp(vb.y, -b.h * 0.12, b.h - h + b.h * 0.12);
    return { x: +x.toFixed(1), y: +y.toFixed(1), w: +w.toFixed(1), h: +h.toFixed(1) };
  }

  function buildTicks(cx, cy, radius, count) {
    const n = count || 36;
    const out = [];
    for (let i = 0; i < n; i += 1) {
      const a = (-Math.PI / 2) + (i * 2 * Math.PI / n);
      const major = i % 3 === 0;
      const r1 = radius - (major ? 9 : 4);
      const r2 = radius;
      out.push({
        x1: +(cx + Math.cos(a) * r1).toFixed(1),
        y1: +(cy + Math.sin(a) * r1).toFixed(1),
        x2: +(cx + Math.cos(a) * r2).toFixed(1),
        y2: +(cy + Math.sin(a) * r2).toFixed(1),
        major,
        deg: Math.round((i * 360) / n)
      });
    }
    return out;
  }

  return {
    BOOK_COORDS,
    computeMethodCoordsNormalized,
    mapFieldToSvg,
    mapSvgToField,
    computeConceptPositions,
    computeBookOrbitPositions,
    buildGeodesicPath,
    computeBookBridge,
    findNearestBook,
    parseViewBox,
    clampViewBox,
    buildTicks
  };
}));
