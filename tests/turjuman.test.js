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
    'glossary.html': ['atelierShell', 'glossaryHeroTitle', 'termIntro', 'glossaryModeTabs', 'glossaryPane', 'termForm', 'termEn', 'termAr', 'termNote', 'termCatInput', 'formMsg', 'recallBox', 'recallMeta', 'recallCloseBtn', 'recallCardHost', 'termSearch', 'termBookFilter', 'termCatFilter', 'recallStartBtn', 'exportBtn', 'termStatusTabs', 'termList', 'termEmpty', 'memoryPane'],
    'notebook.html': ['atelierShell', 'nbIntro', 'nbSearch', 'nbBook', 'nbSelfTestBtn', 'nbExport', 'nbClear', 'nbCatChips', 'nbSummaryStrip', 'nbMsg', 'nbList', 'nbEmpty']
  };

  for (const [page, ids] of Object.entries(pageRequiredIds)) {
    const html = readFile(page);
    for (const id of ids) {
      assert.ok(html.includes(`id="${id}"`), `${page} is missing required id="${id}"`);
    }
  }
});

test('platform.js PF core: dark theme default, glossary, error classification, semantic diff, knowledge graph, backup round-trip', () => {
  const { sandbox } = loadContext();
  const PF = sandbox.PF;

  assert.equal(PF.theme(), 'dark');
  PF.toggleTheme();
  assert.equal(PF.theme(), 'light');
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
      ids: ['glossaryHeroTitle', 'termIntro', 'glossaryModeTabs', 'glossaryPane', 'termForm', 'termEn', 'termAr', 'termNote', 'termCatInput', 'formMsg', 'recallBox', 'recallMeta', 'recallCloseBtn', 'recallCardHost', 'termSearch', 'termBookFilter', 'termCatFilter', 'recallStartBtn', 'exportBtn', 'termStatusTabs', 'termList', 'termEmpty', 'memoryPane'],
      includeLabData: false
    },
    {
      script: 'notebook.js',
      pathname: '/notebook.html',
      ids: ['nbIntro', 'nbSearch', 'nbBook', 'nbSelfTestBtn', 'nbExport', 'nbClear', 'nbCatChips', 'nbSummaryStrip', 'nbMsg', 'nbList', 'nbEmpty'],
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
  document.getElementById('modelBtn').click();
  assert.equal(modelBox.hidden, true, '#modelBtn second click must hide #modelAnswer');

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

test('visual-qa.js: multi-scale region sensitivity, corrupted PNG rejection, and platform capture-only reporting', () => {
  const os = require('node:os');
  const { PNG } = require('pngjs');
  const { compareGrids, verifyScreenshotSet } = require('./visual-qa');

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
    // Valid patterned PNG passes capture-only structural verification without Linux baseline
    const validPng = new PNG({ width: 32, height: 32 });
    for (let y = 0; y < 32; y += 1) {
      for (let x = 0; x < 32; x += 1) {
        const off = (y * 32 + x) * 4;
        validPng.data[off] = x * 7;
        validPng.data[off + 1] = y * 7;
        validPng.data[off + 2] = 40;
        validPng.data[off + 3] = 255;
      }
    }
    fs.writeFileSync(path.join(tmpDir, 'sample.png'), PNG.sync.write(validPng));
    const report = verifyScreenshotSet({
      screenshotDir: tmpDir,
      baselinePath: path.join(tmpDir, 'nonexistent-baseline.json'),
      expectedItems: [{ file: 'sample.png', width: 32, height: 32 }],
      skipBaselineComparison: true
    });
    assert.equal(report.comparisonStatus, 'skipped-platform-capture-only');
    assert.equal(report.baselineCompared, false);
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
