# Rebuild and deploy RTDB rules + game (amr-malika.web.app) + separate admin panel (am-ctrl-8492.web.app)
$ErrorActionPreference = "Stop"
$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Set-Location $ProjectDir
Write-Host "Running verify + production build..." -ForegroundColor Cyan
npm run verify
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

firebase deploy --only database,hosting:game,hosting:admin --project amr-malika
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Host "Game Live:  https://amr-malika.web.app" -ForegroundColor Green
Write-Host "Admin Live: https://am-ctrl-8492.web.app" -ForegroundColor Yellow
