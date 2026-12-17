/* Общее поведение страниц услуг: шапка, переключатели блоков, макеты. */
(function(){
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function syncHdr(){
    var el = document.querySelector('.hdr');
    if(!el) return;
    document.documentElement.style.setProperty('--hdr', Math.round(el.getBoundingClientRect().height) + 'px');
  }
  syncHdr();
  window.addEventListener('resize', syncHdr);

  var burger = document.querySelector('.burger');
  if(burger){
    burger.addEventListener('click', function(){
      var on = document.body.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && document.body.classList.contains('nav-open')){
        document.body.classList.remove('nav-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.focus();
      }
    });
    var mob = document.querySelector('.mob');
    if(mob) mob.addEventListener('click', function(e){
      if(e.target.closest('a')){
        document.body.classList.remove('nav-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function select(root, id){
    var btns = root.querySelectorAll('[data-go]');
    var panes = root.querySelectorAll('[data-pane]');
    [].forEach.call(btns, function(b){
      var on = b.getAttribute('data-go') === id;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    [].forEach.call(panes, function(p){
      p.classList.toggle('on', p.getAttribute('data-pane') === id);
    });
    var rail = root.querySelector('[data-rail]');
    if(rail){
      var keys = [].map.call(btns, function(b){ return b.getAttribute('data-go'); });
      var i = Math.max(0, keys.indexOf(id));
      rail.style.transform = 'translateX(' + (i * 100) + '%)';
      rail.style.width = (100 / Math.max(1, keys.length)) + '%';
    }
  }

  [].forEach.call(document.querySelectorAll('[data-pick]'), function(root){
    var btns = [].slice.call(root.querySelectorAll('[data-go]'));
    if(!btns.length) return;
    var current = null;
    btns.forEach(function(b){ if(b.getAttribute('aria-selected') === 'true') current = b.getAttribute('data-go'); });
    select(root, current || btns[0].getAttribute('data-go'));
    btns.forEach(function(b, i){
      b.addEventListener('click', function(){ select(root, b.getAttribute('data-go')); });
      b.addEventListener('keydown', function(e){
        var dir = 0;
        if(e.key === 'ArrowDown' || e.key === 'ArrowRight') dir = 1;
        if(e.key === 'ArrowUp' || e.key === 'ArrowLeft') dir = -1;
        if(!dir) return;
        e.preventDefault();
        var n = (i + dir + btns.length) % btns.length;
        btns[n].focus();
        select(root, btns[n].getAttribute('data-go'));
      });
    });
  });

  [].forEach.call(document.querySelectorAll('[data-cycle]'), function(root){
    if(reduce) return;
    var btns = [].slice.call(root.querySelectorAll('[data-go]'));
    if(btns.length < 2) return;
    var i = 0, timer = 0, paused = false;
    btns.forEach(function(b, n){ if(b.getAttribute('aria-selected') === 'true') i = n; });
    function arm(){
      clearInterval(timer);
      timer = setInterval(function(){
        if(paused || document.hidden) return;
        i = (i + 1) % btns.length;
        select(root, btns[i].getAttribute('data-go'));
      }, 2800);
    }
    root.addEventListener('click', function(e){
      var b = e.target.closest('[data-go]');
      if(!b || !root.contains(b)) return;
      var idx = btns.indexOf(b);
      if(idx >= 0) i = idx;
    });
    root.addEventListener('mouseenter', function(){ paused = true; });
    root.addEventListener('mouseleave', function(){ paused = false; });
    root.addEventListener('focusin', function(){ paused = true; });
    root.addEventListener('focusout', function(){ paused = false; });
    arm();
  });

  [].forEach.call(document.querySelectorAll('[data-device]'), function(box){
    var frame = box.querySelector('.browser');
    [].forEach.call(box.querySelectorAll('[data-dev]'), function(b){
      b.addEventListener('click', function(){
        var phone = b.getAttribute('data-dev') === 'phone';
        if(frame) frame.classList.toggle('phone', phone);
        [].forEach.call(box.querySelectorAll('[data-dev]'), function(x){
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
      });
    });
  });
})();
