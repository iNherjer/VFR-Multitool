// First-start setup of the web app: account, AI key, look, simulator. Same idea as the setup
// guide of the Windows app. The tour of the app itself is the separate tutorial (tutorial.js).
(function () {
    'use strict';
    const SETUP_SEEN_KEY = 'ga_setup_guide_seen_v1';
    // Set by the former combined tutorial: those pilots already know the app.
    const TUTORIAL_SEEN_KEY = 'ga_onboarding_seen_v1';
    const L = (de, en) => (window.GAI18n && window.GAI18n.getLanguage() === 'en' ? en : de);
    const steps = ['welcome', 'account', 'key', 'look', 'sim', 'done'];
    const titles = {
        welcome: ['Willkommen', 'Welcome'], account: ['Dein Konto', 'Your account'], key: ['KI-Geschichten', 'AI stories'],
        look: ['Aussehen', 'Look'], sim: ['Flugsimulator', 'Flight simulator'], done: ['Fertig', 'Done']
    };
    const headings = {
        welcome: ['Schön, dass du da bist!', 'Good to have you here!'], account: ['Ein Konto für alle deine Geräte', 'One account for all your devices'],
        key: ['Geschichten, die zu deinem Flug passen', 'Stories that match your flight'], look: ['Wie soll dein Cockpit aussehen?', 'How should your cockpit look?'],
        sim: ['Fliegst du im Flugsimulator?', 'Do you fly in a flight simulator?'], done: ['Alles bereit zum Abheben', 'Ready for take-off']
    };
    const THEMES = [['classic', 'Modern'], ['retro', 'Analog'], ['navcom', 'NavCom'], ['ops1940', 'Ops 1940'], ['win95', 'Win95']];
    let dialog = null;
    let step = 'welcome';
    let choice = {};
    let draft = {};
    let notice = null;
    let busy = false;
    // Only until this step is left: lets the pilot take the key along to other devices.
    let savedKey = null;

    const read = (key) => { try { return localStorage.getItem(key) || ''; } catch (_) { return ''; } };
    const write = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };
    const signedIn = () => (read('ga_saved_id') && read('ga_saved_pin') ? read('ga_saved_id') : '');
    const keyName = (provider) => (provider === 'openai' ? 'ga_openai_key' : 'ga_gemini_key');
    const hasKey = () => Boolean(read(keyName(read('ga_ai_provider') === 'openai' ? 'openai' : 'gemini')));
    const seen = () => read(SETUP_SEEN_KEY) === '1' || read(TUTORIAL_SEEN_KEY) === '1';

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
    const para = (text, className) => el('p', className || '', text);
    function list(items) {
        const node = el('ol', 'sg-steps');
        items.forEach((item) => node.append(el('li', '', item)));
        return node;
    }
    function link(href, text) {
        const node = el('a', 'sg-button', `${text} ↗`);
        node.href = href;
        node.target = '_blank';
        node.rel = 'noopener noreferrer';
        return node;
    }
    function choices(options, value, onPick) {
        const group = el('div', 'sg-choices');
        group.setAttribute('role', 'group');
        options.forEach(([id, title, text]) => {
            const node = button('', 'sg-choice', () => { notice = null; onPick(id); render(); });
            node.setAttribute('aria-pressed', String(id === value));
            node.append(el('strong', '', title));
            if (text) node.append(el('small', '', text));
            group.append(node);
        });
        return group;
    }
    function field(label, name, attributes, secret) {
        const node = el('label', 'sg-field');
        const input = el('input');
        Object.entries(attributes).forEach(([key, value]) => input.setAttribute(key, value));
        input.value = draft[name] || '';
        input.addEventListener('input', () => { draft[name] = input.value; });
        node.append(el('span', '', label), input);
        if (secret) node.append(button(L('Anzeigen', 'Show'), 'sg-link sg-show', () => { input.type = input.type === 'password' ? 'text' : 'password'; }));
        return node;
    }
    function form(fields, submitText, onSubmit) {
        const node = el('form', `sg-form fields-${fields.length}`);
        const submit = el('button', 'sg-button primary', submitText);
        submit.type = 'submit';
        submit.disabled = busy;
        const status = para(notice ? notice.text : '', `sg-message ${notice ? notice.kind : ''}`);
        status.setAttribute('role', 'status');
        node.append(...fields, submit, status);
        node.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (busy) return;
            busy = true;
            submit.disabled = true;
            status.className = 'sg-message';
            status.textContent = L('Einen Moment …', 'One moment …');
            const startedAt = step;
            let result;
            try { result = await onSubmit(); } catch (_) { result = { ok: false, text: L('Das hat nicht geklappt. Bitte versuche es noch einmal.', 'That did not work. Please try again.') }; }
            busy = false;
            if (startedAt === step) notice = { kind: result.ok ? 'ok' : 'error', text: result.text };
            render();
        });
        return node;
    }

    async function saveAccount(create) {
        const id = String(draft.id || '').trim();
        const pin = String(draft.pin || '').trim();
        if (id.length < 3) return { ok: false, text: L('Bitte gib eine Pilot-ID mit mindestens 3 Zeichen ein.', 'Please enter a pilot ID with at least 3 characters.') };
        if (!/^\d{4,8}$/.test(pin)) return { ok: false, text: L('Die PIN besteht aus 4 bis 8 Ziffern.', 'The PIN has 4 to 8 digits.') };
        if (create && pin !== String(draft.pin2 || '').trim()) return { ok: false, text: L('Die beiden PINs sind nicht gleich. Bitte tippe sie noch einmal.', 'The two PINs are not the same. Please type them again.') };
        const result = await window.gaPilotSignIn(id, pin, create);
        if (result.status === 'ok') {
            draft.pin = draft.pin2 = '';
            return { ok: true, text: create ? L('Dein Konto ist angelegt. Merke dir Pilot-ID und PIN gut!', 'Your account is ready. Remember your pilot ID and PIN well!')
                : L('Du bist angemeldet. Deine Daten werden jetzt geladen.', 'You are signed in. Your data is being loaded now.') };
        }
        return { ok: false, text: ({
            'wrong-pin': L('Die PIN passt nicht zu dieser Pilot-ID. Bitte prüfe beides.', 'The PIN does not match this pilot ID. Please check both.'),
            taken: L('Diese Pilot-ID ist schon vergeben. Bitte denk dir eine andere aus. Ist es deine eigene, wähle oben „Ich habe schon ein Konto“.', 'This pilot ID is already taken. Please think of another one. If it is yours, choose “I already have an account” above.'),
            'not-found': L('Diese Pilot-ID gibt es noch nicht. Achte auf die Schreibweise oder wähle oben „Ich bin neu hier“.', 'This pilot ID does not exist yet. Check the spelling or choose “I am new here” above.')
        })[result.status] || L('Der Server ist gerade nicht erreichbar. Bitte versuche es gleich noch einmal.', 'The server cannot be reached right now. Please try again in a moment.') };
    }

    async function saveKey() {
        const provider = choice.provider;
        const key = String(draft.key || '').trim();
        if (!key) return { ok: false, text: L('Bitte füge zuerst deinen Schlüssel ein.', 'Please paste your key first.') };
        const result = await window.gaSetupApiKey(provider, key);
        if (result && result.ok === true) {
            savedKey = { provider, key };
            draft.key = '';
            return { ok: true, text: L('Geprüft und gespeichert. Ab jetzt schreibt die KI deine Aufträge.', 'Checked and saved. From now on the AI writes your missions.') };
        }
        if (result && [400, 401, 403].includes(result.status)) return { ok: false, text: L('Der Anbieter nimmt diesen Schlüssel nicht an. Ist er vollständig kopiert und passt er zum gewählten Anbieter?', 'The provider does not accept this key. Is it copied completely and does it match the chosen provider?') };
        savedKey = { provider, key };
        draft.key = '';
        return { ok: true, text: L('Gespeichert. Der Anbieter konnte gerade nicht gefragt werden, ob der Schlüssel stimmt. Das holen wir später nach.', 'Saved. The provider could not be asked right now whether the key is right. We will check later.') };
    }

    // The file is made in the browser only; nothing is sent anywhere.
    function downloadKey() {
        const label = savedKey.provider === 'openai' ? 'OpenAI' : 'Gemini';
        const text = `${L('VFR Multitool – API-Key für', 'VFR Multitool – API key for')} ${label}\r\n\r\n${savedKey.key}\r\n\r\n`
            + L('Wie ein Passwort behandeln: nicht weitergeben und diese Datei löschen, sobald du den Schlüssel auf deinen Geräten eingetragen hast.',
                'Treat it like a password: do not share it and delete this file once you have entered the key on your devices.') + '\r\n';
        const url = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' }));
        const anchor = el('a');
        anchor.href = url;
        anchor.download = `VFR-Multitool-${label}-API-Key.txt`;
        dialog.append(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    }
    function takeAlong() {
        const box = el('details', 'sg-box sg-take');
        const links = el('div', 'sg-links');
        const copy = button(L('Schlüssel kopieren', 'Copy key'), 'sg-button', async () => {
            try { await navigator.clipboard.writeText(savedKey.key); copy.textContent = L('✓ Kopiert', '✓ Copied'); }
            catch (_) { copy.textContent = L('Kopieren nicht möglich', 'Cannot copy'); }
        });
        links.append(copy, button(L('Als Textdatei speichern', 'Save as text file'), 'sg-button', downloadKey));
        box.append(el('summary', '', L('API-Schlüssel speichern', 'Save API key')),
            para(L('Du brauchst denselben Schlüssel auf jedem weiteren Gerät und im Windows-Tracker. Danach zeigt ihn die App nicht mehr an.', 'You need the same key on every other device and in the Windows tracker. Afterwards the app no longer shows it.')),
            para(L('Achtung: In der Textdatei steht der Schlüssel lesbar. Speichere sie nur auf deinem eigenen Gerät, schicke sie niemandem und lösche sie, wenn du fertig bist. Noch sicherer ist ein Passwortmanager.', 'Careful: the text file contains the key in readable form. Save it only on your own device, send it to nobody and delete it when you are done. A password manager is even safer.'), 'sg-warn'),
            links);
        return box;
    }

    const content = {
        welcome() {
            const language = el('div', 'sg-pills');
            [['de', 'Deutsch'], ['en', 'English']].forEach(([id, text]) => {
                const node = button(text, 'sg-pill', () => window.GAI18n && window.GAI18n.setLanguage(id));
                node.lang = id;
                node.setAttribute('aria-pressed', String((window.GAI18n ? window.GAI18n.getLanguage() : 'de') === id));
                language.append(node);
            });
            return [
                para(L('Das VFR Multitool denkt sich Flugaufträge für dich aus und begleitet dich von der Planung bis zur Landung. Du suchst dir aus, wohin es geht, und bekommst einen Auftrag mit Geschichte, Karte und allen Infos.', 'The VFR Multitool thinks up flight missions for you and accompanies you from planning to landing. You choose where to go and get a mission with a story, map and all the information.'), 'sg-lead'),
                language,
                para(L('In wenigen Minuten richten wir gemeinsam ein:', 'In a few minutes we will set up together:')),
                list([
                    L('dein Konto, damit deine Flüge auf allen Geräten da sind', 'your account, so your flights are on all your devices'),
                    L('die KI, die deine Aufträge schreibt (freiwillig)', 'the AI that writes your missions (optional)'),
                    L('das Aussehen, das dir gefällt', 'the look you like'),
                    L('die Verbindung zum Flugsimulator (freiwillig)', 'the connection to the flight simulator (optional)')
                ]),
                para(L('Danach zeigen wir dir auf Wunsch in einem kurzen Rundgang, wie alles funktioniert. Du kannst jeden Schritt überspringen und später nachholen.', 'Afterwards, if you like, a short tour shows you how everything works. You can skip any step and catch up later.'), 'sg-note')
            ];
        },
        account() {
            const id = signedIn();
            const nodes = [para(L('Dein Konto besteht aus einer Pilot-ID (deinem Namen) und einer PIN. Damit findest du deine Flüge auf PC, Tablet und Handy wieder. Gespeichert wird alles ganz von selbst.', 'Your account consists of a pilot ID (your name) and a PIN. With it you find your flights again on PC, tablet and phone. Everything is saved automatically.'), 'sg-lead')];
            if (id) nodes.push(para(L(`✓ Du bist angemeldet als ${id}.`, `✓ You are signed in as ${id}.`), 'sg-ok'));
            nodes.push(choices([
                ['new', L('Ich bin neu hier', 'I am new here'), L('Konto anlegen', 'Create an account')],
                ['have', L('Ich habe schon ein Konto', 'I already have an account'), L('Auf diesem Gerät anmelden', 'Sign in on this device')],
                ['none', L('Erst mal ohne', 'Without it for now'), L('Geht auch später', 'You can do it later')]
            ], choice.account, (value) => { choice.account = value; draft.pin = draft.pin2 = ''; }));
            if (choice.account === 'none') nodes.push(para(L('Kein Problem, du kannst sofort losplanen. Deine Flüge bleiben dann nur auf diesem Gerät. Für Live-Daten aus dem Simulator und fürs Fliegen mit Freunden brauchst du später ein Konto.', 'No problem, you can start planning right away. Your flights then stay on this device only. For live data from the simulator and for flying with friends you will need an account later.'), 'sg-box'));
            if (choice.account !== 'new' && choice.account !== 'have') return nodes;
            const create = choice.account === 'new';
            if (create) {
                const box = el('div', 'sg-box');
                box.append(el('strong', '', L('Denk dir etwas aus, das du dir merken kannst', 'Think of something you can remember')),
                    para(L('Die Pilot-ID ist dein Benutzername. Du tippst sie auf jedem Gerät ein, auf dem du fliegen möchtest. Die PIN wählst du selbst: 4 bis 8 Ziffern, am besten kein Geburtsdatum.', 'The pilot ID is your user name. You type it on every device you want to fly on. You choose the PIN yourself: 4 to 8 digits, preferably not a date of birth.')),
                    para(L('Wichtig: Schreib dir beides auf. Wir kennen keine E-Mail-Adresse von dir und können eine vergessene PIN nicht einfach zuschicken.', 'Important: write both down. We do not know your email address and cannot simply send you a forgotten PIN.')));
                nodes.push(box);
            }
            const fields = [
                field(L('Pilot-ID', 'Pilot ID'), 'id', { type: 'text', maxlength: '40', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: create ? L('dein Wunschname', 'the name you like') : L('wie auf deinem anderen Gerät', 'as on your other device') }),
                field('PIN', 'pin', { type: 'password', inputmode: 'numeric', maxlength: '8', autocomplete: 'off', placeholder: L('4–8 Ziffern', '4–8 digits') }, true)
            ];
            if (create) fields.push(field(L('PIN wiederholen', 'Repeat PIN'), 'pin2', { type: 'password', inputmode: 'numeric', maxlength: '8', autocomplete: 'off' }));
            nodes.push(form(fields, create ? L('Konto anlegen', 'Create account') : L('Anmelden', 'Sign in'), () => saveAccount(create)));
            return nodes;
        },
        key() {
            const nodes = [para(L('Mit einem KI-Schlüssel (API-Key) schreibt eine künstliche Intelligenz deine Aufträge: mit Personen, Anlass und einer eigenen Geschichte zu jedem Flug. Der Schlüssel ist wie ein persönliches Passwort, mit dem die App den KI-Dienst von Google oder OpenAI nutzen darf.', 'With an AI key (API key), an artificial intelligence writes your missions: with people, an occasion and a story of its own for each flight. The key is like a personal password that lets the app use the AI service of Google or OpenAI.'), 'sg-lead')];
            nodes.push(para(L('Gut zu wissen: Aus Sicherheitsgründen wird der Schlüssel nicht mit deinem Konto übertragen. Du trägst ihn auf jedem Gerät einmal ein, auch im Windows-Tracker.', 'Good to know: for security, the key is not transferred with your account. You enter it once on every device, also in the Windows tracker.'), 'sg-box'));
            if (hasKey()) nodes.push(para(L('✓ Auf diesem Gerät ist bereits ein Schlüssel gespeichert. Du kannst einfach weitergehen.', '✓ A key is already saved on this device. You can simply continue.'), 'sg-ok'));
            nodes.push(choices([
                ['new', L('Ich habe noch keinen', 'I do not have one yet'), L('Wir zeigen dir, woher du ihn bekommst', 'We show you where to get it')],
                ['have', L('Ich habe schon einen', 'I already have one'), L('Zum Beispiel auf einem anderen Gerät', 'For example on another device')],
                ['none', L('Erst mal ohne', 'Without it for now'), L('Geht auch später', 'You can do it later')]
            ], choice.key, (value) => { choice.key = value; }));
            if (choice.key === 'none') nodes.push(para(L('Auch gut! Du bekommst dann Aufträge aus unserer eingebauten Sammlung. Alles andere funktioniert genauso. Nachholen kannst du den Schlüssel jederzeit in den Einstellungen unter „KI-Dispatcher“.', 'Fine too! You then get missions from our built-in collection. Everything else works just the same. You can add the key any time in the settings under “AI dispatcher”.'), 'sg-box'));
            if (choice.key !== 'new' && choice.key !== 'have') return nodes;
            nodes.push(para(L('Welcher Anbieter?', 'Which provider?'), 'sg-question'), choices([
                ['gemini', 'Google Gemini', L('Mit einem Google-Konto', 'With a Google account')],
                ['openai', 'OpenAI', L('Die Firma hinter ChatGPT', 'The company behind ChatGPT')]
            ], choice.provider, (value) => { choice.provider = value; draft.key = ''; }));
            const gemini = choice.provider === 'gemini';
            const box = el('div', 'sg-box');
            if (choice.key === 'have') {
                box.append(el('strong', '', L('So findest du deinen Schlüssel wieder', 'How to find your key again')), list(gemini ? [
                    L('Schau zuerst in deinem Passwortmanager nach oder in der Textdatei, falls du ihn so gesichert hast.', 'Check your password manager first, or the text file, in case you saved it that way.'),
                    L('Sonst öffne Google AI Studio mit demselben Google-Konto wie damals.', 'Otherwise open Google AI Studio with the same Google account as before.'),
                    L('Klicke deinen Schlüssel in der Liste an, kopiere ihn und füge ihn hier unten ein.', 'Click your key in the list, copy it and paste it below.')
                ] : [
                    L('Schau in deinem Passwortmanager nach oder in der Textdatei, falls du ihn so gesichert hast.', 'Check your password manager, or the text file, in case you saved it that way.'),
                    L('OpenAI zeigt einen Schlüssel nur ein einziges Mal. Findest du ihn nicht mehr, erstelle einfach einen neuen. Der alte bleibt auf deinen anderen Geräten gültig.', 'OpenAI shows a key only once. If you cannot find it, simply create a new one. The old one stays valid on your other devices.'),
                    L('Kopiere ihn und füge ihn hier unten ein.', 'Copy it and paste it below.')
                ]));
            } else {
                box.append(el('strong', '', L('So bekommst du einen Schlüssel', 'How to get a key')), list(gemini ? [
                    L('Öffne Google AI Studio und melde dich mit deinem Google-Konto an.', 'Open Google AI Studio and sign in with your Google account.'),
                    L('Wähle „Create API key“ (API-Schlüssel erstellen). Fragt Google nach einem Projekt, nimm das angebotene oder lege ein neues an.', 'Choose “Create API key”. If Google asks for a project, take the one offered or create a new one.'),
                    L('Kopiere den Schlüssel und füge ihn hier unten ein.', 'Copy the key and paste it below.')
                ] : [
                    L('Öffne OpenAI und melde dich an oder lege dort ein Konto an.', 'Open OpenAI and sign in or create an account there.'),
                    L('Wähle „Create new secret key“ und kopiere den Schlüssel sofort. Er wird nur dieses eine Mal gezeigt.', 'Choose “Create new secret key” and copy the key right away. It is shown only this once.'),
                    L('Prüfe unter „Billing“, ob du Guthaben hast. Ein ChatGPT-Abo reicht dafür nicht.', 'Check under “Billing” that you have credit. A ChatGPT subscription is not enough.'),
                    L('Füge den Schlüssel hier unten ein.', 'Paste the key below.')
                ]));
            }
            const links = el('div', 'sg-links');
            if (gemini) links.append(link('https://aistudio.google.com/apikey', L('Google AI Studio öffnen', 'Open Google AI Studio')));
            else links.append(link('https://platform.openai.com/api-keys', L('OpenAI öffnen', 'Open OpenAI')), link('https://platform.openai.com/settings/organization/billing/overview', L('Guthaben prüfen', 'Check credit')));
            box.append(links);
            nodes.push(box, form([field(gemini ? 'Gemini API-Key' : 'OpenAI API-Key', 'key', { type: 'password', maxlength: '1024', autocomplete: 'off', spellcheck: 'false', placeholder: L('Schlüssel hier einfügen', 'Paste key here') }, true)],
                L('Prüfen & speichern', 'Check & save'), saveKey),
            ...(savedKey ? [takeAlong()] : []),
            para(L('Je nach Anbieter und Nutzung können Kosten entstehen. Der Schlüssel wird nur in diesem Browser gespeichert, dort unverschlüsselt. Auf fremden Computern solltest du ihn nicht eintragen. Gib ihn nicht weiter und zeige ihn nicht auf Screenshots. Für die Aufträge gehen die nötigen Angaben an den Anbieter.', 'Depending on provider and use, costs may arise. The key is stored in this browser only, unencrypted. Do not enter it on computers that are not yours. Do not share it or show it in screenshots. For the missions, the necessary details are sent to the provider.'), 'sg-note'));
            return nodes;
        },
        look() {
            const classes = document.body.classList;
            const current = Math.max(0, THEMES.findIndex(([id], index) => index > 0 && classes.contains(`theme-${id}`)));
            const texts = [
                L('Klar und aufgeräumt', 'Clear and tidy'), L('Papier, Holz und Zeiger', 'Paper, wood and needles'), L('Wie ein Funkgerät im Cockpit', 'Like a radio in the cockpit'),
                L('Einsatzzentrale der 40er', 'Operations room of the 40s'), L('Der PC von früher', 'The PC of the past')
            ];
            const grid = choices(THEMES.map(([id, name], index) => [String(index), name, texts[index]]), String(current), (value) => window.changeThemeFromSlider(value));
            grid.classList.add('sg-themes');
            [...grid.children].forEach((node, index) => node.prepend(el('span', `sg-swatch ${THEMES[index][0]}`)));
            const appearance = read('ga_appearance') || (document.querySelector('#appearanceSwitch [aria-pressed="true"]') || { dataset: {} }).dataset.appearanceOption || 'auto';
            return [
                para(L('Klick dich einfach durch. Die App im Hintergrund zeigt sofort, wie es aussieht. Ändern kannst du das jederzeit in den Einstellungen unter „Darstellung“.', 'Just click through. The app in the background shows right away what it looks like. You can change it any time in the settings under “Appearance”.'), 'sg-lead'),
                grid,
                para(L('Hell oder dunkel?', 'Light or dark?'), 'sg-question'),
                choices([
                    ['light', L('☀ Hell', '☀ Light')], ['auto', L('Automatisch', 'Automatic'), L('Wie dein Gerät', 'Like your device')], ['dark', L('☾ Dunkel', '☾ Dark')]
                ], appearance, (value) => window.gaSetAppearance(value))
            ];
        },
        sim() {
            const nodes = [
                para(L('Für Aufträge und Planung brauchst du keinen Simulator. Fliegst du im Microsoft Flight Simulator, verbindet ihn ein kleines Windows-Programm mit der App: der Tracker. Dann siehst du dein Flugzeug live auf der Karte, und Aufträge reagieren auf deinen Flug.', 'You do not need a simulator for missions and planning. If you fly in Microsoft Flight Simulator, a small Windows program connects it to the app: the tracker. Then you see your aircraft live on the map, and missions react to your flight.'), 'sg-lead'),
                choices([
                    ['yes', L('Ja, Tracker einrichten', 'Yes, set up the tracker'), L('Auf dem PC mit dem Simulator', 'On the PC with the simulator')],
                    ['no', L('Nein oder später', 'No or later'), L('Erst mal nur die App nutzen', 'Only use the app for now')]
                ], choice.sim, (value) => { choice.sim = value; })
            ];
            if (choice.sim !== 'yes') return nodes;
            const box = el('div', 'sg-box');
            const items = [
                L('Öffne die App am PC mit dem Flugsimulator und lade den Tracker herunter.', 'Open the app on the PC with the flight simulator and download the tracker.'),
                L('Starte die heruntergeladene Datei. Zeigt Windows „Der Computer wurde durch Windows geschützt“, klicke auf „Weitere Informationen“ und dann auf „Trotzdem ausführen“. Die Meldung kommt, weil das Programm noch nicht bei Microsoft signiert ist.', 'Start the downloaded file. If Windows shows “Windows protected your PC”, click “More info” and then “Run anyway”. The message appears because the program is not signed yet.'),
                L('Melde dich im Tracker mit derselben Pilot-ID und PIN an wie hier.', 'Sign in to the tracker with the same pilot ID and PIN as here.')
            ];
            box.append(el('strong', '', L('So geht’s', 'How it works')), list(items));
            const source = document.querySelector('.tracker-download a');
            if (source) {
                const links = el('div', 'sg-links');
                const download = el('a', 'sg-button primary', L('Tracker für Windows herunterladen', 'Download tracker for Windows'));
                download.href = source.href;
                links.append(download);
                box.append(links);
            }
            nodes.push(box);
            if (!signedIn()) nodes.push(para(L('Der Tracker braucht ein Konto. Das kannst du im Schritt „Dein Konto“ noch anlegen.', 'The tracker needs an account. You can still create one in the step “Your account”.'), 'sg-note'));
            return nodes;
        },
        done() {
            const summary = el('div', 'sg-summary');
            [['account', L('Dein Konto', 'Your account'), signedIn()], ['key', L('KI-Geschichten', 'AI stories'), hasKey()]].forEach(([id, label, ok]) => {
                const row = el('div', `sg-row ${ok ? 'ok' : ''}`);
                row.append(el('span', 'sg-mark', ok ? '✓' : ''), el('span', 'sg-row-text', label));
                row.append(ok ? el('small', '', L('Bereit', 'Ready')) : button(L('Nachholen', 'Set up'), 'sg-link', () => go(id)));
                summary.append(row);
            });
            const next = el('div', 'sg-choices');
            [[() => close(true), L('Rundgang starten', 'Start the tour'), L('Empfohlen: In wenigen Minuten zeigen wir dir deinen ersten Auftrag', 'Recommended: in a few minutes we show you your first mission'), 'primary'],
                [() => close(false), L('Direkt loslegen', 'Start right away'), L('Ich schaue mich selbst um', 'I will look around myself'), '']].forEach(([run, title, text, kind]) => {
                const node = button('', `sg-choice ${kind}`, run);
                node.append(el('strong', '', title), el('small', '', text));
                next.append(node);
            });
            return [
                para(L('Die Einrichtung ist geschafft. Alles lässt sich später in den Einstellungen ändern. Einrichtung und Rundgang findest du jederzeit ganz unten auf der Hauptseite.', 'Setup is done. Everything can be changed later in the settings. You find the setup and the tour at the very bottom of the main page at any time.'), 'sg-lead'),
                summary,
                para(L('Wie möchtest du weitermachen?', 'How would you like to continue?'), 'sg-question'),
                next
            ];
        }
    };

    function satisfied() {
        if (step === 'account') return Boolean(signedIn()) || choice.account === 'none';
        if (step === 'key') return hasKey() || choice.key === 'none';
        if (step === 'sim') return Boolean(choice.sim);
        return true;
    }
    function go(next) {
        step = next;
        savedKey = null;
        notice = null;
        render(true);
    }
    function render(moved) {
        if (!dialog || !dialog.open) return;
        dialog.dataset.step = step;
        const index = steps.indexOf(step);
        const rail = el('nav', 'sg-rail');
        rail.setAttribute('aria-label', L('Schritte', 'Steps'));
        steps.forEach((id, position) => {
            const item = button('', `sg-rail-item ${position < index ? 'passed' : ''}`, () => go(id));
            if (id === step) item.setAttribute('aria-current', 'step');
            item.append(el('span', 'sg-rail-number', position < index ? '✓' : String(position + 1)), el('span', 'sg-rail-text', L(...titles[id])));
            rail.append(item);
        });
        const body = el('div', 'sg-body');
        const title = el('h2', '', L(...headings[step]));
        title.id = 'gaSetupTitle';
        title.tabIndex = -1;
        body.append(el('p', 'sg-counter', L(`Schritt ${index + 1} von ${steps.length}`, `Step ${index + 1} of ${steps.length}`)), title, ...content[step]());
        const foot = el('footer', 'sg-foot');
        foot.append(button(L('Einrichtung überspringen', 'Skip setup'), 'sg-link', () => close(false)), el('span', 'sg-spacer'));
        if (index > 0) foot.append(button(L('Zurück', 'Back'), 'sg-button', () => go(steps[index - 1])));
        if (index < steps.length - 1) foot.append(button(index === 0 ? L('Los geht’s', 'Let’s go') : satisfied() ? L('Weiter', 'Next') : L('Später', 'Later'),
            `sg-button ${satisfied() ? 'primary' : ''}`, () => go(steps[index + 1])));
        const scrollTop = dialog.querySelector('.sg-body') ? dialog.querySelector('.sg-body').scrollTop : 0;
        const main = el('div', 'sg-main');
        main.append(body, foot);
        dialog.replaceChildren(rail, main);
        if (moved) title.focus({ preventScroll: true });
        else {
            body.scrollTop = scrollTop;
            const status = notice && (body.querySelector('.sg-take') || body.querySelector('.sg-message'));
            if (status) status.scrollIntoView({ block: 'nearest' });
        }
    }

    function open(options) {
        if (dialog && dialog.open) return;
        if (window.closeInteractiveTutorial) window.closeInteractiveTutorial();
        if (!dialog) {
            dialog = el('dialog');
            dialog.id = 'gaSetupGuide';
            dialog.setAttribute('aria-labelledby', 'gaSetupTitle');
            // Escape must not throw away typed data; "skip" is always visible.
            dialog.addEventListener('cancel', (event) => event.preventDefault());
            ['click', 'pointerdown', 'mousedown', 'touchstart', 'keydown'].forEach((name) => dialog.addEventListener(name, (event) => event.stopPropagation()));
            document.body.append(dialog);
        }
        step = options && steps.includes(options.step) ? options.step : 'welcome';
        choice = { account: '', key: '', sim: '', provider: read('ga_ai_provider') === 'openai' ? 'openai' : 'gemini' };
        draft = {};
        notice = null;
        dialog.showModal();
        render(true);
    }
    function close(withTutorial) {
        write(SETUP_SEEN_KEY, '1');
        // Whoever leaves the setup without a key has decided that: no second message at the next start.
        // Creating a mission with AI still asks for the key and offers to go on without it.
        if (!hasKey()) write('ga_ai_key_startup_dismissed', 'true');
        if (!hasKey() && choice.key === 'none' && window.gaSetupDisableAi) window.gaSetupDisableAi();
        draft = {};
        savedKey = null;
        dialog.close();
        dialog.replaceChildren();
        if (withTutorial && window.openInteractiveTutorial) window.openInteractiveTutorial({ startIndex: 0 });
        else write(TUTORIAL_SEEN_KEY, '1');
    }

    // First visit on this device: no other start message may come first (see promptForStartupApiKey).
    window.gaSetupGuidePending = () => !seen() && !read('ga_saved_id');
    window.openSetupGuide = open;
    if (window.GAI18n && window.GAI18n.onChange) window.GAI18n.onChange(() => { if (!busy) render(); });
    document.addEventListener('DOMContentLoaded', () => {
        if (!window.gaSetupGuidePending()) return;
        // Once the app behind it has been drawn.
        setTimeout(() => open(), 400);
    });
})();
