/* Варианты 4 и 5 — развитие ленты-трассы (вариант 1): тот же путь по полям, нырки под офис и ряды карточек.
   4 — «лента меняется по блокам»: слова на ленте по теме блока, цвет перетекает чёрный → синий → оранжевый,
       а сама лента к концу страницы из чуть неровной становится ровной и аккуратной.
   5 — «живая лента»: колышется и пружинит от скорости прокрутки, в подвале завязывается петлёй
       и превращается в курсор KLIQ, который кликает по ссылке «Бесплатный разбор».
   Без жирных контуров: объём дают мягкие тени, затенение на поворотах и блик. */
(function(){
  'use strict';
  if(!window.SNV || (SNV.v !== 4 && SNV.v !== 5)) return;
  var MODE = SNV.v, reduce = SNV.reduce;
  var STEP = 4;
  var INK = [12, 13, 15], BLUE = [11, 62, 233], ORANGE = [255, 91, 2], PAPER = '246,242,236';
  var THEME = {
    problems: 'ХАОС · НЕТ ЗАЯВОК',
    process: 'КОМАНДА В РАБОТЕ',
    services: 'СОЦСЕТИ · САЙТ · КАРТЫ',
    how: 'ПЛАН · ПОСТЫ · ОТЧЁТЫ',
    guarantee: 'ПРОЦЕСС · ОТЧЁТНОСТЬ',
    about: 'ОДИН ОТВЕТСТВЕННЫЙ',
    price: 'ЗАЯВКИ · КЛИЕНТЫ',
    faq: 'ВОПРОСЫ · ОТВЕТЫ',
    lead: 'ЗАЯВКИ · КЛИЕНТЫ'
  };
  var SEP = '     ';
  var TEXT5 = 'KLIQ  —  МАРКЕТИНГ, КОТОРЫЙ ДВИГАЕТ БИЗНЕС  —  ';
  var CURSOR = new Path2D('M3 2 L3 19.5 L7.6 15.2 L10.6 22 L13.9 20.6 L10.9 13.9 L17.4 13.6 Z');

  function mk(cls){ var c = document.createElement('canvas'); c.className = 'sn1-cv ' + cls; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); return c; }
  var cvB = mk('sn1-back'), cvF = mk('sn1-front');
  var gB = cvB.getContext('2d'), gF = cvF.getContext('2d');

  var X, Y, YM, NX, NY, TH, LY, AO, K0, W, CT, QR, R1, R2, JL, ROOM, ENV;
  var N = 0, TOTAL = 0, hw = 20, narrow = false, glyphs = [], fs = 12, dpr = 1, VW = 0, VH = 0, HDR = 0, maxS = 0;
  var HS = null, HS0 = 0, HSSTEP = 8, LINE = 0.62, KW = 0.02;
  var head = 0, vel = 0, wob = 0, wobV = 0, last = 0, raf = 0, ready = false;
  var amp = 0, ampV = 0, phase = 0, vs = 0, lastY = scrollY;
  var secs = [], lift = null, CUR = null, link = null, clickT = 0, cursorK = 0;

  function q(sel){ return document.querySelector(sel); }
  function smooth(e){ e = Math.max(0, Math.min(1, e)); return e*e*(3-2*e); }
  function nz(s, k){ return Math.sin(s*0.021 + k)*0.6 + Math.sin(s*0.053 + k*2.3)*0.4; }
  function nh(s, k){ return Math.sin(s*0.17 + k)*0.55 + Math.sin(s*0.41 + k*1.7)*0.45; }
  function mix(a, b, t){ return [a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t, a[2] + (b[2]-a[2])*t]; }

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
    X = F(); Y = F(); YM = F(); NX = F(); NY = F(); TH = F(); AO = F(); W = F(); CT = F(); QR = F(); R1 = F(); R2 = F(); JL = F(); ROOM = F(); ENV = F();
    LY = new Uint8Array(N); K0 = new Float64Array(N);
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

  function secAt(y){
    for(var i = 0; i < secs.length; i++) if(y >= secs[i].t && y < secs[i].b) return secs[i].id;
    return '';
  }

  function build(){
    VW = document.documentElement.clientWidth; VH = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    [cvB, cvF].forEach(function(c){ c.width = Math.round(VW*dpr); c.height = Math.round(VH*dpr); c.style.width = VW + 'px'; c.style.height = VH + 'px'; });
    narrow = SNV.narrow();
    maxS = document.documentElement.scrollHeight - VH;
    var hd = q('.hdr'); HDR = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    var list = [].slice.call(document.querySelectorAll('body > section'));
    secs = list.map(function(s){ var a = SNV.abs(s); return {id: s.id, t: a.t, b: a.b}; });
    var P = [], rolls = [], occ = [], fi = null, i, s;
    var tg = q('#lead .msgbtn'), ta = tg ? SNV.abs(tg) : null;
    var ft = q('body > footer');
    link = ft ? [].filter.call(ft.querySelectorAll('a'), function(a){ return /бесплатный разбор/i.test(a.textContent); })[0] || null : null;
    CUR = null;
    var proc = q('#process'), ab = q('#about');
    var yA = proc ? SNV.abs(proc).b : 0, yB = ab ? SNV.abs(ab).b : 0, cw = VH*0.3;
    if(narrow){
      // на телефоне лента целиком под содержимым: видна в полях и между блоками, на карточки не ложится
      hw = 6.5;
      var xl = 8, xr = VW - 8, side = 1, f = SNV.abs(list[1]);
      P.push({x: xr, y: f.t + 30});
      for(i = 1; i < list.length; i++){
        s = SNV.abs(list[i]);
        if(list[i].id === 'lead'){
          if(MODE === 5 && link) fi = footInfo(ft, link);
          if(fi){
            if(!side){ P.push({x: xl, y: s.b - 44, r: 40}); P.push({x: xr, y: s.b + 44, r: 40}); }
            var bk = 10;
            knot(P, xr, fi.L.t - 10 - hw - Math.PI*bk, bk);
            hook(P, fi); CUR = fi;
          } else if(ta){
            var yt = ta.t - 40, txm = ta.l + (ta.r - ta.l)*0.5;
            P.push({x: side ? xr : xl, y: yt, r: 24});
            P.push({x: txm, y: yt, r: 24});
            P.push({x: txm, y: ta.t - 8});
          } else P.push({x: side ? xr : xl, y: s.b - 60});
          break;
        }
        var x0 = side ? xr : xl, x1 = side ? xl : xr;
        P.push({x: x0, y: s.b - 44, r: 40}); P.push({x: x1, y: s.b + 44, r: 40});
        side = 1 - side;
      }
    } else {
      var row = SNV.abs(q('#services .svc'));
      var ml = row.l, mr = VW - row.r;
      hw = Math.max(9, Math.min(22, Math.min(ml, mr)*0.2));
      var xL = ml/2, xR = VW - mr/2;
      var sw = Math.max(0, Math.min(10, (Math.min(ml, mr) - 2*hw)/2 - 18));
      var R = Math.min(70, Math.min(ml, mr)*0.55);
      var cur = {x: xL, y: 0};
      var run = function(x, y0, y1){
        var len = y1 - y0, n = Math.max(1, Math.round(len/380));
        for(var k = 1; k < n; k++) P.push({x: x + (k % 2 ? sw : -sw)*(x < VW/2 ? 1 : -1), y: y0 + len*k/n, r: 150});
        if(len > 420){
          var m = Math.max(1, Math.round(len/900));
          for(var z = 0; z < m; z++) rolls.push({y: y0 + len*(z + .5)/m, span: Math.min(360, len/m*0.6), k: rolls.length % 2 ? -1 : 1});
        }
      };
      var centers = {};
      var dive = function(el, fromX, toX, key){
        var a = SNV.abs(el), yc = (a.t + a.b)/2;
        occ.push(a);
        run(fromX, cur.y, yc - R);
        P.push({x: fromX, y: yc, r: R}); P.push({x: toX, y: yc, r: R});
        cur = {x: toX, y: yc}; centers[key] = yc;
      };
      var pr = SNV.abs(q('#problems'));
      P.push({x: xL, y: pr.t + 34});
      cur = {x: xL, y: pr.t + 34};
      var kof = proc && proc.querySelector('.kof'), yOut = 0;
      if(kof){
        var ps = SNV.abs(proc), ka = SNV.abs(kof), kw = ka.r - ka.l, kh = ka.b - ka.t;
        occ.push(ka);
        var yIn = ka.t + Math.max(hw + 18, Math.min(60, kh*0.08));
        run(xL, cur.y, yIn - R);
        P.push({x: xL, y: yIn, r: R});
        P.push({x: ka.l + kw*0.3, y: yIn, r: 160});
        var xOut = ka.l + kw*0.8;
        P.push({x: xOut, y: ka.t + kh*0.55, r: 200});
        yOut = Math.min(ka.b + Math.max(hw + 6, (ps.b - ka.b)*0.5), ps.b - 4);
        var rr = Math.max(10, Math.min(R, yOut - ka.b - 4));
        P.push({x: xOut, y: yOut, r: rr});
        P.push({x: xR, y: yOut, r: rr});
        cur = {x: xR, y: yOut};
      }
      var sv = q('#services .svc'); if(sv) dive(sv, xR, xL, 'svc');
      var h4 = q('#how .four'); if(h4) dive(h4, xL, xR, 'how');
      var cm = q('#guarantee .cmp'); if(cm) dive(cm, xR, xL, 'cmp');
      var p4 = q('#price .four'); if(p4) dive(p4, xL, xR, 'price');
      // смена цвета — на вертикальных спусках, там же лента поворачивается к зрителю ребром
      if(yOut && centers.svc){ yA = (yOut + centers.svc - R)/2; cw = Math.min(VH*0.3, (centers.svc - R - yOut)/2); }
      if(centers.cmp && centers.price){ yB = (centers.cmp + centers.price - R)/2; cw = Math.min(cw, (centers.price - R - centers.cmp)/2); }
      if(MODE === 4){
        rolls.push({y: yA, span: Math.min(340, cw*2), k: 1, m: 1.45});
        rolls.push({y: yB, span: Math.min(340, cw*2), k: -1, m: 1.45});
      }
      if(MODE === 5 && link) fi = footInfo(ft, link);
      if(fi){
        var yH = fi.fa.t + Math.max(hw + 14, (fi.fc.t - fi.fa.t)*0.18);
        run(xR, cur.y, yH - R);
        P.push({x: xR, y: yH, r: R});
        P.push({x: fi.cx, y: yH, r: R});
        var yTop = yH + R + 8;
        var b = Math.max(10, Math.min(32, (fi.fc.t - 14 - fi.hwE - yTop)/Math.PI));
        knot(P, fi.cx, yTop, b);
        hook(P, fi); CUR = fi;
      } else if(ta){
        var tx = ta.l + (ta.r - ta.l)*0.5, yEnd = ta.t - 16, yTurn = yEnd - R - hw*1.6;
        run(xR, cur.y, yTurn - R);
        P.push({x: xR, y: yTurn, r: R});
        P.push({x: tx, y: yTurn, r: R});
        P.push({x: tx, y: yEnd});
      }
    }
    var tags = resample(rounded(P, 60));
    var maxRoll = narrow ? 0 : Math.PI*0.3;
    var pr0 = secs[1] ? secs[1].t : 0, prc = q('#price'), pr1 = prc ? SNV.abs(prc).t : TOTAL;
    var roomX = 1.5;
    if(!narrow){ var rw = SNV.abs(q('#services .svc')); roomX = Math.max(4, Math.min(36, Math.min(rw.l, VW - rw.r)/2 - hw - 12)); }
    var jit = narrow ? 0.5 : 1;
    for(var n = 0; n < N; n++){
      var th = 0;
      for(var t = 0; t < rolls.length; t++){
        var z = rolls[t], e = (Y[n] - (z.y - z.span/2))/z.span;
        if(e > 0 && e < 1) th = z.k*maxRoll*(z.m || 1)*Math.sin(Math.PI*smooth(e));
      }
      TH[n] = th;
      var back = 0, ao = 0;
      for(var o = 0; o < occ.length; o++){
        var a = occ[o];
        if(Y[n] > a.t + 2 && Y[n] < a.b - 2){
          if(X[n] > a.l - 4 && X[n] < a.r + 4) back = 1;
          var dx = X[n] < a.l ? a.l - X[n] : (X[n] > a.r ? X[n] - a.r : 0);
          if(dx < 56) ao = Math.max(ao, 1 - dx/56);
        }
        if(X[n] > a.l + 2 && X[n] < a.r - 2){
          if(Y[n] > a.t - 4 && Y[n] < a.b + 4) back = 1;
          var dy = Y[n] < a.t ? a.t - Y[n] : (Y[n] > a.b ? Y[n] - a.b : 0);
          if(dy < 56) ao = Math.max(ao, 1 - dy/56);
        }
      }
      LY[n] = narrow ? 1 : back; AO[n] = ao;
      W[n] = 1;
      var sN = n*STEP;
      if(MODE === 4){
        CT[n] = smooth((Y[n] - (yA - cw))/(2*cw)) + smooth((Y[n] - (yB - cw))/(2*cw));
        var qq = Math.pow(1 - smooth((Y[n] - pr0)/Math.max(1, pr1 - pr0)), 1.3);
        QR[n] = qq;
        R1[n] = 1 + qq*jit*(0.13*nz(sN, 1) + 0.08*nh(sN, 3));
        R2[n] = 1 + qq*jit*(0.13*nz(sN, 5) + 0.08*nh(sN, 7));
        JL[n] = qq*jit*3.2*nz(sN*1.3, 2);
      } else {
        R1[n] = 1; R2[n] = 1;
        var nx2 = NX[n]*NX[n];
        ROOM[n] = LY[n] && !narrow ? 10 : roomX*nx2 + (narrow ? 1.5 : 7)*(1 - nx2);
        ENV[n] = smooth(sN/220);
      }
    }
    lift = null;
    if(CUR && tags.k0 != null){
      var iK0 = Math.min(N-1, tags.k0), iEnd = N - 1, iLow = tags.k2 || iK0, yl = -1;
      for(n = tags.k2 || iK0; n < N; n++) if(Y[n] > yl){ yl = Y[n]; iLow = n; }
      var iF = Math.max(0, iK0 - Math.round((narrow ? 120 : 260)/STEP));
      var wE = CUR.hwE/hw, wT = Math.min(wE, 1.8*CUR.s/hw);
      for(n = iF; n < N; n++){
        if(n <= iK0) W[n] = 1 + (wE - 1)*smooth((n - iF)/Math.max(1, iK0 - iF));
        else if(n <= iLow) W[n] = wE;
        else W[n] = wE + (wT - wE)*smooth((n - iLow)/Math.max(1, iEnd - iLow));
        ENV[n] *= 1 - smooth((n - iF + 30)/30);
      }
      for(n = 0; n < iF; n++) ENV[n] *= 1 - smooth((Y[n] - (Y[iF] - 260))/200);
      if(tags.k1 != null && tags.k2 != null) lift = [tags.k1, tags.k2];
    }
    // ключ прокрутки: горизонтальным участкам отдаётся своя доля прокрутки, лента не перескакивает через ряды рывком
    var H = 0, Hn = new Float64Array(N);
    K0[0] = Y[0];
    for(n = 1; n < N; n++){ H += Math.abs(X[n] - X[n-1]); Hn[n] = H; K0[n] = Math.max(K0[n-1], YM[n] + H); }
    var y0 = Math.floor(Y[0]) - 2, y1 = Math.ceil(YM[N-1]) + VH, cnt = Math.ceil((y1 - y0)/HSSTEP) + 1;
    var raw = new Float64Array(cnt), idx = 0;
    for(var c = 0; c < cnt; c++){
      var yy = y0 + c*HSSTEP;
      while(idx < N - 1 && YM[idx] < yy) idx++;
      raw[c] = Hn[idx];
    }
    var w = Math.max(4, Math.round(VH*0.3/HSSTEP));
    HS = boxBlur(boxBlur(raw, w), w); HS0 = y0;
    KW = 2*Math.PI/(narrow ? 200 : 360);
    layoutText(tags);
    ready = true;
    if(reduce) head = TOTAL;
    kick();
  }

  // текст вдоль ленты. Там, где лента идёт справа налево, текст раскладывается с другого конца и не стоит вверх ногами.
  // В варианте 4 фраза берётся по блоку, через который идёт этот кусок ленты
  function layoutText(tags){
    glyphs = [];
    fs = narrow ? 8 : Math.round(hw*0.56);
    var font = '700 ' + fs + 'px Montserrat, sans-serif';
    gF.font = font;
    var ls = fs*0.16, pad = hw*1.6, segs = [], st = 0, n, ci = 0, cache = {};
    var cw = function(ch){ return cache[ch] || (cache[ch] = gF.measureText(ch).width + ls); };
    var left = function(i){ return NY[i] < -0.3; };
    var stop = CUR && tags.k0 != null ? tags.k0 : N;
    for(n = 1; n <= stop; n++) if(n === stop || left(n) !== left(st)){ segs.push([st, n - 1, left(st)]); st = n; }
    segs.forEach(function(sg){
      var a = sg[0]*STEP + pad, b = sg[1]*STEP - pad;
      if(sg[0] === 0) a = Math.max(a, hw*3);
      if(sg[1] === N - 1) b = Math.min(b, TOTAL - hw*3);
      var len = b - a;
      if(len < fs*4) return;
      var at = function(p){ return sg[2] ? b - p : a + p; };
      var put = function(p, ch){
        if(ch === ' ') return;
        var sp = at(p), i = Math.min(N - 1, Math.round(sp/STEP)), qq = MODE === 4 ? QR[i] : 0;
        glyphs.push({s: sp, c: ch, f: sg[2] ? 1 : 0, jr: qq*0.1*nh(sp, 11), jy: qq*1.5*nh(sp, 13), al: 0.74 + 0.26*(1 - qq)});
      };
      var used = 0;
      if(MODE === 4){
        while(used < len){
          var id = secAt(Y[Math.min(N - 1, Math.round(at(used)/STEP))]);
          var unit = (THEME[id] || 'KLIQ') + SEP;
          for(var k = 0; k < unit.length; k++){
            var gw = cw(unit[k]);
            if(used + gw > len){ used = len; break; }
            put(used + gw/2, unit[k]); used += gw;
          }
        }
      } else {
        while(true){
          var ch = TEXT5[ci % TEXT5.length], g2 = cw(ch);
          if(used + g2 > len) break;
          put(used + g2/2, ch); used += g2; ci++;
        }
      }
    });
    glyphs.sort(function(p, r){ return p.s - r.s; });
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
    if(y <= Y[0]) return 0;
    var c = Math.max(0, Math.min(HS.length - 1, (y - HS0)/HSSTEP)), c0 = Math.floor(c), c1 = Math.min(HS.length - 1, c0 + 1);
    var hs = HS[c0] + (HS[c1] - HS[c0])*(c - c0);
    var t = idxAtK(y + hs)*STEP;
    // у самого низа страницы лента дотягивается до курсора
    if(CUR){ var eb = smooth((scrollY - (maxS - VH*0.3))/(VH*0.3)); t += Math.max(0, TOTAL - t)*eb; }
    return t;
  }

  function base(ct){
    if(MODE === 5) return ORANGE;
    if(ct <= 1) return mix(INK, BLUE, ct);
    var u = ct - 1;
    return u < 0.5 ? mix(BLUE, INK, u*2) : mix(INK, ORANGE, (u - 0.5)*2);
  }
  var CC = {};
  function keyOf(i, cm){
    var f = Math.min(1, 0.6*(1 - cm) + 0.3*AO[i]);
    return (MODE === 4 ? Math.round(CT[i]*40) : 0)*16 + Math.round(f*15);
  }
  function colorOf(key){
    if(CC[key]) return CC[key];
    var b = base(Math.floor(key/16)/40), k = 1 - 0.58*((key % 16)/15);
    return (CC[key] = 'rgb(' + Math.round(b[0]*k) + ',' + Math.round(b[1]*k) + ',' + Math.round(b[2]*k) + ')');
  }

  var G = null;
  function geometry(){
    G = null;
    if(!ready || head < STEP) return;
    var hi = Math.min(N-1, Math.floor(head/STEP));
    var i0 = idxAtY(scrollY - 120), i1 = Math.min(hi, idxAtY(scrollY + VH + 120));
    if(CUR && hi > i1 && Y[hi] - scrollY < VH + 120) i1 = hi;
    if(i1 <= i0) return;
    var g = {hi: hi, e1x: [], e1y: [], e2x: [], e2y: [], cx: [], cy: [], c: [], id: [], nx: [], ny: []};
    var live = MODE === 5 && !reduce;
    for(var i = i0; i <= i1; i++){
      var d = (hi - i)*STEP, off = d < 200 ? wob*Math.pow(1 - d/200, 2) : 0, th = TH[i];
      if(live){
        off += amp*ROOM[i]*ENV[i]*Math.sin(i*STEP*KW - phase);
        th += amp*ENV[i]*(narrow ? 0.3 : 0.5)*Math.sin(i*STEP*KW*0.6 - phase*0.8);
      }
      if(MODE === 4) off += JL[i];
      th = Math.max(-Math.PI*0.47, Math.min(Math.PI*0.47, th));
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
    g.notch = Math.max(2, Math.round(hw*1.15/STEP));
    G = g;
  }

  function runs(layer, from, to){
    var out = [], cur = null, g = G;
    for(var k = 0; k < g.id.length; k++){
      var i = g.id[k];
      if(i < from || i > to){ cur = null; continue; }
      var on = layer < 0 || LY[i] === layer;
      if(!on && layer === 1 && ((i > 0 && LY[i-1] === 1) || (i < N-1 && LY[i+1] === 1))) on = true;
      if(!on){ cur = null; continue; }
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

  function clear(c){ c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, VW, VH); }

  // мягкая тень без самой фигуры: фигура уводится за край, на холст попадает только тень
  function shade(c, path, blur, oy, alpha){
    c.save();
    c.shadowColor = 'rgba(12,13,15,' + alpha.toFixed(3) + ')';
    c.shadowBlur = blur*dpr; c.shadowOffsetX = 10000*dpr; c.shadowOffsetY = oy*dpr;
    c.translate(-10000, 0); c.fillStyle = '#000'; c.fill(path);
    c.restore();
  }

  function paintRun(c, r, layer){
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
    // блик вдоль ленты: у варианта 4 он проявляется к концу страницы
    var mid = g.id[r[r.length >> 1]], qq = MODE === 4 ? QR[mid] : 0;
    var sh = new Path2D(), spec = new Path2D(), pen = false;
    for(k = e.t; k < e.m; k++){
      var p0 = r[k], p1 = r[k+1], f0 = (g.e1x[p0] - g.cx[p0]), f0y = (g.e1y[p0] - g.cy[p0]), f1 = (g.e1x[p1] - g.cx[p1]), f1y = (g.e1y[p1] - g.cy[p1]);
      sh.moveTo(g.cx[p0] + f0*0.18, g.cy[p0] + f0y*0.18); sh.lineTo(g.cx[p1] + f1*0.18, g.cy[p1] + f1y*0.18);
      sh.lineTo(g.cx[p1] + f1*0.64, g.cy[p1] + f1y*0.64); sh.lineTo(g.cx[p0] + f0*0.64, g.cy[p0] + f0y*0.64); sh.closePath();
      if(AO[g.id[p0]] > 0.4){ pen = false; continue; }
      if(pen) spec.lineTo(g.cx[p1] + f1*0.42, g.cy[p1] + f1y*0.42); else { spec.moveTo(g.cx[p0] + f0*0.42, g.cy[p0] + f0y*0.42); pen = true; }
    }
    c.fillStyle = 'rgba(255,255,255,' + (0.05 + 0.08*(1 - qq)).toFixed(3) + ')'; c.fill(sh);
    if(!narrow){ c.strokeStyle = 'rgba(255,255,255,' + (0.1 + 0.26*(1 - qq)).toFixed(3) + ')'; c.lineWidth = 1.1; c.lineCap = 'round'; c.stroke(spec); }
    // тонкая кромка вместо жирного контура
    var ed = new Path2D();
    ed.moveTo(g.e1x[r[e.t]], g.e1y[r[e.t]]); for(k = e.t + 1; k <= e.m; k++) ed.lineTo(g.e1x[r[k]], g.e1y[r[k]]);
    ed.moveTo(g.e2x[r[e.t]], g.e2y[r[e.t]]); for(k = e.t + 1; k <= e.m; k++) ed.lineTo(g.e2x[r[k]], g.e2y[r[k]]);
    c.strokeStyle = 'rgba(12,13,15,.32)'; c.lineWidth = narrow ? 0.6 : 0.9; c.stroke(ed);

    if(glyphs.length){
      c.font = '700 ' + fs + 'px Montserrat, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var sLo = g.id[r[0]]*STEP, sHi = Math.min(g.id[r[r.length-1]]*STEP, head - hw*2.2);
      var lo = 0, hi2 = glyphs.length;
      while(lo < hi2){ var md = (lo + hi2) >> 1; if(glyphs[md].s < sLo) lo = md + 1; else hi2 = md; }
      var k0 = g.id[0];
      for(var gi = lo; gi < glyphs.length && glyphs[gi].s < sHi; gi++){
        var G1 = glyphs[gi], fl = G1.s/STEP, idx = Math.round(fl), loc = idx - k0;
        if(loc < 0 || loc >= g.id.length || LY[idx] !== layer || AO[idx] > 0.55) continue;
        var cs = Math.abs(g.c[loc]);
        if(cs < 0.35) continue;
        // позиция между сэмплами, иначе буквы прилипают к шагу 4 px и интервалы гуляют
        var la = Math.max(0, Math.min(g.id.length - 1, Math.floor(fl) - k0)), lb = Math.min(g.id.length - 1, la + 1), fr = fl - Math.floor(fl);
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.globalAlpha = G1.al;
        c.translate(g.cx[la] + (g.cx[lb] - g.cx[la])*fr, g.cy[la] + (g.cy[lb] - g.cy[la])*fr); c.rotate(Math.atan2(-g.nx[loc], g.ny[loc]) + (G1.f ? Math.PI : 0) + G1.jr); c.scale(1, cs);
        c.fillStyle = 'rgb(' + PAPER + ')';
        c.fillText(G1.c, 0, fs*0.06 + G1.jy);
      }
      c.globalAlpha = 1;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function paintLayer(c, layer){
    var g = G, parts = lift ? [[0, lift[0]], [lift[0], lift[1]], [lift[1], N]] : [[0, N]];
    parts.forEach(function(pt, pi){
      runs(layer, pt[0], pt[1]).forEach(function(r){
        if(lift && pi === 1){
          var p = new Path2D(); outline(p, r);
          shade(c, p, narrow ? 3 : 7, narrow ? 1.5 : 4, 0.35);
        }
        paintRun(c, r, layer);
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
    var all = new Path2D();
    runs(-1, 0, N).forEach(function(r){ outline(all, r); });
    var a = MODE === 5 ? Math.min(1, Math.abs(amp)) : 0;
    if(narrow){ shade(gB, all, 2, 1, 0.22); shade(gB, all, 7 + 6*a, 3 + 3*a, 0.14); }
    else { shade(gB, all, 4 + 4*a, 2 + 3*a, 0.24); shade(gB, all, 16 + 20*a, 9 + 14*a, 0.17 - 0.05*a); }
    paintLayer(gB, 1);
    paintLayer(gF, 0);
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
      var K = 90, C = 2*Math.sqrt(K);
      vel += (K*(tg - head) - C*vel)*dt; head += vel*dt;
      // при быстрой прокрутке голова не отстаёт за верх экрана — лента всё время в кадре
      var lag = tg - VH*0.42;
      if(head < lag){ head = lag; vel = Math.max(vel, 0); }
      if(head < 0){ head = 0; vel = 0; }
      if(head > TOTAL){ head = TOTAL; vel = 0; }
      var wt = Math.max(-hw*0.45, Math.min(hw*0.45, -vel*0.006));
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
  // буквы на ленте меряются в Montserrat: пока шрифт не загрузился, ширины были бы от запасного
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(build);
})();
