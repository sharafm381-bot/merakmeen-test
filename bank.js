
(function(){var btns=document.querySelectorAll('.filters button');
btns.forEach(function(b){b.addEventListener('click',function(){
 btns.forEach(function(x){x.classList.remove('on')});b.classList.add('on');
 var t=b.getAttribute('data-f');document.querySelectorAll('.bk-sec').forEach(function(s){
  s.style.display=(t==='all'||s.getAttribute('data-lesson')===t)?'':'none';});
 window.scrollTo({top:0,behavior:'smooth'});});});
document.querySelectorAll('.bk-card').forEach(function(c){
 var opts=c.querySelectorAll('.bk-opt'),ans=c.querySelector('.bk-ans');
 var correct=ans?ans.getAttribute('data-ok'):null;
 opts.forEach(function(o){o.addEventListener('click',function(){
  if(c.classList.contains('shown'))return;
  opts.forEach(function(x){x.classList.remove('sel')});o.classList.add('sel');
  if(correct!==null){opts.forEach(function(x,i){if(String(i)===correct)x.classList.add('ok');});}
  c.classList.add('shown');});});});
})();
