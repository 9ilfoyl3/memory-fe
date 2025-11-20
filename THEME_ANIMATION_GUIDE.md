# 主题切换动画指南

## 功能说明

主题切换功能实现了圆形扩散/收缩动画，基于浏览器原生的 View Transitions API。

### 动画效果

- **Light → Dark**: 从点击位置开始，深色主题以圆形扩散方式展开
- **Dark → Light**: 深色主题以圆形收缩方式向点击位置收缩

## 浏览器兼容性

View Transitions API 是一个较新的浏览器特性，目前支持情况：

- ✅ Chrome 111+
- ✅ Edge 111+
- ✅ Opera 97+
- ❌ Firefox (尚未支持)
- ❌ Safari (尚未支持)

**如果浏览器不支持**：主题切换会立即生效，没有动画过渡。

## 如何测试

### 1. 检查浏览器支持

在浏览器控制台中运行：

```javascript
console.log('startViewTransition' in document);
```

如果返回 `true`，说明浏览器支持 View Transitions API。

### 2. 测试主题切换

1. 打开应用首页
2. 点击右上角的主题切换按钮（月亮/太阳图标）
3. 观察是否有圆形扩散/收缩动画

### 3. 查看控制台日志

打开浏览器开发者工具的控制台，切换主题时会看到：

- 如果支持：`"Using View Transitions API for theme change"`
- 如果不支持：`"View Transitions API not supported, using instant theme change"`

### 4. 测试主题持久化

1. 切换到深色主题
2. 刷新页面（F5 或 Ctrl+R）
3. 验证主题是否保持为深色
4. 导航到照片详情页，再返回首页
5. 验证主题是否仍然保持

## 技术实现

### 关键文件

- `frontend/lib/hooks/useTheme.ts` - 主题管理 hook，包含动画逻辑
- `frontend/lib/utils/theme.ts` - 主题工具函数
- `frontend/app/layout.tsx` - 包含主题初始化脚本
- `frontend/app/globals.css` - View Transitions CSS 配置

### 动画原理

1. 使用 `document.startViewTransition()` 启动过渡
2. 在 `transition.ready` 回调中应用自定义动画
3. 使用 `clip-path: circle()` 创建圆形裁剪效果
4. 通过 Web Animations API 对伪元素应用动画：
   - `::view-transition-new(root)` - 新主题的截图
   - `::view-transition-old(root)` - 旧主题的截图

### CSS 配置

```css
/* 禁用默认动画 */
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
}

/* 确保深色模式过渡时的层级 */
.dark::view-transition-old(root) {
  z-index: 100;
}
```

## 故障排除

### 动画不显示

1. **检查浏览器版本**：确保使用 Chrome/Edge 111+
2. **检查控制台**：查看是否有错误信息
3. **检查 CSS**：确认 `globals.css` 中的 view-transition 配置正确
4. **清除缓存**：尝试硬刷新（Ctrl+Shift+R）

### 主题不持久化

1. **检查 localStorage**：在控制台运行 `localStorage.getItem('theme')`
2. **检查脚本**：确认 `layout.tsx` 中的内联脚本存在
3. **检查浏览器设置**：确保没有禁用 localStorage

## E2E 测试

运行主题切换测试：

```bash
npx playwright test tests/e2e/theme-toggle.spec.ts
```

所有 8 个测试应该通过：
- ✅ 主题切换按钮可见性
- ✅ 点击按钮切换主题
- ✅ 主题持久化（刷新后保持）
- ✅ 动画播放（如果支持）
- ✅ UI 组件颜色更新
- ✅ 多次切换
- ✅ 键盘可访问性
- ✅ 快速切换处理

## 参考资料

- [View Transitions API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API)
- [实现文章](https://juejin.cn/post/7361721559239524390)
- [Next.js View Transitions 文档](https://nextjscn.org/docs/app/api-reference/config/next-config-js/viewTransition)
