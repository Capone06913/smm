/* Автономные обратимые цикличные сцены (#guarantee, #about):
   При попадании в экран фазы плавно проходят 0 -> N, держат финал ~3.0с, затем плавно
   откатываются назад N -> 0 и повторяются. При уходе с экрана (скролл вниз или вверх)
   чисто сбрасываются, чтобы при возврате всегда начинаться без залипаний. */
(function(){
  var K = window.KP;
  if(!K) return;

  window.KS = function(sec, o){
    var steps = (Array.isArray(o.td) ? o.td.length : 3);
    var want = 0, ph = 0, raf = 0, last = 0, fresh = true, rate = Math.max(3.6, o.rate || 3.6);
    var visible = false, elapsed = 0;
    var STEP_FWD = 0.28;
    var HOLD_END = 4.2;
    var STEP_REV = 0.38;
    var PAUSE0 = 0.55;
    var tFwd = steps * STEP_FWD;
    var tHold = tFwd + HOLD_END;
    var tRev = tHold + steps * STEP_REV;
    var totalDur = tRev + PAUSE0;

    function cycleTarget(t){
      if(K.reduce) return steps;
      var c = t % totalDur;
      if(c < tFwd) return Math.min(steps, Math.floor(c / STEP_FWD) + 1);
      if(c < tHold) return steps;
      if(c < tRev) return Math.max(0, steps - 1 - Math.floor((c - tHold) / STEP_REV));
      return 0;
    }

    function tick(now){
      raf = 0;
      var dt = last ? Math.min(.05, (now - last)/1000) : 1/60;
      last = now;
      if(visible && !K.reduce) elapsed += dt;
      want = cycleTarget(elapsed);
      var snap = fresh || K.reduce;
      fresh = false;
      if(snap) ph = want;
      else {
        var d = want - ph, v = dt * rate * (Math.abs(d) > 1.2 ? 1.8 : 1);
        ph = Math.abs(d) <= v ? want : ph + (d > 0 ? v : -v);
      }
      o.frame(ph, snap ? 1 : dt, now/1000, snap);
      if(!K.reduce && visible) raf = requestAnimationFrame(tick);
      else last = 0;
    }
    function kick(){ if(!raf) raf = requestAnimationFrame(tick); }

    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){
        var nowIn = !!(es[0] && es[0].isIntersecting);
        if(nowIn && !visible){
          visible = true; elapsed = 0; ph = 0; want = 0; fresh = true; last = 0;
          kick();
        } else if(!nowIn && visible){
          visible = false; elapsed = 0; ph = 0; want = 0;
          o.frame(0, 1, performance.now()/1000, true);
        }
      }, { threshold: 0.1 }).observe(sec);
    } else {
      visible = true;
    }

    var rt;
    function relayout(){ o.layout(); o.frame(K.reduce ? steps : ph, 1, performance.now()/1000, true); kick(); }
    window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(relayout, 120); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    window.addEventListener('load', relayout);
    o.layout();
    o.frame(K.reduce ? steps : 0, 1, performance.now()/1000, true);
    kick();
    return { kick: kick, phase: function(){ return ph; } };
  };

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
