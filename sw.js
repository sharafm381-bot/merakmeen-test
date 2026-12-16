/* sw.js — نسخة تنضيف. الـworker القديم ده كان بيخزّن الصفحات ويرجّعها من الكاش،
   فخلّيناه يمسح كل الكاشات ويلغي نفسه، وأي متصفح لسه عليه نسخة قديمة يتنضّف أول تحديث.
   الخدمة الفعلية بقت على sw3.js */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) { return caches.delete(k).catch(function () {}); }));
    }).then(function () { return self.registration.unregister(); })
      .then(function () { return self.clients.matchAll({ type: "window" }); })
      .then(function (cs) { cs.forEach(function (c) { try { c.navigate(c.url); } catch (err) {} }); })
      .catch(function () {})
  );
});
self.addEventListener("fetch", function () { /* مفيش اعتراض — كل حاجة من الشبكة */ });
