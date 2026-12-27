const THEME_META = {
  auto: { icon: "◐", label: "Thème automatique (système)" },
  light: { icon: "☀", label: "Thème clair" },
  dark: { icon: "☾", label: "Thème sombre" }
};

const ORDER = ["auto", "light", "dark"];

export function applyTheme(mode) {
  const clean = ORDER.includes(mode) ? mode : "auto";
  const root = document.documentElement;
  if (clean === "auto") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", clean);
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    const isDark = clean === "dark"
      || (clean === "auto" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
    metaTheme.setAttribute("content", isDark ? "#171a18" : "#829478");
  }
  const btn = document.querySelector("#theme-toggle-button");
  if (btn) {
    btn.textContent = THEME_META[clean].icon;
    btn.title = THEME_META[clean].label;
    btn.setAttribute("aria-label", `${THEME_META[clean].label} — cliquer pour changer`);
  }
}

export function nextThemeMode(current) {
  const idx = ORDER.indexOf(current);
  return ORDER[(idx + 1) % ORDER.length];
}
