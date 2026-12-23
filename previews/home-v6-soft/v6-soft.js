/* KLIQ v6-soft: витрина полного спектра услуг, Resn hold-интерактив, пружинное меню, SVG-нить по скроллу */
(function(){
  'use strict';

  /* 1. Пружинное меню (Red Collar + 28K) */
  var hdr = document.querySelector('.hdr');
  var ddBtn = document.querySelector('.hdr .dd-b');
  var mega = document.querySelector('.hdr .mega.mk');
  if(hdr && ddBtn && mega){
    ddBtn.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      var open = !hdr.classList.contains('open');
      hdr.classList.toggle('open', open);
      mega.classList.toggle('is-open', open);
      ddBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function(e){
      if(!hdr.contains(e.target)){
        hdr.classList.remove('open');
        mega.classList.remove('is-open');
        ddBtn.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape'){
        hdr.classList.remove('open');
        mega.classList.remove('is-open');
        ddBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* 2. Витрина полного спектра услуг (#showcase) + Resn Hold-интерактив */
  var sc = document.getElementById('showcase');
  if(sc){
    var tabs = [].slice.call(sc.querySelectorAll('.sc-tab'));
    var panels = [].slice.call(sc.querySelectorAll('.sc-panel'));
    var holdBtn = sc.querySelector('.sc-hold');
    var ringFg = sc.querySelector('.sc-hold-ring .r-fg');
    var holdLabel = sc.querySelector('.sc-hold-label');
    var holdSub = sc.querySelector('.sc-hold-sub');
    var isAfter = true; // По умолчанию показываем сильный результат «С KLIQ», чтобы при просмотре сразу было видно движение

    function applyState(after){
      isAfter = after;
      sc.classList.toggle('is-after', after);
      if(holdBtn) holdBtn.classList.toggle('is-after', after);
      if(holdLabel){
        holdLabel.textContent = after ? 'Показано: с KLIQ' : 'Зажмите, чтобы увидеть с KLIQ';
      }
      if(holdSub){
        holdSub.textContent = after ? 'Зажмите или нажмите — сравнить «До»' : 'Или просто нажмите';
      }
      // Обновляем все динамические значения [data-before][data-after]
      var dyn = sc.querySelectorAll('[data-before][data-after]');
      for(var i = 0; i < dyn.length; i++){
        dyn[i].textContent = after ? dyn[i].getAttribute('data-after') : dyn[i].getAttribute('data-before');
      }
      // Порядок в выдаче Яндекса (#7 -> #1)
      var meRow = sc.querySelector('.sc-serp-row.me');
      var serp = sc.querySelector('.sc-serp');
      if(meRow && serp){
        if(after){
          serp.insertBefore(meRow, serp.firstChild);
        } else {
          serp.appendChild(meRow);
        }
      }
      // График PR
      var prLine = sc.querySelector('#v6PrLine');
      if(prLine){
        prLine.setAttribute('d', after
          ? 'M 6 58 C 48 54, 86 44, 130 30 C 174 17, 214 11, 274 6'
          : 'M 6 58 C 52 57, 98 55, 145 56 C 190 55, 232 54, 274 52');
      }
      // Маршрут на карте
      var mapRoute = sc.querySelector('#v6MapRoute');
      if(mapRoute){
        mapRoute.style.opacity = after ? '1' : '0.25';
      }
    }

    tabs.forEach(function(btn){
      btn.addEventListener('click', function(){
        var id = btn.getAttribute('data-sc');
        tabs.forEach(function(b){ b.classList.toggle('on', b === btn); });
        panels.forEach(function(p){ p.classList.toggle('on', p.getAttribute('data-panel') === id); });
      });
    });

    if(holdBtn && ringFg){
      var C = 75.4;
      var holdStart = 0;
      var raf = 0;
      var triggered = false;
      var HOLD_MS = 560;

      function resetRing(){
        cancelAnimationFrame(raf);
        holdStart = 0;
        holdBtn.classList.remove('holding');
        ringFg.style.strokeDashoffset = String(C);
      }

      function tick(now){
        if(!holdStart) return;
        var p = Math.min(1, (now - holdStart) / HOLD_MS);
        ringFg.style.strokeDashoffset = String(C * (1 - p));
        if(p >= 1){
          triggered = true;
          resetRing();
          applyState(!isAfter);
          return;
        }
        raf = requestAnimationFrame(tick);
      }

      holdBtn.addEventListener('pointerdown', function(e){
        if(e.button && e.button !== 0) return;
        triggered = false;
        holdStart = performance.now();
        holdBtn.classList.add('holding');
        raf = requestAnimationFrame(tick);
      });
      holdBtn.addEventListener('pointerup', function(){
        var wasShort = holdStart && (performance.now() - holdStart) < HOLD_MS;
        resetRing();
        if(!triggered && wasShort){
          applyState(!isAfter);
        }
      });
      holdBtn.addEventListener('pointerleave', resetRing);
      holdBtn.addEventListener('pointercancel', resetRing);
      holdBtn.addEventListener('keydown', function(e){
        if(e.key === 'Enter' || e.key === ' '){
          e.preventDefault();
          applyState(!isAfter);
        }
      });
    }

    applyState(true);
  }

  /* 3. Связная SVG-нить с узлами по скроллу (Active Theory + Kovalweb) */
  var spineProg = document.getElementById('v6SpineProg');
  var spineNodes = [].slice.call(document.querySelectorAll('.v6-spine-node'));
  var trackedIds = ['hero-top', 'problems', 'showcase', 'offer', 'lead'];
  if(spineProg){
    var totalLen = 220;
    spineProg.style.strokeDasharray = String(totalLen);
    function updateSpine(){
      var docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var pct = Math.max(0, Math.min(1, window.scrollY / docH));
      spineProg.style.strokeDashoffset = String(totalLen * (1 - pct));
      var activeIdx = Math.min(spineNodes.length - 1, Math.floor(pct * spineNodes.length));
      spineNodes.forEach(function(nd, idx){
        var isOn = idx <= activeIdx;
        nd.classList.toggle('on', isOn);
        nd.setAttribute('r', idx === activeIdx ? '5.5' : '4');
      });
    }
    window.addEventListener('scroll', updateSpine, { passive: true });
    window.addEventListener('resize', updateSpine, { passive: true });
    updateSpine();
  }
})();


/* 4. Мягкий 3D-объём, perspective tilt, блики и интерактивная реакция на курсор (Lusion v3 + Primero + Fantik) */
(function(){
  'use strict';
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var desktop = !!(window.matchMedia && matchMedia('(hover: hover) and (min-width: 1024px)').matches);
  if(reduce || !desktop) return;

  /* 4a. Мягкий 3D-tilt + блик на витрине #showcase */
  var stage = document.querySelector('#showcase .sc-stage');
  if(stage){
    stage.addEventListener('pointermove', function(e){
      var r = stage.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      var ry = (px - 0.5) * 5.5;
      var rx = (0.5 - py) * 4.5;
      stage.style.transform = 'perspective(1400px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      stage.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      stage.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      stage.style.setProperty('--glare-op', '1');
    });
    stage.addEventListener('pointerleave', function(){
      stage.style.transform = 'perspective(1400px) rotateX(0deg) rotateY(0deg)';
      stage.style.setProperty('--glare-op', '0');
    });
  }

  /* 4b. 3D-наклон + блик на карточках #offer */
  var offerCards = [].slice.call(document.querySelectorAll('#offer .kc-c'));
  offerCards.forEach(function(card){
    card.addEventListener('pointermove', function(e){
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--rx', ((0.5 - py) * 6).toFixed(2) + 'deg');
      card.style.setProperty('--ry', ((px - 0.5) * 7).toFixed(2) + 'deg');
      card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    });
    card.addEventListener('pointerleave', function(){
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });

  /* 4c. 3D-параллакс плавающих иконок Hero по курсору */
  var hero = document.querySelector('body.home .hero');
  var floats = [].slice.call(document.querySelectorAll('body.home .hero .float'));
  if(hero && floats.length){
    hero.addEventListener('pointermove', function(e){
      var r = hero.getBoundingClientRect();
      var dx = (e.clientX - r.left) / r.width - 0.5;
      var dy = (e.clientY - r.top) / r.height - 0.5;
      floats.forEach(function(fl, i){
        var depth = (i % 3 + 1) * 9;
        fl.style.transform = 'translate3d(' + (dx * depth).toFixed(1) + 'px,' + (dy * depth).toFixed(1) + 'px,0) rotateY(' + (dx * 10).toFixed(1) + 'deg) rotateX(' + (-dy * 8).toFixed(1) + 'deg)';
      });
    });
    hero.addEventListener('pointerleave', function(){
      floats.forEach(function(fl){ fl.style.transform = ''; });
    });
  }

  /* 4d. Лёгкое мягкое свечение курсора */
  var glow = document.createElement('div');
  glow.className = 'v6-cursor-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.appendChild(glow);
  var gx = -300, gy = -300, tx = -300, ty = -300, visible = false;
  document.addEventListener('pointermove', function(e){
    tx = e.clientX - 120;
    ty = e.clientY - 120;
    if(!visible){ visible = true; glow.style.opacity = '1'; }
  }, { passive: true });
  document.addEventListener('pointerleave', function(){
    visible = false;
    glow.style.opacity = '0';
  });
  function animGlow(){
    gx += (tx - gx) * 0.14;
    gy += (ty - gy) * 0.14;
    glow.style.transform = 'translate3d(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px,0)';
    requestAnimationFrame(animGlow);
  }
  requestAnimationFrame(animGlow);
})();
