/* Утверждённая змейка: одна гладкая кривая.
   Старт внизу по центру первого экрана. Дальше у каждой секции
   вертикальный ход в боковом поле: слева на чётных, справа на нечётных,
   от верха+off до низа-off, лёгкое колебание в середине.
   Сторона меняется в промежутке. Кубические кривые с вертикальной касательной. */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var hero = document.querySelector(".hero");
  var lead = document.getElementById("lead");
  if (!hero || !lead) return;

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var variant = document.body.getAttribute("data-v") || "a";
  document.body.classList.add("snake-on");

  var box = document.createElement("div");
  box.className = "snake";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<svg xmlns="' + NS + '"><defs>' +
    '<linearGradient id="snakeGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#FF5B02"/><stop offset=".4" stop-color="#FF5B02"/>' +
    '<stop offset=".47" stop-color="#FF9A55"/><stop offset=".53" stop-color="#5C80F0"/>' +
    '<stop offset=".6" stop-color="#0B3EE9"/><stop offset="1" stop-color="#0B3EE9"/></linearGradient>' +
    '<linearGradient id="snakeEdge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#0C0D0F" stop-opacity="0"/>' +
    '<stop offset=".47" stop-color="#0C0D0F" stop-opacity="0"/>' +
    '<stop offset=".52" stop-color="#0C0D0F" stop-opacity=".55"/>' +
    '<stop offset=".58" stop-color="#0C0D0F" stop-opacity=".55"/>' +
    '<stop offset=".65" stop-color="#0C0D0F" stop-opacity="0"/>' +
    '<stop offset="1" stop-color="#0C0D0F" stop-opacity="0"/></linearGradient></defs>' +
    '<path class="track"/><path class="glow"/><path class="edge"/><path class="core"/><g class="nodes"></g>' +
    '<g class="cur"><image href="../assets/cursor.svg" x="-17" y="-20" width="34" height="40"/></g></svg>';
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
  var stopped = false;
  var cw = 22;
  var ch = 22;

  function abs(el) {
    var r = el.getBoundingClientRect();
    return { l: r.left + scrollX, r: r.right + scrollX, t: r.top + scrollY, b: r.bottom + scrollY };
  }
  function f(n) { return n.toFixed(1); }

  function smooth(p, kMul) {
    var d = "M" + f(p[0].x) + " " + f(p[0].y);
    for (var i = 1; i < p.length; i++) {
      var a = p[i - 1];
      var b = p[i];
      var k = (b.y - a.y) * kMul;
      d += "C" + f(a.x) + " " + f(a.y + k) + " " + f(b.x) + " " + f(b.y - k) + " " + f(b.x) + " " + f(b.y);
    }
    return d;
  }

  function build() {
    secs = [].slice.call(document.querySelectorAll("main > section"));
    if (!secs.length) secs = [].slice.call(document.querySelectorAll("body > section"));
    var W = document.documentElement.clientWidth;
    var narrow = W < 1024;
    var h = abs(hero);
    var ld = abs(lead);
    var H = ld.b;
    box.style.height = H + "px";
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.querySelector("#snakeGrad").setAttribute("y2", H);
    svg.querySelector("#snakeEdge").setAttribute("y2", H);

    cw = narrow ? 22 : 34;
    ch = narrow ? 22 : 40;
    var xl;
    var xr;
    var wob;
    var off;
    if (narrow) {
      xl = 15;
      xr = W - 15;
      wob = 0;
      off = 56;
    } else {
      var wrap = document.querySelector(".sec .wrap") || document.querySelector("main .wrap");
      var c = wrap ? abs(wrap) : { l: 80, r: W - 80 };
      var edge = Math.max(cw, ch) / 2 + 4;
      xl = Math.max(edge, c.l / 2);
      xr = Math.min(W - edge, c.r + (W - c.r) / 2);
      wob = 9;
      off = 70;
    }

    var pts = [];
    var nodePts = [];
    pts.push({ x: W / 2, y: h.b - (narrow ? 30 : 36) });
    var side = 0;
    for (var i = 1; i < secs.length; i++) {
      var s = secs[i];
      var r = abs(s);
      var x = side ? xr : xl;
      var dir = side ? -1 : 1;
      var top = r.t + off;
      var bot = r.b - off;
      var mid = (r.t + r.b) / 2;
      if (bot < top) {
        var swap = top;
        top = bot;
        bot = swap;
      }
      pts.push({ x: x, y: top });
      pts.push({ x: x + dir * wob, y: mid });
      if (s.hasAttribute("data-node")) nodePts.push({ x: x + dir * wob, y: mid });
      if (s === lead) {
        pts.push({ x: x, y: Math.min(bot, r.b - 46) });
        break;
      }
      pts.push({ x: x, y: bot });
      side = 1 - side;
    }

    var kMul = variant === "b" ? 0.55 : 0.5;
    var d = smooth(pts, kMul);
    track.setAttribute("d", d);
    drawn.forEach(function (pth) { pth.setAttribute("d", d); });
    L = core.getTotalLength() || 0;
    drawn.forEach(function (pth) { pth.style.strokeDasharray = L + " " + L; });

    nodesG.textContent = "";
    nodes = [];
    var rr = narrow ? 4.5 : (variant === "a" ? 6 : 8);
    nodePts.forEach(function (np) {
      var g = document.createElementNS(NS, "g");
      g.setAttribute("class", "node");
      g.setAttribute("transform", "translate(" + f(np.x) + " " + f(np.y) + ")");
      g.innerHTML = '<circle class="pulse" r="' + rr + '"/><circle class="dot" r="' + rr + '"/>';
      nodesG.appendChild(g);
      nodes.push({ el: g, len: lenAtY(np.y) });
    });

    var img = cur.querySelector("image");
    img.setAttribute("width", cw);
    img.setAttribute("height", ch);
    img.setAttribute("x", -cw / 2);
    img.setAttribute("y", -ch / 2);
    hero.classList.add("snake-seen");
    if (reduce) secs.forEach(function (s) { s.classList.add("snake-seen"); });
    update();
  }

  function lenAtY(y) {
    if (!L) return 0;
    var lo = 0;
    var hi = L;
    for (var k = 0; k < 26; k++) {
      var m = (lo + hi) / 2;
      if (core.getPointAtLength(m).y < y) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  }

  function paint(p) {
    if (!L) return;
    var dl = L * p;
    drawn.forEach(function (q) { q.style.strokeDashoffset = (L - dl).toFixed(1); });
    var pt = core.getPointAtLength(dl);
    var pt2 = core.getPointAtLength(Math.min(L, dl + 4));
    var ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI - 90;
    var W = document.documentElement.clientWidth;
    var inset = 14;
    var cx = pt.x;
    if (cx < inset) cx = inset;
    if (cx > W - inset) cx = W - inset;
    if (pt.x > W - 48) {
      ang = -90;
      if (cx > W - 22) cx = W - 22;
    } else if (pt.x < 48 && cx < 22) {
      cx = 22;
    }
    cur.setAttribute("transform", "translate(" + f(cx) + " " + f(pt.y) + ") rotate(" + ang.toFixed(1) + ")");
    cur.classList.toggle("pre", !reduce && dl < 6);
    nodes.forEach(function (n) { n.el.classList.toggle("on", dl >= n.len - 2); });
  }

  var ticking = false;
  function update() {
    ticking = false;
    if (stopped || !L) return;
    var vh = window.innerHeight;
    var p;
    if (reduce) p = 1;
    else {
      var head = scrollY + vh * 0.62;
      p = Math.max(0, Math.min(1, lenAtY(head) / L));
      if (head <= core.getPointAtLength(0).y) p = 0;
      if (scrollY + vh >= document.documentElement.scrollHeight - 4) p = 1;
    }
    paint(p);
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
    rt = setTimeout(build, 150);
  });
  window.addEventListener("load", build);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  build();

  window.KLIQSnake = {
    rebuild: build,
    full: function () {
      stopped = true;
      secs.forEach(function (s) { s.classList.add("snake-seen"); });
      paint(1);
    },
    samples: function (n) {
      var out = [];
      var count = n || 80;
      for (var i = 0; i <= count; i++) {
        var pt = core.getPointAtLength(L * i / count);
        out.push({ x: pt.x, y: pt.y });
      }
      return out;
    }
  };
})();
