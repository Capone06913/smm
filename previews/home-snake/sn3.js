/* Вариант 3 — «Курсор-герой». Курсор из логотипа KLIQ оживает: когда в кадр входит новый блок, он с замахом
   перелетает к ключевому слову заголовка по дуге «к зрителю» и кликает по нему. Пока заголовка в кадре нет,
   курсор ждёт в пустом боковом поле. За ним тянется живой след, который гаснет на месте. */
(function(){
  'use strict';
  if(!window.SNV || SNV.v !== 3) return;
  var reduce = SNV.reduce;
  var INK = '#0C0D0F', OR = '#FF5B02';
  var CW = 60, CH = 70, TIPX = CW*4/24, TIPY = CH*3/28;
  var TAILX = CW*(11.6/24) - TIPX, TAILY = CH*(23/28) - TIPY;

  var box = document.createElement('div');
  box.className = 'sn3'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<canvas class="sn3-trail"></canvas><div class="sn3-fx"></div><div class="sn3-cur"><i class="sn3-sh"></i><img src="../../assets/cursor.svg" alt=""></div>';
  document.body.appendChild(box);
  var cv = box.querySelector('canvas'), g = cv.getContext('2d'), fx = box.querySelector('.sn3-fx'), cur = box.querySelector('.sn3-cur');
  cur.style.width = CW + 'px'; cur.style.height = CH + 'px'; cur.style.transformOrigin = TIPX.toFixed(2) + 'px ' + TIPY.toFixed(2) + 'px';
  var logo = document.querySelector('.hero .brand .w img');
  if(logo) logo.classList.add('sn3-logo');

  var VW = 0, VH = 0, HDR = 0, MARGIN = 0, dpr = 1, narrow = false, size = 1, raf = 0, last = 0, clock = 0;
  var T = [], tid = null, side = 1, fl = null, clicked = null;
  var st = {x: 0, y: 0, s: 1, a: 0}, prev = null, scl = 1, sclV = 0, hist = [], inited = false;

  function targets(){
    var out = [];
    if(logo) out.push({el: logo, logo: true});
    [].forEach.call(document.querySelectorAll('body > section'), function(s){
      if(s.classList.contains('hero')) return;
      var m = [].filter.call(s.querySelectorAll('.h2 .mark, .promise .tag:last-child'), function(e){ var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })[0];
      if(m) out.push({el: m});
    });
    return out;
  }

  function rest(t){
    var r = t.el.getBoundingClientRect();
    if(t.logo) return {x: r.left + r.width*TIPX/CW, y: r.top + r.height*TIPY/CH, s: r.width/CW, a: -2};
    var s = narrow ? 0.5 : size;
    if(VW - r.right > CW*s*1.05 + 8) return {x: r.right + 4, y: r.top + r.height*0.5, s: s, a: -64};
    // справа нет места: носик в нижний правый угол плашки
    return {x: r.right - 5, y: r.bottom - 3, s: s*0.85, a: -20};
  }

  function park(){
    if(narrow) return {x: VW - 5, y: VH*0.55, s: 0.5, a: -64, park: true};
    var x = side > 0 ? VW - MARGIN/2 - CW*0.22 : MARGIN/2 - CW*0.22;
    return {x: x, y: VH*0.5, s: Math.min(1, MARGIN/(CW*1.1))*size, a: 8, park: true};
  }

  function build(){
    VW = document.documentElement.clientWidth; VH = window.innerHeight; narrow = SNV.narrow();
    size = VW >= 1400 ? 1 : 0.9;
    var hd = document.querySelector('.hdr'); HDR = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    var row = document.querySelector('#services .svc'); MARGIN = row ? row.getBoundingClientRect().left : 100;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(VW*dpr); cv.height = Math.round(VH*dpr); cv.style.width = VW + 'px'; cv.style.height = VH + 'px';
    T = targets();
    kick();
  }

  // выбираем заголовок, который сейчас удобно виден; если такого нет — ждём в поле
  function pick(){
    var top = HDR + 24, bot = VH - (narrow ? 90 : 110), best = -1, bd = 1e9, R = [];
    for(var i = 0; i < T.length; i++){
      var r = rest(T[i]); R.push(r);
      if(r.y >= top && r.y <= bot){ var d = Math.abs(r.y - VH*0.4); if(d < bd){ bd = d; best = i; } }
    }
    return {i: best, R: R};
  }

  function backInOut(k){
    var c2 = 1.70158*1.2;
    return k < 0.5 ? Math.pow(2*k, 2)*((c2 + 1)*2*k - c2)/2 : (Math.pow(2*k - 2, 2)*((c2 + 1)*(k*2 - 2) + c2) + 2)/2;
  }

  function click(t, R){
    if(reduce) return;
    sclV -= 6;
    var el = t.el;
    el.classList.remove('sn3-hit'); void el.offsetWidth; el.classList.add('sn3-hit');
    setTimeout(function(){ el.classList.remove('sn3-hit'); }, 720);
    for(var k = 0; k < 2; k++){
      var ring = document.createElement('i');
      ring.className = 'sn3-ring' + (k ? ' b' : '');
      ring.style.left = R.x + 'px'; ring.style.top = R.y + 'px';
      fx.appendChild(ring);
      ring.animate([{transform: 'translate(-50%,-50%) scale(.2)', opacity: 1}, {transform: 'translate(-50%,-50%) scale(1)', opacity: 0}],
        {duration: 620 + k*180, delay: k*70, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both'}).onfinish = (function(r){ return function(){ r.remove(); }; })(ring);
    }
  }

  function frame(now){
    raf = 0;
    var dt = Math.min(0.05, last ? (now - last)/1000 : 1/60); last = now; clock += dt;
    if(!T.length) return;
    var P = pick(), id = P.i, L;
    var key = id >= 0 ? 'h' + id : 'p';
    if(key !== (tid && tid[0] === 'p' ? 'p' : tid)){
      if(id < 0 && tid && tid[0] === 'h') side = -side;
      if(inited && !reduce){
        L = id >= 0 ? P.R[id] : park();
        var dist = Math.hypot(L.x - st.x, L.y - st.y);
        fl = {t0: clock, dur: Math.max(0.5, Math.min(0.95, 0.42 + dist/1900)), from: {x: st.x, y: st.y, s: st.s, a: st.a}, dir: (L.x >= st.x ? 1 : -1)*(L.y >= st.y ? 1 : -1), dist: dist};
      }
      tid = id >= 0 ? key : 'p' + side; clicked = null;
    }
    L = id >= 0 ? P.R[id] : park();
    var x, y, s, a, z = 0;
    if(fl){
      var k = Math.min(1, (clock - fl.t0)/fl.dur), e = backInOut(k), f = fl.from;
      z = Math.sin(Math.PI*k);
      var dx = L.x - f.x, dy = L.y - f.y, dl = Math.hypot(dx, dy) || 1;
      var arc = Math.min(narrow ? 60 : 240, fl.dist*0.32)*fl.dir*z;
      x = f.x + dx*e - dy/dl*arc; y = f.y + dy*e + dx/dl*arc;
      var ec = Math.min(1, Math.max(0, e));
      s = (f.s + (L.s - f.s)*ec)*(1 + z*(narrow ? 0.5 : 1.15));
      a = f.a + (L.a - f.a)*ec + Math.max(-30, Math.min(30, dx*0.05))*z;
      if(k >= 1) fl = null;
    } else { x = L.x; y = L.y; s = L.s; a = L.a; }
    st = {x: x, y: y, s: s, a: a};
    inited = true;
    if(!fl && id >= 0 && !T[id].logo && clicked !== tid){ clicked = tid; click(T[id], L); }

    sclV += (300*(1 - scl) - 2*Math.sqrt(300)*0.35*sclV)*dt; scl += sclV*dt;
    var vel = prev ? Math.hypot(x - prev.x, y - prev.y)/dt : 0;
    prev = {x: x, y: y};
    var idle = (reduce || fl) ? 0 : 1, bob = Math.sin(clock*2.4)*2.2*idle, tilt = Math.sin(clock*1.7)*2.5*idle;
    var S = s*scl;
    cur.style.transform = 'translate3d(' + (x - TIPX).toFixed(1) + 'px,' + (y - TIPY + bob).toFixed(1) + 'px,0) rotate(' + (a + tilt).toFixed(2) + 'deg) scale(' + S.toFixed(3) + ')';
    cur.style.setProperty('--sx', (5 + z*14).toFixed(1) + 'px'); cur.style.setProperty('--sy', (6 + z*20).toFixed(1) + 'px');
    cur.style.setProperty('--sb', (z*8).toFixed(1) + 'px'); cur.style.setProperty('--so', (1 - Math.min(0.55, z*0.6)).toFixed(2));

    // живой след от середины корпуса
    var ca = Math.cos(a*Math.PI/180), sa = Math.sin(a*Math.PI/180);
    var hx = x + (TAILX*ca - TAILY*sa)*S*0.55, hy = y + (TAILX*sa + TAILY*ca)*S*0.55;
    if(fl) hist.push({x: hx, y: hy, t: clock});
    while(hist.length && clock - hist[0].t > 0.6) hist.shift();
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, VW, VH);
    if(!reduce && hist.length > 2){
      var n = hist.length, pts = [], amp = Math.min(1, vel/1200)*(narrow ? 4 : 9);
      for(var j = 0; j < n; j++){
        var p = hist[j], q2 = hist[Math.min(n-1, j+1)], o = hist[Math.max(0, j-1)];
        var tx = q2.x - o.x, ty = q2.y - o.y, l = Math.hypot(tx, ty) || 1;
        var age = (clock - p.t)/0.6, w = Math.sin(age*14 - clock*16)*amp*age;
        pts.push({x: p.x - ty/l*w, y: p.y + tx/l*w, f: 1 - age});
      }
      var base = narrow ? 9 : 20;
      g.lineCap = 'round'; g.lineJoin = 'round';
      for(var pass = 0; pass < 2; pass++){
        for(j = 1; j < pts.length; j++){
          var ff = pts[j].f, wd = Math.max(0.8, base*Math.pow(ff, 1.15));
          g.beginPath(); g.moveTo(pts[j-1].x, pts[j-1].y); g.lineTo(pts[j].x, pts[j].y);
          g.strokeStyle = pass ? OR : INK; g.lineWidth = pass ? wd : wd + (narrow ? 3 : 4.5);
          g.globalAlpha = Math.min(1, ff*1.6);
          g.stroke();
        }
      }
      g.globalAlpha = 1;
    }
    // в покое курсор «дышит», поэтому цикл крутится постоянно (кроме режима без анимации)
    if(!reduce || fx.childNodes.length) raf = requestAnimationFrame(frame); else last = 0;
  }
  function kick(){ if(!raf) raf = requestAnimationFrame(frame); }

  window.addEventListener('scroll', kick, {passive: true});
  SNV.watch(build);
  // вариант блока проблем можно переключить — тогда меняется и слово, по которому кликаем
  document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('.pswitch')) setTimeout(build, 60); });
  build();
})();
