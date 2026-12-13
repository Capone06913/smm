#!/usr/bin/env bash
# lint-kliq.sh — быстрая проверка сайта KLIQ по жёстким запретам Саши (SKILL.md §9).
# Запуск: bash lint-kliq.sh <папка-с-html/css/js>   Код выхода 1, если есть ОШИБКИ. «ПРОВЕРЬ» — смотреть глазами.
D="${1:-.}"; ERR=0
INC=(--include=*.html --include=*.css --include=*.js --include=*.svg)
EXC=(--exclude-dir=vendor --exclude-dir=node_modules --exclude-dir=_backup* --exclude=gsap.min.js --exclude=ScrollTrigger.min.js)
chk(){ # тип, описание, regex
  local out; out=$(grep -rInE "${INC[@]}" "${EXC[@]}" -e "$3" "$D" 2>/dev/null | head -8)
  if [ -n "$out" ]; then echo "[$1] $2"; echo "$out" | cut -c1-200; echo; [ "$1" = "ОШИБКА" ] && ERR=1; fi; }
chk ОШИБКА "упоминание ИИ/ботов/нейросетей/автоматизации" '(^|[^[:alnum:]А-Яа-яЁё])(ИИ|AI|GPT|ChatGPT)([^[:alnum:]А-Яа-яЁё]|$)|нейросет|искусственн[а-я]+ интеллект|автоматизаци|(^|[^[:alpha:]])(бот|боты|ботов|агент|агенты|агентов)([^[:alpha:]]|$)'
chk ОШИБКА "имя Саши или личность" 'Филимонов|Саша|Александр'
chk ОШИБКА "рабочие инструменты на публичной странице" 'Метрик|Вебмастер|Webmaster|Search Console|Bing|robots\.txt|sitemap\.xml|Яндекс\.Метрика'
chk ОШИБКА "запрещённые площадки и форматы" 'Instagram|Инстаграм|Facebook|Threads|сторис|stories|twitter\.com|x\.com/'
chk ОШИБКА "формы и поля телефона" '<form|<textarea|type="?(tel|email|text)"?|tel:'
chk ОШИБКА "рамка 2px и толще" 'border(-top|-right|-bottom|-left)?(-width)?:[^;}]*[^0-9.]([2-9]|[1-9][0-9])(\.[0-9]+)?px'
chk ОШИБКА "жёсткая тень-наклейка (смещение без размытия)" 'box-shadow:[^;}]*[^0-9-]-?[1-9][0-9]*px +-?[1-9][0-9]*px +0(px)? '
chk ОШИБКА "фиолетовые цвета" 'purple|violet|#9C27B0|#B7A4FF|#FF6EC7'
chk ОШИБКА "обещание роста/результата" 'гарантир[а-я]+ (рост|трафик|заявк|клиент|позици|топ)|гарантия результата|выведем в топ'
chk ПРОВЕРЬ "поворот элементов (стикер-эффект)" 'rotate\(-?[0-9.]+deg\)'
chk ПРОВЕРЬ "градиенты (разрешены: змейка, свечение hero, бегунок)" 'linear-gradient|radial-gradient|conic-gradient'
chk ПРОВЕРЬ "тёмные заливки (сайт светлый)" 'background(-color)?:[^;}]*(#0C0D0F|#000000|#000|#111|var\(--ink\))'
chk ПРОВЕРЬ "заглушки" 'заглушк|placeholder|lorem|TODO'
chk ПРОВЕРЬ "MAX чёрным" '(max|mx)[^{]*\{[^}]*(#000|#0C0D0F|black)'
[ $ERR -eq 0 ] && echo "Ошибок нет (но пройди пункты ПРОВЕРЬ и чек-лист SKILL.md §11 вручную)." || echo "Есть ОШИБКИ: исправь до отправки."
exit $ERR
