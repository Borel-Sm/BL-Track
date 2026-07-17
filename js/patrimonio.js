/* ================================================
   PATRIMONY
================================================ */
function renderPatrimony(){
  var allM=getMonths(), mks=Object.keys(allM).sort();
  var patByMonth={}, acc=0;
  mks.forEach(function(mk){
    var txs=(allM[mk].txs||[]), inv=txs.filter(function(t){return t.cat==='Investimentos'||t.cat==='Reserva'}).reduce(function(s,t){return s+t.val},0);
    acc+=inv; patByMonth[mk]=acc;
  });
  var total=acc;
  var prevTotal=mks.length>=2?patByMonth[mks[mks.length-2]]||0:0;
  var growth=total-prevTotal;
  el('pat-total').textContent='R$ '+fmt(total);
  el('pat-stats').innerHTML=
    '<div class="pat-stat"><div class="pat-stat-v" style="color:'+(growth>=0?'var(--lime)':'var(--coral)')+'">'+(growth>=0?'+':'')+'R$ '+fmt(growth)+'</div><div class="pat-stat-l">vs. m&#234;s anterior</div></div>'
    +'<div class="pat-stat"><div class="pat-stat-v" style="color:var(--lav)">'+mks.length+'</div><div class="pat-stat-l">meses de hist&#243;rico</div></div>'
    +'<div class="pat-stat"><div class="pat-stat-v" style="color:var(--cyan)">R$ '+fmt(mks.length>0?total/mks.length:0)+'</div><div class="pat-stat-l">m&#233;dia mensal</div></div>';
  var pg=getPatGoal();
  if(el('pat-goal-input')) el('pat-goal-input').value=pg||'';
  var pgBar=el('pat-goal-bar');
  if(pg>0){
    var pct=Math.min((total/pg)*100,100);
    pgBar.innerHTML='<div style="display:flex;justify-content:space-between;font-family:var(--fm);font-size:.67rem;margin-bottom:6px"><span style="color:var(--lime)">R$ '+fmt(total)+'</span><span style="color:var(--ghost)">meta R$ '+fmt(pg)+'</span></div>'
      +'<div class="track" style="height:7px"><div class="fill" style="width:'+pct.toFixed(1)+'%;background:var(--lime)"></div></div>'
      +'<div style="font-family:var(--fm);font-size:.63rem;color:var(--mist);margin-top:5px">'+pct.toFixed(1)+'% da meta</div>';
  } else { pgBar.innerHTML=''; }
  var isEmpty=mks.length===0||Object.values(patByMonth).every(function(v){return v===0});
  var pe=el('pat-empty'); if(pe) pe.style.display=isEmpty?'flex':'none';
  if(!isEmpty){
    var canvas=el('pat-chart');
    if(patChartInst){patChartInst.destroy();patChartInst=null}
    patChartInst=new Chart(canvas,{type:'line',
      data:{labels:mks.map(mkLabel),datasets:[{label:'Patrimônio',data:mks.map(function(mk){return patByMonth[mk]}),borderColor:'#b8ff57',backgroundColor:'rgba(184,255,87,.07)',fill:true,tension:.4,borderWidth:2,pointBackgroundColor:'#b8ff57',pointBorderColor:'#b8ff57',pointRadius:5,pointHoverRadius:8}]},
      options:{responsive:true,maintainAspectRatio:false,
        scales:{x:{ticks:{color:'#3a3f52',font:{family:'JetBrains Mono',size:10}},grid:{color:'rgba(255,255,255,.04)'}},y:{ticks:{color:'#3a3f52',font:{family:'JetBrains Mono',size:10},callback:function(v){return 'R$'+fmtK(v)}},grid:{color:'rgba(255,255,255,.04)'}}},
        plugins:{legend:{display:false},tooltip:{backgroundColor:'rgba(12,14,20,.95)',borderColor:'rgba(255,255,255,.09)',borderWidth:1,callbacks:{label:function(c){return 'R$ '+fmt(c.raw)}}}}}});
  }
}
function savePatGoal(){
  var v=parseFloat(el('pat-goal-input').value); if(!v||v<=0) return toast('warn','Valor','Informe um valor.');
  setPatGoal(v); renderPatrimony(); toast('ok','Meta salva!','Meta: R$ '+fmt(v));
}
