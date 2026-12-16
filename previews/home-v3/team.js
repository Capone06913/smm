/* «Команда KLIQ»: блок не закреплён, три фазы идут через щелчок колеса на подъезде,
   последняя — когда блок почти встал под шапку.
   Фаза 1 — рамка фото раскрывается из глубины. Фаза 2 — фото проявляется: масштаб, цвет, проблеск света.
   Фаза 3 — снизу встают три плашки. Глубина: фото внутри рамки плывёт медленнее прокрутки,
   на ПК рамка чуть наклоняется за курсором. Конечные позы — обычная вёрстка, движение только трансформациями. */
(function(){
  var K = window.KP, sec = document.getElementById('about');
  var ph0 = sec && sec.querySelector('.tm-ph');
  if(!K || !window.KS || !ph0) return;
  var inner = ph0.querySelector('.tm-in'), mark = sec.querySelector('.h2 .mark');
  var tps = [].slice.call(sec.querySelectorAll('.tp'));
  var ROT = [-1.6, 1.2, -.8];
  var F = { o: K.sp(1), c: K.sp(1), p: K.sp(1) };
  var P = tps.map(function(){ return { y: K.sp(0), r: K.sp(0), x: K.sp(0), s: K.sp(1) }; });
  var ptr = { x: K.sp(0), y: K.sp(0) }, sw = 1, swOn = false, glinted = false;

  function frame(ph, dt, t, snap){
    var clamp = K.clamp, ease = K.ease;
    var e1 = ease(clamp(ph/.9)), e2 = ease(clamp((ph - 1)/.7));
    F.o.t = e1; F.c.t = e2; F.p.t = ease(clamp((ph - 1.15)/.6));
    var all = [F.o, F.c, F.p, ptr.x, ptr.y];
    P.forEach(function(p, i){
      var e = clamp((ph - 2 - i*.11)/.55);
      p.y.t = (1 - e)*70; p.r.t = (1 - e)*-78; p.x.t = (1 - e)*(i - 1)*-26; p.s.t = K.lerp(.9, 1, e);
      all.push(p.y, p.r, p.x, p.s);
    });
    var mv = false;
    all.forEach(function(s){
      if(snap){ s.x = s.t; s.v = 0; return; }
      K.step(s, s === ptr.x || s === ptr.y ? 60 : 130, s === ptr.x || s === ptr.y ? 14 : 15, dt);
      mv = mv || Math.abs(s.v) > .004 || Math.abs(s.x - s.t) > .002;
    });
    var o = F.o.x, oc = clamp(o);
    var ins = (1 - oc)*40, side = (1 - oc)*7;
    ph0.style.clipPath = oc > .999 ? 'none' : 'inset(' + ins.toFixed(2) + '% ' + side.toFixed(2) + '% round 22px)';
    ph0.style.opacity = clamp(o*2.5).toFixed(3);
    ph0.style.transform = 'perspective(1600px) translateY(' + ((1 - o)*46).toFixed(2) + 'px) rotateX(' + ((1 - o)*14 - ptr.y.x*2*oc).toFixed(3) +
      'deg) rotateY(' + (ptr.x.x*2.6*oc).toFixed(3) + 'deg) scale(' + (.95 + .05*o).toFixed(4) + ')';
    ph0.style.setProperty('--cn', clamp(F.c.x).toFixed(3));
    ph0.style.setProperty('--cp', clamp(F.p.x).toFixed(3));
    /* фото внутри плывёт медленнее рамки */
    var r = ph0.getBoundingClientRect(), H = innerHeight;
    var par = Math.max(-1, Math.min(1, ((r.top + r.height/2) - H/2)/H));
    inner.style.transform = 'translate3d(' + (-ptr.x.x*10).toFixed(2) + 'px,' + (par*-28 - ptr.y.x*6).toFixed(2) + 'px,0)';
    /* проблеск света по фото — один раз за проход фазы 2 */
    if(ph > 1.3 && !swOn && !snap){ swOn = true; sw = 0; }
    if(ph < 1) swOn = false;
    if(sw < 1){ sw = Math.min(1, sw + dt/1.1); mv = true; }
    if(snap) sw = 1;
    ph0.style.setProperty('--sw', K.smooth(sw).toFixed(3));
    P.forEach(function(p, i){
      var e = clamp((ph - 2 - i*.11)/.25);
      tps[i].style.opacity = e.toFixed(3);
      tps[i].style.transform = 'perspective(900px) translate3d(' + p.x.x.toFixed(2) + 'px,' + p.y.x.toFixed(2) + 'px,0) rotateX(' + p.r.x.toFixed(2) +
        'deg) rotate(' + ROT[i] + 'deg) scale(' + p.s.x.toFixed(4) + ')';
    });
    if(!snap && ph > 2.5 && !glinted && mark){ mark.classList.remove('gl'); void mark.offsetWidth; mark.classList.add('gl'); }
    glinted = ph > 2.5;
    return mv;
  }

  /* ПК: фазы через щелчок, последняя — когда блок встаёт под шапку и плашки уже в кадре; телефон — по доле экрана */
  /* коридор для ленты слева/справа: рамка отступает от её пути (с курсором и свечением) */
  var pl = sec.querySelector('.tm-pl');
  function lane(){
    var core = document.querySelector('.snake .core');
    ph0.style.marginLeft = ph0.style.marginRight = pl.style.marginLeft = '';
    if(!core || !core.getTotalLength) return;
    var L = core.getTotalLength();
    if(!L) return;
    var keep = [ph0.style.transform, ph0.style.clipPath, pl.style.transform];
    ph0.style.transform = ph0.style.clipPath = 'none';
    var r = ph0.getBoundingClientRect(), b = pl.getBoundingClientRect();
    ph0.style.transform = keep[0]; ph0.style.clipPath = keep[1];
    var y0 = r.top + scrollY, y1 = Math.max(r.bottom, b.bottom) + scrollY, gap = K.mobile() ? 18 : 32, need = 0;
    var z = ph0.offsetWidth ? r.width/ph0.offsetWidth : 1;
    for(var l = 0; l < L; l += 6){
      var p = core.getPointAtLength(l);
      if(p.y < y0 || p.y > y1) continue;
      need = Math.max(need, p.x < innerWidth/2 ? p.x + gap - r.left : r.right - (p.x - gap));
    }
    if(need > 0){
      var m = Math.ceil(need/z) + 'px';
      ph0.style.marginLeft = ph0.style.marginRight = pl.style.marginLeft = m;
    }
  }
  function layout(){ lane(); }
  window.addEventListener('load', function(){ setTimeout(function(){ lane(); }, 400); });

  var ctl = window.KS(sec, {
    td: [-250, -130, -10],
    tm: function(H){ return [-Math.round(H*.55), -Math.round(H*.42), -Math.round(H*.29)]; },
    layout: layout, frame: frame
  });
  if(!K.mobile()){
    sec.addEventListener('pointermove', function(e){
      var r = ph0.getBoundingClientRect();
      ptr.x.t = Math.max(-1, Math.min(1, (e.clientX - r.left)/r.width*2 - 1));
      ptr.y.t = Math.max(-1, Math.min(1, (e.clientY - r.top)/r.height*2 - 1));
      ctl.kick();
    });
    sec.addEventListener('pointerleave', function(){ ptr.x.t = 0; ptr.y.t = 0; ctl.kick(); });
  }
})();
