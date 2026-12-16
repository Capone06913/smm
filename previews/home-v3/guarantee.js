/* «Только то, что в наших руках»: сцена на три щелчка колеса.
   Фаза 1 — семь утверждений поднимаются из глубины одной колонкой вперемешку (нейтральные белые плашки).
   Фаза 2 — гарантии выходят вперёд в левую зону и переворачиваются в разноцветные плашки,
            «не обещаем» уходят вправо и назад, в приглушённые.
   Фаза 3 — подписи зон, подсветка зоны гарантий, граница между зонами.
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
    return { el: el, y: j < 4, x: K.sp(0), yy: K.sp(0), z: K.sp(-520), rz: K.sp(0), rx: K.sp(0), s: K.sp(.8), k: MIX.indexOf(j), fx: 0, fy: 0, w: 0, h: 0 };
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

  function frame(ph, dt, t, snap){
    var clamp = K.clamp, ease = K.ease, mob = K.mobile();
    K.step(ptr.x, 60, 14, dt); K.step(ptr.y, 60, 14, dt);
    var moving = Math.abs(ptr.x.v) + Math.abs(ptr.y.v) > .002;
    for(var j = 0; j < N; j++){
      var s = S[j], k = s.k, m = slot[j];
      if(!m) return false;
      var e1 = ease(clamp((ph - k*.07)/.55));
      var e2 = ease(clamp((ph - 1 - k*.045)/.6));
      var fl = K.smooth(clamp((ph - 1.12 - k*.045)/.45))*180;
      var e3 = ease(clamp((ph - 2)/.6));
      var tx = m.x*(1 - e2), ty = m.y*(1 - e2), sc = K.lerp(m.s*.82, m.s, e1);
      sc = K.lerp(sc, 1, e2);
      var tz = K.lerp(-520, k % 2 ? -30 : 20, e1);
      var fz = s.y ? 0 : -70 - 40*e3;
      tz = K.lerp(tz, fz, e2) + Math.sin(Math.PI*e2)*(s.y ? 110 : -50);
      var rz = K.lerp(0, k % 2 ? 1.1 : -.9, e1);
      rz = K.lerp(rz, s.y ? ROT[j] : 0, e2);
      var rx = (1 - e1)*38 + fl;
      var dep = s.y ? 1 : .35;
      tx += ptr.x.x*dep*9*e2; ty += ptr.y.x*dep*6*e2;
      s.x.t = tx; s.yy.t = ty; s.z.t = tz; s.rz.t = rz; s.rx.t = rx; s.s.t = sc;
      if(snap){ [s.x, s.yy, s.z, s.rz, s.rx, s.s].forEach(function(p){ p.x = p.t; p.v = 0; }); }
      else {
        K.step(s.x, 150, 17, dt); K.step(s.yy, 150, 17, dt); K.step(s.z, 140, 16, dt);
        K.step(s.rz, 120, 14, dt); K.step(s.rx, 160, 16, dt); K.step(s.s, 170, 20, dt);
      }
      s.el.style.opacity = clamp(e1*1.6).toFixed(3);
      s.el.style.transform = 'perspective(1100px) translate3d(' + s.x.x.toFixed(2) + 'px,' + s.yy.x.toFixed(2) + 'px,' + s.z.x.toFixed(1) + 'px) rotateZ(' +
        s.rz.x.toFixed(2) + 'deg) rotateY(' + (ptr.x.x*dep*4*e2).toFixed(2) + 'deg) rotateX(' + s.rx.x.toFixed(2) + 'deg) scale(' + s.s.x.toFixed(4) + ')';
      moving = moving || Math.abs(s.x.v) + Math.abs(s.yy.v) + Math.abs(s.z.v) + Math.abs(s.rz.v) + Math.abs(s.rx.v) + Math.abs(s.s.v) > .05 ||
        Math.abs(s.rx.x - s.rx.t) + Math.abs(s.x.x - s.x.t) + Math.abs(s.yy.x - s.yy.t) > .05;
    }
    var hd = ease(clamp((ph - 2)/.45)), lb = K.back(clamp((ph - 2.05)/.5));
    for(j = 0; j < heads.length; j++){
      heads[j].style.setProperty('--hd', clamp((ph - 2 - j*.12)/.45).toFixed(3));
      lbs[j].style.setProperty('--lb', (ph >= 3 ? 1 : K.lerp(.5, 1, K.back(clamp((ph - 2.05 - j*.12)/.5)))).toFixed(3));
    }
    stage.style.setProperty('--gl', ease(clamp((ph - 2.1)/.6)).toFixed(3));
    stage.style.setProperty('--ln', mob ? 1 : hd.toFixed(3));
    if(!snap && ph > 2.5 && !glinted && mark){ mark.classList.remove('gl'); void mark.offsetWidth; mark.classList.add('gl'); }
    glinted = ph > 2.5;
    return moving || lb < 1 && ph > 2;
  }

  var ctl = window.KS(sec, { td: [-10, 110, 230], tm: [8, 138, 268], layout: layout, frame: frame });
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
