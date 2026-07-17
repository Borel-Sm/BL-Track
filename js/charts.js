

/* ================================================
   GRAFICO DE PIZZA
================================================ */
function renderPieChart(txs){
  var canvas=el('pie-chart'), empty=el('pie-empty');
  var tot=txs.reduce(function(s,t){return s+t.val},0);
  el('chart-total').textContent='TOTAL R$ '+fmt(tot);
  if(!txs.length){canvas.style.display='none';if(empty)empty.style.display='flex';destroyChart('pie');return}
  canvas.style.display='block';if(empty)empty.style.display='none';
  var grouped={};
  txs.forEach(function(t){grouped[t.cat]=(grouped[t.cat]||0)+t.val});
  var keys=Object.keys(grouped);
  destroyChart('pie');
  charts['pie']=new Chart(canvas,{type:'doughnut',
    data:{labels:keys.map(function(k){return (CAT[k]?CAT[k].e:'&#x1F4E6;')+' '+k}),
      datasets:[{data:keys.map(function(k){return grouped[k]}),
        backgroundColor:keys.map(function(k){return (CAT[k]?CAT[k].c:'#8a90a8')+'28'}),
        borderColor:keys.map(function(k){return CAT[k]?CAT[k].c:'#8a90a8'}),
        borderWidth:2,hoverOffset:8}]},
    options:{responsive:true,maintainAspectRatio:false,cutout:'66%',
      plugins:{legend:{position:'right',labels:{color:'#8a90a8',font:{family:'JetBrains Mono',size:10},boxWidth:9,padding:10}},
        tooltip:{backgroundColor:'rgba(12,14,20,.95)',borderColor:'rgba(255,255,255,.09)',borderWidth:1,titleColor:'#f0f2f8',bodyColor:'#8a90a8',
          callbacks:{label:function(c){return ' R$ '+fmt(c.raw)+' ('+(c.raw/tot*100).toFixed(1)+'%)'}}}}}});
}