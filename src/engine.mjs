export const ZONES = ['North','Central','South'];
export const DEFAULT_TRAVEL = {North:{North:6,Central:12,South:22},Central:{North:12,Central:6,South:12},South:{North:22,Central:12,South:6}};
export function mins(t){ const m=/^(\d{2}):(\d{2})$/.exec(String(t)); return m&&+m[1]<24&&+m[2]<60?+m[1]*60+ +m[2]:NaN; }
export const time = n => `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
const int = n => Number.isSafeInteger(n) && n >= 0;
export const MAX_RECORDS=30;
export function validLocation(x){return (x.lat==null&&x.lon==null)||(typeof x.lat==='number'&&typeof x.lon==='number'&&Number.isFinite(x.lat)&&Number.isFinite(x.lon)&&Math.abs(x.lat)<=85&&Math.abs(x.lon)<=180);}
export function distanceKm(a,b){if(a.lat==null||a.lon==null||b.lat==null||b.lon==null)return null;const rad=x=>x*Math.PI/180, dlat=rad(b.lat-a.lat),dlon=rad(b.lon-a.lon),h=Math.sin(dlat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dlon/2)**2;return 6371*2*Math.asin(Math.sqrt(Math.min(1,h)));}
// Geodesic distance is NOT a road route. Never reduce coordinator estimates.
export function travelMinutes(s,a,b){const km=distanceKm(a,b);return Math.max(s.travel[a.zone][b.zone],km===null?0:Math.ceil(km*1.5/25*60));}
export function validate(s){
  if(!Number.isFinite(mins(s.now))||!Number.isFinite(mins(s.cutoff))) throw Error('Enter valid times.');
  // Same-day window: a closed window simply produces no new trips.
  for(const k of ['donors','needs','volunteers']){
    if(!Array.isArray(s[k])||s[k].length>MAX_RECORDS) throw Error('Use at most 30 records per category.');
    const ids=new Set();
    for(const x of s[k]){
      if(!x.id||ids.has(x.id)||!String(x.name||'').trim()||!ZONES.includes(x.zone)) throw Error('Each record needs a unique ID, name and valid zone.'); ids.add(x.id);
      if(!validLocation(x)) throw Error('Enter both valid coordinates or leave both blank.');
      if(!int(x.qty)||x.qty>10000) throw Error('Quantities must be whole numbers between 0 and 10,000.');
      if(k==='donors'&&(!Number.isFinite(mins(x.ready))||!Number.isFinite(mins(x.until))||mins(x.ready)>=mins(x.until))) throw Error('Donor safe-until time must be after ready time.');
      if(k==='needs'&&(!Number.isFinite(mins(x.deadline))||![1,2,3].includes(x.priority))) throw Error('Enter a valid recipient deadline and priority.');
    }
  }
  for(const a of ZONES) for(const b of ZONES){const n=s.travel?.[a]?.[b];if(!int(n)||n<1||n>120) throw Error('Travel estimates must be 1-120 minutes.');}
}
export function route(s,d,r,v){
  if(!d.safe||!v.available||!d.qty||!r.qty||!v.qty) return null;
  if(s.blocked?.includes([v.zone,d.zone].sort().join('|'))||s.blocked?.includes([d.zone,r.zone].sort().join('|'))) return null;
  const start=mins(s.now), pickup=Math.max(start+travelMinutes(s,v,d),mins(d.ready)), arrive=pickup+5+travelMinutes(s,d,r)+3;
  if(arrive>Math.min(mins(s.cutoff),mins(r.deadline),mins(d.until))) return null;
  return {donorId:d.id,needId:r.id,volunteerId:v.id,pickup,arrive,duration:arrive-start,priority:r.priority};
}
const compareVolume=(a,b)=> b.meals-a.meals || b.priority-a.priority || a.duration-b.duration || a.trips.length-b.trips.length;
export function optimize(s,width=160,policy='volume'){
  validate(s);
  const D=s.donors,R=s.needs,V=s.volunteers.filter(v=>v.available&&v.qty>0).sort((a,b)=>b.qty-a.qty||a.id.localeCompare(b.id));
  width=Math.max(1,Math.min(width, D.length*R.length>200?24:160));
  const groups=ZONES.map(z=>R.map((r,i)=>r.zone===z?i:-1).filter(i=>i>=0)).map(indices=>({indices,total:indices.reduce((t,i)=>t+R[i].qty,0)})).filter(g=>g.total);
  const score=st=>groups.map(g=>1-g.indices.reduce((t,i)=>t+st.r[i],0)/g.total).sort((a,b)=>a-b);
  const compare=policy==='fair'?(a,b)=>{const x=score(a),y=score(b);for(let i=0;i<x.length;i++)if(Math.abs(x[i]-y[i])>1e-9)return y[i]-x[i];return compareVolume(a,b);}:compareVolume;
  let states=[{d:D.map(x=>x.qty),r:R.map(x=>x.qty),meals:0,priority:0,duration:0,trips:[]}];
  const routes=V.map(v=>D.flatMap((d,i)=>R.flatMap((r,j)=>{const p=route(s,d,r,v);return p?[{i,j,p}]:[];})));
  for(let k=0;k<V.length;k++){
    const v=V[k], pool=new Map();
    const offer=x=>{const key=x.d.join(',')+'|'+x.r.join(',');const old=pool.get(key);if(!old||compare(x,old)<0)pool.set(key,x);};
    for(const st of states){
      offer(st);
      for(const {i,j,p} of routes[k]){
        const max=Math.min(st.d[i],st.r[j],v.qty); if(!max)continue;
        // Explore a full load and strategic partial loads, retaining the best bounded set of states.
        const choices=new Set([max,Math.floor(max/2)]);
        for(const other of st.r.slice(0, D.length*R.length>200?3:10)) if(other>0&&st.d[i]-other>0&&st.d[i]-other<max) choices.add(st.d[i]-other);
        for(const q of choices){if(q<1)continue;const d=st.d.slice(),r=st.r.slice();d[i]-=q;r[j]-=q;offer({d,r,meals:st.meals+q,priority:st.priority+q*p.priority,duration:st.duration+p.duration,trips:[...st.trips,{...p,qty:q}]});}
      }
    }
    states=[...pool.values()].sort(compare).slice(0,width);
  }
  let best=states.sort(compare)[0];
  // Always include the first-feasible comparator and diverse greedy orders.
  for(const order of [s.volunteers, V, [...V].reverse()]){
    const d=D.map(x=>x.qty),r=R.map(x=>x.qty),candidate={d,r,meals:0,priority:0,duration:0,trips:[]};
    for(const v of order){if(!v.available)continue;const choices=[];for(let i=0;i<D.length;i++)for(let j=0;j<R.length;j++){const q=Math.min(d[i],r[j],v.qty),p=q&&route(s,D[i],R[j],v);if(p)choices.push({i,j,p,q});}if(order!==s.volunteers)choices.sort((a,b)=>b.q-a.q||b.p.priority-a.p.priority||a.p.duration-b.p.duration);const t=choices[0];if(!t)continue;d[t.i]-=t.q;r[t.j]-=t.q;candidate.meals+=t.q;candidate.priority+=t.q*t.p.priority;candidate.duration+=t.p.duration;candidate.trips.push({...t.p,qty:t.q});}
    if(compare(candidate,best)<0)best=candidate;
  }
  return {...best,unmet:best.r.reduce((a,b)=>a+b,0),surplus:best.d.reduce((a,b)=>a+b,0),algorithm:'Bounded beam search; feasible, not guaranteed globally optimal'};
}
export function baseline(s){
  validate(s);const d=s.donors.map(x=>x.qty),r=s.needs.map(x=>x.qty);let meals=0;
  for(const v of s.volunteers){if(!v.available)continue;outer:for(let i=0;i<d.length;i++)for(let j=0;j<r.length;j++)if(d[i]>0&&r[j]>0&&route(s,s.donors[i],s.needs[j],v)){const q=Math.min(d[i],r[j],v.qty);d[i]-=q;r[j]-=q;meals+=q;break outer;}}
  return meals;
}
export function confirm(s,trip,actualTime){
  const d=s.donors.find(x=>x.id===trip.donorId),r=s.needs.find(x=>x.id===trip.needId),v=s.volunteers.find(x=>x.id===trip.volunteerId);
  if(!d||!r||!v||!v.available||!d.safe||!int(trip.qty)||trip.qty<1||trip.qty>Math.min(d.qty,r.qty,v.qty)) throw Error('This trip is no longer valid. Replan first.');
  const actual=mins(actualTime);if(!Number.isFinite(actual)||actual<mins(s.now)||actual>Math.min(mins(s.cutoff),mins(d.until),mins(r.deadline))) throw Error('Record a valid handover time between current planning time and the safe cutoff.');
  const receipt={...trip,donor:d.name,recipient:r.name,volunteer:v.name,actualTime};
  d.qty-=trip.qty;r.qty-=trip.qty;v.available=false;s.receipts.push(receipt);s.now=actualTime;return receipt;
}
export function demo(){const s={now:'17:05',cutoff:'18:00',travel:structuredClone(DEFAULT_TRAVEL),donors:[{id:'d1',name:'Al Noor Mosque',zone:'North',qty:65,ready:'17:05',until:'18:00',safe:true},{id:'d2',name:'Community Kitchen',zone:'Central',qty:45,ready:'17:12',until:'18:00',safe:true},{id:'d3',name:'Mercy Kitchen',zone:'South',qty:30,ready:'17:10',until:'18:00',safe:true}],needs:[{id:'r1',name:'Family Support Centre',zone:'South',qty:55,deadline:'17:55',priority:3},{id:'r2',name:'Al Rahma Mosque',zone:'North',qty:45,deadline:'17:45',priority:2},{id:'r3',name:'Community Shelter',zone:'Central',qty:25,deadline:'18:00',priority:2}],volunteers:[{id:'v1',name:'Volunteer A',zone:'North',qty:45,available:true},{id:'v2',name:'Volunteer B',zone:'Central',qty:40,available:true},{id:'v3',name:'Volunteer C',zone:'South',qty:30,available:true},{id:'v4',name:'Volunteer D',zone:'Central',qty:20,available:true}],receipts:[],mode:'demo'};const coords=[[12.823,45.034],[12.806,45.036],[12.803,45.043],[12.803,45.046],[12.825,45.041],[12.808,45.043],[12.822,45.031],[12.809,45.038],[12.804,45.041],[12.804,45.037]];[...s.donors,...s.needs,...s.volunteers].forEach((r,i)=>{[r.lat,r.lon]=coords[i]});return s;}
