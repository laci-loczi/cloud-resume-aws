// Runs before first paint: enables JS-only styles and sets the page language early.
(function () {
  var d = document.documentElement;
  d.classList.add("js");
  try {
    var saved = localStorage.getItem("lang");
    var lang = saved || ((navigator.language || "").toLowerCase().indexOf("hu") === 0 ? "hu" : "en");
    d.lang = lang;
  } catch (e) { /* storage blocked: keep default */ }
})();
