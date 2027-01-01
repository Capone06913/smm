/* KLIQ V10 · 8 Studio-Grade 100% Light Scenes · Broad & Aesthetic Business Niches · Desktop+Mobile Site · Standalone Brandbook */
(function(){
  'use strict';
  var STAGE_SIZES = {
    '1': [780, 380],
    '4': [800, 380],
    '7': [600, 400],
    '5': [820, 380],
    '6': [820, 380],
    '2': [820, 380],
    '8': [820, 380],
    '3': [820, 380]
  };
  function fmtNum(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  var TEMPLATES = {
    // 1. ЯНДЕКС ПОИСК (780x380)
    '1': function(){
      return '<div class="v7-glow v9-s1-glow"></div>'
        + '<div class="v7-surf v9-s1-win">'
        + '  <div class="v9-s1-top"><div class="v9-s1-dots"><i></i><i></i><i></i></div>'
        + '    <div class="v9-s1-bar"><span class="v9-s1-ya">Я</span><span class="v9-s1-q"><span data-s1-q>студия красоты и ухода рядом</span><i class="v9-s1-car"></i></span><span class="v9-s1-btn" data-s1-btn>Найти</span></div></div>'
        + '  <div class="v9-s1-list">'
        + '    <div class="v9-s1-row" data-s1-r="0"><div class="v9-s1-fav">СК</div><div class="v9-s1-meta"><div class="v9-s1-url">salon-sadovaya.ru</div><div class="v9-s1-ttl">Салон красоты на Садовой</div><div class="v9-s1-stars"><b>★★★★★</b> 4,6 · 214 отзывов</div></div><span class="v9-s1-rk">#2</span></div>'
        + '    <div class="v9-s1-row" data-s1-r="1"><div class="v9-s1-fav">СУ</div><div class="v9-s1-meta"><div class="v9-s1-url">uhod-center.ru</div><div class="v9-s1-ttl">Студия ухода в центре</div><div class="v9-s1-stars"><b>★★★★☆</b> 4,4 · 98 отзывов</div></div><span class="v9-s1-rk">#3</span></div>'
        + '    <div class="v9-s1-row is-me" data-s1-r="2"><div class="v9-s1-fav">ВС</div><div class="v9-s1-meta"><div class="v9-s1-url">vasha-studiya.ru</div><div class="v9-s1-ttl">Ваша студия · запись онлайн</div><div class="v9-s1-stars"><b>★★★★★</b> 5,0 · 142 отзыва</div></div><span class="v9-s1-rk">ТОП-1</span></div>'
        + '  </div>'
        + '</div>'
        + '<div class="v9-ripple" data-s1-rip style="left:506px;top:44px"></div>'
        + '<svg class="v9-cursor" data-s1-cur viewBox="0 0 24 24" style="left:0;top:0"><path d="M4 3 L4 19 L8.5 14.8 L11.8 21 L14.6 19.6 L11.4 13.4 L17.6 13.1 Z" fill="#141413" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'
        + '<div class="v7-surf v9-s1-stat" data-s1-stat>'
        + '  <div class="v9-s1-st-hd"><span class="v9-s1-st-tag">Рост из поиска</span><span class="v9-s1-st-live"><i></i>Вверх</span></div>'
        + '  <div class="v9-s1-sv" data-s1-pct>+0%</div>'
        + '  <div class="v9-s1-sl">переходов · <b data-s1-leads>0</b> заявок/мес</div>'
        + '  <svg class="v9-s1-svg" viewBox="0 0 212 58">'
        + '    <defs><linearGradient id="v9g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF4D00" stop-opacity=".26"/><stop offset="100%" stop-color="#FF4D00" stop-opacity="0"/></linearGradient></defs>'
        + '    <path class="v9-s1-area" data-s1-area d="M2 52 C44 48, 78 37, 116 26 C152 16, 180 9, 208 4 L208 58 L2 58 Z" fill="url(#v9g1)"/>'
        + '    <path class="v9-s1-path" data-s1-path d="M2 52 C44 48, 78 37, 116 26 C152 16, 180 9, 208 4"/>'
        + '    <circle class="v9-s1-dot" data-s1-dot cx="208" cy="4" r="4.5" fill="#FF4D00" stroke="#fff" stroke-width="2.2"/>'
        + '  </svg>'
        + '</div>';
    },

    // 2. ЯНДЕКС КАРТЫ (800x380) — точные координаты маршрута 900x675 сохранены
    '4': function(){
      return '<div class="v9-s2-wrap" data-s2-wrap>'
        + '<svg class="v9-s2-svg" viewBox="0 0 900 675" preserveAspectRatio="xMidYMid slice">'
        + '  <defs>'
        + '    <linearGradient id="v8pinG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FF7828"/><stop offset="100%" stop-color="#E63E00"/></linearGradient>'
        + '    <filter id="v8pinSh" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="10" stdDeviation="6" flood-color="#141413" flood-opacity=".35"/></filter>'
        + '  </defs>'
        + '  <image href="assets/v7-3d-map.webp" x="0" y="0" width="900" height="675" preserveAspectRatio="none"/>'
        + '  <path class="v9-s2-rglow" data-s2-rg d="M 153 196 L 424 357 Q 441 371 457 355 L 510 312 Q 523 302 542 301 L 738 300"/>'
        + '  <path class="v9-s2-route" data-s2-r d="M 153 196 L 424 357 Q 441 371 457 355 L 510 312 Q 523 302 542 301 L 738 300"/>'
        + '  <path class="v9-s2-route-hi" data-s2-rh d="M 153 196 L 424 357 Q 441 371 457 355 L 510 312 Q 523 302 542 301 L 738 300"/>'
        + '  <circle data-s2-start cx="153" cy="196" r="10" fill="#1D4ED8" stroke="#fff" stroke-width="4.5" style="opacity:0;transition:opacity .3s ease"/>'
        + '  <g data-s2-nav transform="translate(153,196) rotate(31)" style="opacity:0;transition:opacity .25s ease">'
        + '    <circle r="15" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="4"/>'
        + '    <polygon points="8,0 -5,-6 -2,0 -5,6" fill="#1D4ED8"/>'
        + '  </g>'
        + '  <g data-s2-pin-wrap style="opacity:0;transition:opacity .35s ease">'
        + '    <ellipse cx="738" cy="302" rx="18" ry="7" fill="rgba(20,20,19,.28)"/>'
        + '    <circle class="v9-s2-ripple" cx="738" cy="300" r="24"/>'
        + '    <circle class="v9-s2-ripple r2" cx="738" cy="300" r="24"/>'
        + '    <g class="v9-s2-pin-g" data-s2-pin filter="url(#v8pinSh)" transform="translate(738,300)">'
        + '      <path d="M 0 0 C -18 -24, -28 -36, -28 -52 A 28 28 0 1 1 28 -52 C 28 -36, 18 -24, 0 0 Z" fill="url(#v8pinG)" stroke="#fff" stroke-width="3.5"/>'
        + '      <circle cx="0" cy="-52" r="10.5" fill="#FFFFFF"/>'
        + '    </g>'
        + '  </g>'
        + '</svg>'
        + '<div class="v9-s2-search" data-s2-search>'
        + '  <span class="v9-s2-ypin"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M10 1.5C6.4 1.5 3.5 4.4 3.5 8c0 4.6 6.5 10.5 6.5 10.5S16.5 12.6 16.5 8c0-3.6-2.9-6.5-6.5-6.5zm0 8.8a2.3 2.3 0 1 1 0-4.6 2.3 2.3 0 0 1 0 4.6z" fill="#FF3B30"/></svg></span>'
        + '  <span class="v9-s2-sq"><span data-s2-q></span><i class="v9-s2-car"></i></span>'
        + '  <span class="v9-s2-mag"><svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="#6B6E75" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="9" r="5.5"/><path d="M13.5 13.5L17 17"/></svg></span>'
        + '</div>'
        + '<div class="v9-s2-navpill" data-s2-navpill><i></i><span>Маршрут построен · <b>4 мин · 1,8 км</b></span></div>'
        + '<div class="v9-s2-toast" data-s2-toast><i></i><span>+1 клиент едет к вам</span></div>'
        + '<div class="v9-s2-card" data-s2-card>'
        + '  <div class="v9-s2-av">ВС</div>'
        + '  <div class="v9-s2-info"><div class="v9-s2-name">Ваша студия</div><div class="v9-s2-sub"><b>★★★★★</b> 5,0 (142) · <em>Открыто</em></div></div>'
        + '  <div class="v9-s2-go" data-s2-gobtn>Маршрут →</div>'
        + '</div></div>';
    },

    // 3. АВИТО ПОД КЛЮЧ (600x400) — живой диалог без задержек, интерьер/мебель для дома и студий
    '7': function(){
      return '<div class="v7-surf v7-s3-left">'
        + '  <div class="v7-s3-brand"><div class="v7-s3-bl"><span class="v7-av-logo"><i></i><i></i><i></i><i></i></span><span>Авито</span></div><span class="v7-s3-x3">×3 просмотров</span></div>'
        + '  <div class="v7-s3-photo"><img src="assets/v7-3d-avito-cover.webp" alt=""><span class="v7-s3-topb" data-s3-top>● В топе выдачи</span></div>'
        + '  <div class="v7-s3-ttl">Дизайн и мебель для дома и студий</div>'
        + '  <div class="v7-s3-price">от 18 900 ₽</div>'
        + '  <div class="v7-s3-ver">✓ Документы проверены</div>'
        + '  <div class="v7-s3-views"><span>Просмотры за неделю</span><b data-s3-v>↑ 1 436</b></div></div>'
        + '<div class="v7-surf v7-s3-chat">'
        + '  <div class="v7-s3-chd"><div class="v7-s3-cav">АН</div><div><b>Анна · клиент</b><em>● онлайн</em></div></div>'
        + '  <div class="v7-s3-msgs">'
        + '    <div class="v7-msg v7-msg-in" data-s3-m1>Добрый день! Хочу обновить интерьер студии, когда обсудим?</div>'
        + '    <div class="v7-typ v7-typ-out" data-s3-t1><i></i><i></i><i></i></div>'
        + '    <div class="v7-msg v7-msg-out" data-s3-m2>Здравствуйте! Свободно завтра в 14:00. Покажем варианты и расчёт<span class="v7-msg-chk">✓✓</span></div>'
        + '    <div class="v7-typ" data-s3-t2><i></i><i></i><i></i></div>'
        + '    <div class="v7-msg v7-msg-in" data-s3-m3>Отлично, записывайте на 14:00! Фото помещения скинула</div>'
        + '  </div>'
        + '  <div class="v8-s3-ok" data-s3-ok>✓ Встреча подтверждена · Завтра в 14:00</div></div>';
    },

    // 4. СОЦСЕТИ ПОД КЛЮЧ (820x380) — 3-колоночная студийная композиция (кофейня / студия)
    '5': function(){
      return '<div class="v9-s4-grid">'
        + '  <div class="v9-s4-col">'
        + '    <div class="v7-surf v9-s4-card v9-s4-dzen" data-s4-c1>'
        + '      <div class="v9-s4-chd"><span class="v9-s4-bdg v9-b-dz">Дзен</span><span class="v9-s4-sub">Статья</span><span class="v9-s4-grn">+41%</span></div>'
        + '      <div class="v9-s4-dttl">Как запустить уютную студию с нуля</div>'
        + '      <div class="v9-s4-dmet"><b data-s4-reads>0</b><span>дочитываний</span></div>'
        + '    </div>'
        + '    <div class="v7-surf v9-s4-card v9-s4-reach" data-s4-c2>'
        + '      <div class="v9-s4-rl">Охват за неделю</div>'
        + '      <div class="v9-s4-rv"><b data-s4-reach>11 600</b><em>+64%</em></div>'
        + '      <svg class="v9-s4-svg" viewBox="0 0 184 36">'
        + '        <defs><linearGradient id="v9g4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF4D00" stop-opacity=".22"/><stop offset="100%" stop-color="#FF4D00" stop-opacity="0"/></linearGradient></defs>'
        + '        <path d="M2 31 C36 29, 64 23, 98 18 C132 13, 158 7, 180 3 L180 36 L2 36 Z" fill="url(#v9g4)"/>'
        + '        <path class="v9-s4-path" data-s4-path d="M2 31 C36 29, 64 23, 98 18 C132 13, 158 7, 180 3"/>'
        + '        <circle cx="180" cy="3" r="3.5" fill="#FF4D00" stroke="#fff" stroke-width="1.8"/>'
        + '      </svg>'
        + '      <div class="v9-s4-plats"><i style="background:#0077FF">VK</i><i style="background:#2AABEE">Telegram</i><i style="background:#141413">Дзен</i></div>'
        + '    </div>'
        + '  </div>'
        + '  <div class="v9-s4-phone" data-s4-phone>'
        + '    <div class="v9-s4-notch"></div>'
        + '    <div class="v9-s4-phd"><div class="v9-s4-pav">ВБ</div><div class="v9-s4-pinfo"><b>Ваш бренд · Студия</b><span>2 часа назад · кейс</span></div><span class="v9-s4-pchk">✓</span></div>'
        + '    <div class="v9-s4-photo"><img src="assets/v8-social-case.webp" alt=""><span class="v9-s4-ptag">Кейс · 21 день</span></div>'
        + '    <div class="v9-s4-pcap">Как мы оформили витрину и запустили новую коллекцию</div>'
        + '    <div class="v9-s4-pstats">'
        + '      <span class="is-like">♥ <b data-s4-lk>0</b></span>'
        + '      <span>💬 <b data-s4-cm>0</b></span>'
        + '      <span>↗ <b data-s4-rp>0</b></span>'
        + '      <span class="v9-s4-vw">👁 <b data-s4-vw>0</b></span>'
        + '    </div>'
        + '  </div>'
        + '  <div class="v9-s4-col">'
        + '    <div class="v7-surf v9-s4-card v9-s4-tg" data-s4-c3>'
        + '      <div class="v9-s4-chd"><span class="v9-s4-tgic">TG</span><b>Telegram-канал</b></div>'
        + '      <div class="v9-s4-tgsub"><b data-s4-subs>+0</b> <span>подписчиков за неделю</span></div>'
        + '      <div class="v9-s4-reac"><span>🔥 <b data-s4-r1>48</b></span><span>👍 <b data-s4-r2>31</b></span></div>'
        + '    </div>'
        + '    <div class="v7-surf v9-s4-card v9-s4-lead" data-s4-c4>'
        + '      <div class="v9-s4-lhd"><span class="v9-s4-lav">АН</span><div><b>Анна · Telegram</b><span>только что</span></div></div>'
        + '      <p class="v9-s4-ltxt">Здравствуйте! Увидела ваш кейс, сколько стоит ведение?</p>'
        + '      <div class="v9-s4-lok">✓ Заявка из контента</div>'
        + '    </div>'
        + '  </div>'
        + '</div>';
    },

    // 5. PR И ГОЛОС В СМИ (820x380)
    '6': function(){
      return '<div class="v9-s5-grid">'
        + '  <div class="v9-s5-steps">'
        + '    <div class="v9-s5-line"></div>'
        + '    <div class="v7-surf v9-s5-step" data-s5-st="0"><span class="v9-s5-num">01</span><div><b>Запрос редакции</b><span>Ищем эксперта по рынку</span></div></div>'
        + '    <div class="v7-surf v9-s5-step" data-s5-st="1"><span class="v9-s5-num">02</span><div><b>Ваш комментарий</b><span>Готовим текст от вашего имени</span></div></div>'
        + '    <div class="v7-surf v9-s5-step" data-s5-st="2"><span class="v9-s5-num">03</span><div><b>Выход статьи</b><span>Публикация в СМИ без оплаты рекламы</span></div></div>'
        + '  </div>'
        + '  <div class="v9-s5-right">'
        + '    <div class="v7-surf v9-s5-art" data-s5-art>'
        + '      <div class="v9-s5-mast">'
        + '        <div class="v9-s5-pubs"><b>РБК</b><i>·</i><b>VC.ru</b><i>·</i><span>Деловые медиа</span></div>'
        + '        <span class="v9-s5-rub">ЭКСПЕРТНОЕ МНЕНИЕ</span>'
        + '      </div>'
        + '      <div class="v9-s5-hl">Как локальному бренду стать узнаваемым без переплат за рекламу</div>'
        + '      <div class="v9-s5-quote" data-s5-quote>'
        + '        <div class="v9-s5-qhd"><span class="v9-s5-qav">ВБ</span><div><b>Ваш бренд</b><span>основатель</span></div></div>'
        + '        <p>«Когда бренд системно делится опытом в медиа и соцсетях, клиенты приходят уже с доверием и не торгуются по цене».</p>'
        + '      </div>'
        + '      <div class="v9-s5-foot">'
        + '        <div class="v9-s5-reads">Прочтений: <b data-s5-reads>0</b></div>'
        + '        <span class="v9-s5-free">✓ Вышло бесплатно</span>'
        + '      </div>'
        + '    </div>'
        + '    <div class="v7-surf v9-s5-lead" data-s5-lead>'
        + '      <div class="v9-s5-lt"><i></i><b>Входящий запрос</b></div>'
        + '      <p>Читали ваш комментарий в СМИ, хотим обсудить проект</p>'
        + '    </div>'
        + '  </div>'
        + '</div>';
    },

    // 6. САЙТ ПОД КЛЮЧ (820x380) — ОТДЕЛЬНАЯ УСЛУГА: ПК-версия в браузере + Адаптивный смартфон
    '2': function(){
      return '<div class="v10-s6-grid">'
        + '  <div class="v7-surf v10-s6-browser">'
        + '    <div class="v10-s6-btop">'
        + '      <div class="v10-s6-dots"><i></i><i></i><i></i></div>'
        + '      <div class="v10-s6-url"><span>🔒</span> ваш-бренд.рф</div>'
        + '    </div>'
        + '    <div class="v10-s6-page" data-s6-page>'
        + '      <div class="v10-s6-nav">'
        + '        <div class="v10-s6-logo"><i></i><span>ВАШ БРЕНД</span></div>'
        + '        <div class="v10-s6-links"><span>Услуги</span><span>Кейсы</span><span>Отзывы</span></div>'
        + '      </div>'
        + '      <div class="v10-s6-hero">'
        + '        <div class="v10-s6-hcopy">'
        + '          <h4>Бренд, которому доверяют с первого экрана</h4>'
        + '          <p>Эстетичный сайт, с которого удобно записаться или оставить заявку</p>'
        + '          <span class="v10-s6-cta" data-s6-cta>Оставить заявку →</span>'
        + '        </div>'
        + '        <div class="v10-s6-himg"><img src="assets/v8-social-case.webp" alt=""></div>'
        + '      </div>'
        + '      <div class="v10-s6-cards">'
        + '        <div class="v10-s6-mini"><b>Портфолио</b><span>Живые кейсы с цифрами</span></div>'
        + '        <div class="v10-s6-mini"><b>Отзывы 5,0 ★</b><span>142 довольных клиента</span></div>'
        + '      </div>'
        + '    </div>'
        + '  </div>'
        + '  <div class="v10-s6-mobcol">'
        + '    <div class="v10-s6-phone" data-s6-phone>'
        + '      <div class="v10-s6-pscr">'
        + '        <div class="v10-s6-notch"></div>'
        + '        <div class="v10-s6-mhd"><span class="v10-s6-mlogo"><i></i>ВАШ БРЕНД</span><span class="v10-s6-mbur"><i></i><i></i></span></div>'
        + '        <div class="v10-s6-mimg"><img src="assets/v8-social-case.webp" alt=""></div>'
        + '        <div class="v10-s6-mttl">Бренд, которому доверяют</div>'
        + '        <div class="v10-s6-msub">Удобная запись и каталог услуг с телефона</div>'
        + '        <div class="v10-s6-mcta" data-s6-mcta>Оставить заявку →</div>'
        + '      </div>'
        + '      <div class="v10-s6-toast" data-s6-toast>'
        + '        <span class="v10-s6-tchk">✓</span>'
        + '        <div class="v10-s6-ttxt"><b>Новая заявка с сайта</b><span>2 мин назад · с телефона</span></div>'
        + '      </div>'
        + '    </div>'
        + '    <div class="v10-s6-badge">ПК + телефон · Готов за 14 дней</div>'
        + '  </div>'
        + '</div>';
    },

    // 7. БРЕНДБУК (820x380) — НОВАЯ ОТДЕЛЬНАЯ УСЛУГА: понятно за 2 секунды, что это и зачем бизнесу
    '8': function(){
      return '<div class="v10-s8-grid">'
        + '  <div class="v7-surf v10-s8-rules">'
        + '    <div class="v10-s8-rhd"><b>Правила вашего бренда</b><span>Гайд</span></div>'
        + '    <div class="v10-s8-blk" data-s8-b="0">'
        + '      <div class="v10-s8-row">'
        + '        <div class="v10-s8-markbox">'
        + '          <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">'
        + '            <path d="M8 21 A12 12 0 0 1 32 21 Z" fill="#B66E50"/>'
        + '            <path d="M20 21 L20 35 A10 10 0 0 0 30 25 A7 7 0 0 0 20 21 Z" fill="#3A3B3D"/>'
        + '            <circle cx="20" cy="21" r="15" fill="none" stroke="#B66E50" stroke-width=".6" stroke-dasharray="2 2" opacity=".45"/>'
        + '          </svg>'
        + '        </div>'
        + '        <div class="v10-s8-btxt"><b>Логотип и знак</b><span>Узнаваемая эмблема на любой носитель</span></div>'
        + '      </div>'
        + '    </div>'
        + '    <div class="v10-s8-blk" data-s8-b="1">'
        + '      <div class="v10-s8-palhd"><b>Палитра цветов</b><span>4 фирменных оттенка</span></div>'
        + '      <div class="v10-s8-sws">'
        + '        <div class="v10-s8-sw" data-s8-sw="0" style="background:#EDE4D8"></div>'
        + '        <div class="v10-s8-sw" data-s8-sw="1" style="background:#D7C2AA"></div>'
        + '        <div class="v10-s8-sw" data-s8-sw="2" style="background:#B66E50"></div>'
        + '        <div class="v10-s8-sw" data-s8-sw="3" style="background:#3A3B3D"></div>'
        + '      </div>'
        + '    </div>'
        + '    <div class="v10-s8-blk" data-s8-b="2">'
        + '      <div class="v10-s8-row">'
        + '        <div class="v10-s8-aa">Aa</div>'
        + '        <div class="v10-s8-btxt"><b>Шрифты и стиль</b><span>Единый вид всех макетов и постов</span></div>'
        + '      </div>'
        + '    </div>'
        + '  </div>'
        + '  <div class="v10-s8-right">'
        + '    <div class="v7-surf v10-s8-photo">'
        + '      <img src="assets/v10-brandbook-lifestyle.webp" alt="">'
        + '      <span class="v10-s8-ptop">Один стиль на всём</span>'
        + '      <div class="v10-s8-tags">'
        + '        <span class="v10-s8-tag" data-s8-tag="0">Упаковка и стаканчик</span>'
        + '        <span class="v10-s8-tag" data-s8-tag="1">Визитки и меню</span>'
        + '        <span class="v10-s8-tag" data-s8-tag="2">Соцсети и вывеска</span>'
        + '      </div>'
        + '    </div>'
        + '    <div class="v7-surf v10-s8-res">'
        + '      <div class="v10-s8-reshd"><b>Вас узнают с первого взгляда</b><span class="v10-s8-ok">✓ Гайд для печати и дизайна</span></div>'
        + '      <p>Единый стиль в упаковке, визитках и соцсетях — дороже чек и больше доверия</p>'
        + '    </div>'
        + '  </div>'
        + '</div>';
    },

    // 8. МАРКЕТИНГ ПОД КЛЮЧ (820x380) — 100% СВЕТЛАЯ ТЕМА
    '3': function(){
      return '<div class="v9-s7-grid v11-mk">'
        + '  <div class="v9-s7-left">'
        + '    <div class="v7-surf v9-s7-row" data-s7-ch="0"><span class="v9-s7-ic" style="background:#EB2F06;color:#fff">Я</span><b>Яндекс Поиск</b><span class="v9-s7-cnt">+14</span></div>'
        + '    <div class="v7-surf v9-s7-row" data-s7-ch="1"><span class="v9-s7-ic" style="background:#FF5400;color:#fff">●</span><b>Яндекс Карты</b><span class="v9-s7-cnt">+11</span></div>'
        + '    <div class="v7-surf v9-s7-row" data-s7-ch="2"><span class="v9-s7-ic v9-s7-av"><i></i><i></i><i></i><i></i></span><b>Авито</b><span class="v9-s7-cnt">+18</span></div>'
        + '    <div class="v7-surf v9-s7-row" data-s7-ch="3"><span class="v9-s7-ic" style="background:#0077FF;color:#fff">VK</span><b>Соцсети</b><span class="v9-s7-cnt">+9</span></div>'
        + '    <div class="v7-surf v9-s7-row" data-s7-ch="4"><span class="v9-s7-ic" style="background:#16256B;color:#fff;font-size:9.5px">СМИ</span><b>PR в СМИ</b><span class="v9-s7-cnt">+7</span></div>'
        + '  </div>'
        + '  <div class="v9-s7-rails">'
        + '    <div class="v9-s7-rail" data-s7-rail="0"><i></i></div>'
        + '    <div class="v9-s7-rail" data-s7-rail="1"><i></i></div>'
        + '    <div class="v9-s7-rail" data-s7-rail="2"><i></i></div>'
        + '    <div class="v9-s7-rail" data-s7-rail="3"><i></i></div>'
        + '    <div class="v9-s7-rail" data-s7-rail="4"><i></i></div>'
        + '  </div>'
        + '  <div class="v7-surf v9-s7-hub">'
        + '    <div class="v9-s7-hhd"><span class="v9-s7-htag">Единый поток · все каналы</span><span class="v9-s7-up" data-s7-pct>+38% за месяц</span></div>'
        + '    <div class="v9-s7-big"><b data-s7-num>14</b><em>заявок / нед</em></div>'
        + '    <svg class="v9-s7-svg" viewBox="0 0 340 76">'
        + '      <defs>'
        + '        <linearGradient id="v11mkGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF5B02" stop-opacity=".28"/><stop offset="100%" stop-color="#FF5B02" stop-opacity=".02"/></linearGradient>'
        + '      </defs>'
        + '      <line x1="4" y1="68" x2="334" y2="68" stroke="rgba(20,20,19,.08)" stroke-width="1"/>'
        + '      <line x1="4" y1="38" x2="334" y2="38" stroke="rgba(20,20,19,.06)" stroke-width="1" stroke-dasharray="3 4"/>'
        + '      <path data-s7-area d="M4 66 L4 74 L4 74 Z" fill="url(#v11mkGrad)"/>'
        + '      <path class="v9-s7-path" data-s7-path d="M4 66" stroke="#FF5B02" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
        + '      <circle data-s7-dot cx="4" cy="66" r="5.5" fill="#FF5B02" stroke="#FFFFFF" stroke-width="2.5"/>'
        + '    </svg>'
        + '    <div class="v9-s7-feed" data-s7-feed>'
        + '      <div class="v9-s7-ev" data-s7-ev="0"><span class="v9-s7-pill" style="background:#FEECE8;color:#C82300">Поиск</span><em>Запись в студию красоты</em><span>сейчас</span></div>'
        + '      <div class="v9-s7-ev" data-s7-ev="1"><span class="v9-s7-pill" style="background:#FFF0E5;color:#D94800">Карты</span><em>Маршрут в кофейню</em><span>2 мин</span></div>'
        + '      <div class="v9-s7-ev" data-s7-ev="2"><span class="v9-s7-pill" style="background:#E6F6FF;color:#0070B8">Авито</span><em>Заявка на дизайн интерьера</em><span>4 мин</span></div>'
        + '      <div class="v9-s7-ev" data-s7-ev="3"><span class="v9-s7-pill" style="background:#EBF3FF;color:#0057CC">Соцсети</span><em>Запрос прайса из Telegram</em><span>6 мин</span></div>'
        + '    </div>'
        + '  </div>'
        + '</div>';
    }
  };

  function clearTimers(root){
    if(root._v9Timers){ root._v9Timers.forEach(clearTimeout); }
    if(root._v9Intervals){ root._v9Intervals.forEach(clearInterval); }
    if(root._v9Rafs){ root._v9Rafs.forEach(cancelAnimationFrame); }
    root._v9Timers = [];
    root._v9Intervals = [];
    root._v9Rafs = [];
  }

  function startScene(root, id){
    clearTimers(root);
    function later(fn, ms){ var t = setTimeout(fn, ms); root._v9Timers.push(t); return t; }
    function every(fn, ms){ var iv = setInterval(fn, ms); root._v9Intervals.push(iv); return iv; }
    function animVal(from, to, dur, onTick){
      var t0 = performance.now();
      function step(now){
        var p = Math.min(1, (now - t0) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        onTick(from + (to - from) * e);
        if(p < 1){
          var rid = requestAnimationFrame(step);
          root._v9Rafs.push(rid);
        }
      }
      var r0 = requestAnimationFrame(step);
      root._v9Rafs.push(r0);
    }

    // 1. ЯНДЕКС ПОИСК (~7.0s)
    if(id === '1'){
      var qEl = root.querySelector('[data-s1-q]');
      var btn = root.querySelector('[data-s1-btn]');
      var cur = root.querySelector('[data-s1-cur]');
      var rip = root.querySelector('[data-s1-rip]');
      var stat = root.querySelector('[data-s1-stat]');
      var pctEl = root.querySelector('[data-s1-pct]');
      var leadsEl = root.querySelector('[data-s1-leads]');
      var pathEl = root.querySelector('[data-s1-path]');
      var rows = root.querySelectorAll('[data-s1-r]');
      var query = 'студия красоты и ухода рядом';
      var Y = [0, 86, 172];
      var pathLen = pathEl ? pathEl.getTotalLength() : 260;

      function setOrder(o, dim){
        for(var i = 0; i < 3; i++){
          rows[i].style.transform = 'translateY(' + Y[o[i]] + 'px)';
          rows[i].classList.toggle('is-dim', !!(dim && i !== 2));
          rows[i].classList.toggle('is-shine', !!(dim && i === 2));
        }
      }
      function play1(){
        setOrder([0, 1, 2], false);
        stat.classList.remove('is-on');
        if(pctEl) pctEl.textContent = '+0%';
        if(leadsEl) leadsEl.textContent = '0';
        if(pathEl){ pathEl.style.strokeDasharray = pathLen; pathEl.style.strokeDashoffset = pathLen; }
        cur.style.opacity = '0';
        cur.style.transform = 'translate(380px, 118px)';
        qEl.textContent = '';
        for(var c = 1; c <= query.length; c++){
          (function(n){ later(function(){ qEl.textContent = query.slice(0, n); }, 90 + n * 46); })(c);
        }
        later(function(){ cur.style.opacity = '1'; cur.style.transform = 'translate(506px, 44px)'; }, 1500);
        later(function(){
          btn.classList.add('is-hit');
          rip.classList.remove('is-pop'); void rip.offsetWidth; rip.classList.add('is-pop');
          later(function(){ btn.classList.remove('is-hit'); }, 180);
        }, 2050);
        later(function(){ setOrder([1, 2, 0], true); cur.style.opacity = '0'; }, 2400);
        later(function(){
          stat.classList.add('is-on');
          animVal(0, 1, 1850, function(v){
            if(pctEl) pctEl.textContent = '+' + Math.round(v * 184) + '%';
            if(leadsEl) leadsEl.textContent = String(Math.round(v * 38));
            if(pathEl) pathEl.style.strokeDashoffset = (pathLen * (1 - v)).toFixed(1);
          });
        }, 2800);
      }
      if(reduce){
        qEl.textContent = query; setOrder([1, 2, 0], true); stat.classList.add('is-on');
        if(pctEl) pctEl.textContent = '+184%'; if(leadsEl) leadsEl.textContent = '38';
        if(pathEl) pathEl.style.strokeDashoffset = '0';
      } else { play1(); every(play1, 7000); }
    }

    // 2. ЯНДЕКС КАРТЫ (7.5s) — 4-актный сценарий по реальным дорогам
    if(id === '4'){
      var rMain = root.querySelector('[data-s2-r]');
      var rGlow = root.querySelector('[data-s2-rg]');
      var rHi = root.querySelector('[data-s2-rh]');
      var startDot = root.querySelector('[data-s2-start]');
      var nav = root.querySelector('[data-s2-nav]');
      var pinWrap = root.querySelector('[data-s2-pin-wrap]');
      var pin = root.querySelector('[data-s2-pin]');
      var searchBar = root.querySelector('[data-s2-search]');
      var qSpan = root.querySelector('[data-s2-q]');
      var navPill = root.querySelector('[data-s2-navpill]');
      var card = root.querySelector('[data-s2-card]');
      var goBtn = root.querySelector('[data-s2-gobtn]');
      var toast = root.querySelector('[data-s2-toast]');
      var mapQuery = 'студия красоты рядом';
      var len = rMain.getTotalLength();

      [rMain, rGlow, rHi].forEach(function(p){
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
      });

      if(reduce){
        [rMain, rGlow, rHi].forEach(function(p){ p.style.strokeDashoffset = '0'; });
        qSpan.textContent = mapQuery;
        searchBar.classList.add('is-on');
        navPill.classList.add('is-on');
        card.classList.add('is-on');
        toast.classList.add('is-on');
        startDot.style.opacity = '1';
        nav.style.opacity = '1';
        pinWrap.style.opacity = '1';
        var endPt = rMain.getPointAtLength(len);
        nav.setAttribute('transform', 'translate(' + endPt.x.toFixed(1) + ',' + endPt.y.toFixed(1) + ') rotate(0)');
      } else {
        var CYCLE = 7500;
        var t0 = performance.now();
        function stepMap(now){
          var e = (now - t0) % CYCLE;

          searchBar.classList.toggle('is-on', e > 80 && e < 7200);
          var typedChars = e < 240 ? 0 : Math.min(mapQuery.length, Math.floor((e - 240) / 62));
          qSpan.textContent = mapQuery.slice(0, typedChars);

          card.classList.toggle('is-on', e > 1650 && e < 7200);
          goBtn.classList.toggle('is-hit', e > 2150 && e < 2480);

          navPill.classList.toggle('is-on', e > 2450 && e < 7200);
          startDot.style.opacity = (e > 2500 && e < 7200) ? '1' : '0';

          var p = 0;
          if(e > 2650 && e < 5450){
            var raw = (e - 2650) / 2800;
            p = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
          } else if(e >= 5450 && e < 7200){
            p = 1;
          }
          var d = len * p;
          var off = (len - d).toFixed(1);
          rMain.style.strokeDashoffset = off;
          rGlow.style.strokeDashoffset = off;
          rHi.style.strokeDashoffset = off;

          nav.style.opacity = (e > 2650 && e < 7200) ? '1' : '0';
          var pt = rMain.getPointAtLength(d);
          var p0 = rMain.getPointAtLength(Math.max(0, d - 3));
          var p1 = rMain.getPointAtLength(Math.min(len, d + 3));
          var ang = Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180 / Math.PI;
          nav.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ',' + pt.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');

          var pinOn = e > 5300 && e < 7200;
          pinWrap.style.opacity = pinOn ? '1' : '0';
          pin.setAttribute('transform', pinOn ? 'translate(738,300) scale(1)' : 'translate(738,266) scale(.75)');

          toast.classList.toggle('is-on', e > 5600 && e < 7200);

          var rid = requestAnimationFrame(stepMap);
          root._v9Rafs.push(rid);
        }
        var rid0 = requestAnimationFrame(stepMap);
        root._v9Rafs.push(rid0);
      }
    }

    // 3. АВИТО ПОД КЛЮЧ (6.8s)
    if(id === '7'){
      var m1 = root.querySelector('[data-s3-m1]'), m2 = root.querySelector('[data-s3-m2]'), m3 = root.querySelector('[data-s3-m3]');
      var t1 = root.querySelector('[data-s3-t1]'), t2 = root.querySelector('[data-s3-t2]');
      var ok = root.querySelector('[data-s3-ok]'), vw = root.querySelector('[data-s3-v]'), topB = root.querySelector('[data-s3-top]');
      var views = 1436;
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

    // 4. СОЦСЕТИ ПОД КЛЮЧ (~7.0s)
    if(id === '5'){
      var c1 = root.querySelector('[data-s4-c1]'), c2 = root.querySelector('[data-s4-c2]');
      var c3 = root.querySelector('[data-s4-c3]'), c4 = root.querySelector('[data-s4-c4]');
      var phone = root.querySelector('[data-s4-phone]');
      var readsEl = root.querySelector('[data-s4-reads]'), reachEl = root.querySelector('[data-s4-reach]');
      var lkEl = root.querySelector('[data-s4-lk]'), cmEl = root.querySelector('[data-s4-cm]');
      var rpEl = root.querySelector('[data-s4-rp]'), vwEl = root.querySelector('[data-s4-vw]');
      var subsEl = root.querySelector('[data-s4-subs]');
      var path4 = root.querySelector('[data-s4-path]');
      var p4Len = path4 ? path4.getTotalLength() : 200;

      function play4(){
        [c1, c2, c3, c4, phone].forEach(function(el){ el.classList.remove('is-on'); });
        readsEl.textContent = '0';
        reachEl.textContent = '11 600';
        lkEl.textContent = '0'; cmEl.textContent = '0'; rpEl.textContent = '0'; vwEl.textContent = '0';
        subsEl.textContent = '+0';
        if(path4){ path4.style.strokeDasharray = p4Len; path4.style.strokeDashoffset = p4Len; }

        later(function(){
          phone.classList.add('is-on');
          animVal(0, 1, 1800, function(v){
            lkEl.textContent = String(Math.round(v * 342));
            cmEl.textContent = String(Math.round(v * 28));
            rpEl.textContent = String(Math.round(v * 64));
            vwEl.textContent = fmtNum(Math.round(v * 6840));
          });
        }, 120);

        later(function(){
          c1.classList.add('is-on');
          animVal(0, 4820, 1450, function(v){ readsEl.textContent = fmtNum(v); });
        }, 620);

        later(function(){
          c2.classList.add('is-on');
          animVal(0, 1, 1550, function(v){
            reachEl.textContent = fmtNum(11600 + v * 7520);
            if(path4) path4.style.strokeDashoffset = (p4Len * (1 - v)).toFixed(1);
          });
        }, 1150);

        later(function(){
          c3.classList.add('is-on');
          animVal(0, 34, 1100, function(v){ subsEl.textContent = '+' + Math.round(v); });
        }, 1800);

        later(function(){
          c4.classList.add('is-on');
        }, 2550);
      }

      if(reduce){
        [c1, c2, c3, c4, phone].forEach(function(el){ el.classList.add('is-on'); });
        readsEl.textContent = '4 820'; reachEl.textContent = '19 120';
        lkEl.textContent = '342'; cmEl.textContent = '28'; rpEl.textContent = '64'; vwEl.textContent = '6 840';
        subsEl.textContent = '+34';
        if(path4) path4.style.strokeDashoffset = '0';
      } else { play4(); every(play4, 7000); }
    }

    // 5. PR И ГОЛОС В СМИ (~7.2s)
    if(id === '6'){
      var steps = root.querySelectorAll('[data-s5-st]');
      var art = root.querySelector('[data-s5-art]');
      var quote = root.querySelector('[data-s5-quote]');
      var reads5 = root.querySelector('[data-s5-reads]');
      var lead5 = root.querySelector('[data-s5-lead]');

      function setStep(idx){
        for(var i = 0; i < steps.length; i++){
          steps[i].classList.toggle('is-on', i === idx);
          steps[i].classList.toggle('is-done', i < idx);
        }
      }
      function play5(){
        setStep(0);
        art.classList.remove('is-on');
        quote.classList.remove('is-hi');
        lead5.classList.remove('is-on');
        reads5.textContent = '0';

        later(function(){ art.classList.add('is-on'); }, 220);
        later(function(){
          setStep(1);
          quote.classList.add('is-hi');
        }, 1450);
        later(function(){
          setStep(2);
          animVal(0, 14950, 1650, function(v){ reads5.textContent = fmtNum(v); });
        }, 2850);
        later(function(){
          lead5.classList.add('is-on');
        }, 3950);
      }

      if(reduce){
        setStep(2); art.classList.add('is-on'); quote.classList.add('is-hi'); lead5.classList.add('is-on');
        reads5.textContent = '14 950';
      } else { play5(); every(play5, 7200); }
    }

    // 6. САЙТ ПОД КЛЮЧ (~7.0s) — ПК-версия + Адаптив на смартфоне + всплывающая заявка
    if(id === '2'){
      var cta = root.querySelector('[data-s6-cta]');
      var mcta = root.querySelector('[data-s6-mcta]');
      var page = root.querySelector('[data-s6-page]');
      var phone6 = root.querySelector('[data-s6-phone]');
      var toast6 = root.querySelector('[data-s6-toast]');

      function play6(){
        cta.classList.remove('is-pulse');
        mcta.classList.remove('is-pulse');
        page.classList.remove('is-float');
        phone6.classList.remove('is-lift');
        toast6.classList.remove('is-on');

        later(function(){ page.classList.add('is-float'); }, 650);
        later(function(){ cta.classList.add('is-pulse'); }, 1550);
        later(function(){ cta.classList.remove('is-pulse'); phone6.classList.add('is-lift'); }, 2600);
        later(function(){ mcta.classList.add('is-pulse'); }, 3200);
        later(function(){ mcta.classList.remove('is-pulse'); toast6.classList.add('is-on'); }, 3900);
        later(function(){ page.classList.remove('is-float'); phone6.classList.remove('is-lift'); }, 5800);
      }
      if(reduce){ toast6.classList.add('is-on'); }
      else { play6(); every(play6, 7000); }
    }

    // 7. БРЕНДБУК (~7.2s) — поочерёдная подсветка 3 правил бренда + живые свотчи + маркеры носителей
    if(id === '8'){
      var blks = root.querySelectorAll('[data-s8-b]');
      var sws = root.querySelectorAll('[data-s8-sw]');
      var tags = root.querySelectorAll('[data-s8-tag]');

      function hiBlk(idx){
        for(var i = 0; i < blks.length; i++) blks[i].classList.toggle('is-on', i === idx);
        for(var j = 0; j < tags.length; j++) tags[j].classList.toggle('is-on', j === idx);
      }
      function hiSw(idx){
        for(var i = 0; i < sws.length; i++) sws[i].classList.toggle('is-hi', i === idx);
      }
      function play8(){
        hiSw(-1);
        hiBlk(0);
        later(function(){ hiBlk(1); hiSw(0); }, 2100);
        later(function(){ hiSw(1); }, 2600);
        later(function(){ hiSw(2); }, 3100);
        later(function(){ hiSw(3); }, 3600);
        later(function(){ hiSw(-1); hiBlk(2); }, 4500);
      }
      if(reduce){ hiBlk(0); hiSw(2); }
      else { play8(); every(play8, 7200); }
    }

    // 8. МАРКЕТИНГ ПОД КЛЮЧ (~7.2s) — 100% СВЕТЛАЯ ТЕМА
    if(id === '3'){
      var chs = root.querySelectorAll('[data-s7-ch]');
      var rails = root.querySelectorAll('[data-s7-rail]');
      var evs = root.querySelectorAll('[data-s7-ev]');
      var numEl = root.querySelector('[data-s7-num]');
      var path7 = root.querySelector('[data-s7-path]');
      var area7 = root.querySelector('[data-s7-area]');
      var dot7 = root.querySelector('[data-s7-dot]');
      var pts7 = [[4,66],[74,56],[144,44],[216,28],[278,16],[332,8]];
      var steps7 = [
        { total: 14, seg: 1, ev: 0 },
        { total: 25, seg: 2, ev: 1 },
        { total: 43, seg: 3, ev: 2 },
        { total: 52, seg: 4, ev: 3 },
        { total: 59, seg: 5, ev: -1 }
      ];

      function drawCurve(progressSeg){
        var s = Math.max(0, Math.min(5, progressSeg));
        var whole = Math.floor(s);
        var rem = s - whole;
        var coords = [];
        for(var i = 0; i <= whole && i < pts7.length; i++) coords.push(pts7[i]);
        var lastPt = pts7[Math.min(whole, pts7.length - 1)];
        if(rem > 0.001 && whole < pts7.length - 1){
          var a = pts7[whole], b = pts7[whole + 1];
          lastPt = [a[0] + (b[0] - a[0]) * rem, a[1] + (b[1] - a[1]) * rem];
          coords.push(lastPt);
        }
        var dLine = coords.map(function(pt, i){ return (i === 0 ? 'M' : 'L') + pt[0].toFixed(1) + ' ' + pt[1].toFixed(1); }).join(' ');
        var dArea = dLine + ' L' + lastPt[0].toFixed(1) + ' 74 L4 74 Z';
        if(path7) path7.setAttribute('d', dLine);
        if(area7) area7.setAttribute('d', dArea);
        if(dot7){ dot7.setAttribute('cx', lastPt[0].toFixed(1)); dot7.setAttribute('cy', lastPt[1].toFixed(1)); }
      }

      function hiChannel(idx){
        for(var i = 0; i < chs.length; i++){
          chs[i].classList.toggle('is-hi', i === idx);
          chs[i].classList.toggle('is-done', idx >= 0 && i < idx);
          rails[i].classList.remove('is-fire');
          if(i === idx){
            void rails[i].offsetWidth;
            rails[i].classList.add('is-fire');
          }
        }
      }

      function play7(){
        hiChannel(-1);
        for(var j = 0; j < evs.length; j++){
          evs[j].classList.remove('is-on');
          evs[j].classList.remove('is-fresh');
        }
        numEl.textContent = '0';
        drawCurve(0);

        var prevTotal = 0;
        var prevSeg = 0;
        steps7.forEach(function(st, idx){
          var tFire = 120 + idx * 1000;
          var tArrive = tFire + 360;
          later(function(){ hiChannel(idx); }, tFire);
          later(function(){
            var fromVal = prevTotal, toVal = st.total;
            var fromS = prevSeg, toS = st.seg;
            prevTotal = toVal;
            prevSeg = toS;
            numEl.classList.remove('is-pop');
            void numEl.offsetWidth;
            numEl.classList.add('is-pop');
            animVal(0, 1, 400, function(v){
              numEl.textContent = String(Math.round(fromVal + (toVal - fromVal) * v));
              drawCurve(fromS + (toS - fromS) * v);
            });
            for(var k = 0; k < evs.length; k++) evs[k].classList.remove('is-fresh');
            if(st.ev >= 0 && evs[st.ev]) evs[st.ev].classList.add('is-on', 'is-fresh');
          }, tArrive);
        });
      }

      if(reduce){
        hiChannel(4);
        for(var k = 0; k < evs.length; k++) evs[k].classList.add('is-on');
        numEl.textContent = '59';
        drawCurve(5);
      } else {
        play7();
        every(play7, 6600);
      }
    }
  }

  function fitAll(){
    var nodes = document.querySelectorAll('.v7-scene[data-v7]');
    for(var i = 0; i < nodes.length; i++){
      var el = nodes[i], st = el.querySelector('.v7-stage');
      if(!st) continue;
      var id = el.getAttribute('data-v7');
      var sz = STAGE_SIZES[id] || [600, 400];
      var W = sz[0], H = sz[1];
      var cw = el.clientWidth, ch = el.clientHeight;
      if(!cw || !ch) continue;
      st.style.width = W + 'px';
      st.style.height = H + 'px';
      var s = Math.min(cw / W, ch / H);
      st.style.transform = 'translate(' + (-W * s / 2).toFixed(2) + 'px,' + (-H * s / 2).toFixed(2) + 'px) scale(' + s.toFixed(4) + ')';
    }
  }

  function mount(){
    var nodes = document.querySelectorAll('.v7-scene[data-v7]');
    for(var i = 0; i < nodes.length; i++){
      var el = nodes[i];
      if(el._v9Mounted) continue;
      el._v9Mounted = true;
      el.classList.remove('is-dark');
      var id = el.getAttribute('data-v7');
      var tpl = TEMPLATES[id];
      if(!tpl) continue;
      el.innerHTML = '<div class="v7-stage"><div class="v7-layer">' + tpl() + '</div></div>';
      el._v9Id = id;
      el._v9Live = false;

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
    watchScenes();
  }

  function sceneHost(el){
    return el.closest('.v7-panel, .kc-c, section, .v7-cinema') || el;
  }

  function setSceneLive(el, on){
    if(!el || !el._v9Id) return;
    if(on){
      if(el._v9Live) return;
      el._v9Live = true;
      el.classList.add('is-live');
      startScene(el, el._v9Id);
    }else if(el._v9Live){
      el._v9Live = false;
      el.classList.remove('is-live');
      clearTimers(el);
    }
  }

  function watchScenes(){
    var nodes = document.querySelectorAll('.v7-scene[data-v7]');
    if(!('IntersectionObserver' in window)){
      for(var i = 0; i < nodes.length; i++) setSceneLive(nodes[i], true);
      return;
    }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        var el = en.target._v9Scene || en.target;
        if(!el || !el._v9Id) return;
        setSceneLive(el, en.isIntersecting && !document.hidden);
      });
    }, { rootMargin: '80px 0px', threshold: 0.05 });
    for(var i = 0; i < nodes.length; i++){
      var host = sceneHost(nodes[i]);
      host._v9Scene = nodes[i];
      io.observe(host);
    }
    document.addEventListener('visibilitychange', function(){
      var live = document.visibilityState !== 'hidden';
      for(var j = 0; j < nodes.length; j++){
        var el = nodes[j];
        var r = el.getBoundingClientRect();
        var vis = r.bottom > 0 && r.top < (window.innerHeight || 0) && r.width > 0;
        setSceneLive(el, live && vis);
      }
    });
  }

  function restartPanel(panel){
    if(!panel) return;
    var el = panel.querySelector('.v7-scene[data-v7]');
    if(el){
      el._v9Live = false;
      setSceneLive(el, true);
    }
  }

  window.KliqV7Scenes = { mount: mount, refit: fitAll, restartPanel: restartPanel };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  window.addEventListener('resize', function(){ setTimeout(fitAll, 80); });
  window.addEventListener('load', fitAll);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
})();
