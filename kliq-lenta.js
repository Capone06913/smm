/* KLIQ · Лента V17 — мягкие органичные углы (R=2.45*hw), бритвенно-чёткий текст без мыла и обрезки букв, строго C0-непрерывная синхронизация target(scrollY) без скачков, 3D-петелька в финале.
   База V16 — ОДНА цельная живая 3D-лента-змейка с объёмной сатиновой текстурой,
   кристально чётким текстом, сохранённой на 100% жёсткой синхронизацией V15 со sticky-блоками
   и восстановленной фирменной финальной 3D-петелькой + крючком + курсором KLIQ, кликающим по «Бесплатному разбору». */
(function () {
  'use strict';

  var SCRIPT = document.currentScript || { getAttribute: function () { return null; } };
  var SEL = SCRIPT.getAttribute('data-sections') || 'body > section, body > footer';
  var HSEL = SCRIPT.getAttribute('data-header') || '.hdr, body > header';
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduce = !!(mq && mq.matches);

  var STEP = 3;
  var CURSOR = new Path2D('M3 2 L3 19.5 L7.6 15.2 L10.6 22 L13.9 20.6 L10.9 13.9 L17.4 13.6 Z');

  document.body.classList.add('kl-lenta');

  // Remove any leftover canvases from older versions
  var oldCvs = document.querySelectorAll('.kl-lenta-cv, .sl-cv');
  for (var oi = 0; oi < oldCvs.length; oi++) oldCvs[oi].remove();

  var cv = document.createElement('canvas');
  cv.className = 'kl-lenta-cv kl-lenta-front';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d');

  // Build subtle 3D satin micro-weave texture pattern once
  var satinPattern = null;
  (function buildSatinTexture() {
    var tc = document.createElement('canvas');
    tc.width = 48;
    tc.height = 48;
    var tctx = tc.getContext('2d');
    tctx.clearRect(0, 0, 48, 48);
    tctx.strokeStyle = 'rgba(255, 245, 230, 0.055)';
    tctx.lineWidth = 1;
    for (var d = -48; d < 96; d += 6) {
      tctx.beginPath();
      tctx.moveTo(d, 0);
      tctx.lineTo(d + 48, 48);
      tctx.stroke();
    }
    tctx.strokeStyle = 'rgba(130, 28, 0, 0.04)';
    for (var d2 = -45; d2 < 96; d2 += 6) {
      tctx.beginPath();
      tctx.moveTo(d2, 0);
      tctx.lineTo(d2 + 48, 48);
      tctx.stroke();
    }
    satinPattern = ctx.createPattern(tc, 'repeat');
  })();

  var VW = 0, VH = 0, HDR = 0, dpr = 1, hw = 26, fs = 18, R = 43;
  var secs = [];
  var head = 0, targetHead = 0, headInit = false;
  var marquee = 0, shimmerT = 0, lastTs = 0, raf = 0;
  var phraseCache = {};
  var clickLink = null, clickT = 0, cursorK = 0;
  var geomCache = null, geomScroll = -1, geomKey = '';
  var lastDrawTs = 0, scrollingUntil = 0, pageVisible = document.visibilityState !== 'hidden';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(e) { e = clamp(e, 0, 1); return e * e * (3 - 2 * e); }

  function isVisible(el) {
    if (!el || el.hidden || el.getAttribute('data-lenta') === 'off') return false;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    return el.getBoundingClientRect().height > 20;
  }

  function findStage(el) {
    if (el.id === 'problems') return el.querySelector(':scope > .pstage') || el;
    if (el.classList.contains('hero') || el.tagName === 'FOOTER') return el;
    return el.querySelector(':scope > .wrap') || el;
  }

  function textRectsIn(root) {
    var out = [];
    if (!root) return out;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = w.nextNode())) {
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      var range = document.createRange();
      range.selectNodeContents(n);
      var rs = range.getClientRects();
      for (var i = 0; i < rs.length; i++) {
        var r = rs[i];
        if (r.width > 0.5 && r.height > 0.5) out.push(r);
      }
    }
    return out;
  }

  function collectSections() {
    var nodes = document.querySelectorAll(SEL);
    secs = [];
    clickLink = null;
    var contentIdx = 0;
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!isVisible(el)) continue;
      var isHero = el.classList.contains('hero');
      var isFoot = el.tagName === 'FOOTER';
      var raw = (el.getAttribute('data-lenta') || '').split('|').map(function (s) { return s.trim(); }).filter(Boolean);
      if (!raw.length) raw = ['KLIQ · маркетинг под ключ', 'Живые заявки для вашего бизнеса'];
      var text = raw.join('   ·   ') + '   ·   ';
      var side = isHero ? 0 : ((contentIdx % 2 === 0) ? 1 : 0);
      if (!isHero) contentIdx++;
      if (isFoot) {
        clickLink = el.querySelector('[data-lenta-click]') ||
          [].filter.call(el.querySelectorAll('a'), function (a) { return /бесплатный разбор/i.test(a.textContent); })[0] || null;
      }
      secs.push({
        el: el,
        stage: findStage(el),
        isHero: isHero,
        isFoot: isFoot,
        side: side,
        phrases: raw,
        text: text
      });
    }
    phraseCache = {};
  }

  function measureMetrics() {
    VW = document.documentElement.clientWidth;
    VH = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var hdrEl = document.querySelector(HSEL);
    HDR = hdrEl ? Math.max(0, Math.round(hdrEl.getBoundingClientRect().bottom)) : 0;

    if (VW >= 1360) {
      hw = 26; // Native 52px thickness
    } else if (VW >= 980) {
      hw = 24; // 48px on 1280px laptops
    } else {
      hw = 10; // Compact mobile
    }
    fs = VW >= 980 ? Math.round(hw * 0.70) : 11;
    R = Math.round(hw * 2.45);
    phraseCache = {};

    cv.width = Math.round(VW * dpr);
    cv.height = Math.round(VH * dpr);
    cv.style.width = VW + 'px';
    cv.style.height = VH + 'px';
  }

  function getPhraseMetrics(secIdx) {
    var key = String(secIdx) + '_' + fs;
    var cached = phraseCache[key];
    if (cached) return cached;

    var secObj = secs[secIdx] || secs[1];
    var txt = secObj ? secObj.text : 'KLIQ   ·   ';
    ctx.font = '800 ' + fs + 'px Montserrat, Inter, sans-serif';
    var fullW = Math.max(40, ctx.measureText(txt).width);
    var offsets = new Array(txt.length + 1);
    offsets[0] = 0;
    for (var i = 1; i <= txt.length; i++) {
      offsets[i] = ctx.measureText(txt.slice(0, i)).width;
    }
    cached = { txt: txt, width: fullW, offsets: offsets };
    phraseCache[key] = cached;
    return cached;
  }

  function mapSeam(rawY, Y_TOP, Y_BOT, SH) {
    if (rawY >= HDR && rawY <= VH) {
      return Y_TOP + ((rawY - HDR) / SH) * (Y_BOT - Y_TOP);
    }
    if (rawY < HDR) {
      return Y_TOP + (rawY - HDR);
    }
    return Y_BOT + (rawY - VH);
  }

  // Compute exact viewport-space geometry for the signature final knot + hook + KLIQ cursor
  function computeFootInfo(footEl, linkEl, seamTopY) {
    if (!footEl || !linkEl) return null;
    var lr = textRectsIn(linkEl);
    if (!lr.length) return null;
    var L = lr.reduce(function (u, r) {
      return {
        l: Math.min(u.l, r.left),
        t: Math.min(u.t, r.top),
        r: Math.max(u.r, r.right),
        b: Math.max(u.b, r.bottom)
      };
    }, { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity });

    // Find the footer column containing linkEl and the next column to its right
    var col = null, nextCol = null;
    for (var el = linkEl; el && el !== footEl; el = el.parentElement) {
      var nx = el.nextElementSibling;
      if (nx && nx.getBoundingClientRect().width > 0) {
        var nxr = nx.getBoundingClientRect();
        if (nxr.left > L.r - 1 && nxr.top < L.b) {
          col = el;
          nextCol = nx;
          break;
        }
      }
    }

    var colR = L.r;
    if (col) {
      var cr = textRectsIn(col);
      for (var i = 0; i < cr.length; i++) colR = Math.max(colR, cr[i].right);
    }
    var chL = colR + 5;
    var chR = nextCol ? nextCol.getBoundingClientRect().left - 5 : VW - 12;
    if (chR - chL < 14) return null;

    var cx = (chL + chR) / 2;
    var hwE = clamp((chR - chL) / 2 - 2.2, 5.5, hw * 0.40);

    // Top of footer columns (keep the knot cleanly above ALL columns with 0px overlap)
    var cols = footEl.querySelectorAll('.g > div');
    var colTop = L.t - 60;
    if (cols.length) {
      colTop = Infinity;
      for (var ci = 0; ci < cols.length; ci++) {
        colTop = Math.min(colTop, cols[ci].getBoundingClientRect().top);
      }
    }

    // Bottom floor above copyright bar .bt
    var fa = footEl.getBoundingClientRect();
    var bt = footEl.querySelector('.bt');
    var floor = bt ? bt.getBoundingClientRect().top - 10 : fa.bottom - 24;

    var s = clamp(hw * 0.082, 1.55, 2.1);
    var T = {
      x: L.r - clamp((L.r - L.l) * 0.38, 12, 64),
      y: L.b + 2
    };
    var E = {
      x: T.x + 9.25 * s,
      y: T.y + 19.3 * s
    };

    var cornerR = Math.min(R, 48);
    var yTop = seamTopY + Math.max(44, cornerR + 8);
    var availH = colTop - 16 - hwE - yTop;
    var kb = clamp(availH / Math.PI, 15, 34);

    // If footer is still mostly below viewport, ensure knot sits neatly above colTop
    var yLow = Math.min(floor - hwE - 4, E.y + 56);
    if (yLow < E.y + 18) yLow = E.y + 18;

    var tHook = Math.max(8, (yLow - E.y) / 0.9017);
    var bx = E.x + 0.4323 * tHook;
    var wT = Math.min(hwE, 1.85 * s);

    return {
      L: L,
      cx: cx,
      hwE: hwE,
      wT: wT,
      colTop: colTop,
      floor: floor,
      s: s,
      T: T,
      E: E,
      cornerR: cornerR,
      yTop: yTop,
      kb: kb,
      yLow: yLow,
      bx: bx,
      tHook: tHook
    };
  }

  function buildLivePath() {
    var M = secs.length;
    if (M < 2 || VW < 980) return null;
    var key = VW + 'x' + VH + 'x' + HDR + 'x' + M;
    if (geomCache && geomScroll === window.scrollY && geomKey === key) return geomCache;

    var SH = Math.max(240, VH - HDR);
    var Y_TOP = HDR + hw + 2;
    var Y_BOT = VH - hw - 2;
    var xL = hw + 3;
    var xR = VW - hw - 3;

    var secR = new Array(M);
    var stgR = new Array(M);
    for (var i = 0; i < M; i++) {
      secR[i] = secs[i].el.getBoundingClientRect();
      stgR[i] = secs[i].stage.getBoundingClientRect();
    }

    var seamY = new Array(M + 1);
    for (var i = 1; i < M; i++) {
      var prevB = stgR[i - 1].bottom;
      var curT = stgR[i].top;
      var rawY;
      if (curT <= HDR + 0.5) {
        rawY = curT;
      } else if (prevB >= VH - 0.5) {
        rawY = prevB;
      } else {
        rawY = curT;
      }
      seamY[i] = mapSeam(rawY, Y_TOP, Y_BOT, SH);
    }
    seamY[M] = mapSeam(stgR[M - 1].bottom, Y_TOP, Y_BOT, SH);

    for (var i = 2; i <= M; i++) {
      if (seamY[i] < seamY[i - 1] + 4) seamY[i] = seamY[i - 1] + 4;
    }

    var lastIsFoot = secs[M - 1].isFoot;
    var fi = lastIsFoot ? computeFootInfo(secs[M - 1].el, clickLink, seamY[M - 1]) : null;

    // Build main polyline for sections 1 .. M-2 (and either foot loop or fallback for M-1)
    var verts = [];
    var segSec = [];
    var segKind = [];

    var startX = secs[1].side === 1 ? xL : xR;
    verts.push({ x: startX, y: seamY[1] });

    var loopEnd = fi ? (M - 1) : M;
    for (var i = 1; i < loopEnd; i++) {
      var sx = secs[i].side === 1 ? xR : xL;
      verts.push({ x: sx, y: seamY[i] });
      segSec.push(i);
      segKind.push('H');

      verts.push({ x: sx, y: seamY[i + 1] });
      segSec.push(i);
      segKind.push('V');
    }

    if (fi) {
      // Top horizontal of footer goes to x = fi.cx, then turns down to fi.yTop!
      verts.push({ x: fi.cx, y: seamY[M - 1] });
      segSec.push(M - 1);
      segKind.push('H');

      verts.push({ x: fi.cx, y: fi.yTop });
      segSec.push(M - 1);
      segKind.push('V_KNOT_IN');
    } else {
      var lastSide = secs[M - 1].side;
      var endX = lastSide === 1 ? xL : xR;
      verts.push({ x: endX, y: seamY[M] });
      segSec.push(M - 1);
      segKind.push('H');
    }

    var px = [], py = [], ps = [], pnx = [], pny = [], pang = [], pw = [];
    var segments = [];
    var mHStart = new Array(M + 1);
    var mHEnd = new Array(M + 1);
    var mVEnd = new Array(M + 1);

    var totalLen = 0;
    function pushPt(x, y, ang, w) {
      if (px.length > 0) {
        var dx = x - px[px.length - 1];
        var dy = y - py[py.length - 1];
        var d = Math.hypot(dx, dy);
        if (d < 0.2) return;
        totalLen += d;
      }
      px.push(x);
      py.push(y);
      ps.push(totalLen);
      pang.push(ang);
      pnx.push(-Math.sin(ang));
      pny.push(Math.cos(ang));
      pw.push(w !== undefined ? w : hw);
    }

    function sampleLine(x0, y0, x1, y1, secIdx, kind, w) {
      var dx = x1 - x0, dy = y1 - y0;
      var len = Math.hypot(dx, dy);
      if (len < 0.5) return;
      var ang = Math.atan2(dy, dx);
      var s0 = totalLen;
      var steps = Math.max(1, Math.ceil(len / STEP));
      for (var k = 0; k <= steps; k++) {
        var t = k / steps;
        pushPt(x0 + dx * t, y0 + dy * t, ang, w);
      }
      var s1 = totalLen;
      segments.push({
        type: 'line',
        x0: x0, y0: y0, x1: x1, y1: y1,
        s0: s0, s1: s1, len: s1 - s0,
        ang: ang,
        rtl: Math.cos(ang) < -0.55,
        secIdx: secIdx,
        kind: kind
      });
    }

    function computeCorner(pPrev, pCur, pNext, rad) {
      var ux = pPrev.x - pCur.x, uy = pPrev.y - pCur.y;
      var uLen = Math.hypot(ux, uy);
      var vx = pNext.x - pCur.x, vy = pNext.y - pCur.y;
      var vLen = Math.hypot(vx, vy);
      if (uLen < 1 || vLen < 1) return { ax: pCur.x, ay: pCur.y, bx: pCur.x, by: pCur.y, r: 0, da: 0 };
      ux /= uLen; uy /= uLen;
      vx /= vLen; vy /= vLen;

      var r = Math.min(rad, uLen * 0.45, vLen * 0.45);
      var ax = pCur.x + ux * r, ay = pCur.y + uy * r;
      var bx = pCur.x + vx * r, by = pCur.y + vy * r;
      var cx = ax + vx * r, cy = ay + vy * r;
      var a0 = Math.atan2(ay - cy, ax - cx);
      var a1 = Math.atan2(by - cy, bx - cx);
      var da = a1 - a0;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;

      return { ax: ax, ay: ay, bx: bx, by: by, cx: cx, cy: cy, r: r, a0: a0, da: da };
    }

    var corners = new Array(verts.length);
    for (var vi = 1; vi < verts.length - 1; vi++) {
      var rad = (fi && vi === verts.length - 2) ? fi.cornerR : R;
      corners[vi] = computeCorner(verts[vi - 1], verts[vi], verts[vi + 1], rad);
    }

    for (var si = 0; si < verts.length - 1; si++) {
      var sSec = segSec[si];
      var sKind = segKind[si];
      var startPt = si === 0 ? verts[0] : { x: corners[si].bx, y: corners[si].by };
      var endPt = (si === verts.length - 2) ? verts[si + 1] : { x: corners[si + 1].ax, y: corners[si + 1].ay };

      if (sKind === 'H') {
        if (si === 0) mHStart[1] = 0;
        else if (sSec < M) mHStart[sSec] = totalLen;
      }

      sampleLine(startPt.x, startPt.y, endPt.x, endPt.y, sSec, sKind, hw);

      if (si < verts.length - 2) {
        var cn = corners[si + 1];
        var arcLen = Math.abs(cn.da) * cn.r;
        var aSteps = Math.max(36, Math.ceil(arcLen / 1.0));
        var midStep = Math.floor(aSteps / 2);
        var arcS0 = totalLen;
        for (var ak = 1; ak <= aSteps; ak++) {
          var t = ak / aSteps;
          var a = cn.a0 + cn.da * t;
          var ptX = cn.cx + Math.cos(a) * cn.r;
          var ptY = cn.cy + Math.sin(a) * cn.r;
          var tang = a + (cn.da >= 0 ? Math.PI / 2 : -Math.PI / 2);
          pushPt(ptX, ptY, tang, hw);
          if (ak === midStep) {
            if (sKind === 'H') mHEnd[sSec] = totalLen;
            else mVEnd[sSec] = totalLen;
          }
        }
        var arcS1 = totalLen;
        segments.push({
          type: 'arc',
          cx: cn.cx, cy: cn.cy, r: cn.r,
          a0: cn.a0, da: cn.da,
          s0: arcS0, s1: arcS1, len: arcS1 - arcS0,
          secIdx: sSec,
          nextSecIdx: segSec[si + 1],
          kind: sKind
        });
      } else if (!fi) {
        mHEnd[M] = totalLen;
      }
    }

    // Append signature final KNOT (петелька) + vertical channel + HOOK to KLIQ cursor!
    var lift = null;
    var textStopS = totalLen;
    if (fi) {
      var iK0 = px.length - 1;
      var sK0 = totalLen;
      var b = fi.kb, a = b * 0.5, yK = fi.yTop + Math.PI * a;
      var knotSteps = 72;
      var iK1 = iK0, iK2 = iK0;

      // Elongated cycloid knot: curves left and crosses over itself with C1 vertical entry & exit
      for (var kj = 1; kj <= knotSteps; kj++) {
        var ph = -Math.PI + 2 * Math.PI * kj / knotSteps;
        var kx = fi.cx - b * (1 + Math.cos(ph));
        var ky = yK + a * ph - b * Math.sin(ph);
        var dxdp = b * Math.sin(ph);
        var dydp = a - b * Math.cos(ph);
        var kang = Math.atan2(dydp, dxdp);
        pushPt(kx, ky, kang, fi.hwE);
        if (kj === Math.floor(knotSteps / 2)) iK1 = px.length - 1;
      }
      iK2 = px.length - 1;

      // Hook polyline: (cx, knotEndY) -> (cx, yLow) -> (bx, yLow) -> (E.x, E.y)
      var hVerts = [
        { x: fi.cx, y: py[px.length - 1] },
        { x: fi.cx, y: fi.yLow },
        { x: fi.bx, y: fi.yLow },
        { x: fi.E.x, y: fi.E.y }
      ];
      var room = Math.max(8, fi.cx - fi.bx);
      var rH1 = Math.min(26, room * 0.46, Math.max(8, (fi.yLow - hVerts[0].y) * 0.45));
      var rH2 = Math.min(22, room * 0.46, fi.tHook * 0.45);
      var cH1 = computeCorner(hVerts[0], hVerts[1], hVerts[2], rH1);
      var cH2 = computeCorner(hVerts[1], hVerts[2], hVerts[3], rH2);

      function pushSegStraight(p0, p1, w) {
        var dx = p1.x - p0.x, dy = p1.y - p0.y;
        var len = Math.hypot(dx, dy);
        if (len < 0.5) return;
        var ang = Math.atan2(dy, dx);
        var st = Math.max(1, Math.ceil(len / 2.5));
        for (var k = 1; k <= st; k++) {
          pushPt(p0.x + dx * (k / st), p0.y + dy * (k / st), ang, w);
        }
      }
      function pushSegArc(cn, w) {
        if (!cn || cn.r < 0.5) return;
        var al = Math.abs(cn.da) * cn.r;
        var st = Math.max(16, Math.ceil(al / 1.5));
        for (var k = 1; k <= st; k++) {
          var angA = cn.a0 + cn.da * (k / st);
          var tang = angA + (cn.da >= 0 ? Math.PI / 2 : -Math.PI / 2);
          pushPt(cn.cx + Math.cos(angA) * cn.r, cn.cy + Math.sin(angA) * cn.r, tang, w);
        }
      }

      pushSegStraight(hVerts[0], { x: cH1.ax, y: cH1.ay }, fi.hwE);
      pushSegArc(cH1, fi.hwE);
      var iLow = px.length - 1;
      pushSegStraight({ x: cH1.bx, y: cH1.by }, { x: cH2.ax, y: cH2.ay }, fi.hwE);
      pushSegArc(cH2, fi.hwE);
      pushSegStraight({ x: cH2.bx, y: cH2.by }, hVerts[3], fi.wT);

      // Smoothly taper width:
      // 1) hw -> fi.hwE over the 170px approaching the knot entry (sK0)
      var taperDist = 170;
      var sTaper0 = Math.max(0, sK0 - taperDist);
      textStopS = Math.max(0, sK0 - taperDist * 0.72);
      var sLow = ps[iLow];
      var sEnd = totalLen;

      for (var n = 0; n < px.length; n++) {
        var sn = ps[n];
        if (sn < sTaper0) {
          pw[n] = hw;
        } else if (sn <= sK0) {
          pw[n] = hw + (fi.hwE - hw) * smooth((sn - sTaper0) / Math.max(1, sK0 - sTaper0));
        } else if (sn <= sLow) {
          pw[n] = fi.hwE;
        } else {
          pw[n] = fi.hwE + (fi.wT - fi.hwE) * smooth((sn - sLow) / Math.max(1, sEnd - sLow));
        }
      }

      // Lift range: upper crossing branch of the knot (iK1 .. iK2 + 6) renders OVER the lower branch with 3D shadow
      lift = [iK1, Math.min(px.length - 1, iK2 + 6)];
    }

    // Strictly C0-continuous scroll-synced targetHead (V17):
    // Maps each section's full scroll span [yLock[i], yLock[i+1]] smoothly across [mHEnd[i], mHEnd[i+1]]
    // (and final section #lead -> footer smoothly to totalLen) with ZERO kinks, ZERO teleports, ZERO dead zones.
    var heroSpan = Math.max(1, secR[0].height);
    var heroP = clamp((HDR - secR[0].top) / heroSpan, 0, 1);
    var tHead = heroP * (mHEnd[1] || 0);

    for (var i = 1; i < M - 1; i++) {
      var r = secR[i];
      if (r.top <= HDR + 0.5) {
        var span = Math.max(1, r.height);
        var u = clamp((HDR - r.top) / span, 0, 1);
        var hStart = mHEnd[i] || 0;
        var hEnd = (i === M - 2) ? totalLen : (mHEnd[i + 1] || totalLen);
        tHead = hStart + u * (hEnd - hStart);
      }
    }

    var maxScroll = Math.max(1, document.documentElement.scrollHeight - VH);
    if (window.scrollY >= maxScroll - 2) tHead = totalLen;
    if (window.scrollY <= 1) tHead = 0;

    geomCache = {
      px: px, py: py, ps: ps, pnx: pnx, pny: pny, pang: pang, pw: pw,
      segments: segments,
      totalLen: totalLen,
      targetHead: tHead,
      mHStart: mHStart, mHEnd: mHEnd, mVEnd: mVEnd,
      seamY: seamY,
      fi: fi,
      lift: lift,
      textStopS: textStopS
    };
    geomScroll = window.scrollY;
    geomKey = key;
    return geomCache;
  }

  function idxAtS(ps, s) {
    var lo = 0, hi = ps.length - 1;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (ps[mid] < s) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  function sampleAtS(path, s) {
    var ps = path.ps, px = path.px, py = path.py, pnx = path.pnx, pny = path.pny, pang = path.pang, pw = path.pw;
    var n = ps.length;
    if (s <= 0) return { x: px[0], y: py[0], nx: pnx[0], ny: pny[0], ang: pang[0], w: pw[0] };
    if (s >= ps[n - 1]) return { x: px[n - 1], y: py[n - 1], nx: pnx[n - 1], ny: pny[n - 1], ang: pang[n - 1], w: pw[n - 1] };
    var hi = idxAtS(ps, s);
    var lo = Math.max(0, hi - 1);
    var ds = ps[hi] - ps[lo];
    var t = ds > 0.0001 ? clamp((s - ps[lo]) / ds, 0, 1) : 0;
    var x = px[lo] + (px[hi] - px[lo]) * t;
    var y = py[lo] + (py[hi] - py[lo]) * t;
    var nx = pnx[lo] + (pnx[hi] - pnx[lo]) * t;
    var ny = pny[lo] + (pny[hi] - pny[lo]) * t;
    var nl = Math.hypot(nx, ny) || 1;
    var w = pw[lo] + (pw[hi] - pw[lo]) * t;
    return { x: x, y: y, nx: nx / nl, ny: ny / nl, ang: pang[hi], w: w };
  }

  // Build variable-width ribbon outline Path2D for point range [a, b]
  function buildBandPath(path, a, b, curHead, isTipPart, tipPt, frac, dyOff) {
    var px = path.px, py = path.py, ps = path.ps, pnx = path.pnx, pny = path.pny, pw = path.pw;
    var leftPts = [];
    var rightPts = [];
    var hasNose = isTipPart && cursorK <= 0.05;
    var noseLen = (tipPt ? tipPt.w : hw) * 1.45;

    for (var k = a; k <= b; k++) {
      var s = ps[k];
      if (isTipPart && s > curHead) break;
      var w = pw[k] * frac;
      if (hasNose && curHead - s < noseLen) {
        var u = clamp(1 - (curHead - s) / noseLen, 0, 1);
        w *= Math.sqrt(Math.max(0.015, 1 - u * u));
      }
      var cy = py[k] + (dyOff ? dyOff * pw[k] : 0);
      leftPts.push([px[k] + pnx[k] * w, cy + pny[k] * w]);
      rightPts.push([px[k] - pnx[k] * w, cy - pny[k] * w]);
    }
    if (isTipPart && tipPt) {
      var tw = hasNose ? 0 : tipPt.w * frac;
      var tcy = tipPt.y + (dyOff ? dyOff * tipPt.w : 0);
      if (tw > 0.2) {
        leftPts.push([tipPt.x + tipPt.nx * tw, tcy + tipPt.ny * tw]);
        rightPts.push([tipPt.x - tipPt.nx * tw, tcy - tipPt.ny * tw]);
      } else {
        leftPts.push([tipPt.x, tcy]);
      }
    }
    if (leftPts.length < 2) return null;

    var p = new Path2D();
    p.moveTo(leftPts[0][0], leftPts[0][1]);
    for (var i = 1; i < leftPts.length; i++) p.lineTo(leftPts[i][0], leftPts[i][1]);
    for (var j = rightPts.length - 1; j >= 0; j--) p.lineTo(rightPts[j][0], rightPts[j][1]);
    p.closePath();
    return p;
  }

  function renderPart(path, a, b, curHead, isTipPart, tipPt, isLiftPart, drawTexts) {
    var px = path.px, py = path.py, ps = path.ps, pnx = path.pnx, pny = path.pny, pw = path.pw;
    var body = buildBandPath(path, a, b, curHead, isTipPart, tipPt, 1.0, 0);
    if (!body) return;

    var avgW = (pw[a] + pw[b]) * 0.5;
    var wRatio = clamp(avgW / hw, 0.28, 1);

    // 1. Floating 3D Drop Shadow (extra crisp cast shadow on the upper crossing branch of the knot!)
    ctx.save();
    if (isLiftPart) {
      ctx.shadowColor = 'rgba(68, 18, 0, 0.44)';
      ctx.shadowBlur = 11;
      ctx.shadowOffsetX = 1.5;
      ctx.shadowOffsetY = 5;
    } else {
      ctx.shadowColor = 'rgba(88, 24, 0, 0.28)';
      ctx.shadowBlur = 20 * wRatio;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 8 * wRatio;
    }
    ctx.fillStyle = '#C93800';
    ctx.fill(body);
    ctx.restore();

    // 2. Physical 3D Extruded Bottom Rim / Thickness
    ctx.save();
    ctx.translate(0, 3.8 * wRatio);
    ctx.fillStyle = '#B22F00';
    ctx.fill(body);
    ctx.restore();

    // 3. Sculpted 3D Cylindrical Satin Body clipped inside smooth body
    ctx.save();
    ctx.clip(body);

    ctx.fillStyle = '#DF4000';
    ctx.fill(body);

    var b1 = buildBandPath(path, a, b, curHead, isTipPart, tipPt, 0.94, 0);
    if (b1) { ctx.fillStyle = '#F24D00'; ctx.fill(b1); }

    var b2 = buildBandPath(path, a, b, curHead, isTipPart, tipPt, 0.78, 0);
    if (b2) { ctx.fillStyle = '#FF5B02'; ctx.fill(b2); }

    var b3 = buildBandPath(path, a, b, curHead, isTipPart, tipPt, 0.54, 0);
    if (b3) { ctx.fillStyle = '#FF6F1F'; ctx.fill(b3); }

    // Sunlit 3D satin crown slightly shifted upward
    var bCrown = buildBandPath(path, a, b, curHead, isTipPart, tipPt, 0.28, -0.14);
    if (bCrown) { ctx.fillStyle = 'rgba(255, 162, 96, 0.44)'; ctx.fill(bCrown); }

    // Directional top glossy edge & lower sculpted bevel edge
    ctx.beginPath();
    for (var ek = a; ek <= b; ek++) {
      if (isTipPart && ps[ek] > curHead) break;
      var ux = px[ek] - pnx[ek] * (pw[ek] * 0.80);
      var uy = py[ek] - pny[ek] * (pw[ek] * 0.80);
      if (ek === a) ctx.moveTo(ux, uy); else ctx.lineTo(ux, uy);
    }
    ctx.strokeStyle = 'rgba(255, 244, 230, 0.46)';
    ctx.lineWidth = Math.max(1.2, 2.2 * wRatio);
    ctx.stroke();

    ctx.beginPath();
    for (var ek2 = a; ek2 <= b; ek2++) {
      if (isTipPart && ps[ek2] > curHead) break;
      var bx = px[ek2] + pnx[ek2] * (pw[ek2] * 0.82);
      var by = py[ek2] + pny[ek2] * (pw[ek2] * 0.82);
      if (ek2 === a) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
    }
    ctx.strokeStyle = 'rgba(130, 28, 0, 0.30)';
    ctx.lineWidth = Math.max(1.4, 2.8 * wRatio);
    ctx.stroke();

    // Fine 3D satin diagonal micro-texture
    if (satinPattern) {
      ctx.fillStyle = satinPattern;
      ctx.fill(body);
    }

    // Living Specular Shimmer Waves gliding smoothly along the 3D surface
    var sVis0 = ps[a];
    var sVis1 = Math.min(curHead, ps[b]);
    var shimmerSpan = 640;
    var firstShimmer = Math.floor(sVis0 / shimmerSpan) * shimmerSpan + (shimmerT % shimmerSpan);
    for (var ss = firstShimmer - shimmerSpan; ss <= sVis1 + shimmerSpan; ss += shimmerSpan) {
      if (ss < sVis0 - 120 || ss > sVis1 + 120) continue;
      var sp = sampleAtS(path, clamp(ss, 0, curHead));
      if (sp.y < HDR - 120 || sp.y > VH + 120) continue;
      var radG = sp.w * 4.2;
      var g = ctx.createRadialGradient(sp.x, sp.y - sp.w * 0.18, 1, sp.x, sp.y, radG);
      g.addColorStop(0, 'rgba(255, 244, 226, 0.24)');
      g.addColorStop(0.5, 'rgba(255, 210, 165, 0.09)');
      g.addColorStop(1, 'rgba(255, 180, 120, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, radG, 0, Math.PI * 2);
      ctx.fill();
    }

    // Emerging 3D Head Lift / Warm Specular Glint right at the rounded nose
    if (isTipPart && cursorK <= 0.05 && tipPt && tipPt.y >= HDR - 80 && tipPt.y <= VH + 80) {
      var noseCenter = sampleAtS(path, Math.max(0, curHead - tipPt.w * 0.72));
      var ng = ctx.createRadialGradient(noseCenter.x, noseCenter.y - tipPt.w * 0.2, 1, noseCenter.x, noseCenter.y, tipPt.w * 2.1);
      ng.addColorStop(0, 'rgba(255, 248, 235, 0.42)');
      ng.addColorStop(0.45, 'rgba(255, 195, 130, 0.16)');
      ng.addColorStop(1, 'rgba(255, 140, 60, 0)');
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(noseCenter.x, noseCenter.y, tipPt.w * 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. RAZOR-SHARP NATIVE-KERNED EMBOSSED TEXT (V17: shadowBlur=0, whole-glyph safe edges, generous smooth arcs)
    function snapGlyphUp(xTarget, originX, offs, pwM) {
      var rel = ((xTarget - originX) % pwM + pwM) % pwM;
      var lo = 0, hi = offs.length - 2;
      while (lo < hi) {
        var mid = (lo + hi) >> 1;
        if (offs[mid + 1] <= rel + 0.05) lo = mid + 1;
        else hi = mid;
      }
      if (rel - offs[lo] < 0.5) return xTarget - (rel - offs[lo]);
      return xTarget + (offs[lo + 1] - rel);
    }
    function snapGlyphDown(xTarget, originX, offs, pwM) {
      var rel = ((xTarget - originX) % pwM + pwM) % pwM;
      var lo = 0, hi = offs.length - 2;
      while (lo < hi) {
        var mid = (lo + hi) >> 1;
        if (offs[mid + 1] <= rel + 0.05) lo = mid + 1;
        else hi = mid;
      }
      if (offs[lo + 1] - rel < 0.5) return xTarget + (offs[lo + 1] - rel);
      return xTarget - (rel - offs[lo]);
    }

    if (drawTexts) {
      ctx.font = '800 ' + fs + 'px Montserrat, Inter, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(115, 26, 0, 0.36)';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 1;

      var textCutS = Math.min(path.textStopS, Math.max(0, curHead - hw * 1.55));
      var segs = path.segments;

      for (var si = 0; si < segs.length; si++) {
        var seg = segs[si];
        if (seg.s0 >= textCutS) break;
        if (seg.s1 < sVis0 - 40) continue;

        if (seg.type === 'line') {
          var minY = Math.min(seg.y0, seg.y1);
          var maxY = Math.max(seg.y0, seg.y1);
          if (maxY < HDR - 40 || minY > VH + 40) continue;

          var pm = getPhraseMetrics(seg.secIdx);
          var txt = pm.txt;
          var pwM = pm.width;
          var offsL = pm.offsets;

          var drawEndS = Math.min(seg.s1, textCutS);
          var drawLen = drawEndS - seg.s0;
          if (drawLen < 16) continue;

          ctx.save();
          ctx.textAlign = 'left';

          if (!seg.rtl) {
            ctx.translate(seg.x0, seg.y0);
            ctx.rotate(seg.ang);

            var phase = ((seg.s0 - marquee) % pwM + pwM) % pwM;
            var originX = -phase;
            var clipL = snapGlyphUp(2, originX, offsL, pwM);
            var clipR = snapGlyphDown(drawLen - 2, originX, offsL, pwM);
            if (clipR - clipL >= 8) {
              ctx.beginPath();
              ctx.rect(clipL, -hw, clipR - clipL, hw * 2);
              ctx.clip();

              var x = originX;
              while (x + pwM < clipL) x += pwM;
              while (x < clipR + pwM) {
                ctx.fillText(txt, x, 0);
                x += pwM;
              }
            }
          } else {
            var visStartX = seg.len - drawLen;
            ctx.translate(seg.x1, seg.y1);
            ctx.rotate(seg.ang + Math.PI);

            var phaseR = ((marquee) % pwM + pwM) % pwM;
            var originXR = -phaseR;
            var clipLR = snapGlyphUp(visStartX + 4, originXR, offsL, pwM);
            var clipRR = snapGlyphDown(seg.len - 4, originXR, offsL, pwM);
            if (clipRR - clipLR >= 8) {
              ctx.beginPath();
              ctx.rect(clipLR, -hw, clipRR - clipLR, hw * 2);
              ctx.clip();

              var xR = originXR;
              while (xR + pwM < clipLR) xR += pwM;
              while (xR < clipRR + pwM) {
                ctx.fillText(txt, xR, 0);
                xR += pwM;
              }
            }
          }
          ctx.restore();
        } else if (seg.type === 'arc' && seg.r > 8) {
          if (seg.cy + seg.r < HDR - 40 || seg.cy - seg.r > VH + 40) continue;
          var arcEndS = Math.min(seg.s1, textCutS);
          var arcVisLen = arcEndS - seg.s0;
          if (arcVisLen < 12) continue;

          var sTang = seg.a0 + (seg.da >= 0 ? Math.PI / 2 : -Math.PI / 2);
          var eTang = seg.a0 + seg.da + (seg.da >= 0 ? Math.PI / 2 : -Math.PI / 2);
          if (Math.cos(sTang) < -0.55 || Math.cos(eTang) < -0.55) {
            // RTL corner where reading orientation switches between horizontal and vertical:
            // draw crisp centered dot accents along the generous curve (zero blurred/reversed glyphs)
            var dotFracs = [0.32, 0.5, 0.68];
            ctx.save();
            ctx.textAlign = 'center';
            for (var df = 0; df < dotFracs.length; df++) {
              if (dotFracs[df] * seg.len > arcVisLen - 4) break;
              var dAng = seg.a0 + seg.da * dotFracs[df];
              var dotX = seg.cx + Math.cos(dAng) * seg.r;
              var dotY = seg.cy + Math.sin(dAng) * seg.r;
              if (dotY >= HDR && dotY <= VH) {
                ctx.fillText('·', dotX, dotY);
              }
            }
            ctx.restore();
            continue;
          }

          var pmA = getPhraseMetrics(seg.secIdx);
          var txtA = pmA.txt;
          var pwA = pmA.width;
          var offs = pmA.offsets;

          ctx.save();
          ctx.textAlign = 'center';

          var arcTrack = 1.10;
          var phaseA = ((seg.s0 - marquee) % pwA + pwA) % pwA;
          var ci = 0;
          while (ci < txtA.length - 1 && offs[ci + 1] <= phaseA) ci++;
          var localS = (offs[ci] - phaseA) * arcTrack;

          var guard = 0;
          while (localS < arcVisLen && guard < 80) {
            guard++;
            var cw = (offs[ci + 1] - offs[ci]) * arcTrack;
            var midS = localS + cw * 0.5;
            if (localS >= 3 && (localS + cw) <= arcVisLen - 3 && txtA[ci] !== ' ') {
              var frac = midS / seg.len;
              var angC = seg.a0 + seg.da * frac;
              var cxC = seg.cx + Math.cos(angC) * seg.r;
              var cyC = seg.cy + Math.sin(angC) * seg.r;
              var tangC = angC + (seg.da >= 0 ? Math.PI / 2 : -Math.PI / 2);
              if (Math.cos(tangC) < -0.55) tangC += Math.PI;
              ctx.save();
              ctx.translate(cxC, cyC);
              ctx.rotate(tangC);
              ctx.fillText(txtA[ci], 0, 0);
              ctx.restore();
            }
            localS += cw;
            ci++;
            if (ci >= txtA.length) ci = 0;
          }
          ctx.restore();
        }
      }
    }

    ctx.restore(); // end clip(body)

    // 5. Crisp sculpted outer rim stroke (only outer left/right edges so layered knot parts have ZERO internal seam!)
    ctx.strokeStyle = 'rgba(138, 34, 0, 0.34)';
    ctx.lineWidth = Math.max(0.85, 1.05 * wRatio);
    var hasNoseEdge = isTipPart && cursorK <= 0.05;
    var noseLenEdge = (tipPt ? tipPt.w : hw) * 1.45;
    ctx.beginPath();
    for (var s1 = a; s1 <= b; s1++) {
      if (isTipPart && ps[s1] > curHead) break;
      var w1 = pw[s1];
      if (hasNoseEdge && curHead - ps[s1] < noseLenEdge) {
        var u1 = clamp(1 - (curHead - ps[s1]) / noseLenEdge, 0, 1);
        w1 *= Math.sqrt(Math.max(0.015, 1 - u1 * u1));
      }
      var lx1 = px[s1] + pnx[s1] * w1, ly1 = py[s1] + pny[s1] * w1;
      if (s1 === a) ctx.moveTo(lx1, ly1); else ctx.lineTo(lx1, ly1);
    }
    if (isTipPart && tipPt && hasNoseEdge) ctx.lineTo(tipPt.x, tipPt.y);
    ctx.stroke();

    ctx.beginPath();
    for (var s2 = a; s2 <= b; s2++) {
      if (isTipPart && ps[s2] > curHead) break;
      var w2 = pw[s2];
      if (hasNoseEdge && curHead - ps[s2] < noseLenEdge) {
        var u2 = clamp(1 - (curHead - ps[s2]) / noseLenEdge, 0, 1);
        w2 *= Math.sqrt(Math.max(0.015, 1 - u2 * u2));
      }
      var rx2 = px[s2] - pnx[s2] * w2, ry2 = py[s2] - pny[s2] * w2;
      if (s2 === a) ctx.moveTo(rx2, ry2); else ctx.lineTo(rx2, ry2);
    }
    if (isTipPart && tipPt && hasNoseEdge) ctx.lineTo(tipPt.x, tipPt.y);
    ctx.stroke();
  }

  function drawCursor(fi, now) {
    if (!fi || cursorK <= 0) return;
    var T = fi.T, E = fi.E, s = fi.s, k = cursorK, press = 1;
    var t = clickT ? (now - clickT) / 1000 : -1;
    if (t >= 0 && t < 0.34 && !reduce) press = 1 - 0.16 * Math.sin(Math.PI * t / 0.34);

    // Expanding orange click ripple rings around "Бесплатный разбор"
    if (t >= 0 && !reduce) {
      for (var rp = 0; rp < 2; rp++) {
        var e = (t - 0.10 - rp * 0.20) / 0.80;
        if (e <= 0 || e >= 1) continue;
        ctx.beginPath();
        ctx.arc(T.x, T.y, 5 + 30 * (s / 2) * e, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 91, 2, ' + (0.58 * (1 - e)).toFixed(3) + ')';
        ctx.lineWidth = 2.2 * (1 - e) + 0.6;
        ctx.stroke();
      }
    }

    ctx.save();
    ctx.translate(E.x, E.y);
    ctx.scale(k, k);
    ctx.translate(T.x - E.x, T.y - E.y);
    ctx.scale(s * press, s * press);
    ctx.translate(-3, -2);

    ctx.save();
    ctx.shadowColor = 'rgba(92, 26, 0, 0.36)';
    ctx.shadowBlur = 7 * k;
    ctx.shadowOffsetX = 1.5 * k;
    ctx.shadowOffsetY = 3.5 * k;
    var gr = ctx.createLinearGradient(3, 2, 13, 21);
    gr.addColorStop(0, '#FFA35A');
    gr.addColorStop(0.38, '#FF6E14');
    gr.addColorStop(0.8, '#FF5600');
    gr.addColorStop(1, '#F04A00');
    ctx.fillStyle = gr;
    ctx.fill(CURSOR);
    ctx.restore();

    ctx.save();
    ctx.clip(CURSOR);
    var hl = ctx.createRadialGradient(6, 7.5, 0, 6, 7.5, 7.5);
    hl.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
    hl.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = hl;
    ctx.fillRect(-2, -2, 20, 26);
    ctx.beginPath();
    ctx.moveTo(3.6, 4.2);
    ctx.lineTo(4.1, 17.4);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 0.55;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = 'rgba(142, 44, 0, 0.82)';
    ctx.lineWidth = 0.22;
    ctx.lineJoin = 'round';
    ctx.stroke(CURSOR);
    ctx.restore();
  }

  function render(path, curHead, now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, VW, VH);

    if (!path || curHead < 8) return;

    var py = path.py, ps = path.ps;
    var hi = idxAtS(ps, curHead);
    if (hi < 2) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, HDR, VW, VH - HDR);
    ctx.clip();

    var i0 = 0, i1 = hi;
    while (i0 < hi && py[i0] < HDR - 160 && py[Math.min(hi, i0 + 8)] < HDR - 160) i0 += 8;
    i0 = Math.max(0, i0 - 10);
    while (i1 > i0 && py[i1] > VH + 160 && py[Math.max(i0, i1 - 8)] > VH + 160) i1 -= 8;
    i1 = Math.min(hi, i1 + 10);
    if (i1 - i0 < 2) { ctx.restore(); return; }

    var isAtTip = (i1 === hi);
    var tipPt = isAtTip ? sampleAtS(path, curHead) : null;

    var lift = path.lift;
    if (lift && i1 > lift[0]) {
      // Draw in 3 layered parts so the upper crossing branch of the 3D knot casts a real shadow over the lower branch!
      var p0End = Math.min(i1, lift[0] + 1);
      if (p0End - i0 >= 2) {
        renderPart(path, i0, p0End, curHead, isAtTip && p0End === hi, tipPt, false, true);
      }

      var p1Start = Math.max(i0, lift[0]);
      var p1End = Math.min(i1, lift[1]);
      if (p1End - p1Start >= 2) {
        renderPart(path, p1Start, p1End, curHead, isAtTip && p1End === hi, tipPt, true, false);
      }

      if (i1 > lift[1]) {
        var p2Start = Math.max(i0, lift[1] - 2);
        if (i1 - p2Start >= 2) {
          renderPart(path, p2Start, i1, curHead, isAtTip, tipPt, false, false);
        }
      }
    } else {
      renderPart(path, i0, i1, curHead, isAtTip, tipPt, false, true);
    }

    if (path.fi && cursorK > 0) {
      drawCursor(path.fi, now);
    }

    ctx.restore();
  }

  function tick(ts) {
    raf = 0;
    if (!pageVisible) return;
    raf = requestAnimationFrame(tick);
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;

    if (!reduce) {
      marquee += dt * 34;
      shimmerT += dt * 115;
    }

    var scrolling = ts < scrollingUntil;
    var settled = headInit && Math.abs(targetHead - head) < 0.4;
    if (!scrolling && settled && !reduce && lastDrawTs && ts - lastDrawTs < 32) {
      return;
    }
    lastDrawTs = ts;

    var path = buildLivePath();
    if (!path) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, VW, VH);
      return;
    }

    targetHead = path.targetHead;
    if (!headInit || Math.abs(targetHead - head) > 3200) {
      head = targetHead;
      headInit = true;
    } else {
      var alpha = 1 - Math.exp(-9.5 * dt);
      head += (targetHead - head) * alpha;
      if (Math.abs(targetHead - head) < 0.4) head = targetHead;
    }

    if (path.fi) {
      var span = 56;
      cursorK = smooth((head - (path.totalLen - span)) / span);
      if (head >= path.totalLen - 6 && !clickT) {
        clickT = ts;
        if (clickLink) clickLink.classList.add('kl-lenta-hit');
      }
      if (head < path.totalLen - 40 && clickT) {
        clickT = 0;
        if (clickLink) clickLink.classList.remove('kl-lenta-hit');
      }
    } else {
      cursorK = 0;
      if (clickT) {
        clickT = 0;
        if (clickLink) clickLink.classList.remove('kl-lenta-hit');
      }
    }

    render(path, head, ts);
  }

  function rebuild() {
    geomCache = null;
    geomScroll = -1;
    measureMetrics();
    collectSections();
    var path = buildLivePath();
    if (path) {
      head = targetHead = path.targetHead;
      headInit = true;
      if (path.fi) {
        cursorK = smooth((head - (path.totalLen - 56)) / 56);
        if (head >= path.totalLen - 6) {
          if (!clickT) clickT = performance.now();
          if (clickLink) clickLink.classList.add('kl-lenta-hit');
        } else {
          clickT = 0;
          if (clickLink) clickLink.classList.remove('kl-lenta-hit');
        }
      }
      render(path, head, performance.now());
    }
  }

  window.KliqLenta = {
    rebuild: rebuild,
    getState: function () {
      var path = buildLivePath();
      return {
        version: 'v17',
        hw: hw,
        thickness: hw * 2,
        fs: fs,
        R: R,
        dpr: dpr,
        head: Math.round(head),
        targetHead: Math.round(targetHead),
        totalLen: path ? Math.round(path.totalLen) : 0,
        cursorK: Number(cursorK.toFixed(3)),
        hasFootLoop: !!(path && path.fi),
        footInfo: path && path.fi ? {
          cx: Math.round(path.fi.cx),
          hwE: Number(path.fi.hwE.toFixed(1)),
          yTop: Math.round(path.fi.yTop),
          kb: Number(path.fi.kb.toFixed(1)),
          colTop: Math.round(path.fi.colTop),
          yLow: Math.round(path.fi.yLow),
          floor: Math.round(path.fi.floor),
          T: { x: Math.round(path.fi.T.x), y: Math.round(path.fi.T.y) },
          E: { x: Math.round(path.fi.E.x), y: Math.round(path.fi.E.y) }
        } : null,
        sections: secs.map(function (s, idx) {
          var r = s.el.getBoundingClientRect();
          var sr = s.stage.getBoundingClientRect();
          return {
            idx: idx,
            id: s.el.id || s.el.className,
            side: s.side,
            phrases: s.phrases,
            secTop: Math.round(r.top),
            secBot: Math.round(r.bottom),
            stgTop: Math.round(sr.top),
            stgBot: Math.round(sr.bottom),
            seamY: path && path.seamY[idx] !== undefined ? Math.round(path.seamY[idx]) : null
          };
        })
      };
    }
  };

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(rebuild, 80);
  }, { passive: true });

  function startLoop() {
    if (!raf && pageVisible) raf = requestAnimationFrame(tick);
  }

  function start() {
    rebuild();
    startLoop();
  }

  window.addEventListener('scroll', function () {
    scrollingUntil = performance.now() + 180;
    geomCache = null;
  }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    pageVisible = document.visibilityState !== 'hidden';
    if (!pageVisible) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      lastTs = 0;
    } else {
      startLoop();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
  window.addEventListener('load', function () {
    setTimeout(rebuild, 150);
  });
})();
