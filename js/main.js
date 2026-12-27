import { $ } from "./ui/dom.js";
import { loadProgress, getProgress, commit, subscribe } from "./services/storage.js";
import { initPwa } from "./services/pwa.js";
import { registerView, initRouter } from "./router.js";
import { initDashboard, renderDashboard } from "./views/dashboard.js";
import { initPath, renderPath } from "./views/path.js";
import { initCards, renderCards, startSession } from "./views/cards.js";
import { initLessons, renderLessonList, closeLesson, isLessonOpen } from "./views/lessons.js";

const languageSelect = $("#language-select");

function renderAll() {
  const p = getProgress();
  if (languageSelect) languageSelect.value = p.language;
  renderDashboard();
  renderPath();
  renderCards();
  renderLessonList();
}

loadProgress();
initDashboard();
initPath();
initCards();
initLessons();

subscribe(renderAll);

if (languageSelect) {
  languageSelect.value = getProgress().language;
  languageSelect.addEventListener("change", () => {
    const nextLang = languageSelect.value;
    if (isLessonOpen()) closeLesson();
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

renderAll();
startSession();
initRouter();
initPwa();
