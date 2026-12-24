/* KLIQ | КЛИК — Интерактивность, живые сцены и видео-контроль */
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Sticky header elevation
  const hdr = document.querySelector('.hdr');
  const onScroll = () => {
    if (!hdr) return;
    hdr.classList.toggle('scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 2. Mobile drawer
  const burger = document.getElementById('burgerBtn');
  const drawer = document.getElementById('mobDrawer');
  if (burger && drawer) {
    burger.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        drawer.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Scroll reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  // 4. Problems toggle: "Как сейчас" -> "Как с KLIQ"
  const probData = {
    pain: [
      { label: 'Соцсети', title: 'Охваты есть, а заявок нет', desc: 'Посты выходят от случая к случаю, люди смотрят ленту и уходят к тем, у кого понятнее предложение.' },
      { label: 'Поиск', title: 'Сайт теряется ниже конкурентов', desc: 'Клиенты ищут услугу в Яндексе и звонят первым строкам выдачи, пока ваш сайт остаётся на второй странице.' },
      { label: 'Репутация и PR', title: 'О бренде знают только постоянные клиенты', desc: 'Отзывы в Картах висят без ответа, в СМИ тишина, а новым клиентам сложно сразу доверять.' },
      { label: 'Контроль', title: 'Непонятно, за что уходит бюджет', desc: 'Подрядчики присылают разрозненные таблицы без ясной связи с обращениями и планом на следующую неделю.' }
    ],
    solve: [
      { label: 'Соцсети', title: 'Живые публикации, которые ведут к диалогу', desc: 'Регулярный контент в ВК, Дзене и Telegram: растут вовлечение, сохранения, репосты и входящие вопросы.' },
      { label: 'Поиск', title: 'Сайт поднимается выше конкурентов в Яндексе', desc: 'Прорабатываем страницы под реальные запросы вашей аудитории, чтобы клиенты находили именно вас.' },
      { label: 'Репутация и PR', title: 'Сильный образ в Картах и публикациях СМИ', desc: 'Упаковываем карточки, отвечаем на отзывы и выводим бренд в экспертные материалы для роста доверия.' },
      { label: 'Контроль', title: 'Один ответственный и отчёт раз в неделю', desc: 'Все семь каналов в единой системе: вы видите, что сделано за неделю и какой шаг идёт следующим.' }
    ]
  };
  const probGrid = document.getElementById('probGrid');
  const probBtns = document.querySelectorAll('.prob-toggle button');
  const renderProblems = (mode) => {
    if (!probGrid) return;
    const isSolved = mode === 'solve';
    probGrid.innerHTML = probData[mode].map(item => `
      <article class="prob-card ${isSolved ? 'solved' : ''}">
        <div class="prob-label">${item.label}</div>
        <h3 class="prob-title">${item.title}</h3>
        <p class="prob-desc">${item.desc}</p>
      </article>
    `).join('');
  };
  probBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      probBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProblems(btn.dataset.mode);
    });
  });

  // 5. Interactive 7-channel viewer (Primero-style 40/60)
  const channels = [
    {
      id: 'search',
      title: 'Яндекс Поиск — обгоняем конкурентов в выдаче',
      desc: 'Дорабатываем структуру, тексты и полезные страницы сайта, чтобы он поднимался выше конкурентов по целевым запросам.',
      video: './assets/video/ch-search.mp4',
      poster: './assets/posters/ch-search.webp',
      type: 'video'
    },
    {
      id: 'social',
      title: 'Соцсети вживую — ВК, Дзен и Telegram',
      desc: 'Регулярные посты, визуал и вовлечение: растим лайки, репосты, сохранения и живые обращения из лент.',
      video: './assets/video/ch-social.mp4',
      poster: './assets/posters/ch-social.webp',
      type: 'video'
    },
    {
      id: 'pr',
      title: 'PR и узнаваемость бренда в СМИ',
      desc: 'Готовим экспертные комментарии и публикации для профильных изданий — растёт известность и доверие к компании.',
      video: './assets/video/ch-pr.mp4',
      poster: './assets/posters/ch-pr.webp',
      type: 'video'
    },
    {
      id: 'maps',
      title: 'Яндекс Карты — сильная точка рядом с клиентом',
      desc: 'Оформляем витрину, услуги, фото и ответы на отзывы, чтобы клиенты выбирали вас и строили маршрут.',
      video: './assets/video/ch-maps.mp4',
      poster: './assets/posters/ch-maps.webp',
      type: 'video'
    },
    {
      id: 'avito',
      title: 'Авито под ключ — поток горячих обращений',
      desc: 'Упаковываем профиль и карточки предложений так, чтобы объявления выделялись и приводили целевые диалоги.',
      video: './assets/video/ch-avito.mp4',
      poster: './assets/posters/ch-avito.webp',
      type: 'video'
    },
    {
      id: 'site',
      title: 'Сайт под ключ — доверие с первого экрана',
      desc: 'Создаём прототип, мягкий современный дизайн и чистые тексты без воды, заточенные на заявку.',
      video: './assets/video/ch-site-brand.mp4',
      poster: './assets/posters/ch-site-brand.webp',
      type: 'video'
    },
    {
      id: 'brand',
      title: 'Брендбук — целостный и узнаваемый стиль',
      desc: 'Подбираем благородную палитру, типографику, логотип и правила носителей, чтобы бизнес выглядел дорого везде.',
      type: 'brand'
    }
  ];

  const mainVideo = document.getElementById('chMainVideo');
  const brandStage = document.getElementById('brandStage');
  const viewerTitle = document.getElementById('chViewerTitle');
  const viewerDesc = document.getElementById('chViewerDesc');
  const tabs = document.querySelectorAll('.ch-tab');

  const selectChannel = (idx) => {
    const ch = channels[idx];
    if (!ch) return;
    tabs.forEach((t, i) => t.classList.toggle('active', i === idx));
    if (viewerTitle) viewerTitle.textContent = ch.title;
    if (viewerDesc) viewerDesc.textContent = ch.desc;
    if (ch.type === 'brand') {
      if (mainVideo) { mainVideo.pause(); mainVideo.style.display = 'none'; }
      if (brandStage) brandStage.classList.add('visible');
    } else {
      if (brandStage) brandStage.classList.remove('visible');
      if (mainVideo) {
        mainVideo.style.display = 'block';
        if (!mainVideo.src.endsWith(ch.video.replace('./', ''))) {
          mainVideo.poster = ch.poster;
          mainVideo.src = ch.video;
          mainVideo.load();
        }
        mainVideo.play().catch(() => {});
      }
    }
  };
  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectChannel(idx));
  });

  // Brandbook palette switcher inside tab 7
  const palettes = [
    { bg: '#FAF8F5', accent: '#4338CA', ink: '#16256B', name: 'Фарфор и индиго', sub: 'Чистота, эстетика и доверие для студий и брендов' },
    { bg: '#F4F6F3', accent: '#5E8B7E', ink: '#1E342F', name: 'Шалфей и шёлк', sub: 'Спокойная натуральная палитра для клиник и салонов' },
    { bg: '#FBF7F2', accent: '#B47B44', ink: '#2F241D', name: 'Тёплый кашемир', sub: 'Уютная премиальность для кафе, отелей и услуг' }
  ];
  const swBtns = document.querySelectorAll('.swatch-btn');
  const brandCard = document.getElementById('brandPreviewCard');
  const brandCardTitle = document.getElementById('brandCardTitle');
  const brandCardSub = document.getElementById('brandCardSub');
  const brandCardTag = document.getElementById('brandCardTag');
  swBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      swBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const p = palettes[idx];
      if (brandCard) {
        brandCard.style.background = p.bg;
        brandCard.style.borderColor = p.accent + '33';
      }
      if (brandCardTitle) { brandCardTitle.textContent = p.name; brandCardTitle.style.color = p.ink; }
      if (brandCardSub) brandCardSub.textContent = p.sub;
      if (brandCardTag) { brandCardTag.style.background = p.accent; }
    });
  });

  // 6. Live micro-animations inside the 3 pricing cards
  if (!reducedMotion) {
    // Card 1: live social counters + search rank pulse
    const likeEl = document.getElementById('liveLikes');
    const repEl = document.getElementById('liveReposts');
    const rankEl = document.getElementById('liveRank');
    let likes = 148, reposts = 34, step = 0;
    setInterval(() => {
      step = (step + 1) % 3;
      likes += 2;
      if (step === 0) reposts += 1;
      if (likeEl) likeEl.textContent = '+' + likes;
      if (repEl) repEl.textContent = String(reposts);
      if (rankEl) rankEl.textContent = step === 2 ? '#1 ↑' : (step === 1 ? '#2 ↑' : '#3 ↑');
    }, 2200);

    // Card 2: live brandbook palette cycle inside "Упаковать бизнес"
    const packMock = document.getElementById('packHeroMock');
    const packMoods = ['#F3EFEA', '#EEF0FF', '#F2F6F4'];
    let mIdx = 0;
    setInterval(() => {
      mIdx = (mIdx + 1) % packMoods.length;
      if (packMock) packMock.style.background = packMoods[mIdx];
    }, 2600);

    // Card 3: live 7-channel hub highlight inside "Маркетинг под ключ"
    const hubNodes = document.querySelectorAll('.hub-node');
    let hIdx = 0;
    setInterval(() => {
      hubNodes.forEach((n, i) => n.classList.toggle('lit', i === hIdx));
      hIdx = (hIdx + 1) % hubNodes.length;
    }, 1100);
  }

  // 7. FAQ accordion
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });

  // 8. Ensure all visible videos play smoothly
  const videos = document.querySelectorAll('video');
  videos.forEach(v => {
    v.muted = true;
    v.play().catch(() => {});
  });
  if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        const v = e.target;
        if (e.isIntersecting) v.play().catch(() => {});
      });
    }, { threshold: 0.1 });
    videos.forEach(v => vio.observe(v));
  }
})();
