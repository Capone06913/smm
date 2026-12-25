/* Блок «Знакомые проблемы»: ядро (прогресс прокрутки, цикл кадров, переключатель) и варианты 1 и 3.
   Варианты 2, 4, 5 лежат в p2.js, p4.js, p5.js и регистрируются в KP.v. */
(function(){
  var K = window.KP = { v: {} };
  K.reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  K.clamp = function(v){ return v < 0 ? 0 : v > 1 ? 1 : v; };
  K.ease = function(t){ return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2; };
  K.out = function(t){ return 1 - Math.pow(1 - t, 3); };
  K.back = function(t){ var c = 1.9; return 1 + (c + 1)*Math.pow(t - 1, 3) + c*Math.pow(t - 1, 2); };
  K.smooth = function(t){ return t*t*(3 - 2*t); };
  K.lerp = function(a, b, t){ return a + (b - a)*t; };
  K.mobile = function(){ return window.innerWidth < 1024; };
  K.rnd = function(a, b){ return a + Math.random()*(b - a); };
  K.f = function(n){ return n.toFixed(2); };
  K.sp = function(x){ return { x: x, v: 0, t: x }; };
  K.step = function(s, k, c, dt){
    if(K.reduce || dt > .2){ s.x = s.t; s.v = 0; return s.x; }
    var n = Math.max(1, Math.ceil(dt*240)), h = dt/n;
    for(var i = 0; i < n; i++){ s.v += (-k*(s.x - s.t) - c*s.v)*h; s.x += s.v*h; }
    return s.x;
  };
  K.odo = function(box, digits){
    var cols = [];
    box.textContent = '';
    for(var c = 0; c < digits; c++){
      var d = document.createElement('span'); d.className = 'od';
      var col = document.createElement('span'); col.className = 'oc';
      for(var n = 0; n < 10; n++){ var s = document.createElement('span'); s.textContent = n; col.appendChild(s); }
      d.appendChild(col); box.appendChild(d); cols.push(col);
    }
    var val = -1;
    return function(v){
      v = Math.max(0, Math.round(v));
      if(v === val) return;
      val = v;
      var str = String(v), lead = digits - str.length;
      for(var c = 0; c < digits; c++){
        var ch = c < lead ? 0 : +str[c - lead];
        cols[c].style.transform = 'translateY(' + (-ch*10) + '%)';
        cols[c].parentNode.classList.toggle('hid', c < lead && c < digits - 1);
      }
    };
  };

  var clamp = K.clamp, ease = K.ease, smooth = K.smooth, lerp = K.lerp;

  /* ---------- 1. Клик — и решено ----------
     Прокрутка задаёт только, сколько строк должно быть решено. Курсор летит к строке по дуге
     (ход по дуге — пружина), и всё, что происходит со строкой, начинается в момент нажатия
     и в той же точке: рамка выделения, кольца, вспышка, зачёркивание, переворот, блик.
     При прокрутке назад курсор так же кликает по решению и возвращает проблему. */
  K.v['1'] = function(el, sec){
    var rows = el.querySelectorAll('.flip'), fin = el.querySelectorAll('.flip-in');
    var ph = el.querySelectorAll('.p1-ph'), sols = el.querySelectorAll('.sol');
    var cur = el.querySelector('.kcur'), rings = el.querySelectorAll('.kring'), burst = el.querySelector('.kburst');
    var dots = el.querySelectorAll('.p1-dots i'), end = el.querySelector('.p1-end'), btn = end.querySelector('.btn');
    var sb = el.querySelector('.p1-sel');
    if(!sb){ sb = document.createElement('i'); sb.className = 'p1-sel'; sb.setAttribute('aria-hidden', 'true'); sb.innerHTML = '<b></b><b></b><b></b><b></b>'; el.insertBefore(sb, cur); }
    var N = rows.length, TH = [.1, .36, .62], END = .84;
    var A = [], B = [], AR = [], BR = [], home = {x: 0, y: 0}, cta = {x: 0, y: 0};
    var pos = {x: 0, y: 0}, fl = null, u = K.sp(1), cs = K.sp(1), cr = K.sp(0), ce = K.sp(0), tilt = K.sp(0);
    var bx = K.sp(0), by = K.sp(0), bw = K.sp(0), bh = K.sp(0), bo = K.sp(0), bk = K.sp(1), selRow = -1, selFace = 'a';
    var ang = [], bump = [], sel = [], st = [], on = [], flipAt = [];
    for(var i = 0; i < N; i++){ ang.push(K.sp(0)); bump.push(K.sp(0)); sel.push(K.sp(0)); st.push(K.sp(0)); on.push(false); flipAt.push(-1); }
    var T = 0, want = 0, busy = null, hit = -9, at = {x: 0, y: 0}, rest = null, placed = false, fresh = true;
    var mod = { layout: layout, frame: frame, live: false, enter: function(){ fresh = true; } };

    function box(r, o){ return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; }
    function layout(){
      var keep = [], i;
      for(i = 0; i < N; i++){
        keep.push([rows[i].style.transform, fin[i].style.transform]);
        rows[i].style.transform = 'none'; fin[i].style.transform = 'none';
      }
      var ke = end.style.transform; end.style.transform = 'none';
      var o = el.getBoundingClientRect(), m = K.mobile(), rg = document.createRange();
      A = []; B = []; AR = []; BR = [];
      for(i = 0; i < N; i++){
        rg.selectNodeContents(ph[i]);
        var a = box(rg.getBoundingClientRect(), o), b = box(sols[i].getBoundingClientRect(), o);
        A.push({ x: a.x + a.w*(m ? .72 : .8), y: a.y + a.h*.56 });
        B.push({ x: b.x + b.w*(m ? .74 : .8), y: b.y + b.h*.56 });
        AR.push(a); BR.push(b);
      }
      var e = box(btn.getBoundingClientRect(), o);
      cta = { x: e.x + e.w*.7, y: e.y + e.h*.6 };
      home = m ? { x: el.clientWidth*.8, y: el.clientHeight*.95 } : { x: el.clientWidth*.9, y: el.clientHeight*.92 };
      for(i = 0; i < N; i++){ rows[i].style.transform = keep[i][0]; fin[i].style.transform = keep[i][1]; }
      end.style.transform = ke;
      if(!placed){ pos.x = home.x; pos.y = home.y; placed = true; }
      if(rest) rest = restOf(count() - 1);
      if(selRow >= 0) frameTo(selRow, true, selFace);
    }
    function count(){ var n = 0; while(n < N && on[n]) n++; return n; }
    function restOf(j){ return j < 0 ? null : { x: B[j].x + 26, y: B[j].y + 34 }; }
    function needed(j){ return on[j] ? j >= want : j < want; }
    function idle(p, n){ return (p >= END && n === N) ? cta : (n ? (rest || restOf(n - 1)) : home); }
    function visible(){ var r = sec.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }

    /* полёт по квадратичной дуге: контрольная точка поднята над серединой пути */
    function flyTo(p){
      if(fl && Math.abs(fl.to.x - p.x) + Math.abs(fl.to.y - p.y) < 1){ fl.to = p; return; }
      var dx = p.x - pos.x, dy = p.y - pos.y, d = Math.hypot(dx, dy);
      if(d < 1){ fl = { a: {x: p.x, y: p.y}, c: {x: p.x, y: p.y}, to: p }; u.x = u.t = 1; u.v = 0; return; }
      var nx = -dy/d, ny = dx/d;
      if(ny > 0){ nx = -nx; ny = -ny; }
      var lift = Math.min(150, 24 + d*.3);
      fl = { a: {x: pos.x, y: pos.y}, c: {x: (pos.x + p.x)/2 + nx*lift, y: (pos.y + p.y)/2 + ny*lift}, to: p };
      u.x = 0; u.v = 0; u.t = 1;
    }
    function along(t){
      var s = 1 - t;
      return { x: s*s*fl.a.x + 2*s*t*fl.c.x + t*t*fl.to.x, y: s*s*fl.a.y + 2*s*t*fl.c.y + t*t*fl.to.y };
    }
    /* рамка выделения с маркерами — появляется на строке, по которой кликнули */
    function frameTo(j, quiet, face){
      selRow = j; selFace = face || (ang[j].x > 90 ? 'b' : 'a');
      fit(false);
      bx.x = bx.t; by.x = by.t; bw.x = bw.t; bh.x = bh.t; bx.v = by.v = bw.v = bh.v = 0;
      if(!quiet){ bo.x = Math.min(bo.x, .35); bk.x = K.mobile() ? 1.02 : 1.08; bk.v = 0; }
      bo.t = 1;
    }
    /* после переворота рамка пружиной подстраивается под новую плашку */
    function fit(){
      var r = selFace === 'b' ? BR[selRow] : AR[selRow], pd = K.mobile() ? 3 : 12;
      bx.t = r.x - pd; by.t = r.y - pd; bw.t = r.w + pd*2; bh.t = r.h + pd*2;
    }

    function snap(p){
      for(var i = 0; i < N; i++){
        on[i] = i < want; flipAt[i] = -1;
        ang[i].x = ang[i].t = on[i] ? 180 : 0; ang[i].v = 0;
        bump[i].x = bump[i].v = 0; sel[i].x = sel[i].t = sel[i].v = 0; st[i].x = st[i].t = st[i].v = 0;
      }
      busy = null; hit = -9;
      var n = count(); rest = restOf(n - 1);
      var c = idle(p, n);
      pos.x = c.x; pos.y = c.y; fl = null; u.x = u.t = 1; u.v = 0;
      cs.x = cs.t = 1; cr.x = cr.t = 0; cs.v = cr.v = 0; tilt.x = tilt.t = tilt.v = 0;
      ce.x = ce.t = (p >= END && n === N) ? 1 : 0; ce.v = 0;
      if(n){ frameTo(n - 1, true); bo.x = bo.t = 1; } else { bo.x = bo.t = 0; selRow = -1; }
      bo.v = 0; bk.x = bk.t = 1; bk.v = 0;
    }
    function fire(j){
      on[j] = !on[j];
      if(on[j]){
        st[j].t = 1; flipAt[j] = T + .11;
        var s = sols[j]; s.classList.remove('gl'); void s.offsetWidth; s.classList.add('gl');
      } else { st[j].x = st[j].t = 0; st[j].v = 0; ang[j].t = 0; flipAt[j] = -1; }
      bump[j].v += 210;
      hit = T; at = { x: pos.x, y: pos.y };
      frameTo(j, false, on[j] ? 'a' : 'b');
    }

    function frame(p, t, dt){
      if(!A.length) return;
      dt = Math.min(dt || 1/60, .05);
      T += dt;
      var w = 0, i;
      for(i = 0; i < N; i++) if(p >= TH[i] - (i < want ? .03 : 0)) w = i + 1;
      want = w;

      if(fresh || K.reduce || !visible()){ fresh = false; snap(p); render(p, 0); mod.live = false; return; }

      var n = count();
      if(busy && busy.press < 0 && !needed(busy.j)) busy = null;
      if(!busy && n !== want) busy = { j: want > n ? n : n - 1, t0: T, press: -1, fired: false };

      var tg, k = 150;
      if(busy){
        var j = busy.j;
        tg = on[j] ? B[j] : A[j];
        if(Math.abs(want - n) > 1) k = 260;
      } else tg = idle(p, n);
      flyTo(tg);
      var ox = pos.x;
      K.step(u, k, 1.45*Math.sqrt(k), dt);
      var q = along(u.x); pos.x = q.x; pos.y = q.y;

      if(busy && busy.press < 0){
        var d = Math.hypot(pos.x - tg.x, pos.y - tg.y);
        if((d < 5 && Math.abs(u.v) < .9) || T - busy.t0 > 1.3) busy.press = T;
      }
      if(busy && busy.press >= 0){
        var pt = T - busy.press;
        if(!busy.fired){ cs.t = .74; cr.t = -12; }
        if(pt >= .085 && !busy.fired){ busy.fired = true; fire(busy.j); cs.t = 1; cr.t = 0; }
        if(pt >= .27){ rest = restOf(on[busy.j] ? busy.j : busy.j - 1); busy = null; }
      }
      for(i = 0; i < N; i++){
        if(flipAt[i] >= 0 && T >= flipAt[i]){ ang[i].t = 180; flipAt[i] = -1; }
        if(on[i] && ang[i].x > 150 && st[i].t){ st[i].x = st[i].t = 0; st[i].v = 0; }
      }

      var pressing = busy && busy.press >= 0 && !busy.fired;
      K.step(cs, pressing ? 900 : 380, pressing ? 44 : 15, dt);
      K.step(cr, pressing ? 900 : 380, pressing ? 44 : 15, dt);
      tilt.t = Math.max(-14, Math.min(14, (pos.x - ox)/dt*.012));
      K.step(tilt, 220, 26, dt);

      n = count();
      for(i = 0; i < N; i++){
        sel[i].t = (busy && busy.j === i && !on[i] && !busy.fired && Math.hypot(pos.x - A[i].x, pos.y - A[i].y) < 160) ? 1 : 0;
      }
      if(!n && !busy){ bo.t = 0; if(bo.x < .02) selRow = -1; }
      if(selRow >= 0){ var fc = ang[selRow].x > 90 ? 'b' : 'a'; if(fc !== selFace){ selFace = fc; fit(); } }
      ce.t = (p >= END && n === N && !busy) ? 1 : 0;
      render(p, dt);

      var moving = Math.abs(u.v) > .01 || Math.abs(u.x - 1) > .002 || Math.abs(cs.v) + Math.abs(ce.v) + Math.abs(tilt.v) > .3 ||
        Math.abs(ce.x - ce.t) > .002 || Math.abs(bo.x - bo.t) > .004 || Math.abs(bx.v) + Math.abs(by.v) + Math.abs(bw.v) + Math.abs(bh.v) + Math.abs(bk.v) > .3;
      for(i = 0; i < N && !moving; i++){
        moving = flipAt[i] >= 0 || Math.abs(ang[i].v) + Math.abs(bump[i].v) + Math.abs(st[i].v) > .3 ||
          Math.abs(ang[i].x - ang[i].t) > .05 || Math.abs(sel[i].x - sel[i].t) > .002 || Math.abs(st[i].x - st[i].t) > .002;
      }
      mod.live = !!busy || moving || T - hit < .75 || n !== want;
    }

    function render(p, dt){
      for(var i = 0; i < N; i++){
        var a = K.step(ang[i], 160, 16, dt), b = K.step(bump[i], 260, 18, dt), s = K.step(sel[i], 170, 24, dt), k = K.step(st[i], 520, 40, dt);
        rows[i].style.setProperty('--sel', clamp(s).toFixed(3));
        rows[i].style.setProperty('--st', clamp(k).toFixed(3));
        rows[i].style.transform = Math.abs(b) > .05 ? 'translateY(' + b.toFixed(2) + 'px) scale(' + (1 - b*.0015).toFixed(4) + ')' : '';
        fin[i].style.transform = 'translateZ(' + (Math.sin(Math.PI*clamp(a/180))*80).toFixed(1) + 'px) rotateX(' + a.toFixed(2) + 'deg)';
        dots[i].classList.toggle('on', a > 90);
      }
      end.style.setProperty('--end', clamp(K.step(ce, 140, 20, dt)).toFixed(3));

      var o = clamp(K.step(bo, 260, 30, dt)), sk = K.step(bk, 300, 22, dt);
      K.step(bx, 210, 24, dt); K.step(by, 210, 24, dt); K.step(bw, 210, 24, dt); K.step(bh, 210, 24, dt);
      sb.style.opacity = o.toFixed(3);
      sb.style.width = Math.max(0, bw.x).toFixed(1) + 'px'; sb.style.height = Math.max(0, bh.x).toFixed(1) + 'px';
      sb.style.transform = 'translate(' + bx.x.toFixed(1) + 'px,' + by.x.toFixed(1) + 'px) scale(' + sk.toFixed(4) + ')';

      var cw = cur.offsetWidth || 50;
      cur.style.opacity = K.reduce ? 0 : '';
      cur.style.transform = 'translate(' + (pos.x - cw*.05).toFixed(1) + 'px,' + (pos.y - cw*.05).toFixed(1) + 'px) rotate(' + (cr.x + tilt.x).toFixed(1) + 'deg) scale(' + cs.x.toFixed(3) + ')';
      var e = T - hit;
      for(var r = 0; r < 2; r++){
        var q = e/.62 - r*.14;
        if(q >= 0 && q < 1){
          rings[r].style.opacity = (1 - q).toFixed(3);
          rings[r].style.transform = 'translate(' + at.x.toFixed(1) + 'px,' + at.y.toFixed(1) + 'px) scale(' + (.3 + K.out(q)*(r ? 2.6 : 1.8)).toFixed(3) + ')';
        } else rings[r].style.opacity = 0;
      }
      var bq = e/.45;
      if(bq >= 0 && bq < 1){
        burst.style.opacity = (1 - bq).toFixed(3);
        burst.style.transform = 'translate(' + at.x.toFixed(1) + 'px,' + at.y.toFixed(1) + 'px) rotate(' + (bq*30).toFixed(1) + 'deg)';
        burst.style.setProperty('--d', (16 + K.out(bq)*58).toFixed(1) + 'px');
      } else burst.style.opacity = 0;
    }
    return mod;
  };

  /* ---------- 3. Мысли → план ---------- */
  K.v['3'] = function(el){
    var sec = el.closest('section');
    var st = el.querySelectorAll('.p3-s'), head = el.querySelector('.p3-head'), board = el.querySelector('.p3-board');
    var TINT = ['#FFE3D1', '#fff', '#DCE4FD', '#FFE3D1', '#DCE4FD', '#fff'];
    var SC_D = [[.56,.02,-6],[.83,.12,5],[.62,.42,-3],[.95,.56,7],[.08,.72,4],[.40,.88,-7]];
    var SC_M = [[0,.02,-6],[1,.14,5],[.12,.38,-4],[.95,.54,7],[.04,.76,4],[.9,.96,-7]];
    var L = null, hy = 0, last = -1;
    function layout(){
      var W = el.clientWidth, H = el.clientHeight, m = K.mobile(), hh = head.offsetHeight;
      el.style.setProperty('--hh', (hh + 12) + 'px');
      var sw = m ? Math.min(172, W*.46) : Math.max(210, Math.min(290, W*.215)), sh = m ? 104 : Math.round(sw*.6);
      var bx = m ? 0 : W*.48, bw = m ? W : W*.52, by = m ? hh + 12 : 0;
      var top = by + (m ? 50 : 62), gap = m ? 8 : 10, pad = m ? 12 : 18;
      var th = Math.min(m ? 84 : 104, (H - top - pad - gap*5)/6), tw = bw - pad*2;
      el.style.setProperty('--bh', (top + 6*th + 5*gap + pad - by) + 'px');
      hy = m ? 0 : Math.max(0, (top + 6*th + 5*gap + pad - hh)/2);
      L = [];
      for(var i = 0; i < 6; i++){
        var f = m ? SC_M[i] : SC_D[i], sx, sy;
        if(m){ sx = f[0]*(W - sw); sy = hh + 18 + f[1]*(H - hh - 18 - sh); }
        else { sx = f[0]*(W - sw); sy = f[1]*(H - sh); }
        L.push({ sx: sx, sy: sy, r: f[2], sw: sw, sh: sh, tx: bx + pad, ty: top + i*(th + gap), tw: tw, th: th });
        st[i].style.setProperty('--bg', TINT[i]);
      }
      last = -1;
    }
    function frame(p){
      if(!L || p === last) return;
      last = p;
      el.style.setProperty('--x', smooth(clamp((p - .42)/.2)).toFixed(3));
      board.style.setProperty('--b', smooth(clamp((p - .3)/.14)).toFixed(3));
      head.style.setProperty('--bt', smooth(clamp((p - .88)/.1)).toFixed(3));
      head.style.setProperty('--hy', (ease(clamp((p - .62)/.3))*hy).toFixed(1) + 'px');
      sec.setAttribute('data-done', p > .95 ? '1' : '0');
      for(var i = 0; i < 6; i++){
        var it = L[i], s = st[i];
        var k = ease(clamp((p - .04 - i*.055)/.12));
        var lp = ease(clamp((p - .4 - i*.05)/.28));
        var drift = (1 - lp)*(i % 2 ? -1 : 1)*p*50;
        var x = lerp(it.sx, it.tx, lp), y = lerp(it.sy + drift, it.ty, lp);
        s.style.width = lerp(it.sw, it.tw, lp).toFixed(1) + 'px';
        s.style.height = lerp(it.sh, it.th, lp).toFixed(1) + 'px';
        s.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + lerp(it.r, 0, lp).toFixed(2) + 'deg)';
        s.style.setProperty('--k', k.toFixed(3));
        s.style.setProperty('--m', clamp((lp - .25)/.4).toFixed(3));
        s.style.setProperty('--x', smooth(clamp((lp - .45)/.35)).toFixed(3));
        s.style.zIndex = lp > 0 && lp < 1 ? 4 : 2;
      }
    }
    return { layout: layout, frame: frame };
  };

  /* ---------- ядро ---------- */
  K.start = function(){
    var sec = document.getElementById('problems');
    if(!sec) return;
    var stage = sec.querySelector('.pstage');
    var mods = {}, v = '1', mod = null;
    var btns = document.querySelectorAll('.pswitch button');

    function get(n){
      if(!mods[n] && K.v[n]) mods[n] = K.v[n](sec.querySelector('.pv' + n), sec);
      return mods[n];
    }
    function target(){
      if(K.reduce) return 1;
      var r = sec.getBoundingClientRect();
      var hdr = parseFloat(getComputedStyle(stage).top) || 0;
      var run = r.height - stage.getBoundingClientRect().height;
      if(!K.mobile()){
        return run > 1 ? clamp((hdr - r.top) / run) : 0;
      }
      var lead = Math.round(stage.offsetHeight * 0.25);
      return run > 0 ? clamp((hdr + lead - r.top) / (run + lead)) : 0;
    }
    var cur = target(), raf = 0, visible = true, lastT = 0;
    function tick(now){
      raf = 0;
      var dt = lastT ? Math.min(.05, (now - lastT)/1000) : 1/60;
      lastT = now;
      var t = target(), d = t - cur;
      cur = Math.abs(d) < .0006 ? t : cur + d*(1 - Math.pow(.86, dt*60));
      if(mod) mod.frame(cur, now/1000, dt);
      if((visible && mod && mod.live && !K.reduce) || cur !== t) raf = requestAnimationFrame(tick);
      else lastT = 0;
    }
    function kick(){ if(!raf) raf = requestAnimationFrame(tick); }
    K.kick = kick;

    function setV(n){
      if(mod && mod.leave) mod.leave();
      v = n;
      sec.setAttribute('data-v', n);
      btns.forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-v') === n); });
      mod = get(n);
      if(mod){ mod.layout(); if(mod.enter) mod.enter(); mod.frame(cur, performance.now()/1000, 1/60); }
      kick();
    }
    btns.forEach(function(b){
      b.addEventListener('click', function(){
        var n = b.getAttribute('data-v');
        var u = new URL(location.href);
        u.searchParams.set('problems', n);
        history.replaceState(null, '', u);
        setV(n);
        window.dispatchEvent(new Event('resize'));
      });
    });

    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ visible = es[0].isIntersecting; if(visible) kick(); }).observe(sec);
    }
    window.addEventListener('scroll', kick, {passive: true});
    var rt;
    function relayout(){ if(mod){ mod.layout(); mod.frame(cur, performance.now()/1000, 1/60); } kick(); }
    window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(relayout, 120); });

    var q = new URLSearchParams(location.search).get('problems');
    setV(/^[1-5]$/.test(q || '') ? q : '4');
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    window.addEventListener('load', relayout);
  };
})();
