export const speechSupported = typeof window !== "undefined"
  && "speechSynthesis" in window
  && typeof window.SpeechSynthesisUtterance === "function";

const SpeechRecCtor = typeof window !== "undefined"
  ? (window.SpeechRecognition || window.webkitSpeechRecognition || null)
  : null;

export const speechRecSupported = Boolean(SpeechRecCtor);

let activeRecognition = null;

export function stopListening() {
  if (activeRecognition) {
    try { activeRecognition.abort(); } catch { /* ignore */ }
    activeRecognition = null;
  }
}

export function listenOnce({ lang, onResult, onStatus, onEnd } = {}) {
  if (!SpeechRecCtor) {
    onStatus?.("La reconnaissance vocale n’est pas disponible dans ce navigateur.");
    onEnd?.();
    return;
  }
  cancelSpeech();
  stopListening();
  const rec = new SpeechRecCtor();
  activeRecognition = rec;
  rec.lang = lang;
  rec.interimResults = false;
  rec.maxAlternatives = 3;

  rec.onstart = () => onStatus?.("Écoute en cours… prononce le mot.");
  rec.onresult = (event) => {
    const alts = Array.from(event.results?.[0] || []).map((r) => r.transcript).filter(Boolean);
    onResult?.(alts);
  };
  rec.onerror = (event) => {
    if (event.error === "not-allowed") onStatus?.("Accès au microphone refusé.");
    else if (event.error === "no-speech") onStatus?.("Aucune voix détectée, réessaie.");
    else if (event.error !== "aborted") onStatus?.("Reconnaissance vocale interrompue.");
  };
  rec.onend = () => {
    if (activeRecognition === rec) activeRecognition = null;
    onEnd?.();
  };
  try {
    rec.start();
  } catch {
    activeRecognition = null;
    onStatus?.("Impossible de démarrer le microphone.");
    onEnd?.();
  }
}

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

export function getVoicesForLang(langCode) {
  if (!voices.length) loadVoices();
  const base = String(langCode || "").toLowerCase().split("-")[0];
  return voices.filter((voice) => (voice.lang || "").toLowerCase().replace("_", "-").startsWith(base));
}

export function pickVoice(langCode, preferredUri = "") {
  if (!voices.length) loadVoices();
  if (preferredUri) {
    const chosen = voices.find((v) => v.voiceURI === preferredUri);
    if (chosen) return chosen;
  }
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

function makeUtterance(text, lang, rate, voiceUri = "") {
  const utterance = new SpeechSynthesisUtterance(cleanForSpeech(text));
  utterance.lang = lang;
  utterance.rate = Math.min(Math.max(rate, 0.5), 1.5);
  const voice = pickVoice(lang, voiceUri);
  if (voice) utterance.voice = voice;
  return utterance;
}

const isInterruption = (event) => event?.error === "interrupted" || event?.error === "canceled";

export function cancelSpeech() {
  playbackToken += 1;
  if (speechSupported) window.speechSynthesis.cancel();
}

export function speak(text, { lang, rate = 1, voiceUri = "", onStatus } = {}) {
  if (!text) return;
  if (!speechSupported) {
    onStatus?.("La lecture audio n’est pas disponible dans ce navigateur.");
    return;
  }
  cancelSpeech();
  const utterance = makeUtterance(text, lang, rate, voiceUri);
  utterance.onerror = (event) => {
    if (!isInterruption(event)) onStatus?.("La prononciation audio n’a pas pu être lue.");
  };
  window.speechSynthesis.speak(utterance);
  onStatus?.(rate < 0.85 ? "Écoute lente en cours…" : "Écoute la prononciation.");
}

// Promise-based speech playback for hands-free voice chat and passive listening.
export function speakAsync(text, { lang, rate = 1, voiceUri = "", onStatus } = {}) {
  return new Promise((resolve) => {
    const cleaned = cleanForSpeech(text);
    if (!cleaned || !speechSupported) {
      if (!speechSupported) onStatus?.("La lecture audio n’est pas disponible dans ce navigateur.");
      resolve({ completed: false });
      return;
    }
    cancelSpeech();
    const token = playbackToken;
    const utterance = makeUtterance(cleaned, lang, rate, voiceUri);
    let settled = false;
    const done = (completed) => {
      if (settled) return;
      settled = true;
      resolve({ completed: completed && token === playbackToken });
    };
    utterance.onend = () => done(true);
    utterance.onerror = (event) => {
      if (!isInterruption(event)) onStatus?.("La prononciation audio n’a pas pu être lue.");
      done(false);
    };
    window.speechSynthesis.speak(utterance);
  });
}

// Plays a short pause that aborts cleanly if cancelSpeech() is called.
export function waitSpeechGap(ms, tokenSnapshot) {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(tokenSnapshot === playbackToken), ms);
  });
}

export function currentSpeechToken() {
  return playbackToken;
}

// Plays a list of { label, text } one after the other (dialogues).
export function speakSequence(items, { lang, rate = 0.95, voiceUri = "", onStatus, gap = 350 } = {}) {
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
    const utterance = makeUtterance(item.text, lang, rate, voiceUri);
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
