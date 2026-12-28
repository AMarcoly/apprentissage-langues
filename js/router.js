import { $ } from "./ui/dom.js";

export const VIEWS = ["dashboard", "path", "cards", "lessons", "chat", "practice", "lexicon", "stats", "settings"];
const MORE_VIEWS = new Set(["practice", "path", "lexicon", "stats", "settings"]);
const hooks = new Map();
let current = null;

function setMoreSheetOpen(open) {
  const sheet = $("#mobile-more-sheet");
  const backdrop = $("#mobile-more-backdrop");
  const trigger = $("#mobile-more-button");
  if (sheet) sheet.hidden = !open;
  if (backdrop) backdrop.hidden = !open;
  if (trigger) trigger.setAttribute("aria-expanded", String(open));
}

export function registerView(name, viewHooks) {
  hooks.set(name, viewHooks);
}

export function activeView() {
  return current;
}

function viewFromHash() {
  const hash = window.location.hash.replace(/^#/, "");
  return VIEWS.includes(hash) ? hash : null;
}

export function showView(name, { updateHistory = true } = {}) {
  const target = VIEWS.includes(name) ? name : "dashboard";
  const changed = current !== target;
  setMoreSheetOpen(false);
  if (changed && current) hooks.get(current)?.onLeave?.();
  current = target;

  document.querySelectorAll(".view").forEach((view) => {
    const selected = view.id === `view-${target}`;
    view.classList.toggle("active", selected);
    view.hidden = !selected;
  });
  document.querySelectorAll(".nav-item[data-nav], .sheet-item[data-nav]").forEach((button) => {
    const selected = button.dataset.nav === target;
    button.classList.toggle("active", selected);
    if (selected) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  const moreBtn = $("#mobile-more-button");
  if (moreBtn) {
    moreBtn.classList.toggle("active", MORE_VIEWS.has(target));
  }

  if (updateHistory && window.location.hash !== `#${target}`) {
    window.history.pushState({ view: target }, "", `#${target}`);
  }

  hooks.get(target)?.onEnter?.({ changed });

  if (changed) {
    $("#main-content")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

export function initRouter() {
  document.querySelectorAll("[data-nav]").forEach((element) => {
    element.addEventListener("click", (event) => {
      event.preventDefault();
      showView(element.dataset.nav);
    });
  });
  const moreBtn = $("#mobile-more-button");
  const backdrop = $("#mobile-more-backdrop");
  const sheet = $("#mobile-more-sheet");
  moreBtn?.addEventListener("click", () => {
    setMoreSheetOpen(Boolean(sheet?.hidden));
  });
  backdrop?.addEventListener("click", () => setMoreSheetOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sheet && !sheet.hidden) setMoreSheetOpen(false);
  });
  window.addEventListener("hashchange", () => {
    const view = viewFromHash() || "dashboard";
    if (view !== current) showView(view, { updateHistory: false });
  });
  showView(viewFromHash() || "dashboard", { updateHistory: false });
}
