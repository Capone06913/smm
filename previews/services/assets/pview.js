(function(){
var T='Почему дома капучино не такой, как в кофейне',TX='Три причины — и что исправить за 5 минут. Рассказываем просто, без сложных терминов.';
var IMG='../assets/blog-cover.jpg';
function post(i){var p=P.PL[i],id=p[0];
 var head='<div class="pv-h"><img class="pv-av" src="'+IMG+'" alt=""><div><b>Ваша кофейня</b><small>'+(id==='tg'||id==='mx'?'канал':'сообщество')+'</small></div>'+P.logo(i,'pv-pl')+'</div>';
 if(id==='tg'||id==='mx')return '<div class="pv pv-msg">'+head+'<div class="pv-bub"><img class="pv-img" src="'+IMG+'" alt=""><p><b>'+T+'</b></p><p>'+TX+'</p><span class="pv-t">12:40</span></div></div>';
 if(id==='dz'||id==='vc'||id==='hb'||id==='tc'||id==='st')return '<div class="pv pv-art">'+head+'<img class="pv-img" src="'+IMG+'" alt=""><h4>'+T+'</h4><p>'+TX+'</p><span class="pv-more">Читать статью</span></div>';
 return '<div class="pv pv-feed">'+head+'<p><b>'+T+'</b> '+TX+'</p><img class="pv-img" src="'+IMG+'" alt=""></div>'}
function article(t){return '<article class="ar"><div class="ar-img"><img src="'+IMG+'" alt=""></div><div class="ar-b"><span class="ar-k">Пример для кофейни</span><h4>'+t+'</h4><p>Разбираем по шагам и без сложных слов. В конце — что попробовать у нас в зале.</p><div class="ar-m"><span>5 минут чтения</span><span>SEO под Яндекс</span></div></div></article>'}
P.post=post;P.article=article;
/* ротация превью по выбранным площадкам */
P.rotate=function(box,dots){var idx=0,timer;function sel(){return P.PL.map(function(_,i){return i}).filter(function(i){return P.S.on[i]})}
 function show(k){var s=sel();if(!s.length)return;idx=((k%s.length)+s.length)%s.length;var i=s[idx];
  var old=box.querySelector('.pv');var w=document.createElement('div');w.innerHTML=post(i);var n=w.firstChild;n.classList.add('pv-in');box.appendChild(n);
  if(old){old.classList.add('pv-out');setTimeout(function(){old.remove()},500)}requestAnimationFrame(function(){requestAnimationFrame(function(){n.classList.remove('pv-in')})});
  if(dots)dots.innerHTML=s.map(function(j,q){return '<button class="'+(q===idx?'on':'')+'" data-q="'+q+'" aria-label="'+P.PL[j][1]+'">'+P.logo(j,'dl')+'</button>'}).join('');
  if(dots)dots.querySelectorAll('button').forEach(function(b){b.onclick=function(){clearInterval(timer);show(+b.dataset.q);timer=setInterval(function(){show(idx+1)},3000)}})}
 P.reshow=function(){show(idx)};show(0);timer=setInterval(function(){show(idx+1)},3000)};
/* живой поток статей */
P.stream=function(box,getD){var k=0,t;function add(){if(window.__still){t=setTimeout(add,300);return}var el=document.createElement('div');el.className='st-i st-new';var dd=new Date(2026,0,1);
  el.innerHTML='<span class="st-dot"></span><span class="st-t">'+P.TITLES[k%P.TITLES.length]+'</span><span class="st-s">опубликовано</span>';k++;box.insertBefore(el,box.firstChild);
  requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.remove('st-new')})});while(box.children.length>4)box.lastChild.remove();
  t=setTimeout(add,Math.max(900,5000/getD()))}
 for(var i=0;i<3;i++){add();clearTimeout(t)}add()};
})();