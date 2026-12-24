(function(){
  var sec = document.getElementById('offer');
  if(!sec) return;
  function refit(){
    if(sec.__kcRefit) sec.__kcRefit(); if(window.KliqV6Scenes) KliqV6Scenes.refit();
    setTimeout(function(){ if(sec.__kcRefit) sec.__kcRefit(); if(window.KliqV6Scenes) KliqV6Scenes.refit(); if(window.KliqLenta) KliqLenta.rebuild(); }, 80);
  }
  // Variant 1: Interactive Showcase
  if(sec.classList.contains('v5-showcase')){
    var tabs = [].slice.call(sec.querySelectorAll('.v5-tab'));
    var panels = [].slice.call(sec.querySelectorAll('.v5-sc-card'));
    var cnt = sec.querySelector('[data-v5-cnt]');
    var cur = 0;
    function show(idx){
      cur = (idx + panels.length) % panels.length;
      tabs.forEach(function(t, i){ var on = i === cur; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); });
      panels.forEach(function(p, i){ p.classList.toggle('is-active', i === cur); });
      if(cnt) cnt.textContent = (cur + 1) + ' / ' + panels.length;
      refit();
    }
    tabs.forEach(function(t, i){ t.addEventListener('click', function(){ show(i); }); });
    [].slice.call(sec.querySelectorAll('.v5-arr')).forEach(function(b){
      b.addEventListener('click', function(){ show(cur + parseInt(b.getAttribute('data-v5-dir'), 10)); });
    });
    setTimeout(refit, 120);
  }
  // Variant 2: 3 Task Groups
  if(sec.classList.contains('v5-groups')){
    var gtabs = [].slice.call(sec.querySelectorAll('.v5-gtab'));
    var gcards = [].slice.call(sec.querySelectorAll('.v5-gr-card'));
    var grid = sec.querySelector('.v5-gr-grid');
    function showG(g){
      gtabs.forEach(function(t){ var on = t.getAttribute('data-v5-gtab') === g; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); });
      gcards.forEach(function(c){ c.classList.toggle('is-active', c.getAttribute('data-v5-group') === g); });
      if(grid) grid.setAttribute('data-active-group', g);
      refit();
    }
    gtabs.forEach(function(t){ t.addEventListener('click', function(){ showG(t.getAttribute('data-v5-gtab')); }); });
    setTimeout(refit, 120);
  }
})();
