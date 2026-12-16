/* Вариант 4: кинетическая типографика. «ПРОБЛЕМЫ» на весь экран, буквы отталкиваются от курсора,
   при прокрутке разлетаются, между ними пролетают боли, и буквы собираются в «РЕШЕНИЯ» на оранжевой плашке. */
(function(){
  var K = window.KP;
  K.v['4'] = function(el){
    var clamp = K.clamp, ease = K.ease, lerp = K.lerp;
    var ma = el.querySelector('.p4-ma'), mb = el.querySelector('.p4-mb');
    var sa = ma.querySelectorAll('span'), sb = mb.querySelectorAll('span');
    var lts = el.querySelectorAll('.lt'), plq = el.querySelector('.p4-plq'), kick = el.querySelector('.p4-kick');
    var fly = el.querySelectorAll('.pf'), ans = el.querySelectorAll('.p4-ans .sol'), ansBox = el.querySelector('.p4-ans');
    var hint = el.querySelector('.p4-hint');
    var W = 0, H = 0, FA = 100, FB = 80, A = [], B = [], S = [], fw = [], fy = [], FW = 0, kA = 0, kB = 0;
    var flyBox = el.querySelector('.p4-fly');
    var SC_D = [[.07,.15,-62],[.93,.11,78],[.17,.87,-115],[.84,.86,44],[.43,.07,128],[.97,.5,-76],[.03,.5,96],[.6,.94,-38]];
    var SC_M = [[.1,.12,-62],[.88,.1,78],[.14,.9,-115],[.86,.88,44],[.5,.06,128],[.92,.52,-76],[.06,.48,96],[.55,.96,-38]];
    var L = [];
    for(var i = 0; i < lts.length; i++){
      L.push({ el: lts[i], a: lts[i].querySelector('.a'), b: lts[i].querySelector('.b'), ox: 0, oy: 0, vx: 0, vy: 0 });
    }
    var ptr = { x: -9999, y: -9999, on: false };
    function setPtr(x, y){
      var r = el.getBoundingClientRect();
      ptr.x = x - r.left; ptr.y = y - r.top; ptr.on = true; K.kick();
    }
    el.addEventListener('pointermove', function(e){ setPtr(e.clientX, e.clientY); });
    el.addEventListener('pointerleave', function(){ ptr.on = false; });
    el.addEventListener('touchmove', function(e){ var t = e.touches[0]; if(t) setPtr(t.clientX, t.clientY); }, { passive: true });
    el.addEventListener('touchend', function(){ ptr.on = false; });

    function centers(row, spans){
      var out = [];
      for(var k = 0; k < spans.length; k++){
        var s = spans[k];
        out.push({ x: row.offsetLeft + s.offsetLeft + s.offsetWidth/2, y: row.offsetTop + s.offsetTop + s.offsetHeight/2 });
      }
      return out;
    }
    function fit(row, size, maxW){
      el.style.setProperty(row === ma ? '--fa' : '--fb', size + 'px');
      var w = row.scrollWidth;
      if(w > maxW){ size = Math.floor(size*maxW/w); el.style.setProperty(row === ma ? '--fa' : '--fb', size + 'px'); }
      return size;
    }
    function layout(){
      W = el.clientWidth; H = el.clientHeight;
      var m = K.mobile();
      FA = fit(ma, Math.round(m ? Math.min(W/3.4, H*.2) : Math.min(W/6.3, H*.36)), W*.98);
      FB = fit(mb, Math.round(m ? W/5.8 : Math.min(W/8.4, H*.19)), W*.9);
      var kh = kick.offsetHeight, gapA = m ? 18 : 26;
      var maTop = Math.max(kh + gapA, (H - ma.offsetHeight)/2);
      ma.style.top = maTop + 'px';
      var ansH = ansBox.offsetHeight, agap = m ? 26 : Math.max(26, H*.05);
      var mbTop = Math.max(kh + gapA, (H - FB*1.12 - agap - ansH)/2 + (m ? 0 : kh*.4));
      mb.style.top = mbTop + 'px';
      kA = maTop - kh - gapA; kB = mbTop - kh - gapA*.8;
      A = centers(ma, sa); B = centers(mb, sb);
      var sc = m ? SC_M : SC_D;
      S = sc.map(function(f){ return { x: f[0]*W, y: f[1]*H, r: f[2] }; });
      var x0 = 1e9, x1 = -1e9;
      for(var k = 0; k < sb.length; k++){ x0 = Math.min(x0, mb.offsetLeft + sb[k].offsetLeft); x1 = Math.max(x1, mb.offsetLeft + sb[k].offsetLeft + sb[k].offsetWidth); }
      var pad = FB*.22, top = mb.offsetTop + FB*.04, h = FB*1.08;
      plq.style.left = (x0 - pad) + 'px'; plq.style.top = top + 'px';
      plq.style.width = (x1 - x0 + pad*2) + 'px'; plq.style.height = h + 'px';
      ansBox.style.top = (top + h + agap) + 'px';
      FW = flyBox.clientWidth;
      var bands = m ? [.24,.38,.52,.66,.8] : [.2,.35,.5,.65,.8];
      fw = []; fy = [];
      for(k = 0; k < fly.length; k++){ fw.push(fly[k].offsetWidth); fy.push(bands[k]*H - fly[k].offsetHeight/2); }
    }

    function frame(p, t, dt){
      if(!A.length) return;
      var live = !K.reduce;
      var swap = clamp((p - .33)/.07);
      var pk = ease(clamp((p - .66)/.1));
      el.style.setProperty('--x', clamp((p - .46)/.1).toFixed(3));
      kick.style.transform = 'translate(-50%,' + lerp(kA, kB, ease(clamp((p - .5)/.2))).toFixed(1) + 'px) rotate(-1.5deg)';
      el.classList.toggle('lit', pk > .55);
      hint.style.opacity = (1 - clamp(p/.06)).toFixed(3);
      plq.style.transform = 'rotate(-1.5deg) scaleX(' + pk.toFixed(4) + ')';
      plq.style.opacity = pk > 0 ? 1 : 0;

      for(var i = 0; i < L.length; i++){
        var l = L[i];
        var e1 = ease(clamp((p - .08 - i*.012)/.24));
        var e2 = i < 7 ? ease(clamp((p - .46 - i*.022)/.22)) : 0;
        var a = A[i], s = S[i], b = B[i] || s;
        var amp = Math.min(e1, 1 - e2);
        var x, y, rot;
        if(e2 > 0){ x = lerp(s.x, b.x, e2); y = lerp(s.y, b.y, e2); rot = lerp(s.r, 0, e2); }
        else { x = lerp(a.x, s.x, e1); y = lerp(a.y, s.y, e1); rot = lerp(0, s.r, e1); }
        if(live){
          x += Math.sin(t*.9 + i*1.7)*18*amp; y += Math.cos(t*.8 + i)*14*amp;
          rot += Math.sin(t*1.3 + i)*22*amp;
          y += Math.sin(t*1.8 + i*.6)*3*(1 - amp);
        }
        var ga = lerp(1, .46, e1), gb = lerp(.46*FA/FB, 1, e2);
        var vis = e2 > 0 || swap >= 1 ? gb*FB : ga*FA;
        var tgx = 0, tgy = 0;
        if(ptr.on && live){
          var dx = x - ptr.x, dy = y - ptr.y, d = Math.sqrt(dx*dx + dy*dy) || 1, R = vis*1.25 + 40;
          if(d < R){ var f = 1 - d/R; f *= f; tgx = dx/d*f*vis*.75; tgy = dy/d*f*vis*.75; }
        }
        if(live){
          l.vx += ((tgx - l.ox)*190 - l.vx*14)*dt; l.vy += ((tgy - l.oy)*190 - l.vy*14)*dt;
          l.ox += l.vx*dt; l.oy += l.vy*dt;
        }
        rot += l.ox*.14;
        l.el.style.transform = 'translate3d(' + (x + l.ox).toFixed(1) + 'px,' + (y + l.oy).toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
        l.a.style.transform = 'translate(-50%,-50%) scale(' + ga.toFixed(4) + ')';
        l.b.style.transform = 'translate(-50%,-50%) scale(' + gb.toFixed(4) + ')';
        l.a.style.opacity = (1 - swap).toFixed(3);
        l.b.style.opacity = swap.toFixed(3);
        if(i === 7) l.el.style.opacity = (1 - swap).toFixed(3);
      }

      for(var k = 0; k < fly.length; k++){
        var st = .12 + k*.06, q = clamp((p - st)/.3), dir = k % 2 ? 1 : -1;
        var fx = dir < 0 ? lerp(FW + 40, -fw[k] - 40, q) : lerp(-fw[k] - 40, FW + 40, q);
        fly[k].style.opacity = q > 0 && q < 1 ? 1 : 0;
        fly[k].style.transform = 'translate3d(' + fx.toFixed(1) + 'px,' + fy[k].toFixed(1) + 'px,0) rotate(' + (dir*(k % 3 - 1)*2.5).toFixed(1) + 'deg)';
      }
      var ROT = [.6, -1, .8];
      for(k = 0; k < ans.length; k++){
        var aq = clamp((p - .76 - k*.05)/.12);
        var sc = aq > 0 ? .8 + .2*K.back(aq) : .8;
        ans[k].style.opacity = aq > 0 ? Math.min(1, aq*2.5).toFixed(3) : 0;
        ans[k].style.transform = 'translateY(' + ((1 - K.out(aq))*60).toFixed(1) + 'px) rotate(' + (ROT[k] + (1 - aq)*8*(k % 2 ? 1 : -1)).toFixed(2) + 'deg) scale(' + sc.toFixed(4) + ')';
      }
    }
    return { layout: layout, frame: frame, live: true };
  };
})();
