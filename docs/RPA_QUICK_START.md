# 电子税务局 RPA 功能快速开始

## 功能概述

✅ **已实现的前端功能**：
- 🎨 RPA 任务配置界面（`ETaxRpaDialog`）
- 🔌 RPA 服务接口封装（`etaxRpaService`）
- 📊 票据归集页面集成
- 🤖 "RPA 自动采集" 按钮

🔧 **需要实现的后端功能**：
- 🌐 Puppeteer/Playwright 自动化引擎
- 📥 发票查询和下载逻辑
- 💾 PDF 文件存储管理
- ⚙️ 任务队列和状态管理

## 当前状态

### 前端（✅ 已完成）

```
src/
├── components/
│   └── ETaxRpaDialog.tsx         # RPA 任务配置对话框
├── services/
│   └── etaxRpaService.ts         # RPA API 服务封装
└── pages/
    └── InvoiceCollectionPage.tsx # 集成了 RPA 按钮
```

### 使用流程

1. **打开票据归集页面** → `/invoice-collection`
2. **点击"RPA 自动采集"按钮** → 打开配置对话框
3. **配置参数**：
   - ✅ 自动读取已登录的省份和税号
   - 📅 选择时间范围
   - 📋 选择发票类型（进项/销项）
   - ☑️ 是否自动下载 PDF
4. **启动任务** → 后端开始执行

## 快速测试（前端）

目前使用模拟模式，可以直接测试前端交互：

```bash
# 启动前端开发服务器
npm run dev

# 访问票据归集页面
http://localhost:5173/invoice-collection

# 点击"RPA 自动采集"按钮
# 填写表单并提交
# 查看控制台输出
```

**控制台输出示例**：
```
🤖 [模拟模式] 启动RPA任务: {
  province: "北京市",
  taxId: "91110108MA01234567",
  startDate: "2024-11-05",
  endDate: "2024-12-05",
  invoiceType: "input",
  autoDownloadPdf: true
}
✅ [模拟模式] 任务已创建: RPA-1733397234567
✅ RPA任务已创建: RPA-1733397234567
```

## 实现后端功能

### 方案一：Node.js + Playwright（推荐）

**优点**：
- ✅ TypeScript 原生支持
- ✅ 性能好，稳定性高
- ✅ 跨浏览器支持
- ✅ 自动等待机制

**安装**：
```bash
cd backend
npm install playwright
npx playwright install chromium
```

**示例代码**：参考 `docs/RPA_IMPLEMENTATION.md`

### 方案二：Python + Selenium

**优点**：
- ✅ 生态成熟
- ✅ 丰富的第三方库
- ✅ 易于调试

**安装**：
```bash
pip install selenium
pip install webdriver-manager
```

## 核心流程

```
┌─────────────────┐
│  用户配置参数   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  创建RPA任务    │  POST /api/etax-rpa/tasks
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  后端启动浏览器 │  Puppeteer/Playwright
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  登录电子税务局 │  使用已有登录态或重新登录
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  查询进项发票   │  填写查询表单 → 提交
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  提取发票列表   │  解析HTML表格
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  导出Excel      │  点击导出按钮 → 下载文件
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  批量下载PDF    │  循环下载每张发票PDF
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  返回结果       │  GET /api/etax-rpa/tasks/{id}/invoices
└─────────────────┘
```

## API 接口定义

### 1. 创建 RPA 任务
```http
POST /api/etax-rpa/tasks
Content-Type: application/json

{
  "province": "北京市",
  "taxId": "91110108MA01234567",
  "startDate": "2024-11-01",
  "endDate": "2024-11-30",
  "invoiceType": "input",
  "autoDownloadPdf": true
}

Response:
{
  "taskId": "RPA-1733397234567"
}
```

### 2. 查询任务状态
```http
GET /api/etax-rpa/tasks/{taskId}/status

Response:
{
  "taskId": "RPA-1733397234567",
  "status": "running",
  "progress": 45,
  "totalCount": 156,
  "downloadedCount": 70,
  "failedCount": 2,
  "currentStep": "正在下载第 70/156 张发票PDF...",
  "startTime": "2024-12-05T09:00:00Z"
}
```

### 3. 获取发票列表
```http
GET /api/etax-rpa/tasks/{taskId}/invoices

Response:
[
  {
    "invoiceCode": "044031900111",
    "invoiceNumber": "12345678",
    "invoiceType": "增值税电子普通发票",
    "issueDate": "2024-11-15",
    "amount": 10000,
    "taxAmount": 1300,
    "totalAmount": 11300,
    "purchaserName": "北京某某科技有限公司",
    "purchaserTaxId": "91110108MA01234567",
    "sellerName": "上海某某供应商",
    "sellerTaxId": "91310115MA87654321",
    "pdfUrl": "/downloads/pdf/044031900111_12345678.pdf",
    "status": "downloaded"
  }
]
```

## 技术难点与解决方案

### 1. 登录验证码
**问题**：电子税务局有验证码
**解决方案**：
- 使用已登录的 Cookie/Session
- OCR 识别图形验证码
- 人工介入处理

### 2. 反爬虫检测
**问题**：网站可能检测自动化操作
**解决方案**：
```javascript
// 使用 puppeteer-extra-plugin-stealth
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
puppeteer.use(StealthPlugin());
```

### 3. 页面动态加载
**问题**：发票列表分页，需要翻页
**解决方案**：
```javascript
// 循环翻页，直到没有更多数据
while (await page.$('.next-page:not(.disabled)')) {
  await page.click('.next-page');
  await page.waitForTimeout(2000);
  // 提取当前页数据
}
```

### 4. PDF 下载慢
**问题**：大量 PDF 下载耗时长
**解决方案**：
- 使用任务队列异步处理
- 显示实时进度
- 支持断点续传

## 开发计划

### Phase 1: 基础功能（1-2周）
- [x] 前端 UI 界面
- [ ] 后端 RPA 引擎
- [ ] 登录功能
- [ ] 发票查询功能

### Phase 2: 完善功能（1周）
- [ ] Excel 导出
- [ ] PDF 批量下载
- [ ] 进度实时推送

### Phase 3: 优化和测试（1周）
- [ ] 错误处理
- [ ] 性能优化
- [ ] 集成测试

### Phase 4: 部署上线（3天）
- [ ] Docker 打包
- [ ] 生产环境部署
- [ ] 监控告警

## 下一步行动

### 立即可做：
1. ✅ 测试前端界面交互
2. ✅ 查看 RPA 实现文档：`docs/RPA_IMPLEMENTATION.md`
3. ⏳ 选择后端技术栈（Playwright/Selenium）

### 需要准备：
1. 📋 电子税务局测试账号
2. 🔍 分析电子税务局页面结构
3. 🎯 确定选择器（CSS Selector）

### 开发步骤：
1. 创建后端项目（`backend/` 目录）
2. 安装 Playwright/Puppeteer
3. 实现登录逻辑
4. 实现查询逻辑
5. 实现下载逻辑
6. 对接前端 API

## 常见问题

### Q: 是否需要用户提供密码？
**A**: 有两种方案：
1. 使用已有的登录态（推荐）- 从电子税务局登录状态获取 Cookie
2. 用户输入密码 - 需要安全加密存储

### Q: 可以同时运行多个 RPA 任务吗？
**A**: 可以，但建议：
- 限制并发数（如3个）
- 使用任务队列排队
- 避免同一账号并发

### Q: 如果网站更新怎么办？
**A**: 需要定期维护：
- 监控执行失败率
- 更新选择器
- 准备人工降级方案

### Q: 性能如何？
**A**: 预估速度：
- 登录：5-10秒
- 查询：10-30秒
- 下载100张PDF：5-10分钟（取决于网速）

## 联系与支持

遇到问题请查看：
- 📖 详细实现文档：`docs/RPA_IMPLEMENTATION.md`
- 💬 项目 Issues
- 📧 技术支持邮箱

---

**开始使用 RPA 功能，让发票采集自动化！** 🚀
