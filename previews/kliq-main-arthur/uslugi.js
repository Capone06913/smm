(function(){
/* Конструктор p4: тексты, площадки и цены из утверждённого черновика. Главная цифра — сумма в месяц. */
var KLIQ_DATA={
 stepTitle:'Чем вы занимаетесь?',
 stepHint:'Подберём площадки под ваше дело. Любую можно включить или выключить ниже.',
 defaultType:1,
 types:[
 {id:'b2b',n:'Компаниям',s:'производство, опт, IT для бизнеса',pl:['dz','vc','tc','st','tg']},
 {id:'ppl',n:'Услуги',s:'кофейни, салоны, клиники, ремонт',maps:1,pl:['vk','tg','mx','ok']},
 {id:'shop',n:'Товары',s:'магазины, Ozon и Wildberries',pl:['vk','ok','dz','pk']},
 {id:'exp',n:'Эксперты и онлайн-сервисы',s:'юристы, врачи, школы, сервисы',pl:['tg','dz','vc','tc','hb']}
 ]};
var L='assets/logos/';
var PL=[['vk','ВКонтакте',L+'vk-app.svg','Самая большая аудитория'],['tg','Telegram',L+'telegram-app.svg','Канал, который читают'],['mx','MAX',L+'max.png','Новый мессенджер'],['ok','Одноклассники',L+'odnoklassniki-app.svg','Взрослая аудитория'],['dz','Дзен',L+'dzen.png','Статьи и поиск Яндекса'],['tc','TenChat',L+'tenchat.png','Деловая сеть'],['vc','VC.ru',L+'vc.png','Бизнес и предприниматели'],['pk','Пикабу',L+'pikabu.png','Живые истории'],['hb','Хабр',L+'habr.png','Технологии и IT'],['st','Сетка',L+'setka.png','Карьера и эксперты']];
var IDX={};PL.forEach(function(p,i){IDX[p[0]]=i});
var TYPES=KLIQ_DATA.types;
var POSTS=[8,12,20,30];
var VD=[0,4,8,12,20],VDAYS={4:[3],8:[1,3],12:[0,2,4],20:[0,1,2,3,4]};
var WD=[[],[2],[1,4],[0,2,4],[0,1,3,4],[0,1,2,3,4],[0,1,2,3,4,5],[0,1,2,3,4,5,6]];
var S={tab:'soc',ty:KLIQ_DATA.defaultType,on:[],n:20,d:5,v:0};
var CK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
var RM=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
var PICKL={b2b:'Для компаний подберём:',ppl:'Для услуг подберём:',shop:'Для товаров подберём:',exp:'Для экспертов и онлайн-сервисов подберём:'};
function $(id){return document.getElementById(id)}
function fmt(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'\u2009')}
function pl(n,a,b,c){var m=n%10,h=n%100;return m===1&&h!==11?a:(m>=2&&m<=4&&(h<10||h>=20)?b:c)}
function tween(el,to){if(!el)return;if(RM.matches){el._cur=to;el._to=to;el.textContent=fmt(to);return}var cur=el._cur!=null?el._cur:0;if(el._to===to)return;el._to=to;var from=cur;cancelAnimationFrame(el._raf);var t0=performance.now();function st(t){var p=Math.min(1,(t-t0)/650),e=1-Math.pow(1-p,4);el._cur=from+(to-from)*e;el.textContent=fmt(el._cur);if(p<1)el._raf=requestAnimationFrame(st)}el._raf=requestAnimationFrame(st)}
function cnt(){return S.on.reduce(function(a,b){return a+b},0)}
function setType(i){S.ty=i;S.on=PL.map(function(p){return TYPES[i].pl.indexOf(p[0])>=0?1:0})}
function base(k,n){var lo=0;for(var i=0;i<POSTS.length-1;i++)if(n>=POSTS[i])lo=i;var a=POSTS[lo],b=POSTS[lo+1];var va=X.soc[k+'-'+a],vb=X.soc[k+'-'+b];var v=va+(vb-va)*(n-a)/(b-a);return Math.round(v/1000)*1000-100}
function calc(){var o={};
 if(S.tab==='soc'){var k=cnt(),n=S.n,b=base(k,n),vp=X.vid[VD[S.v]]||0;o.k=k;o.n=n;o.tot=k*n;o.month=b+vp;o.unit=Math.round(b/(k*n));o.vid=VD[S.v];
  var wk=Math.max(1,Math.min(7,Math.round(n/4.3)));o.days=WD[wk];o.wk=n>=28?'каждый день':'≈ '+wk+' '+pl(wk,'раз','раза','раз')+' в неделю';o.vdays=VDAYS[o.vid]||[];
  o.sel=PL.filter(function(_,i){return S.on[i]});
  o.tasks=[['Пишем '+n+' '+pl(n,'пост','поста','постов')+' в месяц','о вашем деле, под поиск Яндекса'],['Адаптируем под '+k+' '+pl(k,'площадку','площадки','площадок'),'длина, формат и оформление под каждую'],['Публикуем по графику',o.wk+' — без пропусков'],['Оформляем в вашем стиле','логотип, цвета, фото']];
  if(o.vid)o.tasks.push(['Публикуем ваши ролики: '+o.vid,'оформим и выложим, снимать не нужно']);
  o.tasks.push(['Отчёт каждую неделю','что вышло и что меняем дальше']);}
 else{var d=S.d;o.d=d;o.tot=d*30;o.month=X.blog[d];o.unit=X.blogU[d];
  o.tasks=[['Пишем '+o.tot+' статей в месяц','на темы, по которым вас ищут в Яндексе'],['Дизайн и фото','у каждой статьи свой вид'],['Упоминаем ваш бренд','аккуратно, внутри полезного текста'],['Ставим ссылки','на ваш товар или сайт'],['Отчёт каждую неделю','что вышло и сколько']];}
 return o}
function logo(i,c){return '<img class="'+(c||'lg')+'" src="'+PL[i][2]+'" alt="">'}
function msg(){
 function a(cls,key,file,label){var href=(window.MSG_LINKS&&MSG_LINKS[key])||'#';return '<a class="'+cls+'" href="'+href+'"><img src="assets/logos/'+file+'" alt="">'+label+'</a>'}
 return '<p class="u-cta">Обсудить мой объём</p><div class="u-msg">'+a('tg','tg','telegram-app.svg','Telegram')+a('vk','vk','vk-app.svg','ВКонтакте')+a('mx','max','max.png','MAX')+'</div>';
}
function buildBiz(){
 var h='<div class="hl"><h2>'+KLIQ_DATA.stepTitle+'</h2><span>'+KLIQ_DATA.stepHint+'</span></div><div class="u-types" id="types">'+TYPES.map(function(t,i){return '<button type="button" class="u-ty'+(i===S.ty?' on':'')+'" data-i="'+i+'"><b>'+t.n+'</b><span>'+t.s+'</span><em>'+t.pl.map(function(id){return logo(IDX[id],'ml')}).join('')+'</em></button>'}).join('')+'</div>';
 h+='<div class="u-pick" id="pick"><span class="u-pick-l" id="pick-l"></span><span class="u-pick-ps" id="pick-ps"></span><a href="#where" id="pick-go">смотреть площадки</a></div>';
 $('biz-q').innerHTML=h;
 $('biz-q').querySelectorAll('.u-ty').forEach(function(b){b.onclick=function(){var ch=+b.dataset.i!==S.ty;setType(+b.dataset.i);syncAll();renderPick(ch)}});
 $('pick-go').onclick=function(e){e.preventDefault();var t=$('where');if(!t)return;t.scrollIntoView({behavior:RM.matches?'auto':'smooth',block:'start'})};
 renderPick(false);syncBizVis()}
function renderPick(anim){var L=$('pick-l'),P=$('pick-ps');if(!L)return;var t=TYPES[S.ty];
 L.textContent=PICKL[t.id]||'Подберём:';
 P.innerHTML=t.pl.map(function(id){var i=IDX[id];return '<span class="u-pk">'+logo(i,'pkl')+'<b>'+PL[i][1]+'</b></span>'}).join('');
 if(anim&&!RM.matches){L.animate([{opacity:0},{opacity:1}],{duration:380});}}
function buildLeft(){
 var vol=$('vol'),more=$('more'),card=$('card');
 if(S.tab==='soc'){
  vol.innerHTML='<div class="u-q"><h2>Сколько публикаций</h2><p class="u-sub">В месяц, на каждой площадке. Один текст переделываем под каждую выбранную площадку.</p><div class="u-big"><span class="n" id="vn">20</span><span class="t" id="vl"></span></div><p class="u-wk" id="wk"></p><div class="u-rng"><span class="u-rec" style="left:calc(17px + (100% - 34px) * 12 / 22)">Рекомендуем</span><input type="range" min="8" max="30" step="1" id="rg" aria-label="Публикаций в месяц на площадке"><div class="u-tk" id="tk"></div></div></div>';
  more.innerHTML='<div class="u-q" id="pls-q"><h2>Где публикуем</h2><p class="u-sub">Площадки уже выбраны под ваш бизнес. Включайте и отключайте любые.</p><p class="u-map" id="mapnote"><b>Яндекс Карты</b> — для вашего типа бизнеса советуем добавить. Это отдельная услуга: посчитаем на разборе.</p><div class="u-pls" id="pls">'+PL.map(function(p,i){return '<div class="u-pr" data-i="'+i+'" role="button" tabindex="0">'+logo(i)+'<span class="nm"><b>'+p[1]+'</b><small>'+p[3]+'</small></span><span class="u-tg"></span></div>'}).join('')+'</div></div>'
   +'<div class="u-q u-vid"><h2>Ваши вертикальные видео</h2><div class="u-vrow"><button type="button" class="u-sw" id="sw" aria-label="Видео"></button><div class="u-vq" id="vq">'+[1,2,3,4].map(function(i){return '<button type="button" data-i="'+i+'">'+VD[i]+' в месяц</button>'}).join('')+'</div></div><p class="u-note"><b>Есть свои ролики — оформим и опубликуем их</b> в YouTube Shorts, Дзене, VK Клипах, VK Видео и Rutube. Снимать нам не нужно: нужен ваш материал.</p></div>';
  var tk='';[8,12,20,30].forEach(function(v){tk+='<button type="button" data-v="'+v+'" style="left:calc(17px + (100% - 34px) * '+(v-8)+' / 22)"><b>'+v+'</b><small>'+({8:'2 в неделю',12:'3 в неделю',20:'5 в неделю',30:'каждый день'})[v]+'</small></button>'});
  $('tk').innerHTML=tk;
  $('rg').value=S.n;$('rg').oninput=function(){S.n=+$('rg').value;sync()};
  $('tk').querySelectorAll('button').forEach(function(b){b.onclick=function(){S.n=+b.dataset.v;sync()}});
  $('pls').querySelectorAll('.u-pr').forEach(function(r){function tog(){var i=+r.dataset.i;if(S.on[i]&&cnt()===1)return;S.on[i]=S.on[i]?0:1;sync()}r.onclick=tog;r.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog()}}});
  $('sw').onclick=function(){S.v=S.v?0:1;sync()};
  $('vq').querySelectorAll('button').forEach(function(b){b.onclick=function(){S.v=+b.dataset.i;sync()}});
  card.innerHTML='<div class="u-price"><span class="n" id="pn">0</span><span class="r">₽</span><span class="pm">в месяц</span></div><div class="u-quiet" id="pq"></div><p class="u-from">Услуги — от 52\u00a0900 ₽ в месяц</p><p class="u-from">Цены — ориентир, не оферта</p><div class="u-cal"><div class="ch"><span>Когда выходят публикации</span><span id="cw"></span></div><div class="wd">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(function(d){return '<span>'+d+'</span>'}).join('')+'</div><div id="cg"></div><div class="u-lgd"><span><i></i>публикации</span><span id="lv"><i class="v"></i>ваши видео</span></div></div>'+msg();
  var h='';for(var w=0;w<4;w++){h+='<div class="rw">';for(var d=0;d<7;d++)h+='<div class="dc" data-d="'+d+'"><div class="stk"></div><span class="vb"></span></div>';h+='</div>'}$('cg').innerHTML=h;
 }else{
  vol.innerHTML='<div class="u-q"><h2>Сколько статей</h2><p class="u-sub">Полезные статьи в вашей нише. Чем их больше — тем больше запросов в Яндексе, по которым вас могут находить.</p><div class="u-big"><span class="n" id="vn">5</span><span class="t" id="vl"></span></div><p class="u-wk" id="wk"></p><div class="u-rng"><span class="u-rec" style="left:calc(17px + (100% - 34px) * 4 / 9)">Рекомендуем</span><input type="range" min="1" max="10" step="1" id="rg" aria-label="Статей в день"><div class="u-tk" id="tk"></div></div></div>';
  more.innerHTML='<div class="u-q"><h2>Что в каждой статье</h2><ul class="u-inc">'+['Тема из вашей ниши','Персональный дизайн','SEO под Яндекс','Фото к статье','Упоминания вашего бренда','Ссылки на товар или сайт'].map(function(t){return '<li>'+CK+t+'</li>'}).join('')+'</ul><p class="u-note">Где разместить блог — на вашем сайте или отдельной площадке — решим вместе на разборе.</p></div>';
  var tk='';for(var i=1;i<=10;i++)tk+='<button type="button" data-v="'+i+'" style="left:calc(17px + (100% - 34px) * '+(i-1)+' / 9)"><b>'+i+'</b></button>';
  $('tk').innerHTML=tk;
  $('rg').value=S.d;$('rg').oninput=function(){S.d=+$('rg').value;sync()};
  $('tk').querySelectorAll('button').forEach(function(b){b.onclick=function(){S.d=+b.dataset.v;sync()}});
  card.innerHTML='<div class="u-price"><span class="n" id="pn">0</span><span class="r">₽</span><span class="pm">в месяц</span></div><div class="u-quiet" id="pq"></div><p class="u-from">Услуги — от 52\u00a0900 ₽ в месяц</p><p class="u-from">Цены — ориентир, не оферта</p><div class="u-cal"><div class="ch"><span>Статьи каждый день</span><span id="cw"></span></div><div class="wd">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(function(d){return '<span>'+d+'</span>'}).join('')+'</div><div id="cg"></div></div>'+msg();
  var h='';for(var w=0;w<4;w++){h+='<div class="rw">';for(var d=0;d<7;d++)h+='<div class="dc p" data-d="'+d+'"><div class="stk"></div></div>';h+='</div>'}$('cg').innerHTML=h;
 }
 var ind=document.querySelector('#seg .ind'),b=document.querySelector('#seg button[data-t="'+S.tab+'"]');
 if(ind&&b){ind.style.width=b.offsetWidth+'px';ind.style.transform='translateX('+b.offsetLeft+'px)';}
 document.querySelectorAll('#seg button').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});
}
var lastT='';
function sync(){var o=calc();
 tween($('pn'),o.month);
 var rg=$('rg');if(!rg)return;
 if(S.tab==='soc'){
  rg.value=S.n;rg.style.setProperty('--p',((S.n-8)/22*100)+'%');
  $('vn').textContent=S.n;
  $('vl').innerHTML=pl(S.n,'публикация','публикации','публикаций')+'<br>на площадке';
  $('wk').textContent=o.wk+' · всего '+o.tot+' '+pl(o.tot,'публикация','публикации','публикаций')+' в месяц';
  $('tk').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',+b.dataset.v===S.n)});
  $('pls').querySelectorAll('.u-pr').forEach(function(r){var on=!!S.on[+r.dataset.i];r.classList.toggle('on',on);r.setAttribute('aria-pressed',on?'true':'false')});
  $('mapnote').style.display=TYPES[S.ty].maps?'':'none';
  $('sw').classList.toggle('on',!!S.v);$('sw').setAttribute('aria-pressed',S.v?'true':'false');
  $('vq').classList.toggle('on',!!S.v);
  $('vq').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',+b.dataset.i===S.v)});
  $('lv').style.display=o.vid?'':'none';$('cw').textContent=o.wk;
  $('pq').innerHTML='≈ <b>'+fmt(o.unit)+' ₽</b> за публикацию · '+o.tot+' '+pl(o.tot,'публикация','публикации','публикаций')+(o.vid?' и '+o.vid+' видео':'');
  var sel='<img src="'+o.sel[0][2]+'" alt="">'+(o.k>1?'<span class="more">+'+(o.k-1)+'</span>':'');
  document.querySelectorAll('#cg .dc').forEach(function(c){var d=+c.dataset.d,p=o.days.indexOf(d)>=0;c.classList.toggle('p',p);c.querySelector('.stk').innerHTML=p?sel:'';c.classList.toggle('v',o.vdays.indexOf(d)>=0)});
 }else{
  rg.value=S.d;rg.style.setProperty('--p',((S.d-1)/9*100)+'%');
  $('vn').textContent=S.d;
  $('vl').innerHTML=pl(S.d,'статья','статьи','статей')+'<br>в день';
  $('wk').textContent='Всего '+o.tot+' '+pl(o.tot,'статья','статьи','статей')+' в месяц'+(S.d===5?' · рекомендуем':'');
  $('tk').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',+b.dataset.v===S.d)});
  $('pq').innerHTML='≈ <b>'+fmt(o.unit)+' ₽</b> за статью · '+o.tot+' '+pl(o.tot,'статья','статьи','статей');
  $('cw').textContent=S.d+' в день';
  document.querySelectorAll('#cg .dc').forEach(function(c){c.querySelector('.stk').innerHTML='<span style="font:800 11px Montserrat,sans-serif;color:#C94A00">×'+S.d+'</span>'});
 }
 var tl=o.tasks.map(function(t){return t[0]+t[1]}).join('|');
 if(tl!==lastT){lastT=tl;var tasks=$('tasks');if(tasks)tasks.innerHTML=o.tasks.map(function(t,i){return '<li><span class="nn">0'+(i+1)+'</span><b>'+t[0]+'</b><span class="ds">'+t[1]+'</span></li>'}).join('')}}
function syncBizVis(){var b=$('biz-q');if(b)b.hidden=S.tab!=='soc'}
function syncAll(){document.querySelectorAll('#types .u-ty').forEach(function(b,i){b.classList.toggle('on',i===S.ty)});sync()}
document.querySelectorAll('#seg button').forEach(function(b){b.onclick=function(){S.tab=b.dataset.t;lastT='';buildLeft();sync();syncBizVis()}});
var chart=$('chart');
if(chart&&'IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)e.target.classList.add('in')})},{threshold:.35}).observe(chart)}
else if(chart)chart.classList.add('in');
var lw=innerWidth;window.addEventListener('resize',function(){if(innerWidth===lw)return;lw=innerWidth;buildLeft();lastT='';sync();syncBizVis()});
setType(KLIQ_DATA.defaultType);buildBiz();buildLeft();sync();
})();
