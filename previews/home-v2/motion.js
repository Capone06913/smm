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
    var edge = mobile() ? 12 : 36;
    if (reduce) return edge;
    var amp = mobile() ? 4 : mode === 2 ? 16 : 9;
    return edge + Math.sin(t * 13 + time / 680 + (seed || 0)) * amp + (mode === 2 ? Math.sin(t * Math.PI * 3.2) * (mobile() ? 6 : 22) : 0);
  }
  function headDoc(p, time) {
    return { x: gutter(p, time, 0), y: p * docH() };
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
        var hd = headDoc(p, performance.now());
        ripples.push({ x: hd.x, y: n.y, born: performance.now() });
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
    var hd = headDoc(p, now);

    if (mode === 1) {
      trail.push({ x: hd.x, y: hd.y, born: now });
      if (trail.length > (mobile() ? 14 : 26)) trail.shift();
      trail.forEach(function (pt, i) {
        var a = (i + 1) / trail.length;
        var sy = pt.y - scrollY;
        if (sy < -20 || sy > innerHeight + 20) return;
        ctx.beginPath();
        ctx.fillStyle = "rgba(255,91,2," + (0.05 + a * 0.28) + ")";
        ctx.arc(pt.x, sy, (mobile() ? 3 : 5) * a, 0, Math.PI * 2);
        ctx.fill();
      });
      var sy = hd.y - scrollY;
      var g = ctx.createRadialGradient(hd.x, sy, 0, hd.x, sy, mobile() ? 28 : 46);
      g.addColorStop(0, "rgba(255,91,2,.35)");
      g.addColorStop(1, "rgba(255,91,2,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hd.x, sy, mobile() ? 28 : 46, 0, Math.PI * 2);
      ctx.fill();
      if (sy > -40 && sy < innerHeight + 40) drawCursor(hd.x, sy, now);
    }

    if (mode === 2) {
      var from = Math.max(0, p - (mobile() ? 0.16 : 0.22));
      var steps = mobile() ? 28 : 48;
      ctx.lineWidth = mobile() ? 7 : 11;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (var i = 0; i < steps; i++) {
        var t0 = from + (p - from) * (i / steps);
        var t1 = from + (p - from) * ((i + 1) / steps);
        var a = headDoc(t0, now);
        var b = headDoc(t1, now);
        var ay = a.y - scrollY, by = b.y - scrollY;
        if (by < -30 && ay < -30) continue;
        if (ay > innerHeight + 30 && by > innerHeight + 30) continue;
        ctx.strokeStyle = mix(i / steps);
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.moveTo(a.x, ay);
        ctx.lineTo(b.x, by);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      var tip = hd.y - scrollY;
      if (!mobile()) {
        ctx.shadowColor = "rgba(11,62,233,.45)";
        ctx.shadowBlur = 16;
      }
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(hd.x, tip, mobile() ? 5 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#FF5B02";
      ctx.beginPath();
      ctx.arc(hd.x, tip, mobile() ? 3 : 4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (mode === 3 && !reduce) {
      var cap = mobile() ? 14 : 36;
      var gap = mobile() ? 460 : 200;
      if (now - scrolling < 180) gap *= 0.6;
      if (now - lastSpawn > gap && dots.length < cap) {
        lastSpawn = now;
        dots.push({ p: 0, v: (mobile() ? 0.055 : 0.08) + Math.random() * 0.04, seed: Math.random() * 6.28, born: now });
      }
      var fn = funnel();
      for (var d = dots.length - 1; d >= 0; d--) {
        var dot = dots[d];
        dot.p += dot.v * 0.016;
        var y1 = fn ? fn.y : docH() - 160;
        var y = dot.p * y1;
        var x = gutter(dot.p, now, dot.seed);
        if (fn && dot.p > 0.8) {
          var k = Math.min(1, (dot.p - 0.8) / 0.2);
          x = x + (fn.x - x) * (k * k);
        }
        if (dot.p >= 1) {
          if (fn) ripples.push({ x: fn.x, y: fn.y, born: now });
          dots.splice(d, 1);
          continue;
        }
        var sy2 = y - scrollY;
        if (sy2 < -10 || sy2 > innerHeight + 10) continue;
        ctx.fillStyle = dot.seed > 3 ? "#0B3EE9" : "#FF5B02";
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(x, sy2, mobile() ? 2.4 : 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    var alive = [];
    ripples.forEach(function (rp) {
      var age = now - rp.born;
      if (age > 700) return;
      alive.push(rp);
      var sy3 = rp.y - scrollY;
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
