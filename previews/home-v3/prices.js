/* «Услуги и цены» — один общий блок, три формата на выбор: ?prices=1 «Фокус», 2 «Дуга», 3 «Панели».
   Все форматы строятся из одного списка D: у каждой услуги одинаковый набор — метка, название, одна фраза, цена «от».
   Подтверждена только цена сайта под ключ; остальные — из данных сайта и помечены «пример».
   Движение — только трансформации и прозрачность на пружинах, текст всегда внутри своей плашки. */
(function(){
  var K = window.KP, sec = document.getElementById('offer');
  var stage = sec && sec.querySelector('.pr-stage');
  if(!K || !stage) return;

  var D = [
    { tag: 'Главное', t: 'Маркетинг под ключ', l: 'Хочу передать весь маркетинг одному специалисту.', p: 108900, u: '/ мес', ex: true, c: 'or' },
    { tag: 'ВК и Дзен', t: 'Соцсети', l: 'Хочу, чтобы группа приводила клиентов.', p: 49900, u: '/ мес', ex: true, c: 'bl' },
    { tag: 'Поиск и Алиса', t: 'Сайт в Яндексе', l: 'Хочу, чтобы меня находили в поиске.', p: 56900, u: '/ мес', ex: true, c: 'wh' },
    { tag: 'Яндекс Карты', t: 'Соцсети + Карты', l: 'Хочу, чтобы на картах выбирали меня.', p: 64800, u: '/ мес', ex: true, c: 'ink' },
    { tag: 'Разработка', t: 'Сайт под ключ', l: 'Хочу сайт, на котором удобно оставить заявку.', p: 150000, u: '', ex: false, c: 'bl' }
  ];
  var N = D.length;
  function fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0'); }
  function meta(d){ return (d.u ? '<i>' + d.u + '</i>' : '') + (d.ex ? '<em class="pr-ex">пример</em>' : ''); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function stepAll(list, k, c, dt, snap){
    var mv = false;
    list.forEach(function(s){
      if(snap){ s.x = s.t; s.v = 0; return; }
      K.step(s, k, c, dt);
      mv = mv || Math.abs(s.v) > .003 || Math.abs(s.x - s.t) > .001;
    });
    return mv;
  }
  var tr = function(x, y, z, rx, ry, rz, s){
    return 'perspective(1200px) translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,' + (z || 0).toFixed(1) + 'px) rotateX(' + (rx || 0).toFixed(2) +
      'deg) rotateY(' + (ry || 0).toFixed(2) + 'deg) rotateZ(' + (rz || 0).toFixed(2) + 'deg) scale(' + (s == null ? 1 : s).toFixed(4) + ')';
  };

  /* ---------- 1. «Фокус»: крупная карточка выбранной услуги + переключатель из пяти плашек с ценами ---------- */
  function V1(){
    var root = el('div', 'f1');
    var card = el('div', 'f1-card');
    card.innerHTML = '<i class="f1-glow"></i><div class="f1-in"><span class="pr-tag"></span><h3></h3><p></p>' +
      '<div class="f1-pr"><small>от</small><span class="f1-num"></span><b>₽</b><span class="f1-m"></span></div></div>';
    var list = el('div', 'f1-list');
    list.setAttribute('role', 'tablist');
    var ind = el('i', 'f1-ind');
    list.appendChild(ind);
    var btns = D.map(function(d, i){
      var b = el('button', 'f1-b c-' + d.c, '<span class="f1-t">' + d.t + '</span><span class="f1-v"><small>от</small> ' + fmt(d.p) + '\u00A0₽</span>');
      b.type = 'button'; b.setAttribute('role', 'tab');
      b.addEventListener('mouseenter', function(){ if(!K.mobile()) pick(i); });
      b.addEventListener('focus', function(){ pick(i); });
      b.addEventListener('click', function(){ pick(i); });
      list.appendChild(b);
      return b;
    });
    root.appendChild(card); root.appendChild(list);
    stage.appendChild(root);
    var inn = card.querySelector('.f1-in'), tag = inn.querySelector('.pr-tag'), h3 = inn.querySelector('h3'), pp = inn.querySelector('p');
    var num = inn.querySelector('.f1-num'), mm = inn.querySelector('.f1-m');
    var cur = -1, prevDigits = '';
    var I = { y: K.sp(0), h: K.sp(0) };
    var E = { c: K.sp(0), b: btns.map(function(){ return K.sp(0); }) };
    function roll(str){
      var same = str.length === prevDigits.length;
      var old = num.querySelectorAll('.oc');
      if(!same){
        num.textContent = '';
        for(var k = 0; k < str.length; k++){
          if(str[k] === '\u00A0'){ num.appendChild(el('span', 'osp')); continue; }
          var d = el('span', 'od'), col = el('span', 'oc');
          for(var n = 0; n < 10; n++) col.appendChild(el('span', null, String(n)));
          d.appendChild(col); num.appendChild(d);
        }
        old = num.querySelectorAll('.oc');
        void num.offsetWidth;
      }
      var digits = str.replace(/\u00A0/g, '');
      for(var j = 0; j < old.length; j++){
        old[j].style.transitionDelay = (j*.045).toFixed(3) + 's';
        old[j].style.transform = 'translateY(' + (-(+digits[j])*10) + '%)';
      }
      num.setAttribute('aria-label', str);
      prevDigits = str;
    }
    function pick(i){
      if(i === cur) return;
      cur = i;
      var d = D[i];
      btns.forEach(function(b, j){ b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
      card.className = 'f1-card c-' + d.c;
      ind.className = 'f1-ind c-' + d.c;
      tag.textContent = d.tag; h3.textContent = d.t; pp.textContent = d.l; mm.innerHTML = meta(d);
      inn.classList.remove('chg'); void inn.offsetWidth; inn.classList.add('chg');
      roll(fmt(d.p));
      I.y.t = btns[i].offsetTop; I.h.t = btns[i].offsetHeight;
      if(I.h.x === 0){ I.y.x = I.y.t; I.h.x = I.h.t; }
      go();
    }
    pick(0);
    var seenAt = -1;
    return {
      relayout: function(){ if(cur >= 0){ I.y.t = btns[cur].offsetTop; I.h.t = btns[cur].offsetHeight; I.y.x = I.y.t; I.h.x = I.h.t; } },
      frame: function(dt, t, seen, snap){
        if(seen && seenAt < 0) seenAt = t;
        if(!seen) seenAt = -1;
        var el0 = seenAt < 0 ? -1 : t - seenAt;
        E.c.t = el0 >= 0 ? 1 : 0;
        var pend = el0 >= 0 && el0 < .6;
        E.b.forEach(function(s, j){ s.t = el0 >= .12 + j*.07 ? 1 : 0; });
        var mv = stepAll([E.c].concat(E.b), 120, 15, dt, snap);
        mv = stepAll([I.y, I.h], 300, 26, dt, snap) || mv || pend;
        var c = E.c.x;
        card.style.opacity = K.clamp(c*1.8).toFixed(3);
        card.style.transform = tr(0, (1 - c)*44, (1 - c)*-80, (1 - c)*12, 0, 0, 1);
        E.b.forEach(function(s, j){
          btns[j].style.opacity = K.clamp(s.x*1.8).toFixed(3);
          btns[j].style.transform = tr((1 - s.x)*36, 0, 0, 0, (1 - s.x)*-24, 0, 1);
        });
        ind.style.opacity = K.clamp(E.b[cur].x*1.8).toFixed(3);
        ind.style.transform = 'translate3d(' + ((1 - E.b[cur].x)*36).toFixed(2) + 'px,' + I.y.x.toFixed(2) + 'px,0)';
        ind.style.height = Math.max(0, I.h.x).toFixed(2) + 'px';
        return mv;
      }
    };
  }

  /* ---------- 2. «Дуга»: пять лёгких карточек по дуге с глубиной, главная в центре и крупнее ---------- */
  function V2(){
    var root = el('div', 'f2'), row = el('div', 'f2-row');
    /* на ПК главная в центре дуги, на телефоне — первой в ленте */
    var VIS = [1, 2, 0, 3, 4];
    var cards = D.map(function(d, i){
      var c = el('article', 'f2-c c-' + d.c + (i === 0 ? ' main' : ''),
        '<span class="pr-tag">' + d.tag + '</span><h3>' + d.t + '</h3><p>' + d.l + '</p>' +
        '<div class="f2-pr"><small>от</small><b>' + fmt(d.p) + '\u00A0₽</b><span class="f2-m">' + meta(d) + '</span></div>');
      c.style.setProperty('--o', VIS.indexOf(i));
      c.tabIndex = 0;
      row.appendChild(c);
      return c;
    });
    root.appendChild(row);
    var dots = el('div', 'f2-dots');
    D.forEach(function(){ dots.appendChild(el('i')); });
    root.appendChild(dots);
    stage.appendChild(root);
    var hov = -1, seenAt = -1;
    var S = cards.map(function(){ return { x: K.sp(0), y: K.sp(0), z: K.sp(0), rz: K.sp(0), ry: K.sp(0), s: K.sp(1), e: K.sp(0) }; });
    var base = [];
    function relayout(){
      cards.forEach(function(c){ c.style.transform = 'none'; });
      var rr = row.getBoundingClientRect(), z = row.offsetWidth ? rr.width/row.offsetWidth : 1;
      base = cards.map(function(c){ var r = c.getBoundingClientRect(); return (r.left + r.width/2 - rr.left)/z - row.offsetWidth/2; });
    }
    cards.forEach(function(c, i){
      c.addEventListener('mouseenter', function(){ if(!K.mobile()){ hov = i; go(); } });
      c.addEventListener('mouseleave', function(){ if(hov === i){ hov = -1; go(); } });
      c.addEventListener('focus', function(){ hov = i; go(); });
      c.addEventListener('blur', function(){ if(hov === i){ hov = -1; go(); } });
    });
    row.addEventListener('scroll', go, { passive: true });
    relayout();
    return {
      relayout: relayout,
      frame: function(dt, t, seen, snap){
        if(seen && seenAt < 0) seenAt = t;
        if(!seen) seenAt = -1;
        var el0 = seenAt < 0 ? -1 : t - seenAt, mob = K.mobile(), mv = el0 >= 0 && el0 < .6, all = [];
        if(mob){
          var rr = row.getBoundingClientRect(), mid = rr.left + rr.width/2, act = 0, best = 1e9;
          cards.forEach(function(c, i){
            var r = c.getBoundingClientRect(), rel = (r.left + r.width/2 - mid)/(r.width || 1);
            if(Math.abs(rel) < best){ best = Math.abs(rel); act = i; }
            var a = Math.max(-1.5, Math.min(1.5, rel)), e = S[i].e;
            e.t = el0 >= i*.08 ? 1 : 0;
            mv = stepAll([e], 120, 15, dt, snap) || mv;
            c.style.opacity = K.clamp(e.x*1.8).toFixed(3);
            c.style.transform = tr(0, (1 - e.x)*40, -Math.abs(a)*60, 0, -a*16, 0, 1 - Math.abs(a)*.06);
          });
          [].forEach.call(dots.children, function(d, i){ d.className = i === act ? 'on' : ''; });
          return mv;
        }
        cards.forEach(function(c, i){
          var s = S[i], o = VIS.indexOf(i), rel = o - 2, ar = Math.abs(rel);
          var e = el0 >= .05 + ar*.1 ? 1 : 0;
          s.e.t = e;
          var lift = hov === i ? 1 : 0, push = hov >= 0 && hov !== i ? (VIS.indexOf(hov) < o ? 1 : -1) : 0;
          var tx = push*12, ty = ar*ar*9 + ar*6 - lift*18, tz = -ar*34 + lift*60;
          var rz = rel*2.4*(1 - lift), ry = -rel*7*(1 - lift), sc = (i === 0 ? 1.07 : 1) + lift*.03;
          s.x.t = K.lerp(-base[i], tx, s.e.x); s.y.t = K.lerp(70, ty, s.e.x); s.z.t = K.lerp(-160, tz, s.e.x);
          s.rz.t = K.lerp((rel || .4)*-7, rz, s.e.x); s.ry.t = ry; s.s.t = sc;
          all.push(s.x, s.y, s.z, s.rz, s.ry, s.s);
          mv = stepAll([s.e], 60, 12, dt, snap) || mv;
          c.style.zIndex = hov === i ? 6 : 5 - ar;
        });
        mv = stepAll(all, 170, 17, dt, snap) || mv;
        cards.forEach(function(c, i){
          var s = S[i];
          c.style.opacity = K.clamp(s.e.x*2.2).toFixed(3);
          c.style.transform = tr(s.x.x, s.y.x, s.z.x, 0, s.ry.x, s.rz.x, s.s.x);
        });
        return mv;
      }
    };
  }

  /* ---------- 3. «Панели»: ряд панелей, выбранная раскрывается на пружине; на телефоне — раскрывающийся список ---------- */
  function V3(){
    var root = el('div', 'f3');
    var ps = D.map(function(d, i){
      var p = el('div', 'f3-p c-' + d.c + (i === 0 ? ' main' : ''),
        '<div class="f3-s"><span class="f3-dot"></span><h3>' + d.t + '</h3><span class="f3-tg">' + d.tag + '</span><span class="f3-v"><small>от</small>' + fmt(d.p) + '\u00A0₽</span></div>' +
        '<div class="f3-x"><span class="pr-tag">' + d.tag + '</span><h3>' + d.t + '</h3><p>' + d.l + '</p>' +
        '<div class="f3-pr"><small>от</small><b>' + fmt(d.p) + '\u00A0₽</b><span class="f3-m">' + meta(d) + '</span></div></div>');
      p.tabIndex = 0; p.setAttribute('role', 'button');
      var timer;
      p.addEventListener('mouseenter', function(){ if(K.mobile()) return; clearTimeout(timer); timer = setTimeout(function(){ pick(i); }, 90); });
      p.addEventListener('mouseleave', function(){ clearTimeout(timer); });
      p.addEventListener('click', function(){ pick(i); });
      p.addEventListener('focus', function(){ pick(i); });
      root.appendChild(p);
      return p;
    });
    stage.appendChild(root);
    var act = 0, seenAt = -1, xw = 0, xin = 0, pad = 0;
    var A = ps.map(function(p, i){ return i === act ? 1 : 0; });
    var W = ps.map(function(p, i){ return K.sp(i === act ? 1 : 0); });
    var E = ps.map(function(){ return K.sp(0); });
    var nat = [];
    function pick(i){ if(i === act) return; act = i; ps.forEach(function(p, j){ p.classList.toggle('on', j === i); p.setAttribute('aria-expanded', j === i ? 'true' : 'false'); }); go(); }
    function relayout(){
      ps.forEach(function(p){ p.style.flexGrow = ''; var x = p.querySelector('.f3-x'); x.style.width = ''; x.style.height = ''; });
      if(K.mobile()){
        nat = ps.map(function(p){ var x = p.querySelector('.f3-x'); x.style.height = 'auto'; var h = x.scrollHeight; x.style.height = ''; return h; });
        return;
      }
      /* ширина раскрытой панели при конечной раскладке: текст внутри вёрстан под неё и не перестраивается во время движения */
      var gap = parseFloat(getComputedStyle(root).columnGap) || 0, tot = root.clientWidth - gap*(N - 1);
      xw = tot*GROW/(GROW + N - 1);
      var cs = getComputedStyle(ps[0]);
      pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      xin = xw - pad - parseFloat(cs.borderLeftWidth)*2;
      ps.forEach(function(p){ p.querySelector('.f3-x').style.width = xin + 'px'; });
    }
    var GROW = 3.3;
    ps[0].classList.add('on');
    relayout();
    return {
      relayout: relayout,
      frame: function(dt, t, seen, snap){
        if(seen && seenAt < 0) seenAt = t;
        if(!seen) seenAt = -1;
        var el0 = seenAt < 0 ? -1 : t - seenAt, mob = K.mobile();
        E.forEach(function(e, i){ e.t = el0 >= i*.08 ? 1 : 0; });
        /* телефон: текст раскрытой панели сначала гаснет, потом панель сворачивается — обрезанного текста не бывает */
        A.forEach(function(a, i){
          var on = i === act && (!mob || W[i].x > .97);
          A[i] = snap ? (on ? 1 : 0) : K.clamp(a + (on ? 1 : -1)*dt/.16);
          W[i].t = i === act || mob && A[i] > .001 ? 1 : 0;
        });
        var mv = stepAll(W, 150, 19, dt, snap) || el0 >= 0 && el0 < .6 || A.some(function(a, i){ return a > 0 && a < 1; });
        mv = stepAll(E, 120, 15, dt, snap) || mv;
        ps.forEach(function(p, i){
          var w = W[i].x, o = K.clamp(w), e = E[i].x, s = p.querySelector('.f3-s'), x = p.querySelector('.f3-x');
          p.style.opacity = K.clamp(e*1.8).toFixed(3);
          if(mob){
            p.style.flexGrow = '';
            x.style.height = (Math.max(0, w)*(nat[i] || 0)).toFixed(2) + 'px';
            x.style.opacity = A[i].toFixed(3);
            x.style.transform = '';
            s.querySelector('.f3-v').style.opacity = (1 - K.clamp(o*1.6)).toFixed(3);
            p.style.transform = tr(0, (1 - e)*30, 0, (1 - e)*-14, 0, 0, 1);
            return;
          }
          p.style.flexGrow = Math.max(.6, 1 + (GROW - 1)*w).toFixed(4);
          /* раскрытый текст свёрстан под конечную ширину; пока панель уже, он сжимается вместе с ней */
          var sc = xin ? Math.min(1, (p.clientWidth - pad)/xin) : 1;
          s.style.opacity = (1 - K.clamp(o*2.2)).toFixed(3);
          x.style.opacity = K.clamp((o - .5)/.5).toFixed(3);
          x.style.transform = 'translateY(' + ((1 - K.clamp((o - .4)/.6))*14).toFixed(2) + 'px) scale(' + sc.toFixed(4) + ')';
          p.style.transform = tr(0, (1 - e)*60, (1 - e)*-90, (1 - e)*16, 0, 0, 1);
        });
        return mv;
      }
    };
  }

  /* ---------- общий цикл ---------- */
  var VS = { '1': V1, '2': V2, '3': V3 };
  var q = new URLSearchParams(location.search);
  var v = VS[q.get('prices')] ? q.get('prices') : '1';
  var mod = null, raf = 0, last = 0, seen = false, fresh = true;
  function visible(){ var r = sec.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
  function tick(now){
    raf = 0;
    var dt = last ? Math.min(.05, (now - last)/1000) : 1/60;
    last = now;
    var r = stage.getBoundingClientRect();
    if(K.reduce) seen = true;
    else if(r.top < innerHeight*.78 && r.bottom > innerHeight*.12) seen = true;
    else if(r.top > innerHeight*1.05 || r.bottom < -innerHeight*.3) seen = false;
    var snap = fresh || K.reduce || !visible();
    fresh = false;
    var mv = mod ? mod.frame(snap ? 1 : dt, now/1000, seen, snap) : false;
    if((mv || seen && !K.reduce && mod && mod.live) && visible()) raf = requestAnimationFrame(tick);
    else last = 0;
  }
  function go(){ if(!raf) raf = requestAnimationFrame(tick); }
  function set(n){
    v = n;
    stage.textContent = '';
    stage.setAttribute('data-v', n);
    sec.setAttribute('data-prices', n);
    mod = VS[n]();
    fresh = !visible();
    seen = false;
    document.querySelectorAll('.prswitch button').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-p') === n); });
    go();
  }

  var sw = el('div', 'prswitch', '<span>Цены</span>');
  sw.setAttribute('aria-label', 'Формат блока цен');
  ['1', '2', '3'].forEach(function(n){
    var b = el('button', null, n);
    b.type = 'button'; b.setAttribute('data-p', n);
    b.addEventListener('click', function(){
      var u = new URL(location.href);
      if(n === '1') u.searchParams.delete('prices'); else u.searchParams.set('prices', n);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
      set(n);
    });
    sw.appendChild(b);
  });
  /* превью-переключатели — в один ряд внизу справа, чтобы не наслаиваться друг на друга */
  var dock = el('div', 'pdock');
  dock.appendChild(sw);
  ['.flowswitch', '.pswitch'].forEach(function(s){ var e = document.querySelector(s); if(e) dock.appendChild(e); });
  document.body.appendChild(dock);

  set(v);
  window.addEventListener('scroll', go, { passive: true });
  var rt;
  window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ if(mod) mod.relayout(); fresh = true; go(); }, 120); });
  function rl(){ if(mod) mod.relayout(); fresh = true; go(); }
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(rl);
  window.addEventListener('load', rl);
})();
