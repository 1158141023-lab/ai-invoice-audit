# AI发票审核系统 - 部署指南

## 📋 项目架构

```
前端（React + Vite）→ 部署到 Vercel/Netlify
                    ↓
后端（Node.js + Express）→ 部署到云服务器/Railway
                    ↓
数据库（MySQL）→ 云数据库/自建
```

---

## 🚀 方案一：快速部署（推荐新手）

### 前端部署到 Vercel

#### 步骤1：推送代码到 GitHub

```bash
cd /Users/liyun/Desktop/ai-invoice-audit

# 初始化 Git（如果还没有）
git init
git add .
git commit -m "Initial commit"

# 创建 GitHub 仓库后推送
git remote add origin https://github.com/你的用户名/ai-invoice-audit.git
git branch -M main
git push -u origin main
```

#### 步骤2：在 Vercel 部署

1. 访问 https://vercel.com
2. 点击 "Sign Up" 使用 GitHub 账号登录
3. 点击 "Add New..." → "Project"
4. 选择 `ai-invoice-audit` 仓库
5. 配置项目：
   - **Framework Preset**: Vite
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. 添加环境变量：
   - `VITE_API_BASE_URL` = `你的后端API地址`
7. 点击 "Deploy"
8. 等待部署完成，获得访问链接（如：`https://ai-invoice-audit.vercel.app`）

### 后端部署到 Railway

#### 步骤1：准备后端代码

确保 `server/package.json` 有启动脚本：

```json
{
  "scripts": {
    "start": "node src/index.js"
  }
}
```

#### 步骤2：在 Railway 部署

1. 访问 https://railway.app
2. 使用 GitHub 登录
3. 点击 "New Project"
4. 选择 "Deploy from GitHub repo"
5. 选择 `ai-invoice-audit` 仓库
6. 设置 Root Directory: `server`
7. 添加 MySQL 插件：
   - 点击 "+ New" → "Database" → "Add MySQL"
8. 配置环境变量（从 MySQL 插件自动获取）：
   - `DB_HOST`
   - `DB_USER`
   - `DB_PASSWORD`
   - `DB_NAME`
   - `PORT` = `3001`
9. 部署完成后获得 API 地址（如：`https://ai-invoice-audit-production.up.railway.app`）

#### 步骤3：初始化数据库

在 Railway 的 MySQL 插件中执行 SQL：
- 上传 `server/database/schema.sql` 文件内容

#### 步骤4：更新前端环境变量

回到 Vercel 项目设置：
1. Settings → Environment Variables
2. 修改 `VITE_API_BASE_URL` 为 Railway 提供的 API 地址
3. 重新部署（Deployments → 最新部署 → Redeploy）

---

## 🔧 方案二：自建服务器部署（适合有服务器的用户）

### 前端部署

#### 使用 Nginx 托管静态文件

```bash
# 1. 构建前端
cd /Users/liyun/Desktop/ai-invoice-audit
npm run build

# 2. 上传 dist 目录到服务器
scp -r dist/ root@your-server-ip:/var/www/invoice-audit/

# 3. 配置 Nginx
sudo nano /etc/nginx/sites-available/invoice-audit
```

Nginx 配置：

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/invoice-audit/dist;
    index index.html;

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
}
```

```bash
# 启用配置
sudo ln -s /etc/nginx/sites-available/invoice-audit /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 后端部署

```bash
# 1. 安装环境
sudo apt update
sudo apt install nodejs npm mysql-server nginx

# 2. 上传后端代码
scp -r server/ root@your-server-ip:/var/www/invoice-audit-api/

# 3. SSH 登录服务器
ssh root@your-server-ip

# 4. 安装依赖
cd /var/www/invoice-audit-api
npm install

# 5. 配置环境变量
cp .env.example .env
nano .env
```

`.env` 配置：

```env
PORT=3001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ai_invoice_audit
JWT_SECRET=your_jwt_secret
```

```bash
# 6. 初始化数据库
mysql -u root -p
```

```sql
CREATE DATABASE ai_invoice_audit;
USE ai_invoice_audit;
SOURCE /var/www/invoice-audit-api/database/schema.sql;
EXIT;
```

```bash
# 7. 使用 PM2 启动服务
npm install -g pm2
pm2 start src/index.js --name invoice-api
pm2 save
pm2 startup
```

---

## 🌐 方案三：使用 Docker 部署（推荐生产环境）

### 创建 Dockerfile

**前端 Dockerfile**:

```dockerfile
# /Users/liyun/Desktop/ai-invoice-audit/Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**后端 Dockerfile**:

```dockerfile
# /Users/liyun/Desktop/ai-invoice-audit/server/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3001
CMD ["node", "src/index.js"]
```

**docker-compose.yml**:

```yaml
version: '3.8'

services:
  frontend:
    build: .
    ports:
      - "80:80"
    depends_on:
      - backend

  backend:
    build: ./server
    ports:
      - "3001:3001"
    environment:
      - DB_HOST=mysql
      - DB_USER=root
      - DB_PASSWORD=password
      - DB_NAME=ai_invoice_audit
    depends_on:
      - mysql

  mysql:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=password
      - MYSQL_DATABASE=ai_invoice_audit
    volumes:
      - mysql_data:/var/lib/mysql
      - ./server/database/schema.sql:/docker-entrypoint-initdb.d/schema.sql

volumes:
  mysql_data:
```

部署命令：

```bash
docker-compose up -d
```

---

## 📱 访问地址示例

部署完成后，您将获得以下访问地址：

### Vercel + Railway 方案
- **前端**: https://ai-invoice-audit.vercel.app
- **后端API**: https://ai-invoice-audit-production.up.railway.app/api

### 自建服务器方案
- **前端**: http://yourdomain.com
- **后端API**: http://yourdomain.com/api

### Docker 方案
- **前端**: http://your-server-ip
- **后端API**: http://your-server-ip:3001/api

---

## ✅ 部署检查清单

- [ ] 前端构建成功（`npm run build`）
- [ ] 后端环境变量配置正确
- [ ] 数据库初始化完成
- [ ] 前端 API 地址指向后端
- [ ] 后端服务正常运行
- [ ] 数据库连接成功
- [ ] CORS 配置正确
- [ ] 防火墙端口开放（3001）
- [ ] 域名解析配置（如有）
- [ ] SSL 证书配置（生产环境）

---

## 🔍 常见问题

### 1. 前端无法连接后端

**原因**: CORS 跨域问题

**解决**: 在后端 `server/src/index.js` 添加 CORS 配置：

```javascript
import cors from 'cors';

app.use(cors({
  origin: ['https://ai-invoice-audit.vercel.app', 'http://localhost:3000'],
  credentials: true
}));
```

### 2. 数据库连接失败

**检查**:
- 数据库服务是否运行
- 环境变量配置是否正确
- 防火墙是否允许连接

### 3. 构建失败

**解决**: 检查 TypeScript 错误，或临时跳过类型检查：

```json
{
  "scripts": {
    "build": "vite build"
  }
}
```

---

## 📞 技术支持

如遇到部署问题，请检查：
1. 服务器日志：`pm2 logs invoice-api`
2. Nginx 日志：`sudo tail -f /var/log/nginx/error.log`
3. 浏览器控制台错误

---

## 🎉 快速开始（最简单方式）

**只需 3 步**：

1. **推送代码到 GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git push
   ```

2. **在 Vercel 部署前端**
   - 访问 vercel.com
   - 导入 GitHub 仓库
   - 点击 Deploy

3. **在 Railway 部署后端**
   - 访问 railway.app
   - 导入 GitHub 仓库
   - 添加 MySQL 插件
   - 点击 Deploy

**完成！** 您将获得两个链接，分享给其他人即可访问。
