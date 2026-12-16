/* Лента на утверждённой главной (?snake=4|5). Рисуется прокруткой, заранее траектория не видна.
   Путь: узкая лента идёт по полю вдоль блока, на стыке блоков разворачивается лицом к зрителю и широкой полосой
   переходит на другую сторону. Надписи — только на этих горизонтальных переходах, целыми словами и только когда
   переход уже нарисован, поэтому обрезанных или перевёрнутых слов не бывает.
   4 — надпись по теме следующего блока; лента синяя, а перед «Услугами и ценами» переворачивается и дальше идёт оранжевой.
       В начале края ленты чуть неровные, к концу она ровная и с бликом. В конце стрелкой указывает на Telegram.
   5 — оранжевая лента пружинит от скорости прокрутки, в подвале завязывается узлом и превращается в курсор KLIQ,
       который кликает по «Бесплатному разбору». */
(function(){
  'use strict';
  if(!window.SNV || (SNV.v !== 4 && SNV.v !== 5)) return;
  var MODE = SNV.v, reduce = SNV.reduce;
  var STEP = 4;
  var BLUE = [11, 62, 233], ORANGE = [255, 91, 2], PAPER = '#F6F2EC';
  var THEME = {
    problems: 'ХАОС · НЕТ ЗАЯВОК',
    process: 'КОМАНДА В РАБОТЕ',
    how: 'ПЛАН · ПОСТЫ · ОТЧЁТЫ',
    guarantee: 'ПРОЦЕСС · ОТЧЁТНОСТЬ',
    about: 'ОДИН ОТВЕТСТВЕННЫЙ',
    offer: 'ЗАЯВКИ · КЛИЕНТЫ',
    faq: 'ВОПРОСЫ · ОТВЕТЫ',
    lead: 'ЗАЯВКИ · КЛИЕНТЫ'
  };
  var TEXT5 = ['KLIQ — МАРКЕТИНГ, КОТОРЫЙ ДВИГАЕТ БИЗНЕС', 'МАРКЕТИНГ, КОТОРЫЙ ДВИГАЕТ БИЗНЕС', 'KLIQ — МАРКЕТИНГ', 'KLIQ'];
  var CURSOR = new Path2D('M3 2 L3 19.5 L7.6 15.2 L10.6 22 L13.9 20.6 L10.9 13.9 L17.4 13.6 Z');
  var HW = 0.6;

  function mk(cls){ var c = document.createElement('canvas'); c.className = 'sn1-cv ' + cls; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); return c; }
  var cvB = mk('sn1-back'), cvF = mk('sn1-front');
  var gB = cvB.getContext('2d'), gF = cvF.getContext('2d');

  var X, Y, YM, NX, NY, TH, HZ, W, CT, R1, R2, ROOM, ROOMC, CI, ENV, K0, LY, yFront = Infinity;
  var N = 0, TOTAL = 0, hw = 24, hwV = 15, narrow = false, glyphs = [], units = [], fs = 17, dpr = 1, VW = 0, VH = 0, HDR = 0, maxS = 0;
  var HS = null, HS0 = 0, HSSTEP = 8, LINE = 0.62, KW = 0.02;
  var head = 0, vel = 0, wob = 0, wobV = 0, last = 0, raf = 0, ready = false;
  var amp = 0, ampV = 0, phase = 0, vs = 0, lastY = scrollY;
  var cross = [], lift = null, CUR = null, link = null, clickT = 0, cursorK = 0;

  function q(sel){ return document.querySelector(sel); }
  function smooth(e){ e = Math.max(0, Math.min(1, e)); return e*e*(3-2*e); }
  function nz(s, k){ return Math.sin(s*0.021 + k)*0.6 + Math.sin(s*0.053 + k*2.3)*0.4; }
  function nh(s, k){ return Math.sin(s*0.17 + k)*0.55 + Math.sin(s*0.41 + k*1.7)*0.45; }

  function rounded(P, R){
    var out = [P[0]];
    for(var i = 1; i < P.length - 1; i++){
      var a = P[i-1], b = P[i], c = P[i+1];
      var d1 = Math.hypot(b.x-a.x, b.y-a.y), d2 = Math.hypot(c.x-b.x, c.y-b.y);
      var r = Math.min(b.r != null ? b.r : R, d1/2, d2/2);
      if(r < 1 || d1 < 1 || d2 < 1){ out.push(b); continue; }
      var p1 = {x: b.x - (b.x-a.x)/d1*r, y: b.y - (b.y-a.y)/d1*r};
      var p2 = {x: b.x + (c.x-b.x)/d2*r, y: b.y + (c.y-b.y)/d2*r};
      out.push(p1);
      for(var k = 1; k <= 18; k++){
        var t = k/18, u = 1-t;
        out.push({x: u*u*p1.x + 2*u*t*b.x + t*t*p2.x, y: u*u*p1.y + 2*u*t*b.y + t*t*p2.y});
      }
    }
    out.push(P[P.length-1]);
    return out;
  }

  // равномерные сэмплы по длине пути; метки tag у опорных точек переводятся в номера сэмплов
  function resample(D){
    var acc = [0], tags = {};
    for(var i = 1; i < D.length; i++) acc.push(acc[i-1] + Math.hypot(D[i].x-D[i-1].x, D[i].y-D[i-1].y));
    for(i = 0; i < D.length; i++) if(D[i].tag) tags[D[i].tag] = Math.round(acc[i]/STEP);
    TOTAL = acc[acc.length-1];
    N = Math.floor(TOTAL/STEP) + 1;
    var F = function(){ return new Float32Array(N); };
    X = F(); Y = F(); YM = F(); NX = F(); NY = F(); TH = F(); HZ = F(); W = F(); CT = F(); R1 = F(); R2 = F(); ROOM = F(); ROOMC = F(); ENV = F();
    CI = new Int16Array(N); LY = new Uint8Array(N); K0 = new Float64Array(N);
    var j = 0;
    for(var n = 0; n < N; n++){
      var s = n*STEP;
      while(j < D.length-2 && acc[j+1] < s) j++;
      var seg = acc[j+1]-acc[j] || 1, t = Math.min(1, (s-acc[j])/seg);
      X[n] = D[j].x + (D[j+1].x-D[j].x)*t; Y[n] = D[j].y + (D[j+1].y-D[j].y)*t;
      YM[n] = n ? Math.max(YM[n-1], Y[n]) : Y[n];
    }
    for(n = 0; n < N; n++){
      var a = Math.max(0, n-2), b = Math.min(N-1, n+2), tx = X[b]-X[a], ty = Y[b]-Y[a], l = Math.hypot(tx, ty) || 1;
      NX[n] = -ty/l; NY[n] = tx/l;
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

  function textRects(el){
    var out = [], r = document.createRange(), w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while((n = w.nextNode())){
      if(!n.nodeValue.trim()) continue;
      r.selectNodeContents(n);
      [].forEach.call(r.getClientRects(), function(b){
        if(b.width > 0) out.push({l: b.left + scrollX, t: b.top + scrollY, r: b.right + scrollX, b: b.bottom + scrollY});
      });
    }
    return out;
  }

  // подвал: где кликнуть по «Бесплатному разбору» и по какому свободному коридору туда спуститься
  function footInfo(ft, ln){
    var fa = SNV.abs(ft), fc = SNV.content(ft), lr = textRects(ln);
    if(!lr.length) return null;
    var L = lr.reduce(function(u, r){ return {l: Math.min(u.l, r.l), t: Math.min(u.t, r.t), r: Math.max(u.r, r.r), b: Math.max(u.b, r.b)}; });
    var col = ln.closest('.g > *'), next = col ? col.nextElementSibling : null;
    var colR = L.r;
    if(col) textRects(col).forEach(function(r){ colR = Math.max(colR, r.r); });
    var chL = colR + 6, chR = next && SNV.abs(next).t < L.b ? SNV.abs(next).l - 6 : VW - 3;
    var hwE = Math.max(3, Math.min(hw*0.4, (chR - chL)/2 - 2));
    var cx = narrow ? VW - 8 : (chL + chR)/2;
    var floor = fa.b - 20;
    textRects(ft).forEach(function(r){ if(r.t > L.b + 2 && r.r > L.l - 10 && r.l < cx + 40) floor = Math.min(floor, r.t - 6); });
    var bt = ft.querySelector('.bt');
    if(bt){ var ba = SNV.abs(bt); if(ba.t > L.b) floor = Math.min(floor, ba.t - 6); }
    var s = narrow ? 1.05 : Math.max(1.5, Math.min(2.1, hw*0.095));
    var below = floor - L.b > 19.3*s + (narrow ? 26 : 50);
    var T = below ? {x: L.r - Math.max(10, Math.min(64, (L.r - L.l)*0.4)), y: L.b + 2} : {x: L.r + 2, y: L.t + (L.b - L.t)*0.3};
    var E = {x: T.x + 9.25*s, y: T.y + 19.3*s};
    return {fa: fa, fc: fc, L: L, cx: cx, hwE: hwE, floor: floor, s: s, T: T, E: E};
  }

  // петля «узлом»: удлинённая циклоида на вертикальной линии x = cx, отходит влево и пересекает сама себя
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
    narrow = SNV.narrow();
    maxS = document.documentElement.scrollHeight - VH;
    var hd = q('.hdr'); HDR = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    var list = [].slice.call(document.querySelectorAll('body > section'));
    var ft = q('body > footer');
    if(list.length < 3) return;
    link = ft ? [].filter.call(ft.querySelectorAll('a'), function(a){ return /бесплатный разбор/i.test(a.textContent); })[0] || null : null;
    var tg = q('#lead .msgbtn'), ta = tg ? SNV.abs(tg) : null;
    var C = list.map(function(s){ return SNV.content(s); });
    var iProc = list.findIndex(function(s){ return s.id === 'process'; });
    if(iProc < 1) iProc = 2;
    // сторона поля для каждого блока; офис занимает правый край, поэтому у него лента слева
    var side = list.map(function(s, i){ return ((i - iProc) % 2 + 2) % 2; });

    if(narrow){
      hw = 12; hwV = 4.5;
    } else {
      hw = VW >= 1280 ? 28 : 20 + 8*(VW - 1024)/256;
      var mL = Infinity, mR = Infinity;
      for(var i = 1; i < list.length; i++){ if(side[i]) mR = Math.min(mR, VW - C[i].r); else mL = Math.min(mL, C[i].l); }
      if(!isFinite(mL)) mL = 77; if(!isFinite(mR)) mR = 77;
    }
    var xs = narrow ? [7, VW - 7] : [mL/2, VW - mR/2];
    if(!narrow) hwV = Math.max(7, Math.min(15, Math.min(xs[0], VW - xs[1]) - 16));
    var roomV = narrow ? 1.5 : Math.max(3, Math.min(xs[0], VW - xs[1]) - hwV - 8);

    var P = [], fi = null, R0 = narrow ? 28 : 60;
    yFront = Infinity;
    cross = [];
    CUR = null;
    var addCross = function(j){
      var a = C[j], b = C[j+1] || (ft ? SNV.content(ft) : null);
      var lo = a.b, hi = b ? b.t : a.sec.b + 80, y = (lo + hi)/2, half = (hi - lo)/2;
      var id = list[j+1] ? list[j+1].id : 'footer';
      var c = {y: y, id: id, half: half, r: Math.max(10, Math.min(R0, half - hw - 4)), room: Math.max(0, Math.min(narrow ? 10 : 36, half - hw - 10))};
      cross.push(c);
      return c;
    };
    var lastI = list.length - 1;
    for(var j = 0; j < lastI; j++){
      var c = addCross(j), from = j === 0 ? (side[1] ? -40 : VW + 40) : xs[side[j]], to = xs[side[j+1]];
      if(j === 0) P.push({x: from, y: c.y});
      else P.push({x: from, y: c.y, r: c.r});
      if(j === lastI - 1 && MODE === 4 && ta){
        // последний переход приводит к кнопкам связи и стрелкой указывает на Telegram
        var tx = ta.l + (ta.r - ta.l)*0.5;
        if(narrow){
          var ml2 = q('#lead .msg-l'), yb = ml2 ? (SNV.abs(ml2).b + ta.t)/2 : ta.t - 14;
          P.push({x: to, y: c.y, r: c.r});
          P.push({x: to, y: yb, r: 10});
          P.push({x: tx, y: yb, r: 10});
          P.push({x: tx, y: ta.t - 3});
        } else {
          P.push({x: tx, y: c.y, r: c.r});
          P.push({x: tx, y: ta.t - 10});
        }
        break;
      }
      P.push({x: to, y: c.y, r: c.r});
    }
    if(MODE === 5 && link) fi = footInfo(ft, link);
    if(MODE === 5){
      var sl = side[lastI], cF = addCross(lastI);
      // подвал непрозрачный и лежит над нижним слоем, поэтому от последнего поворота лента рисуется сверху
      yFront = cF.y - cF.r - 2;
      P.push({x: xs[sl], y: cF.y, r: cF.r});
      if(fi){
        if(narrow){
          if(!sl) P.push({x: xs[1], y: cF.y, r: cF.r});
          var bk = 10;
          knot(P, xs[1], fi.L.t - 10 - hwV - Math.PI*bk, bk);
        } else {
          P.push({x: fi.cx, y: cF.y, r: cF.r});
          var yTop = cF.y + cF.r + 8;
          var kb = Math.max(10, Math.min(32, (fi.fc.t - 14 - fi.hwE - yTop)/Math.PI));
          knot(P, fi.cx, yTop, kb);
        }
        hook(P, fi); CUR = fi;
      } else P.push({x: xs[1 - sl], y: cF.y});
    }

    var tags = resample(rounded(P, R0));
    var Wv = hwV/hw;
    var y0 = C[1].sec.t, iOff = list.findIndex(function(s){ return s.id === 'offer'; }), y1 = iOff > 0 ? C[iOff].sec.t : YM[N-1];
    for(var n = 0; n < N; n++){
      var hz = smooth((Math.abs(NY[n]) - 0.55)/0.4);
      HZ[n] = hz;
      W[n] = Wv + (1 - Wv)*hz;
      var best = 0, bd = Infinity;
      for(var k = 0; k < cross.length; k++){ var d = Math.abs(Y[n] - cross[k].y); if(d < bd){ bd = d; best = k; } }
      CI[n] = best; ROOMC[n] = cross[best].room; ROOM[n] = roomV;
      ENV[n] = smooth(n*STEP/220);
      LY[n] = YM[n] >= yFront ? 0 : 1;
      R1[n] = 1; R2[n] = 1;
      if(MODE === 4){
        var qq = Math.pow(1 - smooth((Y[n] - y0)/Math.max(1, y1 - y0)), 1.3)*(1 - hz)*(narrow ? 0.5 : 1);
        R1[n] = 1 + qq*(0.13*nz(n*STEP, 1) + 0.08*nh(n*STEP, 3));
        R2[n] = 1 + qq*(0.13*nz(n*STEP, 5) + 0.08*nh(n*STEP, 7));
      }
    }
    // вариант 4: перед «Услугами и ценами» лента переворачивается на вертикали и с ребра выходит уже оранжевой
    if(MODE === 4 && iOff > 1){
      var ya = cross[iOff - 2] ? cross[iOff - 2].y : C[iOff - 1].sec.t, yb2 = cross[iOff - 1] ? cross[iOff - 1].y : C[iOff - 1].sec.b;
      var yT = (ya + yb2)/2, span = Math.min(narrow ? 160 : 240, (yb2 - ya)*0.4), iT0 = -1, iT1 = -1;
      for(n = 0; n < N; n++){
        if(iT0 < 0 && Y[n] >= yT - span/2 && HZ[n] < 0.05 && Y[n] > ya) iT0 = n;
        if(iT0 >= 0 && Y[n] >= yT + span/2){ iT1 = n; break; }
      }
      if(iT0 >= 0 && iT1 > iT0){
        for(n = 0; n < N; n++){
          TH[n] = n < iT0 ? 0 : n > iT1 ? Math.PI : Math.PI*smooth((n - iT0)/(iT1 - iT0));
          CT[n] = TH[n] > Math.PI/2 ? 1 : 0;
        }
      }
    }
    lift = null;
    if(CUR && tags.k0 != null){
      var iK0 = Math.min(N-1, tags.k0), iEnd = N - 1, iLow = tags.k2 || iK0, yl = -1;
      for(n = tags.k2 || iK0; n < N; n++) if(Y[n] > yl){ yl = Y[n]; iLow = n; }
      var iF = Math.max(0, iK0 - Math.round((narrow ? 120 : 260)/STEP));
      var wE = CUR.hwE/hw, wT = Math.min(wE, 1.8*CUR.s/hw);
      if(narrow) wE = Math.min(wE, Wv);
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
    // ключ прокрутки: горизонтальные переходы тоже занимают прокрутку, лента не перескакивает через стык рывком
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
    var w = Math.max(4, Math.round(VH*0.22/HSSTEP));
    HS = boxBlur(boxBlur(raw, w), w); HS0 = yy0;
    KW = 2*Math.PI/(narrow ? 200 : 360);
    layoutText(tags);
    ready = true;
    if(reduce) head = TOTAL;
    kick();
  }

  // Надписи только на горизонтальных переходах: целые фразы по центру перехода, слева направо при любом направлении ленты.
  function layoutText(tags){
    glyphs = []; units = [];
    fs = narrow ? 13 : Math.round(hw*0.72);
    gF.font = '800 ' + fs + 'px Montserrat, sans-serif';
    var ls = fs*0.08, cache = {};
    var cw = function(ch){ return cache[ch] || (cache[ch] = gF.measureText(ch).width + ls); };
    var width = function(str){ var s = 0; for(var i = 0; i < str.length; i++) s += cw(str[i]); return s - ls; };
    var stop = CUR && tags.k0 != null ? tags.k0 : N - 1;
    var edge = narrow ? 10 : 24;
    var ok = function(n){ return n <= stop && HZ[n] > 0.985 && W[n] > 0.97 && X[n] > edge && X[n] < VW - edge; };
    var n = 0;
    while(n < N){
      if(!ok(n)){ n++; continue; }
      var a = n; while(n < N && ok(n)) n++;
      var b = n - 1, pad = hw*1.1, sA = a*STEP + pad, sB = b*STEP - pad, len = sB - sA;
      if(len < fs*5) continue;
      var mid = (a + b) >> 1, left = NY[mid] < 0, cr = cross[CI[mid]];
      var opts = MODE === 4 ? [THEME[cr.id] || 'KLIQ'] : TEXT5;
      var str = null, uw = 0;
      for(var o = 0; o < opts.length; o++){ var wd = width(opts[o]); if(wd <= len){ str = opts[o]; uw = wd; break; } }
      if(!str) continue;
      var gapU = fs*3.6, maxC = narrow ? 1 : 3;
      var copies = Math.max(1, Math.min(maxC, Math.floor((len + gapU)/(uw + gapU))));
      var total = copies*uw + (copies - 1)*gapU, p = (len - total)/2;
      var at = function(pp){ return left ? sB - pp : sA + pp; };
      for(var k = 0; k < copies; k++){
        var u = {sEnd: -Infinity, sBeg: Infinity};
        units.push(u);
        var ui = units.length - 1;
        if(k > 0) glyphs.push({s: at(p - gapU/2), c: '', dot: 1, f: left, u: ui, u2: ui - 1});
        for(var i = 0; i < str.length; i++){
          var gw = cw(str[i]);
          if(str[i] !== ' '){ var sp = at(p + (gw - ls)/2); glyphs.push({s: sp, c: str[i], f: left, u: ui}); u.sEnd = Math.max(u.sEnd, sp); u.sBeg = Math.min(u.sBeg, sp); }
          p += gw;
        }
        p += gapU - ls;
      }
    }
    glyphs.sort(function(p1, p2){ return p1.s - p2.s; });
  }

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
    var y = scrollY + VH*LINE;
    var c = Math.max(0, Math.min(HS.length - 1, (y + VH*0.1 - HS0)/HSSTEP)), c0 = Math.floor(c), c1 = Math.min(HS.length - 1, c0 + 1);
    var hs = HS[c0] + (HS[c1] - HS[c0])*(c - c0);
    if(y + hs <= K0[0]) return 0;
    var t = idxAtK(y + hs)*STEP;
    // у самого низа страницы лента дотягивается до конца
    var eb = smooth((scrollY - (maxS - VH*0.3))/(VH*0.3)); t += Math.max(0, TOTAL - t)*eb;
    return t;
  }

  var CC = {};
  function keyOf(i, cm){
    var f = Math.min(1, 0.45*(1 - cm));
    return (MODE === 4 ? CT[i] : 0)*16 + Math.round(f*15);
  }
  function colorOf(key){
    if(CC[key]) return CC[key];
    var b = MODE === 5 || key >= 16 ? ORANGE : BLUE, k = 1 - 0.5*((key % 16)/15);
    return (CC[key] = 'rgb(' + Math.round(b[0]*k) + ',' + Math.round(b[1]*k) + ',' + Math.round(b[2]*k) + ')');
  }

  var G = null;
  function geometry(){
    G = null;
    if(!ready || head < STEP) return;
    var hi = Math.min(N-1, Math.floor(head/STEP));
    var i0 = idxAtY(scrollY - 160), i1 = Math.min(hi, idxAtY(scrollY + VH + 160));
    if(hi > i1 && Y[hi] - scrollY < VH + 160) i1 = hi;
    if(i1 <= i0) return;
    var g = {hi: hi, e1x: [], e1y: [], e2x: [], e2y: [], cx: [], cy: [], c: [], id: [], nx: [], ny: []};
    var live = MODE === 5 && !reduce;
    for(var i = i0; i <= i1; i++){
      var d = (hi - i)*STEP, off = d < 200 ? wob*Math.pow(1 - d/200, 2) : 0, th = TH[i];
      if(live){
        // по полю лента колышется волной, а переход целиком пружинит вверх-вниз и остаётся ровным, чтобы надпись читалась
        var hz = HZ[i];
        off += amp*ENV[i]*((1 - hz)*ROOM[i]*Math.sin(i*STEP*KW - phase) + hz*ROOMC[i]*Math.sin(phase*1.15 + CI[i]*1.7));
        th += amp*ENV[i]*(1 - hz)*(narrow ? 0.3 : 0.5)*Math.sin(i*STEP*KW*0.6 - phase*0.8);
      }
      if(MODE === 5) th = Math.max(-Math.PI*0.47, Math.min(Math.PI*0.47, th));
      g.cx.push(X[i] + NX[i]*off); g.cy.push(Y[i] - scrollY + NY[i]*off); g.c.push(Math.cos(th)); g.id.push(i);
    }
    var L = g.id.length;
    for(var k = 0; k < L; k++){
      var nx = NX[g.id[k]], ny = NY[g.id[k]];
      if(live){
        var a = Math.max(0, k - 2), b = Math.min(L - 1, k + 2), tx = g.cx[b] - g.cx[a], ty = g.cy[b] - g.cy[a], l = Math.hypot(tx, ty);
        if(l > 0.5){ nx = -ty/l; ny = tx/l; }
      }
      var j = g.id[k], w = hw*W[j]*g.c[k], w1 = w*R1[j], w2 = w*R2[j];
      g.nx.push(nx); g.ny.push(ny);
      g.e1x.push(g.cx[k] + nx*w1); g.e1y.push(g.cy[k] + ny*w1); g.e2x.push(g.cx[k] - nx*w2); g.e2y.push(g.cy[k] - ny*w2);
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
    p.closePath();
  }

  // широкая тень дорогая в полном размере, поэтому её размытие считается на холсте в четверть размера
  var LS = 0.25, lc = document.createElement('canvas'), lx = lc.getContext('2d');
  function shadeLow(c, path, blur, oy, alpha){
    var w = Math.ceil(VW*LS) + 2, h = Math.ceil(VH*LS) + 2;
    if(lc.width !== w || lc.height !== h){ lc.width = w; lc.height = h; } else lx.clearRect(0, 0, w, h);
    lx.save();
    lx.shadowColor = 'rgba(12,13,15,' + alpha.toFixed(3) + ')';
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

  function clear(c){ c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, VW, VH); }

  // мягкая тень без самой фигуры: фигура уводится за край, на холст попадает только тень
  function shade(c, path, blur, oy, alpha){
    c.save();
    c.shadowColor = 'rgba(12,13,15,' + alpha.toFixed(3) + ')';
    c.shadowBlur = blur*dpr; c.shadowOffsetX = 10000*dpr; c.shadowOffsetY = oy*dpr;
    c.translate(-10000, 0); c.fillStyle = '#000'; c.fill(path);
    c.restore();
  }

  function unitAlpha(u){
    if(reduce) return 1;
    return smooth((head - units[u].sEnd - hw*0.6)/(hw*2.4));
  }

  function paintRun(c, r){
    var g = G, e = ends(r), k, path = null, key = -1;
    var flush = function(){ if(path){ c.fillStyle = colorOf(key); c.fill(path); } };
    for(k = e.t; k < e.m; k++){
      var a = r[k], b = r[Math.min(e.m, k + 2)], kk = keyOf(g.id[a], Math.abs((g.c[a] + g.c[r[k+1]])/2));
      if(kk !== key){ flush(); path = new Path2D(); key = kk; }
      path.moveTo(g.e1x[a], g.e1y[a]); path.lineTo(g.e1x[b], g.e1y[b]); path.lineTo(g.e2x[b], g.e2y[b]); path.lineTo(g.e2x[a], g.e2y[a]); path.closePath();
    }
    flush();
    var j;
    if(e.isTail){
      var tt = r[e.t], pt = new Path2D();
      pt.moveTo(g.e1x[r[0]], g.e1y[r[0]]); for(j = 1; j <= e.t; j++) pt.lineTo(g.e1x[r[j]], g.e1y[r[j]]); pt.lineTo(g.cx[tt], g.cy[tt]); pt.closePath();
      pt.moveTo(g.e2x[r[0]], g.e2y[r[0]]); for(j = 1; j <= e.t; j++) pt.lineTo(g.e2x[r[j]], g.e2y[r[j]]); pt.lineTo(g.cx[tt], g.cy[tt]); pt.closePath();
      c.fillStyle = colorOf(keyOf(g.id[tt], 1)); c.fill(pt);
    }
    if(e.isHead){
      var mm = r[e.m], h = r[e.n-1], ph = new Path2D();
      ph.moveTo(g.e1x[mm], g.e1y[mm]); ph.lineTo(g.cx[h], g.cy[h]); ph.lineTo(g.e2x[mm], g.e2y[mm]); ph.closePath();
      c.fillStyle = colorOf(keyOf(g.id[mm], 1)); c.fill(ph);
    }
    // блик у края ленты, в стороне от надписи; у варианта 4 к концу страницы он ярче
    var mid = g.id[r[r.length >> 1]], gl = MODE === 4 ? 0.45 + 0.55*smooth((Y[mid] - Y[0])/Math.max(1, YM[N-1] - Y[0])) : 1;
    var sh = new Path2D(), spec = new Path2D(), pen = false;
    for(k = e.t; k < e.m; k++){
      var p0 = r[k], p1 = r[k+1], f0 = (g.e1x[p0] - g.cx[p0]), f0y = (g.e1y[p0] - g.cy[p0]), f1 = (g.e1x[p1] - g.cx[p1]), f1y = (g.e1y[p1] - g.cy[p1]);
      sh.moveTo(g.cx[p0] + f0*0.6, g.cy[p0] + f0y*0.6); sh.lineTo(g.cx[p1] + f1*0.6, g.cy[p1] + f1y*0.6);
      sh.lineTo(g.cx[p1] + f1*0.9, g.cy[p1] + f1y*0.9); sh.lineTo(g.cx[p0] + f0*0.9, g.cy[p0] + f0y*0.9); sh.closePath();
      if(pen) spec.lineTo(g.cx[p1] + f1*0.76, g.cy[p1] + f1y*0.76); else { spec.moveTo(g.cx[p0] + f0*0.76, g.cy[p0] + f0y*0.76); pen = true; }
    }
    c.fillStyle = 'rgba(255,255,255,' + (0.11*gl).toFixed(3) + ')'; c.fill(sh);
    if(!narrow){ c.strokeStyle = 'rgba(255,255,255,' + (0.36*gl).toFixed(3) + ')'; c.lineWidth = 1.1; c.lineCap = 'round'; c.stroke(spec); }
    // тонкая кромка вместо жирного контура
    var ed = new Path2D();
    ed.moveTo(g.e1x[r[e.t]], g.e1y[r[e.t]]); for(k = e.t + 1; k <= e.m; k++) ed.lineTo(g.e1x[r[k]], g.e1y[r[k]]);
    ed.moveTo(g.e2x[r[e.t]], g.e2y[r[e.t]]); for(k = e.t + 1; k <= e.m; k++) ed.lineTo(g.e2x[r[k]], g.e2y[r[k]]);
    c.strokeStyle = 'rgba(12,13,15,.28)'; c.lineWidth = narrow ? 0.6 : 0.9; c.stroke(ed);

    if(glyphs.length){
      c.font = '800 ' + fs + 'px Montserrat, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = PAPER;
      var sLo = g.id[r[0]]*STEP, sHi = g.id[r[r.length-1]]*STEP;
      var lo = 0, hi2 = glyphs.length;
      while(lo < hi2){ var md = (lo + hi2) >> 1; if(glyphs[md].s < sLo) lo = md + 1; else hi2 = md; }
      var k0 = g.id[0];
      for(var gi = lo; gi < glyphs.length && glyphs[gi].s < sHi; gi++){
        var G1 = glyphs[gi], al = G1.dot ? Math.min(unitAlpha(G1.u), unitAlpha(G1.u2)) : unitAlpha(G1.u);
        if(al <= 0.01) continue;
        var fl = G1.s/STEP, la = Math.max(0, Math.min(g.id.length - 1, Math.floor(fl) - k0)), lb = Math.min(g.id.length - 1, la + 1), fr = fl - Math.floor(fl);
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.globalAlpha = al;
        c.translate(g.cx[la] + (g.cx[lb] - g.cx[la])*fr, g.cy[la] + (g.cy[lb] - g.cy[la])*fr);
        c.rotate(Math.atan2(-g.nx[la], g.ny[la]) + (G1.f ? Math.PI : 0));
        if(G1.dot){ c.beginPath(); c.arc(0, 0, fs*0.14, 0, Math.PI*2); c.fill(); }
        else c.fillText(G1.c, 0, fs*0.05);
      }
      c.globalAlpha = 1;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function paintAll(c, layer){
    var parts = lift ? [[0, lift[0]], [lift[0], lift[1]], [lift[1], N]] : [[0, N]];
    parts.forEach(function(pt, pi){
      runs(layer, pt[0], pt[1]).forEach(function(r){
        if(lift && pi === 1){
          var p = new Path2D(); outline(p, r);
          shade(c, p, narrow ? 3 : 7, narrow ? 1.5 : 4, 0.35);
        }
        paintRun(c, r);
      });
    });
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
    c.shadowColor = 'rgba(42,14,0,.34)'; c.shadowBlur = 7*dpr*k; c.shadowOffsetX = 1.5*dpr*k; c.shadowOffsetY = 3.5*dpr*k;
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
    var a = MODE === 5 ? Math.min(1, Math.abs(amp)) : 0;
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
      if(narrow){ shade(L[0], all, 2, 1, 0.2); shadeLow(L[0], all, 7 + 6*a, 3 + 3*a, 0.13); }
      else { shade(L[0], all, 4 + 4*a, 2 + 3*a, 0.22); shadeLow(L[0], all, 16 + 20*a, 9 + 14*a, 0.16 - 0.05*a); }
      L[0].restore();
      paintAll(L[0], L[1]);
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
      var K = 90, Cd = 2*Math.sqrt(K);
      vel += (K*(tg - head) - Cd*vel)*dt; head += vel*dt;
      // при быстрой прокрутке голова не отстаёт за верх экрана — лента всё время в кадре
      var lag = tg - VH*0.42;
      if(head < lag){ head = lag; vel = Math.max(vel, 0); }
      if(head < 0){ head = 0; vel = 0; }
      if(head > TOTAL){ head = TOTAL; vel = 0; }
      var wt = Math.max(-hwV*0.45, Math.min(hwV*0.45, -vel*0.006));
      wobV += (110*(wt - wob) - 2*Math.sqrt(110)*0.55*wobV)*dt; wob += wobV*dt;
      busy = Math.abs(tg - head) > 0.3 || Math.abs(vel) > 0.5 || Math.abs(wob) > 0.05 || Math.abs(wobV) > 0.2;
      if(MODE === 5){
        // скорость прокрутки раскачивает ленту; пружина с малым затуханием — после остановки лента ещё пару раз качнётся и успокоится
        vs += ((dy/dt) - vs)*Math.min(1, dt*10);
        var at = Math.min(1, Math.abs(vs)/2200), KA = 38, CA = 2*Math.sqrt(KA)*0.3;
        ampV += (KA*(at - amp) - CA*ampV)*dt; amp += ampV*dt;
        amp = Math.max(-1.2, Math.min(1.2, amp));
        phase += dt*(1.6 + 4.5*Math.abs(amp));
        busy = busy || Math.abs(amp) > 0.004 || Math.abs(ampV) > 0.004 || Math.abs(vs) > 2;
      }
      if(units.length && !busy) for(var u = 0; u < units.length; u++){ var ua = unitAlpha(u); if(ua > 0.01 && ua < 0.99){ busy = true; break; } }
    }
    if(CUR){
      var span = narrow ? 30 : 56;
      cursorK = smooth((head - (TOTAL - span))/span);
      if(head >= TOTAL - 2 && !clickT){ clickT = now; if(link) link.classList.add('snv-hit'); }
      if(head < TOTAL - 40 && clickT){ clickT = 0; if(link) link.classList.remove('snv-hit'); }
      if(clickT && now - clickT < 1200) busy = true;
    }
    draw(now);
    if(busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function kick(){ if(!raf) raf = requestAnimationFrame(frame); }

  window.addEventListener('scroll', kick, {passive: true});
  SNV.watch(build);
  build();
})();
