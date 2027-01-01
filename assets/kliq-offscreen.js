(function () {
  'use strict';
  if (window.__KLIQ_OFFSCREEN__) return;
  window.__KLIQ_OFFSCREEN__ = true;

  var style = document.createElement('style');
  style.id = 'kliq-offscreen-css';
  style.textContent = '.kliq-offscreen,.kliq-offscreen *{animation-play-state:paused!important}.kliq-offscreen,.kliq-offscreen *{will-change:auto!important}';
  document.head.appendChild(style);

  function mark(el, on) {
    if (!el) return;
    el.classList.toggle('kliq-offscreen', !on);
  }

  function boot() {
    var nodes = document.querySelectorAll('section, footer, .v7-scene, .hero-stage, .screen, .lead-screen');
    if (!nodes.length) return;
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        mark(en.target, en.isIntersecting);
      });
    }, { rootMargin: '40px 0px', threshold: 0 });
    for (var i = 0; i < nodes.length; i++) io.observe(nodes[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
