// Only run from verify-native on its own loopback cluster. Requires libpq tools and tar.
import {seal,open} from "./recovery.mjs";
import {randomBytes} from "node:crypto";
import {spawnSync} from "node:child_process";
import {join} from "node:path";
import {unlinkSync,existsSync,mkdirSync,readFileSync,writeFileSync,realpathSync,statfsSync,copyFileSync,readdirSync} from "node:fs";
import assert from "node:assert/strict";
const [, ,bin,dir,port]=process.argv;
const data=join(dir,"data"),target=join(dir,"recovered"),wal=join(dir,"wal");
assert.match(port,/^\d+$/);
assert.equal(readFileSync(join(data,"postmaster.pid"),"utf8").split(/\r?\n/)[3],port);
const stats=statfsSync(dir);
assert.ok(stats.bavail*stats.bsize>6.3*2**30);
const key=randomBytes(32);
const env={ComSpec:process.env.ComSpec,TEMP:process.env.TEMP,TMP:process.env.TMP,PATH:process.env.PATH,SystemRoot:process.env.SystemRoot,PGPASSWORD:process.env.PGPASSWORD,REHEARSAL_KEY:key.toString("base64")};
function run(program,args,input) {
 const r=spawnSync(program,args,{input,env,stdio:program.endsWith("pg_ctl")?"ignore":"pipe",windowsHide:true,timeout:90000,maxBuffer:96*1024*1024});
 if(r.status!==0)throw Error("Recovery step failed: "+program+" "+r.status);
 return r.stdout;
}
const conn=["-h","127.0.0.1","-p",port,"-U","mb_bootstrap","-w"];
const sql=q=>run(join(bin,"psql"),[...conn,"-XAtq","-v","ON_ERROR_STOP=1","-d","mergebase_test","-c",q]).toString().trim();
assert.equal(realpathSync(sql("show data_directory")),realpathSync(data));
assert.equal(sql("show listen_addresses"),"127.0.0.1");
const options="-p "+port+" -h 127.0.0.1 -c shared_buffers=32MB -c max_connections=20";
function control(db,action) {
 run(join(bin,"pg_ctl"),["-D",db,"-w","-t","60",...(action==="start"?["-l",db+".log","-o",options]:["-m","fast"]),action]);
}
mkdirSync(wal);mkdirSync(target);
for(const name of ["wal.mjs","recovery.mjs"])copyFileSync(join(import.meta.dirname,name),join(dir,name));
control(data,"stop");
const auto=join(data,"postgresql.auto.conf");
writeFileSync(auto,"archive_mode=on\narchive_command='node ../wal.mjs archive \"%p\" \"%f\"'\n",{flag:"a"});
control(data,"start");
const backup=join(dir,"base.gcm");
const scratch=join(dir,"transfer");
mkdirSync(scratch);
run(join(bin,"pg_basebackup"),[...conn,"-Ft","-D",scratch,"-X","fetch","--no-manifest","--checkpoint=fast"]);
const plain=join(scratch,"base.tar");
try {writeFileSync(backup,seal(readFileSync(plain),key),{flag:"wx"});} finally {unlinkSync(plain);}
sql("create schema recovery_before");
sql("select pg_create_restore_point('mb17_checkpoint')");
const marked=Date.now();
sql("create schema recovery_after");
const file=sql("select pg_walfile_name(pg_current_wal_insert_lsn())");
sql("select pg_switch_wal()");
for(let i=0;i<80&&!existsSync(join(wal,file+".gcm"));i++)Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,250);
assert.ok(existsSync(join(wal,file+".gcm")),"archive incomplete");
control(data,"stop");
const start=Date.now();
writeFileSync(plain,open(readFileSync(backup),key),{flag:"wx"});
try {run("tar",["-xf",plain,"-C",target]);} finally {unlinkSync(plain);}
assert.ok(existsSync(join(target,"PG_VERSION")));
writeFileSync(join(target,"postgresql.auto.conf"),"archive_mode=off\nrestore_command='node ../wal.mjs restore \"%p\" \"%f\"'\nrecovery_target_name='mb17_checkpoint'\nrecovery_target_action=promote\n",{flag:"a"});
writeFileSync(join(target,"recovery.signal"),"",{flag:"wx"});
try {
 control(target,"start");
 assert.equal(realpathSync(sql("show data_directory")),realpathSync(target));
 for(let n=0;n<40 && sql("select pg_is_in_recovery()")==="t";n++)Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,250);
 assert.equal(sql("select to_regnamespace('recovery_before') is not null and to_regnamespace('recovery_after') is null and not pg_is_in_recovery()"),"t");
 assert.equal(sql("select count(*) from mergebase.flyway_schema_history where success"),"26");
 console.log("B17 PITR encrypted archive files",readdirSync(wal).length,"marker to shutdown ms",start-marked,"restore ms",Date.now()-start);
}finally{
 if(existsSync(join(target,"postmaster.pid")))control(target,"stop");
 key.fill(0);
}
