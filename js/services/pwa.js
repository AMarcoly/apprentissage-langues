import { $ } from "../ui/dom.js";

export function initPwa() {
  const installButton = $("#install-app-button");
  const offlineBanner = $("#offline-banner");
  const updateBanner = $("#update-banner");
  const updateButton = $("#update-reload-button");
  let deferredPrompt = null;

  const syncOnline = () => {
    if (offlineBanner) offlineBanner.hidden = navigator.onLine !== false;
  };
  window.addEventListener("online", syncOnline);
  window.addEventListener("offline", syncOnline);
  syncOnline();

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (installButton) installButton.hidden = false;
  });

  installButton?.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    const promptEvent = deferredPrompt;
    deferredPrompt = null;
    installButton.hidden = true;
    promptEvent.prompt();
    try {
      await promptEvent.userChoice;
    } catch {
      // The user dismissed the dialog: nothing to do.
    }
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    if (installButton) installButton.hidden = true;
  });

  updateButton?.addEventListener("click", () => window.location.reload());

  if (!("serviceWorker" in navigator) || !window.location.protocol.startsWith("http")) return;

  // A controller change while a previous worker was already in charge means a new version was installed.
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController && updateBanner) updateBanner.hidden = false;
  });

  const register = () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.warn("Le Service Worker n’a pas pu être enregistré.", error);
    });
  };
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}
