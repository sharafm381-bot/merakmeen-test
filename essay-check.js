/* essay-check.js — مربع إجابة للأسئلة المقالية + تصحيح بالمقارنة بالكلمات المفتاحية.
   مش ذكاء اصطناعي ومش بيدّي درجة: بيقول للطالب كام نقطة أساسية من الإجابة المتوقعة
   لقاها في كلامه، وبيسرد النقط الناقصة، وبيخزّن إجابته في المتصفح (localStorage). */
(function () {
  "use strict";
  var KEY = "mk-essay:";
  var STOP = ("من في على الى إلى عن مع هذا هذه ذلك تلك التي الذي الذين هو هي هم انا أنا انت أنت كان كانت يكون تكون قد لقد ثم او أو لا ما أن إن كل بعض عند حتى اذا إذا لكن لكنه لان لأن بين بعد قبل حيث كما كذلك ايضا أيضا غير دون نحو مثل اي أي فيه فيها بها به له لها لهم انه أنه انها أنها هناك هنالك خلال بسبب ضد حول عدة فقط جدا ايضًا " +
    "the a an of in on at to for with and or is are was were be been it its this that these those from by as not no but if then than which who whom whose what when where how all any some more most such other into over under about after before between during through can could should would may might must will shall do does did done have has had he she they them his her their our your you i we us").split(/\s+/);

  function norm(s) {
    s = String(s == null ? "" : s);
    try { s = s.normalize ? s.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : s; } catch (e) {}
    s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, "");
    s = s.replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ة/g, "ه");
    s = s.replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); });
    s = s.replace(/[۰-۹]/g, function (d) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)); });
    s = s.toLowerCase();
    try { s = s.replace(/[^\p{L}\p{N}\s]/gu, " "); } catch (e) { s = s.replace(/[^a-z0-9\u0600-\u06FF\s]/g, " "); }
    return s.replace(/\s+/g, " ").trim();
  }
  function tokens(txt) {
    var seen = {}, out = [];
    norm(txt).split(" ").forEach(function (w) {
      if (!w || w.length < 3) return;
      if (STOP.indexOf(w) >= 0) return;
      if (seen[w]) return;
      seen[w] = 1; out.push(w);
    });
    return out;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
  }

  /* نقطة واحدة مغطّاة لو الطالب كتب نص كلماتها المهمة، أو كتب كلمة مميزة (٦ حروف+) منها */
  function pointHit(point, answerNorm) {
    var tk = tokens(point);
    if (!tk.length) {
      var p = norm(point);
      return p && answerNorm.indexOf(p) >= 0;
    }
    var hit = 0, big = false;
    for (var i = 0; i < tk.length; i++) {
      var w = tk[i];
      if (answerNorm.indexOf(w) >= 0) { hit++; if (w.length >= 6) big = true; }
    }
    return hit > 0 && (hit / tk.length >= 0.5 || big);
  }

  function grade(points, text) {
    var ans = norm(text);
    var missing = [], got = 0;
    (points || []).forEach(function (p) {
      if (pointHit(p, ans)) got++; else missing.push(p);
    });
    return { got: got, total: (points || []).length, missing: missing, words: ans ? ans.split(" ").length : 0 };
  }

  function box(id, points) {
    var pts = "";
    try { pts = encodeURIComponent(JSON.stringify(points || [])); } catch (e) { pts = ""; }
    return '<div class="essay-own" data-essay-box="' + esc(id) + '">' +
      '<textarea class="essay-own-in" rows="4" data-essay-id="' + esc(id) + '" data-essay-pts="' + pts + '" placeholder="اكتب إجابتك هنا قبل ما تفتح الإجابة المتوقعة."></textarea>' +
      '<div class="essay-own-bar">' +
      '<button type="button" class="essay-own-btn" data-essay-check="' + esc(id) + '">صحّح إجابتي</button>' +
      '<span class="essay-own-hint">مقارنة بكلمات مفتاحية من الإجابة المتوقعة — من غير درجة ومن غير حكم «صح/غلط»</span>' +
      '</div>' +
      '<div class="essay-own-out" data-essay-out="' + esc(id) + '" hidden></div>' +
      '</div>';
  }

  function render(id) {
    var ta = document.querySelector('[data-essay-id="' + id + '"]');
    var out = document.querySelector('[data-essay-out="' + id + '"]');
    if (!ta || !out) return;
    var pts = [];
    try { pts = JSON.parse(decodeURIComponent(ta.getAttribute("data-essay-pts") || "%5B%5D")); } catch (e) { pts = []; }
    var text = ta.value || "";
    if (norm(text).length < 12) {
      out.hidden = false;
      out.className = "essay-own-out is-warn";
      out.innerHTML = "<p><b>اكتب إجابتك الأول</b> — سطرين على الأقل، وبعدها اضغط «صحّح إجابتي».</p>";
      return;
    }
    var r = grade(pts, text);
    var h = '<p class="essay-own-res">إجابتك فيها <b>' + arNum(r.got) + "</b> من <b>" + arNum(r.total) + "</b> نقط أساسية.";
    if (r.got === r.total) h += " <span class=\"essay-own-ok\">غطّيت كل النقط — راجع الصياغة والأمثلة في الإجابة المتوقعة تحت.</span>";
    h += "</p>";
    if (r.missing.length) {
      h += '<p class="essay-own-sub">نقط ناقصة في إجابتك:</p><ul class="essay-own-miss">' +
        r.missing.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>";
      h += '<p class="essay-own-note">اكتب النقط دي بكلامك في إجابتك، وبعدين اضغط «صحّح إجابتي» تاني.</p>';
    }
    out.hidden = false;
    out.className = "essay-own-out";
    out.innerHTML = h;
  }

  function save(id, val) {
    try { localStorage.setItem(KEY + id, val); } catch (e) {}
  }
  function restore() {
    var tas = document.querySelectorAll("textarea[data-essay-id]");
    for (var i = 0; i < tas.length; i++) {
      var ta = tas[i];
      if (ta.value) continue;
      var v = null;
      try { v = localStorage.getItem(KEY + ta.getAttribute("data-essay-id")); } catch (e) {}
      if (v) ta.value = v;
    }
  }

  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute("data-essay-id")) save(t.getAttribute("data-essay-id"), t.value);
  }, true);
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-essay-check]") : null;
    if (!b) return;
    e.preventDefault();
    var id = b.getAttribute("data-essay-check");
    var ta = document.querySelector('[data-essay-id="' + id + '"]');
    if (ta) save(id, ta.value);
    render(id);
  }, true);
  document.addEventListener("toggle", function () { restore(); }, true);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", restore);
  else restore();
  try {
    var mo = new MutationObserver(function () { restore(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}

  window.MKEssay = { box: box, grade: grade, restore: restore, norm: norm };
})();
