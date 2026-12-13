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

  var CASH = { x: 9.75, y: 3.2 };
  var BOARD = { x: 9.4, y: 2.45 };
  var COFFEE = { x: 9.2, y: 7.5 };
  var SLOTS = [
    { x: 8.5, y: 4.65 },
    { x: 8.3, y: 5.55 },
    { x: 9.2, y: 5.85 }
  ];

  var ROSTER = [
    { id: "strat", name: "Марина", role: "Стратег", desk: "Стратег", task: "собирает план на месяц", title: "План на месяц", pay: 2400, leads: 1, shirt: "#F7F4EF", skin: "#F0CDB4", hair: "#3A2A24", style: "bun", x: 1.7, y: 2.15, screen: "lines" },
    { id: "edit", name: "Илья", role: "Редактор", desk: "Редактор", task: "пишет пост для ВКонтакте", title: "Пост для ВКонтакте", pay: 1800, leads: 1, shirt: "#0B3EE9", skin: "#E4B48C", hair: "#241C18", style: "short", x: 4.2, y: 2.15, screen: "lines" },
    { id: "design", name: "Софья", role: "Дизайнер", desk: "Дизайнер", task: "делает обложку", title: "Обложка", pay: 1600, leads: 0, shirt: "#F6F2EC", skin: "#C48A62", hair: "#2A211C", style: "bob", x: 6.7, y: 2.15, screen: "layout" },
    { id: "ads", name: "Кира", role: "Реклама", desk: "Реклама", task: "собирает макеты объявлений", title: "Макеты объявлений", pay: 3200, leads: 1, shirt: "#FFFFFF", skin: "#F0CDB4", hair: "#4A3428", style: "crop", x: 1.7, y: 4.4, screen: "line" },
    { id: "analytics", name: "Павел", role: "Аналитик", desk: "Аналитика", task: "смотрит, откуда приходят люди", title: "Откуда приходят люди", pay: 2100, leads: 1, shirt: "#E7E4DE", skin: "#8D5A3C", hair: "#5C564E", style: "short", glasses: true, x: 4.2, y: 4.4, screen: "bars" },
    { id: "sales", name: "Артём", role: "Продажи", desk: "Продажи", task: "отвечает клиенту", title: "Ответ клиенту", pay: 4500, leads: 2, shirt: "#0C0D0F", skin: "#E4B48C", hair: "#1A1614", style: "crop", x: 6.7, y: 4.4, screen: "lines" }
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
    var pts = [];
    var a = nearestGap(from.x);
    var b = nearestGap(to.x);
    if (from.y < LANE - 0.2) {
      pts.push({ x: a, y: from.y });
      pts.push({ x: a, y: LANE });
    } else if (Math.abs(from.y - LANE) > 0.35) {
      pts.push({ x: from.x, y: LANE });
    }
    var cx = pts.length ? pts[pts.length - 1].x : from.x;
    if (Math.abs(cx - b) > 0.16) pts.push({ x: b, y: LANE });
    if (to.y < LANE - 0.2) {
      pts.push({ x: b, y: to.y });
      pts.push({ x: to.x, y: to.y });
    } else {
      pts.push({ x: to.x, y: to.y });
    }
    return dedupe(pts);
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
    parts.push('<ellipse cx="' + shadow.x + '" cy="' + (shadow.y + 24) + '" rx="430" ry="150" fill="rgba(12,13,15,0.06)"/>');

    var slab = [proj(0, 0), proj(12, 0), proj(12, 9), proj(0, 9)];
    parts.push('<polygon points="' + poly(slab) + '" fill="#F4EEE6"/>');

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

    parts.push(wallStrip(0, 0, 12, 0, 118, "#FBF9F6"));
    parts.push(wallStrip(0, 0, 0, 9, 118, "#F1EBE4"));
    parts.push(wallStrip(0, 0, 12, 0, 14, "#E7E0D8"));
    parts.push(wallStrip(0, 0, 0, 9, 14, "#DDD4CA"));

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

    var rug = proj(4.2, 4.6);
    parts.push('<ellipse cx="' + rug.x + '" cy="' + rug.y + '" rx="250" ry="78" fill="rgba(255,255,255,0.38)"/>');
    var rest = proj(10.2, 7.2);
    parts.push('<ellipse cx="' + rest.x + '" cy="' + rest.y + '" rx="120" ry="42" fill="rgba(255,255,255,0.28)"/>');

    function label(text, x, y) {
      var p = proj(x, y);
      return '<text x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '" text-anchor="middle" font-family="Inter,sans-serif" font-size="18" font-weight="700" fill="rgba(12,13,15,0.42)">' + text + "</text>";
    }
    parts.push(label("Рабочая зона", 4.1, 6.35));
    parts.push(label("Операционная", 10.3, 5.15));
    parts.push(label("Зона отдыха", 10.6, 8.15));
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
      '<svg viewBox="0 0 150 128" width="150" height="128" aria-hidden="true">' +
      '<ellipse cx="78" cy="118" rx="48" ry="8" fill="rgba(12,13,15,0.12)"/>' +
      '<polygon points="24,70 78,48 132,70 78,92" fill="#F6EBDF"/>' +
      '<polygon points="78,92 132,70 132,102 78,124" fill="#E4D0BC"/>' +
      '<polygon points="24,70 78,92 78,124 24,102" fill="#D7C0AA"/>' +
      '<ellipse class="glow" cx="92" cy="40" rx="34" ry="18" fill="#0B3EE9"/>' +
      '<polygon points="70,34 108,20 118,40 80,54" fill="#16181D"/>' +
      '<polygon points="74,36 104,24 112,40 82,52" fill="#0B3EE9"/>' +
      art +
      '<polygon points="86,78 108,68 116,76 94,86" fill="#2A2E34"/>' +
      "</svg>";
  }

  function chairSvg() {
    return '' +
      '<svg viewBox="0 0 78 70" width="78" height="70" aria-hidden="true">' +
      '<ellipse cx="39" cy="62" rx="22" ry="6" fill="rgba(12,13,15,0.12)"/>' +
      '<path d="M16 46 Q18 18 39 14 Q60 18 62 46 L54 48 Q39 40 24 48 Z" fill="#F7F4EF"/>' +
      '<ellipse cx="39" cy="50" rx="20" ry="9" fill="#E7E1D8"/>' +
      '<path d="M22 50 L18 64 M56 50 L60 64" stroke="#CDBBA8" stroke-width="3" stroke-linecap="round"/>' +
      "</svg>";
  }

  function cashSvg() {
    return '' +
      '<svg viewBox="0 0 170 140" width="170" height="140" aria-hidden="true">' +
      '<ellipse cx="86" cy="128" rx="58" ry="9" fill="rgba(12,13,15,0.13)"/>' +
      '<polygon points="22,78 86,52 150,78 86,104" fill="#F3E6D6"/>' +
      '<polygon points="86,104 150,78 150,112 86,138" fill="#E2CBB6"/>' +
      '<polygon points="22,78 86,104 86,138 22,112" fill="#D5BEA6"/>' +
      '<rect x="58" y="18" width="74" height="36" rx="8" fill="#0C0D0F"/>' +
      '<circle cx="118" cy="92" r="10" fill="#FF5B02"/>' +
      '<circle cx="118" cy="92" r="6" fill="none" stroke="#fff" stroke-width="1.4"/>' +
      "</svg>";
  }

  function boardSvg() {
    return '' +
      '<svg viewBox="0 0 188 150" width="188" height="150" aria-hidden="true">' +
      '<ellipse cx="94" cy="142" rx="50" ry="7" fill="rgba(12,13,15,0.1)"/>' +
      '<rect x="24" y="18" width="140" height="92" rx="12" fill="#FBF9F6"/>' +
      '<rect x="24" y="18" width="140" height="92" rx="12" fill="none" stroke="rgba(12,13,15,0.12)" stroke-width="2"/>' +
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
    if (style === "bob") return '<path d="M27 34 Q24 16 40 14 Q58 16 54 36 Q50 22 40 22 Q32 22 28 34 Z" fill="' + color + '"/>';
    if (style === "bun") return '<path d="M28 32 Q26 16 40 15 Q54 16 52 32 Q48 22 40 21 Q32 22 28 32 Z" fill="' + color + '"/><circle cx="23" cy="30" r="5.5" fill="' + color + '"/>';
    if (style === "crop") return '<path d="M28 30 Q27 16 40 15 Q54 17 52 29 Q47 21 40 21 Q33 21 29 30 Z" fill="' + color + '"/>';
    return '<path d="M27 32 Q25 15 40 14 Q57 16 54 30 L49 25 Q40 20 30 27 Z" fill="' + color + '"/>';
  }

  function eyes(glasses) {
    var e = '<circle cx="47" cy="32" r="1.15" fill="#1C1E22"/><circle cx="53" cy="31.5" r="1.05" fill="#1C1E22"/>';
    if (glasses) {
      e += '<circle cx="47" cy="32" r="3.3" fill="none" stroke="#1C1E22" stroke-width="0.9"/>';
      e += '<circle cx="54" cy="31.6" r="3.2" fill="none" stroke="#1C1E22" stroke-width="0.9"/>';
      e += '<path d="M50.3 32.1 H51.2" stroke="#1C1E22" stroke-width="0.9"/>';
    }
    return e;
  }

  function personSvg(p) {
    var hair = hairPath(p.style, p.hair);
    var eye = eyes(p.glasses);
    return '' +
      '<svg viewBox="0 0 80 120" width="78" height="117" aria-hidden="true">' +
      '<g class="ko-face">' +
      '<g class="pose-stand">' +
      '<ellipse cx="40" cy="114" rx="16" ry="5" fill="rgba(12,13,15,0.16)"/>' +
      '<g class="leg-a"><rect x="30" y="72" width="8" height="30" rx="4" fill="#2C3138"/><rect x="28" y="98" width="14" height="6" rx="2" fill="#1C1E22"/></g>' +
      '<g class="leg-b"><rect x="43" y="72" width="8" height="30" rx="4" fill="#3A4048"/><rect x="41" y="98" width="14" height="6" rx="2" fill="#1C1E22"/></g>' +
      '<g class="arm-a"><rect x="16" y="50" width="8" height="22" rx="4" fill="' + p.shirt + '"/></g>' +
      '<rect x="24" y="46" width="32" height="30" rx="9" fill="' + p.shirt + '"/>' +
      '<path d="M34 48 L40 56 L46 48" fill="none" stroke="' + p.skin + '" stroke-width="2"/>' +
      '<g class="arm-b"><rect x="52" y="50" width="8" height="20" rx="4" fill="' + p.skin + '"/></g>' +
      '<g class="prop folder"><rect x="56" y="58" width="16" height="12" rx="2" fill="#0B3EE9"/><rect x="56" y="58" width="16" height="4" fill="#FF5B02"/></g>' +
      '<g class="prop coins"><ellipse cx="62" cy="64" rx="9" ry="7" fill="#FF5B02"/><circle cx="58" cy="56" r="5" fill="#FF5B02" stroke="#fff" stroke-width="1.2"/></g>' +
      '<rect x="36" y="40" width="8" height="8" fill="' + p.skin + '"/>' +
      '<circle cx="40" cy="30" r="12" fill="' + p.skin + '"/>' +
      hair + eye +
      "</g>" +
      '<g class="pose-sit">' +
      '<ellipse cx="40" cy="114" rx="16" ry="5" fill="rgba(12,13,15,0.14)"/>' +
      '<path d="M18 100 Q40 114 64 96 L58 78 L22 80 Z" fill="#2C3138"/>' +
      '<rect x="22" y="50" width="34" height="32" rx="9" fill="' + p.shirt + '"/>' +
      '<g class="type-arms"><rect x="48" y="64" width="22" height="7" rx="3" fill="' + p.skin + '"/><rect x="14" y="66" width="16" height="6" rx="3" fill="' + p.skin + '"/></g>' +
      '<rect x="36" y="44" width="8" height="8" fill="' + p.skin + '"/>' +
      '<circle cx="40" cy="32" r="12" fill="' + p.skin + '"/>' +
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
          '<div class="ko-stage" data-stage><div class="ko-world" data-world></div></div>' +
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

    root.querySelectorAll("[data-link]").forEach(function (a) {
      var key = a.getAttribute("data-link");
      a.href = links[key] || "#";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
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
      node.style.zIndex = String(12 + Math.round((x + y) * 10));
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
      node.style.zIndex = String(12 + Math.round((x + y) * 10));
      sort.appendChild(node);
    }

    addFurn(boardSvg(), 9.55, 1.55);
    addFurn(coffeeSvg() + '<div class="ko-tag">Кофе</div>', COFFEE.x, COFFEE.y + 0.15);
    addFurn(sofaSvg(), 11.15, 7.35);
    addPlant(0.85, 6.55);
    addPlant(8.15, 7.85);
    addPlant(11.35, 5.9);

    var people = ROSTER.map(function (src, index) {
      var seat = { x: src.x + 0.22, y: src.y + 1.28 };
      addFurn(chairSvg(), seat.x, seat.y + 0.08);
      var deskEl = addFurn(deskSvg(src.screen) + '<div class="ko-tag">' + src.desk + "</div>", src.x + 0.12, src.y + 0.88, "ko-desk");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ko-person";
      btn.setAttribute("aria-label", src.name + ", " + src.role);
      btn.innerHTML = '<span class="ko-bubble"></span>' + personSvg(src);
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
        bubbleEl: btn.querySelector(".ko-bubble"),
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

    function measureBounds() {
      var minX = 1e9;
      var minY = 1e9;
      var maxX = -1e9;
      var maxY = -1e9;
      var nodes = sort.querySelectorAll(".ko-furn, .ko-person");
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var x = parseFloat(n.style.left) || 0;
        var y = parseFloat(n.style.top) || 0;
        var up = n.classList.contains("ko-person") ? 168 : 180;
        if (x - 78 < minX) minX = x - 78;
        if (x + 88 > maxX) maxX = x + 88;
        if (y - up < minY) minY = y - up;
        if (y + 28 > maxY) maxY = y + 28;
      }
      return {
        x: minX - 20,
        y: minY - 28,
        w: (maxX - minX) + 56,
        h: (maxY - minY) + 64
      };
    }

    var cashNode = addFurn(cashSvg() + '<div class="ko-cash-screen"><span data-cash>0 ₽</span></div><div class="ko-tag">Касса</div>', CASH.x, CASH.y + 0.35, "ko-cash");
    var cashEl = cashNode.querySelector("[data-cash]");

    var card = document.createElement("div");
    card.className = "ko-card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "false");
    card.innerHTML = '<button type="button" class="ko-card-x">Закрыть</button><p class="ko-card-name"></p><p class="ko-card-line"></p><p class="ko-card-now"></p>';
    document.body.appendChild(card);
    var cardName = card.querySelector(".ko-card-name");
    var cardLine = card.querySelector(".ko-card-line");
    var cardNow = card.querySelector(".ko-card-now");
    var openPerson = null;
    var cardRaf = 0;

    function placeCard(p) {
      if (window.innerWidth <= 800) {
        card.classList.add("is-sheet");
        card.style.left = "";
        card.style.top = "";
        return;
      }
      card.classList.remove("is-sheet");
      var rect = p.el.getBoundingClientRect();
      var width = card.offsetWidth || 280;
      var height = card.offsetHeight || 150;
      var left = rect.right + 12;
      if (left + width > window.innerWidth - 8) left = rect.left - width - 12;
      if (left < 8) left = 8;
      var top = rect.top - 8;
      if (top + height > window.innerHeight - 8) top = window.innerHeight - height - 8;
      if (top < 8) top = 8;
      card.style.left = left + "px";
      card.style.top = top + "px";
    }

    function trackCard() {
      if (!openPerson) return;
      placeCard(openPerson);
      cardRaf = requestAnimationFrame(trackCard);
    }

    function openCard(p) {
      openPerson = p;
      cardName.textContent = p.name;
      cardLine.textContent = p.role + ": " + p.task;
      cardNow.textContent = "Сейчас: " + p.bubble;
      card.classList.add("is-open");
      placeCard(p);
      if (!cardRaf) cardRaf = requestAnimationFrame(trackCard);
    }

    function closeCard() {
      openPerson = null;
      card.classList.remove("is-open");
      if (cardRaf) cancelAnimationFrame(cardRaf);
      cardRaf = 0;
    }

    card.querySelector(".ko-card-x").addEventListener("click", function (event) {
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
      if (cashEl.textContent !== text) cashEl.textContent = text;
    }

    function addReward(p) {
      money += p.pay;
      leads += p.leads;
      doneN += 1;
      leadsEl.textContent = String(leads);
      doneEl.textContent = String(doneN);
      pulse(leadsEl);
      pulse(doneEl);
      pulse(incomeEl);
      pulse(cashEl);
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

    function finishWalk(p) {
      p.moving = false;
      var fn = p.after;
      p.after = null;
      if (fn) fn();
    }

    function walk(p, pts, done) {
      p.wakeFn = null;
      p.path = dedupe(pts);
      p.after = done;
      if (!p.path.length) {
        p.moving = false;
        p.after = null;
        if (done) done();
        return;
      }
      var pt = p.path.shift();
      p.tx = pt.x;
      p.ty = pt.y;
      p.moving = true;
    }

    function integrate(p, dt) {
      if (!p.moving) return;
      var dx = p.tx - p.x;
      var dy = p.ty - p.y;
      var dist = Math.hypot(dx, dy);
      var step = p.speed * dt / 1000;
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
      p.x += dx / dist * step;
      p.y += dy / dist * step;
      if (dist > 0.05) p.dir = (dx - dy) >= 0 ? 1 : -1;
    }

    function separate() {
      for (var i = 0; i < people.length; i++) {
        for (var j = i + 1; j < people.length; j++) {
          var a = people[i];
          var b = people[j];
          if (!a.moving && !b.moving) continue;
          var dx = a.x - b.x;
          var dy = a.y - b.y;
          var dist = Math.hypot(dx, dy) || 0.0001;
          if (dist >= 0.46) continue;
          var push = Math.min(0.03, (0.46 - dist) * 0.2);
          var ux = dx / dist;
          var uy = dy / dist;
          if (a.moving) {
            a.x += ux * push;
            a.y += uy * push;
          }
          if (b.moving) {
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
        if (p.y > 8.2) p.y = 8.2;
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
      walk(p, route(p, { x: CASH.x - 0.15, y: CASH.y + 1.05 }), function () {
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

    function bootScenes() {
      var marina = byId.strat;
      var ilya = byId.edit;
      var sofia = byId.design;
      var kira = byId.ads;
      var pavel = byId.analytics;
      var artem = byId.sales;

      marina.x = marina.seat.x;
      marina.y = marina.seat.y;
      marina.mode = "sit";
      marina.bubble = "В работе";
      schedule(marina, 700, function () {
        goCash(marina, function () { afterPay(marina); });
      });

      sofia.x = sofia.seat.x;
      sofia.y = sofia.seat.y;
      sofia.mode = "sit";
      sofia.bubble = "В работе";
      sofia.hold = 1;
      schedule(sofia, 5600, function () { cycle(sofia); });

      artem.x = artem.seat.x;
      artem.y = artem.seat.y;
      artem.mode = "sit";
      artem.bubble = "В работе";
      schedule(artem, 3400, function () {
        goCash(artem, function () { afterPay(artem); });
      });

      ilya.x = 5.5;
      ilya.y = LANE;
      ilya.mode = "handoff";
      ilya.prop = "folder";
      ilya.bubble = "Передаю папку";
      link = { a: ilya, b: sofia };
      walk(ilya, route(ilya, { x: sofia.seat.x + 0.85, y: sofia.seat.y + 0.2 }), function () {
        schedule(ilya, 1800, function () {
          link = null;
          sofia.hold = Math.max(0, sofia.hold - 1);
          ilya.prop = null;
          goCash(ilya, function () { afterPay(ilya); });
        });
      });

      kira.x = COFFEE.x;
      kira.y = COFFEE.y;
      kira.mode = "coffee";
      kira.bubble = "Перерыв на кофе";
      coffeeBusy = true;
      schedule(kira, 2600, function () {
        coffeeBusy = false;
        kira.mode = "ready";
        kira.bubble = "Готов к работе";
        walk(kira, route(kira, { x: kira.seat.x + 0.35, y: kira.seat.y + 0.25 }), function () {
          schedule(kira, 500, function () { cycle(kira); });
        });
      });

      pavel.x = pavel.seat.x + 0.2;
      pavel.y = Math.min(8, pavel.seat.y + 0.45);
      pavel.mode = "ready";
      pavel.bubble = "Готов к работе";
      schedule(pavel, 700, function () {
        goBoard(pavel, function () {
          goSit(pavel, function () {
            schedule(pavel, 2200, function () {
              goCash(pavel, function () { afterPay(pavel); });
            });
          });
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
        p.el.style.zIndex = String(40 + Math.round((p.x + p.y) * 10));
        p.el.classList.toggle("is-walk", !!p.moving && p.mode !== "sit");
        p.el.classList.toggle("is-sit", p.mode === "sit" && !p.moving);
        p.el.classList.toggle("is-folder", p.prop === "folder");
        p.el.classList.toggle("is-coins", p.prop === "coins");
        var showBubble = true;
        if (narrow) {
          var rank = { cash: 6, handoff: 5, coffee: 4, board: 4, walk: 2, sit: 1, ready: 1 };
          var best = 0;
          var bestR = -1;
          for (var n = 0; n < people.length; n++) {
            var rr = rank[people[n].mode] || 0;
            if (rr > bestR) { bestR = rr; best = n; }
          }
          showBubble = i === best;
        }
        p.bubbleEl.style.visibility = showBubble ? "visible" : "hidden";
        if (p.face) {
          p.face.setAttribute("transform", p.dir < 0 ? "translate(80 0) scale(-1 1)" : "");
        }
        if (p.shown !== p.bubble) {
          p.bubbleEl.textContent = p.bubble;
          p.shown = p.bubble;
          if (openPerson === p) cardNow.textContent = "Сейчас: " + p.bubble;
        }
      }
      if (link) {
        var A = proj(link.a.x, link.a.y);
        var B = proj(link.b.x, link.b.y);
        dash.setAttribute("d", "M " + A.x.toFixed(1) + " " + (A.y - 72).toFixed(1) + " L " + B.x.toFixed(1) + " " + (B.y - 78).toFixed(1));
      } else if (dash.getAttribute("d")) {
        dash.setAttribute("d", "");
      }
    }

    function applyCam() {
      if (!bounds) return;
      var maxC = Math.max(0, bounds.w * scale - stage.clientWidth);
      var cam = 0;
      if (narrow && maxC > 24) {
        var span = Math.min(maxC, Math.max(48, maxC * 0.72));
        var wave = (!reduce && running) ? Math.max(0, Math.sin(acc / 6200)) : 0;
        cam = wave * span;
        if (cam > maxC) cam = maxC;
      }
      var x = -bounds.x * scale - cam;
      var y = -bounds.y * scale;
      world.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")";
    }

    function layout() {
      var w = stage.clientWidth;
      if (!w) return;
      if (!bounds) bounds = measureBounds();
      narrow = w < 740;
      var viewW = narrow ? Math.min(bounds.w, 520) : bounds.w;
      scale = w / viewW;
      var natural = 78 * scale;
      var pscale = 1;
      if (natural < 62) pscale = Math.min(1.6, 64 / natural);
      stage.style.height = Math.round(bounds.h * scale) + "px";
      world.style.setProperty("--ko", String(scale));
      world.style.setProperty("--pscale", String(pscale));
      applyCam();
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
      tickWakes();
      tickLater();
      tickCoins(dt);
      var diff = money - shown;
      if (Math.abs(diff) <= 1) shown = money;
      else shown += diff * Math.min(1, dt / 220);
      paintMoney();
      paintPeople();
      paintPanels();
      if (narrow) applyCam();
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
