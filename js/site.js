(function () {
  var links = window.KLIQ_LINKS || {};
  document.querySelectorAll("[data-msg]").forEach(function (node) {
    var key = node.getAttribute("data-msg");
    if (!links[key]) return;
    node.setAttribute("href", links[key]);
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer");
  });

  var toggle = document.getElementById("nav-toggle");
  document.querySelectorAll(".mob a").forEach(function (link) {
    link.addEventListener("click", function () {
      if (toggle) toggle.checked = false;
    });
  });

  document.addEventListener("click", function (event) {
    var mega = document.getElementById("mega");
    document.querySelectorAll("details.dd[open]").forEach(function (menu) {
      if (menu.contains(event.target)) return;
      if (mega && mega.contains(event.target)) return;
      menu.removeAttribute("open");
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    document.querySelectorAll("details.dd[open]").forEach(function (menu) {
      menu.removeAttribute("open");
    });
    if (toggle) toggle.checked = false;
  });
})();
