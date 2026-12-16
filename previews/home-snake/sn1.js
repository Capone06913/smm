/* Вариант 1 — «Лента-трасса». Толстая оранжевая лента с объёмом и перекрутами дорисовывается прокруткой,
   ныряет за ряды карточек и офис, конец ленты пружинит. Два холста: под содержимым и над ним. */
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

  var X, Y, NX, NY, TH, LY, N = 0, TOTAL = 0, hw = 20, narrow = false, glyphs = [], fs = 13, dpr = 1, VW = 0, VH = 0;
  var HDR = 0, head = 0, vel = 0, wob = 0, wobV = 0, last = 0, raf = 0, ready = false;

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
      for(var k = 1; k <= 16; k++){
        var t = k/16, u = 1-t;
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
    X = new Float32Array(N); Y = new Float32Array(N); NX = new Float32Array(N); NY = new Float32Array(N); TH = new Float32Array(N); LY = new Uint8Array(N);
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

  function build(){
    VW = document.documentElement.clientWidth; VH = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    [cvB, cvF].forEach(function(c){ c.width = Math.round(VW*dpr); c.height = Math.round(VH*dpr); c.style.width = VW + 'px'; c.style.height = VH + 'px'; });
    narrow = SNV.narrow();
    var hd = q('.hdr'); HDR = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    var secs = [].slice.call(document.querySelectorAll('body > section'));
    var P = [], tw = [], occ = [];
    if(narrow){
      hw = 5;
      var xl = 8, xr = VW - 8, side = 1;
      var first = secs[1];
      var f = SNV.abs(first);
      P.push({x: VW + 30, y: f.t + 40}); P.push({x: xr, y: f.t + 40, r: 30});
      for(var i = 1; i < secs.length; i++){
        var s = SNV.abs(secs[i]);
        if(secs[i].id === 'lead'){ P.push({x: side ? xr : xl, y: s.b - 60}); break; }
        var x0 = side ? xr : xl, x1 = side ? xl : xr;
        P.push({x: x0, y: s.b - 44, r: 40}); P.push({x: x1, y: s.b + 44, r: 40});
        tw.push({y: s.b, span: 80, k: side ? 1 : -1});
        side = 1 - side;
      }
    } else {
      var row = SNV.abs(q('#services .svc'));
      var cl = row.l, cr = row.r, ml = cl, mr = VW - cr;
      hw = Math.max(9, Math.min(22, Math.min(ml, mr)*0.2));
      var xL = ml/2, xR = VW - mr/2;
      var sw = Math.max(0, Math.min(12, (Math.min(ml, mr) - 2*hw)/2 - 16));
      var R = Math.min(70, Math.min(ml, mr)*0.55);
      var cur = {x: xL, y: 0};
      var run = function(x, y0, y1){
        // спуск по полю с лёгкой волной и перекрутом в середине длинного участка
        var len = y1 - y0, n = Math.max(1, Math.round(len/360));
        for(var k = 1; k < n; k++) P.push({x: x + (k % 2 ? sw : -sw)*(x < VW/2 ? 1 : -1), y: y0 + len*k/n, r: 140});
        if(len > 380){
          var m = Math.max(1, Math.round(len/900));
          for(var z = 0; z < m; z++){ var yc = y0 + len*(z + .5)/m; tw.push({y: yc, span: Math.min(300, len/m*0.55), k: (tw.length % 2 ? -1 : 1)}); }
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
      P.push({x: -60, y: pr.t + 46}); P.push({x: xL, y: pr.t + 46, r: R});
      cur = {x: xL, y: pr.t + 46};
      var proc = q('#process'), kof = proc && proc.querySelector('.kof');
      if(kof){
        var ps = SNV.abs(proc), ka = SNV.abs(kof);
        occ.push(ka);
        var yTop = Math.max(ps.t + 34, Math.min(ka.t - hw - 14, ps.t + 60));
        run(xL, cur.y, yTop);
        P.push({x: xL, y: yTop, r: R});
        P.push({x: ka.l + (ka.r-ka.l)*0.18, y: yTop, r: 120});
        P.push({x: ka.l + (ka.r-ka.l)*0.62, y: ka.t + (ka.b-ka.t)*0.55, r: 200});
        var yOut = Math.min(ka.b + (ps.b - ka.b)*0.5, ps.b - hw - 8);
        P.push({x: ka.l + (ka.r-ka.l)*0.82, y: yOut, r: 90});
        P.push({x: xR, y: yOut, r: R});
        cur = {x: xR, y: yOut};
      }
      var sv = q('#services .svc'); if(sv) dive(sv, xR, xL);
      var h4 = q('#how .four'); if(h4) dive(h4, xL, xR);
      var cm = q('#guarantee .cmp'); if(cm) dive(cm, xR, xL);
      var p4 = q('#price .four'); if(p4) dive(p4, xL, xR);
      var mb = q('#lead .msg-btns');
      if(mb){
        var ma = SNV.abs(mb), yc = (ma.t + ma.b)/2;
        occ.push(ma);
        run(xR, cur.y, yc - R);
        P.push({x: xR, y: yc, r: R});
        P.push({x: ma.l + (ma.r - ma.l)*0.17, y: yc});
      }
    }
    resample(rounded(P, 60));
    for(var n = 0; n < N; n++){
      var th = 0;
      for(var t = 0; t < tw.length; t++){
        var z = tw[t], e = (Y[n] - (z.y - z.span/2))/z.span;
        if(e > 0 && e < 1) th = z.k*Math.PI*2*smooth(e);
      }
      TH[n] = th;
      var back = 0;
      for(var o = 0; o < occ.length; o++){ var a = occ[o]; if(X[n] > a.l + 2 && X[n] < a.r - 2 && Y[n] > a.t + 2 && Y[n] < a.b - 2){ back = 1; break; } }
      LY[n] = back;
    }
    fs = Math.round(hw*0.6);
    glyphs = [];
    if(!narrow){
      var g = gF; g.font = '800 ' + fs + 'px Montserrat, sans-serif';
      var s = hw*3, ci = 0, ls = fs*0.14;
      while(s < TOTAL){
        var ch = TEXT[ci % TEXT.length], w = g.measureText(ch).width + ls;
        if(ch !== ' ') glyphs.push({s: s + w/2, c: ch});
        s += w; ci++;
      }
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

  function target(){
    var y = scrollY + VH*(narrow ? 0.7 : 0.64);
    if(y <= Y[0]) return 0;
    if(scrollY + VH >= document.documentElement.scrollHeight - 4) return TOTAL;
    return idxAtY(y)*STEP;
  }

  var FRONT = ['#FF5B02', '#F25602', '#E35002', '#D44A02', '#C24302', '#AE3C02'];
  var BACKC = ['#F6F2EC', '#EEE8DF', '#E5DED3', '#DBD3C6', '#D0C7B9', '#C5BBAC'];

  function draw(g, layer){
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, VW, VH);
    if(!ready || head < STEP) return;
    var hi = Math.min(N-1, Math.floor(head/STEP));
    var top = scrollY - 80, bot = scrollY + VH + 80;
    var i0 = idxAtY(top), i1 = Math.min(hi, idxAtY(bot));
    if(i1 <= i0 && i0 !== hi) return;
    var notch = Math.max(2, Math.round(hw*0.9/STEP));
    var ex1 = [], ey1 = [], ex2 = [], ey2 = [], cs = [], cx = [], cy = [], ids = [];
    var runs = [], curRun = null;
    for(var i = i0; i <= i1; i++){
      var on = LY[i] === layer;
      // слой под карточками захватывает по одной соседней точке, чтобы стык не просвечивал
      if(!on && layer === 1 && ((i > 0 && LY[i-1] === 1) || (i < N-1 && LY[i+1] === 1))) on = true;
      if(!on){ curRun = null; continue; }
      var d = (hi - i)*STEP, off = 0;
      if(d < 240) off = wob*Math.pow(1 - d/240, 2);
      var px = X[i] + NX[i]*off, py = Y[i] - scrollY + NY[i]*off;
      var c = Math.cos(TH[i]);
      if(narrow){ c = Math.sign(c)*Math.max(Math.abs(c), 0.08); }
      var e = hw*c;
      if(!curRun){ curRun = []; runs.push(curRun); }
      curRun.push(ex1.length);
      ex1.push(px + NX[i]*e); ey1.push(py + NY[i]*e); ex2.push(px - NX[i]*e); ey2.push(py - NY[i]*e);
      cs.push(c); cx.push(px); cy.push(py); ids.push(i);
    }
    if(!runs.length) return;
    var isHead = function(r){ return ids[r[r.length-1]] === hi; };

    function outline(path, r, withNotch){
      var n = r.length, m = withNotch ? Math.max(0, n-1-notch) : n-1;
      path.moveTo(ex1[r[0]], ey1[r[0]]);
      for(var k = 1; k < n; k++) path.lineTo(ex1[r[k]], ey1[r[k]]);
      if(withNotch) path.lineTo(cx[r[m]], cy[r[m]]);
      for(k = n-1; k >= 0; k--) path.lineTo(ex2[r[k]], ey2[r[k]]);
      path.closePath();
    }

    // тень в стиле плашек сайта
    var sh = narrow ? 3 : 6;
    g.save(); g.translate(sh, sh); g.fillStyle = INK; g.globalAlpha = narrow ? .85 : 1;
    runs.forEach(function(r){ if(r.length < 2) return; g.beginPath(); outline(g, r, isHead(r)); g.fill('nonzero'); });
    g.restore();

    // грани: оттенок зависит от того, какой стороной и под каким углом повёрнута лента
    var buckets = {};
    runs.forEach(function(r){
      var n = r.length, hd = isHead(r), m = hd ? Math.max(0, n-1-notch) : n-1;
      for(var k = 0; k < n-1; k++){
        var a = r[k], b = r[k+1], cm = (cs[a] + cs[b])/2;
        var lv = Math.min(5, Math.floor((1 - Math.abs(cm))*7));
        var key = (cm >= 0 ? 'f' : 'b') + lv;
        var p = buckets[key] || (buckets[key] = new Path2D());
        if(hd && k >= m){
          p.moveTo(ex1[a], ey1[a]); p.lineTo(ex1[b], ey1[b]); p.lineTo(cx[r[m]], cy[r[m]]); p.lineTo(ex2[b], ey2[b]); p.lineTo(ex2[a], ey2[a]); p.closePath();
        } else {
          p.moveTo(ex1[a], ey1[a]); p.lineTo(ex1[b], ey1[b]); p.lineTo(ex2[b], ey2[b]); p.lineTo(ex2[a], ey2[a]); p.closePath();
        }
      }
    });
    for(var key in buckets){ g.fillStyle = (key[0] === 'f' ? FRONT : BACKC)[+key[1]]; g.fill(buckets[key]); }

    // блик вдоль ленты
    if(!narrow){
      var hl = new Path2D(), pen = false;
      runs.forEach(function(r){
        pen = false;
        var lim = isHead(r) ? r.length - 1 - notch : r.length;
        for(var k = 0; k < lim; k++){
          var a = r[k], c = cs[a];
          if(c < 0.35){ pen = false; continue; }
          var o = hw*c*0.52, i = ids[a];
          var x = cx[a] + NX[i]*o, y = cy[a] + NY[i]*o;
          if(pen) hl.lineTo(x, y); else { hl.moveTo(x, y); pen = true; }
        }
      });
      g.strokeStyle = 'rgba(255,196,150,.9)'; g.lineWidth = 2.2; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(hl);
    }

    // буквы на ленте, сжимаются на перекруте
    if(glyphs.length){
      g.font = '800 ' + fs + 'px Montserrat, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFF4EA';
      var sLo = ids[0]*STEP, sHi = Math.min(ids[ids.length-1]*STEP, head - hw*1.6);
      var lo = 0, hi2 = glyphs.length;
      while(lo < hi2){ var mm = (lo+hi2) >> 1; if(glyphs[mm].s < sLo) lo = mm+1; else hi2 = mm; }
      for(var gi = lo; gi < glyphs.length && glyphs[gi].s < sHi; gi++){
        var idx = Math.round(glyphs[gi].s/STEP), loc = idx - ids[0];
        if(loc < 0 || loc >= ids.length || ids[loc] !== idx) continue;
        var c2 = cs[loc];
        if(c2 < 0.5) continue;
        var ang = Math.atan2(-NX[idx], NY[idx]);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.translate(cx[loc], cy[loc]); g.rotate(ang); g.scale(1, c2);
        g.fillText(glyphs[gi].c, 0, fs*0.06);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // кромка
    g.strokeStyle = INK; g.lineWidth = narrow ? 1.6 : 2.6; g.lineJoin = 'round'; g.lineCap = 'round';
    runs.forEach(function(r){
      if(r.length < 2) return;
      var n = r.length, hd = isHead(r), m = hd ? Math.max(0, n-1-notch) : n-1;
      g.beginPath();
      g.moveTo(ex1[r[0]], ey1[r[0]]); for(var k = 1; k < n; k++) g.lineTo(ex1[r[k]], ey1[r[k]]);
      if(hd){ g.lineTo(cx[r[m]], cy[r[m]]); g.lineTo(ex2[r[n-1]], ey2[r[n-1]]); }
      else g.moveTo(ex2[r[n-1]], ey2[r[n-1]]);
      for(k = n-2; k >= 0; k--) g.lineTo(ex2[r[k]], ey2[r[k]]);
      g.stroke();
    });    if(HDR) g.clearRect(0, 0, VW, HDR);
  }

  function frame(now){
    raf = 0;
    if(!ready) return;
    var dt = Math.min(0.05, last ? (now - last)/1000 : 1/60); last = now;
    var busy = false;
    if(reduce){ head = TOTAL; wob = 0; }
    else {
      var tg = target();
      var K = 70, C = 2*Math.sqrt(K)*0.78;
      var acc = K*(tg - head) - C*vel;
      vel += acc*dt; head += vel*dt;
      if(head < 0){ head = 0; vel = 0; }
      if(head > TOTAL){ head = TOTAL; vel = Math.min(0, vel); }
      var wt = Math.max(-hw*0.9, Math.min(hw*0.9, -vel*0.01));
      var wa = 160*(wt - wob) - 9*wobV;
      wobV += wa*dt; wob += wobV*dt;
      busy = Math.abs(tg - head) > 0.5 || Math.abs(vel) > 1 || Math.abs(wob) > 0.05 || Math.abs(wobV) > 0.2;
    }
    draw(gB, 1); draw(gF, 0);
    if(busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function kick(){ if(!raf) raf = requestAnimationFrame(frame); }

  window.addEventListener('scroll', kick, {passive: true});
  SNV.watch(build);
  build();
})();
