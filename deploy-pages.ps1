# Rebuild and deploy dist/ directly to GitHub Pages (gh-pages branch)
$ErrorActionPreference = "Stop"
$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$DistDir = Join-Path $ProjectDir "dist"
$RepoUrl = "https://github.com/ahmedmordy123/kids-ar-learning.git"

Set-Location $ProjectDir
Write-Host "Running verify + production build..." -ForegroundColor Cyan
npm run verify
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

New-Item -ItemType File -Path (Join-Path $DistDir ".nojekyll") -Force | Out-Null

$TempDir = Join-Path $ProjectDir ".gh-pages-tmp"
if (Test-Path $TempDir) { Remove-Item -Recurse -Force $TempDir }
Copy-Item -Recurse $DistDir $TempDir

try {
    Set-Location $TempDir
    git init -b gh-pages
    git config user.name "ahmedmordy123"
    git config user.email "ahmedmordy123@users.noreply.github.com"
    git add -A
    git commit -m "Deploy kids-ar-learning to GitHub Pages"
    git push -f $RepoUrl HEAD:gh-pages
    Write-Host "Deployed! Live URL: https://ahmedmordy123.github.io/kids-ar-learning/" -ForegroundColor Green
}
finally {
    Set-Location $ProjectDir
    if (Test-Path $TempDir) { Remove-Item -Recurse -Force $TempDir }
}
