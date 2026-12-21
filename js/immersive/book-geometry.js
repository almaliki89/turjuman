/**
 * TURJUMAN V5 — Procedural Book Geometry & Deformable Paper Engine
 * Builds beveled rounded-corner leather boards, sculpted page blocks,
 * articulated spine ribs, beveled brass corner bosses with rivets,
 * real-time curved turning pages (zero rigid plane flips), and a
 * multi-segment deformable silk bookmark ribbon with swallowtail notch.
 */
import * as THREE from '../../vendor/three/three.module.js';

/* ---------- Beveled Rounded-Corner Cover Board ---------- */
export function createRoundedBoardShape(w, h, rLeft = 0.055, rRight = 0.018) {
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + rLeft, -hh);
  shape.lineTo(hw - rRight, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + rRight);
  shape.lineTo(hw, hh - rRight);
  shape.quadraticCurveTo(hw, hh, hw - rRight, hh);
  shape.lineTo(-hw + rLeft, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - rLeft);
  shape.lineTo(-hw, -hh + rLeft);
  shape.quadraticCurveTo(-hw, -hh, -hw + rLeft, -hh);
  return shape;
}

export function createBeveledBoardGeometry(w, h, thickness, rLeft = 0.055, rRight = 0.018) {
  const bevel = 0.014;
  const shape = createRoundedBoardShape(w - bevel * 2, h - bevel * 2, Math.max(0.01, rLeft - bevel * 0.5), Math.max(0.008, rRight - bevel * 0.4));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, thickness - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8
  });
  geo.center();

  // Normalize planar UVs across full board bounds so edge leather grain maps cleanly
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) + w / 2) / w;
    const v = (pos.getY(i) + h / 2) / h;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function createCoverFaceGeometry(w, h, rLeft = 0.048, rRight = 0.012) {
  const shape = createRoundedBoardShape(w, h, rLeft, rRight);
  const geo = new THREE.ShapeGeometry(shape, 8);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/* ---------- Beveled Brass Corner Boss with Ornate Profile ---------- */
export function createCornerBossGeometry(armLen = 0.25, armW = 0.068, thickness = 0.112) {
  const bevel = 0.007;
  const r = 0.028;
  const shape = new THREE.Shape();
  // L-shaped antique bracket anchored at outer top-left corner (0,0) extending +X, -Y
  shape.moveTo(0, -r);
  shape.quadraticCurveTo(0, 0, r, 0);
  shape.lineTo(armLen, 0);
  shape.lineTo(armLen - 0.03, -armW);
  shape.lineTo(armW + 0.016, -armW);
  shape.lineTo(armW, -armW - 0.016);
  shape.lineTo(armW, -armLen + 0.03);
  shape.lineTo(0, -armLen);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, thickness - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 6
  });
  geo.translate(0, 0, -(thickness - bevel * 2) / 2);
  geo.computeVertexNormals();
  return geo;
}

/* ---------- Sculpted Curved Page Block (Subtle Codex Camber) ---------- */
export function createSculptedPageBlockGeometry(w, h, t) {
  const segsX = 12;
  const segsY = 4;
  const segsZ = 4;
  const geo = new THREE.BoxGeometry(w, h, t, segsX, segsY, segsZ);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    // u = 0 at fore-edge (-w/2), u = 1 at spine (+w/2)
    const u = (x + w / 2) / w;
    // Slight concave gutter tuck near spine and rounded pillow swell across paper thickness
    const gutterArch = Math.sin(u * Math.PI) * 0.018;
    const foreEdgeHollow = (1 - u) * (1 - u) * (1 - (2 * z / t) ** 2) * 0.024;
    pos.setX(i, x + foreEdgeHollow);
    pos.setZ(i, z + (z >= 0 ? gutterArch : -gutterArch * 0.5));
  }
  geo.computeVertexNormals();
  return geo;
}

/* ---------- Subdivided Deformable Turning Page Pair ---------- */
/**
 * Creates a pair of subdivided meshes (front Arabic + back English)
 * representing one physical sheet anchored along spine edge x = 0.
 * Zero mirrored text: back face UVs are reversed along U properly.
 */
export function createDeformablePagePair(width, height, segsX = 28, segsY = 8) {
  const buildSheet = (isBack) => {
    const geo = new THREE.PlaneGeometry(width, height, segsX, segsY);
    // Anchor at spine edge x = 0, extending toward -width (fore-edge)
    geo.translate(-width / 2, 0, 0);

    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const count = pos.count;
    const restU = new Float32Array(count); // 0 = spine, 1 = fore-edge
    const restV = new Float32Array(count); // -1 = bottom, +1 = top

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      restU[i] = Math.max(0, Math.min(1, Math.abs(x) / width));
      restV[i] = Math.max(-1, Math.min(1, y / (height / 2)));
      if (isBack) {
        // Flip U so English text reads cleanly LTR when turned 180deg over
        uv.setX(i, 1 - uv.getX(i));
      }
    }
    uv.needsUpdate = true;

    // Reverse triangle winding on back face so normals point cleanly outward with FrontSide
    if (isBack && geo.index) {
      const idx = geo.index.array;
      for (let i = 0; i < idx.length; i += 3) {
        const tmp = idx[i + 1];
        idx[i + 1] = idx[i + 2];
        idx[i + 2] = tmp;
      }
      geo.index.needsUpdate = true;
    }

    return { geo, restU, restV };
  };

  const front = buildSheet(false);
  const back = buildSheet(true);

  return {
    width,
    height,
    frontGeo: front.geo,
    backGeo: back.geo,
    restU: front.restU,
    restV: front.restV,
    lastTurnT: -999
  };
}

/**
 * Physically plausible real-time paper deformation (zero GC allocation).
 * turnT ∈ [0, 1]: 0 = resting on right (Arabic) stack, 1 = resting on left stack.
 * Sweeps around spine edge (x = 0) with progressive bending lag, dynamic S-curve
 * catenary lift, and subtle outer-corner air-resistance trail.
 */
export function deformPagePair(page, turnT, restArch = 0.045, stackZ = 0, settledRight = 0, settledLeft = 0) {
  const clamped = Math.max(0, Math.min(1, turnT));
  if (Math.abs(clamped - page.lastTurnT) < 0.00025) return false;
  page.lastTurnT = clamped;

  const w = page.width;
  const h = page.height;
  const restU = page.restU;
  const restV = page.restV;
  const fPos = page.frontGeo.attributes.position;
  const bPos = page.backGeo.attributes.position;

  const midTurn = Math.sin(clamped * Math.PI);        // 0 at ends, 1 at vertical mid-turn
  const baseAngle = clamped * Math.PI * 0.96;         // RTL sweep: 0 -> ~173deg across Y axis
  const spineLagAmp = 0.44 * midTurn;                 // outer edge trails behind spine edge
  const cornerTrail = 0.085 * midTurn;                // lower corner lags slightly from gravity/air
  const thickOffset = 0.0018;                         // prevents Z-fighting between front & back face

  const count = fPos.count;
  for (let i = 0; i < count; i++) {
    const u = restU[i]; // 0 at spine, 1 at fore-edge
    const v = restV[i]; // -1 bottom, +1 top
    const dist = u * w;

    // Gutter arch peaks slightly past the spine crease, relaxing smoothly toward fore-edge
    const baseArch = Math.sin(u * Math.PI * 0.92) * (restArch + midTurn * 0.088);
    // Subtle vertical curl at top & bottom corners while flying through the air
    const edgeCurl = -cornerTrail * Math.pow(u, 1.8) * (1 - v) * 0.5;
    // Slight reverse S-bend near outer margin for authentic rag-paper stiffness
    const sFlex = Math.sin(u * Math.PI * 2) * midTurn * 0.022;

    // Progressive bend angle along page width
    const theta = baseAngle - spineLagAmp * Math.pow(u, 1.55) + edgeCurl * 0.6;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    // Local coordinates in spine-anchored frame (resting flat runs along -X, normal +Z)
    const r = dist;
    const localArch = baseArch + sFlex;

    // Smooth vertical transition between right stack height and left stack height
    const liftZ = stackZ * (1 - clamped) + (settledLeft * clamped) + settledRight * (1 - clamped) * 0.15;

    // Rotate (-r, y, localArch) around +Y by theta
    // Right-handed +Y rotation turns -X toward +Z then +X (RTL cover & pages swing right!)
    const x = -r * cosT + localArch * sinT;
    const z = r * sinT + localArch * cosT + liftZ;
    const y = v * (h / 2) + edgeCurl * 0.16;

    // Normal direction offset for thin paper back face
    const nx = sinT;
    const nz = cosT;

    fPos.setXYZ(i, x + nx * thickOffset, y, z + nz * thickOffset);
    bPos.setXYZ(i, x - nx * thickOffset, y, z - nz * thickOffset);
  }

  fPos.needsUpdate = true;
  bPos.needsUpdate = true;
  page.frontGeo.computeVertexNormals();
  page.backGeo.computeVertexNormals();
  return true;
}

/* ---------- Multi-Segment Deformable Silk Bookmark Ribbon ---------- */
export function createDeformableRibbonGeometry(width = 0.145, length = 0.72, segsY = 18) {
  const segsX = 4;
  const geo = new THREE.PlaneGeometry(width, length, segsX, segsY);
  // Shift so top anchor sits at y = 0, hanging downward to y = -length
  geo.translate(0, -length / 2, 0);

  const pos = geo.attributes.position;
  const count = pos.count;
  const restX = new Float32Array(count);
  const restT = new Float32Array(count); // 0 = top anchor, 1 = swallowtail tip

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, -y / length));
    restX[i] = x;
    restT[i] = t;

    // Carve classic swallowtail V-notch into the bottom edge
    if (t > 0.78) {
      const notchFactor = (t - 0.78) / 0.22; // 0..1 near tip
      const centerWeight = 1 - Math.abs(x) / (width / 2);
      const liftY = notchFactor * centerWeight * 0.135;
      pos.setY(i, y + liftY);
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();

  return { geo, restX, restT, width, length, lastKey: '' };
}

export function deformRibbon(ribbon, openEase, swayTime, pointerX) {
  const pos = ribbon.geo.attributes.position;
  const restX = ribbon.restX;
  const restT = ribbon.restT;
  const len = ribbon.length;
  const w = ribbon.width;

  const key = `${openEase.toFixed(3)}|${pointerX.toFixed(3)}|${swayTime.toFixed(2)}`;
  if (key === ribbon.lastKey) return;
  ribbon.lastKey = key;

  for (let i = 0; i < pos.count; i++) {
    const x0 = restX[i];
    const t = restT[i];
    const flex = t * t;

    // Natural gravity drape + gentle opening sweep + subtle silk ripple
    const swayX = Math.sin(t * 2.4 + swayTime * 1.4) * 0.025 * flex
      + pointerX * 0.08 * flex
      + openEase * 0.14 * flex;
    const waveZ = Math.sin(t * Math.PI * 1.15) * (0.045 + openEase * 0.05)
      + Math.cos(t * 3.1 - swayTime * 1.1) * 0.014 * flex;

    let y = -t * len;
    if (t > 0.78) {
      const notchFactor = (t - 0.78) / 0.22;
      const centerWeight = 1 - Math.abs(x0) / (w / 2);
      y += notchFactor * centerWeight * 0.135;
    }

    pos.setXYZ(i, x0 + swayX, y, waveZ);
  }
  pos.needsUpdate = true;
  ribbon.geo.computeVertexNormals();
}
