/* ==========================================================================
   KLIQ V12 · SCREEN-SPACE SYNCHRONIZED U-FRAME LENTA (screen-lenta.js)
   Each sticky 1-screen section owns a crisp viewport-aligned SVG U-ribbon
   (top + alternating side + bottom) with upright white labels on ALL 3 segments.
   ========================================================================== */
(function () {
  'use strict';
  if (!document.body || !document.body.classList.contains('home')) return;

  var NS = 'http://www.w3.org/2000/svg';
  var MIN_DESKTOP = 980;
  var RIBBON_T = 32;
  var MARGIN = 18; // centerline offset from viewport edges (ribbon spans 2px..34px)
  var RADIUS = 28; // smooth 90-deg corner radius

  var SPECS = [
    {
      id: 'hero',
      selector: 'section.hero',
      stageSelector: null,
      type: 'hero',
      text: 'МАРКЕТИНГ ПОД КЛЮЧ  ·  СОЦСЕТИ  ·  САЙТ  ·  КАРТЫ  ·  БРЕНДБУК  ·  КОМАНДА KLIQ'
    },
    {
      id: 'problems',
      selector: '#problems',
      stageSelector: '.pstage',
      side: 'right',
      text: 'СОЦСЕТИ ЕСТЬ — А ЗАЯВОК НЕТ  ·  ВРЕМЯ НАВЕСТИ ПОРЯДОК  ·  БЕЗ СЛИВА БЮДЖЕТА'
    },
    {
      id: 'process',
      selector: '#process',
      stageSelector: ':scope > .wrap',
      side: 'left',
      text: 'КОМАНДА РАБОТАЕТ КАК СИСТЕМА  ·  ЗАДАЧИ И РЕЗУЛЬТАТ КАЖДУЮ НЕДЕЛЮ  ·  БЕЗ РУЧНОГО КОНТРОЛЯ'
    },
    {
      id: 'how',
      selector: '#how',
      stageSelector: ':scope > .wrap.hw',
      side: 'right',
      text: 'СНАЧАЛА БЕСПЛАТНАЯ ОРГАНИКА  ·  ПОТОМ УСИЛЕНИЕ РЕКЛАМОЙ  ·  ПРОЗРАЧНЫЙ ПЛАН'
    },
    {
      id: 'guarantee',
      selector: '#guarantee',
      stageSelector: ':scope > .wrap',
      side: 'left',
      text: 'ТОЛЬКО ТО, ЧТО В НАШИХ РУКАХ  ·  ЧЕСТНЫЕ ЦИФРЫ БЕЗ ПУСТЫХ ОБЕЩАНИЙ  ·  ОТЧЁТ РАЗ В НЕДЕЛЮ'
    },
    {
      id: 'about',
      selector: '#about',
      stageSelector: ':scope > .wrap',
      side: 'right',
      text: 'ОДИН ОТВЕТСТВЕННЫЙ МЕНЕДЖЕР  ·  ОБЩЕНИЕ ПИСЬМЕННО БЕЗ ЛИШНИХ СОЗВОНОВ  ·  КОМАНДА KLIQ'
    },
    {
      id: 'offer',
      selector: '#offer',
      stageSelector: ':scope > .wrap.v7-wrap',
      side: 'left',
      text: 'ВСЕ 8 УСЛУГ НА ОДНОМ ЭКРАНЕ  ·  ВЫБЕРИТЕ ЗАДАЧУ — ОСТАЛЬНОЕ БЕРЁМ НА СЕБЯ  ·  ЦЕНА ПОСЛЕ РАЗБОРА'
    },
    {
      id: 'faq',
      selector: '#faq',
      stageSelector: ':scope > .wrap',
      side: 'right',
      text: 'ЧАСТЫЕ ВОПРОСЫ  ·  РАБОТАЕМ ПО ВСЕЙ РОССИИ  ·  СТАРТ С БЕСПЛАТНОГО РАЗБОРА ЗА 24 ЧАСА'
    },
    {
      id: 'lead',
      selector: '#lead',
      stageSelector: ':scope > .wrap',
      side: 'left',
      finishArrow: true,
      text: 'БЕСПЛАТНЫЙ РАЗБОР ЗА 24 ЧАСА  ·  НАПИШИТЕ В TELEGRAM, VK ИЛИ MAX  ·  КОМАНДА KLIQ'
    }
  ];

  function el(tag, attrs) {
    var node = document.createElementNS(NS, tag);
    if (attrs) {
      for (var k in attrs) node.setAttribute(k, String(attrs[k]));
    }
    return node;
  }

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  function getHdr() {
    var v = parseFloat(getComputedStyle(document.body).getPropertyValue('--hdr'));
    if (v && v > 20) return v;
    var h = document.querySelector('header.hdr');
    return h ? Math.round(h.getBoundingClientRect().height) : 93;
  }

  function repeatText(phrase, count) {
    var out = [];
    for (var i = 0; i < count; i++) out.push(phrase);
    return out.join('   ·   ');
  }

  // Remove any legacy canvas overlays if present
  var oldCvs = document.querySelectorAll('.kl-lenta-cv');
  for (var c = 0; c < oldCvs.length; c++) oldCvs[c].remove();
  document.body.classList.remove('kl-lenta');

  // Create root fixed overlay container (unzoomed viewport coordinates below header)
  var host = document.createElement('div');
  host.id = 'kliq-screen-lenta';
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText =
    'position:fixed;left:0;top:var(--hdr,93px);width:100vw;height:calc(100svh - var(--hdr,93px));' +
    'pointer-events:none;z-index:40;overflow:hidden;contain:layout style;';
  document.body.appendChild(host);

  var items = [];
  var W = 0;
  var H = 0;
  var HDR = 93;

  function buildAll() {
    host.innerHTML = '';
    items = [];

    if (window.innerWidth < MIN_DESKTOP) {
      host.style.display = 'none';
      return;
    }

    HDR = getHdr();
    W = document.documentElement.clientWidth || window.innerWidth;
    H = Math.max(320, window.innerHeight - HDR);
    host.style.display = 'block';
    host.style.top = HDR + 'px';
    host.style.width = W + 'px';
    host.style.height = H + 'px';

    var M = MARGIN;
    var R = RADIUS;
    var T = RIBBON_T;

    for (var i = 0; i < SPECS.length; i++) {
      var spec = SPECS[i];
      var sec = document.querySelector(spec.selector);
      if (!sec) continue;
      var stage = spec.stageSelector ? sec.querySelector(spec.stageSelector) : sec;
      if (!stage) stage = sec;

      var svg = el('svg', {
        class: 'ksl-svg',
        'data-section': spec.id,
        width: W,
        height: H,
        viewBox: '0 0 ' + W + ' ' + H,
        overflow: 'visible'
      });
      svg.style.cssText =
        'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;' +
        'display:none;will-change:transform;pointer-events:none;';

      var defs = el('defs');
      svg.appendChild(defs);

      var d = '';
      var L_top = 0, L_arc1 = 0, L_side = 0, L_arc2 = 0, L_bot = 0;

      if (spec.type === 'hero') {
        // Starter horizontal ribbon along bottom edge of Hero (left -> right)
        d = 'M 0 ' + (H - M) + ' H ' + W;
        L_top = W;
      } else if (spec.side === 'right') {
        // Top (left->right) -> TR corner -> Right edge (top->bottom) -> BR corner -> Bottom (right->left)
        d =
          'M 0 ' + M +
          ' H ' + (W - M - R) +
          ' A ' + R + ' ' + R + ' 0 0 1 ' + (W - M) + ' ' + (M + R) +
          ' V ' + (H - M - R) +
          ' A ' + R + ' ' + R + ' 0 0 1 ' + (W - M - R) + ' ' + (H - M) +
          ' H 0';
        L_top = W - M - R;
        L_arc1 = Math.PI * 0.5 * R;
        L_side = Math.max(20, H - 2 * M - 2 * R);
        L_arc2 = Math.PI * 0.5 * R;
        L_bot = W - M - R;
      } else {
        // Top (right->left) -> TL corner -> Left edge (top->bottom) -> BL corner -> Bottom (left->right)
        d =
          'M ' + W + ' ' + M +
          ' H ' + (M + R) +
          ' A ' + R + ' ' + R + ' 0 0 0 ' + M + ' ' + (M + R) +
          ' V ' + (H - M - R) +
          ' A ' + R + ' ' + R + ' 0 0 0 ' + (M + R) + ' ' + (H - M) +
          ' H ' + W;
        L_top = W - M - R;
        L_arc1 = Math.PI * 0.5 * R;
        L_side = Math.max(20, H - 2 * M - 2 * R);
        L_arc2 = Math.PI * 0.5 * R;
        L_bot = W - M - R;
      }

      // Mask synced to drawn ribbon length
      var maskId = 'ksl-mask-' + spec.id;
      var mask = el('mask', { id: maskId, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H });
      var maskPath = el('path', {
        d: d,
        fill: 'none',
        stroke: '#FFFFFF',
        'stroke-width': T + 4,
        'stroke-linecap': 'butt',
        'stroke-linejoin': 'round'
      });
      mask.appendChild(maskPath);
      defs.appendChild(mask);

      // Soft shadow stroke
      var shadowPath = el('path', {
        d: d,
        fill: 'none',
        stroke: 'rgba(140, 32, 0, 0.16)',
        'stroke-width': T + 2,
        'stroke-linecap': 'butt',
        'stroke-linejoin': 'round',
        transform: 'translate(0, 2.5)'
      });
      svg.appendChild(shadowPath);

      // Main orange ribbon stroke
      var mainPath = el('path', {
        d: d,
        fill: 'none',
        stroke: '#FF4D00',
        'stroke-width': T,
        'stroke-linecap': 'butt',
        'stroke-linejoin': 'round'
      });
      svg.appendChild(mainPath);

      // Subtle inner highlight line
      var hiPath = el('path', {
        d: d,
        fill: 'none',
        stroke: 'rgba(255, 255, 255, 0.18)',
        'stroke-width': 1.5,
        'stroke-linecap': 'butt',
        'stroke-linejoin': 'round'
      });
      svg.appendChild(hiPath);

      // Text group clipped by the animated ribbon mask
      var textGroup = el('g', { mask: 'url(#' + maskId + ')' });
      var longStr = repeatText(spec.text, 8);
      var textStyle =
        'font-family:Montserrat,Onest,Inter,sans-serif;font-weight:800;font-size:12px;' +
        'letter-spacing:0.085em;fill:#FFFFFF;user-select:none;';

      if (spec.type === 'hero') {
        var heroTxt = el('text', {
          x: 24,
          y: H - M,
          'dominant-baseline': 'central',
          style: textStyle
        });
        heroTxt.textContent = longStr;
        textGroup.appendChild(heroTxt);
      } else {
        // Clip rects for clean corners (zero letter collision at 90-deg bends)
        var topClipId = 'ksl-ct-' + spec.id;
        var sideClipId = 'ksl-cs-' + spec.id;
        var botClipId = 'ksl-cb-' + spec.id;

        var cTop = el('clipPath', { id: topClipId });
        cTop.appendChild(el('rect', {
          x: spec.side === 'right' ? 0 : M + R + 4,
          y: 0,
          width: Math.max(10, W - M - R - 4),
          height: M + T / 2 + 4
        }));
        defs.appendChild(cTop);

        var cSide = el('clipPath', { id: sideClipId });
        cSide.appendChild(el('rect', {
          x: spec.side === 'right' ? W - M - T / 2 - 4 : 0,
          y: M + R + 4,
          width: T + 8,
          height: Math.max(10, H - 2 * M - 2 * R - 8)
        }));
        defs.appendChild(cSide);

        var cBot = el('clipPath', { id: botClipId });
        cBot.appendChild(el('rect', {
          x: spec.side === 'right' ? 0 : M + R + 4,
          y: H - M - T / 2 - 4,
          width: Math.max(10, W - M - R - 4),
          height: M + T / 2 + 4
        }));
        defs.appendChild(cBot);

        // TOP text (always upright left -> right)
        var tTop = el('text', {
          x: spec.side === 'right' ? 24 : M + R + 18,
          y: M,
          'dominant-baseline': 'central',
          'clip-path': 'url(#' + topClipId + ')',
          style: textStyle
        });
        tTop.textContent = longStr;
        textGroup.appendChild(tTop);

        // SIDE text (always readable top -> bottom along vertical ribbon)
        // Wrapper <g> holds clip-path in SVG viewport coordinates (not rotated local coords!)
        var sideWrap = el('g', { 'clip-path': 'url(#' + sideClipId + ')' });
        var sideX = spec.side === 'right' ? (W - M) : M;
        var tSide = el('text', {
          x: 0,
          y: 0,
          transform: 'translate(' + sideX + ',' + (M + R + 14) + ') rotate(90)',
          'dominant-baseline': 'central',
          style: textStyle
        });
        tSide.textContent = longStr;
        sideWrap.appendChild(tSide);
        textGroup.appendChild(sideWrap);

        // BOTTOM text (always upright left -> right)
        var tBot = el('text', {
          x: spec.side === 'right' ? 24 : M + R + 18,
          y: H - M,
          'dominant-baseline': 'central',
          'clip-path': 'url(#' + botClipId + ')',
          style: textStyle
        });
        tBot.textContent = longStr;
        textGroup.appendChild(tBot);
      }

      svg.appendChild(textGroup);

      // Leading arrow-head tip (chevron)
      var tip = el('polygon', {
        points: '-2,-16 14,0 -2,16',
        fill: '#FF4D00'
      });
      svg.appendChild(tip);

      host.appendChild(svg);

      var totalLen = mainPath.getTotalLength();
      var dashStr = totalLen.toFixed(2);
      mainPath.setAttribute('stroke-dasharray', dashStr);
      shadowPath.setAttribute('stroke-dasharray', dashStr);
      hiPath.setAttribute('stroke-dasharray', dashStr);
      maskPath.setAttribute('stroke-dasharray', dashStr);

      items.push({
        spec: spec,
        sec: sec,
        stage: stage,
        svg: svg,
        mainPath: mainPath,
        shadowPath: shadowPath,
        hiPath: hiPath,
        maskPath: maskPath,
        tip: tip,
        totalLen: totalLen,
        L_top: L_top,
        L_arc1: L_arc1,
        L_side: L_side,
        L_arc2: L_arc2,
        L_bot: L_bot
      });
    }
  }

  function update() {
    if (!items.length || window.innerWidth < MIN_DESKTOP) return;

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var stageRect = it.stage.getBoundingClientRect();

      // Hide off-screen SVGs
      if (stageRect.bottom <= HDR - 2 || stageRect.top >= window.innerHeight + 2) {
        if (it.svg.style.display !== 'none') it.svg.style.display = 'none';
        continue;
      }

      if (it.svg.style.display !== 'block') it.svg.style.display = 'block';

      // Align SVG with the sticky stage in viewport space below header
      var dy = stageRect.top - HDR;
      it.svg.style.transform = 'translate3d(0,' + dy.toFixed(1) + 'px,0)';

      var drawn = 0;

      if (it.spec.type === 'hero') {
        // Hero starter bottom ribbon: visible at 62% on load, fills to 100% as user scrolls down
        var scrollFrac = clamp(window.scrollY / Math.max(200, H * 0.55), 0, 1);
        drawn = it.totalLen * (0.62 + 0.38 * scrollFrac);
      } else {
        var secRect = it.sec.getBoundingClientRect();
        var runway = Math.max(1, secRect.height - H);
        var rawP = (HDR - secRect.top) / runway;

        var topEnd = it.L_top + it.L_arc1 * 0.5;
        var sideEnd = it.L_top + it.L_arc1 + it.L_side + it.L_arc2 * 0.5;

        if (rawP < 0) {
          // Approaching from below: fill top ribbon smoothly so at p=0 it is 100% ready!
          var enter = clamp((window.innerHeight - secRect.top) / Math.max(1, H), 0, 1);
          drawn = topEnd * (0.25 + 0.75 * enter);
        } else if (rawP <= 0.72) {
          // Main scroll inside sticky block: top stays 100%, side descends 0% -> 100%
          var tSide = rawP / 0.72;
          drawn = topEnd + (sideEnd - topEnd) * tSide;
        } else if (rawP < 0.98) {
          // Final stretch before next block: bottom sweeps 0% -> 100%
          var tBot = (rawP - 0.72) / 0.26;
          drawn = sideEnd + (it.totalLen - sideEnd) * tBot;
        } else {
          drawn = it.totalLen;
        }
      }

      drawn = clamp(drawn, 0, it.totalLen);
      var offset = (it.totalLen - drawn).toFixed(2);
      it.mainPath.setAttribute('stroke-dashoffset', offset);
      it.shadowPath.setAttribute('stroke-dashoffset', offset);
      it.hiPath.setAttribute('stroke-dashoffset', offset);
      it.maskPath.setAttribute('stroke-dashoffset', offset);

      // Position arrow tip at leading edge
      if (drawn > 8 && (drawn < it.totalLen - 3 || it.spec.finishArrow)) {
        var tipLen = Math.min(drawn, it.totalLen - (it.spec.finishArrow ? 16 : 0));
        var p1 = it.mainPath.getPointAtLength(tipLen);
        var p0 = it.mainPath.getPointAtLength(Math.max(0, tipLen - 3));
        var ang = Math.atan2(p1.y - p0.y, p1.x - p0.x) * (180 / Math.PI);
        it.tip.setAttribute('transform', 'translate(' + p1.x.toFixed(1) + ',' + p1.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
        it.tip.style.display = '';
      } else {
        it.tip.style.display = 'none';
      }
    }
  }

  var raf = 0;
  function kick() {
    if (!raf) {
      raf = requestAnimationFrame(function () {
        raf = 0;
        update();
      });
    }
  }

  var resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      buildAll();
      update();
    }, 80);
  }

  buildAll();
  update();

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('load', function () {
    buildAll();
    update();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      buildAll();
      update();
    });
  }
})();
