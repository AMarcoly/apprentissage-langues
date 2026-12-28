import { $ } from "./ui/dom.js";
import { applyTheme, nextThemeMode } from "./ui/theme.js";
import { loadProgress, getProgress, commit, subscribe, triggerCloudSync } from "./services/storage.js";
import { onCloudStatus, getCloudStatus, handleAuthCallback } from "./services/supabase.js";
import { initPwa } from "./services/pwa.js";
import { registerView, initRouter } from "./router.js";
import { initDashboard, renderDashboard } from "./views/dashboard.js";
import { initPath, renderPath } from "./views/path.js";
import { initCards, renderCards, startSession, stopPassiveMode } from "./views/cards.js";
import { initLessons, renderLessonList, closeLesson, isLessonOpen } from "./views/lessons.js";
import { initChat, renderChat, closeChat, isChatOpen } from "./views/chat.js";
import { initPractice, renderPractice, stopPractice } from "./views/practice.js";
import { initLexicon, renderLexicon } from "./views/lexicon.js";
import { initStats, renderStats } from "./views/stats.js";
import { initSettings, renderSettings } from "./views/settings.js";

const languageSelect = $("#language-select");
const themeToggle = $("#theme-toggle-button");
const cloudPill = $("#cloud-status-pill");

function renderCloudPill(status = getCloudStatus()) {
  if (!cloudPill) return;
  if (!status.signedIn) {
    cloudPill.textContent = "☁ Compte";
    cloudPill.className = "button button-outline cloud-pill";
    cloudPill.title = "Se connecter ou configurer la synchronisation Supabase";
    return;
  }
  if (status.state === "syncing") {
    cloudPill.textContent = "↻ Sync…";
    cloudPill.className = "button button-outline cloud-pill syncing";
  } else if (status.state === "offline") {
    cloudPill.textContent = "☁ Hors-ligne";
    cloudPill.className = "button button-outline cloud-pill";
  } else if (status.state === "error") {
    cloudPill.textContent = "⚠ Sync";
    cloudPill.className = "button button-outline cloud-pill error";
    cloudPill.title = status.error || "Erreur de synchronisation";
  } else {
    cloudPill.textContent = "☁ Synchronisé";
    cloudPill.className = "button button-outline cloud-pill synced";
    cloudPill.title = `Connecté : ${status.email}`;
  }
}

function renderAll() {
  const p = getProgress();
  applyTheme(p.settings.themeMode);
  if (languageSelect) languageSelect.value = p.language;
  renderDashboard();
  renderPath();
  renderCards();
  renderLessonList();
  renderChat();
  renderPractice();
  renderLexicon();
  renderStats();
  renderSettings();
}

loadProgress();
initDashboard();
initPath();
initCards();
initLessons();
initChat();
initPractice();
initLexicon();
initStats();
initSettings();

subscribe(renderAll);

if (languageSelect) {
  languageSelect.value = getProgress().language;
  languageSelect.addEventListener("change", () => {
    const nextLang = languageSelect.value;
    if (isLessonOpen()) closeLesson();
    if (isChatOpen()) closeChat();
    stopPassiveMode();
    stopPractice();
    commit((p) => { p.language = nextLang; });
    startSession();
  });
}

registerView("dashboard", { onEnter: renderDashboard });
registerView("path", { onEnter: renderPath });
registerView("cards", { onEnter: () => startSession(), onLeave: stopPassiveMode });
registerView("lessons", {
  onEnter: () => { if (!isLessonOpen()) renderLessonList(); },
  onLeave: () => { if (isLessonOpen()) closeLesson(); }
});
registerView("chat", { onEnter: renderChat });
registerView("practice", { onEnter: renderPractice, onLeave: stopPractice });
registerView("lexicon", { onEnter: renderLexicon });
registerView("stats", { onEnter: renderStats });
registerView("settings", { onEnter: renderSettings });

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    commit((p) => {
      p.settings.themeMode = nextThemeMode(p.settings.themeMode);
    });
  });
}

window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", () => {
  if (getProgress().settings.themeMode === "auto") applyTheme("auto");
});

renderAll();
renderCloudPill();
onCloudStatus((status) => {
  renderCloudPill(status);
  renderSettings();
});
window.addEventListener("online", () => {
  renderCloudPill();
  triggerCloudSync().catch(() => {});
});
startSession();
initRouter();
initPwa();

(async () => {
  const oauth = await handleAuthCallback().catch((err) => ({ ok: false, error: err.message }));
  if (oauth?.ok) {
    await triggerCloudSync().catch(() => {});
    startSession();
    renderAll();
  } else if (getCloudStatus().signedIn && navigator.onLine !== false) {
    triggerCloudSync().catch(() => {});
  }
})();
