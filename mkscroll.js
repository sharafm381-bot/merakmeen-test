/* mkscroll.js — المشهد بأربع خطوات + المخ والنص المتلوّن
   الحركة بتبدأ لوحدها لما السكشن يدخل الشاشة. مفيش sticky، مفيش ربط بالسكرول،
   ومفيش أي حاجة بتوقف السكرول أو بتخطفه. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* لما يدخل الشاشة: نشغّل مرة واحدة. لو مفيش IntersectionObserver نشغّل على طول. */
  function once(el, ratio, run) {
    if (!('IntersectionObserver' in window)) { run(); return; }
    var io = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) {
        if (es[i].isIntersecting) { io.disconnect(); run(); return; }
      }
    }, { threshold: ratio });
    io.observe(el);
  }

  /* ---------- المشهد المثبت سابقًا: أربع خطوات بتظهر لوحدها ---------- */
  (function () {
    var scene = document.getElementById('mkscene');
    if (!scene) return;
    var steps = scene.querySelectorAll('.mkstep');
    var dots = scene.querySelectorAll('.mkdots i');
    var fill = scene.querySelector('.mkrail-fill');
    var N = steps.length || 4;
    var DUR = 2600, t0 = 0, raf = 0, done = false;

    function paint(p) {
      p = clamp(p, 0, 1);
      var idx = Math.min(N - 1, Math.floor(p * N));
      if (fill) fill.style.height = (p * 100).toFixed(2) + '%';
      scene.setAttribute('data-a', String(idx));
      for (var i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i <= idx);
    }

    function run() {
      if (done) return;
      done = true;
      if (reduce) { paint(1); return; }
      scene.classList.add('is-anim');   /* الشكل المخفي يتفعّل قبل التشغيل بس */
      paint(0);
      function frame(ts) {
        if (!t0) t0 = ts;
        var k = clamp((ts - t0) / DUR, 0, 1);
        paint(1 - Math.pow(1 - k, 2));
        if (k < 1) raf = requestAnimationFrame(frame);
        else { raf = 0; paint(1); }
      }
      raf = requestAnimationFrame(frame);
    }

    once(scene, 0.3, run);
  })();

  /* ---------- المخ والنص المتلوّن: الرسمة تتكمّل والكلام يتلوّن لوحده ---------- */
  (function () {
    var scene = document.getElementById('brscene');
    if (!scene) return;
    var words = scene.querySelectorAll('.brtext span');
    var outlines = scene.querySelectorAll('.br-outline');
    var ins = scene.querySelectorAll('.br-in');
    var node = scene.querySelector('.br-node');
    var n = words.length;
    var LEN = outlines.length && outlines[0].getTotalLength ? outlines[0].getTotalLength() : 760;
    var DUR = 3000, t0 = 0, raf = 0, done = false, lastN = -1;

    for (var q = 0; q < outlines.length; q++) outlines[q].style.strokeDasharray = LEN;
    for (var k = 0; k < ins.length; k++) {
      var L = ins[k].getTotalLength ? ins[k].getTotalLength() : 120;
      ins[k].style.strokeDasharray = L;   /* الـdashoffset بيتظبط وقت التشغيل بس */
    }

    function paint(p) {
      p = clamp(p, 0, 1);
      var op = Math.min(1, 0.18 + p * 1.7);
      for (var q2 = 0; q2 < outlines.length; q2++) outlines[q2].style.strokeDashoffset = (LEN * (1 - op)).toFixed(1);
      for (var k2 = 0; k2 < ins.length; k2++) {
        var lp = clamp((p - 0.1 - k2 * 0.07) * 3, 0, 1);
        ins[k2].style.strokeDashoffset = (ins[k2].getTotalLength() * (1 - lp)).toFixed(1);
      }
      if (node) node.style.opacity = p > 0.35 ? '1' : '0';
      var shown = Math.round(p * n);
      if (shown !== lastN) {
        lastN = shown;
        for (var i = 0; i < n; i++) {
          words[i].classList.toggle('on', i < shown);
          words[i].classList.toggle('late', i >= Math.floor(n * 0.6));
        }
      }
    }

    function run() {
      if (done) return;
      done = true;
      if (reduce) { paint(1); return; }
      scene.classList.add('is-anim');   /* الشكل المخفي يتفعّل قبل التشغيل بس */
      paint(0);
      function frame(ts) {
        if (!t0) t0 = ts;
        var kk = clamp((ts - t0) / DUR, 0, 1);
        paint(1 - Math.pow(1 - kk, 2));
        if (kk < 1) raf = requestAnimationFrame(frame);
        else { raf = 0; paint(1); }
      }
      raf = requestAnimationFrame(frame);
    }

    once(scene, 0.25, run);
  })();
})();
