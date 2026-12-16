(function () {
  "use strict";
  var TRACKS = {
    med: {
      name: "مسار طب وعلوم حياة",
      lede: "المسار اللي بيجهّز لطب وعلوم الحياة. بتدرس المواد الأساسية كلها، وبعدها بتختار مادة تخصصية واحدة.",
      electives: ["physics", "math"]
    },
    eng: {
      name: "مسار هندسة وعلوم حاسب",
      lede: "المسار اللي بيجهّز لهندسة وعلوم الحاسب. بتدرس المواد الأساسية كلها، وبعدها بتختار مادة تخصصية واحدة.",
      electives: ["chem", "prog"]
    },
    arts: {
      name: "مسار آداب وفنون",
      lede: "المسار اللي بيجهّز للآداب والفنون. بتدرس المواد الأساسية كلها، وبعدها بتختار مادة تخصصية واحدة.",
      electives: ["psych", "lang2", "fr2", "de2", "it2"]
    },
    biz: {
      name: "مسار الأعمال",
      lede: "المسار اللي بيجهّز لإدارة الأعمال. بتدرس المواد الأساسية كلها، وبعدها بتختار مادة تخصصية واحدة.",
      electives: ["acc", "mgmt"]
    }
  };
  var ELECTIVES = {
    physics: {
      name: "فيزياء",
      title: "مسائل مش قراية",
      bullets: [
        "ابدأ بفهم القانون: بيقول إيه، وامتى أستخدمه، وإيه اللي بيتغيّر فيه.",
        "بعد كده مثال محلول، وبعد كده حلّ انت بنفسك من غير ما تبص على الحل.",
        "لو وقفت، ارجع للقانون مش للحل. واكتب كل غلطة عملتها في ورقة لوحدها."
      ]
    },
    math: {
      name: "رياضيات",
      title: "بتتبني على بعضها",
      bullets: [
        "ابدأ من آخر حاجة انت فاهمها فعلاً، واطلع منها. لو الأساس ناقص، كل اللي بعده هيبقى حفظ.",
        "حلّ ٥ مسائل من كل نوع بإيدك. مسألة واحدة مفهومة أحسن من صفحة محلولة بالبص.",
        "اكتب الخطوات في كل مسألة، مش الناتج بس. الدرجة في الطريقة."
      ]
    },
    chem: {
      name: "كيمياء",
      title: "المعادلة بتتكتب مش بتتقرا",
      bullets: [
        "افهم التفاعل الأول: إيه اللي بيتفاعل، وإيه اللي بيطلع.",
        "اكتب المعادلة بإيدك من غير ما تنقل، ووازنها بنفسك.",
        "حلّ أسئلة على كل نوع لوحده لحد ما النوع يثبت في دماغك."
      ]
    },
    prog: {
      name: "برمجة وذكاء اصطناعي",
      title: "الكود بيتعلم بالتنفيذ",
      bullets: [
        "اكتب كل مثال بنفسك، ومتنقلوش. الإيد بتفهم أسرع من العين.",
        "غلط وصلّح: الغلطة اللي صلّحتها بإيدك مش بتتنسى.",
        "جرّب تغيّر حاجة في الكود وشوف النتيجة. ده اللي بيحوّل الحفظ لفهم."
      ]
    },
    psych: {
      name: "علم نفس",
      title: "مصطلح + مثال",
      bullets: [
        "كل مصطلح بتعريفه ومثال من حياتك انت. المصطلح من غير مثال بيتنسى.",
        "اربط كل نظرية بصاحبها وبالفكرة الأساسية بتاعتها في سطر.",
        "جاوب على أسئلة بتسأل «ليه» مش «إيه» بس، دي اللي بتفرق في الدرجة."
      ]
    },
    lang2: {
      name: "لغة أجنبية ثانية",
      title: "شغل يومي قصير",
      bullets: [
        "١٠ كلمات كل يوم في جملة من عندك، مش كلمة لوحدها.",
        "قطعة قصيرة كل يوم، والهدف تفهم الفكرة مش تترجم كل كلمة.",
        "الاستماع لوحده مش كفاية. لازم تقرا وتكتب كمان."
      ]
    },
    acc: {
      name: "محاسبة",
      title: "القيد والمعادلة",
      bullets: [
        "ابدأ من معادلة الميزانية، وبعدها القيود. كل حاجة بترجع للأصل ده.",
        "حلّ بأرقام حقيقية بإيدك، مش حفظ خطوات محلولة.",
        "راجع كل قيد غلط في نفس اليوم، مش قبل الامتحان."
      ]
    },
    mgmt: {
      name: "إدارة أعمال",
      title: "مفاهيم + حالات",
      bullets: [
        "اربط كل مفهوم بمثال شركة انت عارفها، ده اللي بيثبّت المصطلح.",
        "حلّ حالات عملية: إيه المشكلة، وإيه القرار، وليه.",
        "اكتب الإجابة بنقط، مش فقرة طويلة، عشان متضيّعش الدرجة في الكلام."
      ]
    }
  ,
    it2: {
      name: "لغة ثانية — إيطالي",
      title: "Lingua e Cultura italiana",
      bullets: [
        "الكتاب كله بالإيطالي، فابدأ بالحوارات القصيرة: اقرأ، واسمع، وبعدين كرّر بصوت عالي.",
        "كل وحدة ليها أهداف واضحة: تواصل، ومفردات، وقواعد، ونطق، وثقافة. امشي عليهم بالترتيب.",
        "النطق جزء من الدرجة: الصوت الصلب واللين لحرف C، وS وZ المهموس والمجهور."
      ]
    },
    de2: {
      name: "لغة ثانية — ألماني",
      title: "Dabei! A1.2",
      bullets: [
        "الألماني بيبني على اللي قبله، فما تقفزش وحدة: كل وحدة قواعدها مبنية على اللي قبلها.",
        "احفظ الكلمات مع أداة التعريف بتاعتها (der/die/das) من أول مرة، مش الكلمة لوحدها.",
        "الاستماع جزء كبير من الدرجة، فسمّع الحوارات أكتر من مرة ورا بعضها."
      ]
    },
    fr2: {
      name: "لغة ثانية — فرنساوي",
      title: "Le français « Clé d’avenir »",
      bullets: [
        "كل درس فيه أجزاء ثابتة: فهم، استماع، تحدث، تفاعل، قراءة، كتابة، وتدريب صوتي. ما تتخطاش الاستماع.",
        "رمز JRE معناه «برّر استنتاجك بالدليل»، فالامتحان بيسألك ليه، مش إيه بس.",
        "الفرنساوي فيه قاموس كلمات في آخر الكتاب، استخدمه في المراجعة بدل ما تجمع كلمات متفرقة."
      ]
    }};
  var CORE = ["اللغة العربية", "اللغة الأجنبية الأولى", "التاريخ", "الثقافة المالية"];
  var CORE_SUBJ = ["ar", "en", "hist", "fin"];
  var ELECTIVE_SUBJ = { physics: "phy", math: "math", chem: "chem", prog: "prog",
                        psych: "psych", acc: "acc", lang2: null, mgmt: "mgmt" };
  var state = { track: null, elective: null };
  var STORE_KEY = "merakmeen-choice";
  function cookieRaw(k) {
    try {
      var m = document.cookie.match(new RegExp("(?:^|; )" + k + "=([^;]*)"));
      return m ? decodeURIComponent(m[1]) : "";
    } catch (e) { return ""; }
  }
  function loadSaved() {
    var raw = "";
    try { raw = localStorage.getItem(STORE_KEY) || ""; } catch (e) { raw = ""; }
    if (!raw) raw = cookieRaw(STORE_KEY);
    if (!raw) return {};
    try {
      var v = JSON.parse(raw);
      if (v && TRACKS[v.track]) {
        if (!v.elective || TRACKS[v.track].electives.indexOf(v.elective) !== -1) return v;
        return { track: v.track, elective: null };
      }
    } catch (e) {}
    return {};
  }
  function saveChoice() {
    var raw = JSON.stringify({ track: state.track, elective: state.elective });
    try { localStorage.setItem(STORE_KEY, raw); } catch (e) {}
    try {
      var d = new Date(); d.setTime(d.getTime() + 365 * 864e5);
      document.cookie = STORE_KEY + "=" + encodeURIComponent(raw) + "; expires=" + d.toUTCString() + "; path=/; SameSite=Lax";
    } catch (e) {}
    try { document.dispatchEvent(new CustomEvent("mk:choice")); } catch (e) {}
  }
  var SAVED = loadSaved();
  var views = {
    welcome: document.getElementById("view-welcome"),
    track: document.getElementById("view-track"),
    guide: document.getElementById("view-guide"),
    material: document.getElementById("view-material"),
    quiz: document.getElementById("view-quiz"),
    plan: document.getElementById("view-plan"),
    invite: document.getElementById("view-invite"),
    progress: document.getElementById("view-progress"),
    contact: document.getElementById("view-contact"),
    assess: document.getElementById("view-assess"),
    research: document.getElementById("view-research"),
    lesson: document.getElementById("view-lesson")
  };
  try { window.MKshow = show; } catch (e) {}
  var VIEW_META = {
    assess: ["التقييمات الأسبوعية من الوزارة — مراكمين بكالوريا",
      "التقييمات الأسبوعية الرسمية للصف الثاني بكالوريا، مادة مادة وأسبوع أسبوع، من كتاب الأداءات والتقييمات اللي بتنزله وزارة التربية والتعليم."],
    research: ["المشروعات البحثية في البكالوريا — المواعيد والدرجات — مراكمين بكالوريا",
      "كل اللي طالب تانية بكالوريا محتاج يعرفه عن المشروعات البحثية: مواعيد الجلسات، حجم التقرير، الـ١٥ درجة، وقايمة شيك يعلّم عليها."],
    welcome: ["مراكمين بكالوريا — دليل الطالب اللي المنهج متراكم عليه",
      "اختار مسارك في تانية بكالوريا، اعرف مادتك التخصصية، وابدأ من نقطة واضحة — ملخصات مكتوبة من كتب الوزارة الرسمية وأسئلة على نمط الامتحان."],
    track: ["مسارك ومادتك التخصصية — مراكمين بكالوريا",
      "كل مسار في تانية بكالوريا ومواده التخصصية: طب وعلوم حياة، هندسة وعلوم حاسب، آداب وفنون، إدارة أعمال، مع حالة الملخصات في كل مادة."],
    guide: ["خطة المذاكرة للمتراكمين — مراكمين بكالوريا",
      "خطة عملية للي المنهج متراكم عليه: الخطوات، تقسيم اليوم، مادة بمادة، وأول أسبوع بالتفصيل."],
    material: ["الملخصات — مراكمين بكالوريا",
      "ملخصات دروس تانية بكالوريا مكتوبة بكلامنا من كتب الوزارة الرسمية، مع رقم الصفحة ولينك الكتاب الأصلي تحت كل درس."],
    lesson: ["درس — مراكمين بكالوريا",
      "درس واحد في تانية بكالوريا: الشرح والفيديو والأسئلة وسطر المصدر في صفحة واحدة."],
    quiz: ["أسئلة على نمط الامتحان — مراكمين بكالوريا",
      "أسئلة اختيار من متعدد وأسئلة مقالية بإجابات متوقعة على نمط الامتحان، لكل المواد اللي على الموقع."],
    plan: ["جدولي — مراكمين بكالوريا",
      "اعمل جدول مذاكرة حقيقي: اكتب ساعاتك الفاضية، علّم الدروس اللي وراك بأسمائها، وطلع جدول يوم بيوم تقدر تعدّله."],
    progress: ["تقدمي — مراكمين بكالوريا",
      "لوحة تقدمك انت بس على جهازك: نسبة اللي خلصته من دروس موادك، الوقت اللي قعدته على الموقع، وكارت تقدم تنزّله صورة وتبعته لمعلمك."],
    invite: ["دعوة صحابك — مراكمين بكالوريا",
      "ابعت كود الدعوة لصحابك اللي المنهج متراكم عليهم، وافتح مزايا إضافية على الموقع."],
    contact: ["اتصل بنا — مراكمين بكالوريا",
      "صفحة تواصل: اكتب اسمك والدرس والمشكلة، والرسالة بتوصل على إيميل المسؤول."],
  };
  function setMeta(name) {
    var m = VIEW_META[name];
    if (!m) return;
    var sj = window.__mkSubj;
    if (sj && sj.name && (name === "material" || name === "quiz")) {
      m = name === "material"
        ? ["ملخصات " + sj.name + " لتانية بكالوريا — مراكمين بكالوريا",
           "ملخصات دروس " + sj.name + " لتانية بكالوريا (الصف الثاني الثانوي) مكتوبة بكلامنا من " + (sj.book || "كتب الوزارة") + "، بترتيب الكتاب ومع رقم صفحة كل درس."]
        : ["أسئلة " + sj.name + " على نمط الامتحان — مراكمين بكالوريا",
           "أسئلة اختيار من متعدد وأسئلة مقالية بإجابات على نمط الامتحان في " + sj.name + " لتانية بكالوريا، مع شرح سبب الإجابة."];
    }
    document.title = m[0];
    var d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute("content", m[1]);
    var ot = document.querySelector('meta[property="og:title"]');
    if (ot) ot.setAttribute("content", m[0]);
    var od = document.querySelector('meta[property="og:description"]');
    if (od) od.setAttribute("content", m[1]);
    var tw = document.querySelector('meta[name="twitter:title"]');
    if (tw) tw.setAttribute("content", m[0]);
    var td = document.querySelector('meta[name="twitter:description"]');
    if (td) td.setAttribute("content", m[1]);
  }
  function show(name, opts) {
    Object.keys(views).forEach(function (k) {
      if (views[k]) views[k].hidden = k !== name;
    });
    if (name === "welcome") {
      try { document.documentElement.removeAttribute("data-returning"); } catch (e) {}
      var wr = document.getElementById("welcome-rest");
      if (wr) wr.hidden = false;
    }
    document.body.dataset.view = name;
    Array.prototype.forEach.call(document.querySelectorAll(".tabs .tab"), function (b) {
      if (b.dataset && b.dataset.go) b.classList.toggle("is-on", b.dataset.go === name);
    });
    document.getElementById("guide-nav").hidden = name !== "guide";
    document.getElementById("nav-tracks").hidden = name === "welcome";
    setMeta(name);
    try {
      if (name !== "lesson" && !/^#\/lesson\//.test(location.hash) && location.hash !== "#/" + name) {
        history.replaceState(null, "", "#/" + name);
      }
    } catch (e) {}
    document.dispatchEvent(new CustomEvent("mk:view", { detail: name }));
    if (!opts || opts.scroll !== false) window.scrollTo(0, 0);
  }
  function renderTrack(key) {
    var t = TRACKS[key];
    if (!t) return;
    state.track = key;
    if (SAVED.track !== key) { SAVED.track = key; saveChoice(); }
    state.elective = (SAVED.track === key && t.electives.indexOf(SAVED.elective) !== -1) ? SAVED.elective : null;
    document.getElementById("tv-name").textContent = t.name;
    document.getElementById("tv-lede").textContent = t.lede;
    var core = document.getElementById("tv-core");
    core.innerHTML = "";
    CORE.forEach(function (c, ci) {
      var li = document.createElement("li");
      li.textContent = c;
      if (CORE_SUBJ[ci]) li.setAttribute("data-subj", CORE_SUBJ[ci]);
      core.appendChild(li);
    });
    var box = document.getElementById("tv-electives");
    box.innerHTML = "";
    t.electives.forEach(function (id) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "elective";
      b.dataset.elective = id;
      b.setAttribute("data-subj", ELECTIVE_SUBJ[id] || id);
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<span class="elective-name">' + ELECTIVES[id].name + "</span>" +
                    '<span class="elective-hint">' + ELECTIVES[id].title + "</span>";
      box.appendChild(b);
    });
    document.getElementById("tv-choice").textContent = "لسه مختارتش.";
    if (state.elective) selectElective(state.elective);
    saveChoice();
    renderStatus();
    show("track");
  }
  function selectElective(id) {
    if (!ELECTIVES[id]) return;
    state.elective = id;
    Array.prototype.forEach.call(document.querySelectorAll(".elective"), function (b) {
      var on = b.dataset.elective === id;
      b.classList.toggle("is-selected", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.getElementById("tv-choice").textContent = "اخترت: " + ELECTIVES[id].name + ".";
    saveChoice();
    renderElectiveCard();
    renderStatus();
  }
  var SUBJ_OF_ELECTIVE = { physics: "phy", math: "math", prog: "prog", psych: "psych", acc: "acc", mgmt: "mgmt", it2: "it2", de2: "de2", fr2: "fr2" };
  var AR_D = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_D[+d]; }); }
  document.addEventListener("mk:content", function () { try { renderStatus(); } catch (e) {} });
  function renderStatus() {
    var el = document.getElementById("tv-status");
    if (!el) return;
    if (!window.MK_CONTENT) {
      el.hidden = true;
      if (window.MKNeedContent) window.MKNeedContent(function () { renderStatus(); });
      return;
    }
    var C = window.MK_CONTENT;
    function subj(key) {
      if (!C || !key) return null;
      for (var i = 0; i < C.subjects.length; i++) if (C.subjects[i].key === key) return C.subjects[i];
      return null;
    }
    var out;
    if (state.elective) {
      var s = subj(SUBJ_OF_ELECTIVE[state.elective]);
      var nm = ELECTIVES[state.elective].name;
      if (s && s.lessons.length) {
        var READY = {
          prog: "١٤ درس مكتوبين من الكتاب الرسمي (الفصول ١–٤ كاملة).",
          psych: "١٢ درس مكتوبين من الكتاب الرسمي (الوحدات التلاتة كاملة).",
          acc: "٣١ درس مكتوبين من الكتاب الرسمي (الوحدات ١–٥ كاملة).",
          phy: "٢٣ درس مكتوبين من الكتاب الرسمي (الترم الأول كامل)، وكل درس فيه مسألة محلولة وتدريبات.",
          math: "٢٣ درس مكتوبين من الكتاب الرسمي (الفصول ١–٤)، وكل درس فيه مسألة محلولة وتدريبات."
        };
        out = "الملخصات جاهزة لمادة " + nm + ": " + (READY[SUBJ_OF_ELECTIVE[state.elective]] || (arNum(s.lessons.length) + " دروس من الكتاب الرسمي."));
      } else {
        out = "مادة " + nm + ": الملخصات لسه مش مضافة على الموقع. هنكتبها من الكتاب الرسمي بعد ما نقراه — مش من دماغنا.";
      }
    } else {
      out = "الملخصات الجاهزة دلوقتي: عربي، تاريخ، إنجليزي، وثقافة مالية — وكل مادة تخصصية منشورة عندنا بتظهر لصاحب مسارها.";
    }
    el.textContent = out;
    el.hidden = false;
  }
  function renderElectiveCard() {
    var tag = document.getElementById("elective-tag");
    var title = document.getElementById("elective-title");
    var list = document.getElementById("elective-list");
    if (!tag || !title || !list) return;
    list.innerHTML = "";
    if (!state.elective) {
      tag.textContent = "المادة التخصصية";
      title.textContent = "اختار مادتك التخصصية";
      var li0 = document.createElement("li");
      li0.textContent = "ارجع لصفحة المسار واختار مادتك التخصصية، وهنا هيظهر كارت النصايح بتاعها.";
      list.appendChild(li0);
    } else {
      var e = ELECTIVES[state.elective];
      tag.textContent = e.name;
      title.textContent = e.title;
      e.bullets.forEach(function (b) {
        var li = document.createElement("li");
        li.textContent = b;
        list.appendChild(li);
      });
    }
    updateGuideHeader();
    if (window.MerakmeSearch) window.MerakmeSearch.rebuild();
  }
  function updateGuideHeader() {
    var el = document.getElementById("guide-eyebrow");
    if (!el) return;
    var bits = ["لتانية بكالوريا"];
    var trackName = state.track ? TRACKS[state.track].name : "";
    if (trackName) bits.push(trackName);
    if (state.elective && trackName.indexOf(ELECTIVES[state.elective].name) === -1) {
      bits.push(ELECTIVES[state.elective].name);
    }
    el.textContent = bits.join(" · ");
  }
  document.addEventListener("click", function (e) {
    var go = e.target.closest("[data-go]");
    if (go) {
      e.preventDefault();
      var dest = go.dataset.go;
      show(dest);
      if (e.detail > 0) { try { go.blur(); } catch (errBlur) {} }
      if (dest === "welcome") {
        var wgrid = document.getElementById("welcome-rest");
        if (wgrid) setTimeout(function () { try { wgrid.scrollIntoView({ block: "start" }); } catch (err) {} }, 60);
      }
      return;
    }
    var tr = e.target.closest("[data-track]");
    if (tr) {
      renderTrack(tr.dataset.track);
      return;
    }
    var el = e.target.closest("[data-elective]");
    if (el) {
      selectElective(el.dataset.elective);
      return;
    }
    if (e.target.closest("#tv-start")) {
      updateGuideHeader();
      show("guide");
      return;
    }
  });
  function initSearch() {
    var input = document.getElementById("q");
    var clearBtn = document.getElementById("q-clear");
    var status = document.getElementById("q-status");
    if (!input || !status) return null;
    var ITEM_SELECTOR = [
      ".truth",
      ".step",
      ".block",
      ".subject",
      ".drop-list > li",
      ".keep-card",
      ".week-table tbody tr"
    ].join(", ");
    var items = [];
    var sections = Array.prototype.slice.call(document.querySelectorAll("#view-guide .section"));
    function norm(str) {
      return str
        .toLowerCase()
        .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
        .replace(/\u0649/g, "\u064A")
        .replace(/\u0629/g, "\u0647")
        .replace(/[\u064B-\u0652\u0670\u0640]/g, "\u0020");
    }
    function words(q) {
      return norm(q).split(/\s+/).filter(function (w) { return w.length > 0; });
    }
    function collect() {
      items = Array.prototype.slice.call(document.querySelectorAll(ITEM_SELECTOR));
      items.forEach(function (el) {
        el.classList.remove("is-hidden");
        clearMarks(el);
        el.dataset.text = norm(el.textContent);
      });
    }
    function clearMarks(root) {
      var marks = root.querySelectorAll("mark.hl");
      if (!marks.length) return;
      Array.prototype.forEach.call(marks, function (m) {
        m.replaceWith(document.createTextNode(m.textContent));
      });
      root.normalize();
    }
    function highlight(root, list) {
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          if (!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (node) {
        var text = node.nodeValue;
        var hay = norm(text);
        var ranges = [];
        list.forEach(function (w) {
          var i = 0;
          while ((i = hay.indexOf(w, i)) !== -1) {
            ranges.push([i, i + w.length]);
            i += w.length;
          }
        });
        if (!ranges.length) return;
        ranges.sort(function (a, b) { return a[0] - b[0]; });
        var merged = [];
        ranges.forEach(function (r) {
          var last = merged[merged.length - 1];
          if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
          else merged.push([r[0], r[1]]);
        });
        var frag = document.createDocumentFragment();
        var pos = 0;
        merged.forEach(function (r) {
          if (r[0] > pos) frag.appendChild(document.createTextNode(text.slice(pos, r[0])));
          var m = document.createElement("mark");
          m.className = "hl";
          m.textContent = text.slice(r[0], r[1]);
          frag.appendChild(m);
          pos = r[1];
        });
        if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
        node.replaceWith(frag);
      });
    }
    var AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
    function ar(n) {
      return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
    }
    function countLabel(n, q) {
      if (n === 0) return "مفيش نصيحة فيها «" + q + "». جرّب كلمة تانية زي: فيزيا، نوم، امتحانات.";
      if (n === 1) return "نتيجة واحدة لـ «" + q + "»";
      if (n === 2) return "نتيجتين لـ «" + q + "»";
      if (n <= 10) return ar(n) + " نتائج لـ «" + q + "»";
      return ar(n) + " نتيجة لـ «" + q + "»";
    }
    function reset() {
      items.forEach(function (el) {
        el.classList.remove("is-hidden");
        clearMarks(el);
      });
      sections.forEach(function (s) { s.classList.remove("is-filtered-out"); });
      document.body.classList.remove("is-searching");
      status.hidden = true;
      status.textContent = "";
      status.classList.remove("is-empty");
      clearBtn.hidden = true;
    }
    function run() {
      var q = input.value.trim();
      if (!q) { reset(); return; }
      var list = words(q);
      if (!list.length) { reset(); return; }
      var total = 0;
      var strict = items.some(function (el) {
        return list.every(function (w) { return el.dataset.text.indexOf(w) !== -1; });
      });
      items.forEach(function (el) {
        var hay = el.dataset.text;
        var hit = strict
          ? list.every(function (w) { return hay.indexOf(w) !== -1; })
          : list.some(function (w) { return hay.indexOf(w) !== -1; });
        clearMarks(el);
        if (hit) {
          total++;
          el.classList.remove("is-hidden");
          highlight(el, list);
        } else {
          el.classList.add("is-hidden");
        }
      });
      sections.forEach(function (s) {
        var own = s.querySelectorAll(ITEM_SELECTOR);
        if (!own.length) return;
        var visible = 0;
        Array.prototype.forEach.call(own, function (el) {
          if (!el.classList.contains("is-hidden")) visible++;
        });
        s.classList.toggle("is-filtered-out", visible === 0);
      });
      document.body.classList.add("is-searching");
      status.textContent = countLabel(total, q);
      status.classList.toggle("is-empty", total === 0);
      status.hidden = false;
      clearBtn.hidden = false;
    }
    var t;
    input.addEventListener("input", function () {
      clearTimeout(t);
      t = setTimeout(run, 120);
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        input.value = "";
        run();
        input.blur();
      }
    });
    clearBtn.addEventListener("click", function () {
      input.value = "";
      run();
      input.focus();
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-q]"), function (chip) {
      chip.addEventListener("click", function () {
        input.value = chip.getAttribute("data-q");
        run();
        document.getElementById("search").scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    collect();
    return {
      rebuild: function () {
        var q = input.value.trim();
        collect();
        if (q) run(); else reset();
      }
    };
  }
  window.MerakmeSearch = initSearch();
  if (SAVED.track) {
    state.track = SAVED.track;
    state.elective = SAVED.elective || null;
  }
  renderElectiveCard();
  updateGuideHeader();
  function hasSavedName() {
    var n = "";
    try { n = localStorage.getItem("merakmeen-name") || ""; } catch (e) { n = ""; }
    if (!n) { try { var m = document.cookie.match(/(?:^|; )merakmeen-name=([^;]*)/); n = m ? decodeURIComponent(m[1]) : ""; } catch (e) {} }
    return !!String(n).trim();
  }
  if (SAVED.track && TRACKS[SAVED.track] && hasSavedName()) {
    renderTrack(SAVED.track);
  } else {
    try { document.documentElement.removeAttribute("data-returning"); } catch (e) {}
    show("welcome", { scroll: false });
  }
  document.addEventListener("mk-name-saved", function () {
    if (SAVED.track && TRACKS[SAVED.track]) renderTrack(SAVED.track);
  });
})();
(function () {
  var el = document.getElementById("visit-count");
  if (!el) return;
  var BASE = "https://abacus.jasoncameron.dev";
  var NS = "merakmeen-baccalaureate-2026-12";
  var K = "opens-v2";
  var SEEN = "mk-visited";
  var CACHE = "mk-first-visit-value";
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return String.fromCharCode(1632 + (+d)); }); }
  function show(v) {
    el.textContent = ar(v) + " متصفح فتحوا الموقع لأول مرة";
    el.title = "بيتعد أول زيارة بس لكل متصفح. مش عدد الطلاب، ومش بيميّز بين طالب وروبوت.";
    el.hidden = false;
  }
  var seen = false;
  try { seen = !!localStorage.getItem(SEEN); } catch (e) {}
  var cached = null;
  try { cached = sessionStorage.getItem(CACHE); } catch (e) {}
  if (cached) { show(cached); return; }
  var url = BASE + (seen ? "/get/" : "/hit/") + NS + "/" + K;
  function go() {
    fetch(url, { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && typeof d.value === "number") {
          try { sessionStorage.setItem(CACHE, d.value); } catch (e) {}
          if (!seen) { try { localStorage.setItem(SEEN, "1"); } catch (e) {} }
          show(d.value);
        }
      })
      .catch(function () {});
  }
  if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 2500 });
  else setTimeout(go, 1500);
})();
