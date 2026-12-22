const STORAGE_KEY = "bounty.state.v1";
const THEME_KEY = "bounty.theme";
const API_STATE_URL = "/api/state";

const weekdayMeta = [
  { label: "Montag", short: "Mo", letter: "M" },
  { label: "Dienstag", short: "Di", letter: "D" },
  { label: "Mittwoch", short: "Mi", letter: "M" },
  { label: "Donnerstag", short: "Do", letter: "D" },
  { label: "Freitag", short: "Fr", letter: "F" },
  { label: "Samstag", short: "Sa", letter: "S" },
  { label: "Sonntag", short: "So", letter: "S" },
];

const categoryIconPaths = {
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2" />',
  house:
    '<path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9" /><path d="M9 21v-6h6v6" />',
  "book-open":
    '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2Z" /><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7Z" />',
  "heart-pulse":
    '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3 6 6 0 0 0 12 5.1 6 6 0 0 0 7.5 3 5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" /><path d="M3.2 12H9l1-2 2 5 2-6 1.5 3H21" />',
  sparkles:
    '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" /><path d="M5 3v4M3 5h4M19 17v4M17 19h4" />',
  palette:
    '<path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.6-1.4-.4-.4-.6-.9-.6-1.4a2 2 0 0 1 2-2h1.8A4.8 4.8 0 0 0 22 10.4C22 5.8 17.5 2 12 2Z" /><circle cx="7.5" cy="10.5" r="1" /><circle cx="10" cy="6.5" r="1" /><circle cx="15" cy="6.5" r="1" /><circle cx="17.5" cy="10.5" r="1" />',
  music:
    '<path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />',
  briefcase:
    '<rect width="20" height="14" x="2" y="7" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2 12h20M10 12v2h4v-2" />',
  leaf:
    '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 18 2 18 2c1 4.5-1 9.9-5.2 12.1C10.5 15.3 9 17.2 9 20" /><path d="M2 21c0-3 1.9-5.4 5.1-6.9C9 13.1 12 12 16 12" />',
  utensils:
    '<path d="M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 22V2c-3.3 0-6 2.7-6 6v3a2 2 0 0 0 2 2h4" />',
  camera:
    '<path d="M14.5 4 16 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3l1.5-3Z" /><circle cx="12" cy="13" r="3" />',
  target:
    '<circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" />',
};

const categoryMeta = {
  sport: { label: "Sport", icon: "activity", accent: "#54d8b2" },
  haushalt: { label: "Haushalt", icon: "house", accent: "#ff7c72" },
  lernen: { label: "Lernen", icon: "book-open", accent: "#f4c75d" },
  gesundheit: { label: "Gesundheit", icon: "heart-pulse", accent: "#77a9ff" },
  sonstiges: { label: "Sonstiges", icon: "sparkles", accent: "#b99cff" },
};

const categoryOrder = Object.keys(categoryMeta);
const ui = {
  activityForm: document.querySelector("#activityForm"),
  wishForm: document.querySelector("#wishForm"),
  categoryForm: document.querySelector("#categoryForm"),
  adminResetForm: document.querySelector("#adminResetForm"),
  activityComposer: document.querySelector("#activityComposer"),
  activityOverview: document.querySelector("#activityOverview"),
  wishOverview: document.querySelector("#wishOverview"),
  categorySummary: document.querySelector("#categorySummary"),
  budgetDisplay: document.querySelector("#budgetDisplay"),
  budgetHint: document.querySelector("#budgetHint"),
  budgetOrbit: document.querySelector("#budgetOrbit"),
  budgetProgressDisplay: document.querySelector("#budgetProgressDisplay"),
  rewardPotentialDisplay: document.querySelector("#rewardPotentialDisplay"),
  activityCountDisplay: document.querySelector("#activityCountDisplay"),
  progressDisplay: document.querySelector("#progressDisplay"),
  wishSummary: document.querySelector("#wishSummary"),
  tabActivityCount: document.querySelector("#tabActivityCount"),
  tabWishCount: document.querySelector("#tabWishCount"),
  tabReportCount: document.querySelector("#tabReportCount"),
  todayDate: document.querySelector("#todayDate"),
  repeatSchedule: document.querySelector("#repeatSchedule"),
  activityCategory: document.querySelector('#activityForm select[name="category"]'),
  categoryAdminList: document.querySelector("#categoryAdminList"),
  themeToggle: document.querySelector("#themeToggle"),
  themeToggleIcon: document.querySelector("#themeToggleIcon"),
  reportWeekLabel: document.querySelector("#reportWeekLabel"),
  reportRate: document.querySelector("#reportRate"),
  reportCompletionCount: document.querySelector("#reportCompletionCount"),
  reportWeekCount: document.querySelector("#reportWeekCount"),
  reportRewardTotal: document.querySelector("#reportRewardTotal"),
  reportWeekGrid: document.querySelector("#reportWeekGrid"),
  reportHistory: document.querySelector("#reportHistory"),
  toast: document.querySelector("#toast"),
  activityItemTemplate: document.querySelector("#activityItemTemplate"),
  wishItemTemplate: document.querySelector("#wishItemTemplate"),
};

const tabButtons = document.querySelectorAll(".nav-button");
const tabPanels = document.querySelectorAll(".tab-panel");

let state;
let activeTab = "activities";
let toastTimer;
let remoteSaveQueue = Promise.resolve();

// crypto.randomUUID gibt es nur unter HTTPS/localhost – bei http://SERVER-IP greift der Fallback.
function createId() {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `reward-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * Auf Cent runden, kaufmännisch (vom Nullpunkt weg). 10,075 * 100 ergibt im Rechner
 * 1007,4999…, darum ein winziger relativer Aufschlag – der wirkt bei jeder Betragshöhe.
 */
function roundMoney(value) {
  const n = Number(value) || 0;
  return (Math.sign(n) * Math.round(Math.abs(n) * 100 * (1 + Number.EPSILON * 4))) / 100 + 0;
}

function parseMoney(value) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  const parsed = parseMoneyStrict(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * Deutsche Betragseingabe -> Zahl, NaN wenn ungültig.
 * "1,50" → 1.5 · "1.234,50" → 1234.5 · "1.234" → 1234 (Tausenderpunkt) · "0.50" → 0.5 · "abc" → NaN
 */
function parseMoneyStrict(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : NaN;
  let text = String(value ?? "").trim().replace(/\s|€/g, "");
  if (!text) return NaN;
  if (text.includes(",")) text = text.replace(/\./g, "").replace(",", ".");
  else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(text)) text = text.replace(/\./g, "");
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
}

function toDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateFromKey(dateKey) {
  const [year, month, day] = String(dateKey).split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function getMondayIndex(date = new Date()) {
  return (date.getDay() + 6) % 7;
}

function getWeekDates(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  start.setDate(start.getDate() - getMondayIndex(start));
  return weekdayMeta.map((_, index) => {
    const weekDate = new Date(start);
    weekDate.setDate(start.getDate() + index);
    return weekDate;
  });
}

function normalizeRepeatDays(value) {
  if (!Array.isArray(value)) {
    return [...weekdayMeta.keys()];
  }

  return [...new Set(value.map(Number).filter((day) => Number.isInteger(day) && day >= 0 && day <= 6))]
    .sort((left, right) => left - right);
}

function normalizeCategoryIcon(value) {
  const icon = String(value || "").trim();
  return Object.hasOwn(categoryIconPaths, icon) ? icon : "sparkles";
}

function createCategoryGlyph(iconName) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("category-glyph");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = categoryIconPaths[normalizeCategoryIcon(iconName)];
  return svg;
}

function setCategoryGlyph(container, iconName) {
  container.replaceChildren(createCategoryGlyph(iconName));
}

function hydrateCategoryIconPicker() {
  document.querySelectorAll("[data-category-icon]").forEach((preview) => {
    setCategoryGlyph(preview, preview.dataset.categoryIcon);
  });
}

function sanitizeCategory(item) {
  const label = String(item?.label || "").trim().slice(0, 28);
  if (!label) {
    return null;
  }

  const accent = /^#[0-9a-f]{6}$/i.test(String(item?.accent || ""))
    ? String(item.accent)
    : "#54d8b2";
  const icon = normalizeCategoryIcon(item?.icon);

  return {
    id: String(item?.id || `custom-${createId()}`),
    label,
    icon,
    accent,
  };
}

function sanitizeActivity(item) {
  const title = String(item?.title || "").trim();
  if (!title) {
    return null;
  }

  const quantity = Math.max(1, Math.round(Number(item.quantity) || 1));
  const completed = Math.min(Math.max(Math.round(Number(item.completed) || 0), 0), quantity);
  const reward = Math.max(0, parseMoney(item.reward));
  const scheduleType = item.scheduleType === "repeat" ? "repeat" : "once";
  const proportionalReward = quantity > 0 ? (completed / quantity) * reward : 0;

  return {
    id: String(item.id || createId()),
    title,
    quantity,
    completed,
    category: String(item.category || "sonstiges"),
    reward,
    scheduleType,
    repeatDays: scheduleType === "repeat" ? normalizeRepeatDays(item.repeatDays) : [],
    dailyReset: scheduleType === "repeat" ? item.dailyReset !== false : false,
    createdAt: /^\d{4}-\d{2}-\d{2}$/.test(String(item.createdAt || ""))
      ? String(item.createdAt)
      : toDateKey(),
    lastProgressDate: /^\d{4}-\d{2}-\d{2}$/.test(String(item.lastProgressDate || ""))
      ? String(item.lastProgressDate)
      : completed > 0
        ? toDateKey()
        : null,
    earnedInCycle: Math.min(
      Math.max(roundMoney(Number(item.earnedInCycle ?? proportionalReward) || 0), 0),
      reward,
    ),
  };
}

function sanitizeWish(item) {
  const title = String(item?.title || "").trim();
  if (!title) {
    return null;
  }

  const cost = Math.max(0, parseMoney(item.cost));
  return {
    id: String(item.id || createId()),
    title,
    cost,
    allocated: Math.min(Math.max(parseMoney(item.allocated), 0), cost),
  };
}

function sanitizeHistoryEntry(item) {
  const title = String(item?.title || "").trim();
  const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(String(item?.dateKey || ""))
    ? String(item.dateKey)
    : toDateKey(new Date(item?.completedAt || Date.now()));
  if (!title) {
    return null;
  }

  return {
    id: String(item.id || createId()),
    activityId: String(item.activityId || ""),
    title,
    category: String(item.category || "sonstiges"),
    reward: Math.max(0, parseMoney(item.reward)),
    quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
    scheduleType: item.scheduleType === "repeat" ? "repeat" : "once",
    dateKey,
    completedAt: String(item.completedAt || `${dateKey}T12:00:00`),
  };
}

function resetState() {
  return { budget: 0, categories: [], activities: [], wishes: [], history: [], updatedAt: 0 };
}

function sanitizeList(value, sanitize) {
  return Array.isArray(value) ? value.map(sanitize).filter(Boolean) : [];
}

function sanitizeState(raw) {
  if (!raw || typeof raw !== "object") {
    return resetState();
  }
  return {
    budget: Math.max(0, Number(raw.budget) || 0),
    categories: sanitizeList(raw.categories, sanitizeCategory),
    activities: sanitizeList(raw.activities, sanitizeActivity),
    wishes: sanitizeList(raw.wishes, sanitizeWish),
    history: sanitizeList(raw.history, sanitizeHistoryEntry),
    // Revisionsstempel für die Konfliktauflösung zwischen Geräten (neuerer Stand gewinnt).
    updatedAt: Number(raw.updatedAt) || 0,
  };
}

function loadState() {
  try {
    return sanitizeState(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return resetState();
  }
}

function isEmptyState(value) {
  return (
    value.budget === 0 &&
    value.activities.length === 0 &&
    value.wishes.length === 0 &&
    value.history.length === 0 &&
    value.categories.length === 0
  );
}

function applyDailyRollover() {
  const today = toDateKey();
  let changed = false;

  state.activities.forEach((activity) => {
    if (
      activity.scheduleType === "repeat" &&
      activity.dailyReset &&
      activity.lastProgressDate &&
      activity.lastProgressDate !== today &&
      (activity.completed > 0 || activity.earnedInCycle > 0)
    ) {
      activity.completed = 0;
      activity.earnedInCycle = 0;
      activity.lastProgressDate = null;
      changed = true;
    }
  });

  return changed;
}

// --- Persistenz & Server-Sync --------------------------------------------------
// localStorage ist die Offline-Kopie, der Server hält den gemeinsamen Stand.
// Jede Nutzeränderung erhöht state.updatedAt und wird per PUT hochgeladen.
// Der tägliche Reset ändert updatedAt bewusst NICHT: Er ist aus dem Datum ableitbar
// und darf einen neueren Stand eines anderen Geräts nicht überschreiben.

function saveLocalState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function persist() {
  state.updatedAt = Date.now();
  saveLocalState();
  queueRemoteSave();
}

function adoptState(remoteState) {
  state = sanitizeState(remoteState);
  applyDailyRollover();
  saveLocalState();
  render();
}

function queueRemoteSave() {
  const body = JSON.stringify(state);
  remoteSaveQueue = remoteSaveQueue.then(async () => {
    try {
      const response = await fetch(API_STATE_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body,
      });
      if (response.status === 409) {
        const { state: serverState } = await response.json();
        adoptState(serverState);
        showToast("Neuerer Stand von einem anderen Gerät übernommen.");
        return;
      }
      if (!response.ok) {
        throw new Error(`Speichern fehlgeschlagen: ${response.status}`);
      }
    } catch (error) {
      console.warn("Server-Synchronisierung fehlgeschlagen. Lokale Daten bleiben erhalten.", error);
    }
  });
}

async function pullServerState() {
  try {
    await remoteSaveQueue;
    const response = await fetch(API_STATE_URL, { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Server antwortet mit ${response.status}`);
    }
    const { state: serverState } = await response.json();
    if (!serverState) {
      if (!isEmptyState(state)) queueRemoteSave();
      return;
    }
    const serverRevision = Number(serverState.updatedAt) || 0;
    if (serverRevision > state.updatedAt || serverRevision === 0) {
      adoptState(serverState);
    } else if (serverRevision < state.updatedAt) {
      queueRemoteSave();
    }
  } catch (error) {
    console.warn("Kein Bounty-Server erreichbar. Lokaler Modus bleibt aktiv.", error);
  }
}

function getStoredTheme() {
  const storedTheme = localStorage.getItem(THEME_KEY);
  return storedTheme === "dark" || storedTheme === "light" ? storedTheme : null;
}

function getCurrentTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? "#0e0b16" : "#f5f3fa");
  ui.themeToggle.setAttribute("aria-pressed", String(isDark));
  ui.themeToggle.setAttribute("aria-label", isDark ? "Zum hellen Theme wechseln" : "Zum dunklen Theme wechseln");
  ui.themeToggle.title = isDark ? "Zum hellen Theme wechseln" : "Zum dunklen Theme wechseln";
  ui.themeToggleIcon.textContent = isDark ? "☼" : "◐";
}

function formatEuro(value) {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(value);
}

function formatMoneyInput(input) {
  if (!String(input.value).trim()) {
    return;
  }
  input.value = parseMoney(input.value).toFixed(2).replace(".", ",");
}

function formatDisplayDate(date = new Date()) {
  return new Intl.DateTimeFormat("de-DE", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(date);
}

function formatHistoryDate(entry) {
  return new Intl.DateTimeFormat("de-DE", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(dateFromKey(entry.dateKey));
}

function pluralize(count, singular, plural = `${singular}e`) {
  return count === 1 ? singular : plural;
}

function getCustomCategories() {
  return Array.isArray(state?.categories) ? state.categories : [];
}

function getCategoryData(category) {
  return (
    categoryMeta[category] ||
    getCustomCategories().find((item) => item.id === category) ||
    categoryMeta.sonstiges
  );
}

function getCategorySortIndex(category) {
  const defaultIndex = categoryOrder.indexOf(category);
  if (defaultIndex >= 0) {
    return defaultIndex;
  }
  const customIndex = getCustomCategories().findIndex((item) => item.id === category);
  return categoryOrder.length + (customIndex >= 0 ? customIndex : 999);
}

function isActivityDueOn(activity, date = new Date()) {
  return activity.scheduleType === "once" || activity.repeatDays.includes(getMondayIndex(date));
}

function getScheduleLabel(activity) {
  if (activity.scheduleType === "once") {
    return "Einmal";
  }
  if (activity.repeatDays.length === 7) {
    return "Täglich";
  }
  if (activity.repeatDays.join(",") === "0,1,2,3,4") {
    return "Mo–Fr";
  }
  return activity.repeatDays.map((day) => weekdayMeta[day].short).join(", ");
}

function getResetLabel(activity) {
  if (activity.scheduleType !== "repeat") {
    return "";
  }
  return activity.dailyReset ? "täglicher Reset" : "fortlaufend";
}

function getRemainingReward(activity) {
  return Math.max(roundMoney(Number(activity.reward) - Number(activity.earnedInCycle)), 0);
}

function getTodayActivities() {
  return state.activities.filter((activity) => isActivityDueOn(activity));
}

function getOverallProgress(activities) {
  const totalUnits = activities.reduce((sum, activity) => sum + activity.quantity, 0);
  if (totalUnits === 0) {
    return 0;
  }
  const completedUnits = activities.reduce((sum, activity) => sum + activity.completed, 0);
  return Math.round((completedUnits / totalUnits) * 100);
}

function getWishProgress(budget, cost) {
  if (cost <= 0) {
    return 100;
  }
  return Math.min(100, Math.round((budget / cost) * 100));
}

function buildInsights() {
  const todayActivities = getTodayActivities();
  const openToday = todayActivities.filter((activity) => activity.completed < activity.quantity);
  const sortedWishes = [...state.wishes].sort((left, right) => left.cost - right.cost);
  const affordableWishes = sortedWishes.filter(
    (wish) => Number(wish.allocated) >= Number(wish.cost),
  ).length;
  const targetWish =
    sortedWishes.find((wish) => Number(wish.allocated) < Number(wish.cost)) ||
    sortedWishes[0] ||
    null;
  const nextWishGap = targetWish
    ? Math.max(Number(targetWish.cost) - Number(targetWish.allocated), 0)
    : 0;

  return {
    todayActivities,
    openToday,
    potentialReward: openToday.reduce((sum, activity) => sum + getRemainingReward(activity), 0),
    progress: getOverallProgress(todayActivities),
    affordableWishes,
    targetWish,
    nextWishGap,
    nextWishProgress: targetWish
      ? getWishProgress(Number(targetWish.allocated), Number(targetWish.cost))
      : 0,
  };
}

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ui.toast.classList.remove("show"), 2200);
}

function createEmptyState(title, detail) {
  const wrapper = document.createElement("div");
  wrapper.className = "empty-state";
  const strong = document.createElement("strong");
  strong.textContent = title;
  const paragraph = document.createElement("p");
  paragraph.textContent = detail;
  wrapper.append(strong, paragraph);
  return wrapper;
}

function recordCompletion(activity) {
  const dateKey = toDateKey();
  const alreadyRecorded =
    activity.scheduleType === "repeat" &&
    state.history.some(
      (entry) => entry.activityId === activity.id && entry.dateKey === dateKey,
    );
  if (alreadyRecorded) {
    return;
  }

  state.history.unshift({
    id: createId(),
    activityId: activity.id,
    title: activity.title,
    category: activity.category,
    reward: roundMoney(activity.reward),
    quantity: activity.quantity,
    scheduleType: activity.scheduleType,
    dateKey,
    completedAt: new Date().toISOString(),
  });
}

function updateActivityProgress(activityId, nextCompleted) {
  const activity = state.activities.find((item) => item.id === activityId);
  if (!activity || !isActivityDueOn(activity)) {
    return;
  }

  if (
    activity.scheduleType === "repeat" &&
    activity.dailyReset &&
    activity.lastProgressDate !== toDateKey()
  ) {
    activity.completed = 0;
    activity.earnedInCycle = 0;
  }

  const boundedNext = Math.min(
    Math.max(Math.round(Number(nextCompleted) || 0), activity.completed),
    activity.quantity,
  );
  if (boundedNext <= activity.completed) {
    showToast("Wähle zuerst einen höheren Fortschritt.");
    return;
  }

  const targetEarned =
    boundedNext >= activity.quantity
      ? roundMoney(activity.reward)
      : roundMoney((boundedNext / activity.quantity) * Number(activity.reward));
  const partialReward = roundMoney(Math.max(targetEarned - activity.earnedInCycle, 0));

  activity.completed = boundedNext;
  activity.earnedInCycle = targetEarned;
  activity.lastProgressDate = toDateKey();
  state.budget = roundMoney(state.budget + partialReward);

  if (activity.completed >= activity.quantity) {
    recordCompletion(activity);
    if (activity.scheduleType === "once") {
      state.activities = state.activities.filter((item) => item.id !== activityId);
    }
    showToast(`${activity.title} geschafft. ${formatEuro(partialReward)} gutgeschrieben.`);
  } else {
    showToast(`${formatEuro(partialReward)} verbucht. ${activity.completed}/${activity.quantity} erledigt.`);
  }

  persist();
  render();
}

function deleteActivity(activityId) {
  const activity = state.activities.find((item) => item.id === activityId);
  if (!activity || !window.confirm(`Aktivität „${activity.title}“ wirklich löschen?`)) {
    return;
  }
  state.activities = state.activities.filter((item) => item.id !== activityId);
  persist();
  render();
  showToast("Aktivität gelöscht. Der bisherige Report bleibt erhalten.");
}

function redeemWish(wishId) {
  const wish = state.wishes.find((item) => item.id === wishId);
  if (!wish || Number(wish.allocated) < Number(wish.cost)) {
    return;
  }
  state.wishes = state.wishes.filter((item) => item.id !== wishId);
  persist();
  render();
  showToast(`${wish.title} eingelöst.`);
}

function deleteWish(wishId) {
  const wish = state.wishes.find((item) => item.id === wishId);
  if (!wish || !window.confirm(`Wunsch „${wish.title}“ wirklich löschen?`)) {
    return;
  }
  state.budget = roundMoney(state.budget + Number(wish.allocated));
  state.wishes = state.wishes.filter((item) => item.id !== wishId);
  persist();
  render();
  showToast("Wunsch gelöscht. Zugewiesenes Budget ist wieder frei.");
}

function updateWishAllocation(wishId, nextAllocation) {
  const wish = state.wishes.find((item) => item.id === wishId);
  if (!wish) {
    return;
  }
  const currentAllocation = Number(wish.allocated) || 0;
  const maximumAllocation = Math.min(Number(wish.cost), currentAllocation + state.budget);
  const boundedAllocation = Math.min(
    Math.max(roundMoney(nextAllocation), 0),
    roundMoney(maximumAllocation),
  );
  const difference = roundMoney(boundedAllocation - currentAllocation);
  wish.allocated = boundedAllocation;
  state.budget = roundMoney(Math.max(state.budget - difference, 0));
  persist();
  render();
}

async function resetDatabase(password) {
  await remoteSaveQueue;
  let response;
  try {
    response = await fetch(API_STATE_URL, {
      method: "DELETE",
      headers: { "X-Admin-Password": password },
    });
  } catch {
    throw new Error("Server nicht erreichbar.");
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || `Löschen fehlgeschlagen: ${response.status}`);
  }
  adoptState(result.state);
  switchTab("activities");
  showToast("Datenbank vollständig gelöscht.");
}

function createSummaryChip(category, activities) {
  const meta = getCategoryData(category);
  const chip = document.createElement("span");
  chip.className = "summary-chip";
  chip.style.setProperty("--chip-accent", meta.accent);
  chip.textContent = `${meta.label} ${activities.length}`;
  return chip;
}

function renderCategorySummary(activities) {
  ui.categorySummary.innerHTML = "";
  const groups = activities.reduce((result, activity) => {
    result[activity.category] ||= [];
    result[activity.category].push(activity);
    return result;
  }, {});

  Object.entries(groups)
    .sort(([left], [right]) => getCategorySortIndex(left) - getCategorySortIndex(right))
    .forEach(([category, items]) => ui.categorySummary.append(createSummaryChip(category, items)));
}

function renderMiniWeek(container, activity) {
  container.innerHTML = "";
  if (activity.scheduleType !== "repeat") {
    container.hidden = true;
    return;
  }

  container.hidden = false;
  weekdayMeta.forEach((day, index) => {
    const marker = document.createElement("span");
    marker.textContent = day.letter;
    marker.title = day.label;
    marker.classList.toggle("active", activity.repeatDays.includes(index));
    marker.classList.toggle("today", index === getMondayIndex());
    container.append(marker);
  });
}

function renderActivities() {
  ui.activityOverview.innerHTML = "";
  const activities = [...state.activities].sort((left, right) => {
    const dueDifference = Number(isActivityDueOn(right)) - Number(isActivityDueOn(left));
    if (dueDifference !== 0) {
      return dueDifference;
    }
    return getCategorySortIndex(left.category) - getCategorySortIndex(right.category);
  });

  renderCategorySummary(activities);
  if (activities.length === 0) {
    ui.activityOverview.append(
      createEmptyState("Keine Aktivitäten", "Lege oben deine erste Aktivität an."),
    );
    return;
  }

  activities.forEach((activity, index) => {
    const fragment = ui.activityItemTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".activity-card");
    const categoryIcon = fragment.querySelector(".category-icon");
    const title = fragment.querySelector(".item-title");
    const metaText = fragment.querySelector(".item-meta");
    const badge = fragment.querySelector(".schedule-badge");
    const miniWeek = fragment.querySelector(".mini-week");
    const progressLabel = fragment.querySelector(".progress-label");
    const value = fragment.querySelector(".activity-value");
    const progressFill = fragment.querySelector(".progress-meter__fill");
    const slider = fragment.querySelector(".progress-slider");
    const actionButton = fragment.querySelector(".action-button");
    const deleteButton = fragment.querySelector(".delete-activity");
    const category = getCategoryData(activity.category);
    const dueToday = isActivityDueOn(activity);
    const completed = activity.completed >= activity.quantity;

    card.style.setProperty("--delay", `${index * 45}ms`);
    card.style.setProperty("--activity-accent", category.accent);
    card.classList.toggle("activity-card--complete", completed);
    card.classList.toggle("activity-card--paused", !dueToday);
    setCategoryGlyph(categoryIcon, category.icon);
    categoryIcon.title = category.label;
    title.textContent = activity.title;
    badge.textContent = getScheduleLabel(activity);
    metaText.textContent = `${category.label} · ${activity.completed} von ${activity.quantity}${getResetLabel(activity) ? ` · ${getResetLabel(activity)}` : ""}`;
    renderMiniWeek(miniWeek, activity);

    slider.min = String(activity.completed);
    slider.max = String(activity.quantity);
    slider.value = String(activity.completed);
    slider.disabled = completed || !dueToday;

    const syncProgress = () => {
      const current = Number(slider.value);
      const progress = Math.round((current / activity.quantity) * 100);
      progressLabel.textContent = `${current} / ${activity.quantity}`;
      progressFill.style.width = `${progress}%`;
      value.textContent = completed
        ? "Geschafft"
        : dueToday
          ? `${formatEuro(getRemainingReward(activity))} offen`
          : "Heute Pause";
      actionButton.disabled = completed || !dueToday || current <= activity.completed;
      actionButton.textContent = completed
        ? "Heute geschafft"
        : dueToday
          ? "Fortschritt buchen"
          : "Heute nicht geplant";
    };

    slider.addEventListener("input", syncProgress);
    actionButton.addEventListener("click", () =>
      updateActivityProgress(activity.id, Number(slider.value)),
    );
    deleteButton.title = "Aktivität löschen";
    deleteButton.addEventListener("click", () => deleteActivity(activity.id));
    syncProgress();
    ui.activityOverview.append(fragment);
  });
}

function renderWishes(insights) {
  ui.wishOverview.innerHTML = "";
  if (state.wishes.length === 0) {
    ui.wishSummary.textContent = "Noch keine offenen Ziele";
    ui.wishOverview.append(createEmptyState("Keine Wünsche", "Lege oben dein erstes Ziel an."));
    return;
  }

  ui.wishSummary.textContent =
    insights.affordableWishes > 0
      ? `${insights.affordableWishes} ${pluralize(insights.affordableWishes, "Ziel", "Ziele")} bereit`
      : `${formatEuro(state.budget)} frei verfügbar`;

  [...state.wishes]
    .sort((left, right) => left.cost - right.cost)
    .forEach((wish, index) => {
      const fragment = ui.wishItemTemplate.content.cloneNode(true);
      const card = fragment.querySelector(".wish-card");
      const title = fragment.querySelector(".item-title");
      const meta = fragment.querySelector(".item-meta");
      const status = fragment.querySelector(".wish-status");
      const gap = fragment.querySelector(".wish-gap");
      const progressLabel = fragment.querySelector(".wish-progress-label");
      const fill = fragment.querySelector(".wish-track__fill");
      const button = fragment.querySelector(".wish-action");
      const deleteButton = fragment.querySelector(".delete-wish");
      const allocationSlider = fragment.querySelector(".allocation-slider");
      const allocationValue = fragment.querySelector(".allocation-value");
      const allocationHint = fragment.querySelector(".allocation-hint");
      const allocated = Number(wish.allocated) || 0;
      const canRedeem = allocated >= Number(wish.cost);
      const missingBudget = Math.max(Number(wish.cost) - allocated, 0);
      const maximumAllocation = roundMoney(Math.min(Number(wish.cost), allocated + state.budget));

      card.style.setProperty("--delay", `${index * 45}ms`);
      card.classList.toggle("wish-card--ready", canRedeem);
      title.textContent = wish.title;
      meta.textContent = `Ziel ${formatEuro(wish.cost)}`;
      status.textContent = canRedeem ? "Bereit" : "Im Aufbau";
      gap.textContent = canRedeem ? "Vollständig finanziert" : `${formatEuro(missingBudget)} fehlen`;
      progressLabel.textContent = `${formatEuro(allocated)} / ${formatEuro(wish.cost)}`;
      fill.style.width = `${getWishProgress(allocated, Number(wish.cost))}%`;
      button.textContent = canRedeem ? "Einlösen" : `Noch ${formatEuro(missingBudget)}`;
      button.disabled = !canRedeem;
      button.addEventListener("click", () => redeemWish(wish.id));

      allocationSlider.max = String(maximumAllocation);
      allocationSlider.value = String(allocated);
      allocationSlider.disabled = Number(wish.cost) === 0 || maximumAllocation === 0;
      const syncAllocationPreview = () => {
        const preview = Number(allocationSlider.value);
        const freeAfterAllocation = roundMoney(state.budget - (preview - allocated));
        allocationValue.textContent = formatEuro(preview);
        allocationHint.textContent = `${formatEuro(Math.max(freeAfterAllocation, 0))} bleiben frei`;
      };
      allocationSlider.addEventListener("input", syncAllocationPreview);
      allocationSlider.addEventListener("change", () =>
        updateWishAllocation(wish.id, Number(allocationSlider.value)),
      );
      deleteButton.title = "Wunsch löschen";
      deleteButton.addEventListener("click", () => deleteWish(wish.id));
      syncAllocationPreview();
      ui.wishOverview.append(fragment);
    });
}

function hasCompletionOn(activityId, dateKey) {
  return state.history.some(
    (entry) => entry.activityId === activityId && entry.dateKey === dateKey,
  );
}

function getWeekReport() {
  const dates = getWeekDates();
  const todayKey = toDateKey();
  const repeatActivities = state.activities.filter(
    (activity) => activity.scheduleType === "repeat",
  );
  let dueCount = 0;
  let completedCount = 0;

  repeatActivities.forEach((activity) => {
    dates.forEach((date, dayIndex) => {
      const dateKey = toDateKey(date);
      const isDue = activity.repeatDays.includes(dayIndex);
      const isPastOrToday = dateKey <= todayKey;
      const existed = dateKey >= activity.createdAt;
      if (isDue && isPastOrToday && existed) {
        dueCount += 1;
        if (hasCompletionOn(activity.id, dateKey)) {
          completedCount += 1;
        }
      }
    });
  });

  return {
    dates,
    repeatActivities,
    dueCount,
    completedCount,
    rate: dueCount > 0 ? Math.round((completedCount / dueCount) * 100) : 0,
  };
}

function getWeekCellStatus(activity, date, dayIndex) {
  const dateKey = toDateKey(date);
  const todayKey = toDateKey();
  if (dateKey < activity.createdAt || !activity.repeatDays.includes(dayIndex)) {
    return "off";
  }
  if (hasCompletionOn(activity.id, dateKey)) {
    return "done";
  }
  if (dateKey < todayKey) {
    return "missed";
  }
  if (dateKey === todayKey) {
    return "today";
  }
  return "future";
}

function renderWeekGrid(weekReport) {
  ui.reportWeekGrid.innerHTML = "";
  if (weekReport.repeatActivities.length === 0) {
    ui.reportWeekGrid.append(
      createEmptyState("Keine Wiederholungen", "Wiederholte Aktivitäten erscheinen hier als Woche."),
    );
    return;
  }

  const table = document.createElement("div");
  table.className = "week-table";
  const corner = document.createElement("span");
  corner.className = "week-corner";
  table.append(corner);

  weekReport.dates.forEach((date, index) => {
    const head = document.createElement("span");
    head.className = "week-day-head";
    head.classList.toggle("today", toDateKey(date) === toDateKey());
    head.innerHTML = `<strong>${weekdayMeta[index].letter}</strong><small>${date.getDate()}</small>`;
    table.append(head);
  });

  weekReport.repeatActivities.forEach((activity) => {
    const name = document.createElement("div");
    name.className = "week-activity-name";
    const icon = document.createElement("span");
    const category = getCategoryData(activity.category);
    setCategoryGlyph(icon, category.icon);
    icon.style.setProperty("--row-accent", category.accent);
    const label = document.createElement("strong");
    label.textContent = activity.title;
    name.append(icon, label);
    table.append(name);

    weekReport.dates.forEach((date, dayIndex) => {
      const status = getWeekCellStatus(activity, date, dayIndex);
      const cell = document.createElement("span");
      cell.className = `week-cell week-cell--${status}`;
      cell.title = `${activity.title}, ${weekdayMeta[dayIndex].label}: ${status}`;
      cell.setAttribute("aria-label", cell.title);
      if (status === "done") {
        cell.textContent = "✓";
      } else if (status === "missed") {
        cell.textContent = "×";
      } else if (status === "off") {
        cell.textContent = "−";
      }
      table.append(cell);
    });
  });

  ui.reportWeekGrid.append(table);
}

function renderHistory() {
  ui.reportHistory.innerHTML = "";
  if (state.history.length === 0) {
    ui.reportHistory.append(
      createEmptyState("Noch keine Abschlüsse", "Geschaffte Aktivitäten werden hier gesammelt."),
    );
    return;
  }

  [...state.history]
    .sort((left, right) => String(right.completedAt).localeCompare(String(left.completedAt)))
    .slice(0, 100)
    .forEach((entry) => {
      const row = document.createElement("article");
      row.className = "history-row";
      const category = getCategoryData(entry.category);
      const icon = document.createElement("span");
      icon.className = "history-icon";
      icon.style.setProperty("--history-accent", category.accent);
      setCategoryGlyph(icon, category.icon);
      const copy = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = entry.title;
      const meta = document.createElement("p");
      meta.textContent = `${formatHistoryDate(entry)} · ${entry.scheduleType === "repeat" ? "Wiederholt" : "Einmal"}`;
      copy.append(title, meta);
      const reward = document.createElement("strong");
      reward.textContent = `+${formatEuro(entry.reward)}`;
      row.append(icon, copy, reward);
      ui.reportHistory.append(row);
    });
}

function renderReports() {
  const weekReport = getWeekReport();
  const weekStart = weekReport.dates[0];
  const weekEnd = weekReport.dates[6];
  ui.reportWeekLabel.textContent = `${weekStart.toLocaleDateString("de-DE", { day: "2-digit", month: "short" })} – ${weekEnd.toLocaleDateString("de-DE", { day: "2-digit", month: "short" })}`;
  ui.reportRate.textContent = `${weekReport.rate}%`;
  ui.reportCompletionCount.textContent = String(state.history.length);
  ui.reportWeekCount.textContent = String(weekReport.completedCount);
  ui.reportRewardTotal.textContent = formatEuro(
    state.history.reduce((sum, entry) => sum + Number(entry.reward), 0),
  );
  renderWeekGrid(weekReport);
  renderHistory();
}

function renderCategoryOptions() {
  const selectedCategory = ui.activityCategory.value || "sport";
  ui.activityCategory.innerHTML = "";

  Object.entries(categoryMeta).forEach(([id, category]) => {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = category.label;
    ui.activityCategory.append(option);
  });

  getCustomCategories().forEach((category) => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.label;
    ui.activityCategory.append(option);
  });

  const hasPreviousSelection = [...ui.activityCategory.options].some(
    (option) => option.value === selectedCategory,
  );
  ui.activityCategory.value = hasPreviousSelection ? selectedCategory : "sport";
}

function createCategoryAdminRow(id, category, isCustom) {
  const row = document.createElement("div");
  row.className = "category-admin-row";

  const swatch = document.createElement("span");
  swatch.className = "category-admin-icon";
  swatch.style.setProperty("--category-color", category.accent);
  setCategoryGlyph(swatch, category.icon);

  const copy = document.createElement("div");
  const label = document.createElement("strong");
  label.textContent = category.label;
  const meta = document.createElement("small");
  meta.textContent = isCustom ? "Eigene Kategorie" : "Standardkategorie";
  copy.append(label, meta);

  row.append(swatch, copy);
  if (isCustom) {
    const deleteButton = document.createElement("button");
    deleteButton.className = "icon-button category-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.title = `${category.label} löschen`;
    deleteButton.setAttribute("aria-label", `${category.label} löschen`);
    deleteButton.addEventListener("click", () => deleteCategory(id));
    row.append(deleteButton);
  } else {
    const lock = document.createElement("span");
    lock.className = "category-lock";
    lock.textContent = "Fest";
    row.append(lock);
  }

  return row;
}

function renderCategoryAdmin() {
  ui.categoryAdminList.innerHTML = "";
  Object.entries(categoryMeta).forEach(([id, category]) => {
    ui.categoryAdminList.append(createCategoryAdminRow(id, category, false));
  });
  getCustomCategories().forEach((category) => {
    ui.categoryAdminList.append(createCategoryAdminRow(category.id, category, true));
  });
}

function deleteCategory(categoryId) {
  const category = getCustomCategories().find((item) => item.id === categoryId);
  if (!category || !window.confirm(`Kategorie „${category.label}“ wirklich löschen?`)) {
    return;
  }

  state.categories = state.categories.filter((item) => item.id !== categoryId);
  state.activities.forEach((activity) => {
    if (activity.category === categoryId) {
      activity.category = "sonstiges";
    }
  });
  state.history.forEach((entry) => {
    if (entry.category === categoryId) {
      entry.category = "sonstiges";
    }
  });
  persist();
  render();
  showToast("Kategorie gelöscht. Betroffene Einträge sind jetzt unter Sonstiges.");
}

function renderHeader(insights) {
  ui.todayDate.textContent = formatDisplayDate();
  ui.budgetDisplay.textContent = formatEuro(state.budget);
  ui.rewardPotentialDisplay.textContent = formatEuro(insights.potentialReward);
  ui.activityCountDisplay.textContent = String(insights.openToday.length);
  ui.progressDisplay.textContent = `${insights.progress}%`;
  ui.tabActivityCount.textContent = String(insights.openToday.length);
  ui.tabWishCount.textContent = String(state.wishes.length);
  ui.tabReportCount.textContent = String(state.history.length);
  ui.budgetOrbit.style.setProperty("--progress", String(insights.nextWishProgress));
  ui.budgetProgressDisplay.textContent = `${insights.nextWishProgress}%`;

  if (!insights.targetWish) {
    ui.budgetHint.textContent = `${formatEuro(state.budget)} warten auf dein nächstes Ziel.`;
  } else if (insights.affordableWishes > 0) {
    ui.budgetHint.textContent = `${insights.affordableWishes} ${pluralize(insights.affordableWishes, "Wunsch", "Wünsche")} bereit · ${formatEuro(state.budget)} frei`;
  } else {
    ui.budgetHint.textContent = `${formatEuro(insights.nextWishGap)} fehlen noch für ${insights.targetWish.title}.`;
  }
}

function render() {
  if (applyDailyRollover()) {
    saveLocalState();
  }
  const insights = buildInsights();
  renderCategoryOptions();
  renderCategoryAdmin();
  renderHeader(insights);
  renderActivities();
  renderWishes(insights);
  renderReports();
}

function switchTab(tabName, resetScroll = false) {
  if (![...tabPanels].some((panel) => panel.dataset.panel === tabName)) {
    return;
  }
  activeTab = tabName;
  tabButtons.forEach((button) => {
    const isActive = button.dataset.tab === activeTab;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  tabPanels.forEach((panel) => {
    const isActive = panel.dataset.panel === activeTab;
    panel.hidden = !isActive;
    panel.classList.toggle("active", isActive);
  });

  // Titel in der Kopfzeile = aktiver Bereich (wie bei Hauskontor, Nestwerk & Co.)
  const label = [...tabButtons].find((button) => button.dataset.tab === activeTab)?.querySelector("span:not(.nav-icon)")?.textContent;
  const title = document.getElementById("viewTitle");
  if (title && label) title.textContent = label;

  const activePanel = document.querySelector(`[data-panel="${activeTab}"]`);
  activePanel?.classList.remove("tab-panel--enter");
  requestAnimationFrame(() => {
    activePanel?.classList.add("tab-panel--enter");
    if (resetScroll && activePanel) {
      const panelTop = activePanel.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: Math.max(panelTop - 12, 0), behavior: "auto" });
    }
  });
}

function updateRepeatScheduleVisibility() {
  const scheduleType = ui.activityForm.elements.scheduleType.value;
  ui.repeatSchedule.hidden = scheduleType !== "repeat";
}

ui.activityForm.addEventListener("change", (event) => {
  if (event.target.name === "scheduleType") {
    updateRepeatScheduleVisibility();
  }
});

[ui.activityForm.elements.reward, ui.wishForm.elements.cost].forEach((input) => {
  input.addEventListener("blur", () => formatMoneyInput(input));
});

ui.activityForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(ui.activityForm);
  const scheduleType = String(formData.get("scheduleType") || "once");
  const repeatDays = formData.getAll("repeatDays").map(Number);
  if (scheduleType === "repeat" && repeatDays.length === 0) {
    showToast("Wähle mindestens einen Wochentag aus.");
    return;
  }

  const rewardText = String(formData.get("reward") || "").trim();
  if (rewardText && Number.isNaN(parseMoneyStrict(rewardText))) {
    showToast("Bitte einen gültigen Betrag eingeben, z. B. 0,50.");
    return;
  }

  const activity = sanitizeActivity({
    id: createId(),
    title: formData.get("title"),
    quantity: formData.get("quantity"),
    completed: 0,
    category: formData.get("category"),
    reward: formData.get("reward"),
    scheduleType,
    repeatDays,
    dailyReset: scheduleType === "repeat" && formData.get("dailyReset") === "on",
    createdAt: toDateKey(),
    lastProgressDate: null,
    earnedInCycle: 0,
  });
  if (!activity) {
    return;
  }

  state.activities.push(activity);
  ui.activityForm.reset();
  updateRepeatScheduleVisibility();
  ui.activityComposer.open = false;
  persist();
  render();
  showToast("Aktivität gespeichert.");
});

ui.wishForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(ui.wishForm);
  const cost = parseMoneyStrict(formData.get("cost"));
  if (Number.isNaN(cost) || cost <= 0) {
    showToast("Bitte gib an, was der Wunsch kostet (mehr als 0 €).");
    return;
  }
  const wish = sanitizeWish({
    id: createId(),
    title: formData.get("title"),
    cost: formData.get("cost"),
    allocated: 0,
  });
  if (!wish) {
    return;
  }
  state.wishes.push(wish);
  ui.wishForm.reset();
  event.currentTarget.closest("details").open = false;
  persist();
  render();
  showToast("Wunsch gespeichert.");
});

ui.categoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(ui.categoryForm);
  const category = sanitizeCategory({
    id: `custom-${createId()}`,
    label: formData.get("label"),
    icon: formData.get("icon"),
    accent: formData.get("accent"),
  });
  if (!category) {
    return;
  }

  const duplicate = [
    ...Object.values(categoryMeta),
    ...getCustomCategories(),
  ].some((item) => item.label.toLocaleLowerCase("de-DE") === category.label.toLocaleLowerCase("de-DE"));
  if (duplicate) {
    showToast("Eine Kategorie mit diesem Namen gibt es bereits.");
    return;
  }

  state.categories.push(category);
  ui.categoryForm.reset();
  persist();
  render();
  showToast("Kategorie erstellt.");
});

ui.adminResetForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(ui.adminResetForm);
  const submitButton = ui.adminResetForm.querySelector("button[type='submit']");
  submitButton.disabled = true;
  try {
    await resetDatabase(String(formData.get("password") || ""));
    ui.adminResetForm.reset();
  } catch (error) {
    showToast(error.message);
  } finally {
    submitButton.disabled = false;
  }
});

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    render();
    switchTab(button.dataset.tab, true);
  });
});

ui.themeToggle.addEventListener("click", () => {
  const nextTheme = getCurrentTheme() === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, nextTheme);
  applyTheme(nextTheme);
});

// Beim Zurückkehren in die App (z. B. nach Gerätewechsel) Tageswechsel und Serverstand prüfen.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    render();
    void pullServerState();
  }
});
window.addEventListener("online", () => void pullServerState());

state = loadState();
applyTheme(getStoredTheme() || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
hydrateCategoryIconPicker();
updateRepeatScheduleVisibility();
render();
switchTab(activeTab);
void pullServerState();
navigator.serviceWorker?.register("./sw.js").catch((error) => {
  console.warn("Offline-Modus konnte nicht aktiviert werden.", error);
});
