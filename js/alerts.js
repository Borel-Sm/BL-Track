/* ================================================
   ALERTS / TOASTS
================================================ */
var _seen={};
function alertPush(type,title,msg){
  var k=title+msg; if(_seen[k]) return; _seen[k]=true;
  var map={warn:'al-warn',crit:'al-crit',good:'al-good'};
  var ico={warn:'&#x26A0;&#xFE0F;',crit:'&#x1F6A8;',good:'&#x2705;'};
  var div=document.createElement('div');
  div.className='al '+(map[type]||'al-warn');
  div.innerHTML='<span class="al-ico">'+ico[type]+'</span><div class="al-body"><strong>'+title+'</strong><span>'+msg+'</span></div><button class="al-x" onclick="this.parentElement.remove()">&#x2715;</button>';
  var a=el('alerts'); if(a) a.appendChild(div);
  setTimeout(function(){if(div.parentNode)div.remove()},14000);
}
function clearAlerts(){ var a=el('alerts'); if(a) a.innerHTML=''; _seen={}; }

function toast(type,title,msg){
  var map={ok:['var(--lime)','&#x2713;'],warn:['var(--amber)','&#x26A0;'],danger:['var(--coral)','&#x2715;'],info:['var(--mist)','&#x21BA;']};
  var tm=map[type]||map.info;
  var div=document.createElement('div'); div.className='toast';
  div.innerHTML='<div class="toast-l" style="background:'+tm[0]+'"></div><span style="font-size:.9rem;flex-shrink:0">'+tm[1]+'</span><div><div class="toast-title">'+title+'</div><div class="toast-msg">'+msg+'</div></div>';
  el('toasts').appendChild(div);
  setTimeout(function(){div.style.animation='toastOut .28s var(--ease) forwards';setTimeout(function(){div.remove()},280)},3800);
}
