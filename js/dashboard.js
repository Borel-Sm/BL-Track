/* ================================================
   MONTH FILTER
================================================ */
function buildMonthFilter(){
  var sel = document.getElementById('month-filter');
  var cur = sel.value || todayMK();
  var all = getMonths();
  var months = Object.keys(all);
  if(months.indexOf(todayMK())<0) months.push(todayMK());
  months.sort().reverse();
  sel.innerHTML = months.map(function(mk){
    var parts = mk.split('-');
    var lbl = new Date(parts[0],parts[1]-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
    lbl = lbl.charAt(0).toUpperCase()+lbl.slice(1);
    return '<option value="'+mk+'"'+(mk===cur?' selected':'')+'>'+lbl+'</option>';
  }).join('');
  if(!sel.value && months.length) sel.value = months[0];
}

/* ================================================
   RENDER
================================================ */
function render(){
  var mk=getMK(), d=getMonthData(mk), txs=d.txs||[], inc=d.income||0;
  var tot=txs.reduce(function(s,t){return s+t.val},0);
  var bal=inc-tot;
  var inv=txs.filter(function(t){return t.cat==='Investimentos'||t.cat==='Reserva'}).reduce(function(s,t){return s+t.val},0);

  el('kv-income').textContent = inc>0?'R$ '+fmt(inc):'R$ —';
  el('kv-exp').textContent    = 'R$ '+fmt(tot);
  el('kv-exp-pct').textContent= inc>0?(Math.round(tot/inc*100)+'% da renda'):'';
  el('kv-invest').textContent = 'R$ '+fmt(inv);

  var bel=el('kv-bal');
  bel.textContent='R$ '+fmt(Math.abs(bal));
  if(inc>0&&bal<0){bel.style.color='var(--coral)';bel.classList.add('blink');el('bal-accent').style.background='linear-gradient(90deg,var(--coral),#ff9060)'}
  else{bel.style.color='var(--cyan)';bel.classList.remove('blink');el('bal-accent').style.background='linear-gradient(90deg,var(--cyan),var(--lime))'}
  el('kv-bal-sub').textContent=inc>0?(Math.round(bal/inc*100)+'% da renda'):'Renda — Gastos';
  el('inc-display').textContent=inc>0?'R$ '+fmt(inc):'R$ —';

  renderScore(txs,inc);
  renderInsights(txs,inc,mk);
  renderTopCatBanner(txs,inc);
  renderDaysBar(txs,inc);
  renderRuleBars(txs,inc);
  renderPieChart(txs);
  renderTop(txs);
  renderHistory(txs,mk);
  renderRecurringSuggestions();
}

/* ================================================
   SCORE
================================================ */
function renderScore(txs,income){
  var tot=txs.reduce(function(s,t){return s+t.val},0);
  var inv=txs.filter(function(t){return t.cat==='Investimentos'||t.cat==='Reserva'}).reduce(function(s,t){return s+t.val},0);
  var des=txs.filter(function(t){return RULE_GROUPS[1].cats.indexOf(t.cat)>=0}).reduce(function(s,t){return s+t.val},0);
  var cc=txs.filter(function(t){return t.cat==='Cartao'}).reduce(function(s,t){return s+t.val},0);
  var bal=income-tot;
  var criteria=[
    {ok:inv>0,               label:'Investe regularmente',      pts:25},
    {ok:income>0&&des<=income*.30, label:'Desejos dentro de 30%',  pts:20},
    {ok:!!txs.find(function(t){return t.cat==='Reserva'}), label:'Mant&#233;m reserva de emerg&#234;ncia', pts:20},
    {ok:income>0&&cc<=income*.20,  label:'Cart&#227;o controlado',   pts:15},
    {ok:income>0&&bal>=income*.10, label:'Saldo acima de 10%',      pts:20}
  ];
  var score=criteria.reduce(function(s,c){return s+(c.ok?c.pts:0)},0);
  var color=score>=80?'var(--lime)':score>=50?'var(--amber)':'var(--coral)';
  var circ=2*Math.PI*34, off=circ-(score/100)*circ;
  ['score-num'].forEach(function(id){var e=el(id);if(e){e.textContent=score;e.style.color=color}});
  var rf=el('score-ring-fill'); if(rf){rf.style.stroke=color;rf.style.strokeDashoffset=off}
  var itemsHtml=criteria.map(function(c){return '<div class="score-item"><span>'+(c.ok?'&#x2705;':'&#x274C;')+'</span><span style="color:'+(c.ok?'var(--snow)':'var(--mist)')+'">'+c.label+'</span></div>'}).join('');
  if(el('score-items')) el('score-items').innerHTML=itemsHtml;
  if(el('score-detail')) el('score-detail').innerHTML=criteria.map(function(c){return '<div class="score-item" style="margin-bottom:6px"><span>'+(c.ok?'&#x2705;':'&#x274C;')+'</span><span style="flex:1;color:'+(c.ok?'var(--snow)':'var(--mist)')+'">'+c.label+'</span><span style="font-family:var(--fm);font-size:.65rem;color:'+(c.ok?color:'var(--ghost)')+'">' +c.pts+'pts</span></div>'}).join('');
}

/* ================================================
   BARRAS DE REGRAS
================================================ */
function renderRuleBars(txs,income){
  var cont=el('rule-bars');
  if(income<=0){cont.innerHTML='<div class="empty"><div class="empty-g">&#x25D1;</div><p>Informe sua renda</p></div>';return}
  var groups=RULE_GROUPS.map(function(g){
    return Object.assign({},g,{
      baseLimit:income*g.pct,
      spent:txs.filter(function(t){return g.cats.indexOf(t.cat)>=0}).reduce(function(s,t){return s+t.val},0)
    })
  });
  groups.forEach(function(g){g.overflow=Math.max(0,g.spent-g.baseLimit);g.over=g.overflow>0});
  var totalSpent=groups.reduce(function(s,g){return s+g.spent},0);
  var gFree=Math.max(0,income-totalSpent);
  var okSum=groups.filter(function(g){return !g.over}).reduce(function(s,g){return s+g.pct},0);
  groups.forEach(function(g){
    if(g.over){g.eff=g.baseLimit}
    else{var share=okSum>0?(g.pct/okSum)*gFree:0; g.eff=Math.min(g.baseLimit,g.spent+share)}
  });
  var html='';
  groups.forEach(function(g){
    var red=!g.over&&(g.eff<g.baseLimit-0.01);
    var can=Math.max(0,g.eff-g.spent), cut=g.baseLimit-g.eff;
    var bRef=g.over?g.baseLimit:(g.eff>0?g.eff:1);
    var bPct=Math.min((g.spent/bRef)*100,100);
    var ratio=g.eff>0?g.spent/g.eff:1;
    var fill=g.over?'#ff5f6d':ratio>=1?'#ff5f6d':ratio>.85?'#ffb830':g.color;
    var dot=g.over?'var(--coral)':red?'var(--amber)':g.color;
    var status='';
    if(g.over)       status='<div class="over-label">&#x26A0; ULTRAPASSOU +R$ '+fmt(g.overflow)+'</div>';
    else if(can<=.01)status='<div class="over-label" style="color:var(--coral)">&#x26D4; SALDO ESGOTADO</div>';
    else if(red)     status='<div class="over-label" style="color:var(--amber)">&#x2193; cortado R$ '+fmt(cut)+' &middot; dispon&#237;vel R$ '+fmt(can)+'</div>';
    else             status='<div class="rule-hint">dispon&#237;vel R$ '+fmt(can)+'</div>';
    html+='<div class="rule-item">'
      +'<div class="rule-head"><div class="rule-name"><div class="rule-dot" style="background:'+dot+'"></div>'+g.label+'<span style="font-family:var(--fm);font-size:.6rem;color:var(--ghost);margin-left:4px">'+(g.pct*100).toFixed(0)+'%</span></div>'
      +'<div class="rule-amounts"><span class="rule-spent" style="color:'+dot+'">R$ '+fmt(g.spent)+'</span>'
      +'<span class="rule-limit">'+(red?'<s style="opacity:.35">R$ '+fmt(g.baseLimit)+'</s> R$ '+fmt(g.eff):'limite R$ '+fmt(g.eff))+'</span></div></div>'
      +'<div class="track"><div class="fill" style="width:'+bPct.toFixed(1)+'%;background:'+fill+'"></div></div>'
      +status+'<div class="rule-hint">'+g.hint+' &middot; '+bPct.toFixed(1)+'% utilizado</div></div>';
  });
  cont.innerHTML=html;
}


/* ================================================
   TOP 5
================================================ */
function renderTop(txs){
  var e=el('top-list');
  if(!txs.length){e.innerHTML='<div class="empty"><div class="empty-g">&#x2191;</div><p>Nenhum gasto</p></div>';return}
  var top=txs.slice().sort(function(a,b){return b.val-a.val}).slice(0,5);
  var badges=['&#x2460;','&#x2461;','&#x2462;','&#x2463;','&#x2464;'];
  e.innerHTML=top.map(function(t,i){
    var m=CAT[t.cat]||{e:'&#x1F4E6;',c:'#8a90a8',bg:'rgba(138,144,168,.1)'};
    return '<div class="top-item"><span class="top-num">'+badges[i]+'</span>'
      +'<div class="top-ico" style="background:'+m.bg+'">'+m.e+'</div>'
      +'<div class="top-info"><div class="top-d">'+esc(t.desc)+'</div><div class="top-cat" style="color:'+m.c+'">'+t.cat+'</div></div>'
      +'<span class="top-v">R$ '+fmt(t.val)+'</span></div>';
  }).join('');
}

/* ================================================
   HISTORY
================================================ */
function renderHistory(txs,mk){
  var c=el('hist-count'); if(c) c.textContent=txs.length+' REGISTRO'+(txs.length!==1?'S':'');
  renderTxList('tx-list',txs,mk);
  renderTxList('tx-list-2',txs,mk);
}
function renderTxList(elId,txs,mk){
  var cont=el(elId); if(!cont) return;
  if(!txs.length){cont.innerHTML='<div class="empty"><div class="empty-g">&#x1F4C2;</div><p>Nenhum lan&#231;amento</p></div>';return}
  cont.innerHTML=txs.map(function(t,i){
    var m=CAT[t.cat]||{e:'&#x1F4E6;',c:'#8a90a8',bg:'rgba(138,144,168,.1)'};
    var df=new Date(t.date+'T00:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'short'});
    return '<div class="tx" style="animation-delay:'+Math.min(i*.028,.3)+'s">'
      +'<div class="tx-ico" style="background:'+m.bg+';color:'+m.c+'">'+m.e+'</div>'
      +'<div><div class="tx-d">'+esc(t.desc)+'</div>'
      +'<div class="tx-m"><span class="tx-date">'+df+'</span>'
      +'<span class="tx-badge" style="background:'+m.bg+';color:'+m.c+'">'+t.cat+'</span>'
      +(t.rec?'<span class="tx-rec">&#x267B;&#xFE0F; recorrente</span>':'')+'</div></div>'
      +'<span class="tx-v">&minus; R$ '+fmt(t.val)+'</span>'
      +'<button class="tx-del" onclick="deleteTx(\''+mk+'\','+t.id+')" title="Excluir">&#x2715;</button></div>';
  }).join('');
}


/* ================================================
   TOP CATEGORY BANNER
   Mostra a categoria com maior gasto do mês e
   o peso dela no orçamento total.
================================================ */
function renderTopCatBanner(txs, income) {
  var wrap = el('top-cat-banner-wrap'); if (!wrap) return;
  if (!txs.length) { wrap.innerHTML = ''; return; }

  // Agrupa por categoria
  var catTotals = {};
  txs.forEach(function(t) { catTotals[t.cat] = (catTotals[t.cat]||0) + t.val; });
  var topCat = Object.keys(catTotals).sort(function(a,b){return catTotals[b]-catTotals[a]})[0];
  var topVal = catTotals[topCat];
  var totAll  = txs.reduce(function(s,t){return s+t.val},0);
  var pctOfTotal = totAll > 0 ? (topVal/totAll*100) : 0;
  var pctOfIncome= income > 0 ? (topVal/income*100) : 0;
  var m = CAT[topCat] || {e:'📦', c:'#8a90a8', bg:'rgba(138,144,168,.1)'};

  // Cor do banner baseada no peso
  var bClass = pctOfTotal > 50 ? 'crit' : pctOfTotal > 35 ? 'warn' : 'ok';
  var bColor = bClass==='crit' ? 'var(--coral)' : bClass==='warn' ? 'var(--amber)' : m.c;
  var msg = pctOfTotal > 50
    ? 'Aten&ccedil;&atilde;o: esse gasto est&aacute; consumindo mais da metade do seu or&ccedil;amento.'
    : pctOfTotal > 35
      ? 'Esse item est&aacute; pesando bastante. Avalie se h&aacute; como reduzir.'
      : 'Distribui&ccedil;&atilde;o saud&aacute;vel — nenhuma categoria est&aacute; dominando.';

  wrap.innerHTML = '<div class="top-cat-banner '+bClass+'">'
    +'<div class="top-cat-banner-ico">'+m.e+'</div>'
    +'<div class="top-cat-banner-body">'
    +'<div class="top-cat-banner-label">&#x1F525; Maior gasto do m&ecirc;s</div>'
    +'<div class="top-cat-banner-title" style="color:'+bColor+'">'+topCat+' &mdash; R$ '+fmt(topVal)+'</div>'
    +'<div class="top-cat-banner-sub">'+msg+(income>0?' &middot; '+pctOfIncome.toFixed(0)+'% da renda':'')+'</div>'
    +'</div>'
    +'<div class="top-cat-banner-pct" style="color:'+bColor+'">'+pctOfTotal.toFixed(0)+'%</div>'
    +'</div>';
}

/* ================================================
   DAYS REMAINING
   Mostra quantos dias restam no mês e quanto
   saldo isso representa por dia — baseado no
   saldo REAL, não em projeção de gastos.
================================================ */
function renderDaysBar(txs, income) {
  var wrap = el('days-bar-wrap'); if (!wrap) return;
  if (!income) { wrap.innerHTML = ''; return; }

  var today    = new Date();
  var y = today.getFullYear(), m = today.getMonth()+1;
  var daysInMonth = new Date(y, m, 0).getDate();
  var daysPassed  = today.getDate();
  var daysLeft    = daysInMonth - daysPassed;

  var tot = txs.reduce(function(s,t){return s+t.val},0);
  var bal = income - tot;

  // % do mês que passou
  var monthPct = (daysPassed / daysInMonth) * 100;
  var circ = 2 * Math.PI * 22; // r=22
  var dashArr = (monthPct / 100) * circ;

  // Cor: vermelho se saldo negativo, âmbar se menos de R$50/dia, verde se ok
  var perDay  = daysLeft > 0 ? bal / daysLeft : 0;
  var ringColor = bal < 0 ? '#ff5f6d' : perDay < 50 ? '#ffb830' : '#3df5c1';

  var mainText, detailText;
  if (bal <= 0) {
    mainText  = 'Saldo esgotado &mdash; R$ '+fmt(Math.abs(bal))+' no vermelho';
    detailText= 'Evite qualquer gasto novo at&eacute; o pr&oacute;ximo m&ecirc;s.';
  } else if (daysLeft === 0) {
    mainText  = 'Hoje &eacute; o &uacute;ltimo dia do m&ecirc;s';
    detailText= 'Saldo restante: R$ '+fmt(bal)+'.';
  } else {
    mainText  = daysLeft+' dias restantes &middot; R$ '+fmt(perDay)+'/dia dispon&iacute;vel';
    detailText= 'Saldo atual R$ '+fmt(bal)+' dividido pelos '+daysLeft+' dias que faltam.';
  }

  wrap.innerHTML = '<div class="days-bar">'
    +'<div class="days-ring">'
    +'<svg viewBox="0 0 50 50" width="52" height="52">'
    +'<circle class="days-ring-bg" cx="25" cy="25" r="22"/>'
    +'<circle class="days-ring-fill" cx="25" cy="25" r="22" stroke="'+ringColor+'" stroke-dasharray="'+dashArr.toFixed(1)+' '+circ.toFixed(1)+'"/>'
    +'</svg>'
    +'<div class="days-center">'
    +'<div class="days-num" style="color:'+ringColor+'">'+daysPassed+'</div>'
    +'<div class="days-lbl">dia</div>'
    +'</div></div>'
    +'<div class="days-body">'
    +'<div class="days-title">Dias do m&ecirc;s &mdash; '+daysPassed+'/'+daysInMonth+'</div>'
    +'<div class="days-main">'+mainText+'</div>'
    +'<div class="days-detail">'+detailText+'</div>'
    +'</div></div>';
}

/* ================================================
   INSIGHTS ENGINE
   Substitui a previsão de fim de mês por sugestões
   contextuais baseadas nos dados reais do usuário.
================================================ */
function renderInsights(txs, income, mk) {
  var cont = el('insights-panel');
  if (!cont) return;

  /* Sem renda: exibe apenas dica de configuração */
  if (!income) {
    cont.innerHTML = insightCard('idle','&#x1F4B0;','Configure sua renda','Informe seu sal&aacute;rio na aba Lan&ccedil;amentos para ativar as sugest&otilde;es personalizadas.','').html;
    return;
  }

  var tot  = txs.reduce(function(s,t){return s+t.val},0);
  var bal  = income - tot;
  var inv  = txs.filter(function(t){return t.cat==='Investimentos'||t.cat==='Reserva'}).reduce(function(s,t){return s+t.val},0);
  var des  = txs.filter(function(t){return RULE_GROUPS[1].cats.indexOf(t.cat)>=0}).reduce(function(s,t){return s+t.val},0);
  var nec  = txs.filter(function(t){return RULE_GROUPS[0].cats.indexOf(t.cat)>=0}).reduce(function(s,t){return s+t.val},0);
  var cc   = txs.filter(function(t){return t.cat==='Cartao'}).reduce(function(s,t){return s+t.val},0);
  var invLim= income * 0.20;
  var desLim= income * 0.30;
  var necLim= income * 0.50;

  var cards = [];

  /* ── 1. SALDO LIVRE ──────────────────────────
     Sempre presente. Cor muda conforme saúde.  */
  var balPct = income > 0 ? (bal / income) * 100 : 0;
  var balType = bal < 0 ? 'crit' : balPct < 10 ? 'warn' : balPct < 25 ? 'info' : 'ok';
  var balIco  = bal < 0 ? '&#x1F6A8;' : balPct < 10 ? '&#x26A0;&#xFE0F;' : '&#x2705;';
  var balMsg  = bal < 0
    ? 'Voc&ecirc; gastou R$ '+fmt(Math.abs(bal))+' a mais do que recebeu. Revise os gastos urgentemente.'
    : balPct < 10
      ? 'Saldo muito apertado. Evite qualquer gasto n&atilde;o essencial at&eacute; o pr&oacute;ximo m&ecirc;s.'
      : balPct < 25
        ? 'Saldo moderado. Guarde o restante ou direcione para investimentos.'
        : 'Saldo saud&aacute;vel! Considere investir R$ '+fmt(bal * 0.5)+' do que sobrou.';
  cards.push(insightCard(balType, balIco, 'Saldo Livre',
    '<span class="insight-val" style="color:'+(bal<0?'var(--coral)':balPct<25?'var(--amber)':'var(--lime)')+'">R$ '+fmt(Math.abs(bal))+'</span>', balMsg));

  /* ── 2. INVESTIMENTOS ────────────────────────
     Se não investiu: incentiva. Se investiu: parabeniza com %  */
  if (!inv) {
    var sugestInv = fmt(income * 0.10);
    cards.push(insightCard('warn','&#x1F4C8;','Investimento Zerado',
      'Voc&ecirc; ainda n&atilde;o registrou nenhum investimento neste m&ecirc;s.',
      'Comece com pelo menos 10% da renda (R$ '+sugestInv+'). Peque&ntilde;os aportes constantes fazem grande diferen&ccedil;a.'));
  } else {
    var invPct = (inv / income) * 100;
    var invType = invPct >= 20 ? 'ok' : invPct >= 10 ? 'info' : 'warn';
    cards.push(insightCard(invType,'&#x1F3AF;','Investimentos',
      '<span class="insight-val" style="color:var(--lime)">R$ '+fmt(inv)+'</span>',
      invPct >= 20
        ? 'Excelente! Voc&ecirc; atingiu a meta de 20% da renda investidos. Continue assim!'
        : invPct >= 10
          ? 'Bom come&ccedil;o! Voc&ecirc; est&aacute; investindo '+invPct.toFixed(0)+'%. A meta recomendada &eacute; 20% (R$ '+fmt(invLim)+').'
          : 'Voc&ecirc; investiu apenas '+invPct.toFixed(0)+'% da renda. Tente chegar a R$ '+fmt(invLim-inv)+' a mais este m&ecirc;s.'));
  }

  /* ── 3. DESEJOS ──────────────────────────────*/
  if (des > desLim) {
    cards.push(insightCard('crit','&#x1F6D1;','Desejos Estourados',
      '<span class="insight-val" style="color:var(--coral)">+R$ '+fmt(des - desLim)+'</span>',
      'Voc&ecirc; gastou R$ '+fmt(des)+' em lazer/desejos, '+((des/income)*100).toFixed(0)+'% da renda. O limite recomendado &eacute; R$ '+fmt(desLim)+'. Reduza assinaturas, delivery e lazer no pr&oacute;ximo m&ecirc;s.'));
  } else if (des > desLim * 0.80) {
    cards.push(insightCard('warn','&#x26A0;&#xFE0F;','Desejos Próximos do Limite',
      '<span class="insight-val" style="color:var(--amber)">R$ '+fmt(desLim - des)+' restam</span>',
      'Voc&ecirc; j&aacute; usou '+((des/desLim)*100).toFixed(0)+'% do or&ccedil;amento de lazer/desejos. Use com cuidado at&eacute; o fim do m&ecirc;s.'));
  } else if (des < desLim * 0.5 && bal > income * 0.3) {
    cards.push(insightCard('ok','&#x1F389;','Desejos sob Controle',
      '<span class="insight-val" style="color:var(--cyan)">R$ '+fmt(desLim - des)+' livres</span>',
      'Voc&ecirc; tem R$ '+fmt(desLim - des)+' dispon&iacute;veis para lazer/desejos dentro da regra 30%. Aproveite sem culpa!'));
  }

  /* ── 4. NECESSIDADES ─────────────────────────*/
  if (nec > necLim) {
    cards.push(insightCard('crit','&#x1F4CB;','Necessidades Estouradas',
      '<span class="insight-val" style="color:var(--coral)">+R$ '+fmt(nec - necLim)+'</span>',
      'Gastos essenciais (moradia, alimenta&ccedil;&atilde;o, etc.) ultrapassaram 50% da renda. Avalie se h&aacute; custos fixos que podem ser renegociados.'));
  }

  /* ── 5. CARTÃO DE CRÉDITO ───────────────────*/
  if (cc > income * 0.30) {
    cards.push(insightCard('crit','&#x1F4B3;','Cartão Alto',
      '<span class="insight-val" style="color:var(--coral)">R$ '+fmt(cc)+'</span>',
      'Fatura do cart&atilde;o representa '+((cc/income)*100).toFixed(0)+'% da renda. Parcelas altas podem comprometer meses futuros. Considere quitá-lo com o saldo dispon&iacute;vel.'));
  } else if (cc > income * 0.20) {
    cards.push(insightCard('warn','&#x1F4B3;','Cartão Elevado',
      '<span class="insight-val" style="color:var(--amber)">R$ '+fmt(cc)+'</span>',
      'Cart&atilde;o j&aacute; representa '+((cc/income)*100).toFixed(0)+'% da renda. O limite recomendado &eacute; 20%. Evite novas compras parceladas.'));
  }

  /* ── 6. RESERVA DE EMERGÊNCIA ───────────────*/
  var hasReserva = txs.some(function(t){return t.cat==='Reserva'});
  var reservaTotal = txs.filter(function(t){return t.cat==='Reserva'}).reduce(function(s,t){return s+t.val},0);
  if (!hasReserva && bal > income * 0.15) {
    cards.push(insightCard('info','&#x1F6E1;','Construa sua Reserva',
      'Voc&ecirc; tem R$ '+fmt(bal)+' de saldo livre.',
      'Direcione ao menos R$ '+fmt(Math.min(bal*0.5, income*0.10))+' para uma Reserva de Emerg&ecirc;ncia. Meta: 6&times; seus gastos mensais.'));
  }

  /* ── 7. PARABÉNS (mês zero gastos) ─────────*/
  if (!txs.length) {
    cont.innerHTML = insightCard('idle','&#x1F4DD;','Nenhum Lan&ccedil;amento','Comece registrando seus gastos do m&ecirc;s na aba Lan&ccedil;amentos.','Quanto mais voc&ecirc; registrar, mais precisas ser&atilde;o as sugest&otilde;es.').html;
    return;
  }

  /* Limita a 3 cards mais relevantes (os mais críticos primeiro) */
  var priority = ['crit','warn','info','ok','idle'];
  cards.sort(function(a,b){ return priority.indexOf(a._type) - priority.indexOf(b._type); });
  cont.innerHTML = cards.slice(0,3).map(function(c){return c.html}).join('');
}

function insightCard(type, ico, label, valHtml, sub) {
  var html = '<div class="insight-card insight-'+type+'">'
    +'<div class="insight-ico">'+ico+'</div>'
    +'<div class="insight-body">'
    +'<div class="insight-label">'+label+'</div>'
    +(valHtml ? '<div>'+valHtml+'</div>' : '')
    +(sub ? '<div class="insight-sub">'+sub+'</div>' : '')
    +'</div></div>';
  return { _type: type, html: html };
}

/* ================================================
   WHATSAPP SHARE
   Gera um relatório textual do mês atual e abre
   o WhatsApp com a mensagem pré-preenchida.
================================================ */
function shareWhatsApp() {
  var mk   = getMK();
  var d    = getMonthData(mk);
  var txs  = d.txs || [];
  var inc  = d.income || 0;
  var tot  = txs.reduce(function(s,t){return s+t.val},0);
  var bal  = inc - tot;
  var inv  = txs.filter(function(t){return t.cat==='Investimentos'||t.cat==='Reserva'}).reduce(function(s,t){return s+t.val},0);

  var parts    = mk.split('-');
  var mesLabel = new Date(parts[0], parts[1]-1, 1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
  mesLabel = mesLabel.charAt(0).toUpperCase() + mesLabel.slice(1);

  var catTotals = {};
  txs.forEach(function(t){ catTotals[t.cat] = (catTotals[t.cat]||0)+t.val; });
  var catLines = Object.keys(catTotals)
    .sort(function(a,b){return catTotals[b]-catTotals[a]})
    .map(function(k){ return '  - '+k+': R$ '+fmt(catTotals[k]); })
    .join('%0A');

  var des = txs.filter(function(t){return RULE_GROUPS[1].cats.indexOf(t.cat)>=0}).reduce(function(s,t){return s+t.val},0);
  var cc  = txs.filter(function(t){return t.cat==='Cartao'}).reduce(function(s,t){return s+t.val},0);
  var scoreVal = [
    inv>0?25:0,
    inc>0&&des<=inc*.30?20:0,
    txs.some(function(t){return t.cat==='Reserva'})?20:0,
    inc>0&&cc<=inc*.20?15:0,
    inc>0&&bal>=inc*.10?20:0
  ].reduce(function(a,b){return a+b},0);

  var balSign = bal >= 0 ? '+' : '-';
  var statusMsg = bal < 0
    ? 'Saldo negativo este mes!'
    : scoreVal >= 80 ? 'Excelente controle financeiro!'
    : scoreVal >= 50 ? 'Ainda da pra melhorar.'
    : 'Atencao aos gastos!';

  var NL = '%0A';
  var msg = '*Relatorio Financeiro - ' + mesLabel + '*' + NL
    + NL
    + 'Renda: R$ ' + fmt(inc) + NL
    + 'Gastos: R$ ' + fmt(tot) + (inc>0 ? ' (' + Math.round(tot/inc*100) + '%)' : '') + NL
    + 'Saldo: ' + balSign + 'R$ ' + fmt(Math.abs(bal)) + NL
    + 'Investido: R$ ' + fmt(inv) + NL
    + NL
    + '*Por Categoria:*' + NL
    + (catLines || '  (nenhum gasto)') + NL
    + NL
    + '*Score: ' + scoreVal + '/100*' + NL
    + statusMsg + NL
    + NL
    + '_Gerado pelo BL BANK_';

  window.open('https://wa.me/?text=' + msg, '_blank');
}
