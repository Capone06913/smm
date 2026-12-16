/* Порядок блоков главной: ?flow=1/2/3, без параметра — текущий порядок.
   Запускается до problems.js и до змейки: змейка строит путь по блокам в порядке DOM,
   #lead должен оставаться последним блоком. */
(function(){
  var FLOWS = {
    /* сначала показать работу, цена — когда уже доверяют */
    '1': {
      order: ['problems', 'process', 'how', 'guarantee', 'about', 'offer', 'faq', 'lead'],
      k: {
        process: 'Как это выглядит изнутри',
        how: 'А теперь — по шагам',
        guarantee: 'Что обещаем, а что нет',
        about: 'Кто за это отвечает',
        offer: 'Что можно заказать и сколько стоит',
        faq: 'Если остались вопросы',
        lead: 'Первый шаг — бесплатный'
      }
    },
    /* ориентир цены звучит рано и мягко, полный блок с ценами — ближе к концу */
    '2': {
      order: ['problems', 'how', 'process', 'about', 'offer', 'guarantee', 'faq', 'lead'],
      k: {
        how: 'Что мы с этим делаем',
        process: 'Как это выглядит изнутри',
        about: 'Кто за это отвечает',
        offer: 'Все услуги и цены',
        guarantee: 'Что гарантируем за эти деньги',
        faq: 'Перед стартом обычно спрашивают',
        lead: 'Первый шаг — бесплатный'
      },
      hint: 'how',
      office: {to: 'about', p: 'Теперь — кто за это отвечает.', btn: 'Команда KLIQ ↓'}
    },
    /* сначала люди, потом их работа и процесс; цена видна прямо в карточке услуги */
    '3': {
      order: ['problems', 'about', 'process', 'how', 'offer', 'guarantee', 'faq', 'lead'],
      k: {
        about: 'Кто будет работать над вашим проектом',
        process: 'Команда в работе',
        how: 'Что будет после первого сообщения',
        offer: 'Выберите задачу — цена сразу в карточке',
        guarantee: 'Что гарантируем',
        faq: 'Ответы до разговора',
        lead: 'Первый шаг — бесплатный'
      }
    }
  };

  var q = new URLSearchParams(location.search);
  var f = q.get('flow');
  var flow = FLOWS[f];
  var $ = function(id){ return document.getElementById(id); };

  document.querySelectorAll('.flowswitch a').forEach(function(a){
    var n = a.getAttribute('data-f'), u = new URL(location.href);
    if(n === '0') u.searchParams.delete('flow'); else u.searchParams.set('flow', n);
    u.hash = '';
    a.href = u.pathname + u.search;
    if((flow ? f : '0') === n) a.className = 'on';
  });

  var offer = $('offer');
  if(!flow){ if(offer) offer.remove(); return; }

  document.body.setAttribute('data-flow', f);
  ['services', 'price'].forEach(function(id){ var e = $(id); if(e) e.remove(); });
  offer.hidden = false;

  var foot = document.querySelector('body > footer');
  flow.order.forEach(function(id){ var e = $(id); if(e) document.body.insertBefore(e, foot); });

  var total = flow.order.length;
  flow.order.forEach(function(id, i){
    var t = flow.k[id], sec = $(id), h = sec && sec.querySelector('.h2');
    if(!t || !h) return;
    var k = document.createElement('span');
    k.className = 'fl-k';
    k.innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b><span>' + t + '</span><i>/ ' + String(total).padStart(2, '0') + '</i>';
    h.insertBefore(k, h.firstChild);
  });

  if(flow.hint){
    var w = $(flow.hint).querySelector('.wrap'), d = document.createElement('a');
    d.className = 'fl-hint';
    d.href = '#offer';
    d.innerHTML = '<span>Ориентир «от» в месяц</span><b>от 49 900 ₽ <small>/ мес</small></b><span>Точную цену называем после разбора.</span><em>Все цены ↓</em>';
    w.appendChild(d);
  }

  if(flow.office){
    var c = document.querySelector('#process .kof-cta');
    if(c){
      c.querySelector('p').textContent = flow.office.p;
      var b = c.querySelector('.btn');
      b.textContent = flow.office.btn;
      b.setAttribute('href', '#' + flow.office.to);
    }
  }
})();
