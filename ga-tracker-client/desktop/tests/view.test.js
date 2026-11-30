const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { helpLink } = require('../lib/help-links');
const { applyWindowView, windowViewSize } = require('../lib/window-view');
const { TrackerConfigStore } = require('../lib/config-store');

const read = (name) => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const exposed = (source) => new Set(Array.from(source.matchAll(/[\s{,]([a-zA-Z]+): /g), (match) => match[1]));

test('large view and setup guide only call functions of the preload bridge', () => {
  const methods = exposed(read('preload.js'));
  for (const file of ['ui/view.js', 'ui/onboarding.js']) {
    for (const [, name] of read(file).matchAll(/\bapi\.([A-Za-z0-9_]+)/g)) assert.ok(methods.has(name), `${file}: ${name}`);
  }
});

test('the preview offers every function of the real preload bridge', () => {
  const preview = exposed(read('scripts/ui-preview/preload.js'));
  for (const [, name] of read('preload.js').matchAll(/^ {2}([A-Za-z]+): /gm)) {
    assert.ok(preview.has(name) || new RegExp(`\\b${name}:`).test(read('scripts/ui-preview/preload.js')), name);
  }
});

test('every page and tip of the large view points at existing controls', () => {
  const html = read('ui/index.html');
  const view = read('ui/view.js');
  const ids = new Set(Array.from(html.matchAll(/\bid="([^"]+)"/g), (match) => match[1]));
  for (const [, list] of view.matchAll(/panels: \[([^\]]*)\]/g)) for (const [, id] of list.matchAll(/'([^']+)'/g)) assert.ok(ids.has(id), id);
  const tips = view.slice(view.indexOf('const tips = {'), view.indexOf('let state = null'));
  const names = Array.from(tips.matchAll(/^ {4}([A-Za-z]+): \[/gm), (match) => match[1]);
  assert.ok(names.length > 20);
  for (const id of names) assert.ok(ids.has(id), id);
  const pages = new Set(Array.from(view.matchAll(/\{ id: '([a-z]+)'/g), (match) => match[1]));
  for (const [, parts] of html.matchAll(/data-part="([^"]+)"/g)) for (const part of parts.split(' ')) assert.ok(part === 'none' || pages.has(part), part);
});

test('help links are a fixed list and follow channel and language', () => {
  assert.equal(helpLink('webapp', { channel: 'alpha' }), 'https://inherjer.github.io/GA-Dispatcher-Alpha/');
  assert.equal(helpLink('guide', { language: 'en' }), 'https://inherjer.github.io/VFR-Multitool/setup.html');
  for (const name of ['https://example.org', 'constructor', '__proto__', '', null]) assert.equal(helpLink(name), '');
});

test('the window never grows beyond a small screen and stays on it', () => {
  assert.equal(windowViewSize('full', { width: 1024, height: 600 }).height, 600);
  let bounds = { x: 900, y: 500, width: 520, height: 840 };
  applyWindowView({ getBounds: () => bounds, isMaximized: () => false, setMinimumSize() {}, setBounds: (next) => { bounds = next; } }, 'full',
    { getDisplayMatching: () => ({ workArea: { x: 0, y: 25, width: 1366, height: 728 } }) });
  assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 1366 && bounds.y >= 25 && bounds.y + bounds.height <= 753);
});

test('the large window is the default; a chosen view and the setup guide are saved', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tracker-view-'));
  const store = new TrackerConfigStore({ documentsDirectory: root, applicationDataDirectory: root, secureStorage: { isEncryptionAvailable: () => false } });
  assert.equal(store.publicSettings().windowView, 'full');
  assert.equal(store.publicSettings().onboarding, '');
  store.setWindowView('compact');
  store.setOnboarding('skipped');
  store.setStartupPreferences({ startMinimized: true });
  assert.deepEqual([store.publicSettings().windowView, store.publicSettings().onboarding], ['compact', 'skipped']);
  fs.rmSync(root, { recursive: true });
});
