// ===== Ссылки для связи (ЗАГЛУШКИ : заменить после получения ников) =====
var MSG_LINKS = {
 tg:  "https://t.me/USERNAME?text=%D0%A5%D0%BE%D1%87%D1%83%20%D0%B1%D0%B5%D1%81%D0%BF%D0%BB%D0%B0%D1%82%D0%BD%D1%8B%D0%B9%20%D1%80%D0%B0%D0%B7%D0%B1%D0%BE%D1%80.%20%D0%9C%D0%BE%D0%B9%20%D0%B1%D0%B8%D0%B7%D0%BD%D0%B5%D1%81%3A%20", // ?text= подставляет черновик в поле ввода (документация Telegram)
 vk:  "https://vk.me/GROUP",
 max: "https://max.ru/USERNAME" // заглушка
};

(function(){
 var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
 $$('[data-msg]').forEach(function(a){var k=a.getAttribute('data-msg');if(MSG_LINKS[k])a.href=MSG_LINKS[k]});
 var bg=$('.burger'),mob=$('.mob'),hdr=$('.hdr');
 function mobTop(){if(hdr)document.documentElement.style.setProperty('--mob-top',Math.max(0,Math.round(hdr.getBoundingClientRect().bottom))+'px');}
 function mobSet(o){if(!mob)return;if(o)mobTop();mob.classList.toggle('open',o);if(bg)bg.setAttribute('aria-expanded',o?'true':'false');}
 if(bg&&mob){bg.setAttribute('aria-expanded','false');bg.setAttribute('aria-label','Меню');
  bg.addEventListener('click',function(e){e.stopPropagation();mobSet(!mob.classList.contains('open'))});
  addEventListener('scroll',function(){if(mob.classList.contains('open'))mobTop()},{passive:true});
  addEventListener('resize',function(){if(mob.classList.contains('open'))mobTop()});
  document.addEventListener('click',function(e){if(mob.classList.contains('open')&&!mob.contains(e.target)&&!bg.contains(e.target))mobSet(false)});
  $$('a',mob).forEach(function(a){a.addEventListener('click',function(){mobSet(false)})});
 }
 $$('.mob .gh').forEach(function(h){h.addEventListener('click',function(){var g=h.parentNode;g.classList.toggle('open');h.querySelector('i').textContent=g.classList.contains('open')?'−':'+'})});
 var db=$('.dd-b'),mg=$('.mega'),dd=$('.nav .dd'),hov=matchMedia('(hover:hover) and (min-width:641px)'),tO=null,tC=null;
 function megaSet(o){if(!mg)return;mg.classList.toggle('open',o);if(db)db.setAttribute('aria-expanded',o?'true':'false');}
 if(db&&mg){
  db.setAttribute('aria-expanded','false');db.setAttribute('aria-haspopup','true');
  db.addEventListener('click',function(e){e.stopPropagation();clearTimeout(tO);clearTimeout(tC);
   /* открыто наведением : клик закрепляет открытым; иначе переключаем */
   if(mg.classList.contains('open')&&mg.dataset.byHover){delete mg.dataset.byHover;megaSet(true);return;}
   megaSet(!mg.classList.contains('open'));delete mg.dataset.byHover;});
  if(dd){
   dd.addEventListener('mouseenter',function(){if(!hov.matches)return;clearTimeout(tC);if(mg.classList.contains('open'))return;tO=setTimeout(function(){megaSet(true);mg.dataset.byHover=1},90)});
   dd.addEventListener('mouseleave',function(){if(!hov.matches)return;clearTimeout(tO);if(!mg.dataset.byHover)return;
    tC=setTimeout(function(){if(mg.dataset.byHover&&!mg.matches(':hover')){megaSet(false);delete mg.dataset.byHover}},220)});
   mg.addEventListener('mouseenter',function(){if(hov.matches)clearTimeout(tC)});
   mg.addEventListener('mouseleave',function(){if(!hov.matches||!mg.dataset.byHover)return;tC=setTimeout(function(){if(mg.dataset.byHover&&!dd.matches(':hover')){megaSet(false);delete mg.dataset.byHover}},220)});
  }
  document.addEventListener('click',function(e){if(!mg.contains(e.target)&&!db.contains(e.target)){megaSet(false);delete mg.dataset.byHover}});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'||e.key==='Esc'){
   if(mg.classList.contains('open')){megaSet(false);delete mg.dataset.byHover;db.focus();}
   if(mob&&mob.classList.contains('open')){mobSet(false);if(bg)bg.focus();}}});
  $$('a',mg).forEach(function(a){a.addEventListener('click',function(){megaSet(false);delete mg.dataset.byHover})});
 }
 $$('.q').forEach(function(q){q.addEventListener('click',function(){var o=q.classList.contains('open');q.classList.toggle('open');var p=q.querySelector('.pm');if(p)p.textContent=o?'+':'−'})});
 $$('.pick span').forEach(function(s){s.addEventListener('click',function(){$$('.pick span',s.parentNode).forEach(function(x){x.classList.remove('on')});s.classList.add('on')})});
 var c=$('#calc');
 if(c){var fmt=function(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')};
  var upd=function(){var base=49900,once=0,ask=0;$$('input[data-p]',c).forEach(function(i){if(i.checked){var k=i.getAttribute('data-k');var p=+i.getAttribute('data-p');if(k==='once')once+=p;else if(k==='ask')ask++;else base+=p}});
   $('#tv').textContent='от '+fmt(base)+' ₽ в месяц';$('#tv2').textContent=once?('+ от '+fmt(once)+' ₽ разово'):'';$('#tv3').textContent=ask?'+ доплата за выбранное : после разбора':''};
  $$('input[data-p]',c).forEach(function(i){i.addEventListener('change',upd)});upd();}
 $$('form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault()})});
})();
