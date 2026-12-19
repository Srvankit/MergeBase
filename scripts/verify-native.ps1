# Run in a fresh PowerShell process. Only the cluster created here is managed.
param([string]$Bin = 'C:\Program Files\PostgreSQL\17\bin')
$ErrorActionPreference = 'Stop'
function New-RandomPassword {
    $bytes = New-Object byte[] 32
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes); [Convert]::ToBase64String($bytes) }
    finally { $rng.Dispose() }
}
function Invoke-Checked($program, [string[]]$arguments) {
    $ErrorActionPreference = 'Continue'
    Get-Command $program -ErrorAction Stop | Out-Null
    & $program @arguments
    if ($LASTEXITCODE -ne 0) { throw "$program failed ($LASTEXITCODE)" }
}
# Reject libpq overrides before any process can connect outside this cluster.
if (Get-ChildItem Env: | Where-Object { $_.Name -match '^(PG|MB_)' }) {
    throw 'Use a fresh shell without PG or MB_ variables for isolated integration.'
}
Set-Location "$PSScriptRoot\..\backend"
if (!(Test-Path target\mergebase.jar)) { throw 'Package the backend first.' }
$dir = [IO.Path]::Combine([IO.Path]::GetTempPath(), "mergebase-$([guid]::NewGuid())")
$null = New-Item -ItemType Directory -Path $dir
Write-Output "Retained native cluster: $dir"
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
$listener.Start()
$port = $listener.LocalEndpoint.Port
$listener.Stop()
$admin = New-RandomPassword
try {
    [IO.File]::WriteAllText("$dir\bootstrap", $admin, [Text.Encoding]::ASCII)
    Invoke-Checked "$Bin\initdb.exe" @('-D', "$dir\data", '-U', 'mb_bootstrap', '-A', 'scram-sha-256',
        '--encoding=UTF8', '--locale=C', "--pwfile=$dir\bootstrap")
} finally {
    if (Test-Path "$dir\bootstrap") { Remove-Item -LiteralPath "$dir\bootstrap" }
}
try {
    Invoke-Checked "$Bin\pg_ctl.exe" @('-D', "$dir\data", '-l', "$dir\server.log", '-w', '-o',
        "-p $port -h 127.0.0.1 -c shared_buffers=32MB -c max_connections=20", 'start')
    $env:PGPASSWORD = $admin
    $env:MB_DEV_APP = $devApp = New-RandomPassword
    $env:MB_DEV_OWNER = $devOwner = New-RandomPassword
    $env:MB_TEST_APP = $testApp = New-RandomPassword
    $env:MB_TEST_OWNER = $testOwner = New-RandomPassword
    Invoke-Checked "$Bin\psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mb_bootstrap',
        '-d','postgres','-v','automated=1','-f','database/provision.sql')
    $env:PGPASSWORD = $env:MB_DEV_APP = $env:MB_DEV_OWNER = $env:MB_TEST_OWNER = $env:MB_TEST_APP = $null
    $env:MB_DB_PORT = "$port"
    $env:MB_DB_PASSWORD = $null
    foreach ($profileName in 'local','test') {
        $env:SPRING_PROFILES_ACTIVE = $profileName
        $env:MB_MIGRATION_PASSWORD = if ($profileName -eq 'test') { $testOwner } else { $devOwner }
        foreach ($expected in 1,0) {
            $result = Invoke-Checked java @('-Xmx256m','-XX:ActiveProcessorCount=2','-jar','target/mergebase.jar','migrate')
            if ($result -notcontains "Migration validated. Applied $expected") { throw 'Migration count mismatch' }
            Write-Output "$profileName validated, applied $expected"
        }
        $env:PGPASSWORD = if ($profileName -eq 'test') { $testApp } else { $devApp }
        $database = if ($profileName -eq 'test') { 'mergebase_test' } else { 'mergebase_dev' }
        $env:MB_MIGRATION_PASSWORD = $null
        Invoke-Checked "$Bin\psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U',"${database}_app",
            '-d',$database,'-f','database/verify.sql')
        $env:PGPASSWORD = $null
    }
    $env:MB_MIGRATION_PASSWORD = $null
    $env:MB_DB_PASSWORD = $testApp
    $env:MB_CHECK_WINDOWS = 'true'
    Invoke-Checked '.\mvnw.cmd' @('-B','-ntp','-Pnative-it','verify')
} finally {
    if (Test-Path "$dir\data\postmaster.pid") {
        Invoke-Checked "$Bin\pg_ctl.exe" @('-D', "$dir\data", '-m','fast','-w','stop')
    }
}
