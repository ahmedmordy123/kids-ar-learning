# Launch Grade-1 Educational WebAR Game with an HTTPS link for mobile testing (Android & iPhone)
$ErrorActionPreference = "Stop"
$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting Vite preview server in $ProjectDir..." -ForegroundColor Cyan
$viteProc = Start-Process -FilePath "npx.cmd" -ArgumentList "vite","preview","--host","::","--port","5173","--strictPort" -WorkingDirectory $ProjectDir -PassThru

Start-Sleep -Seconds 2

try {
    $cf = Get-Command cloudflared -ErrorAction SilentlyContinue
    if ($cf) {
        $quickConfig = Join-Path $ProjectDir "cloudflared-quick.yml"
        Write-Host "Opening HTTPS tunnel via cloudflared (open the trycloudflare.com URL on your phone)..." -ForegroundColor Green
        Write-Host "Press Ctrl+C to stop both the tunnel and server." -ForegroundColor Yellow
        & $cf.Source tunnel --config $quickConfig --url http://127.0.0.1:5173
    } else {
        Write-Host "cloudflared not found. Server is running at http://127.0.0.1:5173 (desktop demo mode)." -ForegroundColor Yellow
        Write-Host "Install cloudflared or deploy to HTTPS to enable mobile camera access." -ForegroundColor Yellow
        Wait-Process -Id $viteProc.Id
    }
}
finally {
    if ($viteProc -and -not $viteProc.HasExited) {
        Write-Host "Stopping Vite server..." -ForegroundColor Cyan
        Stop-Process -Id $viteProc.Id -Force -ErrorAction SilentlyContinue
    }
}
