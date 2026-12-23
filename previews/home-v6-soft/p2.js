/* Вариант 2: продуктовый дашборд. В хаосе виджеты сбиты с сетки и вздрагивают, вспыхивают тревоги, график падает,
   уведомления копятся аккуратной стопкой. Прокрутка: камера отъезжает, виджеты на пружинах встают в сетку, график рисуется вверх.
   Уведомления смахиваются, на графике — подсказка по наведению, панель наклоняется за мышью. */
(function(){
  var K = window.KP;
  K.v['2'] = function(el){
    var clamp = K.clamp, ease = K.ease, lerp = K.lerp, rnd = K.rnd, sp = K.sp, step = K.step;
    var dash = el.querySelector('.p2-dash'), grid = el.querySelector('.db-grid');
    var ws = el.querySelectorAll('.db-grid .w'), list = el.querySelectorAll('.p2-list li');
    var ch = el.querySelector('.ch'), plot = el.querySelector('.plot'), svg = plot.querySelector('svg');
    var lc = svg.querySelector('.lc'), ac = svg.querySelector('.ac'), lu = svg.querySelector('.lu'), au = svg.querySelector('.au');
    var gc = svg.querySelector('.gc'), clipR = svg.querySelector('#p2cr rect');
    var dc = plot.querySelectorAll('.dc i'), du = plot.querySelectorAll('.du i'), hd = plot.querySelector('.hd');
    var xl = plot.querySelector('.xl'), tip = plot.querySelector('.tip'), tipD = tip.querySelector('span'), tipV = tip.querySelector('b');
    var fdc = el.querySelector('.fd-c'), fdo = el.querySelectorAll('.fd-o .ev'), fd = el.querySelector('.fd');
    var tbox = el.querySelector('.db-toasts');

    var DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
    var VC = [3, 3, 2, 2, 1, 1, 0], VU = [0, 1, 1, 2, 2, 3, 3];
    function vy(v){ return 176 - v*37.5; }
    function word(n){ var a = n % 10, b = n % 100; return n + (a === 1 && b !== 11 ? ' заявка' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? ' заявки' : ' заявок'); }

    var odos = [], ODO_C = [[2, 3], [7, 9], [1, 1]], ODO_U = [12, 0, 5], odoClock = 0;
    ws.forEach(function(w, i){ var o = w.querySelector('.odo'); if(o) odos.push(K.odo(o, 2)); });

    /* ---------- график ---------- */
    var PW = 1, PH = 1, ptsU = [], noise = [], nT = [], nClock = 0, dropClock = 2;
    for(var k = 0; k < 7; k++){ noise.push(sp(0)); nT.push(0); ptsU.push([k*100, vy(VU[k])]); }
    var dsU = []; for(k = 0; k < 7; k++) dsU.push(sp(0));
    function path(pts){
      var d = 'M' + pts[0][0] + ' ' + pts[0][1].toFixed(1);
      for(var k = 1; k < pts.length; k++){
        var a = pts[k-1], b = pts[k], mx = (a[0] + b[0])/2;
        d += 'C' + mx + ' ' + a[1].toFixed(1) + ' ' + mx + ' ' + b[1].toFixed(1) + ' ' + b[0] + ' ' + b[1].toFixed(1);
      }
      return d;
    }
    function curveY(pts, x){
      var i = Math.min(5, Math.max(0, Math.floor(x/100))), a = pts[i], b = pts[i+1];
      var u = clamp((x - a[0])/(b[0] - a[0])), lo = 0, hi = 1, t = u;
      for(var n = 0; n < 14; n++){
        t = (lo + hi)/2;
        var bx = 1.5*(1-t)*(1-t)*t + 1.5*(1-t)*t*t + t*t*t;
        if(bx < u) lo = t; else hi = t;
      }
      return a[1]*((1-t)*(1-t)*(1-t) + 3*(1-t)*(1-t)*t) + b[1]*(3*(1-t)*t*t + t*t*t);
    }
    lu.setAttribute('d', path(ptsU));
    au.setAttribute('d', path(ptsU) + 'L600 200L0 200Z');
    function px(x){ return x/600*PW; }
    function py(y){ return y/200*PH; }

    var tipW = 120, tipH = 50, hover = -1, tipX = sp(0), tipY = sp(0), tipO = sp(0), xlO = sp(0), curTip = -1;
    ch.addEventListener('pointermove', function(e){
      var r = plot.getBoundingClientRect();
      hover = Math.round(clamp((e.clientX - r.left)/r.width)*6); K.kick();
    });
    ch.addEventListener('pointerleave', function(){ hover = -1; });

    /* ---------- виджеты, камера, наклон ---------- */
    var OFF = [[9, 10, -1.4], [-8, -9, 1.1], [-10, 12, -1], [8, 14, .7], [-10, -10, 1.2]];
    var wsp = [];
    ws.forEach(function(){ wsp.push({ x: sp(0), y: sp(0), r: sp(0), kick: rnd(.3, 1) }); });
    var cam = { s: sp(1.035), x: sp(0), y: sp(8), r: sp(-.4) };
    var tilt = { x: sp(0), y: sp(0) }, mx = 0, my = 0, over = false, alClock = .6;
    el.addEventListener('pointermove', function(e){
      if(e.pointerType !== 'mouse') return;
      var r = dash.getBoundingClientRect();
      mx = clamp((e.clientX - r.left)/r.width)*2 - 1; my = clamp((e.clientY - r.top)/r.height)*2 - 1;
      over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      K.kick();
    });
    el.addEventListener('pointerleave', function(){ over = false; });

    /* ---------- лента событий ---------- */
    var EVC = [
      ['Отзыв без ответа', 'Яндекс Карты · второй день'], ['Пост не вышел', 'График сорван'],
      ['Охваты есть, а заявок нет', 'Непонятно, что не так'], ['Откуда пришёл клиент?', 'Источник неизвестен'],
      ['Нет плана на неделю', 'Что публикуем завтра?'], ['Клиент ждёт ответа', 'Сообщение без ответа'],
      ['Опять пропустили пост', 'Третья неделя без графика']
    ];
    var feed = [], evk = 0, evClock = 0, RH = 52, MAXR = 8;
    function addEv(){
      var m = EVC[evk++ % EVC.length];
      var d = document.createElement('div');
      d.className = 'ev new';
      d.innerHTML = '<i class="ei"></i><span class="et"><b>' + m[0] + '</b><span>' + m[1] + '</span></span><s>сейчас</s>';
      fdc.insertBefore(d, fdc.firstChild);
      feed.forEach(function(f){ f.s.textContent = f.age++ ? f.age*2 + ' мин' : '1 мин'; });
      var it = { el: d, y: sp(-RH*.6), o: sp(0), s: d.querySelector('s'), age: 0 };
      feed.unshift(it);
    }
    var fo = []; fdo.forEach(function(){ fo.push({ y: sp(14), o: sp(0) }); });

    /* ---------- уведомления ---------- */
    var TC = [
      ['Отзыв в Картах без ответа', 'Клиент ждёт ответа второй день'], ['Пост не вышел', 'Вторая неделя без графика'],
      ['Охваты есть, а заявок нет', 'Непонятно, какой пост работает'], ['Откуда пришёл клиент?', 'Источник заявки неизвестен'],
      ['Что публикуем завтра?', 'Плана на неделю нет']
    ];
    var TU = [
      ['Новая заявка', 'из поста «Акция недели»'], ['Пост вышел по плану', '«Как мы работаем» · 10:00'],
      ['Ответили на отзыв', 'Яндекс Карты'], ['Отчёт недели готов', 'Видно, какой пост привёл клиента']
    ];
    var toasts = [], tk = 0, tClock = .4, mode = -1, drag = null;
    function addToast(okMode){
      var m = okMode ? TU[tk++ % TU.length] : TC[tk++ % TC.length];
      var d = document.createElement('div');
      d.className = 'ts' + (okMode ? ' okt' : '');
      d.innerHTML = '<i class="ei"></i><span class="tx"><b>' + m[0] + '</b><span>' + m[1] + '</span></span><s>сейчас</s>';
      tbox.appendChild(d);
      var t = { el: d, x: sp(0), y: sp(46), s: sp(.9), o: sp(0), r: 0, gone: false, vx: 0, delay: 0 };
      toasts.unshift(t);
      var live = toasts.filter(function(q){ return !q.gone; });
      if(live.length > 4) dismiss(live[live.length - 1], 0, 0);
    }
    function dismiss(t, vx, delay){
      if(t.gone) return;
      t.gone = true; t.delay = delay || 0;
      t.vx = vx || 0; t.o.t = 0;
      if(!vx){ t.y.t = t.y.x - 16; t.s.t = .9; }
    }
    function flush(){ var n = 0; toasts.forEach(function(t){ if(!t.gone) dismiss(t, 1500, n++*.07); }); }
    tbox.addEventListener('pointerdown', function(e){
      var d = e.target.closest('.ts'); if(!d) return;
      var t = null; for(var i = 0; i < toasts.length; i++) if(toasts[i].el === d) t = toasts[i];
      var front = toasts.filter(function(q){ return !q.gone; })[0];
      if(!t || t !== front) return;
      drag = { t: t, id: e.pointerId, sx: e.clientX, sy: e.clientY, bx: t.x.x, h: [{ x: e.clientX, t: performance.now() }] };
      d.classList.add('grab');
      try { d.setPointerCapture(e.pointerId); } catch(_){}
      if(e.pointerType === 'mouse') e.preventDefault();
      K.kick();
    });
    tbox.addEventListener('pointermove', function(e){
      if(!drag || e.pointerId !== drag.id) return;
      var t = drag.t, dx = e.clientX - drag.sx;
      t.x.x = t.x.t = drag.bx + dx; t.x.v = 0;
      t.dy = (e.clientY - drag.sy)*.2;
      drag.h.push({ x: e.clientX, t: performance.now() }); if(drag.h.length > 6) drag.h.shift();
    });
    function up(e){
      if(!drag || e.pointerId !== drag.id) return;
      var t = drag.t, h = drag.h, a = h[0], b = h[h.length - 1];
      var vx = e.type === 'pointercancel' ? 0 : (b.x - a.x)/Math.max(.016, (b.t - a.t)/1000);
      t.el.classList.remove('grab'); t.dy = 0;
      var w = tbox.clientWidth;
      if(Math.abs(t.x.x) > w*.3 || Math.abs(vx) > 650) dismiss(t, (vx || t.x.x)*1 > 0 ? Math.max(1100, vx) : Math.min(-1100, vx), 0);
      else { t.x.t = 0; t.x.v = vx*.2; }
      drag = null;
    }
    tbox.addEventListener('pointerup', up);
    tbox.addEventListener('pointercancel', up);

    function layout(){
      PW = plot.clientWidth; PH = plot.clientHeight;
      RH = K.mobile() ? 44 : (window.innerHeight < 800 ? 48 : 52);
      MAXR = Math.max(2, Math.ceil(fd.clientHeight/RH));
      fdo.forEach(function(e, i){ e.style.top = (i*RH) + 'px'; });
      if(K.reduce && !toasts.length) addToast(true);
    }

    function frame(p, t, dt){
      var live = !K.reduce, mob = K.mobile(), M = mob ? .5 : 1;
      var okNow = p > .5;
      el.style.setProperty('--x', K.smooth(clamp((p - .42)/.16)).toFixed(3));
      el.style.setProperty('--o', ease(clamp((p - .44)/.16)).toFixed(3));
      el.classList.toggle('ok', okNow);
      for(var i = 0; i < list.length; i++) list[i].style.setProperty('--k', ease(clamp((p - .06 - i*.11)/.13)).toFixed(3));
      var chaos = 1 - clamp((p - .3)/.25);

      /* камера */
      var bc = ease(clamp((p - .28)/.3));
      cam.s.t = lerp(1.035, 1, bc); cam.x.t = 0; cam.y.t = lerp(8, 0, bc)*M; cam.r.t = lerp(-.4, 0, bc);
      if(live && chaos > .3 && Math.random() < dt*.9){ cam.x.v += rnd(-40, 40)*chaos; cam.y.v += rnd(-30, 30)*chaos; }
      step(cam.s, 90, 19, dt); step(cam.x, 90, 15, dt); step(cam.y, 90, 15, dt); step(cam.r, 90, 15, dt);
      grid.style.transform = 'translate3d(' + cam.x.x.toFixed(2) + 'px,' + cam.y.x.toFixed(2) + 'px,0) scale(' + cam.s.x.toFixed(4) + ') rotate(' + cam.r.x.toFixed(3) + 'deg)';

      /* виджеты */
      for(i = 0; i < ws.length; i++){
        var w = wsp[i], o = OFF[i], b = ease(clamp((p - .34 - i*.045)/.2));
        w.x.t = o[0]*(1 - b)*M; w.y.t = o[1]*(1 - b)*M; w.r.t = o[2]*(1 - b);
        if(live && b < .5){
          w.kick -= dt;
          if(w.kick <= 0){ w.kick = rnd(.5, 1.4); w.x.v += rnd(-140, 140)*M; w.y.v += rnd(-110, 110)*M; w.r.v += rnd(-14, 14); }
        }
        step(w.x, 170, 13, dt); step(w.y, 170, 13, dt); step(w.r, 170, 13, dt);
        ws[i].style.transform = 'translate3d(' + w.x.x.toFixed(2) + 'px,' + w.y.x.toFixed(2) + 'px,0) rotate(' + w.r.x.toFixed(3) + 'deg)';
      }
      if(live && chaos > .5){
        alClock -= dt;
        if(alClock <= 0){
          alClock = rnd(.5, 1.1);
          var aw = ws[Math.floor(Math.random()*ws.length)];
          aw.classList.remove('al'); void aw.offsetWidth; aw.classList.add('al');
        }
      }

      /* наклон панели */
      var idle = live ? 1 : 0;
      tilt.y.t = over ? mx*4.5 : Math.sin(t*.6)*1.4*idle;
      tilt.x.t = over ? -my*3.2 : Math.cos(t*.5)*.9*idle;
      step(tilt.x, 110, 14, dt); step(tilt.y, 110, 14, dt);
      dash.style.transform = 'perspective(1800px) rotateX(' + tilt.x.x.toFixed(3) + 'deg) rotateY(' + tilt.y.x.toFixed(3) + 'deg)';

      /* график: хаос */
      if(live){
        nClock -= dt;
        if(nClock <= 0){ nClock = rnd(.14, .34); for(var k = 0; k < 7; k++) nT[k] = rnd(-10, 10); }
        dropClock -= dt;
        if(dropClock <= 0){ dropClock = rnd(1.6, 2.8); for(k = 0; k < 7; k++) noise[k].v += rnd(50, 140); }
      }
      var ptsC = [];
      for(k = 0; k < 7; k++){
        noise[k].t = nT[k]*chaos;
        step(noise[k], 160, 12, dt);
        ptsC.push([k*100, Math.max(10, Math.min(196, vy(VC[k]) + noise[k].x*chaos))]);
      }
      var fadeC = ease(clamp((p - .32)/.12));
      if(fadeC < 1){
        var dC = path(ptsC);
        lc.setAttribute('d', dC); ac.setAttribute('d', dC + 'L600 200L0 200Z');
      }
      gc.style.opacity = (1 - fadeC).toFixed(3);
      gc.style.transform = 'translateY(' + (fadeC*14).toFixed(1) + 'px)';
      for(k = 0; k < 7; k++){
        dc[k].style.opacity = (1 - fadeC).toFixed(3);
        dc[k].style.transform = 'translate3d(' + px(ptsC[k][0]).toFixed(1) + 'px,' + (py(ptsC[k][1]) + fadeC*PH*.07).toFixed(1) + 'px,0)';
      }

      /* график: рост */
      var rw = ease(clamp((p - .42)/.32)), hx = rw*600;
      clipR.setAttribute('width', (hx + 10).toFixed(1));
      for(k = 0; k < 7; k++){
        dsU[k].t = hx >= k*100 - 2 && rw > 0 ? 1 : 0;
        step(dsU[k], 380, 18, dt);
        du[k].style.transform = 'translate3d(' + px(ptsU[k][0]).toFixed(1) + 'px,' + py(ptsU[k][1]).toFixed(1) + 'px,0) scale(' + Math.max(0, dsU[k].x).toFixed(3) + ')';
      }
      var hdO = rw > 0 && rw < .995 ? 1 : 0;
      hd.style.opacity = hdO;
      if(hdO) hd.style.transform = 'translate3d(' + px(hx).toFixed(1) + 'px,' + py(curveY(ptsU, hx)).toFixed(1) + 'px,0)';

      /* подсказка */
      var ti = hover;
      if(ti < 0 && rw >= .995 && !mob) ti = 6;
      if(ti >= 0 && !okNow && fadeC > .5) ti = -1;
      if(ti >= 0 && okNow && rw*600 < ti*100 - 2) ti = -1;
      tipO.t = ti >= 0 ? 1 : 0; xlO.t = ti >= 0 && hover >= 0 ? 1 : 0;
      if(ti >= 0){
        var vv = okNow ? VU[ti] : VC[ti], yy = okNow ? ptsU[ti][1] : ptsC[ti][1];
        if(ti !== curTip || tip.dataset.m !== String(okNow)){
          tipD.textContent = DAYS[ti]; tipV.textContent = word(vv); tip.dataset.m = String(okNow);
          tipW = tip.offsetWidth; tipH = tip.offsetHeight;
          if(curTip < 0){ tipX.x = px(ti*100); tipY.x = py(yy); }
          curTip = ti;
        }
        tipX.t = px(ti*100); tipY.t = py(yy);
      } else curTip = -1;
      step(tipX, 260, 26, dt); step(tipY, 260, 26, dt); step(tipO, 300, 30, dt); step(xlO, 300, 30, dt);
      var tw = tipW, tx = Math.max(tw/2, Math.min(PW - tw/2, tipX.x));
      tip.style.opacity = clamp(tipO.x).toFixed(3);
      tip.style.transform = 'translate3d(' + (tx - tw/2).toFixed(1) + 'px,' + (tipY.x - tipH - 14).toFixed(1) + 'px,0) scale(' + (.94 + .06*clamp(tipO.x)).toFixed(3) + ')';
      xl.style.opacity = (clamp(xlO.x)*.9).toFixed(3);
      xl.style.transform = 'translateX(' + tipX.x.toFixed(1) + 'px)';
      for(k = 0; k < 7; k++){ du[k].classList.toggle('act', k === ti && okNow); dc[k].classList.toggle('act', k === ti && !okNow); }

      /* лента */
      var fadeF = ease(clamp((p - .36)/.12));
      fdc.style.opacity = (1 - fadeF).toFixed(3);
      if(live && p < .44){ evClock -= dt; if(evClock <= 0){ evClock = rnd(.8, 1.5); addEv(); } }
      if(!live && !feed.length){ for(k = 0; k < 4; k++) addEv(); }
      for(i = feed.length - 1; i >= 0; i--){
        var f = feed[i];
        f.y.t = i*RH; f.o.t = i < MAXR ? 1 : 0;
        step(f.y, 260, 26, dt); step(f.o, 200, 26, dt);
        if(i >= MAXR && f.o.x < .02){ f.el.remove(); feed.splice(i, 1); continue; }
        f.el.style.transform = 'translate3d(0,' + f.y.x.toFixed(1) + 'px,0)';
        f.el.style.opacity = clamp(f.o.x).toFixed(3);
      }
      for(i = 0; i < fdo.length; i++){
        var on = p > .48 + i*.035 ? 1 : 0;
        fo[i].o.t = on; fo[i].y.t = on ? 0 : 14;
        step(fo[i].o, 220, 28, dt); step(fo[i].y, 220, 20, dt);
        fdo[i].style.opacity = clamp(fo[i].o.x).toFixed(3);
        fdo[i].style.transform = 'translate3d(0,' + fo[i].y.x.toFixed(1) + 'px,0)';
      }

      /* счётчики */
      if(okNow){ for(i = 0; i < 3; i++) if(p > .5 + i*.03) odos[i](ODO_U[i]); odoClock = 0; }
      else {
        odoClock -= dt;
        if(odoClock <= 0){
          odoClock = live ? rnd(.6, 1.2) : 99;
          for(i = 0; i < 3; i++) odos[i](live ? Math.round(rnd(ODO_C[i][0], ODO_C[i][1])) : ODO_C[i][0]);
        }
      }

      /* уведомления */
      var m = p < .45 ? 0 : p > .55 ? 1 : mode;
      if(m !== mode && m >= 0){ if(mode >= 0) flush(); mode = m; tClock = mode ? .5 : .2; }
      if(live && mode >= 0){
        tClock -= dt;
        if(tClock <= 0){ tClock = mode ? rnd(2.8, 3.8) : rnd(1.3, 2.1); addToast(mode === 1); }
      }
      var idx = 0;
      for(i = 0; i < toasts.length; i++){
        var q = toasts[i];
        if(q.gone){
          if(q.delay > 0){ q.delay -= dt; }
          else {
            q.x.x += q.vx*dt; q.x.t = q.x.x;
            step(q.o, 120, 22, dt); step(q.y, 200, 24, dt); step(q.s, 200, 24, dt);
            if(q.o.x < .02 || Math.abs(q.x.x) > 900){ q.el.remove(); toasts.splice(i, 1); i--; continue; }
          }
        } else {
          q.y.t = -idx*10 + (q.dy || 0); q.s.t = 1 - idx*.05; q.o.t = idx < 3 ? 1 - idx*.15 : 0;
          if(!(drag && drag.t === q)) step(q.x, 260, 22, dt);
          step(q.y, 300, 24, dt); step(q.s, 300, 24, dt); step(q.o, 260, 28, dt);
          q.el.style.zIndex = 10 - idx;
          q.el.style.pointerEvents = idx === 0 ? 'auto' : 'none';
          idx++;
        }
        q.el.style.opacity = clamp(q.o.x).toFixed(3);
        q.el.style.transform = 'translate3d(' + q.x.x.toFixed(1) + 'px,' + q.y.x.toFixed(1) + 'px,0) rotate(' + (q.x.x*.035).toFixed(2) + 'deg) scale(' + q.s.x.toFixed(4) + ')';
      }
    }
    return { layout: layout, frame: frame, live: true };
  };
})();
