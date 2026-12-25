/* KLIQ V8 · Calm 11s Auto-Advance Vertical Showcase (pauses on hover/click, restarts scene cleanly on switch) */
(function(){
  'use strict';
  var sec = document.getElementById('offer');
  if(!sec || !sec.classList.contains('v7-v1')) return;
  var btns = [].slice.call(sec.querySelectorAll('.v7-nav-btn'));
  var panels = [].slice.call(sec.querySelectorAll('.v7-panel'));
  var cur = 0, paused = false, userLocked = false, autoTimer = 0;

  function refit(){
    if(window.KliqV7Scenes) KliqV7Scenes.refit();
    if(sec.__kcRefit) sec.__kcRefit();
    setTimeout(function(){
      if(window.KliqV7Scenes) KliqV7Scenes.refit();
      if(window.KliqLenta) KliqLenta.rebuild();
    }, 90);
  }

  function show(idx, fromUser){
    cur = (idx + panels.length) % panels.length;
    btns.forEach(function(b, i){
      var on = i === cur;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      // Restart progress bar animation cleanly
      var bar = b.querySelector('.v7-prog i');
      if(bar && on){ bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
    });
    panels.forEach(function(p, i){
      var on = i === cur;
      p.classList.toggle('is-active', on);
      if(on && window.KliqV7Scenes && KliqV7Scenes.restartPanel) KliqV7Scenes.restartPanel(p);
    });
    if(fromUser){ userLocked = true; clearInterval(autoTimer); sec.classList.add('is-paused'); }
    refit();
  }

  btns.forEach(function(b, i){ b.addEventListener('click', function(){ show(i, true); }); });
  sec.addEventListener('pointerenter', function(){ paused = true; sec.classList.add('is-paused'); });
  sec.addEventListener('pointerleave', function(){ if(!userLocked){ paused = false; sec.classList.remove('is-paused'); } });

  autoTimer = setInterval(function(){
    if(!paused && !userLocked) show(cur + 1, false);
  }, 11000);

  setTimeout(refit, 120);
})();
