import {ZONES,mins,optimize,baseline,route,validate} from './engine.mjs';
const total=(rows)=>rows.reduce((a,r)=>a+r.qty,0);
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?(s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2:0;};
export function coverage(s,trips=[]){return ZONES.map(zone=>{const needs=s.needs.filter(n=>n.zone===zone),demand=total(needs),served=trips.filter(t=>needs.some(n=>n.id===t.needId)).reduce((a,t)=>a+t.qty,0);return {zone,demand,served,unmet:demand-served,ratio:demand?served/demand:null};});}
export function fairPlan(s){
 const high=optimize(s),fair=optimize(s,120,'fair');
 // Limit the total-volume tradeoff to 10%; prioritize the least-served zone, then throughput.
 const vector=p=>coverage(s,p.trips).filter(x=>x.demand).map(x=>x.ratio).sort((a,b)=>a-b);
 const better=(a,b)=>{const x=vector(a),y=vector(b);for(let i=0;i<x.length;i++)if(Math.abs(x[i]-y[i])>1e-9)return x[i]>y[i];return a.meals>b.meals;};
 const selected=fair.meals>=Math.ceil(high.meals*.9)&&better(fair,high)?fair:high;
 return {...selected,algorithm:'Bounded search: zone equity, urgent needs, volume and travel; not globally optimal',coverage:coverage(s,selected.trips),volumeReference:high.meals,tradeoff:high.meals-selected.meals,baseline:baseline(s)};
}
export function forecast(s,history=[]){
 const rows=history.filter(x=>Number.isFinite(x.demand)&&Number.isFinite(x.supply)&&x.demand>=0&&x.supply>=0).slice(-14),n=rows.length;
 // Empirical median and observed range, not a calibrated probability or confidence interval.
 const demand=total(s.needs),supply=total(s.donors.filter(d=>d.safe&&mins(d.until)>mins(s.now))),plan=fairPlan(s);
 const historyDemand=rows.map(x=>x.demand),historySupply=rows.map(x=>x.supply);
 const historical=n>=3?{demand:Math.round(med(historyDemand)),supply:Math.round(med(historySupply)),demandRange:[Math.min(...historyDemand),Math.max(...historyDemand)],supplyRange:[Math.min(...historySupply),Math.max(...historySupply)]}:null;
 return {days:n,historical,remainingDemand:demand,verifiedSupply:supply,planned:plan.meals,uncovered:plan.unmet,zones:plan.coverage,alerts:[...(plan.unmet?[{kind:'coverage',quantity:plan.unmet}]:[]),...(demand>supply?[{kind:'supply',quantity:demand-supply}]:[]),...(historical&&historical.demand>historical.supply?[{kind:'historical',quantity:historical.demand-historical.supply}]:[]),...(!historical?[{kind:'cold_start',quantity:n}]:[])]};
}
export function simulate(s,scenario){
 validate(s);const before=fairPlan(s),copy=structuredClone(s);let extra=Number(scenario.surge??0),loss=Number(scenario.loss??0),delay=Number(scenario.delay??0),shortage=Number(scenario.shortage??0);
 for(const [x,max] of [[extra,100],[loss,30],[delay,60],[shortage,100]])if(!Number.isInteger(x)||x<0||x>max)throw Error('Invalid scenario values.');
 for(const r of copy.needs)r.qty=Math.min(10000,r.qty+Math.ceil(r.qty*extra/100));
 for(const d of copy.donors)d.qty=Math.floor(d.qty*(100-shortage)/100);
 const available=copy.volunteers.filter(v=>v.available).sort((a,b)=>b.qty-a.qty||a.id.localeCompare(b.id));for(const v of available.slice(0,loss))v.available=false;
 for(const a of ZONES)for(const b of ZONES)copy.travel[a][b]=Math.min(120,copy.travel[a][b]+delay);
 const after=fairPlan(copy);return {before:{meals:before.meals,unmet:before.unmet,zones:before.coverage},after:{meals:after.meals,unmet:after.unmet,zones:after.coverage},demand:total(copy.needs),availableVolunteers:copy.volunteers.filter(v=>v.available).length,scenario:{surge:extra,loss,delay,shortage},limitation:'Unreserved capacity only; deterministic stress test, not field results or a prediction.'};
}
