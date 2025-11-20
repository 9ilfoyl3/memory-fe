# 启动React前端开发服务器

## 问题已修复

✅ Tailwind CSS配置已修复
✅ 依赖已重新安装
✅ 缓存已清理

## 启动方法

### 方法1: 使用批处理文件（推荐）

双击运行：
```
react-frontend/start-dev.bat
```

### 方法2: 使用命令行

打开新的命令提示符（CMD）或PowerShell窗口：

```bash
cd react-frontend
npm run dev
```

**注意**: 请使用新的终端窗口，避免conda环境干扰。

### 方法3: 使用VS Code终端

1. 在VS Code中打开新终端（Ctrl+Shift+`）
2. 确保终端类型是 PowerShell 或 CMD
3. 运行：
```bash
cd react-frontend
npm run dev
```

## 验证服务器启动

成功启动后，你应该看到类似输出：

```
  VITE v7.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: http://192.168.x.x:3000/
  ➜  press h + enter to show help
```

## 访问应用

打开浏览器访问：
- http://localhost:3000

## 预期效果

页面应该显示：
- ✅ 白色背景（浅色模式）
- ✅ 瀑布流照片网格
- ✅ "照片图库"信息卡
- ✅ 主题切换按钮
- ✅ 正常的样式和布局

## 如果还有问题

### 端口被占用
修改 `vite.config.ts` 中的端口：
```typescript
server: {
  port: 3002, // 改为其他端口
}
```

### 样式还是不正常
1. 硬刷新浏览器：`Ctrl+Shift+R`
2. 清除浏览器缓存
3. 检查浏览器控制台错误

### Conda环境问题
如果遇到conda相关错误：
1. 关闭所有终端
2. 打开新的CMD窗口（不是PowerShell）
3. 运行 `start-dev.bat`

## 后端服务

确保后端也在运行：
```bash
cd backend
npm run start:dev
```

后端地址：http://localhost:3001

## 完成！

现在你应该能看到一个功能完整、样式正常的照片图库应用了。
