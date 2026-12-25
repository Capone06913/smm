/* KLIQ · Соцсети под ключ: интерактивный конфигуратор + HiDPI анимированный график */
(function(){
  'use strict';

  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Выпадающее меню Услуги */
  var hdr = document.querySelector('.hdr');
  var ddBtn = document.querySelector('.dd-b');
  if (hdr && ddBtn) {
    ddBtn.addEventListener('click', function(e){
      e.stopPropagation();
      hdr.classList.toggle('dd-open');
    });
    document.addEventListener('click', function(e){
      if (!hdr.contains(e.target)) hdr.classList.remove('dd-open');
    });
  }

  /* 2. Данные конфигуратора (цены строго из window.X / assets/xvol.js) */
  var X = window.X || {
    soc: {'1-8':52900,'1-12':61900,'1-20':81900,'2-8':57900,'2-12':68900,'2-20':92900,'3-8':62900,'3-12':74900,'3-20':103900,'4-8':66900,'4-12':81900,'4-20':114900},
    vid: {'0':0,'4':6900,'8':11900}
  };

  var PLATFORMS = {
    vk: { name: 'ВКонтакте', reachW: 1.0, leadW: 1.0 },
    tg: { name: 'Telegram',  reachW: 0.92, leadW: 1.12 },
    dz: { name: 'Дзен',      reachW: 1.28, leadW: 0.86 },
    ok: { name: 'Одноклассники', reachW: 0.78, leadW: 0.74 }
  };

  var VIDEO_MODES = {
    own:  { vidKey: '0',  reachM: 1.00, leadM: 1.00, label: 'с вашими фото и видео' },
    plan: { vidKey: '4',  reachM: 1.22, leadM: 1.16, label: '+ 4 ролика по короткому плану' },
    zero: { vidKey: '8',  reachM: 1.42, leadM: 1.32, label: '+ 8 роликов собираем с нуля' }
  };

  var PACE_MODES = {
    8:  { reachM: 0.84, leadM: 0.82, week: '2 раза в неделю' },
    12: { reachM: 1.00, leadM: 1.00, week: '3 раза в неделю' },
    20: { reachM: 1.34, leadM: 1.28, week: '5 раз в неделю' }
  };

  var MONTH_INFO = [
    { m: 'Месяц 1', stage: 'Упаковка, рубрики и первые публикации' },
    { m: 'Месяц 2', stage: 'Рост вовлечённости и первые обращения' },
    { m: 'Месяц 3', stage: 'Стабильный поток органики по графику' },
    { m: 'Месяц 4', stage: 'Усиление форматов, которые дают заявки' },
    { m: 'Месяц 5', stage: 'Узнаваемость и повторные касания' },
    { m: 'Месяц 6', stage: 'Системный поток заявок из соцсетей' }
  ];

  var state = {
    pl: { vk: true, tg: true, dz: false, ok: false },
    video: 'own',
    posts: 12
  };

  function fmt(n){
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
  }
  function plural(n, a, b, c){
    var m = n % 10, h = n % 100;
    return m === 1 && h !== 11 ? a : (m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c);
  }

  function tweenNum(el, target, prefix, suffix){
    if (!el) return;
    prefix = prefix || ''; suffix = suffix || '';
    if (RM) { el._val = target; el.textContent = prefix + fmt(target) + suffix; return; }
    var from = typeof el._val === 'number' ? el._val : target;
    if (el._target === target) return;
    el._target = target;
    cancelAnimationFrame(el._raf);
    var t0 = performance.now();
    function step(now){
      var p = Math.min(1, (now - t0) / 480);
      var e = 1 - Math.pow(1 - p, 3);
      var v = from + (target - from) * e;
      el._val = v;
      el.textContent = prefix + fmt(v) + suffix;
      if (p < 1) el._raf = requestAnimationFrame(step);
    }
    el._raf = requestAnimationFrame(step);
  }

  function computeMetrics(){
    var activeKeys = Object.keys(state.pl).filter(function(k){ return state.pl[k]; });
    var k = Math.max(1, activeKeys.length);
    var n = state.posts;
    var vm = VIDEO_MODES[state.video];
    var pm = PACE_MODES[n];

    var base = (X.soc && X.soc[k + '-' + n]) ? X.soc[k + '-' + n] : 68900;
    var vidAdd = (X.vid && X.vid[vm.vidKey]) ? X.vid[vm.vidKey] : 0;
    var totalPrice = base + vidAdd;

    var reachSum = 0, leadSum = 0;
    activeKeys.forEach(function(key){
      reachSum += PLATFORMS[key].reachW;
      leadSum += PLATFORMS[key].leadW;
    });

    /* Кривые роста за 6 месяцев (ориентир динамики) */
    var rScale = (0.65 + reachSum * 0.52) * vm.reachM * pm.reachM;
    var lScale = (0.60 + leadSum * 0.50) * vm.leadM * pm.leadM;

    var reachCurve = [0.22, 0.36, 0.54, 0.72, 0.87, 1.00].map(function(f, i){
      var boost = (i >= 2 && state.pl.dz) ? 1.08 : 1.0;
      return Math.round(28000 * rScale * f * boost);
    });
    var leadCurve = [0.16, 0.30, 0.49, 0.68, 0.86, 1.00].map(function(f){
      return Math.max(3, Math.round(26 * lScale * f));
    });

    return {
      k: k, n: n, totalPosts: k * n,
      totalPrice: totalPrice,
      vm: vm, pm: pm,
      reachCurve: reachCurve,
      leadCurve: leadCurve,
      reachTotal6: reachCurve.reduce(function(a,b){ return a+b; }, 0),
      leadM6: leadCurve[5]
    };
  }

  /* 3. HiDPI Canvas график с плавным морфингом, бликом и интерактивным тултипом */
  var canvas = document.getElementById('smmChart');
  var tip = document.getElementById('chartTip');
  var ctx = canvas ? canvas.getContext('2d') : null;

  var chart = {
    w: 0, h: 0, dpr: 2,
    curReach: [6000, 12000, 20000, 29000, 38000, 46000],
    fromReach: [6000, 12000, 20000, 29000, 38000, 46000],
    toReach: [6000, 12000, 20000, 29000, 38000, 46000],
    curLead: [4, 9, 15, 22, 29, 36],
    fromLead: [4, 9, 15, 22, 29, 36],
    toLead: [4, 9, 15, 22, 29, 36],
    morphStart: 0,
    morphDur: 560,
    hoverIdx: -1,
    glintT: 0
  };

  function resizeCanvas(){
    if (!canvas) return;
    var rect = canvas.parentElement.getBoundingClientRect();
    chart.w = Math.max(320, Math.round(rect.width));
    chart.h = Math.max(255, Math.round(rect.height));
    chart.dpr = Math.min(2, window.devicePixelRatio || 2);
    canvas.width = Math.round(chart.w * chart.dpr);
    canvas.height = Math.round(chart.h * chart.dpr);
    canvas.style.width = chart.w + 'px';
    canvas.style.height = chart.h + 'px';
  }

  function getPoints(values, maxVal, pad){
    var plotW = chart.w - pad.l - pad.r;
    var plotH = chart.h - pad.t - pad.b;
    return values.map(function(v, i){
      var x = pad.l + (plotW * i) / (values.length - 1);
      var norm = Math.max(0.03, Math.min(0.96, v / maxVal));
      var y = pad.t + plotH * (1 - norm);
      return { x: x, y: y, v: v };
    });
  }

  function drawSmoothPath(pts){
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i], p1 = pts[i + 1];
      var mx = (p0.x + p1.x) * 0.5;
      ctx.bezierCurveTo(mx, p0.y, mx, p1.y, p1.x, p1.y);
    }
  }

  function sampleBezierCurve(pts, t){
    var segs = pts.length - 1;
    var s = Math.min(segs - 0.0001, Math.max(0, t * segs));
    var i = Math.floor(s);
    var u = s - i;
    var p0 = pts[i], p1 = pts[i + 1];
    var mx = (p0.x + p1.x) * 0.5;
    var inv = 1 - u;
    var x = inv*inv*inv*p0.x + 3*inv*inv*u*mx + 3*inv*u*u*mx + u*u*u*p1.x;
    var y = inv*inv*inv*p0.y + 3*inv*inv*u*p0.y + 3*inv*u*u*p1.y + u*u*u*p1.y;
    return { x: x, y: y };
  }

  function drawChart(now){
    if (!ctx || !chart.w) return;
    var p = RM ? 1 : Math.min(1, (now - chart.morphStart) / chart.morphDur);
    var ease = 1 - Math.pow(1 - p, 3);

    for (var i = 0; i < 6; i++) {
      chart.curReach[i] = chart.fromReach[i] + (chart.toReach[i] - chart.fromReach[i]) * ease;
      chart.curLead[i]  = chart.fromLead[i]  + (chart.toLead[i]  - chart.fromLead[i])  * ease;
    }

    ctx.save();
    ctx.scale(chart.dpr, chart.dpr);
    ctx.clearRect(0, 0, chart.w, chart.h);

    var pad = { l: 46, r: 22, t: 24, b: 36 };
    var plotW = chart.w - pad.l - pad.r;
    var plotH = chart.h - pad.t - pad.b;

    /* Горизонтальная сетка */
    ctx.strokeStyle = 'rgba(13,13,13,0.065)';
    ctx.lineWidth = 1;
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillStyle = 'rgba(94,98,107,0.75)';
    ctx.textAlign = 'right';

    var maxReach = Math.max(40000, Math.ceil(Math.max.apply(null, chart.curReach) / 10000) * 11500);
    var maxLead  = Math.max(30, Math.ceil(Math.max.apply(null, chart.curLead) / 10) * 13);

    for (var g = 0; g <= 4; g++) {
      var gy = pad.t + (plotH * g) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.l, gy);
      ctx.lineTo(chart.w - pad.r, gy);
      ctx.stroke();

      var labelVal = Math.round(((4 - g) / 4) * maxReach / 1000);
      ctx.fillText(labelVal ? (labelVal + 'k') : '0', pad.l - 8, gy + 4);
    }

    /* Подписи месяцев */
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5E626B';
    ctx.font = '600 11.5px Inter, sans-serif';
    for (var m = 0; m < 6; m++) {
      var mx = pad.l + (plotW * m) / 5;
      ctx.fillStyle = (m === chart.hoverIdx) ? '#0D0D0D' : '#5E626B';
      ctx.font = (m === chart.hoverIdx) ? '800 11.5px Inter, sans-serif' : '600 11.5px Inter, sans-serif';
      ctx.fillText((m + 1) + ' мес', mx, chart.h - 12);
    }

    var reachPts = getPoints(chart.curReach, maxReach, pad);
    var leadPts  = getPoints(chart.curLead,  maxLead,  pad);

    /* Заливка под оранжевой кривой (Охваты) */
    drawSmoothPath(reachPts);
    ctx.lineTo(reachPts[5].x, pad.t + plotH);
    ctx.lineTo(reachPts[0].x, pad.t + plotH);
    ctx.closePath();
    var gradOr = ctx.createLinearGradient(0, pad.t, 0, pad.t + plotH);
    gradOr.addColorStop(0, 'rgba(255,85,0,0.24)');
    gradOr.addColorStop(0.65, 'rgba(255,85,0,0.06)');
    gradOr.addColorStop(1, 'rgba(255,85,0,0.0)');
    ctx.fillStyle = gradOr;
    ctx.fill();

    /* Заливка под синей кривой (Заявки) */
    drawSmoothPath(leadPts);
    ctx.lineTo(leadPts[5].x, pad.t + plotH);
    ctx.lineTo(leadPts[0].x, pad.t + plotH);
    ctx.closePath();
    var gradBl = ctx.createLinearGradient(0, pad.t + plotH * 0.25, 0, pad.t + plotH);
    gradBl.addColorStop(0, 'rgba(0,68,255,0.18)');
    gradBl.addColorStop(1, 'rgba(0,68,255,0.0)');
    ctx.fillStyle = gradBl;
    ctx.fill();

    /* Оранжевая линия + мягкое свечение */
    ctx.save();
    ctx.shadowColor = 'rgba(255,85,0,0.34)';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = '#FF5500';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    drawSmoothPath(reachPts);
    ctx.stroke();
    ctx.restore();

    /* Синяя линия */
    ctx.save();
    ctx.shadowColor = 'rgba(0,68,255,0.28)';
    ctx.shadowBlur = 8;
    ctx.strokeStyle = '#0044FF';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    drawSmoothPath(leadPts);
    ctx.stroke();
    ctx.restore();

    /* Бегущий световой импульс по оранжевой кривой */
    if (!RM) {
      chart.glintT = (now % 3400) / 3400;
      var gp = sampleBezierCurve(reachPts, chart.glintT);
      var glow = ctx.createRadialGradient(gp.x, gp.y, 1, gp.x, gp.y, 16);
      glow.addColorStop(0, 'rgba(255,255,255,0.95)');
      glow.addColorStop(0.35, 'rgba(255,85,0,0.55)');
      glow.addColorStop(1, 'rgba(255,85,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(gp.x, gp.y, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    /* Вертикальная направляющая при ховере */
    if (chart.hoverIdx >= 0) {
      var hx = reachPts[chart.hoverIdx].x;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(13,13,13,0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(hx, pad.t);
      ctx.lineTo(hx, pad.t + plotH);
      ctx.stroke();
      ctx.restore();
    }

    /* Узловые точки */
    function drawDots(pts, color){
      pts.forEach(function(pt, idx){
        var active = (idx === chart.hoverIdx || idx === 5);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, active ? 5.5 : 3.6, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = active ? 3 : 2.2;
        ctx.strokeStyle = color;
        ctx.stroke();
      });
    }
    drawDots(reachPts, '#FF5500');
    drawDots(leadPts, '#0044FF');

    ctx.restore();
    requestAnimationFrame(drawChart);
  }

  function updateUI(animateChart){
    var m = computeMetrics();

    tweenNum(document.getElementById('cfgPrice'), m.totalPrice, '', ' ₽');
    tweenNum(document.getElementById('kpiReach'), m.reachTotal6, '+', '');
    tweenNum(document.getElementById('kpiLeads'), m.leadM6, 'до ', ' / мес');

    var metaEl = document.getElementById('cfgMeta');
    if (metaEl) {
      metaEl.textContent = m.totalPosts + ' ' + plural(m.totalPosts, 'публикация', 'публикации', 'публикаций') +
        '/мес · ' + m.k + ' ' + plural(m.k, 'площадка', 'площадки', 'площадок') + ' · ' + m.vm.label;
    }

    chart.fromReach = chart.curReach.slice();
    chart.fromLead  = chart.curLead.slice();
    chart.toReach   = m.reachCurve.slice();
    chart.toLead    = m.leadCurve.slice();
    chart.morphStart = animateChart ? performance.now() : (performance.now() - chart.morphDur);
  }

  /* Обработчики переключателей */
  document.querySelectorAll('.pl-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var key = btn.getAttribute('data-pl');
      var activeCount = Object.keys(state.pl).filter(function(k){ return state.pl[k]; }).length;
      if (state.pl[key] && activeCount <= 1) return; /* минимум 1 площадка */
      state.pl[key] = !state.pl[key];
      btn.classList.toggle('is-on', state.pl[key]);
      btn.setAttribute('aria-pressed', state.pl[key] ? 'true' : 'false');
      updateUI(true);
    });
  });

  document.querySelectorAll('[data-video]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state.video = btn.getAttribute('data-video');
      document.querySelectorAll('[data-video]').forEach(function(b){
        var on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      updateUI(true);
    });
  });

  document.querySelectorAll('[data-posts]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state.posts = parseInt(btn.getAttribute('data-posts'), 10);
      document.querySelectorAll('[data-posts]').forEach(function(b){
        var on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      updateUI(true);
    });
  });

  /* Ховер по графику */
  if (canvas && tip) {
    canvas.addEventListener('mousemove', function(e){
      var rect = canvas.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var padL = 46, padR = 22;
      var plotW = rect.width - padL - padR;
      var idx = Math.round(((x - padL) / plotW) * 5);
      idx = Math.max(0, Math.min(5, idx));
      chart.hoverIdx = idx;

      var info = MONTH_INFO[idx];
      var rVal = Math.round(chart.toReach[idx]);
      var lVal = Math.round(chart.toLead[idx]);
      tip.innerHTML =
        '<div class="tip-m">' + info.m + '</div>' +
        '<div class="tip-stage">' + info.stage + '</div>' +
        '<div class="tip-row"><span>Охваты за месяц</span><span class="c-or">~' + fmt(rVal) + '</span></div>' +
        '<div class="tip-row"><span>Целевые заявки</span><span class="c-bl">до ' + lVal + '</span></div>';

      var px = padL + (plotW * idx) / 5;
      var leftPos = (idx >= 3) ? (px - 226) : (px + 14);
      leftPos = Math.max(10, Math.min(rect.width - 230, leftPos));
      tip.style.left = leftPos + 'px';
      tip.style.top = '14px';
      tip.classList.add('is-show');
    });

    canvas.addEventListener('mouseleave', function(){
      chart.hoverIdx = -1;
      tip.classList.remove('is-show');
    });
  }

  /* 4. Переключатель примеров ленты (широкие ниши) */
  var NICHES = {
    beauty: {
      ava: 'Л', avaCls: '',
      name: 'Студия ухода «Лаванда»',
      meta: 'ВКонтакте · сегодня в 11:20',
      platIcon: 'assets/logos/vk-app.svg', platName: 'ВКонтакте',
      img: 'assets/v8-social-case.webp',
      badge: 'Уход · Запись на неделю',
      title: 'Как подготовить кожу к зиме за 15 минут в неделю — разбор косметолога',
      text: 'Собрали короткую памятку без лишних баночек: 3 шага дома и какие процедуры реально дают эффект с первого визита. На четверг и пятницу осталось 4 окна — напишите в сообщения «Окно».',
      likes: '184', comments: '27', shares: '41', cta: 'Записаться →'
    },
    coffee: {
      ava: 'М', avaCls: 'coffee',
      name: 'Кофейня и пекарня «Мякиш»',
      meta: 'Telegram · сегодня в 09:15',
      platIcon: 'assets/logos/telegram-app.svg', platName: 'Telegram',
      img: 'assets/v10-brandbook-lifestyle.webp',
      badge: 'Новое сезонное меню',
      title: 'Достали из печи тёплые бриоши с солёной карамелью и цитрусовый раф',
      text: 'Каждое утро в 8:30 выкладываем свежую партию, а по промокоду из канала дарим мини-круассан к утреннему кофе. Покажите этот пост бариста до 12:00.',
      likes: '246', comments: '34', shares: '68', cta: 'Посмотреть меню →'
    },
    decor: {
      ava: 'У', avaCls: 'decor',
      name: 'Мастерская уюта и света «Утро»',
      meta: 'Дзен · вчера в 18:40',
      platIcon: 'assets/logos/dzen.png', platName: 'Дзен',
      img: 'assets/v9-brandbook-pro.webp',
      badge: 'Подборка для гостиной',
      title: '5 деталей текстиля и света, которые делают комнату дороже без ремонта',
      text: 'Показали на живых фото наших покупателей, как тёплый локальный свет и льняные шторы меняют настроение в квартире за один вечер. В конце — ссылка на готовые комплекты.',
      likes: '312', comments: '49', shares: '95', cta: 'Выбрать комплект →'
    }
  };

  function renderNiche(key){
    var d = NICHES[key];
    if (!d) return;
    var ava = document.getElementById('mockAva');
    ava.textContent = d.ava;
    ava.className = 'post-ava' + (d.avaCls ? ' ' + d.avaCls : '');
    document.getElementById('mockName').textContent = d.name;
    document.getElementById('mockMeta').textContent = d.meta;
    document.getElementById('mockPlatIcon').src = d.platIcon;
    document.getElementById('mockPlatName').textContent = d.platName;
    document.getElementById('mockImg').src = d.img;
    document.getElementById('mockBadge').textContent = d.badge;
    document.getElementById('mockTitle').textContent = d.title;
    document.getElementById('mockText').textContent = d.text;
    document.getElementById('mockLikes').textContent = d.likes;
    document.getElementById('mockComments').textContent = d.comments;
    document.getElementById('mockShares').textContent = d.shares;
    document.getElementById('mockCta').textContent = d.cta;
  }

  document.querySelectorAll('.niche-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      document.querySelectorAll('.niche-btn').forEach(function(b){ b.classList.remove('is-on'); });
      btn.classList.add('is-on');
      renderNiche(btn.getAttribute('data-niche'));
    });
  });

  /* 5. FAQ аккордеон */
  document.querySelectorAll('.faq-q').forEach(function(q){
    q.addEventListener('click', function(){
      var item = q.parentElement;
      item.classList.toggle('is-open');
    });