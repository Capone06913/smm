/* Сцены блоков ниже офиса: прокрутка задаёт номер фазы, фаза доигрывается сама.
   Пороги — в px прокрутки от момента, когда верх блока встал под шапку (отрицательные — на подъезде).
   На ПК пороги идут через щелчок колеса (120px): каждый щелчок переключает ровно одну фазу.
   Вперёд фаза переключается ровно на пороге, назад — на 3px раньше, чтобы дрожание прокрутки не мигало фазами.
   Блок сам считает позы элементов из непрерывной фазы ph (0..N), поэтому назад всё проигрывается так же. */
(function(){
  var K = window.KP;
  if(!K) return;
  function hdr(){ return parseFloat(getComputedStyle(document.body).getPropertyValue('--hdr')) || 0; }

  window.KS = function(sec, o){
    var want = 0, ph = 0, HYS = 3, raf = 0, last = 0, fresh = true, rate = o.rate || 2.1;
    var th = function(){
      var t = K.mobile() ? o.tm : o.td;
      var baseT = typeof t === 'function' ? t(innerHeight) : t;
      if(!K.mobile()){
        var run = sec.getBoundingClientRect().height - (innerHeight - hdr());
        if(run > 80 && baseT && baseT.length){
          var n = baseT.length, out = [];
          for(var k = 0; k < n; k++) out.push(run * (0.06 + (n > 1 ? k / (n - 1) : 0) * 0.78));
          return out;
        }
      }
      return baseT;
    };
    function visible(){ var r = sec.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
    function target(){
      var t = th();
      if(K.reduce) return t.length;
      var y = hdr() - sec.getBoundingClientRect().top, w = want;
      while(w < t.length && y >= t[w]) w++;
      while(w > 0 && y < t[w - 1] - HYS) w--;
      return w;
    }
    function tick(now){
      raf = 0;
      var dt = last ? Math.min(.05, (now - last)/1000) : 1/60;
      last = now;
      want = target();
      var snap = fresh || K.reduce || !visible();
      fresh = false;
      if(snap) ph = want;
      else {
        var d = want - ph, v = dt*rate*(Math.abs(d) > 1.2 ? 1.6 : 1);
        ph = Math.abs(d) <= v ? want : ph + (d > 0 ? v : -v);
      }
      var moving = o.frame(ph, snap ? 1 : dt, now/1000, snap);
      if(!K.reduce && (ph !== want || moving) && visible()) raf = requestAnimationFrame(tick);
      else last = 0;
    }
    function kick(){ if(!raf) raf = requestAnimationFrame(tick); }
    var rt;
    function relayout(){ o.layout(); fresh = !visible(); kick(); }
    window.addEventListener('scroll', kick, {passive: true});
    window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(relayout, 120); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    window.addEventListener('load', relayout);
    o.layout();
    kick();
    return { kick: kick, phase: function(){ return ph; } };
  };

  /* плашка по ширине текста: если текст перенёсся, ширина ужимается до самой длинной строки */
  KS.fit = function(el, inner){
    inner = inner || el;
    el.style.width = '';
    var cs = getComputedStyle(el), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize)*1.2;
    if(inner.getBoundingClientRect().height < lh*1.6) return;
    var rg = document.createRange(); rg.selectNodeContents(inner);
    var rs = rg.getClientRects(), z = el.getBoundingClientRect().width/(el.offsetWidth || 1), w = 0;
    for(var i = 0; i < rs.length; i++) w = Math.max(w, rs[i].width);
    var pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
    if(w) el.style.width = Math.ceil(w/z + pad + 1) + 'px';
  };
})();
