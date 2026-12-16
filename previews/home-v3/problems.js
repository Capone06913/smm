(function(){
  var sec = document.getElementById('problems');
  if(!sec) return;
  var stage = sec.querySelector('.pstage');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clamp(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t){ return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2; }
  function smooth(t){ return t*t*(3 - 2*t); }
  function lerp(a, b, t){ return a + (b - a)*t; }
  function mobile(){ return window.innerWidth < 1024; }

  var q = new URLSearchParams(location.search).get('problems');
  var v = /^[123]$/.test(q || '') ? q : '1';
  var btns = document.querySelectorAll('.pswitch button');
  function setV(n){
    v = n;
    sec.setAttribute('data-v', n);
    btns.forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-v') === n); });
    layout();
    render(cur);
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

  /* ---------- 1 ---------- */
  var v1 = sec.querySelector('.pv1');
  var v1rows = v1.querySelectorAll('.flip'), v1in = v1.querySelectorAll('.flip-in'), v1ph = v1.querySelectorAll('.p1-ph');
  var v1cur = v1.querySelector('.kcur'), v1ring = v1.querySelector('.kring');
  var v1n = v1.querySelector('[data-n]'), v1end = v1.querySelector('.p1-end'), v1btn = v1end.querySelector('.btn');
  var v1pts = [], v1start = {x:0, y:0}, v1fin = {x:0, y:0};
  function layout1(){
    v1pts = [];
    for(var i = 0; i < v1ph.length; i++){
      var ph = v1ph[i], fa = ph.parentNode, fi = v1in[i];
      v1pts.push({ x: fi.offsetLeft + fa.offsetLeft + ph.offsetLeft + ph.offsetWidth - Math.min(26, ph.offsetWidth*.06),
                   y: fi.offsetTop + fa.offsetTop + ph.offsetTop + ph.offsetHeight*.62 });
    }
    v1start = mobile() ? { x: v1.clientWidth*.62, y: v1.clientHeight*.9 } : { x: v1.clientWidth*.86, y: v1.clientHeight*.94 };
    v1fin = { x: v1end.offsetLeft + v1btn.offsetLeft + v1btn.offsetWidth*.7, y: v1end.offsetTop + v1btn.offsetTop + v1btn.offsetHeight*.6 };
  }
  function render1(p){
    var pp = clamp(p/.86), solved = 0, cx, cy, sc = 1, ring = -1;
    for(var i = 0; i < 3; i++){
      var s = clamp(pp*3 - i);
      var sel = clamp((s - .16)/.24), c = clamp((s - .42)/.16), fl = ease(clamp((s - .52)/.36));
      v1rows[i].style.setProperty('--sel', sel.toFixed(3));
      v1in[i].style.setProperty('--r', (fl*180).toFixed(2));
      if(fl > .5) solved++;
      var from = i ? v1pts[i-1] : v1start;
      if(pp*3 >= i && (pp*3 < i + 1 || i === 2)){
        var m = ease(clamp(s/.16));
        cx = lerp(from.x, v1pts[i].x, m); cy = lerp(from.y, v1pts[i].y, m);
        if(c > 0 && c < 1) sc = 1 - .2*Math.sin(Math.PI*c);
        if(s >= .42 && s < .8) ring = (s - .42)/.38;
      }
    }
    if(cx === undefined){ cx = v1start.x; cy = v1start.y; }
    var e = clamp((p - .86)/.1);
    if(e > 0){ var me = ease(e); cx = lerp(v1pts[2].x, v1fin.x, me); cy = lerp(v1pts[2].y, v1fin.y, me); }
    v1end.style.setProperty('--end', smooth(clamp((p - .84)/.12)).toFixed(3));
    var w = v1cur.offsetWidth || 50;
    v1cur.style.transform = 'translate(' + (cx - w*.05).toFixed(1) + 'px,' + (cy - w*.05).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
    if(ring >= 0){
      v1ring.style.opacity = (1 - ring).toFixed(3);
      v1ring.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px) scale(' + (.3 + ring*1.6).toFixed(3) + ')';
    } else v1ring.style.opacity = 0;
    v1n.textContent = solved;
  }

  /* ---------- 2 ---------- */
  var v2 = sec.querySelector('.pv2');
  var v2list = v2.querySelectorAll('.p2-list li'), v2n = v2.querySelectorAll('.p2-n');
  var v2line = v2.querySelector('.p2-chart .line'), v2area = v2.querySelector('.p2-chart .area');
  var v2chart = v2.querySelector('.p2-chart'), v2dot = v2.querySelector('.p2-chart .p2-dot');
  var DOWN = [60,80,70,110,130,150,175], UP = [175,160,150,120,95,60,30];
  var CHAOS = [[4,8,-7],[50,4,6],[22,30,-3],[56,40,9],[2,58,5],[44,70,-8]];
  var CHAOS_M = [[2,6,-6],[48,2,6],[10,30,-4],[50,40,8],[0,60,5],[46,72,-7]];
  var ORDER = [[0,50],[51,50],[0,66],[51,66],[0,82],[51,82]];
  var v2layer = v2.querySelector('.p2-layer');
  function layout2(){
    var H = v2layer.clientHeight, start = H*.48, hs = [];
    for(var r = 0; r < 3; r++) hs.push(Math.max(v2n[r*2].offsetHeight, v2n[r*2+1].offsetHeight));
    var gap = Math.max(8, Math.min(28, (H - start - hs[0] - hs[1] - hs[2])/3)), y = start;
    ORDER = [];
    for(r = 0; r < 3; r++){ var tp = y/H*100; ORDER.push([0, tp], [51, tp]); y += hs[r] + gap; }
  }
  function render2(p){
    var x = smooth(clamp((p - .42)/.2));
    v2.style.setProperty('--x', x.toFixed(3));
    v2.style.setProperty('--o', ease(clamp((p - .44)/.16)).toFixed(3));
    for(var i = 0; i < v2list.length; i++) v2list[i].style.setProperty('--k', ease(clamp((p - .06 - i*.13)/.14)).toFixed(3));
    var t = ease(clamp((p - .22)/.5));
    v2chart.classList.toggle('up', t > .5);
    v2.classList.toggle('ok', x > .5);
    var pts = DOWN.map(function(d, k){ return [k*100, lerp(d, UP[k], t)]; });
    var d = 'M' + pts[0][0] + ' ' + pts[0][1].toFixed(1);
    for(var k = 1; k < pts.length; k++){
      var a = pts[k-1], b = pts[k], mx = (a[0] + b[0])/2;
      d += 'C' + mx + ' ' + a[1].toFixed(1) + ' ' + mx + ' ' + b[1].toFixed(1) + ' ' + b[0] + ' ' + b[1].toFixed(1);
    }
    v2line.setAttribute('d', d);
    v2area.setAttribute('d', d + 'L600 220L0 220Z');
    var svgH = v2chart.clientHeight - 26;
    v2dot.style.left = '100%';
    v2dot.style.top = (26 + pts[6][1]/220*svgH).toFixed(1) + 'px';
    var ch = mobile() ? CHAOS_M : CHAOS;
    for(var j = 0; j < v2n.length; j++){
      var lp = ease(clamp((p - .16 - j*.06)/.4)), n = v2n[j];
      n.style.left = lerp(ch[j][0], ORDER[j][0], lp).toFixed(2) + '%';
      n.style.top = lerp(ch[j][1], ORDER[j][1], lp).toFixed(2) + '%';
      n.style.transform = 'rotate(' + lerp(ch[j][2], 0, lp).toFixed(2) + 'deg)';
      n.style.setProperty('--j', (1 - lp).toFixed(3));
      var nx = smooth(clamp((p - .3 - j*.06)/.22));
      n.style.setProperty('--x', nx.toFixed(3));
      n.classList.toggle('ok', nx > .5);
      n.style.zIndex = lp > .5 ? 2 : 3 + j;
    }
  }

  /* ---------- 3 ---------- */
  var v3 = sec.querySelector('.pv3');
  var v3s = v3.querySelectorAll('.p3-s'), v3head = v3.querySelector('.p3-head'), v3board = v3.querySelector('.p3-board');
  var TINT = ['#FFE3D1', '#fff', '#DCE4FD', '#FFE3D1', '#DCE4FD', '#fff'];
  var SC_D = [[.56,.02,-6],[.83,.12,5],[.62,.42,-3],[.95,.56,7],[.08,.72,4],[.40,.88,-7]];
  var SC_M = [[0,.02,-6],[1,.14,5],[.12,.38,-4],[.95,.54,7],[.04,.76,4],[.9,.96,-7]];
  var v3L = null, v3hy = 0;
  function layout3(){
    var W = v3.clientWidth, H = v3.clientHeight, m = mobile(), hh = v3head.offsetHeight;
    v3.style.setProperty('--hh', (hh + 12) + 'px');
    var sw = m ? Math.min(172, W*.46) : Math.max(210, Math.min(290, W*.215)), sh = m ? 104 : Math.round(sw*.6);
    var bx = m ? 0 : W*.48, bw = m ? W : W*.52, by = m ? hh + 12 : 0;
    var top = by + (m ? 50 : 62), gap = m ? 8 : 10, pad = m ? 12 : 18;
    var th = Math.min(m ? 84 : 104, (H - top - pad - gap*5)/6), tw = bw - pad*2;
    v3.style.setProperty('--bh', (top + 6*th + 5*gap + pad - by) + 'px');
    v3hy = m ? 0 : Math.max(0, (top + 6*th + 5*gap + pad - hh)/2);
    var items = [];
    for(var i = 0; i < 6; i++){
      var f = m ? SC_M[i] : SC_D[i], sx, sy;
      if(m){ sx = f[0]*(W - sw); sy = hh + 18 + f[1]*(H - hh - 18 - sh); }
      else { sx = f[0]*(W - sw); sy = f[1]*(H - sh); }
      items.push({ sx: sx, sy: sy, r: f[2], sw: sw, sh: sh, tx: bx + pad, ty: top + i*(th + gap), tw: tw, th: th });
      v3s[i].style.setProperty('--bg', TINT[i]);
    }
    v3L = items;
  }
  function render3(p){
    if(!v3L) return;
    v3.style.setProperty('--x', smooth(clamp((p - .42)/.2)).toFixed(3));
    v3board.style.setProperty('--b', smooth(clamp((p - .3)/.14)).toFixed(3));
    v3head.style.setProperty('--bt', smooth(clamp((p - .88)/.1)).toFixed(3));
    v3head.style.setProperty('--hy', (ease(clamp((p - .62)/.3))*v3hy).toFixed(1) + 'px');
    sec.setAttribute('data-done', p > .95 ? '1' : '0');
    for(var i = 0; i < 6; i++){
      var it = v3L[i], s = v3s[i];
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

  function layout(){
    if(v === '1') layout1();
    else if(v === '2') layout2();
    else layout3();
  }
  function render(p){
    if(v === '1') render1(p);
    else if(v === '2') render2(p);
    else render3(p);
  }

  function target(){
    if(reduce) return 1;
    var r = sec.getBoundingClientRect();
    var hdr = parseFloat(getComputedStyle(stage).top) || 0;
    var run = sec.offsetHeight - stage.offsetHeight;
    return run > 0 ? clamp((hdr - r.top)/run) : 0;
  }
  var cur = target(), raf = 0;
  function tick(){
    raf = 0;
    var t = target(), d = t - cur;
    cur = Math.abs(d) < .0006 ? t : cur + d*.14;
    render(cur);
    if(cur !== t) raf = requestAnimationFrame(tick);
  }
  function kick(){ if(!raf) raf = requestAnimationFrame(tick); }
  window.addEventListener('scroll', kick, {passive: true});
  var rt;
  window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ layout(); render(cur); kick(); }, 120); });

  setV(v);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(); render(cur); });
  window.addEventListener('load', function(){ layout(); render(cur); });
})();
