import { $, h, setContent, plural, seededShuffle } from "../ui/dom.js";
import { getProgress, commit, saveProgress } from "../services/storage.js";
import { deckFor, cardById, themes, themeById, cardIdsForTheme, LANGUAGE_META } from "../data.js";
import { todayIso, diffDaysIso } from "../core/dates.js";
import {
  GRADES,
  schedule,
  previewIntervals,
  formatInterval,
  buildQueue,
  buildPracticeQueue,
  countDue,
  unseenCardIds,
  masteryLevel,
  nextDueDate
} from "../core/srs.js";
import { checkAnswer } from "../core/match.js";
import { evaluatePronunciation } from "../core/pronunciation.js";
import {
  dayLog,
  recordActivity,
  newCardsToday,
  computeLevel,
  SESSION_SIZES,
  NEW_PER_DAY_OPTIONS,
  EXERCISE_MODES
} from "../core/progress.js";
import { DIFFICULTY_MODES, resolveDifficulty, cardIdsForDifficulty } from "../core/difficulty.js";
import {
  speak,
  speakAsync,
  waitSpeechGap,
  currentSpeechToken,
  cancelSpeech,
  speechSupported,
  speechRecSupported,
  listenOnce,
  stopListening
} from "../services/speech.js";
import { activeView } from "../router.js";

const els = {};
const MASTERY_LABELS = { new: "Nouveau", learning: "À consolider", review: "En révision", mastered: "Maîtrisé" };

function emptySession(mode = "srs") {
  return { queue: [], index: 0, reviewQueue: [], answerVisible: false, mode, stats: { reviewed: 0, correct: 0 } };
}

let session = emptySession();
let exerciseResult = null; // { ok, exact, typo, userText, chosenIdx }
let pronunciationResult = null; // { score, tier, heard, expected, words, verdict, tip }
let isListening = false;
let passiveState = {
  active: false,
  paused: false,
  includeExample: true,
  ids: [],
  index: 0,
  runId: 0
};

const currentLang = () => getProgress().language;
const currentTheme = () => getProgress().activeTheme[currentLang()] || "all";
const currentExercise = () => getProgress().settings.exerciseMode || "classic";
const currentDifficulty = () => {
  const p = getProgress();
  return resolveDifficulty(p.settings.difficulty, computeLevel(p, p.language));
};
const currentCardId = () => session.queue[session.index];

function currentCard() {
  const id = currentCardId();
  if (id === undefined) return null;
  const p = getProgress();
  return cardById(p.language, id, p.customCards[p.language]);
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
  const rawIds = cardIdsForTheme(lang, themeId, p.customCards[lang], {
    favorites: p.favorites[lang],
    hardCards: p.hardCards[lang]
  });
  const ids = (themeId === "favorites" || themeId === "hard")
    ? rawIds
    : cardIdsForDifficulty(rawIds, currentDifficulty());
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
  stopPassiveMode();
  stopListening();
  isListening = false;
  exerciseResult = null;
  pronunciationResult = null;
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
    const rawIds = cardIdsForTheme(lang, currentTheme(), p.customCards[lang], {
      favorites: p.favorites[lang],
      hardCards: p.hardCards[lang]
    });
    const ids = (currentTheme() === "favorites" || currentTheme() === "hard")
      ? rawIds
      : cardIdsForDifficulty(rawIds, currentDifficulty());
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
  stopListening();
  isListening = false;
  exerciseResult = null;
  pronunciationResult = null;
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

function sayText(text, rate = 1) {
  if (!text) return;
  const p = getProgress();
  const baseRate = (p.settings.speechRate || 1) * currentDifficulty().rateFactor;
  speak(text, {
    lang: LANGUAGE_META[currentLang()].speech,
    rate: rate * baseRate,
    voiceUri: p.settings.voiceUri?.[currentLang()] || "",
    onStatus: (msg) => { els.audioStatus.textContent = msg; }
  });
}

function sayCard(field, rate) {
  const card = currentCard();
  if (!card) return;
  const mode = currentExercise();
  const frontAudioAllowed = mode === "reverse" || mode === "dictation";
  if (!session.answerVisible && !frontAudioAllowed) return;
  sayText(card[field], rate);
}

function buildQcmChoices(lang, cardId) {
  const p = getProgress();
  const deck = deckFor(lang);
  const custom = p.customCards[lang] || [];
  const card = cardById(lang, cardId, custom);
  const sameTheme = cardIdsForTheme(lang, card.theme, custom).filter((id) => id !== cardId);
  const pool = sameTheme.length >= 3 ? sameTheme : deck.map((_, i) => i).filter((id) => id !== cardId);
  const shuffled = seededShuffle(pool.map(String), `qcm:${lang}:${cardId}:${todayIso()}`);
  const distractorIds = shuffled.slice(0, 3).map((item) => (item.text.startsWith("c-") ? item.text : Number(item.text)));
  const options = [
    { id: cardId, text: card.answer, correct: true },
    ...distractorIds.map((id) => ({ id, text: cardById(lang, id, custom).answer, correct: false }))
  ];
  return seededShuffle(options.map((o) => JSON.stringify(o)), `qcm-order:${lang}:${cardId}:${todayIso()}`)
    .map((item) => JSON.parse(item.text));
}

function submitTypedAnswer() {
  const card = currentCard();
  if (!card || session.answerVisible) return;
  const raw = els.typingInput.value.trim();
  if (!raw) return;
  const res = checkAnswer(raw, card.answer, { strict: currentDifficulty().strictTyping });
  exerciseResult = { ...res, userText: raw };
  session.answerVisible = true;
  persist();
  renderCards();
}

function triggerPronunciationCheck() {
  const card = currentCard();
  if (!card || !session.answerVisible) return;
  if (isListening) {
    stopListening();
    isListening = false;
    els.speakButton.textContent = "🎙️ Répéter";
    return;
  }
  isListening = true;
  pronunciationResult = null;
  renderPronunciationFeedback();
  els.speakButton.textContent = "⏹ Arrêter";
  listenOnce({
    lang: LANGUAGE_META[currentLang()].speech,
    onStatus: (msg) => { els.audioStatus.textContent = msg; },
    onResult: (alts) => {
      pronunciationResult = evaluatePronunciation(alts, card.answer);
      els.audioStatus.textContent = `${pronunciationResult.verdict} (${pronunciationResult.score} %)`;
      renderPronunciationFeedback();
    },
    onEnd: () => {
      isListening = false;
      if (els.speakButton) els.speakButton.textContent = "🎙️ Répéter";
    }
  });
}

function renderPronunciationFeedback() {
  if (!els.pronunciationBox) return;
  if (!pronunciationResult) {
    els.pronunciationBox.hidden = true;
    return;
  }
  const res = pronunciationResult;
  els.pronunciationBox.hidden = false;
  els.pronunciationBox.className = `pronunciation-box tier-${res.tier}`;
  setContent(els.pronunciationBox,
    h("div", { class: "pronunciation-head" },
      h("span", { class: "pronunciation-score", text: `${res.score} %` }),
      h("strong", { text: res.verdict })
    ),
    h("div", { class: "pronunciation-words" },
      ...res.words.map((w) => h("span", { class: `pron-word ${w.status}`, text: w.word }))
    ),
    h("p", { class: "muted pronunciation-detail", text: `Entendu : « ${res.heard || "…"} »${res.tip ? ` · ${res.tip}` : ""}` })
  );
}

export function stopPassiveMode() {
  if (!passiveState.active) return;
  passiveState.active = false;
  passiveState.paused = false;
  passiveState.runId += 1;
  cancelSpeech();
  renderPassiveBar();
}

function renderPassiveBar() {
  if (!els.passiveBar) return;
  const { active, paused, ids, index } = passiveState;
  els.passiveBar.hidden = !active;
  if (els.passiveToggleBtn) {
    els.passiveToggleBtn.hidden = !speechSupported;
    els.passiveToggleBtn.classList.toggle("active", active);
    els.passiveToggleBtn.textContent = active ? "🎧 Écoute passive : ON" : "🎧 Écoute passive";
  }
  if (!active) return;
  const p = getProgress();
  const card = cardById(p.language, ids[index], p.customCards[p.language]);
  if (els.passiveTitle) {
    els.passiveTitle.textContent = card
      ? `${card.prompt} → ${card.answer}`
      : "Écoute passive";
  }
  if (els.passiveMeta) {
    els.passiveMeta.textContent = `Carte ${index + 1} / ${ids.length}${paused ? " · En pause" : " · Lecture en cours…"}`;
  }
  if (els.passivePlayPauseBtn) {
    els.passivePlayPauseBtn.textContent = paused ? "▶ Reprendre" : "⏸ Pause";
  }
  if (els.passiveExampleToggle) {
    els.passiveExampleToggle.checked = passiveState.includeExample;
  }
}

async function runPassiveLoop(runId) {
  while (passiveState.active && !passiveState.paused && passiveState.runId === runId) {
    const p = getProgress();
    const lang = p.language;
    const id = passiveState.ids[passiveState.index];
    const card = cardById(lang, id, p.customCards[lang]);
    if (!card) break;

    renderPassiveBar();
    const baseRate = (p.settings.speechRate || 1) * currentDifficulty().rateFactor;
    const targetVoice = p.settings.voiceUri?.[lang] || "";

    // 1. French prompt
    const r1 = await speakAsync(card.prompt, { lang: "fr-FR", rate: 1 });
    if (!r1.completed || !passiveState.active || passiveState.paused || passiveState.runId !== runId) return;
    if (!(await waitSpeechGap(600, currentSpeechToken()))) return;
    if (!passiveState.active || passiveState.paused || passiveState.runId !== runId) return;

    // 2. Target answer
    const r2 = await speakAsync(card.answer, {
      lang: LANGUAGE_META[lang].speech,
      rate: baseRate,
      voiceUri: targetVoice
    });
    if (!r2.completed || !passiveState.active || passiveState.paused || passiveState.runId !== runId) return;

    // 3. Optional example sentence
    if (passiveState.includeExample && card.example) {
      if (!(await waitSpeechGap(700, currentSpeechToken()))) return;
      if (!passiveState.active || passiveState.paused || passiveState.runId !== runId) return;
      const r3 = await speakAsync(card.example, {
        lang: LANGUAGE_META[lang].speech,
        rate: baseRate * 0.95,
        voiceUri: targetVoice
      });
      if (!r3.completed || !passiveState.active || passiveState.paused || passiveState.runId !== runId) return;
    }

    if (!(await waitSpeechGap(1100, currentSpeechToken()))) return;
    if (!passiveState.active || passiveState.paused || passiveState.runId !== runId) return;

    passiveState.index = (passiveState.index + 1) % passiveState.ids.length;
  }
}

function startPassiveMode() {
  if (!speechSupported) return;
  const p = getProgress();
  const lang = p.language;
  let ids = session.queue.length > 0 ? [...session.queue] : [];
  if (ids.length === 0) {
    const rawIds = cardIdsForTheme(lang, currentTheme(), p.customCards[lang], {
      favorites: p.favorites[lang],
      hardCards: p.hardCards[lang]
    });
    ids = ((currentTheme() === "favorites" || currentTheme() === "hard")
      ? rawIds
      : cardIdsForDifficulty(rawIds, currentDifficulty())).slice(0, 20);
  }
  if (ids.length === 0) return;

  passiveState.active = true;
  passiveState.paused = false;
  passiveState.ids = ids;
  passiveState.index = Math.min(session.index, ids.length - 1);
  passiveState.runId += 1;
  renderPassiveBar();
  runPassiveLoop(passiveState.runId);
}

function stepPassive(delta) {
  if (!passiveState.active || passiveState.ids.length === 0) return;
  cancelSpeech();
  passiveState.index = (passiveState.index + delta + passiveState.ids.length) % passiveState.ids.length;
  passiveState.runId += 1;
  renderPassiveBar();
  if (!passiveState.paused) runPassiveLoop(passiveState.runId);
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
  const custom = p.customCards[lang] || [];
  const deckSize = deckFor(lang).length + custom.length;
  const totalDue = countDue(cardIdsForTheme(lang, "all", custom), p.srs[lang], today);
  const options = [
    h("option", {
      value: "all",
      text: `Tous les thèmes (${learned.size}/${deckSize} appris${totalDue ? ` · ${totalDue} à revoir` : ""})`
    })
  ];
  if (custom.length > 0) {
    const cIds = custom.map((c) => c.id);
    const cLearned = cIds.filter((id) => learned.has(id)).length;
    const cDue = countDue(cIds, p.srs[lang], today);
    options.push(h("option", {
      value: "custom",
      text: `Carnet personnel (${cLearned}/${cIds.length}${cDue ? ` · ${cDue} à revoir` : ""})`
    }));
  }
  const favIds = p.favorites[lang] || [];
  if (favIds.length > 0) {
    const fDue = countDue(favIds, p.srs[lang], today);
    options.push(h("option", {
      value: "favorites",
      text: `★ Favoris (${favIds.length}${fDue ? ` · ${fDue} à revoir` : ""})`
    }));
  }
  const hardIds = p.hardCards[lang] || [];
  if (hardIds.length > 0) {
    const hDue = countDue(hardIds, p.srs[lang], today);
    options.push(h("option", {
      value: "hard",
      text: `⚑ Difficiles (${hardIds.length}${hDue ? ` · ${hDue} à revoir` : ""})`
    }));
  }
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
  els.exerciseMode.value = currentExercise();
  if (els.difficultySelect) els.difficultySelect.value = p.settings.difficulty || "auto";
  if (els.difficultyHint) {
    const diff = currentDifficulty();
    els.difficultyHint.textContent = `${diff.badge}${diff.manual ? "" : " (auto)"} · ${diff.shortDesc}`;
  }
  if (els.speechRecToggle) {
    els.speechRecToggle.checked = Boolean(p.settings.speechRecEnabled);
    els.speechRecWrap.hidden = !speechRecSupported;
  }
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
    ? `${correct} / ${reviewed} ${reviewed > 1 ? "réponses retenues" : "réponse retenue"}`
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

function updateGradeHints(entry, practice) {
  const previews = previewIntervals(entry);
  els.gradeAgainHint.textContent = practice ? "Revoir" : formatInterval(previews[GRADES.AGAIN]);
  els.gradeHardHint.textContent = practice ? "Libre" : formatInterval(previews[GRADES.HARD]);
  els.gradeGoodHint.textContent = practice ? "Libre" : formatInterval(previews[GRADES.GOOD]);
  els.gradeEasyHint.textContent = practice ? "Libre" : formatInterval(previews[GRADES.EASY]);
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
  const exercise = currentExercise();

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
  els.frontAudioControls.hidden = true;
  els.typingForm.hidden = true;
  els.qcmOptions.hidden = true;
  els.exerciseFeedback.hidden = true;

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
  const entry = p.srs[lang][id];
  const level = masteryLevel(entry);
  const cardTheme = themeById(card.theme);
  const shown = session.answerVisible;

  els.themeBadge.textContent = cardTheme ? cardTheme.shortLabel : "Vocabulaire";
  els.srsBadge.textContent = practice ? "Révision libre" : MASTERY_LABELS[level];
  els.srsBadge.classList.toggle("mastered", level === "mastered");

  // Front & back according to exercise mode
  if (exercise === "reverse") {
    els.prompt.textContent = card.answer;
    els.answerWord.textContent = card.prompt;
    els.frontAudioControls.hidden = shown;
  } else if (exercise === "dictation") {
    els.prompt.textContent = shown ? card.prompt : "Écoute et écris ce que tu entends";
    els.answerWord.textContent = card.answer;
    els.frontAudioControls.hidden = shown;
  } else {
    els.prompt.textContent = card.prompt;
    els.answerWord.textContent = card.answer;
  }

  els.example.textContent = card.example;
  els.exampleFr.textContent = card.exampleFr || "";

  // Interactive front controls for typing / dictation / QCM
  if (!shown && (exercise === "typing" || exercise === "dictation")) {
    els.typingForm.hidden = false;
    els.typingInput.value = "";
    els.typingInput.placeholder = exercise === "dictation"
      ? `Écris en ${LANGUAGE_META[lang].label.toLowerCase()}…`
      : `Traduis en ${LANGUAGE_META[lang].label.toLowerCase()}…`;
    window.setTimeout(() => els.typingInput?.focus(), 0);
  }

  if (!shown && exercise === "qcm") {
    const choices = buildQcmChoices(lang, id);
    els.qcmOptions.hidden = false;
    setContent(els.qcmOptions, ...choices.map((choice, idx) =>
      h("button", {
        type: "button",
        class: "quiz-option card-qcm-option",
        text: choice.text,
        onClick: () => {
          exerciseResult = { ok: choice.correct, exact: choice.correct, typo: false, userText: choice.text, chosenIdx: idx };
          session.answerVisible = true;
          persist();
          renderCards();
        }
      })
    ));
  }

  if (shown && exerciseResult) {
    els.exerciseFeedback.hidden = false;
    if (exerciseResult.exact) {
      els.exerciseFeedback.className = "exercise-feedback ok";
      els.exerciseFeedback.textContent = `Exact ! « ${exerciseResult.userText} »`;
    } else if (exerciseResult.typo) {
      els.exerciseFeedback.className = "exercise-feedback ok";
      els.exerciseFeedback.textContent = `Presque exact (petite faute de frappe) : tu as écrit « ${exerciseResult.userText} ».`;
    } else {
      els.exerciseFeedback.className = "exercise-feedback hint";
      els.exerciseFeedback.textContent = `Tu as répondu « ${exerciseResult.userText} » — bonne réponse : « ${card.answer} ».`;
    }
  }

  els.answer.hidden = !shown;
  if (els.flashcard) {
    els.flashcard.classList.toggle("revealed", shown);
  }
  els.audioControls.hidden = !shown;
  els.speakButton.hidden = !(shown && speechRecSupported && p.settings.speechRecEnabled);
  if (!shown) pronunciationResult = null;
  renderPronunciationFeedback();
  renderPassiveBar();
  els.revealActions.hidden = shown || exercise === "qcm";
  els.revealButton.textContent = (exercise === "typing" || exercise === "dictation")
    ? "Passer et voir la réponse"
    : "Voir la réponse";
  els.ratingActions.hidden = !shown;
  if (shown) updateGradeHints(entry, practice);
}

function onKeyDown(event) {
  if (activeView() !== "cards" || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target;
  const tag = target?.tagName;
  if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return;
  if (session.index >= session.queue.length) return;
  const key = (event.key || "").toLowerCase();

  if (!session.answerVisible) {
    if ((event.code === "Space" || key === "enter") && tag !== "BUTTON" && currentExercise() !== "qcm") {
      event.preventDefault();
      reveal();
    } else if (key === "a" && (currentExercise() === "reverse" || currentExercise() === "dictation")) {
      event.preventDefault();
      sayCard("answer", 1);
    } else if (key === "s" && (currentExercise() === "reverse" || currentExercise() === "dictation")) {
      event.preventDefault();
      sayCard("answer", 0.7);
    }
    return;
  }
  const actions = {
    1: () => gradeCurrent(GRADES.AGAIN),
    2: () => gradeCurrent(GRADES.HARD),
    3: () => gradeCurrent(GRADES.GOOD),
    4: () => gradeCurrent(GRADES.EASY),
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
    exerciseMode: $("#exercise-mode-select"),
    difficultySelect: $("#cards-difficulty-select"),
    difficultyHint: $("#cards-difficulty-hint"),
    speechRecWrap: $("#speech-rec-wrap"),
    speechRecToggle: $("#speech-rec-toggle"),
    pill: $("#srs-status-pill"),
    deckLabel: $("#deck-label"),
    counter: $("#card-counter"),
    fill: $("#study-progress-fill"),
    language: $("#card-language"),
    flashcard: $("#flashcard"),
    themeBadge: $("#card-theme-badge"),
    srsBadge: $("#card-srs-badge"),
    prompt: $("#card-prompt"),
    frontAudioControls: $("#front-audio-controls"),
    typingForm: $("#typing-form"),
    typingInput: $("#typing-input"),
    qcmOptions: $("#card-qcm-options"),
    exerciseFeedback: $("#card-exercise-feedback"),
    answer: $("#card-answer"),
    answerWord: $("#answer-word"),
    example: $("#answer-example"),
    exampleFr: $("#answer-example-fr"),
    audioControls: $("#audio-controls"),
    speakButton: $("#audio-speak-button"),
    pronunciationBox: $("#pronunciation-feedback"),
    passiveToggleBtn: $("#passive-mode-button"),
    passiveBar: $("#passive-player"),
    passiveTitle: $("#passive-player-title"),
    passiveMeta: $("#passive-player-meta"),
    passivePlayPauseBtn: $("#passive-play-pause"),
    passiveExampleToggle: $("#passive-include-example"),
    audioStatus: $("#audio-status"),
    revealActions: $("#reveal-actions"),
    revealButton: $("#reveal-button"),
    ratingActions: $("#rating-actions"),
    gradeAgainHint: $("#grade-again-hint"),
    gradeHardHint: $("#grade-hard-hint"),
    gradeGoodHint: $("#grade-good-hint"),
    gradeEasyHint: $("#grade-easy-hint"),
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
  els.exerciseMode.addEventListener("change", () => {
    const mode = els.exerciseMode.value;
    if (!EXERCISE_MODES.includes(mode)) return;
    exerciseResult = null;
    commit((p) => { p.settings.exerciseMode = mode; });
    renderCards();
  });
  els.difficultySelect?.addEventListener("change", () => {
    const mode = els.difficultySelect.value;
    if (!DIFFICULTY_MODES.includes(mode)) return;
    exerciseResult = null;
    commit((p) => { p.settings.difficulty = mode; });
    startSession({ reset: true });
  });
  els.speechRecToggle?.addEventListener("change", () => {
    const enabled = els.speechRecToggle.checked;
    commit((p) => { p.settings.speechRecEnabled = enabled; });
    renderCards();
  });

  els.typingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitTypedAnswer();
  });

  els.revealButton.addEventListener("click", reveal);
  $("#again-button").addEventListener("click", () => gradeCurrent(GRADES.AGAIN));
  $("#hard-button").addEventListener("click", () => gradeCurrent(GRADES.HARD));
  $("#good-button").addEventListener("click", () => gradeCurrent(GRADES.GOOD));
  $("#easy-button").addEventListener("click", () => gradeCurrent(GRADES.EASY));
  $("#restart-button").addEventListener("click", () => startSession({ reset: true }));
  els.extraNewButton.addEventListener("click", () => startSession({ reset: true, extraNew: true }));
  els.practiceButton.addEventListener("click", () => startSession({ reset: true, mode: "practice" }));

  $("#front-audio-button").addEventListener("click", () => sayCard("answer", 1));
  $("#front-audio-slow-button").addEventListener("click", () => sayCard("answer", 0.7));
  $("#audio-button").addEventListener("click", () => sayCard("answer", 1));
  $("#audio-slow-button").addEventListener("click", () => sayCard("answer", 0.7));
  $("#audio-example-button").addEventListener("click", () => sayCard("example", 0.95));
  els.speakButton.addEventListener("click", triggerPronunciationCheck);

  els.passiveToggleBtn?.addEventListener("click", () => {
    if (passiveState.active) stopPassiveMode();
    else startPassiveMode();
  });
  els.passivePlayPauseBtn?.addEventListener("click", () => {
    if (!passiveState.active) return;
    passiveState.paused = !passiveState.paused;
    if (passiveState.paused) {
      cancelSpeech();
      renderPassiveBar();
    } else {
      passiveState.runId += 1;
      renderPassiveBar();
      runPassiveLoop(passiveState.runId);
    }
  });
  $("#passive-prev")?.addEventListener("click", () => stepPassive(-1));
  $("#passive-next")?.addEventListener("click", () => stepPassive(1));
  $("#passive-stop")?.addEventListener("click", stopPassiveMode);
  els.passiveExampleToggle?.addEventListener("change", () => {
    passiveState.includeExample = els.passiveExampleToggle.checked;
  });

  document.addEventListener("keydown", onKeyDown);
}
