
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const ctaSel = '.hdr .btn, .cta-main, .cmp-cta, #faq .f36-cta a, .hdr .tl';
  const linkSel = '.hdr .nav > a, .hdr .dd-b, .foot a:not(.logo)';
  const rowSel = '#showcase .sc-tab, #inside .in-item, .hdr .mk-i';
  const passiveSel = '#compare .cmp-body-row, #inside .in-day, #inside .in-strip-item, #showcase .sc-strip-item, #showcase .sc-act, #showcase .sc-author, #showcase .sc-mini-dock, #showcase .sc-photo-frame, #hero .ed-stat, #compare .cmp-ed-stat, #faq .f36-art, #hero .cfg-inc-chk, #showcase .sc-win-url, #inside .v38-c-posthd, #inside .v38-r-row, #why .k34-clock, #showcase .sc-zero-ed, #inside .in-ed-stat';
  const controlSel = 'a[href], button, summary, [role="button"], [role="tab"], [role="switch"]';
  const allSel = controlSel + ',' + passiveSel;
  const fillSel = ctaSel + ',' + rowSel + ', #hero .ch-tile, #hero .pl-tab, #hero .seg-btn, #hero .vv-btn, #inside .in-leg-btn, #inside [data-v38-platform], #why .why3d-row, #faq .faq-q';

  function makeRoll(node, host) {
    const raw = node.nodeValue;
    const text = raw.trim();
    if (!text) return;
    const frag = document.createDocumentFragment();
    if (/^\s/.test(raw)) frag.appendChild(document.createTextNode(' '));
    let label = text;
    let arrow = '';
    const m = host.matches('.cmp-cta') ? null : label.match(/^(.*?)\s*(→)$/);
    if (m) { label = m[1]; arrow = m[2]; }
    const roll = document.createElement('span');
    roll.className = 'kh-roll';
    roll.setAttribute('aria-hidden', 'true');
    const s = document.createElement('span');
    s.className = 'kh-ch';
    s.textContent = label;
    s.setAttribute('data-c', label);
    s.style.setProperty('--kh-i', '0');
    roll.appendChild(s);
    frag.appendChild(roll);
    if (arrow) {
      const a = document.createElement('span');
      a.className = 'kh-arrow';
      a.setAttribute('aria-hidden', 'true');
      a.textContent = arrow;
      frag.appendChild(a);
    }
    if (/\s$/.test(raw)) frag.appendChild(document.createTextNode(' '));
    node.parentNode.replaceChild(frag, node);
    if (!host.hasAttribute('aria-label')) {
      host.setAttribute('aria-label', host.dataset.khLabel);
    }
  }

  function init(el) {
    if (el.hasAttribute('data-kh')) return;
    if (el.matches('#why .k34-xray, #why .k34-divider, #why .k34-day')) {
      el.setAttribute('data-kh', 'scene');
      return;
    }
    el.setAttribute('data-kh', el.matches(controlSel) ? 'control' : 'visual');
    const cs = getComputedStyle(el);
    if (el.matches(ctaSel) || el.matches(linkSel)) {
      el.dataset.khLabel = el.textContent.replace(/\s+/g, ' ').trim();
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) {
        const n = walker.currentNode;
        if (!n.nodeValue.trim()) continue;
        if (n.parentElement.closest('svg,[aria-hidden="true"]')) continue;
        nodes.push(n);
      }
      nodes.forEach(n => makeRoll(n, el));
      delete el.dataset.khLabel;
      el.classList.add(el.matches(ctaSel) ? 'kh-cta' : 'kh-link');
      el.querySelectorAll(':scope > span[aria-hidden="true"]:not(.kh-fill)').forEach(s => {
        if (s.textContent.trim() === '→') s.classList.add('kh-arrow');
      });
    }
    if (el.matches(fillSel)) {
      if (cs.position === 'static') el.style.position = 'relative';
      el.classList.add('kh-has-fill');
      const fill = document.createElement('span');
      fill.className = 'kh-fill';
      fill.setAttribute('aria-hidden', 'true');
      fill.appendChild(document.createElement('i'));
      el.appendChild(fill);
    }
    if (el.matches(linkSel)) {
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      const line = document.createElement('span');
      line.className = 'kh-line';
      line.setAttribute('aria-hidden', 'true');
      el.appendChild(line);
    }
  }

  function scan(root) {
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.nodeType === 1 && root.matches(allSel)) init(root);
    root.querySelectorAll(allSel).forEach(init);
  }
  scan(document);

  let current = new Set();
  let lastX = -1, lastY = -1, pointerType = 'mouse';
  let touchTimer = 0;
  let raf = 0;

  function chain(target) {
    const found = new Set();
    if (!(target instanceof Element)) return found;
    let el = target.closest(allSel);
    while (el) {
      init(el);
      found.add(el);
      el = el.parentElement ? el.parentElement.closest(allSel) : null;
    }
    return found;
  }

  function setOrigin(el, x, y) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const sx = el.offsetWidth ? r.width / el.offsetWidth : 1;
    const sy = el.offsetHeight ? r.height / el.offsetHeight : 1;
    const px = Math.max(0, Math.min(r.width, x - r.left)) / (sx || 1);
    const py = Math.max(0, Math.min(r.height, y - r.top)) / (sy || 1);
    const w = el.offsetWidth || r.width, h = el.offsetHeight || r.height;
    const d = 2 * Math.hypot(Math.max(px, w - px), Math.max(py, h - py)) + 60;
    el.style.setProperty('--kh-x', px.toFixed(1) + 'px');
    el.style.setProperty('--kh-y', py.toFixed(1) + 'px');
    el.style.setProperty('--kh-d', d.toFixed(1) + 'px');
  }

  function enter(el, x, y) {
    setOrigin(el, x, y);
    el.classList.add('kh-on');
  }
  function leave(el) {
    el.classList.remove('kh-on', 'kh-press');
    el.style.removeProperty('--kh-mx');
    el.style.removeProperty('--kh-my');
    el.style.removeProperty('--kh-px');
    el.style.removeProperty('--kh-py');
  }
  function update(next, x, y) {
    current.forEach(el => { if (!next.has(el)) leave(el); });
    next.forEach(el => { if (!current.has(el)) enter(el, x, y); });
    current = next;
  }
  function clear() {
    current.forEach(leave);
    current.clear();
  }

  document.addEventListener('pointerover', e => {
    pointerType = e.pointerType;
    if (e.pointerType !== 'mouse') return;
    lastX = e.clientX; lastY = e.clientY;
    update(chain(e.target), e.clientX, e.clientY);
  }, {passive:true});

  document.addEventListener('pointermove', e => {
    pointerType = e.pointerType;
    if (e.pointerType !== 'mouse') return;
    lastX = e.clientX; lastY = e.clientY;
    const next = chain(e.target);
    let same = next.size === current.size;
    if (same) next.forEach(el => { if (!current.has(el)) same = false; });
    if (!same) update(next, e.clientX, e.clientY);
    if (reduce.matches) return;
    current.forEach(el => {
      if (!el.classList.contains('kh-cta')) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(1, r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / Math.max(1, r.height / 2);
      const lim = v => Math.max(-1, Math.min(1, v));
      el.style.setProperty('--kh-mx', (lim(dx) * 5).toFixed(2) + 'px');
      el.style.setProperty('--kh-my', (lim(dy) * 3 - 1).toFixed(2) + 'px');
    });
  }, {passive:true});

  document.addEventListener('pointerout', e => {
    if (e.pointerType === 'mouse' && !e.relatedTarget) clear();
  }, {passive:true});

  document.addEventListener('pointerdown', e => {
    document.querySelectorAll('.kh-key').forEach(el => el.classList.remove('kh-key'));
    pointerType = e.pointerType;
    const next = chain(e.target);
    if (e.pointerType !== 'mouse') {
      clearTimeout(touchTimer);
      clear();
      update(next, e.clientX, e.clientY);
    }
    next.forEach(el => { if (el.matches(controlSel)) el.classList.add('kh-press'); });
  }, {passive:true});

  function release(e) {
    document.querySelectorAll('.kh-press').forEach(el => el.classList.remove('kh-press'));
    if (e.pointerType !== 'mouse') {
      clearTimeout(touchTimer);
      touchTimer = setTimeout(clear, e.type === 'pointercancel' ? 0 : 320);
    }
  }
  document.addEventListener('pointerup', release, {passive:true});
  document.addEventListener('pointercancel', release, {passive:true});

  document.addEventListener('focusin', e => {
    const el = e.target instanceof Element ? e.target.closest(allSel) : null;
    if (!el) return;
    init(el);
    if (el.matches(':focus-visible')) {
      const r = el.getBoundingClientRect();
      setOrigin(el, r.left + r.width * .2, r.top + r.height / 2);
      el.classList.add('kh-key');
    }
  });
  document.addEventListener('focusout', e => {
    if (e.target instanceof Element) {
      const el = e.target.closest(allSel);
      if (el && !el.contains(e.relatedTarget)) el.classList.remove('kh-key');
    }
  });

  window.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (pointerType !== 'mouse' || lastX < 0) return;
      const hit = document.elementFromPoint(lastX, lastY);
      update(chain(hit), lastX, lastY);
    });
  }, {passive:true});
  window.addEventListener('blur', clear);

  const observer = new MutationObserver(records => {
    let changed = false;
    for (const rec of records) {
      for (const n of rec.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (n.matches('.kh-fill,.kh-roll,.kh-line,.kh-arrow')) continue;
        if (n.matches(allSel) || n.querySelector(allSel)) { scan(n); changed = true; }
      }
    }
    if (changed) {
      current.forEach(el => { if (!el.isConnected) current.delete(el); });
    }
  });
  observer.observe(document.body, {childList:true, subtree:true});


  // Prevent pre-existing CSS :hover styles from sticking on touch screens.
  function splitSelectors(text) {
    const out=[];let depth=0,cur='';
    for(const ch of text){
      if(ch==='('||ch==='[')depth++;
      if(ch===')'||ch===']')depth--;
      if(ch===','&&depth===0){out.push(cur.trim());cur='';}
      else cur+=ch;
    }
    if(cur.trim())out.push(cur.trim());
    return out;
  }
  function isolateTouchHover(sheet) {
    if(!sheet)return;
    try{if(!sheet.cssRules)return;}catch(e){return;}
    function walk(parent){
      const list=parent.cssRules;
      for(let i=list.length-1;i>=0;i--){
        const rule=list[i];
        if(rule.selectorText && rule.selectorText.includes(':hover')){
          const sels=splitSelectors(rule.selectorText);
          const hover=sels.filter(s=>s.includes(':hover'));
          const rest=sels.filter(s=>!s.includes(':hover'));
          const hoverCss=hover.join(',')+'{'+rule.style.cssText+'}';
          try{
            parent.insertRule('@media (hover:hover) and (pointer:fine){'+hoverCss+'}',i+1);
            if(rest.length)rule.selectorText=rest.join(',');
            else parent.deleteRule(i);
          }catch(err){}
        }else if(rule.cssRules){
          if(rule.media && /hover\s*:\s*hover/.test(rule.media.mediaText))continue;
          walk(rule);
        }
      }
    }
    walk(sheet);
  }
  for(const sheet of document.styleSheets)isolateTouchHover(sheet);
  const leadHost=document.getElementById('lead');
  if(leadHost&&leadHost.shadowRoot){
    for(const sheet of leadHost.shadowRoot.styleSheets)isolateTouchHover(sheet);
  }

  // The final envelope lives in its own shadow root.
  const host = document.getElementById('lead');
  const root = host && host.shadowRoot;
  if (root) {
    const screen = root.querySelector('.screen');
    const letter = root.querySelector('.letter');
    let leadTimer = 0;
    root.querySelectorAll('.fan').forEach(fan => {
      const fill = document.createElement('span');
      fill.className = 'kh-fan-fill';
      fill.setAttribute('aria-hidden', 'true');
      fill.appendChild(document.createElement('i'));
      fan.insertBefore(fill, fan.firstChild);
      const content = fan.querySelector('.fan-content');
      const label = content && content.querySelector('span');
      if (label) {
        const text = label.textContent;
        label.textContent = '';
        const accessible = document.createElement('span');
        accessible.className = 'kh-fan-label';
        accessible.setAttribute('aria-hidden', 'true');
        [text].forEach((ch, i) => {
          const s = document.createElement('span');
          s.className = 'kh-ch';
          s.textContent = ch;
          s.setAttribute('data-c', ch);
          s.style.setProperty('--kh-i', String(i));
          accessible.appendChild(s);
        });
        label.appendChild(accessible);
      }
      const origin = e => {
        const r = fan.getBoundingClientRect();
        const scale = fan.offsetWidth ? r.width / fan.offsetWidth : 1;
        const x = (e.clientX - r.left) / (scale || 1);
        const y = (e.clientY - r.top) / (scale || 1);
        const w = fan.offsetWidth, h = fan.offsetHeight;
        fan.style.setProperty('--kh-x', x + 'px');
        fan.style.setProperty('--kh-y', y + 'px');
        fan.style.setProperty('--kh-d', (2 * Math.hypot(Math.max(Math.abs(x), Math.abs(w-x)), Math.abs(y), Math.abs(h-y))) + 100 + 'px');
      };
      fan.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse') return;
        origin(e);
        fan.classList.add('kh-on');
      });
      fan.addEventListener('pointerleave', e => {
        if (e.pointerType === 'mouse') fan.classList.remove('kh-on','kh-press');
      });
      fan.addEventListener('pointerdown', e => {
        origin(e);
        fan.classList.add('kh-on','kh-press');
      });
      const end = e => {
        fan.classList.remove('kh-press');
        if (e.pointerType !== 'mouse') {
          clearTimeout(leadTimer);
          leadTimer = setTimeout(() => fan.classList.remove('kh-on'), 320);
        }
      };
      fan.addEventListener('pointerup', end);
      fan.addEventListener('pointercancel', end);
      fan.addEventListener('focus', () => {
        if (fan.matches(':focus-visible')) {
          fan.style.setProperty('--kh-x', '50%');
          fan.style.setProperty('--kh-y', '50%');
          fan.style.setProperty('--kh-d', '4500px');
          fan.classList.add('kh-key');
        }
      });
      fan.addEventListener('blur', () => fan.classList.remove('kh-key'));
    });
    if (letter && screen) {
      letter.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || reduce.matches) return;
        const r = letter.getBoundingClientRect();
        const x = (e.clientX-r.left)/r.width-.5;
        const y = (e.clientY-r.top)/r.height-.5;
        letter.classList.add('kh-on');
        letter.style.setProperty('--kh-lx', (x*10).toFixed(2)+'px');
        letter.style.setProperty('--kh-ly', (y*8-3).toFixed(2)+'px');
        letter.style.setProperty('--kh-lr', (x*1.2).toFixed(2)+'deg');
      }, {passive:true});
      letter.addEventListener('pointerleave', () => {
        letter.classList.remove('kh-on');
        ['--kh-lx','--kh-ly','--kh-lr'].forEach(p => letter.style.removeProperty(p));
      });
    }
  }
})();

