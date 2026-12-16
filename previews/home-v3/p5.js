/* Вариант 5: телефон с аккаунтом бизнеса. Прокрутка: курсор KLIQ тапает по вкладкам, экраны оживают,
   боли слева переворачиваются в решения. Телефон наклоняется за мышью, по нему можно тапать самому. */
(function(){
  var K = window.KP;
  K.v['5'] = function(el){
    var clamp = K.clamp, ease = K.ease, lerp = K.lerp, rnd = K.rnd;
    var rows = el.querySelectorAll('.p5-row'), rin = el.querySelectorAll('.p5-row .flip-in');
    var right = el.querySelector('.p5-r'), tilt = el.querySelector('.p5-tilt'), phone = el.querySelector('.phone');
    var scr = el.querySelector('.ph-scr'), view = el.querySelector('.ph-view'), track = el.querySelector('.ph-track');
    var screens = el.querySelectorAll('.scr'), tabs = el.querySelectorAll('.ph-tabs button'), bdg = el.querySelector('.bdg');
    var banner = el.querySelector('.ph-banner'), cur = el.querySelector('.kcur'), ring = el.querySelector('.kring');
    var bubBox = el.querySelector('.p5-bub'), prof = el.querySelector('.ph-prof');
    var posts = el.querySelectorAll('.post'), views = el.querySelectorAll('[data-views]'), fol = el.querySelector('[data-fol]');
    var nlist = el.querySelector('.ntf-list');
    var sh = document.createElement('i'); sh.className = 'ph-sh'; right.insertBefore(sh, tilt);

    var pw = 300, ph = 600, T = [], C = [], start = {x:0, y:0}, out = {x:0, y:0};
    var manual = -1, manualSeg = -1, manT = [0,0,0], manV = [0,0,0], alive = [0,0,0], screen = 0, shown = -1;
    var VIEWS = [1240, 860, 2310], vShown = [0,0,0], vExtra = [0,0,0], folN = 214, folShown = 214;
    var burst = 0, ntfClock = 0, banClock = 2, bubClock = 0, folClock = 1, badge = 0, wasAlive1 = false;
    var hover = false, mx = 0, my = 0, rx = 0, ry = 0;
    var POSTS = ['Акция недели', 'Как мы работаем', 'Отзыв клиента'];

    var bubs = [];
    for(var b = 0; b < 8; b++){
      var d = document.createElement('span'); d.className = 'bub'; bubBox.appendChild(d);
      bubs.push({ el: d, t: 1, life: 1 });
    }
    var BUB = [['Новая заявка', 'or'], ['+1 подписчик', ''], ['♥', 'hrt'], ['Новая заявка', 'or'], ['Сохранили пост', ''], ['♥', 'hrt']];

    function rel(node){
      var x = 0, y = 0;
      while(node && node !== phone){ x += node.offsetLeft; y += node.offsetTop; node = node.offsetParent; }
      return { x: x, y: y };
    }
    function layout(){
      var Wr = right.clientWidth, Hr = right.clientHeight, m = K.mobile();
      ph = Math.min(Hr*(m ? .93 : .97), (Wr*(m ? .86 : .9))/.49, 780);
      pw = ph*.49;
      el.style.setProperty('--pw', pw.toFixed(1) + 'px');
      el.style.setProperty('--ph', ph.toFixed(1) + 'px');
      T = []; C = [];
      for(var i = 0; i < tabs.length; i++){
        var o = rel(tabs[i]);
        T.push({ x: o.x + tabs[i].offsetWidth/2, y: o.y + tabs[i].offsetHeight*.45 });
      }
      var vo = rel(view), vh = view.offsetHeight;
      C = [{ x: pw*.5, y: vo.y + vh*.24 }, { x: pw*.5, y: vo.y + vh*.62 }, { x: pw*.55, y: vo.y + vh*.42 }];
      start = m ? { x: pw*.92, y: ph*1.02 } : { x: pw*1.32, y: ph*.88 };
      out = m ? { x: pw*.96, y: ph*.7 } : { x: pw*1.22, y: ph*.55 };
      shown = -1;
    }
    function arc(a, b, t){
      var mx2 = (a.x + b.x)/2 + 30, my2 = Math.min(a.y, b.y) - 60, u = 1 - t;
      return { x: u*u*a.x + 2*u*t*mx2 + t*t*b.x, y: u*u*a.y + 2*u*t*my2 + t*t*b.y };
    }
    function fmt(n){ return Math.round(n).toLocaleString('ru-RU'); }

    function heart(x, y){
      var h = document.createElement('i'); h.className = 'tap-h';
      h.style.left = x + 'px'; h.style.top = y + 'px';
      scr.appendChild(h);
      setTimeout(function(){ h.remove(); }, 900);
    }
    function addLead(){
      var n = document.createElement('div'); n.className = 'ni lead';
      n.innerHTML = '<i></i><span><b>Новая заявка</b>из поста «' + POSTS[Math.floor(Math.random()*3)] + '»</span><s>сейчас</s>';
      nlist.insertBefore(n, nlist.firstChild);
      var leads = nlist.querySelectorAll('.lead');
      if(leads.length > 5) leads[leads.length - 1].remove();
      badge = Math.min(99, badge + 1); bdg.textContent = badge; bdg.classList.add('on');
      bdg.classList.remove('pop'); void bdg.offsetWidth; bdg.classList.add('pop');
    }
    function clearLeads(){
      nlist.querySelectorAll('.lead').forEach(function(n){ n.remove(); });
      badge = 0; bdg.textContent = '0'; bdg.classList.remove('on');
    }

    tabs.forEach(function(t, i){
      t.addEventListener('click', function(e){
        e.stopPropagation();
        manual = i; manualSeg = seg; K.kick();
      });
    });
    view.addEventListener('click', function(e){
      var r = scr.getBoundingClientRect(), sx = scr.offsetWidth/r.width;
      var x = (e.clientX - r.left)*sx, y = (e.clientY - r.top)*sx;
      if(alive[screen] < .5){ manT[screen] = 1; }
      if(screen === 0){
        var post = e.target.closest('.post');
        heart(x, y);
        if(post){ var k = Array.prototype.indexOf.call(posts, post); vExtra[k] += Math.round(rnd(3, 14)); }
      } else if(screen === 1 && alive[1] >= .5){ addLead(); }
      else if(screen === 2){ screens[2].classList.remove('jig'); void screens[2].offsetWidth; screens[2].classList.add('jig'); }
      K.kick();
    });
    right.addEventListener('pointermove', function(e){
      if(e.pointerType !== 'mouse') return;
      var r = right.getBoundingClientRect();
      mx = Math.max(-1, Math.min(1, ((e.clientX - r.left)/r.width - .5)*2));
      my = Math.max(-1, Math.min(1, ((e.clientY - r.top)/r.height - .5)*2));
      hover = true; K.kick();
    });
    right.addEventListener('pointerleave', function(){ hover = false; });

    var seg = 0;
    function frame(p, t, dt){
      if(!T.length) return;
      var live = !K.reduce;
      var pp = clamp(p/.9);
      seg = Math.min(2, Math.floor(pp*3));
      var s = [0,0,0], scrollScreen = 0;
      for(var i = 0; i < 3; i++){ s[i] = clamp(pp*3 - i); if(s[i] >= .22) scrollScreen = i; }
      if(manual >= 0 && manualSeg === seg) screen = manual; else { manual = -1; screen = scrollScreen; }
      if(screen !== shown){
        shown = screen;
        track.style.transform = 'translateX(' + (-screen*100/3).toFixed(4) + '%)';
        tabs.forEach(function(tb, k){ tb.classList.toggle('on', k === screen); });
        rows.forEach(function(r, k){ r.classList.toggle('cur', k === screen); });
      }

      for(i = 0; i < 3; i++){
        manV[i] += (manT[i] - manV[i])*Math.min(1, dt*(live ? 3.5 : 99));
        var sa = ease(clamp((s[i] - .5)/.32));
        var a = Math.max(sa, manV[i]);
        if(Math.abs(a - alive[i]) > .0005 || !live){
          alive[i] = a;
          screens[i].style.setProperty('--a', a.toFixed(3));
          screens[i].classList.toggle('alive', a > .5);
          var fl = ease(clamp((a - .15)/.6));
          rin[i].style.transform = 'translateZ(' + (Math.sin(Math.PI*fl)*60).toFixed(1) + 'px) rotateX(' + (fl > 0 ? 180*K.back(fl) : 0).toFixed(2) + 'deg)';
        }
      }
      prof.style.setProperty('--x', alive[0].toFixed(3));
      prof.classList.toggle('alive', alive[0] > .5);
      var anyA = (alive[0] + alive[1] + alive[2])/3;

      /* курсор */
      var c, sc = 1, rq = -1, rp = null;
      var sg = s[seg], from = seg ? C[seg - 1] : start;
      if(sg < .16) c = arc(from, T[seg], ease(sg/.16));
      else if(sg < .28){ c = T[seg]; var k1 = Math.sin(Math.PI*clamp((sg - .16)/.12)); sc = 1 - .24*k1; }
      else if(sg < .42) c = arc(T[seg], C[seg], ease((sg - .28)/.14));
      else { c = C[seg]; var k2 = Math.sin(Math.PI*clamp((sg - .44)/.12)); sc = 1 - .24*k2; }
      if(sg >= .2 && sg < .5){ rq = (sg - .2)/.3; rp = T[seg]; }
      if(sg >= .48 && sg < .8){ rq = (sg - .48)/.32; rp = C[seg]; }
      var e = clamp((p - .9)/.08);
      if(e > 0) c = arc(C[2], out, ease(e));
      var cw = cur.offsetWidth || 44;
      cur.style.transform = 'translate(' + (c.x - cw*.05).toFixed(1) + 'px,' + (c.y - cw*.05).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
      cur.style.opacity = (1 - e*.85).toFixed(3);
      if(rp){
        ring.style.opacity = (1 - rq).toFixed(3);
        ring.style.transform = 'translate(' + rp.x.toFixed(1) + 'px,' + rp.y.toFixed(1) + 'px) scale(' + (.3 + K.out(rq)*1.5).toFixed(3) + ')';
      } else ring.style.opacity = 0;

      /* живые счётчики */
      for(i = 0; i < 3; i++){
        if(alive[0] > .5 && live) vExtra[i] += dt*rnd(.5, 4);
        var tv = alive[0] > .5 ? VIEWS[i] + vExtra[i] : 0;
        vShown[i] += (tv - vShown[i])*Math.min(1, dt*(live ? 2.6 : 99));
        if(Math.abs(tv - vShown[i]) < .5) vShown[i] = tv;
        var txt = fmt(vShown[i]);
        if(views[i].textContent !== txt) views[i].textContent = txt;
      }
      if(anyA > .3 && live){ folClock -= dt; if(folClock <= 0){ folClock = rnd(.6, 1.5); folN++; } }
      folShown += (folN - folShown)*Math.min(1, dt*4);
      var ft = fmt(folShown);
      if(fol.textContent !== ft) fol.textContent = ft;

      /* заявки */
      var a1 = alive[1] > .5;
      if(a1 && !wasAlive1){ addLead(); ntfClock = .3; burst = 2; }
      if(!a1 && wasAlive1) clearLeads();
      wasAlive1 = a1;
      if(a1 && live){
        ntfClock -= dt; if(ntfClock <= 0){ ntfClock = burst > 0 ? .3 : rnd(1.1, 1.9); burst--; addLead(); }
        banClock -= dt;
        if(banClock <= 0){
          banClock = rnd(2.8, 4);
          if(screen !== 1){ banner.classList.remove('show'); void banner.offsetWidth; banner.classList.add('show'); }
        }
      }

      /* пузыри вокруг телефона */
      var Wr = right.clientWidth, Hr = right.clientHeight;
      if(anyA > .45 && live){
        bubClock -= dt;
        if(bubClock <= 0){
          bubClock = rnd(.35, .7);
          for(var q = 0; q < bubs.length; q++) if(bubs[q].t >= bubs[q].life){
            var bb = bubs[q], side = Math.random() < .5 ? -1 : 1, kind = BUB[Math.floor(Math.random()*BUB.length)];
            bb.t = 0; bb.life = rnd(2, 2.8);
            bb.x = Wr/2 + side*(pw/2 + rnd(-10, 26)); bb.y = Hr/2 + rnd(-ph*.3, ph*.35);
            bb.vx = side*rnd(30, 80); bb.vy = -rnd(50, 110); bb.r = rnd(-8, 8);
            bb.el.textContent = kind[0]; bb.el.className = 'bub ' + kind[1] + (side < 0 ? ' l' : '');
            break;
          }
        }
      }
      for(q = 0; q < bubs.length; q++){
        var u = bubs[q];
        if(u.t >= u.life){ if(u.el.style.opacity !== '0') u.el.style.opacity = 0; continue; }
        u.t += dt;
        var k3 = u.t/u.life;
        var pop = k3 < .12 ? K.back(k3/.12) : 1;
        u.el.style.opacity = (k3 < .1 ? k3*10 : k3 > .75 ? (1 - k3)/.25 : 1).toFixed(3);
        u.el.style.transform = 'translate3d(' + (u.x + u.vx*u.t).toFixed(1) + 'px,' + (u.y + u.vy*u.t).toFixed(1) + 'px,0) translate(-50%,-50%) rotate(' + u.r.toFixed(1) + 'deg) scale(' + (pop*.9 + .1).toFixed(3) + ')';
      }

      /* наклон */
      var tx2 = hover ? mx*16 : Math.sin(t*.6)*7, ty2 = hover ? -my*10 : Math.cos(t*.45)*3;
      if(!live){ tx2 = -8; ty2 = 2; }
      var kk = Math.min(1, dt*5); ry += (tx2 - ry)*kk; rx += (ty2 - rx)*kk;
      var fy = live ? Math.sin(t*1.1)*6 : 0;
      tilt.style.transform = 'translateY(' + fy.toFixed(1) + 'px) perspective(1600px) rotateY(' + ry.toFixed(2) + 'deg) rotateX(' + rx.toFixed(2) + 'deg)';
      sh.style.transform = 'translate(' + (10 - ry*.9).toFixed(1) + 'px,' + (14 + fy + rx*.9).toFixed(1) + 'px)';
    }
    return { layout: layout, frame: frame, live: true };
  };
})();
