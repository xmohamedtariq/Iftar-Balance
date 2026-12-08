(()=>{
 const key='iftar-field-v1';
 const read=()=>{try{const d=JSON.parse(localStorage.getItem(key)||'null');return d&&Array.isArray(d.items)&&Array.isArray(d.drafts)&&Date.now()<d.expires?d:null;}catch{return null;}};
 const write=d=>{try{localStorage.setItem(key,JSON.stringify(d));return true;}catch{return false;}};
 const scope=s=>[s.account.uid,s.account.wid,s.operation.id].join(':');
 const match=s=>{const d=read();return d&&d.scope===scope(s)?d:null;};
 const prepare=s=>{const previous=match(s);return write({scope:scope(s),expires:Date.now()+24*3600000,items:s.assignments.filter(t=>t.status==='scheduled').map(t=>({id:t.id,ref:t.id.slice(0,8)})),drafts:previous?.drafts||[]});};
 const queue=id=>{const d=read();if(!d||!d.items.some(t=>t.id===id))return false;if(!d.drafts.includes(id))d.drafts.push(id);return write(d);};
 const remove=id=>{const d=read();if(d){d.drafts=d.drafts.filter(x=>x!==id);write(d);}};
 const clear=()=>{try{localStorage.removeItem(key);}catch{}};
 globalThis.IF_FIELD={read,prepare,match,queue,remove,clear};
 function offline(){const root=document.querySelector('#offline-field');if(!root)return;const arabic=(()=>{try{return localStorage.getItem('iftar-language')==='ar'}catch{return false}})();const l=(en,ar)=>arabic?ar:en;document.documentElement.dir=arabic?'rtl':'ltr';document.documentElement.lang=arabic?'ar':'en';
 const heading=document.createElement('h1');heading.textContent=l('Offline field access','الوصول الميداني دون اتصال');root.append(heading);const note=document.createElement('p');note.textContent=l('No delivery is recorded offline. Queue a dispatch draft and review it after reconnecting. No names, addresses or handover codes are stored on this device.','لا يُسجَّل أي تسليم دون اتصال. أضف مسودة انطلاق وراجعها بعد عودة الاتصال. لا تُحفظ أسماء أو عناوين أو رموز تسليم على الجهاز.');root.append(note);
 const list=document.createElement('div');list.className='stack';root.append(list);const render=()=>{list.replaceChildren();const d=read();if(!d){const p=document.createElement('p');p.textContent=l('No prepared offline assignments. Connect to IftarBalance first.','لا توجد مهام ميدانية محفوظة. اتصل بالمنصة أولاً.');list.append(p);return;}for(const t of d.items){const b=document.createElement('button');b.className='btn secondary';b.textContent=(d.drafts.includes(t.id)?l('Draft queued: ','تم حفظ المسودة: '):l('Queue dispatch draft: ','حفظ مسودة انطلاق: '))+t.ref;b.disabled=d.drafts.includes(t.id);b.addEventListener('click',()=>{if(queue(t.id))render();});list.append(b);}};render();const a=document.createElement('a');a.href='/app';a.className='btn';a.textContent=l('Reconnect and review','إعادة الاتصال والمراجعة');root.append(a);const b=document.createElement('button');b.className='btn secondary';b.textContent=l('Clear local drafts','مسح المسودات المحلية');b.addEventListener('click',()=>{clear();render();});root.append(b);
 }
 if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',offline);
})();
