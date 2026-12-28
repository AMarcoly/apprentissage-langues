import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

import { addDaysIso, diffDaysIso, isIsoDate } from "../js/core/dates.js";
import { GRADES, schedule, buildQueue, buildPracticeQueue, dueForecast, nextDueDate, masteryLevel } from "../js/core/srs.js";
import { normalizeProgress, computeStreak, computeLevel } from "../js/core/progress.js";
import { checkAnswer, normalizeAnswer } from "../js/core/match.js";
import { extractJsonObject, parseChatReply, normalizeSummaryReport } from "../js/core/ai-report.js";
import { mergeProgress } from "../js/core/merge.js";
import { resolveDifficulty, cardIdsForDifficulty } from "../js/core/difficulty.js";
import { evaluatePronunciation } from "../js/core/pronunciation.js";
import { filterByLevel, buildCloze, tokenizeSentence, isScrambleCorrect } from "../js/core/practice.js";
import { parseDelimitedCards, serializeToCsv, serializeToAnkiTsv } from "../js/core/csv.js";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  ✕ ${name}\n    ${err.message}`);
  }
}

console.log("Running Lingua automated test suite...\n");

test("dates: addDaysIso, diffDaysIso, isIsoDate", () => {
  assert.equal(addDaysIso("2026-12-31", 1), "2027-01-01");
  assert.equal(addDaysIso("2026-03-01", -1), "2026-02-28");
  assert.equal(diffDaysIso("2026-12-27", "2027-01-03"), 7);
  assert.equal(isIsoDate("2026-12-27"), true);
  assert.equal(isIsoDate("27/12/2026"), false);
});

test("srs: SM-2 4-grade scheduling & no premature promotion", () => {
  const today = "2026-12-27";
  const g1 = schedule(null, GRADES.GOOD, today);
  assert.equal(g1.interval, 1);
  const g2 = schedule(g1, GRADES.GOOD, "2026-12-28");
  assert.equal(g2.interval, 3);
  const g3 = schedule(g2, GRADES.GOOD, "2026-12-31");
  assert.ok(g3.interval >= 7);
  const lapse = schedule(g3, GRADES.AGAIN, "2027-01-08");
  assert.equal(lapse.interval, 0);
  assert.equal(lapse.lapses, 1);

  const srsMap = {
    0: { ease: 2.5, interval: 7, reps: 3, lapses: 0, due: "2027-01-03", last: today, reviews: 3 },
    1: { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: "2026-12-26", last: "2026-12-25", reviews: 1 }
  };
  assert.deepEqual(buildQueue({ cardIds: [0, 1, 2, 3, 4], srsMap, today, size: 10, newLimit: 2 }), [1, 2, 3]);
  assert.equal(nextDueDate([0, 1, 2], srsMap, today), "2027-01-03");
  assert.equal(masteryLevel(srsMap[0]), "review");
  assert.equal(dueForecast([0, 1], srsMap, today, 2)[0].count, 1);
  assert.deepEqual(buildPracticeQueue({ cardIds: [0, 1], srsMap, size: 5 }), [1, 0]);
});

test("progress: v1/v2 migration, streak & level", () => {
  const catalog = { deckSizes: { en: 550, it: 550, es: 550 }, lessonIds: { en: ["sounds", "greetings"], it: [], es: [] }, themeIds: ["salutations", "idioms"] };
  const migrated = normalizeProgress({ language: "en", learned: { en: [0, 500] }, activeTheme: { en: "favorites" } }, catalog, "2026-12-27");
  assert.deepEqual(migrated.learned.en, [0, 500]);
  assert.equal(migrated.activeTheme.en, "favorites");
  assert.deepEqual(computeStreak(["2026-12-25", "2026-12-26", "2026-12-27"], "2026-12-27"), { count: 3, studiedToday: true, best: 3 });
  migrated.completedLessons.en = ["sounds", "greetings"];
  assert.equal(computeLevel(migrated, "en"), "DÉBUTANT +");
});

test("match & ai-report: normalization, typos, strict mode & JSON parsing", () => {
  assert.equal(normalizeAnswer("¿Cómo está?"), "como esta");
  assert.equal(checkAnswer("como esta", "¿Cómo está?").exact, true);
  assert.equal(checkAnswer("Arrivedercci", "Arrivederci").typo, true);
  assert.equal(checkAnswer("Arrivedercci", "Arrivederci", { strict: true }).ok, false);
  const parsed = parseChatReply('```json\n{"reply":"Ciao!","translationFr":"Salut !"}\n```');
  assert.equal(parsed.reply, "Ciao!");
  assert.equal(extractJsonObject('ok {"a":1}').a, 1);
  const sum = normalizeSummaryReport('{"mastered":["A"],"vocabulary":[{"prompt":"P","answer":"A"}]}', { scenarioId: "x", scenarioTitle: "X", date: "2026-12-27", turns: 2 });
  assert.equal(sum.vocabulary.length, 1);
});

test("merge: offline-first smart merge preserves union & best SRS", () => {
  const catalog = { deckSizes: { en: 550, it: 550, es: 550 }, lessonIds: { en: ["a", "b"], it: [], es: [] }, themeIds: ["salutations"] };
  const merged = mergeProgress(
    { updatedAt: "2026-12-27T10:00:00Z", learned: { en: [0] }, srs: { en: { 0: { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: "2026-12-28", reviews: 1 } } } },
    { updatedAt: "2026-12-27T12:00:00Z", language: "it", learned: { en: [1] }, srs: { en: { 0: { ease: 2.6, interval: 7, reps: 3, lapses: 0, due: "2027-01-03", reviews: 4 } } } },
    catalog,
    "2026-12-27"
  );
  assert.equal(merged.language, "it");
  assert.deepEqual(merged.learned.en.sort((a, b) => a - b), [0, 1]);
  assert.equal(merged.srs.en[0].reviews, 4);
});

test("difficulty: A1/B1/B2 filtering including B1/B2 idioms pack (id >= 500)", () => {
  const all550 = Array.from({ length: 550 }, (_, i) => i);
  const a1 = cardIdsForDifficulty(all550, resolveDifficulty("A1"));
  const b2 = cardIdsForDifficulty(all550, resolveDifficulty("B2"));
  assert.equal(a1.some((id) => id >= 500), false, "A1 excludes B1/B2 idioms from global deck");
  assert.equal(b2.filter((id) => id >= 500).length, 50, "B2 includes all 50 idioms");
});

test("pronunciation: 0-100% scoring, word alignment & alternatives", () => {
  const perfect = evaluatePronunciation(["Hello how are you"], "Hello, how are you?");
  assert.equal(perfect.score, 100);
  assert.equal(perfect.tier, "great");
  const partial = evaluatePronunciation(["Hello are"], "Hello, how are you?");
  assert.ok(partial.score > 30 && partial.score < 85);
  assert.equal(evaluatePronunciation(["Hi"], "Hi / Hello").score, 100);
});

test("practice: level filter, cloze & word scramble", () => {
  assert.deepEqual(filterByLevel([{ id: 1, level: "A1" }, { id: 2, level: "B2" }], "A1").map((x) => x.id), [1]);
  const cloze = buildCloze({ prompt: "Bonjour", answer: "Hello", example: "Hello, how are you?", exampleFr: "Bonjour ?" });
  assert.ok(cloze && cloze.blanked.includes("______") && cloze.missing === "Hello");
  assert.deepEqual(tokenizeSentence("I like coffee."), ["I", "like", "coffee."]);
  assert.equal(isScrambleCorrect(["I", "like", "coffee."], "I like coffee."), true);
  assert.equal(isScrambleCorrect(["coffee.", "I", "like"], "I like coffee."), false);
});

test("csv & anki: round-trip CSV/TSV parsing, quoted fields & comment headers", () => {
  const sample = [
    { prompt: "À bientôt", answer: "See you soon", example: "See you soon, my friend!", exampleFr: "À bientôt, mon ami !" },
    { prompt: "Bonjour", answer: "Hello", example: "", exampleFr: "" }
  ];
  const csv = serializeToCsv(sample);
  const fromCsv = parseDelimitedCards(csv);
  assert.equal(fromCsv.length, 2);
  assert.equal(fromCsv[0].example, "See you soon, my friend!");

  const anki = serializeToAnkiTsv(sample);
  const fromAnki = parseDelimitedCards(anki);
  assert.equal(fromAnki.length, 2);
  assert.equal(fromAnki[1].answer, "Hello");
});

test("datasets: vocab (550/lang), idioms, themes, lessons, scenarios & conjugation integrity", () => {
  const sandbox = { window: {} };
  const dataFiles = [
    "data/themes.js",
    "data/vocab-en.js",
    "data/vocab-it.js",
    "data/vocab-es.js",
    "data/idioms.js",
    "data/lessons.js",
    "data/lessons-extra.js",
    "data/scenarios.js",
    "data/conjugation.js"
  ];
  for (const rel of dataFiles) {
    vm.runInNewContext(fs.readFileSync(path.join(root, rel), "utf8"), sandbox, { filename: rel });
  }
  const data = sandbox.window.LinguaData;
  assert.equal(data.themes.length, 11, "10 core themes + idioms");
  for (const lang of ["en", "it", "es"]) {
    assert.equal(data.decks[lang].length, 550, `${lang} has 550 cards`);
    assert.equal(data.lessons[lang].length, 10, `${lang} has 10 lessons`);
    const conj = data.conjugations[lang];
    assert.ok(conj.verbs.length >= 12, `${lang} has >= 12 conjugation verbs`);
    for (const v of conj.verbs) {
      for (const t of conj.tenses) {
        assert.equal(v.tenses[t.id].length, conj.pronouns.length, `${lang}/${v.id}/${t.id}`);
      }
    }
  }
  assert.equal(data.scenarios.length, 10);
});

console.log(`\nResult: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
