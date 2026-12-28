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

  // 2. Mega-menu
  const ddBtn = document.getElementById('ddBtn');
  const mobTog = document.getElementById('mobTog');
  const menu = document.getElementById('services-menu');
  const hdr = document.getElementById('hdr');

  function setMenu(open) {
    if (!menu) return;
    if (hdr) hdr.classList.toggle('open', open);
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
    document.querySelectorAll('#hero [data-reveal]').forEach((el) => el.classList.add('is-in'));
  } else {
    revEls.forEach((el) => el.classList.add('is-in'));
  }

  // 4. Screen 3: Unified Media Cycle Timeline (3 niches x 3 steps = 9 distinct editorial states)
  const CYCLE_DATA = {
    prod: {
      exLabel: 'пример · производство',
      img: 'pr-newspaper/img/hero-man-1.webp',
      picCap: 'Руководитель производства',
      rubric: 'ОПЫТ ПРОИЗВОДСТВА',
      paperName: 'ДЕЛОВОЙ ВЕСТНИК',
      steps: [
        {
          // Prod · Step 1
          noteL: [
            { cls: 'nb-date', text: 'Производство · 14 мая' },
            { cls: 'nb-ln', text: 'Открыли второй цех на 1 400 м².' },
            { cls: 'nb-ln nb-mark', text: 'Отгрузка по РФ: было 6 дней, стало 3!' },
            { cls: 'nb-ln', text: 'Оптовики раньше уходили из-за задержек.' },
            { cls: 'nb-ln', text: 'Теперь держим буферный запас ходовых позиций.' }
          ],
          noteR: [
            { cls: 'nb-date', text: 'Цифры для редактора:' },
            { cls: 'nb-ln', text: 'Повторные заказы: +38% за квартал.' },
            { cls: 'nb-ln nb-circle', text: 'Скидку больше не просят, платят за срок' },
            { cls: 'nb-ln', text: 'Писать статью самому некогда, вот факты.' },
            { cls: 'nb-ln nb-sub', text: '→ отправил в чат за 10 минут' }
          ],
          sketch: 'arrow',
          v0: {
            topic: 'Как завод ускорил доставку вдвое и перестал терять оптовиков на скидках',
            angle: 'Деловые издания охотно берут практические разборы с реальными сроками и экономикой склада, без рекламных лозунгов.',
            plan: [
              'Проблема рынка: почему оптовые заказчики уходят при срыве отгрузки на 2-3 дня.',
              'Решение в цехе: перестройка смен, буферный запас и сокращение цикла с 6 до 3 дней.',
              'Итог в цифрах: рост повторных заказов на 38% без снижения отпускной цены.',
              'Чек-лист для читателя: три признака поставщика, которому можно доверять сроки.'
            ],
            media: 'Деловые и промышленные издания',
            timing: 'Черновик за 48 часов',
            format: 'Разбор опыта + цитата руководителя',
            role: '10 минут на факты в чате',
            footer: 'От владельца больше ничего не требуется: редактор уже собирает первую полосу.'
          },
          paperMeta: 'МАКЕТ ПОЛОСЫ · НАБРОСОК СТАТЬИ · ПРИМЕР',
          title: 'Завод сократил доставку с шести до трёх дней без ночных смен',
          subhead: 'Как перестройка упаковки и буферный склад помогли удержать оптовых заказчиков',
          quote: '«Когда партия приезжает точно в срок, заказчик перестаёт торговаться за каждый процент»',
          body1: 'В начале года предприятие столкнулось с типичной проблемой: объём заявок рос, но отгрузка растянулась до шести дней. Крупные оптовики начали искать запасных поставщиков.',
          body2: 'Руководство пересмотрело логику движения деталей: на площади 1 400 м² открыли зону предсборки и отдельную смену упаковки для ходовых позиций.',
          body3: 'Уже через месяц средний срок поставки по России снизился вдвое, а срочные рекламации почти исчезли. Редакция уточняет финальные цифры квартала.',
          factTitle: 'ЧЕРНОВЫЕ ЦИФРЫ',
          factText: 'Площадь нового цеха: 1 400 м². Срок отгрузки по РФ: 3 дня вместо 6.',
          paperFoot: 'Этап 1 · Набросок будущей статьи по коротким фактам владельца'
        },
        {
          // Prod · Step 2
          noteL: [
            { cls: 'nb-date', text: 'Уточнение редактору' },
            { cls: 'nb-ln', text: 'Второй цех запустили в марте, 1 400 м².' },
            { cls: 'nb-ln', text: 'Убрали две лишние перевалки на складе.' },
            { cls: 'nb-ln nb-mark', text: 'Средний чек вырос на 14% без демпинга' },
            { cls: 'nb-ln', text: 'Слова про «лучшее качество» снимаем.' }
          ],
          noteR: [
            { cls: 'nb-date', text: 'Проверил цифры:' },
            { cls: 'nb-ln', text: '1. Срок по накладным: 3 дня ровно.' },
            { cls: 'nb-ln', text: '2. Повторные закупки: +38% за квартал.' },
            { cls: 'nb-ln', text: '3. Названия заказчиков не раскрываем.' },
            { cls: 'nb-ln nb-sub', text: '→ всё верно, ждём чистый макет' }
          ],
          sketch: 'check',
          v1: {
            bad: 'Лучший сервис и самое высокое качество отгрузки на рынке',
            badNote: '→ убираем рекламный штамп и превосходную оценку (риск по 38-ФЗ)',
            good: 'Запуск цеха 1 400 м² и отгрузка по России за 3 дня вместо 6',
            goodNote: '→ оставляем проверяемые факты и цифры по накладным',
            checks: [
              { k: '38-ФЗ о рекламе', v: 'Нет призывов купить и недоказанных оценок вроде «номер один».' },
              { k: '152-ФЗ о данных', v: 'Убрали фамилии менеджеров и реквизиты сторонних контрагентов.' },
              { k: 'Сверка фактов', v: 'Цифры по срокам, площади и повторным заказам подтверждены.' }
            ],
            law: 'Текст вычитан редактором и защищён от претензий. Готов к вашему согласованию.'
          },
          paperMeta: 'ВЫЧИТАННАЯ ПОЛОСА · ПРАВКА РЕДАКТОРА · ПРИМЕР',
          title: 'Как ускорить доставку вдвое и удержать оптовых клиентов без скидок',
          subhead: 'Опыт производственной компании: от очередей на складе к предсказуемой отгрузке за 3 дня',
          quote: '«Мы убрали две лишние перевалки на складе и сократили цикл отгрузки ровно вдвое»',
          body1: 'Раньше каждая партия проходила три участка, и машины простаивали на погрузке. В марте запустили второй цех на 1 400 м² с прямым маршрутом до пандуса.',
          body2: 'По двенадцати ходовым позициям создали буферный запас. Типовые заказы уходят в день оплаты, а сложные партии укладываются в три рабочих дня.',
          body3: 'Повторные закупки дилеров выросли на 38%, а средний чек прибавил 14%: клиенты выбирают точные сроки поставки вместо скидок.',
          factTitle: 'ГЛАВНОЕ В ЦИФРАХ',
          factText: '+38% к повторным заказам · +14% к среднему чеку · 0 рекламных штампов.',
          paperFoot: 'Этап 2 · Вычитанная полоса с проверенными фактами готова к согласованию'
        },
        {
          // Prod · Step 3
          noteL: [
            { cls: 'nb-date', text: 'Согласовано · 20 мая' },
            { cls: 'nb-ln nb-circle', text: 'Текст прочитал целиком, всё точно!' },
            { cls: 'nb-ln', text: 'Заголовок сильный, цифры сходятся.' },
            { cls: 'nb-ln', text: 'Подпись под фото: руководитель завода.' },
            { cls: 'nb-ln nb-mark', text: 'Даю добро на отправку в редакцию' }
          ],
          noteR: [
            { cls: 'nb-date', text: 'Куда используем статью:' },
            { cls: 'nb-ln', text: '1. Поставим в блок «О нас пишут» на сайт.' },
            { cls: 'nb-ln', text: '2. Менеджеры прикрепят к расчёту цены.' },
            { cls: 'nb-ln', text: '3. Сделаем посты для соцсетей компании.' },
            { cls: 'nb-ln nb-sub', text: '→ запускаем следующую тему!' }
          ],
          sketch: 'star',
          v2: {
            status: 'СОГЛАСОВАНО ВЛАДЕЛЬЦЕМ В ЧАТЕ',
            title: 'Как ускорить доставку вдвое и удержать оптовых клиентов без скидок',
            summary: 'Финальный текст подтверждён владельцем за 5 минут в чате и отправлен редактору без правок со стороны юриста.',
            rows: [
              { k: 'Формат выпуска', v: 'Развёрнутый разбор практики руководителя в деловой рубрике.' },
              { k: 'Правка владельца', v: 'Уточнили должность в подписи и подтвердили итоги квартала.' },
              { k: 'Защита по закону', v: 'Проверено по 38-ФЗ и 152-ФЗ: чистые факты без рекламных рисков.' },
              { k: 'Виды изданий', v: 'Федеральные деловые СМИ, отраслевые журналы и порталы.' },
              { k: 'Для продаж и сайта', v: 'Ссылка в отчёте, блок «О нас пишут» и готовые посты.' }
            ],
            note: 'Материал вышел как редакционная статья без пометки «Реклама» и индексируется в Яндексе.'
          },
          paperMeta: 'ВЫШЕДШИЙ НОМЕР · 2026 · ПРИМЕР ПУБЛИКАЦИИ',
          title: 'Как ускорить доставку вдвое и удержать оптовых клиентов без скидок',
          subhead: 'Производственная компания перестроила склад на 1 400 м² и увеличила повторные заказы на 38%',
          quote: '«Когда оптовый партнёр уверен в дате отгрузки, переговоры идут о качестве, а не о скидке»',
          body1: 'Рынок поставок не прощает задержек. Запустив второй цех на 1 400 м² и убрав лишние перевалки, завод сократил доставку по России с шести до трёх дней.',
          body2: 'Поток разделили: двенадцать базовых позиций всегда готовы к отгрузке, а сложные партии идут по отдельному графику без авралов.',
          body3: 'За квартал повторные закупки выросли на 38%, а средний чек прибавил 14%. Стабильная логистика стала главным аргументом на переговорах с сетями.',
          factTitle: 'ИТОГ ДЛЯ КОМПАНИИ',
          factText: 'Статья в деловом СМИ · вечный след в поиске Яндекса · аргумент для отдела продаж.',
          paperFoot: 'Этап 3 · Опубликованная статья без пометки «Реклама» работает на доверие годами'
        }
      ]
    },
    clinic: {
      exLabel: 'пример · клиника',
      img: 'pr-newspaper/img/hero-woman-2.webp',
      picCap: 'Главный врач клиники',
      rubric: 'МЕДИЦИНА И СЕРВИС',
      paperName: 'МЕДИЦИНСКИЙ ВЕСТНИК',
      steps: [
        {
          // Clinic · Step 1
          noteL: [
            { cls: 'nb-date', text: 'Клиника · 18 мая' },
            { cls: 'nb-ln', text: 'Ввели понятный маршрут пациента после приёма.' },
            { cls: 'nb-ln nb-mark', text: 'Неявки на повторный визит упали на 31%!' },
            { cls: 'nb-ln', text: 'Люди раньше терялись в назначениях дома.' },
            { cls: 'nb-ln', text: 'Теперь врач объясняет план за 3 минуты ясно.' }
          ],
          noteR: [
            { cls: 'nb-date', text: 'Что ещё добавить:' },
            { cls: 'nb-ln', text: '8 из 10 пациентов приходят по рекомендации.' },
            { cls: 'nb-ln nb-circle', text: 'Без навязывания лишних процедур' },
            { cls: 'nb-ln', text: 'Пациентам важно спокойствие и доверие.' },
            { cls: 'nb-ln nb-sub', text: '→ надиктовала в чат за 8 минут' }
          ],
          sketch: 'arrow',
          v0: {
            topic: 'Почему пациенты возвращаются к своему врачу: опыт клиники без навязчивых продаж',
            angle: 'Медицинские и городские СМИ ценят понятные советы врача о том, как устроен бережный приём и почему важна прозрачность плана лечения.',
            plan: [
              'Боль пациента: почему люди боятся платных клиник и откладывают повторный визит.',
              'Как устроен маршрут: письменная памятка после приёма и спокойное напоминание.',
              'Результат: снижение неявок на 31% и рост обращений по рекомендациям.',
              'Памятка пациенту: какие вопросы стоит задать врачу перед началом курса.'
            ],
            media: 'Городские медиа, журналы о здоровье',
            timing: 'Черновик за 48 часов',
            format: 'Интервью врача + памятка пациенту',
            role: '8 минут голосовым в чате',
            footer: 'Редактор бережно переводит голосовые заметки главврача в живое интервью.'
          },
          paperMeta: 'МАКЕТ ПОЛОСЫ · НАБРОСОК ИНТЕРВЬЮ · ПРИМЕР',
          title: 'Понятный план после приёма: как клиника сократила неявки на треть',
          subhead: 'Главный врач о том, почему пациентам важнее ясность, чем скидки на первый визит',
          quote: '«Когда человек понимает каждый шаг лечения, тревога уходит ещё в кабинете врача»',
          body1: 'Клиники тратят бюджет на первичную запись, но теряют людей после первого визита: выходя из кабинета, человек забывает часть устных советов.',
          body2: 'Врач завершает приём короткой памяткой простым языком: что делать на неделе, когда прийти на контроль и на что обратить внимание.',
          body3: 'За два месяца пропуски повторных визитов упали на 31%. Пациенты доходят до конца курса и рекомендуют врача близким.',
          factTitle: 'ЧЕРНОВЫЕ ЦИФРЫ',
          factText: 'Неявки на контроль: минус 31%. Доля записей по рекомендациям: 8 из 10.',
          paperFoot: 'Этап 1 · Набросок интервью по коротким ответам главного врача'
        },
        {
          // Clinic · Step 2
          noteL: [
            { cls: 'nb-date', text: 'Правки для редакции' },
            { cls: 'nb-ln', text: 'Убрали слова про «гарантию излечения».' },
            { cls: 'nb-ln', text: 'Оставили фокус на сервисе и диагностике.' },
            { cls: 'nb-ln nb-mark', text: 'Повторные визиты выросли на 31% за 2 мес.' },
            { cls: 'nb-ln', text: 'Истории пациентов полностью обезличены.' }
          ],
          noteR: [
            { cls: 'nb-date', text: 'Проверено главврачом:' },
            { cls: 'nb-ln', text: '1. Тон спокойный, уважительный к читателю.' },
            { cls: 'nb-ln', text: '2. Никаких обещаний медицинского чуда.' },
            { cls: 'nb-ln', text: '3. Есть оговорка о консультации врача.' },
            { cls: 'nb-ln nb-sub', text: '→ медицинский юрист одобрил' }
          ],
          sketch: 'check',
          v1: {
            bad: 'Лучшие врачи города с гарантией быстрого результата за один визит',
            badNote: '→ снимаем обещания эффекта и превосходную степень (строгий 38-ФЗ)',
            good: 'Письменный план наблюдения снизил пропуски повторных визитов на 31%',
            goodNote: '→ оставляем проверенный управленческий факт без нарушений закона',
            checks: [
              { k: '38-ФЗ в медицине', v: 'Нет гарантий излечения, навязывания услуг и запрещённых сравнений.' },
              { k: '152-ФЗ и врачебная тайна', v: 'Исключены любые имена, диагнозы и детали конкретных пациентов.' },
              { k: 'Тон эксперта', v: 'Интервью читается как полезный разбор врача, а не рекламный буклет.' }
            ],
            law: 'Медицинский текст выверен по всем требованиям закона и готов к согласованию.'
          },
          paperMeta: 'ВЫЧИТАННАЯ ПОЛОСА · ПРАВКА РЕДАКТОРА · ПРИМЕР',
          title: 'Почему пациенты выбирают клинику по доверию, а не по скидке',
          subhead: 'Опыт главного врача: прозрачный план наблюдения сократил пропуски повторных приёмов на 31%',
          quote: '«Пациент ценит не громкие обещания, а спокойный разговор и ясный план на руках»',
          body1: 'В частной медицине доверие строится на деталях, которые редко попадают в рекламные щиты. По наблюдениям врачей, главная причина, по которой пациенты откладывают повторный визит, не цена, а растерянность после сложной консультации.',
          body2: 'Чтобы убрать этот барьер, в клинике ввели стандарт понятной памятки. После приёма человек получает краткую схему шагов обычным русским языком, а администратор заранее напоминает о контрольном осмотре удобным сообщением.',
          body3: 'Результат проявился быстро: количество пропущенных повторных визитов сократилось на 31%, а восемь из десяти новых обращений сегодня приходят по совету тех, кто уже прошёл наблюдение. Материал прошёл проверку на медицинскую этику.',
          factTitle: 'ГЛАВНОЕ В ЦИФРАХ',
          factText: 'Минус 31% пропусков · 80% обращений по совету · полная защита по 38-ФЗ.',
          paperFoot: 'Этап 2 · Вычитанная полоса без рисков для клиники готова к согласованию'
        },
        {
          // Clinic · Step 3
          noteL: [
            { cls: 'nb-date', text: 'Согласовано · 24 мая' },
            { cls: 'nb-ln nb-circle', text: 'Отличное интервью, всё очень деликатно!' },
            { cls: 'nb-ln', text: 'Коллеги-врачи тоже прочитали, замечаний нет.' },
            { cls: 'nb-ln', text: 'Фото и подпись главврача подтверждаю.' },
            { cls: 'nb-ln nb-mark', text: 'Отправляем в редакцию, всё готово' }
          ],
          noteR: [
            { cls: 'nb-date', text: 'Где покажем публикацию:' },
            { cls: 'nb-ln', text: '1. Раздел «О нас пишут» на сайте клиники.' },
            { cls: 'nb-ln', text: '2. Распечатаем полосу в зону ожидания.' },
            { cls: 'nb-ln', text: '3. Пост в сообществе ВК для пациентов.' },
            { cls: 'nb-ln nb-sub', text: '→ готовим тему на следующий месяц' }
          ],
          sketch: 'star',
          v2: {
            status: 'СОГЛАСОВАНО ГЛАВНЫМ ВРАЧОМ',
            title: 'Почему пациенты выбирают клинику по доверию, а не по скидке',
            summary: 'Главный врач проверил медицинские термины и согласовал итоговое интервью перед отправкой в редакцию.',
            rows: [
              { k: 'Формат выпуска', v: 'Авторское интервью главного врача в рубрике «Здоровье и сервис».' },
              { k: 'Правка клиники', v: 'Подтвердили формулировки по диагностике и портрет специалиста.' },
              { k: 'Защита по закону', v: 'Проверено по 38-ФЗ и 152-ФЗ: без обещания излечения и данных пациентов.' },
              { k: 'Виды изданий', v: 'Городские порталы, лайфстайл-журналы и медиа о медицине.' },
              { k: 'Для доверия пациентов', v: 'Статья в Яндексе, блок на сайте и материалы для соцсетей.' }
            ],
            note: 'Интервью вышло без пометки «Реклама» и работает на репутацию врачей каждый день.'
          },
          paperMeta: 'ВЫШЕДШИЙ НОМЕР · 2026 · ПРИМЕР ПУБЛИКАЦИИ',
          title: 'Почему пациенты выбирают клинику по доверию, а не по скидке',
          subhead: 'Как бережный маршрут наблюдения сократил пропуски приёмов на 31% и усилил сарафанное радио',
          quote: '«Когда человек спокойно понимает план наблюдения, он доверяет врачу здоровье всей семьи»',
          body1: 'Выбирая клинику, люди ищут в Яндексе не скидки, а живые интервью врачей. Прозрачность на каждом шаге работает сильнее любых акций.',
          body2: 'Короткая памятка в конце приёма сняла страх забыть важные детали: за три минуты врач простым языком закрепляет следующий шаг.',
          body3: 'Пропуски контроля снизились на 31%, а восемь из десяти записей идут по рекомендациям. Интервью закрепило за клиникой доверие в городе.',
          factTitle: 'ИТОГ ДЛЯ КЛИНИКИ',
          factText: 'Живое интервью в городском СМИ · рост доверия до записи · блок «О нас пишут».',
          paperFoot: 'Этап 3 · Опубликованное интервью укрепляет репутацию клиники в поиске Яндекса'
        }
      ]
    },
    build: {
      exLabel: 'пример · стройка',
      img: 'pr-newspaper/img/hero-man-2.webp',
      picCap: 'Основатель строительной компании',
      rubric: 'СТРОЙКА И ПОДРЯД',
      paperName: 'СТРОИТЕЛЬНЫЙ ВЕСТНИК',
      steps: [
        {
          // Build · Step 1
          noteL: [
            { cls: 'nb-date', text: 'Стройка · 22 мая' },
            { cls: 'nb-ln', text: 'За год сдали 14 домов точно в срок.' },
            { cls: 'nb-ln nb-mark', text: 'Смета фиксируется по этапам, без доплат!' },
            { cls: 'nb-ln', text: 'Заказчики больше всего боятся скрытых трат.' },
            { cls: 'nb-ln', text: 'Показываем фотоотчёт с объекта каждую пятницу.' }
          ],
          noteR: [
            { cls: 'nb-date', text: 'Факты для статьи:' },
            { cls: 'nb-ln', text: 'Средний чек объекта: 9,4 млн ₽.' },
            { cls: 'nb-ln nb-circle', text: '0 просрочек по актам за весь сезон' },
            { cls: 'nb-ln', text: 'Готовы разобрать типовые ошибки в сметах.' },
            { cls: 'nb-ln nb-sub', text: '→ скинул заметки прямо со стройки' }
          ],
          sketch: 'arrow',
          v0: {
            topic: 'Как сдать 14 домов в срок без доплат: разбор прозрачной сметы от подрядчика',
            angle: 'Отраслевые и деловые медиа активно публикуют разборы про деньги и сроки в строительстве: читателям нужны конкретные способы защиты от срыва бюджета.',
            plan: [
              'Главная тревога заказчика: почему итоговая цена стройки часто растёт на 25-40%.',
              'Как работает поэтапная смета, фиксация материалов и пятничный фотоотчёт.',
              'Практический итог: 14 сданных объектов за сезон без единой просрочки.',
              'Чек-лист заказчику: три строки в договоре, которые защищают смету от роста.'
            ],
            media: 'Строительные порталы, деловые и городские СМИ',
            timing: 'Черновик за 48 часов',
            format: 'Экспертная колонка + чек-лист сметы',
            role: '10 минут на факты со стройки',
            footer: 'Редактор структурирует опыт со стройплощадки в полезный экспертный разбор.'
          },
          paperMeta: 'МАКЕТ ПОЛОСЫ · НАБРОСОК РАЗБОРА · ПРИМЕР',
          title: 'Четырнадцать домов без доплат: как подрядчик фиксирует смету на сезон',
          subhead: 'Разбор трёх ошибок в строительном договоре, из-за которых бюджет растёт в середине работ',
          quote: '«Заказчик готов платить честную цену, если с первого дня видит, куда идёт каждый рубль»',
          body1: 'На рынке загородного и коммерческого строительства главная причина конфликтов: смета, которая меняется уже после заливки фундамента. По словам подрядчиков, в большинстве случаев перерасход рождается из-за упущенных скрытых работ.',
          body2: 'Компания перешла на поэтапную модель: до старта заказчик получает детализацию материалов и техники, а по пятницам видит фотоотчёт в чате.',
          body3: 'За сезон команда сдала четырнадцать объектов со средним чеком 9,4 млн ₽ точно в срок. Редакция готовит чек-лист проверки сметы.',
          factTitle: 'ЧЕРНОВЫЕ ЦИФРЫ',
          factText: '14 объектов за сезон · средний чек 9,4 млн ₽ · 0 просрочек по актам.',
          paperFoot: 'Этап 1 · Набросок экспертного разбора по заметкам руководителя стройки'
        },
        {
          // Build · Step 2
          noteL: [
            { cls: 'nb-date', text: 'Сверка по фактам' },
            { cls: 'nb-ln', text: 'Проверил: все 14 актов закрыты в срок.' },
            { cls: 'nb-ln', text: 'Убрали слова про «самую надёжную бригаду».' },
            { cls: 'nb-ln nb-mark', text: 'Добавили 3 пункта проверки сметы до старта' },
            { cls: 'nb-ln', text: 'Адреса частных заказчиков не называем.' }
          ],
          noteR: [
            { cls: 'nb-date', text: 'Комментарий редактору:' },
            { cls: 'nb-ln', text: '1. Пояснили про резерв на грунтовые работы.' },
            { cls: 'nb-ln', text: '2. Цифры по срокам и смете точные.' },
            { cls: 'nb-ln', text: '3. Статья звучит солидно и по делу.' },
            { cls: 'nb-ln nb-sub', text: '→ можно готовить к выпуску' }
          ],
          sketch: 'check',
          v1: {
            bad: 'Самая надёжная стройкомпания с гарантией низкой цены под ключ',
            badNote: '→ убираем недоказанное превосходство и рекламный призыв (38-ФЗ)',
            good: '14 сданных домов за сезон по фиксированной поэтапной смете без просрочек',
            goodNote: '→ оставляем подтверждённые актами цифры и полезный совет читателю',
            checks: [
              { k: '38-ФЗ о рекламе', v: 'Никаких лозунгов и «лучших цен», только реальная практика стройки.' },
              { k: '152-ФЗ о данных', v: 'Без адресов участков, фамилий и телефонов частных заказчиков.' },
              { k: 'Польза читателю', v: 'Добавили 3 конкретных вопроса, которые стоит задать до договора.' }
            ],
            law: 'Экспертный разбор вычитан, соответствует закону и готов к отправке в СМИ.'
          },
          paperMeta: 'ВЫЧИТАННАЯ ПОЛОСА · ПРАВКА РЕДАКТОРА · ПРИМЕР',
          title: 'Как проверить строительную смету до старта и не переплатить треть бюджета',
          subhead: 'Опыт подрядчика: 14 домов сданы в срок благодаря поэтапной фиксации цен и отчётам по пятницам',
          quote: '«Прозрачная смета до заливки фундамента снимает девять из десяти споров на объекте»',
          body1: 'Когда стоимость дома в процессе стройки вырастает на миллионы рублей, причина почти всегда кроется в первых страницах сметы. Неучтённая доставка, вывоз грунта и крепёж превращаются в неожиданные доплаты уже через месяц.',
          body2: 'В строительной компании решили фиксировать смету по закрытым этапам: каждый узел от фундамента до кровли имеет твёрдую цену и дату сдачи. Раз в неделю заказчик получает подробный фотоотчёт со стройплощадки.',
          body3: 'За прошедший год по такому регламенту сдали 14 домов со средним бюджетом 9,4 млн ₽ без единого срыва сроков. В статье подрядчик разобрал три пункта договора, которые защищают бюджет ещё до выхода техники на участок.',
          factTitle: 'ГЛАВНОЕ В ЦИФРАХ',
          factText: '14 домов в срок · чек 9,4 млн ₽ · 3 правила проверки сметы для читателей.',
          paperFoot: 'Этап 2 · Вычитанная полоса с полезным разбором готова к согласованию'
        },
        {
          // Build · Step 3
          noteL: [
            { cls: 'nb-date', text: 'Согласовано · 28 мая' },
            { cls: 'nb-ln nb-circle', text: 'Прочитал разбор, всё строго по делу!' },
            { cls: 'nb-ln', text: 'Такая статья сразу отсекает споры о цене.' },
            { cls: 'nb-ln', text: 'Подпись и фото со стройки утверждаю.' },
            { cls: 'nb-ln nb-mark', text: 'Даю добро на выход в СМИ' }
          ],
          noteR: [
            { cls: 'nb-date', text: 'Как усилим продажи:' },
            { cls: 'nb-ln', text: '1. Добавим полосу в блок «О нас пишут».' },
            { cls: 'nb-ln', text: '2. Отправляем ссылку клиентам перед встречей.' },
            { cls: 'nb-ln', text: '3. Оформим серию постов для соцсетей.' },
            { cls: 'nb-ln nb-sub', text: '→ берём в работу новую тему' }
          ],
          sketch: 'star',
          v2: {
            status: 'СОГЛАСОВАНО ОСНОВАТЕЛЕМ КОМПАНИИ',
            title: 'Как проверить строительную смету до старта и не переплатить треть бюджета',
            summary: 'Руководитель проверил расчёты и утвердил экспертную колонку в чате перед передачей в деловую редакцию.',
            rows: [
              { k: 'Формат выпуска', v: 'Экспертный разбор подрядчика в строительной и деловой рубрике.' },
              { k: 'Правка владельца', v: 'Уточнили детали по грунтовым работам и подтвердили 14 объектов.' },
              { k: 'Защита по закону', v: 'Проверено по 38-ФЗ и 152-ФЗ: без спорных гарантий и чужих адресов.' },
              { k: 'Виды изданий', v: 'Строительные порталы, деловые и региональные издания.' },
              { k: 'Для крупных сделок', v: 'Ссылка в отчёте, блок на сайте и аргумент на переговорах.' }
            ],
            note: 'Статья опубликована без пометки «Реклама» и работает на доверие заказчиков круглый год.'
          },
          paperMeta: 'ВЫШЕДШИЙ НОМЕР · 2026 · ПРИМЕР ПУБЛИКАЦИИ',
          title: 'Как проверить строительную смету до старта и не переплатить треть бюджета',
          subhead: 'Подрядчик сдал 14 домов точно по графику и назвал три ошибки, которые раздувают бюджет',
          quote: '«Заказчики приходят на встречу уже с нашей статьёй в руках и не просят занижать смету»',
          body1: 'При чеке 9,4 млн ₽ заказчик проверяет репутацию до звонка. Четырнадцать объектов, сданных точно в срок, легли в основу разбора в прессе.',
          body2: 'Бюджет защищает твёрдая поэтапная смета с учётом логистики и скрытых работ. Фотоотчёты по пятницам убирают тревогу заказчика.',
          body3: 'Статья закрепилась в Яндексе по названию компании: новые заказчики приходят на встречу с доверием и выбирают точные сроки.',
          factTitle: 'ИТОГ ДЛЯ КОМПАНИИ',
          factText: 'Публикация в отраслевом СМИ · доверие на чеках 9+ млн ₽ · вечный след в Яндексе.',
          paperFoot: 'Этап 3 · Опубликованный разбор помогает подписывать крупные договоры без демпинга'
        }
      ]
    }
  };

  let curNiche = 'prod';
  let curStep = 1;

  const tl = document.getElementById('cycleTimeline');
  const ctFill = document.getElementById('ctFill');
  const ctRange = document.getElementById('cycleRange');
  const ctSteps = Array.from(document.querySelectorAll('.ct-step'));
  const nicheBtns = Array.from(document.querySelectorAll('.niche-pill'));
  const panels = Array.from(document.querySelectorAll('.cy-panel'));

  const elNoteL = document.getElementById('cyNoteL');
  const elNoteR = document.getElementById('cyNoteR');
  const elEditSheet = document.getElementById('cyEditSheet');
  const elView0 = document.getElementById('cyView0');
  const elView1 = document.getElementById('cyView1');
  const elView2 = document.getElementById('cyView2');
  const elNewsStack = document.getElementById('cyNewsStack');

  const elV0Ex = document.getElementById('cyV0Ex');
  const elV0Topic = document.getElementById('cyV0Topic');
  const elV0Angle = document.getElementById('cyV0Angle');
  const elV0List = document.getElementById('cyV0List');
  const elV0Media = document.getElementById('cyV0Media');
  const elV0Timing = document.getElementById('cyV0Timing');
  const elV0Format = document.getElementById('cyV0Format');
  const elV0Role = document.getElementById('cyV0Role');
  const elV0Footer = document.getElementById('cyV0Footer');

  const elV1Ex = document.getElementById('cyV1Ex');
  const elBad = document.getElementById('cyBad');
  const elBadNote = document.getElementById('cyBadNote');
  const elGood = document.getElementById('cyGood');
  const elGoodNote = document.getElementById('cyGoodNote');
  const elV1Checks = document.getElementById('cyV1Checks');
  const elV1Law = document.getElementById('cyV1Law');

  const elV2Ex = document.getElementById('cyV2Ex');
  const elV2Status = document.getElementById('cyV2Status');
  const elV2Title = document.getElementById('cyV2Title');
  const elV2Summary = document.getElementById('cyV2Summary');
  const elV2Rows = document.getElementById('cyV2Rows');
  const elV2Note = document.getElementById('cyV2Note');

  const elPaperName = document.getElementById('cyPaperName');
  const elPaperMeta = document.getElementById('cyPaperMeta');
  const elPaperImg = document.getElementById('cyPaperImg');
  const elPicCap = document.getElementById('cyPicCap');
  const elRubric = document.getElementById('cyRubric');
  const elTitle = document.getElementById('cyTitle');
  const elSubhead = document.getElementById('cySubhead');
  const elQuote = document.getElementById('cyQuote');
  const elBody1 = document.getElementById('cyBody1');
  const elBody2 = document.getElementById('cyBody2');
  const elBody3 = document.getElementById('cyBody3');
  const elFactTitle = document.getElementById('cyFactTitle');
  const elFactText = document.getElementById('cyFactText');
  const elPaperFoot = document.getElementById('cyPaperFoot');

  const SKETCH_SVG = {
    arrow: '<svg class="nb-doodle" viewBox="0 0 110 26" fill="none" aria-hidden="true"><path d="M4 18C28 6 66 5 98 14M88 6l12 8-13 5" stroke="#FF5B02" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg class="nb-doodle" viewBox="0 0 110 26" fill="none" aria-hidden="true"><path d="M6 16l8 6 16-15M42 15c18-3 42-4 62-1" stroke="#0B3EE9" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    star: '<svg class="nb-doodle" viewBox="0 0 110 26" fill="none" aria-hidden="true"><path d="M16 4l3 7 8 1-6 5 2 7-7-4-7 4 2-7-6-5 8-1 3-7zM38 15c22-4 46-3 66 1" stroke="#FF5B02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function fillNotebook(container, lines, sketchKey) {
    if (!container) return;
    container.innerHTML = '';
    lines.forEach((item) => {
      const p = document.createElement('p');
      p.className = item.cls;
      p.textContent = item.text;
      container.appendChild(p);
    });
    if (sketchKey && SKETCH_SVG[sketchKey]) {
      const wrap = document.createElement('div');
      wrap.className = 'nb-doodle-wrap';
      wrap.innerHTML = SKETCH_SVG[sketchKey];
      container.appendChild(wrap);
    }
  }

  function renderCycle(step, niche) {
    curStep = Math.max(0, Math.min(2, Number(step)));
    curNiche = CYCLE_DATA[niche] ? niche : 'prod';
    const nd = CYCLE_DATA[curNiche];
    const sd = nd.steps[curStep];

    if (tl) tl.setAttribute('data-step', String(curStep));
    if (ctRange) ctRange.value = String(curStep);
    if (ctFill) ctFill.style.width = curStep === 0 ? '0%' : (curStep === 1 ? '50%' : '100%');

    ctSteps.forEach((btn, idx) => {
      const on = idx === curStep;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });

    nicheBtns.forEach((btn) => {
      const on = btn.dataset.niche === curNiche;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    panels.forEach((p, idx) => {
      p.classList.toggle('is-focus', idx === curStep);
    });

    // 1. Notebook (both pages completely free, large handwriting + hand-drawn accent)
    fillNotebook(elNoteL, sd.noteL, null);
    fillNotebook(elNoteR, sd.noteR, sd.sketch);

    // 2. Editorial sheet (3 completely distinct views)
    if (elEditSheet) elEditSheet.setAttribute('data-step-view', String(curStep));
    if (elView0) elView0.hidden = curStep !== 0;
    if (elView1) elView1.hidden = curStep !== 1;
    if (elView2) elView2.hidden = curStep !== 2;

    if (curStep === 0 && sd.v0) {
      if (elV0Ex) elV0Ex.textContent = nd.exLabel;
      if (elV0Topic) elV0Topic.textContent = sd.v0.topic;
      if (elV0Angle) elV0Angle.textContent = sd.v0.angle;
      if (elV0List) {
        elV0List.innerHTML = '';
        sd.v0.plan.forEach((txt) => {
          const li = document.createElement('li');
          li.textContent = txt;
          elV0List.appendChild(li);
        });
      }
      if (elV0Media) elV0Media.textContent = sd.v0.media;
      if (elV0Timing) elV0Timing.textContent = sd.v0.timing;
      if (elV0Format) elV0Format.textContent = sd.v0.format || '';
      if (elV0Role) elV0Role.textContent = sd.v0.role || '';
      if (elV0Footer) elV0Footer.textContent = sd.v0.footer;
    } else if (curStep === 1 && sd.v1) {
      if (elV1Ex) elV1Ex.textContent = nd.exLabel;
      if (elBad) elBad.textContent = sd.v1.bad;
      if (elBadNote) elBadNote.textContent = sd.v1.badNote;
      if (elGood) elGood.textContent = sd.v1.good;
      if (elGoodNote) elGoodNote.textContent = sd.v1.goodNote;
      if (elV1Checks) {
        elV1Checks.innerHTML = '';
        sd.v1.checks.forEach((c) => {
          const li = document.createElement('li');
          const strong = document.createElement('strong');
          strong.textContent = c.k + ': ';
          li.appendChild(strong);
          li.appendChild(document.createTextNode(c.v));
          elV1Checks.appendChild(li);
        });
      }
      if (elV1Law) elV1Law.textContent = sd.v1.law;
    } else if (curStep === 2 && sd.v2) {
      if (elV2Ex) elV2Ex.textContent = nd.exLabel;
      if (elV2Status) elV2Status.textContent = sd.v2.status;
      if (elV2Title) elV2Title.textContent = sd.v2.title;
      if (elV2Summary) elV2Summary.textContent = sd.v2.summary || '';
      if (elV2Rows) {
        elV2Rows.innerHTML = '';
        sd.v2.rows.forEach((r) => {
          const div = document.createElement('div');
          div.className = 'ed-rel-row';
          const strong = document.createElement('strong');
          strong.textContent = r.k + ': ';
          div.appendChild(strong);
          div.appendChild(document.createTextNode(r.v));
          elV2Rows.appendChild(div);
        });
      }
      if (elV2Note) elV2Note.textContent = sd.v2.note;
    }

    // 3. Right broadsheet newspaper (real article about the business, full top-to-bottom)
    if (elNewsStack) elNewsStack.setAttribute('data-stage', String(curStep));
    if (elPaperName) elPaperName.textContent = nd.paperName;
    if (elPaperMeta) elPaperMeta.textContent = sd.paperMeta;
    if (elPaperImg) elPaperImg.src = nd.img;
    if (elPicCap) elPicCap.textContent = nd.picCap;
    if (elRubric) elRubric.textContent = nd.rubric;
    if (elTitle) elTitle.textContent = sd.title;
    if (elSubhead) elSubhead.textContent = sd.subhead;
    if (elQuote) elQuote.textContent = sd.quote;
    if (elBody1) elBody1.textContent = sd.body1;
    if (elBody2) elBody2.textContent = sd.body2;
    if (elBody3) elBody3.textContent = sd.body3;
    if (elFactTitle) elFactTitle.textContent = sd.factTitle;
    if (elFactText) elFactText.textContent = sd.factText;
    if (elPaperFoot) elPaperFoot.textContent = sd.paperFoot;
  }

  ctSteps.forEach((btn) => {
    btn.addEventListener('click', () => renderCycle(btn.dataset.step, curNiche));
  });
  if (ctRange) {
    ctRange.addEventListener('input', () => renderCycle(ctRange.value, curNiche));
    ctRange.addEventListener('change', () => renderCycle(ctRange.value, curNiche));
  }
  nicheBtns.forEach((btn) => {
    btn.addEventListener('click', () => renderCycle(curStep, btn.dataset.niche));
  });
  panels.forEach((panel, idx) => {
    panel.addEventListener('click', () => renderCycle(idx, curNiche));
  });

  renderCycle(1, 'prod');

  // 5. Screen 6: Interactive Tariff Scale Switcher
  const pacePills = Array.from(document.querySelectorAll('.pace-pill'));
  const tStacks = Array.from(document.querySelectorAll('.tariff-stack'));

  function setTariff(i) {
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

  // 6. Screen 8: Single-open FAQ Accordions (only 1 question open at a time so all 7 always fit on screen)
  const faqBtns = Array.from(document.querySelectorAll('.faq-btn'));
  function setFaqState(btn, open) {
    const target = document.getElementById(btn.getAttribute('aria-controls') || '');
    const card = btn.closest('.clip-card');
    const pm = btn.querySelector('.faq-pm');
    btn.setAttribute('aria-expanded', String(open));
    if (card) card.classList.toggle('is-open', open);
    if (target) target.hidden = !open;
    if (pm) pm.textContent = open ? '−' : '+';
  }
  faqBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const wasOpen = btn.getAttribute('aria-expanded') === 'true';
      faqBtns.forEach((other) => setFaqState(other, false));
      if (!wasOpen) setFaqState(btn, true);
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
