/* Вариант 1 — «Лента-трасса». Толстая оранжевая лента с объёмом дорисовывается прокруткой сверху вниз:
   идёт по пустым полям, ныряет под офис и под ряды карточек и выныривает с другой стороны,
   а в конце стрелкой указывает на кнопку заявки. Два холста: под содержимым (тень и участки под карточками) и над ним. */
(function(){
  'use strict';
  if(!window.SNV || SNV.v !== 1) return;
  var reduce = SNV.reduce;
  var INK = '#0C0D0F';
  var STEP = 4;
  var TEXT = 'KLIQ  —  МАРКЕТИНГ, КОТОРЫЙ ДВИГАЕТ БИЗНЕС  —  ';

  function mk(cls){ var c = document.createElement('canvas'); c.className = 'sn1-cv ' + cls; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); return c; }
  var cvB = mk('sn1-back'), cvF = mk('sn1-front');
  var gB = cvB.getContext('2d'), gF = cvF.getContext('2d');

  var X, Y, NX, NY, TH, LY, AO, K0, N = 0, TOTAL = 0, hw = 20, narrow = false, glyphs = [], fs = 13, dpr = 1, VW = 0, VH = 0, HDR = 0;
  var HS = null, HS0 = 0, HSSTEP = 8, LINE = 0.62;
  var head = 0, vel = 0, wob = 0, wobV = 0, last = 0, raf = 0, ready = false;

  function q(sel){ return document.querySelector(sel); }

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

  function resample(D){
    var acc = [0];
    for(var i = 1; i < D.length; i++) acc.push(acc[i-1] + Math.hypot(D[i].x-D[i-1].x, D[i].y-D[i-1].y));
    TOTAL = acc[acc.length-1];
    N = Math.floor(TOTAL/STEP) + 1;
    X = new Float32Array(N); Y = new Float32Array(N); NX = new Float32Array(N); NY = new Float32Array(N);
    TH = new Float32Array(N); LY = new Uint8Array(N); AO = new Float32Array(N); K0 = new Float64Array(N);
    var j = 0;
    for(var n = 0; n < N; n++){
      var s = n*STEP;
      while(j < D.length-2 && acc[j+1] < s) j++;
      var seg = acc[j+1]-acc[j] || 1, t = Math.min(1, (s-acc[j])/seg);
      X[n] = D[j].x + (D[j+1].x-D[j].x)*t; Y[n] = D[j].y + (D[j+1].y-D[j].y)*t;
    }
    for(n = 0; n < N; n++){
      var a = Math.max(0, n-2), b = Math.min(N-1, n+2), tx = X[b]-X[a], ty = Y[b]-Y[a], l = Math.hypot(tx, ty) || 1;
      NX[n] = -ty/l; NY[n] = tx/l;
    }
  }

  function smooth(e){ e = Math.max(0, Math.min(1, e)); return e*e*(3-2*e); }

  function boxBlur(a, w){
    var n = a.length, out = new Float64Array(n), sum = 0, cnt = 0;
    for(var i = -w; i < n; i++){
      var add = i + w; if(add < n){ sum += a[add]; cnt++; }
      var rem = i - w - 1; if(rem >= 0){ sum -= a[rem]; cnt--; }
      if(i >= 0) out[i] = sum/cnt;
    }
    return out;
  }

  function build(){
    VW = document.documentElement.clientWidth; VH = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    [cvB, cvF].forEach(function(c){ c.width = Math.round(VW*dpr); c.height = Math.round(VH*dpr); c.style.width = VW + 'px'; c.style.height = VH + 'px'; });
    narrow = SNV.narrow();
    var hd = q('.hdr'); HDR = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    var secs = [].slice.call(document.querySelectorAll('body > section'));
    var P = [], rolls = [], occ = [];
    var tg = q('#lead .msgbtn'), ta = tg ? SNV.abs(tg) : null;
    if(narrow){
      // на телефоне лента целиком под содержимым: видна в полях и между блоками, на карточки не ложится
      hw = 4.5;
      var xl = 7.5, xr = VW - 7.5, side = 1, f = SNV.abs(secs[1]);
      P.push({x: xr, y: f.t + 30});
      for(var i = 1; i < secs.length; i++){
        var s = SNV.abs(secs[i]);
        if(secs[i].id === 'lead'){
          if(ta){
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
        // спуск по полю: лёгкая волна и плавный поворот ленты вокруг оси (не до ребра — лента не «ломается»)
        var len = y1 - y0, n = Math.max(1, Math.round(len/380));
        for(var k = 1; k < n; k++) P.push({x: x + (k % 2 ? sw : -sw)*(x < VW/2 ? 1 : -1), y: y0 + len*k/n, r: 150});
        if(len > 420){
          var m = Math.max(1, Math.round(len/900));
          for(var z = 0; z < m; z++) rolls.push({y: y0 + len*(z + .5)/m, span: Math.min(360, len/m*0.6), k: rolls.length % 2 ? -1 : 1});
        }
      };
      var dive = function(el, fromX, toX){
        var a = SNV.abs(el), yc = (a.t + a.b)/2;
        occ.push(a);
        run(fromX, cur.y, yc - R);
        P.push({x: fromX, y: yc, r: R}); P.push({x: toX, y: yc, r: R});
        cur = {x: toX, y: yc};
      };
      var pr = SNV.abs(q('#problems'));
      P.push({x: xL, y: pr.t + 34});
      cur = {x: xL, y: pr.t + 34};
      var proc = q('#process'), kof = proc && proc.querySelector('.kof');
      if(kof){
        var ps = SNV.abs(proc), ka = SNV.abs(kof), kw = ka.r - ka.l, kh = ka.b - ka.t;
        occ.push(ka);
        // в офис — горизонтально через левый край, из офиса — вертикально через нижний
        var yIn = ka.t + Math.max(hw + 18, Math.min(60, kh*0.08));
        run(xL, cur.y, yIn - R);
        P.push({x: xL, y: yIn, r: R});
        P.push({x: ka.l + kw*0.3, y: yIn, r: 160});
        var xOut = ka.l + kw*0.8;
        P.push({x: xOut, y: ka.t + kh*0.55, r: 200});
        var yOut = Math.min(ka.b + Math.max(hw + 6, (ps.b - ka.b)*0.5), ps.b - 4);
        var rr = Math.max(10, Math.min(R, yOut - ka.b - 4));
        P.push({x: xOut, y: yOut, r: rr});
        P.push({x: xR, y: yOut, r: rr});
        cur = {x: xR, y: yOut};
      }
      var sv = q('#services .svc'); if(sv) dive(sv, xR, xL);
      var h4 = q('#how .four'); if(h4) dive(h4, xL, xR);
      var cm = q('#guarantee .cmp'); if(cm) dive(cm, xR, xL);
      var p4 = q('#price .four'); if(p4) dive(p4, xL, xR);
      if(ta){
        // финал: над кнопками заявки лента поворачивает к Telegram и стрелкой указывает на кнопку
        var tx = ta.l + (ta.r - ta.l)*0.5, yEnd = ta.t - 16, yTurn = yEnd - R - hw*1.6;
        run(xR, cur.y, yTurn - R);
        P.push({x: xR, y: yTurn, r: R});
        P.push({x: tx, y: yTurn, r: R});
        P.push({x: tx, y: yEnd});
      }
    }
    resample(rounded(P, 60));
    var maxRoll = narrow ? 0 : Math.PI*0.3;
    for(var n = 0; n < N; n++){
      var th = 0;
      for(var t = 0; t < rolls.length; t++){
        var z = rolls[t], e = (Y[n] - (z.y - z.span/2))/z.span;
        if(e > 0 && e < 1) th = z.k*maxRoll*Math.sin(Math.PI*smooth(e));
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
    }
    // ключ прокрутки: горизонтальным участкам отдаётся своя доля прокрутки, лента не перескакивает через ряды рывком
    var H = 0, Hn = new Float64Array(N);
    K0[0] = Y[0];
    for(n = 1; n < N; n++){ H += Math.abs(X[n] - X[n-1]); Hn[n] = H; K0[n] = Math.max(K0[n-1], Y[n] + H); }
    var y0 = Math.floor(Y[0]) - 2, y1 = Math.ceil(Y[N-1]) + VH, cnt = Math.ceil((y1 - y0)/HSSTEP) + 1;
    var raw = new Float64Array(cnt), idx = 0;
    for(var c = 0; c < cnt; c++){
      var yy = y0 + c*HSSTEP;
      while(idx < N - 1 && Y[idx] < yy) idx++;
      raw[c] = Hn[idx];
    }
    var w = Math.max(4, Math.round(VH*0.3/HSSTEP));
    HS = boxBlur(boxBlur(raw, w), w); HS0 = y0;
    fs = Math.round(hw*0.6);
    glyphs = [];
    if(!narrow){
      // там, где лента идёт справа налево, текст раскладывается с другого конца участка и не стоит вверх ногами
      gF.font = '800 ' + fs + 'px Montserrat, sans-serif';
      var ls = fs*0.14, ci = 0, pad = hw*1.6, segs = [], st = 0;
      var left = function(n){ return NY[n] < -0.3; };
      for(n = 1; n <= N; n++) if(n === N || left(n) !== left(st)){ segs.push([st, n - 1, left(st)]); st = n; }
      segs.forEach(function(sg){
        var a = sg[0]*STEP + pad, b = sg[1]*STEP - pad;
        if(sg[0] === 0) a = Math.max(a, hw*3);
        if(sg[1] === N - 1) b = Math.min(b, TOTAL - hw*3);
        if(b - a < fs*3) return;
        var used = 0, list = [];
        while(true){
          var ch = TEXT[ci % TEXT.length], gw = gF.measureText(ch).width + ls;
          if(used + gw > b - a) break;
          list.push([used + gw/2, ch]); used += gw; ci++;
        }
        list.forEach(function(g){
          if(g[1] === ' ') return;
          glyphs.push(sg[2] ? {s: b - g[0], c: g[1], f: 1} : {s: a + g[0], c: g[1], f: 0});
        });
      });
      glyphs.sort(function(p, r){ return p.s - r.s; });
    }
    ready = true;
    if(reduce) head = TOTAL;
    kick();
  }

  function idxAtY(y){
    var lo = 0, hi = N-1;
    if(Y[hi] < y) return hi;
    while(lo < hi){ var m = (lo+hi) >> 1; if(Y[m] < y) lo = m+1; else hi = m; }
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
    return idxAtK(y + hs)*STEP;
  }

  var SHADE = ['#FF5B02', '#F25602', '#E35002', '#D44A02', '#C24302', '#AE3C02', '#9A3502', '#862E02'];

  // геометрия видимого участка — общая для обоих холстов
  var G = null;
  function geometry(){
    G = null;
    if(!ready || head < STEP) return;
    var hi = Math.min(N-1, Math.floor(head/STEP));
    var i0 = idxAtY(scrollY - 90), i1 = Math.min(hi, idxAtY(scrollY + VH + 90));
    if(i1 <= i0) return;
    var g = {hi: hi, e1x: [], e1y: [], e2x: [], e2y: [], cx: [], cy: [], c: [], id: []};
    for(var i = i0; i <= i1; i++){
      var d = (hi - i)*STEP, off = d < 200 ? wob*Math.pow(1 - d/200, 2) : 0;
      var px = X[i] + NX[i]*off, py = Y[i] - scrollY + NY[i]*off;
      var c = Math.cos(TH[i]), e = hw*c;
      g.e1x.push(px + NX[i]*e); g.e1y.push(py + NY[i]*e); g.e2x.push(px - NX[i]*e); g.e2y.push(py - NY[i]*e);
      g.cx.push(px); g.cy.push(py); g.c.push(c); g.id.push(i);
    }
    g.notch = Math.max(2, Math.round(hw*1.15/STEP));
    G = g;
  }

  function runs(layer){
    var out = [], cur = null, g = G;
    for(var k = 0; k < g.id.length; k++){
      var i = g.id[k], on = layer < 0 || LY[i] === layer;
      if(!on && layer === 1 && ((i > 0 && LY[i-1] === 1) || (i < N-1 && LY[i+1] === 1))) on = true;
      if(!on){ cur = null; continue; }
      if(!cur){ cur = []; out.push(cur); }
      cur.push(k);
    }
    return out.filter(function(r){ return r.length > 1; });
  }

  function ends(r){
    var g = G, n = r.length, isHead = g.id[r[n-1]] === g.hi, isTail = g.id[r[0]] === 0;
    return {n: n, isHead: isHead, isTail: isTail, m: isHead ? Math.max(1, n - 1 - g.notch) : n - 1, t: isTail ? Math.min(n - 2, g.notch) : 0};
  }

  // контур: в начале пути хвост с вырезом, на конце — стрелка
  function outline(p, r, closed){
    var g = G, e = ends(r), k;
    if(e.isTail){ p.moveTo(g.cx[r[e.t]], g.cy[r[e.t]]); p.lineTo(g.e1x[r[0]], g.e1y[r[0]]); } else p.moveTo(g.e1x[r[0]], g.e1y[r[0]]);
    for(k = 1; k <= e.m; k++) p.lineTo(g.e1x[r[k]], g.e1y[r[k]]);
    if(e.isHead){ p.lineTo(g.cx[r[e.n-1]], g.cy[r[e.n-1]]); p.lineTo(g.e2x[r[e.m]], g.e2y[r[e.m]]); }
    else if(closed) p.lineTo(g.e2x[r[e.m]], g.e2y[r[e.m]]);
    else p.moveTo(g.e2x[r[e.m]], g.e2y[r[e.m]]);
    for(k = e.m - 1; k >= 0; k--) p.lineTo(g.e2x[r[k]], g.e2y[r[k]]);
    if(e.isTail) p.lineTo(g.cx[r[e.t]], g.cy[r[e.t]]);
    else if(closed) p.closePath();
    return e;
  }

  function clear(c){ c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, VW, VH); }

  function paint(c, layer){
    var g = G, rs = runs(layer), buckets = {};
    var bucket = function(lv){ return buckets[lv] || (buckets[lv] = new Path2D()); };
    rs.forEach(function(r){
      var e = ends(r), k, j;
      for(k = e.t; k < e.m; k++){
        var a = r[k], b = r[k+1], cm = (g.c[a] + g.c[b])/2;
        var lv = Math.min(7, Math.floor((1 - Math.abs(cm))*6) + Math.round(AO[g.id[a]]*3));
        var p = bucket(lv);
        p.moveTo(g.e1x[a], g.e1y[a]); p.lineTo(g.e1x[b], g.e1y[b]); p.lineTo(g.e2x[b], g.e2y[b]); p.lineTo(g.e2x[a], g.e2y[a]); p.closePath();
      }
      if(e.isTail){
        var tt = r[e.t], pt = bucket(0);
        pt.moveTo(g.e1x[r[0]], g.e1y[r[0]]); for(j = 1; j <= e.t; j++) pt.lineTo(g.e1x[r[j]], g.e1y[r[j]]); pt.lineTo(g.cx[tt], g.cy[tt]); pt.closePath();
        pt.moveTo(g.e2x[r[0]], g.e2y[r[0]]); for(j = 1; j <= e.t; j++) pt.lineTo(g.e2x[r[j]], g.e2y[r[j]]); pt.lineTo(g.cx[tt], g.cy[tt]); pt.closePath();
      }
      if(e.isHead){
        var mm = r[e.m], h = r[e.n-1], ph = bucket(0);
        ph.moveTo(g.e1x[mm], g.e1y[mm]); ph.lineTo(g.cx[h], g.cy[h]); ph.lineTo(g.e2x[mm], g.e2y[mm]); ph.closePath();
      }
    });
    for(var key in buckets){ c.fillStyle = SHADE[+key]; c.fill(buckets[key]); }

    if(!narrow){
      var hl = new Path2D();
      rs.forEach(function(r){
        var e = ends(r), pen = false;
        for(var k = e.t + 1; k < e.m; k++){
          var a = r[k], i = g.id[a];
          if(AO[i] > 0.3){ pen = false; continue; }
          var o = hw*g.c[a]*0.5, x = g.cx[a] + NX[i]*o, y = g.cy[a] + NY[i]*o;
          if(pen) hl.lineTo(x, y); else { hl.moveTo(x, y); pen = true; }
        }
      });
      c.strokeStyle = 'rgba(255,196,150,.85)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(hl);
    }

    if(glyphs.length){
      c.font = '800 ' + fs + 'px Montserrat, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFF4EA';
      var sLo = g.id[0]*STEP, sHi = Math.min(g.id[g.id.length-1]*STEP, head - hw*2.2);
      var lo = 0, hi2 = glyphs.length;
      while(lo < hi2){ var mid = (lo + hi2) >> 1; if(glyphs[mid].s < sLo) lo = mid + 1; else hi2 = mid; }
      for(var gi = lo; gi < glyphs.length && glyphs[gi].s < sHi; gi++){
        var idx = Math.round(glyphs[gi].s/STEP), loc = idx - g.id[0];
        if(loc < 0 || loc >= g.id.length || LY[idx] !== layer || AO[idx] > 0.55) continue;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.translate(g.cx[loc], g.cy[loc]); c.rotate(Math.atan2(-NX[idx], NY[idx]) + (glyphs[gi].f ? Math.PI : 0)); c.scale(1, g.c[loc]);
        c.fillText(glyphs[gi].c, 0, fs*0.06);
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    c.strokeStyle = INK; c.lineWidth = narrow ? 1.6 : 2.6; c.lineJoin = 'round'; c.lineCap = 'round';
    rs.forEach(function(r){ var p = new Path2D(); outline(p, r, false); c.stroke(p); });
  }

  function draw(){
    clear(gB); clear(gF);
    geometry();
    if(!G) return;
    // тень всей ленты — на нижнем холсте, поэтому на карточки и текст она не ложится
    var sh = narrow ? 2 : 6;
    gB.save(); gB.translate(sh, sh); gB.fillStyle = INK;
    runs(-1).forEach(function(r){ var p = new Path2D(); outline(p, r, true); gB.fill(p); });
    gB.restore();
    paint(gB, 1);
    paint(gF, 0);
    if(HDR){ gB.clearRect(0, 0, VW, HDR); gF.clearRect(0, 0, VW, HDR); }
  }

  function frame(now){
    raf = 0;
    if(!ready) return;
    var dt = Math.min(0.034, last ? (now - last)/1000 : 1/60); last = now;
    var busy = false;
    if(reduce){ head = TOTAL; wob = 0; }
    else {
      var tg = target();
      // критически затухающая пружина: догоняет без перелёта и без рывков в обе стороны
      var K = 90, C = 2*Math.sqrt(K);
      vel += (K*(tg - head) - C*vel)*dt; head += vel*dt;
      if(head < 0){ head = 0; vel = 0; }
      if(head > TOTAL){ head = TOTAL; vel = 0; }
      var wt = Math.max(-hw*0.45, Math.min(hw*0.45, -vel*0.006));
      wobV += (110*(wt - wob) - 2*Math.sqrt(110)*0.55*wobV)*dt; wob += wobV*dt;
      busy = Math.abs(tg - head) > 0.3 || Math.abs(vel) > 0.5 || Math.abs(wob) > 0.05 || Math.abs(wobV) > 0.2;
    }
    draw();
    if(busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function kick(){ if(!raf) raf = requestAnimationFrame(frame); }

  window.addEventListener('scroll', kick, {passive: true});
  SNV.watch(build);
  build();
})();
