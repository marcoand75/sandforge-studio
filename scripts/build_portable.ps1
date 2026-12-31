# Build a portable Windows ZIP package for SandForge Studio + SHA256 checksum
param(
    [switch]$SkipFrontendBuild
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

$Version = (Get-Content (Join-Path $Root "VERSION") -Raw).Trim()
$OutDir = Join-Path $Root "release-packages"
$Stage = Join-Path $OutDir "SandForge-Studio-$Version"
$ZipPath = Join-Path $OutDir "SandForge-Studio-$Version-portable-win-x64.zip"
$ShaPath = "$ZipPath.sha256.txt"

if (-not $SkipFrontendBuild) {
    Write-Host "[1/4] Building frontend..." -ForegroundColor Cyan
    Push-Location (Join-Path $Root "apps\web")
    try {
        npm ci
        npm run build
    } finally {
        Pop-Location
    }
}

Write-Host "[2/4] Staging portable files for v$Version..." -ForegroundColor Cyan
if (Test-Path $Stage) { Remove-Item -Recurse -Force $Stage }
if (Test-Path $ZipPath) { Remove-Item -Force $ZipPath }
New-Item -ItemType Directory -Force -Path $Stage | Out-Null

# Top-level files
foreach ($file in @("VERSION", "README.md", "README_IT.md", "LICENSE", "THIRD_PARTY_LICENSES.md", "CHANGELOG.md", "start_studio.bat", "start_studio.sh")) {
    $src = Join-Path $Root $file
    if (Test-Path $src) { Copy-Item $src $Stage }
}

# Backend source (exclude venv/cache)
$BackendDst = Join-Path $Stage "backend"
New-Item -ItemType Directory -Force -Path $BackendDst | Out-Null
foreach ($item in @("app", "scripts", "requirements.txt", "pytest.ini")) {
    $src = Join-Path $Root "backend\$item"
    if (Test-Path $src) {
        Copy-Item -Recurse -Force $src $BackendDst
    }
}
Get-ChildItem -Path $BackendDst -Recurse -Directory -Filter "__pycache__" | Remove-Item -Recurse -Force

# Built frontend dist + public icon
$WebDistDst = Join-Path $Stage "apps\web"
New-Item -ItemType Directory -Force -Path $WebDistDst | Out-Null
Copy-Item -Recurse -Force (Join-Path $Root "apps\web\dist") (Join-Path $WebDistDst "dist")
Copy-Item -Recurse -Force (Join-Path $Root "apps\web\public") (Join-Path $WebDistDst "public")

# Scripts & Docs
Copy-Item -Recurse -Force (Join-Path $Root "scripts") (Join-Path $Stage "scripts")
Copy-Item -Recurse -Force (Join-Path $Root "docs") (Join-Path $Stage "docs")

# Empty folders expected at runtime
New-Item -ItemType Directory -Force -Path (Join-Path $Stage "models") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $Stage "projects") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $Stage "runtime") | Out-Null

Write-Host "[3/4] Compressing archive..." -ForegroundColor Cyan
Compress-Archive -Path $Stage -DestinationPath $ZipPath -CompressionLevel Optimal
Remove-Item -Recurse -Force $Stage

Write-Host "[4/4] Computing SHA256 checksum..." -ForegroundColor Cyan
$Hash = (Get-FileHash -Path $ZipPath -Algorithm SHA256).Hash.ToLower()
"$Hash  $(Split-Path -Leaf $ZipPath)" | Set-Content -Path $ShaPath -Encoding ASCII

Write-Host "Done: $ZipPath" -ForegroundColor Green
Write-Host "SHA256: $Hash" -ForegroundColor Green
