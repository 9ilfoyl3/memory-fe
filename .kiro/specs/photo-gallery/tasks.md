# 实施任务列表

## 项目初始化

- [x] 1. 创建项目基础结构
  - 初始化前端Next.js项目（使用App Router、TypeScript、Tailwind CSS）
  - 初始化后端NestJS项目（使用TypeScript）
  - 配置ESLint和Prettier
  - 创建基础目录结构
  - _需求: 6.1, 7.1_

- [x] 2. 安装和配置前端依赖包
  - 安装shadcn/ui CLI并初始化
  - 安装Framer Motion用于动画
  - 安装Zustand用于状态管理
  - 安装Axios用于API调用
  - 配置shadcn/ui组件
  - _需求: 7.2, 7.3, 7.4_

- [x] 3. 配置数据库连接


  - 创建数据库配置文件（backend/src/config/database.config.ts）
  - 在AppModule中配置TypeORM连接
  - 创建.env.example文件说明环境变量
  - _需求: 8.1_




## 后端核心功能实现

- [x] 4. 实现Photo实体和数据模型





  - 创建backend/src/photos/entities/photo.entity.ts（包含所有EXIF和元数据字段）
  - 创建backend/src/photos/dto/create-photo.dto.ts
  - 创建backend/src/photos/dto/update-photo.dto.ts
  - 创建backend/src/photos/dto/photo-query.dto.ts（分页和排序参数）
  - 创建backend/src/photos/dto/photo-response.dto.ts（响应格式）
  - _需求: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 5. 实现Storage Service（文件存储服务）






- [x] 5.1 创建Storage模块和服务基础结构

  - 创建backend/src/storage/storage.module.ts
  - 创建backend/src/storage/storage.service.ts
  - 创建backend/src/config/storage.config.ts（配置上传目录路径）
  - 创建uploads目录结构（originals、thumbnails、medium、large、live-videos）
  - _需求: 9.2_



- [x] 5.2 实现文件保存和缩略图生成功能





  - 实现saveOriginal方法保存原图
  - 使用sharp实现generateThumbnail方法（400px宽）
  - 实现generateMultipleSizes方法（生成400px、1200px、2400px三种尺寸）
  - 实现deleteFile方法删除文件nn
  - _需求: 9.2_

- [x] 6. 实现EXIF Service（EXIF解析服务）






- [x] 6.1 创建EXIF模块和基础解析功能

  - 创建backend/src/exif/exif.module.ts
  - 创建backend/src/exif/exif.service.ts
  - 实现parseExif方法使用exifr库解析EXIF数据
  - 提取相机信息（make、model、lens）
  - 提取拍摄参数（aperture、shutterSpeed、iso、focalLength）
  - 提取元数据（dateTaken、location、dimensions）
  - _需求: 4.1, 4.2, 4.3, 4.4_


- [x] 6.2 实现实况图片检测和处理

  - 实现isLivePhoto方法检测实况图片格式
  - 实现extractLiveVideo方法提取实况视频
  - 处理Apple Live Photo格式（HEIC/JPG + MOV）
  - _需求: 5.1, 5.2_

- [x] 7. 实现Photos Service（业务逻辑层）





- [x] 7.1 创建Photos模块和Repository


  - 创建backend/src/photos/photos.module.ts
  - 创建backend/src/photos/photos.service.ts
  - 配置TypeORM Repository注入
  - 在AppModule中导入PhotosModule
  - _需求: 6.1_


- [x] 7.2 实现图片查询功能



  - 实现findAll方法（分页查询，支持sortBy和order参数）
  - 实现findOne方法（根据ID查询单张图片）
  - 构建分页响应格式（data、meta）
  - _需求: 6.3_

- [x] 7.3 实现图片上传和创建流程


  - 实现create方法处理单张图片上传
  - 集成StorageService保存文件和生成缩略图
  - 集成ExifService解析EXIF数据
  - 保存Photo实体到数据库
  - 实现createBatch方法处理批量上传
  - _需求: 6.4_

- [x] 7.4 实现图片删除功能


  - 实现remove方法删除图片
  - 删除数据库记录
  - 调用StorageService删除所有相关文件
  - _需求: 6.4_

- [x] 8. 实现Photos Controller（API端点）





  - 创建backend/src/photos/photos.controller.ts
  - 实现GET /api/photos端点（使用PhotoQueryDto验证参数）
  - 实现GET /api/photos/:id端点
  - 实现POST /api/photos/upload端点（使用FileInterceptor）
  - 实现POST /api/photos/upload/batch端点（使用FilesInterceptor）
  - 实现DELETE /api/photos/:id端点
  - 添加ValidationPipe进行请求验证
  - _需求: 6.2_

- [x] 9. 实现全局错误处理和拦截器





  - 创建backend/src/common/filters/http-exception.filter.ts
  - 创建backend/src/common/interceptors/transform.interceptor.ts（统一响应格式）
  - 在main.ts中注册全局过滤器和拦截器
  - 添加基础日志记录
  - _需求: 6.1_

- [x] 10. 后端单元测试





  - 编写backend/src/exif/exif.service.spec.ts
  - 编写backend/src/storage/storage.service.spec.ts
  - 编写backend/src/photos/photos.service.spec.ts
  - 编写backend/src/photos/photos.controller.spec.ts
  - _需求: 6.5_

## 前端类型定义和工具

- [x] 11. 创建TypeScript类型定义





  - 创建frontend/types/photo.ts
  - 定义Photo接口（包含所有字段）
  - 定义ExifData接口（camera、settings、metadata）
  - 定义PaginatedResponse接口
  - 定义PhotoQueryParams接口
  - _需求: 7.1_

- [x] 12. 实现API客户端





  - 创建frontend/lib/api/photos.ts
  - 配置Axios实例（baseURL指向http://localhost:3001/api）
  - 配置请求和响应拦截器
  - 实现getPhotos方法（接收分页参数）
  - 实现getPhotoById方法
  - 实现uploadPhoto方法
  - 实现deletePhoto方法
  - 添加错误处理和类型安全
  - _需求: 6.2_

- [x] 13. 实现Zustand状态管理





  - 创建frontend/lib/store/photoStore.ts
  - 定义PhotoStore接口
  - 实现photos数组状态
  - 实现分页状态（currentPage、hasMore）
  - 实现transitionSource状态（用于动画）
  - 实现setPhotos、addPhotos、setTransitionSource actions
  - _需求: 7.1_

- [x] 14. 实现自定义Hooks





  - 创建frontend/lib/hooks/useInfiniteScroll.ts（监听滚动事件，返回isBottom状态）
  - 创建frontend/lib/hooks/usePhotoTransition.ts（管理layoutId和过渡状态）
  - _需求: 1.3_

## 前端UI组件实现

- [x] 15. 配置shadcn/ui基础组件





  - 使用shadcn/ui CLI添加Button组件
  - 添加Card组件
  - 添加Dialog组件
  - 自定义tailwind.config.ts主题（颜色、圆角、阴影）
  - _需求: 7.2_

- [x] 16. 实现GalleryInfo组件（图库信息）





  - 创建frontend/components/gallery/GalleryInfo.tsx
  - 使用Card组件创建左上角固定定位的信息卡片
  - 添加图库名称、描述文本
  - 实现半透明背景效果（backdrop-blur）
  - 添加响应式样式（移动端全宽，桌面端固定宽度）
  - _需求: 2.1, 2.2, 2.3, 2.4_

- [x] 17. 实现PhotoCard组件（图片卡片）





  - 创建frontend/components/gallery/PhotoCard.tsx
  - 使用next/image展示缩略图（配置loader和sizes）
  - 使用aspect-ratio保持图片原始宽高比
  - 实现Hover效果（显示标题覆盖层）
  - 添加实况图片标识图标（条件渲染）
  - 绑定onClick事件并传递元素引用
  - 添加Framer Motion的layoutId用于过渡动画
  - _需求: 1.4, 5.5_

- [x] 18. 实现WaterfallGrid组件（瀑布流布局）





  - 创建frontend/components/gallery/WaterfallGrid.tsx
  - 使用CSS Grid实现瀑布流布局（grid-template-columns: repeat(auto-fill, minmax(...))）
  - 实现响应式列数（使用Tailwind断点：sm、md、lg、xl）
  - 集成useInfiniteScroll Hook监听滚动
  - 渲染PhotoCard组件列表
  - 添加加载状态显示（骨架屏或加载指示器）
  - 处理空状态（无图片时的显示）
  - _需求: 1.1, 1.2, 1.3, 1.5_

- [x] 19. 实现ExifPanel组件（EXIF信息面板）





  - 创建frontend/components/detail/ExifPanel.tsx
  - 创建右侧固定面板布局（fixed或sticky定位）
  - 分组展示EXIF信息（相机信息、拍摄参数、元数据）
  - 实现独立滚动区域（overflow-y-auto）
  - 处理空状态（无EXIF信息时显示提示）
  - 添加图标和优雅的样式
  - 格式化数据显示（光圈f/值、快门速度、日期格式化）
  - _需求: 4.2, 4.3, 4.4, 4.5_

- [x] 20. 实现ThumbnailStrip组件（缩略图条）





  - 创建frontend/components/detail/ThumbnailStrip.tsx
  - 创建横向滚动容器（flex + overflow-x-auto）
  - 渲染缩略图列表
  - 实现点击切换图片功能（调用onPhotoChange回调）
  - 高亮当前选中的缩略图（使用border或背景色）
  - 添加平滑滚动效果
  - _需求: 3.3_

- [x] 21. 实现LivePhotoPlayer组件（实况图片播放器）





  - 创建frontend/components/detail/LivePhotoPlayer.tsx
  - 检测isLivePhoto属性并条件渲染
  - 使用video元素播放实况视频
  - 实现播放/暂停按钮
  - 实现循环播放（loop属性）
  - 添加播放状态管理
  - 添加播放控制UI
  - _需求: 5.2, 5.3, 5.4_

- [x] 22. 实现PhotoViewer组件（图片查看器）





  - 创建frontend/components/detail/PhotoViewer.tsx
  - 使用next/image展示高清大图（largeUrl）
  - 集成LivePhotoPlayer组件（条件渲染）
  - 实现键盘事件监听（ArrowLeft、ArrowRight、Escape）
  - 添加关闭按钮（调用onClose回调）
  - 添加左右导航按钮（调用onNavigate回调）
  - 添加Framer Motion动画效果
  - _需求: 3.2, 3.7_

## 页面实现

- [x] 23. 实现首页（瀑布流页面）





  - 更新frontend/app/page.tsx
  - 使用photoStore获取和管理图片状态
  - 调用getPhotos API获取初始数据
  - 集成WaterfallGrid组件
  - 集成GalleryInfo组件
  - 实现handlePhotoClick处理点击事件（保存过渡源位置，跳转到详情页）
  - 实现handleLoadMore处理无限滚动加载
  - _需求: 1.1, 2.1_

- [x] 24. 实现详情页






- [x] 24.1 创建详情页路由和布局

  - 创建frontend/app/photos/[id]/page.tsx
  - 实现三栏布局（中央图片、右侧EXIF面板、底部缩略图条）
  - 使用useParams获取图片ID
  - 调用getPhotoById API获取图片详情
  - 调用getPhotos API获取所有图片用于缩略图导航
  - _需求: 3.2, 3.3, 3.4_

- [x] 24.2 集成详情页组件


  - 集成PhotoViewer组件展示大图
  - 集成ExifPanel组件展示EXIF信息
  - 集成ThumbnailStrip组件展示缩略图
  - 实现handleClose返回首页
  - 实现handleNavigate切换图片（更新URL参数）
  - 实现handleThumbnailClick切换图片
  - _需求: 3.7_

- [x] 25. 实现页面过渡动画





  - 在PhotoCard中添加motion.div包裹，设置layoutId={`photo-${photo.id}`}
  - 在PhotoViewer中添加motion.div包裹，使用相同的layoutId
  - 更新frontend/app/layout.tsx包裹AnimatePresence
  - 配置AnimatePresence的mode="wait"
  - 设置过渡动画参数（duration: 0.4s, ease: "easeInOut"）
  - 实现initial、animate、exit状态
  - _需求: 3.5, 3.6_



- [x] 26. 优化根布局和全局样式



  - 更新frontend/app/layout.tsx添加AnimatePresence
  - 配置全局字体（可选：使用next/font）
  - 更新frontend/app/globals.css添加自定义样式
  - 确保响应式设计在所有设备上正常工作
  - _需求: 7.1_

## 性能优化

- [x] 27. 实现图片懒加载和预加载





  - 配置next/image的loading="lazy"属性
  - 配置priority属性用于首屏图片
  - 实现预加载相邻图片逻辑（使用Link prefetch或Image priority）
  - 添加placeholder="blur"和blurDataURL
  - _需求: 9.1, 9.3_

- [x] 28. 实现API响应缓存





  - 配置Axios缓存拦截器
  - 或安装并集成SWR/React Query
  - 配置缓存策略（stale-while-revalidate）
  - _需求: 9.4_

- [x] 29. 实现代码分割和优化



  - 使用dynamic()动态导入详情页组件
  - 配置next.config.js优化打包
  - 使用webpack-bundle-analyzer分析bundle大小
  - 优化第三方库导入
  - _需求: 9.5_

## 错误处理和用户体验


- [x] 30. 实现前端错误处理




  - 在API客户端添加网络错误重试机制（axios-retry）
  - 在next/image中配置onError处理图片加载失败
  - 创建frontend/public/placeholder.svg占位图
  - 添加shadcn/ui Toast组件用于错误提示
  - 创建frontend/app/not-found.tsx自定义404页面
  - _需求: 6.1_


- [x] 31. 添加加载状态和反馈






  - 创建frontend/components/shared/Skeleton.tsx骨架屏组件
  - 在WaterfallGrid中使用骨架屏显示加载状态
  - 添加加载指示器（Spinner组件）
  - 在上传功能中添加进度提示（可选）
  - _需求: 1.5_

## 测试和文档



- [x] 32. 前端单元测试





  - 安装@testing-library/react和@testing-library/jest-dom
  - 编写frontend/components/gallery/WaterfallGrid.test.tsx
  - 编写frontend/components/gallery/PhotoCard.test.tsx
  - 编写frontend/components/detail/ExifPanel.test.tsx
  - 编写frontend/lib/hooks/useInfiniteScroll.test.ts
  - _需求: 7.1_

- [ ] 33. E2E测试


  - 安装Playwright
  - 编写tests/e2e/gallery.spec.ts（测试首页瀑布流加载）
  - 编写tests/e2e/photo-detail.spec.ts（测试图片详情页展示）
  - 编写tests/e2e/transitions.spec.ts（测试页面过渡动画）
  - 编写tests/e2e/live-photo.spec.ts（测试实况图片播放）
  - _需求: 6.5_


- [ ] 34. 创建项目文档

  - 更新根目录README.md（项目介绍、技术栈、功能特性）
  - 更新frontend/README.md（安装步骤、运行命令、环境变量）
  - 更新backend/README.md（安装步骤、运行命令、API端点列表）
  - 创建docs/API.md（详细API文档）
  - 在关键代码中添加JSDoc注释
  - _需求: 6.1_

## 部署准备

- [ ] 35. 配置环境变量和部署脚本
  - 更新frontend/.env.example（NEXT_PUBLIC_API_URL等）
  - 更新backend/.env.example（DATABASE_URL、PORT、UPLOAD_DIR等）
  - 创建docker-compose.yml（可选，包含前端、后端、数据库）
  - 创建Dockerfile用于前端和后端（可选）
  - 编写deploy.sh部署脚本（可选）
  - _需求: 6.1_
