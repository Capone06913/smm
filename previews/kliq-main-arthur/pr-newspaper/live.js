(() => {
  'use strict';

  // 1. Scroll progress bar
  const prog = document.getElementById('hdrProg');
  function updateProg() {
    if (!prog) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
    prog.style.width = pct.toFixed(2) + '%';
  }
  window.addEventListener('scroll', updateProg, { passive: true });
  updateProg();

  // 2. Mega-menu (exact socseti behavior)
  const ddBtn = document.getElementById('ddBtn');
  const mobTog = document.getElementById('mobTog');
  const menu = document.getElementById('services-menu');
  const hdr = document.getElementById('hdr');

  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('open', open);
    if (ddBtn) ddBtn.setAttribute('aria-expanded', String(open));
    if (mobTog) mobTog.setAttribute('aria-expanded', String(open));
  }
  if (ddBtn) ddBtn.addEventListener('click', (e) => { e.stopPropagation(); setMenu(!menu.classList.contains('open')); });
  if (mobTog) mobTog.addEventListener('click', (e) => { e.stopPropagation(); setMenu(!menu.classList.contains('open')); });
  document.addEventListener('click', (e) => {
    if (menu && menu.classList.contains('open') && hdr && !hdr.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // 3. Smooth scroll reveal
  const revEls = Array.from(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    revEls.forEach((el) => io.observe(el));
    // Immediately reveal hero
    document.querySelectorAll('#hero [data-reveal]').forEach((el) => el.classList.add('is-in'));
  } else {
    revEls.forEach((el) => el.classList.add('is-in'));
  }

  // 4. Screen 3: Unified Media Cycle Timeline + Niche examples
  const NICHES = {
    prod: {
      note: '<div class="nb-page-l">Открыли<br>второй цех,<br>ускорили<br>доставку</div><div class="nb-page-r">в 2 раза, клиенты<br>перестали уходить.<br>Писать красиво<br>некогда.</div>',
      bad: 'Лучший сервис и высокое качество',
      good: 'Запуск цеха и доставка в 2 раза быстрее',
      title: 'Как ускорить доставку в два раза и удержать клиентов без скидок'
    },
    clinic: {
      note: '<div class="nb-page-l">Запустили<br>приём без<br>очередей,<br>ожидание</div><div class="nb-page-r">до 10 минут.<br>Пациенты сами<br>рекомендуют нас<br>знакомым и коллегам.</div>',
      bad: 'Самая современная клиника города',
      good: 'Приём по записи и ожидание до 10 минут',
      title: 'Как частная клиника убрала очереди и подняла повторные визиты'
    },
    build: {
      note: '<div class="nb-page-l">Сдали 14<br>объектов<br>в срок,<br>смета</div><div class="nb-page-r">фиксируется до<br>старта работ.<br>Заказчики устали<br>от срывов и правок.</div>',
      bad: 'Надёжный подрядчик с гарантией',
      good: '14 объектов в срок и твёрдая смета до старта',
      title: 'Как строительная компания сдаёт объекты в срок без пересмотра сметы'
    }
  };

  const timeline = document.getElementById('cycleTimeline');
  const ctFill = document.getElementById('ctFill');
  const cycleRange = document.getElementById('cycleRange');
  const ctSteps = Array.from(document.querySelectorAll('.ct-step'));
  const cyPanels = Array.from(document.querySelectorAll('.cy-panel'));
  const nichePills = Array.from(document.querySelectorAll('.niche-pill'));

  function setCycleStep(idx) {
    const i = Math.max(0, Math.min(2, Number(idx) || 0));
    if (timeline) timeline.setAttribute('data-step', String(i));
    if (cycleRange) cycleRange.value = String(i);
    if (ctFill) ctFill.style.width = (i * 50) + '%';
    ctSteps.forEach((btn, k) => {
      const on = k === i;
      btn.classList.toggle('is-active', on);
      btn.classList.toggle('is-done', k < i);
      btn.setAttribute('aria-selected', String(on));
    });
    cyPanels.forEach((p, k) => {
      p.classList.toggle('is-focus', k === i);
    });
  }

  ctSteps.forEach((btn, k) => btn.addEventListener('click', () => setCycleStep(k)));
  cyPanels.forEach((p, k) => p.addEventListener('click', () => setCycleStep(k)));
  if (cycleRange) cycleRange.addEventListener('input', () => setCycleStep(cycleRange.value));
  setCycleStep(1);

  const cyNote = document.getElementById('cyNote');
  const cyBad = document.getElementById('cyBad');
  const cyGood = document.getElementById('cyGood');
  const cyTitle = document.getElementById('cyTitle');

  function setNiche(key) {
    const data = NICHES[key] || NICHES.prod;
    nichePills.forEach((p) => {
      const on = p.dataset.niche === key;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-pressed', String(on));
    });
    if (cyNote) cyNote.innerHTML = data.note;
    if (cyBad) cyBad.textContent = data.bad;
    if (cyGood) cyGood.textContent = data.good;
    if (cyTitle) cyTitle.textContent = data.title;
  }
  nichePills.forEach((p) => p.addEventListener('click', () => setNiche(p.dataset.niche)));

  // 5. Screen 6: Single clean Tariff switcher
  const pacePills = Array.from(document.querySelectorAll('.pace-pill'));
  const tStacks = Array.from(document.querySelectorAll('.t-stack'));

  function setTariff(idx) {
    const i = Math.max(0, Math.min(2, Number(idx) || 0));
    pacePills.forEach((p, k) => {
      const on = k === i;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-selected', String(on));
    });
    tStacks.forEach((s, k) => {
      s.classList.toggle('is-selected', k === i);
    });
  }
  pacePills.forEach((p, k) => p.addEventListener('click', () => setTariff(k)));
  tStacks.forEach((s, k) => {
    s.addEventListener('click', () => setTariff(k));
    s.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setTariff(k); }
    });
  });
  setTariff(1);

  // 6. Screen 8: Instant FAQ Accordions with bold +/- toggles
  const faqBtns = Array.from(document.querySelectorAll('.faq-btn'));
  faqBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const exp = btn.getAttribute('aria-expanded') === 'true';
      const target = document.getElementById(btn.getAttribute('aria-controls') || '');
      const card = btn.closest('.clip-card');
      const pm = btn.querySelector('.faq-pm');
      btn.setAttribute('aria-expanded', String(!exp));
      if (card) card.classList.toggle('is-open', !exp);
      if (target) target.hidden = exp;
      if (pm) pm.textContent = exp ? '+' : '−';
    });
  });

  // 7. Expressive pointer-tracking liquid fill on messenger buttons
  document.querySelectorAll('.msg-btn').forEach((btn) => {
    btn.classList.add('kh-has-fill');
    btn.setAttribute('data-kh', '');
    const fill = document.createElement('span');
    fill.className = 'kh-fill';
    fill.innerHTML = '<i></i>';
    btn.prepend(fill);
    btn.addEventListener('pointerenter', (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--kh-x', (e.clientX - r.left) + 'px');
      btn.style.setProperty('--kh-y', (e.clientY - r.top) + 'px');
      btn.classList.add('kh-on');
    });
    btn.addEventListener('pointerleave', () => btn.classList.remove('kh-on'));
  });
})();
