$ErrorActionPreference = 'Stop'

$projectPath = Join-Path $PSScriptRoot 'RuzaruLauncher.csproj'
$publishPath = Join-Path $PSScriptRoot 'publish'
$installPath = Join-Path $env:LOCALAPPDATA 'Programs\RuzaruLauncher'

dotnet publish $projectPath `
    --configuration Release `
    --runtime win-x64 `
    --self-contained true `
    -p:PublishSingleFile=true `
    -p:EnableCompressionInSingleFile=true `
    --output $publishPath

if ($LASTEXITCODE -ne 0) {
    throw 'The launcher build failed.'
}

$launcherPath = Join-Path $installPath 'RuzaruLauncher.exe'
$protocolPath = 'HKCU:\Software\Classes\ruzaru'
$commandPath = Join-Path $protocolPath 'shell\open\command'

New-Item -ItemType Directory -Path $installPath -Force | Out-Null
Copy-Item (Join-Path $publishPath 'RuzaruLauncher.exe') $launcherPath -Force

New-Item -Path $protocolPath -Force | Out-Null
Set-Item -Path $protocolPath -Value 'URL:Ruzaru Protocol'
New-ItemProperty -Path $protocolPath -Name 'URL Protocol' -Value '' -PropertyType String -Force | Out-Null

New-Item -Path $commandPath -Force | Out-Null
Set-Item -Path $commandPath -Value ('"' + $launcherPath + '" "%1"')

Write-Host "Ruzaru Launcher installed at $launcherPath"
Write-Host 'The ruzaru://open link is now registered for this Windows user.'
