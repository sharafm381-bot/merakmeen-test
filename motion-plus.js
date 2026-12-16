/* motion-plus.js — حركة إضافية فوق motion.js الموجود
   ١) تنقل بستارة ملوّنة (برتقالي + أخضر غامق بإسم الموقع) بتتزحلق وتكشف الصفحة الجديدة،
      والصفحة نفسها بتطلع بنعومة وراها
   ٢) صفوف جداول الخطة بتطلع ورا بعض
   ٣) أرقام الإجمالي بتعدّ لحد القيمة الحقيقية مع وميض لون
   ٤) كونفيتي لما المؤقت يخلص
   ٥) دايرة صغيرة بتنتشر مكان اللمس على الأزرار + إحساس ضغطة

   قاعدة الأمان: المحتوى نفسه بيتحرك بـ transform بس، ومفيش opacity عليه ومفيش إخفاء.
   الفيد (opacity) مستخدم بس على عناصر زينة (الدواير والكونفيتي)، وكلها واقفة
   برا الشاشة أو مش موجودة وهي ساكنة. لو أي حاجة وقفت، الستارة بتتلغي لوحدها
   والمحتوى يفضل ظاهر في مكانه. بيحترم prefers-reduced-motion. من غير أي مكتبة. */
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  var canAnim = typeof Element !== "undefined" && !!Element.prototype.animate;

  var css = [
    "@keyframes mkvIn{from{transform:translate3d(0,44px,0) scale(.965)}to{transform:none}}",
    ".view.mkv-in{transform-origin:50% 0;animation:mkvIn .85s cubic-bezier(.16,1,.3,1) .2s backwards}",
    "@keyframes mkrIn{from{transform:translate3d(0,28px,0) scale(.96)}to{transform:none}}",
    ".mkr-go tbody tr{animation:mkrIn .65s cubic-bezier(.16,1,.3,1) backwards;" +
      "animation-delay:calc(var(--i,0)*90ms)}",
    /* الستارة: واقفة برا الشاشة (translateX 100%) وهي ساكنة، فمستحيل تغطي الصفحة لو الأنيميشن وقف */
    "#mk-c1,#mk-c2{position:fixed;top:0;bottom:0;left:0;right:0;pointer-events:none;transform:translateX(100%)}",
    "#mk-c1{z-index:99998;background:#ff8a3d}",
    "#mk-c2{z-index:99999;background:radial-gradient(120% 80% at 50% 30%,#0d3b33,#061815);" +
      "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;" +
      "color:#fff;font:800 24px Cairo,sans-serif;direction:rtl}",
    "#mk-c2 span{display:block;width:46px;height:4px;border-radius:4px;background:#ff8a3d}",
    "#mk-confetti,#mk-fx{position:fixed;top:0;bottom:0;left:0;right:0;pointer-events:none;overflow:hidden}",
    "#mk-confetti{z-index:99997}#mk-fx{z-index:99996}",
    "#mk-confetti i,#mk-fx i{position:absolute;display:block}",
    ".btn:active,.pill:active,.focus-mode:active{transform:scale(.96)}"
  ].join("\n");
  var st = document.createElement("style");
  st.id = "mk-plus";
  st.textContent = css;
  document.head.appendChild(st);

  function mk(tag, id, html) {
    var d = document.createElement(tag);
    d.id = id;
    d.setAttribute("aria-hidden", "true");
    if (html) d.innerHTML = html;
    document.body.appendChild(d);
    return d;
  }
  function cancelAll(list) {
    list.forEach(function (a) { try { a.cancel(); } catch (e) {} });
  }

  /* ١) التنقل — script.js بيبعت mk:view بعد كل show() */
  var c1 = mk("div", "mk-c1");
  var c2 = mk("div", "mk-c2", "<b>مراكمين بكالوريا</b><span></span>");
  var curt = [];
  function curtain() {
    if (!canAnim) return;
    cancelAll(curt);
    var K = [{ transform: "translateX(0)" }, { transform: "translateX(-100%)" }];
    var ease = "cubic-bezier(.76,0,.24,1)";
    curt = [
      c2.animate(K, { duration: 620, easing: ease, fill: "backwards" }),
      c1.animate(K, { duration: 620, easing: ease, fill: "backwards", delay: 120 })
    ];
    setTimeout(function () { cancelAll(curt); }, 1600); /* ضمان: الستارة ترجع برا الشاشة */
  }

  var firstView = true;
  document.addEventListener("mk:view", function (e) {
    if (firstView) { firstView = false; return; } /* أول تحميل: الهيرو له حركته */
    if (document.visibilityState === "hidden") return;
    var el = document.getElementById("view-" + (e && e.detail));
    if (el) {
      el.classList.remove("mkv-in");
      void el.offsetWidth; /* يعيد تشغيل الأنيميشن لو الصفحة اتفتحت تاني */
      el.classList.add("mkv-in");
      el.addEventListener("animationend", function h(ev) {
        if (ev.target !== el) return;
        el.classList.remove("mkv-in");
        el.removeEventListener("animationend", h);
      });
      setTimeout(function () { el.classList.remove("mkv-in"); }, 1800); /* ضمان */
    }
    curtain();
  });

  /* ٥) دايرة مكان اللمس — عنصر زينة بيتشال بعد نص ثانية */
  var fx = mk("div", "mk-fx");
  document.addEventListener("pointerdown", function (e) {
    if (!canAnim) return;
    var t = e.target && e.target.closest ? e.target.closest(".btn,.pill,.focus-mode,.tab") : null;
    if (!t) return;
    var s = 96, r = document.createElement("i");
    r.style.cssText = "left:" + e.clientX + "px;top:" + e.clientY + "px;width:" + s + "px;height:" + s +
      "px;margin:-" + s / 2 + "px 0 0 -" + s / 2 + "px;border-radius:50%;border:2px solid #2ee6b6";
    fx.appendChild(r);
    var done = function () { if (r.parentNode) r.parentNode.removeChild(r); };
    var a = r.animate(
      [{ transform: "scale(.15)", opacity: 0.75 }, { transform: "scale(1.5)", opacity: 0 }],
      { duration: 520, easing: "ease-out" }
    );
    a.onfinish = done;
    setTimeout(done, 900);
  }, { passive: true });

  /* ٤) كونفيتي لما المؤقت يخلص — بنراقب عدّاد الجلسات اللي بيتحدّث وقت الانتهاء */
  var ready = false;
  setTimeout(function () { ready = true; }, 1500); /* نتجاهل الرسم الأول وقت التحميل */
  var COLORS = ["#ff8a3d", "#2ee6b6", "#e8b84a", "#ffffff", "#7be0c4"];
  function confetti() {
    if (!canAnim) return;
    var rw = document.getElementById("reward");
    if (!rw || rw.hidden) return;
    requestAnimationFrame(function () {
      var r = rw.getBoundingClientRect();
      var ox = r.left + r.width / 2, oy = Math.min(Math.max(r.top + 40, 80), window.innerHeight - 80);
      var box = document.createElement("div");
      box.id = "mk-confetti";
      box.setAttribute("aria-hidden", "true");
      document.body.appendChild(box);
      var H = window.innerHeight;
      for (var i = 0; i < 44; i++) {
        var p = document.createElement("i");
        var w = 6 + Math.random() * 6, h = 9 + Math.random() * 8;
        p.style.cssText = "left:" + ox + "px;top:" + oy + "px;width:" + w + "px;height:" + h +
          "px;border-radius:2px;background:" + COLORS[i % COLORS.length];
        box.appendChild(p);
        var dx = (Math.random() - 0.5) * 360, up = 90 + Math.random() * 170;
        var fall = H - oy + 60, rot = (Math.random() - 0.5) * 900;
        p.animate(
          [{ transform: "translate(0,0) rotate(0deg)", opacity: 1 },
           { transform: "translate(" + dx * 0.7 + "px," + -up + "px) rotate(" + rot * 0.5 + "deg)", opacity: 1, offset: 0.35 },
           { transform: "translate(" + dx * 0.95 + "px," + fall * 0.8 + "px) rotate(" + rot * 0.9 + "deg)", opacity: 1, offset: 0.8 },
           { transform: "translate(" + dx + "px," + fall + "px) rotate(" + rot + "deg)", opacity: 0 }],
          { duration: 1300 + Math.random() * 700, easing: "cubic-bezier(.3,.1,.4,1)", fill: "forwards" }
        );
      }
      rw.animate(
        [{ transform: "scale(.95)" }, { transform: "scale(1.02)", offset: 0.6 }, { transform: "none" }],
        { duration: 500, easing: "ease-out" }
      );
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 2400);
    });
  }
  var sess = document.getElementById("focus-sessions");
  if (sess && window.MutationObserver) {
    new MutationObserver(function () { if (ready) confetti(); })
      .observe(sess, { childList: true, characterData: true, subtree: true });
  }

  /* ٢) و٣) الجداول والأرقام — بس لو المتصفح بيدعم IntersectionObserver */
  if (!("IntersectionObserver" in window)) return;

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function toAr(n) { return String(n).replace(/\d/g, function (d) { return AR.charAt(+d); }); }
  function countUp(td) {
    var orig = td.textContent, m = orig.match(/[٠-٩]+/);
    if (!m) return;
    var n = 0;
    for (var i = 0; i < m[0].length; i++) n = n * 10 + AR.indexOf(m[0].charAt(i));
    if (n < 2) return;
    var pre = orig.slice(0, m.index), post = orig.slice(m.index + m[0].length);
    var t0 = null, D = 1100;
    if (canAnim) {
      var base = getComputedStyle(td).color;
      td.animate([{ color: "#ff8a3d" }, { color: base }], { duration: 1500, easing: "ease-out" });
    }
    function step(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / D), e = 1 - Math.pow(1 - k, 3);
      td.textContent = pre + toAr(Math.round(n * e)) + post;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    /* ضمان: مهما حصل، النص يرجع للقيمة الأصلية بالظبط */
    setTimeout(function () { td.textContent = orig; }, D + 250);
  }

  function initTables() {
    var tables = document.querySelectorAll(".week-table, .catchup-table");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        en.target.classList.add("mkr-go");
      });
    }, { threshold: 0.15 });
    Array.prototype.forEach.call(tables, function (t) {
      Array.prototype.forEach.call(t.querySelectorAll("tbody tr"), function (tr, i) {
        tr.style.setProperty("--i", Math.min(i, 8));
      });
      io.observe(t);
    });
    var tot = document.querySelector(".catchup-total");
    if (tot) {
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io2.unobserve(en.target);
          Array.prototype.slice.call(en.target.querySelectorAll("td"), 1).forEach(countUp);
        });
      }, { threshold: 0.6 });
      io2.observe(tot);
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTables);
  } else {
    initTables();
  }
})();
