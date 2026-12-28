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

  /* ===== v3 · 17.12.2026: реалистичные сцены ===== */
  function win(t, a, b){ return cl((t - a)/(b - a)); }
  function io(t){ t = cl(t); return t < .5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2)/2; }
  function setTx(el, s){ if(el._tx !== s){ el.style.transform = s; el._tx = s; } }
  function setOp(el, v){ var s = f(cl(v)); if(el._op !== s){ el.style.opacity = s; el._op = s; } }
  function setTxt(el, s){ if(el._tt !== s){ el.textContent = s; el._tt = s; } }

  /* ---------- сцена 1: поиск, карта, заявка ---------- */
  function scene1(c){
    var st = $(c, '.kc-st'), qs = $(st, '.p1-qs'), car = $(st, '.p1-car'), goB = $(st, '.p1-go');
    var tabs = $$(st, '.p1-tabs span'), ind = $(st, '.p1-ind'), sk = $(st, '.p1-sk');
    var rows = $$(st, '.p1-r'), me = $(st, '.p1-me'), ME = rows.indexOf(me);
    var rks = rows.map(function(r){ return $(r, '.p1-rk'); }), top = $(st, '.p1-top');
    var rt = $(st, '.p1-rt2'), rc = $(st, '.p1-rc'), RL = rt.getTotalLength();
    rt.style.strokeDasharray = rc.style.strokeDasharray = RL.toFixed(1);
    var dot = $(st, '.p1-dot'), hal = $(st, '.p1-hal'), pin = $(st, '.p1-pin'), ring = $(st, '.p1-ring'), pop = $(st, '.p1-pop');
    var ln = $(st, '.p1-ln'), LN = ln.getTotalLength(), ar = $(st, '.p1-ar'), pd = $(st, '.p1-pd'), pr = $(st, '.p1-pr'), tip = $(st, '.p1-tip');
    var toast = $(st, '.p1-toast'), one = $(st, '.p1-one');
    ln.style.strokeDasharray = LN.toFixed(1);
    var Q = 'ремонт квартир рядом', L = 8;
    var ys = rows.map(function(r, i){ return sp(78 + i*52); });
    var pS = sp(1), gS = sp(1), tS = sp(0), pnS = sp(0), poS = sp(0), toS = sp(0), oS = sp(0), tx = sp(0), tw = sp(20);
    return { L: L, demo: 7.1, frame: function(t, d, now, hov){
      var F = 1 - win(t, 7.4, 7.9);
      var n = Math.round(Q.length*win(t, .25, 1.5));
      setTxt(qs, Q.slice(0, n));
      setOp(car, t < 1.9 && !reduce ? 1 : 0);
      gS.t = t > 1.55 && t < 1.72 ? .92 : 1;
      setTx(goB, 'scale(' + f(step(gS, 420, 18, d)) + ')');
      goB.style.filter = t > 1.55 && t < 1.8 ? 'brightness(1.06)' : '';
      setOp(sk, t < 1.85 ? win(t, 0, .3) : 1 - win(t, 1.85, 2.1));
      var k = t < 2.7 || t > 7.95 ? 0 : t < 3.25 ? 1 : t < 3.8 ? 2 : 3;
      var slot = ME - k;
      rows.forEach(function(el, i){
        var o = i === ME ? slot : i + (i >= slot ? 1 : 0);
        ys[i].t = 78 + o*52;
        var y = step(ys[i], 190, 17, d);
        var a = win(t, 1.9 + o*.08, 2.2 + o*.08)*F;
        var s = 1;
        if(i === ME){ pS.t = ((t > 2.7 && t < 2.86) || (t > 3.25 && t < 3.41) || (t > 3.8 && t < 3.98)) ? 1.05 : 1; s = step(pS, 300, 15, d); }
        setTx(el, 'translate3d(0,' + f(y + (1 - a)*10) + 'px,0) scale(' + f(s) + ')');
        setOp(el, a);
        el.style.zIndex = i === ME ? 3 : 1;
        setTxt(rks[i], '#' + (o + 1));
      });
      oS.t = k === 3 && t > 3.9 && F > .5 ? 1 : 0;
      var ob = step(oS, 280, 15, d);
      setOp(top, ob); setTx(top, 'scale(' + f(.6 + .4*ob) + ')');
      top.style.setProperty('--sh', f(-30 + 110*win(t, 4.1, 4.7)) + 'px');
      var ai = t > 4.3 && t < 7.6 ? 1 : 0;
      tabs.forEach(function(tb, i){ tb.classList.toggle('on', i === ai); });
      tx.t = tabs[ai].offsetLeft; tw.t = tabs[ai].offsetWidth;
      var X = step(tx, 220, 20, d), W = step(tw, 220, 20, d);
      setTx(ind, 'translate3d(' + f(X) + 'px,0,0) scaleX(' + f(W/20) + ')');
      var rp = io(win(t, 2.3, 4.0));
      rt.style.strokeDashoffset = rc.style.strokeDashoffset = f(RL*(1 - rp));
      setOp(rt, F); setOp(rc, F);
      var q = io(win(t, 2.45, 4.25)), P = rt.getPointAtLength(RL*q);
      dot.setAttribute('transform', 'translate(' + f(P.x) + ' ' + f(P.y) + ')');
      setOp(dot, t > 2.4 && t < 4.35 ? F : 0);
      hal.setAttribute('r', f(6 + 3*Math.sin(now*4)));
      pnS.t = t > 4.25 && F > .3 ? 1 : 0;
      var pn = step(pnS, 320, 13, d);
      setOp(pin, cl(pn*2)*F); setTx(pin, 'translate3d(0,' + f((1 - pn)*-12) + 'px,0) scale(' + f(Math.max(0, pn)) + ')');
      var rr = t > 4.3 ? ((t - 4.3) % 1.5)/1.5 : -1;
      if(rr >= 0 && !reduce){ setOp(ring, (1 - rr)*.9*F); setTx(ring, 'scale(' + f(1 + 2.6*out(rr)) + ')'); } else setOp(ring, 0);
      poS.t = t > 4.55 && F > .3 ? 1 : 0;
      var po = step(poS, 260, 16, d);
      setOp(pop, po*F); setTx(pop, 'translate3d(0,' + f(6*(1 - po)) + 'px,0) scale(' + f(.85 + .15*po) + ')');
      var lp = io(win(t, 4.4, 6.3));
      ln.style.strokeDashoffset = f(LN*(1 - lp));
      ar.style.clipPath = 'inset(0 ' + f(100 - lp*100) + '% 0 0)';
      setOp(ln, F); setOp(ar, F);
      var E = ln.getPointAtLength(Math.max(.1, LN*lp));
      pd.setAttribute('cx', f(E.x)); pd.setAttribute('cy', f(E.y)); pr.setAttribute('cx', f(E.x)); pr.setAttribute('cy', f(E.y));
      setOp(pd, lp > .02 ? F : 0);
      pr.setAttribute('r', f(4 + 4*((now*1.2) % 1))); setOp(pr, lp > .98 && !reduce ? (1 - ((now*1.2) % 1))*F : 0);
      var tp = win(t, 6.2, 6.5)*F;
      setOp(tip, tp); setTx(tip, 'translate3d(0,' + f(4*(1 - tp)) + 'px,0)');
      toS.t = t > 5.0 && F > .3 ? 1 : 0;
      var to = step(toS, 220, 15, d);
      setOp(toast, cl(to*1.4)*F); setTx(toast, 'translate3d(0,' + f(26*(1 - to)) + 'px,0) scale(' + f(.94 + .06*to) + ')');
      tS.t = t > 5.35 && F > .3 ? 1 : 0;
      var ts = step(tS, 380, 12, d);
      setTx(one, 'scale(' + f(Math.max(0, ts)) + ')');
    }};
  }

  /* ---------- сцена 2: редактор сайта и брендбук ---------- */
  function scene2(c){
    var st = $(c, '.kc-st'), cur = $(st, '.p2-cur'), rip = $(st, '.p2-rip');
    var hd = $(st, '.p2-hd'), h1 = $(st, '.p2-h1'), pp = $(st, '.p2-p'), cta = $(st, '.p2-cta'), cov = $(st, '.p2-cov');
    var stt = $(st, '.p2-st'), scs = $$(st, '.p2-sc'), rv = $(st, '.p2-rv');
    var gv = $(st, '.p2-gv'), gh = $(st, '.p2-gh'), gh2 = $(st, '.p2-gh2'), dls = $$(st, '.p2-dl'), sel = $(st, '.p2-sel');
    var bb = $(st, '.p2-bb'), chps = $$(st, '.p2-chp'), ty = $(st, '.p2-ty'), bl = $(st, '.p2-bl'), done = $(st, '.p2-done');
    var sws = $$(st, '.p2-sw'), winE = $(st, '.p2-win'), tools = $(st, '.p2-tools');
    var C = [[255, 91, 2], [11, 62, 233], [22, 37, 107]];
    var swp = sws.map(function(s){ return [winE.offsetLeft + tools.offsetLeft + s.offsetLeft + 9, winE.offsetTop + tools.offsetTop + s.offsetTop + 9]; });
    var W = [[0, 246, 292], [.3, 214, 250], [.95, 154, 61, 1], [1.2, 154, 61], [1.6, 104, 98, 1], [1.85, 104, 98], [2.2, 206, 128, 1], [2.4, 206, 128], [2.75, 99, 182, 1], [2.95, 99, 182],
      [3.3, swp[1][0], swp[1][1], 1], [3.6, swp[1][0], swp[1][1]], [3.95, swp[2][0], swp[2][1], 1], [4.25, swp[2][0], swp[2][1]], [4.6, swp[0][0], swp[0][1], 1], [4.85, swp[0][0], swp[0][1]],
      [5.5, 326, 104], [5.95, 330, 150], [6.35, 154, 240, 1], [6.6, 154, 240], [7.0, 236, 40], [7.35, 246, 292], [9, 246, 292]];
    var SEL = { .95: [54, 48, 200, 26], 1.6: [62, 83, 102, 34], 2.2: [166, 82, 80, 92], 2.75: [63, 172, 72, 20], 6.35: [62, 196, 186, 92] };
    var L = 8.4, hovI = -1, col = [sp(255), sp(91), sp(2)], lastAcc = '';
    sws.forEach(function(s, i){ s.addEventListener('pointerenter', function(){ hovI = i; }); s.addEventListener('pointerleave', function(){ hovI = -1; }); });
    var hx = sp(0), hy = sp(0), hS = sp(0), h1S = sp(0), cS = sp(0), cvS = sp(0), bS = sp(0), dS = sp(0), sS = scs.map(function(){ return sp(0); }), cks = chps.map(function(){ return sp(0); }), cz = sp(1);
    function cursorAt(t){
      for(var i = 0; i < W.length - 1; i++){
        var a = W[i], b = W[i + 1];
        if(t >= a[0] && t < b[0]){
          var u = io((t - a[0])/(b[0] - a[0])), dx = b[1] - a[1], dy = b[2] - a[2], bend = Math.sin(Math.PI*u)*.14;
          return [a[1] + dx*u - dy*bend, a[2] + dy*u + dx*bend];
        }
      }
      return [W[W.length - 1][1], W[W.length - 1][2]];
    }
    function mix(a, w){ return a.map(function(v){ return Math.round(v + (255 - v)*w); }); }
    function rgb(a){ return 'rgb(' + a.join(',') + ')'; }
    return { L: L, demo: 7.3, frame: function(t, d, now, hov){
      var F = 1 - win(t, 7.8, 8.3);
      var p = cursorAt(t), clickT = -1, cx = 0, cy = 0;
      W.forEach(function(w){ if(w[3] && t >= w[0] && t < w[0] + .45){ clickT = (t - w[0])/.45; cx = w[1]; cy = w[2]; } });
      cz.t = clickT >= 0 && clickT < .25 ? .82 : 1;
      var z = step(cz, 500, 20, d);
      setTx(cur, 'translate3d(' + f(p[0]) + 'px,' + f(p[1]) + 'px,0) scale(' + f(z) + ')');
      if(clickT >= 0 && !reduce){ setOp(rip, (1 - clickT)*.9); setTx(rip, 'translate3d(' + f(cx) + 'px,' + f(cy) + 'px,0) scale(' + f(.3 + 1.5*out(clickT)) + ')'); } else setOp(rip, 0);
      setOp(cur, reduce ? 0 : 1);
      /* шапка: тянется за курсором и защёлкивается по направляющим */
      var drag = t > .3 && t < .95 && !reduce;
      if(drag){ hx.x = hx.t = p[0] - 154 + 6; hy.x = hy.t = p[1] - 61 + 8; hx.v = hy.v = 0; }
      else { hx.t = 0; hy.t = 0; }
      var HX = step(hx, 380, 17, d), HY = step(hy, 380, 17, d);
      setOp(hd, (drag ? .65 : t >= .95 ? 1 : 0)*F);
      setTx(hd, 'translate3d(' + f(HX) + 'px,' + f(HY) + 'px,0)');
      hd.style.boxShadow = drag ? '0 10px 24px -6px rgba(12,13,15,.35)' : '';
      var g1 = win(t, .9, 1.0)*(1 - win(t, 1.45, 1.65)), g2 = win(t, 1.75, 1.85)*(1 - win(t, 2.3, 2.5));
      setOp(gv, Math.max(g1, g2)); setOp(gh, g1); setOp(dls[0], g1); setOp(gh2, g2); setOp(dls[1], g2);
      h1S.t = t > 1.6 ? 1 : 0; var a = step(h1S, 200, 18, d);
      setOp(h1, cl(a*1.3)*F); h1.style.clipPath = 'inset(0 ' + f(Math.max(0, 1 - a)*100) + '% 0 0)';
      var ap = win(t, 1.78, 2.05);
      setOp(pp, ap*F); setTx(pp, 'translate3d(0,' + f(5*(1 - ap)) + 'px,0)');
      cvS.t = t > 2.2 ? 1 : 0; var cv = step(cvS, 200, 17, d);
      setOp(cov, cl(cv*2)*F); cov.style.clipPath = 'inset(' + f(Math.max(0, 1 - cv)*100) + '% 0 0 0 round 9px)';
      setTx(cov, 'scale(' + f(.94 + .06*cv) + ')');
      cS.t = t > 2.75 ? 1 : 0; var cc = step(cS, 360, 13, d);
      setOp(cta, cl(cc*2)*F); setTx(cta, 'scale(' + f(Math.max(0, .6 + .4*cc)) + ')');
      cta.style.setProperty('--sh', f(-30 + 130*win((t > 5 ? t - 2.3 : t), 3.0, 3.6)) + 'px');
      /* перекраска */
      var idx = hovI >= 0 ? hovI : t < 3.3 ? 0 : t < 3.95 ? 1 : t < 4.6 ? 2 : 0;
      col.forEach(function(s, j){ s.t = C[idx][j]; step(s, 110, 19, d); });
      var A = col.map(function(s){ return Math.round(cl(s.x/255)*255); }), as = rgb(A);
      if(as !== lastAcc){ lastAcc = as; st.style.setProperty('--acc', as); st.style.setProperty('--acc2', rgb(mix(A, .87))); st.style.setProperty('--acc3', rgb(mix(A, .38))); }
      sws.forEach(function(s, i){ s.style.setProperty('--ro', i === idx ? 1 : 0); s.style.setProperty('--ring', i === idx ? as : 'transparent'); });
      /* выделение рамкой */
      var sk = null, sq = 0;
      Object.keys(SEL).forEach(function(k){ var kt = +k; if(t >= kt && t < kt + .7){ sk = SEL[k]; sq = win(t, kt, kt + .08)*(1 - win(t, kt + .55, kt + .7)); } });
      if(sk && !reduce){ setOp(sel, sq); sel.style.width = sk[2] + 'px'; sel.style.height = sk[3] + 'px'; setTx(sel, 'translate3d(' + sk[0] + 'px,' + sk[1] + 'px,0)'); } else setOp(sel, 0);
      /* брендбук */
      bS.t = t > 4.95 ? 1 : 0; var bv = step(bS, 170, 18, d);
      setOp(bb, cl(bv*2)*F); bb.style.clipPath = 'inset(0 0 ' + f(Math.max(0, 1 - bv)*100) + '% 0 round 10px)';
      setTx(bb, 'translate3d(0,' + f(10*(1 - bv)) + 'px,0)');
      chps.forEach(function(ch, i){
        cks[i].t = t > 5.35 + i*.13 ? 1 : 0; var v = step(cks[i], 260, 16, d);
        setOp(ch, v); setTx(ch, 'translate3d(' + f(14*(1 - v)) + 'px,0,0)');
        ch.style.setProperty('--on', (idx === 0 && i === 0) || (idx === 2 && i === 1) ? 1 : 0);
      });
      var tv = win(t, 5.75, 6.0), bvv = win(t, 5.95, 6.2);
      setOp(ty, tv); setTx(ty, 'translate3d(0,' + f(6*(1 - tv)) + 'px,0)');
      setOp(bl, bvv); setTx(bl, 'translate3d(0,' + f(6*(1 - bvv)) + 'px,0)');
      /* секции первого экрана */
      var sv = win(t, 6.35, 6.6);
      setOp(stt, sv*F);
      scs.forEach(function(s, i){
        sS[i].t = t > 6.35 + i*.07 ? 1 : 0; var v = step(sS[i], 300, 15, d);
        setOp(s, cl(v*1.5)*F); setTx(s, 'translate3d(0,' + f(12*(1 - v)) + 'px,0) scale(' + f(Math.max(0, .9 + .1*v)) + ')');
      });
      setOp(rv, win(t, 6.55, 6.8)*F);
      dS.t = t > 6.8 ? 1 : 0; var dv = step(dS, 340, 13, d);
      setOp(done, cl(dv*2)*F); setTx(done, 'scale(' + f(Math.max(0, .5 + .5*dv)) + ')');
      done.style.setProperty('--ck', f(12*(1 - win(t, 6.95, 7.25))));
    }};
  }

  /* ---------- сцена 3: каналы → заявки → отчёт ---------- */
  function scene3(c){
    var st = $(c, '.kc-st'), trG = $(st, '.p3-tr'), cmG = $(st, '.p3-cm'), port = $(st, '.p3-port'), flash = $(st, '.p3-flash');
    var nodes = $$(st, '.p3-n'), cts = nodes.map(function(n){ return $(n, '.p3-ct'); }), gws = nodes.map(function(n){ return $(n, '.p3-gw'); });
    var hub = $(st, '.p3-hub'), c0 = $(st, '.p3-c0'), c1 = $(st, '.p3-c1'), od = $(st, '.p3-od'), plus = $(st, '.p3-plus');
    var days = $$(st, '.p3-wk > div'), bars = days.map(function(x){ return $(x, 'i b'); });
    var feed = $(st, '.p3-feed'), wk = $(st, '.p3-st .w'), ok = $(st, '.p3-st .ok');
    var NS = 'http://www.w3.org/2000/svg', L = 8.4, PX = 244, PY = 62;
    var CHN = [['ВК', 'Заявка на разбор', '#2E44FF'], ['Сайт', 'Заявка с сайта', '#16256B'], ['Карты', 'Запрос цены', '#FF5B02'], ['Яндекс', 'Запись на замер', '#E0B800']];
    var BASE = [3, 5, 4, 6], H = [.5, .66, .58, .82, .46];
    var T = [.4, 1.15, 1.75, 2.4, 3.0, 3.65, 4.25, 4.9], SEQ = [2, 0, 3, 1, 0, 2, 3, 1];
    var tr = [0, 1, 2, 3].map(function(i){
      var y = 14 + i*58 + 23, dd = 'M134 ' + y + ' C190 ' + y + ' 192 ' + PY + ' ' + PX + ' ' + PY;
      var base = document.createElementNS(NS, 'path'); base.setAttribute('d', dd); base.setAttribute('stroke', '#fff'); base.setAttribute('stroke-opacity', '.28'); base.setAttribute('stroke-width', '1.3');
      var flow = document.createElementNS(NS, 'path'); flow.setAttribute('d', dd); flow.setAttribute('stroke', '#fff'); flow.setAttribute('stroke-opacity', '.55'); flow.setAttribute('stroke-width', '1.3'); flow.setAttribute('stroke-dasharray', '1.5 6');
      trG.appendChild(base); trG.appendChild(flow);
      return { d: dd, len: base.getTotalLength(), el: base, flow: flow };
    });
    var pool = [];
    for(var i = 0; i < 8; i++){
      var g = document.createElementNS(NS, 'g'); g.style.opacity = 0;
      var ls = [[7, '#FFE27A', .22, 60], [3.4, '#FFF1B8', .55, 38], [1.8, '#fff', 1, 18]].map(function(s){
        var p = document.createElementNS(NS, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', s[1]); p.setAttribute('stroke-opacity', s[2]); p.setAttribute('stroke-width', s[0]); p.setAttribute('stroke-linecap', 'round'); g.appendChild(p); return { el: p, seg: s[3] };
      });
      var hd = document.createElementNS(NS, 'g');
      hd.innerHTML = '<circle r="7" fill="#FFD400" fill-opacity=".8" filter="url(#p3gl)"/><circle r="3.3" fill="#fff"/>';
      g.appendChild(hd); cmG.appendChild(g);
      pool.push({ g: g, ls: ls, hd: hd, on: false, k: 0, b: 0 });
    }
    var rowsEl = [];
    for(var r = 0; r < 5; r++){ var e = document.createElement('div'); e.className = 'p3-fr'; e.style.opacity = 0; feed.appendChild(e); rowsEl.push({ el: e, y: sp(-20), a: sp(0), hl: 0, idx: -1 }); }
    var list = [], count = 9, vv = sp(9), cyc = 0, lastT = -1, clock = 0, fl = -9, nf = [0, 0, 0, 0], cn = BASE.slice(), queue = [];
    var bs = bars.map(function(){ return sp(0); }), hz = sp(1), okS = sp(0), plS = sp(0);
    function fmt(m){ var h = Math.floor(m/60), mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
    function push(k, tm, hl){
      var free = rowsEl.filter(function(x){ return list.indexOf(x) < 0; })[0] || list.pop();
      var ch = CHN[k];
      free.el.innerHTML = '<i style="background:' + ch[2] + '"></i>' + ch[0] + ' <span>→ ' + ch[1] + '</span><code>' + fmt(tm) + '</code>';
      free.y.x = hl ? -20 : 0; free.y.v = 0; free.a.x = hl ? 0 : 1; free.hl = hl ? 1 : 0;
      list.unshift(free);
      if(list.length > 4){ var old = list.pop(); old.el.style.opacity = 0; old.el._op = '0'; }
    }
    function resetFeed(){
      list.forEach(function(x){ x.el.style.opacity = 0; x.el._op = '0'; }); list = [];
      push(2, 9*60 + 30, false); push(1, 9*60 + 41, false); push(0, 9*60 + 52, false);
      list.forEach(function(x, i){ x.y.x = x.y.t = i*20; });
      clock = 10*60 + 14;
    }
    function reset(){ count = 9; vv.x = vv.t = 9; vv.v = 0; cyc = 0; cn = BASE.slice(); cn.forEach(function(v, i){ setTxt(cts[i], '+' + v); }); resetFeed(); }
    reset();
    function launch(k, now){
      var p = pool.filter(function(x){ return !x.on; })[0]; if(!p) return;
      p.on = true; p.k = k; p.b = now;
      p.ls.forEach(function(l){ l.el.setAttribute('d', tr[k].d); l.el.setAttribute('stroke-dasharray', l.seg + ' ' + (tr[k].len + l.seg*2)); });
      nf[k] = 1; cn[k]++; setTxt(cts[k], '+' + cn[k]);
    }
    function arrive(k, now){
      count = Math.min(99, count + 1); vv.t = count; cyc++; fl = now; hz.v += .5; plS.x = 0; plS.t = 1; plS.v = 0; plS.b = now;
      push(k, clock, true); clock += 4;
    }
    nodes.forEach(function(n, i){ n.addEventListener('pointerenter', function(){ var nw = performance.now()/1000; queue.push([i, nw], [i, nw + .18]); go(); }); });
    var finalDone = false;
    return { L: L, demo: 7.2, frame: function(t, d, now, hov){
      if(reduce){
        if(!finalDone){ finalDone = true; for(var q = 0; q < T.length; q++){ cn[SEQ[q]]++; setTxt(cts[SEQ[q]], '+' + cn[SEQ[q]]); count++; push(SEQ[q], clock, false); clock += 4; } vv.x = vv.t = count; cyc = T.length;
          list.forEach(function(x, i){ x.y.x = x.y.t = i*20; x.a.x = x.a.t = 1; x.hl = 0; }); }
      } else {
        if(t < lastT) reset();
        T.forEach(function(tt, j){ if(lastT < tt && t >= tt) launch(SEQ[j], now); });
        queue = queue.filter(function(qq){ if(now >= qq[1]){ launch(qq[0], now); return false; } return true; });
      }
      lastT = t;
      var F = Math.min(1 - win(t, 7.85, 8.3), reduce ? 1 : win(t, 0, .3));
      var dur = hov ? .7 : .85;
      pool.forEach(function(p){
        if(!p.on) return;
        var q = (now - p.b)/dur;
        if(q >= 1){ p.on = false; p.g.style.opacity = 0; arrive(p.k, now); return; }
        var tk = tr[p.k], e = io(q), pos = tk.len*e, P = tk.el.getPointAtLength(pos);
        p.ls.forEach(function(l){ l.el.setAttribute('stroke-dashoffset', f(l.seg - pos)); });
        p.hd.setAttribute('transform', 'translate(' + f(P.x) + ' ' + f(P.y) + ')');
        p.g.style.opacity = f(cl(q*8)*cl((1 - q)*10 + .2));
      });
      tr.forEach(function(x){ x.flow.setAttribute('stroke-dashoffset', f(-now*14 % 75)); });
      var fq = (now - fl)/.5;
      if(fq >= 0 && fq < 1){ flash.setAttribute('r', f(5 + 12*out(fq))); setOp(flash, (1 - fq)*.9); } else setOp(flash, 0);
      port.setAttribute('r', f(4.5 + (fq >= 0 && fq < 1 ? 2*(1 - fq) : 0)));
      nodes.forEach(function(n, i){
        nf[i] = Math.max(0, nf[i] - d*2.2);
        setOp(gws[i], nf[i]);
        setTx(n, 'translate3d(' + f(3*nf[i]) + 'px,0,0) scale(' + f(1 + .03*nf[i]) + ')');
      });
      /* одометр */
      var v = step(vv, 160, 15, d), u = ((v % 10) + 10) % 10, tens = Math.floor(v/10) + cl((v % 10) - 9);
      setTx(c0, 'translate3d(0,' + f(-u*36) + 'px,0)');
      setTx(c1, 'translate3d(0,' + f(-Math.min(9, tens)*36) + 'px,0)');
      setOp(od, F);
      var pl = plS.b ? (now - plS.b)/.9 : 2;
      setOp(plus, pl < 1 ? (pl < .15 ? pl/.15 : 1 - win(pl, .6, 1)) : 0); setTx(plus, 'translate3d(0,' + f(pl < 1 ? -10*out(pl) : 0) + 'px,0)');
      hz.t = hov ? 1.02 : 1; setTx(hub, 'scale(' + f(step(hz, 260, 14, d)) + ')');
      bars.forEach(function(b, i){
        if(i > 4){ b.style.transform = 'scaleY(0)'; return; }
        bs[i].t = (reduce || t > .1 + i*.12) && F > .2 ? (i === 4 ? Math.min(.98, H[4] + .06*cyc) : H[i]) : 0;
        setTx(b, 'scaleY(' + f(Math.max(0, step(bs[i], 150, 15, d))) + ')');
      });
      days.forEach(function(x, i){ x.classList.toggle('now', i === 4); });
      list.forEach(function(x, i){
        x.y.t = i*20; x.a.t = i < 3 ? 1 : 0;
        var y = step(x.y, 240, 18, d), a = step(x.a, 200, 20, d);
        x.hl = Math.max(0, x.hl - d*.8);
        setTx(x.el, 'translate3d(0,' + f(y) + 'px,0)'); setOp(x.el, a*F);
        x.el.style.setProperty('--hl', f(i === 0 ? x.hl : 0));
      });
      okS.t = (cyc >= T.length && t > 6.3 && t < 7.9) || reduce ? 1 : 0;
      var o = step(okS, 200, 18, d);
      setOp(wk, 1 - o); setTx(wk, 'translate3d(0,' + f(-10*o) + 'px,0)');
      setOp(ok, o); setTx(ok, 'translate3d(0,' + f(10*(1 - o)) + 'px,0) scale(' + f(.96 + .04*o) + ')');
    }};
  }

  function q1(c, s){ return c.querySelector(s); }
  function qAll(c, s){ return [].slice.call(c.querySelectorAll(s)); }

  /* Сцена 4: Яндекс Карты — маршрут, пульсирующий пин 5,0★, смена отзывов и счётчик маршрутов */
  function scene4(c){
    var pin = q1(c, '.ym-pin'), p1 = q1(c, '.ym-p1'), p2 = q1(c, '.ym-p2');
    var rev = q1(c, '.ym-rev'), revTx = q1(c, '.ym-rev p'), rPath = q1(c, '.ym-rpath');
    var kpi = q1(c, '.ym-kpi strong'), sheet = q1(c, '.ym-sheet');
    var revs = [
      '«Нашли на Картах, записались в тот же день»',
      '«Удобный маршрут, всё чётко и без задержек»'
    ];
    return { L: 7.2, demo: 3.6, frame: function(t){
      var cyc = t % 7.2;
      var drop = out(cl(cyc / 0.45));
      var bob = Math.sin(cyc * 3.2) * 3.5;
      if(pin){
        setTx(pin, 'translate3d(0,' + f((1 - drop) * -20 - Math.abs(bob)) + 'px,0) scale(' + f(0.85 + 0.15 * drop) + ')');
        setOp(pin, drop);
      }
      [p1, p2].forEach(function(el, i){
        if(!el) return;
        var pq = ((cyc + i * 1.05) % 2.1) / 2.1;
        setTx(el, 'scale(' + f(0.8 + pq * 3.8) + ')');
        setOp(el, Math.max(0, (1 - pq) * 0.9));
      });
      if(rPath){
        var dq = out(cl((cyc - 0.35) / 1.5)) * (1 - cl((cyc - 6.6) / 0.45));
        rPath.style.strokeDashoffset = f(260 * (1 - dq));
      }
      var idx = cyc < 3.6 ? 0 : 1;
      var rl = (cyc % 3.6) / 3.6;
      var rv = out(cl((rl - 0.12) / 0.18)) * (1 - cl((rl - 0.85) / 0.15));
      if(revTx) revTx.textContent = revs[idx];
      if(rev){ setTx(rev, 'translate3d(0,' + f((1 - rv) * -10) + 'px,0)'); setOp(rev, rv); }
      if(sheet){
        var sh = out(cl(cyc / 0.55));
        setTx(sheet, 'translate3d(0,' + f((1 - sh) * 14) + 'px,0)');
        setOp(sheet, sh);
      }
      if(kpi){
        var n = 18 + Math.floor(out(cl((cyc - 0.5) / 5.0)) * 24);
        kpi.textContent = '+' + n;
      }
    }};
  }

  /* Сцена 5: Соцсети под ключ — переключение ВК / Telegram / Дзен, живые лайки/репосты, летающие сердечки и входящее */
  function scene5(c){
    var tabs = qAll(c, '.sm-tab'), post = q1(c, '.sm-post'), dm = q1(c, '.sm-dm');
    var pWho = q1(c, '.sm-p-who small'), pCov = q1(c, '.sm-p-cov b'), pTag = q1(c, '.sm-p-cov em');
    var pTxt = q1(c, '.sm-p-txt'), lk = q1(c, '.sm-btn.lk b'), rp = q1(c, '.sm-btn.rp b'), cm = q1(c, '.sm-btn.cm b');
    var hearts = qAll(c, '.sm-float-h'), bars = qAll(c, '.sm-bars i'), reach = q1(c, '.sm-flbl strong');
    var posts = [
      { who: 'ВКонтакте · пост', cov: 'Как получать заявки из ленты без слива бюджета', tag: 'ВК', txt: 'Разобрали 3 шага упаковки сообщества, которые сразу повышают доверие к бренду.' },
      { who: 'Telegram · канал', cov: 'Разбор воронки: откуда приходят целевые клиенты', tag: 'TG', txt: 'Еженедельные кейсы и короткие посты, которые читают и пересылают коллегам.' },
      { who: 'Дзен · статья', cov: '5 ошибок первого экрана, из-за которых уходят клиенты', tag: 'Дзен', txt: 'Полезные статьи под поиск Яндекса приводят тёплых читателей месяцами.' }
    ];
    var bh = [.36, .48, .54, .68, .76, .88, 1];
    return { L: 9.0, demo: 3.4, frame: function(t){
      var cyc = t % 9.0;
      var idx = Math.floor(cyc / 3.0) % 3;
      var loc = (cyc % 3.0) / 3.0;
      tabs.forEach(function(el, i){ el.classList.toggle('on', i === idx); });
      if(pWho) pWho.textContent = posts[idx].who;
      if(pCov) pCov.textContent = posts[idx].cov;
      if(pTag) pTag.textContent = posts[idx].tag;
      if(pTxt) pTxt.textContent = posts[idx].txt;
      var ent = out(cl(loc / 0.18)), ex = 1 - cl((loc - 0.88) / 0.12);
      if(post){ setTx(post, 'translate3d(0,' + f((1 - ent) * 12 - (1 - ex) * 8) + 'px,0)'); setOp(post, ent * ex); }
      var grow = out(cl((loc - 0.12) / 0.68));
      if(lk) lk.textContent = String(118 + idx * 44 + Math.round(grow * 68));
      if(rp) rp.textContent = String(24 + idx * 12 + Math.round(grow * 26));
      if(cm) cm.textContent = String(11 + idx * 5 + Math.round(grow * 13));
      hearts.forEach(function(h, i){
        var hq = cl((loc - 0.2 - i * 0.16) / 0.42);
        setTx(h, 'translate3d(' + f(Math.sin(hq * 5 + i) * 8 + i * 7) + 'px,' + f(-hq * 34) + 'px,0) scale(' + f(0.7 + Math.sin(hq * Math.PI) * 0.5) + ')');
        setOp(h, hq > 0 && hq < 1 ? Math.sin(hq * Math.PI) : 0);
      });
      var dmq = out(cl((loc - 0.42) / 0.15)) * (1 - cl((loc - 0.84) / 0.12));
      if(dm){ setTx(dm, 'translate3d(' + f((1 - dmq) * 18) + 'px,0,0)'); setOp(dm, dmq); }
      if(reach) reach.textContent = String((6.2 + idx * 2.1 + grow * 1.6).toFixed(1)).replace('.', ',') + 'К';
      bars.forEach(function(b, i){
        var h = bh[i] * (0.5 + 0.5 * out(cl((cyc - i * 0.2) / 1.8)));
        setTx(b, 'scaleY(' + f(h) + ')');
      });
    }};
  }

  /* Сцена 6: PR и голос в СМИ — поочерёдный выход 3 публикаций в деловых медиа и шкала доверия */
  function scene6(c){
    var arts = qAll(c, '.pr-art'), bar = q1(c, '.pr-tr-bar i'), val = q1(c, '.pr-tr-h strong');
    return { L: 7.4, demo: 4.2, frame: function(t){
      var cyc = t % 7.4;
      var fade = 1 - cl((cyc - 6.7) / 0.5);
      arts.forEach(function(el, i){
        var q = out(cl((cyc - (0.25 + i * 0.65)) / 0.55)) * fade;
        setTx(el, 'translate3d(' + f((1 - q) * -16) + 'px,0,0)');
        setOp(el, q);
      });
      var bq = out(cl((cyc - 0.4) / 3.8)) * fade;
      if(bar) setTx(bar, 'scaleX(' + f(0.18 + 0.78 * bq) + ')');
      if(val) val.textContent = '+' + Math.round(22 + bq * 62) + '% к доверию';
    }};
  }

  /* Сцена 7: Авито под ключ — фирменный значок, живые просмотры и пошаговая переписка с клиентом */
  function scene7(c){
    var views = q1(c, '.av-views'), fav = q1(c, '.av-fav'), badge = q1(c, '.av-badge');
    var msgs = qAll(c, '.av-m'), typ = q1(c, '.av-typing'), won = q1(c, '.av-won');
    return { L: 8.0, demo: 5.4, frame: function(t){
      var cyc = t % 8.0;
      var fade = 1 - cl((cyc - 7.3) / 0.5);
      var g = out(cl(cyc / 5.4));
      if(views) views.textContent = String(1420 + Math.round(g * 1760)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
      if(fav) fav.textContent = String(54 + Math.round(g * 64));
      var times = [0.4, 2.35, 3.85];
      msgs.forEach(function(m, i){
        var q = out(cl((cyc - times[i]) / 0.45)) * fade;
        setTx(m, 'translate3d(0,' + f((1 - q) * 12) + 'px,0) scale(' + f(0.95 + 0.05 * q) + ')');
        setOp(m, q);
      });
      var showTyp = cyc > 1.25 && cyc < 2.35;
      if(typ){
        setOp(typ, showTyp ? 1 : 0);
        var dots = qAll(typ, 'i');
        dots.forEach(function(d, i){
          setTx(d, 'translate3d(0,' + f(Math.sin(cyc * 9 + i * 1.4) * -2.5) + 'px,0)');
        });
      }
      var wq = out(cl((cyc - 4.7) / 0.45)) * fade;
      if(won){ setTx(won, 'translate3d(0,' + f((1 - wq) * 10) + 'px,0) scale(' + f(0.94 + 0.06 * wq) + ')'); setOp(won, wq); }
      if(badge){ setOp(badge, 0.35 + 0.65 * wq); }
    }};
  }

  var makers = { '1': scene1, '2': scene2, '3': scene3, '4': scene4, '5': scene5, '6': scene6, '7': scene7 };
  var S = cards.map(function(c){
    var m = (c.querySelector('.v6-scene') || c.querySelector('.v7-scene')) ? null : makers[c.getAttribute('data-s')];
    var o = { c: c, sc: $(c, '.kc-sc'), st: $(c, '.kc-st'), m: m ? m(c) : null, t: 0, sp: sp(1), hov: false,
      rx: sp(0), ry: sp(0), ly: sp(0), en: sp(reduce ? 1 : 0), dx: 0,
      px: sp(0), py: sp(0), gx: sp(0), gy: sp(0), go: $(c, '.kc-go'), main: c.classList.contains('kc-main') };
    return o;
  });

  function fit(){
    S.forEach(function(o){
      if(!o.st) return;
      var W = parseFloat(o.st.style.width), H = parseFloat(o.st.style.height); var cw = o.sc.clientWidth, ch = o.sc.clientHeight;
      if(!cw || !ch) return;
      var s = Math.min(cw/W, ch/H);
      o.st.style.transform = 'translate(' + f(-W*s/2) + 'px,' + f(-H*s/2) + 'px) scale(' + s.toFixed(4) + ')';
      o.dx = (sec.classList.contains('v5-offer') || sec.classList.contains('v7-offer')) ? 0 : (row.offsetWidth/2) - (o.c.offsetLeft + o.c.offsetWidth/2);
    });
  }

  /* наклон и отклик на наведение */
  S.forEach(function(o){
    o.c.addEventListener('pointerenter', function(){ o.hov = true; o.c.classList.add('kc-hov'); go(); });
    o.c.addEventListener('pointerleave', function(){ o.hov = false; o.c.classList.remove('kc-hov'); o.rx.t = 0; o.ry.t = 0; o.px.t = 0; o.py.t = 0; o.gx.t = 0; o.gy.t = 0; go(); });
    o.c.addEventListener('pointermove', function(e){
      var r = o.c.getBoundingClientRect(), x = (e.clientX - r.left)/r.width, y = (e.clientY - r.top)/r.height;
      o.c.style.setProperty('--mx', (x*100).toFixed(1) + '%'); o.c.style.setProperty('--my', (y*100).toFixed(1) + '%');
      if(hoverOK && !reduce){
        o.rx.t = (.5 - y)*4; o.ry.t = (x - .5)*5;
        o.px.t = (x - .5)*2; o.py.t = (y - .5)*2;
        /* магнитная кнопка: тянется к курсору рядом с ней */
        var g = o.go.getBoundingClientRect(), gx = e.clientX - (g.left + g.width/2), gy = e.clientY - (g.top + g.height/2), dd = Math.sqrt(gx*gx + gy*gy);
        var k = dd < 140 ? (1 - dd/140) : 0;
        o.gx.t = Math.max(-10, Math.min(10, gx*.3*k)); o.gy.t = Math.max(-8, Math.min(8, gy*.3*k));
      }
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
      o.ly.t = (o.hov && hoverOK ? -6 : 0) + (o.main && hoverOK ? -8 : 0);
      var px = step(o.px, 90, 14, d), py = step(o.py, 90, 14, d), gx = step(o.gx, 220, 16, d), gy = step(o.gy, 220, 16, d);
      o.c.style.setProperty('--px', f(px)); o.c.style.setProperty('--py', f(py));
      o.go.style.translate = f(gx) + 'px ' + f(gy) + 'px';
      var rx = step(o.rx, 150, 16, d), ry = step(o.ry, 150, 16, d), ly = step(o.ly, 170, 17, d);
      var k = 1 - e;
      o.c.style.transform = 'translate3d(' + f(o.dx*k) + 'px,' + f(ly + 26*k) + 'px,0) scale(' + f(1 - .1*k) + ') rotateX(' + f(rx) + 'deg) rotateY(' + f(ry) + 'deg)';
      o.c.style.opacity = f(cl(e*1.6));
      o.c.style.zIndex = k > .02 ? (3 - Math.abs(i - 1)) : (o.hov ? 4 : 1);
      if(Math.abs(o.en.x - o.en.t) > .001 || Math.abs(o.rx.x - o.rx.t) > .01 || Math.abs(o.ry.x - o.ry.t) > .01 || Math.abs(o.ly.x - o.ly.t) > .05 || Math.abs(o.px.x - o.px.t) > .01 || Math.abs(o.py.x - o.py.t) > .01 || Math.abs(o.gx.x - o.gx.t) > .05 || Math.abs(o.gy.x - o.gy.t) > .05) moving = true;
    });
    if((visible && !reduce) || moving) raf = requestAnimationFrame(tick);
    else last = 0;
  }
  function go(){ if(!raf) raf = requestAnimationFrame(tick); }
  var enterAt = 0;
  /* цены докручиваются до значения при входе блока (цифры моноширинные — строка не прыгает) */
  function countUp(){
    if(reduce) return;
    $$(sec, '.kc-pr b').forEach(function(b, i){
      var src = b.textContent, num = parseInt(src.replace(/\D/g, ''), 10), t0 = 0;
      if(!num) return;
      function fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0₽'; }
      function fr(ts){
        if(!t0) t0 = ts;
        var q = cl((ts - t0 - i*90)/1100);
        if(q >= 1){ b.textContent = src; return; }
        b.textContent = fmt(Math.round(num*out(q)/100)*100);
        requestAnimationFrame(fr);
      }
      requestAnimationFrame(fr);
    });
  }
  sec.classList.remove('kc-pre');
  S.forEach(function(o){ o.c.style.opacity = reduce ? 1 : 0; });

  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){
      es.forEach(function(e){
        visible = e.isIntersecting;
        if(visible && e.intersectionRatio > .06 && !entered){ entered = true; enterAt = performance.now()/1000; countUp(); }
        if(visible) go();
      });
    }, { threshold: [0, .06, .25] }).observe(sec);
  } else { visible = true; entered = true; go(); }

  sec.__kcSeek = function(i, t){ if(S[i]) S[i].t = t; };
  sec.__kcRefit = function(){ fit(); kcSep(); go(); };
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
  /* v5: если строка состава переносится, прячем разделитель «·» в конце строки */
  function kcSep(){
    document.querySelectorAll('#offer .kc-inc').forEach(function(ul){
      var its = ul.querySelectorAll('.kc-it');
      its.forEach(function(it, k){
        var sep = it.querySelector('i'); if(!sep) return;
        sep.style.visibility = '';
        var nx = its[k + 1] || it.nextElementSibling;
        if(nx && nx.getBoundingClientRect().top > it.getBoundingClientRect().top + 2) sep.style.visibility = 'hidden';
      });
    });
  }
  kcSep();
  window.addEventListener('load', kcSep);
  window.addEventListener('resize', function(){ setTimeout(kcSep, 160); });
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(kcSep);
  dock.addEventListener('click', function(e){
    if(e.target.closest('button')) setTimeout(function(){ if(window.KliqLenta) KliqLenta.rebuild(); }, 400);
  });
})();
