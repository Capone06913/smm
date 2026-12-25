/* KLIQ V7 · Interactive Cinema Showcase (V1) & Sliding 3-Category Tabs (V2) */
(function(){
  'use strict';
  var sec = document.getElementById('offer');
  if(!sec) return;
  function refit(){
    if(window.KliqV7Scenes) KliqV7Scenes.refit();
    if(sec.__kcRefit) sec.__kcRefit();
    setTimeout(function(){
      if(window.KliqV7Scenes) KliqV7Scenes.refit();
      if(window.KliqLenta) KliqLenta.rebuild();
    }, 90);
  }

  // Variant 1: 2-Column Cinema Showcase
  if(sec.classList.contains('v7-v1')){
    var btns = [].slice.call(sec.querySelectorAll('.v7-nav-btn'));
    var panels = [].slice.call(sec.querySelectorAll('.v7-panel'));
    function show(idx){
      btns.forEach(function(b, i){ var on = i === idx; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      panels.forEach(function(p, i){ p.classList.toggle('is-active', i === idx); });
      refit();
    }
    btns.forEach(function(b, i){ b.addEventListener('click', function(){ show(i); }); });
    setTimeout(refit, 120);
  }

  // Variant 2: Sliding dark-capsule 3-Category Tabs
  if(sec.classList.contains('v7-v2')){
    var seg = sec.querySelector('.v7-seg');
    var pill = sec.querySelector('.v7-seg-pill');
    var sbtns = [].slice.call(sec.querySelectorAll('.v7-seg-btn'));
    var cards = [].slice.call(sec.querySelectorAll('.v7-gcard'));
    var grid = sec.querySelector('.v7-ggrid');
    function movePill(btn){
      if(!pill || !btn) return;
      pill.style.width = btn.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + (btn.offsetLeft - 5) + 'px)';
    }
    function showG(g, btn){
      sbtns.forEach(function(b){ var on = b.getAttribute('data-g') === g; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      cards.forEach(function(c){ c.classList.toggle('is-active', c.getAttribute('data-g') === g); });
      if(grid) grid.setAttribute('data-g', g);
      if(seg) seg.classList.toggle('is-flag', g === 'full');
      movePill(btn || sec.querySelector('.v7-seg-btn.is-on'));
      refit();
    }
    sbtns.forEach(function(b){ b.addEventListener('click', function(){ showG(b.getAttribute('data-g'), b); }); });
    window.addEventListener('resize', function(){ movePill(sec.querySelector('.v7-seg-btn.is-on')); });
    setTimeout(function(){ movePill(sec.querySelector('.v7-seg-btn.is-on')); refit(); }, 100);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ movePill(sec.querySelector('.v7-seg-btn.is-on')); });
  }
})();
