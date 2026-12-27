// Pure parsing and normalization utilities for AI chat replies and end-of-topic summary sheets.

export function extractJsonObject(raw) {
  const text = String(raw || "").trim();
  if (!text) return null;
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : text;
  try {
    const parsed = JSON.parse(candidate);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback: slice from first { to last }
  }
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(candidate.slice(start, end + 1));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function parseChatReply(raw) {
  const obj = extractJsonObject(raw);
  if (obj && typeof obj.reply === "string" && obj.reply.trim()) {
    return {
      reply: obj.reply.trim(),
      translationFr: typeof obj.translationFr === "string" ? obj.translationFr.trim() : "",
      tipFr: typeof obj.tipFr === "string" ? obj.tipFr.trim() : ""
    };
  }
  const fallback = String(raw || "").replace(/```[\s\S]*?```/g, "").trim();
  return {
    reply: fallback || "…",
    translationFr: "",
    tipFr: ""
  };
}

function cleanString(value, max = 260) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function normalizeSummaryReport(raw, meta = {}) {
  const obj = typeof raw === "string" ? (extractJsonObject(raw) || {}) : (raw && typeof raw === "object" ? raw : {});

  const mastered = Array.isArray(obj.mastered)
    ? obj.mastered.map((item) => cleanString(item, 180)).filter(Boolean).slice(0, 8)
    : [];

  const toReview = Array.isArray(obj.toReview)
    ? obj.toReview
        .map((item) => {
          if (typeof item === "string") {
            return { point: cleanString(item, 160), correction: "", explanation: "" };
          }
          if (!item || typeof item !== "object") return null;
          const point = cleanString(item.point, 160);
          const correction = cleanString(item.correction, 180);
          const explanation = cleanString(item.explanation, 240);
          if (!point && !correction) return null;
          return { point: point || "Point à consolider", correction, explanation };
        })
        .filter(Boolean)
        .slice(0, 8)
    : [];

  const vocabulary = Array.isArray(obj.vocabulary)
    ? obj.vocabulary
        .map((item) => {
          if (!item || typeof item !== "object") return null;
          const prompt = cleanString(item.prompt, 120);
          const answer = cleanString(item.answer, 120);
          if (!prompt || !answer) return null;
          return {
            prompt,
            answer,
            example: cleanString(item.example, 200),
            exampleFr: cleanString(item.exampleFr, 200)
          };
        })
        .filter(Boolean)
        .slice(0, 8)
    : [];

  return {
    id: cleanString(meta.id || obj.id, 64) || `sum-${Date.now().toString(36)}`,
    scenarioId: cleanString(meta.scenarioId || obj.scenarioId, 64) || "general",
    scenarioTitle: cleanString(meta.scenarioTitle || obj.scenarioTitle, 120) || "Conversation libre",
    date: cleanString(meta.date || obj.date, 16) || "",
    turns: Number.isInteger(meta.turns ?? obj.turns) ? (meta.turns ?? obj.turns) : 0,
    levelFeedback: cleanString(obj.levelFeedback, 320) || "Bel échange ! Continue à pratiquer régulièrement pour gagner en aisance.",
    mastered: mastered.length ? mastered : ["Participation active dans la langue cible"],
    toReview,
    vocabulary,
    nextStep: cleanString(obj.nextStep, 240) || "Révise le vocabulaire associé dans les flashcards puis refais cette thématique."
  };
}
