// Disposable verify-native cluster only. No shared server or source overwrite.
import { spawnSync } from "node:child_process";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, statfsSync, realpathSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

export function seal(data,key) {
 const nonce=randomBytes(12),cipher=createCipheriv("aes-256-gcm",key,nonce);
 cipher.setAAD(Buffer.from("MergeBase PG17 rehearsal v1"));
 const bytes=Buffer.concat([cipher.update(data),cipher.final()]);
 return Buffer.concat([nonce,cipher.getAuthTag(),bytes]);
}
export function open(data,key) {
 const cipher=createDecipheriv("aes-256-gcm",key,data.subarray(0,12));
 cipher.setAAD(Buffer.from("MergeBase PG17 rehearsal v1"));
 cipher.setAuthTag(data.subarray(12,28));
 return Buffer.concat([cipher.update(data.subarray(28)),cipher.final()]);
}

function rehearse(bin,dir,port) {
 const source="mergebase_test", destination="mergebase_restore";
 const pid=readFileSync(join(dir,"data","postmaster.pid"),"utf8").split(/\r?\n/);
 assert.equal(pid[3],port);
 assert.match(port,/^\d+$/);
 const space=statfsSync(dir);
 assert.ok(space.bavail*space.bsize>5.5*2**30);
 const env={PATH:process.env.PATH,SystemRoot:process.env.SystemRoot,PGPASSWORD:process.env.PGPASSWORD,PGCONNECT_TIMEOUT:"4"};
 function run(tool,db,args,input,user="mb_bootstrap",password=env.PGPASSWORD) {
  const r=spawnSync(join(bin,tool),["-w","-h","127.0.0.1","-p",port,"-U",user,"-d",db,...args],
    {env:{...env,PGPASSWORD:password},input,timeout:90000,maxBuffer:64*1024*1024,windowsHide:true});
  if(r.status!==0)throw Error(tool+" failed on "+db+" ("+r.status+")");
  return r.stdout;
 }
 const sql=(db,q,u,p)=>run("psql",db,["-XAtq","-v","ON_ERROR_STOP=1","-c",q],undefined,u,p).toString().trim();
 assert.equal(realpathSync(sql("postgres","show data_directory")),realpathSync(join(dir,"data")));
 assert.equal(sql("postgres","show listen_addresses"),"127.0.0.1");
 const tables=sql(source,"select tablename from pg_tables where schemaname='mergebase' order by 1").split(/\r?\n/);
 assert.ok(tables.length===57 && tables.includes('ingress_nonce') && tables.includes('test_effect') && tables.includes('test_fault') && tables.includes('flyway_schema_history') && tables.every(t=>/^[a-z_0-9]+$/.test(t)));
 const snapshot=db=>{
 const q=tables.map(t=>"select '"+t+"',count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from mergebase."+t+" t").join(" union all ");
 const result=sql(db,q+" order by 1");
 assert.equal(sql(db,"select count(*) from mergebase.flyway_schema_history where success"),"27");
 assert.equal(sql(db,"select count(*) from (select journal_id from mergebase.posting group by journal_id having sum(signed_minor)<>0 or count(*)<>2) s"),"0");
 return result;
 };
 const before=snapshot(source);
 const start=Date.now(), key=randomBytes(32);
 const backup=join(dir,"rehearsal.gcm");
 const data=seal(run("pg_dump",source,["-Fc","-n","mergebase"]),key);
 writeFileSync(backup,data,{flag:"wx",mode:0o600});
 const corrupted=Buffer.from(data);
 corrupted[corrupted.length-1]^=1;
 assert.throws(()=>open(corrupted,key));
 const restore=Date.now();
 sql("postgres","create database mergebase_restore template template0 owner mergebase_test_owner");
 sql("postgres","revoke all on database mergebase_restore from public");
 run("pg_restore",destination,["--exit-on-error","--single-transaction"],open(readFileSync(backup),key));
 key.fill(0);
 if(before!==snapshot(destination)||before!==snapshot(source))throw Error("Recovery snapshot mismatch");
 console.log("B17 recovery",tables.length,"tables, no change across quiescent snapshot, backup ms",restore-start,"restore and verify ms",Date.now()-restore);
 // Exercise the approved rename only on the empty freshly migrated disposable dev database.
 assert.equal(sql("mergebase_dev","select count(*) from mergebase.posting"),"0");
 sql("postgres","alter database mergebase_dev rename to mergebase_staging");
 for(const suffix of ["owner","app"]) sql("postgres","alter role mergebase_dev_"+suffix+" rename to mergebase_staging_"+suffix);
 assert.equal(sql("mergebase_staging","select count(*) from pg_tables where schemaname='mergebase'"),"55");
 assert.equal(sql("mergebase_staging","select count(*) from pg_tables where schemaname='mergebase' and tablename in ('test_effect','test_fault')"),"0");
 const result=sql("mergebase_staging","select current_schema(),current_user,count(*),has_schema_privilege('mergebase','CREATE'),has_table_privilege('mergebase.posting','UPDATE') from mergebase.flyway_schema_history where success","mergebase_staging_app",process.env.MB_DEV_APP);
 if(result!=="mergebase|mergebase_staging_app|27|f|f")throw Error("Renamed grants");
 assert.equal(sql("mergebase_staging","select nspowner::regrole::text from pg_namespace where nspname='mergebase'"),"mergebase_staging_owner");
 console.log("B17 isolated bootstrap rename and restricted grants passed");
}
if(import.meta.main) rehearse(...process.argv.slice(2));
