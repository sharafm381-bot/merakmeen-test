/* المشروعات البحثية — الخط الزمني وقايمة الشيك */
(function () {
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  var TL = [
    { iso: "2026-12-08", when: "٨ ديسمبر ٢٠٢٦", name: "الجلسة الأولى", work: "تحديد المشكلة، اختيار الموضوع، وتوزيع الأدوار" },
    { iso: "2026-12-22", when: "٢٢ ديسمبر ٢٠٢٦", name: "الجلسة الثانية", work: "جمع المعلومات والمصادر" },
    { iso: "2027-01-11", when: "١١ يناير ٢٠٢٧", name: "الجلسة الثالثة", work: "تحليل المعلومات وكتابة المسودة" },
    { iso: "2027-02-10", when: "١٠ فبراير ٢٠٢٧", name: "الجلسة الرابعة", work: "مراجعة المسودة مع المعلم المشرف" },
    { iso: "2027-02-22", when: "٢٢ فبراير ٢٠٢٧", name: "الجلسة الخامسة", work: "تجميع التقرير النهائي" },
    { iso: "2027-03-16", when: "١٦ مارس ٢٠٢٧", name: "الجلسة السادسة", work: "الاستعداد للعرض التقديمي" },
    { iso: "2027-03-29", when: "٢٩ مارس ٢٠٢٧", name: "العرض التقديمي النهائي", work: "عرض ومناقشة النتائج — دي جلسة التقييم" }
  ];

  var CHECK = [
    "عرفت مادة المشروع، واخترت سؤالًا من العشرة اللي مدرستك عرضتها",
    "اتفقت مع مجموعتي (من ٣ إلى ٦) وقسمنا الأدوار على بعض",
    "كتبت سؤال البحث والأسئلة الفرعية بتاعتي",
    "جمعت المصادر ووثّقتها (واسم كل مصدر مكتوب)",
    "كتبت مسودتي الفردية (صفحتين تقريبًا)",
    "راجعت المسودة مع المعلم المشرف",
    "جهزت العرض التقديمي",
    "سلّمت التقرير النهائي قبل يوم العرض",
    "حضرت جلسة العرض والمناقشة"
  ];

  var KEY = "merakmeen-research-check";

  function today() {
    var d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  }
  function parseIso(iso) {
    var p = iso.split("-");
    return Date.UTC(+p[0], +p[1] - 1, +p[2]);
  }

  function renderTimeline() {
    var host = document.getElementById("rp-timeline");
    if (!host) return;
    var now = today();
    var nextSet = false;
    var h = "";
    TL.forEach(function (s, i) {
      var t = parseIso(s.iso);
      var past = t < now;
      var isNext = false;
      if (!past && !nextSet) { isNext = true; nextSet = true; }
      var cls = "rp-step" + (past ? " is-past" : "") + (isNext ? " is-next" : "");
      h += '<li class="' + cls + '">' +
           '<span class="rp-dot" aria-hidden="true"></span>' +
           '<div class="rp-body"><span class="rp-when">' + s.when +
           (past ? ' <em class="rp-tag">عدّت</em>' : (isNext ? ' — <em class="rp-tag is-soon">الجلسة الجاية</em>' : '')) +
           '</span><b>' + s.name + '</b><span class="rp-work">' + s.work + '</span></div></li>';
    });
    host.innerHTML = h;
  }

  var ELECTIVE_NAME = {
    physics: "فيزياء", math: "رياضيات", chem: "كيمياء", prog: "برمجة وذكاء اصطناعي",
    psych: "علم نفس", acc: "محاسبة", mgmt: "إدارة أعمال", lang2: "لغة أجنبية ثانية",
    fr2: "فرنساوي", de2: "ألماني", it2: "إيطالي"
  };

  function choice() {
    try {
      var c = JSON.parse(localStorage.getItem("merakmeen-choice") || "null");
      return (c && typeof c === "object") ? c : null;
    } catch (e) { return null; }
  }

  function renderMine() {
    var host = document.getElementById("rp-mine");
    if (!host) return;
    var ch = choice();
    var base = "عربي وإنجليزي وتاريخ";
    if (!ch || !ch.track) {
      host.innerHTML = '<p class="rp-mine-txt">اختار مسارك الأول عشان أقولك الـ٤ مواد اللي عليك فيهم مشروع.</p>' +
        '<button type="button" class="btn rp-mine-btn" data-go="track">اختار مسارك</button>';
      return;
    }
    var el = ch.elective ? ELECTIVE_NAME[ch.elective] : "";
    var txt = el
      ? "عليك ٤ مشروعات — " + base + " و" + el + " — مشروع واحد لكل مادة."
      : "عليك ٤ مشروعات — " + base + " ومادة تخصصك — مشروع واحد لكل مادة. (اختار مادتك من صفحة المسار عشان تثبت)";
    host.innerHTML = '<p class="rp-mine-txt"><b>مسارك:</b> ' + txt + '</p>' +
      '<button type="button" class="rp-mine-btn rp-link" data-go="track">غيّر المسار</button>';
  }

  function loadChecks() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function saveChecks(a) {
    try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {}
  }

  function renderCheck() {
    var host = document.getElementById("rp-check");
    if (!host) return;
    var st = loadChecks();
    var h = "";
    CHECK.forEach(function (label, i) {
      var on = !!st[i];
      h += '<label class="rp-item' + (on ? " is-done" : "") + '">' +
           '<input type="checkbox" data-rp-i="' + i + '"' + (on ? " checked" : "") + '>' +
           '<span class="rp-item-txt">' + label + '</span></label>';
    });
    host.innerHTML = h;
    updateProgress();
  }

  function updateProgress() {
    var p = document.getElementById("rp-progress");
    if (!p) return;
    var st = loadChecks();
    var done = CHECK.filter(function (_, i) { return !!st[i]; }).length;
    p.textContent = done === 0
      ? "لسه مبدئتش. أول خطوة: اختار سؤالك من العشرة."
      : (done === CHECK.length
        ? "خلصت كل حاجة — ربنا معاك في العرض."
        : "خلّصت " + arNum(done) + " من " + arNum(CHECK.length) + ".");
  }

  document.addEventListener("change", function (e) {
    var cb = e.target;
    if (!cb || !cb.getAttribute || cb.getAttribute("data-rp-i") === null) return;
    var i = +cb.getAttribute("data-rp-i");
    var st = loadChecks();
    st[i] = !!cb.checked;
    saveChecks(st);
    var lab = cb.closest ? cb.closest(".rp-item") : null;
    if (lab) lab.classList.toggle("is-done", !!cb.checked);
    updateProgress();
  });

  function renderAll() {
    renderTimeline();
    renderMine();
    renderCheck();
  }

  document.addEventListener("mk:view", function (e) { if (e.detail === "research") renderAll(); });
  document.addEventListener("mk:choice", function () {
    if (document.body.dataset.view === "research") renderMine();
  });
  document.addEventListener("click", function (e) {
    var g = e.target && e.target.closest ? e.target.closest('[data-go="research"]') : null;
    if (g) setTimeout(renderAll, 30);
  });
  if (document.body.dataset.view === "research") renderAll();
})();
