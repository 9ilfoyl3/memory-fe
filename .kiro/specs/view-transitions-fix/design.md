# 设计文档

## 概述

本设计文档详细说明如何修复 View Transitions API 的实现，使照片能够从瀑布流位置平滑放大到详情页，并在返回时缩小回原位置。当前实现的问题在于：

1. CSS 选择器使用了固定的 `photo-card` 名称，但实际的 transition name 是动态的 `photo-${id}`
2. `view-transition-name` 通过内联样式设置，可能不被浏览器正确识别
3. Next.js 的客户端路由可能导致 DOM 更新时机不对

## 问题分析

### 当前实现的问题

**问题 1: CSS 选择器不匹配**

```css
/* 当前的 CSS - 错误 */
::view-transition-old(photo-card),
::view-transition-new(photo-card) {
  animation-duration: 0.4s;
}
```

实际的 transition name 是 `photo-123`, `photo-456` 等，所以这个选择器永远不会匹配。

**问题 2: 内联样式设置方式**

```typescript
// 当前的实现 - 可能不工作
<motion.div
  style={{ viewTransitionName: `photo-${photo.id}` }}
>
```

`viewTransitionName` 不是标准的 React style 属性，需要使用 CSS 类或 CSS 变量。

**问题 3: Next.js 路由时机**

```typescript
// 当前的实现
document.startViewTransition(() => {
  router.push(`/photos/${photo.id}`);
});
```

`router.push` 是异步的，可能导致 View Transition 在 DOM 更新前就结束。

## 解决方案设计

### 方案 1: 使用 CSS 变量（推荐）

这是最可靠的方案，通过 CSS 变量动态设置 `view-transition-name`。


**实现步骤:**

1. 在组件中设置 CSS 变量
2. 在 CSS 中使用变量定义 view-transition-name
3. 配置通用的 CSS 过渡规则

**PhotoCard 组件:**

```typescript
<div
  ref={cardRef}
  className="photo-card"
  style={{
    '--view-transition-name': `photo-${photo.id}`,
  } as React.CSSProperties}
  onClick={handleClick}
>
  <Image src={photo.thumbnailUrl} alt={photo.title} />
</div>
```

**PhotoViewer 组件:**

```typescript
<div
  className="photo-viewer"
  style={{
    '--view-transition-name': `photo-${photo.id}`,
  } as React.CSSProperties}
>
  <Image src={photo.largeUrl} alt={photo.title} />
</div>
```

**CSS 配置 (globals.css):**

```css
/* 使用 CSS 变量设置 view-transition-name */
.photo-card,
.photo-viewer {
  view-transition-name: var(--view-transition-name);
}

/* 配置所有照片过渡的动画参数 */
::view-transition-old(*),
::view-transition-new(*) {
  animation-duration: 0.4s;
  animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

/* 保持图片的宽高比 */
::view-transition-old(*),
::view-transition-new(*) {
  overflow: clip;
  object-fit: cover;
}
```

### 方案 2: 使用 @starting-style（备选）

这是 CSS 的新特性，可以更精细地控制过渡效果。


## Next.js 路由集成

### 问题：异步路由导航

Next.js 的 `router.push()` 是异步的，直接在 `startViewTransition` 回调中调用可能导致时机问题。

### 解决方案：使用 flushSync

使用 React 的 `flushSync` 强制同步更新 DOM，确保 View Transition 能正确捕获快照。

```typescript
import { flushSync } from 'react-dom';

const handlePhotoClick = (photo: Photo) => {
  if ('startViewTransition' in document) {
    (document as any).startViewTransition(() => {
      flushSync(() => {
        router.push(`/photos/${photo.id}`);
      });
    });
  } else {
    router.push(`/photos/${photo.id}`);
  }
};
```

### 替代方案：使用状态管理

如果 `flushSync` 不工作，可以使用状态管理来控制显示的内容，而不是依赖路由。

```typescript
const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

const handlePhotoClick = (photo: Photo) => {
  if ('startViewTransition' in document) {
    (document as any).startViewTransition(() => {
      setSelectedPhoto(photo);
    });
  } else {
    setSelectedPhoto(photo);
  }
};

// 渲染逻辑
{selectedPhoto ? (
  <PhotoViewer photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />
) : (
  <WaterfallGrid photos={photos} onPhotoClick={handlePhotoClick} />
)}
```

## CSS 架构

### 全局 CSS 配置

在 `frontend/app/globals.css` 中添加以下配置：

```css
/* 启用 View Transitions */
@view-transition {
  navigation: auto;
}

/* 使用 CSS 变量设置 view-transition-name */
.photo-card,
.photo-viewer {
  view-transition-name: var(--view-transition-name);
}

/* 配置所有过渡的动画参数 */
::view-transition-old(*),
::view-transition-new(*) {
  animation-duration: 0.4s;
  animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  mix-blend-mode: normal;
}

/* 保持图片的宽高比和裁剪 */
::view-transition-old(*),
::view-transition-new(*) {
  overflow: clip;
  object-fit: cover;
}

/* 根元素的淡入淡出 */
::view-transition-old(root) {
  animation: 0.4s cubic-bezier(0.4, 0, 0.2, 1) both fade-out;
}

::view-transition-new(root) {
  animation: 0.4s cubic-bezier(0.4, 0, 0.2, 1) both fade-in;
}

@keyframes fade-out {
  to { opacity: 0; }
}

@keyframes fade-in {
  from { opacity: 0; }
}
```


## 组件修改详情

### PhotoCard 组件修改

**文件:** `frontend/components/gallery/PhotoCard.tsx`

**修改内容:**

1. 移除 Framer Motion 的 `layoutId`（与 View Transitions 冲突）
2. 添加 CSS 变量设置 `view-transition-name`
3. 添加 `photo-card` 类名

```typescript
export const PhotoCard: React.FC<PhotoCardProps> = ({ photo, onClick }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleClick = () => {
    if (cardRef.current) {
      onClick(cardRef.current);
    }
  };

  return (
    <div
      ref={cardRef}
      data-testid="photo-card"
      className="photo-card group relative overflow-hidden rounded-lg cursor-pointer"
      style={{
        '--view-transition-name': `photo-${photo.id}`,
        aspectRatio: photo.width / photo.height,
      } as React.CSSProperties}
      onClick={handleClick}
    >
      <Image
        src={photo.thumbnailUrl}
        alt={photo.title}
        fill
        className="object-cover"
      />
      {/* ... 其他内容 ... */}
    </div>
  );
};
```

### PhotoViewer 组件修改

**文件:** `frontend/components/detail/PhotoViewer.tsx`

**修改内容:**

1. 移除 Framer Motion 的 `layoutId`
2. 添加 CSS 变量设置 `view-transition-name`
3. 添加 `photo-viewer` 类名

```typescript
export const PhotoViewer: React.FC<PhotoViewerProps> = ({ photo, onClose }) => {
  return (
    <div className="absolute inset-0 bg-black">
      {/* 导航按钮等 */}
      
      <div className="w-full h-full flex items-center justify-center p-4">
        <div
          className="photo-viewer relative w-full h-full flex items-center justify-center"
          style={{
            '--view-transition-name': `photo-${photo.id}`,
          } as React.CSSProperties}
        >
          <Image
            src={photo.largeUrl || photo.originalUrl}
            alt={photo.title}
            width={photo.width}
            height={photo.height}
            className="max-w-full max-h-full object-contain"
            priority
          />
        </div>
      </div>
    </div>
  );
};
```

### 页面导航修改

**文件:** `frontend/app/page.tsx`

**修改内容:**

使用 `flushSync` 确保 DOM 同步更新

```typescript
import { flushSync } from 'react-dom';

const handlePhotoClick = useCallback((photo: Photo, element: HTMLElement) => {
  const rect = element.getBoundingClientRect();
  
  setTransitionSource({
    x: rect.left,
    y: rect.top,
    width: rect.width,
    height: rect.height,
  });
  
  if ('startViewTransition' in document) {
    (document as any).startViewTransition(() => {
      flushSync(() => {
        router.push(`/photos/${photo.id}`);
      });
    });
  } else {
    router.push(`/photos/${photo.id}`);
  }
}, [router, setTransitionSource]);
```

**文件:** `frontend/app/photos/[id]/page.tsx`

**修改内容:**

返回时也使用 View Transition

```typescript
import { flushSync } from 'react-dom';

const handleClose = () => {
  if ('startViewTransition' in document) {
    (document as any).startViewTransition(() => {
      flushSync(() => {
        router.push('/');
      });
    });
  } else {
    router.push('/');
  }
};
```


## 浏览器兼容性处理

### 特性检测

创建一个工具函数检测 View Transitions 支持：

**文件:** `frontend/lib/utils/view-transitions.ts`

```typescript
/**
 * 检测浏览器是否支持 View Transitions API
 */
export function isViewTransitionSupported(): boolean {
  return typeof document !== 'undefined' && 'startViewTransition' in document;
}

/**
 * 执行带 View Transition 的导航
 * 如果不支持，则降级到普通导航
 */
export function navigateWithTransition(
  callback: () => void,
  fallback?: () => void
): void {
  if (isViewTransitionSupported()) {
    (document as any).startViewTransition(callback);
  } else {
    if (fallback) {
      fallback();
    } else {
      callback();
    }
  }
}
```

### Fallback 策略

对于不支持 View Transitions 的浏览器：

1. 使用普通的路由导航
2. 保留 Framer Motion 的基本淡入淡出动画
3. 不影响功能的正常使用

```typescript
// 在页面组件中使用
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  exit={{ opacity: 0 }}
  transition={{ duration: 0.3 }}
>
  {/* 页面内容 */}
</motion.div>
```

## 性能优化

### GPU 加速

确保过渡动画使用 GPU 加速：

```css
.photo-card,
.photo-viewer {
  will-change: transform;
  transform: translateZ(0);
}
```

### 限制过渡范围

只对照片图片本身应用 View Transition，其他元素使用普通动画：

```css
/* 只有照片参与 View Transition */
.photo-card,
.photo-viewer {
  view-transition-name: var(--view-transition-name);
}

/* 其他元素不参与 */
.photo-card-overlay,
.photo-viewer-controls {
  view-transition-name: none;
}
```

### 避免重排

在过渡期间避免触发重排：

```typescript
// 在过渡开始前禁用某些动画
const handlePhotoClick = (photo: Photo) => {
  document.body.classList.add('transitioning');
  
  if ('startViewTransition' in document) {
    const transition = (document as any).startViewTransition(() => {
      flushSync(() => {
        router.push(`/photos/${photo.id}`);
      });
    });
    
    transition.finished.finally(() => {
      document.body.classList.remove('transitioning');
    });
  }
};
```

```css
/* 过渡期间禁用某些效果 */
body.transitioning * {
  transition: none !important;
  animation: none !important;
}

body.transitioning .photo-card,
body.transitioning .photo-viewer {
  /* 允许 View Transition */
  transition: unset !important;
  animation: unset !important;
}
```


## 测试策略

### 手动测试

**测试步骤:**

1. **基本过渡测试**
   - 在 Chrome 111+ 中打开应用
   - 点击瀑布流中的任意照片
   - 验证照片从原位置平滑放大到全屏
   - 点击关闭按钮
   - 验证照片缩小回原位置

2. **多照片测试**
   - 点击不同位置的照片（左上、右下、中间等）
   - 验证每张照片都能正确过渡
   - 验证过渡动画的起点和终点正确

3. **浏览器兼容性测试**
   - 在 Firefox 中测试（应该降级到普通导航）
   - 在 Safari 中测试（应该降级到普通导航）
   - 验证功能在所有浏览器中正常工作

4. **性能测试**
   - 使用 Chrome DevTools Performance 面板
   - 录制过渡动画
   - 验证帧率达到 60fps
   - 检查是否有不必要的重排和重绘

### 自动化测试

**E2E 测试 (Playwright):**

```typescript
// tests/e2e/view-transitions.spec.ts
import { test, expect } from '@playwright/test';

test.describe('View Transitions', () => {
  test('should animate photo from grid to detail page', async ({ page }) => {
    await page.goto('/');
    
    // 等待照片加载
    await page.waitForSelector('.photo-card');
    
    // 获取第一张照片的位置
    const photoCard = page.locator('.photo-card').first();
    const initialBox = await photoCard.boundingBox();
    
    // 点击照片
    await photoCard.click();
    
    // 等待导航完成
    await page.waitForURL(/\/photos\/\d+/);
    
    // 验证详情页已加载
    await expect(page.locator('.photo-viewer')).toBeVisible();
    
    // 验证 view-transition-name 设置正确
    const viewerStyle = await page.locator('.photo-viewer').getAttribute('style');
    expect(viewerStyle).toContain('--view-transition-name');
  });
  
  test('should animate back to grid on close', async ({ page }) => {
    // 直接访问详情页
    await page.goto('/photos/1');
    
    // 点击关闭按钮
    await page.click('[data-testid="close-button"]');
    
    // 等待返回首页
    await page.waitForURL('/');
    
    // 验证瀑布流已加载
    await expect(page.locator('.photo-card').first()).toBeVisible();
  });
});
```

## 调试技巧

### 查看 View Transition 状态

在浏览器控制台中：

```javascript
// 检查是否支持
console.log('View Transitions supported:', 'startViewTransition' in document);

// 监听过渡事件
document.addEventListener('click', () => {
  if ('startViewTransition' in document) {
    const transition = document.startViewTransition(() => {
      console.log('Transition started');
    });
    
    transition.ready.then(() => {
      console.log('Transition ready');
    });
    
    transition.finished.then(() => {
      console.log('Transition finished');
    });
  }
});
```

### Chrome DevTools

1. 打开 DevTools
2. 进入 Performance 面板
3. 勾选 "Screenshots"
4. 录制过渡动画
5. 查看帧率和性能指标

### CSS 调试

临时添加边框查看过渡元素：

```css
::view-transition-old(*),
::view-transition-new(*) {
  border: 2px solid red !important;
}
```

## 已知限制

1. **浏览器支持**: 仅 Chrome/Edge 111+ 支持
2. **Next.js 限制**: App Router 的某些特性可能影响过渡效果
3. **性能**: 大图片可能导致过渡卡顿
4. **复杂布局**: 瀑布流的动态布局可能影响过渡准确性

## 未来改进

1. **自定义过渡曲线**: 为不同类型的过渡使用不同的缓动函数
2. **过渡方向检测**: 根据滚动方向调整过渡效果
3. **预加载优化**: 在过渡前预加载目标页面的图片
4. **错误恢复**: 处理过渡失败的情况
5. **A/B 测试**: 测试不同过渡参数的用户体验

## 总结

本设计通过以下关键改进修复 View Transitions 实现：

1. **使用 CSS 变量**: 动态设置 `view-transition-name`
2. **使用 flushSync**: 确保 DOM 同步更新
3. **正确的 CSS 选择器**: 使用通配符匹配所有照片
4. **移除冲突**: 移除 Framer Motion 的 `layoutId`
5. **性能优化**: GPU 加速和限制过渡范围

这些改进将使照片能够从瀑布流位置平滑放大到详情页，并在返回时缩小回原位置，提供流畅的视觉体验。
