/* Игровой офис KLIQ. Клик открывает карточку и не меняет движение. */
(function () {
  var SRC = document.currentScript;
  var BASE = "./";
  try {
    if (SRC && SRC.src) BASE = new URL("./", SRC.src).href;
  } catch (err) { /* оставляем относительный путь */ }

  var TW = 46;
  var TH = 23;
  var OX = 500;
  var OY = 130;
  var WORLD_W = 1140;
  var WORLD_H = 740;
  var LANE = 6.9;
  var GAPS = [0.9, 3.1, 5.5, 8.15];

  var STEPS = [
    "Смотрим, что нужно людям",
    "Готовим тексты и картинки",
    "Разбираем, что сработало",
    "Отвечаем клиентам"
  ];

  var CASH = { x: 10.5, y: 3.35 };
  var BOARD = { x: 10.2, y: 1.85 };
  var COFFEE = { x: 10.2, y: 6.15 };
  var SLOTS = [
    { x: 7.0, y: 3.3 },
    { x: 7.15, y: 4.7 },
    { x: 6.85, y: 5.9 }
  ];

  var ROSTER = [
    { id: "strat", name: "Марина", role: "Стратег", desk: "Стратег", task: "собирает план на месяц", title: "План на месяц", pay: 2400, leads: 1, suit: "or", skin: "#F0CDB4", hair: "#3A2A24", style: "bun", x: 4.5, y: 2.2, screen: "lines" },
    { id: "edit", name: "Илья", role: "Редактор", desk: "Редактор", task: "пишет пост для ВКонтакте", title: "Пост для ВКонтакте", pay: 1800, leads: 1, suit: "bl", skin: "#E4B48C", hair: "#241C18", style: "short", x: 9.1, y: 2.2, screen: "lines" },
    { id: "design", name: "Софья", role: "Дизайнер", desk: "Дизайнер", task: "делает обложку", title: "Обложка", pay: 1600, leads: 0, suit: "or", skin: "#C48A62", hair: "#2A211C", style: "bob", x: 4.5, y: 4.45, screen: "layout" },
    { id: "ads", name: "Кира", role: "Реклама", desk: "Реклама", task: "собирает макеты объявлений", title: "Макеты объявлений", pay: 3200, leads: 1, suit: "bl", skin: "#F0CDB4", hair: "#4A3428", style: "crop", x: 9.1, y: 4.45, screen: "line" },
    { id: "analytics", name: "Павел", role: "Аналитик", desk: "Аналитика", task: "смотрит, откуда приходят люди", title: "Откуда приходят люди", pay: 2100, leads: 1, suit: "or", skin: "#8D5A3C", hair: "#5C564E", style: "short", glasses: true, x: 4.5, y: 6.7, screen: "bars" },
    { id: "sales", name: "Артём", role: "Продажи", desk: "Продажи", task: "отвечает клиенту", title: "Ответ клиенту", pay: 4500, leads: 2, suit: "bl", skin: "#E4B48C", hair: "#1A1614", style: "crop", x: 9.1, y: 6.7, screen: "lines" }
  ];

  function proj(x, y) {
    return { x: (x - y) * TW + OX, y: (x + y) * TH + OY };
  }

  function asset(file) {
    return BASE + "assets/" + file;
  }

  function dedupe(pts) {
    var out = [];
    for (var i = 0; i < pts.length; i++) {
      var pt = pts[i];
      var last = out[out.length - 1];
      if (!last || Math.hypot(last.x - pt.x, last.y - pt.y) > 0.12) out.push({ x: pt.x, y: pt.y });
    }
    return out;
  }

  function nearestGap(x) {
    var best = GAPS[0];
    for (var i = 1; i < GAPS.length; i++) {
      if (Math.abs(GAPS[i] - x) < Math.abs(best - x)) best = GAPS[i];
    }
    return best;
  }

  function route(from, to) {
    if (Math.hypot(from.x - to.x, from.y - to.y) < 1.6) {
      return dedupe([{ x: to.x, y: to.y }]);
    }
    var midY = (from.y + to.y) / 2;
    return dedupe([
      { x: from.x, y: midY },
      { x: to.x, y: midY },
      { x: to.x, y: to.y }
    ]);
  }

  function sceneBox() {
    var pts = [
      proj(0, 0), proj(12, 0), proj(0, 9), proj(12, 9)
    ];
    var minX = 1e9;
    var minY = 1e9;
    var maxX = -1e9;
    var maxY = -1e9;
    pts.forEach(function (p) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });
    minY -= 132;
    maxY += 34;
    var padX = 28;
    var padY = 16;
    return {
      x: minX - padX,
      y: minY - padY,
      w: (maxX - minX) + padX * 2,
      h: (maxY - minY) + padY * 2
    };
  }

  function poly(points) {
    var d = "";
    for (var i = 0; i < points.length; i++) d += (i ? " " : "") + points[i].x.toFixed(1) + "," + points[i].y.toFixed(1);
    return d;
  }

  function buildFloor() {
    var parts = [];
    parts.push('<svg class="ko-floor" viewBox="0 0 ' + WORLD_W + " " + WORLD_H + '" width="' + WORLD_W + '" height="' + WORLD_H + '" aria-hidden="true">');
    var shadow = proj(6, 4.5);
    parts.push('<defs><filter id="koFloorShadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter></defs>');
    parts.push('<ellipse cx="' + shadow.x + '" cy="' + (shadow.y + 36) + '" rx="460" ry="168" fill="rgba(12,13,15,0.28)" filter="url(#koFloorShadow)"/>');

    var topA = proj(0, 9);
    var topB = proj(12, 9);
    var slab = [proj(0, 0), proj(12, 0), proj(12, 9), proj(0, 9)];
    parts.push('<polygon points="' + poly([
      topA,
      topB,
      { x: topB.x, y: topB.y + 26 },
      { x: topA.x, y: topA.y + 26 }
    ]) + '" fill="#CDB59A"/>');
    var sideA = proj(12, 0);
    var sideB = proj(12, 9);
    parts.push('<polygon points="' + poly([
      sideA,
      sideB,
      { x: sideB.x, y: sideB.y + 26 },
      { x: sideA.x, y: sideA.y + 18 }
    ]) + '" fill="#B79A7C"/>');
    parts.push('<polygon points="' + poly(slab) + '" fill="#E7D9C8"/>');
    var warm = proj(4.4, 4.2);
    parts.push('<ellipse cx="' + warm.x + '" cy="' + warm.y + '" rx="210" ry="70" fill="rgba(255,91,2,0.06)"/>');

    function wallStrip(x0, y0, x1, y1, h, fill) {
      var p0 = proj(x0, y0);
      var p1 = proj(x1, y1);
      return '<polygon points="' + poly([
        p0,
        p1,
        { x: p1.x, y: p1.y - h },
        { x: p0.x, y: p0.y - h }
      ]) + '" fill="' + fill + '"/>';
    }

    parts.push(wallStrip(0, 0, 12, 0, 118, "#F4EBE1"));
    parts.push(wallStrip(0, 0, 0, 9, 118, "#E4D5C4"));
    parts.push(wallStrip(0, 0, 12, 0, 16, "#D7C4AE"));
    parts.push(wallStrip(0, 0, 0, 9, 16, "#CDB59A"));

    var w0 = proj(3.1, 0);
    var w1 = proj(6.4, 0);
    var wh = 78;
    var lift = 28;
    parts.push('<polygon points="' + poly([
      { x: w0.x, y: w0.y - lift },
      { x: w1.x, y: w1.y - lift },
      { x: w1.x, y: w1.y - lift - wh },
      { x: w0.x, y: w0.y - lift - wh }
    ]) + '" fill="rgba(11,62,233,0.14)"/>');
    parts.push('<polygon points="' + poly([
      { x: w0.x + 10, y: w0.y - lift - 10 },
      { x: (w0.x + w1.x) / 2, y: w0.y - lift - wh + 16 },
      { x: w0.x + 8, y: w0.y - lift - wh + 18 }
    ]) + '" fill="rgba(255,255,255,0.55)"/>');

    var clock = proj(8.3, 0);
    parts.push('<circle cx="' + clock.x + '" cy="' + (clock.y - 62) + '" r="16" fill="#fff"/>');
    parts.push('<circle cx="' + clock.x + '" cy="' + (clock.y - 62) + '" r="14" fill="none" stroke="rgba(12,13,15,0.35)" stroke-width="1.4"/>');
    parts.push('<line x1="' + clock.x + '" y1="' + (clock.y - 62) + '" x2="' + clock.x + '" y2="' + (clock.y - 72) + '" stroke="#0C0D0F" stroke-width="1.4" stroke-linecap="round"/>');
    parts.push('<line x1="' + clock.x + '" y1="' + (clock.y - 62) + '" x2="' + (clock.x + 8) + '" y2="' + (clock.y - 58) + '" stroke="#FF5B02" stroke-width="1.4" stroke-linecap="round"/>');

    parts.push("</svg>");
    return parts.join("");
  }

  function deskSvg(screen) {
    var art = '<rect x="74" y="30" width="30" height="3" rx="1.2" fill="#fff" opacity="0.9"/><rect x="74" y="36" width="22" height="3" rx="1.2" fill="#fff" opacity="0.55"/><rect x="74" y="42" width="26" height="3" rx="1.2" fill="#FF5B02"/>';
    if (screen === "bars") {
      art = '<rect x="76" y="34" width="6" height="16" rx="1" fill="#fff" opacity="0.85"/><rect x="86" y="26" width="6" height="24" rx="1" fill="#FF5B02"/><rect x="96" y="38" width="6" height="12" rx="1" fill="#fff" opacity="0.7"/>';
    } else if (screen === "layout") {
      art = '<rect x="72" y="28" width="24" height="16" rx="2" fill="#fff" opacity="0.88"/><rect x="98" y="28" width="12" height="22" rx="2" fill="#FF5B02"/>';
    } else if (screen === "line") {
      art = '<polyline points="72,46 84,34 94,40 112,24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    return '' +
      '<svg viewBox="0 0 150 128" width="156" height="134" aria-hidden="true">' +
      '<ellipse cx="78" cy="120" rx="52" ry="9" fill="rgba(12,13,15,0.28)"/>' +
      '<polygon points="24,70 78,46 132,70 78,94" fill="#F7F1E8"/>' +
      '<polygon points="78,94 132,70 132,108 78,128" fill="#C4A484"/>' +
      '<polygon points="24,70 78,94 78,128 24,104" fill="#A88868"/>' +
      '<polygon points="40,86 70,74 78,78 48,90" fill="#2C3138"/>' +
      '<polygon points="86,74 116,62 124,68 94,80" fill="#1E2430"/>' +
      '<ellipse class="glow" cx="96" cy="36" rx="36" ry="18" fill="#0B3EE9"/>' +
      '<polygon points="68,32 110,16 122,40 80,56" fill="#1B2744"/>' +
      '<polygon points="73,34 106,20 116,40 83,54" fill="#0B3EE9"/>' +
      '<g class="screen">' + art + "</g>" +
      "</svg>";
  }

  function chairSvg(tone) {
    var back = tone === "or" ? "#FF5B02" : "#0B3EE9";
    var seat = tone === "or" ? "#E24E00" : "#082EA8";
    return '' +
      '<svg viewBox="0 0 78 70" width="84" height="76" aria-hidden="true">' +
      '<ellipse cx="39" cy="64" rx="24" ry="7" fill="rgba(12,13,15,0.26)"/>' +
      '<path d="M16 48 Q18 16 39 12 Q60 16 62 48 L54 50 Q39 40 24 50 Z" fill="' + back + '"/>' +
      '<ellipse cx="39" cy="50" rx="22" ry="10" fill="' + seat + '"/>' +
      '<path d="M24 52 L20 66 M54 52 L58 66" stroke="#3A342E" stroke-width="3" stroke-linecap="round"/>' +
      "</svg>";
  }

  function cashSvg() {
    return '' +
      '<svg viewBox="0 0 170 140" width="170" height="140" aria-hidden="true">' +
      '<ellipse cx="86" cy="128" rx="58" ry="9" fill="rgba(12,13,15,0.13)"/>' +
      '<polygon points="22,78 86,52 150,78 86,104" fill="#F3E6D6"/>' +
      '<polygon points="86,104 150,78 150,112 86,138" fill="#E2CBB6"/>' +
      '<polygon points="22,78 86,104 86,138 22,112" fill="#D5BEA6"/>' +
      '<rect x="58" y="22" width="70" height="28" rx="8" fill="#F7F1E8"/>' +
      '<rect x="58" y="22" width="70" height="28" rx="8" fill="none" stroke="#E7D3C0" stroke-width="1"/>' +
      '<circle cx="118" cy="92" r="10" fill="#FF5B02"/>' +
      '<circle cx="118" cy="92" r="6" fill="none" stroke="#fff" stroke-width="1.4"/>' +
      "</svg>";
  }

  function boardSvg() {
    return '' +
      '<svg viewBox="0 0 188 150" width="188" height="150" aria-hidden="true">' +
      '<ellipse cx="94" cy="142" rx="50" ry="7" fill="rgba(12,13,15,0.1)"/>' +
      '<rect x="24" y="18" width="140" height="92" rx="12" fill="#FBF9F6"/>' +
      '<rect x="24" y="18" width="140" height="92" rx="12" fill="none" stroke="rgba(12,13,15,0.16)" stroke-width="1"/>' +
      '<text x="94" y="40" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="700" fill="#0C0D0F">Итоги</text>' +
      '<polyline points="40,92 62,78 84,84 108,60 132,66 150,46" fill="none" stroke="#0B3EE9" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<polyline points="40,98 70,90 96,94 124,74 150,80" fill="none" stroke="#FF5B02" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>";
  }

  function coffeeSvg() {
    return '' +
      '<svg viewBox="0 0 90 120" width="90" height="120" aria-hidden="true">' +
      '<ellipse cx="46" cy="112" rx="28" ry="6" fill="rgba(12,13,15,0.12)"/>' +
      '<rect x="28" y="36" width="36" height="62" rx="8" fill="#F7F4EF"/>' +
      '<rect x="34" y="46" width="24" height="16" rx="3" fill="#0B3EE9" opacity="0.85"/>' +
      '<rect x="40" y="78" width="12" height="8" rx="2" fill="#FF5B02"/>' +
      '<path d="M64 48 H74 Q80 56 74 66 H64" fill="none" stroke="#E4D5C4" stroke-width="4"/>' +
      '<ellipse cx="46" cy="36" rx="16" ry="5" fill="#E7D9C8"/>' +
      "</svg>";
  }

  function sofaSvg() {
    return '' +
      '<svg viewBox="0 0 168 96" width="168" height="96" aria-hidden="true">' +
      '<ellipse cx="84" cy="86" rx="62" ry="8" fill="rgba(12,13,15,0.12)"/>' +
      '<path d="M18 58 Q16 28 40 26 H128 Q152 28 150 58 V74 H18 Z" fill="#F7F4EF"/>' +
      '<path d="M28 58 H140 V78 H28 Z" fill="#EFE8E0"/>' +
      '<rect x="36" y="40" width="28" height="18" rx="6" fill="#FF5B02"/>' +
      '<rect x="70" y="42" width="34" height="16" rx="6" fill="#F3EBE3"/>' +
      "</svg>";
  }

  function hairPath(style, color) {
    if (style === "bob") return '<path d="M34 42 Q30 18 48 16 Q68 18 64 44 Q58 28 48 28 Q38 28 35 42 Z" fill="' + color + '"/>';
    if (style === "bun") return '<path d="M36 40 Q32 18 48 16 Q64 18 62 40 Q56 26 48 26 Q40 26 36 40 Z" fill="' + color + '"/><circle cx="30" cy="36" r="7" fill="' + color + '"/>';
    if (style === "crop") return '<path d="M36 38 Q34 18 48 16 Q64 18 62 36 Q56 26 48 26 Q40 26 36 38 Z" fill="' + color + '"/>';
    return '<path d="M35 40 Q32 16 48 14 Q66 16 64 36 L58 30 Q48 24 38 34 Z" fill="' + color + '"/>';
  }

  function eyes(glasses) {
    var e = '<circle cx="56" cy="36" r="1.5" fill="#1C1E22"/><circle cx="64" cy="35.4" r="1.35" fill="#1C1E22"/>';
    if (glasses) {
      e += '<circle cx="56" cy="36" r="4.2" fill="none" stroke="#1C1E22" stroke-width="1"/>';
      e += '<circle cx="65" cy="35.4" r="4" fill="none" stroke="#1C1E22" stroke-width="1"/>';
      e += '<path d="M60.2 36 H61.2" stroke="#1C1E22" stroke-width="1"/>';
    }
    return e;
  }

  function personSvg(p) {
    var gid = "cloth" + p.id;
    var light = p.suit === "or" ? "#FF8A3D" : "#4C6EF5";
    var mid = p.suit === "or" ? "#FF5B02" : "#0B3EE9";
    var deep = p.suit === "or" ? "#C24100" : "#082EA8";
    var hair = hairPath(p.style, p.hair);
    var eye = eyes(p.glasses);
    var cloth = "url(#" + gid + ")";
    return '' +
      '<svg viewBox="0 0 96 148" width="96" height="148" aria-hidden="true">' +
      "<defs><linearGradient id=\"" + gid + "\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">" +
      '<stop offset="0" stop-color="' + light + '"/><stop offset="0.55" stop-color="' + mid + '"/><stop offset="1" stop-color="' + deep + '"/>' +
      "</linearGradient></defs>" +
      '<g class="ko-face">' +
      '<g class="pose-stand">' +
      '<ellipse cx="48" cy="140" rx="22" ry="7" fill="rgba(12,13,15,0.32)"/>' +
      '<g class="leg-a"><rect x="30" y="86" width="12" height="40" rx="6" fill="' + deep + '"/><rect x="28" y="120" width="18" height="8" rx="3" fill="#2A241F"/></g>' +
      '<g class="leg-b"><rect x="52" y="86" width="12" height="40" rx="6" fill="' + mid + '"/><rect x="50" y="120" width="18" height="8" rx="3" fill="#2A241F"/></g>' +
      '<g class="arm-a"><rect x="12" y="58" width="12" height="30" rx="6" fill="' + cloth + '"/></g>' +
      '<rect x="26" y="52" width="44" height="40" rx="14" fill="' + cloth + '"/>' +
      '<ellipse cx="40" cy="62" rx="8" ry="5" fill="' + light + '" opacity="0.35"/>' +
      '<g class="arm-b"><rect x="70" y="58" width="12" height="28" rx="6" fill="' + p.skin + '"/></g>' +
      '<g class="prop folder"><rect x="72" y="70" width="18" height="14" rx="3" fill="#0B3EE9"/><rect x="72" y="70" width="18" height="4" fill="#FF5B02"/></g>' +
      '<g class="prop coins"><ellipse cx="78" cy="78" rx="10" ry="8" fill="#FF5B02"/><circle cx="74" cy="68" r="6" fill="#FF5B02" stroke="#fff" stroke-width="1.4"/></g>' +
      '<rect x="42" y="46" width="12" height="10" rx="3" fill="' + p.skin + '"/>' +
      '<circle cx="48" cy="34" r="16" fill="' + p.skin + '"/>' +
      '<ellipse cx="40" cy="28" rx="7" ry="4" fill="#fff" opacity="0.18"/>' +
      hair + eye +
      "</g>" +
      '<g class="pose-sit">' +
      '<ellipse cx="48" cy="140" rx="22" ry="7" fill="rgba(12,13,15,0.28)"/>' +
      '<path d="M18 124 Q48 146 80 120 L72 98 L24 100 Z" fill="' + deep + '"/>' +
      '<rect x="24" y="58" width="48" height="44" rx="16" fill="' + cloth + '"/>' +
      '<g class="type-arms"><rect x="62" y="78" width="26" height="9" rx="4" fill="' + p.skin + '"/><rect x="10" y="80" width="20" height="8" rx="4" fill="' + p.skin + '"/></g>' +
      '<rect x="42" y="50" width="12" height="12" rx="3" fill="' + p.skin + '"/>' +
      '<circle cx="48" cy="36" r="16" fill="' + p.skin + '"/>' +
      hair + eye +
      "</g></g></svg>";
  }

  function fmt(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽";
  }

  function mount(root) {
    if (!root || root.getAttribute("data-ready")) return;
    root.setAttribute("data-ready", "1");
    root.classList.add("ko");

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) root.classList.add("is-still");

    var links = window.KLIQ_LINKS || {
      tg: "https://t.me/USERNAME",
      vk: "https://vk.me/GROUP",
      max: "https://max.ru/USERNAME"
    };

    root.innerHTML =
      '<div class="ko-grid">' +
        '<aside class="ko-side">' +
          '<section class="ko-panel"><h3>План смены</h3><ol class="ko-plan" data-plan></ol></section>' +
          '<section class="ko-panel"><h3>Команда</h3><div class="ko-team" data-team></div></section>' +
        "</aside>" +
        '<div class="ko-main">' +
          '<div class="ko-chips"><p data-chip-step></p><p data-chip-team></p></div>' +
          '<div class="ko-stage" data-stage><div class="ko-world" data-world></div><div class="ko-overlay" data-overlay></div></div>' +
          '<article class="ko-detail" data-detail hidden>' +
            '<button type="button" class="ko-detail-x">Закрыть</button>' +
            '<p class="ko-detail-name"></p>' +
            '<p class="ko-detail-line"></p>' +
            '<p class="ko-detail-now"></p>' +
          "</article>" +
          '<div class="ko-bar">' +
            '<div class="ko-stat"><span>Заявки</span><b data-leads>0</b></div>' +
            '<div class="ko-stat"><span>Доход</span><b><i class="coin" aria-hidden="true"></i><i data-income>0 ₽</i></b></div>' +
            '<div class="ko-stat"><span>Задачи</span><b data-done>0</b></div>' +
          "</div>" +
          '<p class="ko-note">Это игра: суммы условные и не связаны с результатами клиентов.</p>' +
        "</div>" +
        '<aside class="ko-side"><section class="ko-panel"><h3>Задачи</h3><ul class="ko-tasks" data-tasks></ul></section></aside>' +
      "</div>" +
      '<div class="ko-cta">' +
        "<p>Хотите, чтобы так работали на ваш бизнес? Напишите нам.</p>" +
        '<div class="ko-msgs">' +
          '<a class="ko-msg ko-tg" data-link="tg">Telegram</a>' +
          '<a class="ko-msg ko-vk" data-link="vk">ВКонтакте</a>' +
          '<a class="ko-msg ko-max" data-link="max">MAX</a>' +
        "</div>" +
      "</div>";

    var logoSrc = {
      tg: asset("platform-logos/telegram-app.svg"),
      vk: asset("platform-logos/vk-app.svg"),
      max: asset("platform-logos/max.png")
    };
    root.querySelectorAll("[data-link]").forEach(function (a) {
      var key = a.getAttribute("data-link");
      var label = a.textContent;
      a.href = links[key] || "#";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.innerHTML = '<img src="' + logoSrc[key] + '" width="24" height="24" alt="">' + label;
    });

    var stage = root.querySelector("[data-stage]");
    var world = root.querySelector("[data-world]");
    world.innerHTML = buildFloor() + '<div class="ko-sort" data-sort></div><svg class="ko-lines" viewBox="0 0 ' + WORLD_W + " " + WORLD_H + '" width="' + WORLD_W + '" height="' + WORLD_H + '" aria-hidden="true"><path class="ko-dash" data-dash></path></svg><div class="ko-fx" data-fx></div>';
    var sort = world.querySelector("[data-sort]");
    var fx = world.querySelector("[data-fx]");
    var dash = world.querySelector("[data-dash]");

    function addFurn(html, x, y, cls) {
      var node = document.createElement("div");
      node.className = "ko-furn" + (cls ? " " + cls : "");
      node.innerHTML = html;
      var w = proj(x, y);
      node.style.left = w.x + "px";
      node.style.top = w.y + "px";
      node.style.zIndex = String(Math.round(w.y));
      sort.appendChild(node);
      return node;
    }

    function addPlant(x, y) {
      var node = document.createElement("div");
      node.className = "ko-furn";
      var img = document.createElement("img");
      img.className = "ko-plant";
      img.alt = "";
      img.src = asset("plant.svg");
      node.appendChild(img);
      var w = proj(x, y);
      node.style.left = w.x + "px";
      node.style.top = w.y + "px";
      node.style.zIndex = String(Math.round(w.y));
      sort.appendChild(node);
    }

    addFurn(boardSvg(), BOARD.x, BOARD.y);
    addFurn(coffeeSvg(), COFFEE.x, COFFEE.y + 0.12);
    addFurn(sofaSvg(), 8.4, 6.55);
    addPlant(3.15, 6.35);
    addPlant(6.2, 6.7);
    addPlant(11.35, 5.9);

    var people = ROSTER.map(function (src, index) {
      var seat = { x: src.x + 0.2, y: src.y + 0.72 };
      addFurn(chairSvg(src.suit), seat.x, seat.y + 0.08);
      var deskEl = addFurn(deskSvg(src.screen), src.x + 0.12, src.y + 0.88, "ko-desk");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ko-person";
      btn.setAttribute("aria-label", src.name + ", " + src.role);
      btn.innerHTML = personSvg(src);
      sort.appendChild(btn);
      return {
        id: src.id,
        name: src.name,
        role: src.role,
        task: src.task,
        title: src.title,
        pay: src.pay,
        leads: src.leads,
        seat: seat,
        slot: index % SLOTS.length,
        lane: 4.6 + (index % 2) * 0.7,
        railX: index % 2 === 0 ? 0.42 : 11.55,
        x: seat.x,
        y: seat.y,
        tx: seat.x,
        ty: seat.y,
        dir: 1,
        speed: 4.8,
        mode: "ready",
        bubble: "Готов к работе",
        prop: null,
        moving: false,
        path: [],
        after: null,
        wakeAt: 0,
        wakeFn: null,
        hold: 0,
        el: btn,
        face: btn.querySelector(".ko-face"),
        deskEl: deskEl,
        shown: ""
      };
    });

    var byId = {};
    people.forEach(function (p) { byId[p.id] = p; });

    var planEl = root.querySelector("[data-plan]");
    STEPS.forEach(function (text) {
      var li = document.createElement("li");
      li.innerHTML = "<i></i><span></span>";
      li.querySelector("span").textContent = text;
      planEl.appendChild(li);
    });
    var teamEl = root.querySelector("[data-team]");
    people.forEach(function (p) {
      var row = document.createElement("div");
      row.className = "ko-row";
      row.innerHTML = "<b></b><span></span>";
      row.querySelector("b").textContent = p.name;
      p.rowState = row.querySelector("span");
      teamEl.appendChild(row);
    });
    var taskEl = root.querySelector("[data-tasks]");
    people.forEach(function (p) {
      var li = document.createElement("li");
      li.innerHTML = "<i></i><span></span>";
      li.querySelector("span").textContent = p.title;
      p.taskLi = li;
      taskEl.appendChild(li);
    });

    var chipStep = root.querySelector("[data-chip-step]");
    var chipTeam = root.querySelector("[data-chip-team]");
    var leadsEl = root.querySelector("[data-leads]");
    var incomeEl = root.querySelector("[data-income]");
    var doneEl = root.querySelector("[data-done]");
    var step = 0;
    var nextStepAt = 8000;
    var leads = 0;
    var doneN = 0;
    var money = 0;
    var shown = 0;
    var cashLock = false;
    var coffeeBusy = false;
    var boardBusy = false;
    var link = null;
    var later = [];
    var coins = [];
    var acc = 0;
    var lastT = 0;
    var raf = 0;
    var running = false;
    var inView = false;
    var narrow = false;
    var scale = 1;
    var bounds = null;

    var cashNode = addFurn(cashSvg(), CASH.x, CASH.y + 0.35, "ko-cash");

    var card = root.querySelector("[data-detail]");
    var cardName = card.querySelector(".ko-detail-name");
    var cardLine = card.querySelector(".ko-detail-line");
    var cardNow = card.querySelector(".ko-detail-now");
    var openPerson = null;
    var overlay = stage.querySelector("[data-overlay]");

    var ZONES = [
      { t: "Рабочая зона", x: 6.8, y: 3.6, phone: true, pri: 3 },
      { t: "Касса", x: 11.2, y: 3.15, phone: true, pri: 3 },
      { t: "Зона отдыха", x: 7.4, y: 7.15, phone: true, pri: 3 },
      { t: "Операционная", x: 11.2, y: 5.9, phone: false, pri: 2 }
    ];
    ROSTER.forEach(function (src) {
      ZONES.push({ t: src.desk, x: src.x + 0.15, y: src.y - 0.35, phone: false, pri: 1 });
    });
    var zoneNodes = ZONES.map(function (z) {
      var mark = document.createElement("i");
      mark.className = "ko-mark";
      var w = proj(z.x, z.y);
      mark.style.left = w.x + "px";
      mark.style.top = w.y + "px";
      sort.appendChild(mark);
      var el = document.createElement("span");
      el.className = "ko-zone";
      el.textContent = z.t;
      el.dataset.pri = String(z.pri);
      overlay.appendChild(el);
      return { mark: mark, el: el, t: z.t, phone: !!z.phone, pri: z.pri };
    });
    people.forEach(function (p) {
      var bub = document.createElement("span");
      bub.className = "ko-say";
      bub.style.display = "none";
      overlay.appendChild(bub);
      p.bub = bub;
    });
    var cashChip = document.createElement("div");
    cashChip.className = "ko-money";
    cashChip.textContent = "0 ₽";
    overlay.appendChild(cashChip);
    var cashMark = document.createElement("i");
    cashMark.className = "ko-mark";
    var cashPt = proj(CASH.x + 0.15, CASH.y - 0.15);
    cashMark.style.left = cashPt.x + "px";
    cashMark.style.top = cashPt.y + "px";
    sort.appendChild(cashMark);

    function openCard(p) {
      openPerson = p;
      card.hidden = false;
      cardName.textContent = p.name;
      cardLine.textContent = p.role + ": " + p.task;
      cardNow.textContent = "Сейчас: " + p.bubble;
    }

    function closeCard() {
      openPerson = null;
      card.hidden = true;
    }

    card.querySelector(".ko-detail-x").addEventListener("click", function (event) {
      event.stopPropagation();
      closeCard();
    });

    people.forEach(function (p) {
      p.el.addEventListener("click", function (event) {
        event.stopPropagation();
        openCard(p);
      });
    });

    document.addEventListener("click", function (event) {
      if (!openPerson) return;
      if (card.contains(event.target)) return;
      if (event.target.closest && event.target.closest(".ko-person")) return;
      closeCard();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeCard();
    });

    function stateText(p) {
      if (p.mode === "sit") return "в работе";
      if (p.mode === "cash") return "несёт в кассу";
      if (p.mode === "coffee") return "на кофе";
      if (p.mode === "board") return "у доски";
      if (p.mode === "handoff") return "передаёт папку";
      if (p.moving) return "идёт";
      return "готов";
    }

    function paintPlan() {
      var items = planEl.querySelectorAll("li");
      for (var i = 0; i < items.length; i++) items[i].classList.toggle("is-on", i === step);
      chipStep.textContent = STEPS[step];
    }

    function paintPanels() {
      var working = 0;
      people.forEach(function (p) {
        p.rowState.textContent = stateText(p);
        var now = p.mode === "sit" || p.mode === "cash" || p.mode === "handoff" || p.mode === "board";
        p.taskLi.classList.toggle("is-now", now);
        if (p.deskEl) p.deskEl.classList.toggle("is-live", p.mode === "sit");
        if (p.mode === "sit") working += 1;
      });
      chipTeam.textContent = "В работе: " + working;
    }

    function pulse(node) {
      if (!node) return;
      node.classList.remove("is-bump");
      void node.offsetWidth;
      node.classList.add("is-bump");
    }

    function paintMoney() {
      var text = fmt(shown);
      if (incomeEl.textContent !== text) incomeEl.textContent = text;
      if (cashChip.textContent !== text) cashChip.textContent = text;
    }

    function addReward(p) {
      money += p.pay;
      leads += Math.max(1, p.leads);
      doneN += 1;
      leadsEl.textContent = String(leads);
      doneEl.textContent = String(doneN);
      pulse(leadsEl);
      pulse(doneEl);
      pulse(incomeEl);
      pulse(cashChip);
    }

    function atTime(ms, fn) {
      later.push({ t: acc + ms, fn: fn });
    }

    function tickLater() {
      for (var i = later.length - 1; i >= 0; i--) {
        if (acc < later[i].t) continue;
        var fn = later[i].fn;
        later.splice(i, 1);
        fn();
      }
    }

    function flyCoins(p) {
      var a = proj(p.x, p.y);
      var b = proj(CASH.x, CASH.y);
      a.y -= 52;
      b.y -= 48;
      for (var i = 0; i < 5; i++) {
        var node = document.createElement("i");
        node.className = "ko-fly";
        node.style.opacity = "0";
        fx.appendChild(node);
        coins.push({
          el: node,
          ax: a.x + (i - 2) * 6,
          ay: a.y,
          bx: b.x + (i - 2) * 5,
          by: b.y,
          t: -i * 70,
          dur: 700
        });
      }
    }

    function tickCoins(dt) {
      for (var i = coins.length - 1; i >= 0; i--) {
        var c = coins[i];
        c.t += dt;
        if (c.t < 0) continue;
        var u = c.t / c.dur;
        if (u >= 1) {
          c.el.remove();
          coins.splice(i, 1);
          continue;
        }
        var x = c.ax + (c.bx - c.ax) * u;
        var y = c.ay + (c.by - c.ay) * u - Math.sin(Math.PI * u) * 36;
        c.el.style.opacity = u > 0.82 ? String(1 - (u - 0.82) / 0.18) : "1";
        c.el.style.left = x + "px";
        c.el.style.top = y + "px";
        c.el.style.transform = "translate(-50%, -50%) scale(" + (1 - u * 0.35) + ")";
      }
    }

    function schedule(p, ms, fn) {
      p.moving = false;
      p.wakeAt = acc + ms;
      p.wakeFn = fn;
    }

    function tickWakes() {
      for (var i = 0; i < people.length; i++) {
        var p = people[i];
        if (!p.wakeFn || acc < p.wakeAt) continue;
        var fn = p.wakeFn;
        p.wakeFn = null;
        if (p.hold > 0) {
          schedule(p, 280, fn);
          continue;
        }
        fn();
      }
    }

    var walkQueue = [];

    function movingCount() {
      var n = 0;
      for (var i = 0; i < people.length; i++) if (people[i].moving) n++;
      return n;
    }

    function releaseWalk() {
      while (walkQueue.length && movingCount() < 2) {
        var job = walkQueue.shift();
        job();
      }
    }

    function finishWalk(p) {
      p.moving = false;
      p.stuck = 0;
      var fn = p.after;
      p.after = null;
      if (fn) fn();
      releaseWalk();
    }

    function screenPx(x, y) {
      var p = proj(x, y);
      return { x: p.x * scale, y: p.y * scale };
    }

    function nearCount(x, y, self) {
      var n = 0;
      if (!(scale > 0)) return 0;
      var a = screenPx(x, y);
      for (var i = 0; i < people.length; i++) {
        var q = people[i];
        if (q === self) continue;
        var b = screenPx(q.x, q.y);
        if (Math.hypot(a.x - b.x, a.y - b.y) < 54) n++;
      }
      return n;
    }

    function walk(p, pts, done) {
      function go() {
        p.wakeFn = null;
        p.path = dedupe(pts);
        p.after = done;
        p.stuck = 0;
        if (!p.path.length) {
          p.moving = false;
          p.after = null;
          if (done) done();
          releaseWalk();
          return;
        }
        var pt = p.path.shift();
        p.tx = pt.x;
        p.ty = pt.y;
        p.moving = true;
      }
      if (movingCount() < 2) go();
      else walkQueue.push(go);
    }

    function integrate(p, dt) {
      if (!p.moving) return;
      var dx = p.tx - p.x;
      var dy = p.ty - p.y;
      var dist = Math.hypot(dx, dy);
      var step = p.speed * dt / 1000;
      var nx = dist <= step || dist < 0.001 ? p.tx : p.x + dx / dist * step;
      var ny = dist <= step || dist < 0.001 ? p.ty : p.y + dy / dist * step;
      if (nearCount(nx, ny, p) >= 2 && (p.stuck || 0) < 90) {
        p.stuck = (p.stuck || 0) + 1;
        var side = p.stuck % 2 === 0 ? 0.28 : -0.28;
        var ax = p.x + side;
        var ay = p.y + (p.ty >= p.y ? 0.22 : -0.22);
        if (nearCount(ax, ay, p) < 2) {
          p.x = ax;
          p.y = ay;
        }
        return;
      }
      p.stuck = 0;
      if (dist <= step || dist < 0.001) {
        p.x = p.tx;
        p.y = p.ty;
        if (!p.path.length) finishWalk(p);
        else {
          var pt = p.path.shift();
          p.tx = pt.x;
          p.ty = pt.y;
        }
        return;
      }
      p.x = nx;
      p.y = ny;
      if (dist > 0.05) p.dir = (dx - dy) >= 0 ? 1 : -1;
    }

    function separate() {
      for (var i = 0; i < people.length; i++) {
        for (var j = i + 1; j < people.length; j++) {
          var a = people[i];
          var b = people[j];
          var dx = a.x - b.x;
          var dy = a.y - b.y;
          var dist = Math.hypot(dx, dy) || 0.0001;
          if (dist >= 0.92) continue;
          var push = Math.min(0.16, (0.92 - dist) * 0.45);
          var ux = dx / dist;
          var uy = dy / dist;
          var aSit = a.mode === "sit" && !a.moving;
          var bSit = b.mode === "sit" && !b.moving;
          if (aSit && bSit) continue;
          if (!aSit) {
            a.x += ux * push;
            a.y += uy * push;
          }
          if (!bSit) {
            b.x -= ux * push;
            b.y -= uy * push;
          }
        }
      }
      for (var k = 0; k < people.length; k++) {
        var p = people[k];
        if (p.x < 0.55) p.x = 0.55;
        if (p.x > 11.35) p.x = 11.35;
        if (p.y < 1.45) p.y = 1.45;
        if (p.y > 10.4) p.y = 10.4;
      }
    }

    function goSit(p, done) {
      p.prop = null;
      p.mode = "walk";
      p.bubble = "Готов к работе";
      walk(p, route(p, p.seat), function () {
        p.mode = "sit";
        p.bubble = "В работе";
        if (done) done();
      });
    }

    var cashQ = [];

    function pumpCash() {
      if (cashLock || !cashQ.length) return;
      var job = cashQ.shift();
      var p = job.p;
      cashLock = true;
      p.prop = "coins";
      p.mode = "cash";
      p.bubble = "Несу в кассу";
      var spot = SLOTS[p.slot];
      walk(p, route(p, spot), function () {
        flyCoins(p);
        atTime(560, function () {
          addReward(p);
          cashLock = false;
          p.prop = null;
          if (job.done) job.done();
          pumpCash();
        });
      });
    }

    function goCash(p, done) {
      cashQ.push({ p: p, done: done });
      pumpCash();
    }

    function goCoffee(p, done) {
      if (coffeeBusy) {
        if (done) done();
        return;
      }
      coffeeBusy = true;
      p.prop = null;
      p.mode = "coffee";
      p.bubble = "Перерыв на кофе";
      walk(p, route(p, COFFEE), function () {
        schedule(p, 2100, function () {
          coffeeBusy = false;
          if (done) done();
        });
      });
    }

    function goBoard(p, done) {
      if (boardBusy) {
        if (done) done();
        return;
      }
      boardBusy = true;
      p.prop = null;
      p.mode = "board";
      p.bubble = "У доски";
      walk(p, route(p, BOARD), function () {
        schedule(p, 1600, function () {
          boardBusy = false;
          if (done) done();
        });
      });
    }

    function goHandoff(p, done) {
      if (link) {
        if (done) done();
        return;
      }
      var mate = null;
      for (var i = 0; i < people.length; i++) {
        if (people[i] !== p && people[i].mode === "sit" && !people[i].moving) mate = people[i];
      }
      if (!mate) {
        if (done) done();
        return;
      }
      mate.hold += 1;
      p.mode = "handoff";
      p.prop = "folder";
      p.bubble = "Передаю папку";
      link = { a: p, b: mate };
      walk(p, route(p, { x: mate.seat.x + 0.9, y: mate.seat.y + 0.15 }), function () {
        schedule(p, 1100, function () {
          if (link && link.a === p) link = null;
          mate.hold = Math.max(0, mate.hold - 1);
          p.prop = null;
          if (done) done();
        });
      });
    }

    function afterPay(p) {
      if (Math.random() < 0.4) {
        goCoffee(p, function () { cycle(p); });
        return;
      }
      p.mode = "ready";
      p.bubble = "Готов к работе";
      p.prop = null;
      walk(p, route(p, { x: p.seat.x + 0.45, y: Math.min(8.05, p.seat.y + 0.35) }), function () {
        schedule(p, 650, function () { cycle(p); });
      });
    }

    function cycle(p) {
      goSit(p, function () {
        schedule(p, 2400 + Math.random() * 1200, function () {
          var roll = Math.random();
          var next = function () { goCash(p, function () { afterPay(p); }); };
          if (roll < 0.34) goHandoff(p, next);
          else if (roll < 0.55) goBoard(p, next);
          else next();
        });
      });
    }

    var nextBeat = 2800;

    function deliver(p, done) {
      flyCoins(p);
      atTime(420, function () {
        addReward(p);
        p.prop = null;
        if (done) done();
      });
    }

    function errand(p) {
      if (p.moving || p.busy) return;
      p.busy = true;
      var home = function () {
        goSit(p, function () { p.busy = false; });
      };
      var pay = function () { goCash(p, home); };
      if (Math.random() < 0.45) goHandoff(p, pay);
      else pay();
    }

    function beat() {
      if (acc < nextBeat) return;
      nextBeat = acc + 3000 + Math.random() * 2000;
      var seated = [];
      for (var i = 0; i < people.length; i++) {
        var p = people[i];
        if (!p.busy && !p.moving && p.mode === "sit") seated.push(p);
      }
      if (!seated.length) {
        nextBeat = acc + 500;
        return;
      }
      errand(seated[Math.floor(Math.random() * seated.length)]);
    }

    function bootScenes() {
      people.forEach(function (p) {
        p.x = p.seat.x;
        p.y = p.seat.y;
        p.mode = "sit";
        p.bubble = "В работе";
        p.moving = false;
        p.prop = null;
        p.busy = false;
      });
      var first = people[0];
      var spot = SLOTS[first.slot];
      first.x = spot.x - 1.5;
      first.y = spot.y;
      first.busy = true;
      first.mode = "cash";
      first.bubble = "Несу в кассу";
      first.prop = "coins";
      walk(first, [{ x: spot.x, y: spot.y }], function () {
        deliver(first, function () {
          goSit(first, function () { first.busy = false; });
        });
      });
    }

    function bootStill() {
      people.forEach(function (p) {
        p.x = p.seat.x;
        p.y = p.seat.y;
        p.mode = "sit";
        p.bubble = "В работе";
        p.moving = false;
        p.prop = null;
        p.wakeFn = null;
      });
    }

    function paintPeople() {
      for (var i = 0; i < people.length; i++) {
        var p = people[i];
        var w = proj(p.x, p.y);
        p.el.style.left = w.x + "px";
        p.el.style.top = w.y + "px";
        p.el.style.zIndex = String(Math.round(proj(p.x, p.y).y));
        p.el.classList.toggle("is-walk", !!p.moving && p.mode !== "sit");
        p.el.classList.toggle("is-sit", p.mode === "sit" && !p.moving);
        p.el.classList.toggle("is-folder", p.prop === "folder");
        p.el.classList.toggle("is-coins", p.prop === "coins");
        if (p.face) {
          p.face.setAttribute("transform", p.dir < 0 ? "translate(96 0) scale(-1 1)" : "");
        }
        if (openPerson === p && p.shown !== p.bubble) cardNow.textContent = "Сейчас: " + p.bubble;
        p.shown = p.bubble;
      }
      layoutFloats();
      if (link) {
        var A = proj(link.a.x, link.a.y);
        var B = proj(link.b.x, link.b.y);
        dash.setAttribute("d", "M " + A.x.toFixed(1) + " " + (A.y - 72).toFixed(1) + " L " + B.x.toFixed(1) + " " + (B.y - 78).toFixed(1));
      } else if (dash.getAttribute("d")) {
        dash.setAttribute("d", "");
      }
    }

    function boxesOverlap(a, b) {
      return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    }

    function headBox(el) {
      var r = el.getBoundingClientRect();
      return { left: r.left + 4, right: r.right - 4, top: r.top, bottom: r.top + r.height * 0.46 };
    }

    function layoutFloats() {
      var sr = stage.getBoundingClientRect();
      if (!sr.width) return;
      var phone = sr.width < 520;
      zoneNodes.forEach(function (z) {
        var show = phone ? z.phone : true;
        z.el.style.display = show ? "block" : "none";
        z.el.style.visibility = "visible";
        if (!show) return;
        var r = z.mark.getBoundingClientRect();
        z.el.style.left = (r.left + r.width / 2 - sr.left) + "px";
        z.el.style.top = (r.top + r.height / 2 - sr.top) + "px";
      });
      var cashR = cashMark.getBoundingClientRect();
      cashChip.style.display = "block";
      cashChip.style.visibility = "visible";
      cashChip.style.left = (cashR.left + cashR.width / 2 - sr.left) + "px";
      cashChip.style.top = (cashR.top - sr.top - 10) + "px";
      var rank = { cash: 5, handoff: 4, coffee: 3, board: 3, walk: 2 };
      var chosen = people.filter(function (p) { return p.moving && rank[p.mode]; }).sort(function (a, b) {
        return rank[b.mode] - rank[a.mode];
      }).slice(0, 2);
      people.forEach(function (p) { p.bub.style.display = "none"; });
      chosen.forEach(function (p) {
        var r = p.el.getBoundingClientRect();
        p.bub.style.display = "block";
        p.bub.style.visibility = "visible";
        p.bub.textContent = p.bubble;
        p.bub.style.left = (r.left + r.width / 2 - sr.left) + "px";
        p.bub.style.top = (r.top - sr.top - 6) + "px";
        var box = p.bub.getBoundingClientRect();
        if (box.top < sr.top + 4) p.bub.style.top = ((parseFloat(p.bub.style.top) || 0) + (sr.top + 4 - box.top)) + "px";
        box = p.bub.getBoundingClientRect();
        if (box.left < sr.left + 4) p.bub.style.left = ((parseFloat(p.bub.style.left) || 0) + (sr.left + 4 - box.left)) + "px";
        box = p.bub.getBoundingClientRect();
        if (box.right > sr.right - 4) p.bub.style.left = ((parseFloat(p.bub.style.left) || 0) - (box.right - sr.right + 4)) + "px";
      });
      var heads = people.map(function (p) { return headBox(p.el); });
      function hits(box, list) {
        for (var i = 0; i < list.length; i++) {
          if (boxesOverlap(box, list[i])) return true;
        }
        return false;
      }
      var kept = [];
      var moneyBox = cashChip.getBoundingClientRect();
      kept.push(moneyBox);
      chosen.forEach(function (p) {
        var box = p.bub.getBoundingClientRect();
        if (hits(box, heads) || hits(box, kept)) {
          p.bub.style.display = "none";
          return;
        }
        kept.push(box);
      });
      var obstacles = [];
      var bodies = sort.querySelectorAll(".ko-furn, .ko-person");
      for (var bi = 0; bi < bodies.length; bi++) {
        var br = bodies[bi].getBoundingClientRect();
        obstacles.push({ left: br.left - 3, right: br.right + 3, top: br.top - 3, bottom: br.bottom + 3 });
      }
      function placeClear(el, x, y, hard) {
        var shifts = [[0, 0], [0, 22], [0, -22], [-40, 12], [40, 12], [0, 44], [-64, 0], [64, 0], [0, 66]];
        for (var s = 0; s < shifts.length; s++) {
          el.style.left = (x + shifts[s][0]) + "px";
          el.style.top = (y + shifts[s][1]) + "px";
          el.style.visibility = "visible";
          var box = el.getBoundingClientRect();
          var outside = box.top < sr.top + 2 || box.bottom > sr.bottom - 2 || box.left < sr.left + 2 || box.right > sr.right - 2;
          if (outside || hits(box, obstacles) || hits(box, kept)) continue;
          kept.push(box);
          return;
        }
        if (hard) {
          for (var gy = 18; gy < sr.height - 18; gy += 22) {
            for (var gx = 24; gx < sr.width - 24; gx += 28) {
              el.style.left = gx + "px";
              el.style.top = gy + "px";
              var scan = el.getBoundingClientRect();
              var out = scan.top < sr.top + 2 || scan.bottom > sr.bottom - 2 || scan.left < sr.left + 2 || scan.right > sr.right - 2;
              if (out || hits(scan, obstacles) || hits(scan, kept)) continue;
              kept.push(scan);
              return;
            }
          }
        }
        el.style.visibility = "hidden";
      }
      var labels = zoneNodes.filter(function (z) { return z.el.style.display !== "none"; });
      labels.sort(function (a, b) { return b.pri - a.pri; });
      labels.forEach(function (z) {
        placeClear(z.el, parseFloat(z.el.style.left) || 0, parseFloat(z.el.style.top) || 0, z.pri >= 3);
      });
    }

    function contentBox() {
      var minX = 1e9;
      var minY = 1e9;
      var maxX = -1e9;
      var maxY = -1e9;
      function add(x, y, up, pad) {
        var p = proj(x, y);
        if (p.x - pad < minX) minX = p.x - pad;
        if (p.x + pad > maxX) maxX = p.x + pad;
        if (p.y - up < minY) minY = p.y - up;
        if (p.y + 28 > maxY) maxY = p.y + 28;
      }
      for (var i = 0; i < people.length; i++) add(people[i].seat.x, people[i].seat.y, 150, 36);
      add(CASH.x, CASH.y, 120, 48);
      add(BOARD.x, BOARD.y, 150, 56);
      add(COFFEE.x, COFFEE.y, 90, 36);
      return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
    }

    function layout() {
      var w = stage.clientWidth;
      if (!w) return;
      narrow = w < 740;
      var box = contentBox();
      bounds = box;
      scale = (w * 0.85) / box.w;
      if (scale < 0.2) scale = 0.2;
      var sceneH = Math.ceil(box.h * scale / 0.85);
      stage.style.height = sceneH + "px";
      var natural = 148 * scale;
      var pscale = 1;
      if (narrow && natural < 112) pscale = Math.min(1.25, 112 / natural);
      var ox = (w - box.w * scale) / 2 - box.x * scale;
      var oy = (sceneH - box.h * scale) / 2 - box.y * scale;
      world.style.transform = "translate(" + ox + "px," + oy + "px) scale(" + scale + ")";
      world.style.setProperty("--ko", String(scale));
      world.style.setProperty("--pscale", String(pscale));
      layoutFloats();
    }

    function frame(t) {
      if (!running) return;
      if (!lastT) lastT = t;
      var dt = t - lastT;
      lastT = t;
      if (dt > 34) dt = 34;
      if (dt < 0) dt = 0;
      acc += dt;
      if (acc >= nextStepAt) {
        step = (step + 1) % STEPS.length;
        nextStepAt = acc + 8000;
        paintPlan();
      }
      for (var i = 0; i < people.length; i++) integrate(people[i], dt);
      separate();
      beat();
      tickWakes();
      tickLater();
      tickCoins(dt);
      var diff = money - shown;
      if (Math.abs(diff) <= 1) shown = money;
      else shown += diff * Math.min(1, dt / 220);
      paintMoney();
      paintPeople();
      paintPanels();
      layoutFloats();
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduce) return;
      running = true;
      root.classList.remove("is-paused");
      lastT = 0;
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      if (!running) return;
      running = false;
      root.classList.add("is-paused");
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    function sync() {
      if (inView && !document.hidden && !reduce) start();
      else stop();
    }

    if (reduce) bootStill();
    else bootScenes();
    paintPlan();
    paintPeople();
    paintPanels();
    paintMoney();

    if ("ResizeObserver" in window) new ResizeObserver(layout).observe(stage);
    window.addEventListener("resize", layout);
    layout();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        inView = entries.some(function (entry) { return entry.isIntersecting && entry.intersectionRatio >= 0.12; });
        sync();
      }, { threshold: [0, 0.12, 0.3, 0.6] }).observe(stage);
    } else {
      inView = true;
      sync();
    }
    document.addEventListener("visibilitychange", sync);

    var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function onMotion() {
      reduce = motion.matches;
      root.classList.toggle("is-still", reduce);
      if (reduce) {
        stop();
        later = [];
        coins.forEach(function (c) { c.el.remove(); });
        coins = [];
        link = null;
        people.forEach(function (p) {
          p.wakeFn = null;
          p.after = null;
          p.path = [];
          p.moving = false;
          p.hold = 0;
          p.prop = null;
        });
        bootStill();
        paintPeople();
        paintPanels();
        layout();
      } else {
        bootScenes();
        sync();
      }
    }
    if (motion.addEventListener) motion.addEventListener("change", onMotion);
  }

  function boot() {
    var nodes = document.querySelectorAll("[data-kliq-office]");
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
