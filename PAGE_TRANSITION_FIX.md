# 页面过渡动画问题分析

## 当前状态

### ✅ 已正确实现的部分

1. **CSS 配置**：
   - `@view-transition { navigation: auto; }` 已配置
   - `.photo-card` 和 `.photo-viewer` 有 `view-transition-name` CSS 规则
   - 动画参数已配置（duration, timing-function 等）

2. **组件实现**：
   - `PhotoCard` 设置了 `--view-transition-name: photo-${photo.id}`
   - `PhotoViewer` 设置了 `--view-transition-name: photo-${photo.id}`
   - 使用了 `navigateWithTransition()` 函数

3. **导航处理**：
   - 图库 → 详情：使用 `navigateWithTransition` + `flushSync`
   - 详情 → 图库：使用 `navigateWithTransition` + `flushSync`

### ❌ 问题所在

**View Transitions API 在 Next.js 客户端路由中的限制**：

1. **时序问题**：
   - `document.startViewTransition()` 需要在回调中同步更新 DOM
   - Next.js 的 `router.push()` 是异步的，会触发新页面的渲染
   - 当新页面开始渲染时，旧页面的 DOM 已经被卸载
   - View Transitions API 无法捕获到新旧页面的快照

2. **DOM 不匹配**：
   - 旧页面：`<div class="photo-card" style="--view-transition-name: photo-123">`
   - 新页面：`<div class="photo-viewer" style="--view-transition-name: photo-123">`
   - 虽然 `view-transition-name` 相同，但由于路由切换，DOM 树完全不同
   - View Transitions API 无法建立元素之间的对应关系

## 解决方案

### 方案 1：使用 Next.js 的实验性 View Transitions 支持（推荐）

Next.js 15+ 提供了实验性的 View Transitions 支持。

**步骤**：

1. 在 `next.config.js` 中启用：
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    viewTransition: true,
  },
  // ... 其他配置
}

module.exports = nextConfig
```

2. 使用 React 的 `<ViewTransition>` 组件（需要 React Canary）

**限制**：
- 需要 Next.js 15+
- 需要 React Canary 版本
- 功能仍在实验阶段

### 方案 2：使用 Framer Motion 的 layoutId（当前方案）

这是当前代码中已经使用的方案，但可能没有完全配置好。

**优点**：
- 跨浏览器兼容
- 不依赖 View Transitions API
- 可以精确控制动画

**当前问题**：
- PhotoCard 使用了 Framer Motion 的 `motion.div`
- 但是没有使用 `layoutId` 属性来建立共享元素关系

**修复方法**：

在 `PhotoCard.tsx` 中：
```tsx
<motion.div
  layoutId={`photo-${photo.id}`}  // 添加这个
  // ... 其他属性
>
```

在 `PhotoViewer.tsx` 中：
```tsx
<motion.div
  layoutId={`photo-${photo.id}`}  // 添加这个
  // ... 其他属性
>
```

但是这个方案有个问题：**Framer Motion 的 layoutId 只在同一个 React 树中工作**，跨页面路由不会生效。

### 方案 3：手动实现 View Transitions（复杂但可控）

使用 FLIP 技术手动实现过渡动画。

**步骤**：

1. 在点击照片时，记录照片卡片的位置和尺寸
2. 导航到详情页
3. 在详情页加载时，将照片查看器定位到记录的位置
4. 使用 CSS 动画过渡到最终位置

**优点**：
- 完全控制动画
- 跨浏览器兼容
- 不依赖实验性 API

**缺点**：
- 实现复杂
- 需要大量自定义代码

### 方案 4：简化为淡入淡出（最简单）

如果共享元素过渡太复杂，可以简化为页面级别的淡入淡出。

**实现**：

在 `layout.tsx` 或页面组件中使用 Framer Motion 的 `AnimatePresence`：

```tsx
<AnimatePresence mode="wait">
  <motion.div
    key={pathname}
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
</AnimatePresence>
```

## 推荐方案

考虑到当前的技术栈和浏览器兼容性，我推荐：

1. **短期**：使用方案 4（淡入淡出），简单可靠
2. **中期**：等待 Next.js 15 稳定后，使用方案 1
3. **长期**：当 View Transitions API 广泛支持后，使用原生 API

## 当前代码的问题

虽然代码中使用了 `navigateWithTransition` 和 `view-transition-name`，但是：

1. **View Transitions API 在 Next.js 路由中不会自动工作**
2. **需要额外的配置或使用 Next.js 15 的实验性功能**
3. **Framer Motion 的 layoutId 在跨页面路由时不生效**

## 测试方法

要验证 View Transitions 是否工作：

1. 打开 Chrome DevTools
2. 在 Performance 面板中录制
3. 点击照片卡片导航到详情页
4. 查看是否有 "View Transition" 事件
5. 如果没有，说明 View Transitions API 没有被触发

## 参考资料

- [View Transitions API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API)
- [Next.js View Transitions](https://nextjs.org/docs/app/api-reference/config/next-config-js/viewTransition)
- [Framer Motion Layout Animations](https://www.framer.com/motion/layout-animations/)
