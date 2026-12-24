/* KLIQ | КЛИК — Lenis smooth scroll, GSAP ScrollTrigger choreography, Video controller & UI */
(function () {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // =========================================================================
  // 1. ACT 0: FAST CINEMATIC PRELOADER (<= 0.9s)
  // =========================================================================
  const preloader = document.getElementById("preloader");
  const counterEl = document.getElementById("preloaderCounter");
  if (preloader && !prefersReduced) {
    let val = 0;
    const start = performance.now();
    const duration = 680;
    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      val = Math.round(p * 100);
      if (counterEl) counterEl.textContent = String(val).padStart(3, "0");
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        preloader.classList.add("is-done");
        setTimeout(() => preloader.classList.add("is-hidden"), 700);
      }
    }
    requestAnimationFrame(step);
  } else if (preloader) {
    preloader.classList.add("is-hidden");
  }

  // =========================================================================
  // 2. LENIS SMOOTH SCROLL + GSAP SCROLLTRIGGER
  // =========================================================================
  let lenis = null;
  if (typeof Lenis !== "undefined" && !prefersReduced) {
    lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    if (typeof ScrollTrigger !== "undefined") {
      lenis.on("scroll", ScrollTrigger.update);
    }
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);

    // Hero 3D window compression on scroll into Act 2 (Lusion sec_087 -> sec_090)
    const heroStage = document.getElementById("heroStage");
    if (heroStage && !prefersReduced) {
      gsap.to(heroStage, {
        scaleY: 0.72,
        scaleX: 0.94,
        y: -36,
        borderRadius: "28px",
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.6
        }
      });
    }

    // Curved ultramarine connector draw
    const connPath = document.getElementById("connectorPath");
    if (connPath && !prefersReduced) {
      const len = connPath.getTotalLength();
      connPath.style.strokeDasharray = String(len);
      connPath.style.strokeDashoffset = String(len);
      gsap.to(connPath, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".connector-curve",
          start: "top 88%",
          end: "bottom 45%",
          scrub: 0.5
        }
      });
    }

    // Act 3: Subtle vertical parallax on right column of Featured Work
    const rightCol = document.querySelector(".work-col--right");
    if (rightCol && window.innerWidth > 960 && !prefersReduced) {
      gsap.to(rightCol, {
        y: -64,
        ease: "none",
        scrollTrigger: {
          trigger: ".work-grid",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.7
        }
      });
    }

    // Act 4: Scroll-driven 3D Tunnel + 4 kinetic theses + porcelain flash
    const tunnelSection = document.getElementById("tunnel");
    const slides = document.querySelectorAll(".tunnel-slide");
    const progressFill = document.getElementById("tunnelProgressFill");
    const phaseLabel = document.getElementById("tunnelPhaseLabel");
    const flashEl = document.getElementById("tunnelFlash");
    const labels = [
      "СИСТЕМА KLIQ · ОРГАНИКА",
      "ОПОРА 1 · ПРИВЕСТИ КЛИЕНТОВ",
      "ОПОРА 2 · УПАКОВАТЬ БИЗНЕС",
      "РЕЗУЛЬТАТ · ВСЁ В ОДНИХ РУКАХ"
    ];

    if (tunnelSection) {
      ScrollTrigger.create({
        trigger: tunnelSection,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (window.KLIQ_3D) window.KLIQ_3D.setTunnelProgress(p);
          if (progressFill) progressFill.style.width = (p * 100).toFixed(1) + "%";

          const activeIdx = Math.min(slides.length - 1, Math.floor(p * slides.length));
          slides.forEach((s, i) => s.classList.toggle("is-active", i === activeIdx));
          if (phaseLabel) phaseLabel.textContent = labels[activeIdx] || labels[0];

          if (flashEl) {
            const flash = p > 0.94 ? Math.sin(((p - 0.94) / 0.06) * Math.PI) * 0.36 : 0;
            flashEl.style.opacity = flash.toFixed(3);
          }
        }
      });
    }
  }

  // =========================================================================
  // 3. ADAPTIVE HEADER THEME (LIGHT / DARK ACTS)
  // =========================================================================
  const header = document.getElementById("siteHeader");
  const themedSections = document.querySelectorAll("[data-theme]");
  if (header && themedSections.length) {
    const updateHeaderTheme = () => {
      const y = window.scrollY + 56;
      let dark = false;
      themedSections.forEach((sec) => {
        const top = sec.offsetTop;
        const bottom = top + sec.offsetHeight;
        if (y >= top && y < bottom) {
          dark = sec.getAttribute("data-theme") === "dark";
        }
      });
      header.classList.toggle("is-dark", dark);
    };
    window.addEventListener("scroll", updateHeaderTheme, { passive: true });
    updateHeaderTheme();
  }

  // =========================================================================
  // 4. VIDEO CONTROLLER (IntersectionObserver play/pause)
  // =========================================================================
  const videos = document.querySelectorAll("video.reel-video, video.work-video");
  if ("IntersectionObserver" in window && videos.length) {
    const vidObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const v = entry.target;
        if (entry.isIntersecting) {
          v.muted = true;
          const pr = v.play();
          if (pr && typeof pr.catch === "function") pr.catch(() => {});
        } else {
          v.pause();
        }
      });
    }, { rootMargin: "160px 0px", threshold: 0.01 });

    videos.forEach((v) => {
      v.muted = true;
      vidObs.observe(v);
    });
  }

  // =========================================================================
  // 5. RIGHT-HAND MENU DRAWER & SHOWREEL MODAL
  // =========================================================================
  const menuToggle = document.getElementById("menuToggle");
  const menuClose = document.getElementById("menuClose");
  const navDrawer = document.getElementById("navDrawer");
  const navBackdrop = document.getElementById("navBackdrop");

  function setMenu(open) {
    if (!navDrawer || !navBackdrop || !menuToggle) return;
    navDrawer.classList.toggle("is-open", open);
    navBackdrop.classList.toggle("is-open", open);
    navDrawer.setAttribute("aria-hidden", String(!open));
    menuToggle.setAttribute("aria-expanded", String(open));
  }

  if (menuToggle) menuToggle.addEventListener("click", () => setMenu(true));
  if (menuClose) menuClose.addEventListener("click", () => setMenu(false));
  if (navBackdrop) navBackdrop.addEventListener("click", () => setMenu(false));
  document.querySelectorAll(".nav-link").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  // Showreel fullscreen modal
  const openReelBtn = document.getElementById("openReelModal");
  const closeReelBtn = document.getElementById("closeReelModal");
  const reelModal = document.getElementById("reelModal");
  const modalVid = document.getElementById("modalReelVideo");

  function setModal(open) {
    if (!reelModal || !modalVid) return;
    reelModal.classList.toggle("is-open", open);
    reelModal.setAttribute("aria-hidden", String(!open));
    if (open) {
      modalVid.currentTime = 0;
      const pr = modalVid.play();
      if (pr && typeof pr.catch === "function") pr.catch(() => {});
    } else {
      modalVid.pause();
    }
  }
  if (openReelBtn) openReelBtn.addEventListener("click", () => setModal(true));
  if (closeReelBtn) closeReelBtn.addEventListener("click", () => setModal(false));
  if (reelModal) reelModal.addEventListener("click", (e) => { if (e.target === reelModal) setModal(false); });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setMenu(false);
      setModal(false);
    }
  });

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: 0 });
      else target.scrollIntoView({ behavior: "smooth" });
    });
  });

  const scrollTopBtn = document.getElementById("scrollTopBtn");
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (lenis) lenis.scrollTo(0);
      else window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // =========================================================================
  // 6. CUSTOM MAGNETIC CURSOR (Desktop)
  // =========================================================================
  const cursorRing = document.getElementById("cursorRing");
  const cursorLabel = document.getElementById("cursorLabel");
  if (cursorRing && window.matchMedia("(hover: hover)").matches && window.innerWidth > 900) {
    let cx = -100, cy = -100, tx = -100, ty = -100;
    window.addEventListener("pointermove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
      cursorRing.classList.add("is-visible");
    });

    document.querySelectorAll("[data-cursor]").forEach((el) => {
      el.addEventListener("pointerenter", () => {
        if (cursorLabel) cursorLabel.textContent = el.getAttribute("data-cursor") || "";
        cursorRing.classList.add("has-label");
      });
      el.addEventListener("pointerleave", () => {
        cursorRing.classList.remove("has-label");
      });
    });

    function moveCursor() {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      cursorRing.style.transform = "translate3d(" + cx + "px," + cy + "px,0) translate(-50%,-50%)";
      requestAnimationFrame(moveCursor);
    }
    moveCursor();
  }
})();
