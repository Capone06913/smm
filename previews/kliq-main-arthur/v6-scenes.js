/* KLIQ V6 · Studio-grade HTML/CSS/SVG UI scenes for all 7 services */
(function(){
  'use strict';
  var W = 520, H = 360;
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  var TEMPLATES = {
    '1': function(){
      return '<div class="v6-win v6-s1-win">'
        + '<div class="v6-s1-top"><div class="v6-s1-dots"><i></i><i></i><i></i></div>'
        + '<div class="v6-s1-bar"><span class="v6-s1-ya">Я</span><span class="v6-s1-q"><span data-s1-q>ремонт квартир рядом</span><i class="v6-s1-car"></i></span><span class="v6-s1-btn" data-s1-btn>Найти</span></div></div>'
        + '<div class="v6-s1-list">'
        + '  <div class="v6-s1-row" data-s1-r="0"><div class="v6-s1-fav">М24</div><div class="v6-s1-meta"><div class="v6-s1-url">masterskaya24.ru</div><div class="v6-s1-ttl">Мастерская 24 · ремонт под ключ</div><div class="v6-s1-stars"><b>★★★★★</b> 4,6 · 214 отзывов</div></div><span class="v6-s1-rk" data-s1-rk>#1</span></div>'
        + '  <div class="v6-s1-row" data-s1-r="1"><div class="v6-s1-fav">РО</div><div class="v6-s1-meta"><div class="v6-s1-url">remont-otdelka.ru</div><div class="v6-s1-ttl">Ремонт и отделка в вашем районе</div><div class="v6-s1-stars"><b>★★★★☆</b> 4,4 · 98 отзывов</div></div><span class="v6-s1-rk" data-s1-rk>#2</span></div>'
        + '  <div class="v6-s1-row is-me" data-s1-r="2"><div class="v6-s1-fav">ВК</div><div class="v6-s1-meta"><div class="v6-s1-url">vasha-kompaniya.ru</div><div class="v6-s1-ttl">Ваша компания · расчёт за 15 мин</div><div class="v6-s1-stars"><b>★★★★★</b> 5,0 · 142 отзыва</div></div><span class="v6-s1-rk" data-s1-rk>1-е место</span></div>'
        + '</div></div>'
        + '<div class="v6-float v6-s1-stat" data-s1-stat>'
        + '<div class="v6-s1-stat-v"><span>+184%</span></div><div class="v6-s1-stat-l">переходов из поиска</div>'
        + '<svg class="v6-s1-svg" viewBox="0 0 168 40"><defs><linearGradient id="v6g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF5B02" stop-opacity=".24"/><stop offset="100%" stop-color="#FF5B02" stop-opacity="0"/></linearGradient></defs>'
        + '<path d="M2 36 C34 34, 58 26, 86 20 C114 14, 136 8, 166 3 L166 40 L2 40 Z" fill="url(#v6g1)"/>'
        + '<path class="v6-s1-path" d="M2 36 C34 34, 58 26, 86 20 C114 14, 136 8, 166 3"/>'
        + '<circle cx="166" cy="3" r="3.5" fill="#FF5B02"/></svg></div>';
    },
    '4': function(){
      return '<div class="v6-s2-map" data-s2-map>'
        + '<svg class="v6-s2-svg" viewBox="0 0 488 328" preserveAspectRatio="xMidYMid slice">'
        + '<rect width="488" height="328" fill="#F3EFE6"/>'
        + '<path d="M-10 265 C90 250, 145 288, 255 270 C365 252, 420 278, 500 260 L500 328 L-10 328 Z" fill="#DCEBFB"/>'
        + '<rect x="18" y="20" width="112" height="78" rx="14" fill="#E3EEDB"/>'
        + '<rect x="364" y="138" width="106" height="82" rx="14" fill="#E3EEDB"/>'
        + '<rect x="152" y="24" width="90" height="58" rx="10" fill="#E9E4D8"/>'
        + '<rect x="262" y="24" width="110" height="62" rx="10" fill="#E9E4D8"/>'
        + '<rect x="38" y="122" width="96" height="84" rx="10" fill="#E9E4D8"/>'
        + '<rect x="154" y="114" width="88" height="92" rx="10" fill="#E9E4D8"/>'
        + '<rect x="262" y="122" width="82" height="78" rx="10" fill="#E9E4D8"/>'
        + '<path d="M0 100 L488 100 M0 218 L488 218 M142 0 L142 328 M252 0 L252 328 M356 0 L356 328" stroke="#FFFFFF" stroke-width="11"/>'
        + '<path d="M0 100 L488 100 M142 0 L142 328" stroke="#FDE68A" stroke-width="4" opacity=".65"/>'
        + '<path class="v6-s2-route" d="M84 218 L142 218 L142 100 L312 100"/>'
        + '<circle cx="84" cy="218" r="6" fill="#0D47E8" stroke="#fff" stroke-width="2.5"/>'
        + '</svg>'
        + '<div class="v6-s2-pin"><span class="v6-s2-pulse"></span><div class="v6-s2-pin-head"><i></i></div></div>'
        + '<div class="v6-float v6-s2-toast" data-s2-toast><i></i><span>+1 клиент построил маршрут</span></div>'
        + '<div class="v6-float v6-s2-card"><div class="v6-s2-av">ВК</div>'
        + '<div class="v6-s2-info"><div class="v6-s2-name">Ваша компания</div><div class="v6-s2-sub"><b>★★★★★</b> 5,0 (142) · <em>Открыто</em></div></div>'
        + '<div class="v6-s2-go">Маршрут · 4 мин</div></div></div>';
    },
    '7': function(){
      return '<div class="v6-win v6-s3-left">'
        + '<div class="v6-s3-brand"><span class="v6-av-logo"><i></i><i></i><i></i><i></i></span><span>Авито</span></div>'
        + '<div class="v6-s3-cover"><span class="v6-s3-tag">В топе выдачи</span><div class="v6-s3-cttl">Ваша услуга под ключ · Москва</div></div>'
        + '<div class="v6-s3-price">от 18 900 ₽</div>'
        + '<div class="v6-s3-ver">✓ Документы проверены</div>'
        + '<div class="v6-s3-views"><span>Просмотры</span><b data-s3-v>↑ 1 420</b></div></div>'
        + '<div class="v6-float v6-s3-chat">'
        + '<div class="v6-s3-chd"><b>Диалог с клиентом</b><em>● онлайн</em></div>'
        + '<div class="v6-s3-msgs">'
        + '  <div class="v6-typing" data-s3-typ><i></i><i></i><i></i></div>'
        + '  <div class="v6-msg v6-msg-in" data-s3-m1>Добрый день, можно записаться на завтра?</div>'
        + '  <div class="v6-msg v6-msg-out" data-s3-m2>Да, свободно в 14:00. Записать вас?</div>'
        + '  <div class="v6-msg v6-msg-in" data-s3-m3>Отлично, бронирую на 14:00!</div>'
        + '</div>'
        + '<div class="v6-s3-ok" data-s3-ok><span>✓ Новая заявка</span><span>+1</span></div></div>';
    },
    '5': function(){
      return '<div class="v6-s4-back1"><div class="v6-s4-pl"><i style="background:#0077FF">VK</i> ВКонтакте</div></div>'
        + '<div class="v6-s4-back2"><div class="v6-s4-pl"><i style="background:#141413">Д</i> Яндекс Дзен</div></div>'
        + '<div class="v6-float v6-s4-card">'
        + '<div class="v6-s4-hd"><div class="v6-s4-av">ВК</div><div><b>Ваш бренд</b><span>Опубликовано · сегодня</span></div>'
        + '<div class="v6-s4-ch"><i style="background:#0077FF">VK</i><i style="background:#0088CC">TG</i><i style="background:#141413">Дзен</i></div></div>'
        + '<div class="v6-s4-vis"><b>Как выбрать подрядчика и не потерять бюджет</b><span>Еженедельные кейсы и посты, которые читают и пересылают</span></div>'
        + '<div class="v6-s4-bar">'
        + '  <span class="v6-s4-lk">♥ <em style="font-style:normal" data-s4-lk>348</em><span class="v6-s4-heart" data-s4-h>♥</span></span>'
        + '  <span>↗ <em style="font-style:normal" data-s4-sh>64</em></span>'
        + '  <span style="margin-left:auto;color:#7C8089">👁 <em style="font-style:normal" data-s4-vw>8 420</em></span>'
        + '</div></div>'
        + '<div class="v6-float v6-s4-dm" data-s4-dm><div class="v6-s4-dm-ic">TG</div><div><b>Входящее сообщение</b><span>Здравствуйте, хочу узнать цену…</span></div></div>';
    },
    '6': function(){
      return '<div class="v6-s5-bk v6-s5-bk1" data-s5-b1><div class="v6-s5-bkhd"><span>VC.RU · КОЛОНКА</span><em>Вышла статья</em></div></div>'
        + '<div class="v6-s5-bk v6-s5-bk2" data-s5-b2><div class="v6-s5-bkhd"><span>РБК · КОММЕНТАРИЙ</span><em>Вышла статья</em></div></div>'
        + '<div class="v6-float v6-s5-main">'
        + '<div class="v6-s5-mast"><b>ДЕЛОВОЕ ИЗДАНИЕ · БИЗНЕС</b><span>СЕГОДНЯ</span></div>'
        + '<div class="v6-s5-h">Как выстроить стабильный поток заявок без лишних затрат</div>'
        + '<div class="v6-s5-quote"><b>Мнение эксперта</b><p>«Сильная упаковка и регулярные публикации в СМИ повышают доверие клиентов ещё до первого диалога».</p></div>'
        + '<div class="v6-s5-ft"><span>Прочтений: <b data-s5-rd>14 200</b></span><span class="v6-s5-live">● Вышла статья</span></div></div>';
    },
    '2': function(){
      return '<div class="v6-win v6-s6-br">'
        + '<div class="v6-s6-bar"><i></i><i></i><i></i><span class="v6-s6-url">ваш-бренд.рф</span></div>'
        + '<div class="v6-s6-vp"><div class="v6-s6-page" data-s6-pg>'
        + '  <div class="v6-s6-hero"><b>Бренд, которому доверяют с первого экрана</b><p>Чистый дизайн, сильные смыслы и понятный путь к заявке.</p><span class="v6-s6-cta">Оставить заявку</span></div>'
        + '  <div class="v6-s6-grid"><div class="v6-s6-box"><b>Портфолио</b><span>Живые кейсы</span></div><div class="v6-s6-box"><b>Отзывы 5,0 ★</b><span>Реальные клиенты</span></div></div>'
        + '  <div class="v6-s6-hero" style="background:#141413;color:#fff"><b style="color:#fff">Готовы обсудить проект?</b><p style="color:rgba(255,255,255,.72)">Ответим письменно в течение 24 часов.</p><span class="v6-s6-cta">Получить разбор</span></div>'
        + '</div></div></div>'
        + '<div class="v6-float v6-s6-pal"><b>Палитра</b><div class="v6-s6-sw"><i style="background:#141413"></i><i style="background:#FF5B02"></i><i style="background:#F6F2EC"></i><i style="background:#0D47E8"></i></div></div>'
        + '<div class="v6-float v6-s6-typo"><b>Aa</b><span>Montserrat · Inter</span></div>'
        + '<div class="v6-s6-card"><b>ВАШ БРЕНД<em>.</em></b><span>Фирменный стиль · Брендбук</span></div>';
    },
    '3': function(){
      return '<div class="v6-s7-ch">'
        + '  <div class="v6-s7-item" data-s7-c="0"><span class="v6-s7-ic" style="background:#FC3F1D;color:#fff">Я</span><div><b>Яндекс Поиск</b><span>Топ выдачи</span></div></div>'
        + '  <div class="v6-s7-item" data-s7-c="1"><span class="v6-s7-ic" style="background:#FFF0E6;color:#FF5B02">●</span><div><b>Яндекс Карты</b><span>Рейтинг 5,0 ★</span></div></div>'
        + '  <div class="v6-s7-item" data-s7-c="2"><span class="v6-s7-ic" style="background:#F4F5F7"><span class="v6-av-logo" style="transform:scale(.75)"><i></i><i></i><i></i><i></i></span></span><div><b>Авито</b><span>Диалоги в чате</span></div></div>'
        + '  <div class="v6-s7-item" data-s7-c="3"><span class="v6-s7-ic" style="background:#0077FF;color:#fff">VK</span><div><b>VK и Telegram</b><span>Посты и заявки</span></div></div>'
        + '  <div class="v6-s7-item" data-s7-c="4"><span class="v6-s7-ic" style="background:#141413;color:#fff;font-size:8.5px">СМИ</span><div><b>PR в СМИ</b><span>Рост доверия</span></div></div>'
        + '</div>'
        + '<svg class="v6-s7-flows" viewBox="0 0 82 316">'
        + '  <path class="v6-s7-wire" d="M0 27 C42 27, 42 158, 82 158"/>'
        + '  <path class="v6-s7-wire" d="M0 92 C42 92, 42 158, 82 158"/>'
        + '  <path class="v6-s7-wire" d="M0 158 L82 158"/>'
        + '  <path class="v6-s7-wire" d="M0 224 C42 224, 42 158, 82 158"/>'
        + '  <path class="v6-s7-wire" d="M0 289 C42 289, 42 158, 82 158"/>'
        + '  <path class="v6-s7-pulse" d="M0 27 C42 27, 42 158, 82 158"/>'
        + '  <path class="v6-s7-pulse" style="animation-delay:.45s" d="M0 92 C42 92, 42 158, 82 158"/>'
        + '  <path class="v6-s7-pulse" style="animation-delay:.9s" d="M0 158 L82 158"/>'
        + '  <path class="v6-s7-pulse" style="animation-delay:1.35s" d="M0 224 C42 224, 42 158, 82 158"/>'
        + '  <path class="v6-s7-pulse" style="animation-delay:1.8s" d="M0 289 C42 289, 42 158, 82 158"/>'
        + '</svg>'
        + '<div class="v6-float v6-s7-hub">'
        + '  <div class="v6-s7-top"><div class="v6-s7-num"><span data-s7-n>47</span><em>заявок / нед</em></div><span class="v6-s7-up">+38%</span></div>'
        + '  <svg class="v6-s7-chart" viewBox="0 0 224 68"><defs><linearGradient id="v6g7" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF5B02" stop-opacity=".26"/><stop offset="100%" stop-color="#FF5B02" stop-opacity="0"/></linearGradient></defs>'
        + '    <path d="M2 58 C38 54, 62 44, 96 38 C134 31, 168 18, 220 8 L220 66 L2 66 Z" fill="url(#v6g7)"/>'
        + '    <path d="M2 58 C38 54, 62 44, 96 38 C134 31, 168 18, 220 8" fill="none" stroke="#FF5B02" stroke-width="2.6" stroke-linecap="round"/>'
        + '    <circle cx="220" cy="8" r="4.5" fill="#FF5B02" stroke="#fff" stroke-width="2"/></svg>'
        + '  <div class="v6-s7-feed">'
        + '    <div class="v6-s7-ev is-new" data-s7-ev="0"><b>Поиск · Заявка на расчёт</b><span>10:14</span></div>'
        + '    <div class="v6-s7-ev" data-s7-ev="1"><b>Авито · Запись на четверг</b><span>10:08</span></div>'
        + '    <div class="v6-s7-ev" data-s7-ev="2"><b>Карты · Построен маршрут</b><span>09:52</span></div>'
        + '  </div></div>';
    }
  };

  function animateScene(root, id){
    if(reduce){
      // Show crisp completed state
      if(id === '1'){
        var rs = root.querySelectorAll('[data-s1-r]');
        if(rs[2]) rs[2].style.transform = 'translateY(0px)';
        if(rs[0]) rs[0].style.transform = 'translateY(76px)';
        if(rs[1]) rs[1].style.transform = 'translateY(152px)';
        var st = root.querySelector('[data-s1-stat]'); if(st) st.classList.add('is-on');
      }
      if(id === '4'){
        var mp = root.querySelector('[data-s2-map]'); if(mp) mp.classList.add('is-go');
        var ts = root.querySelector('[data-s2-toast]'); if(ts) ts.classList.add('is-on');
      }
      if(id === '7'){
        ['[data-s3-m1]','[data-s3-m2]','[data-s3-m3]','[data-s3-ok]'].forEach(function(q){ var e = root.querySelector(q); if(e) e.classList.add('is-on'); });
      }
      if(id === '5'){
        var dm = root.querySelector('[data-s4-dm]'); if(dm) dm.classList.add('is-on');
      }
      return;
    }

    if(id === '1'){
      var qEl = root.querySelector('[data-s1-q]');
      var btn = root.querySelector('[data-s1-btn]');
      var r0 = root.querySelector('[data-s1-r="0"]');
      var r1 = root.querySelector('[data-s1-r="1"]');
      var r2 = root.querySelector('[data-s1-r="2"]');
      var stat = root.querySelector('[data-s1-stat]');
      var fullQ = 'ремонт квартир рядом';
      function run1(){
        r0.style.transform = 'translateY(0px)';
        r1.style.transform = 'translateY(76px)';
        r2.style.transform = 'translateY(152px)';
        stat.classList.remove('is-on');
        var k = 0;
        var ti = setInterval(function(){
          k++;
          qEl.textContent = fullQ.slice(0, k);
          if(k >= fullQ.length){
            clearInterval(ti);
            btn.classList.add('is-hit');
            setTimeout(function(){ btn.classList.remove('is-hit'); }, 180);
            setTimeout(function(){
              r2.style.transform = 'translateY(0px)';
              r0.style.transform = 'translateY(76px)';
              r1.style.transform = 'translateY(152px)';
            }, 340);
            setTimeout(function(){ stat.classList.add('is-on'); }, 920);
          }
        }, 55);
      }
      // Show rich state immediately, then cycle every 5.6s
      r2.style.transform = 'translateY(0px)';
      r0.style.transform = 'translateY(76px)';
      r1.style.transform = 'translateY(152px)';
      setTimeout(function(){ stat.classList.add('is-on'); }, 260);
      setInterval(run1, 5800);
    }

    if(id === '4'){
      var mp = root.querySelector('[data-s2-map]');
      var toast = root.querySelector('[data-s2-toast]');
      function run2(){
        mp.classList.remove('is-go'); toast.classList.remove('is-on');
        setTimeout(function(){ mp.classList.add('is-go'); }, 180);
        setTimeout(function(){ toast.classList.add('is-on'); }, 1150);
      }
      setTimeout(function(){ mp.classList.add('is-go'); toast.classList.add('is-on'); }, 220);
      setInterval(run2, 5600);
    }

    if(id === '7'){
      var typ = root.querySelector('[data-s3-typ]');
      var m1 = root.querySelector('[data-s3-m1]');
      var m2 = root.querySelector('[data-s3-m2]');
      var m3 = root.querySelector('[data-s3-m3]');
      var ok = root.querySelector('[data-s3-ok]');
      var vw = root.querySelector('[data-s3-v]');
      var views = 1420;
      function run3(){
        [m1, m2, m3, ok].forEach(function(e){ e.classList.remove('is-on'); });
        typ.classList.add('is-on');
        setTimeout(function(){ typ.classList.remove('is-on'); m1.classList.add('is-on'); }, 750);
        setTimeout(function(){ m2.classList.add('is-on'); }, 1650);
        setTimeout(function(){ m3.classList.add('is-on'); }, 2550);
        setTimeout(function(){
          ok.classList.add('is-on');
          views += 14;
          vw.textContent = '↑ ' + String(views).replace(/B(?=(d{3})+(?!d))/g, ' ');
        }, 3250);
      }
      [m1, m2, m3, ok].forEach(function(e){ e.classList.add('is-on'); });
      setInterval(run3, 6200);
    }

    if(id === '5'){
      var dm = root.querySelector('[data-s4-dm]');
      var lk = root.querySelector('[data-s4-lk]');
      var sh = root.querySelector('[data-s4-sh]');
      var vw4 = root.querySelector('[data-s4-vw]');
      var ht = root.querySelector('[data-s4-h]');
      var nLk = 348, nSh = 64, nVw = 8420;
      setTimeout(function(){ dm.classList.add('is-on'); }, 350);
      setInterval(function(){
        nLk += 3; nSh += 1; nVw += 45;
        lk.textContent = nLk; sh.textContent = nSh;
        vw4.textContent = String(nVw).replace(/B(?=(d{3})+(?!d))/g, ' ');
        ht.classList.remove('is-pop'); void ht.offsetWidth; ht.classList.add('is-pop');
      }, 2400);
    }

    if(id === '6'){
      var b1 = root.querySelector('[data-s5-b1]');
      var b2 = root.querySelector('[data-s5-b2]');
      var rd = root.querySelector('[data-s5-rd]');
      var reads = 14200, flip = 0;
      setInterval(function(){
        flip = 1 - flip;
        b1.classList.toggle('is-hi', flip === 0);
        b2.classList.toggle('is-hi', flip === 1);
        reads += 35;
        rd.textContent = String(reads).replace(/B(?=(d{3})+(?!d))/g, ' ');
      }, 2500);
    }

    if(id === '2'){
      var pg = root.querySelector('[data-s6-pg]');
      var down = false;
      setInterval(function(){
        down = !down;
        pg.classList.toggle('is-sc', down);
      }, 2800);
    }

    if(id === '3'){
      var items = [].slice.call(root.querySelectorAll('[data-s7-c]'));
      var evs = [].slice.call(root.querySelectorAll('[data-s7-ev]'));
      var num = root.querySelector('[data-s7-n]');
      var idx = 0, total = 47;
      setInterval(function(){
        items.forEach(function(e, i){ e.classList.toggle('is-hi', i === idx); });
        evs.forEach(function(e, i){ e.classList.toggle('is-new', i === (idx % evs.length)); });
        idx = (idx + 1) % items.length;
        total = total >= 54 ? 47 : total + 1;
        num.textContent = total;
      }, 1550);
    }
  }

  function fitAll(){
    var nodes = document.querySelectorAll('.v6-scene');
    for(var i = 0; i < nodes.length; i++){
      var sc = nodes[i], st = sc.querySelector('.v6-stage');
      if(!st) continue;
      var cw = sc.clientWidth, ch = sc.clientHeight;
      if(!cw || !ch) continue;
      var s = Math.min(cw / W, ch / H);
      st.style.transform = 'translate(' + (-W * s / 2).toFixed(2) + 'px,' + (-H * s / 2).toFixed(2) + 'px) scale(' + s.toFixed(4) + ')';
    }
  }

  function mount(){
    var nodes = document.querySelectorAll('.v6-scene[data-v6]');
    for(var i = 0; i < nodes.length; i++){
      var el = nodes[i];
      if(el._v6Mounted) continue;
      el._v6Mounted = true;
      var id = el.getAttribute('data-v6');
      var tpl = TEMPLATES[id];
      if(!tpl) continue;
      el.innerHTML = '<div class="v6-stage"><div class="v6-layer">' + tpl() + '</div></div>';
      animateScene(el, id);

      // Subtle 3D parallax on parent card pointer move
      var card = el.closest('.kc-c');
      if(card && !reduce){
        (function(c, l){
          c.addEventListener('pointermove', function(e){
            var r = c.getBoundingClientRect();
            var px = ((e.clientX - r.left) / r.width - 0.5) * 2;
            var py = ((e.clientY - r.top) / r.height - 0.5) * 2;
            l.style.setProperty('--v6-px', px.toFixed(3));
            l.style.setProperty('--v6-py', py.toFixed(3));
          });
          c.addEventListener('pointerleave', function(){
            l.style.setProperty('--v6-px', '0');
            l.style.setProperty('--v6-py', '0');
          });
        })(card, el.querySelector('.v6-layer'));
      }
    }
    fitAll();
  }

  window.KliqV6Scenes = { mount: mount, refit: fitAll };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  window.addEventListener('resize', function(){ setTimeout(fitAll, 80); });
  window.addEventListener('load', fitAll);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
})();
