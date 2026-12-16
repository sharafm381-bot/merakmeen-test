(function () {
  "use strict";
  var CDN = "https://cdn.jsdelivr.net/gh/sharafm381-bot/merakmeen-media@main/";
  var RAW = "https://raw.githubusercontent.com/sharafm381-bot/merakmeen-media/main/";
  var NOTE = "الفيديو مش متاح دلوقتي — الشرح المكتوب فوق كامل وتقدر تذاكر منه.";
  function alt(url) {
    url = String(url || "");
    if (url.indexOf(CDN) === 0) return RAW + url.slice(CDN.length);
    return null;
  }
  document.addEventListener("error", function (e) {
    var t = e.target;
    if (!t || t.tagName !== "IMG") return;
    var fig = t.closest ? t.closest(".ld-video") : null;
    if (t.getAttribute("data-alt-tried") === "1") {
      t.style.display = "none";
      if (fig) fig.setAttribute("data-poster-failed", "1");
      return;
    }
    var a = alt(t.getAttribute("src") || t.currentSrc || "");
    if (!a) { t.style.display = "none"; if (fig) fig.setAttribute("data-poster-failed", "1"); return; }
    t.setAttribute("data-alt-tried", "1");
    t.src = a;
  }, true);
  document.addEventListener("error", function (e) {
    var v = e.target;
    if (!v || v.tagName !== "VIDEO") return;
    var fig = v.closest ? v.closest(".ld-video") : null;
    if (v.getAttribute("data-alt-tried") === "1") {
      if (fig) fig.innerHTML = '<p class="ld-soon">' + NOTE + "</p>";
      else { v.style.display = "none"; }
      return;
    }
    var a = alt(v.getAttribute("src") || v.currentSrc || "");
    if (!a) { if (fig) fig.innerHTML = '<p class="ld-soon">' + NOTE + "</p>"; return; }
    v.setAttribute("data-alt-tried", "1");
    try { v.src = a; v.load(); v.play().catch(function () {}); } catch (err) {}
  }, true);
  function scanBroken() {
    Array.prototype.forEach.call(document.querySelectorAll("img"), function (t) {
      if (t.complete && t.naturalWidth === 0 && t.getAttribute("data-alt-tried") !== "1") {
        try { t.dispatchEvent(new Event("error")); } catch (e) {}
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scanBroken);
  else scanBroken();
  window.addEventListener("load", scanBroken);
  function play(fig) {
    if (!fig || fig.getAttribute("data-playing") === "1") return;
    fig.setAttribute("data-playing", "1");
    var v = document.createElement("video");
    v.controls = true;
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.preload = "none";
    if (fig.getAttribute("data-poster-failed") !== "1" && fig.getAttribute("data-poster")) {
      v.poster = fig.getAttribute("data-poster");
    }
    v.src = fig.getAttribute("data-src") || "";
    fig.innerHTML = "";
    fig.appendChild(v);
    v.play().catch(function () {});
  }
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest(".ld-play") : null;
    if (!b) return;
    var f = b.closest(".ld-video");
    if (f) play(f);
  }, true);
  window.MKM = { alt: alt, play: play };
})();
