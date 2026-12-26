const fs = require('node:fs');
const path = require('node:path');
const { PNG } = require('pngjs');

const GRID_SIZE = 16;
const CROP_PATCH_SIZE = 32;

function computeGrid16(png) {
  const { width, height, data } = png;
  const grid = [];
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let sumLuma = 0;
  let sumLumaSq = 0;
  let nonBgPixels = 0;
  const totalPixels = width * height;

  const bgR = data[0];
  const bgG = data[1];
  const bgB = data[2];

  for (let i = 0; i < totalPixels; i += 1) {
    const off = i * 4;
    const r = data[off];
    const g = data[off + 1];
    const b = data[off + 2];
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    sumR += r;
    sumG += g;
    sumB += b;
    sumLuma += luma;
    sumLumaSq += luma * luma;
    if (Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB) > 24) {
      nonBgPixels += 1;
    }
  }

  const meanLuma = sumLuma / Math.max(1, totalPixels);
  const variance = Math.max(0, (sumLumaSq / Math.max(1, totalPixels)) - (meanLuma * meanLuma));
  const lumaStdDev = Number(Math.sqrt(variance).toFixed(2));
  const nonBgRatio = Number((nonBgPixels / Math.max(1, totalPixels)).toFixed(4));

  for (let gy = 0; gy < GRID_SIZE; gy += 1) {
    const y0 = Math.floor((gy * height) / GRID_SIZE);
    const y1 = Math.max(y0 + 1, Math.floor(((gy + 1) * height) / GRID_SIZE));
    for (let gx = 0; gx < GRID_SIZE; gx += 1) {
      const x0 = Math.floor((gx * width) / GRID_SIZE);
      const x1 = Math.max(x0 + 1, Math.floor(((gx + 1) * width) / GRID_SIZE));
      let br = 0;
      let bg = 0;
      let bb = 0;
      let count = 0;
      for (let y = y0; y < y1; y += 1) {
        for (let x = x0; x < x1; x += 1) {
          const off = (y * width + x) * 4;
          br += data[off];
          bg += data[off + 1];
          bb += data[off + 2];
          count += 1;
        }
      }
      grid.push(
        Math.round(br / count),
        Math.round(bg / count),
        Math.round(bb / count)
      );
    }
  }

  return {
    width,
    height,
    meanRgb: [
      Math.round(sumR / totalPixels),
      Math.round(sumG / totalPixels),
      Math.round(sumB / totalPixels)
    ],
    lumaStdDev,
    nonBgRatio,
    grid16: grid
  };
}

function readPngFile(filePath) {
  let buf;
  try {
    buf = fs.readFileSync(filePath);
  } catch (err) {
    throw new Error(`Unable to read screenshot "${filePath}": ${err.message}`);
  }
  let png;
  try {
    png = PNG.sync.read(buf);
  } catch (err) {
    throw new Error(`Invalid or corrupted PNG at "${filePath}": ${err.message}`);
  }
  if (!png || !png.width || !png.height || !png.data) {
    throw new Error(`Decoded PNG at "${filePath}" has invalid dimensions or empty pixel buffer.`);
  }
  return png;
}

function analyzePng(filePath) {
  const png = readPngFile(filePath);
  return computeGrid16(png);
}

function extractCropSignature(png, rect, patchSize = CROP_PATCH_SIZE) {
  const x0 = Math.max(0, Math.min(png.width - 1, Math.floor(rect.x || 0)));
  const y0 = Math.max(0, Math.min(png.height - 1, Math.floor(rect.y || 0)));
  const x1 = Math.max(x0 + 1, Math.min(png.width, Math.ceil((rect.x || 0) + (rect.width || 1))));
  const y1 = Math.max(y0 + 1, Math.min(png.height, Math.ceil((rect.y || 0) + (rect.height || 1))));
  const cw = x1 - x0;
  const ch = y1 - y0;

  const pixels = [];
  for (let py = 0; py < patchSize; py += 1) {
    const sy0 = y0 + Math.floor((py * ch) / patchSize);
    const sy1 = Math.max(sy0 + 1, y0 + Math.floor(((py + 1) * ch) / patchSize));
    for (let px = 0; px < patchSize; px += 1) {
      const sx0 = x0 + Math.floor((px * cw) / patchSize);
      const sx1 = Math.max(sx0 + 1, x0 + Math.floor(((px + 1) * cw) / patchSize));
      let r = 0;
      let g = 0;
      let b = 0;
      let cnt = 0;
      for (let y = sy0; y < sy1; y += 1) {
        for (let x = sx0; x < sx1; x += 1) {
          const off = (y * png.width + x) * 4;
          r += png.data[off];
          g += png.data[off + 1];
          b += png.data[off + 2];
          cnt += 1;
        }
      }
      pixels.push(
        Math.round(r / cnt),
        Math.round(g / cnt),
        Math.round(b / cnt)
      );
    }
  }

  return {
    x: x0,
    y: y0,
    width: cw,
    height: ch,
    patchSize,
    pixels
  };
}

function computeSsimFromLumaArrays(lumaA, lumaB, width, height, winSize = 8) {
  const C1 = 6.5025; // (0.01 * 255)^2
  const C2 = 58.5225; // (0.03 * 255)^2
  const step = Math.max(2, Math.floor(winSize / 2));
  let ssimSum = 0;
  let winCount = 0;

  const w = Math.min(width, winSize);
  const h = Math.min(height, winSize);
  for (let y0 = 0; y0 <= height - h; y0 += step) {
    for (let x0 = 0; x0 <= width - w; x0 += step) {
      let meanA = 0;
      let meanB = 0;
      const n = w * h;
      for (let dy = 0; dy < h; dy += 1) {
        for (let dx = 0; dx < w; dx += 1) {
          const idx = (y0 + dy) * width + (x0 + dx);
          meanA += lumaA[idx];
          meanB += lumaB[idx];
        }
      }
      meanA /= n;
      meanB /= n;

      let varA = 0;
      let varB = 0;
      let cov = 0;
      for (let dy = 0; dy < h; dy += 1) {
        for (let dx = 0; dx < w; dx += 1) {
          const idx = (y0 + dy) * width + (x0 + dx);
          const da = lumaA[idx] - meanA;
          const db = lumaB[idx] - meanB;
          varA += da * da;
          varB += db * db;
          cov += da * db;
        }
      }
      varA /= Math.max(1, n - 1);
      varB /= Math.max(1, n - 1);
      cov /= Math.max(1, n - 1);

      const num = (2 * meanA * meanB + C1) * (2 * cov + C2);
      const den = (meanA * meanA + meanB * meanB + C1) * (varA + varB + C2);
      ssimSum += den === 0 ? 1 : (num / den);
      winCount += 1;
    }
  }

  return Number((winCount ? ssimSum / winCount : 1).toFixed(4));
}

function compareCropSignatures(actualCrop, expectedCrop) {
  if (!actualCrop || !expectedCrop || !actualCrop.pixels || !expectedCrop.pixels) {
    throw new Error('Both crop signatures must contain pixel arrays');
  }
  if (actualCrop.pixels.length !== expectedCrop.pixels.length || actualCrop.patchSize !== expectedCrop.patchSize) {
    throw new Error('Crop signature patch dimensions must match');
  }
  const nPixels = actualCrop.pixels.length / 3;
  const lumaA = new Float64Array(nPixels);
  const lumaB = new Float64Array(nPixels);
  let sumAbs = 0;
  let maxChannelDiff = 0;

  for (let i = 0; i < nPixels; i += 1) {
    const off = i * 3;
    const ar = actualCrop.pixels[off];
    const ag = actualCrop.pixels[off + 1];
    const ab = actualCrop.pixels[off + 2];
    const er = expectedCrop.pixels[off];
    const eg = expectedCrop.pixels[off + 1];
    const eb = expectedCrop.pixels[off + 2];
    const dr = Math.abs(ar - er);
    const dg = Math.abs(ag - eg);
    const db = Math.abs(ab - eb);
    sumAbs += dr + dg + db;
    maxChannelDiff = Math.max(maxChannelDiff, dr, dg, db);
    lumaA[i] = 0.2126 * ar + 0.7152 * ag + 0.0722 * ab;
    lumaB[i] = 0.2126 * er + 0.7152 * eg + 0.0722 * eb;
  }

  const mae = Number((sumAbs / Math.max(1, actualCrop.pixels.length)).toFixed(2));
  const ssim = computeSsimFromLumaArrays(lumaA, lumaB, actualCrop.patchSize, actualCrop.patchSize, 8);
  return {
    mae,
    maxChannelDiff,
    ssim,
    width: actualCrop.width,
    height: actualCrop.height
  };
}

function computePixelMaeAndSsim(pngA, pngB, rect = null) {
  const x0 = rect ? Math.max(0, Math.floor(rect.x || 0)) : 0;
  const y0 = rect ? Math.max(0, Math.floor(rect.y || 0)) : 0;
  const w = rect
    ? Math.max(1, Math.min(pngA.width - x0, pngB.width - x0, Math.ceil(rect.width)))
    : Math.min(pngA.width, pngB.width);
  const h = rect
    ? Math.max(1, Math.min(pngA.height - y0, pngB.height - y0, Math.ceil(rect.height)))
    : Math.min(pngA.height, pngB.height);

  const n = w * h;
  const lumaA = new Float64Array(n);
  const lumaB = new Float64Array(n);
  let sumAbs = 0;
  let maxChannelDiff = 0;

  for (let dy = 0; dy < h; dy += 1) {
    const y = y0 + dy;
    for (let dx = 0; dx < w; dx += 1) {
      const x = x0 + dx;
      const offA = (y * pngA.width + x) * 4;
      const offB = (y * pngB.width + x) * 4;
      const dr = Math.abs(pngA.data[offA] - pngB.data[offB]);
      const dg = Math.abs(pngA.data[offA + 1] - pngB.data[offB + 1]);
      const db = Math.abs(pngA.data[offA + 2] - pngB.data[offB + 2]);
      sumAbs += dr + dg + db;
      maxChannelDiff = Math.max(maxChannelDiff, dr, dg, db);
      const li = dy * w + dx;
      lumaA[li] = 0.2126 * pngA.data[offA] + 0.7152 * pngA.data[offA + 1] + 0.0722 * pngA.data[offA + 2];
      lumaB[li] = 0.2126 * pngB.data[offB] + 0.7152 * pngB.data[offB + 1] + 0.0722 * pngB.data[offB + 2];
    }
  }

  return {
    mae: Number((sumAbs / Math.max(1, n * 3)).toFixed(2)),
    maxChannelDiff,
    ssim: computeSsimFromLumaArrays(lumaA, lumaB, w, h, 8),
    width: w,
    height: h
  };
}

function downsampleGrid(grid16, factor) {
  const targetSize = GRID_SIZE / factor;
  const out = [];
  for (let ty = 0; ty < targetSize; ty += 1) {
    for (let tx = 0; tx < targetSize; tx += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let n = 0;
      for (let dy = 0; dy < factor; dy += 1) {
        for (let dx = 0; dx < factor; dx += 1) {
          const gy = ty * factor + dy;
          const gx = tx * factor + dx;
          const idx = (gy * GRID_SIZE + gx) * 3;
          r += grid16[idx];
          g += grid16[idx + 1];
          b += grid16[idx + 2];
          n += 1;
        }
      }
      out.push(Math.round(r / n), Math.round(g / n), Math.round(b / n));
    }
  }
  return out;
}

function diffGrid(actualGrid, expectedGrid) {
  let sumDiff = 0;
  let maxBlockDiff = 0;
  let elevatedCells = 0;
  const cellCount = actualGrid.length / 3;

  for (let i = 0; i < actualGrid.length; i += 3) {
    const dr = Math.abs(actualGrid[i] - expectedGrid[i]);
    const dg = Math.abs(actualGrid[i + 1] - expectedGrid[i + 1]);
    const db = Math.abs(actualGrid[i + 2] - expectedGrid[i + 2]);
    sumDiff += dr + dg + db;
    const blockMax = Math.max(dr, dg, db);
    if (blockMax > maxBlockDiff) maxBlockDiff = blockMax;
    if (blockMax > 24) elevatedCells += 1;
  }

  return {
    meanChannelDiff: Number((sumDiff / Math.max(1, actualGrid.length)).toFixed(2)),
    maxBlockDiff,
    elevatedCellsRatio: Number((elevatedCells / Math.max(1, cellCount)).toFixed(4))
  };
}

function computeRegionDiffs(actualGrid16, expectedGrid16) {
  const regions = {
    topbar: (gx, gy) => gy <= 1,
    upperContent: (gx, gy) => gy >= 2 && gy <= 7,
    lowerContent: (gx, gy) => gy >= 8 && gy <= 13,
    bottomBar: (gx, gy) => gy >= 14,
    rtlSidebarEdge: (gx) => gx >= 13
  };

  const regionMeans = {};
  let worstRegion = { name: 'topbar', meanDiff: 0 };

  for (const [name, pred] of Object.entries(regions)) {
    let sum = 0;
    let channels = 0;
    for (let gy = 0; gy < GRID_SIZE; gy += 1) {
      for (let gx = 0; gx < GRID_SIZE; gx += 1) {
        if (!pred(gx, gy)) continue;
        const idx = (gy * GRID_SIZE + gx) * 3;
        sum += Math.abs(actualGrid16[idx] - expectedGrid16[idx]);
        sum += Math.abs(actualGrid16[idx + 1] - expectedGrid16[idx + 1]);
        sum += Math.abs(actualGrid16[idx + 2] - expectedGrid16[idx + 2]);
        channels += 3;
      }
    }
    const mean = Number((sum / Math.max(1, channels)).toFixed(2));
    regionMeans[name] = mean;
    if (mean > worstRegion.meanDiff) {
      worstRegion = { name, meanDiff: mean };
    }
  }

  return { regionMeans, worstRegion };
}

function compareGrids(actualGrid16, expectedGrid16) {
  const fine = diffGrid(actualGrid16, expectedGrid16);
  const grid8 = diffGrid(downsampleGrid(actualGrid16, 2), downsampleGrid(expectedGrid16, 2));
  const grid4 = diffGrid(downsampleGrid(actualGrid16, 4), downsampleGrid(expectedGrid16, 4));
  const { regionMeans, worstRegion } = computeRegionDiffs(actualGrid16, expectedGrid16);

  return {
    meanChannelDiff: fine.meanChannelDiff,
    maxBlockDiff: fine.maxBlockDiff,
    elevatedCellsRatio: fine.elevatedCellsRatio,
    grid8MeanDiff: grid8.meanChannelDiff,
    grid8MaxDiff: grid8.maxBlockDiff,
    grid4MeanDiff: grid4.meanChannelDiff,
    grid4MaxDiff: grid4.maxBlockDiff,
    worstRegion,
    regionMeans
  };
}

function verifyScreenshotSet({
  screenshotDir,
  baselinePath,
  reportPath,
  expectedItems,
  updateBaseline = false,
  skipBaselineComparison = false,
  maxMeanDiff = 14,
  maxBlockChannelDiff = 72,
  maxGrid8MeanDiff = 11,
  maxGrid8BlockDiff = 48,
  maxGrid4MeanDiff = 9,
  maxRegionMeanDiff = 22,
  maxElevatedCellsRatio = 0.14,
  maxCropMae = 10,
  minCropSsim = 0.88,
  maxFullPageHeightDriftRatio = 0.05
}) {
  if (updateBaseline && skipBaselineComparison) {
    throw new Error('Cannot simultaneously set updateBaseline and skipBaselineComparison.');
  }

  const results = [];
  const failures = [];
  const nextBaseline = {
    schemaVersion: 2,
    generatedByPlatform: process.platform,
    baselineAuthoritativePlatform: 'win32',
    generatedAt: new Date().toISOString(),
    gridSize: GRID_SIZE,
    cropPatchSize: CROP_PATCH_SIZE,
    tolerances: { maxMeanDiff, maxBlockChannelDiff, maxCropMae, minCropSsim },
    items: {}
  };

  let existingBaseline = null;
  if (!updateBaseline && !skipBaselineComparison) {
    if (!fs.existsSync(baselinePath)) {
      throw new Error(
        `Visual baseline missing at ${baselinePath}. Run "npm run test:visual:baseline" on Windows to generate a candidate Windows baseline for review first.`
      );
    }
    existingBaseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
  }

  for (const item of expectedItems) {
    const filePath = path.join(screenshotDir, item.file);
    if (!fs.existsSync(filePath)) {
      const msg = `Missing screenshot: ${item.file}`;
      failures.push(msg);
      results.push({
        file: item.file,
        ok: false,
        structural: { ok: false, reason: 'missing' },
        comparison: { status: skipBaselineComparison ? 'skipped' : 'missing' }
      });
      continue;
    }

    let png;
    let analysis;
    try {
      png = readPngFile(filePath);
      analysis = computeGrid16(png);
    } catch (err) {
      failures.push(err.message);
      results.push({
        file: item.file,
        ok: false,
        structural: { ok: false, reason: err.message },
        comparison: { status: skipBaselineComparison ? 'skipped' : 'aborted' }
      });
      continue;
    }

    const widthOk = item.width ? analysis.width === item.width : analysis.width > 0;
    const heightOk = item.fullPage
      ? analysis.height >= (item.minHeight || 800)
      : (item.height ? analysis.height === item.height : analysis.height > 0);
    const dimOk = widthOk && heightOk;
    const contentOk = analysis.lumaStdDev >= 6 && analysis.nonBgRatio >= 0.02;
    const structuralOk = dimOk && contentOk;

    if (!dimOk) {
      failures.push(
        item.fullPage
          ? `${item.file} [structural]: expected full-page ${item.width}x(>=${item.minHeight || 800}), got ${analysis.width}x${analysis.height}`
          : `${item.file} [structural]: expected ${item.width}x${item.height}, got ${analysis.width}x${analysis.height}`
      );
    }
    if (!contentOk) {
      failures.push(`${item.file} [structural]: blank or low-variance render (lumaStdDev=${analysis.lumaStdDev}, nonBgRatio=${analysis.nonBgRatio})`);
    }

    const cropSignatures = {};
    if (Array.isArray(item.crops)) {
      for (const cropSpec of item.crops) {
        if (!cropSpec || !cropSpec.name) continue;
        cropSignatures[cropSpec.name] = extractCropSignature(png, cropSpec);
      }
    }

    nextBaseline.items[item.file] = {
      ...analysis,
      fullPage: !!item.fullPage,
      ...(Object.keys(cropSignatures).length ? { crops: cropSignatures } : {})
    };

    let comparisonObj = {
      status: updateBaseline ? 'baseline-updated' : (skipBaselineComparison ? 'skipped-platform-capture-only' : 'compared'),
      ok: true,
      metrics: null,
      crops: {}
    };

    if (!updateBaseline && !skipBaselineComparison && existingBaseline && existingBaseline.items) {
      const base = existingBaseline.items[item.file];
      if (!base) {
        comparisonObj.ok = false;
        failures.push(`${item.file} [signature]: missing from visual baseline (${path.basename(baselinePath)})`);
      } else {
        const widthMismatch = base.width !== analysis.width;
        const heightDrift = Math.abs(base.height - analysis.height);
        const heightDriftRatio = heightDrift / Math.max(1, base.height);
        const heightMismatch = item.fullPage
          ? heightDriftRatio > maxFullPageHeightDriftRatio
          : base.height !== analysis.height;

        if (widthMismatch || heightMismatch) {
          comparisonObj.ok = false;
          failures.push(`${item.file} [signature]: baseline dimension mismatch (${base.width}x${base.height} vs ${analysis.width}x${analysis.height})`);
        } else {
          const diff = compareGrids(analysis.grid16, base.grid16);
          comparisonObj.metrics = diff;
          const reasons = [];
          if (diff.meanChannelDiff > maxMeanDiff) reasons.push(`16x16 mean=${diff.meanChannelDiff} > ${maxMeanDiff}`);
          if (diff.maxBlockDiff > maxBlockChannelDiff) reasons.push(`16x16 maxBlock=${diff.maxBlockDiff} > ${maxBlockChannelDiff}`);
          if (diff.grid8MeanDiff > maxGrid8MeanDiff) reasons.push(`8x8 mean=${diff.grid8MeanDiff} > ${maxGrid8MeanDiff}`);
          if (diff.grid8MaxDiff > maxGrid8BlockDiff) reasons.push(`8x8 maxBlock=${diff.grid8MaxDiff} > ${maxGrid8BlockDiff}`);
          if (diff.grid4MeanDiff > maxGrid4MeanDiff) reasons.push(`4x4 mean=${diff.grid4MeanDiff} > ${maxGrid4MeanDiff}`);
          if (diff.worstRegion.meanDiff > maxRegionMeanDiff) {
            reasons.push(`region "${diff.worstRegion.name}" mean=${diff.worstRegion.meanDiff} > ${maxRegionMeanDiff}`);
          }
          if (diff.elevatedCellsRatio > maxElevatedCellsRatio) {
            reasons.push(`elevatedCells=${(diff.elevatedCellsRatio * 100).toFixed(1)}% > ${(maxElevatedCellsRatio * 100).toFixed(1)}%`);
          }

          if (base.crops && Object.keys(base.crops).length) {
            for (const [cropName, expectedCrop] of Object.entries(base.crops)) {
              const actualCrop = cropSignatures[cropName] || extractCropSignature(png, expectedCrop, expectedCrop.patchSize || CROP_PATCH_SIZE);
              const cropDiff = compareCropSignatures(actualCrop, expectedCrop);
              comparisonObj.crops[cropName] = cropDiff;
              if (cropDiff.mae > maxCropMae) {
                reasons.push(`crop "${cropName}" MAE=${cropDiff.mae} > ${maxCropMae}`);
              }
              if (cropDiff.ssim < minCropSsim) {
                reasons.push(`crop "${cropName}" SSIM=${cropDiff.ssim} < ${minCropSsim}`);
              }
            }
          }

          if (reasons.length) {
            comparisonObj.ok = false;
            failures.push(`${item.file} [signature]: visual drift in ${diff.worstRegion.name} (${reasons.join(', ')})`);
          }
        }
      }
    }

    results.push({
      file: item.file,
      fullPage: !!item.fullPage,
      ok: structuralOk && comparisonObj.ok,
      width: analysis.width,
      height: analysis.height,
      lumaStdDev: analysis.lumaStdDev,
      nonBgRatio: analysis.nonBgRatio,
      structural: {
        ok: structuralOk,
        width: analysis.width,
        height: analysis.height,
        lumaStdDev: analysis.lumaStdDev,
        nonBgRatio: analysis.nonBgRatio
      },
      comparison: comparisonObj,
      diff: comparisonObj.metrics
    });
  }

  if (updateBaseline) {
    fs.mkdirSync(path.dirname(baselinePath), { recursive: true });
    fs.writeFileSync(baselinePath, JSON.stringify(nextBaseline, null, 2) + '\n', 'utf8');
  }

  const comparisonStatus = updateBaseline
    ? 'baseline-updated'
    : (skipBaselineComparison ? 'skipped-platform-capture-only' : 'compared');

  const verificationMode = updateBaseline
    ? 'baseline-generation'
    : (skipBaselineComparison ? 'structural-capture-only' : 'baseline-comparison');

  const comparedItems = results.filter((r) => r.comparison && r.comparison.metrics);
  const allCropMetrics = comparedItems.flatMap((r) => Object.values((r.comparison && r.comparison.crops) || {}));

  const report = {
    generatedAt: new Date().toISOString(),
    platform: process.platform,
    arch: process.arch,
    baselineAuthoritativePlatform: 'win32',
    verificationMode,
    comparisonStatus,
    baselineCompared: comparisonStatus === 'compared',
    baselineUpdated: updateBaseline,
    baselineSkippedReason: skipBaselineComparison
      ? 'Windows structural capture-only mode: PNG integrity, dimensions, and variance validated without comparing against an approved Windows rendering baseline.'
      : null,
    tolerances: {
      maxMeanDiff,
      maxBlockChannelDiff,
      maxGrid8MeanDiff,
      maxGrid8BlockDiff,
      maxGrid4MeanDiff,
      maxRegionMeanDiff,
      maxElevatedCellsRatio,
      maxCropMae,
      minCropSsim,
      maxFullPageHeightDriftRatio
    },
    totalScreenshots: expectedItems.length,
    fullPageCount: expectedItems.filter((x) => x.fullPage).length,
    passedCount: results.filter((r) => r.ok).length,
    failedCount: results.filter((r) => !r.ok).length,
    structuralSummary: {
      total: expectedItems.length,
      passed: results.filter((r) => r.structural && r.structural.ok).length,
      failed: results.filter((r) => !r.structural || !r.structural.ok).length
    },
    comparisonSummary: {
      status: comparisonStatus,
      comparedCount: comparedItems.length,
      structuralOnlyCount: skipBaselineComparison ? results.length : 0,
      failedCount: comparedItems.filter((r) => !r.comparison.ok).length,
      cropEvaluationsCount: allCropMetrics.length,
      worstMeanDiff: comparedItems.reduce((m, r) => Math.max(m, r.comparison.metrics.meanChannelDiff), 0),
      worstGrid8Diff: comparedItems.reduce((m, r) => Math.max(m, r.comparison.metrics.grid8MeanDiff), 0),
      worstRegionDiff: comparedItems.reduce((m, r) => Math.max(m, r.comparison.metrics.worstRegion.meanDiff), 0),
      worstCropMae: allCropMetrics.reduce((m, c) => Math.max(m, c.mae), 0),
      minCropSsim: allCropMetrics.length ? allCropMetrics.reduce((m, c) => Math.min(m, c.ssim), 1) : null
    },
    failures,
    items: results
  };

  if (reportPath) {
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  }

  if (failures.length) {
    throw new Error(`Visual QA failed (${failures.length} issues):\n- ${failures.join('\n- ')}`);
  }

  return report;
}

module.exports = {
  analyzePng,
  extractCropSignature,
  compareCropSignatures,
  computePixelMaeAndSsim,
  downsampleGrid,
  computeRegionDiffs,
  compareGrids,
  verifyScreenshotSet
};
