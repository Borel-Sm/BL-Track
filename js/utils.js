/* ================================================
   CATEGORIES
================================================ */

var CAT = {
  'Moradia':       {e:'',c:'#7e2f02',bg:'rgba(56,189,248,.12)',g:'N'},
  'Saude':         {e:'',c:'#4b8aff',bg:'rgba(167,139,250,.12)',g:'N'},
  'Educacao':      {e:'',c:'#60a5fa',bg:'rgba(96,165,250,.12)',g:'N'},
  'Cartao':        {e:'',c:'#64027c',bg:'rgba(255,126,179,.12)',g:'N'},
  'Transporte':    {e:'',c:'#ffc815',bg:'rgba(255,184,48,.12)',g:'N'},
  'Lazer':         {e:'',c:'#5be06d',bg:'rgba(36, 251, 36, 0.16)',g:'D'},
  'Assinaturas':   {e:'',c:'#9e0808',bg:'rgba(232,121,249,.12)',g:'D'},
  'Vestuario':     {e:'',c:'#20065e',bg:'rgba(251,113,133,.12)',g:'D'},
  'Outros':        {e:'',c:'#501b49',bg:'rgba(244,114,182,.12)',g:'D'},
  'Investimentos': {e:'',c:'#98ff07',bg:'rgba(184,255,87,.12)',g:'F'},
  'Reserva':       {e:'',c:'#103a1d',bg:'rgba(56,189,248,.12)',g:'F'}
};

/* ================================================
   50 / 30 / 20 RULE
================================================ */

var RULE_GROUPS = [
  {
    key:'N',
    label:'Necessidades',
    pct:.50,
    color:'#3df5c1',
    cats:['Alimentacao','Moradia','Saude','Educacao','Cartao','Transporte'],
    hint:'50% — GASTOS ESSENCIAIS'
  },
  {
    key:'D',
    label:'Desejos',
    pct:.30,
    color:'#ffb830',
    cats:['Lazer','Assinaturas','Vestuario','Outros'],
    hint:'30% — DESEJOS E LAZER'
  },
  {
    key:'F',
    label:'Futuro',
    pct:.20,
    color:'#b8ff57',
    cats:['Investimentos','Reserva'],
    hint:'20% — INVESTIMENTOS E EMERGÊNCIA'
  }
];

/* ================================================
   UTILS
================================================ */

function fmt(n){
  return Number(n || 0).toLocaleString('pt-BR',{
    minimumFractionDigits:2,
    maximumFractionDigits:2
  });
}

function fmtK(n){
  return n >= 1000
    ? (n/1000).toFixed(0)+'k'
    : Math.round(n).toString();
}

function esc(s){
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;');
}

function el(id){
  return document.getElementById(id);
}

function mkLabel(mk){
  var p = mk.split('-');
  return new Date(p[0], p[1]-1, 1)
    .toLocaleDateString('pt-BR',{
      month:'short',
      year:'2-digit'
    });
}

function destroyChart(k){
  if(charts[k]){
    charts[k].destroy();
    delete charts[k];
  }
}

function todayMK(){
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0');
}

function getMK(){
  var s = document.getElementById('month-filter');
  return s ? s.value : todayMK();
}

function toggleRec(){
  var inp = document.getElementById('exp-rec');
  var row = document.getElementById('rec-toggle');

  var isOn = inp.value === '1';

  inp.value = isOn ? '0' : '1';
  row.classList.toggle('active', !isOn);
}