import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync, lstatSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const [target, dest] = process.argv.slice(2)
assert(['frontend','backend'].includes(target))
const out = resolve(dest)
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const run = (name,...args) => execFileSync(name,args,{encoding:'utf8'}).trim()
const head = run('git','rev-parse','HEAD')
const dirty = !!run('git','status','--porcelain')
if (process.env.GITHUB_ACTIONS) assert(!dirty && head === process.env.GITHUB_SHA)
const hash = path => createHash('sha256').update(readFileSync(path)).digest('hex')
mkdirSync(out)
const files = {}
function include(path) {
  const stat = lstatSync(path)
  assert(!stat.isSymbolicLink())
  if(stat.isDirectory()){
    for(const name of readdirSync(path).sort()) include(path+'/'+name)
    return
  }
  assert(stat.isFile() && !/(^|\/)\.env|\.(key|pem|pfx|log)$/i.test(path))
  const destination = out+'/'+path
  mkdirSync(dirname(destination),{recursive:true})
  copyFileSync(path,destination)
  files[path] = hash(destination)
  assert.equal(files[path],hash(path))
}
include('deploy/release.json')
let components
if(target === 'frontend'){
  for(const file of ['package.json','pnpm-lock.yaml','operations.json','server','public','.next/BUILD_ID','.next/server','.next/static']) include('frontend/'+file)
  for(const file of readdirSync('frontend/.next').sort()) if(file.endsWith('.json')) include('frontend/.next/'+file)
  components = [...readFileSync('frontend/pnpm-lock.yaml','utf8').split(/^packages:\s*$/m)[1].split(/^snapshots:/m)[0].matchAll(/^  ['"]?([^\s'"]+@[^\s'"]+)['"]?:$/gm)].map(m=>m[1])
}else{
  include('backend/target/mergebase.jar')
  components = run('jar','tf','backend/target/mergebase.jar').split(/\r?\n/).filter(x=>x.startsWith('BOOT-INF/lib/') && x.endsWith('.jar'))
}
assert(components.length>10)
const emit=(name,data)=>writeFileSync(out+'/'+name,JSON.stringify(data,null,2)+'\n')
emit('sbom.json',{scope:target==='frontend'?'pnpm lock including optional and development packages':'packaged JVM libraries',components:components.sort()})
files['sbom.json']=hash(out+'/sbom.json')
emit('manifest.json',{target,head,dirty,node:process.version,run:process.env.GITHUB_RUN_ID??null,files})
console.log(target,components.length,hash(out+'/manifest.json'),dirty?'working copy':'checkout')
