// Real HTTP API + actual view/action code in a DOM stub. Not a browser/device test.
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
function ui(fetcher,preview=true,path='/'){
 const root={innerHTML:''},dialog={open:false,addEventListener(){},showModal(){this.open=true;},close(){this.open=false;}},toast={};
 const context=vm.createContext({document:{body:{dataset:preview?{preview:'true'}:{}},querySelector:s=>s==='#root'?root:s==='#dialog'?dialog:s==='#toast'?toast:null,addEventListener(){},title:''},window:{addEventListener(){},scrollTo(){}},history:{pushState(){},replaceState(){}},location:{pathname:path,search:''},URLSearchParams,Intl,Date,console,encodeURIComponent,setTimeout:()=>0,clearTimeout(){},fetch:fetcher});
 vm.runInContext(source,context);
 return {context,root,dialog};
}
test('preview entry has no unavailable auth actions; normal mode retains institutional entry',()=>{
 const preview=ui();assert.match(preview.root.innerHTML,/data-action="guided"/);
 assert.doesNotMatch(preview.root.innerHTML,/data-action="(?:register|login|join)"/);
 const normal=ui(undefined,false);assert.match(normal.root.innerHTML,/data-action="register"/);
 assert.match(normal.root.innerHTML,/data-action="login"/);
 assert.match(normal.root.innerHTML,/href="\/judge\/"/);
});
test('guided flow follows real plan, disruption and actual handover; export stays fictional',async()=>{
 const child=spawn(process.execPath,['src/server.mjs'],{env:{...process.env,DEMO_ONLY:'1',PORT:'0',HOST:'127.0.0.1',SECURE_COOKIES:'0',PUBLIC_ORIGIN:'',RENDER_EXTERNAL_URL:''},stdio:['ignore','pipe','pipe']});
 try{
  const port=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Startup timeout')),5000);child.stdout.on('data',d=>{const m=String(d).match(/port (\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.once('error',reject);child.once('exit',()=>{clearTimeout(timer);reject(Error('Server exited'));});});
  let cookie='';
  const fetcher=async(path,opts={})=>{const response=await fetch('http://127.0.0.1:'+port+path,{...opts,headers:{...opts.headers,Cookie:cookie}});const received=response.headers.get('set-cookie');if(received)cookie=received.split(';')[0];return response;};
  const {context:c,root}=ui(fetcher);
  await vm.runInContext("action('guided')",c);
  assert.match(root.innerHTML,/Try the coordination workflow/);
  assert.equal(vm.runInContext('journeyState(S,P).current',c),0);
  await vm.runInContext("action('journey-plan')",c);
  assert.equal(vm.runInContext('P.meals',c),125);
  assert.equal(vm.runInContext('P.baseline',c),85);
  assert.match(root.innerHTML,/Compare feasible allocations/);
  assert.equal(vm.runInContext('stats().delivered',c),0);
  await vm.runInContext("mutate('approve',{verified:true,digest:P.digest,policy:P.policy})",c);
  assert.equal(vm.runInContext('journeyState(S,P).current',c),1);
  assert.equal(vm.runInContext('stats().delivered',c),0);
  const incident=await vm.runInContext("api('incident',{kind:'volunteer',id:S.assignments[0].volunteer_id,confirmed:true,revision:S.operation.revision})",c);
  c.revisedPlan=incident.plan;
  await vm.runInContext('refresh();',c);
  vm.runInContext('P=revisedPlan;renderApp()',c);
  assert.equal(vm.runInContext('journeyState(S,P).current',c),2);
  assert.ok(vm.runInContext('P.meals>0&&P.meals<125',c));
  await vm.runInContext("mutate('approve',{verified:true,digest:P.digest,policy:P.policy})",c);
  await vm.runInContext("mutate('assignment',{id:S.assignments.filter(t=>t.status==='scheduled').sort((a,b)=>a.arrive-b.arrive)[0].id,action:'dispatch',confirmed:true})",c);
  const code=await vm.runInContext("api('proof',{id:S.assignments.find(t=>t.status==='in_transit').id,revision:S.operation.revision})",c);
  await vm.runInContext('refresh()',c);c.handoverCode=code.code;
  await vm.runInContext("mutate('assignment',{id:S.assignments.find(t=>t.status==='in_transit').id,action:'deliver',confirmed:true,proof:handoverCode,actual:tm(S.assignments.find(t=>t.status==='in_transit').arrive)})",c);
  assert.equal(vm.runInContext('journeyState(S,P).current',c),3);
  const evidence=await vm.runInContext("api('evidence.json')",c);
  assert.equal(evidence.dataType,'fictional_sample');
  assert.ok(evidence.metrics.recordedDeliveredMeals>0);
  assert.equal(evidence.metrics.codeConfirmedMeals,evidence.metrics.recordedDeliveredMeals);
  const old=vm.runInContext('S.account.wid',c);
  await vm.runInContext("api('sample/restart',{confirmed:true})",c);
  await vm.runInContext("action('guided')",c);
  assert.notEqual(vm.runInContext('S.account.wid',c),old);
  assert.equal(vm.runInContext('journeyState(S,P).current',c),0);
 }finally{if(child.exitCode===null){const ended=new Promise(r=>child.once('exit',r));child.kill();await ended;}}
});
test('new Arabic labels translate without altering canonical quantities',()=>{
 const c=vm.createContext({localStorage:{getItem:()=> 'ar'},document:{readyState:'loading',addEventListener(){}}});
 vm.runInContext(readFileSync(new URL('../public/i18n.js',import.meta.url),'utf8'),c);
 assert.equal(c.IF_I18N.translate('Try the delivery scenario'),'جرّب سيناريو التوزيع');
 assert.equal(c.IF_I18N.translate('Export aggregate evidence'),'تصدير ملخص الدليل');
 assert.equal(c.IF_I18N.translate('Shortage signals'),'مؤشرات العجز');
 assert.equal(c.IF_I18N.translate('125'),'125');
});
