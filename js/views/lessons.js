import { $, h, setContent, withArrow, seededShuffle } from "../ui/dom.js";
import { getProgress, commit } from "../services/storage.js";
import { lessonsFor, LANGUAGE_META } from "../data.js";
import { LANGUAGES, dayLog, recordActivity, computeLevel } from "../core/progress.js";
import { resolveDifficulty } from "../core/difficulty.js";
import { todayIso } from "../core/dates.js";
import { speak, speakSequence, cancelSpeech } from "../services/speech.js";
import { showView } from "../router.js";

const els = {};

let activeLesson = null;
let stepIndex = 0;
let stepSolved = false;
let showTranslations = false;
let builderSelected = [];
let builderPool = [];

const speechLang = () => LANGUAGE_META[getProgress().language].speech;
const setAudioStatus = (text) => { if (els.audioStatus) els.audioStatus.textContent = text; };
const lessonVoiceOpts = (rate = 1) => {
  const p = getProgress();
  return {
    lang: speechLang(),
    rate: rate * (p.settings.speechRate || 1),
    voiceUri: p.settings.voiceUri?.[p.language] || "",
    onStatus: setAudioStatus
  };
};

export function isLessonOpen() {
  return Boolean(activeLesson);
}

export function closeLesson() {
  cancelSpeech();
  activeLesson = null;
  if (els.player) els.player.hidden = true;
  if (els.catalog) els.catalog.hidden = false;
  setAudioStatus("");
}

export function openLesson(lessonId) {
  const lesson = lessonsFor(getProgress().language).find((item) => item.id === lessonId);
  if (!lesson) return;
  showView("lessons");
  activeLesson = lesson;
  stepIndex = 0;
  stepSolved = false;
  showTranslations = false;
  els.catalog.hidden = true;
  els.player.hidden = false;
  renderLessonStep();
}

function completeActiveLesson(lessonId) {
  const today = todayIso();
  commit((p) => {
    const lang = p.language;
    const newlyCompleted = !p.completedLessons[lang].includes(lessonId);
    if (newlyCompleted) {
      p.completedLessons[lang].push(lessonId);
    }
    p.lessons = LANGUAGES.reduce((sum, code) => sum + p.completedLessons[code].length, 0);
    dayLog(p, today, lang).l += 1;
    recordActivity(p, today);
  });
}

export function renderLessonList() {
  if (!els.list) return;
  const p = getProgress();
  const lessons = lessonsFor(p.language);
  const completed = new Set(p.completedLessons[p.language]);
  const diff = resolveDifficulty(p.settings.difficulty, computeLevel(p, p.language));
  const cards = [];

  for (const lesson of lessons) {
    const isDone = completed.has(lesson.id);
    const isGoalMatch = lesson.goal === p.goal;
    const isLevelMatch = diff.lessonIds.includes(lesson.id);
    const tagEls = [];
    if (isDone) {
      tagEls.push(h("span", { class: "tag-done", text: "Terminée ✓" }));
    } else if (isLevelMatch) {
      tagEls.push(h("span", { class: "tag-level", text: `Niveau ${diff.code}` }));
    } else if (isGoalMatch) {
      tagEls.push(h("span", { class: "tag-goal", text: "Adaptée à ton objectif" }));
    }
    for (const tag of lesson.tags) {
      tagEls.push(h("span", { text: tag }));
    }

    cards.push(
      h("article", { class: `lesson-card${isDone ? " completed" : ""}` },
        h("div", { class: "lesson-number", text: isDone ? "✓" : lesson.number }),
        h("div", { class: "lesson-details" },
          h("p", { class: "card-kicker", text: lesson.kicker }),
          h("h2", { text: lesson.title }),
          h("p", { text: lesson.summary }),
          h("div", { class: "lesson-tags" }, ...tagEls)
        ),
        h("button", {
          type: "button",
          class: `button ${isDone ? "button-outline" : "button-dark"} lesson-start`,
          onClick: () => openLesson(lesson.id)
        }, ...withArrow(isDone ? "Revoir" : "Commencer"))
      )
    );
  }
  setContent(els.list, ...cards);
}

function renderIntroStep(step) {
  const items = step.items.map((item) =>
    h("div", { class: "intro-item" },
      h("div", { class: "intro-item-head" },
        h("span", { class: "intro-term", text: item.term }),
        h("span", { class: "intro-phonetic", text: item.phonetic })
      ),
      h("p", { class: "intro-meaning", text: item.meaning }),
      h("div", { class: "intro-example-row" },
        h("div", {},
          h("p", { class: "intro-example", text: item.example }),
          h("p", { class: "intro-example-fr", text: item.exampleFr })
        ),
        h("div", { class: "mini-audio-group" },
          h("button", {
            type: "button",
            class: "audio-button",
            text: "🔊 Écouter",
            onClick: () => speak(item.example, lessonVoiceOpts(1))
          }),
          h("button", {
            type: "button",
            class: "audio-button",
            text: "🐢 Lent",
            onClick: () => speak(item.example, lessonVoiceOpts(0.72))
          })
        )
      )
    )
  );

  setContent(els.stage,
    h("p", { class: "eyebrow", text: "COMPRENDRE" }),
    h("h2", { text: step.title }),
    h("p", { class: "lesson-stage-intro", text: step.body }),
    h("div", { class: "intro-items" }, ...items)
  );
}

function renderDialogueStep(step) {
  const translationEls = [];
  const toggleBtn = h("button", {
    type: "button",
    class: "button button-outline",
    text: showTranslations ? "Masquer les traductions" : "Afficher les traductions"
  });

  const rows = step.lines.map((line) => {
    const transEl = h("p", { class: "dialogue-translation", text: line.translation, hidden: !showTranslations });
    translationEls.push(transEl);
    return h("div", { class: "dialogue-line" },
      h("div", {},
        h("p", { class: "dialogue-speaker", text: line.speaker }),
        h("p", { class: "dialogue-text", text: line.text }),
        transEl
      ),
      h("div", { class: "mini-audio-group" },
        h("button", {
          type: "button",
          class: "audio-button",
          text: "🔊",
          "aria-label": `Écouter la réplique de ${line.speaker}`,
          onClick: () => speak(line.text, lessonVoiceOpts(1))
        }),
        h("button", {
          type: "button",
          class: "audio-button",
          text: "🐢",
          "aria-label": `Écouter lentement la réplique de ${line.speaker}`,
          onClick: () => speak(line.text, lessonVoiceOpts(0.72))
        })
      )
    );
  });

  toggleBtn.addEventListener("click", () => {
    showTranslations = !showTranslations;
    toggleBtn.textContent = showTranslations ? "Masquer les traductions" : "Afficher les traductions";
    translationEls.forEach((el) => { el.hidden = !showTranslations; });
  });

  const playAllBtn = h("button", {
    type: "button",
    class: "button button-dark",
    text: "🔊 Écouter tout le dialogue",
    onClick: () => speakSequence(
      step.lines.map((line) => ({ label: line.speaker, text: line.text })),
      lessonVoiceOpts(0.95)
    )
  });

  setContent(els.stage,
    h("p", { class: "eyebrow", text: "ÉCOUTE GUIDÉE" }),
    h("h2", { text: step.title }),
    h("p", { class: "lesson-stage-intro", text: step.context }),
    h("div", { class: "dialogue-toolbar" }, playAllBtn, toggleBtn),
    h("div", { class: "dialogue-lines" }, ...rows)
  );
}

function renderQuizStep(step) {
  const feedback = h("div", { class: "exercise-feedback", hidden: true, "aria-live": "polite" });
  const buttons = step.options.map((text, idx) => {
    const btn = h("button", { type: "button", class: "quiz-option", text });
    btn.addEventListener("click", () => {
      if (stepSolved) return;
      if (idx === step.answer) {
        stepSolved = true;
        buttons.forEach((b, bIdx) => {
          b.disabled = true;
          b.classList.remove("wrong");
          if (bIdx === idx) b.classList.add("correct");
        });
        feedback.hidden = false;
        feedback.className = "exercise-feedback ok";
        feedback.textContent = `Bien vu ! ${step.explanation}`;
        els.nextBtn.disabled = false;
      } else {
        btn.classList.add("wrong");
        feedback.hidden = false;
        feedback.className = "exercise-feedback hint";
        feedback.textContent = "Pas tout à fait — essaie une autre proposition !";
      }
    });
    return btn;
  });

  const audioRow = step.audioText
    ? h("div", { class: "quiz-audio-row" },
        h("button", {
          type: "button",
          class: "audio-button",
          text: "🔊 Écouter l’extrait",
          onClick: () => speak(step.audioText, lessonVoiceOpts(1))
        }),
        h("button", {
          type: "button",
          class: "audio-button",
          text: "🐢 Écouter lentement",
          onClick: () => speak(step.audioText, lessonVoiceOpts(0.72))
        })
      )
    : null;

  setContent(els.stage,
    h("p", { class: "eyebrow", text: "MISE EN PRATIQUE" }),
    h("h2", { text: step.prompt }),
    audioRow,
    h("div", { class: "quiz-options" }, ...buttons),
    feedback
  );
}

function renderBuilderStep(step) {
  const zone = h("div", { class: "builder-zone", "aria-label": "Phrase construite" });
  const bank = h("div", { class: "builder-bank" });
  const actions = h("div", { class: "builder-actions" });
  const feedback = h("div", { class: "exercise-feedback", hidden: true, "aria-live": "polite" });

  const checkBtn = h("button", { type: "button", class: "button button-dark", text: "Vérifier ma phrase" });
  const clearBtn = h("button", { type: "button", class: "button button-outline", text: "Effacer" });

  const redraw = () => {
    if (builderSelected.length === 0) {
      setContent(zone, h("span", { class: "builder-placeholder", text: "Clique sur les mots ci-dessous pour former la phrase…" }));
    } else {
      setContent(zone, ...builderSelected.map((item, pos) =>
        h("button", {
          type: "button",
          class: "word-chip word-chip-selected",
          text: item.text,
          disabled: stepSolved,
          onClick: () => {
            builderSelected.splice(pos, 1);
            redraw();
          }
        })
      ));
    }

    const usedIds = new Set(builderSelected.map((item) => item.id));
    setContent(bank, ...builderPool.map((item) =>
      h("button", {
        type: "button",
        class: "word-chip",
        text: item.text,
        disabled: usedIds.has(item.id) || stepSolved,
        onClick: () => {
          builderSelected.push(item);
          redraw();
        }
      })
    ));

    checkBtn.disabled = builderSelected.length === 0 || stepSolved;
    clearBtn.disabled = builderSelected.length === 0 || stepSolved;
  };

  clearBtn.addEventListener("click", () => {
    builderSelected = [];
    feedback.hidden = true;
    redraw();
  });

  checkBtn.addEventListener("click", () => {
    const attempt = builderSelected.map((item) => item.text).join(" ");
    const expected = step.tokens.join(" ");
    if (attempt === expected) {
      stepSolved = true;
      feedback.hidden = false;
      feedback.className = "exercise-feedback ok";
      feedback.textContent = `Parfait : « ${expected} » — ${step.explanation}`;
      els.nextBtn.disabled = false;
      redraw();
      actions.append(h("button", {
        type: "button",
        class: "audio-button",
        text: "🔊 Écouter la phrase",
        onClick: () => speak(expected, lessonVoiceOpts(1))
      }));
    } else {
      feedback.hidden = false;
      feedback.className = "exercise-feedback hint";
      feedback.textContent = "Presque ! Vérifie l’ordre des mots ou les mots superflus, puis réessaie.";
    }
  });

  actions.append(checkBtn, clearBtn);
  setContent(els.stage,
    h("p", { class: "eyebrow", text: "CONSTRUIRE UNE PHRASE" }),
    h("h2", { text: step.prompt }),
    h("div", { class: "builder-target", text: `« ${step.french} »` }),
    zone,
    bank,
    actions,
    feedback
  );
  redraw();
}

function renderCompletionScreen() {
  completeActiveLesson(activeLesson.id);
  els.footer.hidden = true;

  const lessons = lessonsFor(getProgress().language);
  const idx = lessons.findIndex((item) => item.id === activeLesson.id);
  const nextLesson = lessons[idx + 1];

  const primaryAction = nextLesson
    ? h("button", {
        type: "button",
        class: "button button-dark",
        onClick: () => openLesson(nextLesson.id)
      }, ...withArrow(`Leçon suivante : ${nextLesson.number}`))
    : h("button", {
        type: "button",
        class: "button button-dark",
        onClick: () => {
          closeLesson();
          showView("cards");
        }
      }, ...withArrow("Réviser les flashcards"));

  setContent(els.stage,
    h("div", { class: "lesson-complete-box" },
      h("div", { class: "lesson-complete-badge", "aria-hidden": "true", text: "✓" }),
      h("p", { class: "eyebrow", text: "LEÇON VALIDÉE" }),
      h("h2", { text: `Bravo pour « ${activeLesson.title} » !` }),
      h("p", { class: "lesson-stage-intro", text: "Ta progression et ton parcours ont été mis à jour. Continue à ton rythme." }),
      h("div", { class: "choice-row choice-row-center" },
        h("button", { type: "button", class: "button button-outline", text: "Toutes les leçons", onClick: closeLesson }),
        primaryAction
      )
    )
  );
}

function renderLessonStep() {
  if (!activeLesson) return;
  cancelSpeech();
  const total = activeLesson.steps.length;
  const done = stepIndex >= total;

  els.kicker.textContent = `LEÇON ${activeLesson.number} · ${activeLesson.title.toUpperCase()}`;
  els.counter.textContent = done ? "Terminée" : `${stepIndex + 1} / ${total}`;
  els.fill.style.width = `${Math.min(stepIndex / total, 1) * 100}%`;
  setAudioStatus("");

  if (done) {
    renderCompletionScreen();
    return;
  }

  els.footer.hidden = false;
  els.prevBtn.disabled = stepIndex === 0;
  const step = activeLesson.steps[stepIndex];
  const isLast = stepIndex === total - 1;
  const nextLabel = isLast ? "Terminer la leçon" : "Continuer";
  const nextArrow = isLast ? "✓" : "→";

  if (step.type === "intro") {
    els.nextBtn.disabled = false;
    setContent(els.nextBtn, ...withArrow(nextLabel, nextArrow));
    renderIntroStep(step);
  } else if (step.type === "dialogue") {
    els.nextBtn.disabled = false;
    setContent(els.nextBtn, ...withArrow("Passer aux questions"));
    renderDialogueStep(step);
  } else if (step.type === "quiz") {
    stepSolved = false;
    els.nextBtn.disabled = true;
    setContent(els.nextBtn, ...withArrow(nextLabel, nextArrow));
    renderQuizStep(step);
  } else if (step.type === "builder") {
    stepSolved = false;
    builderSelected = [];
    builderPool = seededShuffle(
      [...step.tokens, ...(step.distractors || [])],
      `${getProgress().language}:${activeLesson.id}:${stepIndex}`
    );
    els.nextBtn.disabled = true;
    setContent(els.nextBtn, ...withArrow(nextLabel, nextArrow));
    renderBuilderStep(step);
  }
}

export function initLessons() {
  Object.assign(els, {
    catalog: $("#lessons-catalog"),
    list: $("#lesson-list"),
    player: $("#lesson-player"),
    kicker: $("#lesson-player-kicker"),
    counter: $("#lesson-step-counter"),
    fill: $("#lesson-progress-fill"),
    stage: $("#lesson-stage"),
    audioStatus: $("#lesson-audio-status"),
    footer: $("#lesson-player-footer"),
    prevBtn: $("#lesson-prev-button"),
    nextBtn: $("#lesson-next-button")
  });

  $("#lesson-back-button").addEventListener("click", closeLesson);
  els.prevBtn.addEventListener("click", () => {
    if (!activeLesson || stepIndex <= 0) return;
    stepIndex -= 1;
    renderLessonStep();
  });
  els.nextBtn.addEventListener("click", () => {
    if (!activeLesson) return;
    stepIndex += 1;
    renderLessonStep();
  });
}
