const decks = {
  en: [
    { prompt: "Bonjour", answer: "Hello", example: "Hello, how are you?" },
    { prompt: "Merci", answer: "Thank you", example: "Thank you for your help." },
    { prompt: "S’il vous plaît", answer: "Please", example: "A coffee, please." },
    { prompt: "Au revoir", answer: "Goodbye", example: "Goodbye, see you tomorrow." },
    { prompt: "Je m’appelle…", answer: "My name is…", example: "My name is Alex." },
    { prompt: "Comment allez-vous ?", answer: "How are you?", example: "Hi! How are you?" },
    { prompt: "Oui", answer: "Yes", example: "Yes, that’s right." },
    { prompt: "Non", answer: "No", example: "No, thank you." },
    { prompt: "Excusez-moi", answer: "Excuse me", example: "Excuse me, where is the station?" },
    { prompt: "Je ne comprends pas", answer: "I don’t understand", example: "Sorry, I don’t understand." }
  ],
  it: [
    { prompt: "Bonjour", answer: "Ciao", example: "Ciao, come stai?" },
    { prompt: "Merci", answer: "Grazie", example: "Grazie per il tuo aiuto." },
    { prompt: "S’il vous plaît", answer: "Per favore", example: "Un caffè, per favore." },
    { prompt: "Au revoir", answer: "Arrivederci", example: "Arrivederci, a domani." },
    { prompt: "Je m’appelle…", answer: "Mi chiamo…", example: "Mi chiamo Alex." },
    { prompt: "Comment allez-vous ?", answer: "Come sta?", example: "Buongiorno! Come sta?" },
    { prompt: "Oui", answer: "Sì", example: "Sì, esatto." },
    { prompt: "Non", answer: "No", example: "No, grazie." },
    { prompt: "Excusez-moi", answer: "Mi scusi", example: "Mi scusi, dov’è la stazione?" },
    { prompt: "Je ne comprends pas", answer: "Non capisco", example: "Mi dispiace, non capisco." }
  ],
  es: [
    { prompt: "Bonjour", answer: "Hola", example: "Hola, ¿cómo estás?" },
    { prompt: "Merci", answer: "Gracias", example: "Gracias por tu ayuda." },
    { prompt: "S’il vous plaît", answer: "Por favor", example: "Un café, por favor." },
    { prompt: "Au revoir", answer: "Adiós", example: "Adiós, hasta mañana." },
    { prompt: "Je m’appelle…", answer: "Me llamo…", example: "Me llamo Alex." },
    { prompt: "Comment allez-vous ?", answer: "¿Cómo está?", example: "¡Hola! ¿Cómo está?" },
    { prompt: "Oui", answer: "Sí", example: "Sí, exactamente." },
    { prompt: "Non", answer: "No", example: "No, gracias." },
    { prompt: "Excusez-moi", answer: "Disculpe", example: "Disculpe, ¿dónde está la estación?" },
    { prompt: "Je ne comprends pas", answer: "No entiendo", example: "Lo siento, no entiendo." }
  ]
};

const languageNames = { en: "ANGLAIS", it: "ITALIEN", es: "ESPAGNOL" };
const speechLanguages = { en: "en-GB", it: "it-IT", es: "es-ES" };
const greetings = { en: "Hello!", it: "Ciao!", es: "¡Hola!" };
const goalNames = {
  daily: "Parler au quotidien",
  travel: "Voyager",
  work: "Travailler dans cette langue"
};
const checkpointNames = ["describe-day", "simple-conversations", "express-thoughts"];
const storageKey = "lingua-prototype-v1";
const languageCodes = ["en", "it", "es"];
let storageMessage = "Sauvegarde automatique dans ce navigateur.";
let storageReadFailed = false;

const elements = {
  language: document.querySelector("#language-select"),
  goal: document.querySelector("#goal-select"),
  heroLanguage: document.querySelector("#hero-language"),
  heroGreeting: document.querySelector("#hero-greeting"),
  wordsLearned: document.querySelector("#words-learned"),
  lessonsCompleted: document.querySelector("#lessons-completed"),
  pathGoal: document.querySelector("#path-goal"),
  pathWordCount: document.querySelector("#path-word-count"),
  nextAction: document.querySelector("#next-action"),
  cardLanguage: document.querySelector("#card-language"),
  cardPrompt: document.querySelector("#card-prompt"),
  cardAnswer: document.querySelector("#card-answer"),
  answerWord: document.querySelector("#answer-word"),
  answerExample: document.querySelector("#answer-example"),
  cardCounter: document.querySelector("#card-counter"),
  progressFill: document.querySelector("#study-progress-fill"),
  revealActions: document.querySelector("#reveal-actions"),
  ratingActions: document.querySelector("#rating-actions"),
  restartActions: document.querySelector("#restart-actions"),
  audioButton: document.querySelector("#audio-button"),
  audioStatus: document.querySelector("#audio-status"),
  storageStatus: document.querySelector("#storage-status"),
  importBackup: document.querySelector("#import-backup")
};

function emptyProgress() {
  return {
    language: "en",
    goal: "daily",
    learned: { en: [], it: [], es: [] },
    checkpoints: Object.fromEntries(languageCodes.map((language) => [
      language,
      Object.fromEntries(checkpointNames.map((name) => [name, null]))
    ])),
    study: Object.fromEntries(languageCodes.map((language) => [
      language,
      { queue: [], index: 0, reviewQueue: [], answerVisible: false }
    ])),
    lessons: 0
  };
}

function normalizeProgress(saved) {
  const defaults = emptyProgress();
  const normalized = {
    ...defaults,
    language: decks[saved?.language] ? saved.language : defaults.language,
    goal: ["daily", "travel", "work"].includes(saved?.goal) ? saved.goal : defaults.goal,
    lessons: Number.isInteger(saved?.lessons) && saved.lessons >= 0 ? saved.lessons : 0
  };
  for (const language of languageCodes) {
    const learned = Array.isArray(saved?.learned?.[language]) ? saved.learned[language] : [];
    normalized.learned[language] = [...new Set(learned.filter((index) =>
      Number.isInteger(index) && index >= 0 && index < decks[language].length
    ))];
    for (const name of checkpointNames) {
      const answer = saved?.checkpoints?.[language]?.[name];
      normalized.checkpoints[language][name] = ["yes", "no"].includes(answer) ? answer : null;
    }
    const study = saved?.study?.[language];
    const validIndex = (index) => Number.isInteger(index) && index >= 0 && index < decks[language].length;
    normalized.study[language] = {
      queue: Array.isArray(study?.queue) ? study.queue.filter(validIndex) : [],
      index: Number.isInteger(study?.index)
        ? Math.min(Math.max(study.index, 0), decks[language].length)
        : 0,
      reviewQueue: Array.isArray(study?.reviewQueue) ? study.reviewQueue.filter(validIndex) : [],
      answerVisible: study?.answerVisible === true
    };
  }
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

function currentDeck() {
  return decks[progress.language];
}

function currentCard() {
  return currentDeck()[currentQueue[cardIndex]];
}

function updateDashboard() {
  elements.heroLanguage.textContent = `${languageNames[progress.language]} · DÉBUTANT`;
  elements.heroGreeting.textContent = greetings[progress.language];
  elements.wordsLearned.textContent = String(progress.learned[progress.language].length);
  elements.lessonsCompleted.textContent = String(progress.lessons);
  elements.pathGoal.textContent = `${languageNames[progress.language][0]}${languageNames[progress.language].slice(1).toLowerCase()} · ${goalNames[progress.goal]}`;
  elements.pathWordCount.textContent = String(progress.learned[progress.language].length);
  elements.storageStatus.textContent = storageMessage;
  updateCheckpointView();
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

function renderCard() {
  const isComplete = cardIndex >= currentQueue.length;
  elements.cardLanguage.textContent = languageNames[progress.language];
  elements.cardCounter.textContent = isComplete
    ? `${currentDeck().length} / ${currentDeck().length}`
    : `${cardIndex + 1} / ${currentDeck().length}`;
  elements.progressFill.style.width = `${Math.min(cardIndex / currentDeck().length, 1) * 100}%`;
  elements.audioStatus.textContent = "";

  if (isComplete) {
    elements.cardPrompt.textContent = "Belle session !";
    elements.cardAnswer.hidden = false;
    elements.answerWord.textContent = "Chaque révision compte.";
    elements.answerExample.textContent = "Reviens demain pour continuer à progresser.";
    elements.audioButton.hidden = true;
    elements.revealActions.hidden = true;
    elements.ratingActions.hidden = true;
    elements.restartActions.hidden = false;
    return;
  }

  const card = currentCard();
  elements.cardPrompt.textContent = card.prompt;
  elements.answerWord.textContent = card.answer;
  elements.answerExample.textContent = card.example;
  elements.cardAnswer.hidden = !answerVisible;
  elements.audioButton.hidden = !answerVisible;
  elements.revealActions.hidden = answerVisible;
  elements.ratingActions.hidden = !answerVisible;
  elements.restartActions.hidden = true;
}

function saveStudyState() {
  progress.study[progress.language] = {
    queue: currentQueue,
    index: cardIndex,
    reviewQueue,
    answerVisible
  };
  saveProgress();
}

function startSession(reset = false) {
  const savedStudy = progress.study[progress.language];
  const fullQueue = currentDeck().map((_, index) => index);
  currentQueue = !reset && savedStudy.queue.length > 0 ? [...savedStudy.queue] : fullQueue;
  reviewQueue = reset ? [] : [...savedStudy.reviewQueue];
  cardIndex = reset ? 0 : Math.min(savedStudy.index, currentQueue.length);
  answerVisible = !reset && savedStudy.answerVisible && cardIndex < currentQueue.length;
  saveStudyState();
  renderCard();
}

function showView(name) {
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
  document.querySelector("#main-content").focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-nav]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    showView(button.dataset.nav);
  });
});

elements.language.value = progress.language;
elements.goal.value = progress.goal;
elements.language.addEventListener("change", () => {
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

document.querySelectorAll(".checkpoint-choice").forEach((button) => {
  button.addEventListener("click", () => {
    progress.checkpoints[progress.language][button.dataset.checkpoint] = button.dataset.answer;
    saveProgress();
    updateCheckpointView();
  });
});

document.querySelector("#reveal-button").addEventListener("click", () => {
  answerVisible = true;
  saveStudyState();
  renderCard();
});

document.querySelector("#again-button").addEventListener("click", () => {
  reviewQueue.push(currentQueue[cardIndex]);
  advanceCard();
});

document.querySelector("#known-button").addEventListener("click", () => {
  const learned = progress.learned[progress.language];
  const cardId = currentQueue[cardIndex];
  if (!learned.includes(cardId)) learned.push(cardId);
  updateDashboard();
  advanceCard();
});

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

document.querySelector("#restart-button").addEventListener("click", () => startSession(true));

elements.audioButton.addEventListener("click", () => {
  if (!("speechSynthesis" in window)) {
    elements.audioStatus.textContent = "La lecture audio n’est pas disponible dans ce navigateur.";
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(currentCard().answer);
  utterance.lang = speechLanguages[progress.language];
  utterance.onerror = () => {
    elements.audioStatus.textContent = "La prononciation audio n’a pas pu être lue.";
  };
  window.speechSynthesis.speak(utterance);
  elements.audioStatus.textContent = "Écoute la prononciation.";
});

document.querySelector("#export-backup").addEventListener("click", () => {
  try {
    const backup = {
      app: "lingua",
      version: 1,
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
    if (backup?.app !== "lingua" || backup?.version !== 1 || !backup.progress || !decks[backup.progress.language]) {
      throw new Error("Ce fichier n’est pas une sauvegarde Lingua reconnue.");
    }
    progress = normalizeProgress(backup.progress);
    storageReadFailed = false;
    elements.language.value = progress.language;
    elements.goal.value = progress.goal;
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
