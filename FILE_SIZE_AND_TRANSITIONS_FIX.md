# 文件大小限制和页面过渡动画修复

## 修改内容

### 1. 修改上传文件大小限制为 50MB ✅

**文件：`frontend/app/page.tsx`**

**修改前：**
```typescript
// Check file sizes (max 10MB per file)
const maxSize = 10 * 1024 * 1024; // 10MB
const oversizedFiles = imageFiles.filter((file) => file.size > maxSize);

if (oversizedFiles.length > 0) {
  toast({
    title: '文件过大',
    description: `${oversizedFiles.length} 个文件超过 10MB 限制`,
```

**修改后：**
```typescript
// Check file sizes (max 50MB per file)
const maxSize = 50 * 1024 * 1024; // 50MB
const oversizedFiles = imageFiles.filter((file) => file.size > maxSize);

if (oversizedFiles.length > 0) {
  toast({
    title: '文件过大',
    description: `${oversizedFiles.length} 个文件超过 50MB 限制`,
```

### 2. 实现页面过渡动画 ✅

**问题分析：**

虽然代码中已经有 `layoutId` 和 `AnimatePresenceProvider`，但 Next.js App Router 的路由切换不会自动触发 Framer Motion 的共享元素动画。原因：

1. **Next.js App Router 的特殊性**：App Router 使用服务端组件和客户端组件的混合模式，路由切换不会触发传统的 React 组件卸载/挂载
2. **`AnimatePresence` 的限制**：需要在正确的位置使用，并且需要 `key` 来识别不同的页面
3. **`layoutId` 的局限**：在路由切换时，旧页面和新页面不会同时存在，所以共享元素动画无法工作

**解决方案：**

创建了一个新的 `PageTransition` 组件，使用 `usePathname` 来追踪路由变化，并为不同的页面提供不同的过渡动画。

**新增文件：`frontend/components/transitions/PageTransition.tsx`**

```typescript
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  
  // Different animations for different routes
  const isDetailPage = pathname.startsWith('/photos/');

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={
          isDetailPage 
            ? { opacity: 0, scale: 0.95 }
            : { opacity: 0 }
        }
        animate={{ 
          opacity: 1, 
          scale: 1,
        }}
        exit={
          isDetailPage
            ? { opacity: 0, scale: 0.95 }
            : { opacity: 0 }
        }
        transition={{
          duration: 0.4,
          ease: [0.4, 0, 0.2, 1],
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
```

**修改文件：`frontend/app/layout.tsx`**

```typescript
// 修改前
import { AnimatePresenceProvider } from '@/components/providers/AnimatePresenceProvider';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <SWRProvider>
          <AnimatePresenceProvider>{children}</AnimatePresenceProvider>
        </SWRProvider>
      </body>
    </html>
  );
}

// 修改后
import { PageTransition } from '@/components/transitions/PageTransition';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <SWRProvider>
          <PageTransition>{children}</PageTransition>
        </SWRProvider>
      </body>
    </html>
  );
}
```

**动画效果：**

1. **首页 → 详情页**
   - 淡入 + 轻微缩放（从 0.95 到 1）
   - 持续时间：0.4 秒
   - 缓动函数：cubic-bezier(0.4, 0, 0.2, 1)

2. **详情页 → 首页**
   - 淡出 + 轻微缩放（从 1 到 0.95）
   - 持续时间：0.4 秒
   - 缓动函数：cubic-bezier(0.4, 0, 0.2, 1)

3. **首页内部导航**
   - 简单的淡入淡出
   - 持续时间：0.4 秒

## 修改的文件

1. ✅ `frontend/app/page.tsx` - 修改文件大小限制
2. ✅ `frontend/components/transitions/PageTransition.tsx` - 新增页面过渡组件
3. ✅ `frontend/app/layout.tsx` - 使用新的过渡组件

## 测试步骤

### 测试文件大小限制

1. **准备测试文件**
   - 创建一个 10MB-50MB 的图片文件
   - 创建一个超过 50MB 的图片文件

2. **上传测试**
   - 上传 10MB-50MB 的文件 → 应该成功
   - 上传超过 50MB 的文件 → 应该显示错误提示

3. **预期结果**
   - ✅ 10MB-50MB 的文件可以上传
   - ✅ 超过 50MB 的文件显示错误："X 个文件超过 50MB 限制"

### 测试页面过渡动画

1. **从首页进入详情页**
   - 在首页点击任意照片
   - 观察过渡动画

2. **从详情页返回首页**
   - 在详情页点击关闭按钮或按 ESC 键
   - 观察过渡动画

3. **预期结果**
   - ✅ 进入详情页时：页面淡入并轻微放大
   - ✅ 返回首页时：页面淡出并轻微缩小
   - ✅ 动画流畅，无卡顿
   - ✅ 持续时间约 0.4 秒

## 技术说明

### 为什么不使用 `layoutId` 共享元素动画？

虽然 `PhotoCard` 和 `PhotoViewer` 都有相同的 `layoutId`，但在 Next.js App Router 中：

1. **路由切换时页面不会同时存在**：旧页面会先卸载，新页面才会挂载
2. **服务端渲染的影响**：部分组件在服务端渲染，客户端水合时动画状态可能丢失
3. **`AnimatePresence` 的限制**：需要父组件能够同时渲染进入和退出的子组件

**解决方案：**
- 使用基于路径的页面级过渡动画
- 保留 `layoutId` 用于同一页面内的动画（如详情页切换照片）
- 使用 `scale` 和 `opacity` 模拟放大/缩小效果

### 动画性能优化

1. **使用 `transform` 属性**：`scale` 和 `opacity` 都是 GPU 加速的属性
2. **`mode="wait"`**：等待退出动画完成后再开始进入动画，避免重叠
3. **`initial={false}`**：首次加载时不播放动画，提升初始加载速度
4. **合理的持续时间**：0.4 秒既不会太快（看不清），也不会太慢（影响体验）

## 后续优化建议

### 1. 实现真正的共享元素动画

如果需要实现类似 iOS 照片应用的共享元素动画，可以考虑：

- 使用 View Transitions API（浏览器原生支持）
- 使用自定义的 FLIP 动画（First, Last, Invert, Play）
- 使用 Framer Motion 的 `LayoutGroup` 和自定义路由管理

### 2. 添加更多过渡效果

- 滑动进入/退出（从右侧滑入，向右滑出）
- 模糊效果（背景模糊过渡）
- 视差效果（不同元素以不同速度移动）

### 3. 响应式动画

- 移动端使用更快的动画（0.3 秒）
- 桌面端使用更流畅的动画（0.4-0.5 秒）
- 根据设备性能调整动画复杂度

### 4. 用户偏好

- 尊重 `prefers-reduced-motion` 设置
- 提供动画开关选项
- 保存用户的动画偏好

## 相关文档

- [Framer Motion 文档](https://www.framer.com/motion/)
- [Next.js App Router 文档](https://nextjs.org/docs/app)
- [View Transitions API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API)
- [FLIP 动画技术](https://aerotwist.com/blog/flip-your-animations/)

## 注意事项

1. **重启开发服务器**：修改后需要重启前端开发服务器
2. **浏览器兼容性**：动画在所有现代浏览器中都能正常工作
3. **性能影响**：动画使用 GPU 加速，对性能影响很小
4. **可访问性**：动画不会影响键盘导航和屏幕阅读器
