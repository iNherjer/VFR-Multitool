// Setup guide for new pilots. Can be skipped at any time and opened again later.
// Everything is saved through the same functions as in the normal window.
(function () {
  'use strict';
  const api = window.trackerDesktop;
  const ui = window.GADesktopView;
  const { el, button, L, _dT } = ui;
  const dialog = document.getElementById('onboardingDialog');
  const steps = ['welcome', 'key', 'account', 'parts', 'comfort', 'done'];
  const titles = {
    welcome: ['Willkommen', 'Welcome'], key: ['KI-Stimmen', 'AI voices'], account: ['Anmeldung', 'Sign-in'],
    parts: ['Bausteine', 'Building blocks'], comfort: ['Bequem starten', 'Easy start'], done: ['Fertig', 'Done']
  };
  let step = 'welcome';
  let provider = 'gemini';
  let keyPath = '';
  let accountPath = '';
  let autoOpened = false;
  // Typed text survives switching between the answers of a step, never a closed guide.
  let draft = {};
  let busy = false;
  let notice = {};
  let refreshParts = null;

  const settings = () => ui.getState()?.settings || {};
  function para(text, className = '') { return el('p', className, text); }
  function list(items) {
    const node = el('ol', 'ob-steps');
    for (const item of items) node.append(el('li', '', item));
    return node;
  }
  const link = (name, text) => button(`${text} ↗`, 'secondary-button', () => api.openHelpLink(name));
  function choice(options, value, onPick) {
    const group = el('div', 'ob-choices');
    group.setAttribute('role', 'group');
    for (const [id, title, text] of options) {
      const node = button('', 'ob-choice', () => { onPick(id); render(); });
      node.setAttribute('aria-pressed', String(id === value));
      node.append(el('strong', '', title));
      if (text) node.append(el('small', '', text));
      group.append(node);
    }
    return group;
  }
  function field(labelText, name, attributes) {
    const label = el('label', 'ob-field');
    const input = document.createElement('input');
    for (const [key, value] of Object.entries(attributes)) input.setAttribute(key, value);
    input.value = draft[name] || '';
    input.addEventListener('input', () => { draft[name] = input.value; });
    label.append(el('span', '', labelText), input);
    return label;
  }
  function reveal(labelNode, text) {
    const input = labelNode.querySelector('input');
    const toggle = button(text, 'text-button', () => { input.type = input.type === 'password' ? 'text' : 'password'; });
    labelNode.append(toggle);
    return labelNode;
  }
  function message(name) {
    const node = para(notice[name]?.text || '', `form-message ob-message ${notice[name]?.kind || ''}`);
    node.setAttribute('role', 'status');
    return node;
  }
  function form(name, fields, submitText, onSubmit) {
    const node = el('form', 'ob-form');
    const submit = el('button', 'primary-button', submitText);
    submit.type = 'submit';
    submit.disabled = busy;
    const status = message(name);
    node.append(...fields, submit, status);
    node.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (busy) return;
      busy = true;
      submit.disabled = true;
      status.className = 'form-message ob-message';
      status.textContent = L('Einen Moment …', 'One moment …');
      let result;
      try { result = await onSubmit(); } catch (error) { result = { ok: false, message: String(error?.message || error) }; }
      busy = false;
      notice = { [name]: { kind: result.ok ? 'success' : 'error', text: _dT(result.message || L('Das hat nicht geklappt.', 'That did not work.')) } };
      render();
    });
    return node;
  }

  const content = {
    welcome() {
      const flow = el('div', 'ob-flow');
      const node = (title, text, main) => {
        const box = el('div', `ob-flow-box ${main ? 'main' : ''}`);
        box.append(el('strong', '', title), el('small', '', text));
        return box;
      };
      flow.append(
        node(L('Flugsimulator', 'Flight simulator'), L('Hier fliegst du', 'Where you fly')), el('span', 'ob-arrow', '→'),
        node('Tracker', L('Dieses Programm verbindet alles', 'This program connects everything'), true), el('span', 'ob-arrow', '→'),
        node(L('Web-App & Cockpit', 'Web app & cockpit'), L('Karte, Aufträge, Stimmen', 'Map, missions, voices')));
      const language = el('div', 'ob-language');
      for (const [id, text] of [['de', 'Deutsch'], ['en', 'English']]) {
        const item = button(text, 'ob-pill', () => api.setUiLanguage(id));
        item.setAttribute('aria-pressed', String((settings().uiLanguage === 'en' ? 'en' : 'de') === id));
        language.append(item);
      }
      return [
        para(L('Schön, dass du da bist! In wenigen Minuten ist alles eingerichtet. Wir erklären jeden Schritt, und du kannst jeden überspringen.', 'Good to have you here! Everything is set up in a few minutes. We explain each step, and you can skip any of them.'), 'ob-lead'),
        language, flow,
        para(L('Das richten wir gemeinsam ein:', 'What we will set up together:')),
        list([
          L('KI-Stimmen für Passagiere und Dispatcher (freiwillig)', 'AI voices for passengers and dispatcher (optional)'),
          L('Anmeldung mit deiner Pilot-ID und PIN', 'Sign-in with your pilot ID and PIN'),
          L('Bausteine für den Flugsimulator: Cockpit-Tablet und 3D-Modelle (freiwillig)', 'Building blocks for the flight simulator: cockpit tablet and 3D models (optional)'),
          L('Was beim Start automatisch passieren soll', 'What should happen automatically at start')
        ])
      ];
    },
    key() {
      const saved = settings().hasVoiceApiKey;
      const nodes = [para(L('Mit einem KI-Schlüssel (API-Key) sprechen deine Passagiere passend zu deinem Flug. Der Schlüssel ist wie ein persönliches Passwort, mit dem dieses Programm den KI-Dienst von Google oder OpenAI nutzen darf.', 'With an AI key (API key), your passengers talk to match your flight. The key is like a personal password that lets this program use the AI service of Google or OpenAI.'), 'ob-lead')];
      nodes.push(para(L('Gut zu wissen: Aus Sicherheitsgründen wird der Schlüssel nicht mit deinem Konto übertragen. Du trägst ihn auf jedem Gerät einmal ein, also auch hier, wenn er in der Web-App schon steht.', 'Good to know: for security, the key is not transferred with your account. You enter it once on every device, so here too, even if the web app already has it.'), 'ob-box'));
      if (saved) nodes.push(para(L('✓ Auf diesem PC ist bereits ein Schlüssel gespeichert. Du kannst einfach weitergehen oder ihn unten ersetzen.', '✓ A key is already saved on this PC. Just continue, or replace it below.'), 'ob-ok'));
      nodes.push(choice([
        ['have', L('Ich habe schon einen', 'I already have one'), L('Zum Beispiel in der Web-App', 'For example in the web app')],
        ['new', L('Ich habe noch keinen', 'I do not have one yet'), L('Wir zeigen dir, woher du ihn bekommst', 'We show you where to get it')],
        ['none', L('Erst mal ohne', 'Without it for now'), L('Geht auch später jederzeit', 'You can add it any time later')]
      ], keyPath, (id) => { keyPath = id; notice = {}; }));
      if (keyPath === 'none') {
        nodes.push(para(L('Kein Problem. Karte, Aufträge, Luftraum- und Geländewarnungen funktionieren auch so. Es fehlen nur die KI-Stimmen. Nachholen kannst du das im Menü unter „KI-Schlüssel“.', 'No problem. Map, missions, airspace and terrain warnings work anyway. Only the AI voices are missing. You can add the key later in the menu under “AI key”.'), 'ob-box'));
        return nodes;
      }
      if (!keyPath) return nodes;
      nodes.push(para(L('Welcher Anbieter?', 'Which provider?'), 'ob-question'), choice([
        ['gemini', 'Google Gemini', L('Mit einem Google-Konto', 'With a Google account')],
        ['openai', 'OpenAI', L('Die Firma hinter ChatGPT', 'The company behind ChatGPT')]
      ], provider, (id) => { provider = id; draft.key = ''; notice = {}; }));
      const box = el('div', 'ob-box');
      if (keyPath === 'have') {
        box.append(el('strong', '', L('So kommst du an deinen vorhandenen Schlüssel', 'How to get your existing key')),
          para(L('Die Web-App zeigt einen gespeicherten Schlüssel aus Sicherheitsgründen nur als Punkte an. Von dort lässt er sich meist nicht kopieren. So findest du ihn wieder:', 'For security, the web app shows a saved key only as dots, so it usually cannot be copied from there. This is how you find it again:')));
        box.append(list(provider === 'gemini' ? [
          L('Hast du ihn bei der Einrichtung der Web-App als Textdatei gespeichert, kopiere ihn von dort. Schau sonst in deinem Passwortmanager nach (Eintrag „GA Dispatcher Gemini API-Key“).', 'If you saved it as a text file when setting up the web app, copy it from there. Otherwise check your password manager (entry “GA Dispatcher Gemini API-Key”).'),
          L('Sonst: Google AI Studio mit demselben Google-Konto öffnen wie damals.', 'Otherwise: open Google AI Studio with the same Google account as before.'),
          L('In der Liste deinen Schlüssel anklicken und „Copy key“ (Schlüssel kopieren) wählen.', 'Click your key in the list and choose “Copy key”.'),
          L('Hier unten einfügen (Strg + V).', 'Paste it below (Ctrl + V).')
        ] : [
          L('Hast du ihn bei der Einrichtung der Web-App als Textdatei gespeichert, kopiere ihn von dort. Schau sonst in deinem Passwortmanager nach (Eintrag „GA Dispatcher OpenAI API-Key“).', 'If you saved it as a text file when setting up the web app, copy it from there. Otherwise check your password manager (entry “GA Dispatcher OpenAI API-Key”).'),
          L('OpenAI zeigt einen Schlüssel nur einmal beim Erstellen. Findest du ihn nicht mehr, erstelle einfach einen zweiten. Der alte bleibt in der Web-App gültig.', 'OpenAI shows a key only once when it is created. If you cannot find it, simply create a second one. The old one stays valid in the web app.'),
          L('Hier unten einfügen (Strg + V).', 'Paste it below (Ctrl + V).')
        ]));
      } else {
        box.append(el('strong', '', L('So bekommst du einen Schlüssel', 'How to get a key')));
        box.append(list(provider === 'gemini' ? [
          L('Auf „Google AI Studio öffnen“ klicken und mit deinem Google-Konto anmelden.', 'Click “Open Google AI Studio” and sign in with your Google account.'),
          L('„Create API key“ (API-Schlüssel erstellen) wählen. Fragt Google nach einem Projekt, nimm das angebotene oder lege ein neues an.', 'Choose “Create API key”. If Google asks for a project, take the one offered or create a new one.'),
          L('Den Schlüssel kopieren und hier unten einfügen (Strg + V).', 'Copy the key and paste it below (Ctrl + V).'),
          L('Tipp: Trage denselben Schlüssel auch in der Web-App unter Einstellungen ein, dann schreibt die KI auch deine Aufträge.', 'Tip: enter the same key in the web app settings too, then the AI also writes your missions.')
        ] : [
          L('Auf „OpenAI öffnen“ klicken und anmelden oder registrieren.', 'Click “Open OpenAI” and sign in or register.'),
          L('„Create new secret key“ wählen und den Schlüssel sofort kopieren. Er wird nur dieses eine Mal gezeigt.', 'Choose “Create new secret key” and copy it right away. It is shown only this once.'),
          L('Prüfe unter „Billing“, ob Guthaben vorhanden ist. Ein ChatGPT-Abo reicht dafür nicht aus.', 'Check under “Billing” that you have credit. A ChatGPT subscription is not enough.'),
          L('Den Schlüssel hier unten einfügen (Strg + V).', 'Paste the key below (Ctrl + V).')
        ]));
      }
      const links = el('div', 'ob-links');
      if (provider === 'gemini') links.append(link('gemini', L('Google AI Studio öffnen', 'Open Google AI Studio')));
      else links.append(link('openai', L('OpenAI öffnen', 'Open OpenAI')), link('openaiBilling', L('Guthaben prüfen', 'Check credit')));
      box.append(links);
      nodes.push(box, form('key', [reveal(field(provider === 'gemini' ? 'Gemini API-Key' : 'OpenAI API-Key', 'key', { type: 'password', maxlength: '1024', autocomplete: 'off', spellcheck: 'false', placeholder: L('Schlüssel hier einfügen', 'Paste key here') }), L('Anzeigen', 'Show'))],
        L('Schlüssel speichern', 'Save key'), async () => {
          const result = await api.saveVoiceCredentials(provider, String(draft.key || '').trim());
          if (!result?.ok) return { ok: false, message: result?.message };
          draft.key = '';
          return { ok: true, message: L('Gespeichert und auf diesem PC verschlüsselt. Ob der Anbieter ihn annimmt, zeigt sich bei der ersten Ansage.', 'Saved and encrypted on this PC. Whether the provider accepts it shows with the first announcement.') };
        }),
        para(L('Je nach Anbieter und Nutzung können Kosten entstehen. Kontingent und Preise siehst du beim Anbieter. Gib den Schlüssel nicht weiter und zeige ihn nicht auf Screenshots. Für Ansagen gehen die nötigen Texte an den Anbieter.', 'Depending on provider and use, costs may arise. Check quota and prices with the provider. Do not share the key or show it in screenshots. For announcements, the necessary text is sent to the provider.'), 'ob-note'));
      return nodes;
    },
    account() {
      const signedIn = Boolean(settings().pilotId && settings().hasPin);
      const nodes = [para(L('Deine Pilot-ID ist dein Name im Multitool, die PIN schützt ihn. Beides verbindet diesen PC mit deiner Web-App, deinem Tablet und deiner Crew.', 'Your pilot ID is your name in the Multitool, the PIN protects it. Together they connect this PC with your web app, your tablet and your crew.'), 'ob-lead')];
      if (signedIn) nodes.push(para(L(`✓ Du bist angemeldet als ${settings().pilotId}.`, `✓ You are signed in as ${settings().pilotId}.`), 'ob-ok'));
      nodes.push(choice([
        ['have', L('Ich habe schon eine Pilot-ID', 'I already have a pilot ID'), L('Aus der Web-App', 'From the web app')],
        ['new', L('Ich habe noch keine', 'I do not have one yet'), L('In zwei Minuten angelegt', 'Created in two minutes')]
      ], accountPath, (id) => { accountPath = id; notice = {}; }));
      if (!accountPath) return nodes;
      const box = el('div', 'ob-box');
      box.append(list(accountPath === 'new' ? [
        L('Auf „Web-App öffnen“ klicken. Sie öffnet sich in deinem Browser.', 'Click “Open web app”. It opens in your browser.'),
        L('Dort unten „Einstellungen“ öffnen und den Bereich „Pilot Identity & Sync“ suchen.', 'Open “Settings” at the bottom and find “Pilot Identity & Sync”.'),
        L('Eine eigene Pilot-ID und eine PIN aus 4 bis 8 Ziffern ausdenken und eintragen. Gut merken!', 'Think up your own pilot ID and a PIN of 4 to 8 digits and enter them. Remember them well!'),
        L('Auf „Login“ klicken. Damit ist dein Konto angelegt. Am besten auch „Auto-Sync“ einschalten.', 'Click “Login”. Your account is created. Best also switch on “Auto-Sync”.'),
        L('Zurückkommen und dieselben Daten hier eintragen.', 'Come back and enter the same data here.')
      ] : [
        L('Trage dieselbe Pilot-ID und PIN ein wie in der Web-App.', 'Enter the same pilot ID and PIN as in the web app.'),
        L('Pilot-ID vergessen? In der Web-App steht sie unter Einstellungen → Pilot Identity & Sync.', 'Forgot your pilot ID? In the web app it is under Settings → Pilot Identity & Sync.')
      ]));
      const links = el('div', 'ob-links');
      links.append(link('webapp', L('Web-App öffnen', 'Open web app')));
      box.append(links);
      if (draft.pilotId === undefined) draft.pilotId = settings().pilotId || '';
      nodes.push(box, form('account', [
        field(L('Pilot-ID', 'Pilot ID'), 'pilotId', { maxlength: '160', autocomplete: 'off', spellcheck: 'false', placeholder: 'Foxtrot-Mike-764' }),
        reveal(field('PIN', 'pin', { type: 'password', inputmode: 'numeric', maxlength: '8', autocomplete: 'off', placeholder: L('4–8 Ziffern', '4–8 digits') }), L('Anzeigen', 'Show'))
      ], L('Prüfen & verbinden', 'Check & connect'), async () => {
        const result = await api.saveCredentials(String(draft.pilotId || '').trim(), String(draft.pin || '').trim());
        if (!result?.ok) return { ok: false, message: result?.message };
        draft.pin = '';
        return { ok: true, message: L('Geschafft! Der Tracker kennt dich jetzt.', 'Done! The tracker knows you now.') };
      }));
      return nodes;
    },
    parts() {
      const nodes = [
        para(L('Diese Bausteine werden in deinen Flugsimulator eingebaut. Du entscheidest, was du möchtest. Nichts davon ist endgültig, du kannst alles später wieder entfernen.', 'These building blocks are added to your flight simulator. You decide what you want. Nothing is final, you can remove everything again later.'), 'ob-lead'),
        para(L('Wichtig: Bitte den Flugsimulator vorher ganz schließen.', 'Important: please close the flight simulator completely first.'), 'warn-box')
      ];
      const parts = [
        { state: () => ui.getState()?.efbPackage, install: () => api.installEfbPackage(false), recommend: true,
          title: L('Cockpit-Tablet (EFB)', 'Cockpit tablet (EFB)'), text: L('Karte, Route, Aufträge und Checklisten direkt im Tablet von MSFS 2024, dazu ein Fenster in der Symbolleiste.', 'Map, route, missions and checklists right in the MSFS 2024 tablet, plus a toolbar window.'),
          who: L('Für alle mit MSFS 2024, besonders in VR.', 'For everyone with MSFS 2024, especially in VR.') },
        { state: () => ui.getState()?.homebaseAssets, install: () => api.installHomebaseAssets(false), recommend: true,
          title: L('Figuren & Hangar', 'People & hangar'), text: L('3D-Modelle: Passagiere und Personen am Boden, Fracht, dein eigener Hangar.', '3D models: passengers and people on the ground, cargo, your own hangar.'),
          who: L('Für alle, die ihre Aufträge im Simulator auch sehen möchten.', 'For everyone who wants to see their missions in the simulator.') }
      ];
      const cards = el('div', 'ob-parts');
      const updaters = [];
      for (const part of parts) {
        const card = el('div', 'ob-part');
        const text = el('div', 'ob-part-text');
        const head = el('div', 'ob-part-head');
        head.append(el('strong', '', part.title), el('span', `mini-badge ${part.recommend ? 'choice-required' : ''}`, part.recommend ? L('Empfohlen', 'Recommended') : L('Nur bei Bedarf', 'Only if needed')));
        const status = para('', 'ob-part-status');
        status.setAttribute('role', 'status');
        text.append(head, para(part.text), para(part.who, 'ob-part-who'), status);
        let error = '';
        const action = button('', 'primary-button', async () => {
          error = '';
          action.disabled = true;
          try {
            const result = await part.install();
            if (result?.ok === false) error = result.message || '';
          } catch (failure) { error = String(failure?.message || failure); }
          update();
        });
        function update() {
          const pack = part.state() || {};
          const working = pack.busy === true || ['checking', 'working', 'downloading', 'starting', 'installer-launched'].includes(pack.phase);
          const ready = pack.installed && pack.installedComplete !== false && !pack.updateAvailable;
          action.textContent = ready ? L('✓ Installiert', '✓ Installed') : working ? L('Bitte warten …', 'Please wait …')
            : pack.installed ? L('Aktualisieren', 'Update') : L('Installieren', 'Install');
          action.disabled = working || ready || pack.remoteAvailable === false;
          status.className = `ob-part-status ${error || pack.phase === 'error' ? 'error' : ''}`;
          status.textContent = _dT(error || pack.message || '');
        }
        update();
        updaters.push(update);
        card.append(text, action);
        cards.append(card);
      }
      refreshParts = () => updaters.forEach((update) => update());
      nodes.push(cards);
      return nodes;
    },
    comfort() {
      const toggle = (title, text, checked, onChange) => {
        const row = el('label', 'toggle-row ob-toggle');
        const copy = el('span');
        copy.append(el('strong', '', title), el('small', '', text));
        const control = el('span', 'toggle-control');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = checked;
        input.addEventListener('change', () => onChange(input.checked));
        control.append(input, el('span', 'toggle-track'));
        row.append(copy, control);
        return row;
      };
      const start = (patch) => api.setStartupPreferences({
        autoStartTracker: settings().autoStartTracker !== false, startMinimized: settings().startMinimized === true,
        autoStartBridge: settings().autoStartBridge === true, stopBridgeWithTracker: settings().stopBridgeWithTracker !== false, ...patch
      });
      const modules = ['desktop', 'homebase', 'efb'];
      const automatic = settings().updatePolicy === 'automatic' && modules.every((name) => settings()[`${name}UpdatePolicy`] === 'automatic');
      return [
        para(L('Drei Schalter, damit du dich möglichst wenig kümmern musst. Alles lässt sich später im Menü ändern.', 'Three switches so you have to worry as little as possible. Everything can be changed later in the menu.'), 'ob-lead'),
        toggle(L('Tracker automatisch starten', 'Start tracker automatically'), L('Empfohlen. Sobald du dieses Programm öffnest, ist der Tracker bereit.', 'Recommended. As soon as you open this program, the tracker is ready.'), settings().autoStartTracker !== false, (value) => start({ autoStartTracker: value })),
        toggle(L('Updates automatisch installieren', 'Install updates automatically'), L('Empfohlen. Hält Tracker, dieses Fenster und installierte Bausteine aktuell. Sonst wirst du jedes Mal gefragt.', 'Recommended. Keeps tracker, this window and installed building blocks up to date. Otherwise you are asked each time.'), automatic, async (value) => {
          const policy = value ? 'automatic' : 'ask';
          await api.setUpdatePolicy(policy);
          for (const name of modules) await api.setModuleUpdatePolicy(name, policy);
        }),
        toggle(L('Unauffällig im Hintergrund starten', 'Start quietly in the background'), L('Das Fenster bleibt verborgen. Du findest das Programm als kleines Symbol rechts unten neben der Windows-Uhr.', 'The window stays hidden. You find the program as a small icon at the bottom right next to the Windows clock.'), settings().startMinimized === true, (value) => start({ startMinimized: value })),
        para(L('Gut zu wissen: Wenn du das Fenster schließt, läuft das Programm neben der Windows-Uhr weiter. Ganz beenden: Rechtsklick auf das Symbol → „Beenden“.', 'Good to know: when you close the window, the program keeps running next to the Windows clock. To quit: right-click the icon → “Beenden”.'), 'ob-box')
      ];
    },
    done() {
      const summary = el('div', 'ob-summary');
      for (const [id, label, target] of [['account', L('Anmeldung', 'Sign-in'), 'account'], ['aikey', L('KI-Stimmen', 'AI voices'), 'key'], ['efb', L('Cockpit-Tablet', 'Cockpit tablet'), 'parts'], ['homebase', L('Figuren & Hangar', 'People & hangar'), 'parts']]) {
        const ok = ui.pageStatus(id) === 'ok';
        const row = el('div', `ob-summary-row ${ok ? 'ok' : ''}`);
        row.append(el('span', 'checklist-mark', ok ? '✓' : ''), el('span', '', label));
        row.append(ok ? el('small', '', L('Bereit', 'Ready')) : button(L('Nachholen', 'Set up'), 'text-button', () => go(target)));
        summary.append(row);
      }
      const views = el('div', 'ob-choices');
      for (const [id, title, text] of [['full', L('Große Ansicht', 'Large view'), L('Mit Menü und Erklärungen', 'With menu and explanations')], ['compact', L('Kompakte Ansicht', 'Compact view'), L('Kleines Fenster mit dem Nötigsten', 'Small window with the essentials')]]) {
        const node = button('', 'ob-choice', () => finish(id));
        node.append(el('strong', '', title), el('small', '', text));
        views.append(node);
      }
      return [
        summary,
        para(L('Dein erster Flug', 'Your first flight'), 'ob-question'),
        list([
          L('Auf „Tracker starten“ klicken, falls er noch nicht läuft.', 'Click “Start tracker” if it is not running yet.'),
          L('Den Flugsimulator öffnen und einen Flug laden.', 'Open the flight simulator and load a flight.'),
          L('In der Web-App oder im Cockpit-Tablet einen Auftrag wählen. Los geht’s!', 'Choose a mission in the web app or the cockpit tablet. Off you go!')
        ]),
        para(L('Wie möchtest du weitermachen? Umschalten kannst du jederzeit.', 'How would you like to continue? You can switch at any time.'), 'ob-question'),
        views
      ];
    }
  };
  const headings = {
    welcome: ['Willkommen an Bord', 'Welcome aboard'], key: ['Stimmen, die zu deinem Flug passen', 'Voices that match your flight'],
    account: ['Melde dich an', 'Sign in'], parts: ['Was soll in deinen Simulator?', 'What goes into your simulator?'],
    comfort: ['Soll etwas automatisch gehen?', 'What should happen automatically?'], done: ['Alles bereit zum Abheben', 'Ready for take-off']
  };

  function go(next) {
    step = next;
    notice = {};
    render(true);
  }
  function satisfied() {
    if (step === 'key') return settings().hasVoiceApiKey || keyPath === 'none';
    if (step === 'account') return Boolean(settings().pilotId && settings().hasPin);
    if (step === 'parts') return ui.pageStatus('efb') === 'ok' || ui.pageStatus('homebase') === 'ok';
    return true;
  }
  let signature = '';
  function shownSignature() {
    return JSON.stringify([settings().uiLanguage, step, step === 'done' && ['account', 'aikey', 'efb', 'homebase'].map(ui.pageStatus), step === 'parts' && satisfied()]);
  }
  function render(moved = false) {
    if (!dialog.open) return;
    signature = shownSignature();
    refreshParts = null;
    const index = steps.indexOf(step);
    const rail = el('nav', 'ob-rail');
    rail.setAttribute('aria-label', L('Schritte', 'Steps'));
    rail.append(el('p', 'eyebrow', L('EINRICHTUNG', 'SETUP')));
    steps.forEach((id, position) => {
      const item = button('', `ob-rail-item ${position < index ? 'passed' : ''}`, () => go(id));
      if (id === step) item.setAttribute('aria-current', 'step');
      item.append(el('span', 'ob-rail-number', position < index ? '✓' : String(position + 1)), el('span', '', L(...titles[id])));
      rail.append(item);
    });
    const body = el('div', 'ob-body');
    const title = el('h2', '', L(...headings[step]));
    title.id = 'onboardingTitle';
    title.tabIndex = -1;
    body.append(el('p', 'eyebrow', L(`SCHRITT ${index + 1} VON ${steps.length}`, `STEP ${index + 1} OF ${steps.length}`)), title, ...content[step]());
    const foot = el('footer', 'ob-foot');
    foot.append(button(step === 'done' ? L('Schließen', 'Close') : L('Einrichtung überspringen', 'Skip setup'), 'text-button', () => close(step === 'done' ? 'done' : 'skipped')), el('span', 'ob-spacer'));
    if (index > 0) foot.append(button(L('Zurück', 'Back'), 'secondary-button', () => go(steps[index - 1])));
    if (index < steps.length - 1) {
      const text = index === 0 ? L('Los geht’s', 'Let’s go') : satisfied() ? L('Weiter', 'Next') : L('Später erledigen', 'Do it later');
      foot.append(button(text, satisfied() ? 'primary-button' : 'secondary-button', () => go(steps[index + 1])));
    }
    const scrollTop = dialog.querySelector('.ob-body')?.scrollTop || 0;
    const main = el('div', 'ob-main');
    main.append(body, foot);
    dialog.replaceChildren(rail, main);
    if (moved) title.focus();
    else body.scrollTop = scrollTop;
  }

  async function open(startStep = 'welcome') {
    if (dialog.open) return;
    step = steps.includes(startStep) ? startStep : 'welcome';
    draft = {};
    notice = {};
    keyPath = '';
    accountPath = '';
    provider = settings().voiceProvider === 'openai' ? 'openai' : 'gemini';
    await ui.borrow(true);
    dialog.showModal();
    render(true);
  }
  async function close(result, view) {
    draft = {};
    if (dialog.open) dialog.close();
    dialog.replaceChildren();
    // New pilots who skip land in the large window with its explanations.
    if (!view && !settings().onboarding && !settings().hasPin) view = 'full';
    await api.setOnboarding(result);
    if (view) await ui.setView(view);
    else await ui.borrow(false);
  }
  const finish = (view) => { ui.show('home'); return close('done', view); };
  // Escape must not throw away typed data; the skip button is always visible.
  dialog.addEventListener('cancel', (event) => event.preventDefault());

  api.onStateChanged((state) => {
    if (!dialog.open) return;
    if (refreshParts) refreshParts();
    // Rebuild only when something shown here changed, so typing is not interrupted.
    if (shownSignature() !== signature && !busy) render();
  });
  api.getState().then((state) => {
    const fresh = state?.settings && !state.settings.onboarding && !(state.settings.pilotId && state.settings.hasPin);
    if (fresh && !autoOpened) { autoOpened = true; void open(); }
  });
  window.GAOnboarding = { open };
})();
