const http = require('node:http');
const express = require('express');

function createTurjumanTestApp(rootDir) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.static(rootDir, {
    index: 'index.html',
    fallthrough: true
  }));

  app.use((req, res) => {
    res.status(404).type('text/plain; charset=utf-8').send(`404 Not Found: ${req.originalUrl}`);
  });

  app.use((err, req, res, _next) => {
    const status = Number(err && err.statusCode) || 500;
    res.status(status).type('text/plain; charset=utf-8').send(err && err.message ? err.message : 'Internal Server Error');
  });

  return app;
}

function startEphemeralTestServer(rootDir) {
  return new Promise((resolve, reject) => {
    const app = createTurjumanTestApp(rootDir);
    const srv = app.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      resolve({
        srv,
        port: addr.port,
        url: `http://127.0.0.1:${addr.port}`,
        mode: 'ephemeral-express'
      });
    });
    srv.on('error', reject);
  });
}

function fetchText(url, timeoutMs = 3000) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode || 0, body }));
    });
    req.on('error', (err) => reject(err));
    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error(`Timed out after ${timeoutMs}ms requesting ${url}`));
    });
  });
}

async function verifyExternalTurjumanServer(rawUrl) {
  const normalized = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (!/^https?:\/\/.+/i.test(normalized)) {
    throw new Error(
      `Invalid TURJUMAN_URL "${rawUrl}". Expected an http:// or https:// base URL; refusing to fall back to the ephemeral server.`
    );
  }

  let res;
  try {
    res = await fetchText(`${normalized}/index.html`);
  } catch (err) {
    throw new Error(
      `Explicit TURJUMAN_URL "${normalized}" is unreachable (${err.message}). Refusing to silently switch to an ephemeral server.`
    );
  }

  if (res.status !== 200) {
    throw new Error(
      `Explicit TURJUMAN_URL "${normalized}/index.html" returned HTTP ${res.status} (expected 200). Refusing to fall back to an ephemeral server.`
    );
  }

  if (!res.body.includes('تُرْجُمان') || !res.body.includes('id="atelierShell"')) {
    throw new Error(
      `Explicit TURJUMAN_URL "${normalized}" does not appear to be serving Turjuman (missing Turjuman page signature). Refusing to proceed.`
    );
  }

  return normalized;
}

async function resolveTestTarget({ env = process.env, rootDir }) {
  const explicitUrl = env.TURJUMAN_URL && env.TURJUMAN_URL.trim();
  if (explicitUrl) {
    const url = await verifyExternalTurjumanServer(explicitUrl);
    return {
      url,
      srv: null,
      mode: 'explicit-external-server'
    };
  }
  return startEphemeralTestServer(rootDir);
}

module.exports = {
  createTurjumanTestApp,
  startEphemeralTestServer,
  verifyExternalTurjumanServer,
  resolveTestTarget,
  fetchText
};
