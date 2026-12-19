const fs = require('node:fs');
const path = require('node:path');
const { PNG } = require('pngjs');

const GRID_SIZE = 16;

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

function analyzePng(filePath) {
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
  return computeGrid16(png);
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
  maxElevatedCellsRatio = 0.14
}) {
  if (updateBaseline && skipBaselineComparison) {
    throw new Error('Cannot simultaneously set updateBaseline and skipBaselineComparison.');
  }

  const results = [];
  const failures = [];
  const nextBaseline = {
    schemaVersion: 1,
    gridSize: GRID_SIZE,
    tolerances: { maxMeanDiff, maxBlockChannelDiff },
    items: {}
  };

  let existingBaseline = null;
  if (!updateBaseline && !skipBaselineComparison) {
    if (!fs.existsSync(baselinePath)) {
      throw new Error(
        `Visual baseline missing at ${baselinePath}. Run "npm run test:visual:baseline" on Linux to generate and verify the baseline first.`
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

    let analysis;
    try {
      analysis = analyzePng(filePath);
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

    const dimOk = analysis.width === item.width && analysis.height === item.height;
    const contentOk = analysis.lumaStdDev >= 6 && analysis.nonBgRatio >= 0.02;
    const structuralOk = dimOk && contentOk;

    if (!dimOk) {
      failures.push(`${item.file} [structural]: expected ${item.width}x${item.height}, got ${analysis.width}x${analysis.height}`);
    }
    if (!contentOk) {
      failures.push(`${item.file} [structural]: blank or low-variance render (lumaStdDev=${analysis.lumaStdDev}, nonBgRatio=${analysis.nonBgRatio})`);
    }

    nextBaseline.items[item.file] = analysis;

    let comparisonObj = {
      status: updateBaseline ? 'baseline-updated' : (skipBaselineComparison ? 'skipped-platform-capture-only' : 'compared'),
      ok: true,
      metrics: null
    };

    if (!updateBaseline && !skipBaselineComparison && existingBaseline && existingBaseline.items) {
      const base = existingBaseline.items[item.file];
      if (!base) {
        comparisonObj.ok = false;
        failures.push(`${item.file} [signature]: missing from visual baseline (${path.basename(baselinePath)})`);
      } else if (base.width !== analysis.width || base.height !== analysis.height) {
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
        if (reasons.length) {
          comparisonObj.ok = false;
          failures.push(`${item.file} [signature]: visual drift in ${diff.worstRegion.name} (${reasons.join(', ')})`);
        }
      }
    }

    results.push({
      file: item.file,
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

  const comparedItems = results.filter((r) => r.comparison && r.comparison.metrics);
  const report = {
    generatedAt: new Date().toISOString(),
    platform: process.platform,
    arch: process.arch,
    comparisonStatus,
    baselineCompared: comparisonStatus === 'compared',
    baselineUpdated: updateBaseline,
    baselineSkippedReason: skipBaselineComparison
      ? 'Cross-platform capture mode: structural PNG validation enforced without comparing against the Linux rendering baseline.'
      : null,
    tolerances: {
      maxMeanDiff,
      maxBlockChannelDiff,
      maxGrid8MeanDiff,
      maxGrid8BlockDiff,
      maxGrid4MeanDiff,
      maxRegionMeanDiff,
      maxElevatedCellsRatio
    },
    totalScreenshots: expectedItems.length,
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
      worstMeanDiff: comparedItems.reduce((m, r) => Math.max(m, r.comparison.metrics.meanChannelDiff), 0),
      worstGrid8Diff: comparedItems.reduce((m, r) => Math.max(m, r.comparison.metrics.grid8MeanDiff), 0),
      worstRegionDiff: comparedItems.reduce((m, r) => Math.max(m, r.comparison.metrics.worstRegion.meanDiff), 0)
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
  downsampleGrid,
  computeRegionDiffs,
  compareGrids,
  verifyScreenshotSet
};
