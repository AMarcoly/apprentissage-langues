export const DIFFICULTY_MODES = ["auto", "A1", "A2", "B1", "B2"];

export const DIFFICULTY_PROFILES = {
  A1: {
    code: "A1",
    label: "A1 · Débutant",
    badge: "A1 · DÉBUTANT",
    shortDesc: "150 mots essentiels, audio doux (90 %), IA très accessible.",
    minPos: 0,
    maxPos: 15,
    strictTyping: false,
    rateFactor: 0.9,
    recommendedMode: "classic",
    aiStyle: "phrases très courtes (1 à 2 phrases), vocabulaire A1 de base, temps présent uniquement, ton très encourageant",
    lessonIds: ["sounds", "greetings", "sentences", "dialogue"]
  },
  A2: {
    code: "A2",
    label: "A2 · Élémentaire",
    badge: "A2 · ÉLÉMENTAIRE",
    shortDesc: "300 mots courants, situations du quotidien, audio normal.",
    minPos: 0,
    maxPos: 30,
    strictTyping: false,
    rateFactor: 1.0,
    recommendedMode: "qcm",
    aiStyle: "phrases simples et naturelles du quotidien (2 phrases), présent et passé proche, petits conseils ciblés",
    lessonIds: ["travel-cafe", "numbers-time", "past-basics", "dialogue"]
  },
  B1: {
    code: "B1",
    label: "B1 · Intermédiaire",
    badge: "B1 · INTERMÉDIAIRE",
    shortDesc: "Vocabulaire intermédiaire (420 mots), saisie & expressions variées.",
    minPos: 10,
    maxPos: 42,
    strictTyping: false,
    rateFactor: 1.0,
    recommendedMode: "typing",
    aiStyle: "conversation fluide (2 à 3 phrases), connecteurs, opinions et nuances, reformulations naturelles",
    lessonIds: ["daily-life", "past-basics", "questions", "restaurant-health"]
  },
  B2: {
    code: "B2",
    label: "B2 · Avancé",
    badge: "B2 · AVANCÉ",
    shortDesc: "Mots avancés en priorité, saisie exigeante (zéro faute), IA en immersion.",
    minPos: 25,
    maxPos: 50,
    strictTyping: true,
    rateFactor: 1.05,
    recommendedMode: "typing",
    aiStyle: "immersion complète, vocabulaire idiomatique et nuancé, questions ouvertes exigeantes, corrections précises sur la syntaxe et le registre",
    lessonIds: ["daily-life", "questions", "restaurant-health"]
  }
};

const LEVEL_TO_CEFR = {
  "DÉBUTANT": "A1",
  "DÉBUTANT +": "A2",
  "INTERMÉDIAIRE": "B1",
  "AVANCÉ": "B2"
};

export function resolveDifficulty(setting, autoLevelName = "DÉBUTANT") {
  if (setting && DIFFICULTY_PROFILES[setting]) {
    return { ...DIFFICULTY_PROFILES[setting], manual: true };
  }
  const code = LEVEL_TO_CEFR[autoLevelName] || "A1";
  return { ...DIFFICULTY_PROFILES[code], manual: false };
}

// Filters and orders catalog card IDs according to the chosen difficulty level.
// In "auto" mode, all cards remain available in frequency order.
// In manual mode (A1..B2), focuses on the matching difficulty band within each 50-word theme.
export function cardIdsForDifficulty(cardIds, profile) {
  if (!profile || !profile.manual) return cardIds;
  const matched = [];
  for (const id of cardIds) {
    if (typeof id === "string") {
      matched.push(id); // always keep custom notebook cards
      continue;
    }
    // Idioms & phrasal verbs pack (indices >= 500) targets B1/B2
    if (id >= 500) {
      if (profile.code === "B1" || profile.code === "B2") matched.push(id);
      continue;
    }
    const posInTheme = id % 50;
    if (posInTheme >= profile.minPos && posInTheme < profile.maxPos) {
      matched.push(id);
    }
  }
  return matched.length > 0 ? matched : cardIds;
}
