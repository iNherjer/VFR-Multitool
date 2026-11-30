// Example mission of the tour (tutorial.js): EDTW Winzeln-Schramberg to EDNY Friedrichshafen.
// Presentation only: fills the briefing while the tour shows it and puts everything back
// afterwards. No mission data, no network, nothing is stored.
// Photos: Carsten Steger, CC BY-SA 4.0 (assets/tutorial, reduced in size).
(function () {
    'use strict';
    const L = (de, en) => (window.GAI18n && window.GAI18n.getLanguage() === 'en' ? en : de);
    const TAS = 115;
    const GPH = 9;
    const ROUTE = [
        { id: 'EDTW', lat: 48.2792, lon: 8.4283, freq: '118.390' }, { id: 'Tuttlingen', lat: 47.985, lon: 8.818, freq: '' },
        { id: 'Pfullendorf', lat: 47.925, lon: 9.255, freq: '' }, { id: 'EDNY', lat: 47.6713, lon: 9.5115, freq: '120.080' }
    ];
    const PLACES = {
        Dep: {
            icao: 'EDTW', name: 'Winzeln-Schramberg', coords: '48.2792, 8.4283', rwy: '14/32 – 704m', image: 'edtw', photo: 'Aerial_image_of_the_Winzeln-Schramberg_airfield.jpg',
            freq: [['WINZELN RADIO', '118.390']],
            text: () => L('Der Sonderlandeplatz Winzeln-Schramberg liegt am Rand des Schwarzwalds in Baden-Württemberg, zwischen Aichhalden, Rötenberg, Heiligenbronn und Winzeln.\n\nFeste Betriebszeiten gibt es nicht: Vor dem Flug meldest du dich an (PPR). Am Wochenende ist der Turm meist besetzt. Der Platz liegt auf 2310 ft.',
                'Winzeln-Schramberg airfield lies on the edge of the Black Forest in Baden-Württemberg, between Aichhalden, Rötenberg, Heiligenbronn and Winzeln.\n\nThere are no fixed opening hours: you announce yourself before the flight (PPR). At weekends the tower is usually staffed. The field is at 2310 ft.')
        },
        Dest: {
            icao: 'EDNY', name: 'Friedrichshafen', coords: '47.6713, 9.5115', rwy: '06/24 – 2356m', image: 'edny', photo: 'Aerial_image_of_the_Friedrichshafen_airport.jpg',
            freq: [['FRIEDRICHSHAFEN TOWER', '120.080'], ['ATIS', '129.605']],
            text: () => L('Der Flughafen Friedrichshafen, auch Bodensee-Airport genannt, ist der südlichste Verkehrsflughafen Deutschlands. Er liegt direkt am Nordufer des Bodensees auf 1367 ft.\n\nNebenan findest du die Messe, das Dornier-Museum und die Heimat der Zeppeline. Hier musst du vor der Landung mit dem Tower sprechen.',
                'Friedrichshafen Airport, also called Bodensee-Airport, is Germany’s southernmost commercial airport. It lies right on the northern shore of Lake Constance at 1367 ft.\n\nNext door you find the trade fair, the Dornier Museum and the home of the Zeppelins. Here you must talk to the tower before landing.')
        }
    };
    let saved = null;

    const $ = (id) => document.getElementById(id);
    const rad = (value) => value * Math.PI / 180;
    function leg(a, b) {
        const dLat = rad(b.lat - a.lat);
        const dLon = rad(b.lon - a.lon);
        const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
        const course = Math.atan2(Math.sin(dLon) * Math.cos(rad(b.lat)), Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(dLon));
        const nm = 2 * 3440.065 * Math.asin(Math.sqrt(h));
        return { from: a, to: b, nm: Math.round(nm), course: Math.round((course * 180 / Math.PI + 360) % 360), min: Math.round(nm / TAS * 60), gal: nm / TAS * GPH };
    }
    const legs = ROUTE.slice(1).map((point, index) => leg(ROUTE[index], point));
    const total = legs.reduce((sum, item) => ({ nm: sum.nm + item.nm, min: sum.min + item.min, gal: sum.gal + item.gal }), { nm: 0, min: 0, gal: 0 });

    function navLog() {
        const rows = legs.map((item, index) => `<tr><td>${index + 1}. ${item.from.id}<br>&rarr; ${item.to.id}</td><td>${item.from.freq}<br>${item.to.freq}</td><td>${String(item.course).padStart(3, '0')}°</td><td>${item.nm}</td><td>${item.min}</td><td>${item.gal.toFixed(1)}</td></tr>`).join('');
        return `<table class="ga-tut-navlog"><tr><th>${L('Route', 'Route')}</th><th>FREQ</th><th>HDG</th><th>NM</th><th>Min</th><th>Gal</th></tr>${rows}<tr class="total"><td colspan="3">TOTAL</td><td>${total.nm}</td><td>${total.min}</td><td>${total.gal.toFixed(1)}</td></tr></table>`;
    }
    const svg = (viewBox, className, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" class="${className}" viewBox="${viewBox}" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
    // Rough sketch of the region: Black Forest, Lake Constance and the planned route.
    function routeMap() {
        const x = (lon) => (lon - 8.25) / 1.5 * 150;
        const y = (lat) => (48.4 - lat) / 1.0 * 150;
        const points = ROUTE.map((p) => `${x(p.lon).toFixed(1)},${y(p.lat).toFixed(1)}`);
        const [start, end] = [ROUTE[0], ROUTE[3]];
        const dot = (p, color) => `<circle cx="${x(p.lon)}" cy="${y(p.lat)}" r="4.5" fill="${color}" stroke="#111" stroke-width="1.5"/>`;
        return svg('0 0 150 150', 'ga-tut-map', L('Beispielroute von EDTW nach EDNY', 'Example route from EDTW to EDNY'),
            `<rect width="150" height="150" fill="#dfe6c8"/><path d="M0 0H34Q20 60 30 150H0z" fill="#b9cf9c"/><path d="M40 60Q75 45 105 25L125 40Q90 60 60 85z" fill="#cbd8ac"/>`
            + `<path d="M78 99Q88 96 95 104Q112 110 128 119Q143 126 150 133V150H138Q118 128 100 119Q86 112 78 99z" fill="#8fbfe0"/>`
            + `<polyline points="${points.join(' ')}" fill="none" stroke="#d93829" stroke-width="3" stroke-linejoin="round"/>${dot(start, '#44ff44')}${dot(end, '#ff4444')}`
            + `<g font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#222"><text x="${x(start.lon) + 7}" y="${y(start.lat) + 1}">EDTW</text><text x="${x(end.lon) - 12}" y="${y(end.lat) - 8}">EDNY</text></g>`);
    }
    // Simplified height profile: field, Swabian Jura, lake shore; cruise at 4500 ft.
    function profile() {
        const y = (ft) => 190 - ft / 5500 * 165;
        const ground = [[0, 2310], [30, 2250], [60, 2500], [95, 2950], [125, 2700], [150, 2250], [185, 2550], [225, 2150], [260, 1950], [300, 1700], [340, 1450], [380, 1367]];
        const line = ground.map(([px, ft]) => `${px + 10} ${y(ft).toFixed(1)}`).join(' L');
        return svg('0 0 400 210', 'ga-tut-profile', L('Vereinfachtes Höhenprofil', 'Simplified height profile'),
            `<rect width="400" height="210" fill="#d5e8f5"/><g stroke="#9fb9ca" stroke-width="1" stroke-dasharray="3 4">${[2000, 3000, 4000, 5000].map((ft) => `<path d="M10 ${y(ft)}H390"/>`).join('')}</g>`
            + `<path d="M10 205 L${line} L390 205z" fill="#8d9c64" stroke="#5c6a3c" stroke-width="2"/>`
            + `<path d="M10 ${y(2310)} L90 ${y(4500)} H290 L390 ${y(1367)}" fill="none" stroke="#d93829" stroke-width="3"/>`
            + `<g font-family="Arial, sans-serif" font-size="12" fill="#23303a"><text x="160" y="${y(4500) - 7}" font-weight="bold">4500 ft</text><g fill="#fff" font-weight="bold"><text x="16" y="200">EDTW</text><text x="348" y="200">EDNY</text></g>${[3000, 4000, 5000].map((ft) => `<text x="12" y="${y(ft) - 2}" font-size="9" fill="#5b7383">${ft}</text>`).join('')}</g>`);
    }

    // Only what the example changes: content and inline style of each element.
    function keep(id) {
        const node = $(id);
        if (!node || saved.nodes.has(node)) return node;
        saved.nodes.set(node, { html: node.innerHTML, style: node.getAttribute('style') });
        return node;
    }
    function text(id, value) { const node = keep(id); if (node) node.innerText = value; }
    function html(id, value) { const node = keep(id); if (node) node.innerHTML = value; }
    function style(id, values) {
        const node = $(id);
        if (!node) return;
        if (!saved.styles.has(node)) saved.styles.set(node, node.getAttribute('style'));
        Object.assign(node.style, values);
    }
    function overlay(id, markup) {
        const host = $(id);
        if (!host) return;
        const layer = document.createElement('div');
        layer.className = 'ga-tut-overlay';
        layer.innerHTML = markup;
        host.append(layer);
        saved.layers.push(layer);
    }
    const front = () => Math.max(0, ['notePage1', 'notePage2', 'notePage3', 'notePage4', 'notePage5'].findIndex((id) => $(id)?.classList.contains('front-note')));

    const HINTS = [
        ['.briefing-save-pin', () => L('📌 würde den Flug jetzt an deine Pinnwand heften.', '📌 would now pin the flight to your pinboard.')],
        ['.briefing-export-pin', () => L('💾 würde jetzt die Auswahl zum Weitergeben öffnen: Flugplan für den Simulator oder Code für Freunde.', '💾 would now open the choices for passing it on: flight plan for the simulator or code for friends.')],
        ['.briefing-pdf-pin', () => L('📄 würde jetzt ein PDF zum Ausdrucken erstellen.', '📄 would now create a PDF for printing.')],
        ['.retro-switch-container, #wikiDepLinks a, #wikiDestLinks a', () => L('Hier öffnest du sonst das aktuelle Wetter (METAR) oder die offiziellen Platzunterlagen (AIP).', 'Here you normally open the current weather (METAR) or the official airfield documents (AIP).')],
        ['#wikiDepImageContainer, #wikiDestImageContainer', () => L('Ein Klick auf das Foto zeigt es sonst groß.', 'A click on the photo normally shows it large.')],
        ['.briefing-photo-attachment', () => L('Ein Klick auf die Karte öffnet sonst den Kartentisch.', 'A click on the map normally opens the map table.')],
        ['.copy-box', () => L('Hier kopierst du sonst die Koordinaten.', 'Here you normally copy the coordinates.')],
        ['#navLogAirspaceFilter, label', () => L('Damit filterst du sonst die Luftraumwarnungen nach deiner Flughöhe.', 'This normally filters the airspace warnings by your altitude.')]
    ];
    // The example has no real flight behind it: buttons explain themselves instead of acting.
    function guard(event) {
        const hit = HINTS.find(([selector]) => event.target.closest?.(selector));
        if (!hit || event.target.closest('.ga-tut-credit a')) return;
        event.preventDefault();
        event.stopPropagation();
        if (event.type === 'click' && saved?.onHint) saved.onHint(hit[1]());
    }

    function place(key, page) {
        const item = PLACES[key];
        text(`m${key}ICAO`, item.icao);
        text(`m${key}Name`, item.name);
        text(`m${key}Coords`, item.coords);
        text(`m${key}Rwy`, item.rwy);
        text(`wiki${key}NameDisplay`, `${item.icao} – ${item.name}`);
        text(`wiki${key}RwyText`, item.rwy);
        html(`wiki${key}FreqText`, item.freq.map(([name, value]) => `📻 ${name}: ${value}`).join('<br>'));
        text(`wiki${key}DescText`, item.text());
        html(page, `<span class="ga-tut-credit">${L('Foto', 'Photo')}: <a href="https://commons.wikimedia.org/wiki/File:${item.photo}" target="_blank" rel="noopener noreferrer">Carsten Steger</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.${L('de', 'en')}" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, ${L('verkleinert', 'reduced')}</span>`);
        style(`wiki${key}RwyText`, { display: 'block' });
        style(`wiki${key}Links`, { display: 'block' });
        style(`wiki${key}Image`, { backgroundImage: `url('assets/tutorial/${item.image}.webp')` });
        style(`wiki${key}ImageContainer`, { display: 'block' });
    }

    function show(onHint) {
        const box = $('briefingBox');
        // A briefing of the pilot's own is shown instead and never touched.
        if (!box || saved || box.style.display === 'block') return;
        saved = { display: box.style.display, nodes: new Map(), styles: new Map(), layers: [], front: front(), onHint };
        text('mTitle', L('Ein Tag am Bodensee', 'A day at Lake Constance'));
        text('mStory', L('Lena, Tom und Aylin haben heute frei und möchten den Tag am Bodensee verbringen. Mit dem Auto wären sie ewig unterwegs, mit dir dauert es nur eine gute halbe Stunde. Im Gepäck: Badesachen und ein Picknickkorb.\n\nDieser Beispielauftrag gehört zum Rundgang und verschwindet danach wieder.',
            'Lena, Tom and Aylin have the day off and want to spend it at Lake Constance. By car it would take ages, with you it is just over half an hour. In their luggage: swimwear and a picnic basket.\n\nThis example mission belongs to the tour and disappears afterwards.'));
        text('mPay', '3 PAX');
        text('mWeight', '~ 240 kg');
        text('mDistNote', `${total.nm} NM`);
        text('mHeadingNote', `${legs[0].course}°`);
        text('mETENote', `${total.min} Min.`);
        place('Dep', 'airportDepartureInfoSources');
        place('Dest', 'airportDestinationInfoSources');
        html('briefingNavLog', navLog());
        html('waypointList', legs.map((item) => `<div class="wp-row"><span class="wp-name">${item.from.id} ➔ ${item.to.id}</span><span class="wp-data">${item.nm} NM</span></div>`).join(''));
        text('distDrum', String(total.nm));
        text('timeDrum', String(total.min));
        text('fuelDrum', total.gal.toFixed(1));
        for (const id of ['uiDepDetailMap', 'uiDestDetailMap', 'metarContainerDep', 'metarContainerDest', 'routeAirspacesContainer', 'verticalProfileCanvas']) style(id, { display: 'none' });
        text('verticalProfileStatus', L('Vereinfachtes Beispiel: grün das Gelände, rot deine geplante Flughöhe.', 'Simplified example: green is the terrain, red your planned altitude.'));
        style('notePage5', { display: '' });
        overlay('miniMap', routeMap());
        overlay('verticalProfileContainer', profile());
        // The sketch comes first, its explanation below it.
        $('verticalProfileContainer')?.prepend(saved.layers[saved.layers.length - 1]);
        for (const type of ['click', 'pointerdown', 'mousedown', 'change']) box.addEventListener(type, guard, true);
        box.style.display = 'block';
        window.gaBriefingEnvelope?.receive();
        page(0);
    }
    function hide() {
        if (!saved) return;
        const box = $('briefingBox');
        for (const type of ['click', 'pointerdown', 'mousedown', 'change']) box.removeEventListener(type, guard, true);
        saved.layers.forEach((layer) => layer.remove());
        saved.nodes.forEach((before, node) => { node.innerHTML = before.html; });
        saved.styles.forEach((before, node) => { if (before === null) node.removeAttribute('style'); else node.setAttribute('style', before); });
        box.style.display = saved.display;
        const index = saved.front;
        saved = null;
        page(index);
        window.gaBriefingEnvelope?.receive();
    }
    // Brings a page of the briefing to the front (example or the pilot's own).
    function page(index) { if (typeof window.setMissionNoteFrontIndex === 'function') window.setMissionNoteFrontIndex(index); }

    window.GATutorialDemo = { show, hide, page, front, active: () => Boolean(saved) };
})();
