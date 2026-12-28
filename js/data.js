import { LANGUAGES } from "./core/progress.js";

const raw = window.LinguaData || {};

export const themes = Array.isArray(raw.themes) ? raw.themes : [];
export const decks = raw.decks || {};
export const lessonsByLang = raw.lessons || {};
export const scenarios = Array.isArray(raw.scenarios) ? raw.scenarios : [];
export const conjugationsByLang = raw.conjugations || {};

export function conjugationsFor(lang) {
  return conjugationsByLang[lang] || { pronouns: [], tenses: [], verbs: [] };
}

export const LANGUAGE_META = {
  en: { code: "en", upper: "ANGLAIS", label: "Anglais", speech: "en-GB", greeting: "Hello!" },
  it: { code: "it", upper: "ITALIEN", label: "Italien", speech: "it-IT", greeting: "Ciao!" },
  es: { code: "es", upper: "ESPAGNOL", label: "Espagnol", speech: "es-ES", greeting: "¡Hola!" }
};

export const GOAL_NAMES = {
  daily: "Parler au quotidien",
  travel: "Voyager",
  work: "Travailler dans cette langue"
};

export function themeById(id) {
  if (id === "custom") {
    return { id: "custom", label: "Carnet personnel", shortLabel: "Carnet", description: "Tes mots et expressions ajoutés." };
  }
  if (id === "favorites") {
    return { id: "favorites", label: "Favoris ★", shortLabel: "Favoris ★", description: "Tes cartes marquées en favori." };
  }
  if (id === "hard") {
    return { id: "hard", label: "Mots difficiles ⚑", shortLabel: "Difficiles ⚑", description: "Tes cartes marquées comme difficiles." };
  }
  return themes.find((theme) => theme.id === id) || null;
}

export function deckFor(lang) {
  return decks[lang] || [];
}

export function cardById(lang, id, customCards = []) {
  if (typeof id === "string" && id.startsWith("c-")) {
    return customCards.find((card) => card.id === id) || null;
  }
  return deckFor(lang)[id] || null;
}

export function lessonsFor(lang) {
  return lessonsByLang[lang] || [];
}

const themeIdCache = new Map();
export function cardIdsForTheme(lang, themeId = "all", customCards = [], extraLists = {}) {
  if (themeId === "custom") {
    return customCards.map((card) => card.id);
  }
  if (themeId === "favorites") {
    return Array.isArray(extraLists.favorites) ? [...extraLists.favorites] : [];
  }
  if (themeId === "hard") {
    return Array.isArray(extraLists.hardCards) ? [...extraLists.hardCards] : [];
  }
  const key = `${lang}:${themeId}`;
  if (!themeIdCache.has(key)) {
    const ids = [];
    deckFor(lang).forEach((card, index) => {
      if (themeId === "all" || card.theme === themeId) ids.push(index);
    });
    themeIdCache.set(key, ids);
  }
  const base = themeIdCache.get(key);
  if (themeId === "all" && customCards.length > 0) {
    return base.concat(customCards.map((card) => card.id));
  }
  return base;
}

export function catalogInfo() {
  return {
    deckSizes: Object.fromEntries(LANGUAGES.map((lang) => [lang, deckFor(lang).length])),
    lessonIds: Object.fromEntries(LANGUAGES.map((lang) => [lang, lessonsFor(lang).map((lesson) => lesson.id)])),
    themeIds: themes.map((theme) => theme.id)
  };
}
