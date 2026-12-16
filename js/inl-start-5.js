/* صفحة الجدول: ساعات + دروس مختارة بالاسم → جدول يوم بيوم */
(function () {
  var P = { ar:{n:"عربي",m:40}, hist:{n:"تاريخ",m:35}, en:{n:"إنجليزي",m:30}, fin:{n:"ثقافة مالية",m:30}, phy:{n:"فيزياء",m:45},
            math:{n:"رياضيات",m:50}, prog:{n:"برمجة",m:40}, psych:{n:"علم نفس",m:35}, acc:{n:"محاسبة",m:40}, chem:{n:"كيمياء",m:45},
            mgmt:{n:"إدارة أعمال",m:40}, it2:{n:"إيطالي",m:35}, de2:{n:"ألماني",m:35}, fr2:{n:"فرنساوي",m:35} };
  var ELEC = { physics:"phy", math:"math", chem:"chem", prog:"prog", psych:"psych", acc:"acc", mgmt:"mgmt", fr2:"fr2", de2:"de2", it2:"it2" };
  var KP = "merakmeen-plan-pick", KI = "merakmeen-plan-inputs", KE = "merakmeen-plan-edit2";
  var DAYS_AR = ["السبت","الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"];
  var MONTHS_AR = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];

  function byId(i) { return document.getElementById(i); }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function esc(t) { return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function fmt(m) { var h = Math.floor(m/60), r = Math.round(m%60); if (h && r) return arNum(h)+" س "+arNum(r)+" د"; if (h) return arNum(h)+" ساعة"; return arNum(r)+" دقيقة"; }
  function choice() { try { var c = JSON.parse(localStorage.getItem("merakmeen-choice")||"null"); return (c && typeof c === "object") ? c : {}; } catch (e) { return {}; } }
  function keys() {
    /* التلات المشتركة + الثقافة المالية + مادة التخصص، من غير تكرار */
    var c = choice(), k = ["ar", "hist", "en", "fin"], e = ELEC[c.elective];
    if (e && k.indexOf(e) < 0) k.push(e);
    return k.filter(function (x, i) { return P[x] && k.indexOf(x) === i; });
  }
  function loadPick() { try { return JSON.parse(localStorage.getItem(KP)||"{}") || {}; } catch (e) { return {}; } }
  function savePick(o) { try { localStorage.setItem(KP, JSON.stringify(o)); } catch (e) {} }
  function loadEdits() { try { return JSON.parse(localStorage.getItem(KE)||"{}") || {}; } catch (e) { return {}; } }
  function saveEdits(o) { try { localStorage.setItem(KE, JSON.stringify(o)); } catch (e) {} }
  function needContent(cb) {
    if (window.MK_CONTENT) { cb(); return; }
    if (window.MKNeedContent) { window.MKNeedContent(cb); return; }
    if (window.__planLoading) return;
    window.__planLoading = true;
    var sc = document.createElement("script");
    sc.src = "content-idx.js?v=" + (window.BUILD || Date.now());
    sc.onload = function () { cb(); };
    document.body.appendChild(sc);
  }
  function subjectOf(k) {
    var C = window.MK_CONTENT || {}, list = C.subjects || [];
    for (var i = 0; i < list.length; i++) if (list[i].key === k) return list[i];
    return null;
  }
  function titleOf(k, i) {
    var s = subjectOf(k);
    if (!s || !s.lessons || !s.lessons[i]) return "درس " + arNum(i+1);
    return s.lessons[i].title;
  }

  function readInputs() {
    var h = parseFloat((byId("pn-hours")||{}).value) || 2;
    var d = parseInt((byId("pn-days")||{}).value, 10) || 6;
    var w = parseInt((byId("pn-weeks")||{}).value, 10) || 6;
    h = Math.max(0.5, Math.min(10, h)); d = Math.max(1, Math.min(7, d)); w = Math.max(1, Math.min(52, w));
    return { hours: h, days: d, weeks: w };
  }
  function saveInputs(v) { try { localStorage.setItem(KI, JSON.stringify(v)); } catch (e) {} }
  function loadInputs() { try { return JSON.parse(localStorage.getItem(KI)||"null"); } catch (e) { return null; } }

  function planStart() {
    var now = new Date();
    var s0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (now.getHours() >= 21) s0.setDate(s0.getDate() + 1);
    return s0;
  }
  function dayMeta(offset) {
    var s0 = planStart();
    var dt = new Date(s0.getFullYear(), s0.getMonth(), s0.getDate() + offset);
    return { dow: DAYS_AR[(dt.getDay()+1)%7], date: arNum(dt.getDate())+" "+MONTHS_AR[dt.getMonth()] };
  }
  function restSet(studyDays, nDays) {
    var rest = {}, need = 7 - studyDays;
    if (need > 0) {
      for (var wk = 0; wk < Math.ceil(nDays/7); wk++) {
        var base = wk*7, picks = [], o;
        for (o = 0; o < 7; o++) if (dayMeta(base+o).dow === "الجمعة") picks.push(o);
        for (o = 0; o < 7; o++) if (dayMeta(base+o).dow === "السبت" && picks.indexOf(o) < 0) picks.push(o);
        for (o = 6; o >= 0 && picks.length < need; o--) if (picks.indexOf(o) < 0) picks.push(o);
        picks.slice(0, need).forEach(function (x) { rest[base+x] = true; });
      }
      if (rest[0]) { delete rest[0]; for (var o2 = 6; o2 >= 1; o2--) { if (!rest[o2]) { rest[o2] = true; break; } } }
    }
    return rest;
  }

  function renderList() {
    var box = byId("plan-lessons");
    if (!box) return;
    needContent(function () {
      var pick = loadPick(), h = "";
      keys().forEach(function (k) {
        var subj = subjectOf(k);
        if (!subj) return;
        var got = pick[k] || [];
        h += '<div class="pl-group" data-subj="'+k+'"><div class="pl-group-head"><span class="pl-gname">'+P[k].n+'</span>' +
             '<span class="pl-gcount" data-count="'+k+'">'+arNum(got.length)+' من '+arNum(subj.lessons.length)+'</span>' +
             '<button type="button" class="pl-all" data-all="'+k+'">علّم الكل</button></div>';
        subj.lessons.forEach(function (l, i) {
          h += '<label class="pl-item"><input type="checkbox" data-lesson="'+k+':'+i+'"'+(got.indexOf(i)>=0?" checked":"")+'>' +
               '<span class="pl-ltitle">'+esc(l.title)+'</span><span class="pl-lmin">'+arNum(P[k].m)+' د</span></label>';
        });
        h += '</div>';
      });
      box.innerHTML = h;
    });
  }
  function updateCounts() {
    var pick = loadPick();
    keys().forEach(function (k) {
      var el = document.querySelector('[data-count="'+k+'"]'), subj = subjectOf(k);
      if (el && subj) el.textContent = arNum((pick[k]||[]).length)+" من "+arNum(subj.lessons.length);
    });
  }

  function build() {
    var pick = loadPick(), inp = readInputs(), nDays = 14;
    var lists = {}, totalMins = 0, totalLessons = 0;
    keys().forEach(function (k) {
      lists[k] = (pick[k]||[]).slice().sort(function (a,b) { return a-b; });
      totalLessons += lists[k].length;
      totalMins += lists[k].length * P[k].m;
    });
    var warn = byId("plan-warn");
    if (!totalLessons) {
      if (warn) { warn.hidden = false; warn.textContent = "علّم درس واحد على الأقل من أي مادة، وبعدها اضغط «اعمل الجدول»."; }
      return false;
    }
    if (warn) warn.hidden = true;

    var perDay = Math.round(inp.hours * 60);
    var rest = restSet(inp.days, nDays);
    var days = [], leftover = 0;
    for (var d = 0; d < nDays; d++) {
      var meta = dayMeta(d);
      if (rest[d]) { days.push({ dow: meta.dow, date: meta.date, rest: true, blocks: [], total: 0, used: 0 }); continue; }
      var used = 0, blocks = [], again = true;
      while (again) {
        again = false;
        var order = keys().filter(function (k) { return lists[k] && lists[k].length; });
        order.sort(function (a,b) { return lists[b].length - lists[a].length; });
        for (var oi = 0; oi < order.length; oi++) {
          var k = order[oi], idx = lists[k][0], mins = P[k].m;
          if (used + mins <= perDay) { blocks.push({ k: k, i: idx, mins: mins }); lists[k].shift(); used += mins; again = true; }
        }
      }
      var left = perDay - used, shown = used;
      if (left >= 15) { blocks.push({ k: "__rev", mins: left }); shown += left; }
      days.push({ dow: meta.dow, date: meta.date, blocks: blocks, total: shown, used: used });
    }
    keys().forEach(function (k) { leftover += lists[k].length; });
    LAST = { days: days, totalMins: totalMins, totalLessons: totalLessons, leftover: leftover, inputs: inp, perDay: perDay };
    return true;
  }
  var LAST = null;

  function renderResult() {
    var box = byId("plan-days"), sum = byId("plan-sum");
    if (!box || !LAST) return;
    var ed = loadEdits(), h = "";
    LAST.days.forEach(function (day, di) {
      if (day.rest) {
        h += '<div class="dp-day dp-rest"><p class="dp-head"><span class="dp-num">يوم '+arNum(di+1)+'</span> · '+day.dow+' '+day.date+
             '<span class="dp-total">راحة</span></p><p class="dp-restnote">يوم راحة، أو تعويض يوم ضاع. لو عايز تشتغل فيه، زوّد «أيام المذاكرة في الأسبوع» فوق.</p></div>';
        return;
      }
      var e = ed[di] || {};
      h += '<div class="dp-day"><p class="dp-head"><span class="dp-num">يوم '+arNum(di+1)+'</span> · '+day.dow+' '+day.date+
           '<span class="dp-total">'+fmt(day.total)+'</span>'+
           '<button type="button" class="dp-edit" data-pedit="'+di+'">'+(e.open?"تمام":"عدّل")+'</button></p>';
      day.blocks.forEach(function (b, bi) {
        var key = di+":"+bi;
        var mins = (e.mins && e.mins[key] != null) ? e.mins[key] : b.mins;
        var name = b.k === "__rev" ? "مراجعة" : P[b.k].n;
        var title = b.k === "__rev" ? "راجع اللي خلصته في الأسبوع، أو حلّ أسئلة على الدروس اللي فاتت" : titleOf(b.k, b.i);
        if (e.open) {
          h += '<div class="dp-row" data-subj="'+(b.k==="__rev"?"":b.k)+'"><span class="dp-sub">'+esc(name)+'</span>' +
               '<input class="dp-in" type="number" min="0" max="240" step="5" value="'+mins+'" data-pin="'+key+'" inputmode="numeric">' +
               '<span class="dp-unit">دقيقة</span><span class="dp-lesson">'+esc(title)+'</span></div>';
        } else {
          h += '<div class="dp-row" data-subj="'+(b.k==="__rev"?"":b.k)+'"><span class="dp-sub">'+esc(name)+'</span><span class="dp-min">'+fmt(mins)+'</span>' +
               '<span class="dp-lesson">'+esc(title)+'</span></div>';
        }
      });
      h += '</div>';
    });
    box.innerHTML = h;

    if (sum) {
      var studyDays = LAST.inputs.days;
      var needDays = Math.ceil(LAST.totalMins / LAST.perDay);
      var needWeeks = Math.ceil(needDays / studyDays);
      var t = "اخترت " + arNum(LAST.totalLessons) + " درس، مجموعهم " + fmt(LAST.totalMins) + " بالساعات اللي كتبتها. " +
              "محتاجين " + arNum(needDays) + (needDays === 1 ? " يوم مذاكرة" : (needDays === 2 ? " يومين مذاكرة" : " أيام مذاكرة")) +
              "، يعني حوالي " + (needWeeks === 1 ? "أسبوع" : (needWeeks === 2 ? "أسبوعين" : arNum(needWeeks) + " أسابيع")) + " بأيام مذاكرتك. " +
              "الجدول تحت بيغطي أول ١٤ يوم بأسماء الدروس اللي اخترتها.";
      if (LAST.leftover > 0) t += " وفاضل " + arNum(LAST.leftover) + " درس مش داخلين في الـ١٤ يوم — يا تزوّد الساعات، يا تزوّد أيام المذاكرة، يا تقلل الدروس.";
      sum.textContent = t;
    }
  }

  function savePin(inp) {
    if (!inp) return;
    var key = inp.getAttribute("data-pin"), di = key.split(":")[0];
    var raw = parseInt(inp.value, 10);
    if (isNaN(raw)) return;
    var v = Math.max(0, Math.min(240, raw));
    var ed = loadEdits(); ed[di] = ed[di] || { mins: {} }; ed[di].mins = ed[di].mins || {};
    ed[di].mins[key] = v; saveEdits(ed);
    refreshDayTotal(di);
  }
  function flushPins() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-pin]"), function (i) { savePin(i); });
  }
  function refreshDayTotal(di) {
    var card = document.querySelectorAll("#plan-days .dp-day")[parseInt(di, 10)];
    if (!card) return;
    var total = 0;
    Array.prototype.forEach.call(card.querySelectorAll("[data-pin]"), function (i) {
      var v = parseInt(i.value, 10); if (!isNaN(v)) total += Math.max(0, Math.min(240, v));
    });
    var el = card.querySelector(".dp-total");
    if (el) el.textContent = fmt(total);
  }

  function showResult(on) {
    var setup = byId("plan-setup"), res = byId("plan-result");
    if (setup) setup.hidden = on;
    if (res) res.hidden = !on;
  }

  var host = byId("view-plan");
  if (host) {
    host.addEventListener("change", function (ev) {
      var cb = ev.target.closest("[data-lesson]");
      if (cb) {
        var parts = cb.getAttribute("data-lesson").split(":"), k = parts[0], i = parseInt(parts[1], 10);
        var pick = loadPick(), got = pick[k] || [];
        if (cb.checked) { if (got.indexOf(i) < 0) got.push(i); }
        else { got = got.filter(function (x) { return x !== i; }); }
        pick[k] = got; savePick(pick); updateCounts();
        return;
      }
      var inp = ev.target.closest("[data-pin]");
      if (inp) { savePin(inp); return; }
    });

    host.addEventListener("input", function (ev) {
      var inp = ev.target.closest("[data-pin]");
      if (inp) savePin(inp);
    });

    host.addEventListener("click", function (ev) {
      var all = ev.target.closest("[data-all]");
      if (all) {
        var k = all.getAttribute("data-all"), subj = subjectOf(k), pick = loadPick();
        var got = pick[k] || [], full = subj ? subj.lessons.length : 0;
        pick[k] = (got.length === full) ? [] : subj.lessons.map(function (_, i) { return i; });
        savePick(pick);
        Array.prototype.forEach.call(host.querySelectorAll('[data-lesson^="'+k+':"]'), function (cb) {
          cb.checked = pick[k].indexOf(parseInt(cb.getAttribute("data-lesson").split(":")[1], 10)) >= 0;
        });
        updateCounts();
        return;
      }
      var edBtn = ev.target.closest("[data-pedit]");
      if (edBtn) {
        flushPins();
        var di = edBtn.getAttribute("data-pedit"), store = loadEdits();
        store[di] = store[di] || {}; store[di].open = !store[di].open;
        if (store[di].open) store[di].mins = store[di].mins || {};
        saveEdits(store); renderResult();
        return;
      }
      if (ev.target.closest("#plan-make")) {
        saveInputs(readInputs());
        if (build()) { showResult(true); renderResult(); window.scrollTo(0, 0); }
        return;
      }
      if (ev.target.closest("#plan-back")) { showResult(false); renderList(); updateCounts(); window.scrollTo(0, 0); return; }
      if (ev.target.closest("#plan-reset")) {
        try { localStorage.removeItem(KP); localStorage.removeItem(KE); } catch (e) {}
        showResult(false); renderList(); updateCounts(); window.scrollTo(0, 0);
        return;
      }
    });

    document.addEventListener("mk:view", function (e) {
      if (e.detail !== "plan") return;
      var inp = loadInputs();
      if (inp) {
        if (byId("pn-hours")) byId("pn-hours").value = inp.hours;
        if (byId("pn-days")) byId("pn-days").value = inp.days;
        if (byId("pn-weeks")) byId("pn-weeks").value = inp.weeks;
      }
      renderList();
      setTimeout(updateCounts, 300);
    });
  }
})();
