import { $, h, setContent, plural } from "../ui/dom.js";
import { getProgress, commit } from "../services/storage.js";
import { deckFor, themes, themeById, LANGUAGE_META } from "../data.js";
import { todayIso } from "../core/dates.js";
import { isDue, masteryLevel } from "../core/srs.js";
import { normalizeAnswer } from "../core/match.js";
import { parseDelimitedCards, serializeToCsv, serializeToAnkiTsv } from "../core/csv.js";
import { speak } from "../services/speech.js";
import { showView } from "../router.js";
import { startSession } from "./cards.js";

const els = {};
const PAGE_SIZE = 40;
const STATUS_LABELS = { new: "Nouveau", learning: "À consolider", review: "En révision", mastered: "Maîtrisé" };

let searchQuery = "";
let themeFilter = "all";
let statusFilter = "all";
let visibleLimit = PAGE_SIZE;

function toggleInList(list, id) {
  const idx = list.indexOf(id);
  if (idx >= 0) list.splice(idx, 1);
  else list.push(id);
}

function downloadTextFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function launchTargetedReview(themeKey) {
  const p = getProgress();
  const lang = p.language;
  const list = themeKey === "favorites" ? p.favorites[lang] : p.hardCards[lang];
  if (!list || list.length === 0) return;
  commit((prog) => { prog.activeTheme[lang] = themeKey; });
  showView("cards");
  startSession({ reset: true, mode: "practice" });
}

function allEntriesForLang(p, lang) {
  const catalog = deckFor(lang).map((card, index) => ({ ...card, id: index, isCustom: false }));
  const custom = (p.customCards[lang] || []).map((card) => ({ ...card, isCustom: true }));
  return custom.concat(catalog);
}

function populateThemeFilter(p, lang) {
  const customCount = (p.customCards[lang] || []).length;
  const options = [
    h("option", { value: "all", text: `Tous les thèmes (${deckFor(lang).length + customCount})` }),
    h("option", { value: "custom", text: `Carnet personnel (${customCount})` }),
    ...themes.map((t) => h("option", { value: t.id, text: t.label }))
  ];
  els.themeFilter.replaceChildren(...options);
  els.themeFilter.value = themeFilter;
}

export function renderLexicon() {
  if (!els.list) return;
  const p = getProgress();
  const lang = p.language;
  const today = todayIso();
  const meta = LANGUAGE_META[lang];
  const srsMap = p.srs[lang];
  const favSet = new Set(p.favorites[lang]);
  const hardSet = new Set(p.hardCards[lang]);

  els.langLabel.textContent = meta.label;
  populateThemeFilter(p, lang);
  if (els.reviewFavBtn) {
    const n = p.favorites[lang].length;
    els.reviewFavBtn.disabled = n === 0;
    els.reviewFavBtn.textContent = `★ Réviser mes favoris (${n})`;
  }
  if (els.reviewHardBtn) {
    const n = p.hardCards[lang].length;
    els.reviewHardBtn.disabled = n === 0;
    els.reviewHardBtn.textContent = `⚑ Réviser mes difficiles (${n})`;
  }

  const q = normalizeAnswer(searchQuery);
  const filtered = allEntriesForLang(p, lang).filter((card) => {
    if (themeFilter !== "all" && card.theme !== themeFilter) return false;
    const entry = srsMap[card.id];
    const level = masteryLevel(entry);
    if (statusFilter === "due" && !isDue(entry, today)) return false;
    if (["new", "learning", "review", "mastered"].includes(statusFilter) && level !== statusFilter) return false;
    if (statusFilter === "favorite" && !favSet.has(card.id)) return false;
    if (statusFilter === "hard" && !hardSet.has(card.id)) return false;
    if (q) {
      const hay = normalizeAnswer(`${card.prompt} ${card.answer} ${card.example || ""}`);
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  els.count.textContent = plural(filtered.length, "mot trouvé", "mots trouvés");

  if (filtered.length === 0) {
    setContent(els.list, h("p", { class: "muted lexicon-empty", text: "Aucun mot ne correspond à ces critères." }));
    els.moreBtn.hidden = true;
    return;
  }

  const slice = filtered.slice(0, visibleLimit);
  const rows = slice.map((card) => {
    const entry = srsMap[card.id];
    const level = masteryLevel(entry);
    const due = isDue(entry, today);
    const isFav = favSet.has(card.id);
    const isHard = hardSet.has(card.id);
    const tObj = themeById(card.theme);

    const badges = [
      h("span", { class: "card-theme-badge", text: tObj ? tObj.shortLabel : card.theme }),
      h("span", {
        class: `card-srs-badge${level === "mastered" ? " mastered" : ""}`,
        text: due ? "À réviser" : STATUS_LABELS[level]
      })
    ];

    const actions = [
      h("button", {
        type: "button",
        class: "audio-button",
        text: "🔊",
        "aria-label": `Écouter ${card.answer}`,
        onClick: () => speak(card.answer, {
          lang: meta.speech,
          rate: p.settings.speechRate || 1,
          voiceUri: p.settings.voiceUri?.[lang] || "",
          onStatus: (msg) => { els.audioStatus.textContent = msg; }
        })
      }),
      h("button", {
        type: "button",
        class: `icon-toggle${isFav ? " active" : ""}`,
        text: isFav ? "★" : "☆",
        title: isFav ? "Retirer des favoris" : "Ajouter aux favoris",
        "aria-pressed": String(isFav),
        onClick: () => commit((prog) => { toggleInList(prog.favorites[lang], card.id); })
      }),
      h("button", {
        type: "button",
        class: `icon-toggle icon-hard${isHard ? " active" : ""}`,
        text: "⚑",
        title: isHard ? "Retirer de Difficiles" : "Marquer comme difficile",
        "aria-pressed": String(isHard),
        onClick: () => commit((prog) => { toggleInList(prog.hardCards[lang], card.id); })
      })
    ];

    if (entry) {
      actions.push(h("button", {
        type: "button",
        class: "icon-toggle",
        text: "↺",
        title: "Remettre cette carte à zéro",
        onClick: () => commit((prog) => {
          delete prog.srs[lang][card.id];
          prog.learned[lang] = prog.learned[lang].filter((x) => x !== card.id);
        })
      }));
    }

    if (card.isCustom) {
      actions.push(h("button", {
        type: "button",
        class: "icon-toggle icon-hard",
        text: "✕",
        title: "Supprimer du carnet personnel",
        onClick: () => commit((prog) => {
          prog.customCards[lang] = prog.customCards[lang].filter((c) => c.id !== card.id);
          delete prog.srs[lang][card.id];
          prog.learned[lang] = prog.learned[lang].filter((x) => x !== card.id);
          prog.favorites[lang] = prog.favorites[lang].filter((x) => x !== card.id);
          prog.hardCards[lang] = prog.hardCards[lang].filter((x) => x !== card.id);
        })
      }));
    }

    return h("article", { class: "lexicon-row" },
      h("div", { class: "lexicon-main" },
        h("div", { class: "lexicon-words" },
          h("strong", { text: card.prompt }),
          h("span", { class: "lexicon-sep", "aria-hidden": "true", text: "→" }),
          h("span", { class: "lexicon-answer", text: card.answer })
        ),
        card.example ? h("p", { class: "lexicon-example", text: `${card.example}${card.exampleFr ? ` — ${card.exampleFr}` : ""}` }) : null,
        h("div", { class: "lexicon-badges" }, ...badges)
      ),
      h("div", { class: "lexicon-actions" }, ...actions)
    );
  });

  setContent(els.list, ...rows);
  els.moreBtn.hidden = filtered.length <= visibleLimit;
  if (!els.moreBtn.hidden) {
    els.moreBtn.textContent = `Afficher plus (${filtered.length - visibleLimit} restants)`;
  }
}

export function initLexicon() {
  Object.assign(els, {
    langLabel: $("#lexicon-lang-label"),
    search: $("#lexicon-search"),
    themeFilter: $("#lexicon-theme-filter"),
    statusFilter: $("#lexicon-status-filter"),
    count: $("#lexicon-count"),
    audioStatus: $("#lexicon-audio-status"),
    list: $("#lexicon-list"),
    moreBtn: $("#lexicon-more-button"),
    customForm: $("#custom-card-form"),
    customPrompt: $("#custom-prompt"),
    customAnswer: $("#custom-answer"),
    customExample: $("#custom-example"),
    customExampleFr: $("#custom-example-fr"),
    customStatus: $("#custom-card-status"),
    importCsvInput: $("#lexicon-import-csv"),
    exportCsvBtn: $("#lexicon-export-csv"),
    exportAnkiBtn: $("#lexicon-export-anki"),
    reviewFavBtn: $("#lexicon-review-favorites"),
    reviewHardBtn: $("#lexicon-review-hard")
  });

  els.reviewFavBtn?.addEventListener("click", () => launchTargetedReview("favorites"));
  els.reviewHardBtn?.addEventListener("click", () => launchTargetedReview("hard"));

  els.exportCsvBtn?.addEventListener("click", () => {
    const p = getProgress();
    const lang = p.language;
    const custom = p.customCards[lang] || [];
    const cards = custom.length > 0 ? custom : deckFor(lang);
    const label = custom.length > 0 ? "carnet" : "catalogue";
    downloadTextFile(`lingua-${lang}-${label}.csv`, serializeToCsv(cards), "text/csv;charset=utf-8");
    els.customStatus.textContent = `${plural(cards.length, "carte exportée", "cartes exportées")} en CSV.`;
  });

  els.exportAnkiBtn?.addEventListener("click", () => {
    const p = getProgress();
    const lang = p.language;
    const custom = p.customCards[lang] || [];
    const cards = custom.length > 0 ? custom : deckFor(lang);
    const label = custom.length > 0 ? "carnet" : "catalogue";
    downloadTextFile(`lingua-${lang}-${label}-anki.txt`, serializeToAnkiTsv(cards), "text/plain;charset=utf-8");
    els.customStatus.textContent = `${plural(cards.length, "carte exportée", "cartes exportées")} au format Anki (.txt).`;
  });

  els.importCsvInput?.addEventListener("change", async () => {
    const file = els.importCsvInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseDelimitedCards(text);
      if (parsed.length === 0) {
        els.customStatus.textContent = "Aucune carte valide trouvée (format attendu : Français, Traduction, Exemple optionnel).";
        return;
      }
      const p = getProgress();
      const lang = p.language;
      const existingKeys = new Set(
        (p.customCards[lang] || []).map((c) => `${c.prompt.toLowerCase()}::${c.answer.toLowerCase()}`)
      );
      const toAdd = [];
      for (const item of parsed) {
        const key = `${item.prompt.toLowerCase()}::${item.answer.toLowerCase()}`;
        if (existingKeys.has(key)) continue;
        existingKeys.add(key);
        toAdd.push({
          id: `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          theme: "custom",
          ...item
        });
      }
      if (toAdd.length > 0) {
        commit((prog) => {
          prog.customCards[lang] = toAdd.concat(prog.customCards[lang]);
        });
      }
      const skipped = parsed.length - toAdd.length;
      els.customStatus.textContent = toAdd.length > 0
        ? `${plural(toAdd.length, "carte importée", "cartes importées")} dans ton carnet${skipped ? ` (${skipped} doublon(s) ignoré(s))` : ""} !`
        : "Toutes les cartes de ce fichier sont déjà dans ton carnet.";
    } catch {
      els.customStatus.textContent = "Impossible de lire ce fichier CSV/Anki.";
    } finally {
      els.importCsvInput.value = "";
    }
  });

  els.search.addEventListener("input", () => {
    searchQuery = els.search.value;
    visibleLimit = PAGE_SIZE;
    renderLexicon();
  });

  els.themeFilter.addEventListener("change", () => {
    themeFilter = els.themeFilter.value;
    visibleLimit = PAGE_SIZE;
    renderLexicon();
  });

  els.statusFilter.addEventListener("change", () => {
    statusFilter = els.statusFilter.value;
    visibleLimit = PAGE_SIZE;
    renderLexicon();
  });

  els.moreBtn.addEventListener("click", () => {
    visibleLimit += PAGE_SIZE;
    renderLexicon();
  });

  els.customForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const prompt = els.customPrompt.value.trim();
    const answer = els.customAnswer.value.trim();
    const example = els.customExample.value.trim();
    const exampleFr = els.customExampleFr.value.trim();
    if (!prompt || !answer) return;

    const id = `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    commit((p) => {
      p.customCards[p.language].unshift({ id, theme: "custom", prompt, answer, example, exampleFr });
    });
    els.customForm.reset();
    els.customStatus.textContent = `« ${prompt} → ${answer} » ajouté à ton carnet personnel et inclus dans les flashcards !`;
  });
}
