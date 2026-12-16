/* Вариант 2 — «Кинетические ленты». На каждом стыке блоков прокрутка разматывает с рулона две перекрещенные плашки
   в стиле сайта. Текст бежит со скоростью прокрутки, ленты пружинят и наклоняются в глубину. */
(function(){
  'use strict';
  if(!window.SNV || SNV.v !== 2) return;
  var reduce = SNV.reduce;
  var CUR = '../../assets/cursor.svg';
  var TXT = {
    problems: ['Знакомые проблемы', 'Разберём по порядку'],
    process: ['Офис вашего проекта', 'Команда работает сама'],
    services: ['Что вам нужно?', 'Соцсети', 'Сайт в Яндексе', 'Яндекс Карты', 'Под ключ'],
    how: ['Как мы приводим клиентов', 'Разбор', 'План', 'Работа', 'Отчёт'],
    guarantee: ['Только то, что в наших руках', 'Процесс и отчётность'],
    about: ['Один ответственный', 'Отчёт раз в неделю'],
    price: ['Сколько это стоит', 'Цена — после разбора'],
    faq: ['Частые вопросы', 'Ответы коротко'],
    lead: ['Разбор за 24 часа', 'Напишите нам'],
    foot: ['KLIQ', 'Маркетинг с результатом']
  };
  var SUB = 'KLIQ · маркетинг с результатом · листайте дальше ↓ · ';

  var box = document.createElement('div');
  box.className = 'sn2'; box.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(box, document.body.firstChild);

  var seams = [], VH = 0, VW = 0, narrow = false, raf = 0, last = 0, vs = 0, vsV = 0, lastY = scrollY, clock = 0;

  function el(tag, cls, html){ var e = document.createElement(tag); e.className = cls; if(html != null) e.innerHTML = html; return e; }

  function unitA(words, num){
    var h = '<span class="sn2-n">' + num + '</span>';
    words.forEach(function(w, i){ h += (i ? '<i class="sn2-dot"></i>' : '') + '<b>' + w + '</b>'; });
    return '<span class="sn2-u">' + h + '<img src="' + CUR + '" alt=""></span>';
  }

  function build(){
    VW = document.documentElement.clientWidth; VH = window.innerHeight; narrow = SNV.narrow();
    var keep = seams.map(function(r){ return [r.r, r.rv]; });
    box.innerHTML = ''; seams = [];
    box.style.height = '0px';
    box.style.height = document.documentElement.scrollHeight + 'px';
    var list = [].slice.call(document.querySelectorAll('body > section, body > footer'));
    var total = list.length - 1;
    for(var i = 1; i < list.length; i++){
      var prev = SNV.content(list[i-1]), next = SNV.content(list[i]);
      var id = list[i].id || (list[i].tagName === 'FOOTER' ? 'foot' : '');
      var words = TXT[id] || ['KLIQ'];
      var lo = prev.b + 10, hi = next.t - 10;
      var avail = hi - lo, cy = (lo + hi)/2;
      var hA = narrow ? 36 : 54, hB = narrow ? 0 : 38;
      if(avail < hA + 12){ var k = Math.max(0.6, (avail - 12)/hA); hA = Math.round(hA*k); hB = Math.round(hB*k); }
      var span = VW*1.12;
      var ang = Math.atan(Math.max(0, avail - hA - 12)/span)*180/Math.PI;
      ang = Math.min(narrow ? 3.2 : 4.2, ang);
      if(hB && ang < 1.1) hB = 0;
      var num = (i < 10 ? '0' : '') + i + ' / ' + (total < 10 ? '0' : '') + total;
      var s = el('div', 'sn2-seam' + (i % 2 ? '' : ' alt'));
      s.style.top = cy.toFixed(1) + 'px';
      var rec = {el: s, y: cy, ang: ang, r: 0, rv: 0, tapes: []};
      var mkTape = function(kind, h, sign){
        var rot = el('div', 'sn2-rot ' + kind);
        var tape = el('div', 'sn2-tape');
        tape.style.height = h + 'px'; rot.style.marginTop = (-h/2) + 'px';
        var tr = el('div', 'sn2-track');
        var unit = kind === 'a' ? unitA(words, num) : '<span class="sn2-u">' + SUB + '</span>';
        tr.innerHTML = unit + unit + unit + unit + unit + unit;
        tape.appendChild(tr);
        var roll = el('i', 'sn2-roll'); roll.style.height = (h + 14) + 'px'; roll.style.top = (-7) + 'px';
        rot.appendChild(tape); rot.appendChild(roll);
        s.appendChild(rot);
        rec.tapes.push({rot: rot, tape: tape, track: tr, roll: roll, sign: sign, kind: kind, unitW: 0, h: h});
      };
      if(hB) mkTape('b', hB, -1);
      mkTape('a', hA, 1);
      box.appendChild(s);
      seams.push(rec);
    }
    seams.forEach(function(r, k){ if(keep[k]){ r.r = keep[k][0]; r.rv = keep[k][1]; } });
    seams.forEach(function(r){ r.tapes.forEach(function(t){ var u = t.track.firstChild; t.unitW = u ? u.getBoundingClientRect().width : 400; }); });
    kick();
  }

  function frame(now){
    raf = 0;
    var dt = Math.min(0.05, last ? (now - last)/1000 : 1/60); last = now;
    clock += dt;
    var dy = scrollY - lastY; lastY = scrollY;
    var v = dy/dt;
    if(reduce) v = 0;
    var vk = 120, vc = 2*Math.sqrt(vk)*0.55;
    vsV += (vk*(Math.max(-3000, Math.min(3000, v)) - vs) - vc*vsV)*dt; vs += vsV*dt;
    var busy = !reduce;
    seams.forEach(function(r){
      var yv = r.y - scrollY;
      if(yv < -260 || yv > VH + 260){ r.el.style.visibility = 'hidden'; return; }
      r.el.style.visibility = '';
      var tg = reduce ? 1 : Math.max(0, Math.min(1, (VH*0.98 - yv)/(VH*0.46)));
      if(reduce){ r.r = 1; r.rv = 0; }
      else { var K = 150, C = 2*Math.sqrt(K)*0.62; r.rv += (K*(tg - r.r) - C*r.rv)*dt; r.r += r.rv*dt; }
      var rr = Math.max(0, Math.min(1, r.r));
      var over = r.r - tg;
      r.tapes.forEach(function(t){
        var a = t.sign*r.ang*(t.kind === 'a' ? 1 : 0.9);
        var tilt = reduce ? 0 : Math.max(-14, Math.min(14, vs*0.006))*t.sign;
        var wob = reduce ? 0 : over*6*t.sign;
        t.rot.style.transform = 'perspective(900px) rotate(' + (a + wob).toFixed(3) + 'deg) rotateX(' + tilt.toFixed(2) + 'deg)';
        var hidden = ((1 - rr)*100).toFixed(2) + '%';
        if(t.kind === 'a') t.tape.style.clipPath = 'inset(-12px ' + hidden + ' -12px 0)';
        else t.tape.style.clipPath = 'inset(-12px 0 -12px ' + hidden + ')';
        var edge = t.kind === 'a' ? rr*100 : (1 - rr)*100;
        var dia = (t.h*0.42 + (1 - rr)*t.h*0.5);
        t.roll.style.width = dia.toFixed(1) + 'px';
        t.roll.style.left = 'calc(' + edge.toFixed(2) + '% - ' + (dia/2).toFixed(1) + 'px)';
        t.roll.style.opacity = rr > 0.995 || rr < 0.005 ? 0 : 1;
        var dir = t.kind === 'a' ? -1 : 1;
        var off = reduce ? 0 : (scrollY*0.42 + clock*26)*dir;
        var u = t.unitW || 1;
        off = ((off % u) + u) % u - u;
        var sk = reduce ? 0 : Math.max(-12, Math.min(12, -vs*0.004*dir));
        t.track.style.transform = 'translate3d(' + off.toFixed(1) + 'px,0,0) skewX(' + sk.toFixed(2) + 'deg)';
      });
    });
    if(busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function kick(){ if(!raf) raf = requestAnimationFrame(frame); }

  // бегущая строка движется и без прокрутки, поэтому цикл крутится, пока вкладка видна
  window.addEventListener('scroll', kick, {passive: true});
  document.addEventListener('visibilitychange', function(){ if(!document.hidden){ last = 0; kick(); } });
  SNV.watch(build);
  build();
})();
