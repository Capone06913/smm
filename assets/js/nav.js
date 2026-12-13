(function () {
  var hdr = document.querySelector(".hdr");
  var bar = document.querySelector(".progress span");
  var burger = document.querySelector(".burger");
  var mob = document.querySelector(".mob");
  var mega = document.querySelector(".mega");
  var dd = document.querySelector(".dd-b");
  function onScroll() {
    var y = window.scrollY || 0;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (hdr) hdr.classList.toggle("is-on", y > 8);
    if (bar) bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (burger && mob) {
    burger.addEventListener("click", function () {
      var open = mob.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  document.querySelectorAll(".mob .gh").forEach(function (h) {
    h.addEventListener("click", function () {
      var g = h.parentNode;
      var open = g.classList.toggle("open");
      h.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  if (dd && mega) {
    dd.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = mega.classList.toggle("open");
      dd.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (!mega.contains(e.target)) {
        mega.classList.remove("open");
        dd.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        mega.classList.remove("open");
        if (mob) mob.classList.remove("open");
        dd.setAttribute("aria-expanded", "false");
        if (burger) burger.setAttribute("aria-expanded", "false");
      }
    });
  }
  document.querySelectorAll(".faq__q").forEach(function (b) {
    b.addEventListener("click", function () {
      var on = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", on ? "false" : "true");
    });
  });
})();
