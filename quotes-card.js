/* مراكمين بكالوريا — كارت آية/قول كل ١٠ دقايق وقت المذاكرة
   - العدّاد بيمشي بس وهو فاتح شاشة مادة أو درس (data-screen-subj) والصفحة ظاهرة.
   - الكارت بيتقفل بدوسة واحدة، وبيقفل لوحده بعد ٢٥ ثانية، ومش بيمنع الصفحة.
   - مفيش تكرار لحد ما القايمة تخلص. */
(function () {
  "use strict";
  function everyMs() { return window.MK_QUOTE_MS || 10 * 60 * 1000; }   /* ١٠ دقايق */
  var SHOW_MS = 25 * 1000;
  var SEEN_KEY = "merakmeen-quotes-seen";
  var acc = 0;
  var shown = false;

  function items() {
    var list = window.MK_QUOTES;
    return Object.prototype.toString.call(list) === "[object Array]" ? list.filter(function (q) { return q && q.text; }) : [];
  }

  function seen() {
    try { var v = JSON.parse(localStorage.getItem(SEEN_KEY) || "[]"); return Object.prototype.toString.call(v) === "[object Array]" ? v : []; }
    catch (e) { return []; }
  }
  function markSeen(text) {
    var s = seen();
    s.push(text);
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(s)); } catch (e) {}
  }

  function next() {
    var list = items();
    if (!list.length) return null;
    var done = seen();
    var left = list.filter(function (q) { return done.indexOf(q.text) === -1; });
    if (!left.length) {                       /* القايمة خلصت: نبدأ من الأول */
      try { localStorage.removeItem(SEEN_KEY); } catch (e) {}
      left = list;
    }
    return left[Math.floor(Math.random() * left.length)];
  }

  function onStudyScreen() {
    if (!document.body || !document.body.hasAttribute("data-screen-subj")) return false;
    if (document.visibilityState && document.visibilityState !== "visible") return false;
    return true;
  }

  function source(q) {
    if (q.type === "quote") {
      var a = q.author ? " — " + q.author : "";
      var w = q.work ? " · " + q.work : "";
      return a + w;
    }
    return "سورة " + q.surah + " — " + (q.part ? "من الآية " : "الآية ") + q.ayah;
  }

  var timer = null;
  function hide() {
    var el = document.getElementById("mk-quote-card");
    if (el && el.parentNode) el.parentNode.removeChild(el);
    shown = false;
    if (timer) { clearTimeout(timer); timer = null; }
  }

  function show(q) {
    if (shown) return;
    shown = true;
    var el = document.createElement("div");
    el.id = "mk-quote-card";
    el.className = "mk-quote-card";
    el.setAttribute("role", "complementary");
    el.innerHTML =
      '<p class="mk-quote-text"></p>' +
      '<p class="mk-quote-src"></p>' +
      '<button type="button" class="mk-quote-close">تمام</button>';
    el.querySelector(".mk-quote-text").textContent = q.text;
    el.querySelector(".mk-quote-src").textContent = source(q);
    el.querySelector(".mk-quote-close").addEventListener("click", hide);
    document.body.appendChild(el);
    markSeen(q.text);
    timer = setTimeout(hide, SHOW_MS);
  }

  setInterval(function () {
    if (!onStudyScreen()) return;      /* بره المذاكرة العدّاد واقف */
    if (shown) return;
    acc += 1000;
    if (acc >= everyMs()) {
      acc = 0;
      var q = next();
      if (q) show(q);
    }
  }, 1000);

  window.MKQuoteNow = function () { var q = next(); if (q) show(q); };
})();
