/* bidi-fix.js — بيعزل الكتل اللاتينية جوه الصفحات العربية.
   أي بلوك نصه لاتيني بنسبة عالية بياخد dir=ltr ومحاذاة شمال، والنص العربي بيفضل RTL. */
(function () {
  "use strict";
  var SEL = ".q p, .q li, .q .ans, .q .why, .q summary, .points li, .prob-q, .prob-a, .prob-steps li, .prob-practice li, .essay-q, .essay-ans, .essay-ans-head, .note, .lede, .prob-h, .prob-n, td, th";
  function latinRatio(t) {
    var latin = (t.match(/[A-Za-zÀ-ÿ]/g) || []).length;
    var arabic = (t.match(/[\u0600-\u06FF]/g) || []).length;
    var total = latin + arabic;
    return total ? latin / total : 0;
  }
  function run() {
    var els = document.querySelectorAll(SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.getAttribute("dir")) continue;
      var t = el.textContent || "";
      if (t.replace(/\s/g, "").length < 8) continue;
      if (latinRatio(t) >= 0.6) {
        el.setAttribute("dir", "ltr");
        el.style.textAlign = "left";
      }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
  window.MKBidi = { run: run };
})();
