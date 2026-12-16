/* Сквозной элемент главной: варианты ленты ?snake=4|5 (по умолчанию 4). Сама лента — в lenta.js. */
(function(){
  var q = new URLSearchParams(location.search).get('snake');
  var v = /^[45]$/.test(q || '') ? +q : 4;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  window.SNV = {
    v: v,
    reduce: !!(mq && mq.matches),
    narrow: function(){ return document.documentElement.clientWidth < 1024; },
    abs: function(el){ var r = el.getBoundingClientRect(); return {l:r.left + scrollX, t:r.top + scrollY, r:r.right + scrollX, b:r.bottom + scrollY, w:r.width, h:r.height}; },
    // Рамка содержимого блока в координатах страницы. У «липкой» сцены низ берём там, где она окажется в конце прокрутки.
    content: function(sec){
      var w = sec.querySelector(':scope > .wrap') || sec.querySelector('.hero-in') || sec;
      var kids = [].slice.call(w.children).filter(function(k){ var r = k.getBoundingClientRect(); return r.height > 0 && getComputedStyle(k).position !== 'absolute'; });
      var s = SNV.abs(sec), top = Infinity, bot = -Infinity, l = Infinity, r = -Infinity;
      kids.forEach(function(k){ var a = SNV.abs(k); top = Math.min(top, a.t); bot = Math.max(bot, a.b); l = Math.min(l, a.l); r = Math.max(r, a.r); });
      if(!kids.length){ top = s.t; bot = s.b; l = s.l; r = s.r; }
      if(getComputedStyle(w).position === 'sticky'){ var wa = SNV.abs(w); bot = s.b - (wa.b - bot); }
      return {t: top, b: bot, l: l, r: r, sec: s};
    },
    // офис и блок проблем достраиваются скриптами после загрузки — пересчитываем раскладку, когда меняются размеры
    watch: function(fn){
      var t;
      var run = function(){ clearTimeout(t); t = setTimeout(fn, 140); };
      if(window.ResizeObserver){
        var ro = new ResizeObserver(run);
        ro.observe(document.body);
        [].forEach.call(document.querySelectorAll('.kof, #problems .pv'), function(e){ ro.observe(e); });
      }
      window.addEventListener('resize', run);
      window.addEventListener('load', run);
      if(document.fonts && document.fonts.ready) document.fonts.ready.then(run);
    }
  };
  document.body.classList.add('snv', 'snv-' + v);

  var sw = document.createElement('div');
  sw.className = 'sswitch';
  sw.setAttribute('aria-label', 'Вариант ленты');
  sw.innerHTML = '<span>Лента</span><button type="button" data-v="4">4</button><button type="button" data-v="5">5</button>';
  [].forEach.call(sw.querySelectorAll('button'), function(b){
    if(+b.getAttribute('data-v') === v) b.classList.add('on');
    b.addEventListener('click', function(){
      var u = new URL(location.href);
      u.searchParams.set('snake', b.getAttribute('data-v'));
      location.href = u.toString();
    });
  });
  document.body.appendChild(sw);
})();
