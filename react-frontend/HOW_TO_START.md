# 如何启动React前端开发服务器

## 问题说明

由于conda环境的干扰，直接运行`npm run dev`可能会失败。

## 解决方案

### 方法1: 使用CMD启动脚本（最简单）

1. 双击运行：
```
react-frontend/start.cmd
```

### 方法2: 使用新的CMD窗口

1. 按 `Win + R`
2. 输入 `cmd` 并回车
3. 在CMD窗口中运行：
```cmd
cd D:\work\github\memory\react-frontend
npm run dev
```

### 方法3: 使用PowerShell（禁用conda）

1. 打开新的PowerShell窗口
2. 运行以下命令禁用conda：
```powershell
$env:CONDA_EXE = $null
cd D:\work\github\memory\react-frontend
npm run dev
```

### 方法4: 直接使用node运行vite

```cmd
cd D:\work\github\memory\react-frontend
node node_modules\vite\bin\vite.js
```

## 成功启动的标志

你应该看到类似的输出：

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
- ✅ 正常的瀑布流布局
- ✅ 完整的样式（白色背景，圆角卡片）
- ✅ "照片图库"信息卡
- ✅ 主题切换按钮
- ✅ 响应式设计

## 如果还有问题

### 端口被占用
修改 `vite.config.ts`:
```typescript
server: {
  port: 3002, // 改为其他端口
}
```

### 样式不正常
1. 硬刷新浏览器：`Ctrl+Shift+R`
2. 清除浏览器缓存
3. 检查浏览器控制台错误

### 模块导入错误
如果看到"AxiosInstance"相关错误，说明API文件已经修复，重启服务器即可。

## 后端服务

确保后端也在运行：
```cmd
cd D:\work\github\memory\backend
npm run start:dev
```

后端地址：http://localhost:3001

## 完成

成功启动后，你应该能看到一个功能完整、样式正常的照片图库应用！
