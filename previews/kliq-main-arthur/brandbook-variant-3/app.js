(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Header dropdown, mobile drawer & top progress bar
  const hdr = document.getElementById('hdr');
  const ddBtn = document.getElementById('ddBtn');
  const mobTog = document.getElementById('mobTog');
  const hdrProg = document.getElementById('hdrProg');

  if (ddBtn && hdr) {
    ddBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      hdr.classList.toggle('open');
      hdr.classList.remove('mob-open');
    });
  }
  if (mobTog && hdr) {
    mobTog.addEventListener('click', (e) => {
      e.stopPropagation();
      hdr.classList.toggle('mob-open');
      hdr.classList.remove('open');
    });
  }
  document.addEventListener('click', (e) => {
    if (hdr && !hdr.contains(e.target)) {
      hdr.classList.remove('open');
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && hdr) {
      hdr.classList.remove('open');
      hdr.classList.remove('mob-open');
    }
  });
  document.querySelectorAll('.mob-drawer a').forEach((a) => {
    a.addEventListener('click', () => hdr && hdr.classList.remove('mob-open'));
  });

  function updateTopProg() {
    if (!hdrProg) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
    hdrProg.style.width = pct.toFixed(2) + '%';
  }
  window.addEventListener('scroll', updateTopProg, { passive: true });
  updateTopProg();

  // 2. Subtle 3D cover tilt on pointer move
  const coverBook = document.getElementById('coverBook');
  if (coverBook && !reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const coverSec = document.getElementById('cover');
    coverSec.addEventListener('pointermove', (e) => {
      const r = coverSec.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      coverBook.style.transform = `rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(-ny * 4).toFixed(2)}deg) translateY(-4px)`;
    });
    coverSec.addEventListener('pointerleave', () => {
      coverBook.style.transform = '';
    });
  }

  // 3. Realistic Scroll-Driven Paper Page-Turn Book Engine
  const runway = document.getElementById('bookRunway');
  const pageLeftEl = document.getElementById('bookPageLeft');
  const pageRightEl = document.getElementById('bookPageRight');
  const turnLeaf = document.getElementById('turnLeaf');
  const leafFront = document.getElementById('leafFront');
  const leafBack = document.getElementById('leafBack');
  const castL = document.getElementById('castShadowL');
  const castR = document.getElementById('castShadowR');
  const chBtns = Array.from(document.querySelectorAll('.ch-btn'));
  const prevBtn = document.getElementById('bookPrev');
  const nextBtn = document.getElementById('bookNext');
  const counterEl = document.getElementById('spreadCounter');

  const spreadSources = Array.from(document.querySelectorAll('.spread-src')).map((el) => ({
    left: el.querySelector('.src-left').innerHTML,
    right: el.querySelector('.src-right').innerHTML,
    pages: el.dataset.pages || ''
  }));

  const maxIdx = spreadSources.length - 1;
  let targetP = 0;
  let currentP = 0;
  let mobileIdx = 0;
  let lastRenderedBase = -1;
  let lastRenderedNext = -1;
  let rafId = null;

  function isDesktopBook() {
    return window.innerWidth > 1024;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function setActiveChapterUI(idx) {
    const clamped = Math.max(0, Math.min(maxIdx, idx));
    chBtns.forEach((b, i) => {
      const on = i === clamped;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (prevBtn) prevBtn.disabled = clamped === 0;
    if (nextBtn) nextBtn.disabled = clamped === maxIdx;
    if (counterEl) {
      counterEl.textContent = `Разворот ${clamped + 1} из ${spreadSources.length} · стр. ${spreadSources[clamped].pages}`;
    }
  }

  function renderBookAt(p) {
    const clamped = Math.max(0, Math.min(maxIdx, p));
    const base = Math.min(maxIdx - 1, Math.floor(clamped));
    const rawT = clamped - base;
    const activeIdx = Math.round(clamped);
    setActiveChapterUI(activeIdx);

    if (!isDesktopBook() || reduced) {
      const idx = isDesktopBook() ? activeIdx : mobileIdx;
      if (lastRenderedBase !== idx || lastRenderedNext !== -99) {
        pageLeftEl.innerHTML = spreadSources[idx].left;
        pageRightEl.innerHTML = spreadSources[idx].right;
        lastRenderedBase = idx;
        lastRenderedNext = -99;
      }
      turnLeaf.classList.remove('is-turning');
      castL.style.opacity = '0';
      castR.style.opacity = '0';
      return;
    }

    // At rest on an exact spread
    if (rawT < 0.004 || rawT > 0.996) {
      const restIdx = rawT > 0.996 ? base + 1 : base;
      if (lastRenderedBase !== restIdx || lastRenderedNext !== -1) {
        pageLeftEl.innerHTML = spreadSources[restIdx].left;
        pageRightEl.innerHTML = spreadSources[restIdx].right;
        lastRenderedBase = restIdx;
        lastRenderedNext = -1;
      }
      turnLeaf.classList.remove('is-turning');
      castL.style.opacity = '0';
      castR.style.opacity = '0';
      return;
    }

    // Mid-turn between spread [base] and spread [base + 1]
    const next = base + 1;
    if (lastRenderedBase !== base || lastRenderedNext !== next) {
      pageLeftEl.innerHTML = spreadSources[base].left;
      pageRightEl.innerHTML = spreadSources[next].right;
      leafFront.innerHTML = spreadSources[base].right + '<div class="leaf-curl"></div>';
      leafBack.innerHTML = spreadSources[next].left + '<div class="leaf-curl"></div>';
      lastRenderedBase = base;
      lastRenderedNext = next;
    }

    const e = easeInOutCubic(rawT);
    const deg = -180 * e;
    const arc = Math.sin(Math.PI * e);
    const liftZ = arc * 18;
    const skewY = -arc * 1.1;

    turnLeaf.classList.add('is-turning');
    turnLeaf.style.transform = `translateZ(${liftZ.toFixed(1)}px) rotateY(${deg.toFixed(2)}deg) skewY(${skewY.toFixed(2)}deg)`;

    // Dynamic paper-curl light/shadow intensity proportional to lift angle
    const frontCurl = leafFront.querySelector('.leaf-curl');
    const backCurl = leafBack.querySelector('.leaf-curl');
    if (frontCurl) frontCurl.style.opacity = (0.15 + arc * 0.85).toFixed(3);
    if (backCurl) backCurl.style.opacity = (0.15 + arc * 0.85).toFixed(3);

    // Soft cast shadows on underlying pages
    castR.style.opacity = (arc * 0.78).toFixed(3);
    castL.style.opacity = (Math.max(0, (e - 0.32) / 0.68) * 0.66).toFixed(3);
  }

  function computeTargetFromScroll() {
    if (!runway || !isDesktopBook()) return;
    const rect = runway.getBoundingClientRect();
    const hdrH = hdr ? hdr.offsetHeight : 74;
    const scrollable = runway.offsetHeight - (window.innerHeight - hdrH);
    if (scrollable <= 0) return;
    const passed = hdrH - rect.top;
    const norm = Math.max(0, Math.min(1, passed / scrollable));
    targetP = norm * maxIdx;
  }

  function tick() {
    if (isDesktopBook() && !reduced) {
      const diff = targetP - currentP;
      if (Math.abs(diff) > 0.0008) {
        currentP += diff * 0.12;
        renderBookAt(currentP);
        rafId = requestAnimationFrame(tick);
      } else {
        currentP = targetP;
        renderBookAt(currentP);
        rafId = null;
      }
    } else {
      rafId = null;
    }
  }

  function onScrollBook() {
    if (!isDesktopBook()) return;
    computeTargetFromScroll();
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function scrollToSpread(idx) {
    const clamped = Math.max(0, Math.min(maxIdx, idx));
    if (!isDesktopBook()) {
      mobileIdx = clamped;
      renderBookAt(clamped);
      setActiveChapterUI(clamped);
      return;
    }
    const hdrH = hdr ? hdr.offsetHeight : 74;
    const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
    const scrollable = runway.offsetHeight - (window.innerHeight - hdrH);
    const targetY = runwayTop - hdrH + (clamped / maxIdx) * scrollable;
    window.scrollTo({ top: targetY, behavior: reduced ? 'auto' : 'smooth' });
  }

  chBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => scrollToSpread(i));
  });
  if (prevBtn) prevBtn.addEventListener('click', () => scrollToSpread((isDesktopBook() ? Math.round(targetP) : mobileIdx) - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => scrollToSpread((isDesktopBook() ? Math.round(targetP) : mobileIdx) + 1));

  window.addEventListener('scroll', onScrollBook, { passive: true });
  window.addEventListener('resize', () => {
    lastRenderedBase = -1;
    computeTargetFromScroll();
    currentP = targetP;
    renderBookAt(isDesktopBook() ? currentP : mobileIdx);
  });

  // Expose helper for mid-turn inspection
  window.__setBookProgress = (p) => {
    targetP = p;
    currentP = p;
    renderBookAt(p);
  };

  renderBookAt(0);

  // 4. Interactive Risks Ledger + Audit Folio Sync (Instant switch)
  const riskTabs = Array.from(document.querySelectorAll('.risk-tab'));
  const riskPanels = Array.from(document.querySelectorAll('.risk-panel'));
  const auditRows = Array.from(document.querySelectorAll('.af-row'));
  const auditCounter = document.getElementById('auditCounter');

  function setRiskTab(idx) {
    riskTabs.forEach((t) => {
      const on = t.dataset.risk === idx;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    riskPanels.forEach((p) => {
      p.hidden = p.dataset.riskPanel !== idx;
    });
    auditRows.forEach((r) => {
      r.classList.toggle('is-active', r.dataset.riskSync === idx);
    });
    if (auditCounter) {
      auditCounter.textContent = `Проверка 0${Number(idx) + 1} из 04`;
    }
  }

  riskTabs.forEach((tab) => {
    tab.addEventListener('click', () => setRiskTab(tab.dataset.risk));
  });
  auditRows.forEach((row) => {
    row.addEventListener('click', () => setRiskTab(row.dataset.riskSync));
  });

  // 5. Interactive Industries Spread (Instant switch)
  const indTabs = Array.from(document.querySelectorAll('.ind-tab'));
  const indPanels = Array.from(document.querySelectorAll('.ind-spread-item'));
  indTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.ind;
      indTabs.forEach((t) => {
        const on = t.dataset.ind === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      indPanels.forEach((p) => {
        p.hidden = p.dataset.indPanel !== key;
      });
    });
  });

  // 6. Instant FAQ Switcher (0ms delay)
  const faqBtns = Array.from(document.querySelectorAll('.faq-q'));
  const faqPanels = Array.from(document.querySelectorAll('.faq-ans'));
  faqBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = btn.dataset.faq;
      faqBtns.forEach((b) => {
        const on = b.dataset.faq === idx;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      faqPanels.forEach((p) => {
        p.hidden = p.dataset.faqPanel !== idx;
      });
    });
  });
})();
