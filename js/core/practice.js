import { normalizeAnswer } from "./match.js";

const LEVEL_ORDER = { A1: 1, A2: 2, B1: 3, B2: 4 };

export function filterByLevel(items, difficultyCode = "auto") {
  if (!Array.isArray(items) || items.length === 0) return [];
  const cap = LEVEL_ORDER[difficultyCode];
  if (!cap) return items;
  const filtered = items.filter((item) => (LEVEL_ORDER[item.level] || 1) <= cap);
  return filtered.length > 0 ? filtered : items;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Primary word form without parenthetical hints or slash alternatives.
function primaryAnswer(answer) {
  const cleaned = String(answer || "").replace(/\([^)]*\)/g, " ").trim();
  const first = cleaned.split("/")[0].trim();
  return first || cleaned;
}

/**
 * Builds a fill-in-the-blank (cloze) exercise from a vocabulary card's example sentence.
 * Falls back to blanking the longest meaningful word if the exact answer isn't literally in the sentence.
 */
export function buildCloze(card) {
  if (!card || !card.example) return null;
  const sentence = String(card.example).trim();
  const target = primaryAnswer(card.answer);
  if (!sentence || !target) return null;

  // Try matching the full answer phrase or its main word inside the sentence.
  const candidates = [target, ...target.split(/\s+/).filter((w) => w.length >= 3)];
  let matched = null;
  for (const cand of candidates) {
    const rx = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(cand)}(?![\\p{L}\\p{N}])`, "iu");
    const m = sentence.match(rx);
    if (m) {
      matched = m[0];
      break;
    }
  }

  if (!matched) {
    // Fallback: pick the longest word (4+ letters) in the sentence.
    const words = sentence.match(/[\p{L}'’-]{4,}/gu) || [];
    if (words.length === 0) return null;
    matched = words.sort((a, b) => b.length - a.length)[0];
  }

  const rxOnce = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(matched)}(?![\\p{L}\\p{N}])`, "iu");
  const blanked = sentence.replace(rxOnce, "______");
  if (blanked === sentence) return null;

  return {
    sentence,
    blanked,
    missing: matched,
    translationFr: card.exampleFr || card.prompt || "",
    hint: card.prompt || ""
  };
}

/**
 * Splits a sentence into clean draggable/clickable word tokens for a scramble exercise.
 */
export function tokenizeSentence(sentence) {
  return String(sentence || "")
    .trim()
    .split(/\s+/)
    .map((tok) => tok.trim())
    .filter(Boolean);
}

export function isScrambleCorrect(chosenTokens, expectedSentence) {
  return normalizeAnswer(chosenTokens.join(" ")) === normalizeAnswer(expectedSentence);
}
