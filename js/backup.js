/* ================================================
   IMPORT CSV
================================================ */
function importCSV(event){
  var file=event.target.files[0]; if(!file) return;
  var reader=new FileReader();
  reader.onload=function(e){
    var lines=e.target.result.split('\n').filter(function(l){return l.trim()});
    var mk=getMK(), d=getMonthData(mk), imported=0, skipped=0;
    lines.forEach(function(line,idx){
      if(idx===0){var c=line.split(/[,;]/);if(isNaN(parseFloat(c[c.length-1])))return}
      var cols=line.split(/[,;]/);
      if(cols.length<2){skipped++;return}
      var date='',desc='',val=0;
      var maybeDate=cols[0].trim().replace(/"/g,'');
      var isDate=/^\d{4}-\d{2}-\d{2}$/.test(maybeDate)||/^\d{2}\/\d{2}\/\d{4}$/.test(maybeDate);
      if(isDate){
        date=maybeDate.indexOf('/')>=0?maybeDate.split('/').reverse().join('-'):maybeDate;
        desc=cols[1]?cols[1].trim().replace(/"/g,''):'Importado';
        val=Math.abs(parseFloat((cols[cols.length-1]||'0').trim().replace(/"/g,'').replace(',','.')));
      } else {
        desc=cols[0].trim().replace(/"/g,'')||'Importado';
        val=Math.abs(parseFloat((cols[1]||'0').trim().replace(/"/g,'').replace(',','.')));
        date=new Date().toISOString().split('T')[0];
      }
      if(!val||isNaN(val)||val<=0){skipped++;return}
      var cat=inferCat(desc);
      d.txs=d.txs||[];
      d.txs.unshift({id:Date.now()+idx,desc:desc,val:val,date:date,cat:cat,rec:false});
      imported++;
    });
    setMonthData(mk,d); buildMonthFilter(); render(); renderPatrimony(); renderRelatorios();
    toast('ok','Importados '+imported,skipped>0?skipped+' linha(s) ignorada(s)':'');
  };
  reader.readAsText(file,'UTF-8');
  event.target.value='';
}
function inferCat(desc){
  var d=desc.toLowerCase();
  if(/netflix|spotify|amazon|prime|disney|hbo/.test(d)) return 'Assinaturas';
  if(/uber|99|cabify|taxi|onibus|metro|gasolina|estacion/.test(d)) return 'Transporte';
  if(/farmacia|hospital|clinica|medico|dentista/.test(d)) return 'Saude';
  if(/academia|gym|crossfit/.test(d)) return 'Lazer';
  if(/investimento|tesouro|cdb|fundo|acoes|btc/.test(d)) return 'Investimentos';
  if(/aluguel|condominio|iptu/.test(d)) return 'Moradia';
  return 'Outros';
}

/* ================================================
   BACKUP / RESTORE
================================================ */
function backupJSON(){
  var data={months:getMonths(),goals:getGoals(),patGoal:getPatGoal(),recs:getRecs(),exported:new Date().toISOString(),version:'2.0'};
  var blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  var a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download='blbank_backup_'+todayMK()+'.json'; a.click();
  toast('ok','Backup salvo!','blbank_backup_'+todayMK()+'.json');
}
function restoreJSON(event){
  var file=event.target.files[0]; if(!file) return;
  if(!confirm('Isso substituir&#225; TODOS os dados pelo backup. Confirma?')){event.target.value='';return}
  var reader=new FileReader();
  reader.onload=function(e){
    try{
      var data=JSON.parse(e.target.result);
      if(data.months) setMonths(data.months);
      if(data.goals)  setGoals(data.goals);
      if(data.patGoal) setPatGoal(data.patGoal);
      if(data.recs)   setRecs(data.recs);
      buildMonthFilter(); render(); renderGoals(); renderPatrimony(); renderRelatorios(); renderRecurringSuggestions();
      toast('ok','Backup restaurado!','Dados de '+(data.exported||'?').split('T')[0]+' importados.');
    }catch(err){toast('danger','Erro','Arquivo inv&#225;lido.')}
  };
  reader.readAsText(file); event.target.value='';
}

/* CSV import */
  document.getElementById('csv-in').addEventListener('change', importCSV);
  document.getElementById('restore-in').addEventListener('change', restoreJSON);