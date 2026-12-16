/* تحية شخصية فورية أول ما الصفحة ترسم — الاسم من localStorage، مش مستنيين أي تحميل */
(function () {
  function run() {
  var el = document.getElementById("greet-line");
  var hi = document.querySelector(".welcome-hi");
  if (!el || !hi) return;
  var name = "";
  try { name = localStorage.getItem("merakmeen-name") || ""; } catch (e) {}
  if (!name) { try { var m = document.cookie.match(/(?:^|; )merakmeen-name=([^;]*)/); name = m ? decodeURIComponent(m[1]) : ""; } catch (e) {} }
  name = String(name || "").trim();
  if (!name) return;
  var done = 0, subj = "";
  try {
    var raw = localStorage.getItem("merakmeen-progress");
    if (raw) {
      var p = JSON.parse(raw);
      var d = (p && p.done) || {};
      var keys = Object.keys(d);
      done = keys.length;
      var counts = {};
      keys.forEach(function (k) { var s = k.split(":")[0]; counts[s] = (counts[s] || 0) + 1; });
      var best = "", bn = 0;
      Object.keys(counts).forEach(function (k) { if (counts[k] > bn) { bn = counts[k]; best = k; } });
      subj = best;
    }
  } catch (e) {}
  var NAMES = { ar: "العربي", hist: "التاريخ", en: "الإنجليزي", fin: "الثقافة المالية", phy: "الفيزياء", math: "الرياضيات", chem: "الكيمياء", prog: "البرمجة", psych: "علم النفس", acc: "المحاسبة", mgmt: "إدارة الأعمال", it2: "الإيطالي", de2: "الألماني", fr2: "الفرنساوي" };
  var last = 0;
  try { last = +(localStorage.getItem("merakmeen-last-visit") || 0); } catch (e) {}
  var away = last ? (Date.now() - last) > 20 * 3600 * 1000 : false;
  try { localStorage.setItem("merakmeen-last-visit", String(Date.now())); } catch (e) {}
  var generic = [
    "النهاردة خطوة واحدة كفاية — ابدأ بأصغر درس.",
    "المنهج متراكم، بس إحنا بناخده درس درس.",
    "درس واحد النهاردة أحسن من عشرة بكرة.",
    "خد ٢٠ دقيقة بس واقفل، ده كفاية.",
    "الأسئلة هي اللي بتثبّت، مش القراءة.",
    "ابدأ باللي بتكرهه الأول، هتحس بخفة بعده.",
    "مفيش حد بيخلص المنهج في يوم — حتى اللي بيجيب الدرجة النهائية.",
    "لو تعبان، ذاكر درس واحد بس وخلاص.",
    "اقرا الدرس مرة، وجاوب أسئلته على طول — كده بيثبت.",
    "مش لازم تبدأ من أول المنهج، ابدأ من اللي واقف معاك."
  ];
  var back = [
    "وحشتني — رجعت، تمام.",
    "رجعت بعد غيبة، يلا نكمل من مكانا.",
    "رجعت؟ ده أهم من إنك تبدأ قوي."
  ];
  var pool = away ? back.concat(generic) : generic.slice();
  if (done > 0) {
    pool.push("خلصت " + done + " درس لحد دلوقتي — كمّل على نفس الحال.");
    if (NAMES[subj]) pool.push("فاضلك دروس في " + NAMES[subj] + " — ابدأ بواحد منهم.");
    pool.push("رجّع على درس خلصته وجاوب أسئلته تاني، ده أسرع مذاكرة.");
  }
  var pickIdx = 0;
  try {
    var lastPick = +(localStorage.getItem("merakmeen-greet-last") || -1);
    pickIdx = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && pickIdx === lastPick) pickIdx = (pickIdx + 1) % pool.length;
    localStorage.setItem("merakmeen-greet-last", String(pickIdx));
  } catch (e) { pickIdx = Math.floor(Math.random() * pool.length); }
  hi.textContent = "إزيك يا " + name;
  el.textContent = pool[pickIdx] || generic[0];
  el.hidden = false;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
