/* «Как мы приводим клиентов»: курсор по очереди кликает по шагам (механика варианта 1 блока проблем).
   Прокрутка задаёт только, сколько шагов должно быть открыто: шаг 1 — на подъезде к блоку, шаги 2–4 —
   по одному щелчку колеса, пока блок закреплён. Курсор летит к плашке шага по дуге (пружина), и всё,
   что происходит с шагом, начинается в момент нажатия и в той же точке: рамка с маркерами, кольца,
   вспышка, переворот плашки, блик, проявление описания. Прокрутка назад так же кликом закрывает шаги.
   Координаты — в px блока .hw-rows; на ПК блок увеличен через zoom, поэтому замеры делятся на масштаб. */
(function(){
  var K = window.KP, sec = document.getElementById('how');
  var box = sec && sec.querySelector('.hw-rows');
  if(!K || !box) return;
  sec.classList.add('hw-js');
  var rows = box.querySelectorAll('.hw-row'), fin = box.querySelectorAll('.hw-in'), fa = box.querySelectorAll('.hw-a');
  var fb = box.querySelectorAll('.hw-b');
  var cur = box.querySelector('.kcur'), rings = box.querySelectorAll('.kring'), burst = box.querySelector('.kburst'), sb = box.querySelector('.p1-sel');
  var clamp = K.clamp, N = rows.length;
  /* пороги в px прокрутки от момента, когда блок встал под шапку; ход секции — в how.css.
     На ПК шаг между порогами равен щелчку колеса (120px): каждый щелчок открывает ровно один шаг,
     шаг 2 открывается щелчком, который приводит блок на место, шаг 4 — пока блок ещё закреплён. */
  var T_D = [-150, -10, 110, 230], T_M = [-130, 8, 135, 265], HYS = 6;

  var C = [], AR = [], BR = [], home = {x: 0, y: 0}, z = 1;
  var pos = {x: 0, y: 0}, fl = null, u = K.sp(1), cs = K.sp(1), cr = K.sp(0), tilt = K.sp(0);
  var bx = K.sp(0), by = K.sp(0), bw = K.sp(0), bh = K.sp(0), bo = K.sp(0), bk = K.sp(1), selRow = -1, selFace = 'a';
  var ang = [], bump = [], sel = [], rv = [], on = [], flipAt = [], i;
  for(i = 0; i < N; i++){ ang.push(K.sp(0)); bump.push(K.sp(0)); sel.push(K.sp(0)); rv.push(K.sp(0)); on.push(false); flipAt.push(-1); }
  var T = 0, want = 0, busy = null, hit = -9, at = {x: 0, y: 0}, rest = null, placed = false, fresh = true, live = false;

  function rect(e, o){ var r = e.getBoundingClientRect(); return { x: (r.left - o.left)/z, y: (r.top - o.top)/z, w: r.width/z, h: r.height/z }; }
  function layout(){
    var keep = [];
    for(i = 0; i < N; i++){ keep.push([rows[i].style.transform, fin[i].style.transform]); rows[i].style.transform = 'none'; fin[i].style.transform = 'none'; }
    var o = box.getBoundingClientRect();
    z = box.offsetWidth ? o.width/box.offsetWidth : 1;
    C = []; AR = []; BR = [];
    for(i = 0; i < N; i++){
      var a = rect(fin[i], o), b = rect(rows[i], o);
      AR.push(a); BR.push(b);
      C.push({ x: a.x + a.w*(K.mobile() ? .66 : .72), y: a.y + a.h*.58 });
    }
    home = K.mobile() ? { x: Math.min(box.clientWidth - 40, AR[0].x + AR[0].w + 10), y: AR[0].y + AR[0].h*.3 } : { x: box.clientWidth*.9, y: box.clientHeight*.55 };
    for(i = 0; i < N; i++){ rows[i].style.transform = keep[i][0]; fin[i].style.transform = keep[i][1]; }
    if(!placed){ pos.x = home.x; pos.y = home.y; placed = true; }
    if(rest) rest = restOf(count() - 1);
    if(selRow >= 0) frameTo(selRow, true, selFace);
  }
  function count(){ var n = 0; while(n < N && on[n]) n++; return n; }
  /* курсор отдыхает сбоку от плашки, не закрывая ни её текст, ни следующий шаг:
     на ПК слева снизу (шаги идут лесенкой вправо), на телефоне справа от плашки */
  function restOf(j){
    if(j < 0) return null;
    var a = AR[j];
    return K.mobile() ? { x: a.x + a.w + 6, y: a.y + a.h*.3 } : { x: a.x - 20, y: a.y + a.h*.7 };
  }
  function needed(j){ return on[j] ? j >= want : j < want; }
  function idle(n){ return n ? (rest || restOf(n - 1)) : home; }
  var inView = false, howCyc = 0;
  function visible(){ return inView; }
  /* Полный обратимый цикл: шаги 1→2→3→4 открываются (по 1.1с), пауза на чтение 3.2с,
     затем курсор плавно закрывает шаги обратно 4→3→2→1→0 (по 0.85с) без сбоев и залипаний. */
  /* Своевременное раскрытие: за ~1.4с курсор бодро открывает ВСЕ 4 шага прямо при входе на блок,
     держит все 4 шага открытыми 4.2с для спокойного чтения, затем плавно закрывает обратно 4→0. */
  function target(){
    if(K.reduce) return N;
    var FWD = 0.35, HOLD = 4.2, REV = 0.42, PAUSE0 = 0.45;
    var tFwd = N * FWD, tHold = tFwd + HOLD, tRev = tHold + N * REV, TOT = tRev + PAUSE0;
    var c = howCyc % TOT;
    if(c < tFwd) return Math.min(N, Math.floor(c / FWD) + 1);
    if(c < tHold) return N;
    if(c < tRev) return Math.max(0, N - 1 - Math.floor((c - tHold) / REV));
    return 0;
  }

  /* полёт по квадратичной дуге: контрольная точка поднята над серединой пути */
  function flyTo(p){
    if(fl && Math.abs(fl.to.x - p.x) + Math.abs(fl.to.y - p.y) < 1){ fl.to = p; return; }
    var dx = p.x - pos.x, dy = p.y - pos.y, d = Math.hypot(dx, dy);
    if(d < 1){ fl = { a: {x: p.x, y: p.y}, c: {x: p.x, y: p.y}, to: p }; u.x = u.t = 1; u.v = 0; return; }
    var nx = -dy/d, ny = dx/d;
    if(ny > 0){ nx = -nx; ny = -ny; }
    var lift = Math.min(110, 20 + d*.3);
    fl = { a: {x: pos.x, y: pos.y}, c: {x: (pos.x + p.x)/2 + nx*lift, y: (pos.y + p.y)/2 + ny*lift}, to: p };
    u.x = 0; u.v = 0; u.t = 1;
  }
  function along(t){
    var s = 1 - t;
    return { x: s*s*fl.a.x + 2*s*t*fl.c.x + t*t*fl.to.x, y: s*s*fl.a.y + 2*s*t*fl.c.y + t*t*fl.to.y };
  }
  /* рамка выделения: на закрытом шаге — по плашке, на открытом — по плашке с описанием */
  function frameTo(j, quiet, face){
    selRow = j; selFace = face || (ang[j].x > 90 ? 'b' : 'a');
    fit();
    bx.x = bx.t; by.x = by.t; bw.x = bw.t; bh.x = bh.t; bx.v = by.v = bw.v = bh.v = 0;
    if(!quiet){ bo.x = Math.min(bo.x, .35); bk.x = K.mobile() ? 1.02 : 1.06; bk.v = 0; }
    bo.t = 1;
  }
  function fit(){
    var r = selFace === 'b' ? BR[selRow] : AR[selRow], pd = K.mobile() ? 4 : 9;
    bx.t = r.x - pd; by.t = r.y - pd; bw.t = r.w + pd*2; bh.t = r.h + pd*2;
  }

  function snap(){
    for(var i = 0; i < N; i++){
      on[i] = i < want; flipAt[i] = -1;
      ang[i].x = ang[i].t = on[i] ? 180 : 0; ang[i].v = 0;
      rv[i].x = rv[i].t = on[i] ? 1 : 0; rv[i].v = 0;
      bump[i].x = bump[i].v = 0; sel[i].x = sel[i].t = sel[i].v = 0;
    }
    busy = null; hit = -9;
    var n = count(); rest = restOf(n - 1);
    var c = idle(n);
    pos.x = c.x; pos.y = c.y; fl = null; u.x = u.t = 1; u.v = 0;
    cs.x = cs.t = 1; cr.x = cr.t = 0; cs.v = cr.v = 0; tilt.x = tilt.t = tilt.v = 0;
    if(n){ frameTo(n - 1, true, 'b'); bo.x = bo.t = 1; } else { bo.x = bo.t = 0; selRow = -1; }
    bo.v = 0; bk.x = bk.t = 1; bk.v = 0;
  }
  function fire(j){
    on[j] = !on[j];
    if(on[j]){
      flipAt[j] = T + .04;
      var s = fb[j]; s.classList.remove('gl'); void s.offsetWidth; s.classList.add('gl');
    } else { ang[j].t = 0; rv[j].t = 0; flipAt[j] = -1; }
    bump[j].v += 190;
    hit = T; at = { x: pos.x, y: pos.y };
    frameTo(j, false, on[j] ? 'a' : 'b');
  }

  function frame(dt){
    if(!C.length) return;
    dt = Math.min(dt || 1/60, .05);
    T += dt;
    want = target();

    if(fresh || K.reduce || !visible()){ fresh = false; snap(); render(0); live = false; return; }

    var n = count();
    if(busy && busy.press < 0 && !needed(busy.j)) busy = null;
    if(!busy && n !== want) busy = { j: want > n ? n : n - 1, t0: T, press: -1, fired: false };

    var tg, k = 340;
    if(busy){ tg = C[busy.j]; if(Math.abs(want - n) > 1) k = 480; }
    else tg = idle(n);
    flyTo(tg);
    var ox = pos.x;
    K.step(u, k, 1.45*Math.sqrt(k), dt);
    var q = along(u.x); pos.x = q.x; pos.y = q.y;

    if(busy && busy.press < 0){
      var d = Math.hypot(pos.x - tg.x, pos.y - tg.y);
      if((d < 9 && Math.abs(u.v) < 1.8) || T - busy.t0 > 0.32) busy.press = T;
    }
    if(busy && busy.press >= 0){
      var pt = T - busy.press;
      if(!busy.fired){ cs.t = .74; cr.t = -12; }
      if(pt >= .045 && !busy.fired){ busy.fired = true; fire(busy.j); cs.t = 1; cr.t = 0; }
      if(pt >= .13){ rest = restOf(on[busy.j] ? busy.j : busy.j - 1); busy = null; }
    }
    for(var i = 0; i < N; i++){
      if(flipAt[i] >= 0 && T >= flipAt[i]){ ang[i].t = 180; flipAt[i] = -1; }
      if(on[i] && ang[i].x > 90) rv[i].t = 1;
    }

    var pressing = busy && busy.press >= 0 && !busy.fired;
    K.step(cs, pressing ? 900 : 380, pressing ? 44 : 15, dt);
    K.step(cr, pressing ? 900 : 380, pressing ? 44 : 15, dt);
    tilt.t = Math.max(-14, Math.min(14, (pos.x - ox)/dt*.012));
    K.step(tilt, 220, 26, dt);

    n = count();
    for(i = 0; i < N; i++){
      sel[i].t = (busy && busy.j === i && !on[i] && !busy.fired && Math.hypot(pos.x - C[i].x, pos.y - C[i].y) < 160) ? 1 : 0;
    }
    if(!n && !busy){ bo.t = 0; if(bo.x < .02) selRow = -1; }
    if(selRow >= 0){ var fc = ang[selRow].x > 90 ? 'b' : 'a'; if(fc !== selFace){ selFace = fc; fit(); } }
    render(dt);

    var moving = Math.abs(u.v) > .01 || Math.abs(u.x - 1) > .002 || Math.abs(cs.v) + Math.abs(tilt.v) > .3 ||
      Math.abs(bo.x - bo.t) > .004 || Math.abs(bx.v) + Math.abs(by.v) + Math.abs(bw.v) + Math.abs(bh.v) + Math.abs(bk.v) > .3;
    for(i = 0; i < N && !moving; i++){
      moving = flipAt[i] >= 0 || Math.abs(ang[i].v) + Math.abs(bump[i].v) + Math.abs(rv[i].v) > .3 ||
        Math.abs(ang[i].x - ang[i].t) > .05 || Math.abs(sel[i].x - sel[i].t) > .002 || Math.abs(rv[i].x - rv[i].t) > .002;
    }
    live = !!busy || moving || T - hit < .75 || n !== want;
  }

  function render(dt){
    for(var i = 0; i < N; i++){
      var a = K.step(ang[i], 160, 16, dt), b = K.step(bump[i], 260, 18, dt), s = K.step(sel[i], 170, 24, dt), r = K.step(rv[i], 150, 22, dt);
      fa[i].style.setProperty('--sel', clamp(s).toFixed(3));
      rows[i].style.setProperty('--rv', clamp(r).toFixed(3));
      rows[i].style.transform = Math.abs(b) > .05 ? 'translateY(' + b.toFixed(2) + 'px) scale(' + (1 - b*.0012).toFixed(4) + ')' : '';
      fin[i].style.transform = 'translateZ(' + (Math.sin(Math.PI*clamp(a/180))*60).toFixed(1) + 'px) rotateX(' + a.toFixed(2) + 'deg)';
    }
    var o = clamp(K.step(bo, 260, 30, dt)), sk = K.step(bk, 300, 22, dt);
    K.step(bx, 210, 24, dt); K.step(by, 210, 24, dt); K.step(bw, 210, 24, dt); K.step(bh, 210, 24, dt);
    sb.style.opacity = o.toFixed(3);
    sb.style.width = Math.max(0, bw.x).toFixed(1) + 'px'; sb.style.height = Math.max(0, bh.x).toFixed(1) + 'px';
    sb.style.transform = 'translate(' + bx.x.toFixed(1) + 'px,' + by.x.toFixed(1) + 'px) scale(' + sk.toFixed(4) + ')';

    var cw = cur.offsetWidth || 44;
    cur.style.opacity = K.reduce ? 0 : '';
    cur.style.transform = 'translate(' + (pos.x - cw*.05).toFixed(1) + 'px,' + (pos.y - cw*.05).toFixed(1) + 'px) rotate(' + (cr.x + tilt.x).toFixed(1) + 'deg) scale(' + cs.x.toFixed(3) + ')';
    var e = T - hit;
    for(var k = 0; k < 2; k++){
      var q = e/.62 - k*.14;
      if(q >= 0 && q < 1){
        rings[k].style.opacity = (1 - q).toFixed(3);
        rings[k].style.transform = 'translate(' + at.x.toFixed(1) + 'px,' + at.y.toFixed(1) + 'px) scale(' + (.3 + K.out(q)*(k ? 2.4 : 1.7)).toFixed(3) + ')';
      } else rings[k].style.opacity = 0;
    }
    var bq = e/.45;
    if(bq >= 0 && bq < 1){
      burst.style.opacity = (1 - bq).toFixed(3);
      burst.style.transform = 'translate(' + at.x.toFixed(1) + 'px,' + at.y.toFixed(1) + 'px) rotate(' + (bq*30).toFixed(1) + 'deg)';
      burst.style.setProperty('--d', (14 + K.out(bq)*50).toFixed(1) + 'px');
    } else burst.style.opacity = 0;
  }

  var raf = 0, lastT = 0;
  function tick(now){
    raf = 0;
    var dt = lastT ? Math.min(.05, (now - lastT)/1000) : 1/60;
    lastT = now;
    if(inView && !K.reduce) howCyc += dt;
    frame(dt);
    if(inView && !K.reduce) raf = requestAnimationFrame(tick);
    else lastT = 0;
  }
  function kick(){ if(!raf) raf = requestAnimationFrame(tick); }
  function relayout(){ layout(); fresh = !visible(); kick(); }
  var rt, lastH = sec.offsetHeight;
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){
      var nowIn = !!(es[0] && es[0].isIntersecting);
      if(nowIn && !inView){
        inView = true; howCyc = 0; want = 0; fresh = true; lastT = 0;
        snap(); render(0); kick();
      } else if(!nowIn && inView){
        inView = false; howCyc = 0; want = 0; busy = null;
        snap(); render(0);
      }
    }, { threshold: 0.1 }).observe(sec);
  } else { inView = true; }
  window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(relayout, 120); });
  layout();
  kick();
  /* после подгрузки шрифтов плашки меняют ширину; высота секции задана в CSS, змейке перестраиваться не нужно,
     но если она всё же изменилась — пусть змейка перемерит путь */
  function late(){ relayout(); if(sec.offsetHeight !== lastH){ lastH = sec.offsetHeight; window.dispatchEvent(new Event('resize')); } }
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(late);
  window.addEventListener('load', late);
})();
