const data = window.LinguaData || { themes: [], decks: {}, lessons: {} };
const themes = data.themes || [];
const decks = data.decks || { en: [], it: [], es: [] };
const lessonsByLang = data.lessons || { en: [], it: [], es: [] };

const languageNames = { en: "ANGLAIS", it: "ITALIEN", es: "ESPAGNOL" };
const languageLabels = { en: "Anglais", it: "Italien", es: "Espagnol" };
const speechLanguages = { en: "en-GB", it: "it-IT", es: "es-ES" };
const greetings = { en: "Hello!", it: "Ciao!", es: "¡Hola!" };
const goalNames = {
  daily: "Parler au quotidien",
  travel: "Voyager",
  work: "Travailler dans cette langue"
};
const checkpointNames = ["describe-day", "simple-conversations", "express-thoughts"];
const languageCodes = ["en", "it", "es"];
const SRS_INTERVALS = [0, 1, 3, 7, 14, 30];
const VALID_SESSION_SIZES = [10, 15, 20];
const storageKey = "lingua-prototype-v1";

let storageMessage = "Sauvegarde automatique dans ce navigateur.";
let storageReadFailed = false;

const elements = {
  language: document.querySelector("#language-select"),
  goal: document.querySelector("#goal-select"),
  welcomeSubtitle: document.querySelector("#welcome-subtitle"),
  heroLanguage: document.querySelector("#hero-language"),
  heroSummary: document.querySelector("#hero-summary"),
  heroGreeting: document.querySelector("#hero-greeting"),
  dueSummaryTag: document.querySelector("#due-summary-tag"),
  wordsLearned: document.querySelector("#words-learned"),
  wordsUnit: document.querySelector("#words-unit"),
  wordsHint: document.querySelector("#words-hint"),
  streakDays: document.querySelector("#streak-days"),
  streakUnit: document.querySelector("#streak-unit"),
  streakHint: document.querySelector("#streak-hint"),
  lessonsCompleted: document.querySelector("#lessons-completed"),
  lessonsUnit: document.querySelector("#lessons-unit"),
  lessonsHint: document.querySelector("#lessons-hint"),
  nextCardIcon: document.querySelector("#next-card-icon"),
  nextCardKicker: document.querySelector("#next-card-kicker"),
  nextCardTitle: document.querySelector("#next-card-title"),
  nextCardDesc: document.querySelector("#next-card-desc"),
  nextCardButton: document.querySelector("#next-card-button"),
  pathGoal: document.querySelector("#path-goal"),
  pathStep2: document.querySelector("#path-step-2"),
  pathStep2Desc: document.querySelector("#path-step-2-desc"),
  pathStep2Action: document.querySelector("#path-step-2-action"),
  pathStep3: document.querySelector("#path-step-3"),
  pathWordCount: document.querySelector("#path-word-count"),
  pathWordTotal: document.querySelector("#path-word-total"),
  pathDueCount: document.querySelector("#path-due-count"),
  pathWordBar: document.querySelector("#path-word-bar"),
  pathStep4: document.querySelector("#path-step-4"),
  pathStep4Desc: document.querySelector("#path-step-4-desc"),
  pathStep4Action: document.querySelector("#path-step-4-action"),
  nextAction: document.querySelector("#next-action"),
  themeSelect: document.querySelector("#theme-select"),
  sessionSizeSelect: document.querySelector("#session-size-select"),
  srsStatusPill: document.querySelector("#srs-status-pill"),
  deckLabel: document.querySelector("#deck-label"),
  cardLanguage: document.querySelector("#card-language"),
  cardThemeBadge: document.querySelector("#card-theme-badge"),
  cardSrsBadge: document.querySelector("#card-srs-badge"),
  cardPrompt: document.querySelector("#card-prompt"),
  cardAnswer: document.querySelector("#card-answer"),
  answerWord: document.querySelector("#answer-word"),
  answerExample: document.querySelector("#answer-example"),
  answerExampleFr: document.querySelector("#answer-example-fr"),
  cardCounter: document.querySelector("#card-counter"),
  progressFill: document.querySelector("#study-progress-fill"),
  revealActions: document.querySelector("#reveal-actions"),
  ratingActions: document.querySelector("#rating-actions"),
  restartActions: document.querySelector("#restart-actions"),
  audioControls: document.querySelector("#audio-controls"),
  audioButton: document.querySelector("#audio-button"),
  audioSlowButton: document.querySelector("#audio-slow-button"),
  audioExampleButton: document.querySelector("#audio-example-button"),
  audioStatus: document.querySelector("#audio-status"),
  storageStatus: document.querySelector("#storage-status"),
  importBackup: document.querySelector("#import-backup"),
  lessonsCatalog: document.querySelector("#lessons-catalog"),
  lessonList: document.querySelector("#lesson-list"),
  lessonPlayer: document.querySelector("#lesson-player"),
  lessonBackButton: document.querySelector("#lesson-back-button"),
  lessonPlayerKicker: document.querySelector("#lesson-player-kicker"),
  lessonStepCounter: document.querySelector("#lesson-step-counter"),
  lessonProgressFill: document.querySelector("#lesson-progress-fill"),
  lessonStage: document.querySelector("#lesson-stage"),
  lessonAudioStatus: document.querySelector("#lesson-audio-status"),
  lessonPlayerFooter: document.querySelector("#lesson-player-footer"),
  lessonPrevButton: document.querySelector("#lesson-prev-button"),
  lessonNextButton: document.querySelector("#lesson-next-button")
};

function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDaysIso(iso, days) {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function isIsoDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function themeById(id) {
  return themes.find((t) => t.id === id) || null;
}

function emptyProgress() {
  return {
    language: "en",
    goal: "daily",
    learned: { en: [], it: [], es: [] },
    srs: { en: {}, it: {}, es: {} },
    completedLessons: { en: [], it: [], es: [] },
    activityDates: [],
    activeTheme: { en: "all", it: "all", es: "all" },
    sessionSize: 10,
    checkpoints: Object.fromEntries(languageCodes.map((language) => [
      language,
      Object.fromEntries(checkpointNames.map((name) => [name, null]))
    ])),
    study: Object.fromEntries(languageCodes.map((language) => [
      language,
      { queue: [], index: 0, reviewQueue: [], answerVisible: false, theme: "all" }
    ])),
    lessons: 0
  };
}

function normalizeProgress(saved) {
  const defaults = emptyProgress();
  const normalized = {
    ...defaults,
    language: decks[saved?.language]?.length ? saved.language : defaults.language,
    goal: ["daily", "travel", "work"].includes(saved?.goal) ? saved.goal : defaults.goal,
    sessionSize: VALID_SESSION_SIZES.includes(saved?.sessionSize) ? saved.sessionSize : 10,
    activityDates: Array.isArray(saved?.activityDates)
      ? [...new Set(saved.activityDates.filter(isIsoDate))].sort()
      : []
  };

  let totalLessons = 0;
  for (const language of languageCodes) {
    const deck = decks[language] || [];
    const validIndex = (index) => Number.isInteger(index) && index >= 0 && index < deck.length;

    const learned = Array.isArray(saved?.learned?.[language]) ? saved.learned[language] : [];
    normalized.learned[language] = [...new Set(learned.filter(validIndex))];

    const rawSrs = saved?.srs?.[language];
    const cleanSrs = {};
    if (rawSrs && typeof rawSrs === "object") {
      for (const [key, entry] of Object.entries(rawSrs)) {
        const idx = Number(key);
        if (!validIndex(idx) || !entry || typeof entry !== "object") continue;
        const box = Number.isInteger(entry.box) ? Math.min(Math.max(entry.box, 0), SRS_INTERVALS.length - 1) : 0;
        const nextReview = isIsoDate(entry.nextReview) ? entry.nextReview : todayIso();
        const reviews = Number.isInteger(entry.reviews) && entry.reviews >= 0 ? entry.reviews : 1;
        cleanSrs[idx] = { box, nextReview, reviews };
      }
    }
    // Backfill SRS for cards imported from v1 backups
    for (const idx of normalized.learned[language]) {
      if (!cleanSrs[idx]) {
        cleanSrs[idx] = { box: 1, nextReview: addDaysIso(todayIso(), 1), reviews: 1 };
      }
    }
    normalized.srs[language] = cleanSrs;

    const validLessonIds = new Set((lessonsByLang[language] || []).map((l) => l.id));
    const savedCompleted = Array.isArray(saved?.completedLessons?.[language])
      ? saved.completedLessons[language]
      : [];
    normalized.completedLessons[language] = [...new Set(savedCompleted.filter((id) => validLessonIds.has(id)))];
    totalLessons += normalized.completedLessons[language].length;

    const savedTheme = saved?.activeTheme?.[language];
    normalized.activeTheme[language] = savedTheme === "all" || themeById(savedTheme) ? savedTheme : "all";

    for (const name of checkpointNames) {
      const answer = saved?.checkpoints?.[language]?.[name];
      normalized.checkpoints[language][name] = ["yes", "no"].includes(answer) ? answer : null;
    }

    const study = saved?.study?.[language];
    const queue = Array.isArray(study?.queue) ? study.queue.filter(validIndex) : [];
    normalized.study[language] = {
      queue,
      index: Number.isInteger(study?.index)
        ? Math.min(Math.max(study.index, 0), queue.length)
        : 0,
      reviewQueue: Array.isArray(study?.reviewQueue) ? study.reviewQueue.filter(validIndex) : [],
      answerVisible: study?.answerVisible === true,
      theme: study?.theme === "all" || themeById(study?.theme) ? study.theme : normalized.activeTheme[language]
    };
  }

  normalized.lessons = totalLessons > 0
    ? totalLessons
    : (Number.isInteger(saved?.lessons) && saved.lessons >= 0 ? saved.lessons : 0);

  return normalized;
}

function readProgress() {
  try {
    return normalizeProgress(JSON.parse(localStorage.getItem(storageKey) || "{}"));
  } catch (error) {
    storageReadFailed = true;
    storageMessage = "La sauvegarde locale est inaccessible ; ta progression ne sera pas conservée.";
    console.warn("La progression sauvegardée n’a pas pu être lue.", error);
    return emptyProgress();
  }
}

let progress = readProgress();
let cardIndex = 0;
let reviewQueue = [];
let currentQueue = [];
let answerVisible = false;
let activeView = "dashboard";
let nextStepHandler = () => showView("cards");

// Interactive lesson player state
let activeLesson = null;
let lessonStepIndex = 0;
let stepFeedbackState = null;
let dialogueShowTranslations = false;
let builderSelected = [];
let builderPool = [];
let dialoguePlaybackToken = 0;

function saveProgress() {
  if (storageReadFailed) {
    elements.storageStatus.textContent = storageMessage;
    return false;
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
    storageMessage = "Progression sauvegardée automatiquement dans ce navigateur.";
  } catch (error) {
    storageMessage = "Échec de sauvegarde : exporte une copie avant de fermer la page.";
    console.warn("La progression n’a pas pu être sauvegardée.", error);
    elements.storageStatus.textContent = storageMessage;
    return false;
  }
  elements.storageStatus.textContent = storageMessage;
  return true;
}

function recordActivity() {
  const today = todayIso();
  if (!progress.activityDates.includes(today)) {
    progress.activityDates.push(today);
    progress.activityDates.sort();
  }
}

function computeStreak() {
  const dates = new Set(progress.activityDates);
  const today = todayIso();
  const yesterday = addDaysIso(today, -1);
  const studiedToday = dates.has(today);
  if (!studiedToday && !dates.has(yesterday)) {
    return { count: 0, studiedToday: false };
  }
  let cursor = studiedToday ? today : yesterday;
  let count = 0;
  while (dates.has(cursor)) {
    count += 1;
    cursor = addDaysIso(cursor, -1);
  }
  return { count, studiedToday };
}

function currentDeck() {
  return decks[progress.language] || [];
}

function currentLessons() {
  return lessonsByLang[progress.language] || [];
}

function currentCard() {
  return currentDeck()[currentQueue[cardIndex]];
}

function getThemeCardIndices(language, themeId) {
  const deck = decks[language] || [];
  const indices = [];
  for (let i = 0; i < deck.length; i += 1) {
    if (themeId === "all" || deck[i].theme === themeId) {
      indices.push(i);
    }
  }
  return indices;
}

function getDueCardIds(language, themeId = "all") {
  const today = todayIso();
  const srsMap = progress.srs[language] || {};
  const indices = getThemeCardIndices(language, themeId);
  return indices
    .filter((id) => srsMap[id] && srsMap[id].nextReview <= today)
    .sort((a, b) => {
      const sa = srsMap[a];
      const sb = srsMap[b];
      if (sa.nextReview !== sb.nextReview) return sa.nextReview.localeCompare(sb.nextReview);
      return sa.box - sb.box;
    });
}

function buildSessionQueue(language, themeId, size) {
  const srsMap = progress.srs[language] || {};
  const indices = getThemeCardIndices(language, themeId);
  const due = getDueCardIds(language, themeId);
  const dueSet = new Set(due);
  const unseen = indices.filter((id) => !srsMap[id]);
  const upcoming = indices
    .filter((id) => srsMap[id] && !dueSet.has(id))
    .sort((a, b) => srsMap[a].nextReview.localeCompare(srsMap[b].nextReview));

  const combined = [...due, ...unseen, ...upcoming];
  return combined.slice(0, Math.min(size, combined.length));
}

function computeLevel(language) {
  const learnedCount = progress.learned[language].length;
  const completedCount = progress.completedLessons[language].length;
  const cp = progress.checkpoints[language];
  if (learnedCount >= 300 || cp["express-thoughts"] === "yes") return "AVANCÉ";
  if (learnedCount >= 100 || completedCount >= 4 || cp["simple-conversations"] === "yes") return "INTERMÉDIAIRE";
  if (learnedCount >= 25 || completedCount >= 2 || cp["describe-day"] === "yes") return "DÉBUTANT +";
  return "DÉBUTANT";
}

function speakText(text, { rate = 1, statusEl = elements.audioStatus } = {}) {
  if (!text) return;
  if (!("speechSynthesis" in window)) {
    if (statusEl) statusEl.textContent = "La lecture audio n’est pas disponible dans ce navigateur.";
    return;
  }
  window.speechSynthesis.cancel();
  const langCode = speechLanguages[progress.language];
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langCode;
  utterance.rate = rate;

  const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
  const exactVoice = voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase())
    || voices.find((v) => v.lang.toLowerCase().startsWith(progress.language));
  if (exactVoice) utterance.voice = exactVoice;

  utterance.onerror = () => {
    if (statusEl) statusEl.textContent = "La prononciation audio n’a pas pu être lue.";
  };
  window.speechSynthesis.speak(utterance);
  if (statusEl) {
    statusEl.textContent = rate < 1 ? "Écoute lente en cours…" : "Écoute la prononciation.";
  }
}

function getNextRecommendation(language) {
  const due = getDueCardIds(language, "all");
  const lessons = lessonsByLang[language] || [];
  const completed = new Set(progress.completedLessons[language]);

  if (due.length > 0) {
    return {
      icon: "▤",
      kicker: `RÉPÉTITION ESPACÉE · ${due.length} ${due.length > 1 ? "MOTS" : "MOT"}`,
      title: `Réviser ${due.length} ${due.length > 1 ? "mots dus" : "mot dû"} aujourd’hui`,
      desc: "Consolide ta mémoire au bon moment pour ancrer le vocabulaire durablement.",
      cta: "Réviser maintenant",
      action: () => {
        progress.activeTheme[language] = "all";
        saveProgress();
        showView("cards");
        startSession(true);
      }
    };
  }

  // Prioritize uncompleted lesson matching user's goal, otherwise first uncompleted lesson
  const uncompleted = lessons.filter((l) => !completed.has(l.id));
  const goalLesson = uncompleted.find((l) => l.goal === progress.goal) || uncompleted[0];
  if (goalLesson) {
    return {
      icon: "✎",
      kicker: `LEÇON ${goalLesson.number} · ${goalLesson.kicker.split("·").pop().trim()}`,
      title: goalLesson.title,
      desc: goalLesson.summary,
      cta: "Commencer la leçon",
      action: () => openLesson(goalLesson.id)
    };
  }

  // All lessons completed: pick least-learned theme
  let targetTheme = themes[0];
  let minLearned = Infinity;
  const learnedSet = new Set(progress.learned[language]);
  for (const t of themes) {
    const ids = getThemeCardIndices(language, t.id);
    const count = ids.filter((id) => learnedSet.has(id)).length;
    if (count < minLearned) {
      minLearned = count;
      targetTheme = t;
    }
  }
  return {
    icon: "✦",
    kicker: `VOCABULAIRE · ${targetTheme.shortLabel.toUpperCase()}`,
    title: `Explorer « ${targetTheme.label} »`,
    desc: `${minLearned} / 50 mots appris dans ce thème. Lance une courte série de ${progress.sessionSize} cartes.`,
    cta: "Découvrir ce thème",
    action: () => {
      progress.activeTheme[language] = targetTheme.id;
      saveProgress();
      showView("cards");
      startSession(true);
    }
  };
}

function populateThemeSelect() {
  const lang = progress.language;
  const learnedSet = new Set(progress.learned[lang]);
  const totalDue = getDueCardIds(lang, "all").length;
  const deckSize = currentDeck().length;

  elements.themeSelect.innerHTML = "";
  const allOpt = document.createElement("option");
  allOpt.value = "all";
  allOpt.textContent = `Tous les thèmes (${learnedSet.size}/${deckSize} appris${totalDue ? ` · ${totalDue} à revoir` : ""})`;
  elements.themeSelect.append(allOpt);

  for (const theme of themes) {
    const ids = getThemeCardIndices(lang, theme.id);
    const learnedCount = ids.filter((id) => learnedSet.has(id)).length;
    const dueCount = getDueCardIds(lang, theme.id).length;
    const opt = document.createElement("option");
    opt.value = theme.id;
    opt.textContent = `${theme.label} (${learnedCount}/${ids.length}${dueCount ? ` · ${dueCount} dûs` : ""})`;
    elements.themeSelect.append(opt);
  }

  elements.themeSelect.value = progress.activeTheme[lang] || "all";
  elements.sessionSizeSelect.value = String(progress.sessionSize);
}

function updateDashboard() {
  const lang = progress.language;
  const deck = currentDeck();
  const learnedCount = progress.learned[lang].length;
  const lessons = currentLessons();
  const completedLessons = progress.completedLessons[lang];
  const dueCount = getDueCardIds(lang, "all").length;
  const streak = computeStreak();
  const level = computeLevel(lang);

  elements.heroLanguage.textContent = `${languageNames[lang]} · ${level}`;
  elements.heroGreeting.textContent = greetings[lang];
  elements.heroSummary.textContent = dueCount > 0
    ? `${dueCount} ${dueCount > 1 ? "mots t’attendent" : "mot t’attend"} en révision espacée aujourd’hui.`
    : `Explore les ${deck.length} mots essentiels et les ${lessons.length} leçons interactives.`;
  elements.welcomeSubtitle.textContent = streak.studiedToday
    ? "Tu as déjà pratiqué aujourd’hui — continue si tu en as envie !"
    : "Prêt à faire un petit pas aujourd’hui ?";

  elements.dueSummaryTag.textContent = dueCount > 0
    ? `${dueCount} à réviser aujourd’hui`
    : "À jour aujourd’hui";

  elements.wordsLearned.textContent = String(learnedCount);
  elements.wordsUnit.textContent = ` / ${deck.length}`;
  const pct = deck.length ? Math.round((learnedCount / deck.length) * 100) : 0;
  elements.wordsHint.textContent = learnedCount === 0
    ? "Commence ta première série de 10 mots"
    : `${pct} % du catalogue des ${deck.length} mots`;

  elements.streakDays.textContent = String(streak.count);
  elements.streakUnit.textContent = streak.count > 1 ? " jours" : " jour";
  if (streak.count === 0) {
    elements.streakHint.textContent = "Révise aujourd’hui pour lancer ta série";
  } else if (streak.studiedToday) {
    elements.streakHint.textContent = "Série active aujourd’hui !";
  } else {
    elements.streakHint.textContent = "Révise aujourd’hui pour maintenir ta série";
  }

  elements.lessonsCompleted.textContent = String(completedLessons.length);
  elements.lessonsUnit.textContent = ` / ${lessons.length}`;
  if (completedLessons.length === 0) {
    elements.lessonsHint.textContent = "La première t’attend";
  } else if (completedLessons.length >= lessons.length) {
    elements.lessonsHint.textContent = "Toutes les leçons terminées !";
  } else {
    elements.lessonsHint.textContent = `${lessons.length - completedLessons.length} encore à découvrir`;
  }

  elements.storageStatus.textContent = storageMessage;

  // Next recommendation card
  const rec = getNextRecommendation(lang);
  elements.nextCardIcon.textContent = rec.icon;
  elements.nextCardKicker.textContent = rec.kicker;
  elements.nextCardTitle.textContent = rec.title;
  elements.nextCardDesc.textContent = rec.desc;
  elements.nextCardButton.innerHTML = `${rec.cta} <span aria-hidden="true">→</span>`;
  nextStepHandler = rec.action;

  // Path overview steps
  elements.pathGoal.textContent = `${languageLabels[lang]} · ${goalNames[progress.goal]}`;

  const soundsDone = completedLessons.includes("sounds");
  elements.pathStep2.classList.toggle("completed", soundsDone);
  elements.pathStep2Desc.textContent = soundsDone
    ? "Leçon sur les sons et la prononciation validée."
    : "Écoute, prononciation et repères clés de la langue.";
  elements.pathStep2Action.innerHTML = soundsDone
    ? 'Terminé ✓ · Revoir <span aria-hidden="true">→</span>'
    : 'Lancer la leçon <span aria-hidden="true">→</span>';

  elements.pathWordCount.textContent = String(learnedCount);
  elements.pathWordTotal.textContent = String(deck.length);
  elements.pathDueCount.textContent = String(dueCount);
  elements.pathWordBar.style.width = `${Math.min((learnedCount / Math.max(deck.length, 1)) * 100, 100)}%`;
  elements.pathStep3.classList.toggle("completed", learnedCount >= deck.length && deck.length > 0);

  const sentencesDone = completedLessons.includes("sentences");
  elements.pathStep4.classList.toggle("completed", sentencesDone);
  elements.pathStep4Desc.textContent = sentencesDone
    ? "Bases de construction de phrases validées."
    : "Assembler le vocabulaire pour parler de soi et de son quotidien.";
  elements.pathStep4Action.innerHTML = sentencesDone
    ? 'Terminé ✓ · Revoir <span aria-hidden="true">→</span>'
    : 'Lancer la leçon <span aria-hidden="true">→</span>';

  updateCheckpointView();
  populateThemeSelect();
  renderLessonList();
}

function updateCheckpointView() {
  const answers = progress.checkpoints[progress.language];
  const messages = {
    "describe-day": {
      yes: "Prochaine étape : commence à écouter du contenu compréhensible dans cette langue.",
      no: "Prochaine étape : revois la construction de phrases simples et le vocabulaire de base."
    },
    "simple-conversations": {
      yes: "Prochaine étape : entraîne-toi à participer à des conversations spontanées.",
      no: "Prochaine étape : écoute des contenus plus variés, adaptés à ton niveau."
    },
    "express-thoughts": {
      yes: "Tu peux passer à l’immersion et choisir un thème de spécialisation.",
      no: "Note les expressions manquantes, puis révise-les et pratique-les en contexte."
    }
  };
  let recommendation = "Commence par les sons, puis entraîne-toi à construire des phrases simples.";
  for (const checkpoint of checkpointNames) {
    const answer = answers[checkpoint];
    const result = document.querySelector(`#${checkpoint}-result`);
    result.textContent = answer ? messages[checkpoint][answer] : "";
    document.querySelectorAll(`[data-checkpoint="${checkpoint}"]`).forEach((button) => {
      const selected = button.dataset.answer === answer;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    if (answer) recommendation = messages[checkpoint][answer];
  }
  elements.nextAction.textContent = recommendation;
}

function srsLabelForCard(language, cardId) {
  const entry = progress.srs[language]?.[cardId];
  if (!entry) return { text: "Nouveau", mastered: false };
  if (entry.box >= 4) return { text: `Maîtrisé · boîte ${entry.box}`, mastered: true };
  if (entry.box === 0) return { text: "À consolider", mastered: false };
  return { text: `Révision · boîte ${entry.box}`, mastered: false };
}

function renderCard() {
  const lang = progress.language;
  const activeTheme = progress.activeTheme[lang] || "all";
  const themeObj = themeById(activeTheme);
  const dueInScope = getDueCardIds(lang, activeTheme).length;
  const totalInSession = currentQueue.length;
  const isComplete = cardIndex >= totalInSession;

  elements.deckLabel.textContent = themeObj ? themeObj.label.toUpperCase() : "TOUS LES THÈMES (500 MOTS)";
  elements.srsStatusPill.textContent = dueInScope > 0
    ? `${dueInScope} ${dueInScope > 1 ? "cartes à réviser" : "carte à réviser"} aujourd’hui`
    : "Aucune carte en retard";
  elements.cardLanguage.textContent = languageNames[lang];
  elements.cardCounter.textContent = totalInSession === 0
    ? "0 / 0"
    : isComplete
      ? `${totalInSession} / ${totalInSession}`
      : `${cardIndex + 1} / ${totalInSession}`;
  elements.progressFill.style.width = totalInSession === 0
    ? "100%"
    : `${Math.min(cardIndex / totalInSession, 1) * 100}%`;
  elements.audioStatus.textContent = "";

  if (isComplete) {
    elements.cardThemeBadge.textContent = themeObj ? themeObj.shortLabel : "Session terminée";
    elements.cardSrsBadge.textContent = "Bravo ✦";
    elements.cardSrsBadge.classList.add("mastered");
    elements.cardPrompt.textContent = "Belle session !";
    elements.cardAnswer.hidden = false;
    elements.answerWord.textContent = "Chaque révision compte.";
    elements.answerExample.textContent = dueInScope > 0
      ? `Il reste encore ${dueInScope} carte(s) à réviser dans cette sélection.`
      : "Tes prochaines révisions sont programmées automatiquement.";
    elements.answerExampleFr.textContent = "";
    elements.audioControls.hidden = true;
    elements.revealActions.hidden = true;
    elements.ratingActions.hidden = true;
    elements.restartActions.hidden = false;
    return;
  }

  const cardId = currentQueue[cardIndex];
  const card = currentCard();
  const cardTheme = themeById(card.theme);
  const srsInfo = srsLabelForCard(lang, cardId);

  elements.cardThemeBadge.textContent = cardTheme ? cardTheme.shortLabel : "Vocabulaire";
  elements.cardSrsBadge.textContent = srsInfo.text;
  elements.cardSrsBadge.classList.toggle("mastered", srsInfo.mastered);
  elements.cardPrompt.textContent = card.prompt;
  elements.answerWord.textContent = card.answer;
  elements.answerExample.textContent = card.example;
  elements.answerExampleFr.textContent = card.exampleFr || "";
  elements.cardAnswer.hidden = !answerVisible;
  elements.audioControls.hidden = !answerVisible;
  elements.revealActions.hidden = answerVisible;
  elements.ratingActions.hidden = !answerVisible;
  elements.restartActions.hidden = true;
}

function saveStudyState() {
  progress.study[progress.language] = {
    queue: currentQueue,
    index: cardIndex,
    reviewQueue,
    answerVisible,
    theme: progress.activeTheme[progress.language] || "all"
  };
  saveProgress();
}

function startSession(reset = false) {
  const lang = progress.language;
  const activeTheme = progress.activeTheme[lang] || "all";
  const savedStudy = progress.study[lang];
  const canResume = !reset
    && savedStudy.queue.length > 0
    && savedStudy.theme === activeTheme
    && savedStudy.index < savedStudy.queue.length;

  if (canResume) {
    currentQueue = [...savedStudy.queue];
    reviewQueue = [...savedStudy.reviewQueue];
    cardIndex = Math.min(savedStudy.index, currentQueue.length);
    answerVisible = savedStudy.answerVisible && cardIndex < currentQueue.length;
  } else {
    currentQueue = buildSessionQueue(lang, activeTheme, progress.sessionSize);
    reviewQueue = [];
    cardIndex = 0;
    answerVisible = false;
  }
  saveStudyState();
  renderCard();
}

function rateCard(known) {
  if (cardIndex >= currentQueue.length) return;
  const lang = progress.language;
  const cardId = currentQueue[cardIndex];
  const today = todayIso();
  const currentSrs = progress.srs[lang][cardId] || { box: 0, nextReview: today, reviews: 0 };

  if (known) {
    const nextBox = Math.min(currentSrs.box + 1, SRS_INTERVALS.length - 1);
    progress.srs[lang][cardId] = {
      box: nextBox,
      nextReview: addDaysIso(today, SRS_INTERVALS[nextBox]),
      reviews: currentSrs.reviews + 1
    };
    if (!progress.learned[lang].includes(cardId)) {
      progress.learned[lang].push(cardId);
    }
  } else {
    progress.srs[lang][cardId] = {
      box: 0,
      nextReview: today,
      reviews: currentSrs.reviews + 1
    };
    if (!reviewQueue.includes(cardId)) {
      reviewQueue.push(cardId);
    }
  }

  recordActivity();
  advanceCard();
  updateDashboard();
}

function advanceCard() {
  cardIndex += 1;
  if (cardIndex >= currentQueue.length && reviewQueue.length > 0) {
    currentQueue = reviewQueue;
    reviewQueue = [];
    cardIndex = 0;
  }
  answerVisible = false;
  saveStudyState();
  renderCard();
}

/* Interactive Lessons Engine */
function renderLessonList() {
  const lang = progress.language;
  const lessons = currentLessons();
  const completed = new Set(progress.completedLessons[lang]);
  elements.lessonList.innerHTML = "";

  for (const lesson of lessons) {
    const isDone = completed.has(lesson.id);
    const isGoalMatch = lesson.goal === progress.goal;

    const article = document.createElement("article");
    article.className = `lesson-card${isDone ? " completed" : ""}`;

    const num = document.createElement("div");
    num.className = "lesson-number";
    num.textContent = isDone ? "✓" : lesson.number;

    const details = document.createElement("div");
    details.className = "lesson-details";

    const kicker = document.createElement("p");
    kicker.className = "card-kicker";
    kicker.textContent = lesson.kicker;

    const h2 = document.createElement("h2");
    h2.textContent = lesson.title;

    const summary = document.createElement("p");
    summary.textContent = lesson.summary;

    const tags = document.createElement("div");
    tags.className = "lesson-tags";
    if (isDone) {
      const doneTag = document.createElement("span");
      doneTag.className = "tag-done";
      doneTag.textContent = "Terminée ✓";
      tags.append(doneTag);
    } else if (isGoalMatch) {
      const goalTag = document.createElement("span");
      goalTag.className = "tag-goal";
      goalTag.textContent = "Adaptée à ton objectif";
      tags.append(goalTag);
    }
    for (const tagText of lesson.tags) {
      const tag = document.createElement("span");
      tag.textContent = tagText;
      tags.append(tag);
    }

    details.append(kicker, h2, summary, tags);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `button ${isDone ? "button-outline" : "button-dark"} lesson-start`;
    btn.innerHTML = isDone
      ? 'Revoir <span aria-hidden="true">→</span>'
      : 'Commencer <span aria-hidden="true">→</span>';
    btn.addEventListener("click", () => openLesson(lesson.id));

    article.append(num, details, btn);
    elements.lessonList.append(article);
  }
}

function deterministicShuffle(items, seedText) {
  const arr = items.map((text, idx) => ({ text, id: idx }));
  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = ((hash << 5) - hash + seedText.charCodeAt(i)) | 0;
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    hash = (Math.imul(hash, 1664525) + 1013904223) | 0;
    const j = Math.abs(hash) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function openLesson(lessonId) {
  const lesson = currentLessons().find((l) => l.id === lessonId);
  if (!lesson) return;
  showView("lessons");
  activeLesson = lesson;
  lessonStepIndex = 0;
  stepFeedbackState = null;
  dialogueShowTranslations = false;
  dialoguePlaybackToken += 1;
  elements.lessonsCatalog.hidden = true;
  elements.lessonPlayer.hidden = false;
  renderLessonStep();
}

function closeLessonPlayer() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  dialoguePlaybackToken += 1;
  activeLesson = null;
  elements.lessonPlayer.hidden = true;
  elements.lessonsCatalog.hidden = false;
  elements.lessonAudioStatus.textContent = "";
}

function completeLesson(lessonId) {
  const lang = progress.language;
  if (!progress.completedLessons[lang].includes(lessonId)) {
    progress.completedLessons[lang].push(lessonId);
  }
  progress.lessons = languageCodes.reduce(
    (sum, code) => sum + progress.completedLessons[code].length,
    0
  );
  recordActivity();
  saveProgress();
  updateDashboard();
}

function playDialogueSequence(lines) {
  if (!("speechSynthesis" in window)) {
    elements.lessonAudioStatus.textContent = "La lecture audio n’est pas disponible dans ce navigateur.";
    return;
  }
  dialoguePlaybackToken += 1;
  const token = dialoguePlaybackToken;
  window.speechSynthesis.cancel();
  let idx = 0;

  const speakNext = () => {
    if (token !== dialoguePlaybackToken || idx >= lines.length) {
      if (token === dialoguePlaybackToken) {
        elements.lessonAudioStatus.textContent = "Fin du dialogue.";
      }
      return;
    }
    const line = lines[idx];
    elements.lessonAudioStatus.textContent = `${line.speaker} parle…`;
    const u = new SpeechSynthesisUtterance(line.text);
    u.lang = speechLanguages[progress.language];
    u.rate = 0.95;
    u.onend = () => {
      idx += 1;
      window.setTimeout(speakNext, 350);
    };
    u.onerror = () => {
      elements.lessonAudioStatus.textContent = "La prononciation audio n’a pas pu être lue.";
    };
    window.speechSynthesis.speak(u);
  };
  speakNext();
}

function renderLessonStep() {
  if (!activeLesson) return;
  const totalSteps = activeLesson.steps.length;
  const isCompleteScreen = lessonStepIndex >= totalSteps;

  elements.lessonPlayerKicker.textContent = `LEÇON ${activeLesson.number} · ${activeLesson.title.toUpperCase()}`;
  elements.lessonStepCounter.textContent = isCompleteScreen
    ? "Terminée"
    : `${lessonStepIndex + 1} / ${totalSteps}`;
  elements.lessonProgressFill.style.width = `${Math.min(lessonStepIndex / totalSteps, 1) * 100}%`;
  elements.lessonAudioStatus.textContent = "";
  elements.lessonStage.innerHTML = "";

  if (isCompleteScreen) {
    completeLesson(activeLesson.id);
    elements.lessonPlayerFooter.hidden = true;

    const box = document.createElement("div");
    box.className = "lesson-complete-box";

    const badge = document.createElement("div");
    badge.className = "lesson-complete-badge";
    badge.setAttribute("aria-hidden", "true");
    badge.textContent = "✓";

    const kicker = document.createElement("p");
    kicker.className = "eyebrow";
    kicker.textContent = "LEÇON VALIDÉE";

    const h2 = document.createElement("h2");
    h2.textContent = `Bravo pour « ${activeLesson.title} » !`;

    const p = document.createElement("p");
    p.className = "lesson-stage-intro";
    p.textContent = "Ta progression et ton parcours ont été mis à jour. Continue à ton rythme.";

    const actions = document.createElement("div");
    actions.className = "choice-row";
    actions.style.justifyContent = "center";

    const lessons = currentLessons();
    const currentIdx = lessons.findIndex((l) => l.id === activeLesson.id);
    const nextLesson = lessons[currentIdx + 1];

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "button button-outline";
    backBtn.textContent = "Toutes les leçons";
    backBtn.addEventListener("click", closeLessonPlayer);
    actions.append(backBtn);

    if (nextLesson) {
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "button button-dark";
      nextBtn.innerHTML = `Leçon suivante : ${nextLesson.number} <span aria-hidden="true">→</span>`;
      nextBtn.addEventListener("click", () => openLesson(nextLesson.id));
      actions.append(nextBtn);
    } else {
      const cardsBtn = document.createElement("button");
      cardsBtn.type = "button";
      cardsBtn.className = "button button-dark";
      cardsBtn.innerHTML = 'Réviser les flashcards <span aria-hidden="true">→</span>';
      cardsBtn.addEventListener("click", () => {
        closeLessonPlayer();
        showView("cards");
      });
      actions.append(cardsBtn);
    }

    box.append(badge, kicker, h2, p, actions);
    elements.lessonStage.append(box);
    return;
  }

  elements.lessonPlayerFooter.hidden = false;
  elements.lessonPrevButton.disabled = lessonStepIndex === 0;
  const step = activeLesson.steps[lessonStepIndex];

  if (step.type === "intro") {
    elements.lessonNextButton.disabled = false;
    elements.lessonNextButton.innerHTML = lessonStepIndex === totalSteps - 1
      ? 'Terminer la leçon <span aria-hidden="true">✓</span>'
      : 'Continuer <span aria-hidden="true">→</span>';
    renderIntroStep(step);
  } else if (step.type === "dialogue") {
    elements.lessonNextButton.disabled = false;
    elements.lessonNextButton.innerHTML = 'Passer aux questions <span aria-hidden="true">→</span>';
    renderDialogueStep(step);
  } else if (step.type === "quiz") {
    stepFeedbackState = null;
    elements.lessonNextButton.disabled = true;
    elements.lessonNextButton.innerHTML = lessonStepIndex === totalSteps - 1
      ? 'Terminer la leçon <span aria-hidden="true">✓</span>'
      : 'Continuer <span aria-hidden="true">→</span>';
    renderQuizStep(step);
  } else if (step.type === "builder") {
    stepFeedbackState = null;
    builderSelected = [];
    builderPool = deterministicShuffle(
      [...step.tokens, ...(step.distractors || [])],
      `${progress.language}:${activeLesson.id}:${lessonStepIndex}`
    );
    elements.lessonNextButton.disabled = true;
    elements.lessonNextButton.innerHTML = lessonStepIndex === totalSteps - 1
      ? 'Terminer la leçon <span aria-hidden="true">✓</span>'
      : 'Continuer <span aria-hidden="true">→</span>';
    renderBuilderStep(step);
  }
}

function renderIntroStep(step) {
  const kicker = document.createElement("p");
  kicker.className = "eyebrow";
  kicker.textContent = "COMPRENDRE";

  const h2 = document.createElement("h2");
  h2.textContent = step.title;

  const body = document.createElement("p");
  body.className = "lesson-stage-intro";
  body.textContent = step.body;

  const list = document.createElement("div");
  list.className = "intro-items";

  for (const item of step.items) {
    const card = document.createElement("div");
    card.className = "intro-item";

    const head = document.createElement("div");
    head.className = "intro-item-head";

    const term = document.createElement("span");
    term.className = "intro-term";
    term.textContent = item.term;

    const phonetic = document.createElement("span");
    phonetic.className = "intro-phonetic";
    phonetic.textContent = item.phonetic;

    head.append(term, phonetic);

    const meaning = document.createElement("p");
    meaning.className = "intro-meaning";
    meaning.textContent = item.meaning;

    const exRow = document.createElement("div");
    exRow.className = "intro-example-row";

    const exWrap = document.createElement("div");
    const ex = document.createElement("p");
    ex.className = "intro-example";
    ex.textContent = item.example;
    const exFr = document.createElement("p");
    exFr.className = "intro-example-fr";
    exFr.textContent = item.exampleFr;
    exWrap.append(ex, exFr);

    const audioGroup = document.createElement("div");
    audioGroup.className = "mini-audio-group";

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "audio-button";
    playBtn.textContent = "🔊 Écouter";
    playBtn.addEventListener("click", () => speakText(item.example, { rate: 1, statusEl: elements.lessonAudioStatus }));

    const slowBtn = document.createElement("button");
    slowBtn.type = "button";
    slowBtn.className = "audio-button";
    slowBtn.textContent = "🐢 Lent";
    slowBtn.addEventListener("click", () => speakText(item.example, { rate: 0.72, statusEl: elements.lessonAudioStatus }));

    audioGroup.append(playBtn, slowBtn);
    exRow.append(exWrap, audioGroup);
    card.append(head, meaning, exRow);
    list.append(card);
  }

  elements.lessonStage.append(kicker, h2, body, list);
}

function renderDialogueStep(step) {
  const kicker = document.createElement("p");
  kicker.className = "eyebrow";
  kicker.textContent = "ÉCOUTE GUIDÉE";

  const h2 = document.createElement("h2");
  h2.textContent = step.title;

  const body = document.createElement("p");
  body.className = "lesson-stage-intro";
  body.textContent = step.context;

  const toolbar = document.createElement("div");
  toolbar.className = "dialogue-toolbar";

  const playAllBtn = document.createElement("button");
  playAllBtn.type = "button";
  playAllBtn.className = "button button-dark";
  playAllBtn.textContent = "🔊 Écouter tout le dialogue";
  playAllBtn.addEventListener("click", () => playDialogueSequence(step.lines));

  const toggleTransBtn = document.createElement("button");
  toggleTransBtn.type = "button";
  toggleTransBtn.className = "button button-outline";
  toggleTransBtn.textContent = dialogueShowTranslations ? "Masquer les traductions" : "Afficher les traductions";

  toolbar.append(playAllBtn, toggleTransBtn);

  const linesWrap = document.createElement("div");
  linesWrap.className = "dialogue-lines";

  const translationEls = [];
  for (const line of step.lines) {
    const row = document.createElement("div");
    row.className = "dialogue-line";

    const content = document.createElement("div");
    const speaker = document.createElement("p");
    speaker.className = "dialogue-speaker";
    speaker.textContent = line.speaker;

    const text = document.createElement("p");
    text.className = "dialogue-text";
    text.textContent = line.text;

    const trans = document.createElement("p");
    trans.className = "dialogue-translation";
    trans.textContent = line.translation;
    trans.hidden = !dialogueShowTranslations;
    translationEls.push(trans);

    content.append(speaker, text, trans);

    const audioGroup = document.createElement("div");
    audioGroup.className = "mini-audio-group";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "audio-button";
    btn.textContent = "🔊";
    btn.setAttribute("aria-label", `Écouter la réplique de ${line.speaker}`);
    btn.addEventListener("click", () => {
      dialoguePlaybackToken += 1;
      speakText(line.text, { rate: 1, statusEl: elements.lessonAudioStatus });
    });

    const slowBtn = document.createElement("button");
    slowBtn.type = "button";
    slowBtn.className = "audio-button";
    slowBtn.textContent = "🐢";
    slowBtn.setAttribute("aria-label", `Écouter lentement la réplique de ${line.speaker}`);
    slowBtn.addEventListener("click", () => {
      dialoguePlaybackToken += 1;
      speakText(line.text, { rate: 0.72, statusEl: elements.lessonAudioStatus });
    });

    audioGroup.append(btn, slowBtn);
    row.append(content, audioGroup);
    linesWrap.append(row);
  }

  toggleTransBtn.addEventListener("click", () => {
    dialogueShowTranslations = !dialogueShowTranslations;
    toggleTransBtn.textContent = dialogueShowTranslations ? "Masquer les traductions" : "Afficher les traductions";
    translationEls.forEach((el) => { el.hidden = !dialogueShowTranslations; });
  });

  elements.lessonStage.append(kicker, h2, body, toolbar, linesWrap);
}

function renderQuizStep(step) {
  const kicker = document.createElement("p");
  kicker.className = "eyebrow";
  kicker.textContent = "MISE EN PRATIQUE";

  const h2 = document.createElement("h2");
  h2.textContent = step.prompt;

  elements.lessonStage.append(kicker, h2);

  if (step.audioText) {
    const audioRow = document.createElement("div");
    audioRow.className = "quiz-audio-row";

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "audio-button";
    playBtn.textContent = "🔊 Écouter l’extrait";
    playBtn.addEventListener("click", () => speakText(step.audioText, { rate: 1, statusEl: elements.lessonAudioStatus }));

    const slowBtn = document.createElement("button");
    slowBtn.type = "button";
    slowBtn.className = "audio-button";
    slowBtn.textContent = "🐢 Écouter lentement";
    slowBtn.addEventListener("click", () => speakText(step.audioText, { rate: 0.72, statusEl: elements.lessonAudioStatus }));

    audioRow.append(playBtn, slowBtn);
    elements.lessonStage.append(audioRow);
  }

  const optionsWrap = document.createElement("div");
  optionsWrap.className = "quiz-options";

  const feedback = document.createElement("div");
  feedback.className = "exercise-feedback";
  feedback.hidden = true;
  feedback.setAttribute("aria-live", "polite");

  const buttons = step.options.map((optText, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-option";
    btn.textContent = optText;
    btn.addEventListener("click", () => {
      if (stepFeedbackState === "ok") return;
      if (idx === step.answer) {
        stepFeedbackState = "ok";
        buttons.forEach((b, bIdx) => {
          b.disabled = true;
          b.classList.remove("wrong");
          if (bIdx === idx) b.classList.add("correct");
        });
        feedback.hidden = false;
        feedback.className = "exercise-feedback ok";
        feedback.textContent = `Bien vu ! ${step.explanation}`;
        elements.lessonNextButton.disabled = false;
      } else {
        btn.classList.add("wrong");
        feedback.hidden = false;
        feedback.className = "exercise-feedback hint";
        feedback.textContent = "Pas tout à fait — essaie une autre proposition !";
      }
    });
    optionsWrap.append(btn);
    return btn;
  });

  elements.lessonStage.append(optionsWrap, feedback);
}

function renderBuilderStep(step) {
  elements.lessonStage.innerHTML = "";

  const kicker = document.createElement("p");
  kicker.className = "eyebrow";
  kicker.textContent = "CONSTRUIRE UNE PHRASE";

  const h2 = document.createElement("h2");
  h2.textContent = step.prompt;

  const target = document.createElement("div");
  target.className = "builder-target";
  target.textContent = `« ${step.french} »`;

  const zone = document.createElement("div");
  zone.className = "builder-zone";
  zone.setAttribute("aria-label", "Phrase construite");

  const bank = document.createElement("div");
  bank.className = "builder-bank";

  const actions = document.createElement("div");
  actions.className = "builder-actions";

  const checkBtn = document.createElement("button");
  checkBtn.type = "button";
  checkBtn.className = "button button-dark";
  checkBtn.textContent = "Vérifier ma phrase";

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.className = "button button-outline";
  clearBtn.textContent = "Effacer";

  const feedback = document.createElement("div");
  feedback.className = "exercise-feedback";
  feedback.hidden = true;
  feedback.setAttribute("aria-live", "polite");

  const redrawChips = () => {
    zone.innerHTML = "";
    if (builderSelected.length === 0) {
      const placeholder = document.createElement("span");
      placeholder.className = "builder-placeholder";
      placeholder.textContent = "Clique sur les mots ci-dessous pour former la phrase…";
      zone.append(placeholder);
    } else {
      builderSelected.forEach((poolItem, pos) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "word-chip word-chip-selected";
        chip.textContent = poolItem.text;
        chip.disabled = stepFeedbackState === "ok";
        chip.addEventListener("click", () => {
          builderSelected.splice(pos, 1);
          redrawChips();
        });
        zone.append(chip);
      });
    }

    bank.innerHTML = "";
    const usedIds = new Set(builderSelected.map((item) => item.id));
    builderPool.forEach((poolItem) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "word-chip";
      chip.textContent = poolItem.text;
      chip.disabled = usedIds.has(poolItem.id) || stepFeedbackState === "ok";
      chip.addEventListener("click", () => {
        builderSelected.push(poolItem);
        redrawChips();
      });
      bank.append(chip);
    });

    checkBtn.disabled = builderSelected.length === 0 || stepFeedbackState === "ok";
    clearBtn.disabled = builderSelected.length === 0 || stepFeedbackState === "ok";
  };

  clearBtn.addEventListener("click", () => {
    builderSelected = [];
    feedback.hidden = true;
    redrawChips();
  });

  checkBtn.addEventListener("click", () => {
    const attempt = builderSelected.map((item) => item.text).join(" ");
    const expected = step.tokens.join(" ");
    if (attempt === expected) {
      stepFeedbackState = "ok";
      feedback.hidden = false;
      feedback.className = "exercise-feedback ok";
      feedback.textContent = `Parfait : « ${expected} » — ${step.explanation}`;
      elements.lessonNextButton.disabled = false;
      redrawChips();

      const listenBtn = document.createElement("button");
      listenBtn.type = "button";
      listenBtn.className = "audio-button";
      listenBtn.textContent = "🔊 Écouter la phrase";
      listenBtn.addEventListener("click", () => speakText(expected, { rate: 1, statusEl: elements.lessonAudioStatus }));
      actions.append(listenBtn);
    } else {
      feedback.hidden = false;
      feedback.className = "exercise-feedback hint";
      feedback.textContent = "Presque ! Vérifie l’ordre des mots ou les mots superflus, puis réessaie.";
    }
  });

  actions.append(checkBtn, clearBtn);
  elements.lessonStage.append(kicker, h2, target, zone, bank, actions, feedback);
  redrawChips();
}

function showView(name) {
  if (activeView === "lessons" && name !== "lessons" && activeLesson) {
    closeLessonPlayer();
  }
  activeView = name;
  document.querySelectorAll(".view").forEach((view) => {
    const selected = view.id === `view-${name}`;
    view.classList.toggle("active", selected);
    view.hidden = !selected;
  });
  document.querySelectorAll("[data-nav]").forEach((button) => {
    if (button.classList.contains("nav-item")) {
      button.classList.toggle("active", button.dataset.nav === name);
      if (button.dataset.nav === name) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
  });
  if (name === "cards") startSession();
  if (name === "lessons" && !activeLesson) renderLessonList();
  document.querySelector("#main-content").focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* Event listeners */
document.querySelectorAll("[data-nav]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    showView(button.dataset.nav);
  });
});

document.querySelectorAll("[data-open-lesson]").forEach((button) => {
  button.addEventListener("click", () => {
    openLesson(button.dataset.openLesson);
  });
});

elements.nextCardButton.addEventListener("click", () => nextStepHandler());

elements.language.value = progress.language;
elements.goal.value = progress.goal;

elements.language.addEventListener("change", () => {
  if (activeLesson) closeLessonPlayer();
  progress.language = elements.language.value;
  saveProgress();
  updateDashboard();
  startSession();
});

elements.goal.addEventListener("change", () => {
  progress.goal = elements.goal.value;
  saveProgress();
  updateDashboard();
});

elements.themeSelect.addEventListener("change", () => {
  progress.activeTheme[progress.language] = elements.themeSelect.value;
  saveProgress();
  startSession(true);
});

elements.sessionSizeSelect.addEventListener("change", () => {
  const size = Number(elements.sessionSizeSelect.value);
  if (VALID_SESSION_SIZES.includes(size)) {
    progress.sessionSize = size;
    saveProgress();
    startSession(true);
  }
});

document.querySelectorAll(".checkpoint-choice").forEach((button) => {
  button.addEventListener("click", () => {
    progress.checkpoints[progress.language][button.dataset.checkpoint] = button.dataset.answer;
    saveProgress();
    updateDashboard();
  });
});

document.querySelector("#reveal-button").addEventListener("click", () => {
  answerVisible = true;
  saveStudyState();
  renderCard();
});

document.querySelector("#again-button").addEventListener("click", () => rateCard(false));
document.querySelector("#known-button").addEventListener("click", () => rateCard(true));
document.querySelector("#restart-button").addEventListener("click", () => startSession(true));

elements.audioButton.addEventListener("click", () => {
  const card = currentCard();
  if (card) speakText(card.answer, { rate: 1, statusEl: elements.audioStatus });
});

elements.audioSlowButton.addEventListener("click", () => {
  const card = currentCard();
  if (card) speakText(card.answer, { rate: 0.7, statusEl: elements.audioStatus });
});

elements.audioExampleButton.addEventListener("click", () => {
  const card = currentCard();
  if (card) speakText(card.example, { rate: 0.95, statusEl: elements.audioStatus });
});

elements.lessonBackButton.addEventListener("click", closeLessonPlayer);
elements.lessonPrevButton.addEventListener("click", () => {
  if (!activeLesson || lessonStepIndex <= 0) return;
  lessonStepIndex -= 1;
  renderLessonStep();
});
elements.lessonNextButton.addEventListener("click", () => {
  if (!activeLesson) return;
  lessonStepIndex += 1;
  renderLessonStep();
});

document.addEventListener("keydown", (event) => {
  if (activeView !== "cards") return;
  const tag = event.target?.tagName;
  if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA") return;
  if (cardIndex >= currentQueue.length) return;

  if (!answerVisible && (event.code === "Space" || event.key === "Enter")) {
    if (tag === "BUTTON") return;
    event.preventDefault();
    answerVisible = true;
    saveStudyState();
    renderCard();
  } else if (answerVisible) {
    if (event.key === "1") {
      event.preventDefault();
      rateCard(false);
    } else if (event.key === "2") {
      event.preventDefault();
      rateCard(true);
    } else if (event.key.toLowerCase() === "a") {
      event.preventDefault();
      const card = currentCard();
      if (card) speakText(card.answer, { rate: 1, statusEl: elements.audioStatus });
    } else if (event.key.toLowerCase() === "s") {
      event.preventDefault();
      const card = currentCard();
      if (card) speakText(card.answer, { rate: 0.7, statusEl: elements.audioStatus });
    } else if (event.key.toLowerCase() === "e") {
      event.preventDefault();
      const card = currentCard();
      if (card) speakText(card.example, { rate: 0.95, statusEl: elements.audioStatus });
    }
  }
});

document.querySelector("#export-backup").addEventListener("click", () => {
  try {
    const backup = {
      app: "lingua",
      version: 2,
      exportedAt: new Date().toISOString(),
      progress
    };
    const file = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "lingua-sauvegarde.json";
    document.body.append(link);
    link.click();
    window.setTimeout(() => {
      link.remove();
      URL.revokeObjectURL(url);
    }, 1000);
    storageMessage = "Copie de sauvegarde téléchargée.";
  } catch (error) {
    storageMessage = "Impossible de créer la copie de sauvegarde.";
    console.warn("L’export de la sauvegarde a échoué.", error);
  }
  elements.storageStatus.textContent = storageMessage;
});

elements.importBackup.addEventListener("change", async () => {
  const file = elements.importBackup.files?.[0];
  if (!file) return;
  try {
    const backup = JSON.parse(await file.text());
    const validVersion = backup?.version === 1 || backup?.version === 2;
    if (backup?.app !== "lingua" || !validVersion || !backup.progress || !decks[backup.progress.language]) {
      throw new Error("Ce fichier n’est pas une sauvegarde Lingua reconnue.");
    }
    progress = normalizeProgress(backup.progress);
    storageReadFailed = false;
    elements.language.value = progress.language;
    elements.goal.value = progress.goal;
    if (activeLesson) closeLessonPlayer();
    updateDashboard();
    startSession();
    const saved = saveProgress();
    storageMessage = saved
      ? "Sauvegarde restaurée dans ce navigateur."
      : "Sauvegarde restaurée en mémoire, mais impossible de l’enregistrer ici.";
    elements.storageStatus.textContent = storageMessage;
  } catch (error) {
    storageMessage = error instanceof SyntaxError
      ? "Le fichier de sauvegarde n’est pas un JSON valide."
      : error.message;
    console.warn("La restauration de la sauvegarde a échoué.", error);
    elements.storageStatus.textContent = storageMessage;
  } finally {
    elements.importBackup.value = "";
  }
});

updateDashboard();
startSession();

/* PWA v2: hash navigation shortcuts, offline indicator, install prompt & Service Worker */
const installAppButton = document.querySelector("#install-app-button");
const offlineBanner = document.querySelector("#offline-banner");
let deferredInstallPrompt = null;

function syncOfflineBanner() {
  if (!offlineBanner) return;
  offlineBanner.hidden = navigator.onLine !== false;
}

window.addEventListener("online", syncOfflineBanner);
window.addEventListener("offline", syncOfflineBanner);
syncOfflineBanner();

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (installAppButton) installAppButton.hidden = false;
});

if (installAppButton) {
  installAppButton.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } finally {
      deferredInstallPrompt = null;
      installAppButton.hidden = true;
    }
  });
}

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  if (installAppButton) installAppButton.hidden = true;
});

function applyInitialHash() {
  const hash = window.location.hash.replace(/^#/, "");
  if (["dashboard", "path", "cards", "lessons"].includes(hash)) {
    showView(hash);
  }
}

window.addEventListener("hashchange", applyInitialHash);
applyInitialHash();

if ("serviceWorker" in navigator && (window.location.protocol === "https:" || window.location.protocol === "http:")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.warn("Le Service Worker n’a pas pu être enregistré.", error);
    });
  });
}
