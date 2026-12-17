/* «Услуги и цены»: 3 продающие карточки с живыми сценами (17.12.2026).
   1 — компания поднимается на #1 в поиске, метка на карте, прилёт заявки, растущий график.
   2 — курсор KLIQ выравнивает первый экран по направляющим 12px и собирает бренд: цвет, шрифт, акцент.
   3 — импульсы из 4 каналов сходятся в один поток заявок и недельный отчёт.
   Сцены живут только пока блок на экране. Наведение ускоряет сцену и включает отклик.
   При prefers-reduced-motion показываем готовое состояние без движения. */
(function(){
  var sec = document.getElementById('offer');
  if(!sec || !sec.querySelector('.kc-row')) return;
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hoverOK = !!(window.matchMedia && matchMedia('(hover:hover) and (min-width:1024px)').matches);
  var row = sec.querySelector('.kc-row');
  var cards = [].slice.call(sec.querySelectorAll('.kc-c'));

  function cl(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t){ t = cl(t); return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2; }
  function out(t){ t = cl(t); return 1 - Math.pow(1 - t, 3); }
  function lerp(a, b, t){ return a + (b - a)*t; }
  function sp(x){ return { x: x, v: 0, t: x }; }
  function step(s, k, c, dt){
    if(reduce || dt > .2){ s.x = s.t; s.v = 0; return s.x; }
    var n = Math.max(1, Math.ceil(dt*240)), h = dt/n;
    for(var i = 0; i < n; i++){ s.v += (-k*(s.x - s.t) - c*s.v)*h; s.x += s.v*h; }
    return s.x;
  }
  function f(n){ return n.toFixed(2); }
  function $(r, q){ return r.querySelector(q); }
  function $$(r, q){ return [].slice.call(r.querySelectorAll(q)); }

  /* ---------- сцена 1 ---------- */
  function scene1(c){
    var st = $(c, '.kc-st'), qs = $(st, '.s1-qs'), rows = $$(st, '.s1-r'), me = $(st, '.s1-me');
    var rks = rows.map(function(r){ return $(r, '.rk'); });
    var rings = $$(st, '.s1-ring'), pin = $(st, '.s1-pin'), bub = $(st, '.s1-bub');
    var ln = $(st, '.s1-ln'), ar = $(st, '.s1-ar'), dt = $(st, '.s1-dt'), toast = $(st, '.s1-toast');
    var Q = 'ремонт квартир рядом', L = 8.4, LEN = ln.getTotalLength();
    ln.style.strokeDasharray = LEN.toFixed(1);
    var ys = rows.map(function(r, i){ return sp(42 + i*48); });
    var pop = sp(1), pinY = sp(0), bs = sp(0), ty = sp(-44), hl = sp(0);
    var lastTxt = '', lastRank = '';
    return { L: L, demo: 6.2, frame: function(t, d, now, hov){
      var r = cl((t - (L - .55))/.45);           /* сброс в конце цикла */
      var n = t > L - .6 ? Q.length : Math.round(lerp(6, Q.length, cl(t/1.1)));
      var txt = Q.slice(0, n);
      if(txt !== lastTxt){ qs.textContent = txt; lastTxt = txt; }
      var up = t >= 2.0 && t < L - .6;
      var order = up ? [1, 2, 0] : [0, 1, 2];     /* слот для каждой строки */
      rows.forEach(function(el, i){
        ys[i].t = 42 + order[i]*48;
        var y = step(ys[i], 170, 19, d);
        var o = 1;
        var s = i === 2 ? step(pop, 260, 14, d) : 1;
        el.style.transform = 'translate3d(0,' + f(y + (1 - o)*8) + 'px,0) scale(' + f(s) + ')';
        el.style.opacity = f(o);
        el.style.zIndex = i === 2 ? 3 : 1;
      });
      pop.t = (t > 2.0 && t < 2.5) ? 1.06 : 1;
      hl.t = up ? (hov ? 1.25 : 1) : 0;
      var h = step(hl, 120, 16, d);
      me.style.boxShadow = '0 0 0 ' + f(1.2*cl(h)) + 'px rgba(255,91,2,' + f(.85*cl(h)) + '),0 ' + f(10*h) + 'px ' + f(22*h) + 'px -10px rgba(255,91,2,' + f(.5*cl(h)) + ')';
      var rank = up ? 'top' : 'low';
      if(rank !== lastRank){
        lastRank = rank;
        rks[2].textContent = up ? '#1 ↑' : '#3'; rks[2].classList.toggle('top', up);
        rks[0].textContent = up ? '#2' : '#1'; rks[1].textContent = up ? '#3' : '#2';
      }
      /* карта: пульс метки, пин падает, «5,0 ★» */
      rings.forEach(function(g, i){
        var p = (now*.6 + i*.5) % 1;
        g.style.transform = 'scale(' + f(.5 + p*1.9) + ')';
        g.style.opacity = f((1 - p)*.75*cl((t - 2.2)/.3)*(1 - r));
      });
      pinY.t = t > 2.2 ? 0 : -18;
      var py = step(pinY, 220, 13, d);
      pin.style.transform = 'translate3d(0,' + f(py) + 'px,0)';
      pin.style.opacity = f(cl((t - 2.1)/.15)*(1 - r));
      bs.t = (t > 2.55 && r < .2) ? (hov ? 1.12 : 1) : 0;
      var b = step(bs, 240, 15, d);
      bub.style.transform = 'scale(' + f(Math.max(0, b)) + ')';
      bub.style.opacity = f(cl(b*1.4));
      /* график обращений дорисовывается */
      var p = ease((t - 2.7)/3.6)*(1 - r);
      ln.style.strokeDashoffset = f(LEN*(1 - p));
      ar.style.opacity = f(p);
      var pt = ln.getPointAtLength(Math.max(.01, LEN*p));
      dt.setAttribute('cx', f(pt.x)); dt.setAttribute('cy', f(pt.y));
      dt.style.opacity = f(cl(p*6));
      /* уведомление о заявке */
      ty.t = (t > 3.3 && t < 5.7) ? 8 : -44;
      var y = step(ty, 200, 17, d);
      toast.style.transform = 'translate3d(0,' + f(y) + 'px,0)';
      toast.style.opacity = f(cl((y + 44)/40));
    }};
  }

  /* ---------- сцена 2 ---------- */
  function scene2(c){
    var st = $(c, '.kc-st'), ab = $(st, '.s2-ab'), h = $(st, '.s2-h'), t0 = $(h, '.s2-t0'), t1 = $(h, '.s2-t1');
    var img = $(st, '.s2-img'), btn = $(st, '.s2-btn'), bs = $(btn, 's');
    var sq2 = $(img, '.sq2'), ci2 = $(img, '.ci2'), bg2 = $(img, '.bg2');
    var sw = $$(st, '.s2-sw'), aa = $(st, '.s2-aa'), dash = $$(st, '.s2-dash');
    var gv = $(st, '.s2-gv'), gh = $(st, '.s2-gh'), lb = $$(st, '.s2-lb'), done = $(st, '.s2-done');
    var cur = $(st, '.s2-cur'), rip = $(st, '.s2-rip');
    var L = 8.6;
    /* расставляем направляющие: левый отступ 12px и зазор 12px между заголовком и картинкой */
    gv.style.cssText = 'left:12px;top:24px;height:164px';
    gh.style.cssText = 'left:0;top:178px;width:12px';
    lb[0].style.cssText = 'left:16px;top:171px';
    lb[1].style.cssText = 'left:150px;top:96px';
    dash[0].style.cssText = 'left:8px;top:52px;width:154px;height:40px';
    dash[1].style.cssText = 'left:170px;top:48px;width:98px;height:112px';
    dash[2].style.cssText = 'left:8px;top:130px;width:96px;height:30px';
    /* ключевые точки курсора (координаты сцены) */
    var K = [[0,330,214],[.3,330,214],[.9,134,86],[1.6,112,76],[1.85,112,76],[2.35,290,104],[2.95,276,116],[3.15,276,116],[3.6,28,30],[3.95,28,30],[4.4,28,137],[4.7,28,137],[5.1,28,60],[5.45,28,60],[5.9,96,154],[6.4,96,154],[7.2,312,196],[8.6,330,214]];
    var CL = [[.92,134,86],[3.6,28,30],[4.4,28,137],[5.1,28,60],[5.9,96,154]];
    var cx = sp(330), cy = sp(214), cs = sp(1), dn = sp(0), lift = sp(0), gs = sp(0);
    function at(t){
      for(var i = 1; i < K.length; i++) if(t <= K[i][0]){
        var a = K[i-1], b = K[i], k = ease((t - a[0])/((b[0] - a[0]) || 1));
        return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
      }
      return [K[K.length-1][1], K[K.length-1][2]];
    }
    return { L: L, demo: 6.5, frame: function(t, d, now, hov){
      var r = ease((t - 7.5)/.9);                /* сцена разбирается обратно и собирается снова */
      var hA = ease((t - .95)/.6)*(1 - r), iA = ease((t - 2.35)/.6)*(1 - r);
      var oC = cl((t - 3.6)/.25)*(1 - r), fC = cl((t - 4.4)/.3)*(1 - r), bC = cl((t - 5.1)/.25)*(1 - r);
      h.style.transform = 'translate3d(' + f(22*(1 - hA)) + 'px,' + f(10*(1 - hA)) + 'px,0)';
      img.style.transform = 'translate3d(' + f(14*(1 - iA)) + 'px,' + f(-12*(1 - iA)) + 'px,0)';
      btn.style.transform = 'translate3d(' + f(-6*(1 - hA)) + 'px,' + f(8*(1 - hA)) + 'px,0)';
      $$(st, '.s2-p').forEach(function(p){ p.style.transform = 'translate3d(' + f(10*(1 - hA)) + 'px,' + f(6*(1 - hA)) + 'px,0)'; });
      dash[0].style.opacity = f(.9*(1 - hA)); dash[2].style.opacity = f(.9*(1 - hA)); dash[1].style.opacity = f(.9*(1 - iA));
      gs.t = hov ? 1 : 0; var g = step(gs, 120, 18, d);
      var g1 = Math.max(cl((t - 1.55)/.2)*cl((7.3 - t)/.3), g*hA);
      var g2 = Math.max(cl((t - 2.9)/.2)*cl((7.3 - t)/.3), g*iA);
      gv.style.opacity = f(g1); gh.style.opacity = f(g1); lb[0].style.opacity = f(g1); lb[1].style.opacity = f(g2);
      lb[0].style.transform = 'scale(' + f(.7 + .3*out(g1)) + ')'; lb[1].style.transform = 'scale(' + f(.7 + .3*out(g2)) + ')';
      bs.style.opacity = f(oC); ci2.style.opacity = f(oC);
      t0.style.opacity = f(1 - fC); t0.style.transform = 'translate3d(0,' + f(-4*fC) + 'px,0)';
      t1.style.opacity = f(fC); t1.style.transform = 'translate3d(0,' + f(5*(1 - fC)) + 'px,0) scale(' + f(.96 + .04*fC) + ')';
      sq2.style.opacity = f(bC); bg2.style.opacity = f(bC);
      t1.style.setProperty('--c2', bC > .5 ? '#0B3EE9' : '#0C0D0F');
      sw[0].classList.toggle('on', oC > .5 && bC < .5); sw[1].classList.toggle('on', bC > .5); aa.classList.toggle('on', fC > .5 && oC > .5 && bC < .5);
      dn.t = (t > 5.95 && t < 7.4) ? 1 : 0;
      var dv = step(dn, 230, 15, d);
      done.style.opacity = f(cl(dv)); done.style.transform = 'translate3d(0,' + f(-8*(1 - dv)) + 'px,0) scale(' + f(.8 + .2*dv) + ')';
      lift.t = dn.t; var lv = step(lift, 120, 16, d);
      ab.style.transform = 'translate3d(0,' + f(-2*lv) + 'px,0) scale(' + f(1 + .015*lv) + ')';
      ab.style.boxShadow = '0 0 0 1px rgba(12,13,15,.06),0 ' + f(8 + 10*lv) + 'px ' + f(20 + 16*lv) + 'px -10px rgba(12,13,15,' + f(.3 + .1*lv) + ')';
      /* курсор: ход по ключевым точкам + пружина, нажатие и круг клика */
      var p = at(t); cx.t = p[0]; cy.t = p[1];
      var x = step(cx, 160, 20, d), y = step(cy, 160, 20, d);
      var press = 0, rp = -1, rx = 0, ry = 0;
      CL.forEach(function(k){ var q = t - k[0]; if(q > -.05 && q < .18) press = 1; if(q >= 0 && q < .55){ rp = q/.55; rx = k[1]; ry = k[2]; } });
      if(t > 0.95 && t < 1.6 || t > 2.4 && t < 2.95) press = 1;          /* перетаскивание */
      cs.t = press ? .84 : 1; var s = step(cs, 400, 22, d);
      cur.style.transform = 'translate3d(' + f(x) + 'px,' + f(y) + 'px,0) scale(' + f(s) + ')';
      cur.style.opacity = f(1 - cl((t - 7.9)/.4) + cl((t - 8.3)/.3));
      if(rp >= 0){ rip.style.opacity = f((1 - rp)*.9); rip.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0) scale(' + f(.4 + 1.3*out(rp)) + ')'; }
      else rip.style.opacity = 0;
    }};
  }

  /* ---------- сцена 3 ---------- */
  function scene3(c){
    var st = $(c, '.kc-st'), pl = $(st, '.s3-pl'), pt = $(st, '.s3-pt'), nodes = $$(st, '.s3-n');
    var hub = $(st, '.s3-hub'), cnt = $(st, '.s3-cnt b'), plus = $(st, '.s3-cnt em');
    var days = $$(st, '.s3-d'), bars = days.map(function(dd){ return $(dd, 'i b'); });
    var wk = $(st, '.s3-st .w'), ok = $(st, '.s3-st .ok');
    var NS = 'http://www.w3.org/2000/svg', HX = 178, HY = 105, L = 8.4;
    var H = [.46, .62, .52, .8, .7, .56, .9];
    var paths = [33, 81, 129, 177].map(function(y){
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', 'M114 ' + y + ' C146 ' + y + ' 146 ' + HY + ' ' + HX + ' ' + HY);
      p.setAttribute('stroke-opacity', '.4');
      pl.appendChild(p);
      return { el: p, len: p.getTotalLength() };
    });
    var pool = [];
    for(var i = 0; i < 12; i++){
      var g = document.createElementNS(NS, 'g');
      g.innerHTML = '<circle r="8" fill="#fff" fill-opacity=".22"/><circle r="3.4" fill="#fff"/>';
      g.style.opacity = 0; pt.appendChild(g);
      pool.push({ el: g, on: false, k: 0, b: 0 });
    }
    var seq = [0, 2, 1, 3, 2, 0, 3, 1], si = 0, next = 0, count = 0, lastCount = -1, lastT = 0;
    var bs = bars.map(function(){ return sp(0); }), hs = sp(1), pv = sp(0), nf = [0, 0, 0, 0], okS = sp(0), glow = sp(0);
    function setCount(n){ if(n !== lastCount){ cnt.textContent = n; lastCount = n; } }
    return { L: L, demo: 7.5, frame: function(t, d, now, hov, wrap){
      if(t < lastT){ count = 0; pool.forEach(function(p){ p.on = false; p.el.style.opacity = 0; }); next = now; }
      lastT = t;
      var live = t < L - .7;
      if(reduce){ count = 12; }
      else if(live && now >= next){
        var free = pool.filter(function(p){ return !p.on; })[0];
        if(free){ free.on = true; free.k = seq[si++ % seq.length]; free.b = now; nf[free.k] = 1; }
        next = now + (hov ? .26 : .5);
      }
      glow.t = hov ? 1 : 0; var gl = step(glow, 120, 16, d);
      paths.forEach(function(p){ p.el.setAttribute('stroke-opacity', f(.35 + .35*gl)); });
      pool.forEach(function(p){
        if(!p.on) return;
        var q = (now - p.b)/(hov ? .85 : 1.15);
        if(q >= 1){ p.on = false; p.el.style.opacity = 0; count++; pv.v -= 9; hs.v += 1.6; return; }
        var path = paths[p.k], e = ease(q), pos = path.el.getPointAtLength(path.len*e);
        p.el.setAttribute('transform', 'translate(' + f(pos.x) + ' ' + f(pos.y) + ')');
        p.el.style.opacity = f(cl(q*6)*cl((1 - q)*8));
      });
      setCount(count);
      nodes.forEach(function(n, i){
        nf[i] = Math.max(0, nf[i] - d*2.6);
        $(n, 's').style.opacity = f(nf[i]*.9);
        n.style.transform = 'translate3d(' + f(2*nf[i]) + 'px,0,0)';
      });
      hs.t = hov ? 1.03 : 1; var hz = step(hs, 260, 16, d);
      hub.style.transform = 'scale(' + f(hz) + ')';
      pv.t = 0; var pp = step(pv, 200, 14, d);
      plus.style.opacity = f(cl(-pp/3)); plus.style.transform = 'translate3d(0,' + f(pp*.6) + 'px,0)';
      cnt.style.transform = 'scale(' + f(1 + cl(-pp/9)*.08) + ')';
      var D = (L - .9)/7, cur = Math.min(6, Math.floor(t/D));
      bars.forEach(function(b, i){
        bs[i].t = live ? H[i]*out((t - i*D)/(D*.85)) : 0;
        var v = step(bs[i], 140, 15, d);
        b.style.transform = 'scaleY(' + f(Math.max(0, v)) + ')';
        days[i].classList.toggle('now', live && i === cur && t < 7*D);
      });
      okS.t = (t > 7*D - .1 && live) || reduce ? 1 : 0;
      var o = step(okS, 180, 18, d);
      wk.style.opacity = f(1 - o); wk.style.transform = 'translate3d(0,' + f(-14*o) + 'px,0)';
      ok.style.opacity = f(o); ok.style.transform = 'translate3d(0,' + f(14*(1 - o)) + 'px,0)';
    }};
  }

  var makers = { '1': scene1, '2': scene2, '3': scene3 };
  var S = cards.map(function(c){
    var m = makers[c.getAttribute('data-s')];
    var o = { c: c, sc: $(c, '.kc-sc'), st: $(c, '.kc-st'), m: m ? m(c) : null, t: 0, sp: sp(1), hov: false,
      rx: sp(0), ry: sp(0), ly: sp(0), en: sp(reduce ? 1 : 0), dx: 0 };
    return o;
  });

  function fit(){
    S.forEach(function(o){
      var W = parseFloat(o.st.style.width), H = parseFloat(o.st.style.height);
      var cw = o.sc.clientWidth, ch = o.sc.clientHeight;
      if(!cw || !ch) return;
      var s = Math.min(cw/W, ch/H);
      o.st.style.transform = 'translate(' + f(-W*s/2) + 'px,' + f(-H*s/2) + 'px) scale(' + s.toFixed(4) + ')';
      o.dx = (row.offsetWidth/2) - (o.c.offsetLeft + o.c.offsetWidth/2);
    });
  }

  /* наклон и отклик на наведение */
  S.forEach(function(o){
    o.c.addEventListener('pointerenter', function(){ o.hov = true; o.c.classList.add('kc-hov'); go(); });
    o.c.addEventListener('pointerleave', function(){ o.hov = false; o.c.classList.remove('kc-hov'); o.rx.t = 0; o.ry.t = 0; go(); });
    o.c.addEventListener('pointermove', function(e){
      var r = o.c.getBoundingClientRect(), x = (e.clientX - r.left)/r.width, y = (e.clientY - r.top)/r.height;
      o.c.style.setProperty('--mx', (x*100).toFixed(1) + '%'); o.c.style.setProperty('--my', (y*100).toFixed(1) + '%');
      if(hoverOK && !reduce){ o.rx.t = (.5 - y)*5; o.ry.t = (x - .5)*6; }
      go();
    });
  });

  var visible = false, entered = reduce, raf = 0, last = 0;
  function tick(now){
    raf = 0;
    var ts = now/1000, d = last ? Math.min(.05, ts - last) : 0;
    last = ts;
    var moving = false;
    S.forEach(function(o, i){
      if(o.m){
        if(reduce){ o.t = o.m.demo; o.m.frame(o.t, 1, ts, false); }
        else if(visible){
          o.sp.t = o.hov ? 1.6 : 1;
          var sp_ = step(o.sp, 60, 14, d);
          o.t += d*sp_;
          if(o.t >= o.m.L) o.t -= o.m.L;
          o.m.frame(o.t, d, ts, o.hov);
        }
      }
      /* вход: карточки раздаются из одной стопки в центре */
      if(entered && !reduce){
        var due = ts - enterAt - i*.09;
        o.en.t = due > 0 ? 1 : 0;
      }
      var e = step(o.en, 120, 15, d);
      o.ly.t = o.hov && hoverOK ? -6 : 0;
      var rx = step(o.rx, 150, 16, d), ry = step(o.ry, 150, 16, d), ly = step(o.ly, 170, 17, d);
      var k = 1 - e;
      o.c.style.transform = 'translate3d(' + f(o.dx*k) + 'px,' + f(ly + 26*k) + 'px,0) scale(' + f(1 - .1*k) + ') rotateX(' + f(rx) + 'deg) rotateY(' + f(ry) + 'deg)';
      o.c.style.opacity = f(cl(e*1.6));
      o.c.style.zIndex = k > .02 ? (3 - Math.abs(i - 1)) : (o.hov ? 4 : 1);
      if(Math.abs(o.en.x - o.en.t) > .001 || Math.abs(o.rx.x - o.rx.t) > .01 || Math.abs(o.ry.x - o.ry.t) > .01 || Math.abs(o.ly.x - o.ly.t) > .05) moving = true;
    });
    if((visible && !reduce) || moving) raf = requestAnimationFrame(tick);
    else last = 0;
  }
  function go(){ if(!raf) raf = requestAnimationFrame(tick); }
  var enterAt = 0;
  sec.classList.remove('kc-pre');
  S.forEach(function(o){ o.c.style.opacity = reduce ? 1 : 0; });

  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){
      es.forEach(function(e){
        visible = e.isIntersecting;
        if(visible && e.intersectionRatio > .3 && !entered){ entered = true; enterAt = performance.now()/1000; }
        if(visible) go();
      });
    }, { threshold: [0, .3, .6] }).observe(sec);
  } else { visible = true; entered = true; go(); }

  fit();
  var rt;
  window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ fit(); go(); }, 120); });
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ fit(); go(); });
  window.addEventListener('load', function(){ fit(); go(); });
  go();

  /* превью-переключатели — в один ряд внизу справа */
  var dock = document.createElement('div');
  dock.className = 'pdock';
  ['.flowswitch', '.pswitch'].forEach(function(s){ var e = document.querySelector(s); if(e) dock.appendChild(e); });
  if(dock.children.length) document.body.appendChild(dock);
  dock.addEventListener('click', function(e){
    if(e.target.closest('button')) setTimeout(function(){ if(window.KliqLenta) KliqLenta.rebuild(); }, 400);
  });
})();
