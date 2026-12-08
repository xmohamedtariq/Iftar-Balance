import {DatabaseSync,backup} from 'node:sqlite';
import {existsSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
const source=process.env.DB_PATH||resolve('.data','iftarbalance.sqlite');
if(!existsSync(source))throw Error('Database not found. Start the server first.');
const target=resolve(process.argv[2]||`.data/backups/iftarbalance-${new Date().toISOString().replace(/[:.]/g,'-')}.sqlite`);
if(existsSync(target))throw Error('Backup destination already exists.');mkdirSync(dirname(target),{recursive:true});
const db=new DatabaseSync(source,{readOnly:true});try{await backup(db,target);console.log('Backup written:',target);}finally{db.close();}
