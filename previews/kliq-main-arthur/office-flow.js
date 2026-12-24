/* office-flow.js v2 — живой офис KLIQ. Цепочка: заявка → менеджер → стратег → специалисты → публикация → доход и новая заявка. Пути в обход мебели по сетке. Без библиотек. */
(function(){
var root=document.querySelector('[data-kof]'); if(!root) return;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var LOGO={tg:'assets/office/telegram.svg',vk:'assets/office/vk.svg',max:'assets/office/max.png'};
var LNAME={tg:'Telegram',vk:'ВКонтакте',max:'MAX'};
var CHS=['tg','vk','max'];
function pick(a){return a[Math.floor(Math.random()*a.length)];}
function rnd(a,b){return a+Math.random()*(b-a);}
function fmt(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'\u2009');}
/* роли и их задачи: t — что делает, pub — что уходит в публикации, ch — площадка */
var ROLES=[
 {id:'strat',firstName:'Максим',name:'Стратег',short:'Стр',shirt:'#0C0D0F',acc:'#FFFFFF',pants:'#0C0D0F',skin:'#F3CDB1',hair:'#3B2A20',hs:1,
  about:'Разбирает каждую заявку и решает, что сделать: пост, обложку, статью или карточку на картах. Раздаёт задачи команде.',
  tasks:[{t:'Разобрать заявку',k:'lead'},{t:'План на неделю',k:'plan'},{t:'Разбор конкурентов',k:'comp'}]},
 {id:'smm',firstName:'Мария',name:'Соцсети',short:'Соц',shirt:'#FF5B02',acc:'#FFD9B8',pants:'#0B3EE9',skin:'#F6D7BF',hair:'#0C0D0F',hs:2,
  about:'Ведёт ВКонтакте, Telegram и MAX: пишет посты по плану и отвечает подписчикам.',
  tasks:[{t:'Пост ВКонтакте',pub:'Пост',ch:'vk',m:34000},{t:'Пост в Telegram',pub:'Пост',ch:'tg',m:30000},{t:'Пост в MAX',pub:'Пост',ch:'max',m:26000}]},
 {id:'des',firstName:'Анна',name:'Дизайнер',short:'Диз',shirt:'#0B3EE9',acc:'#C4D1F8',pants:'#0C0D0F',skin:'#E8B996',hair:'#6B4A35',hs:3,
  about:'Делает обложки, оформление группы и картинки к постам в вашем стиле.',
  tasks:[{t:'Обложка поста',pub:'Обложка',m:22000},{t:'Оформление группы',pub:'Оформление',m:68000},{t:'Баннер акции',pub:'Баннер',m:38000}]},
 {id:'site',firstName:'Дмитрий',name:'Сайт',short:'Сайт',shirt:'#5C80F0',acc:'#0C0D0F',pants:'#0C0D0F',skin:'#F3CDB1',hair:'#0C0D0F',hs:5,
  about:'Пишет статьи и страницы, чтобы ваш сайт находили в Яндексе.',
  tasks:[{t:'Статья под поиск',pub:'Статья',m:46000},{t:'Страница услуги',pub:'Страница',m:78000},{t:'Ответы для Алисы',pub:'Ответы',m:32000}]},
 {id:'maps',firstName:'Ольга',name:'Карты',short:'Карты',shirt:'#FF9A55',acc:'#FFFFFF',pants:'#0B3EE9',skin:'#D9A57E',hair:'#0C0D0F',hs:6,
  about:'Ведёт карточку в Яндекс Картах: фото, услуги и ответы на отзывы.',
  tasks:[{t:'Ответ на отзыв',pub:'Ответ',m:24000},{t:'Фото в карточку',pub:'Фото',m:26000},{t:'Обновить услуги',pub:'Карточка',m:52000}]},
 {id:'mgr',firstName:'Сергей',name:'Менеджер',short:'Мен',shirt:'#F6F2EC',acc:'#FF5B02',pants:'#0C0D0F',skin:'#F6D7BF',hair:'#3B2A20',hs:4,
  about:'Первым видит новую заявку, берёт её и передаёт стратегу. Отвечает клиентам и собирает отчёт недели.',
  tasks:[{t:'Взять новую заявку',k:'take'},{t:'Ответить клиенту',k:'reply'},{t:'Собрать отчёт недели',k:'report'}]},
 {id:'dir',firstName:'Александр',name:'Директор',short:'Дир',shirt:'#FFFFFF',acc:'#0C0D0F',pants:'#0C0D0F',skin:'#E8B996',hair:'#8A8D94',hs:1,tie:1,
  about:'Следит, чтобы всё было сделано хорошо: проверяет работы, принимает их или возвращает на доработку, ведёт планёрки.',
  tasks:[{t:'Проверить работы',k:'check'},{t:'Планёрка',k:'meet'},{t:'Разбор заявки',k:'lead'}]}
];
var BY={};ROLES.forEach(function(r,i){r.i=i;BY[r.id]=r;});
/* раскладки (дизайн-пиксели) */
var LAY={
 wide:{W:1240,H:734,
  it:{zA:[24,84,300,548],zB:[348,84,540,360],zC:[912,84,304,222],zE:[912,318,304,130],zD:[348,468,868,172],
   plan:[24,22],queue:[0,22,0,0,1216],
   rk0:[48,116,32,88],rk1:[88,116,32,88],rk2:[128,116,32,88],rk3:[168,116,32,88],load:[212,116,88,88],pl0:[850,380,28,56],
   rep:[48,230,252,100],cal:[48,344,252,88],team:[48,446,252,172],
   cash:[928,106,272,70],inbox:[928,186,272,112],pub:[928,342,272,98],
   cof:[372,512,40,56],cool:[428,508,34,60],shelf:[482,510,110,58],
   tab:[624,546,126,58],ch0:[598,560,18,18],ch1:[758,560,18,18],
   bean0:[800,540,58,46],bean1:[878,566,58,46],bean2:[956,538,58,46],arm0:[1040,540,50,52],arm1:[1108,540,50,52],
   lamp:[1186,500,20,80],pl1:[1156,584,30,54],pl2:[362,584,30,54],
   stat:[380,660,480,62]},
  desks:[[420,132],[590,132],[760,132],[420,286],[590,286],[760,286]],small:false,
  sp:{inbox:[900,240]},meet:[640,262],
  rest:[[607,580,1,1,'Играю в настолку'],[767,580,1,-1,'Играю в настолку'],[829,582,1,1,'Отдыхаю'],[907,608,1,1,'Отдыхаю'],[985,580,1,-1,'Отдыхаю'],[1065,588,1,-1,'Читаю'],[1133,588,1,-1,'Отдыхаю'],[392,586,0,1,'Пью кофе','coffee'],[445,586,0,-1,'Пью воду'],[537,586,0,1,'Смотрю книги']],
  look:[[314,300,'Смотрю отчёт'],[314,420,'Сверяю план'],[900,400,'Смотрю публикации'],[540,262,'Обсуждаем идею'],[720,262,'Сверяем задачи'],[480,424,'Сверяю план'],[680,424,'Обсуждаем идею'],[470,624,'Пять минут']]},
 tall:{W:360,H:990,
  it:{stat:[12,12,336,52],zB:[12,76,336,336],zC:[12,424,336,186],zE:[12,622,336,128],zD:[12,762,336,214],
   cash:[48,446,264,58],inbox:[48,512,264,88],pub:[48,646,264,94],
   cof:[36,796,32,44],cool:[80,794,26,46],shelf:[118,800,78,40],
   tab:[236,806,70,36],ch0:[210,812,16,16],ch1:[316,812,16,16],
   bean0:[34,888,50,40],arm0:[104,884,46,48],bean1:[176,888,50,40],arm1:[246,884,46,48],
   pl1:[300,934,26,40],pl2:[30,934,26,40]},
  desks:[[46,128],[152,128],[258,128],[46,272],[152,272],[258,272]],small:true,
  sp:{inbox:[22,556]},meet:[180,244],
  rest:[[218,838,1,1,'Играю в настолку'],[324,838,1,-1,'Играю в настолку'],[59,924,1,1,'Отдыхаю'],[127,926,1,1,'Читаю'],[201,924,1,-1,'Отдыхаю'],[269,926,1,-1,'Отдыхаю'],[52,862,0,1,'Пью кофе','coffee'],[93,862,0,-1,'Пью воду'],[157,862,0,1,'Смотрю книги']],
  look:[[22,500,'Смотрю заявки'],[338,500,'Смотрю кассу'],[338,700,'Смотрю публикации'],[22,700,'Сверяю план'],[100,244,'Сверяем задачи'],[240,244,'Обсуждаем идею'],[180,392,'Сверяю план']]}
};
var BLOCK=/^(rk|pl|load|rep|cal|team|inbox|cash|pub|tab|bean|arm|cof|cool|shelf|lamp|stat|plan|queue)/;var SOFT=/^(pl\d|tab|bean|arm|cof|cool|shelf|lamp)/;
var MODE=null,L=null,S=1,T=0;
var stage=document.createElement('div');stage.className='kof-stage';root.appendChild(stage);
var info=document.createElement('div');info.className='kinfo';info.setAttribute('role','dialog');root.appendChild(info);
function mk(cls,html){var e=document.createElement('div');e.className=cls;if(html)e.innerHTML=html;stage.appendChild(e);return e;}
var E={};
E.zA=mk('kz','<b>Аналитика</b>');E.zB=mk('kz','<b>Рабочая зона</b>');E.zC=mk('kz','<b>Заявки</b>');E.zE=mk('kz','<b>Публикации</b>');E.zD=mk('kz rug','<b>Зона отдыха</b>');
var STEPS=['Заявка','Менеджер','Стратег','Специалисты','Проверка','Публикация','Доход'];
E.plan=mk('kbar',STEPS.map(function(s,k){return (k?'<span class="karr">→</span>':'')+'<span class="kstep">'+s+'</span>';}).join(''));
E.queue=mk('kbar','<em>Дальше в работе</em><span class="kq"></span><span class="kq"></span><span class="kq"></span>');
var rackHTML='<span><i></i><i></i><i></i></span>'.repeat(4)+'<u><i></i></u>';
['rk0','rk1','rk2','rk3'].forEach(function(k){E[k]=mk('krk',rackHTML);});
E.load=mk('kc','<h5>Нагрузка <small data-ld></small></h5><svg class="k-spark" viewBox="0 0 80 30" preserveAspectRatio="none"><polyline points=""/><circle r="2.2"/></svg><div class="k-ld"><b>Команда</b><em><i data-l1></i></em></div><div class="k-ld"><b>Очередь</b><em><i data-l2></i></em></div>');
function plant(){return '<svg viewBox="0 0 40 78"><g><path class="lf" d="M20 46C9 40 4 28 8 18c8 4 13 15 12 28z" fill="#C4D1F8"/><path class="lf" d="M20 46c11-6 16-18 12-28-8 4-13 15-12 28z" fill="#5C80F0"/><path class="lf" d="M20 48C16 34 18 16 20 6c3 10 4 28 0 42z" fill="#0B3EE9"/></g><path d="M9 46h22l-3 28a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z" fill="#fff" stroke="#0C0D0F" stroke-width="1.4"/><path d="M10.5 55h19" stroke="#FF5B02" stroke-width="2"/></svg>';}
['pl0','pl1','pl2'].forEach(function(k){E[k]=mk('kpl',plant());});
E.rep=mk('kc','<h5>Отчёт недели <small>задач за смену</small></h5><div class="k-rep">'+ROLES.map(function(r){return '<div><b>0</b><i style="background:'+(r.id==='mgr'||r.id==='dir'?'#FFD9B8':r.shirt)+'"></i><span>'+r.short+'</span></div>';}).join('')+'</div>');
E.cal=mk('kc','<h5>Контент-план <small>2 недели</small></h5><div class="k-cal">'+'<i><img alt=""></i>'.repeat(14)+'</div>');
E.team=mk('kc','<h5>Команда <small>сделано</small></h5><ul class="k-team">'+ROLES.map(function(r){return '<li><i style="background:'+r.shirt+'"></i><b>'+r.name+'</b><span></span><em>0</em></li>';}).join('')+'</ul>');
E.inbox=mk('kc','<h5>Новые заявки</h5><ul class="k-in"></ul>');
E.cash=mk('kcash','<div class="dsp"><small>Касса · доход за смену</small><b data-cash>0 ₽</b><span class="dlt"></span></div><div class="bd"><i></i><u></u></div>');
E.pub=mk('kc','<h5>Вышло сегодня <small data-pubn>0</small></h5><div class="k-pub"></div>');
E.tab=mk('ktab');['ch0','ch1'].forEach(function(k){E[k]=mk('kch');});
['bean0','bean1','bean2'].forEach(function(k,n){E[k]=mk('kbean b'+n);});
E.arm0=mk('karm','<div class="bk"></div><div class="st"></div>');E.arm1=mk('karm','<div class="bk"></div><div class="st"></div>');
E.cof=mk('kcof');E.cool=mk('kcool');E.lamp=mk('klamp');
E.shelf=mk('kshelf','<div><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>');
E.stat=mk('kstat','<div><small>Заявки</small><b data-s="leads">0</b></div><div><small>Доход</small><b class="or" data-s="inc">0 ₽</b></div><div><small>Публикации</small><b data-s="pubs">0</b></div><div><small>В работе</small><b data-s="act">0</b></div>');
/* экраны по ролям: элементы .p проявляются по мере работы */
var SCR={
 strat:'<rect x="4" y="4" width="26" height="3" rx="1.5" fill="#0C0D0F" class="p"/><rect x="4" y="11" width="3" height="3" rx=".8" fill="#FF5B02" class="p"/><rect x="9" y="11.5" width="18" height="2" rx="1" fill="#9EA1A8" class="p"/><rect x="4" y="17" width="3" height="3" rx=".8" fill="#FF5B02" class="p"/><rect x="9" y="17.5" width="14" height="2" rx="1" fill="#9EA1A8" class="p"/><rect x="4" y="23" width="3" height="3" rx=".8" fill="#0B3EE9" class="p"/><rect x="9" y="23.5" width="16" height="2" rx="1" fill="#9EA1A8" class="p"/><polyline points="34,30 40,24 45,27 52,15" fill="none" stroke="#0B3EE9" stroke-width="2" stroke-linecap="round" class="p"/><circle cx="52" cy="15" r="2" fill="#FF5B02" class="p"/>',
 smm:'<rect x="12" y="3" width="30" height="31" rx="3" fill="#fff" class="p"/><circle cx="17" cy="8" r="2.4" fill="#FF5B02" class="p"/><rect x="21" y="7" width="12" height="2" rx="1" fill="#0C0D0F" class="p"/><rect x="15" y="12" width="24" height="12" rx="2" fill="#FFD9B8" class="p"/><circle cx="33" cy="16" r="2.6" fill="#FF5B02" class="p"/><path d="M15 24l7-6 5 4 4-3 8 5z" fill="#FF9A55" class="p"/><rect x="15" y="27" width="20" height="2" rx="1" fill="#9EA1A8" class="p"/><rect x="15" y="30.5" width="13" height="2" rx="1" fill="#9EA1A8" class="p"/>',
 des:'<rect x="5" y="4" width="44" height="28" rx="2" fill="#F6F2EC" class="p"/><circle cx="17" cy="17" r="8" fill="#FF5B02" class="p"/><rect x="26" y="9" width="17" height="13" rx="2" fill="#0B3EE9" class="p"/><rect x="26" y="25" width="15" height="2.4" rx="1.2" fill="#0C0D0F" class="p"/><rect x="9" y="27" width="10" height="2" rx="1" fill="#9EA1A8" class="p"/><path d="M48 6l4 10-3-1-1 4z" fill="#0C0D0F" class="p"/>',
 site:'<rect x="3" y="3" width="48" height="5" rx="1.5" fill="#DDE4F8" class="p"/><circle cx="6" cy="5.5" r=".9" fill="#FF5B02" class="p"/><rect x="5" y="11" width="44" height="10" rx="2" fill="#0B3EE9" class="p"/><rect x="8" y="14" width="18" height="2" rx="1" fill="#fff" class="p"/><rect x="8" y="17.5" width="10" height="2" rx="1" fill="#FF9A55" class="p"/><rect x="5" y="24" width="20" height="2" rx="1" fill="#9EA1A8" class="p"/><rect x="29" y="24" width="20" height="2" rx="1" fill="#9EA1A8" class="p"/><rect x="5" y="28.5" width="14" height="2" rx="1" fill="#9EA1A8" class="p"/><rect x="29" y="28.5" width="12" height="4" rx="2" fill="#FF5B02" class="p"/>',
 maps:'<rect x="2" y="2" width="50" height="32" rx="2" fill="#F1EEE8" class="p"/><path d="M2 22L52 10M18 2l8 32M2 30l22-4 28 6" stroke="#fff" stroke-width="3" fill="none" class="p"/><rect x="31" y="17" width="9" height="7" rx="1" fill="#C4D1F8" class="p"/><rect x="7" y="7" width="8" height="8" rx="1" fill="#DCD6CE" class="p"/><path d="M27 6a5 5 0 0 1 5 5c0 4-5 9-5 9s-5-5-5-9a5 5 0 0 1 5-5z" fill="#FF5B02" class="p"/><circle cx="27" cy="11" r="1.8" fill="#fff" class="p"/>',
 mgr:'<rect x="4" y="4" width="26" height="7" rx="3.5" fill="#E7E3DC" class="p"/><rect x="22" y="13" width="28" height="7" rx="3.5" fill="#0B3EE9" class="p"/><rect x="4" y="22" width="20" height="7" rx="3.5" fill="#E7E3DC" class="p"/><circle cx="31" cy="29" r="1.3" fill="#9EA1A8" class="p"/><circle cx="35" cy="29" r="1.3" fill="#9EA1A8" class="p"/><circle cx="39" cy="29" r="1.3" fill="#9EA1A8" class="p"/>'
};
var CHAIR='<svg viewBox="0 0 28 34"><rect x="3" y="2" width="9" height="17" rx="4" fill="#DCD6CE" stroke="#0C0D0F" stroke-width="1.3"/><rect x="3" y="16" width="20" height="6" rx="3" fill="#DCD6CE" stroke="#0C0D0F" stroke-width="1.3"/><rect x="12.5" y="22" width="3" height="6" fill="#0C0D0F"/><path d="M5 31h18" stroke="#0C0D0F" stroke-width="2.4" stroke-linecap="round"/></svg>';
var desks=ROLES.slice(0,6).map(function(r){
 var d=mk('kd','<div class="prog"><i></i></div><div class="mon"><div class="scr"><svg viewBox="0 0 54 36">'+SCR[r.id]+'</svg></div></div><div class="stn"></div><div class="kb"></div><div class="mug"></div><div class="top"></div>');
 var c=mk('kchr',CHAIR);
 return {el:d,chair:c,fill:d.querySelector('.prog i'),ps:[].slice.call(d.querySelectorAll('.p')),x:0,y:0};
});
var HAIR={
 1:'<path d="M8.6 10.6a7.4 7.4 0 0 1 14.8 0c-2.4-1.9-4.9-2.6-7.6-2.4-2.6.2-4.8 1-7.2 2.4z" fill="H" stroke="#0C0D0F" stroke-width="1"/>',
 2:'<path d="M8.7 11.4c-.8-5.2 2.9-8.9 7.5-8.7 4.7.2 7.7 3.7 7 8.4-1.4-3.1-4.6-4.9-8.2-4.5-2.4.3-4.6 1.9-6.3 4.8z" fill="H" stroke="#0C0D0F" stroke-width="1"/>',
 3:'<circle cx="16" cy="2.6" r="3" fill="H" stroke="#0C0D0F" stroke-width="1"/><path d="M8.6 10.6a7.4 7.4 0 0 1 14.8 0c-2.2-2.2-4.7-3-7.4-3s-5.2.8-7.4 3z" fill="H" stroke="#0C0D0F" stroke-width="1"/>',
 4:'<path d="M8.6 11.5c0-5.4 3.3-8.2 7.4-8.2s7.4 2.8 7.4 8.2c-1.6-1.9-3-3.5-7.4-3.9-3.8.3-5.8 2-7.4 3.9z" fill="H" stroke="#0C0D0F" stroke-width="1"/>',
 5:'<g fill="H" stroke="#0C0D0F" stroke-width="1"><circle cx="10" cy="8" r="2.8"/><circle cx="13" cy="5" r="2.9"/><circle cx="16.5" cy="4.2" r="3"/><circle cx="20" cy="5.2" r="2.9"/><circle cx="22.4" cy="8.2" r="2.7"/></g>',
 6:'<path d="M8.4 10.2a7.6 7.6 0 0 1 15.2 0z" fill="#0B3EE9" stroke="#0C0D0F" stroke-width="1"/><rect x="18" y="8.8" width="8.5" height="2.2" rx="1.1" fill="#0B3EE9" stroke="#0C0D0F" stroke-width="1"/>'
};
function sprite(r){
 var back=r.hs===4?'<path d="M8.4 11c0-5 3.4-7.8 7.6-7.8s7.6 2.8 7.6 7.8v9.6h-2.6v-5.2H11v5.2H8.4z" fill="'+r.hair+'" stroke="#0C0D0F" stroke-width="1"/>':'';
 var st=' stroke="#0C0D0F" stroke-width="1"';
 return '<svg viewBox="0 0 32 48" aria-hidden="true"><ellipse cx="16" cy="46" rx="11" ry="2.8" fill="rgba(12,13,15,.10)"/><ellipse cx="16" cy="46" rx="7" ry="1.8" fill="rgba(12,13,15,.14)"/>'+
 '<g class="up">'+
 '<g class="lg lg1"><rect x="10.8" y="31" width="4.8" height="12" rx="2.2" fill="'+r.pants+'"/><rect x="10" y="41.6" width="7.6" height="3.4" rx="1.7" fill="#0C0D0F"/></g>'+
 '<g class="lg lg2"><rect x="16.4" y="31" width="4.8" height="12" rx="2.2" fill="'+r.pants+'"/><rect x="15.6" y="41.6" width="7.6" height="3.4" rx="1.7" fill="#0C0D0F"/></g>'+
 '<g class="bdy">'+
 '<g class="arm arm1"><rect x="6.2" y="18.6" width="4.6" height="9" rx="2.3" fill="'+r.shirt+'"'+st+'/><circle cx="8.5" cy="29.4" r="2" fill="'+r.skin+'"'+st+'/></g>'+
 '<rect x="8.4" y="17.2" width="15.2" height="16" rx="5.2" fill="'+r.shirt+'"'+st+'/>'+
 '<path d="M13 17.4l3 3.4 3-3.4" fill="none" stroke="'+r.acc+'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'+
 '<rect x="8.9" y="29.6" width="14.2" height="1.6" fill="rgba(12,13,15,.18)"/>'+(r.tie?'<path d="M16 19.4l-1.6 2.3 1.6 6.4 1.6-6.4z" fill="#FF5B02" stroke="#0C0D0F" stroke-width=".8" stroke-linejoin="round"/>':'')+
 '<g class="hd">'+back+'<rect x="14.2" y="15" width="3.6" height="3.4" fill="'+r.skin+'"/><circle cx="16" cy="10.8" r="7.2" fill="'+r.skin+'"'+st+'/>'+HAIR[r.hs].replace(/H/g,r.hair)+
 '<circle cx="17.8" cy="11.6" r=".95" fill="#0C0D0F"/><circle cx="21.2" cy="11.6" r=".95" fill="#0C0D0F"/><path d="M18.6 14.4q1.3.9 2.6 0" fill="none" stroke="#0C0D0F" stroke-width=".9" stroke-linecap="round"/><circle cx="12.2" cy="12" r="1.3" fill="'+r.skin+'"'+st+'/></g>'+
 '<g class="arm arm2"><rect x="21.2" y="18.6" width="4.6" height="9" rx="2.3" fill="'+r.shirt+'"'+st+'/><circle cx="23.5" cy="29.4" r="2" fill="'+r.skin+'"'+st+'/><g class="carry"><rect x="20" y="26.5" width="11" height="8" rx="1.5" fill="#FF5B02" stroke="#0C0D0F" stroke-width="1"/><rect x="22" y="29" width="6" height="1.4" rx=".7" fill="#fff"/></g></g>'+
 '</g></g></svg>';
}
var W=ROLES.map(function(r,i){
 var el=mk('kw','<div class="bub"></div>'+sprite(r)+'<div class="nm">'+r.firstName+'</div>');
 el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-label',r.firstName+', '+r.name.toLowerCase()+': подробнее');
 return {i:i,r:r,el:el,svg:el.querySelector('svg'),bub:el.querySelector('.bub'),nm:el.querySelector('.nm'),row:E.team.querySelectorAll('.k-team li')[i],
  x:0,y:0,path:[],state:'look',until:0,energy:rnd(70,100),q:[],leads:[],reviews:[],checks:0,tok:0,manual:null,busy:false,face:1,onArrive:null,onDone:null,spot:null,bubT:0,bubAt:0,bw:0,started:0,dur:0,done:0,doing:'',carry:false,sit:false};
});
var MGR=W[5],STR=W[0],DIR=W[6];
/* ---------- раскладка и сетка путей ---------- */
function place(e,a){e.style.left=a[0]+'px';e.style.top=a[1]+'px';e.style.width=a[2]?a[2]+'px':'';e.style.height=a[3]?a[3]+'px':'';if(a[4]){e.style.left='auto';e.style.right=(L.W-a[4])+'px';}else e.style.right='';e.style.display='';}
var G=null;
function deskDims(){return L.small?{w:84*.78,h:70*.78}:{w:84,h:70};}
function spotOf(i){if(i>5)return L.look[0];var d=desks[i],dd=deskDims();return [d.x-18,d.y+dd.h-2];}
function standSpot(i){var d=desks[i],dd=deskDims();return [d.x+dd.w*.62,d.y+dd.h+26];}
function buildGrid(){
 var cs=8,nx=Math.ceil(L.W/cs),ny=Math.ceil(L.H/cs),f=new Uint8Array(nx*ny),obs=[],dd=deskDims();
 Object.keys(L.it).forEach(function(k){if(BLOCK.test(k)){var a=L.it[k].slice();if(k==='plan'){a=[a[0],a[1],E.plan.offsetWidth||460,34];}if(k==='queue'){var qw=E.queue.offsetWidth||420;a=[a[4]-qw,a[1],qw,34];}a[4]=SOFT.test(k)?1:0;obs.push(a);}});
 desks.forEach(function(d){obs.push([d.x+4,d.y,dd.w-4,dd.h]);});
 for(var cy=0;cy<ny;cy++)for(var cx=0;cx<nx;cx++){var px=cx*cs+cs/2,py=cy*cs+cs/2,ok=px>18&&px<L.W-18&&py>54&&py<L.H-12;
  for(var k=0;ok&&k<obs.length;k++){var o=obs[k],mx=o[4]?14:17,mt=o[4]?4:5,mb=o[4]?8:46;if(px>o[0]-mx&&px<o[0]+o[2]+mx&&py>o[1]-mt&&py<o[1]+o[3]+mb)ok=false;}
  f[cy*nx+cx]=ok?1:0;}
 G={cs:cs,nx:nx,ny:ny,f:f};
}
function free(x,y){var cx=Math.floor(x/G.cs),cy=Math.floor(y/G.cs);if(cx<0||cy<0||cx>=G.nx||cy>=G.ny)return false;return G.f[cy*G.nx+cx]===1;}
function nearest(cx,cy){if(G.f[cy*G.nx+cx])return [cx,cy];for(var r=1;r<20;r++)for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;var x=cx+dx,y=cy+dy;if(x>=0&&y>=0&&x<G.nx&&y<G.ny&&G.f[y*G.nx+x])return [x,y];}return [cx,cy];}
function los(a,b){var d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/4);for(var k=1;k<n;k++){var t=k/n;if(!free(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))return false;}return true;}
function findPath(x0,y0,x1,y1,self,useDyn){
 if(useDyn===undefined)useDyn=true;
 var cs=G.cs,nx=G.nx,s=nearest(Math.min(nx-1,Math.max(0,Math.floor(x0/cs))),Math.min(G.ny-1,Math.max(0,Math.floor(y0/cs)))),g=nearest(Math.min(nx-1,Math.max(0,Math.floor(x1/cs))),Math.min(G.ny-1,Math.max(0,Math.floor(y1/cs))));
 var si=s[1]*nx+s[0],gi=g[1]*nx+g[0],N=nx*G.ny,dyn=new Uint8Array(N),gs=new Float32Array(N).fill(1e9),came=new Int32Array(N).fill(-1),closed=new Uint8Array(N),heap=[];
 if(useDyn)W.forEach(function(o){if(o===self||o.state==='walk')return;var ox=Math.floor(o.x/cs),oy=Math.floor(o.y/cs),r=Math.ceil(16/cs);for(var yy=-r;yy<=r;yy++)for(var xx=-r;xx<=r;xx++){var qx=ox+xx,qy=oy+yy;if(qx<0||qy<0||qx>=nx||qy>=G.ny)continue;if(Math.hypot(xx*cs,yy*cs)<=16)dyn[qy*nx+qx]=1;}});
 function h(i){var dx=Math.abs(i%nx-g[0]),dy=Math.abs((i/nx|0)-g[1]);return Math.max(dx,dy)+.414*Math.min(dx,dy);}
 function push(i,p){heap.push([p,i]);var c=heap.length-1;while(c>0){var pa=(c-1)>>1;if(heap[pa][0]<=heap[c][0])break;var t=heap[pa];heap[pa]=heap[c];heap[c]=t;c=pa;}}
 function pop(){var top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;var c=0;for(;;){var l=2*c+1,r=l+1,m=c;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===c)break;var t=heap[m];heap[m]=heap[c];heap[c]=t;c=m;}}return top[1];}
 gs[si]=0;push(si,h(si));var found=false,it=0;
 while(heap.length&&it++<20000){var cur=pop();if(cur===gi){found=true;break;}if(closed[cur])continue;closed[cur]=1;var cx=cur%nx,cy=cur/nx|0;
  for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;var x=cx+dx,y=cy+dy;if(x<0||y<0||x>=nx||y>=G.ny)continue;var ni=y*nx+x;if(!G.f[ni]||closed[ni])continue;if(ni!==gi&&dyn[ni])continue;if(dx&&dy&&(!G.f[cy*nx+x]||!G.f[y*nx+cx]))continue;
   var ng=gs[cur]+(dx&&dy?1.414:1);if(ng<gs[ni]){gs[ni]=ng;came[ni]=cur;push(ni,ng+h(ni));}}}
 if(!found&&useDyn)return findPath(x0,y0,x1,y1,self,false);
 var pts=[];if(found){for(var c=gi;c!==-1;c=came[c])pts.push([(c%nx)*cs+cs/2,(c/nx|0)*cs+cs/2]);pts.reverse();}
 /* выпрямление пути */
 var out=[],a=[x0,y0],k=0;if(pts.length){if(!free(x0,y0)){out.push(pts[0]);a=pts[0];}
  while(k<pts.length-1){var j=pts.length-1;while(j>k+1&&!los(a,pts[j]))j--;out.push(pts[j]);a=pts[j];k=j;}}
 out.push([x1,y1]);return out;
}
function fitH(){
 if(innerWidth<901||innerHeight<600)return 0;
 var cs=getComputedStyle(sec),hd=document.querySelector('.hdr');
 sec.style.setProperty('--hh',(hd?Math.round(hd.getBoundingClientRect().height):83)+'px');
 return sec.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
}
var sec=root.closest('.kof-sec')||root.parentNode,FIT=0;
function layout(){
 FIT=fitH();root.style.width='';
 var w=root.clientWidth,mode=w>=900?'wide':'tall';
 if(mode!==MODE){
  var first=!MODE;MODE=mode;L=LAY[mode];root.classList.toggle('tall',mode==='tall');
  stage.style.width=L.W+'px';stage.style.height=L.H+'px';
  Object.keys(E).forEach(function(k){if(L.it[k])place(E[k],L.it[k]);else E[k].style.display='none';});
  E.stat.classList.toggle('tall',mode==='tall');
  var dd=deskDims();
  desks.forEach(function(d,i){var p=L.desks[i];d.x=p[0];d.y=p[1];d.el.style.left=p[0]+'px';d.el.style.top=p[1]+'px';d.el.classList.toggle('sm',L.small);var s=spotOf(i);d.chair.style.left=(s[0]-13)+'px';d.chair.style.top=(s[1]-31)+'px';d.chair.style.zIndex=100+Math.round(s[1])-3;});
  buildGrid();
  if(!first)W.forEach(function(w){var s=spotOf(w.i);w.x=s[0];w.y=s[1];w.path=[];if(w.state==='walk'){var cb=w.onArrive;w.onArrive=null;setTimeout(function(){cb&&cb();},0);}});
 }
 S=mode==='wide'?w/L.W:Math.min(w/L.W,1.25);
 if(mode==='wide'&&FIT){S=Math.min(S,FIT/L.H);root.style.width=Math.round(L.W*S)+'px';w=root.clientWidth;}else if(mode==='wide'){w=root.clientWidth;S=w/L.W;}
 stage.style.transform='scale('+S+')';stage.style.left=Math.max(0,(w-L.W*S)/2)+'px';root.style.height=Math.round(L.H*S)+'px';
}
/* ---------- счётчики и доски ---------- */
var st={leads:0,inc:0,pubs:0,act:0};
var cashEl=E.cash.querySelector('[data-cash]'),incEl=E.stat.querySelector('[data-s="inc"]');
function setStat(k){var e=E.stat.querySelector('[data-s="'+k+'"]');if(e&&k!=='inc')e.textContent=fmt(st[k]);}
function tween(a,b){if(reduce){cashEl.textContent=incEl.textContent=fmt(b)+'\u202F₽';return;}var t0=performance.now();(function f(t){var p=Math.min(1,(t-t0)/450),e=1-Math.pow(1-p,4),s=fmt(a+(b-a)*e)+'\u202F₽';cashEl.textContent=s;incEl.textContent=s;if(p<1)requestAnimationFrame(f);})(t0);}
var stepTimer=0;
function stage_(k){var ss=E.plan.querySelectorAll('.kstep');ss.forEach(function(s,j){s.classList.toggle('on',j===k);s.classList.toggle('was',j<k);});}
function doing(w,t){w.doing=t;w.row.querySelector('span').textContent=t;}
function bump(w){w.done++;w.row.querySelector('em').textContent=w.done;var cols=E.rep.querySelectorAll('.k-rep div'),mx=Math.max.apply(null,W.map(function(o){return o.done;}).concat([4]));
 cols.forEach(function(c,j){c.querySelector('b').textContent=W[j].done;c.querySelector('i').style.height=(6+W[j].done/mx*80)+'%';c.classList.toggle('up',j===w.i);});}
var calN=0;
function calAdd(ch){var c=E.cal.querySelectorAll('.k-cal i');if(calN>=c.length){c.forEach(function(e){e.className='';});calN=0;}c.forEach(function(e){e.classList.remove('now');});var cell=c[calN++];cell.className='on now';var im=cell.querySelector('img');if(ch){im.src=LOGO[ch];im.style.display='';}else im.style.display='none';}
function queueUI(){var all=[];W.forEach(function(w){w.q.forEach(function(t){all.push([t,w]);});});var q=E.queue.querySelectorAll('.kq');
 q.forEach(function(e,k){var a=all[k];e.style.display=a?'':'none';if(a)e.innerHTML='<i style="background:'+a[1].r.shirt+';outline:1px solid rgba(12,13,15,.3)"></i>'+a[0].t;});
 var em=E.queue.querySelector('em');em.textContent=all.length?'Дальше в работе':'Все задачи в работе';}
function actUpdate(){st.act=W.filter(function(w){return w.state==='work';}).length;setStat('act');}
/* ---------- всплывашки и пузыри ---------- */
function center(k){var a=L.it[k];if(!a)return null;return [a[0]+(a[2]||0)/2,a[1]+(a[3]||0)/2];}
function fly(from,to,html,cls,done,dur){
 var p=mk('kpop'+(cls?' '+cls:''),html);
 if(reduce){p.remove();done&&done();return;}
 var mx=(from[0]+to[0])/2,my=Math.min(from[1],to[1])-50;
 var a=p.animate([
  {transform:'translate('+from[0]+'px,'+from[1]+'px) translate(-50%,-50%) scale(.7)',opacity:0},
  {transform:'translate('+from[0]+'px,'+(from[1]-14)+'px) translate(-50%,-50%) scale(1)',opacity:1,offset:.18},
  {transform:'translate('+mx+'px,'+my+'px) translate(-50%,-50%) scale(1)',opacity:1,offset:.6},
  {transform:'translate('+to[0]+'px,'+to[1]+'px) translate(-50%,-50%) scale(.6)',opacity:0}],{duration:dur||1900,easing:'cubic-bezier(.45,0,.55,1)',fill:'forwards'});
 a.onfinish=function(){p.remove();done&&done();};
}
function say(w,t,sec){w.bub.textContent=t;w.bub.classList.add('on');w.bubT=T+(sec||2.4);w.bubAt=T;w.bw=w.bub.offsetWidth;}
function bubRect(w){var sh=0,l=w.x-w.bw/2;if(l<6)sh=6-l;else if(w.x+w.bw/2>L.W-6)sh=L.W-6-(w.x+w.bw/2);return {x:w.x-w.bw/2+sh,y:w.y-50-28-(w.sit?-5:0),w:w.bw,h:26,sh:sh};}
function nmRect(w){var lw=w.nm.offsetWidth||50;return {x:w.x-lw/2+(w.nmShift||0),y:w.y+3,w:lw,h:16};}
function hit(a,b){return a.x<b.x+b.w+4&&b.x<a.x+a.w+4&&a.y<b.y+b.h+2&&b.y<a.y+a.h+2;}
function resolveBubbles(){
 var vis=W.filter(function(w){return w.bub.classList.contains('on');}).sort(function(a,b){return b.bubAt-a.bubAt;});
 var kept=[];
 vis.forEach(function(w){var r=bubRect(w),bad=false;
  kept.forEach(function(o){if(hit(r,o.r))bad=true;});
  W.forEach(function(o){if(o!==w&&hit(r,nmRect(o)))bad=true;});
  if(bad){w.bub.classList.remove('on');w.bubT=0;}else{kept.push({w:w,r:r});w.bub.style.marginLeft=r.sh+'px';}
 });
}
/* ---------- движение ---------- */
function cls(w){var c='kw '+w.state;if(w.carry)c+=' carry';if(w.state==='work'||w.state==='wait'||w.sit)c+=' sit';if(sel===w)c+=' sel';w.el.className=c;}
function goalOf(o){return (o.state==='walk'&&o.path.length)?o.path[o.path.length-1]:[o.x,o.y];}
function takenBy(w,p,r){return W.some(function(o){if(o===w)return false;var g=goalOf(o);return Math.hypot(g[0]-p[0],g[1]-p[1])<r||Math.hypot(o.x-p[0],o.y-p[1])<r*.8;});}
function freeGoal(w,p){
 var own=spotOf(w.i);if(w.i<=5&&Math.hypot(own[0]-p[0],own[1]-p[1])<3)return p;
 if(!takenBy(w,p,30))return p;
 var best=null,bd=1e9;
 for(var a=0;a<12;a++)for(var rr=26;rr<=52;rr+=13){var ang=a*Math.PI/6,q=[p[0]+Math.cos(ang)*rr,p[1]+Math.sin(ang)*rr];
  if(q[0]<8||q[1]<8||q[0]>L.W-8||q[1]>L.H-8||!free(q[0],q[1])||takenBy(w,q,30))continue;
  var d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;best=q;}}
 return best||p;
}
function go(w,p,cb){
 if(w.state!=='walk'&&!w.busy&&W.filter(function(o){return o!==w&&o.state==='walk';}).length>=3){w.pend=(w.pend||0)+1;if(w.pend<6)return hold(w,'look',.7/1.3,function(){go(w,p,cb);});}
 w.pend=0;
 p=freeGoal(w,p);w.gx=p[0];w.gy=p[1];w.sit=false;w.state='walk';cls(w);w.path=findPath(w.x,w.y,p[0],p[1],w);w.onArrive=cb;}
function hold(w,state,sec,cb){sec*=1.3;w.state=state;w.until=T+sec;w.onDone=cb;cls(w);actUpdate();}
function reserve(list,w){var used=W.filter(function(o){return o!==w&&o.spot;}).map(function(o){return o.spot;});var f=list.filter(function(p){return used.indexOf(p)<0;});return f.length?pick(f):null;}
function atDesk(w){var s=spotOf(w.i);return Math.abs(w.x-s[0])<2&&Math.abs(w.y-s[1])<2;}
function toDesk(w,cb){w.spot=null;if(atDesk(w))return cb();go(w,spotOf(w.i),cb);}
function deskWork(w,label,sec,cb){
 toDesk(w,function(){w.face=1;w.started=T;w.dur=sec;var d=desks[w.i];d.el.classList.add('on');d.ps.forEach(function(p){p.classList.remove('on');});
  doing(w,label.toLowerCase());say(w,label,2.2);
  hold(w,'work',sec,function(){d.el.classList.remove('on');d.fill.style.transform='scaleX(0)';cb&&cb();});});
}
/* ---------- цепочка ---------- */
var leads=[],leadId=0;
function inboxRows(){var ul=E.inbox.querySelector('.k-in');var mx=MODE==='wide'?4:2;[].slice.call(ul.children).forEach(function(li,k){if(k>=mx)li.remove();});}
function spawnLead(ch){
 ch=ch||pick(CHS);var lead={id:++leadId,ch:ch,st:'new'};leads.push(lead);
 var ul=E.inbox.querySelector('.k-in'),li=document.createElement('li');lead.li=li;
 var to=center('inbox');
 fly([L.it.inbox[0]+L.it.inbox[2]-30,L.it.inbox[1]+18],[to[0],L.it.inbox[1]+44],'<img src="'+LOGO[ch]+'" alt="">+1 заявка','',function(){
  li.innerHTML='<img src="'+LOGO[ch]+'" alt="'+LNAME[ch]+'">'+LNAME[ch]+'<em>новая</em>';ul.prepend(li);inboxRows();
  st.leads++;setStat('leads');stage_(0);wake(MGR);
 },1300);
}
function wake(w){if(!w.busy&&w.state!=='rest'&&w.state!=='work'&&w.state!=='wait'){w.onArrive=null;w.onDone=null;w.until=0;w.spot=null;w.sit=false;think(w);}}
function think(w){
 w.busy=false;w.carry=false;
 if(w.r.id==='mgr')return thinkMgr(w);
 if(w.r.id==='dir')return thinkDir(w);
 if(w.r.id==='strat')return thinkStr(w);
 return thinkSpec(w);
}
function tired(w){return w.energy<32;}
function rest(w){
 var p=reserve(L.rest,w);if(!p)return wander(w);w.spot=p;
 doing(w,'перерыв');say(w,'Пойду отдохну',1.6);
 go(w,p,function(){w.face=p[3];w.sit=!!p[2];if(p[5]==='coffee')E.cof.classList.add('brew');say(w,p[4],2);
  hold(w,'rest',rnd(5,7),function(){E.cof.classList.remove('brew');w.energy=rnd(85,100);w.spot=null;w.sit=false;think(w);});});
}
function wander(w){
 var p=reserve(L.look,w);if(!p){return hold(w,'look',1.5,function(){think(w);});}
 w.spot=p;doing(w,p[2].toLowerCase());
 go(w,p,function(){say(w,p[2],2);hold(w,'look',rnd(1.6,2.8),function(){w.spot=null;think(w);});});
}
/* менеджер */
function thinkMgr(w){
 var m=w.manual;w.manual=null;
 if(m&&m.k==='reply'){w.busy=true;return deskWork(w,'Отвечаю клиенту',4,function(){bump(w);payout([spotOf(w.i)[0]+30,spotOf(w.i)[1]-50],15000+Math.round(rnd(0,8))*1000);w.energy-=12;think(w);});}
 if(m&&m.k==='report'){w.busy=true;return deskWork(w,'Собираю отчёт недели',4.5,function(){bump(w);E.rep.animate([{transform:'translateY(-3px)'},{transform:'none'}],{duration:500});w.energy-=12;think(w);});}
 if(m&&m.k==='take'&&!leads.some(function(l){return l.st==='new';}))spawnLead();
 var lead=leads.find(function(l){return l.st==='new';});
 if(lead&&!tired(w))return takeLead(w,lead);
 if(tired(w))return rest(w);
 if(lead===undefined&&m&&m.k==='take'){return hold(w,'look',1.3,function(){think(w);});}
 return Math.random()<.5?deskWork(w,'Отвечаю в чатах',rnd(2.5,3.5),function(){think(w);}):wander(w);
}
function takeLead(w,lead){
 w.busy=true;lead.st='claim';stage_(1);doing(w,'берёт заявку');say(w,'Беру заявку',1.6);
 go(w,L.sp.inbox,function(){w.face=1;hold(w,'look',.8,function(){
  lead.st='taken';if(lead.li){lead.li.classList.add('tk');var em=lead.li.querySelector('em');if(em)em.textContent='у менеджера';}
  w.carry=true;doing(w,'несёт заявку стратегу');say(w,'Заявка из '+LNAME[lead.ch],2);
  go(w,meetPoint(w),function(){w.face=STR.x<w.x?-1:1;hold(w,'look',.9,function(){
   w.carry=false;cls(w);var from=[w.x,w.y-30],to=[STR.x,STR.y-30];
   fly(from,to,'<img src="'+LOGO[lead.ch]+'" alt="">Заявка','doc',function(){STR.leads.push(lead);if(lead.li){lead.li.classList.add('out');setTimeout(function(){lead.li&&lead.li.remove();},450);}stage_(2);wake(STR);},900);
   bump(w);w.energy-=14;
   if(w===MGR)deskWork(w,'Отвечаю клиенту',rnd(2.5,3.5),function(){think(w);});else hold(w,'look',.6,function(){think(w);});
  });});
 });});
}
/* стратег */
var STR_PLAN=null;
function thinkStr(w){
 var m=w.manual;w.manual=null;
 var lead=w.leads.shift();
 if(lead||m){w.busy=true;var label=lead?'Разбираю заявку':m.t;
  return deskWork(w,label,lead?3.2:3.8,function(){
   var picks;
   if(lead){var ch=lead.ch,smm=BY.smm.tasks.find(function(t){return t.ch===ch;});picks=[[1,smm],[pick([2,3,4]),null]];if(Math.random()<.45)picks.push([pick([2,3,4]),null]);}
   else if(m.k==='plan'){picks=[[1,pick(BY.smm.tasks)],[2,null],[3,null],[4,null]];}
   else {picks=[[1,pick(BY.smm.tasks)],[3,null]];}
   distribute(w,picks);bump(w);w.energy-=14;
   setTimeout(function(){think(w);},200);
  });}
 if(tired(w))return rest(w);
 /* своя инициатива: если специалисты простаивают — план контента */
 var idle=W.filter(function(o){return o.i>0&&o.i<5&&!o.q.length&&o.state!=='work';});
 if(idle.length>=2&&Math.random()<.7){w.manual={t:'План контента',k:'plan2',idle:idle};var mm=w.manual;w.manual=null;w.busy=true;
  return deskWork(w,'План контента',3,function(){distribute(w,idle.slice(0,2).map(function(o){return [o.i,null];}));bump(w);w.energy-=10;think(w);});}
 return Math.random()<.55?deskWork(w,'Смотрю цифры',rnd(2,3),function(){think(w);}):wander(w);
}
function distribute(w,picks){
 stage_(3);var seen={};
 picks.forEach(function(pk,j){var sp=W[pk[0]];var t=pk[1]||pick(sp.r.tasks);if(seen[pk[0]+t.t])return;seen[pk[0]+t.t]=1;
  setTimeout(function(){var from=[w.x+20,w.y-40],d=desks[sp.i],to=[d.x+30,d.y+10];
   fly(from,to,'<i style="background:'+sp.r.shirt+';outline:1px solid rgba(12,13,15,.3)"></i>'+t.t,'doc',function(){sp.q.push(t);queueUI();wake(sp);},1200);
  },j*450);});
}
/* специалисты */
function thinkSpec(w){
 if(w.manual){w.q.unshift(w.manual);w.manual=null;queueUI();}
 if(tired(w)&&!w.q.length)return rest(w);
 var t=w.q.shift();queueUI();
 if(t){w.busy=true;return deskWork(w,t.t,rnd(4.5,6.5),function(){submit(w,t,!!t.re);w.energy-=rnd(16,24);think(w);});}
 if(tired(w))return rest(w);
 return wander(w);
}
function publish(w,t){
 bump(w);stage_(5);
 var d=desks[w.i],from=[d.x+40,d.y+10],to=center('pub');
 var ch=t.ch||(w.r.id==='des'?pick(CHS):null);
 var icon=ch?'<img src="'+LOGO[ch]+'" alt="">':'<i style="background:'+w.r.shirt+';outline:1px solid rgba(12,13,15,.3)"></i>';
 fly(from,to,icon+t.pub,'doc',function(){
  var g=E.pub.querySelector('.k-pub'),tile=document.createElement('div');tile.className='new';tile.innerHTML=icon+'<span>'+t.pub+'</span>';g.prepend(tile);
  setTimeout(function(){tile.classList.remove('new');},1800);
  var mx=4;while(g.children.length>mx)g.lastChild.remove();
  st.pubs++;setStat('pubs');E.pub.querySelector('[data-pubn]').textContent=st.pubs;
  if(w.r.id==='smm'||w.r.id==='des')calAdd(ch);
  /* результат работает: через время приходит доход и иногда новая заявка */
  setTimeout(function(){payout(center('pub'),t.m+Math.round(rnd(0,9))*1000);
   if(Math.random()<.5||!leads.some(function(l){return l.st==='new';}))setTimeout(function(){spawnLead(ch||pick(CHS));},900);},rnd(1100,1900));
 },1300);
}
function payout(from,m){stage_(6);fly(from,center('cash'),'<b>+'+fmt(m)+'\u202F₽</b>','big',function(){var a=st.inc;st.inc+=m;tween(a,st.inc);var dl=E.cash.querySelector('.dlt');dl.textContent='+'+fmt(m);E.cash.classList.remove('hit');dl.style.animation='none';void E.cash.offsetWidth;dl.style.animation='';E.cash.classList.add('hit');},1300);}
/* ---------- директор ---------- */
var tokN=0;
function meetPoint(w){var bx=STR.x+(w===DIR?-34:34),by=STR.y+6,c=nearest(Math.max(0,Math.min(G.nx-1,Math.floor(bx/G.cs))),Math.max(0,Math.min(G.ny-1,Math.floor(by/G.cs))));return [c[0]*G.cs+G.cs/2,c[1]*G.cs+G.cs/2];}
function submit(w,t,re){
 stage_(4);say(w,re?'Доработал, на проверку':'На проверку',1.8);
 DIR.reviews.push({w:w,t:t,re:!!re});
 if(DIR.reviews.length>3){var o=DIR.reviews.shift();publish(o.w,o.t);}
 wake(DIR);
}
function thinkDir(w){
 var m=w.manual;w.manual=null;
 if(m){
  if(m.k==='meet')return meeting(w);
  if(m.k==='lead'){var lead=leads.find(function(l){return l.st==='new';});
   if(!lead){spawnLead();doing(w,'ждёт заявку');return hold(w,'look',1.8,function(){var l=leads.find(function(q){return q.st==='new';});l?takeLead(w,l):think(w);});}
   return takeLead(w,lead);}
  if(m.k==='check'){w.checks=2;return patrol(w);}
 }
 var rv=w.reviews.shift();
 if(rv)return review(w,rv);
 if(tired(w))return rest(w);
 return patrol(w);
}
function meeting(w){
 w.busy=true;doing(w,'ведёт планёрку');say(w,'Планёрка!',1.8);
 go(w,L.meet,function(){w.face=1;hold(w,'look',2.8,function(){STR.manual={t:'План на неделю',k:'plan'};wake(STR);bump(w);think(w);});});
}
function review(w,rv){
 var sp=rv.w;w.busy=true;doing(w,'проверяет: '+sp.r.name.toLowerCase());
 go(w,standSpot(sp.i),function(){
  w.face=-1;say(w,'Проверил',1.2);
  hold(w,'look',1.2,function(){
   var redo=!rv.re&&Math.random()<.3;
   if(redo){say(w,'На доработку',1.8);
    sp.q.unshift({t:'Доработка: '+rv.t.t.toLowerCase(),pub:rv.t.pub,ch:rv.t.ch,m:rv.t.m,re:true});queueUI();say(sp,'Переделаю',1.8);wake(sp);
    hold(w,'look',1,function(){w.energy-=6;think(w);});
   }else{say(w,'Принято',1.6);publish(sp,rv.t);bump(w);w.energy-=8;hold(w,'look',.9,function(){think(w);});}
  });
 });
}
function patrol(w){
 var c=W.filter(function(o){return o.i<6&&(o.state==='work'||o.state==='wait');});
 var tg=(c.length&&Math.random()<.85)?pick(c):W[Math.floor(Math.random()*6)];
 doing(w,'обходит офис');
 go(w,standSpot(tg.i),function(){w.face=-1;say(w,pick(['Смотрю экран','Как идёт?','Всё по плану?','Хорошо']),1.8);
  hold(w,'look',rnd(1.6,2.6),function(){if(w.checks>0){w.checks--;if(w.checks>0)return patrol(w);bump(w);}think(w);});});
}
var hist=[];for(var h0=0;h0<28;h0++)hist.push(2+Math.random()*3);
function analytics(){
 var act=st.act;hist.push(act);hist.shift();
 var pts=hist.map(function(v,k){return (k*80/(hist.length-1)).toFixed(1)+','+(27-v/6*23).toFixed(1);}).join(' ');
 var pl=E.load.querySelector('polyline');pl.setAttribute('points',pts);var lp=pts.split(' ').pop().split(',');var c=E.load.querySelector('circle');c.setAttribute('cx',lp[0]);c.setAttribute('cy',lp[1]);
 
 var qn=0;W.forEach(function(o){qn+=o.q.length;});
 E.load.querySelector('[data-l1]').style.width=Math.round(act/6*100)+'%';E.load.querySelector('[data-l2]').style.width=Math.min(100,qn*16+10)+'%';
 ['rk0','rk1','rk2','rk3'].forEach(function(k,n){var b=E[k].querySelector('u i'),v=Math.min(100,22+act*9+Math.random()*28+n*4);b.style.width=v+'%';b.style.background=v>78?'#FF5B02':'#5C80F0';});
}
/* ---------- клик ---------- */
var sel=null;
function nowText(w){if(w.state==='work')return 'делает «'+(w.doing||'')+'»';if(w.state==='rest')return 'на перерыве';if(w.carry)return 'несёт заявку стратегу';return w.doing||'ищет задачу';}
function openInfo(w){
 if(sel&&sel!==w){var o=sel;sel=null;cls(o);}sel=w;cls(w);
 info.innerHTML='<button class="x" type="button" aria-label="Закрыть">×</button><h6><i style="background:'+w.r.shirt+'"></i>'+w.r.firstName+' · '+w.r.name+'</h6><div class="now">Сейчас: <b>'+nowText(w)+'</b></div><div class="now">За смену: <b>'+w.done+' '+plural(w.done)+'</b></div><p>'+w.r.about+'</p><div class="ask">Дать задачу:</div><div class="acts">'+w.r.tasks.map(function(t,k){return '<button type="button" data-k="'+k+'">'+t.t+'</button>';}).join('')+'</div>';
 info.querySelector('.x').onclick=closeInfo;
 info.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){give(w,w.r.tasks[+b.dataset.k]);closeInfo();};});
 if(MODE==='wide'){var rr=root.getBoundingClientRect(),wr=w.el.getBoundingClientRect();var x=wr.right-rr.left+14,y=wr.top-rr.top-40;if(x+290>rr.width)x=wr.left-rr.left-290;y=Math.max(12,Math.min(y,rr.height-360));info.style.left=x+'px';info.style.top=y+'px';}
 info.classList.add('on');
 if(MODE==='tall'){
  if(info.parentNode!==document.body)document.body.appendChild(info);
  info.classList.add('fixed');
  var hd=document.querySelector('.hdr'),hb=hd?hd.getBoundingClientRect().bottom:67;
  var ir=info.getBoundingClientRect(),vh=innerHeight,top=null;
  var cr=E.cash.getBoundingClientRect();
  if(cr.bottom>hb&&cr.top<vh){ /* касса на экране: панель не должна её закрыть и не двигать страницу */
   if(vh-12-ir.height>=cr.bottom+22)top=vh-12-ir.height;
   else if(cr.top-10-ir.height>=hb+8)top=cr.top-10-ir.height;
  }
  if(top===null)top=Math.max(hb+8,vh-12-ir.height);
  info.style.top=Math.round(top)+'px';info.style.bottom='auto';
 }else{info.classList.remove('fixed');if(info.parentNode!==root)root.appendChild(info);}
}

function plural(n){var a=n%10,b=n%100;return (a===1&&b!==11)?'задача':(a>=2&&a<=4&&(b<12||b>14))?'задачи':'задач';}
function closeInfo(){info.classList.remove('on');if(sel){var o=sel;sel=null;cls(o);}}
function give(w,t){
 if(w.r.id==='strat'&&t.k==='lead'&&!w.leads.length){if(!leads.some(function(l){return l.st==='new';}))spawnLead();say(w,'Жду заявку от менеджера',2.2);wake(MGR);return;}
 var spec=w.i>0&&w.i<5;
 if(spec)w.q.unshift(t);else w.manual=t;
 queueUI();
 if(w.busy){say(w,'Возьму следующей',2.2);return;}
 E.cof.classList.remove('brew');w.spot=null;w.sit=false;w.onArrive=null;w.onDone=null;w.until=0;say(w,'Сейчас сделаю',1.4);think(w);
}
W.forEach(function(w){
 w.el.addEventListener('click',function(e){e.stopPropagation();sel===w?closeInfo():openInfo(w);});
 w.el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openInfo(w);}});
});
info.addEventListener('click',function(e){e.stopPropagation();});
document.addEventListener('click',function(){if(sel)closeInfo();});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeInfo();});
/* ---------- цикл ---------- */
function render(w){w.el.style.transform='translate3d('+(w.x-16).toFixed(1)+'px,'+(w.y-46).toFixed(1)+'px,0)';w.el.style.zIndex=(w.bub.classList.contains('on')?1000:100)+Math.round(w.y);w.svg.classList.toggle('l',w.face<0);
 var lw=w.nm.offsetWidth||50,nl=w.x-lw/2,nr=w.x+lw/2,sh=0;if(nl<3)sh=3-nl;else if(nr>L.W-3)sh=L.W-3-nr;w.nmShift=sh;w.nm.style.marginLeft=sh.toFixed(1)+'px';}
var running=true,last=performance.now(),leadT=0,anT=0;
function tick(now){
 var dt=Math.min(.05,(now-last)/1000);last=now;
 if(running){
  T+=dt;
  W.forEach(function(w){
   if(w.state==='walk'){
    var sp=(MODE==='wide'?62:45)*(reduce?50:1)*(w===DIR?1.35:1),left=sp*dt;
    if(w.path.length&&!reduce){var nx=w.path[0],ddx=nx[0]-w.x,ddy=nx[1]-w.y,dl=Math.hypot(ddx,ddy)||1,block=false;
     W.forEach(function(o){if(o===w||block)return;var ox=o.x-w.x,oy=o.y-w.y,od=Math.hypot(ox,oy);if(od<30&&(ox*ddx+oy*ddy)/dl>4&&(o.state!=='walk'||o.i<w.i))block=true;});
     if(block&&(w.waitT||0)<0.9){w.waitT=(w.waitT||0)+dt;left=0;}else if(!block)w.waitT=0;}
    while(left>0&&w.path.length){var p=w.path[0],dx=p[0]-w.x,dy=p[1]-w.y,d=Math.hypot(dx,dy);
     if(Math.abs(dx)>.6)w.face=dx>0?1:-1;
     if(d<=left){w.x=p[0];w.y=p[1];w.path.shift();left-=d;}else{w.x+=dx/d*left;w.y+=dy/d*left;left=0;}}
    if(!w.path.length){var cb=w.onArrive;w.onArrive=null;if(cb)cb();else think(w);}
   }else if(w.until&&T>=w.until){w.until=0;var f=w.onDone;w.onDone=null;f?f():think(w);}
   if(w.state==='work'){var pr=Math.min(1,(T-w.started)/w.dur),d=desks[w.i];d.fill.style.transform='scaleX('+pr.toFixed(3)+')';var n=Math.ceil(pr*d.ps.length);d.ps.forEach(function(p,k){p.classList.toggle('on',k<n);});}
   if(w.bubT&&T>=w.bubT){w.bubT=0;w.bub.classList.remove('on');}
  });
  W.forEach(function(w){if(w.state!=='walk')return;W.forEach(function(o){if(o===w)return;var dx=w.x-o.x,dy=w.y-o.y,d=Math.hypot(dx,dy);if(d<24&&d>.01){var k=(24-d)*Math.min(1,dt*7),nx=w.x+dx/d*k,ny=w.y+dy/d*k;if(free(nx,w.y))w.x=nx;if(free(w.x,ny))w.y=ny;}});});
  if(T-anT>.9){anT=T;analytics();}
  resolveBubbles();
  W.forEach(render);
  ['rk0','rk1','rk2','rk3'].forEach(function(k){E[k].classList.toggle('busy',st.act>=3);});
  if(T-leadT>9){leadT=T;if(leads.filter(function(l){return l.st==='new';}).length<1&&MGR.state!=='walk')spawnLead();}
 }
 requestAnimationFrame(tick);
}
/* старт: сцена сразу живая */
layout();queueUI();stage_(3);
for(var c0=0;c0<4;c0++)calAdd(pick(CHS));
(function seed(){var ul=E.inbox.querySelector('.k-in');['vk','tg'].forEach(function(ch,k){var l={id:++leadId,ch:ch,st:'new'};leads.push(l);var li=document.createElement('li');l.li=li;li.innerHTML='<img src="'+LOGO[ch]+'" alt="'+LNAME[ch]+'">'+LNAME[ch]+'<em>новая</em>';ul.append(li);});st.leads=2;setStat('leads');})();
(function seedPub(){var g=E.pub.querySelector('.k-pub');[['tg','Пост'],['vk','Пост'],[null,'Статья']].forEach(function(a){var t=document.createElement('div');t.innerHTML=(a[0]?'<img src="'+LOGO[a[0]]+'" alt="">':'<i style="background:#5C80F0;outline:1px solid rgba(12,13,15,.3)"></i>')+'<span>'+a[1]+'</span>';g.append(t);});st.pubs=3;setStat('pubs');E.pub.querySelector('[data-pubn]').textContent=3;})();
W.forEach(function(w,i){var s=spotOf(i);w.x=s[0];w.y=s[1];});
W[4].energy=34;W[2].energy=40;st.inc=128000;cashEl.textContent=incEl.textContent=fmt(st.inc)+'\u202F₽';
/* специалисты уже в работе (разный прогресс), менеджер идёт за заявкой, стратег разбирает */
[1,2,3,4].forEach(function(i,k){var w=W[i],t=pick(w.r.tasks);w.busy=true;var dur=rnd(5,7);
 deskWork(w,t.t,dur,function(){submit(w,t,false);w.energy-=16;think(w);});w.started=T-dur*(.25+k*.17);w.until=w.started+dur;});
STR.leads.push({id:0,ch:'tg',st:'strat'});think(STR);STR.started=T-1.5;STR.until=STR.started+STR.dur;
think(MGR);DIR.x=L.look[3][0];DIR.y=L.look[3][1];think(DIR);analytics();root.__w=W;
W.forEach(render);actUpdate();
if('IntersectionObserver' in window){new IntersectionObserver(function(es){running=es[0].isIntersecting;last=performance.now();}).observe(root);}
var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){closeInfo();layout();},120);});
requestAnimationFrame(tick);
})();
