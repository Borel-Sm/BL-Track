const LS_MONTHS  = 'ft_months';
const LS_GOALS   = 'ft_goals';
const LS_PATGOAL = 'ft_patGoal';
const LS_RECS    = 'ft_recs';

function getMonths(){ var r=localStorage.getItem(LS_MONTHS); return r?JSON.parse(r):{} }
function setMonths(d){ localStorage.setItem(LS_MONTHS,JSON.stringify(d)) }
function getMonthData(mk){ var a=getMonths(); return a[mk]||{income:0,txs:[]} }
function setMonthData(mk,data){ var a=getMonths(); a[mk]=data; setMonths(a) }
function getGoals(){ var r=localStorage.getItem(LS_GOALS); return r?JSON.parse(r):[] }
function setGoals(g){ localStorage.setItem(LS_GOALS,JSON.stringify(g)) }
function getPatGoal(){ var r=localStorage.getItem(LS_PATGOAL); return r?parseFloat(r):0 }
function setPatGoal(v){ localStorage.setItem(LS_PATGOAL,v) }
function getRecs(){ var r=localStorage.getItem(LS_RECS); return r?JSON.parse(r):[] }
function setRecs(r){ localStorage.setItem(LS_RECS,JSON.stringify(r)) }