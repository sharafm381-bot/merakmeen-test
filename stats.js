/* عدّاد بسيط: كل فتح درس بيتبعت كرقم للعدّاد.
   مفيش أي بيانات شخصية: مفيش IP متخزّن عندنا، مفيش كوكيز، مفيش معرّف للزائر —
   اللي بيتبعت هو مفتاح الدرس (زي acc-5) والتاريخ بس. */
(function () {
  "use strict";
  var NS = "merakmeen-baccalaureate-k7m2";
  var BASE = "https://abacus.jasoncameron.dev/hit/" + NS + "/";
  var seen = {};

  function dayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }

  function ping(k) {
    try {
      var i = new Image();
      i.referrerPolicy = "no-referrer";
      i.src = BASE + k + "?r=" + Math.random().toString(36).slice(2);
    } catch (e) {}
  }

  function countLesson(id) {
    if (!id || seen[id]) return;
    seen[id] = 1;
    var key = String(id).replace(":", "-");
    ping("l-" + key);            /* إجمالي الدرس */
    ping("d-" + dayKey() + "-" + key); /* الدرس في اليوم ده */
  }

  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-lesson]") : null;
    if (t) countLesson(t.getAttribute("data-lesson"));
  }, true);

  window.MKCountLesson = countLesson;
})();
