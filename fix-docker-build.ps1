# Quick fix script to clean local build artifacts before Docker build
# This helps avoid Windows path issues in Docker builds

Write-Host "Cleaning local build artifacts..." -ForegroundColor Yellow

# Remove obj and bin folders
if (Test-Path "brandrin\obj") {
    Remove-Item -Recurse -Force "brandrin\obj"
    Write-Host "✓ Removed brandrin\obj" -ForegroundColor Green
}

if (Test-Path "brandrin\bin") {
    Remove-Item -Recurse -Force "brandrin\bin"
    Write-Host "✓ Removed brandrin\bin" -ForegroundColor Green
}

Write-Host "`nClean complete! You can now run: .\test-local.ps1 start" -ForegroundColor Green


