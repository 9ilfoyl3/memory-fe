# View Transitions API 实现

## 概述

使用浏览器原生的 View Transitions API 实现页面间的平滑过渡动画，特别是照片从瀑布流放大到详情页，以及返回时缩小的效果。

## 实现的功能

### ✅ 已实现

1. **View Transitions Hook** - `useViewTransition.ts`
   - 封装 View Transitions API
   - 自动检测浏览器支持
   - 提供 fallback 到普通导航

2. **CSS 动画配置** - `globals.css`
   - 自定义过渡时长和缓动函数
   - 配置淡入淡出动画
   - 支持共享元素过渡

3. **页面导航集成**
   - 首页点击照片 → 详情页（带过渡）
   - 详情页关闭 → 首页（带过渡）
   - 使用 `view-transition-name` 标识共享元素

4. **共享元素动画**
   - PhotoCard 和 PhotoViewer 使用相同的 `view-transition-name`
   - 浏览器自动处理元素的位置、大小变化
   - 平滑的放大/缩小效果

## 文件修改

### 1. 新增文件

**`frontend/lib/hooks/useViewTransition.ts`**
```typescript
export function useViewTransition() {
  const router = useRouter();

  const navigate = useCallback((url: string) => {
    if (isViewTransitionSupported()) {
      (document as any).startViewTransition(() => {
        router.push(url);
      });
    } else {
      router.push(url);
    }
  }, [router]);

  return { navigate, navigateBack, isSupported };
}
```

### 2. 修改的文件

**`frontend/app/globals.css`**
- 添加 View Transitions 的 CSS 配置
- 自定义动画时长和缓动函数
- 配置淡入淡出关键帧

**`frontend/app/page.tsx`**
- `handlePhotoClick` 使用 `startViewTransition`
- 保留 fallback 到普通导航

**`frontend/app/photos/[id]/page.tsx`**
- `handleClose` 使用 `startViewTransition`
- 返回首页时触发过渡动画

**`frontend/components/gallery/PhotoCard.tsx`**
- 添加 `viewTransitionName: 'photo-${photo.id}'`
- 标识共享元素

**`frontend/components/detail/PhotoViewer.tsx`**
- 添加 `viewTransitionName: 'photo-${photo.id}'`
- 与 PhotoCard 共享相同的名称

## 工作原理

### View Transitions API 流程

1. **触发过渡**
   ```typescript
   document.startViewTransition(() => {
     router.push('/photos/123');
   });
   ```

2. **浏览器处理**
   - 捕获当前页面的快照
   - 执行导航（回调函数）
   - 捕获新页面的快照
   - 自动计算并播放过渡动画

3. **共享元素识别**
   - 通过 `view-transition-name` CSS 属性
   - 相同名称的元素被识别为共享元素
   - 浏览器自动处理位置、大小、透明度的过渡

### 动画效果

**从瀑布流到详情页：**
1. PhotoCard 的位置和大小
2. 平滑过渡到 PhotoViewer 的位置和大小
3. 同时播放淡入淡出动画
4. 持续时间：0.4 秒

**从详情页返回瀑布流：**
1. PhotoViewer 的位置和大小
2. 平滑过渡回 PhotoCard 的位置和大小
3. 同时播放淡入淡出动画
4. 持续时间：0.4 秒

## 浏览器兼容性

### 支持的浏览器

- ✅ Chrome 111+ (2023年3月)
- ✅ Edge 111+ (2023年3月)
- ✅ Opera 97+ (2023年4月)
- ❌ Firefox (开发中)
- ❌ Safari (开发中)

### Fallback 策略

对于不支持的浏览器：
- 自动检测 `'startViewTransition' in document`
- 降级到普通的路由导航
- 保留 Framer Motion 的基本动画
- 用户体验不会中断

## CSS 配置详解

```css
/* 启用 View Transitions */
@view-transition {
  navigation: auto;
}

/* 自定义过渡时长和缓动 */
::view-transition-old(photo-card),
::view-transition-new(photo-card) {
  animation-duration: 0.4s;
  animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

/* 淡入淡出动画 */
::view-transition-old(root) {
  animation: 0.4s cubic-bezier(0.4, 0, 0.2, 1) both fade-out;
}

::view-transition-new(root) {
  animation: 0.4s cubic-bezier(0.4, 0, 0.2, 1) both fade-in;
}
```

## 测试步骤

### 1. 检查浏览器支持

打开浏览器控制台：
```javascript
console.log('startViewTransition' in document);
// Chrome 111+: true
// 其他浏览器: false
```

### 2. 测试过渡动画

**从瀑布流到详情页：**
1. 在首页点击任意照片
2. 观察照片从原位置平滑放大到全屏
3. 持续时间约 0.4 秒

**从详情页返回首页：**
1. 在详情页点击关闭按钮或按 ESC
2. 观察照片从全屏平滑缩小回原位置
3. 持续时间约 0.4 秒

### 3. 测试 Fallback

在不支持的浏览器（如 Firefox）：
1. 导航应该正常工作
2. 有基本的淡入淡出动画
3. 没有共享元素过渡

## 优势

### 相比 Framer Motion

1. **浏览器原生支持**
   - 性能更好（GPU 加速）
   - 不需要 JavaScript 计算
   - 更流畅的动画

2. **自动处理**
   - 自动计算元素的位置和大小变化
   - 自动处理 z-index 和层叠
   - 自动处理响应式布局

3. **更简单的代码**
   - 不需要手动管理动画状态
   - 不需要 `AnimatePresence`
   - 不需要复杂的 layout 配置

### 相比 FLIP 动画

1. **无需手动计算**
   - 不需要记录 First 和 Last 位置
   - 不需要计算 Invert 变换
   - 浏览器自动处理

2. **更好的性能**
   - 浏览器优化的动画
   - 减少 JavaScript 执行
   - 更少的重排和重绘

## 注意事项

### 1. CSS 属性名称

`view-transition-name` 必须是唯一的：
```typescript
// ✅ 正确：每个照片有唯一的名称
viewTransitionName: `photo-${photo.id}`

// ❌ 错误：所有照片使用相同的名称
viewTransitionName: 'photo'
```

### 2. 动态内容

如果页面内容是动态加载的：
- 确保过渡开始前内容已加载
- 可以使用 `transition.ready` Promise
- 或者在 `startViewTransition` 回调中等待

### 3. 性能考虑

- View Transitions 会捕获页面快照
- 大页面可能影响性能
- 建议限制过渡区域的大小

## 未来优化

### 1. 更多过渡效果

```css
/* 自定义进入/退出动画 */
::view-transition-old(photo-card) {
  animation: slide-out 0.4s ease-out;
}

::view-transition-new(photo-card) {
  animation: slide-in 0.4s ease-out;
}
```

### 2. 条件过渡

```typescript
// 只在特定条件下使用过渡
if (shouldAnimate && isViewTransitionSupported()) {
  document.startViewTransition(() => navigate());
} else {
  navigate();
}
```

### 3. 过渡事件监听

```typescript
const transition = document.startViewTransition(() => navigate());

transition.ready.then(() => {
  console.log('Transition started');
});

transition.finished.then(() => {
  console.log('Transition completed');
});
```

## 相关资源

- [View Transitions API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API)
- [Chrome Developers - View Transitions](https://developer.chrome.com/docs/web-platform/view-transitions/)
- [Can I Use - View Transitions](https://caniuse.com/view-transitions)

## 总结

✅ **已实现的功能：**
1. 文件大小限制修改为 50MB
2. 使用 View Transitions API 实现页面过渡
3. 照片从瀑布流放大到详情页的动画
4. 从详情页缩小回瀑布流的动画
5. 自动 fallback 到普通导航

✅ **浏览器支持：**
- Chrome/Edge 111+ 有完整的过渡动画
- 其他浏览器降级到普通导航

✅ **用户体验：**
- 流畅的页面过渡
- 符合需求的放大/缩小效果
- 不影响功能的正常使用
