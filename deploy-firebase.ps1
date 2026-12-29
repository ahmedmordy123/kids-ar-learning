# Rebuild and deploy dist/ to Google Firebase Hosting (https://amr-malika.web.app)
$ErrorActionPreference = "Stop"
$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Set-Location $ProjectDir
Write-Host "Running verify + production build..." -ForegroundColor Cyan
npm run verify
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

firebase deploy --only hosting --project amr-malika
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Host "Deployed! Live URL: https://amr-malika.web.app" -ForegroundColor Green
