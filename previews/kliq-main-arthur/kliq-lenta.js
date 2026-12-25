/* KLIQ · Лента V15 — ОДНА цельная живая 3D-лента-змейка с объёмной сатиновой текстурой,
   плавным всплывающим носиком, кристально чётким текстом (нативный кернинг fillText на прямых)
   и сохранённой на 100% жёсткой синхронизацией V14 со sticky-блоками и скроллом. */
(function () {
  'use strict';

  var SCRIPT = document.currentScript || { getAttribute: function () { return null; } };
  var SEL = SCRIPT.getAttribute('data-sections') || 'body > section, body > footer';
  var HSEL = SCRIPT.getAttribute('data-header') || '.hdr, body > header';
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduce = !!(mq && mq.matches);

  var STEP = 3;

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
    // Fine diagonal satin sheen lines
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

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

  function collectSections() {
    var nodes = document.querySelectorAll(SEL);
    secs = [];
    var contentIdx = 0;
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!isVisible(el)) continue;
      var isHero = el.classList.contains('hero');
      var isFoot = el.tagName === 'FOOTER';
      var raw = (el.getAttribute('data-lenta') || '').split('|').map(function (s) { return s.trim(); }).filter(Boolean);
      if (!raw.length) raw = ['KLIQ · маркетинг под ключ', 'Заявки, а не отписки'];
      var text = raw.join('   ·   ') + '   ·   ';
      var side = isHero ? 0 : ((contentIdx % 2 === 0) ? 1 : 0);
      if (!isHero) contentIdx++;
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
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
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
    // Generous radius > hw so inner corner is a smooth 17px curve (zero pinch/kink!)
    R = Math.round(hw * 1.65);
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
    // Exact native cumulative character X-offsets for seamless corner arcs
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

  function buildLivePath() {
    var M = secs.length;
    if (M < 2 || VW < 980) return null;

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

    var verts = [];
    var segSec = [];
    var segKind = [];

    var startX = secs[1].side === 1 ? xL : xR;
    verts.push({ x: startX, y: seamY[1] });

    for (var i = 1; i < M; i++) {
      var sx = secs[i].side === 1 ? xR : xL;
      verts.push({ x: sx, y: seamY[i] });
      segSec.push(i);
      segKind.push('H');

      verts.push({ x: sx, y: seamY[i + 1] });
      segSec.push(i);
      segKind.push('V');
    }

    var lastSide = secs[M - 1].side;
    var endX = lastSide === 1 ? xL : xR;
    verts.push({ x: endX, y: seamY[M] });
    segSec.push(M - 1);
    segKind.push('H');

    var px = [], py = [], ps = [], pnx = [], pny = [], pang = [];
    var segments = []; // structured straight lines + smooth circular arcs
    var mHStart = new Array(M + 1);
    var mHEnd = new Array(M + 1);
    var mVEnd = new Array(M + 1);

    var totalLen = 0;
    function pushPt(x, y, ang) {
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
    }

    function sampleLine(x0, y0, x1, y1, secIdx, kind) {
      var dx = x1 - x0, dy = y1 - y0;
      var len = Math.hypot(dx, dy);
      if (len < 0.5) return;
      var ang = Math.atan2(dy, dx);
      var s0 = totalLen;
      var steps = Math.max(1, Math.ceil(len / STEP));
      for (var k = 0; k <= steps; k++) {
        var t = k / steps;
        pushPt(x0 + dx * t, y0 + dy * t, ang);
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
      corners[vi] = computeCorner(verts[vi - 1], verts[vi], verts[vi + 1], R);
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

      sampleLine(startPt.x, startPt.y, endPt.x, endPt.y, sSec, sKind);

      if (si < verts.length - 2) {
        var cn = corners[si + 1];
        var arcLen = Math.abs(cn.da) * cn.r;
        // High density arc sampling (1.5px steps, min 24) for glass-smooth 3D curves
        var aSteps = Math.max(24, Math.ceil(arcLen / 1.5));
        var midStep = Math.floor(aSteps / 2);
        var arcS0 = totalLen;
        for (var ak = 1; ak <= aSteps; ak++) {
          var t = ak / aSteps;
          var a = cn.a0 + cn.da * t;
          var ptX = cn.cx + Math.cos(a) * cn.r;
          var ptY = cn.cy + Math.sin(a) * cn.r;
          var tang = a + (cn.da >= 0 ? Math.PI / 2 : -Math.PI / 2);
          pushPt(ptX, ptY, tang);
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
      } else {
        mHEnd[M] = totalLen;
      }
    }

    // Exact scroll-synced targetHead (100% V14 mechanics preserved)
    var heroP = clamp((HDR - secR[0].top) / SH, 0, 1);
    var tHead = heroP * (mHEnd[1] || 0);

    for (var i = 1; i < M - 1; i++) {
      var r = secR[i];
      if (r.top <= HDR + 1) {
        var runway = Math.max(1, r.height - SH);
        var p = clamp((HDR - r.top) / runway, 0, 1);
        var hStart = mHEnd[i];
        var vEnd = mVEnd[i];
        var nextHEnd = mHEnd[i + 1];
        if (p <= 0.72) {
          var vf = p / 0.72;
          tHead = hStart + vf * (vEnd - hStart);
        } else {
          var hf = (p - 0.72) / 0.28;
          tHead = vEnd + hf * (nextHEnd - vEnd);
        }
      }
    }

    var footR = secR[M - 1];
    if (footR.top < VH - 2) {
      var fp = clamp((VH - footR.top) / SH, 0, 1);
      var fStart = mHEnd[M - 1];
      tHead = fStart + fp * (totalLen - fStart);
    }

    var maxScroll = Math.max(1, document.documentElement.scrollHeight - VH);
    if (window.scrollY >= maxScroll - 3) tHead = totalLen;
    if (window.scrollY <= 1) tHead = 0;

    return {
      px: px, py: py, ps: ps, pnx: pnx, pny: pny, pang: pang,
      segments: segments,
      totalLen: totalLen,
      targetHead: tHead,
      mHStart: mHStart, mHEnd: mHEnd, mVEnd: mVEnd,
      seamY: seamY
    };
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

  // Subpixel interpolation along path at exact arc-length s
  function sampleAtS(path, s) {
    var ps = path.ps, px = path.px, py = path.py, pnx = path.pnx, pny = path.pny, pang = path.pang;
    var n = ps.length;
    if (s <= 0) return { x: px[0], y: py[0], nx: pnx[0], ny: pny[0], ang: pang[0] };
    if (s >= ps[n - 1]) return { x: px[n - 1], y: py[n - 1], nx: pnx[n - 1], ny: pny[n - 1], ang: pang[n - 1] };
    var hi = idxAtS(ps, s);
    var lo = Math.max(0, hi - 1);
    var ds = ps[hi] - ps[lo];
    var t = ds > 0.0001 ? clamp((s - ps[lo]) / ds, 0, 1) : 0;
    var x = px[lo] + (px[hi] - px[lo]) * t;
    var y = py[lo] + (py[hi] - py[lo]) * t;
    var nx = pnx[lo] + (pnx[hi] - pnx[lo]) * t;
    var ny = pny[lo] + (pny[hi] - pny[lo]) * t;
    var nl = Math.hypot(nx, ny) || 1;
    return { x: x, y: y, nx: nx / nl, ny: ny / nl, ang: pang[hi] };
  }

  function render(path, curHead) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, VW, VH);

    if (!path || curHead < 8) return;

    var px = path.px, py = path.py, ps = path.ps;
    var pnx = path.pnx, pny = path.pny;

    var hi = idxAtS(ps, curHead);
    if (hi < 2) return;

    // Clip cleanly below sticky header
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, HDR, VW, VH - HDR);
    ctx.clip();

    // Narrow visible point range [i0, i1]
    var i0 = 0, i1 = hi;
    while (i0 < hi && py[i0] < HDR - 160 && py[Math.min(hi, i0 + 8)] < HDR - 160) i0 += 8;
    i0 = Math.max(0, i0 - 10);
    while (i1 > i0 && py[i1] > VH + 160 && py[Math.max(i0, i1 - 8)] > VH + 160) i1 -= 8;
    i1 = Math.min(hi, i1 + 10);
    if (i1 - i0 < 2) { ctx.restore(); return; }

    var isAtTip = (i1 === hi);
    var noseLen = hw * 1.45; // Smooth rounded 3D emerging nose
    var tipPt = isAtTip ? sampleAtS(path, curHead) : null;

    // Build smooth 3D body outline with organic rounded ellipsoid emerging nose
    var body = new Path2D();
    var leftPts = [];
    var rightPts = [];

    for (var k = i0; k <= i1; k++) {
      var s = ps[k];
      if (isAtTip && s > curHead) break;
      var w = hw;
      if (isAtTip && curHead - s < noseLen) {
        var u = clamp(1 - (curHead - s) / noseLen, 0, 1);
        // Ellipsoid nose profile: smooth, organic, zero sharp corners
        w = hw * Math.sqrt(Math.max(0.015, 1 - u * u));
      }
      leftPts.push([px[k] + pnx[k] * w, py[k] + pny[k] * w]);
      rightPts.push([px[k] - pnx[k] * w, py[k] - pny[k] * w]);
    }
    if (isAtTip && tipPt) {
      leftPts.push([tipPt.x, tipPt.y]);
    }

    if (leftPts.length < 2) { ctx.restore(); return; }

    body.moveTo(leftPts[0][0], leftPts[0][1]);
    for (var li = 1; li < leftPts.length; li++) body.lineTo(leftPts[li][0], leftPts[li][1]);
    for (var ri = rightPts.length - 1; ri >= 0; ri--) body.lineTo(rightPts[ri][0], rightPts[ri][1]);
    body.closePath();

    // Build centerline Path2D for seamless 3D cylindrical cross-section shading
    var centerPath = new Path2D();
    centerPath.moveTo(px[i0], py[i0]);
    for (var ck = i0 + 1; ck <= i1; ck++) {
      if (isAtTip && ps[ck] > curHead) break;
      centerPath.lineTo(px[ck], py[ck]);
    }
    if (isAtTip && tipPt) centerPath.lineTo(tipPt.x, tipPt.y);

    // 1. Floating 3D Drop Shadow (elevated ~6-8px above paper grid)
    ctx.save();
    ctx.shadowColor = 'rgba(88, 24, 0, 0.28)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#C93800';
    ctx.fill(body);
    ctx.restore();

    // 2. Physical 3D Extruded Bottom Rim / Thickness (bevel depth 4px)
    ctx.save();
    ctx.translate(0, 3.8);
    ctx.fillStyle = '#B22F00';
    ctx.fill(body);
    ctx.restore();

    // 3. Sculpted 3D Cylindrical Satin Body clipped inside smooth body
    ctx.save();
    ctx.clip(body);

    // Deep outer base
    ctx.fillStyle = '#DF4000';
    ctx.fill(body);

    // Concentric cylindrical dome strokes along centerline (seamless across corners!)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = '#F24D00';
    ctx.lineWidth = hw * 1.90;
    ctx.stroke(centerPath);

    ctx.strokeStyle = '#FF5B02';
    ctx.lineWidth = hw * 1.56;
    ctx.stroke(centerPath);

    ctx.strokeStyle = '#FF6F1F';
    ctx.lineWidth = hw * 1.08;
    ctx.stroke(centerPath);

    // Subtle sunlit 3D satin crown slightly shifted upward
    ctx.save();
    ctx.translate(0, -hw * 0.14);
    ctx.strokeStyle = 'rgba(255, 162, 96, 0.44)';
    ctx.lineWidth = hw * 0.56;
    ctx.stroke(centerPath);
    ctx.restore();

    // Directional top glossy edge & lower sculpted bevel edge
    ctx.beginPath();
    for (var ek = i0; ek <= i1; ek++) {
      if (isAtTip && ps[ek] > curHead) break;
      var ux = px[ek] - pnx[ek] * (hw * 0.80);
      var uy = py[ek] - pny[ek] * (hw * 0.80);
      if (ek === i0) ctx.moveTo(ux, uy); else ctx.lineTo(ux, uy);
    }
    ctx.strokeStyle = 'rgba(255, 244, 230, 0.46)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.beginPath();
    for (var ek2 = i0; ek2 <= i1; ek2++) {
      if (isAtTip && ps[ek2] > curHead) break;
      var bx = px[ek2] + pnx[ek2] * (hw * 0.82);
      var by = py[ek2] + pny[ek2] * (hw * 0.82);
      if (ek2 === i0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
    }
    ctx.strokeStyle = 'rgba(130, 28, 0, 0.30)';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Fine 3D satin diagonal micro-texture
    if (satinPattern) {
      ctx.fillStyle = satinPattern;
      ctx.fill(body);
    }

    // Living Specular Shimmer Waves gliding smoothly along the 3D surface
    var sVis0 = ps[i0];
    var sVis1 = Math.min(curHead, ps[i1]);
    var shimmerSpan = 640;
    var firstShimmer = Math.floor(sVis0 / shimmerSpan) * shimmerSpan + (shimmerT % shimmerSpan);
    for (var ss = firstShimmer - shimmerSpan; ss <= sVis1 + shimmerSpan; ss += shimmerSpan) {
      if (ss < sVis0 - 120 || ss > sVis1 + 120) continue;
      var sp = sampleAtS(path, clamp(ss, 0, curHead));
      if (sp.y < HDR - 120 || sp.y > VH + 120) continue;
      var radG = hw * 4.2;
      var g = ctx.createRadialGradient(sp.x, sp.y - hw * 0.18, 2, sp.x, sp.y, radG);
      g.addColorStop(0, 'rgba(255, 244, 226, 0.24)');
      g.addColorStop(0.5, 'rgba(255, 210, 165, 0.09)');
      g.addColorStop(1, 'rgba(255, 180, 120, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, radG, 0, Math.PI * 2);
      ctx.fill();
    }

    // Emerging 3D Head Lift / Warm Specular Glint right at the rounded nose
    if (isAtTip && tipPt && tipPt.y >= HDR - 80 && tipPt.y <= VH + 80) {
      var noseCenter = sampleAtS(path, Math.max(0, curHead - hw * 0.72));
      var ng = ctx.createRadialGradient(noseCenter.x, noseCenter.y - hw * 0.2, 1, noseCenter.x, noseCenter.y, hw * 2.1);
      ng.addColorStop(0, 'rgba(255, 248, 235, 0.42)');
      ng.addColorStop(0.45, 'rgba(255, 195, 130, 0.16)');
      ng.addColorStop(1, 'rgba(255, 140, 60, 0)');
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(noseCenter.x, noseCenter.y, hw * 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. CRYSTAL-CLEAR NATIVE-KERNED EMBOSSED TEXT
    //    - Straight segments: whole-string ctx.fillText() => perfect native kerning, ZERO gaps!
    //    - Corner arcs: exact analytical circle interpolation using native cumulative widths!
    ctx.font = '800 ' + fs + 'px Montserrat, Inter, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(115, 26, 0, 0.40)';
    ctx.shadowBlur = 1.6;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 1;

    var textCutS = Math.max(0, curHead - hw * 1.55);
    var segs = path.segments;

    for (var si = 0; si < segs.length; si++) {
      var seg = segs[si];
      if (seg.s0 >= textCutS) break;
      if (seg.s1 < sVis0 - 40) continue;

      if (seg.type === 'line') {
        // Quick viewport vertical visibility check
        var minY = Math.min(seg.y0, seg.y1);
        var maxY = Math.max(seg.y0, seg.y1);
        if (maxY < HDR - 40 || minY > VH + 40) continue;

        var pm = getPhraseMetrics(seg.secIdx);
        var txt = pm.txt;
        var pw = pm.width;

        var drawEndS = Math.min(seg.s1, textCutS);
        var drawLen = drawEndS - seg.s0;
        if (drawLen < 12) continue;

        ctx.save();
        ctx.textAlign = 'left';

        if (!seg.rtl) {
          // Left-to-right horizontal OR top-to-bottom vertical
          ctx.translate(seg.x0, seg.y0);
          ctx.rotate(seg.ang);
          ctx.beginPath();
          ctx.rect(0, -hw, drawLen, hw * 2);
          ctx.clip();

          var phase = ((seg.s0 - marquee) % pw + pw) % pw;
          var x = -phase;
          while (x < drawLen + pw) {
            ctx.fillText(txt, x, 0.5);
            x += pw;
          }
        } else {
          // Right-to-left horizontal: render visually left-to-right (right-side up!)
          var visStartX = seg.len - drawLen; // distance from seg.x1 toward seg.x0
          ctx.translate(seg.x1, seg.y1);
          ctx.rotate(seg.ang + Math.PI); // 0 rad (upright!)
          ctx.beginPath();
          ctx.rect(visStartX, -hw, drawLen, hw * 2);
          ctx.clip();

          var phaseR = ((marquee) % pw + pw) % pw;
          var xR = visStartX - phaseR - pw;
          while (xR < seg.len + pw) {
            ctx.fillText(txt, xR, 0.5);
            xR += pw;
          }
        }

        ctx.restore();
      } else if (seg.type === 'arc' && seg.r > 6) {
        // Quick viewport visibility check for arc
        if (seg.cy + seg.r < HDR - 40 || seg.cy - seg.r > VH + 40) continue;
        var arcEndS = Math.min(seg.s1, textCutS);
        if (arcEndS - seg.s0 < 10) continue;

        // Check if this corner connects to an RTL horizontal: avoid reversed glyphs on RTL turns
        var sTang = seg.a0 + (seg.da >= 0 ? Math.PI / 2 : -Math.PI / 2);
        var eTang = seg.a0 + seg.da + (seg.da >= 0 ? Math.PI / 2 : -Math.PI / 2);
        if (Math.cos(sTang) < -0.55 || Math.cos(eTang) < -0.55) {
          // Clean glossy 3D bend with a single subtle centered separator dot
          var midA = seg.a0 + seg.da * 0.5;
          var dotX = seg.cx + Math.cos(midA) * seg.r;
          var dotY = seg.cy + Math.sin(midA) * seg.r;
          if (dotY >= HDR && dotY <= VH) {
            ctx.save();
            ctx.textAlign = 'center';
            ctx.fillText('·', dotX, dotY + 0.5);
            ctx.restore();
          }
          continue;
        }

        var pmA = getPhraseMetrics(seg.secIdx);
        var txtA = pmA.txt;
        var pwA = pmA.width;
        var offs = pmA.offsets;

        ctx.save();
        ctx.textAlign = 'center';

        // Exact analytical phase-synced character placement along smooth circle arc
        var phaseA = ((seg.s0 - marquee) % pwA + pwA) % pwA;
        // Find starting char index
        var ci = 0;
        while (ci < txtA.length - 1 && offs[ci + 1] <= phaseA) ci++;
        var localS = offs[ci] - phaseA;

        var guard = 0;
        while (localS < (arcEndS - seg.s0) && guard < 80) {
          guard++;
          var cw = offs[ci + 1] - offs[ci];
          var midS = localS + cw * 0.5;
          if (midS > 2 && midS < (arcEndS - seg.s0) - 2 && txtA[ci] !== ' ') {
            var frac = midS / seg.len;
            var a = seg.a0 + seg.da * frac;
            var cx = seg.cx + Math.cos(a) * seg.r;
            var cy = seg.cy + Math.sin(a) * seg.r;
            var tang = a + (seg.da >= 0 ? Math.PI / 2 : -Math.PI / 2);
            // Keep characters upright on bottom-left/right transitions if upside-down
            if (Math.cos(tang) < -0.55) tang += Math.PI;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(tang);
            ctx.fillText(txtA[ci], 0, 0.5);
            ctx.restore();
          }
          localS += cw;
          ci++;
          if (ci >= txtA.length) ci = 0;
        }
        ctx.restore();
      }
    }

    ctx.restore(); // end clip(body)

    // 5. Crisp sculpted outer rim stroke
    ctx.strokeStyle = 'rgba(138, 34, 0, 0.34)';
    ctx.lineWidth = 1.05;
    ctx.stroke(body);

    ctx.restore(); // end clip below HDR
  }

  function tick(ts) {
    raf = requestAnimationFrame(tick);
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;

    if (!reduce) {
      marquee += dt * 34;  // Smooth continuous reading glide
      shimmerT += dt * 115; // Gentle 3D light sheen wave
    }

    var path = buildLivePath();
    if (!path) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, VW, VH);
      return;
    }

    targetHead = path.targetHead;
    if (!headInit || Math.abs(targetHead - head) > 2400) {
      head = targetHead;
      headInit = true;
    } else {
      // Ultra-responsive organic spring settle (zero scroll lag down or up)
      var alpha = 1 - Math.pow(0.0005, dt);
      head += (targetHead - head) * alpha;
      if (Math.abs(targetHead - head) < 0.6) head = targetHead;
    }

    render(path, head);
  }

  function rebuild() {
    measureMetrics();
    collectSections();
    var path = buildLivePath();
    if (path) {
      head = targetHead = path.targetHead;
      headInit = true;
      render(path, head);
    }
  }

  window.KliqLenta = {
    rebuild: rebuild,
    getState: function () {
      var path = buildLivePath();
      return {
        version: 'v15',
        hw: hw,
        thickness: hw * 2,
        fs: fs,
        R: R,
        dpr: dpr,
        head: Math.round(head),
        targetHead: Math.round(targetHead),
        totalLen: path ? Math.round(path.totalLen) : 0,
        sections: secs.map(function (s, idx) {
          var r = s.el.getBoundingClientRect();
          var sr = s.stage.getBoundingClientRect();
          return {
            idx: idx,
            id: s.el.id || s.el.className,
            side: s.side,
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

  function start() {
    rebuild();
    if (!raf) raf = requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
  window.addEventListener('load', function () {
    setTimeout(rebuild, 150);
  });
})();
