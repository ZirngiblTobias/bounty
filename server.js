// Bounty – Webserver, JSON-API und SQLite-Speicher in einer Datei.
// Keine npm-Abhängigkeiten: nutzt nur node:http und node:sqlite (Node ≥ 22.13).

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { timingSafeEqual } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const DATABASE_PATH = process.env.DATABASE_PATH || "/app/data/bounty.db";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const AUTH_USERNAME = (process.env.APP_USERNAME || "").trim();
const AUTH_PASSWORD = process.env.APP_PASSWORD || "";
const MAX_BODY_BYTES = 5 * 1024 * 1024;

if (Boolean(AUTH_USERNAME) !== Boolean(AUTH_PASSWORD)) {
  throw new Error("APP_USERNAME und APP_PASSWORD müssen gemeinsam gesetzt werden.");
}

// Whitelist der ausgelieferten Dateien: URL-Pfad → [Datei, Content-Type, Cache-Control]
const STATIC_FILES = {
  "/": ["index.html", "text/html; charset=utf-8", "no-cache"],
  "/index.html": ["index.html", "text/html; charset=utf-8", "no-cache"],
  "/styles.css": ["styles.css", "text/css; charset=utf-8", "no-cache"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8", "no-cache"],
  "/theme.js": ["theme.js", "text/javascript; charset=utf-8", "no-cache"],
  "/sw.js": ["sw.js", "text/javascript; charset=utf-8", "no-cache"],
  "/manifest.webmanifest": ["manifest.webmanifest", "application/manifest+json", "no-cache"],
  "/assets/app-icon-192.png": ["assets/app-icon-192.png", "image/png", "public, max-age=604800"],
  "/assets/app-icon-512.png": ["assets/app-icon-512.png", "image/png", "public, max-age=604800"],
  "/assets/apple-touch-icon.png": ["assets/apple-touch-icon.png", "image/png", "public, max-age=604800"],
};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; " +
    "connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
};

// --- Datenbank ---------------------------------------------------------------
// Der komplette App-Zustand liegt als ein JSON-Dokument in genau einer Zeile (id = 1).

const db = new DatabaseSync(DATABASE_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS app_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    state TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);
const selectState = db.prepare("SELECT state FROM app_state WHERE id = 1");
const upsertState = db.prepare(`
  INSERT INTO app_state (id, state, updated_at) VALUES (1, ?, CURRENT_TIMESTAMP)
  ON CONFLICT(id) DO UPDATE SET state = excluded.state, updated_at = CURRENT_TIMESTAMP
`);

function readState() {
  const row = selectState.get();
  return row ? JSON.parse(row.state) : null;
}

function isValidState(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    Number.isFinite(Number(value.budget)) &&
    Array.isArray(value.activities) &&
    Array.isArray(value.wishes) &&
    (value.history === undefined || Array.isArray(value.history)) &&
    (value.categories === undefined || Array.isArray(value.categories))
  );
}

const revisionOf = (state) => Number(state?.updatedAt) || 0;
const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;

/**
 * Zeitstempel aus der Zukunft kappen: Ein Gerät mit falsch gestellter Uhr (z. B. 2099)
 * würde sonst jede spätere Änderung anderer Geräte dauerhaft mit 409 abweisen.
 */
function clampRevision(state) {
  const limit = Date.now() + MAX_CLOCK_SKEW_MS;
  if (revisionOf(state) > limit) state.updatedAt = limit;
  return state;
}

/** Ändernde Anfragen nur als JSON von der eigenen Adresse (Schutz vor CSRF, zusätzlich zum Preflight). */
function isSameOriginJson(request) {
  const type = String(request.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
  if (request.method === "PUT" && type !== "application/json") return false;
  const origin = request.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === (request.headers["x-forwarded-host"] || request.headers.host);
  } catch {
    return false;
  }
}

// --- Hilfsfunktionen ---------------------------------------------------------

function safeEqual(supplied, expected) {
  const a = Buffer.from(String(supplied));
  const b = Buffer.from(String(expected));
  return a.length === b.length && timingSafeEqual(a, b);
}

function isAuthorized(request) {
  if (!AUTH_USERNAME) return true;
  const header = request.headers.authorization || "";
  if (!header.startsWith("Basic ")) return false;
  const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  const separator = decoded.indexOf(":");
  if (separator < 0) return false;
  const userOk = safeEqual(decoded.slice(0, separator), AUTH_USERNAME);
  const passOk = safeEqual(decoded.slice(separator + 1), AUTH_PASSWORD);
  return userOk && passOk;
}

function send(response, status, body, headers = {}) {
  response.writeHead(status, { ...SECURITY_HEADERS, ...headers });
  response.end(body);
}

function sendJson(response, status, payload, headers = {}) {
  send(response, status, JSON.stringify(payload), {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...headers,
  });
}

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error("Datenstand ist zu groß."), { status: 413 });
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw Object.assign(new Error("Ungültiges JSON."), { status: 400 });
  }
}

// --- API ---------------------------------------------------------------------

async function handleApi(request, response, pathname) {
  if (pathname !== "/api/state") {
    sendJson(response, 404, { error: "Nicht gefunden." });
    return;
  }

  if (request.method === "GET") {
    sendJson(response, 200, { state: readState() });
    return;
  }

  if ((request.method === "PUT" || request.method === "DELETE") && !isSameOriginJson(request)) {
    sendJson(response, 403, { error: "Nur JSON-Anfragen von Bounty selbst sind erlaubt." });
    return;
  }

  if (request.method === "PUT") {
    const incoming = await readJsonBody(request);
    if (!isValidState(incoming)) {
      sendJson(response, 400, { error: "Ungültiger Datenstand." });
      return;
    }
    // Optimistische Sperre: Ein älterer Stand darf einen neueren nicht überschreiben.
    // Der Client übernimmt dann den mitgeschickten Serverstand.
    const current = readState();
    if (current && revisionOf(incoming) < revisionOf(current)) {
      sendJson(response, 409, { error: "Auf dem Server liegt ein neuerer Stand.", state: current });
      return;
    }
    upsertState.run(JSON.stringify(clampRevision(incoming)));
    sendJson(response, 200, { ok: true });
    return;
  }

  if (request.method === "DELETE") {
    if (!ADMIN_PASSWORD) {
      sendJson(response, 403, { error: "Reset ist deaktiviert – ADMIN_PASSWORD ist nicht gesetzt." });
      return;
    }
    if (!safeEqual(request.headers["x-admin-password"] || "", ADMIN_PASSWORD)) {
      sendJson(response, 401, { error: "Admin-Passwort ist nicht korrekt." });
      return;
    }
    // Leeren Stand mit aktueller Revision speichern statt die Zeile zu löschen –
    // so kann ein Gerät mit altem Offline-Stand die Daten nicht wieder hochladen.
    const empty = { budget: 0, categories: [], activities: [], wishes: [], history: [], updatedAt: Date.now() };
    upsertState.run(JSON.stringify(empty));
    sendJson(response, 200, { ok: true, state: empty });
    return;
  }

  sendJson(response, 405, { error: "Methode nicht erlaubt." }, { Allow: "GET, PUT, DELETE" });
}

// --- Server ------------------------------------------------------------------

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  try {
    if (pathname === "/api/health") {
      sendJson(response, 200, { ok: true });
      return;
    }
    if (!isAuthorized(request)) {
      sendJson(response, 401, { error: "Anmeldung erforderlich." }, {
        "WWW-Authenticate": 'Basic realm="Bounty", charset="UTF-8"',
      });
      return;
    }
    if (pathname.startsWith("/api/")) {
      await handleApi(request, response, pathname);
      return;
    }

    const entry = STATIC_FILES[pathname];
    if (!entry || !["GET", "HEAD"].includes(request.method)) {
      send(response, 404, "Nicht gefunden", { "Content-Type": "text/plain; charset=utf-8" });
      return;
    }
    const [file, contentType, cacheControl] = entry;
    const body = await readFile(path.join(ROOT, file));
    send(response, 200, request.method === "HEAD" ? undefined : body, {
      "Content-Type": contentType,
      "Content-Length": body.length,
      "Cache-Control": cacheControl,
    });
  } catch (error) {
    if (error.status) {
      // Bei zu großen Anfragen den Rest nicht mehr lesen und die Verbindung schließen –
      // sonst bleibt sie halb gelesen offen und die nächste Anfrage des Browsers hängt.
      sendJson(response, error.status, { error: error.message }, error.status === 413 ? { Connection: "close" } : {});
      return;
    }
    console.error(error);
    if (!response.headersSent) sendJson(response, 500, { error: "Serverfehler." });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Bounty läuft auf Port ${PORT} · SQLite: ${DATABASE_PATH}`);
  if (!ADMIN_PASSWORD) console.warn("ADMIN_PASSWORD ist nicht gesetzt – der Datenbank-Reset ist deaktiviert.");
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
