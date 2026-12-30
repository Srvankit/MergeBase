# Run in a fresh PowerShell process. Only the cluster created here is managed.
param([switch]$Ingress,[switch]$FundingLock,[switch]$PointInTime,[switch]$Recovery,[switch]$Historical,[switch]$Focused,[switch]$MigrationOnly,[switch]$BrowserIdentity,[string]$Bin = 'C:\Program Files\PostgreSQL\17\bin')
$ErrorActionPreference = 'Stop'
if ($Ingress -and ($FundingLock -or $BrowserIdentity -or $Historical -or $Focused -or $Recovery -or $PointInTime -or $MigrationOnly)) { throw 'Use Ingress by itself.' }
if ($FundingLock -and ($BrowserIdentity -or $Historical -or $Focused -or $Recovery -or $PointInTime -or $MigrationOnly)) { throw 'Use FundingLock by itself.' }
if ($PointInTime -and (!$MigrationOnly -or $Historical -or $Focused -or $Recovery)) { throw 'Use PointInTime with MigrationOnly only.' }
if ($BrowserIdentity -and ($Historical -or $MigrationOnly -or $Focused)) { throw 'Use BrowserIdentity by itself.' }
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
if (Get-ChildItem Env: | Where-Object {
    $_.Name -match '^(PG|MB_)' -and !($BrowserIdentity -and $_.Name -in @('MB_TLS_CERT','MB_TLS_KEY'))
}) {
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
    function Get-HistoricalDigest([switch]$QueryOnly) {
        $env:PGPASSWORD=$testOwner
        try {
            $tables = Select-String -Path '..\architecture\database\draft.sql' -Pattern '^CREATE TABLE ([a-z_]+) ' |
                ForEach-Object { $_.Matches[0].Groups[1].Value } | Where-Object {$_ -notin 'notification','notification_preference'}
            if ($tables.Count -ne 51) { throw 'Historical inventory mismatch' }
            $query = ($tables | ForEach-Object {
                $where = if ($_ -eq 'consumer_receipt') { "WHERE consumer<>'notifications.projector.v1'" } else { '' }
                "SELECT '$_',count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY t.id),'')) FROM mergebase.$_ t $where"
            }) -join ' UNION ALL '
            if ($QueryOnly) { return $query }
            $rows=Invoke-Checked "$Bin\psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_test_owner',
                '-d','mergebase_test','-At','-c',$query)
            if ($rows.Count -ne 51) { throw 'Incomplete historical snapshot' }
            return (($rows | Sort-Object) -join [Environment]::NewLine)
        } finally { $env:PGPASSWORD=$null }
    }
    foreach ($profileName in 'local','test') {
        $env:MB_OPERATOR_PROOF = New-RandomPassword
        $env:MB_IDENTITY_PROOF = New-RandomPassword
        $env:SPRING_PROFILES_ACTIVE = $profileName
        $env:MB_MIGRATION_PASSWORD = if ($profileName -eq 'test') { $testOwner } else { $devOwner }
        $counts = if ($profileName -eq 'test') { 3,2,3,4,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0 } else { 27,0 }
        $upgradeIndex = 0
        # Browser qualification uses the fresh complete schema. The default verification
        # path still exercises every historical upgrade and contention rehearsal.
        if ($Ingress -or $FundingLock -or $BrowserIdentity -or $PointInTime) { $counts = 27,0 }
        $baseline = $profileName -eq 'test' -and !$Ingress -and !$FundingLock -and !$BrowserIdentity -and !$PointInTime
        foreach ($expected in $counts) {
            if ($baseline) { $env:MB_VERIFY_BASELINE = 'true' }
            $b02 = $profileName -eq 'test' -and $expected -eq 2
            if ($b02) { $env:MB_VERIFY_BASELINE = 'b02' }
            $b03 = !$baseline -and $profileName -eq 'test' -and $expected -eq 3
            if ($b03) { $env:MB_VERIFY_BASELINE = 'b03' }
            if ($expected -eq 4) { $env:MB_VERIFY_BASELINE = 'b04' }
            if ($expected -eq 1) {
                if ($upgradeIndex -lt 14) { $env:MB_VERIFY_BASELINE = @('b05','b06','b07','b08','b08audit','b09','b10','b11','b12','b13','b14','b15','b17','d02')[$upgradeIndex] }
                $upgradeIndex++
            }
            $b15 = $expected -eq 1 -and $upgradeIndex -eq 13
            if ($b15) {
                if ($Historical) {
                    # Run the original B14 code against V0024 before the upgrade.
                    $base='ce8f911c953a0096ae7446018cac181639e60bc7'
                    Push-Location ..
                    try {
                        Invoke-Checked git @('archive','--format=tar',"-o","$dir\baseline.tar",$base,'backend','contracts')
                        Invoke-Checked tar @('-xf',"$dir\baseline.tar",'-C',$dir)
                    } finally { Pop-Location }
                    $env:PGPASSWORD=$testOwner
                    Invoke-Checked "$Bin\psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_test_owner',
                        '-d','mergebase_test','-f',"$dir\backend\src\test\resources\fixture.sql")
                    $env:PGPASSWORD=$env:MB_MIGRATION_PASSWORD=$null
                    $env:MB_DB_PASSWORD=$testApp
                    $env:MB_CHECK_WINDOWS='true'
                    Push-Location "$dir\backend"
                    try {
                        Invoke-Checked '.\mvnw.cmd' @('-o','-B','-ntp','-Pnative-it','-DargLine=-Xmx256m -XX:ActiveProcessorCount=2',
                            '-Dit.test=IdentityIT*#concurrentPractice+consentBindingAndCurrentInbox+reputationPublication+exceptionalReleaseRetainsSeat+independentSettlementAndClosure+contradictoryMovementUnderQuarantine',
                            'test-compile','failsafe:integration-test','failsafe:verify')
                    } finally { Pop-Location }
                    $env:MB_DB_PASSWORD=$null
                    $env:MB_MIGRATION_PASSWORD=$testOwner
                }
                [IO.File]::WriteAllText("$dir\digest.sql",(Get-HistoricalDigest -QueryOnly)+';', [Text.Encoding]::ASCII)
                $start = New-Object System.Diagnostics.ProcessStartInfo
                $start.FileName="$Bin\psql.exe"
                $start.Arguments="-X -qAtw -v ON_ERROR_STOP=1 -h 127.0.0.1 -p $port -U mergebase_test_owner -d mergebase_test -v `"digest=$($dir.Replace('\','/'))/digest.sql`" -f src/test/resources/notification-activation.sql"
                $start.WorkingDirectory=(Get-Location).Path
                $start.UseShellExecute=$false
                $start.CreateNoWindow=$true
                $start.RedirectStandardOutput=$true
                $start.EnvironmentVariables['PGPASSWORD']=$testOwner
                $lateStart=$start.Arguments.Replace('notification-activation.sql','notification-late.sql')
                $publisher=[Diagnostics.Process]::Start($start)
                $rows=@()
                do {
                    $line=$publisher.StandardOutput.ReadLine()
                    if ($line -match '^[a-z_]+\|[0-9]+\|[a-f0-9]{32}$') { $rows+=$line }
                } until ($null -eq $line -or $line -eq 'locked')
                if (!$line) { throw 'Publisher failed' }
                if ($rows.Count -ne 51) { throw 'Incomplete publisher snapshot' }
                $history=($rows | Sort-Object) -join [Environment]::NewLine
                $start.Arguments=$lateStart
                $late=[Diagnostics.Process]::Start($start)
                if ($late.StandardOutput.ReadLine() -ne 'started') { throw 'Late writer failed' }
            }
            $result = Invoke-Checked java @('-Xmx256m','-XX:ActiveProcessorCount=2','-jar','target/mergebase.jar','migrate')
            $env:MB_VERIFY_BASELINE = $null
            if ($b15) {
                $publisher.WaitForExit()
                $late.WaitForExit()
                if ($late.ExitCode) { throw 'Late writer failed' }
                if ($publisher.ExitCode) { throw 'Activation contention failed' }
                Write-Output 'B15 publisher contention verified'
                $after=Get-HistoricalDigest
                if ($history -cne $after) {
                    $different = Compare-Object ($history -split '\r?\n') ($after -split '\r?\n') |
                        ForEach-Object { ($_.InputObject -split '\|')[0] } | Sort-Object -Unique
                    throw "Historical data mismatch in $different"
                }
                $populated=($after -split '\r?\n' | Where-Object { $_ -match '\|[1-9][0-9]*\|' }).Count
                Write-Output "B15 historical comparison matched 51 tables ($populated populated)"
            }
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
        if ($Historical -and $profileName -eq 'test') { return }
        if ($profileName -eq 'test') {
            $env:PGPASSWORD = $testOwner
            Invoke-Checked "$Bin\psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_test_owner',
                '-d','mergebase_test','-f','src/test/resources/fixture.sql')
            Invoke-Checked "$Bin\psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_test_owner',
                '-d','mergebase_test','-f','src/test/resources/notifications.sql')
        }
        $env:PGPASSWORD = if ($profileName -eq 'test') { $testApp } else { $devApp }
        $database = if ($profileName -eq 'test') { 'mergebase_test' } else { 'mergebase_dev' }
        $env:MB_MIGRATION_PASSWORD = $null
        Invoke-Checked "$Bin\psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U',"${database}_app",
            '-d',$database,'-f','database/verify.sql')
        if ($Ingress -and $database -eq 'mergebase_dev') {
            Invoke-Checked "$Bin\psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_dev_app',
                '-d',$database,'-v','managed_database=mergebase_dev','-f','database/verify.sql')
        }
        $env:PGPASSWORD = $null
    }
    $env:MB_MIGRATION_PASSWORD = $null
    $env:MB_DB_PASSWORD = $testApp
    if ($PointInTime) {
        $env:PGPASSWORD=$admin
        try { Invoke-Checked 'node' @("$PSScriptRoot/pitr.mjs",$Bin,$dir,"$port") }
        finally { $env:PGPASSWORD=$null }
    }
    if ($MigrationOnly) { return }
    if ($Ingress) {
        Invoke-Checked '.\mvnw.cmd' @('-o','-B','-ntp','-Pnative-it','test-compile')
        $env:PGPASSWORD=$testOwner
        try {
            $seed=@'
DO $$
BEGIN
    IF current_database()<>'mergebase_test' OR current_user<>'mergebase_test_owner'
       OR has_function_privilege('mergebase_dev_app','mergebase.reserve_ingress(text,text,text,bytea,bigint)','EXECUTE')
       THEN RAISE EXCEPTION 'Unsafe isolated replay grants'; END IF;
    INSERT INTO mergebase.ingress_nonce
    SELECT 'cleanup','participant','v1',sha256(convert_to(i::text,'UTF8')),clock_timestamp()-interval '1 hour'
    FROM generate_series(1,750) i;
END $$;
'@
            $file=Join-Path $dir 'ingress.sql'
            [IO.File]::WriteAllText($file,$seed,[Text.Encoding]::ASCII)
            Invoke-Checked "$Bin/psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_test_owner','-d','mergebase_test','-v','ON_ERROR_STOP=1','-f',$file)
        } finally { $env:PGPASSWORD=$null }
        $vector = Invoke-Checked node @('../frontend/tests/d02-vector.mjs')
        if ($vector.Count -ne 3) { throw 'Incomplete ephemeral test vector' }
        $env:MB_DEPLOYMENT_MODE='managed-staging'
        $env:MB_PARTICIPANT_SITE_ID='probe'
        $env:MB_STAFF_SITE_ID='disabled'
        $env:MB_PARTICIPANT_KEYS="v1:$($vector[0])"
        $env:MB_STAFF_KEYS="v1:$($vector[1])"
        $env:MB_API_ORIGIN='https://api.invalid'
        $env:MB_PARTICIPANT_ORIGIN='https://participant.invalid'
        $env:D02_PROBE=$vector[2]
        Invoke-Checked '.\mvnw.cmd' @('-o','-B','-ntp','-Pnative-it','-DargLine=-Xmx256m -XX:ActiveProcessorCount=2',
            '-Dit.test=ManagedIngressIT,ManagedHttpQualification','failsafe:integration-test','failsafe:verify')
        $env:PGPASSWORD=$testOwner
        try {
            $remaining=Invoke-Checked "$Bin/psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_test_owner','-d','mergebase_test','-At','-c',"SELECT count(*) FROM mergebase.ingress_nonce WHERE deployment_id='cleanup'")
            if ($remaining -ne '0') { throw 'Expired ingress rows remain' }
        } finally { $env:PGPASSWORD=$null }
        return
    }
    if ($FundingLock) {
        Invoke-Checked '.\mvnw.cmd' @('-o','-B','-ntp','-Pnative-it','-DargLine=-Xmx256m -XX:ActiveProcessorCount=2',
            '-Dit.test=IdentityIT*#governanceWaitsBeforeDispatchAuthority','failsafe:integration-test','failsafe:verify')
        return
    }
    if ($BrowserIdentity) {
        Invoke-Checked '.\mvnw.cmd' @('-o','-B','-ntp','-Pnative-it','-DargLine=-Xmx256m -XX:ActiveProcessorCount=2',
            '-Dit.test=BrowserQualification','failsafe:integration-test','failsafe:verify')
        return
    }
    $env:MB_CHECK_WINDOWS = 'true'
    if ($Focused) {
        Invoke-Checked '.\mvnw.cmd' @('-o','-B','-ntp','-Pnative-it','-DargLine=-Xmx256m -XX:ActiveProcessorCount=2',
            '-Dit.test=IdentityIT*#notificationBulkReplayAndPrivacy+individualAndBulkShareSnapshotBoundary+concurrentInboxAndPreferenceInitialization+noticeIntroductionConsentBinding+publicSpecificationAndReviewNotice+queueNotificationDoesNotAcceptOffer+governanceNoticeDoesNotInitiateFunding+independentSettlementAndClosure,OperatorIT#inspectionIsScopedAndNonMutating',
            'failsafe:integration-test','failsafe:verify')
        return
    }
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
    function Get-NotificationState {
        $env:PGPASSWORD=$testOwner
        try {
            $query="SELECT md5(jsonb_build_array((SELECT jsonb_agg(n ORDER BY id) FROM notification n),(SELECT jsonb_agg(p ORDER BY id) FROM notification_preference p),(SELECT jsonb_agg(c ORDER BY id) FROM consumer_receipt c WHERE consumer='notifications.projector.v1'))::text)"
            Invoke-Checked "$Bin\psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_test_owner',
                '-d','mergebase_test','-At','-c',$query)
        } finally { $env:PGPASSWORD=$null }
    }
    $env:PGPASSWORD=$testOwner
    try { Invoke-Checked "$Bin/psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_test_owner','-d','mergebase_test','-f','database/operations.sql') }
    finally { $env:PGPASSWORD=$null }
    function Test-IngressRestart {
        $env:PGPASSWORD=$testApp
        try {
            $query="SELECT mergebase.reserve_ingress('restart','participant','v1',decode(repeat('ac',32),'hex'),floor(extract(epoch from clock_timestamp()))::bigint)"
            Invoke-Checked "$Bin/psql.exe" @('-X','-w','-h','127.0.0.1','-p',"$port",'-U','mergebase_test_app','-d','mergebase_test','-At','-c',$query)
        } finally { $env:PGPASSWORD=$null }
    }
    if ((Test-IngressRestart) -ne 't') { throw 'Initial ingress reservation failed' }
    $noticeBefore = Get-NotificationState
    $before = Get-DurableState
    Invoke-Checked "$Bin\pg_ctl.exe" @('-D', "$dir\data", '-m','fast','-w','stop')
    Invoke-Checked "$Bin\pg_ctl.exe" @('-D', "$dir\data", '-l', "$dir\server.log", '-w', '-o',
        "-p $port -h 127.0.0.1 -c shared_buffers=32MB -c max_connections=20", 'start')
    if ((Test-IngressRestart) -ne 'f') { throw 'Ingress reservation lost across restart' }
    if (!$noticeBefore -or $noticeBefore -cne (Get-NotificationState)) { throw "Notification restart mismatch" }
    if (!$before -or $before -cne (Get-DurableState)) { throw 'Restart snapshot mismatch' }
    Write-Output 'PostgreSQL restart snapshot matched'
    if ($Recovery) {
        $env:PGPASSWORD=$admin
        $env:MB_DEV_APP=$devApp
        try { Invoke-Checked 'node' @("$PSScriptRoot/recovery.mjs",$Bin,$dir,"$port") }
        finally { $env:PGPASSWORD=$env:MB_DEV_APP=$null }
    }
} finally {
    if (Test-Path "$dir\data\postmaster.pid") {
        Invoke-Checked "$Bin\pg_ctl.exe" @('-D', "$dir\data", '-m','fast','-w','stop')
    }
}
