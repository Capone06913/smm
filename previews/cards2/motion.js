(function(){
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  document.documentElement.classList.add("js");
  function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"\u00a0");}
  function runCount(el){
    var target = +el.getAttribute("data-count");
    if(!target) return;
    if(reduce){el.textContent = fmt(target); el.dataset.done="1"; return;}
    var t0 = performance.now(), dur = 900;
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
  var tiles = [].slice.call(document.querySelectorAll(".tile"));
  function arm(el){
    el.classList.add("in");
    var num = el.querySelector("[data-count]");
    if(num && !num.dataset.ran){num.dataset.ran="1"; runCount(num);}
  }
  if(reduce || !("IntersectionObserver" in window)){
    tiles.forEach(arm);
  }else{
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(!en.isIntersecting) return;
        arm(en.target);
        io.unobserve(en.target);
      });
    },{threshold:.4});
    tiles.forEach(function(el,i){
      el.style.transitionDelay = (i%4)*80+"ms";
      io.observe(el);
    });
  }
  if(fine && !reduce){
    tiles.forEach(function(tile){
      tile.addEventListener("pointermove", function(e){
        var r = tile.getBoundingClientRect();
        var px = (e.clientX-r.left)/r.width;
        var py = (e.clientY-r.top)/r.height;
        tile.style.setProperty("--mx", (px*100)+"%");
        tile.style.setProperty("--my", (py*100)+"%");
        tile.style.setProperty("--ry", ((px-.5)*5).toFixed(2)+"deg");
        tile.style.setProperty("--rx", ((.5-py)*4).toFixed(2)+"deg");
      });
      tile.addEventListener("pointerleave", function(){
        tile.style.setProperty("--rx","0deg");
        tile.style.setProperty("--ry","0deg");
      });
    });
  }
  tiles.forEach(function(tile){
    tile.addEventListener("click", function(e){
      if(e.target.closest("a")) return;
      if(fine){
        var href = tile.getAttribute("data-href");
        if(href && href !== "#") location.href = href;
        return;
      }
      var open = tile.classList.toggle("open");
      tile.setAttribute("aria-expanded", open ? "true" : "false");
    });
    tile.addEventListener("keydown", function(e){
      if(e.key==="Enter"){
        e.preventDefault();
        if(fine){
          var href = tile.getAttribute("data-href");
          if(href && href !== "#") location.href = href;
        } else tile.click();
      }
    });
  });
  var stacks = [].slice.call(document.querySelectorAll(".deck.stack"));
  function place(){
    stacks.forEach(function(deck){
      var r = deck.getBoundingClientRect();
      var p = (innerHeight*0.72 - r.top) / (innerHeight*0.45);
      p = Math.max(0, Math.min(1, p));
      deck.style.setProperty("--p", p.toFixed(3));
    });
  }
  if(stacks.length && fine && !reduce){
    addEventListener("scroll", place, {passive:true});
    addEventListener("resize", place);
    place();
  } else {
    stacks.forEach(function(deck){ deck.style.setProperty("--p","1"); });
  }
})();
