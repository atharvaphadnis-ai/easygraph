/* Footer component. */
(function () {
  "use strict";
  var root = document.getElementById("footer-root");
  if (!root) return;

  root.innerHTML =
    '<footer class="footer">Made by <strong>Atharva Phadnis</strong> · ' +
    "EasyGraph © " + new Date().getFullYear() + "</footer>";
})();
