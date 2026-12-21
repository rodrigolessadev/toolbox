(function () {
  try {
    const stored = localStorage.getItem("toolbox-theme") || localStorage.getItem("toolbox:theme");
    const theme = stored || "dark";
    const resolved = theme === "system"
      ? (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
      : theme;
    document.documentElement.setAttribute("data-theme", resolved);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();
