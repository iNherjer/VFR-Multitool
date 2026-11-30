# Desktop 1.7.1 – Große Ansicht ist Standard

- Ohne gespeicherte Wahl öffnet die Desktop-App die große Ansicht, auch bei bestehenden
  Installationen (User-Entscheidung 30.11.2026). In 1.7.0 war kompakt voreingestellt.
- Wer ausdrücklich „Kompakte Ansicht“ gewählt hat, behält sie. Der Wechsel bleibt jederzeit möglich.

## Im Feld prüfen

Update von 1.7.0 ohne eigene Wahl, gespeicherte kompakte Wahl, Fenstergröße bei Skalierung
125/150 %.

## Artefakt

- NSIS-Installer für Windows x64 aus Commit `e26b0375d`, 100587513 Bytes,
  SHA-256 `2e8be74c0785d05b3bf83678f88584689367301daf520c9c9e62e8ce9295cfa7`.
- Öffentliche Downloads bytegenau geprüft. Gepackter Code auf dem Mac mit frischem Profil, vorhandener
  Anmeldung und gespeicherter kompakter Wahl gestartet. Windows-Test steht aus.
- Rollout in allen Kanälen am 30.11.2026 vom User freigegeben.
- Rückfall: beide Kanaldateien auf 1.7.0 setzen (`channel/desktop`).
