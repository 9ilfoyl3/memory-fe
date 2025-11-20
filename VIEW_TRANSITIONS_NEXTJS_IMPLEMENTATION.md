# Next.js View Transitions 实现说明

## 实现方案

我已经实现了 Next.js 专用的 View Transitions 集成方案。

### 关键文件

1. **frontend/lib/utils/view-transition-navigation.ts**
   - 提供 `navigateWithTransition()` 函数包装 Next.js 导航
   - 提供 `setViewTransitionName()` 函数设置元素的 view-transition-name

2. **frontend/lib/hooks/useViewTransitionRouter.ts**
   - 包装 Next.js router 的自定义 hook
   - 自动使用 View Transitions API

3. **frontend/components/providers/ViewTransitionsProvider.tsx**
   - 全局 Provider 组件
   - 拦截链接点击并应用 view transitions

4. **frontend/components/gallery/PhotoCard.tsx**
   - 使用 `setViewTransitionName()` 设置每个卡片的唯一名称
   - 格式：`photo-${photo.id}`

5. **frontend/components/detail/PhotoViewer.tsx**
   - 使用相同的 `photo-${photo.id}` 名称
   - 确保与卡片匹配以实现过渡效果

6. **frontend/app/globals.css**
   - 配置 View Transitions 动画参数
   - 设置过渡时长和缓动函数

## 测试步骤

### 1. 重启开发服务器

```bash
cd frontend
npm run dev
```

### 2. 硬刷新浏览器

按 `Ctrl+Shift+R` (Windows) 或 `Cmd+Shift+R` (Mac) 清除缓存

### 3. 打开浏览器控制台

查看 View Transitions 相关日志：
- "View Transitions API enabled"
- "Set view-transition-name: photo-X"
- "Starting view transition for: /photos/X"
- "View transition ready"
- "View transition finished"

### 4. 测试过渡效果

1. 在图库页面点击任意照片
2. 应该看到照片从卡片位置平滑缩放到全屏
3. 点击返回按钮
4. 应该看到照片从全屏缩放回卡片位置

### 5. 调试命令

在浏览器控制台运行：

```javascript
// 检查 API 支持
console.log('View Transitions 支持:', 'startViewTransition' in document);

// 检查卡片的 view-transition-name
const cards = document.querySelectorAll('.photo-card');
cards.forEach((card, i) => {
  console.log(`Card ${i}:`, card.style.viewTransitionName);
});

// 手动测试 View Transition
if (document.startViewTransition) {
  document.startViewTransition(() => {
    console.log('Manual transition test');
  });
}
```

## 常见问题

### 问题 1: 没有看到过渡效果

**可能原因：**
- 浏览器不支持 View Transitions API (需要 Chrome 111+)
- view-transition-name 没有正确设置
- 两个元素的 view-transition-name 不匹配

**解决方案：**
1. 检查浏览器版本
2. 在控制台检查 view-transition-name 值
3. 确保卡片和查看器使用相同的名称

### 问题 2: 控制台没有日志

**可能原因：**
- ViewTransitionsProvider 没有正确加载
- 组件没有正确挂载

**解决方案：**
1. 检查 frontend/app/layout.tsx 是否包含 ViewTransitionsProvider
2. 重启开发服务器
3. 硬刷新浏览器

### 问题 3: 过渡效果不流畅

**可能原因：**
- 动画时长或缓动函数不合适
- GPU 加速未启用

**解决方案：**
1. 调整 frontend/app/globals.css 中的动画参数
2. 确保元素有 `will-change: transform`

## 技术细节

### View Transitions API 工作原理

1. **捕获旧状态**：浏览器截取当前页面状态
2. **执行 DOM 更新**：运行传递给 `startViewTransition()` 的回调
3. **捕获新状态**：浏览器截取更新后的页面状态
4. **播放动画**：浏览器在两个状态之间创建平滑过渡

### view-transition-name 的作用

- 标识哪些元素应该参与过渡
- 相同名称的元素会被视为"同一个"元素
- 浏览器会在它们之间创建变形动画

### Next.js 集成挑战

- Next.js 使用客户端路由，不会触发完整的页面刷新
- 需要手动调用 `document.startViewTransition()`
- 需要在 DOM 更新前后正确设置 view-transition-name

## 下一步

如果基本的过渡效果工作正常，可以考虑：

1. **优化动画曲线**：调整缓动函数使动画更自然
2. **添加更多过渡**：为其他页面元素添加过渡效果
3. **性能优化**：确保大图片不会影响过渡性能
4. **降级处理**：为不支持的浏览器提供备选方案
