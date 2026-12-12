/* Единственный игровой блок. Суммы на сцене условные.
   Картинка и зоны клика переключаются на 640px — так нарезаны сами файлы. */
(function () {
  var root = document.querySelector("[data-oa]");
  if (!root) return;

  var ROLES = [
    { id: "strat", name: "Стратег", fly: [{ t: "+ план", v: 1800 }, { t: "+ 2 400 ₽", v: 2400, m: 1 }, { t: "+ идея", v: 1500 }] },
    { id: "smm", name: "Соцсети", fly: [{ t: "+ пост", v: 2100 }, { t: "+ 5 800 ₽", v: 5800, m: 1 }, { t: "+ пост", v: 2100 }] },
    { id: "seo", name: "Сайт в Яндексе", fly: [{ t: "+ заявка", v: 3200 }, { t: "+ статья", v: 1900 }, { t: "+ 3 600 ₽", v: 3600, m: 1 }] },
    { id: "maps", name: "Яндекс Карты", fly: [{ t: "+ отзыв", v: 1700 }, { t: "+ заявка", v: 3200 }, { t: "+ 4 200 ₽", v: 4200, m: 1 }] },
    { id: "lead", name: "Руководитель проекта", fly: [{ t: "+ отчёт", v: 2600 }, { t: "+ 6 100 ₽", v: 6100, m: 1 }, { t: "+ план", v: 1800 }] },
    { id: "des", name: "Дизайнер", fly: [{ t: "+ дизайн", v: 2300 }, { t: "+ пост", v: 2100 }, { t: "+ 2 900 ₽", v: 2900, m: 1 }] }
  ];

  var MAP = {
    d: {
      img: root.getAttribute("data-desk") || "assets/office-a-desktop.jpg",
      strat: { b: [22, 16, 13, 36], mon: null },
      smm: { b: [70, 18, 13, 38], mon: null },
      seo: { b: [54, 16, 15, 35], mon: [50, 19, 14, 10] },
      maps: { b: [61, 42, 16, 36], mon: [61.6, 60.6, 5.0, 4.6] },
      lead: { b: [33, 26, 15, 36], mon: [42.2, 38.2, 5.6, 7.2] },
      des: { b: [16, 47, 17, 36], mon: [25, 50, 8, 9] }
    },
    m: {
      img: root.getAttribute("data-mob") || "assets/office-a-mobile.jpg",
      strat: { b: [28, 16, 20, 25], mon: null },
      smm: { b: [65, 38, 20, 28], mon: null },
      seo: { b: [50, 20, 22, 25], mon: [64, 15, 17, 9] },
      maps: { b: [68, 60, 27, 30], mon: [70.2, 70.0, 7.2, 5.2] },
      lead: { b: [7, 48, 21, 26], mon: [12, 54, 12, 8] },
      des: { b: [39, 44, 22, 26], mon: [45, 52, 12, 9] }
    }
  };

  var stage = root.querySelector("[data-stage]");
  var balEl = root.querySelector("[data-bal]");
  if (!stage || !balEl) return;

  var mq = window.matchMedia("(max-width: 640px)");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var bal = 0;
  var started = false;
  var hint = null;
  var busy = {};
  var visible = false;

  function cfg() { return MAP[mq.matches ? "m" : "d"]; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }

  function build() {
    stage.querySelectorAll(".oa-p, .oa-mon").forEach(function (node) { node.remove(); });
    var current = cfg();
    ROLES.forEach(function (role) {
      var zone = current[role.id].b;
      var button = document.createElement("button");
      button.type = "button";
      button.className = "oa-p";
      button.dataset.id = role.id;
      button.setAttribute("aria-label", role.name + ". Нажмите, чтобы сотрудник взял задачу");
      button.style.cssText = "left:" + zone[0] + "%;top:" + zone[1] + "%;width:" + zone[2] + "%;height:" + zone[3] + "%";
      var fig = document.createElement("span");
      fig.className = "fig";
      fig.setAttribute("aria-hidden", "true");
      var left = zone[0] - zone[2] * 0.04;
      var top = zone[1] - zone[3] * 0.04;
      var width = zone[2] * 1.08;
      var height = zone[3] * 1.08;
      fig.style.backgroundImage = "url(" + current.img + ")";
      fig.style.backgroundSize = (10000 / width) + "% " + (10000 / height) + "%";
      fig.style.backgroundPosition = (left / (100 - width) * 100) + "% " + (top / (100 - height) * 100) + "%";
      button.appendChild(fig);
      if (current[role.id].mon) {
        var mon = document.createElement("span");
        mon.className = "oa-mon";
        mon.dataset.id = role.id;
        var spot = current[role.id].mon;
        mon.style.cssText = "left:" + spot[0] + "%;top:" + spot[1] + "%;width:" + spot[2] + "%;height:" + spot[3] + "%";
        stage.appendChild(mon);
      }
      button.addEventListener("click", function () { work(role.id, true); });
      stage.appendChild(button);
      if (busy[role.id]) button.classList.add("work");
    });
    if (!started) showHint();
    stage.querySelectorAll(".oa-mon").forEach(function (mon) {
      mon.classList.toggle("on", !!busy[mon.dataset.id]);
    });
  }

  function showHint() {
    if (hint) hint.remove();
    var zone = cfg().strat.b;
    hint = document.createElement("div");
    hint.className = "oa-hint";
    hint.textContent = "Нажмите на сотрудника";
    var center = zone[0] + zone[2] / 2;
    if (mq.matches) center = Math.max(28, Math.min(72, center));
    hint.style.left = center + "%";
    hint.style.top = (zone[1] - 1.5) + "%";
    stage.appendChild(hint);
    var person = stage.querySelector(".oa-p[data-id=strat]");
    if (person) person.classList.add("glow");
  }

  function hideHint() {
    if (hint) {
      hint.classList.add("off");
      var node = hint;
      setTimeout(function () { node.remove(); }, 450);
      hint = null;
    }
    var person = stage.querySelector(".oa-p[data-id=strat]");
    if (person) person.classList.remove("glow");
  }

  function parts(n) {
    var text = String(n);
    var out = [];
    for (var i = 0; i < text.length; i++) {
      if (i > 0 && (text.length - i) % 3 === 0) out.push(" ");
      out.push(text[i]);
    }
    return out;
  }

  function renderOdo(n, animate) {
    var tokens = parts(n);
    var odo = balEl.querySelector(".oa-odo");
    var digits = tokens.filter(function (token) { return token !== " "; }).length;
    if (!odo || odo.dataset.digits !== String(digits) || odo.dataset.seps !== String(tokens.length - digits)) {
      balEl.textContent = "";
      odo = document.createElement("span");
      odo.className = "oa-odo";
      odo.dataset.digits = String(digits);
      odo.dataset.seps = String(tokens.length - digits);
      tokens.forEach(function (token) {
        if (token === " ") {
          var sep = document.createElement("span");
          sep.className = "oa-sep";
          sep.textContent = " ";
          odo.appendChild(sep);
          return;
        }
        var digit = document.createElement("span");
        digit.className = "oa-dig";
        var strip = document.createElement("span");
        strip.className = "oa-strip";
        for (var k = 0; k < 10; k++) {
          var item = document.createElement("i");
          item.textContent = String(k);
          strip.appendChild(item);
        }
        digit.appendChild(strip);
        odo.appendChild(digit);
      });
      var cur = document.createElement("span");
      cur.className = "oa-cur";
      cur.textContent = "₽";
      balEl.appendChild(odo);
      balEl.appendChild(cur);
      animate = false;
    }
    var index = 0;
    var strips = odo.querySelectorAll(".oa-strip");
    tokens.forEach(function (token) {
      if (token === " ") return;
      var strip = strips[index++];
      if (!animate) strip.style.transition = "none";
      strip.style.transform = "translateY(" + (-Number(token) * 10) + "%)";
      if (!animate) {
        void strip.offsetWidth;
        strip.style.transition = "";
      }
    });
    balEl.setAttribute("aria-label", fmt(n) + " ₽");
  }

  function addBal(value) {
    bal += value;
    renderOdo(bal, !reduce);
  }

  renderOdo(0, false);

  function fly(id, item, index) {
    var zone = cfg()[id].b;
    var node = document.createElement("div");
    var tone = item.m ? "w" : (index % 2 ? "or" : "");
    node.className = "oa-fly " + tone;
    node.textContent = item.t;
    var center = zone[0] + zone[2] / 2 + (index === 1 ? (mq.matches ? 9 : 5) : index === 2 ? (mq.matches ? -9 : -5) : 0);
    var rect = stage.getBoundingClientRect();
    var width = Math.max(90, item.t.length * 11 + 28);
    var px = center / 100 * rect.width;
    px = Math.max(width / 2 + 4, Math.min(rect.width - width / 2 - 4, px));
    node.style.left = px + "px";
    node.style.top = (zone[1] - 1 + (index % 2 ? -3 : 0)) + "%";
    node.style.transform = "translate(-50%, -100%)";
    stage.appendChild(node);
    setTimeout(function () { node.remove(); }, 1700);
  }

  function work(id, byUser) {
    if (byUser && !started) {
      started = true;
      hideHint();
    }
    if (busy[id]) return;
    busy[id] = 1;
    var person = stage.querySelector(".oa-p[data-id=" + id + "]");
    var mon = stage.querySelector(".oa-mon[data-id=" + id + "]");
    if (person) person.classList.add("work");
    if (mon) mon.classList.add("on");
    var role = ROLES.filter(function (item) { return item.id === id; })[0];
    var count = byUser ? 3 : 1;
    for (var i = 0; i < count; i++) {
      (function (step) {
        setTimeout(function () {
          var item = role.fly[step];
          fly(id, item, step);
          addBal(byUser ? item.v : Math.round(item.v / 2 / 100) * 100);
        }, 350 + step * 1100);
      })(i);
    }
    setTimeout(function () {
      busy[id] = 0;
      if (person) person.classList.remove("work");
      if (mon) mon.classList.remove("on");
    }, byUser ? 4200 : 2600);
  }

  function idle() {
    if (visible && !document.hidden) {
      var free = ROLES.filter(function (role) { return !busy[role.id]; });
      if (free.length) work(free[Math.floor(Math.random() * free.length)].id, false);
    }
    setTimeout(idle, 3200 + Math.random() * 2600);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }, { threshold: 0.25 }).observe(stage);
  } else {
    visible = true;
  }

  build();
  if (!reduce) setTimeout(idle, 2500);
  setTimeout(function () { if (!started) hideHint(); }, 9000);

  if (mq.addEventListener) mq.addEventListener("change", build);
  else mq.addListener(build);
})();
