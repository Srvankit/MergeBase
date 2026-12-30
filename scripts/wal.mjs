// PostgreSQL archive_command and restore_command for the isolated drill only.
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {seal,open} from "./recovery.mjs";
const [, ,mode,file,name]=process.argv;
if(!["archive","restore"].includes(mode)||!/^[0-9A-Fa-f.]+(?:backup|history)?$/.test(name))process.exit(1);
const key=Buffer.from(process.env.REHEARSAL_KEY,"base64");
const archive="../wal/"+name+".gcm";
if(mode==="archive"){
 const data=readFileSync(file);
 if(existsSync(archive)){
 if(!open(readFileSync(archive),key).equals(data))process.exit(1);
 }else writeFileSync(archive,seal(data,key),{flag:"wx"});
}else{
 if(!existsSync(archive))process.exit(1);
 writeFileSync(file,open(readFileSync(archive),key));
}
