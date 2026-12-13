/* Живой офис. Сам ходит и работает. Нажатие только открывает роль.
   Суммы на сцене условные. */
(function () {
  var root = document.querySelector("[data-oa]");
  if (!root) return;
  var stage = root.querySelector("[data-stage]");
  var detail = root.querySelector("[data-detail]");
  if (!stage) return;

  var look = root.getAttribute("data-look") || "a";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var narrow = window.matchMedia("(max-width: 720px)");

  var SEATS = [150, 370, 600, 830, 1050];
  var FLOOR = 392;
  var PEOPLE = [
    { id: "strat", name: "Стратегия", detail: "Собирает план и порядок работ на месяц." },
    { id: "smm", name: "Соцсети", detail: "Готовит текст и порядок публикаций." },
    { id: "seo", name: "Поиск", detail: "Правит структуру страниц под поиск." },
    { id: "maps", name: "Карты", detail: "Обновляет карточку и ответы." },
    { id: "des", name: "Дизайн", detail: "Собирает макет публикации." }
  ];
  var ASKS = ["Новая задача", "Вопрос с Карты", "Текст на правку", "Фото для карточки", "Правка плана"];
  var PAYS = ["+ 800 ₽", "+ 1 200 ₽", "+ 2 400 ₽", "+ 900 ₽", "+ 1 800 ₽"];

  function room() {
    if (look === "b") {
      return '<ellipse class="glow-floor" cx="600" cy="430" rx="520" ry="70"/>' +
        '<rect class="win" x="180" y="48" width="280" height="150" rx="80"/>' +
        '<rect class="win soft" x="760" y="70" width="200" height="110" rx="55"/>' +
        seatsDesks("soft");
    }
    if (look === "c") {
      var grid = "";
      for (var i = 0; i < 13; i++) grid += '<line class="grid" x1="' + (i * 100) + '" y1="0" x2="' + (i * 100) + '" y2="520"/>';
      for (var j = 0; j < 6; j++) grid += '<line class="grid" x1="0" y1="' + (j * 104) + '" x2="1200" y2="' + (j * 104) + '"/>';
      return grid + '<rect class="bar" x="0" y="0" width="8" height="520"/>' + seatsDesks("flat");
    }
    return '<line class="floor" x1="70" y1="430" x2="1130" y2="430"/>' +
      '<rect class="win" x="160" y="56" width="220" height="130"/>' +
      '<line class="mullion" x1="270" y1="56" x2="270" y2="186"/>' +
      seatsDesks("line");
  }

  function seatsDesks(kind) {
    return SEATS.map(function (x) {
      if (kind === "line") return '<line class="desk" x1="' + (x - 54) + '" y1="348" x2="' + (x + 54) + '" y2="348"/>';
      if (kind === "soft") return '<rect class="desk" x="' + (x - 58) + '" y="332" width="116" height="18" rx="9"/>';
      return '<rect class="desk" x="' + (x - 50) + '" y="336" width="100" height="10"/>';
    }).join("");
  }

  function person(p, index) {
    var accent = index === 0 ? " accent" : "";
    return '<g class="person' + accent + '" data-id="' + p.id + '" tabindex="0" role="button" aria-label="' + p.name + '. Нажмите, чтобы прочитать роль">' +
      '<circle class="hit" cx="0" cy="-48" r="78"/>' +
      '<ellipse class="shadow" cx="0" cy="2" rx="22" ry="6"/>' +
      '<g class="bob">' +
      '<rect class="leg" x="-10" y="-34" width="6" height="32" rx="3"/>' +
      '<rect class="leg" x="4" y="-34" width="6" height="32" rx="3"/>' +
      '<rect class="body" x="-13" y="-78" width="26" height="46" rx="10"/>' +
      '<circle class="head" cx="0" cy="-90" r="12"/>' +
      '<rect class="arm" x="-20" y="-70" width="40" height="5" rx="2.5"/>' +
      "</g></g>";
  }

  stage.innerHTML = '<svg class="room" viewBox="0 0 1200 520" role="img" aria-label="Офис команды KLIQ">' +
    '<g class="room-art">' + room() + "</g>" +
    '<g class="people">' + PEOPLE.map(person).join("") + "</g></svg>";

  var nodes = [].slice.call(stage.querySelectorAll(".person"));
  var state = PEOPLE.map(function (p, i) {
    return {
      id: p.id,
      name: p.name,
      detail: p.detail,
      el: nodes[i],
      x: SEATS[i],
      y: FLOOR,
      from: SEATS[i],
      to: SEATS[i],
      t: 1,
      mode: "work",
      until: 0,
      dir: 1
    };
  });

  function place(s) {
    s.el.setAttribute("transform", "translate(" + s.x.toFixed(1) + " " + s.y.toFixed(1) + ") scale(" + s.dir + " 1)");
  }
  state.forEach(place);

  function say(s) {
    if (!detail) return;
    detail.textContent = s.name + ". " + s.detail;
  }

  nodes.forEach(function (el, i) {
    function open() { say(state[i]); }
    el.addEventListener("click", open);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
  });

  function pop(s, text, kind) {
    var node = document.createElement("p");
    node.className = "pop " + kind;
    node.textContent = text;
    var left = Math.max(12, Math.min(82, (s.x / 1200) * 100));
    node.style.left = left + "%";
    node.style.top = "18%";
    stage.appendChild(node);
    requestAnimationFrame(function () { node.classList.add("on"); });
    setTimeout(function () {
      node.classList.remove("on");
      node.classList.add("off");
      setTimeout(function () { node.remove(); }, 420);
    }, 1500);
  }

  var visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }, { threshold: 0.15 }).observe(stage);
  }

  if (reduce) {
    state.forEach(function (s) {
      s.el.classList.add("work");
      place(s);
    });
    if (detail) detail.textContent = "Сцена без движения. Нажмите на человека, чтобы прочитать роль.";
    return;
  }

  var last = 0;
  var nextPop = 1600;
  function frame(now) {
    if (!last) last = now;
    var dt = Math.min(40, now - last);
    last = now;
    if (visible && !document.hidden) {
      state.forEach(function (s) {
        if (s.mode === "walk") {
          s.t += dt / (look === "c" ? 900 : look === "b" ? 1600 : 1300);
          if (s.t >= 1) {
            s.t = 1;
            s.x = s.to;
            s.mode = "work";
            s.until = now + 1700 + Math.random() * 1200;
            s.el.classList.remove("walk");
            s.el.classList.add("work");
          } else {
            var e = s.t < 0.5 ? 2 * s.t * s.t : 1 - Math.pow(-2 * s.t + 2, 2) / 2;
            s.x = s.from + (s.to - s.from) * e;
            s.y = FLOOR + (look === "b" ? Math.sin(s.t * Math.PI) * -10 : 0);
          }
          place(s);
        } else if (now > s.until) {
          var home = SEATS[state.indexOf(s)];
          var lane = [home - 80, home, home + 80];
          var next = lane[Math.floor(Math.random() * lane.length)];
          if (Math.abs(next - s.x) < 24) next = next === home ? home + 80 : home;
          s.from = s.x;
          s.to = next;
          s.dir = next >= s.x ? 1 : -1;
          s.t = 0;
          s.mode = "walk";
          s.y = FLOOR;
          s.el.classList.remove("work");
          s.el.classList.add("walk");
        }
      });
      if (now > nextPop) {
        var who = state[Math.floor(Math.random() * state.length)];
        if (Math.random() < 0.55) pop(who, PAYS[Math.floor(Math.random() * PAYS.length)], "money");
        else pop(who, ASKS[Math.floor(Math.random() * ASKS.length)], "req");
        nextPop = now + (narrow.matches ? 2600 : 1900) + Math.random() * 1400;
      }
    }
    requestAnimationFrame(frame);
  }

  state.forEach(function (s, i) {
    s.until = performance.now() + 400 + i * 500;
    s.el.classList.add("work");
  });
  requestAnimationFrame(frame);
})();
