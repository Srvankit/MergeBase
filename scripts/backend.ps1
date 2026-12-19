param(
    [Parameter(Mandatory)]
    [ValidateSet('check','ready','run','migrate','test','integration','package','health')]
    [string]$Action,
    [string]$Bin = 'C:\Program Files\PostgreSQL\17\bin'
)
$ErrorActionPreference = 'Stop'
Push-Location "$PSScriptRoot\..\backend"
try {
    if ($Action -eq 'health') {
        $port = if ($env:MB_PORT) { [int]$env:MB_PORT } else { 8080 }
        foreach ($suffix in '', '/liveness', '/readiness') {
            $probe = Invoke-RestMethod "http://127.0.0.1:$port/actuator/health$suffix" -TimeoutSec 6
            if ($probe.status -ne 'UP') { throw "Unhealthy probe $suffix" }
            Write-Output "health$suffix UP"
        }
        return
    }
    if ($Action -eq 'ready') {
        $port = if ($env:MB_DB_PORT) { [int]$env:MB_DB_PORT } else { 5432 }
        & "$Bin\pg_isready.exe" -h 127.0.0.1 -p $port -t 3
    } elseif ($Action -eq 'integration') {
        # When output is redirected, Windows PowerShell can turn child stderr into
        # a terminating error and interrupt the child's pg_ctl shutdown.
        $previous = $ErrorActionPreference
        try {
            $ErrorActionPreference = 'Continue'
            & powershell.exe -NoProfile -File "$PSScriptRoot\verify-native.ps1" -Bin $Bin
        } finally { $ErrorActionPreference = $previous }
    } elseif ($Action -in 'run','migrate') {
        if (!(Test-Path target\mergebase.jar)) { throw 'Run backend.ps1 package first.' }
        if ($env:SPRING_PROFILES_ACTIVE -notin 'local','test') { throw 'Select local or test explicitly.' }
        $arguments = @('-Xmx384m','-XX:ActiveProcessorCount=2','-jar','target/mergebase.jar')
        if ($Action -eq 'migrate') {
            if (!$env:MB_MIGRATION_PASSWORD -or $env:MB_DB_PASSWORD) { throw 'Set only the owner credential.' }
            $arguments += 'migrate'
        } elseif (!$env:MB_DB_PASSWORD -or $env:MB_MIGRATION_PASSWORD) { throw 'Set only the application credential.' }
        & java @arguments
    } elseif ($Action -eq 'check') {
        if (!(Test-Path "$env:JAVA_HOME\bin\javac.exe")) { throw 'Set JAVA_HOME to JDK 21.' }
        & "$Bin\postgres.exe" --version
        if ($LASTEXITCODE) { throw 'PostgreSQL tools unavailable.' }
        & .\mvnw.cmd -v
    } else {
        & .\mvnw.cmd -B -ntp $Action
    }
    if ($LASTEXITCODE) { throw "Backend $Action failed ($LASTEXITCODE)" }
} finally { Pop-Location }
