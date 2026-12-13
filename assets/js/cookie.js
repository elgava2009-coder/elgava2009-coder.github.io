(function(){
  "use strict";
  var KEY="vesper-cookie-notice";

  function readAck(){
    try{return localStorage.getItem(KEY)==="1"}catch(e){return false}
  }
  function writeAck(){
    try{localStorage.setItem(KEY,"1")}catch(e){}
  }

  function init(){
    if(!document.body||readAck()) return;

    var href=document.body.getAttribute("data-privacy-href")||"privacy.html";
    var bar=document.createElement("div");
    bar.className="cookie";
    bar.setAttribute("role","region");
    bar.setAttribute("aria-label","Уведомление о файлах cookie");

    var text=document.createElement("p");
    text.appendChild(document.createTextNode("Счётчиков и рекламных cookie на сайте нет. В браузере сохраняется только отметка, что вы закрыли это сообщение, и она никуда не отправляется. Подробности — в "));
    var link=document.createElement("a");
    link.href=href;
    link.textContent="политике конфиденциальности";
    text.appendChild(link);
    text.appendChild(document.createTextNode("."));

    var btn=document.createElement("button");
    btn.type="button";
    btn.className="btn btn-line btn-sm";
    btn.textContent="Понятно";
    btn.addEventListener("click",function(){
      writeAck();
      document.body.classList.remove("has-cookie");
      bar.remove();
    });

    bar.appendChild(text);
    bar.appendChild(btn);
    document.body.classList.add("has-cookie");
    document.body.appendChild(bar);
  }

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init);
  else init();
})();
