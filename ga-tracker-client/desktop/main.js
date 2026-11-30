const path = require('node:path');
const fs = require('node:fs');
const {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  Menu,
  nativeImage,
  safeStorage,
  screen,
  shell,
  Tray
} = require('electron');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
const { autoUpdater } = require('electron-updater');
const { TrackerConfigStore } = require('./lib/config-store');
const {
  RUNTIME_CHANNELS,
  normalizeRuntimeChannel,
  runtimeChannelDefinition,
  runtimeRootForChannel
} = require('./lib/runtime-channel');
const { helpLink } = require('./lib/help-links');
const { applyWindowView, normalizeWindowView, windowViewSize } = require('./lib/window-view');
const { startupDecision } = require('./lib/startup-policy');
const { verifyCredentials } = require('./lib/auth-client');
const { AutostartLauncher } = require('./lib/autostart-launcher');
const { MOD_PAGE_URL: WILI_MOD_PAGE_URL, WiliFleetSync } = require('./lib/wili-fleet-sync');
const { BridgeManager } = require('./lib/bridge-manager');
const { EfbPackageManager } = require('./lib/efb-package-manager');
const { HomebaseAssetManager } = require('./lib/homebase-manager');
const { TrackerRuntimeManager } = require('./lib/runtime-manager');
const { TrackerProcess } = require('./lib/tracker-process');
const { clearMapTileCache, formatCacheSize, mapTileCacheDirectory, mapTileCacheStats } = require('./lib/map-tile-cache');
const { UpdateController } = require('./lib/update-controller');
const { WindowsMedia } = require('./lib/windows-media');
const windowsMedia = new WindowsMedia();
const { createMediaServer } = require('./lib/media-server');
const mediaServer = createMediaServer(windowsMedia);
let mediaEndpoint = null;
// Vector map tiles for the EFB, drawn in a hidden window (lib/vector-tile-renderer.js).
const { createVectorTileRenderer } = require('./lib/vector-tile-renderer');
let vectorTileRenderer = null;
let vectorTileEndpoint = null;
const { WindowsInput, bindingKey, normalizeProcessName, MAX_BINDINGS } = require('./lib/windows-input');
const { RadioHold, createMusicHold, detectionMeterRules, MAX_PROGRAMS } = require('./lib/radio-hold');
// Diagnose-Log der Funk-Pause im Tracker-Datenordner; wird ab 512 KB neu begonnen.
let radioHoldLogPath = '';
const OWN_AUDIO_PROCESS = /^VFR[ -]Multitool[ -]Tracker/i;
let audioListTimer = null;
function radioHoldLog(line) {
  if (!radioHoldLogPath) return;
  try {
    if (fs.existsSync(radioHoldLogPath) && fs.statSync(radioHoldLogPath).size > 512 * 1024) fs.writeFileSync(radioHoldLogPath, '');
    fs.appendFileSync(radioHoldLogPath, `[${new Date().toISOString()}] ${String(line).replace(/[\r\n]+/g, ' ').slice(0, 600)}\n`);
  } catch (_) {}
}
const windowsInput = new WindowsInput({ log: radioHoldLog });
const radioHold = new RadioHold();
const applyMusicHold = createMusicHold(windowsMedia, radioHoldLog);
windowsInput.on('down', () => radioHold.press());
windowsInput.on('up', () => radioHold.releasePress());
windowsInput.on('device', () => broadcastRadioHold());
windowsInput.on('audio', ({ name, active }) => radioHold.audio(name, active));
windowsInput.on('levels', (sessions) => {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  // The app's own processes never count as foreign audio.
  mainWindow.webContents.send('radio-hold:levels', sessions.filter(entry => !OWN_AUDIO_PROCESS.test(entry.name)));
});
radioHold.on('state', state => {
  if (state.reason) {
    radioHoldLog(`HOLD ${state.reason} held=${state.held} pressed=${state.pressed}` + (state.sources.length ? ` programs=${state.sources.join(',')}` : '')
      + (state.resumeAt ? ` resumeIn=${Math.round((state.resumeAt - Date.now()) / 1000)}s` : '')
      + (state.voice ? ` voice=${state.voice.mode}${state.voice.mode === 'dim' ? ':' + state.voice.factor : ''}` : '')
      + (state.music ? ` music=${state.music.mode}${state.music.mode === 'dim' ? ':' + state.music.factor : ''}` : ''));
  }
  applyMusicHold(state.music); broadcastRadioHold(state);
});

const singleInstanceLock = app.requestSingleInstanceLock();

let mainWindow = null;
let tray = null;
let configStore = null;
let trackerProcess = null;
let runtimeManager = null;
let desktopUpdateController = null;
let homebaseManager = null;
let efbPackageManager = null;
let bridgeManager = null;
let autostartLauncher = null;
let wiliFleetSync = null;
let trackerStartupAllowed = false;
let finalQuitReady = false;
let bridgeShutdownInProgress = false;
let trackerApplicationRoot = '';
let runtimeStateListener = null;

const MANAGED_UPDATE_MODULES = Object.freeze({
  homebase: Object.freeze({ policyKey: 'homebaseUpdatePolicy' }),
  efb: Object.freeze({ policyKey: 'efbUpdatePolicy' }),
  bridge: Object.freeze({ policyKey: 'bridgeUpdatePolicy' })
});
const APT_MISSION_TEST_LOG_FILENAME = 'GA-APT-Missionstest.txt';

function iconPath() {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'assets', 'tracker-icon.png')
    : path.resolve(__dirname, 'assets', 'tracker-icon-192.png');
}

function currentState() {
  return {
    appVersion: app.getVersion(),
    trackerVersion: runtimeManager?.publicState().installedVersion || 'nicht installiert',
    settings: configStore?.publicSettings() || {
      pilotId: '',
      hasPin: false,
      voiceProvider: 'gemini',
      hasVoiceApiKey: false,
      runtimeChannel: 'stable',
      desktopUpdatePolicy: 'ask',
      updatePolicy: 'ask',
      homebaseUpdatePolicy: 'ask',
      efbUpdatePolicy: 'ask',
      bridgeUpdatePolicy: 'ask',
      autoStartTracker: true,
      startMinimized: false,
      autoStartBridge: false,
      stopBridgeWithTracker: true
    },
    tracker: trackerProcess?.publicState() || null,
    desktopUpdate: desktopUpdateController?.publicState() || null,
    update: runtimeManager?.publicState() || null,
    homebaseAssets: homebaseManager?.publicState() || null,
    efbPackage: efbPackageManager?.publicState() || null,
    bridge: bridgeManager?.publicState() || null,
    autostart: autostartLauncher?.publicState() || null,
    wiliFleet: wiliFleetSync?.publicState() || null
  };
}

function managedModuleState(module) {
  if (module === 'homebase') return homebaseManager?.publicState() || null;
  if (module === 'efb') return efbPackageManager?.publicState() || null;
  if (module === 'bridge') return bridgeManager?.publicState() || null;
  return null;
}

function managedModuleUpdatePolicy(module) {
  const key = MANAGED_UPDATE_MODULES[module]?.policyKey;
  return key && configStore?.publicSettings()?.[key] === 'automatic' ? 'automatic' : 'ask';
}

function shouldOfferManagedUpdate(module, state = managedModuleState(module)) {
  return Boolean(
    MANAGED_UPDATE_MODULES[module]
    && managedModuleUpdatePolicy(module) === 'ask'
    && state?.installed === true
    && state?.updateAvailable === true
    && String(state?.phase || '') === 'ready'
  );
}

function broadcastManagedModuleState(module, state) {
  broadcastState();
  if (shouldOfferManagedUpdate(module, state)) showWindow();
}

async function maybeAutoUpdateManagedModule(module) {
  const state = managedModuleState(module);
  if (managedModuleUpdatePolicy(module) !== 'automatic' || state?.installed !== true || state?.updateAvailable !== true) {
    return { ok: true, skipped: true };
  }
  if (state?.busy === true || ['checking', 'working', 'downloading', 'starting', 'installer-launched'].includes(String(state?.phase || ''))) {
    return { ok: true, skipped: true, busy: true };
  }
  if (module === 'homebase') return homebaseManager.install({ repair: false });
  if (module === 'efb') return efbPackageManager.install({ repair: false });
  if (module === 'bridge') return bridgeAction(() => bridgeManager.install());
  return { ok: false, message: 'Unbekanntes Update-Modul.' };
}

async function refreshManagedModule(module, { force = true } = {}) {
  let result;
  if (module === 'homebase') result = await homebaseManager.refresh({ force });
  else if (module === 'efb') result = await efbPackageManager.refresh({ force });
  else if (module === 'bridge') result = await bridgeAction(() => bridgeManager.refresh({ checkRemote: true }));
  else return { ok: false, message: 'Unbekanntes Update-Modul.' };
  if (result?.ok !== false) await maybeAutoUpdateManagedModule(module);
  return result;
}

function createRuntimeManager(channel) {
  const definition = runtimeChannelDefinition(channel);
  const manager = new TrackerRuntimeManager({
    runtimeRoot: runtimeRootForChannel(trackerApplicationRoot, definition.id),
    channelUrl: definition.channelUrl,
    getUpdatePolicy: () => configStore.publicSettings().updatePolicy,
    saveUpdatePolicy: (policy) => configStore.setUpdatePolicy(policy)
  });
  runtimeStateListener = (state) => {
    broadcastState();
    if (state?.phase === 'choice-required') showWindow();
  };
  manager.on('state', runtimeStateListener);
  return manager;
}

function replaceRuntimeManager(channel) {
  if (runtimeManager && runtimeStateListener) runtimeManager.off('state', runtimeStateListener);
  runtimeManager = createRuntimeManager(channel);
  if (trackerProcess) trackerProcess.runtimeManager = runtimeManager;
  return runtimeManager;
}

function setDevelopmentRuntimeState(channel) {
  const label = runtimeChannelDefinition(channel).label;
  runtimeManager.setState({
    phase: 'development',
    version: 'v314',
    installedVersion: 'v314',
    message: `Entwicklungsmodus: tracker.js wird direkt gestartet. Zielkanal: ${label}.`
  });
}

async function stopTrackerAndWait() {
  if (!trackerProcess?.child) return { ok: true, wasRunning: false };
  return new Promise((resolve) => {
    let finished = false;
    const done = (result) => {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      trackerProcess.off('exit', onExit);
      resolve(result);
    };
    const onExit = () => done({ ok: true, wasRunning: true });
    const timeout = setTimeout(() => done({ ok: false, wasRunning: true, message: 'Der laufende Tracker konnte nicht rechtzeitig beendet werden.' }), 10000);
    trackerProcess.once('exit', onExit);
    const result = trackerProcess.stop();
    if (result?.ok === false) done({ ok: false, wasRunning: true, message: result.message || 'Tracker konnte nicht beendet werden.' });
  });
}

async function switchRuntimeChannel(rawChannel) {
  const requested = String(rawChannel || '').trim().toLowerCase();
  if (!Object.hasOwn(RUNTIME_CHANNELS, requested)) return { ok: false, message: 'Unbekannter Tracker-Kanal.' };
  const current = normalizeRuntimeChannel(configStore.publicSettings().runtimeChannel);
  if (requested === current) return { ok: true, channel: current, unchanged: true };
  if (['checking', 'downloading', 'choice-required'].includes(runtimeManager.publicState().phase) || runtimeManager.busy) {
    return { ok: false, message: 'Der Tracker-Kanal kann während einer laufenden Updateprüfung nicht gewechselt werden.' };
  }

  const stopped = await stopTrackerAndWait();
  if (!stopped.ok) return stopped;

  configStore.setRuntimeChannel(requested);
  efbPackageManager?.setChannel(requested);
  const manager = replaceRuntimeManager(requested);
  broadcastState();
  refreshManagedModule('efb', { force: true }).catch(() => {});
  try {
    if (app.isPackaged) await manager.ensureReady();
    else setDevelopmentRuntimeState(requested);
    if (stopped.wasRunning) {
      trackerStartupAllowed = true;
      const started = await startTrackerIfReady();
      if (!started?.ok) return { ...started, channel: requested };
    }
    broadcastState();
    return { ok: true, channel: requested };
  } catch (error) {
    showWindow();
    broadcastState();
    return { ok: false, channel: requested, message: error?.message || String(error) };
  }
}

function radioHoldState(state = radioHold.publicState()) {
  return { ...state, input: windowsInput.publicState() };
}

function broadcastRadioHold(state) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send('radio-hold:changed', radioHoldState(state));
}

function configureRadioHold(settings) {
  radioHoldLog(`SETTINGS enabled=${settings.enabled} inputs=${settings.bindings.length ? settings.bindings.map(binding => binding.label).join(' | ') : 'none'} voice=${settings.voiceMode}/${settings.voiceDimPercent}% `
    + `music=${settings.musicMode}/${settings.musicDimPercent}% resume=${settings.resumeSeconds || 'off'}s shortPress=${settings.shortPressResumes}`);
  radioHoldLog(`DETECTION enabled=${settings.detection.enabled} programs=${settings.detection.programs.length ? settings.detection.programs.map(program => `${program.name}/${program.mode}/${program.sensitivity}/${program.triggerMs}ms`).join(' | ') : 'none'}`);
  radioHold.configure(settings);
  windowsInput.watch(settings.enabled ? settings.bindings : []);
  windowsInput.meter(detectionMeterRules(settings));
}

function broadcastState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send('state:changed', currentState());
}

function showWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.show();
  mainWindow.focus();
}

function createWindow({ showOnReady = true } = {}) {
  mainWindow = new BrowserWindow({
    ...windowViewSize(configStore.publicSettings().windowView, screen.getPrimaryDisplay().workArea),
    show: false,
    backgroundColor: '#07111d',
    icon: iconPath(),
    title: 'VFR Multitool Tracker',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false
    }
  });
  mainWindow.webContents.session.setPermissionCheckHandler((contents, permission) =>
    contents === mainWindow.webContents && permission === 'speaker-selection');
  mainWindow.webContents.session.setPermissionRequestHandler((contents, permission, callback) =>
    callback(contents === mainWindow.webContents && permission === 'speaker-selection'));
  mainWindow.setMenuBarVisibility(false);
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (url !== mainWindow.webContents.getURL()) event.preventDefault();
  });
  mainWindow.loadFile(path.join(__dirname, 'ui', 'index.html'));
  mainWindow.once('ready-to-show', () => {
    if (showOnReady) mainWindow.show();
  });
  mainWindow.webContents.once('did-finish-load', () => {
    const capturePath = String(process.env.VFR_TRACKER_CAPTURE_PATH || '').trim();
    if (!capturePath) return;
    setTimeout(async () => {
      try {
        const captureScrollY = Number(process.env.VFR_TRACKER_CAPTURE_SCROLL_Y || 0);
        if (Number.isFinite(captureScrollY) && captureScrollY > 0) {
          await mainWindow.webContents.executeJavaScript(`window.scrollTo(0, ${Math.round(captureScrollY)})`);
          await new Promise((resolve) => setTimeout(resolve, 120));
        }
        const image = await mainWindow.webContents.capturePage();
        fs.writeFileSync(capturePath, image.toPNG());
      } finally {
        app.isQuitting = true;
        app.quit();
      }
    }, 500);
  });
  mainWindow.on('close', (event) => {
    if (app.isQuitting) return;
    event.preventDefault();
    mainWindow.hide();
  });
}

function updateTrayMenu() {
  if (!tray || tray.isDestroyed()) return;
  const desktopUpdate = desktopUpdateController?.publicState() || {};
  const desktopUpdateBusy = ['checking', 'downloading', 'installing'].includes(desktopUpdate.phase);
  const desktopUpdateLabel = desktopUpdate.phase === 'ready'
    ? `Tracker-App v${desktopUpdate.version || ''} installieren`.trim()
    : (desktopUpdate.phase === 'checking' ? 'App-Update wird geprüft …' : 'App-Update prüfen');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Tracker anzeigen', click: showWindow },
    { type: 'separator' },
    {
      label: 'Tracker starten',
      click: () => {
        trackerStartupAllowed = true;
        startTrackerIfReady().catch(() => {});
      }
    },
    { label: 'Tracker stoppen', click: () => trackerProcess?.stop() },
    { type: 'separator' },
    {
      label: desktopUpdateLabel,
      enabled: desktopUpdate.supported === true && !desktopUpdateBusy,
      click: () => {
        showWindow();
        if (desktopUpdateController?.publicState().phase === 'ready') void desktopUpdateController.install();
        else void desktopUpdateController?.check({ manual: true });
      }
    },
    { type: 'separator' },
    {
      label: 'Beenden',
      click: () => {
        app.isQuitting = true;
        trackerProcess?.stop();
        app.quit();
      }
    }
  ]));
}

function createTray() {
  const image = nativeImage.createFromPath(iconPath()).resize({ width: 20, height: 20 });
  tray = new Tray(image);
  tray.setToolTip('VFR Multitool Tracker');
  updateTrayMenu();
  tray.on('double-click', showWindow);
}

async function startTrackerIfReady() {
  if (!trackerStartupAllowed || !configStore.hasCredentials()) {
    broadcastState();
    return { ok: false, needsCredentials: !configStore.hasCredentials() };
  }
  if (app.isPackaged && !runtimeManager.currentExecutablePath()) {
    try {
      await runtimeManager.ensureReady();
    } catch (error) {
      showWindow();
      broadcastState();
      return { ok: false, message: error?.message || String(error) };
    }
  }
  const result = trackerProcess.start();
  broadcastState();
  return result;
}

async function bridgeAction(action) {
  try {
    const result = await action();
    broadcastState();
    return result;
  } catch (error) {
    const message = error?.message || String(error);
    bridgeManager?.setState({ phase: 'error', message, error });
    broadcastState();
    return { ok: false, message };
  }
}

function registerIpc() {
  ipcMain.handle('app:get-state', () => currentState());
  ipcMain.handle('tracker:start', async () => {
    trackerStartupAllowed = true;
    return startTrackerIfReady();
  });
  ipcMain.handle('tracker:stop', () => trackerProcess.stop());
  ipcMain.handle('tracker:audio', (_event, kind, payload) => trackerProcess.audioRequest(kind, payload));
  ipcMain.handle('tracker:media', (_event, payload) => windowsMedia.request(payload));
  ipcMain.handle('settings:audio-output', (_event, id) => { configStore.setAudioOutputDeviceId(id); broadcastState(); return { ok: true }; });
  ipcMain.handle('radio-hold:get', () => radioHoldState());
  // Live list of all audible programs for "+ Programm hinzufügen"; ends by itself after a minute.
  ipcMain.handle('radio-hold:list-audio', (_event, active) => {
    clearTimeout(audioListTimer); audioListTimer = null;
    const listing = active === true && windowsInput.supported;
    windowsInput.meter(detectionMeterRules(configStore.publicSettings().radioHold), listing);
    if (listing) audioListTimer = setTimeout(() => windowsInput.meter(detectionMeterRules(configStore.publicSettings().radioHold), false), 60000);
    return { ok: windowsInput.supported, error: windowsInput.supported ? '' : 'Programm-Erkennung benötigt Windows.' };
  });
  ipcMain.handle('radio-hold:add-program', (_event, name) => {
    const program = normalizeProcessName(name);
    const current = configStore.publicSettings().radioHold;
    if (!program || OWN_AUDIO_PROCESS.test(program)) return { ok: false, error: 'Dieses Programm kann nicht gewählt werden.', settings: current };
    if (current.detection.programs.some(entry => entry.name.toLowerCase() === program.toLowerCase())) return { ok: false, error: program + ' ist bereits eingetragen.', settings: current };
    if (current.detection.programs.length >= MAX_PROGRAMS) return { ok: false, error: 'Höchstens ' + MAX_PROGRAMS + ' Programme.', settings: current };
    radioHoldLog('ADD PROGRAM ' + program);
    const settings = configStore.setRadioHold({ enabled: true, detection: { enabled: true, programs: [...current.detection.programs, { name: program, mode: 'ptt', sensitivity: 'medium', triggerMs: 300 }] } });
    configureRadioHold(settings); broadcastState();
    return { ok: true, settings };
  });
  ipcMain.handle('radio-hold:log', (_event, line) => { radioHoldLog('VOICE ' + String(line || '').slice(0, 400)); return { ok: true }; });
  ipcMain.handle('radio-hold:resume', () => { radioHold.resume('manual'); return radioHoldState(); });
  ipcMain.handle('radio-hold:learn', async () => {
    const result = await windowsInput.learn();
    if (!result.ok) return result;
    const current = configStore.publicSettings().radioHold;
    if (current.bindings.some(binding => bindingKey(binding) === bindingKey(result.binding))) {
      return { ok: false, duplicate: true, error: result.binding.label + ' ist bereits belegt.', settings: current };
    }
    if (current.bindings.length >= MAX_BINDINGS) return { ok: false, error: 'Höchstens ' + MAX_BINDINGS + ' Eingaben.', settings: current };
    const settings = configStore.setRadioHold({ bindings: [...current.bindings, result.binding], enabled: true });
    configureRadioHold(settings); broadcastState();
    return { ok: true, settings, added: result.binding };
  });
  ipcMain.handle('radio-hold:remove', (_event, index) => {
    const current = configStore.publicSettings().radioHold;
    if (!Number.isInteger(index) || index < 0 || index >= current.bindings.length) return { ok: false, settings: current };
    radioHoldLog('REMOVE ' + current.bindings[index].label);
    const settings = configStore.setRadioHold({ bindings: current.bindings.filter((_binding, position) => position !== index) });
    configureRadioHold(settings); broadcastState();
    return { ok: true, settings };
  });
  ipcMain.handle('settings:set-radio-hold', (_event, payload) => {
    radioHoldLog('CHANGE ' + JSON.stringify(payload && typeof payload === 'object' ? payload : {}).slice(0, 300));
    const settings = configStore.setRadioHold(payload);
    configureRadioHold(settings); broadcastState();
    return { ok: true, settings };
  });
  ipcMain.handle('tracker:hard-reset-mission', async () => {
    const result = await trackerProcess.hardResetMission();
    broadcastState();
    return result;
  });
  ipcMain.handle('bridge:refresh', () => refreshManagedModule('bridge', { force: true }));
  ipcMain.handle('bridge:install', () => bridgeAction(() => bridgeManager.install()));
  ipcMain.handle('bridge:start', () => bridgeAction(() => bridgeManager.start()));
  ipcMain.handle('bridge:stop', () => bridgeAction(() => bridgeManager.stop()));
  ipcMain.handle('bridge:show-settings', () => bridgeAction(() => bridgeManager.showSettings()));
  ipcMain.handle('autostart:set-options', (_event, payload) => {
    autostartLauncher.setOptions({
      enabled: typeof payload?.enabled === 'boolean' ? payload.enabled : undefined,
      closeOnExit: typeof payload?.closeOnExit === 'boolean' ? payload.closeOnExit : undefined
    });
    return { ok: true };
  });
  ipcMain.handle('autostart:add-paths', (_event, payload) => autostartLauncher.addPaths(payload?.paths));
  ipcMain.handle('autostart:browse', async () => {
    // Native dialog: follows the window language (switch top right).
    const english = configStore.publicSettings().uiLanguage === 'en';
    const result = await dialog.showOpenDialog(mainWindow, {
      title: english ? 'Choose programs for the autostart' : 'Programme für den Autostart wählen',
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: english ? 'Programs and shortcuts' : 'Programme und Verknüpfungen', extensions: ['exe', 'lnk', 'bat', 'cmd'] }]
    });
    if (result.canceled) return { ok: true, added: 0, rejected: [] };
    return autostartLauncher.addPaths(result.filePaths);
  });
  ipcMain.handle('autostart:update-entries', (_event, payload) => autostartLauncher.updateEntries(payload?.entries));
  ipcMain.handle('autostart:detect-sims', () => autostartLauncher.detectSimulators());
  ipcMain.handle('autostart:choose-sim', (_event, payload) => autostartLauncher.chooseSimulator(String(payload?.key || '')));
  // The tracker is part of the ordered autostart list (fixed entry).
  ipcMain.handle('autostart:launch-all', () => autostartLauncher.launchAll());
  ipcMain.handle('wili:set-options', (_event, payload) => wiliFleetSync.setOptions({
    enabled: typeof payload?.enabled === 'boolean' ? payload.enabled : undefined,
    autoSync: typeof payload?.autoSync === 'boolean' ? payload.autoSync : undefined
  }));
  ipcMain.handle('wili:sync', () => wiliFleetSync.sync('manual'));
  ipcMain.handle('wili:upload', () => wiliFleetSync.upload());
  ipcMain.handle('wili:download', () => wiliFleetSync.download());
  // Fixed URL only: the renderer cannot open arbitrary links.
  ipcMain.handle('wili:open-mod-page', async () => { await shell.openExternal(WILI_MOD_PAGE_URL); return { ok: true }; });
  ipcMain.handle('wili:open-mod-folder', async () => {
    const dir = wiliFleetSync.publicState().modDir;
    if (!dir) return { ok: false, message: 'Mod-Ordner nicht gefunden.' };
    const error = await shell.openPath(dir);
    return { ok: !error, message: error || '' };
  });
  ipcMain.handle('settings:save-credentials', async (_event, payload) => {
    const pilotId = String(payload?.pilotId || '').trim();
    const pin = String(payload?.pin || '').trim();
    const verification = await verifyCredentials(pilotId, pin);
    if (!verification.ok) return verification;
    try {
      configStore.saveCredentials(verification.pilotId, pin);
    } catch (error) {
      return { ok: false, message: error?.message || String(error) };
    }
    trackerStartupAllowed = true;
    if (trackerProcess.child) {
      trackerProcess.once('exit', () => startTrackerIfReady().catch(() => {}));
      trackerProcess.stop();
    } else {
      startTrackerIfReady().catch(() => {});
    }
    broadcastState();
    return { ok: true, pilotId: verification.pilotId };
  });
  ipcMain.handle('settings:save-voice-credentials', (_event, payload) => {
    try {
      const saved = configStore.saveVoiceCredentials(payload?.provider, payload?.apiKey);
      if (trackerProcess.child) {
        trackerProcess.once('exit', () => startTrackerIfReady().catch(() => {}));
        trackerProcess.stop();
      }
      broadcastState();
      return { ok: true, ...saved };
    } catch (error) {
      return { ok: false, message: error?.message || String(error) };
    }
  });
  ipcMain.handle('settings:clear-voice-credentials', () => {
    try {
      const cleared = configStore.clearVoiceCredentials();
      if (trackerProcess.child) {
        trackerProcess.once('exit', () => startTrackerIfReady().catch(() => {}));
        trackerProcess.stop();
      }
      broadcastState();
      return { ok: true, ...cleared };
    } catch (error) {
      return { ok: false, message: error?.message || String(error) };
    }
  });
  ipcMain.handle('settings:set-update-policy', (_event, payload) => {
    configStore.setUpdatePolicy(payload?.policy);
    broadcastState();
    return { ok: true, settings: configStore.publicSettings() };
  });
  ipcMain.handle('settings:set-module-update-policy', async (_event, payload) => {
    const module = String(payload?.module || '').trim().toLowerCase();
    if (module === 'desktop') {
      const policy = payload?.policy === 'automatic' ? 'automatic' : 'ask';
      configStore.setModuleUpdatePolicy('desktop', policy);
      broadcastState();
      const update = policy === 'automatic' && desktopUpdateController?.publicState().phase === 'choice-required'
        ? desktopUpdateController.handleChoice('automatic')
        : { ok: true, skipped: true };
      return { ok: update?.ok !== false, settings: configStore.publicSettings(), update };
    }
    if (!MANAGED_UPDATE_MODULES[module]) return { ok: false, message: 'Unbekanntes Update-Modul.' };
    configStore.setModuleUpdatePolicy(module, payload?.policy);
    broadcastState();
    const update = await maybeAutoUpdateManagedModule(module);
    return { ok: update?.ok !== false, settings: configStore.publicSettings(), update };
  });
  ipcMain.handle('settings:set-runtime-channel', (_event, payload) => switchRuntimeChannel(payload?.channel));
  ipcMain.handle('settings:set-ui-language', async (_event, payload) => {
    configStore.setUiLanguage(payload?.language);
    const language = configStore.publicSettings().uiLanguage;
    const tracker = await trackerProcess.setUiLanguage(language);
    broadcastState();
    return { ok: true, language, tracker };
  });
  ipcMain.handle('settings:set-startup-preferences', (_event, payload) => {
    configStore.setStartupPreferences({
      autoStartTracker: payload?.autoStartTracker === true,
      startMinimized: payload?.startMinimized === true,
      autoStartBridge: payload?.autoStartBridge === true,
      stopBridgeWithTracker: payload?.stopBridgeWithTracker !== false
    });
    broadcastState();
    return { ok: true, settings: configStore.publicSettings() };
  });
  ipcMain.handle('desktop-update:choice', (_event, payload) => desktopUpdateController.handleChoice(payload?.choice));
  ipcMain.handle('desktop-update:check', () => desktopUpdateController.check({ manual: true }));
  ipcMain.handle('desktop-update:install', () => desktopUpdateController.install());
  ipcMain.handle('update:choice', (_event, payload) => runtimeManager.handleChoice(payload?.choice));
  ipcMain.handle('runtime:check', async () => {
    const wasRunning = Boolean(trackerProcess.child);
    try {
      if (wasRunning) {
        await new Promise((resolve) => {
          trackerProcess.once('exit', resolve);
          trackerProcess.stop();
        });
      }
      const result = await runtimeManager.ensureReady({ force: true });
      if (wasRunning) {
        trackerStartupAllowed = true;
        await startTrackerIfReady();
      }
      return { ok: Boolean(result) };
    } catch (error) {
      if (wasRunning && runtimeManager.currentExecutablePath()) {
        trackerStartupAllowed = true;
        await startTrackerIfReady();
      }
      return { ok: false, message: error?.message || String(error) };
    }
  });
  ipcMain.handle('homebase:refresh', () => refreshManagedModule('homebase', { force: true }));
  ipcMain.handle('homebase:install', (_event, payload) => {
    if (payload?.confirmed !== true) return { ok: false, message: 'Ausdrückliche Bestätigung fehlt.' };
    return homebaseManager.install({ repair: payload?.repair === true });
  });
  ipcMain.handle('homebase:uninstall', (_event, payload) => {
    if (payload?.confirmed !== true) return { ok: false, message: 'Ausdrückliche Bestätigung fehlt.' };
    return homebaseManager.uninstall();
  });
  ipcMain.handle('efb:refresh', () => refreshManagedModule('efb', { force: true }));
  ipcMain.handle('efb:install', (_event, payload) => {
    if (payload?.confirmed !== true) return { ok: false, message: 'Ausdrückliche Bestätigung fehlt.' };
    return efbPackageManager.install({ repair: payload?.repair === true });
  });
  ipcMain.handle('efb:uninstall', (_event, payload) => {
    if (payload?.confirmed !== true) return { ok: false, message: 'Ausdrückliche Bestätigung fehlt.' };
    return efbPackageManager.uninstall();
  });
  // Local map tile cache (EFB/Toolbar maps): size and clearing after confirmation in the UI.
  ipcMain.handle('map-tile-cache:stats', async () => {
    const stats = await mapTileCacheStats(mapTileCacheDirectory(trackerApplicationRoot));
    return { ok: true, ...stats, sizeLabel: formatCacheSize(stats.bytes) };
  });
  ipcMain.handle('map-tile-cache:clear', async (_event, payload) => {
    if (payload?.confirmed !== true) return { ok: false, message: 'Ausdrückliche Bestätigung fehlt.' };
    try {
      const result = await clearMapTileCache({ directory: mapTileCacheDirectory(trackerApplicationRoot), trackerProcess });
      return { ...result, sizeLabel: formatCacheSize(result.removedBytes) };
    } catch (error) {
      return { ok: false, message: String(error?.message || error) };
    }
  });
  // remember=false: the setup guide borrows the large window without changing the saved view.
  ipcMain.handle('window:set-view', (_event, payload) => {
    const view = normalizeWindowView(payload?.view);
    if (payload?.remember !== false) configStore.setWindowView(view);
    if (mainWindow && !mainWindow.isDestroyed()) applyWindowView(mainWindow, view, screen);
    broadcastState();
    return { ok: true, view };
  });
  ipcMain.handle('settings:set-onboarding', (_event, payload) => {
    configStore.setOnboarding(payload?.result);
    broadcastState();
    return { ok: true };
  });
  ipcMain.handle('system:open-help-link', async (_event, payload) => {
    const settings = configStore.publicSettings();
    const url = helpLink(payload?.name, { channel: settings.runtimeChannel, language: settings.uiLanguage });
    if (!url) return { ok: false };
    await shell.openExternal(url);
    return { ok: true };
  });
  ipcMain.handle('system:open-data-folder', async () => {
    const error = await shell.openPath(configStore.dataDirectory);
    return { ok: !error, message: error || '' };
  });
  ipcMain.handle('system:show-apt-test-log', async () => {
    const filename = path.join(configStore.dataDirectory, APT_MISSION_TEST_LOG_FILENAME);
    if (!fs.existsSync(filename)) {
      const error = await shell.openPath(configStore.dataDirectory);
      return {
        ok: false,
        missing: true,
        message: error || 'Das APT-Testlog entsteht automatisch, sobald Tracker v366 oder neuer gestartet wurde.'
      };
    }
    shell.showItemInFolder(filename);
    return { ok: true, filename };
  });
}

async function startApplication() {
  const documentsDirectory = String(process.env.VFR_MULTITOOL_DOCUMENTS_DIR || '').trim() || app.getPath('documents');
  const localAppDataBase = String(process.env.VFR_MULTITOOL_LOCAL_APP_DATA_DIR || process.env.LOCALAPPDATA || '').trim() || app.getPath('appData');
  const applicationRoot = path.join(localAppDataBase, 'VFR Multitool');
  trackerApplicationRoot = applicationRoot;
  const desktopDataDirectory = path.join(applicationRoot, 'Desktop');
  configStore = new TrackerConfigStore({
    documentsDirectory,
    applicationDataDirectory: desktopDataDirectory,
    secureStorage: safeStorage
  });
  configStore.ensureDataDirectory();
  const migration = await configStore.migrateLegacyCredentials(verifyCredentials);
  const portableBuild = Boolean(process.env.PORTABLE_EXECUTABLE_FILE);
  desktopUpdateController = new UpdateController({
    autoUpdater,
    isPackaged: app.isPackaged && !portableBuild,
    platform: process.platform,
    getPolicy: () => configStore.publicSettings().desktopUpdatePolicy,
    savePolicy: (policy) => configStore.setModuleUpdatePolicy('desktop', policy),
    beforeInstall: async () => {
      app.isQuitting = true;
      await windowsInput.close();
      await windowsMedia.close();
      await mediaServer.close();
      await vectorTileRenderer?.close();
      trackerProcess?.stop();
      bridgeManager?.stopPolling();
      if (bridgeManager) await bridgeManager.shutdownOwned();
      finalQuitReady = true;
    }
  });
  desktopUpdateController.on('state', (state) => {
    updateTrayMenu();
    broadcastState();
    if (['choice-required', 'ready'].includes(state?.phase)) showWindow();
  });
  const previewDesktopUpdate = String(process.env.VFR_TRACKER_PREVIEW_DESKTOP_UPDATE || '').trim();
  if (previewDesktopUpdate) {
    const phase = ['choice-required', 'downloading', 'ready'].includes(previewDesktopUpdate) ? previewDesktopUpdate : 'choice-required';
    desktopUpdateController.setState({
      supported: true,
      phase,
      version: '1.6.1',
      percent: phase === 'downloading' ? 46 : (phase === 'ready' ? 100 : 0),
      message: phase === 'ready'
        ? 'Das App-Update ist geprüft und zur Installation bereit.'
        : (phase === 'downloading' ? 'Desktop-App wird geladen und geprüft … 46 %' : 'Desktop-App v1.6.1 ist verfügbar.')
    });
  }
  windowsMedia.restoreSettings(configStore.publicSettings().mediaDuck);
  windowsMedia.onSettings = (settings, source) => { radioHoldLog(`MEDIA duck enabled=${settings.enabled} factor=${settings.factor} from=${source}`); configStore.setMediaDuck(settings); };
  radioHoldLogPath = path.join(configStore.dataDirectory, 'funk-pause-log.txt');
  radioHoldLog(`START desktop=${app.getVersion()} platform=${process.platform} ${require('node:os').release()}`);
  configureRadioHold(configStore.publicSettings().radioHold);
  runtimeManager = createRuntimeManager(configStore.publicSettings().runtimeChannel);
  if (process.env.VFR_TRACKER_PREVIEW_UPDATE === '1') {
    runtimeManager.setState({
      phase: 'choice-required',
      version: 'v315',
      installedVersion: 'v314',
      message: 'Tracker v315 ist verfügbar.'
    });
  }
  const supportModulePath = app.isPackaged
    ? path.join(process.resourcesPath, 'homebase-support', 'homebase-package-service.js')
    : path.resolve(__dirname, '..', 'homebase-package-service.js');
  const updaterModulePath = app.isPackaged
    ? path.join(process.resourcesPath, 'homebase-support', 'homebase-asset-updater.js')
    : path.resolve(__dirname, '..', 'homebase-asset-updater.js');
  homebaseManager = new HomebaseAssetManager({
    supportModulePath,
    runtimeDirectory: path.join(applicationRoot, 'Homebase Manager'),
    appData: process.env.APPDATA || app.getPath('appData'),
    localAppData: localAppDataBase
  });
  homebaseManager.inspect();
  efbPackageManager = new EfbPackageManager({
    supportModulePath,
    updaterModulePath,
    runtimeDirectory: path.join(applicationRoot, 'EFB Package Manager'),
    appData: process.env.APPDATA || app.getPath('appData'),
    localAppData: localAppDataBase,
    channel: configStore.publicSettings().runtimeChannel
  });
  efbPackageManager.inspect();
  if (process.platform === 'win32') {
    try { mediaEndpoint = await mediaServer.start(); } catch (_) { mediaEndpoint = null; }
  }
  try {
    vectorTileRenderer = createVectorTileRenderer({ BrowserWindow, log: (line) => console.log(line) });
    vectorTileEndpoint = await vectorTileRenderer.start();
  } catch (_) { vectorTileEndpoint = null; }
  trackerProcess = new TrackerProcess({
    electronApp: app,
    dataDirectory: configStore.dataDirectory,
    runtimeManager,
    getMediaEndpoint: () => mediaEndpoint,
    getVectorTileEndpoint: () => vectorTileEndpoint,
    getCredentials: () => {
      const credentials = configStore.credentials();
      if (!credentials) return null;
      const voice = configStore.voiceCredentials();
      return voice ? { ...credentials, voice } : credentials;
    },
    getRuntimeChannel: () => configStore.publicSettings().runtimeChannel,
    getUiLanguage: () => configStore.publicSettings().uiLanguage
  });
  const developmentBridgeDirectory = path.resolve(__dirname, '..', 'accusim-router-desktop');
  let developmentBridgeVersion = '';
  if (!app.isPackaged) {
    try {
      developmentBridgeVersion = String(JSON.parse(fs.readFileSync(path.join(developmentBridgeDirectory, 'package.json'), 'utf8')).version || '');
    } catch (_) {}
  }
  bridgeManager = new BridgeManager({
    localAppData: localAppDataBase,
    installerRoot: path.join(applicationRoot, 'Bridge Installer'),
    explicitExecutablePath: String(process.env.VFR_MULTITOOL_BRIDGE_EXECUTABLE || '').trim(),
    developmentSpec: app.isPackaged ? null : {
      command: process.execPath,
      args: [developmentBridgeDirectory],
      cwd: developmentBridgeDirectory,
      env: process.env,
      version: developmentBridgeVersion
    },
    launchInstaller: async (file) => {
      const error = await shell.openPath(file);
      if (error) throw new Error(error);
    }
  });

  trackerProcess.on('state', broadcastState);
  trackerProcess.on('log', (entry) => {
    if (/Keine Anmeldung bestätigt|Pilot-ID nicht gefunden|PIN .* falsch/.test(String(entry?.line || ''))) showWindow();
  });
  homebaseManager.on('state', (state) => broadcastManagedModuleState('homebase', state));
  efbPackageManager.on('state', (state) => broadcastManagedModuleState('efb', state));
  bridgeManager.on('state', (state) => broadcastManagedModuleState('bridge', state));
  // Eigenes Autostart-Log neben dem Tracker-Log; wird ab 512 KB neu begonnen.
  const autostartLogPath = path.join(configStore.dataDirectory, 'autostart-log.txt');
  autostartLauncher = new AutostartLauncher({
    configStore,
    getSimConnectState: () => trackerProcess?.status || null,
    startTracker: async () => {
      trackerStartupAllowed = true;
      const result = await startTrackerIfReady();
      return result?.ok === false ? result : { ok: true };
    },
    stopTracker: () => stopTrackerAndWait(),
    trackerRunning: () => Boolean(trackerProcess?.child),
    log: (line) => {
      try {
        if (fs.existsSync(autostartLogPath) && fs.statSync(autostartLogPath).size > 512 * 1024) fs.writeFileSync(autostartLogPath, '');
        fs.appendFileSync(autostartLogPath, `[${new Date().toISOString()}] ${line}\n`);
      } catch (_) {}
    },
    openExternal: (url) => shell.openExternal(url),
    resolveShortcut: (file) => {
      try {
        const link = shell.readShortcutLink(file);
        return { target: link.target, args: link.args, cwd: link.cwd };
      } catch (_) {
        return null;
      }
    },
    getFileIcon: async (file) => (await app.getFileIcon(file, { size: 'normal' })).toDataURL()
  });
  autostartLauncher.on('state', broadcastState);
  void autostartLauncher.loadIcons();
  const wiliLogPath = path.join(configStore.dataDirectory, 'vereinsflotte-log.txt');
  wiliFleetSync = new WiliFleetSync({
    dataDirectory: configStore.dataDirectory,
    appData: process.env.APPDATA || app.getPath('appData'),
    localAppData: localAppDataBase,
    getSettings: () => configStore.readWiliFleet(),
    saveSettings: (settings) => configStore.writeWiliFleet(settings),
    getCredentials: () => configStore.credentials(),
    isTrackerRunning: () => Boolean(trackerProcess?.child),
    log: (line) => {
      try {
        if (fs.existsSync(wiliLogPath) && fs.statSync(wiliLogPath).size > 512 * 1024) fs.writeFileSync(wiliLogPath, '');
        fs.appendFileSync(wiliLogPath, `[${new Date().toISOString()}] ${line}\n`);
      } catch (_) {}
    }
  });
  wiliFleetSync.on('state', broadcastState);
  wiliFleetSync.start();

  registerIpc();
  const launchDecision = startupDecision(configStore.publicSettings(), configStore.hasCredentials());
  createWindow({ showOnReady: launchDecision.showWindow || migration.verificationFailed === true });
  createTray();
  if (!previewDesktopUpdate) void desktopUpdateController.checkAtStartup();

  if (app.isPackaged) {
    try {
      const runtime = await runtimeManager.ensureReady();
      if (runtime) {
        trackerStartupAllowed = true;
        const decision = startupDecision(configStore.publicSettings(), configStore.hasCredentials());
        if (decision.startTracker) await startTrackerIfReady();
      }
    } catch (_) {
      showWindow();
    }
  } else {
    setDevelopmentRuntimeState(configStore.publicSettings().runtimeChannel);
    trackerStartupAllowed = true;
    const decision = startupDecision(configStore.publicSettings(), configStore.hasCredentials());
    if (decision.startTracker && !trackerProcess.child) await startTrackerIfReady();
  }
  if (!configStore.hasCredentials()) showWindow();
  if (migration.verificationFailed) showWindow();
  refreshManagedModule('homebase', { force: false }).catch(() => {});
  refreshManagedModule('efb', { force: false }).catch(() => {});
  void (async () => {
    await refreshManagedModule('bridge', { force: false });
    if (configStore.publicSettings().autoStartBridge && bridgeManager.publicState().phase !== 'installer-launched') await bridgeManager.start();
    bridgeManager.startPolling();
  })().catch(() => {});
  broadcastState();
}

if (!singleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', showWindow);
  app.whenReady().then(startApplication);
  app.on('activate', showWindow);
  app.on('before-quit', (event) => {
    app.isQuitting = true;
    trackerProcess?.stop();
    bridgeManager?.stopPolling();
    const shouldStopBridge = configStore?.publicSettings().stopBridgeWithTracker !== false;
    if (finalQuitReady) return;
    event.preventDefault();
    if (bridgeShutdownInProgress) return;
    bridgeShutdownInProgress = true;
    wiliFleetSync?.stop();
    Promise.allSettled([
      // The engine signs off from the crew before the app is gone (at most a few seconds).
      stopTrackerAndWait(),
      windowsInput.close(),
      windowsMedia.close(),
      mediaServer.close(),
      vectorTileRenderer ? vectorTileRenderer.close() : Promise.resolve(),
      shouldStopBridge && bridgeManager ? bridgeManager.shutdownOwned() : Promise.resolve(),
      autostartLauncher ? autostartLauncher.shutdownOwned() : Promise.resolve()
    ]).finally(() => {
      finalQuitReady = true;
      app.quit();
    });
  });
  app.on('window-all-closed', () => {
    // Die App bleibt als Windows-Tray-Anwendung aktiv.
  });
}
