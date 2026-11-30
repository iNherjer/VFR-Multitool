// Invented data behind the same functions as the real preload.js (checked in tests/view.test.js).
const { contextBridge, ipcRenderer } = require('electron');

const scenario = ipcRenderer.sendSync('preview:scenario');
const fresh = scenario === 'new';
const listeners = new Set();
const ok = (extra = {}) => Promise.resolve({ ok: true, ...extra });
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const community = 'C:\\Users\\Pilot\\AppData\\Local\\Packages\\Microsoft.Limitless_8wekyb3d8bbwe\\LocalCache\\Packages\\Community';
const pack = (name, version) => ({ phase: 'ready', installed: !fresh, installedComplete: !fresh, installedVersion: fresh ? '' : version, remoteVersion: version, remoteAvailable: true, updateAvailable: false, communityPath: community,
  message: fresh ? `${name} ${version} kann installiert werden.` : `${name} ${version} ist aktuell.` });
const off = { process: 'stopped', relay: 'waiting', relayCloudflare: 'waiting', relayRender: 'waiting', simulator: 'waiting', telemetry: 'off', detail: 'Tracker ist nicht gestartet.', logs: [] };
const live = { process: 'running', relay: 'connected', relayCloudflare: 'connected', relayRender: 'connected', simulator: 'connected', telemetry: 'live', detail: 'Live-Daten werden übertragen.', logs: [{ at: Date.now(), line: 'SimConnect verbunden' }, { at: Date.now(), line: 'Relay verbunden' }] };
const state = {
  appVersion: '1.7.0', trackerVersion: 'v666',
  settings: { pilotId: fresh ? '' : 'Foxtrot-Mike-764', hasPin: !fresh, voiceProvider: 'gemini', hasVoiceApiKey: !fresh, runtimeChannel: 'stable', desktopUpdatePolicy: 'ask', updatePolicy: 'ask', homebaseUpdatePolicy: 'ask', efbUpdatePolicy: 'ask', bridgeUpdatePolicy: 'ask',
    autoStartTracker: true, startMinimized: false, autoStartBridge: false, stopBridgeWithTracker: true, uiLanguage: 'de', windowView: fresh || scenario === 'compact' ? 'compact' : 'full', onboarding: fresh ? '' : 'done',
    mediaDuck: { enabled: true, factor: 0.2 }, audioOutputDeviceId: '',
    radioHold: { enabled: false, bindings: [], resumeSeconds: 10, shortPressResumes: true, voiceMode: 'pause', voiceDimPercent: 20, musicMode: 'dim', musicDimPercent: 20, detection: { enabled: false, programs: [] } } },
  tracker: scenario === 'flying' ? live : scenario === 'error' ? { ...off, process: 'error', detail: 'Tracker-Engine konnte nicht gestartet werden.' } : { ...off },
  update: { phase: 'current', installedVersion: 'v666', message: 'Tracker v666 ist aktuell.' },
  desktopUpdate: { phase: 'current', supported: true, message: 'Die Tracker-App ist aktuell.' },
  homebaseAssets: pack('Homebase Assets', '0.6.27'), efbPackage: pack('EFB', '0.4.28'),
  bridge: { phase: 'ready', installed: false, integrationSupported: false, controlAvailable: false, updateAvailable: false, latestVersion: '1.4.0', runtime: {}, message: 'Bridge ist nicht installiert.' },
  autostart: { supported: true, enabled: false, closeOnExit: false, run: { phase: 'idle', results: {} }, simCandidates: null, entries: [{ id: 'tracker', kind: 'tracker', name: 'VFR Multitool Tracker', detail: 'Startet immer vor dem Sim', enabled: true, stage: 'start', delaySeconds: 3, closeWithSim: false }] },
  wiliFleet: { enabled: false, autoSync: false, phase: 'off', pending: [], aircraft: [] }
};
if (scenario === 'updates') {
  Object.assign(state.efbPackage, { updateAvailable: true, remoteVersion: '0.4.29', message: 'EFB 0.4.29 ist verfügbar.' });
  Object.assign(state.desktopUpdate, { phase: 'choice-required', version: '1.7.1', message: 'Desktop-App v1.7.1 ist verfügbar.' });
}
// The stub answers like a running tracker, so the sound page is usable.
const audio = { target: { mode: 'pc', name: 'PC' }, settings: { revision: 1, volume: 0.8, enabled: true, paxEnabled: true, effectsEnabled: true, readFreq: true, terrain: true, airspace: true, airspaceVertical: true, traffic: true, waypoint: true, audioStyle: 'intercom_noise', voicePack: '' }, warnings: { capabilities: { verticalAirspace: true, traffic: true } }, jobs: [] };
const media = { ok: true, source: 'Spotify.exe', players: [{ source: 'Spotify.exe', name: 'Spotify' }], title: 'Beispieltitel', artist: 'Beispiel', playing: false, controls: { playPause: true, next: true, previous: true }, volumeAvailable: true, volume: 0.6, duckEnabled: true, duckFactor: 0.2 };

function push() { for (const listener of listeners) listener(structuredClone(state)); }
function set(patch) { Object.assign(state.settings, patch); push(); return ok({ settings: structuredClone(state.settings) }); }
async function install(target, name) {
  Object.assign(target, { phase: 'working', busy: true, message: `${name} wird geladen …` }); push(); await wait(1500);
  Object.assign(target, { message: `${name} wird geprüft …` }); push(); await wait(1000);
  Object.assign(target, { phase: 'ready', busy: false, installed: true, installedComplete: true, integrationSupported: true, updateAvailable: false, installedVersion: target.remoteVersion || target.latestVersion, message: `${name} wurde installiert.` }); push();
  return { ok: true };
}
function remove(target, name) { Object.assign(target, { installed: false, installedComplete: false, installedVersion: '', message: `${name} ist nicht installiert.` }); push(); return ok(); }
async function start() {
  if (!state.settings.hasPin) return { ok: false, needsCredentials: true };
  state.tracker = { ...off, process: 'starting', detail: 'Tracker wird gestartet …' }; push(); await wait(900);
  state.tracker = { ...live, simulator: 'waiting', telemetry: 'link', detail: 'Warte auf den Simulator …' }; push(); await wait(3000);
  if (state.tracker.telemetry === 'link') { state.tracker = live; push(); }
  return { ok: true };
}
const nothing = () => ok();
const recheck = async (target) => { const before = target.phase; target.phase = 'checking'; push(); await wait(700); target.phase = before; push(); return { ok: true }; };

contextBridge.exposeInMainWorld('trackerDesktop', {
  getState: () => Promise.resolve(structuredClone(state)),
  onStateChanged: (callback) => { listeners.add(callback); return () => listeners.delete(callback); },
  audioRequest: (_kind, payload) => { if (payload?.action === 'settings_update') { Object.assign(audio.settings, payload.patch || payload.settings || {}); audio.settings.revision += 1; } return Promise.resolve({ ok: true, audio: structuredClone(audio), ...structuredClone(audio) }); },
  mediaRequest: () => Promise.resolve(structuredClone(media)),
  setAudioOutputDeviceId: (id) => set({ audioOutputDeviceId: id }),
  getRadioHold: () => Promise.resolve({ held: false, pressed: false, sources: [], input: { supported: true, devices: [], connected: true } }),
  resumeRadioHold: nothing, logRadioHold: nothing,
  learnRadioHoldButton: () => Promise.resolve({ ok: false, error: 'In der Vorschau nicht verfügbar.', settings: structuredClone(state.settings.radioHold) }),
  removeRadioHoldButton: () => ok({ settings: structuredClone(state.settings.radioHold) }),
  listRadioHoldAudio: nothing, addRadioHoldProgram: () => ok({ settings: structuredClone(state.settings.radioHold) }),
  onRadioHoldLevels: () => () => {}, onRadioHoldChanged: () => () => {},
  setRadioHold: (patch) => { Object.assign(state.settings.radioHold, patch); push(); return ok({ settings: structuredClone(state.settings.radioHold) }); },
  startTracker: start, stopTracker: () => { state.tracker = { ...off }; push(); return ok(); }, hardResetMission: () => ok({ message: 'Tracker-Mission wurde zurückgesetzt.' }),
  refreshBridge: () => recheck(state.bridge), installBridge: () => install(state.bridge, 'Bridge'), startBridge: nothing, stopBridge: nothing, showBridgeSettings: nothing,
  saveCredentials: async (pilotId, pin) => {
    await wait(700);
    if (!pilotId || !/^\d{4,8}$/.test(pin)) return { ok: false, message: 'Bitte Pilot-ID und eine PIN mit 4 bis 8 Ziffern eingeben.' };
    if (pin === '0000') return { ok: false, message: 'Der PIN für diese Pilot-ID ist falsch.' };
    Object.assign(state.settings, { pilotId, hasPin: true }); push(); return { ok: true, pilotId };
  },
  saveVoiceCredentials: async (provider, apiKey) => { await wait(400); if (!apiKey) return { ok: false, message: 'API-Key fehlt oder ist zu lang.' }; return set({ voiceProvider: provider, hasVoiceApiKey: true }); },
  clearVoiceCredentials: () => set({ hasVoiceApiKey: false }),
  setRuntimeChannel: (runtimeChannel) => set({ runtimeChannel }), setUpdatePolicy: (updatePolicy) => set({ updatePolicy }),
  setModuleUpdatePolicy: (module, policy) => set({ [`${module}UpdatePolicy`]: policy }), setStartupPreferences: (value) => set(value), setUiLanguage: (uiLanguage) => set({ uiLanguage }),
  setWindowView: async (windowView, remember = true) => { if (remember) state.settings.windowView = windowView; await ipcRenderer.invoke('preview:view', windowView); push(); return { ok: true }; },
  setOnboarding: (result) => set({ onboarding: result }),
  openHelpLink: (name) => ipcRenderer.invoke('preview:link', name, { channel: state.settings.runtimeChannel, language: state.settings.uiLanguage }),
  chooseDesktopUpdate: () => { state.desktopUpdate.phase = 'current'; push(); return ok(); }, checkDesktopUpdate: () => recheck(state.desktopUpdate), installDesktopUpdate: nothing,
  chooseUpdate: nothing, checkRuntimeUpdate: () => recheck(state.update),
  refreshHomebaseAssets: () => recheck(state.homebaseAssets), installHomebaseAssets: () => install(state.homebaseAssets, 'Homebase Assets'), uninstallHomebaseAssets: () => remove(state.homebaseAssets, 'Homebase Assets'),
  refreshEfbPackage: () => recheck(state.efbPackage), installEfbPackage: () => install(state.efbPackage, 'EFB'), uninstallEfbPackage: () => remove(state.efbPackage, 'EFB'),
  setAutostartOptions: (options) => { Object.assign(state.autostart, options); push(); return ok(); }, addAutostartFiles: () => ok({ added: 0, rejected: [] }), browseAutostartPrograms: () => ok({ added: 0, rejected: [] }),
  updateAutostartEntries: nothing, detectSimulators: () => { state.autostart.simCandidates = [{ key: 'store', label: 'MSFS 2024 (Microsoft Store)' }]; return ok({ candidates: state.autostart.simCandidates }); },
  chooseSimulator: () => { if (!state.autostart.entries.some((entry) => entry.kind === 'sim')) state.autostart.entries.push({ id: 'sim', kind: 'sim', name: 'MSFS 2024', detail: 'Microsoft Store', enabled: true, stage: 'start', delaySeconds: 0 }); push(); return ok(); },
  launchAutostart: start,
  setWiliFleetOptions: (options) => { Object.assign(state.wiliFleet, options, { phase: 'ready', crew: 'Beispiel', modFound: true }); push(); return ok(); }, syncWiliFleet: nothing, uploadWiliFleet: nothing, downloadWiliFleet: nothing, openWiliModPage: nothing, openWiliModFolder: nothing,
  openDataFolder: nothing, mapTileCacheStats: () => ok({ files: 0 }), clearMapTileCache: nothing, showAptTestLog: nothing, removeAllListeners: () => listeners.clear()
});
