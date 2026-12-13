/* Apply the saved choice before the body is painted. CSS handles System and no-JS. */
(() => {
  const root = document.documentElement;
  try {
    const stored = localStorage.getItem("agm-appearance-v1");
    if (stored === "light" || stored === "dark") root.dataset.theme = stored;
  } catch {
    // Storage can be blocked in private browsing. Keep the system theme.
  }
  root.dataset.themeReady = "";
})();
