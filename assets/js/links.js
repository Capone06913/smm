/* Единственное место ссылок на мессенджеры. Ников пока нет. */
window.KLIQ_LINKS = {
  tg: "#",
  vk: "#",
  max: "#",
  note: "ссылка будет позже"
};
(function () {
  var L = window.KLIQ_LINKS;
  document.querySelectorAll("[data-msg]").forEach(function (a) {
    var k = a.getAttribute("data-msg");
    if (L[k]) a.setAttribute("href", L[k]);
  });
  document.querySelectorAll("[data-link-note]").forEach(function (el) {
    el.textContent = L.note;
  });
})();
