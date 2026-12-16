(function () {
  var LD = { key: null, i: 0, unit: -1, w: 0 };
  function C() { return window.MK_CONTENT || { subjects: [] }; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var ARD = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return ARD[+d]; }); }
  function isLatin(s) { return /^[\x00-\x7F\s\d.,:;!?()\[\]'"\/%+\-]*$/.test(String(s || "")); }
  function ltr(s) { return isLatin(s) ? " is-ltr" : ""; }
  function byKey(k) { var f = null; (C().subjects || []).forEach(function (x) { if (x.key === k) f = x; }); return f; }
  function videoCount(k, i) {
    var v = (window.MKParts && window.MKParts.videos) || {};
    var pre = k + ":" + i + ":";
    return Object.keys(v).filter(function (x) { return x.indexOf(pre) === 0; }).length;
  }
  var UNITMAP = { 0: 0, 1: 0, 2: 0, 3: 0, 8: 1, 4: 3, 5: 3, 6: 3, 7: 3, 9: 4, 10: 4, 11: 4, 12: 4, 17: 2, 13: 5, 14: 5, 15: 5, 16: 5, 18: 6, 19: 6, 20: 6, 21: 6 };
  function unitFor(k, i) {
    if (k !== "en") return -1;
    var us = (window.MK_DICT && window.MK_DICT.en && window.MK_DICT.en.units) || [];
    var u = UNITMAP[i];
    return (typeof u === "number" && us[u]) ? u : -1;
  }
  function speak(t) {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(t));
      var vs = window.speechSynthesis.getVoices() || [];
      var pick = null, i;
      for (i = 0; i < vs.length; i++) { if (String(vs[i].lang || "").toLowerCase() === "en-gb") { pick = vs[i]; break; } }
      if (!pick) for (i = 0; i < vs.length; i++) { if (String(vs[i].lang || "").toLowerCase() === "en-us") { pick = vs[i]; break; } }
      if (pick) u.voice = pick;
      u.lang = pick && pick.lang ? pick.lang : "en-GB";
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z' ]+/g, "").replace(/\s+/g, " ").trim(); }
  function probsHtml(pr) {
    var h = '<div class="mat-probs">';
    h += '<p class="mat-probs-head">مسألة محلولة على نمط الامتحان</p>';
    h += '<p class="prob-q">' + esc(pr.example.q) + '</p><ul class="prob-steps">';
    h += '<li><b>المعطى:</b> ' + esc(pr.example.given) + '</li>';
    h += '<li><b>المطلوب:</b> ' + esc(pr.example.ask) + '</li>';
    (pr.example.steps || []).forEach(function (st, si) { h += '<li><b>' + ar(si + 1) + ')</b> ' + esc(st) + '</li>'; });
    h += '<li><b>الإجابة:</b> ' + esc(pr.example.answer) + '</li></ul>';
    if (pr.practice && pr.practice.length) {
      h += '<p class="mat-probs-head">تدريبات — جاوب في ورقة الأول، وبعدين افتح الإجابة</p>';
      pr.practice.forEach(function (pz, pi) {
        h += '<details class="prob-practice"><summary><span class="prob-n">' + ar(pi + 1) + '</span>' + esc(pz.q) +
          '</summary><p class="prob-a">الإجابة: ' + esc(pz.a) + '</p></details>';
      });
    }
    return h + '</div>';
  }
  function quizHtml(key, i) {
    var data = (C().lessonQuiz && C().lessonQuiz[key]) || {};
    var qs = data[i] || [];
    if (!qs.length) {
      return '<p class="lq-empty">أسئلة الدرس ده لسه بتتكتب. لحد ما تجهز، تقدر تحل أسئلة المادة كلها من تبويب «الأسئلة».</p>' +
        '<p><a class="btn btn-ghost" href="#/quiz">افتح أسئلة المادة</a></p>';
    }
    var h = '<div class="lq-inline" data-lq-key="' + key + '" data-lq-lesson="' + i + '">';
    qs.forEach(function (q, qi) {
      h += '<div class="lq-q" data-q="' + qi + '"><p class="quiz-q' + ltr(q.q) + '"><span class="lq-qn">' + ar(qi + 1) + ')</span> ' + esc(q.q) + '</p>';
      h += '<div class="quiz-opts" role="group">';
      q.options.forEach(function (o, oi) {
        h += '<button type="button" class="quiz-opt' + ltr(o) + '" data-lqo="' + qi + ':' + oi + '">' + esc(o) + '</button>';
      });
      h += '</div><div class="quiz-fb" data-fb="' + qi + '" hidden></div></div>';
    });
    return h + '</div>';
  }
  function essayHtml(key, i) {
    var byL = (C().essayByLesson && C().essayByLesson[key] && C().essayByLesson[key][i]) || [];
    var list = byL.length ? byL : ((C().essay && C().essay[key]) || []);
    if (!list.length) return '<p class="lq-empty">الأسئلة المقالية للدرس ده لسه بتتكتب.</p>';
    var h = '<div class="essay-block" data-subj="' + esc(key) + '"><div class="essay-list">';
    list.forEach(function (e, ei) {
      var ans = e.answer; if (ans == null) ans = e.a;
      if (!(ans instanceof Array)) ans = (ans == null || ans === '') ? [] : [ans];
      var body = ans.map(function (a) { return '<li class="' + ltr(a) + '">' + esc(a) + '</li>'; }).join('');
      var chip = e.advanced ? '<span class="essay-adv">للمتفوقين</span>' : '';
      var own = (window.MKEssay && ans.length) ? window.MKEssay.box(key + ':' + i + ':' + ei, ans) : '';
      h += '<details class="essay-item"><summary><span class="essay-num">' + ar(ei + 1) + '</span>' +
        '<span class="essay-q' + ltr(e.q) + '">' + esc(e.q) + chip + '</span></summary>' +
        '<div class="essay-ans"><p class="essay-ans-head">الإجابة المتوقعة</p><ul>' + body + '</ul>' + own + '</div></details>';
    });
    return h + '</div></div>';
  }
  function dictHtml(unit) {
    var us = (window.MK_DICT && window.MK_DICT.en && window.MK_DICT.en.units) || [];
    var u = us[unit];
    if (!u) return '';
    var w = u.words[LD.w % u.words.length];
    var h = '<div class="ld-dict"><p class="ld-dict-head">إملاء كلمات ' + esc(u.name) + ' — ' + ar(u.words.length) + ' كلمة</p>';
    h += '<p class="dict-meaning">' + esc(w.ar) + '</p>';
    h += '<div class="dict-listen"><button type="button" class="dict-spk" data-ld-spk="1" aria-label="اسمع الكلمة">🔊</button>' +
      '<span class="dict-listen-lbl">اسمع الكلمة واكتبها بالإنجليزي</span></div>';
    h += '<div class="dict-type"><input id="ld-dict-input" type="text" dir="ltr" lang="en" autocomplete="off" spellcheck="false" placeholder="اكتب الكلمة">' +
      '<button type="button" class="dict-reveal" data-ld-reveal="1">شوف الإجابة</button></div>';
    h += '<div class="dict-answer" id="ld-dict-answer" hidden></div>';
    h += '<div class="dict-nav"><button type="button" class="dict-next" data-ld-next="1">الكلمة اللي بعدها</button></div></div>';
    return h;
  }
  function videoHtml(k, i) {
    var v = (window.MKParts && window.MKParts.videos) || {};
    var pre = k + ":" + i + ":";
    var keys = Object.keys(v).filter(function (x) { return x.indexOf(pre) === 0; }).sort();
    if (!keys.length) return "";
    var h = "";
    keys.forEach(function (x) {
      var src = String(v[x]);
      var post = src.replace(/\.mp4(\?.*)?$/i, ".jpg$1").replace(/(^|\/)media\//, "$1media/posters/");
      h += '<figure class="ld-video"><video controls preload="metadata" playsinline poster="' + esc(post) + '"><source src="' + esc(src) + '" type="video/mp4"></video></figure>';
    });
    return h;
  }
  function render(key, i) {
    var host = document.getElementById('lesson-host');
    if (!host) return;
    var s = byKey(key);
    if (!s || !s.lessons || !s.lessons[i]) { host.innerHTML = '<p class="lq-empty">الدرس ده مش موجود.</p>'; return; }
    var L = s.lessons[i];
    LD.key = key; LD.i = i; LD.unit = unitFor(key, i); LD.w = 0;
    var h = '<nav class="ld-crumb"><a href="#/material">← كل دروس ' + esc(s.name) + '</a></nav>';
    h += '<p class="kicker">' + esc(s.full) + ' · ' + '<bdi>' + esc(L.kind) + '</bdi>' + '</p>';
    h += '<h1 class="view-title ld-title">' + esc(L.title) + '</h1>';
    h += '<p class="ld-sub">صفحة ' + esc(L.page) + ' من ' + esc(s.book) + '</p>';
    h += '<section class="ld-sec" id="ld-sharh"><h2 class="ld-h">الشرح</h2><ul class="mat-points">';
    L.points.forEach(function (p) { h += '<li>' + esc(p) + '</li>'; });
    h += '</ul>';
    if (L.problems) h += probsHtml(L.problems);
    h += '</section>';
    h += '<section class="ld-sec" id="ld-video"><h2 class="ld-h">الفيديو</h2>';
      if (videoCount(key, i)) h += videoHtml(key, i);
    else h += '<p class="ld-soon">الفيديو قيد الإعداد — الدرس ده هينزل بفيديو بيشرحه، ولسه مش جاهز. الشرح المكتوب فوق كامل وتقدر تذاكر منه.</p>';
    h += '</section>';
    h += '<section class="ld-sec" id="ld-questions"><h2 class="ld-h">الأسئلة</h2>' + quizHtml(key, i) + '</section>';
    h += '<section class="ld-sec" id="ld-essay"><h2 class="ld-h">أسئلة مقالية</h2>' + essayHtml(key, i) + '</section>';
    if (LD.unit >= 0) h += '<section class="ld-sec" id="ld-dict"><h2 class="ld-h">إملاء كلمات الوحدة</h2>' + dictHtml(LD.unit) + '</section>';
    h += '<p class="mat-src">المصدر: ' + esc(s.book) + '، ص ' + esc(L.page) + ' — <a href="' + esc(s.url) + '" target="_blank" rel="noopener">الكتاب الرسمي (PDF)</a></p>';
    var prev = i > 0 ? '<a class="ld-nav-btn" href="#/lesson/' + key + '/' + i + '">← الدرس السابق</a>' : '<span></span>';
    var next = i < s.lessons.length - 1 ? '<a class="ld-nav-btn" href="#/lesson/' + key + '/' + (i + 2) + '">الدرس اللي بعده →</a>' : '<span></span>';
    h += '<div class="ld-nav">' + prev + next + '</div>';
    host.innerHTML = h;
    document.title = L.title + ' — ' + s.name + ' — مراكمين بكالوريا';
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', 'شرح درس ' + L.title + ' من ' + s.name + ' لتانية بكالوريا (الصف الثاني الثانوي)، مكتوب بكلامنا من ' + (s.book || 'كتاب الوزارة') + '، مع أسئلة على الدرس وصفحة ' + L.page + '.');
    window.__mkSubj = s;
    try { document.body.setAttribute('data-screen-subj', key); } catch (e) {}
  }
  function open(key, i) {
    function go() { render(key, i); if (window.MKshow) window.MKshow('lesson'); window.scrollTo(0, 0); }
    if (window.MKNeedSubject) { window.MKNeedSubject(key, go); return; }
    if (window.MK_CONTENT && (window.MK_CONTENT.subjects || []).length) { go(); return; }
    var n = 0;
    var t = setInterval(function () {
      n++;
      if ((window.MK_CONTENT && (window.MK_CONTENT.subjects || []).length) || n > 100) { clearInterval(t); go(); }
    }, 60);
  }
  function route() {
    var m = String(location.hash || '').match(/^#\/lesson\/([A-Za-z0-9_]+)\/(\d+)$/);
    if (!m) return false;
    var n = parseInt(m[2], 10);
    open(m[1], isNaN(n) || n < 1 ? 0 : n - 1);
    return true;
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var o = t.closest('[data-lqo]');
    if (o) {
      var wrap = o.closest('.lq-inline');
      if (!wrap) return;
      var pp = o.getAttribute('data-lqo').split(':');
      var qi = +pp[0], oi = +pp[1];
      var key = wrap.getAttribute('data-lq-key'), li = +wrap.getAttribute('data-lq-lesson');
      var qs = (((C().lessonQuiz || {})[key] || {})[li]) || [];
      var q = qs[qi];
      if (!q) return;
      var box = wrap.querySelector('[data-q="' + qi + '"]');
      if (!box || box.getAttribute('data-answered') === '1') return;
      box.setAttribute('data-answered', '1');
      try { if (window.MKAnswerResult) window.MKAnswerResult(key, li, qi, oi === q.a); } catch (e) {}
      Array.prototype.forEach.call(box.querySelectorAll('.quiz-opt'), function (b, bi) {
        if (bi === q.a) b.classList.add('is-right');
        else if (bi === oi) b.classList.add('is-wrong');
      });
      var fb = box.querySelector('[data-fb="' + qi + '"]');
      if (fb) { fb.hidden = false; fb.classList.add('is-on'); fb.textContent = q.why || (oi === q.a ? 'صح.' : 'الإجابة الصح: ' + q.options[q.a]); }
      return;
    }
    if (t.closest('[data-ld-spk]')) {
      var us = (window.MK_DICT && window.MK_DICT.en && window.MK_DICT.en.units) || [];
      var u = us[LD.unit];
      if (u) speak(u.words[LD.w % u.words.length].en);
      return;
    }
    if (t.closest('[data-ld-reveal]')) {
      var us2 = (window.MK_DICT && window.MK_DICT.en && window.MK_DICT.en.units) || [];
      var u2 = us2[LD.unit];
      if (!u2) return;
      var w = u2.words[LD.w % u2.words.length];
      var inp = document.getElementById('ld-dict-input');
      var typed = inp ? inp.value : '';
      var ok = norm(typed) !== '' && norm(typed) === norm(w.en);
      var ans = document.getElementById('ld-dict-answer');
      if (ans) {
        ans.hidden = false;
        ans.innerHTML = (ok ? '<p class="dict-verdict is-ok">مطابقة ✓</p>' : '<p class="dict-verdict">مش مطابقة — بص على الفرق</p>') +
          '<p class="dict-word" dir="ltr">' + esc(w.en) + '</p><p class="dict-ar-line">' + esc(w.ar) + '</p>' +
          (typed.trim() ? '<p class="dict-typed">انت كتبت: <span dir="ltr">' + esc(typed) + '</span></p>' : '');
      }
      speak(w.en);
      return;
    }
    if (t.closest('[data-ld-next]')) {
      var us3 = (window.MK_DICT && window.MK_DICT.en && window.MK_DICT.en.units) || [];
      var u3 = us3[LD.unit];
      if (!u3) return;
      LD.w = (LD.w + 1) % u3.words.length;
      var sec = document.getElementById('ld-dict');
      if (sec) sec.innerHTML = '<h2 class="ld-h">إملاء كلمات الوحدة</h2>' + dictHtml(LD.unit);
      return;
    }
  }, true);
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'VIDEO') return;
    if (window.MKM) return;
    var fig = t.closest ? t.closest('.ld-video') : null;
    if (fig) fig.innerHTML = '<p class="ld-soon">الفيديو قيد الإعداد — الدرس ده هينزل بفيديو بيشرحه، ولسه مش جاهز. الشرح المكتوب فوق كامل وتقدر تذاكر منه.</p>';
  }, true);
  window.addEventListener('hashchange', function () { route(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(route, 400); });
  else setTimeout(route, 400);
})();
if (/#\/lesson\//.test(location.hash) && !window.MK_CONTENT && !window.MKNeedSubject) {
  var mkL = document.createElement('script');
  mkL.src = 'content-idx.js?v=' + (window.BUILD || Date.now());
  mkL.onload = function () { window.dispatchEvent(new HashChangeEvent('hashchange')); };
  document.head.appendChild(mkL);
}
