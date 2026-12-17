/* Живые сцены услуг для «Услуги и цены».
   KPS.make(kind, mini) → сцена: большая (холст 360×220, «Панели») или микро (200×120, карточки «Дуги»).
   Каждая сцена — цикл на пружинах, который ведёт JS: tick(dt) двигает своё время, смена содержимого
   происходит ровно на стыке циклов, поэтому повтор не виден. Сцена вписывается в свою коробку целиком (fit),
   наклоняется за курсором (tilt), а плавающий слой (реакции, уведомления, курсор) лежит выше окна по глубине.
   Цифр-обещаний нет: только интерфейсы, подписи и действия. */
(function(){
  var K = window.KP;
  if(!K) return;

  /* ---------- движение ---------- */
  function cl(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
  /* переходная функция пружины на отрезке [0,1]: z — затухание (меньше — сильнее перелёт) */
  function spr(u, z){
    if(u <= 0) return 0;
    if(u >= 1) return 1;
    z = z || .6;
    var w = 4.6/z, wd = w*Math.sqrt(1 - z*z), e = Math.exp(-z*w*u);
    var x = 1 - e*(Math.cos(wd*u) + z*w/wd*Math.sin(wd*u));
    return x + (1 - x)*Math.pow(u, 8);
  }
  function at(t, t0, d, z){ return spr((t - t0)/d, z); }
  function rp(t, t0, d){ var u = cl((t - t0)/d); return u*u*(3 - 2*u); }
  function lerp(a, b, u){ return a + (b - a)*u; }
  /* «хлопок»: быстрый рост и пружинный возврат */
  function pop(t, t0, a){
    if(t < t0) return 1;
    var u = (t - t0)/.11;
    if(u < 1) return 1 + a*(1 - (1 - u)*(1 - u));
    return 1 + a - a*spr((t - t0 - .11)/.75, .32);
  }
  function bez(p, u){
    var v = 1 - u;
    return [v*v*v*p[0] + 3*v*v*u*p[2] + 3*v*u*u*p[4] + u*u*u*p[6], v*v*v*p[1] + 3*v*v*u*p[3] + 3*v*u*u*p[5] + u*u*u*p[7]];
  }
  /* запись стилей без лишних обращений к DOM */
  function tf(e, x, y, s, r, o){
    var v = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)' + (s != null && s !== 1 ? ' scale(' + s.toFixed(4) + ')' : '') + (r ? ' rotate(' + r.toFixed(2) + 'deg)' : '');
    if(e._t !== v){ e.style.transform = v; e._t = v; }
    if(o != null) op(e, o);
  }
  function op(e, o){ var v = o >= .999 ? '1' : o <= .001 ? '0' : o.toFixed(3); if(e._o !== v){ e.style.opacity = v; e._o = v; } }
  function sx(e, s, o){ var v = 'scaleX(' + s.toFixed(4) + ')'; if(e._t !== v){ e.style.transform = v; e._t = v; } if(o != null) op(e, o); }
  function sy(e, s){ var v = 'scaleY(' + s.toFixed(4) + ')'; if(e._t !== v){ e.style.transform = v; e._t = v; } }
  function tx(e, s){ if(e._x !== s){ e.textContent = s; e._x = s; } }
  function cls(e, c, on){ on = !!on; if(e['_c' + c] !== on){ e.classList.toggle(c, on); e['_c' + c] = on; } }
  function bg(e, v){ if(e._b !== v){ e.style.background = v; e._b = v; } }

  function el(tag, c, html){ var e = document.createElement(tag); if(c) e.className = c; if(html != null) e.innerHTML = html; return e; }
  function q(r, s){ return r.querySelector(s); }
  function qa(r, s){ return [].slice.call(r.querySelectorAll(s)); }

  /* ---------- значки: тонкие линии, как в настоящих интерфейсах ---------- */
  var I = function(d, f){ return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (f ? ' class="f"' : '') + '>' + d + '</svg>'; };
  var IC = {
    heart: I('<path d="M12 20.3l-1.2-1.1C6.3 15.1 3.4 12.5 3.4 9.2 3.4 6.6 5.4 4.6 8 4.6c1.5 0 2.9.7 4 1.8 1.1-1.1 2.5-1.8 4-1.8 2.6 0 4.6 2 4.6 4.6 0 3.3-2.9 5.9-7.4 10z"/>'),
    cmt: I('<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5V16.5h0a2 2 0 0 1-2-2z"/>'),
    rep: I('<path d="M14 5l6 6-6 6M20 11H10a6 6 0 0 0-6 6"/>'),
    eye: I('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
    like: I('<path d="M7.5 10.5v9H4.5v-9zM7.5 10.5l3.6-6.3c1.3 0 2.3 1.1 2.1 2.4l-.6 3.9h5.2a2 2 0 0 1 2 2.3l-1.1 6a2 2 0 0 1-2 1.7H7.5"/>'),
    srch: I('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'),
    pin: I('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>'),
    chk: I('<path d="M5 12.5l4.2 4.2L19 7"/>'),
    lock: I('<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
    more: I('<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>', 1),
    msg: I('<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-4.2A2.5 2.5 0 0 1 4 13.5z"/>'),
    cal: I('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'),
    star: I('<path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.6l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>', 1),
    arr: I('<path d="M12 19V6M6.5 11.5L12 6l5.5 5.5"/>')
  };
  var CURSOR = '<svg class="ps-cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2.5v17.2l4.3-4.1 2.9 6.4 3.1-1.4-2.9-6.3 6-.4z" fill="#fff" stroke="#0C0D0F" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  var MARK = 'kliq-mark-white.svg';
  /* значки каналов: квадраты как у приложений, без чужих логотипов */
  var CH = {
    vk: '<i class="ps-ch ps-vk">VK</i>',
    ya: '<i class="ps-ch ps-ya">Я</i>',
    mp: '<i class="ps-ch ps-mp">' + IC.pin + '</i>'
  };

  /* ================= БОЛЬШИЕ СЦЕНЫ (360×220) ================= */

  /* --- Соцсети: живая лента ВКонтакте и Дзена --- */
  var POSTS = [
    { s: 0, t: 'Новинки этой недели', g: 'linear-gradient(135deg,#FFC59B,#FF7A2E)' },
    { s: 1, t: 'Отвечаем на частые вопросы', g: 'linear-gradient(135deg,#B9C7FF,#4D6BFF)' },
    { s: 0, t: 'Как проходит работа', g: 'linear-gradient(135deg,#F6EBDA,#D8BF98)' },
    { s: 1, t: 'Подборка для гостей', g: 'linear-gradient(135deg,#FFD9C2,#FF9A5C)' },
    { s: 0, t: 'Знакомьтесь: наша команда', g: 'linear-gradient(135deg,#D6DEFF,#7D95FF)' },
    { s: 1, t: 'Что нового у нас', g: 'linear-gradient(135deg,#F1E4CF,#C9AE85)' }
  ];
  /* проход блика по картинке; в покое блик стоит внутри неё и не виден — иначе его рамка залезает в полосу ленты */
  function shine(e, u, to){
    var m = u > 0 && u < 1;
    op(e, m ? 1 : 0);
    var v = m ? 'translateX(' + lerp(-110, to, u).toFixed(1) + '%)' : 'none';
    if(e._sh !== v){ e.style.transform = v; e._sh = v; }
  }

  function feed(w, f){
    var post = '<div class="fd-p"><div class="fd-hd"><i class="fd-av"></i><b>Ваше сообщество</b><span>только что</span>' + IC.more + '</div>' +
      '<p class="fd-t"></p><i class="fd-im"><b></b><b></b><s></s></i>' +
      '<div class="fd-re"><span class="fd-lk">' + IC.heart + '</span><span>' + IC.cmt + '</span><span>' + IC.rep + '</span><span class="fd-vw">' + IC.eye + '</span></div></div>';
    w.innerHTML = '<div class="fd-top"><i class="fd-av"></i><b>Ваше сообщество</b><div class="fd-tabs"><i class="fd-ti"></i><span>ВКонтакте</span><span>Дзен</span></div></div>' +
      '<div class="fd-fv">' + post + post + post + '</div>';
    f.innerHTML = '<span class="fd-new">' + IC.arr + 'Новая запись</span>' +
      '<i class="fd-fl ps-h">' + IC.heart + '</i><i class="fd-fl ps-l">' + IC.like + '</i><i class="fd-fl ps-h ps-s">' + IC.heart + '</i><i class="fd-fl ps-l ps-s">' + IC.like + '</i>';
    var P = qa(w, '.fd-p').map(function(p){ return { e: p, t: q(p, '.fd-t'), im: q(p, '.fd-im'), lk: q(p, '.fd-lk'), sh: q(p, '.fd-im s') }; });
    var N = P[0], A = P[1], B = P[2], ti = q(w, '.fd-ti'), tabs = qa(w, '.fd-tabs span'), toast = q(f, '.fd-new'), fl = qa(f, '.fd-fl');
    var T = 7.2, cy = null, sA = 0, sN = 0, n = POSTS.length;
    function put(p, d, liked){ tx(p.t, d.t); bg(p.im, d.g); cls(p.lk, 'on', liked); }
    function tab(u){
      var x = lerp(sA ? 70 : 0, sN ? 70 : 0, u), wd = lerp(sA ? 48 : 70, sN ? 48 : 70, u);
      ti.style.width = (wd - 4).toFixed(1) + 'px'; tf(ti, x, 0);
      cls(tabs[0], 'on', (u < .5 ? sA : sN) === 0); cls(tabs[1], 'on', (u < .5 ? sA : sN) === 1);
    }
    return { T: T, hero: 1.9, tick: function(tt){
      var c = Math.floor(tt/T), t = tt - c*T;
      if(c !== cy){
        cy = c;
        var a = POSTS[((c % n) + n) % n], b = POSTS[(((c - 1) % n) + n) % n], nn = POSTS[(((c + 1) % n) + n) % n];
        put(A, a, false); put(B, b, true); put(N, nn, false); sA = a.s; sN = nn.s;
      }
      /* сверху приходит новая запись и мягко сдвигает ленту */
      var p = at(t, 3.55, 1.15, .72);
      tf(N.e, 0, -164 + 164*p, 1, 0, rp(t, 3.55, .35));
      tf(A.e, 0, 164*p); tf(B.e, 0, 164 + 164*p);
      shine(N.sh, rp(t, 3.9, .9), 110);
      tab(at(t, 3.55, .8, .7));
      /* реакции на свежей записи */
      cls(A.lk, 'on', t >= .74);
      tf(A.lk, 0, 0, pop(t, .7, .32));
      fl.forEach(function(e, i){
        var t0 = .78 + i*.2, u = cl((t - t0)/1.35);
        var s = u > 0 ? .55 + .5*spr(u*2.6, .45) : .5, o = u <= 0 || u >= 1 ? 0 : Math.min(1, u*7, (1 - u)*2.4);
        tf(e, (i % 2 ? 9 : -7)*Math.sin(u*3.2 + i) + (i - 1.5)*5*u, -78*(1 - Math.pow(1 - u, 2)), s, (i % 2 ? 10 : -12)*u, o);
      });
      var ta = at(t, 3.0, .75, .55), tb = rp(t, 4.5, .35);
      tf(toast, 0, -26 + 26*ta - 12*tb, 1, 0, Math.min(rp(t, 3.0, .2), 1 - tb));
    } };
  }

  /* --- Сайт в Яндексе: строка поиска, выдача, ответ Алисы --- */
  function serp(w){
    var Q = 'ваша услуга рядом';
    w.innerHTML = '<div class="sr-hd"><b class="sr-logo"><i>Я</i>ндекс</b><div class="sr-bar">' + IC.srch + '<span class="sr-qw"><span class="sr-q"></span><i class="sr-car"></i></span><span class="sr-go">Найти</span></div></div>' +
      '<div class="sr-al"><i class="sr-orb"><i></i></i><b>Ответ Алисы</b><i class="sr-ln l1"></i><i class="sr-ln l2"></i><span class="sr-src"><i></i>ваш-сайт.рф</span></div>' +
      '<div class="sr-me"><i class="sr-glow"></i><i class="sr-acc"></i><i class="sr-fav"></i><b>Ваш сайт — услуга рядом</b><span class="sr-url">ваш-сайт.рф</span><i class="sr-ln l3"></i><i class="sr-ln l4"></i><i class="sr-sh"></i></div>' +
      '<div class="sr-ot"><i class="sr-h"></i><i class="sr-u"></i><i class="sr-ln l5"></i></div>';
    var qe = q(w, '.sr-q'), car = q(w, '.sr-car'), go = q(w, '.sr-go'), al = q(w, '.sr-al'), me = q(w, '.sr-me'), ot = q(w, '.sr-ot');
    var l1 = q(w, '.l1'), l2 = q(w, '.l2'), src = q(w, '.sr-src'), acc = q(w, '.sr-acc'), sh = q(w, '.sr-sh'), glow = q(w, '.sr-glow'), orb = q(w, '.sr-orb i');
    var T = 8;
    return { T: T, hero: 5.6, tick: function(tt){
      var t = tt % T, out = rp(t, 6.9, .6), n = Math.round(Q.length*cl((t - .3)/1.4));
      tx(qe, t > 7.55 ? '' : Q.slice(0, n));
      op(car, (t < 1.8 || t > 7.5) ? ((tt*2.2) % 1 < .55 ? 1 : 0) : 0);
      tf(go, 0, 0, pop(t, 1.9, -.08));
      [al, me, ot].forEach(function(e, i){
        var t0 = 2.1 + i*.17, u = at(t, t0, .85, .7);
        tf(e, 0, 14*(1 - u) - 8*out, 1, 0, Math.min(rp(t, t0, .3), 1 - out)*(i === 2 ? .62 : 1));
      });
      sx(l1, at(t, 2.6, 1.1, .9), 1); sx(l2, at(t, 3.0, 1.0, .9), 1);
      sy(acc, at(t, 3.3, .7, .55));
      op(glow, rp(t, 3.3, .4)*(1 - .5*rp(t, 4.6, .8)));
      sh.style.transform = 'translateX(' + lerp(-120, 420, rp(t, 3.4, 1)).toFixed(1) + 'px) skewX(-18deg)';
      var su = at(t, 3.95, .7, .45);
      tf(src, 0, 4*(1 - su), .7 + .3*su, 0, rp(t, 3.95, .2));
      var pu = (tt % 2.4)/2.4;
      tf(orb, 0, 0, 1 + .16*Math.sin(pu*Math.PI*2), 0, .5 + .4*Math.sin(pu*Math.PI*2));
    } };
  }

  /* --- Соцсети + Карты: карточка компании на Картах --- */
  function map(w, f){
    w.innerHTML = '<div class="mp-pan"><svg class="mp-bg" viewBox="0 0 400 260" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect width="400" height="260" fill="#EEEAE2"/>' +
      '<path d="M30 30 h70 a10 10 0 0 1 10 10 v40 a10 10 0 0 1 -10 10 h-70 a10 10 0 0 1 -10 -10 v-40 a10 10 0 0 1 10 -10z" fill="#D9EBCB"/>' +
      '<path d="M-10 214 C60 196 120 236 210 206 S330 190 410 212" fill="none" stroke="#CFE0F6" stroke-width="22"/>' +
      '<g fill="#E3DDD1"><rect x="132" y="28" width="46" height="34" rx="5"/><rect x="138" y="92" width="38" height="44" rx="5"/><rect x="40" y="118" width="54" height="40" rx="5"/><rect x="196" y="40" width="40" height="30" rx="5"/></g>' +
      '<g fill="none" stroke-linecap="round"><path d="M-10 102 C80 98 150 112 410 96" stroke="#DCD4C6" stroke-width="13"/><path d="M118 -10 C112 80 124 160 116 270" stroke="#DCD4C6" stroke-width="13"/>' +
      '<path d="M-10 102 C80 98 150 112 410 96" stroke="#fff" stroke-width="10"/><path d="M118 -10 C112 80 124 160 116 270" stroke="#fff" stroke-width="10"/>' +
      '<path d="M-10 172 C60 166 140 176 250 160" stroke="#fff" stroke-width="5"/><path d="M188 -10 C184 60 196 120 186 190" stroke="#fff" stroke-width="5"/></g></svg>' +
      '<i class="mp-o" style="left:58px;top:70px"></i><i class="mp-o" style="left:166px;top:150px"></i><i class="mp-o" style="left:176px;top:30px"></i></div>' +
      '<i class="mp-rg"></i><i class="mp-rg"></i><i class="mp-sd"></i><i class="mp-pin"><i></i></i><span class="mp-lb">Ваша компания</span>' +
      '<div class="mp-cd"><b class="mp-nm">Ваша компания</b><span class="mp-st">' + IC.star + IC.star + IC.star + IC.star + IC.star + '</span>' +
      '<div class="mp-tb"><span>Отзывы</span><span>Публикации</span><i class="mp-ti"></i></div>' +
      '<div class="mp-vp"><div class="mp-pg">' +
        '<div class="mp-rv"><div class="mp-rh"><i class="mp-ua"></i><i class="mp-un"></i><span class="mp-us">' + IC.star + IC.star + IC.star + IC.star + IC.star + '</span></div><i class="mp-ln"></i><i class="mp-ln ps-s"></i></div>' +
        '<div class="mp-ty"><i></i><i></i><i></i></div>' +
        '<div class="mp-an"><b>Ответ владельца</b><span>Спасибо за отзыв! Будем рады видеть вас снова.</span></div>' +
      '</div><div class="mp-pg mp-pb"><div class="mp-pu"><i class="mp-pi"><s></s></i><b>Новая публикация</b><i class="mp-ln"></i><i class="mp-ln ps-s"></i></div></div></div></div>';
    var pan = q(w, '.mp-pan'), pin = q(w, '.mp-pin'), sd = q(w, '.mp-sd'), rg = qa(w, '.mp-rg'), lb = q(w, '.mp-lb');
    var st = qa(w, '.mp-st svg'), ti = q(w, '.mp-ti'), tbs = qa(w, '.mp-tb span'), pg = qa(w, '.mp-pg'), ty = q(w, '.mp-ty'), tyd = qa(w, '.mp-ty i'), an = q(w, '.mp-an');
    var pu = q(w, '.mp-pu'), psh = q(w, '.mp-pi s');
    var T = 8;
    return { T: T, hero: 3.4, tick: function(tt){
      var t = tt % T;
      tf(pan, Math.sin(tt*.35)*5 - 6, Math.cos(tt*.28)*3 - 4);
      /* пин дышит, от него расходятся круги */
      var b = Math.sin(tt*2.4)*1.6, hit = pop(t, 2.05, .14);
      tf(pin, 0, b - 2*(hit - 1)*10, hit); tf(sd, 0, 0, 1 - b*.03, 0, .5);
      rg.forEach(function(r, i){ var u = ((tt + i*.9)/1.8) % 1; tf(r, 0, 0, .35 + 1.9*u, 0, (1 - u)*.75); });
      tf(lb, 0, b*.6);
      /* владелец печатает и отвечает на отзыв */
      var tyo = rp(t, .8, .2)*(1 - rp(t, 1.9, .15)), tys = at(t, .8, .5, .55);
      tf(ty, 0, 0, .6 + .4*tys, 0, tyo);
      tyd.forEach(function(d, i){ tf(d, 0, -2.4*Math.max(0, Math.sin(tt*9 - i*.9)), 1, 0, .5 + .5*Math.max(0, Math.sin(tt*9 - i*.9))); });
      var au = at(t, 2.0, .8, .58);
      tf(an, 0, 8*(1 - au), .82 + .18*au, 0, rp(t, 2.0, .22)*(t > 6.2 ? 1 - rp(t, 6.2, .1) : 1));
      st.forEach(function(s, i){ tf(s, 0, 0, pop(t, 3.0 + i*.07, .38)); });
      /* вкладка «Публикации» и обратно */
      var go = at(t, 4.3, 1, .74) - at(t, 6.7, 1, .78);
      tf(pg[0], -154*go, 0, 1, 0, 1 - .6*go); tf(pg[1], 154 - 154*go, 0);
      tf(ti, lerp(0, 48, go), 0); ti.style.width = lerp(40, 60, go).toFixed(1) + 'px';
      cls(tbs[0], 'on', go < .5); cls(tbs[1], 'on', go >= .5);
      var pp = at(t, 4.55, .8, .6);
      tf(pu, 0, 10*(1 - pp), .94 + .06*pp, 0, rp(t, 4.5, .3));
      shine(psh, rp(t, 4.8, .9), 130);
    } };
  }

  /* --- Сайт под ключ: экран собирается, курсор оставляет заявку --- */
  function site(w, f){
    w.innerHTML = '<div class="st-ch"><i></i><i></i><i></i><span class="st-url">' + IC.lock + 'ваш-сайт.рф</span></div>' +
      '<div class="st-pg"><div class="st-nav"><i class="st-lg"></i><i class="st-lt"></i><span class="st-nl"><i></i><i></i><i></i></span><i class="st-nb"></i></div>' +
      '<div class="st-hero"><i class="st-h1"></i><i class="st-h2"></i><i class="st-tx"></i><i class="st-tx ps-s"></i>' +
      '<span class="st-btn"><em class="a">Оставить заявку</em><em class="b">' + IC.chk + 'Заявка отправлена</em></span><i class="st-rg"></i></div>' +
      '<i class="st-img"><b></b><b></b><s></s></i>' +
      '<div class="st-ft"><span><i></i><b></b><b class="ps-s"></b></span><span><i></i><b></b><b class="ps-s"></b></span><span><i></i><b></b><b class="ps-s"></b></span></div></div>';
    f.innerHTML = '<div class="st-toast"><i>' + IC.msg + '</i><b>Новая заявка</b><span>с сайта</span></div>' + CURSOR;
    var parts = [q(w, '.st-nav'), q(w, '.st-h1'), q(w, '.st-h2'), q(w, '.st-tx'), q(w, '.st-tx.ps-s'), q(w, '.st-btn')].concat(qa(w, '.st-ft span'));
    var img = q(w, '.st-img'), ish = q(w, '.st-img s'), btn = q(w, '.st-btn'), ea = q(w, '.st-btn .a'), eb = q(w, '.st-btn .b'), ring = q(w, '.st-rg');
    var toast = q(f, '.st-toast'), cur = q(f, '.ps-cur'), pg = q(w, '.st-pg');
    var T = 8.4, P1 = [372, 236, 300, 230, 150, 190, 82, 137], P2 = [82, 137, 140, 150, 250, 214, 380, 236];
    var DL = [.15, .3, .38, .48, .54, .62, .9, .98, 1.06];
    return { T: T, hero: 4.4, tick: function(tt){
      var t = tt % T, out = rp(t, 7.5, .6);
      parts.forEach(function(e, i){ var u = at(t, DL[i], .8, .68); tf(e, 0, 12*(1 - u), 1, 0, Math.min(rp(t, DL[i], .25), 1 - out)); });
      var iu = at(t, .45, .9, .62);
      tf(img, 0, 6*(1 - iu), .9 + .1*iu, 0, Math.min(rp(t, .45, .3), 1 - out));
      shine(ish, rp(t, 1.0, 1), 130);
      /* курсор подводится к кнопке, нажимает, уходит */
      var c1 = spr((t - 1.7)/1.3, .86), c2 = spr((t - 4.9)/1.2, .9), p = t < 4.9 ? bez(P1, c1) : bez(P2, c2);
      var press = t > 3.05 && t < 3.25 ? .86 : 1;
      tf(cur, p[0], p[1], press, 0, Math.min(rp(t, 1.6, .3), 1 - rp(t, 6.0, .3)));
      var hov = rp(t, 2.8, .25)*(1 - rp(t, 4.9, .3)), bp = t < 3.05 ? 1 : pop(t, 3.05, -.07);
      tf(btn, 0, -2*hov, bp*(1 + .02*hov), 0, Math.min(rp(t, DL[5], .25), 1 - out));
      cls(btn, 'hv', hov > .5); cls(btn, 'ok', t > 3.3 && t < 6.6);
      var sw = rp(t, 3.3, .3) - rp(t, 6.6, .3);
      tf(ea, 0, -8*sw, 1, 0, 1 - sw); tf(eb, 0, 8*(1 - sw), 1, 0, sw);
      var ru = cl((t - 3.1)/.7);
      tf(ring, 0, 0, .5 + 1.6*ru, 0, ru > 0 && ru < 1 ? (1 - ru)*.9 : 0);
      var tu = at(t, 3.6, .8, .58), to = rp(t, 5.6, .35);
      tf(toast, 26*(1 - tu) + 10*to, 0, .92 + .08*tu, 0, Math.min(rp(t, 3.6, .2), 1 - to));
      tf(pg, 0, -18*(at(t, 5.2, 1.1, .8) - at(t, 6.9, .9, .9)));
    } };
  }

  /* --- Маркетинг под ключ: потоки из каналов в KLIQ, оттуда — отчёт и заявки --- */
  var SRC = [[104, 46], [104, 110], [104, 174]];
  var PS = SRC.map(function(s){ return [s[0], s[1], 126, s[1], 128, 110, 140, 110]; });
  var PR = [198, 110, 207, 110, 205, 58, 216, 58], PL = [198, 110, 207, 110, 205, 156, 216, 156];
  var LEADS = [
    { c: 'vk', s: 'из ВКонтакте' }, { c: 'ya', s: 'из поиска Яндекса' }, { c: 'mp', s: 'с Яндекс Карт' }
  ];
  function all(w, f){
    var path = function(p){ return 'M' + p[0] + ' ' + p[1] + ' C' + p.slice(2, 4).join(' ') + ' ' + p.slice(4, 6).join(' ') + ' ' + p.slice(6).join(' '); };
    var lead = '<div class="al-ld"><span class="al-lc"></span><b>Новая заявка</b><span class="al-ls"></span></div>';
    w.innerHTML = '<svg class="al-ln" viewBox="0 0 360 220" aria-hidden="true">' + PS.concat([PR, PL]).map(function(p){ return '<path d="' + path(p) + '"/>'; }).join('') + '</svg>' +
      '<div class="al-src ps-s1">' + CH.vk + '<b>Соцсети</b></div><div class="al-src ps-s2">' + CH.ya + '<b>Яндекс</b></div><div class="al-src ps-s3">' + CH.mp + '<b>Карты</b></div>' +
      '<i class="al-hr"></i><span class="al-hub"><img src="' + MARK + '" alt=""></span><span class="al-cap">стратегия и план</span>' +
      '<div class="al-rp"><div class="al-t">' + IC.cal + '<b>Отчёт за неделю</b></div>' +
      ['Публикации', 'Поиск', 'Карты'].map(function(s){ return '<div class="al-r"><i class="al-ck">' + IC.chk + '</i><span>' + s + '</span><i class="al-bar"><i></i></i></div>'; }).join('') + '</div>' +
      '<div class="al-lp"><div class="al-t"><i class="al-live"></i><b>Входящие заявки</b></div><div class="al-lv">' + lead + lead + lead + lead + '</div></div>' +
      '<i class="al-d"></i><i class="al-d"></i><i class="al-d"></i><i class="al-d"></i><i class="al-d"></i><i class="al-d"></i><i class="al-d ps-o"></i><i class="al-d ps-o"></i>';
    var dots = qa(w, '.al-d'), hub = q(w, '.al-hub'), hr = q(w, '.al-hr'), srcs = qa(w, '.al-src');
    var ck = qa(w, '.al-ck'), bars = qa(w, '.al-bar i'), live = q(w, '.al-live');
    var L = qa(w, '.al-ld').map(function(e){ return { e: e, c: q(e, '.al-lc'), s: q(e, '.al-ls') }; });
    var hv = 0, hx = 0, lastT = 0, prevU = [], lc = null, n = LEADS.length;
    function setLead(o, d){ if(o.e._d !== d){ o.e._d = d; o.c.innerHTML = CH[d.c]; tx(o.s, d.s); } }
    return { T: 6, hero: 2.7, tick: function(tt){
      var dt = Math.max(0, Math.min(.05, tt - lastT)); lastT = tt;
      /* потоки из каналов: две искры на канал; на входе в центр — толчок */
      for(var i = 0; i < 6; i++){
        var s = i % 3, u = ((tt/2.1) + s*.33 + (i > 2 ? .5 : 0)) % 1, p = bez(PS[s], u);
        if(prevU[i] != null && u < prevU[i]) hv += 2.6;
        prevU[i] = u;
        tf(dots[i], p[0], p[1], 1, 0, Math.min(1, u*6, (1 - u)*10));
      }
      var k = 260, c = 15; hv += (-k*hx - c*hv)*dt; hx += hv*dt;
      tf(hub, 0, 0, 1 + Math.max(-.06, Math.min(.16, hx*.06)));
      var hp = (tt % 1.6)/1.6; tf(hr, 0, 0, 1 + .5*hp, 0, (1 - hp)*.5);
      srcs.forEach(function(e, i){ tf(e, 0, Math.sin(tt*1.4 + i*1.2)*1.4); });
      /* отчёт: строки отмечаются по очереди и тихо гаснут к новому циклу */
      var t = tt % 6, fo = rp(t, 5.4, .5);
      ck.forEach(function(e, i){ var t0 = .9 + i*.55; tf(e, 0, 0, t < t0 ? .001 : spr((t - t0)/.6, .42), 0, 1 - fo); });
      bars.forEach(function(e, i){ sx(e, at(t, .3 + i*.55, .9, .9)*(1 - fo)); });
      var ro = bez(PR, ((tt/1.5) % 1));
      tf(dots[6], ro[0], ro[1], 1, 0, Math.min(1, ((tt/1.5) % 1)*8, (1 - (tt/1.5) % 1)*8));
      /* заявки: каждые 3 с — новая сверху, остальные сдвигаются */
      var lcy = Math.floor(tt/3), t3 = tt - lcy*3;
      if(lcy !== lc){ lc = lcy; L.forEach(function(o, j){ setLead(o, LEADS[(((lcy - j + 1) % n) + n) % n]); }); }
      var lu = cl((t3 - 1.1)/.7), lp = bez(PL, lu);
      tf(dots[7], lp[0], lp[1], 1, 0, lu > 0 && lu < 1 ? Math.min(1, lu*8, (1 - lu)*8) : 0);
      var sp = at(t3, 1.75, .9, .68);
      L.forEach(function(o, j){ tf(o.e, 0, (j - 1)*28 + 28*sp, j === 0 ? .9 + .1*sp : 1, 0, j === 0 ? rp(t3, 1.75, .3) : j === 3 ? 1 - rp(t3, 1.75, .4) : 1); });
      op(live, .45 + .55*Math.abs(Math.sin(tt*2.2)));
    } };
  }

  /* ================= МИКРО-СЦЕНЫ (200×120) для карточек «Дуги» ================= */
  function mFeed(w, f){
    var card = '<div class="mf-c"><div class="mf-h"><i></i><b></b><b class="ps-s"></b></div><i class="mf-im"></i><span class="mf-lk">' + IC.heart + '</span><i class="mf-r"></i><i class="mf-r ps-s"></i></div>';
    w.innerHTML = card + card;
    f.innerHTML = '<i class="mf-fl">' + IC.heart + '</i><i class="mf-fl b">' + IC.like + '</i><i class="mf-fl">' + IC.heart + '</i>';
    var C = qa(w, '.mf-c').map(function(e){ return { e: e, im: q(e, '.mf-im'), lk: q(e, '.mf-lk') }; }), fl = qa(f, '.mf-fl'), cy = null, n = POSTS.length;
    var T = 4.6;
    return { T: T, hero: 1.4, tick: function(tt){
      var c = Math.floor(tt/T), t = tt - c*T;
      if(c !== cy){ cy = c; bg(C[1].im, POSTS[((c % n) + n) % n].g); bg(C[0].im, POSTS[(((c + 1) % n) + n) % n].g); cls(C[0].lk, 'on', false); }
      cls(C[1].lk, 'on', t > .62);
      tf(C[1].lk, 0, 0, pop(t, .6, .4));
      fl.forEach(function(e, i){
        var u = cl((t - .66 - i*.2)/1.1), o = u <= 0 || u >= 1 ? 0 : Math.min(1, u*7, (1 - u)*2.4);
        tf(e, (i - 1)*8*u + Math.sin(u*4 + i)*4, -54*(1 - Math.pow(1 - u, 2)), .6 + .45*spr(u*2.4, .45), 0, o);
      });
      var p = at(t, 2.6, 1, .7);
      tf(C[0].e, 0, -112 + 112*p, 1, 0, rp(t, 2.6, .3)); tf(C[1].e, 0, 112*p);
    } };
  }
  function mSerp(w){
    w.innerHTML = '<div class="ms-bar">' + IC.srch + '<i class="ms-q"></i><i class="ms-car"></i></div>' +
      '<div class="ms-r"><i class="ms-f"></i><i class="ms-t"></i><i class="ms-u"></i></div><div class="ms-r"><i class="ms-f"></i><i class="ms-t"></i><i class="ms-u"></i></div>' +
      '<div class="ms-r me"><i class="ms-a"></i><i class="ms-f"></i><i class="ms-t"></i><i class="ms-u"></i><i class="ms-sh"></i></div>';
    var qe = q(w, '.ms-q'), car = q(w, '.ms-car'), R = qa(w, '.ms-r'), acc = q(w, '.ms-a'), sh = q(w, '.ms-sh');
    var T = 5;
    return { T: T, hero: 3.2, tick: function(tt){
      var t = tt % T, out = rp(t, 4.3, .5), ty = cl((t - .15)/.9);
      sx(qe, Math.max(.001, ty*(1 - out)));
      tf(car, 100*ty*(1 - out), 0, 1, 0, (tt*2.2) % 1 < .55 ? 1 : 0);
      /* ваш сайт поднимается на первое место */
      var up = at(t, 1.9, 1, .62);
      R.forEach(function(e, i){
        var y = i === 2 ? lerp(52, 0, up) : i*26 + 26*up, u = at(t, 1.1 + i*.12, .7, .7);
        tf(e, 0, y + 10*(1 - u) - 6*out, i === 2 ? 1 + .04*Math.sin(Math.PI*cl((t - 1.9)/1)) : 1, 0, Math.min(rp(t, 1.1 + i*.12, .25), 1 - out));
      });
      sy(acc, at(t, 2.4, .6, .5));
      sh.style.transform = 'translateX(' + lerp(-60, 260, rp(t, 2.6, .9)).toFixed(1) + 'px) skewX(-18deg)';
    } };
  }
  function mMap(w){
    w.innerHTML = '<svg class="mm-bg" viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><rect width="200" height="120" fill="#EEEAE2"/>' +
      '<rect x="12" y="10" width="44" height="30" rx="6" fill="#D9EBCB"/><path d="M-5 104 C40 92 90 116 205 98" fill="none" stroke="#CFE0F6" stroke-width="12"/>' +
      '<g fill="none" stroke="#fff" stroke-linecap="round"><path d="M-5 54 C60 50 120 60 205 48" stroke-width="7"/><path d="M76 -5 C72 40 80 80 74 125" stroke-width="7"/><path d="M130 -5 C126 30 134 70 128 125" stroke-width="4"/></g></svg>' +
      '<i class="mm-rg"></i><i class="mm-rg"></i><i class="mm-sd"></i><i class="mm-pin"><i></i></i>' +
      '<div class="mm-cd"><i class="mm-n"></i><span class="mm-st">' + IC.star + IC.star + IC.star + IC.star + IC.star + '</span><span class="mm-an"><i></i><i class="ps-s"></i></span></div>';
    var pin = q(w, '.mm-pin'), sd = q(w, '.mm-sd'), rg = qa(w, '.mm-rg'), cd = q(w, '.mm-cd'), st = qa(w, '.mm-st svg'), an = q(w, '.mm-an');
    var T = 5;
    return { T: T, hero: 2.8, tick: function(tt){
      var t = tt % T, out = rp(t, 4.4, .4), d = at(t, .2, .9, .42);
      tf(pin, 0, -46*(1 - d) - 30*out, 1, 0, Math.min(rp(t, .2, .15), 1 - out));
      tf(sd, 0, 0, .3 + .7*d, 0, .5*d*(1 - out));
      rg.forEach(function(r, i){ var u = ((tt + i*.8)/1.6) % 1; tf(r, 0, 0, .3 + 1.8*u, 0, t > .9 ? (1 - u)*.7*(1 - out) : 0); });
      var cu = at(t, .7, .8, .65);
      tf(cd, 14*(1 - cu), 0, 1, 0, Math.min(rp(t, .7, .25), 1 - out));
      st.forEach(function(s, i){ cls(s, 'on', t > 1.3 + i*.12); tf(s, 0, 0, pop(t, 1.3 + i*.12, .5)); });
      var au = at(t, 2.3, .7, .5);
      tf(an, 0, 6*(1 - au), .7 + .3*au, 0, rp(t, 2.3, .2));
    } };
  }
  function mSite(w, f){
    w.innerHTML = '<div class="mt-ch"><i></i><i></i><i></i><span></span></div><div class="mt-pg"><i class="mt-h"></i><i class="mt-h ps-s"></i><i class="mt-t"></i>' +
      '<span class="mt-b"><em class="a"></em><em class="b">' + IC.chk + '</em></span><i class="mt-rg"></i><i class="mt-img"></i><span class="mt-f"><i></i><i></i><i></i></span></div>';
    f.innerHTML = CURSOR;
    var parts = qa(w, '.mt-h, .mt-t, .mt-b, .mt-img, .mt-f'), btn = q(w, '.mt-b'), eb = q(w, '.mt-b .b'), ea = q(w, '.mt-b .a'), rg = q(w, '.mt-rg'), cur = q(f, '.ps-cur');
    var T = 5.4, P1 = [212, 136, 170, 130, 90, 96, 46, 71], P2 = [46, 71, 80, 100, 160, 130, 214, 136];
    return { T: T, hero: 2.9, tick: function(tt){
      var t = tt % T, out = rp(t, 4.7, .5);
      parts.forEach(function(e, i){ var u = at(t, .1 + i*.1, .7, .68); tf(e, 0, 8*(1 - u), 1, 0, Math.min(rp(t, .1 + i*.1, .2), 1 - out)); });
      var p = t < 3.3 ? bez(P1, spr((t - 1.1)/1.1, .86)) : bez(P2, spr((t - 3.3)/1, .9));
      tf(cur, p[0], p[1], t > 2.2 && t < 2.4 ? .84 : 1, 0, Math.min(rp(t, 1, .3), 1 - rp(t, 4, .3)));
      var ok = rp(t, 2.35, .25) - rp(t, 4.6, .2);
      tf(btn, 0, 0, t < 2.2 ? 1 : pop(t, 2.2, -.08), 0, Math.min(rp(t, .4, .2), 1 - out));
      cls(btn, 'ok', ok > .5);
      tf(ea, 0, -6*ok, 1, 0, 1 - ok); tf(eb, 0, 6*(1 - ok), 1, 0, ok);
      var ru = cl((t - 2.25)/.6); tf(rg, 0, 0, .5 + 1.5*ru, 0, ru > 0 && ru < 1 ? (1 - ru)*.9 : 0);
    } };
  }
  var MSRC = [[38, 26], [38, 60], [38, 94]];
  var MPS = MSRC.map(function(s){ return [s[0], s[1], 58, s[1], 62, 60, 80, 60]; }), MPR = [120, 60, 128, 60, 130, 60, 140, 60];
  function mAll(w){
    var path = function(p){ return 'M' + p[0] + ' ' + p[1] + ' C' + p.slice(2, 4).join(' ') + ' ' + p.slice(4, 6).join(' ') + ' ' + p.slice(6).join(' '); };
    w.innerHTML = '<svg class="ma-ln" viewBox="0 0 200 120" aria-hidden="true">' + MPS.concat([MPR]).map(function(p){ return '<path d="' + path(p) + '"/>'; }).join('') + '</svg>' +
      '<span class="ma-s ps-s1">' + CH.vk + '</span><span class="ma-s ps-s2">' + CH.ya + '</span><span class="ma-s ps-s3">' + CH.mp + '</span>' +
      '<i class="ma-hr"></i><span class="ma-hub"><img src="' + MARK + '" alt=""></span>' +
      '<div class="ma-rp"><i class="ma-t"></i>' + [0, 1, 2].map(function(){ return '<span class="ma-r"><i class="ma-ck">' + IC.chk + '</i><i class="ma-l"></i></span>'; }).join('') + '</div>' +
      '<i class="ma-d"></i><i class="ma-d"></i><i class="ma-d"></i><i class="ma-d ps-o"></i>';
    var dots = qa(w, '.ma-d'), hub = q(w, '.ma-hub'), hr = q(w, '.ma-hr'), ck = qa(w, '.ma-ck');
    var hv = 0, hx = 0, lastT = 0, prevU = [];
    return { T: 3.6, hero: 2.2, tick: function(tt){
      var dt = Math.max(0, Math.min(.05, tt - lastT)); lastT = tt;
      for(var i = 0; i < 3; i++){
        var u = ((tt/1.8) + i*.33) % 1, p = bez(MPS[i], u);
        if(prevU[i] != null && u < prevU[i]) hv += 2.4;
        prevU[i] = u;
        tf(dots[i], p[0], p[1], 1, 0, Math.min(1, u*6, (1 - u)*10));
      }
      hv += (-260*hx - 15*hv)*dt; hx += hv*dt;
      tf(hub, 0, 0, 1 + Math.max(-.06, Math.min(.16, hx*.06)));
      var hp = (tt % 1.6)/1.6; tf(hr, 0, 0, 1 + .5*hp, 0, (1 - hp)*.5);
      var ou = (tt/1.2) % 1, o = bez(MPR, ou);
      tf(dots[3], o[0], o[1], 1, 0, Math.min(1, ou*8, (1 - ou)*8));
      var t = tt % 3.6, fo = rp(t, 3.1, .4);
      ck.forEach(function(e, i){ var t0 = .5 + i*.5; tf(e, 0, 0, t < t0 ? .001 : spr((t - t0)/.6, .42), 0, 1 - fo); });
    } };
  }

  var BIG = { feed: feed, serp: serp, map: map, site: site, all: all };
  var MINI = { feed: mFeed, serp: mSerp, map: mMap, site: mSite, all: mAll };

  /* Высокий холст для карточек 4–6: живая сцена в середине, сверху и снизу — продолжение того же экрана. */
  var TALL = {
    feed:
      '<div class="ps-pad">' +
      '<i class="tp-bar"><i class="tp-av"></i><b></b><b class="s"></b></i>' +
      '<i class="tp-card"><i class="tp-av"></i><b></b><b class="s"></b><i class="tp-im"></i></i>' +
      '<i class="tp-card bot"><i class="tp-av"></i><b></b><b class="s"></b><i class="tp-im g"></i><i class="tp-dots"><i></i><i></i><i></i></i></i>' +
      '</div>',
    serp:
      '<div class="ps-pad">' +
      '<i class="tp-ya"><b>Я</b><i></i></i>' +
      '<i class="tp-row"><i></i><b></b><b class="s"></b></i><i class="tp-row r2"><i></i><b></b><b class="s"></b></i>' +
      '<i class="tp-row r3"><i></i><b></b><b class="s"></b></i><i class="tp-row r4"><i></i><b></b><b class="s"></b></i>' +
      '</div>',
    map:
      '<div class="ps-pad tp-map"><i class="tp-road h"></i><i class="tp-road h2"></i><i class="tp-road v"></i><i class="tp-park"></i><i class="tp-park p2"></i>' +
      '<i class="tp-place"><b></b><b class="s"></b><i></i></i></div>',
    site:
      '<div class="ps-pad">' +
      '<i class="tp-bro"><i></i><i></i><i></i><b></b></i>' +
      '<i class="tp-hero"></i><i class="tp-line"></i><i class="tp-line s"></i>' +
      '<i class="tp-block"></i><i class="tp-line b"></i><i class="tp-line b s"></i>' +
      '</div>',
    all:
      '<div class="ps-pad tp-hub"><i class="tp-chip a"></i><i class="tp-chip b"></i><i class="tp-chip c"></i>' +
      '<i class="tp-rep"><b></b><i></i><i></i><i></i></i></div>'
  };

  /* ---------- оболочка сцены: вписывание, наклон за курсором, своё время ---------- */
  window.KPS = {
    make: function(kind, mini, tall){
      var W = mini ? 200 : 360, H = tall ? (typeof tall === 'number' ? tall : 400) : (mini ? 120 : 220);
      var root = el('div', 'ps ps-' + kind + (mini ? ' ps-m' : '') + (tall ? ' ps-tall' : '')), d3 = el('div', 'ps-3d'), win = el('div', 'ps-win'), fl = el('div', 'ps-fl');
      if(tall) d3.insertAdjacentHTML('afterbegin', TALL[kind] || '');
      d3.appendChild(win); d3.appendChild(fl); root.appendChild(d3);
      var sc = (mini ? MINI : BIG)[kind](win, fl);
      var k = 1, t = sc.hero, on = false, cover = false, RX = K.sp(0), RY = K.sp(0), drawn = false;
      function place(){
        var v = 'translate(-50%,-50%) scale(' + k.toFixed(4) + ') perspective(760px) rotateX(' + RX.x.toFixed(2) + 'deg) rotateY(' + RY.x.toFixed(2) + 'deg)';
        if(d3._t !== v){ d3.style.transform = v; d3._t = v; }
      }
      var o = {
        el: root,
        /* cover — сцена заполняет окно целиком (края обрезаются скруглением), иначе вписывается */
        fit: function(mode){
          if(mode === 'cover') cover = true;
          if(mode === 'contain') cover = false;
          var w = root.clientWidth, h = root.clientHeight;
          if(w && h){ k = (cover ? Math.max : Math.min)(w/W, h/H); place(); }
        },
        /* курсор над панелью: px, py от -1 до 1 */
        tilt: function(px, py){ RX.t = -py*5; RY.t = px*7; },
        set: function(v){
          v = !!v && !K.reduce;
          if(v && !on) t = 0;
          if(!v && on) drawn = false;
          on = v;
          if(!v){ RX.t = 0; RY.t = 0; }
        },
        on: function(){ return on; },
        tick: function(dt){
          var mv = false;
          if(on){ t += dt; sc.tick(t); mv = true; drawn = true; }
          else if(!drawn){ sc.tick(sc.hero); drawn = true; }
          K.step(RX, 90, 14, dt); K.step(RY, 90, 14, dt);
          if(Math.abs(RX.x - RX.t) > .01 || Math.abs(RY.x - RY.t) > .01 || Math.abs(RX.v) + Math.abs(RY.v) > .01) mv = true;
          place();
          return mv;
        },
        still: function(){ t = sc.hero; sc.tick(t); drawn = true; }
      };
      if(K.reduce) o.still();
      return o;
    }
  };
})();
