/* Змейка: путь считается по рамкам блоков [data-hug].
   Вдоль блока линия идёт по внешнему краю. Между блоками переходит
   на другую сторону только в промежутке. Курсор сидит на конце линии. */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var hero = document.querySelector(".hero");
  var lead = document.getElementById("lead");
  if (!hero || !lead) return;

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var variant = document.body.getAttribute("data-v") || "a";
  document.body.classList.add("snake-on");

  var box = document.createElement("div");
  box.className = "snake snake-" + variant;
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<svg xmlns="' + NS + '"><defs>' +
    '<linearGradient id="snakeGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#FF5B02"/><stop offset=".36" stop-color="#FF5B02"/>' +
    '<stop offset=".44" stop-color="#FF9A55"/><stop offset=".50" stop-color="#FFD9B8"/>' +
    '<stop offset=".54" stop-color="#F6F2EC"/><stop offset=".59" stop-color="#C4D1F8"/>' +
    '<stop offset=".66" stop-color="#5C80F0"/><stop offset=".74" stop-color="#0B3EE9"/>' +
    '<stop offset="1" stop-color="#0B3EE9"/></linearGradient>' +
    '<linearGradient id="snakeEdge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#0C0D0F" stop-opacity="0"/>' +
    '<stop offset=".47" stop-color="#0C0D0F" stop-opacity="0"/>' +
    '<stop offset=".52" stop-color="#0C0D0F" stop-opacity=".4"/>' +
    '<stop offset=".58" stop-color="#0C0D0F" stop-opacity=".4"/>' +
    '<stop offset=".65" stop-color="#0C0D0F" stop-opacity="0"/>' +
    '<stop offset="1" stop-color="#0C0D0F" stop-opacity="0"/></linearGradient></defs>' +
    '<path class="track"/><path class="glow"/><path class="edge"/><path class="core"/>' +
    '<g class="nodes"></g>' +
    '<g class="cur"><image href="../assets/cursor.svg" x="-11" y="-13" width="22" height="26"/></g></svg>';
  document.body.insertBefore(box, document.body.firstChild);

  var svg = box.querySelector("svg");
  var nodesG = box.querySelector(".nodes");
  var cur = box.querySelector(".cur");
  var track = box.querySelector(".track");
  var glow = box.querySelector(".glow");
  var edge = box.querySelector(".edge");
  var core = box.querySelector(".core");
  var drawn = [glow, edge, core];
  var L = 0;
  var nodes = [];
  var secs = [];
  var meta = [];
  var stopped = false;
  var cursorHalf = 16;

  function abs(el) {
    var r = el.getBoundingClientRect();
    return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY };
  }
  function f(n) { return n.toFixed(1); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function targets() {
    return [].slice.call(document.querySelectorAll("[data-hug]")).filter(function (el) {
      var r = el.getBoundingClientRect();
      return r.width > 40 && r.height > 24 && !el.closest(".hero");
    });
  }

  function hitsText(x, y, rad) {
    var list = document.querySelectorAll("main h1, main h2, main h3, main p, main li, main b, main a, main small");
    for (var i = 0; i < list.length; i++) {
      var t = list[i].getBoundingClientRect();
      if (t.width < 2 || t.height < 2) continue;
      var L = t.left + scrollX;
      var T = t.top + scrollY;
      if (x + rad > L && x - rad < L + t.width && y + rad > T && y - rad < T + t.height) return true;
    }
    return false;
  }

  function build() {
    var W = document.documentElement.clientWidth;
    var narrow = W < 900;
    cursorHalf = narrow ? 20 : 24;
    var pad = narrow ? 9 : 14;
    var radMax = variant === "c" ? 0 : variant === "b" ? (narrow ? 18 : 28) : (narrow ? 12 : 18);
    var hug = targets();
    secs = [].slice.call(document.querySelectorAll("main > section"));
    var heroBox = abs(document.querySelector(".hero .wrap") || hero);
    var leadBox = abs(lead);
    var H = Math.max(leadBox.b + 24, document.documentElement.scrollHeight);
    box.style.height = H + "px";
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.querySelector("#snakeGrad").setAttribute("y2", H);
    svg.querySelector("#snakeEdge").setAttribute("y2", H);

    var x = clamp((heroBox.l + heroBox.r) / 2, cursorHalf, W - cursorHalf);
    var y = heroBox.b + 4;
    var cmds = ["M" + f(x) + " " + f(y)];
    var nodePts = [];
    meta = [];

    hug.forEach(function (el, i) {
      var r = abs(el);
      var left = i % 2 === 0;
      var raw = left ? r.l - pad : r.r + pad;
      var edgeX = clamp(raw, cursorHalf, W - cursorHalf);
      var travelY = y;
      var dist = Math.abs(edgeX - x);
      var room = Math.max(0, r.t - travelY);
      var rad = Math.min(radMax, dist / 2, room / 2);
      if (variant === "c" || rad < 2) {
        cmds.push("L" + f(edgeX) + " " + f(travelY));
        cmds.push("L" + f(edgeX) + " " + f(r.b));
      } else {
        var dir = edgeX >= x ? 1 : -1;
        var hx = edgeX - dir * rad;
        cmds.push("L" + f(hx) + " " + f(travelY));
        cmds.push("Q" + f(edgeX) + " " + f(travelY) + " " + f(edgeX) + " " + f(travelY + rad));
        cmds.push("L" + f(edgeX) + " " + f(Math.max(travelY + rad, r.b)));
      }
      var ny = travelY + Math.min(10, Math.max(0, r.t - travelY) * 0.35);
      if (el.closest("[data-node]") || el.hasAttribute("data-node")) {
        var nx = edgeX;
        var tryY = ny;
        var guard = 0;
        while (hitsText(nx, tryY, 8) && guard < 8) {
          tryY -= 8;
          guard++;
        }
        if (hitsText(nx, tryY, 8)) {
          nx = clamp(left ? r.l - pad - 10 : r.r + pad + 10, cursorHalf, W - cursorHalf);
        }
        if (!hitsText(nx, tryY, 7)) nodePts.push({ x: nx, y: tryY });
      }
      meta.push({ l: r.l, r: r.r, t: r.t, b: r.b, edge: edgeX, side: left ? "left" : "right" });
      x = edgeX;
      y = r.b + pad;
      cmds.push("L" + f(x) + " " + f(y));
    });

    var d = cmds.join("");
    track.setAttribute("d", d);
    drawn.forEach(function (p) { p.setAttribute("d", d); });
    L = core.getTotalLength() || 0;
    drawn.forEach(function (p) { p.style.strokeDasharray = L + " " + L; });

    nodesG.textContent = "";
    nodes = [];
    var rr = narrow ? 3.5 : 5;
    nodePts.forEach(function (np) {
      var g = document.createElementNS(NS, "g");
      g.setAttribute("class", "node");
      g.setAttribute("transform", "translate(" + f(np.x) + " " + f(np.y) + ")");
      g.innerHTML = '<circle class="pulse" r="' + rr + '"/><circle class="dot" r="' + rr + '"/>';
      nodesG.appendChild(g);
      nodes.push({ el: g, len: lenAt(np.x, np.y) });
    });

    var img = cur.querySelector("image");
    var cw = narrow ? 20 : 30;
    var ch = Math.round(cw * 1.18);
    img.setAttribute("width", cw);
    img.setAttribute("height", ch);
    img.setAttribute("x", -cw / 2);
    img.setAttribute("y", -ch * 0.72);
    hero.classList.add("snake-seen");
    if (reduce) secs.forEach(function (s) { s.classList.add("snake-seen"); });
    update();
  }

  function lenAt(x, y) {
    if (!L) return 0;
    var best = 0;
    var bestD = Infinity;
    var steps = 48;
    for (var i = 0; i <= steps; i++) {
      var m = L * i / steps;
      var p = core.getPointAtLength(m);
      var dd = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
      if (dd < bestD) { bestD = dd; best = m; }
    }
    var lo = Math.max(0, best - L / steps);
    var hi = Math.min(L, best + L / steps);
    for (var k = 0; k < 12; k++) {
      var a = core.getPointAtLength(lo);
      var b = core.getPointAtLength(hi);
      var da = (a.x - x) * (a.x - x) + (a.y - y) * (a.y - y);
      var db = (b.x - x) * (b.x - x) + (b.y - y) * (b.y - y);
      if (da < db) hi = (lo + hi) / 2;
      else lo = (lo + hi) / 2;
    }
    return (lo + hi) / 2;
  }

  function paint(p) {
    if (!L) return;
    var dl = L * p;
    drawn.forEach(function (q) { q.style.strokeDashoffset = (L - dl).toFixed(1); });
    var pt = core.getPointAtLength(dl);
    var pt2 = core.getPointAtLength(Math.min(L, dl + 8));
    var ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI - 90;
    var W = document.documentElement.clientWidth;
    var cx = clamp(pt.x, cursorHalf, W - cursorHalf);
    cur.setAttribute("transform", "translate(" + f(cx) + " " + f(pt.y) + ") rotate(" + ang.toFixed(1) + ")");
    cur.classList.toggle("pre", !reduce && dl < 8);
    nodes.forEach(function (n) { n.el.classList.toggle("on", dl + 6 >= n.len); });
    if (!reduce && !stopped) {
      secs.forEach(function (s) {
        if (s.classList.contains("snake-seen")) return;
        if (pt.y >= abs(s).t - 20) s.classList.add("snake-seen");
      });
    }
  }

  var ticking = false;
  function update() {
    ticking = false;
    if (stopped || !L) return;
    var vh = window.innerHeight;
    var p;
    if (reduce) p = 1;
    else {
      var head = scrollY + vh * 0.58;
      p = progressAtY(head);
      if (scrollY + vh >= document.documentElement.scrollHeight - 4) p = 1;
    }
    paint(p);
  }

  function progressAtY(y) {
    if (!L) return 0;
    var lo = 0;
    var hi = L;
    var y0 = core.getPointAtLength(0).y;
    if (y <= y0) return 0;
    for (var k = 0; k < 24; k++) {
      var m = (lo + hi) / 2;
      if (core.getPointAtLength(m).y < y) lo = m;
      else hi = m;
    }
    return clamp((lo + hi) / 2 / L, 0, 1);
  }

  function onScroll() {
    if (!ticking && !stopped) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  var rt;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(build, 140);
  });
  window.addEventListener("load", build);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  build();

  function samples(n) {
    var out = [];
    if (!L) return out;
    var count = n || 120;
    for (var i = 0; i <= count; i++) {
      var p = core.getPointAtLength(L * i / count);
      out.push({ x: p.x, y: p.y });
    }
    return out;
  }

  window.KLIQSnake = {
    rebuild: build,
    full: function () {
      stopped = true;
      secs.forEach(function (s) { s.classList.add("snake-seen"); });
      paint(1);
    },
    meta: function () { return meta.map(function (m) { return { l: m.l, r: m.r, t: m.t, b: m.b, edge: m.edge, side: m.side }; }); },
    samples: samples
  };
})();
