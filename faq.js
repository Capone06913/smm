/* «Вопросы»: открыт один вопрос. Высота ответа идёт на пружине с лёгким перелётом, реплика растёт
   из угла вопроса ровно в пределах этой высоты — поэтому она никогда не обрезается; плюс поворачивается в крестик.
   При первом показе вопросы выезжают по очереди; на ПК плашка под курсором чуть приподнимается. */
(function(){
  var K = window.KP, sec = document.getElementById('faq');
  if(!K || !sec || !sec.querySelector('.fq')) return;
  var items = [].slice.call(sec.querySelectorAll('.fq-i')), cta = sec.querySelector('.fq-cta');
  var S = items.map(function(it, i){
    var w = it.querySelector('.fq-w');
    w.hidden = false;
    return { it: it, q: it.querySelector('.fq-q'), w: w, a: it.querySelector('.fq-a'), pm: it.querySelector('.fq-pm'),
      H: K.sp(i === 0 ? 1 : 0), R: K.sp(i === 0 ? 1 : 0), L: K.sp(0), E: K.sp(0), h: 0 };
  });
  var C = K.sp(0), open = -1, seenAt = -1, seen = false, raf = 0, last = 0, fresh = true;

  function fit(a){
    if(window.KS && KS.fit) KS.fit(a);
  }
  function layout(){
    S.forEach(function(s){
      s.w.style.height = 'auto'; s.a.style.transform = 'none';
      fit(s.a);
      s.h = s.w.offsetHeight;
    });
    fresh = true; kick();
  }
  function setOpen(i){
    open = open === i ? -1 : i;
    S.forEach(function(s, j){
      var on = j === open;
      s.it.classList.toggle('on', on);
      s.q.setAttribute('aria-expanded', on ? 'true' : 'false');
      s.w.setAttribute('aria-hidden', on ? 'false' : 'true');
      if(on) s.w.removeAttribute('inert'); else s.w.setAttribute('inert', '');
    });
    kick();
  }
  S.forEach(function(s, i){
    s.q.addEventListener('click', function(){ setOpen(i); });
    s.q.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse'){ s.hv = 1; kick(); } });
    s.q.addEventListener('pointerleave', function(){ s.hv = 0; kick(); });
  });

  function visible(){ var r = sec.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
  function tick(now){
    raf = 0;
    var dt = last ? Math.min(.05, (now - last)/1000) : 1/60, t = now/1000;
    last = now;
    var r = sec.querySelector('.fq-r').getBoundingClientRect();
    if(K.reduce) seen = true;
    else if(r.top < innerHeight*.85 && r.bottom > innerHeight*.1) seen = true;
    else if(r.top > innerHeight*1.1 || r.bottom < -innerHeight*.3) seen = false;
    if(seen && seenAt < 0) seenAt = t;
    if(!seen) seenAt = -1;
    var snap = fresh || K.reduce || !visible(), el0 = seenAt < 0 ? -1 : t - seenAt, mv = false, mob = K.mobile();
    fresh = false;
    S.forEach(function(s, i){
      var on = i === open;
      s.H.t = on ? 1 : 0; s.R.t = on ? 1 : 0; s.L.t = s.hv && !mob ? 1 : 0;
      var fRun = !mob ? (sec.getBoundingClientRect().height - (innerHeight - (parseFloat(getComputedStyle(document.body).getPropertyValue('--hdr')) || 0))) : 0;
      if(!mob && fRun > 80){
        var fHdr = parseFloat(getComputedStyle(document.body).getPropertyValue('--hdr')) || 0;
        var fP = K.clamp((fHdr - sec.getBoundingClientRect().top) / fRun);
        s.E.t = fP >= 0.04 + (i / Math.max(1, S.length)) * 0.72 ? 1 : 0;
      } else {
        s.E.t = el0 >= .06 + i*.07 ? 1 : 0;
      }
      [[s.H, 190, 17], [s.R, 210, 16], [s.L, 220, 20], [s.E, 150, 16]].forEach(function(p){
        var sp = p[0];
        if(snap){ sp.x = sp.t; sp.v = 0; return; }
        K.step(sp, p[1], p[2], dt);
        mv = mv || Math.abs(sp.v) > .002 || Math.abs(sp.x - sp.t) > .001;
      });
      var H = Math.max(0, s.H.x), sc = Math.min(1.04, Math.max(.001, H)), e = s.E.x, l = s.L.x;
      s.w.style.height = (H*s.h).toFixed(2) + 'px';
      s.w.style.setProperty('--fl', K.clamp(H*1.6).toFixed(3));
      s.a.style.opacity = K.clamp(H*2.2).toFixed(3);
      s.a.style.transform = 'scale(' + sc.toFixed(4) + ')';
      s.pm.style.setProperty('--pr', (s.R.x*135 + l*(1 - s.R.x)*90).toFixed(2) + 'deg');
      s.it.style.opacity = K.clamp(e*1.8).toFixed(3);
      s.it.style.transform = 'perspective(1000px) translate3d(' + ((1 - e)*(mob ? 12 : 36)).toFixed(2) + 'px,' + ((1 - e)*14).toFixed(2) + 'px,0) rotateY(' + ((1 - e)*-24).toFixed(2) + 'deg) rotate(' + ((1 - e)*2).toFixed(2) + 'deg)';
      s.q.style.transform = 'translate(' + (l*4).toFixed(2) + 'px,' + (-l*2).toFixed(2) + 'px)';
      s.q.style.setProperty('--sq', (4 + l*3).toFixed(2) + 'px');
    });
    var fRunC = !mob ? (sec.getBoundingClientRect().height - (innerHeight - (parseFloat(getComputedStyle(document.body).getPropertyValue('--hdr')) || 0))) : 0;
    if(!mob && fRunC > 80){
      var fHdrC = parseFloat(getComputedStyle(document.body).getPropertyValue('--hdr')) || 0;
      var fPC = K.clamp((fHdrC - sec.getBoundingClientRect().top) / fRunC);
      C.t = fPC >= 0.76 ? 1 : 0;
    } else {
      C.t = el0 >= .2 ? 1 : 0;
    }
    if(snap){ C.x = C.t; C.v = 0; } else { K.step(C, 130, 15, dt); mv = mv || Math.abs(C.v) > .002 || Math.abs(C.x - C.t) > .001; }
    cta.style.opacity = K.clamp(C.x*1.8).toFixed(3);
    cta.style.translate = '0 ' + ((1 - C.x)*30).toFixed(2) + 'px';
    if(!K.reduce && (mv || el0 >= 0 && el0 < .8) && visible()) raf = requestAnimationFrame(tick);
    else last = 0;
  }
  function kick(){ if(!raf) raf = requestAnimationFrame(tick); }
  setOpen(0);
  layout();
  window.addEventListener('scroll', kick, { passive: true });
  var rt;
  window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(layout, 120); });
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  window.addEventListener('load', layout);
})();
