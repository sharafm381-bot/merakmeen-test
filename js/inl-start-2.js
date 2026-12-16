/* شاشة الاسم + لينك الدعوة: كود مستقل عشان يشتغل حتى لو حصل خطأ في سكربت الصفحة */
(function () {
  var NAME_KEY = "merakmeen-name", REF_KEY = "merakmeen-ref", FROM_KEY = "merakmeen-ref-from", CODE_KEY = "merakmeen-code";
  function byId(id) { return document.getElementById(id); }
  function cookieGet(k) {
    try {
      var m = document.cookie.match(new RegExp("(?:^|; )" + k + "=([^;]*)"));
      return m ? decodeURIComponent(m[1]) : "";
    } catch (e) { return ""; }
  }
  function cookieSet(k, v, days) {
    try {
      var d = new Date(); d.setTime(d.getTime() + (days || 365) * 864e5);
      document.cookie = k + "=" + encodeURIComponent(v) + "; expires=" + d.toUTCString() + "; path=/; SameSite=Lax";
    } catch (e) {}
  }
  function get(k) {
    var v = "";
    try { v = localStorage.getItem(k) || ""; } catch (e) { v = ""; }
    if (!v) v = cookieGet(k);
    return v;
  }
  function put(k, v) {
    try { localStorage.setItem(k, v); } catch (e) { window.__mkStoreFail = true; }
    cookieSet(k, v, 365);
  }
  function storageOk() {
    try { localStorage.setItem("__mk_probe", "1"); localStorage.removeItem("__mk_probe"); return true; } catch (e) { return false; }
  }
  function trim(v) { return String(v == null ? "" : v).replace(/^\s+|\s+$/g, ""); }
  function makeCode() {
    var a = "abcdefghjkmnpqrstuvwxyz23456789", out = "";
    for (var i = 0; i < 5; i++) out += a.charAt(Math.floor(Math.random() * a.length));
    return out;
  }
  function parseRef(v) {
    v = trim(v);
    if (!v) return null;
    var code = null, from = null;
    var m = v.match(/[?&]ref=([A-Za-z0-9_-]{3,24})/);
    if (m) code = m[1];
    else if (/^[A-Za-z0-9_-]{3,24}$/.test(v)) code = v;
    var f = v.match(/[?&]from=([^&]+)/);
    if (f) { try { from = decodeURIComponent(f[1].replace(/\+/g, " ")); } catch (e) { from = null; } }
    if (!code) return null;
    return { code: code, from: from };
  }
  function reveal() { var r = byId("welcome-rest"); if (r) r.hidden = false; }
  function paintName() {
    var n = trim(get(NAME_KEY));
    var w = byId("welcome-name"), hd = byId("head-name");
    if (w) { if (n) { w.textContent = "يلا نكمّل."; w.hidden = false; } else { w.hidden = true; } }
    if (hd) { if (n) { hd.textContent = "أهلاً يا " + n; hd.hidden = false; } else { hd.hidden = true; } }
    var inp = byId("name-input");
    if (inp && n && !inp.value) inp.value = n;
    if (n) {
      var form = byId("name-form");
      if (form) form.hidden = true;
      reveal();
    }
  }
  function myLink() {
    var n = trim(get(NAME_KEY));
    if (!n) return "";
    var code = get(CODE_KEY);
    if (!code) { code = makeCode(); put(CODE_KEY, code); }
    return location.origin + location.pathname + "?ref=" + code + "&from=" + encodeURIComponent(n);
  }
  function paintInvite() {
    var box = byId("invite-box"), field = byId("invite-link");
    if (!box || !field) return;
    var n = trim(get(NAME_KEY));
    if (n) { field.value = myLink(); box.hidden = false; } else { box.hidden = true; }
  }
  function paintArrived() {
    var el = byId("invite-arrived");
    if (!el) return;
    var code = get(REF_KEY);
    if (!code) { el.hidden = true; return; }
    var from = get(FROM_KEY);
    el.textContent = from ? ("وصلت من دعوة " + from + " — أهلاً بيك. الكود: " + code)
                          : ("وصلت من دعوة بكود " + code + " — أهلاً بيك.");
    el.hidden = false;
  }
  function saveName(showHint) {
    var inp = byId("name-input");
    var v = trim(inp && inp.value).slice(0, 24);
    var hint = byId("name-hint");
    if (!v) {
      if (showHint && hint) { hint.textContent = "اكتب اسمك الأول، أو دوس تخطّي."; hint.hidden = false; }
      return false;
    }
    put(NAME_KEY, v);
    if (hint) hint.hidden = true;
    paintName();
    paintInvite();
    var btn = document.querySelector(".name-save");
    if (btn) { btn.textContent = "تم"; setTimeout(function () { btn.textContent = "يلا نبدأ"; }, 1800); }
    return true;
  }
  window.MKSaveName = function () { return saveName(true); };

  /* لو المتصفح مش بيحفظ (تصفح خاص مثلًا) نقولها بهدوء بدل ما نفضل نسأل الاسم */
  (function storageNote() {
    if (storageOk()) return;
    var hint = byId("name-hint");
    if (hint) {
      hint.textContent = "المتصفح ده مش بيسمح بحفظ بياناتك (يمكن انت في تصفح خاص). اسمك ومسارك هيتمسحوا لما تقفل الصفحة، وهتتسأل تاني لما تفتحها في وضع عادي.";
      hint.hidden = false;
    }
    window.MK_NO_STORAGE = true;
  })();

  var fromUrl = parseRef(location.search);
  if (fromUrl) { put(REF_KEY, fromUrl.code); put(FROM_KEY, fromUrl.from || ""); }

  var btn = document.querySelector(".name-save");
  if (btn) {
    btn.onclick = function (e) { if (e && e.preventDefault) e.preventDefault(); saveName(true); };
    btn.addEventListener("touchend", function (e) { e.preventDefault(); saveName(true); }, false);
  }
  var form = byId("name-form");
  if (form) form.addEventListener("submit", function (e) { e.preventDefault(); saveName(true); });
  var inp = byId("name-input");
  if (inp) {
    inp.addEventListener("blur", function () { saveName(false); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.keyCode === 13) { e.preventDefault(); saveName(true); } });
    inp.addEventListener("change", paintInvite);
  }
  var skip = byId("name-skip");
  if (skip) {
    var doSkip = function (e) { if (e && e.preventDefault) e.preventDefault(); if (form) form.hidden = true; reveal(); };
    skip.onclick = doSkip;
    skip.addEventListener("touchend", function (e) { e.preventDefault(); doSkip(); }, false);
  }
  var copy = byId("invite-copy");
  if (copy) {
    copy.onclick = function () {
      var field = byId("invite-link");
      if (!field || !field.value) return;
      var done = function () { copy.textContent = "اتنسخ"; setTimeout(function () { copy.textContent = "انسخ اللينك"; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(field.value).then(done, function () { field.select(); document.execCommand("copy"); done(); });
      } else { field.select(); document.execCommand("copy"); done(); }
    };
  }
  paintName();
  paintInvite();
  paintArrived();
})();
