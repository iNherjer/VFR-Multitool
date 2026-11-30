// Large window: menu on the left, one topic per page, explanations and "?" tips.
// It only shows, hides and explains the controls of index.html; every function stays in
// renderer.js/audio.js/media.js/radio-hold.js and is shared with the compact window.
(function () {
  'use strict';
  const api = window.trackerDesktop;
  const $ = (id) => document.getElementById(id);
  const L = (de, en) => (window.GAI18n && window.GAI18n.getLanguage() === 'en' ? en : de);
  const _dT = (text) => (window.gaDesktopT ? window.gaDesktopT(text) : text);

  const icons = {
    home: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-7 8-7s8 3 8 7',
    key: 'M14 10a4 4 0 1 0-3.5 4L12 12.5h2v2h2v2h3v-3zM8 9h.01',
    sound: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
    music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
    radio: 'M8 3v4M6 7h12v14H6zM9 11h6M9 15h.01M12 15h.01M15 15h.01',
    tablet: 'M5 3h14v18H5zM11 18h2',
    hangar: 'M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10',
    motion: 'M3 12h4l3-8 4 16 3-8h4',
    play: 'M7 4v16l13-8z',
    list: 'M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01',
    fleet: 'M21 15v-2l-8-4V4a1 1 0 0 0-2 0v5l-8 4v2l8-2v5l-2 1.5V21l3-1 3 1v-1.5L13 18v-5z',
    update: 'M20 11a8 8 0 0 0-14-4L3 10M3 5v5h5M4 13a8 8 0 0 0 14 4l3-3M21 19v-5h-5',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .8-1 1.7M12 17h.01'
  };

  // panels: an element inside each module panel that belongs to the page.
  const pages = [
    { id: 'home', icon: 'home', group: ['', ''], title: ['Übersicht', 'Overview'], lead: ['Hier siehst du auf einen Blick, ob alles läuft und was noch fehlt.', 'See at a glance whether everything is running and what is still missing.'], panels: [] },
    { id: 'account', icon: 'user', group: ['Das Wichtigste', 'Essentials'], title: ['Anmeldung', 'Sign-in'], panels: ['pilotIdInput'],
      lead: ['Mit Pilot-ID und PIN weiß der Tracker, dass die Flugdaten zu dir gehören.', 'Your pilot ID and PIN tell the tracker that the flight data belongs to you.'],
      info: ['Pilot-ID und PIN sind dieselben wie in der Web-App (dort: Einstellungen → Pilot Identity & Sync). Der Tracker kann kein neues Konto anlegen. Wenn du noch keines hast, legst du es zuerst in der Web-App an.', 'Pilot ID and PIN are the same as in the web app (there: Settings → Pilot Identity & Sync). The tracker cannot create a new account. If you do not have one yet, create it in the web app first.'], link: ['webapp', 'Web-App öffnen', 'Open web app'] },
    { id: 'aikey', icon: 'key', title: ['KI-Schlüssel', 'AI key'], panels: ['voiceProviderSelect'],
      lead: ['Damit sprechen Passagiere und Dispatcher mit echten, frisch erzeugten Stimmen.', 'Lets passengers and dispatcher speak with freshly generated voices.'],
      info: ['Der Schlüssel (API-Key) ist wie ein persönliches Passwort für den KI-Anbieter. Du bekommst ihn bei Google (Gemini) oder OpenAI. Er wird verschlüsselt auf diesem PC gespeichert. Ohne Schlüssel funktionieren Karte, Aufträge und Warnungen trotzdem, nur die KI-Stimmen fehlen. Der Schlüssel aus der Web-App wird nicht automatisch übernommen.', 'The key (API key) is like a personal password for the AI provider. You get it from Google (Gemini) or OpenAI. It is stored encrypted on this PC. Without it, map, missions and warnings still work, only the AI voices are missing. The key from the web app is not transferred automatically.'],
      setup: 'key', warn: ['Beim Speichern startet ein laufender Tracker kurz neu. Am besten vor dem Flug erledigen.', 'Saving briefly restarts a running tracker. Best done before the flight.'] },
    { id: 'start', icon: 'play', title: ['Startverhalten', 'Start behaviour'], panels: ['trackerModuleSummary'],
      lead: ['Lege fest, was beim Öffnen dieses Programms passiert.', 'Choose what happens when you open this program.'] },
    { id: 'audio', icon: 'sound', group: ['Ton', 'Sound'], title: ['Stimmen & Warnungen', 'Voices & warnings'], panels: ['voiceProviderSelect'],
      lead: ['Wo du Ansagen hörst, wie laut sie sind und welche du hören möchtest.', 'Where you hear announcements, how loud they are and which ones you want.'],
      info: ['Wähle als „PC-Ausgang“ das Gerät, das du beim Fliegen benutzt, zum Beispiel dein Headset. Die Einstellungen werden aktiv, sobald der Tracker läuft.', 'As “PC output”, choose the device you use while flying, for example your headset. The settings become active once the tracker is running.'] },
    { id: 'music', icon: 'music', title: ['Musik', 'Music'], panels: ['voiceProviderSelect'],
      lead: ['Musik im Cockpit, die bei Ansagen von selbst leiser wird.', 'Music in the cockpit that gets quieter by itself during announcements.'],
      info: ['Es wird dein normaler Musikplayer gesteuert, zum Beispiel Spotify. Öffne ihn und starte die Musik, dann erscheint er hier in der Liste.', 'This controls your normal music player, for example Spotify. Open it and start the music, then it appears in this list.'] },
    { id: 'radio', icon: 'radio', title: ['Funk-Pause', 'Radio hold'], panels: ['voiceProviderSelect'],
      lead: ['Sprichst du im Funk, werden Stimmen und Musik für dich still.', 'When you talk on the radio, voices and music stay quiet for you.'],
      info: ['Nur nötig, wenn du mit Online-Funk fliegst (zum Beispiel VATSIM, IVAO oder Discord). Einschalten, deinen Sprech-Knopf anlernen, fertig.', 'Only needed if you fly with online radio (for example VATSIM, IVAO or Discord). Switch on, teach your talk button, done.'] },
    { id: 'efb', icon: 'tablet', group: ['Im Simulator', 'In the simulator'], title: ['Cockpit-Tablet (EFB)', 'Cockpit tablet (EFB)'], panels: ['efbModuleSummary'],
      lead: ['Bringt Karte, Route und Aufträge direkt ins Tablet im Cockpit.', 'Brings map, route and missions straight to the tablet in the cockpit.'],
      info: ['EFB heißt „Electronic Flight Bag“: das Tablet im Cockpit von MSFS 2024. Das Paket enthält auch das Fenster in der Symbolleiste. Empfehlenswert für alle, die nicht zum Browser wechseln möchten oder in VR fliegen.', 'EFB means “Electronic Flight Bag”: the tablet in the MSFS 2024 cockpit. The package also contains the toolbar window. Recommended if you do not want to switch to the browser or fly in VR.'],
      warn: ['Vor dem Installieren den Flugsimulator ganz schließen.', 'Close the flight simulator completely before installing.'] },
    { id: 'homebase', icon: 'hangar', title: ['Figuren & Hangar', 'People & hangar'], panels: ['assetModuleSummary'],
      lead: ['Sichtbare Personen, Fracht und Hangars in der Simulatorwelt.', 'Visible people, cargo and hangars in the simulator world.'],
      info: ['Das „Homebase Asset Pack“ enthält die 3D-Modelle, zum Beispiel deinen Hangar und Personen am Boden. Ohne das Paket können diese Modelle im Simulator nicht erscheinen.', 'The “Homebase Asset Pack” contains the 3D models, for example your hangar and people on the ground. Without it, these models cannot appear in the simulator.'],
      warn: ['Vor dem Installieren den Flugsimulator ganz schließen.', 'Close the flight simulator completely before installing.'] },
    { id: 'autostart', icon: 'list', title: ['Autostart', 'Autostart'], panels: ['autostartModuleSummary'],
      lead: ['Ein Knopf startet Tracker, Simulator und deine übrigen Programme.', 'One button starts tracker, simulator and your other programs.'],
      info: ['Praktisch, wenn du vor jedem Flug mehrere Programme öffnest. Einmal einrichten, danach genügt der Knopf „Tracker & Sim starten“ auf der Übersicht.', 'Handy if you open several programs before each flight. Set it up once, then the “Start tracker & sim” button on the overview is all you need.'] },
    { id: 'fleet', icon: 'fleet', group: ['Extras', 'Extras'], title: ['Vereinsflotte', 'Club fleet'], panels: ['wiliModuleSummary'],
      lead: ['Teile deine abgestellten Flugzeuge mit deiner Crew.', 'Share your parked aircraft with your crew.'],
      info: ['Nur nötig, wenn du in einer Crew bist und alle den Zusatz „Where I Left It“ für MSFS 2024 benutzen.', 'Only needed if you are in a crew and everyone uses the add-on “Where I Left It” for MSFS 2024.'] },
    { id: 'bridge', icon: 'motion', title: ['A2A Telemetry Bridge', 'A2A Telemetry Bridge'], panels: ['bridgeModuleSummary'],
      lead: ['Verbindet AccuSim-Flugzeuge mit einer Bewegungsplattform.', 'Connects AccuSim aircraft with a motion platform.'],
      info: ['Nur nötig mit einem Bewegungssystem, das DRSM benutzt. Ohne solche Hardware kannst du diese Seite überspringen.', 'Only needed with a motion system that uses DRSM. Without such hardware you can skip this page.'] },
    { id: 'updates', icon: 'update', group: ['Programm', 'Program'], title: ['Updates', 'Updates'], panels: ['trackerModuleSummary', 'desktopModuleSummary'],
      lead: ['Halte das Programm aktuell und wähle, ob du Testversionen möchtest.', 'Keep the program up to date and choose whether you want test versions.'],
      info: ['Es gibt zwei Teile: die „Tracker-Engine“ verbindet sich mit dem Simulator, die „Desktop-App“ ist dieses Fenster. Ihre Versionsnummern sind unterschiedlich, das ist normal. „Stable“ ist erprobt, „Alpha“ bekommt Neues früher und kann Fehler enthalten.', 'There are two parts: the “tracker engine” connects to the simulator, the “desktop app” is this window. Their version numbers differ, which is normal. “Stable” is proven, “Alpha” gets new things earlier and may contain errors.'] },
    { id: 'help', icon: 'help', title: ['Hilfe & Diagnose', 'Help & diagnostics'], panels: ['trackerModuleSummary'],
      lead: ['Wenn etwas nicht klappt: hier findest du Werkzeuge und Protokolle.', 'If something does not work: tools and logs are here.'],
      info: ['Keine Sorge: Anschauen kann nichts kaputt machen. Der „Harte Missionsreset“ ist nur für den Fall, dass ein Auftrag wirklich festhängt.', 'Do not worry: looking around cannot break anything. The “hard mission reset” is only for a mission that is really stuck.'], link: ['guide', 'Ausführliche Anleitung öffnen', 'Open detailed guide'] }
  ];

  // Short explanations behind the round "?" next to a control.
  const tips = {
    pilotIdInput: ['Genau dieselbe Schreibweise wie in der Web-App.', 'Exactly the same spelling as in the web app.'],
    pinInput: ['Die 4 bis 8 Ziffern, die du in der Web-App festgelegt hast. Das ist nicht der KI-Schlüssel.', 'The 4 to 8 digits you chose in the web app. This is not the AI key.'],
    voiceProviderSelect: ['Der Anbieter, bei dem du den Schlüssel erstellt hast. Gemini = Google.', 'The provider where you created the key. Gemini = Google.'],
    voiceApiKeyInput: ['Eine lange Zeichenfolge. Am besten kopieren und hier einfügen (Strg + V).', 'A long string of characters. Best copied and pasted here (Ctrl + V).'],
    autoStartTrackerCheckbox: ['Empfohlen: Dann musst du nicht jedes Mal auf „Tracker starten“ klicken.', 'Recommended: you do not have to click “Start tracker” every time.'],
    startMinimizedCheckbox: ['Das Fenster bleibt verborgen. Du findest das Programm rechts unten neben der Windows-Uhr.', 'The window stays hidden. You find the program at the bottom right next to the Windows clock.'],
    runtimeChannelSelect: ['Im Zweifel „Stable“. Du kannst jederzeit zurückwechseln.', 'If in doubt, “Stable”. You can switch back at any time.'],
    audioTargetSelect: ['Welches Gerät die Ansagen abspielt. „PC“ ist für die meisten richtig.', 'Which device plays the announcements. “PC” is right for most.'],
    audioHardwareSelect: ['Deine Lautsprecher oder dein Headset. Fehlt etwas, „Ausgänge aktualisieren“ drücken.', 'Your speakers or headset. If something is missing, press “Refresh outputs”.'],
    audioPaxStyle: ['„Intercom“ klingt wie über das Headset im Flugzeug, „Klar“ ohne Effekt.', '“Intercom” sounds like through the aircraft headset, “Clear” has no effect.'],
    audioTerrain: ['Warnt, wenn Gelände voraus zu hoch ist.', 'Warns when terrain ahead is too high.'],
    audioAirspace: ['Warnt, bevor du in einen Luftraum einfliegst.', 'Warns before you enter an airspace.'],
    audioAirspaceVertical: ['Warnt auch, wenn über oder unter dir ein Luftraum beginnt.', 'Also warns when an airspace begins above or below you.'],
    audioTraffic: ['Warnt vor anderen Flugzeugen in der Nähe.', 'Warns about other aircraft nearby.'],
    mediaDuckFactor: ['So viel von der Musik bleibt während einer Ansage hörbar.', 'How much of the music stays audible during an announcement.'],
    radioHoldLearn: ['Klicken und dann den Sprech-Knopf am Joystick oder auf der Tastatur drücken.', 'Click, then press the talk button on your joystick or keyboard.'],
    radioHoldDetectEnabled: ['Für Programme wie Discord: Spricht dort jemand, pausieren die Ansagen.', 'For programs like Discord: when someone talks there, announcements pause.'],
    radioHoldResume: ['Zeit nach dem Loslassen des Knopfs. So hörst du noch die Antwort im Funk.', 'Time after releasing the button, so you can still hear the radio reply.'],
    efbAutoUpdateCheckbox: ['Empfohlen: Passt Tablet und Tracker automatisch aneinander an.', 'Recommended: keeps tablet and tracker matched automatically.'],
    efbRepairButton: ['Lädt das Paket neu herunter. Hilft, wenn das Tablet leer bleibt.', 'Downloads the package again. Helps if the tablet stays empty.'],
    assetRepairButton: ['Lädt das Paket neu herunter. Hilft, wenn Modelle fehlen.', 'Downloads the package again. Helps if models are missing.'],
    autostartEnabledCheckbox: ['Startet nichts beim Hochfahren von Windows, sondern nur auf Knopfdruck.', 'Does not start anything with Windows, only when you press the button.'],
    autostartDetectSimButton: ['Sucht den Flugsimulator auf diesem PC (Steam und Microsoft Store).', 'Looks for the flight simulator on this PC (Steam and Microsoft Store).'],
    wiliAutoSyncCheckbox: ['Gleicht die Flotte ohne dein Zutun mit der Crew ab.', 'Keeps the fleet in step with the crew without you doing anything.'],
    clearMapTileCacheButton: ['Löscht nur zwischengespeicherte Kartenbilder. Sie werden bei Bedarf neu geladen.', 'Only deletes cached map images. They are loaded again when needed.'],
    aptTestLogButton: ['Zeigt die Protokolldatei, die du bei Problemen an uns weitergeben kannst.', 'Shows the log file you can pass on to us when there are problems.'],
    openFolderButton: ['Öffnet den Ordner mit deinen Einstellungen und Protokollen.', 'Opens the folder with your settings and logs.']
  };

  let state = null;
  let current = 'home';
  let view = 'compact';
  // The setup guide shows the large window without changing the saved view.
  let forcedView = '';

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(text, className, onClick) {
    const node = el('button', className, text);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  }
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', icons[name]);
    svg.append(path);
    return svg;
  }
  const panelOf = (id) => $(id).closest('[data-module-panel]');
  const allPanels = () => [...document.querySelectorAll('[data-module-panel]')];
  const isFull = () => view === 'full';

  // ---- What is ready? (menu dots and overview) ----
  const running = () => ['starting', 'running', 'stopping'].includes(state?.tracker?.process);
  function packageStatus(pack) {
    if (!pack?.installed) return 'open';
    return pack.updateAvailable || pack.installedComplete === false ? 'todo' : 'ok';
  }
  function pageStatus(id) {
    const settings = state?.settings || {};
    if (id === 'account') return settings.pilotId && settings.hasPin ? 'ok' : 'todo';
    if (id === 'aikey') return settings.hasVoiceApiKey ? 'ok' : 'open';
    if (id === 'efb') return packageStatus(state?.efbPackage);
    if (id === 'homebase') return packageStatus(state?.homebaseAssets);
    if (id === 'bridge') return state?.bridge?.installed ? (state.bridge.updateAvailable ? 'todo' : 'ok') : '';
    if (id === 'autostart') return state?.autostart?.enabled ? 'ok' : '';
    if (id === 'radio') return settings.radioHold?.enabled ? 'ok' : '';
    if (id === 'fleet') return state?.wiliFleet?.enabled ? (state.wiliFleet.phase === 'error' ? 'todo' : 'ok') : '';
    if (id === 'updates') return [state?.update?.phase, state?.desktopUpdate?.phase].some((phase) => ['choice-required', 'ready', 'error'].includes(phase)
      && !(phase === 'ready' && state?.desktopUpdate?.phase !== 'ready')) ? 'todo' : '';
    return '';
  }
  const statusLabel = (status) => ({ ok: L('Eingerichtet', 'Set up'), todo: L('Bitte ansehen', 'Needs attention'), open: L('Noch nicht eingerichtet', 'Not set up yet') }[status] || '');

  // ---- Menu ----
  function buildNav() {
    const nav = $('sideNav');
    nav.setAttribute('aria-label', L('Menü', 'Menu'));
    const list = el('div', 'side-nav-list');
    for (const page of pages) {
      if (page.group?.[0]) list.append(el('p', 'side-nav-group', L(...page.group)));
      const item = button('', 'side-nav-item', () => show(page.id));
      item.dataset.page = page.id;
      item.append(icon(page.icon), el('span', 'side-nav-text', L(...page.title)), el('span', 'side-nav-dot'));
      list.append(item);
    }
    const foot = el('div', 'side-nav-foot');
    foot.append(
      button(L('Einrichtung starten', 'Start setup guide'), 'text-button', () => window.GAOnboarding.open()),
      button(L('Kompakte Ansicht', 'Compact view'), 'text-button', () => setView('compact'))
    );
    nav.replaceChildren(list, foot);
  }

  function buildSwitchRow() {
    $('viewSwitchRow').replaceChildren(
      button(L('Große Ansicht mit Erklärungen', 'Large view with explanations'), 'secondary-button compact-button', () => setView('full')),
      button(L('Einrichtung', 'Setup guide'), 'text-button', () => window.GAOnboarding.open())
    );
  }

  function buildPageHeader() {
    const page = pages.find((entry) => entry.id === current);
    const header = $('pageHeader');
    const nodes = [el('h2', 'page-title', L(...page.title)), el('p', 'page-lead', L(...page.lead))];
    if (page.info) {
      const box = el('div', 'info-box');
      box.append(el('strong', '', L('Gut zu wissen', 'Good to know')), el('p', '', L(...page.info)));
      if (page.link) box.append(button(`${L(page.link[1], page.link[2])} ↗`, 'text-button', () => api.openHelpLink(page.link[0])));
      if (page.setup) box.append(button(L('Schritt für Schritt: So bekomme ich einen Schlüssel', 'Step by step: how to get a key'), 'text-button', () => window.GAOnboarding.open(page.setup)));
      nodes.push(box);
    }
    if (page.warn) nodes.push(el('p', 'warn-box', L(...page.warn)));
    header.replaceChildren(...nodes);
  }

  function statusCard(title, level, value, text) {
    const card = el('div', `status-card level-${level}`);
    const head = el('div', 'status-card-head');
    head.append(el('span', 'status-card-dot'), el('span', '', title));
    card.append(head, el('strong', '', value), el('p', '', text));
    return card;
  }

  let overviewSignature = '';
  function renderOverview() {
    const tracker = state?.tracker || {};
    const on = running();
    const credentials = pageStatus('account') === 'ok';
    const online = tracker.relay === 'connected';
    const sim = tracker.simulator === 'connected';
    const telemetry = tracker.telemetry || 'off';
    const items = ['account', 'aikey', 'efb', 'homebase'].map((id) => [id, pageStatus(id)]);
    const signature = JSON.stringify([on, tracker.process, credentials, online, sim, telemetry, items, window.GAI18n?.getLanguage()]);
    if (signature === overviewSignature) return;
    overviewSignature = signature;

    const cards = el('div', 'status-cards');
    cards.append(
      tracker.process === 'error'
        ? statusCard('Tracker', 'bad', L('Fehler', 'Error'), L('Der Tracker konnte nicht starten. Details stehen unter „Hilfe & Diagnose“.', 'The tracker could not start. See “Help & diagnostics” for details.'))
        : statusCard('Tracker', on ? 'good' : 'idle', on ? L('Läuft', 'Running') : L('Aus', 'Off'),
          on ? L('Das Programm arbeitet im Hintergrund.', 'The program is working in the background.')
            : credentials ? L('Drücke „Tracker starten“, wenn du fliegen möchtest.', 'Press “Start tracker” when you want to fly.')
              : L('Melde dich zuerst mit Pilot-ID und PIN an.', 'Sign in with pilot ID and PIN first.')),
      statusCard(L('Internet', 'Internet'), online ? 'good' : on ? 'wait' : 'idle', online ? L('Verbunden', 'Connected') : on ? L('Verbindet …', 'Connecting …') : L('Getrennt', 'Not connected'),
        online ? L('Web-App und Tablet können deine Daten empfangen.', 'Web app and tablet can receive your data.') : L('Wird beim Start des Trackers aufgebaut.', 'Established when the tracker starts.')),
      statusCard(L('Flugsimulator', 'Flight simulator'), sim ? 'good' : on ? 'wait' : 'idle', sim ? L('Verbunden', 'Connected') : on ? L('Wartet', 'Waiting') : L('Getrennt', 'Not connected'),
        sim ? L('Der Simulator ist geöffnet und verbunden.', 'The simulator is open and connected.') : on ? L('Starte jetzt den Flugsimulator.', 'Start the flight simulator now.') : L('Verbindet sich, sobald der Tracker läuft.', 'Connects once the tracker is running.')),
      statusCard(L('Flugdaten', 'Flight data'), telemetry === 'live' ? 'good' : on ? 'wait' : 'idle',
        { live: 'Live', hibernate: L('Pausiert', 'Paused'), link: L('Bereit', 'Ready') }[telemetry] || L('Keine', 'None'),
        { live: L('Deine Position wird übertragen. Guten Flug!', 'Your position is being sent. Have a good flight!'), hibernate: L('Ruht im Menü oder bei Pause und wacht von selbst auf.', 'Rests in the menu or on pause and wakes up by itself.'), link: L('Lade im Simulator einen Flug.', 'Load a flight in the simulator.') }[telemetry]
          || L('Erscheinen, sobald du im Cockpit sitzt.', 'Appear once you are sitting in the cockpit.'))
    );

    const list = el('div', 'checklist');
    list.append(el('h3', '', L('Deine Einrichtung', 'Your setup')));
    for (const [id, status] of items) {
      const page = pages.find((entry) => entry.id === id);
      const row = button('', `checklist-row status-${status}`, () => show(id));
      const text = el('span', 'checklist-text');
      text.append(el('strong', '', L(...page.title)), el('small', '', L(...page.lead)));
      row.append(el('span', 'checklist-mark', status === 'ok' ? '✓' : status === 'todo' ? '!' : ''), text,
        el('span', 'checklist-state', status === 'open' ? L('Optional', 'Optional') : statusLabel(status)));
      list.append(row);
    }
    $('overviewPage').replaceChildren(cards, list);
  }

  // ---- "?" tips ----
  function buildTips() {
    for (const node of document.querySelectorAll('.help-dot')) node.remove();
    for (const [id, text] of Object.entries(tips)) {
      const control = $(id);
      if (!control) continue;
      // Buttons explain themselves on hover, without a "?" between the buttons.
      if (control.tagName === 'BUTTON') {
        control.dataset.tip = L(...text);
        if (!control.dataset.tipBound) {
          control.dataset.tipBound = '1';
          for (const event of ['mouseenter', 'focus']) control.addEventListener(event, () => { if (isFull()) showTip(control); });
          for (const event of ['mouseleave', 'blur', 'click']) control.addEventListener(event, hideTip);
        }
        continue;
      }
      const dot = el('button', 'help-dot', '?');
      dot.type = 'button';
      dot.dataset.tip = L(...text);
      dot.setAttribute('aria-label', `${L('Erklärung', 'Explanation')}: ${dot.dataset.tip}`);
      // Inside a label a click would switch the control.
      dot.addEventListener('click', (event) => { event.preventDefault(); event.stopPropagation(); showTip(dot); });
      dot.addEventListener('mouseenter', () => showTip(dot));
      dot.addEventListener('focus', () => showTip(dot));
      dot.addEventListener('mouseleave', hideTip);
      dot.addEventListener('blur', hideTip);
      const label = control.closest('label') || (control.id && document.querySelector(`label[for="${control.id}"]`));
      const strong = label?.querySelector('strong');
      if (strong) strong.after(dot);
      else if (label?.querySelector(':scope > span:not(.toggle-control)')) label.querySelector(':scope > span:not(.toggle-control)').after(dot);
      else if (label) label.append(dot);
      else control.after(dot);
    }
  }
  function showTip(dot) {
    const tip = $('helpTip');
    tip.textContent = dot.dataset.tip;
    tip.hidden = false;
    const box = dot.getBoundingClientRect();
    const left = Math.min(Math.max(12, box.left + box.width / 2 - tip.offsetWidth / 2), window.innerWidth - tip.offsetWidth - 12);
    const above = box.top - tip.offsetHeight - 8;
    tip.style.left = `${left}px`;
    tip.style.top = `${above > 8 ? above : box.bottom + 8}px`;
  }
  function hideTip() { $('helpTip').hidden = true; }

  // ---- Showing one page ----
  function applyPage() {
    const page = pages.find((entry) => entry.id === current);
    const shown = page.panels.map(panelOf);
    for (const panel of allPanels()) {
      const visible = shown.includes(panel);
      panel.classList.toggle('page-off', !visible);
      panel.open = visible;
    }
    document.querySelector('.module-stack').classList.toggle('multi', shown.length > 1);
    for (const node of document.querySelectorAll('[data-part]')) node.classList.toggle('part-off', !node.dataset.part.split(' ').includes(page.id));
    // The panel of a page keeps its own small headings only when the page header does not say the same.
    document.body.dataset.page = page.id;
    document.querySelector('.audio-subpanel').open = page.id === 'audio';
    $('overviewPage').hidden = page.id !== 'home';
    for (const item of document.querySelectorAll('.side-nav-item')) {
      if (item.dataset.page === page.id) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
    buildPageHeader();
    hideTip();
  }
  function show(id) {
    if (!pages.some((page) => page.id === id)) return;
    current = id;
    if (!isFull()) return;
    applyPage();
    document.querySelector('.main-pane').scrollTop = 0;
  }

  function applyView(next) {
    if (next === view && document.body.dataset.view) return;
    view = next;
    document.body.dataset.view = view;
    $('sideNav').hidden = !isFull();
    $('pageHeader').hidden = !isFull();
    $('viewSwitchRow').hidden = isFull();
    if (isFull()) applyPage();
    else {
      $('overviewPage').hidden = true;
      document.querySelector('.audio-subpanel').open = false;
      for (const panel of allPanels()) panel.open = false;
      hideTip();
    }
  }
  async function setView(next) {
    // Holds the view until the saved setting has followed (status messages arrive in between).
    forcedView = next;
    applyView(next);
    try { await api.setWindowView(next, true); } finally { forcedView = ''; }
  }
  // Used by the setup guide: large while it is open, then back to the saved view.
  async function borrow(active) {
    forcedView = active ? 'full' : '';
    const next = active ? 'full' : (state?.settings?.windowView === 'compact' ? 'compact' : 'full');
    if (next === view) return;
    applyView(next);
    await api.setWindowView(next, false);
  }

  function rebuildTexts() {
    buildNav();
    buildSwitchRow();
    buildTips();
    overviewSignature = '';
    if (isFull()) applyPage();
    renderStatus();
  }
  function renderStatus() {
    if (!state) return;
    for (const item of document.querySelectorAll('.side-nav-item')) {
      const status = pageStatus(item.dataset.page);
      const dot = item.querySelector('.side-nav-dot');
      dot.className = `side-nav-dot ${status}`;
      item.title = statusLabel(status);
    }
    renderOverview();
  }
  function render(next) {
    state = next;
    applyView(forcedView || (state?.settings?.windowView === 'compact' ? 'compact' : 'full'));
    renderStatus();
  }

  window.GADesktopView = { show, setView, borrow, isFull, el, button, L, pageStatus: (id) => pageStatus(id), getState: () => state, _dT };
  rebuildTexts();
  if (window.GAI18n) window.GAI18n.onChange(rebuildTexts);
  document.querySelector('.main-pane').addEventListener('scroll', hideTip);
  api.onStateChanged(render);
  api.getState().then(render);
})();
