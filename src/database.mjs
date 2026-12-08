import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
const file=process.env.DEMO_ONLY==='1'?':memory:':(process.env.DB_PATH||resolve('.data','iftarbalance.sqlite'));
if(file!==':memory:')mkdirSync(dirname(file),{recursive:true});
export const db=new DatabaseSync(file);
db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE,password TEXT, name TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS workspaces(id TEXT PRIMARY KEY,name TEXT NOT NULL,mode TEXT NOT NULL CHECK(mode IN ('live','sample')),created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS memberships(workspace_id TEXT REFERENCES workspaces(id),user_id TEXT REFERENCES users(id),role TEXT NOT NULL CHECK(role IN ('owner','coordinator','viewer')),PRIMARY KEY(workspace_id,user_id));
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),workspace_id TEXT NOT NULL REFERENCES workspaces(id),expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS invites(hash TEXT PRIMARY KEY,workspace_id TEXT NOT NULL REFERENCES workspaces(id),role TEXT NOT NULL CHECK(role IN ('coordinator','viewer')),email TEXT NOT NULL,expires INTEGER NOT NULL,used INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS operations(id TEXT PRIMARY KEY,workspace_id TEXT NOT NULL REFERENCES workspaces(id),service_date TEXT NOT NULL,clock TEXT NOT NULL,cutoff TEXT NOT NULL,travel TEXT NOT NULL,revision INTEGER NOT NULL DEFAULT 0,archived INTEGER NOT NULL DEFAULT 0);
CREATE UNIQUE INDEX IF NOT EXISTS active_operation ON operations(workspace_id) WHERE archived=0;
CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY,operation_id TEXT NOT NULL REFERENCES operations(id),kind TEXT NOT NULL CHECK(kind IN ('donors','needs','volunteers')),name TEXT NOT NULL,zone TEXT NOT NULL,qty INTEGER NOT NULL CHECK(qty BETWEEN 0 AND 10000),ready TEXT,until_time TEXT,safe INTEGER,deadline TEXT,priority INTEGER,available INTEGER,deleted INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS records_operation ON records(operation_id,kind,deleted);
CREATE TABLE IF NOT EXISTS assignments(id TEXT PRIMARY KEY,operation_id TEXT NOT NULL REFERENCES operations(id),donor_id TEXT NOT NULL REFERENCES records(id),need_id TEXT NOT NULL REFERENCES records(id),volunteer_id TEXT NOT NULL REFERENCES records(id),donor_name TEXT NOT NULL,need_name TEXT NOT NULL,volunteer_name TEXT NOT NULL,qty INTEGER NOT NULL CHECK(qty>0),pickup INTEGER NOT NULL,arrive INTEGER NOT NULL,duration INTEGER NOT NULL,priority INTEGER NOT NULL,status TEXT NOT NULL CHECK(status IN ('scheduled','in_transit','delivered','cancelled')),actual_time TEXT,reason TEXT,created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS active_volunteer ON assignments(operation_id,volunteer_id) WHERE status IN ('scheduled','in_transit');
CREATE INDEX IF NOT EXISTS assignment_operation ON assignments(operation_id,status);
CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY AUTOINCREMENT,workspace_id TEXT NOT NULL REFERENCES workspaces(id),operation_id TEXT REFERENCES operations(id),actor TEXT NOT NULL,event TEXT NOT NULL,detail TEXT NOT NULL,created_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS audit_workspace ON audit(workspace_id,id);
`);
export const one=(sql,...p)=>db.prepare(sql).get(...p);
export const all=(sql,...p)=>db.prepare(sql).all(...p);
export const run=(sql,...p)=>db.prepare(sql).run(...p);
export function tx(fn){db.exec('BEGIN IMMEDIATE');try{const v=fn();db.exec('COMMIT');return v;}catch(e){db.exec('ROLLBACK');throw e;}}

// Additive migration; existing workspaces and records are preserved.
const columns=new Set(all('PRAGMA table_info(records)').map(r=>r.name));
for(const col of ['lat','lon'])if(!columns.has(col))db.exec(`ALTER TABLE records ADD COLUMN ${col} REAL`);
const assignmentColumns=new Set(all('PRAGMA table_info(assignments)').map(r=>r.name));
if(!assignmentColumns.has('delivered_qty'))db.exec('ALTER TABLE assignments ADD COLUMN delivered_qty INTEGER CHECK(delivered_qty >= 1 AND delivered_qty <= qty)');
db.exec('PRAGMA user_version=3');
// V4: additive intelligence, mutual-aid escrow and receipt evidence.
db.exec(`
CREATE TABLE IF NOT EXISTS incidents(id TEXT PRIMARY KEY,operation_id TEXT NOT NULL REFERENCES operations(id),kind TEXT NOT NULL,detail TEXT NOT NULL,created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS closed_corridors(operation_id TEXT NOT NULL REFERENCES operations(id),corridor TEXT NOT NULL,PRIMARY KEY(operation_id,corridor));
CREATE TABLE IF NOT EXISTS handover_proofs(assignment_id TEXT PRIMARY KEY REFERENCES assignments(id),code_hash TEXT NOT NULL,expires INTEGER NOT NULL,attempts INTEGER NOT NULL DEFAULT 0,verified_at TEXT);
CREATE TABLE IF NOT EXISTS grid_offers(id TEXT PRIMARY KEY,source_op TEXT NOT NULL REFERENCES operations(id),source_record TEXT NOT NULL REFERENCES records(id),code_hash TEXT UNIQUE NOT NULL,qty INTEGER NOT NULL CHECK(qty>0),status TEXT NOT NULL CHECK(status IN ('open','received','cancelled')),target_op TEXT REFERENCES operations(id),target_record TEXT REFERENCES records(id),created_at TEXT NOT NULL,closed_at TEXT);
CREATE INDEX IF NOT EXISTS grid_source ON grid_offers(source_op,status);
CREATE INDEX IF NOT EXISTS grid_target ON grid_offers(target_op);
CREATE TABLE IF NOT EXISTS operating_summaries(operation_id TEXT PRIMARY KEY REFERENCES operations(id),demand INTEGER NOT NULL,supply INTEGER NOT NULL);
PRAGMA user_version=4;
`);
