# 图片加载进度功能

## 功能说明

在照片详情页面加载大图时，右下角会显示一个加载进度指示器，显示：
- 加载百分比（0-100%）
- 已加载大小 / 总大小（例如：1.5 MB / 2.0 MB）
- 旋转的加载动画
- 加载完成后自动消失

## 实现文件

### 1. `frontend/lib/hooks/useImageLoadProgress.ts`
自定义 Hook，用于跟踪图片加载进度。

**功能：**
- 使用 XMLHttpRequest 监控下载进度
- 返回加载状态、百分比、已加载/总大小
- 支持错误处理和中止操作
- 提供 `formatBytes()` 工具函数格式化文件大小

**使用示例：**
```tsx
const { percentage, loaded, total, isLoading } = useImageLoadProgress(imageUrl, true);
```

### 2. `frontend/components/shared/ImageLoadProgress.tsx`
加载进度显示组件。

**功能：**
- 固定在右下角显示
- 半透明黑色背景，毛玻璃效果
- 显示旋转加载图标
- 显示进度条和百分比
- 显示文件大小信息
- 使用 Framer Motion 实现平滑的进入/退出动画

**样式特点：**
- 位置：`fixed bottom-6 right-6`
- 背景：`bg-black/80 backdrop-blur-md`
- 最小宽度：200px
- 圆角、阴影效果

### 3. `frontend/components/detail/PhotoViewer.tsx`
更新了照片查看器以集成加载进度功能。

**改动：**
- 导入 `useImageLoadProgress` 和 `ImageLoadProgress`
- 添加 `imageLoaded` 状态跟踪
- 使用 hook 跟踪图片加载进度
- 在 Image 组件上添加 `onLoad` 回调
- 渲染 `ImageLoadProgress` 组件

## 使用场景

1. **大图加载**：当用户点击照片进入详情页时
2. **网络较慢**：在慢速网络下提供视觉反馈
3. **大文件**：对于高分辨率照片（几 MB 以上）

## 技术细节

### XMLHttpRequest vs Fetch API

使用 XMLHttpRequest 而不是 Fetch API 的原因：
- XMLHttpRequest 原生支持 `progress` 事件
- Fetch API 需要手动读取 ReadableStream 来计算进度
- XMLHttpRequest 更简单直接

### 进度计算

```javascript
xhr.addEventListener('progress', (event) => {
  if (event.lengthComputable) {
    const percentage = Math.round((event.loaded / event.total) * 100);
    // 更新进度状态
  }
});
```

### 性能优化

1. **条件加载**：只在图片未加载且无错误时启用进度跟踪
2. **自动清理**：组件卸载时中止 XHR 请求
3. **状态重置**：切换照片时重置加载状态

## 测试步骤

### 1. 正常加载测试

1. 启动开发服务器
2. 打开图库页面
3. 点击任意照片进入详情页
4. 观察右下角是否出现加载进度指示器
5. 确认显示百分比和文件大小
6. 确认加载完成后自动消失

### 2. 慢速网络测试

1. 打开 Chrome DevTools
2. 切换到 Network 标签
3. 选择 "Slow 3G" 或 "Fast 3G"
4. 点击照片进入详情页
5. 观察加载进度是否平滑更新
6. 确认百分比从 0% 增长到 100%

### 3. 大文件测试

1. 上传一张大尺寸照片（5MB+）
2. 在图库中点击该照片
3. 观察加载进度指示器
4. 确认文件大小显示正确（例如：3.2 MB / 5.8 MB）

### 4. 错误处理测试

1. 修改图片 URL 为无效地址
2. 尝试加载图片
3. 确认显示错误提示
4. 确认进度指示器消失

## 调试命令

在浏览器控制台运行：

```javascript
// 检查进度组件是否渲染
document.querySelector('.fixed.bottom-6.right-6');

// 模拟慢速加载
// 在 Network 标签中设置节流
```

## 样式定制

如果需要调整样式，可以修改 `ImageLoadProgress.tsx`：

```tsx
// 位置
className="fixed bottom-6 right-6"  // 改为其他位置

// 背景色
className="bg-black/80"  // 改为其他颜色

// 大小
className="min-w-[200px]"  // 改为其他宽度
```

## 未来改进

1. **多图预加载**：同时显示多个图片的加载进度
2. **可配置位置**：允许用户选择进度指示器位置
3. **更多信息**：显示网络速度、预计剩余时间
4. **主题适配**：根据深色/浅色模式调整样式
5. **可取消**：添加取消按钮中止加载

## 相关文件

- `frontend/lib/hooks/useImageLoadProgress.ts` - 进度跟踪 Hook
- `frontend/components/shared/ImageLoadProgress.tsx` - 进度显示组件
- `frontend/components/detail/PhotoViewer.tsx` - 照片查看器（集成）
- `frontend/components/shared/index.ts` - 组件导出
