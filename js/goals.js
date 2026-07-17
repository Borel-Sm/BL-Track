/* ================================================
   GOALS
================================================ */
var GOAL_COLORS=['#b8ff57','#3df5c1','#a78bfa','#ffb830','#ff5f6d','#38bdf8','#f472b6','#fbbf24'];
var GOAL_EMOJIS=['&#x1F3AF;','&#x1F3CD;','&#x1F4F1;','&#x2708;','&#x1F6E1;','&#x1F3E0;','&#x1F4BB;','&#x1F697;','&#x1F48E;','&#x1F4DA;'];

function renderGoals(){
  var goals=getGoals(), grid=el('goals-grid'); if(!grid) return;
  if(!goals.length){
    grid.innerHTML='<div class="empty" style="grid-column:1/-1"><div class="empty-g">&#x1F3AF;</div><p>Nenhuma meta criada.<br>Clique em "+ Nova Meta" para come&#231;ar.</p></div>';
    return;
  }
  grid.innerHTML=goals.map(function(g,i){
    var pct=Math.min((g.current/g.target)*100,100), done=pct>=100;
    return '<div class="goal-card'+(done?' goal-complete':'')+'">'
      +'<div class="goal-header"><div><div class="goal-name">'+g.emoji+' '+esc(g.name)+'</div>'
      +'<div class="goal-cat" style="color:'+(g.color||'var(--mist)')+'">META FINANCEIRA</div></div>'
      +'<div class="goal-actions">'
      +'<button class="btn btn-glass btn-sm" onclick="openGoalContrib('+i+')">+ Aportar</button>'
      +'<button class="btn btn-danger btn-sm" onclick="deleteGoal('+i+')">&#x2715;</button></div></div>'
      +'<div class="goal-amounts"><div class="goal-current" style="color:'+(g.color||'var(--lime)')+'">'+(done?'&#x2705; ':'')+' R$ '+fmt(g.current)+'</div>'
      +'<div class="goal-target">meta R$ '+fmt(g.target)+'</div></div>'
      +'<div class="goal-track"><div class="goal-fill" style="width:'+pct.toFixed(1)+'%;background:'+(done?'var(--lime)':g.color||'var(--lime)')+'"></div></div>'
      +'<div class="goal-pct">'+pct.toFixed(1)+'%'+(done?' — &#x1F389; CONCLU&#205;DA!':'')+'</div></div>';
  }).join('');
}

function openGoalModal(){
  showModal('<div class="modal-title">Nova Meta</div>'
    +'<div class="fg"><label>Nome</label><input type="text" id="gm-name" placeholder="Ex: Comprar moto..." maxlength="50"/></div>'
    +'<div class="g2r">'
    +'<div class="fg"><label>Valor Alvo (R$)</label><input type="number" id="gm-target" placeholder="5000" min="1"/></div>'
    +'<div class="fg"><label>J&#225; tenho (R$)</label><input type="number" id="gm-current" placeholder="0" min="0" step="0.01"/></div></div>'
    +'<div class="fg"><label>Emoji</label>'
    +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">'
    +GOAL_EMOJIS.map(function(e){return '<button onclick="selEmoji(this,\''+e+'\')" style="font-size:1.2rem;background:rgba(255,255,255,.05);border:1px solid var(--rim);border-radius:8px;padding:6px 9px;cursor:pointer" data-e="'+e+'">'+e+'</button>'}).join('')
    +'</div><input type="hidden" id="gm-emoji" value="&#x1F3AF;"/></div>'
    +'<div class="fg"><label>Cor</label><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">'
    +GOAL_COLORS.map(function(c){return '<div onclick="selColor(this,\''+c+'\')" style="width:22px;height:22px;border-radius:50%;background:'+c+';cursor:pointer;border:2px solid transparent" data-c="'+c+'"></div>'}).join('')
    +'</div><input type="hidden" id="gm-color" value="'+GOAL_COLORS[0]+'"/></div>'
    +'<div class="modal-footer"><button class="btn btn-glass" onclick="closeModal()">Cancelar</button><button class="btn btn-lime" onclick="saveGoal()">Salvar</button></div>');
}
function selEmoji(btn,e){
  document.querySelectorAll('[data-e]').forEach(function(b){b.style.borderColor='var(--rim)'});
  btn.style.borderColor='var(--lime)'; el('gm-emoji').value=e;
}
function selColor(div,c){
  document.querySelectorAll('[data-c]').forEach(function(d){d.style.borderColor='transparent'});
  div.style.borderColor='white'; el('gm-color').value=c;
}
function saveGoal(){
  var name=el('gm-name').value.trim(), target=parseFloat(el('gm-target').value), current=parseFloat(el('gm-current').value)||0;
  var emoji=el('gm-emoji').value||'&#x1F3AF;', color=el('gm-color').value||GOAL_COLORS[0];
  if(!name||!target||target<=0) return toast('warn','Campos','Preencha nome e valor alvo.');
  var goals=getGoals(); goals.push({id:Date.now(),name:name,target:target,current:current,emoji:emoji,color:color});
  setGoals(goals); closeModal(); renderGoals(); toast('ok','Meta criada!',emoji+' '+name+' — R$ '+fmt(target));
}
function openGoalContrib(idx){
  var g=getGoals()[idx];
  showModal('<div class="modal-title">Aportar para '+g.emoji+' '+esc(g.name)+'</div>'
    +'<div style="font-family:var(--fm);font-size:.75rem;color:var(--mist);margin-bottom:14px">Atual: R$ '+fmt(g.current)+' / R$ '+fmt(g.target)+' ('+((g.current/g.target)*100).toFixed(1)+'%)</div>'
    +'<div class="fg"><label>Valor (R$)</label><input type="number" id="gc-val" placeholder="200" min="0.01" step="0.01"/></div>'
    +'<div class="modal-footer"><button class="btn btn-glass" onclick="closeModal()">Cancelar</button><button class="btn btn-lime" onclick="addGoalContrib('+idx+')">Confirmar</button></div>');
}
function addGoalContrib(idx){
  var v=parseFloat(el('gc-val').value); if(!v||v<=0) return toast('warn','Valor','Informe um valor.');
  var goals=getGoals(); goals[idx].current=Math.min(goals[idx].current+v,goals[idx].target*2);
  setGoals(goals); closeModal(); renderGoals();
  var done=goals[idx].current>=goals[idx].target;
  toast('ok',done?'Meta conclu&#237;da!':'Aporte registrado!','+R$ '+fmt(v));
}
function deleteGoal(idx){
  if(!confirm('Excluir esta meta?')) return;
  var goals=getGoals(); goals.splice(idx,1); setGoals(goals); renderGoals(); toast('info','Meta exclu&#237;da','');
}
