import { parseChatReply, normalizeSummaryReport, extractJsonObject } from "../core/ai-report.js";
import { todayIso } from "../core/dates.js";

// Stored separately from progress so exported JSON backups never leak API keys.
const AI_CONFIG_KEY = "lingua-ai-config-v1";

export const AI_PROVIDERS = {
  demo: {
    id: "demo",
    label: "Mode démo guidé (sans clé)",
    defaultModel: "demo",
    needsKey: false,
    help: "Permet de tester l’interface et les fiches bilans immédiatement sans créer de compte."
  },
  gemini: {
    id: "gemini",
    label: "Google Gemini (gratuit — Google AI Studio)",
    defaultModel: "gemini-2.5-flash",
    needsKey: true,
    help: "Crée une clé gratuite sur aistudio.google.com/apikey. La clé reste uniquement dans ce navigateur."
  },
  groq: {
    id: "groq",
    label: "Groq (gratuit — Llama 3.3 70B)",
    defaultModel: "llama-3.3-70b-versatile",
    needsKey: true,
    help: "Crée une clé gratuite sur console.groq.com/keys. Très rapide, reste uniquement dans ce navigateur."
  },
  ollama: {
    id: "ollama",
    label: "Ollama (local sur ton ordinateur)",
    defaultModel: "llama3.2",
    needsKey: false,
    help: "100 % gratuit et hors-ligne. Lance Ollama avec OLLAMA_ORIGINS=* sur http://localhost:11434."
  }
};

export function defaultAiConfig() {
  return {
    provider: "demo",
    apiKey: "",
    model: "",
    ollamaUrl: "http://localhost:11434"
  };
}

export function loadAiConfig() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(AI_CONFIG_KEY) || "{}");
    const provider = AI_PROVIDERS[raw.provider] ? raw.provider : "demo";
    return {
      provider,
      apiKey: typeof raw.apiKey === "string" ? raw.apiKey.trim() : "",
      model: typeof raw.model === "string" ? raw.model.trim() : "",
      ollamaUrl: typeof raw.ollamaUrl === "string" && raw.ollamaUrl.trim()
        ? raw.ollamaUrl.trim().replace(/\/+$/, "")
        : "http://localhost:11434"
    };
  } catch {
    return defaultAiConfig();
  }
}

export function saveAiConfig(next) {
  const clean = {
    provider: AI_PROVIDERS[next.provider] ? next.provider : "demo",
    apiKey: String(next.apiKey || "").trim(),
    model: String(next.model || "").trim(),
    ollamaUrl: String(next.ollamaUrl || "http://localhost:11434").trim().replace(/\/+$/, "")
  };
  try {
    window.localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage errors
  }
  return clean;
}

function activeModel(config) {
  return config.model || AI_PROVIDERS[config.provider].defaultModel;
}

function isSafeLocalOrHttpsUrl(raw) {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:") return true;
    return parsed.protocol === "http:" && (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");
  } catch {
    return false;
  }
}

async function callGemini(config, systemPrompt, messages, { temperature = 0.6, jsonMode = false } = {}) {
  if (!config.apiKey) throw new Error("Ajoute ta clé API gratuite Google Gemini dans Réglages.");
  const model = activeModel(config);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }]
  }));
  const body = {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents,
    generationConfig: {
      temperature,
      ...(jsonMode ? { responseMimeType: "application/json" } : {})
    }
  };
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": config.apiKey
    },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `Erreur Gemini (${res.status}). Vérifie ta clé ou le modèle.`);
  }
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

async function callGroq(config, systemPrompt, messages, { temperature = 0.6, jsonMode = false } = {}) {
  if (!config.apiKey) throw new Error("Ajoute ta clé API gratuite Groq dans Réglages.");
  const model = activeModel(config);
  const body = {
    model,
    temperature,
    messages: [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content }))
    ],
    ...(jsonMode ? { response_format: { type: "json_object" } } : {})
  };
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`
    },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `Erreur Groq (${res.status}). Vérifie ta clé API.`);
  }
  return data?.choices?.[0]?.message?.content || "";
}

async function callOllama(config, systemPrompt, messages, { temperature = 0.6, jsonMode = false } = {}) {
  if (!isSafeLocalOrHttpsUrl(config.ollamaUrl)) {
    throw new Error("Adresse Ollama invalide : utilise http://localhost:11434 ou une URL HTTPS.");
  }
  const model = activeModel(config);
  const url = `${config.ollamaUrl}/api/chat`;
  const body = {
    model,
    stream: false,
    options: { temperature },
    ...(jsonMode ? { format: "json" } : {}),
    messages: [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content }))
    ]
  };
  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  } catch {
    throw new Error(`Impossible de joindre Ollama sur ${config.ollamaUrl}. Vérifie qu’Ollama tourne avec OLLAMA_ORIGINS=*.`);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Erreur Ollama (${res.status}). Vérifie que le modèle « ${model} » est téléchargé.`);
  }
  return data?.message?.content || "";
}

async function invokeModel(config, systemPrompt, messages, opts) {
  if (config.provider === "gemini") return callGemini(config, systemPrompt, messages, opts);
  if (config.provider === "groq") return callGroq(config, systemPrompt, messages, opts);
  if (config.provider === "ollama") return callOllama(config, systemPrompt, messages, opts);
  throw new Error("Mode démo actif.");
}

function demoReply(scenario, lang, userTurnsCount) {
  const script = scenario.demoReplies?.[lang] || [];
  if (script.length > 0) {
    const turn = script[Math.min(userTurnsCount - 1, script.length - 1)];
    return {
      reply: turn.reply,
      translationFr: turn.translationFr,
      tipFr: "Mode démo : connecte Gemini, Groq ou Ollama (gratuits) dans Réglages pour des réponses IA 100 % libres."
    };
  }
  return {
    reply: scenario.opening[lang].text,
    translationFr: scenario.opening[lang].translationFr,
    tipFr: "Mode démo actif."
  };
}

export async function sendChatTurn({ lang, langLabel, level, difficultyStyle, scenario, history }) {
  const config = loadAiConfig();
  const userTurns = history.filter((m) => m.role === "user").length;
  if (config.provider === "demo") {
    return demoReply(scenario, lang, userTurns);
  }

  const systemPrompt = [
    `Tu es un tuteur bienveillant de ${langLabel} pour un apprenant francophone de niveau ${level}.`,
    `Thématique : "${scenario.title}". Ton rôle : ${scenario.role}. Objectif de la discussion : ${scenario.objective}.`,
    difficultyStyle ? `Consigne de difficulté (${level}) : ${difficultyStyle}.` : "",
    `Règles strictes :`,
    `- Réponds UNIQUEMENT en ${langLabel} dans le champ "reply", adapté au niveau ${level}, et termine par une question pour relancer la conversation.`,
    `- Donne la traduction française fidèle de ta réponse dans "translationFr".`,
    `- Si l’apprenant a fait une faute notable dans son dernier message, donne un conseil très court et bienveillant en français dans "tipFr", sinon laisse "".`,
    `- Réponds STRICTEMENT avec un objet JSON valide : {"reply":"...","translationFr":"...","tipFr":"..."}.`
  ].filter(Boolean).join("\n");

  const raw = await invokeModel(config, systemPrompt, history, { temperature: 0.65, jsonMode: true });
  return parseChatReply(raw);
}

export async function requestHint({ lang, langLabel, level, scenario, history }) {
  const config = loadAiConfig();
  if (config.provider === "demo") {
    return (scenario.starters[lang] || []).slice(0, 2);
  }
  const systemPrompt = [
    `Aide un apprenant francophone de niveau ${level} en ${langLabel} sur la thématique "${scenario.title}".`,
    `Propose 2 réponses courtes possibles en ${langLabel} pour poursuivre la conversation, avec leur traduction française.`,
    `Réponds STRICTEMENT en JSON : {"suggestions":[{"text":"...","translationFr":"..."},{"text":"...","translationFr":"..."}]}.`
  ].join("\n");
  const raw = await invokeModel(config, systemPrompt, history, { temperature: 0.5, jsonMode: true });
  const parsed = extractJsonObject(raw);
  const list = Array.isArray(parsed?.suggestions)
    ? parsed.suggestions
        .filter((s) => s && typeof s.text === "string" && s.text.trim())
        .map((s) => ({ text: s.text.trim(), translationFr: String(s.translationFr || "").trim() }))
    : [];
  return list.length ? list : (scenario.starters[lang] || []).slice(0, 2);
}

export async function generateTopicSummary({ lang, langLabel, level, scenario, history }) {
  const config = loadAiConfig();
  const userMessages = history.filter((m) => m.role === "user");
  const meta = {
    scenarioId: scenario.id,
    scenarioTitle: scenario.title,
    date: todayIso(),
    turns: userMessages.length
  };

  if (config.provider === "demo") {
    return normalizeSummaryReport({
      levelFeedback: `Bravo ! Tu as pratiqué la thématique « ${scenario.title} » en ${langLabel} sur ${userMessages.length} échange(s) (mode démo). Connecte une IA gratuite dans Réglages pour une analyse personnalisée de tes phrases.`,
      mastered: [
        `Ouverture et maintien d’un échange sur « ${scenario.title} »`,
        "Utilisation des formules clés de la situation"
      ],
      toReview: [
        {
          point: "Analyse grammaticale détaillée",
          correction: "Active Google Gemini, Groq ou Ollama (gratuits) dans Réglages",
          explanation: "L’IA analysera chacune de tes phrases et repérera tes erreurs exactes."
        }
      ],
      vocabulary: scenario.keyVocab?.[lang] || [],
      nextStep: `Révise le thème « ${scenario.themeHint} » dans tes flashcards puis refais cette conversation.`
    }, meta);
  }

  const transcript = history
    .map((m) => `${m.role === "user" ? "Apprenant" : "Tuteur"}: ${m.content}`)
    .join("\n");

  const systemPrompt = [
    `Tu es un professeur de ${langLabel} qui rédige une fiche bilan pédagogique en français pour un apprenant de niveau ${level}.`,
    `Thématique travaillée : "${scenario.title}".`,
    `Analyse uniquement les messages de l’Apprenant dans la conversation et réponds STRICTEMENT avec un objet JSON valide de cette forme :`,
    `{`,
    `  "levelFeedback": "Appréciation globale bienveillante en 1-2 phrases en français",`,
    `  "mastered": ["point maîtrisé 1", "point maîtrisé 2"],`,
    `  "toReview": [{"point": "erreur ou notion à revoir", "correction": "formulation correcte en ${langLabel}", "explanation": "explication simple en français"}],`,
    `  "vocabulary": [{"prompt": "mot ou expression en français", "answer": "traduction en ${langLabel}", "example": "phrase courte en ${langLabel}", "exampleFr": "traduction française"}],`,
    `  "nextStep": "Conseil concret de prochaine étape (ex: réviser tel thème ou telle structure)"`,
    `}`
  ].join("\n");

  const raw = await invokeModel(
    config,
    systemPrompt,
    [{ role: "user", content: `Voici la conversation à évaluer :\n\n${transcript}` }],
    { temperature: 0.3, jsonMode: true }
  );
  return normalizeSummaryReport(raw, meta);
}

export async function testAiConnection(config) {
  if (config.provider === "demo") {
    return { ok: true, message: "Mode démo prêt (aucune clé requise)." };
  }
  const raw = await invokeModel(
    config,
    "Réponds uniquement par le mot OK.",
    [{ role: "user", content: "Ping" }],
    { temperature: 0, jsonMode: false }
  );
  if (!raw || !raw.trim()) throw new Error("Réponse vide reçue du modèle.");
  return { ok: true, message: `Connexion réussie avec ${AI_PROVIDERS[config.provider].label} (${activeModel(config)}).` };
}
