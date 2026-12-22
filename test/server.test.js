// Tests für den Bounty-Server (node:test, keine Abhängigkeiten).  Start: npm test

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function startServer(env = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "bounty-test-"));
  const port = 20000 + Math.floor(Math.random() * 20000);
  const child = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", "server.js"], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), DATABASE_PATH: path.join(dir, "test.db"), ADMIN_PASSWORD: "", APP_USERNAME: "", APP_PASSWORD: "", ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  await new Promise((resolve, reject) => {
    child.stdout.on("data", (chunk) => String(chunk).includes("läuft") && resolve());
    child.on("exit", (code) => reject(new Error(`Server beendet (${code})`)));
    setTimeout(() => reject(new Error("Server startet nicht")), 5000);
  });
  const base = `http://127.0.0.1:${port}`;
  const call = async (method, url, body, headers = {}) => {
    const res = await fetch(base + url, {
      method,
      headers: body === undefined ? headers : { "Content-Type": "application/json", ...headers },
      body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    });
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch { json = text; }
    return { status: res.status, body: json, headers: res.headers };
  };
  return {
    base,
    call,
    stop: () => new Promise((resolve) => { child.on("exit", resolve); child.kill("SIGTERM"); }).then(() => rmSync(dir, { recursive: true, force: true })),
  };
}

const state = (over = {}) => ({ budget: 5.8, categories: [], activities: [], wishes: [], history: [], updatedAt: Date.now(), ...over });

let srv;
before(async () => { srv = await startServer({ ADMIN_PASSWORD: "admin-geheim" }); });
after(async () => { await srv.stop(); });

test("Health, leerer Start und statische Dateien", async () => {
  assert.deepEqual((await srv.call("GET", "/api/health")).body, { ok: true });
  assert.equal((await srv.call("GET", "/")).status, 200);
  for (const p of ["/server.js", "/../server.js", "/%2e%2e/server.js", "/.env", "/test/server.test.js", "/package.json"]) {
    assert.equal((await srv.call("GET", p)).status, 404, p);
  }
  const res = await srv.call("GET", "/");
  assert.match(res.headers.get("content-security-policy"), /default-src 'self'/);
  assert.equal((await srv.call("POST", "/api/state", {})).status, 405);
  assert.equal((await srv.call("GET", "/api/gibtsnicht")).status, 404);
});

test("Speichern, Laden und optimistische Sperre", async () => {
  const first = state({ budget: 1, updatedAt: Date.now() });
  assert.equal((await srv.call("PUT", "/api/state", first)).status, 200);
  assert.equal((await srv.call("GET", "/api/state")).body.state.budget, 1);
  // Älterer Stand eines anderen Geräts wird abgewiesen, Server schickt seinen Stand mit
  const stale = await srv.call("PUT", "/api/state", state({ budget: 99, updatedAt: first.updatedAt - 1000 }));
  assert.equal(stale.status, 409);
  assert.equal(stale.body.state.budget, 1);
  // Neuerer Stand gewinnt
  assert.equal((await srv.call("PUT", "/api/state", state({ budget: 2, updatedAt: first.updatedAt + 1 }))).status, 200);
});

test("Ungültige Daten werden abgelehnt", async () => {
  assert.equal((await srv.call("PUT", "/api/state", "{kaputt")).status, 400);
  assert.equal((await srv.call("PUT", "/api/state", [])).status, 400);
  assert.equal((await srv.call("PUT", "/api/state", { budget: "viel", activities: [], wishes: [] })).status, 400);
  assert.equal((await srv.call("PUT", "/api/state", { budget: 1, activities: {}, wishes: [] })).status, 400);
  assert.equal((await srv.call("PUT", "/api/state", { budget: 1, activities: [], wishes: [], history: "x" })).status, 400);
  const huge = JSON.stringify(state({ history: Array.from({ length: 60000 }, (_, i) => ({ id: `h${i}`, title: "x".repeat(80) })) }));
  assert.equal((await srv.call("PUT", "/api/state", huge)).status, 413);
});

test("Gerät mit falscher Uhr (Zukunft) blockiert andere nicht dauerhaft", async () => {
  await srv.call("PUT", "/api/state", state({ budget: 3, updatedAt: Date.UTC(2099, 0, 1) }));
  const stored = (await srv.call("GET", "/api/state")).body.state.updatedAt;
  assert.ok(stored <= Date.now() + 5 * 60 * 1000 + 1000, "Revision wurde gekappt");
  // Ein Gerät mit richtiger Uhr kann nach spätestens 5 Minuten wieder speichern
  const ok = await srv.call("PUT", "/api/state", state({ budget: 4, updatedAt: Date.now() + 5 * 60 * 1000 + 2000 }));
  assert.equal(ok.status, 200);
});

test("CSRF: kein text/plain, keine fremde Herkunft", async () => {
  const body = JSON.stringify(state({ budget: 666, updatedAt: Date.now() + 10 * 60 * 1000 }));
  assert.equal((await srv.call("PUT", "/api/state", undefined, {})).status, 403);
  const plain = await fetch(srv.base + "/api/state", { method: "PUT", headers: { "Content-Type": "text/plain" }, body });
  assert.equal(plain.status, 403);
  const foreign = await srv.call("PUT", "/api/state", body, { Origin: "https://boese.example" });
  assert.equal(foreign.status, 403);
  const del = await srv.call("DELETE", "/api/state", undefined, { Origin: "https://boese.example", "X-Admin-Password": "admin-geheim" });
  assert.equal(del.status, 403);
  assert.notEqual((await srv.call("GET", "/api/state")).body.state.budget, 666);
});

test("Datenbank-Reset nur mit Admin-Passwort", async () => {
  assert.equal((await srv.call("DELETE", "/api/state")).status, 401);
  assert.equal((await srv.call("DELETE", "/api/state", undefined, { "X-Admin-Password": "falsch" })).status, 401);
  const ok = await srv.call("DELETE", "/api/state", undefined, { "X-Admin-Password": "admin-geheim" });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.state.budget, 0);
  // Alter Offline-Stand eines Geräts kann den Reset nicht rückgängig machen
  const old = await srv.call("PUT", "/api/state", state({ budget: 50, updatedAt: ok.body.state.updatedAt - 1 }));
  assert.equal(old.status, 409);
});

test("Reset ohne gesetztes Admin-Passwort ist gesperrt; Basic Auth", async () => {
  const other = await startServer({ APP_USERNAME: "tobi", APP_PASSWORD: "pässwort:mit:doppelpunkt" });
  try {
    const auth = (u, p) => ({ Authorization: `Basic ${Buffer.from(`${u}:${p}`).toString("base64")}` });
    assert.equal((await other.call("GET", "/api/state")).status, 401);
    assert.equal((await other.call("GET", "/api/state", undefined, auth("tobi", "falsch"))).status, 401);
    assert.equal((await other.call("GET", "/api/state", undefined, auth("tobi", "pässwort:mit:doppelpunkt"))).status, 200);
    assert.equal((await other.call("GET", "/api/health")).status, 200);
    assert.equal((await other.call("DELETE", "/api/state", undefined, { ...auth("tobi", "pässwort:mit:doppelpunkt"), "X-Admin-Password": "" })).status, 403);
  } finally {
    await other.stop();
  }
});
