import { LANGUAGES, CHECKPOINTS, normalizeProgress } from "./progress.js";
import { todayIso } from "./dates.js";

function isoTimestamp(value) {
  if (typeof value !== "string") return 0;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : 0;
}

// Picks the stronger / more recent SRS entry when the same card was reviewed on two devices.
function pickBestSrs(a, b) {
  if (!a) return { ...b };
  if (!b) return { ...a };
  if (a.reviews !== b.reviews) return a.reviews > b.reviews ? { ...a } : { ...b };
  const lastA = a.last || "";
  const lastB = b.last || "";
  if (lastA !== lastB) return lastA > lastB ? { ...a } : { ...b };
  if (a.interval !== b.interval) return a.interval > b.interval ? { ...a } : { ...b };
  return a.ease >= b.ease ? { ...a } : { ...b };
}

function mergeCustomCards(localList, remoteList) {
  const byId = new Map();
  const seenPair = new Set();
  const out = [];
  for (const card of [...localList, ...remoteList]) {
    if (!card || !card.id || byId.has(card.id)) continue;
    const key = `${card.prompt.toLowerCase()}::${card.answer.toLowerCase()}`;
    if (seenPair.has(key)) continue;
    byId.set(card.id, card);
    seenPair.add(key);
    out.push({ ...card });
  }
  return out;
}

function mergeSummaries(localList, remoteList) {
  const byId = new Map();
  for (const sum of [...localList, ...remoteList]) {
    if (!sum || !sum.id || byId.has(sum.id)) continue;
    byId.set(sum.id, { ...sum });
  }
  return [...byId.values()]
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .slice(0, 40);
}

function mergeHistory(localHistory, remoteHistory) {
  const out = {};
  const dates = new Set([...Object.keys(localHistory || {}), ...Object.keys(remoteHistory || {})]);
  for (const date of [...dates].sort()) {
    const day = {};
    for (const lang of LANGUAGES) {
      const a = localHistory?.[date]?.[lang];
      const b = remoteHistory?.[date]?.[lang];
      if (!a && !b) continue;
      day[lang] = {
        r: Math.max(a?.r || 0, b?.r || 0),
        c: Math.max(a?.c || 0, b?.c || 0),
        n: Math.max(a?.n || 0, b?.n || 0),
        l: Math.max(a?.l || 0, b?.l || 0)
      };
    }
    if (Object.keys(day).length > 0) out[date] = day;
  }
  return out;
}

// Smart offline-first merge:
// - Never loses learned words, completed lessons, custom cards, AI summaries or daily reviews.
// - Picks the most advanced SRS record per card.
// - Resolves scalar preferences (language, goal, settings) using the newest updatedAt timestamp.
export function mergeProgress(localRaw, remoteRaw, catalog = {}, today = todayIso()) {
  const local = normalizeProgress(localRaw, catalog, today);
  const remote = normalizeProgress(remoteRaw, catalog, today);
  const remoteNewer = isoTimestamp(remoteRaw?.updatedAt) > isoTimestamp(localRaw?.updatedAt);
  const primary = remoteNewer ? remote : local;
  const secondary = remoteNewer ? local : remote;

  const merged = {
    ...primary,
    updatedAt: new Date().toISOString(),
    settings: {
      ...secondary.settings,
      ...primary.settings,
      voiceUri: { ...secondary.settings.voiceUri, ...primary.settings.voiceUri }
    },
    history: mergeHistory(local.history, remote.history),
    activityDates: [...new Set([...local.activityDates, ...remote.activityDates])].sort(),
    learned: {},
    srs: {},
    favorites: {},
    hardCards: {},
    customCards: {},
    chatSummaries: {},
    completedLessons: {},
    checkpoints: {},
    activeTheme: { ...primary.activeTheme },
    study: { ...local.study }
  };

  let totalLessons = 0;
  for (const lang of LANGUAGES) {
    merged.customCards[lang] = mergeCustomCards(local.customCards[lang], remote.customCards[lang]);
    merged.learned[lang] = [...new Set([...local.learned[lang], ...remote.learned[lang]])];
    merged.favorites[lang] = [...new Set([...local.favorites[lang], ...remote.favorites[lang]])];
    merged.hardCards[lang] = [...new Set([...local.hardCards[lang], ...remote.hardCards[lang]])];
    merged.completedLessons[lang] = [...new Set([...local.completedLessons[lang], ...remote.completedLessons[lang]])];
    merged.chatSummaries[lang] = mergeSummaries(local.chatSummaries[lang], remote.chatSummaries[lang]);
    totalLessons += merged.completedLessons[lang].length;

    const srsMerged = {};
    const keys = new Set([...Object.keys(local.srs[lang]), ...Object.keys(remote.srs[lang])]);
    for (const key of keys) {
      srsMerged[key] = pickBestSrs(local.srs[lang][key], remote.srs[lang][key]);
    }
    merged.srs[lang] = srsMerged;

    merged.checkpoints[lang] = {};
    for (const cp of CHECKPOINTS) {
      merged.checkpoints[lang][cp] = primary.checkpoints[lang][cp] ?? secondary.checkpoints[lang][cp] ?? null;
    }
  }

  merged.lessons = totalLessons;
  return normalizeProgress(merged, catalog, today);
}
