/* Блок «Знакомые проблемы»: ядро (прогресс прокрутки, цикл кадров, переключатель) и варианты 1 и 3.
   Варианты 2, 4, 5 лежат в p2.js, p4.js, p5.js и регистрируются в KP.v. */
(function(){
  var K = window.KP = { v: {} };
  K.reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  K.clamp = function(v){ return v < 0 ? 0 : v > 1 ? 1 : v; };
  K.ease = function(t){ return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2; };
  K.out = function(t){ return 1 - Math.pow(1 - t, 3); };
  K.back = function(t){ var c = 1.9; return 1 + (c + 1)*Math.pow(t - 1, 3) + c*Math.pow(t - 1, 2); };
  K.smooth = function(t){ return t*t*(3 - 2*t); };
  K.lerp = function(a, b, t){ return a + (b - a)*t; };
  K.mobile = function(){ return window.innerWidth < 1024; };
  K.rnd = function(a, b){ return a + Math.random()*(b - a); };
  K.f = function(n){ return n.toFixed(2); };
  K.sp = function(x){ return { x: x, v: 0, t: x }; };
  K.step = function(s, k, c, dt){
    if(K.reduce || dt > .2){ s.x = s.t; s.v = 0; return s.x; }
    var n = Math.max(1, Math.ceil(dt*240)), h = dt/n;
    for(var i = 0; i < n; i++){ s.v += (-k*(s.x - s.t) - c*s.v)*h; s.x += s.v*h; }
    return s.x;
  };
  K.odo = function(box, digits){
    var cols = [];
    box.textContent = '';
    for(var c = 0; c < digits; c++){
      var d = document.createElement('span'); d.className = 'od';
      var col = document.createElement('span'); col.className = 'oc';
      for(var n = 0; n < 10; n++){ var s = document.createElement('span'); s.textContent = n; col.appendChild(s); }
      d.appendChild(col); box.appendChild(d); cols.push(col);
    }
    var val = -1;
    return function(v){
      v = Math.max(0, Math.round(v));
      if(v === val) return;
      val = v;
      var str = String(v), lead = digits - str.length;
      for(var c = 0; c < digits; c++){
        var ch = c < lead ? 0 : +str[c - lead];
        cols[c].style.transform = 'translateY(' + (-ch*10) + '%)';
        cols[c].parentNode.classList.toggle('hid', c < lead && c < digits - 1);
      }
    };
  };

  var clamp = K.clamp, ease = K.ease, smooth = K.smooth, lerp = K.lerp;

  /* ---------- 1. Клик — и решено ---------- */
  K.v['1'] = function(el){
    var rows = el.querySelectorAll('.flip'), fin = el.querySelectorAll('.flip-in'), ph = el.querySelectorAll('.p1-ph');
    var cur = el.querySelector('.kcur'), rings = el.querySelectorAll('.kring'), burst = el.querySelector('.kburst');
    var dots = el.querySelectorAll('.p1-dots i'), end = el.querySelector('.p1-end'), btn = end.querySelector('.btn');
    var pts = [], start = {x:0, y:0}, fin2 = {x:0, y:0}, last = -1;
    function layout(){
      pts = [];
      for(var i = 0; i < ph.length; i++){
        var p = ph[i], fa = p.parentNode, fi = fin[i];
        pts.push({ x: fi.offsetLeft + fa.offsetLeft + p.offsetLeft + p.offsetWidth - Math.min(26, p.offsetWidth*.06),
                   y: fi.offsetTop + fa.offsetTop + p.offsetTop + p.offsetHeight*.62 });
      }
      start = K.mobile() ? { x: el.clientWidth*.62, y: el.clientHeight*.9 } : { x: el.clientWidth*.86, y: el.clientHeight*.94 };
      fin2 = { x: end.offsetLeft + btn.offsetLeft + btn.offsetWidth*.7, y: end.offsetTop + btn.offsetTop + btn.offsetHeight*.6 };
      last = -1;
    }
    function arc(a, b, t){
      var mx = (a.x + b.x)/2, my = Math.min(a.y, b.y) - 90;
      var u = 1 - t;
      return { x: u*u*a.x + 2*u*t*mx + t*t*b.x, y: u*u*a.y + 2*u*t*my + t*t*b.y };
    }
    function frame(p){
      if(p === last || !pts.length) return;
      last = p;
      var pp = clamp(p/.86), c = null, sc = 1, rot = 0, ring = -1, bq = -1;
      for(var i = 0; i < 3; i++){
        var s = clamp(pp*3 - i);
        var sel = clamp((s - .14)/.22), press = clamp((s - .38)/.12), fl = clamp((s - .47)/.43);
        var ang = fl <= 0 ? 0 : 180*K.back(fl);
        var bump = Math.sin(Math.PI*clamp((s - .42)/.16));
        rows[i].style.setProperty('--sel', sel.toFixed(3));
        rows[i].style.transform = bump > 0 ? 'translateY(' + (bump*6).toFixed(1) + 'px) scale(' + (1 - bump*.02).toFixed(4) + ')' : '';
        fin[i].style.transform = 'translateZ(' + (Math.sin(Math.PI*fl)*90).toFixed(1) + 'px) rotateX(' + ang.toFixed(2) + 'deg)';
        dots[i].classList.toggle('on', fl > .5);
        if(pp*3 >= i && (pp*3 < i + 1 || i === 2)){
          c = arc(i ? pts[i-1] : start, pts[i], ease(clamp(s/.16)));
          if(press > 0 && press < 1){ var k = Math.sin(Math.PI*press); sc = 1 - .26*k; rot = -12*k; }
          if(s >= .44 && s < .9) ring = (s - .44)/.46;
          if(s >= .44 && s < .74) bq = (s - .44)/.3;
        }
      }
      if(!c) c = start;
      var e = clamp((p - .86)/.1);
      if(e > 0) c = arc(pts[2], fin2, ease(e));
      end.style.setProperty('--end', smooth(clamp((p - .84)/.12)).toFixed(3));
      var w = cur.offsetWidth || 50;
      cur.style.transform = 'translate(' + (c.x - w*.05).toFixed(1) + 'px,' + (c.y - w*.05).toFixed(1) + 'px) rotate(' + rot.toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')';
      for(var r = 0; r < 2; r++){
        var q = ring - r*.16;
        if(q >= 0 && q < 1){
          rings[r].style.opacity = (1 - q).toFixed(3);
          rings[r].style.transform = 'translate(' + c.x.toFixed(1) + 'px,' + c.y.toFixed(1) + 'px) scale(' + (.3 + K.out(q)*(r ? 2.6 : 1.8)).toFixed(3) + ')';
        } else rings[r].style.opacity = 0;
      }
      if(bq >= 0){
        burst.style.opacity = (1 - bq).toFixed(3);
        burst.style.transform = 'translate(' + c.x.toFixed(1) + 'px,' + c.y.toFixed(1) + 'px) rotate(' + (bq*30).toFixed(1) + 'deg)';
        burst.style.setProperty('--d', (16 + K.out(bq)*58).toFixed(1) + 'px');
      } else burst.style.opacity = 0;
    }
    return { layout: layout, frame: frame };
  };

  /* ---------- 3. Мысли → план ---------- */
  K.v['3'] = function(el){
    var sec = el.closest('section');
    var st = el.querySelectorAll('.p3-s'), head = el.querySelector('.p3-head'), board = el.querySelector('.p3-board');
    var TINT = ['#FFE3D1', '#fff', '#DCE4FD', '#FFE3D1', '#DCE4FD', '#fff'];
    var SC_D = [[.56,.02,-6],[.83,.12,5],[.62,.42,-3],[.95,.56,7],[.08,.72,4],[.40,.88,-7]];
    var SC_M = [[0,.02,-6],[1,.14,5],[.12,.38,-4],[.95,.54,7],[.04,.76,4],[.9,.96,-7]];
    var L = null, hy = 0, last = -1;
    function layout(){
      var W = el.clientWidth, H = el.clientHeight, m = K.mobile(), hh = head.offsetHeight;
      el.style.setProperty('--hh', (hh + 12) + 'px');
      var sw = m ? Math.min(172, W*.46) : Math.max(210, Math.min(290, W*.215)), sh = m ? 104 : Math.round(sw*.6);
      var bx = m ? 0 : W*.48, bw = m ? W : W*.52, by = m ? hh + 12 : 0;
      var top = by + (m ? 50 : 62), gap = m ? 8 : 10, pad = m ? 12 : 18;
      var th = Math.min(m ? 84 : 104, (H - top - pad - gap*5)/6), tw = bw - pad*2;
      el.style.setProperty('--bh', (top + 6*th + 5*gap + pad - by) + 'px');
      hy = m ? 0 : Math.max(0, (top + 6*th + 5*gap + pad - hh)/2);
      L = [];
      for(var i = 0; i < 6; i++){
        var f = m ? SC_M[i] : SC_D[i], sx, sy;
        if(m){ sx = f[0]*(W - sw); sy = hh + 18 + f[1]*(H - hh - 18 - sh); }
        else { sx = f[0]*(W - sw); sy = f[1]*(H - sh); }
        L.push({ sx: sx, sy: sy, r: f[2], sw: sw, sh: sh, tx: bx + pad, ty: top + i*(th + gap), tw: tw, th: th });
        st[i].style.setProperty('--bg', TINT[i]);
      }
      last = -1;
    }
    function frame(p){
      if(!L || p === last) return;
      last = p;
      el.style.setProperty('--x', smooth(clamp((p - .42)/.2)).toFixed(3));
      board.style.setProperty('--b', smooth(clamp((p - .3)/.14)).toFixed(3));
      head.style.setProperty('--bt', smooth(clamp((p - .88)/.1)).toFixed(3));
      head.style.setProperty('--hy', (ease(clamp((p - .62)/.3))*hy).toFixed(1) + 'px');
      sec.setAttribute('data-done', p > .95 ? '1' : '0');
      for(var i = 0; i < 6; i++){
        var it = L[i], s = st[i];
        var k = ease(clamp((p - .04 - i*.055)/.12));
        var lp = ease(clamp((p - .4 - i*.05)/.28));
        var drift = (1 - lp)*(i % 2 ? -1 : 1)*p*50;
        var x = lerp(it.sx, it.tx, lp), y = lerp(it.sy + drift, it.ty, lp);
        s.style.width = lerp(it.sw, it.tw, lp).toFixed(1) + 'px';
        s.style.height = lerp(it.sh, it.th, lp).toFixed(1) + 'px';
        s.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + lerp(it.r, 0, lp).toFixed(2) + 'deg)';
        s.style.setProperty('--k', k.toFixed(3));
        s.style.setProperty('--m', clamp((lp - .25)/.4).toFixed(3));
        s.style.setProperty('--x', smooth(clamp((lp - .45)/.35)).toFixed(3));
        s.style.zIndex = lp > 0 && lp < 1 ? 4 : 2;
      }
    }
    return { layout: layout, frame: frame };
  };

  /* ---------- ядро ---------- */
  K.start = function(){
    var sec = document.getElementById('problems');
    if(!sec) return;
    var stage = sec.querySelector('.pstage');
    var mods = {}, v = '1', mod = null;
    var btns = document.querySelectorAll('.pswitch button');

    function get(n){
      if(!mods[n] && K.v[n]) mods[n] = K.v[n](sec.querySelector('.pv' + n), sec);
      return mods[n];
    }
    function target(){
      if(K.reduce) return 1;
      var r = sec.getBoundingClientRect();
      var hdr = parseFloat(getComputedStyle(stage).top) || 0;
      var run = sec.offsetHeight - stage.offsetHeight;
      return run > 0 ? clamp((hdr - r.top)/run) : 0;
    }
    var cur = target(), raf = 0, visible = true, lastT = 0;
    function tick(now){
      raf = 0;
      var dt = lastT ? Math.min(.05, (now - lastT)/1000) : 1/60;
      lastT = now;
      var t = target(), d = t - cur;
      cur = Math.abs(d) < .0006 ? t : cur + d*(1 - Math.pow(.86, dt*60));
      if(mod) mod.frame(cur, now/1000, dt);
      if((visible && mod && mod.live && !K.reduce) || cur !== t) raf = requestAnimationFrame(tick);
      else lastT = 0;
    }
    function kick(){ if(!raf) raf = requestAnimationFrame(tick); }
    K.kick = kick;

    function setV(n){
      if(mod && mod.leave) mod.leave();
      v = n;
      sec.setAttribute('data-v', n);
      btns.forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-v') === n); });
      mod = get(n);
      if(mod){ mod.layout(); if(mod.enter) mod.enter(); mod.frame(cur, performance.now()/1000, 1/60); }
      kick();
    }
    btns.forEach(function(b){
      b.addEventListener('click', function(){
        var n = b.getAttribute('data-v');
        var u = new URL(location.href);
        u.searchParams.set('problems', n);
        history.replaceState(null, '', u);
        setV(n);
        window.dispatchEvent(new Event('resize'));
      });
    });

    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ visible = es[0].isIntersecting; if(visible) kick(); }).observe(sec);
    }
    window.addEventListener('scroll', kick, {passive: true});
    var rt;
    function relayout(){ if(mod){ mod.layout(); mod.frame(cur, performance.now()/1000, 1/60); } kick(); }
    window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(relayout, 120); });

    var q = new URLSearchParams(location.search).get('problems');
    setV(/^[1-5]$/.test(q || '') ? q : '1');
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    window.addEventListener('load', relayout);
  };
})();
