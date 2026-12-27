export function normalizeAnswer(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’'`]/g, "'")
    .replace(/[¿?¡!.,;:…"“”()\-–—]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array(b.length + 1);
  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

// Splits alternatives such as "Hi / Hello" and strips parenthetical hints like "(le matin)".
function candidateForms(expected) {
  const cleaned = String(expected || "").replace(/\([^)]*\)/g, " ");
  const parts = cleaned.split("/").map((p) => p.trim()).filter(Boolean);
  const forms = new Set([cleaned.trim(), ...parts]);
  return [...forms].map(normalizeAnswer).filter(Boolean);
}

export function checkAnswer(input, expected, { strict = false } = {}) {
  const userNorm = normalizeAnswer(input);
  const candidates = candidateForms(expected);
  if (!userNorm || !candidates.length) {
    return { ok: false, exact: false, typo: false, distance: Infinity };
  }
  for (const target of candidates) {
    if (userNorm === target) {
      return { ok: true, exact: true, typo: false, distance: 0 };
    }
  }
  if (strict) {
    return { ok: false, exact: false, typo: false, distance: 1 };
  }
  let best = Infinity;
  for (const target of candidates) {
    const dist = levenshtein(userNorm, target);
    const maxAllowed = target.length >= 8 ? 2 : target.length >= 4 ? 1 : 0;
    if (dist <= maxAllowed && dist < best) best = dist;
  }
  if (best < Infinity) {
    return { ok: true, exact: false, typo: true, distance: best };
  }
  return { ok: false, exact: false, typo: false, distance: best };
}
