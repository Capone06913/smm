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
    if (coverSec) {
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
  }

  // 3. Realistic Scroll-Driven Paper Page-Turn Book Engine
  const runway = document.getElementById('book-stage') || document.getElementById('bookRunway') || document.querySelector('.book-runway');
  const bookShell = document.getElementById('bookShell');
  const boardL = document.getElementById('bookBoardL');
  const spineShadow = document.getElementById('bookSpineShadow');
  const bookRibbon = document.getElementById('bookRibbon');
  const pageLeftEl = document.getElementById('bookPageLeft');
  const pageRightEl = document.getElementById('bookPageRight');
  const turnLeaf = document.getElementById('turnLeaf');
  const leafFront = document.getElementById('leafFront');
  const leafBack = document.getElementById('leafBack');
  const castL = document.getElementById('castShadowL');
  const castR = document.getElementById('castShadowR');
  const mobBookStack = document.getElementById('mobBookStack');
  const chBtns = Array.from(document.querySelectorAll('.ch-btn'));
  const prevBtn = document.getElementById('bookPrev');
  const nextBtn = document.getElementById('bookNext');
  const counterEl = document.getElementById('spreadCounter');

  const spreadSources = Array.from(document.querySelectorAll('.spread-src')).map((el) => ({
    left: el.querySelector('.src-left').innerHTML,
    right: el.querySelector('.src-right').innerHTML,
    pages: el.dataset.pages || ''
  }));

  // Preload all spread images eagerly so no blank flashes happen during page turns
  ['brandbook-variant-3/versta-carriers.webp', 'brandbook-variant-3/ind-build.webp', 'brandbook-variant-3/hero-cover.webp'].forEach((src) => {
    const im = new Image();
    im.src = src;
  });

  const coverFrontHTML = `
    <div class="cover-leaf-inner">
      <div class="cover-leaf-top"><span>KLIQ · Паспорт бренда</span><span>Издание 2027</span></div>
      <h2 class="cover-leaf-title">Книга<br>бренда</h2>
      <div class="cover-leaf-photo">
        <img src="brandbook-variant-3/versta-carriers.webp" alt="Книга бренда" decoding="async">
      </div>
      <div class="cover-leaf-bottom">
        <div class="cover-leaf-swatches" aria-hidden="true"><i></i><i></i></div>
        <span class="cover-leaf-hint">Листайте дальше →</span>
      </div>
    </div>
    <div class="leaf-curl"></div>
  `;

  // Progress p ranges from 0 to maxP (= spreadSources.length, i.e. 4):
  // p = 0: closed front linen cover
  // p = 0..1: front cover lifts from right edge and opens to left -> reveals Spread 1 (02/03)
  // p = 1..2: Spread 1 -> Spread 2 (04/05)
  // p = 2..3: Spread 2 -> Spread 3 (06/07)
  // p = 3..4: Spread 3 -> Spread 4 (08/09)
  const maxSpreadIdx = spreadSources.length - 1; // 3
  const maxP = spreadSources.length; // 4
  const ACTIVE_SCROLL_PORTION = 0.88; // final 8% holds cleanly on Spread 4 before releasing to #risks

  let targetP = 0;
  let currentP = 0;
  let mobileIdx = 0;
  let desiredStep = null;
  let desiredTimer = null;
  let lastRenderKey = '';
  let rafId = null;

  function isDesktopBook() {
    return window.innerWidth > 1024;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function setActiveChapterUI(stepP) {
    if (!isDesktopBook()) {
      const clamped = Math.max(0, Math.min(maxSpreadIdx, stepP));
      chBtns.forEach((b, i) => {
        const on = i === clamped;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (prevBtn) prevBtn.disabled = clamped === 0;
      if (nextBtn) nextBtn.disabled = clamped === maxSpreadIdx;
      if (counterEl) {
        counterEl.textContent = `Разворот ${clamped + 1} из ${spreadSources.length} · стр. ${spreadSources[clamped].pages}`;
      }
      const activeBtn = chBtns[clamped];
      if (activeBtn && activeBtn.parentElement) {
        activeBtn.parentElement.scrollTo({
          left: Math.max(0, activeBtn.offsetLeft - 12),
          behavior: reduced ? 'auto' : 'smooth'
        });
      }
      return;
    }

    const step = Math.max(0, Math.min(maxP, Math.round(stepP)));
    const isCover = step === 0;
    const spreadIdx = Math.max(0, Math.min(maxSpreadIdx, step - 1));

    chBtns.forEach((b, i) => {
      const on = !isCover && i === spreadIdx;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (prevBtn) prevBtn.disabled = step === 0;
    if (nextBtn) nextBtn.disabled = step === maxP;
    if (counterEl) {
      counterEl.textContent = isCover
        ? 'Обложка · листайте вниз'
        : `Разворот ${spreadIdx + 1} из ${spreadSources.length} · стр. ${spreadSources[spreadIdx].pages}`;
    }
  }

  function setOpenBookChrome(openFrac) {
    const f = Math.max(0, Math.min(1, openFrac));
    if (bookShell) {
      const tx = -25 * (1 - f);
      bookShell.style.transform = Math.abs(tx) < 0.05 ? '' : `translateX(${tx.toFixed(2)}%)`;
    }
    const boardScale = f <= 0.5 ? 0 : Math.min(1, Math.max(0, -Math.cos(Math.PI * f)));
    const chromeOpacity = f <= 0.5 ? 0 : Math.min(1, (f - 0.5) / 0.3);
    if (boardL) {
      boardL.style.opacity = f <= 0.5 ? '0' : '1';
      boardL.style.transform = boardScale >= 0.999 ? '' : `scaleX(${boardScale.toFixed(4)})`;
    }
    if (spineShadow) spineShadow.style.opacity = chromeOpacity.toFixed(3);
    if (bookRibbon) bookRibbon.style.opacity = chromeOpacity.toFixed(3);
  }

  function renderBookAt(p) {
    if (!runway || !pageLeftEl || !pageRightEl || !turnLeaf) return;

    if (!isDesktopBook()) {
      setActiveChapterUI(mobileIdx);
      return;
    }

    const clamped = Math.max(0, Math.min(maxP, p));
    setActiveChapterUI(clamped);

    if (reduced) {
      const idx = Math.max(0, Math.min(maxSpreadIdx, Math.round(clamped) - 1));
      setOpenBookChrome(1);
      pageLeftEl.style.visibility = 'visible';
      pageLeftEl.style.opacity = '1';
      if (lastRenderKey !== 'red-' + idx) {
        pageLeftEl.innerHTML = spreadSources[idx].left;
        pageRightEl.innerHTML = spreadSources[idx].right;
        lastRenderKey = 'red-' + idx;
      }
      turnLeaf.classList.remove('is-turning');
      castL.style.opacity = '0';
      castR.style.opacity = '0';
      return;
    }

    // Phase 0..1: Closed cover opening into Spread 1 (02/03)
    if (clamped < 0.996) {
      const e = easeInOutCubic(clamped);
      const deg = -180 * e;
      const arc = Math.sin(Math.PI * e);
      const liftZ = arc * 20;
      const skewY = -arc * 1.1;

      setOpenBookChrome(e);
      pageLeftEl.style.visibility = 'hidden';
      pageLeftEl.style.opacity = '0';

      if (lastRenderKey !== 'cover-open') {
        pageLeftEl.innerHTML = '';
        pageRightEl.innerHTML = spreadSources[0].right;
        leafFront.classList.add('is-cover-face');
        leafFront.innerHTML = coverFrontHTML;
        leafBack.innerHTML = spreadSources[0].left + '<div class="leaf-curl"></div>';
        lastRenderKey = 'cover-open';
      }

      turnLeaf.classList.add('is-turning');
      turnLeaf.style.transform = `translateZ(${liftZ.toFixed(1)}px) rotateY(${deg.toFixed(2)}deg) skewY(${skewY.toFixed(2)}deg)`;

      // Strictly prevent any backface bleed-through near -90deg
      leafFront.style.visibility = deg > -90 ? 'visible' : 'hidden';
      leafBack.style.visibility = deg <= -90 ? 'visible' : 'hidden';

      const frontCurl = leafFront.querySelector('.leaf-curl');
      const backCurl = leafBack.querySelector('.leaf-curl');
      if (frontCurl) frontCurl.style.opacity = (0.08 + arc * 0.78).toFixed(3);
      if (backCurl) backCurl.style.opacity = (0.12 + arc * 0.82).toFixed(3);

      castR.style.opacity = (e < 0.5 ? Math.sin(Math.PI * e * 2) * 0.55 : Math.max(0, (1 - e) * 0.55)).toFixed(3);
      castL.style.opacity = '0';
      return;
    }

    // Fully open book: spreadP in [0, 3]
    setOpenBookChrome(1);
    pageLeftEl.style.visibility = 'visible';
    pageLeftEl.style.opacity = '1';
    leafFront.classList.remove('is-cover-face');

    const spreadP = Math.max(0, Math.min(maxSpreadIdx, clamped - 1));
    const base = Math.min(maxSpreadIdx - 1, Math.floor(spreadP));
    const rawT = spreadP - base;

    // At rest on an exact spread
    if (rawT < 0.004 || rawT > 0.996) {
      const restIdx = rawT > 0.996 ? base + 1 : base;
      const key = 'rest-' + restIdx;
      if (lastRenderKey !== key) {
        pageLeftEl.innerHTML = spreadSources[restIdx].left;
        pageRightEl.innerHTML = spreadSources[restIdx].right;
        lastRenderKey = key;
      }
      turnLeaf.classList.remove('is-turning');
      castL.style.opacity = '0';
      castR.style.opacity = '0';
      return;
    }

    // Mid-turn between spread [base] and spread [base + 1]
    const next = base + 1;
    const key = 'turn-' + base + '-' + next;
    if (lastRenderKey !== key) {
      pageLeftEl.innerHTML = spreadSources[base].left;
      pageRightEl.innerHTML = spreadSources[next].right;
      leafFront.innerHTML = spreadSources[base].right + '<div class="leaf-curl"></div>';
      leafBack.innerHTML = spreadSources[next].left + '<div class="leaf-curl"></div>';
      lastRenderKey = key;
    }

    const e = easeInOutCubic(rawT);
    const deg = -180 * e;
    const arc = Math.sin(Math.PI * e);
    const liftZ = arc * 20;
    const skewY = -arc * 1.1;

    turnLeaf.classList.add('is-turning');
    turnLeaf.style.transform = `translateZ(${liftZ.toFixed(1)}px) rotateY(${deg.toFixed(2)}deg) skewY(${skewY.toFixed(2)}deg)`;

    // Strictly prevent any backface bleed-through near -90deg
    leafFront.style.visibility = deg > -90 ? 'visible' : 'hidden';
    leafBack.style.visibility = deg <= -90 ? 'visible' : 'hidden';

    const frontCurl = leafFront.querySelector('.leaf-curl');
    const backCurl = leafBack.querySelector('.leaf-curl');
    if (frontCurl) frontCurl.style.opacity = (0.12 + arc * 0.85).toFixed(3);
    if (backCurl) backCurl.style.opacity = (0.12 + arc * 0.85).toFixed(3);

    // Realistic cast shadows on underlying left/right pages
    castR.style.opacity = (e < 0.65 ? arc * 0.72 : Math.max(0, (1 - e) * 0.4)).toFixed(3);
    castL.style.opacity = (e > 0.35 ? Math.sin(Math.min(1, (e - 0.35) / 0.65) * Math.PI) * 0.64 : 0).toFixed(3);
  }

  function getRunwayMetrics() {
    const hdrH = hdr ? hdr.offsetHeight : 74;
    const rect = runway.getBoundingClientRect();
    const runwayTop = rect.top + window.scrollY;
    const scrollable = Math.max(1, runway.offsetHeight - (window.innerHeight - hdrH));
    return { hdrH, rect, runwayTop, scrollable };
  }

  function computeTargetFromScroll() {
    if (!runway || !isDesktopBook()) return;
    const { hdrH, rect, scrollable } = getRunwayMetrics();
    const passed = hdrH - rect.top;
    const norm = Math.max(0, Math.min(1, passed / scrollable));
    const activeNorm = Math.min(1, norm / ACTIVE_SCROLL_PORTION);
    targetP = activeNorm * maxP;
  }

  function tick() {
    if (isDesktopBook() && !reduced) {
      const diff = targetP - currentP;
      if (Math.abs(diff) > 0.0008) {
        currentP += diff * 0.22;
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
    if (!isDesktopBook()) {
      updateMobileActiveFromScroll();
      return;
    }
    computeTargetFromScroll();
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function scrollToProgress(stepP) {
    if (!runway) return;
    const clamped = Math.max(0, Math.min(maxP, stepP));
    if (!isDesktopBook()) {
      const idx = Math.max(0, Math.min(maxSpreadIdx, clamped - 1));
      scrollToMobileSpread(idx);
      return;
    }
    desiredStep = clamped;
    clearTimeout(desiredTimer);
    desiredTimer = setTimeout(() => { desiredStep = null; }, 900);

    const { hdrH, runwayTop, scrollable } = getRunwayMetrics();
    const norm = (clamped / maxP) * ACTIVE_SCROLL_PORTION;
    const targetY = runwayTop - hdrH + norm * scrollable;
    window.scrollTo({ top: targetY, behavior: reduced ? 'auto' : 'smooth' });
  }

  // Mobile natural scroll stack: build all 4 spreads once
  let mobCards = [];
  function buildMobileStack() {
    if (!mobBookStack || mobCards.length > 0) return;
    mobBookStack.innerHTML = spreadSources.map((s, i) => `
      <article class="mob-spread-card is-inview" data-mob-spread="${i}" id="mobSpread${i}">
        <div class="mob-spread-inner">
          <div class="bpage bpage-left">${s.left}</div>
          <div class="bpage bpage-right">${s.right}</div>
        </div>
      </article>
    `).join('');
    mobCards = Array.from(mobBookStack.querySelectorAll('.mob-spread-card'));
  }

  function scrollToMobileSpread(idx) {
    buildMobileStack();
    const clamped = Math.max(0, Math.min(maxSpreadIdx, idx));
    mobileIdx = clamped;
    setActiveChapterUI(clamped);
    const card = mobCards[clamped];
    if (card) {
      card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function updateMobileActiveFromScroll() {
    if (!mobCards.length) return;
    const anchorY = (hdr ? hdr.offsetHeight : 66) + 150;
    let bestIdx = mobileIdx;
    let bestDist = Infinity;
    mobCards.forEach((card, i) => {
      const r = card.getBoundingClientRect();
      const dist = Math.abs(r.top - anchorY);
      if (r.top <= anchorY + 180 && r.bottom >= anchorY - 40 && dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
      // Subtle paper-turn lift as each spread enters viewport
      if (!reduced) {
        const entering = r.top > window.innerHeight * 0.78;
        card.classList.toggle('is-entering', entering);
        card.classList.toggle('is-inview', !entering);
      }
    });
    if (bestIdx !== mobileIdx) {
      mobileIdx = bestIdx;
      setActiveChapterUI(mobileIdx);
    }
  }

  // User wheel or touch cancels any button-queued desiredStep immediately
  const clearDesired = () => { desiredStep = null; };
  window.addEventListener('wheel', clearDesired, { passive: true });
  window.addEventListener('touchstart', clearDesired, { passive: true });

  // Chapter buttons (01 -> p=1, 02 -> p=2, 03 -> p=3, 04 -> p=4)
  chBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      if (!isDesktopBook()) {
        scrollToMobileSpread(i);
      } else {
        scrollToProgress(i + 1);
      }
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (!isDesktopBook()) {
        scrollToMobileSpread(mobileIdx - 1);
      } else {
        const cur = desiredStep !== null ? desiredStep : Math.round(targetP);
        scrollToProgress(cur - 1);
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (!isDesktopBook()) {
        scrollToMobileSpread(mobileIdx + 1);
      } else {
        const cur = desiredStep !== null ? desiredStep : Math.round(targetP);
        scrollToProgress(cur + 1);
      }
    });
  }

  // Clicking "Листайте, чтобы открыть книгу" opens the book cleanly to Spread 1
  document.querySelectorAll('a[href="#book-stage"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      if (!isDesktopBook()) {
        scrollToMobileSpread(0);
      } else {
        scrollToProgress(1);
      }
    });
  });

  window.addEventListener('scroll', onScrollBook, { passive: true });
  window.addEventListener('resize', () => {
    lastRenderKey = '';
    if (!isDesktopBook()) {
      buildMobileStack();
      updateMobileActiveFromScroll();
      setActiveChapterUI(mobileIdx);
    } else {
      computeTargetFromScroll();
      currentP = targetP;
      renderBookAt(currentP);
    }
  });

  // Initialize
  buildMobileStack();
  if (isDesktopBook()) {
    computeTargetFromScroll();
    currentP = targetP;
    renderBookAt(currentP);
  } else {
    updateMobileActiveFromScroll();
    setActiveChapterUI(mobileIdx);
  }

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
