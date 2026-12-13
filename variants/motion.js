/* Кинетика, счётчики, магнит, закреплённый блок.
   На узком экране нет pin: прокрутка остаётся родной. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var variant = document.body.getAttribute("data-v") || "a";
  var fine = window.matchMedia("(min-width: 1024px)").matches;
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  function split(el) {
    var mode = el.getAttribute("data-split") || "words";
    var mark = el.getAttribute("data-mark");
    var raw = el.textContent.replace(/\s+/g, " ").trim();
    el.setAttribute("aria-label", raw);
    var parts = mode === "letters" ? raw.split("") : raw.split(" ");
    el.textContent = "";
    parts.forEach(function (part, i) {
      if (mode === "words" && i) el.appendChild(document.createTextNode(" "));
      var outer = document.createElement("span");
      outer.className = "ch";
      var inner = document.createElement("span");
      inner.className = "chi";
      inner.textContent = part === " " ? "\u00a0" : part;
      if (part === " ") outer.classList.add("sp");
      outer.appendChild(inner);
      if (String(i) === mark) {
        outer.classList.add("is-mark");
        var bg = document.createElement("i");
        bg.className = "markbg";
        bg.setAttribute("aria-hidden", "true");
        outer.appendChild(bg);
      }
      el.appendChild(outer);
    });
  }

  document.querySelectorAll("[data-split]").forEach(split);

  if (reduce) {
    document.documentElement.classList.add("reduce");
    document.body.classList.add("reduce");
    document.querySelectorAll("[data-count]").forEach(function (el) {
      el.textContent = el.getAttribute("data-count");
    });
    return;
  }

  var ease = variant === "c" ? "power4.out" : variant === "b" ? "power2.out" : "power3.out";
  var dur = variant === "c" ? 0.45 : variant === "b" ? 1.05 : 0.95;
  var stag = variant === "c" ? 0.02 : variant === "b" ? 0.07 : 0.08;

  document.querySelectorAll("[data-split]").forEach(function (el, block) {
    var inners = el.querySelectorAll(".chi");
    gsap.set(inners, { y: 0, yPercent: 110 });
    gsap.to(inners, {
      y: 0,
      yPercent: 0,
      duration: dur,
      ease: ease,
      stagger: stag,
      delay: 0.12 + block * 0.08
    });
    el.querySelectorAll(".markbg").forEach(function (bg) {
      gsap.to(bg, {
        scaleX: 1,
        duration: variant === "c" ? 0.32 : 0.7,
        ease: ease,
        delay: 0.45 + block * 0.08
      });
    });
  });

  document.querySelectorAll("[data-count]").forEach(function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var proxy = { n: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: "top 80%",
      once: true,
      onEnter: function () {
        gsap.to(proxy, {
          n: target,
          duration: variant === "c" ? 0.7 : 1.15,
          ease: "power2.out",
          onUpdate: function () { el.textContent = String(Math.round(proxy.n)); }
        });
      }
    });
  });

  if (fine) {
    document.querySelectorAll(".pin").forEach(function (pin) {
      var sticky = pin.querySelector(".pin-sticky");
      var steps = [].slice.call(pin.querySelectorAll(".step"));
      if (!sticky || steps.length < 2) return;
      ScrollTrigger.create({
        trigger: pin,
        start: "top top",
        end: "+=130%",
        pin: sticky,
        scrub: 0.45,
        anticipatePin: 0,
        onUpdate: function (self) {
          var n = steps.length;
          steps.forEach(function (step, i) {
            var dist = Math.abs(self.progress * (n - 1) - i);
            step.style.opacity = String(Math.max(0.28, 1 - dist * 0.72));
            var shift = variant === "c" ? 0 : variant === "b" ? dist * 18 : dist * 10;
            var x = variant === "c" ? (i - self.progress * (n - 1)) * -8 : 0;
            step.style.transform = "translate3d(" + x.toFixed(2) + "px," + shift.toFixed(2) + "px,0)";
            step.classList.toggle("is-on", dist < 0.5);
          });
        }
      });
    });

    if (variant === "b") {
      document.querySelectorAll(".orb").forEach(function (orb, i) {
        gsap.to(orb, {
          y: i % 2 ? -70 : -110,
          ease: "none",
          scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
        });
      });
      document.querySelectorAll(".flo").forEach(function (flo, i) {
        gsap.to(flo, {
          y: (i % 3 - 1) * 36,
          ease: "none",
          scrollTrigger: { trigger: ".field", start: "top bottom", end: "bottom top", scrub: true }
        });
      });
    }
  }

  setTimeout(function () {
    if (window.KLIQSnake) window.KLIQSnake.rebuild();
    ScrollTrigger.refresh();
  }, 480);

  document.querySelectorAll(".mag").forEach(function (btn) {
    var inner = btn.querySelector(".mag-in") || btn;
    btn.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || !fine) return;
      var r = btn.getBoundingClientRect();
      var x = (e.clientX - (r.left + r.width / 2)) * 0.28;
      var y = (e.clientY - (r.top + r.height / 2)) * 0.35;
      inner.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
    });
    btn.addEventListener("pointerleave", function () { inner.style.transform = ""; });
  });

  window.KLIQFreeze = function () {
    document.body.classList.add("shot");
    ScrollTrigger.getAll().forEach(function (t) {
      if (t.disable) t.disable(true);
    });
    document.querySelectorAll(".step").forEach(function (step) {
      step.style.opacity = "";
      step.style.transform = "";
    });
    document.querySelectorAll("[data-count]").forEach(function (el) {
      el.textContent = el.getAttribute("data-count");
    });
    if (window.KLIQSnake) {
      window.KLIQSnake.rebuild();
      window.KLIQSnake.full();
    }
  };
})();
