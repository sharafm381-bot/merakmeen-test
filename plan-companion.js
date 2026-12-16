(function () {
  var KS = "merakmeen-plan-sched", KD = "merakmeen-plan-done", KN = "merakmeen-plan-nudge";
  function iso(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  var PW_W = { 0: "صفر", 1: "واحد", 2: "اتنين", 3: "تلاتة", 4: "أربعة", 5: "خمسة", 6: "ستة", 7: "سبعة", 8: "تمانية", 9: "تسعة", 10: "عشرة" };
  function pwNum(n) { return PW_W[n] !== undefined ? PW_W[n] : String(n); }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function today() {
    var s = read(KS);
    if (!s || !s.days) return null;
    var d = iso();
    for (var i = 0; i < s.days.length; i++) if (s.days[i].date === d) return s.days[i];
    return null;
  }
  function doneMap() { return read(KD) || {}; }
  function doneList() { var m = doneMap(); return m[iso()] || []; }
  function setDone(arr) { var m = doneMap(); m[iso()] = arr; write(KD, m); }
  var root, pill, panel, body, head;
  function counts(day) {
    var items = (day && day.items) || [], d = doneList();
    var n = items.filter(function (_, i) { return d.indexOf(i) >= 0; }).length;
    return { total: items.length, done: n };
  }
  function paint() {
    var day = today();
    /* الحاجة بتظهر في شاشة الجدول بس — أي شاشة تانية بتخفيها */
    if (document.body.getAttribute("data-view") !== "plan") { if (root) root.hidden = true; try { document.body.classList.remove("pw-on"); } catch (e) {} return; }
    if (!day || !(day.items || []).length) { if (root) root.hidden = true; try { document.body.classList.remove("pw-on"); } catch (e) {} return; }
    if (root) root.hidden = false;
    try { document.body.classList.add("pw-on"); } catch (e) {}
    var c = counts(day);
    pill.textContent = "مهام النهاردة: " + pwNum(c.total) + " — خلصت " + pwNum(c.done);
    var d = doneList(), html = "";
    if (day.review) html += '<p class="pw-rev">النهاردة يوم مراجعة على اللي أخدته في الأسبوع.</p>';
    day.items.forEach(function (it, i) {
      var on = d.indexOf(i) >= 0;
      html += '<label class="pw-item' + (on ? " is-on" : "") + '"><input type="checkbox" data-i="' + i + '"' + (on ? " checked" : "") + '>' +
              '<span class="pw-sub">' + esc(it.sub) + '</span><span class="pw-t">' + esc(it.title) + '</span></label>';
    });
    html += '<p class="pw-sum">' + (c.done ? "خلصت " + pwNum(c.done) + " من " + pwNum(c.total) + " النهاردة" : "لسه ما بدأتش — فاضل " + pwNum(c.total) + " النهاردة") + '</p>';
    body.innerHTML = html;
  }
  function build() {
    if (document.getElementById("pw-root")) return;
    root = document.createElement("div");
    root.id = "pw-root";
    root.className = "pw-root";
    root.innerHTML = '<div class="pw-panel" id="pw-panel" hidden><div class="pw-head"><b>مهام النهاردة</b>' +
                     '<button type="button" class="pw-x" id="pw-x" aria-label="اقفل">×</button></div><div class="pw-body" id="pw-body"></div></div>' +
                     '<button type="button" class="pw-pill" id="pw-pill">مهام النهاردة</button>';
    document.body.appendChild(root);
    pill = document.getElementById("pw-pill");
    panel = document.getElementById("pw-panel");
    body = document.getElementById("pw-body");
    pill.addEventListener("click", function () {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) {
        paint();
        var ts = document.querySelectorAll(".pw-toast");
        for (var i = 0; i < ts.length; i++) if (ts[i].parentNode) ts[i].parentNode.removeChild(ts[i]);
      }
    });
    document.getElementById("pw-x").addEventListener("click", function () { panel.hidden = true; });
    body.addEventListener("change", function (e) {
      var t = e.target; if (!t || t.type !== "checkbox") return;
      var i = +t.getAttribute("data-i"), d = doneList().slice();
      if (t.checked) { if (d.indexOf(i) < 0) d.push(i); } else { d = d.filter(function (x) { return x !== i; }); }
      setDone(d); paint();
    });
  }
  function nudge() {
    var day = today(); if (!day) return;
    var c = counts(day); if (!c.total) return;
    if (panel && !panel.hidden) return;
    var key = KN + "-" + iso();
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch (e) {}
    var t = document.createElement("div");
    t.className = "pw-toast";
    t.textContent = c.done ? ("خلصت " + pwNum(c.done) + " من " + pwNum(c.total) + " النهاردة — فاضل " + pwNum(c.total - c.done) + ". كمّل.")
                           : ("فاضل لك " + pwNum(c.total) + " دروس النهاردة. ابدأ بأي واحد فيهم.");
    (root || document.body).appendChild(t);
    setTimeout(function () { t.classList.add("is-out"); }, 6000);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 7000);
  }
  function start() {
    document.addEventListener("mk:plan-made", function () {
      if (!root) build();
      paint();
      setTimeout(nudge, 1200);
    });
    if (!today()) return;
    build(); paint();
    setTimeout(nudge, 2500);
    setInterval(function () {
      var d = today(); if (!d) return;
      paint();
      var c = counts(d);
      if (c.done < c.total && panel && panel.hidden) {
        var t = document.createElement("div");
        t.className = "pw-toast";
        t.textContent = "فاضل لك " + pwNum(c.total - c.done) + " من " + pwNum(c.total) + " النهاردة. خلصت " + pwNum(c.done) + " لحد دلوقتي.";
        (root || document.body).appendChild(t);
        setTimeout(function () { t.classList.add("is-out"); }, 6000);
        setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 7000);
      }
    }, 20 * 60 * 1000);
    document.addEventListener("mk:plan-made", function () {
      if (!root) build();
      paint();
      setTimeout(nudge, 1200);
    });
  }
  document.addEventListener("mk:view", function () { if (root) paint(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
