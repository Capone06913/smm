/* «Только то, что в наших руках»: сцена на три щелчка колеса.
   Фаза 1 — семь утверждений поднимаются из глубины одной колонкой вперемешку (нейтральные белые плашки).
   Фаза 2 — гарантии расходятся в левую зону, «не обещаем» — вправо и чуть назад.
   Фаза 3 — гарантии переворачиваются в разноцветные плашки, «не обещаем» — в приглушённые и уходят глубже;
            подписи зон, подсветка зоны гарантий, граница между зонами.
   Конечные позиции — из обычной вёрстки; движение только трансформациями, поэтому текст не выходит из плашки. */
(function(){
  var K = window.KP, sec = document.getElementById('guarantee');
  var stage = sec && sec.querySelector('.g-stage');
  if(!K || !window.KS || !stage) return;
  var wrap = sec.querySelector('.wrap'), mark = sec.querySelector('.h2 .mark');
  var yes = [].slice.call(stage.querySelectorAll('.g-yes .gp')), no = [].slice.call(stage.querySelectorAll('.g-no .gp'));
  var items = yes.concat(no), N = items.length;
  var heads = stage.querySelectorAll('.g-hd'), lbs = stage.querySelectorAll('.g-lb');
  var ROT = [-1.2, .8, -.6, 1.1];
  /* порядок в колонке вперемешку: гарантия, не обещаем, гарантия, ... */
  var MIX = [], i;
  for(i = 0; i < 4; i++){ MIX.push(i); if(i < 3) MIX.push(4 + i); }
  var slot = [];
  var S = items.map(function(el, j){
    return { el: el, y: j < 4, k: MIX.indexOf(j), fx: 0, fy: 0, w: 0, h: 0 };
  });
  var ptr = { x: K.sp(0), y: K.sp(0), tx: 0, ty: 0 }, glinted = false, z = 1;

  function layout(){
    S.forEach(function(s){ s.el.style.transform = 'none'; window.KS.fit(s.el.querySelector('.gp-c')); });
    var o = stage.getBoundingClientRect();
    z = stage.offsetWidth ? o.width/stage.offsetWidth : 1;
    S.forEach(function(s){
      var r = s.el.getBoundingClientRect();
      s.w = r.width/z; s.h = r.height/z; s.fx = (r.left - o.left)/z + s.w/2; s.fy = (r.top - o.top)/z + s.h/2;
    });
    /* колонка вперемешку: от верха сцены до низа экрана блока, плашки без наложений */
    var wr = wrap.getBoundingClientRect(), pb = parseFloat(getComputedStyle(wrap).paddingBottom) || 0;
    var W = stage.offsetWidth, avail = (wr.bottom - o.top)/z - pb - 6, gap = K.mobile() ? 8 : 10, sum = 0;
    MIX.forEach(function(j){ sum += S[j].h; });
    var sc = Math.min(.92, (avail - gap*(N - 1))/sum), y = 0;
    var tot = sum*sc + gap*(N - 1), y0 = Math.max(0, (avail - tot)*.35);
    slot = [];
    MIX.forEach(function(j, k){
      var s = S[j], hw = s.w*sc/2, cx = W/2 + (k % 2 ? 1 : -1)*W*(K.mobile() ? .015 : .05);
      cx = Math.max(hw + 2, Math.min(W - hw - 2, cx));
      slot[j] = { x: cx - s.fx, y: y0 + y + s.h*sc/2 - s.fy, s: sc };
      y += s.h*sc + gap;
    });
    S.forEach(function(s){ s.el.style.transform = ''; });
  }

  /* Позы — чистая функция фазы, без пружин: фаза идёт с постоянной скоростью, у каждого шага
     одинаковая длительность, мягкий разгон и посадка, в конце шага все плашки точно в конечной позе. */
  function io(u){ u = K.clamp(u); return u < .5 ? 4*u*u*u : 1 - Math.pow(2 - 2*u, 3)/2; }
  function frame(ph, dt, t, snap){
    var clamp = K.clamp, mob = K.mobile();
    if(snap){ ptr.x.x = ptr.x.t; ptr.y.x = ptr.y.t; ptr.x.v = ptr.y.v = 0; }
    else { K.step(ptr.x, 90, 19, dt); K.step(ptr.y, 90, 19, dt); }
    var moving = Math.abs(ptr.x.v) + Math.abs(ptr.y.v) > .002 || Math.abs(ptr.x.x - ptr.x.t) + Math.abs(ptr.y.x - ptr.y.t) > .002;
    for(var j = 0; j < N; j++){
      var s = S[j], k = s.k, m = slot[j];
      if(!m) return false;
      /* шаг 1 — подъём колонкой, шаг 2 — расход по зонам, шаг 3 — переворот в цвет */
      var e1 = io((ph - k*.035)/.76);
      var e2 = io((ph - 1 - k*.03)/.8);
      var e3 = io((ph - 2 - k*.03)/.8);
      var sc = K.lerp(K.lerp(m.s*.86, m.s, e1), 1, e2);
      var tz = K.lerp(-420, k % 2 ? -16 : 12, e1);
      tz = K.lerp(tz, s.y ? 0 : -30, e2) + Math.sin(Math.PI*e2)*(s.y ? 70 : -40);
      tz += s.y ? Math.sin(Math.PI*e3)*40 : -50*e3;
      var rz = K.lerp(0, k % 2 ? .8 : -.7, e1);
      rz = K.lerp(rz, 0, e2);
      rz = K.lerp(rz, s.y ? ROT[j] : 0, e3);
      var rx = (1 - e1)*30 + e3*180;
      var dep = s.y ? 1 : .35, pe = e2*(mob ? 0 : 1);
      var tx = m.x*(1 - e2) + ptr.x.x*dep*9*pe, ty = m.y*(1 - e2) + ptr.y.x*dep*6*pe;
      s.el.style.opacity = clamp(e1*1.6).toFixed(3);
      s.el.style.transform = 'perspective(1100px) translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,' + tz.toFixed(1) + 'px) rotateZ(' +
        rz.toFixed(2) + 'deg) rotateY(' + (ptr.x.x*dep*4*pe).toFixed(2) + 'deg) rotateX(' + rx.toFixed(2) + 'deg) scale(' + sc.toFixed(4) + ')';
    }
    for(j = 0; j < heads.length; j++){
      heads[j].style.setProperty('--hd', io((ph - 2.1 - j*.08)/.7).toFixed(3));
      lbs[j].style.setProperty('--lb', K.lerp(.6, 1, io((ph - 2.15 - j*.08)/.7)).toFixed(3));
    }
    stage.style.setProperty('--gl', io((ph - 2.05)/.85).toFixed(3));
    stage.style.setProperty('--ln', mob ? 1 : io((ph - 2.1)/.75).toFixed(3));
    if(!snap && ph > 2.6 && !glinted && mark){ mark.classList.remove('gl'); void mark.offsetWidth; mark.classList.add('gl'); }
    glinted = ph > 2.6;
    return moving;
  }

  var ctl = window.KS(sec, { td: [-260, -140, -20], tm: [-180, -80, 10], layout: layout, frame: frame, rate: 2.3 });
  if(!K.mobile()){
    sec.addEventListener('pointermove', function(e){
      var r = stage.getBoundingClientRect();
      ptr.x.t = Math.max(-1, Math.min(1, (e.clientX - r.left)/r.width*2 - 1));
      ptr.y.t = Math.max(-1, Math.min(1, (e.clientY - r.top)/r.height*2 - 1));
      ctl.kick();
    });
    sec.addEventListener('pointerleave', function(){ ptr.x.t = 0; ptr.y.t = 0; ctl.kick(); });
  }
})();
