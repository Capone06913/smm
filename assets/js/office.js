/* Офис живёт сам. Клик только показывает подробности и не трогает маршруты. */
(function () {
  var root = document.querySelector("[data-office]");
  if (!root || !window.gsap) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var bal = { v: 0 };
  var balEl = root.querySelector("[data-bal]");
  var tip = root.querySelector("[data-detail]");
  var stage = root.querySelector(".office");
  var tls = [];
  var paused = false;

  function money(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u2009") + " ₽";
  }
  function addMoney(d) {
    gsap.to(bal, {
      v: bal.v + d,
      duration: 0.8,
      ease: "power2.out",
      overwrite: "auto",
      onUpdate: function () { if (balEl) balEl.textContent = money(bal.v); }
    });
  }
  function pop(el, text) {
    if (paused || reduce) return;
    var p = document.createElement("span");
    p.className = "office-pop";
    p.textContent = text;
    stage.appendChild(p);
    var r = el.getBoundingClientRect();
    var s = stage.getBoundingClientRect();
    var left = Math.max(48, Math.min(s.width - 48, r.left - s.left + r.width / 2));
    gsap.set(p, { left: left, top: Math.max(28, r.top - s.top - 8), xPercent: -50, yPercent: -100 });
    gsap.fromTo(p, { opacity: 0, y: 8, scale: 0.9 }, { opacity: 1, y: -18, scale: 1, duration: 0.5, ease: "back.out(1.6)" });
    gsap.to(p, { opacity: 0, y: -44, duration: 0.5, delay: 1.3, ease: "power2.in", onComplete: function () { p.remove(); } });
  }

  var sprite = '<svg viewBox="0 0 80 150" aria-hidden="true"><ellipse cx="40" cy="142" rx="16" ry="4" fill="rgba(12,13,15,.16)"/><g class="leg l"><path d="M30 92c0 16-1 28-1 34" stroke="#243042" stroke-width="7" stroke-linecap="round"/><ellipse cx="29" cy="128" rx="7" ry="3.2" fill="#0C0D0F"/></g><g class="leg r"><path d="M50 92c0 16 1 28 1 34" stroke="#243042" stroke-width="7" stroke-linecap="round"/><ellipse cx="51" cy="128" rx="7" ry="3.2" fill="#0C0D0F"/></g><g class="arm l"><path d="M24 62c-8 8-6 20-2 26" stroke="#F3C7A6" stroke-width="6" fill="none" stroke-linecap="round"/></g><g class="arm r"><path d="M56 62c8 8 6 20 2 26" stroke="#F3C7A6" stroke-width="6" fill="none" stroke-linecap="round"/></g><g class="body"><path d="M24 58c0-14 7-22 16-22s16 8 16 22v30c0 10-7 16-16 16s-16-6-16-16z" fill="SHIRT"/><path d="M32 58h16v8H32z" fill="rgba(255,255,255,.35)"/></g><circle cx="40" cy="36" r="14" fill="#F4C7A8"/><path d="M26 34c1-14 8-20 14-20s13 6 14 20c-2-8-8-12-14-12s-12 4-14 12z" fill="#1A1C22"/><circle cx="35" cy="37" r="1.4" fill="#0C0D0F"/><circle cx="45" cy="37" r="1.4" fill="#0C0D0F"/></svg>';
  root.querySelectorAll("[data-worker]").forEach(function (w, i) {
    if (!w.querySelector("svg")) w.insertAdjacentHTML("afterbegin", sprite.replace("SHIRT", w.dataset.shirt || "#FF5B02"));
    var route = JSON.parse(w.dataset.route);
    var gain = JSON.parse(w.dataset.gain);
    gsap.set(w, { left: route[0][0] + "%", top: route[0][1] + "%" });
    if (reduce) return;
    var tl = gsap.timeline({ repeat: -1, delay: i * 0.55 });
    tls.push(tl);
    route.forEach(function (pt, k) {
      tl.to(w, {
        left: pt[0] + "%",
        top: pt[1] + "%",
        duration: 2.4,
        ease: "sine.inOut",
        onStart: function () {
          w.classList.add("walk");
          w.classList.remove("work");
          var prev = route[(k + route.length - 1) % route.length];
          w.classList.toggle("flip", pt[0] < prev[0]);
        },
        onComplete: function () {
          w.classList.remove("walk");
          w.classList.add("work");
        }
      });
      tl.call(function () {
        var g = gain[k % gain.length];
        pop(w, g.t);
        if (g.m) addMoney(g.m);
      }, null, "+=.45");
      tl.to({}, { duration: 1.7 });
      tl.call(function () { w.classList.remove("work"); });
    });
    w.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (!tip) return;
      tip.hidden = false;
      tip.innerHTML = "<b>" + w.dataset.name + "</b><span>" + w.dataset.about + "</span>";
      var r = w.getBoundingClientRect();
      var s = stage.getBoundingClientRect();
      var left = Math.max(12, Math.min(s.width - 200, r.left - s.left));
      var top = Math.max(12, r.top - s.top - 72);
      tip.style.left = left + "px";
      tip.style.top = top + "px";
    });
  });

  function setPaused(on) {
    paused = on;
    if (stage) stage.classList.toggle("is-paused", on);
    tls.forEach(function (tl) { if (on) tl.pause(); else tl.resume(); });
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      setPaused(!es[0].isIntersecting);
    }, { threshold: 0.2 });
    io.observe(stage);
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) setPaused(true);
  });
  if (balEl) balEl.textContent = money(0);
})();
