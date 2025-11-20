# View Transitions 测试指南

## 当前实现

我已经实现了基于浏览器原生 View Transitions API 的页面过渡动画。

### 关键修改

1. **`frontend/app/page.tsx`** - 在照片点击时使用 `document.startViewTransition()`
2. **`frontend/app/photos/[id]/page.tsx`** - 在关闭详情页时使用 `document.startViewTransition()`
3. **CSS 配置** - 已正确设置 `view-transition-name`

### 工作原理

```javascript
// 点击照片卡片时
if ('startViewTransition' in document) {
  document.startViewTransition(() => {
    router.push(`/photos/${photo.id}`);
  });
}
```

**关键点**：
- `document.startViewTransition()` 会捕获当前页面的快照
- 在回调中执行路由导航
- 导航完成后，捕获新页面的快照
- 浏览器自动在两个快照之间创建过渡动画

### CSS 配置

```css
/* 照片卡片和查看器使用相同的 view-transition-name */
.photo-card,
.photo-viewer {
  view-transition-name: var(--view-transition-name);
}

/* 动画参数 */
::view-transition-old(*),
::view-transition-new(*) {
  animation-duration: 0.4s;
  animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}
```

**关键点**：
- PhotoCard 设置了 `--view-transition-name: photo-${photo.id}`
- PhotoViewer 也设置了相同的 `--view-transition-name: photo-${photo.id}`
- 浏览器会识别这两个元素是"同一个"元素，并创建平滑的过渡

## 测试步骤

### 1. 清除缓存并刷新

```bash
# 在浏览器中按 Ctrl+Shift+R (Windows) 或 Cmd+Shift+R (Mac)
# 或者清除浏览器缓存
```

### 2. 打开开发者工具

1. 按 F12 打开开发者工具
2. 切换到 Console 标签
3. 清空控制台

### 3. 测试照片点击

1. 在首页点击任意照片卡片
2. 观察是否有平滑的缩放过渡动画
3. 照片应该从卡片位置平滑放大到屏幕中央

### 4. 测试返回

1. 在详情页点击关闭按钮（X）
2. 观察是否有平滑的缩放过渡动画
3. 照片应该从屏幕中央平滑缩小回到卡片位置

### 5. 检查 View Transitions 是否触发

在控制台中运行：

```javascript
// 检查是否支持 View Transitions API
console.log('View Transitions supported:', 'startViewTransition' in document);

// 监听 View Transition 事件
const observer = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (entry.entryType === 'navigation') {
      console.log('Navigation entry:', entry);
    }
  }
});
observer.observe({ entryTypes: ['navigation'] });
```

## 可能的问题和解决方案

### 问题 1：动画不显示

**原因**：CSS 变量可能没有正确设置

**解决方案**：在控制台检查元素：

```javascript
// 检查照片卡片的 CSS 变量
const card = document.querySelector('.photo-card');
console.log('Card view-transition-name:', 
  getComputedStyle(card).viewTransitionName);

// 检查照片查看器的 CSS 变量
const viewer = document.querySelector('.photo-viewer');
console.log('Viewer view-transition-name:', 
  getComputedStyle(viewer).viewTransitionName);
```

### 问题 2：动画很慢或卡顿

**原因**：GPU 加速未启用

**解决方案**：已在 CSS 中添加：

```css
.photo-card,
.photo-viewer {
  will-change: transform;
  transform: translateZ(0);
}
```

### 问题 3：只有淡入淡出，没有缩放

**原因**：`view-transition-name` 不匹配

**检查**：
1. PhotoCard 的 `--view-transition-name` 是否设置为 `photo-${photo.id}`
2. PhotoViewer 的 `--view-transition-name` 是否设置为相同的值
3. 两个元素的 ID 是否一致

## 调试技巧

### 1. 慢动作查看动画

在控制台中运行：

```javascript
// 将动画速度减慢 10 倍
document.documentElement.style.setProperty('--animation-duration', '4s');
```

### 2. 查看 View Transition 伪元素

在开发者工具的 Elements 标签中：
1. 点击照片触发过渡
2. 快速查看 DOM 树
3. 应该能看到 `::view-transition` 相关的伪元素

### 3. 监听 View Transition 生命周期

```javascript
// 在导航前添加监听
if ('startViewTransition' in document) {
  const transition = document.startViewTransition(() => {
    // 导航代码
  });
  
  transition.ready.then(() => {
    console.log('Transition ready');
  });
  
  transition.finished.then(() => {
    console.log('Transition finished');
  });
}
```

## 预期效果

### 图库 → 详情页

1. 点击照片卡片
2. 照片从卡片位置开始
3. 平滑放大并移动到屏幕中央
4. 同时其他元素淡入（EXIF 面板、缩略图等）
5. 动画时长：400ms

### 详情页 → 图库

1. 点击关闭按钮
2. 照片从屏幕中央开始
3. 平滑缩小并移动回原来的卡片位置
4. 同时其他元素淡出
5. 动画时长：400ms

## 浏览器兼容性

- ✅ Chrome 111+
- ✅ Edge 111+
- ✅ Opera 97+
- ❌ Firefox (尚未支持)
- ❌ Safari (尚未支持)

如果浏览器不支持，代码会自动降级到普通导航（无动画）。

## 下一步

如果动画仍然不工作，请：

1. 在控制台运行上述调试命令
2. 截图或录屏显示问题
3. 检查是否有 JavaScript 错误
4. 确认 Chrome/Edge 版本是否 >= 111

## 参考资料

- [View Transitions API - Chrome Developers](https://developer.chrome.com/docs/web-platform/view-transitions/)
- [View Transitions API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API)
