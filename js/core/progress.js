import { isIsoDate, todayIso, addDaysIso } from "./dates.js";
import { DEFAULT_EASE, MIN_EASE, MAX_EASE, MAX_INTERVAL } from "./srs.js";
import { normalizeSummaryReport } from "./ai-report.js";
import { DIFFICULTY_MODES } from "./difficulty.js";

export const SCHEMA_VERSION = 3;
export const LANGUAGES = ["en", "it", "es"];
export const GOALS = ["daily", "travel", "work"];
export const CHECKPOINTS = ["describe-day", "simple-conversations", "express-thoughts"];
export const SESSION_SIZES = [10, 15, 20];
export const NEW_PER_DAY_OPTIONS = [5, 10, 15, 20, 30];
export const DAILY_GOAL_OPTIONS = [10, 20, 30, 50];
export const EXERCISE_MODES = ["classic", "reverse", "typing", "qcm", "dictation"];
export const THEME_MODES = ["auto", "light", "dark"];
const LEGACY_INTERVALS = [0, 1, 3, 7, 14, 30];

const perLanguage = (factory) => Object.fromEntries(LANGUAGES.map((lang) => [lang, factory(lang)]));
const isNonNegInt = (value) => Number.isInteger(value) && value >= 0;
const clampInt = (value, min, max, fallback) =>
  (Number.isInteger(value) ? Math.min(Math.max(value, min), max) : fallback);

export function defaultSettings() {
  return {
    sessionSize: 10,
    newPerDay: 10,
    dailyGoal: 20,
    exerciseMode: "classic",
    speechRecEnabled: false,
    profileName: "",
    speechRate: 1,
    voiceUri: { en: "", it: "", es: "" },
    themeMode: "auto",
    difficulty: "auto"
  };
}

export function emptyStudy(theme = "all") {
  return {
    queue: [],
    index: 0,
    reviewQueue: [],
    answerVisible: false,
    theme,
    mode: "srs",
    date: null,
    stats: { reviewed: 0, correct: 0 }
  };
}

export function emptyProgress() {
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: null,
    language: "en",
    goal: "daily",
    settings: defaultSettings(),
    learned: perLanguage(() => []),
    srs: perLanguage(() => ({})),
    favorites: perLanguage(() => []),
    hardCards: perLanguage(() => []),
    customCards: perLanguage(() => []),
    chatSummaries: perLanguage(() => []),
    completedLessons: perLanguage(() => []),
    history: {},
    activityDates: [],
    activeTheme: perLanguage(() => "all"),
    checkpoints: perLanguage(() => Object.fromEntries(CHECKPOINTS.map((name) => [name, null]))),
    study: perLanguage(() => emptyStudy()),
    lessons: 0
  };
}

export function normalizeSrsEntry(entry, today) {
  if (!entry || typeof entry !== "object") return null;
  const reviews = isNonNegInt(entry.reviews) ? entry.reviews : 1;
  // Legacy v1/v2 Leitner format: { box, nextReview, reviews }
  if ("box" in entry && !("interval" in entry)) {
    const box = clampInt(entry.box, 0, LEGACY_INTERVALS.length - 1, 0);
    return {
      ease: DEFAULT_EASE,
      interval: LEGACY_INTERVALS[box],
      reps: box,
      lapses: 0,
      due: isIsoDate(entry.nextReview) ? entry.nextReview : today,
      last: null,
      reviews
    };
  }
  const ease = typeof entry.ease === "number" && Number.isFinite(entry.ease)
    ? Math.min(Math.max(entry.ease, MIN_EASE), MAX_EASE)
    : DEFAULT_EASE;
  return {
    ease: Math.round(ease * 100) / 100,
    interval: clampInt(entry.interval, 0, MAX_INTERVAL, 0),
    reps: clampInt(entry.reps, 0, 100000, 0),
    lapses: clampInt(entry.lapses, 0, 100000, 0),
    due: isIsoDate(entry.due) ? entry.due : today,
    last: isIsoDate(entry.last) ? entry.last : null,
    reviews
  };
}

function normalizeDayLog(day) {
  const out = {};
  if (!day || typeof day !== "object") return out;
  for (const lang of LANGUAGES) {
    const src = day[lang];
    if (!src || typeof src !== "object") continue;
    const entry = {
      r: isNonNegInt(src.r) ? src.r : 0,
      c: isNonNegInt(src.c) ? src.c : 0,
      n: isNonNegInt(src.n) ? src.n : 0,
      l: isNonNegInt(src.l) ? src.l : 0
    };
    if (entry.r || entry.c || entry.n || entry.l) out[lang] = entry;
  }
  return out;
}

// Validates and migrates any saved progress (v1, v2 or v3) against the current catalog.
export function normalizeProgress(saved, catalog = {}, today = todayIso()) {
  const src = saved && typeof saved === "object" ? saved : {};
  const deckSizes = catalog.deckSizes || {};
  const lessonIds = catalog.lessonIds || {};
  const themeIds = catalog.themeIds || [];
  const validTheme = (theme) => theme === "all" || themeIds.includes(theme);
  const out = emptyProgress();

  out.language = LANGUAGES.includes(src.language) && (deckSizes[src.language] || 0) > 0 ? src.language : "en";
  out.goal = GOALS.includes(src.goal) ? src.goal : "daily";
  out.updatedAt = typeof src.updatedAt === "string" && Number.isFinite(Date.parse(src.updatedAt))
    ? src.updatedAt
    : null;

  const settings = src.settings && typeof src.settings === "object" ? src.settings : {};
  if (SESSION_SIZES.includes(settings.sessionSize)) out.settings.sessionSize = settings.sessionSize;
  else if (SESSION_SIZES.includes(src.sessionSize)) out.settings.sessionSize = src.sessionSize;
  if (NEW_PER_DAY_OPTIONS.includes(settings.newPerDay)) out.settings.newPerDay = settings.newPerDay;
  if (DAILY_GOAL_OPTIONS.includes(settings.dailyGoal)) out.settings.dailyGoal = settings.dailyGoal;
  if (EXERCISE_MODES.includes(settings.exerciseMode)) out.settings.exerciseMode = settings.exerciseMode;
  if (settings.speechRecEnabled === true) out.settings.speechRecEnabled = true;
  if (typeof settings.profileName === "string") out.settings.profileName = settings.profileName.trim().slice(0, 32);
  if (typeof settings.speechRate === "number" && Number.isFinite(settings.speechRate)) {
    out.settings.speechRate = Math.round(Math.min(Math.max(settings.speechRate, 0.7), 1.25) * 100) / 100;
  }
  if (settings.voiceUri && typeof settings.voiceUri === "object") {
    for (const lang of LANGUAGES) {
      if (typeof settings.voiceUri[lang] === "string") out.settings.voiceUri[lang] = settings.voiceUri[lang];
    }
  }
  if (THEME_MODES.includes(settings.themeMode)) out.settings.themeMode = settings.themeMode;
  if (DIFFICULTY_MODES.includes(settings.difficulty)) out.settings.difficulty = settings.difficulty;

  if (src.history && typeof src.history === "object") {
    for (const [date, day] of Object.entries(src.history)) {
      if (!isIsoDate(date)) continue;
      const log = normalizeDayLog(day);
      if (Object.keys(log).length > 0) out.history[date] = log;
    }
  }
  const dates = new Set(Array.isArray(src.activityDates) ? src.activityDates.filter(isIsoDate) : []);
  Object.keys(out.history).forEach((date) => dates.add(date));
  out.activityDates = [...dates].sort();

  let totalLessons = 0;
  for (const lang of LANGUAGES) {
    const size = deckSizes[lang] || 0;
    const rawCustom = Array.isArray(src.customCards?.[lang]) ? src.customCards[lang] : [];
    const customIds = new Set();
    const cleanCustom = [];
    for (const item of rawCustom) {
      if (!item || typeof item !== "object") continue;
      const cid = typeof item.id === "string" && /^c-[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : null;
      const prompt = typeof item.prompt === "string" ? item.prompt.trim().slice(0, 120) : "";
      const answer = typeof item.answer === "string" ? item.answer.trim().slice(0, 120) : "";
      if (!cid || !prompt || !answer || customIds.has(cid)) continue;
      customIds.add(cid);
      cleanCustom.push({
        id: cid,
        theme: "custom",
        prompt,
        answer,
        example: typeof item.example === "string" ? item.example.trim().slice(0, 200) : "",
        exampleFr: typeof item.exampleFr === "string" ? item.exampleFr.trim().slice(0, 200) : ""
      });
    }
    out.customCards[lang] = cleanCustom;

    const validId = (id) => (Number.isInteger(id) && id >= 0 && id < size) || customIds.has(id);

    const learned = Array.isArray(src.learned?.[lang]) ? src.learned[lang] : [];
    out.learned[lang] = [...new Set(learned.filter(validId))];

    const favs = Array.isArray(src.favorites?.[lang]) ? src.favorites[lang] : [];
    out.favorites[lang] = [...new Set(favs.filter(validId))];

    const hards = Array.isArray(src.hardCards?.[lang]) ? src.hardCards[lang] : [];
    out.hardCards[lang] = [...new Set(hards.filter(validId))];

    const srs = {};
    const rawSrs = src.srs?.[lang];
    if (rawSrs && typeof rawSrs === "object") {
      for (const [key, entry] of Object.entries(rawSrs)) {
        const id = customIds.has(key) ? key : Number(key);
        if (!validId(id)) continue;
        const clean = normalizeSrsEntry(entry, today);
        if (clean) srs[id] = clean;
      }
    }
    // v1 backups only had a list of learned words: schedule them for tomorrow.
    for (const id of out.learned[lang]) {
      if (!srs[id]) {
        srs[id] = { ease: DEFAULT_EASE, interval: 1, reps: 1, lapses: 0, due: addDaysIso(today, 1), last: null, reviews: 1 };
      }
    }
    out.srs[lang] = srs;

    const allowedLessons = new Set(lessonIds[lang] || []);
    const completed = Array.isArray(src.completedLessons?.[lang]) ? src.completedLessons[lang] : [];
    out.completedLessons[lang] = [...new Set(completed.filter((id) => allowedLessons.has(id)))];
    totalLessons += out.completedLessons[lang].length;

    const rawSummaries = Array.isArray(src.chatSummaries?.[lang]) ? src.chatSummaries[lang] : [];
    out.chatSummaries[lang] = rawSummaries
      .filter((item) => item && typeof item === "object")
      .slice(0, 40)
      .map((item) => normalizeSummaryReport(item, item));

    const validThemeWithCustom = (theme) => validTheme(theme) || theme === "custom" || theme === "favorites" || theme === "hard";
    out.activeTheme[lang] = validThemeWithCustom(src.activeTheme?.[lang]) ? src.activeTheme[lang] : "all";

    for (const name of CHECKPOINTS) {
      const answer = src.checkpoints?.[lang]?.[name];
      out.checkpoints[lang][name] = answer === "yes" || answer === "no" ? answer : null;
    }

    const study = src.study?.[lang];
    const queue = Array.isArray(study?.queue) ? study.queue.filter(validId) : [];
    out.study[lang] = {
      queue,
      index: clampInt(study?.index, 0, queue.length, 0),
      reviewQueue: Array.isArray(study?.reviewQueue) ? study.reviewQueue.filter(validId) : [],
      answerVisible: study?.answerVisible === true,
      theme: validThemeWithCustom(study?.theme) ? study.theme : out.activeTheme[lang],
      mode: study?.mode === "practice" ? "practice" : "srs",
      date: isIsoDate(study?.date) ? study.date : null,
      stats: {
        reviewed: isNonNegInt(study?.stats?.reviewed) ? study.stats.reviewed : 0,
        correct: isNonNegInt(study?.stats?.correct) ? study.stats.correct : 0
      }
    };
  }

  out.lessons = totalLessons > 0 ? totalLessons : (isNonNegInt(src.lessons) ? src.lessons : 0);
  return out;
}

export function dayLog(progress, date, lang) {
  if (!progress.history[date]) progress.history[date] = {};
  const day = progress.history[date];
  if (!day[lang]) day[lang] = { r: 0, c: 0, n: 0, l: 0 };
  return day[lang];
}

export function recordActivity(progress, date) {
  if (!progress.activityDates.includes(date)) {
    progress.activityDates.push(date);
    progress.activityDates.sort();
  }
}

export function newCardsToday(progress, lang, today) {
  return progress.history[today]?.[lang]?.n || 0;
}

export function reviewsToday(progress, lang, today) {
  return progress.history[today]?.[lang]?.r || 0;
}

export function computeStreak(activityDates, today) {
  const set = new Set(activityDates);
  const studiedToday = set.has(today);
  let count = 0;
  let cursor = studiedToday ? today : addDaysIso(today, -1);
  while (set.has(cursor)) {
    count += 1;
    cursor = addDaysIso(cursor, -1);
  }
  let best = 0;
  let run = 0;
  let previous = null;
  for (const date of [...set].sort()) {
    run = previous && addDaysIso(previous, 1) === date ? run + 1 : 1;
    best = Math.max(best, run);
    previous = date;
  }
  return { count, studiedToday, best };
}

export function computeLevel(progress, lang) {
  const learnedCount = progress.learned[lang].length;
  const completedCount = progress.completedLessons[lang].length;
  const cp = progress.checkpoints[lang];
  if (learnedCount >= 300 || cp["express-thoughts"] === "yes") return "AVANCÉ";
  if (learnedCount >= 100 || completedCount >= 4 || cp["simple-conversations"] === "yes") return "INTERMÉDIAIRE";
  if (learnedCount >= 25 || completedCount >= 2 || cp["describe-day"] === "yes") return "DÉBUTANT +";
  return "DÉBUTANT";
}

export function resetLanguageProgress(progress, lang) {
  if (!LANGUAGES.includes(lang)) return;
  progress.learned[lang] = [];
  progress.srs[lang] = {};
  progress.favorites[lang] = [];
  progress.hardCards[lang] = [];
  progress.chatSummaries[lang] = [];
  progress.completedLessons[lang] = [];
  progress.activeTheme[lang] = "all";
  progress.checkpoints[lang] = Object.fromEntries(CHECKPOINTS.map((name) => [name, null]));
  progress.study[lang] = emptyStudy();
  for (const [date, day] of Object.entries(progress.history)) {
    delete day[lang];
    if (Object.keys(day).length === 0) delete progress.history[date];
  }
  progress.lessons = LANGUAGES.reduce((sum, code) => sum + progress.completedLessons[code].length, 0);
}
