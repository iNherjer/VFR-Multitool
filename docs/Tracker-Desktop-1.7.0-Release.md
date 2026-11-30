# Desktop 1.7.0 – Große Ansicht und Einrichtung

- Kompaktes Fenster bleibt und ist für bestehende Installationen voreingestellt.
- Große Ansicht mit Menü links, Erklärungen, Tooltips und verständlicher Übersicht
  (`ui/view.js`, `ui/view.css`). Beide Ansichten nutzen dieselben Bedienelemente.
- Einrichtung in sechs Schritten (`ui/onboarding.js`): KI-Schlüssel, Anmeldung,
  Bausteine, automatischer Start. Überspringbar, jederzeit neu zu öffnen; startet von
  selbst nur ohne gespeicherte Anmeldung.
- Hilfelinks öffnet der Hauptprozess nur aus einer festen Liste (`lib/help-links.js`).
- Neues Logo mit Leitwerk. Bridge heißt in der großen Ansicht „A2A Telemetry Bridge“.
- Gemeinsame Vektorkarte auf den Stand von Web v2550 gebracht (Sync-Kopie).
- Passend dazu Web v2568: Einrichtung und getrennter Rundgang.

Oberfläche ohne Windows ausprobieren: `start-ui-preview.command` (Beispieldaten).

## Im Feld prüfen

Windows-Installation und Update von 1.6.43, Fenstergröße bei Skalierung 125/150 %,
Wechsel kompakt/groß, Einrichtung mit echten Installationen (EFB, Homebase), Links.

## Artefakt

- NSIS-Installer für Windows x64 aus Commit `f4d344d5f`, 100587583 Bytes,
  SHA-256 `89595646f11a18651ef662e368fe01907de0ac97d82eb7981a1b5ee70132facc`.
- Öffentliche Downloads bytegenau geprüft; gepackter Code auf dem Mac gestartet.
- Allgemeiner Rollout am 30.11.2026 vom User freigegeben. Windows-Test steht aus.
- Build-Hinweis: `node_modules` im Worktree kopieren (`cp -cR`), nicht verlinken. Mit
  Symlink packt electron-builder `electron-updater` nicht ein.
- Rückfall: beide Kanaldateien wieder auf 1.6.43 setzen (`channel/desktop`).
