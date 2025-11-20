# 部署文档 (Deployment Guide)

本文档详细说明如何部署 Photo Gallery React 前端应用到生产环境。

## 目录

- [部署方式](#部署方式)
- [Docker 部署](#docker-部署)
- [传统部署](#传统部署)
- [环境变量配置](#环境变量配置)
- [Nginx 配置](#nginx-配置)
- [性能优化](#性能优化)
- [监控和日志](#监控和日志)
- [故障排查](#故障排查)

## 部署方式

本应用支持多种部署方式：

1. **Docker 容器化部署**（推荐）
2. **传统 Nginx 静态文件部署**
3. **云平台部署**（Vercel, Netlify, AWS S3 + CloudFront）

## Docker 部署

### 前置要求

- Docker 20.10+
- Docker Compose 2.0+（可选）
- 至少 1GB 可用内存
- 至少 2GB 可用磁盘空间

### 单独构建前端

#### 1. 构建 Docker 镜像

```bash
cd react-frontend

# 构建镜像
docker build -t photo-gallery-frontend:latest .

# 查看镜像
docker images | grep photo-gallery-frontend
```

#### 2. 运行容器

```bash
# 运行容器
docker run -d \
  --name photo-gallery-frontend \
  -p 3000:80 \
  --restart unless-stopped \
  photo-gallery-frontend:latest

# 查看容器状态
docker ps | grep photo-gallery-frontend

# 查看日志
docker logs -f photo-gallery-frontend
```

#### 3. 访问应用

打开浏览器访问: `http://localhost:3000`

### 使用 Docker Compose（推荐）

Docker Compose 可以同时启动前端、后端和数据库服务。

#### 1. 准备环境

```bash
cd react-frontend

# 确保后端镜像已构建
# cd ../backend && docker build -t photo-gallery-backend:latest .
```

#### 2. 启动所有服务

```bash
# 启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f frontend
```

#### 3. 停止服务

```bash
# 停止所有服务
docker-compose down

# 停止并删除数据卷
docker-compose down -v
```

### Docker 镜像优化

构建的 Docker 镜像使用多阶段构建，具有以下特点：

- **基础镜像**: `node:18-alpine` (构建阶段) + `nginx:alpine` (运行阶段)
- **镜像大小**: 约 25-30MB（压缩后）
- **构建时间**: 约 2-5 分钟（首次构建）
- **启动时间**: < 2 秒

## 传统部署

### 前置要求

- Node.js 18+
- Nginx 1.20+
- 至少 512MB 可用内存

### 1. 构建应用

```bash
cd react-frontend

# 安装依赖
npm ci

# 构建生产版本
npm run build

# 构建输出在 dist/ 目录
ls -lh dist/
```

### 2. 配置 Nginx

#### 复制构建文件

```bash
# 创建部署目录
sudo mkdir -p /var/www/photo-gallery

# 复制构建文件
sudo cp -r dist/* /var/www/photo-gallery/

# 设置权限
sudo chown -R www-data:www-data /var/www/photo-gallery
sudo chmod -R 755 /var/www/photo-gallery
```

#### 配置 Nginx 站点

```bash
# 复制 Nginx 配置
sudo cp nginx.conf /etc/nginx/sites-available/photo-gallery

# 修改配置文件中的 root 路径
sudo sed -i 's|/usr/share/nginx/html|/var/www/photo-gallery|g' \
  /etc/nginx/sites-available/photo-gallery

# 创建符号链接
sudo ln -s /etc/nginx/sites-available/photo-gallery \
  /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

### 3. 配置 SSL（可选但推荐）

使用 Let's Encrypt 免费 SSL 证书：

```bash
# 安装 Certbot
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d yourdomain.com

# 自动续期
sudo certbot renew --dry-run
```

## 环境变量配置

### 开发环境

创建 `.env.development` 文件：

```env
VITE_API_URL=http://localhost:3001/api
VITE_APP_TITLE=Photo Gallery (Dev)
VITE_ENABLE_DEBUG=true
```

### 生产环境

创建 `.env.production` 文件：

```env
VITE_API_URL=https://api.yourdomain.com/api
VITE_APP_TITLE=Photo Gallery
VITE_ENABLE_DEBUG=false
```

### 构建时注入环境变量

```bash
# 使用特定环境变量构建
VITE_API_URL=https://api.example.com/api npm run build

# 或使用 .env.production 文件
npm run build
```

## Nginx 配置

### 配置说明

`nginx.conf` 文件包含以下关键配置：

#### 1. SPA 路由支持

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

所有路由请求都会返回 `index.html`，由 React Router 处理客户端路由。

#### 2. API 代理

```nginx
location /api {
    proxy_pass http://backend:3001;
    # ... 其他代理配置
}
```

将 `/api` 请求代理到后端服务，避免 CORS 问题。

#### 3. 静态资源缓存

```nginx
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

静态资源缓存 1 年，提升加载速度。

#### 4. Gzip 压缩

```nginx
gzip on;
gzip_comp_level 6;
gzip_types text/plain text/css application/json application/javascript ...;
```

启用 Gzip 压缩，减少传输大小约 70-80%。

#### 5. 安全头

```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
```

添加安全响应头，防止常见攻击。

### 自定义配置

根据实际需求修改 `nginx.conf`：

```bash
# 修改后端地址
sed -i 's|http://backend:3001|http://your-backend:port|g' nginx.conf

# 修改域名
sed -i 's|server_name localhost|server_name yourdomain.com|g' nginx.conf

# 修改上传大小限制
sed -i 's|client_max_body_size 100M|client_max_body_size 500M|g' nginx.conf
```

## 性能优化

### 1. 构建优化

应用已配置以下构建优化：

- **代码分割**: 按路由和依赖自动分割
- **Tree Shaking**: 移除未使用的代码
- **压缩**: Terser 压缩 JavaScript
- **移除 console**: 生产环境自动移除 console 语句

### 2. 资源优化

```bash
# 分析构建体积
npm run build -- --mode production

# 查看构建报告
ls -lh dist/assets/
```

预期构建体积：
- 总体积: < 500KB (gzipped)
- 主 bundle: < 200KB (gzipped)
- Vendor chunks: < 300KB (gzipped)

### 3. CDN 配置（可选）

使用 CDN 加速静态资源：

```javascript
// vite.config.ts
export default defineConfig({
  base: 'https://cdn.yourdomain.com/',
  build: {
    // ... 其他配置
  }
});
```

### 4. 预加载优化

应用已实现：
- 图片懒加载
- 路由懒加载
- 相邻图片预加载

## 监控和日志

### Docker 日志

```bash
# 查看实时日志
docker logs -f photo-gallery-frontend

# 查看最近 100 行日志
docker logs --tail 100 photo-gallery-frontend

# 导出日志到文件
docker logs photo-gallery-frontend > frontend.log 2>&1
```

### Nginx 访问日志

```bash
# 进入容器
docker exec -it photo-gallery-frontend sh

# 查看访问日志
tail -f /var/log/nginx/access.log

# 查看错误日志
tail -f /var/log/nginx/error.log
```

### 健康检查

```bash
# 检查容器健康状态
docker inspect --format='{{.State.Health.Status}}' photo-gallery-frontend

# 手动健康检查
curl http://localhost:3000/health
```

### 性能监控

使用浏览器开发者工具或 Lighthouse 进行性能监控：

```bash
# 使用 Lighthouse CLI
npm install -g lighthouse

# 运行性能测试
lighthouse http://localhost:3000 --view
```

## 故障排查

### 常见问题

#### 1. 容器无法启动

```bash
# 查看容器日志
docker logs photo-gallery-frontend

# 检查端口占用
netstat -tulpn | grep 3000

# 检查镜像是否存在
docker images | grep photo-gallery-frontend
```

#### 2. API 请求失败

```bash
# 检查后端服务是否运行
docker ps | grep backend

# 测试 API 连接
curl http://localhost:3001/api/photos

# 检查 Nginx 代理配置
docker exec photo-gallery-frontend cat /etc/nginx/conf.d/default.conf
```

#### 3. 路由 404 错误

确保 Nginx 配置了 SPA 路由支持：

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

#### 4. 静态资源加载失败

```bash
# 检查文件是否存在
docker exec photo-gallery-frontend ls -la /usr/share/nginx/html/assets/

# 检查文件权限
docker exec photo-gallery-frontend ls -l /usr/share/nginx/html/
```

#### 5. 内存不足

```bash
# 查看容器资源使用
docker stats photo-gallery-frontend

# 限制容器内存
docker run -d \
  --name photo-gallery-frontend \
  --memory="512m" \
  --memory-swap="1g" \
  -p 3000:80 \
  photo-gallery-frontend:latest
```

### 调试模式

启用 Nginx 调试日志：

```bash
# 修改 Nginx 配置
docker exec photo-gallery-frontend sh -c \
  "sed -i 's|error_log.*|error_log /var/log/nginx/error.log debug;|' /etc/nginx/nginx.conf"

# 重启 Nginx
docker exec photo-gallery-frontend nginx -s reload
```

## 云平台部署

### Vercel 部署

```bash
# 安装 Vercel CLI
npm install -g vercel

# 登录
vercel login

# 部署
vercel --prod
```

### Netlify 部署

```bash
# 安装 Netlify CLI
npm install -g netlify-cli

# 登录
netlify login

# 部署
netlify deploy --prod --dir=dist
```

### AWS S3 + CloudFront

```bash
# 构建应用
npm run build

# 上传到 S3
aws s3 sync dist/ s3://your-bucket-name/ --delete

# 清除 CloudFront 缓存
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"
```

## 生产环境检查清单

部署前确保完成以下检查：

- [ ] 环境变量已正确配置
- [ ] API 地址指向生产后端
- [ ] 已移除开发环境的 console 语句
- [ ] 已启用 Gzip 压缩
- [ ] 已配置 SSL 证书（HTTPS）
- [ ] 已设置适当的缓存策略
- [ ] 已配置安全响应头
- [ ] 已测试所有路由和功能
- [ ] 已进行性能测试（Lighthouse）
- [ ] 已配置监控和日志
- [ ] 已准备回滚方案

## 更新和回滚

### 更新应用

```bash
# 拉取最新代码
git pull origin main

# 重新构建镜像
docker build -t photo-gallery-frontend:latest .

# 停止旧容器
docker stop photo-gallery-frontend
docker rm photo-gallery-frontend

# 启动新容器
docker run -d \
  --name photo-gallery-frontend \
  -p 3000:80 \
  --restart unless-stopped \
  photo-gallery-frontend:latest
```

### 回滚到上一版本

```bash
# 标记当前版本
docker tag photo-gallery-frontend:latest photo-gallery-frontend:backup

# 使用之前的镜像
docker run -d \
  --name photo-gallery-frontend \
  -p 3000:80 \
  photo-gallery-frontend:previous-version
```

## 安全建议

1. **定期更新依赖**: `npm audit fix`
2. **使用环境变量**: 不要在代码中硬编码敏感信息
3. **启用 HTTPS**: 使用 SSL/TLS 加密传输
4. **配置 CSP**: 添加 Content-Security-Policy 头
5. **限制上传大小**: 防止 DoS 攻击
6. **定期备份**: 备份配置和数据
7. **监控日志**: 及时发现异常访问

## 支持

如有问题，请查看：
- [项目 README](./README.md)
- [API 文档](../docs/API.md)
- [GitHub Issues](https://github.com/your-repo/issues)

---

**最后更新**: 2025-11-20
**版本**: 1.0.0
