/* Вариант 4: кинетическая типографика. «ПРОБЛЕМЫ» на весь экран, буквы — 3D-карточки на пружинах: отталкиваются
   и наклоняются за курсором (на телефоне — за пальцем). При прокрутке буквы разлетаются, между ними пролетают боли,
   буквы переворачиваются в «РЕШЕНИЯ» и собираются на оранжевой плашке под логотипом KLIQ.
   Финальные места букв сняты с настоящего текста (с кернингом), поэтому слово встаёт ровно.
   Блок проходится примерно в три щелчка колеса: боли влетают и стоят → KLIQ и «РЕШЕНИЯ» → решения стоят.
   Прокрутка не тянет сцену, а переключает фазу на пороге; фаза доигрывается сама. RUN обязан совпадать с высотой секции в p4.css. */
(function(){
  var K = window.KP;
  K.v['4'] = function(el){
    var clamp = K.clamp, ease = K.ease, lerp = K.lerp, sp = K.sp, step = K.step;
    var ma = el.querySelector('.p4-ma'), mb = el.querySelector('.p4-mb');
    var word = el.querySelector('.p4-word'), plq = el.querySelector('.p4-plq');
    var kick = el.querySelector('.p4-kick'), kliq = el.querySelector('.p4-kliq');
    var fly = el.querySelectorAll('.pf'), ans = el.querySelectorAll('.p4-ans .sol'), ansBox = el.querySelector('.p4-ans');
    var hint = el.querySelector('.p4-hint'), flyBox = el.querySelector('.p4-fly');
    var TA = ma.textContent, TB = mb.textContent, TILT = -1.5, DEG = Math.PI/180;
    var W = 0, H = 0, FA = 100, FB = 80, A = [], B = [], S = [], fx = [], fy = [], FD = 0, FDY = 0;
    var kA = 0, kTo = 0, kX = 0, kTop = 0, qTop = 0, qX = 0, qFrom = 0, qFromX = 0;
    /* буквы разлетаются к краям: середину кадра занимают боли */
    var SC_D = [[.07,.15,-62],[.93,.11,78],[.13,.93,-115],[.86,.92,44],[.3,.05,128],[.97,.5,-76],[.03,.5,96],[.56,.95,-38]];
    var SC_M = [[.08,.1,-62],[.92,.1,78],[.08,.92,-115],[.92,.92,44],[.27,.11,128],[.64,.93,-76],[.36,.93,96],[.73,.11,-38]];
    /* время сцены в конце каждой фазы; пороги фаз и длина прокрутки секции в px */
    var PH = [0, .4, .82, 1], T_D = [8, 110, 220], T_M = [8, 130, 260], RUN_D = 330, RUN_M = 390, VMAX = 2.1;
    var FROT = [1.2, -.7, -1.1, .9, -.6];
    var qs = -1, ph = 0, i, k;

    var L = [];
    for(i = 0; i < TA.length; i++){
      var lt = document.createElement('span'); lt.className = 'p4l';
      var lc = document.createElement('span'); lc.className = 'p4c';
      var fa = document.createElement('b'); fa.className = 'p4a'; fa.textContent = TA[i];
      var fb = document.createElement('b'); fb.className = 'p4b'; fb.textContent = TB[i] || '';
      lc.appendChild(fa); lc.appendChild(fb); lt.appendChild(lc); word.appendChild(lt);
      L.push({ el: lt, lc: lc, a: fa, b: fb, x: sp(0), y: sp(0), rx: sp(0), ry: sp(0), rz: sp(0), init: false });
    }

    var ptr = { x: 0, y: 0, on: false, vx: 0, vy: 0, t: 0 };
    function setPtr(cx, cy){
      var r = el.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, now = performance.now();
      if(ptr.on && ptr.t){
        var d = Math.max(8, now - ptr.t)/1000;
        ptr.vx = ptr.vx*.5 + (x - ptr.x)/d*.5; ptr.vy = ptr.vy*.5 + (y - ptr.y)/d*.5;
      }
      ptr.x = x; ptr.y = y; ptr.t = now; ptr.on = true; K.kick();
    }
    el.addEventListener('pointermove', function(e){ if(e.pointerType === 'mouse') setPtr(e.clientX, e.clientY); });
    el.addEventListener('pointerleave', function(e){ if(e.pointerType === 'mouse'){ ptr.on = false; ptr.t = 0; } });
    el.addEventListener('touchstart', function(e){ var t = e.touches[0]; if(t){ ptr.t = 0; setPtr(t.clientX, t.clientY); } }, { passive: true });
    el.addEventListener('touchmove', function(e){ var t = e.touches[0]; if(t) setPtr(t.clientX, t.clientY); }, { passive: true });
    el.addEventListener('touchend', function(){ ptr.on = false; ptr.t = 0; });

    function textW(node){
      var r = document.createRange(); r.selectNodeContents(node);
      return r.getBoundingClientRect().width;
    }
    /* перенесённая строка оставляет блок во всю ширину — ужимаем плашку до самой длинной строки */
    function fitBox(node){
      var tf = node.style.transform;
      node.style.width = ''; node.style.transform = 'none';
      var r = document.createRange(), x0 = 1e9, x1 = -1e9, tops = {};
      node.childNodes.forEach(function(tn){
        if(tn.nodeType !== 3) return;
        r.selectNodeContents(tn);
        [].forEach.call(r.getClientRects(), function(b){ if(b.width){ x0 = Math.min(x0, b.left); x1 = Math.max(x1, b.right); tops[Math.round(b.top)] = 1; } });
      });
      if(Object.keys(tops).length > 1){
        var cs = getComputedStyle(node), w = x1 - x0;
        if(cs.boxSizing === 'border-box') w += parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
        node.style.width = Math.ceil(w + 1) + 'px';
      }
      node.style.transform = tf;
    }
    function chars(node, faces){
      var r = document.createRange(), er = el.getBoundingClientRect(), out = [], n = 0;
      node.childNodes.forEach(function(tn){
        if(tn.nodeType !== 3) return;
        for(var c = 0; c < tn.length; c++, n++){
          r.setStart(tn, c); r.setEnd(tn, c + 1);
          var b = r.getBoundingClientRect();
          out.push({ x: b.left - er.left + faces[n].offsetWidth/2, y: b.top - er.top + b.height/2, l: b.left - er.left, r: b.right - er.left });
        }
      });
      return out;
    }
    function layout(){
      W = el.clientWidth; H = el.clientHeight;
      if(!W || !H) return;
      var m = K.mobile();
      el.style.setProperty('--fa', '100px'); el.style.setProperty('--fb', '100px');
      var wa = textW(ma), wb = textW(mb);
      FA = Math.floor(Math.min(m ? Math.min(W/3.4, H*.2) : Math.min(W/6.3, H*.36), W*.98*100/wa));
      /* плашка (слово + поля + тень) целиком в кадре */
      FB = Math.floor(Math.min(m ? W/5.8 : Math.min(W/8.4, H*.19), (W*.92 - 10)*100/(wb + 44)));
      el.style.setProperty('--fa', FA + 'px');
      for(k = 0; k < ans.length; k++) fitBox(ans[k]);

      var agap = m ? 26 : Math.max(26, H*.05), klH, klW, ansH, PH, over, total;
      for(var n = 0; n < 8; n++){
        var kh = Math.round(FB*(m ? .5 : .42));
        el.style.setProperty('--fb', FB + 'px');
        el.style.setProperty('--kh', kh + 'px'); el.style.setProperty('--kp', Math.round(kh*.3) + 'px');
        klH = kliq.offsetHeight; klW = kliq.offsetWidth; ansH = ansBox.offsetHeight;
        PH = FB*1.08; over = klH*.3;
        total = klH - over + PH + agap + ansH;
        if(total <= H - 10) break;
        FB = Math.floor(FB*.94);
      }

      var kH = kick.offsetHeight, gapA = m ? 18 : 26;
      var maTop = Math.max(kH + gapA, (H - ma.offsetHeight)/2);
      ma.style.top = maTop + 'px';
      kA = maTop - kH - gapA; kX = (W - kick.offsetWidth)/2;
      A = chars(ma, L.map(function(l){ return l.a; }));

      var top0 = Math.max(0, (H - total)/2), pT = top0 + klH - over;
      mb.style.top = (pT - FB*.04) + 'px';
      var raw = chars(mb, L.slice(0, TB.length).map(function(l){ return l.b; }));
      var x0 = 1e9, x1 = -1e9;
      raw.forEach(function(c){ x0 = Math.min(x0, c.l); x1 = Math.max(x1, c.r); });
      var pad = FB*.22, pL = x0 - pad, pW = x1 - x0 + pad*2, oy = pT + PH/2;
      plq.style.left = pL + 'px'; plq.style.top = pT + 'px';
      plq.style.width = pW + 'px'; plq.style.height = PH + 'px';
      var cs = Math.cos(TILT*DEG), sn = Math.sin(TILT*DEG);
      B = raw.map(function(c){ var dx = c.x - pL, dy = c.y - oy; return { x: pL + dx*cs - dy*sn, y: oy + dx*sn + dy*cs }; });
      var ccx = pL + pW/2*cs, ccy = oy + pW/2*sn;
      qX = ccx - klW/2; qTop = top0 + (ccy - oy);
      qFrom = kA + kH/2 - klH/2; qFromX = W/2 - klW/2;
      kTo = qTop + klH/2 - kH/2;
      kliq.style.left = '0px'; kliq.style.top = '0px'; kick.style.left = '0px'; kick.style.top = '0px';
      ansBox.style.top = (pT + PH + agap) + 'px';

      S = (m ? SC_M : SC_D).map(function(f){ return { x: f[0]*W, y: f[1]*H, r: f[2] }; });
      /* боли встают столбиком между «Знакомые» сверху и нижним рядом букв, лесенкой влево-вправо */
      var ox = el.getBoundingClientRect().left - flyBox.getBoundingClientRect().left;
      var side = m ? 0 : W*.08, zig = m ? 0 : Math.min(48, W*.04);
      var rTop = Math.max(kH + (m ? 22 : 30), H*(m ? .17 : .13)), rBot = Math.min(H*(m ? .85 : .86), H*.92 - FA*.25 - 10), band = (rBot - rTop)/fly.length;
      FD = m ? 0 : Math.min(170, W*.13); FDY = m ? 34 : 0;
      fx = []; fy = [];
      for(k = 0; k < fly.length; k++){
        fitBox(fly[k]);
        var w = fly[k].offsetWidth, room = W - 2*side - w;
        var off = (k % 2 ? 1 : -1)*Math.min(zig, Math.max(0, room/2));
        fx.push(ox + (W - w)/2 + off);
        fy.push(rTop + band*(k + .5) - fly[k].offsetHeight/2);
      }
      kTop = 0;
      L.forEach(function(l, j){ if(!l.init){ l.x.x = l.x.t = A[j].x; l.y.x = l.y.t = A[j].y; l.init = true; } });
    }

    /* Автономный плавный цикл без привязки к прокрутке:
       0..1.7с «ПРОБЛЕМЫ» → 1.7..4.9с боли → 4.9..6.7с «РЕШЕНИЯ» на плашке KLIQ → 6.7..10.4с решения (пауза на чтение) → 10.4..11.4с возврат */
    var secEl = el.closest('section') || el;
    var cycT = 0, CYC_TOTAL = 6.4;
    function inViewport25(){
      var r = secEl.getBoundingClientRect();
      var ov = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      return ov >= Math.min(r.height, innerHeight) * 0.12;
    }

    /* Своевременный живой цикл: сразу при входе на блок влетают боли (0.2..2.0с),
       затем быстрый переворот в KLIQ / РЕШЕНИЯ (2.0..2.7с) и чёткие решения (2.7..6.5с) —
       пользователь успевает увидеть ВСЁ до начала следующего блока! */
    function scene(){
      if(K.reduce) return PH[3];
      var c = cycT % CYC_TOTAL;
      if(c < 0.16) return PH[0];
      if(c < 1.15) return PH[1];
      if(c < 1.55) return PH[2];
      if(c < 5.6) return PH[3];
      return PH[0];
    }
    function onScreen(){ var r = secEl.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }

    function frame(p0, t, dt){
      if(!A.length) return;
      var live = !K.reduce;
      var inV = inViewport25(); if(inV && live) cycT += dt; else if(!inV && live && cycT > 0){ cycT = 0; qs = 0; }
      ptr.vx *= Math.pow(.02, dt); ptr.vy *= Math.pow(.02, dt);
      var qt = scene();
      if(qs < 0 || !live || !onScreen()) qs = qt;
      else {
        var d = qt - qs, vm = VMAX*(qs > .8 && qt > .8 ? .55 : 1)*dt;
        var dq = Math.min(vm, Math.abs(d)*(1 - Math.exp(-8*dt)) + .0004);
        qs = Math.abs(d) <= dq ? qt : qs + (d > 0 ? dq : -dq);
      }
      var p = qs;
      var swap = clamp((p - .47)/.07);
      var pk = ease(clamp((p - .6)/.08));
      var xo = clamp((p - .55)/.08), mv = ease(clamp((p - .57)/.15));
      var ko = clamp(1 - xo*2), qo = clamp(xo*2 - 1);
      var ky = lerp(kA, kTop, ease(clamp((p - .04)/.16)));
      kick.style.opacity = ko.toFixed(3);
      kick.style.visibility = ko > 0 ? '' : 'hidden';
      kick.style.transform = 'translate3d(' + kX.toFixed(1) + 'px,' + lerp(ky, kTo, mv).toFixed(1) + 'px,0) rotate(-1.5deg)';
      kliq.style.opacity = qo.toFixed(3);
      kliq.style.transform = 'translate3d(' + lerp(qFromX, qX, mv).toFixed(1) + 'px,' + lerp(qFrom - kA + ky, qTop, mv).toFixed(1) + 'px,0) rotate(-1.5deg) scale(' + (.7 + .3*K.back(qo)).toFixed(4) + ')';
      hint.style.opacity = (1 - clamp(p/.05)).toFixed(3);
      plq.style.transform = 'rotate(' + TILT + 'deg) scaleX(' + pk.toFixed(4) + ')';
      plq.style.opacity = pk > 0 ? 1 : 0;

      var flip = K.smooth(swap)*180;
      for(i = 0; i < L.length; i++){
        var l = L[i];
        var e1 = ease(clamp((p - .05 - i*.012)/.2));
        var e2 = i < TB.length ? ease(clamp((p - .55 - i*.017)/.15)) : 0;
        var a = A[i], s = S[i], b = B[i] || s;
        var amp = Math.min(e1, 1 - e2);
        var x, y, rot;
        if(e2 > 0){ x = lerp(s.x, b.x, e2); y = lerp(s.y, b.y, e2); rot = lerp(s.r, TILT, e2); }
        else { x = lerp(a.x, s.x, e1); y = lerp(a.y, s.y, e1); rot = lerp(0, s.r, e1); }
        var rx = 0, ry = flip;
        if(live){
          x += Math.sin(t*.9 + i*1.7)*18*amp; y += Math.cos(t*.8 + i)*14*amp;
          rot += Math.sin(t*1.3 + i)*22*amp;
          rx += Math.sin(t*1.1 + i*2)*28*amp; ry += Math.cos(t*.9 + i)*26*amp;
          y += Math.sin(t*1.8 + i*.6)*3*(1 - e1);
        }
        var ga = lerp(1, .46, e1), gb = lerp(.46*FA/FB, 1, e2);
        var vis = swap >= .5 ? gb*FB : ga*FA;
        if(ptr.on && live){
          var dx = l.x.x - ptr.x, dy = l.y.x - ptr.y, d = Math.sqrt(dx*dx + dy*dy) || 1, R = vis*1.1 + 60;
          if(d < R){
            var f = 1 - d/R; f = f*f*(3 - 2*f);
            /* буква на плашке только покачивается и не выходит за её край */
            var on = e2 > .9, str = on ? .32 : .7, sy = on ? .35 : 1;
            x += dx/d*f*vis*str*.35; y += (dy < 0 ? -1 : 1)*Math.max(.55, Math.abs(dy/d))*f*vis*str*sy;
            rx += -dy/d*f*68*str; ry += dx/d*f*74*str; rot += dx/d*f*10;
            l.x.v += ptr.vx*f*dt*4*sy; l.y.v += ptr.vy*f*dt*4*sy;
          }
        }
        l.x.t = x; l.y.t = y; l.rz.t = rot; l.rx.t = rx; l.ry.t = ry;
        step(l.x, 140, 16, dt); step(l.y, 140, 16, dt);
        step(l.rz, 120, 12, dt); step(l.rx, 120, 12, dt); step(l.ry, 120, 13, dt);
        /* белой буква становится только приземлившись на уже готовую плашку, в полёте она тёмная */
        l.el.classList.toggle('lt', i < TB.length && pk >= 1 && e2 > .98 && Math.abs(l.x.x - b.x) < FB*.08 && Math.abs(l.y.x - b.y) < FB*.06);
        l.el.style.transform = 'translate3d(' + l.x.x.toFixed(2) + 'px,' + l.y.x.toFixed(2) + 'px,0)';
        l.lc.style.transform = 'perspective(900px) rotateZ(' + l.rz.x.toFixed(3) + 'deg) rotateX(' + l.rx.x.toFixed(3) + 'deg) rotateY(' + l.ry.x.toFixed(3) + 'deg)';
        l.a.style.transform = 'translate(-50%,-50%) scale(' + ga.toFixed(4) + ')';
        l.b.style.transform = 'translate(-50%,-50%) rotateY(180deg) scale(' + gb.toFixed(4) + ')';
        if(i >= TB.length) l.el.style.opacity = (1 - swap).toFixed(3);
      }

      /* боль влетает со своей стороны с пружинным доводом, стоит, затем улетает дальше по ходу движения */
      for(k = 0; k < fly.length; k++){
        var dir = k % 2 ? 1 : -1;
        var qi = clamp((p - .1 - k*.04)/.14), qx = clamp((p - .41 - k*.02)/.09);
        var bi = K.back(qi), bx = qx*qx, hold = Math.min(qi, 1 - qx);
        var px = fx[k] - dir*FD*(1 - bi) + dir*FD*1.2*bx;
        var py = fy[k] + FDY*(1 - bi) - FDY*bx;
        var pr = FROT[k] - dir*6*(1 - bi) + dir*4*bx;
        if(live){ py += Math.sin(t*1.1 + k*1.3)*3*hold; pr += Math.sin(t*.8 + k*2.1)*.5*hold; }
        var fo = Math.min(clamp(qi*2.2), 1 - clamp(qx*1.4));
        fly[k].style.opacity = fo.toFixed(3);
        fly[k].style.visibility = fo > 0 ? 'visible' : 'hidden';
        fly[k].style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0) rotate(' + pr.toFixed(2) + 'deg) scale(' + (.9 + .1*bi - .06*bx).toFixed(4) + ')';
      }
      var ROT = [.6, -1, .8];
      for(k = 0; k < ans.length; k++){
        var aq = clamp((p - .83 - k*.04)/.09);
        var sc = aq > 0 ? .8 + .2*K.back(aq) : .8;
        ans[k].style.opacity = aq > 0 ? Math.min(1, aq*2.5).toFixed(3) : 0;
        ans[k].style.transform = 'translateY(' + ((1 - K.out(aq))*60).toFixed(1) + 'px) rotate(' + (ROT[k] + (1 - aq)*8*(k % 2 ? 1 : -1)).toFixed(2) + 'deg) scale(' + sc.toFixed(4) + ')';
      }
    }
    /* у варианта своя высота секции — пусть змейка и остальная страница перемерятся */
    function remeasure(){ qs = -1; ph = 0; window.dispatchEvent(new Event('resize')); }
    return { layout: layout, frame: frame, live: true, enter: remeasure, leave: remeasure };
  };
})();
