import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('public preview blocks real accounts, enforces in-memory storage, permits sample use',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'iftar-preview-')), file=join(dir,'must-not-exist.sqlite');
 const child=spawn(process.execPath,['src/server.mjs'],{env:{...process.env,DEMO_ONLY:'1',DB_PATH:file,PORT:'0',HOST:'127.0.0.1',SECURE_COOKIES:'0',PUBLIC_ORIGIN:'',RENDER_EXTERNAL_URL:''},stdio:['ignore','pipe','pipe']});
 try{
  const port=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Startup timed out')),5000);child.stdout.on('data',d=>{const m=String(d).match(/port (\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.once('exit',()=>{clearTimeout(timer);reject(Error('Server exited'));});});
  const base='http://127.0.0.1:'+port;
  const post=(p,body={},cookie='')=>fetch(base+'/api/'+p,{method:'POST',headers:{'Content-Type':'application/json','X-Iftar-Request':'1',Cookie:cookie},body:JSON.stringify(body)});
  assert.match(await(await fetch(base)).text(),/data-preview="true"/);
  for(const p of ['register','login','join'])assert.equal((await post(p)).status,403);
  const res=await post('sample');assert.equal(res.status,200);const cookie=res.headers.get('set-cookie').split(';')[0];
  const plan=await post('plan',{},cookie);assert.equal(plan.status,200);assert.equal((await plan.json()).meals,125);
  assert.equal(existsSync(file),false);
 }finally{if(child.exitCode===null){const ended=new Promise(r=>child.once('exit',r));child.kill();await ended;}rmSync(dir,{recursive:true,force:true});}
});
