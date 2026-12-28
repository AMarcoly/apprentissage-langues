import { normalizeAnswer, levenshtein } from "./match.js";

function splitWords(text) {
  return normalizeAnswer(text).split(" ").filter(Boolean);
}

// Strips parenthetical hints like "(familier)" and returns all slash alternatives.
function expectedVariants(expected) {
  const cleaned = String(expected || "").replace(/\([^)]*\)/g, " ").trim();
  const parts = cleaned.split("/").map((p) => p.trim()).filter(Boolean);
  return parts.length > 0 ? parts : [cleaned];
}

function scoreSingle(spoken, target) {
  const spokenNorm = normalizeAnswer(spoken);
  const targetNorm = normalizeAnswer(target);
  if (!spokenNorm || !targetNorm) {
    return {
      score: 0,
      words: splitWords(target).map((w) => ({ word: w, status: "miss" }))
    };
  }

  const targetWords = targetNorm.split(" ").filter(Boolean);
  const spokenWords = spokenNorm.split(" ").filter(Boolean);

  // Character-level similarity (0..1)
  const maxLen = Math.max(spokenNorm.length, targetNorm.length);
  const charSim = maxLen ? Math.max(0, 1 - levenshtein(spokenNorm, targetNorm) / maxLen) : 0;

  // Word-by-word alignment against spoken tokens
  const used = new Set();
  const words = targetWords.map((tw) => {
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < spokenWords.length; i += 1) {
      if (used.has(i)) continue;
      const dist = levenshtein(tw, spokenWords[i]);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    const maxClose = tw.length >= 6 ? 2 : tw.length >= 3 ? 1 : 0;
    if (bestIdx !== -1 && bestDist === 0) {
      used.add(bestIdx);
      return { word: tw, heard: spokenWords[bestIdx], status: "match" };
    }
    if (bestIdx !== -1 && bestDist <= maxClose) {
      used.add(bestIdx);
      return { word: tw, heard: spokenWords[bestIdx], status: "close" };
    }
    return { word: tw, heard: "", status: "miss" };
  });

  const wordPoints = words.reduce((acc, w) => acc + (w.status === "match" ? 1 : w.status === "close" ? 0.65 : 0), 0);
  const wordSim = targetWords.length ? wordPoints / targetWords.length : charSim;

  const combined = Math.round((charSim * 0.45 + wordSim * 0.55) * 100);
  return { score: Math.min(100, Math.max(0, combined)), words };
}

/**
 * Evaluates speech recognition alternatives against an expected phrase/word.
 * Returns { score (0..100), tier ("great"|"good"|"retry"), heard, expected, words, feedback }.
 */
export function evaluatePronunciation(alternatives, expected) {
  const alts = Array.isArray(alternatives) ? alternatives.filter(Boolean) : [String(alternatives || "")].filter(Boolean);
  const variants = expectedVariants(expected);

  let best = {
    score: 0,
    heard: alts[0] || "",
    expected: variants[0] || String(expected || ""),
    words: splitWords(variants[0] || expected).map((w) => ({ word: w, status: "miss" }))
  };

  for (const heard of alts) {
    for (const target of variants) {
      const res = scoreSingle(heard, target);
      if (res.score > best.score) {
        best = { score: res.score, heard, expected: target, words: res.words };
      }
    }
  }

  let tier = "retry";
  let verdict = "À retravailler";
  if (best.score >= 88) {
    tier = "great";
    verdict = "Excellente prononciation !";
  } else if (best.score >= 68) {
    tier = "good";
    verdict = "Bien compris ! Encore un petit effort sur l’articulation.";
  }

  const missed = best.words.filter((w) => w.status === "miss").map((w) => w.word);
  const close = best.words.filter((w) => w.status === "close").map((w) => w.word);
  let tip = "";
  if (missed.length > 0) {
    tip = `À réarticuler : ${missed.slice(0, 3).join(", ")}.`;
  } else if (close.length > 0) {
    tip = `Presque parfait sur : ${close.slice(0, 3).join(", ")}.`;
  }

  return {
    ...best,
    tier,
    verdict,
    tip
  };
}
