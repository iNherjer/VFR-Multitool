(function () {
    // UI language (i18n-core.js): _tutT = exact German sentence, _tutK = key with German fallback.
    function _tutT(text) { return window.GAI18n ? window.GAI18n.phrase(text) : text; }
    function _tutK(key, german, vars) { return window.GAI18n ? window.GAI18n.t(key, vars, german) : german; }
    const L = (de, en) => (window.GAI18n && window.GAI18n.getLanguage() === 'en' ? en : de);
    const TUTORIAL_SEEN_KEY = 'ga_onboarding_seen_v1';
    const TUTORIAL_LAST_STEP_KEY = 'ga_onboarding_last_step_v1';

    const state = {
        active: false,
        steps: [],
        index: 0,
        cleanup: [],
        previousUiState: null,
        demoBriefing: null,
        ticket: 0
    };

    const BRIEFING_DEMO_IDS = [
        'mTitle', 'mStory', 'mDepICAO', 'mDepName', 'mDepCoords', 'mDepRwy',
        'mDestICAO', 'mDestName', 'mDestCoords', 'mDestRwy', 'mPay', 'mWeight',
        'mDistNote', 'mHeadingNote', 'mETENote'
    ];

    function isElementVisible(el) {
        if (!el) return false;
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
    }

    function getTarget(selector) {
        if (!selector) return null;
        const list = Array.isArray(selector) ? selector : [selector];
        let fallback = null;
        for (const sel of list) {
            try {
                const el = document.querySelector(sel);
                if (!el) continue;
                if (!fallback) fallback = el;
                if (isElementVisible(el)) return el;
            } catch (_) {}
        }
        return fallback;
    }

    function ensureSettingsClosed() {
        const shell = document.querySelector('.settings-shell');
        const open = !!(shell && shell.classList.contains('is-open'));
        if (!open) return;
        if (typeof window.setSettingsPanelOpen === 'function') {
            window.setSettingsPanelOpen(false, false);
            return;
        }
        if (typeof window.toggleSettingsPanel === 'function') {
            window.toggleSettingsPanel();
        }
    }

    function ensureMapOpen() {
        const mapOverlay = document.getElementById('mapTableOverlay');
        const mapOpen = !!(mapOverlay && mapOverlay.classList.contains('active'));
        if (!mapOpen && typeof window.toggleMapTable === 'function') window.toggleMapTable(true);
    }

    function ensureMapClosed() {
        const mapOverlay = document.getElementById('mapTableOverlay');
        const mapOpen = !!(mapOverlay && mapOverlay.classList.contains('active'));
        if (mapOpen && typeof window.toggleMapTable === 'function') window.toggleMapTable(true);
    }

    function ensurePinboardClosed() {
        const pin = document.getElementById('pinboardOverlay');
        const open = !!(pin && pin.classList.contains('active'));
        if (open && typeof window.togglePinboard === 'function') window.togglePinboard(true);
    }

    function ensurePinboardOpen() {
        const pin = document.getElementById('pinboardOverlay');
        const open = !!(pin && pin.classList.contains('active'));
        if (!open && typeof window.togglePinboard === 'function') window.togglePinboard(true);
    }

    function activateTutorialDemoBriefing() {
        const box = document.getElementById('briefingBox');
        if (!box || box.style.display === 'block' || state.demoBriefing) return;

        const snapshot = {
            boxDisplay: box.style.display || '',
            values: {}
        };
        BRIEFING_DEMO_IDS.forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;
            snapshot.values[id] = {
                text: el.innerText,
                html: el.innerHTML
            };
        });
        state.demoBriefing = snapshot;

        const setText = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.innerText = text;
        };
        const setHtml = (id, html) => {
            const el = document.getElementById(id);
            if (el) el.innerHTML = html;
        };

        setHtml('mTitle', L('Beispielauftrag', 'Example mission'));
        setText('mStory', L('Drei Freunde möchten einen Tag am Bodensee verbringen. Du fliegst sie hin. Dieser Beispielauftrag gehört zum Rundgang und verschwindet danach wieder.', 'Three friends want to spend a day at Lake Constance. You fly them there. This example mission belongs to the tour and disappears afterwards.'));
        setText('mDepICAO', 'EDTW');
        setText('mDepName', 'Wing Field');
        setText('mDepCoords', '48.02, 8.53');
        setText('mDepRwy', 'RWY 09/27');
        setText('mDestICAO', 'EDNY');
        setText('mDestName', 'Friedrichshafen');
        setText('mDestCoords', '47.67, 9.51');
        setText('mDestRwy', 'RWY 06/24');
        setText('mPay', '3 PAX');
        setText('mWeight', '~ 240 kg');
        setText('mDistNote', '82 NM');
        setText('mHeadingNote', _tutK('tutorial.demoHeading', 'Kurs 132°'));
        setText('mETENote', '0h 43m');
        box.style.display = 'block';
        window.gaBriefingEnvelope?.receive();
    }

    function deactivateTutorialDemoBriefing() {
        const box = document.getElementById('briefingBox');
        const snap = state.demoBriefing;
        if (!snap) return;

        BRIEFING_DEMO_IDS.forEach((id) => {
            const el = document.getElementById(id);
            const prev = snap.values[id];
            if (!el || !prev) return;
            el.innerHTML = prev.html;
        });
        if (box) box.style.display = snap.boxDisplay;
        state.demoBriefing = null;
        window.gaBriefingEnvelope?.receive();
    }

    function syncBriefingModeForStep(step) {
        if (step && step.useDemoBriefing) activateTutorialDemoBriefing();
        else deactivateTutorialDemoBriefing();
    }

    function ensureMapHintsMenuOpen() {
        if (typeof window.toggleMapHintsMenu !== 'function') return;
        const menu = document.getElementById('mapHintsMenu');
        if (!menu || menu.style.display === 'block') return;
        window.toggleMapHintsMenu(true);
    }

    function ensureMapHintsMenuClosed() {
        if (typeof window.toggleMapHintsMenu === 'function') window.toggleMapHintsMenu(false);
    }

    function ensureMapVoiceMenuOpen() {
        const menu = document.getElementById('mapVoiceMenu');
        if (!menu || menu.style.display === 'block') return;
        if (typeof window.toggleMapVoiceMenu === 'function') window.toggleMapVoiceMenu();
        else if (typeof window.toggleMapVoiceMenu === 'undefined' && typeof toggleMapVoiceMenu === 'function') toggleMapVoiceMenu();
    }

    function ensureMapVoiceMenuClosed() {
        const voice = document.getElementById('mapVoiceMenu');
        if (voice) voice.style.display = 'none';
    }

    function ensureChecklistDrawerOpen() {
        const drawer = document.getElementById('mapSideDrawer');
        const open = !!(drawer && drawer.classList.contains('is-open'));
        if (!open && typeof window.gaChecklistToggleDrawer === 'function') window.gaChecklistToggleDrawer(true);
    }

    function ensureChecklistDrawerClosed() {
        if (typeof window.gaChecklistCloseDrawer === 'function') window.gaChecklistCloseDrawer();
    }

    function closeMapTransientUi() {
        ensureMapHintsMenuClosed();
        ensureMapVoiceMenuClosed();
        ensureChecklistDrawerClosed();
        const vp = document.getElementById('vpSettingsMenu');
        if (vp) vp.style.display = 'none';
    }

    function closeTransientMapMenus() {
        closeMapTransientUi();
    }

    function ensureMapDrawToolsVisible() {
        const btn = document.getElementById('mapDrawFloatingBtn');
        const stack = document.getElementById('mapDrawToolStack');
        if (!btn) return;
        const isOpen = !!(stack && stack.classList.contains('open'));
        if (!isOpen && typeof window.toggleMapToolRail === 'function') {
            window.toggleMapToolRail();
        }
    }

    function toMain() {
        ensureMapClosed();
        ensurePinboardClosed();
        ensureSettingsClosed();
    }

    // Menus that open a moment after the map; dropped when the pilot has already moved on.
    function later(run, delay) {
        const ticket = state.ticket;
        setTimeout(() => { if (state.active && ticket === state.ticket) run(); }, delay);
    }

    const briefingOpen = () => document.getElementById('briefingEnvelope')?.classList.contains('is-open');
    const briefingMoving = () => document.getElementById('briefingEnvelope')?.classList.contains('is-moving');
    function openBriefing() {
        if (!briefingOpen()) later(() => window.gaBriefingEnvelope?.open(), 150);
    }
    function closeBriefing() {
        if (briefingOpen()) window.gaBriefingEnvelope?.close();
    }
    const briefingReady = () => !window.gaBriefingEnvelope || (briefingOpen() && !briefingMoving() && isElementVisible(document.getElementById('notePage1')));

    function buildSteps() {
        return [
            {
                title: L(`Dein Rundgang`, `Your tour`),
                selector: '#mainTitle',
                body: L(`<p>Wir gehen einmal gemeinsam durch: vom ersten Wunsch bis zum fertigen Auftrag und weiter zur Karte.</p><p>Mit <strong>Weiter</strong> und <strong>Zurück</strong> blätterst du. Du kannst jederzeit aufhören und später weitermachen.</p>`,
                    `<p>Let’s walk through together: from your first wish to the finished mission and on to the map.</p><p>Page with <strong>Next</strong> and <strong>Back</strong>. You can stop at any time and continue later.</p>`),
                beforeEnter: toMain
            },
            {
                title: L(`Wo geht es los?`, `Where do you start?`),
                selector: ['#startLoc', '#destLoc', '#startLocRadio', '#destLocRadio', '#opsDepInput', '#opsDestInput'],
                union: true,
                body: L(`<p>Trage hier deinen <strong>Startplatz</strong> ein, zum Beispiel den Flugplatz in deiner Nähe. Name oder Kürzel genügt.</p><p>Das <strong>Ziel</strong> darf leer bleiben. Dann suchen wir dir ein passendes aus.</p>`,
                    `<p>Enter your <strong>departure airfield</strong> here, for example the one near you. Name or code is enough.</p><p>The <strong>destination</strong> may stay empty. Then we pick a suitable one for you.</p>`),
                beforeEnter: toMain
            },
            {
                title: L(`Was für ein Flug soll es sein?`, `What kind of flight?`),
                selector: ['#targetType', '#targetTypeRadio', '#opsTypeSelect'],
                body: L(`<p>Hier wählst du die Art des Flugs.</p><p><strong>APT</strong> bringt dich von einem Flugplatz zum anderen. Bei <strong>POI</strong> geht es zu einem besonderen Ort, zum Beispiel zum Fotografieren, und wieder zurück.</p>`,
                    `<p>Choose the kind of flight here.</p><p><strong>APT</strong> takes you from one airfield to another. <strong>POI</strong> takes you to a special place, for example to take photos, and back again.</p>`),
                beforeEnter: toMain
            },
            {
                title: L(`Wie weit, und wohin?`, `How far, and where to?`),
                selector: ['#distRange', '#distRangeRadio', '#opsRangeSelect', '#dirPref', '#airportTypeFilterButton', '#airportTypeFilterRadioButton', '#opsAirportTypeButton'],
                union: true,
                body: L(`<p>Mit <strong>Distanz</strong> und <strong>Richtung</strong> grenzt du ein, wo wir nach einem Ziel suchen.</p><p>Unter <strong>Platztypen</strong> bestimmst du, welche Flugplätze infrage kommen, zum Beispiel auch Segelflugplätze.</p>`,
                    `<p>With <strong>distance</strong> and <strong>direction</strong> you narrow down where we look for a destination.</p><p>Under <strong>airfield types</strong> you decide which airfields are possible, for example gliding sites too.</p>`),
                beforeEnter: toMain
            },
            {
                title: L(`Dein Flugzeug`, `Your aircraft`),
                selector: ['.preset-row', '#maxSeats', '#tasSlider', '#gphSlider', '#tasDragKnob', '#gphDragKnob'],
                body: L(`<p>Wähle dein Flugzeug über die Schnellwahl oder stelle die Werte selbst ein: Sitze, Geschwindigkeit (<strong>TAS</strong>) und Verbrauch (<strong>GPH</strong>).</p><p>Daraus berechnen wir Flugzeit, Treibstoff und wie viel du mitnehmen kannst.</p>`,
                    `<p>Choose your aircraft with the quick buttons or set the values yourself: seats, speed (<strong>TAS</strong>) and fuel flow (<strong>GPH</strong>).</p><p>From this we calculate flight time, fuel and how much you can carry.</p>`),
                beforeEnter: toMain
            },
            {
                title: L(`Auftrag holen`, `Get a mission`),
                selector: ['#generateBtn', '#radioGenerateBtn'],
                body: L(`<p>Ein Klick hier, und du bekommst einen Auftrag. Je nach Flugart kannst du vorher aus mehreren Vorschlägen wählen.</p><p>Für den Rundgang zeigen wir dir gleich ein Beispiel, du musst jetzt nichts anklicken.</p>`,
                    `<p>One click here and you get a mission. Depending on the kind of flight you can choose from several suggestions first.</p><p>For the tour we show you an example next, you do not need to click anything now.</p>`),
                beforeEnter: toMain
            },
            {
                title: L(`Dein Auftrag kommt im Umschlag`, `Your mission comes in an envelope`),
                selector: ['.briefing-envelope-trigger', '#briefingEnvelope', '#briefingBox'],
                body: L(`<p>Im Umschlag liegt dein <strong>Briefing</strong>: alles, was du für den Flug wissen musst. <strong>Ein Klick auf den Umschlag</strong> öffnet ihn.</p><p>Beim nächsten Schritt öffnen wir ihn für dich.</p>`,
                    `<p>The envelope holds your <strong>briefing</strong>: everything you need to know for the flight. <strong>A click on the envelope</strong> opens it.</p><p>In the next step we open it for you.</p>`),
                useDemoBriefing: true, beforeEnter: () => { toMain(); closeBriefing(); }
            },
            {
                title: L(`Das Briefing lesen`, `Reading the briefing`),
                selector: ['#notePage1', '#notesStack', '#briefingBox'],
                body: L(`<p>Hier stehen Geschichte, Strecke, Kurs, Flugzeit und Ladung. Klickst du auf den Stapel, blätterst du zur nächsten Seite mit Wetter und Platzinfos.</p><p>Mit der <strong>Büroklammer</strong> legst du alles wieder in den Umschlag.</p>`,
                    `<p>Here you find the story, route, course, flight time and load. Click the stack to turn to the next page with weather and airfield info.</p><p>The <strong>paper clip</strong> puts everything back into the envelope.</p>`),
                useDemoBriefing: true, readyWhen: briefingReady, beforeEnter: () => { toMain(); openBriefing(); }
            },
            {
                title: L(`Speichern und mitnehmen`, `Save and take along`),
                selector: ['#notePage1 .briefing-save-pin', '#notePage1 .briefing-export-pin', '#notePage1 .briefing-pdf-pin'],
                body: L(`<p>Oben auf dem geöffneten Briefing findest du drei Knöpfe:</p><p>📌 heftet den Flug an deine <strong>Pinnwand</strong>, damit du ihn später wiederfindest.<br>💾 gibt ihn weiter, zum Beispiel als <strong>Flugplan für den Simulator</strong> oder als Code für Freunde.<br>📄 macht daraus ein <strong>PDF</strong> zum Ausdrucken.</p>`,
                    `<p>At the top of the open briefing you find three buttons:</p><p>📌 pins the flight to your <strong>pinboard</strong> so you can find it later.<br>💾 passes it on, for example as a <strong>flight plan for the simulator</strong> or as a code for friends.<br>📄 turns it into a <strong>PDF</strong> for printing.</p>`),
                useDemoBriefing: true, union: true, pad: document.body.classList.contains('theme-ops1940') ? 30 : 10, readyWhen: briefingReady, beforeEnter: () => { toMain(); openBriefing(); }
            },
            {
                title: L(`Deine Pinnwand`, `Your pinboard`),
                selector: ['#tabGroup', '#tabPrivate'],
                union: true,
                body: L(`<p>Hier hängen deine gemerkten Flüge und Notizen. Unter <strong>Privat</strong> siehst nur du sie.</p><p>Auf der <strong>Crew-Pinnwand</strong> teilst du sie mit Freunden. Dafür braucht ihr einen gemeinsamen Crew-Code aus den Einstellungen.</p>`,
                    `<p>Your saved flights and notes hang here. Under <strong>Private</strong> only you see them.</p><p>On the <strong>crew pinboard</strong> you share them with friends. For that you need a common crew code from the settings.</p>`),
                beforeEnter: () => { ensureMapClosed(); ensureSettingsClosed(); ensurePinboardOpen(); }
            },
            {
                title: L(`Der Kartentisch`, `The map table`),
                selector: '#mapTableBtn',
                body: L(`<p>Über diesen Knopf kommst du zum <strong>Kartentisch</strong>. Er begleitet dich während des Flugs: mit Karte, Route, Wetter und deiner Position.</p><p>Wir öffnen ihn jetzt für dich.</p>`,
                    `<p>This button takes you to the <strong>map table</strong>. It accompanies you during the flight: with map, route, weather and your position.</p><p>We open it for you now.</p>`),
                beforeEnter: toMain
            },
            {
                title: L(`Werkzeuge am Rand`, `Tools at the side`),
                selector: '#mapSideDrawer .map-side-drawer-panel',
                body: L(`<p>Das <strong>Seitenmenü</strong> öffnest du über den Griff am Rand. Hier findest du Checklisten, Wetter, Funkfrequenzen und Infos zu Flugplätzen.</p>`,
                    `<p>You open the <strong>side menu</strong> with the handle at the edge. Here you find checklists, weather, radio frequencies and airfield info.</p>`),
                focusDelay: 280, beforeEnter: () => { ensureMapOpen(); closeMapTransientUi(); later(ensureChecklistDrawerOpen, 120); }
            },
            {
                title: L(`Was soll die Karte zeigen?`, `What should the map show?`),
                selector: '#mapHintsMenu',
                body: L(`<p>Hier schaltest du ein und aus, was auf der Karte zu sehen ist: zum Beispiel Wetter, anderer Verkehr oder Kompass.</p>`,
                    `<p>Here you switch on and off what the map shows: for example weather, other traffic or compass.</p>`),
                focusDelay: 260, beforeEnter: () => { ensureMapOpen(); closeMapTransientUi(); later(ensureMapHintsMenuOpen, 120); }
            },
            {
                title: L(`Zeichnen und messen`, `Draw and measure`),
                selector: ['#mapDrawToolStack', '#mapDrawFloatingBtn'],
                body: L(`<p>Mit diesen Werkzeugen zeichnest du auf der Karte oder misst eine Strecke.</p>`,
                    `<p>With these tools you draw on the map or measure a distance.</p>`),
                beforeEnter: () => { ensureMapOpen(); closeMapTransientUi(); later(ensureMapDrawToolsVisible, 100); }
            },
            {
                title: L(`Stimmen und Warnungen`, `Voices and warnings`),
                selector: '#mapVoiceMenu',
                body: L(`<p>Hier stellst du ein, was du hören möchtest: Warnungen vor Bergen und Lufträumen, Ansagen zu Wegpunkten und Funk und die Stimmen deiner Passagiere.</p>`,
                    `<p>Here you set what you want to hear: warnings about mountains and airspace, announcements for waypoints and radio, and the voices of your passengers.</p>`),
                focusDelay: 260, beforeEnter: () => { ensureMapOpen(); closeMapTransientUi(); later(ensureMapVoiceMenuOpen, 120); }
            },
            {
                title: L(`Einstellungen`, `Settings`),
                selector: '#settingsToggleBtn',
                body: L(`<p>Alles Weitere findest du hier: Konto, KI, Flugzeuge, Crew und Aussehen. Das kleine <strong>?</strong> erklärt dir jeden Bereich.</p>`,
                    `<p>Everything else is here: account, AI, aircraft, crew and look. The small <strong>?</strong> explains each area.</p>`),
                beforeEnter: toMain
            },
            {
                title: L(`Viel Spaß beim Fliegen!`, `Enjoy flying!`),
                selector: ['#openTutorialBtn', '#openSetupGuideBtn'],
                union: true,
                body: L(`<p>Das war’s schon. <strong>Einrichtung</strong> und <strong>Rundgang</strong> kannst du hier unten jederzeit wieder öffnen.</p><p>Jetzt bist du dran: Hol dir deinen ersten Auftrag!</p>`,
                    `<p>That’s it. You can reopen <strong>setup</strong> and <strong>tour</strong> down here at any time.</p><p>Now it’s your turn: get your first mission!</p>`),
                beforeEnter: toMain
            }
        ];
    }

    function createTutorialDom() {
        let root = document.getElementById('gaTutorialOverlay');
        let windowRoot = document.getElementById('gaTutorialWindow');
        if (root && !root.querySelector('#gaTutorialSpotlight')) {
            root.remove();
            root = null;
        }
        if (windowRoot && !windowRoot.querySelector('.ga-tut-window')) {
            windowRoot.remove();
            windowRoot = null;
        }
        if (root && windowRoot) return root;

        if (!root) {
            root = document.createElement('div');
            root.id = 'gaTutorialOverlay';
            root.innerHTML = `
                <div class="ga-tut-dim" aria-hidden="true"></div>
                <div id="gaTutorialSpotlight" class="ga-tut-spotlight" aria-hidden="true"></div>
            `;
            document.body.appendChild(root);
        }

        if (!windowRoot) {
            windowRoot = document.createElement('div');
            windowRoot.id = 'gaTutorialWindow';
            windowRoot.innerHTML = `
                <div class="ga-tut-window" role="dialog" aria-modal="true" aria-labelledby="gaTutTitle">
                    <div class="ga-tut-head">
                        <div id="gaTutTitle" class="ga-tut-title">Tutorial</div>
                        <button type="button" id="gaTutCloseBtn" class="ga-tut-close" aria-label="Rundgang schließen">✕</button>
                    </div>
                    <div id="gaTutBody" class="ga-tut-body"></div>
                    <div class="ga-tut-foot">
                        <div id="gaTutCounter" class="ga-tut-counter">1 / 1</div>
                        <div class="ga-tut-actions">
                            <button type="button" id="gaTutSkipBtn" class="ga-tut-btn ga-tut-btn-ghost">Beenden</button>
                            <button type="button" id="gaTutPrevBtn" class="ga-tut-btn ga-tut-btn-ghost">Zurück</button>
                            <button type="button" id="gaTutNextBtn" class="ga-tut-btn ga-tut-btn-primary">Weiter</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(windowRoot);
        }

        const onResize = () => {
            if (!state.active) return;
            updateSpotlight();
        };
        window.addEventListener('resize', onResize);
        window.addEventListener('scroll', onResize, true);
        state.cleanup.push(() => {
            window.removeEventListener('resize', onResize);
            window.removeEventListener('scroll', onResize, true);
        });

        const closeBtn = windowRoot.querySelector('#gaTutCloseBtn');
        const skipBtn = windowRoot.querySelector('#gaTutSkipBtn');
        const prevBtn = windowRoot.querySelector('#gaTutPrevBtn');
        const nextBtn = windowRoot.querySelector('#gaTutNextBtn');
        const windowBox = windowRoot.querySelector('.ga-tut-window');

        if (windowBox && !windowBox.dataset.bound) {
            windowBox.dataset.bound = '1';
            ['click', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach((evtName) => {
                windowBox.addEventListener(evtName, (evt) => {
                    evt.stopPropagation();
                });
            });
        }

        closeBtn.addEventListener('click', () => stopTutorial(true));
        skipBtn.addEventListener('click', () => {
            stopTutorial(true);
        });
        prevBtn.addEventListener('click', prevStep);
        nextBtn.addEventListener('click', nextStep);

        document.addEventListener('keydown', handleKeydown);
        state.cleanup.push(() => document.removeEventListener('keydown', handleKeydown));

        return root;
    }

    function captureUiState() {
        const shell = document.querySelector('.settings-shell');
        const map = document.getElementById('mapTableOverlay');
        const pin = document.getElementById('pinboardOverlay');
        state.previousUiState = {
            settingsOpen: !!(shell && shell.classList.contains('is-open')),
            mapOpen: !!(map && map.classList.contains('active')),
            pinboardOpen: !!(pin && pin.classList.contains('active'))
        };
    }

    function restoreUiState() {
        const prev = state.previousUiState;
        if (!prev) return;

        closeTransientMapMenus();

        const map = document.getElementById('mapTableOverlay');
        const mapOpen = !!(map && map.classList.contains('active'));
        if (mapOpen !== prev.mapOpen && typeof window.toggleMapTable === 'function') {
            window.toggleMapTable(true);
        }

        const pin = document.getElementById('pinboardOverlay');
        const pinOpen = !!(pin && pin.classList.contains('active'));
        if (pinOpen !== prev.pinboardOpen && typeof window.togglePinboard === 'function') {
            window.togglePinboard(true);
        }

        const shell = document.querySelector('.settings-shell');
        const settingsOpen = !!(shell && shell.classList.contains('is-open'));
        if (settingsOpen !== prev.settingsOpen) {
            if (typeof window.setSettingsPanelOpen === 'function') {
                window.setSettingsPanelOpen(prev.settingsOpen, false);
            } else if (typeof window.toggleSettingsPanel === 'function') {
                window.toggleSettingsPanel();
            }
        }
    }

    function startTutorial(options) {
        const opts = options || {};
        if (state.active) return;

        state.steps = buildSteps();
        if (!state.steps.length) return;

        state.index = Math.min(
            Math.max(Number.isFinite(opts.startIndex) ? Math.floor(opts.startIndex) : 0, 0),
            state.steps.length - 1
        );

        captureUiState();
        const root = createTutorialDom();
        const windowRoot = document.getElementById('gaTutorialWindow');
        state.active = true;
        root.classList.add('active');
        if (windowRoot) windowRoot.classList.add('active');
        document.body.classList.add('ga-tutorial-active');

        renderStep();
    }

    function stopTutorial(markSeen) {
        if (!state.active) return;
        state.active = false;

        const root = document.getElementById('gaTutorialOverlay');
        const windowRoot = document.getElementById('gaTutorialWindow');
        if (root) root.classList.remove('active');
        if (windowRoot) windowRoot.classList.remove('active');
        document.body.classList.remove('ga-tutorial-active');

        if (markSeen) {
            localStorage.setItem(TUTORIAL_SEEN_KEY, '1');
        }

        localStorage.setItem(TUTORIAL_LAST_STEP_KEY, String(state.index || 0));
        document.querySelectorAll('.ga-tut-target').forEach((el) => el.classList.remove('ga-tut-target'));
        deactivateTutorialDemoBriefing();

        restoreUiState();
    }

    function prevStep() {
        if (!state.active) return;
        state.index = Math.max(0, state.index - 1);
        renderStep();
    }

    function nextStep() {
        if (!state.active) return;
        if (state.index >= state.steps.length - 1) {
            stopTutorial(true);
            return;
        }
        state.index += 1;
        renderStep();
    }

    function renderStep() {
        const root = document.getElementById('gaTutorialOverlay');
        const windowRoot = document.getElementById('gaTutorialWindow');
        if (!root || !windowRoot) return;
        const step = state.steps[state.index];
        if (!step) return;
        state.ticket += 1;
        syncBriefingModeForStep(step);

        if (typeof step.beforeEnter === 'function') {
            try { step.beforeEnter(); } catch (err) { console.warn('[Tutorial] beforeEnter failed', err); }
        }

        const titleEl = windowRoot.querySelector('#gaTutTitle');
        const bodyEl = windowRoot.querySelector('#gaTutBody');
        const counterEl = windowRoot.querySelector('#gaTutCounter');
        const prevBtn = windowRoot.querySelector('#gaTutPrevBtn');
        const nextBtn = windowRoot.querySelector('#gaTutNextBtn');
        root.classList.toggle('ga-tut-freeview', !!step.freeView);

        if (titleEl) titleEl.textContent = step.title || 'Tutorial';
        const closeBtnEl = windowRoot.querySelector('#gaTutCloseBtn');
        const skipBtnEl = windowRoot.querySelector('#gaTutSkipBtn');
        if (closeBtnEl) closeBtnEl.setAttribute('aria-label', L('Rundgang schließen', 'Close tour'));
        if (skipBtnEl) skipBtnEl.textContent = L('Beenden', 'End');
        if (prevBtn) prevBtn.textContent = _tutT('Zurück');
        if (bodyEl) bodyEl.innerHTML = step.body || '';
        if (counterEl) counterEl.textContent = `${state.index + 1} / ${state.steps.length}`;
        if (prevBtn) prevBtn.disabled = state.index <= 0;
        if (nextBtn) nextBtn.textContent = state.index >= state.steps.length - 1 ? _tutT('Fertig') : _tutT('Weiter');

        if (typeof step.afterRender === 'function') {
            try { step.afterRender(); } catch (err) { console.warn('[Tutorial] afterRender failed', err); }
        }

        const ticket = state.ticket;
        hideSpotlight(step);
        // Menus, map and envelope are still opening: wait until the target really stands.
        const startedAt = Date.now();
        const delay = Number(step.focusDelay) || 80;
        const ready = () => (!step.readyWhen || step.readyWhen()) && isElementVisible(getTarget(step.selector));
        const wait = () => {
            if (!state.active || ticket !== state.ticket) return;
            if (!ready() && Date.now() - startedAt < 6000) { setTimeout(wait, 100); return; }
            focusTarget(step);
            let last = '';
            let quiet = 0;
            const follow = () => {
                if (!state.active || ticket !== state.ticket) return;
                updateSpotlight();
                const now = JSON.stringify(targetRect(step));
                quiet = now === last ? quiet + 1 : 0;
                last = now;
                // Keeps following: pages and menus of some looks settle late.
                setTimeout(follow, quiet < 5 ? 100 : 400);
            };
            follow();
        };
        setTimeout(wait, delay);
    }

    function hideSpotlight(step) {
        const spot = document.getElementById('gaTutorialSpotlight');
        if (spot) spot.classList.remove('active');
        document.querySelectorAll('.ga-tut-target').forEach((el) => el.classList.remove('ga-tut-target'));
        positionTutorialWindow(null, document.querySelector('#gaTutorialWindow .ga-tut-window'), step);
    }

    // union: one frame around all targets that are visible.
    function targetRect(step) {
        const target = getTarget(step.selector);
        if (!target || !isElementVisible(target)) return null;
        const list = step.union ? step.selector.map((sel) => document.querySelector(sel)).filter(isElementVisible) : [target];
        const rects = list.map((el) => el.getBoundingClientRect());
        const left = Math.min(...rects.map((r) => r.left));
        const top = Math.min(...rects.map((r) => r.top));
        const right = Math.max(...rects.map((r) => r.right));
        const bottom = Math.max(...rects.map((r) => r.bottom));
        return { left, top, right, bottom, width: right - left, height: bottom - top };
    }

    function focusTarget(step) {
        if (!step || !step.selector) return;
        const target = getTarget(step.selector);
        if (!target || !isElementVisible(target)) return;
        const tall = target.getBoundingClientRect().height > window.innerHeight * 0.7;
        target.scrollIntoView({ block: tall ? 'start' : 'center', inline: 'nearest', behavior: 'smooth' });
    }

    function updateSpotlight() {
        const root = document.getElementById('gaTutorialOverlay');
        const windowRoot = document.getElementById('gaTutorialWindow');
        const spot = document.getElementById('gaTutorialSpotlight');
        const win = windowRoot ? windowRoot.querySelector('.ga-tut-window') : null;
        if (!root || !spot || !win) return;
        document.querySelectorAll('.ga-tut-target').forEach((el) => el.classList.remove('ga-tut-target'));
        const step = state.steps[state.index];
        if (!step || !step.selector) {
            spot.classList.remove('active');
            positionTutorialWindow(null, win, step);
            return;
        }
        const target = getTarget(step.selector);
        if (step.freeView) {
            spot.classList.remove('active');
            positionTutorialWindow(target, win, step);
            return;
        }
        if (!target || !isElementVisible(target)) {
            spot.classList.remove('active');
            positionTutorialWindow(null, win, step);
            return;
        }

        const rect = targetRect(step);
        const pad = step.pad || 10;
        const left = Math.max(6, rect.left - pad);
        const top = Math.max(6, rect.top - pad);
        const width = Math.min(window.innerWidth - left - 6, rect.width + (pad * 2));
        const height = Math.min(window.innerHeight - top - 6, rect.height + (pad * 2));

        spot.style.left = `${left}px`;
        spot.style.top = `${top}px`;
        spot.style.width = `${Math.max(24, width)}px`;
        spot.style.height = `${Math.max(24, height)}px`;
        spot.classList.add('active');
        if (!step.union) target.classList.add('ga-tut-target');
        positionTutorialWindow(target, win, step);
    }

    function positionTutorialWindow(target, winEl, step) {
        const win = winEl || document.querySelector('#gaTutorialWindow .ga-tut-window');
        if (!win) return;
        const pad = 12;
        const gap = 12;
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        win.style.left = '50%';
        win.style.top = '50%';
        win.style.right = 'auto';
        win.style.bottom = 'auto';
        win.style.transform = 'translate(-50%, -50%)';

        const wr = win.getBoundingClientRect();
        const w = Math.min(wr.width, vw - pad * 2);
        const h = Math.min(wr.height, vh - pad * 2);

        if (!target) {
            const cx = Math.max(pad, Math.min(vw - w - pad, (vw - w) / 2));
            const cy = Math.max(pad, Math.min(vh - h - pad, (vh - h) / 2));
            win.style.left = `${cx}px`;
            win.style.top = `${cy}px`;
            win.style.transform = 'none';
            return;
        }

        const tr = targetRect(step) || target.getBoundingClientRect();
        const placement = String(step?.windowPlacement || '').toLowerCase();

        if (placement === 'top-left') {
            win.style.left = `${pad}px`;
            win.style.top = `${pad}px`;
            win.style.transform = 'none';
            return;
        }
        if (placement === 'top-right') {
            win.style.left = `${Math.max(pad, vw - w - pad)}px`;
            win.style.top = `${pad}px`;
            win.style.transform = 'none';
            return;
        }

        if (vw <= 700) {
            const placeTop = tr.top > (vh * 0.45);
            const mobileBottomSafe = Math.max(74, pad + 52);
            const y = placeTop ? pad : (vh - h - mobileBottomSafe);
            const x = Math.max(pad, Math.min(vw - w - pad, (vw - w) / 2));
            win.style.left = `${x}px`;
            win.style.top = `${Math.max(pad, y)}px`;
            win.style.transform = 'none';
            return;
        }

        const spaceRight = vw - tr.right - pad;
        const spaceLeft = tr.left - pad;
        const spaceBottom = vh - tr.bottom - pad;
        const spaceTop = tr.top - pad;

        let x = Math.max(pad, Math.min(vw - w - pad, (vw - w) / 2));
        let y = Math.max(pad, Math.min(vh - h - pad, (vh - h) / 2));

        if (spaceRight >= (w + gap)) {
            x = tr.right + gap;
            y = tr.top + ((tr.height - h) / 2);
        } else if (spaceLeft >= (w + gap)) {
            x = tr.left - w - gap;
            y = tr.top + ((tr.height - h) / 2);
        } else if (spaceBottom >= (h + gap)) {
            x = tr.left + ((tr.width - w) / 2);
            y = tr.bottom + gap;
        } else if (spaceTop >= (h + gap)) {
            x = tr.left + ((tr.width - w) / 2);
            y = tr.top - h - gap;
        } else {
            const targetCx = tr.left + (tr.width / 2);
            const leftCandidate = targetCx + gap;
            const rightCandidate = targetCx - w - gap;
            x = leftCandidate;
            if (leftCandidate + w > vw - pad) x = rightCandidate;
            if (x < pad || x + w > vw - pad) x = (vw - w) / 2;
            y = (tr.top > (vh / 2)) ? pad : (vh - h - pad);
        }

        x = Math.max(pad, Math.min(vw - w - pad, x));
        y = Math.max(pad, Math.min(vh - h - pad, y));
        win.style.left = `${x}px`;
        win.style.top = `${y}px`;
        win.style.transform = 'none';
    }

    function handleKeydown(evt) {
        if (!state.active) return;
        if (evt.key === 'Escape') {
            evt.preventDefault();
            stopTutorial(true);
            return;
        }
        if (evt.key === 'ArrowRight') {
            evt.preventDefault();
            nextStep();
            return;
        }
        if (evt.key === 'ArrowLeft') {
            evt.preventDefault();
            prevStep();
        }
    }

    window.openInteractiveTutorial = function (opts) {
        startTutorial(opts || {});
    };

    // Language switch while the tutorial is open: rebuild the steps and redraw the current one.
    if (window.GAI18n && typeof window.GAI18n.onChange === 'function') {
        window.GAI18n.onChange(() => {
            if (!state.active) return;
            state.steps = buildSteps();
            renderStep();
        });
    }

    window.closeInteractiveTutorial = function () {
        stopTutorial(true);
    };

    // The first start belongs to the setup (setup-guide.js), which offers this tour at its end.
})();
