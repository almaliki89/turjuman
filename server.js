const express = require('express');
const path = require('node:path');

const BLOCKED_ROOT_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/bun.lock'
]);

const BLOCKED_DIR_PREFIXES = [
  '/node_modules',
  '/tests'
];

function normalizeRequestPathname(rawPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(String(rawPath || '/'));
  } catch {
    return null;
  }
  if (decoded.includes('\0')) return null;
  const unified = decoded.replace(/\\/g, '/');
  const normalized = path.posix.normalize(unified.startsWith('/') ? unified : `/${unified}`);
  return normalized;
}

function isBlockedInternalPath(rawPath) {
  const normalized = normalizeRequestPathname(rawPath);
  if (normalized === null) return { invalid: true, blocked: true, normalized: '' };

  const segments = normalized.split('/').filter(Boolean);
  if (segments.some((seg) => seg.startsWith('.'))) {
    return { invalid: false, blocked: true, normalized };
  }

  const lower = normalized.toLowerCase();
  if (BLOCKED_ROOT_FILES.has(lower)) {
    return { invalid: false, blocked: true, normalized };
  }
  if (BLOCKED_DIR_PREFIXES.some((prefix) => lower === prefix || lower.startsWith(`${prefix}/`))) {
    return { invalid: false, blocked: true, normalized };
  }

  return { invalid: false, blocked: false, normalized };
}

function createTurjumanApp(rootDir = __dirname) {
  const app = express();
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const check = isBlockedInternalPath(req.path);
    if (check.invalid) {
      res.status(400).type('text/plain; charset=utf-8').send('400 Bad Request');
      return;
    }
    if (check.blocked) {
      res.status(404).type('text/plain; charset=utf-8').send('404 Not Found');
      return;
    }
    next();
  });

  app.use(express.static(rootDir, {
    index: 'index.html',
    fallthrough: true,
    dotfiles: 'ignore'
  }));

  app.use((req, res) => {
    res.status(404).type('text/plain; charset=utf-8').send(`404 Not Found: ${req.path}`);
  });

  app.use((err, req, res, _next) => {
    const status = Number(err && (err.statusCode || err.status)) || 500;
    const message = status >= 500
      ? 'Internal Server Error'
      : (err && err.message ? err.message : 'Request Error');
    res.status(status).type('text/plain; charset=utf-8').send(message);
  });

  return app;
}

if (require.main === module) {
  const app = createTurjumanApp(__dirname);
  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

module.exports = {
  createTurjumanApp,
  isBlockedInternalPath,
  normalizeRequestPathname
};
