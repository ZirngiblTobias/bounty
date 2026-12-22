<p align="center"><img src="docs/icon.svg" width="120" alt=""></p>

# Bounty

**Jede erledigte Aufgabe zahlt sich aus.** Eine mobile Web-App, die Aufgaben und Routinen in echtes Taschengeld verwandelt: Aktivität erledigen, Euro gutschreiben, Budget auf Wünsche verteilen, Wunsch einlösen.

Gebaut für das iPhone als installierbare Web-App (PWA), läuft aber in jedem modernen Browser. Selbst gehostet in einem kleinen Docker-Container – **ohne npm-Abhängigkeiten**, nur Node.js mit eingebautem SQLite.

![Bounty – Tagesansicht und Report](docs/screenshot.jpg)

## Funktionen

- Einmalige Aufgaben und wiederkehrende Routinen mit frei wählbaren Wochentagen
- Teilfortschritt buchen (z. B. 6 von 10 Liegestützen) – der Reward wird anteilig gutgeschrieben
- Optionaler täglicher Reset für Routinen; verdientes Geld bleibt immer erhalten
- Wunschziele mit eigener Budget-Zuteilung; beim Löschen fließt das Budget zurück
- Report mit Wochenraster, Abschlussquote und Verlauf
- Eigene Kategorien mit Farbe und Symbol
- Deutsche Betragseingabe mit Dezimalkomma, helles und dunkles Theme (folgt automatisch dem Gerät)
- Gleiches Design wie Hauskontor, Nestwerk, Schatzkarte und Rapport: großer Titel, weiche Karten, schwebende Tab-Leiste
- Offline-fähig, Abgleich zwischen mehreren Geräten über den Server
- Geschützter Datenbank-Reset per Admin-Passwort, optionale Anmeldung für die ganze App

## Schnellstart

Voraussetzung: ein Linux-Server mit Docker und Docker Compose.

```bash
git clone https://github.com/ZirngiblTobias/bounty.git
cd bounty
cp .env.example .env
nano .env                    # mindestens ADMIN_PASSWORD setzen
docker compose up -d --build
```

Die App ist dann unter `http://SERVER-IP:8080` erreichbar. Auf dem iPhone in Safari öffnen → Teilen → „Zum Home-Bildschirm“.

```bash
docker compose ps
curl http://127.0.0.1:8080/api/health   # {"ok":true}
```

## Konfiguration

Alle Einstellungen stehen in `.env`:

| Variable | Standard | Bedeutung |
| --- | --- | --- |
| `APP_PORT` | `8080` | Port auf dem Server |
| `BIND_ADDRESS` | `0.0.0.0` | `0.0.0.0` für Zugriff per IP, `127.0.0.1` hinter einem Reverse Proxy |
| `ADMIN_PASSWORD` | leer | Passwort für „Datenbank vollständig löschen“. **Leer = Reset deaktiviert.** |
| `APP_USERNAME` | leer | Benutzername für die Anmeldung (nur zusammen mit `APP_PASSWORD`) |
| `APP_PASSWORD` | leer | Passwort für die Anmeldung |

Nach einer Änderung: `docker compose up -d`.

> **Sicherheit:** Ohne `APP_USERNAME`/`APP_PASSWORD` kann jede Person mit Zugriff auf die Adresse die Daten sehen und ändern – das Admin-Passwort schützt nur den kompletten Reset. Im Heimnetz oder über VPN (z. B. Tailscale) ist das in Ordnung. Für Zugriff aus dem Internet immer Anmeldung **und** HTTPS verwenden.

## HTTPS mit Caddy

1. In `.env` `BIND_ADDRESS=127.0.0.1` sowie `APP_USERNAME` und `APP_PASSWORD` setzen, dann `docker compose up -d`.
2. In `/etc/caddy/Caddyfile` eintragen (Domain anpassen):

   ```caddy
   bounty.example.com {
     encode zstd gzip
     reverse_proxy 127.0.0.1:8080
   }
   ```

3. `sudo systemctl reload caddy`

## Backup & Restore

Backup im laufenden Betrieb (landet in `backups/`):

```bash
./scripts/backup.sh                 # oder: ./scripts/backup.sh /srv/backups/bounty
```

Restore (Dateiname anpassen):

```bash
docker compose stop
docker compose run --rm -v "$PWD/backups:/restore:ro" bounty sh -c \
  'cp /restore/bounty-JJJJMMTT-HHMMSS.db /app/data/bounty.db && rm -f /app/data/bounty.db-wal /app/data/bounty.db-shm'
docker compose up -d
```

Die Datenbank liegt im Docker-Volume `bounty-data`. `docker compose down` lässt sie unangetastet – **`docker compose down -v` löscht sie**.

## Update

```bash
git pull                     # oder neue Dateien über die alten kopieren
docker compose up -d --build
```

### Umzug von „Reward Tracker“

Bounty ist der neue Name von Reward Tracker. Das Datenformat ist kompatibel, nur Volume, Container und Dateiname heißen anders. Die Daten werden einmalig übernommen:

```bash
# 1. Im alten Projektordner: Container stoppen (das Volume reward-tracker-data bleibt erhalten)
docker compose down

# 2. Im neuen Ordner: .env anlegen (ADMIN_PASSWORD setzen!), Image bauen, Daten kopieren, starten
cp .env.example .env && nano .env
docker compose build
docker run --rm -v reward-tracker-data:/from -v bounty-data:/app/data bounty:local \
  node --disable-warning=ExperimentalWarning -e \
  "new (require('node:sqlite').DatabaseSync)('/from/reward-tracker.db').exec(\"VACUUM INTO '/app/data/bounty.db'\")"
docker compose up -d
```

Wichtig: Das frühere Standardpasswort `reward-admin` gibt es nicht mehr – ohne `ADMIN_PASSWORD` ist der Reset deaktiviert. Die lokalen Browserdaten übernimmt die App beim ersten Öffnen unter derselben Adresse automatisch. Wenn alles passt, kann das alte Volume mit `docker volume rm reward-tracker-data` weg.

## Projektstruktur

```text
├── server.js              Webserver, JSON-API, SQLite (node:http + node:sqlite)
├── test/server.test.js    Tests für Server und API (node:test)
├── test/money.test.js     Tests für Rundung und Betragseingabe
├── index.html             Oberfläche
├── app.js                 Logik, Rendering, Offline-Speicher, Sync
├── theme.js               Setzt das Farbschema vor dem ersten Zeichnen
├── styles.css             Design inkl. Light/Dark
├── sw.js                  Service Worker (Offline-Cache der App-Dateien)
├── manifest.webmanifest   PWA-Manifest
├── assets/                App-Icons (Quelle: docs/icon.svg)
├── scripts/backup.sh      Online-Backup der Datenbank
├── docs/CODE.md           Technische Dokumentation
├── THIRD-PARTY-NOTICES.md Lizenzhinweise zu den Symbolen
└── LICENSE                MIT-Lizenz
```

## Lokal entwickeln

Benötigt Node.js ≥ 22.13 – sonst nichts, kein `npm install`.

```bash
DATABASE_PATH=./dev.db PORT=3000 ADMIN_PASSWORD=test npm start
npm test    # 9 Tests: Speichern, Konflikte, Uhrzeit, CSRF, Reset, Basic Auth, Grenzen, Beträge
```

Wie Datenmodell, Sync und API im Detail funktionieren, steht in [docs/CODE.md](docs/CODE.md).

## Entstehung

Idee, Konzept und Funktionsumfang stammen von mir, ebenso der Rahmen: eigener Server, alle Daten lokal. Softwarearchitektur, Code, Tests, Texte und Grafiken sind nach meinen Vorgaben mit KI entstanden (Claude Opus 5.6, Vibe Coding). Der Code ist automatisch getestet, aber nicht vollständig von einem Menschen geprüft.

## Lizenz

[MIT](LICENSE). Einige Symbole stammen von [Lucide](https://lucide.dev) (ISC), siehe [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
