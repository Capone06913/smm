/* Вариант 4: кинетическая типографика. «ПРОБЛЕМЫ» на весь экран; буквы — карточки на пружинах: отталкиваются и
   поворачиваются в 3D за курсором (на телефоне — за пальцем). Прокрутка: буквы разлетаются по краям, в центре по одной
   проявляются проблемы, затем буквы в полёте переворачиваются и встают в «РЕШЕНИЯ» на оранжевой плашке под логотипом KLIQ.
   Финальные места букв сняты с настоящего текста (с кернингом), поэтому слово собирается ровно. */
(function(){
  var K = window.KP;
  K.v['4'] = function(el){
    var clamp = K.clamp, ease = K.ease, lerp = K.lerp, sp = K.sp, step = K.step;
    var ma = el.querySelector('.p4-ma'), mb = el.querySelector('.p4-mb');
    var kick = el.querySelector('.p4-kick'), kliq = el.querySelector('.p4-kliq'), plq = el.querySelector('.p4-plq');
    var word = el.querySelector('.p4-word'), probs = el.querySelectorAll('.p4-probs li');
    var ansBox = el.querySelector('.p4-ans'), sols = el.querySelectorAll('.p4-sl'), hint = el.querySelector('.p4-hint');
    var TA = ma.textContent, TB = mb.textContent, DEG = Math.PI/180, TILT = -1.5;
    var i, k;

    var L = [];
    for(i = 0; i < TA.length; i++){
      var lt = document.createElement('span'); lt.className = 'p4l';
      var lc = document.createElement('span'); lc.className = 'p4c';
      var fa = document.createElement('b'); fa.className = 'p4a'; fa.textContent = TA[i];
      var fb = document.createElement('b'); fb.className = 'p4b'; fb.textContent = TB[i] || '';
      lc.appendChild(fa); lc.appendChild(fb); lt.appendChild(lc); word.appendChild(lt);
      L.push({ el: lt, lc: lc, fa: fa, fb: fb, x: sp(0), y: sp(0), rx: sp(0), ry: sp(0), rz: sp(0), s: sp(1), init: false });
    }
    var PW = [];
    probs.forEach(function(li, n){
      var ws = li.textContent.split(' '), out = [];
      li.textContent = '';
      var num = document.createElement('span'); num.className = 'p4n'; num.setAttribute('aria-hidden', 'true');
      num.textContent = '0' + (n + 1) + ' / 0' + probs.length;
      li.appendChild(num); out.push(num);
      ws.forEach(function(w, n){
        var s = document.createElement('span'); s.className = 'p4w';
        s.textContent = w + (n < ws.length - 1 ? ' ' : '');
        li.appendChild(s); out.push(s);
      });
      PW.push({ li: li, ws: out, shown: true });
    });
    var solS = []; sols.forEach(function(){ solS.push(sp(0)); });
    var plS = sp(0), klS = sp(0), kkS = sp(1);

    var W = 0, H = 0, FA = 100, FB = 80, mob = false, sB = .44;
    var home = [], slot = [], orb = [], kc = { x: 0, y: 0 };
    var ORB_R = [-28, 34, -40, 26, -32, 40, -22, 30];
    var ROTS = [-1, .8, -.6];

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

    function chars(node, faces){
      var tn = node.firstChild, r = document.createRange(), er = el.getBoundingClientRect(), out = [];
      for(var n = 0; n < tn.length; n++){
        r.setStart(tn, n); r.setEnd(tn, n + 1);
        var b = r.getBoundingClientRect();
        out.push({ x: b.left - er.left + faces[n].offsetWidth/2, y: b.top - er.top + b.height/2, l: b.left - er.left, r: b.right - er.left });
      }
      return out;
    }
    function layout(){
      W = el.clientWidth; H = el.clientHeight; mob = K.mobile();
      if(!W || !H) return;
      el.style.setProperty('--fa', '100px'); el.style.setProperty('--fb', '100px');
      var wa = ma.getBoundingClientRect().width, wb = mb.getBoundingClientRect().width;
      FA = Math.floor(Math.min(H*(mob ? .15 : .3), W*(mob ? .94 : .92)*100/wa));
      FB = Math.floor(Math.min(H*(mob ? .095 : .17), (W*(mob ? .9 : .84) - 12)*100/(wb + 60)));
      sB = mob ? .8 : .44;
      el.style.setProperty('--fa', FA + 'px'); el.style.setProperty('--fb', FB + 'px');
      el.style.setProperty('--kf', Math.max(15, Math.round(FA*(mob ? .3 : .13))) + 'px');
      el.style.setProperty('--pf', (mob ? Math.min(30, W*.082) : Math.min(62, Math.max(34, Math.min(W*.046, H*.075)))).toFixed(1) + 'px');
      var sf = mob ? 16 : Math.max(18, Math.min(30, Math.min(W*.022, H*.036)));
      el.style.setProperty('--sf', sf.toFixed(1) + 'px');
      el.style.setProperty('--sg', Math.round(mob ? 10 : sf*.6) + 'px');
      var kh = Math.round(FB*(mob ? .52 : .42));
      el.style.setProperty('--kh', kh + 'px'); el.style.setProperty('--kp', Math.round(kh*.3) + 'px');

      var kH = kick.offsetHeight, kW = kick.offsetWidth, gA = FA*.1;
      var topA = Math.max(0, (H - (kH + gA + FA))/2 - H*.02);
      kick.style.left = ((W - kW)/2).toFixed(1) + 'px'; kick.style.top = topA.toFixed(1) + 'px';
      wa = ma.getBoundingClientRect().width;
      ma.style.left = ((W - wa)/2).toFixed(1) + 'px'; ma.style.top = (topA + kH + gA).toFixed(1) + 'px';
      home = chars(ma, L.map(function(l){ return l.fa; }));

      var klH = kliq.offsetHeight, klW = kliq.offsetWidth, PH = FB*1.16, over = klH*.32, G1 = Math.max(mob ? 20 : 28, FB*.3);
      var SH = ansBox.offsetHeight, total = klH - over + PH + G1 + SH;
      var top0 = Math.max(0, (H - total)/2 - (mob ? 0 : H*.015));
      var pTop = top0 + klH - over;
      wb = mb.getBoundingClientRect().width;
      mb.style.left = ((W - wb)/2).toFixed(1) + 'px'; mb.style.top = (pTop + (PH - FB)/2 + FB*.02).toFixed(1) + 'px';
      var raw = chars(mb, L.slice(0, TB.length).map(function(l){ return l.fb; }));
      var x0 = 1e9, x1 = -1e9;
      raw.forEach(function(c){ x0 = Math.min(x0, c.l); x1 = Math.max(x1, c.r); });
      var padX = FB*.3, pL = x0 - padX, pW = x1 - x0 + padX*2, cx = pL + pW/2, cy = pTop + PH/2;
      plq.style.left = pL.toFixed(1) + 'px'; plq.style.top = pTop.toFixed(1) + 'px';
      plq.style.width = pW.toFixed(1) + 'px'; plq.style.height = PH.toFixed(1) + 'px';
      var cs = Math.cos(TILT*DEG), sn = Math.sin(TILT*DEG);
      slot = raw.map(function(c){ var dx = c.x - cx, dy = c.y - cy; return { x: cx + dx*cs - dy*sn, y: cy + dx*sn + dy*cs }; });
      kliq.style.left = (cx - klW/2).toFixed(1) + 'px'; kliq.style.top = top0.toFixed(1) + 'px';
      kc = { x: cx, y: top0 + klH/2 };
      ansBox.style.top = (pTop + PH + G1).toFixed(1) + 'px';

      PW.forEach(function(q){ q.li.style.visibility = ''; q.li.style.top = (H*.5 - q.li.offsetHeight/2).toFixed(1) + 'px'; q.shown = true; });
      /* соседние буквы уходят в разные стороны (вверх/вниз), поэтому при разлёте не пересекаются */
      orb = home.map(function(c, n){
        var up = n % 2 === 0, j = (n >> 1) % 2;
        return { x: W*.5 + (c.x - W*.5)*(mob ? .92 : 1.1), y: H*(up ? (mob ? .13 : .14) + j*.05 : (mob ? .87 : .86) - j*.05), r: ORB_R[n] };
      });
      hint.style.top = (topA + kH + gA + FA + Math.max(22, FA*.3)).toFixed(1) + 'px'; hint.style.bottom = 'auto';
      L.forEach(function(l, n){
        if(!l.init){ l.x.x = l.x.t = home[n].x; l.y.x = l.y.t = home[n].y; l.init = true; }
      });
    }

    function frame(p, t, dt){
      if(!home.length) return;
      var live = !K.reduce, tum = live ? 1 : 0;
      ptr.vx *= Math.pow(.02, dt); ptr.vy *= Math.pow(.02, dt);

      kkS.t = p < .075 ? 1 : 0; step(kkS, 160, 18, dt);
      var kk = clamp(kkS.x);
      kick.style.opacity = kk.toFixed(3);
      kick.style.transform = 'translate3d(0,' + ((1 - kk)*-24).toFixed(1) + 'px,0) rotate(-2deg) scale(' + (.86 + .14*kkS.x).toFixed(4) + ')';
      plS.t = clamp((p - .615)/.16); step(plS, 150, 17, dt);
      var pg = clamp(plS.x, 0, 1.2);
      plq.style.opacity = pg > .01 ? 1 : 0;
      plq.style.transform = 'rotate(' + TILT + 'deg) scale(' + Math.max(0, plS.x).toFixed(4) + ',' + Math.min(1, .75 + .5*Math.max(0, plS.x)).toFixed(4) + ')';
      klS.t = p > .735 ? 1 : 0; step(klS, 170, 14, dt);
      kliq.style.opacity = clamp(klS.x*1.6).toFixed(3);
      kliq.style.transform = 'translate3d(0,' + ((1 - klS.x)*20).toFixed(1) + 'px,0) rotate(' + (2 + (1 - klS.x)*10).toFixed(2) + 'deg) scale(' + (.6 + .4*klS.x).toFixed(4) + ')';
      hint.style.opacity = (1 - clamp(p/.05)).toFixed(3);

      for(k = 0; k < PW.length; k++){
        var q = PW[k], u = (p - .185 - k*.08)/.08;
        if(!(u > 0 && u < 1)){ if(q.shown){ q.shown = false; q.li.style.visibility = 'hidden'; } continue; }
        if(!q.shown){ q.shown = true; q.li.style.visibility = ''; }
        for(var w = 0; w < q.ws.length; w++){
          var ein = ease(clamp((u - w*.045)/.26)), eout = ease(clamp((u - .8 - w*.025)/.17));
          var ws = q.ws[w].style;
          ws.opacity = (ein*(1 - eout)).toFixed(3);
          ws.transform = 'perspective(700px) translate3d(0,' + ((1 - ein)*.6 - eout*.5).toFixed(3) + 'em,0) rotateX(' + ((1 - ein)*-75 + eout*55).toFixed(1) + 'deg)';
        }
      }

      for(i = 0; i < L.length; i++){
        var l = L[i], h = home[i], o = orb[i], last = i >= TB.length;
        var a1 = ease(clamp((p - .06 - i*.006)/.07));
        var a2 = ease(clamp((p - (last ? .6 : .585 + i*.018))/.1));
        var dxo = Math.sin(t*.5 + i*1.3)*W*.012*tum, dyo = Math.cos(t*.45 + i)*H*.016*tum;
        var bx = lerp(h.x, o.x + dxo, a1), by = lerp(h.y, o.y + dyo, a1);
        var g = last ? kc : slot[i];
        var tx = lerp(bx, g.x, a2), ty = lerp(by, g.y, a2);
        var tz = lerp(0, o.r + Math.sin(t*.6 + i)*14*tum, a1);
        var trx = lerp(0, Math.sin(t*.7 + i*2)*38*tum, a1)*(1 - a2);
        var tryy = lerp(0, Math.cos(t*.55 + i)*42*tum, a1)*(1 - a2) + (last ? 0 : 180*a2);
        tz = lerp(tz, last ? tz + 90 : TILT, a2);
        var ts = lerp(lerp(1, sB, a1), last ? 0 : 1, a2);
        if(a1 === 0){ ty += Math.sin(t*1.3 + i*.7)*FA*.012*tum; tz += Math.sin(t*1.1 + i)*1.2*tum; }
        if(ptr.on && live && ts > .05){
          var size = ts*(a2 > .5 ? FB : FA), dx = l.x.x - ptr.x, dy = l.y.x - ptr.y, d = Math.sqrt(dx*dx + dy*dy) || 1, R = size*1.05 + 70;
          if(d < R){
            var f = 1 - d/R; f = f*f*(3 - 2*f);
            var str = a2 > .9 ? .32 : .7;
            tx += dx/d*f*size*str*.35; ty += (dy < 0 ? -1 : 1)*Math.max(.55, Math.abs(dy/d))*f*size*str; ts *= 1 + .1*f;
            trx += -dy/d*f*68*str; tryy += dx/d*f*74*str; tz += dx/d*f*10;
            l.x.v += ptr.vx*f*dt*4; l.y.v += ptr.vy*f*dt*4;
          }
        }
        l.x.t = tx; l.y.t = ty; l.rz.t = tz; l.rx.t = trx; l.ry.t = tryy; l.s.t = ts;
        step(l.x, 110, 13, dt); step(l.y, 110, 13, dt);
        step(l.rx, 120, 11, dt); step(l.ry, 120, 12, dt); step(l.rz, 120, 12, dt); step(l.s, 150, 16, dt);
        var sc = Math.max(0, l.s.x);
        l.el.style.transform = 'translate3d(' + l.x.x.toFixed(2) + 'px,' + l.y.x.toFixed(2) + 'px,0)';
        l.el.style.visibility = sc < .01 ? 'hidden' : '';
        l.lc.style.transform = 'perspective(900px) rotateZ(' + l.rz.x.toFixed(3) + 'deg) rotateX(' + l.rx.x.toFixed(3) + 'deg) rotateY(' + l.ry.x.toFixed(3) + 'deg) scale(' + sc.toFixed(4) + ')';
      }

      for(k = 0; k < sols.length; k++){
        var ss = solS[k];
        ss.t = p > .78 + k*.045 ? 1 : 0; step(ss, 170, 15, dt);
        var sa = ss.x;
        sols[k].style.opacity = clamp(sa*1.6).toFixed(3);
        sols[k].style.transform = 'translate3d(0,' + ((1 - sa)*36).toFixed(1) + 'px,0) rotate(' + (ROTS[k] + (1 - sa)*6*(k % 2 ? 1 : -1)).toFixed(2) + 'deg) scale(' + (.86 + .14*sa).toFixed(4) + ')';
      }
    }
    return { layout: layout, frame: frame, live: true };
  };
})();
