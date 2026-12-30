import { spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'

const previous = resolve(process.argv[2])
const candidate = resolve('frontend')
assert.notEqual(previous, candidate)
assert(readFileSync(previous+"/pnpm-lock.yaml").equals(readFileSync(candidate+"/pnpm-lock.yaml")))
const env = { NODE_PATH:resolve(candidate,"node_modules"), PATH:process.env.PATH, SystemRoot:process.env.SystemRoot, NODE_ENV:'production', NEXT_TELEMETRY_DISABLED:'1' }
function digest(dir) {
  return createHash('sha256').update(readFileSync(dir+'/.next/BUILD_ID')).update(readFileSync(dir+'/.next/required-server-files.json')).digest('hex')
}
async function probe(cwd) {
  const child = spawn(process.execPath,[resolve(candidate,'node_modules/next/dist/bin/next'),'start','-H','127.0.0.1','-p','3997'], {cwd,env,windowsHide:true,stdio:['ignore','pipe','inherit']})
  let ready = false
  child.stdout.on('data',chunk=>{ if(/ready in/i.test(chunk)) ready=true })
  const done = once(child,'exit')
  try {
    for(let i=0;i<150 && !ready && child.exitCode===null;i++) await delay(100)
    assert(ready && child.exitCode===null)
    const response = await fetch('http://127.0.0.1:3997/',{redirect:'error',signal:AbortSignal.timeout(10000)})
    assert.equal(response.status,200)
    assert.equal(response.headers.get('x-content-type-options'),'nosniff')
    assert.match(await response.text(),/MergeBase/)
    console.log('B17 health',digest(cwd))
  } finally {
    if(child.exitCode===null) child.kill()
    await done
  }
}
const baseline = digest(previous)
await probe(previous)
await probe(candidate)
const denied = spawnSync(process.execPath,['server/release.mjs'],{cwd:candidate,env,timeout:15000})
assert.equal(denied.status,1)
assert.match(denied.stderr.toString(),/deployment startup rejected/)
await probe(previous)
assert.equal(digest(previous),baseline)
