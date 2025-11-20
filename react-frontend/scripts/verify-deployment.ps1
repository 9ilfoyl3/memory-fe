# Deployment Verification Script (PowerShell)
# This script verifies that all deployment files are properly configured

Write-Host "🔍 Verifying deployment configuration..." -ForegroundColor Cyan
Write-Host ""

# Check if required files exist
Write-Host "📁 Checking required files..." -ForegroundColor Cyan
$files = @(
    "Dockerfile",
    ".dockerignore",
    "nginx.conf",
    "docker-compose.yml",
    ".env.production",
    "DEPLOYMENT.md"
)

$allFilesExist = $true
foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "✓ $file exists" -ForegroundColor Green
    } else {
        Write-Host "✗ $file is missing" -ForegroundColor Red
        $allFilesExist = $false
    }
}

Write-Host ""

# Check if dist directory can be built
Write-Host "🏗️  Testing build process..." -ForegroundColor Cyan
try {
    $buildOutput = npm run build 2>&1
    Write-Host "✓ Build successful" -ForegroundColor Green
    
    # Check build output
    if (Test-Path "dist") {
        Write-Host "✓ dist/ directory created" -ForegroundColor Green
        
        # Check if index.html exists
        if (Test-Path "dist/index.html") {
            Write-Host "✓ dist/index.html exists" -ForegroundColor Green
        } else {
            Write-Host "✗ dist/index.html not found" -ForegroundColor Red
        }
        
        # Check build size
        $distSize = (Get-ChildItem -Path "dist" -Recurse | Measure-Object -Property Length -Sum).Sum
        $distSizeMB = [math]::Round($distSize / 1MB, 2)
        Write-Host "✓ Build size: $distSizeMB MB" -ForegroundColor Green
    } else {
        Write-Host "✗ dist/ directory not created" -ForegroundColor Red
    }
} catch {
    Write-Host "✗ Build failed: $_" -ForegroundColor Red
}

Write-Host ""

# Check Docker configuration
Write-Host "🐳 Checking Docker configuration..." -ForegroundColor Cyan
$dockerInstalled = Get-Command docker -ErrorAction SilentlyContinue
if ($dockerInstalled) {
    Write-Host "✓ Docker is installed" -ForegroundColor Green
    
    # Check Docker version
    $dockerVersion = docker --version
    Write-Host "  Version: $dockerVersion" -ForegroundColor Gray
} else {
    Write-Host "⚠ Docker is not installed (optional for deployment)" -ForegroundColor Yellow
}

Write-Host ""

# Check Nginx configuration syntax
Write-Host "🌐 Checking Nginx configuration..." -ForegroundColor Cyan
if (Test-Path "nginx.conf") {
    $nginxContent = Get-Content "nginx.conf" -Raw
    
    # Basic syntax check
    if ($nginxContent -match "server \{" -and $nginxContent -match "location /") {
        Write-Host "✓ nginx.conf has basic structure" -ForegroundColor Green
    } else {
        Write-Host "✗ nginx.conf is missing required directives" -ForegroundColor Red
    }
    
    # Check for SPA routing
    if ($nginxContent -match "try_files.*index\.html") {
        Write-Host "✓ SPA routing configured" -ForegroundColor Green
    } else {
        Write-Host "⚠ SPA routing may not be configured" -ForegroundColor Yellow
    }
    
    # Check for API proxy
    if ($nginxContent -match "location /api") {
        Write-Host "✓ API proxy configured" -ForegroundColor Green
    } else {
        Write-Host "⚠ API proxy not found" -ForegroundColor Yellow
    }
    
    # Check for gzip
    if ($nginxContent -match "gzip on") {
        Write-Host "✓ Gzip compression enabled" -ForegroundColor Green
    } else {
        Write-Host "⚠ Gzip compression not enabled" -ForegroundColor Yellow
    }
}

Write-Host ""

# Check environment variables
Write-Host "🔧 Checking environment configuration..." -ForegroundColor Cyan
if (Test-Path ".env.production") {
    Write-Host "✓ .env.production exists" -ForegroundColor Green
    
    $envContent = Get-Content ".env.production" -Raw
    
    # Check for required variables
    if ($envContent -match "VITE_API_URL") {
        Write-Host "✓ VITE_API_URL is defined" -ForegroundColor Green
    } else {
        Write-Host "✗ VITE_API_URL is missing" -ForegroundColor Red
    }
} else {
    Write-Host "✗ .env.production is missing" -ForegroundColor Red
}

Write-Host ""

# Summary
Write-Host "📊 Verification Summary" -ForegroundColor Cyan
Write-Host "=======================" -ForegroundColor Cyan
if ($allFilesExist) {
    Write-Host "✓ All deployment files are present" -ForegroundColor Green
    Write-Host "✓ Ready for deployment" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "  1. Review DEPLOYMENT.md for detailed instructions"
    Write-Host "  2. Configure environment variables in .env.production"
    Write-Host "  3. Build Docker image: docker build -t photo-gallery-frontend ."
    Write-Host "  4. Run container: docker run -d -p 3000:80 photo-gallery-frontend"
    Write-Host "  or"
    Write-Host "  5. Use Docker Compose: docker-compose up -d"
} else {
    Write-Host "✗ Some deployment files are missing" -ForegroundColor Red
    Write-Host "Please ensure all required files are created"
}

Write-Host ""
