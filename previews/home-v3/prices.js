/* «Услуги и цены» — один общий блок. Форматы: 2 «Дуга», 3 «Панели», 4 «3D-слои», 5 «Объёмные панели», 6 «Витрина».
   По умолчанию 4.
   Порядок услуг от понятной задачи к полному маркетингу: первыми «Соцсети» (открыты по умолчанию),
   последним — «Маркетинг под ключ» с оранжевым акцентом и бейджем «Главное».
   Подтверждена только цена сайта под ключ; остальные помечены «пример». Все цены — «от», без скидок.
   Живые сцены услуг — в price-scenes.js. Движение — только трансформации и прозрачность, текст всегда внутри своей плашки. */
(function(){
  var K = window.KP, S = window.KPS, sec = document.getElementById('offer');
  var stage = sec && sec.querySelector('.pr-stage');
  if(!K || !S || !stage) return;

  var D = [
    { tag: 'ВК и Дзен', t: 'Соцсети', l: 'Хочу, чтобы группа приводила клиентов.', p: 49900, u: '/ мес', ex: true, c: 'bl', s: 'feed' },
    { tag: 'Поиск и Алиса', t: 'Сайт в Яндексе', l: 'Хочу, чтобы меня находили в поиске.', p: 56900, u: '/ мес', ex: true, c: 'wh', s: 'serp' },
    { tag: 'Яндекс Карты', t: 'Соцсети + Карты', l: 'Хочу, чтобы на картах выбирали меня.', p: 64800, u: '/ мес', ex: true, c: 'ink', s: 'map' },
    { tag: 'Разработка', t: 'Сайт под ключ', l: 'Хочу сайт, на котором удобно оставить заявку.', p: 150000, u: '', ex: false, c: 'bl', s: 'site' },
    { tag: 'Всё в одних руках', t: 'Маркетинг под ключ', l: 'Хочу, чтобы весь маркетинг был в одних руках.', p: 108900, u: '/ мес', ex: true, c: 'or', s: 'all', main: true }
  ];
  var N = D.length, BADGE = '<span class="pr-badge">Главное</span>';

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
  /* Бегущая кромка только у карточки под курсором: угол градиента едет сам и доворачивается к указателю.
     Пять таких градиентов сразу не держат 60 кадров, поэтому у соседей кромка стоит на своём месте. */
  function edge(rim, on, s, dt, snap, u, v){
    if(!on || snap) return;
    s.ang = ((s.ang || 0) + dt * .32) % 1;
    s.em = (s.em || 0) + dt;
    if(!s.ew || s.em > .25){
      s.em = 0;
      var host = rim.parentElement;
      if(host && host.clientWidth){ s.ew = host.clientWidth; s.eh = host.clientHeight; }
    }
    if(!s.ew || !s.eh) return;
    var aim = (Math.atan2(v, u) / (Math.PI * 2) + .5) % 1;
    /* центр лампы идёт по контуру с отступом, чтобы полоска не вылезала за карточку и не раздвигала страницу */
    var w = Math.max(8, s.ew - 4), h = Math.max(8, s.eh - 4);
    var d = ((s.ang * .82 + aim * .18) % 1) * 2 * (w + h), x, y, rot;
    if(d < w){ x = 2 + d; y = 2; rot = 0; }
    else if(d < w + h){ x = 2 + w; y = 2 + (d - w); rot = 90; }
    else if(d < w * 2 + h){ x = 2 + w - (d - w - h); y = 2 + h; rot = 180; }
    else { x = 2; y = 2 + h - (d - w * 2 - h); rot = 90; }
    var val = 'translate3d(' + (x - 38).toFixed(1) + 'px,' + (y - 2).toFixed(1) + 'px,8px) rotate(' + rot + 'deg)';
    if(rim._t !== val){ rim.style.transform = val; rim._t = val; }
  }
  var tr = function(x, y, z, rx, ry, rz, s){
    return 'perspective(1200px) translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,' + (z || 0).toFixed(1) + 'px) rotateX(' + (rx || 0).toFixed(2) +
      'deg) rotateY(' + (ry || 0).toFixed(2) + 'deg) rotateZ(' + (rz || 0).toFixed(2) + 'deg) scale(' + (s == null ? 1 : s).toFixed(4) + ')';
  };
  function sgn(v){ return v > 0 ? 1 : v < 0 ? -1 : 0; }

  /* ---------- 2. «Дуга» ----------
     ПК: на подъезде колода раскрывается веером по дуге (пружина с перелётом, по очереди от центра).
     Выбранная карточка (наведение, клик, фокус) выдвигается вперёд и поднимается, наклоняется за курсором, по ней идёт блик,
     тень под ней становится мягче и глубже; соседи расступаются и уходят в глубину. В активной карточке оживает микро-сцена.
     Телефон: стопка карточек без горизонтальной прокрутки — свайп или стрелки, верхняя улетает в сторону и уходит в низ стопки. */
  function V2(){
    var root = el('div', 'f2'), row = el('div', 'f2-row');
    var cards = D.map(function(d, i){
      var c = el('article', 'f2-c c-' + d.c + (d.main ? ' main' : ''),
        '<i class="f2-sh"></i><div class="f2-f"><i class="f2-clip"><i class="f2-gl"></i><i class="f2-sw"></i></i>' +
        '<div class="f2-top">' + (d.main ? BADGE : '') + '<span class="f2-tg">' + d.tag + '</span></div>' +
        '<div class="f2-sc"></div><h3>' + d.t + '</h3><p>' + d.l + '</p>' +
        '<div class="f2-pr"><small>от</small><b>' + fmt(d.p) + '\u00A0₽</b><span class="f2-m">' + meta(d) + '</span></div></div>');
      c.tabIndex = 0;
      c.setAttribute('aria-label', d.t + ', от ' + fmt(d.p) + ' ₽' + (d.u ? ' ' + d.u : ''));
      row.appendChild(c);
      return c;
    });
    var nav = el('div', 'f2-nav', '<button type="button" class="f2-ar" data-d="-1" aria-label="Предыдущая услуга">←</button><span class="f2-dots"></span>' +
      '<button type="button" class="f2-ar" data-d="1" aria-label="Следующая услуга">→</button>');
    var dotsBox = nav.querySelector('.f2-dots');
    var dots = D.map(function(d, i){ var b = el('button', null); b.type = 'button'; b.setAttribute('aria-label', d.t); b.addEventListener('click', function(){ flip(i); }); dotsBox.appendChild(b); return b; });
    root.appendChild(row); root.appendChild(nav);
    stage.appendChild(root);
    var scn = cards.map(function(c, i){ var s = S.make(D[i].s, true); c.querySelector('.f2-sc').appendChild(s.el); return s; });
    var F = cards.map(function(c){ return { sh: c.querySelector('.f2-sh'), gl: c.querySelector('.f2-gl'), sw: c.querySelector('.f2-sw') }; });

    var sel = 0, act = 0, hov = -1, seenAt = -1, cw = 0, ch = 0, gap = 16, mob = K.mobile(), lastY = scrollY, lastT = 0;
    var V = K.sp(0);
    var C = cards.map(function(){
      return { x: K.sp(0), y: K.sp(0), z: K.sp(0), rx: K.sp(0), ry: K.sp(0), rz: K.sp(0), s: K.sp(1), l: K.sp(0), e: K.sp(0), o: K.sp(1),
        px: .5, py: .4, sw: -1, fly: 0, fd: 0 };
    });
    var drag = { on: false, id: null, x0: 0, y0: 0, dx: 0, lock: 0, t0: 0 };

    function activate(i){ if(i !== act){ act = i; C[i].sw = 0; } go(); }
    function pickSel(i){ sel = i; activate(i); }
    /* телефон: верхняя карточка улетает в сторону, следующая выходит вперёд */
    function flip(i, dir){
      if(i === act) return;
      dir = dir || (i > act ? 1 : -1);
      var was = act;
      C[was].fly = .34; C[was].fd = dir;
      if(dir < 0){ var n = C[i]; n.x.x = dir*(cw + 40); n.x.v = 0; n.rz.x = dir*12; }
      sel = i; activate(i);
    }
    cards.forEach(function(c, i){
      c.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse' && !mob){ hov = i; activate(i); } });
      c.addEventListener('pointermove', function(e){
        if(mob || e.pointerType !== 'mouse') return;
        var r = c.getBoundingClientRect();
        C[i].px = K.clamp((e.clientX - r.left)/r.width); C[i].py = K.clamp((e.clientY - r.top)/r.height);
        go();
      });
      c.addEventListener('pointerleave', function(){ if(hov === i){ hov = -1; C[i].px = .5; C[i].py = .4; } go(); });
      c.addEventListener('click', function(){ if(!mob){ pickSel(i); C[i].sw = 0; } else if(i !== act) flip(i); });
      c.addEventListener('focus', function(){ if(mob){ if(i !== act) flip(i); } else pickSel(i); });
      c.addEventListener('keydown', function(e){
        if(e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ var n = (act + (e.key === 'ArrowRight' ? 1 : -1) + N) % N; if(mob) flip(n, e.key === 'ArrowRight' ? 1 : -1); else pickSel(n); cards[n].focus({ preventScroll: true }); e.preventDefault(); }
      });
    });
    row.addEventListener('pointerleave', function(){ if(!mob && hov < 0){ activate(sel); } });
    nav.querySelectorAll('.f2-ar').forEach(function(b){
      b.addEventListener('click', function(){ var d = +b.getAttribute('data-d'); flip((act + d + N) % N, d); });
    });
    /* свайп по верхней карточке; вертикальная прокрутка страницы остаётся у браузера */
    row.addEventListener('pointerdown', function(e){
      if(!mob || e.button > 0) return;
      var c = e.target.closest('.f2-c'); if(!c || cards.indexOf(c) !== act) return;
      drag = { on: true, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, lock: 0, t0: performance.now() };
    });
    row.addEventListener('pointermove', function(e){
      if(!drag.on || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if(!drag.lock && Math.abs(dx) + Math.abs(dy) > 8){ drag.lock = Math.abs(dx) > Math.abs(dy) ? 1 : -1; if(drag.lock > 0) row.setPointerCapture(e.pointerId); }
      if(drag.lock > 0){ drag.dx = dx; go(); }
    });
    function endDrag(){
      if(!drag.on) return;
      var dx = drag.dx, v = dx/Math.max(60, performance.now() - drag.t0);
      drag.on = false; drag.dx = 0;
      if(drag.lock > 0 && (Math.abs(dx) > cw*.22 || Math.abs(v) > .5)){ var d = dx < 0 ? 1 : -1; flip((act + d + N) % N, -sgn(dx) || 1); }
      go();
    }
    row.addEventListener('pointerup', endDrag);
    row.addEventListener('pointercancel', endDrag);

    function relayout(){
      mob = K.mobile();
      root.classList.toggle('f2-mob', mob);
      cards.forEach(function(c){ c.style.width = ''; c.style.height = ''; c.style.left = ''; c.style.top = ''; });
      row.style.height = '';
      var W = row.clientWidth;
      if(mob){
        cw = W;
        cards.forEach(function(c){ c.style.width = cw + 'px'; });
        ch = Math.max.apply(null, cards.map(function(c){ return c.offsetHeight; }));
        cards.forEach(function(c){ c.style.height = ch + 'px'; c.style.left = '0px'; c.style.top = '26px'; });
        row.style.height = (ch + 30) + 'px';
      } else {
        var H = row.clientHeight;
        gap = Math.max(12, Math.min(20, W*.016));
        cw = Math.min(250, (W - 4*gap - 60)/5);
        ch = Math.min(H - 70, 430);
        root.classList.toggle('f2-short', ch < 300);
        cards.forEach(function(c){ c.style.width = cw + 'px'; c.style.height = ch + 'px'; c.style.left = ((W - cw)/2) + 'px'; c.style.top = ((H - ch)/2 + 10) + 'px'; });
      }
      scn.forEach(function(s){ s.fit(); });
    }
    relayout();
    return {
      relayout: relayout,
      live: true,
      frame: function(dt, t, seen, snap){
        if(seen && seenAt < 0) seenAt = t;
        if(!seen) seenAt = -1;
        var el0 = seenAt < 0 ? -1 : t - seenAt, mv = false, all = [];
        /* быстрая прокрутка слегка раскачивает дугу */
        var sy = scrollY, g = t - lastT, vel = g > 0 && g < .2 ? (sy - lastY)/g : 0;
        lastY = sy; lastT = t;
        V.t = K.reduce || mob ? 0 : Math.max(-1, Math.min(1, vel/1600));
        mv = stepAll([V], 90, 16, dt, snap) || mv || Math.abs(V.t) > .01;
        cards.forEach(function(c, i){
          var s = C[i], e = s.e;
          /* раскрытие веером: от центра к краям */
          e.t = el0 >= (mob ? i*.07 : Math.abs(i - 2)*.09) ? 1 : 0;
          var isA = i === act, ln = mob ? 0 : i - act, an = Math.abs(ln);
          if(mob){
            var k = (i - act + N) % N;
            if(s.fly > 0){ s.fly -= snap ? 1 : dt; }
            var fl = s.fly > 0;
            s.x.t = isA ? drag.dx : fl ? s.fd*-(cw + 40) : 0;
            s.y.t = isA ? 0 : -Math.min(k, 3)*11;
            s.z.t = 0; s.rx.t = 0; s.ry.t = 0;
            s.rz.t = isA ? drag.dx*.035 : fl ? s.fd*-14 : 0;
            s.s.t = isA ? 1 : 1 - Math.min(k, 3)*.045;
            s.o.t = isA || fl || k < 3 ? 1 : 0;
            s.l.t = isA ? 1 : 0;
            c.style.zIndex = fl ? 20 : isA ? 10 : 9 - k;
          } else {
            var rel = i - 2, ar = Math.abs(rel), lift = isA ? 1 : 0;
            var push = isA ? 0 : sgn(ln)*24/an;
            s.x.t = rel*(cw + gap) + push + (isA ? (s.px - .5)*8 : 0);
            s.y.t = ar*ar*7 + ar*4 - lift*30 + (isA ? 0 : 8/an) + V.x*(8 + ar*5);
            s.z.t = -ar*14 + lift*96 - (isA ? 0 : 40/an);
            s.rz.t = rel*3.4*(1 - lift*.8) + V.x*rel*1.2;
            s.ry.t = isA ? (s.px - .5)*16 : -rel*5;
            s.rx.t = isA ? -(s.py - .45)*11 : 0;
            s.s.t = isA ? 1.05 : .97;
            s.o.t = 1;
            s.l.t = lift;
            c.style.zIndex = e.x < .6 ? 10 - ar : isA ? 12 : 10 - an;
          }
          all.push(s.x, s.y, s.z, s.rx, s.ry, s.rz, s.s);
        });
        mv = stepAll(all, 170, 18, dt, snap) || mv;
        mv = stepAll(C.map(function(s){ return s.e; }), 95, 12.5, dt, snap) || mv;
        mv = stepAll(C.map(function(s){ return s.l; }).concat(C.map(function(s){ return s.o; })), 130, 18, dt, snap) || mv;
        cards.forEach(function(c, i){
          var s = C[i], e = s.e.x, rel = i - 2, l = s.l.x, f = F[i];
          /* колода до раскрытия: сложена в центре, ниже и в глубине */
          var dx = mob ? 0 : rel*5, dy = mob ? 46 : 76, dz = mob ? -60 : -190, drz = mob ? 0 : rel*-1.6;
          var x = K.lerp(dx, s.x.x, e), y = K.lerp(dy, s.y.x, e), z = K.lerp(dz, s.z.x, e), rz = K.lerp(drz, s.rz.x, e);
          var op = K.clamp(e*2.2)*K.clamp(s.o.x);
          c.style.opacity = op > .999 ? '' : op.toFixed(3);
          c.style.transform = tr(x, y, z, s.rx.x*e, s.ry.x*e, rz, K.lerp(.9, s.s.x, e));
          c.style.pointerEvents = op < .5 ? 'none' : '';
          /* мягкая объёмная тень: у поднятой карточки уходит ниже и шире */
          f.sh.style.transform = 'translate3d(0,' + (10 + l*24).toFixed(1) + 'px,0) scale(' + (.9 + l*.08).toFixed(3) + ',' + (.86 + l*.1).toFixed(3) + ')';
          f.sh.style.opacity = (.32 + l*.4).toFixed(3);
          /* блик за курсором и проход света при выборе */
          f.gl.style.transform = 'translate3d(' + (s.px*cw).toFixed(1) + 'px,' + (s.py*ch).toFixed(1) + 'px,0)';
          f.gl.style.opacity = (l*(mob ? .3 : .95)).toFixed(3);
          if(s.sw >= 0){
            s.sw += snap ? 2 : dt/.95;
            f.sw.style.transform = 'translateX(' + K.lerp(-160, 260, Math.min(1, s.sw)).toFixed(1) + '%) skewX(-16deg)';
            if(s.sw >= 1) s.sw = -1; else mv = true;
          }
          scn[i].set(seen && i === act && e > .85);
          mv = scn[i].tick(snap ? 0 : dt) || mv;
          cards[i].classList.toggle('on', i === act);
        });
        dots.forEach(function(d, i){ d.className = i === act ? 'on' : ''; d.setAttribute('aria-current', i === act ? 'true' : 'false'); });
        return mv || drag.on;
      }
    };
  }

  /* ---------- 3. «Панели» ----------
     Ряд панелей; выбранная раскрывается на пружине и показывает живую сцену услуги (наклоняется за курсором).
     На телефоне — раскрывающийся список. */
  function V3(){
    var root = el('div', 'f3');
    var ps = D.map(function(d, i){
      var p = el('div', 'f3-p c-' + d.c + (d.main ? ' main' : ''),
        '<div class="f3-s"><span class="f3-hd"><span class="f3-dot"></span>' + (d.main ? BADGE : '') + '</span><h3>' + d.t + '</h3><span class="f3-tg">' + d.tag + '</span>' +
        '<span class="f3-v"><small>от</small>' + fmt(d.p) + '\u00A0₽</span></div>' +
        '<div class="f3-x"><div class="f3-sc"></div><div class="f3-tx"><div class="f3-th"><h3>' + d.t + '</h3>' + (d.main ? BADGE : '<span class="f3-t2">' + d.tag + '</span>') + '</div><p>' + d.l + '</p>' +
        '<div class="f3-pr"><small>от</small><b>' + fmt(d.p) + '\u00A0₽</b><span class="f3-m">' + meta(d) + '</span></div></div></div>');
      p.tabIndex = 0; p.setAttribute('role', 'button');
      var timer;
      p.addEventListener('mouseenter', function(){ if(K.mobile()) return; clearTimeout(timer); timer = setTimeout(function(){ pick(i); }, 90); });
      p.addEventListener('mouseleave', function(){ clearTimeout(timer); scn[i].tilt(0, 0); go(); });
      p.addEventListener('mousemove', function(e){
        if(K.mobile() || i !== act) return;
        var r = X[i].c.getBoundingClientRect();
        if(!r.width) return;
        scn[i].tilt(Math.max(-1, Math.min(1, (e.clientX - r.left)/r.width*2 - 1)), Math.max(-1, Math.min(1, (e.clientY - r.top)/r.height*2 - 1)));
        go();
      });
      p.addEventListener('click', function(){ pick(i); });
      p.addEventListener('focus', function(){ pick(i); });
      root.appendChild(p);
      return p;
    });
    stage.appendChild(root);
    var scn = ps.map(function(p, i){ var s = S.make(D[i].s); p.querySelector('.f3-sc').appendChild(s.el); return s; });
    var act = 0, seenAt = -1, xin = 0, pad = 0, GROW = 3.3;
    var A = ps.map(function(p, i){ return i === act ? 1 : 0; });
    var W = ps.map(function(p, i){ return K.sp(i === act ? 1 : 0); });
    var E = ps.map(function(){ return K.sp(0); });
    var Q = ps.map(function(p, i){ return K.sp(i === act ? 1 : 0); });
    var X = ps.map(function(p){ return { s: p.querySelector('.f3-s'), x: p.querySelector('.f3-x'), v: p.querySelector('.f3-v'), c: p.querySelector('.f3-sc') }; });
    var nat = [];
    function pick(i){ if(i === act) return; act = i; ps.forEach(function(p, j){ p.classList.toggle('on', j === i); p.setAttribute('aria-expanded', j === i ? 'true' : 'false'); }); go(); }
    function relayout(){
      ps.forEach(function(p, i){ p.style.flexGrow = ''; X[i].x.style.width = ''; X[i].x.style.height = ''; });
      if(K.mobile()){
        nat = X.map(function(o){ o.x.style.height = 'auto'; var h = o.x.scrollHeight; o.x.style.height = ''; return h; });
        scn.forEach(function(s){ s.fit(); });
        return;
      }
      /* ширина раскрытой панели при конечной раскладке: содержимое вёрстано под неё и не перестраивается во время движения */
      var gap = parseFloat(getComputedStyle(root).columnGap) || 0, tot = root.clientWidth - gap*(N - 1);
      var xw = tot*GROW/(GROW + N - 1), cs = getComputedStyle(ps[0]);
      pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      xin = xw - pad - parseFloat(cs.borderLeftWidth)*2;
      X.forEach(function(o){ o.x.style.width = xin + 'px'; });
      scn.forEach(function(s){ s.fit(); });
    }
    ps[0].classList.add('on');
    ps.forEach(function(p, j){ p.setAttribute('aria-expanded', j === act ? 'true' : 'false'); });
    relayout();
    return {
      relayout: relayout,
      live: true,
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
          Q[i].t = i === act && (mob ? A[i] > .5 : W[i].x > .55) ? 1 : 0;
        });
        var mv = stepAll(W, 150, 19, dt, snap) || el0 >= 0 && el0 < .6 || A.some(function(a){ return a > 0 && a < 1; });
        mv = stepAll(E, 120, 15, dt, snap) || mv;
        mv = stepAll(Q, 170, 15, dt, snap) || mv;
        ps.forEach(function(p, i){
          var w = W[i].x, o = K.clamp(w), e = E[i].x, q = Q[i].x, x = X[i];
          p.style.opacity = K.clamp(e*1.8).toFixed(3);
          scn[i].set(seen && i === act && q > .6);
          mv = scn[i].tick(snap ? 0 : dt) || mv;
          x.c.style.transform = 'perspective(900px) translate3d(0,' + ((1 - q)*22).toFixed(2) + 'px,0) rotateX(' + ((1 - q)*-24).toFixed(2) + 'deg) scale(' + (.92 + .08*q).toFixed(4) + ')';
          x.c.style.opacity = K.clamp(q*1.4).toFixed(3);
          if(mob){
            p.style.flexGrow = '';
            x.x.style.height = (Math.max(0, w)*(nat[i] || 0)).toFixed(2) + 'px';
            x.x.style.opacity = A[i].toFixed(3);
            x.x.style.transform = '';
            x.v.style.opacity = (1 - K.clamp(o*1.6)).toFixed(3);
            p.style.transform = tr(0, (1 - e)*30, 0, (1 - e)*-14, 0, 0, 1);
            return;
          }
          p.style.flexGrow = Math.max(.6, 1 + (GROW - 1)*w).toFixed(4);
          /* раскрытое содержимое свёрстано под конечную ширину; пока панель уже, оно сжимается вместе с ней */
          var sc = xin ? Math.min(1, (p.clientWidth - pad)/xin) : 1;
          x.s.style.opacity = (1 - K.clamp(o*2.2)).toFixed(3);
          x.x.style.opacity = K.clamp((o - .5)/.5).toFixed(3);
          x.x.style.transform = 'translateY(' + ((1 - K.clamp((o - .4)/.6))*14).toFixed(2) + 'px) scale(' + sc.toFixed(4) + ')';
          p.style.transform = tr(0, (1 - e)*60, (1 - e)*-90, (1 - e)*16, 0, 0, 1);
        });
        return mv;
      }
    };
  }

  /* ---------- 4. «3D-слои» ----------
     Три независимых слоя: подложка, живая сцена, передний план (метка, название, цена).
     Свет и стеклянный блик едут за курсором, кромка бежит по контуру.
     Пружина дышит, при отпускании возвращается с затуханием, соседи расступаются. */
  function V4(){
    var root = el('div', 'f4'), row = el('div', 'f4-row');
    var cards = D.map(function(d, i){
      var c = el('article', 'f4-c c-' + d.c + (d.main ? ' main' : ''),
        '<div class="f4-tilt"><i class="f4-sh"></i><div class="f4-face">' +
        '<div class="f4-top">' + (d.main ? BADGE : '') + '<span class="f4-tg">' + d.tag + '</span></div>' +
        '<div class="f4-stage"><i class="f4-pl a"></i><i class="f4-pl b"></i><div class="f4-lift"><div class="f4-sc"></div></div></div>' +
        '<h3>' + d.t + '</h3>' +
        '<div class="f4-pr"><small>от</small><b>' + fmt(d.p) + '\u00A0₽</b><span class="f4-m">' + meta(d) + '</span></div>' +
        '<i class="d5-veil"></i><i class="d5-spot"></i><i class="d5-glass"></i><i class="d5-rim"></i>' +
        '</div></div>');
      c.tabIndex = 0;
      c.setAttribute('aria-label', d.t + ', от ' + fmt(d.p) + ' ₽');
      c.querySelector('.d5-rim').style.transform = 'translate3d(' + (18 + i * 16) + 'px,2px,8px)';
      row.appendChild(c);
      return c;
    });
    root.appendChild(row);
    stage.appendChild(root);
    var scn = cards.map(function(c, i){ var s = S.make(D[i].s, true, K.mobile() ? false : 400); c.querySelector('.f4-sc').appendChild(s.el); return s; });
    var part = cards.map(function(c){
      return { tilt: c.querySelector('.f4-tilt'), lift: c.querySelector('.f4-lift'), sh: c.querySelector('.f4-sh'),
        top: c.querySelector('.f4-top'), title: c.querySelector('h3'), price: c.querySelector('.f4-pr'),
        pla: c.querySelector('.f4-pl.a'), plb: c.querySelector('.f4-pl.b'),
        spot: c.querySelector('.d5-spot'), glass: c.querySelector('.d5-glass'), veil: c.querySelector('.d5-veil'), rim: c.querySelector('.d5-rim') };
    });
    var act = 0, seenAt = -1;
    var C = cards.map(function(){ return { rx: K.sp(0), ry: K.sp(0), z: K.sp(0), y: K.sp(0), x: K.sp(0), e: K.sp(0), g: K.sp(0), dim: K.sp(0), px: K.sp(.5), py: K.sp(.45), mx: .5, my: .45 }; });
    function pick(i){ if(i !== act){ act = i; } go(); }
    cards.forEach(function(c, i){
      c.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse' && !K.mobile()) pick(i); });
      c.addEventListener('pointermove', function(e){
        if(K.mobile() || e.pointerType !== 'mouse') return;
        var r = c.getBoundingClientRect();
        C[i].mx = K.clamp((e.clientX - r.left) / r.width);
        C[i].my = K.clamp((e.clientY - r.top) / r.height);
        if(i !== act) pick(i);
        go();
      });
      c.addEventListener('click', function(){ pick(i); });
      c.addEventListener('focus', function(){ pick(i); });
    });
    row.addEventListener('pointerleave', function(){ if(!K.mobile()) pick(0); });
    function relayout(){ scn.forEach(function(s){ s.fit(); }); }
    relayout();
    return {
      relayout: relayout, live: true,
      frame: function(dt, t, seen, snap){
        if(seen && seenAt < 0) seenAt = t;
        if(!seen) seenAt = -1;
        var el0 = seenAt < 0 ? -1 : t - seenAt, mob = K.mobile(), all = [], ptr = [];
        cards.forEach(function(c, i){
          var s = C[i], on = i === act && !mob;
          s.e.t = el0 >= i * .07 ? 1 : 0;
          s.px.t = on ? s.mx : .5;
          s.py.t = on ? s.my : .45;
          ptr.push(s.px, s.py);
        });
        var mv = stepAll(ptr, 150, 12, dt, snap);
        cards.forEach(function(c, i){
          var s = C[i], on = i === act && !mob, br = (snap || mob) ? 0 : Math.sin(t * 1.25 + i * .85) * (on ? 1.2 : 3.4);
          s.rx.t = on ? (s.py.x - .45) * -12 : 1.5;
          s.ry.t = on ? (s.px.x - .5) * 12 : (i - 2) * -1.6;
          s.z.t = on ? 58 : 14;
          s.y.t = (on ? -16 : 0) + br;
          s.x.t = on || mob ? 0 : Math.sign(i - act) * 6;
          s.g.t = on ? 1 : .35;
          s.dim.t = on || mob ? 0 : .34;
          all.push(s.rx, s.ry, s.z, s.y, s.x, s.g, s.dim);
        });
        mv = stepAll(all, 100, 9, dt, snap) || mv;
        mv = stepAll(C.map(function(s){ return s.e; }), 100, 14, dt, snap) || mv;
        cards.forEach(function(c, i){
          var s = C[i], e = s.e.x, p = part[i], on = i === act;
          var op = K.clamp(e * 2.2);
          c.style.opacity = op > .999 ? '' : op.toFixed(3);
          if(mob){
            p.tilt.style.transform = '';
            p.lift.style.transform = '';
            p.top.style.transform = '';
            p.title.style.transform = '';
            p.price.style.transform = '';
            p.veil.style.opacity = '0';
          } else {
            var u = s.px.x - .5, v = s.py.x - .45;
            p.tilt.style.transform = 'translateX(' + s.x.x.toFixed(2) + 'px) rotateX(' + (s.rx.x * e).toFixed(2) + 'deg) rotateY(' + (s.ry.x * e).toFixed(2) + 'deg) translateY(' + K.lerp(36, s.y.x, e).toFixed(2) + 'px)';
            p.pla.style.transform = 'translate3d(' + (u * -14).toFixed(1) + 'px,' + (v * -10).toFixed(1) + 'px,0)';
            p.plb.style.transform = 'translate3d(' + (6 + u * -22).toFixed(1) + 'px,' + (7 + v * -16).toFixed(1) + 'px,0)';
            p.lift.style.transform = 'translate3d(' + (u * 12).toFixed(1) + 'px,' + (v * 9).toFixed(1) + 'px,' + (s.z.x * e).toFixed(1) + 'px)';
            p.top.style.transform = 'translate3d(' + (u * 8).toFixed(1) + 'px,' + (v * 6).toFixed(1) + 'px,72px)';
            p.title.style.transform = 'translate3d(' + (u * 10).toFixed(1) + 'px,' + (v * 7).toFixed(1) + 'px,84px)';
            p.price.style.transform = 'translate3d(' + (u * 12).toFixed(1) + 'px,' + (v * 8).toFixed(1) + 'px,100px)';
            p.spot.style.opacity = (.28 + s.g.x * .55).toFixed(3);
            p.spot.style.transform = 'translate(-50%,-50%) translate3d(' + (u * 90).toFixed(1) + 'px,' + (v * 70).toFixed(1) + 'px,110px)';
            p.glass.style.opacity = (.25 + s.g.x * .6).toFixed(3);
            p.glass.style.transform = 'translate3d(' + ((s.px.x * 70) - 10).toFixed(1) + 'px,' + (v * 24).toFixed(1) + 'px,120px) rotate(8deg)';
            p.veil.style.opacity = s.dim.x.toFixed(3);
            p.rim.style.opacity = on ? '1' : '.62';
            edge(p.rim, on, s, dt, snap, u, v);
            p.sh.style.opacity = (.28 + s.g.x * .45).toFixed(3);
            p.sh.style.transform = 'translate3d(' + (u * 10).toFixed(1) + 'px,' + (8 + s.g.x * 16).toFixed(1) + 'px,0) scale(' + (.92 + s.g.x * .1).toFixed(3) + ')';
          }
          scn[i].set(seen && e > .75);
          scn[i].tilt(mob ? 0 : (s.px.x - .5) * (on ? 2.2 : .3), mob ? 0 : (s.py.x - .45) * (on ? 2.2 : .3));
          mv = scn[i].tick(snap ? 0 : dt) || mv;
          c.classList.toggle('on', on);
        });
        return mv;
      }
    };
  }

  /* ---------- 5. «Объёмные панели» ----------
     Свёрнутая панель: подложка, живое превью, цена на переднем слое. Раскрытая: сцена в середине, текст и цена впереди.
     Свет, кромка и пружина — как у остальных 5D-карточек. Пустой середины нет. */
  function V5(){
    var root = el('div', 'f5');
    var ps = D.map(function(d, i){
      var p = el('div', 'f5-p c-' + d.c + (d.main ? ' main' : ''),
        '<div class="f5-s"><span class="f5-hd"><span class="f5-dot"></span>' + (d.main ? BADGE : '') + '</span><h3>' + d.t + '</h3>' +
        '<div class="f5-obj"><div class="f5-mini"></div><div class="f5-deck"><span class="f5-es">' + d.tag + '</span>' +
        '<b>' + fmt(d.p) + '\u00A0₽</b><span class="f5-sub">от' + (d.u ? ' ' + d.u : '') + (d.ex ? ' · пример' : '') + '</span></div></div></div>' +
        '<div class="f5-x"><div class="f5-sc"></div><div class="f5-tx"><div class="f5-th"><h3>' + d.t + '</h3>' + (d.main ? BADGE : '<span class="f5-t2">' + d.tag + '</span>') + '</div><p>' + d.l + '</p>' +
        '<div class="f5-pr"><small>от</small><b>' + fmt(d.p) + '\u00A0₽</b><span class="f5-m">' + meta(d) + '</span></div></div></div>' +
        '<i class="d5-veil"></i><i class="d5-spot"></i><i class="d5-glass"></i><i class="d5-rim"></i>');
      p.querySelector('.d5-rim').style.transform = 'translate3d(' + (18 + i * 14) + 'px,2px,8px)';
      p.tabIndex = 0; p.setAttribute('role', 'button');
      root.appendChild(p);
      return p;
    });
    stage.appendChild(root);
    var big = ps.map(function(p, i){ var s = S.make(D[i].s); p.querySelector('.f5-sc').appendChild(s.el); return s; });
    var mini = ps.map(function(p, i){ var s = S.make(D[i].s, true, K.mobile() ? false : 400); p.querySelector('.f5-mini').appendChild(s.el); return s; });
    var act = 0, seenAt = -1, xin = 0, pad = 0, GROW = 2.55, ft = 0, fitted = false;
    var A = ps.map(function(p, i){ return i === act ? 1 : 0; });
    var W = ps.map(function(p, i){ return K.sp(i === act ? 1 : 0); });
    var E = ps.map(function(){ return K.sp(0); });
    var Q = ps.map(function(p, i){ return K.sp(i === act ? 1 : 0); });
    var X = ps.map(function(p){
      return { s: p.querySelector('.f5-s'), x: p.querySelector('.f5-x'), c: p.querySelector('.f5-sc'),
        obj: p.querySelector('.f5-obj'), deck: p.querySelector('.f5-deck'), tx: p.querySelector('.f5-tx'), hd: p.querySelector('.f5-s h3'),
        spot: p.querySelector('.d5-spot'), glass: p.querySelector('.d5-glass'), veil: p.querySelector('.d5-veil'), rim: p.querySelector('.d5-rim') };
    });
    var P = ps.map(function(){ return { rx: K.sp(0), ry: K.sp(0), x: K.sp(0), dim: K.sp(0), px: K.sp(.5), py: K.sp(.45), mx: .5, my: .45 }; });
    var nat = [];
    function fitSoon(){ clearTimeout(ft); ft = setTimeout(function(){ big.forEach(function(s){ s.fit(); }); mini.forEach(function(s){ s.fit(); }); }, 460); }
    function pick(i){ if(i === act) return; act = i; ps.forEach(function(p, j){ p.classList.toggle('on', j === i); p.setAttribute('aria-expanded', j === i ? 'true' : 'false'); }); fitSoon(); go(); }
    ps.forEach(function(p, i){
      var timer;
      p.addEventListener('mouseenter', function(){ if(K.mobile()) return; clearTimeout(timer); timer = setTimeout(function(){ pick(i); }, 90); });
      p.addEventListener('mouseleave', function(){ clearTimeout(timer); go(); });
      p.addEventListener('mousemove', function(e){
        if(K.mobile()) return;
        var r = p.getBoundingClientRect();
        if(!r.width) return;
        P[i].mx = K.clamp((e.clientX - r.left) / r.width);
        P[i].my = K.clamp((e.clientY - r.top) / r.height);
        go();
      });
      p.addEventListener('click', function(){ pick(i); });
      p.addEventListener('focus', function(){ pick(i); });
    });
    function relayout(){
      ps.forEach(function(p, i){ p.style.flexGrow = ''; X[i].x.style.width = ''; X[i].x.style.height = ''; });
      if(K.mobile()){
        nat = X.map(function(o){ o.x.style.height = 'auto'; var h = o.x.scrollHeight; o.x.style.height = ''; return h; });
      } else {
        var gap = parseFloat(getComputedStyle(root).columnGap) || 0, tot = root.clientWidth - gap * (N - 1);
        var xw = tot * GROW / (GROW + N - 1), cs = getComputedStyle(ps[0]);
        pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
        xin = xw - pad - parseFloat(cs.borderLeftWidth) * 2;
        X.forEach(function(o){ o.x.style.width = xin + 'px'; });
      }
      big.forEach(function(s){ s.fit(); });
      mini.forEach(function(s){ s.fit(); });
    }
    ps[0].classList.add('on');
    ps.forEach(function(p, j){ p.setAttribute('aria-expanded', j === act ? 'true' : 'false'); });
    relayout();
    return {
      relayout: relayout, live: true,
      frame: function(dt, t, seen, snap){
        if(seen && seenAt < 0) seenAt = t;
        if(!seen) seenAt = -1;
        var el0 = seenAt < 0 ? -1 : t - seenAt, mob = K.mobile();
        E.forEach(function(e, i){ e.t = el0 >= i * .08 ? 1 : 0; });
        A.forEach(function(a, i){
          var on = i === act && (!mob || W[i].x > .97);
          A[i] = snap ? (on ? 1 : 0) : K.clamp(a + (on ? 1 : -1) * dt / .16);
          W[i].t = i === act || mob && A[i] > .001 ? 1 : 0;
          Q[i].t = i === act && (mob ? A[i] > .5 : W[i].x > .55) ? 1 : 0;
        });
        var ptr = [];
        P.forEach(function(s, i){
          var on = i === act && !mob;
          s.px.t = on ? s.mx : .5;
          s.py.t = on ? s.my : .45;
          ptr.push(s.px, s.py);
        });
        var mv = stepAll(ptr, 150, 12, dt, snap) || el0 >= 0 && el0 < .6 || A.some(function(a){ return a > 0 && a < 1; });
        P.forEach(function(s, i){
          var on = i === act && !mob;
          s.rx.t = on ? (s.py.x - .5) * -10 : 0;
          s.ry.t = on ? (s.px.x - .5) * 12 : 0;
          s.x.t = on || mob ? 0 : Math.sign(i - act) * 6;
          s.dim.t = on || mob ? 0 : .3;
          ptr.push(s.rx, s.ry, s.x, s.dim);
        });
        mv = stepAll(W, 110, 9, dt, snap) || mv;
        mv = stepAll(E, 120, 15, dt, snap) || mv;
        mv = stepAll(Q, 120, 10, dt, snap) || mv;
        mv = stepAll(P.reduce(function(a, s){ return a.concat(s.rx, s.ry, s.x, s.dim); }, []), 100, 9, dt, snap) || mv;
        ps.forEach(function(p, i){
          var w = W[i].x, o = K.clamp(w), e = E[i].x, q = Q[i].x, x = X[i], s = P[i];
          var op = K.clamp(e * 1.8);
          p.style.opacity = op > .999 ? '' : op.toFixed(3);
          var u = s.px.x - .5, v = s.py.x - .5, on = i === act;
          big[i].set(seen && i === act && q > .6);
          mini[i].set(seen && i !== act && o < .35);
          big[i].tilt(mob || !on ? 0 : u * 2.2, mob || !on ? 0 : v * 2.2);
          mini[i].tilt(mob || on ? 0 : u * 1.6, mob || on ? 0 : v * 1.6);
          mv = big[i].tick(snap ? 0 : dt) || mv;
          mv = mini[i].tick(snap ? 0 : dt) || mv;
          if(mob){
            p.style.flexGrow = '';
            x.x.style.height = (Math.max(0, w) * (nat[i] || 0)).toFixed(2) + 'px';
            x.x.style.opacity = A[i].toFixed(3);
            x.x.style.transform = '';
            p.style.transform = '';
            x.obj.style.transform = '';
            x.deck.style.transform = '';
            x.hd.style.transform = '';
            x.tx.style.transform = '';
            x.c.style.transform = '';
            x.veil.style.opacity = '0';
            return;
          }
          var fg = Math.max(.7, 1 + (GROW - 1) * w).toFixed(4);
          if(p._fg !== fg){ p.style.flexGrow = fg; p._fg = fg; }
          /* ширина нужна только пока панель ещё едет; чтение clientWidth каждый кадр ломает 60 fps */
          var sc = i === act && Math.abs(w - 1) < .02 ? 1 : (p._sc == null || Math.abs(w - (i === act ? 1 : 0)) > .02
            ? (p._sc = xin ? Math.min(1, Math.max(0, p.clientWidth - pad - 8) / xin) : 1)
            : p._sc);
          var so = 1 - K.clamp(o * 2.2), xo = K.clamp((o - .45) / .55);
          x.s.style.opacity = so > .999 ? '' : so.toFixed(3);
          x.x.style.opacity = xo > .999 ? '' : xo.toFixed(3);
          x.x.style.transform = 'translateY(' + ((1 - K.clamp((o - .35) / .65)) * 12).toFixed(2) + 'px) scale(' + sc.toFixed(4) + ')';
          var lift = o * e, br = snap ? 0 : Math.sin(t * 1.2 + i * .8) * (on ? 1.2 : 2.6);
          p.style.transform = 'translate3d(' + s.x.x.toFixed(2) + 'px,' + ((1 - e) * 40 - lift * 10 + br).toFixed(2) + 'px,' + (lift * 36).toFixed(1) + 'px) rotateX(' + (s.rx.x + (1 - e) * 10).toFixed(2) + 'deg) rotateY(' + s.ry.x.toFixed(2) + 'deg)';
          x.obj.style.transform = 'translate3d(' + (u * -8).toFixed(1) + 'px,' + (v * -6).toFixed(1) + 'px,18px)';
          x.hd.style.transform = 'translate3d(' + (u * 10).toFixed(1) + 'px,' + (v * 6).toFixed(1) + 'px,28px)';
          x.deck.style.transform = 'translate3d(' + (u * 12).toFixed(1) + 'px,' + (v * 8).toFixed(1) + 'px,36px)';
          x.c.style.transform = 'translate3d(' + (u * 8).toFixed(1) + 'px,' + ((1 - q) * 16 + v * 6).toFixed(1) + 'px,' + (q * 28).toFixed(1) + 'px)';
          x.c.style.opacity = '';
          x.tx.style.transform = 'translate3d(' + (u * 14).toFixed(1) + 'px,' + (v * 8).toFixed(1) + 'px,48px)';
          x.spot.style.opacity = (on ? .85 : .4).toFixed(3);
          x.spot.style.transform = 'translate(-50%,-50%) translate3d(' + (u * 80).toFixed(1) + 'px,' + (v * 60).toFixed(1) + 'px,120px)';
          x.glass.style.opacity = (on ? .8 : .3).toFixed(3);
          x.glass.style.transform = 'translate3d(' + ((s.px.x * 60) - 8).toFixed(1) + 'px,' + (v * 16).toFixed(1) + 'px,130px) rotate(8deg)';
          x.veil.style.opacity = s.dim.x.toFixed(3);
          x.rim.style.opacity = on ? '1' : '.58';
          edge(x.rim, on, s, dt, snap, u, v);
        });
        if(!fitted && el0 > .9 && ps.every(function(p, i){ return Math.abs(W[i].x - (i === act ? 1 : 0)) < .04; })){
          fitted = true;
          mini.forEach(function(s){ s.fit(); });
          big.forEach(function(s){ s.fit(); });
        }
        return mv;
      }
    };
  }

  /* ---------- 6. «Тактильная витрина» ----------
     Толщина корпуса — задний слой, сцена вылетает средним, цена и бейдж парят спереди.
     Свет следует за курсором, кромка бежит, соседи отходят и приглушаются. Главная карточка светится. */
  function V6(){
    var root = el('div', 'f6'), row = el('div', 'f6-row');
    var cards = D.map(function(d, i){
      var c = el('article', 'f6-c c-' + d.c + (d.main ? ' main' : ''),
        (d.main ? '<i class="f6-aura"></i>' : '') +
        '<div class="f6-body"><i class="f6-lip"></i><i class="f6-side"></i><div class="f6-face">' +
        '<div class="f6-top">' + (d.main ? BADGE : '') + '<span class="f6-tg">' + d.tag + '</span></div>' +
        '<div class="f6-well"><div class="f6-fly"><div class="f6-sc"></div></div></div>' +
        '<h3>' + d.t + '</h3>' +
        '<div class="f6-pr"><small>от</small><b>' + fmt(d.p) + '\u00A0₽</b><span class="f6-m">' + meta(d) + '</span></div>' +
        '<i class="d5-veil"></i><i class="d5-spot"></i><i class="d5-glass"></i><i class="d5-rim"></i>' +
        '</div></div>');
      c.tabIndex = 0;
      c.setAttribute('aria-label', d.t + ', от ' + fmt(d.p) + ' ₽');
      c.querySelector('.d5-rim').style.transform = 'translate3d(' + (18 + i * 16) + 'px,2px,8px)';
      row.appendChild(c);
      return c;
    });
    root.appendChild(row);
    stage.appendChild(root);
    var scn = cards.map(function(c, i){ var s = S.make(D[i].s, true, K.mobile() ? false : 400); c.querySelector('.f6-sc').appendChild(s.el); return s; });
    var part = cards.map(function(c){
      return { body: c.querySelector('.f6-body'), fly: c.querySelector('.f6-fly'),
        top: c.querySelector('.f6-top'), title: c.querySelector('h3'), price: c.querySelector('.f6-pr'),
        spot: c.querySelector('.d5-spot'), glass: c.querySelector('.d5-glass'), veil: c.querySelector('.d5-veil'), rim: c.querySelector('.d5-rim') };
    });
    var act = 0, seenAt = -1;
    var C = cards.map(function(){ return { rx: K.sp(0), ry: K.sp(0), z: K.sp(0), y: K.sp(0), x: K.sp(0), e: K.sp(0), g: K.sp(0), dim: K.sp(0), px: K.sp(.5), py: K.sp(.45), mx: .5, my: .45 }; });
    function pick(i){ if(i !== act) act = i; go(); }
    cards.forEach(function(c, i){
      c.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse' && !K.mobile()) pick(i); });
      c.addEventListener('pointermove', function(e){
        if(K.mobile() || e.pointerType !== 'mouse') return;
        var r = c.getBoundingClientRect();
        C[i].mx = K.clamp((e.clientX - r.left) / r.width);
        C[i].my = K.clamp((e.clientY - r.top) / r.height);
        if(i !== act) pick(i);
        go();
      });
      c.addEventListener('click', function(){ pick(i); });
      c.addEventListener('focus', function(){ pick(i); });
    });
    row.addEventListener('pointerleave', function(){ if(!K.mobile()) pick(0); });
    function relayout(){ scn.forEach(function(s){ s.fit(); }); }
    relayout();
    return {
      relayout: relayout, live: true,
      frame: function(dt, t, seen, snap){
        if(seen && seenAt < 0) seenAt = t;
        if(!seen) seenAt = -1;
        var el0 = seenAt < 0 ? -1 : t - seenAt, mob = K.mobile(), all = [], ptr = [];
        cards.forEach(function(c, i){
          var s = C[i], on = i === act && !mob;
          s.e.t = el0 >= i * .07 ? 1 : 0;
          s.px.t = on ? s.mx : .5;
          s.py.t = on ? s.my : .45;
          ptr.push(s.px, s.py);
        });
        var mv = stepAll(ptr, 150, 12, dt, snap);
        cards.forEach(function(c, i){
          var s = C[i], on = i === act && !mob, br = (snap || mob) ? 0 : Math.sin(t * 1.2 + i * .9) * (on ? 1.1 : 3);
          s.rx.t = on ? (s.py.x - .45) * -10 : (D[i].main && !mob ? -3 : 0);
          s.ry.t = on ? (s.px.x - .5) * 10 : 0;
          s.z.t = on ? 34 : (D[i].main && !mob ? 12 : 4);
          s.y.t = (on ? -14 : (D[i].main && !mob ? -4 : 0)) + br;
          s.x.t = on || mob ? 0 : Math.sign(i - act) * 6;
          s.g.t = on ? 1 : (D[i].main ? .55 : .3);
          s.dim.t = on || mob ? 0 : .32;
          all.push(s.rx, s.ry, s.z, s.y, s.x, s.g, s.dim);
        });
        mv = stepAll(all, 96, 8, dt, snap) || mv;
        mv = stepAll(C.map(function(s){ return s.e; }), 100, 14, dt, snap) || mv;
        cards.forEach(function(c, i){
          var s = C[i], e = s.e.x, p = part[i], on = i === act;
          var op = K.clamp(e * 2.2);
          c.style.opacity = op > .999 ? '' : op.toFixed(3);
          if(mob){
            p.body.style.transform = '';
            p.fly.style.transform = '';
            p.top.style.transform = '';
            p.title.style.transform = '';
            p.price.style.transform = '';
            p.veil.style.opacity = '0';
          } else {
            var u = s.px.x - .5, v = s.py.x - .45, z = s.z.x * e;
            p.body.style.transform = 'translateX(' + s.x.x.toFixed(2) + 'px) rotateX(' + (s.rx.x * e).toFixed(2) + 'deg) rotateY(' + (s.ry.x * e).toFixed(2) + 'deg) translateY(' + K.lerp(32, s.y.x, e).toFixed(2) + 'px)';
            p.fly.style.transform = 'translate3d(' + (u * 12).toFixed(1) + 'px,' + (v * 8).toFixed(1) + 'px,' + z.toFixed(1) + 'px)';
            p.top.style.transform = 'translate3d(' + (u * 8).toFixed(1) + 'px,' + (v * 6).toFixed(1) + 'px,78px)';
            p.title.style.transform = 'translate3d(' + (u * 10).toFixed(1) + 'px,' + (v * 7).toFixed(1) + 'px,90px)';
            p.price.style.transform = 'translate3d(' + (u * 12).toFixed(1) + 'px,' + (v * 8).toFixed(1) + 'px,108px)';
            p.spot.style.opacity = (.3 + s.g.x * .55).toFixed(3);
            p.spot.style.transform = 'translate(-50%,-50%) translate3d(' + (u * 90).toFixed(1) + 'px,' + (v * 70).toFixed(1) + 'px,120px)';
            p.glass.style.opacity = (.22 + s.g.x * .6).toFixed(3);
            p.glass.style.transform = 'translate3d(' + ((s.px.x * 70) - 10).toFixed(1) + 'px,' + (v * 20).toFixed(1) + 'px,130px) rotate(8deg)';
            p.veil.style.opacity = s.dim.x.toFixed(3);
            p.rim.style.opacity = on ? '1' : '.6';
            edge(p.rim, on, s, dt, snap, u, v);
          }
          scn[i].set(seen && e > .75);
          scn[i].tilt(mob ? 0 : (s.px.x - .5) * (on ? 2.2 : .35), mob ? 0 : (s.py.x - .45) * (on ? 2.2 : .35));
          mv = scn[i].tick(snap ? 0 : dt) || mv;
          c.classList.toggle('on', on);
        });
        return mv;
      }
    };
  }

  /* ---------- общий цикл ---------- */
  var VS = { '2': V2, '3': V3, '4': V4, '5': V5, '6': V6 }, DEF = '4';
  var q = new URLSearchParams(location.search);
  var v = VS[q.get('prices')] ? q.get('prices') : DEF;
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
  Object.keys(VS).forEach(function(n){
    var b = el('button', null, n);
    b.type = 'button'; b.setAttribute('data-p', n);
    b.addEventListener('click', function(){
      var u = new URL(location.href);
      if(n === DEF) u.searchParams.delete('prices'); else u.searchParams.set('prices', n);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
      set(n);
      /* у форматов разная высота блока на телефоне: пусть сцены ниже пересчитаются */
      window.dispatchEvent(new Event('resize'));
    });
    sw.appendChild(b);
  });
  /* превью-переключатели — в один ряд внизу справа, чтобы не наслаиваться друг на друга */
  var dock = el('div', 'pdock');
  dock.appendChild(sw);
  ['.flowswitch', '.pswitch'].forEach(function(s){ var e = document.querySelector(s); if(e) dock.appendChild(e); });
  document.body.appendChild(dock);
  /* после смены формата цен или варианта проблем лента прокладывает путь заново, когда блоки уже перестроились */
  dock.addEventListener('click', function(e){
    if(e.target.closest('button')) setTimeout(function(){ if(window.KliqLenta) KliqLenta.rebuild(); }, 400);
  });

  set(v);
  window.addEventListener('scroll', go, { passive: true });
  var rt;
  window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ if(mod) mod.relayout(); fresh = true; go(); }, 120); });
  function rl(){ if(mod) mod.relayout(); fresh = true; go(); }
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(rl);
  window.addEventListener('load', rl);
})();
