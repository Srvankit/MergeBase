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
        $env:MB_OPERATOR_PROOF = New-RandomPassword
        $env:MB_IDENTITY_PROOF = New-RandomPassword
        $env:SPRING_PROFILES_ACTIVE = $profileName
        $env:MB_MIGRATION_PASSWORD = if ($profileName -eq 'test') { $testOwner } else { $devOwner }
        $counts = if ($profileName -eq 'test') { 3,2,3,4,1,1,1,1,1,1,1,1,1,1,1,1,0 } else { 24,0 }
        $upgradeIndex = 0
        $baseline = $profileName -eq 'test'
        foreach ($expected in $counts) {
            if ($baseline) { $env:MB_VERIFY_BASELINE = 'true' }
            $b02 = $profileName -eq 'test' -and $expected -eq 2
            if ($b02) { $env:MB_VERIFY_BASELINE = 'b02' }
            $b03 = !$baseline -and $profileName -eq 'test' -and $expected -eq 3
            if ($b03) { $env:MB_VERIFY_BASELINE = 'b03' }
            if ($expected -eq 4) { $env:MB_VERIFY_BASELINE = 'b04' }
            if ($expected -eq 1) {
                if ($upgradeIndex -lt 11) { $env:MB_VERIFY_BASELINE = @('b05','b06','b07','b08','b08audit','b09','b10','b11','b12','b13','b14')[$upgradeIndex] }
                $upgradeIndex++
            }
            $result = Invoke-Checked java @('-Xmx256m','-XX:ActiveProcessorCount=2','-jar','target/mergebase.jar','migrate')
            $env:MB_VERIFY_BASELINE = $null
            $b07 = $expected -eq 1 -and $upgradeIndex -eq 3
            $b08 = $expected -eq 1 -and $upgradeIndex -eq 5
            if ($baseline -or $b02 -or $b03 -or $b07 -or $b08) {
                $rehearsal = if ($b08) { 'src/test/resources/finance-upgrade.sql' } elseif ($b07) { 'src/test/resources/governance-upgrade.sql' } elseif ($b03) { 'src/test/resources/company-upgrade.sql' } elseif ($b02) { 'src/test/resources/operator-upgrade.sql' } else { 'src/test/resources/upgrade.sql' }
                $env:MB_MIGRATION_PASSWORD = $null
                $env:MB_DB_PASSWORD = $testApp
                try {
                    $output = & java -Xmx256m -XX:ActiveProcessorCount=2 -jar target/mergebase.jar --spring.main.web-application-type=none
                    if (!$LASTEXITCODE -or !($output -match 'Database unavailable, uninitialized or unsafe identity')) {
                        throw 'Expected database guard to reject a partial schema'
                    }
                    Write-Output "Runtime rejected partial schema (B02=$b02 B03=$b03)"
                    $env:PGPASSWORD = $testOwner
                    try {
                        Invoke-Checked "$Bin\psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_test_owner',
                            '-d','mergebase_test','-f',$rehearsal)
                    } finally { $env:PGPASSWORD = $null }
                } finally {
                    $env:MB_DB_PASSWORD = $null
                    $env:MB_MIGRATION_PASSWORD = $testOwner
                }
            }
            $baseline = $false
            if ($result -notcontains "Migration validated. Applied $expected") { throw 'Migration count mismatch' }
            Write-Output "$profileName validated, applied $expected"
        }
        if ($profileName -eq 'test') {
            $env:PGPASSWORD = $testOwner
            Invoke-Checked "$Bin\psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_test_owner',
                '-d','mergebase_test','-f','src/test/resources/fixture.sql')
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

    # Compare durable state across an orderly restart of only this invocation's cluster.
    $env:MB_DB_PASSWORD = $null
    $snapshot = @'
SELECT CASE WHEN test_stale_period() THEN jsonb_build_array(
  (SELECT test_identity_snapshot()),
  (SELECT test_operator_snapshot()),
  (SELECT test_company_snapshot()),
  (SELECT test_education_snapshot()),
  (SELECT test_governance_snapshot()),
  (SELECT test_finance_snapshot()),
  (SELECT test_market_snapshot()),
  (SELECT test_competition_snapshot()),
  (SELECT test_contribution_snapshot()),
  (SELECT test_reputation_snapshot()),
  (SELECT test_recruitment_snapshot()),
  (SELECT test_mirror_snapshot()),
  (SELECT jsonb_agg(jsonb_build_array(id,user_id,operator_id,operation) ORDER BY id) FROM command_receipt),
  (SELECT jsonb_agg(id ORDER BY id) FROM audit_event),
  (SELECT jsonb_agg(jsonb_build_array(id,next_run,attempts,leased,delivered_at,parked) ORDER BY id) FROM outbox),
  (SELECT jsonb_agg(event_id ORDER BY event_id) FROM consumer_receipt)) END
'@
    function Get-DurableState {
        $env:PGPASSWORD = $testApp
        try {
            Invoke-Checked "$Bin\psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_test_app',
                '-d','mergebase_test','-At','-c',$snapshot)
        } finally { $env:PGPASSWORD = $null }
    }
    $env:PGPASSWORD = $testApp
    try {
        Invoke-Checked "$Bin\psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_test_app',
            '-d','mergebase_test','-At','-c','SELECT * FROM test_competition_plans(); SELECT * FROM test_contribution_plans(); SELECT * FROM test_reputation_plans(); SELECT * FROM test_recruitment_plans()')
    } finally { $env:PGPASSWORD = $null }
    $before = Get-DurableState
    Invoke-Checked "$Bin\pg_ctl.exe" @('-D', "$dir\data", '-m','fast','-w','stop')
    Invoke-Checked "$Bin\pg_ctl.exe" @('-D', "$dir\data", '-l', "$dir\server.log", '-w', '-o',
        "-p $port -h 127.0.0.1 -c shared_buffers=32MB -c max_connections=20", 'start')
    if (!$before -or $before -cne (Get-DurableState)) { throw 'Restart snapshot mismatch' }
    Write-Output 'PostgreSQL restart snapshot matched'
} finally {
    if (Test-Path "$dir\data\postmaster.pid") {
        Invoke-Checked "$Bin\pg_ctl.exe" @('-D', "$dir\data", '-m','fast','-w','stop')
    }
}
