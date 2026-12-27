import { $, setContent, withArrow } from "../ui/dom.js";
import { getProgress, commit } from "../services/storage.js";
import { deckFor, cardIdsForTheme, LANGUAGE_META, GOAL_NAMES } from "../data.js";
import { todayIso } from "../core/dates.js";
import { countDue } from "../core/srs.js";
import { CHECKPOINTS } from "../core/progress.js";
import { openLesson } from "./lessons.js";

const els = {};

const CHECKPOINT_MESSAGES = {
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

export function renderPath() {
  if (!els.goal) return;
  const p = getProgress();
  const lang = p.language;
  const deck = deckFor(lang);
  const learnedCount = p.learned[lang].length;
  const dueCount = countDue(cardIdsForTheme(lang, "all"), p.srs[lang], todayIso());
  const completed = p.completedLessons[lang];

  els.goal.textContent = `${LANGUAGE_META[lang].label} · ${GOAL_NAMES[p.goal]}`;

  const soundsDone = completed.includes("sounds");
  els.step2.classList.toggle("completed", soundsDone);
  els.step2Desc.textContent = soundsDone
    ? "Leçon sur les sons et la prononciation validée."
    : "Écoute, prononciation et repères clés de la langue.";
  setContent(els.step2Action, ...withArrow(soundsDone ? "Terminé ✓ · Revoir" : "Lancer la leçon"));

  els.wordCount.textContent = String(learnedCount);
  els.wordTotal.textContent = String(deck.length);
  els.dueCount.textContent = String(dueCount);
  els.wordBar.style.width = `${Math.min((learnedCount / Math.max(deck.length, 1)) * 100, 100)}%`;
  els.step3.classList.toggle("completed", learnedCount >= deck.length && deck.length > 0);

  const sentencesDone = completed.includes("sentences");
  els.step4.classList.toggle("completed", sentencesDone);
  els.step4Desc.textContent = sentencesDone
    ? "Bases de construction de phrases validées."
    : "Assembler le vocabulaire pour parler de soi et de son quotidien.";
  setContent(els.step4Action, ...withArrow(sentencesDone ? "Terminé ✓ · Revoir" : "Lancer la leçon"));

  const answers = p.checkpoints[lang];
  let recommendation = "Commence par les sons, puis entraîne-toi à construire des phrases simples.";
  for (const name of CHECKPOINTS) {
    const answer = answers[name];
    const resultEl = $(`#${name}-result`);
    if (resultEl) resultEl.textContent = answer ? CHECKPOINT_MESSAGES[name][answer] : "";
    document.querySelectorAll(`[data-checkpoint="${name}"]`).forEach((button) => {
      const selected = button.dataset.answer === answer;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    if (answer) recommendation = CHECKPOINT_MESSAGES[name][answer];
  }
  els.nextAction.textContent = recommendation;
}

export function initPath() {
  Object.assign(els, {
    goal: $("#path-goal"),
    step2: $("#path-step-2"),
    step2Desc: $("#path-step-2-desc"),
    step2Action: $("#path-step-2-action"),
    step3: $("#path-step-3"),
    wordCount: $("#path-word-count"),
    wordTotal: $("#path-word-total"),
    dueCount: $("#path-due-count"),
    wordBar: $("#path-word-bar"),
    step4: $("#path-step-4"),
    step4Desc: $("#path-step-4-desc"),
    step4Action: $("#path-step-4-action"),
    nextAction: $("#next-action")
  });

  document.querySelectorAll("[data-open-lesson]").forEach((button) => {
    button.addEventListener("click", () => openLesson(button.dataset.openLesson));
  });

  document.querySelectorAll(".checkpoint-choice").forEach((button) => {
    button.addEventListener("click", () => {
      commit((p) => {
        p.checkpoints[p.language][button.dataset.checkpoint] = button.dataset.answer;
      });
    });
  });
}
