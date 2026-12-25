/* KLIQ V8 · Calm Cinema Tempo (6.8s) + Pixel-Exact 3D Map Road Route + Zero-Delay Avito + Real Business Social */
(function(){
  'use strict';
  var W = 600, H = 400;
  function fmtNum(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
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
      // Unified 900x675 SVG coordinate system: image + exact road centerline + rounded Q-beziers + tangent navigator + 3D pin
      return '<div class="v8-s2-wrap" data-s2-wrap>'
        + '<svg class="v8-s2-svg" viewBox="0 0 900 675" preserveAspectRatio="xMidYMid slice">'
        + '  <defs>'
        + '    <linearGradient id="v8pinG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FF7828"/><stop offset="100%" stop-color="#E63E00"/></linearGradient>'
        + '    <filter id="v8pinSh" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="10" stdDeviation="6" flood-color="#141413" flood-opacity=".35"/></filter>'
        + '  </defs>'
        + '  <image href="assets/v7-3d-map.webp" x="0" y="0" width="900" height="675" preserveAspectRatio="none"/>'
        + '  <path class="v8-s2-rglow" data-s2-rg d="M 153 196 L 424 357 Q 441 371 457 355 L 510 312 Q 523 302 542 301 L 738 300"/>'
        + '  <path class="v8-s2-route" data-s2-r d="M 153 196 L 424 357 Q 441 371 457 355 L 510 312 Q 523 302 542 301 L 738 300"/>'
        + '  <path class="v8-s2-route-hi" data-s2-rh d="M 153 196 L 424 357 Q 441 371 457 355 L 510 312 Q 523 302 542 301 L 738 300"/>'
        + '  <circle cx="153" cy="196" r="10" fill="#1D4ED8" stroke="#fff" stroke-width="4.5"/>'
        + '  <g data-s2-nav transform="translate(153,196) rotate(31)">'
        + '    <circle r="15" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="4"/>'
        + '    <polygon points="8,0 -5,-6 -2,0 -5,6" fill="#1D4ED8"/>'
        + '  </g>'
        + '  <g data-s2-pin-wrap style="opacity:0;transition:opacity .35s ease">'
        + '    <ellipse cx="738" cy="302" rx="18" ry="7" fill="rgba(20,20,19,.28)"/>'
        + '    <circle class="v8-s2-ripple" cx="738" cy="300" r="24"/>'
        + '    <circle class="v8-s2-ripple r2" cx="738" cy="300" r="24"/>'
        + '    <g class="v8-s2-pin-g" data-s2-pin filter="url(#v8pinSh)" transform="translate(738,300)">'
        + '      <path d="M 0 0 C -18 -24, -28 -36, -28 -52 A 28 28 0 1 1 28 -52 C 28 -36, 18 -24, 0 0 Z" fill="url(#v8pinG)" stroke="#fff" stroke-width="3.5"/>'
        + '      <circle cx="0" cy="-52" r="10.5" fill="#FFFFFF"/>'
        + '    </g>'
        + '  </g>'
        + '</svg>'
        + '<div class="v7-glass v7-s2-toast" data-s2-toast><i></i><span>+1 клиент построил маршрут</span></div>'
        + '<div class="v7-glass v7-s2-card" data-s2-card><div class="v7-s2-av">ВК</div>'
        + '  <div class="v7-s2-info"><div class="v7-s2-name">Ваша компания</div><div class="v7-s2-sub"><b>★★★★★</b> 5,0 (142) · <em>Открыто</em> · 4 мин</div></div>'
        + '  <div class="v7-s2-go">Маршрут →</div></div></div>';
    },
    '7': function(){
      return '<div class="v7-surf v7-s3-left">'
        + '  <div class="v7-s3-brand"><div class="v7-s3-bl"><span class="v7-av-logo"><i></i><i></i><i></i><i></i></span><span>Авито</span></div><span class="v7-s3-x3">×3 просмотров</span></div>'
        + '  <div class="v7-s3-photo"><img src="assets/v7-3d-avito-cover.webp" alt=""><span class="v7-s3-topb" data-s3-top>● В топе выдачи</span></div>'
        + '  <div class="v7-s3-ttl">Ремонт и дизайн квартир под ключ</div>'
        + '  <div class="v7-s3-price">от 18 900 ₽</div>'
        + '  <div class="v7-s3-ver">✓ Документы проверены</div>'
        + '  <div class="v7-s3-views"><span>Просмотры за неделю</span><b data-s3-v>↑ 1 420</b></div></div>'
        + '<div class="v7-surf v7-s3-chat">'
        + '  <div class="v7-s3-chd"><div class="v7-s3-cav">АН</div><div><b>Анна · клиент</b><em>● онлайн</em></div></div>'
        + '  <div class="v7-s3-msgs">'
        + '    <div class="v7-msg v7-msg-in" data-s3-m1>Добрый день! Нужен ремонт под ключ, когда можно на замер?</div>'
        + '    <div class="v7-typ v7-typ-out" data-s3-t1><i></i><i></i><i></i></div>'
        + '    <div class="v7-msg v7-msg-out" data-s3-m2>Здравствуйте! Свободно завтра в 14:00. Расчёт сделаем на месте<span class="v7-msg-chk">✓✓</span></div>'
        + '    <div class="v7-typ" data-s3-t2><i></i><i></i><i></i></div>'
        + '    <div class="v7-msg v7-msg-in" data-s3-m3>Отлично, записывайте на 14:00! Адрес скинула</div>'
        + '  </div>'
        + '  <div class="v8-s3-ok" data-s3-ok>✓ Замер подтверждён · Завтра в 14:00</div></div>';
    },
    '5': function(){
      return '<div class="v8-s4-phone">'
        + '  <div class="v8-s4-screen">'
        + '    <div class="v8-s4-notch"></div>'
        + '    <div class="v8-s4-chhd"><div class="v8-s4-av">ВК</div><div><b>Ваш бренд · Студия</b><span>Сегодня · кейс недели</span></div></div>'
        + '    <div class="v8-s4-photo"><img src="assets/v8-social-case.webp" alt=""></div>'
        + '    <div class="v8-s4-case">Как мы сделали ремонт за 21 день: смета и результат</div>'
        + '    <div class="v8-s4-sub">Показали этапы, материалы и итоговую стоимость — пост собрал 14 обращений за сутки.</div>'
        + '    <div class="v8-s4-bar">'
        + '      <span class="v8-s4-lk">♥ <em style="font-style:normal" data-s4-lk>412</em><span class="v7-s4-pt" data-s4-pt>♥</span></span>'
        + '      <span>💬 <em style="font-style:normal" data-s4-cm>38</em></span>'
        + '      <span>↗ <em style="font-style:normal" data-s4-sh>86</em></span>'
        + '      <span style="margin-left:auto;color:#7C8089">👁 <em style="font-style:normal" data-s4-vw>18 400</em></span>'
        + '    </div>'
        + '  </div>'
        + '</div>'
        + '<div class="v7-glass v8-s4-reach" data-s4-reach>'
        + '  <div class="v8-s4-rl">Охват за неделю</div>'
        + '  <div class="v8-s4-rv"><b data-s4-rch>18 400</b><em>+64%</em></div>'
        + '  <svg class="v8-s4-svg" viewBox="0 0 156 34"><defs><linearGradient id="v8g4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF4D00" stop-opacity=".26"/><stop offset="100%" stop-color="#FF4D00" stop-opacity="0"/></linearGradient></defs>'
        + '    <path d="M2 30 C32 28, 56 22, 86 16 C114 11, 134 6, 154 3 L154 34 L2 34 Z" fill="url(#v8g4)"/>'
        + '    <path class="v8-s4-path" d="M2 30 C32 28, 56 22, 86 16 C114 11, 134 6, 154 3"/>'
        + '    <circle cx="154" cy="3" r="3.5" fill="#FF4D00"/></svg>'
        + '  <div class="v8-s4-plats"><i style="background:#0077FF">VK</i><i style="background:#0088CC">Telegram</i><i style="background:#141413">Дзен</i></div>'
        + '</div>'
        + '<div class="v7-glass v8-s4-dm" data-s4-dm>'
        + '  <div class="v8-s4-dmic">TG</div>'
        + '  <div><b>Анна · Telegram</b><span>Здравствуйте! Увидела ваш кейс, сколько стоит под ключ?</span></div>'
        + '</div>';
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
        + '  <path class="v7-s7-pulse" style="animation-delay:.45s" d="M0 104 C48 104, 48 178, 92 178"/>'
        + '  <path class="v7-s7-pulse" style="animation-delay:.9s" d="M0 178 L92 178"/>'
        + '  <path class="v7-s7-pulse" style="animation-delay:1.35s" d="M0 252 C48 252, 48 178, 92 178"/>'
        + '  <path class="v7-s7-pulse" style="animation-delay:1.8s" d="M0 326 C48 326, 48 178, 92 178"/>'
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

  function startScene(root, id){
    if(id === '3') root.classList.add('is-dark');
    if(root._v8Stop) root._v8Stop();
    var timers = [], rafId = 0;
    function later(fn, ms){ var t = setTimeout(fn, ms); timers.push(t); return t; }
    function every(fn, ms){ var t = setInterval(fn, ms); timers.push(t); return t; }
    root._v8Stop = function(){
      timers.forEach(function(t){ clearTimeout(t); clearInterval(t); });
      timers = [];
      if(rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    };

    // Scene 1: Yandex Search — calm 6.8s cinema tempo
    if(id === '1'){
      var qEl = root.querySelector('[data-s1-q]'), btn = root.querySelector('[data-s1-btn]');
      var r0 = root.querySelector('[data-s1-r="0"]'), r1 = root.querySelector('[data-s1-r="1"]'), r2 = root.querySelector('[data-s1-r="2"]');
      var cur = root.querySelector('[data-s1-cur]'), rip = root.querySelector('[data-s1-rip]'), stat = root.querySelector('[data-s1-stat]');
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
        later(function(){ cur.style.transform = 'translate(206px, 48px)'; }, 120);
        later(function(){
          rip.classList.remove('is-pop'); void rip.offsetWidth; rip.classList.add('is-pop');
          var k = 0;
          var ti = every(function(){
            k++; qEl.textContent = fullQ.slice(0, k);
            if(k >= fullQ.length){
              clearInterval(ti);
              cur.style.transform = 'translate(464px, 50px)';
              later(function(){
                btn.classList.add('is-hit');
                later(function(){ btn.classList.remove('is-hit'); cur.style.opacity = '0'; }, 180);
                r2.style.transform = 'translate3d(0,0,30px) scale(1.02)';
                r0.style.transform = 'translate3d(0,88px,-10px) scale(.97)';
                r1.style.transform = 'translate3d(0,172px,-10px) scale(.97)';
                r0.classList.add('is-dim'); r1.classList.add('is-dim');
                later(function(){ r2.classList.add('is-sheen'); }, 280);
                later(function(){ stat.classList.add('is-on'); }, 650);
              }, 320);
            }
          }, 52);
        }, 760);
      }
      if(reduce){
        r2.style.transform = 'translate3d(0,0,30px)'; r0.style.transform = 'translate3d(0,88px,0)'; r1.style.transform = 'translate3d(0,172px,0)';
        r0.classList.add('is-dim'); r1.classList.add('is-dim'); stat.classList.add('is-on'); cur.style.opacity = '0';
      } else { play1(); every(play1, 6800); }
    }

    // Scene 2: Yandex Maps — pixel-exact road route + tangent arrow + 3D pin (calm 7.0s cycle)
    if(id === '4'){
      var path = root.querySelector('[data-s2-r]');
      var glow = root.querySelector('[data-s2-rg]');
      var hi = root.querySelector('[data-s2-rh]');
      var nav = root.querySelector('[data-s2-nav]');
      var pinWrap = root.querySelector('[data-s2-pin-wrap]');
      var pin = root.querySelector('[data-s2-pin]');
      var card = root.querySelector('[data-s2-card]');
      var toast = root.querySelector('[data-s2-toast]');
      var len = path.getTotalLength();
      path.style.strokeDasharray = len; glow.style.strokeDasharray = len; hi.style.strokeDasharray = len;

      if(reduce){
        path.style.strokeDashoffset = '0'; glow.style.strokeDashoffset = '0'; hi.style.strokeDashoffset = '0';
        var pe = path.getPointAtLength(len); nav.setAttribute('transform', 'translate(' + pe.x + ',' + pe.y + ') rotate(0)');
        pinWrap.style.opacity = '1'; card.classList.add('is-on'); toast.classList.add('is-on');
      } else {
        var CYCLE = 7000, t0 = performance.now();
        function stepMap(now){
          var e = (now - t0) % CYCLE;
          // 0..2900ms: smooth drive strictly along the 3D city roads & bridge
          var p = Math.min(1, Math.max(0, (e - 150) / 2750));
          var ease = p < .5 ? 2*p*p : 1 - Math.pow(-2*p + 2, 2)/2;
          var dist = len * ease;
          var off = (len - dist).toFixed(1);
          path.style.strokeDashoffset = off;
          glow.style.strokeDashoffset = off;
          hi.style.strokeDashoffset = off;
          var p1 = path.getPointAtLength(dist);
          var p2 = path.getPointAtLength(Math.min(len, dist + 6));
          var ang = Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI;
          nav.setAttribute('transform', 'translate(' + p1.x.toFixed(1) + ',' + p1.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
          // 2700ms: 3D pin lands with gentle spring bounce on right-bank building
          var pinOn = e > 2650 && e < 6600;
          pinWrap.style.opacity = pinOn ? '1' : '0';
          pin.setAttribute('transform', pinOn ? 'translate(738,300) scale(1)' : 'translate(738,266) scale(.75)');
          // 3050ms: glass org card & toast glide in calmly
          card.classList.toggle('is-on', e > 3000 && e < 6600);
          toast.classList.toggle('is-on', e > 3350 && e < 6600);
          rafId = requestAnimationFrame(stepMap);
        }
        rafId = requestAnimationFrame(stepMap);
      }
    }

    // Scene 3: Avito — ZERO dead pause, fast real dialogue (6.8s cycle)
    if(id === '7'){
      var m1 = root.querySelector('[data-s3-m1]'), m2 = root.querySelector('[data-s3-m2]'), m3 = root.querySelector('[data-s3-m3]');
      var t1 = root.querySelector('[data-s3-t1]'), t2 = root.querySelector('[data-s3-t2]');
      var ok = root.querySelector('[data-s3-ok]'), vw = root.querySelector('[data-s3-v]'), topB = root.querySelector('[data-s3-top]');
      var views = 1420;
      function play3(){
        [m1, m2, m3, ok, t1, t2].forEach(function(e){ e.classList.remove('is-on'); });
        if(topB) topB.classList.remove('is-pulse');
        later(function(){ m1.classList.add('is-on'); }, 150);
        later(function(){ t1.classList.add('is-on'); }, 950);
        later(function(){ t1.classList.remove('is-on'); m2.classList.add('is-on'); }, 1680);
        later(function(){ t2.classList.add('is-on'); }, 3050);
        later(function(){ t2.classList.remove('is-on'); m3.classList.add('is-on'); }, 3680);
        later(function(){
          ok.classList.add('is-on');
          if(topB) topB.classList.add('is-pulse');
          views += 16;
          vw.textContent = '↑ ' + fmtNum(views);
        }, 4650);
      }
      if(reduce){ [m1, m2, m3, ok].forEach(function(e){ e.classList.add('is-on'); }); }
      else { play3(); every(play3, 6800); }
    }

    // Scene 4: Real Business Social Feed — calm 6.8s cycle
    if(id === '5'){
      var rchCard = root.querySelector('[data-s4-reach]');
      var dm = root.querySelector('[data-s4-dm]');
      var lk = root.querySelector('[data-s4-lk]'), cm = root.querySelector('[data-s4-cm]'), sh = root.querySelector('[data-s4-sh]');
      var vw4 = root.querySelector('[data-s4-vw]'), rchN = root.querySelector('[data-s4-rch]'), pt = root.querySelector('[data-s4-pt]');
      var nLk = 412, nCm = 38, nSh = 86, nVw = 18400;
      function play4(){
        rchCard.classList.remove('is-on'); dm.classList.remove('is-on');
        later(function(){ rchCard.classList.add('is-on'); }, 320);
        later(function(){
          nLk += 5; nCm += 1; nSh += 2; nVw += 120;
          lk.textContent = nLk; cm.textContent = nCm; sh.textContent = nSh;
          var fmt = fmtNum(nVw);
          vw4.textContent = fmt; rchN.textContent = fmt;
          pt.classList.remove('is-fly'); void pt.offsetWidth; pt.classList.add('is-fly');
        }, 1600);
        later(function(){ dm.classList.add('is-on'); }, 2200);
        later(function(){
          nLk += 4; nSh += 1;
          lk.textContent = nLk; sh.textContent = nSh;
          pt.classList.remove('is-fly'); void pt.offsetWidth; pt.classList.add('is-fly');
        }, 4400);
      }
      if(reduce){ rchCard.classList.add('is-on'); dm.classList.add('is-on'); }
      else { play4(); every(play4, 6800); }
    }

    // Scene 5: PR Editorial Spread — calm 6.8s cycle
    if(id === '6'){
      var b1 = root.querySelector('[data-s5-b1]'), b2 = root.querySelector('[data-s5-b2]');
      var hl = root.querySelector('[data-s5-hl]'), rd = root.querySelector('[data-s5-rd]');
      var reads = 14820, flip = 0;
      function play5(){
        hl.classList.remove('is-on');
        later(function(){ hl.classList.add('is-on'); }, 550);
        flip = 1 - flip;
        b1.classList.toggle('is-hi', flip === 0);
        b2.classList.toggle('is-hi', flip === 1);
        reads += 45;
        rd.textContent = fmtNum(reads);
      }
      if(reduce){ hl.classList.add('is-on'); }
      else { play5(); every(play5, 6800); }
    }

    // Scene 6: Site & Brandbook — calm 6.8s cycle
    if(id === '2'){
      var pg = root.querySelector('[data-s6-pg]');
      var down = false;
      if(!reduce){
        later(function(){ down = true; pg.classList.add('is-sc'); }, 1400);
        every(function(){ down = !down; pg.classList.toggle('is-sc', down); }, 3400);
      }
    }

    // Scene 7: Turnkey Dark 3D Command Hub — calm 6.8s rhythm
    if(id === '3'){
      var items = [].slice.call(root.querySelectorAll('[data-s7-c]'));
      var evs = [].slice.call(root.querySelectorAll('[data-s7-ev]'));
      var num = root.querySelector('[data-s7-n]');
      var idx = 0, total = 54;
      if(!reduce){
        every(function(){
          items.forEach(function(e, i){ e.classList.toggle('is-hi', i === idx); });
          evs.forEach(function(e, i){ e.classList.toggle('is-new', i === (idx % evs.length)); });
          idx = (idx + 1) % items.length;
          total = total >= 62 ? 54 : total + 1;
          num.textContent = total;
        }, 1650);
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
      if(el._v8Mounted) continue;
      el._v8Mounted = true;
      var id = el.getAttribute('data-v7');
      var tpl = TEMPLATES[id];
      if(!tpl) continue;
      el.innerHTML = '<div class="v7-stage"><div class="v7-layer">' + tpl() + '</div></div>';
      startScene(el, id);

      var card = el.closest('.kc-c');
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

  // Restart a specific scene cleanly from t=0 when user selects its tab!
  function restartPanel(panel){
    if(!panel) return;
    var el = panel.querySelector('.v7-scene[data-v7]');
    if(el) startScene(el, el.getAttribute('data-v7'));
  }

  window.KliqV7Scenes = { mount: mount, refit: fitAll, restartPanel: restartPanel };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  window.addEventListener('resize', function(){ setTimeout(fitAll, 80); });
  window.addEventListener('load', fitAll);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
})();
