import { emptyProgress, normalizeProgress, SCHEMA_VERSION } from "../core/progress.js";
import { todayIso } from "../core/dates.js";
import { catalogInfo } from "../data.js";
import { syncWithCloud, loadSession, isCloudConfigured } from "./supabase.js";

// Key kept from the first prototype so existing progress is picked up automatically.
const STORAGE_KEY = "lingua-prototype-v1";
const SUPPORTED_BACKUP_VERSIONS = [1, 2, 3];

let progress = emptyProgress();
let readFailed = false;
let message = "Sauvegarde automatique dans ce navigateur.";
let syncTimer = null;
let syncInFlight = false;
const listeners = new Set();

function notify() {
  for (const listener of listeners) {
    try {
      listener(progress);
    } catch (error) {
      console.error("Erreur lors du rafraîchissement de l’interface.", error);
    }
  }
}

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    progress = normalizeProgress(raw ? JSON.parse(raw) : {}, catalogInfo());
    readFailed = false;
  } catch (error) {
    readFailed = true;
    message = "La sauvegarde locale est inaccessible ; ta progression ne sera pas conservée.";
    console.warn("La progression sauvegardée n’a pas pu être lue.", error);
    progress = emptyProgress();
  }
  return progress;
}

export function getProgress() {
  return progress;
}

export function getStorageMessage() {
  return message;
}

export function setStorageMessage(text) {
  message = text;
  notify();
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Writes without notifying listeners (used for frequent, UI-local state such as the study position).
export function saveProgress() {
  if (readFailed) return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    message = "Progression sauvegardée automatiquement dans ce navigateur.";
    return true;
  } catch (error) {
    message = "Échec de sauvegarde : exporte une copie avant de fermer la page.";
    console.warn("La progression n’a pas pu être sauvegardée.", error);
    return false;
  }
}

// Mutates the progress, saves it, refreshes every view and schedules a cloud sync if signed in.
export function commit(mutator) {
  mutator(progress);
  progress.updatedAt = new Date().toISOString();
  saveProgress();
  notify();
  scheduleCloudSync();
}

export function scheduleCloudSync(delay = 2500) {
  if (!isCloudConfigured() || !loadSession() || navigator.onLine === false) return;
  if (syncTimer) window.clearTimeout(syncTimer);
  syncTimer = window.setTimeout(() => {
    syncTimer = null;
    triggerCloudSync().catch(() => {});
  }, delay);
}

export async function triggerCloudSync() {
  if (syncInFlight || !isCloudConfigured() || !loadSession()) return null;
  syncInFlight = true;
  try {
    const merged = await syncWithCloud(progress);
    if (merged) {
      progress = merged;
      saveProgress();
      notify();
    }
    return merged;
  } finally {
    syncInFlight = false;
  }
}

export function exportBackup() {
  try {
    const backup = { app: "lingua", version: SCHEMA_VERSION, exportedAt: new Date().toISOString(), progress };
    const file = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lingua-sauvegarde-${todayIso()}.json`;
    document.body.append(link);
    link.click();
    window.setTimeout(() => {
      link.remove();
      URL.revokeObjectURL(url);
    }, 1000);
    message = "Copie de sauvegarde téléchargée.";
  } catch (error) {
    message = "Impossible de créer la copie de sauvegarde.";
    console.warn("L’export de la sauvegarde a échoué.", error);
  }
  notify();
}

export async function importBackupFile(file) {
  if (file.size > 2 * 1024 * 1024) {
    throw new Error("Le fichier de sauvegarde dépasse la taille maximale autorisée (2 Mo).");
  }
  let backup;
  try {
    backup = JSON.parse(await file.text());
  } catch {
    throw new Error("Le fichier de sauvegarde n’est pas un JSON valide.");
  }
  if (
    backup?.app !== "lingua"
    || !SUPPORTED_BACKUP_VERSIONS.includes(backup?.version)
    || !backup.progress
    || typeof backup.progress !== "object"
  ) {
    throw new Error("Ce fichier n’est pas une sauvegarde Lingua reconnue.");
  }
  progress = normalizeProgress(backup.progress, catalogInfo());
  readFailed = false;
  const saved = saveProgress();
  message = saved
    ? "Sauvegarde restaurée dans ce navigateur."
    : "Sauvegarde restaurée en mémoire, mais impossible de l’enregistrer ici.";
  notify();
}
