/* إيقاع النزول: الاسم الأول، وبعده المواد واحدة واحدة، وبعدين يهدوا ويبدأوا تاني */
(function(){
  var box = document.getElementById('chips');
  if (!box) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = [
    {t:'عربي',    x:-32, y:32}, {t:'إنجليزي', x:32, y:32},
    {t:'رياضيات', x:-32, y:50}, {t:'فيزياء',  x:32, y:50},
    {t:'تاريخ',   x:0,   y:68}
  ];
  var nameEl = document.querySelector('.brain-name');
  /* نقطة البداية: تحت كلمة «مراكمين بكالوريا» البرتقالي مباشرة */
  function startY(){
    if (!nameEl) return -22;
    var nr = nameEl.getBoundingClientRect(), cr = box.getBoundingClientRect();
    return Math.round(nr.bottom - cr.top + 2);
  }
  var nodes = items.map(function(it, i){
    var el = document.createElement('span');
    el.className = it.cls || 'chip';
    el.textContent = it.t;
    el.style.setProperty('--dx', it.x + 'px');
    el.style.setProperty('--dy', (box.clientHeight * it.y / 100) + 'px');
    el.style.setProperty('--sy', startY() + 'px');
    el.style.top = '0px';
    box.appendChild(el);
    return el;
  });
  function relayout(){
    var sy = startY() + 'px';
    nodes.forEach(function(el, i){
      el.style.setProperty('--dy', (box.clientHeight * items[i].y / 100) + 'px');
      el.style.setProperty('--sy', sy);
    });
  }
  window.addEventListener('resize', relayout);
  if (reduce) { nodes.forEach(function(el){ el.classList.add('in'); }); return; }
  var timers = [];
  function clearAll(){ timers.forEach(clearTimeout); timers = []; }
  var BASE = 140;              /* أول اسم ينزل بعد ~٠٫٢ ثانية من الفتح */
  function cycle(){
    clearAll();
    nodes.forEach(function(el){ el.classList.remove('in','pop','out'); });
    nodes.forEach(function(el, i){
      timers.push(setTimeout(function(){
        el.classList.add('in');
      }, BASE + i * 470));
    });
    window.__mkChipsDone = Date.now();
  }
  window.__mkChipsReplay = cycle;
  cycle();
})();

/* نزول الأقسام: observer واحد لكل قسم، والعناصر تنزل واحدة ورا التانية */
(function(){
  var els = Array.prototype.slice.call(document.querySelectorAll('.rv'));
  if (!els.length) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)){
    els.forEach(function(el){ el.classList.remove('rv'); });
    return;
  }
  Array.prototype.forEach.call(document.querySelectorAll('section, header.hero'), function(sec){
    Array.prototype.slice.call(sec.querySelectorAll('.rv')).forEach(function(el, i){
      el.style.setProperty('--d', (Math.min(i, 6) * 90) + 'ms');
    });
  });
  function settle(el){
    setTimeout(function(){ el.classList.remove('rv','in'); el.style.removeProperty('--d'); }, 1500);
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if (!en.isIntersecting) return;
      var sec = en.target;
      io.unobserve(sec);
      /* إطارين قبل تشغيل الحركة عشان المتصفح يرسم الحالة الأولى الأول، وإلا الحركة بتتلغي وبتظهر فجأة */
      requestAnimationFrame(function(){ requestAnimationFrame(function(){
        Array.prototype.forEach.call(sec.querySelectorAll('.rv'), function(el){ el.classList.add('in'); settle(el); });
      }); });
    });
  }, {threshold:.12, rootMargin:'0px 0px -8% 0px'});
  Array.prototype.forEach.call(document.querySelectorAll('section, header.hero'), function(sec){ io.observe(sec); });
})();
/* الصفحة تبدأ من فوق (الهيرو) */
(function(){
  var orig=Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView=function(a){
    if(this && this.id==='welcome-rest'){ try{ window.scrollTo({top:0,left:0,behavior:'auto'}); }catch(e){ window.scrollTo(0,0); } return; }
    return orig.apply(this,arguments);
  };
})();

/* منيو أقسام الموقع في الكبسولة */
(function(){
  var b=document.getElementById('nx-burger'), m=document.getElementById('nx-menu');
  if(!b||!m) return;
  function close(){ m.hidden=true; b.setAttribute('aria-expanded','false'); }
  b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation();
    var open=m.hidden; m.hidden=!open; b.setAttribute('aria-expanded', open?'true':'false'); });
  m.addEventListener('click',function(e){ if(e.target.closest('[data-go],a')) close(); });
  document.addEventListener('click',function(e){ if(!m.hidden && !m.contains(e.target) && !b.contains(e.target)) close(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
})();
/* لينكات الكبسولة اللي بتروح لأقسام الرئيسية من أي صفحة داخلية */
(function(){
  function go(id){
    var tab=document.querySelector('.tabs [data-go="welcome"]');
    if(tab && document.body.getAttribute('data-view')!=='welcome') tab.click();
    setTimeout(function(){
      var el=document.getElementById(id);
      if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
    },80);
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-land]'),function(a){
    a.addEventListener('click',function(e){ e.preventDefault(); go(a.getAttribute('data-land')); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('#nx-start,#nx-start-2,a[href="#nx-tracks"]'),function(a){
    a.addEventListener('click',function(e){
      e.preventDefault();
      var rest=document.getElementById('welcome-rest');
      if(rest && rest.hidden) rest.hidden=false;
      var tab=document.querySelector('.tabs [data-go="welcome"]');
      if(tab && document.body.getAttribute('data-view')!=='welcome') tab.click();
      setTimeout(function(){
        var t = document.getElementById('nx-tracks') || document.getElementById('name-form');
        if(!t) return;
        var y = t.getBoundingClientRect().top + (window.scrollY || document.documentElement.scrollTop || 0) - 90;
        try { window.scrollTo({ top: y, behavior: 'smooth' }); } catch (err) { window.scrollTo(0, y); }
      },80);
    });
  });
})();
