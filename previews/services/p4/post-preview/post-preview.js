/* KLIQ · блок «Так выйдет ваш пост» (без библиотек). Подключение: см. README.md
   Данные ниже: типы бизнеса, демо-бренды и тексты под площадки. Все бренды вымышленные. */
(function(){
var SRC=(document.currentScript&&document.currentScript.src)||'';
var BASE=SRC.replace(/[^\/]*$/,'');
var DATA={
 title:'Так выйдет ваш пост',
 lead:'Один материал о вашем деле оформляем под каждую площадку: свой тон, свой формат, ваши фото.',
 note:'<b>Бренды, тексты и цифры в примерах вымышленные, это демо.</b> Для вас сделаем в вашем стиле: ваши фото, ваши слова, ваш знак.',
 platforms:[
  {id:'vk',n:'ВКонтакте',d:'Живой короткий текст, крупное фото, разговор с читателем'},
  {id:'tg',n:'Telegram',d:'Заголовок жирным, коротко, удобно читать с телефона'},
  {id:'dz',n:'Дзен',d:'Статья с понятным заголовком, которую находят в поиске Яндекса'},
  {id:'tc',n:'TenChat',d:'Деловой тон, опыт и мнение от первого лица'},
  {id:'vc',n:'VC.ru',d:'Разбор для предпринимателей, по делу и без воды'}
 ],
 types:[
  {id:'companies',n:'Компаниям',brand:'Металлобаза Рельеф',ini:'Р',c:'#0C0D0F',role:'металлопрокат для стройки',
   img:{a:'img/rel-a.webp',b:'img/rel-b.webp'},
   p:{
    vk:{img:'a',t:'Зима не повод откладывать стройку. Показываем, как храним арматуру: под крышей, на поддонах, с биркой на каждой партии. Поэтому к вам она приезжает сухой и ровной. Есть вопросы по металлу? Пишите в комментариях.'},
    tg:{img:'b',h:'Как проверить арматуру при приёмке',t:'Смотрим маркировку, документы на партию и ровность прутков. Сохраните памятку, пригодится на объекте.'},
    dz:{img:'b',h:'Как выбрать арматуру для фундамента: 4 вопроса поставщику',t:'Класс стали, диаметр, документы и доставка. Объясняем простыми словами, без справочников.'},
    tc:{img:'a',t:'Хороший поставщик отвечает на вопросы до оплаты, а не после. Мы собрали вопросы, которые стоит задать до подписания договора, и честно ответили на каждый. Делитесь своими в комментариях.'},
    vc:{img:'a',tag:'Бизнес',h:'Почему стройка встаёт из-за одной поставки металла',t:'Взгляд со склада: что заказчик может проверить заранее, чтобы металл приехал вовремя.'}
   }},
  {id:'services',n:'Услуги',brand:'Кофейня Зерно',ini:'З',c:'#FF5B02',role:'кофейня у дома',
   img:{a:'img/zerno-a.webp',b:'img/zerno-b.webp'},
   p:{
    vk:{img:'b',t:'За окном снег, а у нас пахнет корицей. Испекли булочки к утреннему кофе, тёплые до обеда. Заходите погреться по дороге на работу. Какой кофе берёте зимой?'},
    tg:{img:'a',h:'Почему дома капучино не такой, как у нас',t:'Три причины и что можно исправить за пять минут. Объясняем просто, без сложных слов.'},
    dz:{img:'a',h:'Как выбрать зерно для турки и кофемашины: короткая памятка',t:'Обжарка, помол и свежесть. Что спросить в магазине, чтобы кофе дома получался вкусным.'},
    tc:{img:'b',t:'Маленькая кофейня держится на постоянных гостях. Рассказываю, как мы запоминаем любимые напитки и почему гость возвращается не за скидкой, а за вниманием.'},
    vc:{img:'b',tag:'Малый бизнес',h:'Кофейня у дома: что мы поняли о постоянных гостях',t:'Без громких цифр. Простые вещи, из-за которых в кофейню хочется возвращаться.'}
   }},
  {id:'goods',n:'Товары',brand:'Тихий дом',ini:'Т',c:'#0B3EE9',role:'пледы и текстиль для дома',
   img:{a:'img/dom-a.webp',b:'img/dom-b.webp'},
   p:{
    vk:{img:'a',t:'Шерстяные пледы снова в наличии. Плотные, мягкие и не колются. Напишите нам в сообщения, подскажем размер под ваш диван или кровать.'},
    tg:{img:'a',h:'Как ухаживать за шерстяным пледом',t:'Стирать реже, чем кажется, сушить вдали от батареи, хранить в хлопковом мешке. Сохраните, чтобы плед служил долго.'},
    dz:{img:'a',h:'Как выбрать плед на зиму: материал, плотность, уход',t:'Короткая памятка перед покупкой, чтобы не ошибиться с размером и составом.'},
    tc:{img:'b',t:'Упаковка тоже часть товара. Показываем, как собираем заказы: бумага вместо пластика, открытка от руки и проверка каждой вещи перед отправкой.'},
    vc:{img:'b',tag:'Торговля',h:'Как небольшой магазин текстиля выбирает, что продавать зимой',t:'Смотрим на вопросы покупателей, а не на моду. Рассказываем, как это устроено у нас.'}
   }},
  {id:'experts',n:'Эксперты и онлайн-сервисы',brand:'Ясный план',ini:'Я',c:'#0B3EE9',role:'юрист по договорам',
   img:{a:'img/plan-a.webp',b:'img/plan-b.webp'},
   p:{
    vk:{img:'a',t:'Перед тем как подписать договор с подрядчиком, проверьте три вещи: сроки, порядок оплаты и что будет при задержке. Подробный разбор в статье, ссылка в комментариях.'},
    tg:{img:'a',h:'Договор с подрядчиком: на что смотреть до подписи',t:'Пять пунктов, которые стоит перечитать дважды. Коротко и без юридических терминов.'},
    dz:{img:'b',h:'Полная предоплата: когда это нормально, а когда стоит насторожиться',t:'Разбираем обычные ситуации малого бизнеса и что прописать в договоре.'},
    tc:{img:'b',t:'Споры чаще начинаются не в суде, а в первом письме. Делюсь, как вести переписку с подрядчиком, чтобы потом не доказывать очевидное.'},
    vc:{img:'a',tag:'Право',h:'Пять ошибок в договоре, из-за которых малый бизнес теряет деньги',t:'Разбор на обычных примерах: что проверить до подписи и как поправить уже подписанное.'}
   }}
 ]
};
/* скромные демо-счётчики: [нравится, комментарии, репосты, просмотры] */
var CNT={vk:[14,3,2,286],tg:[11,0,0,342],dz:[23,4,0,512],tc:[9,2,1,174],vc:[12,5,3,640]};
function cnt(pid,ti){var c=CNT[pid],k=[1,.8,1.2,.9][ti]||1;return c.map(function(v){return Math.round(v*k)})}
var I={
 heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 heartF:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 com:'<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
 share:'<svg viewBox="0 0 24 24"><path d="M14 5l6 6-6 6M20 11H9a5 5 0 0 0-5 5v2"/></svg>',
 eye:'<svg viewBox="0 0 24 24"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/></svg>',
 mark:'<svg viewBox="0 0 24 24"><path d="M6 4h12v16l-6-4-6 4z"/></svg>',
 up:'<svg viewBox="0 0 24 24"><path d="M7 11l5-5 5 5M12 6v13"/></svg>',
 thumb:'<svg viewBox="0 0 24 24"><path d="M7 10v10H3V10zM7 10l4-7c1.7 0 2.6 1 2.3 2.6L12.8 9H19a2 2 0 0 1 2 2.3l-1.2 6.9A2 2 0 0 1 17.8 20H7"/></svg>',
 dots:'<svg class="kpp-dots" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
 back:'<svg class="kpp-back" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
 plane0:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M21 4L2.8 11.2c-.9.4-.9 1.6.1 1.9l4.6 1.4 1.8 5.5c.3.8 1.3 1 1.9.4l2.6-2.5 4.7 3.5c.7.5 1.7.1 1.9-.8L23 5.3c.2-1-.9-1.8-2-1.3zM9.6 14.3l8.6-6.7-6.9 7.9-.4 3z"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 2c.3 5.4 4.6 9.7 10 10-5.4.3-9.7 4.6-10 10-.3-5.4-4.6-9.7-10-10 5.4-.3 9.7-4.6 10-10z"/></svg>'
};
var LOGO={vk:'vk',tg:'telegram',dz:'dzen',tc:'tenchat',vc:'vc'};
var LBASE=BASE;
function lg(pid){return '<img class="kpp-lg" src="'+LBASE+'logos/'+LOGO[pid]+'.svg" alt="" width="40" height="40" decoding="async">'}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ph(src,alt){return '<img class="kpp-ph" src="'+src+'" alt="'+esc(alt)+'" width="1152" height="864" decoding="async">'}
/* единая шапка поста для всех площадок: аватар, название · демо, строка под ним, значок площадки */
function av(T){return '<span class="kpp-av" style="background:'+T.c+'">'+T.ini+'</span>'}
function nm(T,sm){return '<div class="kpp-nm"><b><span class="kpp-bn">'+esc(T.brand)+'</span><i class="kpp-dm">демо</i></b><small>'+esc(sm)+'</small></div>'}
function hd(T,sm,pid,tail){return '<div class="kpp-row kpp-hd">'+av(T)+nm(T,sm)+(tail||'')+'<span class="kpp-pm" title="'+PN[pid]+'">'+lg(pid)+'</span></div>'}
var PN={vk:'ВКонтакте',tg:'Telegram',dz:'Дзен',tc:'TenChat',vc:'VC.ru'};
function card(T,ti,pid,base){var P=T.p[pid],src=base+T.img[P.img],c=cnt(pid,ti),alt='Фото к посту: '+T.role;
 if(pid==='vk')return '<article class="kpp-card kpp-vk">'+hd(T,'сегодня в 12:40','vk')+'<p class="kpp-txt">'+esc(P.t)+' <span class="kpp-lnk">Показать ещё</span></p>'+ph(src,alt)+'<div class="kpp-ft"><span class="p">'+I.heart+c[0]+'</span><span class="p">'+I.com+c[1]+'</span><span class="p">'+I.share+c[2]+'</span><span class="r">'+I.eye+c[3]+'</span></div></article>';
 if(pid==='tg')return '<article class="kpp-card kpp-tg"><div class="kpp-bar">'+I.back+hd(T,'канал','tg')+'</div><div class="kpp-chat"><div class="kpp-bub">'+ph(src,alt)+'<p class="kpp-cap">'+esc(T.brand)+' <i>· демо</i></p><p class="kpp-txt"><b>'+esc(P.h)+'</b><br>'+esc(P.t)+'</p><div class="kpp-mt">'+I.eye+c[3]+' · 12:40</div></div><div class="kpp-rx"><span>'+I.heartF+c[0]+'</span><span>'+I.thumb.replace('<svg','<svg style="fill:none;stroke:currentColor;stroke-width:2"')+Math.max(2,Math.round(c[0]/2))+'</span></div></div></article>';
 if(pid==='dz')return '<article class="kpp-card kpp-dz">'+hd(T,'канал в Дзене','dz','<span class="kpp-sub">Подписаться</span>')+ph(src,alt)+'<h4>'+esc(P.h)+'</h4><p class="kpp-txt">'+esc(P.t)+'</p><div class="kpp-ft"><span class="kpp-tag">Статья</span><span class="r">'+I.heart+c[0]+'</span><span>'+I.com+c[1]+'</span><span>'+I.share+'</span></div></article>';
 if(pid==='tc')return '<article class="kpp-card kpp-tc">'+hd(T,T.role,'tc','<span class="kpp-follow">Подписаться</span>')+'<p class="kpp-txt">'+esc(P.t)+'</p>'+ph(src,alt)+'<div class="kpp-ft"><span>'+I.heart+c[0]+'</span><span>'+I.com+c[1]+'</span><span>'+I.share+'</span><span class="r">'+I.eye+c[3]+'</span></div></article>';
 return '<article class="kpp-card kpp-vc">'+hd(T,P.tag+' · 1 час назад','vc')+'<h4>'+esc(P.h)+'</h4><p class="kpp-txt">'+esc(P.t)+'</p>'+ph(src,alt)+'<div class="kpp-ft"><span>'+I.up+c[0]+'</span><span>'+I.com+c[1]+'</span><span>'+I.mark+'</span><span class="r">'+I.eye+c[3]+'</span></div></article>';
}
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var inst=[];
function typeIdx(v){if(v==null||v==='')return 1;var n=+v;if(!isNaN(n))return Math.max(0,Math.min(3,n));for(var i=0;i<DATA.types.length;i++)if(DATA.types[i].id===v||DATA.types[i].n===v)return i;return 1}
function platIdx(v){for(var i=0;i<DATA.platforms.length;i++)if(DATA.platforms[i].id===v)return i;return 0}
function mount(el){if(el.__kpp)return el.__kpp;
 var lb=el.getAttribute('data-logo-base');if(lb)LBASE=lb;
 var base=el.getAttribute('data-img-base')||BASE,S={t:typeIdx(el.getAttribute('data-type')),p:platIdx(el.getAttribute('data-platform'))},uid='kpp'+(inst.length+1);
 var head=el.getAttribute('data-heading')==='off'?'':'<div class="kpp-head"><h2>'+(el.getAttribute('data-title')||DATA.title)+'</h2><p>'+DATA.lead+'</p></div>';
 el.classList.add('kpp');
 el.innerHTML=head+'<div class="kpp-tw"><div class="kpp-types" role="tablist" aria-label="Тип бизнеса"><span class="kpp-ind" aria-hidden="true"></span>'+DATA.types.map(function(T,i){return '<button type="button" role="tab" data-i="'+i+'">'+T.n+'</button>'}).join('')+'</div></div>'
 +'<div class="kpp-grid"><div class="kpp-stage" aria-live="polite" id="'+uid+'-st"></div><div class="kpp-side"><p class="kpp-hint">Выберите площадку:</p><div class="kpp-pls" role="tablist" aria-label="Площадка">'+DATA.platforms.map(function(P,i){return '<button type="button" role="tab" class="kpp-pl" data-i="'+i+'"><span class="kpp-ic '+P.id+'">'+lg(P.id)+'</span><span><b>'+P.n+'</b><small>'+P.d+'</small></span></button>'}).join('')+'</div><p class="kpp-note kpp-note-d">'+DATA.note+'</p></div></div><p class="kpp-note kpp-note-m">'+DATA.note+'</p>';
 var st=el.querySelector('.kpp-stage'),ind=el.querySelector('.kpp-ind'),tb=el.querySelectorAll('.kpp-types button'),pb=el.querySelectorAll('.kpp-pl');
 function preload(){var T=DATA.types[S.t];['a','b'].forEach(function(k){var im=new Image();im.src=base+T.img[k]})}
 function marks(){tb.forEach(function(b,i){b.setAttribute('aria-selected',i===S.t?'true':'false');b.tabIndex=i===S.t?0:-1});pb.forEach(function(b,i){b.setAttribute('aria-selected',i===S.p?'true':'false')});
  var a=tb[S.t];if(a){ind.style.width=a.offsetWidth+'px';ind.style.transform='translateX('+a.offsetLeft+'px)'}
  intoView(el.querySelector('.kpp-tw'),a);intoView(el.querySelector('.kpp-pls'),pb[S.p]);setTimeout(edges,RM?0:450);edges()}
 function intoView(sc,b){if(!sc||!b||sc.scrollWidth<=sc.clientWidth+2)return;var x=b.getBoundingClientRect().left-sc.getBoundingClientRect().left+sc.scrollLeft,l=x-(sc.clientWidth-b.offsetWidth)/2;if(sc.scrollTo)sc.scrollTo({left:Math.max(0,l),behavior:RM?'auto':'smooth'});else sc.scrollLeft=l}
 function edges(){[el.querySelector('.kpp-tw'),el.querySelector('.kpp-pls')].forEach(function(sc){if(!sc)return;var m=sc.scrollWidth-sc.clientWidth;sc.classList.toggle('fade-l',m>2&&sc.scrollLeft>2);sc.classList.toggle('fade-r',m>2&&sc.scrollLeft<m-2)})}
 [el.querySelector('.kpp-tw'),el.querySelector('.kpp-pls')].forEach(function(sc){sc&&sc.addEventListener('scroll',edges,{passive:true})});
 function render(){var T=DATA.types[S.t],pid=DATA.platforms[S.p].id,w=document.createElement('div');w.innerHTML=card(T,S.t,pid,base);var n=w.firstChild,old=st.querySelectorAll('.kpp-card');
  if(!RM&&old.length)n.classList.add('is-in');st.appendChild(n);
  old.forEach(function(o){if(RM){o.remove();return}o.classList.add('is-out');setTimeout(function(){o.remove()},450)});
  var h=function(){st.style.height=n.offsetHeight+'px'};h();var im=n.querySelector('img');if(im&&!im.complete)im.addEventListener('load',h);
  if(!RM)requestAnimationFrame(function(){requestAnimationFrame(function(){n.classList.remove('is-in')})});marks()}
 tb.forEach(function(b){b.addEventListener('click',function(){api.setType(+b.dataset.i)});b.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){var k=(S.t+(e.key==='ArrowRight'?1:3))%4;api.setType(k);tb[k].focus()}})});
 pb.forEach(function(b){b.addEventListener('click',function(){api.setPlatform(+b.dataset.i);})});
 var api={el:el,setType:function(v){var i=typeIdx(v);if(i===S.t&&st.firstChild)return;S.t=i;preload();render()},setPlatform:function(v){var i=typeof v==='number'?v:platIdx(v);if(i===S.p)return;S.p=i;render()},state:S};
 var lw=innerWidth;window.addEventListener('resize',function(){if(innerWidth===lw)return;lw=innerWidth;marks();var c=st.lastChild;if(c)st.style.height=c.offsetHeight+'px'});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(marks);
 preload();render();el.__kpp=api;inst.push(api);return api}
function init(){document.querySelectorAll('[data-kpp]').forEach(mount)}
window.KLIQPostPreview={data:DATA,mount:mount,init:init,instances:inst,setType:function(v){inst.forEach(function(a){a.setType(v)})}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
