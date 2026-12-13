/* snake.js v2 — линия прорисовывается по прокрутке, по ней едет курсор KLIQ. Без библиотек. */
(function(){
 var NS='http://www.w3.org/2000/svg';
 var hero=document.querySelector('.hero'), lead=document.getElementById('lead');
 if(!hero||!lead) return;
 var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.body.classList.add('snake-on');
 var box=document.createElement('div'); box.className='snake'; box.setAttribute('aria-hidden','true');
 // Цвет: оранжевый -> тёплый светлый -> светло-голубой -> синий. Промежуточные тона заданы явно, чтобы смесь не уходила в фиолетовый/бурый.
 box.innerHTML='<svg xmlns="'+NS+'"><defs><linearGradient id="snakeGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">'+
  '<stop offset="0" stop-color="#FF5B02"/><stop offset=".36" stop-color="#FF5B02"/><stop offset=".44" stop-color="#FF9A55"/><stop offset=".50" stop-color="#FFD9B8"/>'+
  '<stop offset=".54" stop-color="#F6F2EC"/><stop offset=".59" stop-color="#C4D1F8"/><stop offset=".66" stop-color="#5C80F0"/><stop offset=".74" stop-color="#0B3EE9"/><stop offset="1" stop-color="#0B3EE9"/></linearGradient>'+
  '<linearGradient id="snakeEdge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">'+
  '<stop offset="0" stop-color="#0C0D0F" stop-opacity="0"/><stop offset=".47" stop-color="#0C0D0F" stop-opacity="0"/><stop offset=".52" stop-color="#0C0D0F" stop-opacity=".55"/><stop offset=".58" stop-color="#0C0D0F" stop-opacity=".55"/><stop offset=".65" stop-color="#0C0D0F" stop-opacity="0"/><stop offset="1" stop-color="#0C0D0F" stop-opacity="0"/></linearGradient></defs>'+
  '<path class="track"/><path class="glow"/><path class="edge"/><path class="core"/><g class="nodes"></g>'+
  '<g class="cur"><image href="assets/logo/cursor.svg" x="-17" y="-20" width="34" height="40"/></g></svg>';
 document.body.insertBefore(box, document.body.firstChild);
 var svg=box.querySelector('svg'), nodesG=box.querySelector('.nodes'), cur=box.querySelector('.cur');
 var track=box.querySelector('.track'), glow=box.querySelector('.glow'), edge=box.querySelector('.edge'), core=box.querySelector('.core');
 var drawn=[glow,edge,core];
 var L=0, nodes=[], H=0;
 function abs(el){var r=el.getBoundingClientRect();return {l:r.left+scrollX,r:r.right+scrollX,t:r.top+scrollY,b:r.bottom+scrollY};}
 function secOf(sel){var e=document.querySelector(sel);return e?e.closest('section'):null;}
 var anchors=[document.getElementById('problems'), document.getElementById('how'), document.getElementById('guarantee'), lead];
 var f=function(n){return n.toFixed(1);};
 // гладкая кривая: во всех точках касательная вертикальная -> S-образные «волны» без изломов
 function smooth(p){
  var d='M'+f(p[0].x)+' '+f(p[0].y);
  for(var i=1;i<p.length;i++){
   var a=p[i-1], b=p[i], k=(b.y-a.y)*0.5;
   d+='C'+f(a.x)+' '+f(a.y+k)+' '+f(b.x)+' '+f(b.y-k)+' '+f(b.x)+' '+f(b.y);
  }
  return d;
 }
 function build(){
  var W=document.documentElement.clientWidth, narrow=W<1024;
  var secs=[].slice.call(document.querySelectorAll('body > section'));
  var h=abs(hero), ld=abs(lead);
  H=ld.b; box.style.height=H+'px';
  svg.setAttribute('viewBox','0 0 '+W+' '+H); svg.setAttribute('width',W); svg.setAttribute('height',H);
  svg.querySelector('#snakeGrad').setAttribute('y2',H); svg.querySelector('#snakeEdge').setAttribute('y2',H);
  var xl, xr, wob, off, phone=W<768;
  if(phone){ xl=8; xr=W-8; wob=0; off=22; }
  else if(narrow){ xl=26; xr=W-26; wob=0; off=40; }
  else { var c=abs(document.querySelector('.sec .wrap')); xl=Math.max(40,c.l/2); xr=Math.min(W-40,c.r+(W-c.r)/2); wob=9; off=70; }
  var pts=[], nodePts=[];
  pts.push({x:phone?xl:W/2,y:phone?(h.t+72):(h.b-36)});
  var side=0; // 0 слева, 1 справа; сторона меняется в промежутке между блоками
  for(var i=1;i<secs.length;i++){
   var s=secs[i], r=abs(s), x=side?xr:xl, dir=side?-1:1;
   var top=r.t+off, bot=r.b-off, mid=(r.t+r.b)/2;
   pts.push({x:x,y:top});
   pts.push({x:x+dir*wob,y:mid});
   if(anchors.indexOf(s)>=0) nodePts.push({x:x+dir*wob,y:mid});
   if(s===lead){ pts.push({x:x,y:Math.max(top+8,r.b-off)}); break; }
   pts.push({x:x,y:bot});
   if(phone && i+1<secs.length){
    var nr=abs(secs[i+1]), gap=(r.b+nr.t)/2, x2=side?xl:xr;
    pts.push({x:x,y:gap});
    pts.push({x:x2,y:gap});
   }
   side=1-side;
  }
  var d=smooth(pts);
  track.setAttribute('d',d);
  drawn.forEach(function(p){p.setAttribute('d',d);});
  L=core.getTotalLength();
  drawn.forEach(function(p){p.style.strokeDasharray=L+' '+L;});
  nodesG.innerHTML=''; nodes=[];
  var rr=narrow?4.5:10;
  nodePts.forEach(function(np){
   var g=document.createElementNS(NS,'g'); g.setAttribute('class','node'); g.setAttribute('transform','translate('+f(np.x)+' '+f(np.y)+')');
   g.innerHTML='<circle class="pulse" r="'+rr+'"/><circle class="dot" r="'+rr+'"/>';
   nodesG.appendChild(g);
   nodes.push({el:g,len:lenAtY(np.y)});
  });
  var img=cur.querySelector('image');
  img.setAttribute('width',phone?14:(narrow?18:34)); img.setAttribute('height',phone?16:(narrow?22:40));
  img.setAttribute('x',phone?-4:(narrow?-9:-17)); img.setAttribute('y',phone?-8:(narrow?-11:-20));
  update();
 }
 function lenAtY(y){ var lo=0,hi=L; for(var k=0;k<26;k++){var m=(lo+hi)/2; if(core.getPointAtLength(m).y<y) lo=m; else hi=m;} return (lo+hi)/2; }
 var ticking=false;
 function update(){
  ticking=false;
  if(!L) return;
  var vh=window.innerHeight, p;
  if(reduce){ p=1; }
  else{
   var head=scrollY+vh*0.62;
   p=Math.max(0,Math.min(1,lenAtY(head)/L));
   if(head<=core.getPointAtLength(0).y) p=0;
   if(scrollY+vh>=document.documentElement.scrollHeight-4) p=1;
  }
  var dl=L*p;
  drawn.forEach(function(q){q.style.strokeDashoffset=(L-dl).toFixed(1);});
  var pt=core.getPointAtLength(dl), pt2=core.getPointAtLength(Math.min(L,dl+4));
  var ang=Math.atan2(pt2.y-pt.y,pt2.x-pt.x)*180/Math.PI-90;
  cur.setAttribute('transform','translate('+f(pt.x)+' '+f(pt.y)+') rotate('+ang.toFixed(1)+')');
  cur.classList.toggle('pre',!reduce&&dl<6);
  nodes.forEach(function(n){ n.el.classList.toggle('on', dl>=n.len-2); });
 }
 function onScroll(){ if(!ticking){ticking=true; requestAnimationFrame(update);} }
 window.addEventListener('scroll',onScroll,{passive:true});
 var rt; window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(build,150);});
 window.addEventListener('load',build);
 if(document.fonts&&document.fonts.ready) document.fonts.ready.then(build);
 build();
})();
