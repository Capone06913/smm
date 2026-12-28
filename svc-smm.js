/* KLIQ · Соцсети под ключ · конфигуратор + честный график объёма выходов (встроен в страницу) */
(function(){
  'use strict';
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Цены: assets/xvol.js (window.X). Если файл не загрузился — встроенная копия тех же цифр. */
  var FALLBACK_X = {soc:{'1-8':52900,'1-12':61900,'1-20':81900,'1-30':106900,'2-8':57900,'2-12':68900,'2-20':92900,'2-30':122900,'3-8':62900,'3-12':74900,'3-20':103900,'3-30':138900,'4-8':66900,'4-12':81900,'4-20':114900,'4-30':153900},vid:{'0':0,'4':6900,'8':11900,'12':15900,'20':23900}};
  var X = (window.X && window.X.soc && window.X.vid) ? window.X : FALLBACK_X;

  var VIDEO = { own:{v:0,label:'ваши фото и видео'}, plan:{v:4,label:'+4 ролика по короткому плану'}, zero:{v:8,label:'+8 роликов собираем с нуля'} };
  var PACE_TXT = { 12:'3 раза в неделю', 20:'5 раз в неделю', 30:'каждый день, 7/0' };
  var ORDINARY_PER_MONTH = 10; /* 2–3 поста в неделю ≈ 8–12 публикаций в месяц на площадку, берём середину: 10 */
  var MONTHS = 6, DAYS = 180;

  var state = { pl:{vk:true,tg:true,dz:false,ok:false}, video:'own', posts:30 };

  function fmt(n){ return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009'); }
  function plural(n,a,b,c){ var m=n%10,h=n%100; return (m===1&&h!==11)?a:((m>=2&&m<=4&&(h<10||h>=20))?b:c); }
  function nPl(){ var n=0; for (var k in state.pl) if (state.pl[k]) n++; return n; }
  function calc(){
    var n = nPl(), v = VIDEO[state.video].v;
    var base = X.soc[n + '-' + state.posts];
    var add = X.vid[String(v)] || 0;
    var perMonth = n * (state.posts + v);
    return { n:n, v:v, price:(base||0)+add, base:base, add:add, perMonth:perMonth, six:perMonth*MONTHS,
             ordMonth:n*ORDINARY_PER_MONTH, ordSix:n*ORDINARY_PER_MONTH*MONTHS };
  }

  /* ---------- меню ---------- */
  var hdr = document.querySelector('.hdr'), ddBtn = document.querySelector('.dd-b');
  if (hdr && ddBtn) {
    ddBtn.addEventListener('click', function(e){ e.stopPropagation(); hdr.classList.toggle('dd-open'); });
    document.addEventListener('click', function(e){ if (!hdr.contains(e.target)) hdr.classList.remove('dd-open'); });
  }

  /* ---------- числа с плавным переходом ---------- */
  function tweenNum(el, target, suffix){
    if (!el) return; suffix = suffix || '';
    var from = typeof el._val === 'number' ? el._val : 0;
    if (el._target === target && el._done) return;
    el._target = target; el._done = false;
    cancelAnimationFrame(el._raf);
    if (RM) { el._val = target; el._done = true; el.textContent = fmt(target) + suffix; return; }
    var t0 = performance.now();
    (function step(now){
      var p = Math.min(1, (now - t0) / 520), e = 1 - Math.pow(1 - p, 3);
      var v = from + (target - from) * e;
      el._val = v; el.textContent = fmt(v) + suffix;
      if (p < 1) el._raf = requestAnimationFrame(step); else { el._val = target; el._done = true; }
    })(t0);
  }

  /* ---------- график ---------- */
  var canvas = document.getElementById('smmChart');
  var stage = canvas ? canvas.parentElement : null;
  var tip = document.getElementById('chartTip');
  var ctx = canvas ? canvas.getContext('2d', {willReadFrequently:true}) : null;
  var curK = null, curO = null, tgtK = null, tgtO = null;
  var hoverMonth = -1, animStart = 0, intro = 0, W = 0, H = 0, dpr = 1;

  function series(){
    var c = calc(), k = [], o = [];
    var kDay = c.perMonth / 30;
    var oRun = 0, wdCount = 0;
    /* обычное ведение: 10 публикаций в месяц на площадку, только по будням (пн–пт), выходные — пауза */
    for (var d = 0; d <= DAYS; d++) {
      k.push(kDay * d);
      if (d > 0) {
        var dow = (d - 1) % 7; /* 0=пн */
        var mStart = Math.floor((d - 1) / 30) * 30, weekdaysInMonth = 0;
        for (var q = 0; q < 30; q++) if (((mStart + q) % 7) < 5) weekdaysInMonth++;
        if (dow < 5) oRun += c.ordMonth / weekdaysInMonth;
      }
      o.push(oRun);
    }
    return { k:k, o:o, c:c };
  }

  function resize(){
    if (!canvas) return;
    var r = stage.getBoundingClientRect();
    W = Math.max(10, Math.round(r.width)); H = Math.max(10, Math.round(r.height));
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  }

  var PAD = { l:52, r:22, t:22, b:34 };
  function geom(maxV){
    var pw = W - PAD.l - PAD.r, ph = H - PAD.t - PAD.b;
    return {
      x:function(d){ return PAD.l + pw * d / DAYS; },
      y:function(v){ return PAD.t + ph * (1 - v / maxV); },
      pw:pw, ph:ph
    };
  }
  function niceMax(v){
    var steps = [50,100,150,200,250,300,400,500,600,800,1000,1200,1500,2000,2500,3000];
    for (var i=0;i<steps.length;i++) if (steps[i] >= v) return steps[i];
    return Math.ceil(v/1000)*1000;
  }
  function smoothPath(g, arr, upto){
    var pts = [], n = Math.floor(upto);
    for (var d = 0; d <= n; d++) pts.push([g.x(d), g.y(arr[d])]);
    if (upto > n && n < DAYS) { var f = upto - n; pts.push([g.x(upto), g.y(arr[n] + (arr[n+1]-arr[n]) * f)]); }
    ctx.beginPath();
    if (!pts.length) return pts;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      var p0 = pts[i-1], p1 = pts[i], mx = (p0[0]+p1[0])/2;
      ctx.bezierCurveTo(mx, p0[1], mx, p1[1], p1[0], p1[1]);
    }
    return pts;
  }

  function draw(now){
    if (!ctx || !curK) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var maxV = niceMax(Math.max(tgtK[DAYS], tgtO[DAYS], curK[DAYS]) * 1.12);
    var g = geom(maxV);
    var prog = RM ? 1 : Math.min(1, (now - animStart) / 1100);
    prog = 1 - Math.pow(1 - prog, 3);
    intro = prog;
    var upto = Math.max(1, DAYS * prog);

    /* сетка */
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillStyle = '#8A8E97'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    var rows = 4;
    for (var i = 0; i <= rows; i++) {
      var v = maxV * i / rows, y = g.y(v);
      ctx.strokeStyle = 'rgba(13,13,13,.07)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(PAD.l, y); ctx.lineTo(W - PAD.r, y); ctx.stroke();
      ctx.fillText(fmt(v), PAD.l - 8, y);
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (var m = 1; m <= MONTHS; m++) {
      var x = g.x(m * 30);
      ctx.fillStyle = (hoverMonth === m) ? '#FF4D00' : '#6B6E75';
      ctx.font = (hoverMonth === m ? '800 ' : '600 ') + '11.5px Inter, sans-serif';
      ctx.fillText(m + ' мес', x, H - PAD.b + 12);
      if (hoverMonth === m) {
        ctx.strokeStyle = 'rgba(255,77,0,.35)'; ctx.setLineDash([4,4]); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(x, PAD.t); ctx.lineTo(x, H - PAD.b); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    ctx.save(); ctx.translate(13, PAD.t + g.ph/2); ctx.rotate(-Math.PI/2);
    ctx.fillStyle = '#8A8E97'; ctx.font = '600 10.5px Inter, sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText('выходов в ленте, накопительно', 0, 0); ctx.restore();

    /* обычное ведение */
    var po = smoothPath(g, curO, upto);
    ctx.save();
    ctx.strokeStyle = '#6E7C99'; ctx.lineWidth = 2.4; ctx.setLineDash([7,6]); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.stroke(); ctx.restore();

    /* KLIQ: заливка + объёмная линия */
    var pk = smoothPath(g, curK, upto);
    if (pk.length) {
      var last = pk[pk.length-1];
      ctx.lineTo(last[0], g.y(0)); ctx.lineTo(pk[0][0], g.y(0)); ctx.closePath();
      var grd = ctx.createLinearGradient(0, PAD.t, 0, g.y(0));
      grd.addColorStop(0, 'rgba(255,77,0,.34)'); grd.addColorStop(0.6, 'rgba(255,77,0,.10)'); grd.addColorStop(1, 'rgba(255,77,0,0)');
      ctx.fillStyle = grd; ctx.fill();
    }
    smoothPath(g, curK, upto);
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(160,40,0,.28)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 6;
    ctx.strokeStyle = '#C93A00'; ctx.lineWidth = 6; ctx.stroke();
    ctx.shadowColor = 'rgba(255,77,0,.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 0;
    var lg = ctx.createLinearGradient(PAD.l, 0, W - PAD.r, 0);
    lg.addColorStop(0, '#FF7A33'); lg.addColorStop(1, '#FF4D00');
    ctx.strokeStyle = lg; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
    /* блик сверху линии */
    ctx.save(); ctx.translate(0, -1.2); smoothPath(g, curK, upto);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();

    /* точки по месяцам */
    for (var mm = 1; mm <= MONTHS; mm++) {
      var dd = mm * 30; if (dd > upto) break;
      var kx = g.x(dd), ky = g.y(curK[dd]);
      ctx.beginPath(); ctx.arc(kx, ky, hoverMonth===mm ? 6 : 4.2, 0, Math.PI*2);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#FF4D00'; ctx.stroke();
      var ox = g.x(dd), oy = g.y(curO[dd]);
      ctx.beginPath(); ctx.arc(ox, oy, hoverMonth===mm ? 5 : 3.4, 0, Math.PI*2);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#6E7C99'; ctx.stroke();
    }

    /* живая пульсирующая точка на конце KLIQ */
    if (pk && pk.length) {
      var e = pk[pk.length-1];
      var t = RM ? 0 : ((now % 1600) / 1600);
      ctx.beginPath(); ctx.arc(e[0], e[1], 6 + 12 * t, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(255,77,0,' + (0.28 * (1 - t)).toFixed(3) + ')'; ctx.fill();
      ctx.beginPath(); ctx.arc(e[0], e[1], 6, 0, Math.PI*2);
      ctx.fillStyle = '#FF4D00'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff'; ctx.stroke();
    }
  }

  function loop(now){
    if (!curK) return;
    var moving = false;
    for (var d = 0; d <= DAYS; d++) {
      var a = tgtK[d] - curK[d], b = tgtO[d] - curO[d];
      if (Math.abs(a) > 0.05) { curK[d] += a * 0.12; moving = true; } else curK[d] = tgtK[d];
      if (Math.abs(b) > 0.05) { curO[d] += b * 0.12; moving = true; } else curO[d] = tgtO[d];
    }
    draw(now);
    if (!RM || moving) requestAnimationFrame(loop);
  }
  function retarget(restart){
    var s = series();
    tgtK = s.k; tgtO = s.o;
    if (!curK) { curK = s.k.slice(); curO = s.o.slice(); }
    if (restart) animStart = performance.now();
    if (RM) { curK = tgtK.slice(); curO = tgtO.slice(); draw(performance.now()); }
  }

  if (canvas && stage) {
    resize();
    window.addEventListener('resize', function(){ resize(); draw(performance.now()); });
    if (window.ResizeObserver) new ResizeObserver(function(){ resize(); draw(performance.now()); }).observe(stage);
    function onMove(ev){
      var r = canvas.getBoundingClientRect();
      var px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      var maxV = niceMax(Math.max(tgtK[DAYS], tgtO[DAYS]) * 1.12);
      var g = geom(maxV);
      var best = -1, bd = 1e9;
      for (var m = 1; m <= MONTHS; m++) { var dx = Math.abs(g.x(m*30) - px); if (dx < bd) { bd = dx; best = m; } }
      if (px < PAD.l - 10 || px > W - PAD.r + 10) best = -1;
      hoverMonth = best;
      if (best < 0) { tip.classList.remove('is-show'); if (RM) draw(performance.now()); return; }
      var c = calc(), d = best * 30;
      var kv = Math.round(curK[d]), ov = Math.round(curO[d]);
      tip.innerHTML = '<div class="tip-m">' + best + '-й месяц</div>' +
        '<div class="tip-row"><span>KLIQ · ' + (state.posts===30 ? '7/0 без выходных' : PACE_TXT[state.posts]) + '</span><b class="c-or">' + fmt(kv) + '</b></div>' +
        '<div class="tip-row"><span>Обычное ведение · 2–3 поста/нед</span><b class="c-bl">' + fmt(ov) + '</b></div>' +
        '<div class="tip-stage">' + c.n + ' ' + plural(c.n,'площадка','площадки','площадок') + ' · ' + (c.perMonth/c.n) + ' ' + plural(c.perMonth/c.n,'выход','выхода','выходов') + ' в месяц на площадку</div>';
      var tx = Math.min(Math.max(g.x(d), 120), W - 120);
      tip.style.left = tx + 'px';
      tip.style.top = '10px';
      tip.classList.add('is-show');
      if (RM) draw(performance.now());
    }
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('touchstart', onMove, {passive:true});
    canvas.addEventListener('mouseleave', function(){ hoverMonth = -1; tip.classList.remove('is-show'); if (RM) draw(performance.now()); });
  }

  /* ---------- отрисовка состояния ---------- */
  function render(first){
    var c = calc();
    document.querySelectorAll('.pl-btn').forEach(function(b){
      var on = !!state.pl[b.getAttribute('data-pl')];
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    document.querySelectorAll('[data-video]').forEach(function(b){
      var on = b.getAttribute('data-video') === state.video;
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    document.querySelectorAll('[data-posts]').forEach(function(b){
      var on = +b.getAttribute('data-posts') === state.posts;
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var pe = document.getElementById('cfgPrice');
    if (pe) pe.textContent = fmt(c.price) + ' ₽';
    var pm = document.getElementById('cfgMeta');
    if (pm) {
      var per = c.posts = state.posts;
      pm.textContent = c.n + ' ' + plural(c.n,'площадка','площадки','площадок') + ' · ' + state.posts + ' ' + plural(state.posts,'публикация','публикации','публикаций') + ' на площадку (' + PACE_TXT[state.posts] + ')' + (c.v ? ' · +' + c.v + ' ' + plural(c.v,'ролик','ролика','роликов') : '') + ' · ' + c.perMonth + ' ' + plural(c.perMonth,'выход','выхода','выходов') + ' в месяц';
    }
    tweenNum(document.getElementById('kpiKliq'), c.six);
    tweenNum(document.getElementById('kpiOrd'), c.ordSix);
    var km = document.getElementById('kpiKliqM'), om = document.getElementById('kpiOrdM');
    if (km) km.textContent = fmt(c.perMonth) + ' в месяц · ' + c.n + ' ' + plural(c.n,'площадка','площадки','площадок');
    if (om) om.textContent = fmt(c.ordMonth) + ' в месяц · ~10 на площадку';
    var badge = document.getElementById('chartBadge');
    if (badge) badge.textContent = state.posts === 30 ? 'Фактический объём по договору · 7/0 без выходных и пауз' : 'Фактический объём по договору · ' + state.posts + ' ' + plural(state.posts,'публикация','публикации','публикаций') + ' в месяц на площадку';
    var lg = document.getElementById('legKliq');
    if (lg) lg.textContent = state.posts === 30 ? 'KLIQ · ритм 7/0 без выходных' : 'KLIQ · ' + state.posts + ' публикаций в месяц на площадку';
    var rb = document.getElementById('rhythmDays');
    if (rb) {
      var on = state.posts === 30 ? [1,1,1,1,1,1,1] : (state.posts === 20 ? [1,1,1,1,1,0,0] : [1,0,1,0,1,0,0]);
      rb.querySelectorAll('.r-day').forEach(function(el, i){ el.classList.toggle('is-on', !!on[i]); });
      var rl = document.getElementById('rhythmLbl');
      if (rl) rl.textContent = state.posts === 30 ? 'Ритм 7/0: выходим каждый день' : 'Ритм выбранного тарифа: ' + PACE_TXT[state.posts];
    }
    retarget(!!first);
    window.__kliqSmm = { state: JSON.parse(JSON.stringify(state)), calc: c, seriesK: tgtK ? tgtK.slice() : null, seriesO: tgtO ? tgtO.slice() : null };
  }

  document.querySelectorAll('.pl-btn').forEach(function(b){
    b.addEventListener('click', function(){
      var k = b.getAttribute('data-pl');
      if (state.pl[k] && nPl() === 1) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
      state.pl[k] = !state.pl[k];
      render(false);
    });
  });
  document.querySelectorAll('[data-video]').forEach(function(b){
    b.addEventListener('click', function(){ state.video = b.getAttribute('data-video'); render(false); });
  });
  document.querySelectorAll('[data-posts]').forEach(function(b){
    b.addEventListener('click', function(){ state.posts = +b.getAttribute('data-posts'); render(false); });
  });

  /* ---------- примеры ленты ---------- */
  var NICHES = {
    beauty:{ava:'Л',cls:'',name:'Студия ухода «Лаванда»',meta:'ВКонтакте · сегодня в 11:20',icon:'assets/logos/vk-app.svg',plat:'ВКонтакте',badge:'Уход · запись на неделю',title:'Как подготовить кожу к зиме за 15 минут в неделю',text:'Собрали короткую памятку без лишних баночек: 3 шага дома и какие процедуры дают заметный эффект уже с первого визита.',cta:'Записаться →'},
    coffee:{ava:'К',cls:'coffee',name:'Кофейня «Тёплый угол»',meta:'Telegram · сегодня в 08:40',icon:'assets/logos/telegram-app.svg',plat:'Telegram',badge:'Новинка · зимнее меню',title:'Пряный латте и свежие булочки с корицей — уже на витрине',text:'Рассказываем, из чего собран новый напиток, и зовём заглянуть утром за тёплым завтраком по пути на работу.',cta:'Посмотреть меню →'},
    decor:{ava:'И',cls:'decor',name:'Интерьерная студия «Уют»',meta:'Дзен · сегодня в 19:10',icon:'assets/logos/dzen.png',plat:'Дзен',badge:'До и после · гостиная',title:'Как сделать маленькую гостиную светлее без ремонта',text:'Показываем 4 приёма с текстилем, светом и цветом стен на реальном примере квартиры — с фото до и после.',cta:'Читать статью →'}
  };
  function setT(id, v){ var el = document.getElementById(id); if (el) el.textContent = v; }
  function renderNiche(key){
    var d = NICHES[key]; if (!d) return;
    setT('mockAva', d.ava); var av = document.getElementById('mockAva'); if (av) av.className = 'post-ava' + (d.cls ? ' ' + d.cls : '');
    setT('mockName', d.name); setT('mockMeta', d.meta); setT('mockPlatName', d.plat);
    var ic = document.getElementById('mockPlatIcon'); if (ic) ic.src = d.icon;
    setT('mockBadge', d.badge); setT('mockTitle', d.title); setT('mockText', d.text); setT('mockCta', d.cta);
  }
  document.querySelectorAll('.niche-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      document.querySelectorAll('.niche-btn').forEach(function(b){ b.classList.remove('is-on'); });
      btn.classList.add('is-on'); renderNiche(btn.getAttribute('data-niche'));
    });
  });

  /* ---------- FAQ ---------- */
  document.querySelectorAll('.faq-q').forEach(function(q){
    q.addEventListener('click', function(){ q.parentElement.classList.toggle('is-open'); });
  });

  render(true);
  if (canvas && !RM) requestAnimationFrame(loop);
  document.documentElement.setAttribute('data-smm-ready', '1');
})();
