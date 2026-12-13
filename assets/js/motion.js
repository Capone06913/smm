(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add("js");
  var mm = gsap.matchMedia();

  function splitWords(el) {
    if (el.dataset.split) return el.querySelectorAll(".w>span");
    (function walk(node) {
      Array.from(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { f.append(" "); return; }
            var w = document.createElement("span");
            w.className = "w";
            var i = document.createElement("span");
            i.textContent = t;
            w.append(i);
            f.append(w);
          });
          n.replaceWith(f);
        } else if (n.nodeType === 1 && n.tagName !== "MARK") {
          walk(n);
        }
      });
    })(el);
    el.dataset.split = "1";
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    return el.querySelectorAll(".w>span");
  }

  mm.add("(prefers-reduced-motion: no-preference)", function () {
    gsap.utils.toArray("[data-words]").forEach(function (h) {
      var words = splitWords(h);
      var inHero = !!h.closest(".hero");
      gsap.set(h, { opacity: 1 });
      gsap.from(words, {
        yPercent: 110,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.07,
        scrollTrigger: inHero ? undefined : { trigger: h, start: "top 85%", once: true },
        delay: inHero ? 0.15 : 0
      });
    });
    gsap.utils.toArray(".mark").forEach(function (m) {
      var inHero = !!m.closest(".hero");
      gsap.from(m, {
        scale: 0.6,
        opacity: 0,
        duration: 0.6,
        ease: "back.out(1.6)",
        transformOrigin: "50% 60%",
        scrollTrigger: inHero ? undefined : { trigger: m, start: "top 88%", once: true },
        delay: 0.35
      });
    });
    ScrollTrigger.batch("[data-reveal]", {
      start: "top 88%",
      once: true,
      onEnter: function (b) {
        gsap.fromTo(b, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.09 });
      }
    });
    gsap.utils.toArray("[data-parallax]").forEach(function (el) {
      gsap.to(el, {
        yPercent: parseFloat(el.dataset.parallax) || -10,
        ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
    gsap.utils.toArray("[data-count]").forEach(function (el) {
      var end = parseFloat(el.dataset.count);
      var o = { v: 0 };
      function paint(n) {
        el.textContent = (n === end ? end : Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u2009");
      }
      gsap.to(o, {
        v: end,
        duration: 1.6,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
        onUpdate: function () {
          if (end - o.v < 1) paint(end);
          else paint(o.v);
        },
        onComplete: function () { paint(end); }
      });
    });
    gsap.utils.toArray(".orb").forEach(function (o, i) {
      gsap.from(o, { scale: 0.4, opacity: 0, duration: 0.8, ease: "back.out(1.7)", delay: 0.4 + i * 0.08 });
      gsap.to(o, { y: i % 2 ? -14 : 14, duration: 5 + i * 0.35, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 1.2 });
    });
    if (window.matchMedia("(hover:hover)").matches) {
      window.addEventListener("pointermove", function (e) {
        var x = e.clientX / innerWidth - 0.5;
        var y = e.clientY / innerHeight - 0.5;
        gsap.to(".orb", {
          x: function (i) { return x * (i % 2 ? -18 : 18); },
          y: function (i) { return y * 10; },
          duration: 0.9,
          ease: "power3.out",
          overwrite: "auto"
        });
      });
    }
  });

  mm.add("(min-width:1024px) and (prefers-reduced-motion: no-preference)", function () {
    var box = document.querySelector("[data-pin-steps]");
    if (!box) return;
    var steps = box.querySelectorAll("[data-step]");
    gsap.from(steps, {
      y: 18,
      duration: 0.7,
      ease: "power2.out",
      stagger: 0.06,
      immediateRender: false,
      scrollTrigger: { trigger: box, start: "top 75%", once: true }
    });
  });

  mm.add("(prefers-reduced-motion: reduce)", function () {
    gsap.set("[data-reveal],[data-words],[data-step]", { opacity: 1, clearProps: "transform" });
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var end = parseFloat(el.dataset.count);
      el.textContent = end.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u2009");
    });
  });
})();
