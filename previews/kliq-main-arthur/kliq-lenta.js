/* KLIQ · Лента — живая оранжевая лента вдоль секций главной.
   Путь строится сам по секциям страницы: в каждой секции лента идёт по свободному полю сбоку,
   на стыке секций переходит на другую сторону (на телефоне — петлёй по левому полю), в подвале
   завязывается узлом и превращается в курсор KLIQ, который кликает по ссылке.
   Фразы на ленте берутся из атрибута секции data-lenta="Фраза | Фраза" и пишутся вдоль ленты целыми словами:
   на горизонталях слева направо, на вертикалях сверху вниз, на изгибах по дуге.

   Подключение:
     <link rel="stylesheet" href="kliq-lenta.css">          на месте snake.css
     <script src="kliq-lenta.js"></script>                  в конце body вместо snake.js
   Необязательные атрибуты тега script:
     data-sections — какие элементы считать секциями (по умолчанию "body > section, body > footer");
     data-header   — фиксированная шапка, под ней лента не рисуется (по умолчанию ".hdr, body > header").
   Ссылка для клика в подвале — элемент с data-lenta-click (иначе ссылка «Бесплатный разбор» в подвале).
   Секция с data-lenta="off" пропускается. После перестройки страницы скриптом: KliqLenta.rebuild(). */
(function(){
  'use strict';
  var SCRIPT = document.currentScript || {getAttribute: function(){ return null; }};
  var SEL = SCRIPT.getAttribute('data-sections') || 'body > section, body > footer';
  var HSEL = SCRIPT.getAttribute('data-header') || '.hdr, body > header';
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduce = !!(mq && mq.matches);

  var STEP = 4, HW = 0.6, LINE = 0.72, HSSTEP = 8;
  var PAPER = '#F6F2EC', ORANGE = '#FF5B02', EDGE = 'rgba(150,42,0,.5)', SHADOW = '100,32,0';
  var LIGHT = [-0.45, -0.89];
  var CURSOR = new Path2D('M3 2 L3 19.5 L7.6 15.2 L10.6 22 L13.9 20.6 L10.9 13.9 L17.4 13.6 Z');

  document.body.classList.add('kl-lenta');
  function mk(cls){ var c = document.createElement('canvas'); c.className = 'kl-lenta-cv ' + cls; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); return c; }
  var cvB = mk('kl-lenta-back'), cvF = mk('kl-lenta-front');
  var gB = cvB.getContext('2d'), gF = cvF.getContext('2d');

  var X, Y, YM, NX, NY, ANG, KAP, HZ, W, ROOM, ROOMC, CI, ENV, K0, LY, SEC;
  var N = 0, TOTAL = 0, hw = 24, narrow = false, fs = 17, dpr = 1, VW = 0, VH = 0, HDR = 0, maxS = 0, yFront = Infinity;
  var HS = null, HS0 = 0, KW = 0.02;
  var head = 0, vel = 0, wob = 0, wobV = 0, last = 0, raf = 0, ready = false;
  var amp = 0, ampV = 0, phase = 0, vs = 0, lastY = scrollY;
  var cross = [], lift = null, CUR = null, link = null, clickT = 0, cursorK = 0;
  var slots = [], atlas = {}, secs = [], secSegs = [];

  function smooth(e){ e = Math.max(0, Math.min(1, e)); return e*e*(3-2*e); }
  function abs(el){ var r = el.getBoundingClientRect(); return {l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY}; }
  function visible(el){ return !el.hidden && el.getAttribute('data-lenta') !== 'off' && el.getBoundingClientRect().height > 0 && getComputedStyle(el).display !== 'none'; }

  // Рамка содержимого секции в координатах страницы. У «липкой» сцены низ берём там, где она окажется в конце прокрутки.
  function content(sec){
    var w = sec.querySelector(':scope > [data-lenta-content]') || sec.querySelector(':scope > .wrap') || sec.querySelector('.hero-in') || sec;
    var kids = [].slice.call(w.children).filter(function(k){ return k.getBoundingClientRect().height > 0 && getComputedStyle(k).position !== 'absolute' && getComputedStyle(k).position !== 'fixed'; });
    var s = abs(sec), top = Infinity, bot = -Infinity, l = Infinity, r = -Infinity;
    kids.forEach(function(k){ var a = abs(k); top = Math.min(top, a.t); bot = Math.max(bot, a.b); l = Math.min(l, a.l); r = Math.max(r, a.r); });
    if(!kids.length){ top = s.t; bot = s.b; l = s.l; r = s.r; }
    if(getComputedStyle(w).position === 'sticky'){ var wa = abs(w); bot = s.b - (wa.b - bot); }
    return {t: top, b: bot, l: l, r: r, sec: s};
  }

  function textRects(el){
    var out = [], r = document.createRange(), tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while((n = tw.nextNode())){
      if(!n.nodeValue.trim()) continue;
      r.selectNodeContents(n);
      [].forEach.call(r.getClientRects(), function(b){
        if(b.width > 0) out.push({l: b.left + scrollX, t: b.top + scrollY, r: b.right + scrollX, b: b.bottom + scrollY});
      });
    }
    return out;
  }

  function phrasesOf(el){
    var a = el && el.getAttribute('data-lenta');
    var list = (a || '').split('|').map(function(s){ return s.trim().toUpperCase(); }).filter(Boolean);
    return list.length ? list : ['KLIQ'];
  }

  // Скругление углов ломаной дугами окружности: кривизна на изгибе постоянная, буквы идут по дуге ровно.
  function rounded(P, R){
    var out = [P[0]];
    for(var i = 1; i < P.length - 1; i++){
      var a = P[i-1], b = P[i], c = P[i+1];
      var d1 = Math.hypot(b.x-a.x, b.y-a.y), d2 = Math.hypot(c.x-b.x, c.y-b.y);
      if(d1 < 1 || d2 < 1){ out.push(b); continue; }
      var u1x = (b.x-a.x)/d1, u1y = (b.y-a.y)/d1, u2x = (c.x-b.x)/d2, u2y = (c.y-b.y)/d2;
      var cr = u1x*u2y - u1y*u2x, dt = u1x*u2x + u1y*u2y, phi = Math.atan2(Math.abs(cr), dt);
      var r = b.r != null ? b.r : R;
      if(phi < 0.01 || r < 1){ out.push(b); continue; }
      var t = Math.min(r*Math.tan(phi/2), d1/2, d2/2);
      r = t/Math.tan(phi/2);
      var p1 = {x: b.x - u1x*t, y: b.y - u1y*t}, sg = cr > 0 ? 1 : -1;
      var cx = p1.x - u1y*r*sg, cy = p1.y + u1x*r*sg, a0 = Math.atan2(p1.y - cy, p1.x - cx);
      var k = Math.max(6, Math.ceil(r*phi/2.5));
      out.push(p1);
      for(var j = 1; j <= k; j++){ var an = a0 + sg*phi*j/k; out.push({x: cx + Math.cos(an)*r, y: cy + Math.sin(an)*r}); }
      if(b.tag) out[out.length-1].tag = b.tag;
    }
    out.push(P[P.length-1]);
    return out;
  }

  function resample(D){
    var acc = [0], tags = {};
    for(var i = 1; i < D.length; i++) acc.push(acc[i-1] + Math.hypot(D[i].x-D[i-1].x, D[i].y-D[i-1].y));
    for(i = 0; i < D.length; i++) if(D[i].tag) tags[D[i].tag] = Math.round(acc[i]/STEP);
    TOTAL = acc[acc.length-1];
    N = Math.floor(TOTAL/STEP) + 1;
    var F = function(){ return new Float32Array(N); };
    X = F(); Y = F(); YM = F(); NX = F(); NY = F(); ANG = F(); KAP = F(); HZ = F(); W = F(); ROOM = F(); ROOMC = F(); ENV = F();
    CI = new Int16Array(N); LY = new Uint8Array(N); SEC = new Int16Array(N); K0 = new Float64Array(N);
    var j = 0;
    for(var n = 0; n < N; n++){
      var s = n*STEP;
      while(j < D.length-2 && acc[j+1] < s) j++;
      var seg = acc[j+1]-acc[j] || 1, t = Math.min(1, (s-acc[j])/seg);
      X[n] = D[j].x + (D[j+1].x-D[j].x)*t; Y[n] = D[j].y + (D[j+1].y-D[j].y)*t;
      YM[n] = n ? Math.max(YM[n-1], Y[n]) : Y[n];
    }
    for(n = 0; n < N; n++){
      var a = Math.max(0, n-1), b = Math.min(N-1, n+1), tx = X[b]-X[a], ty = Y[b]-Y[a], l = Math.hypot(tx, ty) || 1;
      NX[n] = -ty/l; NY[n] = tx/l; ANG[n] = Math.atan2(ty, tx);
    }
    for(n = 0; n < N; n++){
      var p = Math.max(0, n-1), q = Math.min(N-1, n+1), da = ANG[q] - ANG[p];
      while(da > Math.PI) da -= 2*Math.PI; while(da < -Math.PI) da += 2*Math.PI;
      KAP[n] = q > p ? da/((q - p)*STEP) : 0;
    }
    return tags;
  }

  function boxBlur(a, w){
    var n = a.length, out = new Float64Array(n), sum = 0, cnt = 0;
    for(var i = -w; i < n; i++){
      var add = i + w; if(add < n){ sum += a[add]; cnt++; }
      var rem = i - w - 1; if(rem >= 0){ sum -= a[rem]; cnt--; }
      if(i >= 0) out[i] = sum/cnt;
    }
    return out;
  }

  // Самый большой радиус изгиба у края поля, при котором лента не заходит на содержимое секции:
  // изгиб должен закончиться в свободном зазоре между секциями (depth — сколько он занимает по высоте).
  function bendFit(room, avail, R0){
    var best = hw*1.1;
    for(var r = R0; r >= hw*1.1; r -= 2){
      var sn = Math.max(0, 1 - room/r), depth = r*(1 - Math.sqrt(1 - sn*sn));
      if(depth <= avail){ best = r; break; }
    }
    return {r: best, depth: best*(1 - Math.sqrt(1 - Math.pow(Math.max(0, 1 - room/best), 2)))};
  }

  // подвал: где кликнуть по ссылке и по какому свободному коридору туда спуститься
  function footInfo(ft, ln){
    var fa = abs(ft), fc = content(ft), lr = textRects(ln);
    if(!lr.length) return null;
    var L = lr.reduce(function(u, r){ return {l: Math.min(u.l, r.l), t: Math.min(u.t, r.t), r: Math.max(u.r, r.r), b: Math.max(u.b, r.b)}; });
    // колонка ссылки — предок, справа от которого стоит соседняя колонка
    var col = null, next = null;
    for(var el = ln; el && el !== ft; el = el.parentElement){
      var nx = el.nextElementSibling;
      if(nx && nx.getBoundingClientRect().width > 0 && abs(nx).l > L.r - 1 && abs(nx).t < L.b){ col = el; next = nx; break; }
    }
    var colR = L.r;
    if(col) textRects(col).forEach(function(r){ colR = Math.max(colR, r.r); });
    var chL = colR + 6, chR = next && abs(next).t < L.b ? abs(next).l - 6 : VW - 3;
    var hwE = Math.max(3, Math.min(hw*0.4, (chR - chL)/2 - 2));
    var cx = narrow ? VW - 8 : (chL + chR)/2;
    var floor = fa.b - 20;
    textRects(ft).forEach(function(r){ if(r.t > L.b + 2 && r.r > L.l - 10 && r.l < cx + 40) floor = Math.min(floor, r.t - 6); });
    var s = narrow ? 1.05 : Math.max(1.5, Math.min(2.1, hw*0.095));
    var below = floor - L.b > 19.3*s + (narrow ? 26 : 50);
    var T = below ? {x: L.r - Math.max(10, Math.min(64, (L.r - L.l)*0.4)), y: L.b + 2} : {x: L.r + 2, y: L.t + (L.b - L.t)*0.3};
    var E = {x: T.x + 9.25*s, y: T.y + 19.3*s};
    return {fa: fa, fc: fc, L: L, cx: cx, hwE: hwE, floor: floor, s: s, T: T, E: E};
  }

  // петля «узлом»: удлинённая циклоида на вертикали x = cx, отходит влево и пересекает сама себя
  function knot(P, cx, yTop, b){
    var a = b*0.5, yK = yTop + Math.PI*a;
    for(var j = 0; j <= 48; j++){
      var ph = -Math.PI + 2*Math.PI*j/48;
      var p = {x: cx - b*(1 + Math.cos(ph)), y: yK + a*ph - b*Math.sin(ph), r: 0};
      if(j === 0) p.tag = 'k0'; if(j === 24) p.tag = 'k1'; if(j === 48) p.tag = 'k2';
      P.push(p);
    }
  }

  // крючок к курсору: вниз под ссылку, разворот и вверх-влево по оси курсора, как стрелка в логотипе
  function hook(P, fi){
    var yLow = Math.min(fi.floor - fi.hwE - 2, fi.E.y + (narrow ? 14 : 60));
    var t = Math.max(4, (yLow - fi.E.y)/0.9017), bx = fi.E.x + 0.4323*t, room = Math.max(4, fi.cx - bx);
    P.push({x: fi.cx, y: yLow, r: Math.min(narrow ? 8 : 26, room/2)});
    P.push({x: bx, y: yLow, r: Math.min(narrow ? 8 : 22, room/2, t/2)});
    P.push({x: fi.E.x, y: fi.E.y, tag: 'end'});
  }

  function build(){
    VW = document.documentElement.clientWidth; VH = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    [cvB, cvF].forEach(function(c){ c.width = Math.round(VW*dpr); c.height = Math.round(VH*dpr); c.style.width = VW + 'px'; c.style.height = VH + 'px'; });
    narrow = VW < 1024;
    maxS = document.documentElement.scrollHeight - VH;
    var hd = document.querySelector(HSEL); HDR = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    var all = [].slice.call(document.querySelectorAll(SEL)).filter(visible);
    var ft = all.length && (all[all.length-1].tagName === 'FOOTER' || all[all.length-1].hasAttribute('data-lenta-final')) ? all.pop() : null;
    var list = all;
    ready = false;
    if(list.length < 2) return;
    link = ft ? (ft.querySelector('[data-lenta-click]') || [].filter.call(ft.querySelectorAll('a'), function(a){ return /бесплатный разбор/i.test(a.textContent); })[0] || null) : null;
    var C = list.map(content);
    secs = list.map(function(s, i){ return {t: C[i].sec.t, b: C[i].sec.b, ph: phrasesOf(s), k: 0}; });
    if(ft){ var fa0 = abs(ft); secs.push({t: fa0.t, b: fa0.b, ph: phrasesOf(ft), k: 0}); }
    var lastI = list.length - 1, g = narrow ? 4 : 6, R0 = narrow ? 22 : 64;
    var P = [], side = [], xs, roomS;
    cross = []; CUR = null; yFront = Infinity;
    var fi = null;

    if(narrow){
      // на телефоне справа поле съедают тени карточек, поэтому вертикали идут по левому полю, а на стыках лента делает петлю
      var mLn = Infinity;
      for(var i = 1; i < list.length; i++) mLn = Math.min(mLn, C[i].l);
      if(!isFinite(mLn)) mLn = 16;
      hw = Math.max(5, Math.min(7.5, mLn/2 - 1));
      xs = [mLn/2, VW - mLn/2];
      roomS = [Math.max(0, mLn/2 - hw - 1.5), 0];
      for(i = 0; i < list.length; i++) side.push(0);
    } else {
      // стороны чередуются; выбираем чередование, при котором поле у ленты шире (офис занимает правый край)
      var bestP = 0, bestM = -1;
      for(var p = 0; p < 2; p++){
        var mm = Infinity;
        for(i = 1; i < list.length; i++) mm = Math.min(mm, (i + p) % 2 ? VW - C[i].r : C[i].l);
        if(mm > bestM){ bestM = mm; bestP = p; }
      }
      var mL = Infinity, mR = Infinity;
      for(i = 0; i < list.length; i++){ side.push((i + bestP) % 2); if(i){ if(side[i]) mR = Math.min(mR, VW - C[i].r); else mL = Math.min(mL, C[i].l); } }
      if(!isFinite(mL)) mL = mR; if(!isFinite(mR)) mR = mL;
      hw = Math.max(12, Math.min(19, Math.min(mL, mR)/2 - g - 4));
      xs = [mL/2, VW - mR/2];
      roomS = [Math.max(0, mL/2 - hw - g), Math.max(0, mR/2 - hw - g)];
    }
    fs = narrow ? Math.round(hw*1.42*2)/2 : Math.round(hw*0.72);
    // если что-то из секции (рамка, подсказка, декор) заходит в полосу ленты, на вертикали рядом с ней текста нет
    // V13: надписи всегда отображаются на всех вертикальных и горизонтальных участках
    list.forEach(function(sec, i){ secs[i].busy = false; });

    var addCross = function(j, yMin){
      var a = C[j], b = C[j+1] || (ft ? content(ft) : null);
      var lo = a.b, hi = b ? b.t : a.sec.b + 80, seam = a.sec.b, y = seam;
      if(!narrow && j < lastI){
        /* V11: горизонтальная лента проходит сразу под шапкой внутри верхнего поля секции, никогда не обрезаясь шапкой */
        y = seam + hw + 6;
      } else {
        var minSafe = lo + hw + g, maxSafe = hi - hw - g;
        if(minSafe < maxSafe){ if(y < minSafe) y = minSafe; else if(y > maxSafe) y = maxSafe; }
      }
      if(yMin && y < yMin) y = Math.min(yMin, hi - hw - g - 20);
      var c = {y: y, seam: seam, lo: lo, hi: hi, room: 0};
      cross.push(c);
      return c;
    };
    // в конце прокрутки переход в подвал не должен уходить под шапку
    var yFoot = maxS + HDR + hw + 14;

    for(var j = 0; j < lastI; j++){
      var c = addCross(j);
      if(narrow){
        var top = c.lo + hw + g, bot = c.hi - hw - g, dS = Math.max(hw*2.6, Math.min(30, (bot - top)*0.4));
        var rB = Math.max(hw*1.15, Math.min(R0, (bot - top - dS)/2));
        var y1 = (top + bot)/2 - dS/2, y2 = y1 + dS, xU = VW - 3 - hw - dS/2;
        if(j === 0) P.push({x: -40, y: y1}); else P.push({x: xs[0], y: y1, r: rB});
        P.push({x: xU, y: y1, r: dS/2});
        P.push({x: xU, y: y2, r: dS/2});
        P.push({x: xs[0], y: y2, r: rB});
        c.y = (y1 + y2)/2; c.room = Math.max(0, Math.min(6, (bot - top - dS)/2 - rB));
      } else {
        var from = side[j], to = side[j+1];
        var f1 = bendFit(roomS[from], c.y - c.lo - hw - g, R0), f2 = bendFit(roomS[to], c.hi - c.y - hw - g, R0);
        if(j === 0) P.push({x: to ? -40 : VW + 40, y: c.y});
        else P.push({x: xs[from], y: c.y, r: f1.r});
        P.push({x: xs[to], y: c.y, r: f2.r});
        c.room = Math.max(0, Math.min(10, c.y - c.lo - hw - g - f1.depth, c.hi - c.y - hw - g - f2.depth));
      }
    }
    if(link) fi = footInfo(ft, link);
    var sl = side[lastI], cF = addCross(lastI, yFoot);
    var ftTop = ft ? abs(ft).t : Infinity;
    if(narrow){
      P.push({x: xs[0], y: cF.y, r: Math.max(hw*1.15, Math.min(R0, cF.y - cF.lo - hw - g))});
      P.push({x: xs[1], y: cF.y, r: 14});
    } else {
      var fF = bendFit(roomS[sl], cF.y - cF.lo - hw - g, R0);
      P.push({x: xs[sl], y: cF.y, r: fF.r});
      cF.r = fF.r;
    }
    yFront = Math.min(cF.y - (cF.r || 22) - 4, ftTop - 8);
    if(fi){
      if(narrow){
        knot(P, xs[1], fi.L.t - 10 - 4.5 - Math.PI*10, 10);
      } else {
        P.push({x: fi.cx, y: cF.y, r: Math.min(R0, 40)});
        var yTop = cF.y + 48;
        var kb = Math.max(10, Math.min(32, (fi.fc.t - 14 - fi.hwE - yTop)/Math.PI));
        knot(P, fi.cx, yTop, kb);
      }
      hook(P, fi); CUR = fi;
    } else P.push({x: narrow ? VW + 40 : xs[1 - sl], y: cF.y});

    var tags = resample(rounded(P, R0));
    secSegs = [];
    if(!narrow){
      for(var si2 = 1; si2 <= lastI; si2++){
        var yS0 = cross[si2 - 1] ? (cross[si2 - 1].y + hw + 10) : secs[si2].t;
        var yS1 = cross[si2] ? (cross[si2].y - hw - 10) : (secs[si2].b - hw);
        if(yS1 < yS0) yS1 = yS0;
        secSegs.push({
          t: secs[si2].t,
          b: secs[si2].b,
          s0: idxAtY(yS0) * STEP,
          s1: idxAtY(yS1) * STEP
        });
      }
    }
    for(var n = 0; n < N; n++){
      var hz = smooth((Math.abs(NY[n]) - 0.55)/0.4);
      HZ[n] = hz; W[n] = 1;
      var best = 0, bd = Infinity;
      for(var k = 0; k < cross.length; k++){ var d = Math.abs(Y[n] - cross[k].y); if(d < bd){ bd = d; best = k; } }
      CI[n] = best; ROOMC[n] = cross[best].room;
      ROOM[n] = narrow ? roomS[0] : roomS[X[n] < VW/2 ? 0 : 1];
      ENV[n] = smooth(n*STEP/220);
      LY[n] = YM[n] >= yFront ? 0 : 1;
      var si = secs.length - 1;
      for(k = 0; k < secs.length; k++) if(Y[n] < secs[k].b){ si = k; break; }
      SEC[n] = si;
    }
    lift = null;
    if(CUR && tags.k0 != null){
      var iK0 = Math.min(N-1, tags.k0), iEnd = N - 1, iLow = tags.k2 || iK0, yl = -1;
      for(n = tags.k2 || iK0; n < N; n++) if(Y[n] > yl){ yl = Y[n]; iLow = n; }
      var iF = Math.max(0, iK0 - Math.round((narrow ? 120 : 260)/STEP));
      var wE = CUR.hwE/hw, wT = Math.min(wE, 1.8*CUR.s/hw);
      if(narrow) wE = Math.min(wE, 0.65);
      for(n = iF; n < N; n++){
        var tw;
        if(n <= iK0) tw = 1 + (wE - 1)*smooth((n - iF)/Math.max(1, iK0 - iF));
        else if(n <= iLow) tw = wE;
        else tw = wE + (wT - wE)*smooth((n - iLow)/Math.max(1, iEnd - iLow));
        W[n] = Math.min(W[n], tw);
        ENV[n] *= 1 - smooth((n - iF + 30)/30);
      }
      for(n = 0; n < iF; n++) ENV[n] *= 1 - smooth((Y[n] - (Y[iF] - 260))/200);
      if(tags.k1 != null && tags.k2 != null) lift = [tags.k1, tags.k2];
    }
    // ключ прокрутки: горизонтальные участки тоже занимают прокрутку, лента не перескакивает через стык рывком
    var H = 0, Hn = new Float64Array(N);
    K0[0] = Y[0];
    for(n = 1; n < N; n++){ H += HW*Math.abs(X[n] - X[n-1]); Hn[n] = H; K0[n] = Math.max(K0[n-1], YM[n] + H); }
    var yy0 = Math.floor(Y[0]) - 2 - VH, yy1 = Math.ceil(YM[N-1]) + VH, cnt = Math.ceil((yy1 - yy0)/HSSTEP) + 1;
    var raw = new Float64Array(cnt), idx = 0;
    for(var cc = 0; cc < cnt; cc++){
      var yy = yy0 + cc*HSSTEP;
      while(idx < N - 1 && YM[idx] < yy) idx++;
      raw[cc] = Hn[idx];
    }
    var bw = Math.max(4, Math.round(VH*0.22/HSSTEP));
    HS = boxBlur(boxBlur(raw, bw), bw); HS0 = yy0;
    KW = 2*Math.PI/(narrow ? 200 : 360);
    layoutText(tags);
    ready = true;
    if(reduce) head = TOTAL;
    kick();
  }

  // ---------- надписи ----------
  // Участки для текста: лента достаточно широкая и читается без переворота —
  // по ходу ленты (вправо, вниз и изгибы между ними) или против хода (лента идёт влево).
  function glyphImg(ch){
    var key = ch + '|' + fs + '|' + dpr;
    if(atlas[key]) return atlas[key];
    var c = document.createElement('canvas'), x = c.getContext('2d');
    x.font = '800 ' + fs + 'px Montserrat, sans-serif';
    var w = Math.ceil(x.measureText(ch).width) + 4, h = Math.ceil(fs*1.5);
    c.width = Math.ceil(w*dpr); c.height = Math.ceil(h*dpr);
    x = c.getContext('2d'); x.scale(dpr, dpr);
    x.font = '800 ' + fs + 'px Montserrat, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = 'rgba(150,40,0,.45)'; x.fillText(ch, w/2, h/2 + fs*0.05 + Math.max(0.6, fs*0.05));
    x.fillStyle = PAPER; x.fillText(ch, w/2, h/2 + fs*0.05);
    return (atlas[key] = {c: c, w: w, h: h});
  }

  function layoutText(tags){
    slots = []; atlas = {};
    var mc = document.createElement('canvas').getContext('2d');
    mc.font = '800 ' + fs + 'px Montserrat, sans-serif';
    var ls = fs*0.08, cache = {};
    var cw = function(ch){ return cache[ch] != null ? cache[ch] : (cache[ch] = mc.measureText(ch).width + ls); };
    var stop = CUR && tags.k0 != null ? tags.k0 - Math.round(hw*1.5/STEP) : N - 1;
    var edge = narrow ? 4 : Math.min(10, Math.max(4, hw*0.4)), hTop = fs*0.42, gapU = fs*1.85, pad = fs*0.5;
    var cls = function(n){
      if(n > stop || W[n] < 0.95 || X[n] < edge || X[n] > VW - edge) return 0;
      if(HZ[n] < 0.5 && secs[SEC[n]].busy) return 0;
      var d = ANG[n]*180/Math.PI;
      if(d >= -20 && d <= 112) return 1;
      if(d >= 158 || d <= -158) return 2;
      return 0;
    };
    var cutY = maxS + HDR + 4;
    var n = 0;
    while(n < N){
      var k = cls(n);
      if(!k){ n++; continue; }
      var a = n; while(n < N && cls(n) === k) n++;
      var b = n - 1;
      if((b - a)*STEP < fs*4) continue;
      var len = b - a + 1, T = new Float32Array(len), acc = 0;
      for(var i = 0; i < len; i++){
        if(i) acc += STEP*Math.max(0.45, 1 - Math.abs(KAP[a + i])*hTop);
        T[i] = acc;
      }
      var slot = {a: a, b: b, f: k === 2, T: T, len: acc, units: [], slack: 0, ph: (slots.length*0.37) % 1};
      // целые фразы по теме секции; у ленты, идущей влево, текст раскладывается от конца, чтобы читался слева направо
      var p = pad, end = acc - pad, rsv = Math.min(fs*1.0, (end - p)*0.06), prev = null;
      while(true){
        var tPos = p, sIdx = sAt(slot, slot.f ? acc - tPos : tPos), sec = secs[SEC[Math.round(sIdx/STEP)]];
        var pick = null, pw = 0;
        for(var pass = 0; pass < 2 && !pick; pass++){
          for(var o = 0; o < sec.ph.length; o++){
            var str = sec.ph[(sec.k + o) % sec.ph.length], wd = 0;
            for(var q = 0; q < str.length; q++) wd += cw(str[q]);
            wd -= ls;
            if((pass === 1 || str !== prev) && p + wd <= end - rsv){ pick = str; pw = wd; sec.k = (sec.k + o + 1) % sec.ph.length; break; }
          }
        }
        if(!pick && !slot.units.length){
          var fb = 'KLIQ', fbw = 0;
          for(var qf = 0; qf < fb.length; qf++) fbw += cw(fb[qf]);
          fbw -= ls;
          if(p + fbw <= end){ pick = fb; pw = fbw; }
        }
        if(!pick) break;
        var u = {off: p, w: pw, g: [], o: slot.units.length}, x0 = 0;
        for(q = 0; q < pick.length; q++){ var gw = cw(pick[q]); if(pick[q] !== ' ') u.g.push({dx: x0 + (gw - ls)/2, ch: pick[q]}); x0 += gw; }
        slot.units.push(u); prev = pick;
        p += pw + gapU;
      }
      if(!slot.units.length) continue;
      var used = p - gapU - pad;
      slot.slack = Math.max(0, acc - 2*pad - used);
      // в конце прокрутки ни одно слово не должно уходить под шапку
      var dEnd = drift(slot, maxS);
      slot.units = slot.units.filter(function(u){
        var y0 = Infinity, y1 = -Infinity;
        [u.off, u.off + u.w].forEach(function(t){ var s = sAt(slot, slot.f ? acc - (t + dEnd) : t + dEnd), yy = Y[Math.min(N-1, Math.round(s/STEP))]; y0 = Math.min(y0, yy); y1 = Math.max(y1, yy); });
        return !(y0 < cutY + fs && y1 > cutY - fs);
      });
      slot.units.forEach(function(u, i){ u.dot = i > 0 && slot.units[i-1].o === u.o - 1; });
      if(slot.units.length) slots.push(slot);
    }
  }

  // позиция в пространстве текста → длина пути
  function sAt(slot, t){
    var T = slot.T, lo = 0, hi = T.length - 1;
    if(t <= 0) return slot.a*STEP;
    if(t >= T[hi]) return slot.b*STEP;
    while(hi - lo > 1){ var m = (lo + hi) >> 1; if(T[m] <= t) lo = m; else hi = m; }
    return (slot.a + lo + (t - T[lo])/((T[hi] - T[lo]) || 1))*STEP;
  }

  // лёгкий бег текста вдоль ленты: при прокрутке фразы плавно смещаются в пределах свободного места участка
  function drift(slot, sy){
    var D = slot.slack;
    if(D < 2) return D/2;
    if(reduce) return D/2;
    var p = (sy*0.09 + slot.ph*2*D) % (2*D);
    return D - Math.abs(p - D);
  }

  // ---------- рисование ----------
  function idxAtY(y){
    var lo = 0, hi = N-1;
    if(YM[hi] < y) return hi;
    while(lo < hi){ var m = (lo+hi) >> 1; if(YM[m] < y) lo = m+1; else hi = m; }
    return lo;
  }
  function idxAtK(k){
    var lo = 0, hi = N-1;
    if(K0[hi] < k) return hi;
    while(lo < hi){ var m = (lo+hi) >> 1; if(K0[m] < k) lo = m+1; else hi = m; }
    return lo;
  }

  function target(){
    if(!narrow && secSegs.length){
      var sy = scrollY;
      var firstIn = Math.max(1, secSegs[0].t - HDR);
      if(sy <= firstIn){
        return Math.max(0, Math.min(1, sy / firstIn)) * secSegs[0].s0;
      }
      for(var i = 0; i < secSegs.length; i++){
        var seg = secSegs[i];
        var yIn = seg.t - HDR;
        var yOut = Math.max(yIn + 1, seg.b - VH);
        if(sy <= yOut){
          var p = Math.max(0, Math.min(1, (sy - yIn) / (yOut - yIn)));
          return seg.s0 + p * (seg.s1 - seg.s0);
        }
        if(i < secSegs.length - 1){
          var nextIn = secSegs[i + 1].t - HDR;
          if(sy < nextIn){
            var q = Math.max(0, Math.min(1, (sy - yOut) / Math.max(1, nextIn - yOut)));
            return seg.s1 + q * (secSegs[i + 1].s0 - seg.s1);
          }
        }
      }
      var lastSeg = secSegs[secSegs.length - 1];
      var lastOut = Math.max(lastSeg.t - HDR + 1, lastSeg.b - VH);
      var qEnd = Math.max(0, Math.min(1, (sy - lastOut) / Math.max(1, maxS - lastOut)));
      return lastSeg.s1 + smooth(qEnd) * (TOTAL - lastSeg.s1);
    }
    var y = scrollY + VH*LINE;
    var c = Math.max(0, Math.min(HS.length - 1, (y + VH*0.1 - HS0)/HSSTEP)), c0 = Math.floor(c), c1 = Math.min(HS.length - 1, c0 + 1);
    var hs = HS[c0] + (HS[c1] - HS[c0])*(c - c0);
    if(y + hs <= K0[0]) return 0;
    var t = idxAtK(y + hs)*STEP;
    // у самого низа страницы лента дотягивается до конца
    var eb = smooth((scrollY - (maxS - VH*0.3))/(VH*0.3)); t += Math.max(0, TOTAL - t)*eb;
    return t;
  }

  var G = null;
  function geometry(){
    G = null;
    if(!ready || head < STEP) return;
    var hi = Math.min(N-1, Math.floor(head/STEP));
    var i0 = idxAtY(scrollY - 160), i1 = Math.min(hi, idxAtY(scrollY + VH + 160));
    if(hi > i1 && Y[hi] - scrollY < VH + 160) i1 = hi;
    if(i1 <= i0) return;
    var g = {hi: hi, i0: i0, e1x: [], e1y: [], e2x: [], e2y: [], cx: [], cy: [], id: [], nx: [], ny: [], w: []};
    var live = !reduce;
    for(var i = i0; i <= i1; i++){
      var d = (hi - i)*STEP, off = d < 200 ? wob*Math.pow(1 - d/200, 2) : 0;
      if(live){
        // по полю лента колышется волной, а переход целиком пружинит вверх-вниз и остаётся ровным
        var hz = HZ[i];
        off += amp*ENV[i]*((1 - hz)*ROOM[i]*Math.sin(i*STEP*KW - phase) + hz*ROOMC[i]*Math.sin(phase*1.15 + CI[i]*1.7));
      }
      g.cx.push(X[i] + NX[i]*off); g.cy.push(Y[i] - scrollY + NY[i]*off); g.id.push(i);
    }
    var L = g.id.length;
    for(var k = 0; k < L; k++){
      var nx = NX[g.id[k]], ny = NY[g.id[k]];
      if(live){
        var a = Math.max(0, k - 1), b = Math.min(L - 1, k + 1), tx = g.cx[b] - g.cx[a], ty = g.cy[b] - g.cy[a], l = Math.hypot(tx, ty);
        if(l > 0.5){ nx = -ty/l; ny = tx/l; }
      }
      var w = hw*W[g.id[k]];
      g.nx.push(nx); g.ny.push(ny); g.w.push(w);
      g.e1x.push(g.cx[k] + nx*w); g.e1y.push(g.cy[k] + ny*w); g.e2x.push(g.cx[k] - nx*w); g.e2y.push(g.cy[k] - ny*w);
    }
    g.notch = Math.max(2, Math.round(hw*W[hi]*1.15/STEP));
    G = g;
  }

  function runs(layer, from, to){
    var out = [], cur = null, g = G;
    for(var k = 0; k < g.id.length; k++){
      var i = g.id[k];
      var on = layer < 0 || LY[i] === layer || (layer === 1 && i > 2 && LY[i-3] === 1);
      if(i < from || i > to || !on){ cur = null; continue; }
      if(!cur){ cur = []; out.push(cur); }
      cur.push(k);
    }
    return out.filter(function(r){ return r.length > 1; });
  }

  function ends(r){
    var g = G, n = r.length, isHead = g.id[r[n-1]] === g.hi && cursorK <= 0, isTail = g.id[r[0]] === 0;
    return {n: n, isHead: isHead, isTail: isTail, m: isHead ? Math.max(1, n - 1 - g.notch) : n - 1, t: isTail ? Math.min(n - 2, g.notch) : 0};
  }

  function outline(p, r){
    var g = G, e = ends(r), k;
    if(e.isTail){ p.moveTo(g.cx[r[e.t]], g.cy[r[e.t]]); p.lineTo(g.e1x[r[0]], g.e1y[r[0]]); } else p.moveTo(g.e1x[r[0]], g.e1y[r[0]]);
    for(k = 1; k <= e.m; k++) p.lineTo(g.e1x[r[k]], g.e1y[r[k]]);
    if(e.isHead){ p.lineTo(g.cx[r[e.n-1]], g.cy[r[e.n-1]]); }
    p.lineTo(g.e2x[r[e.m]], g.e2y[r[e.m]]);
    for(k = e.m - 1; k >= 0; k--) p.lineTo(g.e2x[r[k]], g.e2y[r[k]]);
    if(e.isTail) p.lineTo(g.cx[r[e.t]], g.cy[r[e.t]]);
    p.closePath();
  }

  // полоса ленты между долями ширины k0..k1 (от оси; знак — сторона нормали)
  function band(p, r, i0, i1, k0, k1){
    var g = G, k, j;
    for(k = i0; k <= i1; k++){ j = r[k]; var x = g.cx[j] + g.nx[j]*g.w[j]*k0, y = g.cy[j] + g.ny[j]*g.w[j]*k0; if(k === i0) p.moveTo(x, y); else p.lineTo(x, y); }
    for(k = i1; k >= i0; k--){ j = r[k]; p.lineTo(g.cx[j] + g.nx[j]*g.w[j]*k1, g.cy[j] + g.ny[j]*g.w[j]*k1); }
    p.closePath();
  }

  var LS = 0.25, lc = document.createElement('canvas'), lx = lc.getContext('2d');
  // широкая тень дорогая в полном размере, поэтому её размытие считается на холсте в четверть размера
  function shadeLow(c, path, blur, oy, alpha){
    var w = Math.ceil(VW*LS) + 2, h = Math.ceil(VH*LS) + 2;
    if(lc.width !== w || lc.height !== h){ lc.width = w; lc.height = h; } else lx.clearRect(0, 0, w, h);
    lx.save();
    lx.shadowColor = 'rgba(' + SHADOW + ',' + alpha.toFixed(3) + ')';
    lx.shadowBlur = blur*LS; lx.shadowOffsetX = 10000*LS; lx.shadowOffsetY = oy*LS;
    lx.setTransform(LS, 0, 0, LS, -10000*LS, 0); lx.fillStyle = '#000'; lx.fill(path);
    lx.restore();
    var g = G, pad = blur*1.5 + Math.abs(oy) + hw + 4, clip = new Path2D(), x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for(var k = 0; k < g.id.length; k++){
      x0 = Math.min(x0, g.cx[k]); x1 = Math.max(x1, g.cx[k]); y0 = Math.min(y0, g.cy[k]); y1 = Math.max(y1, g.cy[k]);
      if(k % 16 === 15 || k === g.id.length - 1){ clip.rect(x0 - pad, y0 - pad, x1 - x0 + pad*2, y1 - y0 + pad*2); x0 = y0 = Infinity; x1 = y1 = -Infinity; }
    }
    c.save(); c.clip(clip);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'low';
    c.drawImage(lc, 0, 0, w/LS, h/LS);
    c.restore();
  }

  // мягкая тень без самой фигуры: фигура уводится за край, на холст попадает только тень
  function shade(c, path, blur, oy, alpha){
    c.save();
    c.shadowColor = 'rgba(' + SHADOW + ',' + alpha.toFixed(3) + ')';
    c.shadowBlur = blur*dpr; c.shadowOffsetX = 10000*dpr; c.shadowOffsetY = oy*dpr;
    c.translate(-10000, 0); c.fillStyle = '#000'; c.fill(path);
    c.restore();
  }

  function clear(c){ c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, VW, VH); }

  // объём: основной цвет, мягко притенённые края, блик на освещённой стороне и тонкая кромка
  function paintRun(c, r){
    var g = G, e = ends(r), body = new Path2D(), k, lit;
    outline(body, r);
    c.fillStyle = ORANGE; c.fill(body);
    c.save(); c.clip(body);
    var dk = new Path2D(); band(dk, r, 0, r.length - 1, 0.74, 1.05); band(dk, r, 0, r.length - 1, -1.05, -0.74);
    c.fillStyle = 'rgba(176,50,0,.22)'; c.fill(dk);
    // освещённость стороны нормали (свет сверху слева), шагами, чтобы рисовать пачками
    var lvl = [], LV = 5;
    for(k = 0; k < r.length; k++){ var j = r[k]; lit = g.nx[j]*LIGHT[0] + g.ny[j]*LIGHT[1]; lvl.push(Math.round(lit*LV)); }
    var hl = {}, sp = {}, sh = {};
    var seg = function(map, key, a, b, k0, k1){ var p = map[key] || (map[key] = new Path2D()); band(p, r, a, b, k0, k1); };
    var a0 = 0;
    for(k = 1; k <= r.length; k++){
      if(k < r.length && lvl[k] === lvl[a0]) continue;
      var b = Math.min(r.length - 1, k), L = lvl[a0], sg = L >= 0 ? 1 : -1, m = Math.abs(L);
      if(m){
        seg(hl, m, a0, b, sg*0.4, sg*0.82);
        seg(sp, m, a0, b, sg*0.6, sg*0.66);
        seg(sh, m, a0, b, -sg*0.3, -sg*0.82);
      }
      a0 = k;
    }
    Object.keys(hl).forEach(function(m){ var f = m/LV; c.fillStyle = 'rgba(255,214,170,' + (0.2*f).toFixed(3) + ')'; c.fill(hl[m]); });
    Object.keys(sh).forEach(function(m){ var f = m/LV; c.fillStyle = 'rgba(170,48,0,' + (0.1*f).toFixed(3) + ')'; c.fill(sh[m]); });
    if(!narrow) Object.keys(sp).forEach(function(m){ var f = m/LV; c.fillStyle = 'rgba(255,240,224,' + (0.38*f).toFixed(3) + ')'; c.fill(sp[m]); });
    c.restore();
    var ed = new Path2D();
    ed.moveTo(g.e1x[r[e.t]], g.e1y[r[e.t]]); for(k = e.t + 1; k <= e.m; k++) ed.lineTo(g.e1x[r[k]], g.e1y[r[k]]);
    ed.moveTo(g.e2x[r[e.t]], g.e2y[r[e.t]]); for(k = e.t + 1; k <= e.m; k++) ed.lineTo(g.e2x[r[k]], g.e2y[r[k]]);
    c.strokeStyle = EDGE; c.lineWidth = narrow ? 0.5 : 0.8; c.stroke(ed);
  }

  function paintAll(c, layer){
    var parts = lift ? [[0, lift[0]], [lift[0], lift[1]], [lift[1], N]] : [[0, N]];
    parts.forEach(function(pt, pi){
      runs(layer, pt[0], pt[1]).forEach(function(r){
        if(lift && pi === 1){ var p = new Path2D(); outline(p, r); shade(c, p, narrow ? 3 : 7, narrow ? 1.5 : 4, 0.35); }
        paintRun(c, r);
      });
    });
  }

  // буквы: позиция и поворот берутся с живой формы ленты, поэтому текст идёт по дуге и пружинит вместе с ней
  function paintText(c, layer){
    var g = G, k0 = g.id[0], kN = g.id[g.id.length - 1];
    for(var si = 0; si < slots.length; si++){
      var sl = slots[si];
      if(sl.b < k0 || sl.a > kN) continue;
      var d = drift(sl, scrollY), alP = 0;
      for(var ui = 0; ui < sl.units.length; ui++, alP = al){
        var u = sl.units[ui], t0 = u.off + d, t1 = t0 + u.w;
        var al = reduce ? 1 : smooth(u.al || 0);
        if(al <= 0.01) continue;
        var gl = u.dot && alP > 0.01 ? u.g.concat([{dx: -fs*1.1, dot: 1}]) : u.g;
        for(var gi = 0; gi < gl.length; gi++){
          var q = gl[gi], tt = t0 + q.dx, s = sAt(sl, sl.f ? sl.len - tt : tt), fl = s/STEP, ia = Math.floor(fl);
          if(ia < k0 || ia >= kN || LY[ia] !== layer) continue;
          var la = ia - k0, lb = la + 1, fr = fl - ia;
          var x = g.cx[la] + (g.cx[lb] - g.cx[la])*fr, y = g.cy[la] + (g.cy[lb] - g.cy[la])*fr;
          var nx = g.nx[la] + (g.nx[lb] - g.nx[la])*fr, ny = g.ny[la] + (g.ny[lb] - g.ny[la])*fr;
          var an = Math.atan2(-nx, ny) + (sl.f ? Math.PI : 0), cs = Math.cos(an), sn = Math.sin(an);
          c.setTransform(dpr*cs, dpr*sn, -dpr*sn, dpr*cs, dpr*x, dpr*y);
          c.globalAlpha = q.dot ? Math.min(al, alP) : al;
          if(q.dot){ c.fillStyle = PAPER; c.beginPath(); c.arc(0, 0, fs*0.12, 0, Math.PI*2); c.fill(); }
          else { var im = glyphImg(q.ch); c.drawImage(im.c, -im.w/2, -im.h/2, im.w, im.h); }
        }
      }
    }
    c.globalAlpha = 1;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawCursor(now){
    if(!CUR || cursorK <= 0) return;
    var c = gF, T = CUR.T, E = CUR.E, s = CUR.s, k = cursorK, press = 1;
    var t = clickT ? (now - clickT)/1000 : -1;
    if(t >= 0 && t < 0.34 && !reduce) press = 1 - 0.16*Math.sin(Math.PI*t/0.34);
    var ty = -scrollY;
    if(t >= 0 && !reduce){
      for(var rp = 0; rp < 2; rp++){
        var e = (t - 0.12 - rp*0.2)/0.75;
        if(e <= 0 || e >= 1) continue;
        c.beginPath(); c.arc(T.x, T.y + ty, 5 + 30*s/2*e, 0, Math.PI*2);
        c.strokeStyle = 'rgba(255,91,2,' + (0.55*(1 - e)).toFixed(3) + ')'; c.lineWidth = 2*(1 - e) + 0.6; c.stroke();
      }
    }
    c.save();
    c.translate(E.x, E.y + ty); c.scale(k, k); c.translate(T.x - E.x, T.y - E.y);
    c.scale(s*press, s*press); c.translate(-3, -2);
    c.save();
    c.shadowColor = 'rgba(' + SHADOW + ',.34)'; c.shadowBlur = 7*dpr*k; c.shadowOffsetX = 1.5*dpr*k; c.shadowOffsetY = 3.5*dpr*k;
    var gr = c.createLinearGradient(3, 2, 13, 21);
    gr.addColorStop(0, '#FFA35A'); gr.addColorStop(0.38, '#FF6E14'); gr.addColorStop(0.8, '#FF5600'); gr.addColorStop(1, '#F04A00');
    c.fillStyle = gr; c.fill(CURSOR);
    c.restore();
    c.save(); c.clip(CURSOR);
    var hl = c.createRadialGradient(6, 7.5, 0, 6, 7.5, 7.5);
    hl.addColorStop(0, 'rgba(255,255,255,.5)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hl; c.fillRect(-2, -2, 20, 26);
    c.beginPath(); c.moveTo(3.6, 4.2); c.lineTo(4.1, 17.4); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 0.55; c.lineCap = 'round'; c.stroke();
    c.restore();
    c.strokeStyle = 'rgba(142,44,0,.8)'; c.lineWidth = 0.22; c.lineJoin = 'round'; c.stroke(CURSOR);
    c.restore();
  }

  function draw(now){
    clear(gB); clear(gF);
    geometry();
    if(!G) return;
    var a = Math.min(1, Math.abs(amp));
    [[gB, 1], [gF, 0]].forEach(function(L){
      var all = new Path2D(), any = false;
      runs(L[1], 0, N).forEach(function(r){ outline(all, r); any = true; });
      if(!any) return;
      L[0].save();
      if(yFront < Infinity){
        var ys = yFront - scrollY, cl = new Path2D();
        if(L[1]) cl.rect(-50, -50, VW + 100, ys + 50); else cl.rect(-50, ys, VW + 100, VH + 100);
        L[0].clip(cl);
      }
      if(narrow){ shade(L[0], all, 2, 1, 0.22); shadeLow(L[0], all, 7 + 6*a, 3 + 3*a, 0.14); }
      else { shade(L[0], all, 3 + 3*a, 1.5 + 2*a, 0.24); shadeLow(L[0], all, 18 + 18*a, 10 + 12*a, 0.17 - 0.05*a); }
      L[0].restore();
      paintAll(L[0], L[1]);
      paintText(L[0], L[1]);
    });
    drawCursor(now);
    if(HDR){ gB.clearRect(0, 0, VW, HDR); gF.clearRect(0, 0, VW, HDR); }
  }

  function frame(now){
    raf = 0;
    if(!ready) return;
    var dt = Math.min(0.034, last ? (now - last)/1000 : 1/60); last = now;
    var busy = false;
    var dy = scrollY - lastY; lastY = scrollY;
    if(reduce){ head = TOTAL; wob = 0; amp = 0; }
    else {
      var tg = target();
      var K = 360, Cd = 2*Math.sqrt(K);
      vel += (K*(tg - head) - Cd*vel)*dt; head += vel*dt;
      // при быстрой прокрутке голова не отстаёт за верх экрана — лента всё время в кадре
      var lag = tg - VH*0.18;
      if(head < lag){ head = lag; vel = Math.max(vel, 0); }
      if(head < 0){ head = 0; vel = 0; }
      if(head > TOTAL){ head = TOTAL; vel = 0; }
      var wl = Math.max(2, hw*0.3), wt = Math.max(-wl, Math.min(wl, -vel*0.006));
      wobV += (110*(wt - wob) - 2*Math.sqrt(110)*0.55*wobV)*dt; wob += wobV*dt;
      busy = Math.abs(tg - head) > 0.3 || Math.abs(vel) > 0.5 || Math.abs(wob) > 0.05 || Math.abs(wobV) > 0.2;
      // скорость прокрутки раскачивает ленту; пружина с малым затуханием — после остановки лента ещё пару раз качнётся и успокоится
      vs += ((dy/dt) - vs)*Math.min(1, dt*10);
      var at = Math.min(1, Math.abs(vs)/2200), KA = 38, CA = 2*Math.sqrt(KA)*0.3;
      ampV += (KA*(at - amp) - CA*ampV)*dt; amp += ampV*dt;
      amp = Math.max(-1.2, Math.min(1.2, amp));
      phase += dt*(1.6 + 4.5*Math.abs(amp));
      busy = busy || Math.abs(amp) > 0.004 || Math.abs(ampV) > 0.004 || Math.abs(vs) > 2;
    }
    if(!reduce && fadeStep(dt)) busy = true;
    if(CUR){
      var span = narrow ? 30 : 56;
      cursorK = smooth((head - (TOTAL - span))/span);
      if(head >= TOTAL - 2 && !clickT){ clickT = now; if(link) link.classList.add('kl-lenta-hit'); }
      if(head < TOTAL - 40 && clickT){ clickT = 0; if(link) link.classList.remove('kl-lenta-hit'); }
      if(clickT && now - clickT < 1200) busy = true;
    }
    draw(now);
    if(busy) raf = requestAnimationFrame(frame); else last = 0;
  }

  // фраза проявляется целиком за долю секунды, когда голова прошла её конец; в покое она либо видна полностью, либо скрыта
  function fadeStep(dt){
    var moving = false;
    for(var si = 0; si < slots.length; si++){
      var sl = slots[si], d = drift(sl, scrollY);
      for(var ui = 0; ui < sl.units.length; ui++){
        var u = sl.units[ui], s = Math.max(sAt(sl, sl.f ? sl.len - u.off - d : u.off + d), sAt(sl, sl.f ? sl.len - u.off - u.w - d : u.off + u.w + d));
        var t = head - s > hw*1.8 ? 1 : 0;
        if(u.al === undefined) u.al = t;
        else if(u.al !== t){ u.al = t ? Math.min(1, u.al + dt/0.32) : Math.max(0, u.al - dt/0.32); moving = true; }
      }
    }
    return moving;
  }

  function kick(){ if(!raf) raf = requestAnimationFrame(frame); }

  // блоки достраиваются скриптами после загрузки — пересчитываем раскладку, когда меняются размеры
  var tm;
  function rebuildSoon(){ clearTimeout(tm); tm = setTimeout(build, 140); }
  if(window.ResizeObserver){
    var ro = new ResizeObserver(rebuildSoon);
    ro.observe(document.body);
    [].forEach.call(document.querySelectorAll(SEL), function(s){ ro.observe(s); });
  }
  window.addEventListener('resize', rebuildSoon);
  window.addEventListener('load', rebuildSoon);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(rebuildSoon);
  window.addEventListener('scroll', kick, {passive: true});
  window.KliqLenta = {rebuild: build, debug: function(){ var hi = Math.min(N-1, Math.max(0, Math.floor(head/STEP))); var minX = Infinity, maxX = -Infinity; for(var i=0;i<=hi;i++){ if(Y[i]>=scrollY && Y[i]<=scrollY+VH){ minX=Math.min(minX,X[i]-hw); maxX=Math.max(maxX,X[i]+hw); } } return { head: Math.round(head), total: Math.round(TOTAL), headY: Y ? Math.round(Y[hi]) : 0, hw: Math.round(hw*10)/10, fs: fs, minX: isFinite(minX)?Math.round(minX):null, maxX: isFinite(maxX)?Math.round(maxX):null, vw: VW, vh: VH, hdr: Math.round(HDR), slotsCount: slots.length, slotsBySec: secs.map(function(s, si){ var cnt = 0, vert = 0; slots.forEach(function(sl){ var mid = (sl.a + sl.b) >> 1; if(SEC[mid] === si){ cnt += sl.units.length; if(HZ[mid] < 0.5) vert += sl.units.length; } }); return { si: si, units: cnt, vertUnits: vert }; }), cross: cross.map(function(c, idx){ return { j: idx, seam: Math.round(c.seam || 0), y: Math.round(c.y), top: Math.round(c.y - hw), bot: Math.round(c.y + hw), lo: Math.round(c.lo), hi: Math.round(c.hi), room: Math.round(c.room) }; }) }; }};
  build();
})();
