(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobile = function () { return innerWidth < 760; };
  var mode = 1;
  var q = new URLSearchParams(location.search).get("snake");
  if (q === "2" || q === "3") mode = +q;

  var ui = document.getElementById("snakeUi");
  function paintUi() {
    if (!ui) return;
    ui.querySelectorAll("button").forEach(function (b) {
      b.classList.toggle("on", +b.dataset.s === mode);
    });
  }
  paintUi();
  if (ui) {
    ui.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      mode = +b.dataset.s;
      dots.length = 0;
      ripples.length = 0;
      trail.length = 0;
      paintUi();
      var u = new URL(location.href);
      u.searchParams.set("snake", String(mode));
      history.replaceState(null, "", u);
    });
  }

  var canvas = document.createElement("canvas");
  canvas.id = "snake";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  var ctx = canvas.getContext("2d");
  var cursor = new Image();
  var meta = document.querySelector('meta[name="kliq-cursor"]');
  cursor.src = meta ? meta.content : "../../assets/cursor.svg";

  var dpr = 1;
  function resize() {
    var next = Math.min(devicePixelRatio || 1, mobile() ? 1.25 : 1.6);
    if (canvas.width === Math.floor(innerWidth * next) && canvas.height === Math.floor(innerHeight * next)) return;
    dpr = next;
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
  }

  var nodes = [];
  function measureNodes() {
    nodes = [].slice.call(document.querySelectorAll("[data-node]")).map(function (el) {
      var r = el.getBoundingClientRect();
      return { el: el, y: r.top + scrollY + r.height * 0.42 };
    });
  }

  var ripples = [];
  var trail = [];
  var dots = [];
  var lastP = null;
  var clickUntil = 0;
  var lastSpawn = 0;
  var scrolling = 0;

  function docH() {
    return Math.max(document.documentElement.scrollHeight, innerHeight + 1);
  }
  function progress() {
    var max = docH() - innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  }
  function gutter(t, time, seed) {
    var edge = mobile() ? 12 : 20;
    if (reduce) return edge;
    if (mode === 2) {
      var room = Math.max(14, (innerWidth - Math.min(1120, innerWidth - 36)) / 2 - 28);
      var amp = Math.min(mobile() ? 18 : 78, room);
      return edge + Math.sin(t * Math.PI * 2.4 + time / 900) * amp + Math.sin(t * 18 + time / 380 + (seed || 0)) * (mobile() ? 3 : 8);
    }
    return edge + Math.sin(t * 13 + time / 680 + (seed || 0)) * (mobile() ? 4 : 9);
  }
  function along(t, p, now) {
    var span = mobile() ? 0.18 : 0.26;
    var headY = innerHeight * (mobile() ? 0.3 : 0.2) + innerHeight * (mobile() ? 0.38 : 0.52) * p;
    var y = headY - ((p - t) / span) * (headY - (mobile() ? 28 : 40));
    return { x: gutter(t, now, 0), y: y };
  }
  function funnel() {
    var el = document.querySelector("[data-funnel]");
    if (!el) return null;
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + scrollY + Math.min(r.height * 0.55, 120) };
  }

  function problems() {
    var sec = document.getElementById("problems");
    if (!sec) return;
    var items = sec.querySelectorAll(".plist li");
    var r = sec.getBoundingClientRect();
    var total = r.height + innerHeight * 0.65;
    var passed = innerHeight * 0.72 - r.top;
    var p = Math.min(1, Math.max(0, passed / total));
    items.forEach(function (li, i) {
      var a = i / items.length;
      var b = (i + 0.92) / items.length;
      var lp = Math.min(1, Math.max(0, (p - a) / (b - a)));
      li.style.setProperty("--p", lp.toFixed(3));
    });
  }

  function crossed(p) {
    if (lastP === null) { lastP = p; return; }
    nodes.forEach(function (n) {
      var t = n.y / docH();
      if ((lastP - t) * (p - t) < 0) {
        var hd = along(p, p, performance.now());
        ripples.push({ x: hd.x, sy: hd.y, born: performance.now() });
        clickUntil = performance.now() + 320;
      }
    });
    lastP = p;
  }

  function mix(t) {
    var o = [255, 91, 2], b = [11, 62, 233];
    var r = Math.round(o[0] + (b[0] - o[0]) * t);
    var g = Math.round(o[1] + (b[1] - o[1]) * t);
    var bl = Math.round(o[2] + (b[2] - o[2]) * t);
    return "rgb(" + r + "," + g + "," + bl + ")";
  }

  function drawCursor(x, y, now) {
    ctx.save();
    ctx.translate(x, y);
    var pulse = 1;
    if (now < clickUntil) {
      var k = 1 - (clickUntil - now) / 320;
      pulse = 1 - Math.sin(Math.min(1, k) * Math.PI) * 0.16;
    }
    ctx.scale(pulse, pulse);
    var w = mobile() ? 30 : 46;
    var h = w * (56 / 48);
    if (cursor.complete && cursor.naturalWidth) ctx.drawImage(cursor, -4, -2, w, h);
    else {
      ctx.fillStyle = "#FF5B02";
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.lineTo(6, 16); ctx.lineTo(12, 26); ctx.lineTo(16, 24); ctx.lineTo(10, 14); ctx.lineTo(18, 14); ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function draw(now) {
    resize();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    problems();
    var p = progress();
    if (mode !== 3) crossed(p);
    var hd = along(p, p, now);

    if (mode === 1) {
      var n1 = mobile() ? 10 : 18;
      for (var i1 = 0; i1 < n1; i1++) {
        var a1 = (i1 + 1) / n1;
        var pt = along(p - (1 - a1) * (mobile() ? 0.12 : 0.16), p, now);
        ctx.beginPath();
        ctx.fillStyle = "rgba(255,91,2," + (0.08 + a1 * 0.3) + ")";
        ctx.arc(pt.x, pt.y, (mobile() ? 3 : 5) * a1, 0, Math.PI * 2);
        ctx.fill();
      }
      var g = ctx.createRadialGradient(hd.x, hd.y, 0, hd.x, hd.y, mobile() ? 26 : 42);
      g.addColorStop(0, "rgba(255,91,2,.38)");
      g.addColorStop(1, "rgba(255,91,2,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hd.x, hd.y, mobile() ? 26 : 42, 0, Math.PI * 2);
      ctx.fill();
      drawCursor(hd.x, hd.y, now);
    }

    if (mode === 2) {
      var span = mobile() ? 0.18 : 0.26;
      var from = Math.max(0, p - span);
      var steps = mobile() ? 28 : 52;
      ctx.lineWidth = mobile() ? 8 : 13;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (var i = 0; i < steps; i++) {
        var t0 = from + (p - from) * (i / steps);
        var t1 = from + (p - from) * ((i + 1) / steps);
        var a = along(t0, p, now);
        var b = along(t1, p, now);
        ctx.strokeStyle = mix(i / steps);
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (!mobile()) {
        ctx.shadowColor = "rgba(255,91,2,.55)";
        ctx.shadowBlur = 18;
      }
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(hd.x, hd.y, mobile() ? 7 : 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#FF5B02";
      ctx.beginPath();
      ctx.arc(hd.x, hd.y, mobile() ? 3.5 : 5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (mode === 3 && !reduce) {
      var cap = mobile() ? 12 : 26;
      var gap = mobile() ? 320 : 150;
      if (now - scrolling < 180) gap *= 0.65;
      if (now - lastSpawn > gap && dots.length < cap) {
        lastSpawn = now;
        dots.push({ y: scrollY - 16, vy: (mobile() ? 200 : 280) + Math.random() * 120, seed: Math.random() * 6.28 });
      }
      var fn = funnel();
      for (var d = dots.length - 1; d >= 0; d--) {
        var dot = dots[d];
        dot.y += dot.vy * 0.016;
        var tt = dot.y / docH();
        var x = gutter(tt, now, dot.seed);
        if (fn) {
          var dist = fn.y - dot.y;
          if (dist < 560) {
            var k = Math.min(1, 1 - Math.max(0, dist) / 560);
            x = x + (fn.x - x) * Math.pow(k, 1.2);
          }
          if (dot.y >= fn.y) {
            ripples.push({ x: fn.x, sy: fn.y - scrollY, born: now });
            dots.splice(d, 1);
            continue;
          }
        }
        if (dot.y > scrollY + innerHeight + 40) { dots.splice(d, 1); continue; }
        var sy2 = dot.y - scrollY;
        if (sy2 < -12 || sy2 > innerHeight + 12) continue;
        ctx.fillStyle = dot.seed > 3 ? "#0B3EE9" : "#FF5B02";
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(x, sy2, mobile() ? 3 : 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    var alive = [];
    ripples.forEach(function (rp) {
      var age = now - rp.born;
      if (age > 700) return;
      alive.push(rp);
      var sy3 = rp.sy;
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255,91,2," + (1 - age / 700) * 0.55 + ")";
      ctx.lineWidth = 2;
      ctx.arc(rp.x, sy3, 8 + age * 0.06, 0, Math.PI * 2);
      ctx.stroke();
    });
    ripples = alive;
  }

  addEventListener("scroll", function () { scrolling = performance.now(); measureNodes(); }, { passive: true });
  addEventListener("resize", function () { measureNodes(); resize(); });
  measureNodes();
  setTimeout(measureNodes, 600);

  var cards = document.querySelectorAll(".ocard");
  cards.forEach(function (card) {
    card.addEventListener("click", function (e) {
      if (e.target.closest("a")) return;
      if (matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      card.classList.toggle("open");
    });
  });

  if (document.body.classList.contains("warhol")) {
    document.querySelectorAll(".ava").forEach(function (ava) {
      var svg = ava.querySelector("svg");
      if (!svg) return;
      for (var i = 0; i < 3; i++) ava.appendChild(svg.cloneNode(true));
    });
  }

  var running = !document.hidden;
  document.addEventListener("visibilitychange", function () {
    running = !document.hidden;
    if (running) requestAnimationFrame(loop);
  });
  function loop(now) {
    if (!running) return;
    draw(now || performance.now());
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
