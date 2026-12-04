(function(){
'use strict';
var d=document,w=window;
var reduce=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))}
/* progress bar + header + to-top */
var bar=d.createElement('div');bar.className='scroll-progress';bar.setAttribute('aria-hidden','true');d.body.appendChild(bar);
var top=d.createElement('button');top.className='to-top';top.type='button';top.setAttribute('aria-label','Back to top');
top.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
d.body.appendChild(top);
top.addEventListener('click',function(){w.scrollTo({top:0,behavior:reduce?'auto':'smooth'})});
var header=d.querySelector('.header'),ticking=false;
function onScroll(){
  var y=w.pageYOffset||d.documentElement.scrollTop,h=d.documentElement.scrollHeight-w.innerHeight;
  bar.style.transform='scaleX('+(h>0?Math.min(y/h,1):0)+')';
  if(header)header.classList.toggle('scrolled',y>20);
  top.classList.toggle('show',y>700);
  var bg=d.querySelector('.inner-hero-bg');
  if(bg&&!reduce&&y<900)bg.style.translate='0 '+(y*.18)+'px';
  ticking=false;
}
w.addEventListener('scroll',function(){if(!ticking){ticking=true;w.requestAnimationFrame(onScroll)}},{passive:true});
onScroll();
/* header CTA */
var nav=d.querySelector('.nav');
if(nav&&!nav.querySelector('.nav-cta')){var c=d.createElement('a');c.className='nav-cta';c.href="contact.html#visit";c.textContent='Book a Site Visit';nav.appendChild(c)}
/* chips: emoji -> svg icons */
var ICON={'🏠':'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z','🏢':'M4 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17M14 9h5a1 1 0 0 1 1 1v11M8 7h2M8 11h2M8 15h2','🎓':'M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5','🎭':'M4 4h16v8a8 8 0 0 1-16 0zM9 10h.01M15 10h.01M9 15c1 1 5 1 6 0'};
$('.chip i').forEach(function(i){var p=ICON[i.textContent.trim()];if(p)i.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#08B9E5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+p+'"/></svg>'});
/* marquee on home */
var sb=d.querySelector('.stats-band');
if(sb&&d.querySelector('.hero')&&!d.querySelector('.marquee')){
  var words=['Home Cinemas','Listening Rooms','Room Acoustics','Home Automation','Meeting-Room AV','Multi-Room Audio','Projection & Screens','Smart Lighting','Auditorium Sound'];
  var html=words.map(function(t){return '<span>'+t+'</span>'}).join('');
  var m=d.createElement('div');m.className='marquee';m.setAttribute('aria-hidden','true');
  m.innerHTML='<div class="marquee-track">'+html+html+'</div>';
  sb.parentNode.insertBefore(m,sb.nextSibling);
}
/* reveal */
var SEL='.head,.card,.steps li,.why-item,.info-card,details.faq,.chip,.panel,.table-wrap,table.compare,.cta-inner,.about-img,.stats div,.split>*,.info-grid>*,.ab-tile,.ab-step,.ab-w,.ab-stats>div,.ab-quote,.ab-person';
var els=$(SEL).filter(function(e){return !e.closest('.hero')});
els.forEach(function(e){
  var sib=e.parentNode?Array.prototype.indexOf.call(e.parentNode.children,e):0;
  e.setAttribute('data-reveal',e.matches('.about-img')?'zoom':(e.matches('.split>*')?(sib%2?'right':'left'):''));
  if(!e.getAttribute('data-reveal'))e.removeAttribute('data-reveal'),e.setAttribute('data-reveal','');
  e.style.setProperty('--d',Math.min(sib,6)*90+'ms');
});
function show(e){e.classList.add('in')}
if('IntersectionObserver' in w&&!reduce){
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){show(x.target);io.unobserve(x.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(e){io.observe(e)});
}else els.forEach(show);
/* counters */
$('.stats strong,.ab-stats strong').forEach(function(s){
  var t=s.textContent.trim(),m=t.match(/^(\d+)(.*)$/);if(!m)return;
  var n=parseInt(m[1],10),suf=m[2];s.textContent='0'+suf;
  function run(){
    if(reduce){s.textContent=t;return}
    var st=null,dur=1400;
    (function f(ts){if(!st)st=ts;var p=Math.min((ts-st)/dur,1),e=1-Math.pow(1-p,3);s.textContent=Math.round(n*e)+suf;if(p<1)w.requestAnimationFrame(f)})(performance.now());
  }
  if('IntersectionObserver' in w){var o=new IntersectionObserver(function(en){if(en[0].isIntersecting){run();o.disconnect()}},{threshold:.6});o.observe(s)}else s.textContent=t;
});
/* tilt */
if(!reduce&&w.matchMedia('(hover:hover) and (pointer:fine)').matches){
  $('.grid.cards .card').forEach(function(c){
    c.classList.add('tilt');
    c.addEventListener('mousemove',function(ev){var r=c.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;c.style.transform='perspective(900px) rotateX('+(-y*5)+'deg) rotateY('+(x*6)+'deg) translateY(-6px)'});
    c.addEventListener('mouseleave',function(){c.style.transform=''});
  });
}
/* smooth accordion */
$('details.faq').forEach(function(dt){
  var sm=dt.querySelector('summary');if(!sm)return;
  var body=d.createElement('div');body.className='faq-body';
  while(sm.nextSibling)body.appendChild(sm.nextSibling);
  dt.appendChild(body);
  sm.addEventListener('click',function(ev){
    if(reduce)return;ev.preventDefault();
    if(dt.open){body.style.height=body.offsetHeight+'px';body.offsetHeight;body.style.transition='height .35s ease';body.style.height='0px';
      setTimeout(function(){dt.open=false;body.style.height='';body.style.transition=''},350)}
    else{dt.open=true;var h=body.scrollHeight;body.style.height='0px';body.offsetHeight;body.style.transition='height .4s ease';body.style.height=h+'px';
      setTimeout(function(){body.style.height='';body.style.transition=''},420)}
  });
});
/* WhatsApp enquiry redirect */
var FIELD_LABELS={full_name:'Name',name:'Name',email:'Email',phone:'Phone',company:'Company',solution:'Interested Solution',requirement:'Requirement',location:'Project Location',message:'Message'};
$('form[data-whatsapp]').forEach(function(form){
  form.addEventListener('submit',function(ev){
    if(form.checkValidity&&!form.checkValidity()){if(form.reportValidity)form.reportValidity();return}
    ev.preventDefault();
    var num=(form.getAttribute('data-whatsapp')||'919994715345').replace(/\D/g,'');
    var lines=['Hello Sonic Spectrum, here are my enquiry details:'];
    $('input,select,textarea',form).forEach(function(el){
      var val=(el.tagName==='SELECT'&&el.selectedIndex>=0)?el.options[el.selectedIndex].text.trim():el.value.trim();
      if(!val)return;
      var lblEl=el.id?form.querySelector('label[for="'+el.id+'"]'):null;
      var lbl=FIELD_LABELS[el.name]||(lblEl?lblEl.textContent.replace(/\s*\(Optional\)/i,'').trim():el.name||'Detail');
      lines.push(lbl+': '+val);
    });
    w.location.href='https://wa.me/'+num+'?text='+encodeURIComponent(lines.join('\n'));
  });
});
})();
