/* صفحة الجدول — أسماء دروس بس، من غير أي وقت. جدول أسبوعي: يوم أو اتنين دروس بالكتير،
   مادتين في اليوم (تلاتة أقصى)، وآخر يوم في الأسبوع مراجعة على اللي أخدته. */
(function () {
  var P = { ar:"عربي", hist:"تاريخ", en:"إنجليزي", fin:"ثقافة مالية", phy:"فيزياء", math:"رياضيات",
            prog:"برمجة", psych:"علم نفس", acc:"محاسبة", chem:"كيمياء", mgmt:"إدارة أعمال",
            it2:"إيطالي", de2:"ألماني", fr2:"فرنساوي" };
  var MINS = { ar:40, hist:35, en:30, fin:30, phy:45, math:50, prog:40, psych:35, acc:40, chem:45, mgmt:40, it2:35, de2:35, fr2:35 };
  /* درس كبير = ٦٠ دقيقة، صغير = ٤٠. الحجم من عدد نقاط الدرس في الملخص: ٨ نقاط أو أكتر = كبير. */
  var BIG={ar:[0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0],hist:[0,0,0,0,0,0,1,1,1,1,1,1],en:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],fin:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],phy:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1],prog:[0,1,0,1,1,0,0,0,0,0,1,1,1,1],psych:[1,1,1,1,1,1,1,1,1,1,1,1],acc:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],math:[1,1,0,1,0,1,1,1,1,1,0,1,1,1,0,1,1,1,1,1,1,1,1],chem:[0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],mgmt:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],it2:[0,0,0],de2:[0,0,0,0],fr2:[0,0,0]};
  var ELEC = { physics:"phy", math:"math", chem:"chem", prog:"prog", psych:"psych", acc:"acc", mgmt:"mgmt", fr2:"fr2", de2:"de2", it2:"it2" };
  var KP = "merakmeen-plan-pick2";
  var DAYS = ["السبت","الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"];

  function $(i) { return document.getElementById(i); }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function lessonMins(k, i) { var a = BIG[k]; return (a && a[i]) ? 60 : 40; }
  function fmtMin(m) {
    m = Math.max(0, Math.round(m || 0));
    var h = Math.floor(m / 60), r = m % 60;
    var hw = h === 1 ? "ساعة" : (h === 2 ? "ساعتين" : (h >= 3 && h <= 10 ? arNum(h) + " ساعات" : arNum(h) + " ساعة"));
    if (h && r) return hw + " و" + arNum(r) + " د";
    if (h) return hw;
    return arNum(r) + " د";
  }
  function esc(t) { return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function choice() { try { var c = JSON.parse(localStorage.getItem("merakmeen-choice")||"null"); return (c && typeof c === "object") ? c : {}; } catch (e) { return {}; } }
  function keys() {
    var c = choice(), k = ["ar","hist","en","fin"], e = ELEC[c.elective];
    if (e && k.indexOf(e) < 0) k.push(e);
    return k.filter(function (x, i) { return P[x] && k.indexOf(x) === i; });
  }
  function loadPick() { try { return JSON.parse(localStorage.getItem(KP)||"{}") || {}; } catch (e) { return {}; } }
  function savePick(o) { try { localStorage.setItem(KP, JSON.stringify(o)); } catch (e) {} }

  function content(cb) {
    if (window.MK_CONTENT && window.MK_CONTENT.subjects) { cb(); return; }
    if (window.__planLoading) { document.addEventListener("mk:content", cb, { once:true }); return; }
    window.__planLoading = true;
    var s = document.createElement("script");
    s.src = "content-idx.js?v=" + (window.BUILD || Date.now());
    s.async = true;
    s.onload = function () { cb(); document.dispatchEvent(new CustomEvent("mk:content")); };
    s.onerror = function () { cb(); };
    document.head.appendChild(s);
  }

  function subjects() {
    var all = (window.MK_CONTENT && window.MK_CONTENT.subjects) || [], map = {};
    all.forEach(function (s) { map[s.key] = s; });
    return keys().map(function (k) { return map[k]; }).filter(Boolean);
  }
  function size(l) { return (l.points && l.points.length) || 0; }

  /* ---------- اختيار الدروس ---------- */
  function renderPick() {
    var box = $("plan-lessons"); if (!box) return;
    var pick = loadPick(), html = "";
    subjects().forEach(function (s) {
      var L = s.lessons || []; if (!L.length) return;
      var on = pick[s.key] || [];
      html += '<div class="pl-sub"><div class="pl-sub-h"><span>' + esc(s.name) + '</span>' +
              '<button type="button" class="pl-all" data-sub="' + s.key + '">علّم الكل</button></div><div class="pl-grid">';
      L.forEach(function (l, i) {
        var checked = on.indexOf(i) >= 0;
        html += '<label class="pl-chip' + (checked ? " is-on" : "") + '"><input type="checkbox" data-sub="' + s.key + '" data-i="' + i + '"' +
                (checked ? " checked" : "") + '><span>' + esc(l.title) + '</span></label>';
      });
      html += '</div></div>';
    });
    box.innerHTML = html;
  }

  function bindPick() {
    var box = $("plan-lessons"); if (!box) return;
    box.addEventListener("change", function (e) {
      var t = e.target; if (!t || t.type !== "checkbox") return;
      var pick = loadPick(), k = t.getAttribute("data-sub"), i = +t.getAttribute("data-i");
      var arr = pick[k] || [];
      if (t.checked) { if (arr.indexOf(i) < 0) arr.push(i); } else { arr = arr.filter(function (x) { return x !== i; }); }
      pick[k] = arr; savePick(pick);
      t.closest(".pl-chip").classList.toggle("is-on", t.checked);
    });
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".pl-all"); if (!b) return;
      var k = b.getAttribute("data-sub"), pick = loadPick();
      var s = subjects().filter(function (x) { return x.key === k; })[0];
      var all = (s && s.lessons || []).map(function (_, i) { return i; });
      pick[k] = (pick[k] || []).length === all.length ? [] : all;
      savePick(pick); renderPick();
    });
  }

  /* ---------- بناء الجدول ---------- */
  /* قواعد اليوم: ٣ دروس أقصى، ٣ مواد أقصى، درسين أقصى للمادة الواحدة.
     مادة واحدة → درسين. مادتين → ٢ + ١ (والدرس الفردي يكون الأكبر). تلات مواد → ١+١+١. */
  var LEVELS = { low:{ n:2, subs:1 }, mid:{ n:3, subs:2 }, high:{ n:4, subs:2 } };
  function level() {
    var lv = "";
    try { lv = localStorage.getItem("merakmeen-plan-level") || ""; } catch (e) {}
    return LEVELS[lv] ? lv : "mid";
  }

  function build() {
    var pick = loadPick(), subs = subjects().filter(function (s) { return (pick[s.key] || []).length; });
    if (!subs.length) return null;
    var dpwEl = $("pn-days");
    var dpw = Math.max(3, Math.min(6, parseInt(dpwEl && dpwEl.value, 10) || 6));
    var lv = level();
    var pool = subs.map(function (s) {
      var idx = (pick[s.key] || []).slice().sort(function (a, b) { return a - b; });
      return { key: s.key, name: s.name, list: idx.map(function (i) { var L = s.lessons[i]; return { title: L.title, _i: i }; }), i: 0 };
    });
    var left = function (p) { return p.list.length - p.i; };
    var alive = function () { return pool.filter(function (p) { return left(p) > 0; }); };

    var weeks = [], day = 0, prevFirst = null, guard = 0, week = null, firstWeek = true;
    while (alive().length && guard++ < 600) {
      var d = day % (dpw + 1);
      if (d === dpw) {                                   /* آخر يوم في الأسبوع: مراجعة */
        if (week) { week.review = true; weeks.push(week); week = null; }
        day++; prevFirst = null; firstWeek = false; continue;
      }
      if (!week) week = { rows: [] };
      /* الأسبوع الأول دايمًا خفيف */
      var spec = LEVELS[firstWeek ? "low" : lv];

      var live = alive().slice().sort(function (a, b) { return left(b) - left(a); });
      if (prevFirst && live.length > 1 && live[0].key === prevFirst) { var t = live[0]; live[0] = live[1]; live[1] = t; }
      var items = [], want = spec.n, subjUsed = 0;
      for (var si = 0; si < live.length && subjUsed < spec.subs && items.length < want; si++) {
        var p = live[si];
        var cap = Math.min(2, left(p), want - items.length);
        for (var j = 0; j < cap; j++) { items.push({ sub: p.name, key: p.key, title: p.list[p.i].title, mins: lessonMins(p.key, p.list[p.i]._i) }); p.i++; }
        if (cap > 0) subjUsed++;
      }
      week.rows.push({ items: items });
      prevFirst = items.length ? live[0].key : null;
      day++;
    }
    if (week) { week.review = true; weeks.push(week); }
    var out = [];
    weeks.forEach(function (w) { w.rows.forEach(function (r) { out.push(r); }); out.push({ review: true }); });
    return out;
  }

  function render(days) {
    var box = $("plan-days"); if (!box) return;
    var dpwEl = $("pl-days");
    var dpw = Math.max(3, Math.min(6, parseInt(dpwEl && dpwEl.value, 10) || 6));
    var html = "", total = 0, reviews = 0, study = 0, wk = 0, inWeek = 0, totalMins = 0;
    days.forEach(function (w) {
      if (inWeek === 0) { wk++; html += '<div class="pl-week"><div class="pl-week-h">الأسبوع ' + arNum(wk) + '</div>'; }
      if (w.review) {
        reviews++;
        html += '<div class="pl-row is-rev"><div class="pl-day">' + DAYS[inWeek] + '</div><div class="pl-items">' +
                '<span class="pl-rev">مراجعة على كل اللي أخدته في الأسبوع</span></div></div>';
      } else {
        study++; total += w.items.length;
        var dayMins = 0;
        w.items.forEach(function (it) { dayMins += (it.mins || 40); });
        totalMins += dayMins;
        html += '<div class="pl-row"><div class="pl-day"><b>' + DAYS[inWeek] + '</b><span class="pl-daysum">' + fmtMin(dayMins) + '</span></div><div class="pl-items">' +
                w.items.map(function (it) {
                  return '<span class="pl-item"><b>' + esc(it.sub) + '</b><span>' + esc(it.title) + '</span><span class="pl-min">' + fmtMin(it.mins || 40) + '</span></span>';
                }).join("") + '</div></div>';
      }
      inWeek++;
      if (inWeek > dpw) { html += '</div>'; inWeek = 0; }
    });
    if (inWeek) html += '</div>';
    box.innerHTML = html;
    var sum = $("plan-sum");
    if (sum) sum.textContent = arNum(total) + " درس على " + arNum(study) + " يوم مذاكرة، و" +
                               arNum(reviews) + (reviews === 1 ? " يوم مراجعة" : " أيام مراجعة") + " — الدرس الكبير ساعة والصغير ٤٠ د، ومجموع المذاكرة " + fmtMin(totalMins) + ".";
  }

  function isoDay(off) {
    var d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() + off);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function saveSched(days) {
    try {
      var out = days.map(function (r, i) {
        return { date: isoDay(i), review: !!r.review, items: (r.items || []).map(function (it) { return { sub: it.sub, title: it.title }; }) };
      });
      localStorage.setItem("merakmeen-plan-sched", JSON.stringify({ v: 1, made: isoDay(0), days: out }));
    } catch (e) {}
  }

  function make() {
    content(function () {
      var weeks = build();
      var res = $("plan-result"), setup = $("plan-setup"), warn = $("plan-warn");
      if (!weeks) { if (warn) { warn.hidden = false; warn.textContent = "علّم درس واحد على الأقل الأول."; } return; }
      if (warn) warn.hidden = true;
      saveSched(weeks);
      render(weeks);
      try { document.dispatchEvent(new CustomEvent("mk:plan-made")); } catch (e) {}
      if (res) res.hidden = false;
      if (setup) setup.hidden = true;
      try { res.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
    });
  }

  function start() {
    renderPick(); bindPick();
    var lvBox = $("pn-level");
    if (lvBox) {
      var cur = level();
      [].forEach.call(lvBox.querySelectorAll(".pl-lv"), function (b) {
        b.classList.toggle("is-on", b.getAttribute("data-lv") === cur);
        b.addEventListener("click", function () {
          try { localStorage.setItem("merakmeen-plan-level", b.getAttribute("data-lv")); } catch (e) {}
          [].forEach.call(lvBox.querySelectorAll(".pl-lv"), function (x) { x.classList.toggle("is-on", x === b); });
        });
      });
    }
    var mk = $("plan-make"); if (mk) mk.addEventListener("click", make);
    var back = $("plan-back"); if (back) back.addEventListener("click", function () {
      $("plan-result").hidden = true; $("plan-setup").hidden = false;
    });
    content(function () { renderPick(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  document.addEventListener("mk:view", function (e) { if (e.detail === "plan") content(function () { renderPick(); }); });
})();
