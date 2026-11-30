// Generated from i18n/en-help.js by sync-efb-web-assets.js. Do not edit.
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
// English help popovers (the "?" buttons). German source: SETTINGS_HELP_CONTENT in app.js.
// Item keys use the slug of the German term (see _settingsHelpSlug in app.js).
// A missing entry keeps the German text, so partial coverage is safe.
(function (root) {
  if (!root.GAI18n) return;
  var entries = {
    'help.close': 'Close help'
  };
  var section = (helpKey, head, items) => {
    var base = `help.${helpKey}`;
    Object.keys(head).forEach(k => {
      entries[`${base}.${k}`] = head[k];
    });
    Object.keys(items).forEach(slug => {
      var _items$slug = _slicedToArray(items[slug], 2),
        term = _items$slug[0],
        text = _items$slug[1];
      if (term) entries[`${base}.${slug}.term`] = term;
      if (text) entries[`${base}.${slug}.text`] = text;
    });
  };
  section('map-table', {
    kicker: 'Map',
    title: 'Map table',
    intro: 'The map table is the large planning and flight map. Check route, weather, profile and live position here.'
  }, {
    'route-reset': ['Route Reset', 'Removes manual route changes and restores the planned main route. During a detour (Direct To with the mission kept), Route Reset ends the detour and returns to the mission route.'],
    'suche-lupe': ['Search (magnifier)', 'Searches airports, navaids and reporting points and shows the hit on the map. In Direct-To mode the magnifier lights up: a selected hit then becomes departure or destination.'],
    'profil': ['Profile', 'Shows or hides the height profile with distance, altitude, terrain and clouds.'],
    'anzeige': ['Display', 'Opens options such as snapping, direct line, weather, VFR index, terrain avoid, traffic, autozoom and map bars.'],
    'einzelklick-aus': ['Single tap: off', 'A short tap on airports, VRPs and navaids selects nothing. Mouse-over tooltips on the PC stay available.'],
    'einzelklick-tooltip': ['Single tap: tooltip', 'A short tap only shows the compact object info. Meant mainly for phones and tablets.'],
    'einzelklick-tafeln': ['Single tap: panels', 'A short tap opens the detailed airport, VRP or navaid panel. Long tap for “What is here?” works independently.'],
    'audio': ['Audio', 'Opens warning voices, audio effects and passenger voice for the map table.'],
    'direct-to': ['Direct To', 'Plans a direct route. Departure: own position (“📍 Start here” button next to the aircraft), a point on the map or a search hit. Destination: a point on the map or a search hit.'],
    'direct-to-mit-mission': ['Direct To with a mission', 'If a mission is active, the app asks first. “Discard mission” aborts the mission when the destination is set and clears route, scene and cargo; Route Reset then returns to the first Direct-To plan. “Keep mission” flies Direct To as a detour: the mission keeps running in the background, its route is faded and locked, the detour (cyan) can be edited freely. Route Reset returns to the mission route; when the mission ends, the detour is removed.'],
    'mission-starten': ['Start mission', 'Starts or controls the active mission when a mission draft is ready.'],
    'zeichenwerkzeuge': ['Drawing tools', 'The left toolbar offers markings, notes, bearings and map aids.'],
    'kartenprofil': ['Map profile', 'The profile bar shows climb, descent and obstacles along the route.'],
    'schliessen': ['Close', 'Closes the map table and returns to the main view.']
  });
  section('dispatcher', {
    kicker: 'Jobs',
    title: 'AI Dispatcher',
    intro: 'Choose whether missions come from the local database or whether Gemini or OpenAI may create new jobs.'
  }, {
    'schalter': ['Switch', 'Turns AI missions on or off. Off means the app uses fixed local jobs.'],
    'api-key': ['API key', 'Optional provider keys for Gemini and OpenAI. The active provider decides which key is used for text and voice.'],
    'provider-profil': ['Provider / Profile', 'Auto is normal operation, Economy prefers cheaper models, Quality prefers stronger text models. High Quality uses Gemini 3.5 Flash first for Gemini.'],
    'kosten-grob': ['Rough cost', null],
    'status': ['Status', 'Shows whether the key was checked successfully last time.'],
    'sicherheit': ['Security', 'The key is only stored in this browser and is not written to your profile. Browser extensions or a compromised device can still read local data.']
  });
  section('pilot-sync', {
    intro: 'This group connects your local cockpit with your pilot ID, cloud data and optionally the PC tracker.'
  }, {
    'pilot-id': ['Pilot ID', 'Your name in the system. The app uses it to know which data belongs to you.'],
    'pin': ['PIN', 'Protects your pilot ID. Without the matching PIN, sync stays locked.'],
    'login': ['Login', 'Signs you in with pilot ID and PIN and unlocks the cloud features.'],
    'pc-tracker': ['PC tracker', 'Downloads the small Windows tool that can send live position and flight state from MSFS.'],
    'auto-sync': ['Auto-Sync', 'On from the start: saves everything by itself as soon as you are signed in, so your flights are the same on all your devices. Best left on.'],
    'push-pull': ['Push / Pull', 'Normally not needed because Auto-Sync does it. Push saves right now what is on this device. Pull fetches the last saved state to this device.'],
    'live-gps': ['Live GPS', 'Shows whether live data from the tracker is arriving.'],
    'missionsstatus': ['Mission status', 'Shows what the running mission expects right now, for example ground stabilization or the next step.'],
    'mission-reset': ['Mission reset', 'Resets the running mission without deleting anything else.'],
    'auto-load': ['Auto load', 'Loads mission cargo automatically when this option is on.']
  });
  section('crew-board', {
    intro: 'Connect to a shared crew board here so others can see the same flight context.'
  }, {
    'crew-code': ['Crew code', 'The shared group name, for example an airfield code. Everyone with the same code ends up on the same board.'],
    'anzeigename': ['Display name', 'The name shown for you. If it stays empty, the app uses your pilot ID.'],
    'beitreten-update': ['Join / Update', 'Joins the crew or updates your name and status.'],
    'verlassen': ['Leave', 'Removes you from the current crew group.'],
    'status': ['Status', 'Shows whether you are connected right now.']
  });
  section('aircraft-presets', {
    intro: 'Aircraft presets store the key planning values of your aircraft so missions and times become more realistic.'
  }, {
    'preset-liste': ['Preset list', 'Up to 10 aircraft presets. + creates a new one, clicking a preset opens the editor. You can also delete it there.'],
    'schnellwahl': ['Quick slots', 'The three buttons next to the mission parameters are quick slots. A click selects the assigned preset. Right-click or long press opens a list where you assign a different preset to the button.'],
    'boarding-szene': ['Boarding scene', 'Boarding points are saved per preset. Choose the preset in the selector above the boarding editor.'],
    'name': ['Name', 'Free display name for the aircraft.'],
    'tas': ['TAS', 'True airspeed in knots. This value sets the planned cruise speed.'],
    'gph': ['GPH', 'Fuel flow in gallons per hour. The app uses it to estimate fuel burn.'],
    'sitze': ['Seats', 'Total number of seats for mission planning, including the pilot seat.'],
    'max-zuladung': ['Max. payload', 'Maximum payload in kilograms. Stored as aircraft metadata and can later be used for payload checks.'],
    'klasse': ['Class', 'Technical class such as SEP, MEP, turboprop, jet or heli.'],
    'einsatzprofile': ['Mission profiles', 'Private/travel, business/charter, cargo, utility/work, bush/STOL and training only limit the random rotation. Without a selection, Auto stays unrestricted; picking a specific mission in the mission picker always remains possible.'],
    'preset-speichern': ['Save preset', 'Saves all values of the preset. When signed in, presets and quick slots are synced with your pilot ID.']
  });
  section('boarding-scene', {
    title: 'Boarding scene',
    intro: 'These tools decide where passengers, markers and the boarding path appear relative to the aircraft.'
  }, {
    'tuer': ['Door', 'Controls whether the boarding scene is planned with the door open.'],
    'marker': ['Marker', 'Shows a visible marker for the boarding position.'],
    'punkt-auswahl': ['Point selection', 'Selects the waypoint you want to edit.'],
    'wegpunkt': ['+ Waypoint', 'Inserts a new waypoint after the selected point.'],
    'punktanzeige': ['Point readout', 'Shows the current position of the selected point relative to the aircraft.'],
    'pfeile': ['Arrows', 'Move the point forward, back, left or right.'],
    'punkt-zurueck-vor': ['Point earlier / later', 'Changes the order of the selected waypoint.'],
    'loeschen': ['Delete', 'Removes the selected waypoint from the boarding path.'],
    'reset': ['Reset', 'Resets the boarding configuration for this slot to default values.'],
    'szene-neu-setzen': ['Place scene again', 'Applies the current boarding configuration to the scene right away.']
  });
  section('appearance', {
    kicker: 'Appearance',
    title: 'Appearance',
    intro: 'This group only changes how the app looks. Your mission and aircraft data stay the same.'
  }, {
    'modern': ['Modern', 'Clean, current look with glass and gradient elements.'],
    'analog': ['Analog', 'More classic panel look with an instrument feel.'],
    'navcom': ['NavCom', 'Radio look with a dark control surface.'],
    'ops-1940': ['Ops 1940', 'Retro control surface with a military touch.'],
    'win95': ['Win95', 'Window frames, buttons and desktop look in the style of early Windows.'],
    'schieberegler': ['Slider', 'Switches between the five looks.'],
    'seitengrosse': ['Page size', 'Scales the whole web app in the browser from 30% to 150%. Minus and plus change the value in 5% steps; Reset returns to 100%.'],
    'wofuer-gut': ['What is it for?', 'Helps when the app looks too large or too small in the browser, for example on Quest/VR, tablet, phone, small windows or very high-resolution monitors.'],
    'schaerfe-grenze': ['Sharpness limit', 'This setting enlarges or shrinks the app but does not create extra physical pixels. If a VR browser only upscales its window, the content stays soft even when shown larger.'],
    'geraete': ['Devices', 'The setting is not VR-specific. It works on every device whose browser supports CSS zoom and is stored locally per browser.']
  });
  root.GAI18n.register('en', entries);
})(typeof globalThis !== 'undefined' ? globalThis : this);
