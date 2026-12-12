/* KLIQ: общий движок концептов p1–p3 (черновик) */
(function(){
var L='../assets/logos/';
var PL=[
 ['vk','ВКонтакте',L+'vk-app.svg','#0077FF','Самая большая аудитория'],
 ['tg','Telegram',L+'telegram-app.svg','#2AABEE','Канал, который читают'],
 ['mx','MAX',L+'max.png','#0092FC','Новый мессенджер'],
 ['ok','Одноклассники',L+'odnoklassniki-app.svg','#EE8208','Взрослая аудитория'],
 ['dz','Дзен',L+'dzen.png','#0C0D0F','Статьи и поиск Яндекса'],
 ['tc','TenChat',L+'tenchat.png','#E5322D','Деловая сеть'],
 ['vc','VC.ru',L+'vc.png','#0C0D0F','Бизнес и предприниматели'],
 ['pk','Пикабу',L+'pikabu.png','#4D9C2C','Живые истории'],
 ['hb','Хабр',L+'habr.png','#65A3BE','Технологии и IT'],
 ['st','Сетка',L+'setka.png','#D6001C','Карьера и эксперты']];
var POSTS=[8,12,20,30],WEEK=['2 раза в неделю','3 раза в неделю','5 раз в неделю','каждый день'];
var DAYS=[[1,4],[0,2,4],[0,1,2,3,4],[0,1,2,3,4,5,6]],VD=[0,4,8,12,20],VDAYS={4:[3],8:[1,3],12:[0,2,4],20:[0,1,2,3,4]};
var TITLES=['Как выбрать зерно для турки','Капучино или флэт уайт: в чём разница','Сколько кофеина в одной чашке','Почему кофе горчит и как это исправить','Какой помол нужен для гейзерной кофеварки','Кофе на растительном молоке: что выбрать','Как хранить зёрна, чтобы не терять вкус','Эспрессо дома без кофемашины','Чем арабика отличается от робусты','Холодный кофе: 3 простых рецепта','Сколько стоит открыть кофейню у дома','Десерты, которые подходят к кофе'];
var S={tab:'soc',on:[1,1,1,0,0,0,0,0,0,0],n:1,v:0,d:5};
function fmt(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'\u2009')}
function calc(){var o={};
 if(S.tab==='soc'){var k=S.on.reduce(function(a,b){return a+b},0),n=POSTS[S.n],base=X.soc[k+'-'+n],vp=X.vid[VD[S.v]]||0;
  o.k=k;o.n=n;o.tot=k*n;o.unit=Math.round(base/(k*n));o.month=base+vp;o.vid=VD[S.v];o.vp=vp;o.week=WEEK[S.n];o.days=DAYS[S.n];o.vdays=VDAYS[o.vid]||[];
  o.sel=PL.filter(function(_,i){return S.on[i]});
  o.tasks=[['Пишем '+n+' постов','о вашем деле, с ключевыми словами для Яндекса'],['Адаптируем под '+k+' '+pl(k,'площадку','площадки','площадок'),'длина, формат и оформление под каждую'],['Публикуем по графику',WEEK[S.n]+' — без пропусков']];
  if(o.vid)o.tasks.push(['Выкладываем ваши ролики: '+o.vid,'оформим и опубликуем, снимать не нужно']);
  o.tasks.push(['Отчёт каждую неделю','что вышло и что меняем дальше']);}
 else{var d=S.d;o.d=d;o.tot=d*30;o.unit=X.blogU[d];o.month=X.blog[d];
  o.tasks=[['Пишем '+o.tot+' статей в месяц','на темы, по которым вас ищут в Яндексе'],['Дизайн и фото','у каждой статьи свой вид'],['Упоминаем ваш бренд','аккуратно, внутри полезного текста'],['Ставим ссылки','на ваш товар или сайт'],['Отчёт каждую неделю','что вышло и сколько']];}
 return o}
function pl(n,a,b,c){var m=n%10,h=n%100;return m===1&&h!==11?a:(m>=2&&m<=4&&(h<10||h>=20)?b:c)}
function tween(el,to,suf){if(!el)return;var from=+(el.dataset.v||0);el.dataset.v=to;var t0=performance.now(),dur=650;
 function st(t){var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,4);el.textContent=fmt(from+(to-from)*e)+(suf||'');if(p<1)requestAnimationFrame(st)}requestAnimationFrame(st)}
function set(p){for(var k in p)S[k]=p[k];if(window.onP)window.onP(calc(),S)}
function toggle(i){if(S.on[i]&&S.on.reduce(function(a,b){return a+b},0)===1)return false;S.on[i]=S.on[i]?0:1;set({});return true}
function logo(i,cls){var p=PL[i];return '<img class="'+(cls||'lg')+'" src="'+p[2]+'" alt="'+p[1]+'" loading="eager">'}
window.P={PL:PL,POSTS:POSTS,WEEK:WEEK,VD:VD,TITLES:TITLES,S:S,calc:calc,set:set,toggle:toggle,tween:tween,fmt:fmt,logo:logo,pl:pl};
})();