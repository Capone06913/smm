/* Вариант 2 — «Кинетические ленты». Перед каждым блоком прокрутка разматывает с рулона две перехлёстнутые плашки
   в стиле сайта: на верхней — номер и название следующего блока. Под ленты в блоке отводится своя полоса,
   содержимое центрируется в остатке, поэтому блок по-прежнему ровно в экран и ленты ни на что не заходят. */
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

  var seams = [], hosts = [], VH = 0, VW = 0, narrow = false, raf = 0, last = 0, vs = 0, vsV = 0, lastY = scrollY, clock = 0;

  function el(tag, cls, html){ var e = document.createElement(tag); e.className = cls; if(html != null) e.innerHTML = html; return e; }

  function unitA(words, num){
    var h = '<span class="sn2-n">' + num + '</span>';
    words.forEach(function(w, i){ h += (i ? '<i class="sn2-dot"></i>' : '') + '<b>' + w + '</b>'; });
    return '<span class="sn2-u">' + h + '<img src="' + CUR + '" alt=""></span>';
  }

  function zoom(e){ return parseFloat(getComputedStyle(e).zoom) || 1; }
  // полоса под ленты: в блоке сверху (у героя — снизу), свободное место делится поровну над полосой и под содержимым
  function reserve(sec, mode){
    var z = zoom(sec), s = SNV.abs(sec), k = SNV.content(sec);
    var H = s.h, C = k.b - k.t, F = H - C;
    var gap = Math.max(14, Math.min(30, F*0.1));
    var B = Math.min(VW < 1400 ? 170 : 200, Math.max(0, F - 2*12 - gap), Math.max(F*0.44, 70));
    var S = (F - B - gap)/2;
    if(B < 40) return null;
    var want = mode === 'top' ? S + B + gap : S;
    var pt = want/z, pb = (F - want)/z;
    sec.style.paddingTop = pt.toFixed(2) + 'px'; sec.style.paddingBottom = pb.toFixed(2) + 'px';
    // у офиса содержимое стоит в сетке со своим отступом, поэтому сдвиг уточняем по замеру
    for(var it = 0; it < 3; it++){
      var cur = SNV.content(sec).t - SNV.abs(sec).t;
      var d = (want - cur)/z;
      if(Math.abs(d) < 0.5) break;
      pt += d; pb -= d;
      if(pb < 0){ pt += pb; pb = 0; }
      sec.style.paddingTop = pt.toFixed(2) + 'px'; sec.style.paddingBottom = pb.toFixed(2) + 'px';
    }
    hosts.push(sec);
    return {off: mode === 'top' ? -gap - B/2 : gap + B/2, B: B};
  }

  function build(){
    VW = document.documentElement.clientWidth; VH = window.innerHeight; narrow = SNV.narrow();
    var keep = seams.map(function(r){ return [r.r, r.rv]; });
    hosts.forEach(function(h){ h.style.paddingTop = ''; h.style.paddingBottom = ''; });
    hosts = [];
    box.innerHTML = ''; seams = [];
    box.style.height = '0px';
    var list = [].slice.call(document.querySelectorAll('body > section, body > footer'));
    var total = list.length - 1, slots = [];
    for(var i = 1; i < list.length; i++){
      var next = list[i];
      var sticky = !!next.querySelector(':scope > .wrap') && getComputedStyle(next.querySelector(':scope > .wrap')).position === 'sticky';
      var host = sticky ? list[i-1] : next, mode = sticky ? 'bottom' : 'top';
      var slot;
      // на телефоне высоту блоков не трогаем, а офис подгоняет размер под высоту блока —
      // там ленты встают в уже существующий отступ
      if(narrow || host.classList.contains('kof-sec')){
        var s = SNV.abs(host), k = SNV.content(host);
        var room = mode === 'top' ? k.t - s.t : s.b - k.b;
        var Bm = Math.max(0, Math.min(narrow ? 52 : 110, room - (narrow ? 22 : 20)));
        if(Bm < 26) continue;
        slot = {off: mode === 'top' ? -room/2 + 2 : room/2, B: Bm};
      } else slot = reserve(host, mode);
      if(slot){ slot.i = i; slot.host = host; slot.mode = mode; slot.id = next.id || (next.tagName === 'FOOTER' ? 'foot' : ''); slots.push(slot); }
    }
    // центры считаем после всех сдвигов: отступы верхних блоков меняют координаты нижних
    slots.forEach(function(sl){ var k = SNV.content(sl.host); sl.cy = (sl.mode === 'top' ? k.t : k.b) + sl.off; });
    box.style.height = document.documentElement.scrollHeight + 'px';
    slots.forEach(function(sl){
      var B = sl.B, words = TXT[sl.id] || ['KLIQ'];
      var hA = narrow ? Math.round(Math.max(22, Math.min(28, B*0.52))) : Math.round(Math.max(30, Math.min(56, B*0.34)));
      var hB = narrow ? Math.round(hA*0.62) : Math.round(hA*0.7);
      var spread = B - hA - (narrow ? 8 : 14);
      var ang = Math.asin(Math.max(0, Math.min(0.09, spread/VW)))*180/Math.PI;
      if(ang < 0.6) hB = 0;
      var num = (sl.i < 10 ? '0' : '') + sl.i + ' / ' + (total < 10 ? '0' : '') + total;
      var s = el('div', 'sn2-seam' + (sl.i % 2 ? '' : ' alt'));
      s.style.top = sl.cy.toFixed(1) + 'px';
      var rec = {el: s, y: sl.cy, ang: ang*0.84, play: ang*0.16, r: 0, rv: 0, tapes: []};
      var mkTape = function(kind, h, sign){
        var rot = el('div', 'sn2-rot ' + kind);
        var tape = el('div', 'sn2-tape');
        tape.style.height = h + 'px'; rot.style.marginTop = (-h/2) + 'px';
        tape.style.fontSize = (kind === 'a' ? Math.round(h*0.46) : Math.max(9, Math.round(h*0.36))) + 'px';
        if(kind === 'a' && h < 34) tape.classList.add('sm');
        var tr = el('div', 'sn2-track');
        var unit = kind === 'a' ? unitA(words, num) : '<span class="sn2-u">' + SUB + '</span>';
        tr.innerHTML = unit + unit + unit + unit + unit + unit;
        tape.appendChild(tr);
        var roll = el('i', 'sn2-roll'); roll.style.height = (h + 10) + 'px'; roll.style.top = '-5px';
        rot.appendChild(tape); rot.appendChild(roll);
        s.appendChild(rot);
        rec.tapes.push({rot: rot, tape: tape, track: tr, roll: roll, sign: sign, kind: kind, unitW: 0, h: h});
      };
      if(hB) mkTape('b', hB, -1);
      mkTape('a', hA, 1);
      box.appendChild(s);
      seams.push(rec);
    });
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
      var tg = reduce ? 1 : Math.max(0, Math.min(1, (VH*1.04 - yv)/(VH*0.5)));
      if(reduce){ r.r = 1; r.rv = 0; }
      else { var K = 150, C = 2*Math.sqrt(K)*0.62; r.rv += (K*(tg - r.r) - C*r.rv)*dt; r.r += r.rv*dt; }
      var rr = Math.max(0, Math.min(1, r.r));
      var over = Math.max(-1, Math.min(1, (r.r - tg)*4));
      r.tapes.forEach(function(t){
        var a = t.sign*r.ang;
        var tilt = reduce ? 0 : Math.max(-14, Math.min(14, vs*0.006))*t.sign;
        // покачивание не выводит ленту за её полосу
        var wob = reduce ? 0 : over*r.play*t.sign;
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
