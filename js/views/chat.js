import { $, h, setContent, withArrow, plural } from "../ui/dom.js";
import { getProgress, commit } from "../services/storage.js";
import { scenarios, LANGUAGE_META } from "../data.js";
import { todayIso } from "../core/dates.js";
import { computeLevel, recordActivity } from "../core/progress.js";
import { DIFFICULTY_MODES, resolveDifficulty } from "../core/difficulty.js";
import {
  speak,
  speakAsync,
  cancelSpeech,
  speechSupported,
  speechRecSupported,
  listenOnce,
  stopListening
} from "../services/speech.js";
import {
  AI_PROVIDERS,
  loadAiConfig,
  sendChatTurn,
  requestHint,
  generateTopicSummary
} from "../services/ai.js";
import { showView } from "../router.js";
import { startSession } from "./cards.js";

const els = {};

let activeScenario = null;
let messages = []; // { role: "assistant"|"user", content, translationFr?, tipFr?, showTrans? }
let activeSummary = null;
let busy = false;
let listening = false;
let handsFree = false;
let voicePhase = ""; // "", "speaking", "listening", "thinking", "paused"
let currentHints = [];

const currentLang = () => getProgress().language;
const speechOpts = (rate = 1) => {
  const p = getProgress();
  return {
    lang: LANGUAGE_META[p.language].speech,
    rate: rate * (p.settings.speechRate || 1),
    voiceUri: p.settings.voiceUri?.[p.language] || "",
    onStatus: (msg) => { if (els.audioStatus) els.audioStatus.textContent = msg; }
  };
};

export function isChatOpen() {
  return Boolean(activeScenario || activeSummary);
}

export function closeChat() {
  cancelSpeech();
  stopListening();
  listening = false;
  handsFree = false;
  voicePhase = "";
  activeScenario = null;
  activeSummary = null;
  messages = [];
  currentHints = [];
  busy = false;
  renderChat();
}

function setHandsFree(enabled) {
  handsFree = Boolean(enabled);
  if (!handsFree) {
    cancelSpeech();
    stopListening();
    listening = false;
    voicePhase = "";
    renderChatRoom();
    return;
  }
  // Start by speaking the latest assistant message, then open mic.
  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  if (lastAssistant) {
    speakThenListen(lastAssistant.content);
  } else {
    beginHandsFreeListen();
  }
}

async function speakThenListen(text) {
  if (!handsFree || !activeScenario) return;
  voicePhase = "speaking";
  renderChatRoom();
  const { completed } = await speakAsync(text, speechOpts(1));
  if (!completed || !handsFree || !activeScenario) {
    if (voicePhase === "speaking") {
      voicePhase = handsFree ? "paused" : "";
      renderChatRoom();
    }
    return;
  }
  if (speechRecSupported) {
    window.setTimeout(() => {
      if (handsFree && activeScenario && !busy) beginHandsFreeListen();
    }, 320);
  } else {
    voicePhase = "paused";
    if (els.audioStatus) {
      els.audioStatus.textContent = "Lecture auto active (micro non supporté par ce navigateur — écris ta réponse).";
    }
    renderChatRoom();
  }
}

function beginHandsFreeListen() {
  if (!handsFree || !activeScenario || busy || !speechRecSupported) return;
  listening = true;
  voicePhase = "listening";
  renderChatRoom();
  let heardText = "";
  listenOnce({
    lang: LANGUAGE_META[currentLang()].speech,
    onStatus: (msg) => { if (els.audioStatus) els.audioStatus.textContent = msg; },
    onResult: (alts) => {
      heardText = (alts[0] || "").trim();
    },
    onEnd: () => {
      listening = false;
      if (!handsFree || !activeScenario) {
        voicePhase = "";
        renderChatRoom();
        return;
      }
      if (heardText) {
        els.input.value = heardText;
        handleSend();
      } else {
        voicePhase = "paused";
        renderChatRoom();
      }
    }
  });
}

function startScenario(scenario) {
  const lang = currentLang();
  const opening = scenario.opening[lang];
  activeScenario = scenario;
  activeSummary = null;
  currentHints = (scenario.starters[lang] || []).slice(0, 2);
  messages = [
    {
      role: "assistant",
      content: opening.text,
      translationFr: opening.translationFr,
      tipFr: "",
      showTrans: false
    }
  ];
  renderChat();
  els.input?.focus();
}

function openSavedSummary(summary) {
  activeScenario = null;
  activeSummary = summary;
  renderChat();
}

function addVocabToSrs(item) {
  const lang = currentLang();
  const existing = (getProgress().customCards[lang] || []).some(
    (c) => c.prompt.toLowerCase() === item.prompt.toLowerCase() && c.answer.toLowerCase() === item.answer.toLowerCase()
  );
  if (existing) return false;
  const id = `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
  commit((p) => {
    p.customCards[lang].unshift({
      id,
      theme: "custom",
      prompt: item.prompt,
      answer: item.answer,
      example: item.example || "",
      exampleFr: item.exampleFr || ""
    });
  });
  return true;
}

async function handleSend() {
  if (!activeScenario || busy) return;
  const text = els.input.value.trim();
  if (!text) return;

  const p = getProgress();
  const lang = p.language;
  const langLabel = LANGUAGE_META[lang].label;
  const diff = resolveDifficulty(p.settings.difficulty, computeLevel(p, lang));

  messages.push({ role: "user", content: text });
  els.input.value = "";
  currentHints = [];
  busy = true;
  if (handsFree) voicePhase = "thinking";
  els.errorBox.hidden = true;
  renderChatRoom();

  let replyText = "";
  try {
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    const res = await sendChatTurn({
      lang,
      langLabel,
      level: diff.label,
      difficultyStyle: diff.aiStyle,
      scenario: activeScenario,
      history
    });
    replyText = res.reply;
    messages.push({
      role: "assistant",
      content: res.reply,
      translationFr: res.translationFr,
      tipFr: res.tipFr,
      showTrans: false
    });
    commit((prog) => { recordActivity(prog, todayIso()); });
  } catch (error) {
    els.errorBox.hidden = false;
    els.errorBox.textContent = error.message || "Impossible de contacter l’IA pour le moment.";
    if (handsFree) voicePhase = "paused";
  } finally {
    busy = false;
    renderChatRoom();
    if (handsFree && replyText && activeScenario) {
      speakThenListen(replyText);
    } else {
      els.input?.focus();
    }
  }
}

async function handleHint() {
  if (!activeScenario || busy) return;
  const p = getProgress();
  const lang = p.language;
  busy = true;
  els.errorBox.hidden = true;
  renderChatRoom();
  try {
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    currentHints = await requestHint({
      lang,
      langLabel: LANGUAGE_META[lang].label,
      level: computeLevel(p, lang),
      scenario: activeScenario,
      history
    });
  } catch (error) {
    els.errorBox.hidden = false;
    els.errorBox.textContent = error.message || "Impossible de générer un indice.";
  } finally {
    busy = false;
    renderChatRoom();
  }
}

async function handleFinishAndSummarize() {
  if (!activeScenario || busy) return;
  const userTurns = messages.filter((m) => m.role === "user").length;
  if (userTurns === 0) {
    els.errorBox.hidden = false;
    els.errorBox.textContent = "Envoie au moins un message avant de générer ta fiche bilan.";
    return;
  }

  const p = getProgress();
  const lang = p.language;
  busy = true;
  els.errorBox.hidden = true;
  renderChatRoom();

  try {
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    const summary = await generateTopicSummary({
      lang,
      langLabel: LANGUAGE_META[lang].label,
      level: computeLevel(p, lang),
      scenario: activeScenario,
      history
    });
    commit((prog) => {
      prog.chatSummaries[lang].unshift(summary);
      prog.chatSummaries[lang] = prog.chatSummaries[lang].slice(0, 40);
      recordActivity(prog, todayIso());
    });
    activeScenario = null;
    activeSummary = summary;
  } catch (error) {
    els.errorBox.hidden = false;
    els.errorBox.textContent = error.message || "Impossible de générer la fiche bilan.";
  } finally {
    busy = false;
    renderChat();
  }
}

function renderCatalog() {
  const p = getProgress();
  const lang = p.language;
  const meta = LANGUAGE_META[lang];
  const cfg = loadAiConfig();
  const provider = AI_PROVIDERS[cfg.provider];
  const summaries = p.chatSummaries[lang] || [];
  const practicedIds = new Set(summaries.map((s) => s.scenarioId));

  els.langLabel.textContent = meta.label;
  if (els.difficultySelect) els.difficultySelect.value = p.settings.difficulty || "auto";
  els.providerStatus.textContent = cfg.provider === "demo"
    ? "Mode démo actif (sans clé) — configure Google Gemini, Groq ou Ollama gratuitement dans Réglages pour des conversations 100 % libres."
    : `Moteur actif : ${provider.label}`;

  setContent(els.scenarioGrid, ...scenarios.map((scenario) => {
    const done = practicedIds.has(scenario.id);
    return h("article", { class: `scenario-card${done ? " completed" : ""}` },
      h("div", { class: "scenario-head" },
        h("span", { class: "scenario-icon", "aria-hidden": "true", text: scenario.icon }),
        done ? h("span", { class: "card-srs-badge mastered", text: "Pratiquée ✓" }) : null
      ),
      h("h2", { text: scenario.title }),
      h("p", { class: "muted", text: scenario.objective }),
      h("button", {
        type: "button",
        class: `button ${done ? "button-outline" : "button-dark"} scenario-btn`,
        onClick: () => startScenario(scenario)
      }, ...withArrow(done ? "Refaire la conversation" : "Démarrer"))
    );
  }));

  if (summaries.length === 0) {
    setContent(els.historyList, h("p", { class: "muted", text: "Aucune fiche bilan enregistrée pour cette langue. Termine une conversation pour créer ta première fiche !" }));
    return;
  }

  setContent(els.historyList, ...summaries.map((sum) =>
    h("article", { class: "summary-history-row" },
      h("div", {},
        h("p", { class: "card-kicker", text: `${sum.date || "Récent"} · ${plural(sum.turns, "échange")}` }),
        h("h3", { text: sum.scenarioTitle }),
        h("p", { class: "muted", text: sum.levelFeedback })
      ),
      h("div", { class: "lexicon-actions" },
        h("button", {
          type: "button",
          class: "button button-outline",
          text: "Voir la fiche",
          onClick: () => openSavedSummary(sum)
        }),
        h("button", {
          type: "button",
          class: "icon-toggle icon-hard",
          text: "✕",
          title: "Supprimer cette fiche",
          onClick: () => commit((prog) => {
            prog.chatSummaries[lang] = prog.chatSummaries[lang].filter((item) => item.id !== sum.id);
          })
        })
      )
    )
  ));
}

function renderChatRoom() {
  if (!activeScenario) return;
  const p = getProgress();
  const lang = p.language;
  const userTurns = messages.filter((m) => m.role === "user").length;

  const diff = resolveDifficulty(p.settings.difficulty, computeLevel(p, lang));
  els.roomTitle.textContent = `${activeScenario.icon} ${activeScenario.title}`;
  els.roomMeta.textContent = `${LANGUAGE_META[lang].label} · ${diff.label} · ${plural(userTurns, "échange")}`;
  els.finishBtn.disabled = busy;
  els.hintBtn.disabled = busy;
  els.sendBtn.disabled = busy;
  els.input.disabled = busy;
  els.micBtn.hidden = !(speechRecSupported && p.settings.speechRecEnabled);
  if (els.handsFreeBtn) {
    els.handsFreeBtn.hidden = !speechSupported;
    els.handsFreeBtn.classList.toggle("active", handsFree);
    els.handsFreeBtn.setAttribute("aria-pressed", String(handsFree));
    els.handsFreeBtn.textContent = handsFree ? "🎧 Mains-libres : ON" : "🎧 Mains-libres";
  }
  if (els.voiceBanner) {
    els.voiceBanner.hidden = !handsFree;
    const labels = {
      speaking: "🔊 Le tuteur parle… écoute puis réponds à voix haute.",
      listening: "🎙️ À toi de parler… (envoi automatique dès que tu finis)",
      thinking: "✦ Le tuteur prépare sa réponse…",
      paused: speechRecSupported
        ? "⏸ En pause — clique sur « Parler » pour reprendre l’échange vocal."
        : "🔊 Lecture audio automatique active."
    };
    if (els.voiceBannerText) els.voiceBannerText.textContent = labels[voicePhase] || labels.paused;
    if (els.voiceResumeBtn) els.voiceResumeBtn.hidden = !(speechRecSupported && voicePhase === "paused");
  }

  const bubbles = messages.map((msg) => {
    if (msg.role === "user") {
      return h("div", { class: "chat-bubble user" },
        h("p", { class: "chat-text", text: msg.content })
      );
    }
    const transEl = msg.translationFr
      ? h("p", { class: "chat-translation", text: msg.translationFr, hidden: !msg.showTrans })
      : null;
    const tipEl = msg.tipFr
      ? h("p", { class: "chat-tip", text: `💡 ${msg.tipFr}` })
      : null;

    const actions = [
      h("button", {
        type: "button",
        class: "audio-button",
        text: "🔊",
        "aria-label": "Écouter ce message",
        onClick: () => speak(msg.content, speechOpts(1))
      }),
      h("button", {
        type: "button",
        class: "audio-button",
        text: "🐢",
        "aria-label": "Écouter lentement",
        onClick: () => speak(msg.content, speechOpts(0.72))
      })
    ];
    if (msg.translationFr) {
      actions.push(h("button", {
        type: "button",
        class: "audio-button",
        text: msg.showTrans ? "Masquer FR" : "Traduire",
        onClick: () => {
          msg.showTrans = !msg.showTrans;
          renderChatRoom();
        }
      }));
    }

    return h("div", { class: "chat-bubble assistant" },
      h("p", { class: "chat-text", text: msg.content }),
      transEl,
      tipEl,
      h("div", { class: "chat-bubble-actions" }, ...actions)
    );
  });

  if (busy) {
    bubbles.push(h("div", { class: "chat-bubble assistant chat-typing" },
      h("p", { class: "chat-text", text: "Le tuteur réfléchit…" })
    ));
  }

  setContent(els.messages, ...bubbles);
  els.messages.scrollTop = els.messages.scrollHeight;

  if (currentHints.length > 0) {
    els.hintsBox.hidden = false;
    setContent(els.hintsBox,
      h("span", { class: "card-kicker", text: "IDÉES POUR RÉPONDRE" }),
      h("div", { class: "hint-chips" }, ...currentHints.map((hint) =>
        h("button", {
          type: "button",
          class: "word-chip",
          title: hint.translationFr || "",
          onClick: () => {
            els.input.value = hint.text;
            els.input.focus();
          }
        }, hint.text, hint.translationFr ? h("small", { class: "hint-fr", text: ` (${hint.translationFr})` }) : null)
      ))
    );
  } else {
    els.hintsBox.hidden = true;
  }
}

function renderSummarySheet() {
  if (!activeSummary) return;
  const p = getProgress();
  const lang = p.language;
  const sum = activeSummary;
  const customCards = p.customCards[lang] || [];
  const isInSrs = (v) => customCards.some(
    (c) => c.prompt.toLowerCase() === v.prompt.toLowerCase() && c.answer.toLowerCase() === v.answer.toLowerCase()
  );

  const masteredList = h("ul", { class: "report-list" },
    ...sum.mastered.map((item) => h("li", { text: item }))
  );

  const reviewContent = sum.toReview.length === 0
    ? h("p", { class: "muted", text: "Aucune erreur majeure relevée pendant cet échange !" })
    : h("div", { class: "report-review-list" }, ...sum.toReview.map((item) =>
        h("div", { class: "report-review-item" },
          h("strong", { text: item.point }),
          item.correction ? h("p", { class: "report-correction", text: `✓ ${item.correction}` }) : null,
          item.explanation ? h("p", { class: "muted", text: item.explanation }) : null
        )
      ));

  const vocabItems = sum.vocabulary.map((item) => {
    const added = isInSrs(item);
    return h("div", { class: "report-vocab-row" },
      h("div", {},
        h("strong", { text: item.prompt }),
        h("span", { class: "lexicon-sep", text: " → " }),
        h("span", { class: "lexicon-answer", text: item.answer }),
        item.example ? h("p", { class: "muted", text: `${item.example}${item.exampleFr ? ` — ${item.exampleFr}` : ""}` }) : null
      ),
      h("div", { class: "lexicon-actions" },
        h("button", {
          type: "button",
          class: "audio-button",
          text: "🔊",
          "aria-label": `Écouter ${item.answer}`,
          onClick: () => speak(item.answer, speechOpts(1))
        }),
        h("button", {
          type: "button",
          class: `button ${added ? "button-outline" : "button-dark"}`,
          disabled: added,
          text: added ? "Dans ton carnet ✓" : "+ Carnet SRS",
          onClick: () => {
            addVocabToSrs(item);
            renderSummarySheet();
          }
        })
      )
    );
  });

  const addAllBtn = sum.vocabulary.some((v) => !isInSrs(v))
    ? h("button", {
        type: "button",
        class: "button button-dark",
        text: "Tout ajouter au carnet SRS",
        onClick: () => {
          sum.vocabulary.forEach(addVocabToSrs);
          renderSummarySheet();
        }
      })
    : null;

  setContent(els.summaryContent,
    h("p", { class: "eyebrow", text: `FICHE BILAN · ${sum.date || todayIso()} · ${plural(sum.turns, "ÉCHANGE").toUpperCase()}` }),
    h("h2", { text: sum.scenarioTitle }),
    h("p", { class: "lesson-stage-intro", text: sum.levelFeedback }),

    h("div", { class: "report-section" },
      h("h3", { text: "✓ Points maîtrisés" }),
      masteredList
    ),

    h("div", { class: "report-section" },
      h("h3", { text: "↻ Révisions à faire" }),
      reviewContent
    ),

    sum.vocabulary.length > 0
      ? h("div", { class: "report-section" },
          h("div", { class: "report-vocab-head" },
            h("h3", { text: "▤ Vocabulaire recommandé" }),
            addAllBtn
          ),
          h("div", { class: "report-vocab-list" }, ...vocabItems)
        )
      : null,

    h("div", { class: "path-next" },
      h("span", { class: "lesson-icon", "aria-hidden": "true", text: "✦" }),
      h("div", {},
        h("p", { class: "card-kicker", text: "PROCHAINE ÉTAPE CONSEILLÉE" }),
        h("p", { text: sum.nextStep })
      ),
      h("button", {
        type: "button",
        class: "button button-dark",
        onClick: () => {
          closeChat();
          commit((prog) => { prog.activeTheme[lang] = "custom"; });
          showView("cards");
          startSession({ reset: true });
        }
      }, ...withArrow("Réviser mon carnet"))
    )
  );
}

export function renderChat() {
  if (!els.catalog) return;
  const inRoom = Boolean(activeScenario);
  const inSummary = Boolean(activeSummary);
  els.catalog.hidden = inRoom || inSummary;
  els.room.hidden = !inRoom;
  els.summary.hidden = !inSummary;

  if (inRoom) renderChatRoom();
  else if (inSummary) renderSummarySheet();
  else renderCatalog();
}

export function initChat() {
  Object.assign(els, {
    catalog: $("#chat-catalog"),
    langLabel: $("#chat-lang-label"),
    difficultySelect: $("#chat-difficulty-select"),
    providerStatus: $("#chat-provider-status"),
    scenarioGrid: $("#chat-scenario-grid"),
    historyList: $("#chat-history-list"),
    room: $("#chat-room"),
    roomTitle: $("#chat-room-title"),
    roomMeta: $("#chat-room-meta"),
    messages: $("#chat-messages"),
    hintsBox: $("#chat-hints"),
    errorBox: $("#chat-error"),
    audioStatus: $("#chat-audio-status"),
    form: $("#chat-form"),
    input: $("#chat-input"),
    sendBtn: $("#chat-send-button"),
    micBtn: $("#chat-mic-button"),
    hintBtn: $("#chat-hint-button"),
    finishBtn: $("#chat-finish-button"),
    handsFreeBtn: $("#chat-handsfree-button"),
    voiceBanner: $("#chat-voice-banner"),
    voiceBannerText: $("#chat-voice-banner-text"),
    voiceResumeBtn: $("#chat-voice-resume-button"),
    voiceStopBtn: $("#chat-voice-stop-button"),
    summary: $("#chat-summary"),
    summaryContent: $("#chat-summary-content")
  });

  $("#chat-open-settings").addEventListener("click", () => showView("settings"));
  els.handsFreeBtn?.addEventListener("click", () => setHandsFree(!handsFree));
  els.voiceResumeBtn?.addEventListener("click", () => beginHandsFreeListen());
  els.voiceStopBtn?.addEventListener("click", () => setHandsFree(false));
  els.difficultySelect?.addEventListener("change", () => {
    const mode = els.difficultySelect.value;
    if (!DIFFICULTY_MODES.includes(mode)) return;
    commit((p) => { p.settings.difficulty = mode; });
  });
  $("#chat-back-button").addEventListener("click", closeChat);
  $("#chat-summary-back").addEventListener("click", closeChat);
  els.hintBtn.addEventListener("click", handleHint);
  els.finishBtn.addEventListener("click", handleFinishAndSummarize);

  els.form.addEventListener("submit", (event) => {
    event.preventDefault();
    handleSend();
  });

  els.micBtn.addEventListener("click", () => {
    if (listening) {
      stopListening();
      listening = false;
      els.micBtn.textContent = "🎙️";
      return;
    }
    listening = true;
    els.micBtn.textContent = "⏹";
    listenOnce({
      lang: LANGUAGE_META[currentLang()].speech,
      onStatus: (msg) => { els.audioStatus.textContent = msg; },
      onResult: (alts) => {
        if (alts[0]) {
          els.input.value = els.input.value ? `${els.input.value} ${alts[0]}` : alts[0];
          els.input.focus();
        }
      },
      onEnd: () => {
        listening = false;
        els.micBtn.textContent = "🎙️";
      }
    });
  });
}
