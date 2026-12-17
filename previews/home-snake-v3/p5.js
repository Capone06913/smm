/* Вариант 5: телефон бизнеса. Прокрутка рассказывает историю «пусто → план → заявки»: серый молчащий профиль оживает,
   лента заполняется постами, сверху стопкой приходят системные уведомления о заявках, счётчики перекатываются.
   Телефон наклоняется за мышью на пружинах; по экрану можно нажимать. */
(function(){
  var K = window.KP;
  K.v['5'] = function(el){
    var clamp = K.clamp, ease = K.ease, lerp = K.lerp, rnd = K.rnd, sp = K.sp, step = K.step;
    var right = el.querySelector('.p5-r'), tilt = el.querySelector('.p5-tilt'), scr = el.querySelector('.ph-scr');
    var app = el.querySelector('.app'), tb = el.querySelector('.tb'), glare = el.querySelector('.glare');
    var g1 = el.querySelector('.g1'), g2 = el.querySelector('.g2'), floor = el.querySelector('.p5-floor');
    var steps = el.querySelectorAll('.p5s'), tiles = el.querySelectorAll('.tile'), posts = el.querySelectorAll('.post');
    var vws = el.querySelectorAll('.vw em'), pbox = el.querySelector('.pushes'), tbd = el.querySelector('.tbd');
    var cnt = {};
    el.querySelectorAll('.cnt').forEach(function(c){ var k = c.getAttribute('data-k'); cnt[k] = K.odo(c, k === 'fol' ? 3 : k === 'leads' ? 2 : 1); });

    var pw = 300, ph = 600, em = 12.5;
    var life = sp(0), boost = sp(0), maxP = 0;
    var pa = []; posts.forEach(function(p, i){ pa.push(sp(i > 5 ? 1 : 0)); });
    var VIEWS = [2310, 1240, 860, 640, 520, 980, 34, 21, 17], vShown = [0,0,0,0,0,0,0,0,0], vExtra = [0,0,0,0,0,0,0,0,0];
    var sx = [sp(0), sp(0), sp(0)], son = [sp(1), sp(0), sp(0)];
    var tilt3 = { x: sp(3), y: sp(-6) }, mx = 0, my = 0, over = false;
    var folExtra = 0, folClock = 1.2;

    var LEADS = [
      ['Марина', 'Здравствуйте! Можно записаться на субботу?', 'Акция недели'],
      ['Игорь', 'Увидел пост про акцию — она ещё действует?', 'Акция недели'],
      ['Ольга', 'Подскажите, пожалуйста, стоимость', 'Как мы работаем'],
      ['Дмитрий', 'Можно заказать на завтра?', 'Новая услуга'],
      ['Анна', 'Подруга посоветовала вас, хочу записаться', 'Отзыв клиента'],
      ['Сергей', 'Есть свободное время на этой неделе?', 'До и после']
    ];
    var LT = [.6, .66, .72, .78], RT = .88, li = 0;
    function mkPush(rep){
      var d = document.createElement('div');
      d.className = 'push' + (rep ? ' rep' : '');
      if(rep) d.innerHTML = '<i class="pi"></i><div class="pt"><div class="ph1"><b>Отчёт недели готов</b><s>сейчас</s></div><p>Больше всего заявок — из поста «Акция недели»</p></div>';
      else {
        var m = LEADS[li++ % LEADS.length];
        d.innerHTML = '<i class="pi"></i><div class="pt"><div class="ph1"><b>Заявка · «' + m[2] + '»</b><s>сейчас</s></div><p>' + m[0] + ': ' + m[1] + '</p></div>';
      }
      d.style.opacity = 0;
      pbox.appendChild(d);
      return { el: d, y: sp(0), s: sp(.92), o: sp(0), on: false, rep: rep, at: 0, time: d.querySelector('s') };
    }
    var scripted = LT.map(function(){ return mkPush(false); }), report = mkPush(true), extras = [], seq = 0, exClock = 1.5;
    function turn(q, on){
      if(q.on === on) return;
      q.on = on;
      if(on){ q.at = ++seq; q.y.x = -4.2*em; q.y.v = 0; q.s.x = .9; q.o.x = 0; tilt3.y.v += 22; tilt3.x.v -= 10; }
    }

    function layout(){
      var Wr = right.clientWidth, Hr = right.clientHeight, m = K.mobile();
      ph = Math.min(Hr*(m ? .97 : .94), Wr*(m ? .9 : .86)/.49, 800);
      pw = ph*.49; em = pw/24;
      el.style.setProperty('--pw', pw.toFixed(1) + 'px');
      el.style.setProperty('--ph', ph.toFixed(1) + 'px');
    }

    scr.addEventListener('click', function(e){
      var r = scr.getBoundingClientRect(), k = scr.offsetWidth/r.width;
      var x = (e.clientX - r.left)*k, y = (e.clientY - r.top)*k;
      var pe = Math.max(cur, boost.x);
      if(pe < .45){ boost.t = .62; K.kick(); return; }
      var tile = e.target.closest('.tile');
      if(tile){
        var i = Array.prototype.indexOf.call(tiles, tile);
        if(pa[i].x > .5){
          var h = document.createElement('i'); h.className = 'heart';
          h.style.left = x + 'px'; h.style.top = y + 'px';
          scr.appendChild(h); setTimeout(function(){ h.remove(); }, 1000);
          vExtra[i] += Math.round(rnd(6, 24));
        }
      } else if(pe > .55){ var q = mkPush(false); extras.push(q); turn(q, true); }
      K.kick();
    });
    right.addEventListener('pointermove', function(e){
      if(e.pointerType !== 'mouse') return;
      var r = right.getBoundingClientRect();
      mx = clamp((e.clientX - r.left)/r.width)*2 - 1; my = clamp((e.clientY - r.top)/r.height)*2 - 1;
      over = true; K.kick();
    });
    right.addEventListener('pointerleave', function(){ over = false; });

    var cur = 0, lastL = -1;
    function fmt(n){ n = Math.round(n); return n >= 1000 ? (n/1000).toFixed(1).replace('.', ',') + ' тыс.' : String(n); }

    function frame(p, t, dt){
      var live = !K.reduce, mob = K.mobile();
      cur = p; maxP = Math.max(maxP, p);
      if(maxP > .15 && p < .02){ boost.t = 0; maxP = 0; }
      step(boost, 26, 10, dt);
      var pe = Math.max(p, boost.x);

      /* жизнь профиля */
      life.t = clamp((pe - .18)/.14);
      step(life, 70, 16, dt);
      var L = clamp(life.x);
      if(Math.abs(L - lastL) > .001){
        lastL = L;
        app.style.setProperty('--g', (1 - L).toFixed(3)); tb.style.setProperty('--g', (1 - L).toFixed(3));
        el.style.setProperty('--l', L.toFixed(3));
      }

      /* посты */
      var shownPosts = 3;
      for(var i = 0; i < 6; i++){
        pa[i].t = pe > .3 + (5 - i)*.035 ? 1 : 0;
        step(pa[i], 170, 14, dt);
        var a = pa[i].x, ac = clamp(a);
        if(a > .5) shownPosts++;
        posts[i].style.opacity = clamp(a*1.6).toFixed(3);
        posts[i].style.transform = 'translate3d(0,' + ((1 - a)*1.4*em).toFixed(1) + 'px,0) scale(' + (.55 + .45*a).toFixed(4) + ')';
        if(ac < .02 && vShown[i]){ vShown[i] = 0; vws[i].textContent = '0'; }
      }
      cnt.posts(shownPosts);

      /* просмотры */
      var vOn = pe > .5;
      for(i = 0; i < 9; i++){
        if(vOn && live) vExtra[i] += dt*rnd(.4, 3);
        var tv = vOn ? VIEWS[i] + vExtra[i] : 0;
        vShown[i] += (tv - vShown[i])*Math.min(1, dt*(live ? 2.2 : 99));
        if(Math.abs(tv - vShown[i]) < .5) vShown[i] = tv;
        var tx = fmt(vShown[i]);
        if(vws[i].textContent !== tx) vws[i].textContent = tx;
      }

      /* уведомления */
      for(i = 0; i < 4; i++) turn(scripted[i], pe > LT[i]);
      turn(report, pe > RT);
      if(pe < .86 && extras.length){ extras.forEach(function(q){ q.on = false; }); }
      if(live && pe > .9){
        exClock -= dt;
        if(exClock <= 0){ exClock = rnd(2.2, 3.4); var q = mkPush(false); extras.push(q); turn(q, true); }
      }
      var all = scripted.concat([report], extras).filter(function(q){ return q.on; }).sort(function(a, b){ return b.at - a.at; });
      var leads = 0;
      scripted.concat(extras).forEach(function(q){ if(q.on) leads++; });
      var allP = scripted.concat([report], extras);
      for(i = 0; i < allP.length; i++){
        var q2 = allP[i], k = all.indexOf(q2);
        if(q2.on){
          q2.y.t = k*.8*em; q2.s.t = 1 - k*.055; q2.o.t = k < 3 ? 1 - k*.14 : 0;
        } else { q2.y.t = -4.2*em; q2.s.t = .92; q2.o.t = 0; }
        step(q2.y, 240, 22, dt); step(q2.s, 240, 22, dt); step(q2.o, 200, 26, dt);
        var o = clamp(q2.o.x);
        if(!q2.on && o < .01 && extras.indexOf(q2) >= 0){ q2.el.remove(); extras.splice(extras.indexOf(q2), 1); allP.splice(i, 1); i--; continue; }
        q2.el.style.opacity = o.toFixed(3);
        q2.el.style.zIndex = 10 - Math.max(0, k);
        q2.el.style.transform = 'translate3d(0,' + q2.y.x.toFixed(1) + 'px,0) scale(' + q2.s.x.toFixed(4) + ')';
        if(q2.on){ var lab = k < 1 ? 'сейчас' : k*4 + ' мин'; if(q2.time.textContent !== lab) q2.time.textContent = lab; }
      }
      if(extras.length > 7){ var old = extras.shift(); old.el.remove(); }
      cnt.leads(leads);
      tbd.classList.toggle('on', leads > 0);
      if(live && L > .5){ folClock -= dt; if(folClock <= 0){ folClock = rnd(1.2, 2.4); folExtra++; } }
      if(L < .3) folExtra = 0;
      cnt.fol(214 + folExtra + leads*2);

      /* шаги слева */
      var act = pe < .42 ? 0 : pe < .66 ? 1 : 2, RS = [.42, .64, .9];
      var FL = [clamp(pe/.42), clamp((pe - .42)/.22), clamp((pe - .64)/.26)];
      for(i = 0; i < 3; i++){
        var res = pe > RS[i];
        sx[i].t = res ? 1 : 0;
        son[i].t = mob ? (i === act ? 1 : 0) : (i === act ? 1 : res ? .4 : 0);
        step(sx[i], 120, 20, dt); step(son[i], 120, 22, dt);
        steps[i].style.setProperty('--x', clamp(sx[i].x).toFixed(3));
        steps[i].style.setProperty('--on', clamp(son[i].x).toFixed(3));
        steps[i].style.setProperty('--f', FL[i].toFixed(3));
      }

      /* наклон и глубина */
      var idle = live ? 1 : 0;
      tilt3.y.t = over ? mx*13 : -6 + Math.sin(t*.55)*5*idle;
      tilt3.x.t = over ? -my*9 : 3 + Math.cos(t*.45)*2*idle;
      step(tilt3.x, 80, 10, dt); step(tilt3.y, 80, 10, dt);
      var rx = tilt3.x.x, ry = tilt3.y.x, fy = live ? Math.sin(t*.9)*5 : 0, sc = .96 + .04*L;
      tilt.style.transform = 'translate3d(0,' + fy.toFixed(2) + 'px,0) perspective(1800px) rotateX(' + rx.toFixed(3) + 'deg) rotateY(' + ry.toFixed(3) + 'deg) scale(' + sc.toFixed(4) + ')';
      glare.style.transform = 'translate3d(' + (ry*7 - rx*3).toFixed(1) + 'px,0,0)';
      floor.style.transform = 'translate3d(' + (-ry*1.8).toFixed(1) + 'px,' + (-fy*.4).toFixed(1) + 'px,0) scale(' + (1 + Math.abs(ry)*.01 - fy*.006).toFixed(4) + ',1)';
      floor.style.opacity = (.75 + .25*L).toFixed(3);
      g1.style.transform = 'translate3d(' + (-ry*2.6).toFixed(1) + 'px,' + (rx*2 - (pe - .5)*60).toFixed(1) + 'px,0)';
      g2.style.transform = 'translate3d(' + (ry*4.5).toFixed(1) + 'px,' + (-rx*3 - (pe - .5)*140).toFixed(1) + 'px,0)';
    }
    return { layout: layout, frame: frame, live: true };
  };
})();
