export const speechSupported = typeof window !== "undefined"
  && "speechSynthesis" in window
  && typeof window.SpeechSynthesisUtterance === "function";

let voices = [];
let playbackToken = 0;

function loadVoices() {
  try {
    voices = window.speechSynthesis.getVoices() || [];
  } catch {
    voices = [];
  }
}

if (speechSupported) {
  loadVoices();
  if ("onvoiceschanged" in window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

export function pickVoice(langCode) {
  if (!voices.length) loadVoices();
  const wanted = langCode.toLowerCase();
  const base = wanted.split("-")[0];
  const normalize = (voice) => (voice.lang || "").toLowerCase().replace("_", "-");
  return voices.find((voice) => normalize(voice) === wanted)
    || voices.find((voice) => normalize(voice).startsWith(base))
    || null;
}

// Removes French hints such as "(familier)" and turns "a / b" into a pause.
export function cleanForSpeech(text) {
  return String(text || "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s*\/\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

function makeUtterance(text, lang, rate) {
  const utterance = new SpeechSynthesisUtterance(cleanForSpeech(text));
  utterance.lang = lang;
  utterance.rate = rate;
  const voice = pickVoice(lang);
  if (voice) utterance.voice = voice;
  return utterance;
}

const isInterruption = (event) => event?.error === "interrupted" || event?.error === "canceled";

export function cancelSpeech() {
  playbackToken += 1;
  if (speechSupported) window.speechSynthesis.cancel();
}

export function speak(text, { lang, rate = 1, onStatus } = {}) {
  if (!text) return;
  if (!speechSupported) {
    onStatus?.("La lecture audio n’est pas disponible dans ce navigateur.");
    return;
  }
  cancelSpeech();
  const utterance = makeUtterance(text, lang, rate);
  utterance.onerror = (event) => {
    if (!isInterruption(event)) onStatus?.("La prononciation audio n’a pas pu être lue.");
  };
  window.speechSynthesis.speak(utterance);
  onStatus?.(rate < 1 ? "Écoute lente en cours…" : "Écoute la prononciation.");
}

// Plays a list of { label, text } one after the other (dialogues).
export function speakSequence(items, { lang, rate = 0.95, onStatus, gap = 350 } = {}) {
  if (!speechSupported) {
    onStatus?.("La lecture audio n’est pas disponible dans ce navigateur.");
    return;
  }
  cancelSpeech();
  const token = playbackToken;
  let index = 0;
  const next = () => {
    if (token !== playbackToken) return;
    if (index >= items.length) {
      onStatus?.("Fin du dialogue.");
      return;
    }
    const item = items[index];
    onStatus?.(`${item.label} parle…`);
    const utterance = makeUtterance(item.text, lang, rate);
    utterance.onend = () => {
      index += 1;
      window.setTimeout(next, gap);
    };
    utterance.onerror = (event) => {
      if (!isInterruption(event)) onStatus?.("La prononciation audio n’a pas pu être lue.");
    };
    window.speechSynthesis.speak(utterance);
  };
  next();
}
