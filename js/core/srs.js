import { addDaysIso } from "./dates.js";

// Spaced repetition inspired by SM-2 (Anki-like), with four grades.
export const GRADES = Object.freeze({ AGAIN: 1, HARD: 2, GOOD: 3, EASY: 4 });
export const DEFAULT_EASE = 2.5;
export const MIN_EASE = 1.3;
export const MAX_EASE = 4;
export const MAX_INTERVAL = 365;
export const MASTERED_INTERVAL = 21;

const round2 = (value) => Math.round(value * 100) / 100;
const VALID_GRADES = [GRADES.AGAIN, GRADES.HARD, GRADES.GOOD, GRADES.EASY];

export function newEntry() {
  return { ease: DEFAULT_EASE, interval: 0, reps: 0, lapses: 0, due: null, last: null, reviews: 0 };
}

export function nextInterval(entry, grade) {
  const { ease, interval, reps } = { ...newEntry(), ...(entry || {}) };
  let days;
  switch (grade) {
    case GRADES.AGAIN:
      days = 0;
      break;
    case GRADES.HARD:
      days = reps === 0 ? 1 : Math.max(interval + 1, Math.round(interval * 1.2));
      break;
    case GRADES.EASY:
      days = reps === 0 ? 4 : Math.max(interval + 2, Math.round(interval * ease * 1.3));
      break;
    default:
      if (reps === 0) days = 1;
      else if (reps === 1) days = Math.max(3, interval + 1);
      else days = Math.max(interval + 1, Math.round(interval * ease));
  }
  return Math.min(days, MAX_INTERVAL);
}

export function schedule(entry, grade, today) {
  const prev = { ...newEntry(), ...(entry || {}) };
  const g = VALID_GRADES.includes(grade) ? grade : GRADES.GOOD;
  let { ease, reps, lapses } = prev;
  const interval = nextInterval(prev, g);
  if (g === GRADES.AGAIN) {
    if (prev.reps > 0) lapses += 1;
    reps = 0;
    ease -= 0.2;
  } else {
    reps += 1;
    if (g === GRADES.HARD) ease -= 0.15;
    if (g === GRADES.EASY) ease += 0.15;
  }
  return {
    ease: round2(Math.min(Math.max(ease, MIN_EASE), MAX_EASE)),
    interval,
    reps,
    lapses,
    due: addDaysIso(today, interval),
    last: today,
    reviews: prev.reviews + 1
  };
}

export function previewIntervals(entry) {
  return Object.fromEntries(VALID_GRADES.map((g) => [g, nextInterval(entry, g)]));
}

export function isDue(entry, today) {
  return Boolean(entry && entry.due && entry.due <= today);
}

export function masteryLevel(entry) {
  if (!entry) return "new";
  if (entry.reps === 0) return "learning";
  if (entry.interval >= MASTERED_INTERVAL) return "mastered";
  return "review";
}

export function formatInterval(days) {
  if (days <= 0) return "< 1 j";
  if (days < 30) return `${days} j`;
  if (days < 365) return `${Math.round(days / 30)} mois`;
  return "1 an";
}

function byDue(srsMap) {
  return (a, b) => {
    const ea = srsMap[a];
    const eb = srsMap[b];
    if (ea.due !== eb.due) return ea.due < eb.due ? -1 : 1;
    return ea.ease - eb.ease;
  };
}

export function dueCardIds(cardIds, srsMap, today) {
  return cardIds.filter((id) => isDue(srsMap[id], today)).sort(byDue(srsMap));
}

export function countDue(cardIds, srsMap, today) {
  let count = 0;
  for (const id of cardIds) {
    if (isDue(srsMap[id], today)) count += 1;
  }
  return count;
}

export function unseenCardIds(cardIds, srsMap) {
  return cardIds.filter((id) => !srsMap[id]);
}

// Due cards first (most overdue / hardest first), then new cards within the daily limit.
// Cards that are not due yet are never included, so they cannot be promoted early.
export function buildQueue({ cardIds, srsMap, today, size, newLimit }) {
  const queue = dueCardIds(cardIds, srsMap, today).slice(0, size);
  const room = Math.max(0, Math.min(size - queue.length, newLimit));
  return queue.concat(unseenCardIds(cardIds, srsMap).slice(0, room));
}

// Free practice: already studied cards, weakest first. Does not affect scheduling.
export function buildPracticeQueue({ cardIds, srsMap, size }) {
  return cardIds
    .filter((id) => srsMap[id])
    .sort((a, b) => {
      const ea = srsMap[a];
      const eb = srsMap[b];
      return (eb.lapses - ea.lapses) || (ea.ease - eb.ease) || (ea.interval - eb.interval);
    })
    .slice(0, size);
}

export function nextDueDate(cardIds, srsMap, today) {
  let best = null;
  for (const id of cardIds) {
    const entry = srsMap[id];
    if (entry && entry.due && entry.due > today && (!best || entry.due < best)) best = entry.due;
  }
  return best;
}

export function dueForecast(cardIds, srsMap, today, days = 7) {
  const forecast = [];
  for (let i = 0; i < days; i += 1) forecast.push({ date: addDaysIso(today, i), count: 0 });
  const indexByDate = new Map(forecast.map((day, i) => [day.date, i]));
  for (const id of cardIds) {
    const entry = srsMap[id];
    if (!entry || !entry.due) continue;
    const key = entry.due < today ? today : entry.due;
    const index = indexByDate.get(key);
    if (index !== undefined) forecast[index].count += 1;
  }
  return forecast;
}
