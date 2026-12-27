import { $, setContent, withArrow, plural } from "../ui/dom.js";
import { getProgress, getStorageMessage, setStorageMessage, commit, exportBackup, importBackupFile } from "../services/storage.js";
import { deckFor, lessonsFor, themes, cardIdsForTheme, LANGUAGE_META } from "../data.js";
import { todayIso } from "../core/dates.js";
import { countDue } from "../core/srs.js";
import { computeStreak, computeLevel, newCardsToday, reviewsToday } from "../core/progress.js";
import { DIFFICULTY_MODES, resolveDifficulty } from "../core/difficulty.js";
import { showView } from "../router.js";
import { startSession } from "./cards.js";
import { openLesson, closeLesson } from "./lessons.js";

const els = {};
let nextStepAction = () => showView("cards");

function recommendNext(p) {
  const lang = p.language;
  const today = todayIso();
  const due = countDue(cardIdsForTheme(lang, "all"), p.srs[lang], today);
  const lessons = lessonsFor(lang);
  const completed = new Set(p.completedLessons[lang]);

  if (due > 0) {
    return {
      icon: "▤",
      kicker: `RÉPÉTITION ESPACÉE · ${plural(due, "MOT").toUpperCase()}`,
      title: `Réviser ${plural(due, "mot dû", "mots dus")} aujourd’hui`,
      desc: "Consolide ta mémoire au bon moment pour ancrer le vocabulaire durablement.",
      cta: "Réviser maintenant",
      action: () => {
        commit((prog) => { prog.activeTheme[lang] = "all"; });
        showView("cards");
        startSession({ reset: true });
      }
    };
  }

  const uncompleted = lessons.filter((lesson) => !completed.has(lesson.id));
  const goalLesson = uncompleted.find((lesson) => lesson.goal === p.goal) || uncompleted[0];
  if (goalLesson) {
    const duration = goalLesson.kicker.split("·").pop().trim();
    return {
      icon: "✎",
      kicker: `LEÇON ${goalLesson.number} · ${duration}`,
      title: goalLesson.title,
      desc: goalLesson.summary,
      cta: "Commencer la leçon",
      action: () => openLesson(goalLesson.id)
    };
  }

  let targetTheme = themes[0];
  let minLearned = Infinity;
  const learnedSet = new Set(p.learned[lang]);
  for (const theme of themes) {
    const ids = cardIdsForTheme(lang, theme.id);
    const count = ids.filter((id) => learnedSet.has(id)).length;
    if (count < minLearned) {
      minLearned = count;
      targetTheme = theme;
    }
  }

  return {
    icon: "✦",
    kicker: `VOCABULAIRE · ${targetTheme.shortLabel.toUpperCase()}`,
    title: `Explorer « ${targetTheme.label} »`,
    desc: `${minLearned} / 50 mots appris dans ce thème. Lance une courte série de ${p.settings.sessionSize} cartes.`,
    cta: "Découvrir ce thème",
    action: () => {
      commit((prog) => { prog.activeTheme[lang] = targetTheme.id; });
      showView("cards");
      startSession({ reset: true });
    }
  };
}

export function renderDashboard() {
  if (!els.heroLanguage) return;
  const p = getProgress();
  const lang = p.language;
  const today = todayIso();
  const meta = LANGUAGE_META[lang];
  const deck = deckFor(lang);
  const lessons = lessonsFor(lang);
  const learnedCount = p.learned[lang].length;
  const completedCount = p.completedLessons[lang].length;
  const dueCount = countDue(cardIdsForTheme(lang, "all"), p.srs[lang], today);
  const newLeft = Math.max(0, p.settings.newPerDay - newCardsToday(p, lang, today));
  const streak = computeStreak(p.activityDates, today);
  const level = computeLevel(p, lang);
  const diff = resolveDifficulty(p.settings.difficulty, level);
  const name = p.settings.profileName;
  if (els.welcomeTitle) {
    els.welcomeTitle.textContent = name ? `Bonjour ${name} ! ` : "Bonjour ! ";
    const sun = document.createElement("span");
    sun.setAttribute("aria-hidden", "true");
    sun.textContent = "☀️";
    els.welcomeTitle.append(sun);
  }
  if (els.avatar) {
    els.avatar.textContent = (name ? name[0] : "M").toUpperCase();
  }
  const doneToday = reviewsToday(p, lang, today);
  const dailyGoal = p.settings.dailyGoal || 20;
  const ringRatio = Math.min(doneToday / dailyGoal, 1);
  const ringCircumference = 125.66; // 2 * pi * 20

  if (els.dailyGoalValue) {
    els.dailyGoalValue.textContent = `${doneToday} / ${dailyGoal}`;
    els.dailyGoalStatus.textContent = doneToday >= dailyGoal
      ? "Objectif quotidien atteint !"
      : `Encore ${plural(dailyGoal - doneToday, "carte")} pour ton objectif du jour`;
    els.dailyGoalRing.style.strokeDashoffset = String(ringCircumference * (1 - ringRatio));
  }

  els.goal.value = p.goal;
  if (els.difficulty) els.difficulty.value = p.settings.difficulty || "auto";
  els.heroLanguage.textContent = `${meta.upper} · ${diff.badge}${diff.manual ? "" : " (AUTO)"}`;
  els.heroGreeting.textContent = meta.greeting;
  els.heroSummary.textContent = dueCount > 0
    ? `${plural(dueCount, "mot t’attend", "mots t’attendent")} en révision espacée aujourd’hui · ${diff.shortDesc}`
    : `${diff.shortDesc} (${plural(newLeft, "nouveau mot", "nouveaux mots")} dispo. aujourd’hui)`;
  els.welcomeSubtitle.textContent = streak.studiedToday
    ? "Tu as déjà pratiqué aujourd’hui — continue si tu en as envie !"
    : "Prêt à faire un petit pas aujourd’hui ?";

  els.dueTag.textContent = dueCount > 0 ? `${dueCount} à réviser aujourd’hui` : "À jour aujourd’hui";

  els.wordsLearned.textContent = String(learnedCount);
  els.wordsUnit.textContent = ` / ${deck.length}`;
  const pct = deck.length ? Math.round((learnedCount / deck.length) * 100) : 0;
  els.wordsHint.textContent = learnedCount === 0
    ? `Commence ta première série de ${p.settings.sessionSize} mots`
    : `${pct} % du catalogue des ${deck.length} mots`;

  els.streakDays.textContent = String(streak.count);
  els.streakUnit.textContent = streak.count > 1 ? " jours" : " jour";
  if (streak.count === 0) {
    els.streakHint.textContent = "Révise aujourd’hui pour lancer ta série";
  } else if (streak.studiedToday) {
    els.streakHint.textContent = streak.best > streak.count
      ? `Série active · record : ${plural(streak.best, "jour")}`
      : "Série active aujourd’hui !";
  } else {
    els.streakHint.textContent = "Révise aujourd’hui pour maintenir ta série";
  }

  els.lessonsCompleted.textContent = String(completedCount);
  els.lessonsUnit.textContent = ` / ${lessons.length}`;
  if (completedCount === 0) els.lessonsHint.textContent = "La première t’attend";
  else if (completedCount >= lessons.length) els.lessonsHint.textContent = "Toutes les leçons terminées !";
  else els.lessonsHint.textContent = `${lessons.length - completedCount} encore à découvrir`;

  els.storageStatus.textContent = getStorageMessage();

  const rec = recommendNext(p);
  els.nextIcon.textContent = rec.icon;
  els.nextKicker.textContent = rec.kicker;
  els.nextTitle.textContent = rec.title;
  els.nextDesc.textContent = rec.desc;
  setContent(els.nextButton, ...withArrow(rec.cta));
  nextStepAction = rec.action;
}

export function initDashboard() {
  Object.assign(els, {
    goal: $("#goal-select"),
    difficulty: $("#difficulty-select"),
    welcomeTitle: $("#welcome-title"),
    avatar: $("#profile-avatar"),
    welcomeSubtitle: $("#welcome-subtitle"),
    heroLanguage: $("#hero-language"),
    heroSummary: $("#hero-summary"),
    heroGreeting: $("#hero-greeting"),
    dueTag: $("#due-summary-tag"),
    wordsLearned: $("#words-learned"),
    wordsUnit: $("#words-unit"),
    wordsHint: $("#words-hint"),
    streakDays: $("#streak-days"),
    streakUnit: $("#streak-unit"),
    streakHint: $("#streak-hint"),
    lessonsCompleted: $("#lessons-completed"),
    lessonsUnit: $("#lessons-unit"),
    lessonsHint: $("#lessons-hint"),
    storageStatus: $("#storage-status"),
    importInput: $("#import-backup"),
    nextIcon: $("#next-card-icon"),
    nextKicker: $("#next-card-kicker"),
    nextTitle: $("#next-card-title"),
    nextDesc: $("#next-card-desc"),
    nextButton: $("#next-card-button"),
    dailyGoalValue: $("#daily-goal-value"),
    dailyGoalStatus: $("#daily-goal-status"),
    dailyGoalRing: $("#daily-goal-ring-fill")
  });

  els.goal.addEventListener("change", () => {
    const goal = els.goal.value;
    commit((p) => { p.goal = goal; });
  });

  els.difficulty?.addEventListener("change", () => {
    const mode = els.difficulty.value;
    if (!DIFFICULTY_MODES.includes(mode)) return;
    commit((p) => { p.settings.difficulty = mode; });
    startSession({ reset: true });
  });

  els.nextButton.addEventListener("click", () => nextStepAction());
  $("#export-backup").addEventListener("click", exportBackup);

  els.importInput.addEventListener("change", async () => {
    const file = els.importInput.files?.[0];
    if (!file) return;
    try {
      closeLesson();
      await importBackupFile(file);
      startSession();
    } catch (error) {
      setStorageMessage(error.message || "La restauration de la sauvegarde a échoué.");
    } finally {
      els.importInput.value = "";
    }
  });
}
