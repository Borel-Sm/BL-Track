/* ================================================
   RELATORIOS
================================================ */
function renderRelatorios(){
  var allM=getMonths(), mks=Object.keys(allM).sort().slice(-12);
  destroyChart('line'); destroyChart('bar');
  var lc=el('line-chart');
  if(lc&&mks.length>0){
    var gastos=mks.map(function(mk){return (allM[mk].txs||[]).filter(function(t){return t.cat!=='Investimentos'&&t.cat!=='Reserva'}).reduce(function(s,t){return s+t.val},0)});
    var invest=mks.map(function(mk){return (allM[mk].txs||[]).filter(function(t){return t.cat==='Investimentos'||t.cat==='Reserva'}).reduce(function(s,t){return s+t.val},0)});
    var saldo=mks.map(function(mk,i){return Math.max(0,(allM[mk].income||0)-gastos[i]-invest[i])});
    charts['line']=new Chart(lc,{type:'line',
      data:{labels:mks.map(mkLabel),datasets:[
        {label:'Gastos',data:gastos,borderColor:'#ff5f6d',backgroundColor:'rgba(255,95,109,.07)',fill:true,tension:.4,borderWidth:2,pointBackgroundColor:'#ff5f6d',pointBorderColor:'#ff5f6d',pointRadius:4,pointHoverRadius:7},
        {label:'Investimentos',data:invest,borderColor:'#b8ff57',backgroundColor:'rgba(184,255,87,.07)',fill:true,tension:.4,borderWidth:2,pointBackgroundColor:'#b8ff57',pointBorderColor:'#b8ff57',pointRadius:4,pointHoverRadius:7},
        {label:'Saldo',data:saldo,borderColor:'#3df5c1',backgroundColor:'rgba(61,245,193,.05)',fill:true,tension:.4,borderWidth:2,pointBackgroundColor:'#3df5c1',pointBorderColor:'#3df5c1',pointRadius:4,pointHoverRadius:7}]},
      options:{responsive:true,maintainAspectRatio:false,
        scales:{x:{ticks:{color:'#3a3f52',font:{family:'JetBrains Mono',size:10}},grid:{color:'rgba(255,255,255,.04)'}},y:{ticks:{color:'#3a3f52',font:{family:'JetBrains Mono',size:10},callback:function(v){return 'R$'+fmtK(v)}},grid:{color:'rgba(255,255,255,.04)'}}},
        plugins:{legend:{labels:{color:'#8a90a8',font:{family:'JetBrains Mono',size:10},boxWidth:10}},tooltip:{backgroundColor:'rgba(12,14,20,.95)',borderColor:'rgba(255,255,255,.09)',borderWidth:1,callbacks:{label:function(c){return c.dataset.label+': R$ '+fmt(c.raw)}}}}}});
  }
  var allTxs=Object.values(allM).reduce(function(a,d){return a.concat(d.txs||[])},[]);
  var catT={};
  allTxs.forEach(function(t){catT[t.cat]=(catT[t.cat]||0)+t.val});
  var ck=Object.keys(catT).sort(function(a,b){return catT[b]-catT[a]});
  var bc=el('bar-chart');
  if(bc&&ck.length>0){
    charts['bar']=new Chart(bc,{type:'bar',
      data:{labels:ck.map(function(k){return (CAT[k]?CAT[k].e:'')+''+k}),
        datasets:[{data:ck.map(function(k){return catT[k]}),backgroundColor:ck.map(function(k){return (CAT[k]?CAT[k].c:'#8a90a8')+'55'}),borderColor:ck.map(function(k){return CAT[k]?CAT[k].c:'#8a90a8'}),borderWidth:1,borderRadius:5}]},
      options:{responsive:true,maintainAspectRatio:false,
        scales:{x:{ticks:{color:'#3a3f52',font:{family:'JetBrains Mono',size:9}},grid:{display:false}},y:{ticks:{color:'#3a3f52',font:{family:'JetBrains Mono',size:9},callback:function(v){return 'R$'+fmtK(v)}},grid:{color:'rgba(255,255,255,.04)'}}},
        plugins:{legend:{display:false},tooltip:{backgroundColor:'rgba(12,14,20,.95)',borderColor:'rgba(255,255,255,.09)',borderWidth:1,callbacks:{label:function(c){return 'R$ '+fmt(c.raw)}}}}}});
  }
  var rl=el('rec-list'); if(!rl) return;
  var recs=getRecs();
  if(!recs.length){rl.innerHTML='<div class="empty"><div class="empty-g">&#x267B;&#xFE0F;</div><p>Nenhum recorrente</p></div>';return}
  rl.innerHTML=recs.map(function(r,i){
    var m=CAT[r.cat]||{e:'&#x1F4E6;',c:'#8a90a8',bg:'rgba(138,144,168,.1)'};
    return '<div class="tx" style="margin-bottom:5px"><div class="tx-ico" style="background:'+m.bg+';color:'+m.c+'">'+m.e+'</div>'
      +'<div><div class="tx-d">'+esc(r.desc)+'</div><div class="tx-m"><span class="tx-badge" style="background:'+m.bg+';color:'+m.c+'">'+r.cat+'</span></div></div>'
      +'<span class="tx-v">R$ '+fmt(r.val)+'</span>'
      +'<button class="tx-del" onclick="deleteRecurring('+i+')" title="Remover">&#x2715;</button></div>';
  }).join('');
}

/* ================================================
   EXPORT XLSX
================================================ */
function exportXLSX(){
  var mk=getMK(),d=getMonthData(mk),txs=d.txs||[];
  if(!txs.length) return toast('warn','Sem dados','Nenhum lan&#231;amento para exportar.');
  var rows=[['Data','Descri&#231;&#227;o','Categoria','Valor (R$)','Recorrente']];
  txs.slice().sort(function(a,b){return a.date.localeCompare(b.date)}).forEach(function(t){
    rows.push([t.date,t.desc,t.cat,t.val.toFixed(2),t.rec?'Sim':'N&#227;o']);
  });
  var ws=XLSX.utils.aoa_to_sheet(rows);
  ws['!cols']=[{wch:12},{wch:35},{wch:22},{wch:14},{wch:12}];
  var wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,mkLabel(mk));
  XLSX.writeFile(wb,'blbank_'+mk+'.xlsx');
  toast('ok','Exportado!','blbank_'+mk+'.xlsx');
}

/* Tab click handler */
  document.querySelectorAll('.tab').forEach(function(tab){
    tab.addEventListener('click', function(){
      switchTab(tab.dataset.page, tab);
    });
  });

  