# 实施任务列表

## 说明

本任务列表用于修复 View Transitions API 实现，使照片能够从瀑布流位置平滑放大到详情页，并在返回时缩小回原位置。

## 核心修复任务

- [x] 1. 修改 CSS 配置支持动态 view-transition-name





  - 在 `frontend/app/globals.css` 中移除固定的 `photo-card` 和 `photo-viewer` 选择器
  - 添加 CSS 类 `.photo-card` 和 `.photo-viewer`，使用 CSS 变量设置 `view-transition-name`
  - 修改 `::view-transition-old()` 和 `::view-transition-new()` 选择器使用通配符 `*`
  - 添加 `overflow: clip` 和 `object-fit: cover` 保持图片宽高比
  - 添加 GPU 加速相关的 CSS 属性（`will-change`, `transform: translateZ(0)`）
  - _需求: 3.1, 3.2, 3.3, 3.4, 3.5, 6.1_


- [x] 2. 修改 PhotoCard 组件




  - 移除 Framer Motion 的 `layoutId` 属性（与 View Transitions 冲突）
  - 移除内联样式中的 `viewTransitionName` 属性
  - 添加 `photo-card` CSS 类名
  - 使用 CSS 变量 `--view-transition-name` 设置动态的 transition name
  - 保持 `aspectRatio` 样式设置
  - 确保 `cardRef` 正确传递给点击处理函数
  - _需求: 1.2, 1.3_


- [x] 3. 修改 PhotoViewer 组件




  - 移除 Framer Motion 的 `layoutId` 属性
  - 移除内联样式中的 `viewTransitionName` 属性
  - 在图片容器 div 上添加 `photo-viewer` CSS 类名
  - 使用 CSS 变量 `--view-transition-name` 设置动态的 transition name
  - 确保 transition name 与 PhotoCard 使用相同的格式（`photo-${photo.id}`）
  - _需求: 1.2, 1.4_


- [x] 4. 修改首页导航逻辑




  - 在 `frontend/app/page.tsx` 中导入 `flushSync` from 'react-dom'
  - 修改 `handlePhotoClick` 函数使用 `flushSync` 包裹 `router.push`
  - 确保 View Transition 回调中同步执行路由导航
  - 保留浏览器不支持时的降级逻辑
  - 保留 `setTransitionSource` 调用（用于其他动画）
  - _需求: 1.1, 4.1, 4.2, 4.3, 4.4_

- [x] 5. 修改详情页返回逻辑




  - 在 `frontend/app/photos/[id]/page.tsx` 中导入 `flushSync` from 'react-dom'
  - 修改 `handleClose` 函数使用 `flushSync` 包裹 `router.push`
  - 确保返回导航也触发 View Transition
  - 保留浏览器不支持时的降级逻辑
  - _需求: 2.1, 2.2, 2.3, 4.5_


- [x] 6. 创建 View Transitions 工具函数




  - 创建 `frontend/lib/utils/view-transitions.ts` 文件
  - 实现 `isViewTransitionSupported()` 函数检测浏览器支持
  - 实现 `navigateWithTransition()` 函数封装过渡导航逻辑
  - 添加 TypeScript 类型定义
  - 添加 JSDoc 注释说明函数用途
  - _需求: 5.1, 5.2_
-

- [x] 7. 更新页面组件使用工具函数




  - 在 `frontend/app/page.tsx` 中使用 `navigateWithTransition` 替代直接调用
  - 在 `frontend/app/photos/[id]/page.tsx` 中使用 `navigateWithTransition` 替代直接调用
  - 简化代码逻辑，提高可维护性
  - _需求: 4.5, 5.1_


## 测试和验证任务

- [ ] 8. 编写 E2E 测试
  - 在 `tests/e2e/view-transitions.spec.ts` 中添加过渡动画测试
  - 测试从瀑布流到详情页的过渡
  - 测试从详情页返回瀑布流的过渡
  - 验证 `view-transition-name` CSS 变量设置正确
  - 验证在不支持的浏览器中功能正常
  - _需求: 1.1, 2.1, 5.4_

- [ ] 9. 手动测试和验证
  - 在 Chrome 111+ 中测试过渡动画效果
  - 验证照片从原位置平滑放大到全屏
  - 验证照片缩小回原位置
  - 测试不同位置的照片（左上、右下、中间等）
  - 在 Firefox 和 Safari 中测试降级行为
  - 使用 Chrome DevTools Performance 面板检查性能
  - 验证帧率达到 60fps
  - _需求: 1.1, 1.5, 2.1, 2.2, 2.3, 2.4, 5.2, 5.3, 5.4, 6.5_

## 文档更新任务

- [ ] 10. 更新实现文档
  - 更新 `VIEW_TRANSITIONS_IMPLEMENTATION.md` 文档
  - 记录修复的问题和解决方案
  - 更新代码示例为正确的实现
  - 添加调试技巧和已知限制
  - 更新浏览器兼容性说明
  - _需求: 所有需求_

## 优化任务

- [ ] 11. 添加过渡状态管理
  - 在过渡开始时添加 `transitioning` 类到 body
  - 在过渡结束时移除 `transitioning` 类
  - 在 CSS 中禁用过渡期间的其他动画
  - 提高过渡流畅度
  - _需求: 6.2, 6.4_

- [ ] 12. 添加过渡错误处理
  - 监听 View Transition 的 `ready` 和 `finished` Promise
  - 处理过渡失败的情况
  - 添加错误日志记录
  - 确保过渡失败时功能仍然正常
  - _需求: 5.4_

- [ ] 13. 性能监控和优化
  - 添加性能监控代码记录过渡时长
  - 分析过渡期间的重排和重绘
  - 优化图片加载时机
  - 考虑预加载目标页面的图片
  - _需求: 6.1, 6.2, 6.3, 6.5_
