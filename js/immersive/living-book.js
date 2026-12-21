/**
 * TURJUMAN V5 — OMEGA 3D Living Manuscript (المخطوط الحيّ)
 * Procedural interactive 3D emerald leather Arabic codex built with genuine
 * beveled ExtrudeGeometry boards, articulated rounded spine & raised cord ribs,
 * sculpted ivory page block with fine layered rims, beveled brass corner bosses
 * with domed rivets, real-time deformable turning pages across 3 bilingual
 * Arabic/English spreads, and a multi-segment deformable silk bookmark ribbon.
 * Zero CDN / zero GLB / software-WebGL safe / full disposal & fallback.
 */
import * as THREE from '../../vendor/three/three.module.js';
import {
  createLeatherPBR,
  createFrontCoverPBR,
  createBackCoverPBR,
  createSpinePBR,
  createEndpaperTexture,
  createPageEdgePBR,
  createPaperMicroPBR,
  createManuscriptPageTexture,
  createSilkRibbonPBR,
  createContactShadowTexture,
  SPREAD_CONTENT
} from './book-textures.js';
import {
  createBeveledBoardGeometry,
  createCoverFaceGeometry,
  createCornerBossGeometry,
  createSculptedPageBlockGeometry,
  createDeformablePagePair,
  deformPagePair,
  createDeformableRibbonGeometry,
  deformRibbon
} from './book-geometry.js';

const MOUNT_ID = 'livingBookCanvasMount';
const STAGE_ID = 'livingBookStage';
const FALLBACK_ID = 'livingBookFallback';
const TOGGLE_BTN_ID = 'bookToggleBtn';
const FLIP_BTN_ID = 'bookFlipBtn';
const RESET_BTN_ID = 'bookResetBtn';

// Codex dimensions (world units)
const BOOK_W = 2.18;
const BOOK_H = 2.98;
const COVER_T = 0.092;
const PAGES_W = 2.04;
const PAGES_H = 2.82;
const PAGES_T = 0.36;
const BOOK_T = PAGES_T + COVER_T * 2;
const HALF_W = BOOK_W / 2;
const HALF_T = BOOK_T / 2;

// Balanced 3/4 product-photography hero angle showing cover, gilded fore-edge, and spine ribs
const REST_ROT = { x: -0.14, y: -0.38, z: 0.028 };
const OPEN_ROOT_ROT = { x: -0.09, y: -0.12, z: 0.01 };

function detectWebGL() {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return { supported: false, software: false };
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
      : String(gl.getParameter(gl.RENDERER) || '');
    const software = /swiftshader|llvmpipe|softpipe|software|mesa|basic render|subzero/i.test(gpu);
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return { supported: true, software };
  } catch {
    return { supported: false, software: false };
  }
}

function getMotionMode() {
  const m = document.documentElement.getAttribute('data-motion');
  if (m === 'static') return 'static';
  if (m === 'reduced') return 'reduced';
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'reduced';
    }
  } catch { /* ignore */ }
  return 'full';
}

function getThemeName() {
  return document.documentElement.getAttribute('data-theme') || 'dark';
}

function is3dEnabled() {
  return document.documentElement.getAttribute('data-3d') !== 'off';
}

function isFocusMode() {
  return document.documentElement.classList.contains('focus-mode');
}

/**
 * Custom procedural photography-studio PMREM environment (zero external HDRI).
 * Gives authentic softbox streaks on gold foil stamping and beveled brass corners
 * without harsh pure-white washout.
 */
function buildStudioEnvironment(pmrem) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0c1713);

  const panels = [
    // Warm main softbox (upper front-right)
    { pos: [6, 5, 7], size: [7, 4.5], color: 0xffe4b8, intensity: 3.1 },
    // Cool-emerald secondary fill card (left)
    { pos: [-7, 2.5, 4], size: [6, 5], color: 0x9fc4b6, intensity: 1.45 },
    // Subtle overhead diffuser strip
    { pos: [0, 8, 1], size: [9, 3], color: 0xf4ead4, intensity: 1.3 },
    // Restrained antique-gold rim strip (rear-left)
    { pos: [-6, 1.5, -6], size: [5, 3.5], color: 0xe2bc73, intensity: 2.2 },
    // Ground dark bounce absorber
    { pos: [0, -5, 0], size: [14, 14], color: 0x101c17, intensity: 0.7 }
  ];

  const geos = [];
  const mats = [];
  for (const p of panels) {
    const g = new THREE.PlaneGeometry(p.size[0], p.size[1]);
    const c = new THREE.Color(p.color).multiplyScalar(p.intensity);
    const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(p.pos[0], p.pos[1], p.pos[2]);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
    geos.push(g);
    mats.push(m);
  }

  const rt = pmrem.fromScene(envScene, 0.045);
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  return rt;
}

export function createLivingBookController() {
  const mount = document.getElementById(MOUNT_ID);
  const stage = document.getElementById(STAGE_ID);
  const fallback = document.getElementById(FALLBACK_ID);
  const toggleBtn = document.getElementById(TOGGLE_BTN_ID);
  const flipBtn = document.getElementById(FLIP_BTN_ID);
  const resetBtn = document.getElementById(RESET_BTN_ID);

  if (!mount || !stage) return null;

  const cap = detectWebGL();
  if (!cap.supported || !is3dEnabled()) {
    stage.classList.add('is-fallback');
    if (fallback) fallback.hidden = false;
    return {
      isOpen: () => false,
      toggleOpen: () => {},
      setOpen: () => {},
      turnNext: () => {},
      nextSpread: () => {},
      turnPrev: () => {},
      getSpread: () => 0,
      updateSpreads: () => {},
      openAndNavigate: (href) => { if (href) window.location.href = href; },
      reset: () => {},
      resetView: () => {},
      destroy: () => {},
      getDiagnostics: () => ({ webgl: false, software: cap.software, fallback: true, contentMode: 'editorial-fallback' })
    };
  }

  let disposed = false;
  let contextLost = false;
  let isVisible = true;
  let isTabVisible = !document.hidden;
  let isOpen = false;
  let openProgress = 0;
  let openTarget = 0;
  let activeSpread = 0;          // 0 .. SPREAD_CONTENT.length - 1
  let currentSpreads = SPREAD_CONTENT.slice();
  let contentMode = 'editorial-fallback';
  const pageStates = [0, 0, 0];  // each leaf's current turnT ∈ [0, 1]
  const pageTargets = [0, 0, 0]; // target turnT ∈ [0, 1]
  let swayClock = 0;
  let navPendingHref = null;
  let navTimer = 0;

  const pointer = { targetX: 0, targetY: 0, curX: 0, curY: 0 };
  const disposableGeos = [];
  const disposableMats = [];
  const disposableTexs = [];

  const trackGeo = (g) => { disposableGeos.push(g); return g; };
  const trackMat = (m) => { disposableMats.push(m); return m; };
  const trackTex = (t) => { disposableTexs.push(t); return t; };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !cap.software,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    stage.classList.add('is-fallback');
    if (fallback) fallback.hidden = false;
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.setPixelRatio(cap.software ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !cap.software;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'living-book-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  mount.innerHTML = '';
  mount.appendChild(renderer.domElement);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const scene = new THREE.Scene();

  // Balanced perspective hero composition showing cover, gilded page edges, and spine depth
  const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 40);
  camera.position.set(-0.26, 0.62, 7.15);
  camera.lookAt(0, -0.1, 0);

  // Studio reflection environment for realistic gold foil & leather sheen
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRt = buildStudioEnvironment(pmrem);
  scene.environment = envRt.texture;
  scene.environmentIntensity = 0.78;

  // Cinematic 3-point product photography lighting rig
  const hemi = new THREE.HemisphereLight(0xcce2d9, 0x13221c, 0.62);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffe5ba, 1.95);
  keyLight.position.set(3.4, 4.6, 5.2);
  keyLight.castShadow = !cap.software;
  if (!cap.software) {
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -3.8;
    keyLight.shadow.camera.right = 3.8;
    keyLight.shadow.camera.top = 3.8;
    keyLight.shadow.camera.bottom = -3.8;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.022;
    keyLight.shadow.radius = 3;
  }
  scene.add(keyLight);

  // Gentle cool fill opposite key so shadow-side emerald stays luminous and sculptural
  const fillLight = new THREE.DirectionalLight(0xa3c9bc, 0.56);
  fillLight.position.set(-4.2, 1.6, 3.8);
  scene.add(fillLight);

  // Restrained antique-gold rim light highlighting beveled cover edges & gilded fore-edge
  const rimLight = new THREE.DirectionalLight(0xe4c27f, 0.96);
  rimLight.position.set(-4.4, 2.2, -3.2);
  scene.add(rimLight);

  /* ---------- Procedural PBR Texture Sets ---------- */
  const leatherPBR = createLeatherPBR(maxAniso);
  trackTex(leatherPBR.colorTex);
  trackTex(leatherPBR.bumpTex);
  trackTex(leatherPBR.roughTex);

  let frontPBR = createFrontCoverPBR(leatherPBR, maxAniso);
  const backPBR = createBackCoverPBR(leatherPBR, maxAniso);
  [backPBR.colorTex, backPBR.metalTex, backPBR.roughTex, backPBR.bumpTex].forEach(trackTex);

  const spinePBR = createSpinePBR(leatherPBR, maxAniso);
  [spinePBR.colorTex, spinePBR.metalTex, spinePBR.roughTex].forEach(trackTex);

  const endpaperTex = trackTex(createEndpaperTexture(maxAniso));
  const edgePBRH = createPageEdgePBR(maxAniso, false);
  const edgePBRV = createPageEdgePBR(maxAniso, true);
  [edgePBRH.colorTex, edgePBRH.bumpTex, edgePBRH.roughTex, edgePBRV.colorTex, edgePBRV.bumpTex, edgePBRV.roughTex].forEach(trackTex);

  const paperMicro = createPaperMicroPBR(maxAniso);
  trackTex(paperMicro.bumpTex);
  trackTex(paperMicro.roughTex);

  let spreadTextures = currentSpreads.map((sp, idx) => ({
    right: createManuscriptPageTexture(maxAniso, 'right', idx, sp),
    left: createManuscriptPageTexture(maxAniso, 'left', idx, sp)
  }));

  const silkPBR = createSilkRibbonPBR(maxAniso);
  trackTex(silkPBR.colorTex);
  trackTex(silkPBR.bumpTex);

  const shadowTex = trackTex(createContactShadowTexture());

  /* ---------- Restrained Physically Based Materials ---------- */
  const leatherMat = trackMat(new THREE.MeshPhysicalMaterial({
    map: leatherPBR.colorTex,
    bumpMap: leatherPBR.bumpTex,
    bumpScale: 0.014,
    roughnessMap: leatherPBR.roughTex,
    roughness: 1.0,
    metalness: 0.04,
    sheen: 0.22,
    sheenColor: new THREE.Color(0x286b58),
    sheenRoughness: 0.72
  }));

  const frontFaceMat = trackMat(new THREE.MeshPhysicalMaterial({
    map: frontPBR.colorTex,
    metalnessMap: frontPBR.metalTex,
    roughnessMap: frontPBR.roughTex,
    bumpMap: frontPBR.bumpTex,
    bumpScale: 0.016,
    metalness: 1.0,
    roughness: 1.0,
    sheen: 0.16,
    sheenColor: new THREE.Color(0x2a6d5a),
    sheenRoughness: 0.74
  }));

  const backFaceMat = trackMat(new THREE.MeshPhysicalMaterial({
    map: backPBR.colorTex,
    metalnessMap: backPBR.metalTex,
    roughnessMap: backPBR.roughTex,
    bumpMap: backPBR.bumpTex,
    bumpScale: 0.015,
    metalness: 1.0,
    roughness: 1.0,
    sheen: 0.15,
    sheenColor: new THREE.Color(0x266251),
    sheenRoughness: 0.76
  }));

  const spineMat = trackMat(new THREE.MeshPhysicalMaterial({
    map: spinePBR.colorTex,
    metalnessMap: spinePBR.metalTex,
    roughnessMap: spinePBR.roughTex,
    bumpMap: leatherPBR.bumpTex,
    bumpScale: 0.014,
    metalness: 1.0,
    roughness: 1.0,
    sheen: 0.22,
    sheenColor: new THREE.Color(0x2b705c),
    sheenRoughness: 0.7
  }));

  const endpaperMat = trackMat(new THREE.MeshStandardMaterial({
    map: endpaperTex,
    roughness: 0.8,
    metalness: 0.04
  }));

  const brassMat = trackMat(new THREE.MeshPhysicalMaterial({
    color: 0xd6b066,
    metalness: 0.9,
    roughness: 0.3,
    clearcoat: 0.16,
    clearcoatRoughness: 0.38
  }));

  const pageEdgeMatH = trackMat(new THREE.MeshStandardMaterial({
    map: edgePBRH.colorTex,
    bumpMap: edgePBRH.bumpTex,
    bumpScale: 0.012,
    roughnessMap: edgePBRH.roughTex,
    roughness: 1.0,
    metalness: 0.14
  }));

  const pageEdgeMatV = trackMat(new THREE.MeshStandardMaterial({
    map: edgePBRV.colorTex,
    bumpMap: edgePBRV.bumpTex,
    bumpScale: 0.012,
    roughnessMap: edgePBRV.roughTex,
    roughness: 1.0,
    metalness: 0.14
  }));

  const createPaperMat = (tex) => trackMat(new THREE.MeshStandardMaterial({
    map: tex,
    bumpMap: paperMicro.bumpTex,
    bumpScale: 0.005,
    roughnessMap: paperMicro.roughTex,
    roughness: 1.0,
    metalness: 0.0,
    side: THREE.FrontSide
  }));

  // Base left-side folio visible underneath turning pages (parallel English specimen)
  const baseRightPaperMat = createPaperMat(spreadTextures[spreadTextures.length - 1].left);
  const ribbonMat = trackMat(new THREE.MeshPhysicalMaterial({
    map: silkPBR.colorTex,
    bumpMap: silkPBR.bumpTex,
    bumpScale: 0.008,
    roughness: 0.56,
    metalness: 0.04,
    sheen: 0.72,
    sheenColor: new THREE.Color(0xb84c5d),
    sheenRoughness: 0.48,
    side: THREE.DoubleSide
  }));

  const ringMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xc9a663,
    metalness: 0.88,
    roughness: 0.34,
    transparent: true,
    opacity: 0.32
  }));

  /* ---------- Composite Procedural Codex Hierarchy ---------- */
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const bookRoot = new THREE.Group();
  bookRoot.rotation.set(REST_ROT.x, REST_ROT.y, REST_ROT.z);
  worldGroup.add(bookRoot);

  // Reusable beveled geometries
  const boardGeo = trackGeo(createBeveledBoardGeometry(BOOK_W, BOOK_H, COVER_T, 0.056, 0.018));
  const faceGeo = trackGeo(createCoverFaceGeometry(BOOK_W - 0.042, BOOK_H - 0.042, 0.044, 0.012));
  const cornerBossGeo = trackGeo(createCornerBossGeometry(0.26, 0.068, COVER_T + 0.022));
  const rivetGeo = trackGeo(new THREE.SphereGeometry(0.014, 10, 8));

  // Helper to attach ornate beveled brass corner boss with 2 domed rivets
  const addCornerBoss = (parent, x, y, z, rotZ) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.z = rotZ;
    const boss = new THREE.Mesh(cornerBossGeo, brassMat);
    g.add(boss);
    // Tiny domed brass rivets on both outer and inner plates
    const r1 = new THREE.Mesh(rivetGeo, brassMat);
    r1.position.set(0.185, -0.034, COVER_T / 2 + 0.01);
    const r2 = new THREE.Mesh(rivetGeo, brassMat);
    r2.position.set(0.034, -0.185, COVER_T / 2 + 0.01);
    const r3 = new THREE.Mesh(rivetGeo, brassMat);
    r3.position.set(0.185, -0.034, -COVER_T / 2 - 0.01);
    const r4 = new THREE.Mesh(rivetGeo, brassMat);
    r4.position.set(0.034, -0.185, -COVER_T / 2 - 0.01);
    g.add(r1, r2, r3, r4);
    parent.add(g);
  };

  // 1. Back Cover Hinge Assembly (settles gently backward when book opens)
  const backHinge = new THREE.Group();
  backHinge.position.set(HALF_W, 0, -HALF_T + COVER_T / 2);
  bookRoot.add(backHinge);

  const backBoard = new THREE.Mesh(boardGeo, leatherMat);
  backBoard.position.set(-HALF_W, 0, 0);
  backBoard.castShadow = !cap.software;
  backBoard.receiveShadow = !cap.software;
  backHinge.add(backBoard);

  // Outer back leather face (with blind-tooled gold medallion)
  const backOuterFace = new THREE.Mesh(faceGeo, backFaceMat);
  backOuterFace.position.set(-HALF_W, 0, -COVER_T / 2 - 0.0015);
  backOuterFace.rotation.y = Math.PI;
  backHinge.add(backOuterFace);

  // Inner marbled endpaper on back cover
  const backInnerFace = new THREE.Mesh(faceGeo, endpaperMat);
  backInnerFace.position.set(-HALF_W, 0, COVER_T / 2 + 0.0015);
  backHinge.add(backInnerFace);

  // Back fore-edge beveled brass corner bosses (tucked flush against rounded leather)
  addCornerBoss(backHinge, -BOOK_W + 0.014, BOOK_H / 2 - 0.014, 0, 0);
  addCornerBoss(backHinge, -BOOK_W + 0.014, -BOOK_H / 2 + 0.014, 0, Math.PI / 2);

  // 2. Sculpted Ivory Page Block with subtle codex camber & gilded edges
  const pagesGeo = trackGeo(createSculptedPageBlockGeometry(PAGES_W, PAGES_H, PAGES_T));
  const pagesMesh = new THREE.Mesh(pagesGeo, [
    pageEdgeMatH,      // +X spine
    pageEdgeMatH,      // -X gilded fore-edge
    pageEdgeMatV,      // +Y top gilded edge
    pageEdgeMatV,      // -Y bottom gilded edge
    baseRightPaperMat, // +Z base right folio visible beneath turning pages
    pageEdgeMatH       // -Z underside
  ]);
  pagesMesh.position.set(HALF_W - PAGES_W / 2 - 0.024, 0, 0);
  pagesMesh.castShadow = !cap.software;
  pagesMesh.receiveShadow = !cap.software;
  bookRoot.add(pagesMesh);

  // Fine stepped rim strips along fore-edge to catch grazing key/rim highlights
  const stripGeo = trackGeo(new THREE.BoxGeometry(0.008, PAGES_H - 0.04, 0.006));
  const foreStrips = new THREE.InstancedMesh(stripGeo, pageEdgeMatH, 7);
  const _dummy = new THREE.Object3D();
  for (let i = 0; i < 7; i++) {
    const zPos = -PAGES_T * 0.4 + (i / 6) * PAGES_T * 0.8;
    _dummy.position.set(HALF_W - PAGES_W - 0.022 + (i % 2) * 0.004, 0, zPos);
    _dummy.updateMatrix();
    foreStrips.setMatrixAt(i, _dummy.matrix);
  }
  foreStrips.instanceMatrix.needsUpdate = true;
  foreStrips.computeBoundingSphere();
  bookRoot.add(foreStrips);

  // 3. Articulated Rounded Spine Assembly on RIGHT (+X) — proper Arabic RTL codex
  const spineGroup = new THREE.Group();
  spineGroup.position.set(HALF_W - 0.008, 0, 0);
  bookRoot.add(spineGroup);

  const spineRadius = BOOK_T / 2 + 0.018;
  const spineGeo = trackGeo(new THREE.CylinderGeometry(spineRadius, spineRadius, BOOK_H - 0.01, 28, 1, false, 0, Math.PI));
  const spineMesh = new THREE.Mesh(spineGeo, spineMat);
  spineMesh.castShadow = !cap.software;
  spineMesh.receiveShadow = !cap.software;
  spineGroup.add(spineMesh);

  // Gold-tooled spine caps (headcap & tailcap fillets)
  const capGeo = trackGeo(new THREE.TorusGeometry(spineRadius + 0.004, 0.012, 10, 28, Math.PI));
  [BOOK_H / 2 - 0.03, -BOOK_H / 2 + 0.03].forEach((cy) => {
    const capMesh = new THREE.Mesh(capGeo, brassMat);
    capMesh.rotation.set(Math.PI / 2, Math.PI / 2, 0);
    capMesh.rotation.order = 'YXZ';
    capMesh.position.set(0, cy, 0);
    spineGroup.add(capMesh);
  });

  // Five sculpted raised cord ribs across spine
  const ribGeo = trackGeo(new THREE.TorusGeometry(spineRadius + 0.008, 0.021, 12, 28, Math.PI));
  const ribsGroup = new THREE.Group();
  ribsGroup.rotation.y = Math.PI / 2;
  [-1.06, -0.53, 0, 0.53, 1.06].forEach((yPos) => {
    const rib = new THREE.Mesh(ribGeo, brassMat);
    rib.position.set(0, yPos, 0);
    rib.rotation.x = Math.PI / 2;
    ribsGroup.add(rib);
  });
  spineGroup.add(ribsGroup);

  // Woven burgundy silk endbands (headband & tailband) tucked inside the gutter
  const bandGeo = trackGeo(new THREE.CylinderGeometry(spineRadius * 0.86, spineRadius * 0.86, 0.05, 18, 1, false, 0, Math.PI));
  [BOOK_H / 2 - 0.036, -BOOK_H / 2 + 0.036].forEach((by) => {
    const band = new THREE.Mesh(bandGeo, ribbonMat);
    band.position.set(-0.034, by, 0);
    spineGroup.add(band);
  });

  // 4. Front Cover Hinge Assembly anchored at RIGHT spine (+X)
  const frontHinge = new THREE.Group();
  frontHinge.position.set(HALF_W, 0, HALF_T - COVER_T / 2);
  bookRoot.add(frontHinge);

  const frontBoard = new THREE.Mesh(boardGeo, leatherMat);
  frontBoard.position.set(-HALF_W, 0, 0);
  frontBoard.castShadow = !cap.software;
  frontBoard.receiveShadow = !cap.software;
  frontHinge.add(frontBoard);

  // Outer emerald morocco + hot-stamped Arabic gold foil face
  const frontOuterFace = new THREE.Mesh(faceGeo, frontFaceMat);
  frontOuterFace.position.set(-HALF_W, 0, COVER_T / 2 + 0.0015);
  frontHinge.add(frontOuterFace);

  // Inner marbled endpaper on front cover (visible when open!)
  const frontInnerFace = new THREE.Mesh(faceGeo, endpaperMat);
  frontInnerFace.position.set(-HALF_W, 0, -COVER_T / 2 - 0.0015);
  frontInnerFace.rotation.y = Math.PI;
  frontHinge.add(frontInnerFace);

  // Front fore-edge beveled antique-gold corner bosses with rivets (tucked flush)
  addCornerBoss(frontHinge, -BOOK_W + 0.014, BOOK_H / 2 - 0.014, 0, 0);
  addCornerBoss(frontHinge, -BOOK_W + 0.014, -BOOK_H / 2 + 0.014, 0, Math.PI / 2);

  // 5. Three Real-Time Deformable Bilingual Turning Leaves (true RTL order: Arabic RIGHT / English LEFT)
  const turningLeaves = [];
  const leafW = PAGES_W - 0.04;
  const leafH = PAGES_H - 0.03;

  for (let i = 0; i < 3; i++) {
    const pair = createDeformablePagePair(leafW, leafH, 28, 8);
    trackGeo(pair.frontGeo);
    trackGeo(pair.backGeo);

    // When leaf i turns from left (-X) to right (+X):
    // - back face (facing viewer on RIGHT stack) shows Arabic page of spread i
    // - front face (facing viewer on LEFT stack BEFORE turning) shows English page of spread (i-1)
    const rightSpreadIdx = i % spreadTextures.length;
    const leftSpreadIdx = i === 0 ? 0 : (i - 1) % spreadTextures.length;
    const fMat = createPaperMat(spreadTextures[leftSpreadIdx].left);
    const bMat = createPaperMat(spreadTextures[rightSpreadIdx].right);

    const fMesh = new THREE.Mesh(pair.frontGeo, fMat);
    const bMesh = new THREE.Mesh(pair.backGeo, bMat);
    fMesh.castShadow = !cap.software;
    fMesh.receiveShadow = !cap.software;
    bMesh.castShadow = !cap.software;
    bMesh.receiveShadow = !cap.software;

    const leafGroup = new THREE.Group();
    // Anchor right inside spine gutter edge (+X) with staggered resting Z
    leafGroup.position.set(HALF_W - 0.034, 0, PAGES_T / 2 + 0.008);
    leafGroup.add(fMesh, bMesh);
    bookRoot.add(leafGroup);

    turningLeaves.push({
      pair,
      group: leafGroup,
      fMat,
      bMat,
      rightSpreadIdx,
      leftSpreadIdx,
      baseStackZ: 0.036 - i * 0.012,
      // When flipped to RIGHT side (+X), stack well in front of the lowered open front cover!
      settledLeftZ: 0.02 + i * 0.018,
      restArch: 0.038 + (2 - i) * 0.008
    });
  }

  // 6. Multi-Segment Deformable Burgundy Silk Bookmark Ribbon with Swallowtail Notch
  const ribbonObj = createDeformableRibbonGeometry(0.145, 0.78, 18);
  trackGeo(ribbonObj.geo);
  const ribbonMesh = new THREE.Mesh(ribbonObj.geo, ribbonMat);
  ribbonMesh.position.set(0.28, -PAGES_H / 2 + 0.09, PAGES_T / 2 + 0.004);
  ribbonMesh.rotation.set(-0.16, 0.04, 0.04);
  ribbonMesh.castShadow = !cap.software;
  bookRoot.add(ribbonMesh);

  // 7. Subtle Observatory Brass Compass Ring framing beneath the codex
  const ringGroup = new THREE.Group();
  ringGroup.position.set(0, -1.78, -0.2);
  ringGroup.rotation.x = Math.PI / 2 - 0.18;
  const outerRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.78, 0.009, 8, 96)), ringMat);
  const innerRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.42, 0.006, 8, 84)), ringMat);
  ringGroup.add(outerRing, innerRing);
  const tickGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.012, 0.01));
  for (let i = 0; i < 8; i++) {
    const tick = new THREE.Mesh(tickGeo, ringMat);
    const a = (i * Math.PI) / 4;
    tick.position.set(Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0);
    tick.rotation.z = a;
    ringGroup.add(tick);
  }
  worldGroup.add(ringGroup);

  // 8. Dynamic Soft Grounded Contact Shadow (widens smoothly as the spread opens)
  const shadowMat = trackMat(new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.64,
    depthWrite: false
  }));
  const shadowPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.4, 2.3)), shadowMat);
  shadowPlane.position.set(0, -1.76, -0.15);
  shadowPlane.rotation.x = -Math.PI / 2 + 0.14;
  worldGroup.add(shadowPlane);

  /* ---------- Theme Synchronization ---------- */
  function syncThemeLighting() {
    const theme = getThemeName();
    const isLight = theme === 'light' || theme === 'reading';
    if (isLight) {
      hemi.intensity = 0.78;
      keyLight.intensity = 1.72;
      fillLight.intensity = 0.68;
      rimLight.intensity = 0.74;
      scene.environmentIntensity = 0.7;
      ringMat.opacity = 0.24;
      renderer.toneMappingExposure = 0.94;
    } else {
      hemi.intensity = 0.62;
      keyLight.intensity = 1.95;
      fillLight.intensity = 0.56;
      rimLight.intensity = 0.96;
      scene.environmentIntensity = 0.78;
      ringMat.opacity = 0.32;
      renderer.toneMappingExposure = 0.98;
    }
    requestRender();
  }

  /* ---------- Font-Ready Arabic Cover Foil Rebuild ---------- */
  let fontsReady = false;
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (disposed) return;
      fontsReady = true;
      const fresh = createFrontCoverPBR(leatherPBR, maxAniso);
      frontFaceMat.map = fresh.colorTex;
      frontFaceMat.metalnessMap = fresh.metalTex;
      frontFaceMat.roughnessMap = fresh.roughTex;
      frontFaceMat.bumpMap = fresh.bumpTex;
      frontFaceMat.needsUpdate = true;
      [frontPBR.colorTex, frontPBR.metalTex, frontPBR.roughTex, frontPBR.bumpTex].forEach((t) => t.dispose());
      frontPBR = fresh;
      rebuildSpreadTextures(currentSpreads);
      requestRender();
    }).catch(() => { /* ignore font errors */ });
  }

  /* ---------- Resize ---------- */
  let baseCamZ = 7.15;
  function resize() {
    if (disposed) return;
    const rect = mount.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width));
    const h = Math.max(260, Math.round(rect.height));
    camera.aspect = w / h;
    baseCamZ = w < 380 ? 7.75 : 7.15;
    camera.position.z = baseCamZ + openProgress * 1.18;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    requestRender();
  }

  /* ---------- On-Demand Render Scheduler (Software-WebGL Safe) ---------- */
  let rafId = 0;
  let paceTimer = 0;
  let dirty = false;
  let lastTime = performance.now();

  function afterDraw(gl, onReady) {
    if (disposed || !gl || typeof gl.fenceSync !== 'function') {
      paceTimer = window.setTimeout(onReady, 80);
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(fallbackTimer);
      onReady();
    };
    const fallbackTimer = window.setTimeout(finish, 80);
    try {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || done) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = gl.clientWaitSync(sync, 0, 0);
        if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED || status === gl.WAIT_FAILED) {
          gl.deleteSync(sync);
          paceTimer = window.setTimeout(finish, 16);
        } else {
          paceTimer = window.setTimeout(poll, 16);
        }
      };
      paceTimer = window.setTimeout(poll, 16);
    } catch {
      finish();
    }
  }

  function applyBookPose(dt) {
    const mode = getMotionMode();
    const allowMotion = mode === 'full';
    const smooth = mode === 'static' ? 1 : 1 - Math.exp(-dt * (cap.software ? 9.5 : 6.4));
    const pageSmooth = mode === 'static' ? 1 : 1 - Math.exp(-dt * (cap.software ? 7.8 : 4.8));

    // Damped pointer parallax (clamped editorial feel, off in reduced/static)
    const ptFactor = allowMotion ? 1 : 0;
    pointer.curX += (pointer.targetX * ptFactor - pointer.curX) * smooth;
    pointer.curY += (pointer.targetY * ptFactor - pointer.curY) * smooth;

    // Book opening progress
    const prevOpen = openProgress;
    openProgress += (openTarget - openProgress) * smooth;
    if (Math.abs(openTarget - openProgress) < 0.003) openProgress = openTarget;

    const e = 1 - Math.pow(1 - openProgress, 3);

    // Coordinated codex articulation:
    // Front cover swings right (RTL) AND drops smoothly behind the turned page stack
    // so the opened cover lies coplanar with the back board (ZERO page clipping!).
    frontHinge.rotation.y = e * Math.PI * 0.96;
    frontHinge.position.z = (HALF_T - COVER_T / 2) * (1 - e) + (-HALF_T + COVER_T / 2) * e;
    spineGroup.rotation.y = e * Math.PI * 0.34;
    spineGroup.position.z = -e * (HALF_T - COVER_T * 0.45);
    backHinge.rotation.y = -e * Math.PI * 0.03;

    // Gentle framing shift & camera dolly so the full 2-page spread stays centered with generous margins
    const baseRotX = REST_ROT.x + (OPEN_ROOT_ROT.x - REST_ROT.x) * e;
    const baseRotY = REST_ROT.y + (OPEN_ROOT_ROT.y - REST_ROT.y) * e;
    const baseRotZ = REST_ROT.z + (OPEN_ROOT_ROT.z - REST_ROT.z) * e;

    bookRoot.rotation.set(
      baseRotX + pointer.curY * 0.12,
      baseRotY + pointer.curX * 0.18,
      baseRotZ
    );
    bookRoot.position.x = -1.09 * e;
    bookRoot.position.y = 0.05 * e;

    camera.position.x = -0.26 * (1 - e);
    camera.position.z = baseCamZ + e * 1.52;
    camera.lookAt(0, -0.1 + e * 0.12, 0);

    // Real-time deformable turning pages (no rigid plane rotation!)
    let pagesMoving = false;
    for (let i = 0; i < turningLeaves.length; i++) {
      const leaf = turningLeaves[i];
      const desired = isOpen ? pageTargets[i] : 0;
      const prev = pageStates[i];
      pageStates[i] += (desired - prev) * pageSmooth;
      if (Math.abs(desired - pageStates[i]) < 0.0025) pageStates[i] = desired;
      if (Math.abs(desired - pageStates[i]) > 0.0025 || Math.abs(pageStates[i] - prev) > 0.0004) {
        pagesMoving = true;
      }

      leaf.group.visible = e > 0.03;
      if (leaf.group.visible) {
        const effT = i === 0 ? Math.max(pageStates[i], Math.min(1, e * 1.08) * 0.96) : pageStates[i];
        deformPagePair(leaf.pair, effT, leaf.restArch, leaf.baseStackZ, 0.008 * (1 - effT), leaf.settledLeftZ);
      }
    }

    // Dynamic silk bookmark ribbon deformation & sway
    if (allowMotion && (openProgress > 0.01 || pagesMoving || Math.abs(pointer.curX) > 0.01)) {
      swayClock += dt;
    }
    deformRibbon(ribbonObj, e, swayClock, pointer.curX);

    // Compass ring subtle counter-rotation
    ringGroup.rotation.z = pointer.curX * 0.07 + e * 0.24;

    // Dynamic grounded contact shadow widens & softens as the codex opens
    const theme = getThemeName();
    const baseShadowOp = theme === 'light' || theme === 'reading' ? 0.34 : 0.64;
    shadowPlane.scale.set(1 + e * 0.58, 1 + e * 0.08, 1);
    shadowPlane.position.x = -0.06 * e;
    shadowMat.opacity = baseShadowOp * (1 - e * 0.16);

    const moving =
      pagesMoving ||
      Math.abs(openTarget - openProgress) > 0.003 ||
      Math.abs(pointer.targetX * ptFactor - pointer.curX) > 0.003 ||
      Math.abs(pointer.targetY * ptFactor - pointer.curY) > 0.003 ||
      Math.abs(openProgress - prevOpen) > 0.0005;

    if (navPendingHref && openProgress >= 0.92) {
      const href = navPendingHref;
      navPendingHref = null;
      window.clearTimeout(navTimer);
      window.location.href = href;
    }

    return moving;
  }

  function frame() {
    rafId = 0;
    if (disposed || contextLost || !isVisible || !isTabVisible || isFocusMode()) return;

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    dirty = false;

    const stillMoving = applyBookPose(dt);
    renderer.render(scene, camera);

    if (stillMoving || dirty) {
      if (cap.software) {
        afterDraw(renderer.getContext(), () => {
          if (!disposed && !rafId && isVisible && isTabVisible && !isFocusMode()) {
            rafId = window.requestAnimationFrame(frame);
          }
        });
      } else {
        rafId = window.requestAnimationFrame(frame);
      }
    }
  }

  function requestRender() {
    if (disposed || contextLost || isFocusMode()) return;
    dirty = true;
    if (!rafId && isVisible && isTabVisible) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(frame);
    }
  }

  /* ---------- UI State & Interactive Spread Controls ---------- */
  function syncSpreadTargets() {
    // Leaf 0 stays turned whenever open (shows English left folio + Arabic right folio).
    // Turning to spread 1 flips leaf 1; spread 2 flips leaf 2.
    pageTargets[0] = isOpen ? 0.96 : 0;
    pageTargets[1] = isOpen && activeSpread >= 1 ? 0.94 : 0;
    pageTargets[2] = isOpen && activeSpread >= 2 ? 0.92 : 0;
  }

  function rebuildSpreadTextures(nextSpreads) {
    const oldTextures = spreadTextures;
    spreadTextures = nextSpreads.map((sp, idx) => ({
      right: createManuscriptPageTexture(maxAniso, 'right', idx, sp),
      left: createManuscriptPageTexture(maxAniso, 'left', idx, sp)
    }));

    baseRightPaperMat.map = spreadTextures[spreadTextures.length - 1].left;
    baseRightPaperMat.needsUpdate = true;

    turningLeaves.forEach((leaf) => {
      leaf.fMat.map = spreadTextures[leaf.leftSpreadIdx].left;
      leaf.fMat.needsUpdate = true;
      leaf.bMat.map = spreadTextures[leaf.rightSpreadIdx].right;
      leaf.bMat.needsUpdate = true;
    });

    oldTextures.forEach((pair) => {
      if (pair.right) pair.right.dispose();
      if (pair.left) pair.left.dispose();
    });
  }

  function emitSpreadEvent() {
    try {
      const sp = currentSpreads[activeSpread] || currentSpreads[0];
      window.dispatchEvent(new CustomEvent('turjuman:book-spread', {
        detail: {
          isOpen,
          activeSpread,
          spreadCount: currentSpreads.length,
          spread: sp,
          contentMode
        }
      }));
    } catch { /* ignore */ }
  }

  function updateSpreads(nextSpreads, meta) {
    if (disposed || !Array.isArray(nextSpreads) || !nextSpreads.length) return;
    const bounded = SPREAD_CONTENT.map((fallbackSp, idx) => {
      const candidate = nextSpreads[idx];
      return candidate && candidate.right && candidate.left ? candidate : fallbackSp;
    });
    currentSpreads = bounded;
    contentMode = meta && meta.contentMode
      ? meta.contentMode
      : (bounded.some((sp) => sp.isLive) ? 'live-curriculum' : 'editorial-fallback');
    rebuildSpreadTextures(currentSpreads);
    syncButtons();
    emitSpreadEvent();
    requestRender();
  }

  function syncButtons() {
    if (toggleBtn) {
      toggleBtn.textContent = isOpen ? 'إغلاق المخطوط' : 'فتح المخطوط';
      toggleBtn.setAttribute('aria-pressed', String(isOpen));
    }
    if (flipBtn) {
      flipBtn.textContent = activeSpread >= currentSpreads.length - 1 ? 'أول صفحة' : 'تقليب صفحة';
      flipBtn.setAttribute('aria-label', isOpen ? `تقليب صفحة (الصفحة ${activeSpread + 1} من ${currentSpreads.length})` : 'فتح المخطوط وتقليب صفحة');
    }
  }

  function setOpen(next) {
    isOpen = Boolean(next);
    openTarget = isOpen ? 1 : 0;
    if (!isOpen) activeSpread = 0;
    syncSpreadTargets();
    syncButtons();
    emitSpreadEvent();
    requestRender();
  }

  function toggleOpen() {
    setOpen(!isOpen);
  }

  function turnNext() {
    if (!isOpen) {
      setOpen(true);
      return;
    }
    activeSpread = (activeSpread + 1) % currentSpreads.length;
    syncSpreadTargets();
    syncButtons();
    emitSpreadEvent();
    requestRender();
  }

  function turnPrev() {
    if (!isOpen) return;
    activeSpread = Math.max(0, activeSpread - 1);
    syncSpreadTargets();
    syncButtons();
    emitSpreadEvent();
    requestRender();
  }

  function reset() {
    pointer.targetX = 0;
    pointer.targetY = 0;
    activeSpread = 0;
    setOpen(false);
  }

  function openAndNavigate(href) {
    if (!href) return;
    const mode = getMotionMode();
    if (mode === 'static' || mode === 'reduced' || disposed || contextLost) {
      window.location.href = href;
      return;
    }
    navPendingHref = href;
    setOpen(true);
    window.clearTimeout(navTimer);
    navTimer = window.setTimeout(() => {
      if (navPendingHref) {
        const dest = navPendingHref;
        navPendingHref = null;
        window.location.href = dest;
      }
    }, 820);
  }

  /* ---------- Event Listeners ---------- */
  const onPointerMove = (e) => {
    if (getMotionMode() !== 'full' || isFocusMode()) return;
    const rect = stage.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    pointer.targetX = Math.max(-1, Math.min(1, nx));
    pointer.targetY = Math.max(-1, Math.min(1, ny));
    requestRender();
  };

  const onPointerLeave = () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
    requestRender();
  };

  const onToggleClick = () => toggleOpen();
  const onFlipClick = () => turnNext();
  const onResetClick = () => reset();
  const onStageKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleOpen();
    } else if (e.key === 'ArrowLeft') {
      // RTL: Left arrow turns to next Arabic page
      turnNext();
    } else if (e.key === 'ArrowRight') {
      turnPrev();
    }
  };
  const onCanvasClick = () => toggleOpen();

  const onContextLost = (e) => {
    e.preventDefault();
    contextLost = true;
    stage.classList.add('is-fallback');
    if (fallback) fallback.hidden = false;
  };
  const onContextRestored = () => {
    contextLost = false;
    stage.classList.remove('is-fallback');
    if (fallback) fallback.hidden = true;
    requestRender();
  };

  const onVisibility = () => {
    isTabVisible = !document.hidden;
    if (isTabVisible && !isFocusMode()) requestRender();
  };

  stage.addEventListener('pointermove', onPointerMove, { passive: true });
  stage.addEventListener('pointerleave', onPointerLeave, { passive: true });
  mount.addEventListener('click', onCanvasClick);
  mount.addEventListener('keydown', onStageKey);
  if (toggleBtn) toggleBtn.addEventListener('click', onToggleClick);
  if (flipBtn) flipBtn.addEventListener('click', onFlipClick);
  if (resetBtn) resetBtn.addEventListener('click', onResetClick);
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
  document.addEventListener('visibilitychange', onVisibility);

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(mount);

  const io = typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver((entries) => {
        isVisible = entries.some((en) => en.isIntersecting);
        if (isVisible && !isFocusMode()) requestRender();
      }, { threshold: 0.05 })
    : null;
  if (io) io.observe(stage);

  const mo = typeof MutationObserver !== 'undefined'
    ? new MutationObserver(() => {
        if (!is3dEnabled()) {
          destroy();
          stage.classList.add('is-fallback');
          if (fallback) fallback.hidden = false;
          return;
        }
        if (isFocusMode()) return;
        syncThemeLighting();
        requestRender();
      })
    : null;
  if (mo) {
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-motion', 'data-3d', 'class']
    });
  }

  function destroy() {
    if (disposed) return;
    disposed = true;
    if (rafId) window.cancelAnimationFrame(rafId);
    window.clearTimeout(paceTimer);
    window.clearTimeout(navTimer);
    stage.removeEventListener('pointermove', onPointerMove);
    stage.removeEventListener('pointerleave', onPointerLeave);
    mount.removeEventListener('click', onCanvasClick);
    mount.removeEventListener('keydown', onStageKey);
    if (toggleBtn) toggleBtn.removeEventListener('click', onToggleClick);
    if (flipBtn) flipBtn.removeEventListener('click', onFlipClick);
    if (resetBtn) resetBtn.removeEventListener('click', onResetClick);
    renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
    renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
    document.removeEventListener('visibilitychange', onVisibility);
    if (ro) ro.disconnect();
    if (io) io.disconnect();
    if (mo) mo.disconnect();
    disposableGeos.forEach((g) => g.dispose());
    disposableMats.forEach((m) => m.dispose());
    disposableTexs.forEach((t) => t.dispose());
    spreadTextures.forEach((pair) => {
      if (pair.right) pair.right.dispose();
      if (pair.left) pair.left.dispose();
    });
    [frontPBR.colorTex, frontPBR.metalTex, frontPBR.roughTex, frontPBR.bumpTex].forEach((t) => t.dispose());
    envRt.dispose();
    pmrem.dispose();
    renderer.dispose();
  }

  window.addEventListener('pagehide', destroy, { once: true });

  // Initial pose & draw
  syncSpreadTargets();
  syncButtons();
  emitSpreadEvent();
  syncThemeLighting();
  resize();
  applyBookPose(0.016);
  if (!isFocusMode()) renderer.render(scene, camera);

  return {
    isOpen: () => isOpen,
    toggleOpen,
    setOpen,
    turnNext,
    nextSpread: turnNext,
    turnPrev,
    getSpread: () => activeSpread,
    updateSpreads,
    openAndNavigate,
    reset,
    resetView: reset,
    destroy,
    getDiagnostics: () => {
      const sp = currentSpreads[activeSpread] || currentSpreads[0];
      return {
        webgl: true,
        software: cap.software,
        fontsReady,
        pixelRatio: renderer.getPixelRatio(),
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        spreadCount: currentSpreads.length,
        activeSpread,
        activeSpreadTitle: sp && sp.right ? sp.right.title : '',
        contentMode,
        isOpen,
        openProgress: Number(openProgress.toFixed(3)),
        focusPaused: isFocusMode()
      };
    }
  };
}
