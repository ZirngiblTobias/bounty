# Änderungen

## [2.1.1] – 2026-12-05

### Behoben
- Rundung bei Teilbelohnungen: 10,075 € wurden zu 10,07 € statt 10,08 € (betraf Beträge ab etwa 10 €, die genau auf einen halben Cent fallen). Die Summe pro Aktivität stimmte schon vorher
- Service-Worker-Cache auf `v3` erhöht

### Tests
- Neue Tests für Rundung und deutsche Betragseingabe (`test/money.test.js`)

## [2.1.0] – 2026-12-05

### Geändert
- Neues Design im gemeinsamen Hausstil mit Hauskontor, Nestwerk, Schatzkarte und Rapport: farbige App-Zeile mit großem Titel (wechselt mit dem Bereich), weiche Karten ohne Rahmen, schwebende Tab-Leiste mit Linien-Symbolen
- Akzentfarbe Violett passend zum Icon; Farbschema folgt standardmäßig dem Gerät statt immer dunkel
- Service-Worker-Cache auf `v2` erhöht, damit iPhones das neue Design sofort laden

### Behoben
- „1.234“ wurde als 1,23 € gelesen; ungültige Beträge („abc“) wurden still als 0 € gespeichert – jetzt mit Hinweis abgelehnt
- Wünsche für 0 € ließen sich anlegen (und sofort „einlösen“)
- Zeitstempel aus der Zukunft (falsch gestellte Geräte-Uhr) sperrten andere Geräte dauerhaft mit „neuerer Stand auf dem Server“ aus
- Nach einer zu großen Anfrage hing die nächste Anfrage desselben Browsers
- Wochenübersicht im Report passte nicht auf das iPhone SE (320 px)
- Zusätzlicher CSRF-Schutz für Speichern und Reset

### Tests
- Neu: `npm test` mit 7 Server-Tests (bisher gab es keine)
- Automatischer Layout-Check auf 320–820 px (hell/dunkel) und 17 Abläufe im Browser: Aktivitäten, anteilige Rewards, Wünsche, Budget-Zuweisung, zweites Gerät, Theme, Admin-Reset
