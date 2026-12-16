(function () {
  "use strict";
  var C = null;
  var SUBJECTS = [];
  var byKey = {};
  function syncContent() {
    C = window.MK_CONTENT || null;
    SUBJECTS = (C && C.subjects) || [];
    byKey = {};
    SUBJECTS.forEach(function (s) { byKey[s.key] = s; });
  }
  var PART = {};
  var VERSION = (window.BUILD || "v1");
  function loadJSON(url, cb, fail) {
    var done = false;
    function ok(d) { if (done) return; done = true; cb(d); }
    function no() { if (done) return; done = true; if (fail) fail(); }
    try {
      var x = new XMLHttpRequest();
      x.open("GET", url, true);
      x.onload = function () {
        if (x.status >= 200 && x.status < 300) {
          var d = null;
          try { d = JSON.parse(x.responseText); } catch (e) { d = null; }
          if (d) { ok(d); return; }
        }
        no();
      };
      x.onerror = no;
      x.ontimeout = no;
      x.send();
    } catch (e) { no(); }
  }
  function applyIndex(idx) {
    var M = window.MK_CONTENT || (window.MK_CONTENT = {});
    M.notice = idx.notice || null;
    M.levels = idx.levels || {};
    M.badges = idx.badges || [];
    M.essay = M.essay || {};
    M.quiz = M.quiz || {};
    M.lessonQuiz = M.lessonQuiz || {};
    M.essayByLesson = M.essayByLesson || {};
    M.subjects = idx.subjects || [];
    syncContent();
  }
  function loadFull(cb) {
    var sc = document.createElement("script");
    sc.src = "content-idx.js?v=" + (window.BUILD || Date.now());
    sc.async = true;
    sc.onload = function () { window.__mkFull = true; syncContent(); cb(); };
    sc.onerror = function () { cb(); };
    document.head.appendChild(sc);
  }
  function needContent(cb) {
    if (window.MK_CONTENT && window.MK_CONTENT.subjects && window.MK_CONTENT.subjects.length) { syncContent(); cb(); return; }
    window.__mkQ = window.__mkQ || [];
    window.__mkQ.push(cb);
    if (window.__mkLoading) return;
    window.__mkLoading = true;
    function flush() {
      var q = window.__mkQ || [];
      window.__mkQ = [];
      window.__mkLoading = false;
      q.forEach(function (f) { try { f(); } catch (e) {} });
      document.dispatchEvent(new CustomEvent("mk:content"));
    }
    /* الفهرس الخفيف الأول (c/idx.json): بيانات المواد والدروس بدون نصوص النقاط.
       لو مش موجود، بنرجع لـcontent.js كامل زي الأول. */
    loadJSON("c/idx.json?v=" + VERSION, function (d) {
      applyIndex(d);
      flush();
    }, function () { loadFull(flush); });
  }
  function needSubject(key, cb) {
    if (!key) { cb(); return; }
    if (PART[key]) { cb(); return; }
    needContent(function () {
      if (PART[key]) { cb(); return; }
      if (window.__mkFull) { PART[key] = true; cb(); return; }
      loadJSON("c/" + key + ".json?v=" + VERSION, function (d) {
        PART[key] = true;
        var M = window.MK_CONTENT || (window.MK_CONTENT = {});
        if (d && d.subject) {
          var list = M.subjects || [];
          var hit = false;
          for (var i = 0; i < list.length; i++) { if (list[i] && list[i].key === key) { list[i] = d.subject; hit = true; } }
          if (!hit) list.push(d.subject);
          M.subjects = list;
        }
        if (d && d.quiz) { M.quiz = M.quiz || {}; M.quiz[key] = d.quiz; }
        if (d && d.lessonQuiz) { M.lessonQuiz = M.lessonQuiz || {}; M.lessonQuiz[key] = d.lessonQuiz; }
        if (d && d.essayByLesson) {
          M.essayByLesson = M.essayByLesson || {};
          M.essayByLesson[key] = d.essayByLesson;
          if (!d.essay) {
            var flat = [];
            Object.keys(d.essayByLesson).sort(function (a, b) { return (+a) - (+b); }).forEach(function (li) {
              (d.essayByLesson[li] || []).forEach(function (e) { flat.push(e); });
            });
            M.essay = M.essay || {};
            M.essay[key] = flat;
          }
        }
        if (d && d.essay) { M.essay = M.essay || {}; M.essay[key] = d.essay; }
        syncContent();
        cb();
      }, function () { PART[key] = true; cb(); });
    });
  }
  function fillContactLessons() {
    var sel = document.getElementById("contact-lesson");
    if (!sel) return;
    if (sel.getAttribute("data-filled") === "1") return;
    if (!C || !C.subjects || !C.subjects.length) { needContent(function () { fillContactLessons(); }); return; }
    var h = '<option value="">اختار المادة والدرس</option>';
    ownList().forEach(function (s) {
      if (!s.lessons || !s.lessons.length) return;
      h += '<optgroup label="' + esc(s.name) + '">';
      if (!s) return;
    s.lessons.forEach(function (L, i) {
        var v = s.name + " — الدرس " + (i + 1) + ": " + L.title;
        h += '<option value="' + esc(v) + '">الدرس ' + ar(i + 1) + " — " + esc(L.title) + "</option>";
      });
      h += "</optgroup>";
    });
    sel.innerHTML = h;
    sel.setAttribute("data-filled", "1");
  }
  window.MKFillContact = fillContactLessons;
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-go="contact"]') : null;
    if (t) fillContactLessons();
  });
  document.addEventListener("mk:choice", function () {
    var sel = document.getElementById("contact-lesson");
    if (sel) sel.removeAttribute("data-filled");
  });
  document.addEventListener("mk:content", function () {
    try {
      if (document.body && document.body.dataset.view === "material") renderMaterial(matState.key);
    } catch (e) {}
  });
  window.MKNeedContent = needContent;
  window.MKNeedSubject = needSubject;
  var PKEY = "merakmeen-progress";
  var CKEY = "merakmeen-choice";
  var CORE_KEYS = ["ar", "hist", "en", "fin"];
  var ELECTIVE_SUBJECT = { physics: "phy", math: "math", chem: "chem", prog: "prog", psych: "psych", lang2: null, acc: "acc", mgmt: "mgmt", it2: "it2", de2: "de2", fr2: "fr2" };
  var ELECTIVE_NAME = {
    physics: "فيزياء", math: "رياضيات", chem: "كيمياء", prog: "برمجة وذكاء اصطناعي",
    psych: "علم نفس", lang2: "لغة أجنبية ثانية", acc: "محاسبة", mgmt: "إدارة أعمال", it2: "إيطالي", de2: "ألماني", fr2: "فرنساوي"
  };
  var AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; }); }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function load() {
    var base = { points: 0, correct: {}, wrong: {}, done: {}, streak: { last: null, count: 0 }, invites: 0, code: null };
    try {
      var raw = localStorage.getItem(PKEY);
      if (!raw) return base;
      var v = JSON.parse(raw);
      if (!v || typeof v !== "object") return base;
      base.points = typeof v.points === "number" ? v.points : 0;
      base.correct = v.correct || {};
      base.wrong = v.wrong || {};
      base.done = v.done || {};
      base.streak = v.streak || base.streak;
      base.invites = typeof v.invites === "number" ? v.invites : 0;
      base.code = v.code || null;
    } catch (e) {}
    return base;
  }
  var S = load();
  function save() { try { localStorage.setItem(PKEY, JSON.stringify(S)); } catch (e) {} }
  var SUBJ2ELEC = { phy: "physics", math: "math", chem: "chem", prog: "prog", psych: "psych",
                    acc: "acc", mgmt: "mgmt", it2: "it2", de2: "de2", fr2: "fr2" };
  function choice() {
    try {
      var raw = localStorage.getItem(CKEY);
      if (!raw) return null;
      var v = JSON.parse(raw);
      if (!v || !v.track) return null;
      if (v.elective && ELECTIVE_SUBJECT[v.elective] === undefined && SUBJ2ELEC[v.elective]) {
        v.elective = SUBJ2ELEC[v.elective];
      }
      return v;
    } catch (e) {}
    return null;
  }
  function activeKeys() {
    var ch = choice();
    if (!ch) return SUBJECTS.map(function (s) { return s.key; });
    var keys = CORE_KEYS.slice();
    var ek = ELECTIVE_SUBJECT[ch.elective];
    if (ek && byKey[ek] && keys.indexOf(ek) === -1) keys.push(ek);
    return keys;
  }
  function electiveGap() {
    var ch = choice();
    if (!ch) return null;
    if (!SUBJECTS.length) return null;
    var ek = ELECTIVE_SUBJECT[ch.elective];
    if (ek && byKey[ek]) return null;
    return ELECTIVE_NAME[ch.elective] || null;
  }
  function activeSubjects() {
    var keys = activeKeys();
    var out = SUBJECTS.filter(function (s) { return keys.indexOf(s.key) !== -1; });
    var gap = electiveGap();
    if (gap) {
      out = out.concat([{ key: "__gap", name: gap, gapOnly: true, lessons: [], chapter: [], note: "" }]);
    }
    return out;
  }
  function ownList() {
    if (!choice()) {
      return SUBJECTS.filter(function (s) { return CORE_KEYS.indexOf(s.key) !== -1; });
    }
    return activeSubjects();
  }
  function pickSubjects() {
    var own = activeKeys();
    var have = SUBJECTS.slice();
    var gap = activeSubjects().filter(function (s) { return s.gapOnly; });
    have = have.slice().sort(function (a, b) {
      var ia = own.indexOf(a.key), ib = own.indexOf(b.key);
      if (ia === -1) ia = 99;
      if (ib === -1) ib = 99;
      return ia - ib;
    });
    return have.concat(gap);
  }
  function correctCount() { return Object.keys(S.correct).length; }
  function wrongKeys(subjectKey) {
    return Object.keys(S.wrong)
      .filter(function (k) { return !subjectKey || k.indexOf(subjectKey + ":") === 0; })
      .sort(function (a, b) { return (S.wrong[a].at || 0) - (S.wrong[b].at || 0); });
  }
  function lessonWrongKeys(subjectKey) {
    return wrongKeys(subjectKey).filter(function (k) { return k.split(":").length === 3; });
  }
  function lessonQuestion(k) {
    var p = k.split(":");
    var arr = (C.lessonQuiz && C.lessonQuiz[p[0]] && C.lessonQuiz[p[0]][p[1]]) || [];
    return arr[+p[2]] || null;
  }
  function plainWrongKeys(subjectKey) {
    return wrongKeys(subjectKey).filter(function (k) { return k.split(":").length === 2; });
  }
  function level() {
    if (!C || !C.levels) return { now: { name: "مبتدئ" } };
    var out = C.levels[0];
    C.levels.forEach(function (l) { if (S.points >= l.min) out = l; });
    return { now: out };
  }
  function badges() {
    var has = [];
    if (correctCount() >= 1) has.push("first");
    if (correctCount() >= 10) has.push("ten");
    if (Object.keys(S.done).length >= 4) has.push("reader");
    if (S.streak.count >= 3) has.push("streak3");
    if (S.invites >= 3) has.push("inviter");
    var allPerfect = Object.keys(C.quiz).some(function (k) {
      return C.quiz[k].every(function (q, i) { return S.correct[k + ":" + i]; });
    });
    if (allPerfect) has.push("perfect");
    return has;
  }
  function addPoints(n, why) {
    S.points += n; save(); renderHud();
    toast("+" + ar(n) + " نقطة" + (why ? " — " + why : ""));
  }
  function nextLevel() {
    if (!C || !C.levels) return null;
    for (var i = 0; i < C.levels.length; i++) { if (S.points < C.levels[i].min) return C.levels[i]; }
    return null;
  }
  window.MKAnswerResult = function (subj, lesson, qi, ok) {
    var id = subj + ":L" + lesson + ":" + qi;
    if (S.correct[id] || S.wrong[id]) return false;
    if (ok) { S.correct[id] = { at: Date.now() }; addPoints(2, "إجابة صح"); }
    else { S.wrong[id] = { at: Date.now() }; save(); renderHud(); }
    return true;
  };
  window.MKLevelInfo = function () {
    var lv = level(), nx = nextLevel();
    return { name: lv.now.name, note: lv.now.note || "", points: S.points, next: nx ? { name: nx.name, min: nx.min } : null };
  };
  function touchStreak() {
    var t = today();
    if (S.streak.last === t) return false;
    var d = new Date();
    var y = new Date(d.getTime() - 86400000);
    var yst = y.getFullYear() + "-" + (y.getMonth() + 1) + "-" + y.getDate();
    S.streak.count = S.streak.last === yst ? S.streak.count + 1 : 1;
    S.streak.last = t;
    save();
    return true;
  }
  var CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function makeCode() {
    var s = "MK-";
    for (var i = 0; i < 5; i++) s += CODE_CHARS.charAt(Math.floor(Math.random() * CODE_CHARS.length));
    return s;
  }
  if (!S.code) { S.code = makeCode(); save(); }
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "mk-toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2400);
  }
  function renderHud() {
    if (!C) return;
    var lv = level();
    setAll("[data-hud='points']", ar(S.points));
    setAll("[data-hud='streak']", ar(S.streak.count));
    var stN = S.streak.count || 0;
    var stLbl = stN === 1 ? "يوم ورا بعض" : (stN === 2 ? "يومين ورا بعض" : "أيام ورا بعض");
    Array.prototype.forEach.call(document.querySelectorAll("[data-hud='streak']"), function (el) {
      var lab = el.parentNode && el.parentNode.querySelector(".hud-label");
      if (lab) lab.textContent = stLbl;
    });
    setAll("[data-hud='badges']", ar(badges().length));
    setAll("[data-hud='level']", lv.now.name);
    var hl = document.getElementById("head-level");
    if (hl) { hl.textContent = "🏅 " + lv.now.name; hl.hidden = false; }
    setAll("[data-hud='wrong']", ar(wrongKeys().length));
    var chip = document.getElementById("head-streak");
    if (chip) {
      chip.textContent = "🔥 " + ar(S.streak.count);
      chip.hidden = false;
      chip.title = "أيام متتابعة بتفتح الموقع فيها";
    }
  }
  function setAll(sel, val) {
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) { el.textContent = val; });
  }
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  var MRE = /[A-Za-z0-9(√\-\u2212][A-Za-z0-9\s+\-\u2212×÷=^√πΔ°·²³⁴⁵⁶⁷⁸⁹⁰½¼¾.,:\/!|()\[\]{}]*[A-Za-z0-9)⁰¹²³⁴⁵⁶⁷⁸⁹]/g;
  function mx(str) {
    var t = String(str == null ? "" : str).replace(/[\u0660-\u0669]/g, function (d) {
      return String.fromCharCode(d.charCodeAt(0) - 0x0630);
    });
    if (!/[A-Za-z0-9]/.test(t)) return esc(t);
    var out = "", last = 0, m;
    MRE.lastIndex = 0;
    while ((m = MRE.exec(t)) !== null) {
      var seg = m[0];
      if (seg.trim().length < 2) continue;
      if (!/[=+\-\u2212×÷^√²³⁴⁵⁶⁷⁸⁹]/.test(seg) && !/[0-9\u0660-\u0669]/.test(seg)) continue;
      if (t.charAt(m.index + seg.length) === ".") seg += ".";
      out += esc(t.slice(last, m.index));
      var inner = esc(seg)
        .replace(/\^\(([^()]*)\)/g, "<sup>$1</sup>")
        .replace(/\^([A-Za-z0-9]+)/g, "<sup>$1</sup>");
      out += '<span class="mth" dir="ltr">' + inner + "</span>";
      last = m.index + seg.length;
    }
    out += esc(t.slice(last));
    return out;
  }
  var matState = { key: null };
  var EKEY = "merakmeen-edits";
  function edits() { try { return JSON.parse(localStorage.getItem(EKEY) || "{}"); } catch (e) { return {}; } }
  function saveEdit(id, text) { var e = edits(); if (text && text.trim()) e[id] = text; else delete e[id]; localStorage.setItem(EKEY, JSON.stringify(e)); }
  function editOn() { return localStorage.getItem("merakmeen-edit") === "1"; }
  function toggleEdit() {
    var on = !editOn();
    localStorage.setItem("merakmeen-edit", on ? "1" : "0");
    toast(on ? "وضع التعديل اتفتح. دوس على أي سطر وعدّله." : "وضع التعديل اتقفل.");
    renderMaterial();
  }
  function exportEdits() {
    var e = edits();
    var keys = Object.keys(e);
    var box = document.getElementById("edit-out");
    if (!box) return;
    if (!keys.length) { box.hidden = false; box.value = "مفيش تعديلات لسه."; return; }
    var payload = { v: 1, site: "merakmeen-baccalaureate-k7m2", edits: keys.map(function (k) { return { id: k, text: e[k] }; }) };
    box.hidden = false;
    box.value = JSON.stringify(payload);
    box.focus(); box.select();
    try { document.execCommand("copy"); toast("اتنسخ."); } catch (err) {}
  }
  function editBar() {
    if (!editOn()) return "";
    var n = Object.keys(edits()).length;
    return '<div class="edit-bar"><strong>وضع التعديل</strong>' +
      '<span>' + (n ? ar(n) + " تعديل محفوظ على الجهاز" : "لسه مفيش تعديلات") + '</span>' +
      '<button type="button" class="btn btn-small" data-edit-export="1">طلع التعديلات</button>' +
      '<button type="button" class="btn btn-small btn-ghost" data-edit-off="1">اقفل</button>' +
      '<textarea id="edit-out" class="edit-out" hidden rows="5" readonly></textarea></div>';
  }
  function lessonVideoCount(key, i) {
    var v = (window.MKParts && window.MKParts.videos) || {};
    var pre = key + ":" + i + ":";
    return Object.keys(v).filter(function (k) { return k.indexOf(pre) === 0; }).length;
  }
  function renderMaterial(key) {
    if (!SUBJECTS.length) {
      if (key) matState.key = key;
      var l0 = document.getElementById("mat-list");
      if (l0) {
        l0.setAttribute("data-subj", matState.key || "");
        l0.innerHTML = '<p class="mat-loading">بنحمّل الملخصات…</p>' +
          '<div class="skel-line w95"></div><div class="skel-line w85"></div><div class="skel-line w60"></div>';
      }
      var g0 = document.getElementById("mat-gap");
      if (g0) g0.hidden = true;
      needContent(function () { renderMaterial(matState.key); });
      return;
    }
    var own = ownList();
    var subs = own.slice();
    var hasOther = SUBJECTS.some(function (x) {
      return !x.gapOnly && !own.some(function (o) { return o.key === x.key; });
    });
    if (hasOther) subs = subs.concat([{ key: "__all", name: "كل المواد", allTab: true }]);
    if (key) matState.key = key;
    var validKey = function (k) {
      if (!k) return false;
      if (k === "__all") return hasOther;
      return SUBJECTS.some(function (x) { return x.key === k; }) ||
             own.some(function (x) { return x.key === k; });
    };
    if (!validKey(matState.key)) {
      var ch = choice() || {};
      var ek = ELECTIVE_SUBJECT[ch.elective];
      var pref = null;
      own.forEach(function (x) { if (ek && x.key === ek) pref = x.key; });
      if (!pref) own.forEach(function (x) { if (x.gapOnly) pref = x.key; });
      matState.key = pref || (own.length ? own[0].key : (SUBJECTS.length ? SUBJECTS[0].key : null));
    }
    if (matState.key && matState.key !== "__all" && matState.key !== "__gap" && !PART[matState.key]) {
      var tk = matState.key, nm = "";
      subs.forEach(function (x) { if (x.key === tk) nm = x.name; });
      var tb = document.getElementById("mat-tabs");
      if (tb) {
        Array.prototype.forEach.call(tb.querySelectorAll("[data-mat]"), function (b) {
          b.classList.toggle("is-on", b.getAttribute("data-mat") === tk);
        });
      }
      var lst = document.getElementById("mat-list");
      if (lst) {
        lst.setAttribute("data-subj", tk);
        lst.innerHTML = '<p class="mat-loading">بنحمّل ملخصات ' + esc(nm || "المادة") + '…</p>' +
          '<div class="skel-line w95"></div><div class="skel-line w85"></div>' +
          '<div class="skel-line w95"></div><div class="skel-line w60"></div>';
      }
      var hd2 = document.getElementById("mat-head");
      if (hd2) hd2.innerHTML = "";
      var ex2 = document.getElementById("mat-extra");
      if (ex2) ex2.innerHTML = "";
      needSubject(matState.key, function () { renderMaterial(matState.key); });
      return;
    }
    var s = null;
    subs.forEach(function (x) { if (x.key === matState.key) s = x; });
    if (!s) SUBJECTS.forEach(function (x) { if (x.key === matState.key) s = x; });
    var tabs = document.getElementById("mat-tabs");
    if (tabs) {
      tabs.innerHTML = "";
      subs.forEach(function (sub) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "mat-tab" + (sub.key === matState.key ? " is-on" : "") + (sub.allTab ? " mat-tab-all" : "");
        b.setAttribute("data-mat", sub.key);
        b.setAttribute("data-subj", sub.key);
        b.textContent = sub.name;
        tabs.appendChild(b);
      });
    }
    if (matState.key === "__all") {
      var extraAll = document.getElementById("mat-extra");
      if (extraAll) extraAll.innerHTML = "";
      var headA = document.getElementById("mat-head");
      if (headA) headA.innerHTML = '<p class="kicker">كل المواد</p><h2 class="section-title">كل مادة وملخصاتها</h2>' +
        '<p class="mat-book">اختار أي مادة من أي مسار — كل اللي عليها ملخصات على الموقع.</p>';
      var listAll = document.getElementById("mat-list");
      if (!listAll) return;
      listAll.setAttribute("data-subj", "");
      listAll.innerHTML = SUBJECTS.filter(function (x) { return !x.gapOnly; }).map(function (x) {
        return '<button type="button" class="mat-all-btn" data-mat="' + x.key + '"><b>' + esc(x.name) + '</b>' +
               '<span>' + ar((x.lessons || []).length) + ' درس</span></button>';
      }).join("");
      return;
    }
    var head = document.getElementById("mat-head");
    if (head) {
      head.innerHTML = s
        ? '<p class="kicker">' + esc(s.full) + "</p>" +
          '<h2 class="section-title">' + esc(s.unit) + "</h2>" +
          '<p class="mat-book">' + esc(s.book) + "</p>"
        : "";
    }
    window.__mkSubj = s || null;
    if (s && document.body.dataset.view === "material") {
      document.title = "ملخصات " + s.name + " لتانية بكالوريا — مراكمين بكالوريا";
      var _md = document.querySelector('meta[name="description"]');
      if (_md) _md.setAttribute("content", "ملخصات دروس " + s.name + " لتانية بكالوريا (الصف الثاني الثانوي) مكتوبة بكلامنا من " + (s.book || "كتب الوزارة") + "، بترتيب الكتاب ومع رقم صفحة كل درس.");
    }
    var gap = electiveGap();
    var gapEl = document.getElementById("mat-gap");
    if (gapEl) {
      gapEl.hidden = !gap || matState.key === "__gap";
      if (gap) {
        gapEl.innerHTML = "<strong>مادة تخصصك: " + esc(gap) + ".</strong> " +
          "الملخصات والأسئلة بتاعتها لسه مش جاهزة — مش هنألفها من دماغنا. لما نقرا الكتاب الرسمي بتاعها هنضيفها هنا.";
      }
    }
    var list = document.getElementById("mat-list");
    if (!list) return;
    list.innerHTML = "";
    if (!s) return;
    list.setAttribute("data-subj", s.gapOnly ? "" : s.key);
    var bar = document.getElementById("edit-host");
    if (bar) bar.innerHTML = editBar();
    if (s.gapOnly) {
      var extraEl = document.getElementById("mat-extra");
      if (extraEl) extraEl.innerHTML = "";
      list.innerHTML = '<article class="mat-card mat-gap-card"><div class="mat-top"><div>' +
        '<span class="mat-kind">مادة تخصصية</span><h3 class="mat-title">الملخصات لسه متعملتش</h3></div></div>' +
        '<p class="mat-gap-note">مادة «' + esc(s.name) + '» مادة تخصصية في مسارك، وملخصاتها لسه مش على الموقع. ' +
        'مش هنألفها من دماغنا: هنقرا كتاب الطالب الرسمي بتاعها ونكتبها منه، زي باقي المواد، ونحط تحت كل درس المصدر ورقم الصفحة ولينك الكتاب.</p>' +
        '<p class="mat-gap-note">لو عايزها بسرعة، كلّم مشرف المادة.</p></article>';
      return;
    }
    s.lessons.forEach(function (L, i) {
      var id = s.key + ":" + i;
      var done = !!S.done[id];
      var qn = (C.lessonQuiz && C.lessonQuiz[s.key] && (C.lessonQuiz[s.key][i] || []).length) || 0;
      var vn = lessonVideoCount(s.key, i);
      var a = document.createElement("a");
      a.className = "lesson-row" + (done ? " is-done" : "");
      a.href = "#/lesson/" + s.key + "/" + (i + 1);
      a.setAttribute("data-lesson", id);
      var marks = '<span class="lr-mark lr-on">\u0634\u0631\u062d</span>';
      marks += '<span class="lr-mark' + (vn ? " lr-on" : "") + '">' + (vn ? "\u0641\u064a\u062f\u064a\u0648" : "\u0641\u064a\u062f\u064a\u0648 \u0642\u0631\u064a\u0628") + '</span>';
      marks += '<span class="lr-mark' + (qn ? " lr-on" : "") + '">' + (qn ? "\u0623\u0633\u0626\u0644\u0629" : "\u0623\u0633\u0626\u0644\u0629 \u0642\u0631\u064a\u0628") + '</span>';
      a.innerHTML = '<span class="lr-num">' + ar(i + 1) + "</span>" +
        '<span class="lr-main"><span class="lr-title" dir="auto">' + mx(L.title) + "</span>" +
        '<span class="lr-kind">' + '<bdi>' + esc(L.kind) + '</bdi>' + " · ص " + esc(L.page) + "</span></span>" +
        '<span class="lr-marks">' + marks + '<span class="lr-go">›</span>';
      list.appendChild(a);
    });
    var extra = document.getElementById("mat-extra");
    if (extra) {
      var h = "";
      if (s.chapter && s.chapter.length) {
        h += '<div class="mat-next"><h4>باقي دروس الفصل (عناوين من فهرس الكتاب)</h4><ul>';
        s.chapter.forEach(function (t) { h += "<li>" + esc(t) + "</li>"; });
        h += "</ul></div>";
      }
      if (s.note) h += '<p class="mat-note">' + esc(s.note) + "</p>";
      extra.innerHTML = h;
    }
    renderHud();
  }
  var Q = { key: null, mode: "all", i: 0, roundCorrect: 0, answered: false };
  function quizKeys() {
    var subs = ownList().filter(function (s) { return !s.gapOnly; });
    return subs.map(function (s) { return s.key; });
  }
  function currentList() {
    var all = C.quiz[Q.key] || [];
    if (Q.mode === "exam") {
      return plainWrongKeys(Q.key).map(function (k) { return +k.split(":")[1]; })
        .filter(function (i) { return all[i]; })
        .map(function (i) { return i; });
    }
    return all.map(function (_, i) { return i; });
  }
  function isLatin(s) {
    var lat = (String(s).match(/[A-Za-z]/g) || []).length;
    var ara = (String(s).match(/[\u0600-\u06FF]/g) || []).length;
    return lat > ara;
  }
  function ltrCls(s) { return isLatin(s) ? " is-ltr" : ""; }
  function renderEssay(key) {
    var host = document.getElementById("essay-list");
    var blk = document.getElementById("essay-block");
    if (blk) blk.setAttribute("data-subj", key || "");
    if (!host) return;
    var list = (C.essay && C.essay[key]) || [];
    var cnt = document.getElementById("essay-count");
    if (cnt) cnt.textContent = list.length ? "(" + ar(list.length) + ")" : "";
    if (!list.length) {
      host.innerHTML = '<p class="essay-empty">مفيش أسئلة مقالية للمادة دي لحد دلوقتي.</p>';
      return;
    }
    host.innerHTML = list.map(function (e, i) {
      var body = (e.answer || []).map(function (a) { return '<li class="' + (isLatin(a) ? "is-ltr" : "") + '">' + mx(a) + "</li>"; }).join("");
      var own = (window.MKEssay && e.answer) ? window.MKEssay.box(key + ":f:" + i, e.answer) : "";
      return '<details class="essay-item"><summary><span class="essay-num">' + ar(i + 1) + "</span>" +
        '<span class="essay-q' + ltrCls(e.q) + '">' + mx(e.q) + "</span></summary>" +
        '<div class="essay-ans"><p class="essay-ans-head">الإجابة المتوقعة</p><ul>' + body + "</ul>" + own + "</div></details>";
    }).join("");
  }
  var LQ = { key: null, lesson: null, i: 0, picked: -1, right: 0, answered: 0 };
  function lqData(key) {
    return (C.lessonQuiz && C.lessonQuiz[key]) || null;
  }
  function renderLessonQuiz(key) {
    var chips = document.getElementById("lesson-quiz-chips");
    var box = document.getElementById("lesson-quiz-box");
    if (!chips || !box) return;
    var data = lqData(key);
    var subj = byKey[key];
    if (!data) {
      chips.innerHTML = "";
      box.innerHTML = '<p class="lq-empty">أسئلة الدروس لمادة ' + esc(subj ? subj.name : "") +
        " لسه بتتكتب، وهتظهر هنا درس درس أول ما تخلص.</p>";
      return;
    }
    if (LQ.key !== key) { LQ.key = key; LQ.lesson = null; LQ.i = 0; LQ.picked = -1; LQ.right = 0; LQ.answered = 0; }
    var lessons = subj ? subj.lessons : [];
    var avail = [];
    Object.keys(data).forEach(function (k) { if ((data[k] || []).length) avail.push(+k); });
    avail.sort(function (a, b) { return a - b; });
    chips.innerHTML = "";
    avail.forEach(function (li) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lq-chip" + (LQ.lesson === li ? " is-on" : "");
      b.setAttribute("data-lq", String(li));
      b.setAttribute("data-subj", Q.key || "");
      b.textContent = "درس " + ar(li + 1) + " — " + (lessons[li] ? lessons[li].title : "");
      chips.appendChild(b);
    });
    if (LQ.lesson === null) {
      box.innerHTML = '<p class="lq-empty">فيه أسئلة لـ ' + ar(avail.length) + " درس في " + esc(subj.name) +
        ". اختار درس من فوق، والأسئلة بتاعته هتظهر هنا.</p>";
      return;
    }
    var qs = data[LQ.lesson] || [];
    if (!qs.length) { box.innerHTML = '<p class="lq-empty">مفيش أسئلة للدرس ده لحد دلوقتي.</p>'; return; }
    if (LQ.i >= qs.length) {
      var pct = LQ.answered ? Math.round((LQ.right / LQ.answered) * 100) : 0;
      box.innerHTML = '<div class="quiz-done"><p class="quiz-done-num">' + ar(LQ.right) + " / " + ar(qs.length) + "</p>" +
        '<p class="quiz-done-msg">' + esc(pct === 100 ? "كلهم صح. الدرس ده تمام." : "راجع النقط اللي غلطت فيها في ملخص الدرس فوق، وبعدين جرّب تاني.") + "</p>" +
        '<div class="quiz-done-actions"><button type="button" class="btn" data-lq-restart="1">جرّب تاني</button></div></div>';
      return;
    }
    var q = qs[LQ.i];
    var h = "";
    h += '<div class="quiz-meta"><span>سؤال ' + ar(LQ.i + 1) + " من " + ar(qs.length) + "</span></div>";
    h += '<p class="quiz-q' + ltrCls(q.q) + '">' + mx(q.q) + "</p>";
    h += '<div class="quiz-opts" role="group">';
    q.options.forEach(function (o, oi) {
      var cls = "quiz-opt" + ltrCls(o);
      if (LQ.picked > -1) {
        if (oi === q.a) cls += " is-right";
        else if (oi === LQ.picked) cls += " is-wrong";
      }
      h += '<button type="button" class="' + cls + '" data-lq-opt="' + oi + '">' + mx(o) + "</button>";
    });
    h += "</div>";
    if (LQ.picked > -1) {
      h += '<div class="quiz-fb is-on">' + mx(q.why || (LQ.picked === q.a ? "صح." : "الإجابة الصح: " + q.options[q.a])) + "</div>";
      h += '<div class="quiz-foot"><button type="button" class="btn" data-lq-next="1">السؤال اللي بعده</button></div>';
    }
    box.innerHTML = h;
  }
  (function bindLessonQuiz() {
    var root = document.getElementById("lesson-quiz");
    if (!root) return;
    root.addEventListener("click", function (e) {
      var chip = e.target.closest("[data-lq]");
      if (chip) {
        var li = parseInt(chip.getAttribute("data-lq"), 10);
        if (!isNaN(li)) { LQ.lesson = li; LQ.i = 0; LQ.picked = -1; LQ.right = 0; LQ.answered = 0; renderLessonQuiz(LQ.key); }
        return;
      }
      if (e.target.closest("[data-lq-restart]")) { LQ.i = 0; LQ.picked = -1; LQ.right = 0; LQ.answered = 0; renderLessonQuiz(LQ.key); return; }
      var opt = e.target.closest("[data-lq-opt]");
      if (opt && LQ.picked < 0) {
        var data = lqData(LQ.key);
        var qs = (data && data[LQ.lesson]) || [];
        var q = qs[LQ.i];
        if (!q) return;
        var oi = parseInt(opt.getAttribute("data-lq-opt"), 10);
        LQ.picked = oi; LQ.answered++;
        if (oi === q.a) LQ.right++;
        if (window.MKAnswerResult) { try { window.MKAnswerResult(LQ.key, LQ.lesson, LQ.i, oi === q.a); } catch (e) {} }
        renderLessonQuiz(LQ.key);
        return;
      }
      if (e.target.closest("[data-lq-next]")) { LQ.i++; LQ.picked = -1; renderLessonQuiz(LQ.key); return; }
    });
  })();
  function renderQuiz(key) {
    var keys = quizKeys();
    if (key && key !== Q.key) { Q.key = key; Q.mode = "all"; Q.i = 0; Q.roundCorrect = 0; Q.answered = false; }
    if (!Q.key || keys.indexOf(Q.key) === -1) Q.key = keys[0];
    if (Q.key && !PART[Q.key]) {
      var qb = document.getElementById("quiz-box");
      var qn2 = "";
      (ownList() || []).forEach(function (x) { if (x.key === Q.key) qn2 = x.name; });
      if (qb) qb.innerHTML = '<p class="mat-loading">بنحمّل أسئلة ' + esc(qn2 || "المادة") + '…</p>' +
        '<div class="skel-line w95"></div><div class="skel-line w85"></div><div class="skel-line w60"></div>';
      needSubject(Q.key, function () { renderQuiz(Q.key); });
      return;
    }
    renderLessonQuiz(Q.key);
    var tabs = document.getElementById("quiz-tabs");
    if (tabs) {
      tabs.innerHTML = "";
      keys.forEach(function (k) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "mat-tab" + (k === Q.key ? " is-on" : "");
        b.setAttribute("data-quiz", k);
        b.setAttribute("data-subj", k);
        b.textContent = byKey[k].name;
        tabs.appendChild(b);
      });
    }
    renderEssay(Q.key);
    var modes = document.getElementById("quiz-modes");
    var nWrong = plainWrongKeys(Q.key).length;
    if (modes) {
      modes.innerHTML =
        seg("all", "كل الأسئلة", Q.mode === "all") +
        seg("list", "أخطائي (" + ar(nWrong) + ")", Q.mode === "list") +
        seg("exam", "امتحان من أخطائي", Q.mode === "exam", nWrong === 0);
    }
    var box = document.getElementById("quiz-box");
    if (!box) return;
    if (Q.mode === "list") { renderMistakesList(box); return; }
    var idxs = currentList();
    if (!idxs.length) {
      box.innerHTML = Q.mode === "exam"
        ? '<div class="quiz-done"><p class="quiz-done-num">🎯</p><p class="quiz-done-msg">مفيش أخطاء متسجلة في ' +
          esc(byKey[Q.key].name) + ' لحد دلوقتي. حلّ شوية أسئلة، وأي غلطة هتتحفظ هنا لوحدها عشان ترجع لها.</p>' +
          '<button type="button" class="btn" data-quiz-mode="all">ابدأ الأسئلة</button></div>'
        : '<div class="quiz-done"><p class="quiz-done-msg">مفيش أسئلة.</p></div>';
      renderHud();
      return;
    }
    if (Q.i >= idxs.length) {
      var pct = Math.round((Q.roundCorrect / idxs.length) * 100);
      var msg = pct === 100 ? "كلهم صح. جامد." :
        pct >= 70 ? "كويس جدًا. راجع اللي غلطت فيه وبس." :
        pct >= 40 ? "نص الطريق. رجّع الملخص بتاع النقط اللي غلطت فيها." :
        "متعصبش. اقرا الملخص الأول، وبعدين ارجع للأسئلة.";
      box.innerHTML =
        '<div class="quiz-done"><p class="quiz-done-num">' + ar(Q.roundCorrect) + " / " + ar(idxs.length) + "</p>" +
        '<p class="quiz-done-msg">' + esc(msg) + "</p>" +
        '<div class="quiz-done-actions">' +
        '<button type="button" class="btn" data-quiz-restart="1">جرّب تاني</button>' +
        '<button type="button" class="btn btn-ghost" data-go="material">ارجع للملخص</button></div></div>';
      renderHud();
      return;
    }
    var qi = idxs[Q.i];
    var q = C.quiz[Q.key][qi];
    var key2 = Q.key + ":" + qi;
    var wasRight = !!S.correct[key2];
    var h = "";
    h += '<div class="quiz-meta"><span>سؤال ' + ar(Q.i + 1) + " من " + ar(idxs.length) +
      (Q.mode === "exam" ? " · من أخطائك" : "") + "</span>" +
      (wasRight ? '<span class="quiz-flag">جاوبته صح قبل كده</span>' : "") + "</div>";
    h += '<p class="quiz-q' + ltrCls(q.q) + '">' + mx(q.q) + "</p>";
    h += '<div class="quiz-opts" role="group">';
    q.options.forEach(function (o, oi) {
      h += '<button type="button" class="quiz-opt' + ltrCls(o) + '" data-opt="' + oi + '">' + mx(o) + "</button>";
    });
    h += "</div>";
    h += '<div class="quiz-fb" id="quiz-fb" hidden></div>';
    h += '<div class="quiz-foot"><button type="button" class="btn btn-ghost" data-quiz-skip="1">عدّي السؤال</button></div>';
    box.innerHTML = h;
    Q.answered = false;
    renderHud();
  }
  function seg(mode, label, on, disabled) {
    return '<button type="button" class="seg' + (on ? " is-on" : "") + '" data-quiz-mode="' + mode + '"' +
      (disabled ? " disabled" : "") + ">" + esc(label) + "</button>";
  }
  function renderMistakesList(box) {
    var keys = wrongKeys(Q.key);
    if (!keys.length && !lessonWrongKeys(Q.key).length) {
      box.innerHTML = '<div class="quiz-done"><p class="quiz-done-num">🎯</p>' +
        '<p class="quiz-done-msg">مفيش أخطاء متسجلة في ' + esc(byKey[Q.key].name) + " لحد دلوقتي.</p>" +
        '<button type="button" class="btn" data-quiz-mode="all">ابدأ الأسئلة</button></div>';
      return;
    }
    var h = '<div class="mk-list">';
    keys.forEach(function (k) {
      var qi = +k.split(":")[1];
      var q = C.quiz[Q.key][qi];
      if (!q) return;
      var w = S.wrong[k];
      h += '<article class="mk-item">';
      h += '<p class="mk-q">' + mx(q.q) + "</p>";
      h += '<p class="mk-line mk-wrong"><span>إجابتك:</span> ' + mx(q.options[w.opt]) + "</p>";
      h += '<p class="mk-line mk-right"><span>الصح:</span> ' + mx(q.options[q.a]) + "</p>";
      h += '<p class="mk-why">' + mx(q.why) + "</p>";
      h += "</article>";
    });
    h += "</div>";
    var lk = lessonWrongKeys(Q.key);
    if (lk.length) {
      h += '<h3 class="prog-h" style="margin-top:22px">أخطاء أسئلة الدروس (' + ar(lk.length) + ")</h3>";
      h += '<div class="mk-list">';
      lk.forEach(function (k) {
        var p = k.split(":");
        var q = lessonQuestion(k);
        if (!q) return;
        var w = S.wrong[k];
        h += '<article class="mk-item">';
        h += '<p class="mk-q">' + mx(q.q) + "</p>";
        h += '<p class="mk-line mk-wrong"><span>إجابتك:</span> ' + mx((q.options || [])[w.opt] || "") + "</p>";
        h += '<p class="mk-line mk-right"><span>الصح:</span> ' + mx((q.options || [])[q.a] || "") + "</p>";
        h += '<p class="mk-why">' + mx(q.why || "") + "</p>";
        h += '<p class="mk-line"><a href="#/lesson/' + esc(p[0]) + "/" + (parseInt(p[1], 10) + 1) + '">افتح الدرس وجاوب تاني →</a></p>';
        h += "</article>";
      });
      h += "</div>";
    }
    h += '<div class="quiz-done-actions" style="margin-top:18px">' +
      '<button type="button" class="btn" data-quiz-mode="exam">امتحان من أخطائي (' + ar(keys.length) + ")</button></div>";
    box.innerHTML = h;
  }
  function answer(oi) {
    if (Q.answered) return;
    var idxs = currentList();
    var qi = idxs[Q.i];
    var q = C.quiz[Q.key][qi];
    if (!q) return;
    var box = document.getElementById("quiz-box");
    var fb = document.getElementById("quiz-fb");
    var key = Q.key + ":" + qi;
    var right = oi === q.a;
    Q.answered = true;
    Array.prototype.forEach.call(box.querySelectorAll(".quiz-opt"), function (b, i) {
      b.disabled = true;
      if (i === q.a) b.classList.add("is-right");
      else if (i === oi) b.classList.add("is-wrong");
    });
    if (right) {
      Q.roundCorrect++;
      var fixed = !!S.wrong[key];
      var already = !!S.correct[key];
      if (fixed) { delete S.wrong[key]; save(); }
      if (!already) { S.correct[key] = true; save(); addPoints(2, fixed ? "صلّحت غلطة" : "إجابة صح"); }
      fb.className = "quiz-fb is-right";
      fb.innerHTML = "<strong>صح.</strong> " + mx(q.why) +
        '<button type="button" class="btn btn-small" data-quiz-next="1">السؤال اللي بعده</button>';
    } else {
      S.wrong[key] = { opt: oi, at: Date.now() };
      save();
      fb.className = "quiz-fb is-wrong";
      fb.innerHTML = "<strong>مش صح.</strong> " + mx(q.why) +
        '<span class="mk-saved">الغلطة دي اتسجلت في «أخطائي» وهتلاقيها في الامتحان اللي بعدين.</span>' +
        '<button type="button" class="btn btn-small" data-quiz-next="1">السؤال اللي بعده</button>';
    }
    fb.hidden = false;
    renderHud();
    var modes = document.getElementById("quiz-modes");
    if (modes) {
      var n = wrongKeys(Q.key).length;
      modes.innerHTML =
        seg("all", "كل الأسئلة", Q.mode === "all") +
        seg("list", "أخطائي (" + ar(n) + ")", Q.mode === "list") +
        seg("exam", "امتحان من أخطائي", Q.mode === "exam", n === 0);
    }
  }
  var LIVE_ORIGIN = "https://merakmeen-baccalaureate-k7m2.deed.page/";
  function inviteLink() {
    var base;
    try {
      if (location.protocol === "http:" || location.protocol === "https:") {
        base = location.origin + location.pathname;
      } else {
        base = LIVE_ORIGIN;
      }
    } catch (e) { base = LIVE_ORIGIN; }
    if (!/^https?:\/\//i.test(base)) base = LIVE_ORIGIN;
    return base + "?ref=" + encodeURIComponent(S.code);
  }
  function renderInvite() {
    var codeEl = document.getElementById("inv-code");
    if (codeEl) codeEl.textContent = S.code;
    var linkEl = document.getElementById("inv-link");
    if (linkEl) linkEl.value = inviteLink();
    setAll("#inv-count", ar(S.invites));
    setAll("#inv-max", ar(20));
    var bar = document.getElementById("inv-bar");
    if (bar) bar.style.width = Math.min(100, (S.invites / 20) * 100) + "%";
    var unlocks = document.getElementById("inv-unlocks");
    if (unlocks) {
      var rows = [
        { n: 3, name: "شارة «بيبدأ مع الناس»", done: S.invites >= 3 },
        { n: 10, name: "لون ثاني للبروفايل + ٢٥ نقطة", done: S.invites >= 10 },
        { n: 20, name: "شارة «معلم» + دخول قائمة أفضل المتراكمين", done: S.invites >= 20 }
      ];
      var h = "";
      rows.forEach(function (r) {
        h += '<li class="' + (r.done ? "is-done" : "") + '"><span class="inv-n">' + ar(r.n) + " دعوات</span>" +
          '<span class="inv-name">' + esc(r.name) + "</span>" +
          '<span class="inv-state">' + (r.done ? "اتفتح ✓" : "لسه") + "</span></li>";
      });
      h += '<li class="inv-note">كل مرحلة (٣ و١٠ و٢٠ دعوة) بتدي ٢٥ نقطة — يعني ٧٥ نقطة لو وصلت ٢٠ دعوة.</li>';
      unlocks.innerHTML = h;
    }
    var fromRef = document.getElementById("inv-from");
    if (fromRef) {
      var ref = null;
      try { ref = new URLSearchParams(location.search).get("ref"); } catch (e) {}
      if (ref && ref !== S.code) {
        fromRef.hidden = false;
        fromRef.innerHTML = "وصلت من كود <strong>" + esc(ref) + "</strong>. للأسف مفيش سيرفر يتحقق منه، فالكود ده مش بيتسجل في أي مكان.";
      } else {
        fromRef.hidden = true;
      }
    }
    renderHud();
  }
  function addInvite() {
    if (S.invites >= 20) { toast("وصلت للحد الأقصى (٢٠ دعوة)"); return; }
    S.invites++;
    var milestone = S.invites === 3 || S.invites === 10 || S.invites === 20;
    save();
    renderInvite();
    if (milestone) addPoints(25, "مرحلة دعوات");
    else toast("اتسجلت دعوة (محلي) — " + ar(S.invites) + " من " + ar(20));
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-mat]");
    if (t) { renderMaterial(t.dataset.mat); return; }
    var d = e.target.closest("[data-done]");
    if (d) {
      var id = d.dataset.done;
      if (S.done[id]) { delete S.done[id]; save(); toast("شيلنا العلامة"); }
      else { S.done[id] = true; save(); addPoints(4, "ملخص خلصته"); }
      renderMaterial();
      return;
    }
    var q = e.target.closest("[data-quiz]");
    if (q) { renderQuiz(q.dataset.quiz); return; }
    var m = e.target.closest("[data-quiz-mode]");
    if (m) {
      Q.mode = m.dataset.quizMode;
      Q.i = 0; Q.roundCorrect = 0; Q.answered = false;
      renderQuiz();
      return;
    }
    var opt = e.target.closest("[data-opt]");
    if (opt) { answer(+opt.dataset.opt); return; }
    if (e.target.closest("[data-quiz-next]") || e.target.closest("[data-quiz-skip]")) { Q.i++; renderQuiz(); return; }
    if (e.target.closest("[data-quiz-restart]")) {
      Q.i = 0; Q.roundCorrect = 0; Q.answered = false; renderQuiz(); return;
    }
    if (e.target.closest("#inv-copy")) {
      var inp = document.getElementById("inv-link");
      if (inp) {
        inp.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        if (!ok && navigator.clipboard) {
          navigator.clipboard.writeText(inp.value).then(function () { toast("اتنسخ"); }, function () { toast("انسخه بإيدك من الخانة"); });
        } else { toast(ok ? "اتنسخ" : "انسخه بإيدك من الخانة"); }
      }
      return;
    }
    if (e.target.closest("#inv-add")) { addInvite(); return; }
  });
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || !t.getAttribute || !t.getAttribute("data-edit")) return;
    saveEdit(t.getAttribute("data-edit"), t.textContent);
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-edit-export]")) { exportEdits(); return; }
    if (e.target.closest("[data-edit-off]")) { localStorage.setItem("merakmeen-edit", "0"); renderMaterial(); return; }
  });
  (function () {
    var taps = 0, last = 0;
    document.addEventListener("click", function (e) {
      var c = e.target.closest(".credit-name, .credit");
      if (!c) return;
      var now = Date.now();
      taps = now - last < 1500 ? taps + 1 : 1;
      last = now;
      if (taps >= 5) { taps = 0; toggleEdit(); }
    });
  })();
  document.addEventListener("mk:view", function (e) {
    var name = e.detail;
    Array.prototype.forEach.call(document.querySelectorAll(".tabs button"), function (b) {
      var on = b.dataset.go === name || (name === "track" && b.dataset.go === "welcome");
      b.classList.toggle("is-on", on);
      if (on) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
    if (document.body.dataset.view !== name) return;
    if (name === "material" || name === "quiz" || name === "invite") {
      needContent(function () {
        if (name === "material") renderMaterial();
        if (name === "quiz") renderQuiz();
        if (name === "invite") renderInvite();
      });
    }
  });
  (function subjTint() {
    function apply() {
      var vm = document.getElementById("view-material");
      var vq = document.getElementById("view-quiz");
      var k = null;
      var vl = document.getElementById("view-lesson");
      if (vm && !vm.hidden) k = matState.key;
      else if (vq && !vq.hidden) k = Q.key;
      else if (vl && !vl.hidden && window.__mkSubj) k = window.__mkSubj.key;
      if (k && String(k).indexOf("__") !== 0) document.body.setAttribute("data-screen-subj", k);
      else document.body.removeAttribute("data-screen-subj");
    }
    document.addEventListener("mk:view", function () { setTimeout(apply, 20); });
    try {
      var obs = new MutationObserver(function () { apply(); });
      ["view-material", "view-quiz", "view-lesson", "mat-list", "quiz-tabs"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) obs.observe(el, { attributes: true, attributeFilter: ["hidden", "data-subj"], childList: true, subtree: true });
      });
    } catch (e) {}
    apply();
  })();
  var TKEY = "merakmeen-time", NKEY = "merakmeen-name";
  function pluralAr(n, one, two, few) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return String(n) + " " + few;
    return String(n) + " " + one;
  }
  function loadTime() {
    try {
      var v = JSON.parse(localStorage.getItem(TKEY) || "null");
      if (v && typeof v === "object") return { total: +v.total || 0, days: v.days || {} };
    } catch (e) {}
    return { total: 0, days: {} };
  }
  var TIME = loadTime();
  function saveTime() { try { localStorage.setItem(TKEY, JSON.stringify(TIME)); } catch (e) {} }
  function addTime(sec) {
    if (!(sec > 0)) return;
    TIME.total += sec;
    var k = today();
    TIME.days[k] = (TIME.days[k] || 0) + sec;
    saveTime();
  }
  (function timeTracker() {
    var last = Date.now();
    function tick() {
      var now = Date.now();
      if (document.visibilityState === "visible") addTime(Math.min(120, Math.round((now - last) / 1000)));
      last = now;
    }
    setInterval(tick, 15000);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") { tick(); }
      else { last = Date.now(); }
    });
  })();
  function hm(sec) {
    var m = Math.round(sec / 60);
    if (m < 1) return "لسه مفيش وقت مسجّل";
    var h = Math.floor(m / 60), mm = m % 60, out = "";
    if (h) out += pluralAr(h, "ساعة", "ساعتين", "ساعات");
    if (mm) out += (out ? " و" : "") + pluralAr(mm, "دقيقة", "دقيقتين", "دقائق");
    return out;
  }
  function getName() { try { return String(localStorage.getItem(NKEY) || "").trim(); } catch (e) { return ""; } }
  function publishedTotal() {
    var all = SUBJECTS && SUBJECTS.length ? SUBJECTS : [];
    var n = 0;
    all.forEach(function (s) { n += (s.lessons || []).length; });
    return n;
  }
  document.addEventListener("mk:choice", function () {
    var v = document.body.dataset.view;
    try {
      if (v === "progress") renderProgress();
      else if (v === "material") renderMaterial(matState.key);
      else if (v === "quiz") { Q.key = null; renderQuiz(null); }
    } catch (e) {}
  });
  function progStats() {
    var subs = ownList().filter(function (s) { return !s.gapOnly; });
    var rows = subs.map(function (s) {
      var lessons = s.lessons || [], total = lessons.length, done = 0;
      lessons.forEach(function (L, i) { if (S.done[s.key + ":" + i]) done++; });
      return { key: s.key, name: s.name, total: total, done: done, pct: total ? Math.round((done / total) * 100) : 0 };
    });
    var tAll = 0, dAll = 0;
    rows.forEach(function (r) { tAll += r.total; dAll += r.done; });
    return { rows: rows, total: tAll, done: dAll, pct: tAll ? Math.round((dAll / tAll) * 100) : 0 };
  }
  function progTile(v, l) {
    return '<div class="prog-tile"><b>' + v + "</b><span>" + l + "</span></div>";
  }
  function roundRect(g, x, y, w, h, r) {
    r = Math.min(r, h / 2, Math.abs(w) / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function drawCard() {
    var cv = document.getElementById("prog-card-canvas");
    if (!cv || !cv.getContext) return;
    var g = cv.getContext("2d");
    var W = cv.width, H = cv.height, X = W - 84;
    var st = progStats();
    var name = getName() || "طالب بكالوريا";
    g.clearRect(0, 0, W, H);
    var grd = g.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, "#081114");
    grd.addColorStop(1, "#102a2b");
    g.fillStyle = grd;
    g.fillRect(0, 0, W, H);
    var rg = g.createRadialGradient(W * 0.85, 90, 10, W * 0.85, 90, 700);
    rg.addColorStop(0, "rgba(46,230,182,.34)");
    rg.addColorStop(1, "rgba(46,230,182,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, W, H);
    g.textAlign = "right";
    g.textBaseline = "alphabetic";
    try { g.direction = "rtl"; } catch (e) {}
    g.fillStyle = "#2ee6b6";
    g.font = "700 52px Cairo, system-ui, sans-serif";
    g.fillText("مراكمين بكالوريا", X, 142);
    g.fillStyle = "rgba(233,246,244,.66)";
    g.font = "600 30px Cairo, system-ui, sans-serif";
    g.fillText("كارت تقدم الطالب — تانية بكالوريا", X, 198);
    g.fillStyle = "#f2fbf9";
    g.font = "700 66px Cairo, system-ui, sans-serif";
    g.fillText(name, X, 318);
    g.fillStyle = "#2ee6b6";
    g.font = "700 190px Cairo, system-ui, sans-serif";
    g.fillText(String(st.pct) + "٪", X, 528);
    g.fillStyle = "rgba(233,246,244,.72)";
    g.font = "600 34px Cairo, system-ui, sans-serif";
    g.fillText("من دروس موادك خلصتها", X, 588);
    g.fillStyle = "rgba(233,246,244,.55)";
    g.font = "600 30px Cairo, system-ui, sans-serif";
    g.fillText(st.done + " من " + st.total + " درس", X, 634);
    var barY = 676, barH = 26, barL = 240, barR = X - 240;
    var barW = barR - barL;
    g.fillStyle = "rgba(255,255,255,.12)";
    roundRect(g, barL, barY, barW, barH, 13);
    g.fill();
    var fw = Math.round((barW * st.pct) / 100);
    if (fw > 0) {
      var bg2 = g.createLinearGradient(barL, 0, barR, 0);
      bg2.addColorStop(0, "#7ef0cf");
      bg2.addColorStop(1, "#2ee6b6");
      g.fillStyle = bg2;
      roundRect(g, barR - fw, barY, fw, barH, 13);
      g.fill();
    }
    var y = 782, step = st.rows.length ? Math.min(92, Math.floor((H - 330 - y) / st.rows.length)) : 92;
    st.rows.forEach(function (r) {
      g.textAlign = "right";
      g.fillStyle = "#e9f6f4";
      g.font = "600 36px Cairo, system-ui, sans-serif";
      g.fillText(r.name, X, y);
      g.textAlign = "left";
      g.fillStyle = "rgba(233,246,244,.7)";
      g.font = "600 32px Cairo, system-ui, sans-serif";
      g.fillText(r.done + "/" + r.total, 84, y);
      g.fillStyle = "rgba(255,255,255,.10)";
      roundRect(g, barL, y + 18, barW, 14, 7);
      g.fill();
      var sw2 = Math.round((barW * r.pct) / 100);
      if (sw2 > 0) {
        g.fillStyle = "#2ee6b6";
        roundRect(g, barR - sw2, y + 18, sw2, 14, 7);
        g.fill();
      }
      y += step;
    });
    g.textAlign = "right";
    g.fillStyle = "rgba(233,246,244,.74)";
    g.font = "600 34px Cairo, system-ui, sans-serif";
    g.fillText("الوقت على الموقع: " + hm(TIME.total), X, H - 250);
    var d = new Date();
    g.fillText("التاريخ: " + d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear(), X, H - 198);
    g.fillStyle = "rgba(233,246,244,.5)";
    g.font = "600 26px Cairo, system-ui, sans-serif";
    g.fillText("الأرقام متسجلة على جهاز الطالب نفسه — مفيش سيرفر ومفيش حساب", X, H - 138);
    g.fillStyle = "rgba(233,246,244,.62)";
    g.font = "700 28px Cairo, system-ui, sans-serif";
    g.fillText("تصميم ميدو", X, H - 78);
    g.textAlign = "left";
    g.fillStyle = "rgba(233,246,244,.4)";
    g.font = "600 22px Cairo, system-ui, sans-serif";
    g.fillText("merakmeen-baccalaureate-k7m2.deed.page", 84, H - 78);
  }
  var progTimer = null;
  function renderProgress() {
    var box = document.getElementById("prog-body");
    if (!box) return;
    if (!C) {
      box.innerHTML = '<p class="prog-wait">بنجيب أرقام دروسك…</p>';
      needContent(function () { renderProgress(); });
      return;
    }
    var st = progStats();
    var name = getName();
    var h = "";
    h += '<div class="prog-hero">';
    h += '<div class="prog-big"><span class="prog-pct">' + ar(st.pct) + "٪</span><span class=\"prog-pct-lbl\">من دروس موادك</span></div>";
    h += '<div class="prog-hero-side">';
    var lvNow = level(), lvNext = nextLevel();
    h += '<p class="prog-line"><b>علّمت على</b> ' + ar(st.done) + " من " + ar(st.total) + " — فاضل " + ar(Math.max(0, st.total - st.done)) + "</p>";
    h += '<p class="prog-line"><b>مستواك</b> ' + esc(lvNow.now ? lvNow.now.name : lvNow.now.name) + " · " + esc((lvNow.now && lvNow.now.note) || "") + "</p>";
    h += '<p class="prog-line"><b>نقاطك</b> ' + ar(S.points) + (lvNext ? " · فاضل " + ar(Math.max(0, lvNext.min - S.points)) + " نقطة وتوصل «" + esc(lvNext.name) + "»" : " · وصلت أعلى مرحلة") + "</p>";
    h += '<p class="prog-line"><b>الوقت على الموقع</b> ' + hm(TIME.total) + "</p>";
    h += "</div></div>";
    h += '<div class="prog-bar"><i style="width:' + st.pct + '%"></i></div>';
    h += '<div class="prog-tiles">';
    h += progTile(ar(S.points), "نقطة من الملخصات والأسئلة");
    h += progTile(ar(Object.keys(S.correct).length), "سؤال جاوبته صح");
    h += progTile(ar(S.streak.count), "يوم ورا بعض");
    h += progTile(ar(Object.keys(TIME.days).length), "يوم دخلت فيه الموقع");
    h += "</div>";
    h += '<h3 class="prog-h">مادة بمادة</h3><div class="prog-subs">';
    st.rows.forEach(function (r) {
      h += '<div class="prog-srow" data-subj="' + esc(r.key) + '">' +
        '<span class="prog-sname">' + esc(r.name) + "</span>" +
        '<span class="prog-snum">' + ar(r.done) + "/" + ar(r.total) + "</span>" +
        '<span class="prog-sbar"><i style="width:' + r.pct + '%"></i></span></div>';
    });
    h += "</div>";
    h += '<h3 class="prog-h">كارت التقدم</h3>';
    h += '<div class="prog-namebox">';
    h += '<label for="prog-name">اسمك على الكارت</label>';
    h += '<div class="prog-namerow"><input id="prog-name" type="text" maxlength="40" value="' + esc(name) + '" placeholder="اكتب اسمك هنا">';
    h += '<button type="button" class="prog-save" id="prog-name-save">احفظ</button></div>';
    h += '<p class="prog-hint">الاسم بيتسجل على الجهاز ده بس. الكارت مش بيتبعت لحد من عندنا — انت اللي بتنزّله وتبعته لمعلمك.</p>';
    h += "</div>";
    h += '<div class="prog-cardbox"><canvas id="prog-card-canvas" width="1080" height="1350" aria-label="كارت تقدمك"></canvas></div>';
    h += '<div class="prog-cardbtns"><button type="button" class="prog-dl" id="prog-card-dl">نزّل الكارت صورة</button>';
    h += '<span class="prog-hint2">أو اعمل سكرين شوت للكارت زي ما هو.</span></div>';
    h += '<p class="prog-note">كل الأرقام دي متسجلة في متصفحك انت بس على الجهاز ده (localStorage). مفيش سيرفر ومفيش حساب، ومحدش بيشوف تقدمك غيرك — ولا المعلم، إلا لو انت بعتّله الكارت بنفسك.</p>';
    box.innerHTML = h;
    var inp = document.getElementById("prog-name");
    var saveBtn = document.getElementById("prog-name-save");
    if (saveBtn) saveBtn.onclick = function () {
      var v = inp ? inp.value.trim().slice(0, 40) : "";
      try { localStorage.setItem(NKEY, v); } catch (e) {}
      var hn = document.getElementById("head-name");
      if (hn) { hn.textContent = v ? "أهلاً " + v : ""; hn.hidden = !v; }
      toast(v ? "الاسم اتسجل على الجهاز ده" : "شيلنا الاسم");
      drawCard();
    };
    if (inp) inp.oninput = function () {
      if (progTimer) clearTimeout(progTimer);
      progTimer = setTimeout(drawCard, 260);
    };
    var dl = document.getElementById("prog-card-dl");
    if (dl) dl.onclick = function () {
      var cv = document.getElementById("prog-card-canvas");
      if (!cv || !cv.toBlob) { toast("خد سكرين شوت للكارت"); return; }
      try {
        cv.toBlob(function (b) {
          if (!b) { toast("المتصفح ماقدرش يعمل الصورة — خد سكرين شوت"); return; }
          var a = document.createElement("a");
          a.href = URL.createObjectURL(b);
          a.download = "merakmeen-progress.png";
          document.body.appendChild(a);
          a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 1500);
          toast("الصورة نزلت — ابعتها لمعلمك");
        }, "image/png");
      } catch (e) { toast("خد سكرين شوت للكارت"); }
    };
    drawCard();
    if (document.fonts && document.fonts.load) {
      try { document.fonts.load("700 66px Cairo").then(function () { drawCard(); })["catch"](function () {}); } catch (e) {}
    }
  }
  document.addEventListener("mk:view", function (e) {
    if (e.detail === "progress") setTimeout(renderProgress, 10);
  });
  var DKKEY = "merakmeen-dict";
  var DST = { unit: 0, i: 0 };
  function dictUnits() {
    var M = window.MK_DICT;
    return (M && M.en && M.en.units) ? M.en.units : [];
  }
  function dictResults() {
    try { var v = JSON.parse(localStorage.getItem(DKKEY) || "{}"); return (v && typeof v === "object") ? v : {}; } catch (e) { return {}; }
  }
  function dictSet(word, ok) {
    var r = dictResults();
    if (ok) r[word] = 1; else delete r[word];
    try { localStorage.setItem(DKKEY, JSON.stringify(r)); } catch (e) {}
  }
  function normWord(s) {
    return String(s || "").toLowerCase().replace(/[^a-z' ]+/g, "").replace(/\s+/g, " ").trim();
  }
  function canSpeak() { return !!(window.speechSynthesis && window.SpeechSynthesisUtterance); }
  function pickVoice() {
    try {
      var vs = window.speechSynthesis.getVoices() || [];
      var want = ["en-GB", "en-US"];
      var w, i, l;
      for (w = 0; w < want.length; w++) {
        for (i = 0; i < vs.length; i++) {
          l = String(vs[i].lang || "").toLowerCase();
          if (l === want[w].toLowerCase()) return vs[i];
        }
      }
      for (i = 0; i < vs.length; i++) {
        if (String(vs[i].lang || "").toLowerCase().indexOf("en") === 0) return vs[i];
      }
    } catch (e) {}
    return null;
  }
  function speakWord(text) {
    if (!canSpeak()) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      var v = pickVoice();
      if (v) u.voice = v;
      u.lang = (v && v.lang) ? v.lang : "en-GB";
      u.rate = 0.85;
      u.pitch = 1;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function dictCounts() {
    var us = dictUnits(), res = dictResults(), total = 0, right = 0;
    us.forEach(function (u) {
      total += u.words.length;
      right += u.words.filter(function (w) { return res[w.en]; }).length;
    });
    return { total: total, right: right, res: res };
  }
  function paintDictCounts() {
    var c = dictCounts();
    var sc = document.querySelector(".dict-score");
    if (sc) sc.textContent = "صح " + c.right + " من " + c.total;
    var us = dictUnits(), uh = "";
    us.forEach(function (u, i) {
      var done = u.words.filter(function (w) { return c.res[w.en]; }).length;
      uh += '<button type="button" class="dict-chip' + (i === DST.unit ? " is-on" : "") + '" data-dunit="' + i + '">' +
        esc(u.name) + ' <span class="dict-chip-n">' + done + "/" + u.words.length + "</span></button>";
    });
    var box = document.getElementById("dict-units");
    if (box) box.innerHTML = uh;
  }
  function dictCurrentUnit() {
    var us = dictUnits();
    if (!us.length) return null;
    if (DST.unit >= us.length) DST.unit = 0;
    return us[DST.unit];
  }
  function renderDict() {
    var host = document.getElementById("dict-host");
    if (!host) return;
    var us = dictUnits();
    var active = (typeof Q !== "undefined" && Q && Q.key) ? Q.key : "";
    if (!us.length || active !== "en") { host.hidden = true; return; }
    host.hidden = false;
    paintDictCounts();
    var u = dictCurrentUnit();
    if (!u) { document.getElementById("dict-card").innerHTML = ""; return; }
    if (DST.i >= u.words.length) DST.i = 0;
    var w = u.words[DST.i];
    var h = "";
    h += '<div class="dict-top"><span class="dict-count">كلمة ' + (DST.i + 1) + " من " + u.words.length + "</span>" +
      '<span class="dict-score">صح 0 من 0</span></div>';
    h += '<p class="dict-ar">المعنى بالعربي</p>';
    h += '<p class="dict-meaning">' + esc(w.ar) + "</p>";
    h += '<div class="dict-listen"><button type="button" class="dict-spk" id="dict-spk" aria-label="اسمع الكلمة بالإنجليزي"><span aria-hidden="true">🔊</span></button>';
    h += '<span class="dict-listen-lbl">دوس واسمع الكلمة، وبعدين اكتبها بالإنجليزي</span></div>';
    h += '<div class="dict-type"><input id="dict-input" type="text" dir="ltr" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="اكتب الكلمة بالإنجليزي">';
    h += '<button type="button" class="dict-reveal" id="dict-reveal">شوف الإجابة</button></div>';
    h += '<div class="dict-answer" id="dict-answer" hidden></div>';
    h += '<div class="dict-nav"><button type="button" class="dict-prev" id="dict-prev">السابق</button>';
    h += '<button type="button" class="dict-next" id="dict-next">الكلمة اللي بعدها</button></div>';
    h += '<p class="dict-src">الكلمات من ' + esc(window.MK_DICT.en.book) + "، ص " + esc(u.page) + "</p>";
    document.getElementById("dict-card").innerHTML = h;
    paintDictCounts();
    if (!canSpeak()) {
      var sp = document.getElementById("dict-spk");
      if (sp) sp.hidden = true;
      var lb = host.querySelector(".dict-listen-lbl");
      if (lb) lb.textContent = "المتصفح ده مش بيدعم النطق — اكتب الكلمة من المعنى";
    }
    wireDict(w);
  }
  function wireDict(w) {
    var spk = document.getElementById("dict-spk");
    if (spk) spk.onclick = function () { speakWord(w.en); };
    var inp = document.getElementById("dict-input");
    var rev = document.getElementById("dict-reveal");
    var ans = document.getElementById("dict-answer");
    if (inp) inp.onkeydown = function (e) { if (e.key === "Enter" && rev) { e.preventDefault(); rev.click(); } };
    if (rev) rev.onclick = function () {
      var typed = inp ? inp.value : "";
      var nt = normWord(typed);
      var ok = nt !== "" && nt === normWord(w.en);
      dictSet(w.en, ok);
      if (ans) {
        ans.hidden = false;
        ans.innerHTML = '<p class="dict-verdict ' + (ok ? "is-ok" : "is-no") + '">' +
          (ok ? "صح ✓" : (nt ? "مش مطابقة — بص على الفرق" : "لسه مكاتبتش حاجة")) + "</p>" +
          '<p class="dict-word" dir="ltr" lang="en">' + esc(w.en) + "</p>" +
          '<p class="dict-word-ar">' + esc(w.ar) + "</p>" +
          (nt && !ok ? '<p class="dict-typed">انت كتبت: <span dir="ltr">' + esc(typed) + "</span></p>" : "");
      }
      paintDictCounts();
      speakWord(w.en);
    };
    var nx = document.getElementById("dict-next");
    if (nx) nx.onclick = function () { var u = dictCurrentUnit(); DST.i = (DST.i + 1) % u.words.length; renderDict(); };
    var pv = document.getElementById("dict-prev");
    if (pv) pv.onclick = function () { var u = dictCurrentUnit(); DST.i = (DST.i - 1 + u.words.length) % u.words.length; renderDict(); };
  }
  document.addEventListener("click", function (e) {
    var c = e.target && e.target.closest ? e.target.closest("[data-dunit]") : null;
    if (c) { DST.unit = +c.getAttribute("data-dunit"); DST.i = 0; renderDict(); return; }
    var t = e.target && e.target.closest ? e.target.closest("[data-quiz]") : null;
    if (t) setTimeout(renderDict, 60);
  }, true);
  document.addEventListener("mk:view", function (e) {
    if (e.detail === "quiz") setTimeout(renderDict, 60);
  });
  (function dictWatch() {
    var tabs = document.getElementById("quiz-tabs");
    if (!tabs || !window.MutationObserver) return;
    var t = null;
    new MutationObserver(function () {
      if (t) clearTimeout(t);
      t = setTimeout(renderDict, 60);
    }).observe(tabs, { childList: true });
  })();
  function boot() {
    var firstVisitToday = touchStreak();
    renderHud();
    renderInvite();
    if (firstVisitToday) setTimeout(function () { toast("زيارة النهاردة اتسجلت — " + ar(S.streak.count) + " يوم ورا بعض"); }, 700);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
