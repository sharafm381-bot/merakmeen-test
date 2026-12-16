/* صفحة التقييمات الأسبوعية: لينكات مباشرة لملفات الوزارة الرسمية،
   وبتعرض مواد مسار الطالب بس (زي الملخصات والأسئلة وتقدمي).
   عدد الأسابيع محسوب من الملف نفسه (عدد أقسام «التقييم الأسبوعي» جواه). */
(function () {
  var DATA = {"base": "https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments", "subjects": {"ar": {"name": "عربي", "file": "Arabic-EB-Assessments-1.pdf", "weeks": [7, 13, 17, 20, 28, 37, 44, 50, 56, 62, 69, 74, 78, 84]}, "hist": {"name": "تاريخ", "file": "EgyptianHistory-Ar-EB-Assessments-1.pdf", "weeks": [6, 10, 16, 22, 27, 37, 42, 47, 52, 56, 64, 68, 73, 78, 82]}, "en": {"name": "إنجليزي", "file": "Eng-L1-EB-Assessments-1.pdf", "weeks": [6, 11, 15, 20, 25, 29, 39, 44, 48, 53, 59, 63, 72, 77, 81]}, "fin": {"name": "ثقافة مالية", "file": "FinancialLiteracy-Ar-EB-part1.pdf"}, "phy": {"name": "فيزياء", "file": "Physics-Ar-EB-Assessments-1.pdf", "weeks": [6, 11, 15, 20, 23, 30, 36, 39, 43, 47, 53, 56, 70, 76, 81]}, "math": {"name": "رياضيات", "file": "Mathematics-Ar-EB-Assessments-1.pdf"}, "chem": {"name": "كيمياء", "file": "Chemistry-Ar-EB-Assessments-1.pdf"}, "prog": {"name": "البرمجة والذكاء الاصطناعي", "file": "Programming-ArtificialIntelligence-Ar-EB-Assessments-1.pdf"}, "acc": {"name": "محاسبة", "file": "Accuonting-Ar-EB-Assessments-1.pdf"}, "mgmt": {"name": "إدارة الأعمال", "file": "Business-AR-EB-Assessments-1.pdf"}, "psych": {"name": "علم نفس", "file": "Psychology-EB-Assessments-1.pdf"}, "it2": {"name": "إيطالي", "file": "Italy-L2-EB-Assessments-1.pdf"}, "de2": {"name": "ألماني", "file": "german-L2-EB-Assessments-1.pdf"}, "fr2": {"name": "فرنساوي", "file": "Frensh-L2-EB-Assessments-1.pdf"}}, "core": ["ar", "en", "hist", "fin"], "elective": {"physics": "phy", "math": "math", "chem": "chem", "prog": "prog", "psych": "psych", "acc": "acc", "mgmt": "mgmt", "it2": "it2", "de2": "de2", "fr2": "fr2"}};
  var ORD = ["الأول","الثاني","الثالث","الرابع","الخامس","السادس","السابع","الثامن","التاسع","العاشر",
             "الحادي عشر","الثاني عشر","الثالث عشر","الرابع عشر","الخامس عشر"];
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function esc(s) { return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function url(f) { return DATA.base + "/" + f; }

  function choice() {
    try {
      var raw = localStorage.getItem("merakmeen-choice");
      if (!raw) return null;
      var v = JSON.parse(raw);
      return (v && v.track) ? v : null;
    } catch (e) { return null; }
  }

  function keysFor(ch) {
    var keys = DATA.core.slice();
    var ek = ch && DATA.elective[ch.elective];
    if (ek && keys.indexOf(ek) === -1) keys.push(ek);
    return keys;
  }

  function card(key) {
    var s = DATA.subjects[key];
    if (!s) return "";
    var h = '<article class="assess-card"><div class="assess-head"><h3 class="assess-subj">' + esc(s.name) + '</h3>' +
      '<span class="assess-count">' + (s.weeks ? (s.weeks.length === 1 ? 'تقييم أسبوعي واحد' : (s.weeks.length === 2 ? 'تقييمين أسبوعيين' : arNum(s.weeks.length) + ' تقييمًا أسبوعيًا')) : 'ملف المادة الرسمي') + '</span></div>';
    if (s.weeks && s.weeks.length) {
      h += '<div class="assess-weeks">';
      s.weeks.forEach(function (p, i) {
        h += '<a class="assess-week" href="' + esc(url(s.file)) + '?b=20261215T2320#page=' + p + '" target="_blank" rel="noopener">' +
             '<span class="aw-num">' + arNum(i + 1) + '</span>' +
             '<span class="aw-lbl">الأسبوع ' + (ORD[i] || arNum(i + 1)) + '</span>' +
             '<span class="aw-page">ص ' + arNum(p) + '</span></a>';
      });
      h += '</div>';
    } else {
      h += '<p class="assess-plain">منشور الوزارة للمادة (الجزء الأول) — مفيهوش تقييمات أسبوعية منفصلة.</p>';
    }
    h += '<p class="assess-file"><a href="' + esc(url(s.file)) + '?b=20261215T2320" target="_blank" rel="noopener">افتح ملف الوزارة كامل (PDF)</a></p></article>';
    return h;
  }

  function render() {
    var host = document.getElementById("assess-body");
    if (!host) return;
    var ch = choice();
    if (!ch) {
      host.innerHTML = '<div class="assess-empty"><p>اختار مسارك الأول، وبعدها هتشوف تقييمات موادك بس.</p>' +
        '<button type="button" class="btn" data-go="track">اختار مسارك</button></div>';
      return;
    }
    var keys = keysFor(ch);
    var h = '<div class="assess-grid">';
    keys.forEach(function (k) { h += card(k); });
    h += '</div><p class="assess-foot">بتشوف مواد مسارك بس. <button type="button" class="assess-switch" data-go="track">غيّر المسار من هنا</button></p>';
    host.innerHTML = h;
  }

  document.addEventListener("mk:view", function (e) { if (e.detail === "assess") render(); });
  document.addEventListener("mk:choice", function () {
    if (document.body.dataset.view === "assess") render();
  });
  document.addEventListener("click", function (e) {
    var g = e.target && e.target.closest ? e.target.closest('[data-go="assess"]') : null;
    if (g) setTimeout(render, 30);
  });
  if (document.body.dataset.view === "assess") render();
})();
