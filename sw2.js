/* sw2.js — بقى دلوقتي سكربت تنضيف بس.
   النسخة القديمة من الملف ده كانت بتخزّن صفحات التنقّل وترجّعها من الكاش الأول،
   وده كان بيخلّي أي متصفح عالق على نسخة قديمة من الموقع ومش بيشوف أي تحديث.
   الملف ده بيمسح كل الكاشات ويلغي نفسه، وبعدها كل الطلبات بتروح للشبكة عادي.
   (الجديد sw3.js هو المسؤول عن الأوفلاين، وهو شبكة-أول.) */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) { return caches.delete(k).catch(function () {}); }));
    }).then(function () {
      return self.registration.unregister().catch(function () {});
    }).then(function () {
      return self.clients.matchAll({ type: "window" }).then(function (cs) {
        cs.forEach(function (c) { try { c.navigate(c.url); } catch (err) {} });
      });
    }).then(function () { return self.clients.claim(); })
  );
});
