/* Порядок блоков главной: ?flow=2/3, без параметра — порядок 1.
   Запускается до problems.js и до змейки: змейка строит путь по блокам в порядке DOM,
   #lead должен оставаться последним блоком. */
(function(){
  var FLOWS = {
    /* сначала показать работу, цена — когда уже доверяют */
    '1': {
      order: ['problems', 'process', 'how', 'guarantee', 'about', 'offer', 'faq', 'lead']
    },
    /* ориентир цены звучит рано и мягко, полный блок с ценами — ближе к концу */
    '2': {
      order: ['problems', 'how', 'process', 'about', 'offer', 'guarantee', 'faq', 'lead'],
      hint: 'how',
      office: {to: 'about', p: 'Теперь — кто за это отвечает.', btn: 'Команда KLIQ ↓'}
    },
    /* сначала люди, потом их работа и процесс; цена видна прямо в карточке услуги */
    '3': {
      order: ['problems', 'about', 'process', 'how', 'offer', 'guarantee', 'faq', 'lead']
    }
  };

  var q = new URLSearchParams(location.search);
  var f = FLOWS[q.get('flow')] ? q.get('flow') : '1';
  var flow = FLOWS[f];
  var $ = function(id){ return document.getElementById(id); };

  document.querySelectorAll('.flowswitch a').forEach(function(a){
    var n = a.getAttribute('data-f'), u = new URL(location.href);
    if(n === '1') u.searchParams.delete('flow'); else u.searchParams.set('flow', n);
    u.hash = '';
    a.href = u.pathname + u.search;
    if(f === n) a.className = 'on';
  });

  var offer = $('offer');

  document.body.setAttribute('data-flow', f);
  ['services', 'price'].forEach(function(id){ var e = $(id); if(e) e.remove(); });
  offer.hidden = false;

  var foot = document.querySelector('body > footer');
  flow.order.forEach(function(id){ var e = $(id); if(e) document.body.insertBefore(e, foot); });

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
