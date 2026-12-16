(function () {
  var HOST = "https://merakmeen-media-24-k7m2.deed.page/media/posters/";
  var MAP = {};
  var names = ["acc-04-02.jpg", "acc-05-02.jpg", "acc-06-02.jpg", "acc-07-02.jpg", "acc-08-02.jpg", "acc-09-02.jpg", "acc-10-02.jpg", "acc-11-03.jpg", "acc-18-02.jpg", "acc-20-02.jpg", "acc-21-02.jpg", "acc-22-02.jpg", "acc-23-02.jpg", "acc-24-02.jpg", "acc-25-02.jpg", "acc-26-02.jpg", "acc-27-02.jpg", "acc-28-02.jpg", "acc-29-02.jpg", "acc-30-02.jpg", "acc-31-02.jpg", "ar-03-02.jpg", "ar-04-02.jpg", "ar-20-02.jpg", "ar-21-02.jpg", "chem-03-02.jpg", "chem-05-02.jpg", "chem-06-02.jpg", "chem-07-02.jpg", "chem-08-02.jpg", "chem-11-02.jpg", "chem-14-02.jpg", "chem-15-02.jpg", "chem-18-02.jpg", "chem-19-02.jpg", "chem-20-02.jpg", "chem-25-02.jpg", "chem-26-02.jpg", "fin-01-02.jpg", "fin-02-02.jpg", "fin-03-02.jpg", "fin-04-02.jpg", "fin-05-02.jpg", "fin-06-02.jpg", "fin-07-02.jpg", "fin-08-02.jpg", "fin-09-02.jpg", "fin-10-02.jpg", "fin-11-02.jpg", "fin-12-02.jpg", "fin-13-02.jpg", "fin-14-02.jpg", "fin-15-02.jpg", "fin-16-02.jpg", "fin-17-02.jpg", "fin-18-02.jpg", "fin-19-02.jpg", "fin-20-02.jpg", "fin-21-02.jpg", "fin-22-02.jpg", "hist-03-02.jpg", "hist-04-02.jpg", "hist-05-02.jpg", "hist-06-02.jpg", "hist-07-02.jpg", "hist-08-02.jpg", "hist-09-02.jpg", "math-08-02.jpg", "math-13-02.jpg", "math-14-02.jpg", "math-15-02.jpg", "math-17-03.jpg", "math-18-03.jpg", "math-22-02.jpg", "math-23-02.jpg", "mgmt-05-02.jpg", "mgmt-06-02.jpg", "mgmt-07-02.jpg", "mgmt-08-02.jpg", "mgmt-09-02.jpg", "mgmt-10-02.jpg", "mgmt-11-02.jpg", "mgmt-12-02.jpg", "mgmt-13-02.jpg", "mgmt-14-02.jpg", "mgmt-15-02.jpg", "mgmt-16-02.jpg", "phy-20-02.jpg", "phy-21-02.jpg", "phy-22-02.jpg", "phy-23-02.jpg", "prog-05-02.jpg", "prog-06-02.jpg", "prog-07-02.jpg", "prog-08-02.jpg", "prog-11-02.jpg", "prog-12-02.jpg", "prog-13-02.jpg", "prog-14-02.jpg", "psych-06-02.jpg", "psych-07-02.jpg", "psych-08-02.jpg", "psych-11-02.jpg", "psych-12-02.jpg"];
  for (var i = 0; i < names.length; i++) {
    MAP["https://cdn.jsdelivr.net/gh/sharafm381-bot/merakmeen-media@main/clips/" + names[i]] = HOST + names[i];
  }
  function strip(u) { return u ? u.split("?")[0] : u; }
  function fix() {
    var nodes = document.querySelectorAll('img[src*="cdn.jsdelivr.net"], video[poster*="cdn.jsdelivr.net"], source[src*="cdn.jsdelivr.net"]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i], attr = el.tagName === "VIDEO" ? "poster" : "src";
      var cur = strip(el.getAttribute(attr));
      var to = MAP[cur];
      if (to) el.setAttribute(attr, to + "?v=20261215T0558");
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fix);
  else fix();
  window.addEventListener("load", fix);
  setTimeout(fix, 400);
  setTimeout(fix, 1200);
})();
