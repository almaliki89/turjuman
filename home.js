const { arNum, esc } = PF;

const AR = (n) => arNum(n);
const books = window.BOOKS || [];
const libFiltersDisc = document.getElementById('libFiltersDisclosure');
if (libFiltersDisc && window.innerWidth <= 767) libFiltersDisc.open = false;

const DOMAIN_TONES = {
  'ترجمة': 'tone-teal',
  'ترجمة أدبية': 'tone-copper',
  'ترجمة إعلامية': 'tone-slate',
  'ترجمة قانونية': 'tone-ink',
  'منهجية بحث': 'tone-slate',
  'نظرية': 'tone-plum',
  'لسانيات': 'tone-olive',
  'صوتيات': 'tone-slate',
  'نطق': 'tone-teal',
  'قواعد': 'tone-ink',
  'نحو تقابلي': 'tone-olive',
  'بلاغة': 'tone-copper',
  'نص أدبي': 'tone-plum'
};

/* رسوم هندسية أصلية لأغلفة الكتب حسب الحقل المعرفي */
function coverMotif(domain) {
  switch (domain) {
    case 'ترجمة قانونية':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="24" y1="6" x2="24" y2="42"/><line x1="10" y1="14" x2="38" y2="14"/><path d="M10 14l-5 12h10l-5-12z"/><path d="M38 14l-5 12h10l-5-12z"/><line x1="15" y1="42" x2="33" y2="42"/></svg>';
    case 'ترجمة أدبية':
    case 'نص أدبي':
    case 'بلاغة':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M38 8C26 8 16 18 12 36l8-6c8-2 16-10 18-22z"/><line x1="12" y1="36" x2="8" y2="42"/><line x1="18" y1="24" x2="28" y2="18"/></svg>';
    case 'ترجمة إعلامية':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="6" y="10" width="36" height="28" rx="2"/><line x1="12" y1="18" x2="36" y2="18"/><line x1="12" y1="25" x2="24" y2="25"/><line x1="12" y1="31" x2="30" y2="31"/></svg>';
    case 'صوتيات':
    case 'نطق':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 24h5l4-10 5 20 5-26 5 28 4-14 4 4h8"/></svg>';
    case 'قواعد':
    case 'نحو تقابلي':
    case 'لسانيات':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="24" cy="10" r="4"/><circle cx="12" cy="34" r="4"/><circle cx="36" cy="34" r="4"/><path d="M22 14L14 30M26 14l8 16M16 34h16"/></svg>';
    case 'منهجية بحث':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="24" cy="24" r="16"/><polygon points="30,18 26,26 18,30 22,22"/></svg>';
    case 'نظرية':
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="19" cy="24" r="11"/><circle cx="29" cy="24" r="11"/></svg>';
    default:
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="8" y="8" width="14" height="32" rx="1"/><rect x="26" y="8" width="14" height="32" rx="1"/><path d="M22 24h4"/></svg>';
  }
}

function bookTone(domain) {
  return DOMAIN_TONES[domain] || 'tone-ink';
}

function unitCount(book) {
  return book.parts.reduce((n, p) => n + p.units.filter((u) => typeof u === 'object').length, 0);
}

function plannedCount(book) {
  return book.parts.reduce((n, p) => n + p.units.filter((u) => typeof u === 'string').length, 0);
}

const totalUnits = books.reduce((n, b) => n + unitCount(b), 0);
function formatLibStatLine() {
  const s = PF.stats();
  const doneText = s.completed > 0
    ? `${AR(s.completed)} وحدة أنهيتها حتى الآن`
    : 'لم تُنهِ وحدة بعد';
  return `${AR(books.length)} مرجعاً · ${AR(totalUnits)} وحدة تفاعلية · ${doneText}`;
}
document.getElementById('statLine').textContent = formatLibStatLine();

/* شريط الكتب المفتوحة مؤخراً */
const opened = PF.openedBooks(4);
const recentWrap = document.getElementById('recentOpenedWrap');
if (opened.length) {
  recentWrap.hidden = false;
  document.getElementById('recentOpenedStrip').innerHTML = opened.map(({ b, s }) => `
    <a class="recent-opened-item ${bookTone(b.domain)}" href="book.html?b=${esc(b.id)}">
      <span class="recent-opened-code" aria-hidden="true">${esc(b.id.slice(0, 4))}</span>
      <div class="recent-opened-meta">
        <strong>${esc(b.title)}</strong>
        <small>${AR(s.done)}/${AR(s.total)} وحدة · ${esc(b.domain)}</small>
      </div>
    </a>`).join('');
}

const domains = ['الكل', ...Array.from(new Set(books.map((b) => b.domain).filter(Boolean)))];
const urlParams = new URLSearchParams(location.search);
const urlView = urlParams.get('view');
const urlConcept = urlParams.get('concept');
let activeDomain = 'الكل';
let activeStatus = 'all';
let activePath = 'all';
const PATH_GROUPS = {
  foundation: new Set(['ترجمة', 'قواعد', 'نطق']),
  applied: new Set(['ترجمة قانونية', 'ترجمة إعلامية', 'ترجمة أدبية', 'منهجية بحث']),
  theory: new Set(['نظرية', 'لسانيات', 'نحو تقابلي', 'بلاغة', 'صوتيات', 'نص أدبي'])
};
let viewMode = (urlView === 'constellation' || urlView === 'catalogue' || urlView === 'editorial' || urlView === 'shelf')
  ? urlView
  : PF.libraryView();
if (urlView) PF.setLibraryView(viewMode);
let query = '';
const urlLens = urlParams.get('lens');
let constLens = (urlLens === 'orbit' || urlLens === 'field' || urlLens === 'trace') ? urlLens : 'orbit';
let selectedGraphNode = urlConcept ? ('concept:' + urlConcept) : 'concept:c-literal-comm';
let compareBookId = urlParams.get('compare') || '';
let bridgeArmed = false;
let astrolabeVb = { x: 0, y: 0, w: 940, h: 680 };
let reticleNorm = { x: 52, y: 52 };
let astrolabeCamRaf = 0;
let selectedShelfBookId = urlParams.get('book') || '';

const chips = document.getElementById('domainChips');
chips.innerHTML = domains.map((d, i) =>
  `<button class="chip${i === 0 ? ' is-on' : ''}" type="button" data-d="${esc(d)}">${esc(d)}</button>`
).join('');

const viewTabs = document.getElementById('viewModeTabs');
viewTabs.querySelectorAll('.status-tab').forEach((t) => {
  t.classList.toggle('is-on', t.dataset.view === viewMode);
});

function matchesStatus(s, ready) {
  if (activeStatus === 'all') return true;
  if (activeStatus === 'done') return ready > 0 && s.done === ready;
  if (activeStatus === 'active') return s.started > 0 && s.done < ready;
  if (activeStatus === 'new') return s.started === 0;
  return true;
}

function shortConstTitle(title, maxLen) {
  const clean = String(title || '').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.55 ? cut.slice(0, lastSpace) : cut).trim() + '…';
}

function cancelAstrolabeCam() {
  if (astrolabeCamRaf && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(astrolabeCamRaf);
    astrolabeCamRaf = 0;
  }
}

function getAstrolabeMotionOk() {
  return !!(window.TURJUMAN_MOTION && typeof window.TURJUMAN_MOTION.canAnimate === 'function' && window.TURJUMAN_MOTION.canAnimate());
}

function getAstrolabeApi() {
  return window.TURJUMAN_ASTROLABE || null;
}

function renderConstellation(filteredList, restoreFocusTarget) {
  const shell = document.getElementById('constellationShell');
  if (!shell) return;
  cancelAstrolabeCam();
  if (!filteredList.length) {
    shell.hidden = true;
    shell.innerHTML = '';
    return;
  }

  const astro = getAstrolabeApi();
  const graph = PF.buildKnowledgeGraph();
  const visibleBookIds = new Set(filteredList.map((b) => b.id));
  const visibleBooks = graph.books.filter((bn) => visibleBookIds.has(bn.id));
  const conceptEdges = graph.edges.filter((e) => e.kind === 'concept' && visibleBookIds.has(e.from.replace('book:', '')));

  if (compareBookId && !visibleBookIds.has(compareBookId)) compareBookId = '';

  const validSelected =
    (selectedGraphNode.startsWith('concept:') && graph.concepts.some((c) => c.nodeId === selectedGraphNode)) ||
    (selectedGraphNode.startsWith('book:') && visibleBooks.some((b) => b.nodeId === selectedGraphNode));
  if (!validSelected) {
    selectedGraphNode = constLens === 'field' && visibleBooks[0]
      ? visibleBooks[0].nodeId
      : (graph.concepts[0] ? graph.concepts[0].nodeId : (visibleBooks[0] ? visibleBooks[0].nodeId : ''));
  }

  const activeBookNode = selectedGraphNode.startsWith('book:')
    ? visibleBooks.find((b) => b.nodeId === selectedGraphNode) || null
    : null;
  const compareBookNode = (activeBookNode && compareBookId && compareBookId !== activeBookNode.id)
    ? visibleBooks.find((b) => b.id === compareBookId) || null
    : null;
  if (activeBookNode && compareBookId === activeBookNode.id) compareBookId = '';

  const bridgeData = (astro && activeBookNode && compareBookNode)
    ? astro.computeBookBridge(activeBookNode, compareBookNode, graph)
    : null;

  const W = 940;
  const H = 680;
  const baseVb = { x: 0, y: 0, w: W, h: H };
  const cx = W / 2;
  const cy = H / 2;
  const conceptRadius = 136;
  const bookRadius = 248;
  const bezelRadius = 304;
  const fieldBounds = { left: 112, right: 828, top: 82, bottom: 586 };

  const posMap = new Map();
  const fieldPoints = [];
  const conceptPosMap = astro
    ? astro.computeConceptPositions(graph.concepts, cx, cy, conceptRadius, 0)
    : new Map();
  const orbitBookPosMap = astro
    ? astro.computeBookOrbitPositions(visibleBooks, cx, cy, bookRadius, 0)
    : new Map();

  graph.concepts.forEach((c, idx) => {
    const p = conceptPosMap.get(c.nodeId) || (() => {
      const angle = (-Math.PI / 2) + (idx * 2 * Math.PI / Math.max(1, graph.concepts.length));
      return { x: +(cx + Math.cos(angle) * conceptRadius).toFixed(1), y: +(cy + Math.sin(angle) * conceptRadius).toFixed(1), angle };
    })();
    posMap.set(c.nodeId, p);
  });

  visibleBooks.forEach((b, idx) => {
    if (constLens === 'field' && astro) {
      const norm = astro.computeMethodCoordsNormalized(b);
      const sp = astro.mapFieldToSvg(norm, fieldBounds);
      posMap.set(b.nodeId, { x: sp.x, y: sp.y, norm, angle: 0 });
      fieldPoints.push({ id: b.id, nodeId: b.nodeId, x: sp.x, y: sp.y, norm, title: b.title });
    } else {
      const p = orbitBookPosMap.get(b.nodeId) || (() => {
        const angle = (-Math.PI / 2) + (idx * 2 * Math.PI / Math.max(1, visibleBooks.length));
        return { x: +(cx + Math.cos(angle) * bookRadius).toFixed(1), y: +(cy + Math.sin(angle) * bookRadius).toFixed(1), angle };
      })();
      posMap.set(b.nodeId, p);
    }
  });

  /* Align reticle readout with active book when in field lens */
  if (constLens === 'field' && activeBookNode && astro) {
    const ap = posMap.get(activeBookNode.nodeId);
    if (ap && ap.norm) reticleNorm = { x: ap.norm.x, y: ap.norm.y };
  }

  const sharedConceptIds = bridgeData ? new Set(bridgeData.shared.map((x) => x.concept.nodeId)) : new Set();
  const isConnectedEdge = (edge) => {
    if (bridgeData) {
      return (edge.from === bridgeData.bookA.nodeId || edge.from === bridgeData.bookB.nodeId) && sharedConceptIds.has(edge.to);
    }
    return edge.from === selectedGraphNode || edge.to === selectedGraphNode;
  };
  const connectedIds = new Set([selectedGraphNode]);
  if (bridgeData) {
    connectedIds.add(bridgeData.bookB.nodeId);
    sharedConceptIds.forEach((cid) => connectedIds.add(cid));
  } else {
    conceptEdges.forEach((e) => {
      if (e.from === selectedGraphNode) connectedIds.add(e.to);
      if (e.to === selectedGraphNode) connectedIds.add(e.from);
    });
  }

  const maxBookUnits = Math.max(1, ...visibleBooks.map((b) => b.stats.total || 0));

  /* Geodesic curved filaments */
  let edgeSvg = '';
  if (constLens !== 'field') {
    edgeSvg = conceptEdges.map((e) => {
      const p1 = posMap.get(e.from);
      const p2 = posMap.get(e.to);
      if (!p1 || !p2) return '';
      const active = isConnectedEdge(e);
      const d = astro
        ? astro.buildGeodesicPath(p1, p2, cx, cy, 0.24)
        : `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`;
      return `<path class="const-edge ${active ? 'is-active' : ''}" d="${d}" fill="none" aria-hidden="true"></path>`;
    }).join('');
  }

  /* Bridge arc between Book A and Book B */
  let bridgeArcSvg = '';
  if (bridgeData) {
    const pA = posMap.get(bridgeData.bookA.nodeId);
    const pB = posMap.get(bridgeData.bookB.nodeId);
    if (pA && pB) {
      const dBridge = astro
        ? astro.buildGeodesicPath(pA, pB, cx, cy, constLens === 'field' ? 0.14 : 0.34)
        : `M ${pA.x} ${pA.y} L ${pB.x} ${pB.y}`;
      bridgeArcSvg = `
        <path class="const-bridge-glow" d="${dBridge}" fill="none" aria-hidden="true"></path>
        <path class="const-bridge-arc" d="${dBridge}" fill="none" aria-hidden="true"></path>`;
    }
  }

  /* Astrolabe brass bezel, vernier ticks, and meridian indicator */
  let backdropSvg = '';
  if (constLens === 'field') {
    const gridLines = [];
    for (let pct = 20; pct <= 80; pct += 20) {
      const gx = +(fieldBounds.left + (pct / 100) * (fieldBounds.right - fieldBounds.left)).toFixed(1);
      const gy = +(fieldBounds.bottom - (pct / 100) * (fieldBounds.bottom - fieldBounds.top)).toFixed(1);
      const isMid = pct === 50;
      gridLines.push(`<line class="const-field-grid ${isMid ? 'is-mid' : ''}" x1="${gx}" y1="${fieldBounds.top}" x2="${gx}" y2="${fieldBounds.bottom}" aria-hidden="true"></line>`);
      gridLines.push(`<line class="const-field-grid ${isMid ? 'is-mid' : ''}" x1="${fieldBounds.left}" y1="${gy}" x2="${fieldBounds.right}" y2="${gy}" aria-hidden="true"></line>`);
    }
    const midX = +(fieldBounds.left + (fieldBounds.right - fieldBounds.left) * 0.5).toFixed(1);
    const midY = +(fieldBounds.top + (fieldBounds.bottom - fieldBounds.top) * 0.5).toFixed(1);
    const retPos = astro ? astro.mapFieldToSvg(reticleNorm, fieldBounds) : { x: midX, y: midY };
    const ap = activeBookNode ? posMap.get(activeBookNode.nodeId) : null;
    backdropSvg = `
      <rect class="const-field-frame" x="${fieldBounds.left}" y="${fieldBounds.top}" width="${fieldBounds.right - fieldBounds.left}" height="${fieldBounds.bottom - fieldBounds.top}" rx="2" aria-hidden="true"></rect>
      ${gridLines.join('')}
      <line class="const-field-axis" x1="${fieldBounds.left}" y1="${midY}" x2="${fieldBounds.right}" y2="${midY}" aria-hidden="true"></line>
      <line class="const-field-axis" x1="${midX}" y1="${fieldBounds.top}" x2="${midX}" y2="${fieldBounds.bottom}" aria-hidden="true"></line>
      <text class="const-axis-label" x="${fieldBounds.left + 66}" y="${fieldBounds.bottom + 28}" text-anchor="middle" direction="rtl" aria-hidden="true">تأصيل ونظرية</text>
      <text class="const-axis-label" x="${fieldBounds.right - 78}" y="${fieldBounds.bottom + 28}" text-anchor="middle" direction="rtl" aria-hidden="true">حرفة وممارسة تطبيقية</text>
      <text class="const-axis-label" x="${midX}" y="${fieldBounds.top - 18}" text-anchor="middle" direction="rtl" aria-hidden="true">▲ نص أدبي / قانوني / تخصصي</text>
      <text class="const-axis-label" x="${midX}" y="${fieldBounds.bottom + 50}" text-anchor="middle" direction="rtl" aria-hidden="true">▼ قاعدة لغوية وتأسيسية</text>
      <text class="const-quad-label" x="${fieldBounds.left + 72}" y="${fieldBounds.top + 22}" text-anchor="middle" direction="rtl" aria-hidden="true">نقد · بلاغة · سرد</text>
      <text class="const-quad-label" x="${fieldBounds.right - 96}" y="${fieldBounds.top + 22}" text-anchor="middle" direction="rtl" aria-hidden="true">ترجمة مهنية · أدبية · قانونية</text>
      <text class="const-quad-label" x="${fieldBounds.left + 86}" y="${fieldBounds.bottom - 12}" text-anchor="middle" direction="rtl" aria-hidden="true">لسانيات · صوتيات · تقابلي</text>
      <text class="const-quad-label" x="${fieldBounds.right - 74}" y="${fieldBounds.bottom - 12}" text-anchor="middle" direction="rtl" aria-hidden="true">قواعد · نطق · وضوح</text>
      ${ap ? `<line class="const-reticle-tether" id="constReticleTether" x1="${retPos.x}" y1="${retPos.y}" x2="${ap.x}" y2="${ap.y}" aria-hidden="true"></line>` : ''}
      <g class="const-reticle" id="constReticle" transform="translate(${retPos.x} ${retPos.y})" role="slider" tabindex="0" aria-label="مؤشّر معايرة ميدان المنهج" aria-valuetext="النظرية مقابل الحرفة ${AR(reticleNorm.x)} بالمئة، التأسيس مقابل التخصص ${AR(reticleNorm.y)} بالمئة">
        <line x1="-22" y1="0" x2="22" y2="0" class="const-reticle-hair"></line>
        <line x1="0" y1="-22" x2="0" y2="22" class="const-reticle-hair"></line>
        <circle r="13" class="const-reticle-ring"></circle>
        <circle r="3.2" class="const-reticle-core"></circle>
      </g>`;
  } else {
    const ticks = astro ? astro.buildTicks(cx, cy, bezelRadius, 36) : [];
    const tickSvg = ticks.map((t) => `<line class="const-tick ${t.major ? 'is-major' : ''}" x1="${t.x1}" y1="${t.y1}" x2="${t.x2}" y2="${t.y2}" aria-hidden="true"></line>`).join('');
    const selPos = posMap.get(selectedGraphNode);
    let needleSvg = '';
    if (selPos) {
      const angDeg = +((Math.atan2(selPos.y - cy, selPos.x - cx) * 180) / Math.PI).toFixed(1);
      needleSvg = `
        <g class="const-meridian-needle" transform="translate(${cx} ${cy}) rotate(${angDeg})" aria-hidden="true">
          <line x1="60" y1="0" x2="${bezelRadius - 12}" y2="0"></line>
          <circle cx="${bezelRadius - 12}" cy="0" r="3"></circle>
        </g>`;
    }
    backdropSvg = `
      <circle class="const-bezel-ring" cx="${cx}" cy="${cy}" r="${bezelRadius}" aria-hidden="true"></circle>
      <circle class="const-orbit" cx="${cx}" cy="${cy}" r="${conceptRadius}" aria-hidden="true"></circle>
      <circle class="const-orbit is-outer" cx="${cx}" cy="${cy}" r="${bookRadius}" aria-hidden="true"></circle>
      <line class="const-crosshair" x1="${cx - bezelRadius}" y1="${cy}" x2="${cx + bezelRadius}" y2="${cy}" aria-hidden="true"></line>
      <line class="const-crosshair" x1="${cx}" y1="${cy - bezelRadius}" x2="${cx}" y2="${cy + bezelRadius}" aria-hidden="true"></line>
      ${tickSvg}
      ${needleSvg}`;
  }

  const conceptNodesSvg = constLens === 'field' ? '' : graph.concepts.map((c, idx) => {
    const p = posMap.get(c.nodeId);
    const isSel = c.nodeId === selectedGraphNode;
    const isLit = connectedIds.has(c.nodeId);
    const count = conceptEdges.filter((e) => e.to === c.nodeId).length;
    const r = isSel ? 23 : 19;
    let lx = p.x;
    let ly = p.y + 36;
    if (p.y > cy + 60) {
      ly = p.y - 29;
      if (p.x > cx + 20) lx = p.x - 18;
      else if (p.x < cx - 20) lx = p.x + 18;
    } else if (p.y < cy - 60) {
      ly = p.y + 39;
    } else if (p.x > cx) {
      lx = p.x - 14;
      ly = p.y + 36;
    } else if (p.x < cx) {
      lx = p.x + 14;
      ly = p.y + 36;
    }
    return `
      <g class="const-node const-concept ${isSel ? 'is-selected' : ''} ${isLit ? 'is-lit' : ''}" data-node="${esc(c.nodeId)}" data-group="concept" data-idx="${idx}" tabindex="0" role="button" aria-pressed="${isSel ? 'true' : 'false'}" aria-label="${esc(c.title)} (${AR(count)} مرجع)">
        <circle class="const-hit" cx="${p.x}" cy="${p.y}" r="${Math.max(18, r)}" aria-hidden="true"></circle>
        <circle class="const-focus-ring" cx="${p.x}" cy="${p.y}" r="${r + 5}" aria-hidden="true"></circle>
        <circle class="const-dot" cx="${p.x}" cy="${p.y}" r="${r}" aria-hidden="true"></circle>
        <text class="const-node-count" x="${p.x}" y="${p.y + 4.5}" text-anchor="middle" aria-hidden="true">${AR(count)}</text>
        <text class="const-node-label" x="${lx}" y="${ly}" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" aria-hidden="true">${esc(shortConstTitle(c.title, 18))}</text>
      </g>`;
  }).join('');

  const bookNodesSvg = visibleBooks.map((b, idx) => {
    const p = posMap.get(b.nodeId);
    const isSel = b.nodeId === selectedGraphNode;
    const isBridgePeer = !!(compareBookNode && b.id === compareBookNode.id);
    const isLit = connectedIds.has(b.nodeId);
    const hasActivity = b.stats.done > 0 || b.learner.termsCount > 0 || b.learner.decsCount > 0 || b.learner.annCount > 0 || b.learner.bmCount > 0;
    const shortTitle = shortConstTitle(b.title, constLens === 'field' ? 15 : 17);
    let r = isSel || isBridgePeer ? 11.5 : 8.5;
    if (constLens === 'trace') {
      const weightRatio = (b.stats.total || 0) / maxBookUnits;
      r = +(7.5 + weightRatio * 9 + (isSel || isBridgePeer ? 2 : 0)).toFixed(1);
    }

    let lx = p.x;
    let ly = p.y + 4;
    let anchor = 'middle';
    if (constLens === 'field') {
      const ny = p.norm ? p.norm.y : 50;
      const nx = p.norm ? p.norm.x : 50;
      lx = +(nx > 84 ? p.x - 18 : (nx < 16 ? p.x + 18 : p.x)).toFixed(1);
      ly = +(p.y + (ny < 16 || ny > 86 ? (ny > 86 ? 21 : -15) : 21)).toFixed(1);
      anchor = 'middle';
    } else {
      const cos = Math.cos(p.angle);
      const sin = Math.sin(p.angle);
      if (cos > 0.22) {
        lx = +(p.x + r + 9).toFixed(1);
        ly = +(p.y + 4).toFixed(1);
        anchor = 'start';
      } else if (cos < -0.22) {
        lx = +(p.x - r - 9).toFixed(1);
        ly = +(p.y + 4).toFixed(1);
        anchor = 'end';
      } else if (sin < 0) {
        lx = p.x;
        ly = +(p.y - (idx % 2 === 0 ? 22 : 42)).toFixed(1);
        anchor = 'middle';
      } else {
        lx = p.x;
        ly = +(p.y + (idx % 2 === 0 ? 26 : 46)).toFixed(1);
        anchor = 'middle';
      }
    }

    const doneFrac = b.stats.total > 0 ? Math.min(1, b.stats.done / b.stats.total) : 0;
    const ringCircum = +(2 * Math.PI * (r + 4)).toFixed(1);
    const ringDash = +(ringCircum * doneFrac).toFixed(1);

    return `
      <g class="const-node const-book ${isSel ? 'is-selected' : ''} ${isBridgePeer ? 'is-bridge-peer' : ''} ${isLit ? 'is-lit' : ''} ${hasActivity ? 'has-activity' : ''}" data-node="${esc(b.nodeId)}" data-book-id="${esc(b.id)}" data-group="book" data-idx="${idx}" tabindex="0" role="button" aria-pressed="${isSel ? 'true' : 'false'}" aria-label="${esc(b.title)}${constLens === 'trace' ? ` (${AR(b.stats.total)} وحدة)` : ''}">
        <circle class="const-hit" cx="${p.x}" cy="${p.y}" r="${Math.max(18, r + 6)}" aria-hidden="true"></circle>
        <circle class="const-focus-ring" cx="${p.x}" cy="${p.y}" r="${r + 6}" aria-hidden="true"></circle>
        ${hasActivity ? `<circle class="const-halo" cx="${p.x}" cy="${p.y}" r="${r + 5}" aria-hidden="true"></circle>` : ''}
        ${constLens === 'trace' && doneFrac > 0 ? `<circle class="const-progress-arc" cx="${p.x}" cy="${p.y}" r="${r + 4}" stroke-dasharray="${ringDash} ${ringCircum}" transform="rotate(-90 ${p.x} ${p.y})" aria-hidden="true"></circle>` : ''}
        <circle class="const-dot" cx="${p.x}" cy="${p.y}" r="${r}" aria-hidden="true"></circle>
        <text class="const-book-label" x="${lx}" y="${ly}" text-anchor="${anchor}" direction="rtl" unicode-bidi="plaintext" aria-hidden="true">${esc(shortTitle)}</text>
      </g>`;
  }).join('');

  /* Inspector: Methodological Bridge mode vs Concept vs Book */
  let inspectorHtml = '';
  const fmtZero = (v) => (v > 0 ? AR(v) : '—');
  if (bridgeData) {
    const mA = (window.BOOK_METHODS || {})[bridgeData.bookA.id] || {};
    const mB = (window.BOOK_METHODS || {})[bridgeData.bookB.id] || {};
    inspectorHtml = `
      <div class="const-insp-head">
        <span class="const-insp-kicker">جسر مقارنة منهجية</span>
        <h3 class="const-bridge-heading">${esc(bridgeData.bookA.title)} <span class="const-bridge-x" aria-hidden="true">↔</span> ${esc(bridgeData.bookB.title)}</h3>
        <div class="const-bridge-actions">
          <button type="button" class="const-mini-btn" id="clearBridgeBtn">إنهاء المقارنة</button>
          <a class="const-mini-btn is-gold" href="book.html?b=${esc(bridgeData.bookA.id)}">فتح الأول</a>
          <a class="const-mini-btn" href="book.html?b=${esc(bridgeData.bookB.id)}">فتح الثاني</a>
        </div>
      </div>
      <div class="const-insp-stats">
        <span>التقارب المفهومي: <b class="tabular">${AR(bridgeData.affinityPct)}٪</b></span>
        <span>المفاهيم المشتركة: <b class="tabular">${AR(bridgeData.shared.length)}</b></span>
        <span>المسافة المنهجية: <b class="tabular">${AR(bridgeData.distance)}</b></span>
        <span>الفروق الخاصة: <b class="tabular">${AR(bridgeData.onlyA.length + bridgeData.onlyB.length)}</b></span>
      </div>
      <div class="const-bridge-methods">
        <div class="const-bridge-col">
          <small>${esc(bridgeData.bookA.domain)}</small>
          <strong>${esc(bridgeData.bookA.title)}</strong>
          <p>${esc(mA.focus || mA.approach || bridgeData.bookA.methodApproach || '')}</p>
        </div>
        <div class="const-bridge-col">
          <small>${esc(bridgeData.bookB.domain)}</small>
          <strong>${esc(bridgeData.bookB.title)}</strong>
          <p>${esc(mB.focus || mB.approach || bridgeData.bookB.methodApproach || '')}</p>
        </div>
      </div>
      <div class="const-insp-concepts">
        <h4>نقاط التلاقي المفهومي</h4>
        <div class="const-concept-links">
          ${bridgeData.shared.length ? bridgeData.shared.map(({ concept }) => `
            <button type="button" class="const-rel-chip is-shared" data-node="${esc(concept.nodeId)}">
              <strong>${esc(concept.title)}</strong>
              <small>مشترك بين المرجعين</small>
            </button>`).join('') : '<p class="const-empty">لا مفهوم محوري مشترك مباشر — يكمّل أحدهما الآخر.</p>'}
        </div>
      </div>
      ${(bridgeData.onlyA.length || bridgeData.onlyB.length) ? `
        <div class="const-insp-concepts">
          <h4>ما يميّز كل مرجع</h4>
          <div class="const-concept-links">
            ${bridgeData.onlyA.map(({ concept }) => `<button type="button" class="const-rel-chip" data-node="${esc(concept.nodeId)}"><strong>${esc(concept.title)}</strong><small>خاص بـ ${esc(shortConstTitle(bridgeData.bookA.title, 18))}</small></button>`).join('')}
            ${bridgeData.onlyB.map(({ concept }) => `<button type="button" class="const-rel-chip" data-node="${esc(concept.nodeId)}"><strong>${esc(concept.title)}</strong><small>خاص بـ ${esc(shortConstTitle(bridgeData.bookB.title, 18))}</small></button>`).join('')}
          </div>
        </div>` : ''}`;
  } else if (selectedGraphNode.startsWith('concept:')) {
    const concept = graph.concepts.find((c) => c.nodeId === selectedGraphNode) || graph.concepts[0];
    const relEdges = conceptEdges.filter((e) => e.to === concept.nodeId);
    const relBooks = relEdges.map((e) => {
      const bNode = visibleBooks.find((b) => b.nodeId === e.from);
      return bNode ? { book: bNode, edge: e } : null;
    }).filter(Boolean);

    const totalTerms = relBooks.reduce((n, x) => n + x.book.learner.termsCount, 0);
    const totalDecs = relBooks.reduce((n, x) => n + x.book.learner.decsCount, 0);
    const totalNotes = relBooks.reduce((n, x) => n + x.book.learner.annCount + x.book.learner.bmCount, 0);

    inspectorHtml = `
      <div class="const-insp-head">
        <span class="const-insp-kicker">عقدة مفهوم منهجي</span>
        <h3>${esc(concept.title)}</h3>
        <span class="en-text">${esc(concept.en)}</span>
      </div>
      <div class="const-insp-stats">
        <span>المراجع المرتبطة: <b class="tabular">${AR(relBooks.length)}</b></span>
        <span>مصطلحاتك فيها: <b class="tabular">${fmtZero(totalTerms)}</b></span>
        <span>قراراتك: <b class="tabular">${fmtZero(totalDecs)}</b></span>
        <span>علامات وحواشٍ: <b class="tabular">${fmtZero(totalNotes)}</b></span>
      </div>
      <div class="const-insp-list">
        ${relBooks.length ? relBooks.map(({ book, edge }) => {
          const sampleUnits = book.units.filter((u) => edge.matchedUnits && edge.matchedUnits.includes(u.id)).slice(0, 3);
          return `
            <article class="const-rel-card">
              <div class="const-rel-top">
                <button type="button" class="const-rel-focus" data-node="${esc(book.nodeId)}">${esc(book.title)}</button>
                <a class="const-rel-link" href="book.html?b=${esc(book.id)}">الكتاب ←</a>
              </div>
              <p class="const-rel-reason">${esc(book.domain)} · ${esc(edge.reason)}</p>
              ${sampleUnits.length ? `
                <div class="const-unit-links">
                  ${sampleUnits.map((u) => `<a href="unit.html?u=${esc(u.id)}">${esc(u.title)}</a>`).join('')}
                </div>` : ''}
            </article>`;
        }).join('') : '<p class="const-empty">لا مراجع مطابقة للتصفية الحالية ضمن هذا المفهوم.</p>'}
      </div>`;
  } else {
    const book = visibleBooks.find((b) => b.nodeId === selectedGraphNode) || visibleBooks[0];
    const relEdges = conceptEdges.filter((e) => e.from === book.nodeId);
    const relConcepts = relEdges.map((e) => {
      const c = graph.concepts.find((x) => x.nodeId === e.to);
      return c ? { concept: c, edge: e } : null;
    }).filter(Boolean);
    const authorLine = [book.author, book.year].filter(Boolean).join(' · ') || 'مرجع جماعي';
    const bNorm = astro ? astro.computeMethodCoordsNormalized(book) : { x: 50, y: 50 };
    const peerOptions = visibleBooks.filter((other) => other.id !== book.id);

    inspectorHtml = `
      <div class="const-insp-head">
        <span class="const-insp-kicker">مرجع دراسي · ${esc(book.domain)}</span>
        <h3>${esc(book.title)}</h3>
        <span class="en-text">${esc(book.en)}</span>
        <p class="const-insp-meta">${esc(authorLine)}${book.methodTag ? ' · منهج: ' + esc(book.methodTag) : ''}</p>
      </div>
      ${book.methodApproach ? `<p class="const-insp-approach">${esc(book.methodApproach)}</p>` : ''}
      <div class="const-insp-stats">
        <span>الإنجاز: <b class="tabular">${AR(book.stats.done)}/${AR(book.stats.total)}</b></span>
        <span>الحرفة / النظرية: <b class="tabular">${AR(bNorm.x)}٪</b></span>
        <span>التخصص / التأسيس: <b class="tabular">${AR(bNorm.y)}٪</b></span>
        <span>حواشٍ ومصطلحات: <b class="tabular">${fmtZero(book.learner.termsCount + book.learner.annCount + book.learner.bmCount)}</b></span>
      </div>
      <div class="const-bridge-picker">
        <label for="bridgePeerSelect">جسر المقارنة المنهجية مع مرجع آخر:</label>
        <div class="const-bridge-row">
          <select id="bridgePeerSelect" aria-label="اختر مرجعاً للمقارنة المنهجية">
            <option value="">اختر كتاباً لرسم الجسر…</option>
            ${peerOptions.map((o) => `<option value="${esc(o.id)}">${esc(o.title)}</option>`).join('')}
          </select>
          <button type="button" class="const-mini-btn ${bridgeArmed ? 'is-gold' : ''}" id="armBridgeBtn">${bridgeArmed ? 'انقر مرجعاً الآن' : 'أو من الخريطة'}</button>
        </div>
      </div>
      <div class="const-insp-concepts">
        <h4>المفاهيم المتصلة بهذا المرجع</h4>
        <div class="const-concept-links">
          ${relConcepts.map(({ concept, edge }) => `
            <button type="button" class="const-rel-chip" data-node="${esc(concept.nodeId)}">
              <strong>${esc(concept.title)}</strong>
              <small>${esc(edge.reason)}</small>
            </button>`).join('')}
        </div>
      </div>
      ${book.units.length ? `
        <div class="const-insp-concepts">
          <h4>وحدات مختارة من الكتاب</h4>
          <div class="const-unit-links">
            ${book.units.slice(0, 5).map((u) => `<a href="unit.html?u=${esc(u.id)}">${esc(u.title)}</a>`).join('')}
          </div>
        </div>` : ''}
      <div class="const-insp-actions">
        <a class="btn btn-sm" href="book.html?b=${esc(book.id)}#researchDesk">مكتب المصدر والمراجع ←</a>
      </div>`;
  }

  let constSummaryText = '';
  if (bridgeData) {
    constSummaryText = `جسر مقارنة نشط بين ${bridgeData.bookA.title} و${bridgeData.bookB.title}. نسبة التقارب المفهومي ${AR(bridgeData.affinityPct)} بالمئة (${AR(bridgeData.shared.length)} مفاهيم مشتركة).`;
  } else if (selectedGraphNode.startsWith('concept:')) {
    const selConcept = graph.concepts.find((c) => c.nodeId === selectedGraphNode) || graph.concepts[0];
    const relNames = conceptEdges
      .filter((e) => selConcept && e.to === selConcept.nodeId)
      .map((e) => {
        const bNode = visibleBooks.find((b) => b.nodeId === e.from);
        return bNode ? bNode.title : '';
      })
      .filter(Boolean);
    constSummaryText = `تضم كوكبة المعرفة ${AR(graph.concepts.length)} مفاهيم محورية و${AR(visibleBooks.length)} مرجعاً. المحدّد حالياً: مفهوم ${selConcept ? selConcept.title : ''}، متصل بـ ${AR(relNames.length)} مراجع${relNames.length ? ': ' + relNames.slice(0, 6).join('، ') : ''}.`;
  } else {
    const selBook = visibleBooks.find((b) => b.nodeId === selectedGraphNode) || visibleBooks[0];
    const relConceptNames = conceptEdges
      .filter((e) => selBook && e.from === selBook.nodeId)
      .map((e) => {
        const cNode = graph.concepts.find((c) => c.nodeId === e.to);
        return cNode ? cNode.title : '';
      })
      .filter(Boolean);
    constSummaryText = `المرجع المحدّد: ${selBook ? selBook.title : ''}، متصل بـ ${AR(relConceptNames.length)} مفاهيم${relConceptNames.length ? ': ' + relConceptNames.join('، ') : ''}.`;
  }

  const zoomPct = Math.round((W / astrolabeVb.w) * 100);
  const hudReadout = bridgeData
    ? `جسر نشط · تقارب ${AR(bridgeData.affinityPct)}٪ · مسافة ${AR(bridgeData.distance)}`
    : (constLens === 'field'
      ? `النظرية/الحرفة ${AR(reticleNorm.x)}٪ · التأسيس/التخصص ${AR(reticleNorm.y)}٪`
      : (constLens === 'trace'
        ? `وزن الوحدات · التكبير ${AR(zoomPct)}٪`
        : `التكبير ${AR(zoomPct)}٪ · اسحب للتحريك`));

  shell.hidden = false;
  shell.innerHTML = `
    <div id="constSrSummary" class="sr-only">${esc(constSummaryText)}</div>
    <p id="constLiveRegion" class="sr-only" aria-live="polite">${esc(constSummaryText)}</p>
    <div class="const-lens-bar">
      <div class="const-lens-tabs" role="group" aria-label="عدسة العرض المكاني">
        <button type="button" class="const-lens-btn ${constLens === 'orbit' ? 'is-on' : ''}" data-lens="orbit" aria-pressed="${constLens === 'orbit'}">كوكبة المفاهيم</button>
        <button type="button" class="const-lens-btn ${constLens === 'field' ? 'is-on' : ''}" data-lens="field" aria-pressed="${constLens === 'field'}">ميدان المنهج</button>
        <button type="button" class="const-lens-btn ${constLens === 'trace' ? 'is-on' : ''}" data-lens="trace" aria-pressed="${constLens === 'trace'}">أثر المتعلّم</button>
      </div>
      <div class="const-cam-controls" role="group" aria-label="التحكم في الكاميرا والتكبير">
        <span class="const-hud-readout tabular" id="constHudReadout">${esc(hudReadout)}</span>
        <button type="button" class="const-cam-btn" id="constZoomIn" aria-label="تقريب الخريطة" title="تقريب">+</button>
        <button type="button" class="const-cam-btn" id="constZoomOut" aria-label="إبعاد الخريطة" title="إبعاد">−</button>
        <button type="button" class="const-cam-btn" id="constZoomReset" aria-label="إعادة تمركز الكوكبة" title="إعادة تمركز">↺</button>
      </div>
    </div>
    ${constLens !== 'field' ? `
    <div class="const-concept-bar" role="group" aria-label="المفاهيم المحورية في الكوكبة">
      ${graph.concepts.map((c) => `
        <button type="button" aria-pressed="${c.nodeId === selectedGraphNode ? 'true' : 'false'}" class="chip ${c.nodeId === selectedGraphNode ? 'is-on' : ''}" data-node="${esc(c.nodeId)}" data-bar="1">
          ${esc(c.title)}
        </button>`).join('')}
    </div>` : ''}
    <div class="const-grid">
      <div class="const-canvas-wrap ${constLens === 'field' ? 'is-field-lens' : ''}">
        <p class="const-mobile-hint">${constLens === 'field' ? 'اسحب مؤشّر المعايرة الذهبي أو انقر أي كتاب على الميدان لمقارنته.' : 'اسحب أفقياً أو قرّب الكوكبة لاستكشاف العلاقات المنهجية.'}</p>
        <div class="const-canvas-scroll" dir="ltr" role="region" aria-label="خريطة كوكبة المعرفة">
          <svg class="const-svg ${zoomPct > 102 ? 'is-zoomed' : ''}" id="constAstrolabeSvg" dir="ltr" viewBox="${astrolabeVb.x} ${astrolabeVb.y} ${astrolabeVb.w} ${astrolabeVb.h}" role="group" aria-label="بوصلة المناهج وكوكبة المعرفة التي تربط المفاهيم بالكتب والأنشطة" aria-describedby="constSrSummary">
            ${backdropSvg}
            ${edgeSvg}
            ${bridgeArcSvg}
            ${constLens !== 'field' ? `
            <g class="const-core" aria-hidden="true">
              <circle cx="${cx}" cy="${cy}" r="60"></circle>
              <text x="${cx}" y="${cy - 6}" text-anchor="middle" direction="rtl" class="const-core-ar">تُرْجُمان</text>
              <text x="${cx}" y="${cy + 15}" text-anchor="middle" direction="rtl" class="const-core-sub">من اللفظ إلى المعنى</text>
            </g>` : ''}
            ${conceptNodesSvg}
            ${bookNodesSvg}
          </svg>
        </div>
        <div class="const-legend">
          ${constLens === 'field'
            ? `<span><i class="leg-concept"></i> مؤشّر معايرة قابل للسحب</span>
               <span><i class="leg-book"></i> مرجع موقعه مستنبط من منهجه</span>
               <span><i class="leg-bridge"></i> جسر مقارنة منهجية</span>`
            : `<span><i class="leg-concept"></i> مفهوم محوري</span>
               <span><i class="leg-book"></i> مرجع في المكتبة</span>
               <span><i class="leg-active"></i> مرجع فيه إنجاز أو تدوين</span>
               <span><i class="leg-bridge"></i> جسر مقارنة (${bridgeArmed ? 'انقر مرجعاً ثانياً' : 'Shift+نقر'})</span>`}
        </div>
      </div>
      <aside class="const-inspector" aria-live="polite">
        ${inspectorHtml}
      </aside>
    </div>`;

  /* Center horizontal scroll container on narrow screens so core/reticle is immediately framed */
  const scrollWrap = shell.querySelector('.const-canvas-scroll');
  const centerScrollWrap = () => {
    if (scrollWrap && scrollWrap.scrollWidth > scrollWrap.clientWidth) {
      scrollWrap.scrollLeft = Math.round((scrollWrap.scrollWidth - scrollWrap.clientWidth) / 2);
    }
  };
  centerScrollWrap();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(centerScrollWrap);

  const svgEl = shell.querySelector('#constAstrolabeSvg');
  const applyVb = (vb) => {
    astrolabeVb = astro ? astro.clampViewBox(vb, baseVb) : vb;
    if (svgEl) {
      svgEl.setAttribute('viewBox', `${astrolabeVb.x} ${astrolabeVb.y} ${astrolabeVb.w} ${astrolabeVb.h}`);
      svgEl.classList.toggle('is-zoomed', Math.round((W / astrolabeVb.w) * 100) > 102);
    }
    const hud = shell.querySelector('#constHudReadout');
    if (hud && !bridgeData && constLens !== 'field') {
      const zp = Math.round((W / astrolabeVb.w) * 100);
      hud.textContent = constLens === 'trace'
        ? `وزن الوحدات · التكبير ${AR(zp)}٪`
        : `التكبير ${AR(zp)}٪ · اسحب للتحريك`;
    }
  };

  const tweenVb = (targetVb, durationMs) => {
    cancelAstrolabeCam();
    const clamped = astro ? astro.clampViewBox(targetVb, baseVb) : targetVb;
    if (!getAstrolabeMotionOk() || typeof requestAnimationFrame !== 'function') {
      applyVb(clamped);
      return;
    }
    const start = { ...astrolabeVb };
    const t0 = performance.now();
    const dur = durationMs || 420;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      applyVb({
        x: start.x + (clamped.x - start.x) * ease,
        y: start.y + (clamped.y - start.y) * ease,
        w: start.w + (clamped.w - start.w) * ease,
        h: start.h + (clamped.h - start.h) * ease
      });
      if (p < 1) astrolabeCamRaf = requestAnimationFrame(step);
      else astrolabeCamRaf = 0;
    };
    astrolabeCamRaf = requestAnimationFrame(step);
  };

  const zoomAt = (factor) => {
    const nw = astrolabeVb.w * factor;
    const nh = astrolabeVb.h * factor;
    const nx = astrolabeVb.x + (astrolabeVb.w - nw) * 0.5;
    const ny = astrolabeVb.y + (astrolabeVb.h - nh) * 0.5;
    tweenVb({ x: nx, y: ny, w: nw, h: nh }, 280);
  };

  const zInBtn = shell.querySelector('#constZoomIn');
  const zOutBtn = shell.querySelector('#constZoomOut');
  const zResetBtn = shell.querySelector('#constZoomReset');
  if (zInBtn) zInBtn.addEventListener('click', () => zoomAt(0.76));
  if (zOutBtn) zOutBtn.addEventListener('click', () => zoomAt(1.3));
  if (zResetBtn) zResetBtn.addEventListener('click', () => tweenVb(baseVb, 340));

  /* Smooth SVG stroke-draw entrance on active geodesic edges & bridge arc */
  if (window.TURJUMAN_MOTION && typeof window.TURJUMAN_MOTION.drawSvgPath === 'function' && getAstrolabeMotionOk()) {
    shell.querySelectorAll('.const-edge.is-active, .const-bridge-arc').forEach((edgeEl) => {
      try { window.TURJUMAN_MOTION.drawSvgPath(edgeEl, { duration: 480 }); } catch (e) { /* ignore */ }
    });
  }

  /* Kinetic entrance when switching into the 2D Methodological Field */
  if (constLens === 'field' && restoreFocusTarget && restoreFocusTarget.lensChanged && getAstrolabeMotionOk()) {
    shell.querySelectorAll('.const-book').forEach((gEl, idx) => {
      gEl.style.transitionDelay = `${Math.min(idx * 16, 260)}ms`;
      gEl.classList.add('om-node-glide');
    });
  }

  /* Direct manipulation: pan/zoom camera + draggable optical reticle */
  if (svgEl) {
    let panState = null;
    let reticleDrag = false;
    const clientToSvg = (clientX, clientY) => {
      const rect = svgEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return { x: cx, y: cy };
      return {
        x: astrolabeVb.x + ((clientX - rect.left) / rect.width) * astrolabeVb.w,
        y: astrolabeVb.y + ((clientY - rect.top) / rect.height) * astrolabeVb.h
      };
    };

    const reticleEl = svgEl.querySelector('#constReticle');
    if (reticleEl && constLens === 'field' && astro) {
      const updateReticleAt = (sx, sy, commitSelection) => {
        reticleNorm = astro.mapSvgToField(sx, sy, fieldBounds);
        const clampedPos = astro.mapFieldToSvg(reticleNorm, fieldBounds);
        reticleEl.setAttribute('transform', `translate(${clampedPos.x} ${clampedPos.y})`);
        const nearest = astro.findNearestBook(clampedPos.x, clampedPos.y, fieldPoints);
        const tether = svgEl.querySelector('#constReticleTether');
        if (tether && nearest) {
          tether.setAttribute('x1', clampedPos.x);
          tether.setAttribute('y1', clampedPos.y);
          tether.setAttribute('x2', nearest.x);
          tether.setAttribute('y2', nearest.y);
        }
        const hud = shell.querySelector('#constHudReadout');
        if (hud) hud.textContent = `النظرية/الحرفة ${AR(reticleNorm.x)}٪ · التأسيس/التخصص ${AR(reticleNorm.y)}٪`;
        reticleEl.setAttribute('aria-valuetext', `النظرية مقابل الحرفة ${AR(reticleNorm.x)} بالمئة، التأسيس مقابل التخصص ${AR(reticleNorm.y)} بالمئة`);
        if (commitSelection && nearest && nearest.nodeId !== selectedGraphNode) {
          selectedGraphNode = nearest.nodeId;
          renderConstellation(filteredList, { nid: nearest.nodeId, fromReticle: true });
        }
      };

      reticleEl.addEventListener('pointerdown', (ev) => {
        ev.stopPropagation();
        reticleDrag = true;
        try { reticleEl.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
      });
      reticleEl.addEventListener('pointermove', (ev) => {
        if (!reticleDrag) return;
        const pt = clientToSvg(ev.clientX, ev.clientY);
        updateReticleAt(pt.x, pt.y, false);
      });
      const finishReticle = (ev) => {
        if (!reticleDrag) return;
        reticleDrag = false;
        const pt = clientToSvg(ev.clientX, ev.clientY);
        updateReticleAt(pt.x, pt.y, true);
      };
      reticleEl.addEventListener('pointerup', finishReticle);
      reticleEl.addEventListener('pointercancel', finishReticle);
      reticleEl.addEventListener('keydown', (ev) => {
        const step = ev.shiftKey ? 12 : 6;
        let nx = reticleNorm.x;
        let ny = reticleNorm.y;
        if (ev.key === 'ArrowRight') nx += step;
        else if (ev.key === 'ArrowLeft') nx -= step;
        else if (ev.key === 'ArrowUp') ny += step;
        else if (ev.key === 'ArrowDown') ny -= step;
        else return;
        ev.preventDefault();
        const sp = astro.mapFieldToSvg({ x: nx, y: ny }, fieldBounds);
        updateReticleAt(sp.x, sp.y, true);
      });
    }

    svgEl.addEventListener('pointerdown', (ev) => {
      if (ev.target.closest('[data-node]') || ev.target.closest('#constReticle')) return;
      if (astrolabeVb.w >= W - 1) return;
      panState = { x: ev.clientX, y: ev.clientY, vb: { ...astrolabeVb } };
      try { svgEl.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
    });
    svgEl.addEventListener('pointermove', (ev) => {
      if (!panState) return;
      const rect = svgEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = ((panState.x - ev.clientX) / rect.width) * panState.vb.w;
      const dy = ((panState.y - ev.clientY) / rect.height) * panState.vb.h;
      applyVb({ x: panState.vb.x + dx, y: panState.vb.y + dy, w: panState.vb.w, h: panState.vb.h });
    });
    svgEl.addEventListener('pointerup', () => { panState = null; });
    svgEl.addEventListener('pointercancel', () => { panState = null; });
    svgEl.addEventListener('dblclick', (ev) => {
      if (ev.target.closest('[data-node]')) return;
      tweenVb(baseVb, 340);
    });
    svgEl.addEventListener('wheel', (ev) => {
      if (!ev.ctrlKey && astrolabeVb.w >= W - 1 && ev.deltaY > 0) return;
      ev.preventDefault();
      const factor = ev.deltaY < 0 ? 0.88 : 1.14;
      const pt = clientToSvg(ev.clientX, ev.clientY);
      const nw = Math.min(W, Math.max(W * 0.42, astrolabeVb.w * factor));
      const nh = nw * (H / W);
      const rx = (pt.x - astrolabeVb.x) / astrolabeVb.w;
      const ry = (pt.y - astrolabeVb.y) / astrolabeVb.h;
      applyVb({ x: pt.x - rx * nw, y: pt.y - ry * nh, w: nw, h: nh });
    }, { passive: false });
  }

  /* Lens switches */
  shell.querySelectorAll('[data-lens]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextLens = btn.getAttribute('data-lens');
      if (!nextLens || nextLens === constLens) return;
      constLens = nextLens;
      bridgeArmed = false;
      astrolabeVb = { ...baseVb };
      renderConstellation(filteredList, { lensChanged: true });
    });
  });

  /* Bridge controls inside inspector */
  const peerSelect = shell.querySelector('#bridgePeerSelect');
  if (peerSelect) {
    peerSelect.addEventListener('change', () => {
      if (!peerSelect.value) return;
      compareBookId = peerSelect.value;
      bridgeArmed = false;
      renderConstellation(filteredList);
    });
  }
  const armBtn = shell.querySelector('#armBridgeBtn');
  if (armBtn) {
    armBtn.addEventListener('click', () => {
      bridgeArmed = !bridgeArmed;
      renderConstellation(filteredList);
    });
  }
  const clearBridgeBtn = shell.querySelector('#clearBridgeBtn');
  if (clearBridgeBtn) {
    clearBridgeBtn.addEventListener('click', () => {
      compareBookId = '';
      bridgeArmed = false;
      renderConstellation(filteredList);
    });
  }

  const orderedConcepts = graph.concepts.map((c) => c.nodeId);
  const orderedBooks = visibleBooks.map((b) => b.nodeId);

  const selectAndFocus = (nid, fromBar, shiftBridge) => {
    if (!nid) return;
    if (nid.startsWith('book:') && selectedGraphNode.startsWith('book:') && (bridgeArmed || shiftBridge)) {
      const targetBookId = nid.replace('book:', '');
      if (targetBookId !== selectedGraphNode.replace('book:', '')) {
        compareBookId = targetBookId;
        bridgeArmed = false;
        renderConstellation(filteredList, { nid: selectedGraphNode, fromBar: false });
        return;
      }
    }
    bridgeArmed = false;
    compareBookId = '';
    selectedGraphNode = nid;
    renderConstellation(filteredList, { nid, fromBar: !!fromBar });
  };

  shell.querySelectorAll('[data-node]').forEach((el) => {
    const isBar = el.getAttribute('data-bar') === '1';
    const isSvgNode = el.tagName.toLowerCase() === 'g';
    el.addEventListener('click', (ev) => {
      selectAndFocus(el.getAttribute('data-node'), isBar, !!ev.shiftKey);
    });
    el.addEventListener('keydown', (ev) => {
      const nid = el.getAttribute('data-node');
      if (!nid) return;
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        selectAndFocus(nid, isBar, !!ev.shiftKey);
        return;
      }
      if (!isSvgNode && !isBar) return;
      const list = nid.startsWith('concept:') ? orderedConcepts : orderedBooks;
      const idx = list.indexOf(nid);
      if (idx === -1) return;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
        ev.preventDefault();
        selectAndFocus(list[(idx + 1) % list.length], isBar, false);
      } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        selectAndFocus(list[(idx - 1 + list.length) % list.length], isBar, false);
      } else if (ev.key === 'Home') {
        ev.preventDefault();
        selectAndFocus(list[0], isBar, false);
      } else if (ev.key === 'End') {
        ev.preventDefault();
        selectAndFocus(list[list.length - 1], isBar, false);
      }
    });
  });

  if (restoreFocusTarget && restoreFocusTarget.nid && !restoreFocusTarget.fromReticle) {
    const selector = restoreFocusTarget.fromBar
      ? `.const-concept-bar [data-node="${restoreFocusTarget.nid}"]`
      : `.const-svg [data-node="${restoreFocusTarget.nid}"]`;
    const nextEl = shell.querySelector(selector);
    if (nextEl && typeof nextEl.focus === 'function') nextEl.focus({ preventScroll: true });
  }
}

function renderShelf(filteredList, restoreFocusId) {
  const shelfShell = document.getElementById('shelfShell');
  if (!shelfShell) return;
  if (!filteredList.length) {
    shelfShell.hidden = true;
    shelfShell.innerHTML = '';
    return;
  }

  let activeBook = filteredList.find((b) => b.id === selectedShelfBookId);
  if (!activeBook) {
    activeBook = filteredList.find((b) => PF.bookStats(b.id).started > 0) || filteredList[0];
    selectedShelfBookId = activeBook.id;
  }

  const maxUnits = Math.max(1, ...filteredList.map((b) => unitCount(b)));
  const minUnits = Math.min(...filteredList.map((b) => unitCount(b)));
  const unitSpan = Math.max(1, maxUnits - minUnits);

  const activeSpineIdx = Math.max(0, filteredList.findIndex((b) => b.id === activeBook.id));
  const spinesHtml = filteredList.map((b, sIdx) => {
    const n = unitCount(b);
    const s = PF.bookStats(b.id);
    const tone = bookTone(b.domain);
    const isSel = b.id === activeBook.id;
    const isComplete = n > 0 && s.done === n;
    const ratio = (n - minUnits) / unitSpan;
    const spineW = Math.round(38 + ratio * 10);
    const spineH = Math.round(166 + ratio * 34);
    const folioNo = String(books.indexOf(b) + 1).padStart(2, '0');
    const shortTitle = shortConstTitle(b.title, 26);
    const stateDesc = isComplete ? 'مكتمل' : (s.started > 0 ? `${AR(s.done)}/${AR(s.total)} وحدة` : 'لم يبدأ');
    const neighborAttr = sIdx === activeSpineIdx - 1 ? ' data-neighbor="prev"' : (sIdx === activeSpineIdx + 1 ? ' data-neighbor="next"' : '');

    return `
      <button type="button"
        class="shelf-spine ${tone} ${isSel ? 'is-selected' : ''} ${isComplete ? 'is-complete' : ''} ${s.started > 0 ? 'has-progress' : ''}"${neighborAttr}
        data-book-id="${esc(b.id)}"
        role="option"
        aria-selected="${isSel ? 'true' : 'false'}"
        aria-label="${esc(b.title)} — ${esc(b.domain)} — ${stateDesc}"
        style="--spine-w:${spineW}px;--spine-h:${spineH}px">
        <span class="spine-band is-top" aria-hidden="true"></span>
        <span class="spine-folio" aria-hidden="true">${AR(folioNo)}</span>
        <span class="spine-title" aria-hidden="true">${esc(shortTitle)}</span>
        <span class="spine-band is-bottom" aria-hidden="true"></span>
        ${n ? `<span class="spine-progress" aria-hidden="true"><i style="height:${s.pct}%"></i></span>` : ''}
      </button>`;
  }).join('');

  const b = activeBook;
  const n = unitCount(b);
  const planned = plannedCount(b);
  const s = PF.bookStats(b.id);
  const m = (window.BOOK_METHODS || {})[b.id];
  const tone = bookTone(b.domain);
  const folioNo = String(books.indexOf(b) + 1).padStart(2, '0');
  const flatUnits = b.parts.reduce((acc, p) => acc.concat(p.units.filter((u) => typeof u === 'object')), []);
  const doneMap = PF.results();
  const nextUnit = flatUnits.find((u) => !doneMap[u.id]) || flatUnits[0];
  const sampleUnits = flatUnits.slice(0, 4);
  const authorLine = [b.author, b.year ? AR(b.year) : ''].filter(Boolean).join(' · ') || 'مرجع جماعي';
  const isComplete = n > 0 && s.done === n;
  const ctaLabel = !nextUnit ? 'افتح المرجع ←' : (isComplete ? 'راجع المرجع ←' : (s.started > 0 ? `تابع: ${shortConstTitle(nextUnit.title, 26)} ←` : `ابدأ: ${shortConstTitle(nextUnit.title, 26)} ←`));
  const ctaHref = nextUnit && !isComplete ? `unit.html?u=${esc(nextUnit.id)}` : `book.html?b=${esc(b.id)}`;

  const activePos = Math.max(0, filteredList.findIndex((x) => x.id === activeBook.id));
  shelfShell.hidden = false;
  shelfShell.innerHTML = `
    <div class="shelf-stage">
      <div class="shelf-rail-wrap">
        <div class="shelf-head">
          <div class="shelf-head-copy">
            <span class="shelf-eyebrow">خزانة المجلدات</span>
            <span class="shelf-hint">اختر كعب المجلد لمعاينة بياناته أو استخدم الأسهم للتنقل</span>
          </div>
          <div class="shelf-nav-group" role="group" aria-label="التنقل بين المجلدات">
            <button type="button" class="shelf-step-btn" id="shelfPrevBtn" aria-label="المجلد السابق">→</button>
            <span class="shelf-pos tabular">${AR(activePos + 1)} / ${AR(filteredList.length)}</span>
            <button type="button" class="shelf-step-btn" id="shelfNextBtn" aria-label="المجلد التالي">←</button>
          </div>
        </div>
        <div class="shelf-rail" role="listbox" aria-label="كعوب المراجع في المكتبة" aria-orientation="horizontal">
          ${spinesHtml}
        </div>
        <div class="shelf-ledge" aria-hidden="true"></div>
      </div>

      <article class="shelf-inspector" id="shelfInspector" aria-live="polite">
        <div class="shelf-insp-cover-col">
          <a class="book-cover book-cover-lg ${tone}" href="book.html?b=${esc(b.id)}" aria-label="فتح كتاب ${esc(b.title)}">
            <span class="book-cover-motif" aria-hidden="true"></span>
            <div class="book-cover-top">
              <span class="book-cover-code">${esc(b.id)}</span>
              <span class="book-cover-folio">#${folioNo}</span>
            </div>
            <div>
              <div class="book-cover-title">${esc(b.title)}</div>
              <div class="book-cover-rule"></div>
              <div class="book-cover-en">${esc(b.en || '')}</div>
            </div>
          </a>
        </div>

        <div class="shelf-insp-body">
          <div class="book-kicker">
            <span>${esc(b.domain || 'مرجع')}</span>
            ${m && m.tag ? `<span class="book-kicker-sep" aria-hidden="true">·</span><span class="book-kicker-method">منهج: ${esc(m.tag)}</span>` : ''}
            <span class="book-kicker-sep" aria-hidden="true">·</span>
            <span>المجلد ${AR(folioNo)}</span>
          </div>
          <h3 class="shelf-insp-title">${esc(b.title)}</h3>
          ${b.en ? `<p class="shelf-insp-en" dir="ltr">${esc(b.en)}</p>` : ''}
          <p class="shelf-insp-author">${esc(authorLine)}</p>
          <p class="shelf-insp-blurb">${esc((m && m.approach) || b.blurb || '')}</p>

          <div class="shelf-insp-metrics">
            <div><span>الفصول</span><b class="tabular">${AR(b.parts.length)}</b></div>
            <div><span>وحدات جاهزة</span><b class="tabular">${AR(n)}${planned ? ` (+${AR(planned)})` : ''}</b></div>
            <div><span>الإنجاز</span><b class="tabular ${isComplete ? 'book-status-done' : ''}">${isComplete ? 'مكتمل ✓' : `${AR(s.done)}/${AR(s.total)}`}</b></div>
          </div>
          ${n ? `<div class="bar bar-sm shelf-insp-bar"><span style="width:${s.pct}%"></span></div>` : ''}

          ${sampleUnits.length ? `
            <div class="shelf-insp-units">
              <span class="shelf-insp-units-label">بوابات سريعة إلى الوحدات</span>
              <div class="const-unit-links">
                ${sampleUnits.map((u) => `<a href="unit.html?u=${esc(u.id)}">${esc(u.title)}</a>`).join('')}
              </div>
            </div>` : ''}

          <div class="shelf-insp-actions">
            <a class="btn btn-sm" href="${ctaHref}">${esc(ctaLabel)}</a>
            <a class="btn btn-sm btn-ghost" href="book.html?b=${esc(b.id)}">فهرس المرجع الكامل</a>
            <a class="shelf-insp-desk-link" href="book.html?b=${esc(b.id)}#researchDesk">بطاقة الإسناد</a>
          </div>
        </div>
      </article>
    </div>`;

  const orderedIds = filteredList.map((item) => item.id);
  const selectSpine = (id, shouldFocus) => {
    if (!id) return;
    selectedShelfBookId = id;
    renderShelf(filteredList, shouldFocus ? id : null);
  };

  const prevBtn = shelfShell.querySelector('#shelfPrevBtn');
  const nextBtn = shelfShell.querySelector('#shelfNextBtn');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const idx = Math.max(0, orderedIds.indexOf(activeBook.id));
      selectSpine(orderedIds[(idx - 1 + orderedIds.length) % orderedIds.length], false);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const idx = Math.max(0, orderedIds.indexOf(activeBook.id));
      selectSpine(orderedIds[(idx + 1) % orderedIds.length], false);
    });
  }

  shelfShell.querySelectorAll('.shelf-spine').forEach((el) => {
    el.addEventListener('click', () => selectSpine(el.dataset.bookId, false));
    el.addEventListener('keydown', (ev) => {
      const idx = orderedIds.indexOf(el.dataset.bookId);
      if (idx === -1) return;
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') {
        ev.preventDefault();
        selectSpine(orderedIds[(idx + 1) % orderedIds.length], true);
      } else if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        selectSpine(orderedIds[(idx - 1 + orderedIds.length) % orderedIds.length], true);
      } else if (ev.key === 'Home') {
        ev.preventDefault();
        selectSpine(orderedIds[0], true);
      } else if (ev.key === 'End') {
        ev.preventDefault();
        selectSpine(orderedIds[orderedIds.length - 1], true);
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        selectSpine(el.dataset.bookId, true);
      }
    });
  });

  if (restoreFocusId) {
    const nextEl = Array.from(shelfShell.querySelectorAll('.shelf-spine')).find((x) => x.dataset.bookId === restoreFocusId);
    if (nextEl && typeof nextEl.focus === 'function') {
      nextEl.focus({ preventScroll: true });
    }
  }
  const activeEl = Array.from(shelfShell.querySelectorAll('.shelf-spine')).find((x) => x.dataset.bookId === activeBook.id);
  if (activeEl && typeof activeEl.scrollIntoView === 'function') {
    const motionAttr = document.documentElement.getAttribute('data-motion');
    activeEl.scrollIntoView({ behavior: (motionAttr === 'reduced' || motionAttr === 'static') ? 'auto' : 'smooth', block: 'nearest', inline: 'nearest' });
  }
}

let lastViewMode = '';

function pulsePanelEnter(el) {
  if (!el || !el.classList) return;
  const M = window.TURJUMAN_MOTION;
  if (!M || typeof M.canAnimate !== 'function' || !M.canAnimate()) {
    el.classList.remove('om-panel-enter');
    return;
  }
  el.classList.remove('om-panel-enter');
  void el.offsetWidth;
  el.classList.add('om-panel-enter');
}

function isFiltered() {
  return activeDomain !== 'الكل' || activeStatus !== 'all' || activePath !== 'all' || query.trim().length > 0;
}

function paint(opts) {
  const useFlip = Boolean(opts && opts.flip);
  document.getElementById('statLine').textContent = formatLibStatLine();

  const q = query.trim().toLowerCase();
  const list = books.filter((b) => {
    const okDomain = activeDomain === 'الكل' || b.domain === activeDomain;
    const ready = unitCount(b);
    const s = PF.bookStats(b.id);
    const okStatus = matchesStatus(s, ready);
    const okPath = activePath === 'all'
      || activePath === 'active'
      || activePath === 'new'
      || (PATH_GROUPS[activePath] && PATH_GROUPS[activePath].has(b.domain));
    const hay = [b.title, b.en, b.author, b.domain, b.blurb].join(' ').toLowerCase();
    return okDomain && okStatus && okPath && (!q || hay.includes(q));
  });

  document.getElementById('libCountNote').textContent =
    `يعرض ${AR(list.length)} من أصل ${AR(books.length)} مرجعاً`;

  const resetBtn = document.getElementById('libResetFilters');
  if (resetBtn) resetBtn.hidden = !isFiltered();

  const host = document.getElementById('bookGrid');
  const shell = document.getElementById('constellationShell');
  const shelfShell = document.getElementById('shelfShell');
  const viewChanged = lastViewMode !== viewMode;
  lastViewMode = viewMode;

  const renderGridOrCat = () => {
    if (viewMode === 'catalogue') {
      host.hidden = false;
      host.className = 'book-catalogue';
      host.innerHTML = list.map((b) => {
        const n = unitCount(b);
        const s = PF.bookStats(b.id);
        const m = (window.BOOK_METHODS || {})[b.id];
        const tone = bookTone(b.domain);
        const authorLine = [b.author, b.year].filter(Boolean).join(' · ') || 'مرجع جماعي';
        return `
          <a class="cat-row ${tone} ${n ? '' : 'is-idle'}" data-flip-id="${esc(b.id)}" href="book.html?b=${esc(b.id)}">
            <span class="cat-code">${esc(b.id)}</span>
            <div class="cat-title">
              <strong>${esc(b.title)}</strong>
              <span dir="ltr">${esc(b.en || '')}</span>
            </div>
            <span class="cat-domain">${esc(b.domain || 'عام')}${m && m.tag ? ' · ' + esc(m.tag) : ''}</span>
            <span class="cat-author">${esc(authorLine)}</span>
            <div class="cat-prog">
              <span>${n ? `${AR(s.done)}/${AR(s.total)} وحدة` : 'قيد الإعداد'}</span>
              ${n ? `<div class="bar bar-sm"><span style="width:${s.pct}%"></span></div>` : ''}
            </div>
          </a>`;
      }).join('');
    } else {
      host.hidden = false;
      host.className = 'book-grid';
      host.innerHTML = list.map((b) => {
        const n = unitCount(b);
        const planned = plannedCount(b);
        const s = PF.bookStats(b.id);
        const m = (window.BOOK_METHODS || {})[b.id];
        const tone = bookTone(b.domain);
        const isComplete = n > 0 && s.done === n;
        const metaParts = [];
        if (b.author) metaParts.push(b.author);
        if (b.year) metaParts.push(b.year);
        const authorLine = metaParts.length ? metaParts.join(' · ') : 'مرجع جماعي / غير منسوب لمؤلف مفرد';

        const stateText = n > 0
          ? `${AR(n)} وحدة تفاعلية${planned ? ` · ${AR(planned)} قيد الإعداد` : ''}`
          : 'في قائمة الإعداد';

        const folioNo = String(books.indexOf(b) + 1).padStart(2, '0');
        return `
          <a class="book-card ${n ? '' : 'is-idle'}" data-flip-id="${esc(b.id)}" href="book.html?b=${esc(b.id)}">
            <div class="book-cover ${tone}" aria-hidden="true">
              <span class="book-cover-motif">${coverMotif(b.domain)}</span>
              <div class="book-cover-top">
                <span class="book-cover-code">${esc(b.id)}</span>
                <span class="book-cover-folio">#${folioNo}</span>
              </div>
              <div>
                <div class="book-cover-title">${esc(b.title)}</div>
                <div class="book-cover-rule"></div>
                <div class="book-cover-en">${esc(b.en || '')}</div>
              </div>
            </div>
            <div class="book-body">
              <div class="book-kicker">
                <span>${esc(b.domain || 'عام')}</span>
                ${m && m.tag ? `<span class="book-kicker-sep" aria-hidden="true">·</span><span class="book-kicker-method">منهج: ${esc(m.tag)}</span>` : ''}
              </div>
              <span class="book-title">${esc(b.title)}</span>
              <span class="book-en" dir="ltr">${esc(b.en || '')}</span>
              <span class="book-meta">${esc(authorLine)}</span>
              <div class="book-foot-row">
                <div class="book-progress-meta">
                  <span>${stateText}</span>
                  ${n ? `<strong class="${isComplete ? 'book-status-done' : ''}">${isComplete ? 'مكتمل ✓' : `${AR(s.done)}/${AR(s.total)}`}</strong>` : ''}
                </div>
                ${n ? `<div class="bar bar-sm"><span style="width:${s.pct}%"></span></div>` : ''}
              </div>
            </div>
          </a>`;
      }).join('');
    }
  };

  if (viewMode === 'constellation') {
    if (shelfShell) { shelfShell.hidden = true; shelfShell.innerHTML = ''; }
    host.hidden = true;
    host.innerHTML = '';
    renderConstellation(list);
    if (viewChanged) pulsePanelEnter(shell);
  } else if (viewMode === 'shelf') {
    if (shell) { shell.hidden = true; shell.innerHTML = ''; }
    host.hidden = true;
    host.innerHTML = '';
    renderShelf(list);
    if (viewChanged) pulsePanelEnter(shelfShell);
  } else {
    if (shell) { shell.hidden = true; shell.innerHTML = ''; }
    if (shelfShell) { shelfShell.hidden = true; shelfShell.innerHTML = ''; }
    const M = window.TURJUMAN_MOTION;
    if (useFlip && !viewChanged && M && typeof M.flipLayout === 'function') {
      M.flipLayout(host, '[data-flip-id]', renderGridOrCat, { keyAttr: 'data-flip-id', duration: 320 });
    } else {
      renderGridOrCat();
      if (viewChanged) pulsePanelEnter(host);
    }
  }

  document.getElementById('noBooks').hidden = list.length > 0;
  if (typeof PF.syncPageNumerals === 'function') PF.syncPageNumerals();
}

function syncPathButtons() {
  const wrap = document.getElementById('libGuidedPaths');
  if (!wrap) return;
  wrap.querySelectorAll('.lib-path-btn').forEach((b) => b.classList.toggle('is-on', b.dataset.path === activePath));
}

function resetAllFilters() {
  activeDomain = 'الكل';
  activeStatus = 'all';
  activePath = 'all';
  query = '';
  const searchEl = document.getElementById('libSearch');
  if (searchEl) searchEl.value = '';
  chips.querySelectorAll('.chip').forEach((c) => c.classList.toggle('is-on', c.dataset.d === 'الكل'));
  document.querySelectorAll('#statusTabs .status-tab').forEach((t) => t.classList.toggle('is-on', t.dataset.status === 'all'));
  syncPathButtons();
  paint({ flip: true });
}

const guidedPathsEl = document.getElementById('libGuidedPaths');
if (guidedPathsEl) {
  guidedPathsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.lib-path-btn');
    if (!btn) return;
    const p = btn.dataset.path || 'all';
    activePath = p;
    activeDomain = 'الكل';
    chips.querySelectorAll('.chip').forEach((c) => c.classList.toggle('is-on', c.dataset.d === 'الكل'));
    if (p === 'active' || p === 'new') {
      activeStatus = p;
    } else {
      activeStatus = 'all';
    }
    document.querySelectorAll('#statusTabs .status-tab').forEach((t) => t.classList.toggle('is-on', t.dataset.status === activeStatus));
    syncPathButtons();
    paint({ flip: true });
  });
}

chips.addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  activeDomain = btn.dataset.d;
  if (activePath !== 'active' && activePath !== 'new') activePath = 'all';
  syncPathButtons();
  chips.querySelectorAll('.chip').forEach((c) => c.classList.toggle('is-on', c === btn));
  paint({ flip: true });
});

document.getElementById('statusTabs').addEventListener('click', (e) => {
  const btn = e.target.closest('.status-tab');
  if (!btn) return;
  activeStatus = btn.dataset.status;
  if (activeStatus === 'active' || activeStatus === 'new') activePath = activeStatus;
  else if (activePath === 'active' || activePath === 'new') activePath = 'all';
  syncPathButtons();
  document.querySelectorAll('#statusTabs .status-tab').forEach((t) => t.classList.toggle('is-on', t === btn));
  paint({ flip: true });
});

viewTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('.status-tab');
  if (!btn) return;
  viewMode = btn.dataset.view;
  PF.setLibraryView(viewMode);
  viewTabs.querySelectorAll('.status-tab').forEach((t) => t.classList.toggle('is-on', t === btn));
  paint();
});

const libResetBtn = document.getElementById('libResetFilters');
if (libResetBtn) libResetBtn.addEventListener('click', resetAllFilters);

document.getElementById('libSearch').addEventListener('input', (e) => {
  query = e.target.value;
  paint({ flip: true });
});

window.addEventListener('turjuman:prefs', () => paint());

paint();
