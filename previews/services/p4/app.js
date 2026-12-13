(function(){
/* ====== ДАННЫЕ (черновик): названия типов бизнеса и наборы площадок — менять здесь ======
   pl: id площадок: vk tg mx ok dz tc vc pk hb st
   br: демо-бренд для блока «Так выйдет ваш пост» (вымышленный) */
var KLIQ_DATA={
 stepTitle:'Чем вы занимаетесь?',
 stepHint:'Подберём площадки автоматически — их можно поменять',
 defaultType:1,
 types:[
 {id:'b2b',n:'Компаниям',s:'производство, опт, IT для бизнеса',pl:['dz','vc','tc','st','tg'],
  br:{name:'Рельеф',role:'склад металла · демо',av:'assets/rel-logo.svg',t:'Как выбрать арматуру для фундамента: 4 вопроса поставщику',x:'Коротко о маркировке, классах стали и условиях доставки.',
  it:[['assets/rel-van.jpg','Фирменный транспорт','Знак компании на каждой поставке'],['assets/rel-jacket.jpg','Рабочая одежда','Единый вид команды на складе']]}},
 {id:'ppl',n:'Услуги',s:'кофейни, салоны, клиники, ремонт',maps:1,pl:['vk','tg','mx','ok'],
  br:{name:'Зерно',role:'кофейня · демо',av:'assets/zerno-logo.svg',t:'Почему дома капучино не такой, как в кофейне',x:'Три причины — и что исправить за 5 минут. Рассказываем просто, без сложных терминов.',
  it:[['assets/zerno-cup.jpg','Логотип на стаканчике','Гость видит ваш знак ещё до первого глотка'],['assets/zerno-apron.jpg','Фирменный фартук','Команда в вашем стиле'],['assets/zerno-bag.jpg','Упаковка зёрен','Знак и цвет на каждой пачке']]}},
 {id:'shop',n:'Товары',s:'магазины, Ozon и Wildberries',pl:['vk','ok','dz','pk'],
  br:{name:'Тихий дом',role:'магазин товаров для дома · демо',av:'assets/shop-logo.svg',t:'Как выбрать плед на зиму: материал, плотность, уход',x:'Короткая памятка перед покупкой.',
  it:[['assets/shop-box.jpg','Коробка с вашим знаком','Первое, что видит покупатель при получении']]}},
 {id:'exp',n:'Эксперты и онлайн-сервисы',s:'юристы, врачи, школы, сервисы',pl:['tg','dz','vc','tc','hb'],
  br:{name:'Ясный план',role:'консалтинг · демо',av:'assets/exp-logo.svg',t:'Договор с подрядчиком: на что смотреть до подписи',x:'Пять пунктов, которые стоит перечитать дважды.',
  it:[['assets/exp-notebook.jpg','Фирменный блокнот','Ваш знак там, где вы работаете с клиентом']]}}
 ]};
var L='assets/logos/';
var PL=[['vk','ВКонтакте',L+'vk-app.svg','Самая большая аудитория'],['tg','Telegram',L+'telegram-app.svg','Канал, который читают'],['mx','MAX',L+'max.png','Новый мессенджер'],['ok','Одноклассники',L+'odnoklassniki-app.svg','Взрослая аудитория'],['dz','Дзен',L+'dzen.png','Статьи и поиск Яндекса'],['tc','TenChat',L+'tenchat.png','Деловая сеть'],['vc','VC.ru',L+'vc.png','Бизнес и предприниматели'],['pk','Пикабу',L+'pikabu.png','Живые истории'],['hb','Хабр',L+'habr.png','Технологии и IT'],['st','Сетка',L+'setka.png','Карьера и эксперты']];
var IDX={};PL.forEach(function(p,i){IDX[p[0]]=i});
var TYPES=KLIQ_DATA.types;
var POSTS=[8,12,20,30];
var VD=[0,4,8,12,20],VDAYS={4:[3],8:[1,3],12:[0,2,4],20:[0,1,2,3,4]};
var WD=[[],[2],[1,4],[0,2,4],[0,1,3,4],[0,1,2,3,4],[0,1,2,3,4,5],[0,1,2,3,4,5,6]];
var S={tab:'soc',ty:KLIQ_DATA.defaultType,on:[],n:20,d:5,v:0,it:0};
var CK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function fmt(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'\u2009')}
function pl(n,a,b,c){var m=n%10,h=n%100;return m===1&&h!==11?a:(m>=2&&m<=4&&(h<10||h>=20)?b:c)}
function tween(el,to){if(!el)return;var cur=el._cur!=null?el._cur:0;if(el._to===to)return;el._to=to;var from=cur;cancelAnimationFrame(el._raf);var t0=performance.now();function st(t){var p=Math.min(1,(t-t0)/650),e=1-Math.pow(1-p,4);el._cur=from+(to-from)*e;el.textContent=fmt(el._cur);if(p<1)el._raf=requestAnimationFrame(st)}el._raf=requestAnimationFrame(st)}
function cnt(){return S.on.reduce(function(a,b){return a+b},0)}
function setType(i){S.ty=i;S.on=PL.map(function(p){return TYPES[i].pl.indexOf(p[0])>=0?1:0});S.it=0}
function base(k,n){var lo=0;for(var i=0;i<POSTS.length-1;i++)if(n>=POSTS[i])lo=i;var a=POSTS[lo],b=POSTS[lo+1];var va=X.soc[k+'-'+a],vb=X.soc[k+'-'+b];var v=va+(vb-va)*(n-a)/(b-a);return Math.round(v/1000)*1000-100}
function calc(){var o={};
 if(S.tab==='soc'){var k=cnt(),n=S.n,b=base(k,n),vp=X.vid[VD[S.v]]||0;o.k=k;o.n=n;o.tot=k*n;o.base=b;o.month=b+vp;o.unit=Math.round(b/(k*n));o.vid=VD[S.v];
  var wk=Math.max(1,Math.min(7,Math.round(n/4.3)));o.days=WD[wk];o.wk=n>=28?'каждый день':'≈ '+wk+' '+pl(wk,'раз','раза','раз')+' в неделю';o.vdays=VDAYS[o.vid]||[];
  o.sel=PL.filter(function(_,i){return S.on[i]});
  o.tasks=[['Пишем '+n+' '+pl(n,'пост','поста','постов')+' в месяц','о вашем деле, под поиск Яндекса'],['Адаптируем под '+k+' '+pl(k,'площадку','площадки','площадок'),'длина, формат и оформление под каждую'],['Публикуем по графику',o.wk+' — без пропусков'],['Оформляем в вашем стиле','логотип, цвета, фото']];
  if(o.vid)o.tasks.push(['Публикуем ваши ролики: '+o.vid,'оформим и выложим, снимать не нужно']);
  o.tasks.push(['Отчёт каждую неделю','что вышло и что меняем дальше']);}
 else{var d=S.d;o.d=d;o.tot=d*30;o.month=X.blog[d];o.unit=X.blogU[d];
  o.tasks=[['Пишем '+o.tot+' статей в месяц','на темы, по которым вас ищут в Яндексе'],['Дизайн и фото','у каждой статьи свой вид'],['Упоминаем ваш бренд','аккуратно, внутри полезного текста'],['Ставим ссылки','на ваш товар или сайт'],['Отчёт каждую неделю','что вышло и сколько']];}
 return o}
function $(id){return document.getElementById(id)}
function logo(i,c){return '<img class="'+(c||'lg')+'" src="'+PL[i][2]+'" alt="'+PL[i][1]+'">'}
/* ---------- построение ---------- */
function buildBiz(){var h='<div class="hl"><h2 style="font:800 28px/1.1 Montserrat;letter-spacing:-.035em;margin:0">'+KLIQ_DATA.stepTitle+'</h2><span style="color:var(--mut);font-size:14.5px">'+KLIQ_DATA.stepHint+'</span></div><div class="types" id="types">'+TYPES.map(function(t,i){return '<button class="ty'+(i===S.ty?' on':'')+'" data-i="'+i+'"><b>'+t.n+'</b><span>'+t.s+'</span><em>'+t.pl.map(function(id){return logo(IDX[id],'ml')}).join('')+'</em></button>'}).join('')+'</div>';
 $('biz-q').innerHTML=h;$('biz-q').querySelectorAll('.ty').forEach(function(b){b.onclick=function(){setType(+b.dataset.i);syncAll();buildBrand()}})}
function buildLeft(){var Lf=$('left'),C=$('card');
 if(S.tab==='soc'){
  Lf.innerHTML='<div class="q"><h2>Сколько публикаций</h2><p class="sub">В месяц, на каждой площадке. Один текст переделываем под каждую выбранную площадку.</p><div class="big"><span class="n" id="vn">20</span><span class="t" id="vl"></span></div><p class="wk" id="wk"></p><div class="rng"><span class="rec" style="left:calc(17px + (100% - 34px) * 12 / 22)">Рекомендуем</span><input type="range" min="8" max="30" step="1" id="rg"><div class="tk" id="tk"></div></div></div>'
  +'<div class="q"><h2>Где публикуем</h2><p class="sub">Площадки уже выбраны под ваш бизнес. Включайте и отключайте любые.</p><p class="mapnote" id="mapnote"><b>Яндекс Карты</b> — для вашего типа бизнеса советуем добавить. Это отдельная услуга: посчитаем на разборе.</p><div class="pls" id="pls">'+PL.map(function(p,i){return '<div class="pr" data-i="'+i+'">'+logo(i)+'<span class="nm"><b>'+p[1]+'</b><small>'+p[3]+'</small></span><span class="tg2"></span></div>'}).join('')+'</div></div>'
  +'<div class="q"><h2>Ваши вертикальные видео</h2><div class="vrow"><button class="sw" id="sw" aria-label="Видео"></button><div class="vq" id="vq">'+[1,2,3,4].map(function(i){return '<button data-i="'+i+'">'+VD[i]+' в месяц</button>'}).join('')+'</div></div><p class="vnote"><b>Есть свои ролики — оформим и опубликуем их</b> в YouTube Shorts, Дзене, VK Клипах, VK Видео и Rutube. Снимать нам не нужно: нужен ваш материал.</p></div>';
  var tk='';[8,12,20,30].forEach(function(v){tk+='<button data-v="'+v+'" style="left:calc(17px + (100% - 34px) * '+(v-8)+' / 22)"><b>'+v+'</b><small>'+({8:'2 в неделю',12:'3 в неделю',20:'5 в неделю',30:'каждый день'})[v]+'</small></button>'});$('tk').innerHTML=tk;
  $('rg').value=S.n;$('rg').oninput=function(){S.n=+$('rg').value;sync()};
  $('tk').querySelectorAll('button').forEach(function(b){b.onclick=function(){S.n=+b.dataset.v;sync()}});
  $('pls').querySelectorAll('.pr').forEach(function(r){r.onclick=function(){var i=+r.dataset.i;if(S.on[i]&&cnt()===1){r.animate([{transform:'translateX(0)'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:300});return}S.on[i]=S.on[i]?0:1;sync();rotReset()}});
  $('sw').onclick=function(){S.v=S.v?0:1;sync()};$('vq').querySelectorAll('button').forEach(function(b){b.onclick=function(){S.v=+b.dataset.i;sync()}});
  C.innerHTML='<div class="price"><span class="n" id="pn">0</span><span class="r">₽</span><span class="pm">в месяц</span></div><div class="quiet" id="pq"></div><div class="from">Услуги — от 52 900 ₽ в месяц</div><div class="cal"><div class="ch"><span>Когда выходят публикации</span><span id="cw"></span></div><div class="wd">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(function(d){return '<span>'+d+'</span>'}).join('')+'</div><div id="cg"></div><div class="lgd"><span><i></i>публикации</span><span id="lv"><i class="v"></i>ваши видео</span></div></div>'+MSG;
  var h='';for(var w=0;w<4;w++){h+='<div class="rw">';for(var d=0;d<7;d++)h+='<div class="dc" data-d="'+d+'"><div class="stk"></div><span class="vb"></span></div>';h+='</div>'}$('cg').innerHTML=h;
 }else{
  Lf.innerHTML='<div class="q"><h2>Сколько статей</h2><p class="sub">Полезные статьи в вашей нише. Чем их больше — тем больше запросов в Яндексе, по которым вас могут находить.</p><div class="big"><span class="n" id="vn">5</span><span class="t" id="vl"></span></div><p class="wk" id="wk"></p><div class="rng"><span class="rec" style="left:calc(17px + (100% - 34px) * 4 / 9)">Рекомендуем</span><input type="range" min="1" max="10" step="1" id="rg"><div class="tk" id="tk"></div></div></div>'
  +'<div class="q"><h2>Что в каждой статье</h2><ul class="inc">'+['Тема из вашей ниши','Персональный дизайн','SEO под Яндекс','Фото к статье','Упоминания вашего бренда','Ссылки на товар или сайт'].map(function(t){return '<li>'+CK+t+'</li>'}).join('')+'</ul><p class="vnote">Где разместить блог — на вашем сайте или отдельной площадке — решим вместе на разборе.</p></div>';
  var tk='';for(var i=1;i<=10;i++)tk+='<button data-v="'+i+'" style="left:calc(17px + (100% - 34px) * '+(i-1)+' / 9)"><b>'+i+'</b></button>';$('tk').innerHTML=tk;$('tk').style.height='30px';
  $('rg').value=S.d;$('rg').oninput=function(){S.d=+$('rg').value;sync()};$('tk').querySelectorAll('button').forEach(function(b){b.onclick=function(){S.d=+b.dataset.v;sync()}});
  C.innerHTML='<div class="price"><span class="n" id="pn">0</span><span class="r">₽</span><span class="pm">в месяц</span></div><div class="quiet" id="pq"></div><div class="from">Услуги — от 52 900 ₽ в месяц</div><div class="cal"><div class="ch"><span>Статьи каждый день</span><span id="cw"></span></div><div class="wd">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(function(d){return '<span>'+d+'</span>'}).join('')+'</div><div id="cg"></div></div>'+MSG;
  var h='';for(var w=0;w<4;w++){h+='<div class="rw">';for(var d=0;d<7;d++)h+='<div class="dc p" data-d="'+d+'"><div class="stk"></div></div>';h+='</div>'}$('cg').innerHTML=h;
 }
 var ind=document.querySelector('#seg .ind'),b=document.querySelector('#seg button[data-t="'+S.tab+'"]');ind.style.width=b.offsetWidth+'px';ind.style.transform='translateX('+(b.offsetLeft)+'px)';document.querySelectorAll('#seg button').forEach(function(x){x.style.color=x===b?'#0C0D0F':'#6B6E75'});
}
var MSG='<p class="cta-l">Обсудить мой объём</p><div class="msg"><a class="tg" href="#"><img src="assets/logos/telegram-app.svg" alt="">Telegram</a><a class="vk" href="#"><img src="assets/logos/vk-app.svg" alt="">ВКонтакте</a><a class="mx" href="#"><img src="assets/logos/max.png" alt="">MAX</a></div>';
var lastT='';
function sync(){var o=calc();
 tween($('pn'),o.month);tween($('bn'),o.month);
 var rg=$('rg');
 if(S.tab==='soc'){
  rg.value=S.n;rg.style.setProperty('--p',((S.n-8)/22*100)+'%');
  var vn=$('vn');if(vn.textContent!=String(S.n)){vn.textContent=S.n;vn.animate([{transform:'translateY(8px)',opacity:.3},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'})}
  $('vl').innerHTML=pl(S.n,'публикация','публикации','публикаций')+'<br>на площадке';$('wk').textContent=o.wk+' · всего '+o.tot+' '+pl(o.tot,'публикация','публикации','публикаций')+' в месяц';
  $('tk').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',+b.dataset.v===S.n)});
  $('pls').querySelectorAll('.pr').forEach(function(r){r.classList.toggle('on',!!S.on[+r.dataset.i])});
  $('mapnote').style.display=TYPES[S.ty].maps?'':'none';$('sw').classList.toggle('on',!!S.v);$('vq').classList.toggle('on',!!S.v);$('vq').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',+b.dataset.i===S.v)});
  $('lv').style.display=o.vid?'':'none';$('cw').textContent=o.wk;
  $('pq').innerHTML='≈ <b>'+fmt(o.unit)+' ₽</b> за публикацию · '+o.tot+' '+pl(o.tot,'публикация','публикации','публикаций')+(o.vid?' и '+o.vid+' видео':'');
  var sel='<img src="'+o.sel[0][2]+'" alt="">'+(o.k>1?'<span class="more">+'+(o.k-1)+'</span>':'');
  document.querySelectorAll('#cg .dc').forEach(function(c,ix){var d=+c.dataset.d,p=o.days.indexOf(d)>=0;c.classList.toggle('p',p);c.querySelector('.stk').innerHTML=p?sel:'';c.classList.toggle('v',o.vdays.indexOf(d)>=0);c.style.transitionDelay=(ix*12)+'ms'});
 }else{
  rg.value=S.d;rg.style.setProperty('--p',((S.d-1)/9*100)+'%');
  var vn=$('vn');if(vn.textContent!=String(S.d)){vn.textContent=S.d;vn.animate([{transform:'translateY(8px)',opacity:.3},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'})}
  $('vl').innerHTML=pl(S.d,'статья','статьи','статей')+'<br>в день';$('wk').textContent='Всего '+o.tot+' '+pl(o.tot,'статья','статьи','статей')+' в месяц'+(S.d===5?' · рекомендуем':'');
  $('tk').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',+b.dataset.v===S.d)});
  $('pq').innerHTML='≈ <b>'+fmt(o.unit)+' ₽</b> за статью · '+o.tot+' '+pl(o.tot,'статья','статьи','статей');$('cw').textContent=S.d+' в день';
  document.querySelectorAll('#cg .dc').forEach(function(c,ix){var s=c.querySelector('.stk');s.innerHTML='<span style="font:800 12px Montserrat;color:#C94A00">×'+S.d+'</span>';c.style.transitionDelay=(ix*12)+'ms'});
 }
 var tl=o.tasks.map(function(t){return t[0]+t[1]}).join('|');if(tl!==lastT){lastT=tl;$('tasks').innerHTML=o.tasks.map(function(t,i){return '<li style="animation-delay:'+(i*70)+'ms"><span class="nn">0'+(i+1)+'</span><b>'+t[0]+'</b><span class="ds">'+t[1]+'</span></li>'}).join('')}
}
function syncAll(){document.querySelectorAll('#types .ty').forEach(function(b,i){b.classList.toggle('on',i===S.ty)});sync()}
/* ---------- брендированный пост ---------- */
var rot={i:0,t:null};
function sel(){return PL.map(function(_,i){return i}).filter(function(i){return S.tab==='soc'?S.on[i]:[0,1,4].indexOf(i)>=0})}
function post(i){var B=TYPES[S.ty].br,id=PL[i][0],img=B.it[Math.min(S.it,B.it.length-1)][0];
 var head='<div class="pv-h"><img class="pv-av" src="'+B.av+'" alt=""><div><b>'+B.name+'</b><small>'+B.role+'</small></div>'+logo(i,'pv-pl')+'</div>';
 var im='<img class="pv-img" src="'+img+'" alt="">';
 if(id==='tg'||id==='mx')return '<div class="pv pv-msg">'+head+'<div class="pv-bub">'+im+'<p><b>'+B.t+'</b></p><p>'+B.x+'</p><span class="pv-t">12:40</span></div></div>';
 if(id==='dz'||id==='vc'||id==='hb'||id==='tc'||id==='st')return '<div class="pv">'+head+im+'<h4>'+B.t+'</h4><p>'+B.x+'</p><span class="pv-more">Читать статью</span></div>';
 return '<div class="pv">'+head+'<p style="margin:0 0 12px"><b>'+B.t+'</b> '+B.x+'</p>'+im+'</div>'}
function showPost(k){var s=sel();if(!s.length)return;rot.i=((k%s.length)+s.length)%s.length;var i=s[rot.i],st=$('stage');
 var old=st.querySelector('.pv'),w=document.createElement('div');w.innerHTML=post(i);var n=w.firstChild;n.classList.add('pv-in');st.appendChild(n);
 if(old){old.classList.add('pv-out');setTimeout(function(){old.remove()},400)}
 requestAnimationFrame(function(){requestAnimationFrame(function(){n.classList.remove('pv-in')})});
 $('dots').innerHTML=s.map(function(j,q){return '<button class="'+(q===rot.i?'on':'')+'" data-q="'+q+'" aria-label="'+PL[j][1]+'">'+logo(j,'dl')+'</button>'}).join('');
 $('dots').querySelectorAll('button').forEach(function(b){b.onclick=function(){rotReset();showPost(+b.dataset.q)}})}
function rotReset(){clearInterval(rot.t);rot.t=setInterval(function(){if(window.__still)return;showPost(rot.i+1)},3200);showPost(rot.i)}
function buildBrand(){var B=TYPES[S.ty].br;
 $('items').innerHTML=B.it.map(function(it,i){return '<button class="it'+(i===S.it?' on':'')+'" data-i="'+i+'"><img src="'+it[0]+'" alt=""><div><b>'+it[1]+'</b><span>'+it[2]+'</span></div></button>'}).join('');
 $('items').querySelectorAll('.it').forEach(function(b){b.onclick=function(){S.it=+b.dataset.i;$('items').querySelectorAll('.it').forEach(function(x){x.classList.toggle('on',x===b)});rotReset()}});
 $('demo').innerHTML='<b>Демо-бренд «'+B.name+'»</b> — вымышленный, показан для примера. Для вас оформим в вашем стиле: логотип, цвета и предметы, связанные с вашим делом.';
 $('stage').innerHTML='';rot.i=0;rotReset()}
/* ---------- старт ---------- */
document.querySelectorAll('#seg button').forEach(function(b){b.onclick=function(){S.tab=b.dataset.t;lastT='';buildLeft();sync();rotReset()}});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in')}})},{threshold:.35});io.observe($('chart'));
var lw=innerWidth;window.addEventListener('resize',function(){if(innerWidth===lw)return;lw=innerWidth;buildLeft();lastT='';sync()});
setType(KLIQ_DATA.defaultType);buildBiz();buildLeft();sync();buildBrand();
window.__setType=function(i){setType(i);syncAll();buildBrand()};
window.blog=function(){document.querySelector('#seg button[data-t="blog"]').click()};
window.soc=function(){document.querySelector('#seg button[data-t="soc"]').click()};
window.__S=S;
})();