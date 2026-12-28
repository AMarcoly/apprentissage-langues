import { $, h, setContent, seededShuffle, plural } from "../ui/dom.js";
import { getProgress, commit } from "../services/storage.js";
import { deckFor, cardById, conjugationsFor, LANGUAGE_META } from "../data.js";
import { todayIso } from "../core/dates.js";
import { computeLevel, recordActivity } from "../core/progress.js";
import { resolveDifficulty, cardIdsForDifficulty } from "../core/difficulty.js";
import { checkAnswer } from "../core/match.js";
import { filterByLevel, buildCloze, tokenizeSentence, isScrambleCorrect } from "../core/practice.js";
import { speak, cancelSpeech } from "../services/speech.js";

const els = {};
const CONJ_ROUND_SIZE = 8;
const SENTENCE_ROUND_SIZE = 8;
const MATCH_PAIRS = 6;
const CHALLENGE_DURATION_SEC = 180;

let activeTab = "conjugation"; // "conjugation" | "sentences" | "match" | "challenge"
let stateLang = null;

// --- Conjugation state ---
let conjTense = "all";
let conjQueue = [];
let conjIndex = 0;
let conjScore = 0;
let conjChecked = null; // { ok, exact, typo, userText, expected }

// --- Sentences state (cloze + scramble) ---
let sentMode = "mixed"; // "mixed" | "cloze" | "scramble"
let sentQueue = []; // { type: "cloze"|"scramble", card, cloze?, tokens?, pool?, choices? }
let sentIndex = 0;
let sentScore = 0;
let sentChosen = []; // indices into pool for scramble
let sentChecked = null; // { ok, userText, expected }

// --- Match game state ---
let matchLeft = []; // { id, text }
let matchRight = []; // { id, text }
let matchMatched = new Set();
let matchSelectedLeft = null;
let matchSelectedRight = null;
let matchWrongPair = null;
let matchMistakes = 0;
let matchStartMs = 0;
let matchElapsedSec = 0;
let matchTimerId = null;
let matchDone = false;

// --- Daily 3-minute challenge state ---
let chalRunning = false;
let chalDone = false;
let chalTimeLeft = CHALLENGE_DURATION_SEC;
let chalTimerId = null;
let chalQuestions = []; // { kind, prompt, sub, choices, answer, speakText }
let chalIndex = 0;
let chalScore = 0;
let chalStreak = 0;
let chalBestStreak = 0;
let chalLastFeedback = null; // { ok, expected }

const currentLang = () => getProgress().language;
const currentDiff = () => {
  const p = getProgress();
  return resolveDifficulty(p.settings.difficulty, computeLevel(p, p.language));
};

function say(text, rate = 1) {
  if (!text) return;
  const p = getProgress();
  const baseRate = (p.settings.speechRate || 1) * currentDiff().rateFactor;
  speak(text, {
    lang: LANGUAGE_META[p.language].speech,
    rate: rate * baseRate,
    voiceUri: p.settings.voiceUri?.[p.language] || "",
    onStatus: (msg) => { if (els.audioStatus) els.audioStatus.textContent = msg; }
  });
}

function stopMatchTimer() {
  if (matchTimerId) {
    window.clearInterval(matchTimerId);
    matchTimerId = null;
  }
}

function stopChallengeTimer() {
  if (chalTimerId) {
    window.clearInterval(chalTimerId);
    chalTimerId = null;
  }
}

export function stopPractice() {
  cancelSpeech();
  stopMatchTimer();
  stopChallengeTimer();
}

// ============================================================
// 1. CONJUGATION DRILL
// ============================================================
function startConjugation() {
  const lang = currentLang();
  const data = conjugationsFor(lang);
  const diff = currentDiff();
  const levelCap = diff.manual ? diff.code : "B2";
  const allowedTenses = filterByLevel(data.tenses, levelCap);
  const tensesToUse = conjTense !== "all" && data.tenses.some((t) => t.id === conjTense)
    ? data.tenses.filter((t) => t.id === conjTense)
    : allowedTenses;
  const verbs = filterByLevel(data.verbs, levelCap);

  const pool = [];
  for (const verb of verbs) {
    for (const tense of tensesToUse) {
      const forms = verb.tenses[tense.id];
      if (!forms) continue;
      data.pronouns.forEach((pronoun, pIdx) => {
        if (forms[pIdx]) {
          pool.push({
            verb,
            tense,
            pronoun,
            pronounIndex: pIdx,
            expected: forms[pIdx]
          });
        }
      });
    }
  }

  const seed = `conj:${lang}:${conjTense}:${Date.now()}`;
  const shuffled = seededShuffle(pool.map((_, i) => String(i)), seed)
    .slice(0, CONJ_ROUND_SIZE)
    .map((item) => pool[Number(item.text)]);

  conjQueue = shuffled;
  conjIndex = 0;
  conjScore = 0;
  conjChecked = null;
  renderPractice();
}

function checkConjugation(rawInput) {
  const item = conjQueue[conjIndex];
  if (!item || conjChecked) return;
  const userText = String(rawInput || "").trim();
  if (!userText) return;
  const res = checkAnswer(userText, item.expected, { strict: currentDiff().strictTyping });
  if (res.ok) conjScore += 1;
  conjChecked = { ...res, userText, expected: item.expected };
  say(`${item.pronoun.split("/")[0].trim()} ${item.expected}`);
  renderPractice();
}

function nextConjugation() {
  conjIndex += 1;
  conjChecked = null;
  if (conjIndex >= conjQueue.length) {
    commit((p) => { recordActivity(p, todayIso()); });
  }
  renderPractice();
}

function renderConjugation() {
  const lang = currentLang();
  const data = conjugationsFor(lang);
  const diff = currentDiff();

  const tenseSelect = h("select", {
    class: "language-select practice-select",
    "aria-label": "Temps verbal",
    onChange: (e) => {
      conjTense = e.target.value;
      startConjugation();
    }
  },
    h("option", { value: "all", text: "Tous les temps" }),
    ...data.tenses.map((t) => h("option", { value: t.id, text: `${t.label} (${t.level})` }))
  );
  tenseSelect.value = data.tenses.some((t) => t.id === conjTense) ? conjTense : "all";

  const toolbar = h("div", { class: "practice-toolbar" },
    tenseSelect,
    h("span", { class: "subtle-tag", text: `${diff.badge} · ${Math.min(conjIndex + 1, conjQueue.length)} / ${conjQueue.length}` }),
    h("button", {
      type: "button",
      class: "button button-outline",
      text: "↻ Nouvelle série",
      onClick: startConjugation
    })
  );

  if (conjQueue.length === 0) {
    setContent(els.stage, toolbar, h("p", { class: "muted", text: "Aucun verbe disponible pour cette sélection." }));
    return;
  }

  if (conjIndex >= conjQueue.length) {
    const pct = Math.round((conjScore / conjQueue.length) * 100);
    setContent(els.stage,
      toolbar,
      h("div", { class: "practice-summary" },
        h("p", { class: "eyebrow", text: "SÉRIE TERMINÉE" }),
        h("h2", { text: `${conjScore} / ${conjQueue.length} formes correctes (${pct} %)` }),
        h("p", { class: "muted", text: pct >= 80 ? "Super maîtrise des temps !" : "Bon entraînement ! Recommence pour ancrer les formes irrégulières." }),
        h("button", { type: "button", class: "button button-dark", text: "Nouvelle série de conjugaison", onClick: startConjugation })
      )
    );
    return;
  }

  const item = conjQueue[conjIndex];
  const formInput = h("input", {
    class: "typing-input",
    type: "text",
    autocomplete: "off",
    spellcheck: "false",
    placeholder: `Conjugue « ${item.verb.infinitive} »…`,
    disabled: Boolean(conjChecked)
  });

  const form = h("form", {
    class: "typing-form practice-typing-form",
    onSubmit: (e) => {
      e.preventDefault();
      if (!conjChecked) checkConjugation(formInput.value);
    }
  },
    formInput,
    h("button", {
      type: "submit",
      class: "button button-dark",
      text: "Vérifier",
      disabled: Boolean(conjChecked)
    })
  );

  let feedbackNode = null;
  let tableNode = null;
  let nextBtn = null;

  if (conjChecked) {
    const cls = conjChecked.ok ? "exercise-feedback ok" : "exercise-feedback hint";
    const msg = conjChecked.exact
      ? `Exact ! ${item.pronoun} ${item.expected}`
      : conjChecked.typo
        ? `Presque exact (petite faute) : ${item.pronoun} ${item.expected}`
        : `Réponse attendue : « ${item.expected} » (${item.pronoun} ${item.expected})`;
    feedbackNode = h("div", { class: cls, text: msg });

    const forms = item.verb.tenses[item.tense.id] || [];
    tableNode = h("div", { class: "conj-table" },
      h("p", { class: "card-kicker", text: `RAPPEL · ${item.verb.infinitive.toUpperCase()} (${item.tense.label.toUpperCase()})` }),
      h("div", { class: "conj-grid" },
        ...data.pronouns.map((pr, idx) =>
          h("div", { class: `conj-cell${idx === item.pronounIndex ? " current" : ""}` },
            h("span", { class: "conj-pronoun", text: pr }),
            h("strong", { text: forms[idx] || "" })
          )
        )
      )
    );

    nextBtn = h("div", { class: "practice-next-row" },
      h("button", {
        type: "button",
        class: "audio-button",
        text: "🔊 Écouter",
        onClick: () => say(`${item.pronoun.split("/")[0].trim()} ${item.expected}`)
      }),
      h("button", {
        type: "button",
        class: "button button-dark",
        text: conjIndex + 1 < conjQueue.length ? "Question suivante →" : "Voir le bilan →",
        onClick: nextConjugation
      })
    );
  } else {
    window.setTimeout(() => formInput.focus(), 0);
  }

  setContent(els.stage,
    toolbar,
    h("div", { class: "practice-card" },
      h("div", { class: "card-badges" },
        h("span", { class: "card-language", text: item.tense.label.toUpperCase() }),
        h("span", { class: "card-theme-badge", text: `${item.verb.infinitive} (${item.verb.fr})` }),
        h("span", { class: "card-srs-badge", text: item.verb.level })
      ),
      h("p", { class: "practice-pronoun-prompt" },
        h("span", { class: "practice-pronoun-chip", text: item.pronoun }),
        h("span", { class: "practice-blank", text: conjChecked ? item.expected : "________" })
      ),
      form,
      feedbackNode,
      tableNode,
      nextBtn
    )
  );
}

// ============================================================
// 2. SENTENCES STUDIO (CLOZE & WORD SCRAMBLE)
// ============================================================
function startSentences() {
  const p = getProgress();
  const lang = p.language;
  const deck = deckFor(lang);
  const diff = currentDiff();
  const allIds = deck.map((_, i) => i);
  const filteredIds = cardIdsForDifficulty(allIds, diff);
  const seed = `sent:${lang}:${sentMode}:${Date.now()}`;
  const pickedIds = seededShuffle(filteredIds.map(String), seed)
    .map((item) => Number(item.text));

  const items = [];
  for (const id of pickedIds) {
    if (items.length >= SENTENCE_ROUND_SIZE) break;
    const card = cardById(lang, id);
    if (!card || !card.example) continue;
    const tokens = tokenizeSentence(card.example);
    if (tokens.length < 3 || tokens.length > 12) continue;

    const wantCloze = sentMode === "cloze" || (sentMode === "mixed" && items.length % 2 === 0);
    if (wantCloze) {
      const cloze = buildCloze(card);
      if (!cloze) continue;
      // Build 3 distractors from other cards
      const distractors = [];
      for (const otherId of pickedIds) {
        if (distractors.length >= 3) break;
        if (otherId === id) continue;
        const other = cardById(lang, otherId);
        if (!other) continue;
        const word = String(other.answer).split("/")[0].replace(/\([^)]*\)/g, "").trim();
        if (word && word.toLowerCase() !== cloze.missing.toLowerCase() && !distractors.includes(word)) {
          distractors.push(word);
        }
      }
      const choices = seededShuffle([cloze.missing, ...distractors], `${seed}:c:${id}`).map((x) => x.text);
      items.push({ type: "cloze", card, cloze, choices });
    } else {
      const pool = seededShuffle(tokens, `${seed}:s:${id}`).map((x, idx) => ({ idx, text: x.text }));
      items.push({ type: "scramble", card, tokens, pool });
    }
  }

  sentQueue = items;
  sentIndex = 0;
  sentScore = 0;
  sentChosen = [];
  sentChecked = null;
  renderPractice();
}

function submitSentenceCloze(answerText) {
  const item = sentQueue[sentIndex];
  if (!item || sentChecked) return;
  const trimmed = String(answerText || "").trim();
  if (!trimmed) return;
  const res = checkAnswer(trimmed, item.cloze.missing, { strict: currentDiff().strictTyping });
  if (res.ok) sentScore += 1;
  sentChecked = { ...res, userText: trimmed, expected: item.cloze.missing };
  say(item.cloze.sentence, 0.95);
  renderPractice();
}

function submitSentenceScramble() {
  const item = sentQueue[sentIndex];
  if (!item || sentChecked || sentChosen.length === 0) return;
  const built = sentChosen.map((i) => item.pool[i].text);
  const ok = isScrambleCorrect(built, item.card.example);
  if (ok) sentScore += 1;
  sentChecked = { ok, userText: built.join(" "), expected: item.card.example };
  say(item.card.example, 0.95);
  renderPractice();
}

function nextSentence() {
  sentIndex += 1;
  sentChosen = [];
  sentChecked = null;
  if (sentIndex >= sentQueue.length) {
    commit((p) => { recordActivity(p, todayIso()); });
  }
  renderPractice();
}

function renderSentences() {
  const diff = currentDiff();
  const modeSelect = h("select", {
    class: "language-select practice-select",
    "aria-label": "Type d’exercice sur les phrases",
    onChange: (e) => {
      sentMode = e.target.value;
      startSentences();
    }
  },
    h("option", { value: "mixed", text: "Mixte (à trous + ordre)" }),
    h("option", { value: "cloze", text: "Phrases à trous" }),
    h("option", { value: "scramble", text: "Remise en ordre" })
  );
  modeSelect.value = sentMode;

  const toolbar = h("div", { class: "practice-toolbar" },
    modeSelect,
    h("span", { class: "subtle-tag", text: `${diff.badge} · ${Math.min(sentIndex + 1, sentQueue.length)} / ${sentQueue.length}` }),
    h("button", { type: "button", class: "button button-outline", text: "↻ Nouvelle série", onClick: startSentences })
  );

  if (sentQueue.length === 0) {
    setContent(els.stage, toolbar, h("p", { class: "muted", text: "Aucune phrase disponible pour ce niveau." }));
    return;
  }

  if (sentIndex >= sentQueue.length) {
    const pct = Math.round((sentScore / sentQueue.length) * 100);
    setContent(els.stage,
      toolbar,
      h("div", { class: "practice-summary" },
        h("p", { class: "eyebrow", text: "ATELIER PHRASES TERMINÉ" }),
        h("h2", { text: `${sentScore} / ${sentQueue.length} phrases réussies (${pct} %)` }),
        h("p", { class: "muted", text: pct >= 75 ? "Excellente construction de phrases !" : "Continue comme ça, la syntaxe vient avec la répétition." }),
        h("button", { type: "button", class: "button button-dark", text: "Nouvelle série de phrases", onClick: startSentences })
      )
    );
    return;
  }

  const item = sentQueue[sentIndex];
  const bodyChildren = [];

  if (item.type === "cloze") {
    const useTyping = diff.code === "B1" || diff.code === "B2";
    bodyChildren.push(
      h("div", { class: "card-badges" },
        h("span", { class: "card-language", text: "PHRASE À TROUS" }),
        h("span", { class: "card-theme-badge", text: `Indice : ${item.cloze.hint}` })
      ),
      h("p", { class: "practice-sentence", text: sentChecked ? item.cloze.sentence : item.cloze.blanked }),
      h("p", { class: "muted", text: item.cloze.translationFr })
    );

    if (!sentChecked) {
      if (useTyping) {
        const input = h("input", {
          class: "typing-input",
          type: "text",
          autocomplete: "off",
          spellcheck: "false",
          placeholder: "Mot manquant…"
        });
        bodyChildren.push(
          h("form", {
            class: "typing-form practice-typing-form",
            onSubmit: (e) => {
              e.preventDefault();
              submitSentenceCloze(input.value);
            }
          }, input, h("button", { type: "submit", class: "button button-dark", text: "Vérifier" }))
        );
        window.setTimeout(() => input.focus(), 0);
      } else {
        bodyChildren.push(
          h("div", { class: "card-qcm-options" },
            ...item.choices.map((choice) =>
              h("button", {
                type: "button",
                class: "quiz-option card-qcm-option",
                text: choice,
                onClick: () => submitSentenceCloze(choice)
              })
            )
          )
        );
      }
    }
  } else {
    // Scramble
    bodyChildren.push(
      h("div", { class: "card-badges" },
        h("span", { class: "card-language", text: "REMISE EN ORDRE" }),
        h("button", {
          type: "button",
          class: "audio-button",
          text: "🔊 Écouter l’indice audio",
          onClick: () => say(item.card.example, 0.9)
        })
      ),
      h("p", { class: "practice-sentence", text: item.card.exampleFr || item.card.prompt }),
      h("div", { class: "scramble-answer-zone", "aria-label": "Ta phrase construite" },
        ...(sentChosen.length === 0
          ? [h("span", { class: "muted", text: "Clique sur les mots ci-dessous dans le bon ordre…" })]
          : sentChosen.map((poolIdx, pos) =>
              h("button", {
                type: "button",
                class: "word-chip scramble-chip selected",
                text: item.pool[poolIdx].text,
                disabled: Boolean(sentChecked),
                onClick: () => {
                  sentChosen.splice(pos, 1);
                  renderPractice();
                }
              })
            ))
      ),
      h("div", { class: "scramble-bank" },
        ...item.pool.map((tok, poolIdx) => {
          const used = sentChosen.includes(poolIdx);
          return h("button", {
            type: "button",
            class: `word-chip scramble-chip${used ? " used" : ""}`,
            text: tok.text,
            disabled: used || Boolean(sentChecked),
            onClick: () => {
              sentChosen.push(poolIdx);
              renderPractice();
            }
          });
        })
      )
    );

    if (!sentChecked) {
      bodyChildren.push(
        h("div", { class: "practice-next-row" },
          h("button", {
            type: "button",
            class: "button button-outline",
            text: "Effacer",
            disabled: sentChosen.length === 0,
            onClick: () => {
              sentChosen = [];
              renderPractice();
            }
          }),
          h("button", {
            type: "button",
            class: "button button-dark",
            text: "Vérifier la phrase",
            disabled: sentChosen.length !== item.pool.length,
            onClick: submitSentenceScramble
          })
        )
      );
    }
  }

  if (sentChecked) {
    bodyChildren.push(
      h("div", {
        class: sentChecked.ok ? "exercise-feedback ok" : "exercise-feedback hint",
        text: sentChecked.ok
          ? `Bravo ! « ${item.card.example} »`
          : `Correction : « ${item.card.example} »`
      }),
      h("div", { class: "practice-next-row" },
        h("button", {
          type: "button",
          class: "audio-button",
          text: "🔊 Réécouter",
          onClick: () => say(item.card.example, 0.95)
        }),
        h("button", {
          type: "button",
          class: "button button-dark",
          text: sentIndex + 1 < sentQueue.length ? "Phrase suivante →" : "Voir le bilan →",
          onClick: nextSentence
        })
      )
    );
  }

  setContent(els.stage, toolbar, h("div", { class: "practice-card" }, ...bodyChildren));
}

// ============================================================
// 3. FAST PAIR MATCHING MINI-GAME
// ============================================================
function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function startMatchGame() {
  stopMatchTimer();
  const p = getProgress();
  const lang = p.language;
  const deck = deckFor(lang);
  const diff = currentDiff();
  const allIds = deck.map((_, i) => i);
  const filteredIds = cardIdsForDifficulty(allIds, diff);
  const seed = `match:${lang}:${Date.now()}`;
  const chosenIds = seededShuffle(filteredIds.map(String), seed)
    .slice(0, MATCH_PAIRS)
    .map((x) => Number(x.text));

  const cards = chosenIds.map((id) => ({ id, ...cardById(lang, id) }));
  matchLeft = seededShuffle(cards.map((c) => JSON.stringify({ id: c.id, text: c.prompt })), `${seed}:L`)
    .map((x) => JSON.parse(x.text));
  matchRight = seededShuffle(cards.map((c) => JSON.stringify({ id: c.id, text: c.answer })), `${seed}:R`)
    .map((x) => JSON.parse(x.text));

  matchMatched = new Set();
  matchSelectedLeft = null;
  matchSelectedRight = null;
  matchWrongPair = null;
  matchMistakes = 0;
  matchStartMs = Date.now();
  matchElapsedSec = 0;
  matchDone = false;

  matchTimerId = window.setInterval(() => {
    if (matchDone) return;
    matchElapsedSec = Math.floor((Date.now() - matchStartMs) / 1000);
    const timerEl = $("#practice-match-timer");
    if (timerEl) timerEl.textContent = `⏱ ${formatTimer(matchElapsedSec)}`;
  }, 500);

  renderPractice();
}

function tryMatchPair() {
  if (matchSelectedLeft === null || matchSelectedRight === null) return;
  const leftId = matchSelectedLeft;
  const rightId = matchSelectedRight;

  if (leftId === rightId) {
    matchMatched.add(leftId);
    const rightItem = matchRight.find((x) => x.id === rightId);
    if (rightItem) say(rightItem.text, 1);
    matchSelectedLeft = null;
    matchSelectedRight = null;
    matchWrongPair = null;

    if (matchMatched.size === matchLeft.length) {
      matchDone = true;
      stopMatchTimer();
      matchElapsedSec = Math.max(1, Math.floor((Date.now() - matchStartMs) / 1000));
      commit((p) => { recordActivity(p, todayIso()); });
    }
    renderPractice();
  } else {
    matchMistakes += 1;
    matchWrongPair = { left: leftId, right: rightId };
    matchSelectedLeft = null;
    matchSelectedRight = null;
    renderPractice();
    window.setTimeout(() => {
      matchWrongPair = null;
      renderPractice();
    }, 450);
  }
}

function renderMatchGame() {
  const diff = currentDiff();
  const toolbar = h("div", { class: "practice-toolbar" },
    h("span", { class: "subtle-tag", id: "practice-match-timer", text: `⏱ ${formatTimer(matchElapsedSec)}` }),
    h("span", { class: "subtle-tag", text: `${matchMatched.size} / ${matchLeft.length} paires · ${diff.badge}` }),
    h("button", { type: "button", class: "button button-outline", text: "↻ Nouvelle manche", onClick: startMatchGame })
  );

  if (matchDone) {
    const totalAttempts = matchLeft.length + matchMistakes;
    const accuracy = totalAttempts ? Math.round((matchLeft.length / totalAttempts) * 100) : 100;
    setContent(els.stage,
      toolbar,
      h("div", { class: "practice-summary" },
        h("p", { class: "eyebrow", text: "MANCHE TERMINÉE !" }),
        h("h2", { text: `${formatTimer(matchElapsedSec)} · ${accuracy} % de précision` }),
        h("p", { class: "muted", text: matchMistakes === 0 ? "Sans aucune erreur — bravo !" : `${plural(matchMistakes, "erreur")} sur cette manche.` }),
        h("button", { type: "button", class: "button button-dark", text: "Rejouer une manche", onClick: startMatchGame })
      )
    );
    return;
  }

  const leftCol = h("div", { class: "match-col" },
    h("p", { class: "card-kicker", text: "FRANÇAIS" }),
    ...matchLeft.map((item) => {
      const done = matchMatched.has(item.id);
      const selected = matchSelectedLeft === item.id;
      const wrong = matchWrongPair?.left === item.id;
      return h("button", {
        type: "button",
        class: `match-tile${done ? " matched" : ""}${selected ? " selected" : ""}${wrong ? " wrong" : ""}`,
        disabled: done,
        text: item.text,
        onClick: () => {
          matchSelectedLeft = selected ? null : item.id;
          if (matchSelectedLeft !== null && matchSelectedRight !== null) tryMatchPair();
          else renderPractice();
        }
      });
    })
  );

  const rightCol = h("div", { class: "match-col" },
    h("p", { class: "card-kicker", text: LANGUAGE_META[currentLang()].upper }),
    ...matchRight.map((item) => {
      const done = matchMatched.has(item.id);
      const selected = matchSelectedRight === item.id;
      const wrong = matchWrongPair?.right === item.id;
      return h("button", {
        type: "button",
        class: `match-tile${done ? " matched" : ""}${selected ? " selected" : ""}${wrong ? " wrong" : ""}`,
        disabled: done,
        text: item.text,
        onClick: () => {
          matchSelectedRight = selected ? null : item.id;
          if (matchSelectedLeft !== null && matchSelectedRight !== null) tryMatchPair();
          else renderPractice();
        }
      });
    })
  );

  setContent(els.stage,
    toolbar,
    h("div", { class: "practice-card" },
      h("p", { class: "muted", style: "margin-top:0;", text: "Associe chaque mot français à sa traduction le plus vite possible." }),
      h("div", { class: "match-board" }, leftCol, rightCol)
    )
  );
}

// ============================================================
// 4. DAILY 3-MINUTE CHALLENGE
// ============================================================
function buildDailyChallengeQuestions() {
  const lang = currentLang();
  const deck = deckFor(lang);
  const diff = currentDiff();
  const seed = `daily-challenge:${lang}:${todayIso()}:${diff.code}`;
  const ids = cardIdsForDifficulty(deck.map((_, i) => i), diff);
  const shuffledIds = seededShuffle(ids.map(String), seed).map((x) => Number(x.text));

  const questions = [];
  const total = Math.min(24, shuffledIds.length);

  for (let i = 0; i < total; i += 1) {
    const id = shuffledIds[i];
    const card = cardById(lang, id);
    if (!card) continue;

    // Collect 3 distractors
    const distractors = [];
    for (let k = 1; k < shuffledIds.length && distractors.length < 3; k += 1) {
      const other = cardById(lang, shuffledIds[(i + k * 7) % shuffledIds.length]);
      if (other && other.answer !== card.answer && !distractors.includes(other.answer)) {
        distractors.push(other.answer);
      }
    }

    const cloze = i % 3 === 2 ? buildCloze(card) : null;
    if (cloze) {
      const cDistractors = distractors.map((d) => String(d).split("/")[0].replace(/\([^)]*\)/g, "").trim()).filter((d) => d && d.toLowerCase() !== cloze.missing.toLowerCase());
      const choices = seededShuffle([cloze.missing, ...cDistractors.slice(0, 3)], `${seed}:q:${i}`).map((x) => x.text);
      questions.push({
        kind: "PHRASE À TROUS",
        prompt: cloze.blanked,
        sub: cloze.translationFr,
        choices,
        answer: cloze.missing,
        speakText: cloze.sentence
      });
    } else {
      const choices = seededShuffle([card.answer, ...distractors], `${seed}:q:${i}`).map((x) => x.text);
      questions.push({
        kind: "TRADUCTION RAPIDE",
        prompt: card.prompt,
        sub: card.exampleFr || "",
        choices,
        answer: card.answer,
        speakText: card.answer
      });
    }
  }
  return questions;
}

function finishDailyChallenge() {
  stopChallengeTimer();
  chalRunning = false;
  chalDone = true;
  if (chalIndex > 0) {
    commit((p) => { recordActivity(p, todayIso()); });
  }
  renderPractice();
}

function startDailyChallenge() {
  stopChallengeTimer();
  chalQuestions = buildDailyChallengeQuestions();
  chalIndex = 0;
  chalScore = 0;
  chalStreak = 0;
  chalBestStreak = 0;
  chalTimeLeft = CHALLENGE_DURATION_SEC;
  chalLastFeedback = null;
  chalRunning = true;
  chalDone = false;

  chalTimerId = window.setInterval(() => {
    if (!chalRunning) return;
    chalTimeLeft = Math.max(0, chalTimeLeft - 1);
    const el = $("#practice-challenge-timer");
    if (el) el.textContent = `⏱ ${formatTimer(chalTimeLeft)}`;
    if (chalTimeLeft <= 0) finishDailyChallenge();
  }, 1000);

  renderPractice();
}

function answerDailyChallenge(choice) {
  const q = chalQuestions[chalIndex];
  if (!q || !chalRunning) return;
  const ok = choice === q.answer;
  if (ok) {
    chalScore += 1;
    chalStreak += 1;
    chalBestStreak = Math.max(chalBestStreak, chalStreak);
    say(q.speakText, 1.05);
  } else {
    chalStreak = 0;
  }
  chalLastFeedback = { ok, expected: q.answer };
  chalIndex += 1;
  if (chalIndex >= chalQuestions.length) {
    finishDailyChallenge();
    return;
  }
  renderPractice();
}

function renderDailyChallenge() {
  const diff = currentDiff();

  if (!chalRunning && !chalDone) {
    setContent(els.stage,
      h("div", { class: "practice-summary" },
        h("p", { class: "eyebrow", text: `DÉFI DU ${todayIso()} · ${diff.badge}` }),
        h("h2", { text: "Défi express · 3 minutes" }),
        h("p", { class: "muted", text: "Enchaîne jusqu’à 24 questions rapides (vocabulaire, idiomes et phrases à trous) en 3 minutes pour booster ta régularité." }),
        h("button", { type: "button", class: "button button-dark", text: "🔥 Lancer le défi (03:00)", onClick: startDailyChallenge })
      )
    );
    return;
  }

  const toolbar = h("div", { class: "practice-toolbar" },
    h("span", { class: "subtle-tag", id: "practice-challenge-timer", text: `⏱ ${formatTimer(chalTimeLeft)}` }),
    h("span", { class: "subtle-tag", text: `✓ ${chalScore} / ${chalIndex}` }),
    chalStreak >= 2 ? h("span", { class: "card-srs-badge mastered", text: `🔥 Série ×${chalStreak}` }) : null,
    h("button", { type: "button", class: "button button-outline", text: "↻ Recommencer", onClick: startDailyChallenge })
  );

  if (chalDone) {
    const pct = chalIndex > 0 ? Math.round((chalScore / chalIndex) * 100) : 0;
    const elapsed = CHALLENGE_DURATION_SEC - chalTimeLeft;
    setContent(els.stage,
      toolbar,
      h("div", { class: "practice-summary" },
        h("p", { class: "eyebrow", text: "DÉFI QUOTIDIEN TERMINÉ !" }),
        h("h2", { text: `${chalScore} bonnes réponses (${pct} %)` }),
        h("p", { class: "muted", text: `Temps : ${formatTimer(elapsed)} · Meilleure série : ${chalBestStreak} d’affilée.` }),
        h("button", { type: "button", class: "button button-dark", text: "Rejouer le défi du jour", onClick: startDailyChallenge })
      )
    );
    return;
  }

  const q = chalQuestions[chalIndex];
  setContent(els.stage,
    toolbar,
    h("div", { class: "practice-card" },
      h("div", { class: "card-badges" },
        h("span", { class: "card-language", text: q.kind }),
        h("span", { class: "card-theme-badge", text: `Question ${chalIndex + 1} / ${chalQuestions.length}` })
      ),
      h("p", { class: "practice-sentence", text: q.prompt }),
      q.sub ? h("p", { class: "muted", text: q.sub }) : null,
      h("div", { class: "card-qcm-options" },
        ...q.choices.map((choice) =>
          h("button", {
            type: "button",
            class: "quiz-option card-qcm-option",
            text: choice,
            onClick: () => answerDailyChallenge(choice)
          })
        )
      ),
      chalLastFeedback
        ? h("div", {
            class: chalLastFeedback.ok ? "exercise-feedback ok" : "exercise-feedback hint",
            style: "margin-top: 12px;",
            text: chalLastFeedback.ok
              ? `✓ Bien joué ! (« ${chalLastFeedback.expected} »)`
              : `Précédente : « ${chalLastFeedback.expected} »`
          })
        : null
    )
  );
}

// ============================================================
// PUBLIC RENDER & INIT
// ============================================================
function ensureInitialized() {
  const lang = currentLang();
  if (stateLang !== lang) {
    stateLang = lang;
    conjTense = "all";
    conjQueue = [];
    sentQueue = [];
    matchLeft = [];
    chalRunning = false;
    chalDone = false;
    stopMatchTimer();
    stopChallengeTimer();
  }
  if (activeTab === "conjugation" && conjQueue.length === 0) startConjugation();
  if (activeTab === "sentences" && sentQueue.length === 0) startSentences();
  if (activeTab === "match" && matchLeft.length === 0) startMatchGame();
}

export function renderPractice() {
  if (!els.stage) return;
  const lang = currentLang();
  if (els.langLabel) els.langLabel.textContent = LANGUAGE_META[lang].label;

  els.tabs.forEach((btn) => {
    const selected = btn.dataset.practiceTab === activeTab;
    btn.classList.toggle("active", selected);
    btn.setAttribute("aria-selected", String(selected));
  });

  if (stateLang !== lang) {
    ensureInitialized();
    return;
  }

  if (activeTab === "conjugation") {
    if (conjQueue.length === 0) { startConjugation(); return; }
    renderConjugation();
  } else if (activeTab === "sentences") {
    if (sentQueue.length === 0) { startSentences(); return; }
    renderSentences();
  } else if (activeTab === "match") {
    if (matchLeft.length === 0) { startMatchGame(); return; }
    renderMatchGame();
  } else {
    renderDailyChallenge();
  }
}

export function initPractice() {
  els.langLabel = $("#practice-lang-label");
  els.stage = $("#practice-stage");
  els.audioStatus = $("#practice-audio-status");
  els.tabs = Array.from(document.querySelectorAll("[data-practice-tab]"));

  els.tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextTab = btn.dataset.practiceTab;
      if (nextTab === activeTab) return;
      stopMatchTimer();
      stopChallengeTimer();
      cancelSpeech();
      activeTab = nextTab;
      renderPractice();
    });
  });
}
