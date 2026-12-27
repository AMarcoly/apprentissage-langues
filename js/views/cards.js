import { $, h, plural } from "../ui/dom.js";
import { getProgress, commit, saveProgress } from "../services/storage.js";
import { deckFor, themes, themeById, cardIdsForTheme, LANGUAGE_META } from "../data.js";
import { todayIso, diffDaysIso } from "../core/dates.js";
import {
  GRADES,
  schedule,
  buildQueue,
  buildPracticeQueue,
  countDue,
  unseenCardIds,
  masteryLevel,
  nextDueDate
} from "../core/srs.js";
import { dayLog, recordActivity, newCardsToday, SESSION_SIZES, NEW_PER_DAY_OPTIONS } from "../core/progress.js";
import { speak } from "../services/speech.js";
import { activeView } from "../router.js";

const els = {};
const MASTERY_LABELS = { new: "Nouveau", learning: "À consolider", review: "En révision", mastered: "Maîtrisé" };

function emptySession(mode = "srs") {
  return { queue: [], index: 0, reviewQueue: [], answerVisible: false, mode, stats: { reviewed: 0, correct: 0 } };
}

let session = emptySession();

const currentLang = () => getProgress().language;
const currentTheme = () => getProgress().activeTheme[currentLang()] || "all";
const currentCardId = () => session.queue[session.index];

function currentCard() {
  const id = currentCardId();
  return id === undefined ? null : deckFor(currentLang())[id] || null;
}

function snapshot() {
  return {
    queue: [...session.queue],
    index: session.index,
    reviewQueue: [...session.reviewQueue],
    answerVisible: session.answerVisible,
    theme: currentTheme(),
    mode: session.mode,
    date: todayIso(),
    stats: { ...session.stats }
  };
}

function persist() {
  getProgress().study[currentLang()] = snapshot();
  saveProgress();
}

export function availability(themeId = currentTheme()) {
  const p = getProgress();
  const lang = p.language;
  const today = todayIso();
  const ids = cardIdsForTheme(lang, themeId);
  const srsMap = p.srs[lang];
  const unseen = unseenCardIds(ids, srsMap).length;
  const newLeft = Math.max(0, p.settings.newPerDay - newCardsToday(p, lang, today));
  return {
    ids,
    due: countDue(ids, srsMap, today),
    unseen,
    newLeft,
    newAvailable: Math.min(unseen, newLeft),
    studied: ids.length - unseen
  };
}

export function startSession({ reset = false, mode = "srs", extraNew = false } = {}) {
  const p = getProgress();
  const lang = p.language;
  const today = todayIso();
  const saved = p.study[lang];
  const canResume = !reset
    && saved
    && saved.queue.length > 0
    && saved.theme === currentTheme()
    && saved.date === today
    && saved.index < saved.queue.length;

  if (canResume) {
    session = {
      queue: [...saved.queue],
      index: saved.index,
      reviewQueue: [...saved.reviewQueue],
      answerVisible: saved.answerVisible,
      mode: saved.mode,
      stats: { ...saved.stats }
    };
  } else {
    const ids = cardIdsForTheme(lang, currentTheme());
    const size = p.settings.sessionSize;
    let queue;
    if (mode === "practice") {
      queue = buildPracticeQueue({ cardIds: ids, srsMap: p.srs[lang], size });
    } else {
      const newLimit = extraNew ? size : Math.max(0, p.settings.newPerDay - newCardsToday(p, lang, today));
      queue = buildQueue({ cardIds: ids, srsMap: p.srs[lang], today, size, newLimit });
    }
    session = { ...emptySession(mode), queue };
  }
  persist();
  renderCards();
}

function advance() {
  session.index += 1;
  if (session.index >= session.queue.length && session.reviewQueue.length > 0) {
    session.queue = [...session.reviewQueue];
    session.reviewQueue = [];
    session.index = 0;
  }
  session.answerVisible = false;
}

function reveal() {
  if (session.index >= session.queue.length || session.answerVisible) return;
  session.answerVisible = true;
  persist();
  renderCards();
}

export function gradeCurrent(grade) {
  if (!session.answerVisible) return;
  const id = currentCardId();
  if (id === undefined) return;
  const today = todayIso();
  const correct = grade >= GRADES.HARD;
  const practice = session.mode === "practice";

  session.stats.reviewed += 1;
  if (correct) session.stats.correct += 1;
  if (!correct && !session.reviewQueue.includes(id)) session.reviewQueue.push(id);
  advance();

  commit((p) => {
    const lang = p.language;
    if (!practice) {
      const previous = p.srs[lang][id];
      p.srs[lang][id] = schedule(previous, grade, today);
      const log = dayLog(p, today, lang);
      log.r += 1;
      if (correct) log.c += 1;
      if (!previous) log.n += 1;
      if (correct && !p.learned[lang].includes(id)) p.learned[lang].push(id);
    }
    recordActivity(p, today);
    p.study[lang] = snapshot();
  });
}

function sayCard(field, rate) {
  const card = currentCard();
  if (!card || !session.answerVisible) return;
  speak(card[field], {
    lang: LANGUAGE_META[currentLang()].speech,
    rate,
    onStatus: (text) => { els.audioStatus.textContent = text; }
  });
}

function formatDueDate(date, today) {
  const days = diffDaysIso(today, date);
  if (days <= 1) return "demain";
  if (days === 2) return "après-demain";
  return `dans ${days} jours`;
}

function populateControls() {
  const p = getProgress();
  const lang = p.language;
  const today = todayIso();
  const learned = new Set(p.learned[lang]);
  const deckSize = deckFor(lang).length;
  const totalDue = countDue(cardIdsForTheme(lang, "all"), p.srs[lang], today);
  const options = [
    h("option", {
      value: "all",
      text: `Tous les thèmes (${learned.size}/${deckSize} appris${totalDue ? ` · ${totalDue} à revoir` : ""})`
    })
  ];
  for (const theme of themes) {
    const ids = cardIdsForTheme(lang, theme.id);
    const learnedCount = ids.filter((id) => learned.has(id)).length;
    const due = countDue(ids, p.srs[lang], today);
    options.push(h("option", {
      value: theme.id,
      text: `${theme.label} (${learnedCount}/${ids.length}${due ? ` · ${due} à revoir` : ""})`
    }));
  }
  els.themeSelect.replaceChildren(...options);
  els.themeSelect.value = currentTheme();
  els.sessionSize.value = String(p.settings.sessionSize);
  els.newPerDay.value = String(p.settings.newPerDay);
}

function renderEmptyState(avail) {
  const p = getProgress();
  const today = todayIso();
  const next = nextDueDate(avail.ids, p.srs[p.language], today);
  const extraCount = Math.min(p.settings.sessionSize, avail.unseen);

  els.srsBadge.textContent = "À jour ✓";
  els.srsBadge.classList.add("mastered");
  els.prompt.textContent = "Tu es à jour !";
  els.answerWord.textContent = avail.unseen > 0
    ? "Objectif de nouveaux mots atteint pour aujourd’hui."
    : "Tous les mots de cette sélection sont en cours de mémorisation.";
  els.example.textContent = next
    ? `Prochaine révision : ${formatDueDate(next, today)}.`
    : "Aucune révision programmée pour l’instant.";

  els.extraNewButton.hidden = extraCount === 0;
  els.extraNewButton.textContent = `Apprendre ${plural(extraCount, "mot de plus", "mots de plus")}`;
  els.practiceButton.hidden = avail.studied === 0;
  els.emptyActions.hidden = extraCount === 0 && avail.studied === 0;
  els.exampleFr.textContent = els.emptyActions.hidden
    ? ""
    : "Tu peux continuer avec des mots supplémentaires ou une révision libre.";
}

function renderSummary(avail, practice) {
  const { reviewed, correct } = session.stats;
  els.srsBadge.textContent = "Bravo ✦";
  els.srsBadge.classList.add("mastered");
  els.prompt.textContent = "Belle session !";
  els.answerWord.textContent = reviewed
    ? `${correct} / ${plural(reviewed, "réponse juste", "réponses justes").replace(/^\d+ /, `${reviewed} `)}`
    : "Chaque révision compte.";
  if (practice) {
    els.example.textContent = "Révision libre terminée : ta planification n’a pas été modifiée.";
  } else if (avail.due + avail.newAvailable > 0) {
    els.example.textContent = `Encore ${plural(avail.due, "carte à réviser", "cartes à réviser")} et ${plural(avail.newAvailable, "nouveau mot", "nouveaux mots")} disponibles.`;
  } else {
    els.example.textContent = "Tes prochaines révisions sont programmées automatiquement.";
  }
  els.exampleFr.textContent = "";
  els.restartActions.hidden = false;
}

export function renderCards() {
  if (!els.prompt) return;
  populateControls();
  const p = getProgress();
  const lang = p.language;
  const theme = themeById(currentTheme());
  const avail = availability();
  const total = session.queue.length;
  const finished = session.index >= total;
  const practice = session.mode === "practice";

  els.deckLabel.textContent = `${practice ? "RÉVISION LIBRE · " : ""}${theme ? theme.label.toUpperCase() : `TOUS LES THÈMES (${deckFor(lang).length} MOTS)`}`;
  els.pill.textContent = avail.due > 0
    ? `${plural(avail.due, "carte à réviser", "cartes à réviser")} · ${plural(avail.newAvailable, "nouveau", "nouveaux")}`
    : `À jour · ${plural(avail.newAvailable, "nouveau mot dispo.", "nouveaux mots dispo.")}`;
  els.language.textContent = LANGUAGE_META[lang].upper;
  els.counter.textContent = total === 0 ? "0 / 0" : `${Math.min(session.index + 1, total)} / ${total}`;
  els.fill.style.width = `${total === 0 ? 100 : Math.min(session.index / total, 1) * 100}%`;
  els.audioStatus.textContent = "";
  els.srsBadge.classList.remove("mastered");
  els.emptyActions.hidden = true;
  els.restartActions.hidden = true;

  if (total === 0 || finished) {
    els.audioControls.hidden = true;
    els.revealActions.hidden = true;
    els.ratingActions.hidden = true;
    els.answer.hidden = false;
    els.themeBadge.textContent = theme ? theme.shortLabel : "Tous les thèmes";
    if (total === 0) renderEmptyState(avail);
    else renderSummary(avail, practice);
    return;
  }

  const id = currentCardId();
  const card = currentCard();
  if (!card) {
    session = emptySession();
    renderCards();
    return;
  }
  const level = masteryLevel(p.srs[lang][id]);
  const cardTheme = themeById(card.theme);
  els.themeBadge.textContent = cardTheme ? cardTheme.shortLabel : "Vocabulaire";
  els.srsBadge.textContent = practice ? "Révision libre" : MASTERY_LABELS[level];
  els.srsBadge.classList.toggle("mastered", level === "mastered");
  els.prompt.textContent = card.prompt;
  els.answerWord.textContent = card.answer;
  els.example.textContent = card.example;
  els.exampleFr.textContent = card.exampleFr || "";

  const shown = session.answerVisible;
  els.answer.hidden = !shown;
  els.audioControls.hidden = !shown;
  els.revealActions.hidden = shown;
  els.ratingActions.hidden = !shown;
}

function onKeyDown(event) {
  if (activeView() !== "cards" || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target;
  const tag = target?.tagName;
  if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return;
  if (session.index >= session.queue.length) return;
  const key = (event.key || "").toLowerCase();

  if (!session.answerVisible) {
    if ((event.code === "Space" || key === "enter") && tag !== "BUTTON") {
      event.preventDefault();
      reveal();
    }
    return;
  }
  const actions = {
    1: () => gradeCurrent(GRADES.AGAIN),
    2: () => gradeCurrent(GRADES.GOOD),
    a: () => sayCard("answer", 1),
    s: () => sayCard("answer", 0.7),
    e: () => sayCard("example", 0.95)
  };
  const action = actions[key];
  if (action) {
    event.preventDefault();
    action();
  }
}

export function initCards() {
  Object.assign(els, {
    themeSelect: $("#theme-select"),
    sessionSize: $("#session-size-select"),
    newPerDay: $("#new-per-day-select"),
    pill: $("#srs-status-pill"),
    deckLabel: $("#deck-label"),
    counter: $("#card-counter"),
    fill: $("#study-progress-fill"),
    language: $("#card-language"),
    themeBadge: $("#card-theme-badge"),
    srsBadge: $("#card-srs-badge"),
    prompt: $("#card-prompt"),
    answer: $("#card-answer"),
    answerWord: $("#answer-word"),
    example: $("#answer-example"),
    exampleFr: $("#answer-example-fr"),
    audioControls: $("#audio-controls"),
    audioStatus: $("#audio-status"),
    revealActions: $("#reveal-actions"),
    ratingActions: $("#rating-actions"),
    restartActions: $("#restart-actions"),
    emptyActions: $("#empty-actions"),
    extraNewButton: $("#extra-new-button"),
    practiceButton: $("#practice-button")
  });

  els.themeSelect.addEventListener("change", () => {
    const value = els.themeSelect.value;
    commit((p) => { p.activeTheme[p.language] = value; });
    startSession({ reset: true });
  });
  els.sessionSize.addEventListener("change", () => {
    const size = Number(els.sessionSize.value);
    if (!SESSION_SIZES.includes(size)) return;
    commit((p) => { p.settings.sessionSize = size; });
    startSession({ reset: true });
  });
  els.newPerDay.addEventListener("change", () => {
    const count = Number(els.newPerDay.value);
    if (!NEW_PER_DAY_OPTIONS.includes(count)) return;
    commit((p) => { p.settings.newPerDay = count; });
    startSession({ reset: true });
  });

  $("#reveal-button").addEventListener("click", reveal);
  $("#again-button").addEventListener("click", () => gradeCurrent(GRADES.AGAIN));
  $("#known-button").addEventListener("click", () => gradeCurrent(GRADES.GOOD));
  $("#restart-button").addEventListener("click", () => startSession({ reset: true }));
  els.extraNewButton.addEventListener("click", () => startSession({ reset: true, extraNew: true }));
  els.practiceButton.addEventListener("click", () => startSession({ reset: true, mode: "practice" }));
  $("#audio-button").addEventListener("click", () => sayCard("answer", 1));
  $("#audio-slow-button").addEventListener("click", () => sayCard("answer", 0.7));
  $("#audio-example-button").addEventListener("click", () => sayCard("example", 0.95));
  document.addEventListener("keydown", onKeyDown);
}
