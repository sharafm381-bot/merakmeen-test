/* مؤقت المذاكرة + مكافأة. الوقت على جهاز الطالب، ومفيش أي إرسال. */
(function () {
  var MODES = { 25: 25 * 60, 50: 50 * 60, 60: 60 * 60 };
  var SESS_KEY = "merakmeen-focus-sessions";
  var mode = 50, total = MODES[mode], endAt = 0, running = false, timer = null;

  function byId(id) { return document.getElementById(id); }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fmtLeft(sec) { return arNum(pad(Math.floor(sec / 60))) + ":" + arNum(pad(sec % 60)); }
  function getSessions() { try { return parseInt(localStorage.getItem(SESS_KEY), 10) || 0; } catch (e) { return 0; } }
  function setSessions(n) { try { localStorage.setItem(SESS_KEY, String(n)); } catch (e) {} }

  function paintSessions() {
    var el = byId("focus-sessions"), n = getSessions();
    if (!el) return;
    el.textContent = n ? ("خلصت " + arNum(n) + (n === 1 ? " جلسة" : " جلسات") + " تركيز كاملة على الجهاز ده.") : "لسه مفيش جلسة كاملة. أول واحدة النهاردة؟";
  }
  function paint(sec) {
    var clock = byId("focus-clock"), fill = byId("focus-bar-fill");
    if (clock) clock.textContent = fmtLeft(Math.max(0, sec));
    if (fill) fill.style.width = Math.max(0, Math.min(100, (1 - sec / total) * 100)) + "%";
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } running = false; var b = byId("focus-start"); if (b) b.textContent = "ابدأ"; }

  function reward() {
    var box = byId("reward"), slot = byId("reward-slot");
    if (!box || !slot) return;
    var M = window.MK_MOTIVATION || {};
    var trackKey = null;
    try { var ch = JSON.parse(localStorage.getItem("merakmeen-choice") || "null"); if (ch && ch.track) trackKey = ch.track; } catch (e) {}
    var card = (M.tracks && trackKey && M.tracks[trackKey]) ? M.tracks[trackKey] : null;

    var html = "";
    if (card && card.person) {
      html += '<div class="reward-card">';
      html += '<p class="reward-who">' + card.person + "</p>";
      if (card.role) html += '<p class="reward-role">' + card.role + "</p>";
      if (card.quote) html += '<blockquote class="reward-quote">«' + card.quote + "»</blockquote>";
      if (card.source) {
        html += '<p class="reward-src">المصدر: ' + card.source;
        if (card.url) html += ' — <a href="' + card.url + '?b=20261215T2320" target="_blank" rel="noopener">الرابط</a>';
        html += "</p>";
      }
      if (card.facts && card.facts.length) {
        html += '<div class="reward-facts"><p class="reward-facts-head">من إنجازاته</p><ul class="reward-facts-list">';
        for (var fi = 0; fi < card.facts.length; fi++) html += "<li>" + card.facts[fi] + "</li>";
        if (card.sources && card.sources.length) {
          html += '<li class="reward-facts-src">مصادر الإنجازات: ';
          for (var si = 0; si < card.sources.length; si++) {
            html += (si ? " · " : "") + '<a href="' + card.sources[si].url + '?b=20261215T2320" target="_blank" rel="noopener">' + card.sources[si].label + "</a>";
          }
          html += "</li>";
        }
        html += "</ul>";
        html += "</div>";
      }
      html += "</div>";
    } else if (card) {
      html += '<p class="reward-note">مفيش شخص متأكدين من مقولته في المسار ده لحد دلوقتي، ومش هنحط اسم أو مقولة مش متأكدين منها. البطاقة بالآية والتشجيع بس.</p>';
    }
    if (M.verse && M.verse.text) {
      html += '<p class="reward-verse">' + M.verse.text + '</p><p class="reward-verse-ref">' + (M.verse.ref || "") + "</p>";
    }
    if (M.cheer) html += '<p class="reward-cheer">' + M.cheer + "</p>";
    if (!card) {
      html += '<p class="reward-note">اختار مسارك الأول عشان البطاقة تبقى على مقاسك.</p>';
    }
    slot.innerHTML = html;
    box.hidden = false;
    box.scrollIntoView({ block: "nearest" });
  }

  function finish() {
    stop();
    setSessions(getSessions() + 1);
    paintSessions();
    paint(0);
    reward();
  }

  function tick() {
    var left = Math.round((endAt - Date.now()) / 1000);
    if (left <= 0) { finish(); return; }
    paint(left);
  }

  function start() {
    var left = Math.round((endAt - Date.now()) / 1000);
    if (running) { stop(); return; }
    if (!endAt || left <= 0) { endAt = Date.now() + total * 1000; }
    running = true;
    var b = byId("focus-start"); if (b) b.textContent = "وقّف مؤقتًا";
    timer = setInterval(tick, 500);
    tick();
  }

  function reset() {
    stop();
    endAt = 0;
    total = MODES[mode];
    paint(total);
    var r = byId("reward"); if (r) r.hidden = true;
  }

  var modes = byId("focus-modes");
  if (modes) {
    modes.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".focus-mode") : null;
      if (!b) return;
      var m = parseInt(b.getAttribute("data-min"), 10);
      if (!MODES[m]) return;
      mode = m;
      [].slice.call(modes.querySelectorAll(".focus-mode")).forEach(function (x) { x.classList.toggle("is-on", x === b); });
      reset();
    });
  }
  /* خطاف للتجربة والفحص بس */
  window.MKFocusReward = reward;
  window.MKFocusFinish = finish;
  var s = byId("focus-start"); if (s) s.addEventListener("click", start);
  var r = byId("focus-reset"); if (r) r.addEventListener("click", reset);
  document.addEventListener("visibilitychange", function () { if (!document.hidden && running) tick(); });
  paint(total);
  paintSessions();
})();
