var charts = {};
var patChartInst = null;

/* ================================================
   INIT
================================================ */
function init(){
  document.getElementById('exp-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('hdr-month').textContent =
    new Date().toLocaleDateString('pt-BR',{month:'long',year:'numeric'}).toUpperCase();
  document.getElementById('income-input').addEventListener('keydown',function(e){ if(e.key==='Enter') saveIncome(); });

  /* Tab click handler */
  document.querySelectorAll('.tab').forEach(function(tab){
    tab.addEventListener('click', function(){
      switchTab(tab.dataset.page, tab);
    });
  });

  /* CSV import */
  document.getElementById('csv-in').addEventListener('change', importCSV);
  document.getElementById('restore-in').addEventListener('change', restoreJSON);

  buildMonthFilter();
  render();
  renderGoals();
  renderPatrimony();
  renderRelatorios();
}

/* ================================================
   TABS
================================================ */
function switchTab(name, tabEl){
  document.querySelectorAll('.page').forEach(function(p){p.classList.remove('active')});
  document.querySelectorAll('.tab').forEach(function(t){t.classList.remove('active')});
  var page=el('page-'+name); if(page) page.classList.add('active');
  if(tabEl) tabEl.classList.add('active');
  if(name==='metas') renderGoals();
  if(name==='patrimonio') renderPatrimony();
  if(name==='relatorios') renderRelatorios();
  if(name==='lancamentos') render();
  if(name==='dashboard') render();
}

/* ================================================
   MODAL
================================================ */
function showModal(html){
  var w=el('modal-wrap');
  w.style.display='flex';
  w.className='modal-overlay';
  w.innerHTML='<div class="modal">'+html+'</div>';
  w.onclick=function(e){if(e.target===w)closeModal()};
}
function closeModal(){var w=el('modal-wrap');w.style.display='none';w.innerHTML=''}

document.addEventListener('DOMContentLoaded',init);
