# Tailwind CSS 修复脚本
# 此脚本将降级Tailwind CSS到v3并重新安装依赖

Write-Host "开始修复Tailwind CSS配置..." -ForegroundColor Green

# 1. 删除node_modules和package-lock.json
Write-Host "`n步骤 1: 清理现有依赖..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules"
    Write-Host "已删除 node_modules" -ForegroundColor Gray
}
if (Test-Path "package-lock.json") {
    Remove-Item -Force "package-lock.json"
    Write-Host "已删除 package-lock.json" -ForegroundColor Gray
}

# 2. 删除Vite缓存
Write-Host "`n步骤 2: 清理Vite缓存..." -ForegroundColor Yellow
if (Test-Path "node_modules/.vite") {
    Remove-Item -Recurse -Force "node_modules/.vite"
    Write-Host "已删除 Vite 缓存" -ForegroundColor Gray
}
if (Test-Path "dist") {
    Remove-Item -Recurse -Force "dist"
    Write-Host "已删除 dist 目录" -ForegroundColor Gray
}

# 3. 重新安装依赖
Write-Host "`n步骤 3: 重新安装依赖..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✓ Tailwind CSS 修复完成!" -ForegroundColor Green
    Write-Host "`n现在可以运行 'npm run dev' 启动开发服务器" -ForegroundColor Cyan
} else {
    Write-Host "`n✗ 安装失败，请检查错误信息" -ForegroundColor Red
    exit 1
}
