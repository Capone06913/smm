(function(){
var root=document.querySelector('[data-oa]'); if(!root) return;
var ROLES=[
 {id:'strat',name:'Стратег',fly:[{t:'+ план',v:1800},{t:'+ 2 400 ₽',v:2400,m:1},{t:'+ идея',v:1500}]},
 {id:'smm',name:'Соцсети',fly:[{t:'+ пост',v:2100},{t:'+ 5 800 ₽',v:5800,m:1},{t:'+ пост',v:2100}]},
 {id:'seo',name:'Сайт в Яндексе',fly:[{t:'+ заявка',v:3200},{t:'+ статья',v:1900},{t:'+ 3 600 ₽',v:3600,m:1}]},
 {id:'maps',name:'Яндекс Карты',fly:[{t:'+ отзыв',v:1700},{t:'+ заявка',v:3200},{t:'+ 4 200 ₽',v:4200,m:1}]},
 {id:'lead',name:'Руководитель проекта',fly:[{t:'+ отчёт',v:2600},{t:'+ 6 100 ₽',v:6100,m:1},{t:'+ план',v:1800}]},
 {id:'des',name:'Дизайнер',fly:[{t:'+ дизайн',v:2300},{t:'+ пост',v:2100},{t:'+ 2 900 ₽',v:2900,m:1}]}
];
// b: зона клика l,t,w,h (%); mon: монитор l,t,w,h (%) — мерцание
var MAP={
 d:{img:'assets/office-a-desktop.jpg',
  strat:{b:[22,16,13,36],mon:null},
  smm:{b:[70,18,13,38],mon:null},
  seo:{b:[54,16,15,35],mon:[50,19,14,10]},
  maps:{b:[61,42,16,36],mon:[61.6,60.6,5.0,4.6]},
  lead:{b:[33,26,15,36],mon:[42.2,38.2,5.6,7.2]},
  des:{b:[16,47,17,36],mon:[25,50,8,9]}},
 m:{img:'assets/office-a-mobile.jpg',
  strat:{b:[28,16,20,25],mon:null},
  smm:{b:[65,38,20,28],mon:null},
  seo:{b:[50,20,22,25],mon:[64,15,17,9]},
  maps:{b:[68,60,27,30],mon:[70.2,70.0,7.2,5.2]},
  lead:{b:[7,48,21,26],mon:[12,54,12,8]},
  des:{b:[39,44,22,26],mon:[45,52,12,9]}}
};
var stage=root.querySelector('[data-stage]'), balEl=root.querySelector('[data-bal]');
var mq=window.matchMedia('(max-width:640px)');
var bal=0, started=false, hint=null, busy={}, idleTimer=null, visible=false;
function cfg(){return MAP[mq.matches?'m':'d'];}
function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
function build(){
 stage.querySelectorAll('.oa-p,.oa-mon').forEach(function(e){e.remove();});
 var c=cfg();
 ROLES.forEach(function(r){
  var z=c[r.id].b, p=document.createElement('button');
  p.className='oa-p'; p.dataset.id=r.id; p.setAttribute('aria-label',r.name);
  p.style.cssText='left:'+z[0]+'%;top:'+z[1]+'%;width:'+z[2]+'%;height:'+z[3]+'%';
  var f=document.createElement('span'); f.className='fig';
  var L=z[0]-z[2]*0.04, T=z[1]-z[3]*0.04, W=z[2]*1.08, H=z[3]*1.08;
  f.style.backgroundImage='url('+c.img+')';
  f.style.backgroundSize=(10000/W)+'% '+(10000/H)+'%';
  f.style.backgroundPosition=(L/(100-W)*100)+'% '+(T/(100-H)*100)+'%';
  p.appendChild(f);
  if(c[r.id].mon){var m=document.createElement('span'); m.className='oa-mon'; m.dataset.id=r.id; var q=c[r.id].mon;
   m.style.cssText='left:'+q[0]+'%;top:'+q[1]+'%;width:'+q[2]+'%;height:'+q[3]+'%'; stage.appendChild(m);}
  p.addEventListener('click',function(){work(r.id,true);});
  stage.appendChild(p);
  if(busy[r.id]) p.classList.add('work');
 });
 if(!started) showHint();
 stage.querySelectorAll('.oa-mon').forEach(function(m){m.classList.toggle('on',!!busy[m.dataset.id]);});
}
function showHint(){
 if(hint) hint.remove();
 var z=cfg().strat.b; hint=document.createElement('div'); hint.className='oa-hint'; hint.textContent='Нажмите на сотрудника';
 var cx=z[0]+z[2]/2; if(mq.matches) cx=Math.max(24,Math.min(76,cx));
 hint.style.left=cx+'%'; hint.style.top=(z[1]-1.5)+'%';
 stage.appendChild(hint);
 var p=stage.querySelector('.oa-p[data-id=strat]'); if(p) p.classList.add('glow');
}
function hideHint(){ if(hint){hint.classList.add('off'); var h=hint; setTimeout(function(){h.remove();},450); hint=null;} var p=stage.querySelector('.oa-p[data-id=strat]'); if(p) p.classList.remove('glow'); }
function parts(n){
 var s=String(n), out=[];
 for(var i=0;i<s.length;i++){
  if(i>0 && (s.length-i)%3===0) out.push(' ');
  out.push(s[i]);
 }
 return out;
}
function renderOdo(n,animate){
 var ps=parts(n);
 var odo=balEl.querySelector('.oa-odo');
 var digits=ps.filter(function(x){return x!==' ';}).length;
 if(!odo || odo.dataset.digits!==String(digits) || odo.dataset.seps!==String(ps.length-digits)){
  balEl.innerHTML='';
  odo=document.createElement('span'); odo.className='oa-odo';
  odo.dataset.digits=String(digits); odo.dataset.seps=String(ps.length-digits);
  ps.forEach(function(ch){
   if(ch===' '){var sp=document.createElement('span'); sp.className='oa-sep'; odo.appendChild(sp); return;}
   var d=document.createElement('span'); d.className='oa-dig';
   var strip=document.createElement('span'); strip.className='oa-strip';
   for(var k=0;k<10;k++){var it=document.createElement('i'); it.textContent=String(k); strip.appendChild(it);}
   d.appendChild(strip); odo.appendChild(d);
  });
  var cur=document.createElement('span'); cur.className='oa-cur'; cur.textContent='₽';
  balEl.appendChild(odo); balEl.appendChild(cur);
  animate=false;
 }
 var di=0, strips=odo.querySelectorAll('.oa-strip');
 ps.forEach(function(ch){
  if(ch===' ') return;
  var strip=strips[di++];
  if(!animate) strip.style.transition='none';
  strip.style.transform='translateY('+(-Number(ch)*10)+'%)';
  if(!animate){ void strip.offsetWidth; strip.style.transition=''; }
 });
 balEl.setAttribute('aria-label', fmt(n)+' ₽');
}
function addBal(v){
 bal+=v;
 renderOdo(bal,true);
}
renderOdo(0,false);
function fly(id,item,i){
 var txt=item.t;
 var z=cfg()[id].b, f=document.createElement('div');
 var c = item.m ? 'w' : (i%2 ? 'or' : '');
 f.className='oa-fly '+c; f.textContent=txt;
 var cx=z[0]+z[2]/2 + (i===1? (mq.matches?9:5) : i===2? (mq.matches?-9:-5) : 0);
 var sr=stage.getBoundingClientRect(), fw = Math.max(90, txt.length*11+28);
 var px=cx/100*sr.width; px=Math.max(fw/2+4, Math.min(sr.width-fw/2-4, px));
 f.style.left=px+'px'; f.style.top=(z[1]-1+ (i%2? -3:0))+'%'; f.style.transform='translate(-50%,-100%)';
 stage.appendChild(f); setTimeout(function(){f.remove();},1700);
}
function work(id,byUser){
 if(byUser && !started){started=true; hideHint();}
 if(busy[id]) return;
 busy[id]=1;
 var p=stage.querySelector('.oa-p[data-id='+id+']'), m=stage.querySelector('.oa-mon[data-id='+id+']');
 if(p) p.classList.add('work'); if(m) m.classList.add('on');
 var r=ROLES.filter(function(x){return x.id===id;})[0];
 var n=byUser?3:1;
 for(var i=0;i<n;i++) (function(i){setTimeout(function(){var item=r.fly[i]; fly(id,item,i); addBal(byUser?item.v:Math.round(item.v/2/100)*100);}, 350+i*1100);})(i);
 setTimeout(function(){busy[id]=0; if(p) p.classList.remove('work'); if(m) m.classList.remove('on');}, byUser?4200:2600);
}
// офис живёт сам
function idle(){
 if(visible && !document.hidden){
  var free=ROLES.filter(function(r){return !busy[r.id];});
  if(free.length) work(free[Math.floor(Math.random()*free.length)].id,false);
 }
 idleTimer=setTimeout(idle, 3200+Math.random()*2600);
}
if('IntersectionObserver' in window){ new IntersectionObserver(function(es){visible=es[0].isIntersecting;},{threshold:.25}).observe(stage); } else visible=true;
build();
setTimeout(idle, 2500);
setTimeout(function(){ if(!started) hideHint(); }, 9000);
(mq.addEventListener?mq.addEventListener('change',function(){build();}):mq.addListener(function(){build();}));
document.addEventListener('click',function(e){
 var a=e.target.closest('[data-go]'); if(!a) return; var el=document.querySelector(a.getAttribute('href')); if(!el) return;
 e.preventDefault(); el.scrollIntoView({behavior:'smooth',block:'start'});
 var card=el.querySelector('.form')||el;
 setTimeout(function(){card.classList.add('oa-flash'); setTimeout(function(){card.classList.remove('oa-flash');},1800);},500);
});
window.KLIQOfficeA={work:work};
})();
