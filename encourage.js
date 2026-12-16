(function () {
  "use strict";
  var D = {"s1":["انت داخل متأخر. ده مش نفس حاجة إنك داخل غلط.","اللي وراك مش جبل، ده قايمة. والقوايم بتتقفل سطر سطر.","مش مطلوب منك تلحق كل حاجة النهاردة. مطلوب منك درس واحد وتقفله.","لو قعدت تحسب فاتك كام يوم، هتكسب يوم جديد فات. اقفل الحساب وافتح درس.","الفرق بينك وبين اللي فاتح قبلك مش دماغه. فرق الساعات اللي قعدها، وانت لسه بتحسب.","مفيش حد بدأ من أول المنهج. كل واحد بدأ من الحتة اللي كان واقف فيها.","خش عشان تبدأ، مش عشان تحس إنك بدأت.","الموقع ده مش هيذاكر مكانك. هو هيوصلك لأول درس، والباقي انت.","خد نفس. المنهج متراكم وانت لسه موجود. الاتنين صح، والتاني هو اللي بيتحرك.","مش عارف هتلحق ولا لأ؟ ولا أنا. بس عارف إن اللي بيبدأ النهاردة بيبقى أقرب بكرة."],"s2":["الملل مش دليل إنك مش فاهم. هو دليل إنك قاعد بقالك وقت، وده اللي بيبان في النتيجة.","عينك سرحت تلات مرات في نفس الصفحة؟ خد خمس دقايق وارجع. مش هتخسر، هتكسب تركيز.","الجزء اللي بتقفزه عشان ممل هو غالبًا اللي بيتسأل عليه.","لو دماغك راحت لـ«هخلص امتى»، ارجع للسؤال الصح: «فاضل إيه في الصفحة دي؟»","مش لازم تكون مبسوط وانت بتذاكر. كفاية إنك قاعد.","خلصت نص الدرس؟ يبقى خلصت نص درس. ده رقم حقيقي، متصغّرش فيه.","الحفظ اللي حاسس إنه مش داخل، داخل. دماغك بتخزّن، بس مش بتبعتلك إشعار.","زهقت من الدرس؟ غيّر الدرس مش الخطة. خد عربي نص ساعة وارجع للي انت فيه.","أصعب حاجة في المذاكرة مش المحتوى. أصعب حاجة إنك تفضل قاعد.","مفيش حد بيذاكر وهو مركز ١٠٠٪. المذاكرة الحقيقية فيها سرحان وشوية ملل وكمّلة."],"s3":["فات يوم؟ الفرق كله إنك متخليش اليوم يبقى أسبوع.","الخطة اللي بتتأخر بتتظبط. الخطة اللي بتتساب بتبقى كلام في نوت.","الأسبوع فات من غير ما تخلص حاجة؟ المشكلة في حجم الخطة مش فيك. صغّرها لنص ساعة.","انت متأخر عن الجدول، مش عن نفسك. الجدول بيتعدل.","اللي خلّص مادة في شهر مش عبقري. هو بس ماخلاش يوم يعدي من غير سطر.","مفيش عقوبة على اليوم اللي ضاع غير إنك تسيبه وراك. امشي من بكرة.","محدش طالب منك تبدأ من أول السنة. ابدأ من الدرس اللي انت واقف عنده.","لو حاسس إنك اتأخرت أوي، يبقى انت لسه شايف الطريق. اللي ساب خالص مش بيحس بحاجة.","التأخير بيكبر في دماغك أكتر من الورق. اقعد اكتب اللي فاضل، هتلاقيه أقل من الخوف اللي حاسس بيه.","المتراكم اللي عدّى مش اللي لحق كل حاجة. اللي مسابش."],"s4":["قبل الامتحان متفتحش حاجة جديدة. اقفل اللي انت فاهمه.","المراجعة مش إعادة قراية. المراجعة إنك تسأل نفسك وتغلط هنا بدل هناك.","داخل وانت حاسس إنك ناسي كل حاجة؟ طبيعي. الورقة بتفتح الذاكرة.","سؤال صعب مش معناه إنك ضعت. معناه إنك محتاج دقيقة زيادة، وخدها.","سيب اللي متعرفهوش لآخره، وخد اللي تعرفه الأول. الدرجات اللي في إيدك أضمن.","الامتحان بيسأل عن المنهج، مش عن الأيام اللي فاتت.","مش مطلوب منك الدرجة النهائية. مطلوب اللي انت قادر عليه، وده رقم انت عارفه.","نام قبل الامتحان. ساعة حفظ وانت ماسخ مش هتساوي حاجة قصاد دماغ صاحية.","اللي عملته هو اللي هيبان. مش هيزيد بالقلق ولا هيقل بالراحة.","خش وانت عارف حاجة واحدة: انت قعدت وذاكرت. ده اللي بيدخل بيه الواحد."],"counter":["خلصت ٣ من ٤٦. تلاتة أحسن من صفر، وده مش كلام تشجيع، ده حساب.","كل علامة صح بتقصّر القايمة. القايمة هي اللي بتخوّف، مش المنهج.","العداد ده مش بيهدّدك. هو بس بيوريك اللي انت عملته فعلاً.","الرقم مش هيقف. الأيام اللي بتعدي بتحركه، مش انت اللي لازم تفضل متحمس."],"hadith":[{"n":"١","title":"طلب العلم","matn":"مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ","src":"رواه مسلم — صحيح مسلم ٢٦٩٩ (كتاب الذكر والدعاء والتوبة والاستغفار، باب فضل الاجتماع على تلاوة القرآن)، من حديث أبي هريرة، وهو جزء من حديث أطول. sunnah.com/muslim:2699","line":"انت مش محتاج تبقى شاطر عشان تبدأ. انت بس محتاج تسلك الطريق، والباقي بيتسهّل.","link":"sunnah.com/muslim:2699"},{"n":"٢","title":"الفهم رزق","matn":"مَنْ يُرِدِ اللَّهُ بِهِ خَيْرًا يُفَقِّهْهُ فِي الدِّينِ","src":"متفق عليه — صحيح البخاري ٧١ (كتاب العلم)، وصحيح مسلم ١٠٣٧، من حديث معاوية. sunnah.com/bukhari:71","line":"لو الفهم مقفول عليك، متفسّرهاش إنك مش بتفهم. الفهم رزق بيتطلب، وارجع للدرس تاني.","link":"sunnah.com/bukhari:71"},{"n":"٣","title":"التعب مش رايح هدر","matn":"مَا يُصِيبُ الْمُسْلِمَ مِنْ نَصَبٍ وَلاَ وَصَبٍ وَلاَ هَمٍّ وَلاَ حُزْنٍ وَلاَ أَذًى وَلاَ غَمٍّ حَتَّى الشَّوْكَةِ يُشَاكُهَا، إِلاَّ كَفَّرَ اللَّهُ بِهَا مِنْ خَطَايَاهُ","src":"متفق عليه — صحيح البخاري ٥٦٤١ (كتاب المرضى)، وصحيح مسلم ٢٥٧٣، من حديث أبي سعيد الخدري وأبي هريرة. sunnah.com/bukhari:5641","line":"التعب والملل والصداع اللي في المذاكرة مش بيروحوا هدر، ليهم عند ربنا حساب.","link":"sunnah.com/bukhari:5641"},{"n":"٤","title":"لا تعجز","matn":"احْرِصْ عَلَى مَا يَنْفَعُكَ وَاسْتَعِنْ بِاللَّهِ وَلاَ تَعْجِزْ","src":"رواه مسلم — صحيح مسلم ٢٦٦٤ (كتاب القدر)، من حديث أبي هريرة، وهو جزء من حديث أطول. sunnah.com/muslim:2664","line":"متقولش «أنا اتأخرت خلاص». اعمل اللي ينفعك النهاردة، واستعين بالله، ومتقولش مش قادر.","link":"sunnah.com/muslim:2664"},{"n":"٥","title":"الصحة والفراغ","matn":"نِعْمَتَانِ مَغْبُونٌ فِيهِمَا كَثِيرٌ مِنَ النَّاسِ، الصِّحَّةُ وَالْفَرَاغُ","src":"رواه البخاري — صحيح البخاري ٦٤١٢ (كتاب الرقاق)، من حديث ابن عباس. sunnah.com/bukhari:6412","line":"لسه معاك صحة ووقت. اللي عدّى عدّى، واللي في إيدك النهاردة هو اللي بيتحسب.","link":"sunnah.com/bukhari:6412"},{"n":"٦","title":"سدد وقارب","matn":"سَدِّدُوا وَقَارِبُوا، وَاعْلَمُوا أَنْ لَنْ يُدْخِلَ أَحَدَكُمْ عَمَلُهُ الْجَنَّةَ، وَأَنَّ أَحَبَّ الأَعْمَالِ أَدْوَمُهَا إِلَى اللَّهِ، وَإِنْ قَلَّ","src":"رواه البخاري — صحيح البخاري ٦٤٦٤ (كتاب الرقاق)، من حديث عائشة. sunnah.com/bukhari:6464","line":"مطلوب منك تسدد وتقارب، مش تجيب النهاية. اللي عملته على قدك هو اللي هيدخل معاك.","link":"sunnah.com/bukhari:6464"}]};
  var K = {
    home: "mk-enc-home",
    lesson: "mk-enc-lesson",
    counter: "mk-enc-counter",
    had: "mk-enc-had",
    lessons: "mk-enc-lessons",
    last: "mk-enc-last",
    exam: "mk-enc-exam-weeks"
  };
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ss(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function num(k, dv) { var v = parseInt(ls(k), 10); return isNaN(v) ? dv : v; }
  function pick(key, pool) {
    if (!pool || !pool.length) return "";
    var i = num(key, -1) + 1;
    if (i >= pool.length) i = 0;
    ss(key, i);
    return pool[i];
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function hadithCard(h) {
    if (!h) return "";
    return '<figure class="enc-had"><blockquote>«' + esc(h.matn) + '»</blockquote>' +
      '<figcaption><b>' + esc(h.title) + '</b> · ' + esc(h.src) + '</figcaption>' +
      (h.line ? '<p class="enc-had-line">' + esc(h.line) + '</p>' : "") + "</figure>";
  }
  function block(id, line, card) {
    return '<div class="enc" data-enc="' + id + '">' + (line ? '<p class="enc-line">' + esc(line) + "</p>" : "") + (card || "") + "</div>";
  }
  function homePool() { return D.s1.concat(D.s3); }
  function lessonPool() { return D.s2.concat(D.s4); }
  function examWeeks() {
    var w = ls(K.exam);
    if (w !== null && w !== "") {
      var n = parseInt(w, 10);
      if (!isNaN(n)) return n;
    }
    try {
      var raw = ls("merakmeen-planner");
      if (raw) {
        var st = JSON.parse(raw);
        var p = parseInt(st && st.weeksLeft, 10);
        if (!isNaN(p) && p > 0) { ss(K.exam, String(p)); return p; }
      }
    } catch (e) {}
    return null;
  }
  function injectHome() {
    var hosts = [];
    var tt = document.querySelector("#view-track .track-top");
    var tw = document.querySelector("#view-track .track-view");
    var wl = document.getElementById("welcome-name");
    if (tt) hosts.push({ host: tw || tt.parentNode, after: tt });
    else if (tw) hosts.push({ host: tw, first: true });
    if (wl && wl.parentNode) hosts.push({ host: wl.parentNode, after: wl });
    if (!hosts.length) return;
    var weeks = examWeeks();
    var line, card;
    if (weeks !== null && weeks <= 2) {
      line = D.s4[Math.max(0, Math.min(D.s4.length - 1, 7))];
      card = hadithCard(D.hadith[5]);
    } else {
      line = pick(K.home, homePool());
      card = hadithCard(D.hadith[num(K.had, 0) % 2]);
      ss(K.had, (num(K.had, 0) + 1) % 2);
    }
    hosts.forEach(function (h) {
      var old = h.host.querySelector('[data-enc="home"]');
      if (old) old.parentNode.removeChild(old);
      var html = block("home", line, card);
      if (h.after) h.after.insertAdjacentHTML("afterend", html);
      else h.host.insertAdjacentHTML("afterbegin", html);
    });
  }
  function injectLesson() {
    var host = document.getElementById("lesson-host");
    if (!host || !host.children.length) return;
    var old = host.querySelector('[data-enc="lesson"]');
    var base = host.textContent.length - (old ? old.textContent.length : 0);
    if (old && old.getAttribute("data-sig") === String(base)) return;
    if (old) old.parentNode.removeChild(old);
    var n = num(K.lessons, 0) + 1;
    ss(K.lessons, n);
    var card = (n % 3 === 0) ? hadithCard(D.hadith[2]) : "";
    host.insertAdjacentHTML("beforeend", block("lesson", pick(K.lesson, lessonPool()), card));
    var fresh = host.querySelector('[data-enc="lesson"]');
    if (fresh) fresh.setAttribute("data-sig", String(base));
  }
  function injectProgress() {
    var body = document.getElementById("prog-body");
    if (!body || !body.children.length) return;
    var old = body.querySelector('[data-enc="progress"]');
    var base = body.textContent.length - (old ? old.textContent.length : 0);
    if (old && old.getAttribute("data-sig") === String(base)) return;
    if (old) old.parentNode.removeChild(old);
    var done = 0, total = 0;
    var line = body.querySelector(".prog-line");
    if (line) {
      var m = String(line.textContent).match(/علّمت على\s*([0-9\u0660-\u0669]+)\s*من\s*([0-9\u0660-\u0669]+)/);
      if (m) {
        function toAscii(s) { return s.replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 1632); }); }
        done = parseInt(toAscii(m[1]), 10) || 0;
        total = parseInt(toAscii(m[2]), 10) || 0;
      }
    }
    var lastRaw = ls(K.last);
    var last = lastRaw ? parseInt(lastRaw, 10) : 0;
    var now = Date.now();
    var returning = last > 0 && (now - last) > 2 * 864e5;
    ss(K.last, String(now));
    var card = hadithCard((done === 0 || returning) ? D.hadith[3] : D.hadith[4]);
    var cLine = pick(K.counter, D.counter);
    if (cLine.indexOf("٣ من ٤٦") > -1) {
      function arNum(x) { return String(x).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
      cLine = cLine.replace("٣ من ٤٦", arNum(done) + " من " + arNum(total));
    }
    body.insertAdjacentHTML("beforeend", block("progress", cLine, card));
    var freshP = body.querySelector('[data-enc="progress"]');
    if (freshP) freshP.setAttribute("data-sig", String(base));
  }
  function runFor(viewId) {
    if (viewId === "view-track" || viewId === "view-welcome") injectHome();
    else if (viewId === "view-lesson") injectLesson();
    else if (viewId === "view-progress") injectProgress();
  }
  function visibleView() {
    var v = document.querySelector(".view:not([hidden])");
    return v ? v.id : "";
  }
  function start() {
    var seen = {};
    var views = [].slice.call(document.querySelectorAll(".view"));
    var mo = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var t = list[i].target;
        if (t && t.id && !t.hidden && !seen[t.id]) { seen[t.id] = 1; runFor(t.id); }
        else if (t && t.id && t.hidden) seen[t.id] = 0;
      }
    });
    views.forEach(function (v) { mo.observe(v, { attributes: true, attributeFilter: ["hidden"] }); });
    ["lesson-host", "prog-body"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) new MutationObserver(function () { if (!el.closest("[hidden]")) runFor(id === "lesson-host" ? "view-lesson" : "view-progress"); })
        .observe(el, { childList: true });
    });
    runFor(visibleView());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
