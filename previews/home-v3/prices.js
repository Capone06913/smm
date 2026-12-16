/* «Услуги и цены» — один общий блок, четыре формата на выбор:
   ?prices=2 «Дуга», 3 «Панели» (по умолчанию), 4 «Созвездие», 5 «Лента».
   Все форматы строятся из одного списка D: у каждой услуги одинаковый набор — метка, название, одна фраза, цена «от».
   Подтверждена только цена сайта под ключ; остальные — из данных сайта и помечены «пример».
   Движение — только трансформации и прозрачность, текст всегда внутри своей плашки. */
(function(){
  var K = window.KP, sec = document.getElementById('offer');
  var stage = sec && sec.querySelector('.pr-stage');
  if(!K || !stage) return;

  var D = [
    { tag: 'Главное', t: 'Маркетинг под ключ', l: 'Хочу, чтобы весь маркетинг был в одних руках.', p: 108900, u: '/ мес', ex: true, c: 'or', s: 'all' },
    { tag: 'ВК и Дзен', t: 'Соцсети', l: 'Хочу, чтобы группа приводила клиентов.', p: 49900, u: '/ мес', ex: true, c: 'bl', s: 'feed' },
    { tag: 'Поиск и Алиса', t: 'Сайт в Яндексе', l: 'Хочу, чтобы меня находили в поиске.', p: 56900, u: '/ мес', ex: true, c: 'wh', s: 'serp' },
    { tag: 'Яндекс Карты', t: 'Соцсети + Карты', l: 'Хочу, чтобы на картах выбирали меня.', p: 64800, u: '/ мес', ex: true, c: 'ink', s: 'map' },
    { tag: 'Разработка', t: 'Сайт под ключ', l: 'Хочу сайт, на котором удобно оставить заявку.', p: 150000, u: '', ex: false, c: 'bl', s: 'site' }
  ];
  var N = D.length, NS = 'http://www.w3.org/2000/svg', CUR = '../../assets/cursor.svg';
  /* те же значки, что у услуг в меню шапки */
  var SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var IC = {
    all: SV + '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/></svg>',
    feed: SV + '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 12.5z"/></svg>',
    serp: SV + '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
    map: SV + '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
    site: SV + '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18"/></svg>'
  };
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 20.5l-1.3-1.2C6 15 3 12.3 3 8.9 3 6.2 5.1 4 7.8 4c1.6 0 3.1.8 4.2 2 1.1-1.2 2.6-2 4.2-2C18.9 4 21 6.2 21 8.9c0 3.4-3 6.1-7.7 10.4z"/></svg>';

  function fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0'); }
  function meta(d){ return (d.u ? '<i>' + d.u + '</i>' : '') + (d.ex ? '<em class="pr-ex">пример</em>' : ''); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function hdr(){ return parseFloat(getComputedStyle(document.body).getPropertyValue('--hdr')) || 0; }
  function io(u){ u = K.clamp(u); return u < .5 ? 4*u*u*u : 1 - Math.pow(2 - 2*u, 3)/2; }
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

  /* ---------- живые сцены услуг: окно 340×150, вписывается в своё место ---------- */
  function scene(kind){
    var h = '';
    if(kind === 'feed'){
      var post = function(n){ return '<div class="fd-p fd-' + n + '"><span class="fd-img"><i></i></span><span class="fd-l"></span><span class="fd-l s"></span><span class="fd-h">' + HEART + '</span></div>'; };
      h = '<div class="sc-bar"><i></i><i></i><i></i><b>Ваше сообщество</b></div><div class="fd-tr">' + [1, 2, 3, 1, 2, 3].map(post).join('') + '</div>';
    } else if(kind === 'serp'){
      h = '<div class="sr-q">' + IC.serp + '<span class="sr-t">ваша услуга рядом</span></div>' +
        '<div class="sr-r me"><b>Ваш сайт</b><span class="sr-u"></span><span class="sr-l"></span></div>' +
        '<div class="sr-r o"><span class="sr-h"></span><span class="sr-u"></span><span class="sr-l"></span></div>' +
        '<img class="sc-cur" src="' + CUR + '" alt=""><i class="sc-ring"></i>';
    } else if(kind === 'map'){
      h = '<svg class="mp-bg" viewBox="0 0 340 150" preserveAspectRatio="none"><path class="w" d="M-10 132 C60 118 120 146 190 128"/>' +
        '<path d="M-10 44 C70 58 130 22 200 42"/><path d="M58 -10 C66 52 40 96 82 160"/><path d="M150 -10 C140 60 172 100 158 160"/><path d="M-10 96 C60 86 110 104 190 90"/></svg>' +
        '<i class="mp-g" style="left:34px;top:40px"></i><i class="mp-g" style="left:128px;top:30px"></i><i class="mp-g" style="left:150px;top:112px"></i><i class="mp-g" style="left:22px;top:114px"></i>' +
        '<i class="mp-rp"></i><span class="mp-me"><i></i></span>' +
        '<div class="mp-cd"><b>Ваша компания</b><span class="mp-st"><i></i><i></i><i></i><i></i><i></i></span><span class="mp-ph"><i></i><i></i><i></i></span><span class="mp-rv">Ответ на отзыв</span></div>';
    } else if(kind === 'site'){
      h = '<div class="sc-bar"><i></i><i></i><i></i><span class="st-url"></span></div>' +
        '<div class="st-b"><div class="st-l"><span class="st-h"></span><span class="st-h s"></span><span class="st-t"></span>' +
        '<span class="st-btn"><em class="a">Оставить заявку</em><em class="b">Заявка отправлена ✓</em></span></div><span class="st-img"><i></i><i></i></span></div>' +
        '<img class="sc-cur" src="' + CUR + '" alt=""><i class="sc-ring"></i>';
    } else {
      h = '<svg class="al-ln" viewBox="0 0 340 150"><path d="M116 34 C146 34 150 75 178 75"/><path d="M116 75 L178 75"/><path d="M116 116 C146 116 150 75 178 75"/><path d="M222 75 L246 75"/></svg>' +
        '<span class="al-n n1">Соцсети</span><span class="al-n n2">Сайт в Яндексе</span><span class="al-n n3">Карты</span>' +
        '<span class="al-hub"><img src="kliq-mark-white.svg" alt=""></span><span class="al-cap">Стратегия и план</span>' +
        '<span class="al-rp"><b>Отчёт</b><span class="al-l"></span><span class="al-l s"></span><span class="al-l"></span><i class="al-ck"></i></span>' +
        '<i class="al-d d1"></i><i class="al-d d2"></i><i class="al-d d3"></i><i class="al-d d4"></i>';
    }
    return '<div class="sc sc-' + kind + '" aria-hidden="true"><div class="sc-in">' + h + '</div></div>';
  }
  var ro = window.ResizeObserver ? new ResizeObserver(function(es){ es.forEach(function(e){ fitScene(e.target); }); }) : null;
  function fitScene(s){
    var w = s.clientWidth, h = s.clientHeight;
    if(w && h) s.style.setProperty('--k', Math.min(w/340, h/150).toFixed(4));
  }
  function scenes(root){
    [].forEach.call(root.querySelectorAll('.sc'), function(s){ fitScene(s); if(ro) ro.observe(s); });
  }
  function live(s, on){ on = on && !K.reduce; if(s && s.classList.contains('sc-on') !== on) s.classList.toggle('sc-on', on); }

  /* ---------- 2. «Дуга»: колода раскладывается в дугу на подъезде, карточки отвечают на курсор и на скорость прокрутки ---------- */
  function V2(){
    var root = el('div', 'f2'), row = el('div', 'f2-row');
    /* на ПК главная в центре дуги, на телефоне — первой в ленте */
    var VIS = [1, 2, 0, 3, 4];
    var cards = D.map(function(d, i){
      var c = el('article', 'f2-c c-' + d.c + (i === 0 ? ' main' : ''),
        '<i class="f2-gl"></i><div class="f2-top"><span class="pr-tag">' + d.tag + '</span><span class="pr-ic">' + IC[d.s] + '</span></div><h3>' + d.t + '</h3><p>' + d.l + '</p>' +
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
    var hov = -1, seenAt = -1, lastY = scrollY, lastT = 0;
    var F = K.sp(0), V = K.sp(0);
    var S = cards.map(function(){ return { x: K.sp(0), y: K.sp(0), z: K.sp(0), rz: K.sp(0), ry: K.sp(0), rx: K.sp(0), s: K.sp(1), g: K.sp(0), px: .5, py: .3 }; });
    var base = [];
    function relayout(){
      cards.forEach(function(c){ c.style.transform = 'none'; });
      var rr = row.getBoundingClientRect(), z = row.offsetWidth ? rr.width/row.offsetWidth : 1;
      base = cards.map(function(c){ var r = c.getBoundingClientRect(); return (r.left + r.width/2 - rr.left)/z - row.offsetWidth/2; });
    }
    cards.forEach(function(c, i){
      c.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse' && !K.mobile()){ hov = i; c.classList.add('hv'); go(); } });
      c.addEventListener('pointermove', function(e){
        if(hov !== i) return;
        var r = c.getBoundingClientRect();
        S[i].px = K.clamp((e.clientX - r.left)/r.width); S[i].py = K.clamp((e.clientY - r.top)/r.height);
        go();
      });
      c.addEventListener('pointerleave', function(){ if(hov === i){ hov = -1; c.classList.remove('hv'); go(); } });
      c.addEventListener('focus', function(){ hov = i; go(); });
      c.addEventListener('blur', function(){ if(hov === i){ hov = -1; go(); } });
    });
    row.addEventListener('scroll', go, { passive: true });
    relayout();
    return {
      relayout: relayout,
      live: true,
      frame: function(dt, t, seen, snap){
        if(seen && seenAt < 0) seenAt = t;
        if(!seen) seenAt = -1;
        var el0 = seenAt < 0 ? -1 : t - seenAt, mob = K.mobile(), mv = false, all = [];
        if(mob){
          var rr = row.getBoundingClientRect(), mid = rr.left + rr.width/2, act = 0, best = 1e9;
          cards.forEach(function(c, i){
            var r = c.getBoundingClientRect(), rel = (r.left + r.width/2 - mid)/(r.width || 1);
            if(Math.abs(rel) < best){ best = Math.abs(rel); act = i; }
            var a = Math.max(-1.5, Math.min(1.5, rel)), e = S[i].g;
            e.t = el0 >= i*.08 ? 1 : 0;
            mv = stepAll([e], 120, 15, dt, snap) || mv;
            c.style.opacity = K.clamp(e.x*1.8).toFixed(3);
            c.style.transform = tr(0, (1 - e.x)*40, -Math.abs(a)*60, 0, -a*16, 0, 1 - Math.abs(a)*.06);
          });
          [].forEach.call(dots.children, function(d, i){ d.className = i === act ? 'on' : ''; });
          return mv;
        }
        /* подъезд раскладывает колоду в дугу; быстрая прокрутка раскачивает карточки волной */
        var sr = stage.getBoundingClientRect();
        F.t = K.reduce ? 1 : K.clamp((innerHeight*.98 - sr.top)/(innerHeight*.5));
        var sy = scrollY, gapT = t - lastT;
        var vel = gapT > 0 && gapT < .2 ? (sy - lastY)/gapT : 0;
        lastY = sy; lastT = t;
        V.t = K.reduce ? 0 : Math.max(-1, Math.min(1, vel/1400));
        mv = stepAll([F], 70, 15, dt, snap) || mv;
        mv = stepAll([V], 90, 16, dt, snap) || mv || Math.abs(V.t) > .01;
        var f = F.x, w = V.x, bob = Math.sin(t*1.3);
        cards.forEach(function(c, i){
          var s = S[i], o = VIS.indexOf(i), rel = o - 2, ar = Math.abs(rel);
          var lift = hov === i ? 1 : 0, push = hov >= 0 && hov !== i ? (VIS.indexOf(hov) < o ? 1 : -1) : 0;
          var tx = push*14, ty = ar*ar*9 + ar*6 - lift*20 + w*(10 + ar*6) + bob*(1.5 + (i % 2)*1.2)*(1 - lift);
          var tz = -ar*34 + lift*70;
          var rz = rel*2.4*(1 - lift) + w*rel*1.4, ry = -rel*7*(1 - lift) + lift*(s.px - .5)*16, rx = lift*-(s.py - .5)*12;
          var sc = (i === 0 ? 1.07 : 1) + lift*.03;
          s.x.t = K.lerp(-base[i], tx, f); s.y.t = K.lerp(64, ty, f); s.z.t = K.lerp(-150 - ar*14, tz, f);
          s.rz.t = K.lerp(rel*-3.2, rz, f); s.ry.t = ry*f; s.rx.t = rx; s.s.t = K.lerp(.94, sc, f);
          s.g.t = lift;
          all.push(s.x, s.y, s.z, s.rz, s.ry, s.rx, s.s);
          c.style.zIndex = hov === i ? 7 : f < .5 ? 6 - (i === 0 ? 0 : o + 1) : 5 - ar;
        });
        mv = stepAll(all, 150, 17, dt, snap) || mv;
        mv = stepAll(S.map(function(s){ return s.g; }), 120, 18, dt, snap) || mv;
        cards.forEach(function(c, i){
          var s = S[i], op = K.clamp(f*3);
          c.style.opacity = op > .999 ? '' : op.toFixed(3);
          c.style.transform = tr(s.x.x, s.y.x, s.z.x, s.rx.x, s.ry.x, s.rz.x, s.s.x);
          c.style.setProperty('--go', s.g.x.toFixed(3));
          c.style.setProperty('--gx', (s.px*100).toFixed(1) + '%');
          c.style.setProperty('--gy', (s.py*100).toFixed(1) + '%');
          c.style.setProperty('--sh', (4 + s.g.x*4).toFixed(2) + 'px');
        });
        return mv;
      }
    };
  }

  /* ---------- 3. «Панели»: выбранная панель раскрывается на пружине и показывает живую сцену услуги ---------- */
  function V3(){
    var root = el('div', 'f3');
    var ps = D.map(function(d, i){
      var p = el('div', 'f3-p c-' + d.c + (i === 0 ? ' main' : ''),
        '<div class="f3-s"><span class="f3-dot"></span><h3>' + d.t + '</h3><span class="f3-tg">' + d.tag + '</span><span class="f3-v"><small>от</small>' + fmt(d.p) + '\u00A0₽</span></div>' +
        '<div class="f3-x"><div class="f3-sc"><span class="pr-tag">' + d.tag + '</span>' + scene(d.s) + '</div><div class="f3-tx"><h3>' + d.t + '</h3><p>' + d.l + '</p>' +
        '<div class="f3-pr"><small>от</small><b>' + fmt(d.p) + '\u00A0₽</b><span class="f3-m">' + meta(d) + '</span></div></div></div>');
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
    scenes(root);
    var act = 0, seenAt = -1, xin = 0, pad = 0, GROW = 3.3;
    var A = ps.map(function(p, i){ return i === act ? 1 : 0; });
    var W = ps.map(function(p, i){ return K.sp(i === act ? 1 : 0); });
    var E = ps.map(function(){ return K.sp(0); });
    var Q = ps.map(function(p, i){ return K.sp(i === act ? 1 : 0); });
    var X = ps.map(function(p){ return { s: p.querySelector('.f3-s'), x: p.querySelector('.f3-x'), v: p.querySelector('.f3-v'), c: p.querySelector('.f3-sc'), sc: p.querySelector('.sc') }; });
    var nat = [];
    function pick(i){ if(i === act) return; act = i; ps.forEach(function(p, j){ p.classList.toggle('on', j === i); p.setAttribute('aria-expanded', j === i ? 'true' : 'false'); }); go(); }
    function relayout(){
      ps.forEach(function(p, i){ p.style.flexGrow = ''; X[i].x.style.width = ''; X[i].x.style.height = ''; });
      if(K.mobile()){
        nat = X.map(function(o){ o.x.style.height = 'auto'; var h = o.x.scrollHeight; o.x.style.height = ''; return h; });
        return;
      }
      /* ширина раскрытой панели при конечной раскладке: содержимое вёрстано под неё и не перестраивается во время движения */
      var gap = parseFloat(getComputedStyle(root).columnGap) || 0, tot = root.clientWidth - gap*(N - 1);
      var xw = tot*GROW/(GROW + N - 1), cs = getComputedStyle(ps[0]);
      pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      xin = xw - pad - parseFloat(cs.borderLeftWidth)*2;
      X.forEach(function(o){ o.x.style.width = xin + 'px'; });
    }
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
          Q[i].t = i === act && (mob ? A[i] > .5 : W[i].x > .55) ? 1 : 0;
        });
        var mv = stepAll(W, 150, 19, dt, snap) || el0 >= 0 && el0 < .6 || A.some(function(a){ return a > 0 && a < 1; });
        mv = stepAll(E, 120, 15, dt, snap) || mv;
        mv = stepAll(Q, 170, 15, dt, snap) || mv;
        ps.forEach(function(p, i){
          var w = W[i].x, o = K.clamp(w), e = E[i].x, q = Q[i].x, x = X[i];
          p.style.opacity = K.clamp(e*1.8).toFixed(3);
          live(x.sc, seen && i === act && q > .6);
          x.c.style.transform = 'perspective(900px) translate3d(0,' + ((1 - q)*22).toFixed(2) + 'px,0) rotateX(' + ((1 - q)*-28).toFixed(2) + 'deg) scale(' + (.92 + .08*q).toFixed(4) + ')';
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

  /* ---------- 4. «Созвездие»: под ключ в центре, к нему по лучам бегут искры от соцсетей, Яндекса и Карт ---------- */
  function V4(){
    var root = el('div', 'f4');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'f4-ln'); svg.setAttribute('aria-hidden', 'true');
    var d0 = D[0], hub = el('article', 'f4-hub c-or',
      '<i class="f4-glow"></i><span class="pr-tag">' + d0.tag + '</span><h3>' + d0.t + '</h3><p>' + d0.l + '</p>' +
      '<span class="f4-inc">Соцсети, сайт в Яндексе и Карты + стратегия и план</span>' +
      '<div class="f4-pr"><small>от</small><b>' + fmt(d0.p) + '\u00A0₽</b><span class="f4-m">' + meta(d0) + '</span></div>');
    var col = el('div', 'f4-col');
    var nodes = [1, 2, 3].map(function(i){
      var d = D[i], n = el('div', 'f4-n c-' + d.c, '<span class="pr-ic">' + IC[d.s] + '</span><span class="f4-t"><h3>' + d.t + '</h3>' +
        '<span class="f4-v"><small>от</small>' + fmt(d.p) + '\u00A0₽' + meta(d) + '</span></span>');
      n.tabIndex = 0;
      col.appendChild(n);
      return n;
    });
    var d4 = D[4], solo = el('div', 'f4-solo c-' + d4.c, '<span class="f4-lb">Отдельно</span><span class="pr-tag">' + d4.tag + '</span><h3>' + d4.t + '</h3><p>' + d4.l + '</p>' +
      '<div class="f4-pr"><small>от</small><b>' + fmt(d4.p) + '\u00A0₽</b><span class="f4-m">' + meta(d4) + '</span></div>');
    root.appendChild(svg); root.appendChild(hub); root.appendChild(col); root.appendChild(solo);
    stage.appendChild(root);
    var beams = nodes.map(function(){
      var b = document.createElementNS(NS, 'path'), h = document.createElementNS(NS, 'path');
      b.setAttribute('class', 'b'); h.setAttribute('class', 'h');
      svg.appendChild(b); svg.appendChild(h);
      var dots = [0, .5].map(function(ph){ var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '4.5'); svg.appendChild(c); return { c: c, ph: ph }; });
      return { b: b, h: h, dots: dots, len: 0, u: 0 };
    });
    var hov = -1, seenAt = -1, HP = 0, lastT = 0;
    var E = { hub: K.sp(0), solo: K.sp(0), n: nodes.map(function(){ return K.sp(0); }), ln: K.sp(0), h: nodes.map(function(){ return K.sp(0); }) };
    var ptr = { x: K.sp(0), y: K.sp(0) };
    nodes.forEach(function(n, i){
      n.addEventListener('pointerenter', function(){ hov = i; go(); });
      n.addEventListener('pointerleave', function(){ if(hov === i){ hov = -1; go(); } });
      n.addEventListener('focus', function(){ hov = i; go(); });
      n.addEventListener('blur', function(){ if(hov === i){ hov = -1; go(); } });
      n.addEventListener('click', function(){ hov = hov === i ? -1 : i; go(); });
    });
    if(!K.mobile()){
      root.addEventListener('pointermove', function(e){
        var r = root.getBoundingClientRect();
        ptr.x.t = Math.max(-1, Math.min(1, (e.clientX - r.left)/r.width*2 - 1));
        ptr.y.t = Math.max(-1, Math.min(1, (e.clientY - r.top)/r.height*2 - 1));
        go();
      });
      root.addEventListener('pointerleave', function(){ ptr.x.t = 0; ptr.y.t = 0; go(); });
    }
    function relayout(){
      var W = root.offsetWidth, H = root.offsetHeight, mob = K.mobile();
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var hx = hub.offsetLeft, hy = hub.offsetTop, hh = hub.offsetHeight;
      beams.forEach(function(b, i){
        var n = nodes[i], d;
        var ny = col.offsetTop + n.offsetTop + n.offsetHeight/2, nx = col.offsetLeft + n.offsetLeft;
        if(mob){
          /* телефон: узлы под центром, лучи идут по левому краю вверх, в низ карточки «под ключ» */
          var hb = hy + hh, sx = 10;
          d = 'M' + nx + ' ' + ny + ' H' + (sx + 10) + ' Q' + sx + ' ' + ny + ' ' + sx + ' ' + (ny - 10) + ' V' + (hb + 10) + ' Q' + sx + ' ' + hb + ' ' + (sx + 10) + ' ' + hb;
        } else {
          var x0 = nx + n.offsetWidth, y1 = hy + hh*(.3 + i*.2), mx = (x0 + hx)/2;
          d = 'M' + x0 + ' ' + ny + ' C' + mx + ' ' + ny + ' ' + mx + ' ' + y1 + ' ' + hx + ' ' + y1;
        }
        b.b.setAttribute('d', d); b.h.setAttribute('d', d);
        b.len = b.b.getTotalLength();
        b.h.style.strokeDasharray = b.len; b.h.style.strokeDashoffset = 0;
      });
    }
    relayout();
    return {
      relayout: relayout,
      live: true,
      frame: function(dt, t, seen, snap){
        if(seen && seenAt < 0) seenAt = t;
        if(!seen) seenAt = -1;
        var el0 = seenAt < 0 ? -1 : t - seenAt, mob = K.mobile();
        E.hub.t = el0 >= 0 ? 1 : 0;
        E.n.forEach(function(s, i){ s.t = el0 >= .15 + i*.09 ? 1 : 0; });
        E.solo.t = el0 >= .4 ? 1 : 0;
        E.ln.t = el0 >= .45 ? 1 : 0;
        E.h.forEach(function(s, i){ s.t = hov === i ? 1 : 0; });
        var mv = stepAll([E.hub, E.solo].concat(E.n), 130, 15, dt, snap) || el0 >= 0 && el0 < .7;
        mv = stepAll([E.ln], 40, 13, dt, snap) || mv;
        mv = stepAll(E.h, 160, 20, dt, snap) || mv;
        if(snap){ ptr.x.x = ptr.x.t; ptr.y.x = ptr.y.t; } else { K.step(ptr.x, 80, 16, dt); K.step(ptr.y, 80, 16, dt); }
        var h = E.hub.x;
        hub.style.opacity = K.clamp(h*1.8).toFixed(3);
        hub.style.transform = tr(0, (1 - h)*30, (1 - h)*-120, (1 - h)*10 - ptr.y.x*3, ptr.x.x*4, (1 - h)*-4, .86 + .14*h);
        nodes.forEach(function(n, i){
          var e = E.n[i].x, l = E.h[i].x;
          n.style.opacity = K.clamp(e*1.8).toFixed(3);
          n.style.transform = tr((1 - e)*(mob ? -20 : -60) + l*(mob ? 0 : 8), mob ? -l*3 : 0, (1 - e)*-80, 0, (1 - e)*18, 0, 1);
          n.style.setProperty('--s4', (4 + l*3).toFixed(2) + 'px');
        });
        var so = E.solo.x;
        solo.style.opacity = K.clamp(so*1.8).toFixed(3);
        solo.style.transform = tr((1 - so)*(mob ? 20 : 60), 0, (1 - so)*-80, 0, (1 - so)*-18, 0, 1);
        /* лучи прорисовываются, по ним к центру бегут искры; под курсором луч загорается и искры бегут быстрее */
        var ln = K.clamp(E.ln.x), gap = lastT ? Math.min(.05, t - lastT) : 0;
        lastT = t;
        HP = Math.max(0, HP - (snap ? 1 : dt*2.6));
        beams.forEach(function(b, i){
          b.b.style.strokeDasharray = '2 7';
          b.b.style.opacity = ln.toFixed(3);
          b.h.classList.toggle('on', hov === i);
          b.u += K.reduce ? 0 : gap*(.42 + E.h[i].x*.5);
          b.dots.forEach(function(d){
            var u = (b.u + d.ph) % 1, p = b.len ? b.b.getPointAtLength(u*b.len) : { x: 0, y: 0 };
            if(u > .96 && !d.hit){ d.hit = true; HP = Math.min(1, HP + .7); }
            if(u < .5) d.hit = false;
            d.c.setAttribute('cx', p.x.toFixed(1)); d.c.setAttribute('cy', p.y.toFixed(1));
            d.c.style.opacity = K.reduce ? '0' : (ln*Math.min(1, u*8, (1 - u)*8)).toFixed(3);
          });
        });
        hub.style.setProperty('--hp', HP.toFixed(3));
        return mv;
      }
    };
  }

  /* ---------- 5. «Лента»: блок закреплён, каждый щелчок колеса подвозит следующую услугу ---------- */
  function V5(){
    var root = el('div', 'f5'), vp = el('div', 'f5-vp'), trk = el('div', 'f5-tr');
    var cards = D.map(function(d, i){
      var c = el('article', 'f5-c c-' + d.c + (i === 0 ? ' main' : ''),
        '<div class="f5-tx"><span class="pr-tag">' + d.tag + '</span><h3>' + d.t + '</h3><p>' + d.l + '</p>' +
        '<div class="f5-pr"><small>от</small><b>' + fmt(d.p) + '\u00A0₽</b><span class="f5-m">' + meta(d) + '</span></div></div>' +
        '<div class="f5-sc">' + scene(d.s) + '</div>');
      c.addEventListener('click', function(){ if(i !== cur) goTo(i); });
      trk.appendChild(c);
      return c;
    });
    vp.appendChild(trk); root.appendChild(vp);
    var nav = el('div', 'f5-nav', '<span class="f5-cnt"><b>01</b> / 0' + N + '</span><span class="f5-bar"><i></i></span><span class="f5-hint">Прокрутите — следующая услуга</span>');
    root.appendChild(nav);
    stage.appendChild(root);
    scenes(root);
    var cnt = nav.querySelector('.f5-cnt b'), bar = nav.querySelector('.f5-bar i');
    var scs = cards.map(function(c){ return c.querySelector('.sc'); });
    /* пороги — px прокрутки от момента, когда блок встал под шапку; между ними ровно щелчок колеса */
    var TD = [60, 180, 300, 420], TM = [60, 190, 320, 450];
    var want = 0, ph = 0, cw = 0, gap = 24, vw = 0, cur = 0, seenAt = -1;
    var E = K.sp(0);
    function th(){ return K.mobile() ? TM : TD; }
    function target(){
      var t = th(), y = hdr() - sec.getBoundingClientRect().top, w = want;
      while(w < t.length && y > t[w] + 6) w++;
      while(w > 0 && y < t[w - 1] - 6) w--;
      return w;
    }
    function goTo(i){
      var t = th(), top = sec.getBoundingClientRect().top + scrollY - hdr();
      scrollTo({ top: top + (i === 0 ? t[0] - 50 : t[i - 1] + 50), behavior: K.reduce ? 'auto' : 'smooth' });
    }
    function relayout(){
      vw = vp.clientWidth - (parseFloat(getComputedStyle(vp).paddingLeft) || 0)*2;
      gap = K.mobile() ? 14 : 24;
      cw = K.mobile() ? vw*.88 : Math.min(vw*.7, 700);
      trk.style.setProperty('--g5', gap + 'px');
      cards.forEach(function(c){ c.style.width = cw + 'px'; });
    }
    relayout();
    return {
      relayout: relayout,
      frame: function(dt, t, seen, snap){
        if(seen && seenAt < 0) seenAt = t;
        if(!seen) seenAt = -1;
        want = target();
        if(snap || K.reduce) ph = want;
        else {
          var d = want - ph, v = dt*1.7*(Math.abs(d) > 1.2 ? 1.8 : 1);
          ph = Math.abs(d) <= v ? want : ph + (d > 0 ? v : -v);
        }
        var fl = Math.floor(ph), pos = fl + io(ph - fl);
        E.t = seen ? 1 : 0;
        var mv = stepAll([E], 110, 16, dt, snap) || ph !== want;
        var e = E.x;
        trk.style.transform = 'translate3d(' + ((vw - cw)/2 - pos*(cw + gap)).toFixed(2) + 'px,' + ((1 - e)*40).toFixed(2) + 'px,0)';
        trk.style.opacity = K.clamp(e*1.6).toFixed(3);
        cards.forEach(function(c, i){
          var dd = i - pos, a = Math.min(1, Math.abs(dd)), sg = Math.max(-1, Math.min(1, dd));
          c.style.transform = 'perspective(1400px) translateZ(' + (-a*70).toFixed(1) + 'px) rotateY(' + (-sg*10).toFixed(2) + 'deg) scale(' + (1 - a*.06).toFixed(4) + ')';
          c.style.opacity = (1 - a*.4).toFixed(3);
        });
        var c0 = Math.round(pos);
        if(c0 !== cur){ cur = c0; }
        cards.forEach(function(c, i){ c.classList.toggle('cur', i === cur); live(scs[i], seen && i === cur && Math.abs(pos - cur) < .2); });
        cnt.textContent = '0' + (cur + 1);
        bar.style.transform = 'scaleX(' + ((pos + 1)/N).toFixed(4) + ')';
        return mv;
      }
    };
  }

  /* ---------- общий цикл ---------- */
  var VS = { '2': V2, '3': V3, '4': V4, '5': V5 }, DEF = '3';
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
    if(ro) ro.disconnect();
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
      /* у «Карусели» другая высота блока: пусть сцены ниже пересчитаются */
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
