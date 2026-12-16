(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var STEP = reduce ? 0 : 80;
  var MAXD = 480;
  var hasIO = "IntersectionObserver" in window;
  function bar() {
    var b = document.getElementById("sprog");
    if (!b) return;
    var ticking = false;
    function upd() {
      ticking = false;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      b.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    upd();
  }
  var SEL = "h1, .meta, .ld-video, h2, h3, .points, .q, .prob, .prob-practice, .essay-item, .res-card, .res-grid > *, .note, .card, .panel, .pn, .wrap > p, .wrap > ul, .wrap > ol, .wrap > table, .wrap > blockquote, footer";
  function once(el, delay) {
    if (!el || el.classList.contains("mk-rise")) return;
    el.style.setProperty("--d", delay + "ms");
    el.classList.add("mk-rise");
    el.addEventListener("animationend", function h() {
      el.classList.add("mk-done");
      el.removeEventListener("animationend", h);
    });
  }
  function batch(list) {
    list.sort(function (a, b) {
      return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
    list.forEach(function (el, i) { once(el, Math.min(i * STEP, MAXD)); });
  }
  function init() {
    bar();
    var els = Array.prototype.slice.call(document.querySelectorAll(".wrap " + SEL + ", .wrap " + SEL.split(", ").join(", .wrap ")));
    els = els.filter(function (el, i) { return els.indexOf(el) === i; });
    if (!els.length) return;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var inView = [], below = [];
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      (r.top < vh && r.bottom > -60 ? inView : below).push(el);
    });
    if (inView.length) {
      requestAnimationFrame(function () { requestAnimationFrame(function () { batch(inView); }); });
    }
    if (hasIO && below.length) {
      var io = new IntersectionObserver(function (entries) {
        var b = [];
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          b.push(en.target);
        });
        if (b.length) batch(b);
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      below.forEach(function (el) { io.observe(el); });
    } else if (below.length) {
      setTimeout(function () { batch(below); }, 200);
    }
    setTimeout(function () {
      var h2 = window.innerHeight || document.documentElement.clientHeight;
      els.forEach(function (el) {
        if (el.classList.contains("mk-rise")) return;
        var r = el.getBoundingClientRect();
        if (r.top < h2 && r.bottom > 0) once(el, 0);
      });
    }, 1200);
    if (hasIO) {
      var last = 0;
      window.addEventListener("scroll", function () {
        var now = Date.now();
        if (now - last < 180) return;
        last = now;
        var h3 = window.innerHeight || document.documentElement.clientHeight;
        els.forEach(function (el) {
          if (el.classList.contains("mk-rise")) return;
          var r = el.getBoundingClientRect();
          if (r.top < h3 * 0.92 && r.bottom > 0) once(el, 0);
        });
      }, { passive: true });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.MKMotion = { init: init };
})();
