(function(){
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");
  function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"\u00a0");}
  function runCount(el){
    var target = +el.getAttribute("data-count");
    if(!target) return;
    if(reduce){el.textContent = fmt(target); return;}
    var t0 = performance.now(), dur = 1200;
    function frame(now){
      if(el.dataset.freeze) return;
      var p = Math.min(1,(now-t0)/dur);
      var e = 1-Math.pow(1-p,3);
      el.textContent = fmt(Math.round(target*e));
      if(p<1) requestAnimationFrame(frame);
      else el.dataset.done="1";
    }
    requestAnimationFrame(frame);
  }
  var nodes = [].slice.call(document.querySelectorAll("[data-reveal]"));
  function arm(el){
    el.classList.add("in");
    var num = el.querySelector("[data-count]");
    if(num && !num.dataset.ran){num.dataset.ran="1"; runCount(num);}
  }
  if(reduce || !("IntersectionObserver" in window)){
    nodes.forEach(arm);
  }else{
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(!e.isIntersecting) return;
        arm(e.target);
        io.unobserve(e.target);
      });
    },{threshold:.28});
    nodes.forEach(function(el,i){
      el.style.transitionDelay = ((i%4)*70)+"ms";
      io.observe(el);
    });
  }
  [].slice.call(document.querySelectorAll(".strip")).forEach(function(row){
    row.setAttribute("tabindex","0");
    row.setAttribute("role","button");
    function toggle(){
      var open = row.classList.toggle("open");
      row.setAttribute("aria-expanded", open ? "true" : "false");
    }
    row.addEventListener("click", function(ev){ if(ev.target.closest("a")) return; toggle(); });
    row.addEventListener("keydown", function(ev){
      if(ev.key==="Enter" || ev.key===" "){ ev.preventDefault(); toggle(); }
    });
  });
})();
