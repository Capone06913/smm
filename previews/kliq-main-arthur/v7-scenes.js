/* KLIQ V7 · 3-Act 3D Showreel Choreography for all 7 Services */
(function(){
  'use strict';
  var W = 600, H = 400;
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  var TEMPLATES = {
    '1': function(){
      return '<div class="v7-glow v7-s1-glow"></div>'
        + '<div class="v7-surf v7-s1-win">'
        + '  <div class="v7-s1-top"><div class="v7-s1-dots"><i></i><i></i><i></i></div>'
        + '    <div class="v7-s1-bar"><span class="v7-s1-ya">Я</span><span class="v7-s1-q"><span data-s1-q>ремонт квартир под ключ</span><i class="v7-s1-car"></i></span><span class="v7-s1-btn" data-s1-btn>Найти</span></div></div>'
        + '  <div class="v7-s1-list">'
        + '    <div class="v7-s1-row" data-s1-r="0"><div class="v7-s1-fav">М24</div><div class="v7-s1-meta"><div class="v7-s1-url">masterskaya24.ru</div><div class="v7-s1-ttl">Мастерская 24 · ремонт квартир</div><div class="v7-s1-stars"><b>★★★★★</b> 4,6 · 214 отзывов</div></div><span class="v7-s1-rk">#2</span></div>'
        + '    <div class="v7-s1-row" data-s1-r="1"><div class="v7-s1-fav">РО</div><div class="v7-s1-meta"><div class="v7-s1-url">remont-otdelka.ru</div><div class="v7-s1-ttl">Ремонт и отделка в вашем районе</div><div class="v7-s1-stars"><b>★★★★☆</b> 4,4 · 98 отзывов</div></div><span class="v7-s1-rk">#3</span></div>'
        + '    <div class="v7-s1-row is-me" data-s1-r="2"><div class="v7-s1-fav">ВК</div><div class="v7-s1-meta"><div class="v7-s1-url">vasha-kompaniya.ru</div><div class="v7-s1-ttl">Ваша компания · расчёт за 15 мин</div><div class="v7-s1-stars"><b>★★★★★</b> 5,0 · 142 отзыва</div></div><span class="v7-s1-rk">ТОП-1</span></div>'
        + '  </div>'
        + '</div>'
        + '<div class="v7-ripple" data-s1-rip style="left:210px;top:52px"></div>'
        + '<svg class="v7-cursor" data-s1-cur viewBox="0 0 24 24" style="left:0;top:0"><path d="M4 3 L4 19 L8.5 14.8 L11.8 21 L14.6 19.6 L11.4 13.4 L17.6 13.1 Z" fill="#141413" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'
        + '<div class="v7-glass v7-s1-stat" data-s1-stat>'
        + '  <div class="v7-s1-sv">+184%</div><div class="v7-s1-sl">переходов · 38 заявок/мес</div>'
        + '  <svg class="v7-s1-svg" viewBox="0 0 196 46"><defs><linearGradient id="v7g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF4D00" stop-opacity=".28"/><stop offset="100%" stop-color="#FF4D00" stop-opacity="0"/></linearGradient></defs>'
        + '    <path d="M2 42 C42 39, 72 30, 108 22 C142 15, 168 8, 192 4 L192 46 L2 46 Z" fill="url(#v7g1)"/>'
        + '    <path class="v7-s1-path" d="M2 42 C42 39, 72 30, 108 22 C142 15, 168 8, 192 4"/>'
        + '    <circle class="v7-s1-dot" cx="192" cy="4" r="4.5" fill="#FF4D00" stroke="#fff" stroke-width="2"/></svg></div>';
    },
    '4': function(){
      return '<div class="v7-s2-wrap" data-s2-wrap>'
        + '<img class="v7-s2-bg" src="assets/v7-3d-map.webp" alt="">'
        + '<div class="v7-s2-vign"></div>'
        + '<svg class="v7-s2-svg" viewBox="0 0 572 372" preserveAspectRatio="none">'
        + '  <path class="v7-s2-route-glow" data-s2-rg d="M98 278 L192 222 L276 258 L374 148"/>'
        + '  <path class="v7-s2-route" data-s2-r d="M98 278 L192 222 L276 258 L374 148"/>'
        + '  <circle cx="98" cy="278" r="7" fill="#1D4ED8" stroke="#fff" stroke-width="3"/>'
        + '  <circle class="v7-s2-car" data-s2-car cx="98" cy="278" r="7.5"/>'
        + '</svg>'
        + '<div class="v7-s2-pin" data-s2-pin><span class="v7-s2-shadow"></span><span class="v7-s2-radar"></span><span class="v7-s2-radar r2"></span><div class="v7-s2-pin-body"><i></i></div></div>'
        + '<div class="v7-glass v7-s2-toast" data-s2-toast><i></i><span>+1 новый маршрут прямо сейчас</span></div>'
        + '<div class="v7-glass v7-s2-card" data-s2-card><div class="v7-s2-av">ВК</div>'
        + '  <div class="v7-s2-info"><div class="v7-s2-name">Ваша компания</div><div class="v7-s2-sub"><b>★★★★★</b> 5,0 (142) · <em>Открыто</em> · 4 мин</div></div>'
        + '  <div class="v7-s2-go">Маршрут →</div></div></div>';
    },
    '7': function(){
      return '<div class="v7-surf v7-s3-left">'
        + '  <div class="v7-s3-brand"><div class="v7-s3-bl"><span class="v7-av-logo"><i></i><i></i><i></i><i></i></span><span>Авито</span></div><span class="v7-s3-x3">×3 просмотров</span></div>'
        + '  <div class="v7-s3-photo"><img src="assets/v7-3d-avito-cover.webp" alt=""><span class="v7-s3-topb">● В топе выдачи</span></div>'
        + '  <div class="v7-s3-ttl">Ремонт и дизайн квартир под ключ</div>'
        + '  <div class="v7-s3-price">от 18 900 ₽</div>'
        + '  <div class="v7-s3-ver">✓ Документы проверены</div>'
        + '  <div class="v7-s3-views"><span>Просмотры за неделю</span><b data-s3-v>↑ 1 420</b></div></div>'
        + '<div class="v7-surf v7-s3-chat">'
        + '  <div class="v7-s3-chd"><div class="v7-s3-cav">АН</div><div><b>Анна · клиент</b><em>● онлайн</em></div></div>'
        + '  <div class="v7-s3-msgs">'
        + '    <div class="v7-typ" data-s3-typ><i></i><i></i><i></i></div>'
        + '    <div class="v7-msg v7-msg-in" data-s3-m1>Добрый день! Можно записаться на замер на завтра?</div>'
        + '    <div class="v7-msg v7-msg-out" data-s3-m2>Здравствуйте! Да, свободно в 14:00. Закрепить за вами?</div>'
        + '    <div class="v7-msg v7-msg-in" data-s3-m3>Отлично, жду завтра в 14:00!</div>'
        + '  </div>'
        + '  <div class="v7-s3-ok" data-s3-ok><span>✓ Запись подтверждена</span><span>Завтра 14:00</span></div></div>';
    },
    '5': function(){
      return '<div class="v7-s4-bk v7-s4-bk1"><div class="v7-s4-pl"><i style="background:#0077FF">VK</i> ВКонтакте</div></div>'
        + '<div class="v7-s4-bk v7-s4-bk2"><div class="v7-s4-pl"><i style="background:#141413">Д</i> Яндекс Дзен</div></div>'
        + '<div class="v7-surf v7-s4-card">'
        + '  <div class="v7-s4-hd"><div class="v7-s4-av">ВК</div><div><b>Ваш бренд</b><span>Опубликовано · 2 мин назад</span></div>'
        + '    <div class="v7-s4-ch"><i style="background:#0077FF">VK</i><i style="background:#0088CC">TG</i><i style="background:#141413">Дзен</i></div></div>'
        + '  <div class="v7-s4-vis"><img src="assets/v7-3d-social-visual.webp" alt=""><div class="v7-s4-cap">Как сильная упаковка увеличивает заявки без роста бюджета</div></div>'
        + '  <div class="v7-s4-bar">'
        + '    <span class="v7-s4-lk">♥ <em style="font-style:normal" data-s4-lk>384</em><span class="v7-s4-pt" data-s4-pt>♥</span></span>'
        + '    <span>🔥 <em style="font-style:normal" data-s4-fr>92</em></span>'
        + '    <span>↗ <em style="font-style:normal" data-s4-sh>74</em></span>'
        + '    <span style="margin-left:auto;color:#7C8089">👁 <em style="font-style:normal" data-s4-vw>9 420</em></span>'
        + '  </div></div>'
        + '<div class="v7-glass v7-s4-dm" data-s4-dm><div class="v7-s4-dm-ic">TG</div><div><b>Новое сообщение</b><span>Хочу заказать у вас разбор проекта…</span></div></div>';
    },
    '6': function(){
      return '<div class="v7-s5-bk v7-s5-bk1" data-s5-b1><div class="v7-s5-bkhd"><span>VC.RU · КОЛОНКА</span><em>Опубликовано</em></div></div>'
        + '<div class="v7-s5-bk v7-s5-bk2" data-s5-b2><div class="v7-s5-bkhd"><span>РБК · КОММЕНТАРИЙ</span><em>Опубликовано</em></div></div>'
        + '<div class="v7-surf v7-s5-main">'
        + '  <div class="v7-s5-mast"><b>ДЕЛОВОЕ ИЗДАНИЕ · БИЗНЕС</b><span>СЕГОДНЯ</span></div>'
        + '  <div class="v7-s5-h">Как выстроить стабильный поток клиентов без переплат за рекламу</div>'
        + '  <div class="v7-s5-quote"><b>Мнение эксперта</b><p>«<span class="v7-hl" data-s5-hl>Публикации в деловых СМИ повышают доверие к бренду ещё до первого звонка</span> и напрямую ускоряют сделку».</p></div>'
        + '  <div class="v7-s5-ft"><span>Прочтений: <b data-s5-rd>14 820</b></span><span class="v7-s5-badge">✓ Опубликовано в СМИ</span></div></div>';
    },
    '2': function(){
      return '<div class="v7-surf v7-s6-br">'
        + '  <div class="v7-s6-bar"><i></i><i></i><i></i><span class="v7-s6-url">ваш-бренд.рф</span></div>'
        + '  <div class="v7-s6-vp"><div class="v7-s6-page" data-s6-pg>'
        + '    <div class="v7-s6-hero"><b>Бренд, которому доверяют с первого экрана</b><p>Чистая архитектура, сильные смыслы и понятный шаг к заявке.</p><span class="v7-s6-cta">Оставить заявку</span></div>'
        + '    <div class="v7-s6-grid"><div class="v7-s6-box"><b>Портфолио</b><span>Живые кейсы</span></div><div class="v7-s6-box"><b>Отзывы 5,0 ★</b><span>Реальные клиенты</span></div></div>'
        + '    <div class="v7-s6-hero" style="background:#141413;color:#fff"><b style="color:#fff">Готовы к запуску?</b><p style="color:rgba(255,255,255,.72)">Подготовим прототип и фирменный стиль под ключ.</p><span class="v7-s6-cta">Обсудить проект</span></div>'
        + '  </div></div></div>'
        + '<div class="v7-glass v7-s6-mock"><img src="assets/v7-3d-brandbook.webp" alt=""></div>'
        + '<div class="v7-glass v7-s6-typo"><b>Aa</b><span>Montserrat · Inter</span></div>'
        + '<div class="v7-glass v7-s6-pal"><b>Палитра бренда</b><div class="v7-s6-sw"><i style="background:#141413"></i><i style="background:#FF4D00"></i><i style="background:#F6F2EC"></i><i style="background:#1D4ED8"></i></div></div>';
    },
    '3': function(){
      return '<div class="v7-glow v7-s7-glow"></div>'
        + '<div class="v7-s7-ch">'
        + '  <div class="v7-s7-item" data-s7-c="0"><span class="v7-s7-ic" style="background:#FC3F1D;color:#fff">Я</span><div><b>Яндекс Поиск</b><span>Топ выдачи</span></div></div>'
        + '  <div class="v7-s7-item" data-s7-c="1"><span class="v7-s7-ic" style="background:rgba(255,91,2,.25);color:#FF7A2F">●</span><div><b>Яндекс Карты</b><span>Рейтинг 5,0 ★</span></div></div>'
        + '  <div class="v7-s7-item" data-s7-c="2"><span class="v7-s7-ic" style="background:#fff"><span class="v7-av-logo" style="transform:scale(.75)"><i></i><i></i><i></i><i></i></span></span><div><b>Авито</b><span>Диалоги в чате</span></div></div>'
        + '  <div class="v7-s7-item" data-s7-c="3"><span class="v7-s7-ic" style="background:#0077FF;color:#fff">VK</span><div><b>Соцсети</b><span>VK · TG · Дзен</span></div></div>'
        + '  <div class="v7-s7-item" data-s7-c="4"><span class="v7-s7-ic" style="background:#fff;color:#141413;font-size:8.5px">СМИ</span><div><b>PR в СМИ</b><span>Рост доверия</span></div></div>'
        + '</div>'
        + '<svg class="v7-s7-flows" viewBox="0 0 92 356">'
        + '  <path class="v7-s7-wire" d="M0 30 C48 30, 48 178, 92 178"/>'
        + '  <path class="v7-s7-wire" d="M0 104 C48 104, 48 178, 92 178"/>'
        + '  <path class="v7-s7-wire" d="M0 178 L92 178"/>'
        + '  <path class="v7-s7-wire" d="M0 252 C48 252, 48 178, 92 178"/>'
        + '  <path class="v7-s7-wire" d="M0 326 C48 326, 48 178, 92 178"/>'
        + '  <path class="v7-s7-pulse" d="M0 30 C48 30, 48 178, 92 178"/>'
        + '  <path class="v7-s7-pulse" style="animation-delay:.4s" d="M0 104 C48 104, 48 178, 92 178"/>'
        + '  <path class="v7-s7-pulse" style="animation-delay:.8s" d="M0 178 L92 178"/>'
        + '  <path class="v7-s7-pulse" style="animation-delay:1.2s" d="M0 252 C48 252, 48 178, 92 178"/>'
        + '  <path class="v7-s7-pulse" style="animation-delay:1.6s" d="M0 326 C48 326, 48 178, 92 178"/>'
        + '</svg>'
        + '<div class="v7-s7-hub">'
        + '  <div class="v7-s7-top"><div class="v7-s7-num"><span data-s7-n>54</span><em>заявок / нед</em></div><span class="v7-s7-up">+38%</span></div>'
        + '  <svg class="v7-s7-chart" viewBox="0 0 256 80"><defs><linearGradient id="v7g7" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF5B02" stop-opacity=".35"/><stop offset="100%" stop-color="#FF5B02" stop-opacity="0"/></linearGradient></defs>'
        + '    <path d="M2 68 C48 62, 78 50, 122 42 C164 34, 202 18, 252 8 L252 78 L2 78 Z" fill="url(#v7g7)"/>'
        + '    <path d="M2 68 C48 62, 78 50, 122 42 C164 34, 202 18, 252 8" fill="none" stroke="#FF6A1A" stroke-width="3" stroke-linecap="round"/>'
        + '    <circle cx="252" cy="8" r="5" fill="#FF6A1A" stroke="#fff" stroke-width="2.2"/></svg>'
        + '  <div class="v7-s7-feed">'
        + '    <div class="v7-s7-ev is-new" data-s7-ev="0"><b>Поиск · Заявка на расчёт</b><span>10:14</span></div>'
        + '    <div class="v7-s7-ev" data-s7-ev="1"><b>Авито · Запись на завтра</b><span>10:08</span></div>'
        + '    <div class="v7-s7-ev" data-s7-ev="2"><b>Карты · Построен маршрут</b><span>09:52</span></div>'
        + '  </div></div>';
    }
  };

  function animateScene(root, id){
    if(id === '3') root.classList.add('is-dark');

    // Scene 1: 3-Act Yandex Search showreel (cursor -> type -> overtake #1 + blur rivals -> +184% glass widget)
    if(id === '1'){
      var qEl = root.querySelector('[data-s1-q]');
      var btn = root.querySelector('[data-s1-btn]');
      var r0 = root.querySelector('[data-s1-r="0"]');
      var r1 = root.querySelector('[data-s1-r="1"]');
      var r2 = root.querySelector('[data-s1-r="2"]');
      var cur = root.querySelector('[data-s1-cur]');
      var rip = root.querySelector('[data-s1-rip]');
      var stat = root.querySelector('[data-s1-stat]');
      var fullQ = 'ремонт квартир под ключ';
      function play1(){
        r0.classList.remove('is-dim'); r1.classList.remove('is-dim');
        r2.classList.remove('is-sheen'); stat.classList.remove('is-on');
        r0.style.transform = 'translate3d(0,0,0)';
        r1.style.transform = 'translate3d(0,86px,0)';
        r2.style.transform = 'translate3d(0,172px,0)';
        qEl.textContent = '';
        cur.style.opacity = '1';
        cur.style.transform = 'translate(340px, 230px)';
        setTimeout(function(){ cur.style.transform = 'translate(206px, 48px)'; }, 80);
        setTimeout(function(){
          rip.classList.remove('is-pop'); void rip.offsetWidth; rip.classList.add('is-pop');
          var k = 0;
          var ti = setInterval(function(){
            k++; qEl.textContent = fullQ.slice(0, k);
            if(k >= fullQ.length){
              clearInterval(ti);
              cur.style.transform = 'translate(464px, 50px)';
              setTimeout(function(){
                btn.classList.add('is-hit');
                setTimeout(function(){ btn.classList.remove('is-hit'); cur.style.opacity = '0'; }, 160);
                // Act 2: overtake #1 in 3D + blur competitors
                r2.style.transform = 'translate3d(0,0,30px) scale(1.02)';
                r0.style.transform = 'translate3d(0,88px,-10px) scale(.97)';
                r1.style.transform = 'translate3d(0,172px,-10px) scale(.97)';
                r0.classList.add('is-dim'); r1.classList.add('is-dim');
                setTimeout(function(){ r2.classList.add('is-sheen'); }, 220);
                // Act 3: glass analytics widget
                setTimeout(function(){ stat.classList.add('is-on'); }, 520);
              }, 260);
            }
          }, 42);
        }, 620);
      }
      if(reduce){
        r2.style.transform = 'translate3d(0,0,30px)'; r0.style.transform = 'translate3d(0,88px,0)'; r1.style.transform = 'translate3d(0,172px,0)';
        r0.classList.add('is-dim'); r1.classList.add('is-dim'); stat.classList.add('is-on'); cur.style.opacity = '0';
      } else {
        play1();
        setInterval(play1, 6400);
      }
    }

    // Scene 2: 3-Act Yandex Maps 3D City Showreel (JS rAF route draw + moving marker + 3D pin drop + glass cards!)
    if(id === '4'){
      var wrap = root.querySelector('[data-s2-wrap]');
      var path = root.querySelector('[data-s2-r]');
      var glow = root.querySelector('[data-s2-rg]');
      var car = root.querySelector('[data-s2-car]');
      var pin = root.querySelector('[data-s2-pin]');
      var card = root.querySelector('[data-s2-card]');
      var toast = root.querySelector('[data-s2-toast]');
      var len = path.getTotalLength();
      path.style.strokeDasharray = len; glow.style.strokeDasharray = len;

      if(reduce){
        path.style.strokeDashoffset = '0'; glow.style.strokeDashoffset = '0';
        var pe = path.getPointAtLength(len); car.setAttribute('cx', pe.x); car.setAttribute('cy', pe.y);
        pin.classList.add('is-drop'); card.classList.add('is-on'); toast.classList.add('is-on');
      } else {
        var CYCLE = 6000, t0 = performance.now();
        function stepMap(now){
          var e = (now - t0) % CYCLE;
          // 0..2000ms: draw route & move car along 3D city roads
          var p = Math.min(1, Math.max(0, (e - 180) / 1850));
          var ease = p < .5 ? 2*p*p : 1 - Math.pow(-2*p + 2, 2)/2;
          var off = len * (1 - ease);
          path.style.strokeDashoffset = off.toFixed(1);
          glow.style.strokeDashoffset = off.toFixed(1);
          var pt = path.getPointAtLength(len * ease);
          car.setAttribute('cx', pt.x.toFixed(1));
          car.setAttribute('cy', pt.y.toFixed(1));
          wrap.classList.toggle('is-drift', e > 200 && e < 5600);
          // Act 2: pin drop at 1800ms
          pin.classList.toggle('is-drop', e > 1750 && e < 5650);
          // Act 3: glass org card + toast at 2200ms
          card.classList.toggle('is-on', e > 2150 && e < 5650);
          toast.classList.toggle('is-on', e > 2450 && e < 5650);
          requestAnimationFrame(stepMap);
        }
        requestAnimationFrame(stepMap);
      }
    }

    // Scene 3: Avito 3-Act (typing -> 3 messages -> confirmed appointment + live views)
    if(id === '7'){
      var typ = root.querySelector('[data-s3-typ]');
      var m1 = root.querySelector('[data-s3-m1]');
      var m2 = root.querySelector('[data-s3-m2]');
      var m3 = root.querySelector('[data-s3-m3]');
      var ok = root.querySelector('[data-s3-ok]');
      var vw = root.querySelector('[data-s3-v]');
      var views = 1420;
      function play3(){
        [m1, m2, m3, ok].forEach(function(e){ e.classList.remove('is-on'); });
        typ.classList.add('is-on');
        setTimeout(function(){ typ.classList.remove('is-on'); m1.classList.add('is-on'); }, 650);
        setTimeout(function(){ m2.classList.add('is-on'); }, 1550);
        setTimeout(function(){ m3.classList.add('is-on'); }, 2400);
        setTimeout(function(){
          ok.classList.add('is-on');
          views += 18;
          vw.textContent = '↑ ' + String(views).replace(/B(?=(d{3})+(?!d))/g, ' ');
        }, 3050);
      }
      if(reduce){ [m1, m2, m3, ok].forEach(function(e){ e.classList.add('is-on'); }); }
      else { play3(); setInterval(play3, 6200); }
    }

    // Scene 4: Social 3D fan + flying reaction particles + Telegram DM
    if(id === '5'){
      var dm = root.querySelector('[data-s4-dm]');
      var lk = root.querySelector('[data-s4-lk]');
      var fr = root.querySelector('[data-s4-fr]');
      var sh = root.querySelector('[data-s4-sh]');
      var vw4 = root.querySelector('[data-s4-vw]');
      var pt = root.querySelector('[data-s4-pt]');
      var nLk = 384, nFr = 92, nSh = 74, nVw = 9420, icons = ['♥', '🔥', '♥'];
      var ci = 0;
      setTimeout(function(){ dm.classList.add('is-on'); }, 400);
      if(!reduce){
        setInterval(function(){
          nLk += 4; nFr += 1; nSh += 2; nVw += 65;
          lk.textContent = nLk; fr.textContent = nFr; sh.textContent = nSh;
          vw4.textContent = String(nVw).replace(/B(?=(d{3})+(?!d))/g, ' ');
          pt.textContent = icons[ci++ % icons.length];
          pt.classList.remove('is-fly'); void pt.offsetWidth; pt.classList.add('is-fly');
        }, 2100);
      }
    }

    // Scene 5: PR Editorial Spread + Animated Highlighter + Background cards
    if(id === '6'){
      var b1 = root.querySelector('[data-s5-b1]');
      var b2 = root.querySelector('[data-s5-b2]');
      var hl = root.querySelector('[data-s5-hl]');
      var rd = root.querySelector('[data-s5-rd]');
      var reads = 14820, flip = 0;
      function play5(){
        hl.classList.remove('is-on');
        setTimeout(function(){ hl.classList.add('is-on'); }, 260);
        flip = 1 - flip;
        b1.classList.toggle('is-hi', flip === 0);
        b2.classList.toggle('is-hi', flip === 1);
        reads += 40;
        rd.textContent = String(reads).replace(/B(?=(d{3})+(?!d))/g, ' ');
      }
      if(reduce){ hl.classList.add('is-on'); }
      else { play5(); setInterval(play5, 4200); }
    }

    // Scene 6: Scrolling Site + 3D Brandbook Mockup
    if(id === '2'){
      var pg = root.querySelector('[data-s6-pg]');
      var down = false;
      if(!reduce){
        setInterval(function(){ down = !down; pg.classList.toggle('is-sc', down); }, 2800);
      }
    }

    // Scene 7: Dark 3D Command Hub
    if(id === '3'){
      var items = [].slice.call(root.querySelectorAll('[data-s7-c]'));
      var evs = [].slice.call(root.querySelectorAll('[data-s7-ev]'));
      var num = root.querySelector('[data-s7-n]');
      var idx = 0, total = 54;
      if(!reduce){
        setInterval(function(){
          items.forEach(function(e, i){ e.classList.toggle('is-hi', i === idx); });
          evs.forEach(function(e, i){ e.classList.toggle('is-new', i === (idx % evs.length)); });
          idx = (idx + 1) % items.length;
          total = total >= 62 ? 54 : total + 1;
          num.textContent = total;
        }, 1450);
      }
    }
  }

  function fitAll(){
    var nodes = document.querySelectorAll('.v7-scene');
    for(var i = 0; i < nodes.length; i++){
      var sc = nodes[i], st = sc.querySelector('.v7-stage');
      if(!st) continue;
      var cw = sc.clientWidth, ch = sc.clientHeight;
      if(!cw || !ch) continue;
      var s = Math.min(cw / W, ch / H);
      st.style.transform = 'translate(' + (-W * s / 2).toFixed(2) + 'px,' + (-H * s / 2).toFixed(2) + 'px) scale(' + s.toFixed(4) + ')';
    }
  }

  function mount(){
    var nodes = document.querySelectorAll('.v7-scene[data-v7]');
    for(var i = 0; i < nodes.length; i++){
      var el = nodes[i];
      if(el._v7Mounted) continue;
      el._v7Mounted = true;
      var id = el.getAttribute('data-v7');
      var tpl = TEMPLATES[id];
      if(!tpl) continue;
      el.innerHTML = '<div class="v7-stage"><div class="v7-layer">' + tpl() + '</div></div>';
      animateScene(el, id);

      var card = el.closest('.kc-c, .v7-stage-shell');
      if(card && !reduce){
        (function(c, l){
          c.addEventListener('pointermove', function(e){
            var r = c.getBoundingClientRect();
            var px = ((e.clientX - r.left) / r.width - 0.5) * 2;
            var py = ((e.clientY - r.top) / r.height - 0.5) * 2;
            l.style.setProperty('--v7-px', px.toFixed(3));
            l.style.setProperty('--v7-py', py.toFixed(3));
          });
          c.addEventListener('pointerleave', function(){
            l.style.setProperty('--v7-px', '0');
            l.style.setProperty('--v7-py', '0');
          });
        })(card, el.querySelector('.v7-layer'));
      }
    }
    fitAll();
  }

  window.KliqV7Scenes = { mount: mount, refit: fitAll };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  window.addEventListener('resize', function(){ setTimeout(fitAll, 80); });
  window.addEventListener('load', fitAll);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
})();
