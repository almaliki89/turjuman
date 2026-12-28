const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function readFile(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function createStorageMock() {
  const store = new Map();
  return {
    get length() { return store.size; },
    key(i) { return Array.from(store.keys())[i] || null; },
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { store.set(String(k), String(v)); },
    removeItem(k) { store.delete(k); },
    clear() { store.clear(); }
  };
}

function createDomMock(pathname = '/index.html', initialIds = []) {
  const listeners = {};
  const idMap = new Map();
  let activeElement = null;

  class MockClassList {
    constructor(el) { this.el = el; this.set = new Set(); }
    add(...cls) { cls.forEach((c) => c && this.set.add(c)); this.el._syncClass(); }
    remove(...cls) { cls.forEach((c) => this.set.delete(c)); this.el._syncClass(); }
    toggle(c, force) {
      const has = this.set.has(c);
      const next = force === undefined ? !has : !!force;
      if (next) this.set.add(c); else this.set.delete(c);
      this.el._syncClass();
      return next;
    }
    contains(c) { return this.set.has(c); }
  }

  class MockElement {
    constructor(tagName = 'div') {
      this.tagName = String(tagName).toUpperCase();
      this.children = [];
      this.parentNode = null;
      this.attributes = {};
      this.dataset = {};
      this.style = {};
      this.listeners = {};
      this.hidden = false;
      this.disabled = false;
      this.inert = false;
      this.value = '';
      this._id = '';
      this._className = '';
      this._innerHTML = '';
      this._textContent = '';
      this.classList = new MockClassList(this);
    }
    set id(v) {
      if (this._id && idMap.get(this._id) === this) idMap.delete(this._id);
      this._id = String(v || '');
      if (this._id) idMap.set(this._id, this);
    }
    get id() { return this._id; }
    set className(v) {
      this._className = String(v || '');
      this.classList.set = new Set(this._className.split(/\s+/).filter(Boolean));
    }
    get className() { return this._className; }
    _syncClass() { this._className = Array.from(this.classList.set).join(' '); }
    setAttribute(k, v) {
      const key = String(k);
      const val = String(v);
      this.attributes[key] = val;
      if (key === 'id') this.id = val;
      else if (key === 'class') this.className = val;
      else if (key === 'hidden') this.hidden = true;
      else if (key === 'disabled') this.disabled = true;
      else if (key === 'inert') this.inert = true;
      else if (key.startsWith('data-')) {
        const prop = key.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
        this.dataset[prop] = val;
      }
    }
    getAttribute(k) {
      if (k === 'id') return this._id || null;
      if (k === 'class') return this._className || null;
      return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null;
    }
    removeAttribute(k) {
      const key = String(k);
      delete this.attributes[key];
      if (key === 'hidden') this.hidden = false;
      else if (key === 'disabled') this.disabled = false;
      else if (key === 'inert') this.inert = false;
    }
    hasAttribute(k) { return k in this.attributes; }
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      if (typeof this._onChildAppended === 'function') this._onChildAppended(child);
      return child;
    }
    insertBefore(newNode, refNode) {
      newNode.parentNode = this;
      const idx = refNode ? this.children.indexOf(refNode) : -1;
      if (idx === -1) this.children.push(newNode);
      else this.children.splice(idx, 0, newNode);
      return newNode;
    }
    remove() {
      if (this.parentNode) {
        this.parentNode.children = this.parentNode.children.filter((c) => c !== this);
        this.parentNode = null;
      }
    }
    contains(node) {
      let cur = node;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentNode;
      }
      return false;
    }
    get firstChild() { return this.children[0] || null; }
    get nextSibling() {
      if (!this.parentNode) return null;
      const idx = this.parentNode.children.indexOf(this);
      return idx >= 0 ? (this.parentNode.children[idx + 1] || null) : null;
    }
    set innerHTML(html) {
      this._innerHTML = String(html || '');
      this.children = [];
      const voidTags = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'path', 'circle', 'line', 'rect', 'polygon']);
      const stack = [this];
      const tokenRe = /<\/([a-z0-9-]+)\s*>|<([a-z0-9-]+)\b([^>]*?)(\/?)>/gi;
      let m;
      while ((m = tokenRe.exec(this._innerHTML)) !== null) {
        if (m[1]) {
          const closeTag = m[1].toUpperCase();
          for (let i = stack.length - 1; i > 0; i -= 1) {
            if (stack[i].tagName === closeTag) {
              stack.length = i;
              break;
            }
          }
          continue;
        }
        const tag = m[2];
        const attrsStr = m[3] || '';
        const selfClose = !!m[4] || voidTags.has(tag.toLowerCase());
        const parent = stack[stack.length - 1];
        const idMatch = attrsStr.match(/\bid="([^"]+)"/i);
        const id = idMatch ? idMatch[1] : '';
        let el;
        if (id && idMap.has(id)) {
          el = idMap.get(id);
        } else {
          el = new MockElement(tag);
          for (const am of attrsStr.matchAll(/([a-z0-9:-]+)(?:="([^"]*)")?/gi)) {
            if (!am[1] || am[1] === '/') continue;
            el.setAttribute(am[1], am[2] !== undefined ? am[2] : '');
          }
        }
        el.parentNode = parent;
        parent.children.push(el);
        if (!selfClose) stack.push(el);
      }
    }
    get innerHTML() { return this._innerHTML; }
    set textContent(t) { this._textContent = String(t || ''); }
    get textContent() { return this._textContent; }
    addEventListener(ev, fn) {
      if (!this.listeners[ev]) this.listeners[ev] = [];
      this.listeners[ev].push(fn);
    }
    dispatchEvent(ev) {
      const event = typeof ev === 'string' ? { type: ev } : ev;
      event.target = event.target || this;
      event.currentTarget = this;
      event.preventDefault = event.preventDefault || (() => {});
      (this.listeners[event.type] || []).forEach((fn) => fn(event));
    }
    click() { this.dispatchEvent({ type: 'click', target: this }); }
    focus() { activeElement = this; }
    scrollIntoView() {}
    closest(sel) {
      let cur = this;
      while (cur) {
        if (cur._matchesSingle(sel)) return cur;
        cur = cur.parentNode;
      }
      return null;
    }
    _matchesSingle(part) {
      const p = String(part || '').trim();
      if (!p) return false;
      const simpleParts = p.split(/\s+/);
      const token = simpleParts[simpleParts.length - 1];
      if (token.startsWith('#')) return this._id === token.slice(1);
      if (token.startsWith('.')) return this.classList.contains(token.slice(1).split('[')[0]);
      if (token.startsWith('[')) {
        const m = token.match(/^\[([a-z0-9-]+)(?:="([^"]*)")?\]/i);
        if (!m) return false;
        return m[2] !== undefined ? this.getAttribute(m[1]) === m[2] : this.hasAttribute(m[1]);
      }
      let ok = true;
      let rest = token;
      if (rest.includes(':not([disabled])')) {
        if (this.disabled) return false;
        rest = rest.replace(':not([disabled])', '');
      }
      if (rest.includes(':not([tabindex="-1"])')) {
        if (this.getAttribute('tabindex') === '-1') return false;
        rest = rest.replace(':not([tabindex="-1"])', '');
      }
      if (rest.includes('[href]')) {
        if (!this.hasAttribute('href')) return false;
        rest = rest.replace('[href]', '');
      }
      if (rest.includes('[tabindex]')) {
        if (!this.hasAttribute('tabindex')) return false;
        rest = rest.replace('[tabindex]', '');
      }
      if (rest.includes('[data-')) {
        const dm = rest.match(/\[(data-[a-z0-9-]+)\]/i);
        if (dm && !this.hasAttribute(dm[1])) return false;
        rest = rest.replace(/\[data-[a-z0-9-]+\]/gi, '');
      }
      const tagPart = rest.split(/[.#[ ]/)[0];
      if (tagPart && tagPart !== '*') ok = this.tagName.toLowerCase() === tagPart.toLowerCase();
      return ok;
    }
    querySelector(sel) {
      const all = this.querySelectorAll(sel);
      return all[0] || null;
    }
    querySelectorAll(sel) {
      const parts = String(sel || '').split(',').map((s) => s.trim()).filter(Boolean);
      const out = [];
      const seen = new Set();
      const walk = (node) => {
        for (const ch of node.children) {
          if (parts.some((p) => ch._matchesSingle(p)) && !seen.has(ch)) {
            seen.add(ch);
            out.push(ch);
          }
          walk(ch);
        }
      };
      walk(this);
      return out;
    }
  }

  const body = new MockElement('body');
  const htmlEl = new MockElement('html');
  const atelierShell = new MockElement('div');
  atelierShell.id = 'atelierShell';
  const workspace = new MockElement('div');
  workspace.className = 'at-workspace';
  atelierShell.appendChild(workspace);
  body.appendChild(atelierShell);

  initialIds.forEach((id) => {
    if (!idMap.has(id)) {
      const tag = id.includes('Form') || id.includes('form') ? 'form'
        : id.includes('Input') || id.includes('Inp') || id.includes('Search') || id.includes('search') ? 'input'
        : id.includes('Sel') || id.includes('Book') || id.includes('Filter') ? 'select'
        : 'div';
      const el = new MockElement(tag);
      el.id = id;
      workspace.appendChild(el);
    }
  });

  const document = {
    documentElement: htmlEl,
    body,
    get activeElement() { return activeElement; },
    createElement(tag) { return new MockElement(tag); },
    getElementById(id) { return idMap.get(id) || null; },
    querySelector(sel) { return body.querySelector(sel); },
    querySelectorAll(sel) { return body.querySelectorAll(sel); },
    addEventListener(ev, fn) {
      if (!listeners[ev]) listeners[ev] = [];
      listeners[ev].push(fn);
    },
    dispatchEvent(ev) {
      ev.preventDefault = ev.preventDefault || (() => {});
      (listeners[ev.type] || []).forEach((fn) => fn(ev));
    }
  };

  return { document, idMap, MockElement, pathname };
}

function loadContext({ pathname = '/index.html', initialIds = [], search = '', includeLabData = false } = {}) {
  const storage = createStorageMock();
  const { document, idMap } = createDomMock(pathname, initialIds);
  const winListeners = {};
  const location = new URL(`http://127.0.0.1:3000${pathname}${search}`);

  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Set,
    Map,
    RegExp,
    Error,
    URL,
    URLSearchParams,
    Blob: class { constructor(parts, opts) { this.parts = parts; this.opts = opts; } },
    FileReader: class {},
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init && init.detail; } },
    setTimeout,
    clearTimeout,
    localStorage: storage,
    document,
    location,
    innerWidth: 390,
    CSS: { escape: (s) => String(s || '') },
    IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} },
    getSelection: () => null,
    history: { replaceState() {} },
    matchMedia: () => ({ matches: false }),
    addEventListener(ev, fn) {
      if (!winListeners[ev]) winListeners[ev] = [];
      winListeners[ev].push(fn);
    },
    dispatchEvent(ev) {
      (winListeners[ev.type] || []).forEach((fn) => fn(ev));
    }
  };
  sandbox.window = sandbox;

  vm.createContext(sandbox);
  vm.runInContext(readFile('data/manifest.js'), sandbox, { filename: 'data/manifest.js' });
  if (includeLabData) {
    vm.runInContext(readFile('data/corpus-index.js'), sandbox, { filename: 'data/corpus-index.js' });
    vm.runInContext(readFile('data/linguistic-lab.js'), sandbox, { filename: 'data/linguistic-lab.js' });
  }
  vm.runInContext(readFile('platform.js'), sandbox, { filename: 'platform.js' });

  return { sandbox, storage, document, idMap };
}

test('CSS invariants: balanced braces, zero-pill discipline, Arabic letter-spacing: 0, and mobile drawer styles', () => {
  const cssFiles = ['atelier.css', 'platform.css', 'library.css', 'styles.css', 'lab-workbench.css'];
  for (const file of cssFiles) {
    const css = readFile(file);
    const openCount = (css.match(/\{/g) || []).length;
    const closeCount = (css.match(/\}/g) || []).length;
    assert.equal(openCount, closeCount, `${file} has unbalanced braces (${openCount} { vs ${closeCount} })`);
    assert.equal(/999px/.test(css), false, `${file} must not use 999px pill border-radius`);
    assert.equal(/#F7F3EA|#FAF8F3|#EFECE4/i.test(css), false, `${file} must not contain legacy warm-parchment hex values`);
  }

  const atelier = readFile('atelier.css');
  assert.match(atelier, /body\s*\{[^}]*letter-spacing:\s*0;/s, 'atelier.css body must enforce letter-spacing: 0 for Arabic');
  assert.match(atelier, /h1,\s*h2,\s*h3,\s*h4\s*\{[^}]*letter-spacing:\s*0;/s, 'atelier.css headings must enforce letter-spacing: 0');
  assert.match(atelier, /\.at-bottom-nav\s*\{[^}]*repeat\(5,\s*minmax\(0,\s*1fr\)\)/s, 'mobile bottom nav must be a 5-slot grid');
  assert.match(atelier, /\.at-mob-sheet\b/, 'mobile More sheet styles must exist in atelier.css');
  assert.match(atelier, /env\(safe-area-inset-bottom/, 'mobile navigation must respect safe-area-inset-bottom');

  assert.match(readFile('platform.css'), /\.dash-hero-text h1\s*\{[^}]*letter-spacing:\s*0;/s);
  assert.match(readFile('library.css'), /\.book-hero h1\s*\{[^}]*letter-spacing:\s*0;/s);
  assert.match(readFile('styles.css'), /\.hero h1\s*\{[^}]*letter-spacing:\s*0;/s);
  assert.match(readFile('lab-workbench.css'), /\.v4-hero h1\s*\{[^}]*letter-spacing:\s*0;/s);
});

test('HTML integrity: unboxed index & progress sections, zero stray .dash-panel boxes, required script IDs present', () => {
  const indexHtml = readFile('index.html');
  const progressHtml = readFile('progress.html');
  assert.equal(/class="[^"]*\bdash-panel\b/.test(indexHtml), false, 'index.html should not wrap sections in .dash-panel');
  assert.equal(/class="[^"]*\bdash-panel\b/.test(progressHtml), false, 'progress.html should not wrap sections in .dash-panel');

  const pageRequiredIds = {
    'index.html': ['atelierShell', 'greet', 'dashContext', 'streakNum', 'streakSub', 'continueCard', 'dailyChallengeCard', 'dailySource', 'statGrid', 'perfPanel', 'insightsList', 'heatmapBox', 'recentNotes', 'recentDecisions', 'recentGlossary', 'toolGrid', 'miniBooks'],
    'library.html': ['atelierShell', 'statLine', 'recentOpenedWrap', 'recentOpenedStrip', 'libSearch', 'statusTabs', 'domainChips', 'libCountNote', 'viewModeTabs', 'constellationShell', 'bookGrid', 'noBooks'],
    'book.html': ['atelierShell', 'bookHero', 'bookParts', 'researchDesk', 'bookFoot'],
    'unit.html': ['atelierShell', 'progressBar', 'backChip', 'studioPctRead', 'unitFontDown', 'unitFontUp', 'unitLeadingBtn', 'unitBilingualBtn', 'unitMarginBtn', 'unitFocusBtn', 'selPopover', 'selHighlightBtn', 'marginDrawer', 'stage'],
    'unit-02.html': ['atelierShell', 'progressBar', 'examples', 'literalInput', 'commInput', 'modelBtn', 'modelAnswer', 'quiz', 'quizResult', 'notebook', 'clearNotebook', 'u2FocusBtn'],
    'lab.html': ['atelierShell', 'labToolTabs', 'labStage'],
    'workbench.html': ['atelierShell', 'wbToolTabs', 'wbStage'],
    'progress.html': ['atelierShell', 'profName', 'nameForm', 'nameInput', 'nameMsg', 'openPrefsFromObs', 'obsPrefsGrid', 'profStats', 'obsWorkspaceStrip', 'obsRadarStatus', 'obsRadarSvgWrap', 'obsRadarInspector', 'obsAcquisitionWrap', 'obsActivity', 'domainBars', 'weakAreas', 'nextCard', 'bookProgress', 'backupBtn', 'restoreInput', 'backupMsg'],
    'glossary.html': ['atelierShell', 'glossaryHeroTitle', 'termIntro', 'glossaryModeTabs', 'glossaryPane', 'clustersPane', 'tabClustersBtn', 'termMasteryStrip', 'termForm', 'termEn', 'termAr', 'termNote', 'termCatInput', 'formMsg', 'recallBox', 'recallMeta', 'recallCloseBtn', 'recallCardHost', 'termSearch', 'termBookFilter', 'termCatFilter', 'recallStartBtn', 'exportBtn', 'termStatusTabs', 'termList', 'termEmpty', 'memoryPane'],
    'notebook.html': ['atelierShell', 'nbIntro', 'nbSearch', 'nbBook', 'nbSort', 'nbSelfTestBtn', 'nbExport', 'nbClear', 'nbCatChips', 'nbSummaryStrip', 'nbTaxonomyVisual', 'nbMsg', 'nbList', 'nbEmpty']
  };

  for (const [page, ids] of Object.entries(pageRequiredIds)) {
    const html = readFile(page);
    for (const id of ids) {
      assert.ok(html.includes(`id="${id}"`), `${page} is missing required id="${id}"`);
    }
  }
});

test('platform.js PF core: light theme default, glossary, error classification, semantic diff, knowledge graph, backup round-trip', () => {
  const { sandbox } = loadContext();
  const PF = sandbox.PF;

  assert.equal(PF.theme(), 'light');
  PF.toggleTheme();
  assert.equal(PF.theme(), 'dark');
  PF.setPrefs({ themeMode: 'reading', numerals: 'latin' });
  assert.equal(PF.theme(), 'reading');
  PF.setPrefs({ themeMode: 'dark', numerals: 'latin' });
  assert.equal(PF.theme(), 'dark');
  assert.equal(PF.arNum(42), '42');
  PF.setPrefs({ numerals: 'arabic' });
  assert.equal(PF.arNum(42), '٤٢');

  const added = PF.addTerm({ en: 'consideration', ar: 'عِوَض / مقابل', note: 'عقدي', category: 'ترجمة قانونية' });
  assert.equal(added.added, true);
  assert.equal(PF.glossary().length, 1);
  PF.setTermStatus(PF.glossary()[0], 'mastered');
  assert.equal(PF.getTermStatus(PF.glossary()[0]), 'mastered');

  const firstUnit = PF.allUnits()[0];
  assert.ok(firstUnit, 'manifest should provide at least one unit');
  PF.saveQuiz(firstUnit.id, 1, 2);
  PF.write(`mutarjim.notebook.${firstUnit.id}`, [
    { q: 'اختر المقابل', chosen: 'ترجمة حرفية', right: 'ترجمة تواصلية', why: 'خطأ في السياق والدلالة', at: '2026-01-01T00:00:00.000Z' }
  ]);
  const errs = PF.notebookAll();
  assert.equal(errs.length, 1);
  assert.equal(PF.classifyError(errs[0]).key, 'semantic');
  PF.toggleErrorResolved(errs[0]);
  assert.ok(PF.resolvedErrors()[PF.errorEntryId(errs[0])]);

  const diff = PF.analyzeSemanticDiff('Submit 3 reports', 'لا تسلّم 3 تقارير', 'سلّم 2 تقارير');
  assert.ok(diff.addedCount >= 1 || diff.removedCount >= 1);
  assert.ok(diff.meaningShifts.length >= 1, 'should flag negation and number mismatch');

  const graph = PF.buildKnowledgeGraph();
  assert.ok(graph.books.length > 10 && graph.concepts.length >= 5 && graph.edges.length > 10);

  const backup = PF.exportBackup();
  assert.equal(backup.app, 'turjuman');
  sandbox.localStorage.clear();
  assert.equal(PF.glossary().length, 0);
  const restored = PF.importBackup(backup);
  assert.equal(restored.ok, true);
  assert.equal(PF.glossary().length, 1);
});

test('shell.js mobile navigation: 4 primary routes + More drawer sheet with ARIA & active secondary state', () => {
  const { sandbox, document } = loadContext({ pathname: '/progress.html' });
  vm.runInContext(readFile('shell.js'), sandbox, { filename: 'shell.js' });

  const shellEl = document.getElementById('atelierShell');
  const bottomNav = shellEl.children.find((c) => c.classList.contains('at-bottom-nav'));
  assert.ok(bottomNav, 'shell.js must append .at-bottom-nav');

  const primaryLinks = (bottomNav.innerHTML.match(/<a class="at-bnav-link/g) || []);
  assert.equal(primaryLinks.length, 4, 'bottom nav must have exactly 4 primary route links');
  assert.match(bottomNav.innerHTML, /href="index\.html"/);
  assert.match(bottomNav.innerHTML, /href="library\.html"/);
  assert.match(bottomNav.innerHTML, /href="lab\.html"/);
  assert.match(bottomNav.innerHTML, /href="workbench\.html"/);

  const moreBtn = document.getElementById('mobMoreBtn');
  assert.ok(moreBtn, '#mobMoreBtn must exist');
  assert.equal(moreBtn.getAttribute('aria-expanded'), 'false');
  assert.equal(moreBtn.getAttribute('aria-controls'), 'atMobSheet');
  assert.match(bottomNav.innerHTML, /at-bnav-link at-bnav-more is-active/, 'More button should show active state on progress.html');
  assert.match(bottomNav.innerHTML, /at-bnav-dot/, 'More button should display active dot indicator on secondary routes');

  const sheetBackdrop = document.getElementById('atMobSheetBackdrop');
  assert.ok(sheetBackdrop);
  assert.equal(sheetBackdrop.hidden, true);
  assert.match(sheetBackdrop.innerHTML, /role="dialog"/);
  assert.match(sheetBackdrop.innerHTML, /aria-modal="true"/);
  assert.match(sheetBackdrop.innerHTML, /href="progress\.html"/);
  assert.match(sheetBackdrop.innerHTML, /href="glossary\.html"/);
  assert.match(sheetBackdrop.innerHTML, /href="notebook\.html"/);

  // Verify focus trap, background inert isolation, and scroll-lock preservation/restoration
  document.documentElement.style.overflow = 'auto';
  document.body.style.overflow = 'visible';
  document.body.style.paddingRight = '12px';

  const sidebarEl = shellEl.children.find((c) => c.classList.contains('at-sidebar'));
  const workspaceEl = shellEl.children.find((c) => c.classList.contains('at-workspace'));

  moreBtn.focus();
  moreBtn.click();
  assert.equal(sheetBackdrop.hidden, false);
  assert.equal(moreBtn.getAttribute('aria-expanded'), 'true');
  assert.equal(sidebarEl.getAttribute('aria-hidden'), 'true');
  assert.equal(workspaceEl.getAttribute('aria-hidden'), 'true');
  assert.equal(bottomNav.getAttribute('aria-hidden'), 'true');
  assert.equal(workspaceEl.inert, true);
  assert.equal(sheetBackdrop.hasAttribute('inert'), false, '#atMobSheetBackdrop itself must not be inert');
  assert.equal(document.documentElement.style.overflow, 'hidden');
  assert.equal(document.body.style.overflow, 'hidden');

  const sheetEl = document.getElementById('atMobSheet');
  const closeBtn = document.getElementById('atMobSheetClose');
  const sheetPrefsBtn = document.getElementById('mobSheetPrefsBtn');
  assert.equal(document.activeElement, closeBtn, 'Opening drawer must focus first focusable element inside #atMobSheet');

  // Shift+Tab from first focusable wraps to last
  document.dispatchEvent({ type: 'keydown', key: 'Shift', shiftKey: true });
  document.dispatchEvent({ type: 'keydown', key: 'Tab', shiftKey: true });
  assert.equal(document.activeElement, sheetPrefsBtn, 'Shift+Tab on first focusable must wrap to last focusable');

  // Tab from last focusable wraps to first
  document.dispatchEvent({ type: 'keydown', key: 'Tab', shiftKey: false });
  assert.equal(document.activeElement, closeBtn, 'Tab on last focusable must wrap to first focusable');

  document.dispatchEvent({ type: 'keydown', key: 'Escape' });
  assert.equal(sheetBackdrop.hidden, true);
  assert.equal(moreBtn.getAttribute('aria-expanded'), 'false');
  assert.equal(workspaceEl.inert, false);
  assert.equal(workspaceEl.hasAttribute('aria-hidden'), false);
  assert.equal(bottomNav.hasAttribute('aria-hidden'), false);
  assert.equal(document.documentElement.style.overflow, 'auto', 'must restore prior html overflow style');
  assert.equal(document.body.style.overflow, 'visible', 'must restore prior body overflow style');
  assert.equal(document.body.style.paddingRight, '12px', 'must restore prior body paddingRight style');
  assert.equal(document.activeElement, moreBtn, 'Escape must restore focus to #mobMoreBtn');

  // Quick action button inside More sheet also restores scroll-lock and inert cleanly
  moreBtn.click();
  assert.equal(workspaceEl.inert, true);
  sheetPrefsBtn.click();
  assert.equal(sheetBackdrop.hidden, true);
  assert.equal(workspaceEl.inert, false);
  assert.equal(document.body.style.overflow, 'visible');
});

test('page scripts smoke-test cleanly against DOM IDs without uncaught errors', () => {
  const specs = [
    {
      script: 'dashboard.js',
      pathname: '/index.html',
      ids: ['greet', 'dashContext', 'streakNum', 'streakSub', 'continueCard', 'dailyChallengeCard', 'dailySource', 'statGrid', 'perfPanel', 'insightsList', 'heatmapBox', 'recentNotes', 'recentDecisions', 'recentGlossary', 'toolGrid', 'miniBooks'],
      includeLabData: false
    },
    {
      script: 'home.js',
      pathname: '/library.html',
      ids: ['statLine', 'recentOpenedWrap', 'recentOpenedStrip', 'libSearch', 'statusTabs', 'domainChips', 'libCountNote', 'viewModeTabs', 'constellationShell', 'bookGrid', 'noBooks'],
      includeLabData: false
    },
    {
      script: 'book.js',
      pathname: '/book.html',
      search: '?b=basics',
      ids: ['bookHero', 'bookParts', 'researchDesk', 'bookFoot'],
      includeLabData: false
    },
    {
      script: 'lab.js',
      pathname: '/lab.html',
      search: '?tool=anatomy',
      ids: ['labToolTabs', 'labStage'],
      includeLabData: true
    },
    {
      script: 'workbench.js',
      pathname: '/workbench.html',
      search: '?tool=diff',
      ids: ['wbToolTabs', 'wbStage'],
      includeLabData: true
    },
    {
      script: 'progress.js',
      pathname: '/progress.html',
      ids: ['profName', 'nameForm', 'nameInput', 'nameMsg', 'openPrefsFromObs', 'obsPrefsGrid', 'profStats', 'obsWorkspaceStrip', 'obsRadarStatus', 'obsRadarSvgWrap', 'obsRadarInspector', 'obsAcquisitionWrap', 'obsActivity', 'domainBars', 'weakAreas', 'nextCard', 'bookProgress', 'backupBtn', 'restoreInput', 'backupMsg'],
      includeLabData: false
    },
    {
      script: 'glossary.js',
      pathname: '/glossary.html',
      ids: ['glossaryHeroTitle', 'termIntro', 'glossaryModeTabs', 'tabGlossaryBtn', 'tabClustersBtn', 'tabMemoryBtn', 'glossaryPane', 'clustersPane', 'termMasteryStrip', 'termForm', 'termEn', 'termAr', 'termNote', 'termCatInput', 'formMsg', 'recallBox', 'recallMeta', 'recallCloseBtn', 'recallCardHost', 'termSearch', 'termBookFilter', 'termCatFilter', 'recallStartBtn', 'exportBtn', 'termStatusTabs', 'termList', 'termEmpty', 'memoryPane'],
      includeLabData: false
    },
    {
      script: 'notebook.js',
      pathname: '/notebook.html',
      ids: ['nbIntro', 'nbSearch', 'nbBook', 'nbSort', 'nbSelfTestBtn', 'nbExport', 'nbClear', 'nbCatChips', 'nbSummaryStrip', 'nbTaxonomyVisual', 'nbMsg', 'nbList', 'nbEmpty'],
      includeLabData: false
    }
  ];

  for (const s of specs) {
    const { sandbox, document } = loadContext({
      pathname: s.pathname,
      initialIds: s.ids,
      search: s.search || '',
      includeLabData: s.includeLabData
    });
    vm.runInContext(readFile('shell.js'), sandbox, { filename: 'shell.js' });
    vm.runInContext(readFile(s.script), sandbox, { filename: s.script });

    if (s.script === 'dashboard.js') {
      assert.ok(document.getElementById('statGrid').innerHTML.length > 0, 'dashboard.js should populate #statGrid');
    } else if (s.script === 'lab.js') {
      assert.ok(document.getElementById('labStage').innerHTML.length > 0, 'lab.js should populate #labStage');
    } else if (s.script === 'workbench.js') {
      assert.ok(document.getElementById('wbStage').innerHTML.length > 0, 'workbench.js should populate #wbStage');
    } else if (s.script === 'progress.js') {
      assert.ok(document.getElementById('obsWorkspaceStrip').innerHTML.length > 0, 'progress.js should populate #obsWorkspaceStrip');
    } else if (s.script === 'glossary.js') {
      assert.equal(document.getElementById('glossaryPane').hidden, false, 'glossary.js default tab should keep #glossaryPane visible');
      const gCtx = loadContext({
        pathname: '/glossary.html',
        search: '?tab=clusters',
        initialIds: s.ids,
        includeLabData: false
      });
      vm.runInContext(readFile('shell.js'), gCtx.sandbox, { filename: 'shell.js' });
      vm.runInContext(readFile('glossary.js'), gCtx.sandbox, { filename: 'glossary.js' });
      assert.equal(gCtx.document.getElementById('clustersPane').hidden, false, 'glossary.js ?tab=clusters must reveal #clustersPane');
      assert.ok(gCtx.document.getElementById('clustersPane').innerHTML.length > 0, 'glossary.js must render domain atlas/clusters');
    } else if (s.script === 'notebook.js') {
      assert.ok(document.getElementById('nbTaxonomyVisual').innerHTML.length > 0, 'notebook.js should render #nbTaxonomyVisual');
    }
  }
});

test('unit.html (render-unit.js) independent workspace test with basics-01 dataset', () => {
  const unitIds = [
    'progressBar', 'backChip', 'studioPctRead', 'unitFontDown', 'unitFontUp',
    'unitLeadingBtn', 'unitBilingualBtn', 'unitMarginBtn', 'unitFocusBtn',
    'selPopover', 'selHighlightBtn', 'marginDrawer', 'stage'
  ];
  const { sandbox, document, storage } = loadContext({
    pathname: '/unit.html',
    search: '?u=basics-01',
    initialIds: unitIds
  });
  vm.runInContext(readFile('data/methods.js'), sandbox, { filename: 'data/methods.js' });
  vm.runInContext(readFile('shell.js'), sandbox, { filename: 'shell.js' });

  document.body._onChildAppended = (child) => {
    if (child.tagName === 'SCRIPT' && child.src && child.src.startsWith('data/units/')) {
      vm.runInContext(readFile(child.src), sandbox, { filename: child.src });
      if (typeof child.onload === 'function') child.onload();
    }
  };

  vm.runInContext(readFile('render-unit.js'), sandbox, { filename: 'render-unit.js' });

  const stage = document.getElementById('stage');
  assert.match(stage.innerHTML, /الحرفي أم التواصلي؟/, 'unit.html must render real basics-01 title');
  assert.match(stage.innerHTML, /dir="ltr"/, 'unit.html must include dir="ltr" English blocks');
  assert.match(stage.innerHTML, /id="trStudio"/, 'unit.html must render Translation Studio');
  assert.match(stage.innerHTML, /id="decisionMap"/, 'unit.html must render Decision Map');
  assert.match(stage.innerHTML, /id="quiz"/, 'unit.html must render Quiz section');
  assert.match(stage.innerHTML, /id="cardsSelfTestBtn"/, 'unit.html must render flashcard self-test toggle');
  assert.match(stage.innerHTML, /sec-folio-idx/, 'unit.html must render folio section indices');

  const biBtn = document.getElementById('unitBilingualBtn');
  biBtn.click();
  assert.equal(document.documentElement.getAttribute('data-bilingual'), 'parallel');
  biBtn.click();
  assert.equal(document.documentElement.getAttribute('data-bilingual'), 'stacked');

  const focusBtn = document.getElementById('unitFocusBtn');
  focusBtn.click();
  assert.equal(document.documentElement.classList.contains('focus-mode'), true);
  focusBtn.click();
  assert.equal(document.documentElement.classList.contains('focus-mode'), false);

  const visited = JSON.parse(storage.getItem('mutarjim.visits') || '{}');
  assert.ok(visited['basics-01'], 'unit.html must record unit visit in mutarjim.visits');
});

test('unit-02.html (app.js) independent standalone lesson workspace test with data/unit-02.js', () => {
  const u2Ids = [
    'progressBar', 'examples', 'literalInput', 'commInput', 'modelBtn',
    'modelAnswer', 'quiz', 'quizResult', 'notebook', 'clearNotebook', 'u2FocusBtn'
  ];
  const { sandbox, document, storage } = loadContext({
    pathname: '/unit-02.html',
    initialIds: u2Ids
  });
  vm.runInContext(readFile('data/unit-02.js'), sandbox, { filename: 'data/unit-02.js' });
  vm.runInContext(readFile('shell.js'), sandbox, { filename: 'shell.js' });
  vm.runInContext(readFile('app.js'), sandbox, { filename: 'app.js' });

  assert.equal(sandbox.UNIT_DATA.id, 'unit-02');
  const exHost = document.getElementById('examples');
  assert.match(exHost.innerHTML, /He is a chicken\./, 'unit-02.html must render examples from data/unit-02.js');
  const quizHost = document.getElementById('quiz');
  assert.match(quizHost.innerHTML, /Don’t beat about the bush/, 'unit-02.html must render quiz items from data/unit-02.js');

  const modelBox = document.getElementById('modelAnswer');
  modelBox.hidden = true;
  document.getElementById('modelBtn').click();
  assert.equal(modelBox.hidden, false, '#modelBtn must reveal #modelAnswer');
  assert.equal(document.getElementById('modelBtn').getAttribute('aria-expanded'), 'true', '#modelBtn must report aria-expanded="true" when open');
  document.getElementById('modelBtn').click();
  assert.equal(modelBox.hidden, true, '#modelBtn second click must hide #modelAnswer');
  assert.equal(document.getElementById('modelBtn').getAttribute('aria-expanded'), 'false', '#modelBtn must report aria-expanded="false" when closed');
  assert.ok(readFile('unit-02.html').includes('href="unit.html?u=basics-03"'), 'unit-02.html must link forward to basics-03');

  sandbox.addToNotebook({ q: 'سؤال تجريبي', chosen: 'حرفية', right: 'تواصلية', why: 'سبب تجريبي' });
  const nbItems = JSON.parse(storage.getItem('mutarjim.notebook.unit-02') || '[]');
  assert.equal(nbItems.length, 1, 'unit-02.html must persist notebook entries under mutarjim.notebook.unit-02');
  assert.match(document.getElementById('notebook').innerHTML, /سؤال تجريبي/);

  document.getElementById('clearNotebook').click();
  const clearedItems = JSON.parse(storage.getItem('mutarjim.notebook.unit-02') || '[]');
  assert.equal(clearedItems.length, 0, '#clearNotebook must clear mutarjim.notebook.unit-02');
});

test('test-server.js: default ephemeral isolation without port 3000 reuse and strict 404 handling', async () => {
  const { resolveTestTarget, fetchText } = require('./test-server');
  const resolved = await resolveTestTarget({ env: {}, rootDir: ROOT });
  try {
    assert.equal(resolved.mode, 'ephemeral-express');
    assert.ok(resolved.srv);
    assert.notEqual(String(resolved.port), '3000', 'Must not reuse port 3000 by default');

    const okRes = await fetchText(`${resolved.url}/library.html`);
    assert.equal(okRes.status, 200);
    assert.ok(okRes.body.includes('المكتبة الأكاديمية'));

    const missingHtml = await fetchText(`${resolved.url}/does-not-exist-404.html`);
    assert.equal(missingHtml.status, 404);
    assert.equal(missingHtml.body.includes('id="atelierShell"'), false);

    const missingAsset = await fetchText(`${resolved.url}/does-not-exist.js`);
    assert.equal(missingAsset.status, 404);
  } finally {
    if (resolved.srv) {
      if (typeof resolved.srv.closeAllConnections === 'function') resolved.srv.closeAllConnections();
      await new Promise((r) => resolved.srv.close(r));
    }
  }
});

test('visual-qa.js: multi-scale region sensitivity, crop MAE + SSIM, full-page validation, corrupted PNG rejection, and platform capture-only reporting', () => {
  const os = require('node:os');
  const { PNG } = require('pngjs');
  const {
    compareGrids,
    extractCropSignature,
    compareCropSignatures,
    computePixelMaeAndSsim,
    verifyScreenshotSet
  } = require('./visual-qa');

  const baseGrid = new Array(16 * 16 * 3).fill(20);
  const topbarShiftedGrid = baseGrid.slice();
  // Shift only topbar band (gy = 0..1) by +40 RGB channels
  for (let gy = 0; gy <= 1; gy += 1) {
    for (let gx = 0; gx < 16; gx += 1) {
      const idx = (gy * 16 + gx) * 3;
      topbarShiftedGrid[idx] = 60;
      topbarShiftedGrid[idx + 1] = 60;
      topbarShiftedGrid[idx + 2] = 60;
    }
  }
  const diff = compareGrids(topbarShiftedGrid, baseGrid);
  assert.equal(diff.worstRegion.name, 'topbar');
  assert.equal(diff.worstRegion.meanDiff, 40);
  assert.ok(diff.grid8MeanDiff > 0 && diff.grid4MeanDiff > 0);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'turjuman-vqa-'));
  try {
    // Valid patterned PNG passes capture-only structural verification without an approved Windows baseline
    const makePatternPng = (w, h, fn) => {
      const p = new PNG({ width: w, height: h });
      for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
          const off = (y * w + x) * 4;
          const [r, g, b] = fn(x, y);
          p.data[off] = r;
          p.data[off + 1] = g;
          p.data[off + 2] = b;
          p.data[off + 3] = 255;
        }
      }
      return p;
    };

    const validPng = makePatternPng(128, 128, (x, y) => {
      if (x >= 16 && x < 64 && y >= 16 && y < 64) {
        return [(x * 11) % 240, 140, (y * 9) % 220];
      }
      return [18, 22, 28];
    });
    const mutatedCropPng = makePatternPng(128, 128, (x, y) => {
      if (x >= 16 && x < 64 && y >= 16 && y < 64) {
        return [210, 40, 40]; // Localized component color/structure break inside 48x48 crop
      }
      return [18, 22, 28];
    });

    const pixDiffSame = computePixelMaeAndSsim(validPng, validPng, { x: 16, y: 16, width: 48, height: 48 });
    assert.equal(pixDiffSame.mae, 0);
    assert.equal(pixDiffSame.ssim, 1);

    const pixDiffMut = computePixelMaeAndSsim(mutatedCropPng, validPng, { x: 16, y: 16, width: 48, height: 48 });
    assert.ok(pixDiffMut.mae > 40, `Pixel MAE must flag local mutation (got ${pixDiffMut.mae})`);
    assert.ok(pixDiffMut.ssim < 0.7, `Pixel SSIM must drop sharply on structure loss (got ${pixDiffMut.ssim})`);

    const sigA = extractCropSignature(validPng, { x: 16, y: 16, width: 48, height: 48 });
    const sigB = extractCropSignature(mutatedCropPng, { x: 16, y: 16, width: 48, height: 48 });
    const sigDiff = compareCropSignatures(sigB, sigA);
    assert.ok(sigDiff.mae > 40 && sigDiff.ssim < 0.7);

    fs.writeFileSync(path.join(tmpDir, 'sample.png'), PNG.sync.write(validPng));
    const basePath = path.join(tmpDir, 'crop-baseline.json');
    const upReport = verifyScreenshotSet({
      screenshotDir: tmpDir,
      baselinePath: basePath,
      expectedItems: [{
        file: 'sample.png',
        width: 128,
        height: 128,
        crops: [{ name: 'widget', x: 16, y: 16, width: 48, height: 48 }]
      }],
      updateBaseline: true
    });
    assert.equal(upReport.passedCount, 1);
    assert.equal(upReport.verificationMode, 'baseline-generation');

    fs.writeFileSync(path.join(tmpDir, 'sample.png'), PNG.sync.write(mutatedCropPng));
    assert.throws(() => verifyScreenshotSet({
      screenshotDir: tmpDir,
      baselinePath: basePath,
      expectedItems: [{
        file: 'sample.png',
        width: 128,
        height: 128,
        crops: [{ name: 'widget', x: 16, y: 16, width: 48, height: 48 }]
      }],
      maxMeanDiff: 120,
      maxBlockChannelDiff: 255,
      maxGrid8MeanDiff: 120,
      maxGrid8BlockDiff: 255,
      maxGrid4MeanDiff: 120,
      maxRegionMeanDiff: 120,
      maxElevatedCellsRatio: 1,
      maxCropMae: 10,
      minCropSsim: 0.88
    }), /crop "widget" MAE=|crop "widget" SSIM=/, 'Even when coarse grid tolerances are relaxed, crop MAE + SSIM must catch localized component drift');

    // Full-page verification check
    const fullPagePng = makePatternPng(120, 420, (x, y) => [((x * 5) % 180) + 20, ((y * 3) % 180) + 20, 90]);
    fs.writeFileSync(path.join(tmpDir, 'full.png'), PNG.sync.write(fullPagePng));
    const report = verifyScreenshotSet({
      screenshotDir: tmpDir,
      baselinePath: path.join(tmpDir, 'nonexistent-baseline.json'),
      expectedItems: [{ file: 'full.png', width: 120, minHeight: 300, fullPage: true }],
      skipBaselineComparison: true
    });
    assert.equal(report.verificationMode, 'structural-capture-only');
    assert.equal(report.comparisonStatus, 'skipped-platform-capture-only');
    assert.equal(report.baselineCompared, false);
    assert.equal(report.fullPageCount, 1);
    assert.equal(report.structuralSummary.passed, 1);

    // Corrupted PNG fails with actionable error
    fs.writeFileSync(path.join(tmpDir, 'corrupt.png'), Buffer.from('not-a-valid-png'));
    assert.throws(() => verifyScreenshotSet({
      screenshotDir: tmpDir,
      baselinePath: path.join(tmpDir, 'nonexistent-baseline.json'),
      expectedItems: [{ file: 'corrupt.png', width: 32, height: 32 }],
      skipBaselineComparison: true
    }), /Invalid or corrupted PNG/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Omega 0 safety fixes: mutarjim.progress.* backup round-trip, shell theme sync, and V5 logo palette', () => {
  const { sandbox, document } = loadContext({ pathname: '/index.html' });
  const PF = sandbox.PF;
  const firstUnit = PF.allUnits()[0];
  const progressKey = `mutarjim.progress.${firstUnit.id}`;
  PF.write(progressKey, { read: true, compare: true, quiz: false });

  const backup = PF.exportBackup();
  assert.deepEqual(backup.data[progressKey], { read: true, compare: true, quiz: false }, 'exportBackup must include mutarjim.progress.* keys');

  sandbox.localStorage.clear();
  assert.equal(PF.read(progressKey, null), null);
  const restored = PF.importBackup(backup);
  assert.equal(restored.ok, true);
  assert.deepEqual(PF.read(progressKey, null), { read: true, compare: true, quiz: false }, 'importBackup must restore mutarjim.progress.* keys');

  // shell.js syncThemeBtn reacts to turjuman:prefs changes without recursion
  vm.runInContext(readFile('shell.js'), sandbox, { filename: 'shell.js' });
  assert.equal(typeof sandbox.ATELIER.syncThemeBtn, 'function');
  PF.setPrefs({ themeMode: 'light' });
  assert.equal(document.documentElement.getAttribute('data-theme'), 'light');
  PF.setPrefs({ themeMode: 'dark' });
  assert.equal(document.documentElement.getAttribute('data-theme'), 'dark');

  // Favicon SVG matches The Archival Press palette (Deep Lapis Ink × Ivory × Editorial Vermilion / Gold)
  const logoSvg = readFile('assets/logo-mark.svg');
  assert.match(logoSvg, /#1B4378/i, 'logo-mark.svg must use Archival Press Deep Lapis Ink background');
  assert.match(logoSvg, /#C9523B/i, 'logo-mark.svg must use Archival Press Editorial Vermilion accent');
  assert.match(logoSvg, /#D8A84E/i, 'logo-mark.svg must use Archival Press Archival Gold secondary accent');
});

test('Omega 1 motion-core.js: respects motion preferences, never traps elements invisible, and cleans up on dispose', () => {
  const { sandbox, document } = loadContext({ pathname: '/index.html' });
  vm.runInContext(readFile('js/motion/motion-core.js'), sandbox, { filename: 'js/motion/motion-core.js' });

  const M = sandbox.TURJUMAN_MOTION;
  assert.ok(M, 'window.TURJUMAN_MOTION must be exposed');
  assert.equal(M.getMotionMode(), 'full');
  assert.equal(M.canAnimate(), true);

  document.documentElement.setAttribute('data-motion', 'reduced');
  assert.equal(M.getMotionMode(), 'reduced');
  assert.equal(M.canAnimate(), false);

  document.documentElement.setAttribute('data-motion', 'static');
  assert.equal(M.isStatic(), true);

  const sampleEl = document.createElement('section');
  sampleEl.className = 'ed-section';
  M.revealElements([sampleEl]);
  assert.equal(sampleEl.classList.contains('om-revealed'), true, 'reduced/static revealElements must immediately mark elements revealed');
  assert.equal(sampleEl.classList.contains('om-reveal-pending'), false);

  let cleaned = false;
  M.onCleanup(() => { cleaned = true; });
  M.dispose();
  assert.equal(cleaned, true, 'dispose() must invoke registered cleanup callbacks');
});

test('Visual organization regression: no invisible pending sections, reset nested heading scale, and unified safety flush timer', () => {
  const atelierCss = readFile('atelier.css');
  const pendingBlock = atelierCss.match(/\.om-reveal-pending\s*\{([^}]*)\}/);
  assert.ok(pendingBlock, '.om-reveal-pending rule must exist in atelier.css');
  assert.equal(/opacity\s*:\s*0\b/.test(pendingBlock[1]), false, '.om-reveal-pending must never hide sections with opacity: 0');

  assert.match(atelierCss, /\.ed-section-title\s+h2[\s\S]*?font-size\s*:\s*inherit/, '.ed-section-title h2 must inherit font-size and reset margin');
  assert.match(atelierCss, /\.ed-section-title\s+h2[\s\S]*?margin\s*:\s*0/, '.ed-section-title h2 must reset default browser margin');

  const motionSrc = readFile('js/motion/motion-core.js');
  assert.match(motionSrc, /window\.setTimeout\s*\(\s*flushPending/, 'motion-core.js must schedule a real setTimeout safety flush');
  assert.match(motionSrc, /clearTimeout\s*\(\s*safetyTimer\s*\)/, 'motion-core.js must clear safetyTimer on flush/cleanup');
});

test('Omega 2 manuscript-adapter.js: bounded 3-spread payload with live curriculum and zero draft leakage', async () => {
  const { sandbox } = loadContext({ pathname: '/index.html' });
  vm.runInContext(readFile('data/methods.js'), sandbox, { filename: 'data/methods.js' });

  const prevWindow = global.window;
  global.window = sandbox;
  try {
    const adapter = await import('../js/immersive/manuscript-adapter.js');
    const firstUnit = sandbox.PF.allUnits()[0];
    const built = adapter.buildManuscriptSpreads({
      dailyPayload: {
        unitMeta: firstUnit,
        item: { en: 'Time is of the essence.', comm: 'الوقت عنصرٌ جوهريّ.', why: 'صياغة قانونية سليمة.' },
        revealed: false
      }
    });

    assert.equal(built.spreads.length, 3, 'adapter must keep spread count strictly bounded at 3');
    assert.equal(built.contentMode, 'live-curriculum');
    assert.equal(built.spreads[0].right.title, firstUnit.title);
    assert.equal(built.spreads[1].left.lines.join(' ').includes('Time is of the essence'), true);
    assert.equal(built.spreads[1].right.lines.join(' ').includes('الوقت عنصر'), false, 'daily spread must not spoil Arabic solution before reveal');

    const revealedBuilt = adapter.buildManuscriptSpreads({
      dailyPayload: {
        unitMeta: firstUnit,
        item: { en: 'Time is of the essence.', comm: 'الوقت عنصرٌ جوهريّ.', why: 'صياغة قانونية سليمة.' },
        revealed: true
      }
    });
    assert.equal(revealedBuilt.spreads[1].right.lines.join(' ').includes('الوقت عنصر'), true, 'revealed daily spread shows Arabic treatment');
  } finally {
    global.window = prevWindow;
  }
});

test('Omega 2 index.html + CSS invariants: Living Manuscript semantic hooks and zero backdrop-filter over WebGL', () => {
  const indexHtml = readFile('index.html');
  assert.ok(indexHtml.includes('id="lbSpreadMeta"'), 'index.html must include #lbSpreadMeta');
  assert.ok(indexHtml.includes('id="lbContextActions"'), 'index.html must include #lbContextActions');
  assert.ok(indexHtml.includes('src="js/motion/motion-core.js"'), 'index.html must load js/motion/motion-core.js');

  const platformCss = readFile('platform.css');
  assert.equal(/\.living-book-[^{]*\{[^}]*backdrop-filter/i.test(platformCss), false, 'must not place backdrop-filter over WebGL stage');
  const atelierCss = readFile('atelier.css');
  assert.equal(/@view-transition\s*\{\s*navigation:\s*auto;\s*\}/s.test(atelierCss), false, 'atelier.css must omit @view-transition auto opt-in to prevent Chromium abort pageerrors on rapid MPA/modal navigation');
  assert.match(atelierCss, /::view-transition-old\(root\)/, 'atelier.css must retain progressive View Transition keyframe rules');
  assert.match(readFile('js/motion/motion-core.js'), /guardCrossDocumentTransition/, 'motion-core.js must retain cross-document transition abort guard');
});

test('Omega 3 library.html + library.css invariants: motion-core, reset control, V5 emerald tokens, and reduced/static overrides', () => {
  const libHtml = readFile('library.html');
  assert.ok(libHtml.includes('id="libResetFilters"'), 'library.html must include #libResetFilters');
  assert.ok(libHtml.includes('src="js/motion/motion-core.js"'), 'library.html must load js/motion/motion-core.js');
  assert.ok(
    libHtml.indexOf('js/motion/motion-core.js') < libHtml.indexOf('src="home.js"'),
    'motion-core.js must load before home.js'
  );

  const libCss = readFile('library.css');
  assert.equal(/#0B0E11|#151B22|#10151A/i.test(libCss), false, 'library.css must not retain legacy Obsidian Slate hex values');
  assert.equal(/border-radius\s*:\s*999px/i.test(libCss), false, 'library.css must honor zero-pill discipline');
  assert.match(libCss, /\.om-panel-enter\b/, 'library.css must define .om-panel-enter transition class');
  assert.match(libCss, /prefers-reduced-motion\s*:\s*reduce/, 'library.css must include prefers-reduced-motion override');
  assert.match(libCss, /\[data-motion="reduced"\]/, 'library.css must include [data-motion="reduced"] override');
  assert.match(libCss, /\[data-motion="static"\]/, 'library.css must include [data-motion="static"] override');

  // Verify balanced braces in library.css
  let depth = 0;
  for (const ch of libCss) {
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    assert.ok(depth >= 0, 'library.css braces must stay balanced');
  }
  assert.equal(depth, 0, 'library.css must have balanced braces');
});

test('Omega 3 home.js smoke: renders 23 books with data-flip-id, clean zero state, reset control, and shelf steppers', () => {
  const libIds = [
    'statLine', 'domainChips', 'statusTabs', 'viewModeTabs',
    'libSearch', 'libCountNote', 'libResetFilters', 'noBooks',
    'bookGrid', 'shelfShell', 'constellationShell',
    'recentOpenedWrap', 'recentOpenedStrip'
  ];
  const { sandbox, document } = loadContext({ pathname: '/library.html', initialIds: libIds });
  vm.runInContext(readFile('data/methods.js'), sandbox, { filename: 'data/methods.js' });
  vm.runInContext(readFile('home.js'), sandbox, { filename: 'home.js' });

  const statLine = document.getElementById('statLine');
  assert.equal(statLine.textContent.includes('لم تُنهِ وحدة بعد'), true, 'zero completed units must use clear Arabic phrase instead of tiny dot');

  const grid = document.getElementById('bookGrid');
  const cards = grid.querySelectorAll('.book-card');
  assert.equal(cards.length, 23, 'home.js must render all 23 books in editorial view');
  assert.ok(cards.every((c) => !!c.getAttribute('data-flip-id')), 'every rendered book card must carry data-flip-id');

  const resetBtn = document.getElementById('libResetFilters');
  assert.equal(resetBtn.hidden, true, 'reset button must be hidden when no filter is active');

  // Filter via search input -> fewer books and reset button shown
  const searchEl = document.getElementById('libSearch');
  searchEl.value = 'غيرموجودقطعا';
  searchEl.dispatchEvent({ type: 'input', target: searchEl });
  assert.equal(resetBtn.hidden, false, 'reset button must appear when search filter is active');
  assert.equal(grid.querySelectorAll('.book-card').length, 0);

  // Clicking reset restores all 23 books and hides button
  resetBtn.click();
  assert.equal(resetBtn.hidden, true, 'reset button must hide after clearing filters');
  assert.equal(searchEl.value, '');
  assert.equal(grid.querySelectorAll('.book-card').length, 23, 'reset must restore all 23 books');

  // Verify shelf stepper markup and constellation V5 hooks exist in home.js
  const homeJs = readFile('home.js');
  assert.ok(homeJs.includes('id="shelfPrevBtn"') && homeJs.includes('id="shelfNextBtn"'), 'home.js must render shelf prev/next steppers');
  assert.ok(homeJs.includes('flipLayout('), 'home.js must hook TURJUMAN_MOTION.flipLayout');
  assert.ok(homeJs.includes('drawSvgPath('), 'home.js must hook TURJUMAN_MOTION.drawSvgPath');
});

test('Omega 3+ astrolabe-math.js: deterministic coordinates, geodesic paths, book bridge affinity, reticle nearest lookup, and viewBox bounds', () => {
  const astro = require('../js/spatial/astrolabe-math.js');
  const { sandbox } = loadContext({ pathname: '/library.html' });
  const graph = sandbox.PF.buildKnowledgeGraph();
  assert.equal(graph.books.length, 23, 'knowledge graph must carry all 23 books');

  // Coordinates for all 23 books are bounded [0, 100] and distinct between theory vs craft books
  const basicsC = astro.computeMethodCoordsNormalized(graph.books.find((b) => b.id === 'basics'));
  const criticalC = astro.computeMethodCoordsNormalized(graph.books.find((b) => b.id === 'critical'));
  const landersC = astro.computeMethodCoordsNormalized(graph.books.find((b) => b.id === 'landers'));
  assert.ok(criticalC.x < landersC.x, 'theory book must sit left of craft book on X axis');
  assert.ok(basicsC.x >= 0 && basicsC.x <= 100 && basicsC.y >= 0 && basicsC.y <= 100);

  // Round-trip SVG ↔ Field coordinate mapping
  const bounds = { left: 112, right: 828, top: 82, bottom: 586 };
  const svgPt = astro.mapFieldToSvg({ x: 60, y: 75 }, bounds);
  const back = astro.mapSvgToField(svgPt.x, svgPt.y, bounds);
  assert.equal(back.x, 60);
  assert.equal(back.y, 75);

  // Geodesic quadratic curve path
  const d = astro.buildGeodesicPath({ x: 100, y: 100 }, { x: 400, y: 300 }, 470, 340, 0.24);
  assert.match(d, /^M 100 100 Q [0-9.]+ [0-9.]+ 400 300$/);

  // Book-to-book methodological bridge computes real shared/unique concepts
  const bookA = graph.books.find((b) => b.id === 'basics');
  const bookB = graph.books.find((b) => b.id === 'elimam');
  const bridge = astro.computeBookBridge(bookA, bookB, graph);
  assert.ok(bridge, 'bridge must return analysis object');
  assert.ok(bridge.affinityPct >= 0 && bridge.affinityPct <= 100);
  assert.ok(bridge.shared.length + bridge.onlyA.length + bridge.onlyB.length > 0, 'bridge must capture real graph concepts');

  // Nearest book lookup for draggable reticle
  const nearest = astro.findNearestBook(200, 200, [
    { id: 'far', x: 500, y: 500 },
    { id: 'near', x: 208, y: 196 }
  ]);
  assert.equal(nearest.id, 'near');

  // ViewBox clamping enforces min/max zoom bounds
  const base = { x: 0, y: 0, w: 940, h: 680 };
  const tooSmall = astro.clampViewBox({ x: 300, y: 200, w: 50, h: 36 }, base);
  assert.ok(tooSmall.w >= base.w * 0.41, 'zoom must not collapse viewBox past minimum');
  const tooBig = astro.clampViewBox({ x: -100, y: -100, w: 2000, h: 1400 }, base);
  assert.equal(tooBig.w, 940, 'zoom out must stop at base width');

  // HTML + CSS load & preserve invariants
  const libHtml = readFile('library.html');
  assert.ok(libHtml.includes('src="js/spatial/astrolabe-math.js"'), 'library.html must load astrolabe-math.js');
  assert.ok(libHtml.indexOf('js/spatial/astrolabe-math.js') < libHtml.indexOf('src="home.js"'));
  const libCss = readFile('library.css');
  assert.equal(/border-radius\s*:\s*999px/i.test(libCss), false);
});

test('Omega 4 book & unit reading studio invariants: motion-core load order, zero-glyph clarity, chapter scroll-spy, and CSS hygiene', () => {
  const bookHtml = readFile('book.html');
  assert.ok(bookHtml.includes('src="js/motion/motion-core.js"'), 'book.html must load js/motion/motion-core.js');
  assert.ok(bookHtml.indexOf('js/motion/motion-core.js') < bookHtml.indexOf('src="book.js"'), 'motion-core.js must load before book.js');
  assert.ok(bookHtml.includes('class="wrap wrap-wide"'), 'book.html must keep R1 wrap-wide widescreen layout');

  const unitHtml = readFile('unit.html');
  assert.ok(unitHtml.includes('src="js/motion/motion-core.js"'), 'unit.html must load js/motion/motion-core.js');
  assert.ok(unitHtml.indexOf('js/motion/motion-core.js') < unitHtml.indexOf('src="render-unit.js"'), 'motion-core.js must load before render-unit.js');
  assert.equal(unitHtml.includes('٠٪ مقروء'), false, 'unit.html initial reading label must not render dot-like Arabic zero');
  assert.ok(unitHtml.includes('بداية الدرس'), 'unit.html initial reading label must read بداية الدرس');

  const bookJs = readFile('book.js');
  assert.ok(bookJs.includes('is-unmeasured'), 'book.js must mark zero metrics with is-unmeasured');
  assert.ok(bookJs.includes('لم تُنهِ وحدة بعد'), 'book.js must use clear Arabic prose for zero completed units');
  assert.ok(bookJs.includes('chapter-prog'), 'book.js must render chapter progress indicators when progress exists');
  assert.ok(bookJs.includes('TURJUMAN_MOTION.revealElements'), 'book.js must integrate motion-core revealElements');

  const renderUnitJs = readFile('render-unit.js');
  assert.ok(renderUnitJs.includes('بانتظار الصياغة'), 'render-unit.js studio word counter must avoid zero-dot noise when empty');
  assert.ok(renderUnitJs.includes('userEngaged'), 'render-unit.js progress tracking must wait for engagement before counting visible blocks');
  assert.ok(renderUnitJs.includes('is-visited'), 'render-unit.js must mark completed phases in .lesson-plan');
  assert.ok(renderUnitJs.includes('flashStudioStatus'), 'render-unit.js must provide save confirmation feedback');
  assert.ok(renderUnitJs.includes('matchedCmp'), 'render-unit.js must match compare items by normalized source text to avoid mismatched literal translations');
  assert.ok(renderUnitJs.includes('TURJUMAN_MOTION.revealElements'), 'render-unit.js must integrate motion-core revealElements');

  const stylesCss = readFile('styles.css');
  assert.equal(/border-radius\s*:\s*999px/i.test(stylesCss), false, 'styles.css must honor zero-pill discipline');
  assert.match(stylesCss, /prefers-reduced-motion\s*:\s*reduce/, 'styles.css must include prefers-reduced-motion override');
  assert.match(stylesCss, /\[data-motion="reduced"\]/, 'styles.css must include [data-motion="reduced"] override');
  assert.match(stylesCss, /\[data-motion="static"\]/, 'styles.css must include [data-motion="static"] override');

  for (const [name, css] of [['styles.css', stylesCss], ['library.css', readFile('library.css')]]) {
    let depth = 0;
    for (const ch of css) {
      if (ch === '{') depth += 1;
      else if (ch === '}') depth -= 1;
      assert.ok(depth >= 0, `${name} braces must stay balanced`);
    }
    assert.equal(depth, 0, `${name} must have balanced braces`);
  }
});

test('Omega 5 lab & workbench invariants: motion-core load order, V5 export palette, zero-glyph clarity, and CSS hygiene', () => {
  const labHtml = readFile('lab.html');
  assert.ok(labHtml.includes('src="js/motion/motion-core.js"'), 'lab.html must load js/motion/motion-core.js');
  assert.ok(labHtml.indexOf('js/motion/motion-core.js') < labHtml.indexOf('src="lab.js"'), 'motion-core.js must load before lab.js');

  const wbHtml = readFile('workbench.html');
  assert.ok(wbHtml.includes('src="js/motion/motion-core.js"'), 'workbench.html must load js/motion/motion-core.js');
  assert.ok(wbHtml.indexOf('js/motion/motion-core.js') < wbHtml.indexOf('src="workbench.js"'), 'motion-core.js must load before workbench.js');

  const labJs = readFile('lab.js');
  assert.ok(labJs.includes('v4-stage-enter'), 'lab.js must animate tool switches via v4-stage-enter');
  assert.ok(labJs.includes('لا نتائج مطابقة'), 'lab.js corpus zero match state must use clear Arabic prose');
  assert.ok(labJs.includes('corLimit += 20;'), 'lab.js corpus load-more step must match its button label (20)');

  const wbJs = readFile('workbench.js');
  assert.ok(wbJs.includes('v4-stage-enter'), 'workbench.js must animate tool switches via v4-stage-enter');
  assert.ok(wbJs.includes('is-unmeasured'), 'workbench.js must mark zero diff/QA metrics with is-unmeasured');
  assert.ok(wbJs.includes('ابدأ من البوابة الأولى'), 'workbench.js simulator must show clear Arabic starting state');
  assert.equal(/#0B0E11|#10151A|#D4A853/i.test(wbJs), false, 'workbench.js HTML export must use V5 Emerald Night palette instead of legacy Obsidian Slate');
  assert.ok(wbJs.includes('#0B1210') && wbJs.includes('#C9A462'), 'workbench.js HTML export must include V5 Emerald Night hex colors');

  const lwCss = readFile('lab-workbench.css');
  assert.equal(/border-radius\s*:\s*999px/i.test(lwCss), false, 'lab-workbench.css must honor zero-pill discipline');
  assert.match(lwCss, /prefers-reduced-motion\s*:\s*reduce/, 'lab-workbench.css must include prefers-reduced-motion override');
  assert.match(lwCss, /\[data-motion="reduced"\]/, 'lab-workbench.css must include [data-motion="reduced"] override');
  assert.match(lwCss, /\[data-motion="static"\]/, 'lab-workbench.css must include [data-motion="static"] override');

  let depth = 0;
  for (const ch of lwCss) {
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    assert.ok(depth >= 0, 'lab-workbench.css braces must stay balanced');
  }
  assert.equal(depth, 0, 'lab-workbench.css must have balanced braces');
});

test('Omega 6 progress observatory invariants: motion-core load order, book filter & backup summary, zero-glyph clarity, and CSS hygiene', () => {
  const progHtml = readFile('progress.html');
  assert.ok(progHtml.includes('src="js/motion/motion-core.js"'), 'progress.html must load js/motion/motion-core.js');
  assert.ok(progHtml.indexOf('js/motion/motion-core.js') < progHtml.indexOf('src="progress.js"'), 'motion-core.js must load before progress.js');
  assert.ok(progHtml.includes('id="bookProgFilter"'), 'progress.html must expose #bookProgFilter');
  assert.ok(progHtml.includes('id="backupSummary"'), 'progress.html must expose #backupSummary');
  assert.match(progHtml, /class="btn btn-ghost backup-import"\s+tabindex="0"/, 'backup-import label must be keyboard focusable');

  const progJs = readFile('progress.js');
  assert.ok(progJs.includes('bookProgMode'), 'progress.js must support book progress filtering');
  assert.ok(progJs.includes('is-unmeasured'), 'progress.js must mark zero/unmeasured metrics with is-unmeasured');
  assert.ok(progJs.includes('setBackupMsg'), 'progress.js must toggle ok/error feedback classes for backup actions');
  assert.ok(progJs.includes('obs-axis-enter'), 'progress.js must animate radar axis detail transitions');
  assert.ok(progJs.includes('TURJUMAN_MOTION.revealElements'), 'progress.js must integrate motion-core revealElements');
  assert.ok(progJs.includes('لا أيام نشطة مسجّلة بعد خلال الشهر الماضي'), 'progress.js must avoid dot-like zero for empty 30-day activity header');
  assert.ok(progJs.includes('لم تبدأ'), 'progress.js must label unstarted books/domains clearly without zero dots');

  const platCss = readFile('platform.css');
  assert.equal(/border-radius\s*:\s*999px/i.test(platCss), false, 'platform.css must honor zero-pill discipline');
  assert.ok(platCss.includes('.obs-bp-tab'), 'platform.css must define .obs-bp-tab styles');
  assert.ok(platCss.includes('.backup-summary'), 'platform.css must define .backup-summary styles');
  assert.ok(platCss.includes('.obs-axis-enter'), 'platform.css must define .obs-axis-enter animation');
  assert.match(platCss, /prefers-reduced-motion\s*:\s*reduce/, 'platform.css must include prefers-reduced-motion override');
  assert.match(platCss, /\[data-motion="reduced"\]/, 'platform.css must include [data-motion="reduced"] override');
  assert.match(platCss, /\[data-motion="static"\]/, 'platform.css must include [data-motion="static"] override');

  let depth = 0;
  for (const ch of platCss) {
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    assert.ok(depth >= 0, 'platform.css braces must stay balanced');
  }
  assert.equal(depth, 0, 'platform.css must have balanced braces');
});

test('Omega 7 glossary & error lab invariants: motion-core load order, zero-glyph clarity, empty guards, keyboard recall, and CSS hygiene', () => {
  const glossaryHtml = readFile('glossary.html');
  assert.ok(glossaryHtml.includes('src="js/motion/motion-core.js"'), 'glossary.html must load js/motion/motion-core.js');
  assert.ok(glossaryHtml.indexOf('js/motion/motion-core.js') < glossaryHtml.indexOf('src="glossary.js"'), 'motion-core.js must load before glossary.js');

  const notebookHtml = readFile('notebook.html');
  assert.ok(notebookHtml.includes('src="js/motion/motion-core.js"'), 'notebook.html must load js/motion/motion-core.js');
  assert.ok(notebookHtml.indexOf('js/motion/motion-core.js') < notebookHtml.indexOf('src="notebook.js"'), 'motion-core.js must load before notebook.js');

  const glossaryJs = readFile('glossary.js');
  assert.ok(glossaryJs.includes('setGlossaryMsg'), 'glossary.js must toggle ok/error feedback classes');
  assert.ok(glossaryJs.includes('لا مصطلحات محفوظة بعد'), 'glossary.js must avoid dot-like zero when glossary is empty');
  assert.ok(glossaryJs.includes('لا مسودات أو قرارات محفوظة بعد'), 'glossary.js memory tab must use clear Arabic prose when empty');
  assert.ok(glossaryJs.includes('لا توجد مصطلحات محفوظة لتصديرها بعد'), 'glossary.js must guard empty CSV export');
  assert.ok(glossaryJs.includes("e.key === 'Escape'"), 'glossary.js recall box must close on Escape');
  assert.ok(glossaryJs.includes('tm-pane-enter'), 'glossary.js must animate tab switches via tm-pane-enter');
  assert.ok(glossaryJs.includes('TURJUMAN_MOTION.revealElements'), 'glossary.js must integrate motion-core revealElements');

  const notebookJs = readFile('notebook.js');
  assert.ok(notebookJs.includes('setNbMsg'), 'notebook.js must toggle ok/error feedback classes');
  assert.ok(notebookJs.includes('لا توجد أخطاء مسجّلة بعد'), 'notebook.js must avoid dot-like zero when notebook is empty');
  assert.ok(notebookJs.includes('لا توجد أخطاء مسجّلة لتصديرها بعد'), 'notebook.js must guard empty CSV export');
  assert.ok(notebookJs.includes('دفتر الأخطاء فارغ بالفعل'), 'notebook.js must provide feedback when clearing empty notebook');
  assert.ok(notebookJs.includes('tm-pane-enter'), 'notebook.js must animate list filter transitions via tm-pane-enter');
  assert.ok(notebookJs.includes('TURJUMAN_MOTION.revealElements'), 'notebook.js must integrate motion-core revealElements');

  const platCss = readFile('platform.css');
  assert.equal(/border-radius\s*:\s*999px/i.test(platCss), false, 'platform.css must honor zero-pill discipline');
  assert.ok(platCss.includes('.tm-pane-enter'), 'platform.css must define .tm-pane-enter animation');
  assert.ok(platCss.includes('.recall-kbd-hint'), 'platform.css must define .recall-kbd-hint styles');
  assert.match(platCss, /\[data-motion="reduced"\]\s+\.tm-pane-enter/, 'platform.css must disable .tm-pane-enter for reduced motion');
  assert.match(platCss, /\[data-motion="static"\]\s+\.tm-pane-enter/, 'platform.css must disable .tm-pane-enter for static motion');

  let depth = 0;
  for (const ch of platCss) {
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    assert.ok(depth >= 0, 'platform.css braces must stay balanced');
  }
  assert.equal(depth, 0, 'platform.css must have balanced braces');
});

test('Omega 8 mobile & accessibility invariants: skip link, ARIA labels on textareas, touch targets, and focus-visible rings', () => {
  const shellJs = readFile('shell.js');
  assert.ok(shellJs.includes("skipLink.className = 'skip-link'"), 'shell.js must inject .skip-link for keyboard navigation');
  assert.ok(shellJs.includes("mainLandmark.id = 'mainContent'"), 'shell.js must assign fallback #mainContent id to main landmark');
  assert.ok(shellJs.includes("setAttribute('tabindex', '-1')"), 'shell.js must make main landmark programmatically focusable');

  const dashboardJs = readFile('dashboard.js');
  assert.match(dashboardJs, /id="dailyDraft"[^>]*aria-label=/, 'dashboard.js #dailyDraft must expose aria-label');

  const renderUnitJs = readFile('render-unit.js');
  assert.match(renderUnitJs, /id="dmUserNote"[^>]*aria-label=/, 'render-unit.js #dmUserNote must expose aria-label');
  assert.match(renderUnitJs, /id="studioEditorTa"[^>]*aria-label=/, 'render-unit.js #studioEditorTa must expose aria-label');

  const atelierCss = readFile('atelier.css');
  assert.equal(/border-radius\s*:\s*999px/i.test(atelierCss), false, 'atelier.css must honor zero-pill discipline');
  assert.ok(atelierCss.includes('.skip-link:focus-visible'), 'atelier.css must style .skip-link on focus');
  assert.ok(atelierCss.includes('.at-nav-link:focus-visible'), 'atelier.css must define :focus-visible ring for shell navigation');
  assert.ok(atelierCss.includes('min-height: 36px;'), 'atelier.css must enforce comfortable mobile/tablet touch-target height');

  let depth = 0;
  for (const ch of atelierCss) {
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    assert.ok(depth >= 0, 'atelier.css braces must stay balanced');
  }
  assert.equal(depth, 0, 'atelier.css must have balanced braces');
});

test('Dependency & lockfile integrity: single npm lockfile synced with package.json and build/lint script coverage', () => {
  assert.equal(
    fs.existsSync(path.join(ROOT, 'bun.lock')),
    false,
    'Only package-lock.json should exist as the single source of truth (remove competing bun.lock)'
  );

  const pkg = JSON.parse(readFile('package.json'));
  const lock = JSON.parse(readFile('package-lock.json'));
  assert.equal(lock.lockfileVersion, 3, 'package-lock.json must use lockfileVersion 3');

  const rootEntry = lock.packages && lock.packages[''];
  assert.ok(rootEntry, 'package-lock.json must contain root package entry ""');

  for (const section of ['dependencies', 'devDependencies']) {
    const declared = pkg[section] || {};
    const lockedRoot = rootEntry[section] || {};
    for (const [name, spec] of Object.entries(declared)) {
      assert.equal(
        lockedRoot[name],
        spec,
        `package-lock.json root ${section}.${name} must match package.json (${spec})`
      );
      const pkgEntry = lock.packages[`node_modules/${name}`];
      assert.ok(pkgEntry, `package-lock.json must contain resolved entry node_modules/${name}`);
      assert.ok(pkgEntry.version, `node_modules/${name} in lockfile must declare a version`);
      assert.ok(pkgEntry.integrity, `node_modules/${name} in lockfile must declare an integrity hash`);
      const installedPkgPath = path.join(ROOT, 'node_modules', name, 'package.json');
      if (fs.existsSync(installedPkgPath)) {
        const installedPkg = JSON.parse(fs.readFileSync(installedPkgPath, 'utf8'));
        assert.equal(
          installedPkg.version,
          pkgEntry.version,
          `Installed node_modules/${name} version must match package-lock.json`
        );
      }
    }
  }

  // Verify every runtime JS script in root and js/ is syntax-checked by build & lint
  const runtimeFiles = [
    ...fs.readdirSync(ROOT).filter((f) => f.endsWith('.js')),
    'data/corpus-index.js',
    'data/linguistic-lab.js',
    'js/motion/motion-core.js',
    'js/spatial/astrolabe-math.js',
    'js/immersive/book-geometry.js',
    'js/immersive/book-loader.js',
    'js/immersive/book-textures.js',
    'js/immersive/living-book.js',
    'js/immersive/manuscript-adapter.js'
  ];
  for (const scriptName of ['build', 'lint']) {
    const cmd = pkg.scripts[scriptName] || '';
    for (const file of runtimeFiles) {
      assert.ok(
        cmd.includes(`node --check ${file}`),
        `package.json scripts.${scriptName} must include "node --check ${file}"`
      );
    }
  }
});

test('Server parity & MPA security: HTTP 200 pages/assets, query strings, strict 404s, non-HTML missing assets, and internal path blocking', async () => {
  const { createTurjumanApp } = require('../server');
  const { createTurjumanTestApp, fetchText } = require('./test-server');

  const prodApp = createTurjumanApp(ROOT);
  const testApp = createTurjumanTestApp(ROOT);

  for (const [label, app] of [['production server.js', prodApp], ['tests/test-server.js', testApp]]) {
    const srv = await new Promise((resolve, reject) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
      s.on('error', reject);
    });
    const baseUrl = `http://127.0.0.1:${srv.address().port}`;
    try {
      // Valid MPA pages + query parameters
      const validPages = [
        '/',
        '/index.html',
        '/library.html',
        '/library.html?view=catalogue',
        '/book.html?b=basics',
        '/unit.html?u=basics-01',
        '/unit-02.html',
        '/lab.html?tool=anatomy',
        '/workbench.html?tool=diff',
        '/progress.html',
        '/glossary.html',
        '/notebook.html'
      ];
      for (const route of validPages) {
        const res = await fetchText(`${baseUrl}${route}`);
        assert.equal(res.status, 200, `${label}: ${route} must return HTTP 200`);
        assert.match(res.contentType, /^text\/html\b/i, `${label}: ${route} must return text/html`);
        assert.equal(res.headers['x-powered-by'], undefined, `${label}: must disable X-Powered-By`);
        assert.equal(res.headers['x-content-type-options'], 'nosniff', `${label}: must set X-Content-Type-Options: nosniff`);
      }

      // Valid core assets
      const validAssets = [
        '/styles.css',
        '/atelier.css',
        '/platform.js',
        '/js/immersive/book-geometry.js',
        '/vendor/three/three.module.js'
      ];
      for (const asset of validAssets) {
        const res = await fetchText(`${baseUrl}${asset}`);
        assert.equal(res.status, 200, `${label}: core asset ${asset} must return HTTP 200`);
      }

      // Missing routes & assets must return real HTTP 404 (never index.html)
      const missingPaths = [
        '/unknown-turjuman-route',
        '/missing-turjuman-page.html',
        '/missing-turjuman-script.js',
        '/missing-turjuman-style.css',
        '/missing-turjuman-image.png'
      ];
      for (const bad of missingPaths) {
        const res = await fetchText(`${baseUrl}${bad}`);
        assert.equal(res.status, 404, `${label}: ${bad} must return HTTP 404`);
        assert.doesNotMatch(res.contentType, /text\/html/i, `${label}: ${bad} must never return HTML content-type`);
        assert.equal(res.body.includes('id="atelierShell"'), false, `${label}: ${bad} must never fall back to index.html`);
        assert.equal(res.headers['x-content-type-options'], 'nosniff', `${label}: ${bad} must set nosniff`);
      }

      // Dotfiles and internal repo files must return HTTP 404
      const blockedPaths = [
        '/.env',
        '/.gitignore',
        '/.github/workflows/ci.yml',
        '/.aistudio/settings.json',
        '/server.js',
        '/package.json',
        '/package-lock.json',
        '/node_modules/express/package.json',
        '/tests/visual-baseline.json'
      ];
      for (const blocked of blockedPaths) {
        const res = await fetchText(`${baseUrl}${blocked}`);
        assert.equal(res.status, 404, `${label}: internal path ${blocked} must be blocked with HTTP 404`);
        assert.equal(res.body.includes('id="atelierShell"'), false, `${label}: blocked path ${blocked} must never leak index.html`);
      }

      // Malformed percent encoding must return HTTP 400
      const badEnc = await fetchText(`${baseUrl}/%E0%A4%A`);
      assert.equal(badEnc.status, 400, `${label}: malformed percent-encoding must return HTTP 400`);
    } finally {
      if (typeof srv.closeAllConnections === 'function') srv.closeAllConnections();
      await new Promise((r) => srv.close(r));
    }
  }
});

test('HTML local asset and internal link integrity: all referenced local href/src files exist on disk', () => {
  const htmlFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
  assert.ok(htmlFiles.length >= 10, 'Expected all Turjuman root HTML pages');

  const missingRefs = [];
  for (const htmlFile of htmlFiles) {
    const content = readFile(htmlFile);
    const refRegex = /\b(?:href|src)\s*=\s*["']([^"']+)["']/gi;
    let match;
    while ((match = refRegex.exec(content)) !== null) {
      const raw = match[1].trim();
      if (!raw || /^(?:https?:|data:|mailto:|tel:|javascript:|#)/i.test(raw)) continue;
      if (raw.includes('${')) continue;
      const cleanPath = raw.split('#')[0].split('?')[0];
      if (!cleanPath) continue;
      const target = path.resolve(ROOT, cleanPath.replace(/^\/+/, ''));
      if (!fs.existsSync(target)) {
        missingRefs.push(`${htmlFile} -> ${raw}`);
      }
    }
  }

  assert.deepEqual(missingRefs, [], `Broken local HTML asset or link references found: ${missingRefs.join(', ')}`);
});




