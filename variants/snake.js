/* Змейка v2, усиленная.
   Та же схема, что в ночном прототипе: гладкая кривая с вертикальной касательной,
   сторона меняется от блока к блоку, курсор KLIQ едет по прокрутке.
   Когда курсор доходит до секции, секция проявляется. Следующая ждёт своей очереди. */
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
    '<stop offset="0" stop-color="#FF5B02"/><stop offset=".36" stop-color="#FF5B02"/>' +
    '<stop offset=".44" stop-color="#FF9A55"/><stop offset=".50" stop-color="#FFD9B8"/>' +
    '<stop offset=".54" stop-color="#F6F2EC"/><stop offset=".59" stop-color="#C4D1F8"/>' +
    '<stop offset=".66" stop-color="#5C80F0"/><stop offset=".74" stop-color="#0B3EE9"/>' +
    '<stop offset="1" stop-color="#0B3EE9"/></linearGradient>' +
    '<linearGradient id="snakeEdge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#0C0D0F" stop-opacity="0"/>' +
    '<stop offset=".47" stop-color="#0C0D0F" stop-opacity="0"/>' +
    '<stop offset=".52" stop-color="#0C0D0F" stop-opacity=".45"/>' +
    '<stop offset=".58" stop-color="#0C0D0F" stop-opacity=".45"/>' +
    '<stop offset=".65" stop-color="#0C0D0F" stop-opacity="0"/>' +
    '<stop offset="1" stop-color="#0C0D0F" stop-opacity="0"/></linearGradient></defs>' +
    '<path class="track"/><path class="glow"/><path class="edge"/><path class="core"/><path class="comet"/>' +
    '<g class="nodes"></g>' +
    '<g class="cur"><image href="../assets/cursor.svg" x="-17" y="-20" width="34" height="40"/></g></svg>';
  document.body.insertBefore(box, document.body.firstChild);

  var svg = box.querySelector("svg");
  var nodesG = box.querySelector(".nodes");
  var cur = box.querySelector(".cur");
  var track = box.querySelector(".track");
  var glow = box.querySelector(".glow");
  var edge = box.querySelector(".edge");
  var core = box.querySelector(".core");
  var comet = box.querySelector(".comet");
  var drawn = [glow, edge, core];
  var L = 0;
  var nodes = [];
  var secs = [];
  var stopped = false;

  function abs(el) {
    var r = el.getBoundingClientRect();
    return { l: r.left + scrollX, r: r.right + scrollX, t: r.top + scrollY, b: r.bottom + scrollY };
  }

  function f(n) { return n.toFixed(1); }

  function smooth(p) {
    var d = "M" + f(p[0].x) + " " + f(p[0].y);
    for (var i = 1; i < p.length; i++) {
      var a = p[i - 1];
      var b = p[i];
      var k = (b.y - a.y) * 0.52;
      d += "C" + f(a.x) + " " + f(a.y + k) + " " + f(b.x) + " " + f(b.y - k) + " " + f(b.x) + " " + f(b.y);
    }
    return d;
  }

  function sections() {
    var list = [].slice.call(document.querySelectorAll("main > section"));
    if (!list.length) list = [].slice.call(document.querySelectorAll("body > section"));
    return list;
  }

  function build() {
    secs = sections();
    var W = document.documentElement.clientWidth;
    var narrow = W < 1024;
    var h = abs(hero);
    var ld = abs(lead);
    var H = Math.max(ld.b, document.documentElement.scrollHeight);
    box.style.height = H + "px";
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.querySelector("#snakeGrad").setAttribute("y2", H);
    svg.querySelector("#snakeEdge").setAttribute("y2", H);

    var xl;
    var xr;
    var wob;
    var off;
    if (narrow) {
      xl = 14;
      xr = W - 14;
      wob = 0;
      off = 36;
    } else {
      var wrap = document.querySelector("main .wrap");
      var c = wrap ? abs(wrap) : { l: 80, r: W - 80 };
      xl = Math.max(28, c.l * 0.42);
      xr = Math.min(W - 28, c.r + (W - c.r) * 0.55);
      wob = variant === "b" ? 26 : variant === "c" ? 0 : 14;
      off = 72;
    }

    var pts = [{ x: W / 2, y: h.b - (narrow ? 28 : 40) }];
    var nodePts = [];
    var side = 0;
    for (var i = 1; i < secs.length; i++) {
      var s = secs[i];
      var r = abs(s);
      var x = side ? xr : xl;
      var dir = side ? -1 : 1;
      var top = r.t + off;
      var bot = Math.max(top + 24, r.b - off);
      var mid = (r.t + r.b) / 2;
      pts.push({ x: x, y: top });
      pts.push({ x: x + dir * wob, y: mid });
      if (s.hasAttribute("data-node")) nodePts.push({ x: x + dir * wob, y: mid });
      if (s === lead) {
        pts.push({ x: x, y: r.b - 36 });
        break;
      }
      pts.push({ x: x, y: bot });
      side = 1 - side;
    }

    var d = smooth(pts);
    track.setAttribute("d", d);
    drawn.forEach(function (p) { p.setAttribute("d", d); });
    comet.setAttribute("d", d);
    L = core.getTotalLength() || 0;
    drawn.forEach(function (p) { p.style.strokeDasharray = L + " " + L; });
    comet.style.strokeDasharray = "26 " + Math.max(L, 1);

    nodesG.textContent = "";
    nodes = [];
    var rr = narrow ? 4.5 : (variant === "c" ? 7 : 5.5);
    nodePts.forEach(function (np) {
      var g = document.createElementNS(NS, "g");
      g.setAttribute("class", "node");
      g.setAttribute("transform", "translate(" + f(np.x) + " " + f(np.y) + ")");
      g.innerHTML = '<circle class="pulse" r="' + rr + '"/><circle class="dot" r="' + rr + '"/>';
      nodesG.appendChild(g);
      nodes.push({ el: g, len: lenAtY(np.y) });
    });

    var img = cur.querySelector("image");
    var cw = narrow ? 24 : (variant === "a" ? 30 : 36);
    var ch = Math.round(cw * 1.18);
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
    comet.style.strokeDashoffset = (L - dl).toFixed(1);
    var pt = core.getPointAtLength(dl);
    var pt2 = core.getPointAtLength(Math.min(L, dl + 6));
    var ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI - 90;
    cur.setAttribute("transform", "translate(" + f(pt.x) + " " + f(pt.y) + ") rotate(" + ang.toFixed(1) + ")");
    cur.classList.toggle("pre", !reduce && dl < 8);
    nodes.forEach(function (n) { n.el.classList.toggle("on", dl + 8 >= n.len); });
    if (!reduce && !stopped) {
      var head = pt.y;
      secs.forEach(function (s) {
        if (s.classList.contains("snake-seen")) return;
        if (head >= abs(s).t + 8) s.classList.add("snake-seen");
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
    rt = setTimeout(build, 160);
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
    }
  };
})();
