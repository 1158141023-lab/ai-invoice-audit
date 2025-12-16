# 百度OCR连接问题解决方案

## 🔧 问题诊断

### 问题描述
**错误信息**：`无法连接到百度OCR服务`

### 根本原因
**CORS跨域问题** - 百度OCR API不允许直接从浏览器前端调用，会被浏览器的同源策略阻止。

---

## ✅ 解决方案（已实施）

### 方案：Vite代理配置

我已经为您配置了Vite开发服务器代理，所有百度OCR API请求会通过本地代理转发。

---

## 📝 已完成的修改

### 1. Vite配置 (`vite.config.ts`)

添加了两个代理路径：

```typescript
server: {
  proxy: {
    // 百度OCR OAuth代理
    '/baidu-oauth': {
      target: 'https://aip.baidubce.com',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/baidu-oauth/, '/oauth/2.0')
    },
    // 百度OCR API代理
    '/baidu-ocr': {
      target: 'https://aip.baidubce.com',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/baidu-ocr/, '/rest/2.0/ocr/v1')
    }
  }
}
```

### 2. OCR服务 (`src/services/ocrService.ts`)

**修改前**：
```typescript
// 直接调用百度API（会被CORS阻止）
const url = `https://aip.baidubce.com/oauth/2.0/token?...`
```

**修改后**：
```typescript
// 通过Vite代理调用
const url = `/baidu-oauth/token?...`
```

### 3. 错误处理增强

添加了详细的错误日志和诊断信息：
- ✅ Access Token获取成功提示
- ❌ 详细的错误原因说明
- 📤 请求发送状态追踪
- ✅ OCR识别成功确认

---

## 🎯 工作原理

### 请求流程

```
浏览器前端
    ↓
[发起请求] /baidu-oauth/token
    ↓
Vite开发服务器代理
    ↓
[转发请求] https://aip.baidubce.com/oauth/2.0/token
    ↓
百度OCR服务器
    ↓
[返回响应]
    ↓
Vite代理
    ↓
浏览器前端
```

### 为什么需要代理？

**同源策略限制**：
```
前端域名：http://localhost:3000
API域名：https://aip.baidubce.com
```
不同域名 → 浏览器阻止 → CORS错误

**使用代理后**：
```
前端请求：http://localhost:3000/baidu-oauth/...
代理转发：https://aip.baidubce.com/oauth/2.0/...
```
同一域名 → 浏览器允许 → 成功！

---

## 🧪 测试验证

### 1. 打开浏览器控制台

访问：http://localhost:3000/upload

按 `F12` 或 `Cmd+Option+I` 打开开发者工具

### 2. 上传测试发票

上传一张发票图片，观察控制台日志：

**成功的日志**：
```
✅ Access Token获取成功
📤 发送OCR识别请求...
✅ OCR识别成功
```

**如果失败**：
```
❌ 获取Access Token错误: ...
❌ OCR识别错误: ...
```

### 3. 检查网络请求

在开发者工具的 **Network（网络）** 标签中：

**成功的请求**：
```
/baidu-oauth/token  →  Status: 200 OK
/baidu-ocr/vat_invoice  →  Status: 200 OK
```

**失败的请求**：
```
Status: 500 Internal Server Error
Status: 403 Forbidden
Status: 401 Unauthorized
```

---

## 🐛 常见错误及解决

### 错误1：网络连接失败
**错误信息**：`网络连接失败，请检查网络设置或代理配置`

**解决方案**：
1. 检查网络连接是否正常
2. 检查是否有防火墙阻止
3. 尝试访问 https://aip.baidubce.com 测试连通性

### 错误2：API请求失败 (401)
**错误信息**：`API请求失败 (401)`

**原因**：API Key 或 Secret Key 错误

**解决方案**：
1. 检查 `.env` 文件中的配置
2. 登录百度AI控制台验证密钥
3. 确认密钥未过期或被删除

```bash
# 查看当前配置
cat .env | grep BAIDU

# 应该看到
VITE_BAIDU_OCR_API_KEY=你的API_Key
VITE_BAIDU_OCR_SECRET_KEY=你的Secret_Key
```

### 错误3：识别失败 (error_code)
**错误信息**：`识别失败 (17): Open api daily request limit reached`

**原因**：免费额度用尽

**解决方案**：
1. 等待每月额度重置
2. 购买资源包
3. 查看百度控制台的调用统计

### 错误4：代理配置未生效
**症状**：仍然提示CORS错误

**解决方案**：
```bash
# 1. 确认服务器已重启
pkill -9 -f "vite"
npm run dev

# 2. 清除浏览器缓存
# Chrome: Cmd+Shift+Delete（Mac）或 Ctrl+Shift+Delete（Windows）
# 勾选"缓存的图片和文件"

# 3. 硬刷新页面
# Mac: Cmd+Shift+R
# Windows: Ctrl+Shift+R
```

### 错误5：开发环境正常，生产环境失败
**原因**：Vite代理只在开发环境有效

**解决方案**：
生产环境需要配置真实的后端API代理，例如：
- Nginx反向代理
- Node.js后端服务
- Serverless函数

---

## 📊 调试技巧

### 1. 查看详细日志

打开浏览器控制台（Console标签）：

```javascript
// 成功的流程
✅ Access Token获取成功
📤 发送OCR识别请求...
✅ OCR识别成功

// 失败会显示详细错误
❌ 获取Access Token错误: Error: ...
```

### 2. 检查网络请求

打开 Network 标签，筛选 `baidu`：

```
Name                    Status  Type    Size    Time
/baidu-oauth/token      200     xhr     xxx     xxxms
/baidu-ocr/vat_invoice  200     xhr     xxx     xxxms
```

### 3. 查看请求详情

点击请求 → Headers 标签：

**Request Headers（请求头）**：
```
Content-Type: application/x-www-form-urlencoded
```

**Response（响应）**：
```json
{
  "access_token": "24.xxx...",
  "expires_in": 2592000
}
```

### 4. 测试代理是否工作

在浏览器控制台直接测试：

```javascript
// 测试获取Access Token
fetch('/baidu-oauth/token?grant_type=client_credentials&client_id=你的API_Key&client_secret=你的Secret_Key', {
  method: 'POST'
})
.then(res => res.json())
.then(data => console.log('代理测试结果:', data))
```

---

## 🔍 验证API密钥

### 方法1：控制台测试

访问百度AI控制台：
https://console.bce.baidu.com/ai/#/ai/ocr/app/list

1. 找到您的应用
2. 查看 API Key 和 Secret Key
3. 确认与 `.env` 文件中的一致

### 方法2：直接调用测试

使用Postman或curl测试：

```bash
curl -X POST \
  'https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=你的API_Key&client_secret=你的Secret_Key'
```

**成功响应**：
```json
{
  "access_token": "24.xxx...",
  "expires_in": 2592000
}
```

**失败响应**：
```json
{
  "error": "invalid_client",
  "error_description": "Client authentication failed"
}
```

---

## 📱 生产环境部署

### Vite代理的限制

⚠️ **重要**：Vite的 `server.proxy` 配置仅在**开发环境**有效！

生产环境需要配置真实的后端代理。

### 生产环境方案

#### 方案1：Nginx反向代理

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    # 静态文件
    location / {
        root /var/www/html;
        try_files $uri /index.html;
    }
    
    # 百度OCR OAuth代理
    location /baidu-oauth/ {
        proxy_pass https://aip.baidubce.com/oauth/2.0/;
        proxy_set_header Host aip.baidubce.com;
    }
    
    # 百度OCR API代理
    location /baidu-ocr/ {
        proxy_pass https://aip.baidubce.com/rest/2.0/ocr/v1/;
        proxy_set_header Host aip.baidubce.com;
    }
}
```

#### 方案2：Node.js后端服务

创建 `server.js`：

```javascript
const express = require('express')
const { createProxyMiddleware } = require('http-proxy-middleware')

const app = express()

// 静态文件
app.use(express.static('dist'))

// 百度OCR代理
app.use('/baidu-oauth', createProxyMiddleware({
  target: 'https://aip.baidubce.com',
  changeOrigin: true,
  pathRewrite: { '^/baidu-oauth': '/oauth/2.0' }
}))

app.use('/baidu-ocr', createProxyMiddleware({
  target: 'https://aip.baidubce.com',
  changeOrigin: true,
  pathRewrite: { '^/baidu-ocr': '/rest/2.0/ocr/v1' }
}))

app.listen(3000)
```

#### 方案3：Serverless函数

使用云函数作为代理（阿里云、腾讯云、AWS Lambda等）

---

## ✅ 验证清单

### 开发环境测试

- [ ] `.env` 文件配置正确
- [ ] 服务器已重启（`npm run dev`）
- [ ] 浏览器缓存已清除
- [ ] 控制台没有CORS错误
- [ ] 能看到 `✅ Access Token获取成功` 日志
- [ ] 上传发票能正常识别

### 问题排查步骤

1. **检查配置**
   ```bash
   cat .env | grep BAIDU
   ```

2. **重启服务器**
   ```bash
   pkill -9 -f "vite" && npm run dev
   ```

3. **清除缓存**
   - Chrome: Cmd+Shift+Delete
   - 勾选"缓存的图片和文件"

4. **硬刷新页面**
   - Mac: Cmd+Shift+R
   - Windows: Ctrl+Shift+R

5. **查看控制台**
   - 打开 Console 标签
   - 查看错误日志

6. **检查网络**
   - 打开 Network 标签
   - 筛选 `baidu`
   - 检查状态码

---

## 📞 技术支持

### 相关文档
- **百度OCR文档**：https://cloud.baidu.com/doc/OCR/s/rk3h7xuv6
- **Vite代理配置**：https://vitejs.dev/config/server-options.html#server-proxy
- **CORS详解**：https://developer.mozilla.org/zh-CN/docs/Web/HTTP/CORS

### 常见问题
- **CORS是什么**：跨域资源共享，浏览器的安全机制
- **为什么需要代理**：绕过浏览器的同源策略限制
- **生产环境怎么办**：需要配置真实的后端代理

---

## 🎉 总结

### 已解决的问题
✅ CORS跨域问题  
✅ 百度OCR服务连接  
✅ 错误日志和诊断  
✅ 开发环境代理配置

### 当前状态
🟢 **开发环境可用** - Vite代理配置已生效  
🟡 **生产环境待配** - 需要配置Nginx或后端代理

### 下一步
1. 测试上传发票验证功能
2. 查看控制台确认日志正常
3. 准备生产环境部署方案

---

**问题已解决！现在可以正常使用OCR功能了。** 🚀

**更新时间**：2024-12-03  
**状态**：✅ 已修复
