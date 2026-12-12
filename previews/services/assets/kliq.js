window.K={
 fmt:n=>n.toLocaleString('ru-RU').replace(/\u00a0|,/g,'\u2009'),
 tween(el,to,dur=520){const from=+el.dataset.v||0;el.dataset.v=to;if(from===to){el.textContent=K.fmt(to);return}
  const t0=performance.now();el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');
  const step=t=>{const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);el.textContent=K.fmt(Math.round((from+(to-from)*e)/100)*100);if(p<1)requestAnimationFrame(step);else el.textContent=K.fmt(to)};requestAnimationFrame(step)},
 sets:[{id:0,price:49900},{id:1,price:64800},{id:2,price:108900}],
 DESIGN:9900
};