(function () {
  "use strict";
  var LOG = "merakmeen-log";
  var PER_SUBJ = 5;
  var MAX_SUBJ = 6;
  var SAME_DAY = 15;
  var STREAK = 5;
  var STREAK_CAP = 25;
  var LV = [0, 250, 600, 1100, 1800, 2700];
  var LV_NAME = ["بداية", "منتظم", "ملتزم", "مركّز", "جاهز", "أسطورة"];
  function read() {
    try { var o = JSON.parse(localStorage.getItem(LOG) || "{}"); return (o && typeof o === "object") ? o : {}; }
    catch (e) { return {}; }
  }
  function write(o) { try { localStorage.setItem(LOG, JSON.stringify(o)); } catch (e) {} }
  function iso(d) {
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function dayDiff(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 86400000); }
  function filled(entry) {
    var n = 0;
    if (!entry) return 0;
    for (var k in entry) if (entry.hasOwnProperty(k) && k.charAt(0) !== "_" && String(entry[k] || "").trim()) n++;
    return n;
  }
  function compute() {
    var log = read(), days = Object.keys(log).sort(), total = 0, streak = 0, best = 0, prev = null, today = iso(new Date()), todayPts = 0;
    days.forEach(function (d) {
      var e = log[d], n = Math.min(filled(e), MAX_SUBJ);
      if (!n) return;
      var pts = n * PER_SUBJ;
      if (e && e.__same) pts += SAME_DAY;
      if (prev && dayDiff(prev, d) === 1) streak++; else streak = 1;
      pts += Math.min((streak - 1) * STREAK, STREAK_CAP);
      if (streak > best) best = streak;
      total += pts;
      if (d === today) todayPts = pts;
      prev = d;
    });
    var cur = 0;
    if (prev) {
      var gap = dayDiff(prev, today);
      if (gap <= 1) cur = streak; else cur = 0;
    }
    var lvl = 0;
    for (var i = 0; i < LV.length; i++) if (total >= LV[i]) lvl = i;
    var next = (lvl + 1 < LV.length) ? LV[lvl + 1] : null;
    return {
      log: log, days: days.filter(function (d) { return filled(log[d]) > 0; }),
      total: total, level: lvl, nextAt: next, toNext: next == null ? 0 : next - total,
      streak: cur, best: best, todayPts: todayPts, todayCount: filled(log[today])
    };
  }
  function ar(n) { return String(n); }
  function dayWord(n) { return n === 1 ? "يوم واحد" : (n === 2 ? "يومين" : ar(n) + " أيام"); }
  function subjWord(n) { return n === 1 ? "مادة واحدة" : (n === 2 ? "مادتين" : ar(n) + " مواد"); }
  function motivation(s) {
    if (!s.todayCount) {
      if (s.streak >= 2) return "سلسلة " + ar(s.streak) + " أيام لسه مكسورة. سطر واحد النهارده يرجّعها.";
      return "لسه مفيش حاجة مسجلة النهارده. سطر واحد في أي مادة يكفي عشان اليوم يتحسب.";
    }
    if (s.todayCount >= 5) return "يوم كامل — " + ar(s.todayCount) + " مواد. ده اليوم اللي بتفرق فيه.";
    if (s.todayCount >= 3) return "يوم شغل حقيقي: " + ar(s.todayCount) + " مواد في يوم واحد. كمّل كده.";
    if (s.todayCount === 2) return "مادتين النهارده أحسن من ولا حاجة. زوّد واحدة لو لسه فيك حيل.";
    return "بداية كويسة. مادة واحدة النهارده، وبكرة مادتين.";
  }
  function cardHTML(s) {
    var name = LV_NAME[s.level] || LV_NAME[0];
    var nextName = LV_NAME[s.level + 1] || "";
    var base = LV[s.level], top = (s.nextAt == null) ? base : s.nextAt;
    var pct = (s.nextAt == null) ? 100 : Math.max(3, Math.min(100, Math.round(((s.total - base) / (top - base)) * 100)));
    var h = '<div class="lvl-top"><div class="lvl-badge"><span class="lvl-num">' + ar(s.level + 1) + '</span></div>' +
      '<div><p class="lvl-k">قياس المستوى</p><h3 class="lvl-name">' + name + '</h3></div>' +
      '<div class="lvl-pts"><b>' + ar(s.total) + '</b><span>نقطة</span></div></div>' +
      '<div class="lvl-bar"><span style="width:' + pct + '%"></span></div>';
    if (s.nextAt == null) h += '<p class="lvl-next">وصلت لآخر مستوى. اللي بعده بقى مثبت على الورق.</p>';
    else h += '<p class="lvl-next">فاضل <b>' + ar(s.toNext) + ' نقطة</b> توصل لمستوى «' + nextName + '».</p>';
    var dcount = s.days.length;
    var dcountTxt = dcount === 0 ? "لسه مفيش أيام مسجّلة"
      : (dcount === 1 ? "<b>يوم واحد</b> مسجّل" : (dcount === 2 ? "<b>يومين</b> مسجّلين" : "<b>" + ar(dcount) + " أيام</b> مسجّلة"));
    h += '<div class="lvl-stats"><span>سلسلة: <b>' + dayWord(s.streak) + '</b></span><span>' + dcountTxt + '</span>' +
      '<span>متوسط <b>' + ar(dcount ? Math.round(s.total / dcount) : 0) + '</b> نقطة في اليوم</span></div>' +
      '<p class="lvl-mot">' + motivation(s) + '</p>';
    return h;
  }
  function mountCard(el) {
    if (!el) return;
    el.className = "lvl";
    el.setAttribute("aria-label", "قياس المستوى");
    el.innerHTML = cardHTML(compute());
  }
  var MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  function dayKeyOf(dayEl) {
    var head = dayEl.querySelector(".dp-head");
    if (!head) return null;
    var txt = String(head.textContent || "").replace(/[\u0660-\u0669]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x0660 + 48); });
    var dm = txt.match(/(\d{1,2})\s*\/\s*(\d{1,2})/);
    var d, mo;
    if (dm) { d = parseInt(dm[1], 10); mo = parseInt(dm[2], 10); }
    else {
      var m = txt.match(/(\d{1,2})\s+([\u0600-\u06FF]+)/);
      if (!m) return null;
      d = parseInt(m[1], 10);
      var idx = MONTHS.indexOf(m[2].trim());
      if (idx < 0) return null;
      mo = idx + 1;
    }
    if (!d || !mo || d > 31 || mo > 12) return null;
    var now = new Date(), best = null;
    [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].forEach(function (y) {
      var t = new Date(y, mo - 1, d).getTime();
      if (best === null || Math.abs(t - now.getTime()) < Math.abs(best - now.getTime())) best = t;
    });
    var dt = new Date(best);
    return dt.getFullYear() + "-" + ("0" + (dt.getMonth() + 1)).slice(-2) + "-" + ("0" + dt.getDate()).slice(-2);
  }
  function subjectsOf(dayEl) {
    var out = [], seen = {};
    Array.prototype.forEach.call(dayEl.querySelectorAll(".dp-row"), function (r) {
      var k = r.getAttribute("data-subj") || "";
      var nm = r.querySelector(".dp-sub");
      var name = nm ? (nm.textContent || "").trim() : "";
      if (!k || !name || seen[k]) return;
      seen[k] = 1;
      out.push({ k: k, name: name });
    });
    if (!out.length) out = pickedSubjects();
    return out;
  }
  function pickedSubjects() {
    var out = [], seen = {};
    Array.prototype.forEach.call(document.querySelectorAll("#plan-lessons .pl-group"), function (g) {
      var k = g.getAttribute("data-subj");
      var nm = g.querySelector(".pl-gname");
      var name = nm ? (nm.textContent || "").trim() : "";
      if (!k || !name || seen[k]) return;
      if (!g.querySelector("input[data-lesson]:checked")) return;
      seen[k] = 1;
      out.push({ k: k, name: name });
    });
    return out;
  }
  function enhance(dayEl) {
    if (!dayEl || dayEl.getAttribute("data-mklog")) return;
    var key = dayKeyOf(dayEl), subs = subjectsOf(dayEl);
    if (!key || !subs.length) return;
    dayEl.setAttribute("data-mklog", key);
    var log = read(), e = log[key] || {};
    var box = document.createElement("div");
    box.className = "log";
    box.setAttribute("data-log", key);
    renderDay(box, key, subs, e);
    dayEl.appendChild(box);
  }
  function renderDay(box, key, subs, e) {
    var saved = !!(e && e.__saved);
    var h = '<p class="log-h">خلصت إيه النهارده؟</p>';
    if (!saved) h += '<p class="log-sub-p">سطر واحد لكل مادة. اللي تسيبه فاضي مش بيتحسب.</p>';
    h += '<div class="log-cells">';
    subs.forEach(function (s) {
      var v = (e && e[s.k]) || "";
      var safe = String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
      h += '<div class="log-cell' + (v ? " is-done" : "") + '"><span class="log-sub">' + s.name + '</span>' +
        (saved
          ? '<span class="log-val" data-s="' + s.k + '">' + safe + '</span>'
          : '<input type="text" maxlength="70" data-s="' + s.k + '" placeholder="مثال: الدرس 5 + أسئلة 1–10" value="' + safe + '">') +
        '</div>';
    });
    h += '</div>';
    if (saved) {
      var n = Math.min(filled(e), MAX_SUBJ);
      h += '<div class="log-done">تم التسجيل · ' + subjWord(n) +
        '<span class="pts">+' + ar(n * PER_SUBJ + (e.__same ? SAME_DAY : 0) + streakBonus(key)) + ' نقطة</span></div>' +
        '<div class="log-foot"><span class="log-hint">محفوظ على جهازك — مفيش سيرفر ومفيش حساب.</span>' +
        '<button class="btn ghost log-edit" type="button" data-edit="' + key + '">عدّل التسجيل</button></div>';
    } else {
      h += '<div class="log-foot"><span class="log-hint"><b>+' + ar(PER_SUBJ) + ' نقطة</b> لكل مادة تكتبها · <b>+' + ar(SAME_DAY) + '</b> لو سجّلت نفس اليوم</span>' +
        '<button class="btn log-save" type="button" data-save="' + key + '">سجّل اليوم</button></div>';
    }
    box.innerHTML = h;
  }
  function streakBonus(key) {
    var s = compute(), log = s.log, days = Object.keys(log).sort(), run = 0, prev = null;
    for (var i = 0; i < days.length; i++) {
      var d = days[i];
      if (!filled(log[d])) continue;
      if (prev && dayDiff(prev, d) === 1) run++; else run = 1;
      if (d === key) return Math.min((run - 1) * STREAK, STREAK_CAP);
      prev = d;
    }
    return 0;
  }
  function saveDay(box, key, editing) {
    var log = read(), e = log[key] || {}, any = false;
    Array.prototype.forEach.call(box.querySelectorAll("input[data-s]"), function (inp) {
      var v = (inp.value || "").trim();
      if (v) { e[inp.getAttribute("data-s")] = v; any = true; } else { delete e[inp.getAttribute("data-s")]; }
    });
    if (!any) { box.querySelector(".log-h").textContent = "اكتب حاجة في مادة واحدة على الأقل."; return; }
    e.__saved = 1;
    if (key === iso(new Date())) e.__same = 1;
    log[key] = e;
    write(log);
    renderDay(box, key, subjectsOf(box.parentNode), e);
    refresh();
  }
  function refresh() {
    var el = document.getElementById("mk-level");
    if (el) mountCard(el);
  }
  function enhanceAll() {
    Array.prototype.forEach.call(document.querySelectorAll("#plan-days .dp-day:not(.dp-rest)"), enhance);
  }
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var save = t.closest("[data-save]"), edit = t.closest("[data-edit]");
    if (save) {
      var box = save.closest(".log");
      if (box) saveDay(box, box.getAttribute("data-log"));
      return;
    }
    if (edit) {
      var box2 = edit.closest(".log"), key = box2 && box2.getAttribute("data-log");
      if (!box2 || !key) return;
      var log = read(), e = log[key] || {};
      e.__saved = 0;
      log[key] = e; write(log);
      renderDay(box2, key, subjectsOf(box2.parentNode), e);
      refresh();
    }
  });
  function boot() {
    var days = document.getElementById("plan-days");
    if (days && !days.getAttribute("data-mkob")) {
      days.setAttribute("data-mkob", "1");
      new MutationObserver(function () { enhanceAll(); }).observe(days, { childList: true });
      enhanceAll();
    }
    refresh();
  }
  window.MKLevel = { mount: mountCard, refresh: refresh, compute: compute, boot: boot };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
