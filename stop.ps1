# stop.ps1 - Stop the STEM Kids Simulator dev server

Write-Host ""
Write-Host "  STEM Kids Simulator - stopping dev server..." -ForegroundColor Cyan

$port = 3000
$connections = netstat -ano | Select-String ":$port\s" | Select-String "LISTENING"

if (-not $connections) {
    Write-Host "  Nothing running on port $port." -ForegroundColor Yellow
    Write-Host ""
    exit 0
}

$pids = $connections |
    ForEach-Object { ($_ -split '\s+')[-1] } |
    Sort-Object -Unique

foreach ($procId in $pids) {
    try {
        $proc = Get-Process -Id $procId -ErrorAction Stop
        Write-Host "  Stopping: $($proc.Name) (PID $procId)" -ForegroundColor Gray
        Stop-Process -Id $procId -Force
    } catch {
        Write-Host "  PID $procId already gone." -ForegroundColor DarkGray
    }
}

Write-Host "  Done. Dev server stopped." -ForegroundColor Green
Write-Host ""
