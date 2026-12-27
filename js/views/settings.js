import { $, h } from "../ui/dom.js";
import { getProgress, commit, triggerCloudSync } from "../services/storage.js";
import { LANGUAGE_META } from "../data.js";
import {
  SESSION_SIZES,
  NEW_PER_DAY_OPTIONS,
  DAILY_GOAL_OPTIONS,
  THEME_MODES,
  resetLanguageProgress
} from "../core/progress.js";
import { DIFFICULTY_MODES } from "../core/difficulty.js";
import { getVoicesForLang, speak, speechRecSupported } from "../services/speech.js";
import { AI_PROVIDERS, loadAiConfig, saveAiConfig, testAiConnection } from "../services/ai.js";
import {
  loadCloudConfig,
  saveCloudConfig,
  getCloudStatus,
  signIn,
  signInWithGoogle,
  signUp,
  signOut
} from "../services/supabase.js";
import { startSession } from "./cards.js";
import { closeLesson } from "./lessons.js";

const els = {};
let resetArmedLang = null;

function populateVoices() {
  if (!els.voiceSelect) return;
  const p = getProgress();
  const lang = p.language;
  const speechCode = LANGUAGE_META[lang].speech;
  const available = getVoicesForLang(speechCode);
  const options = [h("option", { value: "", text: "Voix automatique du navigateur" })];
  for (const voice of available) {
    options.push(h("option", { value: voice.voiceURI, text: `${voice.name} (${voice.lang})` }));
  }
  els.voiceSelect.replaceChildren(...options);
  els.voiceSelect.value = p.settings.voiceUri[lang] || "";
}

export function renderSettings() {
  if (!els.profileName) return;
  const p = getProgress();
  const lang = p.language;
  const meta = LANGUAGE_META[lang];

  if (document.activeElement !== els.profileName) {
    els.profileName.value = p.settings.profileName || "";
  }
  els.dailyGoal.value = String(p.settings.dailyGoal);
  els.newPerDay.value = String(p.settings.newPerDay);
  els.sessionSize.value = String(p.settings.sessionSize);
  if (els.difficulty) els.difficulty.value = p.settings.difficulty || "auto";
  if (els.themeMode) els.themeMode.value = p.settings.themeMode || "auto";
  els.speechRate.value = String(p.settings.speechRate);
  els.speechRateValue.textContent = `${Math.round(p.settings.speechRate * 100)} %`;
  els.voiceLangLabel.textContent = meta.label;
  populateVoices();

  els.speechRecToggle.checked = Boolean(p.settings.speechRecEnabled);
  els.speechRecCard.hidden = !speechRecSupported;

  if (resetArmedLang !== lang) {
    resetArmedLang = null;
    els.resetLangBtn.textContent = `Réinitialiser ${meta.label.toLowerCase()}`;
    els.resetStatus.textContent = "";
  }

  if (els.aiProvider) {
    const ai = loadAiConfig();
    const info = AI_PROVIDERS[ai.provider];
    els.aiProvider.value = ai.provider;
    if (document.activeElement !== els.aiApiKey) els.aiApiKey.value = ai.apiKey;
    if (document.activeElement !== els.aiModel) els.aiModel.value = ai.model;
    if (document.activeElement !== els.aiOllamaUrl) els.aiOllamaUrl.value = ai.ollamaUrl;
    els.aiModel.placeholder = info.defaultModel;
    els.aiKeyField.hidden = !info.needsKey;
    els.aiOllamaField.hidden = ai.provider !== "ollama";
    els.aiModelField.hidden = ai.provider === "demo";
    els.aiHelp.textContent = info.help;
  }

  if (els.cloudUrl) {
    const cfg = loadCloudConfig();
    const status = getCloudStatus();
    if (document.activeElement !== els.cloudUrl) els.cloudUrl.value = cfg.url;
    if (document.activeElement !== els.cloudKey) els.cloudKey.value = cfg.anonKey;
    els.cloudAuthForm.hidden = status.signedIn;
    els.cloudSignedPanel.hidden = !status.signedIn;
    if (status.signedIn) {
      els.cloudUserEmail.textContent = status.email;
      els.cloudLastSync.textContent = status.lastSyncAt
        ? `Dernière synchronisation : ${new Date(status.lastSyncAt).toLocaleString("fr-FR")}`
        : "Pas encore synchronisé";
    }
    if (status.error && !els.cloudStatus.textContent) {
      els.cloudStatus.textContent = `✕ ${status.error}`;
    }
  }
}

export function initSettings() {
  Object.assign(els, {
    profileName: $("#settings-profile-name"),
    themeMode: $("#settings-theme-mode"),
    dailyGoal: $("#settings-daily-goal"),
    newPerDay: $("#settings-new-per-day"),
    sessionSize: $("#settings-session-size"),
    difficulty: $("#settings-difficulty"),
    voiceLangLabel: $("#settings-voice-lang"),
    voiceSelect: $("#settings-voice-select"),
    speechRate: $("#settings-speech-rate"),
    speechRateValue: $("#settings-speech-rate-value"),
    voiceTestBtn: $("#settings-voice-test"),
    voiceStatus: $("#settings-voice-status"),
    speechRecCard: $("#settings-speech-rec-card"),
    speechRecToggle: $("#settings-speech-rec-toggle"),
    aiProvider: $("#settings-ai-provider"),
    aiApiKey: $("#settings-ai-key"),
    aiKeyField: $("#settings-ai-key-field"),
    aiModel: $("#settings-ai-model"),
    aiModelField: $("#settings-ai-model-field"),
    aiOllamaUrl: $("#settings-ai-ollama-url"),
    aiOllamaField: $("#settings-ai-ollama-field"),
    aiHelp: $("#settings-ai-help"),
    aiTestBtn: $("#settings-ai-test"),
    aiStatus: $("#settings-ai-status"),
    cloudUrl: $("#settings-cloud-url"),
    cloudKey: $("#settings-cloud-key"),
    cloudAuthForm: $("#cloud-auth-form"),
    cloudEmail: $("#cloud-email"),
    cloudPassword: $("#cloud-password"),
    cloudSignInBtn: $("#cloud-signin-button"),
    cloudSignUpBtn: $("#cloud-signup-button"),
    cloudGoogleBtn: $("#cloud-google-button"),
    cloudSignedPanel: $("#cloud-signed-panel"),
    cloudUserEmail: $("#cloud-user-email"),
    cloudLastSync: $("#cloud-last-sync"),
    cloudSyncNowBtn: $("#cloud-sync-now"),
    cloudSignOutBtn: $("#cloud-signout-button"),
    cloudStatus: $("#cloud-status-message"),
    resetLangBtn: $("#settings-reset-lang"),
    resetStatus: $("#settings-reset-status")
  });

  els.profileName.addEventListener("input", () => {
    const name = els.profileName.value.trim().slice(0, 32);
    commit((p) => { p.settings.profileName = name; });
  });

  els.themeMode?.addEventListener("change", () => {
    const mode = els.themeMode.value;
    if (!THEME_MODES.includes(mode)) return;
    commit((p) => { p.settings.themeMode = mode; });
  });

  els.dailyGoal.addEventListener("change", () => {
    const val = Number(els.dailyGoal.value);
    if (!DAILY_GOAL_OPTIONS.includes(val)) return;
    commit((p) => { p.settings.dailyGoal = val; });
  });

  els.newPerDay.addEventListener("change", () => {
    const val = Number(els.newPerDay.value);
    if (!NEW_PER_DAY_OPTIONS.includes(val)) return;
    commit((p) => { p.settings.newPerDay = val; });
  });

  els.sessionSize.addEventListener("change", () => {
    const val = Number(els.sessionSize.value);
    if (!SESSION_SIZES.includes(val)) return;
    commit((p) => { p.settings.sessionSize = val; });
  });

  els.difficulty?.addEventListener("change", () => {
    const val = els.difficulty.value;
    if (!DIFFICULTY_MODES.includes(val)) return;
    commit((p) => { p.settings.difficulty = val; });
    startSession({ reset: true });
  });

  els.voiceSelect.addEventListener("change", () => {
    const uri = els.voiceSelect.value;
    commit((p) => { p.settings.voiceUri[p.language] = uri; });
  });

  els.speechRate.addEventListener("input", () => {
    const rate = Number(els.speechRate.value);
    if (!Number.isFinite(rate)) return;
    els.speechRateValue.textContent = `${Math.round(rate * 100)} %`;
    commit((p) => { p.settings.speechRate = rate; });
  });

  els.voiceTestBtn.addEventListener("click", () => {
    const p = getProgress();
    const meta = LANGUAGE_META[p.language];
    speak(meta.greeting, {
      lang: meta.speech,
      rate: p.settings.speechRate,
      voiceUri: p.settings.voiceUri[p.language],
      onStatus: (msg) => { els.voiceStatus.textContent = msg; }
    });
  });

  els.speechRecToggle.addEventListener("change", () => {
    const enabled = els.speechRecToggle.checked;
    commit((p) => { p.settings.speechRecEnabled = enabled; });
  });

  const persistAi = () => {
    const saved = saveAiConfig({
      provider: els.aiProvider.value,
      apiKey: els.aiApiKey.value,
      model: els.aiModel.value,
      ollamaUrl: els.aiOllamaUrl.value
    });
    const info = AI_PROVIDERS[saved.provider];
    els.aiModel.placeholder = info.defaultModel;
    els.aiKeyField.hidden = !info.needsKey;
    els.aiOllamaField.hidden = saved.provider !== "ollama";
    els.aiModelField.hidden = saved.provider === "demo";
    els.aiHelp.textContent = info.help;
    els.aiStatus.textContent = "Configuration IA enregistrée localement.";
  };
  els.aiProvider?.addEventListener("change", persistAi);
  els.aiApiKey?.addEventListener("input", persistAi);
  els.aiModel?.addEventListener("input", persistAi);
  els.aiOllamaUrl?.addEventListener("input", persistAi);

  els.aiTestBtn?.addEventListener("click", async () => {
    const cfg = loadAiConfig();
    els.aiTestBtn.disabled = true;
    els.aiStatus.textContent = "Test de connexion en cours…";
    try {
      const res = await testAiConnection(cfg);
      els.aiStatus.textContent = `✓ ${res.message}`;
    } catch (error) {
      els.aiStatus.textContent = `✕ ${error.message}`;
    } finally {
      els.aiTestBtn.disabled = false;
    }
  });

  const persistCloud = () => {
    saveCloudConfig({ url: els.cloudUrl.value, anonKey: els.cloudKey.value });
    els.cloudStatus.textContent = "Configuration Supabase enregistrée localement.";
  };
  els.cloudUrl?.addEventListener("input", persistCloud);
  els.cloudKey?.addEventListener("input", persistCloud);

  const runAuth = async (mode) => {
    const email = els.cloudEmail.value.trim();
    const password = els.cloudPassword.value;
    if (!email || password.length < 6) {
      els.cloudStatus.textContent = "Saisis un e-mail valide et un mot de passe d’au moins 6 caractères.";
      return;
    }
    els.cloudSignInBtn.disabled = true;
    els.cloudSignUpBtn.disabled = true;
    els.cloudStatus.textContent = mode === "signup" ? "Création du compte…" : "Connexion en cours…";
    try {
      if (mode === "signup") {
        const res = await signUp(email, password);
        if (res.confirmed) {
          els.cloudPassword.value = "";
          els.cloudStatus.textContent = "Compte créé ! Synchronisation initiale en cours…";
          await triggerCloudSync();
          els.cloudStatus.textContent = "✓ Compte créé et progression synchronisée.";
        } else {
          els.cloudStatus.textContent = `✓ Compte créé ! Confirme ton adresse (${res.email}) puis connecte-toi.`;
        }
      } else {
        await signIn(email, password);
        els.cloudPassword.value = "";
        els.cloudStatus.textContent = "Connecté ! Fusion intelligente avec le cloud…";
        await triggerCloudSync();
        startSession();
        els.cloudStatus.textContent = "✓ Connecté et progression fusionnée avec le cloud.";
      }
      renderSettings();
    } catch (error) {
      els.cloudStatus.textContent = `✕ ${error.message}`;
    } finally {
      els.cloudSignInBtn.disabled = false;
      els.cloudSignUpBtn.disabled = false;
    }
  };

  els.cloudAuthForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    runAuth("signin");
  });
  els.cloudSignUpBtn?.addEventListener("click", () => runAuth("signup"));

  els.cloudGoogleBtn?.addEventListener("click", async () => {
    els.cloudGoogleBtn.disabled = true;
    els.cloudStatus.textContent = "Redirection vers Google…";
    try {
      await signInWithGoogle();
    } catch (error) {
      els.cloudStatus.textContent = `✕ ${error.message}`;
      els.cloudGoogleBtn.disabled = false;
    }
  });

  els.cloudSyncNowBtn?.addEventListener("click", async () => {
    els.cloudSyncNowBtn.disabled = true;
    els.cloudStatus.textContent = "Synchronisation et fusion en cours…";
    try {
      await triggerCloudSync();
      startSession();
      els.cloudStatus.textContent = "✓ Progression synchronisée avec succès.";
      renderSettings();
    } catch (error) {
      els.cloudStatus.textContent = `✕ ${error.message}`;
    } finally {
      els.cloudSyncNowBtn.disabled = false;
    }
  });

  els.cloudSignOutBtn?.addEventListener("click", async () => {
    await signOut();
    els.cloudStatus.textContent = "Déconnecté. Ta progression reste conservée localement sur cet appareil.";
    renderSettings();
  });

  els.resetLangBtn.addEventListener("click", () => {
    const p = getProgress();
    const lang = p.language;
    const label = LANGUAGE_META[lang].label.toLowerCase();
    if (resetArmedLang !== lang) {
      resetArmedLang = lang;
      els.resetLangBtn.textContent = `Confirmer la réinitialisation (${label})`;
      els.resetStatus.textContent = "Clique une deuxième fois pour effacer les mots, leçons et révisions de cette langue.";
      return;
    }
    resetArmedLang = null;
    closeLesson();
    commit((prog) => { resetLanguageProgress(prog, lang); });
    startSession({ reset: true });
    els.resetStatus.textContent = `La progression en ${label} a été réinitialisée.`;
  });
}
