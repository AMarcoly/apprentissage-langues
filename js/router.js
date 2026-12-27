import { $ } from "./ui/dom.js";

export const VIEWS = ["dashboard", "path", "cards", "lessons", "chat", "lexicon", "stats", "settings"];
const hooks = new Map();
let current = null;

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
  if (changed && current) hooks.get(current)?.onLeave?.();
  current = target;

  document.querySelectorAll(".view").forEach((view) => {
    const selected = view.id === `view-${target}`;
    view.classList.toggle("active", selected);
    view.hidden = !selected;
  });
  document.querySelectorAll(".nav-item[data-nav]").forEach((button) => {
    const selected = button.dataset.nav === target;
    button.classList.toggle("active", selected);
    if (selected) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });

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
  window.addEventListener("hashchange", () => {
    const view = viewFromHash() || "dashboard";
    if (view !== current) showView(view, { updateHistory: false });
  });
  showView(viewFromHash() || "dashboard", { updateHistory: false });
}
