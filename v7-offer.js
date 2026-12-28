/* KLIQ V9 · Manual Click-Only Vertical Showcase (no auto-advance, clean scene restart on switch) */
(function(){
  'use strict';
  var sec = document.getElementById('offer');
  if(!sec || !sec.classList.contains('v7-v1')) return;
  var btns = [].slice.call(sec.querySelectorAll('.v7-nav-btn'));
  var panels = [].slice.call(sec.querySelectorAll('.v7-panel'));
  var cur = 0;

  function refit(){
    if(window.KliqV7Scenes) KliqV7Scenes.refit();
    if(sec.__kcRefit) sec.__kcRefit();
    setTimeout(function(){
      if(window.KliqV7Scenes) KliqV7Scenes.refit();
      if(window.KliqLenta) KliqLenta.rebuild();
    }, 90);
  }

  function show(idx){
    cur = (idx + panels.length) % panels.length;
    btns.forEach(function(b, i){
      var on = i === cur;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    panels.forEach(function(p, i){
      var on = i === cur;
      p.classList.toggle('is-active', on);
      if(on && window.KliqV7Scenes && KliqV7Scenes.restartPanel) KliqV7Scenes.restartPanel(p);
    });
    refit();
  }

  btns.forEach(function(b, i){
    b.addEventListener('click', function(){ show(i); });
  });

  setTimeout(refit, 120);
})();
