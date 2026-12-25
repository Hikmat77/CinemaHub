Set-Location $PSScriptRoot
$ProgressPreference = "SilentlyContinue"

$names = "PORT", "SITE_PORT"
$defaults = @{ PORT = 8080; SITE_PORT = 3000 }
$services = @{ PORT = "api"; SITE_PORT = "site" }

function Stop-WithMessage($text) {
    Write-Host ""
    Write-Host $text -ForegroundColor Red
    exit 1
}

function Get-Setting($name) {
    $line = Get-Content .env | Where-Object { $_ -match "^$name=" } | Select-Object -First 1
    if ($line) { $line.Substring($name.Length + 1).Trim() }
}

function Set-Setting($name, $value) {
    $lines = @(Get-Content .env | Where-Object { $_ -notmatch "^$name=" })
    $lines + "$name=$value" | Set-Content .env -Encoding ascii
}

function New-Secret {
    [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
}

function Test-FreePort($port) {
    $busy = [Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners()
    $busy.Port -notcontains $port
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Stop-WithMessage "Docker is not installed. Without Docker: dotnet run"
}

docker ps -q | Out-Null
if ($LASTEXITCODE -ne 0) {
    Stop-WithMessage "Docker is not running. Open Docker Desktop, wait until it starts, then run start.ps1 again."
}

if (-not (Test-Path .env)) {
    if (docker volume ls -q --filter "name=^cinemahub_database-data$") {
        Stop-WithMessage "An old CinemaHub database exists, but .env is missing. Restore .env, or delete the old database: docker volume rm cinemahub_database-data"
    }

    Copy-Item .env.example .env
}

$password = "Cinema" + (Get-Random -Minimum 100000 -Maximum 999999)
$generated = [ordered]@{
    POSTGRES_PASSWORD = New-Secret
    Jwt__Key = New-Secret
    Seed__AdminPassword = $password
    Seed__DemoPassword = $password
}
foreach ($name in $generated.Keys) {
    if (-not (Get-Setting $name)) { Set-Setting $name $generated[$name] }
}
if ((Get-Setting "Seed__DemoData") -ne "true") { Set-Setting "Seed__DemoData" "true" }

$taken = @()
foreach ($name in $names) {
    $port = Get-Setting $name
    if (-not $port) { $port = $defaults[$name] }
    $port = [int]$port
    if (-not (docker compose ps -q --status running $services[$name])) {
        while ($taken -contains $port -or -not (Test-FreePort $port)) { $port++ }
    }
    $taken += $port
    if ((Get-Setting $name) -ne "$port") { Set-Setting $name $port }
}

docker compose up -d --build
if ($LASTEXITCODE -ne 0) {
    Stop-WithMessage "CinemaHub did not start. Read the message above."
}

$site = "http://localhost:$(Get-Setting 'SITE_PORT')"
$ready = $false
Write-Host "Waiting for CinemaHub" -NoNewline
foreach ($attempt in 1..60) {
    try {
        Invoke-WebRequest "$site/health" -UseBasicParsing -TimeoutSec 5 | Out-Null
        $ready = $true
        break
    }
    catch {
        Write-Host "." -NoNewline
        Start-Sleep -Seconds 2
    }
}

if (-not $ready) {
    Stop-WithMessage "The server does not answer. Look at the log: docker compose logs api"
}

Write-Host ""
Write-Host "CinemaHub is ready" -ForegroundColor Green
Write-Host "Site:     $site"
Write-Host "Swagger:  http://localhost:$(Get-Setting 'PORT')/swagger"
Write-Host "Login:    customer1@demo.cinemahub.tj"
Write-Host "Password: $(Get-Setting 'Seed__DemoPassword')"
Write-Host "Stop:     docker compose stop"
Start-Process $site
