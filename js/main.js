import { $ } from "./ui/dom.js";
import { applyTheme, nextThemeMode } from "./ui/theme.js";
import { loadProgress, getProgress, commit, subscribe } from "./services/storage.js";
import { initPwa } from "./services/pwa.js";
import { registerView, initRouter } from "./router.js";
import { initDashboard, renderDashboard } from "./views/dashboard.js";
import { initPath, renderPath } from "./views/path.js";
import { initCards, renderCards, startSession } from "./views/cards.js";
import { initLessons, renderLessonList, closeLesson, isLessonOpen } from "./views/lessons.js";
import { initChat, renderChat, closeChat, isChatOpen } from "./views/chat.js";
import { initLexicon, renderLexicon } from "./views/lexicon.js";
import { initStats, renderStats } from "./views/stats.js";
import { initSettings, renderSettings } from "./views/settings.js";

const languageSelect = $("#language-select");
const themeToggle = $("#theme-toggle-button");

function renderAll() {
  const p = getProgress();
  applyTheme(p.settings.themeMode);
  if (languageSelect) languageSelect.value = p.language;
  renderDashboard();
  renderPath();
  renderCards();
  renderLessonList();
  renderChat();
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
    commit((p) => { p.language = nextLang; });
    startSession();
  });
}

registerView("dashboard", { onEnter: renderDashboard });
registerView("path", { onEnter: renderPath });
registerView("cards", { onEnter: () => startSession() });
registerView("lessons", {
  onEnter: () => { if (!isLessonOpen()) renderLessonList(); },
  onLeave: () => { if (isLessonOpen()) closeLesson(); }
});
registerView("chat", { onEnter: renderChat });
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
startSession();
initRouter();
initPwa();
