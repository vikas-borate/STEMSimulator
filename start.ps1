# start.ps1 - Start the STEM Kids Simulator dev server

$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectDir

Write-Host ""
Write-Host "  STEM Kids Simulator" -ForegroundColor Cyan
Write-Host "  Starting dev server on http://localhost:3000 ..." -ForegroundColor Gray
Write-Host ""

npm start
