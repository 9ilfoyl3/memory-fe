# 实施计划

## 任务列表

- [x] 1. 项目初始化和基础配置



  - 使用 Vite 创建新的 React + TypeScript 项目
  - 配置 Tailwind CSS 和 PostCSS
  - 设置路径别名（@/ 指向 src/）
  - 配置开发服务器代理后端 API
  - 配置环境变量文件（.env.development, .env.production）
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 2. 迁移类型定义和工具函数





  - 复制 types/ 目录到 src/types/
  - 复制 lib/utils/ 目录到 src/lib/utils/
  - 更新工具函数中的环境变量引用（NEXT_PUBLIC_ → VITE_）
  - 验证类型定义无错误
  - _Requirements: 1.4, 10.4_

- [x] 3. 迁移 API 客户端





  - 复制 lib/api/photos.ts 到 src/lib/api/
  - 更新 API 基础路径配置使用 Vite 环境变量
  - 移除 Next.js 特定代码（SSR 检查）
  - 更新开发环境日志判断（process.env.NODE_ENV → import.meta.env.DEV）
  - 验证 API 客户端功能正常
  - _Requirements: 10.1, 10.2, 10.4_

- [x] 4. 迁移状态管理





  - 复制 lib/store/photoStore.ts 到 src/lib/store/
  - 复制 lib/store/uploadStore.ts 到 src/lib/store/
  - 添加 scrollPosition 状态到 photoStore
  - 验证 Zustand stores 功能正常
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [x] 5. 迁移自定义 Hooks









  - 复制 lib/hooks/ 目录到 src/lib/hooks/
  - 更新 usePhotoTransition.ts 使用 React Router 的 useNavigate
  - 更新其他 hooks 中的导航相关代码
  - 验证所有 hooks 功能正常
  - _Requirements: 10.2_

- [x] 6. 迁移 shadcn/ui 组件





  - 复制 components/ui/ 目录到 src/components/ui/
  - 更新组件导入路径使用 @/ 别名
  - 验证所有 UI 组件渲染正常
  - _Requirements: 11.1, 11.2_

- [x] 7. 迁移共享组件





  - 复制 components/shared/ 目录到 src/components/shared/
  - 移除 next/image 依赖，使用原生 img 标签
  - 实现图片懒加载功能
  - 更新组件导入路径
  - 验证共享组件功能正常
  - _Requirements: 11.1, 13.1_
-

- [x] 8. 迁移图库组件




  - 复制 components/gallery/ 目录到 src/components/gallery/
  - 增强 PhotoCard 组件的动画效果（hover、tap、进入动画）
  - 为 PhotoCard 添加 layoutId 支持共享元素过渡
  - 更新 WaterfallGrid 组件的卡片进入动画
  - 移除 next/image 依赖
  - 验证瀑布流布局和动画效果
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 6.1, 6.2, 7.1, 7.2, 7.3, 7.4, 7.5_

- [x] 9. 迁移详情页组件





  - 复制 components/detail/ 目录到 src/components/detail/
  - 更新 PhotoViewer 组件移除 next/image
  - 为 PhotoViewer 添加 layoutId 支持共享元素过渡
  - 实现触摸手势支持（滑动切换图片）
  - 更新 ExifPanel 响应式布局
  - 验证详情页组件功能和动画
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 8.1, 8.2, 8.3, 8.4, 8.5, 14.4, 14.5_

- [x] 10. 创建 Providers





  - 创建 src/components/providers/SWRProvider.tsx
  - 创建 src/components/providers/AnimationProvider.tsx（如需要）
  - 配置 SWR 缓存策略
  - _Requirements: 10.3_

- [x] 11. 创建页面组件




  - 创建 src/pages/GalleryPage.tsx（基于 app/page.tsx）
  - 创建 src/pages/PhotoDetailPage.tsx（基于 app/photos/[id]/page.tsx）
  - 创建 src/pages/NotFoundPage.tsx（基于 app/not-found.tsx）
  - 使用 React Router 的 useNavigate 替代 Next.js router
  - 使用 useParams 获取路由参数
  - 添加页面级别的淡入淡出动画
  - 实现滚动位置保存和恢复
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 12. 配置路由系统




  - 创建 src/App.tsx 配置 React Router
  - 设置 BrowserRouter 和 Routes
  - 配置 AnimatePresence 支持页面过渡
  - 添加 ScrollRestoration 组件
  - 集成全局 Providers（SWR, Toaster）
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 13. 创建应用入口





  - 创建 src/main.tsx 作为应用入口
  - 导入全局样式
  - 渲染 App 组件到 DOM
  - 配置 React StrictMode
  - _Requirements: 1.1, 1.4_

- [x] 14. 迁移全局样式




  - 复制 app/globals.css 到 src/styles/globals.css
  - 更新字体配置（移除 Next.js 字体加载）
  - 在 index.html 中添加 Google Fonts 链接
  - 验证样式正常应用
  - _Requirements: 11.2, 11.3, 11.4_



- [x] 15. 实现暗色模式支持










  - 创建 useTheme hook
  - 在 index.html 中添加主题初始化脚本
  - 实现主题切换功能
  - 验证暗色模式切换正常
  - _Requirements: 11.5_

 

-

- [x] 16. 配置构建优化





  - 配置 Vite 代码分割策略
  - 配置 Terser 压缩选项
  - 配置生产环境移除 console

  - 优化依赖预构建配置

  - _Requirements: 13.5, 18.1_
-

- [x] 17. 实现性能优化




  - 实现路由懒加载（React.lazy + Suspense）
  - 实现图片懒加载（Intersection Observer 或 Framer Motion useInView）

  - 实现相邻图片预加载
  - 配置 SWR 缓存策略
  - _Requirements: 13.1, 13.2, 13.3, 13.4_

- [x] 18. 适配单元测试






  - 更新 Jest 配置支持 Vite
  - 更新测试文件中的导入路径
  - 修复因路由变化导致的测试失败
  - 运行所有单元测试确保通过
  - _Requirements: 17.1, 17.2, 17.3, 17.5_

- [x] 19. 适配 E2E 测试






  - 更新 Playwright 配置指向新的开发服务器
  - 更新测试用例中的 URL 和选择器
  - 添加共享元素过渡动画测试
  - 运行所有 E2E 测试确保通过
  - _Requirements: 17.4, 17.5_


- [x] 20. 创建部署配置






  - 创建 Nginx 配置文件
  - 创建 Dockerfile
  - 创建 docker-compose.yml（可选）
  - 编写部署文档
  - _Requirements: 18.3, 18.4, 18.5_



- [x] 21. 验证功能完整性





  - 测试瀑布流图库展示
  - 测试图片详情页导航
  - 测试 EXIF 信息展示
  - 测试实况图片播放
  - 测试图片上传功能
  - 测试无限滚动
  - 测试响应式布局
  - 测试暗色模式

  - _Requirements: 1.5, 7.1, 7.2, 7.3, 7.4, 7.5, 8.1, 8.2, 8.3, 8.4, 8.5, 12.1, 12.2, 12.3, 12.4, 12.5, 14.1, 14.2, 14.3, 14.4, 14.5_
-

- [ ] 22. 验证动画效果




  - 测试共享元素过渡动画流畅度
  - 测试页面过渡动画
  - 测试组件 hover 和点击动画
  - 测试图片加载动画
  - 测试缩略图条滚动动画
  - 验证动画帧率 > 55fps
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 5.1, 5.2, 5.3, 5.4, 5.5, 6.1, 6.2, 6.3, 6.4, 6.5_


- [ ] 23. 性能测试和优化


  - 测试首屏加载时间 < 2 秒
  - 测试页面切换时间 < 500ms
  - 测试构建体积 < 500KB (gzipped)
  - 使用 Lighthouse 进行性能评分
  - 根据结果进行优化
  - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5_
-



- [ ] 24. 文档更新

  - 更新 README.md 包含新的启动命令
  - 更新开发文档说明技术栈变化
  - 创建迁移说明文档
  - 更新部署文档
  - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5_
