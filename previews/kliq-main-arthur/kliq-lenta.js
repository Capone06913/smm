/* KLIQ · Лента V14 — ОДНА цельная живая оранжевая лента, жёстко синхронизированная со sticky-блоками и скроллом.
   - Родная толщина main: hw = 26 (52px на >=1360px), hw = 24 (48px на 980..1359px), шрифт fs = Math.round(hw * 0.72) (19px/17px).
   - На стыке двух блоков ВСЕГДА строго ОДНА общая горизонтальная полоса (никогда две параллельные).
   - Пока пользователь скроллит внутри sticky-блока (p: 0 -> 1), верхняя полоска остаётся наверху экрана до самого конца блока,
     боковая спускается синхронно (p: 0 -> 0.72), нижняя проходит до конца (p: 0.72 -> 1.0), и только при переходе на следующий блок
     верхняя уходит за шапку, а нижняя плавно поднимается наверх как верхняя полоска следующего блока.
   - Живые бегущие белые надписи по ВСЕМ сегментам (верх, бок, низ), объёмный свет/тень, мгновенный отклик вниз и вверх. */
(function () {
  'use strict';

  var SCRIPT = document.currentScript || { getAttribute: function () { return null; } };
  var SEL = SCRIPT.getAttribute('data-sections') || 'body > section, body > footer';
  var HSEL = SCRIPT.getAttribute('data-header') || '.hdr, body > header';
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduce = !!(mq && mq.matches);

  var ORANGE = '#FF5B02';
  var STEP = 4;

  document.body.classList.add('kl-lenta');

  // Remove any leftover canvases from older versions
  var oldCvs = document.querySelectorAll('.kl-lenta-cv, .sl-cv');
  for (var oi = 0; oi < oldCvs.length; oi++) oldCvs[oi].remove();

  var cv = document.createElement('canvas');
  cv.className = 'kl-lenta-cv kl-lenta-front';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d');

  var VW = 0, VH = 0, HDR = 0, dpr = 1, hw = 26, fs = 19, R = 36;
  var secs = []; // { el, stage, isHero, isFoot, side, phrases, text }
  var head = 0, targetHead = 0, headInit = false;
  var marquee = 0, lastTs = 0, raf = 0;
  var widthCache = {};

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
      // Alternate sides starting with Right (1) on #problems, Left (0) on #process, etc.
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
  }

  function measureMetrics() {
    VW = document.documentElement.clientWidth;
    VH = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var hdrEl = document.querySelector(HSEL);
    HDR = hdrEl ? Math.max(0, Math.round(hdrEl.getBoundingClientRect().bottom)) : 0;

    if (VW >= 1360) {
      hw = 26; // Exact native main max thickness: 52px
    } else if (VW >= 980) {
      hw = 24; // 48px on 1280px laptops
    } else {
      hw = 10; // Compact mobile
    }
    fs = VW >= 980 ? Math.round(hw * 0.72) : 11;
    R = Math.round(hw * 1.42);
    widthCache = {};

    cv.width = Math.round(VW * dpr);
    cv.height = Math.round(VH * dpr);
    cv.style.width = VW + 'px';
    cv.style.height = VH + 'px';
  }

  // Map a raw viewport seam Y (in [HDR, VH] when on screen) to ribbon center Y
  // so that at rawY === HDR -> Y_TOP = HDR + hw + 2 (just below header, fully visible)
  // and at rawY === VH -> Y_BOT = VH - hw - 2 (just above bottom edge, fully visible).
  function mapSeam(rawY, Y_TOP, Y_BOT, SH) {
    if (rawY >= HDR && rawY <= VH) {
      return Y_TOP + ((rawY - HDR) / SH) * (Y_BOT - Y_TOP);
    }
    if (rawY < HDR) {
      return Y_TOP + (rawY - HDR);
    }
    return Y_BOT + (rawY - VH);
  }

  // Build ONE continuous rounded polyline in live viewport coordinates for the current frame
  function buildLivePath() {
    var M = secs.length;
    if (M < 2 || VW < 980) return null;

    var SH = Math.max(240, VH - HDR);
    var Y_TOP = HDR + hw + 2;
    var Y_BOT = VH - hw - 2;
    var xL = hw + 3;
    var xR = VW - hw - 3;

    // Read live bounding rects once per frame
    var secR = new Array(M);
    var stgR = new Array(M);
    for (var i = 0; i < M; i++) {
      secR[i] = secs[i].el.getBoundingClientRect();
      stgR[i] = secs[i].stage.getBoundingClientRect();
    }

    // Compute ONE single shared seam Y for each boundary i = 1..M
    // seam[i] separates secs[i-1] and secs[i] (for i < M), seam[M] is footer bottom.
    var seamY = new Array(M + 1);
    for (var i = 1; i < M; i++) {
      var prevB = stgR[i - 1].bottom;
      var curT = stgR[i].top;
      var rawY;
      if (curT <= HDR + 0.5) {
        // secs[i] is stuck at top (or scrolled above): top bar stays pinned at HDR until secs[i] unsticks!
        rawY = curT;
      } else if (prevB >= VH - 0.5) {
        // secs[i-1] is stuck at bottom (or below): bottom bar stays pinned at VH until secs[i-1] unsticks!
        rawY = prevB;
      } else {
        // Smooth transition between secs[i-1] and secs[i]: prevB === curT glides from VH to HDR
        rawY = curT;
      }
      seamY[i] = mapSeam(rawY, Y_TOP, Y_BOT, SH);
    }
    // Bottom of footer
    seamY[M] = mapSeam(stgR[M - 1].bottom, Y_TOP, Y_BOT, SH);

    // Ensure strict monotonic spacing between consecutive seams so corners never invert
    for (var i = 2; i <= M; i++) {
      if (seamY[i] < seamY[i - 1] + 4) seamY[i] = seamY[i - 1] + 4;
    }

    // Build corner vertices of the ONE continuous snake polyline:
    // Start at left of seam 1 -> across H[1] to side[1] -> down V[1] to seam 2 -> across H[2] to side[2] -> ...
    var verts = [];
    var segSec = []; // which section owns each segment between verts[k] and verts[k+1]
    var segKind = []; // 'H' or 'V'

    // Start point: opposite side of secs[1].side on seam 1
    var startX = secs[1].side === 1 ? xL : xR;
    verts.push({ x: startX, y: seamY[1] });

    for (var i = 1; i < M; i++) {
      var sx = secs[i].side === 1 ? xR : xL;
      // Horizontal H[i]: from prev x to sx at y = seamY[i]
      verts.push({ x: sx, y: seamY[i] });
      segSec.push(i);
      segKind.push('H');

      // Vertical V[i]: down along x = sx from seamY[i] to seamY[i+1]
      verts.push({ x: sx, y: seamY[i + 1] });
      segSec.push(i);
      segKind.push('V');
    }

    // Final horizontal H[M] along footer bottom
    var lastSide = secs[M - 1].side;
    var endX = lastSide === 1 ? xL : xR;
    verts.push({ x: endX, y: seamY[M] });
    segSec.push(M - 1);
    segKind.push('H');

    // Sample the rounded polyline into dense points (STEP = 4px)
    // and track exact arc-length milestones for each section i = 1..M-1:
    //   mHStart[i], mHEnd[i], mVEnd[i]
    var px = [], py = [], ps = [], pnx = [], pny = [], pang = [], psec = [], pkind = [];
    var mHStart = new Array(M + 1);
    var mHEnd = new Array(M + 1);
    var mVEnd = new Array(M + 1);

    var totalLen = 0;
    function pushPt(x, y, ang, secIdx, kind) {
      if (px.length > 0) {
        var dx = x - px[px.length - 1];
        var dy = y - py[py.length - 1];
        var d = Math.hypot(dx, dy);
        if (d < 0.25) return;
        totalLen += d;
      }
      px.push(x);
      py.push(y);
      ps.push(totalLen);
      pang.push(ang);
      pnx.push(-Math.sin(ang));
      pny.push(Math.cos(ang));
      psec.push(secIdx);
      pkind.push(kind);
    }

    function sampleLine(x0, y0, x1, y1, secIdx, kind) {
      var dx = x1 - x0, dy = y1 - y0;
      var len = Math.hypot(dx, dy);
      if (len < 0.5) return;
      var ang = Math.atan2(dy, dx);
      var steps = Math.max(1, Math.ceil(len / STEP));
      for (var k = 0; k <= steps; k++) {
        var t = k / steps;
        pushPt(x0 + dx * t, y0 + dy * t, ang, secIdx, kind);
      }
    }

    function sampleCorner(pPrev, pCur, pNext, rad, secIdx, kind) {
      var ux = pPrev.x - pCur.x, uy = pPrev.y - pCur.y;
      var uLen = Math.hypot(ux, uy);
      var vx = pNext.x - pCur.x, vy = pNext.y - pCur.y;
      var vLen = Math.hypot(vx, vy);
      if (uLen < 1 || vLen < 1) return { ax: pCur.x, ay: pCur.y, bx: pCur.x, by: pCur.y };
      ux /= uLen; uy /= uLen;
      vx /= vLen; vy /= vLen;

      var r = Math.min(rad, uLen * 0.45, vLen * 0.45);
      // Tangent entry point A and exit point B
      var ax = pCur.x + ux * r, ay = pCur.y + uy * r;
      var bx = pCur.x + vx * r, by = pCur.y + vy * r;
      // Circle center C for 90-degree corner
      var cx = ax + vx * r, cy = ay + vy * r;
      var a0 = Math.atan2(ay - cy, ax - cx);
      var a1 = Math.atan2(by - cy, bx - cx);
      // Shortest angular sweep
      var da = a1 - a0;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;

      return { ax: ax, ay: ay, bx: bx, by: by, cx: cx, cy: cy, r: r, a0: a0, da: da, secIdx: secIdx, kind: kind };
    }

    // Precompute corners for interior vertices 1 .. verts.length - 2
    var corners = new Array(verts.length);
    for (var vi = 1; vi < verts.length - 1; vi++) {
      corners[vi] = sampleCorner(verts[vi - 1], verts[vi], verts[vi + 1], R, segSec[vi - 1], segKind[vi - 1]);
    }

    // Walk segments and arcs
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

      // Draw corner arc at vertex si + 1
      if (si < verts.length - 2) {
        var cn = corners[si + 1];
        var arcLen = Math.abs(cn.da) * cn.r;
        var aSteps = Math.max(4, Math.ceil(arcLen / STEP));
        var midStep = Math.floor(aSteps / 2);
        for (var ak = 1; ak <= aSteps; ak++) {
          var t = ak / aSteps;
          var a = cn.a0 + cn.da * t;
          var ptX = cn.cx + Math.cos(a) * cn.r;
          var ptY = cn.cy + Math.sin(a) * cn.r;
          var tang = a + (cn.da >= 0 ? Math.PI / 2 : -Math.PI / 2);
          pushPt(ptX, ptY, tang, ak <= midStep ? sSec : segSec[si + 1], ak <= midStep ? sKind : segKind[si + 1]);
          if (ak === midStep) {
            if (sKind === 'H') mHEnd[sSec] = totalLen;
            else mVEnd[sSec] = totalLen;
          }
        }
      } else {
        // End of final H[M]
        mHEnd[M] = totalLen;
      }
    }

    // Compute exact scroll-synced targetHead!
    // 1) Hero scroll (0 -> 1 as Hero scrolls up past HDR): draws H[1] from 0 -> mHEnd[1]
    var heroP = clamp((HDR - secR[0].top) / SH, 0, 1);
    var tHead = heroP * (mHEnd[1] || 0);

    // 2) Sticky content sections i = 1 .. M - 2 (#problems .. #lead)
    for (var i = 1; i < M - 1; i++) {
      var r = secR[i];
      if (r.top <= HDR + 1) {
        var runway = Math.max(1, r.height - SH);
        var p = clamp((HDR - r.top) / runway, 0, 1);
        var hStart = mHEnd[i];
        var vEnd = mVEnd[i];
        var nextHEnd = mHEnd[i + 1];
        if (p <= 0.72) {
          // Vertical bar descends 0% -> 100% synchronously with internal animation
          var vf = p / 0.72;
          tHead = hStart + vf * (vEnd - hStart);
        } else {
          // Bottom bar (= top bar of next section) sweeps 0% -> 100% before unsticking!
          var hf = (p - 0.72) / 0.28;
          tHead = vEnd + hf * (nextHEnd - vEnd);
        }
      }
    }

    // 3) Footer (secs[M-1])
    var footR = secR[M - 1];
    if (footR.top < VH - 2) {
      var fp = clamp((VH - footR.top) / SH, 0, 1);
      var fStart = mHEnd[M - 1];
      tHead = fStart + fp * (totalLen - fStart);
    }

    // At the very bottom of page, ensure 100% complete
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - VH);
    if (window.scrollY >= maxScroll - 3) tHead = totalLen;
    if (window.scrollY <= 1) tHead = 0;

    return {
      px: px, py: py, ps: ps, pnx: pnx, pny: pny, pang: pang, psec: psec, pkind: pkind,
      totalLen: totalLen,
      targetHead: tHead,
      mHStart: mHStart, mHEnd: mHEnd, mVEnd: mVEnd,
      seamY: seamY
    };
  }

  function charWidth(ch) {
    var w = widthCache[ch];
    if (w !== undefined) return w;
    ctx.font = '800 ' + fs + 'px Montserrat, Inter, sans-serif';
    w = ctx.measureText(ch).width;
    widthCache[ch] = w;
    return w;
  }

  // Binary search point index for arc-length s
  function idxAtS(ps, s) {
    var lo = 0, hi = ps.length - 1;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (ps[mid] < s) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  function render(path, curHead) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, VW, VH);

    if (!path || curHead < 6) return;

    var px = path.px, py = path.py, ps = path.ps;
    var pnx = path.pnx, pny = path.pny, pang = path.pang, psec = path.psec;
    var n = px.length;

    // Find max index <= curHead
    var hi = idxAtS(ps, curHead);
    if (hi < 2) return;

    // Clip cleanly below sticky header so unsticking top bars vanish cleanly behind .hdr
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, HDR, VW, VH - HDR);
    ctx.clip();

    // Find visible index range [i0, i1] within viewport +- 140px
    var i0 = 0, i1 = hi;
    // Narrow i0 from start
    while (i0 < hi && py[i0] < HDR - 140 && py[Math.min(hi, i0 + 8)] < HDR - 140) i0 += 8;
    i0 = Math.max(0, i0 - 8);
    // Narrow i1 from hi
    while (i1 > i0 && py[i1] > VH + 140 && py[Math.max(i0, i1 - 8)] > VH + 140) i1 -= 8;
    i1 = Math.min(hi, i1 + 8);
    if (i1 - i0 < 2) { ctx.restore(); return; }

    var isAtTip = (i1 === hi);
    var tipNotch = Math.max(3, Math.round((hw * 1.15) / STEP));
    var bodyEnd = isAtTip ? Math.max(i0 + 1, i1 - tipNotch) : i1;

    // Build main ribbon body Path2D with pointed chevron tip at head
    var body = new Path2D();
    body.moveTo(px[i0] + pnx[i0] * hw, py[i0] + pny[i0] * hw);
    for (var k = i0 + 1; k <= bodyEnd; k++) {
      body.lineTo(px[k] + pnx[k] * hw, py[k] + pny[k] * hw);
    }
    if (isAtTip) {
      // Crisp pointed arrow head at curHead
      body.lineTo(px[i1], py[i1]);
    }
    body.lineTo(px[bodyEnd] - pnx[bodyEnd] * hw, py[bodyEnd] - pny[bodyEnd] * hw);
    for (var k = bodyEnd - 1; k >= i0; k--) {
      body.lineTo(px[k] - pnx[k] * hw, py[k] - pny[k] * hw);
    }
    body.closePath();

    // 1. Soft warm drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(100, 32, 0, 0.22)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = ORANGE;
    ctx.fill(body);
    ctx.restore();

    // 2. Volumetric bevel & top-left highlight clipped inside body
    ctx.save();
    ctx.clip(body);

    // Outer edge shading bands
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (var k = i0; k <= i1; k++) {
      var ex = px[k] + pnx[k] * (hw * 0.88);
      var ey = py[k] + pny[k] * (hw * 0.88);
      if (k === i0) ctx.moveTo(ex, ey); else ctx.lineTo(ex, ey);
    }
    ctx.strokeStyle = 'rgba(165, 44, 0, 0.24)';
    ctx.lineWidth = hw * 0.26;
    ctx.stroke();

    ctx.beginPath();
    for (var k = i0; k <= i1; k++) {
      var ex2 = px[k] - pnx[k] * (hw * 0.88);
      var ey2 = py[k] - pny[k] * (hw * 0.88);
      if (k === i0) ctx.moveTo(ex2, ey2); else ctx.lineTo(ex2, ey2);
    }
    ctx.strokeStyle = 'rgba(255, 215, 175, 0.26)';
    ctx.lineWidth = hw * 0.22;
    ctx.stroke();

    // 3. Animated crisp white phrases along ALL visible segments (top, side, bottom!)
    ctx.font = '800 ' + fs + 'px Montserrat, Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(120, 32, 0, 0.35)';
    ctx.shadowBlur = 2;
    ctx.shadowOffsetY = 1;

    var sStart = ps[i0];
    var sEnd = Math.max(sStart, curHead - hw * 1.4);
    var spacing = 1.02;

    // Group visible points into contiguous direction runs:
    // - Left-to-right horizontals & verticals (isRTL = false): walk s forward
    // - Right-to-left horizontals (isRTL = true): walk s backward (= visually left-to-right!)
    var runs = [];
    var curRun = null;
    for (var rk = i0; rk <= i1; rk++) {
      if (ps[rk] > sEnd) break;
      var rtl = Math.cos(pang[rk]) < -0.55;
      var rSec = psec[rk] || 1;
      if (!curRun || curRun.rtl !== rtl || curRun.secIdx !== rSec) {
        curRun = { rtl: rtl, secIdx: rSec, s0: ps[rk], s1: ps[rk] };
        runs.push(curRun);
      } else {
        curRun.s1 = ps[rk];
      }
    }

    for (var ri = 0; ri < runs.length; ri++) {
      var run = runs[ri];
      var runLen = run.s1 - run.s0;
      if (runLen < 18) continue;

      var secObj = secs[run.secIdx] || secs[1];
      var txt = secObj.text;
      var phraseKey = '__P_' + run.secIdx;
      var phraseW = widthCache[phraseKey];
      if (!phraseW) {
        phraseW = 0;
        for (var ci = 0; ci < txt.length; ci++) phraseW += charWidth(txt[ci]) * spacing;
        widthCache[phraseKey] = Math.max(40, phraseW);
      }

      // Walk visually forward along the run:
      // if !rtl: s = run.s0 + offset; if rtl: s = run.s1 - offset (left-to-right on screen!)
      var offset = 6;
      var phaseStart = ((offset - marquee) % phraseW + phraseW) % phraseW;
      var acc = 0, chIdx = 0;
      for (var ci = 0; ci < txt.length; ci++) {
        var cw0 = charWidth(txt[ci]) * spacing;
        if (acc + cw0 > phaseStart) { chIdx = ci; break; }
        acc += cw0;
      }

      var safety = 0;
      while (offset < runLen - 6 && safety < 600) {
        safety++;
        var ch = txt[chIdx];
        var cw = charWidth(ch) * spacing;
        var midOff = offset + cw * 0.5;
        if (midOff > runLen - 4) break;

        var sPos = run.rtl ? (run.s1 - midOff) : (run.s0 + midOff);
        var ptIdx = idxAtS(ps, sPos);
        var cy = py[ptIdx];
        if (cy >= HDR - 30 && cy <= VH + 30 && ch !== ' ') {
          var cx = px[ptIdx];
          var ang = pang[ptIdx];
          if (run.rtl) ang += Math.PI;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(ang);
          ctx.fillText(ch, 0, 0.5);
          ctx.restore();
        }

        offset += cw;
        chIdx = (chIdx + 1) % txt.length;
      }
    }

    ctx.restore(); // end clip(body)

    // 4. Crisp outer border stroke
    ctx.strokeStyle = 'rgba(145, 38, 0, 0.45)';
    ctx.lineWidth = 1.25;
    ctx.stroke(body);

    ctx.restore(); // end clip below HDR
  }

  function tick(ts) {
    raf = requestAnimationFrame(tick);
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;

    if (!reduce) {
      marquee += dt * 36; // Smooth living text glide
    }

    var path = buildLivePath();
    if (!path) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, VW, VH);
      return;
    }

    targetHead = path.targetHead;
    if (!headInit || Math.abs(targetHead - head) > 2600) {
      head = targetHead;
      headInit = true;
    } else {
      // Very snappy response (ZERO lag down or up)
      var alpha = 1 - Math.pow(0.0008, dt); // ~0.40 per 16ms frame
      head += (targetHead - head) * alpha;
      if (Math.abs(targetHead - head) < 0.8) head = targetHead;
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
        hw: hw,
        thickness: hw * 2,
        fs: fs,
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
