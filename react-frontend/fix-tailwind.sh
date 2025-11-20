#!/bin/bash

# Tailwind CSS 修复脚本
# 此脚本将降级Tailwind CSS到v3并重新安装依赖

echo "开始修复Tailwind CSS配置..."

# 1. 删除node_modules和package-lock.json
echo ""
echo "步骤 1: 清理现有依赖..."
if [ -d "node_modules" ]; then
    rm -rf node_modules
    echo "已删除 node_modules"
fi
if [ -f "package-lock.json" ]; then
    rm -f package-lock.json
    echo "已删除 package-lock.json"
fi

# 2. 删除Vite缓存
echo ""
echo "步骤 2: 清理Vite缓存..."
if [ -d "node_modules/.vite" ]; then
    rm -rf node_modules/.vite
    echo "已删除 Vite 缓存"
fi
if [ -d "dist" ]; then
    rm -rf dist
    echo "已删除 dist 目录"
fi

# 3. 重新安装依赖
echo ""
echo "步骤 3: 重新安装依赖..."
npm install

if [ $? -eq 0 ]; then
    echo ""
    echo "✓ Tailwind CSS 修复完成!"
    echo ""
    echo "现在可以运行 'npm run dev' 启动开发服务器"
else
    echo ""
    echo "✗ 安装失败，请检查错误信息"
    exit 1
fi
