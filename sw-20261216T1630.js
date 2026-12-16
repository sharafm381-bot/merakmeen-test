/* sw3.js — خدمة العمل أوفلاين + تحديث فوري
   نسخة الكاش بتتغيّر مع كل نشرة (bump-sw.mjs بيكتبها)، والقديم بيتشال في activate.
   الاستراتيجية:
   - التنقّل (HTML): الشبكة الأول، ولو مفيش نت نعرض index.html من الكاش.
   - ملفات الكود والستايل (js/css): الشبكة الأول كمان، عشان أي تعديل يبان من أول تحميل.
   - الأيقونات والخطوط: الكاش الأول (مش بتتغير كتير).
   - أي حاجة برة الموقع (عداد الزوار، أي فيديو يوتيوب) بتعدي زي ما هي.
*/
/* اسم الكاش بيتولّد من البيلد اللي في اللينك نفسه (sw3.js?v=BUILD) — مش ثابت، فمستحيل يتأخر عن البيلد */
var BUILD = "20261216T1630";
var CACHE = "merakmeen-" + BUILD + "-sw";
var CORE = [
  "./",
  "./index.html",
  "./styles.css",
  "./theme-dark.css",
  "./script.js",
  "./learn.js",
  "./parts.js",
  "./dictation.js",
  "./motivation.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./fonts/cairo-400-900.woff2"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(new Request(u, { cache: "reload" })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k === CACHE) return null;
        return caches.delete(k).then(function () { return k; });
      })).then(function (gone) {
        var removed = gone.filter(Boolean);
        self.__mkRemoved = removed;
        return self.clients.matchAll({ type: "window" }).then(function (cs) {
          cs.forEach(function (c) { try { c.postMessage({ type: "mk-sw-activated", build: BUILD, cache: CACHE, removed: removed }); } catch (err) {} });
        });
      });
    }).then(function () { return self.clients.claim(); })
  );
});

function fetchWithTimeout(u, ms) {
  /* الشبكة الأول بمهلة قصيرة: لو الشبكة بطيئة بنجيب نسخة الشبكة برضه، والكاش بس لو مفيش نت خالص */
  return new Promise(function (resolve, reject) {
    var done = false;
    var ctl = ("AbortController" in self) ? new AbortController() : null;
    var t = setTimeout(function () { if (ctl) ctl.abort(); }, ms);
    fetch(u, { cache: "no-store", credentials: "same-origin", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { done = true; clearTimeout(t); resolve(r); })
      .catch(function (err) { clearTimeout(t); if (!done) reject(err); });
  });
}

function isCode(url) {
  return /\.(?:js|css|json|webmanifest)$/.test(url.pathname);
}
function isStatic(url) {
  return /\.(?:png|jpg|jpeg|webp|svg|ico|woff2?|ttf)$/.test(url.pathname);
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  /* التنقّل: الشبكة الأول دايماً، وبطلب مكسور الكاش (v=BUILD) عشان الـCDN ما يقدّمش نسخة قديمة.
     الكاش بيتستخدم بس لما مفيش نت. */
  if (req.mode === "navigate") {
    var u = req.url;
    try { var uu = new URL(req.url); uu.searchParams.set("v", BUILD); u = uu.toString(); } catch (e) {}
    e.respondWith(
      fetchWithTimeout(u, 3000)
        .then(function (r) {
          if (r && r.ok && r.type === "basic") {
            var copy = r.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function () {}); }).catch(function () {});
          }
          return r;
        })
        .catch(function () {
          return caches.open(CACHE).then(function (c) {
            return c.match(req, { ignoreSearch: true }).then(function (h) {
              return h || c.match("./index.html").then(function (i) { return i || c.match("./"); });
            });
          });
        })
    );
    return;
  }

  /* الكود والستايل: الشبكة الأول، والكاش احتياطي */
  if (isCode(url)) {
    e.respondWith(
      fetch(req).then(function (r) {
        if (r && r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
        return r;
      }).catch(function () { return caches.match(req); })
    );
    return;
  }

  /* الأيقونات والخطوط: الكاش الأول */
  if (isStatic(url)) {
    e.respondWith(
      caches.match(req).then(function (cached) {
        if (cached) return cached;
        return fetch(req).then(function (r) {
          if (r && r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
          return r;
        });
      })
    );
    return;
  }

  /* الباقي (زي ملفات mp4): شبكة الأول من غير تخزين */
  e.respondWith(fetch(req).catch(function () { return caches.match(req); }));
});
