# 需求文档

## 简介

本项目旨在构建一个现代化的图库网页应用，支持图片的展示、浏览和详细信息查看。系统采用前后端分离架构，前端使用Next.js，后端使用NestJS，提供流畅的用户体验和完善的图片管理功能。

## 术语表

- **PhotoGallerySystem**: 图库网页系统，包含前端和后端的完整应用
- **WaterfallLayout**: 瀑布流布局，一种响应式的图片展示方式
- **LivePhoto**: 实况图片，包含静态图片和短视频的组合媒体格式
- **EXIF**: 可交换图像文件格式，存储在图片文件中的元数据
- **DetailPage**: 图片详情页面，用于展示图片的完整信息和EXIF数据
- **GalleryInfo**: 图库信息组件，显示在首页左上角的网站介绍区域
- **FrontendApp**: 基于Next.js的前端应用
- **BackendAPI**: 基于NestJS的后端API服务
- **ImageEntity**: 图片实体，数据库中存储的图片记录

## 需求

### 需求 1: 瀑布流首页展示

**用户故事:** 作为访问者，我希望在首页看到瀑布流布局的图片展示，以便快速浏览所有图片

#### 验收标准

1. WHEN 用户访问首页, THE FrontendApp SHALL 以瀑布流布局展示所有图片
2. THE WaterfallLayout SHALL 根据屏幕宽度自动调整列数（移动端1-2列，平板2-3列，桌面3-4列）
3. WHEN 用户滚动到页面底部, THE FrontendApp SHALL 自动加载更多图片
4. THE WaterfallLayout SHALL 保持图片原始宽高比进行展示
5. WHEN 图片加载时, THE FrontendApp SHALL 显示占位符或骨架屏

### 需求 2: 图库信息展示

**用户故事:** 作为访问者，我希望在瀑布流中看到图库的基本介绍卡片，以便了解这个网站的用途

#### 验收标准

1. THE GalleryInfo SHALL 作为瀑布流中的第一个卡片显示
2. THE GalleryInfo SHALL 包含图库名称、简短描述和图标
3. THE GalleryInfo SHALL 采用与其他卡片一致的样式设计
4. THE WaterfallLayout SHALL 将GalleryInfo卡片作为第一个网格项渲染
5. THE GalleryInfo SHALL 拥有一个上传图片的功能

### 需求 3: 图片详情页面

**用户故事:** 作为访问者，我希望点击图片后跳转到详情页面查看大图和详细信息，以便深入了解图片内容

#### 验收标准

1. WHEN 用户点击瀑布流中的任意图片, THE FrontendApp SHALL 跳转到独立的详情页面
2. THE DetailPage SHALL 在中央区域展示图片的高清大图
3. THE DetailPage SHALL 在图片下方展示缩略图列表供用户切换查看其他图片
4. THE DetailPage SHALL 在右侧面板显示图片的EXIF信息，该区域支持独立滚动
5. WHEN 用户从首页点击图片跳转时, THE FrontendApp SHALL 播放图片从原位置放大到全屏的过渡动画
6. WHEN 用户关闭详情页返回首页时, THE FrontendApp SHALL 播放图片缩回原位置的过渡动画
7. THE DetailPage SHALL 支持通过关闭按钮或浏览器返回按钮返回首页

### 需求 4: EXIF信息解析与展示

**用户故事:** 作为摄影爱好者，我希望查看图片的EXIF信息，以便了解拍摄参数和设备信息

#### 验收标准

1. THE BackendAPI SHALL 在图片上传时解析并存储EXIF数据
2. THE DetailPage SHALL 展示相机型号、镜头信息、拍摄参数（光圈、快门、ISO、焦距）
3. THE DetailPage SHALL 展示拍摄时间、地理位置（如果有）
4. THE DetailPage SHALL 展示图片尺寸、文件大小等基本信息
5. IF EXIF数据不存在, THEN THE DetailPage SHALL 显示"无EXIF信息"提示

### 需求 5: 实况图片支持

**用户故事:** 作为用户，我希望系统能识别和播放实况图片，以便体验动态效果

#### 验收标准

1. THE BackendAPI SHALL 识别实况图片格式（包含静态图和视频文件）
2. WHEN 用户在详情页查看实况图片, THE DetailPage SHALL 显示播放控制按钮
3. WHEN 用户点击播放按钮, THE DetailPage SHALL 播放实况图片的视频部分
4. THE DetailPage SHALL 支持循环播放实况图片
5. THE FrontendApp SHALL 在瀑布流中为实况图片添加标识图标

### 需求 6: 后端API架构

**用户故事:** 作为开发者，我需要清晰的后端API架构，以便维护和扩展功能

#### 验收标准

1. THE BackendAPI SHALL 采用模块化架构（Controller-Service-Repository模式）
2. THE BackendAPI SHALL 提供RESTful API接口用于图片的增删改查
3. THE BackendAPI SHALL 实现分页查询接口支持瀑布流加载
4. THE BackendAPI SHALL 提供图片上传接口并使用阿里云OSS存储文件
5. THE BackendAPI SHALL 实现EXIF解析服务作为独立模块
6. THE BackendAPI SHALL 连接本地PostgreSQL数据库（用户名postgres，密码pg0106forgallery，端口5432）

### 需求 7: 前端架构与UI设计

**用户故事:** 作为开发者，我需要现代化的前端架构和美观的UI设计，以便提供优质的用户体验

#### 验收标准

1. THE FrontendApp SHALL 使用Next.js App Router架构
2. THE FrontendApp SHALL 集成shadcn/ui组件库提供一致的UI风格
3. THE FrontendApp SHALL 使用Tailwind CSS进行样式开发
4. THE FrontendApp SHALL 集成react-bits实现流畅的动画效果
5. THE FrontendApp SHALL 采用响应式设计支持多种设备尺寸

### 需求 8: 数据库设计

**用户故事:** 作为开发者，我需要合理的数据库表结构，以便存储图片和相关信息

#### 验收标准

1. THE PhotoGallerySystem SHALL 设计ImageEntity表存储图片基本信息
2. THE ImageEntity SHALL 包含字段：id、文件路径、缩略图路径、标题、描述、上传时间
3. THE ImageEntity SHALL 包含EXIF相关字段：相机型号、镜头、光圈、快门、ISO、焦距、拍摄时间
4. THE ImageEntity SHALL 包含实况图片标识字段和视频文件路径
5. THE ImageEntity SHALL 包含图片尺寸、文件大小等元数据字段

### 需求 9: 性能优化

**用户故事:** 作为用户，我希望网页加载快速流畅，以便获得良好的浏览体验

#### 验收标准

1. THE FrontendApp SHALL 使用图片懒加载技术
2. THE BackendAPI SHALL 使用阿里云OSS存储并提供多种尺寸的图片（缩略图、中等尺寸、原图）
3. THE FrontendApp SHALL 实现图片预加载策略
4. THE BackendAPI SHALL 实现API响应缓存机制
5. THE FrontendApp SHALL 使用Next.js的图片优化功能
6. THE BackendAPI SHALL 利用OSS的CDN加速图片访问
