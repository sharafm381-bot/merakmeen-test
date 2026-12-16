(function () {
  if (window.__mkTL) return; window.__mkTL = 1;
  var line = null, hideT = 0, lastKey = '';
  var W = /[\p{L}\p{N}\u0600-\u06FF\u0750-\u077F]/u;
  function el() {
    if (line) return line;
    line = document.createElement('div');
    line.id = 'mk-tl';
    line.setAttribute('aria-hidden', 'true');
    line.style.cssText = 'position:absolute;left:0;top:0;width:0;height:2px;border-radius:2px;' +
      'background:#ff8a3d;box-shadow:0 0 8px rgba(255,138,61,.5);pointer-events:none;z-index:2147483000;' +
      'opacity:0;transform:scaleX(0);transform-origin:right center;will-change:transform,opacity';
    document.body.appendChild(line);
    return line;
  }
  function rangeAt(x, y) {
    var r = null;
    if (document.caretRangeFromPoint) r = document.caretRangeFromPoint(x, y);
    else if (document.caretPositionFromPoint) {
      var p = document.caretPositionFromPoint(x, y);
      if (p) { r = document.createRange(); r.setStart(p.offsetNode, p.offset); r.collapse(true); }
    }
    if (!r) return null;
    var n = r.startContainer;
    if (!n || n.nodeType !== 3) return null;
    var t = n.textContent, i = r.startOffset, s = i, e = i;
    while (s > 0 && W.test(t.charAt(s - 1))) s--;
    while (e < t.length && W.test(t.charAt(e))) e++;
    if (e === s) {
      var j = s - 1;
      while (j >= 0 && !W.test(t.charAt(j))) j--;
      if (j < 0) return null;
      e = j + 1; s = j;
      while (s > 0 && W.test(t.charAt(s - 1))) s--;
    }
    var rr = document.createRange();
    rr.setStart(n, s); rr.setEnd(n, e);
    return rr;
  }
  function show(x, y) {
    var rg;
    try { rg = rangeAt(x, y); } catch (err) { return; }
    if (!rg) return;
    var b = rg.getBoundingClientRect();
    if (!b.width || !b.height) return;
    var key = Math.round(b.left) + ':' + Math.round(b.bottom) + ':' + Math.round(b.width);
    var L = el();
    clearTimeout(hideT);
    if (key !== lastKey) {
      lastKey = key;
      L.style.transition = 'none';
      L.style.left = (b.left + window.pageXOffset) + 'px';
      L.style.top = (b.bottom + window.pageYOffset - 3) + 'px';
      L.style.width = b.width + 'px';
      L.style.transform = 'scaleX(0)';
      void L.offsetWidth;
    }
    L.style.transition = 'transform .34s cubic-bezier(.18,.86,.28,1), opacity .3s ease';
    L.style.opacity = '1';
    L.style.transform = 'scaleX(1)';
    hideT = setTimeout(hide, 1800);
  }
  function hide() {
    if (!line) return;
    line.style.opacity = '0';
    line.style.transform = 'scaleX(0)';
    lastKey = '';
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    var t = e.target;
    if (!t || /^(INPUT|TEXTAREA|SELECT|OPTION)$/.test(t.tagName)) return;
    show(e.clientX, e.clientY);
  }, { passive: true, capture: true });
  document.addEventListener('pointerup', function (e) {
    if (e.pointerType !== 'mouse') return;
    var s = window.getSelection();
    if (s && String(s).length) return;
    var t = e.target;
    if (!t || /^(INPUT|TEXTAREA|SELECT|OPTION)$/.test(t.tagName)) return;
    show(e.clientX, e.clientY);
  }, { passive: true, capture: true });
  window.addEventListener('scroll', hide, { passive: true });
  window.addEventListener('resize', hide, { passive: true });
})();
