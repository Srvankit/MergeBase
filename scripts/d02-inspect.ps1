param([Parameter(Mandatory)][string]$Build,[Parameter(Mandatory)][string]$InventorySHA256)
$ErrorActionPreference='Stop'
$dir=(Resolve-Path -LiteralPath $Build).Path
$inventory=Join-Path $dir 'inventory.json'
if ((Get-FileHash -LiteralPath $inventory).Hash -ne $InventorySHA256) { throw 'Inventory mismatch' }
$manifest=Get-Content -Raw -LiteralPath $inventory | ConvertFrom-Json
$site=Join-Path $dir 'site'
foreach ($name in 'guard','install','build') {
    if ((Get-FileHash -LiteralPath "$dir\$name.log").Hash -ne $manifest.$name) {throw 'Log changed'}
}
@'
const fs=require("fs"), path=require("path"), crypto=require("crypto");
const root=process.argv[2], manifest=require(path.join(root,"inventory.json"));
for(const name of ["next","netlify"]){
 const dir=path.join(root,"site","."+name);
 const files=fs.readdirSync(dir,{recursive:true}).filter(f=>!fs.lstatSync(path.join(dir,f)).isDirectory());
 if(files.length!==Object.keys(manifest[name]).length)throw Error("Count changed");
 for(const f of files){
 const file=path.join(dir,f);
 if(!fs.lstatSync(file).isFile()||crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex")!==manifest[name][f.split(path.sep).join("/")])throw Error("File changed");
 }
}
'@ | node - $dir
if ($LASTEXITCODE) {throw 'Inventory verification failed'}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive=[IO.Compression.ZipFile]::OpenRead("$site\.netlify\functions\___netlify-server-handler.zip")
try {
    $handler=$false
    $forward=$false
    foreach($entry in $archive.Entries){
        if ($entry.FullName.Contains('app/api/v1/[...path]/route.js')){$handler=$true}
        $reader=[IO.StreamReader]::new($entry.Open())
        try {
            $value=$reader.ReadToEnd()
            if ($value.Contains('x-mb-envelope')){$forward=$true}
            if ($value -cmatch 'D02-REJECTED-SYNTHETIC-CANARY|-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----|github_pat_[A-Za-z0-9_]{50,}|gh[opsu]_[a-zA-Z0-9]{36}') {throw 'Secret indicator in function'}
        } finally {$reader.Dispose()}
    }
    if (!$handler -or !$forward){throw 'Incomplete managed handler'}
    Write-Output "$($manifest.realm) verified files and $($archive.Entries.Count) ZIP entries"
} finally {$archive.Dispose()}
