# AI智能审核引擎 - 后端服务

基于 Node.js + Express + MySQL 构建的后端API服务。

## 功能特性

- 🔐 JWT 身份认证
- 📊 发票管理 API
- 📈 统计分析 API
- 🤖 AI 自动审核
- 🗄️ MySQL 数据持久化
- 🔒 权限控制
- 📝 操作日志

## 技术栈

- **框架**: Express.js
- **数据库**: MySQL 8.0+
- **认证**: JWT
- **密码加密**: bcrypt
- **日志**: Morgan
- **安全**: Helmet

## 快速开始

### 1. 安装依赖

```bash
cd server
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，设置数据库连接信息和JWT密钥。

### 3. 初始化数据库

确保 MySQL 服务已启动，然后执行：

```bash
npm run init-db
```

这将创建数据库、表结构并插入初始数据。

### 4. 启动服务

开发环境（热重载）：
```bash
npm run dev
```

生产环境：
```bash
npm start
```

服务将在 `http://localhost:3001` 启动。

## API 文档

### 认证接口

#### 登录
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

#### 获取当前用户
```http
GET /api/auth/me
Authorization: Bearer {token}
```

### 发票接口

#### 获取发票列表
```http
GET /api/invoices?page=1&limit=20&status=all&search=
Authorization: Bearer {token}
```

#### 获取发票详情
```http
GET /api/invoices/:id
Authorization: Bearer {token}
```

#### 创建发票
```http
POST /api/invoices
Authorization: Bearer {token}
Content-Type: application/json

{
  "code": "0330221130",
  "number": "12345678",
  "type": "增值税专用发票",
  "issueDate": "2024-11-26",
  "amount": 5000.00,
  ...
}
```

#### 更新发票状态
```http
PATCH /api/invoices/:id/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "approved",
  "remarks": "审核通过"
}
```

### 统计接口

#### 获取统计数据
```http
GET /api/statistics
Authorization: Bearer {token}
```

#### 获取趋势数据
```http
GET /api/statistics/trends?days=30
Authorization: Bearer {token}
```

## 数据库结构

### 主要数据表

- `users` - 用户表
- `invoices` - 发票表
- `audit_rules` - 审核规则表
- `audit_logs` - 审核日志表
- `rule_categories` - 规则分类表
- `system_config` - 系统配置表
- `operation_logs` - 操作日志表
- `statistics_cache` - 统计缓存表

## 默认账号

初始化数据库后，可使用以下账号登录：

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | 管理员 |
| auditor1 | admin123 | 审核员 |
| operator1 | admin123 | 操作员 |

## 安全建议

⚠️ **生产环境部署前请务必**：

1. 修改所有默认密码
2. 使用强随机字符串作为 JWT_SECRET
3. 配置 HTTPS
4. 限制 CORS 允许的源
5. 启用数据库访问控制
6. 定期备份数据库

## 许可证

MIT
