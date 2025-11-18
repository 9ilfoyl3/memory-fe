# 设计文档

## 概述

本项目采用前后端分离架构，构建一个现代化的图库网页应用。前端使用Next.js 14（App Router）+ TypeScript，后端使用NestJS + TypeScript，提供高性能的图片展示和管理功能。

## 技术栈

### 前端技术栈
- **框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **UI库**: shadcn/ui
- **样式**: Tailwind CSS
- **动画**: Framer Motion (react-bits基于此)
- **状态管理**: Zustand (轻量级)
- **HTTP客户端**: Axios
- **图片处理**: next/image

### 后端技术栈
- **框架**: NestJS
- **语言**: TypeScript
- **ORM**: TypeORM
- **数据库**: PostgreSQL (本地，端口5432)
- **文件存储**: 阿里云OSS
- **EXIF解析**: exifr
- **图片处理**: sharp
- **OSS SDK**: ali-oss

## 系统架构

```mermaid
graph TB
    subgraph "前端 - Next.js"
        A[首页 - 瀑布流]
        B[详情页]
        C[共享组件]
        D[API Client]
    end
    
    subgraph "后端 - NestJS"
        E[Photos Controller]
        F[Photos Service]
        G[EXIF Service]
        H[Storage Service]
        I[Photos Repository]
    end
    
    subgraph "数据层"
        J[(PostgreSQL - 本地)]
        K[阿里云OSS]
    end
    
    A --> D
    B --> D
    D --> E
    E --> F
    F --> G
    F --> H
    F --> I
    I --> J
    H --> K
```

## 前端架构设计

### 目录结构

```
frontend/
├── app/
│   ├── layout.tsx                 # 根布局
│   ├── page.tsx                   # 首页（瀑布流）
│   ├── photos/
│   │   └── [id]/
│   │       └── page.tsx           # 图片详情页
│   └── api/                       # API路由（如需要）
├── components/
│   ├── ui/                        # shadcn/ui组件
│   ├── gallery/
│   │   ├── WaterfallGrid.tsx      # 瀑布流网格
│   │   ├── PhotoCard.tsx          # 图片卡片
│   │   └── GalleryInfo.tsx        # 图库信息组件
│   ├── detail/
│   │   ├── PhotoViewer.tsx        # 图片查看器
│   │   ├── ExifPanel.tsx          # EXIF信息面板
│   │   ├── ThumbnailStrip.tsx     # 缩略图条
│   │   └── LivePhotoPlayer.tsx    # 实况图片播放器
│   └── shared/
│       ├── PageTransition.tsx     # 页面过渡动画
│       └── ImageLoader.tsx        # 图片加载组件
├── lib/
│   ├── api/
│   │   └── photos.ts              # API客户端
│   ├── hooks/
│   │   ├── useInfiniteScroll.ts   # 无限滚动Hook
│   │   └── usePhotoTransition.ts  # 图片过渡动画Hook
│   ├── store/
│   │   └── photoStore.ts          # 状态管理
│   └── utils/
│       └── image.ts               # 图片工具函数
├── types/
│   └── photo.ts                   # 类型定义
└── public/
    └── placeholder.svg            # 占位图
```

### 核心组件设计

#### 1. WaterfallGrid 瀑布流组件

**职责**: 实现响应式瀑布流布局，支持无限滚动

**关键特性**:
- 使用CSS Grid或Masonry布局
- 响应式列数：移动端1-2列，平板2-3列，桌面3-4列
- 虚拟滚动优化（可选，数据量大时）
- 懒加载图片

**Props接口**:
```typescript
interface WaterfallGridProps {
  photos: Photo[];
  onPhotoClick: (photo: Photo, element: HTMLElement) => void;
  onLoadMore: () => void;
  hasMore: boolean;
  loading: boolean;
}
```

#### 2. PhotoCard 图片卡片

**职责**: 展示单张图片的缩略图和基本信息

**关键特性**:
- 保持图片原始宽高比
- Hover效果（显示标题、实况图标等）
- 点击触发页面过渡动画

**Props接口**:
```typescript
interface PhotoCardProps {
  photo: Photo;
  onClick: (element: HTMLElement) => void;
}
```

#### 3. PhotoViewer 图片查看器

**职责**: 在详情页展示高清大图

**关键特性**:
- 支持图片缩放、拖拽
- 实况图片播放控制
- 键盘导航（左右箭头切换图片）

**Props接口**:
```typescript
interface PhotoViewerProps {
  photo: Photo;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}
```

#### 4. ExifPanel EXIF信息面板

**职责**: 展示图片的EXIF元数据

**关键特性**:
- 分组展示（相机信息、拍摄参数、文件信息等）
- 独立滚动区域
- 优雅的空状态处理

**数据结构**:
```typescript
interface ExifData {
  camera?: {
    make: string;
    model: string;
    lens?: string;
  };
  settings?: {
    aperture?: string;
    shutterSpeed?: string;
    iso?: number;
    focalLength?: string;
  };
  metadata?: {
    dateTaken?: string;
    location?: { lat: number; lng: number };
    dimensions: { width: number; height: number };
    fileSize: number;
  };
}
```

#### 5. PageTransition 页面过渡动画

**职责**: 实现首页到详情页的共享元素过渡动画

**实现方案**:
使用Framer Motion的`layoutId`和`AnimatePresence`实现共享元素过渡

**关键步骤**:
1. 点击图片时记录图片的位置和尺寸
2. 使用`layoutId`标记共享元素
3. 页面切换时播放放大动画
4. 返回时播放缩回动画

**示例代码结构**:
```typescript
// 使用Framer Motion实现
<motion.div
  layoutId={`photo-${photo.id}`}
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  exit={{ opacity: 0 }}
  transition={{ duration: 0.3 }}
>
  <Image src={photo.url} alt={photo.title} />
</motion.div>
```

### 状态管理

使用Zustand管理全局状态：

```typescript
interface PhotoStore {
  // 图片列表
  photos: Photo[];
  currentPage: number;
  hasMore: boolean;
  
  // 过渡动画状态
  transitionSource: { x: number; y: number; width: number; height: number } | null;
  
  // Actions
  setPhotos: (photos: Photo[]) => void;
  addPhotos: (photos: Photo[]) => void;
  setTransitionSource: (source: PhotoStore['transitionSource']) => void;
}
```

## 后端架构设计

### 目录结构

```
backend/
├── src/
│   ├── main.ts                    # 应用入口
│   ├── app.module.ts              # 根模块
│   ├── photos/
│   │   ├── photos.module.ts       # Photos模块
│   │   ├── photos.controller.ts   # Photos控制器
│   │   ├── photos.service.ts      # Photos服务
│   │   ├── entities/
│   │   │   └── photo.entity.ts    # Photo实体
│   │   └── dto/
│   │       ├── create-photo.dto.ts
│   │       ├── update-photo.dto.ts
│   │       └── photo-query.dto.ts
│   ├── exif/
│   │   ├── exif.module.ts         # EXIF模块
│   │   └── exif.service.ts        # EXIF解析服务
│   ├── storage/
│   │   ├── storage.module.ts      # 存储模块
│   │   └── storage.service.ts     # 文件存储服务
│   ├── common/
│   │   ├── filters/               # 异常过滤器
│   │   ├── interceptors/          # 拦截器
│   │   └── pipes/                 # 管道
│   └── config/
│       ├── database.config.ts     # 数据库配置（预留）
│       └── storage.config.ts      # 存储配置
└── uploads/                       # 上传文件目录
    ├── originals/                 # 原图
    ├── thumbnails/                # 缩略图
    └── live-videos/               # 实况视频
```

### 核心模块设计

#### 1. Photos Module

**PhotosController** - API端点

```typescript
@Controller('photos')
export class PhotosController {
  // 获取图片列表（分页）
  @Get()
  async findAll(@Query() query: PhotoQueryDto): Promise<PaginatedResponse<Photo>>;
  
  // 获取单张图片详情
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Photo>;
  
  // 上传图片
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async upload(@UploadedFile() file: Express.Multer.File): Promise<Photo>;
  
  // 批量上传
  @Post('upload/batch')
  @UseInterceptors(FilesInterceptor('files'))
  async uploadBatch(@UploadedFiles() files: Express.Multer.File[]): Promise<Photo[]>;
  
  // 删除图片
  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void>;
}
```

**PhotosService** - 业务逻辑

```typescript
@Injectable()
export class PhotosService {
  constructor(
    @InjectRepository(Photo)
    private photoRepository: Repository<Photo>,
    private exifService: ExifService,
    private storageService: StorageService,
  ) {}
  
  async findAll(query: PhotoQueryDto): Promise<PaginatedResponse<Photo>>;
  async findOne(id: string): Promise<Photo>;
  async create(file: Express.Multer.File): Promise<Photo>;
  async remove(id: string): Promise<void>;
}
```

#### 2. EXIF Service

**职责**: 解析图片的EXIF元数据

**核心方法**:
```typescript
@Injectable()
export class ExifService {
  // 解析EXIF数据
  async parseExif(filePath: string): Promise<ExifData>;
  
  // 检测是否为实况图片
  async isLivePhoto(filePath: string): Promise<boolean>;
  
  // 提取实况视频
  async extractLiveVideo(filePath: string, outputPath: string): Promise<string>;
}
```

**实现细节**:
- 使用`exifr`库解析EXIF数据
- 实况图片检测：检查文件中是否包含MOV格式的视频流
- Apple Live Photo格式：HEIC/JPG + MOV
- 提取视频流并单独存储

#### 3. Storage Service

**职责**: 处理阿里云OSS文件存储和图片处理

**核心方法**:
```typescript
@Injectable()
export class StorageService {
  private ossClient: OSS;
  
  constructor() {
    this.ossClient = new OSS({
      region: process.env.OSS_REGION,
      accessKeyId: process.env.OSS_ACCESS_KEY_ID,
      accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET,
      bucket: process.env.OSS_BUCKET,
    });
  }
  
  // 上传原图到OSS
  async uploadOriginal(file: Express.Multer.File): Promise<string>;
  
  // 生成并上传缩略图
  async uploadThumbnail(buffer: Buffer, filename: string): Promise<string>;
  
  // 生成并上传多种尺寸
  async uploadMultipleSizes(file: Express.Multer.File): Promise<{
    original: string;
    thumbnail: string;
    medium: string;
    large: string;
  }>;
  
  // 从OSS删除文件
  async deleteFile(ossPath: string): Promise<void>;
  
  // 获取OSS文件的公网URL
  getPublicUrl(ossPath: string): string;
}
```

**OSS存储结构**:
- originals/: 原图
- thumbnails/: 缩略图（400px宽）
- medium/: 中等尺寸（1200px宽）
- large/: 大图（2400px宽）
- live-videos/: 实况视频

**图片尺寸规格**:
- Thumbnail: 400px宽（保持宽高比）
- Medium: 1200px宽（保持宽高比）
- Large: 2400px宽（保持宽高比）
- Original: 原始尺寸

## 数据模型设计

### Photo Entity

```typescript
@Entity('photos')
export class Photo {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  
  // 基本信息
  @Column()
  title: string;
  
  @Column({ type: 'text', nullable: true })
  description: string;
  
  // OSS文件路径
  @Column()
  originalPath: string; // OSS路径: originals/xxx.jpg
  
  @Column()
  thumbnailPath: string; // OSS路径: thumbnails/xxx.jpg
  
  @Column({ nullable: true })
  mediumPath: string; // OSS路径: medium/xxx.jpg
  
  @Column({ nullable: true })
  largePath: string; // OSS路径: large/xxx.jpg
  
  // 实况图片
  @Column({ default: false })
  isLivePhoto: boolean;
  
  @Column({ nullable: true })
  liveVideoPath: string;
  
  // EXIF数据
  @Column({ nullable: true })
  cameraMake: string;
  
  @Column({ nullable: true })
  cameraModel: string;
  
  @Column({ nullable: true })
  lensModel: string;
  
  @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
  aperture: number;
  
  @Column({ nullable: true })
  shutterSpeed: string;
  
  @Column({ type: 'int', nullable: true })
  iso: number;
  
  @Column({ type: 'decimal', precision: 5, scale: 1, nullable: true })
  focalLength: number;
  
  @Column({ type: 'timestamp', nullable: true })
  dateTaken: Date;
  
  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude: number;
  
  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude: number;
  
  // 元数据
  @Column({ type: 'int' })
  width: number;
  
  @Column({ type: 'int' })
  height: number;
  
  @Column({ type: 'bigint' })
  fileSize: number;
  
  @Column()
  mimeType: string;
  
  // 时间戳
  @CreateDateColumn()
  createdAt: Date;
  
  @UpdateDateColumn()
  updatedAt: Date;
}
```

### DTO定义

**PhotoQueryDto** - 查询参数
```typescript
export class PhotoQueryDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;
  
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
  
  @IsOptional()
  @IsString()
  sortBy?: 'createdAt' | 'dateTaken' = 'createdAt';
  
  @IsOptional()
  @IsString()
  order?: 'ASC' | 'DESC' = 'DESC';
}
```

## API接口设计

### RESTful API端点

#### 1. 获取图片列表
```
GET /api/photos?page=1&limit=20&sortBy=createdAt&order=DESC
```

**响应**:
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "迪士尼城堡",
      "thumbnailUrl": "/uploads/thumbnails/xxx.jpg",
      "mediumUrl": "/uploads/medium/xxx.jpg",
      "width": 4000,
      "height": 3000,
      "isLivePhoto": false,
      "dateTaken": "2025-10-15T14:30:00Z"
    }
  ],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

#### 2. 获取图片详情
```
GET /api/photos/:id
```

**响应**:
```json
{
  "id": "uuid",
  "title": "迪士尼城堡",
  "description": "美丽的城堡",
  "originalUrl": "/uploads/originals/xxx.jpg",
  "largeUrl": "/uploads/large/xxx.jpg",
  "thumbnailUrl": "/uploads/thumbnails/xxx.jpg",
  "isLivePhoto": true,
  "liveVideoUrl": "/uploads/live-videos/xxx.mov",
  "exif": {
    "camera": {
      "make": "FUJIFILM",
      "model": "X-T5",
      "lens": "XF50mmF1.4 R LM WR"
    },
    "settings": {
      "aperture": "f/1.4",
      "shutterSpeed": "1/250",
      "iso": 200,
      "focalLength": "50mm"
    },
    "metadata": {
      "dateTaken": "2025-10-15T14:30:00Z",
      "location": { "lat": 31.1433, "lng": 121.6580 },
      "dimensions": { "width": 4000, "height": 3000 },
      "fileSize": 8388608
    }
  },
  "createdAt": "2025-11-01T10:00:00Z"
}
```

#### 3. 上传图片
```
POST /api/photos/upload
Content-Type: multipart/form-data

file: [binary]
title: "标题"
description: "描述"
```

**响应**:
```json
{
  "id": "uuid",
  "title": "标题",
  "thumbnailUrl": "/uploads/thumbnails/xxx.jpg",
  "message": "上传成功"
}
```

## 页面过渡动画设计

### 实现方案

使用Framer Motion的Shared Layout Animation实现：

**步骤1**: 首页图片卡片
```typescript
<motion.div
  layoutId={`photo-${photo.id}`}
  onClick={() => handlePhotoClick(photo)}
>
  <Image src={photo.thumbnailUrl} alt={photo.title} />
</motion.div>
```

**步骤2**: 详情页图片
```typescript
<motion.div
  layoutId={`photo-${photo.id}`}
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  exit={{ opacity: 0 }}
>
  <Image src={photo.largeUrl} alt={photo.title} />
</motion.div>
```

**步骤3**: 路由配置
```typescript
// app/layout.tsx
<AnimatePresence mode="wait">
  {children}
</AnimatePresence>
```

### 动画参数

- **Duration**: 0.4s
- **Easing**: ease-in-out
- **Transform Origin**: center
- **Scale**: 从缩略图尺寸到全屏尺寸

## 错误处理

### 前端错误处理

1. **网络错误**: 显示重试按钮
2. **图片加载失败**: 显示占位图
3. **API错误**: Toast提示
4. **404页面**: 自定义404页面

### 后端错误处理

1. **全局异常过滤器**: 统一错误响应格式
2. **文件上传错误**: 文件大小、格式验证
3. **数据库错误**: 事务回滚
4. **EXIF解析失败**: 降级处理，保存基本信息

**错误响应格式**:
```json
{
  "statusCode": 400,
  "message": "错误描述",
  "error": "Bad Request",
  "timestamp": "2025-11-13T10:00:00Z",
  "path": "/api/photos/upload"
}
```

## 性能优化策略

### 前端优化

1. **图片懒加载**: 使用Intersection Observer
2. **虚拟滚动**: 大数据量时使用react-window
3. **预加载**: 预加载相邻图片
4. **缓存**: SWR或React Query缓存API响应
5. **代码分割**: 动态导入详情页组件
6. **CDN**: 静态资源使用CDN

### 后端优化

1. **数据库索引**: 在常用查询字段上建立索引
2. **分页查询**: 限制单次查询数量
3. **缓存**: Redis缓存热门图片数据
4. **图片处理**: 异步处理缩略图生成
5. **压缩**: 响应数据Gzip压缩
6. **CDN**: 图片文件使用CDN

## 测试策略

### 前端测试

1. **单元测试**: Jest + React Testing Library
   - 组件渲染测试
   - Hook逻辑测试
   - 工具函数测试

2. **集成测试**: 
   - API调用测试
   - 页面导航测试

3. **E2E测试**: Playwright
   - 瀑布流加载测试
   - 图片详情页测试
   - 页面过渡动画测试

### 后端测试

1. **单元测试**: Jest
   - Service层逻辑测试
   - EXIF解析测试
   - 文件存储测试

2. **集成测试**:
   - API端点测试
   - 数据库操作测试

3. **E2E测试**:
   - 完整上传流程测试
   - 图片查询测试

## 部署架构

### 开发环境

```
Frontend: localhost:3000 (Next.js Dev Server)
Backend: localhost:3001 (NestJS)
Database: localhost:5432 (PostgreSQL - 用户名: postgres, 密码: pg0106forgallery)
Storage: 阿里云OSS (Region: oss-cn-shanghai, Bucket: blog-assets-only)
```

### 生产环境

```
Frontend: Vercel / Nginx
Backend: Docker + PM2
Database: PostgreSQL (云数据库)
Storage: 阿里云OSS (已配置)
```

## 扩展性考虑

### 未来可扩展功能

1. **用户系统**: 用户注册、登录、权限管理
2. **相册分类**: 创建相册、图片分类
3. **标签系统**: 图片标签、搜索
4. **社交功能**: 点赞、评论、分享
5. **AI功能**: 图片识别、自动标签
6. **批量操作**: 批量下载、批量编辑
7. **图片编辑**: 在线裁剪、滤镜
8. **地图视图**: 基于地理位置的地图展示

### 架构扩展点

1. **存储**: 已使用阿里云OSS
2. **缓存**: 内存 → Redis
3. **搜索**: SQL → Elasticsearch
4. **队列**: 同步 → 消息队列（Bull/RabbitMQ）
5. **微服务**: 单体 → 微服务架构
6. **CDN**: OSS自带CDN加速
