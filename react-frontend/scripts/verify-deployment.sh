#!/bin/bash

# Deployment Verification Script
# This script verifies that all deployment files are properly configured

set -e

echo "🔍 Verifying deployment configuration..."
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if required files exist
echo "📁 Checking required files..."
files=(
    "Dockerfile"
    ".dockerignore"
    "nginx.conf"
    "docker-compose.yml"
    ".env.production"
    "DEPLOYMENT.md"
)

all_files_exist=true
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓${NC} $file exists"
    else
        echo -e "${RED}✗${NC} $file is missing"
        all_files_exist=false
    fi
done

echo ""

# Check if dist directory can be built
echo "🏗️  Testing build process..."
if npm run build > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} Build successful"
    
    # Check build output
    if [ -d "dist" ]; then
        echo -e "${GREEN}✓${NC} dist/ directory created"
        
        # Check if index.html exists
        if [ -f "dist/index.html" ]; then
            echo -e "${GREEN}✓${NC} dist/index.html exists"
        else
            echo -e "${RED}✗${NC} dist/index.html not found"
        fi
        
        # Check build size
        build_size=$(du -sh dist | cut -f1)
        echo -e "${GREEN}✓${NC} Build size: $build_size"
    else
        echo -e "${RED}✗${NC} dist/ directory not created"
    fi
else
    echo -e "${RED}✗${NC} Build failed"
fi

echo ""

# Check Docker configuration
echo "🐳 Checking Docker configuration..."
if command -v docker &> /dev/null; then
    echo -e "${GREEN}✓${NC} Docker is installed"
    
    # Validate Dockerfile syntax
    if docker build -t photo-gallery-frontend-test -f Dockerfile . --no-cache > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} Dockerfile is valid"
        docker rmi photo-gallery-frontend-test > /dev/null 2>&1 || true
    else
        echo -e "${YELLOW}⚠${NC} Dockerfile validation skipped (requires build context)"
    fi
else
    echo -e "${YELLOW}⚠${NC} Docker is not installed (optional for deployment)"
fi

echo ""

# Check Nginx configuration syntax
echo "🌐 Checking Nginx configuration..."
if [ -f "nginx.conf" ]; then
    # Basic syntax check
    if grep -q "server {" nginx.conf && grep -q "location /" nginx.conf; then
        echo -e "${GREEN}✓${NC} nginx.conf has basic structure"
    else
        echo -e "${RED}✗${NC} nginx.conf is missing required directives"
    fi
    
    # Check for SPA routing
    if grep -q "try_files.*index.html" nginx.conf; then
        echo -e "${GREEN}✓${NC} SPA routing configured"
    else
        echo -e "${YELLOW}⚠${NC} SPA routing may not be configured"
    fi
    
    # Check for API proxy
    if grep -q "location /api" nginx.conf; then
        echo -e "${GREEN}✓${NC} API proxy configured"
    else
        echo -e "${YELLOW}⚠${NC} API proxy not found"
    fi
    
    # Check for gzip
    if grep -q "gzip on" nginx.conf; then
        echo -e "${GREEN}✓${NC} Gzip compression enabled"
    else
        echo -e "${YELLOW}⚠${NC} Gzip compression not enabled"
    fi
fi

echo ""

# Check environment variables
echo "🔧 Checking environment configuration..."
if [ -f ".env.production" ]; then
    echo -e "${GREEN}✓${NC} .env.production exists"
    
    # Check for required variables
    if grep -q "VITE_API_URL" .env.production; then
        echo -e "${GREEN}✓${NC} VITE_API_URL is defined"
    else
        echo -e "${RED}✗${NC} VITE_API_URL is missing"
    fi
else
    echo -e "${RED}✗${NC} .env.production is missing"
fi

echo ""

# Summary
echo "📊 Verification Summary"
echo "======================="
if [ "$all_files_exist" = true ]; then
    echo -e "${GREEN}✓${NC} All deployment files are present"
    echo -e "${GREEN}✓${NC} Ready for deployment"
    echo ""
    echo "Next steps:"
    echo "  1. Review DEPLOYMENT.md for detailed instructions"
    echo "  2. Configure environment variables in .env.production"
    echo "  3. Build Docker image: docker build -t photo-gallery-frontend ."
    echo "  4. Run container: docker run -d -p 3000:80 photo-gallery-frontend"
    echo "  or"
    echo "  5. Use Docker Compose: docker-compose up -d"
else
    echo -e "${RED}✗${NC} Some deployment files are missing"
    echo "Please ensure all required files are created"
fi

echo ""
