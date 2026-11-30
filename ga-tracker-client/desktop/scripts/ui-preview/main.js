'use strict';
// UI preview for trying the window on any computer (npm run preview:ui). Shows the real ui/
// folder with invented data: no tracker, no login, no downloads, nothing is saved or sent.
const path = require('node:path');
const { app, BrowserWindow, ipcMain, Menu, screen, shell } = require('electron');
const { helpLink } = require('../../lib/help-links');
const { applyWindowView, windowViewSize } = require('../../lib/window-view');

const scenarios = [['new', 'Neuer Pilot (Einrichtung startet)'], ['ready', 'Alles eingerichtet, Tracker aus'], ['flying', 'Im Flug'], ['updates', 'Updates verfügbar'], ['error', 'Tracker-Fehler'], ['compact', 'Bestandsnutzer, kompakte Ansicht']];
let scenario = scenarios.some(([id]) => id === process.env.UI_PREVIEW_SCENARIO) ? process.env.UI_PREVIEW_SCENARIO : 'new';
let window = null;
app.setName('Tracker UI-Vorschau');
app.setPath('userData', path.join(app.getPath('temp'), 'vfr-tracker-ui-preview'));

function load() {
  applyWindowView(window, ['new', 'compact'].includes(scenario) ? 'compact' : 'full', screen);
  window.setTitle('VORSCHAU (Beispieldaten)');
  return window.loadFile(path.join(__dirname, '../../ui/index.html'));
}
function choose(id) { scenario = id; void load(); }

app.whenReady().then(() => {
  ipcMain.on('preview:scenario', (event) => { event.returnValue = scenario; });
  ipcMain.handle('preview:view', (_event, view) => applyWindowView(window, view, screen));
  // Only the fixed help pages open for real.
  ipcMain.handle('preview:link', (_event, name, options) => { const url = helpLink(name, options); if (url) return shell.openExternal(url); return undefined; });
  window = new BrowserWindow({
    ...windowViewSize('compact', screen.getPrimaryDisplay().workArea), backgroundColor: '#07111d', title: 'VORSCHAU (Beispieldaten)',
    show: process.env.UI_PREVIEW_HIDDEN !== '1',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false }
  });
  window.on('page-title-updated', (event) => event.preventDefault());
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Vorschau', submenu: [{ role: 'toggleDevTools' }, { role: 'quit', label: 'Beenden' }] },
    { label: 'Bearbeiten', submenu: [{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }] },
    { label: 'Beispiel', submenu: scenarios.map(([id, label]) => ({ label, type: 'radio', checked: id === scenario, click: () => choose(id) })) }
  ]));
  void load();
  if (process.env.UI_PREVIEW_TEST) require(path.resolve(process.env.UI_PREVIEW_TEST))({ window, app, choose, load, screen });
});
app.on('window-all-closed', () => app.quit());
