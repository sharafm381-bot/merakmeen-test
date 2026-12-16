/* «اتصل بنا»: الفورم بيتبعت للمزوّد في iframe مخفي، ولو نجح بيرجّع على
   /sent.html (صفحة صغيرة في نفس الموقع) فنقدر نقول للطالب «وصلت رسالتك»
   وهو قاعد في مكانه. لو فشل، بيظهر له إن الرسالة مش اتبعتت + الإيميل المباشر
   اللي تحت الفورم (بنص عادي وزرار نسخ) عشان يبعت بنفسه. */
(function () {
  var form = document.getElementById("contact-form");
  if (!form) return;
  var status = document.getElementById("contact-status");
  var copy = document.getElementById("contact-copy");
  var EMAIL = "sharafm381@gmail.com";
  var DONE = "/sent.html?v=20261215T2320";
  var SINK = "mk-form-sink";
  var busy = false;

  var sink = document.createElement("iframe");
  sink.name = SINK;
  sink.title = "إرسال الرسالة";
  sink.setAttribute("aria-hidden", "true");
  sink.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none;";
  document.body.appendChild(sink);
  form.setAttribute("target", SINK);
  var next = form.querySelector('input[name="_next"]');
  if (next) next.value = location.origin + DONE;

  function show(kind, text) {
    if (!status) return;
    status.hidden = false;
    status.className = "contact-status is-" + kind;
    status.textContent = text;
  }
  function unlock() {
    busy = false;
    var b = form.querySelector(".contact-send");
    if (b) { b.disabled = false; b.textContent = "إرسال"; }
  }
  function landed() {
    try {
      var w = sink.contentWindow;
      if (!w) return false;
      return String(w.location.href || "").indexOf(DONE) > -1;
    } catch (e) { return false; }
  }

  /* رسائل التحقق بالعربي بدل رسالة المتصفح الإنجليزية */
  try {
    var selEl = document.getElementById("contact-lesson");
    var nameEl = document.getElementById("contact-name");
    var msgEl = document.getElementById("contact-msg");
    if (selEl) {
      selEl.addEventListener("invalid", function () { selEl.setCustomValidity("اختار المادة والدرس من القايمة"); });
      selEl.addEventListener("change", function () { selEl.setCustomValidity(""); });
    }
    if (nameEl) {
      nameEl.addEventListener("invalid", function () { nameEl.setCustomValidity("اكتب اسمك"); });
      nameEl.addEventListener("input", function () { nameEl.setCustomValidity(""); });
    }
    if (msgEl) {
      msgEl.addEventListener("invalid", function () { msgEl.setCustomValidity("اكتب المشكلة بالتفصيل"); });
      msgEl.addEventListener("input", function () { msgEl.setCustomValidity(""); });
    }
  } catch (e) {}

  form.addEventListener("submit", function (e) {
    if (busy) { e.preventDefault(); return; }
    if (form.checkValidity && !form.checkValidity()) return;
    var emailEl = document.getElementById("contact-email");
    var email = emailEl ? (emailEl.value || "").trim() : "";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      e.preventDefault();
      show("err", "الإيميل مش مكتوب صح. سيبه فاضي لو مش عايز تكتبه، أو اكتبه زي name@example.com.");
      if (emailEl) { try { emailEl.focus(); } catch (err) {} }
      return;
    }
    var rt = document.getElementById("contact-replyto");
    if (rt) { if (email) { rt.value = email; } else { rt.removeAttribute("value"); rt.value = ""; } }
    busy = true;
    try { sink.src = "about:blank"; } catch (err) {}
    var b = form.querySelector(".contact-send");
    if (b) { b.disabled = true; b.textContent = "بتبعت..."; }
    show("wait", "بتبعت الرسالة...");

    var waited = 0;
    var timer = setInterval(function () {
      waited += 500;
      if (landed()) {
        clearInterval(timer);
        form.reset();
        show("ok", "وصلت رسالتك. شكرًا — لو محتاجين نتواصل معاك هنرجع لك على اللي كتبته.");
        unlock();
        return;
      }
      if (waited >= 20000) {
        clearInterval(timer);
        show("err", "الرسالة مش اتبعتت. المشكلة في الإرسال مش من عندك — ابعت على " + EMAIL + " أو جرّب تاني.");
        if (status) {
          var again = document.createElement("button");
          again.type = "button";
          again.className = "btn contact-retry";
          again.textContent = "جرّب تاني";
          again.addEventListener("click", function () { if (form.requestSubmit) form.requestSubmit(); else form.submit(); });
          status.appendChild(document.createTextNode(" "));
          status.appendChild(again);
        }
        unlock();
      }
    }, 500);
  });

  if (copy) {
    copy.addEventListener("click", function () {
      var addr = document.getElementById("contact-mail-addr");
      function done() {
        copy.textContent = "اتنسخ";
        setTimeout(function () { copy.textContent = "انسخ"; }, 2200);
      }
      function selectIt() {
        try {
          var r = document.createRange();
          r.selectNodeContents(addr);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(r);
        } catch (e) {}
        copy.textContent = "اتفضل متحدد — انسخه";
        setTimeout(function () { copy.textContent = "انسخ"; }, 3200);
      }
      function fallback() {
        var t = document.createElement("textarea");
        t.value = EMAIL;
        t.setAttribute("readonly", "");
        t.style.cssText = "position:absolute;left:-9999px;top:0;";
        document.body.appendChild(t);
        t.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        t.parentNode.removeChild(t);
        if (ok) { done(); } else { selectIt(); }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(done, fallback);
      } else { fallback(); }
    });
  }
})();
