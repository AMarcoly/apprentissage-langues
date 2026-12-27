import { LANGUAGES } from "./core/progress.js";

const raw = window.LinguaData || {};

export const themes = Array.isArray(raw.themes) ? raw.themes : [];
export const decks = raw.decks || {};
export const lessonsByLang = raw.lessons || {};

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
  return themes.find((theme) => theme.id === id) || null;
}

export function deckFor(lang) {
  return decks[lang] || [];
}

export function lessonsFor(lang) {
  return lessonsByLang[lang] || [];
}

const themeIdCache = new Map();
export function cardIdsForTheme(lang, themeId = "all") {
  const key = `${lang}:${themeId}`;
  if (!themeIdCache.has(key)) {
    const ids = [];
    deckFor(lang).forEach((card, index) => {
      if (themeId === "all" || card.theme === themeId) ids.push(index);
    });
    themeIdCache.set(key, ids);
  }
  return themeIdCache.get(key);
}

export function catalogInfo() {
  return {
    deckSizes: Object.fromEntries(LANGUAGES.map((lang) => [lang, deckFor(lang).length])),
    lessonIds: Object.fromEntries(LANGUAGES.map((lang) => [lang, lessonsFor(lang).map((lesson) => lesson.id)])),
    themeIds: themes.map((theme) => theme.id)
  };
}
