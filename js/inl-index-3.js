/* مخطّط لمّ المتراكم: كل الحساب على جهاز الطالب، مفيش أي إرسال */
(function () {
  var SUBJ = {
    ar:   { name: "عربي",     mins: 40 },
    hist: { name: "تاريخ",    mins: 35 },
    en:   { name: "إنجليزي",  mins: 30 },
    phy:  { name: "فيزياء",   mins: 45 },
    math: { name: "رياضيات",  mins: 50 },
    prog: { name: "برمجة",    mins: 40 },
    psych:{ name: "علم نفس",  mins: 35 },
    acc:  { name: "محاسبة",   mins: 40 },
    chem: { name: "كيمياء", mins: 45 },
    fin:  { name: "ثقافة مالية", mins: 30 },
    mgmt: { name: "إدارة أعمال", mins: 40 },
    it2:  { name: "إيطالي", mins: 35 },
    de2:  { name: "ألماني", mins: 35 },
    fr2:  { name: "فرنساوي", mins: 35 }
  };
  var ELECTIVES = {
    med:  [{ k: "phy", n: "فيزياء" }, { k: "math", n: "رياضيات" }],
    eng:  [{ k: "chem", n: "كيمياء" }, { k: "prog", n: "برمجة وذكاء اصطناعي" }],
    arts: [{ k: "psych", n: "علم نفس" }, { k: "it2", n: "إيطالي" }, { k: "de2", n: "ألماني" }, { k: "fr2", n: "فرنساوي" }],
    biz:  [{ k: "acc", n: "محاسبة" }, { k: "mgmt", n: "إدارة أعمال" }]
  };
  var REVIEW = 1.25;      /* ٢٥٪ زيادة وقت للمراجعة المتباعدة */
  var REVIEW_SHARE = 0.2; /* ٢٠٪ من وقت الأسبوع للمراجعة */
  var KEY = "merakmeen-planner";

  function byId(id) { return document.getElementById(id); }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function fmt(mins) {
    var h = Math.floor(mins / 60), m = Math.round(mins % 60);
    if (h && m) return arNum(h) + " س " + arNum(m) + " د";
    if (h) return arNum(h) + " ساعة";
    return arNum(m) + " دقيقة";
  }
  function weeksWord(n) { return n === 1 ? "أسبوع" : (n === 2 ? "أسبوعين" : (n <= 10 ? "أسابيع" : "أسبوع")); }
  function lessonsWord(n) { return n === 1 ? "درس" : (n === 2 ? "درسين" : (n <= 10 ? "دروس" : "درس")); }
  function hoursWord(n) { return n === 1 ? "ساعة" : (n === 2 ? "ساعتين" : (n <= 10 ? "ساعات" : "ساعة")); }
  function track() { return byId("pl-track").value; }
  function elective() { return byId("pl-elective").value; }

  function fillElectives() {
    var sel = byId("pl-elective"), list = ELECTIVES[track()] || [];
    sel.innerHTML = "";
    for (var i = 0; i < list.length; i++) {
      var o = document.createElement("option");
      o.value = list[i].k; o.textContent = list[i].n;
      sel.appendChild(o);
    }
  }
  function subjectKeys() { return ["ar", "hist", "en", "fin", elective()]; }

  /* لما المسار يتغيّر، جدولي يعيد بناء مواده على طول */
  document.addEventListener("mk:choice", function () {
    try { fillSubjects(); } catch (e) {}
  });

  function fillSubjects() {
    var box = byId("pl-subjects");
    box.innerHTML = "";
    var keys = subjectKeys();
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var lab = document.createElement("label");
      lab.className = "pf pf-num";
      var sp = document.createElement("span");
      sp.textContent = SUBJ[k].name;
      var inp = document.createElement("input");
      inp.type = "number"; inp.min = "0"; inp.max = "60"; inp.step = "1";
      inp.value = "0"; inp.id = "pl-n-" + k; inp.setAttribute("inputmode", "numeric");
      lab.appendChild(sp); lab.appendChild(inp);
      box.appendChild(lab);
    }
  }

  function readState() {
    var st = { track: track(), elective: elective(), hours: parseFloat(byId("pl-hours").value) || 0,
               days: parseInt(byId("pl-days").value, 10) || 0,
               weeksLeft: parseInt(byId("pl-weeks-left").value, 10) || 0, counts: {} };
    var keys = subjectKeys();
    for (var i = 0; i < keys.length; i++) {
      st.counts[keys[i]] = Math.max(0, parseInt(byId("pl-n-" + keys[i]).value, 10) || 0);
    }
    return st;
  }


  /* ---------- جدول يوم بيوم ---------- */
  var DAYS_AR = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
  var EDIT_KEY = "merakmeen-plan-edit";
  var LAST = null;

  function edits() { try { return JSON.parse(localStorage.getItem(EDIT_KEY) || "{}"); } catch (e) { return {}; } }
  function saveEdits(o) { try { localStorage.setItem(EDIT_KEY, JSON.stringify(o)); } catch (e) {} }
  function round5(n) { return Math.max(15, Math.round(n / 5) * 5); }

  function lessonTitles() {
    var C = window.MK_CONTENT || {};
    var out = {};
    (C.subjects || []).forEach(function (sub) {
      out[sub.key] = (sub.lessons || []).map(function (l) { return l.title; });
    });
    return out;
  }

  var MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  /* يوم البداية الحقيقي: النهارده، أو بكرة لو اليوم خلص (بعد ٩ بالليل) */
  function planStart() {
    var now = new Date();
    var st0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (now.getHours() >= 21) st0.setDate(st0.getDate() + 1);
    return st0;
  }
  function dayMeta(offset) {
    var s0 = planStart();
    var dt = new Date(s0.getFullYear(), s0.getMonth(), s0.getDate() + offset);
    return { dow: DAYS_AR[(dt.getDay() + 1) % 7], date: arNum(dt.getDate()) + " " + MONTHS_AR[dt.getMonth()] };
  }

  function makeDays(st) {
    var keys = subjectKeys().filter(function (k) { return (st.counts[k] || 0) > 0 && SUBJ[k]; });
    var perDay = Math.round(st.hours * 60);
    var studyDays = Math.min(7, Math.max(1, st.days || 6));
    var nDays = 14;
    /* أيام الراحة: الجمعة والسبت (أجازة مصر) في كل أسبوع، بعدد ٧ ناقص أيام المذاكرة */
    var restOff = {};
    (function () {
      var need = 7 - studyDays;
      if (need <= 0) return;
      for (var wk = 0; wk < Math.ceil(nDays / 7); wk++) {
        var base = wk * 7, picks = [];
        for (var o = 0; o < 7; o++) {
          if (dayMeta(base + o).dow === "الجمعة") picks.push(o);
        }
        for (var o2 = 0; o2 < 7; o2++) {
          if (dayMeta(base + o2).dow === "السبت" && picks.indexOf(o2) < 0) picks.push(o2);
        }
        for (var o3 = 6; o3 >= 0 && picks.length < need; o3--) { if (picks.indexOf(o3) < 0) picks.push(o3); }
        picks.slice(0, need).forEach(function (o4) { restOff[base + o4] = true; });
      }
      /* اليوم الأول لازم يبقى شغل، لو طلع أجازة ننقل الراحة ليوم تاني في نفس الأسبوع */
      if (restOff[0]) {
        delete restOff[0];
        for (var o5 = 6; o5 >= 1; o5--) { if (!restOff[o5]) { restOff[o5] = true; break; } }
      }
    })();
    if (!keys.length || perDay < 15) return null;

    keys.sort(function (a, b) {
      function w(k) { return k === st.elective ? 0 : (k === "ar" ? 1 : 2); }
      return w(a) - w(b);
    });

    var pointer = {}, days = [];
    keys.forEach(function (k) { pointer[k] = 0; });

    for (var d = 0; d < nDays; d++) {
      var meta = dayMeta(d);
      if (restOff[d]) {
        days.push({ dow: meta.dow, date: meta.date, rest: true, blocks: [], total: 0 });
        continue;
      }
      var active = keys.filter(function (k) { return pointer[k] < st.counts[k]; });
      if (!active.length) { keys.forEach(function (k) { pointer[k] = 0; }); active = keys.slice(); }

      /* ترتيب متغيّر كل يوم: اللي وراه أكتر دروس ياخد الأولوية، وبعدها بنلف */
      active.sort(function (a, b) { return (st.counts[b] - pointer[b]) - (st.counts[a] - pointer[a]); });
      var rot = d % active.length;
      active = active.slice(rot).concat(active.slice(0, rot));

      /* عدد المواد في اليوم: حوالي ٤٥ دقيقة لكل مادة، ومش أقل من ٢ لو اليوم ساعة أو أكتر */
      var slots = Math.max(1, Math.min(active.length, Math.round(perDay / 45)));
      if (perDay >= 60 && slots < 2 && active.length >= 2) slots = 2;
      var chosen = active.slice(0, slots);

      /* توزيع الدقايق: نصيب نسبي لعدد الدروس الباقية، بحد أدنى ٢٠ وأقصى ٥٠٪ من اليوم */
      var units = Math.floor(perDay / 5);
      var alloc = {}, rem = {};
      chosen.forEach(function (k) { alloc[k] = 0; rem[k] = st.counts[k] - pointer[k]; });
      var capUnits = Math.max(4, Math.floor(units * 0.4));
      var guard = 0;
      while (units > 0 && guard++ < 400) {
        var best = null, bestScore = -1;
        chosen.forEach(function (k) {
          if (alloc[k] / 5 >= capUnits) return;
          var sc = rem[k];
          if (sc > bestScore) { bestScore = sc; best = k; }
        });
        if (!best) break;
        alloc[best] += 5; units--;
      }
      if (units > 0) { /* لو الكل وصل الحد، الزيادة تتوزع بالتساوي */
        var i2 = 0;
        while (units > 0) { alloc[chosen[i2 % chosen.length]] += 5; units--; i2++; }
      }

      /* ضبط أخير: حد أدنى ٢٠ دقيقة للمادة، والمجموع لازم يساوي وقت اليوم بالظبط */
      chosen.forEach(function (k) { if (alloc[k] < 20) alloc[k] = 20; });
      var sum = 0;
      chosen.forEach(function (k) { sum += alloc[k]; });
      var guard2 = 0;
      while (sum > perDay && guard2++ < 200) {
        var big = chosen.slice().sort(function (a, b) { return alloc[b] - alloc[a]; })[0];
        if (alloc[big] <= 20) break;
        alloc[big] -= 5; sum -= 5;
      }
      while (sum < perDay) {
        var small = chosen.slice().sort(function (a, b) { return alloc[a] - alloc[b]; })[0];
        alloc[small] += 5; sum += 5;
      }

      var blocks = [];
      chosen.forEach(function (k) {
        var mins = alloc[k];
        var left = st.counts[k] - pointer[k];
        var take = Math.max(1, Math.min(left, Math.round(mins / SUBJ[k].mins)));
        blocks.push({ k: k, mins: mins, from: pointer[k], n: take });
        pointer[k] += take;
      });
      blocks.sort(function (a, b) { return b.mins - a.mins; });
      days.push({ dow: meta.dow, date: meta.date, blocks: blocks, total: perDay });
    }
    return days;
  }

  function renderDays(st) {
    var box = byId("pl-days-out"), wrap = byId("pl-dayplan");
    if (!box || !wrap) return;
    var days = makeDays(st);
    LAST = days;
    if (!days) {
      wrap.hidden = true; return;
    }
    var titles = lessonTitles();
    if (!window.MK_CONTENT && !window.__lqContentLoading) {
      window.__lqContentLoading = true;
      if (window.MKNeedContent) {
        window.MKNeedContent(function () { try { renderDays(readState()); } catch (e) {} });
      } else {
        var sc = document.createElement("script");
        sc.src = "content-idx.js?v=" + (window.BUILD || Date.now());
        sc.onload = function () { try { renderDays(readState()); } catch (e) {} };
        document.body.appendChild(sc);
      }
    }
    var ed = edits();
    var h = "";
    days.forEach(function (day, di) {
      var e = ed[di] || {};
      if (day.rest) {
        h += '<div class="dp-day dp-rest"><p class="dp-head"><span class="dp-num">يوم ' + arNum(di + 1) + "</span> · " + day.dow + " " + day.date +
             '<span class="dp-total">راحة</span></p>' +
             '<p class="dp-restnote">يوم راحة، أو تعويض يوم ضاع. لو عايز تشتغل فيه، زوّد «أيام المذاكرة في الأسبوع» فوق.</p></div>';
        return;
      }
      h += '<div class="dp-day"><p class="dp-head"><span class="dp-num">يوم ' + arNum(di + 1) + "</span> · " + day.dow + " " + day.date +
           '<span class="dp-total">' + fmt(day.total) + "</span>" +
           '<button type="button" class="dp-edit" data-dp-edit="' + di + '">' + (e.open ? "تمام" : "عدّل") + "</button></p>";
      day.blocks.forEach(function (b, bi) {
        var mins = (e.mins && e.mins[b.k] != null) ? e.mins[b.k] : b.mins;
        var t = (titles[b.k] || [])[b.from];
        var lessonLabel = "درس " + arNum(b.from + 1) + (t ? ": " + t : "");
        if (e.open) {
          h += '<div class="dp-row" data-subj="' + b.k + '"><span class="dp-sub">' + SUBJ[b.k].name + "</span>" +
               '<input class="dp-in" type="number" min="0" max="240" step="5" value="' + mins + '" data-dp-in="' + di + ':' + b.k + '" inputmode="numeric">' +
               '<span class="dp-unit">دقيقة</span></div>';
        } else {
          h += '<div class="dp-row" data-subj="' + b.k + '"><span class="dp-sub">' + SUBJ[b.k].name + '</span><span class="dp-min">' + fmt(mins) + "</span>" +
               '<span class="dp-lesson">' + lessonLabel + "</span></div>";
        }
      });
      h += "</div>";
    });
    box.innerHTML = h;
    wrap.hidden = false;
  }

  (function bindDayPlan() {
    var wrap = byId("pl-dayplan");
    if (!wrap) return;
    wrap.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-dp-edit]");
      if (!b) return;
      var di = parseInt(b.getAttribute("data-dp-edit"), 10);
      var ed = edits();
      ed[di] = ed[di] || {};
      ed[di].open = !ed[di].open;
      if (ed[di].open) { ed[di].mins = ed[di].mins || {}; }
      saveEdits(ed);
      renderDays(readState());
    });
    wrap.addEventListener("change", function (ev) {
      var inp = ev.target.closest("[data-dp-in]");
      if (!inp) return;
      var parts = inp.getAttribute("data-dp-in").split(":");
      var di = parseInt(parts[0], 10), k = parts[1];
      var v = Math.max(0, Math.min(240, parseInt(inp.value, 10) || 0));
      var ed = edits();
      ed[di] = ed[di] || { mins: {} };
      ed[di].mins = ed[di].mins || {};
      ed[di].mins[k] = v;
      saveEdits(ed);
    });
  })();

  function build() {
    var st = readState();
    var out = byId("pl-out");
    var keys = subjectKeys();
    var totalMins = 0, totalLessons = 0, i, j;
    for (i = 0; i < keys.length; i++) {
      var k = keys[i];
      totalMins += st.counts[k] * SUBJ[k].mins * REVIEW;
      totalLessons += st.counts[k];
    }
    var availWeek = st.hours * 60 * st.days;

    if (!st.hours || !st.days) {
      out.innerHTML = '<p class="plan-warn">اكتب الساعات الفاضية عندك في اليوم وكام يوم بتذاكر، عشان الحساب يبقى حقيقي.</p>';
      out.hidden = false; return;
    }
    if (totalLessons === 0) {
      out.innerHTML = '<p class="plan-ok">مفيش متأخرات مسجّلة. لو دي أول مرة، ابدأ بدرس واحد من المادة اللي المدرسة فيها دلوقتي.</p>';
      out.hidden = false; return;
    }

    renderDays(st);
    var weeks = Math.ceil(totalMins / availWeek);
    var need4 = totalMins / (4 * st.days * 60);

    /* الأولوية: التخصصية وعربي في الصف الثقيل، وتاريخ وإنجليزي جرعة صغيرة كل أسبوع */
    function mkQueue(keys) {
      var q = [];
      for (var a = 0; a < keys.length; a++) {
        var kk = keys[a];
        if (!SUBJ[kk]) continue;
        for (var b = 0; b < st.counts[kk]; b++) q.push({ k: kk, mins: SUBJ[kk].mins * REVIEW });
      }
      return q;
    }
    var heavy = mkQueue([st.elective, "ar"]);
    var light = [];
    var maxLight = Math.max(st.counts.hist || 0, st.counts.en || 0);
    for (var t = 0; t < maxLight; t++) {
      if (t < (st.counts.hist || 0)) light.push({ k: "hist", mins: SUBJ.hist.mins * REVIEW });
      if (t < (st.counts.en || 0)) light.push({ k: "en", mins: SUBJ.en.mins * REVIEW });
    }

    var cap = availWeek * (1 - REVIEW_SHARE);
    var rows = [], hi = 0, li = 0;
    while (hi < heavy.length || li < light.length) {
      var row = { n: rows.length + 1, per: {}, mins: 0 };
      if (li < light.length && row.mins + light[li].mins <= cap) {
        var l1 = light[li++];
        row.per[l1.k] = (row.per[l1.k] || 0) + 1;
        row.mins += l1.mins;
      }
      while (hi < heavy.length && row.mins + heavy[hi].mins <= cap) {
        var it = heavy[hi++];
        row.per[it.k] = (row.per[it.k] || 0) + 1;
        row.mins += it.mins;
      }
      while (hi >= heavy.length && li < light.length && row.mins + light[li].mins <= cap) {
        var l2 = light[li++];
        row.per[l2.k] = (row.per[l2.k] || 0) + 1;
        row.mins += l2.mins;
      }
      if (row.mins === 0) {
        var one = (hi < heavy.length) ? heavy[hi++] : light[li++];
        row.per[one.k] = (row.per[one.k] || 0) + 1;
        row.mins = one.mins;
      }
      rows.push(row);
    }

    weeks = rows.length; /* الأسابيع الحقيقية = عدد صفوف الجدول */
    var html = "";
    var left = st.weeksLeft;
    var fits = left > 0 && weeks <= left;
    var tone = fits ? (weeks <= Math.max(2, left / 2) ? "plan-ok" : "plan-mid") : "plan-warn";
    html += '<div class="plan-verdict ' + tone + '">';
    if (fits) {
      html += "<b>ينفع تلحق: محتاج " + arNum(weeks) + " " + weeksWord(weeks) + " وفاضل لك " + arNum(left) + " " + weeksWord(left) + ".</b> ";
      if (weeks <= Math.max(2, left / 2)) {
        html += "فيه مساحة كفاية، والمشكلة مش الوقت — المشكلة إنك تلتزم بالترتيب ده.";
      } else {
        html += "الهامش ضيّق، فأي أسبوع يضيع هتكون محتاج تعوّضه. ";
      }
    } else if (left > 0) {
      html += "<b>بصراحة: بالساعات دي مش هتلحق.</b> محتاج " + arNum(weeks) + " " + weeksWord(weeks) + "، وفاضل لك " + arNum(left) + " " + weeksWord(left) + " على الامتحان. ";
      html += "الوقت المطلوب " + fmt(totalMins) + "، والمتاح لك " + fmt(availWeek) + " في الأسبوع. ";
      html += "قدامك تلات اختيارات حقيقية: ";
      html += "١) تزوّد الساعات لـ " + arNum(Math.ceil((totalMins / (left * st.days * 60)) * 10) / 10) + " ساعة في اليوم عشان تلحق في " + arNum(left) + " " + weeksWord(left) + ". ";
      html += "٢) تقصر على المادة التخصصية والمادة اللي المدرسة فيها، وتقبل إن الباقي مؤجل. ";
      html += "٣) تنقص عدد الدروس اللي بتحاول تخلصها (تحت)، لأن نص المنهج متقفل أحسن من كل المنهج واقف. ";
      html += "الجدول اللي تحت معمول على أساس إنك تخلص الكل — لو مش هتلحق، عدّل الأرقام فوق وشوف الفرق.";
    } else {
      html += "<b>حدّد فاضل كام أسبوع على الامتحان</b> عشان أعرف أقولك تلحق ولا لأ. ";
      html += "محتاج " + arNum(weeks) + " " + weeksWord(weeks) + " بالساعات الحالية.";
    }
    html += "</div>";

    html += '<p class="plan-line">المتأخر: <b>' + arNum(totalLessons) + " " + lessonsWord(totalLessons) + "</b> = <b>" + fmt(totalMins) + "</b> شاملة المراجعة. المتاح لك: <b>" + fmt(availWeek) + "</b> في الأسبوع.";
    if (left > 0 && weeks > left) {
      html += " وعشان تلحق في " + arNum(left) + " " + weeksWord(left) + " محتاج <b>" + arNum(Math.ceil((totalMins / (left * st.days * 60)) * 10) / 10) + " ساعة</b> في اليوم.";
    } else if (left > 0) {
      html += " وفيه وقت زيادة تقدر تصرفه على المراجعة مش على دروس جديدة.";
    }
    html += "</p>";

    html += '<div class="table-wrap"><table class="week-table catchup-table"><thead><tr><th scope="col">الأسبوع</th>';
    for (i = 0; i < keys.length; i++) html += '<th scope="col">' + SUBJ[keys[i]].name + "</th>";
    html += '<th scope="col">وقت الشغل</th><th scope="col">المراجعة</th></tr></thead><tbody>';
    for (i = 0; i < rows.length; i++) {
      var r = rows[i];
      html += '<tr><td data-label="الأسبوع">' + arNum(r.n) + "</td>";
      for (j = 0; j < keys.length; j++) {
        var c = r.per[keys[j]] || 0;
        html += '<td data-label="' + SUBJ[keys[j]].name + '">' + (c ? arNum(c) + " " + lessonsWord(c) : "—") + "</td>";
      }
      html += '<td data-label="وقت الشغل">' + fmt(r.mins) + "</td>";
      html += '<td data-label="المراجعة">' + fmt(availWeek - r.mins > 0 ? availWeek - r.mins : 0) + "</td></tr>";
    }
    html += "</tbody></table></div>";

    html += '<p class="plan-note">الترتيب: المادة التخصصية وعربي في الصف الثقيل، ومعاهم درس واحد من تاريخ أو إنجليزي كل أسبوع عشان مايفلتوش. والمراجعة محجوزة ' + arNum(Math.round(REVIEW_SHARE * 100)) + "٪ من وقت الأسبوع، بتتوزع على ٣ أيام و١٠ أيام و٣ أسابيع. ";
    html += "لو الأسبوع طلع فيه وقت مراجعة كبير، معناها إنك مش متأخر أوي — استخدمه في تدريبات مش في قراءة تانية.</p>";
    html += '<p class="plan-note">الأرقام دي تقدير (كل درس من ' + arNum(30) + " لـ" + arNum(50) + " دقيقة حسب المادة، +٢٥٪ مراجعة). عدّلها على سرعتك، والجدول هيتغير معاك.</p>";

    out.innerHTML = html;
    out.hidden = false;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }

  function restore() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) {}
    if (!raw) return;
    try {
      var st = JSON.parse(raw);
      if (st.track) byId("pl-track").value = st.track;
      fillElectives();
      if (st.elective) byId("pl-elective").value = st.elective;
      fillSubjects();
      if (st.hours) byId("pl-hours").value = st.hours;
      if (st.days) byId("pl-days").value = st.days;
      if (st.weeksLeft) byId("pl-weeks-left").value = st.weeksLeft;
      var keys = subjectKeys();
      for (var i = 0; i < keys.length; i++) {
        var el = byId("pl-n-" + keys[i]);
        if (el && st.counts && st.counts[keys[i]]) el.value = st.counts[keys[i]];
      }
    } catch (e) {}
  }

  var go = byId("pl-go");
  if (go) go.onclick = function (e) { if (e && e.preventDefault) e.preventDefault(); build(); };
  var tr = byId("pl-track");
  if (tr) tr.onchange = function () { fillElectives(); fillSubjects(); };
  fillElectives();
  fillSubjects();
  restore();
})();
