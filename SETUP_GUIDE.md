# AI智能审核引擎 - 完整部署指南

本指南将帮助您从零开始部署整个系统，包括数据库、后端API和前端应用。

## 系统架构

```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│   前端应用   │ ───► │  后端 API   │ ───► │   MySQL     │
│  React+Vite │      │ Express.js  │      │  Database   │
│  :3000      │      │  :3001      │      │  :3306      │
└─────────────┘      └─────────────┘      └─────────────┘
```

## 第一步：安装 MySQL

### macOS (使用 Homebrew)

```bash
# 安装 MySQL
brew install mysql

# 启动 MySQL 服务
brew services start mysql

# 设置 root 密码（首次安装）
mysql_secure_installation
```

### 或使用 MySQL 官方安装包

下载地址: https://dev.mysql.com/downloads/mysql/

## 第二步：配置数据库

### 1. 登录 MySQL

```bash
mysql -u root -p
```

### 2. 手动创建数据库（可选）

数据库会在初始化脚本中自动创建，如需手动创建：

```sql
CREATE DATABASE ai_invoice_audit;
exit;
```

## 第三步：安装并启动后端服务

### 1. 进入后端目录并安装依赖

```bash
cd /Users/liyun/CascadeProjects/ai-invoice-audit/server
npm install
```

### 2. 配置环境变量

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件
nano .env  # 或使用你喜欢的编辑器
```

**重要配置项**：
```env
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的MySQL密码
DB_NAME=ai_invoice_audit

# JWT密钥（请修改为强随机字符串）
JWT_SECRET=your_very_secure_random_secret_key_here

# 服务端口
PORT=3001
```

### 3. 初始化数据库

```bash
npm run init-db
```

成功后会看到：
```
✅ 已连接到MySQL服务器
📝 正在创建数据库表结构...
✅ 数据库表结构创建成功
📝 正在插入初始数据...
✅ 初始数据插入成功

🎉 数据库初始化完成！

默认管理员账号:
  用户名: admin
  密码: admin123
```

### 4. 启动后端服务

```bash
# 开发模式（自动重启）
npm run dev

# 或生产模式
npm start
```

成功启动后会看到：
```
╔══════════════════════════════════════════╗
║   AI智能审核引擎 - 后端服务已启动        ║
╠══════════════════════════════════════════╣
║   端口: 3001                           
║   环境: development            
║   数据库: ai_invoice_audit          
╚══════════════════════════════════════════╝
```

## 第四步：启动前端应用

前端应用应该已经在运行（http://localhost:3000）。

如果没有运行，在新的终端窗口中：

```bash
cd /Users/liyun/CascadeProjects/ai-invoice-audit
npm run dev
```

## 第五步：访问系统

### 浏览器访问

打开浏览器访问: http://localhost:3000

### 登录系统

使用默认管理员账号：
- **用户名**: `admin`
- **密码**: `admin123`

### 其他测试账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | 管理员 |
| auditor1 | admin123 | 审核员 |
| operator1 | admin123 | 操作员 |

## 数据库表结构

系统包含以下数据表：

1. **users** - 用户表
2. **invoices** - 发票表
3. **audit_rules** - 审核规则表
4. **audit_logs** - 审核日志表
5. **rule_categories** - 规则分类表
6. **system_config** - 系统配置表
7. **operation_logs** - 操作日志表
8. **statistics_cache** - 统计缓存表

## API 端点

后端提供以下 API：

### 认证
- `POST /api/auth/login` - 登录
- `GET /api/auth/me` - 获取当前用户
- `POST /api/auth/logout` - 登出

### 发票
- `GET /api/invoices` - 获取发票列表
- `GET /api/invoices/:id` - 获取发票详情
- `POST /api/invoices` - 创建发票
- `PATCH /api/invoices/:id/status` - 更新发票状态
- `DELETE /api/invoices/:id` - 删除发票

### 统计
- `GET /api/statistics` - 获取统计数据
- `GET /api/statistics/trends` - 获取趋势数据

## 测试 API

### 使用 curl 测试

```bash
# 1. 登录获取 token
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# 2. 使用 token 访问受保护的接口
curl -X GET http://localhost:3001/api/invoices \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 使用 Postman

1. 导入 API 集合
2. 设置环境变量 `baseUrl` 为 `http://localhost:3001`
3. 先调用登录接口获取 token
4. 在后续请求的 Header 中添加 `Authorization: Bearer {token}`

## 常见问题

### 1. 数据库连接失败

检查：
- MySQL 服务是否启动：`brew services list | grep mysql`
- .env 中的数据库配置是否正确
- 防火墙设置

### 2. 端口占用

如果端口已被占用：
```bash
# 查看占用端口的进程
lsof -i :3001
lsof -i :3000

# 杀死进程
kill -9 PID
```

### 3. JWT 认证失败

确保：
- JWT_SECRET 已正确配置
- token 未过期
- Header 格式正确：`Authorization: Bearer {token}`

### 4. CORS 错误

检查后端 .env 中的 CLIENT_URL 设置是否与前端地址一致。

## 生产环境部署

⚠️ **部署到生产环境前必须**：

1. **修改所有默认密码**
2. **使用强随机 JWT_SECRET**
3. **启用 HTTPS**
4. **配置防火墙规则**
5. **启用数据库备份**
6. **设置环境变量 NODE_ENV=production**
7. **使用进程管理器（如 PM2）**

### 使用 PM2 管理后端进程

```bash
# 安装 PM2
npm install -g pm2

# 启动应用
pm2 start server/src/index.js --name ai-invoice-backend

# 设置开机自启
pm2 startup
pm2 save
```

## 技术支持

如遇问题，请检查：
- 后端日志：终端输出
- 前端控制台：浏览器 DevTools
- 数据库日志：MySQL 错误日志

## 下一步

系统已就绪，您可以：
1. 🎯 登录系统体验各个功能模块
2. 📝 上传测试发票数据
3. ⚙️ 配置审核规则
4. 👥 添加用户和分配权限
5. 📊 查看统计分析报表

祝使用愉快！🎉
