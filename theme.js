// Läuft synchron im <head>, bevor die Seite gezeichnet wird.
// Liegt bewusst als eigene Datei vor, damit die Content-Security-Policy kein Inline-Script erlauben muss.
(() => {
  // Einmalige Übernahme lokaler Daten aus der Zeit vor der Umbenennung („Reward Tracker“).
  // Kann entfernt werden, sobald alle Geräte die App einmal geöffnet haben.
  [
    ["reward-tracker-v1", "bounty.state.v1"],
    ["reward-tracker-theme", "bounty.theme"],
  ].forEach(([legacyKey, key]) => {
    const legacy = localStorage.getItem(legacyKey);
    if (legacy !== null && localStorage.getItem(key) === null) {
      localStorage.setItem(key, legacy);
    }
    localStorage.removeItem(legacyKey);
  });
  localStorage.removeItem("reward-tracker-local-backup");

  // Gespeichertes Farbschema setzen (verhindert Aufflackern). Standard: wie das Gerät (hell/dunkel).
  const stored = localStorage.getItem("bounty.theme");
  const theme = stored === "light" || stored === "dark" ? stored : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
})();
