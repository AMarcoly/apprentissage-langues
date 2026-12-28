import { addDaysIso, diffDaysIso, isIsoDate } from "./core/dates.js";
import {
  GRADES,
  schedule,
  buildQueue,
  buildPracticeQueue,
  dueForecast,
  nextDueDate,
  masteryLevel
} from "./core/srs.js";
import { normalizeProgress, computeStreak, computeLevel } from "./core/progress.js";
import { checkAnswer, normalizeAnswer } from "./core/match.js";
import { extractJsonObject, parseChatReply, normalizeSummaryReport } from "./core/ai-report.js";
import { mergeProgress } from "./core/merge.js";
import { resolveDifficulty, cardIdsForDifficulty } from "./core/difficulty.js";
import { evaluatePronunciation } from "./core/pronunciation.js";
import { filterByLevel, buildCloze, tokenizeSentence, isScrambleCorrect } from "./core/practice.js";
import { parseDelimitedCards, serializeToCsv, serializeToAnkiTsv } from "./core/csv.js";

const results = [];

function assert(condition, message) {
  if (!condition) throw new Error(message || "Assertion failed");
}

function assertEqual(actual, expected, label = "") {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${label ? `${label}: ` : ""}attendu ${b}, reçu ${a}`);
}

function test(name, fn) {
  try {
    fn();
    results.push({ name, pass: true });
  } catch (error) {
    results.push({ name, pass: false, error: error.message });
  }
}

// 1. Dates
test("dates: addDaysIso & diffDaysIso gèrent les changements de mois et d’année", () => {
  assertEqual(addDaysIso("2026-12-31", 1), "2027-01-01");
  assertEqual(addDaysIso("2026-03-01", -1), "2026-02-28");
  assertEqual(diffDaysIso("2026-12-27", "2027-01-03"), 7);
  assert(isIsoDate("2026-12-27") && !isIsoDate("27/12/2026"));
});

// 2. SRS SM-2 scheduling
test("srs: progression SM-2 sur 4 niveaux (Again / Hard / Good / Easy)", () => {
  const today = "2026-12-27";
  const firstGood = schedule(null, GRADES.GOOD, today);
  assertEqual(firstGood.interval, 1, "1er Good");
  assertEqual(firstGood.due, "2026-12-28");

  const secondGood = schedule(firstGood, GRADES.GOOD, "2026-12-28");
  assertEqual(secondGood.interval, 3, "2e Good");

  const thirdGood = schedule(secondGood, GRADES.GOOD, "2026-12-31");
  assert(thirdGood.interval >= 7, "3e Good >= 7 jours");

  const easy = schedule(null, GRADES.EASY, today);
  assertEqual(easy.interval, 4, "1er Easy");
  assert(easy.ease > 2.5, "Easy augmente la facilité");

  const lapse = schedule(thirdGood, GRADES.AGAIN, "2027-01-08");
  assertEqual(lapse.interval, 0, "Again remet à 0 jour");
  assertEqual(lapse.reps, 0);
  assertEqual(lapse.lapses, 1);
  assert(lapse.ease < thirdGood.ease, "Again diminue la facilité");
});

test("srs: aucune carte future n’est incluse dans buildQueue (pas de promotion anticipée)", () => {
  const today = "2026-12-27";
  const srsMap = {
    0: { ease: 2.5, interval: 7, reps: 3, lapses: 0, due: "2027-01-03", last: today, reviews: 3 },
    1: { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: "2026-12-26", last: "2026-12-25", reviews: 1 }
  };
  const queue = buildQueue({ cardIds: [0, 1, 2, 3, 4], srsMap, today, size: 10, newLimit: 2 });
  assertEqual(queue, [1, 2, 3], "due d’abord puis max 2 nouvelles, jamais la carte 0 future");
  assertEqual(nextDueDate([0, 1, 2], srsMap, today), "2027-01-03");
});

test("srs: buildPracticeQueue trie les cartes étudiées les plus fragiles en premier", () => {
  const srsMap = {
    0: { ease: 2.6, interval: 30, reps: 5, lapses: 0, due: "2027-01-20", last: "2026-12-20", reviews: 5 },
    1: { ease: 1.9, interval: 3, reps: 2, lapses: 2, due: "2026-12-30", last: "2026-12-27", reviews: 4 },
    2: { ease: 2.1, interval: 5, reps: 2, lapses: 0, due: "2027-01-01", last: "2026-12-27", reviews: 2 }
  };
  assertEqual(buildPracticeQueue({ cardIds: [0, 1, 2, 3], srsMap, size: 10 }), [1, 2, 0]);
  assertEqual(masteryLevel(srsMap[0]), "mastered");
  assertEqual(masteryLevel(null), "new");
});

test("srs: dueForecast regroupe les cartes en retard sur aujourd’hui et projette sur 7 jours", () => {
  const today = "2026-12-27";
  const srsMap = {
    0: { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: "2026-12-25", last: null, reviews: 1 },
    1: { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: "2026-12-27", last: null, reviews: 1 },
    2: { ease: 2.5, interval: 3, reps: 2, lapses: 0, due: "2026-12-29", last: null, reviews: 2 }
  };
  const forecast = dueForecast([0, 1, 2], srsMap, today, 4);
  assertEqual(forecast.map((d) => d.count), [2, 0, 1, 0]);
});

// 3. Migration & Streak
test("progress: migration d’une sauvegarde v1 (lingua-sauvegarde.json) vers le schéma v3", () => {
  const v1 = {
    language: "en",
    goal: "daily",
    learned: { en: [0], it: [], es: [] },
    checkpoints: { en: { "describe-day": null }, it: {}, es: { "describe-day": "no" } },
    study: { en: { queue: [0, 1, 2], index: 1, reviewQueue: [], answerVisible: false } },
    lessons: 0
  };
  const catalog = {
    deckSizes: { en: 500, it: 500, es: 500 },
    lessonIds: { en: ["sounds", "sentences"], it: ["sounds"], es: ["sounds"] },
    themeIds: ["salutations", "verbes"]
  };
  const migrated = normalizeProgress(v1, catalog, "2026-12-27");
  assertEqual(migrated.learned.en, [0]);
  assertEqual(migrated.srs.en[0].interval, 1);
  assertEqual(migrated.srs.en[0].due, "2026-12-28");
  assertEqual(migrated.settings.newPerDay, 10);
});

test("progress: migration d’une entrée SRS v2 Leitner ({ box, nextReview })", () => {
  const v2 = {
    language: "it",
    srs: { it: { 4: { box: 3, nextReview: "2027-01-02", reviews: 4 } } }
  };
  const catalog = {
    deckSizes: { en: 500, it: 500, es: 500 },
    lessonIds: { en: [], it: [], es: [] },
    themeIds: ["salutations"]
  };
  const migrated = normalizeProgress(v2, catalog, "2026-12-27");
  assertEqual(migrated.srs.it[4].interval, 7);
  assertEqual(migrated.srs.it[4].reps, 3);
  assertEqual(migrated.srs.it[4].due, "2027-01-02");
});

test("progress: computeStreak calcule la série active et le record", () => {
  const dates = ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-25", "2026-12-26", "2026-12-27"];
  const streak = computeStreak(dates, "2026-12-27");
  assertEqual(streak, { count: 3, studiedToday: true, best: 4 });
  const broken = computeStreak(["2026-12-20"], "2026-12-27");
  assertEqual(broken, { count: 0, studiedToday: false, best: 1 });
});

test("progress: computeLevel évolue selon les mots appris et les leçons", () => {
  const catalog = { deckSizes: { en: 500, it: 500, es: 500 }, lessonIds: { en: ["a", "b"], it: [], es: [] }, themeIds: [] };
  const p = normalizeProgress({}, catalog, "2026-12-27");
  assertEqual(computeLevel(p, "en"), "DÉBUTANT");
  p.completedLessons.en = ["a", "b"];
  assertEqual(computeLevel(p, "en"), "DÉBUTANT +");
});

test("match: tolérance aux accents, à la ponctuation, aux alternatives et petites fautes", () => {
  assertEqual(normalizeAnswer("¿Cómo está?"), "como esta");
  assert(checkAnswer("como esta", "¿Cómo está?").exact, "sans accents ni ¿?");
  assert(checkAnswer("Arrivedercci", "Arrivederci").typo, "1 faute de frappe tolérée");
  assert(!checkAnswer("Bonjour", "Goodbye").ok, "mot différent refusé");
  assert(checkAnswer("Hi", "Hi / Hello").exact, "alternative / acceptée");
});

test("ai-report: extraction JSON (avec bloc markdown) et normalisation de fiche bilan", () => {
  const raw = '```json\n{"reply":"Ciao! Come stai?","translationFr":"Salut ! Comment vas-tu ?","tipFr":""}\n```';
  const parsed = parseChatReply(raw);
  assertEqual(parsed.reply, "Ciao! Come stai?");
  assertEqual(parsed.translationFr, "Salut ! Comment vas-tu ?");

  const summary = normalizeSummaryReport(
    '{"levelFeedback":"Très bien","mastered":["Salutations"],"toReview":[{"point":"Accord","correction":"Sono pronto","explanation":"Masculin"}],"vocabulary":[{"prompt":"Merci","answer":"Grazie"}]}',
    { scenarioId: "greetings-meet", scenarioTitle: "Salutations", date: "2026-12-27", turns: 4 }
  );
  assertEqual(summary.scenarioId, "greetings-meet");
  assertEqual(summary.mastered, ["Salutations"]);
  assertEqual(summary.vocabulary.length, 1);
  assert(extractJsonObject("texte avant {\"ok\":true} texte après").ok === true);
});

test("merge: fusion intelligente hors-ligne (union des mots, leçons, carnet, fiches IA et meilleur SRS)", () => {
  const catalog = {
    deckSizes: { en: 500, it: 500, es: 500 },
    lessonIds: { en: ["sounds", "greetings", "sentences"], it: [], es: [] },
    themeIds: ["salutations"]
  };
  const local = {
    updatedAt: "2026-12-27T10:00:00.000Z",
    language: "en",
    learned: { en: [0, 1], it: [], es: [] },
    srs: {
      en: {
        0: { ease: 2.5, interval: 3, reps: 2, lapses: 0, due: "2026-12-30", last: "2026-12-27", reviews: 2 },
        1: { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: "2026-12-28", last: "2026-12-27", reviews: 1 }
      }
    },
    completedLessons: { en: ["sounds"], it: [], es: [] },
    customCards: { en: [{ id: "c-local", theme: "custom", prompt: "Salut", answer: "Hey" }], it: [], es: [] },
    history: { "2026-12-27": { en: { r: 8, c: 7, n: 2, l: 1 } } },
    activityDates: ["2026-12-27"]
  };
  const remote = {
    updatedAt: "2026-12-27T12:00:00.000Z",
    language: "it",
    learned: { en: [0, 2], it: [0], es: [] },
    srs: {
      en: {
        0: { ease: 2.65, interval: 8, reps: 3, lapses: 0, due: "2027-01-04", last: "2026-12-27", reviews: 4 },
        2: { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: "2026-12-28", last: "2026-12-27", reviews: 1 }
      }
    },
    completedLessons: { en: ["greetings"], it: [], es: [] },
    customCards: { en: [{ id: "c-remote", theme: "custom", prompt: "Merci beaucoup", answer: "Thanks a lot" }], it: [], es: [] },
    history: { "2026-12-27": { en: { r: 5, c: 5, n: 4, l: 0 } } },
    activityDates: ["2026-12-26", "2026-12-27"]
  };

  const merged = mergeProgress(local, remote, catalog, "2026-12-27");
  assertEqual(merged.language, "it", "préférence la plus récente (remote) gagnante");
  assertEqual(merged.learned.en.sort((a, b) => a - b), [0, 1, 2], "union des mots appris");
  assertEqual(merged.srs.en[0].reviews, 4, "meilleure entrée SRS conservée");
  assertEqual(merged.srs.en[1].interval, 1, "carte locale conservée");
  assertEqual(merged.srs.en[2].interval, 1, "carte distante conservée");
  assertEqual(merged.completedLessons.en.sort(), ["greetings", "sounds"], "union des leçons");
  assertEqual(merged.customCards.en.length, 2, "union du carnet personnel");
  assertEqual(merged.history["2026-12-27"].en, { r: 8, c: 7, n: 4, l: 1 }, "max par compteur journalier");
  assertEqual(merged.activityDates, ["2026-12-26", "2026-12-27"]);
});

test("difficulty: filtrage par niveau (A1, B2, Auto) et mode saisie strict B2", () => {
  const all50 = Array.from({ length: 50 }, (_, i) => i);
  const a1 = resolveDifficulty("A1", "DÉBUTANT");
  const b2 = resolveDifficulty("B2", "DÉBUTANT");
  const auto = resolveDifficulty("auto", "INTERMÉDIAIRE");

  assertEqual(cardIdsForDifficulty(all50, a1).length, 15, "A1 cible les 15 mots essentiels du thème");
  assertEqual(cardIdsForDifficulty(all50, b2).length, 25, "B2 cible les 25 mots avancés du thème");
  assertEqual(cardIdsForDifficulty(all50, auto).length, 50, "Auto conserve tout le thème");
  assertEqual(auto.code, "B1");
  assert(b2.strictTyping === true && !checkAnswer("Arrivedercci", "Arrivederci", { strict: true }).ok, "B2 refuse les fautes de frappe");
});

test("pronunciation: scoring 0-100%, alignement mot-à-mot et alternatives /", () => {
  const perfect = evaluatePronunciation(["Hello how are you"], "Hello, how are you?");
  assertEqual(perfect.score, 100, "correspondance parfaite");
  assertEqual(perfect.tier, "great");
  assert(perfect.words.every((w) => w.status === "match"), "tous les mots validés");

  const partial = evaluatePronunciation(["Hello are"], "Hello, how are you?");
  assert(partial.score > 30 && partial.score < 85, "score intermédiaire");
  assert(partial.words.some((w) => w.status === "miss"), "mots manquants détectés");

  const alt = evaluatePronunciation(["Hi"], "Hi / Hello");
  assertEqual(alt.score, 100, "alternative / acceptée");
});

test("practice: filtrage par niveau, phrase à trous (cloze) et remise en ordre", () => {
  const verbs = [{ id: "a", level: "A1" }, { id: "b", level: "A2" }, { id: "c", level: "B2" }];
  assertEqual(filterByLevel(verbs, "A1").map((v) => v.id), ["a"]);
  assertEqual(filterByLevel(verbs, "A2").map((v) => v.id), ["a", "b"]);

  const cloze = buildCloze({
    prompt: "Bonjour",
    answer: "Hello",
    example: "Hello, how are you today?",
    exampleFr: "Bonjour, comment allez-vous aujourd’hui ?"
  });
  assert(cloze && cloze.blanked.includes("______") && cloze.missing === "Hello", "trou généré sur le mot cible");

  const tokens = tokenizeSentence("I like coffee.");
  assertEqual(tokens, ["I", "like", "coffee."]);
  assert(isScrambleCorrect(["I", "like", "coffee."], "I like coffee."), "phrase reconstruite validée");
  assert(!isScrambleCorrect(["coffee.", "I", "like"], "I like coffee."), "ordre incorrect refusé");
});

test("csv: import/export CSV & Anki TSV (virgules entre guillemets et en-têtes #)", () => {
  const sample = [
    { prompt: "À bientôt", answer: "See you soon", example: "See you soon, my friend!", exampleFr: "À bientôt, mon ami !" },
    { prompt: "Bonjour", answer: "Hello", example: "", exampleFr: "" }
  ];
  const fromCsv = parseDelimitedCards(serializeToCsv(sample));
  assertEqual(fromCsv.length, 2);
  assertEqual(fromCsv[0].example, "See you soon, my friend!");

  const fromAnki = parseDelimitedCards(serializeToAnkiTsv(sample));
  assertEqual(fromAnki.length, 2);
  assertEqual(fromAnki[1].answer, "Hello");
});

// Render results
const passed = results.filter((r) => r.pass).length;
const summary = document.querySelector("#test-summary");
const list = document.querySelector("#test-list");

summary.className = `test-summary ${passed === results.length ? "pass" : "fail"}`;
summary.textContent = `${passed} / ${results.length} tests réussis`;

for (const item of results) {
  const li = document.createElement("li");
  li.className = `test-item ${item.pass ? "pass" : "fail"}`;
  li.textContent = `${item.pass ? "✓" : "✕"} ${item.name}`;
  if (!item.pass) {
    const err = document.createElement("div");
    err.className = "test-error";
    err.textContent = item.error;
    li.append(err);
  }
  list.append(li);
}
