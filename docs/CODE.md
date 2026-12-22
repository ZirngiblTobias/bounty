# Bounty – Code-Dokumentation

Dieses Dokument beschreibt Aufbau und Funktionsweise des Codes. Bedienung und Betrieb stehen im [README](../README.md).

## Überblick

```text
Browser (PWA)                                  Server (Docker, Node ≥ 22.13)
┌──────────────────────────────┐  GET/PUT /api/state  ┌───────────────────────┐
│ app.js                       │ ───────────────────▶ │ server.js             │
│  ├─ state (ein Objekt)       │ ◀─────────────────── │  ├─ node:http         │
│  ├─ localStorage (Offline)   │   200 / 409 + Stand  │  └─ node:sqlite       │
│  └─ render*()                │                      │      app_state (1 Zeile)
│ theme.js · sw.js             │                      └───────────────────────┘
└──────────────────────────────┘
```

- **Ein Dokument statt vieler Tabellen:** Der gesamte App-Zustand ist ein JSON-Objekt. Der Server speichert es als eine Zeile, der Client hält es komplett im Speicher. Für eine Person mit einigen hundert Einträgen ist das die einfachste robuste Lösung.
- **Keine Abhängigkeiten:** `server.js` nutzt nur Node-Bordmittel. Es gibt kein `node_modules`, keinen Build-Schritt und keine nativen Module, die beim Docker-Build kompiliert werden müssten.
- **Offline first:** Änderungen sind sofort lokal gespeichert und gehen danach in einer Warteschlange zum Server.

## Datenmodell

```jsonc
{
  "budget": 12.5,                 // frei verfügbare Euro (nicht zugeteilt)
  "updatedAt": 1733300000000,     // Revision für die Konfliktauflösung (ms)
  "categories": [                 // nur eigene Kategorien; Standardkategorien stehen in app.js
    { "id": "custom-…", "label": "Kreativ", "icon": "palette", "accent": "#54d8b2" }
  ],
  "activities": [{
    "id": "uuid",
    "title": "Liegestütze",
    "quantity": 10,               // Ziel-Anzahl
    "completed": 6,               // erreichter Fortschritt im aktuellen Zyklus
    "category": "sport",          // Standard-ID oder custom-…
    "reward": 0.5,                // Euro für den kompletten Zyklus
    "scheduleType": "repeat",     // "once" | "repeat"
    "repeatDays": [0, 1, 2, 3, 4],// 0 = Montag … 6 = Sonntag
    "dailyReset": true,           // Fortschritt am nächsten Kalendertag auf 0
    "createdAt": "2026-12-04",
    "lastProgressDate": "2026-12-04",
    "earnedInCycle": 0.3          // bereits gutgeschriebener Anteil am reward
  }],
  "wishes": [{ "id": "uuid", "title": "Kinoabend", "cost": 12, "allocated": 4.5 }],
  "history": [{                   // ein Eintrag je vollständigem Abschluss
    "id": "uuid", "activityId": "uuid", "title": "Liegestütze", "category": "sport",
    "reward": 0.5, "quantity": 10, "scheduleType": "repeat",
    "dateKey": "2026-12-04", "completedAt": "2026-12-04T18:12:00.000Z"
  }]
}
```

Datumswerte (`dateKey`, `createdAt`, `lastProgressDate`) sind lokale Kalendertage im Format `JJJJ-MM-TT`, damit Wochenraster und täglicher Reset unabhängig von Zeitzonen-Umrechnungen funktionieren.

### Geldlogik

- `updateActivityProgress()` berechnet den Zielbetrag für den neuen Fortschritt (`reward × completed / quantity`, bei Abschluss exakt `reward`) und schreibt nur die Differenz zu `earnedInCycle` gut. Dadurch gibt es auch bei mehreren Teilbuchungen nie mehr als `reward` pro Zyklus.
- Fortschritt kann nur steigen; ein „Zurückbuchen“ ist nicht vorgesehen.
- Einmalige Aktivitäten verschwinden nach dem Abschluss, bleiben aber im Verlauf.
- Wiederholte Aktivitäten erzeugen höchstens einen Verlaufseintrag pro Tag.
- `updateWishAllocation()` verschiebt Geld zwischen `budget` und `wish.allocated`. `deleteWish()` gibt die Zuteilung zurück, `redeemWish()` verbraucht sie.
- Alle Beträge laufen durch `roundMoney()` (auf Cent gerundet), um Gleitkomma-Reste zu vermeiden.

### Täglicher Reset

`applyDailyRollover()` setzt `completed` und `earnedInCycle` wiederholter Aktivitäten mit `dailyReset` zurück, sobald `lastProgressDate` nicht mehr heute ist. Es läuft bei jedem `render()` – also beim Start, bei Tab-Wechseln und beim Zurückkehren in die App. Ein Cronjob ist nicht nötig.

Der Reset ändert `updatedAt` **nicht**. Er lässt sich jederzeit aus dem Datum ableiten; würde er die Revision erhöhen, könnte ein Gerät, das tagelang nicht geöffnet war, beim Start mit seinem alten Stand neuere Daten anderer Geräte überschreiben.

## Synchronisierung

| Funktion | Aufgabe |
| --- | --- |
| `persist()` | Nach jeder Nutzeraktion: `updatedAt = Date.now()`, lokal speichern, `queueRemoteSave()` |
| `saveLocalState()` | Nur lokal speichern, ohne Revision (z. B. nach dem täglichen Reset) |
| `queueRemoteSave()` | Hängt einen `PUT /api/state` an die Promise-Warteschlange `remoteSaveQueue`; Anfragen laufen strikt nacheinander |
| `pullServerState()` | `GET /api/state` und Vergleich der Revisionen |
| `adoptState()` | Übernimmt einen fremden Stand (bereinigen, Reset anwenden, speichern, rendern) |

Regeln:

1. **Server neuer** (`server.updatedAt > lokal`) → Serverstand übernehmen.
2. **Lokal neuer** → lokalen Stand hochladen (z. B. offline gemachte Änderungen).
3. **Server leer** → lokalen Stand hochladen, sofern er Daten enthält.
4. **Altbestand ohne Revision** (`updatedAt` = 0 auf dem Server) → Server gewinnt, wie beim Vorgänger.
5. Der Server lehnt einen `PUT` mit kleinerer Revision als gespeichert mit **409** ab und schickt seinen Stand mit; der Client übernimmt ihn und zeigt einen Hinweis.

`pullServerState()` läuft beim Start, beim Zurückkehren in die App (`visibilitychange`) und wenn das Gerät wieder online ist.

Grenzen: Es gilt „neuester Gesamtstand gewinnt“ – Änderungen, die zwei Geräte gleichzeitig offline machen, werden nicht zusammengeführt. Die Revision stammt von der Geräteuhr.

## HTTP-API

Bei gesetztem `APP_USERNAME` verlangen alle Routen außer `/api/health` HTTP Basic Auth.

| Methode | Pfad | Beschreibung | Antworten |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Healthcheck, ohne Anmeldung | `200 {"ok":true}` |
| `GET` | `/api/state` | Aktueller Stand | `200 {"state": {…} \| null}` |
| `PUT` | `/api/state` | Stand speichern (Body = Zustand, max. 5 MB) | `200`, `400` ungültig, `409 {"state":…}` veraltet, `413` zu groß |
| `DELETE` | `/api/state` | Alles löschen, Header `X-Admin-Password` | `200 {"state":…}`, `401` falsches Passwort, `403` Reset deaktiviert |

`DELETE` entfernt die Zeile nicht, sondern speichert einen leeren Stand mit aktueller Revision. So kann kein Gerät mit altem Offline-Stand die gelöschten Daten wieder hochladen – es bekommt `409` und übernimmt den leeren Stand.

Der Server prüft die Grundstruktur (`budget` als Zahl, `activities`, `wishes`, optional `history` und `categories` als Arrays). Die Feinbereinigung jedes Eintrags passiert im Client (`sanitize*()`), der sowohl lokale als auch empfangene Daten durch dieselben Funktionen schickt.

## Server (`server.js`)

- **Datenbank:** `DatabaseSync` aus `node:sqlite`, WAL-Modus, Tabelle `app_state (id = 1, state TEXT, updated_at TEXT)`. Das Schema ist identisch mit dem Vorgänger Reward Tracker, bestehende Datenbanken funktionieren unverändert (siehe Umzug im README). Die Statements werden einmal vorbereitet (`selectState`, `upsertState`).
- **Statische Dateien:** Nur Pfade aus `STATIC_FILES` werden ausgeliefert, jeweils mit festem Content-Type und Cache-Header. Alles andere ergibt `404` – Pfad-Traversal ist damit ausgeschlossen.
- **Sicherheit:** Sicherheits-Header mit Content-Security-Policy (`script-src 'self'`, deshalb liegt die Theme-Initialisierung in `theme.js` statt inline). Passwortvergleiche über `timingSafeEqual`. Ohne `ADMIN_PASSWORD` ist der Reset abgeschaltet statt mit einem Standardpasswort offen.
- **Body-Limit:** 5 MB. Der Verlauf wächst mit jedem Abschluss (ca. 250 Byte pro Eintrag); das frühere Limit von 100 KB hätte nach einigen hundert Abschlüssen das Speichern stillschweigend verhindert.
- **Beenden:** `SIGTERM`/`SIGINT` schließen Server und Datenbank sauber (wichtig für den WAL-Checkpoint). `init: true` in `compose.yaml` reicht die Signale korrekt an Node weiter.
- `node:sqlite` gibt eine `ExperimentalWarning` aus; sie wird per `--disable-warning=ExperimentalWarning` unterdrückt.
- **CSRF-Schutz:** `PUT` und `DELETE` nur mit JSON bzw. von der eigenen Adresse (`isSameOriginJson()`), zusätzlich zur Browser-Vorabprüfung.
- **Uhrzeit-Schutz:** `clampRevision()` kappt `updatedAt` bei „jetzt + 5 Minuten“, damit ein Gerät mit falscher Uhr andere nicht dauerhaft mit `409` aussperrt.
- **Zu große Anfragen:** Antwort `413` mit `Connection: close`, damit der Browser keine halb gelesene Verbindung weiterverwendet.

## Tests

```bash
npm test
```

`test/server.test.js` startet den echten Server mit einer temporären Datenbank und prüft Speichern/Laden, die optimistische Sperre (`409`), kaputte Daten, das Body-Limit, die Uhrzeit-Kappung, CSRF, den Admin-Reset und Basic Auth. `test/money.test.js` prüft die Rundung auf Cent und das Lesen deutscher Beträge aus `app.js`.

## Frontend

### `app.js`

Ein Skript ohne Framework. `state` ist die einzige Datenquelle; jede Aktion ändert `state`, ruft `persist()` und danach `render()`.

| Bereich | Funktionen |
| --- | --- |
| Konstanten | `weekdayMeta`, `categoryIconPaths` (SVG-Pfade), `categoryMeta` (Standardkategorien) |
| Bereinigung | `sanitizeState()`, `sanitizeActivity()`, `sanitizeWish()`, `sanitizeHistoryEntry()`, `sanitizeCategory()`, `parseMoney()`, `roundMoney()` |
| Datum | `toDateKey()`, `dateFromKey()`, `getMondayIndex()`, `getWeekDates()` |
| Aktionen | `updateActivityProgress()`, `deleteActivity()`, `redeemWish()`, `deleteWish()`, `updateWishAllocation()`, `deleteCategory()`, `resetDatabase()` |
| Auswertung | `buildInsights()` (Kopfzeile), `getWeekReport()`, `getWeekCellStatus()` |
| Rendering | `render()` → `renderCategoryOptions()`, `renderCategoryAdmin()`, `renderHeader()`, `renderActivities()`, `renderWishes()`, `renderReports()` |
| Navigation | `switchTab()` |
| Sync | siehe Abschnitt Synchronisierung |

Aktivitäts- und Wunschkarten entstehen aus den `<template>`-Elementen in `index.html`. Nutzertexte werden ausschließlich über `textContent` gesetzt; `innerHTML` wird nur für feste SVG-Pfade und Zahlen verwendet.

Beim Löschen einer eigenen Kategorie wandern zugehörige Aktivitäten und Verlaufseinträge nach „Sonstiges“.

### `theme.js`

Wird synchron im `<head>` geladen und setzt `data-theme` auf `<html>`, bevor das CSS greift. Ohne gespeicherte Wahl folgt die App dem Gerät (hell/dunkel). Umschalten passiert in `applyTheme()` in `app.js`.

Außerdem übernimmt `theme.js` einmalig die lokalen Daten unter den alten Schlüsseln des Vorgängers Reward Tracker (`reward-tracker-v1` → `bounty.state.v1`, `reward-tracker-theme` → `bounty.theme`). Weil das vor `app.js` läuft, findet die App ihre Daten sofort. Der Block kann entfernt werden, sobald alle Geräte die App einmal geöffnet haben.

### localStorage-Schlüssel

| Schlüssel | Inhalt |
| --- | --- |
| `bounty.state.v1` | Kompletter App-Zustand (Offline-Kopie) |
| `bounty.theme` | `"light"` / `"dark"` |

### `styles.css`

Farben als CSS-Variablen unter `:root` (hell) und `[data-theme="dark"]`. Mobile-first; ab 720 px Breite zweispaltiges Layout mit oben angeheftetem Menü. `prefers-reduced-motion` schaltet Animationen ab.

### `sw.js`

**Network first** für alle eigenen GET-Anfragen außer `/api/*`; nur ohne Netz kommt die Antwort aus dem Cache. Bei Änderungen an App-Dateien `CACHE_NAME` hochzählen.

## Icon

`docs/icon.svg` ist die Vektorquelle des App-Icons (gleiche Bildsprache wie die Schwester-Apps Hauskontor und Rapport). Die PNGs in `assets/` werden daraus erzeugt, z. B. mit `rsvg-convert -w 512 -h 512 docs/icon.svg -o assets/app-icon-512.png`. Für `apple-touch-icon.png` die Ecken nicht abrunden (`rx="0"`), weil iOS selbst maskiert und transparente Ecken schwarz darstellt.

## Container

- `Dockerfile`: `node:24-alpine`, kein `npm install`, läuft als Benutzer `node`, Healthcheck über `wget` auf `/api/health`.
- `compose.yaml`: schreibgeschütztes Root-Dateisystem, `tmpfs` für `/tmp`, `no-new-privileges`, Daten im Volume `bounty-data` unter `/app/data`.
- `.dockerignore` arbeitet als Whitelist – nur die Laufzeitdateien landen im Image.
- `scripts/backup.sh` erstellt per `VACUUM INTO` eine konsistente Kopie im laufenden Betrieb.

## Erweitern

- **Neue Standardkategorie:** Eintrag in `categoryMeta` (ID, Label, Symbol aus `categoryIconPaths`, Farbe).
- **Neues Symbol:** SVG-Pfad in `categoryIconPaths` und ein passendes `<label>` im Icon-Picker in `index.html`.
- **Neues Feld an Aktivität/Wunsch:** in `sanitizeActivity()` bzw. `sanitizeWish()` aufnehmen, sonst wird es beim nächsten Laden verworfen.
- **Neue statische Datei:** in `STATIC_FILES` (`server.js`), `APP_SHELL` (`sw.js`), `Dockerfile` (`COPY`) und `.dockerignore` eintragen.
