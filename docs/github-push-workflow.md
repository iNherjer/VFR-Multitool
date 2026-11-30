# GitHub Push Workflow (verbindlich)

Diese Regeln gelten als Standard fuer normale Pushes in diesem Repo. Das Standardziel ist immer
`origin/main`, ausser der User verlangt ausdruecklich einen separaten Branch oder PR.

## 0) Authentifizierung ohne `gh`-Sitzung

Normale Pushes und Release-Uploads duerfen nicht von einer dauerhaft angemeldeten
GitHub-CLI-Sitzung abhaengen. Auf macOS nutzt Git den Credential Helper
`osxkeychain`; wenn `git push origin main` funktioniert, ist dieser Git-Zugang die
verbindliche Authentifizierungsquelle.

- Branches und Tags immer mit `git push` uebertragen.
- GitHub-Releases und Release-Assets mit
  `node tools/publish-github-release.mjs` veroeffentlichen.
- Der Publisher liest das vorhandene GitHub-Token nur im eigenen Prozess ueber
  `git credential fill`, gibt es niemals aus und schreibt es weder in Dateien noch
  in die Prozessargumente.
- Der Publisher prueft den bereits gepushten Tag, legt neue Releases zunaechst als
  Draft an, verifiziert Dateigroesse und GitHub-SHA-256 und veroeffentlicht erst
  danach. Vorhandene abweichende Assets werden niemals ersetzt.
- `gh` bleibt optional fuer Funktionen ohne lokalen Ersatz, insbesondere GitHub-
  Actions-Logs. Ein fehlerhafter `gh auth status` blockiert normale Pushes und
  Release-Uploads nicht, solange der Git-Credential-Store funktioniert.

Trockenlauf ohne Netzwerk oder Anmeldung:

```bash
node tools/publish-github-release.mjs \
  --repo iNherjer/GA-Dispatcher-Alpha \
  --tag v355 \
  --title "Tracker v355 Alpha" \
  --asset ga-tracker-client/VFR-Multitool-Tracker.exe \
  --latest false \
  --dry-run
```

## 1) Normaler Push nach `origin/main`

1. Vor dem Push immer zuerst die SW-Version in `sw.js` erhoehen:
   - `const CACHE = 'ga-dispatcher-vXXX';`
   - `XXX` um `+1` erhoehen.
2. Preflight:
   - `git status -sb`
   - `git diff --stat`
3. Nur gewuenschte Dateien committen:
   - Bei gemischtem Worktree niemals `git add -A`.
   - Stattdessen explizit nur die Fix-Dateien stage'n, z. B. `git add sw.js index.html sync.js`.
4. Ausgeschlossene Dateien nicht committen/pushen. Details stehen in Abschnitt 1b.
5. Nach `origin/main` pushen:
   - Wenn der aktuelle Branch `main` ist: `git push origin main`
   - Wenn Codex auf einem Arbeitsbranch steht, der Stand aber direkt nach `main` soll: zuerst Fast-Forward pruefen, dann `git push origin HEAD:main`
   - Nicht nur den Arbeitsbranch pushen, wenn der User "main" oder den normalen Push meint.

## 1a) Codex-Hinweise

1. Wenn Codex in einer Sandbox laeuft, koennen Branch-/Upstream-Schritte Freigaben brauchen, weil sie in `.git` schreiben.
2. Das ist kein inhaltlicher Blocker: nach Freigabe normal mit `git switch`, `git push origin HEAD:main` oder `git branch --set-upstream-to=...` fortfahren. `git push -u origin <branch>` nur nutzen, wenn wirklich ein separater Branch/PR gewuenscht ist.
3. Wenn der Remote-Push erfolgreich war, aber das lokale Upstream-Tracking wegen `.git/config` scheitert:
   - Remote-Branch kurz mit `git ls-remote --heads origin <branch>` pruefen.
   - Danach bei Bedarf `git fetch origin <branch>:refs/remotes/origin/<branch>` und `git branch --set-upstream-to=origin/<branch> <branch>` ausfuehren.

## 1b) Dateien, die beim normalen Push ausgeschlossen bleiben

Diese Dateien duerfen bei normalen Fixes nicht gestaged werden:

- OS-/Editor-Metadaten: `.DS_Store`, `.claude/`
- Secrets und lokale Keys: `.env`, `.env.*`, `key.env.local`, `key.env.*`
- Gebaute Tracker-EXE: `ga-tracker-client/VFR-Multitool-Tracker.exe`
- Cloudflare/Wrangler-Zustand und Cache: `tools/cloudflare-worker/.wrangler/`
- temporaere Analyse- und Dry-run-Artefakte: neue Ad-hoc/SAR/Bush-JSONs unter `analysis/`
- lokale Zwischenablagen und extrahierte Arbeitsdateien: `tmp/`, `SimObjects_Visuals.pdf`
- Workbench-Caches: `.workbench-cache/`, `tools/workbench-cache/`, `workbench-cache/`

Wenn ein Analyse-Snapshot ausnahmsweise als Beleg in den Commit gehoert, muss er
absichtlich und einzeln mit `git add -f <datei>` gestaged werden. Vor jedem Commit
den staged Diff mit `git diff --cached --stat` und bei Bedarf mit
`git diff --cached -- <datei>` kontrollieren.

### Pruefung gegen private Daten

Das Repo ist oeffentlich, und GitHub behaelt jeden Push im Verlauf. Vor jedem Push prueft
`tools/check-public-files.mjs` die neuen Commits auf Schluessel, Benutzerordner, private
Mailadressen und lokale Dateien. Einmal pro Klon einrichten:

```bash
node tools/check-public-files.mjs --install
```

Bei einem Fund den Commit bereinigen, nicht mit `--no-verify` umgehen. Keine Namen, Pilot-IDs
oder PINs von Testern in Code, Tests, Doku oder Commit-Texten; stattdessen „Tester“ bzw.
Fantasiewerte. Beispielpfade mit `C:\Users\Pilot` schreiben.

## 1c) Tile-Workbench-Branch

Die Tile-Workbench pusht Tile-Daten nicht direkt nach `origin/main`, sondern nach
`origin/tile-workbench` (konfigurierbar ueber `OBS_WORKBENCH_PUSH_BRANCH` oder
`tools/workbench.config.json`).

Auf dem Linux-/Workbench-Rechner soll deshalb dauerhaft dieser Branch aktiv sein:

```bash
git fetch origin
git switch tile-workbench || git switch -c tile-workbench origin/main
```

Die Workbench blockt Tile-Pushes, wenn sie auf `main` laeuft oder wenn ein
Merge-/Rebase-Konflikt offen ist.

Vor einem normalen App-Push nach `origin/main` sollen vorhandene Tile-Commits
kontrolliert mitgenommen werden:

```bash
git fetch origin main tile-workbench
git merge --no-ff origin/tile-workbench -m "Merge tile workbench updates"
```

Danach den normalen App-Push fortsetzen. In einem gemischten Worktree diesen
Merge nur ausfuehren, wenn die betroffenen App-Aenderungen bereits bewusst
committed sind oder der Release in einem separaten sauberen Worktree gebaut wird.

## 2) Sonderfall: `ga-tracker-client/tracker.js` wurde geaendert

0. Vor jedem Tracker-, Desktop- oder EFB-Paket-Build `docs/Release Queue.md`
   lesen: Offene Eintraege werden mit ausgeliefert, ihre Doku-Hinweise
   uebertragen und die Eintraege danach nach „Ausgeliefert“ verschoben.
   Wartende Aenderungen werden dort eingereicht statt sofort gebaut.
1. Tracker-Version vor dem Build erhoehen:
   - In `ga-tracker-client/tracker.js`:
     - `TRACKER_VERSION` und `TRACKER_VERSION_CODE` um `+1` erhoehen.
   - `MIN_TRACKER_VERSION_CODE` und `MIN_TRACKER_VERSION_LABEL` in `sync.js`
     bleiben auf der aeltesten Version, die den bestehenden Web-/Relay-Vertrag
     vollstaendig erfuellt. Sie werden nur angehoben, wenn eine Web-Funktion
     nachweislich eine neue Tracker-Funktion zwingend benoetigt.
   - Additive Alpha-Funktionen werden stattdessen ueber ihren eigenen
     Capability-Handshake freigeschaltet. Ein neuer Alpha-Tracker allein ist
     kein Grund, die Stable-Runtime in der Alpha-Web-App zu sperren.
2. EXE neu bauen:
   - Im Ordner `ga-tracker-client`:
   - `npm run build:tracker`
3. Danach zusaetzlich auf `origin` releasen:
   - Jede Version als eigenen unveraenderlichen Release `v<code>` veroeffentlichen.
   - Nur die gebaute Datei `ga-tracker-client/VFR-Multitool-Tracker.exe` als Release-Asset veroeffentlichen.
   - Den Release-Commit taggen und den Tag vor dem Release-Upload pushen:
     - `git tag v<code> <release-commit>`
     - `git push origin refs/tags/v<code>`
   - Release ohne `gh`-Login erzeugen und das Asset atomar verifizieren:

     ```bash
     node tools/publish-github-release.mjs \
       --repo iNherjer/GA-Dispatcher-Alpha \
       --tag v<code> \
       --title "Tracker v<code> Alpha" \
       --asset ga-tracker-client/VFR-Multitool-Tracker.exe \
       --notes "Kurze Beschreibung der Aenderung" \
       --latest false
     ```

   - Zuerst nur `ga-tracker-client/channel/alpha.json` auf denselben Tag, die exakte Dateigroesse und SHA-256 setzen.
   - `ga-tracker-client/channel/stable.json` bleibt bis zur erfolgreichen Tester-Freigabe unveraendert.
   - Der neue Tracker muss das Protokoll der aktuell produktiven Web-App weiterhin bedienen koennen. Neue Nachrichten oder Felder werden additiv eingefuehrt und ueber Capabilities erkannt.

### 2a) Tracker von Alpha nach Stable freigeben

1. Das bereits veroeffentlichte Alpha-Artefakt wird nicht neu gebaut und nicht ersetzt.
2. Nach den Tests `ga-tracker-client/channel/stable.json` auf exakt denselben Release-Tag, dieselbe Dateigroesse und dieselbe SHA-256-Pruefsumme wie `alpha.json` setzen.
3. Desktop-Test durchfuehren: Alpha starten, auf Stable zurueckschalten und pruefen, dass die getrennte Stable-Runtime weiterhin startet.
4. Der dauerhafte App-Link `/api/tracker/download` liest den Stable-Kanal; `index.html` muss bei kuenftigen Tracker-Releases nicht erneut angepasst werden.

### 2b) Tracker-Alpha-Release Schritt fuer Schritt (verbindlich fuer alle Agenten)

Gilt fuer Codex, Claude und jeden weiteren Agenten. Stand 03.11.2026, erprobt mit v612–v614.

1. **Freigabe:** Build und Release nur nach ausdruecklichem OK des Users (siehe `docs/Release Queue.md`).
2. **Basis und Version:**
   - `git fetch origin main`, `git status -sb`, `git rev-list --left-right --count HEAD...origin/main`.
   - Naechste Version = hoechster veroeffentlichter Tracker-Tag + 1
     (`git ls-remote --tags origin 'refs/tags/v6*'`, `ga-tracker-client/channel/alpha.json`).
     Pruefen, dass der Tag noch nicht existiert. Nie eine Version wiederverwenden.
   - `docs/Release Queue.md` lesen; offene Eintraege gehen mit.
3. **Versionsstellen im Release-Commit:**
   - `ga-tracker-client/tracker.js`: `TRACKER_VERSION` und `TRACKER_VERSION_CODE`.
   - `ga-tracker-client/tracker-efb-web-client.js`: `EFB_WEB_ASSET_REVISION` = `<code>01`
     (z. B. v614 → `61401`), sonst laden EFBs alte Dateien aus dem Cache. Die Erwartungen in
     `tracker-efb-web-client.test.js` mitziehen.
   - `sw.js` Cache-Version +1.
   - Wenn geteilte Web-Dateien geaendert wurden: `node ga-tracker-client/sync-efb-web-assets.js`
     und die generierten `efb-web-assets/*` mit committen.
   - `docs/Tracker-v<code>-Release.md` anlegen; Eintrag in `docs/Release Queue.md` unter „Ausgeliefert“.
4. **Tests vor dem Commit:** `cd ga-tracker-client && node --test *.test.js` (Referenz v614:
   1540/1542, 2 uebersprungen). Neue Fehler gegen einen sauberen Stand von `origin/main`
   vergleichen (`git archive origin/main | tar -x -C <tmp>`), bevor sie als „alt“ gelten.
5. **Release-Commit:** nur die eigenen Dateien explizit stagen (nie `git add -A`), committen,
   `git push origin main`.
6. **EXE im sauberen Worktree des Release-Commits bauen**, nie im gemischten Hauptordner:

   ```bash
   git worktree add --detach <tmp>/wt-v<code> <release-commit>
   ln -s "$PWD/ga-tracker-client/node_modules" <tmp>/wt-v<code>/ga-tracker-client/node_modules
   cd <tmp>/wt-v<code>/ga-tracker-client
   npm run build:tracker -- --no-bytecode --public --public-packages "*"
   ```

   - Auf diesem Apple-Silicon-Mac (ohne Rosetta) scheitert der Bytecode-Build mit
     „spawn Unknown system error -86“; deshalb immer mit den Optionen oben.
   - Danach muss `git status` im Worktree sauber sein (der Prebuild-Sync darf nichts aendern).
7. **EXE pruefen:** `file` meldet „PE32+ … x86-64“; Groesse und SHA-256 notieren; in den Bytes
   `const TRACKER_VERSION = 'v<code>'`, die neue Asset-Revision und den eigentlichen Fix suchen.
8. **Tag und Release:**
   - `git tag v<code> <release-commit>` und `git push origin refs/tags/v<code>`.
   - Publisher **aus dem Worktree** starten (er akzeptiert nur Dateien im eigenen Repository),
     erst mit `--dry-run`, dann echt:
     `node tools/publish-github-release.mjs --repo iNherjer/GA-Dispatcher-Alpha --tag v<code>
     --title "Tracker v<code> Alpha" --asset ga-tracker-client/VFR-Multitool-Tracker.exe
     --notes "…" --latest false`.
9. **Oeffentlichen Download pruefen:** Asset per `curl -L` laden, Groesse und SHA-256 muessen
   exakt dem Build entsprechen.
10. **Alpha-Kanal:** erst danach `ga-tracker-client/channel/alpha.json` (Version, Code, Tag, URL,
    Groesse, SHA-256, `publishedAt`) setzen, Groesse/SHA in die Release-Doku eintragen, Commit
    „Activate Tracker v<code> on alpha after public download verification“, pushen und
    `raw.githubusercontent.com/.../channel/alpha.json` kontrollieren.
    `channel/stable.json` bleibt unveraendert (Stable stand am 03.11.2026 auf v605).
11. **Aufraeumen:** `node_modules`-Link entfernen, `git worktree remove --force <tmp>/wt-v<code>`.
12. **Hauptordner nachziehen** (siehe Abschnitt 5) und dem User Version, Tag, Groesse, SHA-256,
    Tests und „im MSFS-EFB noch nicht geprueft“ melden.

## 3) Prioritaet

Wenn `tracker.js` geaendert wurde, gilt beides:
1. normaler Push-Workflow (inkl. SW hochzaehlen)
2. plus EXE-Build und Release auf `origin`.

## 3a) Tracker-Desktop-App und Autoupdater

Die installierbare Desktop-App liegt unter `ga-tracker-client/desktop`. Sie
ist ein schlanker Bootstrapper und buendelt keine Tracker-EXE. Stable ist der
Standardkanal; Tester koennen auf Alpha umschalten. Beide Runtimes werden
getrennt in LocalAppData abgelegt, wobei Stable den bisherigen Pfad behaelt.

1. Vor einem Desktop-Release:
   - `version` in `ga-tracker-client/desktop/package.json` als SemVer erhoehen.
   - Stable- und Alpha-Kanal muessen auf vorhandene, unveraenderliche
     origin-Releases nach Abschnitt 2 zeigen.
2. Desktop-Tests und Build:
   - `cd ga-tracker-client/desktop`
   - `npm test`
   - `npm run build:win`
3. Release:
   - Unveraenderlichen Tag `tracker-desktop-v<version>` verwenden.
   - Installer, Blockmap und die zugehoerigen Update-Metadaten gemeinsam hochladen.
   - Bei vorhandenem Authenticode-Zertifikat zuerst die separat veroeffentlichte
     Tracker-Runtime, dann App und Installer signieren und alle Signaturen vor
     dem Upload pruefen.
4. Stable-Kanal zuletzt umschalten:
   - `npm run prepare:channel` erzeugt den Release-spezifischen Stable-Zeiger.
   - `ga-tracker-client/channel/desktop/latest.yml` muss auf die exakten
     GitHub-Release-Artefakte dieses Tags zeigen.
   - Erst nach Download-, Hash-, Installations-, Start- und Update-Test committen.

Ohne oeffentlich vertrauenswuerdiges Zertifikat ist der Build funktionsfaehig,
kann aber dieselbe SmartScreen-Warnung wie die bisherige portable EXE ausloesen.

## 3c) MSFS-2024-EFB-Community-Package

Die EFB-App wird als eigenes Community-Package `vfr-multitool-efb` ausgeliefert.
Alpha und Stable verwenden getrennte Kanaldateien unter
`ga-tracker-client/efb/channel/`, aber denselben Paketordner. Ein Kanalwechsel
installiert das Paket niemals erstmalig automatisch. Eine vorhandene
Installation darf nur bei aktivierter EFB-Auto-Update-Einstellung und
geschlossenem MSFS auf die Version des neuen Kanals aktualisiert werden;
andernfalls bleibt es beim Updateangebot.

1. App mit den Abhaengigkeiten des offiziell installierten MSFS-2024-EFB-
   Templates bauen und technisch pruefen. Die Simulatorabnahme erfolgt fuer
   ausdruecklich freigegebene Alpha-Feldtests nach Bereitstellung ueber Alpha.
2. Das Package im Project Editor beziehungsweise Package Tool bauen. Nur dessen
   Ausgabe mit `manifest.json` und `layout.json` verwenden.
3. `node ga-tracker-client/efb-app/scripts/prepare-release.js alpha` ausfuehren.
   Das Kommando prueft Paket und Archiv und erzeugt eine Kanalvorlage.
4. ZIP unter dem unveraenderlichen Tag `efb-app-v<packageVersion>` hochladen.
5. Erst nach erfolgreicher Downloadkontrolle die erzeugte Vorlage bewusst nach
   `ga-tracker-client/efb/channel/alpha.json` uebernehmen und pushen.
6. Nach dem Alpha-Test exakt dasselbe Release-Artefakt durch Anpassen von
   `stable.json` promoten; nicht neu bauen oder ersetzen.

Alpha-Feldtest-Regel, vom Nutzer am 07.10.2026 ausdruecklich freigegeben:
Ein offizieller SDK-Build darf nach technischer Validierung, unveraenderlicher
Veroeffentlichung, oeffentlicher Download-/Hash-Pruefung und ausdruecklicher
Nutzerfreigabe im Alpha-Kanal aktiviert werden. Die Simulatorabnahme darf danach
durch Nutzer und Tester erfolgen, weil sie das Paket erst ueber den Rollout
beziehen. Offene Abnahmepunkte muessen dokumentiert bleiben; die Aktivierung ist
keine Behauptung einer bereits bestandenen Simulatorabnahme. Kein pauschaler
Aufschub von Build-/Archiv-/Downloadpruefungen und keine Stable-Freigabe.
Ohne technisch validierten offiziellen SDK-Build bleibt der jeweilige Kanal
mit `available: false` deaktiviert. Stable-Promotion erfordert weiterhin den
positiven Alpha-/Simulator-Test desselben unveraenderlichen Artefakts.
Ein selbst signiertes Entwicklungszertifikat darf nicht als produktive
Vertrauensloesung dargestellt werden.

## 3b) AccuSim-Bridge und Tracker-Integration

Die optionale Bridge liegt unter `ga-tracker-client/accusim-router-desktop` und
wird im separaten oeffentlichen Repository
`iNherjer/AccuSim-DRSM-Telemetry-Router` veroeffentlicht. Seit Bridge `1.12.0`
steuert der Tracker sie ueber ein versioniertes lokales Protokoll.

Bei gemeinsamen Releases gilt zwingend diese Reihenfolge:

1. Bridge-Version in `accusim-router-desktop/package.json` erhoehen, Tests und
   `npm run build:win` ausfuehren.
2. Bridge-Release mit Bootstrapper, passendem NSIS-Payload und `latest.yml`
   vollstaendig veroeffentlichen und den Download pruefen.
3. Erst danach die Tracker-Desktop-Version bauen und veroeffentlichen. Der
   Tracker-Button laedt immer das neueste stabile Bridge-Release und darf daher
   nicht vor der von ihm mindestens verlangten Bridge-Version live gehen.

Normale spaetere Bridge-Updates benoetigen keine Tracker-Aenderung, solange
`CONTROL_PROTOCOL_VERSION` kompatibel bleibt. Die laufende Bridge meldet ihre
App-Version selbst; im gestoppten Zustand liest der Tracker die installierte
Version aus Windows-Registry beziehungsweise EXE-Dateiinformationen. Die
Konstante `MIN_BRIDGE_INTEGRATION_VERSION` darf nur angehoben werden, wenn der
Tracker eine tatsaechlich neuere Bridge-Funktion zwingend benoetigt.

## 4) Alpha-, Beta- und Stable-Promotion

`origin/main` ist der Alpha-Integrationsstand und kann ueber die zugehoerigen
GitHub Pages direkt getestet werden. `beta/main` und `stable/main` sind bewusst
nachlaufende Promotion-Ziele. Sie muessen nicht mehr jederzeit dem aktuellen
`origin/main` entsprechen.

1. Vor einer Promotion die drei Zielstaende live pruefen:
   - `git ls-remote origin refs/heads/main`
   - `git ls-remote beta refs/heads/main`
   - `git ls-remote stable refs/heads/main`
2. Nach dem Alpha-Test den ausdruecklich freigegebenen Origin-SHA nach Beta promoten:
   - `git push beta <freigegebener-origin-sha>:refs/heads/main`
3. Erst nach dem Beta-Test genau denselben freigegebenen SHA nach Stable promoten:
   - `git push stable <freigegebener-origin-sha>:refs/heads/main`
4. Niemals ungeprueft den jeweils neuesten `origin/main`-Stand nach Stable spiegeln. Zwischenzeitliche Alpha-Commits duerfen Stable nicht beeinflussen.
5. Danach die Refs und Pages-Runs live pruefen:
   - `git ls-remote beta refs/heads/main`
   - `git ls-remote stable refs/heads/main`
   - `gh run list -R iNherjer/GA-Dispatcher-beta --limit 5`
   - `gh run list -R iNherjer/VFR-Multitool --limit 5`

## Gepackter Missionsprozess

Bei Aenderungen am Missionsprozess-Start muss neben Node-Tests ein tatsaechlich
gepackter Start geprueft werden. `tools/tracker-mission-package-smoke.cjs` nutzt
den produktiven Tracker-Einstieg, prueft IPC/Authority und beendet beide Prozesse.
Mit derselben pkg-/Node-Version wie das Windows-Release fuer eine ausfuehrbare
Host-Architektur paketieren und das Ergebnis ausfuehren. Beispiel auf Apple ARM64:

```sh
PKG_CACHE_PATH=/tmp/ga-poi-pkg-cache ga-tracker-client/node_modules/.bin/pkg tools/tracker-mission-package-smoke.cjs --target node18-macos-arm64 --output /tmp/ga-mission-package-smoke --no-bytecode --public --public-packages '*'
/tmp/ga-mission-package-smoke
```

Erfolg: `MISSION_PACKAGED_PROCESS_SMOKE_OK`, danach Worker-Exit 0. Dieser Test
prueft den pkg-Bootstrap; er ersetzt keinen Windows-/SimConnect-Feldtest.

## 5) Mehrere Agenten im selben Repository (Codex, Claude)

Mehrere Agenten arbeiten parallel. Am 03.11.2026 lagen Zwischenstaende eines Agenten
uncommittet im Hauptordner, waehrend ein anderer dort nachziehen wollte; ein Tracker-Release
kam parallel. Deshalb gilt:

1. **Eigene Arbeit in einem eigenen Worktree**, nicht uncommittet im Hauptordner
   (`~/Projekte/GA-Dispatcher-Alpha`, seit 05.11.2026; der alte iCloud-Ordner
   `~/Desktop/GA dispatcher alpha` ist nur noch Backup). Wer doch im Hauptordner arbeitet, committet
   und pusht seine Dateien, bevor er die Arbeit abgibt, oder sagt dem User ausdruecklich,
   welche Dateien offen liegen bleiben.
2. **Vor jedem Commit, Merge oder Release frisch pruefen:** `git fetch origin main`,
   `git status --short`, Aenderungszeiten (`stat`) bei unerwarteten Dateien. Einen eine Stunde
   alten Stand nicht als aktuell behandeln.
3. **Fremde Aenderungen nie verwerfen, ueberschreiben, stashen oder mit committen.** Nur eigene
   Dateien bzw. Hunks explizit stagen (`git add -- <dateien>`, bei geteilten Dateien wie
   `index.html`/`sw.js` hunkweise).
4. **Tracker-Releases nicht parallel:** Vor einem Release pruefen, ob ein anderer Agent gerade
   eine Version vorbereitet (Tags, `alpha.json`, offene Worktrees unter `~/.codex/worktrees/`,
   `git worktree list`). Bei Unklarheit den User fragen. Eine Versionsnummer gilt erst als
   vergeben, wenn ihr Tag auf `origin` liegt.
5. **Hauptordner nachziehen** nach einem Push nur per `git merge --ff-only origin/main`.
   Ueberschneiden sich lokale Aenderungen mit dem neuen Stand:
   - zuerst alles sichern: `git diff > analysis/local-backups/<name>-<datum>.patch`
     (+ Kopie betroffener Dateien),
   - nur Dateien zuruecksetzen, deren Inhalt nachweislich in `origin/main` enthalten ist
     (`git diff origin/main -- <datei>` leer oder nur aelterer Zwischenstand),
   - fremde, nicht enthaltene Aenderungen nach dem Fast-Forward mit `git apply -3` wieder
     auflegen und mit `git restore --staged` ungestaged lassen,
   - in der Uebergabe nennen, was liegen geblieben ist.
6. **Uebergabe an den User:** Commit-SHAs, Version/Tag, was live ist, was nicht getestet ist und
   welche fremden lokalen Aenderungen unberuehrt blieben.

