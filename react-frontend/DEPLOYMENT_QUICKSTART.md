# 部署快速开始指南 (Deployment Quick Start)

本指南提供最快速的部署方式，详细文档请参考 [DEPLOYMENT.md](./DEPLOYMENT.md)。

## 🚀 快速部署（Docker）

### 方式 1: 单独部署前端

```bash
# 1. 进入项目目录
cd react-frontend

# 2. 构建 Docker 镜像
docker build -t photo-gallery-frontend:latest .

# 3. 运行容器
docker run -d \
  --name photo-gallery-frontend \
  -p 3000:80 \
  --restart unless-stopped \
  photo-gallery-frontend:latest

# 4. 访问应用
# 打开浏览器访问: http://localhost:3000
```

### 方式 2: 使用 Docker Compose（推荐）

```bash
# 1. 进入项目目录
cd react-frontend

# 2. 启动所有服务（前端 + 后端 + 数据库）
docker-compose up -d

# 3. 查看服务状态
docker-compose ps

# 4. 查看日志
docker-compose logs -f frontend

# 5. 访问应用
# 打开浏览器访问: http://localhost:3000
```

## 🛠️ 传统部署（Nginx）

```bash
# 1. 构建应用
npm ci
npm run build

# 2. 复制文件到 Web 服务器
sudo cp -r dist/* /var/www/photo-gallery/

# 3. 配置 Nginx
sudo cp nginx.conf /etc/nginx/sites-available/photo-gallery
sudo ln -s /etc/nginx/sites-available/photo-gallery /etc/nginx/sites-enabled/

# 4. 重启 Nginx
sudo nginx -t
sudo systemctl restart nginx
```

## ⚙️ 环境配置

### 开发环境

创建 `.env.development`:
```env
VITE_API_URL=http://localhost:3001/api
```

### 生产环境

编辑 `.env.production`:
```env
VITE_API_URL=https://api.yourdomain.com/api
```

## ✅ 验证部署

### 运行验证脚本

**Windows (PowerShell):**
```powershell
.\scripts\verify-deployment.ps1
```

**Linux/Mac:**
```bash
chmod +x scripts/verify-deployment.sh
./scripts/verify-deployment.sh
```

### 手动验证

```bash
# 检查容器状态
docker ps | grep photo-gallery-frontend

# 检查健康状态
curl http://localhost:3000/health

# 查看日志
docker logs -f photo-gallery-frontend
```

## 🔧 常用命令

### Docker 管理

```bash
# 停止容器
docker stop photo-gallery-frontend

# 启动容器
docker start photo-gallery-frontend

# 重启容器
docker restart photo-gallery-frontend

# 删除容器
docker rm -f photo-gallery-frontend

# 查看日志
docker logs -f photo-gallery-frontend

# 进入容器
docker exec -it photo-gallery-frontend sh
```

### Docker Compose 管理

```bash
# 启动服务
docker-compose up -d

# 停止服务
docker-compose down

# 重启服务
docker-compose restart

# 查看日志
docker-compose logs -f

# 重新构建并启动
docker-compose up -d --build
```

## 🐛 故障排查

### 容器无法启动

```bash
# 查看详细日志
docker logs photo-gallery-frontend

# 检查端口占用
netstat -ano | findstr :3000  # Windows
lsof -i :3000                 # Linux/Mac
```

### API 请求失败

```bash
# 检查后端服务
docker ps | grep backend

# 测试 API 连接
curl http://localhost:3001/api/photos
```

### 路由 404 错误

检查 Nginx 配置是否包含 SPA 路由支持：
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

## 📚 更多信息

- **完整部署文档**: [DEPLOYMENT.md](./DEPLOYMENT.md)
- **项目文档**: [README.md](./README.md)
- **API 文档**: [../docs/API.md](../docs/API.md)

## 🔒 生产环境检查清单

部署到生产环境前，请确保：

- [ ] 已配置正确的 API 地址
- [ ] 已启用 HTTPS（SSL 证书）
- [ ] 已配置环境变量
- [ ] 已测试所有功能
- [ ] 已进行性能测试
- [ ] 已配置监控和日志
- [ ] 已准备回滚方案

---

**需要帮助？** 查看 [DEPLOYMENT.md](./DEPLOYMENT.md) 获取详细说明。
