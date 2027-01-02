'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const OUTPUT = path.join(ROOT, 'site');

const ROOT_FILES = [
  'index.html', 'library.html', 'book.html', 'unit.html', 'unit-02.html',
  'lab.html', 'workbench.html', 'glossary.html', 'notebook.html', 'progress.html',
  'atelier.css', 'styles.css', 'library.css', 'platform.css', 'lab-workbench.css',
  'app.js', 'dashboard.js', 'home.js', 'book.js', 'render-unit.js',
  'lab.js', 'workbench.js', 'glossary.js', 'notebook.js', 'progress.js',
  'platform.js', 'shell.js'
];

const RUNTIME_DIRECTORIES = ['assets', 'data', 'fonts', 'js', 'vendor'];
const HTML_PAGES = ROOT_FILES.filter((file) => file.endsWith('.html')).concat('404.html');

function fail(message) {
  throw new Error('[prepare-pages] ' + message);
}

function safeCopyFile(relativePath) {
  const source = path.join(ROOT, relativePath);
  const destination = path.join(OUTPUT, relativePath);
  if (!fs.existsSync(source)) fail('Required runtime file is missing: ' + relativePath);

  const stat = fs.lstatSync(source);
  if (stat.isSymbolicLink() || !stat.isFile()) {
    fail('Expected a regular file, not a symlink or directory: ' + relativePath);
  }

  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(source, destination);
}

function copyDirectory(relativePath) {
  const source = path.join(ROOT, relativePath);
  const destination = path.join(OUTPUT, relativePath);
  if (!fs.existsSync(source) || !fs.lstatSync(source).isDirectory()) {
    fail('Required runtime directory is missing: ' + relativePath);
  }

  function walk(sourceDir, destinationDir) {
    fs.mkdirSync(destinationDir, { recursive: true });
    for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
      const from = path.join(sourceDir, entry.name);
      const to = path.join(destinationDir, entry.name);

      if (entry.isSymbolicLink()) {
        fail('Refusing to publish a symbolic link: ' + path.relative(ROOT, from));
      }
      if (entry.isDirectory()) {
        walk(from, to);
      } else if (entry.isFile()) {
        fs.copyFileSync(from, to);
      } else {
        fail('Unsupported filesystem entry: ' + path.relative(ROOT, from));
      }
    }
  }

  walk(source, destination);
}

function resolveLocalReference(fromFile, rawReference, kind) {
  const reference = String(rawReference || '').trim().replace(/&amp;/g, '&');
  if (!reference || reference.startsWith('#') || reference.startsWith('?')) return null;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(reference)) return null;

  if (reference.startsWith('/')) {
    fail(kind + ' uses a root-absolute URL that will break under the GitHub Pages project path: ' +
      fromFile + ' -> ' + reference);
  }

  const clean = reference.split(/[?#]/, 1)[0];
  if (!clean) return null;

  let decoded;
  try {
    decoded = decodeURIComponent(clean);
  } catch {
    fail('Invalid URL encoding in ' + kind + ': ' + fromFile + ' -> ' + reference);
  }

  const resolved = path.posix.normalize(
    path.posix.join(path.posix.dirname(fromFile), decoded.replace(/\\/g, '/'))
  );
  if (resolved === '..' || resolved.startsWith('../')) {
    fail(kind + ' escapes the site root: ' + fromFile + ' -> ' + reference);
  }
  return resolved;
}

function assertFileExists(relativePath, fromFile, reference) {
  const target = path.join(OUTPUT, ...relativePath.split('/'));
  if (fs.existsSync(target)) {
    const stat = fs.statSync(target);
    if (stat.isFile()) return;
    if (stat.isDirectory() && fs.existsSync(path.join(target, 'index.html'))) return;
  }
  fail('Broken local reference in ' + fromFile + ': ' + reference +
    ' (expected ' + relativePath + ')');
}

function validateHtmlReferences() {
  const htmlAttribute = /\b(?:src|href)\s*=\s*(["'])(.*?)\1/gi;

  for (const htmlFile of HTML_PAGES) {
    const fullPath = path.join(OUTPUT, htmlFile);
    if (!fs.existsSync(fullPath)) fail('Published HTML page is missing: ' + htmlFile);
    const source = fs.readFileSync(fullPath, 'utf8');

    for (const match of source.matchAll(htmlAttribute)) {
      const reference = match[2];
      const resolved = resolveLocalReference(htmlFile, reference, 'HTML reference');
      if (resolved !== null) assertFileExists(resolved, htmlFile, reference);
    }
  }
}

function validateCssReferences() {
  const cssFiles = [];
  function collect(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) collect(fullPath);
      else if (entry.isFile() && entry.name.toLowerCase().endsWith('.css')) {
        cssFiles.push(path.relative(OUTPUT, fullPath).split(path.sep).join('/'));
      }
    }
  }
  collect(OUTPUT);

  const cssUrl = /url\(\s*(?:(["'])(.*?)\1|([^)]*))\s*\)/gi;
  for (const cssFile of cssFiles) {
    const source = fs.readFileSync(path.join(OUTPUT, cssFile), 'utf8');
    for (const match of source.matchAll(cssUrl)) {
      const reference = (match[2] ?? match[3] ?? '').trim();
      const resolved = resolveLocalReference(cssFile, reference, 'CSS asset');
      if (resolved !== null) assertFileExists(resolved, cssFile, reference);
    }
  }
}

function countFiles(directory) {
  let count = 0;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) count += countFiles(fullPath);
    else if (entry.isFile()) count += 1;
  }
  return count;
}

function main() {
  fs.rmSync(OUTPUT, { recursive: true, force: true });
  fs.mkdirSync(OUTPUT, { recursive: true });

  for (const file of ROOT_FILES) safeCopyFile(file);
  for (const directory of RUNTIME_DIRECTORIES) copyDirectory(directory);

  fs.writeFileSync(path.join(OUTPUT, '.nojekyll'), '');
  const notFound = [
    '<!doctype html>',
    '<html lang="ar" dir="rtl">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <meta name="robots" content="noindex">',
    '  <title>الصفحة غير موجودة — تُرْجُمان</title>',
    '  <style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f8fb;color:#172536;font-family:Tahoma,Arial,sans-serif}main{max-width:34rem;padding:2rem;text-align:center}a{color:#0f4c81;font-weight:700}</style>',
    '</head>',
    '<body><main><p>404</p><h1>هذه الصفحة غير موجودة</h1><p>قد يكون الرابط قديماً أو غير صحيح.</p><a href="./">العودة إلى تُرْجُمان</a></main></body>',
    '</html>'
  ].join('\n');
  fs.writeFileSync(path.join(OUTPUT, '404.html'), notFound);
  fs.writeFileSync(path.join(OUTPUT, 'robots.txt'), 'User-agent: *\nAllow: /\n');

  if (!fs.existsSync(path.join(OUTPUT, 'data/units/basics-01.js'))) {
    fail('The first learning unit data file was not included in the website artifact.');
  }
  if (!fs.existsSync(path.join(OUTPUT, 'vendor/three/three.module.js'))) {
    fail('The local Three.js runtime was not included in the website artifact.');
  }

  validateHtmlReferences();
  validateCssReferences();

  const forbidden = [
    'server.js', 'package.json', 'package-lock.json', 'tests', 'audit-report',
    '.github', '.aistudio', 'src', 'design-explorations', 'redesign-v4-review'
  ];
  for (const entry of forbidden) {
    if (fs.existsSync(path.join(OUTPUT, entry))) {
      fail('Internal repository content must not be published: ' + entry);
    }
  }

  console.log('[prepare-pages] Static website is ready.');
  console.log('[prepare-pages] HTML pages: ' + HTML_PAGES.length);
  console.log('[prepare-pages] Runtime files: ' + countFiles(OUTPUT));
  console.log('[prepare-pages] Local HTML and CSS references: valid.');
  console.log('[prepare-pages] Internal tests, reports, source tree, and repository settings are excluded.');
}

main();
