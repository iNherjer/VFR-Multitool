// UI language (i18n-core.js + i18n-en.js). _dT: exact German sentence -> English,
// _dK: key with placeholders. German (default) shows the original text unchanged.
const _dT = text => (window.gaDesktopT ? window.gaDesktopT(text) : window.GAI18n ? window.GAI18n.phrase(text) : text);
const _dK = (key, german, vars) => (window.GAI18n ? window.GAI18n.t(key, vars, german)
  : String(german).replace(/\{([a-zA-Z0-9_]+)\}/g, (m, n) => (vars && Object.prototype.hasOwnProperty.call(vars, n) ? String(vars[n]) : m)));
const elements = {
  versionLine: document.getElementById('versionLine'),
  processBadge: document.getElementById('processBadge'),
  uiLanguageSwitch: document.getElementById('uiLanguageSwitch'),
  automaticUpdateBanner: document.getElementById('automaticUpdateBanner'),
  automaticUpdateBannerText: document.getElementById('automaticUpdateBannerText'),
  relayDot: document.getElementById('relayDot'),
  relayStatus: document.getElementById('relayStatus'),
  simDot: document.getElementById('simDot'),
  simStatus: document.getElementById('simStatus'),
  telemetryDot: document.getElementById('telemetryDot'),
  telemetryStatus: document.getElementById('telemetryStatus'),
  trackerModuleSummary: document.getElementById('trackerModuleSummary'),
  pilotIdInput: document.getElementById('pilotIdInput'),
  pinInput: document.getElementById('pinInput'),
  credentialsForm: document.getElementById('credentialsForm'),
  saveCredentialsButton: document.getElementById('saveCredentialsButton'),
  formMessage: document.getElementById('formMessage'),
  voiceCredentialsForm: document.getElementById('voiceCredentialsForm'),
  voiceProviderSelect: document.getElementById('voiceProviderSelect'),
  voiceApiKeyInput: document.getElementById('voiceApiKeyInput'),
  saveVoiceCredentialsButton: document.getElementById('saveVoiceCredentialsButton'),
  clearVoiceCredentialsButton: document.getElementById('clearVoiceCredentialsButton'),
  voiceFormMessage: document.getElementById('voiceFormMessage'),
  runtimeChannelSelect: document.getElementById('runtimeChannelSelect'),
  runtimeChannelMessage: document.getElementById('runtimeChannelMessage'),
  hardMissionResetButton: document.getElementById('hardMissionResetButton'),
  hardMissionResetMessage: document.getElementById('hardMissionResetMessage'),
  trackerAutoUpdateCheckbox: document.getElementById('trackerAutoUpdateCheckbox'),
  desktopAutoUpdateCheckbox: document.getElementById('desktopAutoUpdateCheckbox'),
  desktopModuleSummary: document.getElementById('desktopModuleSummary'),
  desktopUpdateBadge: document.getElementById('desktopUpdateBadge'),
  desktopUpdateVersion: document.getElementById('desktopUpdateVersion'),
  desktopUpdateMessage: document.getElementById('desktopUpdateMessage'),
  desktopUpdateProgressWrap: document.getElementById('desktopUpdateProgressWrap'),
  desktopUpdateProgress: document.getElementById('desktopUpdateProgress'),
  checkDesktopUpdateButton: document.getElementById('checkDesktopUpdateButton'),
  installDesktopUpdateButton: document.getElementById('installDesktopUpdateButton'),
  updateBadge: document.getElementById('updateBadge'),
  updateMessage: document.getElementById('updateMessage'),
  updateProgressWrap: document.getElementById('updateProgressWrap'),
  updateProgress: document.getElementById('updateProgress'),
  checkRuntimeButton: document.getElementById('checkRuntimeButton'),
  assetModuleSummary: document.getElementById('assetModuleSummary'),
  assetBadge: document.getElementById('assetBadge'),
  assetMessage: document.getElementById('assetMessage'),
  assetPath: document.getElementById('assetPath'),
  homebaseAutoUpdateCheckbox: document.getElementById('homebaseAutoUpdateCheckbox'),
  assetPrimaryButton: document.getElementById('assetPrimaryButton'),
  assetRepairButton: document.getElementById('assetRepairButton'),
  assetUninstallButton: document.getElementById('assetUninstallButton'),
  assetRefreshButton: document.getElementById('assetRefreshButton'),
  efbModuleSummary: document.getElementById('efbModuleSummary'),
  efbChannelLabel: document.getElementById('efbChannelLabel'),
  efbBadge: document.getElementById('efbBadge'),
  efbMessage: document.getElementById('efbMessage'),
  efbVersion: document.getElementById('efbVersion'),
  efbPath: document.getElementById('efbPath'),
  efbAutoUpdateCheckbox: document.getElementById('efbAutoUpdateCheckbox'),
  efbPrimaryButton: document.getElementById('efbPrimaryButton'),
  efbRepairButton: document.getElementById('efbRepairButton'),
  efbUninstallButton: document.getElementById('efbUninstallButton'),
  efbRefreshButton: document.getElementById('efbRefreshButton'),
  bridgeModuleSummary: document.getElementById('bridgeModuleSummary'),
  bridgeBadge: document.getElementById('bridgeBadge'),
  bridgeMessage: document.getElementById('bridgeMessage'),
  bridgeVersion: document.getElementById('bridgeVersion'),
  bridgeProcessStatus: document.getElementById('bridgeProcessStatus'),
  bridgeSimStatus: document.getElementById('bridgeSimStatus'),
  bridgeUdpStatus: document.getElementById('bridgeUdpStatus'),
  bridgeProgressWrap: document.getElementById('bridgeProgressWrap'),
  bridgeProgress: document.getElementById('bridgeProgress'),
  bridgeAutoUpdateCheckbox: document.getElementById('bridgeAutoUpdateCheckbox'),
  bridgeInstallButton: document.getElementById('bridgeInstallButton'),
  bridgeStartButton: document.getElementById('bridgeStartButton'),
  bridgeSettingsButton: document.getElementById('bridgeSettingsButton'),
  bridgeRefreshButton: document.getElementById('bridgeRefreshButton'),
  autoStartTrackerCheckbox: document.getElementById('autoStartTrackerCheckbox'),
  startMinimizedCheckbox: document.getElementById('startMinimizedCheckbox'),
  autoStartBridgeCheckbox: document.getElementById('autoStartBridgeCheckbox'),
  stopBridgeWithTrackerCheckbox: document.getElementById('stopBridgeWithTrackerCheckbox'),
  autostartLaunchButton: document.getElementById('autostartLaunchButton'),
  autostartLaunchMessage: document.getElementById('autostartLaunchMessage'),
  autostartModuleSummary: document.getElementById('autostartModuleSummary'),
  autostartBadge: document.getElementById('autostartBadge'),
  autostartEnabledCheckbox: document.getElementById('autostartEnabledCheckbox'),
  autostartCloseOnExitCheckbox: document.getElementById('autostartCloseOnExitCheckbox'),
  autostartSimMessage: document.getElementById('autostartSimMessage'),
  autostartSimChoices: document.getElementById('autostartSimChoices'),
  autostartDetectSimButton: document.getElementById('autostartDetectSimButton'),
  autostartDropZone: document.getElementById('autostartDropZone'),
  autostartImportButton: document.getElementById('autostartImportButton'),
  autostartList: document.getElementById('autostartList'),
  autostartWaitList: document.getElementById('autostartWaitList'),
  autostartDivider: document.getElementById('autostartDivider'),
  autostartListMessage: document.getElementById('autostartListMessage'),
  wiliModuleSummary: document.getElementById('wiliModuleSummary'),
  wiliBadge: document.getElementById('wiliBadge'),
  wiliModPageButton: document.getElementById('wiliModPageButton'),
  wiliModFolderButton: document.getElementById('wiliModFolderButton'),
  wiliEnabledCheckbox: document.getElementById('wiliEnabledCheckbox'),
  wiliAutoSyncCheckbox: document.getElementById('wiliAutoSyncCheckbox'),
  wiliStatusGroup: document.getElementById('wiliStatusGroup'),
  wiliMessage: document.getElementById('wiliMessage'),
  wiliPath: document.getElementById('wiliPath'),
  wiliTimes: document.getElementById('wiliTimes'),
  wiliPending: document.getElementById('wiliPending'),
  wiliPendingTitle: document.getElementById('wiliPendingTitle'),
  wiliPendingList: document.getElementById('wiliPendingList'),
  wiliSyncButton: document.getElementById('wiliSyncButton'),
  wiliUploadButton: document.getElementById('wiliUploadButton'),
  wiliDownloadButton: document.getElementById('wiliDownloadButton'),
  wiliFleetGroup: document.getElementById('wiliFleetGroup'),
  wiliFleetList: document.getElementById('wiliFleetList'),
  startButton: document.getElementById('startButton'),
  stopButton: document.getElementById('stopButton'),
  aptTestLogButton: document.getElementById('aptTestLogButton'),
  openFolderButton: document.getElementById('openFolderButton'),
  clearMapTileCacheButton: document.getElementById('clearMapTileCacheButton'),
  mapTileCacheMessage: document.getElementById('mapTileCacheMessage'),
  detailStatus: document.getElementById('detailStatus'),
  logOutput: document.getElementById('logOutput'),
  updateDialog: document.getElementById('updateDialog'),
  updateDialogTitle: document.getElementById('updateDialogTitle'),
  updateDialogMessage: document.getElementById('updateDialogMessage'),
  desktopInstallDialog: document.getElementById('desktopInstallDialog'),
  desktopInstallDialogTitle: document.getElementById('desktopInstallDialogTitle'),
  confirmDesktopInstallButton: document.getElementById('confirmDesktopInstallButton')
};

const labels = {
  process: { stopped: 'Bereit', starting: 'Startet', running: 'Aktiv', stopping: 'Stoppt', error: 'Fehler' },
  relay: { waiting: 'Wartet', connecting: 'Verbindet …', connected: 'Verbunden' },
  simulator: { waiting: 'Nicht verbunden', connected: 'Verbunden' },
  telemetry: { off: 'OFF', link: 'LINK', hibernate: 'HIB', live: 'LIVE' }
};

function relayStatusLabel(tracker = {}) {
  const cloudflare = tracker.relayCloudflare === 'connected';
  const render = tracker.relayRender === 'connected';
  if (cloudflare && render) return 'C+R';
  if (cloudflare) return 'C';
  if (render) return 'R';
  return labels.relay[tracker.relay] || 'Wartet';
}

const updateModules = {
  desktop: {
    title: (version) => _dK('desk.r.appUpdateTitle', 'Tracker-App v{version} verfügbar', { version: version || '' }).trim(),
    message: 'Wie möchtest du dieses und künftige Updates der Desktop-App behandeln? Die Installation erfolgt nach einem kontrollierten Neustart.'
  },
  tracker: {
    title: (version) => _dK('desk.r.trackerUpdateTitle', 'Tracker-Update {version} verfügbar', { version: version || '' }).trim(),
    message: 'Wie möchtest du dieses und künftige Tracker-Updates behandeln?'
  },
  homebase: {
    title: (version) => _dK('desk.r.homebaseUpdateTitle', 'Homebase Assets {version} verfügbar', { version: version || '' }).trim(),
    message: 'Das vorhandene Asset Pack kann aktualisiert werden. MSFS muss für die Installation geschlossen sein.'
  },
  efb: {
    title: (version) => _dK('desk.r.efbUpdateTitle', 'EFB-Update {version} verfügbar', { version: version || '' }).trim(),
    message: 'Die vorhandene EFB-App kann aus dem gewählten Tracker-Kanal aktualisiert werden. MSFS muss geschlossen sein.'
  },
  bridge: {
    title: (version) => _dK('desk.r.bridgeUpdateTitle', 'Bridge-Update {version} verfügbar', { version: version || '' }).trim(),
    message: 'Der verifizierte Bridge-Installer kann geladen werden. Die Windows-Installation wird anschließend sichtbar bestätigt.'
  }
};

let latestState = null;
let activeUpdateDialog = null;
let channelChangePending = false;
let hardMissionResetPending = false;
let dismissedDesktopInstallVersion = '';
const dismissedUpdates = new Set();

function setClass(element, baseClass, state) {
  element.className = `${baseClass} ${state || 'waiting'}`;
}

function setChecked(element, checked) {
  if (document.activeElement !== element) element.checked = checked;
}

function modulePolicy(settings, module) {
  const key = module === 'tracker' ? 'updatePolicy' : `${module}UpdatePolicy`;
  return settings?.[key] === 'automatic' ? 'automatic' : 'ask';
}

function renderLogs(logs) {
  if (!Array.isArray(logs) || !logs.length) {
    elements.logOutput.textContent = _dT('Noch keine Tracker-Ereignisse.');
    return;
  }
  elements.logOutput.textContent = _dT(logs.slice(-90).map((entry) => {
    const time = new Date(entry.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return `${time}  ${entry.line}`;
  }).join('\n'));
  elements.logOutput.scrollTop = elements.logOutput.scrollHeight;
}

function renderDesktopUpdate(update = {}, appVersion = '') {
  const phase = String(update.phase || 'idle');
  elements.desktopUpdateVersion.textContent = (_dK('desk.r.installedDesktop', 'Installiert: Desktop v{version}', { version: appVersion || '–' }) + (update.version ? _dK('desk.r.availableVersion', ' · Verfügbar: v{version}', { version: update.version }) : ''));
  elements.desktopUpdateMessage.textContent = _dT(update.message || 'App-Updateprüfung wird vorbereitet.');
  elements.desktopUpdateProgressWrap.hidden = phase !== 'downloading';
  elements.desktopUpdateProgress.style.width = `${Math.max(0, Math.min(100, Number(update.percent) || 0))}%`;
  elements.checkDesktopUpdateButton.disabled = update.supported !== true || ['checking', 'downloading', 'ready', 'installing'].includes(phase);
  elements.installDesktopUpdateButton.hidden = phase !== 'ready';
  elements.installDesktopUpdateButton.disabled = phase !== 'ready';

  elements.desktopModuleSummary.textContent = (`Desktop v${appVersion || '–'}` + (update.version && update.version !== appVersion ? _dK('desk.r.versionAvailable', ' · v{version} verfügbar', { version: update.version }) : ''));
  elements.desktopUpdateBadge.textContent = _dT({
    idle: 'Bereit', checking: 'Prüft', current: 'Aktuell', 'choice-required': 'Update',
    downloading: 'Download', ready: 'Neustart', installing: 'Installiert', error: 'Fehler',
    deferred: 'Später', unsupported: 'Manuell'
  }[phase] || 'Update');
  setClass(elements.desktopUpdateBadge, 'mini-badge', phase);
}

function renderUpdate(update = {}, runtimeChannel = 'stable') {
  const phase = String(update.phase || 'idle');
  elements.updateBadge.textContent = _dT({
    development: 'Entwicklung', idle: 'Bereit', checking: 'Prüft', current: 'Aktuell',
    'choice-required': 'Update', downloading: 'Download', ready: 'Installiert', deferred: 'Später', error: 'Fehler'
  }[phase] || 'Update');
  setClass(elements.updateBadge, 'mini-badge', phase);
  elements.updateMessage.textContent = _dT(update.message || '');
  elements.updateProgressWrap.hidden = phase !== 'downloading';
  elements.updateProgress.style.width = `${Math.max(0, Math.min(100, Number(update.percent) || 0))}%`;
  elements.checkRuntimeButton.disabled = ['checking', 'downloading', 'choice-required', 'development'].includes(phase);
  elements.runtimeChannelSelect.disabled = channelChangePending || ['checking', 'downloading', 'choice-required'].includes(phase);
  const installedVersion = _dT(update.installedVersion || update.version || 'nicht installiert');
  elements.trackerModuleSummary.textContent = _dT(`Engine ${installedVersion} · ${runtimeChannel === 'alpha' ? 'Alpha' : 'Stable'}`);
}

function renderHomebaseAssets(assets = {}) {
  const phase = String(assets.phase || 'idle');
  const installed = assets.installed === true;
  const complete = assets.installedComplete === true;
  const busy = assets.busy === true || ['checking', 'working'].includes(phase);
  elements.assetBadge.textContent = _dT({
    idle: 'Prüfung', checking: 'Prüft', working: 'Update',
    ready: complete ? (assets.updateAvailable ? 'Update' : 'Installiert') : (installed ? 'Reparatur' : 'Optional'), error: 'Fehler'
  }[phase] || 'Status');
  setClass(elements.assetBadge, 'mini-badge', phase === 'ready' && complete && !assets.updateAvailable ? 'current' : phase);
  elements.assetMessage.textContent = _dT(assets.message || 'Homebase-Assetstatus wird geprüft.');
  elements.assetPath.textContent = _dT(assets.communityPath ? `Community: ${assets.communityPath}` : '');
  elements.assetModuleSummary.textContent = _dT(installed
    ? (_dK('desk.r.installedVersion', 'Installiert {version}', { version: assets.installedVersion || '' }) + (assets.updateAvailable && assets.remoteVersion ? _dK('desk.r.remoteAvailable', ' · {version} verfügbar', { version: assets.remoteVersion }) : '')).trim()
    : 'Nicht installiert · optional');
  elements.assetPrimaryButton.textContent = _dT(!installed
    ? 'Installieren'
    : (assets.updateAvailable ? _dK('desk.r.updateTo', 'Auf {version} aktualisieren', { version: assets.remoteVersion || _dT('neue Version') }) : 'Installiert'));
  elements.assetPrimaryButton.disabled = busy || (complete && !assets.updateAvailable);
  elements.assetRepairButton.disabled = busy || !installed;
  elements.assetUninstallButton.disabled = busy || !installed;
  elements.assetRefreshButton.disabled = busy;
}

function renderEfbPackage(efb = {}, runtimeChannel = 'stable') {
  const phase = String(efb.phase || 'idle');
  const installed = efb.installed === true;
  const complete = efb.installedComplete === true;
  const remoteAvailable = efb.remoteAvailable === true;
  const busy = efb.busy === true || ['checking', 'working'].includes(phase);
  elements.efbChannelLabel.textContent = _dT(runtimeChannel.toUpperCase());
  elements.efbBadge.textContent = _dT({
    idle: 'Prüfung', checking: 'Prüft', working: 'Update',
    ready: complete ? (efb.updateAvailable ? 'Update' : 'Installiert') : (installed ? 'Reparatur' : (remoteAvailable ? 'Optional' : 'Vorbereitung')),
    error: 'Fehler'
  }[phase] || 'Status');
  setClass(elements.efbBadge, 'mini-badge', phase === 'ready' && complete && !efb.updateAvailable ? 'current' : phase);
  elements.efbMessage.textContent = _dT(efb.message || 'EFB-Paketstatus wird geprüft.');
  const versions = [];
  if (efb.installedVersion) versions.push(`Installiert: ${efb.installedVersion}`);
  if (efb.remoteVersion) versions.push(`Verfügbar: ${efb.remoteVersion}`);
  elements.efbVersion.textContent = _dT(versions.join(' · '));
  elements.efbPath.textContent = _dT(efb.communityPath ? `Community: ${efb.communityPath}` : '');
  elements.efbModuleSummary.textContent = _dT(installed
    ? (_dK('desk.r.installedVersion', 'Installiert {version}', { version: efb.installedVersion || '' }) + (efb.updateAvailable && efb.remoteVersion ? _dK('desk.r.remoteAvailable', ' · {version} verfügbar', { version: efb.remoteVersion }) : '')).trim()
    : _dK('desk.r.notInstalledChannel', 'Nicht installiert · {channel}', { channel: runtimeChannel === 'alpha' ? 'Alpha' : 'Stable' }));
  elements.efbPrimaryButton.textContent = _dT(!installed
    ? 'Installieren'
    : (efb.updateAvailable ? _dK('desk.r.updateTo', 'Auf {version} aktualisieren', { version: efb.remoteVersion || _dT('neue Version') }) : 'Installiert'));
  elements.efbPrimaryButton.disabled = busy || !remoteAvailable || (complete && !efb.updateAvailable);
  elements.efbRepairButton.disabled = busy || !installed || !remoteAvailable;
  elements.efbUninstallButton.disabled = busy || !installed;
  elements.efbRefreshButton.disabled = busy;
}

function renderBridge(bridge = {}) {
  const phase = String(bridge.phase || 'idle');
  const installed = bridge.installed === true;
  const supported = bridge.integrationSupported === true;
  const controlled = bridge.controlAvailable === true;
  const runtime = bridge.runtime || {};
  const running = controlled && runtime.process === 'running';
  const busy = ['checking', 'downloading', 'starting', 'installer-launched'].includes(phase);
  let badge = 'Optional';
  let badgeClass = 'idle';
  if (phase === 'error') {
    badge = 'Fehler'; badgeClass = 'error';
  } else if (phase === 'installer-launched') {
    badge = 'Installer offen'; badgeClass = 'choice-required';
  } else if (busy) {
    badge = phase === 'downloading' ? 'Download' : (phase === 'starting' ? 'Startet' : 'Prüft'); badgeClass = phase;
  } else if (!installed) {
    badge = 'Optional';
  } else if (bridge.updateAvailable || !supported) {
    badge = 'Update'; badgeClass = 'choice-required';
  } else if (running) {
    badge = 'Aktiv'; badgeClass = 'current';
  } else {
    badge = controlled ? 'Bereit' : 'Installiert'; badgeClass = controlled ? 'current' : 'idle';
  }
  elements.bridgeBadge.textContent = _dT(badge);
  setClass(elements.bridgeBadge, 'mini-badge', badgeClass);
  elements.bridgeMessage.textContent = _dT(bridge.message || 'Bridge-Status wird geprüft.');
  const versionParts = [];
  if (bridge.installedVersion) versionParts.push(`Installiert: v${bridge.installedVersion}`);
  if (bridge.updateAvailable && bridge.latestVersion) versionParts.push(_dK('desk.r.availableV', 'Verfügbar: v{version}', { version: bridge.latestVersion }));
  if (controlled) versionParts.push(_dT(bridge.owner === 'tracker' ? 'Tracker-Hintergrundmodus' : 'Eigenständig geöffnet'));
  elements.bridgeVersion.textContent = _dT(versionParts.join(' · '));
  elements.bridgeModuleSummary.textContent = _dT(installed
    ? (_dT('Installiert') + (bridge.installedVersion ? ` v${bridge.installedVersion}` : '') + (bridge.updateAvailable && bridge.latestVersion ? _dK('desk.r.versionAvailable', ' · v{version} verfügbar', { version: bridge.latestVersion }) : ''))
    : 'Nicht installiert · optional');
  elements.bridgeProcessStatus.textContent = _dT(running ? 'Aktiv' : (controlled ? 'Bereit' : 'Nicht gestartet'));
  elements.bridgeSimStatus.textContent = _dT(runtime.simulator === 'connected' ? 'Verbunden' : (runtime.simulator === 'connecting' ? 'Verbindet …' : 'Nicht verbunden'));
  elements.bridgeUdpStatus.textContent = (runtime.udp === 'active' ? _dK('desk.r.packets', '{count} Pakete', { count: Number(runtime.packets) || 0 }) : _dT('Inaktiv'));
  elements.bridgeProgressWrap.hidden = phase !== 'downloading';
  elements.bridgeProgress.style.width = `${Math.max(0, Math.min(100, Number(bridge.percent) || 0))}%`;
  elements.bridgeInstallButton.textContent = _dT(!installed
    ? 'Bridge installieren'
    : (!supported ? 'Bridge für Tracker aktualisieren' : (bridge.updateAvailable ? _dK('desk.r.updateToV', 'Auf v{version} aktualisieren', { version: bridge.latestVersion }) : (bridge.latestVersion ? 'Bridge ist aktuell' : 'Bridge installiert'))));
  elements.bridgeInstallButton.disabled = busy || (installed && supported && !bridge.updateAvailable);
  elements.bridgeStartButton.textContent = _dT(running ? 'Bridge stoppen' : 'Bridge starten');
  elements.bridgeStartButton.disabled = busy || !installed || !supported;
  elements.bridgeSettingsButton.disabled = busy || (!installed && !controlled);
  elements.bridgeRefreshButton.disabled = busy;
}

function renderAutomaticUpdateBanner(state, settings) {
  const active = [];
  const desktopUpdate = state?.desktopUpdate || {};
  if (modulePolicy(settings, 'desktop') === 'automatic' && desktopUpdate.phase === 'downloading') active.push('Tracker-App');
  const trackerUpdate = state?.update || {};
  if (modulePolicy(settings, 'tracker') === 'automatic' && trackerUpdate.phase === 'downloading' && trackerUpdate.installedVersion) active.push('Tracker');
  const homebase = state?.homebaseAssets || {};
  if (modulePolicy(settings, 'homebase') === 'automatic' && homebase.installed && homebase.updateAvailable && homebase.phase === 'working') active.push('Homebase Assets');
  const efb = state?.efbPackage || {};
  if (modulePolicy(settings, 'efb') === 'automatic' && efb.installed && efb.updateAvailable && efb.phase === 'working') active.push('EFB');
  const bridge = state?.bridge || {};
  if (modulePolicy(settings, 'bridge') === 'automatic' && bridge.installed && bridge.updateAvailable && ['checking', 'downloading'].includes(bridge.phase)) active.push('Bridge');
  elements.automaticUpdateBanner.hidden = active.length === 0;
  if (active.length) {
    elements.automaticUpdateBannerText.textContent = _dT(active.length === 1
      ? _dK('desk.r.autoUpdatingOne', '{module} wird gerade automatisch aktualisiert …', { module: active[0] })
      : _dK('desk.r.autoUpdatingMany', '{modules} werden gerade automatisch aktualisiert …', { modules: active.join(_dT(' und ')) }));
  }
}

function pendingUpdate(state) {
  const settings = state?.settings || {};
  const update = state?.update || {};
  const desktopUpdate = state?.desktopUpdate || {};
  const candidates = [];
  if (modulePolicy(settings, 'desktop') === 'ask' && desktopUpdate.phase === 'choice-required') {
    candidates.push({ module: 'desktop', version: desktopUpdate.version || '', key: `desktop:${desktopUpdate.version || 'unknown'}` });
  }
  if (modulePolicy(settings, 'tracker') === 'ask' && update.phase === 'choice-required') {
    candidates.push({ module: 'tracker', version: update.version || '', key: `tracker:${update.version || 'unknown'}` });
  }
  const managed = [
    { module: 'homebase', state: state?.homebaseAssets, version: state?.homebaseAssets?.remoteVersion },
    { module: 'efb', state: state?.efbPackage, version: state?.efbPackage?.remoteVersion },
    { module: 'bridge', state: state?.bridge, version: state?.bridge?.latestVersion ? `v${state.bridge.latestVersion}` : '' }
  ];
  for (const candidate of managed) {
    if (modulePolicy(settings, candidate.module) !== 'ask') continue;
    if (candidate.state?.installed !== true || candidate.state?.updateAvailable !== true || candidate.state?.phase !== 'ready') continue;
    candidates.push({ module: candidate.module, version: candidate.version || '', key: `${candidate.module}:${candidate.version || 'unknown'}` });
  }
  return candidates.find((candidate) => !dismissedUpdates.has(candidate.key)) || null;
}

function closeUpdateDialog() {
  activeUpdateDialog = null;
  if (elements.updateDialog.open) elements.updateDialog.close();
}

function renderUpdateDialog(state) {
  const pending = pendingUpdate(state);
  if (activeUpdateDialog && activeUpdateDialog.key !== pending?.key) closeUpdateDialog();
  if (!pending || activeUpdateDialog) return;
  activeUpdateDialog = pending;
  const definition = updateModules[pending.module];
  elements.updateDialogTitle.textContent = _dT(definition.title(pending.version));
  elements.updateDialogMessage.textContent = _dT(definition.message);
  elements.updateDialog.showModal();
}

function renderDesktopInstallDialog(state) {
  const update = state?.desktopUpdate || {};
  const version = String(update.version || '');
  if (update.phase !== 'ready') {
    if (elements.desktopInstallDialog.open) elements.desktopInstallDialog.close();
    if (version !== dismissedDesktopInstallVersion) dismissedDesktopInstallVersion = '';
    return;
  }
  if (elements.updateDialog.open || elements.desktopInstallDialog.open || dismissedDesktopInstallVersion === version) return;
  elements.desktopInstallDialogTitle.textContent = _dK('desk.r.installApp', 'Tracker-App v{version} installieren', { version: version || '–' });
  elements.desktopInstallDialog.showModal();
}

const AUTOSTART_DELAYS = [0, 2, 3, 5, 10, 15, 20, 30, 45, 60, 90, 120];
const autostartResultLabels = { started: 'Gestartet', running: 'Läuft', skipped: 'Lief bereits', failed: 'Fehler', closed: 'Beendet', ended: 'Beendet' };
let autostartEntries = [];
let autostartListSignature = '';
let autostartDragId = '';
let autostartRenderDeferred = false;
let autostartMenuId = '';
let autostartLaunchPending = false;
let autostartDetectPending = false;

function autostartPayload(entries) {
  return entries.map((entry) => ({ id: entry.id, enabled: entry.enabled, admin: entry.admin, args: entry.args, minimized: entry.minimized, stage: entry.stage, delaySeconds: entry.delaySeconds, closeWithSim: entry.closeWithSim }));
}

function saveAutostartEntries(entries) {
  autostartEntries = entries;
  autostartListSignature = '';
  return window.trackerDesktop.updateAutostartEntries(autostartPayload(entries));
}

function autostartStage(entry) {
  return entry.stage === 'simconnect' ? 'simconnect' : 'start';
}

// Sim und Tracker bleiben immer in der oberen Startliste (vor SimConnect).
function autostartStartOnly(entry) {
  return entry?.kind === 'sim' || entry?.kind === 'tracker';
}

// Verschiebt einen Eintrag vor targetId bzw. ans Ende der Zielliste.
function moveAutostartEntryTo(id, targetId, stage) {
  const moved = autostartEntries.find((entry) => entry.id === id);
  if (!moved || id === targetId || (autostartStartOnly(moved) && stage === 'simconnect')) return;
  const next = autostartEntries.filter((entry) => entry.id !== id);
  const updated = { ...moved, stage };
  let index = targetId ? next.findIndex((entry) => entry.id === targetId) : -1;
  if (index < 0) {
    const lastInStage = next.map(autostartStage).lastIndexOf(stage);
    index = lastInStage + 1 || next.length;
  }
  next.splice(index, 0, updated);
  void saveAutostartEntries(next);
}

function moveAutostartWithin(id, delta) {
  const entry = autostartEntries.find((item) => item.id === id);
  if (!entry) return;
  const group = autostartEntries.filter((item) => autostartStage(item) === autostartStage(entry));
  const position = group.indexOf(entry) + delta;
  if (position < 0 || position >= group.length) return;
  const next = autostartEntries.slice();
  const a = next.indexOf(entry);
  const b = next.indexOf(group[position]);
  [next[a], next[b]] = [next[b], next[a]];
  void saveAutostartEntries(next);
}

function autostartItems() {
  return [...elements.autostartList.children, ...elements.autostartWaitList.children];
}

function setupAutostartListDrop(list, stage, targetId = () => null) {
  list.addEventListener('dragover', (event) => {
    if (!autostartDragId) return;
    const moved = autostartEntries.find((entry) => entry.id === autostartDragId);
    if (autostartStartOnly(moved) && stage === 'simconnect') return;
    event.preventDefault();
    list.classList.add('drop-target');
  });
  list.addEventListener('dragleave', (event) => {
    if (!list.contains(event.relatedTarget)) list.classList.remove('drop-target');
  });
  list.addEventListener('drop', (event) => {
    list.classList.remove('drop-target');
    if (!autostartDragId) return;
    event.preventDefault();
    moveAutostartEntryTo(autostartDragId, targetId(), stage);
  });
}

function patchAutostartEntry(id, patch) {
  void saveAutostartEntries(autostartEntries.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)));
}

function autostartOption(labelText, control) {
  const label = document.createElement('label');
  label.append(control, document.createTextNode(labelText));
  return label;
}

// Kontextmenue hinter dem Drei-Punkte-Kreis: seltene Einstellungen eines Eintrags.
function autostartMenu(entry) {
  if (entry.kind !== 'program' && !entry.argsSupported) return null;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'autostart-more';
  button.textContent = _dT('⋯');
  button.title = _dT('Weitere Einstellungen');
  button.setAttribute('aria-label', _dK('desk.r.moreSettingsFor', 'Weitere Einstellungen für {name}', { name: entry.name }));
  button.setAttribute('aria-haspopup', 'true');
  const panel = document.createElement('div');
  panel.className = 'autostart-menu';
  panel.hidden = autostartMenuId !== entry.id;
  button.setAttribute('aria-expanded', String(!panel.hidden));
  if (entry.kind === 'program') {
    const admin = document.createElement('input');
    admin.type = 'checkbox';
    admin.checked = entry.admin;
    admin.addEventListener('change', () => patchAutostartEntry(entry.id, { admin: admin.checked }));
    panel.append(autostartOption(_dT('Als Admin starten'), admin));
    const minimized = document.createElement('input');
    minimized.type = 'checkbox';
    minimized.checked = entry.minimized === true;
    minimized.addEventListener('change', () => patchAutostartEntry(entry.id, { minimized: minimized.checked }));
    panel.append(autostartOption(_dT('Minimiert starten'), minimized));
  }
  if (entry.argsSupported) {
    const label = document.createElement('label');
    label.className = 'autostart-menu-field';
    const caption = document.createElement('span');
    caption.textContent = _dT('Startargumente');
    const args = document.createElement('input');
    args.type = 'text';
    args.value = entry.args || '';
    args.placeholder = entry.kind === 'sim' ? 'z. B. -FastLaunch' : 'optional';
    args.spellcheck = false;
    args.addEventListener('change', () => patchAutostartEntry(entry.id, { args: args.value.trim() }));
    args.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') args.blur();
      if (event.key === 'Escape') closeAutostartMenu();
    });
    label.append(caption, args);
    panel.append(label);
  }
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    if (autostartMenuId === entry.id) closeAutostartMenu();
    else openAutostartMenu(entry.id);
  });
  panel.addEventListener('click', (event) => event.stopPropagation());
  return { button, panel };
}

function syncAutostartMenus() {
  for (const item of autostartItems()) {
    const open = item.dataset.id === autostartMenuId;
    const panel = item.querySelector('.autostart-menu');
    if (panel) panel.hidden = !open;
    item.classList.toggle('menu-open', open);
    item.querySelector('.autostart-more')?.setAttribute('aria-expanded', String(open));
  }
}

function openAutostartMenu(id) {
  autostartMenuId = id;
  syncAutostartMenus();
  autostartItems().find((item) => item.dataset.id === id)?.querySelector('.autostart-menu input[type="text"]')?.focus();
}

function closeAutostartMenu() {
  if (!autostartMenuId) return;
  autostartMenuId = '';
  syncAutostartMenus();
}

document.addEventListener('click', closeAutostartMenu);
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeAutostartMenu(); });

function autostartItem(entry, index, run, group, numberOffset = 0) {
  const item = document.createElement('li');
  item.className = 'autostart-item';
  if (entry.kind === 'sim') item.classList.add('is-sim');
  if (entry.kind === 'tracker') item.classList.add('is-tracker');
  if (!entry.enabled) item.classList.add('disabled');
  if (run.phase === 'running' && run.currentId === entry.id) item.classList.add('current');
  if (autostartMenuId === entry.id) item.classList.add('menu-open');
  item.dataset.id = entry.id;
  // Der ganze Eintrag ist ziehbar; Schalter, Felder und Pfeile behalten ihre Bedienung.
  item.draggable = true;
  item.title = _dT('Ziehen zum Sortieren');
  let pressTarget = null;
  item.addEventListener('mousedown', (event) => { pressTarget = event.target; });

  const handle = document.createElement('span');
  handle.className = 'autostart-handle';
  const up = document.createElement('button');
  up.type = 'button';
  up.textContent = _dT('▲');
  up.setAttribute('aria-label', _dK('desk.r.moveUp', '{name} nach oben', { name: entry.name }));
  up.disabled = index === 0;
  up.addEventListener('click', () => moveAutostartWithin(entry.id, -1));
  const grip = document.createElement('span');
  grip.textContent = _dT(String(numberOffset + index + 1));
  const down = document.createElement('button');
  down.type = 'button';
  down.textContent = _dT('▼');
  down.setAttribute('aria-label', _dK('desk.r.moveDown', '{name} nach unten', { name: entry.name }));
  down.disabled = index === group.length - 1;
  down.addEventListener('click', () => moveAutostartWithin(entry.id, 1));
  handle.append(up, grip, down);
  item.addEventListener('dragstart', (event) => {
    if (pressTarget?.closest?.('input, select, button, textarea, .autostart-menu')) {
      event.preventDefault();
      return;
    }
    autostartDragId = entry.id;
    item.classList.add('dragging');
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', entry.id);
  });
  item.addEventListener('dragend', () => {
    autostartDragId = '';
    item.classList.remove('dragging');
    if (autostartRenderDeferred) renderAutostart(latestState?.autostart);
  });
  item.addEventListener('dragover', (event) => {
    if (!autostartDragId) return;
    const moved = autostartEntries.find((other) => other.id === autostartDragId);
    if (autostartStartOnly(moved) && autostartStage(entry) === 'simconnect') return;
    event.preventDefault();
    item.classList.add('drop-target');
  });
  item.addEventListener('dragleave', (event) => {
    if (!item.contains(event.relatedTarget)) item.classList.remove('drop-target');
  });
  item.addEventListener('drop', (event) => {
    if (!autostartDragId) return;
    event.preventDefault();
    event.stopPropagation();
    item.classList.remove('drop-target');
    item.parentElement?.classList.remove('drop-target');
    moveAutostartEntryTo(autostartDragId, entry.id, autostartStage(entry));
  });

  const icon = document.createElement('span');
  icon.className = 'autostart-icon';
  if (entry.icon) {
    const image = document.createElement('img');
    image.src = entry.icon;
    image.alt = '';
    icon.append(image);
  } else {
    if (entry.kind === 'sim') {
      icon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';
    } else if (entry.kind === 'tracker') {
      icon.textContent = _dT('TRK');
    } else {
      icon.textContent = _dT('EXE');
    }
  }

  const body = document.createElement('div');
  body.className = 'autostart-body';
  const name = document.createElement('div');
  name.className = 'autostart-name';
  const nameText = document.createElement('span');
  nameText.textContent = _dT(entry.name);
  name.append(nameText);
  if (entry.kind === 'sim' || entry.kind === 'tracker') {
    const tag = document.createElement('span');
    tag.className = 'autostart-sim-tag';
    tag.textContent = _dT(entry.kind === 'sim' ? 'Simulator' : 'Tracker');
    name.append(tag);
  }
  const result = run.results?.[entry.id];
  if (result) {
    const badge = document.createElement('span');
    badge.className = `mini-badge ${result === 'failed' ? 'error' : (['started', 'running'].includes(result) ? 'current' : '')}`.trim();
    badge.textContent = _dT(autostartResultLabels[result] || result);
    name.append(badge);
  } else if (run.phase === 'running' && run.currentId === entry.id) {
    const badge = document.createElement('span');
    badge.className = 'mini-badge starting';
    badge.textContent = _dT('Startet');
    name.append(badge);
  }
  const detail = document.createElement('div');
  detail.className = 'autostart-detail';
  detail.textContent = _dT(entry.detail);
  detail.title = entry.detail;

  const options = document.createElement('div');
  options.className = 'autostart-options';
  if (entry.kind === 'tracker') {
    // Der Tracker startet immer; beenden darf ihn der Autostart nur auf Wunsch.
    const closeWithSim = document.createElement('input');
    closeWithSim.type = 'checkbox';
    closeWithSim.checked = entry.closeWithSim === true;
    closeWithSim.addEventListener('change', () => patchAutostartEntry(entry.id, { closeWithSim: closeWithSim.checked }));
    options.append(autostartOption(_dT('Mit dem Sim beenden'), closeWithSim));
  } else {
    const enabled = document.createElement('input');
    enabled.type = 'checkbox';
    enabled.checked = entry.enabled;
    enabled.addEventListener('change', () => patchAutostartEntry(entry.id, { enabled: enabled.checked }));
    options.append(autostartOption('Aktiv', enabled));
  }
  const delay = document.createElement('select');
  const delays = AUTOSTART_DELAYS.includes(entry.delaySeconds) ? AUTOSTART_DELAYS : AUTOSTART_DELAYS.concat(entry.delaySeconds).sort((a, b) => a - b);
  for (const seconds of delays) {
    const option = document.createElement('option');
    option.value = String(seconds);
    option.textContent = _dT(`${seconds} s`);
    delay.append(option);
  }
  delay.value = String(entry.delaySeconds);
  delay.addEventListener('change', () => patchAutostartEntry(entry.id, { delaySeconds: Number(delay.value) }));
  const delayLabel = document.createElement('label');
  delayLabel.append(document.createTextNode(_dT('Danach warten')), delay);
  options.append(delayLabel);
  body.append(name, detail, options);

  const side = document.createElement('span');
  side.className = 'autostart-side';
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'autostart-remove';
  remove.textContent = _dT('✕');
  remove.title = 'Entfernen';
  remove.setAttribute('aria-label', `${entry.name} entfernen`);
  remove.addEventListener('click', () => saveAutostartEntries(autostartEntries.filter((other) => other.id !== entry.id)));
  const menu = autostartMenu(entry);
  if (menu) side.append(menu.button);
  if (entry.kind !== 'tracker') side.append(remove);
  if (menu) item.append(menu.panel);

  item.append(handle, icon, body, side);
  return item;
}

function renderAutostartSimChoices(candidates) {
  elements.autostartSimChoices.replaceChildren();
  if (!Array.isArray(candidates) || candidates.length < 2) {
    elements.autostartSimChoices.hidden = true;
    return;
  }
  for (const candidate of candidates) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary-button';
    button.textContent = _dT(candidate.label);
    button.addEventListener('click', () => window.trackerDesktop.chooseSimulator(candidate.key));
    elements.autostartSimChoices.append(button);
  }
  elements.autostartSimChoices.hidden = false;
}

function renderAutostart(autostart) {
  const data = autostart || {};
  const entries = Array.isArray(data.entries) ? data.entries : [];
  const run = data.run || {};
  const enabled = data.enabled === true;
  const active = entries.filter((entry) => entry.enabled).length;
  const sim = entries.find((entry) => entry.kind === 'sim');

  setChecked(elements.autostartEnabledCheckbox, enabled);
  setChecked(elements.autostartCloseOnExitCheckbox, data.closeOnExit === true);
  elements.autostartEnabledCheckbox.disabled = data.supported === false;
  const busy = run.phase === 'running' || run.phase === 'waiting';
  elements.autostartBadge.textContent = _dT(!enabled ? 'Aus' : (run.phase === 'running' ? 'Startet' : (run.phase === 'waiting' ? 'Wartet' : _dK('desk.r.activeCount', '{count} aktiv', { count: active }))));
  setClass(elements.autostartBadge, 'mini-badge', !enabled ? '' : (busy ? 'starting' : 'current'));
  elements.autostartModuleSummary.textContent = _dT(data.supported === false
    ? 'Nur unter Windows verfügbar'
    : (enabled ? _dK('desk.r.entries', '{count} Einträge', { count: entries.length }) + (sim ? ` · ${sim.name}` : '') : 'Ausgeschaltet'));

  elements.autostartLaunchButton.hidden = !enabled;
  elements.autostartLaunchButton.disabled = autostartLaunchPending || busy;
  elements.autostartLaunchButton.textContent = _dT(run.phase === 'running' ? 'Programme werden gestartet …'
    : (run.phase === 'waiting' ? 'Wartet auf SimConnect …' : (sim ? 'Tracker & Sim starten' : 'Tracker & Programme starten')));
  if (!enabled) elements.autostartLaunchMessage.hidden = true;
  else if ((run.phase === 'done' || run.phase === 'waiting') && run.message) {
    elements.autostartLaunchMessage.hidden = false;
    elements.autostartLaunchMessage.className = `form-message autostart-launch-message ${Object.values(run.results || {}).includes('failed') ? 'error' : 'success'}`;
    elements.autostartLaunchMessage.textContent = _dT(run.message);
  }

  if (!autostartDetectPending) {
    const candidates = data.simCandidates;
    if (Array.isArray(candidates) && candidates.length === 0) elements.autostartSimMessage.textContent = _dT('Kein MSFS über Steam oder den Microsoft Store gefunden. Du kannst die Sim-Verknüpfung auch in die Startliste ziehen.');
    else if (Array.isArray(candidates) && candidates.length > 1) elements.autostartSimMessage.textContent = _dT('Mehrere Versionen gefunden. Bitte wählen:');
    else if (sim) elements.autostartSimMessage.textContent = _dK('desk.r.simChosen', 'Gewählt: {name} · {detail}', { name: sim.name, detail: sim.detail });
    else elements.autostartSimMessage.textContent = _dT('Erkennt installierte MSFS-Versionen über Steam und den Microsoft Store.');
  }
  renderAutostartSimChoices(data.simCandidates);
  elements.autostartDetectSimButton.disabled = autostartDetectPending || data.supported === false;
  elements.autostartDetectSimButton.textContent = _dT(autostartDetectPending ? 'Suche …' : (sim ? 'Sim neu erkennen' : 'Sim erkennen'));

  const signature = JSON.stringify([entries, run.phase, run.currentId, run.results]);
  if (signature === autostartListSignature) return;
  // Ein Neuaufbau mitten im Ziehen wuerde den Vorgang abbrechen.
  autostartRenderDeferred = Boolean(autostartDragId);
  if (autostartRenderDeferred) return;
  if (autostartItems().some((item) => item.contains(document.activeElement)) && ['SELECT', 'INPUT'].includes(document.activeElement.tagName) && document.activeElement.type !== 'checkbox') return;
  autostartListSignature = signature;
  autostartEntries = entries;
  const first = entries.filter((entry) => autostartStage(entry) === 'start');
  const later = entries.filter((entry) => autostartStage(entry) === 'simconnect');
  elements.autostartList.replaceChildren(...first.map((entry, index) => autostartItem(entry, index, run, first)));
  elements.autostartWaitList.replaceChildren(...later.map((entry, index) => autostartItem(entry, index, run, later, first.length)));
}

let wiliActionPending = '';
let wiliActionMessage = null;

function wiliAge(ms) {
  if (!ms) return 'noch nie';
  const minutes = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (minutes < 1) return 'gerade eben';
  if (minutes < 60) return _dK('desk.r.agoMin', 'vor {n} min', { n: minutes });
  const hours = Math.round(minutes / 60);
  return hours < 48 ? _dK('desk.r.agoH', 'vor {n} h', { n: hours }) : _dK('desk.r.agoDays', 'vor {n} Tagen', { n: Math.round(hours / 24) });
}

function renderWiliFleet(data = {}) {
  const enabled = data.enabled === true;
  const autoSync = data.autoSync === true;
  const phase = String(data.phase || 'off');
  const busy = data.busy === true || Boolean(wiliActionPending);
  setChecked(elements.wiliEnabledCheckbox, enabled);
  setChecked(elements.wiliAutoSyncCheckbox, autoSync);
  elements.wiliAutoSyncCheckbox.disabled = !enabled;
  elements.wiliModFolderButton.hidden = !data.modDir;
  const pending = Array.isArray(data.pending) ? data.pending : [];
  const aircraft = Array.isArray(data.aircraft) ? data.aircraft : [];

  let badge = 'Aus', badgeClass = '';
  if (enabled) {
    if (busy) { badge = 'Abgleich'; badgeClass = 'working'; }
    else if (['error', 'no-mod', 'no-crew', 'no-account'].includes(phase)) { badge = phase === 'error' ? 'Fehler' : 'Prüfen'; badgeClass = 'error'; }
    else if (pending.length) { badge = `${pending.length} Import`; badgeClass = 'choice-required'; }
    else if (!autoSync && data.remoteNewer) { badge = _dK('desk.r.newCount', '{count} neu', { count: data.remoteNewer }); badgeClass = 'choice-required'; }
    else { badge = autoSync ? 'Auto' : 'Manuell'; badgeClass = 'current'; }
  }
  elements.wiliBadge.textContent = _dT(badge);
  setClass(elements.wiliBadge, 'mini-badge', badgeClass);
  elements.wiliModuleSummary.textContent = _dT(!enabled
    ? 'Where I Left It · ausgeschaltet'
    : `${data.crew ? `Crew ${data.crew}` : _dT('Crew unbekannt')} · ${aircraft.length === 1 ? _dT('1 Maschine') : _dK('desk.r.aircraftCount', '{count} Maschinen', { count: aircraft.length })}${autoSync ? ' · Autosync' : ''}`);

  elements.wiliStatusGroup.hidden = !enabled;
  elements.wiliFleetGroup.hidden = !enabled || !aircraft.length;
  if (!enabled) return;
  const former = data.formerCrew && phase === 'no-crew'
    ? ` Crew ${data.formerCrew.crew} verlassen${data.formerCrew.aircraft?.length ? `: ${data.formerCrew.aircraft.length} fremde Maschine${data.formerCrew.aircraft.length === 1 ? '' : 'n'} mit „· ex ${data.formerCrew.crew}“ gekennzeichnet (${data.formerCrew.aircraft.join(', ')}) – im Mod „Import Backup“ drücken, danach bei Bedarf dort löschen.` : '.'}`
    : '';
  const removed = Array.isArray(data.removed) && data.removed.length
    ? ` Aus der Vereinsflotte entfernt: ${data.removed.map((entry) => entry.tail || entry.title).join(', ')} – im Mod ausgeblendet („· entfernt“), bitte dort im Hangar löschen.`
    : '';
  const message = (wiliActionMessage || data.message || (data.modFound ? 'Bereit.' : 'Mod-Ordner wird gesucht …')) + former + removed;
  elements.wiliMessage.textContent = _dT(message);
  elements.wiliMessage.className = `subtle ${['error', 'no-mod', 'no-crew', 'no-account'].includes(phase) && !wiliActionMessage ? 'wili-error' : ''}`.trim();
  elements.wiliPath.textContent = _dT(data.modDir ? `${data.modSource}: ${data.modDir}` : '');
  elements.wiliTimes.textContent = _dK('desk.r.wiliTimes', 'Hochgeladen {up} · Crew-Stand {down} · {mode}', { up: wiliAge(data.lastUpload), down: wiliAge(data.lastDownload), mode: _dT(data.push ? 'Live-Verbindung aktiv' : 'Abfrage ohne Live-Verbindung') });
  elements.wiliPending.hidden = !pending.length;
  elements.wiliPendingTitle.textContent = (pending.length === 1 ? _dT('1 Maschine bereit zum Import') : _dK('desk.r.pendingImport', '{count} Maschinen bereit zum Import', { count: pending.length }));
  elements.wiliPendingList.textContent = _dT(pending.map((entry) => (entry.tail ? `${entry.tail} (${entry.title})` : entry.title)).join(' · '));

  elements.wiliSyncButton.hidden = !autoSync;
  elements.wiliUploadButton.hidden = autoSync;
  elements.wiliDownloadButton.hidden = autoSync;
  for (const button of [elements.wiliSyncButton, elements.wiliUploadButton, elements.wiliDownloadButton]) button.disabled = busy || !data.modFound;
  elements.wiliSyncButton.textContent = _dT(wiliActionPending === 'sync' ? 'Gleicht ab …' : 'Jetzt abgleichen');
  elements.wiliUploadButton.textContent = _dT(wiliActionPending === 'upload' ? 'Lädt hoch …' : 'Backup hochladen');
  elements.wiliDownloadButton.textContent = _dT(wiliActionPending === 'download' ? 'Lädt …' : 'Crew-Stand laden');

  elements.wiliFleetList.replaceChildren(...aircraft.map((entry) => {
    const item = document.createElement('li');
    const head = document.createElement('span');
    head.className = 'wili-fleet-head';
    const name = document.createElement('strong');
    name.textContent = _dT(entry.tail ? `${entry.tail} · ${entry.title}` : entry.title);
    const status = document.createElement('span');
    status.className = `wili-status wili-status-${entry.status || 'free'}`;
    status.textContent = _dT(entry.status && entry.status !== 'free'
      ? `${_dT(entry.statusLabel)} · ${entry.mine ? _dT('du') : (entry.holderNick || 'Crew')}`
      : (entry.statusLabel || 'Frei'));
    head.append(name, status);
    const detail = document.createElement('small');
    const parts = [];
    if (entry.conflictNick) parts.push(_dK('desk.r.alsoFlownBy', '⚠ auch von {nick} geflogen', { nick: entry.conflictNick }));
    if (entry.ownerNick) parts.push(_dK('desk.r.owner', 'Halter {nick}', { nick: entry.ownerNick }));
    if (entry.lastNick && entry.lastNick !== entry.ownerNick) parts.push(_dK('desk.r.lastBy', 'zuletzt {nick}', { nick: entry.lastNick }));
    if (Number.isFinite(entry.lat) && Number.isFinite(entry.lon)) parts.push(`${entry.lat.toFixed(4)}, ${entry.lon.toFixed(4)}`);
    if (entry.savedAt) parts.push(_dK('desk.r.parked', 'abgestellt {age}', { age: wiliAge(entry.savedAt) }));
    detail.textContent = _dT(parts.join(' · '));
    item.append(head, detail);
    return item;
  }));
}

async function runWiliAction(kind, action) {
  wiliActionPending = kind;
  wiliActionMessage = null;
  renderWiliFleet(latestState?.wiliFleet);
  try {
    const result = await action();
    wiliActionMessage = result?.message || null;
  } catch (error) {
    wiliActionMessage = String(error?.message || error);
  } finally {
    wiliActionPending = '';
    renderWiliFleet(latestState?.wiliFleet);
    setTimeout(() => { wiliActionMessage = null; renderWiliFleet(latestState?.wiliFleet); }, 15000);
  }
}

// Language switch: saved in the desktop app and sent to the tracker (EFB and toolbar follow).
function renderUiLanguage(language) {
  if (!elements.uiLanguageSwitch) return;
  elements.uiLanguageSwitch.querySelectorAll('[data-ui-language]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.uiLanguage === language));
  });
}
elements.uiLanguageSwitch?.addEventListener('click', async event => {
  const button = event.target.closest('[data-ui-language]');
  if (!button || button.getAttribute('aria-pressed') === 'true') return;
  const buttons = [...elements.uiLanguageSwitch.querySelectorAll('button')];
  buttons.forEach(item => { item.disabled = true; });
  renderUiLanguage(button.dataset.uiLanguage);
  try { await window.trackerDesktop.setUiLanguage(button.dataset.uiLanguage); }
  finally { buttons.forEach(item => { item.disabled = false; }); }
});

// Language switch: redraw everything this window writes itself.
if (window.GAI18n) window.GAI18n.onChange(() => { if (latestState) render(latestState); });

let hardMissionResetHint = '';
function render(state) {
  latestState = state;
  const tracker = state?.tracker || {};
  const settings = state?.settings || {};
  const uiLanguage = settings.uiLanguage === 'en' ? 'en' : 'de';
  renderUiLanguage(uiLanguage);
  if (window.GAI18n && window.GAI18n.getLanguage() !== uiLanguage) window.GAI18n.setLanguage(uiLanguage);
  const runtimeChannel = settings.runtimeChannel === 'alpha' ? 'alpha' : 'stable';
  const runtimeChannelLabel = runtimeChannel === 'alpha' ? 'Alpha' : 'Stable';
  elements.versionLine.textContent = _dT(`Desktop v${state?.appVersion || '–'} · Engine ${state?.trackerVersion || '–'} · ${runtimeChannelLabel}`);
  setClass(elements.processBadge, 'process-badge', tracker.process);
  elements.processBadge.textContent = _dT(labels.process[tracker.process] || 'Bereit');
  setClass(elements.relayDot, 'status-dot', tracker.relay);
  elements.relayStatus.textContent = _dT(relayStatusLabel(tracker));
  setClass(elements.simDot, 'status-dot', tracker.simulator);
  elements.simStatus.textContent = _dT(labels.simulator[tracker.simulator] || 'Nicht verbunden');
  setClass(elements.telemetryDot, 'status-dot', tracker.telemetry);
  elements.telemetryStatus.textContent = _dT(labels.telemetry[tracker.telemetry] || 'OFF');

  if (document.activeElement !== elements.pilotIdInput) elements.pilotIdInput.value = settings.pilotId || '';
  elements.pinInput.placeholder = _dT(settings.hasPin ? 'gespeichert' : '••••');
  if (document.activeElement !== elements.voiceProviderSelect) elements.voiceProviderSelect.value = settings.voiceProvider === 'openai' ? 'openai' : 'gemini';
  elements.voiceApiKeyInput.placeholder = _dT(settings.hasVoiceApiKey ? 'geschützt gespeichert' : 'API-Key eingeben');
  elements.clearVoiceCredentialsButton.disabled = !settings.hasVoiceApiKey;
  if (document.activeElement !== elements.runtimeChannelSelect && !channelChangePending) elements.runtimeChannelSelect.value = runtimeChannel;
  if (!channelChangePending) {
    elements.runtimeChannelMessage.className = 'channel-message subtle';
    elements.runtimeChannelMessage.textContent = _dT(runtimeChannel === 'alpha'
      ? 'Alpha erhält neue Tracker-Versionen zuerst. Die Stable-Runtime bleibt als Rückweg erhalten.'
      : 'Stable verwendet ausschließlich freigegebene Tracker-Versionen.');
  }
  const hardMissionResetAvailable = tracker.process === 'running';
  elements.hardMissionResetButton.disabled = !hardMissionResetAvailable || hardMissionResetPending;
  // The hint is replaced again only while it still shows a hint (never a reset result).
  const resetHintShown = !elements.hardMissionResetMessage.textContent || elements.hardMissionResetMessage.textContent === hardMissionResetHint;
  if (!hardMissionResetPending && resetHintShown) {
    elements.hardMissionResetMessage.className = 'form-message';
    hardMissionResetHint = _dT(hardMissionResetAvailable
      ? 'Nur verwenden, wenn eine Tracker-Mission festhängt. Eine Rückfrage schützt vor Versehen.'
      : 'Verfügbar bei laufendem Tracker.');
    elements.hardMissionResetMessage.textContent = hardMissionResetHint;
  }
  setChecked(elements.trackerAutoUpdateCheckbox, modulePolicy(settings, 'tracker') === 'automatic');
  setChecked(elements.desktopAutoUpdateCheckbox, modulePolicy(settings, 'desktop') === 'automatic');
  setChecked(elements.homebaseAutoUpdateCheckbox, modulePolicy(settings, 'homebase') === 'automatic');
  setChecked(elements.efbAutoUpdateCheckbox, modulePolicy(settings, 'efb') === 'automatic');
  setChecked(elements.bridgeAutoUpdateCheckbox, modulePolicy(settings, 'bridge') === 'automatic');
  setChecked(elements.autoStartTrackerCheckbox, settings.autoStartTracker !== false);
  setChecked(elements.startMinimizedCheckbox, settings.startMinimized === true);
  setChecked(elements.autoStartBridgeCheckbox, settings.autoStartBridge === true);
  setChecked(elements.stopBridgeWithTrackerCheckbox, settings.stopBridgeWithTracker !== false);

  const running = ['starting', 'running', 'stopping'].includes(tracker.process);
  elements.startButton.disabled = running;
  elements.stopButton.disabled = !running;
  elements.detailStatus.textContent = _dT(tracker.detail || 'Tracker ist nicht gestartet.');
  renderLogs(tracker.logs);
  renderUpdate(state?.update, runtimeChannel);
  renderDesktopUpdate(state?.desktopUpdate, state?.appVersion);
  renderHomebaseAssets(state?.homebaseAssets);
  renderEfbPackage(state?.efbPackage, runtimeChannel);
  renderBridge(state?.bridge);
  renderAutostart(state?.autostart);
  renderWiliFleet(state?.wiliFleet);
  renderAutomaticUpdateBanner(state, settings);
  renderUpdateDialog(state);
  renderDesktopInstallDialog(state);
}

elements.credentialsForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const pilotId = elements.pilotIdInput.value.trim();
  const pin = elements.pinInput.value.trim();
  elements.saveCredentialsButton.disabled = true;
  elements.formMessage.className = 'form-message';
  elements.formMessage.textContent = _dT('Pilot-Konto wird geprüft …');
  const result = await window.trackerDesktop.saveCredentials(pilotId, pin);
  elements.saveCredentialsButton.disabled = false;
  if (!result?.ok) {
    elements.formMessage.className = 'form-message error';
    elements.formMessage.textContent = _dT(result?.message || 'Konto konnte nicht gespeichert werden.');
    return;
  }
  elements.pinInput.value = '';
  elements.formMessage.className = 'form-message success';
  elements.formMessage.textContent = _dK('desk.r.connectedAs', 'Verbunden als {pilot}.', { pilot: result.pilotId });
});

elements.voiceCredentialsForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const provider = elements.voiceProviderSelect.value;
  const apiKey = elements.voiceApiKeyInput.value.trim();
  elements.saveVoiceCredentialsButton.disabled = true;
  elements.voiceFormMessage.className = 'form-message';
  elements.voiceFormMessage.textContent = _dT('API-Key wird mit dem Windows-Konto geschützt …');
  const result = await window.trackerDesktop.saveVoiceCredentials(provider, apiKey);
  elements.saveVoiceCredentialsButton.disabled = false;
  if (!result?.ok) {
    elements.voiceFormMessage.className = 'form-message error';
    elements.voiceFormMessage.textContent = _dT(result?.message || 'API-Key konnte nicht gespeichert werden.');
    return;
  }
  elements.voiceApiKeyInput.value = '';
  elements.voiceFormMessage.className = 'form-message success';
  elements.voiceFormMessage.textContent = _dT('API-Key geschützt gespeichert. Ein laufender Tracker wird neu gestartet.');
});

elements.clearVoiceCredentialsButton.addEventListener('click', async () => {
  if (!window.confirm(_dT('Den geschützten Voice-API-Key aus der Tracker-App entfernen?'))) return;
  const result = await window.trackerDesktop.clearVoiceCredentials();
  if (!result?.ok) {
    elements.voiceFormMessage.className = 'form-message error';
    elements.voiceFormMessage.textContent = _dT(result?.message || 'API-Key konnte nicht entfernt werden.');
    return;
  }
  elements.voiceApiKeyInput.value = '';
  elements.voiceFormMessage.className = 'form-message success';
  elements.voiceFormMessage.textContent = _dT('Voice-API-Key entfernt.');
});

elements.trackerAutoUpdateCheckbox.addEventListener('change', () => window.trackerDesktop.setUpdatePolicy(elements.trackerAutoUpdateCheckbox.checked ? 'automatic' : 'ask'));
elements.desktopAutoUpdateCheckbox.addEventListener('change', () => window.trackerDesktop.setModuleUpdatePolicy('desktop', elements.desktopAutoUpdateCheckbox.checked ? 'automatic' : 'ask'));
elements.homebaseAutoUpdateCheckbox.addEventListener('change', () => window.trackerDesktop.setModuleUpdatePolicy('homebase', elements.homebaseAutoUpdateCheckbox.checked ? 'automatic' : 'ask'));
elements.efbAutoUpdateCheckbox.addEventListener('change', () => window.trackerDesktop.setModuleUpdatePolicy('efb', elements.efbAutoUpdateCheckbox.checked ? 'automatic' : 'ask'));
elements.bridgeAutoUpdateCheckbox.addEventListener('change', () => window.trackerDesktop.setModuleUpdatePolicy('bridge', elements.bridgeAutoUpdateCheckbox.checked ? 'automatic' : 'ask'));

elements.runtimeChannelSelect.addEventListener('change', async () => {
  const previous = latestState?.settings?.runtimeChannel === 'alpha' ? 'alpha' : 'stable';
  const requested = elements.runtimeChannelSelect.value === 'alpha' ? 'alpha' : 'stable';
  if (requested === previous) return;
  if (requested === 'alpha' && !window.confirm(_dT('Zum Alpha-Kanal wechseln? Der laufende Tracker wird bei Bedarf neu gestartet. Testversionen können noch Fehler enthalten; Stable bleibt separat installiert.'))) {
    elements.runtimeChannelSelect.value = previous;
    return;
  }
  channelChangePending = true;
  elements.runtimeChannelSelect.disabled = true;
  elements.runtimeChannelMessage.className = 'channel-message subtle';
  elements.runtimeChannelMessage.textContent = _dK('desk.r.switchingTo', 'Wechsel zu {channel} wird vorbereitet …', { channel: requested === 'alpha' ? 'Alpha' : 'Stable' });
  const result = await window.trackerDesktop.setRuntimeChannel(requested);
  channelChangePending = false;
  render(await window.trackerDesktop.getState());
  if (!result?.ok) {
    elements.runtimeChannelMessage.className = 'channel-message subtle error';
    elements.runtimeChannelMessage.textContent = _dT(result?.message || 'Tracker-Kanal konnte nicht gewechselt werden.');
  }
});

elements.hardMissionResetButton.addEventListener('click', async () => {
  if (hardMissionResetPending) return;
  if (!window.confirm(_dT('Laufende Tracker-Mission wirklich hart zurücksetzen?\n\nDer Tracker stellt zuerst Payload und Simulator-Szenen wieder her, entfernt danach nur seinen Missionszustand und lädt die aktuelle Mission erneut aus der App. Fluglog und App-Mission werden nicht gelöscht.'))) return;
  hardMissionResetPending = true;
  elements.hardMissionResetButton.disabled = true;
  elements.hardMissionResetMessage.className = 'form-message';
  elements.hardMissionResetMessage.textContent = _dT('Tracker-Mission wird sicher zurückgesetzt …');
  const result = await window.trackerDesktop.hardResetMission();
  hardMissionResetPending = false;
  await window.trackerDesktop.getState().then(render);
  elements.hardMissionResetMessage.className = result?.ok ? 'form-message success' : 'form-message error';
  elements.hardMissionResetMessage.textContent = _dT(result?.message || (result?.ok
    ? 'Tracker-Mission wurde zurückgesetzt und der App-Stand wird neu geladen.'
    : 'Der Tracker konnte den Missionsreset nicht sicher ausführen.'));
});

async function saveStartupPreferences() {
  await window.trackerDesktop.setStartupPreferences({
    autoStartTracker: elements.autoStartTrackerCheckbox.checked,
    startMinimized: elements.startMinimizedCheckbox.checked,
    autoStartBridge: elements.autoStartBridgeCheckbox.checked,
    stopBridgeWithTracker: elements.stopBridgeWithTrackerCheckbox.checked
  });
}

elements.autoStartTrackerCheckbox.addEventListener('change', saveStartupPreferences);
elements.startMinimizedCheckbox.addEventListener('change', saveStartupPreferences);
elements.autoStartBridgeCheckbox.addEventListener('change', saveStartupPreferences);
elements.stopBridgeWithTrackerCheckbox.addEventListener('change', saveStartupPreferences);

elements.startButton.addEventListener('click', async () => {
  const result = await window.trackerDesktop.startTracker();
  if (result?.needsCredentials) {
    elements.formMessage.className = 'form-message error';
    elements.formMessage.textContent = _dT('Bitte zuerst Pilot-ID und PIN speichern.');
    const trackerPanel = elements.pilotIdInput.closest('[data-module-panel]');
    if (window.GADesktopView?.isFull()) window.GADesktopView.show('account');
    else if (trackerPanel) trackerPanel.open = true;
    elements.pilotIdInput.focus();
  }
});

elements.stopButton.addEventListener('click', () => window.trackerDesktop.stopTracker());

function showAutostartAddResult(result, droppedCount = 0) {
  const rejected = Array.isArray(result?.rejected) ? result.rejected : [];
  const added = Number(result?.added) || 0;
  let message = '';
  if (rejected.length) message = _dK('desk.r.rejected', 'Nicht übernommen: {files} (nur .exe, .lnk, .bat oder .cmd).', { files: rejected.join(', ') });
  else if (droppedCount > 0 && added === 0) message = 'Die Datei konnte nicht übernommen werden oder steht bereits in der Liste. Alternativ über „Importieren“ auswählen.';
  elements.autostartListMessage.className = `form-message ${message ? 'error' : ''}`.trim();
  elements.autostartListMessage.textContent = _dT(message);
}

elements.autostartEnabledCheckbox.addEventListener('change', () => window.trackerDesktop.setAutostartOptions({ enabled: elements.autostartEnabledCheckbox.checked }));
elements.wiliEnabledCheckbox.addEventListener('change', () => window.trackerDesktop.setWiliFleetOptions({ enabled: elements.wiliEnabledCheckbox.checked }));
elements.wiliAutoSyncCheckbox.addEventListener('change', () => window.trackerDesktop.setWiliFleetOptions({ autoSync: elements.wiliAutoSyncCheckbox.checked }));
elements.wiliModPageButton.addEventListener('click', () => window.trackerDesktop.openWiliModPage());
elements.wiliModFolderButton.addEventListener('click', () => window.trackerDesktop.openWiliModFolder());
elements.wiliSyncButton.addEventListener('click', () => runWiliAction('sync', () => window.trackerDesktop.syncWiliFleet()));
elements.wiliUploadButton.addEventListener('click', () => runWiliAction('upload', () => window.trackerDesktop.uploadWiliFleet()));
elements.wiliDownloadButton.addEventListener('click', () => runWiliAction('download', () => window.trackerDesktop.downloadWiliFleet()));
elements.autostartCloseOnExitCheckbox.addEventListener('change', () => window.trackerDesktop.setAutostartOptions({ closeOnExit: elements.autostartCloseOnExitCheckbox.checked }));
elements.autostartDetectSimButton.addEventListener('click', async () => {
  autostartDetectPending = true;
  renderAutostart(latestState?.autostart);
  try {
    const result = await window.trackerDesktop.detectSimulators();
    if (result?.candidates?.length === 1) await window.trackerDesktop.chooseSimulator(result.candidates[0].key);
  } finally {
    autostartDetectPending = false;
    renderAutostart(latestState?.autostart);
  }
});
setupAutostartListDrop(elements.autostartList, 'start');
setupAutostartListDrop(elements.autostartWaitList, 'simconnect');
// Ablegen auf der Trennlinie setzt den Eintrag direkt darunter.
setupAutostartListDrop(elements.autostartDivider, 'simconnect', () => autostartEntries.find((entry) => autostartStage(entry) === 'simconnect')?.id || null);
async function importAutostartPrograms() {
  showAutostartAddResult(await window.trackerDesktop.browseAutostartPrograms());
}
elements.autostartImportButton.addEventListener('click', importAutostartPrograms);
elements.autostartDropZone.addEventListener('dragover', (event) => {
  if (!event.dataTransfer?.types?.includes('Files')) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
  elements.autostartDropZone.classList.add('drag-over');
});
elements.autostartDropZone.addEventListener('dragleave', (event) => {
  // Wechsel auf den Button im Feld zählt nicht als Verlassen.
  if (elements.autostartDropZone.contains(event.relatedTarget)) return;
  elements.autostartDropZone.classList.remove('drag-over');
});
elements.autostartDropZone.addEventListener('drop', async (event) => {
  event.preventDefault();
  elements.autostartDropZone.classList.remove('drag-over');
  if (!event.dataTransfer?.files?.length) return;
  showAutostartAddResult(await window.trackerDesktop.addAutostartFiles(Array.from(event.dataTransfer.files)), event.dataTransfer.files.length);
});
// Dateien ausserhalb der Ablagefläche dürfen das Fenster nicht navigieren.
document.addEventListener('dragover', (event) => event.preventDefault());
document.addEventListener('drop', (event) => event.preventDefault());
elements.autostartLaunchButton.addEventListener('click', async () => {
  autostartLaunchPending = true;
  elements.autostartLaunchButton.disabled = true;
  elements.autostartLaunchMessage.hidden = true;
  try {
    const result = await window.trackerDesktop.launchAutostart();
    if (result?.tracker?.needsCredentials) {
      elements.formMessage.className = 'form-message error';
      elements.formMessage.textContent = _dT('Bitte zuerst Pilot-ID und PIN speichern. Die übrigen Programme wurden trotzdem gestartet.');
      if (window.GADesktopView?.isFull()) window.GADesktopView.show('account');
    }
  } finally {
    autostartLaunchPending = false;
    renderAutostart(latestState?.autostart);
  }
});
elements.aptTestLogButton.addEventListener('click', async () => {
  const result = await window.trackerDesktop.showAptTestLog();
  if (result?.missing) {
    elements.mapTileCacheMessage.className = 'form-message';
    elements.mapTileCacheMessage.textContent = _dT(result.message);
  }
});
elements.openFolderButton.addEventListener('click', () => window.trackerDesktop.openDataFolder());

let mapTileCachePending = false;
elements.clearMapTileCacheButton.addEventListener('click', async () => {
  if (mapTileCachePending) return;
  const stats = await window.trackerDesktop.mapTileCacheStats().catch(() => null);
  const message = elements.mapTileCacheMessage;
  if (!stats || !stats.files) {
    message.className = 'form-message';
    message.textContent = _dT('Der lokale Karten-Cache ist leer.');
    return;
  }
  const detail = _dT('Lokalen Karten-Cache leeren?') + '\n\n' + stats.sizeLabel + ' · ' + stats.files + ' ' + _dT('Kacheln')
    + '\n\n' + _dT('EFB und Toolbar laden die Karten danach wieder aus dem Internet.');
  if (!window.confirm(detail)) return;
  mapTileCachePending = true;
  elements.clearMapTileCacheButton.disabled = true;
  message.className = 'form-message';
  message.textContent = _dT('Karten-Cache wird geleert …');
  const result = await window.trackerDesktop.clearMapTileCache().catch((error) => ({ ok: false, message: String(error) }));
  mapTileCachePending = false;
  elements.clearMapTileCacheButton.disabled = false;
  message.className = result?.ok ? 'form-message success' : 'form-message error';
  message.textContent = result?.ok
    ? _dT('Karten-Cache geleert') + ': ' + result.sizeLabel + ' · ' + result.removedFiles + ' ' + _dT('Kacheln')
    : _dT('Karten-Cache konnte nicht vollständig geleert werden.');
});
elements.checkDesktopUpdateButton.addEventListener('click', () => window.trackerDesktop.checkDesktopUpdate());
elements.installDesktopUpdateButton.addEventListener('click', () => window.trackerDesktop.installDesktopUpdate());
elements.checkRuntimeButton.addEventListener('click', () => window.trackerDesktop.checkRuntimeUpdate());

elements.assetRefreshButton.addEventListener('click', () => window.trackerDesktop.refreshHomebaseAssets());
elements.assetPrimaryButton.addEventListener('click', async () => {
  const action = latestState?.homebaseAssets?.installed ? 'aktualisiert' : 'installiert';
  if (!window.confirm(latestState?.homebaseAssets?.installed
    ? _dK('desk.r.confirmHomebaseUpdate', `Das Homebase Asset Pack wird in den erkannten MSFS-Community-Ordner ${action}. MSFS muss geschlossen sein. Fortfahren?`)
    : _dK('desk.r.confirmHomebaseInstall', `Das Homebase Asset Pack wird in den erkannten MSFS-Community-Ordner ${action}. MSFS muss geschlossen sein. Fortfahren?`))) return;
  await window.trackerDesktop.installHomebaseAssets(false);
});
elements.assetRepairButton.addEventListener('click', async () => {
  if (!window.confirm(_dT('Das Homebase Asset Pack wird vollständig neu geladen, geprüft und ersetzt. MSFS muss geschlossen sein. Fortfahren?'))) return;
  await window.trackerDesktop.installHomebaseAssets(true);
});
elements.assetUninstallButton.addEventListener('click', async () => {
  if (!window.confirm(_dT('Das gemeinsame Homebase Asset Pack aus dem MSFS-Community-Ordner entfernen? Persönliche Homebase-Daten und gebaute Szenen bleiben erhalten.'))) return;
  await window.trackerDesktop.uninstallHomebaseAssets();
});

elements.efbRefreshButton.addEventListener('click', () => window.trackerDesktop.refreshEfbPackage());
elements.efbPrimaryButton.addEventListener('click', async () => {
  const action = latestState?.efbPackage?.installed ? 'aktualisiert' : 'installiert';
  if (!window.confirm(latestState?.efbPackage?.installed
    ? _dK('desk.r.confirmEfbUpdate', `Die VFR Multitool EFB App wird aus dem gewählten Tracker-Kanal geladen, geprüft und im erkannten MSFS-2024-Community-Ordner ${action}. MSFS muss geschlossen sein. Fortfahren?`)
    : _dK('desk.r.confirmEfbInstall', `Die VFR Multitool EFB App wird aus dem gewählten Tracker-Kanal geladen, geprüft und im erkannten MSFS-2024-Community-Ordner ${action}. MSFS muss geschlossen sein. Fortfahren?`))) return;
  await window.trackerDesktop.installEfbPackage(false);
});
elements.efbRepairButton.addEventListener('click', async () => {
  if (!window.confirm(_dT('Die VFR Multitool EFB App wird vollständig neu geladen, geprüft und ersetzt. MSFS muss geschlossen sein. Fortfahren?'))) return;
  await window.trackerDesktop.installEfbPackage(true);
});
elements.efbUninstallButton.addEventListener('click', async () => {
  if (!window.confirm(_dT('Nur die VFR Multitool EFB App aus dem MSFS-2024-Community-Ordner entfernen? Tracker, Homebase Assets und persönliche Daten bleiben erhalten.'))) return;
  await window.trackerDesktop.uninstallEfbPackage();
});

elements.bridgeRefreshButton.addEventListener('click', () => window.trackerDesktop.refreshBridge());
elements.bridgeInstallButton.addEventListener('click', async () => {
  const action = latestState?.bridge?.installed ? 'aktualisiert' : 'installiert';
  if (!window.confirm(latestState?.bridge?.installed
    ? _dK('desk.r.confirmBridgeUpdate', `Die AccuSim DRSM Telemetry Bridge wird aus dem öffentlichen GitHub-Release geladen, geprüft und anschließend ${action}. Der Installer wird dafür separat geöffnet. Fortfahren?`)
    : _dK('desk.r.confirmBridgeInstall', `Die AccuSim DRSM Telemetry Bridge wird aus dem öffentlichen GitHub-Release geladen, geprüft und anschließend ${action}. Der Installer wird dafür separat geöffnet. Fortfahren?`))) return;
  await window.trackerDesktop.installBridge();
});
elements.bridgeStartButton.addEventListener('click', async () => {
  const running = latestState?.bridge?.controlAvailable === true && latestState?.bridge?.runtime?.process === 'running';
  if (running) await window.trackerDesktop.stopBridge();
  else await window.trackerDesktop.startBridge();
});
elements.bridgeSettingsButton.addEventListener('click', () => window.trackerDesktop.showBridgeSettings());

async function runUpdateChoice(choice) {
  const pending = activeUpdateDialog;
  if (!pending) return;
  if (choice === 'later') {
    dismissedUpdates.add(pending.key);
    closeUpdateDialog();
    renderUpdateDialog(latestState);
    return;
  }
  closeUpdateDialog();
  if (pending.module === 'desktop') {
    await window.trackerDesktop.chooseDesktopUpdate(choice);
    return;
  }
  if (pending.module === 'tracker') {
    await window.trackerDesktop.chooseUpdate(choice);
    return;
  }
  if (choice === 'automatic') {
    await window.trackerDesktop.setModuleUpdatePolicy(pending.module, 'automatic');
    return;
  }
  if (pending.module === 'homebase') await window.trackerDesktop.installHomebaseAssets(false);
  if (pending.module === 'efb') await window.trackerDesktop.installEfbPackage(false);
  if (pending.module === 'bridge') await window.trackerDesktop.installBridge();
}

elements.confirmDesktopInstallButton.addEventListener('click', async (event) => {
  event.preventDefault();
  elements.desktopInstallDialog.close();
  await window.trackerDesktop.installDesktopUpdate();
});

elements.desktopInstallDialog.addEventListener('close', () => {
  if (latestState?.desktopUpdate?.phase === 'ready') {
    dismissedDesktopInstallVersion = String(latestState.desktopUpdate.version || '');
  }
});

for (const button of document.querySelectorAll('[data-update-choice]')) {
  button.addEventListener('click', async (event) => {
    event.preventDefault();
    await runUpdateChoice(button.dataset.updateChoice);
  });
}

for (const panel of document.querySelectorAll('[data-module-panel]')) {
  panel.addEventListener('toggle', () => {
    // The large view shows several panels on one page.
    if (!panel.open || window.GADesktopView?.isFull()) return;
    for (const other of document.querySelectorAll('[data-module-panel]')) {
      if (other !== panel) other.open = false;
    }
  });
}

window.trackerDesktop.onStateChanged(render);
window.trackerDesktop.getState().then(render);
