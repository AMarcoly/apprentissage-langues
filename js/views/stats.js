import { $, h, setContent, plural } from "../ui/dom.js";
import { getProgress } from "../services/storage.js";
import { themes, lessonsFor, cardIdsForTheme, LANGUAGE_META } from "../data.js";
import { todayIso, addDaysIso } from "../core/dates.js";
import { dueForecast, masteryLevel } from "../core/srs.js";
import { computeStreak } from "../core/progress.js";

const els = {};
const DAY_SHORT = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

function dayTotals(p, date) {
  const day = p.history[date];
  if (!day) return { reviews: 0, lessons: 0 };
  let reviews = 0;
  let lessons = 0;
  for (const entry of Object.values(day)) {
    reviews += entry.r || 0;
    lessons += entry.l || 0;
  }
  return { reviews, lessons };
}

function renderHeatmap(p, today) {
  const cells = [];
  for (let i = 83; i >= 0; i -= 1) {
    const date = addDaysIso(today, -i);
    const { reviews, lessons } = dayTotals(p, date);
    const score = reviews + lessons * 5;
    const level = score === 0 ? 0 : score < 8 ? 1 : score < 20 ? 2 : score < 35 ? 3 : 4;
    const label = score === 0
      ? `${date} : aucune activité`
      : `${date} : ${plural(reviews, "carte")}${lessons ? `, ${plural(lessons, "leçon")}` : ""}`;
    cells.push(h("span", {
      class: `heatmap-cell level-${level}`,
      title: label,
      "aria-label": label
    }));
  }
  setContent(els.heatmap, ...cells);
}

function renderForecast(p, lang, today) {
  const ids = cardIdsForTheme(lang, "all");
  const forecast = dueForecast(ids, p.srs[lang], today, 7);
  const max = Math.max(1, ...forecast.map((d) => d.count));

  const bars = forecast.map((item, idx) => {
    const [y, m, d] = item.date.split("-").map(Number);
    const dayName = idx === 0 ? "Auj." : DAY_SHORT[new Date(y, m - 1, d).getDay()];
    const pct = item.count === 0 ? 4 : Math.max(14, Math.round((item.count / max) * 100));
    return h("div", { class: "forecast-col" },
      h("span", { class: "forecast-count", text: String(item.count) }),
      h("div", { class: "forecast-track" },
        h("span", { class: `forecast-bar${idx === 0 ? " today" : ""}`, style: `height:${pct}%` })
      ),
      h("span", { class: "forecast-day", text: dayName })
    );
  });
  setContent(els.forecast, ...bars);
}

function renderThemeBreakdown(p, lang) {
  const learnedSet = new Set(p.learned[lang]);
  const srsMap = p.srs[lang];
  const rows = themes.map((theme) => {
    const ids = cardIdsForTheme(lang, theme.id);
    const learned = ids.filter((id) => learnedSet.has(id)).length;
    const mastered = ids.filter((id) => masteryLevel(srsMap[id]) === "mastered").length;
    const pct = ids.length ? Math.round((learned / ids.length) * 100) : 0;
    return h("div", { class: "theme-stat-row" },
      h("div", { class: "theme-stat-head" },
        h("span", { class: "theme-stat-name", text: theme.label }),
        h("span", { class: "theme-stat-meta", text: `${learned}/${ids.length} appris · ${mastered} maîtrisés` })
      ),
      h("div", { class: "inline-progress theme-stat-bar", "aria-hidden": "true" },
        h("span", { style: `width:${pct}%` })
      )
    );
  });
  setContent(els.themeList, ...rows);
}

function renderBadges(p, lang, streak) {
  const learned = p.learned[lang].length;
  const totalLessons = lessonsFor(lang).length;
  const doneLessons = p.completedLessons[lang].length;

  const milestones = [
    { icon: "🌱", title: "Premier pas", desc: "Apprendre ton 1er mot", unlocked: learned >= 1 },
    { icon: "📘", title: "50 mots", desc: "Maîtriser les bases", unlocked: learned >= 50 },
    { icon: "📗", title: "100 mots", desc: "Cap des 100 mots", unlocked: learned >= 100 },
    { icon: "📙", title: "250 mots", desc: "Mi-parcours du catalogue", unlocked: learned >= 250 },
    { icon: "🏆", title: "500 mots", desc: "Catalogue complet appris", unlocked: learned >= 500 },
    { icon: "🔥", title: "Série 7 jours", desc: "Une semaine régulière", unlocked: streak.best >= 7 },
    { icon: "⭐", title: "Série 30 jours", desc: "Un mois de constance", unlocked: streak.best >= 30 },
    { icon: "🎓", title: "Toutes les leçons", desc: `${doneLessons}/${totalLessons} leçons terminées`, unlocked: totalLessons > 0 && doneLessons >= totalLessons }
  ];

  setContent(els.badges, ...milestones.map((m) =>
    h("article", { class: `badge-card${m.unlocked ? " unlocked" : ""}` },
      h("span", { class: "badge-icon", "aria-hidden": "true", text: m.icon }),
      h("div", {},
        h("h3", { text: m.title }),
        h("p", { text: m.desc })
      )
    )
  ));
}

export function renderStats() {
  if (!els.heatmap) return;
  const p = getProgress();
  const lang = p.language;
  const today = todayIso();
  const streak = computeStreak(p.activityDates, today);

  let totalReviews = 0;
  let totalCorrect = 0;
  for (const day of Object.values(p.history)) {
    const entry = day[lang];
    if (!entry) continue;
    totalReviews += entry.r || 0;
    totalCorrect += entry.c || 0;
  }

  const masteredCount = cardIdsForTheme(lang, "all")
    .filter((id) => masteryLevel(p.srs[lang][id]) === "mastered").length;
  const rate = totalReviews > 0 ? `${Math.round((totalCorrect / totalReviews) * 100)} %` : "—";

  els.langLabel.textContent = LANGUAGE_META[lang].label;
  els.successRate.textContent = rate;
  els.totalReviews.textContent = String(totalReviews);
  els.masteredCount.textContent = String(masteredCount);
  els.bestStreak.textContent = plural(streak.best, "jour");

  renderHeatmap(p, today);
  renderForecast(p, lang, today);
  renderThemeBreakdown(p, lang);
  renderBadges(p, lang, streak);
}

export function initStats() {
  Object.assign(els, {
    langLabel: $("#stats-lang-label"),
    successRate: $("#stats-success-rate"),
    totalReviews: $("#stats-total-reviews"),
    masteredCount: $("#stats-mastered-count"),
    bestStreak: $("#stats-best-streak"),
    heatmap: $("#stats-heatmap"),
    forecast: $("#stats-forecast"),
    themeList: $("#stats-themes"),
    badges: $("#stats-badges")
  });
}
