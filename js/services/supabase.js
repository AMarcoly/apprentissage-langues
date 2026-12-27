import { mergeProgress } from "../core/merge.js";
import { SCHEMA_VERSION } from "../core/progress.js";
import { catalogInfo } from "../data.js";

const CONFIG_KEY = "lingua-cloud-config-v1";
const SESSION_KEY = "lingua-cloud-session-v1";
const META_KEY = "lingua-cloud-meta-v1";

const statusListeners = new Set();
let syncState = "idle"; // "idle" | "syncing" | "synced" | "offline" | "error"
let lastError = "";

function emitStatus() {
  const payload = getCloudStatus();
  for (const fn of statusListeners) {
    try { fn(payload); } catch { /* ignore */ }
  }
}

export function onCloudStatus(listener) {
  statusListeners.add(listener);
  return () => statusListeners.delete(listener);
}

export function loadCloudConfig() {
  const envCfg = window.LinguaCloudConfig || {};
  try {
    const stored = JSON.parse(window.localStorage.getItem(CONFIG_KEY) || "{}");
    const url = (stored.url || envCfg.url || "").trim().replace(/\/+$/, "");
    const anonKey = (stored.anonKey || envCfg.anonKey || "").trim();
    return { url, anonKey };
  } catch {
    return {
      url: String(envCfg.url || "").trim().replace(/\/+$/, ""),
      anonKey: String(envCfg.anonKey || "").trim()
    };
  }
}

export function saveCloudConfig({ url, anonKey }) {
  const clean = {
    url: String(url || "").trim().replace(/\/+$/, ""),
    anonKey: String(anonKey || "").trim()
  };
  try {
    window.localStorage.setItem(CONFIG_KEY, JSON.stringify(clean));
  } catch { /* ignore */ }
  emitStatus();
  return clean;
}

export function isCloudConfigured(cfg = loadCloudConfig()) {
  return Boolean(cfg.url && cfg.anonKey && /^https?:\/\//.test(cfg.url));
}

export function loadSession() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(SESSION_KEY) || "null");
    if (!raw || !raw.accessToken || !raw.user?.id) return null;
    return raw;
  } catch {
    return null;
  }
}

function saveSession(session) {
  try {
    if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(SESSION_KEY);
  } catch { /* ignore */ }
  emitStatus();
}

function loadMeta() {
  try {
    return JSON.parse(window.localStorage.getItem(META_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveMeta(patch) {
  const next = { ...loadMeta(), ...patch };
  try {
    window.localStorage.setItem(META_KEY, JSON.stringify(next));
  } catch { /* ignore */ }
  return next;
}

export function getCloudStatus() {
  const cfg = loadCloudConfig();
  const session = loadSession();
  const meta = loadMeta();
  return {
    configured: isCloudConfigured(cfg),
    signedIn: Boolean(session),
    email: session?.user?.email || "",
    state: navigator.onLine === false ? "offline" : syncState,
    lastSyncAt: meta.lastSyncAt || null,
    error: lastError
  };
}

function headersFor(cfg, token = null, extra = {}) {
  const headers = {
    apikey: cfg.anonKey,
    "Content-Type": "application/json",
    ...extra
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  } else if (cfg.anonKey.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${cfg.anonKey}`;
  }
  return headers;
}

function extractError(data, fallback) {
  return data?.error_description || data?.msg || data?.message || data?.error || fallback;
}

function toSession(data) {
  const expiresIn = Number(data?.expires_in) || 3600;
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || "",
    expiresAt: Date.now() + Math.max(expiresIn - 60, 60) * 1000,
    user: {
      id: data.user?.id || "",
      email: data.user?.email || ""
    }
  };
}

export async function signUp(email, password) {
  const cfg = loadCloudConfig();
  if (!isCloudConfigured(cfg)) throw new Error("Configure d’abord l’URL et la clé publique Supabase.");
  const res = await fetch(`${cfg.url}/auth/v1/signup`, {
    method: "POST",
    headers: headersFor(cfg),
    body: JSON.stringify({ email: email.trim(), password })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(extractError(data, `Inscription refusée (${res.status}).`));
  if (data.access_token && data.user?.id) {
    saveSession(toSession(data));
    return { confirmed: true, email: data.user.email };
  }
  return { confirmed: false, email: email.trim() };
}

export async function signIn(email, password) {
  const cfg = loadCloudConfig();
  if (!isCloudConfigured(cfg)) throw new Error("Configure d’abord l’URL et la clé publique Supabase.");
  const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: headersFor(cfg),
    body: JSON.stringify({ email: email.trim(), password })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(extractError(data, "E-mail ou mot de passe incorrect."));
  if (!data.access_token || !data.user?.id) throw new Error("Réponse d’authentification incomplète.");
  const session = toSession(data);
  saveSession(session);
  return session;
}

export async function signOut() {
  const cfg = loadCloudConfig();
  const session = loadSession();
  saveSession(null);
  syncState = "idle";
  lastError = "";
  emitStatus();
  if (isCloudConfigured(cfg) && session?.accessToken && navigator.onLine !== false) {
    fetch(`${cfg.url}/auth/v1/logout`, {
      method: "POST",
      headers: headersFor(cfg, session.accessToken)
    }).catch(() => {});
  }
}

async function ensureValidSession() {
  const cfg = loadCloudConfig();
  const session = loadSession();
  if (!isCloudConfigured(cfg) || !session) return null;
  if (Date.now() < session.expiresAt) return session;
  if (!session.refreshToken) {
    saveSession(null);
    throw new Error("Session expirée : reconnecte-toi dans Réglages.");
  }
  const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: headersFor(cfg),
    body: JSON.stringify({ refresh_token: session.refreshToken })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    saveSession(null);
    throw new Error("Session expirée : reconnecte-toi dans Réglages.");
  }
  const refreshed = toSession(data);
  saveSession(refreshed);
  return refreshed;
}

async function fetchRemoteRow(cfg, session) {
  const url = `${cfg.url}/rest/v1/user_progress?user_id=eq.${encodeURIComponent(session.user.id)}&select=progress,updated_at`;
  const res = await fetch(url, {
    method: "GET",
    headers: headersFor(cfg, session.accessToken)
  });
  const data = await res.json().catch(() => ([]));
  if (!res.ok) {
    throw new Error(extractError(data, `Lecture cloud échouée (${res.status}). Vérifie que supabase/schema.sql a été exécuté.`));
  }
  return Array.isArray(data) && data.length > 0 ? data[0] : null;
}

async function upsertRemoteRow(cfg, session, progress) {
  const url = `${cfg.url}/rest/v1/user_progress`;
  const res = await fetch(url, {
    method: "POST",
    headers: headersFor(cfg, session.accessToken, { Prefer: "resolution=merge-duplicates,return=minimal" }),
    body: JSON.stringify({
      user_id: session.user.id,
      schema_version: SCHEMA_VERSION,
      progress,
      updated_at: progress.updatedAt || new Date().toISOString()
    })
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(extractError(data, `Sauvegarde cloud échouée (${res.status}).`));
  }
}

// Pulls remote state, performs smart offline merge with local state, and pushes the merged result.
export async function syncWithCloud(localProgress) {
  const cfg = loadCloudConfig();
  if (!isCloudConfigured(cfg) || !loadSession()) return null;
  if (navigator.onLine === false) {
    syncState = "offline";
    emitStatus();
    return null;
  }

  syncState = "syncing";
  lastError = "";
  emitStatus();

  try {
    const session = await ensureValidSession();
    if (!session) return null;
    const remoteRow = await fetchRemoteRow(cfg, session);
    const merged = remoteRow?.progress
      ? mergeProgress(localProgress, { ...remoteRow.progress, updatedAt: remoteRow.updated_at || remoteRow.progress.updatedAt }, catalogInfo())
      : { ...localProgress, updatedAt: new Date().toISOString() };

    await upsertRemoteRow(cfg, session, merged);
    saveMeta({ lastSyncAt: new Date().toISOString() });
    syncState = "synced";
    lastError = "";
    emitStatus();
    return merged;
  } catch (error) {
    syncState = "error";
    lastError = error.message || "Erreur de synchronisation cloud.";
    emitStatus();
    throw error;
  }
}
