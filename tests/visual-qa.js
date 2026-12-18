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

  // Background reference luminance (top-left pixel sampled cleanly)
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
  const buf = fs.readFileSync(filePath);
  const png = PNG.sync.read(buf);
  return computeGrid16(png);
}

function compareGrids(actualGrid, expectedGrid) {
  let sumDiff = 0;
  let maxBlockDiff = 0;
  for (let i = 0; i < actualGrid.length; i += 3) {
    const dr = Math.abs(actualGrid[i] - expectedGrid[i]);
    const dg = Math.abs(actualGrid[i + 1] - expectedGrid[i + 1]);
    const db = Math.abs(actualGrid[i + 2] - expectedGrid[i + 2]);
    sumDiff += dr + dg + db;
    const blockMax = Math.max(dr, dg, db);
    if (blockMax > maxBlockDiff) maxBlockDiff = blockMax;
  }
  const meanChannelDiff = Number((sumDiff / Math.max(1, actualGrid.length)).toFixed(2));
  return { meanChannelDiff, maxBlockDiff };
}

function verifyScreenshotSet({
  screenshotDir,
  baselinePath,
  reportPath,
  expectedItems,
  updateBaseline = false,
  maxMeanDiff = 14,
  maxBlockChannelDiff = 72
}) {
  const results = [];
  const failures = [];
  const nextBaseline = {
    schemaVersion: 1,
    gridSize: GRID_SIZE,
    tolerances: { maxMeanDiff, maxBlockChannelDiff },
    items: {}
  };

  let existingBaseline = null;
  if (!updateBaseline) {
    if (!fs.existsSync(baselinePath)) {
      throw new Error(
        `Visual baseline missing at ${baselinePath}. Run "npm run test:visual:baseline" to generate and verify the baseline first.`
      );
    }
    existingBaseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
  }

  for (const item of expectedItems) {
    const filePath = path.join(screenshotDir, item.file);
    if (!fs.existsSync(filePath)) {
      failures.push(`Missing screenshot: ${item.file}`);
      results.push({ file: item.file, ok: false, reason: 'missing' });
      continue;
    }

    const analysis = analyzePng(filePath);
    const dimOk = analysis.width === item.width && analysis.height === item.height;
    const contentOk = analysis.lumaStdDev >= 6 && analysis.nonBgRatio >= 0.02;

    if (!dimOk) {
      failures.push(`${item.file}: expected ${item.width}x${item.height}, got ${analysis.width}x${analysis.height}`);
    }
    if (!contentOk) {
      failures.push(`${item.file}: low visual variance (lumaStdDev=${analysis.lumaStdDev}, nonBgRatio=${analysis.nonBgRatio})`);
    }

    nextBaseline.items[item.file] = analysis;

    let diff = null;
    let baselineOk = true;
    if (!updateBaseline && existingBaseline && existingBaseline.items) {
      const base = existingBaseline.items[item.file];
      if (!base) {
        baselineOk = false;
        failures.push(`${item.file}: missing from visual baseline (${path.basename(baselinePath)})`);
      } else if (base.width !== analysis.width || base.height !== analysis.height) {
        baselineOk = false;
        failures.push(`${item.file}: baseline dimension mismatch (${base.width}x${base.height} vs ${analysis.width}x${analysis.height})`);
      } else {
        diff = compareGrids(analysis.grid16, base.grid16);
        if (diff.meanChannelDiff > maxMeanDiff || diff.maxBlockDiff > maxBlockChannelDiff) {
          baselineOk = false;
          failures.push(
            `${item.file}: visual drift exceeds tolerance (mean=${diff.meanChannelDiff} <= ${maxMeanDiff}, maxBlock=${diff.maxBlockDiff} <= ${maxBlockChannelDiff})`
          );
        }
      }
    }

    results.push({
      file: item.file,
      ok: dimOk && contentOk && baselineOk,
      width: analysis.width,
      height: analysis.height,
      lumaStdDev: analysis.lumaStdDev,
      nonBgRatio: analysis.nonBgRatio,
      diff
    });
  }

  if (updateBaseline) {
    fs.mkdirSync(path.dirname(baselinePath), { recursive: true });
    fs.writeFileSync(baselinePath, JSON.stringify(nextBaseline, null, 2) + '\n', 'utf8');
  }

  const report = {
    generatedAt: new Date().toISOString(),
    baselineUpdated: updateBaseline,
    totalScreenshots: expectedItems.length,
    passedCount: results.filter((r) => r.ok).length,
    failedCount: results.filter((r) => !r.ok).length,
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
  compareGrids,
  verifyScreenshotSet
};
