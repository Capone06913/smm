/* Вариант 2: «живой экран». Уведомления сыплются и дрожат (простая физика), их можно хватать и смахивать,
   экран наклоняется за мышью; прокрутка схлопывает хаос в порядок, график рисуется вверх, счётчики крутятся. */
(function(){
  var K = window.KP;
  K.v['2'] = function(el){
    var clamp = K.clamp, ease = K.ease, lerp = K.lerp, rnd = K.rnd;
    var dash = el.querySelector('.p2-dash'), layer = el.querySelector('.p2-layer'), chart = el.querySelector('.p2-chart');
    var svg = chart.querySelector('svg'), lc = chart.querySelector('.lc'), ac = chart.querySelector('.ac');
    var lu = chart.querySelector('.lu'), au = chart.querySelector('.au'), dot = chart.querySelector('.p2-dot');
    var list = el.querySelectorAll('.p2-list li'), kpis = el.querySelectorAll('.kpi'), kpiBox = el.querySelector('.p2-kpis');
    var MAIN = [
      ['0 заявок за неделю', 'Новая заявка из поста'],
      ['Что постить сегодня?', 'Пост по плану вышел'],
      ['Охваты есть — заявок нет', 'Видно, какой пост привёл клиента'],
      ['Откуда пришёл клиент?', 'Отчёт недели готов'],
      ['Опять пропустили неделю', 'План на месяц утверждён'],
      ['Отзыв в Картах без ответа', 'Ответили на отзыв в Картах']
    ];
    var NOISE = ['Срочно!', 'Где пост?', 'Нет идей', 'Опять тишина', 'Кто ответит?'];
    var G = 1500, W = 0, H = 0, slots = [];
    var ns = [];

    function mk(cls, html){ var d = document.createElement('div'); d.className = cls; d.innerHTML = html; layer.appendChild(d); return d; }
    MAIN.forEach(function(m, i){
      var d = mk('p2-n', '<div class="in"><i class="p2-ic"></i><span class="tw"><span class="c">' + m[0] + '</span><span class="o">' + m[1] + '</span></span></div>');
      ns.push({ el: d, main: true, i: i });
    });
    NOISE.forEach(function(t, i){
      var d = mk('p2-n noise', '<div class="in"><i class="p2-ic"></i><span>' + t + '</span></div>');
      ns.push({ el: d, main: false, i: i });
    });
    ns.forEach(function(n, k){
      n.x = 0; n.y = -200; n.vx = 0; n.vy = 0; n.r = 0; n.vr = 0; n.r0 = 0; n.a = 1; n.rest = 0; n.life = 3;
      n.ox = 0; n.oy = 0; n.ovx = 0; n.ovy = 0; n.drag = false; n.fly = false; n.delay = k*.22; n.shake = false; n.ok = null;
      n.el.setAttribute('data-k', k);
    });

    /* одометры */
    var odo = [];
    kpis.forEach(function(k){
      var box = k.querySelector('.odo'), cols = [];
      for(var c = 0; c < 2; c++){
        var d = document.createElement('span'); d.className = 'dg';
        var col = document.createElement('span'); col.className = 'col';
        for(var n = 0; n < 10; n++){ var s = document.createElement('span'); s.textContent = n; col.appendChild(s); }
        d.appendChild(col); box.appendChild(d); cols.push(col);
      }
      odo.push({ el: k, cols: cols, val: -1 });
    });
    function setOdo(o, v){
      if(o.val === v) return;
      o.val = v;
      var t = Math.floor(v/10), u = v % 10;
      o.cols[0].style.transform = 'translateY(' + (-t*10) + '%)';
      o.cols[1].style.transform = 'translateY(' + (-u*10) + '%)';
      o.cols[0].parentNode.classList.toggle('z', t === 0);
      o.el.classList.remove('bump'); void o.el.offsetWidth; o.el.classList.add('bump');
    }

    function respawn(n, first){
      n.x = rnd(0, Math.max(1, W - n.w));
      n.y = -n.h - rnd(10, 160);
      n.vx = rnd(-90, 90); n.vy = rnd(0, 120);
      n.r = rnd(-25, 25); n.vr = rnd(-120, 120); n.r0 = rnd(-9, 9);
      n.floor = Math.max(0, Math.min(H - n.h - 4, H*rnd(.38, .95) - n.h));
      n.life = rnd(1.6, 4.2); n.rest = 0; n.a = 1; n.fly = false;
      if(!first) n.delay = rnd(.1, .9);
    }
    function layout(){
      W = layer.clientWidth; H = layer.clientHeight;
      ns.forEach(function(n){ n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; });
      var start = H*.47, hs = [];
      for(var r = 0; r < 3; r++) hs.push(Math.max(ns[r*2].h, ns[r*2+1].h));
      var gap = Math.max(6, Math.min(26, (H - start - hs[0] - hs[1] - hs[2])/3)), y = start;
      slots = [];
      for(r = 0; r < 3; r++){ slots.push([0, y], [W - ns[r*2+1].w, y]); y += hs[r] + gap; }
      ns.forEach(function(n){ if(n.y < -100 || n.x > W) respawn(n, true); else n.floor = Math.min(n.floor, H - n.h - 4); });
      var pts = [[0,175],[100,160],[200,150],[300,120],[400,95],[500,60],[600,30]];
      lu.setAttribute('d', path(pts));
      au.setAttribute('d', path(pts) + 'L600 220L0 220Z');
      upLen = lu.getTotalLength();
      svgTop = parseFloat(getComputedStyle(svg).top) || 0;
      if(K.reduce){ ns.forEach(function(n){ n.delay = 0; }); }
    }
    var upLen = 1, svgTop = 26;
    var NS = 'http://www.w3.org/2000/svg', cp = document.createElementNS(NS, 'clipPath'), cr = document.createElementNS(NS, 'rect');
    cp.setAttribute('id', 'p2clip'); cr.setAttribute('x', 0); cr.setAttribute('y', 0); cr.setAttribute('height', 220); cr.setAttribute('width', 0);
    cp.appendChild(cr); svg.insertBefore(cp, svg.firstChild); au.setAttribute('clip-path', 'url(#p2clip)');
    function path(pts){
      var d = 'M' + pts[0][0] + ' ' + pts[0][1].toFixed(1);
      for(var k = 1; k < pts.length; k++){
        var a = pts[k-1], b = pts[k], mx = (a[0] + b[0])/2;
        d += 'C' + mx + ' ' + a[1].toFixed(1) + ' ' + mx + ' ' + b[1].toFixed(1) + ' ' + b[0] + ' ' + b[1].toFixed(1);
      }
      return d;
    }

    /* перетаскивание */
    var drag = null;
    layer.addEventListener('pointerdown', function(e){
      var t = e.target.closest('.p2-n'); if(!t) return;
      var n = ns[+t.getAttribute('data-k')];
      drag = { n: n, id: e.pointerId, sx: e.clientX, sy: e.clientY, bx: n.ox, by: n.oy, h: [{ x: e.clientX, y: e.clientY, t: performance.now() }] };
      n.drag = true; n.ovx = n.ovy = 0;
      t.classList.add('grab');
      try { t.setPointerCapture(e.pointerId); } catch(_){}
      if(e.pointerType === 'mouse') e.preventDefault();
      K.kick();
    });
    function move(e){
      if(!drag || e.pointerId !== drag.id) return;
      var n = drag.n;
      n.ox = drag.bx + e.clientX - drag.sx; n.oy = drag.by + e.clientY - drag.sy;
      drag.h.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if(drag.h.length > 6) drag.h.shift();
    }
    function up(e){
      if(!drag || e.pointerId !== drag.id) return;
      var n = drag.n, h = drag.h, a = h[0], b = h[h.length - 1], dt = Math.max(16, b.t - a.t)/1000;
      var vx = e.type === 'pointercancel' ? 0 : (b.x - a.x)/dt, vy = e.type === 'pointercancel' ? 0 : (b.y - a.y)/dt;
      vx = Math.max(-2600, Math.min(2600, vx)); vy = Math.max(-2600, Math.min(2600, vy));
      n.drag = false; n.el.classList.remove('grab');
      if(n.b > .5){ n.ovx = vx; n.ovy = vy; }
      else {
        n.x += n.ox; n.y += n.oy; n.ox = n.oy = 0;
        n.vx = vx; n.vy = vy; n.vr = vx*.06; n.rest = 0; n.a = 1;
        n.fly = Math.abs(vx) > 650 || vy < -900;
      }
      drag = null;
    }
    layer.addEventListener('pointermove', move);
    layer.addEventListener('pointerup', up);
    layer.addEventListener('pointercancel', up);

    /* наклон */
    var hover = false, mx = 0, my = 0, tx = 0, ty = 0;
    el.addEventListener('pointermove', function(e){
      if(e.pointerType !== 'mouse') return;
      var r = dash.getBoundingClientRect();
      mx = Math.max(-1, Math.min(1, ((e.clientX - r.left)/r.width - .5)*2));
      my = Math.max(-1, Math.min(1, ((e.clientY - r.top)/r.height - .5)*2));
      hover = true; K.kick();
    });
    el.addEventListener('pointerleave', function(){ hover = false; });

    var noise = [0,0,0,0,0,0,0], nT = [0,0,0,0,0,0,0], nClock = 0, kClock = 0, shakeAt = 1.5, lastOrd = -1;
    var DOWN = [60,80,70,110,130,150,175];

    function step(n, dt){
      if(n.delay > 0){ n.delay -= dt; n.a = 0; if(n.delay <= 0){ n.a = 1; } return; }
      n.vy += G*dt; n.x += n.vx*dt; n.y += n.vy*dt; n.r += n.vr*dt;
      if(n.fly){
        if(n.x < -n.w - 60 || n.x > W + 60 || n.y > H + 80 || n.y < -H) respawn(n);
        n.shake = false; return;
      }
      if(n.x < 0){ n.x = 0; n.vx = -n.vx*.5; }
      if(n.x > W - n.w){ n.x = W - n.w; n.vx = -n.vx*.5; }
      if(n.y >= n.floor){
        n.y = n.floor;
        if(n.vy > 160){ n.vy = -n.vy*.34; n.vx *= .7; n.vr = -n.vr*.5; }
        else { n.vy = 0; n.vx *= Math.pow(.02, dt); n.vr *= Math.pow(.02, dt); n.rest += dt; }
        n.r += (n.r0 - n.r)*Math.min(1, dt*5);
      }
      n.shake = n.rest > .15;
      if(n.rest > n.life){ n.a -= dt*3; if(n.a <= 0) respawn(n); }
    }

    function frame(p, t, dt){
      var ord = clamp((p - .3)/.2);
      var live = !K.reduce;
      el.style.setProperty('--x', K.smooth(clamp((p - .42)/.2)).toFixed(3));
      el.style.setProperty('--o', ease(clamp((p - .44)/.16)).toFixed(3));
      el.classList.toggle('ok', p > .52);
      for(var i = 0; i < list.length; i++) list[i].style.setProperty('--k', ease(clamp((p - .06 - i*.11)/.13)).toFixed(3));

      /* наклон и «дыхание» экрана */
      var calm = clamp((p - .35)/.3);
      var gx = hover ? mx : Math.sin(t*.7)*.35*(1 - calm), gy = hover ? my : Math.cos(t*.55)*.25*(1 - calm);
      var kk = Math.min(1, dt*6); tx += (gx - tx)*kk; ty += (gy - ty)*kk;
      var sh = 0;
      if(live && calm < 1){
        shakeAt -= dt;
        if(shakeAt < -.28) shakeAt = rnd(1.8, 3.4);
        if(shakeAt < 0) sh = Math.sin(t*95)*5*(1 - calm);
      }
      var br = live ? 1 + Math.sin(t*2.1)*.004*(1 - calm) : 1;
      dash.style.transform = 'perspective(1400px) rotateY(' + (tx*7).toFixed(2) + 'deg) rotateX(' + (-ty*5).toFixed(2) + 'deg) translateX(' + sh.toFixed(1) + 'px) scale(' + br.toFixed(4) + ')';
      chart.style.transform = 'translate(' + (-tx*8).toFixed(1) + 'px,' + (-ty*6).toFixed(1) + 'px)';
      kpiBox.style.transform = 'translate(' + (tx*4).toFixed(1) + 'px,0)';

      /* график */
      nClock -= dt;
      if(nClock <= 0 && live){ nClock = rnd(.12, .32); for(var k = 0; k < 7; k++) nT[k] = rnd(-24, 24); }
      var pts = [];
      for(k = 0; k < 7; k++){
        noise[k] += (nT[k] - noise[k])*Math.min(1, dt*14);
        pts.push([k*100, Math.max(8, Math.min(212, DOWN[k] + noise[k]*(1 - ord)))]);
      }
      var fadeC = clamp((p - .3)/.12), draw = ease(clamp((p - .38)/.36));
      lc.setAttribute('d', path(pts));
      ac.setAttribute('d', path(pts) + 'L600 220L0 220Z');
      lc.style.opacity = (1 - fadeC).toFixed(3); ac.style.opacity = ((1 - fadeC)*.1).toFixed(3);
      lu.style.strokeDashoffset = (1 - draw).toFixed(4);
      lu.style.opacity = draw > 0 ? 1 : 0;
      au.style.opacity = draw > 0 ? .13 : 0;
      cr.setAttribute('width', (600*draw).toFixed(1));
      var sw = chart.clientWidth, shh = chart.clientHeight - svgTop, dp;
      if(draw > .01){ var pt = lu.getPointAtLength(upLen*draw); dp = [pt.x, pt.y]; dot.classList.add('up'); }
      else { dp = pts[6]; dot.classList.remove('up'); }
      dot.style.transform = 'translate(' + (dp[0]/600*sw).toFixed(1) + 'px,' + (svgTop + dp[1]/220*shh).toFixed(1) + 'px)';

      /* счётчики */
      if(ord !== lastOrd || live){
        kClock -= dt;
        if(p > .5){ setOdo(odo[0], 0); setOdo(odo[1], 0); setOdo(odo[2], 12); kClock = 0; }
        else if(kClock <= 0){
          kClock = live ? rnd(.5, 1.1) : 99;
          setOdo(odo[0], live ? Math.round(rnd(5, 9)) : 7);
          setOdo(odo[1], live ? Math.round(rnd(3, 6)) : 4);
          setOdo(odo[2], live ? Math.round(rnd(0, 2)) : 1);
        }
        kpis.forEach(function(k){ k.classList.toggle('good', p > .5); });
        lastOrd = ord;
      }

      /* уведомления */
      for(i = 0; i < ns.length; i++){
        var n = ns[i], b = n.main ? ease(clamp((p - .24 - n.i*.045)/.3)) : 0;
        n.b = b;
        if(live && !n.drag){
          var sdt = dt*(1 - b);
          if(sdt > 0){
            if(b > .02 && n.main){ n.delay = 0; n.a = Math.max(n.a, b); n.rest = Math.min(n.rest, n.life - .01); }
            step(n, sdt);
          }
        } else if(!live){ n.a = 1; if(n.y < -100){ n.x = (n.i*.37 % 1)*(W - n.w); n.y = H*.5; } }
        if(!n.drag && (n.ox || n.oy || n.ovx || n.ovy)){
          n.ovx += (-260*n.ox - 22*n.ovx)*dt; n.ovy += (-260*n.oy - 22*n.ovy)*dt;
          n.ox += n.ovx*dt; n.oy += n.ovy*dt;
          if(Math.abs(n.ox) + Math.abs(n.oy) < .3 && Math.abs(n.ovx) + Math.abs(n.ovy) < 5){ n.ox = n.oy = n.ovx = n.ovy = 0; }
        }
        var x, y, r, a;
        if(n.main){
          var s = slots[n.i] || [0, 0];
          x = lerp(n.x, s[0], b); y = lerp(n.y, s[1], b); r = lerp(n.r, 0, b); a = lerp(n.a, 1, b);
          var nx = clamp((b - .72)/.28);
          n.el.style.setProperty('--x', nx.toFixed(3));
          var okNow = nx > .5;
          if(okNow !== n.ok){ n.ok = okNow; n.el.classList.toggle('ok', okNow); }
        } else {
          var c = ease(clamp((p - .16 - n.i*.03)/.22)), dir = n.i % 2 ? -1 : 1;
          x = n.x + c*W*1.1*dir; y = n.y - c*60; r = n.r + c*50*dir; a = n.a*(1 - c);
        }
        var sh2 = n.shake && b < .3 && live;
        if(sh2 !== n.sh){ n.sh = sh2; n.el.classList.toggle('shake', sh2); }
        x += n.ox + tx*14*(1 - b*.5); y += n.oy + ty*10*(1 - b*.5);
        n.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + r.toFixed(2) + 'deg)' + (n.drag ? ' scale(1.06)' : '');
        n.el.style.opacity = a.toFixed(3);
        n.el.style.zIndex = n.drag ? 20 : (b > .5 ? 2 : 3 + (i % 6));
      }
    }
    return { layout: layout, frame: frame, live: true };
  };
})();
