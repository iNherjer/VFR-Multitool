// First start of the web app: setup guide, then the tour. No real account, key or network write.
//   node tools/web-onboarding-selftest.mjs [screenshot folder]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.GA_PLAYWRIGHT_MODULE || require('node:os').homedir()+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root = path.resolve(import.meta.dirname, '..');
const shots = process.argv[2] || '';
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.setHeader('Content-Type', types[file.split('.').pop()] || 'application/octet-stream');
  res.end(fs.readFileSync(file));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ executablePath: process.env.GA_CHROME_EXECUTABLE || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const base = `http://127.0.0.1:${server.address().port}/index.html?swBypass=1`;
const posts = [];
async function start(options = {}, storage = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, serviceWorkers: 'block', ...options });
  const page = await context.newPage();
  page.errors = []; page.alerts = [];
  page.on('pageerror', (error) => page.errors.push(error.message));
  page.on('dialog', (dialog) => { page.alerts.push(dialog.message()); dialog.dismiss(); });
  await page.addInitScript((values) => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value); } }, storage);
  await page.route((url) => url.hostname !== '127.0.0.1', (route) => {
    const url = route.request().url();
    const json = (status, body) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(body) });
    if (route.request().method() === 'OPTIONS') return json(200, {});
    if (url.includes('/api/auth/verify')) {
      const { pilotId, pin } = route.request().postDataJSON();
      if (pilotId === 'Vergeben') return pin === '1234' ? json(200, { ok: true, pilotId }) : json(401, {});
      return json(404, {});
    }
    if (url.includes('/api/sync/') && route.request().method() === 'POST') { posts.push(url); return json(200, { ok: true, pilotId: decodeURIComponent(url.split('/api/sync/')[1].split('?')[0]) }); }
    if (url.includes('generativelanguage')) return url.includes('GOODKEY') ? json(200, { models: [] }) : json(400, { error: { message: 'bad' } });
    return route.abort();
  });
  await page.goto(base);
  return page;
}
const shot = async (page, name) => { if (shots) await page.screenshot({ path: path.join(shots, `${name}.png`) }); };
const guide = (page) => page.locator('#gaSetupGuide');
const click = (page, text) => guide(page).getByRole('button', { name: text }).first().click();
try {
  // New pilot
  let page = await start();
  await guide(page).waitFor();
  await page.waitForTimeout(1500);
  assert.equal(await page.locator('#dispatchApiKeyDialog[open]').count(), 0, 'no key message before the setup');
  await shot(page, 'w1-welcome');
  await click(page, 'Los geht');
  await click(page, 'Ich bin neu hier');
  assert.equal(await guide(page).getByText('Zufällig').count(), 0);
  const fill = (index, value) => guide(page).locator('input').nth(index).fill(value);
  const submit = async () => { await guide(page).locator('form .primary').click(); await page.waitForTimeout(300); return guide(page).locator('.sg-message').textContent(); };
  await fill(0, 'Vergeben'); await fill(1, '9999'); await fill(2, '9998');
  assert.match(await submit(), /nicht gleich/);
  await fill(2, '9999');
  assert.match(await submit(), /schon vergeben/);
  assert.equal(posts.length, 0);
  await shot(page, 'w2-account');
  await fill(0, 'Neuer-Pilot');
  assert.match(await submit(), /angelegt/);
  assert.ok(posts.some((url) => url.includes('Neuer-Pilot')));
  assert.equal(await page.evaluate(() => document.getElementById('syncToggle').checked), true, 'auto sync is on');
  await click(page, 'Weiter');
  await click(page, 'Ich habe noch keinen');
  await fill(0, 'BADKEY');
  assert.match(await submit(), /nicht an/);
  assert.equal(await page.evaluate(() => localStorage.getItem('ga_gemini_key') || ''), '');
  await shot(page, 'w3-key');
  await fill(0, 'GOODKEY');
  assert.match(await submit(), /Geprüft/);
  assert.equal(await guide(page).getByRole('button', { name: 'Als Textdatei' }).isVisible(), false, 'closed at first');
  await shot(page, 'w3a-closed');
  assert.ok(await page.evaluate(() => document.querySelector('.sg-take').getBoundingClientRect().bottom <= document.querySelector('.sg-foot').getBoundingClientRect().top + 1), 'visible after saving');
  await guide(page).getByText('API-Schlüssel speichern').click();
  const [download] = await Promise.all([page.waitForEvent('download'), click(page, 'Als Textdatei')]);
  assert.equal(download.suggestedFilename(), 'VFR-Multitool-Gemini-API-Key.txt');
  assert.match(fs.readFileSync(await download.path(), 'utf8'), /\r\nGOODKEY\r\n/);
  await shot(page, 'w3b-take');
  await click(page, 'Weiter'); await click(page, 'Zurück');
  assert.equal(await guide(page).getByText('Als Textdatei').count(), 0, 'key forgotten after the step');
  await click(page, 'Weiter');
  for (const theme of ['Analog', 'NavCom', 'Ops 1940', 'Win95', 'Modern']) { await click(page, theme); await page.waitForTimeout(250); await shot(page, `w4-${theme.replace(/ /g, '')}`); }
  await click(page, 'Weiter'); await click(page, 'Ja, Tracker'); await shot(page, 'w5-sim');
  await click(page, 'Weiter'); await shot(page, 'w6-done');
  await click(page, 'Rundgang starten');
  const total = Number((await page.locator('#gaTutCounter').textContent()).split('/')[1]);
  for (let index = 1; index <= total; index += 1) {
    await page.waitForFunction(() => document.getElementById('gaTutorialSpotlight').classList.contains('active'), null, { timeout: 9000 })
      .catch(async () => { throw new Error(`no highlight at step ${index}: ${await page.locator('#gaTutTitle').textContent()}`); });
    await page.waitForTimeout(1100);
    await shot(page, `t${String(index).padStart(2, '0')}`);
    const box = await page.evaluate(() => { const r = document.getElementById('gaTutorialSpotlight').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, innerWidth, innerHeight]; });
    assert.ok(box[0] >= 0 && box[1] >= 0 && box[0] < box[4] && box[1] < box[5] - 10, `step ${index} off screen ${box}`);
    await page.locator('#gaTutNextBtn').click();
  }
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.getElementById('briefingBox').style.display), '', 'example mission removed');
  assert.deepEqual(page.alerts, []);
  console.log('errors:', page.errors);
  await page.reload(); await page.waitForTimeout(1500);
  assert.equal(await page.locator('#gaSetupGuide[open]').count(), 0);
  assert.equal(await page.evaluate(() => localStorage.getItem('ga_sync_enabled')), null);
  await page.context().close();

  // Typo must not create an account; skipping leaves no key message behind
  posts.length = 0;
  page = await start();
  await guide(page).waitFor(); await click(page, 'English'); await click(page, 'go');
  await click(page, 'I already have an account');
  await fill(0, 'Vertippt'); await fill(1, '1234');
  assert.match(await submit(), /does not exist/);
  assert.equal(posts.length, 0);
  await shot(page, 'e1');
  await click(page, 'Skip setup'); await page.reload(); await page.waitForTimeout(1800);
  assert.equal(await page.locator('#dispatchApiKeyDialog[open], #gaSetupGuide[open]').count(), 0);
  await page.evaluate(() => document.getElementById('openSetupGuideBtn').click());
  await guide(page).waitFor();
  await page.context().close();

  // Pilots of the former tutorial see nothing new at the start
  page = await start({}, { ga_onboarding_seen_v1: '1', ga_ai_key_startup_dismissed: 'true' });
  await page.waitForTimeout(1500);
  assert.equal(await page.locator('#gaSetupGuide[open]').count(), 0);
  await page.context().close();

  // Slow line: the app waits for its later scripts instead of getting stuck in the splash
  for (const late of ['board.js', 'passenger-voice.js', 'mission-followup.js']) {
    const context = await browser.newContext({ serviceWorkers: 'block' });
    page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route((url) => url.hostname !== '127.0.0.1', (route) => route.abort());
    await page.route(`**/${late}*`, async (route) => { await new Promise((resolve) => setTimeout(resolve, 2500)); await route.continue(); });
    await page.goto(base);
    await page.waitForFunction(() => { const splash = document.getElementById('bootSplash'); return !splash || getComputedStyle(splash).display === 'none' || getComputedStyle(splash).opacity === '0'; }, null, { timeout: 15000 });
    await guide(page).waitFor();
    assert.deepEqual(errors, [], late);
    assert.ok(await page.evaluate(() => localStorage.getItem('ga_pinboard')));
    await context.close();
  }

  // Phone
  page = await start({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true });
  await guide(page).waitFor(); await shot(page, 'm1'); await click(page, 'Los geht'); await click(page, 'Ich bin neu hier'); await shot(page, 'm2');
  for (let i = 0; i < 4; i += 1) { assert.ok(await guide(page).evaluate((node) => [...node.querySelectorAll('*')].every((el) => el.getBoundingClientRect().right <= innerWidth + 1)), 'too wide'); await guide(page).locator('.sg-foot .sg-button').last().click(); if (i === 1) await shot(page, 'm3'); }
  await click(page, 'Rundgang starten');
  for (let index = 1; index <= total; index += 1) {
    const seen = await page.waitForFunction(() => document.getElementById('gaTutorialSpotlight').classList.contains('active'), null, { timeout: 9000 }).then(() => true, () => false);
    if (!seen) console.log('phone: no highlight at', index, await page.locator('#gaTutTitle').textContent());
    await page.waitForTimeout(800); await shot(page, `mt${String(index).padStart(2, '0')}`);
    await page.locator('#gaTutNextBtn').click();
  }
  // Every look: the briefing steps must find their target
  for (const theme of ['retro', 'navcom', 'ops1940', 'win95']) {
    page = await start({}, { ga_onboarding_seen_v1: '1', ga_ai_key_startup_dismissed: 'true' });
    await page.waitForTimeout(1200);
    await page.evaluate((name) => setTheme(name), theme);
    await page.evaluate(() => openInteractiveTutorial({ startIndex: 0 }));
    for (let index = 1; index <= total; index += 1) {
      const seen = await page.waitForFunction(() => document.getElementById('gaTutorialSpotlight').classList.contains('active'), null, { timeout: 8000 }).then(() => true, () => false);
      if (!seen) console.log(theme, 'no highlight at', index, await page.locator('#gaTutTitle').textContent());
      if ([2, 10].includes(index)) { await page.waitForTimeout(900); await shot(page, `th-${theme}-${index}`); }
      await page.locator('#gaTutNextBtn').click();
    }
    await page.context().close();
  }
  // Example mission: complete pages, buttons only explain themselves, nothing remains
  for (const [theme, options] of [['classic', {}], ['retro', {}], ['navcom', {}], ['ops1940', {}], ['win95', {}], ['classic', { viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true }]]) {
    page = await start(options, { ga_onboarding_seen_v1: '1', ga_ai_key_startup_dismissed: 'true' });
    await page.waitForTimeout(1200);
    await page.waitForFunction(() => { const splash = document.getElementById('bootSplash') || document.querySelector('.boot-splash'); return !splash || getComputedStyle(splash).display === 'none' || getComputedStyle(splash).opacity === '0' || getComputedStyle(splash).visibility === 'hidden'; }, null, { timeout: 30000 });
    await page.waitForTimeout(800);
    await page.evaluate((name) => setTheme(name), theme);
    await page.waitForTimeout(400);
    const state = () => page.evaluate(() => [...document.querySelectorAll('#briefingBox [id]')].filter((el) => !el.closest('.leaflet-pane, svg') && !/Canvas|miniMap/.test(el.id)).map((el) => [el.id, el.className, el.style.cssText.replace(/\bpx\b/g, ''), el.children.length ? '' : el.textContent]));
    const stored = () => page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([key]) => /pinboard|mission|brief/.test(key))));
    const [before, storedBefore] = [await state(), await stored()];
    await page.evaluate(() => openInteractiveTutorial({ startIndex: 7 }));
    await page.waitForFunction(() => document.getElementById('gaTutorialSpotlight').classList.contains('active'), null, { timeout: 9000 });
    const pages = await page.evaluate(() => [1, 2, 3, 4, 5].map((n) => document.getElementById('notePage' + n).innerText));
    assert.match(pages[0], /Lena, Tom/); assert.match(pages[1], /Pfullendorf/); assert.match(pages[2], /118\.390/); assert.match(pages[3], /Bodensee-Airport/);
    assert.ok(!pages.join(' ').match(/Sucht Pisten|Warte auf Daten|Lade Höhen/), pages.join('|'));
    for (const selector of ['.briefing-save-pin', '.briefing-export-pin', '.briefing-pdf-pin', '#miniMap', '#wikiDestImage', '#wikiDestLinks a']) {
      await page.evaluate((sel) => document.querySelector('#notesStack ' + sel).click(), selector);
      assert.ok((await page.locator('.ga-tut-hint').textContent()).length > 10, selector);
    }
    assert.deepEqual(page.alerts, []);
    assert.equal(page.context().pages().length, 1);
    for (let n = 0; n < 5; n += 1) { await page.evaluate((i) => GATutorialDemo.page(i), n); await page.waitForTimeout(700); await shot(page, `demo-${theme}${options.isMobile ? '-phone' : ''}-${n + 1}`); }
    await page.evaluate(() => closeInteractiveTutorial());
    await page.waitForTimeout(300);
    const after = await state();
    assert.deepEqual(after.filter((entry, i) => JSON.stringify(entry) !== JSON.stringify(before[i])).filter(([id]) => !/notesStack/.test(id)), [], `${theme}: restored`);
    assert.equal(await stored(), storedBefore);
    assert.equal(await page.locator('.ga-tut-overlay').count(), 0);
    assert.deepEqual(page.errors, []);
    await page.context().close();
  }
  console.log('ok');
} finally {
  await browser.close();
  server.close();
}
