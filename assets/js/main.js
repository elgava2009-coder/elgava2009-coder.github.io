(function(){
  "use strict";
  var doc=document, root=doc.documentElement;
  var $=function(id){return doc.getElementById(id)};
  var RM=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fmt=new Intl.NumberFormat("ru-RU",{maximumFractionDigits:0});
  var rub=function(n){return fmt.format(Math.round(n))+"\u00a0\u20bd"};
  var wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};

  /* ---------- header: scrolled state + progress ---------- */
  var hdr=$("hdr"), prog=$("prog"), ticking=false;
  function onScroll(){
    if(!hdr||!prog) return;
    if(ticking) return; ticking=true;
    requestAnimationFrame(function(){
      var y=window.scrollY||0, h=root.scrollHeight-window.innerHeight;
      hdr.classList.toggle("scrolled",y>12);
      var next=(h>0?Math.min(1,y/h):0).toFixed(4);
      if(prog.getAttribute("data-p")!==next) prog.setAttribute("data-p",next);
      ticking=false;
    });
  }
  if(hdr&&prog){
    window.addEventListener("scroll",onScroll,{passive:true});
    onScroll();
  }

  /* ---------- mobile menu ---------- */
  var burger=$("burger"), menu=$("menu");
  if(burger&&menu){
    function setMenu(open){
      menu.classList.toggle("open",open);
      burger.setAttribute("aria-expanded",open?"true":"false");
      burger.setAttribute("aria-label",open?"Закрыть меню":"Открыть меню");
      doc.body.classList.toggle("lock",open);
    }
    burger.addEventListener("click",function(){setMenu(!menu.classList.contains("open"))});
    menu.addEventListener("click",function(e){if(e.target.closest("a")) setMenu(false)});
    doc.addEventListener("keydown",function(e){if(e.key==="Escape"&&menu.classList.contains("open")){setMenu(false);burger.focus()}});
    window.matchMedia("(min-width: 901px)").addEventListener("change",function(m){if(m.matches) setMenu(false)});
  }

  /* ---------- smooth anchors (works with scroll-padding; closes menu) ---------- */
  doc.addEventListener("click",function(e){
    var a=e.target.closest('a[href^="#"]'); if(!a) return;
    var id=a.getAttribute("href").slice(1); if(!id) return;
    var t=doc.getElementById(id); if(!t) return;
    e.preventDefault();
    t.scrollIntoView({behavior:RM?"auto":"smooth",block:"start"});
    if(history.replaceState) history.replaceState(null,"","#"+id);
  });

  /* ---------- scroll reveal ---------- */
  var rv=[].slice.call(doc.querySelectorAll(".rv"));
  if("IntersectionObserver" in window&&!RM){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(en.isIntersecting){en.target.classList.add("vis");io.unobserve(en.target);if(en.target.classList.contains("fact")) count(en.target)}
      });
    },{threshold:.12,rootMargin:"0px 0px -6% 0px"});
    rv.forEach(function(el){io.observe(el)});
  }else{rv.forEach(function(el){el.classList.add("vis")})}

  /* ---------- count-up in facts ---------- */
  function count(box){
    var s=box.querySelector("[data-count]"); if(!s||RM) return;
    var to=+s.getAttribute("data-count"), t0=null, dur=1300;
    function step(ts){
      if(t0===null) t0=ts;
      var p=Math.min(1,(ts-t0)/dur), e=1-Math.pow(1-p,3);
      s.textContent=fmt.format(Math.round(to*e));
      if(p<1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- scrollspy ---------- */
  var links=[].slice.call(doc.querySelectorAll(".nav a[href^='#']"));
  var secs=links.map(function(a){return doc.getElementById(a.getAttribute("href").slice(1))}).filter(Boolean);
  if("IntersectionObserver" in window&&secs.length){
    var spy=new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(en.isIntersecting){
          links.forEach(function(a){a.classList.toggle("act",a.getAttribute("href")==="#"+en.target.id)});
        }
      });
    },{rootMargin:"-45% 0px -50% 0px"});
    secs.forEach(function(s){spy.observe(s)});
  }

  /* ---------- FAQ accordion ---------- */
  [].forEach.call(doc.querySelectorAll(".q button"),function(b){
    b.addEventListener("click",function(){
      var q=b.parentNode, open=!q.classList.contains("open");
      q.classList.toggle("open",open);
      b.setAttribute("aria-expanded",open?"true":"false");
    });
  });

  /* ---------- card spotlight ---------- */
  if(window.matchMedia("(hover: hover)").matches&&!RM){
    [].forEach.call(doc.querySelectorAll(".card"),function(c){
      c.addEventListener("pointermove",function(e){
        var r=c.getBoundingClientRect();
        var mx=String(Math.round(e.clientX-r.left)), my=String(Math.round(e.clientY-r.top));
        if(c.getAttribute("data-mx")!==mx) c.setAttribute("data-mx",mx);
        if(c.getAttribute("data-my")!==my) c.setAttribute("data-my",my);
      });
    });
  }

  /* ---------- hero chat: bot "types" the reply, loops ---------- */
  var mu=$("m-u"), mt=$("m-t"), mb=$("m-b"), ml=$("m-l"), box=$("msgs");
  if(mu&&mb){
    var full=mb.getAttribute("data-text"), visible=true, alive=true, resume=null;
    var gate=function(){return visible&&!doc.hidden?Promise.resolve():new Promise(function(r){resume=r})};
    var pause=function(ms){return wait(ms).then(gate)};
    if(RM){
      [mu,mb,ml].forEach(function(el){el.classList.add("show")});
      
    }else{
      var reset=function(){
        [mu,mt,mb,ml].forEach(function(el){el.classList.remove("show")});
        mb.classList.remove("caret"); mb.textContent="";
      };
      var typeIt=async function(){
        for(var i=1;i<=full.length;i++){
          mb.textContent=full.slice(0,i);
          await gate();
          await wait(full.charAt(i-1)===" "?14:(/[.,—?]/.test(full.charAt(i-1))?90:22));
        }
      };
      var run=async function(){
        while(alive){
          reset(); await pause(700);
          mu.classList.add("show"); await pause(1100);
          mt.classList.add("show"); await pause(1500);
          mt.classList.remove("show"); await pause(250);
          mb.classList.add("show","caret"); await typeIt();
          mb.classList.remove("caret"); await pause(650);
          ml.classList.add("show"); await pause(6500);
          [mu,mb,ml].forEach(function(el){el.classList.remove("show")}); await pause(900);
        }
      };
      if("IntersectionObserver" in window){
        new IntersectionObserver(function(es){
          visible=es[0].isIntersecting;
          if(visible&&resume){var r=resume;resume=null;r()}
        },{threshold:.2}).observe(box);
      }
      doc.addEventListener("visibilitychange",function(){if(!doc.hidden&&visible&&resume){var r=resume;resume=null;r()}});
      reset(); run();
    }
  }

  /* ---------- calculator: stay on the page ---------- */
  var loss=$("loss-calc");
  if(loss) loss.addEventListener("submit",function(e){e.preventDefault()});

  /* ---------- calculator (animated numbers) ---------- */
  var SUPPORT=9900, SUPPORT_FULL=14900, IMPL=89000, IMPL_FIRST=62300;
  function num(el,min,max){
    var v=parseFloat(String(el.value).replace(",",".").replace(/\s/g,""));
    if(!isFinite(v)) v=0;
    return Math.min(max,Math.max(min,v));
  }
  var cur={}, raf={};
  function tween(id,to,sign){
    var el=$(id); if(!el) return;
    var from=cur[id]===undefined?to:cur[id];
    var show=function(v){el.textContent=(sign&&v<0?"\u2212":"")+rub(sign?Math.abs(v):v)};
    cancelAnimationFrame(raf[id]);
    if(RM||from===to){cur[id]=to;show(to);return}
    var t0=null,dur=520;
    (function step(ts){
      if(t0===null) t0=ts;
      var p=Math.min(1,(ts-t0)/dur), e=1-Math.pow(1-p,3), v=from+(to-from)*e;
      cur[id]=v; show(v);
      if(p<1) raf[id]=requestAnimationFrame(step); else{cur[id]=to;show(to)}
    })(performance.now());
  }
  function calc(){
    var a=num($("c-a"),0,100000), b=num($("c-b"),0,100), c=num($("c-c"),0,100), d=num($("c-d"),0,10000000), e=num($("c-e"),0,100);
    var lost=a*(b/100)*(c/100)*d, back=lost*(e/100), net=back-SUPPORT;
    tween("o-lost",lost); tween("o-back",back); tween("o-net",net,true);
    var v=$("o-verdict");
    var months=function(price){
      var m=price/net;
      return m<1?"меньше месяца":fmt.format(Math.ceil(m))+" мес.";
    };
    if(lost===0){
      v.textContent="Введите свои цифры: расчёт пересчитывается сразу.";
    }else if(net<=0){
      v.textContent="При этих цифрах возвращённая выручка не покрывает тариф «Лайт» ("+rub(SUPPORT)+"/мес). «Полный» — "+rub(SUPPORT_FULL)+"/мес. Бот вам сейчас, скорее всего, не нужен. Лучше честно проверить цифры, чем покупать лишнее.";
    }else{
      v.textContent="При этих допущениях бот приносит около "+rub(net)+" в месяц сверх тарифа «Лайт» ("+rub(SUPPORT)+"/мес). «Полный» — "+rub(SUPPORT_FULL)+"/мес. Внедрение первым клиентам ("+rub(IMPL_FIRST)+", пилот 29\u00a0000\u00a0\u20bd засчитывается) окупилось бы примерно за "+months(IMPL_FIRST)+". Обычная цена ("+rub(IMPL)+") — за "+months(IMPL)+". Это расчёт, а не обещание результата.";
    }
  }
  ["c-a","c-b","c-c","c-d","c-e"].forEach(function(i){var el=$(i);if(el) el.addEventListener("input",calc)});
  if($("c-a")) calc();
})();
