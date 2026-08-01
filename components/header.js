/* Header component — logo, wordmark and theme toggle. */
(function () {
  "use strict";
  var root = document.getElementById("header-root");
  if (!root) return;

  root.innerHTML = [
    '<header class="header">',
    '  <div class="brand">',
    '    <img class="brand__logo" src="assets/logo.png" alt="EasyGraph logo" />',
    '    <div>',
    '      <div class="brand__name">Easy<em>Graph</em></div>',
    '      <span class="brand__tag">Data · Visualized · Simplified</span>',
    "    </div>",
    "  </div>",
    '  <button id="themeToggle" class="theme-toggle" type="button" aria-label="Toggle color theme">',
    '    <img src="assets/icons/theme.svg" alt="" />',
    '    <span id="themeLabel">Dark mode</span>',
    "  </button>",
    "</header>",
  ].join("");

  document.getElementById("themeToggle").addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    if (window.EGApp) window.EGApp.applyTheme(next);
  });
})();
