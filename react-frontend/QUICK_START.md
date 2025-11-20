# React前端快速启动指南

## 问题说明
如果你看到页面UI完全错乱，样式丢失，这是因为Tailwind CSS配置问题。

## 快速修复（3步）

### 1. 运行修复脚本

**Windows用户**:
```powershell
cd react-frontend
.\fix-tailwind.ps1
```

**Mac/Linux用户**:
```bash
cd react-frontend
chmod +x fix-tailwind.sh
./fix-tailwind.sh
```

### 2. 启动开发服务器

```bash
npm run dev
```

### 3. 打开浏览器

访问: http://localhost:3000

## 如果脚本无法运行

手动执行以下命令：

```bash
cd react-frontend

# 清理
rm -rf node_modules package-lock.json node_modules/.vite dist

# 重新安装
npm install

# 启动
npm run dev
```

## 验证修复成功

打开浏览器后，你应该看到：
- ✅ 白色背景（浅色模式）或深色背景（深色模式）
- ✅ 瀑布流布局的照片网格
- ✅ 左上角的"照片图库"信息卡
- ✅ 右上角的主题切换按钮
- ✅ 卡片有圆角和阴影效果

## 常见问题

### 端口被占用
如果3000端口被占用，修改 `vite.config.ts`:
```typescript
server: {
  port: 3002, // 改为其他端口
}
```

### npm install失败
使用国内镜像：
```bash
npm install --registry=https://registry.npmmirror.com
```

### 样式还是不正常
1. 硬刷新浏览器: `Ctrl+Shift+R` (Windows) 或 `Cmd+Shift+R` (Mac)
2. 清除浏览器缓存
3. 检查浏览器控制台是否有错误

## 需要帮助？

查看详细文档：
- `UI_FIX_SUMMARY.md` - 完整修复说明
- `CSS_FIX_INSTRUCTIONS.md` - 详细步骤
- `TAILWIND_FIX.md` - 技术细节

## 后端配置

确保后端服务正在运行：
```bash
cd backend
npm run start:dev
```

后端应该运行在: http://localhost:3001

## 环境变量

如果后端端口不是3001，创建 `.env` 文件：
```env
VITE_API_URL=http://localhost:YOUR_PORT/api
```

## 完成！

修复完成后，你应该能看到一个功能完整、样式正常的照片图库应用。
