/**
 * TURJUMAN V5 — Procedural PBR Texture Library for the Living Manuscript
 * Zero external assets or CDN dependencies. Generates paired sRGB albedo
 * and linear data maps (bump / roughness / metalness) via HTML5 2D Canvas.
 */
import * as THREE from '../../vendor/three/three.module.js';

function makeRand(seedInit) {
  let seed = seedInit % 2147483647;
  if (seed <= 0) seed += 2147483646;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function finalizeColorTex(canvas, maxAniso) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

function finalizeDataTex(canvas, maxAniso) {
  const tex = new THREE.CanvasTexture(canvas);
  // Linear data map: leave colorSpace as NoColorSpace
  tex.anisotropy = maxAniso;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

function drawEightPointStar(ctx, cx, cy, outerR, innerR, color, lineWidth = 2) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;

  for (let s = 0; s < 2; s++) {
    ctx.save();
    ctx.rotate((s * Math.PI) / 4);
    const side = outerR * Math.SQRT2 * 0.9;
    ctx.strokeRect(-side / 2, -side / 2, side, side);
    ctx.restore();
  }

  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8;
    const r = i % 2 === 0 ? outerR * 0.8 : innerR;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawGeometricRosette(ctx, cx, cy, radius, petals, strokeStyle, lineWidth = 1.6) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals);
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.34);
    ctx.quadraticCurveTo(radius * 0.24, -radius * 0.72, 0, -radius);
    ctx.quadraticCurveTo(-radius * 0.24, -radius * 0.72, 0, -radius * 0.34);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/* ---------- 1. Morocco Emerald Leather Base (Albedo + Bump + Roughness) ---------- */
export function createLeatherPBR(maxAniso) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colorCanvas.width = colorCanvas.height = size;
  bumpCanvas.width = bumpCanvas.height = size;
  roughCanvas.width = roughCanvas.height = size;

  const cctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');
  const rctx = roughCanvas.getContext('2d');

  // Rich Precision Observatory Obsidian Slate leather base with subtle tonal variation
  const grad = cctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#161D24');
  grad.addColorStop(0.48, '#10151A');
  grad.addColorStop(1, '#090C0F');
  cctx.fillStyle = grad;
  cctx.fillRect(0, 0, size, size);

  // Neutral bump mid-gray; matte leather base roughness ~0.72 (rgb 184)
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);
  rctx.fillStyle = 'rgb(184,184,184)';
  rctx.fillRect(0, 0, size, size);

  const rand = makeRand(4219);

  // Broad subtle hide mottling
  for (let i = 0; i < 42; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 28 + rand() * 68;
    const lighter = rand() > 0.45;
    const mg = cctx.createRadialGradient(x, y, 2, x, y, rad);
    mg.addColorStop(0, lighter ? 'rgba(54, 72, 86, 0.08)' : 'rgba(5, 7, 9, 0.12)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    cctx.fillStyle = mg;
    cctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

    const rg = rctx.createRadialGradient(x, y, 2, x, y, rad);
    rg.addColorStop(0, lighter ? 'rgba(148,148,148,0.28)' : 'rgba(216,216,216,0.25)');
    rg.addColorStop(1, 'rgba(184,184,184,0)');
    rctx.fillStyle = rg;
    rctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  // Fine pebbled morocco grain (paired across albedo, bump, and roughness)
  for (let i = 0; i < 9000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 0.7 + rand() * 1.6;
    const ry = 0.6 + rand() * 1.4;
    const rot = rand() * Math.PI;
    const shade = rand();

    cctx.save();
    cctx.translate(x, y);
    cctx.rotate(rot);
    cctx.fillStyle = shade > 0.5 ? 'rgba(130, 152, 168, 0.045)' : 'rgba(4, 6, 8, 0.11)';
    cctx.beginPath();
    cctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    cctx.fill();
    cctx.restore();

    const bv = Math.floor(96 + shade * 68);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.beginPath();
    bctx.arc(x, y, rx * 0.9, 0, Math.PI * 2);
    bctx.fill();

    // Raised pebbles slightly smoother (152) than recessed valleys (208)
    const rv = Math.floor(208 - shade * 56);
    rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rctx.fillRect(x, y, 1.8, 1.8);
  }

  // Subtle hand-rubbed edge patina (burnished lower roughness along borders)
  const edgePatina = (ctx, isRough) => {
    const bw = 38;
    const col = isRough ? 'rgba(132,132,132,0.4)' : 'rgba(4,6,8,0.34)';
    const fade = isRough ? 'rgba(184,184,184,0)' : 'rgba(0,0,0,0)';
    const edges = [
      [0, 0, bw, 0, 0, 0, bw, size],
      [size, 0, size - bw, 0, size - bw, 0, bw, size],
      [0, 0, 0, bw, 0, 0, size, bw],
      [0, size, 0, size - bw, 0, size - bw, size, bw]
    ];
    for (const [x0, y0, x1, y1, rx, ry, rw, rh] of edges) {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, col);
      g.addColorStop(1, fade);
      ctx.fillStyle = g;
      ctx.fillRect(rx, ry, rw, rh);
    }
  };
  edgePatina(cctx, false);
  edgePatina(rctx, true);

  return {
    colorTex: finalizeColorTex(colorCanvas, maxAniso),
    bumpTex: finalizeDataTex(bumpCanvas, maxAniso),
    roughTex: finalizeDataTex(roughCanvas, maxAniso),
    baseCanvas: colorCanvas,
    baseBumpCanvas: bumpCanvas,
    baseRoughCanvas: roughCanvas
  };
}

/* ---------- 2. Front Cover (Hot-Stamped Gold Foil PBR Mask Set) ---------- */
export function createFrontCoverPBR(leatherPBR, maxAniso) {
  const w = 1024;
  const h = 1408;

  const colorCanvas = document.createElement('canvas');
  const metalCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  [colorCanvas, metalCanvas, roughCanvas, bumpCanvas].forEach((c) => {
    c.width = w;
    c.height = h;
  });

  const ctx = colorCanvas.getContext('2d');
  const mctx = metalCanvas.getContext('2d');
  const rctx = roughCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  // Base leather layers
  ctx.drawImage(leatherPBR.baseCanvas, 0, 0, w, h);
  bctx.drawImage(leatherPBR.baseBumpCanvas, 0, 0, w, h);
  rctx.drawImage(leatherPBR.baseRoughCanvas, 0, 0, w, h);
  // Leather is dielectric (metalness = 0)
  mctx.fillStyle = '#000000';
  mctx.fillRect(0, 0, w, h);

  // Subtle photographic center vignette on leather
  const vig = ctx.createRadialGradient(w * 0.48, h * 0.45, w * 0.08, w * 0.5, h * 0.5, h * 0.68);
  vig.addColorStop(0, 'rgba(34, 46, 58, 0.24)');
  vig.addColorStop(0.62, 'rgba(11, 14, 17, 0.16)');
  vig.addColorStop(1, 'rgba(5, 7, 9, 0.56)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Helper that stamps gold ornament simultaneously onto albedo, metalness, roughness, and debossed bump
  const goldGrad = ctx.createLinearGradient(120, 90, w - 120, h - 90);
  goldGrad.addColorStop(0, '#E3C88C');
  goldGrad.addColorStop(0.32, '#C7A25B');
  goldGrad.addColorStop(0.66, '#EBD49E');
  goldGrad.addColorStop(1, '#AE8843');

  const goldSoft = 'rgba(218, 186, 120, 0.62)';
  const foilMetal = 'rgba(228, 228, 228, 1)';      // metalness ~0.89
  const foilMetalSoft = 'rgba(176, 176, 176, 1)';  // metalness ~0.69
  const foilRough = 'rgba(74, 74, 74, 1)';         // roughness ~0.29 (satin antique foil)
  const foilBump = 'rgba(64, 64, 64, 1)';          // crisp hot-stamped depression

  const fLeft = 74;
  const fRight = w - 126; // shifted away from right spine hinge (RTL Arabic book)
  const fTop = 76;
  const fBottom = h - 76;
  const fW = fRight - fLeft;
  const fH = fBottom - fTop;
  const cx = fLeft + fW / 2;
  const mY = h * 0.435;

  // Spine hinge blind-tooled groove along right edge (+X)
  ctx.strokeStyle = 'rgba(4, 6, 8, 0.76)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(w - 92, 0);
  ctx.lineTo(w - 92, h);
  ctx.stroke();

  bctx.strokeStyle = '#202020';
  bctx.lineWidth = 14;
  bctx.beginPath();
  bctx.moveTo(w - 92, 0);
  bctx.lineTo(w - 92, h);
  bctx.stroke();

  // Slightly burnished leather right beside the spine hinge
  rctx.strokeStyle = 'rgba(116,116,116,0.65)';
  rctx.lineWidth = 22;
  rctx.beginPath();
  rctx.moveTo(w - 92, 0);
  rctx.lineTo(w - 92, h);
  rctx.stroke();

  const drawFoilGeometry = (targetCtx, mainColor, softColor, scaleLine = 1) => {
    // Hinge vertical fillet
    targetCtx.strokeStyle = softColor;
    targetCtx.lineWidth = 2.6 * scaleLine;
    targetCtx.beginPath();
    targetCtx.moveTo(w - 104, 48);
    targetCtx.lineTo(w - 104, h - 48);
    targetCtx.stroke();

    // Triple antique-tooled border frame
    targetCtx.strokeStyle = mainColor;
    targetCtx.lineWidth = 5.5 * scaleLine;
    targetCtx.strokeRect(fLeft, fTop, fW, fH);

    targetCtx.strokeStyle = softColor;
    targetCtx.lineWidth = 2.2 * scaleLine;
    targetCtx.strokeRect(fLeft + 20, fTop + 20, fW - 40, fH - 40);

    targetCtx.strokeStyle = softColor;
    targetCtx.lineWidth = 1.4 * scaleLine;
    targetCtx.strokeRect(fLeft + 34, fTop + 34, fW - 68, fH - 68);

    // Corner eight-point geometric stars
    const inset = 72;
    drawEightPointStar(targetCtx, fLeft + inset, fTop + inset, 28, 12, softColor, 2.2 * scaleLine);
    drawEightPointStar(targetCtx, fRight - inset, fTop + inset, 28, 12, softColor, 2.2 * scaleLine);
    drawEightPointStar(targetCtx, fLeft + inset, fBottom - inset, 28, 12, softColor, 2.2 * scaleLine);
    drawEightPointStar(targetCtx, fRight - inset, fBottom - inset, 28, 12, softColor, 2.2 * scaleLine);

    // Subtle corner brackets framing the inner field
    const bLen = 42;
    targetCtx.strokeStyle = mainColor;
    targetCtx.lineWidth = 2.4 * scaleLine;
    const corners = [
      [fLeft + 46, fTop + 46, 1, 1],
      [fRight - 46, fTop + 46, -1, 1],
      [fLeft + 46, fBottom - 46, 1, -1],
      [fRight - 46, fBottom - 46, -1, -1]
    ];
    for (const [x, y, dx, dy] of corners) {
      targetCtx.beginPath();
      targetCtx.moveTo(x + dx * bLen, y);
      targetCtx.lineTo(x, y);
      targetCtx.lineTo(x, y + dy * bLen);
      targetCtx.stroke();
    }

    // Central Shamsa (sunburst medallion)
    targetCtx.save();
    targetCtx.translate(cx, mY);
    if (targetCtx === ctx) {
      targetCtx.beginPath();
      targetCtx.arc(0, 0, 232, 0, Math.PI * 2);
      targetCtx.fillStyle = 'rgba(8, 11, 14, 0.68)';
      targetCtx.fill();
    }
    targetCtx.beginPath();
    targetCtx.arc(0, 0, 232, 0, Math.PI * 2);
    targetCtx.lineWidth = 4 * scaleLine;
    targetCtx.strokeStyle = mainColor;
    targetCtx.stroke();

    targetCtx.beginPath();
    targetCtx.arc(0, 0, 210, 0, Math.PI * 2);
    targetCtx.lineWidth = 1.8 * scaleLine;
    targetCtx.strokeStyle = softColor;
    targetCtx.stroke();

    drawGeometricRosette(targetCtx, 0, 0, 206, 16, softColor, 1.5 * scaleLine);
    drawEightPointStar(targetCtx, 0, 0, 174, 130, softColor, 1.9 * scaleLine);
    targetCtx.restore();

    // Vertical finial pendants (top & bottom of shamsa)
    targetCtx.strokeStyle = mainColor;
    targetCtx.lineWidth = 2.2 * scaleLine;
    targetCtx.beginPath();
    targetCtx.moveTo(cx, mY - 232);
    targetCtx.lineTo(cx, mY - 320);
    targetCtx.moveTo(cx, mY + 232);
    targetCtx.lineTo(cx, mY + 320);
    targetCtx.stroke();
    drawEightPointStar(targetCtx, cx, mY - 344, 24, 10, mainColor, 2.2 * scaleLine);
    drawEightPointStar(targetCtx, cx, mY + 344, 24, 10, mainColor, 2.2 * scaleLine);

    // Subtle divider rule beneath motto
    targetCtx.strokeStyle = softColor;
    targetCtx.lineWidth = 1.8 * scaleLine;
    targetCtx.beginPath();
    targetCtx.moveTo(cx - 120, h * 0.818);
    targetCtx.lineTo(cx + 120, h * 0.818);
    targetCtx.stroke();
  };

  drawFoilGeometry(ctx, goldGrad, goldSoft, 1);
  drawFoilGeometry(mctx, foilMetal, foilMetalSoft, 1.05);
  drawFoilGeometry(rctx, foilRough, foilRough, 1.05);
  drawFoilGeometry(bctx, foilBump, foilBump, 1.15);

  // Arabic Foil Typography — exact required strings:
  // Title: تُرْجُمان
  // Subtitle: من اللفظ إلى المعنى.
  const drawCoverText = (targetCtx, titleFill, subFill, latinFill, useShadow) => {
    targetCtx.save();
    targetCtx.direction = 'rtl';
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';

    if (useShadow) {
      targetCtx.shadowColor = 'rgba(0, 0, 0, 0.58)';
      targetCtx.shadowBlur = 10;
      targetCtx.shadowOffsetY = 3;
    }

    targetCtx.fillStyle = titleFill;
    targetCtx.font = '700 116px "IBM Plex Sans Arabic", "Amiri", serif';
    targetCtx.fillText('تُرْجُمان', cx, mY - 10);

    if (useShadow) targetCtx.shadowBlur = 4;
    targetCtx.fillStyle = subFill;
    targetCtx.font = '600 32px "IBM Plex Sans Arabic", "Amiri", sans-serif';
    targetCtx.fillText('مَرْصَد المَعنى', cx, mY + 86);

    if (useShadow) targetCtx.shadowBlur = 6;
    targetCtx.fillStyle = titleFill;
    targetCtx.font = '600 46px "IBM Plex Sans Arabic", "Amiri", sans-serif';
    targetCtx.fillText('من اللفظ إلى المعنى.', cx, h * 0.772);

    targetCtx.shadowBlur = 0;
    targetCtx.direction = 'ltr';
    targetCtx.fillStyle = latinFill;
    targetCtx.font = '500 22px "IBM Plex Mono", monospace';
    targetCtx.fillText('OBSERVATORY OF MEANING', cx, h * 0.858);
    targetCtx.restore();
  };

  drawCoverText(ctx, '#F1DDA8', goldGrad, 'rgba(226, 198, 138, 0.8)', true);
  drawCoverText(mctx, '#EBEBEB', '#D8D8D8', '#B8B8B8', false);
  drawCoverText(rctx, '#484848', '#545454', '#666666', false);
  drawCoverText(bctx, '#3D3D3D', '#4A4A4A', '#5C5C5C', false);

  return {
    colorTex: finalizeColorTex(colorCanvas, maxAniso),
    metalTex: finalizeDataTex(metalCanvas, maxAniso),
    roughTex: finalizeDataTex(roughCanvas, maxAniso),
    bumpTex: finalizeDataTex(bumpCanvas, maxAniso)
  };
}

/* ---------- 3. Back Cover (Blind-Tooled Leather + Subtle Gold Medallion) ---------- */
export function createBackCoverPBR(leatherPBR, maxAniso) {
  const w = 1024;
  const h = 1408;

  const colorCanvas = document.createElement('canvas');
  const metalCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  [colorCanvas, metalCanvas, roughCanvas, bumpCanvas].forEach((c) => {
    c.width = w;
    c.height = h;
  });

  const ctx = colorCanvas.getContext('2d');
  const mctx = metalCanvas.getContext('2d');
  const rctx = roughCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  ctx.drawImage(leatherPBR.baseCanvas, 0, 0, w, h);
  bctx.drawImage(leatherPBR.baseBumpCanvas, 0, 0, w, h);
  rctx.drawImage(leatherPBR.baseRoughCanvas, 0, 0, w, h);
  mctx.fillStyle = '#000000';
  mctx.fillRect(0, 0, w, h);

  const fLeft = 112;
  const fRight = w - 76;
  const fTop = 76;
  const fBottom = h - 76;
  const cx = (fLeft + fRight) / 2;
  const cy = h * 0.5;

  const drawBack = (tctx, mainCol, softCol) => {
    tctx.strokeStyle = softCol;
    tctx.lineWidth = 4;
    tctx.strokeRect(fLeft, fTop, fRight - fLeft, fBottom - fTop);
    tctx.lineWidth = 2;
    tctx.strokeRect(fLeft + 24, fTop + 24, fRight - fLeft - 48, fBottom - fTop - 48);
    drawEightPointStar(tctx, cx, cy, 86, 40, mainCol, 2.5);
    tctx.beginPath();
    tctx.arc(cx, cy, 108, 0, Math.PI * 2);
    tctx.lineWidth = 2.5;
    tctx.strokeStyle = softCol;
    tctx.stroke();
  };

  drawBack(ctx, 'rgba(208, 174, 106, 0.58)', 'rgba(182, 150, 90, 0.36)');
  drawBack(mctx, '#B8B8B8', '#8A8A8A');
  drawBack(rctx, '#626262', '#787878');
  drawBack(bctx, '#464646', '#555555');

  return {
    colorTex: finalizeColorTex(colorCanvas, maxAniso),
    metalTex: finalizeDataTex(metalCanvas, maxAniso),
    roughTex: finalizeDataTex(roughCanvas, maxAniso),
    bumpTex: finalizeDataTex(bumpCanvas, maxAniso)
  };
}

/* ---------- 4. Rounded Spine Texture Set (Raised Rib Panels + Vertical Gold Title) ---------- */
export function createSpinePBR(leatherPBR, maxAniso) {
  const w = 320;
  const h = 1024;
  const colorCanvas = document.createElement('canvas');
  const metalCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  [colorCanvas, metalCanvas, roughCanvas].forEach((c) => {
    c.width = w;
    c.height = h;
  });

  const ctx = colorCanvas.getContext('2d');
  const mctx = metalCanvas.getContext('2d');
  const rctx = roughCanvas.getContext('2d');

  ctx.drawImage(leatherPBR.baseCanvas, 0, 0, w, h);
  rctx.drawImage(leatherPBR.baseRoughCanvas, 0, 0, w, h);
  mctx.fillStyle = '#000000';
  mctx.fillRect(0, 0, w, h);

  // Subtle curved shading across spine girth
  const shade = ctx.createLinearGradient(0, 0, w, 0);
  shade.addColorStop(0, 'rgba(0,0,0,0.34)');
  shade.addColorStop(0.5, 'rgba(34,46,58,0.18)');
  shade.addColorStop(1, 'rgba(0,0,0,0.36)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);

  const panelYs = [86, 250, 425, 600, 775, 938];
  const drawPanels = (tctx, strokeCol, fillCol) => {
    tctx.strokeStyle = strokeCol;
    tctx.lineWidth = 2.6;
    for (let i = 0; i < panelYs.length - 1; i++) {
      const y0 = panelYs[i];
      const y1 = panelYs[i + 1] - 28;
      tctx.strokeRect(46, y0, w - 92, y1 - y0);
      tctx.lineWidth = 1.2;
      tctx.strokeRect(56, y0 + 10, w - 112, y1 - y0 - 20);
      tctx.lineWidth = 2.6;

      const cy = (y0 + y1) / 2;
      if (i === 1 && tctx === ctx) {
        tctx.save();
        tctx.direction = 'rtl';
        tctx.textAlign = 'center';
        tctx.textBaseline = 'middle';
        tctx.fillStyle = '#EBD39D';
        tctx.font = '700 32px "IBM Plex Sans Arabic", "Amiri", serif';
        tctx.fillText('تُرْجُمان', w / 2, cy);
        tctx.restore();
      } else if (i === 1) {
        tctx.save();
        tctx.direction = 'rtl';
        tctx.textAlign = 'center';
        tctx.textBaseline = 'middle';
        tctx.fillStyle = fillCol;
        tctx.font = '700 32px "IBM Plex Sans Arabic", "Amiri", serif';
        tctx.fillText('تُرْجُمان', w / 2, cy);
        tctx.restore();
      } else {
        tctx.fillStyle = fillCol;
        tctx.beginPath();
        tctx.moveTo(w / 2, cy - 10);
        tctx.lineTo(w / 2 + 10, cy);
        tctx.lineTo(w / 2, cy + 10);
        tctx.lineTo(w / 2 - 10, cy);
        tctx.closePath();
        tctx.fill();
      }
    }
  };

  drawPanels(ctx, 'rgba(220, 186, 112, 0.56)', 'rgba(232, 198, 128, 0.72)');
  drawPanels(mctx, '#C8C8C8', '#DFDFDF');
  drawPanels(rctx, '#585858', '#4A4A4A');

  return {
    colorTex: finalizeColorTex(colorCanvas, maxAniso),
    metalTex: finalizeDataTex(metalCanvas, maxAniso),
    roughTex: finalizeDataTex(roughCanvas, maxAniso)
  };
}

/* ---------- 5. Marbled Endpaper ---------- */
export function createEndpaperTexture(maxAniso) {
  const w = 512;
  const h = 704;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#112821';
  ctx.fillRect(0, 0, w, h);

  // Subtle Ebru / marbled wave veins in antique gold & muted verdigris
  for (let y = -10; y < h + 10; y += 18) {
    ctx.strokeStyle = y % 36 === 0 ? 'rgba(209, 174, 112, 0.24)' : 'rgba(126, 176, 152, 0.14)';
    ctx.lineWidth = y % 36 === 0 ? 1.4 : 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 10) {
      const wave = Math.sin(x * 0.022 + y * 0.036) * 11 + Math.cos(y * 0.03 + x * 0.01) * 5;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  // Spine crease ambient occlusion gradient
  const crease = ctx.createLinearGradient(0, 0, 56, 0);
  crease.addColorStop(0, 'rgba(0,0,0,0.48)');
  crease.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = crease;
  ctx.fillRect(0, 0, 56, h);

  ctx.strokeStyle = 'rgba(209, 174, 112, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, w - 56, h - 56);

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(232, 206, 150, 0.84)';
  ctx.font = '600 24px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText('«المعنى لا يُنقل، بل يُكتشف.»', w / 2, h * 0.48);

  ctx.direction = 'ltr';
  ctx.fillStyle = 'rgba(143, 197, 165, 0.6)';
  ctx.font = '400 13px "IBM Plex Mono", monospace';
  ctx.fillText('EX LIBRIS · TURJUMAN V5', w / 2, h * 0.55);

  return finalizeColorTex(canvas, maxAniso);
}

/* ---------- 6. Gilded Stacked Page Edges (Albedo + Bump + Subtle Gold Edge Roughness) ---------- */
export function createPageEdgePBR(maxAniso, vertical = false) {
  const w = 256;
  const h = 256;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  [colorCanvas, bumpCanvas, roughCanvas].forEach((c) => {
    c.width = w;
    c.height = h;
  });

  const ctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');
  const rctx = roughCanvas.getContext('2d');

  // Warm ivory paper block with subtle brushed gold leaf undertone
  ctx.fillStyle = '#E1D4B8';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);
  rctx.fillStyle = 'rgb(198,198,198)';
  rctx.fillRect(0, 0, w, h);

  const rand = makeRand(vertical ? 9901 : 8831);
  for (let i = 0; i < 256; i++) {
    const t = rand();
    const isGold = t > 0.82;
    const lum = 198 + Math.floor(t * 36);
    ctx.fillStyle = isGold
      ? `rgba(202, 164, 94, ${0.32 + rand() * 0.25})`
      : `rgba(${lum - 52}, ${lum - 58}, ${lum - 74}, ${0.22 + rand() * 0.3})`;
    if (vertical) ctx.fillRect(0, i, w, 1);
    else ctx.fillRect(i, 0, 1, h);

    const bv = Math.floor(72 + t * 112);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    if (vertical) bctx.fillRect(0, i, w, 1);
    else bctx.fillRect(i, 0, 1, h);

    const rv = isGold ? 104 : Math.floor(178 + rand() * 44);
    rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
    if (vertical) rctx.fillRect(0, i, w, 1);
    else rctx.fillRect(i, 0, 1, h);
  }

  // Deep shadow gradient near cover boards (top/bottom edges of stack)
  const edgeShade = vertical
    ? ctx.createLinearGradient(0, 0, 0, h)
    : ctx.createLinearGradient(0, 0, w, 0);
  edgeShade.addColorStop(0, 'rgba(28, 20, 10, 0.34)');
  edgeShade.addColorStop(0.14, 'rgba(0, 0, 0, 0)');
  edgeShade.addColorStop(0.86, 'rgba(0, 0, 0, 0)');
  edgeShade.addColorStop(1, 'rgba(28, 20, 10, 0.34)');
  ctx.fillStyle = edgeShade;
  ctx.fillRect(0, 0, w, h);

  return {
    colorTex: finalizeColorTex(colorCanvas, maxAniso),
    bumpTex: finalizeDataTex(bumpCanvas, maxAniso),
    roughTex: finalizeDataTex(roughCanvas, maxAniso)
  };
}

/* ---------- 7. Academic Cotton Paper Fiber Bump + Roughness ---------- */
export function createPaperMicroPBR(maxAniso) {
  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  bumpCanvas.width = bumpCanvas.height = size;
  roughCanvas.width = roughCanvas.height = size;

  const bctx = bumpCanvas.getContext('2d');
  const rctx = roughCanvas.getContext('2d');
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);
  rctx.fillStyle = 'rgb(228,228,228)';
  rctx.fillRect(0, 0, size, size);

  const rand = makeRand(3117);
  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = 112 + Math.floor(rand() * 34);
    bctx.fillStyle = `rgb(${v},${v},${v})`;
    bctx.fillRect(x, y, 2, 1);

    const rv = 216 + Math.floor(rand() * 30);
    rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rctx.fillRect(x, y, 2, 2);
  }

  return {
    bumpTex: finalizeDataTex(bumpCanvas, maxAniso),
    roughTex: finalizeDataTex(roughCanvas, maxAniso)
  };
}

/* ---------- 8. Manuscript Spreads (3 Bilingual Arabic/English Folios) ---------- */
export const SPREAD_CONTENT = [
  {
    right: {
      title: 'مرصد المعنى',
      subtitle: 'فصلٌ في صناعة الترجمة',
      folio: '٠١',
      lines: [
        'اقرأ النص في سياقه الكلّي،',
        'وقابل بين اللفظ الحرفي',
        'والأداء التواصلي الحيّ،',
        'ثم حرّر قرارك ببرهانٍ',
        'يُوثّق في ذاكرتك المصطلحية.'
      ]
    },
    left: {
      title: 'Translation as Discovery',
      subtitle: 'PARALLEL SPECIMEN · I',
      folio: '02',
      lines: [
        'Read the sentence in full,',
        'compare literal form with',
        'living communicative tone,',
        'and record each choice as',
        'evidence for your glossary.'
      ]
    }
  },
  {
    right: {
      title: 'الحرفي أم التواصلي؟',
      subtitle: 'بوصلة القرار الترجمي',
      folio: '٠٣',
      lines: [
        'لا تُقاس جودة الترجمة',
        'بعدد الكلمات المتقابلة،',
        'بل بصدق الأثر الدلالي',
        'وصفاء النظم العربي',
        'في ذهن القارئ المقصود.'
      ]
    },
    left: {
      title: 'Literal vs. Communicative',
      subtitle: 'DECISION COMPASS · II',
      folio: '04',
      lines: [
        'Fidelity is not counted',
        'by mirrored word order,',
        'but by preserving intent,',
        'cadence, and natural voice',
        'across the target language.'
      ]
    }
  },
  {
    right: {
      title: 'الذاكرة المصطلحية',
      subtitle: 'اتساق النص وبناء الأسلوب',
      folio: '٠٥',
      lines: [
        'المصطلح المتقَن عقدٌ',
        'بين الدلالة والسياق،',
        'كلما راجعته في مواضعه',
        'رسخت أداتك اللغوية',
        'وارتفعت دقّة صياغتك.'
      ]
    },
    left: {
      title: 'Terminology Memory',
      subtitle: 'LEXICAL CONSISTENCY · III',
      folio: '06',
      lines: [
        'A trusted term is a pact',
        'between sense and domain.',
        'Revisit it across contexts',
        'to sharpen precision and',
        'sustain editorial unity.'
      ]
    }
  }
];

function fitSingleLine(ctx, text, maxWidth) {
  const raw = String(text || '').trim();
  if (!raw) return '';
  if (ctx.measureText(raw).width <= maxWidth) return raw;
  let cut = raw;
  while (cut.length > 3 && ctx.measureText(`${cut}…`).width > maxWidth) {
    cut = cut.slice(0, -1).trimEnd();
  }
  return `${cut}…`;
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 5) {
  const raw = String(text || '').replace(/\s+/g, ' ').trim();
  if (!raw) return [];
  const words = raw.split(' ');
  const lines = [];
  let cur = '';
  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const candidate = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      cur = candidate;
    } else {
      if (cur) lines.push(cur);
      cur = word;
      if (lines.length === maxLines - 1) {
        const rest = [cur, ...words.slice(i + 1)].join(' ');
        lines.push(fitSingleLine(ctx, rest, maxWidth));
        return lines;
      }
    }
  }
  if (cur && lines.length < maxLines) lines.push(fitSingleLine(ctx, cur, maxWidth));
  return lines;
}

export function createManuscriptPageTexture(maxAniso, side = 'right', spreadIndex = 0, customSpread = null) {
  const spread = customSpread && customSpread.right && customSpread.left
    ? customSpread
    : SPREAD_CONTENT[spreadIndex % SPREAD_CONTENT.length];
  const data = side === 'right' ? spread.right : spread.left;

  const w = 640;
  const h = 880;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Warm academic cotton paper with deeper gutter AO near the binding edge
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  if (side === 'right') {
    grad.addColorStop(0, '#E6D9BF');
    grad.addColorStop(0.76, '#DCCDB0');
    grad.addColorStop(0.92, '#C7B697');
    grad.addColorStop(1, '#A49272');
  } else {
    grad.addColorStop(0, '#A49272');
    grad.addColorStop(0.08, '#C7B697');
    grad.addColorStop(0.24, '#DCCDB0');
    grad.addColorStop(1, '#E6D9BF');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle laid-paper horizontal lines
  ctx.strokeStyle = 'rgba(130, 108, 72, 0.06)';
  ctx.lineWidth = 1;
  for (let y = 24; y < h; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Ruled antique-gold inner manuscript frame
  ctx.strokeStyle = 'rgba(122, 88, 36, 0.44)';
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 54, w - 104, h - 108);
  ctx.strokeStyle = 'rgba(122, 88, 36, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(62, 64, w - 124, h - 128);

  // Tiny corner gold dots
  ctx.fillStyle = 'rgba(122, 88, 36, 0.52)';
  [[52, 54], [w - 52, 54], [52, h - 54], [w - 52, h - 54]].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  const innerW = w - 180;

  if (side === 'right') {
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0D2B22';
    const rawTitle = String(data.title || '');
    const titleSize = rawTitle.length > 22 ? 36 : rawTitle.length > 16 ? 42 : 48;
    ctx.font = `700 ${titleSize}px "IBM Plex Sans Arabic", "Amiri", serif`;
    const titleLines = wrapTextLines(ctx, rawTitle, innerW + 20, 2);
    const titleBaseY = titleLines.length > 1 ? 156 : 182;
    titleLines.forEach((tl, idx) => ctx.fillText(tl, w / 2, titleBaseY + idx * (titleSize + 12)));

    const subY = titleLines.length > 1 ? 250 : 238;
    ctx.fillStyle = '#75541F';
    ctx.font = '600 24px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(fitSingleLine(ctx, data.subtitle, innerW + 16), w / 2, subY);

    // Ornamental divider
    const divY = subY + 44;
    ctx.strokeStyle = 'rgba(122, 88, 36, 0.58)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(150, divY);
    ctx.lineTo(w - 150, divY);
    ctx.stroke();
    ctx.fillStyle = '#8A6428';
    ctx.beginPath();
    ctx.moveTo(w / 2, divY - 7);
    ctx.lineTo(w / 2 + 7, divY);
    ctx.lineTo(w / 2, divY + 7);
    ctx.lineTo(w / 2 - 7, divY);
    ctx.closePath();
    ctx.fill();

    ctx.textAlign = 'right';
    ctx.fillStyle = '#182A23';
    ctx.font = '500 26px "IBM Plex Sans Arabic", sans-serif';
    const bodyLines = [];
    (data.lines || []).forEach((ln) => {
      wrapTextLines(ctx, ln, innerW - 10, 2).forEach((wln) => {
        if (bodyLines.length < 6) bodyLines.push(wln);
      });
    });
    const bodyStartY = divY + 76;
    bodyLines.forEach((line, idx) => {
      ctx.fillText(line, w - 98, bodyStartY + idx * 58);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#75541F';
    ctx.font = '700 25px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(`— ${data.folio || ''} —`, w / 2, h - 96);
  } else {
    ctx.direction = 'ltr';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0D2B22';
    const rawTitle = String(data.title || '');
    const titleSize = rawTitle.length > 26 ? 27 : 31;
    ctx.font = `700 ${titleSize}px "Source Serif 4", Georgia, serif`;
    const titleLines = wrapTextLines(ctx, rawTitle, innerW + 20, 2);
    const titleBaseY = titleLines.length > 1 ? 160 : 186;
    titleLines.forEach((tl, idx) => ctx.fillText(tl, w / 2, titleBaseY + idx * (titleSize + 10)));

    const subY = titleLines.length > 1 ? 248 : 236;
    ctx.fillStyle = '#75541F';
    ctx.font = '600 16px "IBM Plex Mono", monospace';
    ctx.fillText(fitSingleLine(ctx, data.subtitle, innerW + 16), w / 2, subY);

    const divY = subY + 44;
    ctx.strokeStyle = 'rgba(122, 88, 36, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(148, divY);
    ctx.lineTo(w - 148, divY);
    ctx.stroke();
    ctx.fillStyle = '#8A6428';
    ctx.beginPath();
    ctx.moveTo(w / 2, divY - 7);
    ctx.lineTo(w / 2 + 7, divY);
    ctx.lineTo(w / 2, divY + 7);
    ctx.lineTo(w / 2 - 7, divY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1E3029';
    ctx.font = '400 23px "Source Serif 4", Georgia, serif';
    const bodyLines = [];
    (data.lines || []).forEach((ln) => {
      wrapTextLines(ctx, ln, innerW - 8, 2).forEach((wln) => {
        if (bodyLines.length < 6) bodyLines.push(wln);
      });
    });
    const bodyStartY = divY + 76;
    bodyLines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, bodyStartY + idx * 54);
    });

    ctx.fillStyle = '#75541F';
    ctx.font = '700 19px "IBM Plex Mono", monospace';
    ctx.fillText(`— ${data.folio || ''} —`, w / 2, h - 96);
  }

  return finalizeColorTex(canvas, maxAniso);
}

/* ---------- 9. Burgundy Woven Silk Ribbon Texture ---------- */
export function createSilkRibbonPBR(maxAniso) {
  const w = 128;
  const h = 512;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = w;
  colorCanvas.height = bumpCanvas.height = h;

  const ctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#6E1E2B';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  // Subtle diagonal silk twill weave
  ctx.strokeStyle = 'rgba(160, 62, 78, 0.22)';
  bctx.strokeStyle = 'rgba(165, 165, 165, 0.5)';
  ctx.lineWidth = 1;
  bctx.lineWidth = 1;
  for (let i = -h; i < w + h; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + h * 0.5, h);
    ctx.stroke();
    bctx.beginPath();
    bctx.moveTo(i, 0);
    bctx.lineTo(i + h * 0.5, h);
    bctx.stroke();
  }

  // Fine antique-gold woven selvedge stitching along both edges
  ctx.strokeStyle = 'rgba(222, 188, 120, 0.62)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.lineTo(11, h);
  ctx.moveTo(w - 11, 0);
  ctx.lineTo(w - 11, h);
  ctx.stroke();

  return {
    colorTex: finalizeColorTex(colorCanvas, maxAniso),
    bumpTex: finalizeDataTex(bumpCanvas, maxAniso)
  };
}

/* ---------- 10. Soft Radial Contact Shadow ---------- */
export function createContactShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(2, 8, 6, 0.66)');
  g.addColorStop(0.45, 'rgba(2, 8, 6, 0.32)');
  g.addColorStop(0.78, 'rgba(2, 8, 6, 0.08)');
  g.addColorStop(1, 'rgba(2, 8, 6, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}
