# 设计文档

## 概述

本设计文档详细描述如何将现有的 Next.js 前端应用迁移到纯 React + React Router + Vite 技术栈。迁移的核心目标是解决 Next.js 在动画实现上的限制，提供更流畅的页面过渡和共享元素动画，同时保持所有现有功能不变。

## 技术栈对比

### 迁移前（Next.js）
- **框架**: Next.js 14 (App Router)
- **路由**: Next.js 内置路由
- **构建工具**: Next.js (基于 Webpack)
- **动画限制**: 
  - App Router 的服务端组件限制
  - 页面过渡需要额外配置
  - 共享元素动画实现复杂

### 迁移后（React）
- **框架**: React 18+
- **路由**: React Router v6
- **构建工具**: Vite
- **动画优势**:
  - 完全的客户端控制
  - Framer Motion 无缝集成
  - 灵活的共享元素过渡

### 保持不变的技术
- TypeScript
- Zustand (状态管理)
- shadcn/ui + Tailwind CSS
- Axios + SWR (数据获取)
- Framer Motion (动画库)
- Jest + React Testing Library
- Playwright (E2E 测试)

## 系统架构

```mermaid
graph TB
    subgraph "React App (Vite)"
        A[App.tsx - Router Setup]
        B[Gallery Page]
        C[Photo Detail Page]
        D[Shared Components]
        E[Animation System]
    end
    
    subgraph "State Management"
        F[Photo Store - Zustand]
        G[Upload Store - Zustand]
    end
    
    subgraph "Data Layer"
        H[API Client - Axios]
        I[SWR Cache]
    end
    
    subgraph "Backend"
        J[NestJS API]
    end
    
    A --> B
    A --> C
    B --> D
    C --> D
    B --> E
    C --> E
    B --> F
    C --> F
    B --> G
    D --> H
    H --> I
    H --> J
```

## 项目结构设计

### 新的目录结构

```
react-frontend/
├── public/
│   ├── placeholder.svg
│   └── favicon.ico
├── src/
│   ├── main.tsx                    # 应用入口
│   ├── App.tsx                     # 根组件，路由配置
│   ├── vite-env.d.ts              # Vite 类型定义
│   │
│   ├── pages/                      # 页面组件
│   │   ├── GalleryPage.tsx        # 图库首页
│   │   ├── PhotoDetailPage.tsx    # 图片详情页
│   │   └── NotFoundPage.tsx       # 404 页面
│   │
│   ├── components/                 # 组件目录
│   │   ├── ui/                    # shadcn/ui 组件
│   │   │   ├── button.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ...
│   │   │
│   │   ├── gallery/               # 图库相关组件
│   │   │   ├── WaterfallGrid.tsx
│   │   │   ├── PhotoCard.tsx
│   │   │   └── GalleryInfo.tsx
│   │   │
│   │   ├── detail/                # 详情页组件
│   │   │   ├── PhotoViewer.tsx
│   │   │   ├── ExifPanel.tsx
│   │   │   ├── ThumbnailStrip.tsx
│   │   │   └── LivePhotoPlayer.tsx
│   │   │
│   │   ├── shared/                # 共享组件
│   │   │   ├── Spinner.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   ├── ImageLoadProgress.tsx
│   │   │   └── UploadProgressToast.tsx
│   │   │
│   │   └── providers/             # Context Providers
│   │       ├── SWRProvider.tsx
│   │       └── AnimationProvider.tsx
│   │
│   ├── lib/                       # 工具库
│   │   ├── api/
│   │   │   └── photos.ts          # API 客户端
│   │   │
│   │   ├── hooks/                 # 自定义 Hooks
│   │   │   ├── useInfiniteScroll.ts
│   │   │   ├── usePhotoTransition.ts
│   │   │   ├── usePhotos.ts
│   │   │   └── usePhotoUpload.ts
│   │   │
│   │   ├── store/                 # Zustand Stores
│   │   │   ├── photoStore.ts
│   │   │   └── uploadStore.ts
│   │   │
│   │   └── utils/                 # 工具函数
│   │       ├── image.ts
│   │       ├── error-handler.ts
│   │       └── cn.ts
│   │
│   ├── types/                     # TypeScript 类型
│   │   ├── photo.ts
│   │   └── css.d.ts
│   │
│   └── styles/                    # 样式文件
│       └── globals.css            # 全局样式
│
├── index.html                     # HTML 入口
├── vite.config.ts                 # Vite 配置
├── tsconfig.json                  # TypeScript 配置
├── tailwind.config.ts             # Tailwind 配置
├── postcss.config.js              # PostCSS 配置
├── .eslintrc.cjs                  # ESLint 配置
└── package.json                   # 依赖配置
```


## 核心组件设计

### 1. App.tsx - 应用根组件

**职责**: 配置路由、提供全局 Providers、设置动画容器

**实现要点**:
```typescript
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { SWRProvider } from '@/components/providers/SWRProvider';
import { Toaster } from '@/components/ui/toaster';
import GalleryPage from '@/pages/GalleryPage';
import PhotoDetailPage from '@/pages/PhotoDetailPage';
import NotFoundPage from '@/pages/NotFoundPage';

function App() {
  return (
    <BrowserRouter>
      <SWRProvider>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<GalleryPage />} />
            <Route path="/photos/:id" element={<PhotoDetailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AnimatePresence>
        <Toaster />
      </SWRProvider>
    </BrowserRouter>
  );
}
```

**关键特性**:
- `AnimatePresence mode="wait"`: 等待退出动画完成后再进入
- 全局 SWR 配置
- Toast 通知系统
- 路由配置

### 2. GalleryPage - 图库首页

**职责**: 展示瀑布流图库，处理无限滚动和图片上传

**组件结构**:
```typescript
export default function GalleryPage() {
  const navigate = useNavigate();
  const { photos, fetchPhotos, handleLoadMore } = usePhotos();
  const { addUploads } = useUploadStore();
  
  const handlePhotoClick = (photo: Photo, element: HTMLElement) => {
    // 保存过渡源位置
    const rect = element.getBoundingClientRect();
    setTransitionSource({ x: rect.left, y: rect.top, ... });
    
    // 导航到详情页
    navigate(`/photos/${photo.id}`);
  };
  
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <WaterfallGrid
        photos={photos}
        onPhotoClick={handlePhotoClick}
        onLoadMore={handleLoadMore}
        onFilesSelected={addUploads}
      />
      <UploadProgressToast />
    </motion.main>
  );
}
```

**关键特性**:
- 使用 `useNavigate` 进行编程式导航
- 页面级别的淡入淡出动画
- 保存过渡源位置到 store
- 集成上传功能

### 3. PhotoDetailPage - 图片详情页

**职责**: 展示图片详情、EXIF 信息、缩略图条

**组件结构**:
```typescript
export default function PhotoDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { photo, adjacentPhotos } = usePhotoDetail(id);
  
  const handleClose = () => {
    navigate('/');
  };
  
  const handleNavigate = (direction: 'prev' | 'next') => {
    const targetId = direction === 'prev' 
      ? adjacentPhotos.prev?.id 
      : adjacentPhotos.next?.id;
    if (targetId) {
      navigate(`/photos/${targetId}`);
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black"
    >
      <div className="flex h-full">
        {/* 左侧：图片查看器 */}
        <div className="flex-1">
          <PhotoViewer
            photo={photo}
            onClose={handleClose}
            onNavigate={handleNavigate}
          />
          <ThumbnailStrip
            photos={adjacentPhotos.all}
            currentId={id}
            onSelect={(id) => navigate(`/photos/${id}`)}
          />
        </div>
        
        {/* 右侧：EXIF 面板 */}
        <ExifPanel photo={photo} />
      </div>
    </motion.div>
  );
}
```

**关键特性**:
- 使用 `useParams` 获取路由参数
- 键盘导航支持
- 响应式布局（移动端 EXIF 在底部）
- 缩略图条导航


### 4. PhotoCard - 图片卡片（增强动画）

**职责**: 展示单张图片缩略图，提供 hover 和点击动画

**增强的动画实现**:
```typescript
export const PhotoCard: React.FC<PhotoCardProps> = ({ photo, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <motion.div
      layoutId={`photo-${photo.id}`}
      className="relative overflow-hidden rounded-lg cursor-pointer"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => onClick(e.currentTarget)}
    >
      <motion.img
        src={photo.thumbnailUrl}
        alt={photo.title}
        className="w-full h-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      />
      
      {/* Hover 遮罩层 */}
      <motion.div
        className="absolute inset-0 bg-black/40 flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ 
            scale: isHovered ? 1 : 0.8, 
            opacity: isHovered ? 1 : 0 
          }}
          transition={{ duration: 0.2 }}
        >
          <h3 className="text-white text-lg font-semibold">
            {photo.title}
          </h3>
        </motion.div>
      </motion.div>
      
      {/* 实况图片标识 */}
      {photo.isLivePhoto && (
        <motion.div
          className="absolute top-2 right-2"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
        >
          <LivePhotoIcon />
        </motion.div>
      )}
    </motion.div>
  );
};
```

**动画特性**:
- `layoutId`: 共享元素动画标识
- `whileHover`: Hover 时轻微放大
- `whileTap`: 点击时轻微缩小
- 遮罩层淡入淡出
- 标题缩放动画
- 实况图标弹出动画

### 5. WaterfallGrid - 瀑布流网格（保持现有实现）

**职责**: 响应式瀑布流布局，无限滚动

**实现方案**: 继续使用 CSS columns 实现真正的瀑布流

```typescript
export const WaterfallGrid: React.FC<WaterfallGridProps> = ({
  photos,
  onPhotoClick,
  onLoadMore,
  hasMore,
  loading,
}) => {
  useInfiniteScroll({ onLoadMore, hasMore, loading });
  
  return (
    <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-3 xl:columns-4 gap-4">
      <div className="break-inside-avoid mb-4">
        <GalleryInfo />
      </div>
      
      {photos.map((photo) => (
        <motion.div
          key={photo.id}
          className="break-inside-avoid mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <PhotoCard photo={photo} onClick={onPhotoClick} />
        </motion.div>
      ))}
      
      {loading && <LoadingSkeletons />}
    </div>
  );
};
```

**关键特性**:
- CSS columns 布局
- 卡片进入动画（从下方淡入）
- 响应式列数
- 无限滚动集成


## 共享元素过渡动画设计

### 动画流程

**从图库到详情页**:
1. 用户点击图片卡片
2. 记录卡片的位置和尺寸到 store
3. 导航到详情页
4. Framer Motion 自动播放共享元素过渡
5. 图片从原位置放大到全屏

**从详情页返回图库**:
1. 用户点击关闭或按 ESC
2. 导航回图库
3. Framer Motion 播放反向过渡
4. 图片缩回原位置

### 实现方案

**使用 Framer Motion 的 layoutId**:

```typescript
// 图库页面 - PhotoCard
<motion.div layoutId={`photo-${photo.id}`}>
  <img src={photo.thumbnailUrl} />
</motion.div>

// 详情页面 - PhotoViewer
<motion.div layoutId={`photo-${photo.id}`}>
  <img src={photo.largeUrl} />
</motion.div>
```

**关键配置**:
- `layoutId`: 相同的 ID 标识共享元素
- `AnimatePresence mode="wait"`: 等待退出动画完成
- `transition`: 自定义过渡参数

**过渡参数**:
```typescript
const sharedTransition = {
  duration: 0.5,
  ease: [0.43, 0.13, 0.23, 0.96], // Custom cubic-bezier
  layout: {
    duration: 0.5,
    ease: [0.43, 0.13, 0.23, 0.96],
  },
};
```

### 优化策略

1. **预加载图片**: 在导航前预加载大图
2. **占位符**: 使用模糊占位符避免闪烁
3. **硬件加速**: 使用 `transform` 和 `opacity` 属性
4. **避免重排**: 动画期间避免 DOM 变化

## 路由系统设计

### React Router v6 配置

**路由定义**:
```typescript
<Routes>
  <Route path="/" element={<GalleryPage />} />
  <Route path="/photos/:id" element={<PhotoDetailPage />} />
  <Route path="*" element={<NotFoundPage />} />
</Routes>
```

**导航方法**:
```typescript
// 编程式导航
const navigate = useNavigate();
navigate('/photos/123');
navigate(-1); // 返回

// 链接导航
<Link to="/photos/123">View Photo</Link>
```

### 滚动位置管理

**保持滚动位置**:
```typescript
// 使用 ScrollRestoration 组件
import { ScrollRestoration } from 'react-router-dom';

<BrowserRouter>
  <ScrollRestoration />
  <Routes>...</Routes>
</BrowserRouter>
```

**自定义滚动行为**:
```typescript
// 在 photoStore 中保存滚动位置
interface PhotoStore {
  scrollPosition: number;
  setScrollPosition: (position: number) => void;
}

// 离开页面时保存
useEffect(() => {
  return () => {
    setScrollPosition(window.scrollY);
  };
}, []);

// 返回页面时恢复
useEffect(() => {
  window.scrollTo(0, scrollPosition);
}, []);
```


## Vite 配置设计

### vite.config.ts

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [
    react({
      // 启用 Fast Refresh
      fastRefresh: true,
      // Babel 配置
      babel: {
        plugins: [
          // 支持装饰器等特性
        ],
      },
    }),
  ],
  
  // 路径别名
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  
  // 开发服务器配置
  server: {
    port: 3000,
    host: true,
    // 代理后端 API
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  
  // 构建配置
  build: {
    outDir: 'dist',
    sourcemap: true,
    // 代码分割
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['framer-motion', 'lucide-react'],
          'data-vendor': ['axios', 'swr', 'zustand'],
        },
      },
    },
    // 压缩配置
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // 生产环境移除 console
      },
    },
  },
  
  // 优化配置
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'framer-motion',
      'zustand',
    ],
  },
});
```

### 环境变量配置

**.env.development**:
```env
VITE_API_URL=http://localhost:3001/api
VITE_APP_TITLE=Photo Gallery
```

**.env.production**:
```env
VITE_API_URL=https://api.yourdomain.com/api
VITE_APP_TITLE=Photo Gallery
```

**使用方式**:
```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

## 状态管理设计

### Photo Store（保持不变）

```typescript
interface PhotoStore {
  photos: Photo[];
  currentPage: number;
  hasMore: boolean;
  transitionSource: TransitionSource | null;
  scrollPosition: number; // 新增：保存滚动位置
  
  setPhotos: (photos: Photo[]) => void;
  addPhotos: (photos: Photo[]) => void;
  setCurrentPage: (page: number) => void;
  setHasMore: (hasMore: boolean) => void;
  setTransitionSource: (source: TransitionSource | null) => void;
  setScrollPosition: (position: number) => void; // 新增
  reset: () => void;
}
```

### Upload Store（保持不变）

继续使用现有的 uploadStore 实现，无需修改。

## API 集成设计

### API Client 适配

**修改 API 基础路径配置**:
```typescript
// 从 Next.js 环境变量迁移到 Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
```

**移除 Next.js 特定代码**:
```typescript
// 移除 SSR 检查
storage: buildWebStorage(sessionStorage, 'axios-cache:')

// 移除 process.env.NODE_ENV 检查
if (import.meta.env.DEV) {
  console.log('[API Request]', ...);
}
```

### SWR 配置（保持不变）

继续使用现有的 SWRProvider，无需修改。


## 样式系统设计

### Tailwind CSS 配置

**tailwind.config.ts**（保持不变）:
```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{ts,tsx}', // 更新路径
  ],
  theme: {
    extend: {
      // 保持现有的主题配置
      colors: {
        border: 'hsl(var(--border))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        // ...
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'var(--font-noto-sans-sc)', 'sans-serif'],
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
```

### 全局样式

**src/styles/globals.css**（保持不变）:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    /* ... 其他 CSS 变量 */
  }
  
  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    /* ... 暗色模式变量 */
  }
}

/* 字体配置 */
@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
    font-feature-settings: "rlig" 1, "calt" 1;
  }
}
```

### 暗色模式支持

**实现方案**:
```typescript
// src/lib/hooks/useTheme.ts
export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  
  useEffect(() => {
    const stored = localStorage.getItem('theme');
    if (stored === 'dark') {
      document.documentElement.classList.add('dark');
      setTheme('dark');
    }
  }, []);
  
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark');
  };
  
  return { theme, toggleTheme };
}
```

## 性能优化策略

### 1. 代码分割

**路由级别懒加载**:
```typescript
import { lazy, Suspense } from 'react';

const GalleryPage = lazy(() => import('@/pages/GalleryPage'));
const PhotoDetailPage = lazy(() => import('@/pages/PhotoDetailPage'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/" element={<GalleryPage />} />
        <Route path="/photos/:id" element={<PhotoDetailPage />} />
      </Routes>
    </Suspense>
  );
}
```

### 2. 图片优化

**懒加载实现**:
```typescript
import { useInView } from 'framer-motion';

export const LazyImage: React.FC<ImageProps> = ({ src, alt, ...props }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '200px' });
  
  return (
    <div ref={ref}>
      {isInView && <img src={src} alt={alt} {...props} />}
    </div>
  );
};
```

**预加载策略**:
```typescript
// 预加载相邻图片
useEffect(() => {
  if (adjacentPhotos.prev) {
    const img = new Image();
    img.src = adjacentPhotos.prev.largeUrl;
  }
  if (adjacentPhotos.next) {
    const img = new Image();
    img.src = adjacentPhotos.next.largeUrl;
  }
}, [adjacentPhotos]);
```

### 3. 虚拟滚动（可选）

对于大数据量场景，可以使用 `react-window`:
```typescript
import { FixedSizeList } from 'react-window';

// 仅在图片数量 > 1000 时启用
{photos.length > 1000 ? (
  <VirtualizedWaterfall photos={photos} />
) : (
  <WaterfallGrid photos={photos} />
)}
```

### 4. 缓存策略

**SWR 配置**:
```typescript
<SWRConfig
  value={{
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    dedupingInterval: 5000,
    focusThrottleInterval: 10000,
  }}
>
  {children}
</SWRConfig>
```


## 响应式设计

### 断点系统

使用 Tailwind CSS 的默认断点:
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

### 布局适配

**瀑布流列数**:
```typescript
// 移动端: 1-2 列
// 平板: 2-3 列
// 桌面: 3-4 列
<div className="columns-1 sm:columns-2 md:columns-3 lg:columns-3 xl:columns-4">
```

**详情页布局**:
```typescript
// 桌面: 左右分栏（图片 + EXIF）
// 移动端: 上下布局（图片在上，EXIF 在下）
<div className="flex flex-col lg:flex-row">
  <div className="flex-1">
    <PhotoViewer />
  </div>
  <div className="w-full lg:w-96">
    <ExifPanel />
  </div>
</div>
```

### 触摸手势支持

**滑动切换图片**:
```typescript
import { motion, PanInfo } from 'framer-motion';

const handleDragEnd = (event: any, info: PanInfo) => {
  const threshold = 50;
  if (info.offset.x > threshold) {
    onNavigate('prev');
  } else if (info.offset.x < -threshold) {
    onNavigate('next');
  }
};

<motion.div
  drag="x"
  dragConstraints={{ left: 0, right: 0 }}
  dragElastic={0.2}
  onDragEnd={handleDragEnd}
>
  <PhotoViewer />
</motion.div>
```

## 测试策略

### 单元测试

**组件测试示例**:
```typescript
import { render, screen } from '@testing-library/react';
import { PhotoCard } from '@/components/gallery/PhotoCard';

describe('PhotoCard', () => {
  it('renders photo with correct src', () => {
    const photo = { id: '1', thumbnailUrl: '/test.jpg', title: 'Test' };
    render(<PhotoCard photo={photo} onClick={jest.fn()} />);
    
    const img = screen.getByAlt('Test');
    expect(img).toHaveAttribute('src', '/test.jpg');
  });
  
  it('calls onClick when clicked', () => {
    const onClick = jest.fn();
    const photo = { id: '1', thumbnailUrl: '/test.jpg', title: 'Test' };
    render(<PhotoCard photo={photo} onClick={onClick} />);
    
    screen.getByAlt('Test').click();
    expect(onClick).toHaveBeenCalled();
  });
});
```

### E2E 测试

**Playwright 测试适配**:
```typescript
import { test, expect } from '@playwright/test';

test('navigate from gallery to detail page', async ({ page }) => {
  await page.goto('http://localhost:3000');
  
  // 等待图片加载
  await page.waitForSelector('[data-testid="photo-card"]');
  
  // 点击第一张图片
  await page.click('[data-testid="photo-card"]:first-child');
  
  // 验证导航到详情页
  await expect(page).toHaveURL(/\/photos\/\w+/);
  
  // 验证详情页元素
  await expect(page.locator('[data-testid="photo-viewer"]')).toBeVisible();
});

test('shared element transition animation', async ({ page }) => {
  await page.goto('http://localhost:3000');
  
  const photoCard = page.locator('[data-testid="photo-card"]').first();
  const initialRect = await photoCard.boundingBox();
  
  await photoCard.click();
  
  // 等待动画完成
  await page.waitForTimeout(600);
  
  const photoViewer = page.locator('[data-testid="photo-viewer"]');
  const finalRect = await photoViewer.boundingBox();
  
  // 验证位置变化
  expect(finalRect?.width).toBeGreaterThan(initialRect?.width || 0);
});
```

## 构建和部署

### 开发环境

**启动命令**:
```bash
npm run dev
# 或
yarn dev
```

**特性**:
- 快速启动（< 2 秒）
- 热模块替换（HMR）
- API 代理到后端

### 生产构建

**构建命令**:
```bash
npm run build
npm run preview  # 预览构建结果
```

**输出结构**:
```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   ├── react-vendor-[hash].js
│   ├── ui-vendor-[hash].js
│   └── data-vendor-[hash].js
└── ...
```

### Nginx 配置

**nginx.conf**:
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/photo-gallery/dist;
    index index.html;
    
    # SPA 路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API 代理
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
    
    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

### Docker 部署

**Dockerfile**:
```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```


## 迁移步骤概览

### 阶段 1: 项目初始化
1. 创建新的 Vite + React 项目
2. 配置 TypeScript、Tailwind CSS
3. 设置路径别名和开发服务器

### 阶段 2: 基础设施迁移
1. 迁移类型定义（types/）
2. 迁移工具函数（lib/utils/）
3. 迁移 API 客户端（lib/api/）
4. 迁移状态管理（lib/store/）

### 阶段 3: UI 组件迁移
1. 迁移 shadcn/ui 组件（components/ui/）
2. 迁移共享组件（components/shared/）
3. 适配图片组件（移除 next/image）

### 阶段 4: 业务组件迁移
1. 迁移图库组件（components/gallery/）
2. 迁移详情页组件（components/detail/）
3. 增强动画效果

### 阶段 5: 页面和路由
1. 创建页面组件（pages/）
2. 配置 React Router
3. 实现共享元素过渡

### 阶段 6: 测试和优化
1. 适配单元测试
2. 适配 E2E 测试
3. 性能优化
4. 构建配置优化

## 关键差异对比

### Next.js vs React + Vite

| 特性 | Next.js | React + Vite |
|------|---------|--------------|
| 路由 | 文件系统路由 | React Router 配置 |
| 图片组件 | next/image | 原生 img + 懒加载 |
| 环境变量 | NEXT_PUBLIC_ | VITE_ |
| 导入路径 | @/ (tsconfig) | @/ (vite.config) |
| 构建工具 | Webpack | Vite (Rollup) |
| 开发服务器 | Next.js Dev | Vite Dev |
| 页面组件 | app/page.tsx | pages/Page.tsx |
| 布局 | app/layout.tsx | App.tsx |
| API 路由 | app/api/ | 独立后端 |
| 元数据 | Metadata API | react-helmet |

### 代码迁移示例

**导航**:
```typescript
// Next.js
import { useRouter } from 'next/navigation';
const router = useRouter();
router.push('/photos/123');

// React Router
import { useNavigate } from 'react-router-dom';
const navigate = useNavigate();
navigate('/photos/123');
```

**图片**:
```typescript
// Next.js
import Image from 'next/image';
<Image src={url} alt={alt} width={w} height={h} />

// React
<img src={url} alt={alt} loading="lazy" />
```

**环境变量**:
```typescript
// Next.js
process.env.NEXT_PUBLIC_API_URL

// Vite
import.meta.env.VITE_API_URL
```

**路由参数**:
```typescript
// Next.js
import { useParams } from 'next/navigation';
const { id } = useParams();

// React Router
import { useParams } from 'react-router-dom';
const { id } = useParams();
```

## 风险和挑战

### 1. 动画性能
**风险**: 大量动画可能影响性能
**缓解**: 
- 使用 `will-change` CSS 属性
- 限制同时播放的动画数量
- 使用 `transform` 和 `opacity` 属性

### 2. SEO 影响
**风险**: 纯客户端渲染可能影响 SEO
**缓解**:
- 如果需要 SEO，考虑使用 React + Vite SSR
- 或使用预渲染工具（vite-plugin-ssr）
- 当前项目为图库应用，SEO 需求较低

### 3. 浏览器兼容性
**风险**: 某些动画特性可能不兼容旧浏览器
**缓解**:
- 使用 Framer Motion 的降级策略
- 提供无动画的备选方案
- 目标浏览器：现代浏览器（Chrome, Firefox, Safari, Edge）

### 4. 迁移工作量
**风险**: 迁移可能需要较长时间
**缓解**:
- 分阶段迁移
- 保持功能不变，降低风险
- 充分测试每个阶段

## 成功标准

### 功能完整性
- ✅ 所有现有功能正常工作
- ✅ 图库瀑布流展示
- ✅ 图片详情页
- ✅ EXIF 信息展示
- ✅ 实况图片播放
- ✅ 图片上传
- ✅ 无限滚动

### 动画效果
- ✅ 共享元素过渡流畅（60fps）
- ✅ 页面过渡自然
- ✅ 组件动画细腻
- ✅ 无明显卡顿

### 性能指标
- ✅ 首屏加载 < 2 秒
- ✅ 页面切换 < 500ms
- ✅ 动画帧率 > 55fps
- ✅ 构建体积 < 500KB (gzipped)

### 开发体验
- ✅ 开发服务器启动 < 2 秒
- ✅ HMR 响应 < 100ms
- ✅ 构建时间 < 30 秒
- ✅ 所有测试通过

## 总结

本设计文档详细规划了从 Next.js 到 React + Vite 的迁移方案。核心目标是解决 Next.js 在动画实现上的限制，提供更流畅的用户体验，同时保持所有现有功能不变。

**关键优势**:
- 更好的动画控制和性能
- 更快的开发体验（Vite）
- 更灵活的路由配置
- 更简洁的项目结构

**技术保持**:
- TypeScript 类型安全
- Zustand 状态管理
- shadcn/ui + Tailwind CSS
- Axios + SWR 数据获取
- Jest + Playwright 测试

迁移完成后，应用将拥有更流畅的动画效果和更好的开发体验，为后续功能扩展打下坚实基础。
