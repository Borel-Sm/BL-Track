/* ================================================
   SAVE INCOME
================================================ */
function saveIncome(){
  var v = parseFloat(document.getElementById('income-input').value);
  if(!v||v<=0) return toast('warn','Aten&#231;&#227;o','Informe um valor v&#225;lido.');
  var mk=getMK(), d=getMonthData(mk);
  d.income=v; setMonthData(mk,d);
  document.getElementById('income-input').value='';
  buildMonthFilter(); render();
  toast('ok','Renda salva!','R$ '+fmt(v)+' — '+mkLabel(mk));
}

/* ================================================
   ADICIONAR DESPESA
================================================ */
function addExpense(){
  var desc = document.getElementById('exp-desc').value.trim();
  var val  = parseFloat(document.getElementById('exp-val').value);
  var date = document.getElementById('exp-date').value;
  var cat  = document.getElementById('exp-cat').value;
  var rec  = document.getElementById('exp-rec').value === '1';
  if(!desc)       return toast('warn','Campo vazio','Preencha a descri&#231;&#227;o.');
  if(!val||val<=0)return toast('warn','Valor inv&#225;lido','Informe um valor maior que zero.');
  if(!date)       return toast('warn','Data','Selecione uma data.');
  if(!cat)        return toast('warn','Categoria','Selecione uma categoria.');

  var txMK = date.slice(0,7);
  var d = getMonthData(txMK);
  var income = d.income||0;

  /* Rules */
  if(RULE_GROUPS[1].cats.indexOf(cat)>=0 && income>0){
    var ds=(d.txs||[]).filter(function(t){return RULE_GROUPS[1].cats.indexOf(t.cat)>=0}).reduce(function(s,t){return s+t.val},0)+val;
    if(ds>income*0.30) alertPush('warn','Limite de Desejos','Voc&#234; est&#225; ultrapassando 30% da renda em desejos/lazer.');
  }


  if(cat==='Investimentos') toast('ok','Ótimo aporte!','Investir é construir o futuro!');

  var tx={id:Date.now(),desc:desc,val:val,date:date,cat:cat,rec:rec};
  d.txs=[tx].concat(d.txs||[]);
  setMonthData(txMK,d);
  if(rec) saveRecurring({desc:desc,val:val,cat:cat});

  document.getElementById('exp-desc').value='';
  document.getElementById('exp-val').value='';
  document.getElementById('exp-cat').value='';
  document.getElementById('exp-rec').value='0'; var rt=document.getElementById('rec-toggle'); if(rt) rt.classList.remove('active');
  document.getElementById('exp-date').value=new Date().toISOString().split('T')[0];

  buildMonthFilter(); render(); renderPatrimony(); renderRelatorios(); checkLowBalance(txMK);
  renderRecurringSuggestions();
  if(cat!=='Investimentos') toast('ok','Lan&#231;ado!',desc+' — R$ '+fmt(val));
}

/* ================================================
   RECORRENCIAS
================================================ */
function saveRecurring(item){
  var recs=getRecs();
  var exists=recs.some(function(r){return r.desc===item.desc&&r.cat===item.cat});
  if(!exists){recs.push(item);setRecs(recs);}
}

function deleteRecurring(idx){
  var recs=getRecs(); recs.splice(idx,1); setRecs(recs);
  renderRecurringSuggestions(); renderRelatorios();
  toast('info','Removido','Recorrente exclu&#237;do.');
}

function addRecurringTx(desc,val,cat){
  var mk=getMK(), d=getMonthData(mk);
  var tx={id:Date.now(),desc:desc,val:val,date:new Date().toISOString().split('T')[0],cat:cat,rec:true};
  d.txs=[tx].concat(d.txs||[]);
  setMonthData(mk,d);
  buildMonthFilter(); render(); renderPatrimony(); renderRelatorios(); renderRecurringSuggestions();
  toast('ok','Recorrente lan&#231;ado!',desc+' — R$ '+fmt(val));
}
function renderRecurringSuggestions(){
  var wrap=document.getElementById('rec-suggest-wrap'); if(!wrap) return;
  var mk=getMK(), recs=getRecs(), d=getMonthData(mk), txs=d.txs||[];
  var pending=recs.filter(function(r){
    return !txs.some(function(t){return t.desc===r.desc&&t.cat===r.cat&&t.date.slice(0,7)===mk});
  });
  if(!pending.length){wrap.innerHTML='';return;}
  var html='<div class="rec-suggest"><div class="rec-suggest-title">&#x267B;&#xFE0F; Recorrentes pendentes &mdash; '+mkLabel(mk)+'</div>';
  pending.forEach(function(r){
    html+='<div class="rec-item"><div class="rec-desc">'+esc(r.desc)+' <span style="font-size:.68rem;color:var(--ghost)">'+r.cat+'</span></div>'
      +'<div class="rec-val">R$ '+fmt(r.val)+'</div>'
      +'<button class="btn btn-cyan btn-sm" onclick="addRecurringTx(\''+esc(r.desc)+'\','+r.val+',\''+r.cat+'\')">+ Lan&#231;ar</button></div>';
  });
  wrap.innerHTML=html+'</div>';
}

/* ================================================
   DELETE TX
================================================ */
function deleteTx(mk,id){
  if(!confirm('Excluir este lan&#231;amento?')) return;
  var d=getMonthData(mk); d.txs=(d.txs||[]).filter(function(t){return t.id!==id});
  setMonthData(mk,d); render(); renderPatrimony(); renderRelatorios();
  toast('info','Removido','Lan&#231;amento exclu&#237;do.');
}

/* ================================================
   CLEAR
================================================ */
function clearTransactions(){
  if(!confirm('Apagar APENAS as transa&#231;&#245;es do m&#234;s selecionado?')) return;
  var mk=getMK(),d=getMonthData(mk); d.txs=[]; setMonthData(mk,d);
  clearAlerts(); render(); renderPatrimony(); renderRelatorios();
  toast('info','Limpo','Transa&#231;&#245;es apagadas.');
}
function clearAll(){
  if(!confirm('ATEN&#199;&#195;O: apagar TODOS os dados de TODOS os meses?\nIsso inclui metas e recorrentes.')) return;
  [LS_MONTHS,LS_GOALS,LS_PATGOAL,LS_RECS].forEach(function(k){localStorage.removeItem(k)});
  clearAlerts(); buildMonthFilter(); render(); renderGoals(); renderPatrimony(); renderRelatorios(); renderRecurringSuggestions();
  toast('danger','Reset','Todos os dados removidos.');
}

/* ================================================
   TOGGLE
================================================ */

function toggleRec(){
  var inp = document.getElementById('exp-rec');
  var row = document.getElementById('rec-toggle');
  var isOn = inp.value === '1';
  inp.value = isOn ? '0' : '1';
  row.classList.toggle('active', !isOn);
}