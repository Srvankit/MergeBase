# Use an existing Codex runtime when Node and pnpm aren't on PATH.
$runtime = Join-Path $HOME '.cache\codex-runtimes\codex-primary-runtime\dependencies\node'
$node = Join-Path $runtime 'bin\node.exe'
$pnpm = Join-Path $runtime 'node_modules\pnpm\bin\pnpm.cjs'
foreach ($file in @($node, $pnpm)) {
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) {
        [Console]::Error.WriteLine("Missing Codex runtime file: $file. Use Node.js 24 and pnpm 11.25.0 from frontend instead. See README.md.")
        exit 1
    }
}
$oldPath = $env:Path
Push-Location -LiteralPath (Join-Path $PSScriptRoot '..\frontend') -ErrorAction Stop
try {
    $env:Path = "$runtime\bin;$oldPath"
    & $node $pnpm @args
    $code = $LASTEXITCODE
} finally {
    $env:Path = $oldPath
    Pop-Location
}
exit $code
